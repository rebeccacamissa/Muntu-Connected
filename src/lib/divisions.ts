import type { DivisionId } from "./types";

export const DIVISIONS: {
  id: DivisionId;
  name: string;
  industry: string;
  blurb: string;
  accent: string; // tailwind text colour class
}[] = [
  { id: "glow", name: "Glow & Style", industry: "Beauty", blurb: "Braiders, barbers, nail techs, make-up artists and stylists.", accent: "text-protea-deep" },
  { id: "sound", name: "Sound and Vibe", industry: "Music", blurb: "DJs, live bands, sound engineers, choirs and session players.", accent: "text-granite-deep" },
  { id: "craft", name: "Craft & Culinary", industry: "Art & Food", blurb: "Home kitchens, bakers, beadwork, ceramics and pop-up chefs.", accent: "text-sandstone-deep" },
  { id: "trades", name: "Trades & Hustle", industry: "Services", blurb: "Plumbers, electricians, tilers, mechanics and handy-hustlers.", accent: "text-fynbos-deep" },
];

export const divisionById = (id: DivisionId) => DIVISIONS.find((d) => d.id === id)!;
