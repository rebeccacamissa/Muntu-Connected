import { AnimatedPage } from "@/components/fx/AnimatedPage";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LiveRefresh } from "@/components/ui/LiveRefresh";
import { read } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { complianceFor } from "@/lib/compliance";
import { divisionById } from "@/lib/divisions";
import { areaById } from "@/lib/transport";
import { ClassificationBadge, ComplianceMeter, DIVISION_ICONS, PowerBadge } from "@/components/directory/Badges";
import { FavoriteButton } from "@/components/directory/FavoriteButton";
import { BookingBuilder } from "@/components/directory/BookingBuilder";
import { ShareBusinessCard } from "@/components/directory/ShareBusinessCard";
import { TrustVouches } from "@/components/directory/BusinessCard";
import { BookingRequest } from "@/components/directory/BookingRequest";
import { PreorderTracker } from "@/components/workflows/PreorderTracker";
import { QuoteEstimator } from "@/components/workflows/QuoteEstimator";
import { TravelFeeCalculator } from "@/components/workflows/TravelCalculator";
import { RouteDirector } from "@/components/workflows/RouteDirector";
import { ChevronIcon, MapPinIcon } from "@/components/icons/MuntuIcons";
import { DivisionBand } from "@/components/directory/BusinessCard";
import { Reveal, Stagger, StaggerItem, Stars } from "@/components/fx/Motion";

export async function generateMetadata({ params }: PageProps<"/directory/[id]">): Promise<Metadata> {
  const { id } = await params;
  const b = (await read()).businesses.find((x) => x.id === id);
  return { title: b?.name ?? "Business" };
}

async function BusinessPageContent({ params }: PageProps<"/directory/[id]">) {
  const { id } = await params;
  const [db, user] = await Promise.all([read(), getCurrentUser()]);
  const b = db.businesses.find((x) => x.id === id && x.badgeStatus !== "rejected");
  if (!b) notFound();

  const div = divisionById(b.division);
  const DivIcon = DIVISION_ICONS[b.division];
  const compliance = complianceFor(b, db.outreach);
  const isCustomer = user?.role === "customer" && user.verified;
  const sponsored = db.outreach.filter((o) => o.sponsorBusinessId === b.id);

  return (
    <div className="space-y-6" data-division={b.division}>
      <LiveRefresh />
      <Link href={`/directory?division=${b.division}`} transitionTypes={["nav-back"]} className="group inline-flex items-center gap-1 text-sm font-bold text-div-deep">
        <ChevronIcon dir="left" size={16} className="transition-transform group-hover:-translate-x-1" /> {div.name}
      </Link>

      <header className="card overflow-hidden">
        <DivisionBand b={b} tall />
        <div className="relative space-y-4 p-5 sm:p-7">
          <div className="relative z-10 -mt-12 flex flex-wrap items-center gap-2 sm:-mt-14">
            <span className="rounded-full bg-raised shadow-md"><PowerBadge status={b.power} updatedAt={b.powerUpdatedAt} large /></span>
            <span className="rounded-full bg-raised shadow-md"><ClassificationBadge classification={b.classification} status={b.badgeStatus} /></span>
          </div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="display-heading text-4xl sm:text-5xl">{b.name}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-div-deep"><DivIcon size={18} /> {div.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft"><MapPinIcon size={16} /> {areaById(b.area)?.name}</p>
              <div className="mt-2"><Stars value={b.rating} size={18} /></div>
            </div>
            {isCustomer && <FavoriteButton businessId={b.id} initial={user.favorites.includes(b.id)} />}
          </div>
          {b.tagline && <p className="text-xl font-semibold">{b.tagline}</p>}
          <div className="flex flex-wrap gap-2">
            <BookingBuilder business={b} />
            <ShareBusinessCard business={b} href={`/directory/${b.id}`} />
            <Link href={`/transport?to=${encodeURIComponent(b.area)}`} className="btn btn-ghost">Plan Route to This Business</Link>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          {b.bio && (
            <Reveal><section className="card p-5" data-division={b.division}>
              <h2 className="text-xl font-extrabold">About</h2>
              {b.bio.split(/\n\n+/).map((p, i) => <p key={i} className="mt-2 text-ink-soft">{p}</p>)}
            </section></Reveal>
          )}

          {b.vouchedBy?.length ? (
            <Reveal><section className="card p-5"><TrustVouches peers={b.vouchedBy.flatMap((id) => { const peer = db.businesses.find((candidate) => candidate.id === id && candidate.badgeStatus === "approved"); return peer ? [{ id: peer.id, name: peer.name }] : []; })} /></section></Reveal>
          ) : null}

          <Reveal><section className="card tint-sun p-5">
            <h2 className="text-xl font-extrabold">Services</h2>
            <Stagger as="ul" className="mt-3 space-y-2">
              {b.services.map((s) => (
                <StaggerItem as="li" key={s.name} className="flex items-center justify-between gap-3 rounded-2xl bg-raised px-4 py-3 text-sm shadow-sm">
                  <span className="font-semibold">{s.name}</span>
                  <span className="rounded-full bg-div-solid px-3 py-1 text-xs font-extrabold text-white">from R{s.priceFrom.toLocaleString("en-ZA")}</span>
                </StaggerItem>
              ))}
            </Stagger>
            {isCustomer ? (
              <div className="mt-4"><BookingRequest businessId={b.id} services={b.services} /></div>
            ) : (
              <p className="mt-4 text-sm text-ink-soft"><Link href="/auth" className="font-semibold underline">Log in</Link> as a customer to request a booking, or message them on WhatsApp.</p>
            )}
          </section></Reveal>

          {/* Craft & Culinary: batch pre-orders and pop-up slots */}
          {b.batches?.map((batch) => <PreorderTracker key={batch.id} businessId={b.id} batch={batch} canReserve={Boolean(isCustomer)} />)}

          {/* Trades & Hustle: instant quote estimator */}
          {b.quoteSteps?.length ? (
            <QuoteEstimator businessId={b.id} businessName={b.name} whatsapp={b.whatsapp} steps={b.quoteSteps} travelFee={b.mobile?.enabled ? b.mobile.baseFee : 0} signedInName={user?.verified ? user.name : undefined} />
          ) : null}
        </div>

        <aside className="space-y-6">
          {compliance && (
            <section className="card space-y-3 p-5">
              <h2 className="text-lg font-extrabold">Community commitment</h2>
              <ComplianceMeter c={compliance} celebrate />
              {sponsored.length > 0 && (
                <ul className="space-y-1 text-sm text-ink-soft">
                  {sponsored.slice(0, 3).map((o) => <li key={o.id}>Sponsored: {o.title}</li>)}
                </ul>
              )}
            </section>
          )}
          <TravelFeeCalculator business={b} />
          <section className="card p-5">
            <h2 className="mb-3 text-lg font-extrabold">Getting there</h2>
            <RouteDirector defaultTo={b.area} compact />
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function BusinessPage(props: PageProps<"/directory/[id]">) {
  return (
    <AnimatedPage>
      <BusinessPageContent {...props} />
    </AnimatedPage>
  );
}
