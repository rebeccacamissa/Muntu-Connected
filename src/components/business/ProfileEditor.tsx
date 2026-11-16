"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { motion } from "motion/react";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";
import { usePrefs } from "@/components/prefs/PrefsProvider";
import { updateProfile } from "@/app/actions";
import { AREAS } from "@/lib/transport";
import type { Business } from "@/lib/types";
import { SparkIcon } from "@/components/icons/MuntuIcons";

type Tone = "warm" | "professional" | "playful";

/** Business profile setup with the AI-assisted bio/service generator. */
export function ProfileEditor({ business }: { business: Business }) {
  const [name, setName] = useState(business.name);
  const [tagline, setTagline] = useState(business.tagline);
  const [bio, setBio] = useState(business.bio);
  const [area, setArea] = useState(business.area);
  const [services, setServices] = useState(business.services.length ? business.services : [{ name: "", priceFrom: 0 }]);

  const [keywords, setKeywords] = useState("");
  const [tone, setTone] = useState<Tone>("warm");
  const [genBusy, setGenBusy] = useState(false);
  const [genNote, setGenNote] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [typing, setTyping] = useState(false);
  const typeTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const toast = useToast();
  const { motionOff } = usePrefs();
  useEffect(() => () => { if (typeTimer.current) clearInterval(typeTimer.current); }, []);

  /** Types the drafted text into the field a few characters at a time (#44). */
  function typeOut(full: string, set: (v: string) => void, done?: () => void) {
    if (motionOff) { set(full); done?.(); return; }
    let n = 0;
    setTyping(true);
    typeTimer.current = setInterval(() => {
      n = Math.min(full.length, n + 3);
      set(full.slice(0, n));
      if (n >= full.length) { clearInterval(typeTimer.current!); setTyping(false); done?.(); }
    }, 16);
  }

  async function generate() {
    setGenBusy(true);
    setGenNote(null);
    try {
      const res = await fetch("/api/bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName: name, division: business.division, area, keywords, tone, classification: business.classification }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not draft right now.");
      typeOut(data.tagline, setTagline, () => typeOut(data.bio, setBio));
      const drafted: string[] = data.services ?? [];
      if (drafted.length) {
        setServices((cur) => {
          const kept = cur.filter((s) => s.name.trim());
          return [...kept, ...drafted.filter((d) => !kept.some((k) => k.name === d)).map((d) => ({ name: d.slice(0, 60), priceFrom: 0 }))].slice(0, 12);
        });
      }
      setGenNote(data.source === "claude" ? "Drafted with AI. Read it through and make it sound like you." : "Drafted from a template (AI not configured). Edit freely.");
      toast({ kind: "celebrate", title: "Draft ready", body: "Your tagline, bio and services have been filled in." });
    } catch (e) {
      setGenNote(e instanceof Error ? e.message : "Could not draft right now.");
    } finally {
      setGenBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <form
        className="card space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await updateProfile({ name, tagline, bio, area, services });
            toast(r.ok ? { kind: "success", title: r.message ?? "Saved." } : { kind: "error", title: r.error });
          });
        }}
      >
        <label className="block"><span className="label">Business name</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="block"><span className="label">Area</span>
          <select className="field" value={area} onChange={(e) => setArea(e.target.value)}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        </label>
        <label className="block"><span className="label">Tagline</span><input className="field" maxLength={140} value={tagline} onChange={(e) => setTagline(e.target.value)} /></label>
        <label className="block"><span className="label">Bio</span><textarea className={`field ${typing ? "ring-4 ring-bokaap/30" : ""}`} rows={6} maxLength={1500} value={bio} onChange={(e) => setBio(e.target.value)} /></label>

        <fieldset>
          <legend className="label">Services &amp; starting prices (R)</legend>
          <div className="space-y-2">
            {services.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input className="field" placeholder="Service" value={s.name} aria-label={`Service ${i + 1} name`} onChange={(e) => setServices(services.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <input className="field !w-28" type="number" min={0} value={s.priceFrom} aria-label={`Service ${i + 1} price from`} onChange={(e) => setServices(services.map((x, j) => (j === i ? { ...x, priceFrom: Number(e.target.value) } : x)))} />
                <button type="button" className="btn btn-ghost !px-3" aria-label={`Remove service ${i + 1}`} onClick={() => setServices(services.filter((_, j) => j !== i))}>Remove</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-ghost mt-2" onClick={() => setServices([...services, { name: "", priceFrom: 0 }])}>Add service</button>
        </fieldset>

        <div className="flex items-center gap-3">
          <button className="btn btn-primary" disabled={pending}>{pending ? "Saving..." : "Save profile"}</button>
        </div>
      </form>

      <aside className="card tint-blush h-fit space-y-3 p-5 lg:sticky lg:top-24" aria-labelledby="gen-title">
        <h2 id="gen-title" className="flex items-center gap-2 text-lg font-extrabold">
          <motion.span className="text-bokaap" animate={genBusy || typing ? { rotate: 360, scale: [1, 1.3, 1] } : { rotate: 0 }} transition={genBusy || typing ? { duration: 1.2, repeat: Infinity, ease: "linear" } : {}}>
            <SparkIcon size={22} />
          </motion.span>
          <span className="text-gradient">Bio &amp; service writer</span>
        </h2>
        <p className="text-sm text-ink-soft">Type a few keywords about what you do. We&apos;ll draft a tagline, bio and service list you can edit.</p>
        <label className="block"><span className="label">Keywords</span>
          <textarea className="field" rows={3} value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="knotless braids, kids hair, gentle on edges, Saturdays" />
        </label>
        <div role="radiogroup" aria-label="Tone" className="flex gap-2">
          {(["warm", "professional", "playful"] as Tone[]).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={tone === t} className="chip flex-1 justify-center capitalize" onClick={() => setTone(t)}>{t}</button>
          ))}
        </div>
        <button type="button" className="btn btn-accent w-full" disabled={genBusy || typing || keywords.trim().length < 3} onClick={(e) => { burst(e.currentTarget, { count: 16, spread: 0.5 }); generate(); }}>
          <SparkIcon size={18} className={genBusy ? "animate-spin" : ""} /> {genBusy ? "Drafting..." : typing ? "Writing..." : "Draft my profile"}
        </button>
        {genNote && <p role="status" className="text-xs text-ink-soft">{genNote}</p>}
      </aside>
    </div>
  );
}
