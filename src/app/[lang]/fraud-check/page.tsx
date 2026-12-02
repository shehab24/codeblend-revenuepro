import type { Metadata } from "next";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { FraudCheckClient } from "./FraudCheckClient";

export async function generateMetadata(props: PageProps<"/[lang]/fraud-check">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return pageMetadata(lang, "/fraud-check", t.fraud.meta.title, t.fraud.meta.description);
}

export default async function FraudCheckPage(props: PageProps<"/[lang]/fraud-check">) {
  const { t } = await getI18n((await props.params).lang);
  return <FraudCheckClient t={t.fraud} />;
}
