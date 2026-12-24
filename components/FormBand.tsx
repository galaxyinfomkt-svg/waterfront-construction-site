import { useId } from "react";
import LeadForm from "./LeadForm";
import NearMount from "./NearMount";
import { CheckIcon } from "./chrome-icons";

/** Mid-page estimate band: a short pitch (centered text) on the left, the bare GHL form (second, lazy instance) on the right.
 *  NOT the page's estimate target (no id="estimate", no data-estimate-form): "Free estimate" links always go
 *  to the hero <EstimateForm />. tone picks the band surface; alternate it with the neighbouring sections.
 *  doc: the reference rhythm (section-doc, text-h2-doc) for article-like pages (blog posts, towns, FAQ, policies), so
 *  the band's heading never outranks the page's own H2s. data-form-band marks it as repeated template chrome
 *  (scripts/check-town-pages.mjs leaves it out of the town-page similarity measure, like header and footer).
 *  Fase 2 (23/12/2026): the pitch is one line; "500+ projects" and the second call button came out, so the band adds
 *  as little shared text as possible to every page. The "Insured" seal stays on every band (owner, 23/12 15h58). */
export default function FormBand({ tone = "stone", heading = "Tell us about your project", doc = false }: {
  tone?: "stone" | "paper"; heading?: string; doc?: boolean; short?: boolean; // short: kept for old callers; since 24/12 every band is heading + seal only (the phone is in the hero, header and CTA rows)
}) {
  const h = `form-band-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}-h`;
  return (
    <section data-form-band aria-labelledby={h} className={`${doc ? "section-doc" : "section"} ${tone === "stone" ? "bg-stone" : "bg-paper"}`}>
      <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10 items-start">
        <div className="lg:col-span-5 text-center">
          <p className="eyebrow">Free estimate</p>
          <h2 id={h} className={`mt-4 mx-auto max-w-[18em] ${doc ? "text-h2-doc" : "text-h2"} text-navy text-balance`}>{heading}</h2>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[15px] text-ink"><CheckIcon className="w-4 h-4 text-navy" />Insured</p>
        </div>
        <div className="lg:col-span-7 min-w-0">
          <NearMount><LeadForm instance={2} /></NearMount>
        </div>
      </div>
    </section>
  );
}
