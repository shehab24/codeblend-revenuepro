// Homepage sections, "Studio Light" system (DESIGN.md).
// /en order: hero → work → services → about → process → pricing → case studies
// → reviews → blog → FAQ → quote. Grounds: white, ink ticker, mint process and
// reviews, deep-green closing panel.
import Link from "@/components/marketing/LocaleLink";
import { FilmPlayer } from "./FilmPlayer";
import { ArrowRightIcon, ArrowUpRightIcon, CalendarDaysIcon, CheckCircleIcon, CheckIcon, ClockIcon, PlusIcon } from "@heroicons/react/24/outline";
import { PlayIcon, StarIcon } from "@heroicons/react/20/solid";
import { LeadCTAButton } from "@/components/LeadPopup";
import { ContactForm } from "@/app/[lang]/contact/ContactForm";
import { BlogCards } from "@/components/marketing/BlogCards";
import { Container } from "@/components/marketing/ui";
import { WHATSAPP_URL } from "@/components/marketing/icons";
import { prisma } from "@/lib/prisma";
import { RatingSummary, averageRating, type TestimonialCardData } from "@/components/marketing/Testimonials";
import type { ServiceOffer, ServicePricing } from "@/components/marketing/serviceOffers";
import { HOME_VIDEO, WORK, type CaseStudy } from "@/content/site";
import type { PostSummary } from "@/lib/content";
import { localizeDigits, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type Home = Dictionary["home"];

// ─── Design tokens (DESIGN.md) ───────────────────────────────────────────────
export const DBTN = {
  primary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-ink px-6 text-[0.9375rem] font-semibold text-white transition duration-150 ease-out-expo hover:bg-brand-700 active:scale-[0.97] cursor-pointer",
  secondary:
    "inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-white px-6 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition duration-150 ease-out-expo hover:bg-brand-50 active:scale-[0.97] cursor-pointer",
  // On ink / deep-green grounds.
  light:
    "inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-white px-6 text-[0.9375rem] font-semibold text-ink transition duration-150 ease-out-expo hover:bg-brand-100 active:scale-[0.97] cursor-pointer",
  ghost:
    "inline-flex h-12 items-center justify-center gap-2 rounded-pill px-6 text-[0.9375rem] font-semibold text-white ring-1 ring-white/30 transition duration-150 ease-out-expo hover:bg-white/10 active:scale-[0.97] cursor-pointer",
};

/** Section heading: no eyebrow label; the highlight is the green italic phrase. */
function Heading({
  title,
  highlight,
  subtitle,
  align = "center",
  dark = false,
  className = "",
}: {
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: "center" | "left";
  dark?: boolean;
  className?: string;
}) {
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} ${className}`}>
      <h2 className={`font-display text-h2 font-semibold text-balance ${dark ? "text-white" : "text-ink"}`}>
        {title} {highlight && <em className="cb-em">{highlight}</em>}
      </h2>
      {subtitle && <p className={`mt-5 text-lead text-pretty ${dark ? "text-white/70" : "text-body"} ${center ? "mx-auto max-w-2xl" : ""}`}>{subtitle}</p>}
    </div>
  );
}

function Stars({ rating, className = "h-4 w-4", dark = false }: { rating: number; className?: string; dark?: boolean }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} className={`${className} ${i < rating ? "text-amber-400" : dark ? "text-white/20" : "text-slate-200"}`} />
      ))}
    </span>
  );
}

/** "**word**" → highlighted spans. */
function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith("**") ? (
          <span key={i} className="text-ink">{part.slice(2, -2)}</span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

// ─── Hero (white, like the live site: copy left, live-automation card right,
// stats row; ink headline + brand-green highlight) ───────────────────────────

// Hero button pair (DESIGN.md §6): ink primary, white secondary, 52px tall.
const HBTN = {
  primary:
    "inline-flex h-[52px] items-center justify-center gap-2 rounded-pill bg-ink px-7 text-[0.9375rem] font-semibold text-white transition duration-150 ease-out-expo hover:bg-brand-700 active:scale-[0.97] cursor-pointer",
  secondary:
    "inline-flex h-[52px] items-center justify-center gap-2 rounded-pill bg-white px-7 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition duration-150 ease-out-expo hover:bg-brand-50 active:scale-[0.97]",
};

export function Hero({
  h,
  locale,
  loggedIn,
  dashboardLabel,
  testimonials,
  ticker,
  landing,
  variant = "a",
}: {
  h: Home;
  locale: Locale;
  loggedIn: boolean;
  dashboardLabel: string;
  testimonials: TestimonialCardData[];
  ticker: string[];
  /** The landing-page package: its price is shown on the build card. */
  landing?: ServiceOffer;
  /** "a" (default) or "b" (preview with ?hero=b). */
  variant?: "a" | "b";
}) {
  const b = h.hero.build;
  return (
    <section className="relative">
      <div className="relative overflow-hidden bg-white">
        {/* One soft glow behind the build card; no grid, no shapes. */}
        <div className={`pointer-events-none absolute h-[34rem] w-[44rem] rounded-full bg-brand-100/70 blur-3xl ${variant === "b" ? "left-1/2 top-24 -translate-x-1/2" : "right-[-10rem] top-10"}`} />

        {variant === "b" ? (
          // Variation B (numanwebs-style pattern, our words): outcome headline with
          // one italic time, price in the subline, quote button, reply promise,
          // trust line, all centred.
          <Container className="relative flex flex-col items-center pb-20 pt-14 text-center md:pb-28 md:pt-20">
            <div className="cb-enter flex flex-col items-center">
              <p style={{ "--i": 0 } as React.CSSProperties} className="inline-flex items-center gap-2 rounded-pill bg-white px-3.5 py-1.5 text-[0.8125rem] font-semibold text-ink ring-1 ring-line">
                <span className="cb-live-dot h-2 w-2 rounded-full bg-brand-500" />
                {h.hero.available}
              </p>
              <h1 style={{ "--i": 1 } as React.CSSProperties} className="mt-7 max-w-[15ch] font-display text-[clamp(3rem,1.2rem+6.4vw,7.25rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-ink text-balance">
                {h.hero.b.titleA} <em className="cb-em">{h.hero.b.em}</em>
                {h.hero.b.titleB && <> {h.hero.b.titleB}</>}
              </h1>
              <p style={{ "--i": 2 } as React.CSSProperties} className="mt-6 max-w-[38rem] text-lead text-body text-pretty">
                {h.hero.b.subtitle.replace("{price}", landing?.price ?? "")}
              </p>
              <div style={{ "--i": 3 } as React.CSSProperties} className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                {loggedIn ? (
                  <Link href="/dashboard" className={HBTN.primary}>
                    {dashboardLabel} <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                ) : (
                  <LeadCTAButton serviceType="Free Quote" className={HBTN.primary}>
                    {h.hero.b.primary} <ArrowRightIcon className="h-4 w-4" />
                  </LeadCTAButton>
                )}
                <a href="#pricing" className={HBTN.secondary}>
                  {h.hero.secondary}
                </a>
              </div>
              <p style={{ "--i": 3 } as React.CSSProperties} className="mt-4 text-sm text-muted">{h.hero.b.reply}</p>
              <div style={{ "--i": 4 } as React.CSSProperties} className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-body">
                {testimonials.length > 0 && <RatingSummary items={testimonials} template={h.hero.rating} locale={locale} />}
                <span className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 text-brand-500" strokeWidth={2.5} />
                  {h.hero.b.launched}
                </span>
              </div>
            </div>
          </Container>
        ) : (
        <Container className="relative grid items-center gap-14 pb-16 pt-12 md:pt-20 lg:grid-cols-12 lg:gap-10 lg:pb-24">
          <div className="cb-enter lg:col-span-7">
            <p style={{ "--i": 0 } as React.CSSProperties} className="inline-flex items-center gap-2 rounded-pill bg-white px-3.5 py-1.5 text-[0.8125rem] font-semibold text-ink ring-1 ring-line">
              <span className="cb-live-dot h-2 w-2 rounded-full bg-brand-500" />
              {h.hero.available}
            </p>

            <h1 style={{ "--i": 1 } as React.CSSProperties} className="mt-6 font-display text-display font-semibold text-ink text-balance">
              {h.hero.titleA} <em className="cb-em">{h.hero.em}</em>
              {h.hero.titleB && <> {h.hero.titleB}</>}
            </h1>
            <p style={{ "--i": 2 } as React.CSSProperties} className="mt-6 max-w-[36rem] text-lead text-body text-pretty">
              {h.hero.subtitle}
            </p>

            <div style={{ "--i": 3 } as React.CSSProperties} className="mt-9 flex flex-col gap-3 sm:flex-row">
              {loggedIn ? (
                <Link href="/dashboard" className={HBTN.primary}>
                  {dashboardLabel} <ArrowRightIcon className="h-4 w-4" />
                </Link>
              ) : (
                <LeadCTAButton serviceType="Free Quote" className={HBTN.primary}>
                  {h.hero.primary} <ArrowRightIcon className="h-4 w-4" />
                </LeadCTAButton>
              )}
              <Link href="/pricing" className={HBTN.secondary}>
                {h.hero.secondary}
              </Link>
            </div>
            <p style={{ "--i": 3 } as React.CSSProperties} className="mt-4 text-sm text-muted">{h.hero.reply}</p>

            <ul style={{ "--i": 4 } as React.CSSProperties} className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-6 text-sm text-body">
              {testimonials.length > 0 && (
                <li>
                  <RatingSummary items={testimonials} template={h.hero.rating} locale={locale} />
                </li>
              )}
              {h.hero.proof.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 text-brand-500" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Build card: what a fixed-price project looks like, day by day. */}
          <div className="cb-enter lg:col-span-5">
            <div style={{ "--i": 2 } as React.CSSProperties} className="rounded-card border border-line bg-white p-6 shadow-lift sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-semibold text-ink">{b.title}</p>
                  {landing?.price && (
                    <p className="mt-0.5 text-sm text-muted">
                      Fixed price <span className="font-semibold text-ink">{landing.price}</span>
                    </p>
                  )}
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                  <span className="cb-live-dot h-1.5 w-1.5 rounded-full bg-brand-500" />
                  {b.status}
                </span>
              </div>

              <ol className="relative mt-6">
                {b.steps.map((step, i) => {
                  const done = i < b.current;
                  const now = i === b.current;
                  const last = i === b.steps.length - 1;
                  return (
                    <li key={step.day} className="relative grid grid-cols-[1.75rem_1fr] gap-x-4 pb-5 last:pb-0">
                      {!last && <span className={`absolute left-[0.8125rem] top-7 h-[calc(100%-1.75rem)] w-0.5 ${done ? "bg-brand-500" : "bg-line"}`} />}
                      <span
                        className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full ${
                          done ? "bg-brand-500 text-white" : now ? "bg-white ring-2 ring-brand-500" : "bg-white ring-2 ring-line"
                        }`}
                      >
                        {done && <CheckIcon className="h-4 w-4" strokeWidth={3} />}
                        {now && <span className="cb-live-dot h-2 w-2 rounded-full bg-brand-500" />}
                      </span>
                      <span className="pt-0.5">
                        <span className={`block text-xs font-semibold tabular-nums ${now ? "text-brand-700" : "text-muted"}`}>{step.day}</span>
                        <span className={`mt-0.5 block text-[0.9375rem] font-medium ${done || now ? "text-ink" : "text-body"}`}>{step.label}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>

              <p className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                <span className="text-muted line-through decoration-brand-500 decoration-2">{b.footer}</span>
                <span className="font-display font-semibold text-ink">{b.steps[b.steps.length - 1].day}</span>
              </p>
            </div>
          </div>
        </Container>
        )}

        {/* Stats row: big numerals, small labels (TODO(owner): confirm figures in the dictionary). */}
        <Container className="relative pb-16">
          <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
            {h.stats.map((stat, i) => (
              <div key={stat.label} className={`px-4 py-8 ${i % 2 === 1 ? "border-l border-line" : ""} ${i >= 1 ? "md:border-l" : ""} ${i >= 2 ? "border-t border-line md:border-t-0" : ""}`}>
                <dt className="whitespace-nowrap font-display text-stat font-semibold tabular-nums text-ink">
                  {/* "5–7 days": number large, unit smaller, so four columns fit. */}
                  {stat.value.split(" ")[0]}
                  {stat.value.includes(" ") && <span className="ml-1.5 text-[0.45em] font-semibold tracking-normal">{stat.value.split(" ").slice(1).join(" ")}</span>}
                </dt>
                <dd className="mt-2 text-sm text-muted">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>

      {/* Ticker band: pauses on hover, still under reduced motion. */}
      <div className="cb-ticker relative overflow-hidden bg-ink py-4">
        <div className="animate-marquee gap-10 pr-10" style={{ animationDuration: `${ticker.length * 5}s` }}>
          {[...ticker, ...ticker].map((item, i) => (
            <span key={i} aria-hidden={i >= ticker.length || undefined} className="flex shrink-0 items-center gap-10 font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
              {item}
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            </span>
          ))}
        </div>
      </div>

    </section>
  );
}

// ─── Work strip: real client sites ───────────────────────────────────────────
function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export async function Work({ h, logos = true }: { h: Home; logos?: boolean }) {
  const w = h.work;
  // Screenshot cards when the owner adds them in src/content/site.ts; client sites from the dashboard otherwise.
  const shots = WORK.filter((item) => item.image);
  // Client logos are Bangladeshi brands: shown on /bn only (logos=false on /en).
  const customers = shots.length || !logos ? [] : await prisma.showcaseCustomer.findMany({ orderBy: { order: "asc" } });
  if (!shots.length && !customers.length) return null;

  return (
    <section id="work" className="scroll-mt-20 bg-white py-section">
      <Container>
        <Heading align="left" title={w.title} highlight={w.em} subtitle={w.subtitle} />

        {shots.length > 0 ? (
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shots.map((item) => (
              <li key={item.name}>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block">
                  <span className="block overflow-hidden rounded-card border border-line bg-brand-50">
                    {/* eslint-disable-next-line @next/next/no-img-element -- owner-supplied screenshots */}
                    <img src={item.image} alt={`${item.name} website`} loading="lazy" className="aspect-[16/10] w-full object-cover object-top transition duration-500 ease-out-expo group-hover:scale-[1.03]" />
                  </span>
                  <span className="mt-4 flex items-baseline justify-between gap-3">
                    <span className="font-display text-h3 font-semibold text-ink">{item.name}</span>
                    <span className="shrink-0 rounded-pill bg-brand-50 px-2.5 py-1 text-[0.8125rem] font-semibold text-brand-700">{item.platform}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted">{item.industry}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-12 grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 lg:grid-cols-4">
            {customers.map((c) => {
              const body = (
                <>
                  <span className="flex h-12 items-center">
                    {c.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- remote ImageKit logos of unknown size
                      <img src={c.logoUrl} alt={c.name} className="max-h-10 max-w-[140px] object-contain brightness-[0.5] contrast-125 grayscale transition duration-300 group-hover:brightness-100 group-hover:contrast-100 group-hover:grayscale-0" />
                    ) : (
                      // No logo file: set the name as a wordmark instead of a placeholder letter.
                      <span className="font-display text-xl font-semibold tracking-tight text-ink">{c.name}</span>
                    )}
                  </span>
                  <span className="mt-6 flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-muted">{c.websiteUrl ? hostname(c.websiteUrl) : c.name}</span>
                    {c.websiteUrl && <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-muted transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700" />}
                  </span>
                </>
              );
              const cls = "group flex h-full flex-col justify-between border-b border-r border-line p-6 transition-colors duration-200";
              return (
                <li key={c.id}>
                  {c.websiteUrl ? (
                    <a href={c.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={`${c.name}: ${w.visit}`} className={`${cls} hover:bg-brand-50`}>
                      {body}
                    </a>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </section>
  );
}

// ─── Services: a price list, not a card grid ─────────────────────────────────
export function Services({ h, pricing }: { h: Home; pricing: ServicePricing }) {
  const s = h.services;
  const byId = new Map(pricing.offers.map((o) => [o.id, o]));
  return (
    <section id="services" className="bg-white py-section">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Heading align="left" title={s.title} highlight={s.em} subtitle={s.subtitle} />
            <Link href="/pricing" className={`${DBTN.secondary} mt-8`}>
              {s.all} <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <ul className="border-t border-line lg:col-span-8">
          {s.items.map((item) => {
            const offer = item.offer ? byId.get(item.offer) : undefined;
            const numeric = offer?.price && /\d/.test(offer.price);
            return (
              <li key={item.title} className="border-b border-line">
                <Link href={item.href} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6 transition-colors duration-200 sm:grid-cols-[1fr_auto_auto] sm:px-4 sm:hover:bg-brand-50">
                  <span>
                    <span className="block font-display text-h3 font-semibold text-ink">{item.title}</span>
                    <span className="mt-1 block text-[0.9375rem] text-body">{item.desc}</span>
                  </span>
                  <span className="text-right">
                    {numeric ? (
                      <>
                        <span className="block text-xs text-muted">{pricing.from}</span>
                        <span className="font-display text-xl font-semibold text-ink">{offer!.price}</span>
                        {offer!.unit?.startsWith("/") && <span className="text-sm text-muted">{offer!.unit}</span>}
                      </>
                    ) : (
                      <span className="text-sm font-semibold text-brand-700">{s.custom}</span>
                    )}
                  </span>
                  <ArrowRightIcon className="hidden h-5 w-5 text-muted transition duration-200 ease-out-expo group-hover:translate-x-1 group-hover:text-ink sm:block" />
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

// ─── Who we are ──────────────────────────────────────────────────────────────
export function About({ h }: { h: Home }) {
  return (
    <section id="about" className="scroll-mt-20 bg-white py-section">
      <Container>
        <p className="mx-auto max-w-5xl text-center font-display text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] font-semibold leading-[1.2] tracking-[-0.025em] text-muted text-balance">
          <Highlighted text={h.about.statement} />
        </p>
      </Container>
    </section>
  );
}

// ─── The film (bn only until a video is set) ─────────────────────────────────
function youtubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1] ?? null;
}

export function Film({ h }: { h: Home }) {
  const src = HOME_VIDEO.src.trim();
  // Hidden on the live site until a video is set; a placeholder frame shows in dev.
  if (!src && process.env.NODE_ENV === "production") return null;
  const yt = src ? youtubeId(src) : null;
  return (
    <section className="bg-white py-section">
      <Container>
        <Heading title={h.film.title} highlight={h.film.highlight} subtitle={h.film.caption} />
        <div className="relative mx-auto mt-12 aspect-video max-w-5xl overflow-hidden rounded-card bg-brand-900 shadow-lift sm:rounded-panel">
          {!src ? (
            <div className="flex h-full flex-col items-center justify-center gap-5 text-white">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-ink shadow-lift">
                <PlayIcon className="ml-1 h-8 w-8" />
              </span>
              <span className="rounded-pill bg-white/10 px-4 py-2 text-xs text-white/80">Dev preview: add your video in src/content/site.ts (HOME_VIDEO)</span>
            </div>
          ) : yt ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1`}
              title={h.film.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="h-full w-full"
            />
          ) : (
            <FilmPlayer src={src} title={h.film.title} caption={h.film.cover} duration={HOME_VIDEO.duration} />
          )}
        </div>
      </Container>
    </section>
  );
}

// ─── Process: day by day, against a typical agency ───────────────────────────
export function HowItWorks({ h }: { h: Home }) {
  const w = h.how;
  return (
    <section id="process" className="bg-brand-50 py-section">
      <Container>
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Heading align="left" title={w.title} highlight={w.highlight} subtitle={w.subtitle} />
          </div>
          {/* The page's one scroll moment: the agency timeline gets struck through. */}
          <dl className="grid grid-cols-2 gap-6 lg:col-span-5">
            <div>
              <dt className="text-sm text-muted">{w.agency}</dt>
              <dd className="mt-1 font-display text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-semibold text-muted">
                <span className="cb-strike whitespace-nowrap">{w.agencyTime}</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-ink">{w.us}</dt>
              <dd className="mt-1 font-display text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] font-semibold text-ink">{w.usTime}</dd>
            </div>
          </dl>
        </div>

        <ol className="mt-14 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {w.steps.map((step, i) => {
            const last = i === w.steps.length - 1;
            return (
              // Phones: number in a left column, text beside it. sm+: tall cards.
              <li key={step.day} className={`grid grid-cols-[2.25rem_1fr] gap-x-4 p-5 sm:flex sm:flex-col sm:p-6 ${last ? "bg-brand-900 text-white" : "bg-white"}`}>
                <span className={`row-span-4 font-display text-3xl font-semibold leading-none tabular-nums sm:hidden ${last ? "text-brand-300" : "text-brand-500"}`}>{i + 1}</span>
                <span className="hidden items-center justify-between sm:flex">
                  <span className={`font-display text-4xl font-semibold tabular-nums ${last ? "text-brand-300" : "text-brand-500"}`}>{i + 1}</span>
                  <span className={`text-[0.8125rem] font-semibold ${last ? "text-brand-200" : "text-brand-700"}`}>{step.day}</span>
                </span>
                <span className={`col-start-2 text-xs font-semibold sm:hidden ${last ? "text-brand-200" : "text-brand-700"}`}>{step.day}</span>
                <h3 className={`col-start-2 mt-1 font-display text-lg font-semibold sm:mt-6 sm:text-h3 ${last ? "text-white" : "text-ink"}`}>{step.title}</h3>
                <p className={`col-start-2 mt-1.5 flex-1 text-sm leading-relaxed sm:mt-2 ${last ? "text-white/70" : "text-body"}`}>{step.desc}</p>
                <span className={`col-start-2 mt-3 self-start justify-self-start rounded-pill px-3 py-1 text-xs font-semibold sm:mt-6 sm:text-[0.8125rem] ${last ? "bg-white/10 text-white" : "bg-brand-50 text-brand-700"}`}>{step.tag}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <LeadCTAButton serviceType="Free Quote" className={DBTN.primary}>
            {w.cta} <ArrowRightIcon className="h-4 w-4" />
          </LeadCTAButton>
          <span className="text-sm text-muted">{w.note}</span>
        </div>
      </Container>
    </section>
  );
}

// ─── Pricing: three packages + add-on rows ───────────────────────────────────
const MAIN_OFFERS = ["landing-page", "website", "shopify"];
const FEATURED_OFFER = "website";
const ROW_OFFERS = ["speed-fix", "care-plan", "ai-automation"];

export function Pricing({ h, pricing }: { h: Home; pricing: ServicePricing }) {
  const byId = new Map(pricing.offers.map((o) => [o.id, o]));
  const main = MAIN_OFFERS.map((id) => byId.get(id)).filter((o): o is ServiceOffer => !!o);
  const rows = ROW_OFFERS.map((id) => byId.get(id)).filter((o): o is ServiceOffer => !!o);

  return (
    <section id="pricing" className="scroll-mt-20 bg-white py-section">
      <Container>
        <Heading title={h.pricing.title} highlight={h.pricing.highlight} subtitle={h.pricing.subtitle} />

        <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-3">
          {main.map((offer) => {
            const featured = offer.id === FEATURED_OFFER;
            const pill = offer.badge ?? offer.unit;
            return (
              <div key={offer.id} className={`flex flex-col rounded-card p-8 ${featured ? "bg-ink text-white shadow-lift" : "border border-line bg-white shadow-card"}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-h3 font-semibold">{offer.name}</h3>
                  {pill && <span className={`shrink-0 rounded-pill px-2.5 py-1 text-xs font-semibold ${featured ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-700"}`}>{pill}</span>}
                </div>
                {offer.turnaround && (
                  <p className={`mt-5 flex items-center gap-1.5 text-sm font-semibold ${featured ? "text-brand-300" : "text-brand-700"}`}>
                    <ClockIcon className="h-4 w-4" /> {offer.turnaround}
                  </p>
                )}
                <p className={`${offer.turnaround ? "mt-2" : "mt-6"} font-display text-5xl font-semibold tracking-[-0.035em]`}>{offer.price ?? pricing.quote}</p>
                <p className={`mt-4 text-[0.9375rem] leading-relaxed ${featured ? "text-white/70" : "text-body"}`}>{offer.desc}</p>
                <ul className="mt-6 flex-1 space-y-2.5 text-[0.9375rem]">
                  {offer.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <CheckIcon className={`mt-1 h-4 w-4 shrink-0 ${featured ? "text-brand-300" : "text-brand-500"}`} strokeWidth={2.5} />
                      <span className={featured ? "text-white/90" : "text-body"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <LeadCTAButton serviceType={offer.lead} className={`mt-8 w-full ${featured ? DBTN.light : DBTN.primary}`}>
                  {pricing.getStarted} <ArrowRightIcon className="h-4 w-4" />
                </LeadCTAButton>
              </div>
            );
          })}
        </div>

        {rows.length > 0 && (
          <ul className="mt-5 grid gap-5 md:grid-cols-3">
            {rows.map((offer) => (
              <li key={offer.id} className="min-w-0">
                <Link href="/pricing" className="group flex items-center justify-between gap-4 rounded-card border border-line bg-white px-6 py-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-card">
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{offer.name}</span>
                    <span className="mt-0.5 block truncate text-sm text-muted">{offer.features[0]}</span>
                  </span>
                  <span className="shrink-0 font-display text-xl font-semibold text-ink">
                    {offer.price ?? pricing.quote}
                    {offer.price && offer.unit && <span className="ml-1 text-sm font-medium text-muted">{offer.unit}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 text-center">
          <Link href="/pricing" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
            {h.pricing.compare} <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}

// ─── AI automation feature (bn homepage) ─────────────────────────────────────
export function Automation({ h, offer, from }: { h: Home; offer?: ServiceOffer; from: string }) {
  const a = h.automation;
  return (
    <section className="bg-white py-section">
      <Container className="grid items-center gap-16 lg:grid-cols-2">
        <div>
          <Heading align="left" title={a.title} highlight={a.highlight} subtitle={a.body} />
          <ul className="mt-8 space-y-3">
            {a.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[0.9375rem] text-body">
                <CheckIcon className="h-4 w-4 shrink-0 text-brand-500" strokeWidth={2.5} />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <LeadCTAButton serviceType={offer?.lead ?? "AI Automation Workflow"} bookCall className={DBTN.primary}>
              {a.button} <ArrowRightIcon className="h-4 w-4" />
            </LeadCTAButton>
            {offer?.price && (/\d/.test(offer.price) ? <span className="text-sm text-muted">{from} {offer.price} {offer.unit}</span> : <span className="text-sm text-muted">{offer.price}</span>)}
          </div>
        </div>
        <div className="rounded-card bg-brand-900 p-6 text-white shadow-lift sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="font-display font-semibold">{h.flow.title}</span>
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-2.5 py-1 text-xs font-semibold text-brand-200">
              <span className="cb-live-dot h-1.5 w-1.5 rounded-full bg-brand-300" />
              {h.flow.status}
            </span>
          </div>
          <ol className="space-y-3">
            {h.flow.steps.map((step, i) => (
              <li key={step.label} className="flex items-center gap-4 rounded-field bg-white/[0.06] p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-field bg-brand-500 font-display text-sm font-semibold">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{step.label}</span>
                  <span className="block truncate text-xs text-white/60">{step.detail}</span>
                </span>
                <CheckCircleIcon className="h-5 w-5 shrink-0 text-brand-300" />
              </li>
            ))}
          </ol>
          <p className="mt-6 border-t border-white/10 pt-4 text-sm text-brand-200">{h.flow.footer}</p>
        </div>
      </Container>
    </section>
  );
}

// ─── Case studies (hidden until one is added in src/content/site.ts) ─────────
export function CaseStudies({ h, items }: { h: Home; items: CaseStudy[] }) {
  if (items.length === 0) return null;
  return (
    <section className="bg-white py-section">
      <Container className="space-y-8">
        {items.map((cs) => (
          <article key={cs.client} className="grid items-center gap-10 rounded-panel border border-line p-8 shadow-card md:p-12 lg:grid-cols-2">
            <div>
              <span className="inline-block rounded-pill bg-brand-50 px-3 py-1 text-[0.8125rem] font-semibold text-brand-700">{cs.label}</span>
              <h2 className="mt-5 font-display text-h2 font-semibold text-ink text-balance">{cs.headline}</h2>
              <p className="mt-4 text-body">{cs.summary}</p>
              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6">
                {cs.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="font-display text-4xl font-semibold text-ink">{m.value}</dt>
                    <dd className="mt-1 text-sm text-muted">{m.label}</dd>
                  </div>
                ))}
              </dl>
              {cs.href && (
                <Link href={cs.href} className={`${DBTN.secondary} mt-8`}>
                  {h.caseStudy.read} <ArrowRightIcon className="h-4 w-4" />
                </Link>
              )}
            </div>
            {cs.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cs.image} alt={cs.client} loading="lazy" className="w-full rounded-card border border-line" />
            )}
          </article>
        ))}
      </Container>
    </section>
  );
}

// ─── Reviews ─────────────────────────────────────────────────────────────────
export function ClientLove({ h, items, locale }: { h: Home; items: TestimonialCardData[]; locale: Locale }) {
  if (items.length === 0) return null;
  const t = h.testimonials;
  const avg = averageRating(items);
  return (
    <section id="reviews" className="bg-brand-50 py-section">
      <Container>
        <div className="flex flex-col items-center text-center">
          <Heading title={t.title} highlight={t.highlight} />
          <p className="mt-6 inline-flex items-center gap-2 rounded-pill bg-white px-4 py-2 text-sm text-body ring-1 ring-line">
            <Stars rating={Math.round(avg)} className="h-4 w-4" />
            {localizeDigits(t.rating.replace("{avg}", avg.toFixed(1)).replace("{count}", String(items.length)), locale)}
          </p>
        </div>

        {/* Phones: a swipeable row (next card peeks in). md+: a grid. */}
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:mt-12 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {items.map((item, i) => {
            // The second card is the featured one, in brand green.
            const featured = i === 1;
            const subtitle = [item.role, item.company].filter(Boolean).join(", ");
            return (
              <figure
                key={item.id}
                className={`flex w-[85%] min-w-0 shrink-0 snap-start flex-col rounded-card p-6 sm:w-[60%] sm:p-8 md:w-auto ${featured ? "bg-brand-600 text-white shadow-lift" : "border border-line bg-white text-ink shadow-card"}`}
              >
                <blockquote className="whitespace-pre-line text-base leading-relaxed sm:text-[1.0625rem]">“{item.quote}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 pt-8">
                  {item.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                  )}
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <Stars rating={item.rating} className="h-3.5 w-3.5" dark={featured} />
                      <span className="truncate text-sm font-semibold">{item.name}</span>
                    </span>
                    <span className={`mt-1 block truncate text-xs ${featured ? "text-white/75" : "text-muted"}`}>
                      {[subtitle, item.service].filter(Boolean).join(" · ")}
                      {item.sourceUrl && (
                        <>
                          {" · "}
                          <a href={item.sourceUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2">
                            {t.source}
                          </a>
                        </>
                      )}
                    </span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

// ─── Blog ────────────────────────────────────────────────────────────────────
export function Blog({ t, posts, locale }: { t: Dictionary["blog"]; posts: PostSummary[]; locale: Locale }) {
  if (posts.length === 0) return null;
  return (
    <section className="bg-white py-section">
      <Container>
        <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <Heading align="left" title={t.latest} />
          <Link href="/blog" className={`${DBTN.secondary} shrink-0`}>
            {t.viewAll} <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        <BlogCards posts={posts} locale={locale} t={t} />
      </Container>
    </section>
  );
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────
export function FaqSection({ h, items, subtitle }: { h: Home; items: { q: string; a: string }[]; subtitle: string }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line bg-white py-section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Heading align="left" title={h.faq.title} highlight={h.faq.highlight} subtitle={subtitle} />
            <a href="#contact" className={`${DBTN.secondary} mt-8`}>
              {h.faq.button} <ArrowRightIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="border-t border-line lg:col-span-8">
          {items.map((item, i) => (
            <details key={item.q} open={i === 0} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <PlusIcon className="h-5 w-5 shrink-0 text-brand-700 transition duration-200 ease-out-expo group-open:rotate-45" />
              </summary>
              <p className="-mt-2 max-w-[68ch] pb-6 text-[0.9375rem] leading-relaxed text-body">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

// ─── Final call to action + quote form ───────────────────────────────────────
export function ContactBand({ h, contact }: { h: Home; contact: Dictionary["contact"] }) {
  return (
    <section id="contact" className="scroll-mt-20 bg-white px-3 pb-section sm:px-4">
      <div className="relative mx-auto max-w-[88rem] overflow-hidden rounded-panel bg-ink px-6 py-14 sm:px-10 md:px-16 md:py-20">
        <div className="pointer-events-none absolute -left-32 -top-40 h-[30rem] w-[40rem] rounded-full bg-brand-500/25 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 className="font-display text-h2 font-semibold text-white text-balance">{h.finalCta.title}</h2>
            <p className="mt-5 max-w-lg text-lead text-white/75">{h.finalCta.subtitle}</p>
            <ul className="mt-8 space-y-3">
              {h.contact.checks.map((c) => (
                <li key={c} className="flex items-center gap-3 text-[0.9375rem] text-white">
                  <CheckIcon className="h-4 w-4 shrink-0 text-brand-300" strokeWidth={2.5} />
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <LeadCTAButton serviceType="Free Consultation" bookCall className={DBTN.ghost}>
                <CalendarDaysIcon className="h-4 w-4" /> {h.finalCta.primary}
              </LeadCTAButton>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={DBTN.ghost}>
                {h.finalCta.secondary} <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
          <div className="rounded-card bg-white p-6 shadow-lift sm:p-8">
            <h3 className="font-display text-h3 font-semibold text-ink">{h.contact.formTitle}</h3>
            <p className="mb-6 mt-1 text-sm text-muted">{h.hero.reply}</p>
            <ContactForm t={contact} source="Homepage" />
          </div>
        </div>
      </div>
    </section>
  );
}
