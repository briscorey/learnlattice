#!/usr/bin/env python3
"""Worksheet generator finder (/worksheets/ hub, branch pages, "More in" strip, header menu band).

Checks the data the layouts read, so a new generator slots in with no layout edit:
  - every live or coming-soon skill in data/worksheets.yaml has a branch known to data/worksheet_branches.yaml,
    a topic, an icon and a job of at most 6 words (no em dash);
  - every branch has a unique dir, colour key and hex colour, and content/worksheets/<dir>/_index.md with
    layout: branch and the same branch name (and no _index.md elsewhere names an unknown branch);
  - most_used names live skills (at most 4), grades are whole numbers;
  - finder.js never touches storage or the network.
An icon id that layouts/partials/worksheets/icon.html does not draw is only a note (it falls back to the branch icon).

With a built site (python3 tests/worksheets_finder.test.py PUBLIC_DIR) it also checks the pages: the hub has the
finder, a tile per branch and a result row and A–Z link per live skill; each branch page has the pill tabs,
breadcrumbs and links to all its live skills; each skill page shows the "More in" strip when its branch has another
live skill; the header menu band links the four branch pages.
"""
import glob
import os
import re
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails, notes, checks = [], [], 0


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


def front(path):
    t = open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---", t, re.S)
    return yaml.safe_load(m.group(1)) if m else {}


skills = yaml.safe_load(open(os.path.join(ROOT, "data", "worksheets.yaml"), encoding="utf-8"))["skills"]
B = yaml.safe_load(open(os.path.join(ROOT, "data", "worksheet_branches.yaml"), encoding="utf-8"))
branches = B["branches"]
icon_src = open(os.path.join(ROOT, "layouts", "partials", "worksheets", "icon.html"), encoding="utf-8").read()
icons = set(re.findall(r'^\s*"([a-z0-9-]+)" [`(]', icon_src, re.M))
ok(len(icons) >= 30, "icon.html: expected the icon table, found %d ids" % len(icons))

names = {}
for b in branches:
    for k in ("name", "short", "dir", "key", "colour", "icon", "topics"):
        ok(b.get(k), "branch %s has no %s" % (b.get("name"), k))
    ok(re.fullmatch(r"#[0-9A-Fa-f]{6}", str(b.get("colour", ""))), "branch %s: colour must be #RRGGBB" % b.get("name"))
    ok(b.get("icon") in icons, "branch %s: icon %r is not drawn by icon.html" % (b.get("name"), b.get("icon")))
    if b.get("art"):  # optional spot illustration (art/spots/<art>.py -> layouts/partials/art/<art>.html)
        ok(os.path.exists(os.path.join(ROOT, "layouts", "partials", "art", b["art"] + ".html")),
           "branch %s: art %r has no layouts/partials/art/%s.html (draw it in art/spots/)" % (b["name"], b["art"], b["art"]))
    for n in [b["name"]] + (b.get("also") or []):
        ok(n not in names, "branch name %s listed twice" % n)
        names[n] = b
    idx = os.path.join(ROOT, "content", "worksheets", b["dir"], "_index.md")
    ok(os.path.exists(idx), "branch %s has no %s" % (b["name"], os.path.relpath(idx, ROOT)))
    if os.path.exists(idx):
        fm = front(idx)
        ok(fm.get("layout") == "branch", "%s: layout must be branch" % idx)
        ok(fm.get("branch") == b["name"], "%s: branch %r is not %r" % (idx, fm.get("branch"), b["name"]))
        for k in ("title", "seo_title", "description", "intro", "faq"):
            ok(fm.get(k), "%s: no %s" % (idx, k))
ok(len({b["dir"] for b in branches}) == len(branches), "branch dirs must be unique")
ok(len({b["key"] for b in branches}) == len(branches), "branch colour keys must be unique")
for idx in glob.glob(os.path.join(ROOT, "content", "worksheets", "**", "_index.md"), recursive=True):
    fm = front(idx)
    if fm.get("branch"):
        ok(fm["branch"] in names, "%s names unknown branch %r" % (idx, fm["branch"]))

