import {
  ArrowRightIcon,
  BoltIcon,
  CalendarDaysIcon,
  CodeBracketSquareIcon,
  CpuChipIcon,
  GlobeAltIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { LeadCTAButton } from "@/components/LeadPopup";
import { BTN, CARD, CheckList, Container, IconBadge, SectionHeading, type Tone } from "./ui";
import type { ServiceOffer, ServicePricing } from "./serviceOffers";

const GRID: Record<number, string> = {
  1: "mx-auto max-w-md",
  2: "mx-auto max-w-4xl md:grid-cols-2",
  3: "md:grid-cols-2 lg:grid-cols-3",
  4: "md:grid-cols-2 xl:grid-cols-4",
};

const OFFER_ICON: Record<string, { icon: typeof BoltIcon; tone: Tone }> = {
  "speed-fix": { icon: BoltIcon, tone: "emerald" },
  "care-plan": { icon: WrenchScrewdriverIcon, tone: "teal" },
  "landing-page": { icon: RocketLaunchIcon, tone: "lime" },
  website: { icon: GlobeAltIcon, tone: "blue" },
  shopify: { icon: GlobeAltIcon, tone: "emerald" },
  "ai-automation": { icon: CpuChipIcon, tone: "violet" },
  "custom-app": { icon: CodeBracketSquareIcon, tone: "emerald" },
};

function OfferCard({ offer, t, showPrice }: { offer: ServiceOffer; t: ServicePricing; showPrice: boolean }) {
  const dark = !!offer.custom;
  const meta = OFFER_ICON[offer.id];
  const Icon = meta?.icon ?? BoltIcon;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  return (
    <div
      className={`cb-reveal relative flex flex-col p-7 ${
        dark ? "rounded-3xl bg-brand-900 text-white ring-1 ring-slate-800" : CARD
      } ${offer.badge ? "ring-2 !ring-brand-500/60" : ""}`}
    >
      {offer.badge && (
        <span className="absolute -top-3 left-7 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-ink shadow-sm">
          {offer.badge}
        </span>
      )}

      <div className="flex items-center gap-3">
        {!showPrice &&
          (dark ? (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-400/10 ring-1 ring-brand-400/25">
              <Icon className="h-5 w-5 text-brand-300" />
            </span>
          ) : (
            <IconBadge tone={meta?.tone ?? "emerald"}><Icon className="h-5 w-5" /></IconBadge>
          ))}
        <h3 className={`text-lg font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>{offer.name}</h3>
      </div>

      {showPrice && (
        <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
          {offer.price ? (
            <>
              {!offer.custom && <span className={`text-sm ${muted}`}>{t.from}</span>}
              <span className={`text-3xl font-semibold tracking-[-0.03em] ${dark ? "text-white" : "text-ink"}`}>{offer.price}</span>
            </>
          ) : (
            <span className={`text-2xl font-semibold tracking-[-0.02em] ${dark ? "text-white" : "text-ink"}`}>{t.quote}</span>
          )}
          {offer.unit && <span className={`text-sm ${muted}`}>{offer.unit}</span>}
        </div>
      )}

      {offer.guarantee && (
        <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-800 ring-1 ring-brand-100">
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

// Service package cards.
//  - "index": all packages, described without prices (home + services pages).
//  - "detail": the packages for one service page, without prices.
//  - "pricing": all packages with prices (the /pricing page).
export function ServicePricingGrid({
  t,
  offers,
  variant = "index",
  as,
}: {
  t: ServicePricing;
  offers: ServiceOffer[];
  variant?: "index" | "detail" | "pricing";
  as?: "h1" | "h2";
}) {
  if (offers.length === 0) return null;
  const showPrice = variant === "pricing";
  const heading =
    variant === "pricing"
      ? { eyebrow: t.eyebrow, title: t.title, highlight: t.highlight, subtitle: t.subtitle }
      : variant === "detail"
        ? { eyebrow: t.packagesEyebrow, title: t.detailTitle, highlight: t.detailHighlight, subtitle: t.packagesSubtitle }
        : { eyebrow: t.packagesEyebrow, title: t.packagesTitle, highlight: t.packagesHighlight, subtitle: t.packagesSubtitle };
  return (
    <Container>
      <SectionHeading as={as} {...heading} />
      <div className={`grid gap-6 pt-3 ${GRID[offers.length] ?? GRID[3]}`}>
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} t={t} showPrice={showPrice} />
        ))}
      </div>
    </Container>
  );
}
