import { AnimatedPage } from "@/components/fx/AnimatedPage";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { LiveRefresh } from "@/components/ui/LiveRefresh";
import { read } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { complianceFor } from "@/lib/compliance";
import { DirectoryBrowser } from "@/components/directory/DirectoryBrowser";
import { Reveal } from "@/components/fx/Motion";
import { T } from "@/components/prefs/PrefsProvider";

export const metadata: Metadata = { title: "Directory" };

async function DirectoryPageContent() {
  await connection();
  const [db, user] = await Promise.all([read(), getCurrentUser()]);
  const businesses = db.businesses
    .filter((b) => b.badgeStatus !== "rejected")
    .map((b) => ({
      ...b,
      compliance: complianceFor(b, db.outreach),
      vouchedByBusinesses: (b.vouchedBy ?? []).flatMap((id) => {
        const peer = db.businesses.find((candidate) => candidate.id === id);
        return peer && peer.badgeStatus === "approved" ? [{ id: peer.id, name: peer.name }] : [];
      }),
    }))
    // Live businesses first: grid, then backup, then offline.
    .sort((a, b) => ["grid", "backup", "offline"].indexOf(a.power) - ["grid", "backup", "offline"].indexOf(b.power) || b.rating - a.rating);

  return (
    <div className="space-y-6">
      <header className="editorial-banner relative -mx-4 overflow-hidden px-4 py-10 sm:rounded-xl sm:px-10">
        <div aria-hidden className="pattern-kente absolute inset-y-0 right-0 w-2/5 opacity-10" style={{ backgroundColor: "var(--gold)" }} />
        <div className="relative">
          <Reveal><h1 className="font-display text-4xl font-extrabold sm:text-6xl"><T k="directory.title" /></h1></Reveal>
          <Reveal delay={0.1}>
            <p className="mt-3 max-w-2xl text-white/90">
              Find local talent across four divisions. Power badges update live from each business, so you know who can work right now.
            </p>
          </Reveal>
        </div>
      </header>
      <LiveRefresh />
      <Suspense>
        <DirectoryBrowser businesses={businesses} favorites={user?.role === "customer" ? user.favorites : []} canFavorite={user?.role === "customer" && user.verified} />
      </Suspense>
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <AnimatedPage>
      <DirectoryPageContent />
    </AnimatedPage>
  );
}
