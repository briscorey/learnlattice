#!/usr/bin/env python3
"""Generate the teacher-ready Word packs (static/downloads/packs/<slug>.docx).

Each pack is built from the page's own Markdown and front matter, so the Word file
can never disagree with the page:

  cover      LearnLattice band, title, criteria, grades, duration, hook
  Part 1     Student sheet: the task sections of the page (data, questions, tables),
             answer boxes after each part (graph-paper boxes where students draw),
             "Check your progress" (self_check) or, for a page with a rubric, the general level
             descriptions of its criteria (data/criteria.yaml). The task-specific rubric holds answers,
             so it is printed in Part 2 only. An assessment has writing space after every question and
             leaves the page's hook to the teacher notes, because some hooks give the finding away.
  Part 2     Teacher notes: answers (every answer block is lifted out of the student
             text), mark scheme, task-specific clarification, running the lesson
             (hook, pacing guide, teacher moves, checkpoints, what to listen for),
             teaching notes, key ideas, misconceptions, differentiation, safety

Maths (\\( \\) and $$ $$) becomes real Word equations (pandoc OMML). The source hash
(page content without the web-only keys pack_docx/summary_card, plus this generator's
own source) is stored in the docx core properties; tools/check_packs.py compares it.

Usage:
  python3 tools/gen_packs.py                 # every page that has pack_docx
  python3 tools/gen_packs.py SLUG [SLUG...]  # these pages (adds pack_docx if missing)
  python3 tools/gen_packs.py --no-front-matter SLUG   # do not touch the page
  --eal / --no-eal: only the EAL versions / only the normal packs. By default every page that also has eal_unit
  (with a word list in data/eal/terms/) gets an EAL version too: <slug>-eal.docx (tools/gen_eal_packs.py).
Needs: python-docx, pandoc, matplotlib (pip install python-docx matplotlib; apt install pandoc).
"""
import argparse
import copy
import hashlib
import html
import io
import os
import re
import subprocess
import sys
import tempfile
import zipfile

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
PACK_DIR = os.path.join(ROOT, "static", "downloads", "packs")
PACK_URL = "/downloads/packs/{slug}.docx"
HASH_PREFIX = "learnlattice-pack source="
# Front-matter keys that only affect the web page, never the Word file. The owner review keys are here so that
# approving a page (tools/review_status.py --approve) does not make its Word pack stale.
# eal_unit / eal_units only add the web Language support panel; the EAL Word pack (tools/gen_eal_packs.py) hashes them itself.
WEB_ONLY_KEYS = ("pack_docx", "summary_card", "owner_review", "reviewed", "review_notes", "eal_unit", "eal_units")

# --------------------------------------------------------------------------- source

_FM = re.compile(r"\A---\n(.*?)\n---\n?(.*)\Z", re.S)


def read_page(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    m = _FM.match(text)
    if not m:
        raise ValueError("%s: no front matter" % path)
    return yaml.safe_load(m.group(1)) or {}, m.group(2), text


def page_path(slug, root=ROOT):
    return os.path.join(root, "content", "resources", slug + ".md")


def source_hash(path):
    """Hash of everything the Word file is built from."""
    fm, body, _ = read_page(path)
    fm = {k: v for k, v in fm.items() if k not in WEB_ONLY_KEYS}
    h = hashlib.sha256()
    h.update(yaml.safe_dump(fm, sort_keys=True, allow_unicode=True, default_flow_style=False).encode())
    h.update(b"\0")
    h.update(body.encode())
    h.update(b"\0")
    for part in (os.path.abspath(__file__), os.path.join(ROOT, "data", "criteria.yaml")):
        with open(part, "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:16]


def set_front_matter_key(path, key, value):
    """Set one top-level scalar key, re-reading the file right before writing
    (another agent may edit other keys in the same file)."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    m = _FM.match(text)
    fm_text = m.group(1)
    line = "%s: %s" % (key, value)
    pat = re.compile(r"^%s:.*$" % re.escape(key), re.M)
    if pat.search(fm_text):
        new_fm = pat.sub(line, fm_text, count=1)
    else:
        new_fm = fm_text.rstrip("\n") + "\n" + line
    if new_fm == fm_text:
        return False
    new_text = text.replace("---\n" + fm_text + "\n---", "---\n" + new_fm + "\n---", 1)
    yaml.safe_load(new_fm)  # never write front matter that does not parse
    with open(path, "w", encoding="utf-8") as f:
        f.write(new_text)
    return True


# --------------------------------------------------------------------------- Markdown blocks

_HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
_OL = re.compile(r"^(\d+)[.)]\s+(.*)$")
_UL = re.compile(r"^[-*+]\s+(.*)$")


def _indent(line):
    return len(line) - len(line.lstrip(" "))


def _split_row(line):
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|") and not s.endswith("\\|"):
        s = s[:-1]
    cells = re.split(r"(?<!\\)\|", s)
    return [c.strip().replace("\\|", "|") for c in cells]


def parse_blocks(text):
    """Parse the Markdown subset used on LearnLattice pages into a block list:
    ('h', level, text) ('p', text) ('ol', items) ('ul', items) ('table', head, rows)
    ('math', latex) ('quote', blocks) ('html', raw) ('hr',).
    A list item is {'n': number, 'text': str, 'children': blocks}."""
    lines = text.split("\n")
    out = []
    i = 0
    n = len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue
        # raw HTML block: balance <div> ... </div>
        if s.startswith("<"):
            depth = 0
            buf = []
            while i < n:
                buf.append(lines[i])
                depth += len(re.findall(r"<div\b", lines[i])) - len(re.findall(r"</div>", lines[i]))
                i += 1
                if depth <= 0 and (i >= n or not lines[i].strip()):
                    break
            out.append(("html", "\n".join(buf)))
            continue
        m = _HEADING.match(s)
        if m and _indent(line) < 4:
            out.append(("h", len(m.group(1)), m.group(2)))
            i += 1
            continue
        if re.match(r"^(-{3,}|\*{3,}|_{3,})$", s):
            out.append(("hr",))
            i += 1
            continue
        if s.startswith("$$"):
            buf = [s]
            if not (s.endswith("$$") and len(s) > 4):
                i += 1
                while i < n and "$$" not in lines[i]:
                    buf.append(lines[i].strip())
                    i += 1
                if i < n:
                    buf.append(lines[i].strip())
            i += 1
            latex = " ".join(buf).strip()[2:-2].strip()
            out.append(("math", latex))
            continue
        if s.startswith("|"):
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append(_split_row(lines[i]))
                i += 1
            head = rows[0]
            body = [r for r in rows[1:] if not all(re.match(r"^:?-{2,}:?$", c or "-") for c in r)]
            out.append(("table", head, body))
            continue
        if s.startswith(">"):
            buf = []
            while i < n and lines[i].strip().startswith(">"):
                buf.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            out.append(("quote", parse_blocks("\n".join(buf))))
            continue
        if (_OL.match(s) or _UL.match(s)) and _indent(line) < 4:
            kind = "ol" if _OL.match(s) else "ul"
            base = _indent(line)
            items = []
            while i < n:
                line = lines[i]
                s = line.strip()
                mo, mu = _OL.match(s), _UL.match(s)
                if s and _indent(line) == base and ((kind == "ol" and mo) or (kind == "ul" and mu)):
                    item = {"n": int(mo.group(1)) if mo else None, "text": (mo or mu).group(mo and 2 or 1), "children": []}
                    items.append(item)
                    i += 1
                    sub = []
                    while i < n:
                        nxt = lines[i]
                        if not nxt.strip():
                            # blank line: continue only if the next non-blank line is indented
                            j = i
                            while j < n and not lines[j].strip():
                                j += 1
                            if j < n and _indent(lines[j]) > base:
                                sub.extend(lines[i:j])
                                i = j
                                continue
                            break
                        if _indent(nxt) > base:
                            sub.append(nxt)
                            i += 1
                            continue
                        if _OL.match(nxt.strip()) or _UL.match(nxt.strip()) or _HEADING.match(nxt.strip()) \
                                or nxt.strip().startswith(("|", ">", "$$", "<")):
                            break
                        # lazy continuation of the item's text
                        item["text"] += " " + nxt.strip()
                        i += 1
                    if sub:
                        dedent = min(_indent(x) for x in sub if x.strip())
                        sub_text = "\n".join(x[dedent:] for x in sub)
                        children = parse_blocks(sub_text)
                        # a leading plain paragraph directly under the item joins the item text
                        item["children"] = children
                    continue
                # blank lines between items of the same list
                if not s:
                    j = i
                    while j < n and not lines[j].strip():
                        j += 1
                    if j < n and _indent(lines[j]) == base and (
                            (kind == "ol" and _OL.match(lines[j].strip())) or (kind == "ul" and _UL.match(lines[j].strip()))):
                        i = j
                        continue
                break
            out.append((kind, items))
            continue
        # paragraph
        buf = []
        while i < n:
            t = lines[i].strip()
            if not t or t.startswith(("|", ">", "$$", "<")) or _HEADING.match(t) \
                    or ((_OL.match(t) or _UL.match(t)) and buf):
                if buf and t.startswith("$$"):
                    pass
                break
            buf.append(t)
            i += 1
        if not buf:  # defensive: never loop forever
            buf.append(lines[i].strip())
            i += 1
        out.append(("p", " ".join(buf)))
    return out


def split_sections(blocks, level):
    """[(title or None, blocks)] split at headings of `level`."""
    secs = [[None, []]]
    for b in blocks:
        if b[0] == "h" and b[1] == level:
            secs.append([b[2], []])
        else:
            secs[-1][1].append(b)
    return [(t, bl) for t, bl in secs if t is not None or bl]


# --------------------------------------------------------------------------- inline Markdown

_INLINE_MD = re.compile(r"""
  (?P<m1>\\\\\((?P<m1b>.+?)\\\\\))
| (?P<bold>\*\*(?P<boldb>.+?)\*\*)
| (?P<ital>(?<![\w*\\])\*(?P<italb>[^*\s](?:[^*]*?[^*\s])?)\*(?![\w*]))
| (?P<ital2>(?<![\w\\])_(?P<ital2b>[^_\s](?:[^_]*?[^_\s])?)_(?!\w))
| (?P<link>\[(?P<linkt>[^\]]+)\]\((?P<linku>[^)\s]*)\))
| (?P<code>`(?P<codeb>[^`]+)`)
| (?P<esc>\\(?P<escc>[\\$*_\[\]()#|{}<>`!.+-]))
""", re.X)

_INLINE_HTML = re.compile(r"""
  (?P<m2>\\\((?P<m2b>.+?)\\\))
