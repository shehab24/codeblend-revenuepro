import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeExpiresAt, getExpiryMinutes, validateWebhookUrl } from "@/lib/codepay/core";
import { authenticateMerchant } from "@/lib/codepay/merchant";
import { isProductionEnv } from "@/lib/codepay/webhooks";

export async function POST(request: Request) {
  try {
    // Authenticate merchant (401 bad/missing credentials, 403 disabled/suspended)
    const auth = await authenticateMerchant(prisma, request.headers);
    if (!auth.ok) {
      return NextResponse.json(auth.body, { status: auth.status });
    }
    const user = auth.user;

    // Parse payload
    const body = await request.json();
    const { amount, order_id, customer_name, customer_email, redirect_url, webhook_url } = body;

    if (!amount || typeof amount !== "number" || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid amount. Must be a positive number." },
        { status: 400 }
      );
    }

    if (!order_id) {
      return NextResponse.json(
        { success: false, message: "Missing order_id." },
        { status: 400 }
      );
    }

    if (!redirect_url) {
      return NextResponse.json(
        { success: false, message: "Missing redirect_url." },
        { status: 400 }
      );
    }

    // Optional per-checkout webhook (https, public host in production)
    let webhookUrl: string | null = null;
    if (webhook_url !== undefined && webhook_url !== null && webhook_url !== "") {
      const check = validateWebhookUrl(webhook_url, { production: isProductionEnv() });
      if (!check.ok) {
        return NextResponse.json(
          { success: false, message: `Invalid webhook_url: ${check.reason}` },
          { status: 400 }
        );
      }
      webhookUrl = check.url.toString();
    }

    // Create payment session
    const now = new Date();
    const payment = await prisma.codePayPayment.create({
      data: {
        userId: user.id,
        amount,
        orderId: String(order_id),
        customerName: customer_name || "Guest",
        customerEmail: customer_email || "",
        redirectUrl: redirect_url,
        status: "pending",
        webhookUrl,
        createdAt: now,
        expiresAt: computeExpiresAt(now, getExpiryMinutes()),
      },
    });

    const protocol = request.headers.get("x-forwarded-proto") || "http";
    const host = request.headers.get("host") || "localhost:3000";
    const isProduction = host.includes("codeblend.co");
    const paymentUrl = isProduction 
      ? `https://pay.codeblend.co/pay/codepay/${payment.id}`
      : `${protocol}://${host}/pay/codepay/${payment.id}`;

    return NextResponse.json({
      success: true,
      payment_url: paymentUrl,
      payment_id: payment.id,
      amount: payment.amount,
      order_id: payment.orderId,
    });
  } catch (error: any) {
    console.error("CodePay Create Checkout Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal server error." },
      { status: 500 }
    );
  }
}
