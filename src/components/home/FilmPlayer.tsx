"use client";

import { useRef, useState } from "react";
import { PlayIcon } from "@heroicons/react/24/solid";
import { Logo } from "@/components/marketing/ui";

/**
 * Self-hosted video with a branded cover: logo, a short line and a pulsing
 * play button. The video file only loads its metadata until someone presses play.
 */
export function FilmPlayer({ src, title, caption, duration }: { src: string; title: string; caption: string; duration?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    setStarted(true);
    ref.current?.play().catch(() => {});
  }

  return (
    <>
      <video
        ref={ref}
        src={src}
        controls={started}
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
      {!started && (
        <button
          type="button"
          onClick={play}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#12a15e_0%,#0a5a35_38%,#0b1f15_100%)] text-white"
        >
          {/* Faint grid, fading out toward the edges. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
          />

          <span className="absolute left-4 top-4 sm:left-7 sm:top-6">
            <span className="sm:hidden"><Logo dark size={26} /></span>
            <span className="hidden sm:inline"><Logo dark size={34} /></span>
          </span>
          {duration && (
            <span className="absolute right-4 top-4 rounded-pill bg-white/10 px-2.5 py-1 text-[0.6875rem] font-semibold tabular-nums text-white/85 ring-1 ring-white/15 sm:right-7 sm:top-6 sm:text-xs">
              {duration}
            </span>
          )}

          <span className="relative flex items-center justify-center">
            <span aria-hidden className="cb-play-ring absolute h-full w-full rounded-full bg-white/30" />
            <span aria-hidden className="cb-play-ring cb-play-ring-delay absolute h-full w-full rounded-full bg-white/20" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-brand-600 shadow-[0_12px_40px_-8px_rgb(0_0_0/0.5)] transition-transform duration-300 ease-out-expo group-hover:scale-110 sm:h-24 sm:w-24">
              <PlayIcon className="ml-1 h-7 w-7 sm:h-10 sm:w-10" />
            </span>
          </span>

          <span className="relative mt-5 max-w-[22rem] px-6 text-center font-display text-base font-semibold leading-snug sm:mt-8 sm:max-w-none sm:text-2xl">
            {caption}
          </span>
        </button>
      )}
    </>
  );
}
