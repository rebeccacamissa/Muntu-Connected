import type { Business, DB, OutreachRequest, QuoteScopeStep } from "./types";

const now = Date.now();
const H = 3600_000;
const D = 24 * H;

const plumbingSteps: QuoteScopeStep[] = [
  { id: "job", question: "What needs doing?", options: [
    { id: "leak", label: "Leaking tap or pipe", price: 350 },
    { id: "geyser", label: "Geyser repair / element", price: 950 },
    { id: "blocked", label: "Blocked drain or toilet", price: 550 },
    { id: "install", label: "New fitting installation", price: 700 },
  ] },
  { id: "size", question: "How big is the job?", options: [
    { id: "s", label: "Single point, quick fix", price: 0 },
    { id: "m", label: "Two to three points", price: 400 },
    { id: "l", label: "Whole room / major work", price: 1200 },
  ] },
  { id: "extras", question: "Anything else?", multi: true, options: [
    { id: "parts", label: "Supply parts for me", price: 300 },
    { id: "urgent", label: "Same-day / after-hours", price: 450 },
    { id: "coc", label: "Compliance certificate", price: 650 },
  ] },
];

const electricalSteps: QuoteScopeStep[] = [
  { id: "job", question: "What needs doing?", options: [
    { id: "plug", label: "Plug points / light fittings", price: 400 },
    { id: "db", label: "DB board fault finding", price: 750 },
    { id: "inverter", label: "Inverter / backup install", price: 2500 },
    { id: "solar", label: "Solar panel tie-in", price: 4500 },
  ] },
  { id: "size", question: "Property size", options: [
    { id: "room", label: "One room", price: 0 },
    { id: "house", label: "Small house / flat", price: 600 },
    { id: "big", label: "Large house / business", price: 1500 },
  ] },
  { id: "extras", question: "Add-ons", multi: true, options: [
    { id: "coc", label: "Electrical CoC", price: 900 },
    { id: "urgent", label: "Emergency call-out", price: 500 },
  ] },
];

