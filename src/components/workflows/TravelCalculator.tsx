"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AREAS, areaById, roadKm, travelFee } from "@/lib/transport";
import type { Business } from "@/lib/types";
import { CountUp } from "@/components/fx/Motion";
import { RideHailIcon } from "@/components/icons/MuntuIcons";

/** Customer-facing travel fee, with an odometer-style roll to the result (#43). */
export function TravelFeeCalculator({ business }: { business: Pick<Business, "name" | "area" | "mobile"> }) {
  const [to, setTo] = useState("");
  const cfg = business.mobile;
  const res = useMemo(() => {
    const from = areaById(business.area);
    const dest = areaById(to);
    if (!cfg || !from || !dest) return null;
    const km = roadKm(from, dest);
    return { km, ...travelFee(cfg, km) };
  }, [to, business.area, cfg]);

  if (!cfg?.enabled) return null;
  return (
    <section data-division="trades" className="card overflow-hidden" aria-labelledby="tf-title">
      <div className="flex items-center gap-2 bg-gradient-to-r from-turquoise to-teal px-5 py-3 text-white">
        <motion.span animate={{ x: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}><RideHailIcon size={22} /></motion.span>
        <h3 id="tf-title" className="text-lg font-extrabold">Mobile studio: travel fee</h3>
      </div>
      <div className="p-5">
        <p className="text-sm text-ink-soft">
          Based in {areaById(business.area)?.name}. R{cfg.baseFee} call-out, first {cfg.freeKm} km free, then R{cfg.perKm}/km. Travels up to {cfg.maxKm} km.
        </p>
        <label className="mt-3 block"><span className="label">Where should they come to?</span>
          <select className="field" value={to} onChange={(e) => setTo(e.target.value)}>
            <option value="">Choose your area</option>
            {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <AnimatePresence mode="wait">
          {res && (
            <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-4" aria-live="polite">
              {res.outOfRange ? (
                <p className="rounded-2xl bg-tint-blush p-3 text-sm font-semibold text-coral-deep">About {res.km} km away, outside {business.name}&apos;s {cfg.maxKm} km range. Ask on WhatsApp, or see transit options to visit them.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-tint-sky p-3 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-ink-soft">Distance</p>
                    <p className="font-display text-2xl font-extrabold text-teal-deep"><CountUp value={res.km} decimals={1} suffix=" km" duration={0.9} /></p>
                  </div>
                  <div className="rounded-2xl bg-div-solid p-3 text-center text-white">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">Travel fee</p>
                    <p className="font-display text-2xl font-extrabold"><CountUp value={res.fee} prefix="R" duration={1.1} /></p>
                  </div>
                  {res.billableKm > 0 && <p className="col-span-2 text-center text-xs text-ink-soft">{res.billableKm} km billable after the free radius</p>}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
