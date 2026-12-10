import { prisma } from "@/lib/prisma";
import { checkContentApiKey } from "@/lib/apiKey";
import { refreshTestimonials, testimonialData } from "@/lib/testimonialData";

// Content API for testimonials. Auth: "Authorization: Bearer $CONTENT_API_KEY".
//   GET  /api/v1/testimonials[?published=true|false]  list (drafts included)
//   POST /api/v1/testimonials                          create (draft unless "published": true)

export async function GET(request: Request) {
  const denied = checkContentApiKey(request);
  if (denied) return denied;
  const p = new URL(request.url).searchParams.get("published");
  const testimonials = await prisma.testimonial.findMany({
    where: p === "true" ? { published: true } : p === "false" ? { published: false } : {},
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  return Response.json({ testimonials });
}

export async function POST(request: Request) {
  const denied = checkContentApiKey(request);
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Send a JSON object." }, { status: 400 });
  try {
    const data = testimonialData(body) as Parameters<typeof prisma.testimonial.create>[0]["data"];
    const testimonial = await prisma.testimonial.create({ data });
    refreshTestimonials();
    return Response.json({ testimonial }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Invalid input" }, { status: 400 });
  }
}
