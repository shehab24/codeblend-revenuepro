import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getExpiryMinutes, toPublicPayment } from "@/lib/codepay/core";
import { PAYMENT_NOT_FOUND, authenticateMerchant, findMerchantPayment } from "@/lib/codepay/merchant";
import { expireIfDue } from "@/lib/codepay/webhooks";

/** Shared handler for GET /payments/{payment_id} and GET /payments?order_id=… */
export async function handlePaymentStatus(request: Request, lookup: { paymentId?: string | null; orderId?: string | null }) {
  try {
    const auth = await authenticateMerchant(prisma, request.headers);
    if (!auth.ok) return NextResponse.json(auth.body, { status: auth.status });

    if (!lookup.paymentId && !lookup.orderId) {
      return NextResponse.json(
        { success: false, message: "Provide a payment_id in the path or an order_id query parameter." },
        { status: 400 }
      );
    }

    const found = await findMerchantPayment(prisma, auth.user.id, lookup);
    if (!found) return NextResponse.json(PAYMENT_NOT_FOUND, { status: 404 });

    // Persist the EXPIRED state (and fire payment.expired) if the window has passed
    const payment = await expireIfDue(found);

    return NextResponse.json(toPublicPayment(payment, new Date(), getExpiryMinutes()), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error: any) {
    console.error("CodePay Payment Status Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
