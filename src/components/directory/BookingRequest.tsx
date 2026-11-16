"use client";

import { useTransition } from "react";
import { requestBooking } from "@/app/actions";
import type { ServiceItem } from "@/lib/types";
import { useToast } from "@/components/fx/Toast";
import { burst } from "@/components/fx/confetti";

export function BookingRequest({ businessId, services }: { businessId: string; services: ServiceItem[] }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  if (services.length === 0) return null;
  return (
    <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto]" action={(fd) => start(async () => {
      const r = await requestBooking(businessId, String(fd.get("service")), String(fd.get("date")));
      if (r.ok) {
        const btn = document.getElementById(`book-${businessId}`);
        if (btn) burst(btn, { count: 26 });
        toast({ kind: "celebrate", title: "Booking requested", body: r.message });
      } else toast({ kind: "error", title: r.error });
    })}>
      <label><span className="sr-only">Service</span>
        <select name="service" className="field">{services.map((s) => <option key={s.name}>{s.name}</option>)}</select>
      </label>
      <label><span className="sr-only">Date</span><input name="date" type="date" required className="field" min={new Date().toISOString().slice(0, 10)} /></label>
      <button id={`book-${businessId}`} className="btn btn-div" disabled={pending}>{pending ? "Requesting..." : "Request booking"}</button>
    </form>
  );
}
