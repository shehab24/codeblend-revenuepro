import { test, describe } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import {
  MAX_ATTEMPTS,
  RETRY_DELAYS_MS,
  buildRedirectUrl,
  getExpiryMinutes,
  isPrivateIp,
  mapStatus,
  nextRetryAt,
  signWebhook,
  toPublicPayment,
  validateWebhookUrl,
  type PaymentLike,
} from "../core";

const created = new Date("2026-11-22T10:00:00.000Z");
const base: PaymentLike = {
  id: "pay_1",
  orderId: "ORDER_1001",
  status: "pending",
  amount: 500,
  method: null,
  trxId: null,
  senderNumber: null,
  expiresAt: new Date("2026-11-22T10:30:00.000Z"),
  paidAt: null,
  paidAmount: null,
  createdAt: created,
  updatedAt: created,
};
const at = (iso: string) => new Date(iso);

describe("status mapping", () => {
  test("pending inside the window is PENDING", () => {
    assert.equal(mapStatus(base, at("2026-11-22T10:29:59Z"), 30), "PENDING");
  });
  test("pending past expiresAt is EXPIRED", () => {
    assert.equal(mapStatus(base, at("2026-11-22T10:30:00Z"), 30), "EXPIRED");
  });
  test("legacy row without expiresAt expires at createdAt + window", () => {
    const legacy = { ...base, expiresAt: null };
    assert.equal(mapStatus(legacy, at("2026-11-22T10:14:00Z"), 15), "PENDING");
    assert.equal(mapStatus(legacy, at("2026-11-22T10:15:00Z"), 15), "EXPIRED");
  });
  test("submitted bank transfer stays PENDING and never auto-expires", () => {
    assert.equal(mapStatus({ ...base, method: "bank" }, at("2026-11-25T00:00:00Z"), 30), "PENDING");
  });
  test("TrxID submitted for manual verification stays PENDING and never auto-expires", () => {
    const submitted = { ...base, method: "bkash", trxId: "DKL5RNF4AB", senderNumber: "01731258345" };
    assert.equal(mapStatus(submitted, at("2026-11-25T00:00:00Z"), 30), "PENDING");
    assert.equal(toPublicPayment(submitted, at("2026-11-25T00:00:00Z"), 30).paid_amount, null);
  });
  test("final states map 1:1", () => {
    assert.equal(mapStatus({ ...base, status: "completed" }, at("2026-12-01T00:00:00Z"), 30), "COMPLETED");
    assert.equal(mapStatus({ ...base, status: "failed" }, created, 30), "FAILED");
    assert.equal(mapStatus({ ...base, status: "cancelled" }, created, 30), "CANCELLED");
    assert.equal(mapStatus({ ...base, status: "expired" }, created, 30), "EXPIRED");
  });
  test("unknown internal states are never reported as COMPLETED", () => {
    assert.equal(mapStatus({ ...base, status: "submitted" }, created, 30), "PENDING");
  });
  test("expiry window is configurable and falls back to 30", () => {
    assert.equal(getExpiryMinutes({ CODEPAY_PAYMENT_EXPIRY_MINUTES: "45" }), 45);
    assert.equal(getExpiryMinutes({ CODEPAY_PAYMENT_EXPIRY_MINUTES: "abc" }), 30);
    assert.equal(getExpiryMinutes({}), 30);
  });
});

describe("public payment shape", () => {
  test("pending payment has null paid fields", () => {
    const p = toPublicPayment(base, at("2026-11-22T10:05:00Z"), 30);
    assert.deepEqual(p, {
      success: true,
      payment_id: "pay_1",
      order_id: "ORDER_1001",
      status: "PENDING",
      amount: 500,
      paid_amount: null,
      currency: "BDT",
      method: null,
      trx_id: null,
      sender_number: null,
      paid_at: null,
      created_at: "2026-11-22T10:00:00.000Z",
    });
  });
  test("completed payment reports paid amount, method and paid_at", () => {
    const paid = {
      ...base,
      status: "completed",
      method: "bKash",
      trxId: "DKL5RNF4AB",
      senderNumber: "01731258345",
      paidAmount: 500,
      paidAt: at("2026-11-22T10:07:12.000Z"),
    };
    const p = toPublicPayment(paid, at("2026-11-22T11:00:00Z"), 30);
    assert.equal(p.status, "COMPLETED");
    assert.equal(p.paid_amount, 500);
    assert.equal(p.method, "bkash");
    assert.equal(p.trx_id, "DKL5RNF4AB");
    assert.equal(p.paid_at, "2026-11-22T10:07:12.000Z");
  });
  test("legacy completed row falls back to amount and updatedAt", () => {
    const legacy = { ...base, status: "completed", updatedAt: at("2026-11-22T10:09:00.000Z"), paidAt: null, paidAmount: null };
    const p = toPublicPayment(legacy, at("2026-11-23T00:00:00Z"), 30);
    assert.equal(p.paid_amount, 500);
    assert.equal(p.paid_at, "2026-11-22T10:09:00.000Z");
  });
});

