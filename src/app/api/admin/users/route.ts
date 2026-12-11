import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminApiKey, unauthorized, badRequest, success } from "../auth";

// GET /api/admin/users - List all users
// GET /api/admin/users?email=x - Find user by email
export async function GET(request: NextRequest) {
  if (!await verifyAdminApiKey(request)) {
    return unauthorized();
  }

  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email") || undefined;
  const role = searchParams.get("role") || undefined;
  const limit = parseInt(searchParams.get("limit") || "100");

  if (email) {
    // Find specific user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        licenses: { take: 5, orderBy: { createdAt: "desc" } },
        serviceRequests: { take: 5, orderBy: { createdAt: "desc" } },
        invoices: { take: 5, orderBy: { createdAt: "desc" } },
        _count: {
          select: { licenses: true, serviceRequests: true, invoices: true, transactions: true },
        },
      },
    });

    if (!user) {
      return badRequest("User not found");
    }

    return success(user);
  }

  // List all users
  const users = await prisma.user.findMany({
    where: {
      ...(role && { role: role.toUpperCase() }),
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      verified: true,
      createdAt: true,
      _count: {
        select: { licenses: true, serviceRequests: true, invoices: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return success(users);
}
