/**
 * Muntu Connected icon library — handcrafted inline SVGs (no emoji, no icon font).
 *
 * Every icon accepts: className, size, color, title.
 * - Without `title` the icon is decorative (aria-hidden="true").
 * - With `title` it becomes role="img" with an accessible <title>.
 * Default colour is `currentColor`, so icons inherit text colour (and therefore
 * follow High-Contrast mode automatically). Pass `color` to pin a theme colour.
 */
import type { ReactNode, SVGProps } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "color"> & {
  size?: number | string;
  color?: string;
  title?: string;
};

function Icon({
  size = 20,
  color = "currentColor",
  title,
  className,
  children,
  viewBox = "0 0 24 24",
  ...rest
}: IconProps & { children: ReactNode }) {
  const a11y = title
    ? { role: "img" as const, "aria-label": title }
    : { "aria-hidden": true as const, focusable: false as const };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["shrink-0", className].filter(Boolean).join(" ")}
      style={{ color }}
      {...a11y}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/* Shared organic pebble outline used as an enclosure. */
const PEBBLE = "M12 2.6c4.4-.1 8.3 2.6 9 6.6.8 4.4-1.6 9.6-6.2 11.6-4.3 1.9-9.6.2-11.5-3.9C1.4 12.6 2.5 7 6.2 4.4 7.9 3.2 9.9 2.6 12 2.6Z";

/* ---------------------------------------------------------------- Power */

export function GridActiveIcon({ color = "#59613d", ...p }: IconProps) {
  return (
    <Icon color={color} {...p}>
      <path d={PEBBLE} fill={color} fillOpacity={0.14} />
      <path d="M13.2 5.8 8.4 12.6h3.4l-1 5.6 4.8-6.9h-3.4l1-5.5Z" fill={color} stroke="none" />
    </Icon>
  );
}

export function BackupPowerIcon({ color = "#C8B08B", ...p }: IconProps) {
  return (
    <Icon color={color} {...p}>
      <rect x="2.8" y="7" width="16.4" height="10" rx="3.2" />
      <path d="M19.2 10.4h1.2a.8.8 0 0 1 .8.8v1.6a.8.8 0 0 1-.8.8h-1.2" />
      {/* inner sunburst */}
      <circle cx="11" cy="12" r="1.7" fill={color} stroke="none" />
      <path d="M11 8.9v.9M11 14.2v.9M7.9 12h.9M13.2 12h.9M8.8 9.8l.6.6M12.6 13.6l.6.6M8.8 14.2l.6-.6M12.6 10.4l.6-.6" strokeWidth={1.2} />
    </Icon>
  );
}

export function OfflineIcon({ color = "#B37478", ...p }: IconProps) {
  return (
    <Icon color={color} {...p}>
      <circle cx="12" cy="12" r="8.6" fill={color} fillOpacity={0.14} />
      <path d="M3.8 12h3.6l1.6-3 2.2 6.2 1.8-4.4 1.2 1.2h6" />
      <path d="M6.5 17.5 17.5 6.5" strokeWidth={1.8} />
    </Icon>
  );
}

/* ------------------------------------------------- Classification badges */

/** Informal Solopreneur: hand-carved pot with a rising sun. */
export function SolopreneurIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="6" r="2.2" />
      <path d="M12 1.8v.7M8.2 3.3l.5.5M15.8 3.3l-.5.5M6.8 6h.8M16.4 6h.8" strokeWidth={1.2} />
      <path d="M8.2 10h7.6M9 10c-3 1.6-4 4.6-2.6 7.4 1 2 3 3 5.6 3s4.6-1 5.6-3c1.4-2.8.4-5.8-2.6-7.4" />
      <path d="M7.4 14.6c1.6.9 7.6.9 9.2 0M8 17.4l1.2-1 1.4 1 1.4-1 1.4 1 1.4-1 1.2 1" strokeWidth={1.2} />
    </Icon>
  );
}

/** Mainstream Compliant Sponsor: geometric crest with linked hands. */
export function SponsorCrestIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 2.4 19.6 5v6.4c0 4.6-3.2 8.2-7.6 10.2-4.4-2-7.6-5.6-7.6-10.2V5L12 2.4Z" />
      <path d="M7.6 12.2 10 10l2 1.6 2-1.6 2.4 2.2" />
      <path d="M9 13.4l1.8 1.6c.7.6 1.7.6 2.4 0l1.8-1.6" />
      <path d="M12 5.4v2.2" strokeWidth={1.2} />
    </Icon>
  );
}

/* --------------------------------------------------------------- Divisions */

