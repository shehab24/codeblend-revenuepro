import { LogoMark } from "@/components/marketing/ui";
import { COMPANY, cleanBlock, formatMoney, invoiceSummary, type InvoiceLike } from "@/lib/invoiceFormat";

// The invoice / quotation as a printable A4 page. No hooks: used by the public
// share page (server) and the editor's live preview (client). The PDF in
// lib/generateInvoicePdf.ts follows the same layout.

const STATUS_STYLE = {
  paid: "bg-brand-50 text-brand-700 ring-brand-200",
  partial: "bg-amber-50 text-amber-800 ring-amber-200",
  due: "bg-rose-50 text-rose-700 ring-rose-200",
  quote: "bg-slate-100 text-slate-700 ring-slate-200",
};

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">{children}</p>;
}

export function InvoiceDocument({ invoice }: { invoice: InvoiceLike }) {
  const s = invoiceSummary(invoice);
  const money = (n: number) => formatMoney(n, invoice.currency);
  const from = invoice.preparedBy || "CodeBlend Digital Solutions";
  const payment = cleanBlock(invoice.paymentDetails);
  const notes = cleanBlock(invoice.notes);
  const address = cleanBlock(invoice.address);

  return (
    <article className="invoice-paper relative mx-auto flex min-h-[1123px] w-[794px] flex-col overflow-hidden bg-white text-[13px] leading-relaxed text-slate-700">
      {/* Brand bar */}
      <div className="h-2 bg-gradient-to-r from-brand-500 via-brand-600 to-brand-800" />

      <div className="flex flex-1 flex-col px-14 pb-10 pt-11">
        {/* Header */}
        <header className="flex items-start justify-between gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark size={40} />
              <span className="text-[26px] font-bold leading-none tracking-[-0.045em] text-ink">
                code<span className="text-brand-500">blend</span>
              </span>
            </div>
            <p className="mt-4 text-[12px] leading-[1.65] text-slate-500">
              {from}
              <br />
              {invoice.preparedByEmail || "contact@codeblend.co"} · {COMPANY.website}
              <br />
              {COMPANY.location}
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-[34px] font-semibold leading-none tracking-[-0.03em] text-ink">{s.label}</h1>
            <p className="mt-2.5 font-mono text-[13px] font-medium text-slate-500">{s.number}</p>
            <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${STATUS_STYLE[s.status]}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {s.statusLabel}
            </span>
          </div>
        </header>

        {/* Key facts */}
        <dl className="mt-10 grid grid-cols-4 overflow-hidden rounded-xl border border-slate-200">
          {[
            { k: "Issue date", v: s.date },
            { k: "Billing period", v: s.period ?? "—" },
            { k: "Currency", v: (invoice.currency || "USD").toUpperCase() },
          ].map((f) => (
            <div key={f.k} className="border-r border-slate-200 px-5 py-4">
              <dt><Label>{f.k}</Label></dt>
              <dd className="mt-1.5 text-[13.5px] font-semibold text-ink">{f.v}</dd>
            </div>
          ))}
          <div className="bg-brand-50 px-5 py-4">
            <dt><Label>{s.isQuotation ? "Estimated total" : "Amount due"}</Label></dt>
            <dd className="mt-1 text-[19px] font-bold tabular-nums tracking-tight text-brand-700">{money(s.isQuotation ? s.subtotal : s.balance)}</dd>
          </div>
        </dl>

        {/* Parties */}
        <section className="mt-9 grid grid-cols-2 gap-10">
          <div>
            <Label>{s.isQuotation ? "Prepared for" : "Bill to"}</Label>
            <p className="mt-2 text-[15px] font-semibold text-ink">{invoice.name || "Client name"}</p>
            {address && <p className="mt-1 whitespace-pre-line text-[12.5px] leading-[1.65] text-slate-600">{address}</p>}
            {(invoice.email || invoice.phone) && (
              <p className="mt-1.5 text-[12.5px] leading-[1.65] text-slate-500">
                {invoice.email}
                {invoice.email && invoice.phone && <br />}
                {invoice.phone}
              </p>
            )}
          </div>
          <div>
            <Label>From</Label>
            <p className="mt-2 text-[15px] font-semibold text-ink">{from}</p>
            <p className="mt-1 text-[12.5px] leading-[1.65] text-slate-600">
              {invoice.preparedByEmail || "contact@codeblend.co"}
              <br />
              {COMPANY.location}
            </p>
          </div>
        </section>

        {/* Line items */}
        <table className="mt-10 w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="bg-ink text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white">
              <th className="w-10 rounded-l-lg py-3 pl-4 font-semibold">#</th>
              <th className="py-3 pr-4 font-semibold">Description</th>
              <th className="w-20 py-3 text-right font-semibold">Qty</th>
              <th className="w-32 py-3 text-right font-semibold">Rate</th>
              <th className="w-36 rounded-r-lg py-3 pr-4 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {s.lines.map((line, i) => (
              <tr key={i} className="border-b border-slate-100 align-top">
                <td className="py-4 pl-4 font-mono text-[12px] text-slate-400">{String(i + 1).padStart(2, "0")}</td>
                <td className="break-words py-4 pr-4 text-[13.5px] font-medium text-ink">{line.description || "—"}</td>
                <td className="py-4 text-right tabular-nums text-slate-600">{line.quantity}</td>
                <td className="py-4 text-right tabular-nums text-slate-600">{money(line.rate)}</td>
                <td className="py-4 pr-4 text-right font-semibold tabular-nums text-ink">{money(line.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-6 flex justify-end">
          <dl className="w-[300px] text-[13px]">
            <div className="flex justify-between py-1.5">
              <dt className="text-slate-500">Subtotal</dt>
              <dd className="font-medium tabular-nums text-ink">{money(s.subtotal)}</dd>
            </div>
            {!s.isQuotation && s.paid > 0 && (
              <div className="flex justify-between py-1.5">
                <dt className="text-slate-500">Amount paid</dt>
                <dd className="font-medium tabular-nums text-brand-700">−{money(s.paid)}</dd>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between rounded-lg bg-ink px-4 py-3 text-white">
              <dt className="text-[12px] font-semibold uppercase tracking-[0.1em]">{s.isQuotation ? "Estimated total" : "Balance due"}</dt>
              <dd className="text-[18px] font-bold tabular-nums">{money(s.isQuotation ? s.subtotal : s.balance)}</dd>
            </div>
          </dl>
        </div>

        {/* Payment + notes */}
        {(payment || notes) && (
          <section className={`mt-10 grid gap-6 ${payment && notes ? "grid-cols-2" : "grid-cols-1"}`}>
            {payment && (
              <div className="rounded-xl border border-slate-200 p-5">
                <Label>Payment details</Label>
                <p className="mt-2.5 whitespace-pre-line text-[12px] leading-[1.75] text-slate-700">{payment}</p>
              </div>
            )}
            {notes && (
              <div className="rounded-xl bg-slate-50 p-5">
                <Label>Notes &amp; terms</Label>
                <p className="mt-2.5 whitespace-pre-line text-[12px] leading-[1.75] text-slate-600">{notes}</p>
              </div>
            )}
          </section>
        )}

        {/* Footer */}
        <footer className="mt-auto flex items-end justify-between border-t border-slate-200 pt-6">
          <div>
            <p className="text-[15px] font-semibold text-ink">Thank you for your business.</p>
            <p className="mt-1 text-[12px] text-slate-500">Questions about this {s.label.toLowerCase()}? Email {invoice.preparedByEmail || "contact@codeblend.co"}</p>
          </div>
          <p className="font-mono text-[11px] text-slate-400">{s.number}</p>
        </footer>
      </div>
    </article>
  );
}
