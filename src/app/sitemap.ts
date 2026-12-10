import type { MetadataRoute } from "next";
import { LOCALES, MARKETING_ROUTES, isBnOnlyPath } from "@/lib/i18n/config";
import { PILLAR_HREF } from "@/components/marketing/icons";
import { prisma } from "@/lib/prisma";

const SITE = "https://codeblend.co";

// Every marketing page in both languages, each listing its translations.
export const revalidate = 3600;

// Published blog posts, each at /<its language>/blog/<slug>.
async function blogEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, locale: true, updatedAt: true },
    });
    return posts.map((post) => ({
      url: `${SITE}/${post.locale}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", ...MARKETING_ROUTES, ...Object.values(PILLAR_HREF)];
  const posts = await blogEntries();
  const pages = paths.flatMap((path) => {
    // Product pages exist on the Bangla site only.
    if (isBnOnlyPath(path)) {
      return [{ url: `${SITE}/bn${path}`, changeFrequency: "weekly" as const, priority: 0.7 }];
    }
    const languages = Object.fromEntries(LOCALES.map((l) => [l, `${SITE}/${l}${path}`]));
    return LOCALES.map((locale) => ({
      url: `${SITE}/${locale}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : path.split("/").length > 2 ? 0.7 : 0.8,
      alternates: { languages: { ...languages, "x-default": `${SITE}/en${path}` } },
    }));
  });
  return [...pages, ...posts];
}