export function GlowStyleIcon(p: IconProps) {
  return (
    <Icon {...p}>
      {/* hand mirror with a protea-petal silhouette */}
      <ellipse cx="10" cy="9" rx="6" ry="6.4" />
      <path d="M13.8 13.8 20 20.4" strokeWidth={2.2} />
      <path d="M10 13.2c-1.8-1-2.6-2.6-2.2-4.6.8.8 1.6 1.2 2.2 1.2.6 0 1.4-.4 2.2-1.2.4 2-.4 3.6-2.2 4.6Z" />
      <path d="M10 9.8c-.8-1.2-.8-2.6 0-4 .8 1.4.8 2.8 0 4Z" />
    </Icon>
  );
}

export function SoundVibeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      {/* djembe drum with a waveform rising from the skin */}
      <ellipse cx="12" cy="11" rx="5.6" ry="1.8" />
      <path d="M6.4 11c0 2.4 2.4 3.6 3.4 5.2.6 1-.2 2.2-.2 3.8h4.8c0-1.6-.8-2.8-.2-3.8 1-1.6 3.4-2.8 3.4-5.2" />
      <path d="M8.6 12.6 12 16l3.4-3.4" strokeWidth={1.1} />
      <path d="M4 5.6h1.6l1-2 1.4 4 1.2-2.4 1 1.2h1.6M14.2 6.4h1.4l1-1.8 1.2 3 1-1.6h1.2" strokeWidth={1.3} />
    </Icon>
  );
}

export function CraftCulinaryIcon(p: IconProps) {
  return (
    <Icon {...p}>
      {/* three-legged potjie pot with woven rim and steam */}
      <path d="M4.4 11h15.2" />
      <path d="M5.6 11c-.2 4.6 2.4 7.4 6.4 7.4s6.6-2.8 6.4-7.4" />
      <path d="M8 18l-.8 2.4M16 18l.8 2.4M12 18.4v2" />
      <path d="M7 13.6l1.4-1 1.4 1 1.4-1 1.4 1 1.4-1 1.4 1 1.4-1" strokeWidth={1.1} />
      <path d="M9.4 8.4c-.8-1 .8-1.8 0-3M12 8.4c-.8-1 .8-1.8 0-3M14.6 8.4c-.8-1 .8-1.8 0-3" strokeWidth={1.3} />
    </Icon>
  );
}

export function TradesHustleIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3 3h4M3 3v4M21 3h-4M21 3v4M3 21h4M3 21v-4M21 21h-4M21 21v-4" strokeWidth={1.2} />
      <path d="M15.6 6.2a3.4 3.4 0 0 0-4.4 4.4l-4.6 4.6a1.4 1.4 0 0 0 2 2l4.6-4.6a3.4 3.4 0 0 0 4.4-4.4l-2 2-1.8-.4-.4-1.8 2.2-1.8Z" />
    </Icon>
  );
}

/* --------------------------------------------------------- Action/utility */

export function WhatsAppLinkIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3.4c4.8 0 8.6 3.4 8.6 7.8S16.8 19 12 19c-1.2 0-2.4-.2-3.4-.6L4 20.2l1.4-3.6c-1.2-1.4-2-3.2-2-5.4 0-4.4 3.8-7.8 8.6-7.8Z" />
      <circle cx="8.4" cy="11.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.6" cy="11.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
      <path d="M8.4 11.4 12 8.6l3.6 2.8" strokeWidth={1.1} />
    </Icon>
  );
}

export function GlobeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 3.2c-2.6 2.4-3.8 5.4-3.6 8.8.2 3.4 1.4 6.2 3.6 8.8M12 3.2c2.6 2.4 3.8 5.4 3.6 8.8-.2 3.4-1.4 6.2-3.6 8.8" />
      <path d="M3.8 9c2.6.8 5.4 1.2 8.2 1s5.6-.6 8.2-1.4M3.8 15.2c2.6-.6 5.4-.8 8.2-.6 2.8.2 5.6.6 8.2 1.2" strokeWidth={1.2} />
    </Icon>
  );
}

export function AccessibilityIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5" />
      <circle cx="12" cy="6.8" r="1.5" fill="currentColor" stroke="none" />
      <path d="M6.6 9.4c3.6 1 7.2 1 10.8 0M12 10.4v4.2M12 14.6l-2.6 4.4M12 14.6l2.6 4.4" strokeWidth={1.8} />
    </Icon>
  );
}

export function LowDataIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 18.6h2.4v-3H4zM9 18.6h2.4v-6H9z" fill="currentColor" stroke="none" />
      <path d="M14 18.6h2.4V9.4H14zM19 18.6h2.4V5.4H19z" />
    </Icon>
  );
}

export function SunIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5" />
    </Icon>
  );
}

export function MoonIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M19.6 14.6A8 8 0 0 1 9.4 4.4a8 8 0 1 0 10.2 10.2Z" />
      <path d="M16.4 4.2v2.4M15.2 5.4h2.4M19.6 8.6v1.6M18.8 9.4h1.6" strokeWidth={1.2} />
    </Icon>
  );
}

