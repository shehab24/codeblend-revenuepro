import Link from "next/link";
import { ReactNode } from "react";
import type { Metadata } from "next";
import {
  ArrowLeftIcon,
  BanknotesIcon,
  CheckIcon,
  ChartPieIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { BrandMark } from "@/components/marketing/ui";

// Private page: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

const PRODUCTS = [
  {
    icon: ShieldCheckIcon,
    name: "RevenuePro",
    desc: "Block fake orders with courier-history fraud checks before you ship.",
    tone: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/20",
  },
  {
    icon: BanknotesIcon,
    name: "CodePay",
    desc: "Take bKash, Nagad, Rocket & Upay payments with auto-verification.",
    tone: "text-teal-300 bg-teal-400/10 ring-teal-400/20",
  },
  {
    icon: ChartPieIcon,
    name: "Expense Tracker",
    desc: "Keep revenue, costs and profit in one clear dashboard.",
    tone: "text-indigo-300 bg-indigo-400/10 ring-indigo-400/20",
  },
];

const PERKS = ["One account for every product", "Licenses & invoices in one place", "Local payment methods supported"];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="min-h-screen bg-white text-slate-900 antialiased lg:grid lg:grid-cols-[1fr_minmax(0,1.05fr)]"
      style={{ fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif" }}
    >
      {/* FORM SIDE */}
      <div className="relative flex min-h-screen flex-col overflow-hidden px-5 py-6 sm:px-10">
        <div className="cb-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-200/40 blur-3xl" />

        <header className="relative flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <BrandMark size={36} />
            <span className="text-lg font-semibold tracking-tight text-slate-950">CodeBlend</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-slate-500 ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Home
          </Link>
        </header>

        <main className="relative flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        <footer className="relative text-center text-xs text-slate-400">
          © {new Date().getFullYear()} CodeBlend. Secured sign-in.
        </footer>
      </div>

      {/* SPOTLIGHT SIDE */}
      <aside className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-center xl:p-16">
        <div className="cb-grid-dark pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative mx-auto w-full max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            CodeBlend dashboard
          </span>
          <h2 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-balance xl:text-[2.75rem]">
            Run your store with confidence.{" "}
            <span className="text-slate-500">Everything in one place.</span>
          </h2>

          <ul className="mt-10 space-y-3">
            {PRODUCTS.map(({ icon: Icon, name, desc, tone }) => (
              <li key={name} className="flex items-start gap-4 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/10">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{name}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-slate-400">{desc}</span>
                </span>
              </li>
            ))}
          </ul>

          <ul className="mt-10 grid gap-2.5 border-t border-white/10 pt-8">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2.5 text-sm text-slate-300">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/10 ring-1 ring-emerald-400/30">
                  <CheckIcon className="h-2.5 w-2.5 text-emerald-300" strokeWidth={3.5} />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