| (?P<bold>\*\*(?P<boldb>.+?)\*\*)
| (?P<ital>(?<![\w*\\])\*(?P<italb>[^*\s](?:[^*]*?[^*\s])?)\*(?![\w*]))
""", re.X)


def inline_tokens(text, bold=False, italic=False, html_mode=False):
    """Split inline Markdown into [('text'|'math', str, bold, italic)]."""
    rx = _INLINE_HTML if html_mode else _INLINE_MD
    out = []
    pos = 0
    for m in rx.finditer(text):
        if m.start() > pos:
            out.append(("text", text[pos:m.start()], bold, italic))
        g = m.lastgroup
        kind = [k for k in ("m1", "m2", "bold", "ital", "ital2", "link", "code", "esc") if m.groupdict().get(k)]
        k = kind[0]
        if k in ("m1", "m2"):
            out.append(("math", m.group(k + "b").strip(), bold, italic))
        elif k == "bold":
            out.extend(inline_tokens(m.group("boldb"), True, italic, html_mode))
        elif k in ("ital", "ital2"):
            out.extend(inline_tokens(m.group(k + "b"), bold, True, html_mode))
        elif k == "link":
            out.extend(inline_tokens(m.group("linkt"), bold, italic, html_mode))
        elif k == "code":
            out.append(("text", m.group("codeb"), bold, italic))
        elif k == "esc":
            out.append(("text", m.group("escc"), bold, italic))
        del g
        pos = m.end()
    if pos < len(text):
        out.append(("text", text[pos:], bold, italic))
    # tidy: drop empty text, merge neighbours with the same style
    merged = []
    for t in out:
        if t[0] == "text" and not t[1]:
            continue
        if merged and t[0] == "text" and merged[-1][0] == "text" and merged[-1][2:] == t[2:]:
            merged[-1] = ("text", merged[-1][1] + t[1]) + t[2:]
        else:
            merged.append(t)
    return merged


def plain(text, html_mode=False):
    """Inline Markdown to plain text (maths kept as its LaTeX source)."""
    return "".join(t[1] for t in inline_tokens(text, html_mode=html_mode))


def html_to_md(fragment):
    """A small HTML fragment (from a teacher-moves block) to inline Markdown."""
    s = re.sub(r"<\s*(strong|b)\s*>(.*?)<\s*/\s*\1\s*>", r"**\2**", fragment, flags=re.S)
    s = re.sub(r"<\s*(em|i)\s*>(.*?)<\s*/\s*\1\s*>", r"*\2*", s, flags=re.S)
    s = re.sub(r"<br\s*/?>", " ", s)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def parse_teacher_moves(raw):
    """The in-page teacher-moves widget: pacing phases and callouts."""
    phases = []
    for m in re.finditer(r'<div class="tm-phase">\s*<span class="tm-phase-time">(.*?)</span>.*?'
                         r'<div class="tm-phase-title">(.*?)</div>\s*(.*?)</div>\s*</div>', raw, re.S):
        phases.append((html_to_md(m.group(1)), html_to_md(m.group(2)),
                       [html_to_md(p) for p in re.findall(r"<p>(.*?)</p>", m.group(3), re.S)]))
    callouts = []
    for m in re.finditer(r'<div class="tm-callout[^"]*">\s*<strong>(.*?)</strong>(.*?)</div>', raw, re.S):
        callouts.append((html_to_md(m.group(1)), [html_to_md(p) for p in re.findall(r"<p>(.*?)</p>", m.group(2), re.S)]))
    return phases, callouts


# --------------------------------------------------------------------------- classification

STUDENT_H2 = re.compile(r"student task sheet|investigation tasks|^the investigation$|extension|^tasks?$|student sheet", re.I)
TEACHER_H2 = [
    (re.compile(r"^the hook$", re.I), "run"),
    (re.compile(r"teacher moves|pacing", re.I), "run"),
    (re.compile(r"formative", re.I), "run"),
    (re.compile(r"teaching notes|teacher notes", re.I), "notes"),
    (re.compile(r"annotated sample responses|sample responses", re.I), "notes"),
    (re.compile(r"differentiation", re.I), "notes"),
    (re.compile(r"marking guide|mark scheme|markscheme", re.I), "marks"),
    (re.compile(r"task-specific rubric|rubric", re.I), "rubric"),
    (re.compile(r"assessment alignment", re.I), "align"),
    (re.compile(r"core concepts|the explanation|key ideas|background", re.I), "ideas"),
    (re.compile(r"misconceptions", re.I), "myths"),
    (re.compile(r"^why this", re.I), None),  # web-only framing, left out of the pack
]
TEACHER_H3 = re.compile(r"what you should find|teacher notes|answers|mark scheme", re.I)

# Paragraphs in a task section that talk *about* students (teacher voice).
TEACHER_VOICE = re.compile(
    r"\b(students|pupils) (who|show|meet|will|should|often|tend|want|need|WANT)\b"
    r"|^This (part|extension|task|lesson) (replaces|suits|works|is)\b"
    r"|\bIt suits\b|evidence of learning|^Use it (as|after)\b|^Groups that finish early", re.I)
ANSWER_PARA = re.compile(r"^\*?\s*[\[(]\s*(answers?|answer key|model answer)\s*:\s*(.*?)\s*[\])]\s*\*?\s*\.?$", re.I | re.S)
TRAILING_ANSWER = re.compile(r"\?\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$")
QUESTION_VERBS = set("""find calculate explain describe estimate write draw build predict try use design create evaluate
organise organize complete identify rewrite name compare annotate choose show act plot justify decide give
work state sketch verify prove list suggest discuss reply""".split())
# a question that asks students to draw (gets a graph-paper box)
GRAPH_WORDS = re.compile(r"^\W*(draw|plot|sketch)\b|\b(draw|plot|sketch)\b|\b(create|make|redraw)\b[^.]*\b(graphs?|charts?|representations?)\b", re.I)
LONG_ANSWER = re.compile(r"\b(paragraph|reply|summary|explain|design|evaluate|justify)\b", re.I)

# Tasks that are marked: every question gets its own writing space, and the hook moves to the teacher notes.
ASSESSED_TYPES = ("Summative Task", "Criterion B Pack", "Exam Practice")
MARKS_IN_TEXT = re.compile(r"\[\s*(\d+)\s*(?:marks?)?\s*\]|\((\d+) marks?\)")
MARK_SCHEME_Q = re.compile(r"\*\*Q ?(\d+)[a-h]?\*\*\s*(?:\((\d+) marks?\)|\*\*\[(\d+)\]\*\*|\[(\d+)\])")
BIG_ANSWER = re.compile(r"\b(discuss|evaluate|recommend)\b|\b(two|three) (improvements|strengths|weaknesses|reasons|changes|effects)\b", re.I)
WORD_COUNT = re.compile(r"(\d{2,3})(?:\s*(?:to|–|-)\s*(\d{2,3}))?[\s-]+words?\b", re.I)
ON_THE_GRAPH = re.compile(r"best fit|on (your|the same|the) (graph|axes|chart|scatter)|through (the|each|your)", re.I)
TIMELINE = re.compile(r"^((?:(?:Lessons?|Day|Week)\s*\d+(?:\s*[–-]\s*\d+)?\s*[,:(]?\s*)?(?:\d+\s*[–-]\s*\d+|\d+)\s*(?:min(?:utes)?)?(?:\s*\([^)]*\))?\)?)\s*:\s*(.*)$", re.I)

# Per-page hints, kept tiny. Every marker must still match the page (checked), so a
# hint can never silently stop working when the page changes.
PAGE_HINTS = {
    "grade-8-reaction-rates-temperature": {
        # these sentences give away the result the students are meant to find
        "teacher_from": ["**The curve is the discovery.**", "**The crushed tablet reacts fastest.**"],
    },
}


def is_question(text):
    t = plain(text).strip()
    t = re.sub(r"^\(?[a-h]\)\s+", "", t)                # sub-part labels: a) b)
    if "?" in re.sub(r'"[^"]*"|“[^”]*”', "", t):           # a quoted survey question is data, not a task
        return True
        return True
    t = re.sub(r"^(Item|Round|Method|Step)\s*\d*\s*:?\s*", "", t)
    t = re.sub(r"^[^:]{1,40}:\s+", "", t) if re.match(r"^[A-Z][^:]{0,40}:\s", t) else t
    w = re.match(r"[A-Za-z]+", t)
    return bool(w and w.group(0).lower() in QUESTION_VERBS)


# --------------------------------------------------------------------------- pack model

class Section:
    def __init__(self, title, blocks, label=None):
        self.title = title
        self.blocks = blocks
        self.label = label or title


class PackModel:
    """What goes where. Pure Python (no docx), so it can be tested without pandoc."""

    def __init__(self, slug, fm, body):
        self.slug, self.fm, self.body = slug, fm, body
        self.hints = PAGE_HINTS.get(slug, {})
        self.used_hints = set()
        self.student = []          # [Section] with box info: section.box = (questions, graph)
        self.answers = []          # [(label, [blocks])]
        self.moved_notes = []      # [(label, [blocks])]
        self.teacher = {k: [] for k in ("run", "notes", "marks", "rubric", "align", "ideas", "myths")}
        self.pacing = []
        self.callouts = []
        self.safety = []
        self.unknown = []
        self._build()

    # -- helpers
    def _teacher_split(self, text):
        for marker in self.hints.get("teacher_from", []):
            k = text.find(marker)
            if k >= 0:
                self.used_hints.add(marker)
                return text[:k].strip(), text[k:].strip()
        return text, ""

    def _route_student(self, label, blocks):
        kept, answers, notes = [], [], []
        for b in blocks:
            if b[0] == "html":
                if "teacher-moves" in b[1]:
                    self._take_teacher_moves(b[1])
                else:
                    notes.append(b)
                continue
            if b[0] == "hr":
                continue
            if b[0] == "p":
                m = ANSWER_PARA.match(b[1])
                if m:
                    answers.append(("p", m.group(2).strip()))
                    continue
                if TEACHER_VOICE.search(plain(b[1])):
                    notes.append(b)
                    continue
                keep, teach = self._teacher_split(b[1])
                if teach:
                    answers.append(("p", teach))
                    if not keep:
                        continue
                    b = ("p", keep)
                kept.append(b)
                continue
            if b[0] in ("ol", "ul"):
                items = []
                for it in b[1]:
                    it = dict(it)
                    m = TRAILING_ANSWER.search(it["text"])
                    if m and m.start() > 0:
                        answers.append(("p", "Question %s: %s" % (it["n"] or "", m.group(1).strip())))
                        it["text"] = it["text"][:m.start() + 1].rstrip()
                    items.append(it)
                kept.append((b[0], items))
                continue
            kept.append(b)
        if answers:
            self.answers.append((label, answers))
        if notes:
            self.moved_notes.append((label, notes))
        return kept

    def _box_for(self, blocks):
        q, graph = 0, False

        def visit(bl):
            nonlocal q, graph
            for b in bl:
                if b[0] == "p":
                    if is_question(b[1]):
                        q += 1 + (0.6 if LONG_ANSWER.search(plain(b[1])) else 0)
                        graph = graph or bool(GRAPH_WORDS.search(plain(b[1])))
                    elif re.match(r"^\*\*(Item|Q)\s*\d", b[1]):
                        q += 1
                elif b[0] in ("ol", "ul"):
                    for it in b[1]:
                        if is_question(it["text"]):
                            q += 1 + (0.6 if LONG_ANSWER.search(plain(it["text"])) else 0)
                            graph = graph or bool(GRAPH_WORDS.search(plain(it["text"])))
                        visit(it["children"])
                elif b[0] == "quote":
                    pass
        visit(blocks)
        return q, graph

    # -- build
    def _build(self):
        blocks = parse_blocks(self.body)
        for title, bl in split_sections(blocks, 2):
            if title is None:
                if any(b[0] != "hr" for b in bl):
                    self.teacher["notes"].append(Section("Introduction", bl))
                continue
            if STUDENT_H2.search(title):
                self._add_student_section(title, bl)
                continue
            for rx, bucket in TEACHER_H2:
                if rx.search(title):
                    if bucket:
                        self._add_teacher(bucket, title, bl)
                    break
            else:
                self.unknown.append(title)
                self._add_teacher("notes", title, bl)
        order = [s.label for s in self.student]

        def rank(item):
            label = item[0]
            for i, lab in enumerate(order):
                if lab and (lab == label or lab.startswith(label + ":") or lab.split(":")[0] == label.split(":")[0]):
                    return i
            return -1 if label == "Answers to the tasks" else len(order)
        self.answers.sort(key=rank)
        missing = set(self.hints.get("teacher_from", [])) - self.used_hints
        if missing:
            raise ValueError("%s: PAGE_HINTS marker(s) no longer on the page: %s" % (self.slug, sorted(missing)))

    def _take_teacher_moves(self, raw):
        phases, callouts = parse_teacher_moves(raw)
        self.pacing.extend(phases)
        for name, paras in callouts:
            if name.lower().startswith("answer"):
                self.answers.append(("Answers to the tasks", [("p", p) for p in paras]))
            else:
                self.callouts.append((name, paras))

    def _add_teacher(self, bucket, title, bl):
        rest = []
        for b in bl:
            if b[0] == "html" and "teacher-moves" in b[1]:
                self._take_teacher_moves(b[1])
                continue
            if b[0] == "quote" and b[1] and b[1][0][0] == "p" and b[1][0][1].startswith("**The bigger idea"):
                continue
            if b[0] == "hr":
                continue
            if bucket == "notes" and b[0] == "p" and re.match(r"^\*\*On [^*]*answers?\)?:?\*\*", b[1], re.I):
                label = re.match(r"^\*\*On ([^*(]*)", b[1]).group(1).strip(" :")
                self.answers.append((label, [("p", re.sub(r"^\*\*[^*]*\*\*\s*", "", b[1]))]))
                continue
            rest.append(b)
        if rest:
            self.teacher[bucket].append(Section(title, rest))

    def _add_student_section(self, title, bl):
        subs = split_sections(bl, 3)
        for sub_title, sb in subs:
            label = sub_title or title
            if sub_title and TEACHER_H3.search(sub_title):
                self.teacher["notes"].append(Section(sub_title, sb))
                continue
            if sub_title and re.match(r"^safety$", sub_title, re.I):
                self.safety = sb
            kept = self._route_student(label, sb)
            sec = Section(sub_title, kept, label)
            sec.parent = title
            sec.first = (sub_title is None) or (sub_title == subs[0][0])
            sec.box = self._box_for(kept)
            self.student.append(sec)

    # -- front matter views
    def criteria(self):
        tags = self.fm.get("tags") or []
        letters = sorted({m.group(1) for t in tags for m in [re.match(r"^Criterion ([A-D])$", str(t))] if m})
        if not letters:
            letters = sorted(set(re.findall(r"Criteri(?:on|a) ([A-D](?:(?:, | and )[A-D])*)", self.fm.get("title", ""))))
        return letters

    def grades(self):
        g = sorted({int(m.group(1)) for y in self.fm.get("year_levels") or [] for m in [re.match(r"Grade (\d+)", str(y))] if m})
        if not g:
            return ""
        return "Grade %d" % g[0] if len(g) == 1 else "Grades %d–%d" % (g[0], g[-1])

    def is_science(self):
        subj = [str(s) for s in self.fm.get("subjects") or []]
        return "Mathematics" not in subj

    def name(self):
        t = self.fm.get("title", self.slug)
        t = re.split(r": MYP Criteri| \(Grades? ", t)[0]
        return t.strip()

    def resource_type(self):
        rt = self.fm.get("resource_types") or [""]
        return str(rt[0])

    def assessed(self):
        """A marked task: summative tasks, Criterion B packs and exam practice."""
        return self.resource_type() in ASSESSED_TYPES

    def rubric_criteria(self):
        """The criteria the page's rubric names, else the page's own criteria."""
        found = set()
        for sec in self.teacher["rubric"]:
            found |= set(re.findall(r"Criterion ([A-D])\b", sec.title + " " + str(sec.blocks)))
        return [c for c in self.criteria() if c in found] or self.criteria() or sorted(found)

    def question_marks(self):
        """{question number: marks} from the mark scheme ("**Q3** (2 marks)"); parts of one question add up."""
        out = {}
        for m in MARK_SCHEME_Q.finditer(self.body):
            n = int(m.group(1))
            out[n] = out.get(n, 0) + int(next(x for x in m.groups()[1:] if x))
        return out

    def space_for(self, it, marks):
        """(kind, size) of the writing space after one question: ("grid", cm), ("lines", n) or ("box", cm).
        Marks come from the question or the mark scheme; without marks, from what the question asks for."""
        texts = []

        def walk(x):
            texts.append(plain(x["text"]))
            for ch in x["children"]:
                if ch[0] in ("ol", "ul"):
                    for y in ch[1]:
                        walk(y)
                elif ch[0] == "p":
                    texts.append(plain(ch[1]))
        walk(it)
        t = " ".join(texts)
        if re.search(r"\b(draw|add) (a |the |your )?(smooth |straight )?(line|curve)s?\b[^.]*\b(best fit|through)", t, re.I) and not re.search(r"\bplot\b|\bgraph of\b|\?", t, re.I):
            return ("none", 0)   # drawn on the graph of the question before
        if GRAPH_WORDS.search(t) and re.search(r"\bgraphs?\b|\bcharts?\b|\bplot\b|\bdiagrams?\b|\bbox plots?\b|\bsketch\b|\bdraw\b", t, re.I) \
                and not (ON_THE_GRAPH.search(t) and not re.search(r"\b(plot|draw|make|sketch) (a|an|two|your|one)\b", t, re.I)):
            return ("grid", 9.0 if re.search(r"\bgraph|\bplot|\bchart", t, re.I) else 6.0)
        words = WORD_COUNT.search(t)
        if words and re.search(r"\b(write|report|letter|reply|paragraph|recommend|article|summary|answer)", t, re.I):
            return ("lines", min(44, max(6, round(int(words.group(2) or words.group(1)) / 10.0))))
        inline = [int(a or b) for a, b in MARKS_IN_TEXT.findall(t)]
        mk = sum(inline) or marks.get(it.get("n"), 0)
        parts = max(1, len(re.findall(r"(?:^|\s)\(?[a-h]\)\s", t)), len([x for x in it["children"] if x[0] in ("ol", "ul") for _ in x[1]]))
        lines = round(1.6 * mk + 0.6) if mk else 8 if BIG_ANSWER.search(t) else 5 if LONG_ANSWER.search(t) else 3
        lines = max(lines, 2 * parts)
        if re.search(r"\bfor (every|each)\b|\bresults table\b|\btable\b.*\b(make|draw)\b|\b(make|draw)\b[^.]*\btable\b", t, re.I):
            lines += 5
        if re.search(r"\bmethod\b", t, re.I) and re.search(r"\b(write|design|describe|plan)\b", t, re.I):
            lines = max(lines, 12)
        lines = max(2, min(20, lines))
        writing = LONG_ANSWER.search(t) or re.search(r"\b(describe|discuss|why|outline|state|suggest|compare|identify|hypothesis|improve)", t, re.I)
        if self.is_science() and not re.search(r"\bcalculate|\bresults table|\btable\b", t, re.I) or (writing and not re.search(r"\b(calculate|work out|find|solve|show your)", t, re.I)):
            return ("lines", lines)
        return ("box", round(0.75 * lines + 0.5, 1))


# --------------------------------------------------------------------------- docx rendering

PALETTE = {  # from static/css/maths-hub.css (light mode)
    "alg": ("7B3FBF", "EFE6FB"), "stat": ("C0186A", "FCE4F0"), "num": ("1F6FB2", "E3EEF8"),
    "geo": ("2E7A4C", "DFF3E6"), "frac": ("B4570C", "FBEBDC"), "sci": ("0F766E", "DDF2EF"),
}
CRIT = {"A": "1F6FB2", "B": "2E7A4C", "C": "B4570C", "D": "C0186A"}
INK, MUTED, LINE, SOFT = "1F2A2E", "5C6366", "C9D3CE", "F6F8F7"
FONT = "Calibri"


_CRITERIA = {}


def criteria_bands(subject, letter):
    """One criterion from data/criteria.yaml (subject: "math" or "science")."""
    if not _CRITERIA:
        import yaml
        with open(os.path.join(ROOT, "data", "criteria.yaml"), encoding="utf-8") as f:
            _CRITERIA.update(yaml.safe_load(f))
    return next(c for c in _CRITERIA[subject] if c["criterion"] == letter)


def accent_for(fm):
    subj = [str(s) for s in fm.get("subjects") or []]
    if "Mathematics" not in subj:
        return PALETTE["sci"]
    topic = str(fm.get("math_topic", "")) + " " + " ".join(map(str, fm.get("tags") or []))
    for key, words in (("alg", "Algebra"), ("stat", "Statistic"), ("num", "Number"), ("geo", "Geometry")):
        if str(fm.get("math_topic", "")).startswith(words):
            return PALETTE[key]
    for key, words in (("alg", "Algebra"), ("stat", "Statistic"), ("num", "Number"), ("geo", "Geometry")):
        if words in topic:
            return PALETTE[key]
    return PALETTE["num"]


class DocxWriter:
    # type sizes and spacing; the EAL variant (tools/gen_eal_packs.py) makes them a little larger
    BODY_PT, LINE_SPACING, TABLE_PT, BOX_SCALE = 11, 1.12, 10, 1.0
    COVER_TAG = ""

    def __init__(self, model):
        from docx import Document
        from docx.enum.section import WD_SECTION
        from docx.oxml import parse_xml
        from docx.oxml.ns import nsdecls, qn
        from docx.shared import Cm, Pt, RGBColor
        self.Cm, self.Pt, self.RGB, self.qn, self.parse_xml, self.nsdecls = Cm, Pt, RGBColor, qn, parse_xml, nsdecls
        self.WD_SECTION = WD_SECTION
        self.m = model
        self.accent, self.tint = accent_for(model.fm)
        self.doc = Document()
        self.math = []  # (placeholder element, latex, display)
        self._setup()

    # ---- setup
    def _setup(self):
        Cm, Pt, RGB = self.Cm, self.Pt, self.RGB
        sec = self.doc.sections[0]
        sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
        for side in ("left_margin", "right_margin"):
            setattr(sec, side, Cm(1.9))
        sec.top_margin, sec.bottom_margin = Cm(1.6), Cm(1.6)
        sec.header_distance = sec.footer_distance = Cm(0.8)
        self.width_cm = 21.0 - 3.8
        st = self.doc.styles
        normal = st["Normal"]
        normal.font.name = FONT
        normal.font.size = Pt(self.BODY_PT)
        normal.font.color.rgb = RGB.from_string(INK)
        rpr = normal.element.get_or_add_rPr()
        rfonts = rpr.find(self.qn("w:rFonts"))
        if rfonts is None:
            rfonts = self.parse_xml('<w:rFonts %s/>' % self.nsdecls("w"))
            rpr.append(rfonts)
        for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            rfonts.set(self.qn(a), FONT)
        normal.paragraph_format.space_after = Pt(5)
        normal.paragraph_format.line_spacing = self.LINE_SPACING
        for name, size, colour, before, after in (("Heading 1", 18, self.accent, 6, 6), ("Heading 2", 14, self.accent, 12, 4),
                                                  ("Heading 3", 12, INK, 9, 3)):
            h = st[name]
            h.font.name = FONT
            h.font.size = Pt(size)
            h.font.bold = True
            h.font.italic = False
            h.font.color.rgb = RGB.from_string(colour)
            hr = h.element.get_or_add_rPr()
            f = hr.find(self.qn("w:rFonts"))
            if f is None:
                f = self.parse_xml('<w:rFonts %s/>' % self.nsdecls("w"))
                hr.append(f)
            for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
                f.set(self.qn(a), FONT)
            for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
                if f.get(self.qn(a)) is not None:
                    del f.attrib[self.qn(a)]
            h.paragraph_format.space_before = Pt(before)
            h.paragraph_format.space_after = Pt(after)
            h.paragraph_format.keep_with_next = True
        for name in ("List Bullet", "List Bullet 2"):
            st[name].font.name = FONT
            st[name].paragraph_format.space_after = Pt(2)
        cp = self.doc.core_properties
        cp.title = self.m.fm.get("title", self.m.slug)
        cp.author = cp.last_modified_by = "LearnLattice"
        cp.subject = "LearnLattice teacher pack"
        cp.language = "en-GB"
        import datetime
        d = self.m.fm.get("date")
        if isinstance(d, datetime.date) and not isinstance(d, datetime.datetime):
            d = datetime.datetime(d.year, d.month, d.day)
        if isinstance(d, datetime.datetime):
            cp.created = cp.modified = d
        # British English proofing language for the whole document
        styles_el = self.doc.styles.element
        rpr_default = styles_el.find(self.qn("w:docDefaults"))
        if rpr_default is not None:
            r = rpr_default.find(".//" + self.qn("w:rPr"))
            if r is not None:
                lang = r.find(self.qn("w:lang"))
                if lang is None:
                    lang = self.parse_xml('<w:lang %s/>' % self.nsdecls("w"))
                    r.append(lang)
                lang.set(self.qn("w:val"), "en-GB")

    # ---- low level
    def _shade(self, cell, fill):
        tcPr = cell._tc.get_or_add_tcPr()
        for old in tcPr.findall(self.qn("w:shd")):
            tcPr.remove(old)
        tcPr.append(self.parse_xml('<w:shd %s w:val="clear" w:color="auto" w:fill="%s"/>' % (self.nsdecls("w"), fill)))

    def _cell_margins(self, table, top=80, bottom=80, left=110, right=110):
        tblPr = table._tbl.tblPr
        tblPr.append(self.parse_xml(
            '<w:tblCellMar %s><w:top w:w="%d" w:type="dxa"/><w:left w:w="%d" w:type="dxa"/>'
            '<w:bottom w:w="%d" w:type="dxa"/><w:right w:w="%d" w:type="dxa"/></w:tblCellMar>'
            % (self.nsdecls("w"), top, left, bottom, right)))

    def _borders(self, table, colour=LINE, size=4, inside=True, val="single"):
        tblPr = table._tbl.tblPr
        for old in tblPr.findall(self.qn("w:tblBorders")):
            tblPr.remove(old)
        edges = ["top", "left", "bottom", "right"] + (["insideH", "insideV"] if inside else [])
        xml = "".join('<w:%s w:val="%s" w:sz="%d" w:space="0" w:color="%s"/>' % (e, val, size, colour) for e in edges)
        if not inside:
            xml += '<w:insideH w:val="nil"/><w:insideV w:val="nil"/>'
        tblPr.append(self.parse_xml('<w:tblBorders %s>%s</w:tblBorders>' % (self.nsdecls("w"), xml)))

    def _widths(self, table, widths_cm):
        table.autofit = False
        tbl = table._tbl
        tblPr = tbl.tblPr
        for old in tblPr.findall(self.qn("w:tblW")) + tblPr.findall(self.qn("w:tblLayout")):
            tblPr.remove(old)
        total = int(sum(widths_cm) * 567)
        tblPr.append(self.parse_xml('<w:tblW %s w:w="%d" w:type="dxa"/>' % (self.nsdecls("w"), total)))
        tblPr.append(self.parse_xml('<w:tblLayout %s w:type="fixed"/>' % self.nsdecls("w")))
        grid = tbl.tblGrid
        for gc, w in zip(grid.findall(self.qn("w:gridCol")), widths_cm):
            gc.set(self.qn("w:w"), str(int(w * 567)))
        for row in table.rows:
            for c, w in zip(row.cells, widths_cm):
                c.width = self.Cm(w)

    def _row_height(self, row, cm, rule="atLeast"):
        trPr = row._tr.get_or_add_trPr()
        trPr.append(self.parse_xml('<w:trHeight %s w:val="%d" w:hRule="%s"/>' % (self.nsdecls("w"), int(cm * 567), rule)))

    def _no_split(self, row):
        trPr = row._tr.get_or_add_trPr()
        trPr.append(self.parse_xml('<w:cantSplit %s/>' % self.nsdecls("w")))

    def _repeat_header(self, row):
        trPr = row._tr.get_or_add_trPr()
        trPr.append(self.parse_xml('<w:tblHeader %s/>' % self.nsdecls("w")))

    def add_inline(self, p, text, size=None, colour=None, bold=False, italic=False, html_mode=False):
        for kind, t, b, i in inline_tokens(text, html_mode=html_mode):
            if kind == "math":
                ph = self.parse_xml('<w:r %s><w:t>[maths]</w:t></w:r>' % self.nsdecls("w"))
                p._p.append(ph)
                self.math.append((ph, t, False))
                continue
            t = t.replace("\\", "")
            r = p.add_run(t)
            r.bold = b or bold or None
            r.italic = i or italic or None
            if size:
                r.font.size = self.Pt(size)
            if colour:
                r.font.color.rgb = self.RGB.from_string(colour)
        return p

    def para(self, text="", style=None, container=None, size=None, colour=None, bold=False, italic=False,
             after=None, before=None, align=None, html_mode=False):
        c = container if container is not None else self.doc
        p = c.add_paragraph(style=style) if style else c.add_paragraph()
        if text:
            self.add_inline(p, text, size=size, colour=colour, bold=bold, italic=italic, html_mode=html_mode)
        if after is not None:
            p.paragraph_format.space_after = self.Pt(after)
        if before is not None:
            p.paragraph_format.space_before = self.Pt(before)
        if align:
            from docx.enum.text import WD_ALIGN_PARAGRAPH
            p.alignment = getattr(WD_ALIGN_PARAGRAPH, align)
        return p

    def heading(self, text, level, container=None):
        c = container if container is not None else self.doc
        p = c.add_paragraph(style="Heading %d" % level)
        self.add_inline(p, text)
        return p

    def display_math(self, latex, container=None):
        c = container if container is not None else self.doc
        p = c.add_paragraph()
        ph = self.parse_xml('<w:r %s><w:t>[maths]</w:t></w:r>' % self.nsdecls("w"))
        p._p.append(ph)
        self.math.append((ph, latex, True))
        return p

    # ---- blocks
    def blocks(self, blocks, container=None, student=False, level_offset=0):
        for b in blocks:
            k = b[0]
            if k == "h":
                self.heading(b[2], min(3, max(2, b[1] + level_offset)), container)
            elif k == "p" and student and b[1].startswith("**Key words:**"):
                self.key_words(b[1])
            elif k == "p":
                self.para(b[1], container=container)
            elif k == "math":
                self.display_math(b[1], container)
            elif k in ("ol", "ul"):
                self.list_block(b, container, depth=0)
            elif k == "table":
                self.table(b[1], b[2], container, student=student)
            elif k == "quote":
                self.quote(b[1], container)
            elif k == "html":
                txt = html_to_md(b[1])
                if txt:
                    self.para(txt, container=container, html_mode=True)

    def key_words(self, text):
        """"**Key words:** osmosis (water moving ...), blot (...)" as a table of words and meanings, two pairs a row."""
        items = re.split(r",\s+(?![^()]*\))", re.sub(r"^\*\*Key words:\*\*\s*", "", text).rstrip("."))
        pairs, plain_words = [], []
        for x in items:
            m = re.match(r"^(.*?)\s*\((.{9,})\)$", x)
            if m:
                pairs.append((m.group(1), m.group(2)))
            else:
                plain_words.append(x)
        if len(pairs) < 3:
            self.para(text)
            return
        rows = [[c for w, d in pairs[i:i + 2] for c in ("**%s**" % w, d)] for i in range(0, len(pairs), 2)]
        half = self.width_cm / 2
        self.table(["Key word", "Meaning", "Key word", "Meaning"], rows, widths=[half * .36, half * .64] * 2)
        if plain_words:
            self.para("**You also need:** %s." % ", ".join(plain_words))

    def list_block(self, b, container, depth):
        Cm = self.Cm
        c = container if container is not None else self.doc
        for idx, it in enumerate(b[1]):
            if b[0] == "ol":
                p = c.add_paragraph()
                pf = p.paragraph_format
                pf.left_indent = Cm(0.75 + 0.6 * depth)
                pf.first_line_indent = Cm(-0.6)
                pf.tab_stops.add_tab_stop(Cm(0.75 + 0.6 * depth))
                pf.space_after = self.Pt(3)
                r = p.add_run("%s.\t" % (it["n"] if it["n"] is not None else idx + 1))
                r.bold = True
                r.font.color.rgb = self.RGB.from_string(self.accent)
                self.add_inline(p, it["text"])
            else:
                p = c.add_paragraph(style="List Bullet" if depth == 0 else "List Bullet 2")
                if depth > 0 or container is not None:
                    p.paragraph_format.left_indent = Cm(0.75 + 0.6 * depth + (0.6 if b[0] == "ul" and depth else 0))
                self.add_inline(p, it["text"])
            for ch in it["children"]:
                if ch[0] in ("ol", "ul"):
                    self.list_block(ch, container, depth + 1)
                elif ch[0] == "p":
                    q = self.para(ch[1], container=container)
                    q.paragraph_format.left_indent = Cm(0.75 + 0.6 * (depth + 1))
                else:
                    self.blocks([ch], container)

    def table(self, head, rows, container=None, student=False, widths=None, header_fill=None):
        c = container if container is not None else self.doc
        ncol = max(len(head), max((len(r) for r in rows), default=0))
        t = c.add_table(rows=1 + len(rows), cols=ncol)
        t.style = self.doc.styles["Table Grid"]
        self._borders(t, LINE, 4)
        self._cell_margins(t, 60, 60, 100, 100)
        if widths is None:
            lens = []
            for j in range(ncol):
                col = [plain(r[j]) if j < len(r) else "" for r in [head] + rows]
                lens.append(min(60, max(4, max(len(x) for x in col))))
            avail = self.width_cm if container is None else self.width_cm - 0.6
            if student and any(not (r[j] if j < len(r) else "").strip() for r in rows for j in range(ncol)):
                lens = [max(l, 10) for l in lens]  # blank cells: give students room to write
            if max(lens) <= 14 and not student:
                avail = min(avail, 3.4 * ncol)   # short cells: a compact table reads better
            tot = sum(lens)
            widths = [max(1.6, avail * l / tot) for l in lens]
            scale = avail / sum(widths)
            widths = [w * scale for w in widths]
        self._widths(t, widths)
        fill = header_fill or self.accent
        for j in range(ncol):
            cell = t.rows[0].cells[j]
            self._shade(cell, fill)
            p = cell.paragraphs[0]
            self.add_inline(p, head[j] if j < len(head) else "", bold=True, colour="FFFFFF", size=self.TABLE_PT)
            p.paragraph_format.space_after = self.Pt(0)
        self._repeat_header(t.rows[0])
        for i, r in enumerate(rows):
            row = t.rows[i + 1]
            self._no_split(row)
            blank = any(not x.strip() for x in r) or len(r) < ncol
            if student and blank:
                self._row_height(row, 0.85)
            for j in range(ncol):
                cell = row.cells[j]
                if i % 2 == 1:
                    self._shade(cell, SOFT)
                p = cell.paragraphs[0]
                self.add_inline(p, r[j] if j < len(r) else "", size=self.TABLE_PT)
                p.paragraph_format.space_after = self.Pt(0)
        self.para("", container=container, after=2).paragraph_format.space_before = self.Pt(0)
        return t

    def quote(self, blocks, container=None):
        c = container if container is not None else self.doc
        t = c.add_table(rows=1, cols=1)
        self._widths(t, [self.width_cm])
        self._borders(t, "FFFFFF", 0, inside=False, val="nil")
        tcPr = t.rows[0].cells[0]._tc.get_or_add_tcPr()
        tcPr.append(self.parse_xml('<w:tcBorders %s><w:left w:val="single" w:sz="24" w:space="0" w:color="%s"/></w:tcBorders>'
                                   % (self.nsdecls("w"), self.accent)))
        self._shade(t.rows[0].cells[0], self.tint)
        self._cell_margins(t, 80, 80, 160, 120)
        cell = t.rows[0].cells[0]
        first = cell.paragraphs[0]
        start = len(cell.paragraphs)
        self.blocks(blocks, container=cell)
        if start == 1 and len(cell.paragraphs) > 1 and not first.text:
            first._p.getparent().remove(first._p)
        for p in cell.paragraphs:
            p.paragraph_format.space_after = self.Pt(2)
        self.para("", container=container, after=0)

    def answer_box(self, height_cm, label="Your working", grid=False):
        if self.doc.paragraphs:  # never strand a box at the top of a page away from its question
            self.doc.paragraphs[-1].paragraph_format.keep_with_next = True
        t = self.doc.add_table(rows=1, cols=1)
        self._widths(t, [self.width_cm])
        self._borders(t, self.accent, 8, inside=False)
        self._row_height(t.rows[0], height_cm, "exact")
        self._no_split(t.rows[0])
        cell = t.rows[0].cells[0]
        self._cell_margins(t, 40, 40, 100, 100)
        p = cell.paragraphs[0]
        r = p.add_run(label)
        r.font.size = self.Pt(8.5)
        r.italic = True
        r.font.color.rgb = self.RGB.from_string(MUTED)
        p.paragraph_format.space_after = self.Pt(0)
        if grid:
            png = grid_png(self.width_cm - 0.4, height_cm - 0.8)
            p2 = cell.add_paragraph()
            p2.paragraph_format.space_after = self.Pt(0)
            p2.add_run().add_picture(io.BytesIO(png), width=self.Cm(self.width_cm - 0.4))
        self.para("", after=4)

    def image(self, png, width_cm, caption=None):
        p = self.doc.add_paragraph()
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(io.BytesIO(png), width=self.Cm(width_cm))
        p.paragraph_format.keep_with_next = bool(caption)
        if caption:
            self.para(caption, size=9, colour=MUTED, italic=True, align="CENTER", after=6)

    def band(self, title, subtitle, fill):
        t = self.doc.add_table(rows=1, cols=1)
        self._widths(t, [self.width_cm])
        self._borders(t, fill, 4, inside=False)
        self._shade(t.rows[0].cells[0], fill)
        self._cell_margins(t, 100, 100, 200, 200)
        cell = t.rows[0].cells[0]
        p = cell.paragraphs[0]
        r = p.add_run(title)
        r.bold = True
        r.font.size = self.Pt(16)
        r.font.color.rgb = self.RGB.from_string("FFFFFF")
        p.paragraph_format.space_after = self.Pt(0)
        if subtitle:
            q = cell.add_paragraph()
            r = q.add_run(subtitle)
            r.font.size = self.Pt(10)
            r.font.color.rgb = self.RGB.from_string("FFFFFF")
            q.paragraph_format.space_after = self.Pt(0)
        self.para("", after=2)

    def header_footer(self, section, header_text):
        section.header.is_linked_to_previous = False
        section.footer.is_linked_to_previous = False
        hp = section.header.paragraphs[0]
        hp.text = ""
        r = hp.add_run("LearnLattice  |  ")
        r.bold = True
        r.font.size = self.Pt(8.5)
        r.font.color.rgb = self.RGB.from_string(self.accent)
        r = hp.add_run(header_text)
        r.font.size = self.Pt(8.5)
        r.font.color.rgb = self.RGB.from_string(MUTED)
        fp = section.footer.paragraphs[0]
        fp.text = ""
        r = fp.add_run("%s  |  learnlattice.org/resources/%s/  |  Page " % (self.m.name(), self.m.slug))
        r.font.size = self.Pt(8)
        r.font.color.rgb = self.RGB.from_string(MUTED)
        for code in ("PAGE",):
            for xml in ('<w:r %s><w:rPr><w:sz w:val="16"/><w:color w:val="%s"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r>',
                        '<w:r %s><w:rPr><w:sz w:val="16"/><w:color w:val="%s"/></w:rPr><w:instrText xml:space="preserve"> ' + code + ' </w:instrText></w:r>',
                        '<w:r %s><w:rPr><w:sz w:val="16"/><w:color w:val="%s"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r>',
                        '<w:r %s><w:rPr><w:sz w:val="16"/><w:color w:val="%s"/></w:rPr><w:t>1</w:t></w:r>',
                        '<w:r %s><w:rPr><w:sz w:val="16"/><w:color w:val="%s"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>'):
                fp._p.append(self.parse_xml(xml % (self.nsdecls("w"), MUTED)))

    # ---- cover
    def cover(self):
        m, fm = self.m, self.m.fm
        t = self.doc.add_table(rows=1, cols=1)
        self._widths(t, [self.width_cm])
        self._borders(t, self.accent, 4, inside=False)
        self._shade(t.rows[0].cells[0], self.accent)
        self._cell_margins(t, 160, 160, 240, 240)
        cell = t.rows[0].cells[0]
        p = cell.paragraphs[0]
        r = p.add_run("LEARNLATTICE  ·  MYP %s  ·  %s%s" % ("SCIENCES" if m.is_science() else "MATHEMATICS", m.resource_type().upper(),
                                                            self.COVER_TAG))
        r.font.size = self.Pt(9)
        r.bold = True
        r.font.color.rgb = self.RGB.from_string("FFFFFF")
        p.paragraph_format.space_after = self.Pt(4)
        p = cell.add_paragraph()
        r = p.add_run(m.name())
        r.bold = True
        r.font.size = self.Pt(26)
        r.font.color.rgb = self.RGB.from_string("FFFFFF")
        p.paragraph_format.space_after = self.Pt(2)
        p.paragraph_format.line_spacing = 1.0
        if fm.get("statement_of_inquiry"):
            p = cell.add_paragraph()
            self.add_inline(p, str(fm["statement_of_inquiry"]), size=10, colour="FFFFFF", italic=True)
            p.paragraph_format.space_after = self.Pt(0)
        # chips
        chips = [("Criterion %s" % c, CRIT[c]) for c in m.criteria()]
        if m.grades():
            chips.append((m.grades(), INK))
        if fm.get("duration"):
            chips.append((str(fm["duration"]), INK))
        self.para("", after=0).paragraph_format.space_before = self.Pt(2)
        if chips:
            ct = self.doc.add_table(rows=1, cols=len(chips) * 2 - 1)
            self._borders(ct, "FFFFFF", 0, inside=False, val="nil")
            self._cell_margins(ct, 50, 50, 120, 120)
            widths = []
            for i in range(len(chips) * 2 - 1):
                if i % 2:
                    widths.append(0.25)
                else:
                    widths.append(0.5 + 0.21 * len(chips[i // 2][0]))
            self._widths(ct, widths)
            for i, (label, colour) in enumerate(chips):
                cell = ct.rows[0].cells[i * 2]
                self._shade(cell, colour)
                cp = cell.paragraphs[0]
                from docx.enum.text import WD_ALIGN_PARAGRAPH
                cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
                r = cp.add_run(label)
                r.bold = True
                r.font.size = self.Pt(10)
                r.font.color.rgb = self.RGB.from_string("FFFFFF")
                cp.paragraph_format.space_after = self.Pt(0)
        hook = "" if m.assessed() else fm.get("hook") or fm.get("description") or ""
        if hook:
            p = self.para("", before=8, after=4)
            r = p.add_run("The big question: ")
            r.bold = True
            r.font.color.rgb = self.RGB.from_string(self.accent)
            self.add_inline(p, str(hook), italic=True, size=12)
        self.name_line()

    def name_line(self):
        t = self.doc.add_table(rows=1, cols=3)
        self._widths(t, [8.0, 4.6, self.width_cm - 12.6])
        self._borders(t, "FFFFFF", 0, inside=False, val="nil")
        for cell, label in zip(t.rows[0].cells, ("Name", "Class", "Date")):
            tcPr = cell._tc.get_or_add_tcPr()
            tcPr.append(self.parse_xml('<w:tcBorders %s><w:bottom w:val="single" w:sz="6" w:space="0" w:color="%s"/></w:tcBorders>'
                                       % (self.nsdecls("w"), MUTED)))
            p = cell.paragraphs[0]
            r = p.add_run(label + ":")
            r.font.size = self.Pt(10)
            r.font.color.rgb = self.RGB.from_string(MUTED)
            p.paragraph_format.space_before = self.Pt(10)
            p.paragraph_format.space_after = self.Pt(0)
        self.para("", after=4)

    def answer_lines(self, n):
        """n ruled lines to write on."""
        if self.doc.paragraphs:
            self.doc.paragraphs[-1].paragraph_format.keep_with_next = True
        t = self.doc.add_table(rows=n, cols=1)
        self._widths(t, [self.width_cm])
        self._borders(t, "FFFFFF", 0, inside=False, val="nil")
        for row in t.rows:
            self._row_height(row, 0.82, "exact")
            row.cells[0]._tc.get_or_add_tcPr().append(self.parse_xml(
                '<w:tcBorders %s><w:bottom w:val="single" w:sz="4" w:space="0" w:color="9AA6A1"/></w:tcBorders>' % self.nsdecls("w")))
            pf = row.cells[0].paragraphs[0].paragraph_format
            pf.space_after = self.Pt(0)
        for row in t.rows[:min(3, n - 1)]:
            row.cells[0].paragraphs[0].paragraph_format.keep_with_next = True
        self.para("", after=4)

    def trim_last_line(self):
        """Make an empty last line tiny, so that it cannot spill over and make a blank page."""
        p = self.doc.paragraphs[-1] if self.doc.paragraphs else None
        if p is not None and not p.text and p._p is self.doc.element.body[-2]:
            p.paragraph_format.space_after = p.paragraph_format.space_before = self.Pt(0)
            p.paragraph_format.line_spacing = self.Pt(1)

    def question_spaces(self, sec):
        """An assessed section: its text, then each question with its own writing space."""
        marks, extras = self.m.question_marks(), False
        for i, b in enumerate(sec.blocks):
            if b[0] != "ol":
                self.blocks([b], student=True)
                continue
            after = sec.blocks[i + 1] if i + 1 < len(sec.blocks) else ("",)
            fill_in = after[0] == "table" and any(not c.strip() for r in after[2] for c in r)
            if not extras:
                self.part_extras(sec)
                extras = True
            for it in b[1]:
                self.list_block(("ol", [it]), None, 0)
                kind, size = self.m.space_for(it, marks)
                if kind == "none" or (kind != "grid" and fill_in and it is b[1][-1] and re.search(r"\btable\b", it["text"], re.I)):
                    continue   # drawn on the last graph, or written in the table that follows
                if kind == "grid":
                    self.answer_box(size, "Draw on the grid", grid=True)
                elif kind == "lines":
                    self.answer_lines(size)
                else:
                    self.answer_box(size)

    def level_table(self, letter):
        """The general level descriptions of one criterion, in student words (data/criteria.yaml): no answers."""
        crit = criteria_bands("science" if self.m.is_science() else "math", letter)
        self.table(["Level", "Criterion %s: %s" % (letter, crit["name"])],
                   [[b["level"], b["student_friendly"]] for b in crit["bands"]], widths=[2.0, self.width_cm - 2.0])

    # ---- parts
    def student_part(self):
        m = self.m
        self.band("Part 1: Student sheet", "Work through each part. Write your answers in the spaces." if m.assessed()
                  else "Work through each part. Show your working in the boxes.", self.accent)
        last_parent = None
        for sec in m.student:
            if m.assessed() and last_parent is not None and sec.parent != last_parent and re.search(r"version b", sec.parent, re.I):
                self.trim_last_line()       # version B starts on a new page, so it can be handed out on its own
                brk = self.para("", after=0)
                brk.paragraph_format.page_break_before = True
                brk.paragraph_format.line_spacing = self.Pt(1)
                self.name_line()
            if sec.parent != last_parent:
                # the page's H2 (e.g. "Investigation Tasks") is implied by Part 1 itself unless there are several
                if len({s.parent for s in m.student}) > 1 or not re.search(r"task|investigation", sec.parent, re.I):
                    self.heading(sec.parent, 2)
                last_parent = sec.parent
            if sec.title:
                self.heading(sec.title, 3 if len({s.parent for s in m.student}) > 1 else 2)
            for anchor, fn in DIAGRAMS.get(m.slug, {}).get("student", []):
                if anchor == (sec.title or sec.parent):
                    png, w, cap = fn(m)
                    self.image(png, w, cap)
                    m.used_hints.add("diagram:" + anchor)
            if m.assessed() and any(b[0] == "ol" for b in sec.blocks) and (
                    sec.box != (0, False) or re.match(r"(Part|Section|Questions?)\b", sec.title or "", re.I)):
                self.question_spaces(sec)
                continue
            self.blocks(sec.blocks, student=True)
            self.part_extras(sec)
            q, graph = sec.box
            if q or graph:
                h = max(2.6, min(6.5, 0.8 + 1.0 * q)) * self.BOX_SCALE
                if graph:
                    h = max(h, 6.5)
                self.answer_box(h, "Your working" + (": draw on the grid" if graph else ""), grid=graph)
        # how you will be assessed
        if m.teacher["rubric"]:
            self.heading("How your work will be assessed", 2)
            self.para("Your teacher finds the level that fits your work best. Read the level above yours to see what to add.",
                      size=10, colour=MUTED).paragraph_format.keep_with_next = True
            for letter in m.rubric_criteria():
                self.level_table(letter)
        elif m.fm.get("self_check"):
            self.heading("Check your progress", 2)
            self.para("Tick each statement when it is true for your work.", size=10, colour=MUTED)
            rows = []
            for lv in m.fm["self_check"]:
                for item in lv.get("items") or []:
                    rows.append([str(lv.get("level", "")), str(item), "☐"])
            self.table(["Stage", "I can say...", "Done"], rows, widths=[3.8, self.width_cm - 5.4, 1.6])
        if m.fm.get("exit_ticket") and not m.assessed():
            self.heading("Exit ticket", 2)
            start = len(self.doc.paragraphs)
            self.list_block(("ol", [{"n": i + 1, "text": str(q), "children": []} for i, q in enumerate(m.fm["exit_ticket"])]), None, 0)
            for p in self.doc.paragraphs[start:]:
                p.paragraph_format.keep_with_next = True
            self.answer_box(min(3.6, 1.0 * len(m.fm["exit_ticket"]) + 0.6))

    def part_extras(self, sec):
        """Hook after a student section's text, before its answer box (the EAL variant adds language support)."""

    def before_student(self):
        """Hook between the cover and Part 1 (the EAL variant adds the key-words page)."""

    def after_teacher(self):
        """Hook after Part 2 (the EAL variant adds the home-language appendix)."""

    def teacher_part(self):
        m, fm = self.m, self.m.fm
        self.band("Part 2: Teacher notes", "Not for students. Answers, marking, timings and teaching notes.", INK)
        # at a glance
        self.heading("At a glance", 2)
        rows = []
        if m.assessed() and fm.get("hook"):
            rows.append(["The hook", "%s (Say this yourself. It is not on the student sheet, because it may give a result away.)" % fm["hook"]])
        if fm.get("duration"):
            rows.append(["Time", str(fm["duration"])])
        if m.criteria():
            rows.append(["Criteria", ", ".join("Criterion " + c for c in m.criteria())])
        if m.grades():
            rows.append(["Grades", m.grades()])
        kc = fm.get("key-concepts") or []
        if kc:
            rows.append(["Key concept", ", ".join(map(str, kc))])
        if fm.get("related_concepts"):
            rows.append(["Related concepts", ", ".join(map(str, fm["related_concepts"]))])
        if fm.get("global-contexts"):
            rows.append(["Global context", ", ".join(map(str, fm["global-contexts"]))])
        wu = fm.get("warm_up")
        if isinstance(wu, dict) and wu.get("activity"):
            rows.append(["Warm-up", "%s%s" % (wu["activity"], " (%s)" % wu["time"] if wu.get("time") else "")])
        elif fm.get("warmup"):
            rows.append(["Warm-up", str(fm["warmup"])])
        if rows:
            self.table(["", ""], rows, widths=[3.6, self.width_cm - 3.6], header_fill=self.accent) if False else None
            t = self.doc.add_table(rows=len(rows), cols=2)
            t.style = self.doc.styles["Table Grid"]
            self._borders(t, LINE, 4)
            self._cell_margins(t, 50, 50, 100, 100)
            self._widths(t, [3.6, self.width_cm - 3.6])
            for i, (k, v) in enumerate(rows):
                self._shade(t.rows[i].cells[0], self.tint)
                self.add_inline(t.rows[i].cells[0].paragraphs[0], k, bold=True, size=10)
                self.add_inline(t.rows[i].cells[1].paragraphs[0], v, size=10)
                for c in t.rows[i].cells:
                    c.paragraphs[0].paragraph_format.space_after = self.Pt(0)
            self.para("", after=2)
        if fm.get("timeline"):
            self.heading("Timings", 3)
            parts = [x.strip() for x in str(fm["timeline"]).split("|") if x.strip()]
            trs = []
            for x in parts:
                mm = TIMELINE.match(x)
                trs.append([mm.group(1).strip(), mm.group(2).strip()] if mm else ["", x])
            self.table(["When", "What happens"], trs, widths=[2.8, self.width_cm - 2.8])
        if m.safety:
            self.heading("Safety", 2)
            self.blocks(m.safety)
        # answers
        if m.answers or fm.get("quick_check"):
            self.heading("Answers", 2)
            for label, bl in m.answers:
                self.heading(label, 3)
                self.blocks(bl)
            qc = fm.get("quick_check") or []
            if qc:
                self.heading("Quick check", 3)
                self.table(["Question", "Answer"], [[str(x.get("q", "")), str(x.get("a", ""))] for x in qc],
                           widths=[self.width_cm * 0.5, self.width_cm * 0.5])
        for bucket, title in (("marks", "Mark scheme"), ("align", "Task-specific clarification")):
            if m.teacher[bucket]:
                self.heading(title, 2)
                for sec in m.teacher[bucket]:
                    self.blocks(sec.blocks, level_offset=0)
        if m.teacher["rubric"]:
            self.heading("Rubric for this task", 2)
            self.para("This rubric contains answers. Students have the general level descriptions on their own sheet. The level wording is our own summary: check it against your school's MYP guide.", size=10, colour=MUTED)
            for sec in m.teacher["rubric"]:
                pre, levels = [], []
                for b in sec.blocks:
                    if b[0] == "h":
                        levels.append([b[2], []])
                    elif levels and b[0] == "p":
                        levels[-1][1].append(b[1])
                    elif not levels:
                        pre.append(b)
                self.blocks(pre)
                if levels:
                    self.table(["Level", "What the work shows"], [[lv, " ".join(ps)] for lv, ps in levels], widths=[2.6, self.width_cm - 2.6])
        if m.assessed() and fm.get("exit_ticket"):
            self.heading("Exit ticket", 2)
            self.para("Use these after the task, for example next lesson. They are not on the student sheet, because some of them "
                      "give an answer away.", size=10, colour=MUTED)
            self.list_block(("ol", [{"n": i + 1, "text": str(q), "children": []} for i, q in enumerate(fm["exit_ticket"])]), None, 0)
        # running the lesson
        run_secs = m.teacher["run"]
        if run_secs or m.pacing or m.callouts or fm.get("teacher_moves") or fm.get("listen_for"):
            self.heading("Running the lesson", 2)
            for sec in run_secs:
                if re.match(r"^the hook$", sec.title, re.I):
                    self.heading("The hook", 3)
                    self.blocks(sec.blocks)
            if m.pacing:
                self.heading("Pacing guide", 3)
                self.table(["Time", "Phase", "What to do"], [[a, b, " ".join(c)] for a, b, c in m.pacing],
                           widths=[2.1, 3.2, self.width_cm - 5.3])
            for name, paras in m.callouts:
                p = self.para("", after=2)
                r = p.add_run(name + ": ")
                r.bold = True
                r.font.color.rgb = self.RGB.from_string(self.accent)
                self.add_inline(p, " ".join(paras))
            if fm.get("teacher_moves"):
                self.heading("Teacher moves", 3)
                for tm in fm["teacher_moves"]:
                    p = self.para("", style="List Bullet")
                    r = p.add_run(str(tm.get("title", "")).rstrip(".") + ": ")
                    r.bold = True
                    self.add_inline(p, str(tm.get("description", "")))
            for sec in run_secs:
                if not re.match(r"^the hook$", sec.title, re.I):
                    self.heading(sec.title[:1].upper() + sec.title[1:], 3)
                    self.blocks(sec.blocks, level_offset=1)
            if fm.get("listen_for"):
                self.heading("What to listen for", 3)
                self.table(["Level", "What you might hear"], [[str(x.get("level", "")), str(x.get("phrase", ""))] for x in fm["listen_for"]],
                           widths=[2.0, self.width_cm - 2.0])
        if m.teacher["notes"] or m.moved_notes:
            self.heading("Teaching notes", 2)
            for sec in m.teacher["notes"]:
                if not re.match(r"^teaching notes$", sec.title, re.I):
                    self.heading(sec.title, 3)
                self.blocks(sec.blocks, level_offset=1)
            for label, bl in m.moved_notes:
                self.heading("Notes on %s" % label, 3)
                self.blocks(bl)
        if m.teacher["ideas"]:
            self.heading("Key ideas and worked examples", 2)
            for sec in m.teacher["ideas"]:
                for title, bl in split_sections(sec.blocks, 3):
                    if title:
                        self.heading(title, 3)
                    self.blocks(bl)
                    for anchor, fn in DIAGRAMS.get(m.slug, {}).get("teacher", []):
                        if anchor == title:
                            png, w, cap = fn(m)
                            self.image(png, w, cap)
                            m.used_hints.add("diagram:" + anchor)
        if m.teacher["myths"] or fm.get("misconceptions"):
            self.heading("Common misconceptions", 2)
            if m.teacher["myths"]:
                for sec in m.teacher["myths"]:
                    self.blocks(sec.blocks)
            else:
                self.table(["Students may think", "Why", "What is accurate"],
                           [[str(x.get("myth", "")), str(x.get("why", "")), str(x.get("truth", ""))] for x in fm["misconceptions"]],
                           widths=[4.3, 4.3, self.width_cm - 8.6])
        if fm.get("differentiated"):
            self.heading("Differentiation", 2)
            d = fm["differentiated"]
            self.table(["Level", "Task"], [[k.capitalize(), str(v)] for k, v in d.items()], widths=[3.0, self.width_cm - 3.0])

    # ---- maths
    def resolve_math(self):
        if not self.math:
            return
        lines = []
        for i, (_, latex, display) in enumerate(self.math):
            latex = latex.replace("\n", " ")
            lines.append("E%d %s" % (i, ("$$%s$$" % latex) if display else ("$%s$" % latex)))
        omml = latex_to_omml(lines)
        for i, (ph, latex, display) in enumerate(self.math):
            el = omml.get(i)
            if el is None:
                raise ValueError("pandoc could not convert maths: %r" % latex)
            ph.addprevious(copy.deepcopy(el))
            ph.getparent().remove(ph)

    def build(self):
        self.cover()
        self.header_footer(self.doc.sections[0], "Student sheet")
        self.before_student()
        self.student_part()
        self.trim_last_line()
        sec = self.doc.add_section(self.WD_SECTION.NEW_PAGE)
        brk = next(p for p in reversed(self.doc.paragraphs) if p._p.pPr is not None and p._p.pPr.sectPr is not None)
        brk.paragraph_format.space_after = brk.paragraph_format.space_before = self.Pt(0)
        brk.paragraph_format.line_spacing = self.Pt(1)
        self.header_footer(sec, "Teacher notes (not for students)")
        self.teacher_part()
        self.after_teacher()
        self.resolve_math()
        schema_tidy(self.doc)
        wanted = {"diagram:" + a for side in DIAGRAMS.get(self.m.slug, {}).values() for a, _ in side}
        missing = wanted - self.m.used_hints
        if missing:
            raise ValueError("%s: diagram anchor heading(s) not found: %s" % (self.m.slug, sorted(missing)))
        return self.doc