export function HomeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3.6 11.2 12 4l8.4 7.2" />
      <path d="M5.8 9.6V20h12.4V9.6M10 20v-5.4h4V20" />
    </Icon>
  );
}

export function GridViewIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3.6" y="3.6" width="7" height="7" rx="2" /><rect x="13.4" y="3.6" width="7" height="7" rx="2" />
      <rect x="3.6" y="13.4" width="7" height="7" rx="2" /><rect x="13.4" y="13.4" width="7" height="7" rx="2" />
    </Icon>
  );
}

export function MapIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3.4 6.4 9 4l6 2.4L20.6 4v13.6L15 20l-6-2.4-5.6 2.4V6.4Z" />
      <path d="M9 4v13.6M15 6.4V20" />
    </Icon>
  );
}

export function SwipeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="6.4" y="3.4" width="11.2" height="15" rx="2.6" transform="rotate(-8 12 11)" />
      <path d="M4 20.4h5M15 20.4h5M17.6 18.4l2.4 2-2.4 2" strokeWidth={1.3} />
    </Icon>
  );
}

export function ChevronIcon({ dir = "right", ...p }: IconProps & { dir?: "left" | "right" | "down" }) {
  const d = dir === "left" ? "M14.6 5.6 8.2 12l6.4 6.4" : dir === "down" ? "M5.6 9.4 12 15.8l6.4-6.4" : "M9.4 5.6 15.8 12l-6.4 6.4";
  return (
    <Icon {...p}>
      <path d={d} strokeWidth={1.9} />
    </Icon>
  );
}

export function HeartIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...p}>
      <path d="M12 19.6s-7.6-4.4-7.6-10A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.6 2.4c0 5.6-7.6 10-7.6 10Z" fill={filled ? "currentColor" : "none"} />
    </Icon>
  );
}

export function BellIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M6.4 16.6V11a5.6 5.6 0 0 1 11.2 0v5.6l1.6 1.8H4.8l1.6-1.8Z" />
      <path d="M10.2 20.4a2 2 0 0 0 3.6 0" />
    </Icon>
  );
}

export function MegaphoneIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3.6 10v4a1.4 1.4 0 0 0 1.4 1.4h2.2L15.4 20V4L7.2 8.6H5A1.4 1.4 0 0 0 3.6 10Z" />
      <path d="M7.4 15.4 8.8 20.4M18.4 9.4a3.6 3.6 0 0 1 0 5.2" />
    </Icon>
  );
}

export function ClockIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.4V12l3 2" />
    </Icon>
  );
}

export function CalculatorIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="4.6" y="2.6" width="14.8" height="18.8" rx="3" />
      <path d="M8 6.6h8v3H8zM8.4 13.2h.01M12 13.2h.01M15.6 13.2h.01M8.4 17h.01M12 17h.01M15.6 17h.01" strokeWidth={2} />
    </Icon>
  );
}

export function SparkIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" />
      <path d="M18.6 16.4c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.2-.2-1.4-.8-2-2.2-2.2 1.4-.2 2-.8 2.2-2.2Z" strokeWidth={1.2} />
    </Icon>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4.6 12.6 9.4 17.2 19.4 7" strokeWidth={2} />
    </Icon>
  );
}

export function CloseIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M6 6l12 12M18 6 6 18" strokeWidth={1.8} />
    </Icon>
  );
}

export function SearchIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="10.6" cy="10.6" r="6.4" />
      <path d="m15.4 15.4 5 5" strokeWidth={1.9} />
    </Icon>
  );
}

export function MapPinIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 21.2s-6.6-6-6.6-11.2a6.6 6.6 0 0 1 13.2 0c0 5.2-6.6 11.2-6.6 11.2Z" />
      <circle cx="12" cy="10" r="2.4" />
    </Icon>
  );
}

export function MenuIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 7h16M4 12h11M4 17h16" strokeWidth={1.8} />
    </Icon>
  );
}

export function ShieldCheckIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 2.6 19.4 5.4v6c0 4.6-3 8.2-7.4 10-4.4-1.8-7.4-5.4-7.4-10v-6L12 2.6Z" />
      <path d="m8.6 12 2.4 2.4 4.6-4.8" strokeWidth={1.8} />
    </Icon>
  );
}

export function UsersIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.4c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" />
      <path d="M15.6 5a3 3 0 0 1 0 6M17.4 14.2c2 .6 3.2 2.4 3.6 5.2" />
    </Icon>
  );
}

