"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { regenerateWebhookSecret, resendWebhookDelivery, saveWebhookSettings } from "./actions";

export interface WebhookAttemptData {
  id: string;
  attemptNumber: number;
  url: string;
  statusCode: number | null;
  responseSnippet: string | null;
  error: string | null;
  durationMs: number | null;
  createdAt: string;
}

export interface WebhookDeliveryData {
  id: string;
  event: string;
  url: string;
  orderId: string;
  paymentId: string;
  status: string; // pending | succeeded | failed
  attempts: number;
  lastStatusCode: number | null;
  lastError: string | null;
  nextAttemptAt: string | null;
  createdAt: string;
  attemptLogs: WebhookAttemptData[];
}

export interface WebhookSettingsData {
  url: string;
  secret: string;
  deliveries: WebhookDeliveryData[];
}

const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition cursor-pointer disabled:opacity-50";
const BTN_SMALL =
  "inline-flex items-center justify-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer disabled:opacity-50";

const STATUS_STYLES: Record<string, string> = {
  succeeded: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  failed: "bg-red-50 text-red-700 ring-red-200",
};

function fmt(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function WebhooksPanel({ data }: { data: WebhookSettingsData }) {
  const router = useRouter();
  const [url, setUrl] = useState(data.url);
  const [secret, setSecret] = useState(data.secret);
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await saveWebhookSettings(url);
      if (res.success) {
        setUrl(res.webhookUrl || "");
        setMessage({ tone: "success", text: res.webhookUrl ? "Default webhook URL saved." : "Default webhook URL removed." });
        router.refresh();
      } else {
        setMessage({ tone: "error", text: res.message || "Could not save the webhook URL." });
      }
    });
  };

  const handleRegenerate = () => {
    if (!confirm("Generate a new webhook secret? Your server must use the new secret to verify signatures from now on.")) return;
    setMessage(null);
    startTransition(async () => {
      const res = await regenerateWebhookSecret();
      if (res.success) {
        setSecret(res.secret);
        setShowSecret(true);
        setMessage({ tone: "success", text: "New webhook secret generated. Update it on your server." });
      }
    });
  };

  const handleResend = async (id: string) => {
    setResendingId(id);
    setMessage(null);
    try {
      const res = await resendWebhookDelivery(id);
      setMessage(
        res.success
          ? { tone: "success", text: "Webhook delivered." }
          : { tone: "error", text: `Resend failed: ${res.lastError || (res.lastStatusCode ? `HTTP ${res.lastStatusCode}` : "unknown error")}` }
      );
      router.refresh();
    } catch (err: any) {
      setMessage({ tone: "error", text: err?.message || "Resend failed." });
    } finally {
      setResendingId(null);
    }
  };

  const copySecret = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">Server notifications</p>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">Webhooks</h2>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          CodePay sends a signed POST to your server when a payment is completed, cancelled, failed or expires.
          Send <code className="font-mono">webhook_url</code> with each checkout, or set a default below.
        </p>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-slate-100">
        <form onSubmit={handleSave} className="space-y-2">
          <label htmlFor="cp-webhook-url" className="block text-xs font-bold text-slate-700">
            Default webhook URL
          </label>
          <input
            id="cp-webhook-url"
            type="url"
            inputMode="url"
            placeholder="https://yourwebsite.com/codepay/webhook"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
          <p className="text-[11px] text-slate-500">Must be https. Used when a checkout doesn&apos;t send its own webhook_url. Leave empty to turn off.</p>
          <button type="submit" disabled={isPending} className={BTN_PRIMARY}>
            {isPending ? "Saving…" : "Save URL"}
          </button>
        </form>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700">Webhook signing secret</p>
          <div className="flex gap-2">
            <code className="flex-1 min-w-0 truncate rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800">
              {showSecret ? secret : `whsec_${"•".repeat(24)}`}
            </code>
            <button type="button" onClick={() => setShowSecret(!showSecret)} className={BTN_SMALL}>
              {showSecret ? "Hide" : "Show"}
            </button>
            <button type="button" onClick={copySecret} className={BTN_SMALL}>
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Verify <code className="font-mono">X-CodePay-Signature</code> = HMAC-SHA256(&quot;{"{timestamp}.{raw body}"}&quot;) with this secret.
            It is different from your API secret.
          </p>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={isPending}
            className="py-2 px-4 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-bold transition cursor-pointer disabled:opacity-50"
          >
            Regenerate secret
          </button>
        </div>
      </div>

      {message && (
        <div
          role={message.tone === "error" ? "alert" : "status"}
          className={`mx-6 mt-4 rounded-xl px-4 py-2.5 text-xs font-semibold ${message.tone === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}
        >
          {message.text}
        </div>
      )}

      <div className="p-6">
        <h3 className="text-sm font-extrabold text-slate-900">Delivery log</h3>
        <p className="text-xs text-slate-500 mt-0.5">Last 50 events. Failed deliveries are retried for about 24 hours (1m, 5m, 15m, 1h, 3h, 6h, 12h).</p>

        {data.deliveries.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            No webhook events yet. They appear here once a payment with a webhook URL is completed, cancelled or expires.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200/70">
            {data.deliveries.map((d) => (
              <li key={d.id} className="p-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{d.event}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ring-1 ${STATUS_STYLES[d.status] || STATUS_STYLES.pending}`}>
                        {d.status}
                      </span>
                      <span className="text-[11px] text-slate-500">Order {d.orderId}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 truncate">{d.url}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {fmt(d.createdAt)} · {d.attempts} attempt{d.attempts === 1 ? "" : "s"}
                      {d.lastStatusCode !== null && ` · last HTTP ${d.lastStatusCode}`}
                      {d.status === "pending" && d.nextAttemptAt && ` · next try ${fmt(d.nextAttemptAt)}`}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button type="button" onClick={() => setExpanded(expanded === d.id ? null : d.id)} className={BTN_SMALL}>
                      {expanded === d.id ? "Hide attempts" : "Attempts"}
                    </button>
                    <button type="button" onClick={() => handleResend(d.id)} disabled={resendingId === d.id} className={BTN_SMALL}>
                      {resendingId === d.id ? "Sending…" : "Resend"}
                    </button>
                  </div>
                </div>

                {expanded === d.id && (
                  <div className="mt-3 overflow-x-auto">
                    <p className="mb-2 text-[11px] text-slate-500">
                      Event id <code className="font-mono">{d.id}</code>
                    </p>
                    {d.attemptLogs.length === 0 ? (
                      <p className="text-[11px] text-slate-500">No attempts yet.</p>
                    ) : (
                      <table className="w-full text-left text-[11px]">
                        <thead className="text-slate-500">
                          <tr>
                            <th className="py-1.5 pr-3 font-semibold">#</th>
                            <th className="py-1.5 pr-3 font-semibold">Time</th>
                            <th className="py-1.5 pr-3 font-semibold">Result</th>
                            <th className="py-1.5 pr-3 font-semibold">Duration</th>
                            <th className="py-1.5 font-semibold">Response</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-700 align-top">
                          {d.attemptLogs.map((a) => (
                            <tr key={a.id} className="border-t border-slate-100">
                              <td className="py-1.5 pr-3">{a.attemptNumber}</td>
                              <td className="py-1.5 pr-3 whitespace-nowrap">{fmt(a.createdAt)}</td>
                              <td className="py-1.5 pr-3 whitespace-nowrap font-semibold">
                                {a.statusCode !== null ? `HTTP ${a.statusCode}` : a.error || "—"}
                              </td>
                              <td className="py-1.5 pr-3">{a.durationMs !== null ? `${a.durationMs} ms` : "—"}</td>
                              <td className="py-1.5 font-mono break-all max-w-md">{(a.responseSnippet || a.error || "").slice(0, 200) || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
