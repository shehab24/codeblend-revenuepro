/**
 * CodePay core logic: pure functions with no database / Next.js imports so they can be
 * unit-tested with plain Node (`npm test`). Server-only (uses node:crypto / node:net).
 */
import crypto from "crypto";
import net from "net";

// ─── Statuses ────────────────────────────────────────────────────────────────

export type PublicPaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "EXPIRED";

/** Internal (database) statuses, stored lowercase on CodePayPayment.status. */
export type InternalPaymentStatus = "pending" | "completed" | "expired" | "cancelled" | "failed";

export type WebhookEvent = "payment.completed" | "payment.failed" | "payment.cancelled" | "payment.expired";

export const DEFAULT_EXPIRY_MINUTES = 30;

/** Checkout expiry window in minutes. Configurable with CODEPAY_PAYMENT_EXPIRY_MINUTES. */
export function getExpiryMinutes(env: Record<string, string | undefined> = process.env): number {
  const n = Number(env.CODEPAY_PAYMENT_EXPIRY_MINUTES);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_EXPIRY_MINUTES;
}

export function computeExpiresAt(createdAt: Date, expiryMinutes: number): Date {
  return new Date(createdAt.getTime() + expiryMinutes * 60_000);
}

/** The subset of CodePayPayment that the public API needs. */
export interface PaymentLike {
  id: string;
  orderId: string;
  status: string;
  amount: number;
  method: string | null;
  trxId: string | null;
  senderNumber: string | null;
  expiresAt?: Date | null;
  paidAt?: Date | null;
  paidAmount?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * The customer submitted payment details that couldn't be matched automatically yet (a bank transfer,
 * or a TrxID / number submitted for manual verification). `method` is only set on a pending checkout
 * by such a submission. It stays PENDING until the SMS syncs or the merchant decides, and never auto-expires.
 */
export function isAwaitingManualReview(p: Pick<PaymentLike, "status" | "method">): boolean {
  return p.status === "pending" && !!p.method;
}

/** True when a still-pending checkout has passed its expiry time. */
export function isPastExpiry(p: PaymentLike, now: Date, expiryMinutes: number): boolean {
  if (p.status !== "pending" || isAwaitingManualReview(p)) return false;
  const expiresAt = p.expiresAt ?? computeExpiresAt(p.createdAt, expiryMinutes);
  return now.getTime() >= expiresAt.getTime();
}

/**
 * Maps an internal payment onto the five public statuses.
 * COMPLETED only ever means "money verified as received" (status "completed" is only set after
 * a TrxID / SMS match). Anything not verified yet is PENDING.
 */
export function mapStatus(p: PaymentLike, now: Date, expiryMinutes: number): PublicPaymentStatus {
  switch (p.status) {
    case "completed":
      return "COMPLETED";
    case "failed":
      return "FAILED";
    case "cancelled":
      return "CANCELLED";
    case "expired":
      return "EXPIRED";
    case "pending":
      return isPastExpiry(p, now, expiryMinutes) ? "EXPIRED" : "PENDING";
    default:
      return "PENDING"; // unknown states are never reported as paid
  }
}

export const EVENT_FOR_STATUS: Partial<Record<PublicPaymentStatus, WebhookEvent>> = {
  COMPLETED: "payment.completed",
  FAILED: "payment.failed",
  CANCELLED: "payment.cancelled",
  EXPIRED: "payment.expired",
};

const PUBLIC_METHODS = new Set(["bkash", "nagad", "rocket", "bank", "upay", "cellfin", "tap"]);

export function normalizeMethod(method: string | null): string | null {
  if (!method) return null;
  const m = method.trim().toLowerCase();
  return PUBLIC_METHODS.has(m) ? m : null;
}

export interface PublicPayment {
  success: true;
  payment_id: string;
  order_id: string;
  status: PublicPaymentStatus;
  amount: number;
  paid_amount: number | null;
  currency: "BDT";
  method: string | null;
  trx_id: string | null;
  sender_number: string | null;
  paid_at: string | null;
  created_at: string;
}

/** Builds the status endpoint response (also the webhook body, minus `event` / `id`). */
export function toPublicPayment(p: PaymentLike, now: Date, expiryMinutes: number): PublicPayment {
  const status = mapStatus(p, now, expiryMinutes);
  const completed = status === "COMPLETED";
  return {
    success: true,
    payment_id: p.id,
    order_id: p.orderId,
    status,
    amount: p.amount,
    paid_amount: completed ? (p.paidAmount ?? p.amount) : null,
    currency: "BDT",
    method: normalizeMethod(p.method),
    trx_id: p.trxId || null,
    sender_number: p.senderNumber || null,
    // Legacy completed rows have no paidAt; updatedAt is when they were marked completed
    paid_at: completed ? (p.paidAt ?? p.updatedAt).toISOString() : null,
    created_at: p.createdAt.toISOString(),
  };
}

// ─── Redirect URL ────────────────────────────────────────────────────────────

/**
 * Appends payment_id, status (and the legacy order_id) to the merchant's redirect_url,
 * keeping any existing query string and #fragment. Works for absolute and relative URLs.
 */
