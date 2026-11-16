import Link from "next/link";
import type { ReactNode } from "react";
import type { Notification } from "@/lib/types";
import { BellIcon, MegaphoneIcon, SponsorCrestIcon, CalculatorIcon, ClockIcon, ShieldCheckIcon } from "@/components/icons/MuntuIcons";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/fx/Motion";
import { EmptyState, FloatingFlora } from "@/components/fx/Art";
import { MarkReadButton } from "./MarkReadButton";

const HERO: Record<string, string> = {
  customer: "linear-gradient(135deg,#e0628f,#e07a5f 55%,#e9b949)",
  business: "linear-gradient(135deg,#1f9d8f,#2fb2c4 50%,#5b44c8)",
  admin: "linear-gradient(135deg,#5b44c8,#3f2aa0 50%,#e0628f)",
};

/** Colour-blocked dashboard banner. */
export function DashboardHeader({ eyebrow, title, children, tone = "customer" }: { eyebrow: string; title: string; children?: ReactNode; tone?: keyof typeof HERO }) {
  return (
    <header className="relative -mx-4 overflow-hidden px-4 py-8 text-white sm:mx-0 sm:rounded-[2.5rem] sm:px-8" style={{ background: HERO[tone] }}>
      <FloatingFlora />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-widest text-white/85">{eyebrow}</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">{title}</h1>
        </Reveal>
        {children && <Reveal delay={0.1} className="flex flex-wrap gap-2 [&_.btn-ghost]:border-white/60 [&_.btn-ghost]:bg-white/15 [&_.btn-ghost]:text-white">{children}</Reveal>}
      </div>
    </header>
  );
}

const TONES = {
  plain: "card",
  blush: "card tint-blush",
  sage: "card tint-sage",
  sky: "card tint-sky",
  sun: "card tint-sun",
} as const;

export function Panel({ id, title, icon, action, children, className = "", tone = "plain" }: { id?: string; title: string; icon?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; tone?: keyof typeof TONES }) {
  return (
    <Reveal className={className}>
      <section id={id} className={`${TONES[tone]} h-full p-5`} aria-labelledby={id ? `${id}-h` : undefined}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id={id ? `${id}-h` : undefined} className="flex items-center gap-2 text-lg font-extrabold">{icon}{title}</h2>
          {action}
        </div>
        {children}
      </section>
    </Reveal>
  );
}

const STAT_BG = {
  pink: "linear-gradient(135deg,#e0628f,#e07a5f)",
  teal: "linear-gradient(135deg,#1f9d8f,#2fb2c4)",
  indigo: "linear-gradient(135deg,#5b44c8,#6a4fd8)",
  gold: "linear-gradient(135deg,#e9b949,#e8902a)",
  lime: "linear-gradient(135deg,#8fbf3f,#1f9d8f)",
  coral: "linear-gradient(135deg,#e07a5f,#b8335f)",
} as const;

/** Colour-block stat tile with a count-up number (#53, #54). */
export function Stat({ label, value, hint, color = "teal", suffix, prefix, text }: { label: string; value: number; hint?: string; color?: keyof typeof STAT_BG; suffix?: string; prefix?: string; text?: string }) {
  return (
    <div className="relative h-full overflow-hidden rounded-[1.75rem] p-4 text-white shadow-lg" style={{ background: STAT_BG[color] }}>
      <span aria-hidden className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/15" />
      <p className="relative text-xs font-bold uppercase tracking-wide text-white/85">{label}</p>
      <p className="relative mt-1 font-display text-4xl font-extrabold">{text ?? <CountUp value={value} prefix={prefix} suffix={suffix} />}</p>
      {hint && <p className="relative mt-0.5 text-xs text-white/85">{hint}</p>}
    </div>
  );
}

const KIND_ICON = { "gig-alert": MegaphoneIcon, quote: CalculatorIcon, booking: ClockIcon, badge: ShieldCheckIcon, sponsor: SponsorCrestIcon } as const;
const KIND_COLOR = { "gig-alert": "#5b44c8", quote: "#1f9d8f", booking: "#e8902a", badge: "#2fb2c4", sponsor: "#e0628f" } as const;

export function NotificationList({ items }: { items: Notification[] }) {
  const unread = items.some((n) => !n.read);
  return (
    <Panel id="notifications" title="Notifications" icon={<BellIcon size={20} className={`text-coral-deep ${unread ? "bell-ring" : ""}`} />} action={unread ? <MarkReadButton /> : null}>
      {items.length === 0 ? (
        <EmptyState title="You're all caught up" body="New bookings, quotes and alerts will land here." />
      ) : (
        <Stagger as="ul" className="space-y-2">
          {items.slice(0, 8).map((n) => {
            const I = KIND_ICON[n.kind];
            return (
              <StaggerItem as="li" key={n.id} className={`flex gap-3 rounded-2xl border p-3 text-sm transition-colors ${n.read ? "border-line" : "border-transparent bg-tint-blush"}`}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white" style={{ background: KIND_COLOR[n.kind] }}><I size={18} /></span>
                <div className="min-w-0">
                  <p className="font-bold">{n.href ? <Link href={n.href} className="hover:underline">{n.title}</Link> : n.title}{!n.read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-coral align-middle" />}</p>
                  <p className="text-ink-soft">{n.body}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{new Date(n.createdAt).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" })}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </Panel>
  );
}

/** Filled, colour-coded status pill (#10). */
export function StatusPill({ status }: { status: string }) {
  const cls =
    ["confirmed", "completed", "responded", "approved", "open", "sponsored"].includes(status) ? "pill-good"
    : ["cancelled", "rejected", "hidden"].includes(status) ? "pill-bad"
    : ["new", "in review"].includes(status) ? "pill-info"
    : "pill-warn";
  return <span className={`pill capitalize ${cls}`}>{status}</span>;
}
