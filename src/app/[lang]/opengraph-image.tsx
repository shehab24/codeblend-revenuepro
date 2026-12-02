import { ImageResponse } from "next/og";

// Share image for every marketing page (Facebook, WhatsApp, LinkedIn, X).
export const alt = "CodeBlend — WordPress, Shopify & AI Automation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "radial-gradient(circle at 85% 0%, rgba(16,185,129,0.35), transparent 45%), #020617",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 22,
              background: "#0f172a",
              border: "2px solid rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 52,
              fontWeight: 700,
              color: "#5eead4",
            }}
          >
            C
          </div>
          <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>CodeBlend</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            WordPress, Shopify & AI automation
          </div>
          <div style={{ fontSize: 32, color: "#94a3b8" }}>
            Plus RevenuePro, CodePay & Expense Tracker for online stores
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 28, color: "#34d399" }}>codeblend.co</div>
      </div>
    ),
    size,
  );
}
