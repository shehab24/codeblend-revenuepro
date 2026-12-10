import { StarIcon } from "@heroicons/react/20/solid";
import { CARD } from "./ui";
import { localizeDigits, type Locale } from "@/lib/i18n/config";

export type TestimonialCardData = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  avatarUrl: string | null;
  quote: string;
  rating: number;
  service: string | null;
  sourceUrl: string | null;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

// One testimonial card. Shared by the marketing site and the admin preview.
export function TestimonialCard({ item, sourceLabel = "View review" }: { item: TestimonialCardData; sourceLabel?: string }) {
  const rating = Math.max(0, Math.min(5, item.rating));
  const subtitle = [item.role, item.company].filter(Boolean).join(", ");
  return (
    <figure className={`cb-reveal flex h-full flex-col p-7 ${CARD}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-0.5" aria-label={`${rating} / 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className={`h-4 w-4 ${i < rating ? "text-amber-400" : "text-slate-200"}`} />
          ))}
        </div>
        {item.service && (
          <span className="truncate rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{item.service}</span>
        )}
      </div>
      <blockquote className="mt-5 flex-1 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">“{item.quote}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
        {item.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.avatarUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white shadow" />
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-500 text-sm font-semibold text-white">
            {initials(item.name)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">{item.name}</span>
          {(subtitle || item.sourceUrl) && (
            <span className="block truncate text-xs text-slate-500">
              {subtitle}
              {item.sourceUrl && (
                <>
                  {subtitle && " · "}
                  <a href={item.sourceUrl} target="_blank" rel="noopener nofollow" className="underline underline-offset-2 hover:text-slate-900">
                    {sourceLabel}
                  </a>
                </>
              )}
            </span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialGrid({ items, sourceLabel }: { items: TestimonialCardData[]; sourceLabel?: string }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <TestimonialCard key={item.id} item={item} sourceLabel={sourceLabel} />
      ))}
    </div>
  );
}

/** Average rating of the given testimonials, rounded to one decimal. */
export function averageRating(items: Pick<TestimonialCardData, "rating">[]) {
  if (items.length === 0) return 0;
  return Math.round((items.reduce((sum, i) => sum + i.rating, 0) / items.length) * 10) / 10;
}

/** "★★★★★ 4.9 from 12 client reviews" — computed from published testimonials only. */
export function RatingSummary({ items, template, locale = "en", dark = false, className = "" }: { items: TestimonialCardData[]; template: string; locale?: Locale; dark?: boolean; className?: string }) {
  if (items.length === 0) return null;
  const avg = averageRating(items);
  const text = localizeDigits(template.replace("{avg}", avg.toFixed(1)).replace("{count}", String(items.length)), locale);
  return (
    <p className={`inline-flex items-center gap-2 text-sm ${dark ? "text-slate-400" : "text-slate-600"} ${className}`}>
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className={`h-4 w-4 ${i < Math.round(avg) ? "text-amber-400" : dark ? "text-white/15" : "text-slate-200"}`} />
        ))}
      </span>
      <span className={`font-medium ${dark ? "text-slate-300" : "text-slate-800"}`}>{text}</span>
    </p>
  );
}

/** Compact testimonial tile used in the hero marquee. */
function MiniTestimonial({ item, hidden, dark }: { item: TestimonialCardData; hidden: boolean; dark: boolean }) {
  const subtitle = [item.role, item.company].filter(Boolean).join(", ");
  return (
    <figure
      aria-hidden={hidden || undefined}
      className={`flex w-[19rem] shrink-0 flex-col rounded-2xl p-5 text-left sm:w-[22rem] ${dark ? "bg-white/[0.04] ring-1 ring-white/10 backdrop-blur" : "bg-white ring-1 ring-slate-200/80 shadow-[0_1px_2px_rgb(15_23_42/0.04)]"}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className={`h-3.5 w-3.5 ${i < item.rating ? "text-amber-400" : dark ? "text-white/15" : "text-slate-200"}`} />
          ))}
        </div>
        {item.service && <span className="truncate text-[11px] font-medium text-slate-500">{item.service}</span>}
      </div>
      <blockquote className={`mt-3 line-clamp-4 flex-1 text-sm leading-relaxed ${dark ? "text-slate-300" : "text-slate-700"}`}>“{item.quote}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-2.5">
        {item.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.avatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-500 text-[11px] font-semibold text-white">
            {initials(item.name)}
          </span>
        )}
        <span className="min-w-0 leading-tight">
          <span className={`block truncate text-[13px] font-semibold ${dark ? "text-white" : "text-ink"}`}>{item.name}</span>
          {subtitle && <span className="block truncate text-xs text-slate-500">{subtitle}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** Auto-scrolling strip of testimonials under the hero (pauses on hover). */
export function TestimonialMarquee({ items, dark = false }: { items: TestimonialCardData[]; dark?: boolean }) {
  if (items.length === 0) return null;
  // Repeat so the track is wider than the screen, then duplicate for a seamless loop.
  const base = Array.from({ length: Math.max(1, Math.ceil(5 / items.length)) }).flatMap(() => items);
  const track = [...base, ...base];
  return (
    <div className="cb-fade-x overflow-hidden py-2">
      <div className="animate-marquee gap-4 pr-4" style={{ animationDuration: `${track.length * 6}s` }}>
        {track.map((item, i) => (
          <MiniTestimonial key={`${item.id}-${i}`} item={item} hidden={i >= items.length} dark={dark} />
        ))}
      </div>
    </div>
  );
}
