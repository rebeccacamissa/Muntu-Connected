"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { submitQuoteRequest } from "@/app/actions";
import type { QuoteScopeStep } from "@/lib/types";
import { waLink } from "@/components/directory/Badges";
import { CountUp } from "@/components/fx/Motion";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";
import { CalculatorIcon, CheckIcon, WhatsAppLinkIcon } from "@/components/icons/MuntuIcons";

/** Trades & Hustle: step-by-step scope picker with a live, rolling price (#41). */
export function QuoteEstimator({ businessId, businessName, whatsapp, steps, travelFee = 0, signedInName }: {
  businessId: string; businessName: string; whatsapp: string; steps: QuoteScopeStep[]; travelFee?: number; signedInName?: string;
}) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  const [name, setName] = useState(signedInName ?? "");
  const [pending, start] = useTransition();
  const [sent, setSent] = useState(false);
  const toast = useToast();

  const done = i >= steps.length;
  const step = steps[i];
  const chosen = steps.flatMap((s) => s.options.filter((o) => picks[s.id]?.includes(o.id)).map((o) => ({ step: s, o })));
  const subtotal = chosen.reduce((sum, c) => sum + c.o.price, 0) + travelFee;
  const low = Math.round((subtotal * 0.85) / 10) * 10;
  const high = Math.round((subtotal * 1.2) / 10) * 10;
  const summary = [...chosen.map((c) => c.o.label), ...(travelFee ? [`Travel / call-out: R${travelFee}`] : [])];
  const go = (n: number) => { setDir(n > i ? 1 : -1); setI(n); };

  const toggle = (s: QuoteScopeStep, id: string) =>
    setPicks((p) => {
      const cur = p[s.id] ?? [];
      return { ...p, [s.id]: s.multi ? (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) : [id] };
    });

  return (
    <section id="quote-estimator" data-division="trades" className="card overflow-hidden" aria-labelledby="qe-title">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-teal to-indigo px-5 py-4 text-white">
        <h3 id="qe-title" className="flex items-center gap-2 text-lg font-extrabold"><CalculatorIcon size={22} /> Instant job scope & quote</h3>
        {/* Running total animates as options change */}
        <div className="rounded-2xl bg-white/20 px-3 py-1 text-right ring-1 ring-white/40">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">Running estimate</p>
          <p className="font-display text-xl font-extrabold"><CountUp value={subtotal} prefix="R" duration={0.6} /></p>
        </div>
      </div>

      <div className="p-5">
        {/* Sliding step indicator */}
        <ol className="relative flex gap-1" aria-label="Progress">
          {steps.map((s, idx) => (
            <li key={s.id} className="relative h-2 flex-1 overflow-hidden rounded-full bg-line" aria-current={idx === i ? "step" : undefined}>
              <motion.span className="absolute inset-0 origin-left rounded-full bg-div" initial={false} animate={{ scaleX: idx < i ? 1 : idx === i ? 0.5 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 24 }} />
              <span className="sr-only">{s.question}</span>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {!done ? (
            <motion.fieldset key={step.id} className="mt-4" custom={dir}
              variants={{ in: (d: number) => ({ x: d * 40, opacity: 0 }), center: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -40, opacity: 0 }) }}
              initial="in" animate="center" exit="out" transition={{ type: "spring", stiffness: 320, damping: 30 }}>
              <legend className="font-bold">Step {i + 1} of {steps.length}: {step.question}</legend>
              {step.multi && <p className="text-xs text-ink-soft">Choose any that apply.</p>}
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {step.options.map((o) => {
                  const on = picks[step.id]?.includes(o.id) ?? false;
                  return (
                    <motion.button key={o.id} type="button" aria-pressed={on} onClick={() => toggle(step, o.id)} whileTap={{ scale: 0.95 }} whileHover={{ y: -2 }}
                      className={`flex items-center justify-between gap-2 rounded-2xl border-2 p-3 text-left text-sm font-semibold transition-colors ${on ? "border-div bg-div-soft" : "border-line bg-raised"}`}>
                      <span className="flex items-center gap-2">
                        <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${on ? "border-div bg-div text-white" : "border-line"}`}>
                          {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckIcon size={12} /></motion.span>}
                        </span>
                        {o.label}
                      </span>
                      <span className="shrink-0 rounded-full bg-tint-sun px-2 py-0.5 text-xs font-bold text-gold-deep">{o.price ? `+R${o.price}` : "incl."}</span>
                    </motion.button>
                  );
                })}
              </div>
              <div className="mt-4 flex justify-between">
                <button type="button" className="btn btn-ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
                <button type="button" className="btn btn-div" disabled={!step.multi && !(picks[step.id]?.length)} onClick={() => go(i + 1)}>
                  {i === steps.length - 1 ? "See estimate" : "Next"}
                </button>
              </div>
            </motion.fieldset>
          ) : (
            <motion.div key="result" className="mt-4 space-y-3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="rounded-3xl bg-div-soft p-5 text-center">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">Rough estimate</p>
                <p className="font-display text-4xl font-extrabold text-div-deep">
                  <CountUp value={low} prefix="R" /> – <CountUp value={high} prefix="R" />
                </p>
                <p className="mt-1 text-xs text-ink-soft">Final price confirmed by {businessName} after seeing the job.</p>
              </div>
              <ul className="space-y-1 text-sm">
                {summary.map((s, n) => (
                  <motion.li key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: n * 0.08 }} className="flex items-center gap-2"><CheckIcon size={14} className="text-teal-deep" /> {s}</motion.li>
                ))}
              </ul>
              {sent ? (
                <p role="status" className="font-bold text-teal-deep">Sent. They&apos;ll reply with a firm quote.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                  {!signedInName && <input className="field" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Your name" />}
                  <button className="btn btn-div" disabled={pending} onClick={(e) => {
                    const el = e.currentTarget;
                    start(async () => {
                      const r = await submitQuoteRequest(businessId, summary, low, high, name);
                      if (r.ok) { setSent(true); burst(el, { count: 24 }); toast({ kind: "success", title: "Quote request sent", body: `${businessName} will reply with a firm price.` }); }
                      else toast({ kind: "error", title: r.error });
                    });
                  }}>
                    Send quote request
                  </button>
                  <a className="btn btn-ghost" target="_blank" rel="noopener noreferrer" href={waLink(whatsapp, `Hi ${businessName}, Muntu Connect estimated R${low}-R${high} for:\n- ${summary.join("\n- ")}\nCan you confirm?`)}>
                    <WhatsAppLinkIcon size={18} /> Ask on WhatsApp
                  </a>
                </div>
              )}
              <button type="button" className="text-sm font-bold text-div-deep underline" onClick={() => { go(0); setPicks({}); setSent(false); }}>Start over</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
