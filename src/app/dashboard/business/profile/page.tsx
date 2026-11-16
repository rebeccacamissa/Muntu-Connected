import { AnimatedPage } from "@/components/fx/AnimatedPage";
import Link from "next/link";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { read } from "@/lib/db";
import { DashboardHeader } from "@/components/dashboard/Shell";
import { ProfileEditor } from "@/components/business/ProfileEditor";

export const metadata: Metadata = { title: "Business profile" };

async function BusinessProfilePageContent() {
  const user = await requireRole("business");
  const b = (await read()).businesses.find((x) => x.id === user.businessId);
  if (!b) return <p className="card p-6">No business profile is linked to this account.</p>;
  return (
    <div className="space-y-6">
      <Link href="/dashboard/business" transitionTypes={["nav-back"]} className="text-sm font-bold text-teal-deep hover:underline">&larr; Dashboard</Link>
      <DashboardHeader eyebrow="Profile setup" title="Your listing" tone="business" />
      <ProfileEditor business={b} />
    </div>
  );
}

export default function BusinessProfilePage() {
  return (
    <AnimatedPage>
      <BusinessProfilePageContent />
    </AnimatedPage>
  );
}
