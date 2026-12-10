import Link from "@/components/marketing/LocaleLink";
import { ArrowRightIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import { CARD } from "@/components/marketing/ui";
import { readMinutes } from "@/lib/markdown";
import type { PostSummary } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

// Article cards for the blog index and the home page. A post lives at
// /<its language>/blog/<slug>; on the Bangla blog, English posts get a badge.
export function BlogCards({ posts, locale, t, dark = false }: { posts: PostSummary[]; locale: Locale; t: Dictionary["blog"]; dark?: boolean }) {
  const dateFmt = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", { dateStyle: "medium" });
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <Link
          key={post.slug}
          href={`/${post.locale}/blog/${post.slug}`}
          className={`cb-reveal group flex flex-col overflow-hidden transition hover:-translate-y-1 ${dark ? "rounded-3xl bg-white/[0.03] ring-1 ring-white/10 hover:ring-brand-400/40" : `hover:shadow-xl ${CARD}`}`}
        >
          <div className={`relative aspect-[16/9] overflow-hidden ${dark ? "bg-gradient-to-br from-brand-500/20 via-slate-900 to-brand-500/10" : "bg-gradient-to-br from-brand-100 via-brand-50 to-white"}`}>
            {post.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <DocumentTextIcon className="h-10 w-10 text-brand-300" />
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {post.tag && <span className={`rounded-full px-2.5 py-1 font-semibold ${dark ? "bg-brand-400/10 text-brand-300 ring-1 ring-brand-400/20" : "bg-brand-50 text-brand-700 ring-1 ring-brand-100"}`}>{post.tag}</span>}
              {locale !== post.locale && t.englishOnly && (
                <span className={`rounded-full px-2.5 py-1 font-medium ${dark ? "bg-white/10 text-slate-300" : "bg-slate-100 text-slate-600"}`}>{t.englishOnly}</span>
              )}
              <span className="text-slate-400">
                {post.publishedAt && dateFmt.format(post.publishedAt)} · {readMinutes(post.content)} {t.minRead}
              </span>
            </div>
            <h3 className={`mt-4 text-xl font-semibold leading-snug tracking-tight text-balance ${dark ? "text-white" : "text-ink"}`}>{post.title}</h3>
            <p className={`mt-2 line-clamp-3 flex-1 text-sm leading-relaxed ${dark ? "text-slate-400" : "text-slate-600"}`}>{post.excerpt}</p>
            <span className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${dark ? "text-brand-300" : "text-ink"}`}>
              {t.readMore} <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
