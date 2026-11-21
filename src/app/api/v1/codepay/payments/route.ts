import { handlePaymentStatus } from "./shared";

// GET /api/v1/codepay/payments?order_id={order_id}
export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("order_id");
  return handlePaymentStatus(request, { orderId });
}
