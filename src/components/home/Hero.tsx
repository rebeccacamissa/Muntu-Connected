"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { usePrefs, useT } from "@/components/prefs/PrefsProvider";
import { ArrowRightIcon } from "@/components/icons/MuntuIcons";

const line: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } } };
const word: Variants = {
  hidden: { y: "115%", rotate: 6, opacity: 0 },
  show: { y: "0%", rotate: 0, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 20, mass: 0.9 } },
};

/**
 * Kinetic headline: each word springs up from below its own mask.
 * The second clause (after the comma) takes the brand gradient.
 * Re-runs when the language changes.
 */
export function KineticHeadline() {
  const t = useT();
  const { prefs } = usePrefs();
  const text = t("hero.headline");
  const clauses = text.split(/(?<=[,፣])\s*/);

  return (
    <motion.h1 key={prefs.lang} lang={prefs.lang} variants={line} initial="hidden" animate="show" aria-label={text}
      className="display-heading text-[2.8rem] font-semibold leading-[0.94] sm:text-7xl lg:text-8xl">
      {clauses.map((clause, ci) => (
        <span key={ci} className="block" aria-hidden>
          {clause.split(/\s+/).filter(Boolean).map((w, wi) => (
            <span key={wi} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <motion.span variants={word} className={`inline-block origin-bottom-left ${ci > 0 ? "text-gradient" : ""}`}>
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
}

/** A soft, warm light wash behind the hero (hidden in Low Data Mode). */
export function HeroBackdrop() {
  const blobs = [
    { c: "#d4be99", x: "8%", y: "6%", s: 420, d: 18 },
    { c: "#cf7627", x: "62%", y: "-4%", s: 380, d: 22 },
    { c: "#59613d", x: "72%", y: "48%", s: 360, d: 20 },
    { c: "#9a4e2e", x: "18%", y: "56%", s: 300, d: 26 },
  ];
  return (
    <div aria-hidden className="ld-hide pointer-events-none absolute -top-40 bottom-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden">
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full opacity-35 blur-3xl"
          style={{ left: b.x, top: b.y, width: b.s, height: b.s, background: b.c }}
          animate={{ x: [0, 40, -30, 0], y: [0, -30, 25, 0], scale: [1, 1.12, 0.95, 1] }}
          transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-canvas to-transparent" />
    </div>
  );
}

export function HeroCopy() {
  const t = useT();
  return (
    <div className="relative mx-auto max-w-4xl text-center">
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 border-y border-sandstone/70 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-granite-deep">
        <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-protea" /><span className="relative h-2 w-2 rounded-full bg-protea" /></span>
        Cape Town · Kaapstad · iKapa
      </motion.p>
      <div className="mt-6"><KineticHeadline /></div>
      <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6 }} className="mx-auto mt-6 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg">
        {t("hero.sub")}
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }} className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/directory" transitionTypes={["nav-forward"]} className="btn btn-primary !px-7 !py-3 text-base">
          {t("hero.browse")} <ArrowRightIcon size={18} />
        </Link>
        <Link href="/auth?mode=signup" className="btn btn-ghost !px-7 !py-3 text-base">{t("hero.list")}</Link>
      </motion.div>
    </div>
  );
}