export function buildRedirectUrl(
  redirectUrl: string,
  params: { paymentId: string; status: PublicPaymentStatus; orderId?: string }
): string {
  const hashIndex = redirectUrl.indexOf("#");
  const base = hashIndex === -1 ? redirectUrl : redirectUrl.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : redirectUrl.slice(hashIndex);

  const parts = [
    `payment_id=${encodeURIComponent(params.paymentId)}`,
    `status=${encodeURIComponent(params.status)}`,
  ];
  if (params.orderId !== undefined) parts.push(`order_id=${encodeURIComponent(params.orderId)}`);

  let sep = "?";
  if (base.includes("?")) sep = base.endsWith("?") || base.endsWith("&") ? "" : "&";
  return `${base}${sep}${parts.join("&")}${hash}`;
}

// ─── Webhook signing ─────────────────────────────────────────────────────────

/** Hex HMAC-SHA256 of "{timestamp}.{rawBody}" with the merchant's webhook secret. */
export function signWebhook(secret: string, timestamp: number | string, rawBody: string): string {
  return crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
}

export function generateWebhookSecret(): string {
  return `whsec_${crypto.randomBytes(24).toString("hex")}`;
}

export function generateEventId(): string {
  return `evt_${crypto.randomBytes(12).toString("hex")}`;
}

// ─── Retry schedule ──────────────────────────────────────────────────────────

/** Delay after failed attempt N (1-based): 1m, 5m, 15m, 1h, 3h, 6h, 12h ≈ 22h20m in total. */
export const RETRY_DELAYS_MS = [
  1 * 60_000,
  5 * 60_000,
  15 * 60_000,
  60 * 60_000,
  3 * 60 * 60_000,
  6 * 60 * 60_000,
  12 * 60 * 60_000,
];

export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1; // first try + 7 retries

/**
 * When to try again after `attemptsMade` failed attempts, or null to give up (mark failed).
 */
export function nextRetryAt(attemptsMade: number, from: Date): Date | null {
  if (attemptsMade < 1 || attemptsMade > RETRY_DELAYS_MS.length) return null;
  return new Date(from.getTime() + RETRY_DELAYS_MS[attemptsMade - 1]);
}

export function isSuccessStatus(code: number): boolean {
  return code >= 200 && code < 300;
}

// ─── Webhook URL validation / SSRF ──────────────────────────────────────────

function ipv4ToInt(ip: string): number {
  return ip.split(".").reduce((acc, o) => (acc << 8) + Number(o), 0) >>> 0;
}

function inV4Range(ip: string, cidr: string): boolean {
  const [range, bitsStr] = cidr.split("/");
  const bits = Number(bitsStr);
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(range) & mask);
}

const PRIVATE_V4 = [
  "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12",
  "192.0.0.0/24", "192.0.2.0/24", "192.168.0.0/16", "198.18.0.0/15", "198.51.100.0/24",
  "203.0.113.0/24", "224.0.0.0/4", "240.0.0.0/4",
];

/** True for loopback, private, link-local, CGNAT, multicast, reserved and documentation ranges. */
export function isPrivateIp(ip: string): boolean {
  const kind = net.isIP(ip);
  if (kind === 4) return PRIVATE_V4.some((c) => inV4Range(ip, c));
  if (kind === 6) {
    const v6 = ip.toLowerCase().replace(/^\[|\]$/g, "");
    if (v6 === "::" || v6 === "::1") return true;
    const mapped = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]);
    if (/^::ffff:[0-9a-f]{1,4}:[0-9a-f]{1,4}$/.test(v6)) return true; // hex-form mapped v4: treat as unsafe
    const first = parseInt(v6.split(":")[0] || "0", 16);
    if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
    if ((first & 0xffc0) === 0xfe80) return true; // fe80::/10 link local
    if ((first & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    if (v6.startsWith("64:ff9b:")) return true; // NAT64
    if (v6.startsWith("2001:db8:")) return true; // documentation
    return false;
  }
  return false;
}

export type UrlCheck = { ok: true; url: URL } | { ok: false; reason: string };

/**
 * Syntax-level webhook URL checks. In production, localhost / internal hostnames and
 * private IP literals are rejected. (Hostnames are additionally DNS-checked at delivery time.)
 */
export function validateWebhookUrl(raw: unknown, opts: { production: boolean }): UrlCheck {
  if (typeof raw !== "string" || !raw.trim()) return { ok: false, reason: "webhook_url must be a string." };
  if (raw.length > 2048) return { ok: false, reason: "webhook_url is too long." };
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, reason: "webhook_url is not a valid URL." };
  }
  if (url.protocol !== "https:") return { ok: false, reason: "webhook_url must use https." };
  if (url.username || url.password) return { ok: false, reason: "webhook_url must not contain credentials." };

  if (opts.production) {
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      !host.includes(".") && !net.isIP(host)
    ) {
      return { ok: false, reason: "webhook_url must be a public host." };
    }
    if (net.isIP(host) && isPrivateIp(host)) {
      return { ok: false, reason: "webhook_url must not point to a private or internal IP." };
    }
  }
  return { ok: true, url };
}
