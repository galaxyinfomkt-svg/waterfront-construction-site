# -*- coding: utf-8 -*-
"""Fact-lock gate for the authored local pages.

  data/local/<service>/<town>.json   service x town page (/services/<service>/<town>)
  data/local/_hub/<town>.json        city hub (/service-areas/<town>)

A page passes only if:
  - it has every field; 2-4 sections; exactly 3 questions; meta <= 155 characters;
  - body length: service page 380-700 words, hub 420-900 words (new pages: 450-700 and 600-900);
  - every NUMBER is in that town's fact sheet (data/facts/<town>.json), in the shared list of
    data/facts/_services.json, or declared in "derived" as a sum/difference of allowed numbers;
  - no unconfirmed claim (price, duration, warranty years, job counts, credentials, testimonials as
    Google reviews...) and none of the forbidden words in data/facts/_company.json;
  - the job it cites exists; a job that does not show this service must be described as such;
  - it names no place other than this town, its 8 nearest served places, Northborough and job towns;
  - no machine-written filler.
Usage:  python scripts/conteudo/trava.py [siding/marlborough _hub/northborough ...]
Exit 1 if any page fails. Pure Python.
"""
import glob, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LOCAL = os.path.join(ROOT, "data", "local")
FACTS = os.path.join(ROOT, "data", "facts")
SERVICES = ["siding", "window-replacement", "door-installation", "decks", "exterior-painting", "kitchen-remodeling",
            "bathroom-remodeling", "home-additions", "home-remodeling", "interior-painting",
            "fiber-cement-siding"]  # specialty hub (lib/services.ts SPECIALTY_SLUGS): town pages only where a file exists
LIMITS = {"service": (380, 700), "hub": (420, 900)}  # Fase 2 (23/12/2026): new pages aim at 450-700 and 600-900
MAX_META = 155

SVC = json.load(open(os.path.join(FACTS, "_services.json"), encoding="utf-8"))
COMPANY = json.load(open(os.path.join(FACTS, "_company.json"), encoding="utf-8"))
UNIVERSAL = set(SVC["universalNumbers"])
BANNED_PATTERNS = [
    (r"\b\d+\+?\s*(years?|yrs?) (of experience|in business)", "years in business"),
    (r"\b\d+\+\s*(projects|homes|jobs|towns)", "job or town count"),
    (r"\bwarrant\w*", "warranty (not confirmed by the owner)"),
    (r"(?<!pounds )per (square|sq\.?) ?(foot|ft)", "price per square foot"),
    (r"\bfinanc", "financing"),
    (r"\b(CertainTeed|Alside|Therma-Tru|AZEK|Trex|TimberTech|Andersen|Pella|Marvin|ProVia|Harvey|James Hardie|Hardie|LP SmartSide|Sherwin|Benjamin Moore)\b", "brand without evidence"),
    (r"\bCSL\b|Construction Supervisor", "CSL (not confirmed)"),
    (r"\b(we are|we're|we have been|fully|state)[ -](licensed|certified)\b|\blicensed (and|&) (insured|bonded)|\b(licensed|certified) (contractor|installer|remodeler|builder|painter)s?\b", "licence/certification claim (not confirmed)"),
    (r"\binsured\b|\binsurance\b", "insurance claim (no carrier confirmed)"),
    (r"\b(takes?|took|lasts?|within|in about|in roughly|in under)\s+(a|one|two|three|four|five|six|\d+)(\s*(to|-)\s*\w+)?\s+(days?|weeks?|months?)\b", "duration (not confirmed by the owner)"),
    (r"\b(days?|weeks?) (on site|to complete|from start)", "duration (not confirmed by the owner)"),
    (r"\bKaren M\.|\bDave R\.|\bPriya S\.|\bTom & Lisa|\bRafael C\.|\bSusan D\.", "testimonial cited in authored text"),
    (r"\bour (crew|crews|team) (always|never)\b", "practice claim"),
]
TELLS = [r"\bnot just\b", r"\bmore than just\b", r"\bwhether you('| a)re\b", r"\blook no further\b", r"\bwhen it comes to\b",
         r"\bin today'?s\b", r"\bnestled\b", r"\bboasts?\b", r"\bseamless", r"\bpeace of mind\b", r"\bcurb appeal\b",
         r"\btransform(s|ed|ing)? your\b", r"\belevate\b", r"\bunlock\b", r"\bstate[- ]of[- ]the[- ]art\b", r"\bsecond to none\b",
         r"\bdream (home|kitchen|bath)", r"\bone-stop\b", r"\btop-notch\b", r"\bhigh-quality\b", r"\bquality craftsmanship\b",
         r"\bit's not\b[^.]{0,40}\bit's\b", r"!", "\u2014", r"\bdelve\b", r"\btapestry\b", r"\bvibrant\b", r"\bcharming\b"]