_W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
_M = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"
_ORDER = {
    _W + "tblPr": "tblStyle tblpPr tblOverlap bidiVisual tblStyleRowBandSize tblStyleColBandSize tblW jc tblCellSpacing "
                  "tblInd tblBorders shd tblLayout tblCellMar tblLook tblCaption tblDescription".split(),
    _W + "tcPr": "cnfStyle tcW gridSpan hMerge vMerge tcBorders shd noWrap tcMar textDirection tcFitText vAlign hideMark".split(),
    _M + "dPr": "begChr sepChr endChr grow shp ctrlPr".split(),
}


def schema_tidy(doc):
    """Put appended properties in OOXML schema order (Word is strict, LibreOffice is not),
    and fix two pandoc OMML quirks (m:nor with m:sty; endChr before sepChr)."""
    body = doc.element
    for tag, order in _ORDER.items():
        ns = _W if tag.startswith(_W) else _M
        for el in body.iter(tag):
            kids = list(el)
            kids.sort(key=lambda k: order.index(k.tag[len(ns):]) if k.tag.startswith(ns) and k.tag[len(ns):] in order else 99)
            for k in kids:
                el.remove(k)
                el.append(k)
    for rpr in body.iter(_M + "rPr"):
        if rpr.find(_M + "nor") is not None:
            for sty in rpr.findall(_M + "sty"):
                rpr.remove(sty)
    zoom = doc.settings.element.find(_W + "zoom")
    if zoom is not None and zoom.get(_W + "percent") is None:
        zoom.set(_W + "percent", "100")


