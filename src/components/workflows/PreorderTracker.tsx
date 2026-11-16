"use client";

import { useEffect, useState, useTransition } from "react";
import { motion } from "motion/react";
import { reserveSlot } from "@/app/actions";
import type { PreorderBatch } from "@/lib/types";
import { PackageIcon } from "@/components/icons/MuntuIcons";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function fmt(ms: number) {
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4), s = Math.floor((ms % 6e4) / 1e3);
  return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m ${String(s).padStart(2, "0")}s`;
}

/** Countdown ring that drains and shifts colour teal -> gold -> coral as time runs out (#40). */
function CountdownRing({ remaining, total, label }: { remaining: number; total: number; label: string }) {
  const frac = Math.max(0, Math.min(1, remaining / total));
  const color = remaining < 6 * 36e5 ? "#e07a5f" : remaining < 24 * 36e5 ? "#e9b949" : "#1f9d8f";
  const R = 34, C = 2 * Math.PI * R;
  return (
    <div className="relative grid h-24 w-24 shrink-0 place-items-center">
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r={R} fill="none" stroke="var(--line)" strokeWidth="7" />
        <motion.circle cx="40" cy="40" r={R} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={C}
          initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - frac), stroke: color }} transition={{ duration: 1, ease: "easeOut" }} />
      </svg>
      <span className="px-2 text-center text-[11px] font-extrabold leading-tight" style={{ color }}>{label}</span>
    </div>
  );
}

/** Craft & Culinary: batch limits, countdown, pop-up slot reservations. */
export function PreorderTracker({ businessId, batch, canReserve }: { businessId: string; batch: PreorderBatch; canReserve: boolean }) {
  const now = useNow();
  const [slot, setSlot] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [pending, start] = useTransition();
  const toast = useToast();
  const left = batch.limit - batch.reserved;
  const pct = Math.round((batch.reserved / batch.limit) * 100);
  const remaining = now === null ? null : Math.max(0, batch.closesAt - now);
  const total = batch.closesAt - (batch.opensAt ?? batch.closesAt - 7 * 864e5);
  const closed = remaining === 0 || left <= 0;

  return (
    <section data-division="craft" className="card overflow-hidden" aria-labelledby={`batch-${batch.id}`}>
      <div className="pattern-kente h-2 opacity-70" aria-hidden />
      <div className="p-5">
        <div className="flex items-center gap-4">
          <CountdownRing remaining={remaining ?? total} total={total} label={closed ? (left <= 0 ? "Sold out" : "Closed") : remaining === null ? "..." : fmt(remaining)} />
          <div className="min-w-0 flex-1">
            <h3 id={`batch-${batch.id}`} className="flex items-center gap-2 text-lg font-extrabold"><PackageIcon size={20} className="text-div-deep" /> {batch.title}</h3>
            <div className="mt-2 flex justify-between text-xs font-bold">
              <span>{batch.reserved} of {batch.limit} reserved</span>
              {/* Scarcity nudge shakes when stock is low */}
              <span className={left <= 5 && left > 0 ? "animate-[shake_0.5s_ease-in-out_1s_3] text-coral-deep" : "text-ink-soft"}>{left > 0 ? `Only ${left} left` : "None left"}</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={batch.limit} aria-valuenow={batch.reserved} aria-label="Batch filled">
              <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg,#e9b949,#e8902a,#e07a5f)" }} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
            </div>
          </div>
        </div>

        <fieldset className="mt-5" disabled={closed}>
          <legend className="label">Pick-up / pop-up slots</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {batch.pickupSlots.map((s) => {
              const free = s.capacity - s.booked;
              const on = slot === s.id;
              return (
                <motion.label key={s.id} whileHover={free > 0 ? { y: -3 } : undefined} whileTap={free > 0 ? { scale: 0.96 } : undefined}
                  className={`relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 p-3 text-sm transition-colors ${on ? "border-div bg-div-soft" : "border-line bg-raised"} ${free <= 0 ? "opacity-50" : ""}`}>
                  <input type="radio" name={`slot-${batch.id}`} value={s.id} className="sr-only" disabled={free <= 0} checked={on} onChange={() => setSlot(s.id)} />
                  <span className="font-bold">{s.label}</span>
                  <span className="text-xs text-ink-soft">{free > 0 ? `${free} of ${s.capacity} open` : "Full"}</span>
                  <span className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-div" style={{ width: `${(s.booked / s.capacity) * 100}%` }} /></span>
                </motion.label>
              );
            })}
          </div>
        </fieldset>

        {canReserve ? (
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <label className="w-24"><span className="label">Qty</span>
              <input type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="field" disabled={closed} />
            </label>
            <button className="btn btn-div" disabled={closed || !slot || pending}
              onClick={(e) => {
                const el = e.currentTarget;
                start(async () => {
                  const r = await reserveSlot(businessId, batch.id, slot, qty);
                  if (r.ok) { burst(el, { count: 28 }); toast({ kind: "celebrate", title: "Reserved!", body: r.message }); }
                  else toast({ kind: "error", title: r.error });
                });
              }}>
              {pending ? "Reserving..." : "Reserve my spot"}
            </button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">Log in as a customer to reserve a slot.</p>
        )}
      </div>
    </section>
  );
}
