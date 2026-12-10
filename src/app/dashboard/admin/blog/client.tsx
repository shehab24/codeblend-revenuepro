"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowTopRightOnSquareIcon, PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { DASH_BTN, DASH_CARD, TABLE } from "@/components/dashboard/ui";
import { deletePost, importStarterPosts, setPostPublished } from "./actions";

type Row = {
  id: string;
  slug: string;
  locale: string;
  title: string;
  tag: string | null;
  published: boolean;
  publishedAt: Date | null;
  updatedAt: Date;
};

const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export function BlogListClient({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  const toggle = (row: Row) =>
    run(async () => {
      const res = await setPostPublished(row.id, !row.published);
      setRows((list) => list.map((r) => (r.id === row.id ? { ...r, ...res } : r)));
    });

  const remove = (row: Row) => {
    if (!confirm(`Delete "${row.title}"? This can't be undone.`)) return;
    run(async () => {
      await deletePost(row.id);
      setRows((list) => list.filter((r) => r.id !== row.id));
    });
  };

  const importStarters = () =>
    run(async () => {
      const added = await importStarterPosts();
      setNotice(added ? `Imported ${added} article${added === 1 ? "" : "s"}. Reloading…` : "The starter articles are already imported.");
      if (added) window.location.reload();
    });

  return (
    <div className="space-y-4">
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</div>}

      {rows.length === 0 ? (
        <div className={`p-12 text-center ${DASH_CARD}`}>
          <h3 className="font-semibold text-slate-900">No posts yet</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Import the two articles that shipped with the site, or write a new one.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button onClick={importStarters} disabled={isPending} className={DASH_BTN.secondary}>
              {isPending ? "Importing…" : "Import starter articles"}
            </button>
            <Link href="/dashboard/admin/blog/new" className={DASH_BTN.primary}>New post</Link>
          </div>
        </div>
      ) : (
        <div className={`${DASH_CARD} ${TABLE.wrap}`}>
          <table className={TABLE.table}>
            <thead>
              <tr>
                <th className={TABLE.th}>Title</th>
                <th className={TABLE.th}>Language</th>
                <th className={TABLE.th}>Status</th>
                <th className={TABLE.th}>Date</th>
                <th className={TABLE.th}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className={TABLE.tr}>
                  <td className={TABLE.td}>
                    <Link href={`/dashboard/admin/blog/${row.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">
                      {row.title}
                    </Link>
                    <span className="block text-xs text-slate-400">/{row.locale}/blog/{row.slug}{row.tag ? ` · ${row.tag}` : ""}</span>
                  </td>
                  <td className={TABLE.td}>{row.locale === "bn" ? "Bangla" : "English"}</td>
                  <td className={TABLE.td}>
                    <button
                      onClick={() => toggle(row)}
                      disabled={isPending}
                      title={row.published ? "Click to unpublish" : "Click to publish"}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                        row.published ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {row.published ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className={`${TABLE.td} whitespace-nowrap`}>{row.publishedAt ? dateFmt.format(new Date(row.publishedAt)) : "—"}</td>
                  <td className={`${TABLE.td} text-right`}>
                    <div className="flex justify-end gap-1">
                      {row.published && (
                        <a href={`/${row.locale}/blog/${row.slug}`} target="_blank" rel="noopener" aria-label="View" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
                          <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                        </a>
                      )}
                      <Link href={`/dashboard/admin/blog/${row.id}`} aria-label="Edit" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
                        <PencilSquareIcon className="h-4 w-4" />
                      </Link>
                      <button onClick={() => remove(row)} disabled={isPending} aria-label="Delete" className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
