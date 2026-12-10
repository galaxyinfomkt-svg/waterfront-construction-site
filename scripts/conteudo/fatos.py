# -*- coding: utf-8 -*-
"""Fact lock ("trava de fatos"): one closed fact sheet per served place, data/facts/<town>.json.

A writer may use ONLY what is in that sheet, in data/facts/_services.json and in
data/facts/_company.json. Nothing here is typed by hand; every value is copied or computed from

  lib/site.ts          the 201 served places (MA_CITIES, NH_CITIES)
  lib/town-geo.ts      county + GeoNames town-centre point (same maths as lib/towns.ts)
  lib/projects.ts      our documented case studies (title, town, services, blurb)
  data/facts/_measured.json   Census ACS 2020-24 housing, heating, value; MassGIS utilities;
                       780 CMR snow/wind; MHC inventory; NOAA climate. Collected for another
                       client's site from the public sources named in each block (109 of the 201
                       places); see _measured.json "_note".
  data/facts/_researched.json  permit office and local rules read on the town's own pages, with URL + date.

Usage:  python scripts/conteudo/fatos.py              (all places)
        python scripts/conteudo/fatos.py northborough (print one sheet)
Pure Python, no dependencies.
"""
import json, math, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LIB = os.path.join(ROOT, "lib")
OUT = os.path.join(ROOT, "data", "facts")
COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"]


def read(name):
    return open(os.path.join(LIB, name), encoding="utf-8").read()


def miles(a, b):  # lib/towns.ts miles()
    r = math.radians
    dlat, dlng = r(b[0] - a[0]), r(b[1] - a[1])
    h = math.sin(dlat / 2) ** 2 + math.cos(r(a[0])) * math.cos(r(b[0])) * math.sin(dlng / 2) ** 2
    return 2 * 3958.8 * math.asin(math.sqrt(h))


def bearing(a, b):  # lib/towns.ts bearing()
    r = math.radians
    y = math.sin(r(b[1] - a[1])) * math.cos(r(b[0]))
    x = math.cos(r(a[0])) * math.sin(r(b[0])) - math.sin(r(a[0])) * math.cos(r(b[0])) * math.cos(r(b[1] - a[1]))
    deg = (math.degrees(math.atan2(y, x)) + 360) % 360
    return COMPASS[int(math.floor(deg / 45 + 0.5)) % 8]


def jsround(x):
    return int(math.floor(x + 0.5))


site = read("site.ts")
def names(arr):
    body = re.search(arr + r" = \[(.*?)\];", site, re.S).group(1)
    return re.findall(r'"([^"]+)"', body)
PLACES = [{"name": n, "state": "MA"} for n in names("MA_CITIES")] + [{"name": n, "state": "NH"} for n in names("NH_CITIES")]
def slug(p):
    s = re.sub(r"[^a-z0-9]+", "-", p["name"].lower()).strip("-")
    return s + ("-nh" if p["state"] == "NH" else "")
for p in PLACES:
    p["slug"] = slug(p)
GEO = {m.group(1): (m.group(2), float(m.group(3)), float(m.group(4)))
       for m in re.finditer(r'"([a-z0-9-]+)": \["([A-Za-z ]+)", ([-\d.]+), ([-\d.]+)\]', read("town-geo.ts"))}
BASE = (42.3195, -71.6412)  # lib/towns.ts BASE (Northborough town centre)
BY_LABEL = {"%s, %s" % (p["name"], p["state"]): p for p in PLACES}

ptxt = read("projects.ts")
PROJECTS = []
for m in re.finditer(r'slug: "([^"]+)",\s*title: "([^"]+)",.*?location: "([^"]+)",.*?services: \[([^\]]*)\],\s*blurb: "((?:[^"\\]|\\.)*)"', ptxt, re.S):
    PROJECTS.append({"slug": m.group(1), "title": m.group(2), "location": m.group(3),
                     "services": re.findall(r'"([a-z-]+)"', m.group(4)), "blurb": m.group(5)})

