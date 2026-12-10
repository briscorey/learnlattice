#!/usr/bin/env python3
"""Rules for the tiered sentence frames (data/eal/frames.yaml). CI runs them through tools/check_eal.py (the one
EAL checker); this file also works alone: python3 tools/check_eal_frames.py [-v] [FILE]

FILE defaults to data/eal/frames.yaml (read by /eal/sentence-frames/, the partial eal/frames-for.html and
tools/gen_eal_frames.py). Exit 1 on any error. Checks:

 1. Schema: meta (tiers 1-3, criteria for science and maths), command_terms, genres, word_problems.
 2. Every command term: kebab-case unique id, level 1-3, an IB-style meaning in plain English of at most
    MAX_MEANING_WORDS words, criteria tags (science/maths, letters A-D), and THREE tiers:
    tier 1 = 2-4 full frames, each with a blank (___); tier 2 = 2-4 starters; tier 3 = 6-10 distinct words.
    At least one worked model sentence, for a subject the term is tagged with.
 3. The command terms every MYP science and maths task uses are all present (REQUIRED_TERMS), and every
    criterion of both subjects has at least MIN_TERMS_PER_CRITERION terms.
 4. Genres (REQUIRED_GENRES) have the same three tiers plus a non-writing activity: order (3+ strips in the
    correct order) or sort (2+ groups, each with items, no item in two groups).
 5. Word problems: every operation has 4+ key words, an example and a trap; the activity is valid.
 6. Model and link URLs point at a real page in content/ (front matter url, or the path of the file).
 7. Text rules: no em-dashes, no common American spellings (British spelling site-wide).
 8. No mapping key that Hugo's YAML 1.1 parser reads as a boolean (n, y, on, off...): a tier key once
    named `n` rendered every tier as 0 on the page.
"""
import os
import re
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_FILE = os.path.join(ROOT, "data", "eal", "frames.yaml")

MAX_MEANING_WORDS = 15
MIN_TERMS_PER_CRITERION = 3
SUBJECTS = ("science", "maths")
LETTERS = ("A", "B", "C", "D")
REQUIRED_TERMS = [
    "state", "identify", "outline", "describe", "explain", "compare", "contrast", "analyse", "evaluate",
    "justify", "predict", "suggest", "formulate", "design", "interpret", "discuss", "show", "solve",
    "calculate", "verify", "prove",
]
REQUIRED_GENRES = [
    "hypothesis", "method", "safety", "graph-trend", "conclusion", "evaluate-method", "maths-pattern",
    "maths-step", "real-life-model",
]
TIER_COUNTS = {"tier1": (2, 4), "tier2": (2, 4), "tier3": (6, 10)}
BLANK = "___"
# American spellings that should not reach the page (whole words, case-insensitive)
AMERICAN = ["color", "colors", "analyze", "analyzes", "analyzed", "analyzing", "organize", "organized",
            "center", "centers", "behavior", "behaviors", "favorite", "recognize", "recognized", "summarize",
            "liter", "liters", "meter", "meters", "centimeter", "centimeters", "gray", "fiber", "modeling",
            "labeled", "labeling", "practicing", "vapor", "neighbor"]
KEBAB = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
URL_RE = re.compile(r"^/[a-z0-9/_-]*/$")


# ── helpers ─────────────────────────────────────────────────────────────────────────────────────────
def site_urls(root=ROOT):
    """Every page URL Hugo builds from content/: front matter url, else the section path."""
    urls = set()
    content = os.path.join(root, "content")
    for dirpath, _, files in os.walk(content):
        for fn in files:
            if not fn.endswith(".md"):
                continue
            path = os.path.join(dirpath, fn)
            rel = os.path.relpath(path, content)[:-3].replace(os.sep, "/")
            if rel.endswith("_index"):
                rel = rel[: -len("_index")].rstrip("/")
            urls.add("/" + rel + "/" if rel else "/")
            try:
                with open(path, encoding="utf-8") as fh:
                    head = fh.read(4000)
            except OSError:
                continue
            m = re.search(r'^url:\s*"?([^"\n]+?)"?\s*$', head, re.M)
            if m:
                u = m.group(1).strip()
                urls.add(u if u.endswith("/") else u + "/")
    return urls


def ink_icons(root=ROOT):
    """Symbol ids in static/icons/ink.svg (the partial icon.html draws these)."""
    p = os.path.join(root, "static", "icons", "ink.svg")
    if not os.path.exists(p):
        return set()
    with open(p, encoding="utf-8") as fh:
        return set(re.findall(r'<symbol[^>]* id="([a-z0-9-]+)"', fh.read()))


