import { ArrowRightIcon, CalendarDaysIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { LeadCTAButton } from "@/components/LeadPopup";
import { BTN, CARD, CheckList, Container, SectionHeading } from "./ui";
import type { ServiceOffer, ServicePricing } from "./serviceOffers";

const GRID: Record<number, string> = {
  1: "mx-auto max-w-md",
  2: "mx-auto max-w-4xl md:grid-cols-2",
  3: "md:grid-cols-2 lg:grid-cols-3",
  4: "md:grid-cols-2 xl:grid-cols-4",
};

function OfferCard({ offer, t }: { offer: ServiceOffer; t: ServicePricing }) {
  const dark = !!offer.custom;
  return (
    <div
      className={`cb-reveal relative flex flex-col p-7 ${
        dark ? "rounded-3xl bg-slate-950 text-white ring-1 ring-slate-800" : CARD
      } ${offer.badge ? "ring-2 !ring-emerald-500/60" : ""}`}
    >
      {offer.badge && (
        <span className="absolute -top-3 left-7 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 shadow-sm">
          {offer.badge}
        </span>
      )}

      <h3 className={`text-lg font-semibold tracking-tight ${dark ? "text-white" : "text-slate-950"}`}>{offer.name}</h3>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
        {!offer.custom && <span className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>{t.from}</span>}
        <span className={`text-3xl font-semibold tracking-[-0.03em] ${dark ? "text-white" : "text-slate-950"}`}>{offer.price}</span>
        {offer.unit && <span className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>{offer.unit}</span>}
      </div>

      {offer.guarantee && (
        <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-100">
          <ShieldCheckIcon className="h-4 w-4 shrink-0" /> {offer.guarantee}
        </p>
      )}

      <p className={`mt-4 text-sm leading-relaxed ${dark ? "text-slate-400" : "text-slate-600"}`}>{offer.desc}</p>
      <CheckList items={offer.features} dark={dark} className="mb-8 mt-6 text-sm" />

      <div className="mt-auto">
        {offer.custom ? (
          <LeadCTAButton serviceType={offer.lead} bookCall className={`${BTN.accent} w-full`}>
            <CalendarDaysIcon className="h-4 w-4" /> {t.bookCall}
          </LeadCTAButton>
        ) : (
          <LeadCTAButton serviceType={offer.lead} className={`${offer.badge ? BTN.primary : BTN.secondary} w-full`}>
            {t.getStarted} <ArrowRightIcon className="h-4 w-4" />
          </LeadCTAButton>
        )}
      </div>
    </div>
  );
}

// Pricing cards for the services index (all packages) or a service detail page
// (packages filtered to that pillar, with the detail headline).
export function ServicePricingGrid({
  t,
  offers,
  variant = "index",
}: {
  t: ServicePricing;
  offers: ServiceOffer[];
  variant?: "index" | "detail";
}) {
  if (offers.length === 0) return null;
  const detail = variant === "detail";
  return (
    <Container>
      <SectionHeading
        eyebrow={t.eyebrow}
        title={detail ? t.detailTitle : t.title}
        highlight={detail ? t.detailHighlight : t.highlight}
        subtitle={t.subtitle}
      />
      <div className={`grid gap-6 pt-3 ${GRID[offers.length] ?? GRID[3]}`}>
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} t={t} />
        ))}
      </div>
    </Container>
  );
}
