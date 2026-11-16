import type { Business, OutreachRequest } from "./types";

/** Epoch ms for N days ago (kept out of components for render purity). */
export const daysAgo = (n: number) => Date.now() - n * 864e5;
export const minutesAgo = (n: number) => Date.now() - n * 60_000;

export const MIN_QUOTA = 2;
export const MAX_QUOTA = 5;

function monthStart(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function sponsorshipsThisMonth(businessId: string, outreach: OutreachRequest[]) {
  const start = monthStart();
  return outreach.filter((o) => o.sponsorBusinessId === businessId && (o.sponsoredAt ?? 0) >= start).length;
}

export interface ComplianceStatus {
  quota: number;
  done: number;
  remaining: number;
  met: boolean;
  pct: number;
}

export function complianceFor(b: Business, outreach: OutreachRequest[]): ComplianceStatus | null {
  if (b.classification !== "mainstream") return null;
  const quota = Math.min(MAX_QUOTA, Math.max(MIN_QUOTA, b.sponsorQuota ?? MIN_QUOTA));
  const done = sponsorshipsThisMonth(b.id, outreach);
  return { quota, done, remaining: Math.max(0, quota - done), met: done >= quota, pct: Math.min(100, Math.round((done / quota) * 100)) };
}