def latex_to_omml(lines):
    """One pandoc call for all expressions: {index: m:oMath or m:oMathPara element}."""
    from lxml import etree
    md = "\n\n".join(lines) + "\n"
    with tempfile.TemporaryDirectory() as tmp:
        src, out = os.path.join(tmp, "m.md"), os.path.join(tmp, "m.docx")
        with open(src, "w", encoding="utf-8") as f:
            f.write(md)
        subprocess.run(["pandoc", "-f", "markdown+tex_math_dollars", src, "-o", out], check=True)
        xml = zipfile.ZipFile(out).read("word/document.xml")
    root = etree.fromstring(xml)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
          "m": "http://schemas.openxmlformats.org/officeDocument/2006/math"}
    res = {}
    cur = None
    # pandoc puts display maths in its own paragraph after the marker; inline maths stays in it
    for p in root.iter("{%s}p" % ns["w"]):
        txt = "".join(p.xpath("./w:r/w:t/text()", namespaces=ns)).strip()
        mm = re.match(r"^E(\d+)$", txt)
        if mm:
            cur = int(mm.group(1))
        el = p.find("m:oMathPara", ns)
        if el is None:
            el = p.find("m:oMath", ns)
        if el is not None and cur is not None and cur not in res:
            res[cur] = el
    return res


