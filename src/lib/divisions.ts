import type { DivisionId } from "./types";

/**
 * Each division has its own colour (#2). Colours are applied by putting
 * data-division={id} on an element; descendants then use text-div / bg-div-solid /
 * bg-div-soft etc. (see globals.css). `accent` is the text class for that colour.
 */
export const DIVISIONS: {
  id: DivisionId;
  name: string;
  industry: string;
  blurb: string;
  accent: string;
  hex: string;
  pattern: "pattern-ndebele" | "pattern-beadwork" | "pattern-kente";
}[] = [
  { id: "glow", name: "Glow & Style", industry: "Beauty", blurb: "Braiders, barbers, nail techs, make-up artists and stylists.", accent: "text-div-deep", hex: "#9a4e2e", pattern: "pattern-beadwork" },
  { id: "sound", name: "Sound & Vibe", industry: "Music", blurb: "DJs, live bands, sound engineers, choirs and session players.", accent: "text-div-deep", hex: "#25415c", pattern: "pattern-ndebele" },
  { id: "craft", name: "Craft & Culinary", industry: "Art & Food", blurb: "Home kitchens, bakers, beadwork, ceramics and pop-up chefs.", accent: "text-div-deep", hex: "#cf7627", pattern: "pattern-kente" },
  { id: "trades", name: "Trades & Hustle", industry: "Services", blurb: "Plumbers, electricians, tilers, mechanics and handy-hustlers.", accent: "text-div-deep", hex: "#59613d", pattern: "pattern-ndebele" },
];

export const divisionById = (id: DivisionId) => DIVISIONS.find((d) => d.id === id)!;
