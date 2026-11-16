"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { toggleFavorite } from "@/app/actions";
import { divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import { CloseIcon, HeartIcon, MapPinIcon } from "@/components/icons/MuntuIcons";
import { Stars } from "@/components/fx/Motion";
import { burst } from "@/components/fx/confetti";
import { useToast } from "@/components/fx/Toast";
import { EmptyState } from "@/components/fx/Art";
import { ClassificationBadge, PowerBadge, WhatsAppButton } from "./Badges";
import { DivisionBand, type CardBusiness } from "./BusinessCard";

/** Swipe-card "Discover" mode (#36): right = save, left = skip. Buttons for non-touch users. */
export function DiscoverDeck({ businesses, canFavorite, favorites }: { businesses: CardBusiness[]; canFavorite: boolean; favorites: string[] }) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(0);
  const toast = useToast();
  const current = businesses[index];
  const next = businesses[index + 1];

  async function decide(like: boolean) {
    if (!current) return;
    setDir(like ? 1 : -1);
    if (like) {
      burst({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, { shape: "petal", count: 18, colors: ["#e0628f", "#e9b949", "#e07a5f"] });
      if (canFavorite && !favorites.includes(current.id)) {
        const r = await toggleFavorite(current.id);
        toast(r.ok ? { kind: "celebrate", title: `Saved ${current.name}` } : { kind: "error", title: r.error });
      } else if (!canFavorite) {
        toast({ kind: "info", title: "Log in as a customer to save favourites" });
      }
    }
    setIndex((i) => i + 1);
  }

  if (!current) {
    return (
      <div className="card">
        <EmptyState title="You've seen everyone" body="Change your filters or start again." action={<button className="btn btn-primary" onClick={() => setIndex(0)}>Start over</button>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="relative h-[30rem]">
        {next && <DeckCard key={next.id} b={next} behind />}
        <AnimatePresence custom={dir}>
          <SwipeCard key={current.id} b={current} onDecide={decide} />
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-center gap-6">
        <motion.button whileTap={{ scale: 0.85 }} whileHover={{ rotate: -10 }} onClick={() => decide(false)} className="grid h-16 w-16 place-items-center rounded-full border-2 border-coral bg-raised text-coral shadow-lg" aria-label="Skip">
          <CloseIcon size={28} />
        </motion.button>
        <span className="text-sm font-bold text-ink-soft">{index + 1} / {businesses.length}</span>
        <motion.button whileTap={{ scale: 0.85 }} whileHover={{ rotate: 10 }} onClick={() => decide(true)} className="grid h-16 w-16 place-items-center rounded-full text-white shadow-lg" style={{ background: "linear-gradient(135deg,#e0628f,#e07a5f)" }} aria-label="Save">
          <HeartIcon size={28} filled />
        </motion.button>
      </div>
      <p className="mt-2 text-center text-xs text-ink-soft">Swipe right to save, left to skip.</p>
    </div>
  );
}

function SwipeCard({ b, onDecide }: { b: CardBusiness; onDecide: (like: boolean) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const likeOpacity = useTransform(x, [30, 140], [0, 1]);
  const nopeOpacity = useTransform(x, [-140, -30], [1, 0]);

  return (
    <motion.div
      className="absolute inset-0 touch-pan-y"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info: PanInfo) => {
        if (info.offset.x > 120 || info.velocity.x > 600) onDecide(true);
        else if (info.offset.x < -120 || info.velocity.x < -600) onDecide(false);
      }}
      initial={{ scale: 0.95, y: 10, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      variants={{ gone: (d: number) => ({ x: d >= 0 ? 500 : -500, rotate: d >= 0 ? 25 : -25, opacity: 0, transition: { duration: 0.35 } }) }}
      exit="gone"
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
    >
      <DeckCard b={b} />
      <motion.span style={{ opacity: likeOpacity }} className="pointer-events-none absolute left-5 top-6 -rotate-12 rounded-xl border-4 border-teal px-3 py-1 font-display text-2xl font-extrabold text-teal">SAVE</motion.span>
      <motion.span style={{ opacity: nopeOpacity }} className="pointer-events-none absolute right-5 top-6 rotate-12 rounded-xl border-4 border-coral px-3 py-1 font-display text-2xl font-extrabold text-coral">SKIP</motion.span>
    </motion.div>
  );
}

function DeckCard({ b, behind }: { b: CardBusiness; behind?: boolean }) {
  const div = divisionById(b.division);
  return (
    <article data-division={b.division} className={`card absolute inset-0 flex select-none flex-col overflow-hidden ${behind ? "scale-[0.94] translate-y-3 opacity-70" : ""}`}>
      <DivisionBand b={b} tall />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap gap-2"><PowerBadge status={b.power} /><ClassificationBadge classification={b.classification} status={b.badgeStatus} /></div>
        <h3 className="font-display text-2xl font-extrabold">{b.name}</h3>
        <p className="text-sm font-bold text-div-deep">{div.name}</p>
        <Stars value={b.rating} />
        <p className="text-sm text-ink-soft">{b.tagline}</p>
        <p className="flex items-center gap-1 text-xs text-ink-soft"><MapPinIcon size={14} /> {areaById(b.area)?.name}</p>
        {!behind && (
          <div className="mt-auto flex gap-2" onPointerDownCapture={(e) => e.stopPropagation()}>
            <WhatsAppButton number={b.whatsapp} text={`Hi ${b.name}, I found you on Muntu Connected.`} className="flex-1" />
            <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="btn btn-ghost">View</Link>
          </div>
        )}
      </div>
    </article>
  );
}
