// lib/posts.ts — blog content (audit 04-blog.md §3–§4, 09-aeo-geo.md AEO-H3/H5).
//
// Truth rules for this file:
// - Every number is either from the Remodeling 2025 Cost vs. Value report (New England division, cited on the
//   page with its credit line) or derived arithmetically from it. No company price ranges are published until
//   the owner supplies real bands from invoices (with counts).
// - Massachusetts legal and permit statements use the cautious wording of study/04 §8–§9; sources link only to
//   URLs that appear in the audit/study notes.
// - Photos are real Waterfront Construction project photos; captions describe only what is visible.
// - Dates: `published` = first git commit that added the post (GitHub history of lib/posts.ts);
//   `modified` = last SUBSTANTIVE edit. Never re-date a post to look fresh.
import { site, type City } from "./site";
import type { HubSlug } from "./services";
import { licensingAnswer, hasCsl } from "./credentials";

export type PostCategory = "Cost guides" | "Planning, permits & hiring" | "Exteriors: siding & windows";
export const CATEGORIES: { name: PostCategory; id: string; intro: string }[] = [
  { name: "Cost guides", id: "cost-guides", intro: "What remodeling projects cost in New England, what moves the price in Massachusetts, and what pays back at resale." },
  { name: "Planning, permits & hiring", id: "planning", intro: "Massachusetts permit rules and a pre-hire checklist built on the state's contractor and contract laws." },
  { name: "Exteriors: siding & windows", id: "exteriors", intro: "When to repair or replace siding and windows, and how the main siding materials compare." },
];

export type Faq = { q: string; a: string };
export type Source = { label: string; url: string };
export type Table = { caption: string; head: string[]; rows: string[][]; note?: string };
export type Figure = {
  src: string;
  alt: string;
  caption: string;
  href?: string; // the project page the photo belongs to
  hrefLabel?: string;
  place?: City; // town where the photo was taken (omit when unknown)
  aspect?: string; // CSS aspect-ratio used to crop a baked-in banner off the bottom of the photo
};
export type Step = { t: string; d: string };
// Text in p / ul / ol / table cells / callouts may contain inline links: [label](/path) or [label](https://…).
export type Block =
  | { p: string }
  | { ul: string[]; marker?: "check" | "warn" }
  | { ol: Step[] }
  | { table: Table }
  | { figure: Figure }
  | { callout: string }
  | { testimonial: string }; // a name from lib/site.ts `testimonials` (real, shared with permission) — rendered verbatim
export type Section = { id: string; h: string; blocks: Block[] };

export type Post = {
  slug: string;
  title: string; // H1 (visible), also used by llms.txt and the service hubs
  seoTitle: string; // <title> WITHOUT the brand (root template appends " | Waterfront Construction"); ≤ ~60 chars
  description: string; // unique meta description, 120–160 chars, with a sourced fact
  excerpt: string; // card text on /blog and the hubs
  answer: string; // 40–60-word direct answer, rendered first
  category: PostCategory;
  published: string; // ISO 8601 with offset — first commit that added the post
  modified: string; // ISO 8601 with offset — last substantive edit
  image: string; // real project photo: in-article figure, BlogPosting image, sitemap image
  photo: Omit<Figure, "src">;
  related: { services: HubSlug[]; projects: string[]; posts: string[] };
  sections: Section[];
  faqs: Faq[];
  sources: Source[];
  tags: string[];
  bandHeading?: string; // heading of the mid-article estimate band, in this guide's own words (default "Tell us about your project")
};

// ---------- dates (git: GitHub commit history of lib/posts.ts; converted to America/New_York) ----------
const FIRST_COMMIT = "2026-06-04T15:31:54-04:00"; // 4c5dd0b "Waterfront Construction marketing site" (5-remodels, signs-siding, contractor)
const KITCHEN_COMMIT = "2026-06-25T14:47:56-04:00"; // da28d22 "… kitchen cost blog post"
const SIX_POSTS_COMMIT = "2026-06-29T21:53:31-04:00"; // 6ff97c3 "Add 6 new SEO/AEO blog posts …"
const POSITIONING = "2026-10-08T16:20:00-04:00"; // publisher line: "an owner-led general contractor" (checklist post)
const REWRITE = "2026-10-05T09:41:19-04:00"; // full fact-checked rewrite (audit 04 §3) — also the first publication of the 2 new cost guides

