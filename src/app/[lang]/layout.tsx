import { Anek_Bangla, Noto_Sans_Bengali, Schibsted_Grotesk } from "next/font/google";
import { MarketingNavbar } from "@/components/MarketingNavbar";
import { MarketingFooter } from "@/components/MarketingFooter";
import { LocaleProvider } from "@/components/marketing/LocaleProvider";
import { getI18n } from "@/lib/i18n/server";
import { LOCALES } from "@/lib/i18n/config";

// Only /en and /bn exist; any other first segment is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bangla",
  subsets: ["bengali"],
});

// Display face for Bangla headings: heavier and more compact than Noto at the same size.
const anekBangla = Anek_Bangla({
  variable: "--font-bangla-display",
  subsets: ["bengali"],
});

// Display face for Latin headings (DESIGN.md §3). Italic is the one emphasized word.
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// Tells search engines who runs the site (shown in knowledge panels / rich results).
const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://codeblend.co/#organization",
      name: "CodeBlend",
      url: "https://codeblend.co",
      email: "info@codeblend.co",
      telephone: "+8801570296656",
      address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
    },
    {
      "@type": "WebSite",
      "@id": "https://codeblend.co/#website",
      name: "CodeBlend",
      url: "https://codeblend.co",
      inLanguage: ["en", "bn"],
      publisher: { "@id": "https://codeblend.co/#organization" },
    },
  ],
};

export default async function MarketingLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { locale, t } = await getI18n((await params).lang);

  return (
    <LocaleProvider locale={locale} common={t.common}>
      <div
        lang={locale}
        className={`${notoBengali.variable} ${anekBangla.variable} ${schibsted.variable} min-h-screen bg-white text-slate-900 antialiased overflow-x-clip`}
        // Geist covers Latin; Bengali glyphs fall back to Noto Sans Bengali.
        style={{ fontFamily: "var(--font-geist-sans), var(--font-bangla), ui-sans-serif, system-ui, sans-serif" }}
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_LD) }} />
        <MarketingNavbar locale={locale} />
        <main className="overflow-x-clip">{children}</main>
        <MarketingFooter locale={locale} />
      </div>
    </LocaleProvider>
  );
}
