import type { Locale } from "@/lib/i18n/config";
import type { PillarKey } from "./icons";

// Service packages. Cards on the home and services pages describe the service
// without a price; the pricing page shows prices. Bangla packages have no
// price yet (quoted per project) — add `price` to a bn offer to show one.

export type ServiceOffer = {
  id: string;
  name: string;
  price?: string;
  /** Small text after the price, e.g. "one-time" or "/month". */
  unit?: string;
  /** Delivery time shown on pricing cards, e.g. "5–7 days". */
  turnaround?: string;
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
  /** Headline for the price-free cards on the home and services pages. */
  packagesEyebrow: string;
  packagesTitle: string;
  packagesHighlight: string;
  packagesSubtitle: string;
  /** Shown instead of a price when an offer has none. */
  quote: string;
  seePricing: string;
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
  packagesEyebrow: "Services",
  packagesTitle: "Everything you need to",
  packagesHighlight: "grow online",
  packagesSubtitle: "From a quick speed fix to a full custom app. Every project gets a fixed quote before work starts.",
  quote: "Fixed quote",
  seePricing: "See pricing",
  detailTitle: "Packages & pricing",
  detailHighlight: "for this service",
  from: "From",
  getStarted: "Get started",
  bookCall: "Book a call",
  offers: [
    {
      id: "speed-fix",
      name: "WordPress Speed Fix",
      price: "$150",
      unit: "one-time",
      // TODO(owner): confirm delivery times below.
      turnaround: "2–3 days",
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
      price: "$180",
      turnaround: "5–7 days",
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
      name: "WordPress Website",
      price: "$499",
      turnaround: "2–3 weeks",
      desc: "A complete business website or WooCommerce store, designed around your brand instead of a template.",
      features: [
        "Custom design for your brand",
        "WooCommerce store setup if you sell online",
        "Payments, shipping and SEO basics",
        "Training and launch support",
      ],
      lead: "WordPress Website",
      pillars: ["wordpress"],
    },
    {
      id: "shopify",
      name: "Shopify Store",
      price: "$799",
      turnaround: "2–3 weeks",
      desc: "A Shopify store set up and designed to sell, with the apps, payments and shipping it needs.",
      features: [
        "Custom theme design for your brand",
        "Products, collections and checkout set up",
        "Payments, shipping and essential apps",
        "Training and launch support",
      ],
      lead: "Shopify Store",
      pillars: ["shopify"],
    },
    {
      id: "ai-automation",
      name: "AI Automation",
      // No fixed price: every workflow is quoted after a short call.
      price: "Custom quote",
      desc: "n8n workflows and AI agents that take repetitive work off your plate and run around the clock.",
      features: [
        "Lead follow-up and CRM sync",
        "Automated reports to email or Slack",
        "AI chatbots for website, WhatsApp & Messenger",
      ],
      lead: "AI Automation Workflow",
      custom: true,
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
    {
      id: "email-setup",
      name: "Professional Email Setup",
      price: "$49",
      unit: "one-time",
      turnaround: "1–2 days",
      desc: "Custom business email that actually reaches inboxes. No more order emails going to spam.",
      features: [
        "Business email (info@, support@, etc.)",
        "SPF, DKIM & DMARC configured",
        "Works with WordPress, WooCommerce & apps",
        "Spam-free delivery guaranteed",
      ],
      badge: "Add-on",
      lead: "Professional Email Setup",
      pillars: ["wordpress", "shopify"],
    },
  ],
};

const bn: ServicePricing = {
  eyebrow: "সার্ভিস প্যাকেজ",
  title: "আপনার প্রজেক্টের জন্য",
  highlight: "ফিক্সড কোট",
  subtitle: "প্রজেক্ট অনুযায়ী দাম ঠিক হয়। কাজ শুরুর আগেই ফিক্সড কোট পাবেন — কোনো লুকানো খরচ নেই।",
  packagesEyebrow: "সার্ভিস",
  packagesTitle: "অনলাইনে ব্যবসা বাড়াতে",
  packagesHighlight: "যা যা দরকার",
  packagesSubtitle: "ছোট স্পিড ফিক্স থেকে পুরো কাস্টম অ্যাপ পর্যন্ত। প্রতিটি প্রজেক্টে কাজ শুরুর আগেই ফিক্সড কোট।",
  quote: "ফিক্সড কোট",
  seePricing: "প্রাইসিং দেখুন",
  detailTitle: "প্যাকেজ",
  detailHighlight: "এই সার্ভিসের জন্য",
  from: "শুরু",
  getStarted: "কোট নিন",
  bookCall: "কল বুক করুন",
  offers: [
    {
      id: "speed-fix",
      name: "ওয়ার্ডপ্রেস স্পিড ফিক্স",
      desc: "স্লো ওয়ার্ডপ্রেস বা উকমার্স সাইটে ভিজিটর ও সেল দুটোই কমে। ক্যাশিং, ইমেজ, স্ক্রিপ্ট ও হোস্টিং ঠিক করে আমরা সাইট ফাস্ট করে দিই।",
      features: [
        "পুরো PageSpeed ও Core Web Vitals অডিট",
        "ক্যাশিং, ইমেজ ও স্ক্রিপ্ট অপটিমাইজেশন",
        "আগে / পরের স্পিড রিপোর্ট",
      ],
      guarantee: "৯০+ PageSpeed স্কোর, নইলে টাকা ফেরত",
      badge: "এখান থেকে শুরু করুন",
      lead: "WordPress Speed Fix",
      pillars: ["wordpress"],
    },
    {
      id: "care-plan",
      name: "ওয়েবসাইট কেয়ার প্ল্যান",
      unit: "মাসিক",
      desc: "স্পিড, সিকিউরিটি, ব্যাকআপ আর আপডেট — প্রতি মাসে আমরা দেখি, যাতে সাইট সবসময় ফাস্ট থাকে আর কখনো বন্ধ না হয়।",
      features: [
        "কোর, থিম ও প্লাগিন আপডেট",
        "ডেইলি ব্যাকআপ ও আপটাইম মনিটরিং",
        "সিকিউরিটি ও ম্যালওয়্যার স্ক্যান",
        "মাসিক স্পিড চেক ও ছোট ফিক্স",
      ],
      lead: "Website Care Plan",
      pillars: ["wordpress"],
    },
    {
      id: "landing-page",
      name: "ল্যান্ডিং পেজ",
      desc: "অ্যাডের ক্লিককে অর্ডার বা লিডে পরিণত করার জন্য বানানো ফোকাসড, হাই-কনভার্টিং পেজ।",
      features: [
        "৫–৭ দিনে ডেলিভারি",
        "মোবাইল-ফার্স্ট, দ্রুত লোড হওয়া ডিজাইন",
        "অর্ডার ফর্ম বা কল বুকিং সহ",
      ],
      lead: "Landing Page",
      pillars: ["wordpress", "shopify"],
    },
    {
      id: "website",
      name: "ওয়ার্ডপ্রেস / শপিফাই ওয়েবসাইট",
      desc: "টেমপ্লেট নয় — আপনার ব্র্যান্ডের জন্য ডিজাইন করা পুরো বিজনেস ওয়েবসাইট বা অনলাইন স্টোর।",
      features: [
        "আপনার ব্র্যান্ড অনুযায়ী কাস্টম ডিজাইন",
        "উকমার্স বা শপিফাই স্টোর সেটআপ",
        "পেমেন্ট, ডেলিভারি ও SEO বেসিক",
        "ট্রেনিং ও লঞ্চ সাপোর্ট",
      ],
      lead: "WordPress / Shopify Website",
      pillars: ["wordpress", "shopify"],
    },
    {
      id: "ai-automation",
      name: "AI অটোমেশন",
      unit: "প্রতি ওয়ার্কফ্লো",
      desc: "n8n ওয়ার্কফ্লো আর AI এজেন্ট, যা বারবার করা কাজগুলো আপনার হয়ে ২৪ ঘণ্টা করে দেয়।",
      features: [
        "লিড ফলো-আপ ও CRM সিঙ্ক",
        "ইমেইল বা স্ল্যাকে অটোমেটিক রিপোর্ট",
        "ওয়েবসাইট, হোয়াটসঅ্যাপ ও মেসেঞ্জারে AI চ্যাটবট",
      ],
      lead: "AI Automation Workflow",
      pillars: ["ai"],
    },
    {
      id: "custom-app",
      name: "Next.js / মোবাইল অ্যাপ",
      price: "কাস্টম কোট",
      desc: "ওয়েবসাইটের চেয়ে বড় প্রজেক্টের জন্য কাস্টম ওয়েব অ্যাপ, ড্যাশবোর্ড ও মোবাইল অ্যাপ। চলুন একসাথে প্ল্যান করি।",
      features: [
        "Next.js ওয়েব অ্যাপ ও SaaS ড্যাশবোর্ড",
        "iOS ও Android অ্যাপ",
        "ডিসকভারি কলের পর ফিক্সড কোট",
      ],
      lead: "Next.js / Mobile App",
      custom: true,
      pillars: ["ai"],
    },
    {
      id: "email-setup",
      name: "প্রফেশনাল ইমেইল সেটআপ",
      price: "৳৫,০০০",
      unit: "এককালীন",
      turnaround: "১–২ দিন",
      desc: "আপনার ডোমেইনে বিজনেস ইমেইল যা স্প্যামে যায় না। অর্ডার নোটিফিকেশন সবসময় ইনবক্সে পৌঁছাবে।",
      features: [
        "বিজনেস ইমেইল (info@, support@ ইত্যাদি)",
        "SPF, DKIM ও DMARC কনফিগার",
        "WordPress, WooCommerce ও অ্যাপে কাজ করে",
        "স্প্যাম-ফ্রি ডেলিভারি গ্যারান্টি",
      ],
      badge: "অ্যাড-অন",
      lead: "Professional Email Setup",
      pillars: ["wordpress", "shopify"],
    },
  ],
};

const PRICING: Record<Locale, ServicePricing> = { en, bn };

export function getServicePricing(locale: Locale): ServicePricing {
  return PRICING[locale];
}

/** The main package for each service: its price is the "from $X" shown for that service. */
const PILLAR_OFFER: Record<PillarKey, string> = {
  wordpress: "website",
  shopify: "shopify",
  ai: "ai-automation",
};

/**
 * Starting price of a service's main package, e.g. "$499", for "from $X" labels.
 * Returns undefined when that package has no number (e.g. "Custom quote").
 */
export function startingPrice(locale: Locale, pillar: PillarKey): string | undefined {
  const offer = pillarOffer(locale, pillar);
  return offer?.price && /\d/.test(offer.price) ? offer.price : undefined;
}

/** The main package for a service in this locale, if it has one. */
export function pillarOffer(locale: Locale, pillar: PillarKey): ServiceOffer | undefined {
  return PRICING[locale].offers.find((o) => o.id === PILLAR_OFFER[pillar]);
}