BOOL_KEYS = {"y", "n", "yes", "no", "on", "off", "true", "false"}


def bool_like_keys(node, path=""):
    """Paths of mapping keys such as 'n' or 'on' that Hugo (YAML 1.1) parses as true/false."""
    if isinstance(node, dict):
        for k, v in node.items():
            p = "%s.%s" % (path, k) if path else str(k)
            if isinstance(k, bool) or str(k).lower() in BOOL_KEYS:
                yield p
            yield from bool_like_keys(v, p)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from bool_like_keys(v, "%s[%d]" % (path, i))


def strings_in(node, path=""):
    """(path, string) for every string value (not keys) in a YAML tree."""
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, dict):
        for k, v in node.items():
            yield from strings_in(v, "%s.%s" % (path, k) if path else str(k))
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from strings_in(v, "%s[%d]" % (path, i))


def check_tiers(where, item, errors):
    for key, (lo, hi) in TIER_COUNTS.items():
        vals = item.get(key)
        if not isinstance(vals, list) or not all(isinstance(v, str) and v.strip() for v in vals):
            errors.append("%s: %s must be a list of non-empty strings" % (where, key))
            continue
        if not lo <= len(vals) <= hi:
            errors.append("%s: %s needs %d-%d items, has %d" % (where, key, lo, hi, len(vals)))
        if len(set(v.strip().lower() for v in vals)) != len(vals):
            errors.append("%s: %s has a repeated item" % (where, key))
        if key == "tier1":
            for v in vals:
                if BLANK not in v:
                    errors.append("%s: tier1 frame has no blank (%s): %r" % (where, BLANK, v))
        if key == "tier2":
            for v in vals:
                if len(v.split()) > 14:
                    errors.append("%s: tier2 starter is too long to be a starter: %r" % (where, v))
        if key == "tier3":
            for v in vals:
                if len(v.split()) > 5:
                    errors.append("%s: tier3 word box item should be a word or short phrase: %r" % (where, v))


def check_criteria(where, crit, errors, allow_empty=False):
    if not isinstance(crit, dict) or (not crit and not allow_empty):
        errors.append("%s: criteria must map science/maths to letters" % where)
        return {}
    for subj, letters in crit.items():
        if subj not in SUBJECTS:
            errors.append("%s: criteria subject %r is not one of %s" % (where, subj, SUBJECTS))
            continue
        if not isinstance(letters, list) or not letters:
            errors.append("%s: criteria.%s must be a non-empty list" % (where, subj))
            continue
        for L in letters:
            if L not in LETTERS:
                errors.append("%s: criteria.%s has invalid letter %r" % (where, subj, L))
        if len(set(letters)) != len(letters):
            errors.append("%s: criteria.%s repeats a letter" % (where, subj))
    return crit


def check_models(where, models, crit, urls, errors):
    if not isinstance(models, list) or not models:
        errors.append("%s: needs at least one worked model sentence (models)" % where)
        return
    for i, m in enumerate(models):
        w = "%s.models[%d]" % (where, i)
        if not isinstance(m, dict):
            errors.append("%s: must be a mapping" % w)
            continue
        if m.get("subject") not in SUBJECTS:
            errors.append("%s: subject must be science or maths" % w)
        elif crit and m["subject"] not in crit:
            errors.append("%s: model is for %s but the item has no %s criteria" % (w, m["subject"], m["subject"]))
        for k in ("context", "text"):
            if not isinstance(m.get(k), str) or not m[k].strip():
                errors.append("%s: %s is required" % (w, k))
        check_url(w, m.get("url"), urls, errors)


def check_url(where, url, urls, errors):
    if url is None:
        return
    if not isinstance(url, str) or not URL_RE.match(url):
        errors.append("%s: url %r must be a site path like /labs/osmosis/" % (where, url))
    elif urls is not None and url not in urls:
        errors.append("%s: url %s is not a page in content/" % (where, url))


