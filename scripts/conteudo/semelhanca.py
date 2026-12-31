#!/usr/bin/env python3
"""Similarity meter for the authored local pages (pure Python, no installs).

Jaccard similarity on 3-word shingles (same measure as the audit's sim.py / analyze.py), MAIN CONTENT only:
no header, menu, footer, <nav> link lists or estimate form (the crawl the audit used drops <nav> too).

Two layers are measured:
  body   the text written for the page (data/local/**.json)
  frame  the fixed words the NEW layout prints around that text on every page (breadcrumbs, H1, buttons,
         trust line, labels, the case-study title, "Questions", "Sources", the date; the testimonial quote
         only if SHOW_TESTIMONIALS is turned on). Kept in sync by hand with components/LocalBody.tsx and
         the two page.tsx files.

Every run is done twice: text as written, and with all 201 place names (plus "ma"/"nh") removed, so a page
cannot pass just by naming its town.

  python scripts/conteudo/semelhanca.py                    body + frame, all authored pairs
  python scripts/conteudo/semelhanca.py --body-only        body alone
  python scripts/conteudo/semelhanca.py --against PAGES    also every authored page x every crawled page
                                                           (pages.json of the audit crawl: list of {url,text})
  python scripts/conteudo/semelhanca.py --gate 0.10        exit 1 if any pair (body+frame) is above 10%
  python scripts/conteudo/semelhanca.py --json out.json    write the numbers
"""
import argparse, glob, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LOCAL = os.path.join(ROOT, "data", "local")
FACTS = os.path.join(ROOT, "data", "facts")

SERVICE = {  # slug: (breadcrumb name = services[].name, H1 noun = SERVICE_LOCAL.h1, guide noun = SERVICE_LOCAL.noun)
    "siding": ("Siding", "Siding Installation & Replacement", "siding"),
    "fiber-cement-siding": ("Fiber Cement Siding", "Fiber Cement Siding", "fiber cement siding"),
    "window-replacement": ("Window Replacement", "Window Replacement", "window replacement"),
    "door-installation": ("Door Installation", "Entry & Patio Door Installation", "entry and patio door installation"),
    "decks": ("Decks", "Deck Design & Construction", "deck building"),
    "exterior-painting": ("Exterior Painting", "Exterior House Painting", "exterior painting"),
    "kitchen-remodeling": ("Kitchen Remodeling", "Kitchen Remodeling", "kitchen remodeling"),
    "bathroom-remodeling": ("Bathroom Remodeling", "Bathroom Remodeling", "bathroom remodeling"),
    "home-additions": ("Home Additions", "Home Additions", "home additions"),
    "home-remodeling": ("Home Remodeling", "Whole-Home & Interior Remodeling", "whole-home remodeling"),
    "interior-painting": ("Interior Painting", "Interior Painting", "interior painting"),
}
# Testimonials the layout quotes (lib/site.ts + TESTIMONIAL_SERVICES): town -> (services, quote + cite line)
QUOTES = {
    "northborough": (["decks", "home-additions"], "They built our deck and a small addition. Great communication the whole way. Exactly what you want in a contractor. Priya S., Northborough, MA Apr 2026. Shared with permission by our client. Our Google reviews"),
    "marlborough": (["home-remodeling"], "Full first-floor remodel. The team treated our home like their own and the quality is outstanding. Worth every penny. Tom & Lisa B., Marlborough, MA Mar 2026. Shared with permission by our client. Our Google reviews"),
    "westborough": (["siding", "window-replacement"], "New siding and windows completely transformed the house. Professional from the estimate to the final walkthrough, highly recommend. Dave R., Westborough, MA Apr 2026. Shared with permission by our client. Our Google reviews"),
    "shrewsbury": (["kitchen-remodeling", "bathroom-remodeling"], "Ernando's crew remodeled our kitchen and a bathroom. Clean, on schedule, and the finish work is flawless. We get compliments constantly. Karen M., Shrewsbury, MA May 2026. Shared with permission by our client. Our Google reviews"),
    "hudson": (["bathroom-remodeling"], "Honest pricing and no surprises. Our bathroom looks like it belongs in a magazine. Will definitely hire again. Rafael C., Hudson, MA Feb 2026. Shared with permission by our client. Our Google reviews"),
    "framingham": (["kitchen-remodeling"], "From the first phone call they were responsive and professional. The kitchen came out beautiful and on budget. Susan D., Framingham, MA Jan 2026. Shared with permission by our client. Our Google reviews"),
}
UPDATED = "Updated December 10, 2026."
# The new layout does NOT quote the six site testimonials on authored pages (SHOW_TESTIMONIALS = false in
# lib/local-pages.ts) until the owner confirms each one is a real, linkable
# review (audit 2026-12-10, section 1.3). Set to True here if that switch is turned on.
SHOW_TESTIMONIALS = False


