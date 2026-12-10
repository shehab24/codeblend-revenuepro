import { timingSafeEqual } from "crypto";

/**
 * Checks "Authorization: Bearer <key>" against CONTENT_API_KEY.
 * Returns an error Response when the request is not allowed, otherwise null.
 * The API is switched off (503) until CONTENT_API_KEY is set.
 */
export function checkContentApiKey(request: Request): Response | null {
  const expected = process.env.CONTENT_API_KEY;
  if (!expected || expected.length < 24) {
    return Response.json({ error: "Content API is disabled: set CONTENT_API_KEY (24+ characters)." }, { status: 503 });
  }
  const header = request.headers.get("authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
