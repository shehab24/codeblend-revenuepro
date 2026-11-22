# CodePay Merchant API

Base URL: `https://codeblend.co/api/v1/codepay`

Every request is made **from your server** with these headers (find them in **Dashboard → CodePay → Developer API**):

```
X-CodePay-API-Key: cp_key_...
X-CodePay-API-Secret: cp_sec_...
```

Bad or missing credentials return `401`. A disabled or suspended gateway returns `403`.

---

## 1. Create a checkout

`POST /checkout`

| Field | Type | Required | Notes |
|---|---|---|---|
| `amount` | number | yes | BDT, greater than 0 |
| `order_id` | string | yes | Your own order reference |
| `customer_name` | string | no | |
| `customer_email` | string | no | |
| `redirect_url` | string | yes | Where the customer is sent after paying |
| `webhook_url` | string | no | **New.** Must be `https` on a public host. Overrides your dashboard default for this checkout. |

Response (unchanged):

```json
{ "success": true, "amount": 500, "order_id": "ORDER_1001", "payment_id": "cmhx…", "payment_url": "https://pay.codeblend.co/pay/codepay/cmhx…" }
```

A checkout that isn't paid within **30 minutes** becomes `EXPIRED`. The window is set by the server env `CODEPAY_PAYMENT_EXPIRY_MINUTES`.

---

## 2. Check payment status

```
GET /payments/{payment_id}
GET /payments?order_id={order_id}
```

Use the same two headers as checkout. You only ever see your own payments. An unknown `payment_id`, or one that belongs to another merchant, returns:

```json
404 { "success": false, "message": "Payment not found" }
```

When an `order_id` has several checkouts, the `COMPLETED` one is returned. If none is completed, the most recent one is returned.

`200` response:

```json
{
  "success": true,
  "payment_id": "cmhx0q7z50001l504a1b2c3d4",
  "order_id": "ORDER_1001",
  "status": "COMPLETED",
  "amount": 500,
  "paid_amount": 500,
  "currency": "BDT",
  "method": "bkash",
  "trx_id": "DKL5RNF4AB",
  "sender_number": "01731258345",
  "paid_at": "2026-11-22T10:07:12.000Z",
  "created_at": "2026-11-22T10:00:00.000Z"
}
```

| Field | Notes |
|---|---|
| `status` | `PENDING`, `COMPLETED`, `FAILED`, `CANCELLED` or `EXPIRED` |
| `amount` | Amount requested at checkout |
| `paid_amount` | Amount actually received. `null` unless `COMPLETED` |
| `method` | `bkash`, `nagad`, `rocket`, `bank`, `upay`, `cellfin`, `tap` or `null` |
| `trx_id`, `sender_number` | `null` until known |
| `paid_at` | ISO-8601 UTC. `null` unless `COMPLETED` |
| `created_at` | ISO-8601 UTC |

### Statuses

| Status | Meaning |
|---|---|
| `PENDING` | Not paid yet, **or** the customer submitted a payment that hasn't been verified. This includes bank transfers and TrxIDs submitted for manual verification, which wait for the SMS to sync or for you to approve them in the dashboard. |
| `COMPLETED` | The money is verified as received: the TrxID matched a payment SMS synced from your phone. **Only fulfil orders on this status.** |
| `CANCELLED` | The customer pressed Cancel on the checkout page. |
| `EXPIRED` | Not paid within the expiry window. |
| `FAILED` | You rejected a manually submitted payment in the dashboard. Handle it as "not paid". |

---

## 3. Webhooks

CodePay sends a webhook when a payment becomes `COMPLETED`, `FAILED`, `CANCELLED` or `EXPIRED`. It goes to the checkout's `webhook_url`, or to your **default webhook URL** (Dashboard → CodePay → Developer API → Webhooks).

```
POST {webhook_url}
Content-Type: application/json
X-CodePay-Event: payment.completed
X-CodePay-Timestamp: 1795339632
X-CodePay-Signature: 5f1c…(hex)
```

```json
{
  "event": "payment.completed",
  "id": "evt_1f0b9c2a7d4e5f6a7b8c9d0e",
  "success": true,
  "payment_id": "cmhx0q7z50001l504a1b2c3d4",
  "order_id": "ORDER_1001",
  "status": "COMPLETED",
  "amount": 500,
  "paid_amount": 500,
  "currency": "BDT",
  "method": "bkash",
  "trx_id": "DKL5RNF4AB",
  "sender_number": "01731258345",
  "paid_at": "2026-11-22T10:07:12.000Z",
  "created_at": "2026-11-22T10:00:00.000Z"
}
```

The events are `payment.completed`, `payment.failed`, `payment.cancelled` and `payment.expired`. Apart from `event` and `id`, the body has the same fields as the status endpoint.

### Verifying the signature

`X-CodePay-Signature` is the hex HMAC-SHA256 of `"{X-CodePay-Timestamp}.{raw request body}"`, keyed with your **webhook secret**. The secret is shown in the dashboard and is not your API secret. Use the **raw** body bytes; don't re-serialize the parsed JSON.

```js
// Express: app.post("/codepay/webhook", express.raw({ type: "application/json" }), handler)
const crypto = require("crypto");

function handler(req, res) {
  const secret = process.env.CODEPAY_WEBHOOK_SECRET;
  const rawBody = req.body.toString("utf8");
  const ts = Number(req.get("X-CodePay-Timestamp"));
  const signatureHeader = req.get("X-CodePay-Signature") || "";

  const expected = crypto.createHmac("sha256", secret).update(`${ts}.${rawBody}`).digest("hex");
  const valid =
    expected.length === signatureHeader.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader)) &&
    Math.abs(Date.now() / 1000 - ts) < 300;

  if (!valid) return res.status(400).send("invalid signature");

  const event = JSON.parse(rawBody);
  // Deduplicate on event.id: the same event can arrive more than once
  if (event.event === "payment.completed") {
    // mark order event.order_id as paid (check event.amount / paid_amount)
  }
  res.sendStatus(200);
}
```

(`timingSafeEqual` throws if the two lengths differ, hence the length check.)

### Delivery rules

- Reply with any `2xx` within **10 seconds**. Anything else, including a redirect or a timeout, counts as a failure.
- Failed deliveries are retried after 1m, 5m, 15m, 1h, 3h, 6h and 12h (about 22 hours in total), then marked failed.
- Each event is delivered **at least once**, and `id` stays the same on every retry, so deduplicate on it.
- Redirects are not followed. In production, URLs that resolve to localhost or private/internal IPs are refused.
- Every attempt is logged in the dashboard, with a **Resend** button.

---

## 4. Customer return URL

After the checkout, the customer is sent to your `redirect_url`. The `payment_id` and `status` are appended, and any existing query string is kept:

```
https://shop.com/thanks?payment_id=cmhx…&status=COMPLETED&order_id=ORDER_1001
https://shop.com/thanks?ref=abc&payment_id=cmhx…&status=PENDING&order_id=ORDER_1001
```

These parameters are **informational only**, because anyone can edit a URL. Call the status endpoint, or wait for the signed webhook, before you fulfil an order.

---

## Server setup (CodeBlend ops)

- Schedule `GET https://codeblend.co/api/v1/cron/codepay-webhooks?secret=$CRON_SECRET` **every minute**. It expires unpaid checkouts and sends webhook retries. The first delivery attempt runs straight away and doesn't depend on this job.
- Optional: `CODEPAY_PAYMENT_EXPIRY_MINUTES` (default `30`).
- The legacy `POST /verify` endpoint is unchanged. It still returns lowercase statuses for older integrations.
