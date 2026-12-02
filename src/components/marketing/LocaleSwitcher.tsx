"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, switchLocalePath, type Locale } from "@/lib/i18n/config";
import { useLocale } from "./LocaleProvider";

const OPTIONS: { value: Locale; short: string; symbol: string }[] = [
  { value: "en", short: "EN", symbol: "$" },
  { value: "bn", short: "বাং", symbol: "৳" },
];

// Remember an explicit choice so it beats country detection on later visits.
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function LocaleSwitcher({ className = "" }: { className?: string }) {
  const { locale, common } = useLocale();
  const pathname = usePathname();

  return (
    <div
      role="group"
      aria-label={common.switcher.label}
      className={`inline-flex items-center rounded-full border border-slate-200 bg-white p-0.5 text-xs font-semibold shadow-sm ${className}`}
    >
      {OPTIONS.map((opt) => {
        const active = locale === opt.value;
        return (
          <Link
            key={opt.value}
            href={switchLocalePath(pathname, opt.value)}
            hrefLang={opt.value}
            aria-current={active ? "true" : undefined}
            title={common.switcher[opt.value]}
            onClick={() => rememberLocale(opt.value)}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-colors ${
              active ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className={active ? "text-emerald-300" : "text-slate-400"}>{opt.symbol}</span>
            {opt.short}
          </Link>
        );
      })}
    </div>
  );
}
