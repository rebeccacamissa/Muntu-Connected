"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { useEffect, useRef, useState } from "react";
import type { Business } from "@/lib/types";
import type { ComplianceStatus } from "@/lib/compliance";
import { divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import { MapPinIcon, PackageIcon, RideHailIcon, SparkIcon } from "@/components/icons/MuntuIcons";
import { Stars } from "@/components/fx/Motion";
import { ClassificationBadge, ComplianceMeter, DIVISION_ICONS, PowerBadge } from "./Badges";
import { FavoriteButton } from "./FavoriteButton";
import { BookingBuilder } from "./BookingBuilder";
import { ShareBusinessCard } from "./ShareBusinessCard";
import { Dialog } from "@/components/ui/Dialog";
import { useT } from "@/components/prefs/PrefsProvider";

export interface CardBusiness extends Business {
  compliance: ComplianceStatus | null;
  vouchedByBusinesses?: Pick<Business, "id" | "name">[];
}

/** Shared-element name so the card band morphs into the detail header (#12). */
export const bandName = (id: string) => `band-${id}`;

/** Coloured division band with pattern + floating icon (#5, #6). */
export function DivisionBand({ b, tall, fill }: { b: Pick<Business, "id" | "division">; tall?: boolean; fill?: boolean }) {
  const div = divisionById(b.division);
  const DivIcon = DIVISION_ICONS[b.division];
  return (
    <ViewTransition name={bandName(b.id)} share="morph" default="none">
      <div aria-hidden className={`relative overflow-hidden ${fill ? "h-44 lg:h-full lg:min-h-72" : tall ? "h-36 sm:h-44" : "h-24"}`} style={{ background: `linear-gradient(135deg, ${div.hex}, color-mix(in srgb, ${div.hex} 55%, #d19a36))` }}>
        <div data-division={b.division} className="portfolio-photo absolute inset-0 opacity-90" />
        <div className={`${div.pattern} ld-hide absolute inset-0 opacity-25`} style={{ backgroundColor: "#fff" }} />
        <div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/15" />
        <div className="absolute -bottom-10 left-1/3 h-24 w-24 rounded-full bg-black/10" />
        <DivIcon size={tall ? 110 : 64} color="#fff" className="ld-hide absolute bottom-2 right-4 opacity-60 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-6 group-hover:scale-110" />
      </div>
    </ViewTransition>
  );
}

export function BusinessCard({ b, favorite, canFavorite }: { b: CardBusiness; favorite?: boolean; canFavorite?: boolean }) {
  const [detailOpen, setDetailOpen] = useState(false);
  const t = useT();
  const div = divisionById(b.division);
  const DivIcon = DIVISION_ICONS[b.division];
  const area = areaById(b.area)?.name ?? "Cape Town";
  const from = b.services.length ? Math.min(...b.services.map((s) => s.priceFrom)) : null;

  return (
    <article data-division={b.division} className="card card-interactive group flex h-full flex-col">
      <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} tabIndex={-1} aria-hidden>
        <DivisionBand b={b} />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="relative z-10 -mt-8 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-raised shadow-sm"><PowerBadge status={b.power} updatedAt={b.powerUpdatedAt} /></span>
          <span className="rounded-full bg-raised shadow-sm"><ClassificationBadge classification={b.classification} status={b.badgeStatus} /></span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold leading-tight">
              <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="bg-gradient-to-r from-div to-div bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 hover:bg-[length:100%_2px]">
                {b.name}
              </Link>
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs font-bold text-div-deep">
              <DivIcon size={14} /> {div.name}
            </p>
          </div>
          {canFavorite && <FavoriteButton businessId={b.id} initial={Boolean(favorite)} />}
        </div>

        <Stars value={b.rating} size={15} />
        <p className="text-sm text-ink-soft">{b.tagline || "New on Muntu Connect."}</p>

        <ul className="flex flex-wrap gap-1.5 text-xs font-semibold">
          <li className="inline-flex items-center gap-1 rounded-full bg-div-soft px-2 py-1 text-div-deep"><MapPinIcon size={13} /> {area}</li>
          {b.mobile?.enabled && <li className="inline-flex items-center gap-1 rounded-full bg-tint-sky px-2 py-1 text-teal-deep"><RideHailIcon size={13} /> Comes to you · travel from R{b.mobile.baseFee}</li>}
          {b.availableToday && <li className="rounded-full bg-tint-sage px-2 py-1 text-fynbos-deep">Available today</li>}
          {b.batches?.length ? <li className="inline-flex items-center gap-1 rounded-full bg-tint-sun px-2 py-1 text-gold-deep"><PackageIcon size={13} /> {Math.max(0, b.batches[0].limit - b.batches[0].reserved)} left</li> : null}
          {from !== null && <li className="rounded-full bg-tint-sage px-2 py-1 text-fynbos-deep">From R{from}</li>}
        </ul>

        {b.division === "glow" && <p className="flex items-center gap-1 text-xs font-semibold text-ink-soft"><SparkIcon size={13} /> {b.mobile?.enabled ? "Mobile or studio · travel fee shown before booking" : "Studio appointments · confirm hours on WhatsApp"}</p>}
        {b.division === "sound" && <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-tint-sky px-3 py-2"><span className="text-xs font-bold text-teal-deep">Emergency gig stand-in available</span><DemoMixPreview /></div>}
        {b.division === "craft" && b.batches?.[0] && <BatchProgress limit={b.batches[0].limit} reserved={b.batches[0].reserved} title={b.batches[0].title} />}
        {b.division === "trades" && b.quoteSteps?.length ? <Link href={`/directory/${b.id}#quote-estimator`} className="text-xs font-bold text-div-deep underline">Instant baseline quote estimator · call-out from R{from ?? b.mobile?.baseFee ?? 0}</Link> : null}

        {b.compliance && <ComplianceMeter c={b.compliance} compact celebrate />}

        <div className="mt-auto flex gap-2 pt-1">
          <div className="flex-1"><BookingBuilder business={b} /></div>
          <button type="button" className="btn btn-ghost" onClick={() => setDetailOpen(true)}>{t("action.view")}</button>
        </div>
      </div>

      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} title={b.name}>
        <div className="space-y-5">
          <div className="portfolio-photo h-36 rounded-xl" data-division={b.division} role="img" aria-label={`${div.name} visual portfolio sample`} />
          <div className="flex flex-wrap gap-2"><PowerBadge status={b.power} updatedAt={b.powerUpdatedAt} /><ClassificationBadge classification={b.classification} status={b.badgeStatus} /></div>
          <p className="text-sm text-ink-soft">{b.bio || b.tagline}</p>
          <div>
            <h3 className="font-bold">Services and starting prices</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {b.services.map((service) => <li key={service.name} className="flex justify-between gap-3 py-2 text-sm"><span>{service.name}</span><strong>From R{service.priceFrom.toLocaleString("en-ZA")}</strong></li>)}
            </ul>
          </div>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <p><strong>Area</strong><br />{area}</p>
            <p><strong>Hours</strong><br />{b.hours?.join(" · ") ?? "Not provided; confirm on WhatsApp"}</p>
            <p><strong>Power setup</strong><br />{b.backupSpec ?? (b.power === "backup" ? "Backup power; capacity on request" : "Provider-reported status only")}</p>
            <p><strong>Rating</strong><br /><Stars value={b.rating} size={15} /><span className="block text-xs text-ink-soft">Average rating; individual reviews are not yet published.</span></p>
          </div>
          {b.vouchedByBusinesses?.length ? <TrustVouches peers={b.vouchedByBusinesses} /> : null}
          <div className="flex flex-wrap gap-2">
            <BookingBuilder business={b} />
            <ShareBusinessCard business={b} href={`/directory/${b.id}`} />
            <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="btn btn-ghost">Full profile</Link>
            <Link href={`/transport?to=${encodeURIComponent(b.area)}`} className="btn btn-ghost">Plan route</Link>
          </div>
        </div>
      </Dialog>
    </article>
  );
}