def sheet(town):
    return json.load(open(os.path.join(FACTS, town + ".json"), encoding="utf-8"))


# Fase 2 (23/12/2026): the live pages also print, inside <main>, the hero photo caption (one per service, one per
# hub, data/facts/_hero_captions.json, read from the live site), the HIC trust line (MA only) and the one-line
# estimate band (components/FormBand.tsx). They are now part of the frame, so the gate measures what the crawl sees.
CAPTIONS = json.load(open(os.path.join(FACTS, "_hero_captions.json"), encoding="utf-8"))
FORMBAND = "Free estimate Tell us about your project Insured"  # FormBand short on town pages (heading + Insured seal)
POOLS = json.load(open(os.path.join(FACTS, "_hero_pools.json"), encoding="utf-8"))
_PLACE = {"LYNN": "Lynnfield, MA", "MANS": "Mansfield, MA", "SALEM": "Salem, NH", "NEED": "Needham, MA", "BATHS": ""}
_PREFIX = {"HA": "home-addition-exterior-lynnfield-ma", "MAN": "kitchen-remodel-mansfield-ma", "BATH": "bathroom-remodels",
           "SAL": "deck-salem-nh", "SALB": "deck-salem-nh-before", "NEE": "home-addition-needham-ma"}
PHOTO = {}
for _m in re.finditer(r'src: (\w+)\((\d+)\), \.\.\.(\w+),.*?caption: "([^"]+)"', open(os.path.join(ROOT, "lib", "services.ts"), encoding="utf-8").read()):
    _pl = _PLACE.get(_m.group(3), "")
    PHOTO["%s-%02d" % (_PREFIX[_m.group(1)], int(_m.group(2)))] = "Photo: " + _m.group(4).rstrip(". ") + (", " + _pl if _pl else "")


def hero_caption(svc, town):
    """lib/hero-photos.ts serviceTownHero: pool index by a 31-hash of "<service>/<town>"; 0 = the service hub photo."""
    pool = POOLS.get(svc) or []
    if not pool: return CAPTIONS["services"].get(svc) or ""
    h = 0
    for ch in "%s/%s" % (svc, town): h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    i = h % len(pool)
    return CAPTIONS["services"].get(svc) or "" if i == 0 else PHOTO[pool[i]]


def trust(t):
    return "Insured" if t.get("state") == "NH" else "MA HIC Reg. #196540 Insured"  # "Insured" back (owner 23/12 15h58)


def frame(p):
    t = sheet(p["town"]); TL = t["label"]
    if p["service"] == "_hub":
        q = QUOTES.get(p["town"], (None, ""))[1] if SHOW_TESTIMONIALS else ""
        return ("%s Home Service areas %s General Contractor in %s Get a free estimate (508) 816-2726 %s %s "
                "%s Questions Sources: %s"
                % (CAPTIONS["hubs"].get(p["town"]) or "", TL, TL, trust(t), q, FORMBAND, UPDATED))
    name, h1, noun = SERVICE[p["service"]]
    q = QUOTES.get(p["town"], ([], ""))
    quote = q[1] if SHOW_TESTIMONIALS and p["service"] in q[0] else ""
    job = ""
    if p.get("job"):
        for j in t["ourDocumentedJobs"]:
            if j["projectId"] == p["job"]["projectId"]: job = j["title"]
    # The links to the city page and the service page are written INTO the authored text ([text](/path)), so
    # the template prints no fixed link sentence (trava.py requires both links on every service page).
    return ("%s Home Services %s %s %s in %s Get a free estimate (508) 816-2726 %s %s %s "
            "%s Questions Sources: %s"
            % (hero_caption(p["service"], p["town"]), name, TL, h1, TL, trust(t), quote, job, FORMBAND, UPDATED))


LINK_LABEL = {"siding": "Siding", "window-replacement": "Window replacement", "door-installation": "Doors", "decks": "Decks",
              "exterior-painting": "Exterior painting", "kitchen-remodeling": "Kitchen remodeling",
              "bathroom-remodeling": "Bathroom remodeling", "home-additions": "Additions",
              "home-remodeling": "Whole-home remodeling", "interior-painting": "Interior painting"}


