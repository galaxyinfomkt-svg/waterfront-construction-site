import type { ReactNode } from "react";

/** The opening sentence(s) of a hero text, up to ~170 characters, and what is left. Nothing is cut or rewritten. */
export function splitLead(text: string): [string, string] {
  const parts = text.split(/(?<=[a-z0-9%)\]][.!?]["\u201d\u2019]?)\s+(?=["\u201c]?[A-Z[])/);
  let short = parts[0];
  let i = 1;
  while (i < parts.length && (short.length + parts[i].length < 170 || short.length < 45)) short += ` ${parts[i++]}`;
  return [short, parts.slice(i).join(' ')];
}

/** Hero lead. Below lg the opening sits right under the H1 and the rest goes below the form (globals.css, [data-lead]);
 *  from lg it is one paragraph, exactly as before. `render` turns each half into nodes (links, phone number). */
export default function HeroLead({ text, className, render = (t) => t }: { text: string; className?: string; render?: (text: string) => ReactNode }) {
  const [short, rest] = splitLead(text);
  return (
    <p data-lead className={className}>
      <span>{render(short)}</span>
      {rest && <span>{" "}{render(rest)}</span>}
    </p>
  );
}
