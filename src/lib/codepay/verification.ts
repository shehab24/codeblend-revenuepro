/**
 * Matching a CodePay checkout against synced payment SMS. Shared by the checkout page,
 * manual-review submissions and the SMS sync endpoint (auto-verify when the SMS arrives late).
 */
import { prisma } from "@/lib/prisma";
import { transitionPayment } from "./webhooks";

/**
 * A payment can only be used for a checkout if it was received AFTER that checkout was created.
 * Stops customers from re-using an older payment (made for something else) with its TrxID / number.
 * SMS times only have minute precision, so allow a small margin before the checkout's creation time.
 */
export const SMS_TIME_MARGIN_MS = 5 * 60_000;
export const earliestAllowedSmsTime = (checkoutCreatedAt: Date) =>
  new Date(checkoutCreatedAt.getTime() - SMS_TIME_MARGIN_MS);

export const last10Digits = (phone: string) => phone.replace(/\D/g, "").slice(-10);

/**
 * Marks the SMS transaction as used only if it is still unused (prevents one TrxID paying two orders),
 * then completes the checkout. Returns the completed payment, or null if either was taken meanwhile.
 */
export async function claimSmsAndComplete(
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

/**
 * Called after a new payment SMS is saved: completes any checkout that the customer submitted for
 * manual verification with this TrxID (or, without TrxID, this sender number) and the same amount.
 */
export async function autoCompleteSubmittedCheckouts(sms: {
  id: string;
  userId: string;
  trxId: string;
  amount: number;
  sender: string;
  createdAt: Date;
}) {
  const latestCheckoutStart = new Date(sms.createdAt.getTime() + SMS_TIME_MARGIN_MS);
  const candidates = await prisma.codePayPayment.findMany({
    where: {
      userId: sms.userId,
      status: "pending",
      amount: sms.amount,
      method: { not: null },
      createdAt: { lte: latestCheckoutStart },
    },
    orderBy: { createdAt: "asc" },
  });

  const byTrx = candidates.find((p) => p.trxId && p.trxId.toUpperCase() === sms.trxId.toUpperCase());
  const byPhone = byTrx
    ? null
    : candidates.find((p) => !p.trxId && p.senderNumber && last10Digits(p.senderNumber) === last10Digits(sms.sender));
  const match = byTrx || byPhone;
  if (!match || !match.method) return null;

  const completed = await claimSmsAndComplete(match.id, match.orderId, sms, match.method, match.senderNumber || sms.sender);
  if (completed) console.log(`[CodePay] Auto-verified submitted checkout ${match.id} with SMS ${sms.trxId}`);
  return completed;
}
