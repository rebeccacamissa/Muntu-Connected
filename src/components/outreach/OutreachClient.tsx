"use client";

import { useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { moderateOutreach, postOutreachRequest, sponsorOutreach } from "@/app/actions";
import { DIVISIONS, divisionById } from "@/lib/divisions";
import { AREAS, areaById } from "@/lib/transport";
import type { DivisionId, OutreachRequest } from "@/lib/types";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";
import { DIVISION_ICONS } from "@/components/directory/Badges";
import { CheckIcon, ChevronIcon, ClockIcon, MapPinIcon, SponsorCrestIcon, UsersIcon } from "@/components/icons/MuntuIcons";

/**
 * Outreach story card: the story expands smoothly (#46) and, when sponsored,
 * the card bursts into confetti and flips to reveal the sponsor (#45).
 */
export function OutreachCard({ o, disabledReason, sponsoredBy }: { o: OutreachRequest; disabledReason?: string; sponsoredBy?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [sponsor, setSponsor] = useState<string | null>(sponsoredBy ?? null);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const div = divisionById(o.division);
  const I = DIVISION_ICONS[o.division];
  const long = o.story.length > 160;

  function sponsorIt() {
    start(async () => {
      const r = await sponsorOutreach(o.id);
      if (!r.ok) { toast({ kind: "error", title: r.error }); return; }
      if (ref.current) burst(ref.current, { count: 70 });
      setSponsor(r.sponsorName ?? "your business");
      toast({ kind: "celebrate", title: "You made someone's day", body: r.done && r.quota ? `${r.done} of ${r.quota} sponsorships this month.` : r.message });
    });
  }

  return (
    <div ref={ref} data-division={o.division} className="h-full [perspective:1200px]">
      <motion.div className="relative h-full [transform-style:preserve-3d]" initial={false} animate={{ rotateY: sponsor ? 180 : 0 }} transition={{ type: "spring", stiffness: 120, damping: 16 }}>
        {/* Front */}
        <article aria-hidden={Boolean(sponsor)} className="card flex h-full flex-col gap-3 overflow-hidden p-5 [backface-visibility:hidden]">
          <div className="pattern-beadwork -mx-5 -mt-5 mb-1 h-2 opacity-70" aria-hidden />
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="pill" style={{ background: div.hex }}><I size={14} /> {div.name}</span>
            <span className="pill pill-gold">{o.milestone}</span>
          </div>
          <h3 className="text-xl font-extrabold leading-snug">{o.title}</h3>
          <motion.div initial={false} animate={{ height: expanded || !long ? "auto" : 72 }} transition={{ type: "spring", stiffness: 200, damping: 26 }} className="relative overflow-hidden">
            <p className="text-sm text-ink-soft">{o.story}</p>
            {long && !expanded && <div aria-hidden className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-raised to-transparent" />}
          </motion.div>
          {long && (
            <button type="button" onClick={() => setExpanded(!expanded)} className="flex w-fit items-center gap-1 text-sm font-bold text-div-deep" aria-expanded={expanded}>
              {expanded ? "Show less" : "Read the full story"}
              <motion.span animate={{ rotate: expanded ? 180 : 0 }}><ChevronIcon dir="down" size={16} /></motion.span>
            </button>
          )}
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
            <li className="inline-flex items-center gap-1"><MapPinIcon size={14} /> {areaById(o.area)?.name}</li>
            <li className="inline-flex items-center gap-1"><ClockIcon size={14} /> Needed by {new Date(o.neededBy).toLocaleDateString("en-ZA", { day: "numeric", month: "short" })}</li>
            <li>Posted by {o.authorName}</li>
          </ul>
          <div className="rounded-lg bg-tint-sage p-3">
            <div className="flex justify-between gap-2 text-xs"><strong>Service goal</strong><span>{sponsor ? "1" : "0"}/1 sponsored</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-fynbos-solid transition-[width]" style={{ width: sponsor ? "100%" : "0%" }} /></div>
            <p className="mt-2 text-xs text-ink-soft">This records an in-kind service sponsorship. Muntu Connect does not collect or transfer money.</p>
          </div>
          <div className="mt-auto space-y-1 pt-2">
            <button className="btn btn-accent w-full" disabled={pending || Boolean(disabledReason) || Boolean(sponsor)} title={disabledReason} onClick={sponsorIt}>
              <SponsorCrestIcon size={18} /> {pending ? "Recording..." : "Sponsor one requested service"}
            </button>
            {disabledReason && <p className="text-xs text-ink-soft">{disabledReason}</p>}
          </div>
        </article>
        {/* Back */}
        <div aria-hidden={!sponsor} className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[1.75rem_1.25rem_1.9rem_1.15rem] p-6 text-center text-white [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: "linear-gradient(135deg,#20384f,#723d25,#765b2f)" }}>
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white/25"><CheckIcon size={34} /></span>
          <p className="font-display text-2xl font-extrabold">Sponsored!</p>
          <p className="text-sm">by <strong>{sponsor}</strong></p>
          <p className="text-sm text-white/90">&ldquo;{o.title}&rdquo;</p>
          <p className="rounded-lg bg-white/15 p-3 text-xs">Impact receipt: one requested service marked as sponsored on {new Date(o.sponsoredAt ?? o.createdAt).toLocaleDateString("en-ZA")}.</p>
        </div>
      </motion.div>
    </div>
  );
}

export function ShareStoryButton({ signedInName }: { signedInName?: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const min = new Date().toISOString().slice(0, 10);

  return (
    <>
      <button className="btn btn-accent" onClick={() => { setDone(false); setError(null); setOpen(true); }}><UsersIcon size={18} /> Share your story</button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Request a sponsored service">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal text-white">
                <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path pathLength={1} className="draw-path draw-fast" d="M4.6 12.6 9.4 17.2 19.4 7" /></svg>
              </span>
              <p className="font-bold">Thank you for sharing. A moderator will review your story shortly, then it goes live on the board.</p>
              <button className="btn btn-primary" onClick={() => setOpen(false)}>Close</button>
            </motion.div>
          ) : (
            <motion.form key="form" exit={{ opacity: 0, x: -30 }} className="grid gap-3" action={(fd) => start(async () => {
              const r = await postOutreachRequest({
                authorName: String(fd.get("authorName")), title: String(fd.get("title")), story: String(fd.get("story")),
                milestone: String(fd.get("milestone")), division: String(fd.get("division")) as DivisionId, area: String(fd.get("area")), neededBy: String(fd.get("neededBy")),
              });
              if (r.ok) { setDone(true); toast({ kind: "success", title: "Story submitted for review" }); }
              else setError(r.error);
            })}>
              <p className="text-sm text-ink-soft">Tell local businesses about a milestone you need help with. Stories are checked by a moderator before going live. Only share what you&apos;re comfortable making public; never post ID numbers or your home address.</p>
              <label><span className="label">Your name (first name is fine)</span><input name="authorName" className="field" defaultValue={signedInName} required maxLength={60} /></label>
              <label><span className="label">Title</span><input name="title" className="field" required minLength={8} maxLength={100} placeholder="Hair and outfit for my first job interview" /></label>
              <label><span className="label">Your story</span><textarea name="story" className="field" rows={5} required minLength={40} maxLength={1200} /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label><span className="label">Milestone</span><input name="milestone" className="field" placeholder="Job interview, matric dance..." maxLength={60} /></label>
                <label><span className="label">Needed by</span><input name="neededBy" type="date" min={min} className="field" required /></label>
                <label><span className="label">Kind of help</span>
                  <select name="division" className="field">{DIVISIONS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
                </label>
                <label><span className="label">Area</span>
                  <select name="area" className="field">{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                </label>
              </div>
              {error && <p role="alert" className="text-sm font-bold text-coral-deep">{error}</p>}
              <button className="btn btn-accent" disabled={pending}>{pending ? "Sending..." : "Submit for review"}</button>
            </motion.form>
          )}
        </AnimatePresence>
      </Dialog>
    </>
  );
}

export function ModerateOutreachButtons({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <div className="flex gap-2">
      <button className="btn btn-primary !min-h-8 !py-1 text-xs" disabled={pending} onClick={() => start(async () => { await moderateOutreach(id, "open"); toast({ kind: "success", title: "Story published" }); })}>Publish</button>
      <button className="btn btn-ghost !min-h-8 !py-1 text-xs" disabled={pending} onClick={() => start(async () => { await moderateOutreach(id, "hidden"); toast({ kind: "info", title: "Story hidden" }); })}>Hide</button>
    </div>
  );
}
