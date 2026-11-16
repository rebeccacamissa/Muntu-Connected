import Anthropic from "@anthropic-ai/sdk";
import { getCurrentUser } from "@/lib/auth";
import { divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import type { DivisionId } from "@/lib/types";

/**
 * POST /api/bio — drafts a tagline, bio and service descriptions from keywords.
 * Uses Claude when credentials are available (ANTHROPIC_API_KEY or an
 * `ant auth login` profile); falls back to a local template otherwise.
 */

interface BioInput {
  businessName: string;
  division: DivisionId;
  area: string;
  keywords: string;
  tone: "warm" | "professional" | "playful";
  classification: "informal" | "mainstream";
}
interface BioDraft {
  tagline: string;
  bio: string;
  services: string[];
  source: "claude" | "template";
}

const SYSTEM = `You write short directory profiles for small businesses on Muntu Connected, a Cape Town marketplace for informal solopreneurs and mainstream businesses.
Write in clear South African English that a customer reads on a phone. Be specific and grounded in the keywords; never invent qualifications, awards, years of experience, prices or certifications that the keywords don't state. Do not use emoji.
Return JSON only: {"tagline": string (max 90 chars), "bio": string (60-110 words, 2 short paragraphs separated by \\n\\n), "services": string[] (3-5 one-line service descriptions, max 80 chars each)}.`;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "business" || !user.verified) {
    return Response.json({ error: "Business account required." }, { status: 401 });
  }

  let input: BioInput;
  try {
    input = (await req.json()) as BioInput;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const keywords = String(input.keywords ?? "").slice(0, 400).trim();
  if (keywords.length < 3) return Response.json({ error: "Add a few keywords first." }, { status: 400 });

  const division = divisionById(input.division) ?? divisionById("trades");
  const area = areaById(input.area)?.name ?? "Cape Town";
  const name = String(input.businessName ?? "").slice(0, 80) || "Our business";
  const tone = ["warm", "professional", "playful"].includes(input.tone) ? input.tone : "warm";

  try {
    const draft = await draftWithClaude({ name, division: division.name, area, keywords, tone, classification: input.classification });
    if (draft) return Response.json(draft);
  } catch (err) {
    console.error("[bio] Claude draft failed, using template:", err instanceof Error ? err.message : err);
  }
  return Response.json(templateDraft({ name, divisionName: division.name, industry: division.industry, area, keywords, tone }));
}

async function draftWithClaude(p: { name: string; division: string; area: string; keywords: string; tone: string; classification: string }): Promise<BioDraft | null> {
  const hasCreds = process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE;
  if (!hasCreds && process.env.MUNTU_USE_ANT_PROFILE !== "1") return null;

  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: SYSTEM,
    messages: [{
      role: "user",
      content: `Business name: ${p.name}\nDivision: ${p.division}\nArea: ${p.area}, Cape Town\nType: ${p.classification === "mainstream" ? "registered mainstream business" : "informal solopreneur"}\nTone: ${p.tone}\nKeywords from the owner: ${p.keywords}`,
    }],
  });

  if (response.stop_reason === "refusal") return null;
  const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  const parsed = JSON.parse(json) as Partial<BioDraft>;
  if (typeof parsed.tagline !== "string" || typeof parsed.bio !== "string" || !Array.isArray(parsed.services)) return null;
  return {
    tagline: parsed.tagline.slice(0, 140),
    bio: parsed.bio.slice(0, 1500),
    services: parsed.services.filter((s): s is string => typeof s === "string").slice(0, 5),
    source: "claude",
  };
}

function templateDraft(p: { name: string; divisionName: string; industry: string; area: string; keywords: string; tone: string }): BioDraft {
  const kws = p.keywords.split(/[,;\n]+/).map((k) => k.trim()).filter(Boolean).slice(0, 6);
  const list = kws.length > 1 ? `${kws.slice(0, -1).join(", ")} and ${kws.at(-1)}` : kws[0] ?? p.industry.toLowerCase();
  const opener = {
    warm: `Welcome to ${p.name}, a ${p.industry.toLowerCase()} business rooted in ${p.area}.`,
    professional: `${p.name} provides dependable ${p.industry.toLowerCase()} services across ${p.area} and greater Cape Town.`,
    playful: `${p.name} brings the good energy to ${p.area}, one happy customer at a time.`,
  }[p.tone as "warm"];
  return {
    tagline: `${kws[0] ? kws[0][0].toUpperCase() + kws[0].slice(1) : p.divisionName} in ${p.area}`.slice(0, 90),
    bio: `${opener} We focus on ${list}, done properly and priced fairly.\n\nBook through Muntu Connected or message us directly on WhatsApp. We confirm quickly and keep you updated, load-shedding or not.`,
    services: kws.slice(0, 5).map((k) => `${k[0].toUpperCase()}${k.slice(1)}, tailored to what you need`),
    source: "template",
  };
}
