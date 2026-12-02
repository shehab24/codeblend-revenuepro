import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { PricingSectionWithTabs } from "@/components/PricingSectionWithTabs";
import { LogoCloud } from "@/components/marketing/Blocks";
import { getI18n, localeAlternates } from "@/lib/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/pricing">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return { title: t.pricing.meta.title, description: t.pricing.meta.description, alternates: localeAlternates(lang, "/pricing") };
}

export default async function PricingPage(props: PageProps<"/[lang]/pricing">) {
  const { userId } = await auth();
  const { locale, t } = await getI18n((await props.params).lang);

  return (
    <div className="min-h-screen bg-white">
      <PricingSectionWithTabs t={t.pricing} locale={locale} isLoggedIn={!!userId} as="h1" />
      <div className="pb-12">
        <LogoCloud label={t.home.logos} />
      </div>
    </div>
  );
}
