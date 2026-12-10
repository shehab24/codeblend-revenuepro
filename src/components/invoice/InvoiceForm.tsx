"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  BookmarkIcon,
  DocumentDuplicateIcon,
  EyeIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import {
  createGuestInvoiceOrQuotation,
  getGlobalInvoiceDefaults,
  saveGlobalInvoiceDefaults,
  updateGuestInvoiceOrQuotation,
} from "@/app/dashboard/admin/invoices/actions";
import {
  SUPPORTED_CURRENCIES,
  getCurrencySymbol,
  DEFAULT_BANK_DETAILS,
  DEFAULT_PREPARED_BY_NAME,
  DEFAULT_PREPARED_BY_EMAIL,
  DEFAULT_CURRENCY,
} from "@/lib/currency";
import { formatMoney, invoiceSummary, type InvoiceLine } from "@/lib/invoiceFormat";
import { InvoiceDocument } from "./InvoiceDocument";
import { FitToWidth } from "./FitToWidth";

export type InvoiceFormInvoice = {
  id: string;
  type: string;
  title: string;
  amount: number;
  paid: number;
  notes: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  address?: string | null;
  currency?: string | null;
  preparedBy?: string | null;
  preparedByEmail?: string | null;
  paymentDetails?: string | null;
  items: unknown;
  billingMonth?: string | null;
  createdAt?: Date | string | null;
};

const INPUT =
  "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10";
const LABEL = "mb-1.5 block text-[13px] font-medium text-slate-700";
const OPTIONAL = <span className="font-normal text-slate-400"> (optional)</span>;

