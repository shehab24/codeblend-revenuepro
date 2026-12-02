import type { Metadata } from "next";
import { getI18n, localeAlternates } from "@/lib/i18n/server";
import { FraudCheckClient } from "./FraudCheckClient";

export async function generateMetadata(props: PageProps<"/[lang]/fraud-check">): Promise<Metadata> {
  return {
    title: "Courier Fraud Check — CodeBlend",
    description: "Check a Bangladeshi mobile number's delivery history across Steadfast, Pathao, RedX and more.",
    alternates: localeAlternates((await props.params).lang, "/fraud-check"),
  };
}

export default async function FraudCheckPage(props: PageProps<"/[lang]/fraud-check">) {
  const { t } = await getI18n((await props.params).lang);
  return <FraudCheckClient t={t.fraud} />;
}
