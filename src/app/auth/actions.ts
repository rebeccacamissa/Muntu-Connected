"use server";

import { redirect } from "next/navigation";
import { mutate, read } from "@/lib/db";
import { hashPassword, newId, newVerificationCode, safeEqualHex, sha256, verifyPassword } from "@/lib/crypto";
import { sendVerificationEmail } from "@/lib/mailer";
import { dashboardFor, endSession, startSession } from "@/lib/auth";
import { MIN_QUOTA, MAX_QUOTA } from "@/lib/compliance";
import type { Business, Classification, DivisionId, Role, User } from "@/lib/types";

export interface AuthState {
  error?: string;
  info?: string;
  devCode?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_TTL = 15 * 60_000;
const MAX_ATTEMPTS = 5;
const ROLES: Role[] = ["customer", "business", "admin"];
const DIVISION_IDS: DivisionId[] = ["glow", "sound", "craft", "trades"];

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function signup(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email").toLowerCase();
  const name = str(fd, "name");
  const password = String(fd.get("password") ?? "");
  const role = str(fd, "role") as Role;

  if (!name) return { error: "Please tell us your name." };
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (!ROLES.includes(role)) return { error: "Please choose an account type." };

  // Admin accounts require an invite code so nobody can self-promote.
  if (role === "admin") {
    const invite = process.env.ADMIN_INVITE_CODE;
    if (!invite || str(fd, "adminInvite") !== invite) {
      return { error: "Admin registration requires a valid invite code from the platform team." };
    }
  }

  let business: Business | undefined;
  if (role === "business") {
    const division = str(fd, "division") as DivisionId;
    const classification = str(fd, "classification") as Classification;
    const whatsapp = str(fd, "whatsapp").replace(/\D/g, "").replace(/^0/, "27");
    if (!DIVISION_IDS.includes(division)) return { error: "Choose your business division." };
    if (classification !== "informal" && classification !== "mainstream") return { error: "Choose informal or mainstream." };
    if (whatsapp.length < 10) return { error: "Enter a WhatsApp number, e.g. 082 123 4567." };
    business = {
      id: newId("b"), name: str(fd, "businessName") || name, division, classification, badgeStatus: "pending",
      tagline: "", bio: "", area: str(fd, "area") || "cbd", whatsapp, power: "grid", powerUpdatedAt: Date.now(),
      services: [], rating: 0, createdAt: Date.now(),
      sponsorQuota: classification === "mainstream" ? Math.min(MAX_QUOTA, Math.max(MIN_QUOTA, Number(fd.get("sponsorQuota")) || MIN_QUOTA)) : undefined,
    };
  }

  const code = newVerificationCode();
  const created = await mutate((db) => {
    if (db.users.some((u) => u.email === email)) return null;
    const user: User = {
      id: newId("u"), email, name, role, passwordHash: hashPassword(password), verified: false,
      verifyCodeHash: sha256(code), verifyExpires: Date.now() + CODE_TTL, verifyAttempts: 0,
      favorites: [], createdAt: Date.now(),
    };
    if (business) {
      business.ownerId = user.id;
      user.businessId = business.id;
      db.businesses.push(business);
    }
    db.users.push(user);
    return user;
  });
  // Same message whether or not the email exists would be ideal; for sign-up we
  // tell the user so they can switch to "Log in".
  if (!created) return { error: "An account with that email already exists. Try logging in." };

  const sent = await sendVerificationEmail(email, name, code);
  await startSession(created);
  redirect(`/auth/verify?email=${encodeURIComponent(email)}${sent.devCode ? `&dev=${sent.devCode}` : ""}`);
}

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const db = await read();
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Email or password is incorrect." };
  }
  await startSession(user);
  if (!user.verified) redirect(`/auth/verify?email=${encodeURIComponent(email)}`);
  redirect(dashboardFor(user.role));
}

export async function verifyEmail(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email").toLowerCase();
  const code = str(fd, "code").replace(/\D/g, "");
  if (code.length !== 6) return { error: "Enter the 6-digit code from your email." };

  const result = await mutate((db) => {
    const user = db.users.find((u) => u.email === email);
    if (!user) return { error: "We couldn't find that account." } as const;
    if (user.verified) return { user } as const;
    if (!user.verifyCodeHash || !user.verifyExpires || Date.now() > user.verifyExpires) {
      return { error: "That code has expired. Request a new one." } as const;
    }
    if ((user.verifyAttempts ?? 0) >= MAX_ATTEMPTS) {
      return { error: "Too many attempts. Request a new code." } as const;
    }
    if (!safeEqualHex(sha256(code), user.verifyCodeHash)) {
      user.verifyAttempts = (user.verifyAttempts ?? 0) + 1;
      return { error: `Incorrect code. ${MAX_ATTEMPTS - user.verifyAttempts} attempts left.` } as const;
    }
    user.verified = true;
    delete user.verifyCodeHash;
    delete user.verifyExpires;
    delete user.verifyAttempts;
    return { user } as const;
  });

  if ("error" in result) return { error: result.error };
  await startSession(result.user);
  redirect(dashboardFor(result.user.role));
}

export async function resendCode(_: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email").toLowerCase();
  const code = newVerificationCode();
  const user = await mutate((db) => {
    const u = db.users.find((x) => x.email === email && !x.verified);
    if (!u) return null;
    // simple throttle: one code per 60s
    if (u.verifyExpires && u.verifyExpires - CODE_TTL > Date.now() - 60_000) return "throttled" as const;
    u.verifyCodeHash = sha256(code);
    u.verifyExpires = Date.now() + CODE_TTL;
    u.verifyAttempts = 0;
    return u;
  });
  if (user === "throttled") return { error: "Please wait a minute before requesting another code." };
  if (!user) return { info: "If that account needs verifying, a new code is on its way." };
  const sent = await sendVerificationEmail(email, user.name, code);
  return { info: "A new code has been sent.", devCode: sent.devCode };
}

export async function logout() {
  await endSession();
  redirect("/");
}
