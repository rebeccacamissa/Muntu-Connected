"use client";

import { useOptimistic, useRef, useTransition } from "react";
import { motion } from "motion/react";
import { toggleFavorite } from "@/app/actions";
import { HeartIcon } from "@/components/icons/MuntuIcons";
import { burst } from "@/components/fx/confetti";
import { useToast } from "@/components/fx/Toast";

/** Heart with a protea-petal burst when saved (#33). */
export function FavoriteButton({ businessId, initial }: { businessId: string; initial: boolean }) {
  const [fav, setFav] = useOptimistic(initial);
  const [, start] = useTransition();
  const ref = useRef<HTMLButtonElement>(null);
  const toast = useToast();
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-pressed={fav}
      aria-label={fav ? "Remove from favourites" : "Save to favourites"}
      whileTap={{ scale: 0.8 }}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${fav ? "border-bokaap bg-bokaap/15 text-bokaap" : "border-line text-ink-soft hover:text-bokaap"}`}
      onClick={() =>
        start(async () => {
          const next = !fav;
          setFav(next);
          if (next && ref.current) burst(ref.current, { shape: "petal", count: 14, colors: ["#9a4e2e", "#c45a2a", "#d19a36"] });
          const r = await toggleFavorite(businessId);
          if (!r.ok) toast({ kind: "error", title: r.error });
          else if (next) toast({ kind: "celebrate", title: "Saved to favourites" });
        })
      }
    >
      <motion.span key={String(fav)} initial={{ scale: 0.4 }} animate={{ scale: [0.4, 1.35, 1] }} transition={{ duration: 0.45 }}>
        <HeartIcon filled={fav} size={20} />
      </motion.span>
    </motion.button>
  );
}
