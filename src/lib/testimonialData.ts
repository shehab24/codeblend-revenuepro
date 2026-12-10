// Validation shared by the admin dashboard (server actions) and the content API.
import { revalidatePath } from "next/cache";

/** Re-render the admin list and the pages that show testimonials. */
export function refreshTestimonials() {
  revalidatePath("/dashboard/admin/testimonials");
  revalidatePath("/[lang]", "page");
  revalidatePath("/[lang]/pricing", "page");
}

export type TestimonialFields = {
  name?: unknown;
  role?: unknown;
  company?: unknown;
  quote?: unknown;
  rating?: unknown;
  service?: unknown;
  sourceUrl?: unknown;
  avatarUrl?: unknown;
  locale?: unknown;
  order?: unknown;
  published?: unknown;
};

const LOCALES = new Set(["all", "en", "bn"]);

const text = (v: unknown) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());
const optional = (v: unknown) => text(v) || null;

function url(v: unknown, label: string) {
  const s = text(v);
  if (s && !/^https?:\/\//i.test(s)) throw new Error(`${label} must start with http:// or https://`);
  return s || null;
}

/**
 * Turns input into Prisma data. With `partial`, only fields present in the
 * input are returned (for updates); otherwise name and quote are required.
 */
export function testimonialData(input: TestimonialFields, partial = false) {
  const has = (k: keyof TestimonialFields) => !partial || k in input;
  const data: Record<string, unknown> = {};

  if (has("name")) {
    const name = text(input.name);
    if (!name) throw new Error("name is required.");
    data.name = name.slice(0, 120);
  }
  if (has("quote")) {
    const quote = text(input.quote);
    if (!quote) throw new Error("quote is required.");
    data.quote = quote.slice(0, 2000);
  }
  if (has("role")) data.role = optional(input.role);
  if (has("company")) data.company = optional(input.company);
  if (has("service")) data.service = optional(input.service);
  if (has("sourceUrl")) data.sourceUrl = url(input.sourceUrl, "sourceUrl");
  if (has("avatarUrl")) data.avatarUrl = url(input.avatarUrl, "avatarUrl");
  if (has("rating")) data.rating = Math.min(5, Math.max(1, Math.round(Number(input.rating)) || 5));
  if (has("locale")) data.locale = LOCALES.has(text(input.locale)) ? text(input.locale) : "all";
  if (has("order")) data.order = Math.max(0, Math.round(Number(input.order)) || 0);
  if (has("published")) data.published = input.published === true || input.published === "true";

  return data;
}
