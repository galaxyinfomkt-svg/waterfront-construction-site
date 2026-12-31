import HeroLead from "@/components/HeroLead";
import HeroTitle from "@/components/HeroTitle";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import EstimateForm from "@/components/EstimateForm";
import FormBand from "@/components/FormBand";
import CtaRow from "@/components/CtaRow";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import { PhoneIcon, PlusIcon, ArrowLabel } from "@/components/chrome-icons";
import Typeset from "@/components/Typeset";
import { services, allCities, citySlug, site, specialties, hubServices, isSpecialty } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { pageGraph, webPageNode, townServiceNode, breadcrumbNode, imageNode, placeNode, pageUrl } from "@/lib/schema";
import { townCopy, specialtyTownCopy } from "@/lib/town-copy";
import { townPageIndexed } from "@/lib/index-policy";
import HeroPhoto from "@/components/HeroPhoto";
import { serviceTownHero } from "@/lib/hero-photos";
import LocalBody from "@/components/LocalBody";
import LocalText from "@/components/LocalText";
import { localPage, hasSpecialtyPage, specialtyHref, SPECIALTY_PAGES_UPDATED, SHOW_TESTIMONIALS, LOCAL_PAGES_UPDATED } from "@/lib/local-pages";

// Service x town pages: 10 services x 201 places (2,010 pages), all prerendered. Every string comes from
// townCopy() (lib/town-copy.ts), which builds the page only from verifiable data; keep the
// rendered order in sync with townPageText() there (the similarity check measures that text).
// Town-level content (distance Q&As, case studies and reviews by distance) lives on the city hub
// (/service-areas/{town}); this page links up to it once, under "Other services in {place}" (spec §4.3).
export const dynamicParams = false; // closed set: unknown towns 404 instead of rendering on demand

export function generateStaticParams() {
  return [
    ...services.flatMap((s) => allCities.map((c) => ({ slug: s.slug as string, city: citySlug(c) }))),
    // Specialty hubs: only the towns that have authored text; every other town is a 404 (dynamicParams = false).
    ...specialties.flatMap((s) => allCities.filter((c) => hasSpecialtyPage(s.slug, citySlug(c))).map((c) => ({ slug: s.slug as string, city: citySlug(c) }))),
  ];
}

type Props = { params: Promise<{ slug: string; city: string }> };

function resolve(slug: string, city: string) {
  return { s: hubServices.find((x) => x.slug === slug), c: allCities.find((x) => citySlug(x) === city) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, city } = await params;
  const { s, c } = resolve(slug, city);
  if (!s || !c || (isSpecialty(s) && !hasSpecialtyPage(s.slug, city))) return {};
  const k = isSpecialty(s) ? specialtyTownCopy(s, c) : townCopy(s, c);
  // Outside the indexing policy (lib/index-policy.ts): noindex,follow, still canonical to itself.
  // Authored text (lib/local-pages.ts) brings its own meta description; title, H1 and URL never change.
  const lp = localPage(s.slug, city);
  return pageMeta({ title: k.title, absoluteTitle: k.titleIsAbsolute, description: lp?.meta ?? k.description, path: k.path, image: k.og, noindex: !townPageIndexed(s.slug, c) });
}

const block = "mt-12 border-t border-line pt-12"; // body blocks are separated by a hairline

