"use server";

import { revalidatePath } from "next/cache";
import { mutate } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { newId } from "@/lib/crypto";
import { complianceFor } from "@/lib/compliance";
import { DIVISIONS } from "@/lib/divisions";
import type { BadgeStatus, DivisionId, OutreachStatus, PowerStatus, User } from "@/lib/types";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

const fail = (error: string): ActionResult => ({ ok: false, error });
const refresh = () => revalidatePath("/", "layout");

async function verifiedUser(): Promise<User | null> {
  const u = await getCurrentUser();
  return u && u.verified ? u : null;
}

/* ------------------------------------------------------------ Customer */

export async function toggleFavorite(businessId: string): Promise<ActionResult> {
  const user = await verifiedUser();
  if (!user || user.role !== "customer") return fail("Log in as a customer to save favourites.");
  await mutate((db) => {
    const u = db.users.find((x) => x.id === user.id)!;
    u.favorites = u.favorites.includes(businessId) ? u.favorites.filter((f) => f !== businessId) : [...u.favorites, businessId];
  });
  refresh();
  return { ok: true };
}

export async function requestBooking(businessId: string, service: string, date: string): Promise<ActionResult> {
  const user = await verifiedUser();
  if (!user || user.role !== "customer") return fail("Log in as a customer to request a booking.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Pick a date.");
  await mutate((db) => {
    const biz = db.businesses.find((b) => b.id === businessId);
    if (!biz) return;
    db.bookings.push({ id: newId("bk"), customerId: user.id, businessId, service, date, status: "requested", createdAt: Date.now() });
    db.notifications.push({ id: newId("n"), businessId, kind: "booking", title: "New booking request", body: `${user.name} requested ${service} on ${date}.`, read: false, createdAt: Date.now() });
  });
  refresh();
  return { ok: true, message: "Booking requested. The business will confirm on WhatsApp." };
}

export async function submitQuoteRequest(businessId: string, summary: string[], low: number, high: number, name: string): Promise<ActionResult> {
  const user = await verifiedUser();
  const customerName = user?.name ?? name.trim();
  if (!customerName) return fail("Add your name so the business knows who is asking.");
  await mutate((db) => {
    db.quotes.push({ id: newId("q"), customerId: user?.id, customerName, businessId, summary: summary.slice(0, 12), estimateLow: Math.max(0, Math.round(low)), estimateHigh: Math.max(0, Math.round(high)), createdAt: Date.now(), status: "new" });
    db.notifications.push({ id: newId("n"), businessId, kind: "quote", title: "New quote request", body: `${customerName}: R${low}-R${high}`, read: false, createdAt: Date.now() });
  });
  refresh();
  return { ok: true, message: "Quote request sent." };
}

export async function reserveSlot(businessId: string, batchId: string, slotId: string, qty: number): Promise<ActionResult> {
  const user = await verifiedUser();
  if (!user || user.role !== "customer") return fail("Log in as a customer to reserve.");
  const n = Math.floor(qty);
  if (n < 1 || n > 10) return fail("Reserve between 1 and 10.");
  const res = await mutate((db) => {
    const batch = db.businesses.find((b) => b.id === businessId)?.batches?.find((x) => x.id === batchId);
    const slot = batch?.pickupSlots.find((s) => s.id === slotId);
    if (!batch || !slot) return "Batch not found.";
    if (Date.now() > batch.closesAt) return "Pre-orders for this batch have closed.";
    if (batch.reserved + n > batch.limit) return `Only ${batch.limit - batch.reserved} left in this batch.`;
    if (slot.booked + n > slot.capacity) return `Only ${slot.capacity - slot.booked} left in that slot.`;
    batch.reserved += n;
    slot.booked += n;
    db.reservations.push({ id: newId("r"), customerId: user.id, businessId, batchId, slotId, qty: n, createdAt: Date.now() });
    return null;
  });
  if (res) return fail(res);
  refresh();
  return { ok: true, message: "Reserved. See you at pick-up." };
}

/* ------------------------------------------------------------ Business */

async function ownBusiness() {
  const user = await verifiedUser();
  if (!user || user.role !== "business" || !user.businessId) return null;
  return user;
}

export async function setPowerStatus(status: PowerStatus): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  if (!["grid", "backup", "offline"].includes(status)) return fail("Unknown status.");
  await mutate((db) => {
    const b = db.businesses.find((x) => x.id === user.businessId)!;
    b.power = status;
    b.powerUpdatedAt = Date.now();
  });
  refresh();
  return { ok: true };
}

export async function setAvailableToday(available: boolean): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  await mutate((db) => {
    const business = db.businesses.find((item) => item.id === user.businessId);
    if (business) business.availableToday = Boolean(available);
  });
  refresh();
  return { ok: true, message: available ? "Marked available today." : "Availability cleared." };
}

