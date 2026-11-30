import { AnimatedPage } from "@/components/fx/AnimatedPage";
import Link from "next/link";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { read } from "@/lib/db";
import { complianceFor } from "@/lib/compliance";
import { divisionById } from "@/lib/divisions";
import { ClassificationBadge, ComplianceMeter, DIVISION_ICONS, PowerBadge } from "@/components/directory/Badges";
import { DashboardHeader, NotificationList, Panel, Stat, StatusPill } from "@/components/dashboard/Shell";
import { AvailabilityToggle, BookingActions, MobileStudioSettings, NewBatchForm, PowerToggle, QuoteRespondedButton } from "@/components/business/BusinessControls";
import { GigAlertLog, GigStandInButton } from "@/components/workflows/GigStandIn";
import { EmptyState } from "@/components/fx/Art";
import { Reveal, Stagger, StaggerItem } from "@/components/fx/Motion";
import {
  CalculatorIcon, ClockIcon, GridActiveIcon, MegaphoneIcon, PackageIcon, RideHailIcon, SparkIcon, SponsorCrestIcon, StorefrontIcon,
} from "@/components/icons/MuntuIcons";

export const metadata: Metadata = { title: "Business dashboard" };

async function BusinessDashboardContent() {
  const user = await requireRole("business");
  const db = await read();
  const b = db.businesses.find((x) => x.id === user.businessId);
  if (!b) return <p className="card p-6">No business profile is linked to this account. Contact support.</p>;

  const div = divisionById(b.division);
  const DivIcon = DIVISION_ICONS[b.division];
  const compliance = complianceFor(b, db.outreach);
  const quotes = db.quotes.filter((q) => q.businessId === b.id).sort((x, y) => y.createdAt - x.createdAt);
  const bookings = db.bookings.filter((x) => x.businessId === b.id).sort((x, y) => x.date.localeCompare(y.date));
  const reservations = db.reservations.filter((r) => r.businessId === b.id);
  const alerts = db.gigAlerts.filter((g) => g.fromBusinessId === b.id || g.recipients.some((r) => r.businessId === b.id));
  const notifications = db.notifications.filter((n) => n.businessId === b.id).sort((x, y) => y.createdAt - x.createdAt);
  const customer = (id?: string) => db.users.find((u) => u.id === id)?.name ?? "Customer";
  const sponsoredAll = db.outreach.filter((o) => o.sponsorBusinessId === b.id);
  const totalPreorders = (b.batches ?? []).reduce((s, x) => s + x.reserved, 0);

  return (
    <div className="space-y-6" data-division={b.division}>
      <DashboardHeader eyebrow="Business portal" title={b.name} tone="business">
        <Link href="/dashboard/business/profile" transitionTypes={["nav-forward"]} className="btn bg-white text-[#0f665c]"><SparkIcon size={18} /> Edit profile</Link>
        <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="btn btn-ghost"><StorefrontIcon size={18} /> View listing</Link>
      </DashboardHeader>

      <Reveal className="flex flex-wrap items-center gap-2">
        <span className="pill" style={{ background: div.hex }}><DivIcon size={14} /> {div.name}</span>
        <ClassificationBadge classification={b.classification} status={b.badgeStatus} />
        <PowerBadge status={b.power} updatedAt={b.powerUpdatedAt} />
        {b.badgeStatus !== "approved" && <span className="text-xs text-ink-soft">Your badge is awaiting admin review.</span>}
      </Reveal>

      {/* Bento grid (#54) */}
      <div className="grid gap-4 md:grid-cols-4">
        <Reveal><Stat label="New quotes" value={quotes.filter((q) => q.status === "new").length} color="teal" /></Reveal>
        <Reveal delay={0.06}><Stat label="Open bookings" value={bookings.filter((x) => x.status === "requested" || x.status === "confirmed").length} color="indigo" /></Reveal>
        <Reveal delay={0.12}><Stat label="Pre-orders" value={totalPreorders} hint={`${b.batches?.length ?? 0} batches`} color="gold" /></Reveal>
        <Reveal delay={0.18}>
          {compliance
            ? <Stat label="Sponsorships" value={compliance.done} suffix={`/${compliance.quota}`} hint="this month" color={compliance.met ? "lime" : "pink"} />
            : <Stat label="Rating" value={b.rating} text={b.rating ? b.rating.toFixed(1) : "New"} color="pink" />}
        </Reveal>

        <Panel className="md:col-span-4" title="Real-time power availability" icon={<GridActiveIcon size={20} color="currentColor" className="text-teal-deep" />}>
          <p className="mb-3 text-sm text-ink-soft">Customers see this badge on your card instantly. Update it when load-shedding starts or ends.</p>
          <PowerToggle current={b.power} />
          <div className="mt-4"><AvailabilityToggle current={Boolean(b.availableToday)} /></div>
        </Panel>

        <Panel className="md:col-span-2" tone="sky" title="Quote requests" icon={<CalculatorIcon size={20} className="text-teal-deep" />}>
          {quotes.length === 0 ? <EmptyState variant="trades" title="No quote requests yet" body={b.division === "trades" ? "Your instant estimator is live on your listing." : "Requests from customers appear here."} /> : (
            <Stagger as="ul" className="space-y-2">
              {quotes.map((q) => (
                <StaggerItem as="li" key={q.id} className="rounded-2xl bg-raised p-3 text-sm shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>{q.customerName}</strong>
                    <span className="flex items-center gap-2"><StatusPill status={q.status} />{q.status === "new" && <QuoteRespondedButton id={q.id} />}</span>
                  </div>
                  <p className="font-display text-lg font-extrabold text-teal-deep">R{q.estimateLow}–R{q.estimateHigh}</p>
                  <p className="text-ink-soft">{q.summary.join(" · ")}</p>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </Panel>

        <Panel className="md:col-span-2" tone="sun" title="Bookings" icon={<ClockIcon size={20} className="text-gold-deep" />}>
          {bookings.length === 0 ? <EmptyState variant={b.division} title="No bookings yet" body="Share your listing link on WhatsApp to get started." /> : (
            <Stagger as="ul" className="space-y-2">
              {bookings.map((x) => (
                <StaggerItem as="li" key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-raised p-3 text-sm shadow-sm">
                  <div><p className="font-bold">{x.service}</p><p className="text-ink-soft">{customer(x.customerId)} · {x.date}</p></div>
                  <div className="flex items-center gap-2"><StatusPill status={x.status} /><BookingActions id={x.id} status={x.status} role="business" /></div>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </Panel>

        <Panel className="md:col-span-2" title="Service listings" icon={<StorefrontIcon size={20} className="text-div-deep" />} action={<Link href="/dashboard/business/profile" className="text-xs font-bold text-div-deep underline">Manage</Link>}>
          {b.services.length === 0 ? <EmptyState variant={b.division} title="No services yet" body="Add your services so customers can book. The AI writer can draft them for you." /> : (
            <Stagger as="ul" className="space-y-2 text-sm">
              {b.services.map((s) => (
                <StaggerItem as="li" key={s.name} className="flex items-center justify-between gap-2 rounded-2xl bg-div-soft px-3 py-2">
                  <span className="font-semibold">{s.name}</span><span className="pill" style={{ background: div.hex }}>from R{s.priceFrom}</span>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </Panel>

        <Panel className="md:col-span-2" tone="sky" title="Mobile studio & travel fees" icon={<RideHailIcon size={20} className="text-teal-deep" />}>
          <MobileStudioSettings mobile={b.mobile} />
        </Panel>

        <Panel className="md:col-span-4" tone="sun" title="Pre-orders & pop-up slots" icon={<PackageIcon size={20} className="text-gold-deep" />}>
          {(b.batches ?? []).length > 0 && (
            <Stagger as="ul" className="mb-5 grid gap-3 md:grid-cols-2">
              {b.batches!.map((x) => (
                <StaggerItem as="li" key={x.id} className="rounded-2xl bg-raised p-4 text-sm shadow-sm">
                  <div className="flex flex-wrap justify-between gap-2"><strong>{x.title}</strong><span className="text-ink-soft">{x.reserved}/{x.limit} · closes {new Date(x.closesAt).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" })}</span></div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line"><div className="grow-x h-full rounded-full" style={{ width: `${Math.round((x.reserved / x.limit) * 100)}%`, background: "linear-gradient(90deg,#d19a36,#cf7627,#c45a2a)" }} /></div>
                  <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                    {x.pickupSlots.map((s) => <li key={s.id} className="pill pill-gold">{s.label}: {s.booked}/{s.capacity}</li>)}
                  </ul>
                  <ul className="mt-2 text-xs text-ink-soft">
                    {reservations.filter((r) => r.batchId === x.id).map((r) => <li key={r.id}>{customer(r.customerId)} × {r.qty} ({x.pickupSlots.find((s) => s.id === r.slotId)?.label})</li>)}
                  </ul>
                </StaggerItem>
              ))}
            </Stagger>
          )}
          <details open={(b.batches ?? []).length === 0 && b.division === "craft"} className="group">
            <summary className="cursor-pointer text-sm font-extrabold text-gold-deep">Publish a new batch or pop-up</summary>
            <div className="mt-3"><NewBatchForm /></div>
          </details>
        </Panel>

        {b.division === "sound" && (
          <Panel className="md:col-span-4" id="gig-alerts" title="Gig stand-in alerts" icon={<MegaphoneIcon size={20} className="text-indigo-deep" />} action={<GigStandInButton defaultArea={b.area} />}>
            <GigAlertLog alerts={alerts} myBusinessId={b.id} />
          </Panel>
        )}

        <Panel className="md:col-span-2" tone="blush" title="Community compliance" icon={<SponsorCrestIcon size={20} className="text-indigo-deep" />} action={<Link href="/outreach" transitionTypes={["nav-forward"]} className="text-xs font-bold text-indigo-deep underline">Outreach board</Link>}>
          {compliance ? (
            <div className="space-y-4">
              <ComplianceMeter c={compliance} celebrate />
              <p className="text-sm text-ink-soft">Mainstream businesses commit to sponsoring {compliance.quota} community requests every month (programme range 2 to 5).</p>
              <div>
                <h3 className="text-sm font-extrabold">Sponsorship history</h3>
                {sponsoredAll.length === 0 ? <p className="mt-1 text-sm text-ink-soft">None yet.</p> : (
                  <ul className="mt-1 space-y-1 text-sm">
                    {sponsoredAll.map((o) => <li key={o.id} className="flex justify-between gap-2"><span>{o.title}</span><span className="text-ink-soft">{o.sponsoredAt ? new Date(o.sponsoredAt).toLocaleDateString("en-ZA") : ""}</span></li>)}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink-soft">Informal solopreneurs have no sponsorship quota. You can still share the outreach board with your customers.</p>
          )}
        </Panel>

        <div className="md:col-span-2"><NotificationList items={notifications} /></div>
      </div>
    </div>
  );
}

export default function BusinessDashboard() {
  return (
    <AnimatedPage>
      <BusinessDashboardContent />
    </AnimatedPage>
  );
}
