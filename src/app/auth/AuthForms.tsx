"use client";

import { useActionState, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { login, signup, type AuthState } from "./actions";
import { DIVISIONS } from "@/lib/divisions";
import { AREAS } from "@/lib/transport";
import type { Role } from "@/lib/types";
import { MailIcon, ShieldCheckIcon, SolopreneurIcon, SponsorCrestIcon, StorefrontIcon, UsersIcon } from "@/components/icons/MuntuIcons";

const ROLE_OPTIONS: { id: Role; label: string; hint: string; Icon: typeof UsersIcon; color: string }[] = [
  { id: "customer", label: "Customer", hint: "Find and book local services", Icon: UsersIcon, color: "#723d25" },
  { id: "business", label: "Business", hint: "List your services and get bookings", Icon: StorefrontIcon, color: "#59613d" },
  { id: "admin", label: "Admin", hint: "Platform moderators (invite only)", Icon: ShieldCheckIcon, color: "#63544a" },
];

export function AuthForms({ initialMode, showDemo }: { initialMode: "login" | "signup"; showDemo: boolean }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState<Role>("customer");
  const [loginState, loginAction, loginPending] = useActionState<AuthState, FormData>(login, {});
  const [signupState, signupAction, signupPending] = useActionState<AuthState, FormData>(signup, {});
  const loginForm = useRef<HTMLFormElement>(null);

  function demoLogin(email: string) {
    const form = loginForm.current;
    if (!form) return;
    (form.elements.namedItem("email") as HTMLInputElement).value = email;
    (form.elements.namedItem("password") as HTMLInputElement).value = "muntu-demo-2026";
    form.requestSubmit();
  }

  return (
    <div className="card mt-6 overflow-hidden p-5 sm:p-7">
      <div className="pattern-kente -mx-7 -mt-7 mb-5 h-2 opacity-70" data-division="craft" aria-hidden />
      <div role="tablist" aria-label="Account" className="grid grid-cols-2 gap-1 rounded-full border border-line p-1">
        {(["login", "signup"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)}
            className={`relative rounded-full py-2.5 text-sm font-bold transition-colors ${mode === m ? "text-white" : "text-ink-soft"}`}>
            {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-protea-solid" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
            <span className="relative">{m === "login" ? "Log in" : "Sign up"}</span>
          </button>
        ))}
      </div>

      {mode === "login" ? (
        <form ref={loginForm} action={loginAction} className="mt-6 space-y-4">
          <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" required className="field" /></label>
          <label className="block"><span className="label">Password</span><input name="password" type="password" autoComplete="current-password" required className="field" /></label>
          {loginState.error && <p role="alert" className="text-sm font-bold text-coral-deep">{loginState.error}</p>}
          <button className="btn btn-primary w-full" disabled={loginPending}>{loginPending ? "Logging in..." : "Log in"}</button>
          {showDemo && (
            <div className="space-y-2 rounded-2xl bg-sandstone/15 p-3">
              <p className="text-xs text-ink-soft">Demo password: <code>muntu-demo-2026</code>. Provider opens the mainstream electrician dashboard; client opens the saved shortlist.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" className="btn btn-ghost" disabled={loginPending} onClick={() => demoLogin("business@demo.muntu")}>Demo Provider Login</button>
                <button type="button" className="btn btn-ghost" disabled={loginPending} onClick={() => demoLogin("customer@demo.muntu")}>Demo Client Login</button>
              </div>
            </div>
          )}
        </form>
      ) : (
        <form action={signupAction} className="mt-6 space-y-4">
          <fieldset>
            <legend className="label">I am joining as</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {ROLE_OPTIONS.map((r) => (
                <motion.label key={r.id} whileHover={{ y: -3 }} whileTap={{ scale: 0.96 }} className="relative flex cursor-pointer flex-col gap-1 overflow-hidden rounded-2xl border-2 p-3 text-sm transition-colors" style={{ borderColor: role === r.id ? r.color : "var(--line)", background: role === r.id ? `${r.color}1a` : undefined }}>
                  <input type="radio" name="role" value={r.id} checked={role === r.id} onChange={() => setRole(r.id)} className="sr-only" />
                  <motion.span animate={role === r.id ? { rotate: [0, -14, 10, 0], scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.5 }} style={{ color: role === r.id ? r.color : "var(--ink-soft)" }} className="w-fit"><r.Icon size={24} /></motion.span>
                  <span className="font-semibold">{r.label}</span>
                  <span className="text-xs text-ink-soft">{r.hint}</span>
                </motion.label>
              ))}
            </div>
          </fieldset>

          <label className="block"><span className="label">Your name</span><input name="name" autoComplete="name" required className="field" /></label>
          <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" required className="field" /></label>
          <label className="block"><span className="label">Password (8+ characters)</span><input name="password" type="password" minLength={8} autoComplete="new-password" required className="field" /></label>

          <AnimatePresence initial={false}>
          {role === "business" && (
            <motion.div key="biz" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden rounded-2xl border border-line bg-tint-sky p-4">
              <label className="block"><span className="label">Business name</span><input name="businessName" className="field" /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label><span className="label">Division</span>
                  <select name="division" className="field">{DIVISIONS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
                </label>
                <label><span className="label">Area</span>
                  <select name="area" className="field">{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                </label>
              </div>
              <label className="block"><span className="label">WhatsApp number</span><input name="whatsapp" type="tel" inputMode="tel" placeholder="082 123 4567" className="field" required /></label>
              <BusinessTypePicker />
            </motion.div>
          )}
          </AnimatePresence>

          {role === "admin" && (
            <label className="block"><span className="label">Admin invite code</span><input name="adminInvite" type="password" required className="field" /></label>
          )}

          {signupState.error && <p role="alert" className="text-sm font-bold text-coral-deep">{signupState.error}</p>}
          <button className="btn btn-primary w-full" disabled={signupPending}><MailIcon size={18} /> {signupPending ? "Creating account..." : "Create account & verify email"}</button>
          <p className="text-center text-xs text-ink-soft">We&apos;ll email you a 6-digit code to confirm your address.</p>
        </form>
      )}
    </div>
  );
}

function BusinessTypePicker() {
  const [cls, setCls] = useState<"informal" | "mainstream">("informal");
  return (
    <fieldset className="space-y-3">
      <legend className="label">Business type</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className={`flex cursor-pointer gap-2 rounded-2xl border p-3 text-sm ${cls === "informal" ? "border-protea-deep bg-protea/10" : "border-line"}`}>
          <input type="radio" name="classification" value="informal" checked={cls === "informal"} onChange={() => setCls("informal")} className="sr-only" />
          <SolopreneurIcon size={22} className="text-protea-deep" />
          <span><strong>Informal solopreneur</strong><br /><span className="text-xs text-ink-soft">Home studio, side hustle, sole trader</span></span>
        </label>
        <label className={`flex cursor-pointer gap-2 rounded-2xl border p-3 text-sm ${cls === "mainstream" ? "border-granite-deep bg-granite/10" : "border-line"}`}>
          <input type="radio" name="classification" value="mainstream" checked={cls === "mainstream"} onChange={() => setCls("mainstream")} className="sr-only" />
          <SponsorCrestIcon size={22} className="text-granite-deep" />
          <span><strong>Mainstream business</strong><br /><span className="text-xs text-ink-soft">Registered company or CC</span></span>
        </label>
      </div>
      {cls === "mainstream" && (
        <label className="block"><span className="label">Monthly community sponsorships you commit to (2-5)</span>
          <input name="sponsorQuota" type="number" min={2} max={5} defaultValue={2} className="field" />
        </label>
      )}
    </fieldset>
  );
}