def chrome(p):
    """Header, footer, the estimate band and the <nav> link lists: what a whole-page measure adds (--chrome)."""
    fixed = " ".join(l.split(": ", 1)[1] for l in open(os.path.join(FACTS, "_chrome.txt"), encoding="utf-8")
                     if l.startswith(("HEADER", "FOOTER", "FORMBAND")))
    t = sheet(p["town"])
    if p["service"] == "_hub":
        navs = "Our services in %s " % t["label"] + " ".join(LINK_LABEL.values()) + " Nearby places we serve " + \
            " ".join("%s %d mi %s" % (n["label"], n["miles"], n["direction"]) for n in t["nearestServedPlaces"])
    else:
        L = LINK_LABEL[p["service"]]
        navs = "Nearby places we serve " + " ".join("%s in %s %d mi %s" % (L, n["label"], n["miles"], n["direction"]) for n in t["nearestServedPlaces"]) + \
            " Other services in %s " % t["label"] + " ".join(v for k, v in LINK_LABEL.items() if k != p["service"]) + \
            " All ten services in %s" % t["label"]
    return fixed + " " + navs


def words(t):
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", t.lower().replace("\u2019", "'"))


def shingles(t, n=3):
    w = words(t)
    return {" ".join(w[i:i + n]) for i in range(len(w) - n + 1)}


def jac(a, b):
    if not a or not b: return 0.0
    i = len(a & b)
    return i / (len(a) + len(b) - i)


LINK = re.compile(r"\[([^\]]+)\]\((/[^)\s]*)\)")


def plain(t):
    """Authored text may carry internal links as [text](/path); only the visible text counts."""
    return LINK.sub(r"\1", t)


def body(p):
    return plain(_body(p))


def _body(p):
    out = [p["answer"]]
    for s in p["sections"]:
        out += [s["heading"], *s["paragraphs"]]
    if p.get("job"): out += [p["job"].get("heading", ""), p["job"]["text"]]
    for f in p["faqs"]: out += [f["q"], f["a"]]
    out.append(p.get("sources", ""))
    return "\n".join(out)


def place_names():
    n = set()
    for f in glob.glob(os.path.join(FACTS, "*.json")):
        if os.path.basename(f).startswith("_"): continue
        n.add(json.load(open(f, encoding="utf-8"))["town"].lower())
    return sorted(n, key=len, reverse=True)


NAMES = None
def strip_places(t):
    global NAMES
    NAMES = NAMES or place_names()
    t = t.lower().replace("\u2019", "'")
    for n in NAMES:
        t = re.sub(r"\b" + re.escape(n) + r"(?:'s)?\b", " ", t)
    return re.sub(r"\b(ma|nh)\b", " ", t)


FORM_BAND = re.compile(r"Free estimate Tell us about your project.*?Call \(508\) 816-2726(?!.*Call \(508\) 816-2726)", re.S)


def pct(x): return "%.1f%%" % (100 * x)


def stats(v):
    v = sorted(v)
    if not v: return None
    return {"pairs": len(v), "max": v[-1], "mean": sum(v) / len(v), "p95": v[min(len(v) - 1, int(0.95 * len(v)))],
            ">10%": sum(x > 0.10 for x in v), ">20%": sum(x > 0.20 for x in v), ">30%": sum(x > 0.30 for x in v)}


def show(title, pairs, top=8):
    s = stats([x[0] for x in pairs])
    print("\n== " + title)
    if not s:
        print("   (no pairs)"); return s
    print("   pairs %d | max %s | mean %s | p95 %s | >10%%: %d | >20%%: %d | >30%%: %d" % (
        s["pairs"], pct(s["max"]), pct(s["mean"]), pct(s["p95"]), s[">10%"], s[">20%"], s[">30%"]))
    for v, a, b in sorted(pairs, reverse=True)[:top]:
        print("   %6s  %s  x  %s" % (pct(v), a, b))
    return s