def check_activity(where, act, errors):
    if not isinstance(act, dict):
        errors.append("%s: needs a non-writing activity (order or sort)" % where)
        return
    if not isinstance(act.get("prompt"), str) or not act["prompt"].strip():
        errors.append("%s.activity: prompt is required" % where)
    t = act.get("type")
    if t == "order":
        items = act.get("items")
        if not isinstance(items, list) or len(items) < 3 or not all(isinstance(x, str) and x for x in items):
            errors.append("%s.activity: order needs 3+ strips (items) in the correct order" % where)
        elif len(set(items)) != len(items):
            errors.append("%s.activity: order strips must be different" % where)
    elif t == "sort":
        groups = act.get("groups")
        if not isinstance(groups, list) or len(groups) < 2:
            errors.append("%s.activity: sort needs 2+ groups" % where)
            return
        seen = set()
        for g in groups:
            if not isinstance(g, dict) or not g.get("label") or not isinstance(g.get("items"), list) or not g["items"]:
                errors.append("%s.activity: every sort group needs a label and items" % where)
                continue
            for x in g["items"]:
                if x in seen:
                    errors.append("%s.activity: %r is in two groups" % (where, x))
                seen.add(x)
    else:
        errors.append("%s.activity: type must be order or sort, not %r" % (where, t))


