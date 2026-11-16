"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, type PanInfo } from "motion/react";
import type { DivisionId, PowerStatus } from "@/lib/types";
import { DIVISION_ICONS, POWER_META } from "@/components/directory/Badges";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { ArrowRightIcon, ChevronIcon } from "@/components/icons/MuntuIcons";

export interface ReelDivision {
  id: DivisionId;
  name: string;
  industry: string;
  blurb: string;
  hex: string;
  pattern: string;
  count: number;
  power: Record<PowerStatus, number>;
  liveNames: string[];
}


/** Signed shortest distance on a ring of n items (e.g. -2..1 for n=4). */
const ringDist = (i: number, active: number, n: number) => ((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);

/**
 * 3D perspective card reel for the four divisions.
 * Layers: tinted backdrop glow -> drifting division icons -> cards on a curved track,
 * each card with its own depth layers (translateZ) that parallax as it tilts.
 */
export function DivisionReel({ divisions }: { divisions: ReelDivision[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const { motionOff } = usePrefs();
  const n = divisions.length;
  // Card spacing adapts to the viewport so side cards peek in on phones.
  const [spacing, setSpacing] = useState(270);
  useEffect(() => {
    const fit = () => setSpacing(Math.min(270, Math.round(window.innerWidth * 0.62)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const go = (d: number) => setActive((a) => (a + d + n) % n);

  useEffect(() => {
    if (paused || motionOff) return;
    const t = setInterval(() => setActive((a) => (a + 1) % n), 4800);
    return () => clearInterval(t);
  }, [paused, motionOff, n]);

  const current = divisions[active];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Divisions"
      className="relative mx-auto mt-14 max-w-6xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
    >
      {/* Layer 1: backdrop glow tinted by the front card's division */}
      <motion.div aria-hidden className="ld-hide pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-3xl"
        animate={{ backgroundColor: current.hex }} transition={{ duration: 0.8 }} />

      {/* Layer 2: division icons drifting with parallax opposite to the track */}
      <motion.div aria-hidden className="ld-hide pointer-events-none absolute inset-0" animate={{ x: -active * 30 }} transition={{ type: "spring", stiffness: 60, damping: 20 }}>
        {divisions.map((d, i) => {
          const I = DIVISION_ICONS[d.id];
          return (
            <motion.span key={d.id} className="absolute" style={{ left: `${8 + i * 26}%`, top: i % 2 ? "6%" : "78%", color: d.hex }}
              animate={{ y: [0, -14, 0], rotate: [0, 8, 0] }} transition={{ duration: 7 + i * 1.5, repeat: Infinity, ease: "easeInOut" }}>
              <I size={44} className="opacity-25" />
            </motion.span>
          );
        })}
      </motion.div>

      {/* Layer 3: the track */}
      <motion.div
        className="relative h-[29rem] touch-pan-y select-none sm:h-[30rem]"
        style={{ perspective: 1400, transformStyle: "preserve-3d" }}
        onPanEnd={(_, info: PanInfo) => { if (info.offset.x < -50) go(1); else if (info.offset.x > 50) go(-1); }}
      >
        {divisions.map((d, i) => {
          const dist = ringDist(i, active, n);
          const far = Math.abs(dist) >= 2;
          return (
            <motion.div
              key={d.id}
              className="absolute left-1/2 top-4 -ml-[8.75rem] w-[17.5rem] sm:-ml-[9.5rem] sm:w-[19rem]"
              style={{ transformStyle: "preserve-3d", zIndex: 10 - Math.abs(dist) * 2 }}
              initial={false}
              animate={{
                x: dist * spacing,
                rotateY: dist * -32,
                z: -Math.abs(dist) * 200,
                scale: 1 - Math.abs(dist) * 0.1,
                opacity: far ? 0.25 : 1 - Math.abs(dist) * 0.2,
                filter: dist === 0 ? "blur(0px)" : `blur(${Math.abs(dist) * 1.5}px)`,
              }}
              transition={{ type: "spring", stiffness: 170, damping: 24, mass: 0.9 }}
              onClick={() => dist !== 0 && setActive(i)}
              aria-hidden={dist !== 0}
            >
              <ReelCard d={d} isFront={dist === 0} />
            </motion.div>
          );
        })}
      </motion.div>

      {/* Controls */}
      <div className="relative mt-2 flex items-center justify-center gap-4">
        <button type="button" className="btn btn-ghost !h-11 !w-11 !p-0" onClick={() => go(-1)}><ChevronIcon dir="left" size={20} title="Previous division" /></button>
        <div className="flex gap-2" role="tablist" aria-label="Choose division">
          {divisions.map((d, i) => (
            <button key={d.id} role="tab" aria-selected={i === active} aria-label={d.name} onClick={() => setActive(i)}
              className="relative h-2.5 overflow-hidden rounded-full bg-sandstone/30 transition-[width] duration-500" style={{ width: i === active ? 40 : 10 }}>
              {i === active && <motion.span layoutId="reel-dot" className="absolute inset-0 rounded-full" style={{ background: d.hex }} transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-ghost !h-11 !w-11 !p-0" onClick={() => go(1)}><ChevronIcon size={20} title="Next division" /></button>
      </div>
      <p className="sr-only" aria-live="polite">{current.name}: {current.count} businesses</p>
    </section>
  );
}

/** A single division card with cursor tilt, specular highlight and layered depth. */
function ReelCard({ d, isFront }: { d: ReelDivision; isFront: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { motionOff } = usePrefs();
  const rx = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const I = DIVISION_ICONS[d.id];

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || !isFront || motionOff) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 16);
    rx.set(-(py - 0.5) * 16);
    el.style.setProperty("--sx", `${px * 100}%`);
    el.style.setProperty("--sy", `${py * 100}%`);
    el.style.setProperty("--so", "1");
  };
  const onLeave = () => { rx.set(0); ry.set(0); ref.current?.style.setProperty("--so", "0.6"); };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      className={`specular relative cursor-pointer overflow-hidden rounded-3xl border border-sandstone/50 bg-raised shadow-xl ${isFront ? "shadow-[0_30px_60px_-24px_rgb(43_42_38/0.45)]" : ""}`}
      data-division={d.id}
    >
      {/* Depth layer: pattern band */}
      <div className="relative h-32 overflow-hidden" style={{ background: `linear-gradient(135deg, ${d.hex}, color-mix(in srgb, ${d.hex} 55%, #c8b08b))` }}>
        <div className={`${d.pattern} ld-hide absolute inset-0 opacity-20`} style={{ backgroundColor: "#fff" }} />
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/15" />
      </div>
      {/* Depth layer: icon tile floats forward */}
      <div className="absolute left-5 top-20 grid h-16 w-16 place-items-center rounded-2xl bg-raised shadow-lg" style={{ transform: "translateZ(50px)", color: d.hex }}>
        <I size={34} />
      </div>
      <div className="space-y-3 p-5 pt-10" style={{ transform: "translateZ(25px)" }}>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-ink-soft">{d.industry}</p>
          <h3 className="font-display text-2xl font-extrabold">{d.name}</h3>
          <p className="mt-1 text-sm text-ink-soft">{d.blurb}</p>
        </div>
        {/* Embedded power-availability badges (custom SVG icons) */}
        <ul className="flex flex-wrap gap-1.5" aria-label={`Power availability in ${d.name}`}>
          {(Object.keys(POWER_META) as PowerStatus[]).map((p) => {
            const m = POWER_META[p];
            return (
              <li key={p} className={`badge ${m.cls} ${d.power[p] && p !== "offline" ? m.anim : ""}`} title={m.label}>
                <m.Icon size={14} color="currentColor" /> {d.power[p]} <span className="sr-only">{m.label}</span>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between pt-1">
          <span className="text-sm font-bold">{d.count} {d.count === 1 ? "business" : "businesses"}</span>
          {isFront ? (
            <Link href={`/directory?division=${d.id}`} transitionTypes={["nav-forward"]} className="btn btn-div !min-h-9 !py-1.5 text-sm" style={{ transform: "translateZ(30px)" }}>
              Explore <ArrowRightIcon size={16} />
            </Link>
          ) : (
            <span className="text-xs font-bold text-ink-soft">Tap to view</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
