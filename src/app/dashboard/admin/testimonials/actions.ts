"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { uploadToImageKit } from "@/lib/imagekit";
import { SAMPLE_TESTIMONIALS } from "@/content/site";

async function verifyAdmin() {
  const user = await currentUser();
  if (!user || user.publicMetadata?.role !== "admin") throw new Error("Unauthorized access");
}

function refresh() {
  revalidatePath("/dashboard/admin/testimonials");
  revalidatePath("/[lang]", "page");
}

export type TestimonialInput = {
  name: string;
  role?: string;
  company?: string;
  quote: string;
  rating: number;
  service?: string;
  sourceUrl?: string;
  locale: string;
  order: number;
  published: boolean;
  /** Existing avatar URL; cleared when empty. */
  avatarUrl?: string;
  /** New avatar upload (data URL). */
  avatarBase64?: string;
  avatarFileName?: string;
};

const LOCALES = new Set(["all", "en", "bn"]);

async function toData(input: TestimonialInput) {
  const name = input.name.trim();
  const quote = input.quote.trim();
  if (!name) throw new Error("Name is required.");
  if (!quote) throw new Error("Quote is required.");
  const sourceUrl = input.sourceUrl?.trim() || null;
  if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) throw new Error("Review link must start with http:// or https://");

  let avatarUrl = input.avatarUrl?.trim() || null;
  if (input.avatarBase64 && input.avatarFileName) {
    try {
      avatarUrl = await uploadToImageKit(input.avatarBase64, `testimonial-${input.avatarFileName}`);
    } catch (err) {
      throw new Error(`Photo upload failed: ${err instanceof Error ? err.message : err}`);
    }
  }

  return {
    name,
    quote,
    role: input.role?.trim() || null,
    company: input.company?.trim() || null,
    service: input.service?.trim() || null,
    sourceUrl,
    avatarUrl,
    rating: Math.min(5, Math.max(1, Math.round(input.rating) || 5)),
    locale: LOCALES.has(input.locale) ? input.locale : "all",
    order: Math.max(0, Math.round(input.order) || 0),
    published: !!input.published,
  };
}

export async function createTestimonial(input: TestimonialInput) {
  await verifyAdmin();
  const testimonial = await prisma.testimonial.create({ data: await toData(input) });
  refresh();
  return testimonial;
}

export async function updateTestimonial(id: string, input: TestimonialInput) {
  await verifyAdmin();
  const testimonial = await prisma.testimonial.update({ where: { id }, data: await toData(input) });
  refresh();
  return testimonial;
}

export async function setTestimonialPublished(id: string, published: boolean) {
  await verifyAdmin();
  const testimonial = await prisma.testimonial.update({ where: { id }, data: { published } });
  refresh();
  return testimonial;
}

export async function deleteTestimonial(id: string) {
  await verifyAdmin();
  await prisma.testimonial.delete({ where: { id } });
  refresh();
}

// The sample reviews the homepage shows in dev (src/content/site.ts), added as
// unpublished drafts so they can be seen and edited here. They are placeholders,
// not real client reviews: replace them with real quotes before publishing.
export async function createSampleTestimonials() {
  await verifyAdmin();
  const created = await prisma.$transaction(
    SAMPLE_TESTIMONIALS.map((t, i) =>
      prisma.testimonial.create({
        data: {
          name: t.name,
          role: t.role,
          company: t.company,
          quote: t.quote,
          service: t.service,
          rating: t.rating,
          locale: "en",
          order: 100 + i,
          published: false,
        },
      }),
    ),
  );
  refresh();
  return created;
}
