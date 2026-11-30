"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AREAS, MODE_META, areaById, planRoute } from "@/lib/transport";
import { ArrowRightIcon, ClockIcon } from "@/components/icons/MuntuIcons";
import { MODE_COLORS, MODE_ICONS } from "@/components/directory/Badges";
import { CapeTownBase, projX, projY } from "@/components/directory/MapView";
import { CountUp } from "@/components/fx/Motion";

function AreaSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="flex-1"><span className="label">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose area</option>
        {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
    </label>
  );
}

/** Animated route line with a vehicle travelling along it (#42). */
function RouteMap({ from, to, mode }: { from: string; to: string; mode: keyof typeof MODE_COLORS }) {
  const a = areaById(from)!, b = areaById(to)!;
  const x1 = projX(a.lng), y1 = projY(a.lat), x2 = projX(b.lng), y2 = projY(b.lat);
  const mx = (x1 + x2) / 2 - (y2 - y1) * 0.25, my = (y1 + y2) / 2 + (x2 - x1) * 0.25;
  const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  const color = MODE_COLORS[mode];
  const ends: [number, number, string][] = [[x1, y1, "#9a4e2e"], [x2, y2, "#25415c"]];
  return (
    <div className="ld-hide overflow-hidden rounded-2xl border border-line">
      <CapeTownBase className="h-56 w-full">
        <path d={d} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
        <motion.path key={`${from}-${to}`} d={d} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} />
        {ends.map(([x, y, c], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="10" fill={c} opacity="0.3"><animate attributeName="r" values="8;16;8" dur="2s" repeatCount="indefinite" /></circle>
            <circle cx={x} cy={y} r="6" fill={c} stroke="#fff" strokeWidth="2" />
          </g>
        ))}
        <circle key={`v-${from}-${to}`} r="7" fill={color} stroke="#fff" strokeWidth="2.5" style={{ offsetPath: `path("${d}")`, animation: "travel 3s ease-in-out 1.2s infinite alternate" }} />
      </CapeTownBase>
    </div>
  );
}

/** Cape Town route director across MyCiTi, Golden Arrow, Metrorail, minibus taxi and Uber. */
export function RouteDirector({ defaultFrom = "", defaultTo = "", compact }: { defaultFrom?: string; defaultTo?: string; compact?: boolean }) {
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const options = useMemo(() => (from && to && from !== to ? planRoute(from, to) : []), [from, to]);

  return (
    <section className={compact ? "" : "card p-4 sm:p-6"} aria-label="Route director">
      <div className="flex flex-col gap-3 sm:flex-row">
        <AreaSelect value={from} onChange={setFrom} label="From" />
        <AreaSelect value={to} onChange={setTo} label="To" />
      </div>

      {from && to && from === to && <p className="mt-3 text-sm text-ink-soft">You are in the same area. Walking or a short taxi hop should do it.</p>}

      {options.length > 0 && (
        <>
          <div className="mt-4"><RouteMap from={from} to={to} mode={options[0].mode} /></div>
          <p className="mt-4 text-sm text-ink-soft" aria-live="polite">About <strong className="font-display text-lg text-ink"><CountUp value={options[0].km} decimals={1} suffix=" km" duration={0.8} /></strong> by road. Cheapest direct options first.</p>
          <ul className={`mt-3 grid gap-3 ${compact ? "" : "md:grid-cols-2"}`}>
            <AnimatePresence mode="popLayout">
              {options.map((o, n) => {
                const I = MODE_ICONS[o.mode];
                const c = MODE_COLORS[o.mode];
                return (
                  <motion.li key={`${from}-${to}-${o.mode}`} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 + n * 0.08, type: "spring", stiffness: 260, damping: 26 }}
                    className={`rounded-2xl border-2 p-3 ${o.direct ? "bg-raised" : "border-dashed bg-canvas"}`} style={{ borderColor: o.direct ? `${c}55` : undefined }}>
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow" style={{ background: c }}><I size={24} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{MODE_META[o.mode].name}</p>
                        <p className="flex items-center gap-1 text-xs text-ink-soft"><ClockIcon size={12} /> ~{o.minutes} min {o.direct ? "" : "· needs a connection"}</p>
                      </div>
                      <p className="text-right font-display text-lg font-extrabold" style={{ color: o.mode === "uber" ? "var(--ink)" : c }}>
                        R{o.fare.low}{o.fare.high !== o.fare.low && <span className="text-sm font-semibold">–{o.fare.high}</span>}
                      </p>
                    </div>
                    {(o.fromHub || o.toHub) && o.direct && (
                      <p className="mt-2 flex items-center gap-1 text-xs text-ink-soft">{o.fromHub ?? "Nearest stop"} <ArrowRightIcon size={12} /> {o.toHub ?? "nearest stop"}</p>
                    )}
                    <p className="mt-1 text-xs text-ink-soft">{o.advice}</p>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <p className="mt-3 text-xs text-ink-soft">Fares and times are planning estimates, not live operator data. Check MyCiTi, Golden Arrow and Metrorail service alerts before travelling.</p>
        </>
      )}
    </section>
  );
}
