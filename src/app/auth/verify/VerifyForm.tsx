"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { resendCode, verifyEmail, type AuthState } from "../actions";
import { MailIcon } from "@/components/icons/MuntuIcons";

const ACCENTS = ["#b37478", "#c8b08b", "#707849", "#69757a", "#b37478", "#707849"];

/**
 * Six pill cells. Each digit pops in; when all six are filled the cells spring
 * together into one confirmed pill with a check, then the form submits itself.
 */
function OtpInput({ name, hasError }: { name: string; hasError: boolean }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const complete = digits.every((d) => d !== "");

  useEffect(() => {
    if (!complete) return;
    const t = setTimeout(() => wrap.current?.closest("form")?.requestSubmit(), 650);
    return () => clearTimeout(t);
  }, [complete]);

  const setAt = (i: number, v: string) => setDigits((d) => d.map((x, j) => (j === i ? v : x)));
  const fill = (start: number, text: string) => {
    const chars = text.replace(/\D/g, "").slice(0, 6 - start).split("");
    if (!chars.length) return;
    setDigits((d) => d.map((x, j) => (j >= start && j < start + chars.length ? chars[j - start] : x)));
    refs.current[Math.min(5, start + chars.length)]?.focus();
  };

  return (
    <div ref={wrap} className={`relative ${hasError ? "animate-[shake_0.42s_ease-in-out]" : ""}`}>
      <input type="hidden" name={name} value={digits.join("")} />
      <motion.div
        className="flex justify-center rounded-full"
        animate={complete ? { gap: "0px", padding: "4px", backgroundColor: "rgba(112,120,73,0.14)" } : { gap: "8px", padding: "0px", backgroundColor: "rgba(0,0,0,0)" }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
      >
        {digits.map((d, i) => (
          <motion.input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            aria-label={`Digit ${i + 1}`}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={d}
            readOnly={complete}
            animate={complete
              ? { scale: 1, borderRadius: i === 0 ? "999px 0 0 999px" : i === 5 ? "0 999px 999px 0" : "0px", borderColor: "rgba(0,0,0,0)" }
              : { scale: d ? [1, 1.16, 1] : 1, borderRadius: "999px", borderColor: d ? ACCENTS[i] : "var(--line)" }}
            transition={{ type: "spring", stiffness: 380, damping: 20 }}
            onChange={(e) => {
              const v = e.target.value;
              if (v.length > 1) return fill(i, v);
              if (/^\d?$/.test(v)) { setAt(i, v); if (v && i < 5) refs.current[i + 1]?.focus(); }
            }}
            onKeyDown={(e) => { if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus(); }}
            onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData.getData("text")); }}
            className="h-14 w-12 min-w-0 border-2 bg-raised text-center font-display text-2xl font-extrabold outline-none transition-shadow focus:shadow-[0_0_0_5px_rgb(179_116_120/0.22)] sm:w-14"
            style={{ color: d ? (complete ? "var(--fynbos-green-deep)" : ACCENTS[i]) : "var(--ink)" }}
          />
        ))}
      </motion.div>
      <AnimatePresence>
        {complete && (
          <motion.span
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 14, delay: 0.15 }}
            className="absolute -right-2 -top-3 grid h-9 w-9 place-items-center rounded-full bg-fynbos-solid text-white shadow-lg"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path pathLength={1} className="draw-path draw-fast" d="M4.6 12.6 9.4 17.2 19.4 7" />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

export function VerifyForm({ email, devCode }: { email: string; devCode?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(verifyEmail, {});
  const [resendState, resendAction, resending] = useActionState<AuthState, FormData>(resendCode, {});
  const shownDevCode = resendState.devCode ?? devCode;

  return (
    <div className="card mt-6 space-y-5 overflow-hidden p-6">
      <div className="pattern-beadwork -mx-6 -mt-6 h-2 opacity-70" aria-hidden />
      <p className="flex items-start gap-3 text-sm text-ink-soft">
        <motion.span animate={{ y: [0, -4, 0], rotate: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="mt-0.5 text-protea"><MailIcon size={26} /></motion.span>
        <span>We sent a 6-digit code to <strong className="text-ink">{email || "your email"}</strong>. It expires in 15 minutes.</span>
      </p>
      {shownDevCode && (
        <p className="rounded-2xl bg-tint-sun p-3 text-xs">Dev mode (no email provider configured): your code is <strong className="font-mono text-base">{shownDevCode}</strong></p>
      )}
      <form action={action} className="space-y-4">
        <input type="hidden" name="email" value={email} />
        <fieldset>
          <legend className="label">Verification code</legend>
          <OtpInput key={state.error ?? "otp"} name="code" hasError={Boolean(state.error)} />
          <noscript><input name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} className="field mt-2" aria-label="Verification code" /></noscript>
        </fieldset>
        {state.error && <p role="alert" className="text-sm font-bold text-coral-deep">{state.error}</p>}
        <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Verifying..." : "Verify & continue"}</button>
      </form>
      <form action={resendAction} className="text-center">
        <input type="hidden" name="email" value={email} />
        <button className="text-sm font-bold text-indigo-deep underline" disabled={resending}>Send a new code</button>
        {(resendState.info || resendState.error) && <p role="status" className="mt-1 text-xs text-ink-soft">{resendState.error ?? resendState.info}</p>}
      </form>
    </div>
  );
}
