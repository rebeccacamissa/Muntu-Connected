import { AnimatedPage } from "@/components/fx/AnimatedPage";
import type { Metadata } from "next";
import { connection } from "next/server";
import { read } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { complianceFor, minutesAgo } from "@/lib/compliance";
import { ComplianceMeter } from "@/components/directory/Badges";
import { OutreachCard, ShareStoryButton } from "@/components/outreach/OutreachClient";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/fx/Motion";
import { EmptyState } from "@/components/fx/Art";
import { CheckIcon, SponsorCrestIcon } from "@/components/icons/MuntuIcons";
import { T } from "@/components/prefs/PrefsProvider";

export const metadata: Metadata = { title: "Community Outreach" };

async function OutreachPageContent() {
  await connection();
  const [dbResult, userResult] = await Promise.allSettled([read(), getCurrentUser()]);
  if (dbResult.status === "rejected") {
    return (
      <section className="card mx-auto max-w-2xl p-8 text-center" role="alert">
        <h1 className="display-heading text-3xl">The outreach board is temporarily unavailable</h1>
        <p className="mt-2 text-sm text-ink-soft">Your story and sponsorship records have not been changed. Try loading the board again.</p>
        <a href="/outreach" className="btn btn-primary mt-5">Retry</a>
      </section>
    );
  }
  const db = dbResult.value;
  const user = userResult.status === "fulfilled" ? userResult.value : null;
  const myBiz = user?.businessId ? db.businesses.find((b) => b.id === user.businessId) : undefined;
  const compliance = myBiz ? complianceFor(myBiz, db.outreach) : null;
  const recent = minutesAgo(30);

  // Just-sponsored requests stay on the board (flipped) for a while so the moment isn't lost.
  const board = db.outreach
    .filter((o) => o.status === "open" || (o.status === "sponsored" && (o.sponsoredAt ?? 0) > recent))
    .sort((a, b) => a.neededBy.localeCompare(b.neededBy));
  const fulfilled = db.outreach.filter((o) => o.status === "sponsored").sort((a, b) => (b.sponsoredAt ?? 0) - (a.sponsoredAt ?? 0)).slice(0, 6);
  const sponsorName = (id?: string) => db.businesses.find((b) => b.id === id)?.name;

  let sponsorBlock: string | undefined;
  if (!user || user.role !== "business") sponsorBlock = "Mainstream business accounts can sponsor.";
  else if (myBiz?.classification !== "mainstream") sponsorBlock = "Sponsoring is part of the mainstream business programme.";
  else if (myBiz.badgeStatus !== "approved") sponsorBlock = "Available once your mainstream badge is approved.";

  return (
    <div className="space-y-10">
      <header className="editorial-banner relative -mx-4 overflow-hidden px-4 py-10 sm:rounded-xl sm:px-10">
        <div aria-hidden className="pattern-kente absolute inset-y-0 right-0 w-2/5 opacity-10" style={{ backgroundColor: "var(--gold)" }} />
        <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <Reveal><h1 className="font-display text-4xl font-semibold sm:text-6xl"><T k="outreach.title" /></h1></Reveal>
            <Reveal delay={0.1}>
              <p className="mt-3 max-w-2xl text-white/80">
                Real people, real milestones. Post a story asking for a sponsored service, and Cape Town&apos;s mainstream businesses step in as part of their monthly community commitment.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-5 flex gap-6">
                <p><span className="block font-display text-4xl font-semibold"><CountUp value={board.filter((o) => o.status === "open").length} /></span><span className="text-xs font-bold uppercase tracking-widest text-white/80">Open requests</span></p>
                <p><span className="block font-display text-4xl font-semibold"><CountUp value={db.outreach.filter((o) => o.status === "sponsored").length} /></span><span className="text-xs font-bold uppercase tracking-widest text-white/80">Sponsored</span></p>
              </div>
            </Reveal>
          </div>
          <ShareStoryButton signedInName={user?.verified ? user.name : undefined} />
        </div>
      </header>

      {compliance && (
        <Reveal>
          <div className="card max-w-md p-4">
            <p className="mb-2 text-sm font-bold">{myBiz!.name}: your sponsorship quota</p>
            <ComplianceMeter c={compliance} celebrate />
          </div>
        </Reveal>
      )}

      <section aria-labelledby="open-title">
        <h2 id="open-title" className="display-heading text-3xl">Open requests</h2>
        {board.length === 0 ? (
          <div className="card mt-4"><EmptyState title="Every request is sponsored" body="Thank you, Cape Town. Check back soon." /></div>
        ) : (
          <Stagger className="mt-5 grid gap-5 md:grid-cols-2">
            {board.map((o) => (
              <StaggerItem key={o.id} className="h-full">
                <OutreachCard o={o} disabledReason={sponsorBlock} sponsoredBy={o.status === "sponsored" ? sponsorName(o.sponsorBusinessId) : undefined} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>

      {fulfilled.length > 0 && (
        <section aria-labelledby="done-title" className="tint-sage -mx-4 px-4 py-8 sm:rounded-[2.5rem] sm:px-8">
          <h2 id="done-title" className="display-heading text-3xl">Recently sponsored</h2>
          <Stagger as="ul" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fulfilled.map((o) => (
              <StaggerItem as="li" key={o.id} className="card p-4 text-sm">
                <p className="pill pill-good w-fit"><CheckIcon size={14} /> Sponsored</p>
                <p className="mt-2 font-bold">{o.title}</p>
                {sponsorName(o.sponsorBusinessId) && <p className="mt-1 flex items-center gap-1 text-indigo-deep"><SponsorCrestIcon size={14} /> {sponsorName(o.sponsorBusinessId)}</p>}
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </div>
  );
}

export default function OutreachPage() {
  return (
    <AnimatedPage>
      <OutreachPageContent />
    </AnimatedPage>
  );
}