function Card({ step, title, hint, action, children }: { step: number; title: string; hint?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgb(15_23_19/0.04)]">
      <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{step}</span>
          <div>
            <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
            {hint && <p className="mt-0.5 text-[13px] text-slate-500">{hint}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function initialLines(inv?: InvoiceFormInvoice): InvoiceLine[] {
  if (!inv) return [{ description: "", quantity: 1, rate: 0, amount: 0 }];
  return invoiceSummary(inv).lines;
}

export function InvoiceForm({ invoice }: { invoice?: InvoiceFormInvoice }) {
  const editing = !!invoice;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [savingDefaults, setSavingDefaults] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  const [type, setType] = useState(invoice?.type ?? "guest_invoice");
  const [currency, setCurrency] = useState(invoice?.currency || DEFAULT_CURRENCY);
  const [preparedBy, setPreparedBy] = useState(invoice?.preparedBy || DEFAULT_PREPARED_BY_NAME);
  const [preparedByEmail, setPreparedByEmail] = useState(invoice?.preparedByEmail || DEFAULT_PREPARED_BY_EMAIL);
  const [name, setName] = useState(invoice?.name ?? "");
  const [email, setEmail] = useState(invoice?.email ?? "");
  const [phone, setPhone] = useState(invoice?.phone ?? "");
  const [address, setAddress] = useState(invoice?.address ?? "");
  const [paid, setPaid] = useState(invoice ? String(invoice.paid || "") : "");
  const [notes, setNotes] = useState(invoice?.notes ?? "");
  const [paymentDetails, setPaymentDetails] = useState(invoice?.paymentDetails || DEFAULT_BANK_DETAILS);
  const [items, setItems] = useState<InvoiceLine[]>(() => initialLines(invoice));
  const [billingMonth, setBillingMonth] = useState(invoice?.billingMonth ?? "");

  // New documents start from the saved defaults.
  useEffect(() => {
    if (editing) return;
    getGlobalInvoiceDefaults()
      .then((d) => {
        if (d.currency) setCurrency(d.currency);
        if (d.preparedBy) setPreparedBy(d.preparedBy);
        if (d.preparedByEmail) setPreparedByEmail(d.preparedByEmail);
        if (d.paymentDetails) setPaymentDetails(d.paymentDetails);
        if (d.defaultClientName) setName(d.defaultClientName);
        if (d.defaultClientAddress) setAddress(d.defaultClientAddress);
      })
      .catch(() => {});
  }, [editing]);

  const isQuote = type === "guest_quotation";
  const sym = getCurrencySymbol(currency);
  const total = items.reduce((s, i) => s + i.amount, 0);
  const paidNum = isQuote ? 0 : parseFloat(paid) || 0;
  const balance = Math.max(0, total - paidNum);

  const preview = useMemo(
    () => ({
      id: invoice?.id ?? null,
      type,
      title: items[0]?.description || "Services",
      amount: total,
      paid: paidNum,
      notes,
      name,
      email,
      phone,
      address,
      currency,
      preparedBy,
      preparedByEmail,
      paymentDetails,
      items,
      billingMonth,
      createdAt: invoice?.createdAt ?? null,
    }),
    [invoice?.id, invoice?.createdAt, type, items, total, paidNum, notes, name, email, phone, address, currency, preparedBy, preparedByEmail, paymentDetails, billingMonth],
  );

  const updateItem = (idx: number, field: keyof InvoiceLine, raw: string) =>
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item };
        if (field === "description") next.description = raw;
        if (field === "quantity") next.quantity = parseFloat(raw) || 0;
        if (field === "rate") next.rate = parseFloat(raw) || 0;
        next.amount = Math.round(next.quantity * next.rate * 100) / 100;
        return next;
      }),
    );

  const saveDefaults = async () => {
    setSavingDefaults(true);
    try {
      await saveGlobalInvoiceDefaults({ currency, preparedBy, preparedByEmail, paymentDetails });
      setNotice({ tone: "ok", text: "Saved. New invoices will start with this currency, sender and payment details." });
    } catch (e) {
      setNotice({ tone: "error", text: e instanceof Error ? e.message : "Could not save defaults." });
    } finally {
      setSavingDefaults(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.some((i) => !i.description.trim() || i.amount <= 0)) {
      setNotice({ tone: "error", text: "Every line item needs a description and an amount above zero." });
      return;
    }
    setNotice(null);
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.append("type", type);
        fd.append("name", name);
        fd.append("email", email);
        fd.append("phone", phone);
        fd.append("address", address);
        fd.append("currency", currency);
        fd.append("preparedBy", preparedBy);
        fd.append("preparedByEmail", preparedByEmail);
        fd.append("paid", isQuote ? "0" : paid || "0");
        fd.append("notes", notes);
        fd.append("paymentDetails", paymentDetails);
        fd.append("billingMonth", billingMonth);
        fd.append("items", JSON.stringify(items));
        const res = editing ? await updateGuestInvoiceOrQuotation(invoice.id, fd) : await createGuestInvoiceOrQuotation(fd);
        if (res?.id) router.push("/dashboard/admin/invoices");
      } catch (err) {
        setNotice({ tone: "error", text: err instanceof Error ? err.message : "Could not save." });
      }
    });
  };

  return (
    <div className="w-full">
      {/* Top bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/dashboard/admin/invoices" className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-ink">
            <ArrowLeftIcon className="h-4 w-4" /> All invoices
          </Link>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            {editing ? `Edit ${isQuote ? "quotation" : "invoice"}` : `New ${isQuote ? "quotation" : "invoice"}`}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {editing ? "Changes show in the preview as you type." : "Filled in from your saved defaults. The preview updates as you type."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {editing && (
            <a
              href={`/share/invoice/${invoice.id}`}
              target="_blank"
              rel="noopener"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <EyeIcon className="h-4 w-4" /> Client view
            </a>
          )}
          <button
            type="button"
            onClick={saveDefaults}
            disabled={savingDefaults}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <BookmarkIcon className="h-4 w-4" /> {savingDefaults ? "Saving…" : "Save as defaults"}
          </button>
        </div>
      </div>

      {/* Phones: switch between form and preview */}
      <div className="mb-5 grid grid-cols-2 rounded-full bg-slate-100 p-1 xl:hidden">
        {(["edit", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setMobileTab(t)}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition ${mobileTab === t ? "bg-white text-ink shadow-sm" : "text-slate-500"}`}
          >
            {t === "edit" ? <PencilSquareIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            {t === "edit" ? "Details" : "Preview"}
          </button>
        ))}
      </div>

      {notice && (
        <p className={`mb-5 rounded-xl px-4 py-3 text-sm ${notice.tone === "ok" ? "bg-brand-50 text-brand-800" : "bg-rose-50 text-rose-700"}`}>{notice.text}</p>
      )}

      <form onSubmit={submit} autoComplete="off" className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* ── Form ── */}
        <div className={`space-y-5 ${mobileTab === "preview" ? "hidden xl:block" : ""}`}>
          <Card step={1} title="Document" hint="Type, period and currency.">
            <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              {[
                { v: "guest_invoice", l: "Invoice" },
                { v: "guest_quotation", l: "Quotation" },
              ].map((o) => (
                <button
                  key={o.v}
                  type="button"
                  onClick={() => setType(o.v)}
                  className={`h-9 rounded-lg text-sm font-semibold transition ${type === o.v ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"}`}
                >
                  {o.l}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL}>Billing month{OPTIONAL}</label>
                <input type="month" value={billingMonth} onChange={(e) => setBillingMonth(e.target.value)} className={INPUT} />
              </div>
              <div>
                <label className={LABEL}>Currency</label>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={INPUT} required>
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          <Card step={2} title={isQuote ? "Prepared for" : "Bill to"} hint="Who receives this document.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={LABEL}>Client or company name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className={INPUT} placeholder="Acme LLC" required />
              </div>
              <div>
                <label className={LABEL}>Email{OPTIONAL}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} placeholder="billing@acme.com" />
              </div>
              <div>
                <label className={LABEL}>Phone{OPTIONAL}</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT} placeholder="+1 305 123 4567" />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL}>Address, tax ID{OPTIONAL}</label>
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} className={`${INPUT} resize-none`} placeholder={"1931 NW 150th Ave, Ste 257\nPembroke Pines, FL 33028\nEIN: 30-1454745"} />
              </div>
            </div>
          </Card>

          <Card
            step={3}
            title="Line items"
            hint="Quantity × rate is calculated for you."
            action={
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { description: "", quantity: 1, rate: 0, amount: 0 }])}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand-50 px-3 text-[13px] font-semibold text-brand-700 transition hover:bg-brand-100"
              >
                <PlusIcon className="h-4 w-4" /> Add item
              </button>
            }
          >
            <div className="hidden grid-cols-[minmax(0,1fr)_5rem_7rem_7rem_4.5rem] gap-3 px-1 pb-2 text-xs font-medium text-slate-500 sm:grid">
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate ({sym.trim()})</span>
              <span className="text-right">Amount</span>
              <span />
            </div>
            <ul className="space-y-3 sm:space-y-2">
              {items.map((item, idx) => (
                <li key={idx} className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_7rem_4.5rem] sm:items-center sm:border-0 sm:p-0">
                  <input
                    value={item.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                    className={`${INPUT} col-span-2 sm:col-span-1`}
                    placeholder="e.g. Landing page design and build"
                    required
                  />
                  <input type="number" min="0" step="any" value={item.quantity || ""} onChange={(e) => updateItem(idx, "quantity", e.target.value)} className={`${INPUT} text-right tabular-nums`} placeholder="Qty" required />
                  <input type="number" min="0" step="0.01" value={item.rate || ""} onChange={(e) => updateItem(idx, "rate", e.target.value)} className={`${INPUT} text-right tabular-nums`} placeholder="Rate" required />
                  <span className="self-center text-sm font-semibold tabular-nums text-ink sm:text-right">{formatMoney(item.amount, currency)}</span>
                  <span className="flex justify-end gap-0.5">
                    <button
                      type="button"
                      title="Duplicate"
                      onClick={() => setItems((p) => [...p.slice(0, idx + 1), { ...item }, ...p.slice(idx + 1)])}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                    >
                      <DocumentDuplicateIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      title="Remove"
                      disabled={items.length === 1}
                      onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm sm:ml-auto sm:max-w-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-medium tabular-nums text-ink">{formatMoney(total, currency)}</dd>
              </div>
              {!isQuote && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Amount paid</dt>
                  <dd>
                    <input type="number" min="0" step="0.01" value={paid} onChange={(e) => setPaid(e.target.value)} className={`${INPUT} w-32 py-1.5 text-right tabular-nums`} placeholder="0.00" />
                  </dd>
                </div>
              )}
              <div className="flex justify-between rounded-xl bg-ink px-4 py-3 text-white">
                <dt className="font-semibold">{isQuote ? "Estimated total" : "Balance due"}</dt>
                <dd className="font-bold tabular-nums">{formatMoney(isQuote ? total : balance, currency)}</dd>
              </div>
            </dl>
          </Card>

          <Card step={4} title="Payment and notes" hint="Shown at the bottom of the document.">
            <div className="grid gap-4">
              <div>
                <label className={LABEL}>Payment details</label>
                <textarea value={paymentDetails} onChange={(e) => setPaymentDetails(e.target.value)} rows={6} className={`${INPUT} resize-y font-mono text-[12.5px] leading-relaxed`} placeholder="Bank name, account number, SWIFT, bKash…" />
              </div>
              <div>
                <label className={LABEL}>Notes and terms{OPTIONAL}</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${INPUT} resize-y`} placeholder="e.g. Payment due within 14 days. Thank you for choosing CodeBlend." />
              </div>
            </div>
          </Card>

          <Card step={5} title="Sender" hint="Your name and email on the document.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL}>Name or company</label>
                <input value={preparedBy} onChange={(e) => setPreparedBy(e.target.value)} className={INPUT} required />
              </div>
              <div>
                <label className={LABEL}>Email</label>
                <input type="email" value={preparedByEmail} onChange={(e) => setPreparedByEmail(e.target.value)} className={INPUT} />
              </div>
            </div>
          </Card>
        </div>

        {/* ── Live preview ── */}
        <div className={mobileTab === "edit" ? "hidden xl:block" : ""}>
          <div className="xl:sticky xl:top-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">Live preview</p>
              <p className="text-xs text-slate-500">A4 · what your client sees</p>
            </div>
            <div className="rounded-2xl bg-slate-200/60 p-3 sm:p-5">
              <FitToWidth>
                <div className="overflow-hidden rounded-lg shadow-[0_20px_50px_-20px_rgb(15_23_19/0.35)]">
                  <InvoiceDocument invoice={preview} />
                </div>
              </FitToWidth>
            </div>
          </div>
        </div>

        {/* Save bar */}
        <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 xl:col-span-2">
          <p className="hidden text-sm text-slate-500 sm:block">
            {isQuote ? "Estimated total" : "Balance due"}{" "}
            <span className="font-semibold tabular-nums text-ink">{formatMoney(isQuote ? total : balance, currency)}</span>
          </p>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Link href="/dashboard/admin/invoices" className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none">
              Cancel
            </Link>
            <button type="submit" disabled={isPending} className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60 sm:flex-none">
              {isPending ? "Saving…" : editing ? "Save changes" : `Create ${isQuote ? "quotation" : "invoice"}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
