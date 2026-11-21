/**
 * CodePay payment state changes + signed webhook delivery.
 *
 * There is no job queue in this project, so deliveries are stored in CodePayWebhookDelivery:
 *  - the first attempt runs right after the request finishes (next/server `after`),
 *  - retries are picked up by the cron route /api/v1/cron/codepay-webhooks (call it every minute),
 *    which also expires unpaid checkouts.
 */
import dns from "dns";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  EVENT_FOR_STATUS,
  InternalPaymentStatus,
  MAX_ATTEMPTS,
  WebhookEvent,
  generateEventId,
  generateWebhookSecret,
  getExpiryMinutes,
  isPastExpiry,
  isPrivateIp,
  isSuccessStatus,
  mapStatus,
  nextRetryAt,
  signWebhook,
  toPublicPayment,
  validateWebhookUrl,
} from "./core";

const DELIVERY_TIMEOUT_MS = 10_000;
const LEASE_MS = 2 * 60_000; // claimed deliveries are not picked up again for 2 minutes
const SNIPPET_LENGTH = 500;

export const isProductionEnv = () => process.env.NODE_ENV === "production";

/** Runs `fn` after the current response (inside a request), or right away otherwise (cron/scripts). */
function runInBackground(fn: () => Promise<unknown>) {
  try {
    after(async () => {
      await fn().catch((err) => console.error("[CodePay Webhooks] background task failed:", err));
    });
  } catch {
    void fn().catch((err) => console.error("[CodePay Webhooks] background task failed:", err));
  }
}

/** Returns the merchant's webhook secret, creating one if it doesn't exist yet. */
export async function ensureWebhookSecret(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { codepayWebhookSecret: true } });
  if (user?.codepayWebhookSecret) return user.codepayWebhookSecret;
  const secret = generateWebhookSecret();
  // Only set it if still empty, so two concurrent calls can't hand out different secrets
  await prisma.user.updateMany({ where: { id: userId, codepayWebhookSecret: null }, data: { codepayWebhookSecret: secret } });
  const fresh = await prisma.user.findUnique({ where: { id: userId }, select: { codepayWebhookSecret: true } });
  return fresh!.codepayWebhookSecret!;
}

/**
 * Atomically moves a PENDING payment to a final state and queues the matching webhook.
 * Returns the updated payment, or null if it was no longer pending (someone else got there first).
 */
export async function transitionPayment(
  paymentId: string,
  to: Exclude<InternalPaymentStatus, "pending">,
  data: { method?: string; trxId?: string | null; senderNumber?: string | null; paidAmount?: number } = {}
) {
  const now = new Date();
  const result = await prisma.codePayPayment.updateMany({
    where: { id: paymentId, status: "pending" },
    data: {
      status: to,
      ...data,
      ...(to === "completed" ? { paidAt: now } : {}),
    },
  });
  if (result.count !== 1) return null;

  const payment = await prisma.codePayPayment.findUnique({ where: { id: paymentId } });
  if (!payment) return null;

  const event = EVENT_FOR_STATUS[mapStatus(payment, now, getExpiryMinutes())];
  if (event) await queuePaymentEvent(paymentId, event);
  return payment;
}

/** If a pending checkout is past its expiry, marks it EXPIRED (and queues payment.expired). */
export async function expireIfDue<P extends Parameters<typeof isPastExpiry>[0]>(payment: P): Promise<P> {
  if (!isPastExpiry(payment, new Date(), getExpiryMinutes())) return payment;
  const updated = await transitionPayment(payment.id, "expired");
  if (updated) return updated as unknown as P;
  const fresh = await prisma.codePayPayment.findUnique({ where: { id: payment.id } });
  return (fresh as unknown as P) ?? payment;
}

/**
 * Creates the delivery record for an event (once per payment + event) and schedules the first attempt.
 * Does nothing when neither the checkout nor the merchant has a webhook URL.
 */
export async function queuePaymentEvent(paymentId: string, event: WebhookEvent) {
  const payment = await prisma.codePayPayment.findUnique({
    where: { id: paymentId },
    include: { user: { select: { id: true, codepayWebhookUrl: true } } },
  });
  if (!payment) return null;

  const url = payment.webhookUrl || payment.user.codepayWebhookUrl;
  if (!url) return null;

  await ensureWebhookSecret(payment.userId);

  const id = generateEventId();
  // Serialized once; these exact bytes are signed and sent on every attempt
  const payload = JSON.stringify({
    event,
    id,
    ...toPublicPayment(payment, new Date(), getExpiryMinutes()),
  });

  try {
    const delivery = await prisma.codePayWebhookDelivery.create({
      data: { id, userId: payment.userId, paymentId, event, url, payload, nextAttemptAt: new Date() },
    });
    runInBackground(() => deliverWebhook(delivery.id));
    return delivery;
  } catch (err: any) {
    if (err?.code === "P2002") return null; // this event was already queued for this payment
    throw err;
  }
}