export function StorefrontIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3.4 9.2 5 4h14l1.6 5.2c0 1.6-1.2 2.6-2.8 2.6s-2.8-1-2.8-2.6c0 1.6-1.2 2.6-2.8 2.6S9.4 10.8 9.4 9.2c0 1.6-1.2 2.6-2.8 2.6S3.4 10.8 3.4 9.2Z" />
      <path d="M5 11.6V20h14v-8.4M10 20v-4.6h4V20" />
    </Icon>
  );
}

export function PackageIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 2.8 20 7v10l-8 4.2L4 17V7l8-4.2Z" />
      <path d="M4 7l8 4.2L20 7M12 11.2v10M8 4.9l8 4.2" />
    </Icon>
  );
}

export function ArrowRightIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 12h15M14 7l5 5-5 5" strokeWidth={1.8} />
    </Icon>
  );
}

export function ShareIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" />
    </Icon>
  );
}

export function MailIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </Icon>
  );
}

export function LogoMark(p: IconProps) {
  // A protea head over a sun arc, geometric and handcrafted.
  return (
    <Icon {...p}>
      <path d="M3 18.4h18" />
      <path d="M5.6 18.4a6.4 6.4 0 0 1 12.8 0" strokeWidth={1.2} />
      <path d="M12 16c-3-1.2-4.6-3.8-4.4-7.4 1.6 1.2 3 1.8 4.4 1.8s2.8-.6 4.4-1.8c.2 3.6-1.4 6.2-4.4 7.4Z" fill="currentColor" fillOpacity={0.15} />
      <path d="M12 10.4c-1.2-1.8-1.2-3.8 0-6 1.2 2.2 1.2 4.2 0 6ZM9.6 10c-1.6-1-2.2-2.6-2-4.6 1.4.6 2.2 1.8 2.4 3.4M14.4 10c1.6-1 2.2-2.6 2-4.6-1.4.6-2.2 1.8-2.4 3.4" />
    </Icon>
  );
}

/* ------------------------------------------------------- Transport modes */

/** MyCiTi: articulated BRT bus on a dedicated lane. */
export function MyCiTiIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="2.4" y="6" width="19.2" height="10" rx="2.4" />
      <path d="M11.4 6v10M2.4 11h19.2" />
      <circle cx="6.4" cy="17.6" r="1.4" />
      <circle cx="17.6" cy="17.6" r="1.4" />
      <path d="M2 21h20" strokeDasharray="2 2" strokeWidth={1.2} />
    </Icon>
  );
}

/** Golden Arrow: classic rigid bus with an arrow livery stripe. */
export function GoldenArrowIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 4.6h16a1.4 1.4 0 0 1 1.4 1.4v10.4H2.6V6A1.4 1.4 0 0 1 4 4.6Z" />
      <path d="M2.6 10h18.8" />
      <path d="M5 13.2h8.6l-1.4-1.4M13.6 13.2l-1.4 1.4" strokeWidth={1.3} />
      <circle cx="6.6" cy="18" r="1.5" />
      <circle cx="17.4" cy="18" r="1.5" />
    </Icon>
  );
}

/** Metrorail commuter train. */
export function TrainIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="5.4" y="2.6" width="13.2" height="14" rx="3.4" />
      <path d="M5.4 9.4h13.2M12 2.6v6.8" />
      <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none" />
      <path d="M8.4 16.6 6 21.4M15.6 16.6l2.4 4.8M7.2 19.2h9.6" />
    </Icon>
  );
}

/** Minibus taxi (Quantum-style van). */
export function MinibusTaxiIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M2.6 16.2V8.4c0-1.2 1-2.2 2.2-2.2h10.6c1 0 1.8.4 2.4 1.2l3 4v4.8H2.6Z" />
      <path d="M5.4 6.2v4.4M9.4 6.2v4.4M13.4 6.2v4.4M2.6 10.6h15.8" strokeWidth={1.2} />
      <circle cx="6.6" cy="17.4" r="1.6" />
      <circle cx="16.8" cy="17.4" r="1.6" />
    </Icon>
  );
}

/** E-hailing / Uber-style car. */
export function RideHailIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3.4 15.6v-3.4l1.8-4.4a2 2 0 0 1 1.8-1.2h10a2 2 0 0 1 1.8 1.2l1.8 4.4v3.4H3.4Z" />
      <path d="M3.4 12.2h17.2" />
      <circle cx="7.4" cy="17" r="1.6" />
      <circle cx="16.6" cy="17" r="1.6" />
      <path d="M12 2.4v2.2M9.8 3.4l.8 1M14.2 3.4l-.8 1" strokeWidth={1.2} />
    </Icon>
  );
}

export function WalkIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="13" cy="4.4" r="1.6" />
      <path d="m9.4 21 2.2-6.4 2.6 2.4V21M8 11.6l2-3.6 3.4-.6 2 3.2 2.6.8M11.6 14.6l1-6" />
    </Icon>
  );
}
