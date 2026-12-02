import type { MetadataRoute } from "next";
import { LOCALES, MARKETING_ROUTES } from "@/lib/i18n/config";
import { PILLAR_HREF } from "@/components/marketing/icons";

const SITE = "https://codeblend.co";

// Every marketing page in both languages, each listing its translations.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...MARKETING_ROUTES, ...Object.values(PILLAR_HREF)];
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [l, `${SITE}/${l}${path}`]));
    return LOCALES.map((locale) => ({
      url: `${SITE}/${locale}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : path.split("/").length > 2 ? 0.7 : 0.8,
      alternates: { languages: { ...languages, "x-default": `${SITE}/en${path}` } },
    }));
  });
}