def load(name):
    f = os.path.join(OUT, name)
    return json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
MEASURED = load("_measured.json")
RESEARCHED = load("_researched.json")


def sheet(p):
    s = p["slug"]
    county, lat, lng = GEO[s]
    c = (lat, lng)
    base = s == "northborough"
    out = {
        "town": p["name"], "state": p["state"], "slug": s, "label": "%s, %s" % (p["name"], p["state"]),
        "county": county + " County", "isBase": base,
        "fromNorthborough": None if base else {"miles": max(1, jsround(miles(BASE, c))), "direction": bearing(BASE, c),
                                                "note": "straight line, town centre to town centre (lib/towns.ts)"},
    }
    near = sorted(((miles(c, (GEO[o["slug"]][1], GEO[o["slug"]][2])), o) for o in PLACES if o["slug"] != s), key=lambda x: x[0])[:8]
    out["nearestServedPlaces"] = [{"town": o["name"], "label": "%s, %s" % (o["name"], o["state"]), "slug": o["slug"],
                                   "miles": max(1, jsround(d)), "direction": bearing(c, (GEO[o["slug"]][1], GEO[o["slug"]][2]))} for d, o in near]
    jobs = []
    for pr in PROJECTS:
        tp = BY_LABEL.get(pr["location"])
        j = {"projectId": pr["slug"], "title": pr["title"], "town": pr["location"], "shows": pr["services"],
             "whatThePhotosShow": pr["blurb"].replace('\\"', '"'), "url": "/projects/" + pr["slug"]}
        if tp:
            pc = (GEO[tp["slug"]][1], GEO[tp["slug"]][2])
            d = miles(c, pc)
            j.update({"milesFromHere": 0 if tp["slug"] == s else max(1, jsround(d)),
                      "direction": "here" if tp["slug"] == s else bearing(c, pc), "outOfState": tp["state"] != "MA"})
        else:
            j.update({"milesFromHere": None, "direction": None, "outOfState": False, "townNotPublished": True})
        jobs.append(j)
    out["ourDocumentedJobs"] = sorted(jobs, key=lambda j: (j["milesFromHere"] is None, j["milesFromHere"] or 0))
    out["jobsInThisTown"] = [j["projectId"] for j in jobs if j["direction"] == "here"]
    if s in MEASURED:
        out["measured"] = MEASURED[s]
    if s in RESEARCHED:
        out["researched"] = RESEARCHED[s]
    return out


def numbers(o, acc):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("whatThePhotosShow", "title"):  # numbers inside a job blurb belong to that job
                numbers(v, acc)
            else:
                numbers(v, acc)
    elif isinstance(o, list):
        for v in o: numbers(v, acc)
    elif isinstance(o, bool):
        return
    elif isinstance(o, (int, float)):
        acc.add(str(int(o)) if float(o).is_integer() else str(o))
    elif isinstance(o, str):
        for x in re.findall(r"\d[\d,]*(?:\.\d+)?", o): acc.add(x.replace(",", ""))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    missing = [p["slug"] for p in PLACES if p["slug"] not in GEO]
    if missing: sys.exit("no geodata for " + ", ".join(missing))
    if len(sys.argv) > 1:
        print(json.dumps(sheet([p for p in PLACES if p["slug"] == sys.argv[1]][0]), indent=1, ensure_ascii=False)); sys.exit()
    for p in PLACES:
        s = sheet(p)
        acc = set(); numbers(s, acc)
        s["_allowedNumbers"] = sorted(acc, key=lambda x: (len(x), x))
        json.dump(s, open(os.path.join(OUT, p["slug"] + ".json"), "w", encoding="utf-8", newline="\n"), indent=1, ensure_ascii=False)
    print(len(PLACES), "fact sheets | with measured block:", sum(p["slug"] in MEASURED for p in PLACES),
          "| researched:", sum(p["slug"] in RESEARCHED for p in PLACES), "| jobs:", len(PROJECTS))