const businesses: Business[] = [
  {
    id: "b-thandi-braids", name: "Thandi's Braid Studio", division: "glow", classification: "informal", badgeStatus: "approved",
    tagline: "Knotless braids, cornrows and locs from a home studio.",
    bio: "Self-taught braider with 9 years of practice, working from a sunny home studio in Gugulethu. Gentle on edges, quick turnaround for school and work.",
    area: "gugulethu", whatsapp: "27820000101", power: "backup", powerUpdatedAt: now - 2 * H,
    services: [{ name: "Knotless braids (mid-back)", priceFrom: 650 }, { name: "Cornrows", priceFrom: 250 }, { name: "Loc retwist", priceFrom: 350 }],
    mobile: { enabled: true, baseFee: 60, perKm: 6, freeKm: 4, maxKm: 25 }, rating: 4.9, createdAt: now - 90 * D,
  },
  {
    id: "b-crown-salon", name: "Crown & Co. Salon Group", division: "glow", classification: "mainstream", badgeStatus: "approved",
    tagline: "Full-service salon with three Cape Town branches.",
    bio: "Registered salon group offering colour, cuts, treatments and bridal packages. Committed to sponsoring community milestone looks every month.",
    area: "cbd", whatsapp: "27820000102", power: "grid", powerUpdatedAt: now - 20 * 60_000,
    services: [{ name: "Cut & style", priceFrom: 380 }, { name: "Silk press", priceFrom: 550 }, { name: "Bridal package", priceFrom: 2800 }],
    sponsorQuota: 3, rating: 4.7, createdAt: now - 400 * D,
  },
  {
    id: "b-fade-lab", name: "Fade Lab Mobile Barber", division: "glow", classification: "informal", badgeStatus: "pending",
    tagline: "Sharp fades at your door, Khayelitsha and surrounds.",
    bio: "Mobile barber bringing the chair to you. Kids cuts, beard sculpting and event grooming.",
    area: "khayelitsha", whatsapp: "27820000103", power: "offline", powerUpdatedAt: now - 50 * 60_000,
    services: [{ name: "Fade", priceFrom: 80 }, { name: "Beard sculpt", priceFrom: 60 }],
    mobile: { enabled: true, baseFee: 40, perKm: 5, freeKm: 3, maxKm: 15 }, rating: 4.8, createdAt: now - 30 * D,
  },
  {
    id: "b-dj-sipho", name: "DJ Sipho Amapiano Sets", division: "sound", classification: "informal", badgeStatus: "approved",
    tagline: "Amapiano, deep house and gqom for parties and launches.",
    bio: "Resident DJ at township lounges for six years. Own sound kit and lighting, solar-backed so the party keeps going through load-shedding.",
    area: "langa", whatsapp: "27820000104", power: "backup", powerUpdatedAt: now - 3 * H,
    services: [{ name: "3-hour set", priceFrom: 1800 }, { name: "Sound + lights hire", priceFrom: 1200 }],
    mobile: { enabled: true, baseFee: 150, perKm: 8, freeKm: 10, maxKm: 60 }, rating: 4.9, createdAt: now - 200 * D,
  },
  {
    id: "b-kaap-strings", name: "Kaap Strings Quartet", division: "sound", classification: "informal", badgeStatus: "approved",
    tagline: "Live strings for weddings, memorials and corporate evenings.",
    bio: "A quartet of conservatory-trained players blending classical repertoire with Cape jazz and goema rhythms.",
    area: "observatory", whatsapp: "27820000105", power: "grid", powerUpdatedAt: now - H,
    services: [{ name: "Ceremony (45 min)", priceFrom: 3500 }, { name: "Reception set", priceFrom: 5500 }],
    rating: 4.8, createdAt: now - 150 * D,
  },
  {
    id: "b-ekasi-sound", name: "eKasi Sound Hire (Pty) Ltd", division: "sound", classification: "mainstream", badgeStatus: "approved",
    tagline: "PA, staging and technicians for events of every size.",
    bio: "Registered event production company with a fleet of PA systems, stages and generators.",
    area: "bellville", whatsapp: "27820000106", power: "grid", powerUpdatedAt: now - 10 * 60_000,
    services: [{ name: "Small PA package", priceFrom: 2500 }, { name: "Stage + PA", priceFrom: 12000 }],
    sponsorQuota: 2, rating: 4.6, createdAt: now - 700 * D,
  },
  {
    id: "b-mama-koeksister", name: "Mama Fatima's Koeksisters", division: "craft", classification: "informal", badgeStatus: "approved",
    tagline: "Cape Malay koeksisters every Sunday, pre-order only.",
    bio: "Family recipe from the Bo-Kaap, baked in small Sunday batches. Pre-order to secure your dozen.",
    area: "mitchellsplain", whatsapp: "27820000107", power: "backup", powerUpdatedAt: now - 4 * H,
    services: [{ name: "Dozen koeksisters", priceFrom: 90 }, { name: "Party tray (50)", priceFrom: 350 }],
    batches: [{
      id: "batch-sunday", title: "Sunday batch", limit: 40, reserved: 27, opensAt: now - 4 * D, closesAt: now + 2 * D + 5 * H,
      pickupSlots: [
        { id: "s1", label: "Sun 08:00-09:00", capacity: 15, booked: 12 },
        { id: "s2", label: "Sun 09:00-10:00", capacity: 15, booked: 10 },
        { id: "s3", label: "Sun 10:00-11:00", capacity: 10, booked: 5 },
      ],
    }],
    rating: 5, createdAt: now - 60 * D,
  },
  {
    id: "b-clay-collective", name: "Imbizo Clay Collective", division: "craft", classification: "informal", badgeStatus: "approved",
    tagline: "Hand-thrown ceramics and monthly pop-up studio days.",
    bio: "Three ceramicists sharing a kiln in Woodstock. Functional tableware, planters and pop-up throwing workshops.",
    area: "woodstock", whatsapp: "27820000108", power: "grid", powerUpdatedAt: now - 30 * 60_000,
    services: [{ name: "Mug set (4)", priceFrom: 480 }, { name: "Pop-up workshop seat", priceFrom: 350 }],
    batches: [{
      id: "batch-popup", title: "Saturday pop-up throwing class", limit: 12, reserved: 9, opensAt: now - 2 * D, closesAt: now + 4 * D,
      pickupSlots: [
        { id: "p1", label: "Sat 10:00 session", capacity: 6, booked: 5 },
        { id: "p2", label: "Sat 14:00 session", capacity: 6, booked: 4 },
      ],
    }],
    rating: 4.9, createdAt: now - 110 * D,
  },
  {
    id: "b-flavour-foods", name: "Flavour Foods Catering CC", division: "craft", classification: "mainstream", badgeStatus: "pending",
    tagline: "Corporate and event catering with a township-kitchen heart.",
    bio: "Registered caterer with a commercial kitchen in Athlone serving offices, funerals and celebrations.",
    area: "athlone", whatsapp: "27820000109", power: "backup", powerUpdatedAt: now - 90 * 60_000,
    services: [{ name: "Platter for 20", priceFrom: 1500 }, { name: "Buffet per head", priceFrom: 165 }],
    sponsorQuota: 4, rating: 4.5, createdAt: now - 500 * D,
  },
  {
    id: "b-sizwe-plumbing", name: "Sizwe Plumbing & Geysers", division: "trades", classification: "informal", badgeStatus: "approved",
    tagline: "Leaks, geysers and blocked drains, honest pricing.",
    bio: "Qualified plumber running a one-bakkie business. Same-day call-outs across the Cape Flats.",
    area: "nyanga", whatsapp: "27820000110", power: "grid", powerUpdatedAt: now - 15 * 60_000,
    services: [{ name: "Call-out + first hour", priceFrom: 350 }, { name: "Geyser element", priceFrom: 950 }],
    mobile: { enabled: true, baseFee: 120, perKm: 7, freeKm: 8, maxKm: 40 },
    quoteSteps: plumbingSteps, rating: 4.8, createdAt: now - 250 * D,
  },
  {
    id: "b-volt-solutions", name: "Volt Solutions Electrical (Pty) Ltd", division: "trades", classification: "mainstream", badgeStatus: "approved",
    tagline: "Registered electricians, inverters and solar backup.",
    bio: "Registered electrical contractor specialising in backup power and compliance certificates.",
    area: "tableview", whatsapp: "27820000111", power: "grid", powerUpdatedAt: now - 5 * 60_000,
    services: [{ name: "Fault finding", priceFrom: 750 }, { name: "Inverter install", priceFrom: 2500 }],
    mobile: { enabled: true, baseFee: 250, perKm: 9, freeKm: 15, maxKm: 70 },
    quoteSteps: electricalSteps, sponsorQuota: 5, rating: 4.6, createdAt: now - 900 * D,
  },
  {
    id: "b-tile-hustle", name: "Lwazi Tiling & Paint", division: "trades", classification: "informal", badgeStatus: "pending",
    tagline: "Tiling, painting and small renovations.",
    bio: "Neat, reliable tiling and painting with before-and-after photos for every job.",
    area: "delft", whatsapp: "27820000112", power: "offline", powerUpdatedAt: now - 6 * H,
    services: [{ name: "Tiling per m2", priceFrom: 180 }, { name: "Room paint", priceFrom: 1500 }],
    mobile: { enabled: true, baseFee: 80, perKm: 6, freeKm: 5, maxKm: 35 }, rating: 4.4, createdAt: now - 20 * D,
  },
];

