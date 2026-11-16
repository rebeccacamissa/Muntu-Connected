"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { logout } from "@/app/auth/actions";
import { useT } from "@/components/prefs/PrefsProvider";
import type { StringKey } from "@/lib/i18n";
import { BellIcon, CloseIcon, HomeIcon, LogoMark, MenuIcon, MyCiTiIcon, SearchIcon, UsersIcon } from "@/components/icons/MuntuIcons";
import { AccessibilitySuite, LanguageSwitcher, LowDataToggle } from "./HeaderControls";

const NAV: { href: string; k: StringKey }[] = [
  { href: "/directory", k: "nav.directory" },
  { href: "/outreach", k: "nav.outreach" },
  { href: "/transport", k: "nav.transport" },
];

type HeaderUser = { dashboard: string; firstName: string } | null;

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/** Floating island header: a rounded, blurred pill that hovers above the page. */
export function SiteHeader({ user, unread }: { user: HeaderUser; unread: number }) {
  const path = usePathname();
  const t = useT();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    if (drawer) setDrawer(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:pt-6" style={{ viewTransitionName: "site-header" }}>
        <motion.header
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className={`pointer-events-auto relative mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-sandstone/40 bg-canvas/80 px-3 backdrop-blur-xl transition-[padding,box-shadow] duration-500 sm:px-8 ${scrolled ? "py-2 shadow-[0_18px_40px_-18px_rgb(105_117_122/0.55)]" : "py-3 shadow-lg"}`}
        >
          <div className="flex items-center gap-2">
            <button type="button" className="chip !px-2 lg:hidden" aria-expanded={drawer} aria-controls="mobile-drawer" onClick={() => setDrawer(true)}>
              <MenuIcon title="Open menu" />
            </button>
            <Link href="/" className="group flex items-center gap-2 text-ink" transitionTypes={["nav-back"]}>
              <motion.span whileHover={{ rotate: -14, scale: 1.12 }} transition={{ type: "spring", stiffness: 400, damping: 12 }} className="text-protea">
                <LogoMark size={32} />
              </motion.span>
              <span className="font-display text-lg font-extrabold leading-none tracking-tight sm:text-xl">
                Muntu<span className="hidden text-fynbos-deep min-[430px]:inline"> Connected</span>
              </span>
            </Link>
          </div>

          <NavPills path={path} />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />
            <AccessibilitySuite />
            <LowDataToggle />
            {user ? (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="hidden sm:block">
                <Link href={user.dashboard} className="btn btn-primary relative" aria-label={`${t("action.dashboard")}${unread ? `, ${unread} unread notifications` : ""}`}>
                  <BellIcon size={18} className={unread ? "bell-ring" : ""} />
                  <span>{t("action.dashboard")}</span>
                  <UnreadBadge n={unread} />
                </Link>
              </motion.div>
            ) : (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="hidden sm:block">
                <Link href="/auth" className="btn btn-primary">{t("action.login")}</Link>
              </motion.div>
            )}
          </div>
          <IslandProgress />
        </motion.header>
      </div>

      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} signedIn={Boolean(user)} path={path} />
      <BottomTabs path={path} user={user} unread={unread} />
    </>
  );
}

