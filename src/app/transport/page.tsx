import { Suspense } from "react";
import type { Metadata } from "next";
import { TransportRoutePanel } from "@/components/workflows/TransportRoutePanel";
import { MODE_COLORS, MODE_ICONS } from "@/components/directory/Badges";
import { MODE_META, type TransitMode } from "@/lib/transport";
import { AnimatedPage } from "@/components/fx/AnimatedPage";
import { Reveal, Stagger, StaggerItem } from "@/components/fx/Motion";
import { T } from "@/components/prefs/PrefsProvider";

export const metadata: Metadata = { title: "Getting There" };

export default function TransportPage() {
  return (
    <AnimatedPage>
      <div className="space-y-8">
        <header className="editorial-banner relative -mx-4 overflow-hidden px-4 py-10 sm:rounded-xl sm:px-10">
          <div aria-hidden className="pattern-kente absolute inset-y-0 right-0 w-2/5 opacity-10" style={{ backgroundColor: "var(--gold)" }} />
          <div className="relative">
            <Reveal><h1 className="font-display text-4xl font-semibold sm:text-6xl"><T k="transport.title" /></h1></Reveal>
            <Reveal delay={0.1}>
              <p className="mt-3 max-w-2xl text-white/90">
                Compare MyCiTi, Golden Arrow, Metrorail, minibus taxis and Uber between Cape Town areas, with rough fares and travel times.
              </p>
            </Reveal>
          </div>
        </header>
        <Reveal><Suspense fallback={<div className="card h-40 animate-pulse" aria-label="Loading route planner" />}><TransportRoutePanel /></Suspense></Reveal>
        <Stagger as="ul" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(MODE_META) as TransitMode[]).map((m) => {
            const I = MODE_ICONS[m];
            return (
              <StaggerItem as="li" key={m} className="card card-interactive group p-4 text-sm">
                <span className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" style={{ background: MODE_COLORS[m] }}><I size={28} /></span>
                <p className="mt-3 font-extrabold">{MODE_META[m].name}</p>
                <p className="mt-1 text-xs text-ink-soft">{MODE_META[m].note}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </AnimatedPage>
  );
}
