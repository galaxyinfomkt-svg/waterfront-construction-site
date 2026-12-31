// Pillar content for the 10 service hubs (/services/{slug}) and the /services index.
// Audit 02 (§1–§4, §6), 08 §5.2–5.3, 09 AEO-H3/H5, 10 UX-H4, 01 L6; SERVICES-CITIES spec §3.
//
// Truth rules (IMPLEMENTATION.md §2) — read before editing:
// - General rules and code facts are stated as rules, never as company credentials. Never claim the
//   company holds a lead-safe license, EPA certification, warranty, brand certification or price range
//   until the owner supplies it (see OWNER INPUT notes).
// - Costs: only the cited Remodeling "Cost vs. Value" 2025 New England figures, labelled as regional
//   averages, and ONLY on siding, window-replacement, decks, kitchen-remodeling and bathroom-remodeling.
//   Door, additions, whole-home and both painting hubs carry no dollar figure at all (check-claims NO_CVV).
// - Legal/regulatory sentences follow design/FACTS-VERIFIED.md (lead ruling O10): only rows marked VERIFIED there are
//   stated as rules (R4, R8, R8c, R8d, R9, R9a, R14, R14a, R14b, R17, CONTRACT_ROW, basement egress). Rows that are
//   PARTLY or NOT VERIFIED (R4a exterior-door permit, R7b smoke/CO triggers, the "many towns" kitchen/bath permit
//   claim) are phrased as a general pointer to the town's building department, without numbers or legal claims.
//   Outside, the lead threshold is 20 square feet IN TOTAL (not per side), and the cleanup check is a visual one.
// - External links: only URLs that appear in the audit/study notes (they come from real searches).
// - Hub titles/H1s are region-level so they never duplicate the Northborough town pages (owner decision).
// - No "licensed" self-claims anywhere until site.hic is set.
// - No FAQ question or answer may appear on two hubs (R16): twins are reworded to their own scope, never copied.
import { services, PHOTO_CAPTIONS, TESTIMONIAL_SERVICES, type Service, type Photo, type Faq, type HubSlug, type ServiceSlug, hubServices } from "./services";
import { posts } from "./posts";
import { projects, type Project } from "./projects";
import { allCities, citySlug, testimonials, type City } from "./site";
import { hasCsl } from "./credentials";

export type Source = { label: string; url: string };
export type Table = { caption: string; head: string[]; rows: string[][]; note?: string };
export type Section = { id: string; nav: string; h2: string; intro?: string[]; table?: Table; bullets?: string[]; outro?: string[] };
export type HubFaq = Faq & { more?: { href: string; label: string } };
/** A row of the Remodeling 2025 Cost vs. Value report, New England division. `short` names the benchmark in the
 *  "At a glance" box, which lists each benchmark by name (never a synthesized min–max range, V3.5). */
export type Benchmark = { project: string; short: string; scope: string; jobCost: number; recouped: number };

export type ServiceContent = {
  slug: HubSlug;
  metaTitle: string; // without the brand (the root layout template appends " | Waterfront Construction")
  metaDescription: string;
  h1: string;
  summary: string; // answer-first, ≤ 60 words, visible under the H1 and used as Service.description in JSON-LD
  cardSummary: string; // one line for the /services index card
  noun: string; // "siding project", used in CTAs ("Planning a {noun}?"): must take the article "a"
  hero?: Photo; // real photo shown in the hero; undefined → text-only gradient hero (painting, whole-home)
  og?: { slug: string; alt: string }; // public/og/{slug}.jpg (1200×630: a real-photo crop, or the typographic card); undefined → default brand card
  intro: string[];
  sections: Section[]; // hub-specific modules (materials tables, code basics, …)
  cost: { h2: string; answer: string; benchmark?: Benchmark[]; drivers: string[]; guides: string[]; note?: string }; // note: one line under the Cost vs. Value table, in this hub's own words
  where?: string; // "Where we work" line of the "At a glance" box, in this hub's own words (Fase 2: no repeated sentence across hubs)
  bandHeading?: string; // heading of the mid-page estimate band (default "Tell us about your project")
  permitShort: string; // one-line permit answer for the "At a glance" box (Massachusetts)
  permits: { intro: string; table: Table; nh: string };
  // "Homes built before 1978" section. `full` = the ONE canonical copy of LEAD_SAFE_RULES (exterior-painting hub,
  // #lead-safe); other hubs show only their service-specific intro and link to it (V3.10: no repeated rule block).
  leadSafe?: { intro: string; full?: boolean };
  process: { steps: { step: string; detail: string }[] };
  faqs: HubFaq[]; // 6–10 service-specific, answer-first; unique across hubs (R16)
  related: HubSlug[]; // 3 or 4 hub slugs (spec §3)
  work?: { heading: string; note: string }; // specialty hubs: what the "Our work" photos do and do not show
  towns?: { heading: string; note: string; href: string; label: string }; // specialty hubs: the towns section, whose links are the parent service's town pages
  guides: string[]; // blog slugs; slugs that do not exist (yet) in lib/posts.ts are skipped at render time
  sources: Source[];
  reviewedOn?: string; // OWNER INPUT: ISO date the owner actually reviewed this page → shows "Reviewed by Ernando Nunes" + schema reviewedBy
};

