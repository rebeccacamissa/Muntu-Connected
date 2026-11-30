"use client";

import { useState } from "react";
import type { Business } from "@/lib/types";
import { AREAS } from "@/lib/transport";
import { ArrowRightIcon, WhatsAppLinkIcon } from "@/components/icons/MuntuIcons";
import { Dialog } from "@/components/ui/Dialog";
import { waLink } from "./Badges";
import { useT } from "@/components/prefs/PrefsProvider";

export function BookingBuilder({ business }: { business: Pick<Business, "id" | "name" | "whatsapp" | "power" | "services" | "area"> }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [service, setService] = useState(business.services[0]?.name ?? "");
  const [area, setArea] = useState(business.area);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [checkedPower, setCheckedPower] = useState(false);

  function buildMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const powerNote = checkedPower ? "I have checked the local load-shedding schedule." : "Please let me know if load-shedding affects this booking.";
    setMessage([
      `Hi ${business.name}, I found you on Muntu Connect.`,
      `Service: ${service || "Please share your service options"}`,
      `Preferred date/time: ${date || "Flexible"}${time ? `, ${time}` : ""}`,
      `Area: ${AREAS.find((item) => item.id === area)?.name ?? area}`,
      `Provider power status: ${business.power}. ${powerNote}`,
    ].join("\n"));
  }

  return (
    <>
      <button type="button" className="btn btn-accent" onClick={() => { setMessage(""); setOpen(true); }}>
        <WhatsAppLinkIcon size={18} /> {t("action.booking")}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Message ${business.name}`}>
        {message ? (
          <div className="space-y-4">
            <label><span className="label">Your message</span><textarea className="field" rows={6} readOnly value={message} /></label>
            <a className="btn btn-accent w-full" href={waLink(business.whatsapp, message)} target="_blank" rel="noopener noreferrer">
              <WhatsAppLinkIcon size={18} /> Continue to WhatsApp <ArrowRightIcon size={16} />
            </a>
            <button type="button" className="btn btn-ghost w-full" onClick={() => setMessage("")}>Edit booking details</button>
          </div>
        ) : (
          <form className="grid gap-3" onSubmit={buildMessage}>
            <label><span className="label">Service</span>
              <select className="field" value={service} onChange={(event) => setService(event.target.value)}>
                <option value="">Ask for options</option>
                {business.services.map((item) => <option key={item.name} value={item.name}>{item.name} (from R{item.priceFrom.toLocaleString("en-ZA")})</option>)}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className="label">Preferred date</span><input type="date" className="field" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></label>
              <label><span className="label">Preferred time</span><input type="time" className="field" value={time} onChange={(event) => setTime(event.target.value)} /></label>
            </div>
            <label><span className="label">Your area</span>
              <select className="field" value={area} onChange={(event) => setArea(event.target.value)}>
                {AREAS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="flex items-start gap-2 text-sm text-ink-soft">
              <input type="checkbox" checked={checkedPower} onChange={(event) => setCheckedPower(event.target.checked)} className="mt-1 accent-teal" />
              I checked the local load-shedding schedule
            </label>
            <p className="text-xs text-ink-soft">Provider power status is community reported. Confirm availability directly before travelling.</p>
            <button className="btn btn-accent" type="submit"><WhatsAppLinkIcon size={18} /> Build WhatsApp message</button>
          </form>
        )}
      </Dialog>
    </>
  );
}