"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { approveManualPayment, rejectManualPayment } from "./actions";

export interface ManualReviewItem {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  trxId: string | null;
  senderNumber: string | null;
  customerName: string;
  createdAt: string;
  submittedAt: string;
}

const METHOD_LABEL: Record<string, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  upay: "Upay",
  cellfin: "CellFin",
  tap: "Tap",
  bank: "Bank transfer",
};

export default function ManualReviewPanel({ items }: { items: ManualReviewItem[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) return null;

  const act = async (id: string, action: "approve" | "reject") => {
    const item = items.find((i) => i.id === id);
    const question =
      action === "approve"
        ? `Approve ৳${item?.amount.toFixed(2)} for order ${item?.orderId}? Only do this after you've seen the money in your ${METHOD_LABEL[item?.method || ""] || "account"}.`
        : `Reject the payment for order ${item?.orderId}? The customer's order will be marked as failed.`;
    if (!confirm(question)) return;

    setBusyId(id);
    setError(null);
    try {
      const res = action === "approve" ? await approveManualPayment(id) : await rejectManualPayment(id);
      if (!res.success) setError("This payment was already handled.");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-3xl border border-amber-200 bg-white shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-amber-100 bg-amber-50/60">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">Needs your review · {items.length}</p>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">Payments waiting for manual verification</h2>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
          These customers say they paid, but no matching SMS has synced yet. They complete automatically if the SMS
          arrives. Otherwise, check your wallet or bank app and approve or reject.
        </p>
      </div>

      {error && (
        <p role="alert" className="mx-6 mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}

      <ul className="divide-y divide-slate-100">
        {items.map((i) => (
          <li key={i.id} className="px-6 py-4 flex flex-col md:flex-row md:items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-lg font-extrabold text-slate-900">৳{i.amount.toFixed(2)}</span>
                <span className="text-xs font-bold text-slate-700">{METHOD_LABEL[i.method] || i.method}</span>
                <span className="text-xs text-slate-500">Order {i.orderId}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {i.trxId ? (
                  <>
                    TrxID <span className="font-mono font-bold text-slate-900">{i.trxId}</span>
                  </>
                ) : (
                  "No TrxID"
                )}
                {i.senderNumber && (
                  <>
                    {" · "}from <span className="font-mono font-bold text-slate-900">{i.senderNumber}</span>
                  </>
                )}
                {" · "}
                {i.customerName}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Checkout opened {new Date(i.createdAt).toLocaleString()} · submitted {new Date(i.submittedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                disabled={busyId === i.id}
                onClick={() => act(i.id, "reject")}
                className="px-4 py-2 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                Reject
              </button>
              <button
                type="button"
                disabled={busyId === i.id}
                onClick={() => act(i.id, "approve")}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                {busyId === i.id ? "Saving…" : "Approve"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