// ---------- sources (URLs taken from the audit/study notes only) ----------
export const SOURCES = {
  cvv: { label: "Remodeling 2025 Cost vs. Value Report, New England (JLC / Zonda)", url: "https://www.jlconline.com/cost-vs-value/2025/new-england/" },
  cvvData: { label: "Cost vs. Value report data (free download)", url: "https://www.costvsvalue.com" },
  lead: { label: "Mass.gov: Lead-safe renovation for contractors", url: "https://www.mass.gov/info-details/lead-safe-renovation-for-contractors" },
  contract: { label: "Mass.gov: Home improvement contract requirements", url: "https://www.mass.gov/info-details/home-improvement-contract-requirements-details-and-sample-language" },
  c142a: { label: "M.G.L. c.142A §2: home improvement contracts", url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter142A/Section2" },
  hic: { label: "Mass.gov: Home Improvement Contractor program resources", url: "https://www.mass.gov/info-details/hic-contractor-resources" },
  cmr18: { label: "201 CMR 18.00: Home Improvement Contractor registration", url: "https://www.mass.gov/regulations/201-CMR-1800-registration-and-enforcement-of-home-improvement-contractor-program" },
} satisfies Record<string, Source>;

// Required Cost vs. Value credit line. // verify against jlconline before next update (exact wording + figures)
export const CVV_CREDIT = "© 2025 Zonda Media, a Delaware corporation. Complete data from the Remodeling 2025 Cost vs. Value Report can be downloaded free at www.costvsvalue.com.";
export const CVV_LABEL = "New England average, 2025";

// Remodeling 2025 Cost vs. Value, New England division (study/03-aeo-geo.md §10A). The 8 approved figures — the only ones.
// verify against jlconline before next update — figures AND scope wording.
const CVV = {
  vinylSiding: { project: "Vinyl siding replacement", short: "Vinyl siding, about 1,250 sq ft", scope: "Replace about 1,250 sq ft of siding with vinyl siding, including trim", jobCost: 17590, recouped: 92.7 },
  fiberCementSiding: { project: "Fiber-cement siding replacement", short: "Fiber-cement siding, about 1,250 sq ft", scope: "Replace about 1,250 sq ft of siding with fiber-cement siding, including trim", jobCost: 20678, recouped: 144.9 },
  vinylWindows: { project: "Vinyl window replacement", short: "Ten vinyl replacement windows", scope: "Replace ten 3 × 5 ft double-hung windows with vinyl windows", jobCost: 21922, recouped: 71.2 },
  woodWindows: { project: "Wood window replacement", short: "Ten wood replacement windows", scope: "Replace ten 3 × 5 ft double-hung windows with wood windows", jobCost: 27226, recouped: 69.7 },
  minorKitchen: { project: "Minor kitchen remodel, midrange", short: "Minor kitchen remodel (midrange)", scope: "A 200 sq ft kitchen: new cabinet fronts and hardware, laminate counters, sink and faucet, oven and cooktop, flooring and paint", jobCost: 28936, recouped: 134.3 },
  bath: { project: "Bathroom remodel, midrange", short: "Bathroom remodel (midrange)", scope: "Update a 5 × 7 ft bathroom: new tub with ceramic tile surround, fixtures, solid-surface vanity top and tile floor", jobCost: 27559, recouped: 90.5 },
  compositeDeck: { project: "Deck addition, composite", short: "16 × 20 ft composite deck", scope: "Add a 16 × 20 ft deck on a pressure-treated frame, with composite decking, railing and stairs", jobCost: 25817, recouped: 95.8 },
  woodDeck: { project: "Deck addition, wood", short: "16 × 20 ft pressure-treated wood deck", scope: "Add a 16 × 20 ft deck with pressure-treated decking, railing and stairs", jobCost: 20603, recouped: 79.1 },
} satisfies Record<string, Benchmark>;

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
/** "At a glance" cost line: each benchmark named, never a min–max range across different projects (V3.5). */
export const benchmarkGlance = (list: Benchmark[]) =>
  `${list.map((b) => `${b.short}: ${usd(b.jobCost)}`).join(" · ")} (${CVV_LABEL}, Remodeling Cost vs. Value). Larger or custom scopes cost more; see the cost table below.`;

// ---------- shared rule text (stated as rules; never as a company credential) ----------
const NH_NOTE = "New Hampshire has no statewide contractor license. Building permits come from each town's building department, and the federal EPA Renovation, Repair and Painting (RRP) rule governs lead-safe work on homes built before 1978.";
const NH_TRADES = "New Hampshire has no statewide contractor license. Building permits come from each town's building department, and plumbers and electricians need New Hampshire state licenses for their part of the work.";
const CSL_PERMIT = hasCsl
  ? "The contractor's Construction Supervisor License holder applies to the town's building department; we do this for our jobs."
  : "The contractor's Construction Supervisor License holder applies to the town's building department; the written contract must say who obtains each permit.";
/** First-person permit claims ("we apply for the permit", "we schedule the inspections") render only once site.csl is
 *  set (V1.4/V3.2). Until then every such string states the general Massachusetts rule instead. */
const weOr = (we: string, rule: string) => (hasCsl ? we : rule);
/** One-line permit answer for the /services "How we work" list (gated like every other permit claim). */
export const PERMITS_HOW = weOr(
  "We apply for the building permit and schedule inspections; plumbing, gas and electrical permits are pulled by those trades.",
  "In Massachusetts the contractor's Construction Supervisor License holder applies for the building permit, and the written contract must say who obtains each permit; plumbing, gas and electrical permits are pulled by those trades.",
);
const LEAD_ROW = (when: string) => ["Lead-safe renovation rules", when, "A contractor holding a Massachusetts Lead-Safe Renovation Contractor license, with a certified renovator directing the work."];
const CONTRACT_WHO = "The contractor, who must be registered with the state Home Improvement Contractor program.";
const CONTRACT_ROW = ["Written contract", "Home improvement work over $1,000 on an owner-occupied home in Massachusetts needs a written contract, and the deposit is limited.", CONTRACT_WHO];
// The same rule without a dollar figure, for the hubs that must carry none (door, additions, whole-home and painting hubs;
// check-claims NO_CVV bans any "$1,000"-style figure in their <main>). The threshold is on the linked mass.gov page.
const CONTRACT_ROW_PLAIN = ["Written contract", "Home improvement work on an owner-occupied home in Massachusetts needs a written contract above a set dollar amount, and the deposit is limited.", CONTRACT_WHO];
// R7b is PARTLY verified (Massachusetts names specific triggers, such as adding a bedroom): a pointer, not a rule.
const SMOKE_CO_ROW = ["Smoke and CO alarms", "Some remodels require bringing the home's smoke and carbon monoxide alarms up to current rules; your building department says whether yours does.", "Checked by the building inspector."];
const PERMIT_GUIDE = "/blog/do-you-need-a-permit-to-remodel-massachusetts";
const PERMIT_GUIDE_LABEL = "Massachusetts remodeling permits guide";

/** Rules for pre-1978 homes. Rendered in full ONLY on the canonical section LEAD_SAFE_HREF (exterior-painting hub);
 *  other pages give one service-specific sentence and link there (V3.10). Stated as rules only, never as a company credential. */
export const LEAD_SAFE_HREF = "/services/exterior-painting#lead-safe";
export const LEAD_SAFE_RULES = [
  "The rules cover paid renovation in homes built before 1978 that disturbs more than 6 square feet of painted surface per room inside, or more than 20 square feet in total outside, and any window replacement.",
  "In Massachusetts, the company doing that work must hold a Lead-Safe Renovation Contractor license from the Department of Labor Standards, with a certified renovator directing the work. This is separate from Home Improvement Contractor registration and the Construction Supervisor License.",
  "Before work starts, the homeowner receives the lead hazard information pamphlet.",
  "Work areas are contained with plastic sheeting, and open-flame burning or power sanding and planing without HEPA dust collection are not allowed.",
  "Cleanup uses HEPA vacuums and wet wiping, followed by a cleaning check before the area is reopened.",
  "Unless a test shows otherwise, painted surfaces in a pre-1978 home are treated as if they contain lead.",
];
export const LEAD_SAFE_OUTRO = "Ask any contractor for their lead-safe license number before work starts on a pre-1978 home. In New Hampshire, the federal EPA RRP rule applies instead.";

// ---------- per-service content (D10 order: outside the house, then inside) ----------
const CONTENT: ServiceContent[] = [
  // ===================== SIDING =====================
  {
    slug: "siding",
    metaTitle: "Siding Contractor in Massachusetts | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Vinyl, fiber cement and engineered-wood siding replaced with new trim, soffit and fascia. Owner-led crew from Northborough, MA. Free itemized estimate.",
    h1: "Siding Replacement & Installation in Central & Eastern Massachusetts",
    summary: "Re-siding done right starts with tear-off: the sheathing gets inspected and repaired, a weather barrier and flashing go on, then vinyl, fiber-cement or engineered-wood siding with trim, soffit and fascia. Waterfront Construction Inc, an owner-led Northborough, MA general contractor, does that full sequence. Most single-family re-siding jobs take about 1–2 weeks of work once materials arrive.",
    cardSummary: "Vinyl, fiber-cement and engineered-wood siding, with trim, soffit, fascia, house wrap and flashing.",
    noun: "siding project",
    og: { slug: "service-siding", alt: "White vertical siding and three arched windows on a home addition in Lynnfield, MA" },
    intro: [
      "Siding is the rain screen for your walls. A New England wall takes wind-driven rain off the ocean or the hills, snow that melts and refreezes against it, and hard summer sun on the south side, so the installation decides more than the brand: what is behind the panels, how each opening is flashed, and whether every nail goes where the manufacturer's instructions put it.",
      "A complete re-siding job runs in a fixed order: strip the old siding and trim, fix any soft sheathing, put on house wrap and flashing, then hang the new siding and finish the trim, soffit and fascia before the yard is cleaned up and the debris hauled off. Our Lynnfield job shows that order on a real house, from taped green sheathing on the addition and house wrap on the original second floor to white siding going up.",
    ],
    sections: [
      {
        id: "materials", nav: "Materials", h2: "Siding materials compared",
        intro: ["Five products cover most re-siding decisions around here. The dollar signs rank the material alone; on a real house, labor, trim detail and the repairs found during tear-off usually move the total more than the siding choice does."],
        table: {
          caption: "Siding options for New England houses, ranked against each other",
          head: ["Material", "Up-front cost", "Upkeep", "What to know in New England"],
          rows: [
            ["Vinyl", "$ (lowest)", "Rinse it off now and then; never needs paint", "Each panel has to hang loose on its nails so it can slide as it grows in July and shrinks in January. A hard knock in deep cold can crack it, and heat from a grill or sun bouncing off a neighbor's window can warp it."],
            ["Insulated vinyl", "$$", "Same care as plain vinyl", "A foam backer stiffens the panel so walls look flatter, and it adds a little insulation."],
            ["Fiber cement", "$$–$$$", "Needs repainting eventually; factory-finished boards go longer between coats", "The boards are heavy, which adds labor. Gaps to the roof, deck and grade must follow the maker's instructions. It stands up to fire better than vinyl or wood and takes a dent less easily than vinyl."],
            ["Engineered wood", "$$", "Comes prefinished; recoat it in time", "Weighs less than fiber cement. Every cut end needs sealing, and the required gaps must be kept, or the boards soak up water."],
            ["Cedar shingles or clapboards", "$$$", "Restain or repaint on a schedule", "The classic New England exterior, and the one historic district commissions often want to see kept."],
          ],
          note: "Before anything is ordered, the product line, profile and color get confirmed with you in writing.",
        },
      },
      {
        id: "behind-the-siding", nav: "Weather barrier", h2: "What goes behind the siding",
        intro: ["Whether the wall stays dry is decided by layers nobody sees once the job is done:"],
        bullets: [
          "A water-resistive barrier, either house wrap or sheathing panels with taped seams. Code requires one behind siding, because some wind-driven rain always gets past the panels and this layer sends it back down and out.",
          "Window and door flashing, lapped shingle-style over the barrier so anything that gets behind it runs toward the outside.",
          "Kick-out flashing at the bottom of every roof edge that dies into a wall. Leave it out and roof runoff pours behind the siding there, which is one of the most common places to find rotted sheathing and trim during a tear-off.",
          "A walk over the bare sheathing after the old siding is off, so soft or rotted boards are cut out and replaced while the wall is open.",
          "The gaps the manufacturer specifies between the siding and roofs, decks and the soil, so the bottom edge does not sit in water and wick it up.",
        ],
        outro: ["The Lynnfield addition photos catch this layer before it was covered: green sheathing panels with taped seams on the new walls, and house wrap over the original second floor."],
      },
    ],
    cost: {
      h2: "What does siding replacement cost in Massachusetts?",
      answer: "The closest public benchmark is Remodeling magazine's 2025 Cost vs. Value report. For New England it lists an average of $17,590 to re-side about 1,250 square feet in vinyl and $20,678 for the same area in fiber cement. A real quote follows the wall area, how many stories need staging, the amount of trim, and the repairs that show up once the old siding is off.",
      benchmark: [CVV.vinylSiding, CVV.fiberCementSiding],
      note: "Both rows are New England averages for one standard re-siding scope; they are not quotes from us.",
      drivers: [
        "Total wall area, and whether a second or third story means staging",
        "How much trim, soffit and fascia is replaced, and how detailed it is",
        "Rotted sheathing or trim that only shows once the old siding is off",
        "Tear-off and disposal, which grows when there is more than one old layer",
        "Lead-safe containment and cleanup when old painted surfaces on a pre-1978 house are disturbed",
        "The product, profile and color you pick",
      ],
      guides: ["siding-replacement-cost-massachusetts"],
    },
    where: "Our documented siding work is the Lynnfield, MA job, where both the addition and the original second floor were sided; we take re-siding work across Central and Eastern Massachusetts and southern New Hampshire from Northborough.",
    bandHeading: "Ask for an itemized re-siding estimate",
    permitShort: "Usually required: most Massachusetts towns want a building permit before a house is re-sided, often on a short form.",
    permits: {
      intro: "Homeowners are often surprised by how much paperwork re-siding carries. For a Massachusetts house:",
      table: {
        caption: "Re-siding a Massachusetts house: permits and rules",
        head: ["Permit or rule", "When re-siding triggers it", "Who is responsible"],
        rows: [
          ["Building permit", "Most towns in the state issue one for re-siding, often the same short form used for roofing and windows.", weOr(
            "The contractor's Construction Supervisor License holder files it with the town's building department, and we file it on our siding jobs.",
            "The contractor's Construction Supervisor License holder files it with the town's building department; the siding contract must state who obtains each permit.",
          )],
          ["Historic district review", "A house inside a local historic district usually needs the commission to approve exterior changes, siding included, before tear-off begins.", "You, as owner, submit the application; we can supply the product details and photos it asks for."],
          ["Lead-safe renovation rules", "A pre-1978 house where the siding or trim work disturbs more than 20 sq ft of painted exterior surface, counted in total.", "A firm licensed in Massachusetts as a Lead-Safe Renovation Contractor, with a certified renovator in charge of the work."],
          ["Written contract", "A re-siding job over $1,000 on an owner-occupied Massachusetts home must be in a written contract, and the law limits the deposit.", "The contractor, who has to be registered under the state's Home Improvement Contractor program."],
        ],
      },
      nh: "Siding a house over the line in New Hampshire works differently: the state does not license contractors, the permit comes from that town's building department, and on a house built before 1978 the federal EPA Renovation, Repair and Painting (RRP) rule sets the lead-safe requirements.",
    },
    leadSafe: { intro: "Old clapboards, corner boards and window trim often carry layers of paint from before 1978, and prying them off breaks that paint into dust and chips. On a pre-1978 house, re-siding that disturbs more than 20 square feet of painted exterior surface in total comes under the lead-safe renovation rules, and in Massachusetts only a firm with a Lead-Safe Renovation Contractor license may do it." },
    process: {
      steps: [
        { step: "Site visit and measuring", detail: "Walk all four sides, look at the trim and the roof edges, check where water has been getting in, and measure each wall. The visit ends with an itemized written estimate." },
        { step: "Contract, colors and ordering", detail: "Once the written contract is signed and you approve the color and profile, the siding, trim stock and accessories go on order." },
        { step: "Permit", detail: weOr("We file the building permit for the re-siding; how long the town takes to review it varies.", "The contractor's Construction Supervisor License holder files the re-siding permit, as the written contract states; how long the town takes to review it varies.") },
        { step: "Tear-off and sheathing repair", detail: "Old siding and trim are stripped, and any soft or rotted sheathing is replaced before the wall is closed." },
        { step: "House wrap and flashing", detail: "The water-resistive barrier goes on, flashing is lapped at every window and door, and kick-outs are set where roof edges meet the walls." },
        { step: "Siding, corners and trim", detail: "Starter, siding courses, corner boards and window and door trim, then the soffit and fascia at the eaves." },
        { step: "Haul-away and final look", detail: "Debris and old siding are hauled off (ask for a magnet sweep of the yard and driveway for stray nails), and you walk every elevation with us before the town's final inspection, where the town requires one." },
      ],
    },
    faqs: [
      { q: "How much does siding replacement cost in Massachusetts?", a: "For New England, the 2025 Cost vs. Value report from Remodeling magazine averages $17,590 for about 1,250 square feet of vinyl siding and $20,678 for fiber cement over the same area. Your number comes from your walls: area, height, trim and any rot behind the old siding. The site visit is free and the estimate is itemized.", more: { href: "#cost", label: "Siding cost benchmarks and price drivers" } },
      { q: "Is vinyl or fiber-cement siding better for a New England house?", a: "Installed correctly, either one lasts. Vinyl is cheaper and never needs paint, but a hard knock in deep cold can crack it. Fiber cement costs more and weighs more, handles fire and impact better, and will need repainting at some point. The 2025 Cost vs. Value data for New England shows fiber cement recovering more of its cost at resale, 144.9% against 92.7% for vinyl.", more: { href: "/blog/vinyl-vs-fiber-cement-siding", label: "Vinyl vs. fiber-cement siding guide" } },
      { q: "Should the old siding be removed or covered over?", a: "Take it off in nearly every case. With the old layer gone you can see the sheathing and replace bad boards, and the new house wrap and flashing can run continuously. Siding nailed over old siding buries whatever is wrong underneath." },
      { q: "Does re-siding a house in Massachusetts need a building permit?", a: "In most towns it does, usually on a short-form permit pulled by a Construction Supervisor License holder, and the written contract must say who obtains it. If your house sits in a local historic district, the commission may need to sign off before work starts.", more: { href: PERMIT_GUIDE, label: PERMIT_GUIDE_LABEL } },
      { q: "Is house wrap required behind new siding?", a: "It is. The building code calls for a water-resistive barrier behind siding, house wrap or a taped sheathing system. Water that slips past the siding runs down that layer and out, instead of soaking the sheathing." },
      { q: "What do lead-safe rules mean for re-siding an older house?", a: "If the house was built before 1978 and the job disturbs more than 20 square feet of painted exterior surface in total, the rules apply. In Massachusetts the contractor needs a Lead-Safe Renovation Contractor license, the work area is contained, open-flame burning and power sanding without HEPA dust collection are off the table, and cleanup is done with HEPA vacuums and checked before the area reopens.", more: { href: "#lead-safe", label: "Re-siding a pre-1978 house" } },
      { q: "Should I repair my siding or replace it?", a: "A repair is reasonable when only a few boards are damaged and the wall behind them is dry. Cracks, warping or loose panels across whole walls, or soft spots you can press in, point toward replacing it.", more: { href: "/blog/signs-its-time-to-replace-your-siding", label: "Signs it is time to replace your siding" } },
      { q: "Can new siding match an addition or the rest of the house?", a: "Usually. Matching works from the existing profile, the exposure of each course and the color; if that product is discontinued, siding an entire wall or the whole house keeps the look even. In Lynnfield, the addition and the original second floor were sided together, vertical siding on the addition and lap siding on the house." },
      { q: "Will new siding lower my energy bills?", a: "The siding itself insulates very little. What helps is the air sealing and new weather barrier that go on during the job, or insulated siding or rigid foam installed underneath. Ask at the estimate visit whether that extra layer makes sense on your walls." },
      { q: "What time of year can siding be installed in Massachusetts?", a: "Siding goes on in every season. Caulk, sealant and paint labels list a minimum application temperature, and vinyl gets brittle in hard cold, so the coldest days can hold up certain steps. Waiting for material often affects the start date as much as the weather does." },
    ],
    related: ["fiber-cement-siding", "window-replacement", "door-installation", "exterior-painting"],
    guides: ["siding-replacement-cost-massachusetts", "vinyl-vs-fiber-cement-siding", "signs-its-time-to-replace-your-siding", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    sources: [SOURCES.cvv, SOURCES.lead, SOURCES.contract],
  },

  // ===================== FIBER CEMENT SIDING (specialty hub of siding) =====================
  // Truth: the site says the company installs fiber cement (siding hub, vinyl-vs-fiber-cement guide). No published job names
  // fiber cement, so `work` and `towns` say so. No brand is named until the owner confirms which lines he installs.
  {
    slug: "fiber-cement-siding",
    metaTitle: "Fiber Cement Siding in Northborough, MA | Waterfront Construction",
    metaDescription: "Fiber cement siding in Northborough, MA, installed over new house wrap and flashing. Compare it with vinyl on cost and resale. Free itemized estimate.",
    h1: "Fiber Cement Siding Installation in Northborough, MA",
    summary: "Fiber cement gives you the look of painted wood in a board that does not burn and resists rot. Waterfront Construction Inc strips the old siding, repairs the sheathing, and hangs the boards over a new weather barrier for homeowners in Northborough and across Central and Eastern Massachusetts.",
    cardSummary: "Fiber-cement boards and trim over a new weather barrier: how it compares with vinyl on cost, resale and upkeep.",
    noun: "fiber cement siding project",
    og: { slug: "service-siding", alt: "White vertical siding and three arched windows on a home addition in Lynnfield, MA" },
    intro: [
      "Fiber cement is cement, sand and wood fiber pressed into boards. It comes as horizontal lap, shingle-look panels and vertical sheets with battens, either primed for paint or finished at the factory. People here usually ask about it when their clapboards keep peeling, when vinyl has cracked, or when they want crisp lines on an older house without the upkeep of cedar.",
    ],
    sections: [
      {
        id: "fiber-cement-vs-vinyl", nav: "Vs. vinyl", h2: "Fiber cement or vinyl: which one fits your house?",
        table: {
          caption: "How the two materials behave on a Massachusetts house",
          head: ["Question", "Fiber cement", "Vinyl"],
          rows: [
            ["What does winter do to it?", "It keeps its shape and handles knocks well", "It stiffens in deep cold, and a hard hit can crack it"],
            ["What about a grill or a close neighbor?", "Noncombustible", "Softens and can melt near high heat"],
            ["Will I have to paint?", "Yes, in time. Factory finishes go longer between coats", "No, only a wash now and then"],
            ["What does it weigh?", "Heavy boards, so more labor", "Light panels that go up faster"],
          ],
        },
        outro: ["If the budget is tight and you never want to paint again, vinyl is a sensible choice and we install it too. If you plan to stay, fiber cement is worth pricing."],
      },
      {
        id: "installation", nav: "Installation", h2: "What makes a fiber cement job last",
        intro: ["Most trouble with this material starts at an edge that stays wet. These are the details to look for on any crew's work:"],
        bullets: [
          "Boards held up off roofs, decks, steps and soil by the distance the maker's instructions give, so the bottom edge can dry after snow melts.",
          "Every cut end sealed or painted as directed before it goes on the wall.",
          "Nails of the type, length and spacing the maker lists, driven snug and into framing where required.",
          "Flashing over windows and doors, and a kick-out where a roof edge meets a wall.",
          "Cutting with shears or a saw with dust collection. The dust contains silica, which OSHA regulates on construction sites.",
        ],
      },
    ],
    cost: {
      h2: "What does fiber cement siding cost, and what comes back at resale?",
      answer: "In the 2025 Cost vs. Value report for New England, re-siding about 1,250 square feet averaged $20,678 in fiber cement and $17,590 in vinyl. At resale, fiber cement recovered 144.9% of its cost and vinyl 92.7%. Those are regional averages. Your price is written after we measure the walls.",
      benchmark: [CVV.fiberCementSiding, CVV.vinylSiding],
      note: "Regional averages for one standard job, not our prices. Future repainting is not included in either row.",
      drivers: [
        "Wall area, height and how much staging the house needs",
        "Lap, shingle or vertical boards, primed or factory-finished",
        "Corners, casings, soffit and fascia replaced along with the siding",
        "Layers to strip, and any soft sheathing found underneath",
      ],
      guides: ["vinyl-vs-fiber-cement-siding"],
    },
    where: "Northborough and the rest of our service area: Central and Eastern Massachusetts and southern New Hampshire.",
    bandHeading: "Get fiber cement priced for your walls",
    permitShort: "Usually needed for re-siding; confirm with your town's building department.",
    permits: {
      intro: "Changing to fiber cement is treated like any other re-siding job in Massachusetts.",
      table: {
        caption: "Paperwork for a fiber cement re-side in Massachusetts",
        head: ["Permit or rule", "When it applies", "Who handles it"],
        rows: [
          ["Building permit", "Most towns issue one for re-siding.", weOr("We file it with the town.", "The Construction Supervisor License holder named in the contract.")],
          ["Historic district approval", "Houses in a local historic district, before any tear-off.", "The homeowner applies; we can supply product details and photos."],
          ["Lead-safe rules", "Homes built before 1978, when more than 20 sq ft of painted exterior is disturbed.", "A firm with a Massachusetts Lead-Safe Renovation Contractor license."],
        ],
      },
      nh: "The permit comes from the town's building department, and the federal EPA lead rule covers homes built before 1978.",
    },
    process: {
      steps: [
        { step: "Measure and estimate", detail: "Each wall is measured, trim is counted, and you get a written, itemized price." },
        { step: "Choose the boards", detail: "Profile, exposure, texture and color are confirmed in writing before the order goes in." },
        { step: "Strip and repair", detail: "Old siding comes off and soft sheathing is replaced." },
        { step: "Wrap and flash", detail: "The new weather barrier goes on, lapped so water drains out." },
        { step: "Hang, seal and clean up", detail: "Boards, corners and trim go up, joints and cut ends are finished, and the debris leaves with us." },
      ],
    },
    faqs: [
      { q: "How much more does fiber cement siding cost than vinyl?", a: "On the 2025 New England benchmark, $3,088 more for about 1,250 square feet: $20,678 against $17,590. The boards are heavier and take more labor. Your own difference depends on wall area, height and trim.", more: { href: "/blog/siding-replacement-cost-massachusetts", label: "Siding cost guide" } },
      { q: "Does fiber cement siding add resale value?", a: "It ranked well in the 2025 Cost vs. Value data for New England, where the standard fiber cement job recovered 144.9% of its cost and vinyl recovered 92.7%. It is an average across the region, so treat it as a guide and not a promise for one house." },
      { q: "How often does fiber cement siding need paint?", a: "It depends on the finish, the sun on that wall and the paint. Primed boards are painted after installation. Factory-finished boards go longer before their first repaint. Follow the schedule in the product's own instructions." },
      { q: "Can fiber cement go over my old siding?", a: "We recommend taking the old siding off. That is the only way to see soft sheathing, and it lets the new weather barrier and flashing run without gaps." },
      { q: "Does fiber cement siding hold up in New England winters?", a: "Yes, when it is installed with the right gaps. It does not turn brittle in the cold the way vinyl does. Snow and meltwater sitting against an unsealed bottom edge are what cause damage, so clearances at decks, steps and roofs matter." },
      { q: "Can you side only one wall or an addition in fiber cement?", a: "Yes, it can be done. The new boards should match the exposure and lines of what is already on the house, and the joint between materials needs its own trim and flashing. We look at both during the estimate visit." },
    ],
    related: ["siding", "exterior-painting", "window-replacement"],
    guides: ["vinyl-vs-fiber-cement-siding", "siding-replacement-cost-massachusetts"],
    work: {
      heading: "Siding work we have photographed",
      note: "These photos come from our Lynnfield siding job. Our case study does not name the siding material, so use them to see the order of work: taped sheathing and house wrap first, windows next, then siding.",
    },
    towns: {
      heading: "Fiber cement siding in Northborough and every town we serve",
      note: "Each town below has its own siding page, and the material is chosen with you at the estimate. The siding job documented on this site is",
      href: "/projects/home-addition-exterior-lynnfield-ma", label: "our Lynnfield, MA project",
    },
    sources: [SOURCES.cvv, SOURCES.lead, SOURCES.contract],
  },

  // ===================== WINDOW REPLACEMENT =====================
  {
    slug: "window-replacement",
    metaTitle: "Window Replacement in Massachusetts | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Insert or full-frame replacement windows, flashed and insulated, about $2,200 per vinyl window in New England (Cost vs. Value 2025). Free itemized estimate.",
    h1: "Window Replacement in Central & Eastern Massachusetts",
    summary: "Insert or full-frame, each replacement window is set level, flashed, foamed and sealed, and the casing finished, by Waterfront Construction Inc, an owner-led Northborough, MA builder. Most window replacements take 1–3 days of installation, depending on the number of openings. Replacement units must not shrink bedroom escape openings, and they must meet the energy code for our climate.",
    cardSummary: "Replacement windows, insert or full-frame, flashed, insulated and sealed, with interior trim and casing.",
    noun: "window replacement project",
    og: { slug: "service-window-replacement", alt: "Three new arched windows with factory labels still on, set into green sheathing with taped seams on a home addition in Lynnfield, MA" },
    intro: [
      "A window that is failing tells you: cold air at the meeting rail, a milky haze trapped between the panes, a sash that binds or slides back down, frost on the inside glass, paint peeling and wood going soft at the sill. Fixing that is half product and half carpentry, because every new unit has to be shimmed, flashed, insulated and sealed into the opening, or the best glass on the market still leaks air and water.",
      "Our window work includes the interior side: casing, stops and any trim the old units leave behind. The photos here are from Lynnfield, where black windows, three of them arched-top, went into the addition's sheathing before any siding was hung, and the main house's second floor got new windows over fresh house wrap.",
    ],
    sections: [
      {
        id: "replacement-types", nav: "Insert or full-frame", h2: "Insert or full-frame replacement?",
        intro: ["A window can be replaced two ways, and what the old frame looks like once the stops come off usually makes the call."],
        table: {
          caption: "Insert (pocket) vs. full-frame window replacement",
          head: ["", "Insert (pocket) replacement", "Full-frame replacement"],
          rows: [
            ["What comes out", "Only the sashes; a new frame slides into the old one", "Everything, back to the framed rough opening"],
            ["Trim inside and out", "Normally left alone", "Taken off, then put back or replaced"],
            ["Glass you end up with", "A little less, since the new frame sits inside the old", "The same, or more if the opening is enlarged"],
            ["Water management", "Depends on the old frame staying sound, plus new sealant", "Fresh flashing laps into the wall's weather barrier"],
            ["Pick it when", "The old frame is square, solid and dry", "The frame is rotted or leaking, the size is changing, or the walls are being re-sided anyway"],
          ],
        },
      },
      {
        id: "frames", nav: "Frame materials", h2: "Window frame materials",
        table: {
          caption: "Window frames compared with each other",
          head: ["Frame", "Up-front cost", "Upkeep", "Notes"],
          rows: [
            ["Vinyl", "$", "Just cleaning; the color is set at the factory", "The usual replacement window; insulates well for what it costs."],
            ["Fiberglass", "$$", "Little; takes paint", "Moves with temperature at nearly the same rate as the glass, so seals stay tight through New England swings."],
            ["Wood", "$$$", "Repaint or restain on a schedule", "The traditional choice, and often the expected one on older and historic houses."],
            ["Clad wood", "$$–$$$", "Little outside; paint or stain the wood inside", "An aluminum or vinyl skin takes the weather, and the room side stays wood."],
            ["Composite", "$$", "Little", "A wood-fiber and resin blend that does not rot."],
          ],
        },
      },
      {
        id: "performance", nav: "Labels and code", h2: "Reading the label, and the code rules that come with new windows",
        bullets: [
          "U-factor is the rate of heat loss through the whole unit, frame included, and in a heating climate a lower number wins. The energy code sets the U-factor a replacement window must meet in our climate zone.",
          "Solar heat gain coefficient (SHGC) is the share of the sun's heat that gets through. Pick it window by window, according to which way each one faces.",
          "Low-E coatings and gas between the panes are what bring the U-factor down; each unit's NFRC sticker shows its rated figures, so leave those stickers on until the units have been checked.",
          // IRC R310.2.5 (2021 IRC, base of 780 CMR 51) replacement-window exemption — verify there is no 780 CMR 51 amendment before next update.
          "If a bedroom window is that room's emergency escape opening, its replacement cannot make the opening smaller: it must be the largest standard size that fits the existing frame or rough opening, in the same operating style or one with an equal or larger clear opening. Some insert units fail that test.",
          "Glazing beside doors, at tubs and showers, and along stairways has to be safety glass, tempered or laminated.",
          "On upper floors, a window with a low sill may call for fall protection such as a window opening control device.",
        ],
      },
    ],
    cost: {
      h2: "What does window replacement cost in Massachusetts?",
      answer: "Remodeling magazine's 2025 Cost vs. Value report gives a New England benchmark built on ten 3-by-5-foot double-hung windows: $21,922 on average in vinyl and $27,226 in wood. Your own figure follows how many openings you have and their sizes, insert or full-frame installation, the frame and glass package, and the trim work around each unit.",
      benchmark: [CVV.vinylWindows, CVV.woodWindows],
      note: "These are regional averages for ten standard double-hung units, not our prices; your quote is built from your own window count and sizes.",
      drivers: [
        "How many windows, and how big",
        "Insert or full-frame installation",
        "Frame material, glass package and exterior color",
        "Special shapes, such as arched or round tops",
        "Sill and frame rot, and new exterior trim",
        "Lead-safe work practices on pre-1978 houses, which cover every window replacement",
        "Interior casing and painting",
      ],
      guides: ["window-replacement-cost-massachusetts"],
    },
    where: "Our documented window work is in Lynnfield, MA, in both the new addition's walls and the old house's upper story; we replace windows anywhere in our Massachusetts and southern New Hampshire service area.",
    bandHeading: "Tell us how many windows are failing",
    permitShort: "Usually required: most Massachusetts towns issue a building permit for replacement windows.",
    permits: {
      intro: "New windows bring a permit and several code checks with them. For a Massachusetts house:",
      table: {
        caption: "Replacing windows in Massachusetts: permits and code",
        head: ["Rule", "When it applies to windows", "Who takes care of it"],
        rows: [
          ["Building permit", "Most towns ask for one when windows are replaced, often a short-form permit.", weOr(
            "The contractor's Construction Supervisor License holder applies at the building department, and we apply on our window jobs.",
            "The contractor's Construction Supervisor License holder applies at the building department; the window contract must spell out who obtains each permit.",
          )],
          ["Energy code", "Each replacement unit must meet the U-factor the energy code requires for the climate zone.", "Verified from the NFRC label on every unit."],
          ["Historic district review", "Where a local historic district commission exists, it often reviews window changes that can be seen from the street.", "The owner files with the commission; we can hand over the product specifications for the file."],
          ["Lead-safe renovation rules", "Every window replacement in a house built before 1978, no matter how little paint is disturbed.", "The installing firm needs a Massachusetts Lead-Safe Renovation Contractor license, with a certified renovator directing the job."],
          ["Written contract", "Replacing windows on an owner-occupied Massachusetts house for more than $1,000 calls for a written contract, and the deposit has a legal limit.", "The contractor, registered with the state's Home Improvement Contractor program."],
        ],
      },
      nh: "Windows on a New Hampshire house: there is no statewide contractor license there, the building permit is issued by each town's building department, and pre-1978 lead-safe work follows the EPA's Renovation, Repair and Painting rule (RRP), a federal standard.",
    },
    leadSafe: { intro: "Painted sashes and jambs are a classic source of lead dust in older houses, because every time a sash slides it grinds the paint along the stops. For that reason any window replacement in a pre-1978 house is covered by the lead-safe renovation rules, however small the painted area, and Massachusetts reserves that work for firms licensed as Lead-Safe Renovation Contractors." },
    process: {
      steps: [
        { step: "Opening-by-opening survey", detail: "Every window is opened and closed, sills and jambs are probed for soft wood, and each opening is measured. Bring questions on styles, glass and grilles. You leave with an itemized written estimate." },
        { step: "Factory order", detail: "Replacement windows are normally built to order for your openings, so the installation date waits on the manufacturer's delivery date." },
        { step: "Permit", detail: weOr("We pull the window permit in towns that require one.", "In towns that require a window permit, the contractor's Construction Supervisor License holder pulls it, as the written contract states.") },
        { step: "Taking out the old units", detail: "Sashes alone, or the whole unit down to the framing, come out depending on whether the job is insert or full-frame." },
        { step: "Setting the new window", detail: "Each unit is shimmed level and square, flashed, insulated in the gap around the frame without bowing the jambs, and sealed." },
        { step: "Casing and operation check", detail: "Inside casing and outside trim go on, debris leaves the house, and together we open, close and lock every sash and look at each one." },
      ],
    },
    faqs: [
      { q: "How much does window replacement cost in Massachusetts?", a: "The 2025 Cost vs. Value figures for New England (Remodeling magazine), for ten 3-by-5-foot double-hung windows, are $21,922 in vinyl and $27,226 in wood. Your price is set by the number of windows, their sizes, the frame material and the installation method, and the estimate after a free visit lists each one.", more: { href: "#cost", label: "Window cost benchmarks and what moves them" } },
      { q: "Should I choose insert or full-frame replacement windows?", a: "Go with insert units when the old frames are square, solid and dry; your trim stays and the cost is lower. Go full-frame when the frame is rotted or leaking, when the size is changing, or when the walls are being re-sided, since the new flashing can then lap into the weather barrier." },
      { q: "Are triple-pane windows worth it in Central Massachusetts?", a: "In some houses. A third pane cuts heat loss and street noise, but the units cost more and weigh more, which matters for sash balances and hardware. A carefully installed double-pane window with low-E glass suits many homes here; put the NFRC labels side by side and compare U-factors first." },
      { q: "Is a building permit required for replacement windows in Massachusetts?", a: "In most towns, yes, often on a short form, with a Construction Supervisor License holder as the applicant. Historic district commissions, where a town has one, may also have to approve windows that are visible from the street.", more: { href: PERMIT_GUIDE, label: PERMIT_GUIDE_LABEL } },
      { q: "Can just a foggy glass unit be replaced?", a: "Often it can: a fogged insulated glass unit, or the sash holding it, can be swapped while the frame stays, provided the frame is sound and the maker still supplies parts. When several windows are failing or the frames are rotting, replacing the whole window usually pays off better." },
      { q: "Why does every window in a pre-1978 house fall under lead rules?", a: "Because federal and Massachusetts lead-safe rules name window replacement in a pre-1978 home specifically, with no minimum area. The firm doing it must hold a Massachusetts Lead-Safe Renovation Contractor license and contain the work, clean up with HEPA equipment, and pass a cleaning check before the room is used again.", more: { href: "#lead-safe", label: "Windows in pre-1978 houses" } },
      { q: "How long does window replacement take?", a: "Count on 1–3 days of installation for most window replacements, depending on how many openings there are. Because the units are usually built to order, the start date follows the manufacturer's delivery." },
      { q: "Will my interior trim be kept?", a: "An insert replacement normally leaves the inside trim where it is. A full-frame replacement removes it, and it is either put back or replaced, matched to your existing casing or upgraded if you want a change." },
      { q: "Do new windows really save energy?", a: "Swapping out single-pane or failed double-pane units cuts heat loss and drafts. The size of the saving depends on what comes out, how carefully the new units are sealed in, and how tight the rest of the house is, which is why we do not quote a savings number.", more: { href: "/blog/signs-you-need-new-windows", label: "Signs it is time to replace your windows" } },
    ],
    related: ["door-installation", "siding", "exterior-painting"],
    guides: ["window-replacement-cost-massachusetts", "signs-you-need-new-windows", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    sources: [SOURCES.cvv, SOURCES.lead, SOURCES.contract],
  },

  // ===================== DOOR INSTALLATION =====================
  // Scope is what lib/services.ts lists (entry and patio doors); storm and interior doors are not offered (owner item O2).
  // No timeline numbers and no cost figure: neither is documented for doors.
  {
    slug: "door-installation",
    metaTitle: "Entry & Patio Door Replacement in MA | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "New entry and patio doors set with sill flashing and weatherstripping by an owner-led Northborough contractor. Call (508) 816-2726 for a free estimate.",
    h1: "Entry & Patio Door Installation in Central & Eastern Massachusetts",
    summary: "Waterfront Construction Inc, the owner-led general contractor out of Northborough, MA, installs and replaces entry doors and sliding or hinged patio doors. Every threshold gets a sill pan or flashing underneath, weatherstripping closes all four sides, then trim goes on. Our Lynnfield case study shows the membrane at a new entry door's sill before its step went in.",
    cardSummary: "Entry doors and sliding or hinged patio doors, with a sill pan, flashing, weatherstripping and trim.",
    noun: "door project",
    og: { slug: "service-door-installation", alt: "New entry door in protective plastic, with flashing membrane at the sill and a wood form for its step, on a home addition in Lynnfield, MA" },
    intro: [
      "A door is the one part of the wall that moves every day, and it still has to shed water at the threshold and stop air at the head, the hinge side and the latch side. Daylight at the corners, a deadbolt you have to force, a slab that rubs after a wet week or a sill a screwdriver sinks into all mean the door, its frame or the framing below needs work.",
      "We set entry doors and sliding or hinged patio doors complete with the sill pan or flashing, weatherstripping and trim each opening calls for. The door shown here is the side entry on the Lynnfield addition: membrane wrapped over the sill first, a wood form built in front for the step, and the siding brought in around the casing afterward.",
    ],
    sections: [
      {
        id: "doors", nav: "Entry and patio doors", h2: "Entry and patio doors: the main choices",
        bullets: [
          "Entry doors: fiberglass shrugs off dents and can be grained to look like wood; steel is stiff and inexpensive; real wood has the traditional look and needs refinishing on a cycle.",
          "Patio doors: a slider keeps furniture space because nothing swings into the room; a hinged French pair opens the whole width.",
          "Most replacements are prehung, meaning door and frame arrive as one unit; that lets the new sill be flashed properly, which a slab hung in an old frame cannot do.",
        ],
      },
      {
        id: "threshold", nav: "Sill and flashing", h2: "What keeps water out at the threshold",
        bullets: [
          "A sill pan or flashing membrane sits under each exterior threshold, turned up at the back and ends, so any water that gets under the door runs back outside; weatherstripping then closes the gap on every side of the slab.",
          "At the jambs and the head, flashing laps into the wall's weather barrier in shingle order, top pieces over bottom, so water heads out of the wall.",
          "Rot at the sill, the bottom of the jambs or the subfloor below is cut out and repaired before the new unit goes in.",
          "The door is shimmed at the hinges and latch so the margins around the slab stay even and the latch meets the strike without lifting.",
        ],
        outro: ["In the Lynnfield photos the membrane at the sill is visible under the new entry door, before the step was framed."],
      },
    ],
    cost: {
      h2: "What does door installation cost in Massachusetts?",
      answer: "There is no published price range from us for doors, and no published benchmark we rely on: what a door job costs comes down to the door you choose, whether the opening exists or has to be cut, how sound the frame and sill are, and the trim and painting around it. Each opening is looked at before the itemized estimate is written.",
      drivers: [
        "How many doors are being replaced",
        "Entry or patio unit, and its width and height",
        "The slab material, glass and lockset",
        "An existing opening or a newly cut one, and the state of the frame and sill",
        "Repairing rot at the sill and the foot of the jambs",
        "Outside trim, inside casing and paint",
        "Lead-safe containment and cleanup when the door work on a pre-1978 house reaches the rule's thresholds",
      ],
      guides: [],
    },
    where: "Our documented door work is the side entry on the Lynnfield, MA addition; we install entry and patio doors across the central and eastern parts of the state and into southern New Hampshire.",
    bandHeading: "Tell us which door needs replacing",
    permitShort: "Replacing an exterior door may need a building permit; your town's building department decides for your job.",
    permits: {
      intro: "A door swap has fewer permit steps than an addition, but a handful of rules still apply. For a door on a Massachusetts house:",
      table: {
        caption: "Door work in Massachusetts: permits and rules",
        head: ["Requirement", "Does it touch a door job?", "Who covers it"],
        rows: [
          ["Building permit", "An exterior door replacement may need one; the town's building department decides for each job.", weOr(
            "When one is needed, the Construction Supervisor License holder working for the contractor submits it, and we submit it for our door jobs.",
            "When one is needed, the Construction Supervisor License holder working for the contractor submits it; the door contract must name who obtains each permit.",
          )],
          ["Safety glazing", "Any glass in a door, or in a sidelite next to it, has to be safety glazing (tempered or laminated).", "Checked against the product specifications for the door."],
          ["Historic district review", "A local historic district commission may want to review a new front or side door the street can see.", "The homeowner applies to the commission; we can pass along the door's specifications."],
          ["Lead-safe renovation rules", "A pre-1978 house where the door work disturbs more than 6 sq ft of painted surface in a room inside, or more than 20 sq ft in total outside.", "A Massachusetts-licensed Lead-Safe Renovation Contractor, with a certified renovator leading the work."],
          ["Written contract", "Above a set dollar amount, door work on an owner-occupied Massachusetts home needs a written contract, with a limit on the deposit.", "The contractor, whose registration with the state Home Improvement Contractor program is required."],
        ],
      },
      nh: "For a door on a New Hampshire house: the state issues no general contractor license, each town's building department handles permits, and in homes built before 1978, work that disturbs lead paint falls under federal lead rules, the EPA's RRP (Renovation, Repair and Painting) rule.",
    },
    leadSafe: { intro: "Cutting out an old door frame means sawing and prying through painted casing, jambs and stops, and on a house built before 1978 that paint may contain lead. A door, unlike a window, is not covered automatically: a door replacement in a pre-1978 home comes under the lead-safe renovation rules (454 CMR 22.00) only when it disturbs more than 6 square feet of painted surface in the room or more than 20 square feet in total outside." },
    process: {
      steps: [
        { step: "Looking at each opening", detail: "Each door is swung and latched, the sill and jamb bottoms are checked for soft wood, and the opening is measured while you talk through style, glass and swing. An itemized written estimate follows." },
        { step: "Ordering the unit", detail: "Doors are generally ordered to the size of your opening, so installation is booked around delivery." },
        { step: "Permit", detail: weOr("If the town requires a permit for the door, we obtain it.", "If the town requires a permit for the door, the contractor's Construction Supervisor License holder obtains it, under the terms of the written contract.") },
        { step: "Tear-out and sill repair", detail: "The old slab and, when needed, the whole frame come out, and any rotted wood at the sill or subfloor is rebuilt." },
        { step: "Pan, then the door", detail: "The pan or flashing membrane is laid first; the unit then goes in level, plumb and square, is shimmed and fastened through the jambs, and sealed to the flashing." },
        { step: "Seal, trim and test", detail: "Weatherstripping and the threshold are adjusted until the door closes tight all around, casing and exterior trim are installed, and we open, close and lock the door with you." },
      ],
    },
    faqs: [
      { q: "How much does a new entry or patio door cost?", a: "No price range for doors is published on this site. Your total depends on the door, on whether the opening exists or must be cut, on the condition of the frame and sill, and on the trim; after a free visit you receive an itemized estimate.", more: { href: "#cost", label: "What drives the cost of a door" } },
      { q: "What's the difference between sliding and hinged patio doors?", a: "A slider glides one panel past a fixed one, so no floor space is lost to a swing. A hinged French door opens out of the way and gives you the whole width. Underneath, both need a sill pan, flashing and weatherstripping that seals." },
      { q: "How is a door sill flashed?", a: "Before the unit goes in, a sill pan or membrane is laid across the opening and turned up at the back and the ends, so water that gets under the threshold runs out instead of into the floor framing. The weatherstripping closes the rest. Our Lynnfield photos show the membrane under the new entry door before the step was built.", more: { href: "/projects/home-addition-exterior-lynnfield-ma", label: "Lynnfield addition and exterior case study" } },
      { q: "Fiberglass, steel or wood: which entry door should I choose?", a: "Fiberglass resists dents and can pass for wood, steel is strong for the money, and wood gives the traditional look in exchange for refinishing. Choose by the look you want, how much sun and driven rain hit that side of the house, and how much upkeep you will actually do." },
      { q: "Can a door be replaced at the same time as the windows?", a: "It can. Doing the doors with the windows keeps the flashing, trim and paint on one crew and one schedule.", more: { href: "/services/window-replacement", label: "Window replacement" } },
      { q: "Will my town want a permit for a new exterior door?", a: "Possibly. The building department in your town decides whether your door replacement needs a building permit, and when it does, a Construction Supervisor License holder takes it out. In a local historic district, a door change the street can see may also need the commission's approval.", more: { href: `${PERMIT_GUIDE}#windows`, label: "Permits for windows and doors" } },
      { q: "When do lead-safe rules apply to replacing a door in an older home?", a: "Only past a certain amount of disturbed paint. In a pre-1978 house, a door replacement is covered when it disturbs more than 6 square feet of painted surface in the room or more than 20 square feet in total outside, which cutting out a painted frame and its casing can do. Window replacements, by contrast, are always covered.", more: { href: LEAD_SAFE_HREF, label: "Lead-safe rules that apply to door work" } },
      { q: "How long does door installation take?", a: "It varies with the number of doors and what each opening reveals once the old unit is out; the schedule comes with your estimate. Doors are usually ordered to size, so delivery also sets the date." },
      { q: "Can a new door go where there was none?", a: "Yes. In Lynnfield a side entry door went into the new addition, flashed at the sill before its step was built. Cutting a new opening into an existing wall means new framing, including a header over the door, so check with your town's building department about the permit." },
    ],
    related: ["window-replacement", "siding", "exterior-painting"],
    guides: ["signs-you-need-new-windows", "do-you-need-a-permit-to-remodel-massachusetts"],
    sources: [SOURCES.lead, SOURCES.contract],
  },

  // ===================== DECKS =====================
  {
    slug: "decks",
    metaTitle: "Deck Builder in Massachusetts & NH | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Composite and pressure-treated decks on footings below the frost line, railings and stairs included. A 16x20 composite deck averaged $25,817 in New England.",
    h1: "Deck Design & Construction in Central & Eastern MA and Southern NH",
    summary: weOr(
      "Based in Northborough, MA, owner-led general contractor Waterfront Construction Inc designs and builds decks in composite and pressure-treated wood, with their railings and stairs, pool decks included, and takes care of the building permit and inspections. A typical deck is built in about 1–2 weeks. Case study: a pool deck in Salem, NH.",
      "Based in Northborough, MA, owner-led general contractor Waterfront Construction Inc designs and builds decks in composite and pressure-treated wood, with their railings and stairs, pool decks included, set on footings below the frost line and framed to code. A typical deck is built in about 1–2 weeks. Case study: a pool deck in Salem, NH.",
    ),
    cardSummary: weOr(
      "Composite and pressure-treated wood decks, railings, stairs and pool decks, with permits and inspections.",
      "Composite and pressure-treated wood decks, railings, stairs and pool decks, framed to code with the town's inspections.",
    ),
    noun: "deck project",
    og: { slug: "service-decks", alt: "Pool deck with gray decking and white railings around an above-ground pool in Salem, NH" },
    intro: [
      "Most of what keeps a deck safe is hidden once the boards go down: concrete footings set below frost, a ledger flashed against the house and bolted through, corrosion-resistant hangers rated for treated lumber, and guard posts fastened so they hold when someone leans on the rail. Ask about each one at the estimate.",
      "In New England, frost lifts footings that stop short of the required depth, and snowmelt against the house wall finds any gap in the ledger flashing. Our Salem, NH job is a deck built around an above-ground pool: pressure-treated posts, beams and joists, gray boards with a picture-frame border cut to follow the pool wall, and white railings with black balusters.",
    ],
    sections: [
      {
        id: "materials", nav: "Materials", h2: "Decking materials compared",
        table: {
          caption: "Decking boards side by side (relative cost)",
          head: ["Board", "Cost to buy", "Care over the years", "Good to know"],
          rows: [
            ["Pressure-treated pine", "$", "Wash it, then stain or seal it again every few years", "The cheapest board; as it dries it tends to check, split and cup."],
            ["Cedar", "$$", "Needs a stain or sealer to hold its color, or it turns silver-gray", "Resists rot on its own, but the soft grain marks under chair legs and dropped tools."],
            ["Capped composite", "$$–$$$", "Soap and water; never stained or sealed", "A wood-grain shell protects the core; boards run hot under a summer sun."],
            ["PVC", "$$$", "Soap and water", "Shrugs off moisture, and it also heats up in direct sun."],
          ],
          note: "Composite and PVC boards usually still ride on pressure-treated joists; the Salem, NH pool deck is framed that way.",
        },
      },
      {
        id: "structure", nav: "Structure and code", h2: "Structure and code basics",
        bullets: [
          "Footings go below the frost line. Massachusetts building officials commonly call for 48 inches, and your town's official sets the depth that applies.",
          "An attached deck bears on a ledger board fastened to the house with through-bolts or approved structural screws (nails alone are not acceptable), with flashing above it so water cannot run behind.",
          "Hangers, post bases and screws touch treated lumber all day, so they have to be corrosion-resistant and rated for that contact.",
          "Once the walking surface stands higher than 30 inches over grade, guards are mandatory; the code fixes their minimum height and how wide the openings between balusters may be.",
          "Every stair run has to respect the maximum riser height and the minimum tread depth, and any run of four risers or more gets a handrail.",
          "Composite and PVC boards carry their maker's span rating, which usually puts the joists closer together than wood decking would need.",
        ],
      },
      {
        id: "repair-or-replace", nav: "Repair or replace", h2: "Repair or replace an old deck?",
        intro: ["Before pricing new boards for an old deck, look underneath it. These point to a frame problem:"],
        bullets: [
          "Punky wood where the joists meet the ledger, at the post bases or at the joist ends",
          "Guard posts that rock when you lean on the rail",
          "Hangers that are rusted through, bent or short of fasteners",
          "A ledger with no flashing over it, or staining on the siding or foundation below",
          "Footings that frost has lifted, or that have sunk",
        ],
        outro: ["A sound frame can take new decking and railings and keep its structure. A ledger or footing in doubt is a reason to take the frame down and build it again."],
      },
    ],
    cost: {
      h2: "What should a deck cost in Massachusetts?",
      answer: "Remodeling magazine's 2025 Cost vs. Value report sets a New England benchmark for a 16 × 20 ft deck: $25,817 when it is decked in composite and $20,603 when the boards are pressure-treated wood. Height, stair runs, the railing system and the number of footings the soil and layout call for set the actual figure, and we price each deck from a free site visit.",
      benchmark: [CVV.compositeDeck, CVV.woodDeck],
      drivers: [
        "How high the deck sits: more height means longer posts, more bracing and taller guards",
        "How many footings, and whether the holes hit ledge, roots or wet soil",
        "Stair runs and any landings between them",
        "The railing system: aluminum, cable, composite or wood",
        "Board choice and layout; picture-frame borders, diagonals and angles take more cutting",
        "Tearing out and hauling away an existing deck",
        "Loads from a pool, a hot tub or a roof, which may call for heavier framing",
      ],
      guides: ["deck-cost-massachusetts"],
      note: "Published averages for one standard New England deck, not quotes from Waterfront Construction.",
    },
    where: "We build decks from central Massachusetts to the North Shore and up into southern New Hampshire; the deck case study on this site is the pool deck in Salem, NH.",
    bandHeading: "Get your deck sized, drawn and priced",
    permitShort: "Expected in most towns; the inspector sees the holes before concrete, the frame, and the completed deck.",
    permits: {
      intro: "Each deck inspection has to pass before the next stage covers the last. In Massachusetts:",
      table: {
        caption: "Deck permits, inspections and reviews in Massachusetts",
        head: ["Permit or review", "When it applies", "Who handles it"],
        rows: [
          ["Building permit", "Needed for most decks; one fastened to the house almost always needs it.", weOr("The contractor's Construction Supervisor License holder files it with the town; for our decks, we file it.", "The contractor's Construction Supervisor License holder files it with the town, and the deck contract must state who obtains each permit.")],
          ["Inspections", "The usual sequence: the open footing holes before concrete, the frame before decking hides it, and a final once the deck is done.", weOr("We book each visit with the building inspector.", "Whoever holds the permit books each visit with the building inspector.")],
          ["Zoning setbacks", "The deck must keep the required distance from each property line.", "Measured during design and drawn on the plan submitted with the permit."],
          ["Conservation Commission", "A lot near wetlands or a river may need the commission's review before the building permit is issued.", "The town's Conservation Commission; we flag a lot that may be affected at the first visit."],
          ["Pool barrier rules", "A deck at a pool has to keep the pool's barrier and gate requirements intact.", "Confirmed with the building inspector."],
          ["Written contract", "A deck job over $1,000 for an owner-occupied Massachusetts home has to be under a written contract, and the deposit the contractor may take is limited.", "Signed only with a contractor on the state's Home Improvement Contractor registry."],
        ],
      },
      nh: "New Hampshire issues no statewide license to contractors, and decks there are permitted and inspected by the local building department. The Salem, NH pool deck on this page is New Hampshire work.",
    },
    process: {
      steps: [
        { step: "Site visit and sketch", detail: "We walk the yard and check the wall where a ledger would bolt on, the slope, the soil and how materials will reach the back. Bring photos of decks you like. You leave with a sketch and an itemized estimate." },
        { step: "Framing plan for the permit", detail: "Joist size and spacing, beams and footing locations go on a plan for the building department to review." },
        { step: "Footings", detail: "Holes go below frost depth, the inspector checks them open, and only then is the concrete poured." },
        { step: "Frame", detail: "Ledger flashing and bolts, posts, beams, joists and hangers, then the framing inspection before any board covers it." },
        { step: "Boards, stairs and guards", detail: "Decking goes down with its border, then stair stringers and treads, guard posts, rails and balusters." },
        { step: "Final sign-off and handover", detail: "The inspector signs off the finished deck, the yard is cleaned up, and we walk the deck with you, checking rails, stairs and fasteners." },
      ],
    },
    faqs: [
      { q: "What does a 16 × 20 deck cost in New England?", a: "The 2025 Cost vs. Value benchmark for that size, with railing and stairs, is $25,817 in composite and $20,603 in pressure-treated boards. Your own number depends on height, stairs, railings and footings, and we itemize it after seeing the yard.", more: { href: "#cost", label: "Cost benchmarks and drivers" } },
      { q: "Should I choose composite or pressure-treated boards?", a: "Composite costs more at the start and asks only for washing. Pressure-treated boards cost less, but they need cleaning and re-coating with stain or sealer at intervals of a few years to slow cracking. In the New England 2025 resale data, composite got back 95.8% of its cost at resale, wood 79.1%." },
      { q: "Does a deck in Massachusetts need a building permit?", a: `In most towns, yes, and nearly always for a deck fastened to the house. The inspector sees the open holes, the bare frame and the finished deck. ${weOr("We file the application and book each inspection.", "The contractor's Construction Supervisor License holder files the application and books the inspections, and the written contract must state who obtains the permit.")}`, more: { href: PERMIT_GUIDE, label: PERMIT_GUIDE_LABEL } },
      { q: "How deep must deck footings be in Massachusetts?", a: "Deeper than the frost line, which Massachusetts towns commonly set at 48 inches. Your building official has the final word on depth, and the holes are inspected open, before any concrete goes in." },
      { q: "Can a deck be built in winter?", a: "The frame and the boards can go on in the cold, but digging and pouring footings need unfrozen ground, so a winter start plans the footings around the frost. We will tell you what your yard allows." },
      { q: "Can I keep the old frame and replace only the boards and rails?", a: "Only if the frame earns it. Check the ledger for flashing and through-bolts, probe the posts and joist ends for rot, and look at every hanger. If all of that checks out, you can lay new boards and rails on it; if not, rebuild the frame first so the new boards are not sitting on a problem." },
      { q: "Do you build pool decks?", a: "Yes. In Salem, NH we framed a deck around an above-ground pool in pressure-treated lumber, laid gray boards with a picture-frame border cut to the pool wall, and added white railings with black balusters. Any pool deck also has to keep the pool's barrier and gate rules intact.", more: { href: "/projects/pool-deck-salem-nh", label: "Salem, NH pool deck case study" } },
      { q: "Do you build decks in New Hampshire?", a: "Yes, in southern New Hampshire as well as Massachusetts, and the Salem pool deck is one of those jobs. New Hampshire does not license contractors at the state level, and the deck permit is handled by the town's building department." },
      { q: "How long will my yard be a job site?", a: "About 1–2 weeks of building for most decks, longer for large or more detailed designs. The permit review, the footing check and the weather decide when that work can start." },
      { q: "Which deck railings pass code?", a: "Aluminum, cable, composite and wood systems all pass when installed the way their maker specifies. Above 30 inches over grade a guard is mandatory, plus a minimum height and a cap on baluster spacing, and each post has to be anchored to take the load the code sets." },
    ],
    related: ["home-additions", "siding", "exterior-painting"],
    guides: ["deck-cost-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    sources: [SOURCES.cvv, SOURCES.contract],
  },

  // ===================== EXTERIOR PAINTING =====================
  // Holds the ONE canonical lead-safe section (LEAD_SAFE_HREF). No photo (owner item O4): text-only hero, typographic OG card.
  {
    slug: "exterior-painting",
    metaTitle: "Exterior House Painting in MA | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Washing, scraping, wood repair, caulking and priming before paint. Lead-safe rules for pre-1978 homes. Free itemized estimate from Northborough, MA.",
    h1: "Exterior House Painting in Central & Eastern Massachusetts",
    summary: "Siding and trim painting by Waterfront Construction Inc, an owner-led general contractor working out of Northborough, MA. Most of an exterior job is prep: washing, scraping, sanding, replacing rotted trim, caulking and priming bare wood. A building permit is rarely involved; on a house built before 1978, lead-safe renovation rules govern how the old paint comes off.",
    cardSummary: "Siding and trim painted after washing, scraping, sanding, rotted-trim repair, caulking and priming.",
    noun: "house painting project",
    og: { slug: "service-exterior-painting", alt: "Exterior House Painting, Waterfront Construction, Northborough, MA" },
    intro: [
      "Exterior paint that peels within a few seasons usually failed underneath: chalky or mildewed siding left unwashed, loose paint coated over, raw wood left unprimed, or a coat put on a wall too cold or damp to cure. Freeze-thaw cycles, wind-driven rain and summer sun find every shortcut.",
      "Older houses add layers of old oil paint, split clapboards and sills gone soft where water sits. We paint siding and trim on house exteriors; none of that work is published as a case study on this site yet.",
    ],
    sections: [
      {
        id: "prep", nav: "Prep", h2: "Getting siding and trim ready for exterior paint",
        table: {
          caption: "Exterior prep, in order, and what each stage prevents",
          head: ["Stage", "What it prevents"],
          rows: [
            ["Wash", "Paint over dirt, chalk or mildew grips that film, not the siding, and lets go early."],
            ["Scrape and sand", "Flaking paint comes off and glossy spots are scuffed, so the fresh coat is not anchored to a failing one."],
            ["Wood repair", "Rotted trim is replaced and splits are filled; paint over soft wood fails with the wood."],
            ["Caulk", "Open trim joints are sealed so rain cannot run in behind the paint."],
            ["Prime", "Raw wood, filler and stains get primer; knots and water marks need a stain-blocking type."],
            ["Topcoats", "Coat count follows the color change and the siding, at the label's spread rate and recoat interval."],
          ],
        },
        outro: [
          "Two common mistakes on clapboards: blasting them with a pressure washer, which soaks the wood just before painting, and caulking under each clapboard's bottom edge, which traps moisture. At the estimate, ask what gets scraped, what gets primed, and how rotted trim is priced.",
        ],
      },
      {
        id: "products", nav: "Paint and timing", h2: "Exterior paint for New England siding, and the painting season",
        intro: ["What holds up on houses in this climate:"],
        bullets: [
          "Paint type: 100% acrylic latex flexes as wood siding and trim swell and shrink, so it resists peeling.",
          "Weather window: the can lists the lowest air and surface temperature it tolerates, and the coat must set before dew or rain. Around Central Massachusetts that leaves late spring into early fall.",
          "Service life: typically 7–10 years or more, depending on siding material, moisture, sun and the prep. South and west walls fail first.",
          "Old wood: cedar can bleed tannin through light colors without a stain-blocking primer, and rot tends to start at sills and porch rails.",
        ],
      },
    ],
    cost: {
      h2: "What does exterior house painting cost in Massachusetts?",
      answer: "An exterior quote follows the house: footprint and stories, siding and trim condition, wall height and access, trim detail and the number of colors, and prep is often the largest share of the labor. No exterior painting price range is published here; each house gets an itemized estimate after the surfaces are seen up close.",
      drivers: [
        "Footprint and number of stories",
        "Siding and trim condition: scraping, sanding and wood replacement needed",
        "Wall height, and whether ladders or staging are needed to reach it",
        "Trim detail: windows, doors, corner boards and decorative work",
        "How many colors and sheens the scheme uses",
        "Containment and cleanup required by the lead rules on a house built before 1978",
      ],
      guides: [],
    },
    where: "Exterior repaints from Northborough out through Central and Eastern Massachusetts and into southern New Hampshire; no exterior painting job is posted as a case study yet.",
    bandHeading: "Get your siding and trim prep priced",
    permitShort: "Not normally required; lead-safe rules apply to homes built before 1978.",
    permits: {
      intro: "Exterior repainting rarely involves the building department, but two rules can reach it. In Massachusetts:",
      table: {
        caption: "Rules that can apply to repainting a house exterior in Massachusetts",
        head: ["Rule", "When it reaches the job", "Who deals with it"],
        rows: [
          ["Building permit", "Repainting siding and trim on its own does not normally call for a permit.", "Usually nobody files anything."],
          ["Historic district review", "Some local historic district commissions review exterior colors; many exempt paint.", "Ask that commission before settling colors."],
          ["Lead-safe renovation rules", "A house built before 1978 where scraping and sanding disturb more than 20 sq ft of exterior painted surface in total.", "The painting company needs a Massachusetts Lead-Safe Renovation Contractor license, with a certified renovator overseeing the scraping and cleanup."],
        ],
      },
      nh: "In New Hampshire, contractors carry no statewide license, any permit comes from the town's building department, and scraping a pre-1978 house falls under the RRP rule of the federal EPA (Renovation, Repair and Painting).",
    },
    leadSafe: { intro: "Scraping old exterior paint is the work these rules target most directly. They bind every renovation trade on a pre-1978 house, siding and windows included:", full: true },
    process: {
      steps: [
        { step: "Walk-around estimate", detail: "Every side is checked for peeling, soft trim, wall height and the year the house was built; colors and sheens come up too. The estimate itemizes prep, repairs and painting." },
        { step: "Color selection", detail: "We help narrow the choices; judge samples on the siding in morning and late-day sun." },
        { step: "Protection", detail: "Plantings, walkways and outdoor fixtures are covered before washing and scraping start." },
        { step: "Surface prep", detail: "Wash, scrape, sand, replace rotted wood, caulk the trim joints and prime bare wood." },
        { step: "Topcoats", detail: "Finish coats go on only inside the label's temperature range, each after its recoat interval." },
        { step: "Final check outside", detail: "Touch-ups, paint chips cleared from beds and walkways, and a walk around the house with you." },
      ],
    },
    faqs: [
      { q: "How much does it cost to paint the outside of a house in Massachusetts?", a: "It follows the house: size and stories, siding and trim condition, wall height and access, trim detail and colors, with prep often the larger share of the labor. There is no published range; the estimate is itemized after an inspection.", more: { href: "#cost", label: "What drives exterior painting cost" } },
      { q: "What time of year is best for exterior painting in Central Massachusetts?", a: "Late spring into early fall, on dry days. Labels set minimum air and surface temperatures, and the coat must set before dew or rain; cold nights and morning dew close the season." },
      { q: "How many years should exterior paint last on a New England house?", a: "Usually 7–10 years or more after good prep, depending on sun, siding material and moisture. South and west walls and flat sills give out first." },
      { q: "Could the old paint on my siding contain lead?", a: "On a house built before 1978, treat painted siding and trim as lead-containing unless testing proves it is not. Past 20 square feet of disturbed exterior paint in total, the lead-safe rules apply: containment, no open-flame burning or power sanding without HEPA collection, HEPA cleanup and a visual cleaning check.", more: { href: "#lead-safe", label: "The pre-1978 rules on this page" } },
      { q: "Will you fix rotted trim before the house is painted?", a: "Yes. Rotted boards are replaced, and holes and splits are filled, before any primer goes on. Paint cannot hold to soft wood, so painting over rot only hides it." },
      { q: "Can you help pick exterior colors for my house?", a: "Yes. We help you narrow the palette to suit the house and the light it gets. Put samples on the siding itself and look at them at several times of day before you commit." },
      { q: "Is a permit required to repaint a house exterior?", a: "Normally no. In a local historic district, ask whether the commission reviews exterior colors; on a pre-1978 house the lead-safe rules govern the scraping.", more: { href: `${PERMIT_GUIDE}#exempt`, label: "Jobs that usually skip the permit" } },
    ],
    related: ["interior-painting", "siding", "window-replacement"],
    guides: ["how-to-choose-a-contractor-in-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts"],
    sources: [SOURCES.lead],
  },

  // ===================== KITCHEN REMODELING =====================
  {
    slug: "kitchen-remodeling",
    metaTitle: "Kitchen Remodeling in Massachusetts | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Cabinets, islands, counters and lighting managed start to finish with licensed trades. A midrange minor kitchen averaged $28,936 in New England.",
    h1: "Kitchen Remodeling in Central & Eastern Massachusetts",
    summary: "Kitchen remodels by Waterfront Construction Inc, the owner-led general contractor in Northborough, MA: tear-out, cabinets and islands, countertops, backsplash tile and lighting, with the plumber, gas fitter and electrician each working under their own license. Plan on roughly 3–6 weeks of work after the cabinets and other materials arrive.",
    cardSummary: "Cabinets, islands, countertops, backsplash and lighting, with plumbing and electrical trades coordinated.",
    noun: "kitchen remodel",
    og: { slug: "service-kitchen-remodeling", alt: "Remodeled kitchen with white shaker-style cabinets and glass pendant lights in Mansfield, MA" },
    intro: [
      "Most kitchen remodels are won or lost before the first cabinet arrives. The appliance models have to be final so the cabinet order fits them, the hood needs a duct route outside, and an old floor that sags toward the middle of the room has to be dealt with, or it shows in every countertop seam. Then tear-out, rough trades, drywall, cabinets, templating, tops and tile follow in a fixed order.",
      "Waterfront Construction runs the job as general contractor and books each trade into that order; the plumber, gas fitter and electrician work under their own state licenses and permits. The finished Mansfield, MA kitchen on this page has white shaker cabinets to the crown molding, a dark veined waterfall island and three glass pendants.",
    ],
    sections: [
      {
        id: "choices", nav: "Kitchen choices", h2: "Kitchen remodeling: the choices that shape cost and look",
        table: {
          caption: "Five decisions that set the scope of a kitchen",
          head: ["Decision", "What you can pick", "Trade notes"],
          rows: [
            ["Cabinets", "Stock, semi-custom or custom lines, or refacing the boxes you have", "Semi-custom adds sizes and finishes to stock; custom is built to the room, which helps with out-of-square walls. Refacing keeps sound boxes and swaps the fronts."],
            ["Countertops", "Laminate, quartz, granite or another natural stone, solid surface", "Quartz never needs sealing; each stone slab differs and may want resealing; laminate is the cheapest top."],
            ["Layout", "Keep the footprint, or relocate the sink, range or a wall", "Leaving drains, gas and walls in place saves the most; every move adds trade hours and permits."],
            ["Ventilation", "A hood ducted to the outside, or a recirculating hood", "Only a ducted hood takes moisture and fumes out of the house. Above 400 cfm, a hood can trigger a make-up air requirement, so size it before ordering cabinets."],
            ["Lighting", "Recessed cans, under-cabinet strips and pendants over an island or sink", "Under-cabinet light is what makes the counters workable; any new circuit means an electrical permit."],
          ],
        },
      },
    ],
    cost: {
      h2: "What does a kitchen remodel cost in Massachusetts?",
      answer: "For a yardstick, a midrange minor kitchen remodel, one that keeps the layout and cabinet boxes, averaged $28,936 in New England in the 2025 Cost vs. Value report. New cabinets, a changed layout, stone tops or a bigger room push the number up; each kitchen gets its own price after a free visit.",
      benchmark: [CVV.minorKitchen],
      note: "One standard kitchen scope averaged across New England; it is a benchmark, not a quote from us.",
      drivers: [
        "Square footage, and how much of the room is torn out",
        "Relocating the sink, range, gas line, a wall or a window",
        "Cabinet line: stock, semi-custom or custom, or refacing",
        "Countertop material, seams and edge profile, such as a waterfall end",
        "What demolition uncovers in an older house: outdated wiring, a sagging floor, walls out of plumb",
        "The appliance package and the faucet and fixture level",
      ],
      guides: ["kitchen-remodel-cost-massachusetts"],
    },
    where: "Kitchen jobs across Central & Eastern Massachusetts and southern New Hampshire, run from Northborough; the finished kitchen on this page is in Mansfield, MA.",
    bandHeading: "Send us your kitchen's layout and wish list",
    permitShort: "Swapping cabinets, counters and finishes needs no building permit; moving a wall or touching structure does, and the plumber, gas fitter and electrician file their own.",
    permits: {
      intro: "One kitchen can need three or more permits. How they divide up in Massachusetts:",
      table: {
        caption: "Permits and state rules on a Massachusetts kitchen job",
        head: ["Kitchen permit or rule", "When it comes up", "Who takes care of it"],
        rows: [
          ["Building permit", "Taking out or moving a wall, or other structural work. The state building code requires none for new cabinets, countertops and finishes on their own.", weOr("Taken out with the town building office by whoever holds the contractor's Construction Supervisor License; on our kitchen jobs, that is us.", "Taken out with the town building office by whoever holds the contractor's Construction Supervisor License; the written kitchen contract has to state which party obtains each permit.")],
          ["Plumbing and gas permits", "A relocated sink or gas line, and any new drain or supply line.", "The Massachusetts-licensed plumber or gas fitter, under the permit in their own name."],
          ["Electrical permit", "Circuits for a new range, lighting, outlets or appliance hookups.", "An electrician licensed in Massachusetts."],
          ["Smoke and CO alarms", "A kitchen job can, in some cases, mean bringing the smoke and CO alarms up to today's rules; ask the building department if yours does.", "The local building inspector."],
          ["Lead-safe renovation rules", "Kitchens in pre-1978 homes where more than 6 sq ft of paint in the room gets disturbed.", "A company holding the Massachusetts Lead-Safe Renovation Contractor license; a certified renovator directs the kitchen work."],
          ["Written contract", "Kitchen work over $1,000 on an owner-occupied home must be under a written contract, and the up-front deposit is capped.", "The contractor, registered in the state's Home Improvement Contractor program."],
        ],
      },
      nh: "For a kitchen in New Hampshire: the state does not license general contractors, so the town building department issues the building permit, the plumbing and electrical work needs plumbers and electricians licensed by New Hampshire, and lead-safe work on a pre-1978 house follows the federal EPA RRP rule.",
    },
    leadSafe: { intro: "Old kitchens carry many coats of paint on walls, window casings and door trim. If the house dates from before 1978 and the job breaks into over 6 square feet of it in the room, the lead-safe renovation rules apply." },
    process: {
      steps: [
        { step: "Site visit and estimate", detail: "We take measurements, check the drains, gas line, panel and hood route, and talk over layout, finishes and budget. The written estimate is itemized." },
        { step: "Selections and ordering", detail: "Appliance specs come first so the cabinet order fits them; cabinets, tops, sink and faucet follow. Cabinet lead time usually sets the start date." },
        { step: "Permits", detail: "A building permit if a wall or structure changes; the trades file their plumbing, gas and electrical permits." },
        { step: "Tear-out and rough-in", detail: "The old kitchen comes out; framing, pipes, gas, wiring and the hood duct go in and are inspected while the walls are open." },
        { step: "Drywall and floor prep", detail: "Walls are closed and finished; the floor is checked for level so base cabinets need little shimming." },
        { step: "Cabinets, tops and fixtures", detail: "Cabinets are set and leveled, the top is templated on them, then tops, backsplash, sink, lights and appliances go in." },
        { step: "Finals and kitchen punch list", detail: "Trade and building inspectors sign off; then you test every door, drawer and appliance with us, and touch-ups are listed and done." },
      ],
    },
    faqs: [
      { q: "How much does a kitchen remodel cost in Massachusetts?", a: "The closest public figure is $28,936, Remodeling magazine's 2025 New England average for a midrange minor kitchen: a 200-square-foot room with new cabinet fronts, laminate counters, a sink, appliances and flooring. New cabinets or a new layout cost more; yours is priced after a free visit.", more: { href: "/blog/kitchen-remodel-cost-massachusetts", label: "Kitchen remodel cost guide" } },
      { q: "How long does a kitchen remodel take?", a: "Count on about 3–6 weeks of work once the materials are on hand. The clock usually starts with the cabinet delivery, and a wait for inspections or damage found behind old walls can add time." },
      { q: "Can we stay home during the kitchen remodel?", a: "Most families do. Dust containment closes off the work area, it is cleaned as the job goes, and the rest of the house stays usable. Set up a small cooking spot elsewhere, such as a microwave near a sink." },
      { q: "Who pulls the permits for a kitchen remodel?", a: "It depends on the work. The state-licensed plumber or gas fitter files the plumbing and gas permits, and the electrician files the electrical permit. If walls or structure change, the building permit is filed by the contractor's Construction Supervisor License holder." },
      { q: "Can the sink or range be moved?", a: "Usually. A new sink spot needs its own drain, vent and supply lines, and a range that moves may need a gas line or a new circuit, each under a permit. Leaving both where they are keeps a kitchen budget in check better than almost any other choice." },
      { q: "Quartz or granite countertops?", a: "Quartz is engineered, so the color is consistent and it never needs sealing. Granite is quarried, so each slab differs; it takes heat well and may need resealing now and then. Both hold up; pick by look and budget." },
      { q: "Should I reface or replace my kitchen cabinets?", a: "Reface when the layout works and the boxes are solid: new doors and drawer fronts go on the boxes you have. Replace when you want to move things or change sizes; stock, semi-custom and custom lines differ mainly in the sizes and finishes offered and in how well they fit a room with odd dimensions." },
      { q: "Ducted or recirculating range hood?", a: "Ducted, when a route outside exists: it carries steam, grease and smells out, while a recirculating hood filters the air and blows it back in. A damper at the outside cap keeps winter drafts out of the duct. Hoods over 400 cfm can trigger a make-up air requirement." },
    ],
    related: ["bathroom-remodeling", "home-remodeling", "interior-painting"],
    guides: ["kitchen-remodel-cost-massachusetts", "5-remodels-that-add-the-most-home-value", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    sources: [SOURCES.cvv, SOURCES.lead, SOURCES.contract],
  },

  // ===================== BATHROOM REMODELING =====================
  // The bathroom photos come from several jobs whose towns were not recorded: never name a town for them.
  {
    slug: "bathroom-remodeling",
    metaTitle: "Bathroom Remodeling in Massachusetts | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Waterproofed tile showers, glass, vanities and fixtures, plumbing and electrical by licensed trades. Owner-led from Northborough, MA. Free estimate.",
    h1: "Bathroom Remodeling in Central & Eastern Massachusetts",
    summary: "From its Northborough, MA base, Waterfront Construction Inc (owner-led, general contracting) takes on full bathroom remodels with tiled and walk-in showers built over a waterproof layer, new vanities and fixtures, and frameless glass. A Massachusetts-licensed plumber and electrician handle their trades. A typical bathroom runs about 2–3 weeks after the materials are in.",
    cardSummary: "Tile and walk-in showers, waterproofing, vanities, fixtures and glass, with plumbing and electrical trades coordinated.",
    noun: "bathroom remodel",
    og: { slug: "service-bathroom-remodeling", alt: "Walk-in shower with marble-look tile walls, a hexagon mosaic floor and a hinged glass door" },
    intro: [
      "In a bathroom, the parts that decide whether the room lasts are covered up within days: the slope of the shower floor toward the drain, the waterproof layer under the tile, the seams and corners of that layer, the fan duct, and the wood blocking for grab bars. Tile and grout are the finish, and water gets through both. A shower that leaks behind the tile can look perfect for years while the framing under it rots, and in an older house the old tub often comes out over a subfloor that has already gone soft near the drain or the toilet.",
      "Waterfront Construction manages the remodel and slots the licensed plumber and electrician into the schedule, each under a permit in their own name. The photos here come from several of our bathroom jobs, including walk-in and neo-angle showers and a tub-shower with a hinged glass panel. The town of each job was not recorded, so none is named.",
    ],
    sections: [
      {
        id: "behind-the-tile", nav: "Behind the tile", h2: "Bathroom remodeling: what matters behind the tile",
        bullets: [
          "Shower type sets the scope: a walk-in shower or a tub-to-shower conversion is shaped by where the drain sits, whether the entry has a curb or is curbless, and what glass closes it in. A curbless entry often means changing the floor framing so the shower floor can slope.",
          "Waterproofing: cement backer board and grout let water pass. Every shower needs a waterproof membrane, sheet or liquid-applied, or a liner lapped correctly, behind the tile, including inside niches and benches. Ask how the pan will be tested for leaks before tile goes on.",
          "Exhaust: the fan has to discharge straight outdoors, never into the attic. In a cold attic, an uninsulated duct can collect condensation that runs back down toward the fan.",
          "Outlets: GFCI protection is required on every receptacle in a bathroom.",
          "Grab bars: solid blocking set in the open wall now lets bars go up later without opening the tile.",
          "Glass: frameless and semi-frameless doors and panels are measured only after the tile is set, because the final dimensions come from the finished walls.",
        ],
      },
    ],
    cost: {
      h2: "What does a bathroom remodel cost in Massachusetts?",
      answer: "Across New England, a midrange bathroom remodel (a 5-by-7-foot room, new tub, tile surround) averaged $27,559 in the 2025 figures Remodeling publishes as Cost vs. Value. A custom tiled shower, a glass enclosure or a relocated toilet or drain costs more; we quote each bathroom once we have seen it, at no charge.",
      benchmark: [CVV.bath],
      note: "This is what the report found for one standard bathroom across the region, not what we charge.",
      drivers: [
        "Room size, and whether the whole bath is gutted or only part of it",
        "Relocating the toilet, tub, shower, a wall or the window",
        "Keeping a tub, converting it to a shower, or building a walk-in shower, plus the glass",
        "Tile format and pattern, and how far up the walls it goes",
        "Rot under the old tub or toilet, old wiring, an out-of-level floor",
        "The vanity, faucets and shower valve you choose",
      ],
      guides: ["bathroom-remodel-cost-massachusetts"],
    },
    where: "Bathrooms in eastern and central Massachusetts and the southern part of New Hampshire; the shower photos on this page come from several jobs whose towns were not recorded.",
    bandHeading: "Describe the bathroom you want redone",
    permitShort: "Tile, a new vanity and finishes alone need no building permit; changing walls or structure does, and the plumber and electrician take out their own permits.",
    permits: {
      intro: "Even a small bathroom can involve several permits held by different people. The Massachusetts breakdown:",
      table: {
        caption: "Which permits a Massachusetts bathroom remodel can need",
        head: ["Rule or permit", "What triggers it in a bathroom", "Responsible party"],
        rows: [
          ["Building permit", "Reframing, or relocating a wall. Retiling, a vanity swap and similar finish work by themselves are exempt from it in the state code.", weOr("The contractor's CSL (Construction Supervisor License) holder submits it to the local building office; we submit it on our bathroom jobs.", "The contractor's CSL (Construction Supervisor License) holder submits it to the local building office; your bathroom contract must spell out who obtains each permit.")],
          ["Plumbing permit", "A new or relocated toilet, tub, shower, sink, drain or supply line.", "A Massachusetts-licensed plumber, who holds the permit personally."],
          ["Electrical permit", "Any new circuit, outlet, light or fan connection; all bathroom receptacles need GFCI protection.", "The electrician, licensed by Massachusetts."],
          ["Smoke and CO alarms", "Some projects require the smoke and CO alarms to be brought up to current rules; whether a bathroom job does is the building department's call.", "The building inspector checks it."],
          ["Lead-safe renovation rules", "Bathroom tear-out that breaks up over 6 sq ft of old paint in the room, in a home older than 1978.", "Only a licensed Massachusetts Lead-Safe Renovation Contractor, whose certified renovator oversees the job."],
          ["Written contract", "Bathroom work over $1,000 for an owner who lives in the home requires a signed written agreement, and the law limits the deposit.", "The contractor, registered with the Massachusetts Home Improvement Contractor program."],
        ],
      },
      nh: "New Hampshire bathrooms: there is no statewide contractor license, so permits are issued by the building department of each town. The plumbing and electrical work is done by plumbers and electricians holding New Hampshire state licenses, and pre-1978 lead-safe work falls under the federal EPA RRP rule.",
    },
    leadSafe: { intro: "Pulling out tile, a vanity or a recessed medicine cabinet in an older bathroom usually breaks into painted plaster, drywall and trim. Where the home predates 1978 and over 6 square feet of that paint is disturbed in the room, state lead-safe rules govern the work." },
    process: {
      steps: [
        { step: "In-home look and written estimate", detail: "The room is measured, the valve, drains, fan and wiring are checked, and the subfloor by the tub and toilet is probed for soft spots. The estimate is written, item by item." },
        { step: "Tile, vanity and fixture selections", detail: "Tile, the vanity, the toilet, the shower valve and trim are chosen; the glass waits until the tile is finished." },
        { step: "Permits", detail: "Building permit only for structural or wall changes; plumbing and electrical permits go in under the trades' names." },
        { step: "Gut and rough-in", detail: "The old bathroom is taken down as far as the scope calls for, often to the studs and subfloor, any rot found is repaired, and the framing, drain and supply lines, wiring and fan duct are roughed in and inspected." },
        { step: "Shower build and tile", detail: "Backer board, the sloped shower floor and the waterproof membrane, then wall and floor tile and grout." },
        { step: "Fixtures and glass", detail: "The vanity, toilet, faucets and shower trim are set; the glass is measured on the finished tile, then installed." },
        { step: "Inspections and handover", detail: "Final trade and building inspections, then a look at the shower, the fan and every fixture together with you, and the last touch-ups." },
      ],
    },
    faqs: [
      { q: "How much does a bathroom remodel cost in Massachusetts?", a: "$27,559, per the 2025 Cost vs. Value survey for New England, midrange tier. The scope behind that figure is a 5-by-7-foot bath with new fixtures, a tile tub surround and a tile floor. A custom shower, glass and relocated plumbing raise it.", more: { href: "/blog/bathroom-remodel-cost-massachusetts", label: "Bathroom remodel cost guide" } },
      { q: "How long does a bathroom remodel take?", a: "About 2–3 weeks of work is typical once the materials are here. Because custom glass cannot be measured until the tile is done, its lead time can stretch the end of the job, and so can inspections or rot found when the old tub comes out." },
      { q: "What is involved in a tub-to-shower conversion?", a: "Out comes the tub; the drain is moved or adapted for a shower, and the floor and walls get a waterproof shower system before any tile. Glass is measured afterward. A plumbing permit is expected, and it is worth keeping at least one tub somewhere in the house." },
      { q: "Why does waterproofing behind tile matter?", a: "Because tile and grout shed most water but not all of it, and cement board soaks up what gets through. The membrane or lapped liner behind the tile is the layer that keeps water away from the studs and subfloor, where a slow leak can rot wood for years without showing." },
      { q: "Does a bathroom exhaust fan have to vent outside?", a: "Yes, directly outside, not into the attic, a soffit or a crawl space. Moist air dumped into an attic condenses on cold roof boards in a New England winter and leads to mold and rot." },
      { q: "Can the toilet or shower drain be moved?", a: "Most of the time. It takes new drain, vent and supply piping under a plumbing permit, and sometimes cutting or reinforcing floor joists. Leaving the toilet and shower drain in place is one of the surest ways to hold a bathroom budget down." },
      { q: "Who does the plumbing and electrical work in a bathroom remodel?", a: "Trades licensed in Massachusetts. The plumber holds the permit for any new or moved fixture, and the electrician holds the one for circuits, outlets, lighting and the fan. We schedule them around the tile and carpentry." },
      { q: "Should I plan for grab bars now?", a: "Yes, while the walls are open. Wood blocking set between the studs lets grab bars be screwed in later, anywhere along that wall, without breaking tile." },
    ],
    related: ["kitchen-remodeling", "home-remodeling", "interior-painting"],
    guides: ["bathroom-remodel-cost-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    sources: [SOURCES.cvv, SOURCES.lead, SOURCES.contract],
  },

  // ===================== HOME ADDITIONS =====================
  // Basement finishing and whole-home remodels moved to home-remodeling (D3). No dollar figure anywhere (NO_CVV).
  {
    slug: "home-additions",
    metaTitle: "Home Additions in Massachusetts | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Room and second-story additions, in-law suites and sunrooms, from permit and foundation to finish. See our Needham and Lynnfield additions. Free estimate.",
    h1: "Home Additions in Central & Eastern Massachusetts",
    summary: "Waterfront Construction Inc builds home additions out of its base in Northborough, MA, as an owner-led general contractor: single rooms, second stories, in-law suites, sunrooms and porches, from the excavation to the final coat of paint. Once plans and permits are approved, a larger addition is usually 2–4 months of building. Our Needham porch and Lynnfield two-story additions are shown below.",
    cardSummary: "Room and second-story additions, in-law suites, sunrooms and porches, from foundation to finish.",
    noun: "home addition",
    og: { slug: "service-home-additions", alt: "Two-story home addition in green sheathing beside the house-wrapped main house in Lynnfield, MA" },
    intro: [
      "An addition is new construction joined to an old house, and the joint is where most trouble starts. The new foundation has to reach frost depth beside one that may be decades older, the new roof has to meet the old one without a valley that traps snow and ice, and the floors have to line up at the doorway. Heat, plumbing and wiring then have to reach rooms the original systems were never sized for.",
      "The choices that cost the most to undo come before design: what zoning lets you build on your lot, whether the septic system and the existing frame can take more. We build the addition and work alongside the designer or architect, and a structural engineer when the plans need a stamp. The Needham and Lynnfield case studies follow two additions from the dig or the framing to sheathing, windows and siding.",
    ],
    sections: [
      {
        id: "types", nav: "Types of additions", h2: "Types of additions",
        table: {
          caption: "Kinds of additions",
          head: ["Addition", "What you get", "What to plan for"],
          rows: [
            ["Single-room addition", "One new room on its own foundation", "Setbacks limit its size; it needs footings, a roof that ties into the existing one, and heat and power run out to the room."],
            ["Second-story addition", "A new floor on top of the existing footprint", "An engineer has to confirm the foundation and walls below can carry it, and the old roof is removed while the floor is built."],
            ["In-law suite or ADU", "Separate living quarters with their own kitchen and bath", "State law now permits one accessory dwelling unit by right in single-family zones, within size limits and local rules."],
            ["Sunroom or porch", "A three-season or four-season room, or a covered porch", "A four-season room counts as heated living space, so the energy code applies."],
          ],
        },
      },
      {
        id: "feasibility", nav: "Feasibility", h2: "Before you design: feasibility checks in Massachusetts",
        bullets: [
          "Zoning: setbacks, lot coverage and height limits decide where the addition can go and how big it can be. A house that already falls short of current zoning may need a finding or a special permit from the Zoning Board of Appeals.",
          "Septic: Title 5 sizes septic systems by bedroom count, so a new bedroom on a septic system goes to the Board of Health for review.",
          "Structure: before anyone draws a second floor, an engineer should review the foundation and framing it will sit on.",
          "Energy code: the addition must meet the Massachusetts energy code, and towns that adopted the Stretch Energy Code or the Specialized Opt-in Code add requirements of their own.",
          "Local reviews: wetlands, local historic districts and demolition-delay bylaws put an extra review in front of the project in some towns.",
          // verify on mass.gov (EOHLC, 760 CMR 71.00) before next update
          "ADUs: since February 2, 2025, state law allows one accessory dwelling unit by right on a lot zoned single-family, capped at 900 square feet or half the floor area of the main home, whichever is smaller, with reasonable local rules still applying.",
        ],
      },
      {
        id: "who-does-what", nav: "Roles", h2: "The team behind an addition",
        table: {
          caption: "Roles on an addition, from drawings to sign-off",
          head: ["Who", "Their part of the addition"],
          rows: [
            ["Designer or architect", "Draws the floor plans and elevations that go in with the permit application."],
            ["Structural engineer", "Stamps the beam, foundation or second-floor details when the design calls for them."],
            ...(hasCsl
              ? [["General contractor (us)", "Builds the addition from footings to finishes, runs the schedule, and through its Construction Supervisor License holder takes out the building permit and calls for the inspections."]]
              : [
                  ["General contractor (us)", "Runs the schedule and the crews: excavation, foundation, framing, the weather-tight shell and the interior finish."],
                  ["Construction Supervisor License holder", "Signs the building permit application for the contractor's work and schedules the building inspections; the contract has to say who obtains each permit."],
                ]),
            ["Electrician, plumber and gas fitter", "Pull their own permits and pass their own inspections, each under a Massachusetts trade license."],
            ["Town departments", "The building, zoning, health and conservation offices, each where its rules reach the project."],
          ],
        },
      },
    ],
    cost: {
      h2: "What does a home addition cost in Massachusetts?",
      answer: "An addition has no honest average to quote, because no two share the same size, height or foundation. The plans set the price: floor area, building out or up, the foundation and the site, the roof tie-in, whether the heating and electrical service can carry new rooms, and the finish level. We price each addition from its drawings and a site visit, line by line.",
      drivers: [
        "Floor area and the number of stories",
        "Out (a new foundation) or up (reinforcing the structure and taking off the roof)",
        "Foundation type and site conditions: ledge, room for the excavator, drainage",
        "The roof tie-in, where new and old rooflines meet",
        "Whether the heating and cooling equipment and the electrical service have capacity left for the new space",
        "A kitchen or a bathroom inside the addition",
        "Design, engineering, zoning relief or a septic upgrade",
        "Extra energy-code requirements in Stretch or Specialized Code towns",
      ],
      guides: ["home-addition-cost-massachusetts"],
    },
    where: "Additions are documented in Needham and Lynnfield, MA, inside a service area that runs from central and eastern Massachusetts into southern New Hampshire.",
    bandHeading: "Find out what your lot allows first",
    permitShort: "Every addition needs a building permit with plans; zoning, Board of Health or conservation review is added where it applies.",
    permits: {
      intro: "An addition passes through more town offices than any other remodel, because it changes the footprint, the bedroom count or both. In Massachusetts:",
      table: {
        caption: "Addition permits, reviews and rules in Massachusetts",
        head: ["Permit or review", "When it applies", "Who handles it"],
        rows: [
          ["Building permit with plans", "Required for every addition.", weOr("The Construction Supervisor License holder working for the contractor submits it to the building department; for our additions, we submit it.", "The Construction Supervisor License holder working for the contractor submits it to the building department, and the addition contract must say who obtains each permit.")],
          ["Zoning review or relief", "The addition changes setbacks, lot coverage or height, or the existing house is pre-existing nonconforming.", "The zoning officer or Zoning Board of Appeals; the property owner usually applies, using the design team's plans."],
          ["Board of Health (Title 5)", "A new bedroom on a house served by septic.", "The Board of Health, which can require a septic inspection or an upgrade."],
          ["Trade permits (plumbing, gas, electrical)", "Any of that work inside the addition.", "Each trade pulls its own, under its Massachusetts license."],
          ["Inspections", "Foundation before backfill, framing, rough trades, insulation, then the final.", weOr("We book the building inspections; each trade books its own.", "The holder of the building permit books the building inspections; each trade books its own.")],
          ["Conservation and historic reviews", "Lots near wetlands or rivers, or inside a local historic district.", "The Conservation Commission or the historic district commission."],
          ["Lead-safe renovation rules", "Pre-1978 houses, when opening the old wall or tying in new framing disturbs over 6 sq ft of painted surface in a single interior room, or over 20 sq ft of exterior paint in total.", "Only a company licensed by Massachusetts as a Lead-Safe Renovation Contractor, with the work run by a certified renovator."],
          ["Written contract", "Once the price of an addition to an owner-occupied home passes a set dollar amount, Massachusetts requires the job in writing and limits the deposit.", "A contractor registered under the state's Home Improvement Contractor program signs it."],
        ],
      },
      nh: "There is no state-level contractor license in New Hampshire, so an addition there is permitted town by town through the local building department. On houses built before 1978, lead-safe work follows the federal EPA Renovation, Repair and Painting (RRP) rule.",
    },
    leadSafe: { intro: "On a pre-1978 house the lead question comes up where the addition meets it: the wall opened for the new doorway, siding and trim stripped at the tie-in, the old roof edge. If that work breaks up over 6 square feet of painted surface inside a single room, or over 20 square feet of exterior paint in total, the job falls under the state's lead-safe rules for renovation." },
    process: {
      steps: [
        { step: "Feasibility and budget", detail: "Zoning, septic, structure and a working budget are checked before money goes into design." },
        { step: "Design and engineering", detail: "Floor plans, elevations, structural details and the energy-code path for the new space." },
        { step: "Zoning relief, if needed", detail: "Hearing calendars set the pace here, and it can take weeks or months." },
        { step: "Permit review", detail: "Plans go to the building department for review while the electrician, plumber and gas fitter apply for theirs." },
        { step: "Excavation and foundation", detail: "Digging, footings and foundation walls, inspected before the soil goes back. In Needham the dig ran along the front of a colonial in winter." },
        { step: "Shell and dry-in", detail: "Wall, floor and roof framing and sheathing, then windows, doors and the weather barrier close it in. The Lynnfield photos show this stage: the two-story addition sheathed, with its black windows in." },
        { step: "Systems and insulation", detail: "Heating, plumbing and wiring are run, the rough inspections pass, and the insulation is inspected before drywall covers it." },
        { step: "Interior and exterior finish", detail: "Drywall, trim, floors, cabinets and paint inside; siding outside, chosen to match the house. In Lynnfield, white siding went on the addition and on the main house's second floor." },
        { step: "Final sign-off", detail: "Each trade's final and the building final, after which the town signs off and the new rooms can be used." },
      ],
    },
    faqs: [
      { q: "What will an addition cost on my Massachusetts house?", a: "No fair number exists before there are plans: size, building out or up, the foundation, the roof tie-in and the finish level swing it widely. We price an addition from its drawings after a site visit, item by item.", more: { href: "/blog/home-addition-cost-massachusetts", label: "Home addition cost guide" } },
      { q: "Is adding on cheaper than moving?", a: "Compare full costs: the addition with its design, permits and finishes, against selling, moving and buying a house that already has the space. Adding on keeps your lot and your neighborhood; moving may win if zoning or septic caps what you can build." },
      { q: "Can my house support a second story?", a: "Only an engineer can answer that. The foundation and the first-floor walls have to carry a whole new floor, and older houses often need reinforcement first, so a structural review comes before any second-story drawings." },
      { q: "Do I need an architect for an addition?", a: "You need permit drawings, and many additions also need an engineer's stamped details. An architect or a residential designer can prepare them, depending on the size and complexity of the job, and we work with whoever draws the plans." },
      { q: "I'm on septic. Can I add a bedroom?", a: "Maybe. Under Title 5 a septic system is sized by bedroom count, so the Board of Health reviews a new bedroom and can ask for an inspection or a bigger system. Find this out before you pay for design." },
      { q: "Can I build an in-law apartment (ADU) in Massachusetts?", a: "The state now allows it by right in single-family zones. Since February 2, 2025, one accessory dwelling unit is permitted on such a lot, at up to 900 square feet or half the main house's floor area, whichever is smaller. Towns may still set reasonable rules on things like setbacks and design, and septic capacity still limits what fits." },
      { q: "How long does a home addition take?", a: "For a larger addition, count on 2–4 months of building from the day plans and permits are approved. Design, engineering and any zoning hearing come before that and can add weeks or months." },
      { q: "Can we stay in the house while the addition is built?", a: "Usually. Most of the work happens outside until the new rooms are weather-tight, and when the wall between old and new is opened, dust barriers close it off. Expect the most disruption if the job also reaches into your kitchen or a bathroom." },
      { q: "Will the addition match my house?", a: "Matching is part of the design: rooflines, siding, trim and windows chosen so the addition reads as part of the house. In Lynnfield, white siding went on the addition and the upper floor of the main house in the same phase, with vertical boards on the addition and lap siding on the original house." },
      { q: "Which permits does an addition need, and who gets them?", a: `${weOr("We take out the building permit and book the building inspections.", "The building permit is taken out by the contractor's Construction Supervisor License holder, who also schedules the building inspections, and the contract must say who obtains each permit.")} Each licensed trade pulls its own permit, and zoning or Board of Health applications usually go in under the owner's name with the design team's plans.` },
    ],
    related: ["home-remodeling", "decks", "siding"],
    guides: ["home-addition-cost-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts", "how-to-choose-a-contractor-in-massachusetts"],
    sources: [SOURCES.lead, SOURCES.contract],
  },

  // ===================== WHOLE-HOME & INTERIOR REMODELING =====================
  // No published case study and no photo (owner items O5, O14): text-only hero, typographic OG card. No dollar figure.
  {
    slug: "home-remodeling",
    metaTitle: "Home Remodeling Contractor in MA | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Whole-floor remodels, layout changes and basement finishing with licensed trades coordinated by one owner-led team in Northborough, MA. Free estimate.",
    h1: "Whole-Home & Interior Remodeling in Central & Eastern Massachusetts",
    summary: "Waterfront Construction Inc, owner-led and based in Northborough, MA, takes on whole-home and whole-floor remodels: reworked first floors, walls opened or moved, and finished basements, with the licensed plumbers, gas fitters and electricians brought in on schedule. Construction on a whole-home remodel usually runs 2–4 months once design and permits are done.",
    cardSummary: "First-floor and whole-home remodels, layout and wall changes and basement finishing, with licensed trades coordinated.",
    noun: "whole-home remodel",
    og: { slug: "service-home-remodeling", alt: "Whole-Home & Interior Remodeling, Waterfront Construction, Northborough, MA" },
    intro: [
      "When several rooms change at once, the finishes are the last and easiest part. The hard part is sequencing: which wall carries the floor above, where the ductwork and drain lines have to run once the layout moves, when each rough inspection can happen, and which rooms the family can keep using while the rest is torn open. Older Massachusetts houses add their own surprises once walls come down, from plaster on wood lath to outdated wiring and framing that was cut long ago for a pipe. A finished basement brings three questions of its own: does it stay dry through spring thaw, is there headroom under the beams and ducts, and how does a bedroom down there get its escape opening.",
      "Waterfront Construction runs the remodel and lines up the licensed plumbers, gas fitters and electricians, who take out their own permits, plus a designer or structural engineer when the work calls for stamped plans. No whole-home remodel has been published as a case study on this site yet, so this page has no project photos.",
    ],
    sections: [
      {
        id: "types", nav: "Types of remodels", h2: "Whole-home, first-floor and basement remodels",
        table: {
          caption: "Three kinds of interior remodel and what each one involves",
          head: ["Kind of remodel", "Scope", "What it changes on the job"],
          rows: [
            ["Whole-home or whole-floor", "Several rooms, or an entire level, reworked together", "Structure, plumbing, wiring and heating are often all in play at the same time, so the permit set and the order of trades drive the schedule."],
            ["Layout and wall changes", "Walls between rooms opened up, shifted or taken out", "Removing a bearing wall means a new beam or other support, at times with engineered details, and any wall move needs a building permit."],
            ["Basement finishing", "An unfinished basement turned into rooms people use", "Water and dampness have to be dealt with first; then headroom, and an emergency escape opening for any bedroom."],
          ],
        },
      },
      {
        id: "who-does-what", nav: "Who does what", h2: "Who does what on a whole-home remodel",
        table: {
          caption: "Who is responsible for what when several rooms are remodeled",
          head: ["Role", "What they handle"],
          rows: [
            ["Designer or architect", "Drawings for the permit set whenever the layout or structure changes."],
            ["Structural engineer", "Beam sizing, calculations or details when a bearing wall is moved or a beam goes in."],
            ...(hasCsl
              ? [["General contractor (us)", "The schedule; demolition, framing and finish work; the building permit, filed by our Construction Supervisor License holder; and the inspection dates."]]
              : [
                  ["General contractor (us)", "The schedule; demolition, framing and finish work; and the order in which the trades come in."],
                  ["Construction Supervisor License holder", "Files the building permit for the contractor's part of the remodel and books the building inspections; the remodeling contract has to name who obtains each permit."],
                ]),
            ["Plumber, gas fitter and electrician", "Each files and closes out its own permits and inspections under a Massachusetts license."],
          ],
        },
      },
    ],
    cost: {
      h2: "What does a whole-home remodel cost in Massachusetts?",
      answer: "No one number is meaningful here, because a remodel across several rooms is priced from its own scope: how many rooms, which walls move, how much plumbing, wiring and heating changes, and the level of finish. Each project is priced after a site visit, with the estimate broken out line by line.",
      drivers: [
        "How many rooms are involved, and how deep the work goes in each",
        "Walls taken out or relocated, and the beams that replace them",
        "Fixtures, gas lines and circuits moved or added",
        "Ductwork, heating and cooling rerouted for the new layout",
        "Keeping a basement dry, and adding an escape opening for a bedroom",
        "What opening old walls reveals: outdated wiring, rot, framing cut for past work",
        "The finish level of floors, trim, cabinets and fixtures",
        "Lead-safe containment and cleanup on a house built before 1978",
      ],
      guides: [],
    },
    where: "First-floor, whole-house and basement work in Worcester County, MetroWest, Greater Boston and southern New Hampshire, managed from Northborough, MA.",
    bandHeading: "Tell us which rooms you want reworked",
    permitShort: "Required once walls, layout or structure change; the plumbing, gas and electrical permits are separate, filed by each licensed trade.",
    permits: {
      intro: "Work spread across several rooms normally brings more than one permit and more than one inspection. For Massachusetts:",
      table: {
        caption: "Permits and rules when several rooms are remodeled in Massachusetts",
        head: ["Permit or rule", "Applies when", "Handled by"],
        rows: [
          ["Building permit", "Walls are moved, or the structure or layout changes.", weOr("Applied for at the town by the contractor's Construction Supervisor License holder; on our remodels we take care of it.", "Applied for at the town by the contractor's Construction Supervisor License holder; the remodeling contract has to name who obtains each permit.")],
          ["Plumbing and gas permits", "Any fixture, drain, supply or gas line that is new or relocated.", "The licensed plumber or gas fitter, who signs for it personally."],
          ["Electrical permit", "New circuits, outlets, lights or appliance connections anywhere in the remodel.", "A Massachusetts-licensed electrician."],
          ["Smoke and CO alarms", "Reworking several rooms may mean the alarms have to meet current smoke and CO rules; the building department decides if yours do.", "Part of the building inspector's review."],
          ["Bedroom escape opening", "Every bedroom, including a new one in a basement, needs an emergency escape opening (an egress window or door).", "Your building department, as part of the building permit."],
          ["Lead-safe renovation rules", "A pre-1978 house where the remodel breaks into over 6 sq ft of paint per room inside, or over 20 sq ft in total outside.", "The firm doing it needs the state's Lead-Safe Renovation Contractor license and a certified renovator directing the job."],
          ["Written contract", "Once the price passes a threshold set by state law, a remodel of an owner-occupied home needs a written contract, and the deposit has a legal limit.", "The contractor, who must hold Home Improvement Contractor registration with the state."],
        ],
      },
      nh: "In New Hampshire, no statewide license exists for contractors; permits for a remodel come from the local building office, plumbers and electricians need New Hampshire state licenses for their share, and the federal EPA RRP rule covers lead-safe work in homes built before 1978.",
    },
    leadSafe: { intro: "A remodel that runs through several rooms of an older house breaks into a lot of old paint: on walls, window and door casings, baseboards and the doors themselves. If the home predates 1978, the state lead-safe rules kick in once that work reaches over 6 square feet of paint in any room, or 20 square feet in total outside." },
    process: {
      steps: [
        { step: "Walk-through, scope and budget", detail: "We go room by room with you, check the structure, the drains, the electrical panel and the heating, and settle the scope and a working budget. The estimate comes itemized." },
        { step: "Design and engineering", detail: "Drawings when walls or layout change, and engineered details when a bearing wall moves." },
        { step: "Permits", detail: "The building department reviews the drawings; each trade files its permit." },
        { step: "Phasing and demolition", detail: "The work is split into phases where it can be, dust barriers are put up, finishes come out only where work is happening, and walls, beams and framing are changed." },
        { step: "Rough-ins and inspections", detail: "Pipes, wiring and ductwork are run through the open framing and inspected, then insulation is inspected before the walls close." },
        { step: "Finishes", detail: "Drywall or plaster repair, trim, flooring, cabinets and paint, phase by phase." },
        { step: "Final sign-offs and house walkthrough", detail: "Each trade and the building inspector sign off; we walk the finished rooms with you and close out the touch-up list." },
      ],
    },
    faqs: [
      { q: "How much does a whole-home remodel cost in Massachusetts?", a: "There is no honest single figure for a project this varied. The rooms involved, the walls that move, the trade work and the finishes set the price, and each remodel is priced after a site visit with an itemized estimate.", more: { href: "#cost", label: "What drives whole-home remodeling cost" } },
      { q: "Do I need a permit for a whole-home or first-floor remodel?", a: "Usually yes, if walls move or the structure or layout changes: Massachusetts requires a building permit from the town for that. Relocated plumbing, gas or wiring needs separate permits pulled by the licensed trades. New finishes in the same places are usually treated as finish work, and your town's building department can confirm what your project needs.", more: { href: `${PERMIT_GUIDE}#overview`, label: "Which projects need a permit" } },
      { q: "Can we live at home during a whole-home remodel?", a: "Often, if the job is phased. Dust barriers seal off the active area, and the sequence can keep one bathroom and a simple kitchen setup working for as long as possible. If the kitchen and all the bathrooms have to be out at the same time, staying somewhere else for that stretch is usually easier." },
      { q: "What does a basement bedroom need?", a: "An emergency escape opening of its own, either an egress window or a door, along with the dry conditions and headroom that any finished basement needs. The building department confirms the requirements during its review of the permit drawings." },
      { q: "Who takes out the trade permits on a whole-home remodel?", a: `The licensed trades, each in its own name: plumbing and gas by the plumber or gas fitter, wiring by the electrician. ${weOr("We file the building permit and book the building inspections.", "The building permit is filed by the contractor's Construction Supervisor License holder, and the remodeling contract has to name who obtains each permit.")}` },
      { q: "Can a load-bearing wall be removed?", a: "In many houses, yes: a beam or other support takes over the load the wall carried, sized by an engineer when needed, under a building permit. Once the wall is open, wiring, pipes or ducts inside it may have to be rerouted, which belongs in the plan from the start." },
      { q: "How long does a whole-home remodel take?", a: "Plan on about 2–4 months of construction for a whole-home remodel, counted from the point when design and permits are complete. Drawings, any engineering and the town's permit review happen before that." },
    ],
    related: ["kitchen-remodeling", "bathroom-remodeling", "home-additions"],
    guides: ["how-to-choose-a-contractor-in-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts"],
    sources: [SOURCES.lead, SOURCES.contract],
  },

  // ===================== INTERIOR PAINTING =====================
  // No photo (owner items O3, O14): text-only hero, typographic OG card. "Ceilings" stays only while the owner confirms it (O3).
  {
    slug: "interior-painting",
    metaTitle: "Interior Painting in MA | Waterfront Construction", // brand included: rendered with absoluteTitle (serp audit 10 Dec 2026 §2)
    metaDescription: "Walls, ceilings, trim and cabinets painted after patching, sanding, caulking and priming. Lead-safe rules for pre-1978 homes. Owner-led, Northborough.",
    h1: "Interior Painting in Central & Eastern Massachusetts",
    summary: "Interior walls, ceilings, trim, doors and cabinets, repainted by Waterfront Construction Inc, the owner-led general contractor from Northborough, MA, after patching, sanding, caulking and priming. Painting indoors seldom calls for a building permit, yet in a house built before 1978 the lead-safe renovation rules cover the prep.",
    cardSummary: "Walls, ceilings, trim, doors and cabinets, painted after patching, sanding, caulking and priming.",
    noun: "painting project",
    og: { slug: "service-interior-painting", alt: "Interior Painting, Waterfront Construction, Northborough, MA" },
    intro: [
      "A room that looks tired soon after painting was usually rushed in the prep: nail holes rolled over, glossy trim never scuffed, water stains back through the new color, or a shiny finish showing every bump. The sheen decides whether a wall survives being wiped.",
      "Older houses often have plaster walls and oil-based enamel on the trim, and both need their own repair and priming. We paint interior walls, ceilings, trim, doors and cabinets; none of our interior work has been written up as a case study here so far.",
    ],
    sections: [
      {
        id: "prep", nav: "Prep", h2: "Room prep before the first coat of interior paint",
        table: {
          caption: "Interior prep tasks and the flaw each one heads off",
          head: ["Task", "Flaw it heads off"],
          rows: [
            ["Clean", "Grease, hand marks and dust come off; paint grips a dirty wall poorly."],
            ["Patch", "Holes, dents and plaster cracks are filled and sanded flush."],
            ["Sand", "Shiny enamel is scuffed dull, or the new coat can peel off in sheets."],
            ["Caulk", "The trim-to-wall seam is filled for one straight edge."],
            ["Prime", "Patches, bare wood and stains are sealed; water and smoke stains need a stain-blocking primer or they ghost through."],
            ["Finish coats", "Colors far apart or a porous surface mean more coats, each at the can's spread rate and dry time."],
          ],
        },
        outro: [
          "Ask at the estimate: are ceilings and closets included, how many coats each surface gets, what primer goes over oil-based trim, and what order the rooms follow.",
        ],
      },
      {
        id: "products", nav: "Paint and sheen", h2: "Picking interior paint and the right sheen",
        bullets: [
          "Walls and ceilings: low-VOC paint cuts the smell; flat and matte hide flaws, while eggshell and satin take scrubbing in hallways and kitchens.",
          "Trim, doors and cabinets: semi-gloss and enamel hold up to hands and cleaning.",
          "Oil-based trim: dull it and use a bonding primer before latex enamel.",
        ],
      },
    ],
    cost: {
      h2: "How much do interior painting jobs cost in Massachusetts?",
      answer: "Indoor pricing comes from the rooms: how many and how big, the shape of the walls and trim, ceiling height, trim to cut in and colors chosen, and patching and sanding often outweigh the painting itself in labor. Each job is priced in an itemized estimate after a look at the rooms.",
      drivers: [
        "How many rooms, and how much wall surface they add up to",
        "Wall and trim condition: the patching and sanding involved",
        "Tall ceilings, stairwells and other hard-to-reach areas",
        "Trim work: window casings, door frames, baseboards and built-ins",
        "Colors and sheens chosen, room by room",
        "Lead-safe containment and cleanup, in a house built before 1978",
        "Cabinets, which need more prep and longer drying than walls",
      ],
      guides: [],
    },
    where: "Homes in the Massachusetts and southern New Hampshire towns listed below, served from Northborough; interior painting has no write-up among our case studies so far.",
    bandHeading: "Tell us which rooms need paint",
    permitShort: "Painting alone normally needs no building permit; lead-safe rules apply in homes built before 1978.",
    permits: {
      intro: "Indoor painting seldom touches the permit office, but one rule can govern the prep. In Massachusetts:",
      table: {
        caption: "Rules for painting the inside of a Massachusetts house",
        head: ["Rule", "Applies when", "Responsible party"],
        rows: [
          ["Building permit", "Indoor painting by itself is not normally permitted work.", "Nothing to file in most cases."],
          ["Lead-safe rules for indoor prep", "Pre-1978 house, once sanding or scraping disturbs more than 6 sq ft of painted surface in any one room.", "The painting company, licensed in Massachusetts as a Lead-Safe Renovation Contractor, with a certified renovator directing the job."],
        ],
      },
      nh: "For New Hampshire homes: no state contractor license, permits from the local building department, and pre-1978 paint prep under the EPA's federal RRP (Renovation, Repair and Painting) rule.",
    },
    leadSafe: { intro: "Sanding painted sills, door edges and stair rails can put lead dust into rooms you live in. In a house built before 1978, past 6 square feet of disturbed paint in one room, the job comes under the Massachusetts lead-safe renovation rules." },
    process: {
      steps: [
        { step: "Room-by-room visit", detail: "Each room is checked for cracks, water stains and glossy trim, and the build year is noted for the lead rules. After colors and sheens are discussed, you get an itemized estimate." },
        { step: "Choosing colors", detail: "We help you settle on a color for each room, judged in that room's own light." },
        { step: "Room setup", detail: "Furniture is centered and covered; floors go under drop cloths." },
        { step: "Surface prep", detail: "Wash, patch, sand, caulk and prime." },
        { step: "Painting order", detail: "Ceilings first, walls next, trim last, each coat waiting out the recoat time on the label." },
        { step: "Touch-ups and handover", detail: "Touch-ups, cleanup and a look at each room with you." },
      ],
    },
    faqs: [
      { q: "What will painting the rooms inside a Massachusetts home cost?", a: "Room count and size, wall and trim condition, ceiling height, the amount of trim and the colors you pick, with patching often the bigger labor share. The itemized estimate follows the visit.", more: { href: "#cost", label: "What drives interior painting cost" } },
      { q: "Could the walls and trim in my older house have lead paint?", a: "In a pre-1978 house, assume painted walls, trim, doors and windows contain lead unless a test says otherwise. Past 6 square feet of disturbed paint in one room: plastic sheeting, no open-flame burning, no power sanding without HEPA, then HEPA vacuuming, wet wiping and a cleaning check.", more: { href: LEAD_SAFE_HREF, label: "Full lead-safe rule list" } },
      { q: "Does painting inside the house need a permit?", a: "Normally not. The lead-safe rules still reach a pre-1978 house once prep disturbs more than 6 square feet of paint in one room.", more: { href: `${PERMIT_GUIDE}#exempt`, label: "Permit-exempt work in Massachusetts" } },
      { q: "Can you paint my kitchen cabinets?", a: "Yes. Doors and hardware come off; surfaces are degreased, sanded and given a bonding primer, then a hard enamel. It takes longer than walls because each coat must dry and cure." },
      { q: "What should I move before the painters arrive?", a: "Pictures, mirrors, small items and valuables. Big furniture usually stays, centered and covered." },
      { q: "How many coats does a wall need?", a: "Normally two finish coats over a primed surface. Strong color changes, patched areas and some deep colors need a primer coat or an extra finish coat." },
      { q: "Which sheen goes on walls, ceilings and trim?", a: "Flat or matte on ceilings and uneven walls, eggshell or satin where walls get wiped, semi-gloss or enamel on trim, doors and cabinets." },
      { q: "How do I pick paint colors for each room?", a: "We help you narrow it down room by room. Check test patches on the wall in daylight and under lamps at night; each room's light changes the color." },
    ],
    related: ["exterior-painting", "home-remodeling", "kitchen-remodeling"],
    guides: ["how-to-choose-a-contractor-in-massachusetts", "do-you-need-a-permit-to-remodel-massachusetts"],
    sources: [SOURCES.lead],
  },
];

// Hero photos (real photos only; exterior painting, whole-home and interior painting have none → gradient hero).
// Each hero must be in its service's gallery (lib/services.ts); the throw below keeps that true.
const HERO_SRC: Partial<Record<HubSlug, string>> = {
  "fiber-cement-siding": "/images/projects/home-addition-exterior-lynnfield-ma-11.webp",
  siding: "/images/projects/home-addition-exterior-lynnfield-ma-18.webp",
  "window-replacement": "/images/projects/home-addition-exterior-lynnfield-ma-13.webp",
  "door-installation": "/images/projects/home-addition-exterior-lynnfield-ma-14.webp",
  decks: "/images/projects/deck-salem-nh-02.webp",
  "kitchen-remodeling": "/images/projects/kitchen-remodel-mansfield-ma-01.webp",
  "bathroom-remodeling": "/images/projects/bathroom-remodels-03.webp",
  "home-additions": "/images/projects/home-addition-exterior-lynnfield-ma-12.webp",
};

if (CONTENT.map((c) => c.slug).join() !== hubServices.map((s) => s.slug).join()) {
  throw new Error("service-content: CONTENT must hold one entry per service, in SERVICE_SLUGS order (D10)");
}

const BY_SLUG = new Map<string, ServiceContent>(CONTENT.map((c) => {
  const s = hubServices.find((x) => x.slug === c.slug);
  if (!s) throw new Error(`service-content: unknown service ${c.slug}`);
  const heroSrc = HERO_SRC[c.slug];
  const hero = heroSrc ? s.gallery.find((g) => g.src === heroSrc) : undefined;
  if (heroSrc && !hero) throw new Error(`service-content: hero ${heroSrc} is not in the ${c.slug} gallery`);
  return [c.slug, { ...c, hero }];
}));

export function getContent(slug: string): ServiceContent | undefined {
  return BY_SLUG.get(slug);
}

// ---------- derived proof (never hand-typed towns) ----------
/** Case studies that document this service (lib/projects.ts services[]). */
export function serviceProjects(slug: HubSlug): Project[] {
  return projects.filter((p) => (p.services as HubSlug[]).includes(slug));
}

/** Guides that exist in lib/posts.ts, in the order listed. */
export function serviceGuides(slugs: string[]) {
  return slugs.map((g) => posts.find((p) => p.slug === g)).filter((p): p is (typeof posts)[number] => Boolean(p));
}

/** Services a testimonial is about: the ONE mapping, TESTIMONIAL_SERVICES (lib/services.ts, lead ruling O6). */
export const testimonialServices = (name: string): ServiceSlug[] => TESTIMONIAL_SERVICES[name]?.services ?? [];

/** Real testimonials for this service (verbatim from lib/site.ts), derived from TESTIMONIAL_SERVICES. */
export function serviceTestimonials(c: ServiceContent) {
  return testimonials.filter((t) => (testimonialServices(t.name) as HubSlug[]).includes(c.slug));
}

/** "Lynnfield, MA" → the served City (undefined for "Massachusetts" or unknown labels). */
export const cityFromLabel = (label: string): City | undefined => {
  const m = label.match(/^(.+), (MA|NH)$/);
  return m ? allCities.find((c) => c.n === m[1] && (c.s ?? "MA") === m[2]) : undefined;
};

export type ProofPlace = { city: City; label: string; projects: Project[]; clients: string[] };
/** Towns where this service is documented: case-study towns + towns of real clients whose testimonial covers it. */
export function proofPlaces(c: ServiceContent): ProofPlace[] {
  const out = new Map<string, ProofPlace>();
  const add = (city: City, label: string) => {
    const k = citySlug(city);
    if (!out.has(k)) out.set(k, { city, label, projects: [], clients: [] });
    return out.get(k)!;
  };
  for (const p of serviceProjects(c.slug)) {
    const city = cityFromLabel(p.location);
    if (city) add(city, p.location).projects.push(p);
  }
  for (const t of serviceTestimonials(c)) {
    const city = cityFromLabel(t.town);
    if (city) add(city, t.town).clients.push(t.name);
  }
  return [...out.values()];
}

/** Card photo candidates for each case study (captioned photos), in order of preference. The hub picks the first
 *  one not already shown on the page (hero/gallery), so the same photo never appears twice. */
const PROJECT_CARD: Record<string, string[]> = {
  "kitchen-remodel-mansfield-ma": ["/images/projects/kitchen-remodel-mansfield-ma-03.webp", "/images/projects/kitchen-remodel-mansfield-ma-01.webp"],
  // BATH03 leads the bathroom hub's hero, so that hub's card falls back to BATH01.
  "bathroom-remodels": ["/images/projects/bathroom-remodels-03.webp", "/images/projects/bathroom-remodels-01.webp"],
  "pool-deck-salem-nh": ["/images/projects/deck-salem-nh-06.webp", "/images/projects/deck-salem-nh-02.webp"],
  "home-addition-needham-ma": ["/images/projects/home-addition-needham-ma-05.webp"],
  "home-addition-exterior-lynnfield-ma": ["/images/projects/home-addition-exterior-lynnfield-ma-16.webp", "/images/projects/home-addition-exterior-lynnfield-ma-12.webp"],
  "home-addition-framing-lynnfield-ma": ["/images/projects/home-addition-lynnfield-ma-06.webp"],
  "exterior-remodel-siding-deck": ["/images/projects/exterior-remodel-siding-deck-ma-01.webp"],
};
// Video stills (low resolution) — described, never used as heroes.
const STILL_ALTS: Record<string, string> = {
  "/images/projects/home-addition-lynnfield-ma-06.webp": "Addition walls sheathed in green and red panels in winter, with a work van parked beside it (video still)",
  "/images/projects/exterior-remodel-siding-deck-ma-01.webp": "New pressure-treated stairs and railings with white lattice skirting beside a house (video still)",
};
export function projectCardImage(p: Project, avoid: Set<string> = new Set()): { src: string; alt: string } {
  const list = PROJECT_CARD[p.slug] ?? [p.cover];
  const src = list.find((x) => !avoid.has(x)) ?? list[0];
  return { src, alt: PHOTO_CAPTIONS[src]?.alt ?? STILL_ALTS[src] ?? "" };
}

export const allContent = () => hubServices.map((s) => ({ service: s, content: getContent(s.slug)! }));
export type { Service };
