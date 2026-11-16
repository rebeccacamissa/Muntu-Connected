import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { read } from "./db";
import { decrypt, encrypt, SESSION_COOKIE, sessionCookieOptions } from "./session";
import type { Role, User } from "./types";

export const dashboardFor = (role: Role) => `/dashboard/${role}`;

export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return decrypt(token);
}

/** Authoritative lookup: re-reads the user from the store (role can't be forged). */
export async function getCurrentUser(): Promise<User | null> {
  const s = await getSession();
  if (!s) return null;
  const db = await read();
  return db.users.find((u) => u.id === s.uid) ?? null;
}

export async function requireRole(role: Role): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");
  if (!user.verified) redirect(`/auth/verify?email=${encodeURIComponent(user.email)}`);
  if (user.role !== role) redirect(dashboardFor(user.role));
  return user;
}

export async function startSession(user: User) {
  const token = await encrypt({ uid: user.id, role: user.role, verified: user.verified });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
