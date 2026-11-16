"use client";

import { useTransition } from "react";
import { markNotificationsRead } from "@/app/actions";

export function MarkReadButton() {
  const [pending, start] = useTransition();
  return (
    <button className="text-xs font-semibold text-fynbos-deep underline" disabled={pending} onClick={() => start(async () => { await markNotificationsRead(); })}>
      Mark all read
    </button>
  );
}
