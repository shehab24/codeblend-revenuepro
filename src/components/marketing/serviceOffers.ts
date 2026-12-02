import type { Locale } from "@/lib/i18n/config";
import type { PillarKey } from "./icons";

// Fixed-price service packages shown on the services pages.
// Only /en has prices for now (USD); a locale without an entry shows no pricing.

export type ServiceOffer = {
  id: string;
  name: string;
  price: string;
  /** Small text after the price, e.g. "one-time" or "/month". */
  unit?: string;
  desc: string;
  features: string[];
  /** Highlighted promise shown under the price. */
  guarantee?: string;
  /** Small pill in the card corner. */
  badge?: string;
  /** Name stored on the lead / call booking. */
  lead: string;
  /** Premium/custom work: dark card with a "Book a call" button. */
  custom?: boolean;
  /** Service detail pages this package appears on. */
  pillars: PillarKey[];
};

export type ServicePricing = {
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  detailTitle: string;
  detailHighlight: string;
  from: string;
  getStarted: string;
  bookCall: string;
  offers: ServiceOffer[];
};

const en: ServicePricing = {
  eyebrow: "Pricing",
  title: "Clear starting prices,",
  highlight: "no surprises",
  subtitle: "Pick a package or book a free call. You get a fixed quote before any work starts.",
  detailTitle: "Packages & pricing",
  detailHighlight: "for this service",
  from: "From",
  getStarted: "Get started",
  bookCall: "Book a call",
  offers: [
    {
      id: "speed-fix",
      name: "WordPress Speed Fix",
      price: "$249",
      unit: "one-time",
      desc: "A slow WordPress or WooCommerce site loses visitors and sales. We tune caching, images, scripts and hosting until it's fast.",
      features: [
        "Full PageSpeed & Core Web Vitals audit",
        "Caching, image and script optimization",
        "Before / after speed report",
      ],
      guarantee: "90+ PageSpeed score or your money back",
      badge: "Start here",
      lead: "WordPress Speed Fix",
      pillars: ["wordpress"],
    },
    {
      id: "care-plan",
      name: "Website Care Plan",
      price: "$59–149",
      unit: "/month",
      desc: "Speed, security, backups and updates handled every month, so your site stays fast and never breaks.",
      features: [
        "Core, theme and plugin updates",
        "Daily backups & uptime monitoring",
        "Security hardening & malware scans",
        "Monthly speed check and small fixes",
      ],
      lead: "Website Care Plan",
      pillars: ["wordpress"],
    },
    {
      id: "landing-page",
      name: "Landing Page",
      price: "$499",
      desc: "A focused, high-converting page for coaches, SaaS products and agencies — built to turn ad clicks into leads.",
      features: [
        "Delivered in 5–7 days",
        "Mobile-first, fast-loading design",
        "Lead form or call booking built in",
      ],
      lead: "Landing Page",
      pillars: ["wordpress", "shopify"],
    },
    {
      id: "website",
      name: "WordPress / Shopify Website",
      price: "$1,499",
      desc: "A complete business website or online store, designed around your brand instead of a template.",
      features: [
        "Custom design for your brand",
        "WooCommerce or Shopify store setup",
        "Payments, shipping and SEO basics",
        "Training and launch support",
      ],
      lead: "WordPress / Shopify Website",
      pillars: ["wordpress", "shopify"],
    },
    {
      id: "ai-automation",
      name: "AI Automation",
      price: "$499",
      unit: "per workflow",
      desc: "n8n workflows and AI agents that take repetitive work off your plate and run around the clock.",
      features: [
        "Lead follow-up and CRM sync",
        "Automated reports to email or Slack",
        "AI chatbots for website, WhatsApp & Messenger",
      ],
      lead: "AI Automation Workflow",
      pillars: ["ai"],
    },
    {
      id: "custom-app",
      name: "Next.js / Mobile App",
      price: "Custom quote",
      desc: "Custom web apps, dashboards and mobile apps for products that outgrow a website. Let's scope it together.",
      features: [
        "Next.js web apps & SaaS dashboards",
        "iOS and Android apps",
        "Fixed quote after a discovery call",
      ],
      lead: "Next.js / Mobile App",
      custom: true,
      pillars: ["ai"],
    },
  ],
};

const PRICING: Partial<Record<Locale, ServicePricing>> = { en };

export function getServicePricing(locale: Locale): ServicePricing | null {
  return PRICING[locale] ?? null;
}
