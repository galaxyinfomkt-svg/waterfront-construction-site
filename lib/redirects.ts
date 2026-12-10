// All permanent (308) redirects, imported by next.config.ts. Keep every old URL that was ever
// public pointing at its current home in ONE hop (no chains) — including its trailing-slash twin,
// because next.config.ts sets skipTrailingSlashRedirect and this file removes slashes itself.
import fs from "node:fs";
import path from "node:path";
import { allCities, citySlug } from "./site";

type Rule = { source: string; destination: string; permanent: true };
const r = (source: string, destination: string): Rule => ({ source, destination, permanent: true });

// Combined service slugs split into ten services (owner decision Oct 2026).
// kitchen-bathroom-remodeling and home-additions-remodeling were redirect TARGETS for 3.5 months
// (kitchen-remodeling, bathroom-remodeling, home-additions, home-remodeling → them). Browsers may have cached
// those 308s, so these two must never point back at any of the four: they go to the services index / city hub.
// The four former sources are live service pages again and must never become redirect sources (that would hide
// them and loop with the cached 308s).
const split: [string, string, string][] = [ // [old slug, hub destination, town destination prefix]
  ["windows-and-doors", "/services/window-replacement", "/services/window-replacement"],
  ["painting", "/services/exterior-painting", "/services/exterior-painting"],
  ["kitchen-bathroom-remodeling", "/services", "/service-areas"],
  ["home-additions-remodeling", "/services", "/service-areas"],
];
const removed = ["trim-and-carpentry", "repairs"];

// Case studies renamed to town level (no client street addresses) — owner decision Oct 2026.
// [old slug, new slug, old media prefix, new media prefix]
const projectRenames: [string, string, string | null, string | null][] = [
  ["home-addition-52-crest-road-lynnfield-ma", "home-addition-framing-lynnfield-ma", "home-addition-52-crest-road-lynnfield-ma", "home-addition-lynnfield-ma"],
  // Old production redirected /projects/home-addition-lynnfield-ma → …52-crest-road… for 3 months; browsers may
  // have cached that 308, so the case study lives at a slug that was never a redirect source (no loop).
  ["home-addition-lynnfield-ma", "home-addition-framing-lynnfield-ma", null, null],
  ["home-addition-highland-ave-lynnfield-ma", "home-addition-exterior-lynnfield-ma", "home-addition-highland-ave-lynnfield-ma", "home-addition-exterior-lynnfield-ma"],
  ["home-addition-129-falcon-st-needham-ma", "home-addition-needham-ma", null, null],
  ["bathroom-remodel-dedham-ma", "bathroom-remodels", "bathroom-remodel-dedham-ma", "bathroom-remodels"],
];

