import { currentUser } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { NewspaperIcon } from "@heroicons/react/24/outline";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/ui";
import { PostEditor } from "./editor";

export default async function BlogEditPage(props: PageProps<"/dashboard/admin/blog/[id]">) {
  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "admin") redirect("/dashboard/user");

  const { id } = await props.params;
  const post = id === "new" ? null : await prisma.blogPost.findUnique({ where: { id } });
  if (id !== "new" && !post) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Blog"
        title={post ? "Edit post" : "New post"}
        icon={<NewspaperIcon className="h-6 w-6" />}
      />
      <PostEditor
        id={post?.id ?? null}
        initial={{
          title: post?.title ?? "",
          slug: post?.slug ?? "",
          locale: post?.locale ?? "en",
          excerpt: post?.excerpt ?? "",
          content: post?.content ?? "",
          tag: post?.tag ?? "",
          leadService: post?.leadService ?? "Free Consultation",
          coverUrl: post?.coverUrl ?? "",
          published: post?.published ?? false,
          publishedAt: post?.publishedAt ? post.publishedAt.toISOString().slice(0, 10) : "",
        }}
      />
    </div>
  );
}
