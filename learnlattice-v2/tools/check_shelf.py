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
  5. a proposed featured pick (data/subject_topics.yaml) is not an item of that topic and column;
  6. the review page is indexable: no robots noindex, in sitemap.xml, in the search index (/index.json), in a feed,
     marked data-pagefind-body, or linked from another built page.
Then prints the gap list (empty and thin cells, worst first), which never fails the check.

Usage: python3 tools/check_shelf.py PUBLIC_DIR [-q]      (exit 1 on any failure)
Self-test: python3 tests/check_shelf.test.py
"""
import glob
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
DISCIPLINES = {"Physics", "Chemistry", "Biology", "Ecology", "Earth Science", "Space Science"}


def front_matter(path):
    text = open(path, encoding="utf-8").read()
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
    for (subj, tk), t in sorted(topics.items()):
        for col, url in sorted((t.get("featured") or {}).items()):
            if not any(i.get("url") == url and i.get("column") == col for i in seen.get((subj, url), []) if i.get("topic") == tk):
                fails.append("shelf: featured %s for %s/%s %s is not an item of that topic and column" % (url, subj, tk, col))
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
    fails = check_items(data, root=ROOT) + check_private(pub)
    if "-q" not in argv:
        print("\n".join(gap_report(data)))
    items = data.get("items") or []
    print("check_shelf: %d placements (%d maths, %d science)" % (
        len(items), sum(i["subject"] == "mathematics" for i in items), sum(i["subject"] == "science" for i in items)))
    if fails:
        print("check_shelf: FAIL (%d)" % len(fails))
        for f in fails:
            print("  " + f)
        return 1
    print("check_shelf: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
