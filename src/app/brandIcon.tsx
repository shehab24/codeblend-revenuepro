// The CodeBlend mark (same as LogoMark in marketing/ui.tsx): a white→mint
// "C" on a brand-green tile. The C is drawn as a thick arc so it stays legible at
// 16px. Rendered to PNG by app/icon.tsx and app/apple-icon.tsx.
export function BrandIcon({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: "linear-gradient(135deg, #12a15e, #0a7343)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 100 100">
        <defs>
          <linearGradient id="c" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#b3e6ca" />
          </linearGradient>
        </defs>
        {/* Arc from 45° to 315°, open on the right like a C. */}
        <path
          d="M 77.6 22.4 A 39 39 0 1 0 77.6 77.6"
          fill="none"
          stroke="url(#c)"
          strokeWidth="19"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
