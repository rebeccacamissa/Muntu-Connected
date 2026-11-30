import Link from "next/link";
import type { ComponentType } from "react";
import type { IconProps } from "@/components/icons/MuntuIcons";
import { read } from "@/lib/db";
import { complianceFor } from "@/lib/compliance";
import { divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import { CountUp, Reveal, Stars } from "@/components/fx/Motion";
import { DIVISION_ICONS, POWER_META, PowerBadge, WhatsAppButton } from "@/components/directory/Badges";
import { DivisionBand } from "@/components/directory/BusinessCard";
import { ArrowRightIcon, MegaphoneIcon, PackageIcon, SponsorCrestIcon } from "@/components/icons/MuntuIcons";
import { StoriesCarousel, type Story } from "./StoriesCarousel";
import { DivisionReel, type ReelDivision } from "./DivisionReel";
import { DIVISIONS } from "@/lib/divisions";

/* ----------------------------------------------------------- 3D division reel */
export async function DivisionReelSection() {
  const db = await read();
  const live = db.businesses.filter((b) => b.badgeStatus !== "rejected");
  const divisions: ReelDivision[] = DIVISIONS.map((d) => {
    const list = live.filter((b) => b.division === d.id);
    return {
      id: d.id, name: d.name, industry: d.industry, blurb: d.blurb, hex: d.hex, pattern: d.pattern,
      count: list.length,
      power: { grid: list.filter((b) => b.power === "grid").length, backup: list.filter((b) => b.power === "backup").length, offline: list.filter((b) => b.power === "offline").length },
      liveNames: list.filter((b) => b.power !== "offline").map((b) => b.name).slice(0, 3),
    };
  });
  return <DivisionReel divisions={divisions} />;
}

/* ------------------------------------------------------------------ Live counters */
export async function LiveCounters() {
  const db = await read();
  const stats = [
    { label: "Businesses listed", value: db.businesses.filter((b) => b.badgeStatus !== "rejected").length, color: "#723d25" },
    { label: "Working right now", value: db.businesses.filter((b) => b.power !== "offline").length, color: "#59613d" },
    { label: "Sponsorships made", value: db.outreach.filter((o) => o.status === "sponsored").length, color: "#25415c" },
    { label: "Solopreneurs", value: db.businesses.filter((b) => b.classification === "informal").length, color: "#8a632c" },
  ];
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.06}>
          <div className="rounded-3xl border border-sandstone/40 bg-raised/80 p-4 text-center shadow-sm backdrop-blur">
            <p className="font-display text-4xl font-extrabold" style={{ color: s.color }}><CountUp value={s.value} /></p>
            <p className="text-[11px] font-bold uppercase tracking-widest text-ink-soft">{s.label}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- Activity ticker (#26) */
export async function ActivityTicker() {
  const db = await read();
  const items: { text: string; color: string; Icon: ComponentType<IconProps> }[] = [];
  for (const b of [...db.businesses].sort((a, c) => c.powerUpdatedAt - a.powerUpdatedAt).slice(0, 5)) {
    const m = POWER_META[b.power];
    items.push({ text: `${b.name} is ${m.label}`, color: m.bg, Icon: m.Icon });
  }
  for (const o of db.outreach.filter((x) => x.status === "sponsored").slice(0, 3)) {
    const s = db.businesses.find((b) => b.id === o.sponsorBusinessId);
    if (s) items.push({ text: `${s.name} sponsored "${o.title}"`, color: "#25415c", Icon: SponsorCrestIcon });
  }
  for (const o of db.outreach.filter((x) => x.status === "open").slice(0, 2)) items.push({ text: `New outreach request: ${o.title}`, color: "#c45a2a", Icon: MegaphoneIcon });
  for (const b of db.businesses.filter((x) => x.batches?.length).slice(0, 2)) items.push({ text: `${b.name} opened pre-orders`, color: "#e8902a", Icon: PackageIcon });

  const row = items.map((it, i) => (
    <li key={i} className="flex shrink-0 items-center gap-2 px-5 text-sm font-semibold">
      <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: it.color }}><it.Icon size={15} color="#fff" /></span>
      {it.text}
    </li>
  ));
  return (
    <div className="relative overflow-hidden border-y border-line bg-raised py-3" aria-label="Recent activity">
      <ul className="marquee-track flex w-max">{row}{row}</ul>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-raised to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-raised to-transparent" />
    </div>
  );
}

