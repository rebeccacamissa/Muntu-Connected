"use client";

import { useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import type { ComplianceStatus } from "@/lib/compliance";
import { SponsorCrestIcon } from "@/components/icons/MuntuIcons";
import { burst } from "@/components/fx/confetti";

/** Sponsorship meter: segments fill as it scrolls into view; a met quota celebrates (#38). */
export function ComplianceMeter({ c, compact, celebrate = false }: { c: ComplianceStatus; compact?: boolean; celebrate?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (inView && celebrate && c.met && ref.current) {
      const t = setTimeout(() => ref.current && burst(ref.current, { count: 24, spread: 0.6 }), 200 + c.quota * 140);
      return () => clearTimeout(t);
    }
  }, [inView, celebrate, c.met, c.quota]);

  return (
    <div ref={ref} className={compact ? "" : "rounded-2xl border border-line bg-tint-sky p-3"}>
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
        <span className="inline-flex items-center gap-1 text-indigo-deep">
          <SponsorCrestIcon size={14} /> Community sponsor
        </span>
        <span className={c.met ? "text-teal-deep" : "text-ink-soft"}>
          {c.done}/{c.quota} this month{c.met ? " · met" : ""}
        </span>
      </div>
      <div className="mt-1.5 flex gap-1" role="meter" aria-valuemin={0} aria-valuemax={c.quota} aria-valuenow={c.done} aria-label="Monthly sponsorships">
        {Array.from({ length: c.quota }, (_, i) => (
          <span key={i} className="relative h-2 flex-1 overflow-hidden rounded-full bg-line">
            {i < c.done && (
              <motion.span
                className="absolute inset-0 origin-left rounded-full"
                style={{ background: c.met ? "linear-gradient(90deg,#526a58,#8d9458)" : "linear-gradient(90deg,#25415c,#9a4e2e)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: inView ? 1 : 0 }}
                transition={{ delay: 0.15 + i * 0.14, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </span>
        ))}
      </div>
      {!compact && (
        <p className="mt-2 text-xs text-ink-soft">
          {c.met ? "Monthly community commitment met. Thank you!" : `${c.remaining} more sponsorship${c.remaining === 1 ? "" : "s"} needed this month.`}
        </p>
      )}
    </div>
  );
}