function BatchProgress({ limit, reserved, title }: { limit: number; reserved: number; title: string }) {
  const left = Math.max(0, limit - reserved);
  return (
    <div className="space-y-1" aria-label={`${left} remaining in ${title}`}>
      <div className="flex justify-between gap-2 text-xs"><span className="truncate font-semibold">{title}</span><span>{left}/{limit} left</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gold-solid" style={{ width: `${Math.min(100, (reserved / limit) * 100)}%` }} /></div>
    </div>
  );
}

function DemoMixPreview() {
  const [playing, setPlaying] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (contextRef.current && contextRef.current.state !== "closed") void contextRef.current.close();
  }, []);

  function toggle() {
    if (contextRef.current) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      void contextRef.current.close();
      contextRef.current = null;
      setPlaying(false);
      return;
    }
    try {
      const context = new AudioContext();
      contextRef.current = context;
      const master = context.createGain();
      master.gain.value = 0.12;
      master.connect(context.destination);
      const startAt = context.currentTime + 0.05;
      for (let beat = 0; beat < 32; beat += 1) {
        const at = startAt + beat * 0.45;
        const bass = beat % 4 === 0;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = bass ? "sine" : "triangle";
        oscillator.frequency.setValueAtTime(bass ? 78 : beat % 2 ? 247 : 294, at);
        envelope.gain.setValueAtTime(0.0001, at);
        envelope.gain.exponentialRampToValueAtTime(bass ? 0.7 : 0.22, at + 0.015);
        envelope.gain.exponentialRampToValueAtTime(0.0001, at + (bass ? 0.28 : 0.16));
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.start(at);
        oscillator.stop(at + 0.3);
      }
      setPlaying(true);
      timerRef.current = window.setTimeout(() => {
        void context.close();
        contextRef.current = null;
        setPlaying(false);
      }, 15_000);
    } catch {
      setPlaying(false);
    }
  }

  return <button type="button" className="chip !min-h-8 !py-1 text-xs" aria-pressed={playing} onClick={toggle}>{playing ? "Stop demo" : "Play 15s demo"}</button>;
}

export function TrustVouches({ peers }: { peers: Pick<Business, "id" | "name">[] }) {
  return (
    <div className="rounded-lg bg-tint-sage p-3">
      <p className="text-sm font-bold">Vouched by {peers.length} local providers</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {peers.map((peer) => <li key={peer.id}><Link href={`/directory/${peer.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-raised px-2 py-1 text-xs font-semibold hover:underline"><span className="grid h-6 w-6 place-items-center rounded-full bg-fynbos-solid text-[10px] text-white">{peer.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</span>{peer.name}</Link></li>)}
      </ul>
    </div>
  );
}
