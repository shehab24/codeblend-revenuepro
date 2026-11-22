import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PaymentGatewayClient from "./PaymentGatewayClient";
import { AccessRestricted } from "@/components/AccessRestricted";
import { ensureWebhookSecret } from "@/lib/codepay/webhooks";

export const metadata = {
  title: "CodePay - SMS Tracker | CodeBlend",
};

export default async function PaymentGatewayPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Auto-cleanup old sandbox payments (older than 3 days)
  try {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    await prisma.codePayPayment.deleteMany({
      where: {
        userId,
        orderId: { startsWith: "SANDBOX_" },
        createdAt: { lt: threeDaysAgo },
      },
    });
  } catch (err) {
    console.error("Failed to auto-cleanup old sandbox payments:", err);
  }

  // Auto-cleanup old synced MFS transactions (older than 7 days)
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await prisma.bkashSmsTransaction.deleteMany({
      where: {
        userId,
        createdAt: { lt: sevenDaysAgo },
      },
    });
  } catch (err) {
    console.error("Failed to auto-cleanup old MFS transactions:", err);
  }

  // Check if bkashTrackerAllowed is true and fetch CodePay credentials
  const [dbUser, apkLinksSetting] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        bkashTrackerAllowed: true,
        downloadAllowed: true,
        codepayApiKey: true,
        codepayApiSecret: true,
        codepayBkash: true,
        codepayNagad: true,
        codepayRocket: true,
        codepayUpay: true,
        codepayCellfin: true,
        codepayTap: true,
        codepayBkashActive: true,
        codepayNagadActive: true,
        codepayRocketActive: true,
        codepayUpayActive: true,
        codepayCellfinActive: true,
        codepayTapActive: true,
        codepayBkashType: true,
        codepayBkashQr: true,
        codepayWithTrx: true,
        codepayWithoutTrx: true,
        codepayBankAccounts: {
          select: {
            id: true,
            bankName: true,
            accountName: true,
            accountNo: true,
            branch: true,
            active: true,
          },
        },
        codepayActive: true,
        codepayBrandName: true,
        codepayBrandLogo: true,
        codepayBrandColor: true,
        codepayWebhookUrl: true,
      },
    }),
    prisma.setting.findUnique({ where: { key: "CODEPAY_APK_LINKS" } }),
  ]);

  if (!dbUser?.bkashTrackerAllowed) {
    return <AccessRestricted featureName="CodePay" />;
  }

  let apkLinks = [];
  if (apkLinksSetting?.value) {
    try {
      apkLinks = JSON.parse(apkLinksSetting.value);
    } catch {
      apkLinks = [];
    }
  }

  // Webhooks: the signing secret is created automatically the first time the merchant opens CodePay
  const [webhookSecret, webhookDeliveries, manualReviews] = await Promise.all([
    ensureWebhookSecret(userId),
    prisma.codePayWebhookDelivery.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        payment: { select: { orderId: true } },
        attemptLogs: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    }),
    // Checkouts the customer submitted for manual verification (TrxID / number not matched yet, or bank transfer)
    prisma.codePayPayment.findMany({
      where: { userId, status: "pending", method: { not: null } },
      orderBy: { updatedAt: "desc" },
      take: 50,
    }),
  ]);

  // Fetch initial transactions
  const transactions = await prisma.bkashSmsTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  // Calculate statistics
  const totalCount = transactions.length;
  const unusedCount = transactions.filter((t) => t.status === "unused").length;
  const usedCount = transactions.filter((t) => t.status === "used").length;
  const totalAmount = transactions.reduce((acc, t) => acc + t.amount, 0);

  // Serialize dates for client side
  const serializedTransactions = transactions.map((t) => ({
    id: t.id,
    trxId: t.trxId,
    sender: t.sender,
    amount: t.amount,
    rawMessage: t.rawMessage,
    senderAddress: t.senderAddress || "bKash",
    status: t.status,
    orderId: t.orderId || null,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <PaymentGatewayClient
        initialTransactions={serializedTransactions}
        stats={{
          totalCount,
          unusedCount,
          usedCount,
          totalAmount,
        }}
        gatewaySettings={{
          apiKey: dbUser.codepayApiKey || null,
          apiSecret: dbUser.codepayApiSecret || null,
          bkash: dbUser.codepayBkash || "",
          nagad: dbUser.codepayNagad || "",
          rocket: dbUser.codepayRocket || "",
          upay: dbUser.codepayUpay || "",
          cellfin: dbUser.codepayCellfin || "",
          tap: dbUser.codepayTap || "",
          bkashActive: dbUser.codepayBkashActive,
          nagadActive: dbUser.codepayNagadActive,
          rocketActive: dbUser.codepayRocketActive,
          upayActive: dbUser.codepayUpayActive,
          cellfinActive: dbUser.codepayCellfinActive,
          tapActive: dbUser.codepayTapActive,
          bkashType: dbUser.codepayBkashType === "merchant" ? "merchant" : "personal",
          bkashQr: dbUser.codepayBkashQr || "",
          withTrx: dbUser.codepayWithTrx,
          withoutTrx: dbUser.codepayWithoutTrx,
          bankAccounts: dbUser.codepayBankAccounts.map((b) => ({
            id: b.id,
            bankName: b.bankName,
            accountName: b.accountName,
            accountNo: b.accountNo,
            branch: b.branch || "",
            active: b.active,
          })),
          active: dbUser.codepayActive,
          brandName: dbUser.codepayBrandName || "",
          brandLogo: dbUser.codepayBrandLogo || "",
          brandColor: dbUser.codepayBrandColor || "#0f172a",
        }}
        manualReviews={manualReviews.map((p) => ({
          id: p.id,
          orderId: p.orderId,
          amount: p.amount,
          method: p.method || "",
          trxId: p.trxId,
          senderNumber: p.senderNumber,
          customerName: p.customerName,
          createdAt: p.createdAt.toISOString(),
          submittedAt: p.updatedAt.toISOString(),
        }))}
        webhooks={{
          url: dbUser.codepayWebhookUrl || "",
          secret: webhookSecret,
          deliveries: webhookDeliveries.map((d) => ({
            id: d.id,
            event: d.event,
            url: d.url,
            orderId: d.payment.orderId,
            paymentId: d.paymentId,
            status: d.status,
            attempts: d.attempts,
            lastStatusCode: d.lastStatusCode,
            lastError: d.lastError,
            nextAttemptAt: d.nextAttemptAt ? d.nextAttemptAt.toISOString() : null,
            createdAt: d.createdAt.toISOString(),
            attemptLogs: d.attemptLogs.map((a) => ({
              id: a.id,
              attemptNumber: a.attemptNumber,
              url: a.url,
              statusCode: a.statusCode,
              responseSnippet: a.responseSnippet,
              error: a.error,
              durationMs: a.durationMs,
              createdAt: a.createdAt.toISOString(),
            })),
          })),
        }}
        apkLinks={apkLinks}
        downloadAllowed={dbUser.downloadAllowed}
      />
    </div>
  );
}
