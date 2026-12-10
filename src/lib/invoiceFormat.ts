// Shared invoice maths and labels: used by the share page, the editor's live
// preview and the PDF, so all three always agree.
import { getCurrencySymbol } from "./currency";

export type InvoiceLike = {
  id?: string | null;
  type: string;
  title?: string | null;
  amount: number;
  paid: number;
  notes?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  currency?: string | null;
  preparedBy?: string | null;
  preparedByEmail?: string | null;
  paymentDetails?: string | null;
  address?: string | null;
  billingMonth?: string | null;
  items?: unknown;
  createdAt?: Date | string | null;
};

export type InvoiceLine = { description: string; quantity: number; rate: number; amount: number };

export type InvoiceStatus = "paid" | "partial" | "due" | "quote";

export const COMPANY = {
  name: "CodeBlend",
  website: "codeblend.co",
  location: "Dhaka, Bangladesh",
};

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
};

/** Normalises pasted text: Windows line breaks, trailing spaces, runs of blank lines. */
export function cleanBlock(text?: string | null) {
  if (!text) return "";
  return text.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
}

export function invoiceLines(inv: InvoiceLike): InvoiceLine[] {
  if (Array.isArray(inv.items) && inv.items.length > 0) {
    return inv.items.map((raw) => {
      const it = (raw ?? {}) as Record<string, unknown>;
      const quantity = num(it.quantity ?? 1);
      const rate = num(it.rate);
      return { description: String(it.description ?? ""), quantity, rate, amount: num(it.amount ?? quantity * rate) };
    });
  }
  return [{ description: inv.title || "Services", quantity: 1, rate: inv.amount, amount: inv.amount }];
}

/**
 * Money with thousands separators, e.g. "$1,250.00".
 * `ascii` swaps symbols the PDF's built-in fonts can't draw (৳, ₹) for the code.
 */
export function formatMoney(value: number, currency?: string | null, ascii = false) {
  let sym = getCurrencySymbol(currency);
  if (ascii && /[^\x20-\x7e€£]/.test(sym)) sym = `${(currency || "").toUpperCase()} `;
  const n = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${value < 0 ? "-" : ""}${sym}${n}`;
}

export function invoiceSummary(inv: InvoiceLike) {
  const isQuotation = inv.type === "guest_quotation";
  const lines = invoiceLines(inv);
  const subtotal = inv.amount || lines.reduce((s, l) => s + l.amount, 0);
  const paid = isQuotation ? 0 : Math.max(0, inv.paid || 0);
  const balance = Math.max(0, subtotal - paid);
  const status: InvoiceStatus = isQuotation ? "quote" : balance <= 0 && subtotal > 0 ? "paid" : paid > 0 ? "partial" : "due";
  const date = inv.createdAt ? new Date(inv.createdAt) : new Date();

  let period: string | null = null;
  if (inv.billingMonth && /^\d{4}-\d{2}$/.test(inv.billingMonth)) {
    const [y, m] = inv.billingMonth.split("-").map(Number);
    period = new Date(y, m - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
  }

  return {
    isQuotation,
    label: isQuotation ? "Quotation" : "Invoice",
    number: `${isQuotation ? "QT" : "INV"}-${inv.id ? inv.id.slice(-8).toUpperCase() : "DRAFT"}`,
    date: date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
    period,
    lines,
    subtotal,
    paid,
    balance,
    status,
    statusLabel: { paid: "Paid", partial: "Partially paid", due: "Payment due", quote: "Estimate" }[status],
  };
}