// ---------- sources (URLs taken from the audit/study notes only) ----------
const S = {
  cvv: { label: "Remodeling 2025 Cost vs. Value Report: New England (JLC / Zonda Media)", url: "https://www.jlconline.com/cost-vs-value/2025/new-england/" },
  cvvData: { label: "Cost vs. Value report data, free download (costvsvalue.com)", url: "https://www.costvsvalue.com" },
  c142a2: { label: "M.G.L. c.142A §2: requirements for home improvement contracts", url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter142A/Section2" },
  c142a17: { label: "M.G.L. c.142A §17: prohibited acts, including advertising without a registration number", url: "https://law.justia.com/codes/massachusetts/2017/part-i/title-xx/chapter-142a/section-17/" },
  cmr18: { label: "Mass.gov: 201 CMR 18.00, Home Improvement Contractor registration and enforcement", url: "https://www.mass.gov/regulations/201-CMR-1800-registration-and-enforcement-of-home-improvement-contractor-program" },
  cmr1802: { label: "201 CMR 18.02: definitions, including what counts as an advertisement (Cornell LII)", url: "https://www.law.cornell.edu/regulations/massachusetts/201-CMR-18-02" },
  contract: { label: "Mass.gov: Home improvement contract requirements, details and sample language", url: "https://www.mass.gov/info-details/home-improvement-contract-requirements-details-and-sample-language" },
  hic: { label: "Mass.gov: Home Improvement Contractor program resources", url: "https://www.mass.gov/info-details/hic-contractor-resources" },
  lead: { label: "Mass.gov: Lead-safe renovation for contractors (454 CMR 22.00)", url: "https://www.mass.gov/info-details/lead-safe-renovation-for-contractors" },
  nh: { label: "SimplyWise: New Hampshire contractor license requirements", url: "https://www.simplywise.com/blog/new-hampshire-contractor-license/" },
} satisfies Record<string, Source>;

// ---------- Remodeling 2025 Cost vs. Value, New England division ----------
// Figures: ONLY the 8 approved projects in study/03-aeo-geo.md §10A (lines ~398-407). The report's other projects
// (major kitchen remodels, upscale bathroom remodels, bathroom and suite additions) are described qualitatively and
// sent to the full report: their numbers were never checked on jlconline (verification V3.1). Add one here only
// after it has been checked on the jlconline 2025 New England page and added to the study notes.
// verify against jlconline before next update — figures, scope wording and the credit line (swap in the 2026 edition when it is out).
export const CVV_CREDIT = "© 2025 Zonda Media, a Delaware corporation. Complete data from the Remodeling 2025 Cost vs. Value Report can be downloaded free at www.costvsvalue.com.";
const CVV_NOTE = `New England average, 2025. ${CVV_CREDIT} These are regional averages for standard projects, not quotes: your price depends on your house, your choices and the conditions found once work starts.`;
const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const CVV = {
  minorKitchen: { job: 28936, rec: "134.3%" },
  bathMid: { job: 27559, rec: "90.5%" },
  fiberCement: { job: 20678, rec: "144.9%" },
  vinylSiding: { job: 17590, rec: "92.7%" },
  vinylWindows: { job: 21922, rec: "71.2%" },
  woodWindows: { job: 27226, rec: "69.7%" },
  compositeDeck: { job: 25817, rec: "95.8%" },
  woodDeck: { job: 20603, rec: "79.1%" },
} as const;
const $ = (k: keyof typeof CVV) => money(CVV[k].job);
const pct = (k: keyof typeof CVV) => CVV[k].rec;
// Derived figures (simple arithmetic on the benchmark; always labelled "about" or "roughly" on the page).
const perEach = (k: keyof typeof CVV, units: number, round = 1) => money(Math.round(CVV[k].job / units / round) * round);
const perSqFt = (k: keyof typeof CVV, sqft: number) => `$${(CVV[k].job / sqft).toFixed(2)}`;
const diff = (a: keyof typeof CVV, b: keyof typeof CVV, round = 1) => money(Math.round((CVV[a].job - CVV[b].job) / round) * round);

// ---------- photos (real project photos; captions describe only what is visible) ----------
const PR = "/images/projects";
const MANSFIELD: City = { n: "Mansfield" };
const NEEDHAM: City = { n: "Needham" };
const LYNNFIELD: City = { n: "Lynnfield" };
const SALEM_NH: City = { n: "Salem", s: "NH" };

// The full lead-safe rule set is published ONCE in the blog (signs-its-time-to-replace-your-siding#lead) and site-wide
// on /faq#pre-1978-homes. Other posts give one sentence specific to their work plus a link (verification V3.10).
const LEAD_RULE = "In homes built before 1978, paid renovation that disturbs more than 6 square feet of painted surface per room inside, or more than 20 square feet outside, and any window replacement, must follow lead-safe work rules. In Massachusetts the company doing the work needs a Lead-Safe Renovation Contractor license from the Department of Labor Standards, with a certified renovator directing the job. That license is separate from Home Improvement Contractor registration and the Construction Supervisor License.";
const LEAD_LINK = "[lead-safe rules for pre-1978 homes](/faq#pre-1978-homes)";
/** "the full report" pointer for Cost vs. Value projects whose figures are not repeated here (V3.1). */
const FULL_REPORT = "the full New England data is free at [costvsvalue.com](https://www.costvsvalue.com)";
const CONTRACT_RULE = "Massachusetts requires a written contract for home improvement work over $1,000 on an owner-occupied home. The deposit can't be more than one-third of the total price, or the cost of special-order materials if that is greater.";
const OWNER_LINE = `${site.owner} has ${site.experience}+ years of hands-on construction experience and founded ${site.name} in ${site.founded}.`;

export const posts: Post[] = [
  // =====================================================================================================
  {
    slug: "kitchen-remodel-cost-massachusetts",
    title: "How Much Does a Kitchen Remodel Cost in Massachusetts?",
    seoTitle: "Kitchen Remodel Cost in Massachusetts (2026 Guide)",
    description: "A midrange minor kitchen remodel averaged $28,936 in New England and recouped 134.3% (Cost vs. Value 2025). What drives kitchen prices in Massachusetts.",
    excerpt: "A New England cost benchmark for a minor kitchen remodel, how a major remodel differs, what moves the price in Massachusetts, permits, timing and a kitchen we remodeled in Mansfield.",
    answer: `For a midrange minor kitchen remodel, one that keeps the layout and the cabinet boxes, the 2025 Cost vs. Value report from Remodeling magazine gives a New England average of ${$("minorKitchen")}. Replace the cabinets or move the sink, range or walls and the job becomes a major remodel, which costs more. In Massachusetts houses, cabinetry, trade work and what turns up inside old walls swing the price hardest.`,
    category: "Cost guides",
    published: KITCHEN_COMMIT,
    modified: "2026-12-24T20:00:00-05:00",
    image: `${PR}/kitchen-remodel-mansfield-ma-01.webp`,
    photo: {
      alt: "Remodeled kitchen in Mansfield, MA with white shaker-style cabinets, a stainless refrigerator, a dark stone-look island and three glass pendant lights",
      caption: "Shaker cabinets, a stone-look island and glass pendants in a kitchen we remodeled in Mansfield, MA.",
      href: "/projects/kitchen-remodel-mansfield-ma",
      hrefLabel: "Mansfield kitchen: more photos",
      place: MANSFIELD,
    },
    related: {
      services: ["kitchen-remodeling"],
      projects: ["kitchen-remodel-mansfield-ma", "bathroom-remodels"],
      posts: ["bathroom-remodel-cost-massachusetts", "5-remodels-that-add-the-most-home-value", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    },
    bandHeading: "Price your kitchen line by line",
    sections: [
      {
        id: "benchmark", h: "What a minor kitchen remodel averaged in New England", blocks: [
          { table: {
            caption: "Midrange minor kitchen remodel, New England (Cost vs. Value 2025)",
            head: ["Project", "What the report's job includes (a kitchen of about 200 sq ft)", "2025 New England average cost", "Share of cost recouped when sold"],
            rows: [
              ["Minor kitchen remodel, midrange", "Cabinet boxes and layout stay; new cabinet fronts and hardware, laminate counters, sink and faucet, oven and cooktop, flooring and paint", $("minorKitchen"), pct("minorKitchen")],
            ],
            note: `${CVV_CREDIT} Treat it as a regional average for a standard job, not a quote for your kitchen.`,
          } },
          { p: `Spread over the report's 200 sq ft kitchen, that comes to about ${perSqFt("minorKitchen", 200)} per square foot of floor. That is a standard refresh in a typical house, priced before anyone has looked behind your walls.` },
          { p: "Cost vs. Value also tracks major kitchen remodels, with new cabinets and usually a new plan. They cost more and get back less at sale; their figures are left out here and sit in the free New England download at [costvsvalue.com](https://www.costvsvalue.com)." },
          { p: "Our own kitchen prices are not posted: after a free visit, each part of your job is priced on its own line." },
        ],
      },
      {
        id: "refresh-or-remodel", h: "Refresh or full remodel: how to tell which kitchen you have", blocks: [
          { p: "The dividing line is the cabinet boxes. If they stay, the job is a minor remodel. If they go, it is a major one, and the layout usually changes with them." },
          { ul: [
            "Keep the boxes when they are square, solid and dry. Check under the sink: a swollen or stained cabinet floor there means a past leak, and that box may need replacing.",
            "A refresh replaces doors and drawer fronts (or paints them), counters, sink and faucet, appliances, flooring, light fixtures and paint; water, drain and gas lines stay put.",
            "A major remodel brings new cabinetry, often an island or a new plan, new circuits, and sometimes a moved sink, gas line or wall.",
          ] },
          { p: "The price gap is mostly the new cabinets plus the plumbing, electrical and framing a new layout drags along." },
        ],
      },
      {
        id: "line-items", h: "Where the money goes in a Massachusetts kitchen", blocks: [
          { ul: [
            "Cabinetry is usually the biggest line, and stock, semi-custom and custom lines sit far apart in price.",
            "Counters run from laminate to quartz to natural stone; cutouts and upgraded edges add fabrication time.",
            "Appliances: professional-grade units are a large price step over standard ones.",
            "Plumbing and gas: a relocated sink, dishwasher or range brings in a licensed plumber or gas fitter, working under a permit they file themselves.",
            "Electrical: new appliance circuits, under-cabinet lights and counter outlets are run by a licensed electrician on an electrical permit.",
            "Walls: taking out or shifting a wall needs a building permit, and a wall that carries load may call for an engineered beam.",
            "Old houses: the walls of an older Massachusetts house can hide ungrounded wiring, tired pipe or rot from an old leak, which can't be priced until it is seen.",
          ] },
          { callout: `Kitchens in houses built before 1978 carry extra rules. If paid work disturbs more than 6 sq ft of painted surface in a room (20 sq ft on the exterior), or replaces any window, it has to be done lead-safe: the company needs a Massachusetts Lead-Safe Renovation Contractor license and a certified renovator directing the work. Details: ${LEAD_LINK}.` },
        ],
      },
      {
        id: "sequence", h: "In what order a kitchen remodel happens", blocks: [
          { ol: [
            { t: "Selections and orders", d: "Cabinets, counters and appliances are chosen and ordered first. Cabinet lead time usually sets the start date." },
            { t: "Permits and demolition", d: "Permits are filed, then the old kitchen comes out and any hidden damage is found and priced." },
            { t: "Rough-in and inspection", d: "Pipes, gas and wiring are moved or added, then inspected while the walls are open." },
            { t: "Cabinets, counters and finish", d: "Cabinets are set and leveled, stone or quartz tops are measured from them, then come the backsplash, trim, appliances and final inspections." },
          ] },
          { p: "With materials on site, the construction typically runs about 3 to 6 weeks. Permit review and cabinet lead time come before that window." },
        ],
      },
      {
        id: "permits", h: "Which parts of a kitchen job need a permit?", blocks: [
          { p: "New cabinets and counters set where the old ones stood usually need no building permit; moving or removing a wall does. Plumbing, gas and electrical work each carry a separate permit, filed by the licensed tradesperson doing it. The local building department makes the call, and the [kitchen and bath section of our permit guide](/blog/do-you-need-a-permit-to-remodel-massachusetts#kitchens-baths) walks through each case." },
        ],
      },
      {
        id: "value", h: "Getting the most kitchen for the money", blocks: [
          { p: `Resale figures reward a lighter touch. The midrange minor remodel got back ${pct("minorKitchen")} of its cost in the 2025 New England data; the major remodels got back less. Where to hold back and where to spend:` },
          { ul: [
            "Leave the sink, range and dishwasher where they are, so no drain, supply or gas line moves.",
            "Reuse sound cabinet boxes with new doors and drawer fronts, or have them painted.",
            "Spend on what you handle daily (drawer slides, hardware, the faucet, lighting) and accept a mid-priced counter.",
            "Finish every selection before ordering; a change after the cabinets are on order costs the most.",
          ], marker: "check" },
        ],
      },
      {
        id: "mansfield", h: "Our Mansfield kitchen: what the finished room has", blocks: [
          { p: "The lead photo shows a kitchen we remodeled in Mansfield. It now has white shaker-style cabinets, stainless appliances and a large island with a dark stone-look waterfall counter under three glass pendants; the [Mansfield project page](/projects/kitchen-remodel-mansfield-ma) has more photos." },
          { figure: {
            src: `${PR}/kitchen-remodel-mansfield-ma-02.webp`,
            alt: "Kitchen island with a dark veined stone-look countertop and waterfall edge, white cabinets and a sliding door, Mansfield, MA",
            caption: "Close-up of the waterfall edge on the Mansfield island.",
            href: "/projects/kitchen-remodel-mansfield-ma",
            hrefLabel: "Mansfield kitchen photos",
            place: MANSFIELD,
          } },
          { p: "See also [kitchen remodeling in Mansfield](/services/kitchen-remodeling/mansfield) and [kitchen remodeling in Framingham](/services/kitchen-remodeling/framingham). A Framingham homeowner wrote this after their remodel:" },
          { testimonial: "Susan D." },
        ],
      },
      {
        id: "reading-bids", h: "How to compare kitchen bids line by line", blocks: [
          { ul: [
            "Ask for separate lines for cabinets, counters, appliances, each trade, permits and every allowance.",
            "Ask what each allowance buys; a thin one makes a bid look low and returns as a change order.",
            "Put it in a contract. Massachusetts law requires a written contract for home improvement work over $1,000 on an owner-occupied home, and caps the deposit at one-third of the price or the cost of special-order materials, whichever is greater.",
            "Look the contractor up before signing; our [contractor checklist](/blog/how-to-choose-a-contractor-in-massachusetts) lists the registration, license and insurance records to check.",
          ] },
          { p: "Everything we build in kitchens is on the [kitchen remodeling service page](/services/kitchen-remodeling)." },
        ],
      },
    ],
    faqs: [
      { q: "Does a kitchen remodel pay off when you sell in Massachusetts?", a: `The smaller job does. A midrange minor kitchen remodel recouped ${pct("minorKitchen")} in the 2025 New England figures, while the major remodels returned less of their price. A major remodel is mostly a choice about how you want to cook and live.` },
      { q: "Which part of a kitchen remodel costs the most?", a: "Cabinetry, in most kitchens. Counters and appliances come next, then whatever plumbing, gas, electrical or wall work the plan requires." },
      { q: "Can we cook at home while the kitchen is torn out?", a: "Not in the kitchen itself during demolition and installation. Families often set up the refrigerator and a microwave in another room." },
      { q: "What belongs in a kitchen remodel contract?", a: "Both parties' names and addresses, the contractor's Home Improvement Contractor registration number, start and finish dates, the scope and materials, the price and payment schedule, and who pulls the permits. The deposit can't exceed one-third of the price, or the special-order materials cost if higher." },
    ],
    sources: [S.cvv, S.cvvData, S.c142a2, S.contract, S.lead],
    tags: ["kitchen remodeling", "remodeling costs", "Massachusetts"],
  },

  // =====================================================================================================
  {
    slug: "bathroom-remodel-cost-massachusetts",
    title: "How Much Does a Bathroom Remodel Cost in Massachusetts?",
    seoTitle: "Bathroom Remodel Cost in Massachusetts (2026 Guide)",
    description: "A midrange 5x7-foot bathroom remodel averaged $27,559 in New England and recouped 90.5% (Cost vs. Value 2025). How tile, layout and plumbing move the price.",
    excerpt: "A New England cost benchmark for a midrange bathroom remodel, how an upscale remodel differs, what moves the price in Massachusetts, permits, timing and why waterproofing matters.",
    answer: `A midrange remodel of a 5-by-7-foot bathroom averaged ${$("bathMid")} across New England in 2025, according to the Cost vs. Value report published by Remodeling magazine. Enlarging or re-planning the room moves it into upscale territory, at a higher price. In Massachusetts the biggest swings come from relocating drains, how much wall gets tiled, and rot hidden around an old tub or toilet.`,
    category: "Cost guides",
    published: SIX_POSTS_COMMIT,
    modified: "2026-12-24T20:00:00-05:00",
    image: `${PR}/bathroom-remodels-03.webp`, // the file itself is now cropped (no baked-in banner), so no CSS crop
    photo: {
      alt: "Walk-in shower with marble-look tile walls, a hexagon mosaic floor and a hinged glass door, next to a toilet",
      caption: "Marble-look tile, a hexagon mosaic floor and a hinged glass door in one of our Massachusetts bathroom remodels.",
      href: "/projects/bathroom-remodels",
      hrefLabel: "More bathroom remodels",
    },
    related: {
      services: ["bathroom-remodeling"],
      projects: ["bathroom-remodels", "kitchen-remodel-mansfield-ma"],
      posts: ["kitchen-remodel-cost-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts", "5-remodels-that-add-the-most-home-value"],
    },
    bandHeading: "Have your bathroom measured and priced",
    sections: [
      {
        id: "benchmark", h: "The 5-by-7 benchmark and what it buys", blocks: [
          { table: {
            caption: "The benchmark bathroom: Cost vs. Value 2025, New England division",
            head: ["Project", "Work in the benchmark job", "Average job cost, New England 2025", "Resale value recouped"],
            rows: [
              ["Midrange bathroom remodel", "A 5 × 7 ft bathroom updated with a new tub and ceramic tile surround, toilet, fixtures, a vanity with a solid-surface top and a tile floor", $("bathMid"), pct("bathMid")],
            ],
            note: `${CVV_CREDIT} It is a New England average for a standard job, not a quote: your bathroom is priced from its own measurements and selections.`,
          } },
          { p: `Divide that by 35 square feet of floor and you get about ${perSqFt("bathMid", 35)} per square foot. A small bathroom still needs a plumber, an electrician, a tile setter and a carpenter, and their setup and inspections barely shrink with the room.` },
          { p: "The report also covers an upscale bathroom remodel, which enlarges the room and relocates fixtures, and bathroom additions. Both cost more and win back a smaller part at sale; their figures are in the free New England download at [costvsvalue.com](https://www.costvsvalue.com)." },
          { p: "There is no Waterfront price list for bathrooms: tile, shower design and framing condition vary too much, so each room is priced part by part after a free look." },
        ],
      },
      {
        id: "behind-the-tile", h: "What goes behind the tile, and why it decides how long a shower lasts", blocks: [
          { p: "Tile and grout let water through. A shower stays dry inside the walls only because of the layer under the tile: a waterproofing membrane or a sealed backer-board system, lapped and sealed at every corner, niche and bench, over a shower floor that pitches to the drain. When that layer is missing or badly built, water can soak the framing for years unnoticed." },
          { callout: "At each estimate, ask which waterproofing system goes behind the tile and how the shower pan is tested before any tile is set. If a bidder can't answer both plainly, get another bid." },
        ],
      },
      {
        id: "price-movers", h: "Choices that move a Massachusetts bathroom's price", blocks: [
          { table: {
            caption: "What raises the cost of a bathroom remodel, and why",
            head: ["Choice or condition", "Why it adds cost"],
            rows: [
              ["Tile coverage and pattern", "Tile is set by hand; full-height walls, mosaics, niches and patterns add hours."],
              ["Tiled shower instead of a tub", "A custom tile shower with a glass door costs more than a tub with a tile surround, and turning a tub into a shower changes the drain."],
              ["Relocating the toilet, shower or vanity", "New drain and supply lines, run by a licensed plumber under a plumbing permit."],
              ["Fan, lighting and outlets", "A licensed electrician installs the exhaust fan, the lights and the ground-fault (GFCI) protected outlets near water."],
              ["Rot found at demolition", "Slow leaks rot the subfloor and framing around tubs and toilets, and the damage only shows once the old floor and walls are out."],
              ["Glass and valves", "Frameless glass, thermostatic valves and designer trim widen the range quickly."],
            ],
          } },
          { p: `In a house built before 1978, painted walls and trim add their own rules. Paid work that disturbs more than 6 sq ft of paint in a room, more than 20 sq ft outside, or that replaces any window falls under lead-safe requirements, carried out by a firm holding a Massachusetts Lead-Safe Renovation Contractor license with a certified renovator in charge. See ${LEAD_LINK}.` },
        ],
      },
      {
        id: "midrange-vs-upscale", h: "Midrange or upscale: what changes between the two", blocks: [
          { p: "A midrange job keeps the room's size and footprint. New standard-grade tub, toilet, vanity, tile and fixtures go where the old ones were, so the pipes stay put. An upscale job enlarges or re-plans the room, which moves drains and supply lines, and it usually adds a custom tile shower behind frameless glass, a separate tub, a double vanity and better fixtures and lighting." },
        ],
      },
      {
        id: "without-the-bathroom", h: "How long you'll be without the bathroom", blocks: [
          { p: "Plan on about 2 to 3 weeks of construction after the materials arrive. A frameless glass door is measured against the finished tile and made to fit, so it can't be ordered until the tile is done, and the last days often wait on the glass." },
          { p: "In a one-bathroom house, decide before demolition where everyone will shower." },
        ],
      },
      {
        id: "permits", h: "Bathroom permits, trade by trade", blocks: [
          { ul: [
            "Plumbing: moving or adding a fixture needs a plumbing permit, pulled by the licensed plumber.",
            "Electrical: a new circuit for a fan, lighting or a heated floor needs an electrical permit from a licensed electrician.",
            "Building: changes to walls or the structure need a building permit.",
            "Finishes: replacing tile, a vanity top or paint in place is usually treated as finish work.",
          ] },
          { p: "Local practice varies, so confirm with your town's building department; the [kitchen and bath section of our permit guide](/blog/do-you-need-a-permit-to-remodel-massachusetts#kitchens-baths) covers the details." },
        ],
      },
      {
        id: "our-bathrooms", h: "Bathrooms we've remodeled", blocks: [
          { p: "The lead photo shows a walk-in shower from one of our recent remodels: marble-look tile on the walls, a hexagon mosaic floor and a hinged glass door. More are on our [bathroom projects page](/projects/bathroom-remodels), among them walk-in showers behind frameless glass, a tub with a glass panel and subway tile, and a corner shower next to a soaking tub." },
          { p: "We're based in Northborough ([bathroom remodeling in Northborough](/services/bathroom-remodeling/northborough)) and also work in Hudson ([bathroom remodeling in Hudson](/services/bathroom-remodeling/hudson)), where this client had their bathroom redone:" },
          { testimonial: "Rafael C." },
          { p: "The [bathroom remodeling service page](/services/bathroom-remodeling) lists everything we take on in bathrooms." },
        ],
      },
    ],
    faqs: [
      { q: "Will a bathroom remodel pay for itself at resale?", a: `Almost, at the midrange level: the 2025 New England figures show ${pct("bathMid")} of the cost recouped. Upscale remodels recoup a smaller share, so the extra money mostly buys comfort for the people living there.` },
      { q: "Can the old tub stay?", a: "Yes. Leaving the tub and toilet where they are means no drains move, which takes out one of the larger costs. New tile, a vanity, fixtures and lights can be fitted around the existing layout." },
      { q: "Does swapping a toilet or vanity need a permit?", a: "When a contractor does it, the plumbing is done by a licensed plumber on a plumbing permit. Whether a like-for-like swap needs its own permit is a question for your plumber or your town; moving or adding a fixture does." },
      { q: "How long is the bathroom out of use?", a: "Typically 2 to 3 weeks of work after materials arrive, plus a short wait at the end while a custom glass door is measured and made after the tile is finished." },
    ],
    sources: [S.cvv, S.cvvData, S.lead],
    tags: ["bathroom remodeling", "remodeling costs", "Massachusetts"],
  },

  // =====================================================================================================
  {
    slug: "home-addition-cost-massachusetts",
    title: "How Much Does a Home Addition Cost in Massachusetts?",
    seoTitle: "Home Addition Cost in Massachusetts (2026 Guide)",
    description: "No single figure fits every addition. What drives home addition costs in Massachusetts: foundation, zoning, septic, wetlands, energy code and engineering.",
    excerpt: "Why no single figure fits every addition, the Massachusetts costs to budget for (zoning, septic, wetlands, energy code), timelines and our addition projects in Needham and Lynnfield.",
    answer: "No single figure fits every home addition, and this guide doesn't quote one: the size, the foundation, the site and how the new space ties into the house vary too much. In Massachusetts, foundation work, zoning, septic rules, wetlands review and engineering are the biggest swing factors. An itemized estimate based on your plans is the dependable number.",
    category: "Cost guides",
    published: SIX_POSTS_COMMIT,
    modified: REWRITE,
    image: `${PR}/home-addition-needham-ma-05.webp`,
    photo: {
      alt: "Colonial house in Needham, MA with a new front porch roof frame, house wrap along the base and a plywood-sheathed section at the side",
      caption: "Framing stage of a front porch addition on our Needham, MA project.",
      href: "/projects/home-addition-needham-ma",
      hrefLabel: "See the Needham addition project",
      place: NEEDHAM,
    },
    related: {
      services: ["home-additions"],
      projects: ["home-addition-needham-ma", "home-addition-exterior-lynnfield-ma", "home-addition-framing-lynnfield-ma"],
      posts: ["do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts", "5-remodels-that-add-the-most-home-value", "bathroom-remodel-cost-massachusetts"],
    },
    sections: [
      {
        id: "benchmark", h: "Is there a typical cost for a home addition in New England?", blocks: [
          { p: `Not one you can rely on for your house. This guide doesn't quote a dollar figure for additions. Remodeling magazine's Cost vs. Value report does price standard bathroom and primary-suite additions for New England, and ${FULL_REPORT}, but an addition's real cost depends on its size, foundation, plans and site far more than on a regional average.` },
          { p: "Even a small addition costs more than its size suggests. Every new room needs its own foundation, framing, roof, insulation, windows, plumbing, electrical work and finishes, and it has to be tied into the existing house. Those fixed costs don't shrink much as the room gets smaller." },
          { p: "We don't publish our own price ranges for additions either. Each one is priced from its plans after a site visit, with an itemized estimate. The sections below cover what moves that number in Massachusetts." },
        ],
      },
      {
        id: "out-or-up", h: "Is it cheaper to build out or build up?", blocks: [
          { p: "It depends on the house. Building out needs a new foundation: excavation, footings below the frost line and foundation walls or piers, and it uses yard space that zoning setbacks may limit. Building up avoids a new foundation, but the existing walls and foundation have to carry the new floor, which usually means an engineer's review and often reinforcement, and the roof comes off during construction." },
          { figure: {
            src: `${PR}/home-addition-exterior-lynnfield-ma-12.webp`,
            alt: "Main house in white house wrap beside a two-story addition sheathed in green panels with taped seams, Lynnfield, MA",
            caption: "A two-story addition sheathed in ZIP System panels, with house wrap on the main house, on our Lynnfield project.",
            href: "/projects/home-addition-exterior-lynnfield-ma",
            hrefLabel: "See the Lynnfield project",
            place: LYNNFIELD,
          } },
          { p: "Our projects show what building out involves: the [Needham addition](/projects/home-addition-needham-ma) is documented from the excavation to the framed porch, and the [Lynnfield addition and exterior project](/projects/home-addition-exterior-lynnfield-ma) added a two-story addition beside the original house." },
        ],
      },
      {
        id: "ma-costs", h: "What Massachusetts-specific costs should you budget for?", blocks: [
          { ul: [
            "Zoning: setbacks, lot coverage and height limits decide where and how big you can build. If your house doesn't meet current zoning (a pre-existing nonconforming house), an addition may need a finding or special permit from the zoning board under M.G.L. c.40A §6.",
            "Septic (Title 5): if the house is on a septic system, adding a bedroom can trigger Board of Health review under 310 CMR 15.00, and sometimes a septic upgrade.",
            "Wetlands: work near wetlands, streams or rivers may need Conservation Commission approval under the state Wetlands Protection Act, commonly within 100 feet of a wetland or 200 feet of a river.",
            "Energy code: additions must meet the state energy code, and many towns have adopted the stretch or specialized energy code, which adds requirements.",
            "Plans and engineering: most additions need permit drawings, plus structural engineering for beams, foundations or a second story.",
            "Trade permits: plumbing, gas and electrical work need separate permits pulled by licensed tradespeople.",
            "Historic districts: in a local historic district, exterior changes need the historic commission's approval.",
          ] },
          { p: `Contract rules apply to the money side. ${CONTRACT_RULE} On a large addition, that limit shapes the payment schedule.` },
          { p: "The items above vary by town and by lot, so check them with your building department and zoning office early. Approvals can add weeks or months before construction starts. Our [permit guide](/blog/do-you-need-a-permit-to-remodel-massachusetts#additions) covers the permit side in more detail." },
        ],
      },
      {
        id: "timeline", h: "How long does a home addition take?", blocks: [
          { p: "Larger additions typically take 2 to 4 months of construction after design and permits. Design, engineering and any zoning or Conservation Commission approvals come first and can add weeks to months." },
        ],
      },
      {
        id: "add-or-move", h: "Is adding on cheaper than moving?", blocks: [
          { p: "Sometimes, but not always, and money is only part of it. Put both options on paper before deciding:" },
          { ul: [
            "Moving: agent commission, the Massachusetts deed excise tax (customarily paid by the seller), closing costs on the new house, moving costs, and the price difference between your house and a bigger one in the area you want.",
            "Adding on: design and engineering, permits and approvals, construction, possible changes to your property tax assessment, and living with construction for several months.",
          ] },
          { p: `At resale, additions rarely pay for themselves: in the Cost vs. Value data, additions recoup a smaller share of their cost than smaller projects such as new siding or a minor kitchen remodel (see our [resale value guide](/blog/5-remodels-that-add-the-most-home-value)). An addition makes the most sense when you plan to stay and the extra space changes how you live.` },
        ],
      },
      {
        id: "examples", h: "What addition projects have we documented?", blocks: [
          { ul: [
            "[Home addition in Needham, MA](/projects/home-addition-needham-ma): a front porch addition documented from the excavation to the framed porch posts and roof.",
            "[Home addition and exterior remodel in Lynnfield, MA](/projects/home-addition-exterior-lynnfield-ma): a two-story addition beside the original house, with new windows and siding and front porch work.",
            "[Home addition framing in Lynnfield, MA](/projects/home-addition-framing-lynnfield-ma): an addition filmed in winter while its walls and roof were framed and sheathed.",
          ] },
          { p: "We build [home additions in Needham](/services/home-additions/needham), [in Lynnfield](/services/home-additions/lynnfield) and across our service area. A client in Northborough, where we're based, shared this about their deck and small addition:" },
          { testimonial: "Priya S." },
          { p: "See our [home additions service](/services/home-additions) for how we plan and build additions." },
        ],
      },
    ],
    faqs: [
      { q: "Do I need an architect for a home addition in Massachusetts?", a: "You need drawings good enough for a building permit, and often a structural engineer for foundations, beams or a second story. Ask your building department what it requires for your project before you hire a designer." },
      { q: "Can we live at home during an addition?", a: "Often, yes. Much of the work happens outside the existing rooms until the new space is tied in. Expect noise, short utility shutoffs and a stretch when the opening between old and new is made. Second-story additions are harder to live through because the roof comes off." },
      { q: "Does an addition raise property taxes?", a: "Usually, because it raises the assessed value of the house. Your town's assessor can explain how improvements are assessed." },
      { q: "Do additions pay for themselves at resale?", a: "Rarely. In the 2025 Cost vs. Value data for New England, additions recoup a smaller share of their cost at resale than smaller projects such as new siding or a minor kitchen remodel. An addition makes the most sense when you plan to stay." },
    ],
    sources: [S.cvv, S.cvvData, S.contract, S.c142a2],
    tags: ["home additions", "remodeling costs", "Massachusetts"],
  },

  // =====================================================================================================
  {
    slug: "siding-replacement-cost-massachusetts",
    title: "How Much Does Siding Replacement Cost in Massachusetts?",
    seoTitle: "Siding Replacement Cost in Massachusetts (2026 Guide)",
    description: `New England benchmark for re-siding 1,250 sq ft of wall: ${$("vinylSiding")} in vinyl, ${$("fiberCement")} in fiber cement (Cost vs. Value 2025). How to scale it to your house.`,
    excerpt: "The 2025 New England re-siding benchmarks, how to measure your walls in squares, the line items a sound siding estimate shows, and the Massachusetts permit, lead and contract rules.",
    answer: `Remodeling magazine's regional benchmark for 2025 prices a New England re-side of about 1,250 square feet at ${$("vinylSiding")} in vinyl and ${$("fiberCement")} in fiber cement. That benchmark house is small. Height, older trim, extra layers and rotted sheathing found once the walls are opened move a real Massachusetts price from there.`,
    category: "Cost guides",
    published: SIX_POSTS_COMMIT,
    modified: "2026-12-24T20:00:00-05:00",
    image: `${PR}/home-addition-exterior-lynnfield-ma-17.webp`,
    photo: {
      alt: "Two-story addition in Lynnfield, MA with new white vertical siding on the upper walls and green sheathing still showing around three arched windows",
      caption: "Lynnfield, mid-job: white vertical siding on the upper walls, green sheathing still exposed around the arched windows.",
      href: "/projects/home-addition-exterior-lynnfield-ma",
      hrefLabel: "See the Lynnfield project",
      place: LYNNFIELD,
    },
    related: {
      services: ["siding", "fiber-cement-siding"],
      projects: ["home-addition-exterior-lynnfield-ma", "exterior-remodel-siding-deck"],
      posts: ["vinyl-vs-fiber-cement-siding", "signs-its-time-to-replace-your-siding", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    },
    bandHeading: "Get your own walls measured and priced",
    sections: [
      {
        id: "cost-table", h: "What does siding replacement cost in New England?", blocks: [
          { table: {
            caption: "Re-siding benchmarks for New England, 2025 (Cost vs. Value)",
            head: ["Material", "Average job cost", "About per sq ft of wall", "About per square", "Recovered at sale"],
            rows: [
              ["Vinyl, about 1,250 sq ft with trim", $("vinylSiding"), perSqFt("vinylSiding", 1250), perEach("vinylSiding", 12.5), pct("vinylSiding")],
              ["Fiber cement, about 1,250 sq ft with trim", $("fiberCement"), perSqFt("fiberCement", 1250), perEach("fiberCement", 12.5), pct("fiberCement")],
            ],
            note: `${CVV_CREDIT} Each row is one standard job averaged across the region, not a price for your house. The "about" columns divide the job cost by 1,250 sq ft and by 12.5 squares of 100 sq ft.`,
          } },
          { p: "A two-story colonial with gables usually carries more wall than the benchmark, so scale it by your own measured area before comparing quotes. Waterfront Construction does not post its own price ranges: each house is measured, and after a free visit you get an estimate broken into line items." },
        ],
      },
      {
        // Never use the id "estimate" for content: it is reserved for the estimate form (V5.1).
        id: "estimate-your-siding", h: "How do you estimate siding for your house?", blocks: [
          { ol: [
            { t: "Measure every wall.", d: "Length times height to the eaves; for each gable, base times height to the peak, halved." },
            { t: "Take out only the big openings.", d: "Garage doors and wide window groups come off. Ordinary windows stay in, because the cutting around them wastes nearly what the hole saves." },
            { t: "Allow for waste.", d: "Dormers, bays and extra roof lines mean more offcuts than a plain box." },
            { t: "Turn it into squares.", d: "Siding is bought and priced by the square, 100 sq ft of wall." },
            { t: "Count trim on its own.", d: "Corners, casings, soffit and fascia go by the linear foot." },
          ] },
        ],
      },
      {
        id: "what-moves-the-price", h: "What pushes a siding price above or below the benchmark?", blocks: [
          { ul: [
            "Height: third-floor gables, steep yards and walls above a porch roof need staging instead of ladders.",
            "Older trim: wide corner boards, a frieze under the eaves and a water table at the base are replaced or wrapped by the running foot.",
            "Extra layers: vinyl or aluminum over the original clapboards means two tear-offs.",
            "Hidden rot: nobody sees the sheathing until the siding is off, so get a written price per replaced sheet.",
            "Winter: caulks and paints list a minimum temperature, and vinyl cracks more easily in a hard freeze.",
          ] },
        ],
      },
      {
        id: "included", h: "What should a siding estimate list, line by line?", blocks: [
          { ul: [
            "Removal of every layer, the dumpster and haul-away.",
            "Sheathing repair at a per-sheet price.",
            "The water-resistive barrier, named: which house wrap, or which taped-sheathing system.",
            "Flashing at window and door heads and sills, step flashing along roof-to-wall joints, and a diverter at the low end of each.",
            "Corners, casings, soffit and fascia, with the material named.",
            "Permit, lead-safe plan on a pre-1978 house, daily cleanup and a nail sweep.",
          ], marker: "check" },
          { p: "When bids are far apart, the low one often skips the barrier, the flashing or the sheathing price. Our [siding service page](/services/siding) covers how each layer goes on." },
        ],
      },
      {
        id: "permits-lead", h: "Does re-siding in Massachusetts need a permit or lead-safe work?", blocks: [
          { p: "In most towns, plan on a building permit, often a short-form application, pulled by a Construction Supervisor License holder. Inside a local historic district the commission may have to approve material and profile first. Our [permit guide's siding section](/blog/do-you-need-a-permit-to-remodel-massachusetts#siding) lists what to confirm in town." },
          { p: `On a house built before 1978, stripping over 20 square feet of painted clapboard or trim brings in the lead-safe rules: a state Lead-Safe Renovation Contractor license for the firm, and a certified renovator running the crew. See ${LEAD_LINK}.` },
          { p: "Over $1,000 on an owner-occupied house, the contract must be written, and the deposit can't top one-third of the price unless the special-order materials cost more, in which case that cost is the limit." },
        ],
      },
      {
        id: "material", h: "Which siding material should you choose?", blocks: [
          { p: `In the 2025 figures fiber cement ran ${diff("fiberCement", "vinylSiding")} above vinyl yet recovered ${pct("fiberCement")} at resale, against ${pct("vinylSiding")}; vinyl wins on first cost and never needs paint. Our [vinyl vs. fiber-cement comparison](/blog/vinyl-vs-fiber-cement-siding) weighs cold, fire, upkeep and looks. Cedar shingles and engineered wood aren't in the report, so price them separately.` },
        ],
      },
      {
        id: "example", h: "What does a siding project look like in practice?", blocks: [
          { p: "The lead photo comes from our [Lynnfield addition and exterior project](/projects/home-addition-exterior-lynnfield-ma): green sheathing panels with taped seams, and white vertical siding already covering the upper walls. We take on [siding jobs in Lynnfield](/services/siding/lynnfield), in [Northborough](/services/siding/northborough), where the company is based, and in [Westborough](/services/siding/westborough), where this homeowner wrote to us:" },
          { testimonial: "Dave R." },
        ],
      },
    ],
    faqs: [
      { q: "How many days does a re-siding job take?", a: "Plan on 1 to 2 weeks of on-site work for a typical single-family house once materials arrive; a second layer or rot behind the old siding adds days." },
      { q: "Can new siding go over old siding?", a: "Sometimes, but stripping it is usually worth it: covering over hides rot and keeps the old flashing. The manufacturer's instructions and your building department decide." },
      { q: "What's the best time of year to replace siding in Massachusetts?", a: "Most of the year works. Winter can slow sealing and painting; late spring through early fall is simplest to schedule." },
      { q: "Does re-siding cut heating costs?", a: "The cladding adds very little insulating value. Savings come from air sealing and a continuous barrier while the walls are open, or from rigid foam or an insulated siding product." },
    ],
    sources: [S.cvv, S.cvvData, S.lead, S.contract],
    tags: ["siding", "remodeling costs", "Massachusetts"],
  },

  // =====================================================================================================
  {
    slug: "5-remodels-that-add-the-most-home-value",
    title: "Which Remodels Add the Most Resale Value in Massachusetts?",
    seoTitle: "Which Remodels Pay Back Most in Massachusetts? (2025 Data)",
    description: "In New England, fiber-cement siding recouped 144.9% of its cost at resale, a minor kitchen remodel 134.3% and a composite deck 95.8% (Cost vs. Value 2025).",
    excerpt: "Five common remodels ranked by how much of their cost they recouped at resale in New England, plus the projects that are about how you live rather than resale.",
    answer: `In New England, smaller exterior and cosmetic projects recoup the most at resale. In Remodeling magazine's 2025 Cost vs. Value report, fiber-cement siding recouped ${pct("fiberCement")} of its cost and a midrange minor kitchen remodel ${pct("minorKitchen")}. Larger projects, such as major kitchen remodels, upscale bathrooms and additions, recouped a smaller share.`,
    category: "Cost guides",
    published: FIRST_COMMIT,
    modified: REWRITE,
    image: `${PR}/kitchen-remodel-mansfield-ma-06.webp`,
    photo: {
      alt: "Kitchen island with a dark stone-look countertop and a sink, white cabinets and a stainless refrigerator, Mansfield, MA",
      caption: "A kitchen we remodeled in Mansfield, MA.",
      href: "/projects/kitchen-remodel-mansfield-ma",
      hrefLabel: "See the Mansfield kitchen project",
      place: MANSFIELD,
    },
    related: {
      services: ["siding", "kitchen-remodeling", "decks", "window-replacement", "door-installation"],
      projects: ["home-addition-exterior-lynnfield-ma", "kitchen-remodel-mansfield-ma", "pool-deck-salem-nh"],
      posts: ["siding-replacement-cost-massachusetts", "kitchen-remodel-cost-massachusetts", "deck-cost-massachusetts", "home-addition-cost-massachusetts"],
    },
    sections: [
      {
        id: "ranking", h: "Which common remodels recouped the most in New England?", blocks: [
          { p: "Five common remodeling projects, ranked by the best result for each type in the 2025 Cost vs. Value data for New England:" },
          { ol: [
            { t: `New siding: fiber cement recouped ${pct("fiberCement")}, vinyl ${pct("vinylSiding")}.`, d: `Replacing about 1,250 sq ft of siding averaged ${$("fiberCement")} in fiber cement and ${$("vinylSiding")} in vinyl. Siding is the first thing buyers see. See our [siding cost guide](/blog/siding-replacement-cost-massachusetts) and [siding service](/services/siding).` },
            { t: `Minor kitchen remodel, midrange: ${pct("minorKitchen")}.`, d: `New cabinet fronts, counters, sink, appliances and flooring in the existing layout averaged ${$("minorKitchen")}. See our [kitchen remodel cost guide](/blog/kitchen-remodel-cost-massachusetts).` },
            { t: `New deck: composite recouped ${pct("compositeDeck")}, wood ${pct("woodDeck")}.`, d: `A 16 × 20 ft deck averaged ${$("compositeDeck")} with composite decking and ${$("woodDeck")} with wood. See our [deck cost guide](/blog/deck-cost-massachusetts) and [deck service](/services/decks).` },
            { t: `Bathroom remodel, midrange: ${pct("bathMid")}.`, d: `Updating a 5 × 7 ft bathroom averaged ${$("bathMid")}. See our [bathroom remodel cost guide](/blog/bathroom-remodel-cost-massachusetts).` },
            { t: `Window replacement: vinyl recouped ${pct("vinylWindows")}, wood ${pct("woodWindows")}.`, d: `Replacing ten double-hung windows averaged ${$("vinylWindows")} in vinyl and ${$("woodWindows")} in wood. See our [window replacement cost guide](/blog/window-replacement-cost-massachusetts) and [window replacement service](/services/window-replacement).` },
          ] },
        ],
      },
      {
        id: "table", h: "How do the numbers compare across projects?", blocks: [
          { table: {
            caption: "Cost recouped at resale: New England (Cost vs. Value 2025)",
            head: ["Project", "New England average cost, 2025", "Cost recouped at resale"],
            rows: [
              ["Fiber-cement siding replacement", $("fiberCement"), pct("fiberCement")],
              ["Minor kitchen remodel, midrange", $("minorKitchen"), pct("minorKitchen")],
              ["Deck addition, composite", $("compositeDeck"), pct("compositeDeck")],
              ["Vinyl siding replacement", $("vinylSiding"), pct("vinylSiding")],
              ["Bathroom remodel, midrange", $("bathMid"), pct("bathMid")],
              ["Deck addition, wood", $("woodDeck"), pct("woodDeck")],
              ["Vinyl window replacement", $("vinylWindows"), pct("vinylWindows")],
              ["Wood window replacement", $("woodWindows"), pct("woodWindows")],
            ],
            note: CVV_NOTE,
          } },
          { p: `The full report also covers larger projects, such as major kitchen remodels, upscale bathroom remodels and additions. We don't repeat their figures here; they recouped a smaller share of their cost than the siding, kitchen and deck projects at the top of the table, and ${FULL_REPORT}.` },
        ],
      },
      {
        id: "cost-recouped", h: "What does \"cost recouped\" actually mean?", blocks: [
          { p: "It is the estimated value a project adds when the house is sold, divided by what the project cost. The resale values are estimates, not measured sale prices, and the result for any one house depends on its condition, its neighborhood and the market. Use the ranking to compare projects, not to predict your own sale price." },
        ],
      },
      {
        // National ranking of garage/entry doors: study/04 §10 (stable across 2023–2025 editions). verify against jlconline before next update
        id: "doors", h: "What about entry and garage doors?", blocks: [
          { p: "Nationally, garage-door and steel entry-door replacements have ranked at or near the top of recent Cost vs. Value reports. They aren't in the table above; check the full report for the current New England figures. We replace [entry and patio doors](/services/door-installation) as part of our window and door work." },
        ],
      },
      {
        id: "live-not-resale", h: "Which remodels are about how you live, not resale?", blocks: [
          { p: "Major kitchen remodels, upscale bathroom remodels and additions recoup a smaller share of their cost than the siding, kitchen and deck projects at the top of the table above. They rarely pay for themselves at sale, but they can still be the right call when you plan to stay: more room for a growing family, a kitchen that works, a second bathroom." },
          { p: "If that's your situation, our [home addition cost guide](/blog/home-addition-cost-massachusetts) and [home additions service](/services/home-additions) are the place to start." },
        ],
      },
      {
        id: "use-the-numbers", h: "How should you use these numbers?", blocks: [
          { ul: [
            "Fix problems first. Water getting into walls, rot and failed flashing come before any upgrade.",
            "Match the project to your timeline. If you may sell within a few years, favor the projects at the top of the table.",
            "Don't over-improve for the street. A project far above the neighborhood's level is less likely to come back at sale.",
            "Compare itemized estimates. The averages describe standard projects; your own quotes are what matter.",
          ] },
          { p: "See real examples on our [projects page](/gallery), including the [Lynnfield addition and exterior project](/projects/home-addition-exterior-lynnfield-ma) with new siding, windows and an entry door, and the [Mansfield kitchen](/projects/kitchen-remodel-mansfield-ma). We do this work across our service area, from [kitchen remodeling in Mansfield](/services/kitchen-remodeling/mansfield) to [siding in Lynnfield](/services/siding/lynnfield)." },
        ],
      },
    ],
    faqs: [
      { q: "What remodel adds the most value to a house in Massachusetts?", a: `Of the projects compared in this guide, fiber-cement siding replacement recouped the most in the 2025 Cost vs. Value data for New England (${pct("fiberCement")}), followed by a midrange minor kitchen remodel (${pct("minorKitchen")}). Nationally, garage-door and steel entry-door replacements have also ranked at or near the top of recent reports.` },
      { q: "Is a kitchen remodel worth it before selling?", a: `A modest one can be: the midrange minor kitchen remodel recouped ${pct("minorKitchen")} in New England. Major remodels recouped a smaller share, so they are rarely worth doing just to sell.` },
      { q: "Do additions pay for themselves?", a: "Usually not at resale. In the 2025 Cost vs. Value data for New England, additions recouped a smaller share of their cost than smaller projects such as new siding or a minor kitchen remodel. Additions make sense when you plan to stay." },
    ],
    sources: [S.cvv, S.cvvData],
    tags: ["home value", "resale", "remodeling costs", "New England"],
  },

  // =====================================================================================================
  {
    slug: "signs-its-time-to-replace-your-siding",
    title: "7 Signs It's Time to Replace Your Siding",
    seoTitle: "7 Signs You Need New Siding (and When Repair Is Enough)",
    description: "Soft or rotted boards, cracked panels, paint that keeps failing: how to tell siding repair from replacement on a New England home and what replacement involves.",
    excerpt: "How to tell when siding damage is isolated and repairable, when it means water is getting into the wall, and what to check on an older New England house.",
    answer: "Replace siding when damage is widespread rather than isolated: soft or rotted boards in several areas, panels cracked or warped across a whole wall, paint that fails within a few years, or moisture showing up inside. One or two damaged boards can usually be repaired; repeated failures usually mean water is getting behind the siding.",
    category: "Exteriors: siding & windows",
    published: FIRST_COMMIT,
    modified: REWRITE,
    image: `${PR}/home-addition-exterior-lynnfield-ma-05.webp`,
    photo: {
      alt: "Two-story addition in Lynnfield, MA in taped green sheathing with its windows installed, seen from the driveway",
      caption: "The layer behind the siding: taped sheathing on the addition in our Lynnfield project, before the siding went on.",
      href: "/projects/home-addition-exterior-lynnfield-ma",
      hrefLabel: "See the Lynnfield project",
      place: LYNNFIELD,
    },
    related: {
      services: ["siding"],
      projects: ["home-addition-exterior-lynnfield-ma", "exterior-remodel-siding-deck"],
      posts: ["siding-replacement-cost-massachusetts", "vinyl-vs-fiber-cement-siding", "how-to-choose-a-contractor-in-massachusetts"],
    },
    sections: [
      {
        id: "signs", h: "What are the signs your siding needs replacing?", blocks: [
          { ol: [
            { t: "Soft, rotted or crumbling boards.", d: "Press a screwdriver into suspect spots near the bottom of walls, under windows and at corners. Soft wood means water has been getting in, so the sheathing behind it needs checking too." },
            { t: "Cracked, warped or loose panels across a wall.", d: "A few cracked vinyl panels can be swapped. Buckling or cracking across a whole wall usually means the siding was nailed too tight to move, or it has reached the end of its life." },
            { t: "Paint that peels within a few years.", d: "On wood siding, paint that keeps failing often points to moisture moving through the wall, not just a bad paint job." },
            { t: "Signs of moisture inside.", d: "Peeling paint, stains or mold on the inside of exterior walls can mean water is getting into the wall. Have the cause found before choosing a fix." },
            { t: "Gaps, holes and pest damage.", d: "Openings let water, insects and animals into the wall." },
            { t: "Brittle vinyl.", d: "Fading alone is cosmetic. Vinyl that cracks when pressed in cold weather has become brittle and will keep breaking." },
            { t: "Repairs every year.", d: "If you're patching the same walls every season, that money may be better spent on replacement that also fixes the weather barrier behind the siding." },
          ] },
        ],
      },
      {
        id: "repair-or-replace", h: "Should you repair or replace your siding?", blocks: [
          { table: {
            caption: "Siding repair or replacement: what each problem usually means",
            head: ["What you see", "What it usually means", "Typical fix"],
            rows: [
              ["One or two cracked or loose boards", "Impact damage or a failed fastener", "Repair: replace the damaged pieces"],
              ["Soft wood under one window or at the base of one wall", "A local leak, often missing or failed flashing", "Repair the boards and the flashing, and check the sheathing"],
              ["Soft spots or rot on several walls", "Water getting behind the siding in many places", "Replace, with a new weather barrier and flashing"],
              ["Vinyl buckled or cracking across whole walls", "Installed too tight, or brittle with age", "Replace"],
              ["Paint failing everywhere within a few years", "Moisture moving through the wall, or old wood that no longer holds paint", "Find the cause first; often replace"],
            ],
          } },
          { callout: "If you're patching siding every year, you're paying for a replacement in installments." },
        ],
      },
      {
        id: "behind-siding", h: "What's behind your siding, and why does it matter?", blocks: [
          { p: "Siding is only the outer layer. Behind it are the sheathing (the wood panels nailed to the framing), a water-resistive barrier such as house wrap or taped sheathing, and flashing at every window, door and roof-to-wall joint. Those layers are what keep water and air out. Replacement is the time to inspect the sheathing and fix the barrier and flashing; patching the siding alone doesn't. The photo at the top of this guide shows that layer on our [Lynnfield addition and exterior project](/projects/home-addition-exterior-lynnfield-ma) before the siding went on." },
          { figure: {
            src: `${PR}/home-addition-exterior-lynnfield-ma-12.webp`,
            alt: "Main house in white house wrap beside a two-story addition sheathed in green panels with taped seams, Lynnfield, MA",
            caption: "Two kinds of weather barrier on our Lynnfield project: house wrap on the original house, taped sheathing on the new addition.",
            href: "/projects/home-addition-exterior-lynnfield-ma",
            hrefLabel: "See the project",
            place: LYNNFIELD,
          } },
        ],
      },
      {
        id: "energy", h: "Will new siding lower your energy bills?", blocks: [
          { p: "Siding by itself adds little insulation. Comfort and energy improve when re-siding includes sealing air leaks and fixing the weather barrier, or when insulated siding or rigid foam is added under it. Ask what's included rather than expecting the siding itself to cut your bills." },
        ],
      },
      {
        id: "lead", h: "What if your house was built before 1978?", blocks: [
          { p: `Many New England houses have old painted siding or trim. ${LEAD_RULE} Ask any contractor for their lead-safe license number before work starts. In New Hampshire, the federal EPA renovation rule applies instead.` },
        ],
      },
      {
        id: "next-steps", h: "What should you do next?", blocks: [
          { ul: [
            "Walk the house with a screwdriver and a flashlight and note where the problems are.",
            "Get the cause checked: a local leak gets a local repair.",
            "If replacement makes sense, read our [siding replacement cost guide](/blog/siding-replacement-cost-massachusetts) and our [vinyl vs. fiber-cement comparison](/blog/vinyl-vs-fiber-cement-siding).",
            `Get a written contract. ${CONTRACT_RULE}`,
          ] },
          { p: "We repair and replace siding through our [siding service](/services/siding), including [siding in Northborough](/services/siding/northborough), where we're based, and [in Westborough](/services/siding/westborough)." },
        ],
      },
    ],
    faqs: [
      { q: "Can you replace siding on just one wall?", a: "Yes, if matching material is available. Exact color matches on faded vinyl or weathered wood are hard, so a single-wall replacement works best on a less visible side, or on painted wood that gets repainted afterward." },
      { q: "Does homeowners insurance cover siding damage?", a: "Sudden damage from a storm or a falling tree is often covered; wear, rot and slow leaks usually aren't. Check your policy and talk to your insurer before work starts." },
      { q: "How long does siding replacement take?", a: "Most single-family re-siding jobs take about 1 to 2 weeks of work once materials arrive." },
    ],
    sources: [S.lead, S.contract, S.c142a2],
    tags: ["siding", "home maintenance", "New England"],
  },

  // =====================================================================================================
  {
    slug: "how-to-choose-a-contractor-in-massachusetts",
    title: "How to Choose a Remodeling Contractor in Massachusetts: A Pre-Hire Checklist",
    seoTitle: "How to Hire a Remodeling Contractor in Massachusetts",
    description: "Check the HIC registration and CSL, get proof of insurance and a written contract with a deposit of no more than one-third. A Massachusetts pre-hire checklist.",
    excerpt: "A 10-step Massachusetts pre-hire checklist: HIC registration, the Construction Supervisor License, insurance, contract rules, the deposit limit and who pulls the permit.",
    answer: "Before you hire a remodeler in Massachusetts, look up their Home Improvement Contractor (HIC) registration and the Construction Supervisor License of whoever will pull your building permit, get a certificate of insurance, and insist on a written contract that lists the scope, start and completion dates, payment schedule and a deposit of no more than one-third of the price.",
    category: "Planning, permits & hiring",
    published: FIRST_COMMIT,
    modified: POSITIONING,
    image: `${PR}/home-addition-exterior-lynnfield-ma-03.webp`,
    photo: {
      alt: "Two-story addition framed beside a house with a tarp-covered roof in Lynnfield, MA, its upper story sheathed in green panels and its lower level still open framing",
      caption: "Framing for a two-story addition on our Lynnfield project. Structural work like this needs a building permit taken out by a Construction Supervisor License holder.",
      href: "/projects/home-addition-exterior-lynnfield-ma",
      hrefLabel: "See the Lynnfield project",
      place: LYNNFIELD,
    },
    related: {
      services: ["home-remodeling", "home-additions", "kitchen-remodeling", "bathroom-remodeling"],
      projects: ["home-addition-needham-ma", "home-addition-exterior-lynnfield-ma"],
      posts: ["do-you-need-a-permit-to-remodel-massachusetts", "kitchen-remodel-cost-massachusetts", "home-addition-cost-massachusetts"],
    },
    sections: [
      {
        id: "checklist", h: "What should you check before hiring a contractor in Massachusetts?", blocks: [
          { ol: [
            { t: "Look up the HIC registration.", d: "Contractors who remodel existing owner-occupied homes of one to four units must be registered with the state's Home Improvement Contractor program, run by the Office of Consumer Affairs and Business Regulation. HIC is a registration, not a license. The number must appear on the contractor's advertising, including its website, and on the contract. Look it up on Mass.gov's online license lookup." },
            { t: "Check the Construction Supervisor License.", d: "Structural work needs a building permit taken out by an individual who holds a Construction Supervisor License (CSL), issued by the state Board of Building Regulations and Standards. Ask whose CSL will be on your permit and look that person up too." },
            { t: "For a house built before 1978, ask for the lead-safe license.", d: "Work that disturbs painted surfaces beyond small thresholds, and any window replacement, must be done by a company with a Massachusetts Lead-Safe Renovation Contractor license." },
            { t: "Get a certificate of insurance.", d: "Ask for a certificate showing general liability coverage and, if the contractor has employees, workers' compensation, which Massachusetts requires of employers. Ask for it to come from the insurance agent so you know it's current." },
            { t: "Get a written contract.", d: "Massachusetts requires a written contract for home improvement work over $1,000. It should include both parties' names and addresses, the contractor's HIC number, the start and substantial completion dates, a detailed scope with materials, the total price and payment schedule, and who obtains the permits. Our [kitchen cost guide](/blog/kitchen-remodel-cost-massachusetts#accurate-estimate) shows what an itemized estimate should list." },
            { t: "Keep the deposit within the legal limit.", d: "The deposit can't be more than one-third of the total price, or the cost of special-order materials if that is greater." },
            { t: "Know your three-day cancellation right.", d: "If you sign the contract somewhere other than the contractor's place of business, such as at home, Massachusetts law generally gives you three business days to cancel." },
            { t: "Make sure the permit is in the contractor's name.", d: "The building permit should be taken out by the contractor's CSL holder. If you pull it yourself as the homeowner for work a contractor does, you generally lose access to the state's Home Improvement Contractor Guaranty Fund. Our [permit guide](/blog/do-you-need-a-permit-to-remodel-massachusetts#who-pulls) explains who pulls which permit." },
            { t: "Check references and real project photos.", d: "Ask for recent jobs like yours, with the town and year, and call those homeowners. Photos should show the contractor's own work." },
            { t: "Ask who runs the job every day.", d: "Know who is on site, who answers your questions, and which trades are subcontracted. Licensed plumbers, gas fitters and electricians pull their own permits." },
          ] },
        ],
      },
      {
        id: "red-flags", h: "What are the red flags when hiring a contractor?", blocks: [
          { table: {
            caption: "Red flags when hiring a home improvement contractor in Massachusetts",
            head: ["Red flag", "Why it matters"],
            rows: [
              ["You're asked to pull the permit yourself", "It shifts responsibility to you and generally removes Guaranty Fund protection."],
              ["A deposit above one-third of the price", "That exceeds the legal limit unless it covers special-order materials."],
              ["No HIC number on the website, truck or contract", "Massachusetts requires the registration number on advertising and contracts."],
              ["Cash only, or no written contract", "You lose the paper trail and the protections the contract law gives you."],
              ["Pressure to sign today", "A fair price is still fair next week. Take time to compare written estimates."],
              ["Photos without a town, a year or a reference", "You can't confirm the work is theirs."],
            ],
          } },
        ],
      },
      {
        id: "guaranty-fund", h: "What is the Home Improvement Contractor Guaranty Fund?", blocks: [
          { p: "It is a state fund that can reimburse homeowners who win a judgment against a registered contractor and can't collect it, up to a limit set by law. It isn't available if the contractor wasn't registered, or if the homeowner pulled the permit for the contractor's work. Mass.gov's [Home Improvement Contractor pages](https://www.mass.gov/info-details/hic-contractor-resources) explain the program." },
        ],
      },
      {
        // Not "How can you check Waterfront Construction?": until site.hic is set, the page must not invite a check
        // that its own checklist says we would fail (verification V3.3). licensingAnswer() adds the numbers once set.
        id: "about-publisher", h: "Who publishes this checklist?", blocks: [
          { p: `This checklist is published by ${site.name}, an owner-led general contractor based in Northborough, Massachusetts. ${licensingAnswer("MA")}` },
          { p: `${OWNER_LINE} You can read more [about Ernando](/about/ernando-nunes), see [our projects](/gallery), such as the [Needham addition](/projects/home-addition-needham-ma) and the [Lynnfield addition and exterior project](/projects/home-addition-exterior-lynnfield-ma), and read [what our clients say](/reviews). Our [kitchen](/services/kitchen-remodeling), [bathroom remodeling](/services/bathroom-remodeling) and [home additions](/services/home-additions) pages explain how we run each kind of job, and our [Northborough page](/service-areas/northborough) covers the town where we're based.` },
        ],
      },
      {
        id: "nh", h: "Hiring a contractor in New Hampshire?", blocks: [
          { p: "New Hampshire has no statewide general-contractor or home-improvement license. Building permits come from each town's building department, electricians and plumbers are licensed by the state, and the federal EPA renovation rule governs lead-safe work on pre-1978 homes. Massachusetts protections such as the Guaranty Fund don't apply there, so a clear written contract matters even more." },
        ],
      },
    ],
    faqs: [
      { q: "Does a general contractor need a license in Massachusetts?", a: "For remodeling an existing owner-occupied home, the company must be registered as a Home Improvement Contractor, and structural work needs a permit taken out by an individual who holds a Construction Supervisor License. Plumbers, gas fitters and electricians hold their own trade licenses." },
      { q: "How much deposit can a contractor ask for in Massachusetts?", a: "No more than one-third of the total price, or the cost of special-order materials if that is greater." },
      { q: "Do I need a written contract for a small job?", a: "Massachusetts requires one for home improvement work over $1,000. For smaller jobs, a written estimate that lists the scope and price is still a good idea." },
      { q: "Can I cancel a home improvement contract after signing?", a: "If you signed it away from the contractor's place of business, such as at home, Massachusetts law generally gives you three business days to cancel. Check the notice in the contract for the exact terms." },
    ],
    sources: [S.cmr18, S.cmr1802, S.c142a2, S.c142a17, S.contract, S.hic, S.lead, S.nh],
    tags: ["hiring a contractor", "Massachusetts law", "home improvement contracts"],
  },

  // =====================================================================================================
  {
    slug: "signs-you-need-new-windows",
    title: "6 Signs It's Time to Replace Your Windows",
    seoTitle: "6 Signs It's Time to Replace Your Windows (New England)",
    description: "Soft sills, fogged glass, sashes that drop or won't lock: how to check each window, what a repair can still fix, and the Massachusetts permit and lead rules.",
    excerpt: "A window-by-window check for rot, failed seals, worn hardware and leaks, how to decide between repair and replacement, and what changes in an older Massachusetts house.",
    answer: "Replacement is usually due when the sill or frame has rotted through, when a sash will not slide, hold its position or latch, or when the sealed glass in several windows has clouded between the panes. One clouded unit can often be swapped for new glass alone. Massachusetts towns generally require a permit, and pre-1978 houses need lead-safe work.",
    category: "Exteriors: siding & windows",
    published: SIX_POSTS_COMMIT,
    modified: "2026-12-24T20:00:00-05:00",
    image: `${PR}/home-addition-exterior-lynnfield-ma-13.webp`,
    photo: {
      alt: "Three new arched windows with factory labels still on, set into green sheathing with taped seams, Lynnfield, MA",
      caption: "Three arched units, labels still on, fastened into the taped sheathing of the Lynnfield addition before any trim or siding.",
      href: "/projects/home-addition-exterior-lynnfield-ma",
      hrefLabel: "See the Lynnfield project",
      place: LYNNFIELD,
    },
    related: {
      services: ["window-replacement", "door-installation"],
      projects: ["home-addition-exterior-lynnfield-ma"],
      posts: ["window-replacement-cost-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts", "signs-its-time-to-replace-your-siding"],
    },
    bandHeading: "Have your worst windows looked at",
    sections: [
      {
        id: "signs", h: "What are the signs your windows need replacing?", blocks: [
          { ol: [
            { t: "Soft wood at the sill or the bottom of the frame.", d: "Press an awl into the sill, the lower corners and the bottom rail. A shallow soft patch can be cut out or the sill replaced; if the tip sinks in across the frame, the window is done." },
            { t: "Cloudy glass you can't clean.", d: "Haze between the panes means the edge seal has let go. One such unit can take new glass; when many have clouded in aging frames, replace." },
            { t: "A sash that drops, sticks or won't latch.", d: "Balances, cords, pulleys and locks can usually be replaced. A warped sash, or a frame that keeps binding after adjustment, rarely repays the labor." },
            { t: "Cold air moving at the window.", d: "Run the back of your hand along the sash on a windy day. Worn weatherstripping or a failed seal at the wall costs less to fix than a new unit; drafts through single-pane glass or loose sashes are a reason to replace." },
            { t: "Frost or a lot of water on the room side of the glass.", d: "Cold glass meets humid air. Warmer glass and bath fans help." },
            { t: "Stains on the wall below, or rotted exterior trim.", d: "Water is getting around the unit at the sill or head. Replacement is the moment to flash the opening, lapped over the weather barrier." },
          ] },
        ],
      },
      {
        id: "repair-or-replace", h: "Should you repair or replace a window?", blocks: [
          { table: {
            caption: "Fix it or replace it: common window problems",
            head: ["What you find", "Can it be fixed?", "Replacement is the better call when"],
            rows: [
              ["Clouding in one insulated glass unit", "Yes, with a new glass unit", "Clouding is widespread, or the frame is failing as well"],
              ["Worn balance, cord, pulley or latch", "Yes, with new hardware", "Parts are no longer made, or the sash has warped"],
              ["Small soft area on the sill", "Usually, with a patch or a new sill", "The rot goes through the frame"],
              ["Air leaks", "Usually, with weatherstripping and sealant", "The glass is single-pane, or the units are badly worn"],
            ],
          } },
        ],
      },
      {
        id: "check", h: "How do you check your windows yourself?", blocks: [
          { ol: [
            { t: "Room by room on a cold day.", d: "Open, close and latch every sash; note the ones that drop, stick or won't lock." },
            { t: "Look at the glass.", d: "Mark units with haze between the panes or frost inside." },
            { t: "Probe the sills inside and out.", d: "Sunny and shaded walls wear sills differently, so check all four sides." },
            { t: "Walk the outside after a rain.", d: "Look for peeling paint, open joints in the trim and stains under the sill." },
            { t: "Write it down by window.", d: "A list by opening lets an estimator sort repairs from replacements and say which can wait." },
          ] },
        ],
      },
      {
        id: "cost", h: "What does it cost to replace the windows you flagged?", blocks: [
          { p: `As a regional yardstick, the 2025 Cost vs. Value report priced a ten-window double-hung job at ${$("vinylWindows")} for vinyl and ${$("woodWindows")} for wood in New England. The [window replacement cost guide](/blog/window-replacement-cost-massachusetts) breaks down what raises or lowers that number for each opening.` },
        ],
      },
      {
        // 25C end date (property placed in service after 2025-12-31): study/04 §8.5 — verify on irs.gov before next update
        id: "energy", h: "Will new windows lower your energy bills?", blocks: [
          { p: "Expect comfort first: warmer rooms near the glass, fewer drafts and wet sills. Fuel savings depend on how poor the old windows were and on the air sealing around the new ones, so we don't put a number on payback." },
          { p: "Windows installed in 2026 no longer qualify for the federal Section 25C credit; it stopped at the end of 2025." },
        ],
      },
      {
        id: "insert-vs-full-frame", h: "What's the difference between insert and full-frame replacement?", blocks: [
          { ul: [
            "Insert (pocket) replacement: the old sashes and stops come out and a new unit sits inside the existing frame. Trim and siding stay, it costs less, and the glass shrinks a little. It fits sound, dry, near-square frames.",
            "Full-frame replacement: everything comes out to the rough opening, so rot can be repaired, a sill pan and flashing go in and the gap is insulated. Use it when the frame or sill has rotted, or new siding is going on anyway.",
          ] },
          { figure: {
            src: `${PR}/home-addition-exterior-lynnfield-ma-14.webp`,
            alt: "New entry door in protective plastic, with flashing membrane at the sill and a wood form for the step, Lynnfield, MA",
            caption: "Sill flashing membrane under a new entry door on the Lynnfield project. A full-frame window opening is flashed at the sill in the same way.",
            href: "/projects/home-addition-exterior-lynnfield-ma",
            hrefLabel: "See the project",
            place: LYNNFIELD,
          } },
        ],
      },
      {
        id: "permits", h: "Do you need a permit to replace windows in Massachusetts?", blocks: [
          { p: "In most towns, yes, even for the same-size openings. The permit is often the short form, pulled by someone holding a Construction Supervisor License. New units have to satisfy the energy code, a bedroom escape window can't end up with a smaller opening, and glass close to doors, tubs and stairs has to be safety glass. In a local historic district, visible changes may need the commission's sign-off. Our [permit guide covers windows](/blog/do-you-need-a-permit-to-remodel-massachusetts#windows) in more depth." },
        ],
      },
      {
        id: "lead", h: "What if your house was built before 1978?", blocks: [
          { p: `Then even one replaced window counts as lead-safe work, however little paint comes off. In Massachusetts the firm needs a Lead-Safe Renovation Contractor license, with a certified renovator directing the work; in New Hampshire the federal EPA renovation rule applies. See ${LEAD_LINK}.` },
        ],
      },
      {
        id: "example", h: "What does a window installation look like on a real project?", blocks: [
          { p: "In Lynnfield, our [addition and exterior project](/projects/home-addition-exterior-lynnfield-ma) set three arched windows into the addition's taped sheathing, then trim and siding followed (top photo). We take [window jobs in Lynnfield](/services/window-replacement/lynnfield) and throughout our service area; the [window replacement page](/services/window-replacement) lists what is included." },
        ],
      },
    ],
    faqs: [
      { q: "Can I replace just the fogged glass instead of the whole window?", a: "Often, yes. When the frame and sash are still solid, a new insulated glass unit can be built to size for far less than a full window." },
      { q: "How long does window replacement take?", a: "For most homes, 1 to 3 days on site, more openings meaning more days. Custom-sized units are ordered first, and that wait comes before the install." },
      { q: "Are new windows eligible for a federal tax credit in 2026?", a: "No. The Section 25C credit only covered qualifying windows put in service by December 31, 2025." },
      { q: "Do replacement windows need a permit in Massachusetts?", a: "In most towns, yes, usually on the short form." },
    ],
    sources: [S.cvv, S.cvvData, S.lead],
    tags: ["windows", "home maintenance", "New England"],
  },

  // =====================================================================================================
  {
    slug: "vinyl-vs-fiber-cement-siding",
    title: "Vinyl vs. Fiber-Cement Siding: Which Is Better for a New England Home?",
    seoTitle: "Vinyl vs. Fiber Cement Siding: $17,590 vs. $20,678 in NE",
    description: `Fiber cement recovered ${pct("fiberCement")} of its cost at resale in New England, vinyl ${pct("vinylSiding")} (Cost vs. Value 2025). Cold, fire, upkeep and installation compared.`,
    excerpt: "Vinyl and fiber cement side by side for a New England house: first cost, resale, behavior in a freeze, painting, fire, how each is hung, and where cedar and engineered wood fit.",
    answer: `Pick fiber cement if you plan to stay, want the look of painted wood and care about fire and impact; pick vinyl if first cost and never painting matter most. In New England's 2025 Cost vs. Value numbers, a 1,250-square-foot re-side ran ${$("fiberCement")} in fiber cement, ${pct("fiberCement")} recovered at sale, and ${$("vinylSiding")} in vinyl, ${pct("vinylSiding")} recovered.`,
    category: "Exteriors: siding & windows",
    published: SIX_POSTS_COMMIT,
    modified: "2026-12-24T20:00:00-05:00",
    image: `${PR}/home-addition-exterior-lynnfield-ma-19.webp`,
    photo: {
      alt: "White vertical siding nearly finished around three arched windows and a new entry door on a home addition in Lynnfield, MA",
      caption: "Vertical siding nearly closed in around the three arched windows and the new entry door, Lynnfield.",
      href: "/projects/home-addition-exterior-lynnfield-ma",
      hrefLabel: "See the Lynnfield project",
      place: LYNNFIELD,
    },
    related: {
      services: ["siding", "fiber-cement-siding"],
      projects: ["home-addition-exterior-lynnfield-ma", "exterior-remodel-siding-deck"],
      posts: ["siding-replacement-cost-massachusetts", "signs-its-time-to-replace-your-siding", "5-remodels-that-add-the-most-home-value"],
    },
    bandHeading: "Price both materials on your own house",
    sections: [
      {
        id: "comparison", h: "How do vinyl and fiber-cement siding compare?", blocks: [
          { table: {
            caption: "Vinyl and fiber cement, feature by feature",
            head: ["What matters", "Vinyl", "Fiber cement"],
            rows: [
              ["Regional job cost, about 1,250 sq ft (New England, 2025)", $("vinylSiding"), $("fiberCement")],
              ["Share of cost recovered at sale", pct("vinylSiding"), pct("fiberCement")],
              ["In a hard freeze", "Turns brittle; a ball, ladder or snowblower can crack it", "Holds its shape; takes knocks better"],
              ["Paint", "None, ever; a wash now and then", "Repaint over the years; factory finishes have their own manufacturer warranty"],
              ["Near high heat", "Softens and can melt, for example beside a grill", "Noncombustible"],
              ["Water", "Can't rot, but water that slips behind it reaches the sheathing", "Resists rot if cut edges and clearances follow the instructions"],
              ["Handling", "Light; hung loose so it can move with temperature", "Heavy; more labor, special blades and dust control"],
              ["Appearance", "Wide color range; seams and plastic trim visible up close", "Reads as painted wood; any color you choose"],
              ["Suits", "A tight budget and an owner who never wants to paint", "A long stay, durability and resale"],
            ],
            note: `${CVV_CREDIT} The two cost rows are averages for one standard regional job, not a quote for your house.`,
          } },
        ],
      },
      {
        id: "money", h: "What does the price gap look like in dollars?", blocks: [
          { p: `On the benchmark job fiber cement cost ${diff("fiberCement", "vinylSiding")} more, about $${((CVV.fiberCement.job - CVV.vinylSiding.job) / 1250).toFixed(2)} more per square foot of wall. The report's resale estimate runs the other way: about ${money(Math.round(CVV.fiberCement.job * parseFloat(CVV.fiberCement.rec) / 1000) * 10)} of added value for fiber cement and about ${money(Math.round(CVV.vinylSiding.job * parseFloat(CVV.vinylSiding.rec) / 1000) * 10)} for vinyl. Those are regional averages; the paint cycles fiber cement will need are not in them.` },
        ],
      },
      {
        id: "vinyl", h: "When is vinyl the better choice?", blocks: [
          { p: `When the budget is fixed, nobody in the house wants to paint again, and the walls don't take regular knocks from kids, ladders or snow equipment. Vinyl was the cheaper benchmark job at ${$("vinylSiding")} and still recovered ${pct("vinylSiding")}. Panel thickness and the installer matter more than the brand: thin panels nailed tight wave in the sun and crack in the cold.` },
        ],
      },
      {
        id: "fiber-cement", h: "When is fiber cement worth the extra cost?", blocks: [
          { p: `When you expect to be in the house for years, want crisp painted-wood lines on an older New England house, or have a grill, a close neighbor or a wooded lot that makes fire resistance matter. It recovered ${pct("fiberCement")} of its cost in the 2025 data. Set money aside for repainting, and ask whether the boards come primed or factory-finished.` },
        ],
      },
      {
        id: "installation", h: "How is each material installed correctly?", blocks: [
          { ul: [
            "Underneath, both need the same system: a water-resistive barrier lapped from the bottom up and flashing at every opening and roof line. The cladding turns most of the rain; the barrier drains what gets past it.",
            "Vinyl expands and shrinks with temperature, so each nail sits in the middle of its slot with a little play under the head, and panels stop short of corners and channels to leave room to grow in summer.",
            "Fiber cement goes on with the fasteners and spacing its maker lists, held off roofs, decks and grade, with every field cut sealed or painted as directed.",
            "Cutting fiber cement throws respirable crystalline silica, which OSHA regulates in construction under 29 CFR 1926.1153; shears, or a saw with dust collection, keep it out of the air.",
          ] },
        ],
      },
      {
        id: "other-materials", h: "What about engineered wood and cedar shingles?", blocks: [
          { p: "Engineered wood weighs less than fiber cement, arrives primed or prefinished and is painted like wood; its clearances and a sound paint film decide how long it lasts. Cedar shingles are the traditional skin of many older houses here and suit them, but they ask for steady upkeep. The report doesn't price either, so get a separate number." },
        ],
      },
      {
        id: "example", h: "What does new siding look like on a real project?", blocks: [
          { p: "Our [Lynnfield addition and exterior project](/projects/home-addition-exterior-lynnfield-ma) used two profiles on one house: vertical siding on the new addition and horizontal lap on the main house's second floor." },
          { figure: {
            src: `${PR}/home-addition-exterior-lynnfield-ma-11.webp`,
            alt: "Upper story of a house in Lynnfield, MA with new white lap siding and black windows above a new front porch frame, in snow",
            caption: "Horizontal white lap and black windows on the second floor of the main house, Lynnfield, with snow on the ground.",
            href: "/projects/home-addition-exterior-lynnfield-ma",
            hrefLabel: "See the project",
            place: LYNNFIELD,
          } },
          { p: "Our [siding service](/services/siding) installs vinyl, fiber cement and engineered wood, including [siding in Lynnfield](/services/siding/lynnfield). For a house older than 1978, read the [lead section of our siding signs guide](/blog/signs-its-time-to-replace-your-siding#lead) before you pick a material; the [siding cost guide](/blog/siding-replacement-cost-massachusetts) shows how to scale these numbers to your walls." },
        ],
      },
    ],
    faqs: [
      { q: "Is fiber-cement siding worth it in Massachusetts?", a: `Often, for an owner who is staying. The 2025 New England figures show ${$("fiberCement")} for the benchmark job and ${pct("fiberCement")} recovered at sale, against ${$("vinylSiding")} and ${pct("vinylSiding")} for vinyl.` },
      { q: "Does vinyl siding crack in the cold?", a: "It can. Vinyl stiffens in a hard freeze, so a sharp hit on a cold morning may split a panel. Hanging it loose enough to move also keeps it from buckling in summer." },
      { q: "Which siding needs less maintenance?", a: "Vinyl: no paint, just an occasional wash. Fiber cement holds up well but needs a repaint every so often." },
    ],
    sources: [S.cvv, S.cvvData, S.lead],
    tags: ["siding", "vinyl siding", "fiber-cement siding", "New England"],
  },

  // =====================================================================================================
  {
    slug: "do-you-need-a-permit-to-remodel-massachusetts",
    title: "Do You Need a Permit to Remodel in Massachusetts?",
    seoTitle: "Do You Need a Permit to Remodel in Massachusetts? (2026)",
    description: "Additions, decks, re-siding and replacement windows generally need a building permit in Massachusetts; painting usually doesn't. Who pulls which permit and why.",
    excerpt: "Which remodeling projects need a building permit in Massachusetts, who pulls each permit, what varies by town, and how New Hampshire differs.",
    answer: "Usually, yes. Under the Massachusetts State Building Code, additions, decks, structural changes, re-siding, re-roofing and replacement windows generally need a building permit, and plumbing, gas and electrical work need separate permits pulled by licensed tradespeople. Purely cosmetic work, such as painting and flooring, typically doesn't. Your town's building department has the final word.",
    category: "Planning, permits & hiring",
    published: SIX_POSTS_COMMIT,
    modified: REWRITE,
    image: `${PR}/home-addition-needham-ma-progress-05.webp`,
    photo: {
      alt: "Mini excavator digging beside a colonial house in Needham, MA, next to a Waterfront Construction job sign",
      caption: "Site work for the front porch addition on our Needham, MA project.",
      href: "/projects/home-addition-needham-ma",
      hrefLabel: "See the Needham addition project",
      place: NEEDHAM,
    },
    related: {
      services: ["home-additions", "home-remodeling", "decks", "siding", "window-replacement", "kitchen-remodeling", "bathroom-remodeling"],
      projects: ["home-addition-needham-ma", "pool-deck-salem-nh"],
      posts: ["how-to-choose-a-contractor-in-massachusetts", "home-addition-cost-massachusetts", "deck-cost-massachusetts"],
    },
    sections: [
      {
        id: "code", h: "Which building code applies in Massachusetts?", blocks: [
          { p: "Massachusetts has one statewide building code, 780 CMR, now in its 10th edition and based on the 2021 International Codes. One- and two-family homes fall under its residential volume, based on the 2021 International Residential Code with Massachusetts amendments. Towns enforce the code; they don't write their own building code. What does vary by town is zoning, wetlands review, historic districts, septic rules, energy-code options, fees and paperwork." },
        ],
      },
      {
        id: "overview", h: "Which projects need a permit?", blocks: [
          { table: {
            caption: "Typical Massachusetts permits by project (confirm with your building department)",
            head: ["Project", "Building permit?", "Other permits and reviews"],
            rows: [
              ["Addition", "Yes, with plans", "Zoning; septic (Title 5) if adding bedrooms; Conservation Commission near wetlands; plumbing, gas and electrical permits"],
              ["Deck", "Yes for attached decks, and for most others", "Zoning setbacks; footing, framing and final inspections"],
              ["Re-siding", "Usually, often a short-form permit", "Lead-safe rules on pre-1978 homes; historic-district review where one applies"],
              ["Replacement windows and doors", "Usually, often a short-form permit", "Energy code, egress and safety glass; lead-safe rules for any window replacement in a pre-1978 home"],
              ["Re-roofing", "Usually", "Historic-district review where one applies"],
              ["Kitchen or bathroom remodel", "When walls or the structure change", "Moving plumbing, gas or wiring needs separate permits pulled by the licensed trades"],
              ["Painting, flooring, cabinets and counters replaced in place", "Usually not", "Lead-safe rules still apply to painted surfaces in pre-1978 homes"],
            ],
          } },
        ],
      },
      {
        id: "additions", h: "Do you need a permit for a home addition?", blocks: [
          { p: "Yes. An addition needs a building permit with construction drawings, and often structural engineering. Before the building permit, check zoning (setbacks, lot coverage, height and any special permit for a nonconforming house), septic capacity under Title 5 if you're adding bedrooms on a septic system, and Conservation Commission approval for work near wetlands. Many towns have also adopted the stretch or specialized energy code, which adds energy requirements. Our [Needham addition project](/projects/home-addition-needham-ma) shows the excavation and foundation stage of an addition. Our [home addition cost guide](/blog/home-addition-cost-massachusetts) covers what these add to the budget, and we build [home additions in Needham](/services/home-additions/needham) and across our service area." },
        ],
      },
      {
        id: "decks", h: "Do you need a permit for a deck?", blocks: [
          { p: "Attached decks need a building permit, and most freestanding decks do too. The building department typically inspects the footing holes, the framing and the finished deck. Footings must reach below the frost line, commonly 48 inches in Massachusetts; your building official confirms the local requirement. Zoning setbacks apply, and decks near wetlands may need Conservation Commission approval. See our [deck cost guide](/blog/deck-cost-massachusetts), our [deck service](/services/decks) and the framing stage of our [Salem, NH pool deck](/projects/pool-deck-salem-nh) below." },
          { figure: {
            src: "/images/projects/deck-salem-nh-before-04.webp",
            alt: "Pressure-treated joists framed around an above-ground pool before the decking was installed, Salem, NH",
            caption: "Deck framing on our Salem, NH pool deck: the stage a framing inspection looks at before decking goes on.",
            href: "/projects/pool-deck-salem-nh",
            hrefLabel: "See the Salem, NH deck project",
            place: SALEM_NH,
          } },
        ],
      },
      {
        id: "siding", h: "Do you need a permit to replace siding?", blocks: [
          { p: "Usually, yes. Most Massachusetts towns require a building permit for re-siding, often a short-form permit, taken out by a Construction Supervisor License holder. On a house built before 1978, removing painted siding or trim also falls under the lead-safe rules. See our [siding replacement cost guide](/blog/siding-replacement-cost-massachusetts) and [siding service](/services/siding)." },
        ],
      },
      {
        id: "windows", h: "Do you need a permit to replace windows or doors?", blocks: [
          { p: "Usually, yes, even when the new windows go in the same openings. Most towns require a building permit, often a short-form permit. New units must meet the energy code, a replacement in a bedroom's emergency escape opening must not make that opening smaller, and glass near doors, tubs and stairs must be safety glass. Any window replacement in a pre-1978 home falls under the lead-safe rules. See our [window replacement cost guide](/blog/window-replacement-cost-massachusetts) and [window replacement service](/services/window-replacement)." },
        ],
      },
      {
        id: "kitchens-baths", h: "Do kitchen and bathroom remodels need permits?", blocks: [
          { p: "A remodel that moves walls or changes the structure needs a building permit. Moving plumbing, gas or wiring needs separate permits: plumbing and gas permits pulled by a licensed plumber or gas fitter, and an electrical permit pulled by a licensed electrician. Replacing cabinets, counters, tile or fixtures in place is usually treated as finish work, though any plumbing in a contractor's remodel is still done by a licensed plumber. See our [kitchen remodel cost guide](/blog/kitchen-remodel-cost-massachusetts), [bathroom remodel cost guide](/blog/bathroom-remodel-cost-massachusetts), [kitchen remodeling service](/services/kitchen-remodeling) and [bathroom remodeling service](/services/bathroom-remodeling)." },
        ],
      },
      {
        id: "exempt", h: "What work usually doesn't need a permit?", blocks: [
          { ul: [
            "Painting and wallpaper.",
            "Flooring.",
            "Replacing cabinets and countertops in place, without moving plumbing, gas or electrical.",
            "Minor repairs.",
          ] },
          { p: "Lead-safe rules still apply to painted surfaces in pre-1978 homes even when no permit is needed. When in doubt, call your building department before work starts." },
        ],
      },
      {
        id: "who-pulls", h: "Who pulls the permit: you or your contractor?", blocks: [
          { p: "The building permit should be taken out by the contractor's Construction Supervisor License holder, whose license number goes on the permit, along with the company's Home Improvement Contractor registration number. Plumbers, gas fitters and electricians pull their own trade permits. Permit applications also ask for proof of workers' compensation coverage, and a Massachusetts home improvement contract should state who obtains the permits." },
          // V3.2: the first-person "we apply for the building permit" renders only once site.csl is set.
          { p: `Don't pull the permit yourself for work a contractor is doing. Homeowners who do generally lose access to the state's Home Improvement Contractor Guaranty Fund. ${hasCsl ? "On our jobs, we apply for the building permit and schedule the inspections, and we coordinate the licensed plumbers and electricians, who pull their own permits." : "Whoever you hire, the written contract should name who obtains each permit, and the building permit should carry the contractor's Construction Supervisor License number."} Our [pre-hire checklist](/blog/how-to-choose-a-contractor-in-massachusetts) covers what else to confirm before you sign.` },
        ],
      },
      {
        id: "local", h: "What varies from town to town?", blocks: [
          { ul: [
            "Zoning: setbacks, lot coverage, height and the rules for nonconforming houses.",
            "Conservation Commission review for work near wetlands, streams and rivers.",
            "Local historic districts, where exterior changes need the commission's approval.",
            "Board of Health review and Title 5 septic rules.",
            "Whether the town adopted the stretch or specialized energy code.",
            "Permit fees, application forms and online portals.",
          ] },
          { p: "Don't assume a neighbor's permit answer applies to your house. The building department and zoning office can tell you what applies to your lot." },
        ],
      },
      {
        id: "skip", h: "What happens if you skip a permit?", blocks: [
          { p: "Unpermitted work can complicate insurance claims and home sales, and a town can require finished work to be opened up for inspection or brought up to code. Fixing it later usually costs more than the permit would have." },
        ],
      },
      {
        id: "nh", h: "How do permits work in New Hampshire?", blocks: [
          { p: "New Hampshire has no statewide contractor license. Building permits come from each town's building department under the state building code, electricians and plumbers are licensed by the state, and the federal EPA renovation rule governs lead-safe work on pre-1978 homes. Requirements and fees vary by town, so check with the town's building department." },
        ],
      },
    ],
    faqs: [
      { q: "Can I pull the permit myself to save money?", a: "For work you do yourself, yes. When a contractor does the work, the contractor's Construction Supervisor License holder should pull it. Homeowners who pull the permit for a contractor's work generally lose access to the state's Guaranty Fund." },
      { q: "How long does a building permit take in Massachusetts?", a: "It varies by town and project. Simple short-form permits can be quick; additions with zoning or Conservation Commission review take longer. Your building department can tell you its current timing." },
      { q: "Do I need a permit to replace deck boards?", a: "Replacing boards in kind is often treated as a repair, but structural work, new stairs or new railings may need a permit. Ask your building department." },
      { q: "Do replacement windows need a permit even in the same openings?", a: "Usually, yes. Most Massachusetts towns require a building permit for replacement windows, often a short-form permit." },
    ],
    sources: [S.cmr18, S.c142a2, S.contract, S.hic, S.lead, S.nh],
    tags: ["building permits", "Massachusetts", "home remodeling"],
  },

  // =====================================================================================================
  {
    slug: "window-replacement-cost-massachusetts",
    title: "How Much Does Window Replacement Cost in Massachusetts?",
    seoTitle: "MA Window Replacement Cost: ~$2,200 per Window (2026)",
    description: `Ten vinyl double-hung windows averaged ${$("vinylWindows")} in New England and wood ${$("woodWindows")} (Cost vs. Value 2025). What moves the price per opening in Massachusetts.`,
    excerpt: "The 2025 New England benchmark for vinyl and wood windows, what raises or lowers the price of each opening, how to read a window estimate, and the permit and lead rules that come with the job.",
    answer: `The 2025 Cost vs. Value report from Remodeling magazine puts a ten-window job in New England (3-by-5-foot double-hungs) at ${$("vinylWindows")} in vinyl and ${$("woodWindows")} in wood. That works out to roughly ${perEach("vinylWindows", 10, 100)} to ${perEach("woodWindows", 10, 100)} an opening. Frame material, odd shapes, insert versus full-frame work and rot found behind the old trim decide where your house lands.`,
    category: "Cost guides",
    published: REWRITE,
    modified: "2026-12-24T20:00:00-05:00",
    image: `${PR}/home-addition-exterior-lynnfield-ma-18.webp`,
    photo: {
      alt: "Two-story addition in Lynnfield, MA with new white vertical siding on the upper story, three arched windows and bundles of siding staged in the yard",
      caption: "Arched windows trimmed in and white siding going up on the Lynnfield addition.",
      href: "/projects/home-addition-exterior-lynnfield-ma",
      hrefLabel: "See the Lynnfield project",
      place: LYNNFIELD,
    },
    related: {
      services: ["window-replacement"],
      projects: ["home-addition-exterior-lynnfield-ma"],
      posts: ["signs-you-need-new-windows", "do-you-need-a-permit-to-remodel-massachusetts", "5-remodels-that-add-the-most-home-value", "how-to-choose-a-contractor-in-massachusetts"],
    },
    bandHeading: "Get each of your windows priced",
    sections: [
      {
        id: "cost-table", h: "What do replacement windows cost in New England?", blocks: [
          { table: {
            caption: "Replacing ten windows: 2025 benchmark for the New England region",
            head: ["Frame", "Job the report prices", "Average for the whole job", "Roughly per opening", "Recouped at sale"],
            rows: [
              ["Vinyl", "Ten 3 × 5 ft double-hungs swapped for vinyl units", $("vinylWindows"), perEach("vinylWindows", 10), pct("vinylWindows")],
              ["Wood", "Ten 3 × 5 ft double-hungs swapped for wood units", $("woodWindows"), perEach("woodWindows", 10), pct("woodWindows")],
            ],
            note: `${CVV_CREDIT} Both figures are averages for a standard job across the region; they are a yardstick, and no one's quote. The per-opening column simply divides each total by ten.`,
          } },
          { p: "One window costs more per unit than a batch, because the trip, permit, staging and cleanup are paid once either way. We keep no published price list: each opening is measured and priced line by line after a free visit." },
        ],
      },
      {
        id: "drivers", h: "What moves the price of each window?", blocks: [
          { ul: [
            `Frame: vinyl is the low end. In the benchmark the wood job ran ${diff("woodWindows", "vinylWindows")} higher, about ${money(Math.round((CVV.woodWindows.job - CVV.vinylWindows.job) / 10 / 10) * 10)} an opening; unclad wood also needs exterior paint through our freeze-thaw winters.`,
            "Shape: arched heads, bays, bows and made-to-measure units cost more than a standard rectangle.",
            "Glass: double or triple glazing and low-E coatings, plus safety glass where the code requires it beside doors, tubs and stairs.",
            "Method: an insert keeps the old frame and trim and costs less; full-frame strips the opening so the sill, flashing and insulation can be redone. See [insert vs. full-frame](/blog/signs-you-need-new-windows#insert-vs-full-frame).",
            "Behind the trim: on older houses, years of meltwater off the sill can leave soft sills, jack studs or sheathing, which can only be priced once the old unit is out.",
            "Lead and reach: lead-safe practices on any pre-1978 house, and staging for upper floors or a steep yard.",
          ] },
        ],
      },
      {
        id: "estimate", h: "What should a window estimate spell out?", blocks: [
          { ul: [
            "Unit, frame, glass and method for every opening. Quotes with different methods price different jobs.",
            "A unit price or allowance for sill and framing repair, written before demolition.",
            "Sill pan or flashing, head flashing and the air seal around each unit.",
            "Inside and outside casing, painting, disposal, the permit, and lead-safe containment for houses older than 1978.",
          ], marker: "check" },
          { p: "Any home improvement job above $1,000 on an owner-occupied home needs a written contract under Massachusetts law, and the deposit may not exceed one-third of the total, or the cost of special-order materials such as custom windows when that is higher." },
        ],
      },
      {
        id: "permits-lead", h: "Does the price include a permit and lead-safe work?", blocks: [
          { p: "In most Massachusetts towns, yes. Replacements usually go through on a short-form building permit, and the new units must meet the energy code, keep bedroom escape openings full size and use safety glass where required. More in the [windows part of our permit guide](/blog/do-you-need-a-permit-to-remodel-massachusetts#windows)." },
          { p: `In a house built before 1978, any window swap is lead-safe work regardless of how little paint is disturbed, and in Massachusetts the company doing it needs its own Lead-Safe Renovation Contractor license; see ${LEAD_LINK}.` },
        ],
      },
      {
        // 25C end date: study/04 §8.5 — verify on irs.gov before next update
        id: "tax-credit", h: "Are there tax credits for new windows in 2026?", blocks: [
          { p: "Not federally. Section 25C, the Energy Efficient Home Improvement Credit, stopped applying to property placed in service after December 31, 2025. Ask your electric or gas utility about current programs before you sign." },
        ],
      },
      {
        id: "resale", h: "Do new windows pay back at resale?", blocks: [
          { p: `Only in part: in the 2025 New England data vinyl recovered ${pct("vinylWindows")} of its cost at sale and wood ${pct("woodWindows")}. The rest is daily use, with sashes that slide and lock and less cold air at the sill. Fuel savings depend on the old units and on how well the new ones are sealed in, so we give no payback figure.` },
        ],
      },
      {
        id: "timeline", h: "How long does a window job take?", blocks: [
          { p: "On site, a typical job runs 1 to 3 days, depending mostly on the number of openings. Made-to-size windows are built after the final measure, so that wait comes first." },
        ],
      },
      {
        id: "example", h: "Where have we installed new windows?", blocks: [
          { p: "The [Lynnfield addition and exterior job](/projects/home-addition-exterior-lynnfield-ma) set three arched units and an entry door into the new walls ahead of the siding (photo above). We take on [window replacement in Lynnfield](/services/window-replacement/lynnfield) and [in Westborough](/services/window-replacement/westborough), where a homeowner wrote this after new siding and windows:" },
          { testimonial: "Dave R." },
          { p: "The full scope is on our [window replacement service](/services/window-replacement) page." },
        ],
      },
    ],
    faqs: [
      { q: "Is it cheaper to replace all the windows at once?", a: "Per window, usually, since setup, staging and the permit are paid once. Doing the worst openings first is also common." },
      { q: "Should I choose vinyl or wood windows?", a: `On price, vinyl: ${$("vinylWindows")} against ${$("woodWindows")} for the ten-window benchmark job in 2025. Wood fits an older house and can be painted to match, but unclad exteriors need upkeep.` },
      { q: "How much does it cost to replace one window?", a: `It depends on size, frame, method and the opening, and a lone window still carries a full setup. Spread over ten, the 2025 benchmark comes to about ${perEach("vinylWindows", 10)} per vinyl window and ${perEach("woodWindows", 10)} per wood window.` },
    ],
    sources: [S.cvv, S.cvvData, S.lead],
    tags: ["windows", "remodeling costs", "Massachusetts"],
  },

  // =====================================================================================================
  {
    slug: "deck-cost-massachusetts",
    title: "How Much Does a New Deck Cost in Massachusetts?",
    seoTitle: "Deck Cost in Massachusetts: Composite vs. Wood (2026)",
    description: "A 16x20-foot deck averaged $25,817 with composite decking and $20,603 with wood in New England (Cost vs. Value 2025). What changes a Massachusetts deck's price.",
    excerpt: "New England benchmarks for composite and wood decks, what drives the price, Massachusetts permits and footings, and a pool deck we built in Salem, NH.",
    answer: `The 2025 Cost vs. Value figures for New England, from Remodeling magazine, price a 16-by-20-foot deck at ${$("compositeDeck")} with composite boards and ${$("woodDeck")} with pressure-treated wood boards, both framed in pressure-treated lumber. What pulls a Massachusetts deck away from those averages: its size and height, the stairs and railings, the footings and the board you walk on.`,
    category: "Cost guides",
    published: REWRITE,
    modified: "2026-12-24T20:00:00-05:00",
    image: "/images/projects/deck-salem-nh-02.webp",
    photo: {
      alt: "Deck with gray decking, a contrasting border and white railings wrapped around an above-ground pool, on a pressure-treated frame, Salem, NH",
      caption: "A deck we framed around an above-ground pool in Salem, NH.",
      href: "/projects/pool-deck-salem-nh",
      hrefLabel: "Salem, NH pool deck project",
      place: SALEM_NH,
    },
    related: {
      services: ["decks"],
      projects: ["pool-deck-salem-nh", "exterior-remodel-siding-deck"],
      posts: ["do-you-need-a-permit-to-remodel-massachusetts", "5-remodels-that-add-the-most-home-value", "how-to-choose-a-contractor-in-massachusetts"],
    },
    bandHeading: "Get your yard and deck plan priced",
    sections: [
      {
        id: "benchmark", h: "Two benchmark decks, side by side", blocks: [
          { table: {
            caption: "Two 16 × 20 ft decks priced by Cost vs. Value 2025 (New England)",
            head: ["Deck", "What the benchmark includes", "New England 2025 average", "Roughly per sq ft", "Resale value recouped"],
            rows: [
              ["Composite boards", "A 320 sq ft deck framed in pressure-treated lumber, with composite decking, a railing and stairs", $("compositeDeck"), perSqFt("compositeDeck", 320), pct("compositeDeck")],
              ["Pressure-treated boards", "The same 320 sq ft deck with pressure-treated decking, a railing and stairs", $("woodDeck"), perSqFt("woodDeck", 320), pct("woodDeck")],
            ],
            note: `${CVV_CREDIT} These are regional averages for a standard deck, not bids. The per-square-foot column is each job cost divided by 320 sq ft.`,
          } },
          { p: "Real decks rarely match the benchmark, so we price each one from a site visit and a drawing, part by part." },
        ],
      },
      {
        id: "under-the-boards", h: "What you are paying for under the boards", blocks: [
          { p: "Much of a deck's safety and labor sits below the surface." },
          { ul: [
            "Footings: in Massachusetts they commonly go 48 inches down, below the frost line, so frost can't heave the posts. Ledge, boulders and wet clay make each hole slower to dig.",
            "The ledger: a deck fastened to the house hangs on a ledger board that has to be flashed against water and bolted to the house framing. A freestanding deck skips the ledger but needs another row of posts and footings.",
            "Height: the higher the deck, the longer the posts, the more bracing, the more stair treads and the more guard rail.",
          ] },
          { p: "If a bid lists only square footage and a board type, ask how deep the footings go and how the deck attaches to the house." },
        ],
      },
      {
        id: "price-movers", h: "What else changes the price", blocks: [
          { ul: [
            "Shape: angles, curves, borders and a second level mean more cutting and framing than a plain rectangle.",
            "Decking: pressure-treated wood is the least expensive; composite and PVC cost more and skip the staining.",
            "Railings: wood, composite, aluminum and cable systems sit in very different price bands.",
            "Stairs and landings: each run adds stringers, treads and a railing of its own.",
            "Tearing out an old deck, plus lighting, built-in benches or privacy screens.",
          ] },
        ],
      },
      {
        id: "composite-or-wood", h: "Composite or pressure-treated: is the difference worth it?", blocks: [
          { p: `On the same 16 × 20 ft deck, composite cost ${diff("compositeDeck", "woodDeck")} more in the 2025 benchmark and won back more at resale: ${pct("compositeDeck")} against ${pct("woodDeck")}.` },
          { p: "The real trade is upkeep. Composite needs washing, not staining or sealing. Pressure-treated boards cost less on day one, but snow, ice and freeze-thaw cycles are hard on bare wood, and it needs cleaning and a new coat of stain or sealer every few years. Either way the frame is usually pressure-treated lumber, and it deserves as much attention as the boards." },
        ],
      },
      {
        id: "permits", h: "Permits and inspections for a Massachusetts deck", blocks: [
          { p: "Attached decks need a building permit, and so do most freestanding ones. The building inspector typically comes at three points:" },
          { ol: [
            { t: "Footing holes", d: "Checked for depth before any concrete goes in." },
            { t: "Framing", d: "Ledger, beams, joists and connectors, while everything is still in view." },
            { t: "Finished deck", d: "Decking, stairs and guards at the end of the job." },
          ] },
          { p: "Zoning setbacks from the property lines apply, and a lot near wetlands may need Conservation Commission approval first. Guards are required where the walking surface is more than 30 inches above the ground below. The [deck section of our permit guide](/blog/do-you-need-a-permit-to-remodel-massachusetts#decks) goes further." },
          { figure: {
            src: "/images/projects/deck-salem-nh-03.webp",
            alt: "Pressure-treated posts and beams supporting a deck frame beside an above-ground pool, Salem, NH",
            caption: "The pressure-treated posts and beams that carry the frame beside the pool, Salem, NH.",
            href: "/projects/pool-deck-salem-nh",
            hrefLabel: "Salem, NH project",
            place: SALEM_NH,
          } },
        ],
      },
      {
        id: "schedule", h: "When to start if you want the deck by summer", blocks: [
          { p: "For most decks the build itself runs about 1 to 2 weeks, depending on size and features. The permit, the footing inspection and material orders come first, and footings need unfrozen ground, so start the paperwork early." },
        ],
      },
      {
        id: "salem-nh", h: "A pool deck in Salem, New Hampshire", blocks: [
          { p: "The lead photo is a deck we built around an above-ground pool in Salem, NH. The [project page](/projects/pool-deck-salem-nh) shows pressure-treated joists framed around the pool, gray decking laid on an angle to follow the pool's edge, white railings and stairs. New Hampshire towns issue deck permits through their own building departments; more on our [deck work in Salem, NH](/services/decks/salem-nh)." },
          { p: "In Massachusetts we build decks out of [Northborough](/services/decks/northborough), where this client had a deck and a small addition built:" },
          { testimonial: "Priya S." },
          { p: "The [deck design and construction service](/services/decks) covers what we build." },
        ],
      },
    ],
    faqs: [
      { q: "Does a new deck add value when you sell?", a: `More than most bigger projects. In the 2025 New England figures, composite decks recouped ${pct("compositeDeck")} of their cost and wood decks ${pct("woodDeck")}, ahead of larger remodels such as major kitchens and additions.` },
      { q: "Can I re-deck over my existing frame?", a: "Only if the structure checks out. Sound footings, posts, joists and connectors, plus a ledger that is flashed and bolted, can take new boards and railings. Rot at the posts or joist ends, or a ledger without flashing or bolts, means rebuilding the frame first." },
      { q: "At what height does a deck need railings?", a: "Once the surface is more than 30 inches above the ground below, the residential code calls for guards, with a minimum height and a maximum opening between balusters. Any stair with four or more risers needs a handrail." },
    ],
    sources: [S.cvv, S.cvvData],
    tags: ["decks", "remodeling costs", "Massachusetts"],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
