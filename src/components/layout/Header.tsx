import { getCurrentUser, dashboardFor } from "@/lib/auth";
import { read } from "@/lib/db";
import { SiteHeader } from "./SiteHeader";

export async function Header() {
  const user = await getCurrentUser();
  let unread = 0;
  if (user?.verified) {
    const db = await read();
    unread = db.notifications.filter((n) => !n.read && (n.userId === user.id || (user.businessId && n.businessId === user.businessId))).length;
  }
  return <SiteHeader user={user ? { dashboard: dashboardFor(user.role), firstName: user.name.split(" ")[0] } : null} unread={unread} />;
}
