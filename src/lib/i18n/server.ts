import "server-only";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LOCALES, isBnOnlyPath, isLocale, type Locale } from "./config";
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
  // Bangla-only product pages have no English version to point at.
  if (isBnOnlyPath(path)) return { canonical: `/bn${path}`, languages: { bn: `/bn${path}` } };
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`]));
  languages["x-default"] = `/en${path}`;
  return { canonical: `/${resolveLocale(lang)}${path}`, languages };
}

const OG_LOCALE: Record<Locale, string> = { en: "en_US", bn: "bn_BD" };

// Full metadata for a marketing page: title, description, canonical +
// hreflang, and Open Graph / Twitter tags for link previews. The share image
// is rendered by app/[lang]/opengraph-image.tsx.
export function pageMetadata(lang: string, path: string, title: string, description: string): Metadata {
  const locale = resolveLocale(lang);
  // A page's own openGraph block replaces the inherited file-based image, so
  // point every page at the shared one explicitly.
  const image = { url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: "CodeBlend — WordPress, Shopify & AI Automation" };
  return {
    title,
    description,
    alternates: localeAlternates(locale, path),
    openGraph: {
      type: "website",
      siteName: "CodeBlend",
      url: `/${locale}${path}`,
      title,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: isBnOnlyPath(path) ? [] : LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