# --------------------------------------------------------------------------- diagrams

def _png(fig):
    import matplotlib.pyplot as plt
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=200, bbox_inches="tight", metadata={"Software": None})
    plt.close(fig)
    return buf.getvalue()


def grid_png(w_cm, h_cm):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig = plt.figure(figsize=(w_cm / 2.54, h_cm / 2.54))
    ax = fig.add_axes([0, 0, 1, 1])
    step = 0.5
    for x in [i * step for i in range(int(w_cm / step) + 1)]:
        ax.axvline(x, color="#D6DEE6" if (x * 2) % 2 else "#B9C6D2", lw=0.5 if (x * 2) % 2 else 0.8)
    for y in [i * step for i in range(int(h_cm / step) + 1)]:
        ax.axhline(y, color="#D6DEE6" if (y * 2) % 2 else "#B9C6D2", lw=0.5 if (y * 2) % 2 else 0.8)
    ax.set_xlim(0, w_cm)
    ax.set_ylim(0, h_cm)
    ax.axis("off")
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=150, metadata={"Software": None})
    plt.close(fig)
    return buf.getvalue()


def diagram_staircases(model):
    """Staircases of 1 to 4 steps, drawn from blocks (the page's opening picture)."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import Rectangle
    colour = "#" + accent_for(model.fm)[0]
    fig, ax = plt.subplots(figsize=(7.0, 1.9))
    x0 = 0
    for n in range(1, 5):
        for col in range(n):
            for row in range(n - col):
                ax.add_patch(Rectangle((x0 + col, row), 1, 1, facecolor=colour, alpha=0.25,
                                       edgecolor=colour, lw=1.4))
        ax.text(x0 + n / 2, -0.55, "%d step%s" % (n, "" if n == 1 else "s"), ha="center", va="top", fontsize=10, color="#1F2A2E")
        x0 += n + 1.4
    ax.set_xlim(-0.3, x0 - 1.1)
    ax.set_ylim(-1.3, 4.2)
    ax.set_aspect("equal")
    ax.axis("off")
    return _png(fig), 13.5, "Staircases with 1, 2, 3 and 4 steps. Count the blocks in each."


def _first_table_after(model, heading):
    blocks = parse_blocks(model.body)
    seen = False
    for b in blocks:
        if b[0] == "h" and b[2] == heading:
            seen = True
        elif seen and b[0] == "table":
            return b
    raise ValueError("%s: no table under heading %r" % (model.slug, heading))


def diagram_truncated_axis(model):
    """Graph A and Graph B from the page's own score table: same data, different y-axis."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    _, head, rows = _first_table_after(model, "The y-axis manipulation")
    years = [r[0] for r in rows]
    vals = [float(r[1].rstrip("%")) for r in rows]
    colour = "#" + accent_for(model.fm)[0]
    fig, axes = plt.subplots(1, 2, figsize=(7.4, 2.6))
    for ax, (lo, title) in zip(axes, ((0, "Graph A: y-axis from 0%"), (70, "Graph B: y-axis from 70%"))):
        ax.bar(years, vals, color=colour, alpha=0.85, width=0.6)
        ax.set_ylim(lo, 100 if lo == 0 else 80)
        ax.set_title(title, fontsize=10, color="#1F2A2E")
        ax.set_ylabel("Score (%)", fontsize=9)
        ax.tick_params(labelsize=8)
        for s in ("top", "right"):
            ax.spines[s].set_visible(False)
    fig.tight_layout()
    return _png(fig), 15.0, "The same five scores drawn twice. Only the start of the y-axis has changed."


