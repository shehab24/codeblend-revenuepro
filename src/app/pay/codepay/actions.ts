"use server";

import { prisma } from "@/lib/prisma";
import { buildRedirectUrl, getExpiryMinutes, mapStatus, PublicPaymentStatus } from "@/lib/codepay/core";
import { expireIfDue, transitionPayment } from "@/lib/codepay/webhooks";

type PaymentRow = { id: string; orderId: string; redirectUrl: string };

/** Customer return URL: {redirect_url}?payment_id=…&status=COMPLETED&order_id=… (informational only). */
function returnUrl(payment: PaymentRow, status: PublicPaymentStatus) {
  return buildRedirectUrl(payment.redirectUrl, { paymentId: payment.id, status, orderId: payment.orderId });
}

const isSandboxOrder = (orderId: string) => orderId.startsWith("SANDBOX_");

/**
 * A payment can only be used for a checkout if it was received AFTER that checkout was created.
 * Stops customers from re-using an older payment (made for something else) with its TrxID / number.
 * SMS times only have minute precision, so allow a small margin before the checkout's creation time.
 */
const SMS_TIME_MARGIN_MS = 5 * 60_000;
const earliestAllowedSmsTime = (checkoutCreatedAt: Date) => new Date(checkoutCreatedAt.getTime() - SMS_TIME_MARGIN_MS);

/**
 * Marks the SMS transaction as used only if it is still unused (prevents one TrxID paying two orders),
 * then completes the checkout. Returns false if the SMS was taken by a concurrent request.
 */
async function claimSmsAndComplete(
  paymentId: string,
  orderId: string,
  smsTx: { id: string; trxId: string; amount: number; sender: string },
  method: string,
  senderNumber: string | null
) {
  const claimed = await prisma.bkashSmsTransaction.updateMany({
    where: { id: smsTx.id, status: "unused" },
    data: { status: "used", orderId },
  });
  if (claimed.count !== 1) return null;

  const updated = await transitionPayment(paymentId, "completed", {
    trxId: smsTx.trxId,
    method,
    senderNumber,
    paidAmount: smsTx.amount,
  });
  if (!updated) {
    // Checkout was no longer pending (completed/expired/cancelled meanwhile): release the SMS
    await prisma.bkashSmsTransaction.update({ where: { id: smsTx.id }, data: { status: "unused", orderId: null } });
  }
  return updated;
}

export async function verifyCodePayPayment(
  paymentId: string,
  trxId: string | null,
  method: string,
  senderNumber?: string
) {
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
        message: "This checkout has expired. If you already paid, please contact the merchant with your Transaction ID.",
      };
    }
    if (status === "CANCELLED" || status === "FAILED") {
      return { success: false, message: "This checkout is no longer active. Please start a new payment from the merchant's website." };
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

      const cleanedCustomerPhone = senderNumber.replace(/\D/g, "").slice(-10);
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
        const cleanedTxSender = tx.sender.replace(/\D/g, "").slice(-10);
        return cleanedTxSender === cleanedCustomerPhone;
      });

      if (!matchedTx) {
        return {
          success: false,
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
export async function submitBankTransfer(paymentId: string, customerAccount?: string) {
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