// Pages of the previous site (before the Oct 2026 relaunch) that Google still shows and that returned 404
// (audit 10 Dec 2026, seo-tecnico A1 + serp 1.1). Each goes to the closest live page — never the home page or
// /blog (a soft 404). Numeric-suffix twins (-148, -370…, junk from external links) are listed one by one and point
// straight at the final page, so every one is a single hop. ice-dams-massachusetts has no equivalent: stays 404.
const removedPosts: [string, string][] = [
  ["james-hardie-vs-lp-smartside-vs-vinyl-siding", "/blog/vinyl-vs-fiber-cement-siding"],
  ["second-story-addition-cost-massachusetts", "/blog/home-addition-cost-massachusetts"],
  ["sunroom-cost-massachusetts", "/blog/home-addition-cost-massachusetts"],
  ["garage-conversion-cost-massachusetts", "/blog/home-addition-cost-massachusetts"],
  ["attic-conversion-cost-massachusetts", "/blog/home-addition-cost-massachusetts"],
  ["adu-in-law-suite-massachusetts", "/blog/home-addition-cost-massachusetts"],
  ["adu-in-law-suite-massachusetts-370", "/blog/home-addition-cost-massachusetts"],
  ["trex-vs-azek-vs-timbertech-decking", "/blog/deck-cost-massachusetts"],
  ["planning-a-new-deck-massachusetts", "/blog/deck-cost-massachusetts"],
  ["composite-vs-wood-decking", "/blog/deck-cost-massachusetts"],
  ["deck-repair-or-replace-massachusetts", "/blog/deck-cost-massachusetts"],
  ["house-painting-cost-massachusetts", "/services/exterior-painting"],
  ["house-painting-cost-massachusetts-91", "/services/exterior-painting"],
  ["house-painting-that-lasts", "/services/exterior-painting"],
  ["painting-kitchen-cabinets-vs-replacing", "/services/interior-painting"],
  ["exterior-door-replacement-cost-massachusetts", "/services/door-installation"],
  ["best-windows-for-massachusetts-winters", "/blog/window-replacement-cost-massachusetts"],
  ["massachusetts-home-improvement-contractor-law", "/blog/how-to-choose-a-contractor-in-massachusetts"],
  ["massachusetts-home-improvement-contractor-law-148", "/blog/how-to-choose-a-contractor-in-massachusetts"],
  ["small-bathroom-remodel-cost-massachusetts", "/blog/bathroom-remodel-cost-massachusetts"],
  ["how-to-plan-a-kitchen-layout", "/blog/kitchen-remodel-cost-massachusetts"],
  ["how-to-plan-a-kitchen-layout-74", "/blog/kitchen-remodel-cost-massachusetts"],
  ["quartz-vs-granite-countertops", "/blog/kitchen-remodel-cost-massachusetts"],
  ["whole-house-renovation-massachusetts", "/services/home-remodeling"],
  ["finishing-a-basement-massachusetts", "/services/home-remodeling"],
  ["cost-to-remove-a-load-bearing-wall-massachusetts", "/services/home-remodeling"],
  ["how-long-does-a-remodel-take-massachusetts", "/services/home-remodeling"],
  ["how-long-does-a-remodel-take-massachusetts-233", "/services/home-remodeling"],
  ["how-long-does-a-remodel-take-massachusetts-277", "/services/home-remodeling"],
  ["why-remodel-budgets-go-over-change-orders", "/services/home-remodeling"],
  ["why-remodel-budgets-go-over-change-orders-169", "/services/home-remodeling"],
  ["why-remodel-budgets-go-over-change-orders-213", "/services/home-remodeling"],
  ["why-remodel-budgets-go-over-change-orders-247", "/services/home-remodeling"],
  ["best-time-of-year-to-remodel-new-england", "/services/home-remodeling"],
  // numeric twins of posts that still exist
  ["5-remodels-that-add-the-most-home-value-206", "/blog/5-remodels-that-add-the-most-home-value"],
  ["do-you-need-a-permit-to-remodel-massachusetts-178", "/blog/do-you-need-a-permit-to-remodel-massachusetts"],
  ["do-you-need-a-permit-to-remodel-massachusetts-189", "/blog/do-you-need-a-permit-to-remodel-massachusetts"],
  ["do-you-need-a-permit-to-remodel-massachusetts-320", "/blog/do-you-need-a-permit-to-remodel-massachusetts"],
  ["how-to-choose-a-contractor-in-massachusetts-310", "/blog/how-to-choose-a-contractor-in-massachusetts"],
];
// Other 404s of the previous site: case studies and numeric twins of service slugs.
const removedOther: [string, string][] = [
  ["/projects/composite-pool-deck-salem-nh", "/projects/pool-deck-salem-nh"], // same job, renamed
  ["/projects/cedar-shingle-siding-lynnfield-ma", "/services/siding"], // not confirmed as the same job as any live case study
  ["/projects/interior-painting-galaxy-marlborough-ma", "/services/interior-painting"],
  ["/services/home-additions-remodeling-89", "/services"],
  ["/services/kitchen-remodeling-197", "/services/kitchen-remodeling"],
  ["/services/windows-and-doors-147", "/services/window-replacement"],
  ["/services/general-contractor-188", "/service-areas"],
];

export function redirectRules(): Rule[] {
  const rules: Rule[] = [];
  for (const [from, hub, town] of split) {
    rules.push(r(`/services/${from}`, hub));
    rules.push(r(`/services/${from}/:city`, `${town}/:city`));
  }
  for (const from of removed) {
    rules.push(r(`/services/${from}`, "/services"));
    rules.push(r(`/services/${from}/:city`, "/services"));
  }
  // Financing page removed — owner does not offer financing.
  rules.push(r("/financing", "/contact"));
  // There is no /projects index page; the case studies live on /gallery.
  rules.push(r("/projects", "/gallery"));
  for (const [oldSlug, newSlug, oldMedia, newMedia] of projectRenames) {
    rules.push(r(`/projects/${oldSlug}`, `/projects/${newSlug}`));
    if (oldMedia && newMedia) {
      // Only files that still exist under the new name; a deleted photo returns a plain 404 in one hop.
      for (const [dir, ext] of [["images/projects", ".webp"], ["videos", ".mp4"]] as const) {
        const abs = path.join(process.cwd(), "public", dir);
        const files = fs.existsSync(abs) ? fs.readdirSync(abs) : [];
        for (const f of files) {
          if (!f.startsWith(`${newMedia}-`) || !f.endsWith(ext)) continue;
          const n = f.slice(newMedia.length + 1, -ext.length);
          if (!/^\d{2}$/.test(n)) continue; // e.g. "-03"; skips other prefixes that share the start
          rules.push(r(`/${dir}/${oldMedia}-${n}${ext}`, `/${dir}/${f}`));
        }
      }
    }
  }
  for (const [from, to] of removedPosts) rules.push(r(`/blog/${from}`, to));
  for (const [from, to] of removedOther) rules.push(r(from, to));
  // The previous site had /services/general-contractor/<town>; each town now has its hub (H1 "General Contractor in
  // <Town>"). One literal rule per served town, so an unknown town stays a plain 404 instead of a redirect to one.
  rules.push(r("/services/general-contractor", "/service-areas"));
  for (const c of allCities) rules.push(r(`/services/general-contractor/${citySlug(c)}`, `/service-areas/${citySlug(c)}`));
  // Trailing-slash twins of every legacy URL go straight to the final page, then a generic rule
  // strips the slash from everything else (replaces Next's built-in redirect, which would add a hop).
  for (const rule of [...rules]) if (!/\.[a-z0-9]+$/.test(rule.source)) rules.push(r(`${rule.source}/`, rule.destination));
  rules.push(r("/:path+/", "/:path+"));
  return rules;
}
