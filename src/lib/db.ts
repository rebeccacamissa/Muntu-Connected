/**
 * Minimal JSON-file datastore (./.data/db.json) so the scaffold runs with zero
 * infrastructure. All writes are serialised through a promise queue.
 *
 * Production: replace with Postgres/Supabase etc. Every call site goes through
 * read() / mutate(), so swapping the backend is contained to this file.
 * Note: serverless hosts have ephemeral disks — this store is for dev/demo.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { buildSeed } from "./seed";
import { hashPassword } from "./crypto";
import type { DB } from "./types";

const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "db.json");

const g = globalThis as unknown as { __mcQueue?: Promise<unknown> };

async function load(): Promise<DB> {
  try {
    const db = JSON.parse(await fs.readFile(FILE, "utf8")) as DB;
    let changed = false;
    const seed = buildSeed();
    for (const sample of seed.businesses) {
      const current = db.businesses.find((business) => business.id === sample.id);
      if (!current) continue;
      if (current.availableToday === undefined) { current.availableToday = sample.availableToday; changed = true; }
      if (current.backupSpec === undefined && sample.backupSpec) { current.backupSpec = sample.backupSpec; changed = true; }
      if (!current.vouchedBy?.length && sample.vouchedBy?.length) { current.vouchedBy = sample.vouchedBy; changed = true; }
      if (!current.hours?.length && sample.hours?.length) { current.hours = sample.hours; changed = true; }
    }
    for (const sample of seed.outreach) {
      const current = db.outreach.find((request) => request.id === sample.id);
      if (!current && ["o-youth-dj-workshop", "o-kitchen-drive"].includes(sample.id)) {
        db.outreach.push(sample);
        changed = true;
      } else if (current && current.status === "open" && sample.status === "open" && current.neededBy < new Date().toISOString().slice(0, 10)) {
        current.neededBy = sample.neededBy;
        changed = true;
      }
    }
    if (changed) await save(db);
    return db;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    const db = buildSeed();
    if (process.env.NODE_ENV !== "production") seedDemoUsers(db);
    await save(db);
    return db;
  }
}

async function save(db: DB) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = (g.__mcQueue ?? Promise.resolve()).then(fn, fn);
  g.__mcQueue = run.catch(() => undefined);
  return run;
}

export function read(): Promise<DB> {
  return enqueue(load);
}

export function mutate<T>(fn: (db: DB) => T): Promise<T> {
  return enqueue(async () => {
    const db = await load();
    const result = fn(db);
    await save(db);
    return result;
  });
}

/** Dev-only demo accounts (never created when NODE_ENV=production). */
export const DEMO_PASSWORD = "muntu-demo-2026";
function seedDemoUsers(db: DB) {
  const base = { verified: true, favorites: [] as string[], createdAt: Date.now() };
  db.users.push(
    { ...base, id: "u-demo-customer", email: "customer@demo.muntu", name: "Lerato (demo customer)", role: "customer", passwordHash: hashPassword(DEMO_PASSWORD), favorites: ["b-thandi-braids", "b-mama-koeksister"] },
    { ...base, id: "u-demo-volt", email: "business@demo.muntu", name: "Volt Solutions (demo)", role: "business", passwordHash: hashPassword(DEMO_PASSWORD), businessId: "b-volt-solutions" },
    { ...base, id: "u-demo-sipho", email: "dj@demo.muntu", name: "DJ Sipho (demo)", role: "business", passwordHash: hashPassword(DEMO_PASSWORD), businessId: "b-dj-sipho" },
    { ...base, id: "u-demo-admin", email: "admin@demo.muntu", name: "Platform admin (demo)", role: "admin", passwordHash: hashPassword(DEMO_PASSWORD) },
  );
  for (const u of db.users) {
    if (u.businessId) {
      const b = db.businesses.find((x) => x.id === u.businessId);
      if (b) b.ownerId = u.id;
    }
  }
  db.bookings.push({ id: "bk-demo-1", customerId: "u-demo-customer", businessId: "b-thandi-braids", service: "Knotless braids (mid-back)", date: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10), status: "confirmed", createdAt: Date.now() });
}
