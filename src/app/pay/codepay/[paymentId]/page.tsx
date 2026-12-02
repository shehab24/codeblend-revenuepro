import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CodePayCheckoutClient from "../CodePayCheckoutClient";
import { buildRedirectUrl, computeExpiresAt, getExpiryMinutes, mapStatus } from "@/lib/codepay/core";
import { expireIfDue } from "@/lib/codepay/webhooks";

interface PageProps {
  params: Promise<{
    paymentId: string;
  }>;
}

export const metadata = {
  title: "CodePay Secure Checkout | CodeBlend",
  robots: { index: false, follow: false },
};

export default async function CodePayCheckoutPage({ params }: PageProps) {
  const resolvedParams = await params;
  const { paymentId } = resolvedParams;

  if (!paymentId) {
    return notFound();
  }

  // Load checkout session
  const payment = await prisma.codePayPayment.findUnique({
    where: { id: paymentId },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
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
        },
      },
    },
  });

  if (!payment) {
    return notFound();
  }

  // Sandbox payments always bypass the suspended check — they're for testing only, nothing real is saved.
  const isSandbox = payment.orderId.startsWith("SANDBOX_");

  // If user has been blocked/suspended by admin, reject REAL payment checkout screens only
  if (!payment.user.codepayActive && !isSandbox) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg space-y-4">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Merchant Gateway Suspended</h2>
          <p className="text-xs text-slate-400 font-semibold leading-relaxed">
            This merchant&apos;s payment gateway account has been suspended by the administrator.
          </p>
        </div>
      </div>
    );
  }

  // Finished checkouts (expired / cancelled / already paid) can't be paid again
  const current = await expireIfDue(payment);
  const publicStatus = mapStatus(current, new Date(), getExpiryMinutes());
  // Customer already submitted payment details for manual verification: show the waiting screen
  const submittedForReview = publicStatus === "PENDING" && !!current.method;
  if (publicStatus !== "PENDING" || submittedForReview) {
    const copy = submittedForReview
      ? { title: "Payment submitted for verification", text: "The merchant will confirm your payment after checking their account. You don't need to pay again." }
      : {
      COMPLETED: { title: "Payment already completed", text: "This payment has already been verified." },
      EXPIRED: { title: "Checkout expired", text: "This checkout was not paid in time. If you already paid, contact the merchant with your Transaction ID." },
      CANCELLED: { title: "Checkout cancelled", text: "This checkout was cancelled. Start a new payment from the merchant's website." },
      FAILED: { title: "Payment failed", text: "This payment could not be completed. Start a new payment from the merchant's website." },
      PENDING: { title: "", text: "" },
    }[publicStatus];
    const back = buildRedirectUrl(payment.redirectUrl, { paymentId: payment.id, status: publicStatus, orderId: payment.orderId });
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg space-y-4">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">{copy.title}</h2>
          <p className="text-sm text-slate-500 leading-relaxed">{copy.text}</p>
          <p className="text-xs text-slate-400">Order {payment.orderId}</p>
          <a href={back} className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold">
            Return to merchant
          </a>
        </div>
      </div>
    );
  }

  return (
    <CodePayCheckoutClient
      payment={{
        id: payment.id,
        amount: payment.amount,
        orderId: payment.orderId,
        customerName: payment.customerName,
        customerEmail: payment.customerEmail,
        status: payment.status,
        redirectUrl: payment.redirectUrl,
        expiresAt: (payment.expiresAt ?? computeExpiresAt(payment.createdAt, getExpiryMinutes())).toISOString(),
      }}
      merchant={{
        name: payment.user.name || payment.user.email.split("@")[0],
        supportPhone: payment.user.phone || "",
        bkash: payment.user.codepayBkash,
        nagad: payment.user.codepayNagad,
        rocket: payment.user.codepayRocket,
        upay: payment.user.codepayUpay,
        cellfin: payment.user.codepayCellfin,
        tap: payment.user.codepayTap,
        bkashActive: payment.user.codepayBkashActive,
        nagadActive: payment.user.codepayNagadActive,
        rocketActive: payment.user.codepayRocketActive,
        upayActive: payment.user.codepayUpayActive,
        cellfinActive: payment.user.codepayCellfinActive,
        tapActive: payment.user.codepayTapActive,
        bkashType: payment.user.codepayBkashType === "merchant" ? "merchant" : "personal",
        bkashQr: payment.user.codepayBkashQr || "",
        withTrx: payment.user.codepayWithTrx,
        withoutTrx: payment.user.codepayWithoutTrx,
        bankAccounts: payment.user.codepayBankAccounts.map((b) => ({
          id: b.id,
          bankName: b.bankName,
          accountName: b.accountName,
          accountNo: b.accountNo,
          branch: b.branch || "",
          active: b.active,
        })),
        brandName: payment.user.codepayBrandName || "",
        brandLogo: payment.user.codepayBrandLogo || "",
        brandColor: payment.user.codepayBrandColor || "#0f172a",
      }}
    />
  );
}