DIAGRAMS = {
    "the-staircase-problem-algebra-investigation": {"student": [("Part A: The Discovery", diagram_staircases)]},
    "the-misleading-graph-statistics-investigation": {"teacher": [("The y-axis manipulation", diagram_truncated_axis)]},
}


# --------------------------------------------------------------------------- docx text (shared with check_packs)

def docx_text(path_or_bytes):
    """Visible text of a docx (body, tables, equations), one paragraph per line."""
    z = zipfile.ZipFile(path_or_bytes if not isinstance(path_or_bytes, bytes) else io.BytesIO(path_or_bytes))
    xml = z.read("word/document.xml").decode("utf-8")
    paras = re.findall(r"<w:p[ >].*?</w:p>", xml, re.S)
    out = []
    for p in paras:
        bits = re.findall(r"<(?:w|m):t(?: [^>]*)?>(.*?)</(?:w|m):t>", p, re.S)
        out.append(html.unescape("".join(bits)))
    return "\n".join(out)


def docx_source_hash(path):
    z = zipfile.ZipFile(path)
    core = z.read("docProps/core.xml").decode("utf-8")
    m = re.search(re.escape(HASH_PREFIX) + r"([0-9a-f]+)", core)
    return m.group(1) if m else None


# leftovers that must never reach a Word file
LEFTOVERS = [r"\(", r"\)", "$$", "{{<", "{{%", "<div", "</", "\\frac", "\\text", "\\times", "**", "—", "[maths]",
             "[Answer", "&lt;", "&gt;"]


