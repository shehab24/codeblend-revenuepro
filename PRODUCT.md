# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **/en: international buyers of web services.** Founders, CEOs, small-business owners and agencies in the USA, UK, EU, Australia and the Middle East who need a website that brings them customers, a faster WordPress site, a Shopify store, or a workflow automated. They compare studios on price, speed, proof of past work and how safe it feels to hire someone abroad.
- **Agencies (white-label).** Agencies that need a reliable development partner to build under their brand.
- **/bn: Bangladeshi e-commerce sellers.** Store owners using WordPress/WooCommerce who buy CodeBlend's own products (RevenuePro, CodePay, Expense Tracker) and use Fraud Check before shipping cash-on-delivery orders. They pay in BDT through bKash/Nagad and ship with Steadfast, Pathao and RedX.

## Product Purpose

CodeBlend is a web development and automation studio in Dhaka, Bangladesh. The site sells two different things to two audiences:

- **/en sells services:** high-converting websites and landing pages, WordPress & WooCommerce, Shopify, Next.js development, WordPress Speed Fix, AI & workflow automation, white-label development for agencies, and ongoing care/maintenance.
- **/bn sells products** (RevenuePro, CodePay, Expense Tracker), plus Fraud Check and services as a smaller, secondary section.

Success on /en is a qualified quote request or booked call. Success on /bn is a product purchase or plan inquiry.

## Positioning

A small senior team that ships at fixed prices and fixed turnaround times, faster than a typical agency, and stays after launch. It also builds and runs its own SaaS products, so it knows what it takes for software to carry real orders.

## Operating Context

- Leads arrive through the quote form, the lead popup, Calendly call booking, WhatsApp and email.
- The two locales may have different structure and navigation. Never translate one into the other.
- Clients log in (Clerk) to a dashboard to see requests, invoices and licenses.

## Capabilities and Constraints

- Stack: Next.js 16 App Router, Tailwind v4, Clerk, Prisma. Hosting on Vercel now, moving to a VPS later, so avoid Vercel-only services.
- /en prices are in USD and come from one editable config file. /bn product prices are in BDT and stay exactly as they are (`src/lib/pricing.ts`).
- /en shows no products, product pricing, Fraud Check, bKash/Nagad or couriers. At most, one line links to /bn.
- Existing features must keep working: blog, sign-in and sign-up, Fraud Check, pricing tabs, the USD/BDT switch, WhatsApp links, the lead popup, call booking, the dashboard.

## Brand Commitments

- Name **CodeBlend**, with its existing logo mark (the "C" tile) and wordmark ("Code" + "blend").
- Colours from the founder's LinkedIn banner and posts: vivid green `#12A15E`, near-black ink, mint `#EFFAF4`. Green and black are used together; it is not an all-green brand.
- The user prefers the live codeblend.co/en structure: white hero, black headline with a green-highlighted phrase, black primary button, an automation card on the right, and a stats row.
- Reference sites (structure only, never copied): numanwebs.com (speed-first agency patterns) and dnccinternationalhalfmarathon.com (a site CodeBlend built: big numerals, ticker, numbered timeline).
- Bangla uses a proper Bangla face (Anek Bangla for display, Noto Sans Bengali for text).

## Evidence on Hand

- Testimonials, blog posts and client logos are in the database (admin dashboard).
- `src/content/site.ts`: the case studies and the homepage video are **empty**. Never invent case studies, results or client names.
- Claims still to confirm (marked TODO in copy): "50+ brands served", the "90+ PageSpeed" guarantee, the "3.5 hours saved" automation demo line, and any uptime or order-volume figures.
- One reply promise is used everywhere: "within 24 hours" (TODO: the user may change it).

## Product Principles

1. Sell outcomes with fixed prices and fixed timelines; never be vague about cost or time.
2. Prove it with real work, real reviews and real numbers; anything unconfirmed is flagged, not shown as fact.
3. One clear next step on every screen, with the same call to action everywhere.
4. Each locale serves its own audience; no local details leak into /en and no product content is lost on /bn.
5. Speed is part of the product: the site itself must be fast.

## Accessibility & Inclusion

WCAG 2.2 AA contrast, keyboard access and visible focus; respect `prefers-reduced-motion`; Bangla line-height loose enough for conjuncts and matras.
