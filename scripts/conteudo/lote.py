#!/usr/bin/env python3
"""Batch helper for writing the local pages town by town (11 pages per town: hub + 10 services).

  python scripts/conteudo/lote.py pending               towns without all 11 pages, nearest to Northborough first
  python scripts/conteudo/lote.py prompt <town>         the standard writer brief for that town
  python scripts/conteudo/lote.py check <town>          fact lock for the town + similarity gate on everything
  python scripts/conteudo/lote.py build                 both gates on everything, then lib/local-pages.generated.ts

A town is finished only when `check` prints APROVADO twice. Nothing here publishes anything.
"""
import glob, json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FACTS = os.path.join(ROOT, "data", "facts")
LOCAL = os.path.join(ROOT, "data", "local")
SERVICES = ["siding", "window-replacement", "door-installation", "decks", "exterior-painting", "kitchen-remodeling",
            "bathroom-remodeling", "home-additions", "home-remodeling", "interior-painting"]
KINDS = ["_hub"] + SERVICES
EXTRA = ["fiber-cement-siding"]  # specialty hubs: optional town pages, checked when the file exists

BRIEF = """You write 11 web pages for Waterfront Construction, Inc. (owner-led general contractor, 44 Bearfoot Road,
Northborough, MA) about {label}: the city hub and one page per service. American English, written as a builder
who has read the town's fact sheet, not as a marketer.

READ FIRST, IN FULL
- data/facts/{slug}.json         the ONLY town facts you may use (numbers, neighbours, our jobs and what they show)
- data/facts/_services.json      statewide rules, the shared numbers, and each service's one subject
- data/facts/_company.json       confirmed company facts, what is NOT confirmed, forbidden words
- data/local/*/northborough.json and data/local/*/marlborough.json: finished examples (read for the standard;
  do not reuse their sentences: the meter will catch it)

NO "measured" BLOCK IN THE SHEET? The town has no Census/MHC/NOAA data yet: collect it first (see
METODO-CONTEUDO-UNICO.md) or stop and report. Without local facts the page cannot be unique.
NO "researched" BLOCK? Find the building department on the town's own site (office, address, how permits are
filed) and any local bylaw (historic district, demolition delay, wetlands) and add it to
data/facts/_researched.json with URL and date. If you cannot confirm it, name no office.

ONE FILE PER PAGE: data/local/<service>/{slug}.json and data/local/_hub/{slug}.json
Fields: service, town, meta (<=155 chars), answer (2-3 sentences, names the town), sections (2-4 of
{{heading, paragraphs}}), job ({{projectId, heading, text}} for one case study in "ourDocumentedJobs", saying
plainly what it does and does not show; or null), faqs (exactly 3), sources, and "derived" for sums
(e.g. {{"2970": "1620+1350"}}). Service pages 450-700 words, hub 600-900 (the lock accepts 380-700 and 420-900).
Every service page links, inside the text, to [its service page](/services/<service>) and to
[the city page](/service-areas/{slug}).

RULES THE GATES ENFORCE
1. Every number comes from the sheet or _services.json. No price, duration, warranty, job count, rating.
2. No "most homeowners here..." or "we usually find...": we have no record of it. Say what the data implies.
3. Each headline fact (decade shares, building types, heating fuel, home value, historic inventory, frost and
   ice counts, snow and wind figures, permit office) leads on ONE page and appears on at most one other.
4. Stay inside the service's subject (_services.json "subjects"). Statewide rules are said in your own words,
   briefly, and only where they change the job; the full rule lives on /services/<service>.
5. No sentence may repeat another page, on this town or any other. Vary openers.
6. Banned: best, #1, premier, guarantee, trusted, "not just", "whether you", exclamation marks, em dashes,
   testimonial names, "licensed/certified/insured" about us.

THEN RUN  python scripts/conteudo/lote.py check {slug}  until it prints APROVADO twice. List the facts you
could not confirm instead of writing around them.
"""


def run(args):
    return subprocess.run([sys.executable] + args, env=dict(os.environ, PYTHONIOENCODING="utf-8")).returncode


def towns():
    out = []
    for f in glob.glob(os.path.join(FACTS, "*.json")):
        slug = os.path.basename(f)[:-5]
        if slug.startswith("_"): continue
        d = json.load(open(f, encoding="utf-8"))
        done = sum(os.path.exists(os.path.join(LOCAL, k, slug + ".json")) for k in KINDS)
        miles = (d.get("fromNorthborough") or {}).get("miles") or 0
        out.append((miles, slug, done, "measured" in d, "researched" in d))
    return sorted(out)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "pending"
    if cmd == "pending":
        t = towns(); left = [x for x in t if x[2] < len(KINDS)]
        print("%d places, %d finished, %d to write (%d pages); %d still lack measured data" % (
            len(t), len(t) - len(left), len(left), sum(len(KINDS) - x[2] for x in left), sum(not x[3] for x in left)))
        for miles, slug, done, m, r in left:
            print("  %-26s %3s mi  %2d/11  %s %s" % (slug, miles, done, "data" if m else "NO-DATA", "office" if r else "no-office"))
    elif cmd == "prompt":
        for slug in sys.argv[2:]:
            d = json.load(open(os.path.join(FACTS, slug + ".json"), encoding="utf-8"))
            print(BRIEF.format(slug=slug, label=d["label"]))
    elif cmd == "check":
        slug = sys.argv[2]
        pages = [k + "/" + slug for k in KINDS if os.path.exists(os.path.join(LOCAL, k, slug + ".json"))]
        if len(pages) < len(KINDS): print("only %d of 11 pages exist for %s" % (len(pages), slug))
        pages += [k + "/" + slug for k in EXTRA if os.path.exists(os.path.join(LOCAL, k, slug + ".json"))]
        a = run([os.path.join(ROOT, "scripts", "conteudo", "trava.py")] + pages) if pages else 1
        b = run([os.path.join(ROOT, "scripts", "conteudo", "semelhanca.py"), "--gate", "0.10", "--focus", slug])
        sys.exit(1 if (a or b) else 0)
    elif cmd == "build":
        sys.exit(run([os.path.join(ROOT, "scripts", "conteudo", "gera_local.py")]))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
