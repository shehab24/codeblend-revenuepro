import { jsPDF } from "jspdf";
import { COMPANY, cleanBlock, formatMoney, invoiceSummary, type InvoiceLike } from "./invoiceFormat";

// Vector A4 PDF of an invoice / quotation. Same layout as
// components/invoice/InvoiceDocument.tsx (the web version); keep them in step.
// Used by the share page's Download button, the admin list and email attachments.

export type InvoicePdfData = InvoiceLike & { id: string; title: string };

type RGB = [number, number, number];
const C = {
  ink: [15, 23, 19] as RGB,
  body: [51, 65, 85] as RGB,
  muted: [100, 116, 139] as RGB,
  faint: [148, 163, 184] as RGB,
  line: [226, 232, 240] as RGB,
  lineSoft: [241, 245, 249] as RGB,
  bg: [248, 250, 252] as RGB,
  brand: [18, 161, 94] as RGB,
  brandDark: [10, 115, 67] as RGB,
  brandDeep: [12, 86, 54] as RGB,
  mint: [239, 250, 244] as RGB,
  mintLine: [193, 239, 211] as RGB,
  white: [255, 255, 255] as RGB,
};

const STATUS: Record<string, { fill: RGB; text: RGB }> = {
  paid: { fill: C.mint, text: C.brandDark },
  partial: { fill: [255, 251, 235], text: [146, 64, 14] },
  due: { fill: [255, 241, 242], text: [190, 18, 60] },
  quote: { fill: C.lineSoft, text: C.body },
};

const X0 = 18;
const X1 = 192;
const W = X1 - X0;
const FOOTER_Y = 278;

