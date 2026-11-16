"use client";

import { useTransition } from "react";
import { moderateBadge } from "@/app/actions";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";

export function BadgeReviewButtons({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <div className="flex gap-2">
      <button className="btn btn-primary !min-h-8 !py-1 text-xs" disabled={pending} onClick={(e) => {
        const el = e.currentTarget;
        start(async () => { await moderateBadge(id, "approved"); burst(el, { count: 22 }); toast({ kind: "success", title: "Badge approved" }); });
      }}>Approve</button>
      <button className="btn btn-ghost !min-h-8 !py-1 text-xs" disabled={pending} onClick={() => start(async () => { await moderateBadge(id, "rejected"); toast({ kind: "info", title: "Badge rejected" }); })}>Reject</button>
    </div>
  );
}
