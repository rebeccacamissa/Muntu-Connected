/**
 * Decorative, CSS-animated SVG art. Pure markup (works in server components),
 * hidden in Low Data Mode via .ld-hide and frozen for reduced motion.
 */
import type { CSSProperties, ReactNode } from "react";
import type { DivisionId } from "@/lib/types";

/* ------------------------------------------- Table Mountain skyline + sunrise (#21) */
export function SkylineArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 260" className={`ld-hide ${className}`} aria-hidden fill="none">
      <defs>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe08a" />
          <stop offset="60%" stopColor="#f9b17a" />
          <stop offset="100%" stopColor="#c45a2a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* sun rising behind the mountain */}
      <g style={{ animation: "rise 2.8s cubic-bezier(.16,1,.3,1) both" }}>
        <circle cx="330" cy="120" r="78" fill="url(#sun)" />
        <g stroke="#ffe08a" strokeWidth="3" strokeLinecap="round" opacity="0.8" style={{ transformOrigin: "330px 120px", animation: "spin 40s linear infinite" }}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <line key={i} x1={330 + Math.cos(a) * 92} y1={120 + Math.sin(a) * 92} x2={330 + Math.cos(a) * 110} y2={120 + Math.sin(a) * 110} />;
          })}
        </g>
      </g>
      {/* Lion's Head, Table Mountain, Devil's Peak */}
      <path
        pathLength={1}
        className="draw-path"
        d="M10 230 C40 228 60 200 80 160 C92 136 104 128 116 150 C130 176 140 196 160 196 L180 196 C190 140 200 116 214 112 L470 108 C486 110 494 120 502 142 C512 120 524 96 536 104 C552 116 566 170 590 230"
        stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
      />
      <path d="M10 230 C40 228 60 200 80 160 C92 136 104 128 116 150 C130 176 140 196 160 196 L180 196 C190 140 200 116 214 112 L470 108 C486 110 494 120 502 142 C512 120 524 96 536 104 C552 116 566 170 590 230 Z"
        fill="currentColor" fillOpacity="0.14" style={{ animation: "rise 2s 0.8s cubic-bezier(.16,1,.3,1) both" }} />
      {/* tablecloth cloud */}
      <g fill="#fff" opacity="0.85" style={{ animation: "float 9s ease-in-out infinite" }}>
        <ellipse cx="300" cy="104" rx="120" ry="10" />
        <ellipse cx="250" cy="98" rx="40" ry="12" />
        <ellipse cx="360" cy="98" rx="46" ry="12" />
      </g>
      {/* ocean waves */}
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.5">
        <path pathLength={1} className="draw-path" style={{ animationDelay: "0.6s" }} d="M20 248c20-8 40 8 60 0s40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------- Protea flower shape */
export function Protea({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <g fill="currentColor">
        <path d="M32 58c-11-4-17-14-16-27 6 4 11 6 16 6s10-2 16-6c1 13-5 23-16 27Z" opacity="0.55" />
        <path d="M32 36c-4-7-4-15 0-24 4 9 4 17 0 24Z" />
        <path d="M24 38c-6-4-9-11-8-19 6 3 9 9 10 16Z" opacity="0.8" />
        <path d="M40 38c6-4 9-11 8-19-6 3-9 9-10 16Z" opacity="0.8" />
        <path d="M18 42c-5-1-9-5-11-11 6 0 10 3 13 8Z" opacity="0.6" />
        <path d="M46 42c5-1 9-5 11-11-6 0-10 3-13 8Z" opacity="0.6" />
      </g>
    </svg>
  );
}

