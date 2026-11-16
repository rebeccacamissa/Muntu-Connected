import { NextResponse, type NextRequest } from "next/server";
import { decrypt, SESSION_COOKIE } from "@/lib/session";

/**
 * Optimistic, cookie-only role routing (no DB access here, per Next.js guidance).
 * Pages re-check authoritatively with requireRole() from lib/auth.ts.
 *
 * Only page visits are redirected. Server actions (POSTs carrying a
 * `next-action` header) must always reach their handler: redirecting them makes
 * the client fail with "An unexpected response was received from the server",
 * e.g. when switching accounts from an already-open login page. Every action
 * does its own authorization check, so letting them through is safe.
 */
export default async function proxy(req: NextRequest) {
  const isPageVisit = req.method === "GET" && !req.headers.has("next-action");
  if (!isPageVisit) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const session = await decrypt(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const url = new URL("/auth", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (!session.verified) return NextResponse.redirect(new URL("/auth/verify", req.url));
    const portal = pathname.split("/")[2];
    if (portal !== session.role) {
      return NextResponse.redirect(new URL(`/dashboard/${session.role}`, req.url));
    }
  }

  if (pathname === "/auth" && session?.verified) {
    return NextResponse.redirect(new URL(`/dashboard/${session.role}`, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth"],
};
