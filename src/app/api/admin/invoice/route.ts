import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminApiKey, unauthorized, badRequest, success } from "../auth";

// GET /api/admin/invoice - List invoices
// POST /api/admin/invoice - Create a new invoice
export async function GET(request: NextRequest) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || undefined;
  const type = searchParams.get("type") || undefined;
  const limit = parseInt(searchParams.get("limit") || "50");

  const invoices = await prisma.invoice.findMany({
    where: {
      ...(userId && { userId }),
      ...(type && { type }),
    },
    include: {
      user: {
        select: { name: true, email: true, phone: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return success(invoices);
}

export async function POST(request: NextRequest) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  try {
    const body = await request.json();
    const {
      userId,
      type,
      title,
      amount,
      paid,
      notes,
      name,
      email,
      phone,
      currency,
      preparedBy,
      paymentDetails,
      address,
      items,
      billingMonth,
    } = body;

    if (!title || amount === undefined) {
      return badRequest("title and amount are required");
    }

    // If userId provided, verify user exists
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return badRequest("User not found");
      }
    }

    const invoice = await prisma.invoice.create({
      data: {
        userId: userId || null,
        type: type || "custom",
        title,
        amount: parseFloat(amount),
        paid: parseFloat(paid || 0),
        notes: notes || null,
        name: name || null,
        email: email || null,
        phone: phone || null,
        currency: currency || "BDT",
        preparedBy: preparedBy || null,
        paymentDetails: paymentDetails || null,
        address: address || null,
        items: items || null,
        billingMonth: billingMonth || null,
      },
    });

    return success(invoice);
  } catch (error: any) {
    console.error("Error creating invoice:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
