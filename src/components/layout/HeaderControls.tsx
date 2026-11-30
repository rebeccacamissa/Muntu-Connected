"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefs, useT } from "@/components/prefs/PrefsProvider";
import { LANGUAGES } from "@/lib/i18n";
import { AccessibilityIcon, CheckIcon, GlobeIcon, LowDataIcon, OfflineIcon } from "@/components/icons/MuntuIcons";

/** Small popover anchored under a trigger; closes on outside click / Escape. */
function Popover({ trigger, children, label, width = "w-60" }: { trigger: (open: boolean) => ReactNode; children: (close: () => void) => ReactNode; label: string; width?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)} className="chip !border-sandstone/50 !bg-raised/70">
        {trigger(open)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 460, damping: 30 }}
            className={`card absolute right-0 z-50 mt-3 origin-top-right overflow-hidden p-2 ${width}`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------- Language switcher pill */
export function LanguageSwitcher() {
  const { prefs, set } = usePrefs();
  const t = useT();
  return (
    <Popover
      label={t("lang.label")}
      width="w-64"
      trigger={(open) => (
        <>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 18 }} className="text-fynbos-deep"><GlobeIcon size={18} /></motion.span>
          <span className="text-xs font-extrabold uppercase tracking-wide">{prefs.lang}</span>
        </>
      )}
    >
      {(close) => (
        <>
          <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-ink-soft">{t("lang.label")}</p>
          <ul className="max-h-80 overflow-y-auto">
            {LANGUAGES.map((l, i) => {
              const on = prefs.lang === l.code;
              return (
                <motion.li key={l.code} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.025 }}>
                  <button type="button" role="menuitemradio" aria-checked={on} lang={l.code} onClick={() => { set({ lang: l.code }); close(); }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${on ? "bg-protea/15 font-bold text-protea-deep" : "hover:bg-sandstone/15"}`}>
                    <span>{l.native}{l.native !== l.name && <span className="ml-1.5 text-xs font-normal text-ink-soft">{l.name}</span>}</span>
                    {on && <CheckIcon size={16} />}
                  </button>
                </motion.li>
              );
            })}
          </ul>
          <p className="px-3 pb-2 pt-1 text-[10px] leading-snug text-ink-soft">Translations cover menus and headings, and are awaiting native-speaker review.</p>
        </>
      )}
    </Popover>
  );
}

function SuiteToggle({ on, label, hint, onClick }: { on: boolean; label: string; hint?: string; onClick: () => void }) {
  return (
    <button type="button" role="menuitemcheckbox" aria-checked={on} onClick={onClick} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-sandstone/15">
      <span>{label}{hint && <span className="block text-[11px] font-normal text-ink-soft">{hint}</span>}</span>
      <span aria-hidden className="switch" data-on={on} />
    </button>
  );
}

/* ------------------------------------------------- Accessibility Suite */
export function AccessibilitySuite() {
  const { prefs, set, dark } = usePrefs();
  const t = useT();
  return (
    <Popover label={t("a11y.title")} width="w-72" trigger={() => <AccessibilityIcon size={18} className="text-granite-deep" />}>
      {() => (
        <>
          <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-ink-soft">{t("a11y.title")}</p>
          <SuiteToggle on={prefs.highContrast} label="High contrast" hint="Black on white, strongest outlines" onClick={() => set({ highContrast: !prefs.highContrast })} />
          <SuiteToggle on={prefs.largeText} label="Larger text" onClick={() => set({ largeText: !prefs.largeText })} />
          <SuiteToggle on={dark} label="Dark mode" hint="Night Market theme" onClick={() => set({ theme: dark ? "light" : "dark" })} />
          <SuiteToggle on={prefs.reduceMotion} label="Reduce motion" hint="Stops animation, keeps visuals" onClick={() => set({ reduceMotion: !prefs.reduceMotion })} />
        </>
      )}
    </Popover>
  );
}

/* ------------------------------------------------- Low Data master toggle */
export function LowDataToggle() {
  const { prefs, set, online } = usePrefs();
  const t = useT();
  return (
    <div className="flex items-center gap-2">
      <AnimatePresence>
        {!online && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="badge text-coral-deep" role="status">
            <OfflineIcon size={14} color="currentColor" /> Offline
          </motion.span>
        )}
      </AnimatePresence>
      <button
        type="button"
        role="switch"
        aria-checked={prefs.lowData}
        onClick={() => set({ lowData: !prefs.lowData })}
        className="chip !gap-2 !border-sandstone/50 !bg-raised/70"
        title="Low Data Mode: strips animation, blur and images; keeps directory text saved on this device"
      >
        <LowDataIcon size={16} className="text-fynbos-deep" />
        <span className="hidden xl:inline">{t("action.lowData")}</span>
        <span className="sr-only xl:hidden">{t("action.lowData")}</span>
        <span aria-hidden className="switch" data-on={prefs.lowData} />
      </button>
      {prefs.lowData && <span className="hidden text-[10px] font-semibold text-fynbos-deep 2xl:inline" role="status">Visual downloads paused</span>}
    </div>
  );
}
