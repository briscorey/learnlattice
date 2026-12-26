#!/usr/bin/env python3
"""Flagship gap: score every live page against the checklist for its type (docs/flagship-standard.md).

  python3 tools/page_score.py                      # table, lowest first, plus counts per type and band
  python3 tools/page_score.py --type explainer     # one type (task, thinking, three-act, game, explainer,
                                                   #   exemplar, idu, lab, generator, blog)
  python3 tools/page_score.py --below 60           # only pages scoring under 60
  python3 tools/page_score.py --page resources/x   # one page with every check, passed and missing
  python3 tools/page_score.py --json               # JSON on stdout (or --json FILE); --csv FILE for a spreadsheet
  python3 tools/page_score.py --write              # rewrite data/page_scores.yaml (read by /review/)
  python3 tools/page_score.py --check              # exit 1 if data/page_scores.yaml is not current

Live pages only: content/resources, content/labs, the worksheet generator pages (content/worksheets, not the
online twins) and content/blog, skipping _index files, drafts, shells, noindex pages, `build.render: never`
and retired URLs (hugo.toml params.retired_urls).

Each check has a weight; a check that does not apply to a page (maths pins on a page with no numbers, a lab
link on a maths page) is left out of both sides, so score = 100 x earned / applicable weight. Some checks give
part credit (word count, teacher kit). "missing" lists the failed checks, biggest weight first, so the first few
are the upgrades worth most. Everything is read from the source tree (front matter, headings, files on disk,
data/*.yaml): no build, no network, no clock, so the output is the same on every machine (about 1 s).
"""
import argparse
import csv
import glob
import json
import os
import re
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("page_score: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Loader = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
DATA_FILE = os.path.join("data", "page_scores.yaml")
TOP_MISSING = 5

TYPES = ["task", "thinking", "three-act", "game", "explainer", "exemplar", "idu", "lab", "generator", "blog"]
TYPE_OF_RESOURCE = {
    "Thinking Task": "thinking",
    "Three-Act Task": "three-act",
    "Game": "game",
    "Interactive Game": "game",
    "Explainer": "explainer",
    "Visual Explainer": "explainer",
    "Worked Example": "explainer",
    "Exemplar": "exemplar",
    "IDU": "idu",
    "Exam Practice": "task",   # Grade 10 eAssessment-style practice (data/content_model.yaml): scored as a task
}
BANDS = [(85, "flagship"), (65, "strong"), (40, "partial"), (0, "template")]

# Shortcodes that draw a picture or a live diagram on the page (layouts/shortcodes).
VISUAL_SHORTCODES = {
    "algebra-tiles", "bar-model", "bridges", "chance-machine", "circuit-loop", "count-and-multiply", "count-squares",
    "data-drop", "deep-time", "energy-blocks", "exemplar-viewer", "explainer-visual", "figure-box", "float-or-sink",
    "follow-the-oxygen", "force-arrows", "galaxy", "golden-ratio", "growth-race", "level-ladder", "lights-journey",
    "live-graph", "lockers", "move-the-shape", "number-line", "particle-lens", "particle-sandbox", "pass-it-on",
    "pattern-builder", "powers-of-ten", "process-animator", "pull-one-thread", "puzzle-map", "question-to-conclusion",
    "ray-box", "roll-the-circle", "root-two", "scale-stretcher", "sci-task-graph", "scroll-story", "see-the-sound",
    "shadow-triangles", "smart-diagram", "squares-on-the-sides", "story-graph", "survivor-circle",
    "tear-slide-unroll", "three-answers", "two-views-of-the-sky", "variable-lab", "worked-example", "lab-dials",
    "command-meter", "converter", "exemplar-viewer", "grade-calculator",
}
TAXONOMY_PREFIXES = ("/tags/", "/subjects/", "/year-levels/", "/resource-types/", "/key-concepts/", "/global-contexts/")


# ───────────────────────────── reading the tree ─────────────────────────────
def split_front_matter(text):
    m = re.match(r"---[ \t]*\n(.*?)\n---[ \t]*(?:\n|$)", text, re.S)
    if not m:
        return {}, text
    try:
        fm = yaml.load(m.group(1), Loader=Loader) or {}
    except yaml.YAMLError:
        fm = {}
    return (fm if isinstance(fm, dict) else {}), text[m.end():]


def strip_code(body):
    body = re.sub(r"^(```|~~~).*?^\1[^\n]*$", " ", body, flags=re.M | re.S)
    return re.sub(r"<!--.*?-->", " ", body, flags=re.S)


def words(body):
    t = re.sub(r"\{\{[<%].*?[>%]\}\}", " ", strip_code(body), flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    return len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.,%-]*", t))


def as_list(v):
    if v is None:
        return []
    return list(v) if isinstance(v, (list, tuple)) else [v]


def load_yaml(path):
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as fh:
        return yaml.load(fh, Loader=Loader) or {}


class Page:
    def __init__(self, root, path):
        self.path = path
        self.rel = os.path.relpath(path, root).replace(os.sep, "/")
        self.key = self.rel[len("content/"):-len(".md")]  # resources/foo, worksheets/algebra/x
        self.section = self.key.split("/")[0]
        with open(path, encoding="utf-8") as fh:
            self.fm, self.body = split_front_matter(fh.read())
        b = strip_code(self.body)
        self.h2 = re.findall(r"^##[ \t]+(.+?)[ \t#]*$", b, re.M)
        self.h3 = re.findall(r"^###[ \t]+(.+?)[ \t#]*$", b, re.M)
        self.words = words(self.body)
        subjects = [str(s) for s in as_list(self.fm.get("subjects"))]
        self.maths = "Mathematics" in subjects
        self.science = any(s != "Mathematics" for s in subjects)
        rtypes = as_list(self.fm.get("resource_types"))
        self.rtype = str(rtypes[0]) if rtypes else ""
        self.url = self.fm.get("url") or "/%s/" % self.key
        if not str(self.url).endswith("/"):
            self.url = str(self.url) + "/"

    def section_text(self, pattern):
        """Text under the first ## heading matching pattern, up to the next ##."""
        b = strip_code(self.body)
        m = re.search(r"^##[ \t]+(?:%s)[^\n]*\n" % pattern, b, re.M | re.I)
        if not m:
            return ""
        nxt = re.search(r"^##[ \t]", b[m.end():], re.M)
        return b[m.end(): m.end() + nxt.start()] if nxt else b[m.end():]

    def has_h2(self, pattern):
        return any(re.search(pattern, h, re.I) for h in self.h2)

    def shortcodes(self):
        return set(re.findall(r"\{\{<\s*([a-z0-9-]+)", self.body))


class Tree:
    """Everything the checks look up, read once."""

    def __init__(self, root):
        self.root = root
        files = sorted(glob.glob(os.path.join(root, "content", "**", "*.md"), recursive=True))
        self.all = [Page(root, f) for f in files]
        self.retired = self._retired()
        self.urls = set()
        for p in self.all:
            hidden = p.fm.get("shell") is True or p.fm.get("draft") is True
            if os.path.basename(p.path) == "_index.md":
                u = "/" + "/".join(p.key.split("/")[:-1]) + "/"
                self.urls.add(p.fm.get("url") or u.replace("//", "/"))
            elif not hidden:
                self.urls.add(p.url)
            for a in as_list(p.fm.get("aliases")):
                self.urls.add(str(a).rstrip("/") + "/")
        # labs/<slug>/ named by a live task page's `lab:` (layouts/partials/lab-assess.html lists those first)
        self.lab_tasks = {str(p.fm.get("lab")).rstrip("/") + "/" for p in self.all
                          if p.section == "resources" and p.fm.get("lab") and not p.fm.get("shell") and not p.fm.get("noindex")}
        self.pins = {}
        for f in sorted(glob.glob(os.path.join(root, "data", "maths_checks", "*.yaml"))):
            for e in as_list(load_yaml(f)):
                if isinstance(e, dict) and e.get("page"):
                    k = str(e["page"]).strip("/")
                    self.pins[k] = self.pins.get(k, 0) + 1
        self.pack_visuals = {os.path.basename(f)[:-5] for f in glob.glob(os.path.join(root, "layouts", "partials", "pack-visuals", "*.html"))}
        self.lab_decks = load_yaml(os.path.join(root, "data", "lab_decks.yaml"))
        self.lab_extras = {os.path.basename(f)[:-5]: load_yaml(f) for f in glob.glob(os.path.join(root, "data", "lab_extras", "*.yaml"))}
        self.ws_tests = []
        for f in sorted(glob.glob(os.path.join(root, "tests", "worksheets*.test.js"))):
            with open(f, encoding="utf-8") as fh:
                self.ws_tests.append(fh.read())
        self.skills = {s.get("id"): s for s in as_list(load_yaml(os.path.join(root, "data", "worksheets.yaml")).get("skills")) if isinstance(s, dict)}

    def _retired(self):
        out = set()
        try:
            import tomllib
            with open(os.path.join(self.root, "hugo.toml"), "rb") as fh:
                out |= set(tomllib.load(fh).get("params", {}).get("retired_urls", []))
        except Exception:  # noqa: BLE001
            pass
        path = os.path.join(self.root, "static", "_redirects")
        if os.path.exists(path):
            with open(path, encoding="utf-8") as fh:
                lines = fh.read().split("\n")
            for line in lines:
                parts = line.split()
                if len(parts) >= 2 and not line.lstrip().startswith("#") and "*" not in parts[0]:
                    out.add(parts[0])
        return {u.rstrip("/") + "/" for u in out if u.rstrip("/")}

    def static(self, url):
        return os.path.isfile(os.path.join(self.root, "static", url.lstrip("/")))

    def resolves(self, url):
        u = re.split(r"[?#]", url)[0]
        if not u or u == "/":
            return True
        if "." in u.rsplit("/", 1)[-1]:
            return self.static(u)
        u = u.rstrip("/") + "/"
        if u in self.retired:
            return False
        return u in self.urls or u.startswith(TAXONOMY_PREFIXES)

    def live(self, p):
        fm = p.fm
        if os.path.basename(p.path) == "_index.md" or p.section not in ("resources", "labs", "worksheets", "blog"):
            return False
        if fm.get("draft") is True or fm.get("shell") is True or fm.get("noindex") is True:
            return False
        if (fm.get("build") or {}).get("render") == "never" or fm.get("layout") == "online":
            return False
        if p.section == "worksheets" and not fm.get("skill"):
            return False
        return p.url not in self.retired


def page_type(p):
    if p.section in ("labs", "blog"):
        return {"labs": "lab", "blog": "blog"}[p.section]
    if p.section == "worksheets":
        return "generator"
    return TYPE_OF_RESOURCE.get(p.rtype, "task")


# ───────────────────────────── shared checks ─────────────────────────────
def internal_links(p):
    out = set(re.findall(r"\]\((/[^)\s]*)\)", p.body)) | set(re.findall(r"href=\"(/[^\"]*)\"", p.body))

    def walk(v):
        if isinstance(v, dict):
            for x in v.values():
                walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
        elif isinstance(v, str) and re.match(r"^/[a-z0-9]", v) and " " not in v:
            out.add(v)

    walk({k: v for k, v in p.fm.items() if k not in ("url", "aliases")})
    return out


def broken_links(p, t):
    return sorted(u for u in internal_links(p) if not t.resolves(u))


def frac(n, lo, hi):
    """0 at or below lo, 1 at or above hi, linear between."""
    if n >= hi:
        return 1.0
    if n <= lo:
        return 0.0
    return (n - lo) / float(hi - lo)


def has_numbers(p):
    """Pages whose maths a pin can protect: maths pages, or any page with 3+ worked '= number' results."""
    return p.maths or len(re.findall(r"=\s*[−-]?\d", p.body)) >= 3


def seo_ok(p):
    """Half for having both, half for lengths a search result can show (title <= 75, description 110-200)."""
    st, sd = str(p.fm.get("seo_title") or ""), str(p.fm.get("seo_description") or "")
    if not (st and sd):
        return 0.0
    return 0.5 + (0.5 if len(st) <= 75 and 110 <= len(sd) <= 200 else 0.0)


def summary_card_ok(p):
    sc = p.fm.get("summary_card")
    return isinstance(sc, dict) and bool(sc.get("visual")) and len(as_list(sc.get("steps"))) == 3 and bool(sc.get("level_top"))


def visual_ok(p, t):
    sc = p.fm.get("summary_card")
    if isinstance(sc, dict) and sc.get("visual") in t.pack_visuals:
        return True
    return bool(p.shortcodes() & VISUAL_SHORTCODES)


def pack_ok(p, t):
    d = p.fm.get("pack_docx")
    return bool(d) and t.static(str(d))


def kit_score(p):
    """Teacher kit in front matter (rendered by layouts/resources/single.html and the Word pack)."""
    fm = p.fm
    mis = [m for m in as_list(fm.get("misconceptions")) if isinstance(m, dict) and m.get("myth") and m.get("truth")]
    diff = fm.get("differentiated") if isinstance(fm.get("differentiated"), dict) else {}
    items = [
        bool(fm.get("warmup") or fm.get("warm_up")),
        len([m for m in as_list(fm.get("teacher_moves")) if isinstance(m, dict) and m.get("description")]) >= 3,
        len(mis) >= 3,
        len(as_list(fm.get("listen_for"))) >= 3,
        bool(fm.get("self_check")),
        bool(fm.get("sentence_starters")),
        bool(fm.get("exit_ticket")),
        len(as_list(fm.get("quick_check"))) >= 3,
        all(diff.get(k) for k in ("approaching", "meeting", "exceeding")),
        bool(fm.get("timeline")),
        bool(fm.get("parent_summary")),
        bool(fm.get("journal_prompts")),
    ]
    return sum(items) / float(len(items))


def myp_ok(p):
    fm = p.fm
    return bool(fm.get("statement_of_inquiry") and fm.get("key-concepts") and fm.get("global-contexts"))


def levels_present(text):
    """How many of the three upper MYP bands (3–4, 5–6, 7–8) a text names."""
    return sum(1 for a, b in (("3", "4"), ("5", "6"), ("7", "8")) if re.search(r"\b%s\s*[–-]\s*%s\b" % (a, b), text))


def rubric_ok(p):
    sec = p.section_text(r".*Rubric")
    rows = [l for l in sec.split("\n") if l.startswith("|")]
    if not rows:
        return False
    bands = sum(1 for r in rows if re.match(r"^\|\s*(?:Level\s*)?[1357]\s*[–-]\s*[2468]\b", r))
    return bands >= 4


def samples_ok(p):
    heads = " | ".join(h for h in p.h2 + p.h3 if re.search(r"sample|response|exemplar", h, re.I))
    return levels_present(heads) / 3.0


def task_sheet(p, min_parts=3):
    sec = p.section_text(r"Student Task Sheet|Investigation Tasks|The Investigation|The Task|Your Task|Tiered Tasks|The Assessment Task")
    parts = re.findall(r"^###[ \t]+(?:Part|Task|Stage|Step|Level|Tier|Question)\b", sec, re.M)
    if not sec:
        return 0.0
    return 1.0 if len(parts) >= min_parts else 0.5


def pins_check(n):
    def fn(p, t):
        if not has_numbers(p):
            return None
        k = t.pins.get(p.key, 0)
        return 1.0 if k >= n else (0.5 if k else 0.0)
    return fn


def lab_link(p, t):
    if not p.science or p.maths:
        return None
    return bool(p.fm.get("lab")) or "](/labs/" in p.body or 'href="/labs/' in p.body


C = lambda key, w, label, fn: (key, w, label, fn)  # noqa: E731

COMMON_TOP = [
    C("seo", 4, "seo_title (≤ 75) and seo_description (110–200 characters)", lambda p, t: seo_ok(p)),
    C("myp", 3, "Statement of inquiry, key concept and global context", lambda p, t: myp_ok(p)),
    C("meta", 2, "Hook, duration and difficulty in front matter", lambda p, t: bool(p.fm.get("hook") and p.fm.get("duration") and p.fm.get("difficulty"))),
    C("summary", 8, "summary_card: visual, 3 steps, level_top", lambda p, t: summary_card_ok(p)),
    C("visual", 8, "A visual: pack-visuals diagram or a visual shortcode", visual_ok),
    C("pack", 10, "Word pack (pack_docx, built by gen_packs.py)", pack_ok),
    C("kit", 12, "Teacher kit: warm-up, 3 teacher moves, 3 misconceptions, listen-for, quick checks, differentiation...", lambda p, t: kit_score(p)),
]
COMMON_END = [
    C("links", 3, "Internal links all resolve", lambda p, t: not broken_links(p, t)),
]

CHECKS = {
    "task": COMMON_TOP + [
        C("hook", 3, "## The Hook", lambda p, t: p.has_h2(r"hook|act 1")),
        C("why", 2, "## Why This Task Works", lambda p, t: p.has_h2(r"^why ")),
        C("sheet", 8, "## Student Task Sheet with 3+ ### Part sections", lambda p, t: task_sheet(p)),
        C("rubric", 10, "## Task-Specific Rubric: bands 1–2 to 7–8, each clarified for this task", lambda p, t: 1.0 if rubric_ok(p) else (0.5 if p.has_h2(r"assessment alignment|criterion . alignment") else 0.0)),
        C("marking", 6, "## Marking Guide with worked answers", lambda p, t: p.has_h2(r"marking|answers|mark scheme")),
        C("samples", 8, "Annotated sample responses at 3–4, 5–6 and 7–8", lambda p, t: samples_ok(p)),
        C("notes", 3, "## Teaching Notes", lambda p, t: p.has_h2(r"teaching notes|teacher notes")),
        C("words", 5, "Depth: 2,500+ words", lambda p, t: frac(p.words, 600, 2500)),
        C("pins", 5, "Maths pins (3+) in data/maths_checks", pins_check(3)),
        C("lab", 2, "Link the matching virtual lab (lab: /labs/...)", lab_link),
    ] + COMMON_END,
    "thinking": COMMON_TOP + [
        C("hook", 4, "## The Hook", lambda p, t: p.has_h2(r"hook")),
        C("why", 2, "## Why This Task Works", lambda p, t: p.has_h2(r"^why ")),
        C("sheet", 10, "## Student Task Sheet: low floor to extension, 3+ ### Parts", lambda p, t: task_sheet(p)),
        C("answers", 10, "## Answers and Marking Guide", lambda p, t: p.has_h2(r"answers|marking")),
        C("notes", 6, "## Teaching Notes (hints ladder, how to run it)", lambda p, t: p.has_h2(r"teaching notes")),
        C("align", 3, "## Assessment Alignment (criterion strands)", lambda p, t: p.has_h2(r"assessment alignment|criterion")),
        C("words", 5, "Depth: 1,500+ words", lambda p, t: frac(p.words, 400, 1500)),
        C("pins", 5, "Maths pins (3+) in data/maths_checks", pins_check(3)),
    ] + COMMON_END,
    "three-act": COMMON_TOP + [
        C("act1", 4, "## Act 1: The Hook (the picture or clip, the question)", lambda p, t: p.has_h2(r"act 1")),
        C("act2", 4, "## Act 2 (what you need to know, the information to give)", lambda p, t: p.has_h2(r"act 2")),
        C("act3", 4, "## Act 3: The Reveal (the answer)", lambda p, t: p.has_h2(r"act 3")),
        C("sequel", 4, "## The Sequel", lambda p, t: p.has_h2(r"sequel")),
        C("sheet", 6, "## Student Task Sheet with 3+ ### Parts", lambda p, t: task_sheet(p)),
        C("answers", 8, "## Answers and Marking Guide", lambda p, t: p.has_h2(r"answers|marking")),
        C("notes", 4, "## Teaching Notes", lambda p, t: p.has_h2(r"teaching notes")),
        C("words", 5, "Depth: 1,500+ words", lambda p, t: frac(p.words, 400, 1500)),
        C("pins", 5, "Maths pins (3+) in data/maths_checks", pins_check(3)),
    ] + COMMON_END,
    "game": [
        C("seo", 8, "seo_title (≤ 75) and seo_description (110–200 characters)", lambda p, t: seo_ok(p)),
        C("file", 15, "game_url points at a game file in static/games", lambda p, t: os.path.exists(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static/js/games", str(p.fm.get("play")) + ".js")) or bool(p.fm.get("game_url")) and t.static(re.split(r"[?#]", str(p.fm["game_url"]))[0])),
        C("hook", 5, "Hook in front matter", lambda p, t: bool(p.fm.get("hook"))),
        C("how", 10, "## How to Use / How to Play (modes, controls, time)", lambda p, t: p.has_h2(r"how to (use|play)")),
        C("lesson", 12, "## A 20-minute lesson / Classroom Use (before, during, after)", lambda p, t: p.has_h2(r"lesson|classroom")),
        C("covers", 8, "What the game covers (## ... in This Game: questions, ideas, vocabulary)", lambda p, t: p.has_h2(r"in this game|covers|questions|evidence|what students|vocabulary")),
        C("myp", 6, "## MYP Connection (criterion, key concept)", lambda p, t: p.has_h2(r"myp") or bool(p.fm.get("statement_of_inquiry"))),
        C("next", 10, "## What to Do Next: 2+ links to tasks, labs or explainers", lambda p, t: p.has_h2(r"next") and len([u for u in internal_links(p) if u.startswith(("/resources/", "/labs/", "/worksheets/"))]) >= 2),
        C("myths", 8, "Misconceptions the game targets (front matter or ## section)", lambda p, t: bool(p.fm.get("misconceptions")) or p.has_h2(r"misconception|mistake")),
        C("kitlite", 5, "Warm-up, exit ticket and differentiation in front matter", lambda p, t: sum(bool(p.fm.get(k)) for k in ("warmup", "exit_ticket", "differentiated")) / 3.0),
        C("words", 10, "Teacher guide of 400+ words", lambda p, t: frac(p.words, 60, 400)),
    ] + COMMON_END,
    "explainer": [
        C("seo", 5, "seo_title (≤ 75) and seo_description (110–200 characters)", lambda p, t: seo_ok(p)),
        C("hook", 5, "## The hook", lambda p, t: p.has_h2(r"hook")),
        C("visual", 15, "## See it: an explainer-visual (or other visual shortcode)", lambda p, t: bool(p.shortcodes() & VISUAL_SHORTCODES)),
        C("examples", 12, "## Worked examples: 3+ examples", lambda p, t: frac(len(re.findall(r"^###[ \t]|^\*\*Example|class=\"xe-ex-num\"", p.section_text(r"worked example"), re.M)), 0, 3)),
        C("mistakes", 12, "## Common mistakes and why they happen (3+)", lambda p, t: p.has_h2(r"mistake|misconception")),
        C("selfcheck", 12, "## Self-check: 4+ questions with hidden answers", lambda p, t: p.has_h2(r"self-check|check yourself") and frac(p.section_text(r"self-check|check yourself").count("<details"), 0, 4) or 0.0),
        C("practise", 10, "## Practise and go further: 3+ links (generator, task, next idea)", lambda p, t: p.has_h2(r"practi[sc]e|go further|next") and len(re.findall(r"href=\"/|\]\(/", p.section_text(r"practi[sc]e|go further|next"))) >= 3),
        C("words-key", 3, "## Key words", lambda p, t: p.has_h2(r"key words|vocabulary")),
        C("pins", 10, "Maths pins (3+) in data/maths_checks", pins_check(3)),
        C("words", 6, "Depth: 1,200+ words", lambda p, t: frac(p.words, 300, 1200)),
        C("teacher", 3, "Warm-up and teacher moves in front matter", lambda p, t: bool((p.fm.get("warmup") or p.fm.get("warm_up")) and p.fm.get("teacher_moves"))),
    ] + COMMON_END,
    "exemplar": [
        C("seo", 4, "seo_title (≤ 75) and seo_description (110–200 characters)", lambda p, t: seo_ok(p)),
        C("myp", 3, "Statement of inquiry, key concept and global context", lambda p, t: myp_ok(p)),
        C("task", 6, "## The Task (the full prompt students answered)", lambda p, t: p.has_h2(r"the task")),
        C("criteria", 8, "Criterion bands: ## Assessment Criteria or a rubric table", lambda p, t: p.has_h2(r"criteri|rubric")),
        C("responses", 15, "Three responses at levels 3–4, 5–6 and 7–8", lambda p, t: levels_present(" | ".join(p.h2 + p.h3)) / 3.0),
        C("annotations", 12, "An annotation per response (why it is that level, what lifts it)", lambda p, t: frac(len(re.findall(r"annotation|why this is|what (?:would )?(?:move|lift)s?|to reach", p.body, re.I)), 0, 3)),
        C("using", 8, "## Using This Exemplar (before, after, moderation)", lambda p, t: p.has_h2(r"using|teaching notes")),
        C("summary", 6, "summary_card: visual, 3 steps, level_top", lambda p, t: summary_card_ok(p)),
        C("visual", 8, "A visual: level ladder, exemplar-viewer or pack-visuals diagram", visual_ok),
        C("pack", 6, "Word pack for moderation (pack_docx)", pack_ok),
        C("kit", 8, "Teacher kit in front matter", lambda p, t: kit_score(p)),
        C("words", 8, "Depth: 1,500+ words", lambda p, t: frac(p.words, 300, 1500)),
        C("pins", 5, "Maths pins (3+) in data/maths_checks", pins_check(3)),
    ] + COMMON_END,
    "idu": [
        C("seo", 4, "seo_title (≤ 75) and seo_description (110–200 characters)", lambda p, t: seo_ok(p)),
        C("myp", 3, "Statement of inquiry, key concept and global context", lambda p, t: myp_ok(p)),
        C("subjects", 4, "Both subjects tagged (Mathematics and a science)", lambda p, t: p.maths and p.science),
        C("overview", 6, "## Why This Works as an IDU (the shared question, each subject's objectives)", lambda p, t: p.has_h2(r"overview|why|hook")),
        C("lessons", 10, "## Unit Structure: lesson by lesson (3+ ### Lesson)", lambda p, t: frac(len([h for h in p.h3 if re.match(r"lesson|week|phase", h, re.I)]), 0, 3)),
        C("sheet", 8, "## Student Task Sheet", lambda p, t: task_sheet(p, 2)),
        C("assess", 10, "## Assessment: both subjects' criteria with a task-specific rubric", lambda p, t: (0.5 if p.has_h2(r"assessment") else 0.0) + (0.5 if rubric_ok(p) else 0.0)),
        C("eal", 5, "## EAL Scaffolds / differentiation", lambda p, t: p.has_h2(r"eal|differentiat|tiered")),
        C("kit", 10, "Teacher kit in front matter", lambda p, t: kit_score(p)),
        C("summary", 6, "summary_card: visual, 3 steps, level_top", lambda p, t: summary_card_ok(p)),
        C("visual", 6, "A visual: pack-visuals diagram or a visual shortcode", visual_ok),
        C("pack", 8, "Word pack (pack_docx)", pack_ok),
        C("words", 6, "Depth: 2,000+ words", lambda p, t: frac(p.words, 500, 2000)),
        C("pins", 4, "Maths pins (3+) in data/maths_checks", pins_check(3)),
        C("connect", 4, "3+ links to related tasks, labs and explainers", lambda p, t: len([u for u in internal_links(p) if u.startswith(("/resources/", "/labs/", "/worksheets/"))]) >= 3),
    ] + COMMON_END,
    "lab": [
        C("seo", 6, "seo_title (≤ 75) and description", lambda p, t: bool(p.fm.get("seo_title")) and len(str(p.fm.get("seo_title"))) <= 75 and bool(p.fm.get("description"))),
        C("js", 10, "Lab model static/js/labs/<lab>.js", lambda p, t: t.static("/js/labs/%s.js" % p.fm.get("lab"))),
        C("question", 5, "Research question", lambda p, t: bool(p.fm.get("question"))),
        C("variables", 6, "Independent, dependent and controlled variables", lambda p, t: isinstance(p.fm.get("variables"), dict) and all(p.fm["variables"].get(k) for k in ("independent", "dependent", "controlled"))),
        C("steps", 6, "3+ steps, the last an extension", lambda p, t: len(as_list(p.fm.get("steps"))) >= 3),
        C("safety", 6, "Safety note", lambda p, t: bool(p.fm.get("safety"))),
        C("deck", 12, "Slide deck in data/lab_decks.yaml: hook, big idea, 3 words, myth/truth, expect, world", lambda p, t: sum(bool((t.lab_decks.get(p.fm.get("lab")) or {}).get(k)) for k in ("hook", "big_idea", "words", "myth", "truth", "expect", "world")) / 7.0),
        C("sample", 10, "Sample results (4+ rows) and look-fors in data/lab_extras", lambda p, t: (0.5 if len(as_list(((t.lab_extras.get(p.fm.get("lab")) or {}).get("sample") or {}).get("rows"))) >= 4 else 0.0) + (0.5 if len(as_list((t.lab_extras.get(p.fm.get("lab")) or {}).get("sample", {}).get("look_for"))) >= 2 else 0.0)),
        C("diff", 10, "Differentiation in data/lab_extras: support, challenge, EAL words", lambda p, t: sum(bool(((t.lab_extras.get(p.fm.get("lab")) or {}).get("differentiation") or {}).get(k)) for k in ("support", "challenge", "eal")) / 3.0),
        C("assess", 10, "A marked task: assessments, or a task page with lab: this lab", lambda p, t: any(t.resolves(u) for u in as_list(p.fm.get("assessments"))) or p.url in t.lab_tasks),
        C("lessons", 6, "lessons: 1+ lesson pages that use the lab", lambda p, t: any(t.resolves(u) for u in as_list(p.fm.get("lessons")))),
        C("worksheet", 5, "Worksheet table and graph axes", lambda p, t: isinstance(p.fm.get("worksheet"), dict) and bool(p.fm["worksheet"].get("table")) and bool(p.fm["worksheet"].get("xaxis"))),
        C("criteria", 3, "Criteria and grades", lambda p, t: bool(p.fm.get("criteria") and p.fm.get("grades"))),
    ] + COMMON_END,
    "generator": [
        C("seo", 6, "seo_title (≤ 75) and description", lambda p, t: bool(p.fm.get("seo_title")) and len(str(p.fm.get("seo_title"))) <= 75 and bool(p.fm.get("description"))),
        C("js", 10, "Skill file static/js/worksheets/<skill>.js", lambda p, t: t.static("/js/worksheets/%s.js" % p.fm.get("skill"))),
        C("data", 8, "Live entry in data/worksheets.yaml with 3 levels", lambda p, t: (t.skills.get(p.fm.get("skill")) or {}).get("status") == "live" and len(as_list((t.skills.get(p.fm.get("skill")) or {}).get("levels"))) == 3),
        C("online", 8, "Online mode page (online_url)", lambda p, t: bool(p.fm.get("online_url")) and t.resolves(str(p.fm["online_url"]))),
        C("examples", 12, "## Worked examples: 3+, bronze, silver and gold", lambda p, t: None if p.fm.get("mix") else frac(len([h for h in p.h3 if re.match(r"example", h, re.I)]), 0, 3)),
        C("mistakes", 10, "3+ common mistakes with the check that catches them", lambda p, t: None if p.fm.get("mix") else frac(len(re.findall(r"common mistake|classic slip|mistake:", p.body, re.I)), 0, 3)),
        C("curriculum", 8, "Curriculum codes: MYP, GCSE, Common Core", lambda p, t: len(as_list(p.fm.get("curriculum"))) >= 3),
        C("related", 8, "4+ related links (unit, explainer, next skill)", lambda p, t: len([r for r in as_list(p.fm.get("related")) if isinstance(r, dict) and t.resolves(str(r.get("url", "")))]) >= 4),
        C("pins-img", 6, "Pinterest pins static/img/pins/<skill>-1.png and -2.png", lambda p, t: all(t.static("/img/pins/%s-%d.png" % (p.fm.get("skill"), i)) for i in (1, 2))),
        C("pins", 8, "Maths pins (3+) for the worked examples", lambda p, t: 1.0 if t.pins.get(p.key, 0) >= 3 else (0.5 if t.pins.get(p.key) else 0.0)),
        C("test", 8, "Own test file tests/worksheets-<skill>.test.js", lambda p, t: any(
            re.search(r"['\"/]%s(?:\.js)?['\"]" % re.escape(str(p.fm.get("skill"))), src) for src in t.ws_tests)),
        C("promise", 3, "One-line promise", lambda p, t: bool(p.fm.get("promise"))),
    ] + COMMON_END,
    "blog": [
        C("seo", 8, "seo_title (≤ 75) and seo_description (110–200 characters)", lambda p, t: seo_ok(p)),
        C("words", 12, "Depth: 1,200+ words", lambda p, t: frac(p.words, 300, 1200)),
        C("structure", 10, "4+ ## sections", lambda p, t: frac(len(p.h2), 1, 4)),
        C("visual", 15, "A visual: interactive shortcode, diagram or figure", lambda p, t: bool(p.shortcodes() & VISUAL_SHORTCODES) or "<svg" in p.body or "<img" in p.body or bool(re.search(r"!\[[^\]]*\]\(", p.body))),
        C("faq", 12, "## Frequently Asked Questions with 3+ ### questions", lambda p, t: p.has_h2(r"faq|frequently") and frac(len(re.findall(r"^###[^\n]*\?", p.section_text(r"faq|frequently"), re.M)), 0, 3) or 0.0),
        C("practice", 15, "5+ links to tasks, labs, explainers or generators", lambda p, t: frac(len({u for u in internal_links(p) if u.startswith(("/resources/", "/labs/", "/worksheets/", "/understand/", "/assessment/"))}), 0, 5)),
        C("author", 2, "author", lambda p, t: bool(p.fm.get("author"))),
        C("reading", 3, "reading_time", lambda p, t: bool(p.fm.get("reading_time"))),
        C("description", 3, "description of 70+ characters", lambda p, t: len(str(p.fm.get("description") or "")) >= 70),
    ] + [C("links", 8, "Internal links all resolve", lambda p, t: not broken_links(p, t))],
}


# ───────────────────────────── scoring ─────────────────────────────
def score_page(p, t):
    typ = page_type(p)
    earned = total = 0.0
    missing, passed = [], []
    for key, w, label, fn in CHECKS[typ]:
        # a rebuilt game (front matter `play`): its teacher guide is content/games/<play>.md, checked by tools/check_game_pages.py
        if p.fm.get("play") and key in ("how", "lesson", "covers", "myp", "next", "myths", "kitlite", "words"):
            continue
        v = fn(p, t)
        if v is None:
            continue
        v = max(0.0, min(1.0, float(v)))
        total += w
        earned += w * v
        if v < 1.0:
            lab = label
            if key == "links":
                lab = "Fix broken internal links: %s" % ", ".join(broken_links(p, t)[:3])
            missing.append((-w * (1 - v), key, lab))
        else:
            passed.append(label)
    missing.sort()
    score = int(round(100 * earned / total)) if total else 0
    return {
        "page": p.key,
        "url": p.url,
        "title": str(p.fm.get("title") or p.key),
        "type": typ,
        "score": score,
        "band": next(name for lo, name in BANDS if score >= lo),
        "missing": [m[2] for m in missing],
        "missing_keys": [m[1] for m in missing],
        "passed": passed,
        "flagship": bool(p.fm.get("summary_card") and p.fm.get("pack_docx")),
    }


def score_all(root=ROOT):
    t = Tree(root)
    rows = [score_page(p, t) for p in t.all if t.live(p)]
    rows.sort(key=lambda r: (r["score"], r["page"]))
    return rows


def labels_by_check():
    """{"task.pack": "Word pack (...)", ...}: the long label of every check, for /review/."""
    return {"%s.%s" % (typ, key): label for typ in TYPES for key, _, label, _ in CHECKS[typ]}


def data_text(rows):
    """data/page_scores.yaml: one line per page, sorted by path, so merges touch only the pages they changed.
    `missing` holds check keys, biggest gap first; `labels` turns type.key into words. /review/ builds every
    count from the page lines (no summary block to go stale or conflict)."""
    out = [
        "# GENERATED by tools/page_score.py --write: do not edit. Read by /review/ (Flagship gap section).",
        "# One line per live page: score 0-100 against its type's checklist (docs/flagship-standard.md) and its",
        "# %d biggest missing checks. content_lint (page-scores-stale) fails when this is not current:" % TOP_MISSING,
        "# after changing pages run  python3 tools/page_score.py --write  (on a merge conflict, just rerun it).",
        "labels:",
    ]
    for k, v in sorted(labels_by_check().items()):
        out.append("  %s: %s" % (k, json.dumps(v, ensure_ascii=False)))
    out.append("pages:")
    for r in sorted(rows, key=lambda r: r["page"]):
        out.append("- {page: %s, type: %s, score: %d, missing: [%s]}" % (
            json.dumps(r["page"]), r["type"], r["score"], ", ".join(r["missing_keys"][:TOP_MISSING])))
    return "\n".join(out) + "\n"


def check_current(root=ROOT):
    """(ok, message) for content_lint and --check."""
    path = os.path.join(root, DATA_FILE)
    want = data_text(score_all(root))
    if not os.path.exists(path):
        return False, "%s is missing: run python3 tools/page_score.py --write" % DATA_FILE
    with open(path, encoding="utf-8") as fh:
        have = fh.read()
    if have == want:
        return True, "%s is current" % DATA_FILE
    old = {l for l in have.split("\n") if l.startswith("- ")}
    new = {l for l in want.split("\n") if l.startswith("- ")}
    changed = sorted({re.search(r'page: "([^"]+)"', l).group(1) for l in old ^ new if re.search(r'page: "([^"]+)"', l)})
    return False, "%s is out of date (%d page(s): %s%s): run python3 tools/page_score.py --write" % (
        DATA_FILE, len(changed), ", ".join(changed[:4]), "..." if len(changed) > 4 else "")


def summary(rows):
    lines = ["", "%-10s %5s %5s  %s" % ("type", "pages", "mean", "  ".join("%-9s" % b for _, b in BANDS))]
    for typ in TYPES:
        rs = [r for r in rows if r["type"] == typ]
        if not rs:
            continue
        counts = [sum(1 for r in rs if r["band"] == b) for _, b in BANDS]
        lines.append("%-10s %5d %5.0f  %s" % (typ, len(rs), sum(r["score"] for r in rs) / len(rs), "  ".join("%-9d" % c for c in counts)))
    counts = [sum(1 for r in rows if r["band"] == b) for _, b in BANDS]
    lines.append("%-10s %5d %5.0f  %s" % ("all", len(rows), sum(r["score"] for r in rows) / max(1, len(rows)), "  ".join("%-9d" % c for c in counts)))
    lines.append("bands: " + ", ".join("%s >= %d" % (b, lo) for lo, b in BANDS))
    return "\n".join(lines)


def main(argv=None):
    ap = argparse.ArgumentParser(description="Score live pages against the flagship standard (docs/flagship-standard.md)")
    ap.add_argument("--root", default=ROOT)
    ap.add_argument("--type", choices=TYPES, help="only this page type")
    ap.add_argument("--below", type=int, help="only pages scoring below N")
    ap.add_argument("--page", help="one page (resources/slug) with every check")
    ap.add_argument("--json", nargs="?", const="-", metavar="FILE", help="JSON to FILE (default stdout)")
    ap.add_argument("--csv", metavar="FILE", help="CSV to FILE (e.g. /tmp/page_scores.csv)")
    ap.add_argument("--write", action="store_true", help="rewrite %s" % DATA_FILE)
    ap.add_argument("--check", action="store_true", help="exit 1 if %s is not current" % DATA_FILE)
    ap.add_argument("-n", type=int, default=0, help="table rows to show (0 = all)")
    args = ap.parse_args(argv)
    root = os.path.abspath(args.root)

    if args.check:
        ok, msg = check_current(root)
        print("page_score: " + msg)
        return 0 if ok else 1
    rows = score_all(root)
    if args.write:
        with open(os.path.join(root, DATA_FILE), "w", encoding="utf-8") as fh:
            fh.write(data_text(rows))
        print("page_score: wrote %s (%d pages)" % (DATA_FILE, len(rows)))
        return 0
    if args.page:
        key = args.page.strip("/")
        key = key[len("content/"):] if key.startswith("content/") else key
        key = key[:-3] if key.endswith(".md") else key
        hit = [r for r in rows if r["page"] == key]
        if not hit:
            print("page_score: %s is not a live scored page" % key)
            return 1
        r = hit[0]
        print("%s  [%s]  %d/100 (%s)" % (r["page"], r["type"], r["score"], r["band"]))
        for m in r["missing"]:
            print("  ✗ " + m)
        for m in r["passed"]:
            print("  ✓ " + m)
        return 0
    if args.type:
        rows = [r for r in rows if r["type"] == args.type]
    if args.below is not None:
        rows = [r for r in rows if r["score"] < args.below]
    if args.csv:
        with open(args.csv, "w", encoding="utf-8", newline="") as fh:
            w = csv.writer(fh)
            w.writerow(["page", "type", "score", "band", "flagship", "missing"])
            for r in rows:
                w.writerow([r["page"], r["type"], r["score"], r["band"], r["flagship"], "; ".join(r["missing"])])
    if args.json:
        out = json.dumps([{k: v for k, v in r.items() if k not in ("passed", "missing_keys")} for r in rows], indent=1, ensure_ascii=False)
        if args.json == "-":
            print(out)
            return 0
        with open(args.json, "w", encoding="utf-8") as fh:
            fh.write(out + "\n")
    shown = rows[: args.n] if args.n else rows
    print("%5s  %-9s %-60s %s" % ("score", "type", "page", "biggest gaps"))
    for r in shown:
        print("%5d  %-9s %-60s %s" % (r["score"], r["type"], r["page"][:60], "; ".join(r["missing"][:3])[:110]))
    print(summary(rows))
    return 0


if __name__ == "__main__":
    sys.exit(main())
