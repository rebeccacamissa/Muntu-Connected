import { AnimatedPage } from "@/components/fx/AnimatedPage";
import Link from "next/link";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { read } from "@/lib/db";
import { complianceFor } from "@/lib/compliance";
import { DIVISIONS } from "@/lib/divisions";
import { DIVISION_ICONS, POWER_META } from "@/components/directory/Badges";
import { BusinessCard } from "@/components/directory/BusinessCard";
import { DashboardHeader, NotificationList, Panel, Stat, StatusPill } from "@/components/dashboard/Shell";
import { BookingActions } from "@/components/business/BusinessControls";
import { RouteDirector } from "@/components/workflows/RouteDirector";
import { GigStandInButton } from "@/components/workflows/GigStandIn";
import { ShareStoryButton } from "@/components/outreach/OutreachClient";
import { EmptyState } from "@/components/fx/Art";
import { Reveal, Stagger, StaggerItem, Tilt } from "@/components/fx/Motion";
import { CalculatorIcon, ClockIcon, HeartIcon, PackageIcon, SearchIcon, UsersIcon } from "@/components/icons/MuntuIcons";

export const metadata: Metadata = { title: "Customer dashboard" };

async function CustomerDashboardContent() {
  const user = await requireRole("customer");
  const db = await read();
  const biz = (id: string) => db.businesses.find((b) => b.id === id);

  const favorites = user.favorites.map(biz).filter((b): b is NonNullable<typeof b> => Boolean(b)).map((b) => ({ ...b, compliance: complianceFor(b, db.outreach) }));
  const bookings = db.bookings.filter((b) => b.customerId === user.id && b.status !== "cancelled").sort((a, b) => a.date.localeCompare(b.date));
  const reservations = db.reservations.filter((r) => r.customerId === user.id);
  const quotes = db.quotes.filter((q) => q.customerId === user.id);
  const myStories = db.outreach.filter((o) => o.authorId === user.id);
  const liveNow = db.businesses.filter((b) => b.power !== "offline" && b.badgeStatus === "approved").sort((a, b) => b.rating - a.rating).slice(0, 6);
  const notifications = db.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-6">
      <DashboardHeader eyebrow="Customer portal" title={`Sawubona, ${user.name.split(" ")[0]}`} tone="customer">
        <Link href="/directory" transitionTypes={["nav-forward"]} className="btn bg-white text-[#a8315a]"><SearchIcon size={18} /> Discover</Link>
      </DashboardHeader>

      {/* Bento grid (#54) */}
      <div className="grid gap-4 md:grid-cols-4">
        <Reveal><Stat label="Upcoming bookings" value={bookings.length} color="pink" /></Reveal>
        <Reveal delay={0.06}><Stat label="Favourites" value={favorites.length} color="coral" /></Reveal>
        <Reveal delay={0.12}><Stat label="Pre-orders" value={reservations.reduce((s, r) => s + r.qty, 0)} color="gold" /></Reveal>
        <Reveal delay={0.18}><Stat label="Quotes asked" value={quotes.length} color="teal" /></Reveal>

        <Panel className="md:col-span-4" title="Discover" icon={<SearchIcon size={20} className="text-indigo-deep" />}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DIVISIONS.map((d) => {
              const I = DIVISION_ICONS[d.id];
              return (
                <Tilt key={d.id} max={8}>
                  <Link href={`/directory?division=${d.id}`} transitionTypes={["nav-forward"]} className="group flex flex-col gap-2 rounded-3xl p-4 text-sm font-bold text-white shadow-md" style={{ background: `linear-gradient(140deg, ${d.hex}, color-mix(in srgb, ${d.hex} 60%, #15122a))` }}>
                    <I size={30} className="transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" /> {d.name}
                  </Link>
                </Tilt>
              );
            })}
          </div>
          <h3 className="mt-5 text-sm font-extrabold text-teal-deep">Working right now</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {liveNow.map((b) => (
              <Link key={b.id} href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className={`chip ${POWER_META[b.power].anim}`}>
                <span className="h-2 w-2 rounded-full" style={{ background: POWER_META[b.power].bg }} /> {b.name}
              </Link>
            ))}
          </div>
        </Panel>

        <Panel className="md:col-span-2" tone="sun" title="Active bookings" icon={<ClockIcon size={20} className="text-gold-deep" />}>
          {bookings.length === 0 && reservations.length === 0 ? (
            <EmptyState variant="glow" title="No bookings yet" body="Find someone in the directory and book in a tap." action={<Link href="/directory" className="btn btn-primary">Browse</Link>} />
          ) : (
            <Stagger as="ul" className="space-y-2">
              {bookings.map((b) => (
                <StaggerItem as="li" key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-raised p-3 text-sm shadow-sm">
                  <div>
                    <p className="font-bold">{b.service}</p>
                    <p className="text-ink-soft">{biz(b.businessId)?.name} · {b.date}</p>
                  </div>
                  <div className="flex items-center gap-2"><StatusPill status={b.status} /><BookingActions id={b.id} status={b.status} role="customer" /></div>
                </StaggerItem>
              ))}
              {reservations.map((r) => {
                const b = biz(r.businessId);
                const batch = b?.batches?.find((x) => x.id === r.batchId);
                const slot = batch?.pickupSlots.find((s) => s.id === r.slotId);
                return (
                  <StaggerItem as="li" key={r.id} className="flex items-center gap-2 rounded-2xl bg-raised p-3 text-sm shadow-sm">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-saffron text-white"><PackageIcon size={16} /></span>
                    <span><strong>{r.qty} × {batch?.title}</strong> · {b?.name} · {slot?.label}</span>
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}
          {quotes.length > 0 && (
            <>
              <h3 className="mt-4 text-sm font-extrabold">Quote requests</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {quotes.map((q) => <li key={q.id} className="flex items-center justify-between gap-2"><span>{biz(q.businessId)?.name}: <strong>R{q.estimateLow}–R{q.estimateHigh}</strong></span><StatusPill status={q.status} /></li>)}
              </ul>
            </>
          )}
        </Panel>

        <Panel className="md:col-span-2" tone="blush" title="Saved favourites" icon={<HeartIcon size={20} filled className="text-bokaap" />}>
          {favorites.length === 0 ? (
            <EmptyState variant="glow" title="No favourites yet" body="Tap the heart on any business to save it here." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {favorites.map((b) => <BusinessCard key={b.id} b={b} favorite canFavorite />)}
            </div>
          )}
        </Panel>

        <Panel className="md:col-span-2" title="Community outreach" icon={<UsersIcon size={20} className="text-coral-deep" />} action={<Link href="/outreach" className="text-xs font-bold text-coral-deep underline">View board</Link>}>
          <p className="text-sm text-ink-soft">Facing a milestone you can&apos;t afford? Ask for a sponsored service from a local business.</p>
          <div className="mt-3"><ShareStoryButton signedInName={user.name} /></div>
          {myStories.length > 0 && (
            <ul className="mt-4 space-y-2 text-sm">
              {myStories.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-2 rounded-2xl border border-line p-3">
                  <span className="font-semibold">{o.title}</span>
                  <StatusPill status={o.status === "pending" ? "in review" : o.status} />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 rounded-2xl bg-div-soft p-4" data-division="sound">
            <p className="text-sm font-bold text-div-deep">Hosting an event and your act cancelled?</p>
            <div className="mt-2"><GigStandInButton /></div>
          </div>
        </Panel>

        <Panel className="md:col-span-2" tone="sky" title="Transport calculator" icon={<CalculatorIcon size={20} className="text-teal-deep" />}>
          <RouteDirector compact />
        </Panel>

        <div className="md:col-span-4"><NotificationList items={notifications} /></div>
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  return (
    <AnimatedPage>
      <CustomerDashboardContent />
    </AnimatedPage>
  );
}
