import { AnimatedPage } from "@/components/fx/AnimatedPage";
import Link from "next/link";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { read } from "@/lib/db";
import { complianceFor, daysAgo } from "@/lib/compliance";
import { DIVISIONS, divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import type { PowerStatus } from "@/lib/types";
import { ClassificationBadge, ComplianceMeter, DIVISION_ICONS, POWER_META } from "@/components/directory/Badges";
import { DashboardHeader, Panel, Stat } from "@/components/dashboard/Shell";
import { BadgeReviewButtons } from "@/components/dashboard/AdminButtons";
import { ModerateOutreachButtons } from "@/components/outreach/OutreachClient";
import { EmptyState } from "@/components/fx/Art";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/fx/Motion";
import { ShieldCheckIcon, SponsorCrestIcon, UsersIcon } from "@/components/icons/MuntuIcons";

export const metadata: Metadata = { title: "Admin" };

async function AdminDashboardContent() {
  await requireRole("admin");
  const db = await read();

  const pendingBadges = db.businesses.filter((b) => b.badgeStatus === "pending");
  const pendingOutreach = db.outreach.filter((o) => o.status === "pending");
  const mainstream = db.businesses.filter((b) => b.classification === "mainstream" && b.badgeStatus === "approved").map((b) => ({ b, c: complianceFor(b, db.outreach)! }));
  const behind = mainstream.filter((m) => !m.c.met);
  const weekAgo = daysAgo(7);

  const powerCounts = (Object.keys(POWER_META) as PowerStatus[]).map((p) => ({ p, n: db.businesses.filter((b) => b.power === p).length }));
  const divCounts = DIVISIONS.map((d) => ({ d, n: db.businesses.filter((b) => b.division === d.id).length }));
  const maxDiv = Math.max(1, ...divCounts.map((x) => x.n));
  const totalPower = Math.max(1, powerCounts.reduce((s, x) => s + x.n, 0));

  return (
    <div className="space-y-6">
      <DashboardHeader eyebrow="Admin portal" title="Moderation & metrics" tone="admin" />

      {/* Bento grid (#54) */}
      <div className="grid gap-4 md:grid-cols-4">
        <Reveal><Stat label="Businesses" value={db.businesses.length} hint={`${db.businesses.filter((b) => b.classification === "informal").length} solopreneurs`} color="indigo" /></Reveal>
        <Reveal delay={0.06}><Stat label="Users" value={db.users.length} hint={`${db.users.filter((u) => u.createdAt > weekAgo).length} new this week`} color="teal" /></Reveal>
        <Reveal delay={0.12}><Stat label="Open outreach" value={db.outreach.filter((o) => o.status === "open").length} hint={`${db.outreach.filter((o) => o.status === "sponsored").length} sponsored to date`} color="pink" /></Reveal>
        <Reveal delay={0.18}><Stat label="Behind on quota" value={behind.length} hint={`of ${mainstream.length} mainstream`} color={behind.length ? "coral" : "lime"} /></Reveal>

        <Panel className="md:col-span-2" tone="sky" title={`Badge review (${pendingBadges.length})`} icon={<ShieldCheckIcon size={20} className="text-teal-deep" />}>
          {pendingBadges.length === 0 ? <EmptyState title="No badges waiting" body="New business applications appear here." /> : (
            <Stagger as="ul" className="space-y-3">
              {pendingBadges.map((b) => {
                const I = DIVISION_ICONS[b.division];
                return (
                  <StaggerItem as="li" key={b.id} className="rounded-2xl bg-raised p-3 text-sm shadow-sm" >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="font-bold hover:underline">{b.name}</Link>
                      <ClassificationBadge classification={b.classification} status="approved" />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-ink-soft"><span style={{ color: divisionById(b.division).hex }}><I size={14} /></span> {divisionById(b.division).name} · {areaById(b.area)?.name} · WhatsApp +{b.whatsapp}</p>
                    {b.classification === "mainstream" && <p className="text-xs text-ink-soft">Committed to {b.sponsorQuota} sponsorships / month. Check company registration before approving.</p>}
                    <div className="mt-2"><BadgeReviewButtons id={b.id} /></div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </Panel>

        <Panel className="md:col-span-2" tone="blush" title={`Outreach to review (${pendingOutreach.length})`} icon={<UsersIcon size={20} className="text-coral-deep" />}>
          {pendingOutreach.length === 0 ? <EmptyState title="Nothing waiting" body="New community stories appear here for review." /> : (
            <Stagger as="ul" className="space-y-3">
              {pendingOutreach.map((o) => (
                <StaggerItem as="li" key={o.id} className="rounded-2xl bg-raised p-3 text-sm shadow-sm">
                  <p className="font-bold">{o.title}</p>
                  <p className="mt-1 text-ink-soft">{o.story}</p>
                  <p className="mt-1 text-xs text-ink-soft">{o.authorName} · {divisionById(o.division).name} · {areaById(o.area)?.name} · by {o.neededBy}</p>
                  <div className="mt-2"><ModerateOutreachButtons id={o.id} /></div>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </Panel>

        <Panel className="md:col-span-4" title="Mainstream compliance tracker" icon={<SponsorCrestIcon size={20} className="text-indigo-deep" />}>
          <Stagger as="ul" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {mainstream.map(({ b, c }) => (
              <StaggerItem as="li" key={b.id} className={`rounded-2xl border-2 p-3 ${c.met ? "border-teal/40 bg-tint-sage" : "border-coral/40 bg-tint-blush"}`}>
                <p className="mb-2 text-sm font-bold">{b.name}</p>
                <ComplianceMeter c={c} compact />
              </StaggerItem>
            ))}
          </Stagger>
        </Panel>

        {/* Animated bar chart (#53) */}
        <Panel className="md:col-span-2" title="Listings by division">
          <ul className="flex h-48 items-end justify-around gap-3 border-b-2 border-line px-2">
            {divCounts.map(({ d, n }, i) => {
              return (
                <li key={d.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="font-display text-lg font-extrabold" style={{ color: d.hex }}><CountUp value={n} /></span>
                  <div className="grow-y w-full max-w-14 rounded-t-2xl" style={{ height: `${(n / maxDiv) * 75}%`, background: `linear-gradient(to top, ${d.hex}, color-mix(in srgb, ${d.hex} 55%, #fff))`, animationDelay: `${i * 0.12}s` }} />
                </li>
              );
            })}
          </ul>
          <ul className="mt-2 flex justify-around gap-3 px-2 text-center text-[11px] font-bold">
            {divCounts.map(({ d }) => { const I = DIVISION_ICONS[d.id]; return <li key={d.id} className="flex flex-1 flex-col items-center gap-0.5" style={{ color: d.hex }}><I size={18} /><span className="text-ink-soft">{d.name}</span></li>; })}
          </ul>
        </Panel>

        <Panel className="md:col-span-2" title="Power status right now">
          <div className="flex h-5 overflow-hidden rounded-full">
            {powerCounts.map(({ p, n }, i) => <div key={p} className="grow-x h-full" style={{ width: `${(n / totalPower) * 100}%`, background: POWER_META[p].bg, animationDelay: `${i * 0.15}s` }} />)}
          </div>
          <ul className="mt-4 space-y-2">
            {powerCounts.map(({ p, n }) => {
              const m = POWER_META[p];
              return (
                <li key={p} className={`flex items-center justify-between rounded-2xl p-3 text-sm font-bold text-white ${m.anim}`} style={{ background: m.bg }}>
                  <span className="flex items-center gap-2"><m.Icon size={20} color="#fff" /> {m.label}</span>
                  <span className="font-display text-xl"><CountUp value={n} /></span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-ink-soft">{db.bookings.length} bookings · {db.quotes.length} quote requests · {db.reservations.length} pre-order reservations · {db.gigAlerts.length} gig alerts</p>
        </Panel>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AnimatedPage>
      <AdminDashboardContent />
    </AnimatedPage>
  );
}
