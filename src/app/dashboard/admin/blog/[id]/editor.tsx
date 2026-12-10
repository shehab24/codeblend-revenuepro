"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, ArrowTopRightOnSquareIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { DASH_BTN, DASH_CARD } from "@/components/dashboard/ui";
import { Markdown, readMinutes } from "@/lib/markdown";
import { savePost, uploadBlogImage, type PostInput } from "../actions";

const LEAD_SERVICES = [
  "Free Consultation",
  "WordPress Speed Fix",
  "Website Care Plan",
  "Landing Page",
  "WordPress / Shopify Website",
  "AI Automation Workflow",
  "Next.js / Mobile App",
];

const INPUT =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none";
const LABEL = "mb-1.5 block text-xs font-bold uppercase text-slate-500";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function PostEditor({ id, initial }: { id: string | null; initial: PostInput }) {
  const router = useRouter();
  const [form, setForm] = useState<PostInput>(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.slug);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savedPath, setSavedPath] = useState<string | null>(initial.published ? `/${initial.locale}/blog/${initial.slug}` : null);
  const body = useRef<HTMLTextAreaElement>(null);

  const set = <K extends keyof PostInput>(key: K, value: PostInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onTitle = (title: string) =>
    setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));

  // Wrap the selection (or insert at the cursor) in the body textarea.
  const insert = (before: string, after = "", placeholder = "") => {
    const el = body.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const selected = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + selected + after + value.slice(e);
    set("content", next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  };

  const linePrefix = (prefix: string, placeholder: string) => {
    const el = body.current;
    if (!el) return;
    const atLineStart = el.selectionStart === 0 || el.value[el.selectionStart - 1] === "\n";
    insert(`${atLineStart ? "" : "\n\n"}${prefix}`, "", placeholder);
  };

  const upload = async (file: File | undefined, target: "cover" | "body") => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("Images must be smaller than 4 MB.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const url = await uploadBlogImage(await readFile(file), file.name);
      if (target === "cover") set("coverUrl", url);
      else insert(`\n\n![${file.name.replace(/\.[^.]+$/, "")}](${url})\n\n`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const save = (publish?: boolean) => {
    setError(null);
    setNotice(null);
    const input = publish === undefined ? form : { ...form, published: publish };
    startTransition(async () => {
      try {
        const res = await savePost(id, input);
        setForm(input);
        setSavedPath(res.published ? `/${res.locale}/blog/${res.slug}` : null);
        setNotice(res.published ? "Saved and live on the website." : "Draft saved.");
        if (!id) router.replace(`/dashboard/admin/blog/${res.id}`);
        else router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save.");
      }
    });
  };

  const tool = "rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard/admin/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
          <ArrowLeftIcon className="h-4 w-4" /> All posts
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {savedPath && (
            <a href={savedPath} target="_blank" rel="noopener" className={DASH_BTN.secondary}>
              View live <ArrowTopRightOnSquareIcon className="h-4 w-4" />
            </a>
          )}
          {form.published ? (
            <>
              <button onClick={() => save(false)} disabled={isPending || uploading} className={DASH_BTN.secondary}>Unpublish</button>
              <button onClick={() => save()} disabled={isPending || uploading} className={`${DASH_BTN.primary} disabled:opacity-50`}>
                {isPending ? "Saving…" : "Update"}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => save()} disabled={isPending || uploading} className={DASH_BTN.secondary}>
                {isPending ? "Saving…" : "Save draft"}
              </button>
              <button onClick={() => save(true)} disabled={isPending || uploading} className={`${DASH_BTN.accent} disabled:opacity-50`}>Publish</button>
            </>
          )}
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</div>}

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className={`space-y-4 p-5 ${DASH_CARD}`}>
          <div>
            <label className={LABEL}>Title</label>
            <input className={`${INPUT} text-base font-semibold`} value={form.title} onChange={(e) => onTitle(e.target.value)} placeholder="How to make your WooCommerce store load in under 2 seconds" />
          </div>
          <div>
            <label className={LABEL}>Short description</label>
            <textarea
              className={`${INPUT} min-h-20`}
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              maxLength={300}
              placeholder="One or two sentences. Shown on the blog cards and in Google results."
            />
            <p className="mt-1 text-right text-[11px] text-slate-400">{form.excerpt.length}/300 · aim for 120–160</p>
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                {(["write", "preview"] as const).map((t) => (
                  <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 capitalize cursor-pointer ${tab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>
                    {t}
                  </button>
                ))}
              </div>
              {tab === "write" && (
                <div className="flex flex-wrap items-center gap-0.5">
                  <button type="button" className={tool} onClick={() => linePrefix("## ", "Section heading")}>H2</button>
                  <button type="button" className={tool} onClick={() => linePrefix("### ", "Subheading")}>H3</button>
                  <button type="button" className={`${tool} font-bold`} onClick={() => insert("**", "**", "bold text")}>B</button>
                  <button type="button" className={`${tool} italic`} onClick={() => insert("*", "*", "italic text")}>I</button>
                  <button type="button" className={tool} onClick={() => insert("[", "](https://)", "link text")}>Link</button>
                  <button type="button" className={tool} onClick={() => linePrefix("- ", "List item")}>• List</button>
                  <button type="button" className={tool} onClick={() => linePrefix("1. ", "Step")}>1. List</button>
                  <button type="button" className={tool} onClick={() => linePrefix("> **Tip:** ", "Helpful tip")}>Tip</button>
                  <label className={`${tool} inline-flex items-center gap-1`}>
                    <PhotoIcon className="h-4 w-4" /> {uploading ? "Uploading…" : "Image"}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => { upload(e.target.files?.[0], "body"); e.target.value = ""; }} />
                  </label>
                </div>
              )}
            </div>
            {tab === "write" ? (
              <textarea
                ref={body}
                value={form.content}
                onChange={(e) => set("content", e.target.value)}
                className={`${INPUT} min-h-[520px] font-mono text-[13px] leading-6`}
                placeholder={"Write in Markdown.\n\n## A section heading\n\nA paragraph. **Bold**, *italic*, [a link](https://codeblend.co).\n\n- A bullet point\n- Another one\n\n> **Tip:** A highlighted tip."}
              />
            ) : (
              <div className="min-h-[520px] rounded-xl border border-slate-200 bg-white px-6 pb-8">
                {form.content.trim() ? <Markdown source={form.content} /> : <p className="pt-6 text-sm text-slate-400">Nothing to preview yet.</p>}
              </div>
            )}
            <p className="mt-1 text-[11px] text-slate-400">{readMinutes(form.content)} min read · Markdown: ## heading, **bold**, *italic*, [link](url), - list, &gt; tip</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className={`space-y-4 p-5 ${DASH_CARD}`}>
            <div>
              <label className={LABEL}>Language</label>
              <select className={INPUT} value={form.locale} onChange={(e) => set("locale", e.target.value)}>
                <option value="en">English</option>
                <option value="bn">Bangla</option>
              </select>
            </div>
            <div>
              <label className={LABEL}>URL slug</label>
              <input
                className={INPUT}
                value={form.slug}
                onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }}
                placeholder="wordpress-speed-tips"
              />
              <p className="mt-1 break-all text-[11px] text-slate-400">codeblend.co/{form.locale}/blog/{form.slug || "…"}</p>
              {form.locale === "bn" && !form.slug && <p className="mt-1 text-[11px] text-amber-600">Bangla titles can&apos;t be auto-converted — type an English slug.</p>}
            </div>
            <div>
              <label className={LABEL}>Tag</label>
              <input className={INPUT} value={form.tag} onChange={(e) => set("tag", e.target.value)} placeholder="WordPress speed" />
            </div>
            <div>
              <label className={LABEL}>Call-to-action service</label>
              <select className={INPUT} value={form.leadService} onChange={(e) => set("leadService", e.target.value)}>
                {LEAD_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <p className="mt-1 text-[11px] text-slate-400">Booking leads from this article are tagged with this service.</p>
            </div>
            <div>
              <label className={LABEL}>Publish date</label>
              <input type="date" className={INPUT} value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
              <p className="mt-1 text-[11px] text-slate-400">Leave empty to use the day you publish.</p>
            </div>
          </div>

          <div className={`space-y-3 p-5 ${DASH_CARD}`}>
            <label className={LABEL}>Cover image</label>
            {form.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.coverUrl} alt="" className="aspect-[16/9] w-full rounded-xl object-cover ring-1 ring-slate-200" />
            ) : (
              <div className="flex aspect-[16/9] items-center justify-center rounded-xl bg-slate-50 text-slate-300 ring-1 ring-slate-200">
                <PhotoIcon className="h-8 w-8" />
              </div>
            )}
            <div className="flex gap-2">
              <label className={`${DASH_BTN.secondary} flex-1 !py-2 text-xs`}>
                {uploading ? "Uploading…" : form.coverUrl ? "Replace" : "Upload"}
                <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => { upload(e.target.files?.[0], "cover"); e.target.value = ""; }} />
              </label>
              {form.coverUrl && (
                <button onClick={() => set("coverUrl", "")} className={`${DASH_BTN.secondary} !py-2 text-xs`}>Remove</button>
              )}
            </div>
            <p className="text-[11px] text-slate-400">1200×675 works best. Also used as the link preview image when shared.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
