import { AnimatedPage } from "@/components/fx/AnimatedPage";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { LiveRefresh } from "@/components/ui/LiveRefresh";
import { read } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { complianceFor } from "@/lib/compliance";
import { DirectoryBrowser } from "@/components/directory/DirectoryBrowser";
import { FloatingFlora } from "@/components/fx/Art";
import { Reveal } from "@/components/fx/Motion";

export const metadata: Metadata = { title: "Directory" };

async function DirectoryPageContent() {
  await connection();
  const [db, user] = await Promise.all([read(), getCurrentUser()]);
  const businesses = db.businesses
    .filter((b) => b.badgeStatus !== "rejected")
    .map((b) => ({ ...b, compliance: complianceFor(b, db.outreach) }))
    // Live businesses first: grid, then backup, then offline.
    .sort((a, b) => ["grid", "backup", "offline"].indexOf(a.power) - ["grid", "backup", "offline"].indexOf(b.power) || b.rating - a.rating);

  return (
    <div className="space-y-6">
      <header className="relative -mx-4 overflow-hidden px-4 py-10 text-white sm:rounded-[2.5rem] sm:px-10 clip-angle-b" style={{ background: "linear-gradient(135deg,#5b44c8,#6a4fd8 35%,#e0628f 70%,#e8902a)" }}>
        <FloatingFlora />
        <div className="relative">
          <Reveal><h1 className="font-display text-4xl font-extrabold sm:text-6xl">The Directory</h1></Reveal>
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
