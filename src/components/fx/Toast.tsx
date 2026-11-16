"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BellIcon, CheckIcon, CloseIcon, MegaphoneIcon, SparkIcon } from "@/components/icons/MuntuIcons";

/** Sliding, colour-coded toast notifications (#47). */
export type ToastKind = "success" | "error" | "info" | "gig" | "celebrate";
interface Toast { id: number; kind: ToastKind; title: string; body?: string }

const KIND: Record<ToastKind, { bg: string; Icon: typeof CheckIcon }> = {
  success: { bg: "linear-gradient(135deg,#1f9d8f,#5a6236)", Icon: CheckIcon },
  error: { bg: "linear-gradient(135deg,#e07a5f,#b8335f)", Icon: CloseIcon },
  info: { bg: "linear-gradient(135deg,#5b44c8,#2fb2c4)", Icon: BellIcon },
  gig: { bg: "linear-gradient(135deg,#5236c0,#e0628f)", Icon: MegaphoneIcon },
  celebrate: { bg: "linear-gradient(135deg,#e9b949,#e07a5f)", Icon: SparkIcon },
};

const ToastCtx = createContext<(t: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = nextId++;
    setToasts((cur) => [...cur.slice(-3), { ...t, id }]);
    setTimeout(() => dismiss(id), t.kind === "error" ? 6500 : 4500);
  }, [dismiss]);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-24 z-[60] flex flex-col items-end gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:w-96">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const k = KIND[t.kind];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 80, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 80, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                role={t.kind === "error" ? "alert" : "status"}
                className="pointer-events-auto flex w-full items-start gap-3 rounded-2xl p-3.5 text-white shadow-xl"
                style={{ background: k.bg }}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/20"><k.Icon size={18} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{t.title}</p>
                  {t.body && <p className="mt-0.5 text-sm text-white/90">{t.body}</p>}
                </div>
                <button type="button" onClick={() => dismiss(t.id)} className="rounded-full p-1 hover:bg-white/20">
                  <CloseIcon size={16} title="Dismiss" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
