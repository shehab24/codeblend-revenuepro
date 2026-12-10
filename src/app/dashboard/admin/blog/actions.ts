"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { uploadToImageKit } from "@/lib/imagekit";
import { STARTER_POSTS } from "@/content/blog";

async function verifyAdmin() {
  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "admin") throw new Error("Unauthorized access");
}

function refresh(slug?: string) {
  revalidatePath("/dashboard/admin/blog");
  revalidatePath("/[lang]", "page");
  revalidatePath("/[lang]/blog", "page");
  if (slug) revalidatePath("/[lang]/blog/[slug]", "page");
  revalidatePath("/sitemap.xml");
}

export type PostInput = {
  title: string;
  slug: string;
  locale: string;
  excerpt: string;
  content: string;
  tag?: string;
  leadService?: string;
  coverUrl?: string;
  published: boolean;
  /** yyyy-mm-dd; defaults to today when first published. */
  publishedAt?: string;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function toData(input: PostInput, id?: string) {
  const title = input.title.trim();
  const slug = input.slug.trim().toLowerCase();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();
  if (!title) throw new Error("Title is required.");
  if (!SLUG.test(slug)) throw new Error("URL slug can only use a–z, 0–9 and dashes (e.g. wordpress-speed-tips).");
  if (!excerpt) throw new Error("A short description is required (it's shown on cards and in Google).");
  if (!content) throw new Error("The article body is empty.");
  const clash = await prisma.blogPost.findUnique({ where: { slug }, select: { id: true } });
  if (clash && clash.id !== id) throw new Error(`Another post already uses the URL "${slug}".`);
  const coverUrl = input.coverUrl?.trim() || null;
  if (coverUrl && !/^https?:\/\//i.test(coverUrl)) throw new Error("Cover image must be a full https:// URL.");

  let publishedAt: Date | null = input.publishedAt ? new Date(`${input.publishedAt}T09:00:00Z`) : null;
  if (publishedAt && isNaN(+publishedAt)) publishedAt = null;
  if (input.published && !publishedAt) publishedAt = new Date();

  return {
    title,
    slug,
    excerpt,
    content,
    locale: input.locale === "bn" ? "bn" : "en",
    tag: input.tag?.trim() || null,
    leadService: input.leadService?.trim() || "Free Consultation",
    coverUrl,
    published: !!input.published,
    publishedAt,
  };
}

export async function savePost(id: string | null, input: PostInput) {
  await verifyAdmin();
  const data = await toData(input, id ?? undefined);
  const post = id
    ? await prisma.blogPost.update({ where: { id }, data })
    : await prisma.blogPost.create({ data });
  refresh(post.slug);
  return { id: post.id, slug: post.slug, locale: post.locale, published: post.published };
}

export async function setPostPublished(id: string, published: boolean) {
  await verifyAdmin();
  const existing = await prisma.blogPost.findUniqueOrThrow({ where: { id }, select: { publishedAt: true } });
  const post = await prisma.blogPost.update({
    where: { id },
    data: { published, publishedAt: published && !existing.publishedAt ? new Date() : existing.publishedAt },
  });
  refresh(post.slug);
  return { published: post.published, publishedAt: post.publishedAt };
}

export async function deletePost(id: string) {
  await verifyAdmin();
  const post = await prisma.blogPost.delete({ where: { id } });
  refresh(post.slug);
}

// Upload an image (cover or in-article) to ImageKit and return its URL.
export async function uploadBlogImage(base64: string, fileName: string) {
  await verifyAdmin();
  try {
    return await uploadToImageKit(base64, `blog-${fileName}`);
  } catch (err) {
    throw new Error(`Image upload failed: ${err instanceof Error ? err.message : err}`);
  }
}

// One-time import of the articles that shipped with the site.
export async function importStarterPosts() {
  await verifyAdmin();
  let added = 0;
  for (const post of STARTER_POSTS) {
    const exists = await prisma.blogPost.findUnique({ where: { slug: post.slug }, select: { id: true } });
    if (exists) continue;
    await prisma.blogPost.create({
      data: {
        slug: post.slug,
        locale: "en",
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        tag: post.tag,
        leadService: post.leadService,
        published: true,
        publishedAt: new Date(`${post.date}T09:00:00Z`),
      },
    });
    added++;
  }
  refresh();
  return added;
}
