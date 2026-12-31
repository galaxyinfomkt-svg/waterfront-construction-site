import { PhoneIcon, CheckIcon } from "./chrome-icons";
import { site } from "@/lib/site";
import { hasHic } from "@/lib/credentials";

/** Phones and tablets (owner, 30 Dec 2026): call button, estimate button (jumps to the form) and checks, right above the
 *  hero form on every page. Rendered by <EstimateForm />; hidden from lg, and on the light page heads (globals.css). */
export default function HeroActions() {
  return (
    <div data-hero-actions className="lg:hidden w-full max-w-[27rem] mx-auto text-white">
      <a href={site.phoneHref} className="btn btn-primary w-full min-h-14 text-lg"><PhoneIcon className="w-5 h-5" /><span className="tel">{site.phone}</span></a>
      <a href="#estimate" className="btn btn-on-dark mt-3 w-full min-h-14 border-2 border-white text-[1.0625rem]">Get your free estimate</a>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-base font-medium">
        {[hasHic ? `MA HIC #${site.hic}` : "", "Insured", "Free estimates"].filter(Boolean).map((c) => (
          <li key={c} className="inline-flex items-center gap-1.5"><CheckIcon className="w-4 h-4 text-hero-accent" />{c}</li>
        ))}
      </ul>
    </div>
  );
}

/** Phones: the words before " in " take the light brand blue. textContent is unchanged. */
export function heroAccent(text: string): [string, string] {
  const at = text.indexOf(" in ");
  return at < 3 || at > 44 ? ["", text] : [text.slice(0, at), text.slice(at)];
}
