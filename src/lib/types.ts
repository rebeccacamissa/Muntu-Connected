export type Role = "customer" | "business" | "admin";

export type DivisionId = "glow" | "sound" | "craft" | "trades";

export type Classification = "informal" | "mainstream";

export type PowerStatus = "grid" | "backup" | "offline";

export type BadgeStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string; // scrypt "salt:hash"
  verified: boolean;
  verifyCodeHash?: string;
  verifyExpires?: number;
  verifyAttempts?: number;
  businessId?: string;
  favorites: string[];
  createdAt: number;
}

export interface ServiceItem {
  name: string;
  priceFrom: number; // ZAR
  unit?: string;
}

export interface PreorderBatch {
  id: string;
  title: string;
  limit: number;
  reserved: number;
  closesAt: number; // epoch ms
  opensAt?: number; // epoch ms, drives the countdown ring
  pickupSlots: { id: string; label: string; capacity: number; booked: number }[];
}

export interface QuoteScopeOption {
  id: string;
  label: string;
  price: number;
}
export interface QuoteScopeStep {
  id: string;
  question: string;
  multi?: boolean;
  options: QuoteScopeOption[];
}

export interface Business {
  id: string;
  ownerId?: string;
  name: string;
  division: DivisionId;
  classification: Classification;
  badgeStatus: BadgeStatus;
  tagline: string;
  bio: string;
  area: string; // key in AREAS
  whatsapp: string; // E.164 digits without '+', e.g. 27821234567
  power: PowerStatus;
  powerUpdatedAt: number;
  availableToday?: boolean;
  backupSpec?: string;
  vouchedBy?: string[];
  hours?: string[];
  services: ServiceItem[];
  mobile?: { enabled: boolean; baseFee: number; perKm: number; freeKm: number; maxKm: number };
  /** Mainstream only: monthly sponsorship quota (2–5). */
  sponsorQuota?: number;
  batches?: PreorderBatch[];
  quoteSteps?: QuoteScopeStep[];
  rating: number;
  createdAt: number;
}

export type OutreachStatus = "pending" | "open" | "sponsored" | "hidden";

export interface OutreachRequest {
  id: string;
  authorName: string;
  authorId?: string;
  title: string;
  story: string;
  milestone: string;
  division: DivisionId;
  area: string;
  neededBy: string; // ISO date
  status: OutreachStatus;
  sponsorBusinessId?: string;
  sponsoredAt?: number;
  createdAt: number;
}

export interface Booking {
  id: string;
  customerId: string;
  businessId: string;
  service: string;
  date: string;
  status: "requested" | "confirmed" | "completed" | "cancelled";
  createdAt: number;
}

export interface QuoteRequest {
  id: string;
  customerId?: string;
  customerName: string;
  businessId: string;
  summary: string[];
  estimateLow: number;
  estimateHigh: number;
  createdAt: number;
  status: "new" | "responded";
}

export interface Reservation {
  id: string;
  customerId: string;
  businessId: string;
  batchId: string;
  slotId: string;
  qty: number;
  createdAt: number;
}

export interface GigAlert {
  id: string;
  fromBusinessId?: string;
  fromName: string;
  venue: string;
  area: string;
  date: string;
  time: string;
  genre: string;
  fee: number;
  notes: string;
  createdAt: number;
  recipients: { businessId: string; name: string; channel: "in-app" | "push"; deliveredAt: number }[];
  acceptedBy?: string;
}

export interface Notification {
  id: string;
  userId?: string;
  businessId?: string;
  kind: "gig-alert" | "quote" | "booking" | "badge" | "sponsor";
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: number;
}

export interface DB {
  users: User[];
  businesses: Business[];
  outreach: OutreachRequest[];
  bookings: Booking[];
  quotes: QuoteRequest[];
  reservations: Reservation[];
  gigAlerts: GigAlert[];
  notifications: Notification[];
}