export default async function ServiceTownPage({ params }: Props) {
  const { slug, city } = await params;
  const { s, c } = resolve(slug, city);
  if (!s || !c || (isSpecialty(s) && !hasSpecialtyPage(s.slug, city))) notFound();
  const k = isSpecialty(s) ? specialtyTownCopy(s, c) : townCopy(s, c);
  const url = pageUrl(k.path);
  // Authored page? Then the hero summary, the body and the questions come from data/local/<service>/<town>.json
  // (components/LocalBody.tsx); otherwise the page renders exactly as before.
  const lp = localPage(s.slug, city);
  const showQuote = Boolean(k.quote) && (!lp || SHOW_TESTIMONIALS);

  // No FAQPage here (V4.1): the one service×town question stays visible text only (the town-level Q&As are on the
  // city hub, which carries no FAQPage either, D7).
  const ld = pageGraph([
    webPageNode({
      path: k.path, name: k.h1, description: lp?.meta ?? k.description,
      about: { "@id": `${url}#service` }, mainEntity: { "@id": `${url}#service` },
      primaryImage: k.heroImage?.src, dateModified: lp && !isSpecialty(s) ? LOCAL_PAGES_UPDATED : k.updated.iso,
      relatedLink: k.relatedLinks.map(pageUrl),
    }),
    townServiceNode(s, c, { h1: k.h1, summary: k.schemaSummary }),
    k.heroImage ? imageNode(k.heroImage.src, { caption: k.heroImage.caption, own: true, place: placeNode(c) }) : null,
    breadcrumbNode(k.crumbs),
  ]);

  // The <nav> link lists (nearby places, other services, the one up-link to the city hub): the same in both layouts.
  const navs = (first: boolean) => (
    <>
            {/* NEARBY — the 8 true nearest places, same service ("{Service} in Town, ST" anchors + distance from this place) */}
            <nav aria-labelledby="nearby-h" className={first ? block : undefined}>
              <h2 id="nearby-h" className="text-h2-doc text-navy">{k.nearbyHeading}</h2>
              <ul className="mt-6 rule-list grid sm:grid-cols-2 gap-x-8 sm:border-t-0 sm:[&>li:nth-child(-n+2)]:border-t sm:[&>li:nth-child(-n+2)]:border-line">
                {k.nearby.map((n) => (
                  // Centered row: the town link and its distance side by side (wrapping under it if the cell is narrow).
                  <li key={n.href} className="flex flex-wrap min-h-11 items-center justify-center gap-x-3 py-2">
                    <Link prefetch={false} href={n.href} className="link-nav">{n.label}</Link>{" "}
                    <span className="text-sm text-muted tnum whitespace-nowrap">{n.meta}</span>{" "}
                  </li>
                ))}
              </ul>
            </nav>

            {/* OTHER SERVICES IN THIS PLACE */}
            <nav aria-labelledby="other-h" className={block}>
              <h2 id="other-h" className="text-h2-doc text-navy">{k.otherHeading}</h2>{" "}
              <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
                {k.otherServices.map((o) => (
                  <li key={o.href}><Link prefetch={false} href={o.href} className="chip">{o.label}</Link>{" "}</li>
                ))}
                {specialties.filter((x) => x.slug !== s.slug).map((x) => <li key={x.slug}><Link prefetch={false} href={specialtyHref(x.slug, city)} className="chip">{x.name}</Link>{" "}</li>)}
              </ul>
              {/* The ONE link up to this place's city hub (all ten services there); never in the hero (spec §4.3). */}
              <p className="mt-8"><Link prefetch={false} href={k.cityHub.href} className="link-arrow"><ArrowLabel text={k.cityHub.label} /></Link></p>
            </nav>

    </>
  );

  return (
    <>
      {/* noindex pages carry no JSON-LD (check:schema R00) */}
      {townPageIndexed(s.slug, c) && <JsonLd data={ld} />}

      {/* HERO — answer-first centered text on the left (7/12); the bare estimate form (the page's ONE EstimateForm) in the
          right 5/12 from lg, so the form is above the fold on desktop (V5.3, audit 10 UX-H2). On phones the form follows the
          summary and the call buttons, before the testimonial. The case-study photo leads the proof section. */}
      <section className="page-head page-head--photo">
        <HeroPhoto img={serviceTownHero(s.slug, c)} />
        <div className="container-x py-8 md:py-10 grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-12 lg:grid-rows-[auto_1fr]">
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <Breadcrumbs items={k.crumbs} />
            <h1 className="mt-5 text-h1-long text-navy"><HeroTitle text={k.h1} /></h1>
            <HeroLead className="mt-5 text-lead text-ink/80 max-w-[34em] mx-auto" text={lp ? lp.answer : k.summary} render={(t) => <LocalText text={t} />} />
            {k.heroNote && (
              <p className="mt-4 text-ink/80 max-w-[34em] mx-auto">
                {k.heroNote.text}{" "}
                <Link href={k.heroNote.href} className="link"><ArrowLabel text={k.heroNote.label} /></Link>
              </p>
            )}{" "}
            <div className="mt-8 flex flex-col sm:flex-row sm:justify-center gap-3">
              {/* On desktop the form is right beside this text, so the jump link is for phones and tablets only. */}
              <a href="#estimate" className="btn btn-primary w-full sm:w-auto lg:hidden">{k.cta.estimate}</a>
              <a href={site.phoneHref} className="btn btn-secondary w-full sm:w-auto"><PhoneIcon className="w-4 h-4" /> <span className="tel">{k.cta.phone}</span></a>
            </div>{" "}
            {/* .dot-list-wrap (globals.css): centered, one dotted line from sm; a long credential line stacks instead. */}
            <ul className={`dot-list-wrap eyebrow mt-6${k.trust.join(" · ").length > 40 ? " dot-list-wrap--stack" : ""}`}>
              {k.trust.map((t) => <li key={t}>{t} </li>)}
            </ul>
          </div>

          <EstimateForm className="min-w-0 self-start lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2" />

          {showQuote && k.quote && (
            <figure className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2 border-t border-line pt-6">
              <blockquote className="font-display text-[1.375rem] leading-[1.4] text-navy max-w-[34em] mx-auto">“{k.quote.text}”</blockquote>
              <figcaption className="mt-3 mx-auto max-w-[40em] text-[13px] text-muted text-balance">
                — {k.quote.cite}. {k.quote.disclosure}{" "}
                <a href={site.gbp} target="_blank" rel="noopener noreferrer" className="link">{k.quote.reviewsLabel}</a>
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      {lp ? (
        <LocalBody page={lp} navs={navs(false)} updated={isSpecialty(s) ? SPECIALTY_PAGES_UPDATED : undefined} />
      ) : (
        <>
      {/* BODY — one centered column (46rem, every text centered): facts, proof, rules (first half); the mid-page
          estimate band; then questions and the nearby / sibling-service link blocks (second half) */}
      <section className="section-doc bg-paper">
        <div className="container-x">
          <div className="max-w-[46rem] mx-auto">
            {/* AT A GLANCE — label over value, centered (inherited), 1 / 2 columns */}
            <h2 className="text-h2-doc text-navy">{k.glanceHeading}</h2>
            <dl className="mt-8 grid sm:grid-cols-2 gap-x-8">
              {k.facts.map((f) => (
                <div key={f.dt} className="border-t border-line pt-4 pb-6">
                  <dt className="eyebrow">{f.dt}</dt>
                  <dd className="mt-2 text-base text-ink">
                    {f.href ? <a href={f.href} target="_blank" rel="noopener noreferrer" className="link">{f.dd}</a> : f.dd}
                  </dd>
                </div>
              ))}
            </dl>
            <CtaRow className="mt-6" />

            {/* PROOF — real case studies with their true town and distance; on same-town pages the first card carries
                the page's lead photo (k.heroImage) */}
            <h2 className={`${block} text-h2-doc text-navy`}>{k.proof.heading}</h2>
            {k.proof.cards.length > 0 && (
              <div className={`mt-8 grid gap-x-8 gap-y-12 ${k.proof.cards.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {k.proof.cards.map((card) => {
                  const wide = k.proof.cards.length === 1;
                  return (
                    <div key={card.href} className={`card-ed group ${wide ? "md:grid md:grid-cols-12 md:gap-x-8" : ""}`}>
                      {card.img && (
                        <div className={`media ${wide ? "md:col-span-7 [aspect-ratio:3/2]" : ""}`}>
                          <Image src={card.img} alt={card.alt ?? ""} fill quality={60} sizes="(min-width: 896px) 430px, (min-width: 640px) 50vw, 100vw" className="object-cover" style={card.pos ? { objectPosition: card.pos } : undefined} />
                        </div>
                      )}
                      <div className={wide && card.img ? "md:col-span-5 self-center" : wide ? "md:col-span-12" : ""}>
                        <h3 className={`mt-5 ${wide && card.img ? "md:mt-0" : ""}`}><Link href={card.href}>{card.title}</Link></h3>{" "}
                        <p className="body">{card.caption}</p>{" "}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {k.proof.also.length > 0 && (
              <ul className="mt-6">
                {k.proof.also.map((a) => (
                  <li key={a.href}><Link prefetch={false} href={a.href} className="link-arrow"><ArrowLabel text={a.label} /></Link>{" "}</li>
                ))}
              </ul>
            )}
            {/* This service's (and related services') documented work elsewhere, nearest first: the place and what it
                documents over its distance from this place (label over value rows, centered). */}
            {k.proof.byDistance.length > 0 && (
              <>
                <p className="mt-8 text-sm font-semibold text-ink">{k.proof.byDistanceLabel}</p>{" "}
                <ul className="mt-3 rule-list text-[15px]">
                  {k.proof.byDistance.map((x) => (
                    <li key={`${x.href} ${x.label}`} className="py-3">
                      <span className="block"><Link prefetch={false} href={x.href} className="link">{x.label}</Link></span>{" "}
                      <span className="block mt-0.5 text-sm text-muted tnum">{x.meta}</span>{" "}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <CtaRow className="mt-10" />

            {/* PERMITS AND RULES — state x service rule; the permit authority is this place's */}
            <h2 className={`${block} text-h2-doc text-navy`}>{k.rulesHeading}</h2>
            <p className="mt-5 mx-auto max-w-[38em] text-prose text-ink/80">{k.rules}</p>

            {/* SCOPE — details, costs and timelines live on the service hub */}
            <p className="mt-10 font-semibold text-ink">{k.scopeLabel}</p>{" "}
            <ul className="mt-4 check-list grid sm:grid-cols-2 gap-x-8">
              {k.scope.map((x) => (
                <li key={x} className="py-3 border-t border-line text-ink">{x} </li>
              ))}
            </ul>
            <p className="mt-6"><Link href={k.hubLink.href} className="link-arrow"><ArrowLabel text={k.hubLink.label} /></Link></p>{" "}
            {k.guideLinks.map((g) => (
              <p key={g.href} className="mt-1"><Link href={g.href} className="link-arrow"><ArrowLabel text={g.label} /></Link>{" "}</p>
            ))}
          </div>
        </div>
      </section>

      {/* MID-PAGE ESTIMATE — the bare form again (second, lazy instance), stone between the two paper halves */}
      <FormBand doc short />

      <section className="section-doc bg-paper">
        <div className="container-x">
          <div className="max-w-[46rem] mx-auto">

            {/* QUESTIONS — only ones specific to this place; visible text only, no FAQPage markup (V4.1) */}
            {k.faqs.length > 0 && (
              <>
                <h2 className="text-h2-doc text-navy">{k.faqHeading}</h2>
                <div className="mt-6 faq-list">
                  {k.faqs.map((f) => (
                    <details key={f.q} className="faq-row group">
                      <summary><span className="faq-q">{f.q}</span>{" "}<PlusIcon className="faq-icon" /></summary>
                      <div className="faq-a"><p>{f.a}</p></div>
                    </details>
                  ))}
                </div>
              </>
            )}

            {navs(k.faqs.length > 0)}
            <p className="mt-12 mx-auto max-w-[40em] text-[13px] text-muted">
              {k.footnote} {k.updated.label} <time dateTime={k.updated.iso}>{k.updated.date}</time>.
            </p>
          </div>
        </div>
      </section>
        </>
      )}
    </>
  );
}
