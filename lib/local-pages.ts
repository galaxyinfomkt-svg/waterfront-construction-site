// Authored local text (setor de conteúdo, Dec 2026). One JSON file per page in data/local/, checked by
// scripts/conteudo/trava.py (fact lock) and scripts/conteudo/semelhanca.py (similarity gate), compiled by
// scripts/conteudo/gera_local.py into lib/local-pages.generated.ts. A page with an entry renders the authored
// layout (components/LocalServiceBody.tsx, LocalHubBody.tsx); a page without one renders exactly as before.
import { LOCAL_PAGES, HUB_PAGES } from "./local-pages.generated";
import type { SpecialtySlug } from "./services";

export type LocalSection = { heading: string; paragraphs: string[] };
export type LocalJob = { projectId: string; heading: string; text: string };
export type LocalPage = {
  meta: string; // meta description (<= 155 characters)
  answer: string; // the hero summary: answers the search on its own
  sections: LocalSection[];
  job: LocalJob | null; // one documented case study, described truthfully for this page
  faqs: { q: string; a: string }[]; // visible text only (no FAQPage markup, as on the rest of the site)
  sources: string;
};

/** Date the authored local pages last changed substantively (visible "Updated" + WebPage dateModified). */
export const LOCAL_PAGES_UPDATED = "2026-12-10T12:00:00-05:00";
export const LOCAL_PAGES_UPDATED_LABEL = "December 10, 2026";
/** The six site testimonials are not quoted on authored pages until the owner confirms each is a real review
 *  that can be linked (audit 2026-12-10, section 1.3). semelhanca.py mirrors this switch. */
export const SHOW_TESTIMONIALS = false;

export const localPage = (service: string, town: string): LocalPage | undefined => LOCAL_PAGES[`${service}/${town}`];

/** Specialty hubs (lib/services.ts) x towns: a page exists ONLY where data/local/<specialty>/<town>.json does. Without the
 *  file there is no route (404), no sitemap entry, and every link goes to the hub. Northborough is the hub itself. */
export const SPECIALTY_PAGES_UPDATED = { iso: "2026-12-31T12:00:00-05:00", label: "December 31, 2026" };
export const hasSpecialtyPage = (slug: SpecialtySlug, town: string) => town !== "northborough" && Boolean(localPage(slug, town));
export const specialtyHref = (slug: SpecialtySlug, town: string) => (hasSpecialtyPage(slug, town) ? `/services/${slug}/${town}` : `/services/${slug}`);

export const hubPage = (town: string): LocalPage | undefined => HUB_PAGES[town];
