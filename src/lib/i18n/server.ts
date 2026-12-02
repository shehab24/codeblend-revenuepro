import "server-only";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LOCALES, isLocale, type Locale } from "./config";
import { getDictionary } from "./dictionaries";

// The locale comes from the URL segment (app/[lang]). An unknown segment 404s.
export function resolveLocale(lang: string): Locale {
  if (!isLocale(lang)) notFound();
  return lang;
}

export async function getI18n(lang: string) {
  const locale = resolveLocale(lang);
  return { locale, t: getDictionary(locale) };
}

// Canonical + hreflang links for a marketing page. `path` is the unprefixed
// route, e.g. "/pricing" or "" for the home page.
export function localeAlternates(lang: string, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`]));
  languages["x-default"] = `/en${path}`;
  return { canonical: `/${resolveLocale(lang)}${path}`, languages };
}
