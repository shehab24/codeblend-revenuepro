// Homepage media and case studies. Edit this file to change them.

/**
 * The homepage video ("The film" section).
 * - Self-hosted: put the file in /public/video/ and set src to "/video/codeblend.mp4".
 * - YouTube: set src to the normal YouTube link (https://www.youtube.com/watch?v=...).
 * poster is the still image shown before it plays (optional, e.g. "/video/poster.jpg").
 * While src is empty the section is hidden on the live site and shows a placeholder in dev.
 */
export const HOME_VIDEO: { src: string; poster?: string; duration?: string } = {
  src: "/video/codeblend-brand-film.mp4",
  duration: "0:42",
};

export type CaseStudy = {
  /** Section headline, e.g. "How a Shopify store doubled orders in 60 days." */
  headline: string;
  /** Small pill, e.g. "Shopify store · 3 weeks". */
  label: string;
  client: string;
  summary: string;
  /** 2–4 real results, e.g. { value: "2.3x", label: "more orders in 60 days" }. */
  metrics: { value: string; label: string }[];
  /** Screenshot shown beside the text (in /public or an https URL). */
  image?: string;
  /** Full write-up, e.g. a blog post: "/blog/my-case-study". */
  href?: string;
};

/**
 * Case studies shown on the homepage, newest first. Only add real projects with
 * real numbers. The section is hidden while this list is empty.
 */
export const CASE_STUDIES: { en: CaseStudy[]; bn: CaseStudy[] } = {
  en: [],
  bn: [],
};

export type WorkItem = {
  name: string;
  /** e.g. "Fashion e-commerce" */
  industry: string;
  /** e.g. "Shopify", "WordPress", "Next.js" */
  platform: string;
  url: string;
  /** Screenshot of the live site (in /public, e.g. "/work/brand.jpg", or an https URL), 16:10. */
  image: string;
};

/**
 * Homepage "work" strip. Add real client sites with a screenshot each; while
 * this is empty, the strip shows the client logos from Dashboard → Showcase.
 */
export const WORK: WorkItem[] = [];

/**
 * DEV PREVIEW ONLY: sample reviews so the reviews section can be designed
 * before real ones exist. They never render in production (see page.tsx),
 * because invented reviews on a live site mislead buyers and break consumer
 * law (e.g. the FTC rule on fake reviews). Add real ones in Dashboard → Testimonials.
 */
export const SAMPLE_TESTIMONIALS = [
  { id: "sample-1", name: "Hannah Whitaker", role: "Founder", company: "Northbridge Coaching, UK", avatarUrl: null, rating: 5, service: "Landing page", sourceUrl: null, quote: "CodeBlend had our landing page live in a week. They asked the right questions up front, shared a clear design before building, and we started seeing leads right away." },
  { id: "sample-2", name: "David Kowalski", role: "Owner", company: "Harbor & Pine Goods, USA", avatarUrl: null, rating: 5, service: "Shopify store", sourceUrl: null, quote: "Clear pricing up front and daily progress updates. They got our store ready ahead of launch without any guesswork." },
  { id: "sample-3", name: "Callum Reid", role: "Director", company: "Southern Cross Studio, Australia", avatarUrl: null, rating: 5, service: "White-label WordPress", sourceUrl: null, quote: "We hand over our Figma files and get clean, accurate WordPress builds. Whenever something isn't clear, they ask instead of assuming." },
  { id: "sample-4", name: "Lukas Weber", role: "Marketing Lead", company: "MetricFlow Systems, Germany", avatarUrl: null, rating: 5, service: "WordPress Speed Fix", sourceUrl: null, quote: "Our WordPress site went from slow to fast in two days, complete with a clear before-and-after breakdown of every change." },
  { id: "sample-5", name: "Tariq Al-Mansoori", role: "CEO", company: "Gulfline Advisory, UAE", avatarUrl: null, rating: 5, service: "AI automation", sourceUrl: null, quote: "Enquiries now get fast replies and our CRM stays updated automatically. CodeBlend set it up cleanly and stayed around to fine-tune it." },
  { id: "sample-6", name: "Chloe Tremblay", role: "Founder", company: "Boreal Botanics, Canada", avatarUrl: null, rating: 5, service: "WordPress website", sourceUrl: null, quote: "Fast, careful, and easy to work with. Our team can edit pages on our own now, and they're still quick to help whenever we need something." },
];

/** Social / profile links shown in the footer "Connect" column. */
export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/144234981/" },
  { label: "Shehab on LinkedIn", href: "https://www.linkedin.com/in/shehab-mahamud-sabbir/" },
];
