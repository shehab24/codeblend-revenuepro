/**
 * Merchant API authentication + payment lookup, shared by the checkout and status endpoints.
 * The database client is passed in so the logic can be unit-tested with a fake.
 */

export interface MerchantUser {
  id: string;
  bkashTrackerAllowed: boolean;
  codepayActive: boolean;
}

/** Minimal shape of the Prisma client used here. */
export interface MerchantDb {
  user: {
    findFirst(args: { where: { codepayApiKey: string; codepayApiSecret: string } }): Promise<any>;
  };
  codePayPayment: {
    findFirst(args: any): Promise<any>;
  };
}

export type AuthResult<U> =
  | { ok: true; user: U }
  | { ok: false; status: 401 | 403; body: { success: false; message: string } };

/** Same validation as the original checkout endpoint (401 bad/missing credentials, 403 disabled/suspended). */
export async function authenticateMerchant<U extends MerchantUser = MerchantUser>(
  db: MerchantDb,
  headers: Headers
): Promise<AuthResult<U>> {
  const apiKey = headers.get("x-codepay-api-key");
  const apiSecret = headers.get("x-codepay-api-secret");

  if (!apiKey || !apiSecret) {
    return {
      ok: false,
      status: 401,
      body: { success: false, message: "Missing X-CodePay-API-Key or X-CodePay-API-Secret headers." },
    };
  }

  const user = (await db.user.findFirst({
    where: { codepayApiKey: apiKey, codepayApiSecret: apiSecret },
  })) as U | null;

  if (!user) {
    return { ok: false, status: 401, body: { success: false, message: "Invalid API credentials." } };
  }

  if (!user.bkashTrackerAllowed) {
    return {
      ok: false,
      status: 403,
      body: {
        success: false,
        message: "Access restricted: CodePay tracker is disabled on your account. Contact support.",
      },
    };
  }

  if (!user.codepayActive) {
    return {
      ok: false,
      status: 403,
      body: {
        success: false,
        message:
          "Gateway suspended: Your CodePay gateway has been blocked by the administrator due to policy violations.",
      },
    };
  }

  return { ok: true, user };
}

export const PAYMENT_NOT_FOUND = { success: false as const, message: "Payment not found" };

/**
 * Finds a payment owned by `merchantId`. Payments of other merchants are indistinguishable
 * from missing ones (caller returns 404, never 403).
 * Lookup by order_id: a COMPLETED payment for that order wins, otherwise the most recent one.
 */
export async function findMerchantPayment(
  db: MerchantDb,
  merchantId: string,
  lookup: { paymentId?: string | null; orderId?: string | null }
) {
  if (lookup.paymentId) {
    return db.codePayPayment.findFirst({ where: { id: lookup.paymentId, userId: merchantId } });
  }
  if (lookup.orderId) {
    const orderId = String(lookup.orderId);
    const completed = await db.codePayPayment.findFirst({
      where: { userId: merchantId, orderId, status: "completed" },
      orderBy: { createdAt: "desc" },
    });
    if (completed) return completed;
    return db.codePayPayment.findFirst({
      where: { userId: merchantId, orderId },
      orderBy: { createdAt: "desc" },
    });
  }
  return null;
}