SHEETS = {}
for f in glob.glob(os.path.join(FACTS, "*.json")):
    b = os.path.basename(f)
    if b.startswith("_"): continue
    d = json.load(open(f, encoding="utf-8"))
    SHEETS[d["slug"]] = d
PLACE_NAMES = {d["town"] for d in SHEETS.values()}
# names that are also ordinary words or parts of other names: reported, not failed
AMBIGUOUS = {"Reading", "Salem", "Hudson", "Bedford", "Concord", "Lincoln", "Harvard", "Berlin", "Sterling", "Norfolk",
             "Worcester", "Middlesex", "Wayland", "Dover", "Boston", "Grafton", "Windham", "Hampstead", "Milton"}


LINK = re.compile(r"\[([^\]]+)\]\((/[^)\s]*)\)")
LINK_OK = re.compile(r"^/(services/[a-z-]+(/[a-z0-9-]+)?|service-areas/[a-z0-9-]+|projects(/[a-z0-9-]+)?|blog/[a-z0-9-]+|gallery|reviews|contact|about)$")


def raw_parts(p):
    out = [p["answer"]]
    for s in p["sections"]:
        out += list(s["paragraphs"])
    if p.get("job"): out.append(p["job"]["text"])
    for q in p["faqs"]: out += [q["q"], q["a"]]
    return out


def parts(p):
    return [LINK.sub(r"\1", x) for x in raw_parts(p)]


def heads(p):
    return [s["heading"] for s in p["sections"]] + ([p["job"].get("heading", "")] if p.get("job") else [])


def word_count(p):
    return len(re.findall(r"[A-Za-z0-9$%'\u2019.,#()/-]+", " ".join(parts(p))))


