import Link from "@/components/marketing/LocaleLink";
import { auth } from "@clerk/nextjs/server";
import { ChevronDownIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { HeaderShell } from "./marketing/HeaderShell";
import { MobileMenu } from "./MobileMenu";
import { LeadCTAButton } from "./LeadPopup";
import { LocaleSwitcher } from "./marketing/LocaleSwitcher";
import { Logo } from "./marketing/ui";
import { PILLAR_HREF, PILLAR_ICONS, PILLAR_KEYS, PRODUCT_HREF, PRODUCT_ICONS, PRODUCT_KEYS } from "./marketing/icons";
import { startingPrice } from "./marketing/serviceOffers";
import { getI18n } from "@/lib/i18n/server";
import type { Locale } from "@/lib/i18n/config";

// One button pair site-wide (DESIGN.md §6).
const NAV_CTA =
  "inline-flex h-11 items-center justify-center gap-2 rounded-pill bg-ink px-5 text-sm font-semibold text-white transition duration-150 ease-out-expo hover:bg-brand-700 active:scale-[0.97] cursor-pointer";
const NAV_LOGIN =
  "inline-flex h-11 items-center justify-center rounded-pill px-4 text-sm font-semibold text-ink ring-1 ring-line transition duration-150 hover:bg-brand-50 active:scale-[0.97]";
const NAV_LINK = "text-[0.9375rem] font-medium text-body transition-colors duration-150 hover:text-ink";

function Dropdown({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="group relative py-2">
      <button className={`${NAV_LINK} flex items-center gap-1 cursor-pointer group-focus-within:text-ink`}>
        {label}
        <ChevronDownIcon className="h-3.5 w-3.5 text-muted transition-transform duration-200 group-hover:rotate-180" strokeWidth={2.5} />
      </button>
      <div className="pointer-events-none absolute left-1/2 top-full z-50 -translate-x-1/2 translate-y-2 pt-2 opacity-0 transition duration-200 ease-out-expo group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="w-80 rounded-card border border-line bg-white p-2 shadow-lift">{children}</div>
      </div>
    </div>
  );
}

function DropdownItem({ href, title, desc, icon, price }: { href: string; title: string; desc: string; icon: React.ReactNode; price?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-field p-2.5 transition-colors duration-150 hover:bg-brand-50">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-field bg-brand-50 text-brand-700">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs text-muted">{desc}</span>
      </span>
      {price && <span className="shrink-0 text-xs font-semibold text-brand-700">{price}</span>}
    </Link>
  );
}

export async function MarketingNavbar({ locale }: { locale: Locale }) {
  const { userId } = await auth();
  const { t } = await getI18n(locale);
  const c = t.common;
  const en = locale === "en";

  return (
    <HeaderShell>
      <div className="mx-auto flex max-w-[76rem] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="flex items-center" aria-label="CodeBlend home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          <Dropdown label={c.nav.services}>
            {PILLAR_KEYS.map((key) => {
              const Icon = PILLAR_ICONS[key];
              const from = en ? startingPrice(locale, key) : undefined;
              return (
                <DropdownItem
                  key={key}
                  href={PILLAR_HREF[key]}
                  title={c.serviceMenu[key].title}
                  desc={c.serviceMenu[key].desc}
                  price={from && `from ${from}`}
                  icon={<Icon className="h-[18px] w-[18px]" />}
                />
              );
            })}
            <Link href="/services" className="mt-1 flex items-center justify-between rounded-field border-t border-line px-3 py-2.5 text-xs font-semibold text-muted hover:text-brand-700">
              {c.serviceMenu.all}
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </Dropdown>

          {/* SaaS products are for Bangladeshi merchants: Bangla site only. */}
          {!en && (
            <Dropdown label={c.nav.products}>
              {PRODUCT_KEYS.map((key) => {
                const Icon = PRODUCT_ICONS[key];
                return (
                  <DropdownItem
                    key={key}
                    href={PRODUCT_HREF[key]}
                    title={c.productMenu[key].title}
                    desc={c.productMenu[key].desc}
                    icon={<Icon className="h-[18px] w-[18px]" />}
                  />
                );
              })}
              <Link href="/features" className="mt-1 flex items-center justify-between rounded-field border-t border-line px-3 py-2.5 text-xs font-semibold text-muted hover:text-brand-700">
                {c.nav.features}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </Dropdown>
          )}

          <Link href="/pricing" className={NAV_LINK}>{c.nav.pricing}</Link>
          <Link href="/blog" className={NAV_LINK}>{c.nav.blog}</Link>
          <Link href="/contact" className={NAV_LINK}>{c.nav.contact}</Link>
          {!en && <Link href="/fraud-check" className={NAV_LINK}>{c.nav.fraudCheck}</Link>}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <LocaleSwitcher />
          {userId ? (
            <Link href="/dashboard" className={NAV_CTA}>
              {c.nav.dashboard}
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className={NAV_LOGIN}>{c.nav.login}</Link>
              {/* English visitors are service clients: lead with a quote, not a product sign-up. */}
              {en ? (
                <LeadCTAButton serviceType="Free Quote" className={NAV_CTA}>
                  {c.nav.quote}
                </LeadCTAButton>
              ) : (
                <Link href="/sign-up" className={NAV_CTA}>
                  {c.nav.getStarted}
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              )}
            </>
          )}
        </div>

        <MobileMenu isLoggedIn={!!userId} />
      </div>
    </HeaderShell>
  );
}
