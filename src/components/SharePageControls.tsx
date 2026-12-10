"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownTrayIcon, PrinterIcon } from "@heroicons/react/24/outline";
import { generateInvoicePdf, type InvoicePdfData } from "@/lib/generateInvoicePdf";
import { LogoMark } from "@/components/marketing/ui";

type Props = {
  docTypeName: string;
  docNumber: string;
  autoDownload: boolean;
  autoPrint: boolean;
  invoice?: InvoicePdfData | null;
  status?: string;
};

// Sticky toolbar above a shared invoice: document name, Print and Download PDF.
export default function SharePageControls({ docTypeName, docNumber, autoDownload, autoPrint, invoice, status }: Props) {
  const [downloading, setDownloading] = useState(false);
  const ran = useRef(false);

  const download = async () => {
    if (!invoice) return;
    try {
      setDownloading(true);
      generateInvoicePdf(invoice).save(`CodeBlend-${docTypeName}-${docNumber}.pdf`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to download PDF.");
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (autoPrint) setTimeout(() => window.print(), 800);
    else if (autoDownload) download();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-[794px] items-center justify-between gap-3 px-3 sm:px-0">
        <div className="flex min-w-0 items-center gap-3">
          <LogoMark size={32} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {docTypeName} <span className="font-mono font-medium text-slate-500">{docNumber}</span>
            </p>
            {status && <p className="text-xs text-slate-500">{status}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <PrinterIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            type="button"
            onClick={download}
            disabled={downloading || !invoice}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            {downloading ? "Preparing…" : "Download PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}
