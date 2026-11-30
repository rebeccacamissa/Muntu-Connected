"use client";

import { useState, useTransition } from "react";
import { LayoutGroup, motion } from "motion/react";
import { addPreorderBatch, markQuoteResponded, setAvailableToday, setPowerStatus, updateBookingStatus, updateMobileStudio } from "@/app/actions";
import type { Business, PowerStatus } from "@/lib/types";
import { POWER_META } from "@/components/directory/Badges";
import { RideHailIcon } from "@/components/icons/MuntuIcons";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";

/** Power status picker with a sliding colour block (#51). */
export function PowerToggle({ current }: { current: PowerStatus }) {
  const [value, setValue] = useState(current);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <LayoutGroup id="power-toggle">
      <div role="radiogroup" aria-label="Real-time power availability" className="grid gap-2 sm:grid-cols-3">
        {(Object.keys(POWER_META) as PowerStatus[]).map((p) => {
          const m = POWER_META[p];
          const on = value === p;
          return (
            <button key={p} type="button" role="radio" aria-checked={on} disabled={pending}
              onClick={() => {
                if (on) return;
                setValue(p);
                start(async () => {
                  const r = await setPowerStatus(p);
                  toast(r.ok ? { kind: p === "offline" ? "info" : "success", title: `Status: ${m.label}`, body: "Customers see this on your card now." } : { kind: "error", title: r.error });
                });
              }}
              className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border-2 p-4 text-left font-bold transition-colors ${on ? "border-transparent text-white" : "border-line text-ink-soft hover:border-current"}`}>
              {on && <motion.span layoutId="power-bg" className="absolute inset-0" style={{ background: m.bg }} transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <motion.span className={`relative ${on ? m.anim : ""}`} animate={on ? { scale: [1, 1.3, 1], rotate: [0, -10, 0] } : {}} transition={{ duration: 0.5 }}>
                <m.Icon size={28} color="currentColor" />
              </motion.span>
              <span className="relative">{m.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

export function AvailabilityToggle({ current }: { current: boolean }) {
  const [available, setAvailable] = useState(current);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <button type="button" role="switch" aria-checked={available} disabled={pending}
      className="chip !gap-3" onClick={() => {
        const next = !available;
        setAvailable(next);
        start(async () => {
          const result = await setAvailableToday(next);
          if (!result.ok) setAvailable(!next);
          toast(result.ok ? { kind: "success", title: result.message ?? "Availability updated." } : { kind: "error", title: result.error });
        });
      }}>
      Available today <span aria-hidden className="switch" data-on={available} />
    </button>
  );
}

export function MobileStudioSettings({ mobile }: { mobile: Business["mobile"] }) {
  const [cfg, setCfg] = useState(mobile ?? { enabled: false, baseFee: 80, perKm: 6, freeKm: 5, maxKm: 30 });
  const [pending, start] = useTransition();
  const toast = useToast();
  const num = (k: keyof typeof cfg, label: string) => (
    <label><span className="label">{label}</span>
      <input type="number" min={0} className="field" value={Number(cfg[k])} disabled={!cfg.enabled} onChange={(e) => setCfg({ ...cfg, [k]: Number(e.target.value) })} />
    </label>
  );
  return (
    <div className="space-y-3">
      <button type="button" role="switch" aria-checked={cfg.enabled} className="chip !gap-3" onClick={() => setCfg({ ...cfg, enabled: !cfg.enabled })}>
        <motion.span animate={cfg.enabled ? { x: [0, 6, 0] } : { x: 0 }} transition={{ duration: 1.4, repeat: cfg.enabled ? Infinity : 0 }} className="text-teal-deep"><RideHailIcon size={18} /></motion.span>
        Mobile studio {cfg.enabled ? "on" : "off"}
        <span aria-hidden className="switch" data-on={cfg.enabled} />
      </button>
      <motion.div className="grid grid-cols-2 gap-3 sm:grid-cols-4" animate={{ opacity: cfg.enabled ? 1 : 0.5 }}>
        {num("baseFee", "Call-out (R)")}
        {num("perKm", "Per km (R)")}
        {num("freeKm", "Free km")}
        {num("maxKm", "Max km")}
      </motion.div>
      <button type="button" className="btn btn-primary" disabled={pending} onClick={() => start(async () => {
        const r = await updateMobileStudio(cfg);
        toast(r.ok ? { kind: "success", title: r.message ?? "Saved." } : { kind: "error", title: r.error });
      })}>Save travel settings</button>
    </div>
  );
}

export function QuoteRespondedButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return <button className="btn btn-ghost !min-h-8 !py-1 text-xs" disabled={pending} onClick={() => start(async () => { await markQuoteResponded(id); toast({ kind: "success", title: "Marked as replied" }); })}>Mark replied</button>;
}

export function BookingActions({ id, status, role }: { id: string; status: string; role: "business" | "customer" }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const act = (s: "confirmed" | "completed" | "cancelled", el?: HTMLElement) => start(async () => {
    await updateBookingStatus(id, s);
    if (s === "completed" && el) burst(el, { count: 20 });
    toast({ kind: s === "cancelled" ? "info" : "success", title: `Booking ${s}` });
  });
  if (status === "completed" || status === "cancelled") return null;
  return (
    <div className="flex gap-2">
      {role === "business" && status === "requested" && <button className="btn btn-primary !min-h-8 !py-1 text-xs" disabled={pending} onClick={() => act("confirmed")}>Confirm</button>}
      {role === "business" && status === "confirmed" && <button className="btn btn-primary !min-h-8 !py-1 text-xs" disabled={pending} onClick={(e) => act("completed", e.currentTarget)}>Complete</button>}
      <button className="btn btn-ghost !min-h-8 !py-1 text-xs" disabled={pending} onClick={() => act("cancelled")}>Cancel</button>
    </div>
  );
}

export function NewBatchForm() {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <form className="grid gap-3 sm:grid-cols-2" action={(fd) => start(async () => {
      const r = await addPreorderBatch({ title: String(fd.get("title")), limit: Number(fd.get("limit")), hoursOpen: Number(fd.get("hours")), slots: String(fd.get("slots")).split("\n") });
      toast(r.ok ? { kind: "celebrate", title: r.message ?? "Published.", body: "Your countdown is live on your listing." } : { kind: "error", title: r.error });
    })}>
      <label className="sm:col-span-2"><span className="label">Batch / pop-up title</span><input name="title" className="field" placeholder="Friday vetkoek batch" required /></label>
      <label><span className="label">Batch limit</span><input name="limit" type="number" min={1} defaultValue={30} className="field" /></label>
      <label><span className="label">Pre-orders open for (hours)</span><input name="hours" type="number" min={1} defaultValue={48} className="field" /></label>
      <label className="sm:col-span-2"><span className="label">Pick-up slots (one per line)</span><textarea name="slots" rows={3} className="field" defaultValue={"Fri 16:00-17:00\nFri 17:00-18:00"} /></label>
      <div className="sm:col-span-2">
        <button className="btn btn-accent" disabled={pending}>Publish batch</button>
      </div>
    </form>
  );
}
