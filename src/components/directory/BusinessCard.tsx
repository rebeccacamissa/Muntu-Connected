import Link from "next/link";
import { ViewTransition } from "react";
import type { Business } from "@/lib/types";
import type { ComplianceStatus } from "@/lib/compliance";
import { divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import { MapPinIcon, PackageIcon, RideHailIcon } from "@/components/icons/MuntuIcons";
import { Stars } from "@/components/fx/Motion";
import { ClassificationBadge, ComplianceMeter, DIVISION_ICONS, PowerBadge, WhatsAppButton } from "./Badges";
import { FavoriteButton } from "./FavoriteButton";

export interface CardBusiness extends Business {
  compliance: ComplianceStatus | null;
}

/** Shared-element name so the card band morphs into the detail header (#12). */
export const bandName = (id: string) => `band-${id}`;

/** Coloured division band with pattern + floating icon (#5, #6). */
export function DivisionBand({ b, tall, fill }: { b: Pick<Business, "id" | "division">; tall?: boolean; fill?: boolean }) {
  const div = divisionById(b.division);
  const DivIcon = DIVISION_ICONS[b.division];
  return (
    <ViewTransition name={bandName(b.id)} share="morph" default="none">
      <div aria-hidden className={`relative overflow-hidden ${fill ? "h-44 lg:h-full lg:min-h-72" : tall ? "h-36 sm:h-44" : "h-24"}`} style={{ background: `linear-gradient(135deg, ${div.hex}, color-mix(in srgb, ${div.hex} 55%, #e9b949))` }}>
        <div className={`${div.pattern} ld-hide absolute inset-0 opacity-25`} style={{ backgroundColor: "#fff" }} />
        <div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/15" />
        <div className="absolute -bottom-10 left-1/3 h-24 w-24 rounded-full bg-black/10" />
        <DivIcon size={tall ? 110 : 64} color="#fff" className="ld-hide absolute bottom-2 right-4 opacity-60 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-6 group-hover:scale-110" />
      </div>
    </ViewTransition>
  );
}

export function BusinessCard({ b, favorite, canFavorite }: { b: CardBusiness; favorite?: boolean; canFavorite?: boolean }) {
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
        <p className="text-sm text-ink-soft">{b.tagline || "New on Muntu Connected."}</p>

        <ul className="flex flex-wrap gap-1.5 text-xs font-semibold">
          <li className="inline-flex items-center gap-1 rounded-full bg-div-soft px-2 py-1 text-div-deep"><MapPinIcon size={13} /> {area}</li>
          {b.mobile?.enabled && <li className="inline-flex items-center gap-1 rounded-full bg-tint-sky px-2 py-1 text-teal-deep"><RideHailIcon size={13} /> Comes to you</li>}
          {b.batches?.length ? <li className="inline-flex items-center gap-1 rounded-full bg-tint-sun px-2 py-1 text-gold-deep"><PackageIcon size={13} /> Pre-orders</li> : null}
          {from !== null && <li className="rounded-full bg-tint-sage px-2 py-1 text-fynbos-deep">From R{from}</li>}
        </ul>

        {b.compliance && <ComplianceMeter c={b.compliance} compact celebrate />}

        <div className="mt-auto flex gap-2 pt-1">
          <WhatsAppButton number={b.whatsapp} text={`Hi ${b.name}, I found you on Muntu Connected.`} className="flex-1" />
          <Link href={`/directory/${b.id}`} transitionTypes={["nav-forward"]} className="btn btn-ghost">View</Link>
        </div>
      </div>
    </article>
  );
}
