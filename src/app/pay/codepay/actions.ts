"use server";

import { prisma } from "@/lib/prisma";
import { buildRedirectUrl, getExpiryMinutes, mapStatus, PublicPaymentStatus } from "@/lib/codepay/core";
import { expireIfDue, transitionPayment } from "@/lib/codepay/webhooks";
import { claimSmsAndComplete, earliestAllowedSmsTime, last10Digits } from "@/lib/codepay/verification";

/**
 * `code` lets the checkout page react: NO_MATCH = keep auto-retrying (the SMS may still be syncing),
 * EXPIRED / INACTIVE = stop.
 */
export type VerifyResult = {
  success: boolean;
  message?: string;
  redirectUrl?: string;
  code?: "NO_MATCH" | "EXPIRED" | "INACTIVE";
  pending?: boolean;
};

type PaymentRow = { id: string; orderId: string; redirectUrl: string };

/** Customer return URL: {redirect_url}?payment_id=…&status=COMPLETED&order_id=… (informational only). */
function returnUrl(payment: PaymentRow, status: PublicPaymentStatus) {
  return buildRedirectUrl(payment.redirectUrl, { paymentId: payment.id, status, orderId: payment.orderId });
}

const isSandboxOrder = (orderId: string) => orderId.startsWith("SANDBOX_");

export async function verifyCodePayPayment(
  paymentId: string,
  trxId: string | null,
  method: string,
  senderNumber?: string
): Promise<VerifyResult> {
  if (!paymentId || !method) {
    return { success: false, message: "Missing required information." };
  }

  const cleanTrxId = trxId ? trxId.trim().toUpperCase() : null;

  try {
    // 1. Fetch payment session
    const found = await prisma.codePayPayment.findUnique({
      where: { id: paymentId },
      include: {
        user: {
          select: {
            codepayWithTrx: true,
            codepayWithoutTrx: true,
          },
        },
      },
    });

    if (!found) {
      return { success: false, message: "Payment session not found." };
    }

    const payment = { ...found, ...(await expireIfDue(found)), user: found.user };
    const status = mapStatus(payment, new Date(), getExpiryMinutes());

    if (status === "COMPLETED") {
      return { success: true, redirectUrl: returnUrl(payment, "COMPLETED") };
    }
    if (status === "EXPIRED") {
      return {
        success: false,
        code: "EXPIRED",
        message: "This checkout has expired. If you already paid, please contact the merchant with your Transaction ID.",
      };
    }
    if (status === "CANCELLED" || status === "FAILED") {
      return { success: false, code: "INACTIVE", message: "This checkout is no longer active. Please start a new payment from the merchant's website." };
    }

    // Sandbox TrxID 'SANDBOX123' only works for sandbox (test) checkouts
    if (cleanTrxId === "SANDBOX123") {
      if (!isSandboxOrder(payment.orderId)) {
        return { success: false, message: "Invalid Transaction ID. Please try again." };
      }
      const updated = await transitionPayment(paymentId, "completed", {
        trxId: cleanTrxId,
        method,
        senderNumber: senderNumber || null,
        paidAmount: payment.amount,
      });
      return { success: true, redirectUrl: returnUrl(updated ?? payment, "COMPLETED") };
    }

    // Verify without TrxID (Automatic matching by phone number)
    if (!cleanTrxId) {
      if (!payment.user.codepayWithoutTrx) {
        return { success: false, message: "Verification without Transaction ID is disabled by the merchant." };
      }
      if (!senderNumber || !senderNumber.trim()) {
        return { success: false, message: "Please provide a valid sender mobile number." };
      }

      const cleanedCustomerPhone = last10Digits(senderNumber);
      if (cleanedCustomerPhone.length < 10) {
        return { success: false, message: "Invalid sender mobile number format." };
      }

      // Fetch all unused MFS transactions for this merchant with the same amount
      const unusedTransactions = await prisma.bkashSmsTransaction.findMany({
        where: {
          userId: payment.userId,
          amount: payment.amount,
          status: "unused",
          createdAt: { gte: earliestAllowedSmsTime(payment.createdAt) },
        },
      });

      // Find one that matches the last 10 digits of the customer's phone
      const matchedTx = unusedTransactions.find((tx) => {
        return last10Digits(tx.sender) === cleanedCustomerPhone;
      });

      if (!matchedTx) {
        return {
          success: false,
          code: "NO_MATCH",
          message: `No matching transaction found. Please ensure you sent the exact amount (৳${payment.amount.toFixed(2)}) from the number ${senderNumber} and wait up to 1 minute for SMS sync.`,
        };
      }

      const updated = await claimSmsAndComplete(paymentId, payment.orderId, matchedTx, method, senderNumber);
      if (!updated) {
        return { success: false, message: "This payment could not be confirmed. Please refresh the page and try again." };
      }
      return { success: true, redirectUrl: returnUrl(updated, "COMPLETED") };
    }

    // Verify with TrxID
    if (!payment.user.codepayWithTrx) {
      return { success: false, message: "Verification with Transaction ID is disabled by the merchant." };
    }

    // 2. Lookup parsed SMS transaction matching the TrxID and Scopes
    const smsTx = await prisma.bkashSmsTransaction.findFirst({
      where: {
        userId: payment.userId,
        trxId: cleanTrxId,
        amount: payment.amount,
        status: "unused",
        createdAt: { gte: earliestAllowedSmsTime(payment.createdAt) },
      },
    });

    if (!smsTx) {
      return {
        success: false,
        code: "NO_MATCH",
        message: `No matching transaction found. Please ensure you sent the exact amount (৳${payment.amount.toFixed(2)}) and entered the correct Transaction ID (TrxID).`,
      };
    }

    // 3 + 4. Mark SMS as used and complete the checkout
    const updated = await claimSmsAndComplete(paymentId, payment.orderId, smsTx, method, senderNumber || smsTx.sender);
    if (!updated) {
      return { success: false, message: "This payment could not be confirmed. Please refresh the page and try again." };
    }
    return { success: true, redirectUrl: returnUrl(updated, "COMPLETED") };
  } catch (error: any) {
    console.error("verifyCodePayPayment error:", error);
    return { success: false, message: error.message || "An unexpected error occurred." };
  }
}

