import type { Metadata } from "next";
import { RouteDirector } from "@/components/workflows/RouteDirector";
import { MODE_COLORS, MODE_ICONS } from "@/components/directory/Badges";
import { MODE_META, type TransitMode } from "@/lib/transport";
import { AnimatedPage } from "@/components/fx/AnimatedPage";
import { Reveal, Stagger, StaggerItem } from "@/components/fx/Motion";
import { FloatingFlora } from "@/components/fx/Art";

export const metadata: Metadata = { title: "Getting There" };

export default function TransportPage() {
  return (
    <AnimatedPage>
      <div className="space-y-8">
        <header className="relative -mx-4 overflow-hidden px-4 py-10 text-white sm:rounded-[2.5rem] sm:px-10 clip-angle-b" style={{ background: "linear-gradient(135deg,#1f9d8f,#2fb2c4 45%,#5b44c8)" }}>
          <FloatingFlora />
          <div className="relative">
            <Reveal><h1 className="font-display text-4xl font-extrabold sm:text-6xl">Getting There</h1></Reveal>
            <Reveal delay={0.1}>
              <p className="mt-3 max-w-2xl text-white/90">
                Compare MyCiTi, Golden Arrow, Metrorail, minibus taxis and Uber between Cape Town areas, with rough fares and travel times.
              </p>
            </Reveal>
          </div>
        </header>
        <Reveal><RouteDirector /></Reveal>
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
