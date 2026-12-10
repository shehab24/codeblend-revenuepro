import type { Metadata } from "next";
import { CalendarDaysIcon, EnvelopeIcon, MapPinIcon } from "@heroicons/react/24/outline";
import { LeadCTAButton } from "@/components/LeadPopup";
import { BTN, CARD, Container, SectionHeading } from "@/components/marketing/ui";
import { WHATSAPP_URL } from "@/components/marketing/icons";
import { getI18n, pageMetadata } from "@/lib/i18n/server";
import { ContactForm } from "./ContactForm";

export async function generateMetadata(props: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await props.params;
  const { t } = await getI18n(lang);
  return pageMetadata(lang, "/contact", t.contact.meta.title, t.contact.meta.description);
}

export default async function ContactPage(props: PageProps<"/[lang]/contact">) {
  const { t } = await getI18n((await props.params).lang);
  const c = t.contact;

  return (
    <section className="relative overflow-hidden pb-24 pt-16 md:pb-32 md:pt-24">
      <div className="cb-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" />
      <Container className="relative">
        <SectionHeading as="h1" eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} subtitle={c.subtitle} />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className={`p-7 sm:p-9 ${CARD}`}>
            <h2 className="mb-6 text-xl font-semibold tracking-tight text-ink">{c.formTitle}</h2>
            <ContactForm t={c} />
          </div>

          <div className="flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-3xl bg-brand-900 p-7 text-white">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/25 blur-3xl" />
              <div className="relative">
                <CalendarDaysIcon className="h-6 w-6 text-brand-300" />
                <h2 className="mt-4 text-lg font-semibold">{c.callTitle}</h2>
                <p className="mt-1 text-sm text-slate-400">{c.callDesc}</p>
                <LeadCTAButton serviceType="Free Consultation" bookCall className={`${BTN.accent} mt-5 w-full`}>
                  {c.callButton}
                </LeadCTAButton>
              </div>
            </div>

            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`flex items-start gap-4 p-6 transition hover:shadow-lg ${CARD}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.85 9.85 0 0 0 12.04 2Z" /></svg>
              </span>
              <span>
                <span className="block font-semibold text-ink">{c.whatsappTitle}</span>
                <span className="block text-sm text-slate-600">{c.whatsappDesc}</span>
                <span className="mt-1 block text-sm font-medium text-brand-700">+880 1570-296656</span>
              </span>
            </a>

            <a href="mailto:info@codeblend.co" className={`flex items-start gap-4 p-6 transition hover:shadow-lg ${CARD}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                <EnvelopeIcon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-ink">{c.emailTitle}</span>
                <span className="mt-1 block text-sm font-medium text-sky-700">info@codeblend.co</span>
              </span>
            </a>

            <div className={`flex items-start gap-4 p-6 ${CARD}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600 ring-1 ring-slate-200">
                <MapPinIcon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-ink">{c.locationTitle}</span>
                <span className="block text-sm text-slate-600">{c.locationDesc}</span>
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