/**
 * Customer submitted a bank transfer. Bank transfers can't be verified from SMS, so real checkouts
 * stay PENDING (awaiting the merchant) — never COMPLETED. Sandbox checkouts complete for testing.
 */
export async function submitBankTransfer(paymentId: string, customerAccount?: string): Promise<VerifyResult> {
  if (!paymentId) return { success: false, message: "Missing required information." };
  try {
    const found = await prisma.codePayPayment.findUnique({ where: { id: paymentId } });
    if (!found) return { success: false, message: "Payment session not found." };

    const payment = await expireIfDue(found);
    const status = mapStatus(payment, new Date(), getExpiryMinutes());
    if (status === "COMPLETED") return { success: true, redirectUrl: returnUrl(payment, "COMPLETED") };
    if (status !== "PENDING") {
      return { success: false, message: "This checkout is no longer active. Please start a new payment from the merchant's website." };
    }

    if (isSandboxOrder(payment.orderId)) {
      const updated = await transitionPayment(paymentId, "completed", {
        trxId: "SANDBOX123",
        method: "bank",
        senderNumber: customerAccount || null,
        paidAmount: payment.amount,
      });
      return { success: true, redirectUrl: returnUrl(updated ?? payment, "COMPLETED") };
    }

    await prisma.codePayPayment.updateMany({
      where: { id: paymentId, status: "pending" },
      data: { method: "bank", senderNumber: customerAccount || null },
    });
    return { success: true, pending: true, redirectUrl: returnUrl(payment, "PENDING") };
  } catch (error: any) {
    console.error("submitBankTransfer error:", error);
    return { success: false, message: error.message || "An unexpected error occurred." };
  }
}

/**
 * Customer's TrxID / number still didn't match after the auto-check timer. The details are saved on the
 * checkout, which stays PENDING (never COMPLETED) and no longer auto-expires. It completes automatically if
 * the matching SMS syncs later; otherwise the merchant approves or rejects it from the dashboard.
 */
export async function submitForManualReview(
  paymentId: string,
  method: string,
  trxId: string | null,
  senderNumber: string
): Promise<VerifyResult> {
  if (!paymentId || !method) return { success: false, message: "Missing required information." };
  const cleanTrxId = trxId ? trxId.trim().toUpperCase() : null;
  if (cleanTrxId && !/^[A-Z0-9]{6,20}$/.test(cleanTrxId)) {
    return { success: false, message: "Please enter a valid Transaction ID (6–20 letters and numbers)." };
  }
  if (!/^01\d{9}$/.test(senderNumber || "")) {
    return { success: false, message: "Please enter the 11-digit number you paid from." };
  }

  try {
    // One last automatic check: the SMS may have synced in the meantime
    const auto = await verifyCodePayPayment(paymentId, cleanTrxId, method, senderNumber);
    if (auto.success || auto.code !== "NO_MATCH") return auto;

    const found = await prisma.codePayPayment.findUnique({ where: { id: paymentId } });
    if (!found) return { success: false, message: "Payment session not found." };

    // A TrxID that already paid another order can't be submitted again
    if (cleanTrxId) {
      const usedElsewhere = await prisma.codePayPayment.findFirst({
        where: { userId: found.userId, trxId: cleanTrxId, id: { not: paymentId }, status: { in: ["completed", "pending"] } },
        select: { id: true },
      });
      if (usedElsewhere) return { success: false, message: "This Transaction ID was already submitted for another payment." };
    }

    const saved = await prisma.codePayPayment.updateMany({
      where: { id: paymentId, status: "pending" },
      data: { method, trxId: cleanTrxId, senderNumber },
    });
    if (saved.count !== 1) {
      return { success: false, code: "INACTIVE", message: "This checkout is no longer active. Please start a new payment from the merchant's website." };
    }
    return { success: true, pending: true, redirectUrl: returnUrl(found, "PENDING") };
  } catch (error: any) {
    console.error("submitForManualReview error:", error);
    return { success: false, message: error.message || "An unexpected error occurred." };
  }
}

/** Customer pressed "Cancel" on the hosted checkout. */
export async function cancelCodePayPayment(paymentId: string) {
  if (!paymentId) return { success: false };
  try {
    const updated = await transitionPayment(paymentId, "cancelled");
    return { success: !!updated };
  } catch (error) {
    console.error("cancelCodePayPayment error:", error);
    return { success: false };
  }
}
