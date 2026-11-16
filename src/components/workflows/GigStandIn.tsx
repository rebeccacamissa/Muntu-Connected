"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { acceptGigAlert, broadcastGigAlert } from "@/app/actions";
import { AREAS, areaById } from "@/lib/transport";
import type { GigAlert } from "@/lib/types";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";
import { EmptyState } from "@/components/fx/Art";
import { BellIcon, CheckIcon, MegaphoneIcon, SoundVibeIcon } from "@/components/icons/MuntuIcons";

/** Radiating broadcast waves (#39). */
function BroadcastWave({ active }: { active: boolean }) {
  return (
    <div className="relative mx-auto grid h-36 w-36 place-items-center" aria-hidden>
      {active && [0, 1, 2].map((i) => (
        <span key={i} className="absolute inset-6 rounded-full border-4 border-div" style={{ animation: `wave 1.8s ease-out ${i * 0.6}s infinite` }} />
      ))}
      <motion.span
        className="relative grid h-20 w-20 place-items-center rounded-full bg-div-solid text-white shadow-xl"
        animate={active ? { scale: [1, 1.1, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }}
        transition={{ duration: 0.9, repeat: active ? Infinity : 0 }}
      >
        <MegaphoneIcon size={38} />
      </motion.span>
    </div>
  );
}

/** Sound & Vibe: emergency "Gig Stand-In" broadcast to local artists. */
export function GigStandInButton({ defaultArea = "cbd" }: { defaultArea?: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [sent, setSent] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  function submit(fd: FormData) {
    start(async () => {
      setError(null);
      const r = await broadcastGigAlert({
        venue: String(fd.get("venue")), area: String(fd.get("area")), date: String(fd.get("date")), time: String(fd.get("time")),
        genre: String(fd.get("genre")), fee: Number(fd.get("fee")), notes: String(fd.get("notes")),
      });
      if (r.ok) {
        setSent(r.recipients ?? []);
        toast({ kind: "gig", title: "Stand-in alert broadcast", body: r.message });
      } else setError(r.error);
    });
  }

  return (
    <span data-division="sound">
      <button type="button" className="btn btn-div" onClick={() => { setSent(null); setError(null); setOpen(true); }}>
        <MegaphoneIcon size={18} className="animate-[wiggle_2.5s_ease-in-out_infinite]" /> Emergency stand-in alert
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Broadcast a gig stand-in">
        <div data-division="sound">
          {pending || sent ? (
            <div className="space-y-4 text-center">
              <BroadcastWave active={pending} />
              {sent ? (
                <>
                  <p className="font-display text-xl font-extrabold">Sent to {sent.length} artists</p>
                  <motion.ul className="mx-auto max-w-xs space-y-1.5 text-left text-sm" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.18 } } }}>
                    {sent.map((name) => (
                      <motion.li key={name} variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0 } }} className="flex items-center gap-2 rounded-xl bg-div-soft px-3 py-2 font-semibold">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-teal text-white"><CheckIcon size={14} /></span>
                        {name}
                        <span className="ml-auto text-xs font-normal text-ink-soft">delivered</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                  <p className="text-sm text-ink-soft">The first artist to accept gets the gig. Track responses in your notification log.</p>
                  <button className="btn btn-primary" onClick={() => setOpen(false)}>Done</button>
                </>
              ) : (
                <p className="font-bold text-div-deep">Broadcasting to local artists...</p>
              )}
            </div>
          ) : (
            <form action={submit} className="grid gap-3 sm:grid-cols-2">
              <p className="text-sm text-ink-soft sm:col-span-2">Act dropped out? Send an urgent alert to every Sound and Vibe artist on Muntu Connected.</p>
              <label className="sm:col-span-2"><span className="label">Venue</span><input name="venue" required className="field" placeholder="e.g. Kwa-Sipho Lounge" /></label>
              <label><span className="label">Area</span>
                <select name="area" className="field" defaultValue={defaultArea}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
              </label>
              <label><span className="label">Genre / act type</span><input name="genre" className="field" placeholder="Amapiano DJ, jazz trio..." /></label>
              <label><span className="label">Date</span><input name="date" type="date" required className="field" defaultValue={new Date().toISOString().slice(0, 10)} /></label>
              <label><span className="label">Start time</span><input name="time" type="time" required className="field" defaultValue="20:00" /></label>
              <label><span className="label">Fee offered (R)</span><input name="fee" type="number" min={0} step={50} className="field" defaultValue={1500} /></label>
              <label className="sm:col-span-2"><span className="label">Notes</span><textarea name="notes" rows={2} className="field" placeholder="Set length, gear on site, load-in time..." /></label>
              {error && <p role="alert" className="text-sm font-bold text-coral-deep sm:col-span-2">{error}</p>}
              <button className="btn btn-div sm:col-span-2"><MegaphoneIcon size={18} /> Broadcast urgent alert</button>
            </form>
          )}
        </div>
      </Dialog>
    </span>
  );
}

/** Notification log: alerts sent by me, plus alerts I received (with accept). */
export function GigAlertLog({ alerts, myBusinessId }: { alerts: GigAlert[]; myBusinessId?: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  if (alerts.length === 0) return <EmptyState variant="sound" title="All quiet on stage" body="Stand-in alerts you send or receive show up here." />;
  return (
    <ul className="space-y-3" data-division="sound">
      <AnimatePresence initial={false}>
        {alerts.map((a) => {
          const mine = a.fromBusinessId === myBusinessId;
          const received = a.recipients.some((r) => r.businessId === myBusinessId);
          return (
            <motion.li key={a.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-line bg-div-soft/60 p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <SoundVibeIcon size={18} className="text-div-deep" />
                <strong>{a.venue}</strong>
                <span className="text-ink-soft">{areaById(a.area)?.name} · {a.date} {a.time} · R{a.fee}</span>
                {a.acceptedBy ? <span className="pill pill-good"><CheckIcon size={12} /> Filled</span> : <span className="pill pill-bad">Open</span>}
              </div>
              {a.notes && <p className="mt-1 text-sm text-ink-soft">{a.notes}</p>}
              {mine ? (
                <details className="mt-2 text-xs">
                  <summary className="cursor-pointer font-bold text-div-deep">Delivery log ({a.recipients.length} artists)</summary>
                  <ul className="mt-1 space-y-0.5 text-ink-soft">
                    {a.recipients.map((r) => (
                      <li key={r.businessId} className="flex items-center gap-1.5">
                        <BellIcon size={12} /> {r.name} · {r.channel === "push" ? "push + in-app" : "in-app"} · {new Date(r.deliveredAt).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" })}
                        {a.acceptedBy === r.businessId && <strong className="text-teal-deep"> accepted</strong>}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : received && !a.acceptedBy ? (
                <button className="btn btn-primary mt-2" disabled={pending} onClick={(e) => {
                  const el = e.currentTarget;
                  start(async () => {
                    const r = await acceptGigAlert(a.id);
                    if (r.ok) { burst(el); toast({ kind: "celebrate", title: "Gig accepted!", body: r.message }); }
                    else toast({ kind: "error", title: r.error });
                  });
                }}>
                  Accept this gig
                </button>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">From {a.fromName}</p>
              )}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
