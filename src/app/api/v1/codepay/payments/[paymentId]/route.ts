import { handlePaymentStatus } from "../shared";

// GET /api/v1/codepay/payments/{payment_id}
export async function GET(request: Request, { params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  return handlePaymentStatus(request, { paymentId });
}
