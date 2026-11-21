import { NextRequest, NextResponse } from "next/server";
import { expireDuePayments, processDueDeliveries } from "@/lib/codepay/webhooks";

export const maxDuration = 60;

/**
 * GET /api/v1/cron/codepay-webhooks?secret=CRON_SECRET
 * Call every minute: expires unpaid CodePay checkouts and sends due webhook retries.
 */
export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  const expectedSecret = process.env.CRON_SECRET || "codeblend-default-cron-secret-123";
  if (secret !== expectedSecret) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const expired = await expireDuePayments();
    const delivered = await processDueDeliveries();
    return NextResponse.json({ success: true, expired, deliveriesProcessed: delivered });
  } catch (error: any) {
    console.error("[Cron CodePay Webhooks] Error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
