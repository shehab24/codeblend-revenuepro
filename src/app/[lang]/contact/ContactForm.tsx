"use client";

import { useState } from "react";
import { CheckIcon } from "@heroicons/react/24/outline";
import { submitLead } from "@/actions/leadActions";
import { trackFBEvent } from "@/components/FacebookPixel";
import { useLocale } from "@/components/marketing/LocaleProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const LIGHT_INPUT =
  "w-full rounded-field border border-line bg-white px-4 py-3 text-[0.9375rem] text-ink placeholder:text-muted outline-none transition duration-150 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15";
const DARK_INPUT =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 [&>option]:bg-[#04140e]";

// Inline version of the lead popup: saves the request through the same
// submitLead flow (dashboard entry, admin email, Pixel/GTM lead event).
export function ContactForm({ t, dark = false, source = "Contact Page" }: { t: Dictionary["contact"]; dark?: boolean; source?: string }) {
  const inputClass = dark ? DARK_INPUT : LIGHT_INPUT;
  const labelClass = `mb-1.5 block text-sm font-medium ${dark ? "text-slate-300" : "text-ink"}`;
  const { common } = useLocale();
  const lead = common.lead;
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const data = new FormData(e.currentTarget);
    // Budget has no column of its own: it travels at the top of the message.
    const budget = String(data.get("budget") ?? "");
    if (budget) data.set("message", `${t.budget}: ${budget}\n\n${data.get("message") ?? ""}`.trim());
    const result = await submitLead(data);
    if (result.success) {
      setStatus("success");
      trackFBEvent("Lead", { content_name: String(data.get("serviceType")), content_category: source });
    } else {
      setStatus("error");
      setError(result.error || "Something went wrong.");
    }
  }

  if (status === "success") {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <CheckIcon className="h-7 w-7" strokeWidth={2.5} />
        </div>
        <h3 className={`mt-5 text-xl font-semibold ${dark ? "text-white" : "text-ink"}`}>{t.successTitle}</h3>
        <p className={`mx-auto mt-2 max-w-sm text-sm ${dark ? "text-slate-400" : "text-slate-600"}`}>{t.successBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Anti-spam honeypot (same field submitLead checks) */}
      <div style={{ display: "none" }} aria-hidden="true">
        <input type="text" name="website_url" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>{lead.name} *</span>
          <input type="text" name="name" required placeholder={lead.namePlaceholder} className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{lead.email} *</span>
          <input type="email" name="email" required placeholder="you@company.com" className={inputClass} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>{lead.phone} *</span>
          <input type="tel" name="phone" required placeholder={lead.phonePlaceholder} className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{t.service}</span>
          <select name="serviceType" className={inputClass} defaultValue={t.serviceOptions[0]}>
            {t.serviceOptions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className={labelClass}>{t.budget}</span>
        <select name="budget" className={inputClass} defaultValue="">
          <option value="" disabled>—</option>
          {t.budgetOptions.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>{lead.message}</span>
        <textarea name="message" rows={5} placeholder={lead.messagePlaceholder} className={`${inputClass} resize-none`} />
      </label>

      {status === "error" && <p className="text-sm font-medium text-rose-500">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className={`h-[52px] w-full rounded-pill text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
          dark ? "bg-brand-400 text-ink shadow-[0_10px_30px_-10px_rgb(71_182_130/0.8)] hover:bg-brand-300" : "bg-ink text-white hover:bg-brand-700 active:scale-[0.98]"
        }`}
      >
        {status === "loading" ? t.submitting : t.submit}
      </button>
    </form>
  );
}