def load_pages(only=None):
    pages = {}
    for f in sorted(glob.glob(os.path.join(LOCAL, "*", "*.json"))):
        p = json.load(open(f, encoding="utf-8"))
        if only and p["town"] not in only: continue
        pages[p["service"] + "/" + p["town"]] = p
    return pages


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--against"); ap.add_argument("--gate", type=float); ap.add_argument("--json")
    ap.add_argument("--body-only", action="store_true"); ap.add_argument("--only")
    ap.add_argument("--focus", help="town1,town2: only pairs that involve these towns (fast check for a writer)")
    ap.add_argument("--chrome", action="store_true", help="also add header, footer, estimate band and nav lists (whole page)")
    a = ap.parse_args()
    pages = load_pages(a.only.split(",") if a.only else None)
    keys = sorted(pages)
    if not keys:
        print("no authored pages"); sys.exit(0)
    texts = {k: body(pages[k]) + ("" if a.body_only else "\n" + frame(pages[k])) + ("\n" + chrome(pages[k]) if a.chrome else "") for k in keys}
    if a.chrome:
        cw = [len(words(chrome(pages[k]))) for k in keys]
        print("WHOLE PAGE: + header/footer/estimate band/nav lists, %d-%d words per page" % (min(cw), max(cw)))
    fw = [len(words(frame(pages[k]))) for k in keys]; bw = [len(words(body(pages[k]))) for k in keys]
    print("%d authored pages | body words min %d mean %d max %d | fixed layout words per page min %d mean %d max %d (%s of the page)%s" % (
        len(keys), min(bw), sum(bw) / len(bw), max(bw), min(fw), sum(fw) / len(fw), max(fw),
        pct(sum(fw) / (sum(fw) + sum(bw))), " | BODY ONLY" if a.body_only else ""))
    out = {"pages": len(keys), "bodyOnly": a.body_only}
    worst = 0.0
    old = None
    if a.against:
        old = []
        for d in json.load(open(a.against, encoding="utf-8")):
            path = re.sub(r"^https?://[^/]+", "", d["url"]).rstrip("/") or "/"
            old.append((path, FORM_BAND.sub(" ", d["text"])))
    for label, fn in (("as written", lambda t: t), ("place names removed", strip_places)):
        sh = {k: shingles(fn(texts[k])) for k in keys}
        allp, city, svc = [], [], []
        focus = set(a.focus.split(",")) if a.focus else None
        for i, x in enumerate(keys):
            for y in keys[i + 1:]:
                if focus and x.split("/")[1] not in focus and y.split("/")[1] not in focus: continue
                v = jac(sh[x], sh[y]); allp.append((v, x, y))
                sx, cx = x.split("/"); sy, cy = y.split("/")
                (city if cx == cy else svc if sx == sy else []).append((v, x, y))
        r = {"all": show("AUTHORED x AUTHORED, " + label, allp),
             "sameTown": show("same town (10 services + hub), " + label, city, 4),
             "sameService": show("same service, other town, " + label, svc, 4)}
        if r["all"]: worst = max(worst, r["all"]["max"])
        uniq = []
        if not focus:
            # same result as "union of all other pages", without building that union for every page
            from collections import Counter
            cnt = Counter(g for k in keys for g in sh[k])
            for k in keys:
                uniq.append((1 - sum(1 for g in sh[k] if cnt[g] > 1) / max(1, len(sh[k])), k))
        uniq.sort()
        if not uniq: uniq = [(0.0, "(skipped with --focus)")]
        print("   share of each page found on NO other authored page: min %s (%s), mean %s" % (pct(uniq[0][0]), uniq[0][1], pct(sum(u for u, _ in uniq) / len(uniq))))
        r["uniqueShareMin"], r["uniqueShareMean"] = uniq[0][0], sum(u for u, _ in uniq) / len(uniq)
        if old is not None:
            osh = [(u, shingles(fn(t))) for u, t in old]
            cross = [(jac(sh[k], s2), k, u) for k in keys for u, s2 in osh]
            r["againstLive"] = show("AUTHORED x %d CRAWLED PAGES (today's site), %s" % (len(osh), label), cross)
            def own(k):
                sv, tw = k.split("/")
                return "/service-areas/" + tw if sv == "_hub" else "/services/%s/%s" % (sv, tw)
            show("each authored page x its own live version, " + label, [x for x in cross if x[2] == own(x[1])], 4)
            worst = max(worst, r["againstLive"]["max"])
        out[label] = r
    if a.json:
        json.dump(out, open(a.json, "w", encoding="utf-8"), indent=1)
    if a.gate is not None:
        ok = worst <= a.gate
        print("\nGATE %s (%s): worst pair %s -> %s" % (pct(a.gate), "body only" if a.body_only else "body + fixed layout", pct(worst), "APROVADO" if ok else "REPROVADO"))
        sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
