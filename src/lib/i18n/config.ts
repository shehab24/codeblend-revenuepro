// Marketing-site locale. Language and display currency are tied together:
// "en" = English + USD (default), "bn" = Bangla + BDT.
export const LOCALES = ["en", "bn"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "cb_locale";

export const LOCALE_CURRENCY: Record<Locale, "USD" | "BDT"> = {
  en: "USD",
  bn: "BDT",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

// Localize a plain number (e.g. "50+", "24/7") for the active locale.
export function localizeDigits(value: string | number, locale: Locale): string {
  return locale === "bn" ? toBanglaDigits(value) : String(value);
}

// ── Locale-prefixed URLs (/en/..., /bn/...) ──────────────────────────────
// Top-level marketing routes that live under app/[lang]. Anything else
// (dashboard, auth, api, pay, share) is not localized and keeps its URL.
export const MARKETING_ROUTES = [
  "/services",
  "/pricing",
  "/features",
  "/fraud-check",
  "/revenuepro",
  "/codepay",
  "/expense-tracker",
  "/contact",
  "/blog",
] as const;

// SaaS product pages. The products are built for Bangladeshi merchants, so
// they exist on the Bangla site only; /en/<product> redirects to /en/services.
export const BN_ONLY_ROUTES = ["/features", "/fraud-check", "/revenuepro", "/codepay", "/expense-tracker"] as const;

export function isBnOnlyPath(path: string): boolean {
  return BN_ONLY_ROUTES.some((r) => path === r || path.startsWith(`${r}/`));
}

export function isMarketingPath(pathname: string): boolean {
  return pathname === "/" || MARKETING_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

// The locale prefix of a path, if it has one ("/bn/pricing" -> "bn").
export function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split("/")[1];
  return isLocale(first) ? first : null;
}

// "/pricing#plans" -> "/bn/pricing#plans". Non-marketing paths, external URLs
// and already-prefixed paths are returned unchanged.
export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const match = href.match(/^([^?#]*)(.*)$/)!;
  const path = match[1] || "/";
  if (localeFromPath(path) || !isMarketingPath(path)) return href;
  return `/${locale}${path === "/" ? "" : path}${match[2]}`;
}

// Swap the locale prefix of the current path ("/en/pricing" -> "/bn/pricing").
export function switchLocalePath(pathname: string, locale: Locale): string {
  const current = localeFromPath(pathname);
  if (!current) return localizeHref(pathname, locale);
  const rest = pathname.slice(current.length + 1);
  return `/${locale}${rest}`;
}

// Country codes that default to Bangla on first visit; everyone else gets English.
export const BANGLA_COUNTRIES = new Set(["BD"]);