def leftovers_in(text):
    return [s for s in LEFTOVERS if s in text]


# --------------------------------------------------------------------------- main

def generate(slug, set_fm=True, out_dir=None, quiet=False, root=ROOT):
    path = page_path(slug, root)
    out_dir = out_dir or os.path.join(root, "static", "downloads", "packs")
    if not os.path.exists(path):
        raise FileNotFoundError(path)
    fm, body, _ = read_page(path)
    model = PackModel(slug, fm, body)
    if not model.student:
        raise ValueError("%s: no student task section found (headings: %s)" % (slug, STUDENT_H2.pattern))
    w = DocxWriter(model)
    doc = w.build()
    h = source_hash(path)
    doc.core_properties.comments = HASH_PREFIX + h
    doc.core_properties.keywords = "LearnLattice, MYP, %s" % ", ".join(map(str, fm.get("tags") or []))
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, slug + ".docx")
    buf = io.BytesIO()
    doc.save(buf)
    data = _strip_dir_entries(buf.getvalue())
    bad = leftovers_in(docx_text(data))
    if bad:
        raise ValueError("%s: leftover markup in the Word file: %s" % (slug, bad))
    with open(out, "wb") as f:
        f.write(data)
    if set_fm:
        set_front_matter_key(path, "pack_docx", PACK_URL.format(slug=slug))
    if not quiet:
        extra = " (unclassified sections went to teacher notes: %s)" % model.unknown if model.unknown else ""
        print("gen_packs: wrote %s%s" % (os.path.relpath(out, root), extra))
    return out