export function generateInvoicePdf(invoice: InvoicePdfData): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const s = invoiceSummary(invoice);
  const money = (n: number) => formatMoney(n, invoice.currency, true);
  const from = invoice.preparedBy || "CodeBlend Digital Solutions";
  const fromEmail = invoice.preparedByEmail || "contact@codeblend.co";

  const font = (style: "normal" | "bold", size: number, color: RGB) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const label = (text: string, x: number, y: number, align: "left" | "right" = "left") => {
    font("bold", 7, C.faint);
    doc.setCharSpace(0.35);
    doc.text(text.toUpperCase(), x, y, { align });
    doc.setCharSpace(0);
  };

  /** Brand bar on every page. */
  const pageChrome = () => {
    doc.setFillColor(...C.brand);
    doc.rect(0, 0, 210, 2.2, "F");
  };

  /** Starts a new page when the next block would run into the footer. */
  let y = 0;
  const ensure = (height: number) => {
    if (y + height <= FOOTER_Y - 6) return;
    doc.addPage();
    pageChrome();
    y = 18;
  };

  pageChrome();

  // ── Header ────────────────────────────────────────────────
  y = 16;
  // Logo mark: green tile with a white "C" arc.
  doc.setFillColor(...C.brand);
  doc.roundedRect(X0, y, 10.5, 10.5, 2.6, 2.6, "F");
  doc.setDrawColor(...C.white);
  doc.setLineWidth(1.4);
  doc.setLineCap("round");
  const cx = X0 + 5.25, cy = y + 5.25, r = 2.8;
  // Arc from 45° to 315° (open on the right), drawn as short segments.
  let prev: [number, number] | null = null;
  for (let a = 45; a <= 315; a += 15) {
    const rad = (a * Math.PI) / 180;
    const pt: [number, number] = [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
    if (prev) doc.line(prev[0], prev[1], pt[0], pt[1]);
    prev = pt;
  }
  doc.setLineCap("butt");

  font("bold", 17, C.ink);
  doc.text("code", X0 + 13.5, y + 7.6);
  const codeW = doc.getTextWidth("code");
  doc.setTextColor(...C.brand);
  doc.text("blend", X0 + 13.5 + codeW - 0.2, y + 7.6);

  font("normal", 8.5, C.muted);
  doc.text([from, `${fromEmail} · ${COMPANY.website}`, COMPANY.location], X0, y + 17, { lineHeightFactor: 1.55 });

  // Right: title, number, status.
  font("bold", 24, C.ink);
  doc.text(s.label, X1, y + 7.5, { align: "right" });
  doc.setFont("courier", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...C.muted);
  doc.text(s.number, X1, y + 13.5, { align: "right" });

  const st = STATUS[s.status];
  font("bold", 7.5, st.text);
  const pillW = doc.getTextWidth(s.statusLabel) + 8;
  doc.setFillColor(...st.fill);
  doc.roundedRect(X1 - pillW, y + 16.5, pillW, 6, 3, 3, "F");
  doc.setFillColor(...st.text);
  doc.circle(X1 - pillW + 3, y + 19.5, 0.6, "F");
  doc.text(s.statusLabel, X1 - 2.6, y + 20.6, { align: "right" });

  // ── Key facts strip ───────────────────────────────────────
  y = 52;
  const factH = 17;
  const colW = W / 4;
  doc.setFillColor(...C.mint);
  doc.rect(X0 + colW * 3, y, colW, factH, "F");
  doc.setDrawColor(...C.line);
  doc.setLineWidth(0.3);
  doc.roundedRect(X0, y, W, factH, 2.5, 2.5, "S");
  for (let i = 1; i < 4; i++) doc.line(X0 + colW * i, y, X0 + colW * i, y + factH);

  const facts = [
    ["Issue date", s.date],
    ["Billing period", s.period ?? "—"],
    ["Currency", (invoice.currency || "USD").toUpperCase()],
  ];
  facts.forEach(([k, v], i) => {
    label(k, X0 + colW * i + 4.5, y + 6.2);
    font("bold", 9.5, C.ink);
    doc.text(v, X0 + colW * i + 4.5, y + 12.4);
  });
  label(s.isQuotation ? "Estimated total" : "Amount due", X0 + colW * 3 + 4.5, y + 6.2);
  font("bold", 12.5, C.brandDark);
  doc.text(money(s.isQuotation ? s.subtotal : s.balance), X0 + colW * 3 + 4.5, y + 12.8);

  // ── Parties ───────────────────────────────────────────────
  y += factH + 11;
  const half = W / 2;
  const party = (x: number, title: string, name: string, lines: string[]) => {
    label(title, x, y);
    font("bold", 11, C.ink);
    doc.text(name, x, y + 6.2);
    font("normal", 8.8, C.body);
    const wrapped = lines.flatMap((l) => doc.splitTextToSize(l, half - 10) as string[]);
    doc.text(wrapped, x, y + 11.3, { lineHeightFactor: 1.6 });
    return 11.3 + wrapped.length * 4.95;
  };
  const toLines = [
    ...(invoice.address ? cleanBlock(invoice.address).split("\n") : []),
    ...(invoice.email ? [invoice.email] : []),
    ...(invoice.phone ? [invoice.phone] : []),
  ];
  const hLeft = party(X0, s.isQuotation ? "Prepared for" : "Bill to", invoice.name || "Client", toLines);
  const hRight = party(X0 + half + 4, "From", from, [fromEmail, COMPANY.location]);
  y += Math.max(hLeft, hRight) + 6;

  // ── Line items ────────────────────────────────────────────
  const col = { num: X0 + 4, desc: X0 + 13, qty: 132, rate: 159, amt: X1 - 4 };
  const descW = col.qty - 14 - col.desc;
  const tableHead = () => {
    doc.setFillColor(...C.ink);
    doc.roundedRect(X0, y, W, 9, 2, 2, "F");
    font("bold", 7, C.white);
    doc.setCharSpace(0.3);
    doc.text("#", col.num, y + 5.8);
    doc.text("DESCRIPTION", col.desc, y + 5.8);
    doc.text("QTY", col.qty, y + 5.8, { align: "right" });
    doc.text("RATE", col.rate, y + 5.8, { align: "right" });
    doc.text("AMOUNT", col.amt, y + 5.8, { align: "right" });
    doc.setCharSpace(0);
    y += 9;
  };
  ensure(24);
  tableHead();

  s.lines.forEach((line, i) => {
    font("normal", 9.3, C.ink);
    const desc = doc.splitTextToSize(line.description || "—", descW) as string[];
    const rowH = Math.max(11, desc.length * 4.6 + 6.4);
    if (y + rowH > FOOTER_Y - 6) {
      doc.addPage();
      pageChrome();
      y = 18;
      tableHead();
      font("normal", 9.3, C.ink);
    }
    doc.text(desc, col.desc, y + 6.8, { lineHeightFactor: 1.45 });
    doc.setFont("courier", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...C.faint);
    doc.text(String(i + 1).padStart(2, "0"), col.num, y + 6.8);
    font("normal", 9.3, C.body);
    doc.text(String(line.quantity), col.qty, y + 6.8, { align: "right" });
    doc.text(money(line.rate), col.rate, y + 6.8, { align: "right" });
    font("bold", 9.3, C.ink);
    doc.text(money(line.amount), col.amt, y + 6.8, { align: "right" });
    y += rowH;
    doc.setDrawColor(...C.lineSoft);
    doc.setLineWidth(0.3);
    doc.line(X0, y, X1, y);
  });

  // ── Totals ────────────────────────────────────────────────
  ensure(34);
  y += 6;
  const tX = X1 - 76;
  const totalRow = (k: string, v: string, color: RGB) => {
    font("normal", 9, C.muted);
    doc.text(k, tX, y + 4);
    font("bold", 9, color);
    doc.text(v, X1, y + 4, { align: "right" });
    y += 6.5;
  };
  totalRow("Subtotal", money(s.subtotal), C.ink);
  if (!s.isQuotation && s.paid > 0) totalRow("Amount paid", `-${money(s.paid)}`, C.brandDark);
  y += 1.5;
  doc.setFillColor(...C.ink);
  doc.roundedRect(tX - 4, y, X1 - tX + 4, 12, 2, 2, "F");
  font("bold", 7.5, C.white);
  doc.setCharSpace(0.3);
  doc.text((s.isQuotation ? "Estimated total" : "Balance due").toUpperCase(), tX, y + 7.6);
  doc.setCharSpace(0);
  font("bold", 12.5, C.white);
  doc.text(money(s.isQuotation ? s.subtotal : s.balance), X1 - 4, y + 8, { align: "right" });
  y += 20;

  // ── Payment details + notes ───────────────────────────────
  const boxes = [
    cleanBlock(invoice.paymentDetails) ? { title: "Payment details", text: cleanBlock(invoice.paymentDetails), fill: false } : null,
    cleanBlock(invoice.notes) ? { title: "Notes & terms", text: cleanBlock(invoice.notes), fill: true } : null,
  ].filter((b): b is { title: string; text: string; fill: boolean } => !!b);

  if (boxes.length) {
    const gap = 6;
    const bw = boxes.length === 2 ? (W - gap) / 2 : W;
    font("normal", 8.5, C.body);
    const wrapped = boxes.map((b) => b.text.split("\n").flatMap((l) => doc.splitTextToSize(l || " ", bw - 10) as string[]));
    const bh = Math.max(...wrapped.map((w) => 13 + w.length * 4.6));
    ensure(bh);
    boxes.forEach((b, i) => {
      const bx = X0 + i * (bw + gap);
      if (b.fill) {
        doc.setFillColor(...C.bg);
        doc.roundedRect(bx, y, bw, bh, 2.5, 2.5, "F");
      } else {
        doc.setDrawColor(...C.line);
        doc.setLineWidth(0.3);
        doc.roundedRect(bx, y, bw, bh, 2.5, 2.5, "S");
      }
      label(b.title, bx + 5, y + 7);
      font("normal", 8.5, C.body);
      doc.text(wrapped[i], bx + 5, y + 12.6, { lineHeightFactor: 1.6 });
    });
    y += bh;
  }

  // ── Footer on every page ──────────────────────────────────
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...C.line);
    doc.setLineWidth(0.3);
    doc.line(X0, FOOTER_Y, X1, FOOTER_Y);
    font("bold", 10, C.ink);
    doc.text("Thank you for your business.", X0, FOOTER_Y + 7);
    font("normal", 8, C.muted);
    doc.text(`Questions about this ${s.label.toLowerCase()}? Email ${fromEmail}`, X0, FOOTER_Y + 11.8);
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...C.faint);
    doc.text(pages > 1 ? `${s.number} · ${p}/${pages}` : s.number, X1, FOOTER_Y + 11.8, { align: "right" });
  }

  return doc;
}
