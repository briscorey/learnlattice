#!/usr/bin/env python3
"""Shelf check (subject-pages redesign, step 1): the collector places every live maths and science item exactly once.

Reads the built /internal/shelf-review/index.json (layouts/pages/shelf-review.json, from the partial
layouts/partials/shelf/collect.html) and compares it with the SOURCE, read here independently:
  content/resources (minus shells, noindex pages and hugo.toml retired_urls), content/labs, data/worksheets.yaml
  (status live) and data/teach_tools.yaml.

Fails when:
  1. a live maths or science resource, lab, generator or teach tool is missing from its subject (a page tagged
     Mathematics and Science must be on both), or the collector lists something that is not live;
  2. an item sits in two columns or on two home topics of the same subject (listed twice);
  3. an item has no column or no known topic, or a resource type in the source is missing from data/jobs.yaml;
  4. more than 10 front matter overrides (`shelf:` / `home:`) are in use;
  5. a featured pick (data/subject_topics.yaml) is not an item of that topic and column; or it is a Grade 10-only
     item, or a worksheet generator for Grades 9-10 only; or a page whose `subjects:` list puts the OTHER subject
     first (a science-first IDU never leads a maths shelf; a maths-first IDU never leads a science shelf);
  6. the review page is indexable: no robots noindex, in sitemap.xml, in the search index (/index.json), in a feed,
     marked data-pagefind-body, or linked from another built page;
  7. a subject's `subject_featured` (the "Start here" strip) pick is not an item of that column on that subject, is
     any topic's first card in that column, or breaks rule 5's grade and science-first limits;
  8. a subtopic chip matches no item, a topic has more than 2 items on no chip, or an item names an unknown chip;
  9. data/unit_aliases.yaml points at a topic, chip, column, card tag or criterion that does not exist, or links a
     page that is not built (`units` is the maths page's map, `<subject>_units` each other subject's: each is checked
     against its own subject's topics and chips, and a {"subject": ...} target must name another subject);
 10. an item has an empty short title, or the default preview of a topic column holds more than `preview.tool_cap`
     teach tools or more than `preview.size` cards.
 11. a subject page on the shelf layout (data-sp-root; today /subjects/mathematics/ and /subjects/science/) shows an
     item twice across its shelves, has a topic column with neither a card nor the empty line, links a "See all" or
     topic page that is not built, does not link a bucket item (science skills, listed in the help strip), or its
     fingerprinted pool JSON (data-sp-src) does not hold exactly that subject's shelf items on the review page;
 12. a subject's shelf data is incomplete: a topic tile (not a bucket) without a subtitle, without a featured pick for
     every column, or with fewer than 4 or more than 6 subtopic chips (or two chips with one key); or a subject
     without a Start here pick for every column. Every subject is held to the same rules as maths.
 13. data/shelf_pages.yaml (the subject pages' own words) names an unknown subject, column, card tag or criterion,
     links a page that is not built, or a help strip bucket that is not a bucket of that subject.
 14. a topic page (content/subjects/*/_index.md with `layout: "shelf-topic"`; layouts/subjects/shelf-topic.html) does not
     show exactly the review page's items of its topic (or of its `shelf_subs` chips), each once and in its own column;
     hides one in the HTML; has a chip, grade or criterion number that is wrong; offers a grade or criterion with
     nothing behind it; has no filled finder pool; or its breadcrumb and its BreadcrumbList JSON-LD differ, or do not
     start at Home and the subject. The old designs (the rollback: maths-branch, or no layout) are skipped page by page.
Then prints the gap list (empty and thin cells, worst first) and the short titles still over 60 characters, which
never fail the check.

Usage: python3 tools/check_shelf.py PUBLIC_DIR [-q]      (exit 1 on any failure)
Self-test: python3 tests/check_shelf.test.py
"""
import glob
import html as html_lib
import json
import os
import re
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("check_shelf: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = "/internal/shelf-review/"
MAX_OVERRIDES = 10
MAX_UNCHIPPED = 2
SHORT_MAX = 60
DISCIPLINES = {"Physics", "Chemistry", "Biology", "Ecology", "Earth Science", "Space Science"}
SCIENCE_SUBJECTS = DISCIPLINES | {"Science"}
MATHS_SUBJECTS = {"Mathematics"}
CHIPS_MIN, CHIPS_MAX = 4, 6


def front_matter(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    if not text.startswith("---"):
        return {}
    try:
        return yaml.safe_load(text.split("---", 2)[1]) or {}
    except yaml.YAMLError:
        return {}


def load_yaml(path):
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f) or {}


def retired(root):
    try:
        import tomllib
        with open(os.path.join(root, "hugo.toml"), "rb") as f:
            return set(tomllib.load(f).get("params", {}).get("retired_urls", []))
    except Exception:  # noqa: BLE001
        return set()


def hidden(fm):
    return fm.get("shell") is True or fm.get("noindex") is True or (fm.get("build") or {}).get("list") == "never"


def first_subjects(root):
    """{url: first value of `subjects:`} for every resource (rule 5: a page led by the other subject never leads a
    shelf)."""
    out = {}
    for path in glob.glob(os.path.join(root, "content", "resources", "*.md")):
        fm = front_matter(path)
        subs = fm.get("subjects") or []
        if subs:
            out[fm.get("url") or "/resources/%s/" % os.path.basename(path)[:-3]] = subs[0]
    return out


def pick_problems(it, subj, firsts):
    """Rule 5 limits for one featured or Start-here item: reasons it may not lead a shelf."""
    out = []
    grades = it.get("grades") or []
    if (it.get("flags") or {}).get("grade10_only"):
        out.append("is Grade 10 only")
    elif it.get("source") == "generator" and grades and min(grades) >= 9:
        out.append("is a Grades %d-%d generator" % (min(grades), max(grades)))
    first = firsts.get(it.get("url"))
    if subj == "mathematics" and first in SCIENCE_SUBJECTS:
        out.append("is science-first (subjects: %s first)" % first)
    elif subj == "science" and first in MATHS_SUBJECTS:
        out.append("is maths-first (subjects: %s first)" % first)
    return out


def expected(root):
    """{(subject, url): source} for every live item, read from the source tree; plus the resource types used."""
    want, types = {}, set()
    gone = retired(root)
    for path in sorted(glob.glob(os.path.join(root, "content", "resources", "*.md"))):
        if os.path.basename(path) == "_index.md":
            continue
        fm = front_matter(path)
        url = fm.get("url") or "/resources/%s/" % os.path.basename(path)[:-3]
        if hidden(fm) or fm.get("draft") is True or url in gone:
            continue
        subs = set(fm.get("subjects") or [])
        for t in fm.get("resource_types") or []:
            types.add(t)
        if "Mathematics" in subs:
            want[("mathematics", url)] = "resource"
        if "Science" in subs or subs & DISCIPLINES:
            want[("science", url)] = "resource"
    for path in sorted(glob.glob(os.path.join(root, "content", "labs", "*.md"))):
        if os.path.basename(path) == "_index.md":
            continue
        fm = front_matter(path)
        if not hidden(fm):
            want[("science", fm.get("url") or "/labs/%s/" % os.path.basename(path)[:-3])] = "lab"
    for s in (load_yaml(os.path.join(root, "data", "worksheets.yaml")).get("skills") or []):
        if isinstance(s, dict) and s.get("status") == "live":
            subj = "science" if s.get("subject") == "science" else "mathematics"
            want[(subj, s["url"])] = "generator"
    # topic games under /games/ with no older /resources/ page (`home`), by the subject of their topic (data/topic_sets.yaml)
    sets_path = os.path.join(root, "data", "topic_sets.yaml")
    if os.path.exists(sets_path):
        sets = load_yaml(sets_path)
        topic_subj = {s["id"]: subj for key, subj in (("maths", "mathematics"), ("science", "science")) for s in sets.get(key) or []}
        for f in glob.glob(os.path.join(root, "content", "games", "*.md")):
            fm = front_matter(f)
            if fm.get("game") and fm.get("topic_id") in topic_subj and not fm.get("home") and not hidden(fm):
                want[(topic_subj[fm["topic_id"]], "/games/%s/" % os.path.basename(f)[:-3])] = "game"
    for t in (load_yaml(os.path.join(root, "data", "teach_tools.yaml")).get("tools") or []):
        want[(t["subject"], t["url"])] = "tool"
    return want, types


def check_items(data, root=ROOT):
    """Rules 1-5 on the decoded index.json."""
    fails = []
    items = data.get("items") or []
    cols = set(data.get("columns") or [])
    topics = {}
    for s in data.get("subjects") or []:
        for t in s.get("topics") or []:
            topics[(s["key"], t["key"])] = t
    want, types = expected(root)
    seen = {}
    for it in items:
        key = (it.get("subject"), it.get("url"))
        seen.setdefault(key, []).append(it)
        if it.get("column") not in cols:
            fails.append("shelf: %s (%s) has no column (type %r: add it to data/jobs.yaml)" % (it.get("url"), it.get("subject"), it.get("type")))
        if (it.get("subject"), it.get("topic")) not in topics:
            fails.append("shelf: %s (%s) has no known topic (%r: map it in data/subject_topics.yaml)" % (it.get("url"), it.get("subject"), it.get("topic")))
        fl = it.get("flags") or {}
        if fl.get("unmapped_type") or fl.get("unmapped_topic"):
            fails.append("shelf: %s (%s) is flagged unmapped" % (it.get("url"), it.get("subject")))
    for (subj, url), its in sorted(seen.items()):
        if len(its) > 1:
            where = sorted("%s/%s" % (i.get("topic"), i.get("column")) for i in its)
            fails.append("shelf: %s is listed %d times on %s (%s): each item once, one topic, one column" % (url, len(its), subj, ", ".join(where)))
    for key in sorted(set(want) - set(seen)):
        fails.append("shelf: live %s %s is missing from the %s shelves" % (want[key], key[1], key[0]))
    for key in sorted(set(seen) - set(want)):
        fails.append("shelf: %s on %s is not a live item in the source (hidden, retired or wrong subject?)" % (key[1], key[0]))
    known = set(data.get("types") or [])
    for t in sorted(types - known):
        fails.append("shelf: resource type %r is not in data/jobs.yaml types" % t)
    n_over = len({it.get("url") for it in items if (it.get("flags") or {}).get("override")})
    if n_over > MAX_OVERRIDES:
        fails.append("shelf: %d front matter overrides (shelf:/home:) in use, at most %d: fix the data rules instead" % (n_over, MAX_OVERRIDES))
    firsts = first_subjects(root)
    for (subj, tk), t in sorted(topics.items()):
        for col, url in sorted((t.get("featured") or {}).items()):
            hit = [i for i in seen.get((subj, url), []) if i.get("topic") == tk and i.get("column") == col]
            if not hit:
                fails.append("shelf: featured %s for %s/%s %s is not an item of that topic and column" % (url, subj, tk, col))
            for why in (pick_problems(hit[0], subj, firsts) if hit else []):
                fails.append("shelf: featured %s for %s/%s %s %s" % (url, subj, tk, col, why))
    fails += check_start_here(data, seen, firsts)
    fails += check_subtopics(data)
    fails += check_cards(data)
    return fails


def check_complete(data):
    """Rule 12: every subject's tiles carry the same shelf data as maths."""
    fails = []
    cols = data.get("columns") or []
    for s in data.get("subjects") or []:
        tiles = [t for t in s.get("topics") or [] if not t.get("bucket")]
        if not tiles:
            continue
        sf = s.get("subject_featured") or {}
        for col in cols:
            if not sf.get(col):
                fails.append("shelf: %s has no Start here pick (subject_featured) for %s" % (s["key"], col))
        for t in tiles:
            where = "%s/%s" % (s["key"], t["key"])
            if not str(t.get("subtitle") or "").strip():
                fails.append("shelf: topic %s has no subtitle" % where)
            for col in cols:
                if not (t.get("featured") or {}).get(col):
                    fails.append("shelf: topic %s has no featured %s pick" % (where, col))
            keys = [c.get("key") for c in t.get("subtopics") or []]
            if not CHIPS_MIN <= len(keys) <= CHIPS_MAX:
                fails.append("shelf: topic %s has %d subtopic chips (%d-%d)" % (where, len(keys), CHIPS_MIN, CHIPS_MAX))
            for k in sorted({k for k in keys if keys.count(k) > 1}):
                fails.append("shelf: topic %s has two subtopic chips with key %r" % (where, k))
    return fails


def first_cards(items):
    """{(subject, topic, column): url} of the first card in each topic column's default preview."""
    out = {}
    for it in items:
        if it.get("preview_slot") == 1:
            out[(it.get("subject"), it.get("topic"), it.get("column"))] = it.get("url")
    return out


def check_start_here(data, seen, firsts):
    """Rule 7: the subject-level Start here picks."""
    fails = []
    firsts_card = first_cards(data.get("items") or [])
    for s in data.get("subjects") or []:
        for col, url in sorted((s.get("subject_featured") or {}).items()):
            hit = [i for i in seen.get((s["key"], url), []) if i.get("column") == col]
            if not hit:
                fails.append("shelf: start-here %s for %s %s is not an item of that column on %s" % (url, s["key"], col, s["key"]))
                continue
            for why in pick_problems(hit[0], s["key"], firsts):
                fails.append("shelf: start-here %s for %s %s %s" % (url, s["key"], col, why))
            for t in s.get("topics") or []:
                if firsts_card.get((s["key"], t["key"], col)) == url:
                    fails.append("shelf: start-here %s for %s %s is also the first %s card of %s: pick another so the page "
                                 "does not open with it twice" % (url, s["key"], col, col, t["key"]))
    return fails


def check_subtopics(data):
    """Rule 8: every chip matches something; few items sit on no chip; overrides name real chips."""
    fails = []
    items = data.get("items") or []
    for s in data.get("subjects") or []:
        for t in s.get("topics") or []:
            chips = t.get("subtopics") or []
            if not chips:
                continue
            keys = [c.get("key") for c in chips]
            mine = [i for i in items if i.get("subject") == s["key"] and i.get("topic") == t["key"]]
            for k in keys:
                if not any(k in (i.get("subtopics") or []) for i in mine):
                    fails.append("shelf: subtopic chip %s/%s matches no item (fix its match or gen_topics)" % (t["key"], k))
            bare = [i.get("url") for i in mine if not i.get("subtopics")]
            if len(bare) > MAX_UNCHIPPED:
                fails.append("shelf: %d %s items sit on no subtopic chip (at most %d): %s" % (len(bare), t["key"], MAX_UNCHIPPED, ", ".join(sorted(bare))))
            for i in mine:
                for k in i.get("subtopics") or []:
                    if k not in keys:
                        fails.append("shelf: %s names unknown subtopic %r on %s" % (i.get("url"), k, t["key"]))
    return fails


def check_cards(data):
    """Rule 10: short titles and the default preview's limits."""
    fails = []
    prev = data.get("preview") or {}
    size, cap = int(prev.get("size", 4)), int(prev.get("tool_cap", 1))
    cells = {}
    for it in data.get("items") or []:
        if not str(it.get("short_title") or "").strip():
            fails.append("shelf: %s (%s) has an empty short title" % (it.get("url"), it.get("subject")))
        if it.get("preview_slot"):
            cells.setdefault((it.get("subject"), it.get("topic"), it.get("column")), []).append(it)
    for key, its in sorted(cells.items()):
        if len(its) > size:
            fails.append("shelf: the %s preview holds %d cards, at most %d" % ("/".join(key), len(its), size))
        n_tools = sum(i.get("source") == "tool" for i in its)
        if n_tools > cap:
            fails.append("shelf: the %s preview holds %d teach tools, at most %d" % ("/".join(key), n_tools, cap))
    return fails


def alias_map(subj, first):
    """The data/unit_aliases.yaml map a subject page reads: `units` for maths (the first subject), else <key>_units."""
    return "units" if subj == first else "%s_units" % subj


def check_aliases(data, root=ROOT, pub=None):
    """Rule 9: data/unit_aliases.yaml targets exist, each map checked against its own subject."""
    path = os.path.join(root, "data", "unit_aliases.yaml")
    if not os.path.exists(path):
        return ["shelf: data/unit_aliases.yaml is missing"]
    al = load_yaml(path)
    fails = []
    subj_list = data.get("subjects") or []
    subjects = {s["key"]: s for s in subj_list}
    cols = set(data.get("columns") or [])
    tags = set(data.get("tags") or [])
    first = subj_list[0]["key"] if subj_list else "mathematics"
    known_maps = {alias_map(k, first): k for k in subjects}
    for name in sorted(al):
        if name != "words" and name not in known_maps:
            fails.append("shelf: unit_aliases map %r belongs to no subject (use units or <subject key>_units)" % name)

    def page_ok(url):
        if pub is None:
            return True
        return os.path.exists(os.path.join(pub, url.strip("/"), "index.html")) or os.path.isfile(os.path.join(pub, url.lstrip("/")))

    for name, skey in sorted(known_maps.items()):
        S = subjects[skey]
        label = "unit alias" if name == "units" else "%s alias" % name
        chips = {t["key"]: {c.get("key") for c in (t.get("subtopics") or [])} for t in S.get("topics") or [] if not t.get("bucket")}
        for key, targets in sorted((al.get(name) or {}).items()):
            if not isinstance(key, str) or key != key.lower():
                fails.append("shelf: %s %r: keys are lower-case strings (quote them)" % (label, key))
            if not isinstance(targets, list) or not targets:
                fails.append("shelf: %s %r needs a list of targets" % (label, key))
                continue
            for t in targets:
                if not isinstance(t, dict):
                    fails.append("shelf: %s %r has a target that is not a mapping" % (label, key))
                    continue
                if "subject" in t:
                    if t["subject"] not in subjects:
                        fails.append("shelf: %s %r points at unknown subject %r" % (label, key, t["subject"]))
                    elif t["subject"] == skey:
                        fails.append("shelf: %s %r sends the %s page to itself: name a topic instead" % (label, key, skey))
                    elif not page_ok(subjects[t["subject"]].get("page", "")):
                        fails.append("shelf: %s %r: subject page %s is not built" % (label, key, subjects[t["subject"]].get("page")))
                    continue
                if t.get("topic") not in chips:
                    fails.append("shelf: %s %r points at unknown %s topic %r" % (label, key, "maths" if skey == "mathematics" else skey, t.get("topic")))
                elif t.get("subtopic") and t["subtopic"] not in chips[t["topic"]]:
                    fails.append("shelf: %s %r points at unknown chip %s/%s" % (label, key, t["topic"], t["subtopic"]))
    for key, t in sorted((al.get("words") or {}).items()):
        if not isinstance(key, str) or key != key.lower():
            fails.append("shelf: alias word %r: keys are lower-case strings (quote them)" % (key,))
        if not isinstance(t, dict) or not t:
            fails.append("shelf: alias word %r needs a target" % (key,))
            continue
        if "column" in t and t["column"] not in cols:
            fails.append("shelf: alias word %r points at unknown column %r" % (key, t["column"]))
        if "tag" in t and t["tag"] not in tags:
            fails.append("shelf: alias word %r points at unknown card tag %r (data/jobs.yaml)" % (key, t["tag"]))
        if "crit" in t and t["crit"] not in ("A", "B", "C", "D"):
            fails.append("shelf: alias word %r points at unknown criterion %r" % (key, t["crit"]))
        for url in t.get("links") or []:
            if not page_ok(url):
                fails.append("shelf: alias word %r links %s, which is not a built page" % (key, url))
    return fails


def check_private(pub):
    """Rule 6: the review page stays private."""
    out = []
    page = os.path.join(pub, PAGE.strip("/"), "index.html")
    if not os.path.exists(page):
        return ["shelf: %s is not built (content/pages/shelf-review.md)" % PAGE]
    html = open(page, encoding="utf-8").read()
    if not re.search(r'<meta name="robots" content="noindex', html):
        out.append("shelf: %s lacks the robots noindex meta" % PAGE)
    if "data-pagefind-body" in html:
        out.append("shelf: %s is marked data-pagefind-body" % PAGE)
    sm = os.path.join(pub, "sitemap.xml")
    if os.path.exists(sm) and "/internal/" in open(sm, encoding="utf-8").read():
        out.append("shelf: sitemap.xml lists an /internal/ page")
    idx = os.path.join(pub, "index.json")
    if os.path.exists(idx) and "/internal/" in open(idx, encoding="utf-8").read():
        out.append("shelf: the search index (index.json) lists an /internal/ page")
    for f in glob.glob(os.path.join(pub, "**", "*.xml"), recursive=True):
        if os.path.basename(f) != "sitemap.xml" and "/internal/" in open(f, encoding="utf-8", errors="ignore").read():
            out.append("shelf: feed %s lists an /internal/ page" % os.path.relpath(f, pub))
    link = re.compile(r'href="(?:https?://learnlattice\.org)?/internal/')
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        if os.path.relpath(f, pub).startswith("internal" + os.sep):
            continue
        if link.search(open(f, encoding="utf-8", errors="ignore").read()):
            out.append("shelf: %s links to the private %s" % (os.path.relpath(f, pub), PAGE))
    return out


def check_subject_pages(data, pub):
    """Rule 11: each subject page on the shelf layout (layouts/subjects/shelf-hub.html, marked data-sp-root) as served:
    each item at most once across its .sp-shelf sections; every topic column shows at least one card or the empty
    line; every "See all" link and topic heading link is a built page; and the fingerprinted pool JSON (data-sp-src)
    holds exactly the subject's items on the review page. A subject page on another layout (the old maths page after
    a rollback) is skipped. Returns (fails, names of the pages checked)."""
    out, done = [], []
    for s in data.get("subjects") or []:
        url = s.get("page")
        f = os.path.join(pub, str(url or "").strip("/"), "index.html")
        if not url or not os.path.exists(f):
            continue
        html = open(f, encoding="utf-8").read()
        if "data-sp-root" not in html:
            continue
        done.append(url)
        shelves = re.findall(r'<section class="sp-shelf\b[^>]*\bid="shelf-([^"]+)".*?</section>', html, re.S)
        bodies = re.findall(r'(<section class="sp-shelf\b.*?</section>)', html, re.S)
        seen = {}
        for key, body in zip(shelves, bodies):
            for u in re.findall(r'<a class="sp-c" href="([^"]+)"', body):
                seen[u] = seen.get(u, 0) + 1
            for col in data.get("columns") or []:
                m = re.search(r'<div class="sp-col[^"]*" id="%s-%s"(.*?)(?=<div class="sp-col|</div>\s*</section>)' % (
                    re.escape(key), re.escape(col)), body, re.S)
                if not m:
                    out.append("shelf: %s has no %s column on the %s shelf" % (url, col, key))
                elif 'class="sp-c"' not in m.group(1) and 'class="sp-empty"' not in m.group(1):
                    out.append("shelf: %s %s/%s shows neither a card nor the empty line" % (url, key, col))
            for link in set(re.findall(r'<a (?:class="sp-more" )?href="(/[^"#?]*)"', body)):
                if not os.path.exists(os.path.join(pub, link.strip("/"), "index.html")) and not os.path.isfile(os.path.join(pub, link.lstrip("/"))):
                    out.append("shelf: %s %s shelf links %s, which is not built" % (url, key, link))
        shelf_topics = [t for t in s.get("topics") or [] if not t.get("bucket")]
        buckets = {t.get("key") for t in s.get("topics") or [] if t.get("bucket")}
        if len(bodies) != len(shelf_topics):
            out.append("shelf: %s renders %d shelves for %d topics" % (url, len(bodies), len(shelf_topics)))
        # bucket items (science skills) are no shelf: the help strip links each one
        for i in data.get("items") or []:
            if i.get("subject") == s.get("key") and i.get("topic") in buckets and 'href="%s"' % i.get("url") not in html:
                out.append("shelf: %s does not link %s (a %s item: the help strip lists them)" % (url, i.get("url"), i.get("topic")))
        for u, n in sorted(seen.items()):
            if n > 1:
                out.append("shelf: %s shows %s %d times across its shelves (each item once)" % (url, u, n))
        src = re.search(r'data-sp-src="([^"]+)"', html)
        if not src:
            out.append("shelf: %s has no data-sp-src (the pool JSON)" % url)
            continue
        try:
            pool = json.load(open(os.path.join(pub, src.group(1).lstrip("/")), encoding="utf-8"))
        except (OSError, ValueError) as e:
            out.append("shelf: %s pool %s does not load: %s" % (url, src.group(1), e))
            continue
        a = sorted(i.get("u") for i in pool.get("items") or [])
        b = sorted(i.get("url") for i in data.get("items") or [] if i.get("subject") == s.get("key") and i.get("topic") not in buckets)
        if a != b:
            out.append("shelf: %s pool %s differs from the review page: %d only in the pool (%s), %d only on the review page (%s)" % (
                url, src.group(1), len(set(a) - set(b)), ", ".join(sorted(set(a) - set(b))[:3]),
                len(set(b) - set(a)), ", ".join(sorted(set(b) - set(a))[:3])))
        if len(a) != len(set(a)):
            out.append("shelf: %s pool %s lists an item twice" % (url, src.group(1)))
    return out, done


def _text(s):
    return html_lib.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def check_topic_pages(data, pub, root=ROOT):
    """Rule 14 (module docstring). Returns (fails, URLs of the topic pages checked)."""
    out, done = [], []
    pages = {s.get("key"): s for s in data.get("subjects") or []}
    for md in sorted(glob.glob(os.path.join(root, "content", "subjects", "*", "_index.md"))):
        fm = front_matter(md)
        if fm.get("layout") != "shelf-topic":
            continue
        url = "/subjects/%s/" % os.path.basename(os.path.dirname(md))
        f = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(f):
            out.append("shelf: topic page %s is not built" % url)
            continue
        done.append(url)
        html = open(f, encoding="utf-8").read()
        subj, topic, subs = fm.get("shelf_subject"), fm.get("shelf_topic"), set(fm.get("shelf_subs") or [])
        items = [i for i in data.get("items") or [] if i.get("subject") == subj and i.get("topic") == topic
                 and (not subs or subs & set(i.get("subtopics") or []))]
        if not items:
            out.append("shelf: topic page %s matches no item (%s / %s / %s)" % (url, subj, topic, sorted(subs)))
        shelf = re.search(r'<section class="sp-shelf st-shelf.*?</section>', html, re.S)
        cols = re.split(r'(?=<div class="sp-col )', shelf.group(0) if shelf else "")[1:]
        got = {}
        for c in cols:
            k = re.search(r'data-st-col="([^"]+)"', c)
            for u in re.findall(r'<a class="sp-c" href="([^"]+)"', c):
                got.setdefault(u, []).append(k.group(1) if k else "?")
            if re.search(r"<li[^>]*\shidden\b", c):
                out.append("shelf: topic page %s hides a card in the HTML (only static/js/shelf-topic.js may)" % url)
        want = {i["url"]: i["column"] for i in items}
        for u in sorted(set(want) - set(got)):
            out.append("shelf: topic page %s lacks %s" % (url, u))
        for u in sorted(set(got) - set(want)):
            out.append("shelf: topic page %s shows %s, which is not one of its items" % (url, u))
        for u, ks in sorted(got.items()):
            if len(ks) > 1:
                out.append("shelf: topic page %s shows %s %d times" % (url, u, len(ks)))
            elif u in want and ks[0] != want[u]:
                out.append("shelf: topic page %s has %s under %s, not %s" % (url, u, ks[0], want[u]))
        # numbers on the chips and grade buttons
        for k, n in re.findall(r'data-sp-sub="([^"]+)">[^<]*<i>(\d+)</i>', html):
            real = sum(k in (i.get("subtopics") or []) for i in items)
            if int(n) != real or (subs and k not in subs):
                out.append("shelf: topic page %s chip %s says %s, its items say %d" % (url, k, n, real))
        for g, off, n in re.findall(r'data-sp-g="(\d+)"( aria-disabled="true")?>.*?<i>(\d+)</i>', html):
            real = sum(int(g) in [int(x) for x in i.get("grades") or []] for i in items)
            if int(n) != real:
                out.append("shelf: topic page %s Grade %s says %s, its items say %d" % (url, g, n, real))
        for what, off, n in re.findall(r'data-sp-([gc]="[^"]+)"( aria-disabled="true")?>.*?<i>(\d+)</i>', html):
            if (int(n) == 0) != bool(off):
                out.append("shelf: topic page %s: %s has %s items and is %s" % (url, what.replace('="', " "), n, "off" if off else "on"))
        src = re.search(r'data-sp-src="([^"]+)"', html)
        if not src or not os.path.isfile(os.path.join(pub, src.group(1).lstrip("/"))):
            out.append("shelf: topic page %s has no built pool JSON (data-sp-src)" % url)
        # breadcrumb: visible = structured, from Home and the subject page
        m = re.search(r'<div class="st-crumbs"[^>]*>(.*?)</div>', html, re.S)
        seen = [(_text(t), u) for u, t in re.findall(r'<a href="([^"]+)">(.*?)</a>', m.group(1), re.S)] if m else []
        last = re.search(r'<span aria-current="page">(.*?)</span>', m.group(1), re.S) if m else None
        seen.append((_text(last.group(1)) if last else "", ""))
        ld = []
        for body in re.findall(r'<script type="?application/ld\+json"?>(.*?)</script>', html, re.S):
            try:
                d = json.loads(body)
            except ValueError:
                continue
            for g in d.get("@graph", [d]) if isinstance(d, dict) else d:
                if isinstance(g, dict) and g.get("@type") == "BreadcrumbList":
                    ld = [(e.get("name"), re.sub(r"^https?://[^/]+", "", e.get("item") or "")) for e in g.get("itemListElement") or []]
        if seen != ld:
            out.append("shelf: topic page %s breadcrumb %s differs from its JSON-LD %s" % (url, seen, ld))
        home = (pages.get(subj) or {}).get("page")
        if len(seen) < 3 or seen[0][1] != "/" or seen[1][1] != home:
            out.append("shelf: topic page %s breadcrumb does not start Home, %s: %s" % (url, home, seen))
    return out, done


def check_shelf_pages(data, root=ROOT, pub=None):
    """Rule 13: data/shelf_pages.yaml points at things that exist."""
    path = os.path.join(root, "data", "shelf_pages.yaml")
    if not os.path.exists(path):
        return []
    sp = load_yaml(path) or {}
    out = []
    subjects = {s["key"]: s for s in data.get("subjects") or []}
    cols = set(data.get("columns") or [])
    tags = set(data.get("tags") or [])

    def page_ok(url):
        if pub is None:
            return True
        url = url.split("#", 1)[0]
        return os.path.exists(os.path.join(pub, url.strip("/"), "index.html"))

    for key, p in sorted(sp.items()):
        if key not in subjects:
            out.append("shelf: data/shelf_pages.yaml names unknown subject %r" % key)
            continue
        buckets = {t.get("key") for t in subjects[key].get("topics") or [] if t.get("bucket")}
        for c in (p.get("col_sub") or {}):
            if c not in cols:
                out.append("shelf: shelf_pages %s col_sub names unknown column %r" % (key, c))
        for l, u in sorted((p.get("crit_links") or {}).items()):
            if l not in ("A", "B", "C", "D"):
                out.append("shelf: shelf_pages %s crit_links names unknown criterion %r" % (key, l))
            elif not page_ok(u):
                out.append("shelf: shelf_pages %s criterion %s links %s, which is not built" % (key, l, u))
        for h, t in sorted((p.get("hashes") or {}).items()):
            if "col" in t and t["col"] not in cols:
                out.append("shelf: shelf_pages %s #%s opens unknown column %r" % (key, h, t["col"]))
            if "type" in t and t["type"] not in {re.sub(r"[^a-z0-9]+", "-", x.lower()).strip("-") for x in tags}:
                out.append("shelf: shelf_pages %s #%s filters unknown card tag %r" % (key, h, t["type"]))
        for w, t in sorted((p.get("words") or {}).items()):
            if "column" in t and t["column"] not in cols:
                out.append("shelf: shelf_pages %s word %r: unknown column %r" % (key, w, t["column"]))
            if "tag" in t and t["tag"] not in tags:
                out.append("shelf: shelf_pages %s word %r: unknown card tag %r" % (key, w, t["tag"]))
            if "crit" in t and t["crit"] not in ("A", "B", "C", "D"):
                out.append("shelf: shelf_pages %s word %r: unknown criterion %r" % (key, w, t["crit"]))
            for u in t.get("links") or []:
                if not page_ok(u):
                    out.append("shelf: shelf_pages %s word %r links %s, which is not built" % (key, w, u))
        for a, b in sorted((p.get("link_map") or {}).items()):
            if not page_ok(b):
                out.append("shelf: shelf_pages %s link_map sends %s to %s, which is not built" % (key, a, b))
        for card in p.get("help") or []:
            for it in card.get("items") or []:
                if it.get("bucket") and it["bucket"] not in buckets:
                    out.append("shelf: shelf_pages %s help lists unknown bucket %r" % (key, it["bucket"]))
                for u in [it.get("url")] + re.findall(r"\]\((/[^)]*)\)", str(it.get("note") or "")):
                    if u and not page_ok(u):
                        out.append("shelf: shelf_pages %s help links %s, which is not built" % (key, u))
    return out


def long_titles(data):
    rows = sorted({(len(i["short_title"]), i["short_title"]) for i in data.get("items") or []
                   if len(str(i.get("short_title") or "")) > SHORT_MAX}, reverse=True)
    return ["Short titles over %d characters (%d, shown in full on cards):" % (SHORT_MAX, len(rows))] + \
        ["  %d  %s" % r for r in rows]


def gap_report(data):
    labels = {(s["key"], t["key"]): t.get("label", t["key"]) for s in data.get("subjects") or [] for t in s.get("topics") or []}
    rows = (data.get("gaps") or {}).get("list") or []
    lines = ["Gap list (%d cells under 4 items, live grades, topic tiles; worst first):" % len(rows)]
    for g in rows:
        lines.append("  %d  %-11s %-26s %-9s G%d" % (g["count"], g["subject"], labels.get((g["subject"], g["topic"]), g["topic"]), g["column"], g["grade"]))
    return lines


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("-")]
    if len(args) != 1:
        print(__doc__)
        return 2
    pub = args[0]
    path = os.path.join(pub, PAGE.strip("/"), "index.json")
    if not os.path.exists(path):
        print("check_shelf: FAIL\n  %s is not built" % path)
        return 1
    try:
        data = json.load(open(path, encoding="utf-8"))
    except ValueError as e:
        print("check_shelf: FAIL\n  %s does not decode: %s" % (path, e))
        return 1
    fails = check_items(data, root=ROOT) + check_complete(data) + check_aliases(data, root=ROOT, pub=pub) + check_private(pub)
    fails += check_shelf_pages(data, root=ROOT, pub=pub)
    page_fails, pages = check_subject_pages(data, pub)
    fails += page_fails
    topic_fails, topic_pages = check_topic_pages(data, pub, root=ROOT)
    fails += topic_fails
    if "-q" not in argv:
        print("\n".join(gap_report(data)))
        print("\n".join(long_titles(data)))
    items = data.get("items") or []
    print("check_shelf: %d placements (%d maths, %d science)" % (
        len(items), sum(i["subject"] == "mathematics" for i in items), sum(i["subject"] == "science" for i in items)))
    print("check_shelf: subject pages on the shelf layout: %s" % (", ".join(pages) or "none"))
    print("check_shelf: topic pages on the shelf design: %s" % (", ".join(topic_pages) or "none"))
    if fails:
        print("check_shelf: FAIL (%d)" % len(fails))
        for f in fails:
            print("  " + f)
        return 1
    print("check_shelf: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
