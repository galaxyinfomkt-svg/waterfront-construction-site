import Image from "next/image";
import Link from "next/link";
import FormBand from "@/components/FormBand";
import LocalText from "@/components/LocalText";
import { PlusIcon } from "@/components/chrome-icons";
import { getProject } from "@/lib/projects";
import { LOCAL_PAGES_UPDATED, LOCAL_PAGES_UPDATED_LABEL, type LocalPage } from "@/lib/local-pages";

// Body of a page that has authored text (service x town or city hub). Replaces the template body: no at-a-glance
// table, no list of the 11 proofs by distance, no shared rules paragraph and no scope list. The authored text links
// once to the city page and once to the service page instead. The <nav> link lists passed in `navs` (nearby places,
// other services, the city hub) stay as they were. Every fixed word printed here is mirrored in FRAME of
// scripts/conteudo/semelhanca.py; change both together.
const block = "mt-12 border-t border-line pt-12";

export default function LocalBody({ page, navs, lead, updated }: { page: LocalPage; navs: React.ReactNode; lead?: React.ReactNode; updated?: { iso: string; label: string } }) {
  const project = page.job ? getProject(page.job.projectId) : undefined;
  const photo = project ? project.photos.find((x) => x.src === project.cover) : undefined;
  return (
    <>
      <section className="section-doc bg-paper">
        <div className="container-x">
          <div className="max-w-[46rem] mx-auto">
            {/* city hubs: the list of the ten service pages comes first, as before */}
            {lead && <div className="mb-12 border-b border-line pb-12">{lead}</div>}
            {page.sections.map((s, i) => (
              <div key={s.heading} className={i > 0 ? block : undefined}>
                <h2 className="text-h2-doc text-navy">{s.heading}</h2>
                {s.paragraphs.map((t, j) => (
                  <p key={j} className="mt-5 mx-auto max-w-[38em] text-prose text-ink/80"><LocalText text={t} /></p>
                ))}
              </div>
            ))}

            {page.job && project && (
              <div className={block}>
                <h2 className="text-h2-doc text-navy">{page.job.heading}</h2>
                <div className="mt-8 card-ed group md:grid md:grid-cols-12 md:gap-x-8">
                  <div className="media md:col-span-7 [aspect-ratio:3/2]">
                    <Image src={project.cover} alt={photo?.alt ?? project.title} fill quality={60} sizes="(min-width: 896px) 430px, 100vw" className="object-cover" />
                  </div>
                  <div className="md:col-span-5 self-center">
                    <h3 className="mt-5 md:mt-0"><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>{" "}
                    <p className="body"><LocalText text={page.job.text} /></p>{" "}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <FormBand doc short />

      <section className="section-doc bg-paper">
        <div className="container-x">
          <div className="max-w-[46rem] mx-auto">
            <h2 className="text-h2-doc text-navy">Questions</h2>
            <div className="mt-6 faq-list">
              {page.faqs.map((f) => (
                <details key={f.q} className="faq-row group">
                  <summary><span className="faq-q">{f.q}</span>{" "}<PlusIcon className="faq-icon" /></summary>
                  <div className="faq-a"><p><LocalText text={f.a} /></p></div>
                </details>
              ))}
            </div>

            <div className={block}>{navs}</div>

            <p className="mt-12 mx-auto max-w-[40em] text-[13px] text-muted">
              Sources: {page.sources} Updated <time dateTime={updated?.iso ?? LOCAL_PAGES_UPDATED}>{updated?.label ?? LOCAL_PAGES_UPDATED_LABEL}</time>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