/** Floating protea and fynbos shapes drifting in the background (#22). */
export function FloatingFlora({ className = "" }: { className?: string }) {
  const items = [
    { left: "4%", top: "12%", size: 56, color: "#9a4e2e", dur: 9, delay: 0 },
    { left: "84%", top: "8%", size: 44, color: "#d19a36", dur: 11, delay: 1.2 },
    { left: "70%", top: "62%", size: 64, color: "#59777a", dur: 13, delay: 0.6 },
    { left: "14%", top: "70%", size: 38, color: "#59613d", dur: 8, delay: 2 },
    { left: "46%", top: "4%", size: 30, color: "#c45a2a", dur: 10, delay: 0.3 },
    { left: "92%", top: "80%", size: 34, color: "#25415c", dur: 12, delay: 1.6 },
  ];
  return (
    <div aria-hidden className={`ld-hide pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((it, i) => (
        <Protea key={i} className="absolute opacity-70" style={{ left: it.left, top: it.top, width: it.size, height: it.size, color: it.color, animation: `float ${it.dur}s ease-in-out ${it.delay}s infinite` }} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------- Empty states (#52) */
function Frame({ children, title, body, action }: { children: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-6 text-center">
      <div className="ld-hide mb-3 h-24 w-24 text-div">{children}</div>
      <p className="font-display text-lg font-bold">{title}</p>
      {body && <p className="mt-1 max-w-xs text-sm text-ink-soft">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function EmptyState({ variant = "sun", title, body, action }: { variant?: DivisionId | "sun"; title: string; body?: string; action?: ReactNode }) {
  const art: Record<string, ReactNode> = {
    /* sleeping drum */
    sound: (
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <ellipse cx="44" cy="46" rx="24" ry="8" />
        <path d="M20 46c0 10 10 16 14 22 2 4-1 8-1 14h22c0-6-3-10-1-14 4-6 14-12 14-22" />
        <path d="M30 52l14 14 14-14" strokeWidth="2" />
        {["z", "z", "Z"].map((z, i) => (
          <text key={i} x={70 + i * 6} y={34 - i * 8} fill="currentColor" stroke="none" fontSize={10 + i * 3} fontWeight="800" style={{ animation: `zzz 3s ease-in-out ${i * 0.7}s infinite` }}>{z}</text>
        ))}
      </svg>
    ),
    /* empty potjie pot with steam */
    craft: (
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M16 46h64M20 46c0 18 10 28 28 28s28-10 28-28M30 74l-4 10M66 74l4 10M48 76v8" />
        {[34, 48, 62].map((x, i) => (
          <path key={x} d={`M${x} 36c-4-5 4-8 0-14`} style={{ animation: `steam 2.6s ease-in-out ${i * 0.5}s infinite` }} />
        ))}
      </svg>
    ),
    /* comb and mirror */
    glow: (
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <ellipse cx="40" cy="40" rx="22" ry="24" />
        <path d="M56 58l22 24" strokeWidth="6" />
        <path d="M30 32c4-6 12-8 18-4" style={{ animation: "charge 2s ease-in-out infinite" }} />
      </svg>
    ),
    /* wrench in a frame */
    trades: (
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 12h14M12 12v14M84 12H70M84 12v14M12 84h14M12 84V70M84 84H70M84 84V70" />
        <g style={{ transformOrigin: "48px 48px", animation: "wiggle 2.4s ease-in-out infinite" }}>
          <path d="M62 26a12 12 0 0 0-16 16L28 60a5 5 0 0 0 7 7l18-18a12 12 0 0 0 16-16l-7 7-6-1-1-6 7-7Z" />
        </g>
      </svg>
    ),
    sun: (
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <circle cx="48" cy="48" r="16" />
        <g style={{ transformOrigin: "48px 48px", animation: "spin 18s linear infinite" }}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={48 + Math.cos(a) * 24} y1={48 + Math.sin(a) * 24} x2={48 + Math.cos(a) * 34} y2={48 + Math.sin(a) * 34} />;
          })}
        </g>
      </svg>
    ),
  };
  return (
    <div data-division={variant === "sun" ? undefined : variant}>
      <Frame title={title} body={body} action={action}>{art[variant]}</Frame>
    </div>
  );
}
