/**
 * Cape Town route director + mobile travel-fee engine.
 *
 * Fares are INDICATIVE estimates (2026 bands) for planning only. They are not
 * pulled from live operator APIs; operators change fares and routes. Swap the
 * fare functions for live data (MyCiTi GTFS, Uber estimates API) in production.
 */

export type TransitMode = "myciti" | "goldenArrow" | "train" | "taxi" | "uber";

export interface Area {
  id: string;
  name: string;
  lat: number;
  lng: number;
  modes: TransitMode[];
  hubs: Partial<Record<TransitMode, string>>;
}

export const AREAS: Area[] = [
  { id: "cbd", name: "City Bowl / CBD", lat: -33.9249, lng: 18.4241, modes: ["myciti", "goldenArrow", "train", "taxi", "uber"], hubs: { myciti: "Civic Centre station", goldenArrow: "Golden Acre terminus", train: "Cape Town station", taxi: "Station Deck rank" } },
  { id: "seapoint", name: "Sea Point", lat: -33.915, lng: 18.387, modes: ["myciti", "taxi", "uber"], hubs: { myciti: "Sea Point route stops", taxi: "Main Road" } },
  { id: "woodstock", name: "Woodstock / Salt River", lat: -33.928, lng: 18.447, modes: ["myciti", "goldenArrow", "train", "taxi", "uber"], hubs: { train: "Woodstock station", taxi: "Victoria Road" } },
  { id: "observatory", name: "Observatory", lat: -33.938, lng: 18.472, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Observatory station", taxi: "Lower Main Road" } },
  { id: "langa", name: "Langa", lat: -33.944, lng: 18.525, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Langa station", taxi: "Langa rank" } },
  { id: "athlone", name: "Athlone", lat: -33.964, lng: 18.505, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Athlone station", goldenArrow: "Athlone interchange" } },
  { id: "gugulethu", name: "Gugulethu", lat: -33.987, lng: 18.564, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Heideveld station", taxi: "Gugulethu Mall rank" } },
  { id: "nyanga", name: "Nyanga", lat: -33.992, lng: 18.583, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Nyanga station", taxi: "Nyanga Junction rank" } },
  { id: "philippi", name: "Philippi", lat: -34.006, lng: 18.598, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Philippi station" } },
  { id: "khayelitsha", name: "Khayelitsha", lat: -34.04, lng: 18.677, modes: ["myciti", "goldenArrow", "train", "taxi", "uber"], hubs: { myciti: "Khayelitsha (N2 Express)", train: "Khayelitsha station", taxi: "Site C rank" } },
  { id: "mitchellsplain", name: "Mitchells Plain", lat: -34.05, lng: 18.62, modes: ["myciti", "goldenArrow", "train", "taxi", "uber"], hubs: { myciti: "Mitchells Plain (N2 Express)", train: "Mitchells Plain station", taxi: "Town Centre rank" } },
  { id: "delft", name: "Delft", lat: -33.97, lng: 18.643, modes: ["goldenArrow", "taxi", "uber"], hubs: { taxi: "Delft Main Road" } },
  { id: "bellville", name: "Bellville", lat: -33.9, lng: 18.629, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Bellville station", goldenArrow: "Bellville terminus", taxi: "Bellville PTI" } },
  { id: "tableview", name: "Table View / Blouberg", lat: -33.822, lng: 18.491, modes: ["myciti", "goldenArrow", "taxi", "uber"], hubs: { myciti: "Table View station" } },
  { id: "dunoon", name: "Dunoon", lat: -33.818, lng: 18.537, modes: ["myciti", "taxi", "uber"], hubs: { myciti: "Dunoon station" } },
  { id: "wynberg", name: "Wynberg", lat: -34.004, lng: 18.468, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Wynberg station", taxi: "Wynberg rank" } },
  { id: "muizenberg", name: "Muizenberg", lat: -34.108, lng: 18.47, modes: ["goldenArrow", "train", "taxi", "uber"], hubs: { train: "Muizenberg station" } },
  { id: "houtbay", name: "Hout Bay / Imizamo Yethu", lat: -34.045, lng: 18.356, modes: ["myciti", "goldenArrow", "taxi", "uber"], hubs: { myciti: "Hout Bay route stops" } },
];

export const areaById = (id: string) => AREAS.find((a) => a.id === id);

export const MODE_META: Record<TransitMode, { name: string; kmh: number; waitMin: number; note: string }> = {
  myciti: { name: "MyCiTi bus", kmh: 26, waitMin: 10, note: "Tap-on myconnect card; dedicated BRT lanes on trunk routes." },
  goldenArrow: { name: "Golden Arrow bus", kmh: 22, waitMin: 15, note: "Cash or Gold Card; clipcards save on regular trips." },
  train: { name: "Metrorail commuter train", kmh: 32, waitMin: 15, note: "Check the Metrorail app for line status before you travel." },
  taxi: { name: "Minibus taxi", kmh: 28, waitMin: 8, note: "Cash, exact fare helps. Ask the rank marshal for the right line." },
  uber: { name: "Uber / e-hailing", kmh: 34, waitMin: 6, note: "Price can surge at peak hours or in rain." },
};

/** Great-circle distance × 1.3 road-winding factor, in km. */
export function roadKm(a: Area, b: Area): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  const straight = 2 * R * Math.asin(Math.sqrt(h));
  return Math.max(1, Math.round(straight * 1.3 * 10) / 10);
}

function band(km: number, steps: [number, number][], top: number) {
  for (const [max, fare] of steps) if (km <= max) return fare;
  return top;
}

export function fareFor(mode: TransitMode, km: number): { low: number; high: number } {
  switch (mode) {
    case "myciti": {
      const f = band(km, [[5, 13], [10, 17], [20, 21], [30, 26]], 32);
      return { low: f - 2, high: f }; // off-peak vs peak
    }
    case "goldenArrow": {
      const f = band(km, [[10, 16], [20, 22], [35, 29]], 36);
      return { low: f, high: f };
    }
    case "train": {
      const f = band(km, [[10, 11], [20, 14], [35, 18]], 22);
      return { low: f, high: f };
    }
    case "taxi": {
      const f = band(km, [[8, 15], [15, 20], [25, 25]], 32);
      return { low: f, high: f + 3 };
    }
    case "uber": {
      const mins = (km / MODE_META.uber.kmh) * 60;
      const base = Math.max(35, 10 + km * 7.2 + mins * 1.1);
      return { low: Math.round(base), high: Math.round(base * 1.6) }; // surge ceiling
    }
  }
}

export interface RouteOption {
  mode: TransitMode;
  direct: boolean;
  km: number;
  minutes: number;
  fare: { low: number; high: number };
  fromHub?: string;
  toHub?: string;
  advice: string;
}

export function planRoute(fromId: string, toId: string): RouteOption[] {
  const from = areaById(fromId);
  const to = areaById(toId);
  if (!from || !to) return [];
  const km = roadKm(from, to);
  const modes: TransitMode[] = ["myciti", "goldenArrow", "train", "taxi", "uber"];
  return modes
    .map((mode) => {
      const meta = MODE_META[mode];
      const direct = from.modes.includes(mode) && to.modes.includes(mode);
      const minutes = Math.round((km / meta.kmh) * 60 + meta.waitMin + (direct ? 0 : 12));
      const fare = fareFor(mode, km);
      let advice = meta.note;
      if (!direct) {
        const missing = !from.modes.includes(mode) ? from.name : to.name;
        advice = `${meta.name} does not serve ${missing} directly. Add a minibus taxi leg (about R15) to connect.`;
        fare.low += 15;
        fare.high += 15;
      }
      return { mode, direct, km, minutes, fare, fromHub: from.hubs[mode], toHub: to.hubs[mode], advice };
    })
    .sort((a, b) => Number(b.direct) - Number(a.direct) || a.fare.low - b.fare.low);
}

/** Mobile-studio call-out fee for a provider travelling to the customer. */
export function travelFee(
  cfg: { baseFee: number; perKm: number; freeKm: number; maxKm: number },
  km: number,
): { fee: number; billableKm: number; outOfRange: boolean } {
  const billableKm = Math.max(0, km - cfg.freeKm);
  return {
    fee: Math.round(cfg.baseFee + billableKm * cfg.perKm),
    billableKm: Math.round(billableKm * 10) / 10,
    outOfRange: km > cfg.maxKm,
  };
}
