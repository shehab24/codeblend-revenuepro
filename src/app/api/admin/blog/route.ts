import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminApiKey, unauthorized, badRequest, success } from "../auth";

// GET /api/admin/blog - List all blog posts
// POST /api/admin/blog - Create a new blog post
// DELETE /api/admin/blog?id=xxx - Delete a blog post
export async function GET(request: NextRequest) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") || undefined;
  const published = searchParams.get("published");
  const limit = parseInt(searchParams.get("limit") || "50");

  const posts = await prisma.blogPost.findMany({
    where: {
      ...(locale && { locale }),
      ...(published !== null && { published: published === "true" }),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return success(posts);
}

export async function POST(request: NextRequest) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  try {
    const body = await request.json();
    const { title, content, excerpt, locale, tag, slug, coverUrl, leadService, published } = body;

    if (!title || !content) {
      return badRequest("title and content are required");
    }

    // Generate slug if not provided
    let finalSlug = slug || title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 100);

    // If slug exists, add suffix (copy, copy-2, copy-3...)
    if (!slug) {
      const existingPosts = await prisma.blogPost.findMany({
        where: { slug: { startsWith: finalSlug } },
        select: { slug: true },
      });

      if (existingPosts.length > 0) {
        const suffixes: string[] = existingPosts
          .map((p: { slug: string }) => p.slug.replace(finalSlug, "").replace("-", ""))
          .filter((s: string) => s === "" || s === "copy" || /^copy-\d+$/.test(s));
        
        if (suffixes.length === 0) {
          finalSlug += "-copy";
        } else if (!suffixes.includes("copy")) {
          finalSlug += "-copy";
        } else {
          let copyNum = 2;
          while (suffixes.includes(`copy-${copyNum}`)) copyNum++;
          finalSlug += `-copy-${copyNum}`;
        }
      }
    }

    // Generate excerpt if not provided
    const finalExcerpt = excerpt || content.replace(/<[^>]*>/g, "").slice(0, 200) + "...";

    const post = await prisma.blogPost.create({
      data: {
        title,
        content,
        excerpt: finalExcerpt,
        slug: finalSlug,
        locale: locale || "en",
        tag: tag || null,
        coverUrl: coverUrl || null,
        leadService: leadService || "Free Consultation",
        published: published ?? false,
        publishedAt: published ? new Date() : null,
      },
    });

    return success(post);
  } catch (error: any) {
    console.error("Error creating blog post:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return badRequest("id query parameter is required");
  }

  try {
    await prisma.blogPost.delete({ where: { id } });
    return success({ deleted: true, id });
  } catch (error: any) {
    console.error("Error deleting blog post:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
