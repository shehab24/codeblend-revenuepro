import { prisma } from "@/lib/prisma";
import { checkContentApiKey } from "@/lib/apiKey";
import { refreshTestimonials, testimonialData } from "@/lib/testimonialData";

// GET / PATCH / DELETE /api/v1/testimonials/:id
// PATCH changes only the fields you send, e.g. { "published": true }.

const notFound = () => Response.json({ error: "Testimonial not found" }, { status: 404 });

export async function GET(request: Request, ctx: RouteContext<"/api/v1/testimonials/[id]">) {
  const denied = checkContentApiKey(request);
  if (denied) return denied;
  const { id } = await ctx.params;
  const testimonial = await prisma.testimonial.findUnique({ where: { id } });
  return testimonial ? Response.json({ testimonial }) : notFound();
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/v1/testimonials/[id]">) {
  const denied = checkContentApiKey(request);
  if (denied) return denied;
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Send a JSON object." }, { status: 400 });
  let data;
  try {
    data = testimonialData(body, true);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Invalid input" }, { status: 400 });
  }
  if (!(await prisma.testimonial.findUnique({ where: { id }, select: { id: true } }))) return notFound();
  const testimonial = await prisma.testimonial.update({ where: { id }, data });
  refreshTestimonials();
  return Response.json({ testimonial });
}

export async function DELETE(request: Request, ctx: RouteContext<"/api/v1/testimonials/[id]">) {
  const denied = checkContentApiKey(request);
  if (denied) return denied;
  const { id } = await ctx.params;
  const { count } = await prisma.testimonial.deleteMany({ where: { id } });
  if (count === 0) return notFound();
  refreshTestimonials();
  return Response.json({ deleted: id });
}
