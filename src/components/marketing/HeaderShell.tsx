"use client";

import { useSyncExternalStore } from "react";

// Sticky header that starts in the hero's colour (white) so the two
// read as one band, then gains a soft shadow and blur once the page scrolls.
function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function HeaderShell({ children }: { children: React.ReactNode }) {
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 8,
    () => false,
  );
  return (
    <header
      className={`sticky top-0 z-50 border-b text-ink transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-slate-200/80 bg-white/90 shadow-[0_10px_30px_-22px_rgb(15_59_39/0.45)] backdrop-blur-xl backdrop-saturate-150"
          : "border-transparent bg-white"
      }`}
    >
      {children}
    </header>
  );
}