def _strip_dir_entries(data):
    """Rewrite the zip without folder entries (Word online refuses them) and with fixed timestamps."""
    zin = zipfile.ZipFile(io.BytesIO(data))
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zout:
        for info in zin.infolist():
            if info.filename.endswith("/"):
                continue
            zi = zipfile.ZipInfo(info.filename, date_time=(2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zout.writestr(zi, zin.read(info.filename))
    return buf.getvalue()


def pages_with_pack(root=ROOT):
    out = []
    for dirpath, _, files in os.walk(os.path.join(root, "content")):
        for fn in sorted(files):
            if fn.endswith(".md"):
                p = os.path.join(dirpath, fn)
                try:
                    fm, _, _ = read_page(p)
                except Exception:
                    continue
                if fm.get("pack_docx"):
                    out.append((p, fm))
    return sorted(out)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("slugs", nargs="*", help="resource slugs (default: every page with pack_docx)")
    ap.add_argument("--no-front-matter", action="store_true", help="do not add pack_docx to the page")
    ap.add_argument("--out", default=None, help="output folder (default static/downloads/packs)")
    ap.add_argument("--root", default=ROOT)
    eal = ap.add_mutually_exclusive_group()
    eal.add_argument("--eal", action="store_true", help="only the EAL versions (<slug>-eal.docx, tools/gen_eal_packs.py)")
    eal.add_argument("--no-eal", action="store_true", help="only the normal packs")
    args = ap.parse_args(argv)
    slugs = args.slugs or [os.path.splitext(os.path.basename(p))[0] for p, _ in pages_with_pack(args.root)]
    if not slugs:
        print("gen_packs: no page has pack_docx; name slugs to start")
        return 0
    if not args.eal:
        for s in slugs:
            generate(s, set_fm=not args.no_front_matter, out_dir=args.out, root=args.root)
    if not args.no_eal:
        # every page with pack_docx and an eal_unit that has a word list also gets an EAL version
        import gen_eal_packs as ge
        for s in slugs:
            fm, _, _ = read_page(page_path(s, args.root))
            if ge.eligible(fm, args.root):
                ge.generate(s, out_dir=args.out, root=args.root)
    return 0


if __name__ == "__main__":
    sys.exit(main())
