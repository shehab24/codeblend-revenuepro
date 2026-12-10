import "server-only";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/config";

// Read-side helpers for admin-managed marketing content (testimonials, blog).
// Failures (e.g. the tables haven't been created yet) degrade to "no content"
// so a marketing page never errors because of them.

export const BLOG_AUTHOR = {
  name: "Shehab Mahamud",
  role: "Founder & lead developer, CodeBlend",
  url: "https://www.linkedin.com/in/shehab-mahamud-sabbir/",
};

export async function getTestimonials(locale: Locale) {
  try {
    return await prisma.testimonial.findMany({
      where: { published: true, locale: { in: ["all", locale] } },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
  } catch (error) {
    console.error("[content] testimonials:", error);
    return [];
  }
}

export type TestimonialItem = Awaited<ReturnType<typeof getTestimonials>>[number];

// Published posts for a locale's blog. The Bangla blog also lists English
// articles (marked as English) after the Bangla ones.
export async function getPosts(locale: Locale, take?: number) {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true, locale: locale === "bn" ? { in: ["bn", "en"] } : "en" },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, locale: true, title: true, excerpt: true, coverUrl: true, tag: true, content: true, publishedAt: true, updatedAt: true },
    });
    const sorted = locale === "bn" ? [...posts.filter((p) => p.locale === "bn"), ...posts.filter((p) => p.locale !== "bn")] : posts;
    return take ? sorted.slice(0, take) : sorted;
  } catch (error) {
    console.error("[content] posts:", error);
    return [];
  }
}

export type PostSummary = Awaited<ReturnType<typeof getPosts>>[number];

export async function getPost(slug: string) {
  try {
    return await prisma.blogPost.findFirst({ where: { slug, published: true } });
  } catch (error) {
    console.error("[content] post:", error);
    return null;
  }
}