/** DNS-resolves the webhook host and rejects private/internal addresses (production only). */
async function checkDestination(rawUrl: string): Promise<string | null> {
  const check = validateWebhookUrl(rawUrl, { production: isProductionEnv() });
  if (!check.ok) return check.reason;
  if (!isProductionEnv()) return null;
  try {
    const addrs = await dns.promises.lookup(check.url.hostname, { all: true });
    if (addrs.length === 0) return "Host did not resolve.";
    if (addrs.some((a) => isPrivateIp(a.address))) return "Blocked: host resolves to a private or internal IP.";
  } catch {
    return "DNS lookup failed.";
  }
  return null;
}

/**
 * Makes one delivery attempt and schedules the next retry (or marks it failed).
 * `manual` = triggered by the dashboard "Resend" button.
 */
export async function deliverWebhook(deliveryId: string, opts: { manual?: boolean } = {}) {
  const now = new Date();

  // Claim the delivery so the cron and an `after` task don't send it at the same moment
  const claim = await prisma.codePayWebhookDelivery.updateMany({
    where: opts.manual
      ? { id: deliveryId }
      : { id: deliveryId, status: "pending", nextAttemptAt: { lte: now } },
    data: { nextAttemptAt: new Date(now.getTime() + LEASE_MS) },
  });
  if (claim.count !== 1) return;

  const delivery = await prisma.codePayWebhookDelivery.findUnique({ where: { id: deliveryId } });
  if (!delivery) return;
  const wasPending = delivery.status === "pending";
  const secret = await ensureWebhookSecret(delivery.userId);
  const attemptNumber = delivery.attempts + 1;

  let statusCode: number | null = null;
  let snippet: string | null = null;
  let error: string | null = null;
  let permanent = false;
  const started = Date.now();

  const blocked = await checkDestination(delivery.url);
  if (blocked) {
    error = blocked;
    permanent = true;
  } else {
    const timestamp = Math.floor(Date.now() / 1000);
    try {
      const res = await fetch(delivery.url, {
        method: "POST",
        redirect: "manual", // never follow redirects
        signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "CodePay-Webhooks/1.0",
          "X-CodePay-Event": delivery.event,
          "X-CodePay-Timestamp": String(timestamp),
          "X-CodePay-Signature": signWebhook(secret, timestamp, delivery.payload),
        },
        body: delivery.payload,
        cache: "no-store",
      });
      statusCode = res.status;
      snippet = (await res.text().catch(() => "")).slice(0, SNIPPET_LENGTH);
    } catch (err: any) {
      error = err?.name === "TimeoutError" ? "Timed out after 10s" : String(err?.message || err).slice(0, 300);
    }
  }

  const durationMs = Date.now() - started;
  const succeeded = statusCode !== null && isSuccessStatus(statusCode);
  if (!succeeded && !error && statusCode !== null) error = `HTTP ${statusCode}`;

  // Manual resends that fail don't restart the automatic schedule of an already-finished delivery
  const retryAt = succeeded || permanent || (opts.manual && !wasPending) ? null : nextRetryAt(attemptNumber, new Date());

  await prisma.$transaction([
    prisma.codePayWebhookAttempt.create({
      data: { deliveryId, attemptNumber, url: delivery.url, statusCode, responseSnippet: snippet, error, durationMs },
    }),
    prisma.codePayWebhookDelivery.update({
      where: { id: deliveryId },
      data: {
        attempts: attemptNumber,
        lastStatusCode: statusCode,
        lastError: succeeded ? null : error,
        status: succeeded ? "succeeded" : retryAt ? "pending" : "failed",
        nextAttemptAt: retryAt,
        ...(succeeded ? { deliveredAt: new Date() } : {}),
      },
    }),
  ]);

  console.log(
    `[CodePay Webhooks] ${delivery.event} ${deliveryId} attempt ${attemptNumber}/${MAX_ATTEMPTS} → ${statusCode ?? error}` +
      (retryAt ? ` (retry at ${retryAt.toISOString()})` : "")
  );
}

/** Dashboard "Resend": one immediate attempt with the same event id and body. */
export async function resendDelivery(deliveryId: string, userId: string) {
  const delivery = await prisma.codePayWebhookDelivery.findFirst({ where: { id: deliveryId, userId } });
  if (!delivery) throw new Error("Delivery not found");
  await deliverWebhook(delivery.id, { manual: true });
  return prisma.codePayWebhookDelivery.findUnique({ where: { id: deliveryId } });
}

/** Cron: expire unpaid checkouts whose expiresAt has passed (legacy rows without expiresAt are expired lazily). */
export async function expireDuePayments(limit = 100) {
  const due = await prisma.codePayPayment.findMany({
    where: { status: "pending", expiresAt: { lte: new Date() }, NOT: { method: "bank" } },
    select: { id: true },
    take: limit,
  });
  let expired = 0;
  for (const p of due) {
    if (await transitionPayment(p.id, "expired")) expired++;
  }
  return expired;
}

/** Cron: send every delivery whose retry time has come. */
export async function processDueDeliveries(limit = 50) {
  const due = await prisma.codePayWebhookDelivery.findMany({
    where: { status: "pending", nextAttemptAt: { lte: new Date() } },
    select: { id: true },
    orderBy: { nextAttemptAt: "asc" },
    take: limit,
  });
  for (const d of due) {
    await deliverWebhook(d.id).catch((err) => console.error(`[CodePay Webhooks] delivery ${d.id} crashed:`, err));
  }
  return due.length;
}
