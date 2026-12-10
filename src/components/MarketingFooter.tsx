import Link from "@/components/marketing/LocaleLink";
import { Logo } from "./marketing/ui";
import { PRODUCT_HREF, PRODUCT_KEYS, WHATSAPP_URL } from "./marketing/icons";
import { getServicePricing } from "./marketing/serviceOffers";
import { SOCIAL_LINKS } from "@/content/site";
import { getI18n } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";

export async function MarketingFooter({ locale }: { locale: Locale }) {
  const { t } = await getI18n(locale);
  const c = t.common;
  const offers = getServicePricing(locale).offers;

  const linkClass = "text-sm text-white/60 transition-colors hover:text-brand-300";
  const headClass = "mb-5 text-sm font-semibold text-white";

  return (
    <footer className="relative overflow-hidden bg-ink pb-10 pt-20 text-white">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" aria-label="CodeBlend home" className="inline-flex">
              <Logo dark />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">{c.footer.tagline}</p>
          </div>

          <div className="lg:col-span-3">
            <h4 className={headClass}>{c.footer.services}</h4>
            <ul className="space-y-3">
              {offers.map((o) => (
                <li key={o.id}>
                  <Link href="/pricing" className={linkClass}>
                    {o.name}
                    {o.price && <span className="text-white/35"> · {o.price}{o.unit?.startsWith("/") ? o.unit : ""}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {locale === "bn" && (
            <div className="lg:col-span-2">
              <h4 className={headClass}>{c.footer.products}</h4>
              <ul className="space-y-3">
                {PRODUCT_KEYS.map((key) => (
                  <li key={key}><Link href={PRODUCT_HREF[key]} className={linkClass}>{c.productMenu[key].title}</Link></li>
                ))}
                <li><Link href="/fraud-check" className={linkClass}>{c.nav.fraudCheck}</Link></li>
              </ul>
            </div>
          )}

          <div className={locale === "bn" ? "lg:col-span-1" : "lg:col-span-2"}>
            <h4 className={headClass}>{c.footer.company}</h4>
            <ul className="space-y-3">
              <li><Link href="/services" className={linkClass}>{c.nav.services}</Link></li>
              <li><Link href="/pricing" className={linkClass}>{c.nav.pricing}</Link></li>
              <li><Link href="/blog" className={linkClass}>{c.nav.blog}</Link></li>
              <li><Link href="/#about" className={linkClass}>{c.footer.aboutUs}</Link></li>
              <li><Link href="/#faq" className={linkClass}>{c.footer.faq}</Link></li>
              <li><Link href="/contact" className={linkClass}>{c.nav.contact}</Link></li>
            </ul>
          </div>

          <div className={locale === "bn" ? "lg:col-span-2" : "lg:col-span-3"}>
            <h4 className={headClass}>{c.footer.connect}</h4>
            <ul className="space-y-3">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{s.label}</a>
                </li>
              ))}
              <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a></li>
              <li><a href="mailto:info@codeblend.co" className={linkClass}>info@codeblend.co</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/45 md:flex-row">
          <p>© {new Date().getFullYear()} CodeBlend. {c.footer.rights}</p>
          <p>{c.footer.location} · {c.footer.worldwide}</p>
        </div>
      </div>
    </footer>
  );
}
