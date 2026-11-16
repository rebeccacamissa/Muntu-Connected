import Link from "next/link";
import { Suspense } from "react";
import { POWER_META } from "@/components/directory/Badges";
import { Protea } from "@/components/fx/Art";
import { Reveal } from "@/components/fx/Motion";
import { AnimatedPage } from "@/components/fx/AnimatedPage";
import { ArrowRightIcon, SolopreneurIcon, SponsorCrestIcon, UsersIcon } from "@/components/icons/MuntuIcons";
import { HeroBackdrop, HeroCopy } from "@/components/home/Hero";
import { ActivityTicker, DivisionReelSection, LiveCounters, OpenNowStrip, Spotlight, Stories } from "@/components/home/HomeLive";

function Skel({ h = "h-24" }: { h?: string }) {
  return <div className={`skeleton ${h} w-full`} />;
}

function ReelSkeleton() {
  return (
    <div className="mx-auto mt-14 flex h-[30rem] max-w-6xl items-start justify-center gap-6 pt-4">
      {["glow", "sound", "craft"].map((d, i) => (
        <div key={d} data-division={d} className={`skeleton h-[26rem] w-[17.5rem] !rounded-3xl ${i !== 1 ? "hidden scale-90 opacity-50 sm:block" : ""}`} />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <AnimatedPage>
      <div className="space-y-16 sm:space-y-24">
        {/* Kinetic hero + 3D division reel */}
        <section className="relative -mx-4 -mt-6 px-4 pb-6 pt-8 sm:-mt-10 sm:pt-16">
          <HeroBackdrop />
          <HeroCopy />
          <Suspense fallback={<ReelSkeleton />}><DivisionReelSection /></Suspense>
          <div className="relative mt-10">
            <Suspense fallback={<div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24 !rounded-3xl" />)}</div>}>
              <LiveCounters />
            </Suspense>
          </div>
        </section>

        {/* Activity ticker */}
        <div className="-mx-4 -mt-6">
          <Suspense fallback={<Skel h="h-12" />}><ActivityTicker /></Suspense>
        </div>

        {/* Who's open right now */}
        <section aria-labelledby="open-title" className="tint-sage -mx-4 px-4 py-10 sm:rounded-[2.5rem] sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="open-title" className="display-heading text-3xl">Who&apos;s open <span className="text-fynbos-deep">right now</span></h2>
            <div className="flex gap-3 text-xs font-bold">
              {(["grid", "backup"] as const).map((p) => <span key={p} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full" style={{ background: POWER_META[p].bg }} /> {POWER_META[p].label}</span>)}
            </div>
          </Reveal>
          <div className="mt-6"><Suspense fallback={<Skel />}><OpenNowStrip /></Suspense></div>
        </section>

        {/* Business of the week */}
        <section aria-label="Business of the week">
          <Suspense fallback={<Skel h="h-72" />}><Spotlight /></Suspense>
        </section>

        {/* Badges explainer */}
        <section className="grid gap-4 md:grid-cols-6">
          <Reveal className="md:col-span-3">
            <div className="tint-blush h-full rounded-[2rem] border border-sandstone/40 p-6">
              <h3 className="font-display text-2xl font-extrabold">Solo or mainstream, <span className="text-protea-deep">side by side</span></h3>
              <p className="mt-4 flex items-center gap-2 font-bold text-coral-deep"><SolopreneurIcon size={24} /> Informal solopreneurs</p>
              <p className="mt-2 flex items-center gap-2 font-bold text-indigo-deep"><SponsorCrestIcon size={24} /> Mainstream community sponsors</p>
              <p className="mt-4 text-sm text-ink-soft">Registered businesses sponsor 2 to 5 community requests every month.</p>
            </div>
          </Reveal>
          <Reveal className="md:col-span-3" delay={0.1}>
            <div className="h-full rounded-[2rem] bg-granite-solid p-6 text-white">
              <h3 className="font-display text-2xl font-extrabold">Live power badges</h3>
              <ul className="mt-4 space-y-3 font-bold">
                {(["grid", "backup", "offline"] as const).map((p) => {
                  const m = POWER_META[p];
                  return <li key={p} className={`flex items-center gap-3 ${m.anim}`}><span className="grid h-9 w-9 place-items-center rounded-full" style={{ background: m.bg }}><m.Icon size={20} color="#fff" /></span>{m.label}</li>;
                })}
              </ul>
            </div>
          </Reveal>
        </section>

        {/* Stories */}
        <section aria-labelledby="stories-title" className="grid items-center gap-8 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <h2 id="stories-title" className="display-heading text-3xl sm:text-5xl">Stories from <span className="text-gradient">the community</span></h2>
            <p className="mt-4 text-ink-soft">A job interview, a matric farewell, a memorial. Neighbours share a milestone and local businesses step in.</p>
            <Link href="/outreach" transitionTypes={["nav-forward"]} className="btn btn-accent mt-6"><UsersIcon size={18} /> Visit the outreach board</Link>
          </Reveal>
          <Suspense fallback={<Skel h="h-64" />}><Stories /></Suspense>
        </section>

        {/* CTA */}
        <Reveal>
          <section className="relative overflow-hidden rounded-[2.5rem] p-8 text-center text-white sm:p-14" style={{ background: "linear-gradient(135deg,#9a5a5f,#b37478 40%,#707849)" }}>
            <Protea className="ld-hide absolute -left-6 -top-6 h-40 w-40 text-white/15" style={{ animation: "spin 30s linear infinite" }} />
            <Protea className="ld-hide absolute -bottom-10 -right-6 h-52 w-52 text-white/10" style={{ animation: "float 9s ease-in-out infinite" }} />
            <h2 className="relative font-display text-3xl font-extrabold sm:text-5xl">Got a hustle? Get listed.</h2>
            <p className="relative mx-auto mt-3 max-w-lg text-white/90">Free for solopreneurs. Show your power status, take bookings and pre-orders, and reach customers across Cape Town.</p>
            <Link href="/auth?mode=signup" className="btn relative mt-6 bg-white !px-7 text-[#9a5a5f] hover:bg-[#f6e9ea]">Join Muntu Connected <ArrowRightIcon size={18} /></Link>
          </section>
        </Reveal>
      </div>
    </AnimatedPage>
  );
}
