import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { getServicePricing } from "@/components/marketing/serviceOffers";
import {
  About,
  Automation,
  Blog,
  CaseStudies,
  ClientLove,
  ContactBand,
  FaqSection,
  Film,
  Hero,
  HowItWorks,
  Pricing,
  Services,
  Work,
} from "@/components/home/HomeSections";
import { CASE_STUDIES, SAMPLE_TESTIMONIALS } from "@/content/site";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getPosts, getTestimonials } from "@/lib/content";

export async function generateMetadata(props: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return pageMetadata(lang, "", t.home.meta.title, t.home.meta.description);
}

export default async function Home(props: PageProps<"/[lang]">) {
  const { userId } = await auth();
  const { locale, t } = await getI18n((await props.params).lang);
  const h = t.home;
  const pricing = getServicePricing(locale);
  const [realTestimonials, posts] = await Promise.all([getTestimonials(locale), getPosts(locale, 3)]);
  // Sample reviews only in local development, never on the live site.
  const testimonials = realTestimonials.length || process.env.NODE_ENV === "production" ? realTestimonials : SAMPLE_TESTIMONIALS;

  // FAQ answers name prices from the one price config (serviceOffers.ts).
  const price = (id: string) => pricing.offers.find((o) => o.id === id)?.price ?? "";
  const fill = (text: string) =>
    text
      .replace("{speed}", price("speed-fix"))
      .replace("{landing}", price("landing-page"))
      .replace("{website}", price("website"))
      .replace("{shopify}", price("shopify"))
      .replace("{care}", price("care-plan").split("–")[0]);
  const faq = h.faqItems.map((i) => ({ q: i.q, a: fill(i.a) }));
  const heroParam = (await props.searchParams).hero;
  const heroProps = {
    h,
    locale,
    loggedIn: !!userId,
    dashboardLabel: t.common.cta.openDashboard,
    testimonials,
    ticker: [...pricing.offers.map((o) => o.name), ...h.hero.trust],
    landing: pricing.offers.find((o) => o.id === "landing-page"),
    // /en defaults to version B (old version A still previewable at /en?hero=a).
    // /bn keeps version A until its own redesign.
    variant: heroParam === "a" || (locale !== "en" && heroParam !== "b") ? ("a" as const) : ("b" as const),
  };

  if (locale === "en" && heroProps.variant === "b") {
    // Version B (the /en default): numanwebs-style order with our content.
    return (
      <div className="w-full overflow-x-clip bg-white text-ink">
        <Hero {...heroProps} />
        <Film h={h} />
        <HowItWorks h={h} />
        <Services h={h} pricing={pricing} />
        <Work h={h} logos={false} />
        <Pricing h={h} pricing={pricing} />
        <Automation h={h} offer={pricing.offers.find((o) => o.id === "ai-automation")} from={pricing.from} />
        <CaseStudies h={h} items={CASE_STUDIES[locale]} />
        <ClientLove h={h} items={testimonials} locale={locale} />
        <Blog t={t.blog} posts={posts} locale={locale} />
        <FaqSection h={h} items={faq} subtitle={t.common.faqAside.subtitle} />
        <ContactBand h={h} contact={t.contact} />
      </div>
    );
  }

  if (locale === "en") {
    // English: services for international clients (PRODUCT.md).
    return (
      <div className="w-full overflow-x-clip bg-white text-ink">
        <Hero {...heroProps} />
        {/* International proof: reviews and client-site screenshots, not Bangladeshi logos. */}
        <ClientLove h={h} items={testimonials} locale={locale} />
        <Work h={h} logos={false} />
        <Services h={h} pricing={pricing} />
        <About h={h} />
        <HowItWorks h={h} />
        <Pricing h={h} pricing={pricing} />
        <CaseStudies h={h} items={CASE_STUDIES[locale]} />
        <Blog t={t.blog} posts={posts} locale={locale} />
        <FaqSection h={h} items={faq} subtitle={t.common.faqAside.subtitle} />
        <ContactBand h={h} contact={t.contact} />
      </div>
    );
  }

  // Bangla: rebuilt product-first in Phase 3; same sections for now.
  return (
    <div className="w-full overflow-x-clip bg-white text-ink">
      <Hero {...heroProps} />
      <Work h={h} />
      <About h={h} />
      <Film h={h} />
      <HowItWorks h={h} />
      <Pricing h={h} pricing={pricing} />
      <Automation h={h} offer={pricing.offers.find((o) => o.id === "ai-automation")} from={pricing.from} />
      <CaseStudies h={h} items={CASE_STUDIES[locale]} />
      <ClientLove h={h} items={testimonials} locale={locale} />
      <Blog t={t.blog} posts={posts} locale={locale} />
      <FaqSection h={h} items={faq} subtitle={t.common.faqAside.subtitle} />
      <ContactBand h={h} contact={t.contact} />
    </div>
  );
}
