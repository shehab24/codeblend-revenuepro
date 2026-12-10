import { Fragment, type ReactNode } from "react";

// A small Markdown renderer for blog posts. It builds React elements directly
// (no raw HTML), so post content can't inject scripts. Supported:
//   ## Heading / ### Subheading
//   paragraphs (blank line between)
//   - bullet and 1. numbered lists
//   > Tip / callout (blockquote)
//   ![alt](https://image.url)
//   **bold**, *italic*, `code`, [link](https://url)

const SAFE_URL = /^(https?:\/\/|\/|mailto:|#)/i;

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[2] !== undefined) out.push(<strong key={key} className="font-semibold text-slate-950">{m[2]}</strong>);
    else if (m[3] !== undefined) out.push(<em key={key}>{m[3]}</em>);
    else if (m[4] !== undefined) out.push(<code key={key} className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.9em] text-slate-800">{m[4]}</code>);
    else if (m[5] !== undefined) {
      const href = m[6];
      if (SAFE_URL.test(href)) {
        const external = /^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?codeblend\.co/i.test(href);
        out.push(
          <a key={key} href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-4 hover:decoration-emerald-700">
            {m[5]}
          </a>,
        );
      } else out.push(m[5]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "img"; alt: string; src: string };

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) { flush(); continue; }
    let m;
    if ((m = line.match(/^###\s+(.*)/))) { flush(); blocks.push({ type: "h3", text: m[1] }); continue; }
    if ((m = line.match(/^##?\s+(.*)/))) { flush(); blocks.push({ type: "h2", text: m[1] }); continue; }
    if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) { flush(); blocks.push({ type: "img", alt: m[1], src: m[2] }); continue; }
    if (line.startsWith(">")) {
      flush();
      const parts = [line.replace(/^>\s?/, "")];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith(">")) parts.push(lines[++i].trim().replace(/^>\s?/, ""));
      blocks.push({ type: "quote", text: parts.join(" ") });
      continue;
    }
    const bullet = /^[-*]\s+(.*)/;
    const numbered = /^\d+[.)]\s+(.*)/;
    if (bullet.test(line) || numbered.test(line)) {
      flush();
      const re = bullet.test(line) ? bullet : numbered;
      const items = [line.match(re)![1]];
      while (i + 1 < lines.length && re.test(lines[i + 1].trim())) items.push(lines[++i].trim().match(re)![1]);
      blocks.push({ type: re === bullet ? "ul" : "ol", items });
      continue;
    }
    para.push(line);
  }
  flush();
  return blocks;
}

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parseMarkdown(source).map((b, i) => {
        const k = String(i);
        switch (b.type) {
          case "h2":
            return <h2 key={k} className="mt-12 text-2xl font-semibold tracking-tight text-slate-950">{inline(b.text, k)}</h2>;
          case "h3":
            return <h3 key={k} className="mt-8 text-xl font-semibold tracking-tight text-slate-950">{inline(b.text, k)}</h3>;
          case "p":
            return <p key={k} className="mt-5 text-[17px] leading-8 text-slate-700">{inline(b.text, k)}</p>;
          case "quote":
            return (
              <p key={k} className="mt-6 rounded-2xl bg-emerald-50 p-5 text-[15px] leading-7 text-emerald-900 ring-1 ring-emerald-100">
                {inline(b.text, k)}
              </p>
            );
          case "img":
            return SAFE_URL.test(b.src) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={k} src={b.src} alt={b.alt} loading="lazy" className="mt-8 w-full rounded-2xl ring-1 ring-slate-200" />
            ) : <Fragment key={k} />;
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List key={k} className={`mt-5 space-y-2 pl-6 text-[17px] leading-8 text-slate-700 marker:text-emerald-500 ${b.type === "ul" ? "list-disc" : "list-decimal"}`}>
                {b.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}
              </List>
            );
          }
        }
      })}
    </>
  );
}

export function readMinutes(source: string): number {
  const words = source.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
