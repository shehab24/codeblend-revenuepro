import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import SharePageControls from "@/components/SharePageControls";
import { InvoiceDocument } from "@/components/invoice/InvoiceDocument";
import { FitToWidth } from "@/components/invoice/FitToWidth";
import { invoiceSummary } from "@/lib/invoiceFormat";

// Private page: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PublicInvoicePage(props: PageProps<"/share/invoice/[id]">) {
  const { id } = await props.params;
  const { print, download } = await props.searchParams;

  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) return notFound();

  const s = invoiceSummary(invoice);

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          html, body { background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .fit-to-width { zoom: 1 !important; }
          .invoice-paper { box-shadow: none !important; border-radius: 0 !important; min-height: 297mm !important; }
        }
      `}</style>

      <SharePageControls
        docTypeName={s.label}
        docNumber={s.number}
        autoDownload={download === "true"}
        autoPrint={print === "true"}
        invoice={invoice}
        status={s.statusLabel}
      />

      <main className="px-3 pb-16 pt-6 sm:px-6 sm:pt-10 print:p-0">
        <FitToWidth className="mx-auto max-w-[794px]">
          <div className="overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(15_23_19/0.06),0_24px_60px_-20px_rgb(15_23_19/0.25)] ring-1 ring-slate-200/70 print:rounded-none print:shadow-none print:ring-0">
            <InvoiceDocument invoice={invoice} />
          </div>
        </FitToWidth>
        <p className="mt-6 text-center text-xs text-slate-400 print:hidden">Secure document shared by CodeBlend · codeblend.co</p>
      </main>
    </div>
  );
}
