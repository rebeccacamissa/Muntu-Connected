"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronIcon, SponsorCrestIcon } from "@/components/icons/MuntuIcons";
import { usePrefs } from "@/components/prefs/PrefsProvider";

export interface Story { id: string; quote: string; who: string; detail: string; color: string }

/** Swipeable, auto-playing success-story carousel (#27). */
export function StoriesCarousel({ stories }: { stories: Story[] }) {
  const [[i, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const { motionOff } = usePrefs();
  const go = (d: number) => setState(([cur]) => [(cur + d + stories.length) % stories.length, d]);

  useEffect(() => {
    if (paused || motionOff || stories.length < 2) return;
    const t = setInterval(() => go(1), 5500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, motionOff, stories.length]);

  if (stories.length === 0) return null;
  const s = stories[i];

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      <div className="relative h-72 overflow-hidden rounded-[2rem] sm:h-64">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.figure
            key={s.id}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0, rotate: d > 0 ? 3 : -3 }),
              center: { x: 0, opacity: 1, rotate: 0 },
              exit: (d: number) => ({ x: d > 0 ? "-100%" : "100%", opacity: 0, rotate: d > 0 ? -3 : 3 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => { if (info.offset.x < -80) go(1); else if (info.offset.x > 80) go(-1); }}
            className="absolute inset-0 flex cursor-grab flex-col justify-between p-7 text-white active:cursor-grabbing"
            style={{ background: s.color }}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${stories.length}`}
          >
            <span aria-hidden className="pattern-beadwork absolute inset-0 opacity-15" style={{ backgroundColor: "#fff" }} />
            <span aria-hidden className="font-display text-7xl leading-none opacity-40">&ldquo;</span>
            <blockquote className="relative -mt-6 font-display text-xl font-bold leading-snug sm:text-2xl">{s.quote}</blockquote>
            <figcaption className="relative mt-4 flex items-center gap-2 text-sm">
              <SponsorCrestIcon size={18} />
              <span><strong>{s.who}</strong> · {s.detail}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5" role="tablist" aria-label="Choose story">
          {stories.map((st, n) => (
            <button key={st.id} role="tab" aria-selected={n === i} aria-label={`Story ${n + 1}`} onClick={() => setState([n, n > i ? 1 : -1])} className="relative h-2.5 overflow-hidden rounded-full bg-line transition-all duration-500" style={{ width: n === i ? 36 : 10 }}>
              {n === i && <motion.span layoutId="story-dot" className="absolute inset-0 rounded-full" style={{ background: st.color }} />}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost !px-3" onClick={() => go(-1)}><ChevronIcon dir="left" size={18} title="Previous story" /></button>
          <button className="btn btn-ghost !px-3" onClick={() => go(1)}><ChevronIcon size={18} title="Next story" /></button>
        </div>
      </div>
    </div>
  );
}
