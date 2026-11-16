import { AnimatedPage } from "@/components/fx/AnimatedPage";
import { redirect } from "next/navigation";
import { getCurrentUser, dashboardFor } from "@/lib/auth";

async function DashboardIndexContent() {
  const user = await getCurrentUser();
  return redirect(user ? dashboardFor(user.role) : "/auth");
}

export default function DashboardIndex() {
  return (
    <AnimatedPage>
      <DashboardIndexContent />
    </AnimatedPage>
  );
}
