/**
 * Tiny dependency-free confetti / petal burst using the Web Animations API.
 * Skips itself in Low Data Mode and when the OS asks for reduced motion.
 */
const PALETTE = ["#e07a5f", "#e0628f", "#5b44c8", "#1f9d8f", "#e9b949", "#8fbf3f", "#2fb2c4"];

function motionAllowed() {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.lowData === "true") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function burst(
  origin: HTMLElement | { x: number; y: number },
  { count = 36, colors = PALETTE, shape = "confetti", spread = 1 }: { count?: number; colors?: string[]; shape?: "confetti" | "petal"; spread?: number } = {},
) {
  if (!motionAllowed()) return;
  const { x, y } = "getBoundingClientRect" in origin
    ? (() => { const r = origin.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()
    : origin;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden";
  document.body.appendChild(layer);

  const done: Promise<unknown>[] = [];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const size = shape === "petal" ? 8 + Math.random() * 6 : 6 + Math.random() * 6;
    const color = colors[i % colors.length];
    el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${shape === "petal" ? size * 1.5 : size * 0.6}px;background:${color};border-radius:${shape === "petal" ? "50% 50% 50% 0" : "2px"};`;
    layer.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const dist = (shape === "petal" ? 40 + Math.random() * 50 : 90 + Math.random() * 160) * spread;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - (shape === "petal" ? 10 : 60);
    const rot = Math.random() * 720 - 360;
    const anim = el.animate(
      [
        { transform: "translate(-50%,-50%) scale(0.4) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${rot}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.1}px), calc(-50% + ${dy + (shape === "petal" ? 30 : 140)}px)) scale(0.8) rotate(${rot * 1.4}deg)`, opacity: 0 },
      ],
      { duration: (shape === "petal" ? 700 : 1300) + Math.random() * 500, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" },
    );
    done.push(anim.finished);
  }
  Promise.all(done).finally(() => layer.remove());
}
