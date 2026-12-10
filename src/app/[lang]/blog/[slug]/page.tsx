import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "@/components/marketing/LocaleLink";
import { ArrowLeftIcon, CalendarDaysIcon } from "@heroicons/react/24/outline";
import { LeadCTAButton } from "@/components/LeadPopup";
import { BTN, Container } from "@/components/marketing/ui";
import { getI18n, resolveLocale } from "@/lib/i18n/server";
import { isLocale } from "@/lib/i18n/config";
import { BLOG_AUTHOR, getPost } from "@/lib/content";
import { Markdown, readMinutes } from "@/lib/markdown";

// Each article is written in one language and lives at /<that language>/blog/<slug>;
// the other language's URL forwards to it.

export async function generateMetadata(props: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `/${post.locale}/blog/${post.slug}`;
  const image = post.coverUrl
    ? { url: post.coverUrl, alt: post.title }
    : { url: `/${isLocale(post.locale) ? post.locale : "en"}/opengraph-image`, width: 1200, height: 630, alt: post.title };
  return {
    title: `${post.title} | CodeBlend`,
    description: post.excerpt,
    alternates: { canonical: url },
    authors: [{ name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url }],
    openGraph: {
      type: "article",
      url,
      siteName: "CodeBlend",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [BLOG_AUTHOR.url],
      images: [image],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images: [image] },
  };
}

export default async function BlogPostPage(props: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await props.params;
  resolveLocale(lang);
  const post = await getPost(slug);
  if (!post || !isLocale(post.locale)) notFound();
  if (post.locale !== lang) permanentRedirect(`/${post.locale}/blog/${slug}`);
  const { locale, t } = await getI18n(post.locale);
  const b = t.blog;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: locale,
    ...(post.coverUrl ? { image: post.coverUrl } : {}),
    mainEntityOfPage: `https://codeblend.co/${locale}/blog/${post.slug}`,
    author: { "@type": "Person", name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
    publisher: { "@id": "https://codeblend.co/#organization" },
  };

  return (
    <article className="pb-24 pt-12 md:pb-32 md:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="max-w-3xl">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
          <ArrowLeftIcon className="h-4 w-4" /> {b.backToBlog}
        </Link>
        {post.tag && (
          <span className="mt-8 inline-block rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">{post.tag}</span>
        )}
        <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-ink text-balance sm:text-5xl">{post.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{post.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-slate-200 pb-8 text-sm text-slate-500">
          <span>
            {b.by}{" "}
            <a href={BLOG_AUTHOR.url} target="_blank" rel="noopener" className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900">
              {BLOG_AUTHOR.name}
            </a>
          </span>
          {post.publishedAt && (
            <>
              <span>·</span>
              <time dateTime={post.publishedAt.toISOString()}>
                {new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", { dateStyle: "long" }).format(post.publishedAt)}
              </time>
            </>
          )}
          <span>·</span>
          <span>{readMinutes(post.content)} {b.minRead}</span>
        </div>

        {post.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverUrl} alt="" className="mt-10 w-full rounded-3xl ring-1 ring-slate-200" />
        )}

        <Markdown source={post.content} />

        <div className="mt-16 overflow-hidden rounded-3xl bg-brand-900 p-8 text-white sm:p-10">
          <h2 className="text-2xl font-semibold tracking-tight">{b.ctaTitle}</h2>
          <p className="mt-2 text-slate-400">{b.ctaBody}</p>
          <LeadCTAButton serviceType={post.leadService} bookCall className={`${BTN.accent} mt-6`}>
            <CalendarDaysIcon className="h-4 w-4" /> {t.common.cta.bookCall}
          </LeadCTAButton>
        </div>
      </Container>
    </article>
  );
}