const outreach: OutreachRequest[] = [
  {
    id: "o-interview-hair", authorName: "Nomsa M.", title: "Hair-do and outfit for my first job interview",
    story: "I'm a single mom of two and I've landed my first formal interview in three years, at a bank in the CBD. I'd love a professional hair-do and help with an interview outfit so I can walk in feeling confident.",
    milestone: "First job interview", division: "glow", area: "khayelitsha", neededBy: new Date(now + 12 * D).toISOString().slice(0, 10),
    status: "open", createdAt: now - 2 * D,
  },
  {
    id: "o-matric-dance", authorName: "Uncle Rashied (for Aaliyah)", title: "Matric farewell make-up for my niece",
    story: "Aaliyah lost her mom this year and has worked so hard to finish matric. Our family would love to give her a proper make-up and hair session for her farewell.",
    milestone: "Matric farewell", division: "glow", area: "mitchellsplain", neededBy: new Date(now + 20 * D).toISOString().slice(0, 10),
    status: "open", createdAt: now - 4 * D,
  },
  {
    id: "o-memorial-music", authorName: "The Dlamini family", title: "Live music for gogo's memorial service",
    story: "Our grandmother sang in the church choir for 40 years. We'd love a small live music group to play her favourite hymns at the memorial.",
    milestone: "Memorial service", division: "sound", area: "langa", neededBy: new Date(now + 8 * D).toISOString().slice(0, 10),
    status: "open", createdAt: now - D,
  },
  {
    id: "o-soup-kitchen", authorName: "Sister Grace", title: "Catering for a winter soup-kitchen launch",
    story: "Our church is launching a weekly soup kitchen and would love help catering the opening day for about 80 people.",
    milestone: "Community launch", division: "craft", area: "philippi", neededBy: new Date(now + 15 * D).toISOString().slice(0, 10),
    status: "pending", createdAt: now - 6 * H,
  },
  {
    id: "o-gogo-geyser", authorName: "Thabo (for his gogo)", title: "Geyser repair for an 82-year-old gogo",
    story: "My grandmother has had no hot water for a month through winter. A geyser repair would change her life.",
    milestone: "Safe home", division: "trades", area: "gugulethu", neededBy: new Date(now + 5 * D).toISOString().slice(0, 10),
    status: "sponsored", sponsorBusinessId: "b-volt-solutions", sponsoredAt: now - 3 * D, createdAt: now - 10 * D,
  },
  {
    id: "o-youth-dj-workshop", authorName: "Lunga P.", title: "A first DJ controller for the Langa youth workshop",
    story: "Our Saturday youth group has a safe room and volunteer mentors, but the controller we share has stopped working. A local sound provider could sponsor one beginner workshop and let 12 young people try mixing for the first time.",
    milestone: "Youth skills workshop", division: "sound", area: "langa", neededBy: new Date(now + 18 * D).toISOString().slice(0, 10),
    status: "open", createdAt: now - 3 * D,
  },
  {
    id: "o-kitchen-drive", authorName: "Sister Grace", title: "A Sunday community kitchen drive in Philippi",
    story: "Our volunteer kitchen is preparing a shared Sunday lunch for older neighbours and families. We are looking for one catering partner to help with a hot meal and a short food-safety session for the volunteer team.",
    milestone: "Community kitchen", division: "craft", area: "philippi", neededBy: new Date(now + 10 * D).toISOString().slice(0, 10),
    status: "open", createdAt: now - D,
  },
];

export function buildSeed(): DB {
  return {
    users: [],
    businesses: structuredClone(businesses).map((business, index, list) => ({
      ...business,
      availableToday: index % 2 === 0,
      backupSpec: business.power === "backup" ? "Inverter backup; capacity available on request" : undefined,
      vouchedBy: list.filter((peer) => peer.id !== business.id && peer.badgeStatus === "approved").slice(index % 3, (index % 3) + 2).map((peer) => peer.id),
      hours: business.division === "craft" ? ["Sunday 07:00-11:00 pickup", "Pre-order required"] : business.division === "trades" ? ["Monday-Saturday 08:00-17:00", "Emergency slots by arrangement"] : ["Tuesday-Saturday 09:00-18:00", "Bookings recommended"],
    })),
    outreach: structuredClone(outreach),
    bookings: [],
    quotes: [],
    reservations: [],
    gigAlerts: [],
    notifications: [],
  };
}
