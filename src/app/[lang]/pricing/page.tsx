import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { PricingSectionWithTabs } from "@/components/PricingSectionWithTabs";
import { CtaBand, LogoCloud } from "@/components/marketing/Blocks";
import { Section } from "@/components/marketing/ui";
import { ServicePricingGrid } from "@/components/marketing/ServicePricing";
import { getServicePricing } from "@/components/marketing/serviceOffers";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { ClientLove } from "@/components/home/HomeSections";
import { getTestimonials } from "@/lib/content";
import { SAMPLE_TESTIMONIALS } from "@/content/site";

export async function generateMetadata(props: PageProps<"/[lang]/pricing">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return pageMetadata(lang, "/pricing", t.pricing.meta.title, t.pricing.meta.description);
}

// Service packages first. The SaaS product plans follow on the Bangla site
// only — the products are built for Bangladeshi merchants.
export default async function PricingPage(props: PageProps<"/[lang]/pricing">) {
  const { userId } = await auth();
  const { locale, t } = await getI18n((await props.params).lang);
  const services = getServicePricing(locale);
  // Same rule as the home page: sample reviews only in dev, never on the live site.
  const real = locale === "en" ? await getTestimonials(locale) : [];
  const testimonials = real.length || process.env.NODE_ENV === "production" ? real : SAMPLE_TESTIMONIALS;

  return (
    <div className="min-h-screen bg-white">
      <Section className="!pt-16 md:!pt-24">
        <ServicePricingGrid t={services} offers={services.offers} variant="pricing" as="h1" />
      </Section>

      {locale === "bn" && (
        <div id="products" className="bg-slate-50/70">
          <PricingSectionWithTabs t={t.pricing} locale={locale} isLoggedIn={!!userId} />
        </div>
      )}

      {/* International buyers get client reviews; the Bangladeshi brand logos are for /bn. */}
      {locale === "en" ? (
        <ClientLove h={t.home} items={testimonials} locale={locale} />
      ) : (
        <div className="py-12">
          <LogoCloud label={t.home.logos} />
        </div>
      )}

      <section className="pb-24 md:pb-32">
        <CtaBand
          title={t.serviceDetail.labels.ctaTitle}
          subtitle={t.serviceDetail.labels.ctaSubtitle}
          primary={t.common.cta.bookCall}
          secondary={t.home.finalCta.secondary}
          leadService="Free Consultation"
          bookCall
        />
      </section>
    </div>
  );
}
