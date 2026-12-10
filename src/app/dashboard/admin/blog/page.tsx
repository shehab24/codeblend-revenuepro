import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { NewspaperIcon, PlusIcon } from "@heroicons/react/24/outline";
import { prisma } from "@/lib/prisma";
import { DASH_BTN, PageHeader } from "@/components/dashboard/ui";
import { BlogListClient } from "./client";

export default async function BlogAdminPage() {
  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "admin") redirect("/dashboard/user");

  let posts: { id: string; slug: string; locale: string; title: string; tag: string | null; published: boolean; publishedAt: Date | null; updatedAt: Date }[] = [];
  let setupError: string | null = null;
  try {
    posts = await prisma.blogPost.findMany({
      orderBy: [{ published: "asc" }, { publishedAt: "desc" }, { updatedAt: "desc" }],
      select: { id: true, slug: true, locale: true, title: true, tag: true, published: true, publishedAt: true, updatedAt: true },
    });
  } catch {
    setupError = "The BlogPost table doesn't exist yet. Run `npx prisma db push` once to create it.";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website"
        title="Blog posts"
        description="Write and publish articles for codeblend.co/blog. Posts are written in Markdown; English posts appear on both blogs, Bangla posts on the Bangla blog."
        icon={<NewspaperIcon className="h-6 w-6" />}
        actions={
          !setupError && (
            <Link href="/dashboard/admin/blog/new" className={DASH_BTN.primary}>
              <PlusIcon className="h-4 w-4" /> New post
            </Link>
          )
        }
      />
      {setupError ? (
        <div className="rounded-2xl bg-amber-50 p-5 text-sm text-amber-800 ring-1 ring-amber-200">{setupError}</div>
      ) : (
        <BlogListClient initial={posts} />
      )}
    </div>
  );
}