/** Center nav: pill links with an underline that springs to whichever link you hover. */
function NavPills({ path }: { path: string }) {
  const t = useT();
  const [hovered, setHovered] = useState<string | null>(null);
  const activeHref = NAV.find((n) => isActive(path, n.href))?.href ?? null;
  const target = hovered ?? activeHref;
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 rounded-full bg-sandstone/10 p-1 text-sm font-semibold lg:flex" onMouseLeave={() => setHovered(null)}>
      {NAV.map((n) => {
        const active = activeHref === n.href;
        return (
          <Link key={n.href} href={n.href} transitionTypes={["nav-forward"]} onMouseEnter={() => setHovered(n.href)} onFocus={() => setHovered(n.href)}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-full px-4 py-2 transition-colors duration-300 ${active ? "text-ink" : "text-ink-soft hover:text-ink"}`}>
            {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-raised shadow-sm" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span className="relative">{t(n.k)}</span>
            {target === n.href && (
              <motion.span layoutId="nav-underline" className="absolute inset-x-4 bottom-1 h-[2.5px] rounded-full" style={{ background: "linear-gradient(90deg,#b37478,#c8b08b,#707849)" }} transition={{ type: "spring", stiffness: 520, damping: 26, mass: 0.7 }} />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/** Thin scroll-progress line along the bottom edge of the island. */
function IslandProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  return <motion.div aria-hidden className="absolute inset-x-8 bottom-0 h-[2px] origin-left rounded-full" style={{ scaleX, background: "linear-gradient(90deg,#b37478,#c8b08b,#707849,#69757a)" }} />;
}

function UnreadBadge({ n }: { n: number }) {
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.span
          key={n}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-fynbos-solid px-1 text-[10px] font-extrabold text-white shadow ring-2 ring-canvas"
        >
          {n}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* Side drawer with spring motion and blurred backdrop */
function MobileDrawer({ open, onClose, signedIn, path }: { open: boolean; onClose: () => void; signedIn: boolean; path: string }) {
  const t = useT();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, onClose]);

  const links: { href: string; k: StringKey }[] = [{ href: "/", k: "nav.home" }, ...NAV];
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <motion.div className="absolute inset-0 bg-granite-solid/30 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.nav
            id="mobile-drawer"
            aria-label="Mobile"
            className="absolute inset-y-3 left-3 flex w-[82%] max-w-xs flex-col gap-1 overflow-y-auto rounded-[2rem] bg-raised p-5 shadow-2xl"
            initial={{ x: "-110%" }}
            animate={{ x: 0 }}
            exit={{ x: "-110%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-xl font-extrabold text-gradient">Muntu Connected</span>
              <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-line"><CloseIcon size={18} title="Close menu" /></button>
            </div>
            <div className="geo-rule mb-4 rounded-full" aria-hidden />
            {links.map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.06 }}>
                <Link href={n.href} className={`block rounded-full px-5 py-3 text-lg font-bold ${isActive(path, n.href) ? "bg-protea-solid text-white" : "hover:bg-sandstone/15"}`}>
                  {t(n.k)}
                </Link>
              </motion.div>
            ))}
            {signedIn ? (
              <form action={logout} className="mt-auto">
                <button className="w-full rounded-full px-5 py-3 text-left font-bold text-protea-deep hover:bg-sandstone/15">{t("action.logout")}</button>
              </form>
            ) : (
              <Link href="/auth" className="btn btn-primary mt-auto">{t("action.login")}</Link>
            )}
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
}

/* Mobile bottom tab bar with a bouncing active icon */
function BottomTabs({ path, user, unread }: { path: string; user: HeaderUser; unread: number }) {
  const t = useT();
  const tabs = [
    { href: "/", label: t("nav.home"), Icon: HomeIcon, color: "#b37478" },
    { href: "/directory", label: t("nav.directory"), Icon: SearchIcon, color: "#707849" },
    { href: "/outreach", label: t("nav.outreach").split(" ").at(-1)!, Icon: UsersIcon, color: "#b37478" },
    { href: "/transport", label: t("nav.transport").split(" ")[0], Icon: MyCiTiIcon, color: "#69757a" },
    { href: user?.dashboard ?? "/auth", label: user ? t("nav.me") : t("action.login"), Icon: BellIcon, color: "#8a6f40", badge: unread, me: true },
  ];
  return (
    <nav aria-label="Quick" style={{ viewTransitionName: "bottom-tabs" }} className="fixed inset-x-3 bottom-3 z-50 rounded-full border border-sandstone/40 bg-canvas/85 p-1.5 shadow-[0_12px_40px_-12px_rgb(105_117_122/0.6)] backdrop-blur-xl md:hidden">
      <ul className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = tab.href === "/" ? path === "/" : path.startsWith(tab.href.split("?")[0]) || (tab.me && path.startsWith("/dashboard"));
          return (
            <li key={tab.href}>
              <Link href={tab.href} transitionTypes={["nav-forward"]} className="relative flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-bold" aria-current={active ? "page" : undefined}>
                {active && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full" style={{ background: `${tab.color}22` }} transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                <motion.span
                  className="relative"
                  style={{ color: active ? tab.color : "var(--ink-soft)" }}
                  animate={active ? { y: [0, -6, 0], scale: [1, 1.2, 1] } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  <tab.Icon size={22} />
                  {tab.badge ? <span className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-protea-solid px-1 text-[9px] text-white">{tab.badge}</span> : null}
                </motion.span>
                <span className="relative max-w-full truncate px-1" style={{ color: active ? tab.color : "var(--ink-soft)" }}>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
