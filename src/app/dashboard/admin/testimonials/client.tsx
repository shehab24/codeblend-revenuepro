"use client";

import { useState, useTransition } from "react";
import { PencilSquareIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { DASH_BTN, DASH_CARD } from "@/components/dashboard/ui";
import { TestimonialCard } from "@/components/marketing/Testimonials";
import {
  createSampleTestimonials,
  createTestimonial,
  deleteTestimonial,
  setTestimonialPublished,
  updateTestimonial,
  type TestimonialInput,
} from "./actions";

type Testimonial = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  avatarUrl: string | null;
  quote: string;
  rating: number;
  service: string | null;
  sourceUrl: string | null;
  locale: string;
  published: boolean;
  order: number;
  createdAt: Date;
};

const EMPTY: TestimonialInput = {
  name: "",
  role: "",
  company: "",
  quote: "",
  rating: 5,
  service: "",
  sourceUrl: "",
  locale: "all",
  order: 0,
  published: false,
  avatarUrl: "",
};

const SERVICES = [
  "WordPress Speed Fix",
  "Website Care Plan",
  "Landing Page",
  "WordPress / Shopify Website",
  "AI Automation Workflow",
  "Next.js / Mobile App",
];

const LOCALE_LABEL: Record<string, string> = { all: "Both sites", en: "English only", bn: "Bangla only" };

const INPUT =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none";
const LABEL = "mb-1.5 block text-xs font-bold uppercase text-slate-500";

