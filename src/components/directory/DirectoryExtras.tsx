"use client";

import { useState } from "react";
import Link from "next/link";
import type { CardBusiness } from "./BusinessCard";
import { Dialog } from "@/components/ui/Dialog";
import { AREAS, areaById } from "@/lib/transport";
import { DIVISIONS } from "@/lib/divisions";
import { HeartIcon, SparkIcon } from "@/components/icons/MuntuIcons";
import { DIVISION_ICONS, PowerBadge } from "./Badges";
import { useT } from "@/components/prefs/PrefsProvider";

export function ShortlistButton({ businesses, favorites, canFavorite }: { businesses: CardBusiness[]; favorites: string[]; canFavorite: boolean }) {
  const [open, setOpen] = useState(false);
  const t = useT();
  const saved = businesses.filter((business) => favorites.includes(business.id));
  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}><HeartIcon size={17} /> {t("directory.shortlist")} ({saved.length})</button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("directory.shortlist")}>
        {!canFavorite ? (
          <p className="text-sm text-ink-soft">Log in with a verified customer account to keep a shortlist across visits. <Link href="/auth" className="font-bold text-div-deep underline">Log in</Link></p>
        ) : saved.length === 0 ? (
          <p className="text-sm text-ink-soft">Save providers with the heart button to compare them here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead><tr className="border-b border-line text-xs uppercase text-ink-soft"><th className="p-2">Provider</th><th className="p-2">Division / area</th><th className="p-2">Starting price</th><th className="p-2">Power</th></tr></thead>
              <tbody>{saved.map((business) => <tr key={business.id} className="border-b border-line"><td className="p-2 font-bold"><Link href={`/directory/${business.id}`} className="hover:underline">{business.name}</Link></td><td className="p-2">{DIVISIONS.find((item) => item.id === business.division)?.name}<br /><span className="text-xs text-ink-soft">{areaById(business.area)?.name}</span></td><td className="p-2">{business.services.length ? `R${Math.min(...business.services.map((service) => service.priceFrom)).toLocaleString("en-ZA")}` : "Ask provider"}</td><td className="p-2"><PowerBadge status={business.power} /></td></tr>)}</tbody>
            </table>
          </div>
        )}
      </Dialog>
    </>
  );
}

export function BundleBuilder({ businesses }: { businesses: CardBusiness[] }) {
  const [open, setOpen] = useState(false);
  const t = useT();
  const [division, setDivision] = useState("glow");
  const [area, setArea] = useState("");
  const anchor = businesses.find((business) => business.division === division && (!area || business.area === area));
  const suggestions = DIVISIONS.filter((item) => item.id !== division).map((item) => ({
    division: item,
    business: businesses.find((candidate) => candidate.division === item.id && (!area || candidate.area === area)),
  }));
  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}><SparkIcon size={17} /> {t("directory.bundle")}</button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Event / project bundle">
        <p className="text-sm text-ink-soft">Choose a starting provider and area. Suggestions stay in the same suburb and never imply a joint booking.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label><span className="label">Starting division</span><select className="field" value={division} onChange={(event) => setDivision(event.target.value)}>{DIVISIONS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label><span className="label">Area</span><select className="field" value={area} onChange={(event) => setArea(event.target.value)}><option value="">All areas</option>{AREAS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        </div>
        <ul className="mt-4 space-y-3">
          <BundleItem division={DIVISIONS.find((item) => item.id === division)!} business={anchor} />
          {suggestions.map(({ division: item, business }) => <BundleItem key={item.id} division={item} business={business} />)}
        </ul>
      </Dialog>
    </>
  );
}

function BundleItem({ division, business }: { division: (typeof DIVISIONS)[number]; business?: CardBusiness }) {
  const Icon = DIVISION_ICONS[division.id];
  return (
    <li className="flex items-center gap-3 border-b border-line pb-3 last:border-0">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: division.hex }}><Icon size={20} /></span>
      <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase text-ink-soft">{division.name}</p>{business ? <Link href={`/directory/${business.id}`} className="font-bold hover:underline">{business.name}</Link> : <p className="text-sm text-ink-soft">No provider listed in this area yet</p>}</div>
      {business && <span className="hidden text-xs text-ink-soft sm:inline">{business.services[0] ? `From R${business.services[0].priceFrom}` : "Contact for pricing"}</span>}
    </li>
  );
}