"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePrefs } from "@/components/prefs/PrefsProvider";

/** Re-fetches server data periodically so power badges stay current. Paused in Low Data Mode, offline, or in background tabs. */
export function LiveRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  const { prefs, online } = usePrefs();
  useEffect(() => {
    if (prefs.lowData || !online) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(t);
  }, [router, prefs.lowData, online, seconds]);
  return null;
}
