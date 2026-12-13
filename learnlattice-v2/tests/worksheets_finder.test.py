#!/usr/bin/env python3
"""Worksheet generator finder: the two hubs (/worksheets/ maths, /worksheets/science/ science), branch pages, "More in"
strip, header menu bands.

Checks the data the layouts read, so a new generator slots in with no layout edit:
  - every live or coming-soon skill in data/worksheets.yaml has a branch known to data/worksheet_branches.yaml,
    a topic, an icon and a job of at most 6 words (no em dash);
  - every branch has a unique dir, colour key and hex colour, and content/worksheets/<dir>/_index.md (science:
    content/worksheets/science/<dir>/_index.md) with layout: branch and the same branch name (and no _index.md
    elsewhere names an unknown branch);
  - `subject:` (missing = maths) is maths or science on every branch and skill, a skill has its branch's subject, and
    a live skill's url sits under its branch page (/worksheets/<dir>/<id>/ or /worksheets/science/<dir>/<id>/);
  - both hubs exist in data (subjects:) and content (the science hub has ws_subject: science);
  - most_used names live skills (at most 4), grades are whole numbers;
  - finder.js never touches storage or the network.
An icon id that layouts/partials/worksheets/icon.html does not draw is only a note (it falls back to the branch icon).

With a built site (python3 tests/worksheets_finder.test.py PUBLIC_DIR) it also checks the pages: each hub has the
finder, a tile per branch of ITS subject (and none of the other), a result row per skill of its subject and a link to
every live one; each branch page has the pill tabs, breadcrumbs and links to all its live skills; each skill page
shows the "More in" strip when its branch has another live skill and breadcrumbs to its own hub; the header menu bands
(Mathematics and Science) link their branch pages.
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

SUBJ = B.get("subjects") or {}
ok(set(SUBJ) == {"maths", "science"}, "data/worksheet_branches.yaml: subjects must be maths and science")
for k, v in SUBJ.items():
    for f in ("name", "label", "title", "hub", "subject_url", "other"):
        ok(v.get(f), "subjects.%s has no %s" % (k, f))
ok((SUBJ.get("maths") or {}).get("hub") == "/worksheets/", "the maths hub must be /worksheets/")
ok((SUBJ.get("science") or {}).get("hub") == "/worksheets/science/", "the science hub must be /worksheets/science/")
sci_idx = os.path.join(ROOT, "content", "worksheets", "science", "_index.md")
ok(os.path.exists(sci_idx) and front(sci_idx).get("ws_subject") == "science", "content/worksheets/science/_index.md must exist with ws_subject: science")


def subj(x):
    return x.get("subject") or "maths"


def burl(b):
    return "%s%s/" % ((SUBJ.get(subj(b)) or {}).get("hub", "/worksheets/"), b["dir"])


names = {}
for b in branches:
    ok(subj(b) in ("maths", "science"), "branch %s: subject %r must be maths or science" % (b.get("name"), b.get("subject")))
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
    idx = os.path.join(ROOT, "content", "worksheets", *(["science"] if subj(b) == "science" else []), b["dir"], "_index.md")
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
    if s.get("branch") in names:
        ok(subj(s) == subj(names[s["branch"]]), "%s: subject %r but branch %s is %s (add subject: science to a science skill)" % (sid, subj(s), s["branch"], subj(names[s["branch"]])))
        if s.get("status") == "live" and s.get("branch") == names[s["branch"]]["name"]:
            ok(str(s.get("url", "")).startswith(burl(names[s["branch"]])), "%s: url %s is not under its branch page %s" % (sid, s.get("url"), burl(names[s["branch"]])))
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
    ok(sid in live and subj(live[sid]) == "maths", "most_used: %s is not a live maths skill" % sid)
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

    for sk, S in SUBJ.items():
        hub = page(S["hub"]) or ""
        H = S["hub"]
        mine_b = [b for b in branches if subj(b) == sk]
        other_b = [b for b in branches if subj(b) != sk]
        mine_s = [s for s in skills if s.get("status") in ("live", "soon") and subj(s) == sk]
        ok(hub, "hub %s is not built" % H)
        ok("data-wsf" in hub and 'id="wsf-q"' in hub, "%s: no finder" % H)
        ok("/js/worksheets/finder.js?v=" in hub, "%s: finder.js not loaded with a content version" % H)
        ok(hub.count("data-wsf-item") == len(mine_s), "%s: one result row per %s skill (%d rows, %d skills)" % (H, sk, hub.count("data-wsf-item"), len(mine_s)))
        ok(hub.count("data-wsf-tab=") == len(mine_b), "%s: one tile per %s branch" % (H, sk))
        for s in mine_s:
            if s.get("status") == "live":
                ok(href(hub, s["url"]), "%s does not link live skill %s" % (H, s["id"]))
        main = hub[hub.find("<main"):hub.find("</main>")]
        for b in other_b:
            ok(not href(main, burl(b)), "%s shows the other hub's branch %s" % (H, b["name"]))
        for s in skills:
            if s.get("status") == "live" and subj(s) != sk:
                ok(not href(main, s["url"]), "%s lists %s, a generator of the other hub" % (H, s["id"]))
        for b in mine_b:
            ok(href(hub, burl(b)), "%s: no tile link to %s" % (H, burl(b)))
            bp = page(burl(b))
            ok(bp is not None, "branch page %s is not built" % burl(b))
            if bp is None:
                continue
            ok("wsb-tabs" in bp and 'aria-current="page"' in bp, "%s: no pill tabs" % burl(b))
            ok(href(bp, H), "%s: breadcrumb or tabs do not link its hub %s" % (burl(b), H))
            ok('"BreadcrumbList"' in bp and '"CollectionPage"' in bp, "%s: JSON-LD missing" % burl(b))
            ok('"FAQPage"' in bp, "%s: no FAQPage JSON-LD" % burl(b))
            ok('"name":"\\"' not in bp, "%s: JSON-LD has a double-quoted value (jsonify without safeJS)" % burl(b))
            mine = [s for s in live.values() if names.get(s["branch"]) is b]
            for s in mine:
                ok(href(bp, s["url"]), "%s does not link %s" % (burl(b), s["id"]))
            if not mine:
                ok("wsb-empty" in bp, "%s: no empty state" % burl(b))
            for s in mine:
                sp = page(s["url"]) or ""
                ok(href(sp, burl(b)), "%s: breadcrumb does not link its branch" % s["url"])
                ok(href(sp, H), "%s: breadcrumb does not link its hub %s" % (s["url"], H))
                if len(mine) > 1:
                    ok('class="ws-more' in sp, "%s: no \"More in %s\" strip" % (s["url"], b["short"]))
        ok('class="nav-dd-ws"' in hub and ('class="nav-dropdown-item nav-dd-ws-head" href="%s"' % H) in hub,
           "header: no %s worksheet generators band linking %s" % (sk, H))
        for b in mine_b:
            ok(('<a href="%s" tabindex="-1"' % burl(b)) in hub, "header: the %s band does not link %s" % (sk, burl(b)))

for n in notes:
    print("note:", n)
for f in fails:
    print("FAIL:", f)
print("worksheets finder: %d/%d checks passed%s" % (checks - len(fails), checks, " (built site %s)" % pub if pub else ""))
sys.exit(1 if fails else 0)
