import type { ComponentType } from "react";
import {
  BackupPowerIcon, CraftCulinaryIcon, GlowStyleIcon, GridActiveIcon, OfflineIcon,
  SolopreneurIcon, SoundVibeIcon, SponsorCrestIcon, TradesHustleIcon, WhatsAppLinkIcon, type IconProps,
  GoldenArrowIcon, MinibusTaxiIcon, MyCiTiIcon, RideHailIcon, TrainIcon,
} from "@/components/icons/MuntuIcons";
import type { Classification, DivisionId, PowerStatus, BadgeStatus } from "@/lib/types";
import type { TransitMode } from "@/lib/transport";
import { T } from "@/components/prefs/PrefsProvider";
export { ComplianceMeter } from "./ComplianceMeter";

export const MODE_ICONS: Record<TransitMode, ComponentType<IconProps>> = {
  myciti: MyCiTiIcon,
  goldenArrow: GoldenArrowIcon,
  train: TrainIcon,
  taxi: MinibusTaxiIcon,
  uber: RideHailIcon,
};

export const MODE_COLORS: Record<TransitMode, string> = {
  myciti: "#526a58",
  goldenArrow: "#d19a36",
  train: "#25415c",
  taxi: "#c45a2a",
  uber: "#2b2a26",
};

export const DIVISION_ICONS: Record<DivisionId, ComponentType<IconProps>> = {
  glow: GlowStyleIcon,
  sound: SoundVibeIcon,
  craft: CraftCulinaryIcon,
  trades: TradesHustleIcon,
};

/** Each power state has a living micro-animation (#29): pulse, charging, heartbeat. */
export const POWER_META: Record<PowerStatus, { label: string; Icon: ComponentType<IconProps>; cls: string; anim: string; bg: string }> = {
  grid: { label: "Grid Active", Icon: GridActiveIcon, cls: "text-teal-deep", anim: "power-grid", bg: "#526a58" },
  backup: { label: "Backup Power On", Icon: BackupPowerIcon, cls: "text-gold-deep", anim: "power-backup", bg: "#d19a36" },
  offline: { label: "Offline", Icon: OfflineIcon, cls: "text-coral-deep", anim: "power-offline", bg: "#c45a2a" },
};

function ago(ts: number) {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60_000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}

export function PowerBadge({ status, updatedAt, large }: { status: PowerStatus; updatedAt?: number; large?: boolean }) {
  const m = POWER_META[status];
  const labelKey = status === "grid" ? "power.grid" : status === "backup" ? "power.backup" : "power.offline";
  return (
    <span className={`badge ${m.cls} ${m.anim} ${large ? "!px-3 !py-1 !text-sm" : ""}`} title={updatedAt ? `Updated ${ago(updatedAt)}` : undefined}>
      <m.Icon size={large ? 18 : 15} color="currentColor" />
      <T k={labelKey} />
      {updatedAt && large && <span className="font-medium opacity-75" suppressHydrationWarning>· {ago(updatedAt)}</span>}
    </span>
  );
}

export function ClassificationBadge({ classification, status }: { classification: Classification; status: BadgeStatus }) {
  const pending = status !== "approved";
  if (classification === "informal") {
    return (
      <span className="badge text-coral-deep" title="Informal solopreneur: a one-person or family hustle">
        <SolopreneurIcon size={15} /> Solopreneur{pending && <span className="font-medium opacity-75">(review)</span>}
      </span>
    );
  }
  return (
    <span className="badge text-indigo-deep" title="Registered mainstream business with community sponsorship commitments">
      <SponsorCrestIcon size={15} /> Mainstream{pending && <span className="font-medium opacity-75">(review)</span>}
    </span>
  );
}

export function waLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** WhatsApp button; the label slides open on hover (#32). */
export function WhatsAppButton({ number, text, label = "WhatsApp", className = "" }: { number: string; text: string; label?: string; className?: string }) {
  return (
    <a href={waLink(number, text)} target="_blank" rel="noopener noreferrer" className={`btn group/wa ${className}`} style={{ background: "linear-gradient(135deg,#25a35a,#1f9d8f)", color: "#fff", boxShadow: "0 6px 16px -8px #25a35a" }}>
      <WhatsAppLinkIcon size={18} className="transition-transform duration-300 group-hover/wa:-rotate-12 group-hover/wa:scale-125" />
      <span className="transition-[letter-spacing] duration-300 group-hover/wa:tracking-wide">{label}</span>
    </a>
  );
}
