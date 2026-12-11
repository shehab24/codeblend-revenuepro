import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Admin API authentication helper
// Uses ADMIN_API_KEY env var for MCP/automation access
export async function verifyAdminApiKey(request: NextRequest): Promise<boolean> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  
  const token = authHeader.slice(7);
  const adminApiKey = process.env.ADMIN_API_KEY;
  
  if (!adminApiKey) {
    console.error("ADMIN_API_KEY not configured");
    return false;
  }
  
  return token === adminApiKey;
}

// Standard error response
export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function success(data: any) {
  return NextResponse.json({ success: true, data });
}
