"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Shrinks a fixed-width page (the 794px A4 invoice) to fit its container, so
 * it reads as a real page on phones and in the editor preview. Never enlarges.
 * Printing ignores the scale (see the print CSS on the share page).
 */
export function FitToWidth({ width = 794, children, className = "" }: { width?: number; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    // inline-size containment: the wide page inside must not stretch the box we measure.
    <div ref={ref} className={`w-full [contain:inline-size] ${className}`}>
      <div className="fit-to-width mx-auto" style={{ width, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}