function sortList(list: Testimonial[]) {
  return [...list].sort((a, b) => a.order - b.order || +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function TestimonialsAdminClient({ initial }: { initial: Testimonial[] }) {
  const [items, setItems] = useState<Testimonial[]>(initial);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TestimonialInput | null>(null);

  const set = <K extends keyof TestimonialInput>(key: K, value: TestimonialInput[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const run = (fn: () => Promise<void>) => {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      try {
        await fn();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY });
  };

  const openEdit = (t: Testimonial) => {
    setEditingId(t.id);
    setForm({
      name: t.name,
      role: t.role ?? "",
      company: t.company ?? "",
      quote: t.quote,
      rating: t.rating,
      service: t.service ?? "",
      sourceUrl: t.sourceUrl ?? "",
      locale: t.locale,
      order: t.order,
      published: t.published,
      avatarUrl: t.avatarUrl ?? "",
    });
  };

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Photo must be smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setForm((f) => (f ? { ...f, avatarBase64: reader.result as string, avatarFileName: file.name } : f));
    reader.readAsDataURL(file);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    run(async () => {
      const saved = editingId ? await updateTestimonial(editingId, form) : await createTestimonial(form);
      setItems((list) => sortList(editingId ? list.map((t) => (t.id === editingId ? saved : t)) : [...list, saved]));
      setForm(null);
      setNotice(editingId ? "Testimonial updated." : "Testimonial added.");
    });
  };

  const togglePublished = (t: Testimonial) =>
    run(async () => {
      const saved = await setTestimonialPublished(t.id, !t.published);
      setItems((list) => list.map((x) => (x.id === t.id ? saved : x)));
    });

  const remove = (t: Testimonial) => {
    if (!confirm(`Delete the testimonial from "${t.name}"?`)) return;
    run(async () => {
      await deleteTestimonial(t.id);
      setItems((list) => list.filter((x) => x.id !== t.id));
    });
  };

  const addSamples = () =>
    run(async () => {
      const created = await createSampleTestimonials();
      setItems((list) => sortList([...list, ...created]));
      setNotice(`Added ${created.length} sample drafts (the reviews shown on the homepage in dev). They are placeholders: replace them with real client quotes before publishing.`);
    });

  const preview = form && {
    id: "preview",
    name: form.name || "Client name",
    role: form.role || null,
    company: form.company || null,
    avatarUrl: form.avatarBase64 || form.avatarUrl || null,
    quote: form.quote || "The quote appears here.",
    rating: form.rating,
    service: form.service || null,
    sourceUrl: form.sourceUrl || null,
  };

  const publishedCount = items.filter((t) => t.published).length;

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-bold">×</button>
        </div>
      )}
      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="font-bold">×</button>
        </div>
      )}

      <div className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${DASH_CARD}`}>
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{publishedCount}</span> published ·{" "}
          <span className="font-semibold text-slate-900">{items.length - publishedCount}</span> drafts
          <span className="mt-1 block text-xs text-slate-400">
            Only publish quotes real clients gave you, with their permission. LinkedIn recommendations or Google/Upwork reviews work well — add the link as the source.
          </span>
        </p>
        <div className="flex shrink-0 gap-2">
          {items.length === 0 && (
            <button onClick={addSamples} disabled={isPending} className={DASH_BTN.secondary}>
              Add sample drafts
            </button>
          )}
          <button onClick={openNew} className={DASH_BTN.primary}>
            <PlusIcon className="h-4 w-4" /> Add testimonial
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className={`p-12 text-center ${DASH_CARD}`}>
          <h3 className="font-semibold text-slate-900">No testimonials yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Add your first client quote. The section on the home page appears as soon as one is published.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((t) => (
            <div key={t.id} className="flex flex-col gap-3">
              <div className={t.published ? "" : "opacity-60"}>
                <TestimonialCard item={t} />
              </div>
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${t.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {t.published ? "Published" : "Draft"}
                  </span>
                  <span className="text-slate-400">{LOCALE_LABEL[t.locale] ?? t.locale} · #{t.order}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => togglePublished(t)} disabled={isPending} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-50">
                    {t.published ? "Unpublish" : "Publish"}
                  </button>
                  <button onClick={() => openEdit(t)} aria-label="Edit" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer">
                    <PencilSquareIcon className="h-4 w-4" />
                  </button>
                  <button onClick={() => remove(t)} disabled={isPending} aria-label="Delete" className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {form && preview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="my-8 grid w-full max-w-5xl gap-6 rounded-3xl bg-white p-6 shadow-2xl lg:grid-cols-[1.2fr_1fr]">
            <form onSubmit={save} className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900">{editingId ? "Edit testimonial" : "Add testimonial"}</h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL}>Client name *</label>
                  <input className={INPUT} value={form.name} onChange={(e) => set("name", e.target.value)} required />
                </div>
                <div>
                  <label className={LABEL}>Role</label>
                  <input className={INPUT} value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="Founder" />
                </div>
                <div>
                  <label className={LABEL}>Company</label>
                  <input className={INPUT} value={form.company} onChange={(e) => set("company", e.target.value)} />
                </div>
                <div>
                  <label className={LABEL}>Service</label>
                  <input className={INPUT} list="testimonial-services" value={form.service} onChange={(e) => set("service", e.target.value)} />
                  <datalist id="testimonial-services">
                    {SERVICES.map((s) => <option key={s} value={s} />)}
                  </datalist>
                </div>
              </div>

              <div>
                <label className={LABEL}>Quote *</label>
                <textarea className={`${INPUT} min-h-32`} value={form.quote} onChange={(e) => set("quote", e.target.value)} required />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL}>Rating</label>
                  <select className={INPUT} value={form.rating} onChange={(e) => set("rating", Number(e.target.value))}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Show on</label>
                  <select className={INPUT} value={form.locale} onChange={(e) => set("locale", e.target.value)}>
                    {Object.entries(LOCALE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Order</label>
                  <input type="number" min={0} className={INPUT} value={form.order} onChange={(e) => set("order", Number(e.target.value))} />
                </div>
              </div>

              <div>
                <label className={LABEL}>Review link (optional)</label>
                <input type="url" className={INPUT} value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} placeholder="https://www.linkedin.com/in/…" />
              </div>

              <div>
                <label className={LABEL}>Photo (optional)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onPhoto}
                    className="w-full cursor-pointer rounded-xl border border-dashed border-slate-200 bg-slate-50 p-1 text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-700"
                  />
                  {(form.avatarUrl || form.avatarBase64) && (
                    <button type="button" onClick={() => setForm({ ...form, avatarUrl: "", avatarBase64: undefined, avatarFileName: undefined })} className="shrink-0 text-xs font-semibold text-red-600 cursor-pointer">
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                Published (visible on the website)
              </label>

              <div className="flex gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setForm(null)} className={`${DASH_BTN.secondary} flex-1`}>Cancel</button>
                <button type="submit" disabled={isPending} className={`${DASH_BTN.primary} flex-1 disabled:opacity-50`}>
                  {isPending ? "Saving…" : "Save"}
                </button>
              </div>
            </form>

            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="mb-3 text-xs font-bold uppercase text-slate-400">Preview</p>
              <TestimonialCard item={preview} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
