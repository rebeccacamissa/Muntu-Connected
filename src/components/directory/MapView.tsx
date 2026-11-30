"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AREAS, areaById } from "@/lib/transport";
import { divisionById } from "@/lib/divisions";
import { CloseIcon } from "@/components/icons/MuntuIcons";
import { DIVISION_ICONS, POWER_META, PowerBadge } from "./Badges";
import { BookingBuilder } from "./BookingBuilder";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import type { CardBusiness } from "./BusinessCard";

/** Illustrated SVG map of Cape Town with animated pins (#35). No map service, no tiles. */
const W = 400, H = 360;
export const projX = (lng: number) => ((lng - 18.33) / 0.37) * W;
export const projY = (lat: number) => ((-33.8 - lat) / 0.33) * H;

export const LAND = "M140 0 L400 0 L400 295 L238 305 L151 338 L110 360 L32 360 L32 327 L22 262 L43 164 L54 120 L100 40 Z";
export const MOUNTAIN = "M50 190 C60 168 72 160 84 166 C96 150 112 152 122 172 C126 196 112 214 92 222 C70 226 52 214 50 190 Z";

export function CapeTownBase({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Illustrated map of Cape Town">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#59777a" /><stop offset="1" stopColor="#25415c" /></linearGradient>
        <pattern id="waves" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 6c6-6 12 6 24 0" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" /></pattern>
      </defs>
      <rect width={W} height={H} fill="url(#sea)" opacity="0.85" />
      <rect width={W} height={H} fill="url(#waves)" />
      <path d={LAND} fill="var(--tint-sun)" stroke="var(--gold)" strokeWidth="2" />
      <path d={MOUNTAIN} fill="var(--fynbos-green)" opacity="0.35" />
      <text x="58" y="240" fontSize="10" fontWeight="700" fill="var(--fynbos-green-deep)">Table Mountain</text>
      <text x="8" y="80" fontSize="11" fontWeight="800" fill="#fff" opacity="0.8">Atlantic</text>
      <text x="230" y="345" fontSize="11" fontWeight="800" fill="#fff" opacity="0.8">False Bay</text>
      {AREAS.map((a) => (
        <circle key={a.id} cx={projX(a.lng)} cy={projY(a.lat)} r="2.5" fill="var(--ink-soft)" opacity="0.35" />
      ))}
      {children}
    </svg>
  );
}

export function MapView({ businesses }: { businesses: CardBusiness[] }) {
  const [sel, setSel] = useState<string | null>(null);
  const { motionOff } = usePrefs();
  const selected = businesses.find((b) => b.id === sel);

  // Spread businesses that share an area around its centre.
  const byArea = new Map<string, CardBusiness[]>();
  for (const b of businesses) byArea.set(b.area, [...(byArea.get(b.area) ?? []), b]);
  const pins = [...byArea.entries()].flatMap(([areaId, list]) => {
    const a = areaById(areaId);
    if (!a) return [];
    return list.map((b, i) => {
      const angle = (i / list.length) * Math.PI * 2;
      const r = list.length > 1 ? 12 : 0;
      return { b, x: projX(a.lng) + Math.cos(angle) * r, y: projY(a.lat) + Math.sin(angle) * r };
    });
  });

  return (
    <div className="card relative overflow-hidden p-2">
      <CapeTownBase className="w-full">
        {pins.map(({ b, x, y }, i) => {
          const power = POWER_META[b.power];
          const active = sel === b.id;
          return (
            <motion.g
              key={b.id}
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.1 + i * 0.06 }}
              style={{ cursor: "pointer" }}
              onClick={() => setSel(active ? null : b.id)}
              role="button"
              tabIndex={0}
              aria-label={`${b.name}, ${power.label}`}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(active ? null : b.id)}
            >
              {b.power !== "offline" && !motionOff && (
                <circle cx={x} cy={y} r="8" fill={power.bg} opacity="0.4">
                  <animate attributeName="r" values="8;18;8" dur="2.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.45;0;0.45" dur="2.4s" repeatCount="indefinite" />
                </circle>
              )}
              <path d={`M${x} ${y} c-7-8-9-12-9-16a9 9 0 0 1 18 0c0 4-2 8-9 16Z`} fill={power.bg} stroke="#fff" strokeWidth={active ? 3 : 1.5} transform={active ? `translate(0 -3)` : undefined} />
              <circle cx={x} cy={y - 16} r="3.2" fill="#fff" />
            </motion.g>
          );
        })}
      </CapeTownBase>

      <div className="flex flex-wrap gap-2 p-2 text-xs font-bold" aria-label="Power status legend">
        {(Object.keys(POWER_META) as (keyof typeof POWER_META)[]).map((status) => (
          <span key={status} className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded-full" style={{ background: POWER_META[status].bg }} /> {POWER_META[status].label}</span>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            data-division={selected.division}
            initial={{ y: 40, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="card absolute inset-x-3 bottom-3 p-4 sm:left-auto sm:w-80"
          >
            <button className="absolute right-3 top-3 rounded-full p-1 hover:bg-div-soft" onClick={() => setSel(null)}><CloseIcon size={16} title="Close" /></button>
            {(() => { const I = DIVISION_ICONS[selected.division]; return <p className="flex items-center gap-1 text-xs font-bold text-div-deep"><I size={14} /> {divisionById(selected.division).name}</p>; })()}
            <Link href={`/directory/${selected.id}`} transitionTypes={["nav-forward"]} className="mt-1 block text-lg font-extrabold hover:underline">{selected.name}</Link>
            <p className="text-xs text-ink-soft">{areaById(selected.area)?.name}</p>
            <div className="mt-2"><PowerBadge status={selected.power} /></div>
            <div className="mt-3 flex gap-2">
              <BookingBuilder business={selected} />
              <Link href={`/directory/${selected.id}`} transitionTypes={["nav-forward"]} className="btn btn-ghost">View</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
