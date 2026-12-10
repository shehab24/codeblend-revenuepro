import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/marketing/ui";
import { BlogCards } from "@/components/marketing/BlogCards";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getPosts } from "@/lib/content";

export async function generateMetadata(props: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return pageMetadata(lang, "/blog", t.blog.meta.title, t.blog.meta.description);
}

export default async function BlogPage(props: PageProps<"/[lang]/blog">) {
  const { locale, t } = await getI18n((await props.params).lang);
  const b = t.blog;
  const posts = await getPosts(locale);

  return (
    <section className="relative overflow-hidden pb-24 pt-16 md:pb-32 md:pt-24">
      <div className="cb-grid pointer-events-none absolute inset-0" />
      <Container className="relative">
        <SectionHeading as="h1" eyebrow={b.eyebrow} title={b.title} highlight={b.highlight} subtitle={b.subtitle} />
        {posts.length > 0 ? (
          <BlogCards posts={posts} locale={locale} t={b} />
        ) : (
          <p className="mx-auto max-w-md rounded-3xl bg-slate-50 p-10 text-center text-slate-500 ring-1 ring-slate-200">{b.empty}</p>
        )}
      </Container>
    </section>
  );
}