# ── main validation ─────────────────────────────────────────────────────────────────────────────────
def validate(data, urls=None):
    """Return a list of error strings for a parsed frames.yaml. urls=None skips the page-exists check."""
    errors = []
    if not isinstance(data, dict):
        return ["frames.yaml must be a mapping"]
    for key in ("meta", "command_terms", "genres", "word_problems"):
        if key not in data:
            errors.append("missing top-level key: %s" % key)
    if errors:
        return errors

    meta = data["meta"] or {}
    tiers = meta.get("tiers") or []
    if [t.get("tier") for t in tiers if isinstance(t, dict)] != [1, 2, 3]:
        errors.append("meta.tiers must define tiers 1, 2 and 3 in order")
    for t in tiers:
        if isinstance(t, dict) and not re.match(r"^#[0-9A-Fa-f]{6}$", str(t.get("colour", ""))):
            errors.append("meta.tiers[%s]: colour must be #RRGGBB" % t.get("tier"))
    mc = meta.get("criteria") or {}
    for subj in SUBJECTS:
        letters = [c.get("letter") for c in mc.get(subj) or [] if isinstance(c, dict)]
        if letters != list(LETTERS):
            errors.append("meta.criteria.%s must list A, B, C, D in order" % subj)
        for c in mc.get(subj) or []:
            if not c.get("name") or not re.match(r"^#[0-9A-Fa-f]{6}$", str(c.get("colour", ""))):
                errors.append("meta.criteria.%s.%s: needs name and #RRGGBB colour" % (subj, c.get("letter")))

    # command terms
    terms = data["command_terms"]
    if not isinstance(terms, list):
        errors.append("command_terms must be a list")
        terms = []
    ids = []
    coverage = {(s, L): 0 for s in SUBJECTS for L in LETTERS}
    for i, t in enumerate(terms):
        where = "command_terms[%d]" % i
        if not isinstance(t, dict):
            errors.append("%s: must be a mapping" % where)
            continue
        tid = t.get("id")
        where = "command term %s" % tid
        if not isinstance(tid, str) or not KEBAB.match(tid):
            errors.append("%s: id must be kebab-case" % where)
        ids.append(tid)
        if not isinstance(t.get("term"), str) or not t["term"].strip():
            errors.append("%s: term is required" % where)
        if t.get("level") not in (1, 2, 3):
            errors.append("%s: level must be 1, 2 or 3" % where)
        meaning = t.get("meaning")
        if not isinstance(meaning, str) or not meaning.strip():
            errors.append("%s: meaning is required" % where)
        elif len(meaning.split()) > MAX_MEANING_WORDS:
            errors.append("%s: meaning has %d words (max %d)" % (where, len(meaning.split()), MAX_MEANING_WORDS))
        crit = check_criteria(where, t.get("criteria"), errors)
        for s, letters in (crit or {}).items():
            for L in letters if isinstance(letters, list) else []:
                if (s, L) in coverage:
                    coverage[(s, L)] += 1
        check_tiers(where, t, errors)
        check_models(where, t.get("models"), crit, urls, errors)
    dup = sorted(set(x for x in ids if ids.count(x) > 1 and x))
    if dup:
        errors.append("command term ids repeated: %s" % ", ".join(dup))
    missing = [x for x in REQUIRED_TERMS if x not in ids]
    if missing:
        errors.append("command terms missing: %s" % ", ".join(missing))
    for (s, L), n in sorted(coverage.items()):
        if terms and n < MIN_TERMS_PER_CRITERION:
            errors.append("%s criterion %s has %d command terms (need %d+)" % (s, L, n, MIN_TERMS_PER_CRITERION))

    # genres
    genres = data["genres"]
    if not isinstance(genres, list):
        errors.append("genres must be a list")
        genres = []
    gids = []
    for i, g in enumerate(genres):
        if not isinstance(g, dict):
            errors.append("genres[%d]: must be a mapping" % i)
            continue
        gid = g.get("id")
        where = "genre %s" % gid
        if not isinstance(gid, str) or not KEBAB.match(gid):
            errors.append("%s: id must be kebab-case" % where)
        gids.append(gid)
        for k in ("title", "purpose", "icon"):
            if not isinstance(g.get(k), str) or not g[k].strip():
                errors.append("%s: %s is required" % (where, k))
        icons = ink_icons()
        if icons and g.get("icon") not in icons:
            errors.append("%s: icon %r is not a symbol in static/icons/ink.svg" % (where, g.get("icon")))
        subs = g.get("subjects")
        if not isinstance(subs, list) or not subs or any(s not in SUBJECTS for s in subs):
            errors.append("%s: subjects must list science and/or maths" % where)
        crit = check_criteria(where, g.get("criteria"), errors)
        if isinstance(subs, list) and crit and set(crit) != set(subs):
            errors.append("%s: criteria subjects %s do not match subjects %s" % (where, sorted(crit), sorted(subs)))
        check_tiers(where, g, errors)
        check_models(where, g.get("models"), crit, urls, errors)
        check_activity(where, g.get("activity"), errors)
    dup = sorted(set(x for x in gids if gids.count(x) > 1 and x))
    if dup:
        errors.append("genre ids repeated: %s" % ", ".join(dup))
    missing = [x for x in REQUIRED_GENRES if x not in gids]
    if missing:
        errors.append("genres missing: %s" % ", ".join(missing))
    clash = sorted(set(ids) & set(gids) - {None})
    if clash:
        errors.append("ids used by both a command term and a genre: %s" % ", ".join(clash))

    # word problems
    wp = data["word_problems"]
    if not isinstance(wp, dict):
        errors.append("word_problems must be a mapping")
    else:
        ops = wp.get("operations")
        if not isinstance(ops, list) or len(ops) < 4:
            errors.append("word_problems.operations needs at least 4 operations")
            ops = []
        for op in ops:
            where = "word_problems %s" % op.get("id")
            words = op.get("words")
            if not isinstance(words, list) or len(words) < 4:
                errors.append("%s: needs 4+ key words" % where)
            for k in ("symbol", "label", "trap"):
                if not isinstance(op.get(k), str) or not op[k].strip():
                    errors.append("%s: %s is required" % (where, k))
            ex = op.get("example")
            if not isinstance(ex, dict) or not ex.get("words") or not ex.get("maths"):
                errors.append("%s: example needs words and maths" % where)
        if not isinstance(wp.get("traps"), list) or len(wp["traps"]) < 3:
            errors.append("word_problems.traps needs 3+ general traps")
        check_activity("word_problems", wp.get("activity"), errors)

    # keys Hugo's YAML 1.1 parser reads as booleans (n, y, no, on...) silently break the templates
    for path in bool_like_keys(data):
        errors.append("%s: key reads as a boolean in Hugo (YAML 1.1); rename it" % path)

    # text rules
    for path, s in strings_in(data):
        if "—" in s:
            errors.append("%s: em-dash in %r (use a comma, colon or full stop)" % (path, s))
        for w in AMERICAN:
            if re.search(r"\b%s\b" % w, s, re.I):
                errors.append("%s: American spelling %r in %r" % (path, w, s))
    return errors


def main(argv):
    verbose = "-v" in argv
    args = [a for a in argv if not a.startswith("-")]
    path = args[0] if args else DEFAULT_FILE
    with open(path, encoding="utf-8") as fh:
        raw = fh.read()
    errors = []
    if "—" in raw:
        n = raw.count("—")
        errors.append("%s: %d em-dash(es) in the file (comments included)" % (os.path.relpath(path, ROOT), n))
    data = yaml.safe_load(raw)
    errors += validate(data, site_urls())
    if errors:
        for e in errors:
            print("check_eal_frames: ERROR " + e)
        print("check_eal_frames: %d error(s)" % len(errors))
        return 1
    if verbose:
        print("check_eal_frames: %d command terms, %d genres, %d word-problem operations"
              % (len(data["command_terms"]), len(data["genres"]), len(data["word_problems"]["operations"])))
    print("check_eal_frames: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