describe("webhook signature", () => {
  const secret = "whsec_test_secret";
  const timestamp = 1700000000;
  const body = '{"event":"payment.completed","id":"evt_test_1","payment_id":"pay_1","status":"COMPLETED"}';
  // Computed independently: printf '%s' "1700000000.$body" | openssl dgst -sha256 -hmac whsec_test_secret
  const expected = "e3ccaa3640dfca96731adfb7fb6333464131cda6526696118f014bbf75d4a13a";

  test("matches the fixed vector", () => {
    assert.equal(signWebhook(secret, timestamp, body), expected);
  });
  test("string and number timestamps sign the same", () => {
    assert.equal(signWebhook(secret, "1700000000", body), expected);
  });
  test("the documented merchant verification snippet accepts it", () => {
    const sig = signWebhook(secret, timestamp, body);
    const check = crypto.createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
    assert.ok(crypto.timingSafeEqual(Buffer.from(check), Buffer.from(sig)));
  });
  test("any change to body, timestamp or secret changes the signature", () => {
    assert.notEqual(signWebhook(secret, timestamp, body + " "), expected);
    assert.notEqual(signWebhook(secret, timestamp + 1, body), expected);
    assert.notEqual(signWebhook("whsec_other", timestamp, body), expected);
  });
});

describe("retry scheduling", () => {
  const t0 = new Date("2026-11-22T00:00:00.000Z");
  const min = 60_000;
  test("backs off 1m, 5m, 15m, 1h, 3h, 6h, 12h", () => {
    const expectedMinutes = [1, 5, 15, 60, 180, 360, 720];
    expectedMinutes.forEach((m, i) => {
      assert.equal(nextRetryAt(i + 1, t0)!.getTime() - t0.getTime(), m * min, `after attempt ${i + 1}`);
    });
  });
  test("gives up after the 8th attempt (~22h20m of retries)", () => {
    assert.equal(MAX_ATTEMPTS, 8);
    assert.equal(nextRetryAt(8, t0), null);
    const total = RETRY_DELAYS_MS.reduce((a, b) => a + b, 0);
    assert.equal(total, 1341 * min);
  });
  test("invalid attempt counts never schedule", () => {
    assert.equal(nextRetryAt(0, t0), null);
  });
});

describe("redirect URL", () => {
  const params = { paymentId: "pay_1", status: "COMPLETED" as const };
  test("without an existing query string", () => {
    assert.equal(buildRedirectUrl("https://shop.com/thanks", params), "https://shop.com/thanks?payment_id=pay_1&status=COMPLETED");
  });
  test("with an existing query string", () => {
    assert.equal(
      buildRedirectUrl("https://shop.com/thanks?ref=abc", { ...params, status: "PENDING" }),
      "https://shop.com/thanks?ref=abc&payment_id=pay_1&status=PENDING"
    );
  });
  test("keeps a #fragment at the end", () => {
    assert.equal(
      buildRedirectUrl("https://shop.com/thanks?x=1#done", params),
      "https://shop.com/thanks?x=1&payment_id=pay_1&status=COMPLETED#done"
    );
  });
  test("trailing ? or & doesn't double the separator", () => {
    assert.equal(buildRedirectUrl("https://shop.com/t?", params), "https://shop.com/t?payment_id=pay_1&status=COMPLETED");
    assert.equal(buildRedirectUrl("https://shop.com/t?a=1&", params), "https://shop.com/t?a=1&payment_id=pay_1&status=COMPLETED");
  });
  test("appends legacy order_id when given, URL-encoded", () => {
    assert.equal(
      buildRedirectUrl("/callback", { ...params, orderId: "A B&C" }),
      "/callback?payment_id=pay_1&status=COMPLETED&order_id=A%20B%26C"
    );
  });
});

describe("webhook URL validation / SSRF", () => {
  const prod = { production: true };
  test("requires https", () => {
    assert.equal(validateWebhookUrl("http://shop.com/hook", prod).ok, false);
    assert.equal(validateWebhookUrl("https://shop.com/hook", prod).ok, true);
  });
  test("rejects junk and credentials", () => {
    assert.equal(validateWebhookUrl("not a url", prod).ok, false);
    assert.equal(validateWebhookUrl(123, prod).ok, false);
    assert.equal(validateWebhookUrl("https://user:pw@shop.com/hook", prod).ok, false);
  });
  test("blocks localhost, internal names and private IPs in production", () => {
    for (const u of [
      "https://localhost/hook",
      "https://api.localhost/hook",
      "https://intranet/hook",
      "https://db.internal/hook",
      "https://127.0.0.1/hook",
      "https://10.1.2.3/hook",
      "https://192.168.1.10/hook",
      "https://169.254.169.254/latest",
      "https://[::1]/hook",
    ]) {
      assert.equal(validateWebhookUrl(u, prod).ok, false, u);
    }
  });
  test("allows localhost outside production", () => {
    assert.equal(validateWebhookUrl("https://localhost:3001/hook", { production: false }).ok, true);
  });
  test("isPrivateIp", () => {
    for (const ip of ["127.0.0.1", "10.0.0.1", "172.16.5.4", "172.31.255.255", "192.168.0.1", "169.254.1.1", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) {
      assert.equal(isPrivateIp(ip), true, ip);
    }
    for (const ip of ["8.8.8.8", "172.32.0.1", "104.21.3.4", "2606:4700::1111", "::ffff:8.8.8.8"]) {
      assert.equal(isPrivateIp(ip), false, ip);
    }
  });
});
