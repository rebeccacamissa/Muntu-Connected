"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform, type Variants } from "motion/react";
import { usePrefs } from "@/components/prefs/PrefsProvider";

/* ---------------------------------------------------------- Scroll reveal (#13) */
export function Reveal({ children, className, delay = 0, y = 24 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* --------------------------------------------------------- Staggered lists (#14) */
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 24 } },
};
export function Stagger({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" }) {
  const C = as === "ul" ? motion.ul : motion.div;
  return (
    <C className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
      {children}
    </C>
  );
}
export function StaggerItem({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" }) {
  const C = as === "li" ? motion.li : motion.div;
  return <C className={className} variants={item}>{children}</C>;
}

/* ----------------------------------------- Number that counts / rolls (#24 #41 #43 #53) */
export function CountUp({ value, prefix = "", suffix = "", decimals = 0, duration = 1.4, className }: { value: number; prefix?: string; suffix?: string; decimals?: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const last = useRef(0);
  const { motionOff } = usePrefs();
  const fmt = (n: number) => `${prefix}${n.toLocaleString("en-ZA", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (motionOff) { el.textContent = fmt(value); last.current = value; return; }
    const controls = animate(last.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { el.textContent = fmt(v); },
    });
    last.current = value;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, motionOff]);

  return <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(0)}</span>;
}

/* ------------------------------------------------------------- Typewriter (#23) */
export function Typewriter({ words, className }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState(words[0]);
  const [deleting, setDeleting] = useState(false);
  const { motionOff } = usePrefs();

  useEffect(() => {
    if (motionOff) return;
    const word = words[i % words.length];
    const t = setTimeout(() => {
      if (!deleting) {
        if (text.length < word.length) setText(word.slice(0, text.length + 1));
        else setDeleting(true);
      } else if (text.length > 0) setText(word.slice(0, text.length - 1));
      else { setDeleting(false); setI((n) => n + 1); }
    }, !deleting && text.length === word.length ? 1600 : deleting ? 45 : 85);
    return () => clearTimeout(t);
  }, [text, deleting, i, words, motionOff]);

  return (
    <span className={className}>
      <span aria-hidden>{text}</span>
      <span aria-hidden className="ml-0.5 inline-block w-[3px] animate-pulse bg-current align-[-0.1em]" style={{ height: "0.9em" }} />
      <span className="sr-only">{words.join(", ")}</span>
    </span>
  );
}

/* ----------------------------------------------------------- 3D tilt card (#25) */
export function Tilt({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const { motionOff } = usePrefs();
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }}
      onPointerMove={(e) => {
        if (motionOff || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
    >
      {children}
    </motion.div>
  );
}

/* --------------------------------------------------------- Parallax layer (#19) */
export function Parallax({ children, className, speed = 0.3 }: { children: ReactNode; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-speed * 100}px`, `${speed * 100}px`]);
  return <motion.div ref={ref} className={className} style={{ y }}>{children}</motion.div>;
}

/* ------------------------------------------------ Page scroll progress bar (#20) */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-[3px] origin-left"
      style={{ scaleX, background: "linear-gradient(90deg,#e07a5f,#e0628f,#5b44c8,#1f9d8f,#e9b949)" }}
    />
  );
}

/* ------------------------------------------------- Star rating that fills (#37) */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  if (!value) return <span className="text-xs font-semibold text-ink-soft">New</span>;
  return (
    <span ref={ref} className="inline-flex items-center gap-0.5" aria-label={`Rated ${value.toFixed(1)} out of 5`} role="img">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
            <defs>
              <clipPath id={`s${i}-${size}-${Math.round(value * 10)}`}>
                <motion.rect x="0" y="0" height="24" initial={{ width: 0 }} animate={{ width: inView ? 24 * fill : 0 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.5, ease: "easeOut" }} />
              </clipPath>
            </defs>
            <path d="M12 2.8l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7L12 2.8Z" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M12 2.8l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7L12 2.8Z" fill="var(--gold)" clipPath={`url(#s${i}-${size}-${Math.round(value * 10)})`} />
          </svg>
        );
      })}
      <span className="ml-1 text-xs font-bold text-gold-deep">{value.toFixed(1)}</span>
    </span>
  );
}

/* ------------------------------ Global button ripple (#49): one listener for all .btn */
export function RippleLayer() {
  const { motionOff } = usePrefs();
  useEffect(() => {
    if (motionOff) return;
    const onDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>(".btn");
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const span = document.createElement("span");
      span.className = "ripple";
      span.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(span);
      setTimeout(() => span.remove(), 650);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [motionOff]);
  return null;
}

/* ---------------- Magnetic cursor pull (one listener for every .btn / [data-magnetic]) */
export function MagneticLayer({ strength = 0.28, max = 10 }: { strength?: number; max?: number }) {
  const { motionOff } = usePrefs();
  useEffect(() => {
    if (motionOff || !window.matchMedia("(pointer: fine)").matches) return;
    let current: HTMLElement | null = null;
    const reset = (el: HTMLElement | null) => { el?.style.removeProperty("--mx"); el?.style.removeProperty("--my"); };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".btn, [data-magnetic]");
      if (el !== current) { reset(current); current = el; }
      if (!el || (el as HTMLButtonElement).disabled) return;
      const r = el.getBoundingClientRect();
      const clamp = (v: number) => Math.max(-max, Math.min(max, v));
      el.style.setProperty("--mx", `${clamp((e.clientX - (r.left + r.width / 2)) * strength)}px`);
      el.style.setProperty("--my", `${clamp((e.clientY - (r.top + r.height / 2)) * strength)}px`);
    };
    const onLeave = () => { reset(current); current = null; };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      reset(current);
    };
  }, [motionOff, strength, max]);
  return null;
}