export async function updateMobileStudio(cfg: { enabled: boolean; baseFee: number; perKm: number; freeKm: number; maxKm: number }): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
  await mutate((db) => {
    const b = db.businesses.find((x) => x.id === user.businessId)!;
    b.mobile = { enabled: Boolean(cfg.enabled), baseFee: clamp(cfg.baseFee, 0, 5000), perKm: clamp(cfg.perKm, 0, 100), freeKm: clamp(cfg.freeKm, 0, 100), maxKm: clamp(cfg.maxKm, 1, 200) };
  });
  refresh();
  return { ok: true, message: "Mobile studio settings saved." };
}

export async function updateProfile(input: { name: string; tagline: string; bio: string; area: string; services: { name: string; priceFrom: number }[] }): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  if (!input.name.trim()) return fail("Business name is required.");
  await mutate((db) => {
    const b = db.businesses.find((x) => x.id === user.businessId)!;
    b.name = input.name.trim().slice(0, 80);
    b.tagline = input.tagline.trim().slice(0, 140);
    b.bio = input.bio.trim().slice(0, 1500);
    b.area = input.area;
    b.services = input.services.filter((s) => s.name.trim()).slice(0, 12).map((s) => ({ name: s.name.trim().slice(0, 60), priceFrom: Math.max(0, Math.round(s.priceFrom || 0)) }));
  });
  refresh();
  return { ok: true, message: "Profile saved." };
}

export async function markQuoteResponded(quoteId: string): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  await mutate((db) => {
    const q = db.quotes.find((x) => x.id === quoteId && x.businessId === user.businessId);
    if (q) q.status = "responded";
  });
  refresh();
  return { ok: true };
}

export async function updateBookingStatus(bookingId: string, status: "confirmed" | "completed" | "cancelled"): Promise<ActionResult> {
  const user = await verifiedUser();
  if (!user) return fail("Log in first.");
  await mutate((db) => {
    const b = db.bookings.find((x) => x.id === bookingId);
    if (!b) return;
    const allowed = (user.role === "business" && b.businessId === user.businessId) || (user.role === "customer" && b.customerId === user.id && status === "cancelled");
    if (allowed) b.status = status;
  });
  refresh();
  return { ok: true };
}

export async function addPreorderBatch(input: { title: string; limit: number; hoursOpen: number; slots: string[] }): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  const slots = input.slots.map((s) => s.trim()).filter(Boolean).slice(0, 6);
  if (!input.title.trim() || slots.length === 0) return fail("Add a title and at least one pick-up slot.");
  const limit = Math.min(1000, Math.max(1, Math.round(input.limit)));
  const per = Math.ceil(limit / slots.length);
  await mutate((db) => {
    const b = db.businesses.find((x) => x.id === user.businessId)!;
    b.batches = [...(b.batches ?? []), {
      id: newId("batch"), title: input.title.trim().slice(0, 80), limit, reserved: 0, opensAt: Date.now(),
      closesAt: Date.now() + Math.min(24 * 30, Math.max(1, input.hoursOpen)) * 3600_000,
      pickupSlots: slots.map((label) => ({ id: newId("s"), label: label.slice(0, 40), capacity: per, booked: 0 })),
    }];
  });
  refresh();
  return { ok: true, message: "Batch published." };
}

/* -------------------------------------------------- Sound & Vibe gig alerts */

export async function broadcastGigAlert(input: { venue: string; area: string; date: string; time: string; genre: string; fee: number; notes: string; fromName?: string }): Promise<ActionResult & { delivered?: number; recipients?: string[] }> {
  const user = await verifiedUser();
  if (!user) return fail("Log in to broadcast a gig alert.");
  if (!input.venue.trim() || !input.date || !input.time) return fail("Venue, date and time are required.");
  const delivered = await mutate((db) => {
    const sender = user.businessId ? db.businesses.find((b) => b.id === user.businessId) : undefined;
    const artists = db.businesses.filter((b) => b.division === "sound" && b.id !== sender?.id && b.badgeStatus !== "rejected");
    const alertId = newId("gig");
    const at = Date.now();
    db.gigAlerts.unshift({
      id: alertId, fromBusinessId: sender?.id, fromName: sender?.name ?? input.fromName?.trim() ?? user.name,
      venue: input.venue.trim().slice(0, 80), area: input.area, date: input.date, time: input.time,
      genre: input.genre.trim().slice(0, 40), fee: Math.max(0, Math.round(input.fee || 0)), notes: input.notes.trim().slice(0, 400),
      createdAt: at,
      recipients: artists.map((a) => ({ businessId: a.id, name: a.name, channel: db.users.some((u) => u.businessId === a.id) ? "push" : "in-app", deliveredAt: at })),
    });
    for (const a of artists) {
      db.notifications.push({ id: newId("n"), businessId: a.id, kind: "gig-alert", title: `Urgent stand-in: ${input.venue}`, body: `${input.date} ${input.time} · ${input.genre || "Any genre"} · R${input.fee}`, href: "/dashboard/business#gig-alerts", read: false, createdAt: at });
    }
    return artists.map((a) => a.name);
  });
  refresh();
  return { ok: true, message: `Alert sent to ${delivered.length} local artists.`, delivered: delivered.length, recipients: delivered };
}

