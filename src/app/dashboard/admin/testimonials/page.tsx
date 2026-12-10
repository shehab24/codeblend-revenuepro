import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ChatBubbleBottomCenterTextIcon } from "@heroicons/react/24/outline";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/ui";
import { TestimonialsAdminClient } from "./client";

export default async function TestimonialsAdminPage() {
  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "admin") redirect("/dashboard/user");

  let testimonials: Awaited<ReturnType<typeof prisma.testimonial.findMany>> = [];
  let setupError: string | null = null;
  try {
    testimonials = await prisma.testimonial.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
  } catch {
    setupError = "The Testimonial table doesn't exist yet. Run `npx prisma db push` once to create it.";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website"
        title="Testimonials"
        description="Client quotes shown on the website's home page. Only published ones are visible; the section stays hidden until at least one is published."
        icon={<ChatBubbleBottomCenterTextIcon className="h-6 w-6" />}
      />
      {setupError ? (
        <div className="rounded-2xl bg-amber-50 p-5 text-sm text-amber-800 ring-1 ring-amber-200">{setupError}</div>
      ) : (
        <TestimonialsAdminClient initial={testimonials} />
      )}
    </div>
  );
}