live = {}
for s in skills:
    if s.get("status") not in ("live", "soon"):
        continue
    sid = s.get("id")
    ok(s.get("branch") in names, "%s: branch %r is not in data/worksheet_branches.yaml" % (sid, s.get("branch")))
    ok(s.get("topic"), "%s: no topic" % sid)
    ok(s.get("icon"), "%s: no icon" % sid)
    job = str(s.get("job") or "")
    ok(job and len(job.split()) <= 6, "%s: job %r must be 1 to 6 words" % (sid, job))
    ok("—" not in job + str(s.get("topic", "")), "%s: em dash in job or topic" % sid)
    if s.get("icon") and s["icon"] not in icons:
        notes.append("%s: icon %r is not in icon.html, so it shows the branch icon" % (sid, s["icon"]))
    b = names.get(s.get("branch"))
    if b and s.get("topic") and s["topic"] not in b["topics"]:
        notes.append("%s: topic %r is not in the branch's topic order (shown after the listed ones)" % (sid, s["topic"]))
    if s.get("status") == "live":
        live[sid] = s
mu = B.get("most_used") or []
ok(len(mu) <= 4, "most_used: at most 4")
for sid in mu:
    ok(sid in live, "most_used: %s is not a live skill" % sid)
ok(all(isinstance(g, int) for g in B.get("grades") or [0.5]), "grades must be whole numbers")

js = open(os.path.join(ROOT, "static", "js", "worksheets", "finder.js"), encoding="utf-8").read()
for bad in ("localStorage", "sessionStorage", "document.cookie", "fetch(", "XMLHttpRequest", "sendBeacon", "http://", "https://"):
    ok(bad not in js, "finder.js uses %s" % bad)

# ── the built site ─────────────────────────────────────────────────────────────────────────────
pub = sys.argv[1] if len(sys.argv) > 1 else None
if pub:
    def page(url):
        p = os.path.join(pub, url.strip("/"), "index.html")
        return open(p, encoding="utf-8").read() if os.path.exists(p) else None

    def href(h, url):
        return re.search(r'href="?%s(?:"|[ >])' % re.escape(url), h) is not None

    hub = page("/worksheets/") or ""
    ok("data-wsf" in hub and 'id="wsf-q"' in hub, "hub: no finder")
    ok("/js/worksheets/finder.js?v=" in hub, "hub: finder.js not loaded with a content version")
    ok(hub.count("data-wsf-item") == sum(1 for s in skills if s.get("status") in ("live", "soon")), "hub: one result row per skill")
    for b in branches:
        ok(href(hub, "/worksheets/%s/" % b["dir"]), "hub: no tile link to /worksheets/%s/" % b["dir"])
        bp = page("/worksheets/%s/" % b["dir"])
        ok(bp is not None, "branch page /worksheets/%s/ is not built" % b["dir"])
        if bp is None:
            continue
        ok("wsb-tabs" in bp and 'aria-current="page"' in bp, "/worksheets/%s/: no pill tabs" % b["dir"])
        ok('"BreadcrumbList"' in bp and '"CollectionPage"' in bp, "/worksheets/%s/: JSON-LD missing" % b["dir"])
        ok('"FAQPage"' in bp, "/worksheets/%s/: no FAQPage JSON-LD" % b["dir"])
        mine = [s for s in live.values() if names.get(s["branch"]) is b]
        for s in mine:
            ok(href(bp, s["url"]), "/worksheets/%s/ does not link %s" % (b["dir"], s["id"]))
        if not mine:
            ok("wsb-empty" in bp, "/worksheets/%s/: no empty state" % b["dir"])
        for s in mine:
            sp = page(s["url"]) or ""
            ok(href(sp, "/worksheets/%s/" % b["dir"]), "%s: breadcrumb does not link its branch" % s["url"])
            if len(mine) > 1:
                ok('class="ws-more' in sp, "%s: no \"More in %s\" strip" % (s["url"], b["short"]))
    ok("nav-dd-ws" in hub, "header: no worksheet generators band in the Mathematics menu")

for n in notes:
    print("note:", n)
for f in fails:
    print("FAIL:", f)
print("worksheets finder: %d/%d checks passed%s" % (checks - len(fails), checks, " (built site %s)" % pub if pub else ""))
sys.exit(1 if fails else 0)