def check(path):
    errs, warns = [], []
    rel = os.path.relpath(path, LOCAL).replace("\\", "/")[:-5]
    try:
        p = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        return rel, 0, ["invalid JSON: %s" % e], []
    svc, town = rel.split("/")
    kind = "hub" if svc == "_hub" else "service"
    for k in ("service", "town", "meta", "answer", "sections", "job", "faqs", "sources"):
        if k not in p: errs.append("missing field: " + k)
    if errs: return rel, 0, errs, warns
    if p["service"] != svc or p["town"] != town: errs.append("service/town do not match the file path")
    if kind == "service" and svc not in SERVICES: errs.append("unknown service")
    if svc == "fiber-cement-siding" and town == "northborough": errs.append("the hub /services/fiber-cement-siding is the Northborough page")
    sheet = SHEETS.get(town)
    if not sheet: return rel, 0, errs + ["no fact sheet for town"], warns
    if not 2 <= len(p["sections"]) <= 4: errs.append("2 to 4 sections required")
    for s in p["sections"]:
        if not s.get("heading") or not s.get("paragraphs"): errs.append("section without heading or paragraphs")
    if len(p["faqs"]) != 3: errs.append("exactly 3 questions required")
    if len(p["meta"]) > MAX_META: errs.append("meta is %d characters (max %d)" % (len(p["meta"]), MAX_META))
    n = word_count(p)
    lo, hi = LIMITS[kind]
    if not lo <= n <= hi: errs.append("body is %d words (must be %d-%d)" % (n, lo, hi))
    text = " ".join(parts(p) + heads(p) + [p["meta"]])
    if sheet["town"] not in p["answer"]: errs.append("the answer does not name the town")

    # numbers
    allowed = set(sheet["_allowedNumbers"]) | UNIVERSAL
    for k, formula in (p.get("derived") or {}).items():
        terms = [t.strip() for t in re.split(r"[+\-]", formula)]
        if not all(t in allowed for t in terms):
            errs.append("derived %s uses a number that is not in the fact sheet: %s" % (k, formula))
        elif abs(eval(formula, {"__builtins__": {}}) - float(k)) > 1e-9:
            errs.append("derived %s does not equal %s" % (k, formula))
        else:
            allowed.add(k)
    scan = re.sub(r"\b(454 CMR 22\.00|310 CMR 10\.02|310 CMR 15\.000|780 CMR|M\.G\.L\. c\.\s?\d+[A-Z]?|c\.\s?\d+[A-Z]?|IRC R\d+|NEC [\d.()A-Z]+|25C)", " ", text)
    for tok in re.findall(r"(?<![\w#])\d[\d,]*(?:\.\d+)?", scan):
        t = tok.replace(",", "").rstrip(".")
        if t not in allowed and t.lstrip("0") not in allowed:
            errs.append("number not in the fact sheet: " + tok)
    for tok in re.findall(r"#(\d+)", text):
        if tok not in allowed: errs.append("number not in the fact sheet: #" + tok)

    # banned claims
    for w in COMPANY["forbiddenWords"]:
        if re.search(r"(?<![\w-])" + re.escape(w) + r"(?![\w-])", text, re.I): errs.append("forbidden word: " + w)
    for pat, why in BANNED_PATTERNS:
        m = re.search(pat, text, re.I)
        if m: errs.append("%s: \"%s\"" % (why, m.group(0)))
    for pat in TELLS:
        m = re.search(pat, text, re.I)
        if m: errs.append("filler / machine phrasing: \"%s\"" % m.group(0))

    # dollar amounts: only the Census median home value of this town
    mv = str((sheet.get("measured") or {}).get("medianHomeValue") or "")
    for tok in re.findall(r"\$\s?([\d,]+)", text):
        if tok.replace(",", "") != mv: errs.append("price (not confirmed by the owner): $" + tok)

    # the cited job
    jobs = {j["projectId"]: j for j in sheet["ourDocumentedJobs"]}
    if p["job"]:
        j = jobs.get(p["job"].get("projectId"))
        if not j: errs.append("job is not one of our documented case studies")
        elif kind == "service" and svc not in j["shows"]:
            if not re.search(r"\b(not|no)\b", p["job"]["text"]): errs.append("job %s does not show %s and the text does not say so" % (j["projectId"], svc))
            else: warns.append("job %s does not show %s (text says so)" % (j["projectId"], svc))
        if not p["job"].get("heading"): errs.append("job text without a heading")

    # other places
    ok = {sheet["town"], "Northborough"} | {x["town"] for x in sheet["nearestServedPlaces"]} | {j["town"].split(",")[0] for j in jobs.values()}
    scrub = re.sub(r"\b[A-Z][a-z]+ (Street|Square|Avenue|Road|Common|County|Commission|River|Pond|Lake)\b", " ", text)
    # a match that sits inside a longer allowed name ("Brookfield" inside an allowed "North Brookfield") is not a hit
    ok_spans = [m.span() for n in ok for m in re.finditer(r"\b" + re.escape(n) + r"\b", scrub)]
    def hit(name):
        return any(not any(a <= m.start() and m.end() <= b and (b - a) > len(name) for a, b in ok_spans)
                   for m in re.finditer(r"\b" + re.escape(name) + r"\b", scrub))
    for name in PLACE_NAMES - ok:
        if hit(name):
            (warns if name in AMBIGUOUS else errs).append("names a place that is neither a neighbour nor a job town: " + name)
    if not p["sources"]: errs.append("sources empty")
    links = [m.group(2) for x in raw_parts(p) for m in LINK.finditer(x)]
    for l in links:
        if not LINK_OK.match(l): errs.append("link to an unknown kind of page: " + l)
        if l.startswith("/service-areas/") and l.split("/")[2] not in SHEETS: errs.append("link to a place we do not serve: " + l)
        if l.startswith("/services/") and l.split("/")[2] not in SERVICES: errs.append("link to an unknown service: " + l)
    if kind == "service":
        if "/services/" + svc not in links: errs.append("no link to the service page /services/" + svc)
        if "/service-areas/" + town not in links: errs.append("no link to the city page /service-areas/" + town)

    return rel, n, errs, warns


def all_files():
    return sorted(glob.glob(os.path.join(LOCAL, "*", "*.json")))


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    files = [os.path.join(LOCAL, a + ".json") for a in args] or all_files()
    bad = 0
    for f in files:
        rel, n, errs, warns = check(f)
        print("%-4s %-40s %4d words" % ("FAIL" if errs else "ok", rel, n))
        for e in errs: print("       x", e)
        for w in warns: print("       ?", w)
        bad += bool(errs)
    print("\n%d pages, %d failed" % (len(files), bad))
    print("REPROVADO" if bad else "APROVADO")
    sys.exit(1 if bad else 0)
