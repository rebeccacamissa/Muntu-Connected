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
  { id: "glow", name: "Glow & Style", industry: "Beauty", blurb: "Braiders, barbers, nail techs, make-up artists and stylists.", accent: "text-div-deep", hex: "#d94f7c", pattern: "pattern-beadwork" },
  { id: "sound", name: "Sound and Vibe", industry: "Music", blurb: "DJs, live bands, sound engineers, choirs and session players.", accent: "text-div-deep", hex: "#6a4fd8", pattern: "pattern-ndebele" },
  { id: "craft", name: "Craft & Culinary", industry: "Art & Food", blurb: "Home kitchens, bakers, beadwork, ceramics and pop-up chefs.", accent: "text-div-deep", hex: "#e8902a", pattern: "pattern-kente" },
  { id: "trades", name: "Trades & Hustle", industry: "Services", blurb: "Plumbers, electricians, tilers, mechanics and handy-hustlers.", accent: "text-div-deep", hex: "#1f9d8f", pattern: "pattern-ndebele" },
];

export const divisionById = (id: DivisionId) => DIVISIONS.find((d) => d.id === id)!;