/* ------------------------------------------------------- Open right now strip (#28) */
export async function OpenNowStrip() {
  const db = await read();
  const live = db.businesses.filter((b) => b.power !== "offline" && b.badgeStatus === "approved").sort((a, b) => b.rating - a.rating);
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {live.map((b, i) => {
        const I = DIVISION_ICONS[b.division];
        return (
          <Reveal key={b.id} delay={i * 0.05} className="shrink-0 snap-start">
            <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} data-division={b.division} className="open-now-card card card-interactive group flex w-60 items-center gap-3 p-3">
              <span className="open-now-photo relative grid h-12 w-12 shrink-0 place-items-center bg-div-solid text-white">
                <span data-division={b.division} className="portfolio-photo absolute inset-0" />
                <I className="relative z-10 drop-shadow" size={26} />
                <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-raised" style={{ background: POWER_META[b.power].bg }}>
                  <span className="absolute inset-0 animate-ping rounded-full" style={{ background: POWER_META[b.power].bg }} />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold">{b.name}</span>
                <span className="block text-xs text-ink-soft">{areaById(b.area)?.name}</span>
              </span>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------- Business of the week (#55) */
export async function Spotlight() {
  const db = await read();
  const b = [...db.businesses].filter((x) => x.badgeStatus === "approved").sort((a, c) => c.rating - a.rating || c.services.length - a.services.length)[0];
  if (!b) return null;
  const div = divisionById(b.division);
  const c = complianceFor(b, db.outreach);
  return (
    <Reveal>
      <article data-division={b.division} className="spotlight-editorial card overflow-hidden lg:grid lg:grid-cols-[1.1fr_1fr]">
        <div className="relative">
          <DivisionBand b={b} fill />
          <span className="stamp-label absolute left-4 top-4 rotate-[-4deg] bg-gold px-3 py-1 font-display text-sm font-extrabold text-[#2b2000] shadow-lg">Business of the Week</span>
        </div>
        <div className="space-y-3 p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-div-deep">{div.name} · {areaById(b.area)?.name}</p>
          <h3 className="font-display text-3xl font-extrabold">{b.name}</h3>
          <Stars value={b.rating} />
          <p className="text-ink-soft">{b.bio.split("\n")[0]}</p>
          <div className="flex flex-wrap gap-2"><PowerBadge status={b.power} />{c && <span className="badge text-indigo-deep"><SponsorCrestIcon size={14} /> {c.done}/{c.quota} sponsorships</span>}</div>
          <div className="flex gap-2 pt-2">
            <WhatsAppButton number={b.whatsapp} text={`Hi ${b.name}, I saw you're Business of the Week on Muntu Connect!`} />
            <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="btn btn-ghost">See profile <ArrowRightIcon size={16} /></Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/* ------------------------------------------------------------- Story carousel (#27) */
export async function Stories() {
  const db = await read();
  const palette = ["linear-gradient(135deg,#723d25,#9a4e2e)", "linear-gradient(135deg,#46502f,#59613d)", "linear-gradient(135deg,#cf7627,#d19a36)", "linear-gradient(135deg,#20384f,#526a58)"];
  const sponsored: Story[] = db.outreach.filter((o) => o.status === "sponsored").map((o, i) => {
    const s = db.businesses.find((b) => b.id === o.sponsorBusinessId);
    return { id: o.id, quote: `${o.title}. Sponsored.`, who: s?.name ?? "A local business", detail: `${o.milestone}, ${areaById(o.area)?.name}`, color: palette[i % palette.length] };
  });
  const voices: Story[] = [
    { id: "v1", quote: "I found a braider ten minutes from home who was on backup power during load-shedding. Booked on WhatsApp in one message.", who: "Lerato", detail: "customer, Gugulethu", color: palette[2] },
    { id: "v2", quote: "My Sunday koeksister batch sold out in two days. The countdown gets people moving!", who: "Mama Fatima", detail: "home baker, Mitchells Plain", color: palette[1] },
    { id: "v3", quote: "Our act cancelled two hours before the show. The stand-in alert found us a DJ in twenty minutes.", who: "Kwa-Sipho Lounge", detail: "venue, Langa", color: palette[0] },
  ];
  return <StoriesCarousel stories={[...voices, ...sponsored].slice(0, 6)} />;
}
