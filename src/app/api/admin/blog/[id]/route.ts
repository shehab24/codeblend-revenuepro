import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminApiKey, unauthorized, badRequest, success } from "../../auth";

// PUT /api/admin/blog/[id] - Update a blog post
// DELETE /api/admin/blog/[id] - Delete a blog post
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { title, content, excerpt, locale, tag, slug, coverUrl, leadService, published } = body;

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(excerpt !== undefined && { excerpt }),
        ...(locale && { locale }),
        ...(tag !== undefined && { tag }),
        ...(slug && { slug }),
        ...(coverUrl !== undefined && { coverUrl }),
        ...(leadService !== undefined && { leadService }),
        ...(published !== undefined && { 
          published,
          publishedAt: published ? new Date() : null,
        }),
      },
    });

    return success(post);
  } catch (error: any) {
    console.error("Error updating blog post:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  try {
    const { id } = await params;

    await prisma.blogPost.delete({
      where: { id },
    });

    return success({ message: "Blog post deleted" });
  } catch (error: any) {
    console.error("Error deleting blog post:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
