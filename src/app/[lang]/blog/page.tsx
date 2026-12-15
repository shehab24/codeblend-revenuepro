import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionHeading } from "@/components/marketing/ui";
import { BlogCards } from "@/components/marketing/BlogCards";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { getPosts } from "@/lib/content";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

const POSTS_PER_PAGE = 9;

export async function generateMetadata(props: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return pageMetadata(lang, "/blog", t.blog.meta.title, t.blog.meta.description);
}

export default async function BlogPage(props: PageProps<"/[lang]/blog">) {
  const { locale, t } = await getI18n((await props.params).lang);
  const searchParams = await props.searchParams;
  const b = t.blog;
  
  // Get current page from query params
  const currentPage = Math.max(1, parseInt(searchParams?.page as string) || 1);
  
  // Get all posts and paginate
  const allPosts = await getPosts(locale);
  const totalPages = Math.ceil(allPosts.length / POSTS_PER_PAGE);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const posts = allPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  return (
    <section className="relative overflow-hidden pb-24 pt-16 md:pb-32 md:pt-24">
      <div className="cb-grid pointer-events-none absolute inset-0" />
      <Container className="relative">
        <SectionHeading as="h1" eyebrow={b.eyebrow} title={b.title} highlight={b.highlight} subtitle={b.subtitle} />
        {posts.length > 0 ? (
          <>
            <BlogCards posts={posts} locale={locale} t={b} />
            
            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
                {currentPage > 1 ? (
                  <Link
                    href={`/${locale}/blog?page=${currentPage - 1}`}
                    className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                    Previous
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-slate-300 cursor-not-allowed">
                    <ChevronLeftIcon className="h-4 w-4" />
                    Previous
                  </span>
                )}
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Link
                      key={page}
                      href={`/${locale}/blog?page=${page}`}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition ${
                        page === currentPage
                          ? "bg-brand-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </Link>
                  ))}
                </div>
                
                {currentPage < totalPages ? (
                  <Link
                    href={`/${locale}/blog?page=${currentPage + 1}`}
                    className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
                  >
                    Next
                    <ChevronRightIcon className="h-4 w-4" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-slate-300 cursor-not-allowed">
                    Next
                    <ChevronRightIcon className="h-4 w-4" />
                  </span>
                )}
              </nav>
            )}
          </>
        ) : (
          <p className="mx-auto max-w-md rounded-3xl bg-slate-50 p-10 text-center text-slate-500 ring-1 ring-slate-200">{b.empty}</p>
        )}
      </Container>
    </section>
  );
}