export async function acceptGigAlert(alertId: string): Promise<ActionResult> {
  const user = await ownBusiness();
  if (!user) return fail("Business account required.");
  const err = await mutate((db) => {
    const a = db.gigAlerts.find((g) => g.id === alertId);
    if (!a) return "Alert not found.";
    if (a.acceptedBy) return "Someone already took this gig.";
    if (!a.recipients.some((r) => r.businessId === user.businessId)) return "This alert wasn't sent to you.";
    a.acceptedBy = user.businessId;
    const me = db.businesses.find((b) => b.id === user.businessId);
    if (a.fromBusinessId) db.notifications.push({ id: newId("n"), businessId: a.fromBusinessId, kind: "gig-alert", title: "Stand-in confirmed", body: `${me?.name} accepted your gig at ${a.venue}.`, read: false, createdAt: Date.now() });
    return null;
  });
  if (err) return fail(err);
  refresh();
  return { ok: true, message: "You're booked. Contact the venue on WhatsApp." };
}

export async function markNotificationsRead(): Promise<ActionResult> {
  const user = await verifiedUser();
  if (!user) return fail("Log in first.");
  await mutate((db) => {
    for (const n of db.notifications) if (n.userId === user.id || (user.businessId && n.businessId === user.businessId)) n.read = true;
  });
  refresh();
  return { ok: true };
}

/* ------------------------------------------------------------- Outreach */

export async function postOutreachRequest(input: { authorName: string; title: string; story: string; milestone: string; division: DivisionId; area: string; neededBy: string }): Promise<ActionResult> {
  const user = await verifiedUser();
  const authorName = input.authorName.trim() || user?.name || "";
  if (!authorName || input.title.trim().length < 8 || input.story.trim().length < 40) {
    return fail("Add your name, a short title (8+ characters) and your story (40+ characters).");
  }
  if (!DIVISIONS.some((d) => d.id === input.division)) return fail("Choose the kind of help you need.");
  await mutate((db) => {
    db.outreach.unshift({
      id: newId("o"), authorName: authorName.slice(0, 60), authorId: user?.id, title: input.title.trim().slice(0, 100),
      story: input.story.trim().slice(0, 1200), milestone: input.milestone.trim().slice(0, 60) || "Milestone",
      division: input.division, area: input.area, neededBy: input.neededBy, status: "pending", createdAt: Date.now(),
    });
  });
  refresh();
  return { ok: true, message: "Thank you for sharing. A moderator will review your story shortly, then it goes live on the board." };
}

export async function sponsorOutreach(outreachId: string): Promise<ActionResult & { sponsorName?: string; done?: number; quota?: number }> {
  const user = await ownBusiness();
  if (!user) return fail("Only verified business accounts can sponsor.");
  const res = await mutate((db) => {
    const biz = db.businesses.find((b) => b.id === user.businessId)!;
    if (biz.classification !== "mainstream") return "Sponsorship is part of the mainstream business compliance programme.";
    if (biz.badgeStatus !== "approved") return "Your mainstream badge must be approved before sponsoring.";
    const o = db.outreach.find((x) => x.id === outreachId);
    if (!o || o.status !== "open") return "This request is no longer open.";
    o.status = "sponsored";
    o.sponsorBusinessId = biz.id;
    o.sponsoredAt = Date.now();
    if (o.authorId) db.notifications.push({ id: newId("n"), userId: o.authorId, kind: "sponsor", title: "Your request was sponsored", body: `${biz.name} will contact you to arrange "${o.title}".`, read: false, createdAt: Date.now() });
    const c = complianceFor(biz, db.outreach)!;
    db.notifications.push({ id: newId("n"), businessId: biz.id, kind: "sponsor", title: "Sponsorship recorded", body: `${c.done} of ${c.quota} this month.`, read: false, createdAt: Date.now() });
    return { name: biz.name, done: c.done, quota: c.quota };
  });
  if (typeof res === "string") return fail(res);
  refresh();
  return { ok: true, message: "Thank you. Sponsorship recorded against this month's quota.", sponsorName: res.name, done: res.done, quota: res.quota };
}

/* ---------------------------------------------------------------- Admin */

async function admin() {
  const u = await verifiedUser();
  return u?.role === "admin" ? u : null;
}

export async function moderateBadge(businessId: string, status: BadgeStatus): Promise<ActionResult> {
  if (!(await admin())) return fail("Admin only.");
  await mutate((db) => {
    const b = db.businesses.find((x) => x.id === businessId);
    if (!b) return;
    b.badgeStatus = status;
    db.notifications.push({ id: newId("n"), businessId, kind: "badge", title: `Badge ${status}`, body: `Your ${b.classification} badge was ${status}.`, read: false, createdAt: Date.now() });
  });
  refresh();
  return { ok: true };
}

export async function moderateOutreach(outreachId: string, status: OutreachStatus): Promise<ActionResult> {
  if (!(await admin())) return fail("Admin only.");
  if (!["open", "hidden"].includes(status)) return fail("Unsupported status.");
  await mutate((db) => {
    const o = db.outreach.find((x) => x.id === outreachId);
    if (o && o.status !== "sponsored") o.status = status;
  });
  refresh();
  return { ok: true };
}
