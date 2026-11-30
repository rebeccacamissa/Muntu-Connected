"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { EXTRA_STRINGS, STRINGS, isLang, type Lang, type StringKey } from "@/lib/i18n";

/**
 * Client display preferences, persisted in localStorage and mirrored onto
 * <html data-*> attributes (CSS reacts to those; see globals.css).
 * The inline boot script in layout.tsx applies them before first paint.
 */
export type Theme = "system" | "light" | "dark";
interface Prefs {
  lowData: boolean;
  highContrast: boolean;
  largeText: boolean;
  theme: Theme;
  reduceMotion: boolean;
  lang: Lang;
}
const DEFAULTS: Prefs = { lowData: false, highContrast: false, largeText: false, theme: "system", reduceMotion: false, lang: "en" };
const KEY = "mc-prefs";

interface Ctx {
  prefs: Prefs;
  set: (p: Partial<Prefs>) => void;
  online: boolean;
  /** True when animation should be skipped (Low Data Mode, the Reduce motion setting, or OS reduced-motion). */
  motionOff: boolean;
  /** Resolved theme after applying "system". */
  dark: boolean;
}
const PrefsCtx = createContext<Ctx>({ prefs: DEFAULTS, set: () => {}, online: true, motionOff: false, dark: false });

export const usePrefs = () => useContext(PrefsCtx);

export const PREFS_BOOT_SCRIPT = `try{var p=JSON.parse(localStorage.getItem("${KEY}")||"{}");var h=document.documentElement;if(p.lowData||(navigator.connection&&navigator.connection.saveData))h.dataset.lowData="true";if(p.highContrast)h.dataset.contrast="high";if(p.largeText)h.dataset.text="large";if(p.reduceMotion)h.dataset.motion="reduce";if(p.lang)h.lang=p.lang==="en"?"en-ZA":p.lang;var t=p.theme||"system";if(t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))h.dataset.theme="dark";}catch(e){}`;

function resolveDark(theme: Theme) {
  return theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

function apply(p: Prefs) {
  const h = document.documentElement;
  if (p.lowData) h.dataset.lowData = "true"; else delete h.dataset.lowData;
  if (p.highContrast) h.dataset.contrast = "high"; else delete h.dataset.contrast;
  if (p.largeText) h.dataset.text = "large"; else delete h.dataset.text;
  if (p.reduceMotion) h.dataset.motion = "reduce"; else delete h.dataset.motion;
  h.lang = p.lang === "en" ? "en-ZA" : p.lang;
  if (resolveDark(p.theme)) h.dataset.theme = "dark"; else delete h.dataset.theme;
  navigator.serviceWorker?.controller?.postMessage({ type: "low-data", value: p.lowData });
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [online, setOnline] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let stored: Partial<Prefs> = {};
    try {
      stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch {}
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const initial = { ...DEFAULTS, ...stored, lowData: stored.lowData ?? Boolean(saveData), lang: isLang(stored.lang) ? stored.lang : "en" };
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cs = window.matchMedia("(prefers-color-scheme: dark)");
    // Syncing from external stores (localStorage, media queries) on mount.
    /* eslint-disable react-hooks/set-state-in-effect */
    setPrefs(initial);
    setOnline(navigator.onLine);
    setReduced(rm.matches);
    setDark(resolveDark(initial.theme));
    /* eslint-enable react-hooks/set-state-in-effect */
    apply(initial);

    const on = () => setOnline(true);
    const off = () => setOnline(false);
    const onRm = () => setReduced(rm.matches);
    const onCs = () => setPrefs((p) => { apply(p); setDark(resolveDark(p.theme)); return p; });
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    rm.addEventListener("change", onRm);
    cs.addEventListener("change", onCs);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").then(() => apply(initial)).catch(() => {});
    }
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      rm.removeEventListener("change", onRm);
      cs.removeEventListener("change", onCs);
    };
  }, []);

  const set = useCallback((patch: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(KEY, JSON.stringify(next));
      apply(next);
      setDark(resolveDark(next.theme));
      return next;
    });
  }, []);

  const motionOff = prefs.lowData || prefs.reduceMotion || reduced;

  return (
    <PrefsCtx.Provider value={{ prefs, set, online, motionOff, dark }}>
      <MotionConfig reducedMotion={motionOff ? "always" : "never"}>{children}</MotionConfig>
    </PrefsCtx.Provider>
  );
}

/** Translate an interface string into the chosen language (falls back to English). */
export function useT() {
  const { prefs } = usePrefs();
  return (k: StringKey) => EXTRA_STRINGS[prefs.lang]?.[k as keyof typeof EXTRA_STRINGS.en] ?? STRINGS[prefs.lang]?.[k as keyof typeof STRINGS.en] ?? EXTRA_STRINGS.en[k as keyof typeof EXTRA_STRINGS.en] ?? STRINGS.en[k as keyof typeof STRINGS.en];
}

/** Server-component friendly translated text. */
export function T({ k }: { k: StringKey }) {
  const t = useT();
  return <>{t(k)}</>;
}
