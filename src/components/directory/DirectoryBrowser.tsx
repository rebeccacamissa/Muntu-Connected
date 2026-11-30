"use client";

import { startTransition, useEffect, useMemo, useOptimistic, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { DIVISIONS } from "@/lib/divisions";
import { AREAS } from "@/lib/transport";
import type { Classification, DivisionId, PowerStatus } from "@/lib/types";
import { GridViewIcon, MapIcon, SearchIcon, SolopreneurIcon, SponsorCrestIcon, SwipeIcon, RideHailIcon } from "@/components/icons/MuntuIcons";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { EmptyState } from "@/components/fx/Art";
import { BusinessCard, type CardBusiness } from "./BusinessCard";
import { DIVISION_ICONS, POWER_META } from "./Badges";
import { MapView } from "./MapView";
import { DiscoverDeck } from "./DiscoverDeck";
import { BundleBuilder, ShortlistButton } from "./DirectoryExtras";
import { useT } from "@/components/prefs/PrefsProvider";
import type { StringKey } from "@/lib/i18n";

const CACHE_KEY = "mc-directory-cache";
type View = "grid" | "map" | "discover";

export function DirectoryBrowser({ businesses, favorites, canFavorite }: { businesses: CardBusiness[]; favorites: string[]; canFavorite: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const { prefs } = usePrefs();
  const t = useT();
  const divisionParam = (params.get("division") as DivisionId | null) ?? null;
  const [division, setActiveDivision] = useOptimistic(divisionParam);

  const [q, setQ] = useState("");
  const [cls, setCls] = useState<Classification | "all">("all");
  const [power, setPower] = useState<PowerStatus[]>([]);
  const [mobileOnly, setMobileOnly] = useState(false);
  const [area, setArea] = useState("");
  const [view, setView] = useState<View>("grid");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Cache core directory text locally so it's readable offline / on flaky data.
  useEffect(() => {
    const text = businesses.map(({ id, name, division, classification, tagline, area, whatsapp, power, services }) => ({ id, name, division, classification, tagline, area, whatsapp, power, services }));
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), businesses: text }));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSavedAt(Date.now());
    } catch {}
  }, [businesses]);

  const setDivision = (id: DivisionId | null) => {
    startTransition(() => {
      setActiveDivision(id);
      const sp = new URLSearchParams(params);
      if (id) sp.set("division", id); else sp.delete("division");
      router.replace(`/directory${sp.size ? `?${sp}` : ""}`, { scroll: false });
    });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return businesses.filter((b) =>
      (!division || b.division === division) &&
      (cls === "all" || b.classification === cls) &&
      (power.length === 0 || power.includes(b.power)) &&
      (!mobileOnly || b.mobile?.enabled) &&
      (!area || b.area === area) &&
      (!needle || [b.name, b.tagline, ...b.services.map((s) => s.name)].join(" ").toLowerCase().includes(needle)),
    );
  }, [businesses, division, cls, power, mobileOnly, area, q]);

  const discoveryBusinesses = useMemo(() => [...filtered].sort((a, b) =>
    Number(Boolean(b.availableToday)) - Number(Boolean(a.availableToday)) ||
    Number(a.classification !== "informal") - Number(b.classification !== "informal") ||
    ["grid", "backup", "offline"].indexOf(a.power) - ["grid", "backup", "offline"].indexOf(b.power) ||
    b.rating - a.rating,
  ), [filtered]);

  return (
    <div className="space-y-5" data-division={division ?? undefined}>
      {/* Division chips with a sliding colour pill and bouncing icon (#31) */}
      <LayoutGroup id="division-chips">
        <div role="group" aria-label="Division" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <DivisionChip active={!division} label={t("directory.all")} onClick={() => setDivision(null)} color="#723d25" />
          {DIVISIONS.map((d) => (
            <DivisionChip key={d.id} active={division === d.id} label={d.name} Icon={DIVISION_ICONS[d.id]} color={d.hex} onClick={() => setDivision(division === d.id ? null : d.id)} />
          ))}
        </div>
      </LayoutGroup>

      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Search</span>
          <SearchIcon size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-div" />
          <input className="field !pl-10" placeholder={t("directory.search")} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">Area</span>
          <select className="field" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">{t("directory.allAreas")}</option>
            {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <div role="group" aria-label="Business type" className="flex gap-2">
          <button type="button" className="chip flex-1 justify-center" data-division="glow" aria-pressed={cls === "informal"} onClick={() => setCls(cls === "informal" ? "all" : "informal")}>
            <SolopreneurIcon size={16} /> Solo
          </button>
          <button type="button" className="chip flex-1 justify-center" data-division="sound" aria-pressed={cls === "mainstream"} onClick={() => setCls(cls === "mainstream" ? "all" : "mainstream")}>
            <SponsorCrestIcon size={16} /> Mainstream
          </button>
        </div>
        <div role="group" aria-label="Power availability" className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
          {(Object.keys(POWER_META) as PowerStatus[]).map((p) => {
            const m = POWER_META[p];
            const on = power.includes(p);
            return (
              <button key={p} type="button" className="chip" aria-pressed={on} style={on ? { background: m.bg, borderColor: m.bg } : undefined} onClick={() => setPower(on ? power.filter((x) => x !== p) : [...power, p])}>
                <m.Icon size={16} color="currentColor" /> {t(`power.${p}` as StringKey)} <span className="rounded-full bg-canvas/70 px-1.5 text-[11px]">{businesses.filter((business) => business.power === p).length}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="chip justify-center" data-division="trades" aria-pressed={mobileOnly} onClick={() => setMobileOnly(!mobileOnly)}>
          <RideHailIcon size={16} /> {t("directory.comesToMe")}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink-soft" aria-live="polite">
          <motion.span key={filtered.length} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block font-display text-xl font-extrabold text-div-deep">{filtered.length}</motion.span>{" "}
          {filtered.length === 1 ? t("directory.business") : t("directory.businesses")}
          {savedAt && prefs.lowData && <span className="ml-2 text-xs font-normal">· {Math.max(1, filtered.length * 120)} KB estimated image data withheld</span>}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ShortlistButton businesses={businesses} favorites={favorites} canFavorite={canFavorite} />
          <BundleBuilder businesses={businesses} />
          <ViewSwitch view={view} setView={setView} />
        </div>
      </div>

      <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-raised px-3 py-2 text-xs">
        <strong>{t("directory.powerCheck")}</strong>
        <span className="text-ink-soft">{t("directory.stageUnavailable")}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="card"><EmptyState variant={division ?? "sun"} title={t("directory.noMatches")} body="Try clearing a filter or searching a different area." action={<button className="btn btn-ghost" onClick={() => { setQ(""); setCls("all"); setPower([]); setMobileOnly(false); setArea(""); setDivision(null); }}>{t("directory.clearFilters")}</button>} /></div>
      ) : view === "map" ? (
        <MapView businesses={filtered} />
      ) : view === "discover" ? (
        <DiscoverDeck key={discoveryBusinesses.map((business) => business.id).join(":")} businesses={discoveryBusinesses} canFavorite={canFavorite} favorites={favorites} />
      ) : (
        /* Cards rearrange and fade as filters change (#30); staggered entrance (#14) */
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={true}>
            {filtered.map((b, i) => (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 24, delay: Math.min(i, 8) * 0.05 } }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              >
                <BusinessCard b={b} favorite={favorites.includes(b.id)} canFavorite={canFavorite} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

function DivisionChip({ active, label, Icon, color, onClick }: { active: boolean; label: string; Icon?: (typeof DIVISION_ICONS)["glow"]; color: string; onClick: () => void }) {
  return (
    <button type="button" className={`chip chip-pill shrink-0 ${active ? "!text-white" : ""}`} aria-pressed={active} onClick={onClick}>
      {active && <motion.span layoutId="division-pill" className="absolute inset-0 -z-10 rounded-full" style={{ background: color }} transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
      {Icon && (
        <motion.span key={String(active)} animate={active ? { y: [0, -5, 0], rotate: [0, -12, 0], scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.5 }} style={{ color: active ? "#fff" : color }}>
          <Icon size={18} />
        </motion.span>
      )}
      {label}
    </button>
  );
}

function ViewSwitch({ view, setView }: { view: View; setView: (v: View) => void }) {
  const t = useT();
  const opts: { id: View; label: string; key: StringKey; Icon: typeof GridViewIcon }[] = [
    { id: "grid", label: "Grid", key: "directory.grid", Icon: GridViewIcon },
    { id: "map", label: "Map", key: "directory.map", Icon: MapIcon },
    { id: "discover", label: "Discover", key: "directory.discover", Icon: SwipeIcon },
  ];
  return (
    <LayoutGroup id="view-switch">
      <div role="radiogroup" aria-label="View" className="flex rounded-full border border-line bg-raised p-1">
        {opts.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={view === o.id} onClick={() => setView(o.id)} className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold transition-colors ${view === o.id ? "text-white" : "text-ink-soft"}`}>
            {view === o.id && <motion.span layoutId="view-pill" className="absolute inset-0 -z-0 rounded-full bg-protea-solid" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
            <o.Icon size={16} className="relative" />
            <span className="relative">{t(o.key)}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}
