import Link from "next/link";

/** Authored local text with internal links written as [text](/path) (scripts/conteudo/trava.py only lets
 *  site-internal paths through). Everything else renders as plain text. */
export default function LocalText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<Link key={m.index} prefetch={false} href={m[2]} className="link">{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** The same text without link markup (meta tags, schema). */
export const plainLocalText = (text: string) => text.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, "$1");
