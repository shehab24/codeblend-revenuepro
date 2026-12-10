import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [pixelIdSetting, testCodeSetting, gtmSetting] = await Promise.all([
      prisma.setting.findUnique({ where: { key: "FB_PIXEL_ID" } }),
      prisma.setting.findUnique({ where: { key: "FB_TEST_EVENT_CODE" } }),
      prisma.setting.findUnique({ where: { key: "GTM_CONTAINER_ID" } }),
    ]);
    const gtmId = gtmSetting?.value?.trim().toUpperCase() || "";

    return NextResponse.json({
      pixelId: pixelIdSetting?.value || null,
      testEventCode: testCodeSetting?.value || null,
      gtmId: /^GTM-[A-Z0-9]+$/.test(gtmId) ? gtmId : null,
    });
  } catch {
    return NextResponse.json({ pixelId: null, testEventCode: null, gtmId: null });
  }
}
