"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { uploadToImageKit } from "@/lib/imagekit";
import { computeExpiresAt, generateWebhookSecret, getExpiryMinutes, validateWebhookUrl } from "@/lib/codepay/core";
import { isProductionEnv, resendDelivery, transitionPayment } from "@/lib/codepay/webhooks";

export async function saveGatewaySettings(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const bkash = formData.get("bkash") as string;
  const nagad = formData.get("nagad") as string;
  const rocket = formData.get("rocket") as string;
  const upay = formData.get("upay") as string;
  const cellfin = formData.get("cellfin") as string;
  const tap = formData.get("tap") as string;

  await prisma.user.update({
    where: { id: userId },
    data: {
      codepayBkash: bkash || null,
      codepayNagad: nagad || null,
      codepayRocket: rocket || null,
      codepayUpay: upay || null,
      codepayCellfin: cellfin || null,
      codepayTap: tap || null,
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true };
}

export async function saveBrandingSettings(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const brandName = formData.get("brandName") as string;
  const brandColor = formData.get("brandColor") as string;
  let brandLogo = formData.get("brandLogo") as string;

  const withTrx = formData.get("withTrx") === "true";
  const withoutTrx = formData.get("withoutTrx") === "true";

  const bkashActive = formData.get("bkashActive") === "true";
  const nagadActive = formData.get("nagadActive") === "true";
  const rocketActive = formData.get("rocketActive") === "true";
  const upayActive = formData.get("upayActive") === "true";
  const cellfinActive = formData.get("cellfinActive") === "true";
  const tapActive = formData.get("tapActive") === "true";

  const logoFile = formData.get("logoFile") as File | null;
  if (logoFile && logoFile.size > 0) {
    try {
      const buffer = Buffer.from(await logoFile.arrayBuffer());
      const base64 = buffer.toString("base64");
      brandLogo = await uploadToImageKit(base64, logoFile.name);
    } catch (err: any) {
      throw new Error(`Failed to upload logo to ImageKit: ${err.message || err}`);
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      codepayBrandName: brandName || null,
      codepayBrandLogo: brandLogo || null,
      codepayBrandColor: brandColor || "#0f172a",
      codepayWithTrx: withTrx,
      codepayWithoutTrx: withoutTrx,
      codepayBkashActive: bkashActive,
      codepayNagadActive: nagadActive,
      codepayRocketActive: rocketActive,
      codepayUpayActive: upayActive,
      codepayCellfinActive: cellfinActive,
      codepayTapActive: tapActive,
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, brandLogo };
}

const MAX_QR_BYTES = 2 * 1024 * 1024;

export async function saveBkashMerchantSettings(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const bkashType = formData.get("bkashType") === "merchant" ? "merchant" : "personal";
  let bkashQr = ((formData.get("bkashQr") as string) || "").trim();

  const qrFile = formData.get("qrFile") as File | null;
  if (qrFile && qrFile.size > 0) {
    if (!qrFile.type.startsWith("image/")) {
      throw new Error("QR code must be an image file (PNG, JPG or WEBP).");
    }
    if (qrFile.size > MAX_QR_BYTES) {
      throw new Error("QR code image must be 2MB or smaller.");
    }
    try {
      const buffer = Buffer.from(await qrFile.arrayBuffer());
      bkashQr = await uploadToImageKit(buffer.toString("base64"), `bkash-qr-${userId}-${qrFile.name}`);
    } catch (err: any) {
      throw new Error(`Failed to upload QR code: ${err.message || err}`);
    }
  } else if (bkashQr && !/^https:\/\//i.test(bkashQr)) {
    throw new Error("QR code URL must start with https://");
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      codepayBkashType: bkashType,
      codepayBkashQr: bkashQr || null,
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, bkashType, bkashQr };
}

export async function generateGatewayKeys() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const apiKey = `cp_key_${crypto.randomBytes(16).toString("hex")}`;
  const apiSecret = `cp_sec_${crypto.randomBytes(24).toString("hex")}`;

  await prisma.user.update({
    where: { id: userId },
    data: {
      codepayApiKey: apiKey,
      codepayApiSecret: apiSecret,
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, apiKey, apiSecret };
}

export async function simulateSandboxSms(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const method = formData.get("method") as string;
  const sender = formData.get("sender") as string;
  const amountStr = formData.get("amount") as string;
  const trxId = formData.get("trxId") as string;

  if (!method || !sender || !amountStr || !trxId) {
    throw new Error("Missing required mock data.");
  }

  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) {
    throw new Error("Invalid amount.");
  }

  const cleanTrx = trxId.trim().toUpperCase();
  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  let rawMessage = "";

  if (method === "bkash") {
    rawMessage = `You have received Tk ${amount.toFixed(2)} from ${sender}. Fee Tk 0.00. Balance Tk 50,000.00. TrxID ${cleanTrx} at ${dateStr}`;
  } else if (method === "nagad") {
    rawMessage = `Nagad: You have received Tk ${amount.toFixed(2)} from ${sender}. Ref: CodePay. TxnID: ${cleanTrx} Time: ${dateStr}`;
  } else if (method === "rocket") {
    rawMessage = `Dbbl Mobile Banking: You have received BDT ${amount.toFixed(2)} from ${sender}. Ref: CodePay. TxID: ${cleanTrx} Time: ${dateStr}`;
  } else if (method === "upay") {
    rawMessage = `upay: You have received Tk ${amount.toFixed(2)} from ${sender}. TxnID: ${cleanTrx} at ${dateStr}`;
  } else if (method === "cellfin") {
    rawMessage = `CellFin: You have received Tk ${amount.toFixed(2)} from ${sender}. TxnID: ${cleanTrx} at ${dateStr}`;
  } else if (method === "tap") {
    rawMessage = `tap: You have received Tk ${amount.toFixed(2)} from ${sender}. TxnID: ${cleanTrx} at ${dateStr}`;
  }

  await prisma.bkashSmsTransaction.create({
    data: {
      userId,
      trxId: cleanTrx,
      sender,
      amount,
      rawMessage,
      senderAddress: method.toUpperCase(),
      status: "unused",
      createdAt: now,
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, trxId: cleanTrx };
}

export async function createSandboxPayment(formData: FormData, baseUrl: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const amountStr = formData.get("amount") as string;
  if (!amountStr) {
    throw new Error("Missing amount.");
  }

  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) {
    throw new Error("Invalid amount.");
  }

  // Create the Checkout Payment Session
  const payment = await prisma.codePayPayment.create({
    data: {
      userId,
      amount,
      orderId: `SANDBOX_${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: "Sandbox Tester",
      customerEmail: "sandbox@codeblend.co",
      redirectUrl: `${baseUrl}/dashboard/user/payment-gateway?sandbox_status=success`,
      status: "pending",
      expiresAt: computeExpiresAt(new Date(), getExpiryMinutes()),
    },
  });

  const paymentUrl = `${baseUrl}/pay/codepay/${payment.id}`;

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, paymentUrl };
}

export async function addBankAccount(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const bankName = formData.get("bankName") as string;
  const accountName = formData.get("accountName") as string;
  const accountNo = formData.get("accountNo") as string;
  const branch = formData.get("branch") as string;

  if (!bankName || !accountName || !accountNo) {
    throw new Error("Missing required bank fields");
  }

  const account = await prisma.codePayBankAccount.create({
    data: {
      userId,
      bankName,
      accountName,
      accountNo,
      branch: branch || null,
      active: true,
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, account };
}

export async function deleteBankAccount(accountId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Verify ownership
  const account = await prisma.codePayBankAccount.findUnique({
    where: { id: accountId },
  });
  if (!account || account.userId !== userId) {
    throw new Error("Unauthorized or bank account not found");
  }

  await prisma.codePayBankAccount.delete({
    where: { id: accountId },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true };
}

export async function toggleBankAccountActive(accountId: string, active: boolean) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Verify ownership
  const account = await prisma.codePayBankAccount.findUnique({
    where: { id: accountId },
  });
  if (!account || account.userId !== userId) {
    throw new Error("Unauthorized or bank account not found");
  }

  await prisma.codePayBankAccount.update({
    where: { id: accountId },
    data: { active },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true };
}

// ─── Webhooks ────────────────────────────────────────────────────────────────

/** Saves (or clears, when empty) the merchant's default webhook URL. */
export async function saveWebhookSettings(webhookUrl: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const trimmed = (webhookUrl || "").trim();
  let value: string | null = null;
  if (trimmed) {
    const check = validateWebhookUrl(trimmed, { production: isProductionEnv() });
    if (!check.ok) return { success: false, message: check.reason.replace("webhook_url", "Webhook URL") };
    value = check.url.toString();
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { codepayWebhookSecret: true } });
  await prisma.user.update({
    where: { id: userId },
    data: {
      codepayWebhookUrl: value,
      ...(user?.codepayWebhookSecret ? {} : { codepayWebhookSecret: generateWebhookSecret() }),
    },
  });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, webhookUrl: value };
}

/** Issues a new webhook signing secret. The old one stops working immediately. */
export async function regenerateWebhookSecret() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const secret = generateWebhookSecret();
  await prisma.user.update({ where: { id: userId }, data: { codepayWebhookSecret: secret } });

  revalidatePath("/dashboard/user/payment-gateway");
  return { success: true, secret };
}

/** Dashboard "Resend": one immediate attempt with the same event id and body. */
export async function resendWebhookDelivery(deliveryId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const delivery = await resendDelivery(deliveryId, userId);
  revalidatePath("/dashboard/user/payment-gateway");
  return {
    success: delivery?.status === "succeeded",
    status: delivery?.status,
    lastStatusCode: delivery?.lastStatusCode ?? null,
    lastError: delivery?.lastError ?? null,
  };
}

// ─── Manual verification ─────────────────────────────────────────────────────

async function getOwnSubmittedPayment(paymentId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const payment = await prisma.codePayPayment.findFirst({
    where: { id: paymentId, userId, status: "pending", method: { not: null } },
  });
  if (!payment) throw new Error("This payment is no longer waiting for review.");
  return payment;
}

/**
 * Merchant checked their wallet/bank and confirms the money arrived: the checkout becomes COMPLETED
 * (payment.completed webhook). If the matching SMS is in CodePay, it is marked used so it can't pay twice.
 */
export async function approveManualPayment(paymentId: string) {
  const payment = await getOwnSubmittedPayment(paymentId);

  if (payment.trxId) {
    await prisma.bkashSmsTransaction.updateMany({
      where: { userId: payment.userId, trxId: payment.trxId, status: "unused" },
      data: { status: "used", orderId: payment.orderId },
    });
  }

  const updated = await transitionPayment(paymentId, "completed", { paidAmount: payment.amount });
  revalidatePath("/dashboard/user/payment-gateway");
  return { success: !!updated };
}

/** Merchant could not find the money: the checkout becomes FAILED (payment.failed webhook). */
export async function rejectManualPayment(paymentId: string) {
  await getOwnSubmittedPayment(paymentId);
  const updated = await transitionPayment(paymentId, "failed");
  revalidatePath("/dashboard/user/payment-gateway");
  return { success: !!updated };
}
