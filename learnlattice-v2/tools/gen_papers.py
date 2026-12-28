#!/usr/bin/env python3
"""Printable assessment papers: a student paper and a teacher copy as PDFs, built from the page's own Markdown.

    python3 tools/gen_papers.py                 every page in data/papers.yaml
    python3 tools/gen_papers.py SLUG [SLUG...]  these pages
    python3 tools/gen_papers.py --word          also write the Word packs of the pages with question marks and diagrams
    python3 tools/gen_papers.py --check         exit 1 if a PDF or preview is missing or out of date (CI, no browser needed)

The page is the only source: "## Student Task Sheet" becomes the student paper, "## Marking Guide", "## Task-Specific Rubric"
and "## Teaching Notes" become the teacher copy, so the PDF can never disagree with the page. data/papers.yaml adds only
the writing space. Question marks are written **[2]** at the end of a question; older pages take them from the marking
guide ("**Q4** (3 marks)").

Writes static/downloads/papers/<slug>-student.pdf and -teacher.pdf, previews static/img/papers/pages/<slug>-<n>.webp,
an unseen version B (papers/<slug>-b.md -> static/downloads/papers/b/) and data/papers_built.yaml (source hash, page counts).
Needs Playwright (Chromium), poppler (pdftoppm) and Pillow. Word packs: tools/gen_packs.py plus the diagrams and answer
lines (class PaperDocx).
"""
import argparse
import hashlib
import html
import io
import os
import re
import subprocess
import sys
import tempfile

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import gen_packs as gp  # noqa: E402

DATA = os.path.join(ROOT, "data", "papers.yaml")
BUILT = os.path.join(ROOT, "data", "papers_built.yaml")
OUT = os.path.join(ROOT, "static", "downloads", "papers")
PAGES = os.path.join(ROOT, "static", "img", "papers", "pages")
FONTS = os.path.join(ROOT, "static", "fonts")
MARK = re.compile(r"\s*\*\*\[(\d+)\]\*\*\s*$")
IMG = re.compile(r"^!\[(.*?)\]\((/img/papers/[\w-]+\.svg)\)$")
CRIT_NAME = {
    "math": {"A": "Knowing and understanding", "B": "Investigating patterns", "C": "Communicating", "D": "Applying mathematics in real-life contexts"},
    "science": {"A": "Knowing and understanding", "B": "Inquiring and designing", "C": "Processing and evaluating", "D": "Reflecting on the impacts of science"},
}
COL = {"A": ("#1F6FB2", "#E3EEF8"), "B": ("#2E7A4C", "#DFF3E6"), "C": ("#B4570C", "#FBEBDC"), "D": ("#A6155B", "#FCE4F0")}


def esc(s):
    return html.escape(s, quote=False)


def inline(text):
    text = re.sub(r"\bCopy and complete\b", "Complete", text)
    out = ""
    for kind, t, b, i in gp.inline_tokens(text):
        if kind == "math":
            raise ValueError("LaTeX is not supported in a paper: %r" % t)
        t = esc(t.replace("\\", ""))
        out += ("<b>%s</b>" % t if b else "<i>%s</i>" % t if i else t)
    return out


# --------------------------------------------------------------------------- student paper

def ruled(n):
    return '<div class="ruled">%s</div>' % ("<i></i>" * int(n))


def axes():
    """A blank graph: two axes on squared paper, nothing labelled."""
    w, h, s = 640, 400, 20
    g = "".join('<path d="M%d 0V%d"/>' % (x, h) for x in range(0, w + 1, s)) + "".join('<path d="M0 %dH%d"/>' % (y, w) for y in range(0, h + 1, s))
    return ('<svg class="axes" viewBox="-6 -6 %d %d"><g stroke="#B9C6CC" stroke-width=".8">%s</g><g stroke="#1F2A2E" stroke-width="2.6" fill="none">'
            '<path d="M60 0V340H640"/><path d="M54 10l6 -12l6 12M628 334l12 6l-12 6"/></g></svg>' % (w + 16, h + 12, g))


def grid(cm):
    return '<div class="grid" style="height:%scm"></div>' % cm


def space_html(spec):
    """The writing space under a question. "grid 6 + lines 2": two spaces, one after the other."""
    return "".join(one_space(x) for x in str(spec).split(" + "))


SUB = re.compile(r"^[a-h]\)\s")
SAID = re.compile(r"\s*\(\d+ marks?\)$")       # "(3 marks)" in the text, when a mark box shows the same number


def one_space(spec):
    kind, _, arg = str(spec or "none").partition(" ")
    if kind == "none":
        return ""
    if kind == "line":
        return '<div class="ans"><span>Answer</span><i></i></div>'
    if kind == "work":
        return '<div class="work" style="height:%scm"></div><div class="ans"><span>Answer</span><i></i></div>' % arg
    if kind == "blank":
        return '<div class="blank" style="height:%scm"></div>' % arg
    if kind == "lines":
        return ruled(arg)
    if kind == "grid":
        return grid(arg)
    if kind == "grid1":       # 1 cm squares, for scale drawings
        return grid(arg).replace('class="grid"', 'class="grid cm"', 1)
    if kind == "axes":
        return axes()
    if kind == "letters":
        return '<div class="letters">%s</div>' % "".join("<div><b>%s</b><i></i></div>" % x for x in arg.split())
    if kind == "chain":
        return '<div class="chain">%s</div>' % "<em>&rarr;</em>".join(["<i></i>"] * int(arg))
    if kind == "solution":
        return grid(7.6) + ruled(11)
    if kind == "table5":
        rows, cols = arg.split("|") if "|" in arg else (arg, "")
        rows, cols = rows.split(";"), cols.split(";")
        return "<table class='fill'><tr>%s</tr>%s</table>" % ("".join("<th>%s</th>" % esc(c) for c in cols),
                                                             "".join("<tr><td><b>%s</b></td>%s</tr>" % (esc(r), "<td></td>" * (len(cols) - 1)) for r in rows))
    if kind == "table":
        return ""      # the size of the blank rows of the table that follows
    raise ValueError("data/papers.yaml: unknown space %r" % spec)


def figure(src, alt):
    with open(os.path.join(ROOT, "static", src.lstrip("/")), encoding="utf-8") as f:
        s = f.read()
    w = int(re.search(r'width="(\d+)"', s).group(1))
    s = re.sub(r'width="\d+" height="\d+"', 'style="width:%.1fcm"' % min(11.5, w / 47.0), s, count=1)
    return '<figure role="img" aria-label="%s">%s</figure>' % (html.escape(alt), s)


def table_html(head, rows, student=False, row_cm=None):
    n = max([len(head)] + [len(r) for r in rows])
    blank = student and any(not c.strip() for r in rows for c in r)
    # an empty column with an empty heading is a gap between two small tables (word and example matching)
    gap = [j for j in range(n) if not (head[j] if j < len(head) else "").strip() and all(not (r[j] if j < len(r) else "").strip() for r in rows)]
    h = "".join('<%s%s>%s</%s>' % ("th", ' class="gap"' if j in gap else "", inline(head[j] if j < len(head) else ""), "th") for j in range(n))
    b = ""
    for r in rows:
        b += "<tr%s>%s</tr>" % (' style="height:%scm"' % row_cm if row_cm and blank else "", "".join(
            '<td%s>%s</td>' % (' class="gap"' if j in gap else "", inline(r[j] if j < len(r) else "")) for j in range(n)))
    has_head = any(c.strip() for c in head)
    return '<table class="%s%s">%s%s</table>' % ("fill" if blank else "data", " short" if len(rows) < 7 else "", "<tr>%s</tr>" % h if has_head else "", b)


def blocks_html(blocks, ctx=None):
    """ctx is None on the teacher copy; on the student paper it is {'space': {}, 'marks': {}, 'seen': set()}."""
    out, pend = [], None
    for k, b in enumerate(blocks):
        t = b[0]
        if t == "p":
            m = IMG.match(b[1])
            if m:
                out.append(figure(m.group(2), m.group(1)))
            elif ctx is not None and b[1].startswith("**Word box:**"):
                words = [w.strip() for w in b[1].split("**", 2)[2].split(",")]
                out.append('<div class="wordbox">%s</div>' % "".join("<span>%s</span>" % esc(w) for w in words))
            else:
                out.append("<p>%s</p>" % inline(b[1]))
        elif t == "h":
            out.append("<h%d>%s</h%d>" % (min(b[1], 4), inline(b[2]), min(b[1], 4)))
        elif t == "ul":
            out.append("<ul>%s</ul>" % "".join("<li>%s%s</li>" % (inline(i["text"]), blocks_html(i["children"])) for i in b[1]))
        elif t == "ol" and ctx is None:
            out.append('<ol start="%d">%s</ol>' % (b[1][0]["n"] or 1, "".join("<li>%s%s</li>" % (inline(i["text"]), blocks_html(i["children"])) for i in b[1])))
        elif t == "ol":
            for j, it in enumerate(b[1]):
                n = it["n"]
                ctx["seen"].add(n)
                m = MARK.search(it["text"])
                marks = int(m.group(1)) if m else ctx["marks"].get(n)
                txt = MARK.sub("", it["text"])
                spec = ctx["space"].get(n, "lines 3")
                parts = list(spec) if isinstance(spec, list) else []       # a), b), c): one space after each part
                spec = "none" if parts else str(spec)
                if marks:
                    txt = SAID.sub("", txt)
                first = space_html(parts.pop(0)) if parts and SUB.match(txt) else ""
                if spec.startswith("grid"):
                    txt = txt.replace(" on squared paper", " on the squares")
                kids = ""
                side, ctx["side"] = ctx.get("side") or "", ""
                for ch in it["children"]:
                    if ch[0] == "ul":
                        kids += '<div class="ticks">%s</div>' % "".join('<div><s></s><span>%s</span></div>' % inline(x["text"]) for x in ch[1])
                    elif ch[0] == "p" and (parts or marks):
                        kids += blocks_html([("p", SAID.sub("", ch[1]) if marks else ch[1])], ctx) + (space_html(parts.pop(0)) if parts and SUB.match(ch[1]) else "")
                    else:
                        kids += blocks_html([ch], ctx)
                if parts:
                    raise ValueError("data/papers.yaml: question %s has fewer parts than spaces" % n)
                # a table right after the last question of a list belongs to that question
                nxt = blocks[k + 1] if j == len(b[1]) - 1 and k + 1 < len(blocks) else None
                if nxt and nxt[0] == "table":
                    cm = spec.split()[1] if spec.startswith("table ") else 0.9
                    want = int(spec.split()[2]) if spec.startswith("table ") and len(spec.split()) > 2 else 0
                    body = nxt[2] + [[""] * len(nxt[1])] * max(0, want - len(nxt[2]))
                    kids += table_html(nxt[1], body, True, cm)
                    pend = k + 1
                ctx["total"] += marks or 0
                out.append('<div class="q"><div class="qn">%s</div><div class="qb">%s<div class="qt">%s</div>%s%s%s</div>%s</div>' % (
                    n, side, inline(txt), first, kids, space_html(spec), '<div class="mk"><i></i><span>/ %d</span></div>' % marks if marks else ""))
        elif t == "table":
            if pend != k:
                out.append(table_html(b[1], b[2], ctx is not None))
        elif t == "quote":
            out.append("<blockquote>%s</blockquote>" % blocks_html(b[1]))
        elif t in ("hr", "html"):
            pass
        else:
            raise ValueError("a paper cannot show a %r block" % t)
    return "".join(out)


CSS = """
@font-face{font-family:AH;src:url(file://%(f)s/atkinson-hyperlegible-latin-400-normal.woff2);font-weight:400}
@font-face{font-family:AH;src:url(file://%(f)s/atkinson-hyperlegible-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:AH;src:url(file://%(f)s/atkinson-hyperlegible-latin-400-italic.woff2);font-weight:400;font-style:italic}
@font-face{font-family:FR;src:url(file://%(f)s/fraunces-latin-wght-normal.woff2);font-weight:100 900}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact}
body{margin:0;font:12pt/1.42 AH,Arial,sans-serif;color:#1F2A2E}
p{margin:0 0 7pt}b{font-weight:700}h2,h3{font-family:FR,Georgia,serif;font-weight:650;line-height:1.15}
.hd{border:2.2pt solid var(--c);border-radius:12pt;overflow:hidden}
.hd-t{padding:13pt 17pt 12pt;background:var(--t)}
.brand{display:flex;justify-content:space-between;font-size:9.5pt;color:#46545A}.brand b{color:#1F2A2E}
h1{font:680 27pt/1.08 FR,Georgia,serif;margin:7pt 0 5pt}
.sub{font-size:12.5pt;margin:0}.sub b{color:var(--c)}
.chips{display:flex;flex-wrap:wrap;gap:6pt;margin-top:9pt}.chips span{border:1.3pt solid var(--c);border-radius:99pt;padding:2pt 10pt;font-size:10.5pt;font-weight:700;background:#fff}
.nm{display:grid;grid-template-columns:2.4fr 1fr 1fr;gap:16pt;padding:15pt 17pt 13pt;font-size:11pt}.nm div{display:flex;gap:7pt;align-items:end}.nm i{flex:1;border-bottom:1.2pt solid #1F2A2E;height:15pt}
.box{border:1.3pt solid #9AA8AE;border-radius:9pt;padding:10pt 14pt;margin-top:12pt}
.box h2{font-size:14pt;margin:0 0 6pt}
.kw{display:grid;grid-template-columns:1fr 1fr;gap:4pt 18pt;margin:0;font-size:11.2pt;line-height:1.34}.kw div{break-inside:avoid}.kw.many{font-size:9.8pt;gap:2pt 16pt;line-height:1.26}.kw.most{font-size:8.8pt;gap:1pt 16pt;line-height:1.16}.tb{break-inside:avoid}
.ck div{display:flex;gap:8pt;align-items:baseline;font-size:11.2pt;margin:0 0 4pt}.ck s{width:10pt;height:10pt;border:1.2pt solid #1F2A2E;border-radius:2pt;flex:none}
.tb{border:1.6pt solid #1F2A2E;border-radius:9pt;margin-top:12pt;padding:9pt 14pt 12pt}.tb h2{font-size:12pt;margin:0 0 8pt}
.tb-r{display:flex;gap:9pt;align-items:stretch}.tb-r>div{flex:1;border:1.2pt solid #1F2A2E;border-radius:6pt;text-align:center;padding:4pt 4pt 5pt;font-size:9.8pt;line-height:1.2;display:flex;flex-direction:column}
.tb-r em{font-style:normal;margin-top:auto;padding-top:20pt;font-weight:700;font-size:11.5pt;text-align:right}
.tb-r .lv{flex:1.25;border-width:2.4pt}.tb-r .lv b{font-size:11pt}
section{break-inside:auto}.new{break-before:page}
.pt{display:flex;align-items:center;gap:10pt;margin:14pt 0 9pt;padding:7pt 13pt;border-radius:8pt;background:var(--t);border-left:7pt solid var(--c);break-after:avoid}
.new>.pt:first-child{margin-top:0}
.pt h2{font-size:16.5pt;margin:0;flex:1}.pt span{font-size:10pt;font-weight:700;border:1.2pt solid var(--c);background:#fff;border-radius:99pt;padding:1.5pt 9pt;white-space:nowrap}
.q{display:grid;grid-template-columns:22pt minmax(0,1fr) 42pt;gap:0 5pt;margin:0 0 11pt;break-inside:avoid}
.qn{font-weight:700;color:var(--c);font-size:12.5pt}.qt{margin:0 0 3pt}
.mk{width:42pt;height:25pt;border:1.3pt solid #1F2A2E;border-radius:5pt;display:flex;justify-content:flex-end;align-items:center;padding-right:5pt;font-size:10.5pt;font-weight:700}
.qb{min-width:0}.ans{display:flex;gap:6pt;align-items:end;justify-content:flex-end;font-size:9.5pt;color:#46545A;margin-top:9pt}.ans i{width:5.4cm;border-bottom:1.1pt solid #1F2A2E;height:13pt}
.ruled i{display:block;border-bottom:.8pt solid #8C9AA0;height:.86cm}
.grid{margin-top:5pt;border:.8pt solid #9FB0B7;background-image:linear-gradient(#C3CFD4 .5pt,transparent .5pt),linear-gradient(90deg,#C3CFD4 .5pt,transparent .5pt);background-size:.5cm .5cm}.grid.cm{background-size:1cm 1cm}.qb>.ans+p,.qb>.ruled+p,.qb>.blank+p{margin-top:9pt}
.axes{display:block;width:100%%;margin-top:5pt}
.ticks{display:grid;grid-template-columns:1fr 1fr;gap:5pt 14pt;margin:3pt 0}.ticks div{display:flex;gap:8pt;align-items:center}.ticks s{width:13pt;height:13pt;border:1.3pt solid #1F2A2E;border-radius:3pt;flex:none}
.letters{display:grid;grid-template-columns:1fr 1fr;gap:7pt 22pt;margin-top:4pt}.letters div{display:flex;gap:9pt;align-items:end}.letters b{width:16pt}.letters i,.chain i{flex:1;border-bottom:1.1pt solid #1F2A2E;height:17pt}
.chain{display:flex;gap:7pt;align-items:end;margin-top:8pt}.chain em{font-style:normal}
.wordbox{display:flex;flex-wrap:wrap;gap:5pt 16pt;border:1.3pt dashed var(--c);border-radius:8pt;padding:6pt 13pt;margin:0 0 8pt 27pt;width:fit-content;font-weight:700;font-size:11.5pt}
figure{margin:3pt 0 7pt 27pt;break-inside:avoid;break-after:avoid}figure svg{height:auto;display:block}
.stem{break-inside:avoid}
table{border-collapse:collapse;margin:5pt 0 9pt;font-size:11pt;line-height:1.3;width:auto;break-inside:avoid}
th,td{border:1pt solid #6C7B81;padding:4pt 8pt;text-align:left;vertical-align:top}th{background:var(--t);font-weight:700}
.fill{width:calc(100%% - 1.5pt)}.fill td{height:22pt;vertical-align:middle}td.gap,th.gap{border-top:0;border-bottom:0;background:none;width:20pt}
.wide table.data{min-width:58%%;max-width:calc(100%% - 1.5pt)}
.foot{display:flex;justify-content:flex-end;gap:12pt;align-items:center;margin-top:8pt;break-inside:avoid;break-before:avoid}.foot span{flex:1;font-size:10.5pt;color:#46545A}
.foot div{border:1.8pt solid #1F2A2E;border-radius:6pt;padding:5pt 9pt;font-weight:700;font-size:11.5pt;min-width:4.4cm;display:flex;justify-content:space-between;gap:22pt}
blockquote{margin:0 0 8pt;border:1.3pt solid var(--c);border-radius:9pt;padding:8pt 13pt 3pt;break-inside:avoid;font-size:11.6pt}
/* teacher copy */
.T{font-size:10.6pt;line-height:1.4}.T h1{font-size:24pt}.T .hd-t{background:#1F2A2E;color:#fff}.T .hd{border-color:#1F2A2E}.T .brand,.T .brand b,.T .sub b{color:#fff}.T .chips span{color:#1F2A2E;border-color:#fff}
.T h2{font-size:16pt;margin:17pt 0 6pt;padding-bottom:3pt;border-bottom:2pt solid var(--c);break-after:avoid}.T h3{font-size:12.4pt;margin:11pt 0 5pt;color:var(--c);break-after:avoid}.T h4{margin:8pt 0 3pt}
.T table{font-size:9.8pt;width:calc(100%% - 1.5pt);break-inside:auto}.T tr{break-inside:avoid}.T p{margin:0 0 6pt}.T ul,.T ol{margin:0 0 7pt;padding-left:17pt}.T li{margin:0 0 2.5pt}
.key>tbody>tr>td:first-child{width:30pt;font-weight:700;color:var(--c)}.key>tbody>tr>td:last-child{width:38pt;text-align:center;font-weight:700}.key td table{margin:4pt 0 2pt}.T table.short{break-inside:avoid}
figure.side{float:right;margin:0 0 2pt 10pt}.qb:has(>.side){display:flow-root}.side~.letters{grid-template-columns:1fr}
figure.right{float:right;margin:0 0 4pt 12pt}.stem .q{clear:both}.key p,.key ul{margin:0}.key ul{margin-top:2pt}
.glance{margin-top:12pt}.glance td:first-child{width:3.3cm;font-weight:700;background:var(--t)}
"""


def shell(body, col, cls=""):
    return ('<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>%s:root{--c:%s;--t:%s}</style><body class="%s">%s</body></html>'
            % (CSS % {"f": FONTS}, col[0], col[1], cls, body))


class Paper:
    def __init__(self, slug, cfg, ver="a"):
        self.slug, self.cfg, self.ver = slug, dict(cfg), ver
        self.fm, body, _ = gp.read_page(gp.page_path(slug))
        if ver == "b":
            fb, body, _ = gp.read_page(os.path.join(ROOT, "papers", slug + "-b.md"))
            self.fm = dict(self.fm, title=fb["title"])
            page_body = gp.read_page(gp.page_path(slug))[1]
            self.level_body = page_body
        else:
            self.level_body = body
        self.body = body
        self.subject = "math" if "Mathematics" in (self.fm.get("subjects") or [])[:1] else "science"
        self.crit = next(p["criterion"] for s in load()["sets"].values() for p in s["papers"] if p["slug"] == slug)
        self.name = re.split(r": MYP Criteri| \(Grades? ", self.fm["title"])[0].strip()
        self.h2 = dict(gp.split_sections(gp.parse_blocks(body), 2))
        self.marks = {}
        for m in re.finditer(r"\*\*Q(\d+)\*\* \((\d+) marks?\)", body):
            self.marks[int(m.group(1))] = int(m.group(2))
        g = sorted(int(re.search(r"\d+", y).group()) for y in self.fm["year_levels"] if str(y).startswith("Grade"))
        self.grades = "Grade %d" % g[0] if len(g) == 1 else "Grades %d–%d" % (g[0], g[-1])

    def total(self):
        """All the marks: the questions, and marks for the whole task (`extra`, such as {"Order": 2})."""
        return sum(self.marks.values()) + sum((self.cfg.get("extra") or {}).values())

    def hash(self):
        h = hashlib.sha256()
        for part in (self.body, self.level_body, yaml.safe_dump({k: self.fm.get(k) for k in ("title", "duration", "year_levels", "misconceptions", "teacher_moves")}, sort_keys=True),
                     yaml.safe_dump(self.cfg, sort_keys=True), self.ver):
            h.update(part.encode() + b"\0")
        for src in sorted(set(re.findall(r"\((/img/papers/[\w-]+\.svg)\)", self.body))):
            with open(os.path.join(ROOT, "static", src.lstrip("/")), "rb") as f:
                h.update(f.read())
        with open(os.path.abspath(__file__), "rb") as f:
            h.update(f.read())
        return h.hexdigest()[:16]

    def head(self, teacher=False):
        total = self.total() if self.cfg["score"] != "strands" else 0
        chips = [self.grades, str(self.fm.get("duration", ""))] + (["%d marks" % total] if total else [])
        return ('<div class="hd-t"><div class="brand"><b>LearnLattice</b><span>%s</span></div><h1>%s</h1><p class="sub"><b>MYP %s · Criterion %s</b> · %s</p><div class="chips">%s</div></div>' % (
            "Teacher copy: not for students" if teacher else "learnlattice.org", esc(self.name), "Mathematics" if self.subject == "math" else "Sciences",
            self.crit, CRIT_NAME[self.subject][self.crit], "".join("<span>%s</span>" % esc(c) for c in chips)))

    def score_box(self):
        c = self.cfg
        if c["score"] == "parts":
            cells = "".join("<div>Part %d<em>/ 8</em></div>" % i for i in (1, 2, 3, 4))
        elif c["score"] == "strands":
            num = ["i", "ii", "iii", "iv", "v"]
            cells = "".join("<div>%s<br>(%s)<em>/ 8</em></div>" % (esc(s), num[i]) for i, s in enumerate(c["strands"]))
        else:
            total = self.total()
            secs = c.get("sections") or {}       # marks for each part, when the level depends on them
            if secs and sum(secs.values()) != total:
                raise ValueError("%s: the sections add up to %d, not %d" % (self.slug, sum(secs.values()), total))
            cells = "".join("<div>%s<em>/ %d</em></div>" % (esc(k), v) for k, v in secs.items()) + "<div>%s<em>/ %d</em></div>" % ("Total" if secs else "Total marks", total)
        return '<div class="tb"><h2>For your teacher</h2><div class="tb-r">%s<div class="lv"><b>Criterion %s level</b><em>/ 8</em></div></div></div>' % (cells, self.crit)

    def student(self):
        c = self.cfg
        space = dict(c.get("space") or {})
        if self.ver == "b":
            space.update((c.get("b") or {}).get("space") or {})
        ctx = {"space": space, "marks": self.marks, "seen": set(), "total": 0}
        secs = gp.split_sections(self.h2["Student Task Sheet"], 3)
        intro, keyw, rest = [], None, []
        for b in (secs[0][1] if secs[0][0] is None else []):
            if b[0] == "p" and b[1].startswith("**Key words:**"):
                keyw = b[1]
            else:
                intro.append(b)
        parts = [(t, bl) for t, bl in secs if t is not None]
        for i, (t, bl) in enumerate(parts):        # key words that sit in a later section move to the front page
            for b in list(bl):
                if b[0] == "p" and b[1].startswith("**Key words:**"):
                    keyw = b[1]
                    bl = [x for x in bl if x is not b]
            parts[i] = (t, bl)
        out = '<div class="hd">%s<div class="nm"><div>Name <i></i></div><div>Class <i></i></div><div>Date <i></i></div></div></div>' % self.head()
        how = "".join("<p>%s</p>" % re.sub(r"^<b>.*?</b>\s*", "", inline(b[1])) for b in intro if b[0] == "p")
        out += '<div class="box"><h2>Before you start</h2>%s<p style="margin:0"><b>You need:</b> %s</p></div>' % (how, esc(c.get("need", "")))
        if keyw:
            words = re.split(r",\s+(?![^()]*\))", re.sub(r"^\*\*Key words:\*\*\s*", "", keyw).rstrip("."))
            items = []
            for w in words:
                m = re.match(r"^(.*?)\s*\((.*)\)$", w)
                items.append("<div><b>%s</b>%s</div>" % (inline((m.group(1) if m else w)), ": " + inline(m.group(2)) if m else ""))
            out += '<div class="box"><h2>Key words</h2><div class="kw%s">%s</div></div>' % (" many most" if len(items) > 12 else " many" if len(items) > 7 else "", "".join(items))
        checks = [i for lv in (self.fm.get("self_check") or []) for i in lv.get("items") or []][:4]
        if checks and c.get("checks", True):
            out += '<div class="box ck"><h2>Before you hand it in</h2>%s</div>' % "".join("<div><s></s><span>%s</span></div>" % inline(x) for x in checks)
        out += self.score_box()
        breaks = c.get("break")
        n_parts = [t for t, _ in parts if re.match(r"Part \w+:", t)]
        for t, bl in parts:
            m = re.match(r"^(.*?)\s*\(((?:strands?|Levels?)[^)]*)\)$", t)
            title, tag = (m.group(1), m.group(2)) if m else (t, "")
            key = title.split(":")[0]
            new = (key in breaks) if breaks is not None else (c["score"] == "parts" and title.startswith("Part"))
            before = ctx["total"]
            inner = self.stems(bl, ctx)
            out += '<section class="%swide"><div class="pt"><h2>%s</h2>%s</div>%s' % ("new " if new else "", inline(title), "<span>%s</span>" % esc(tag[0].upper() + tag[1:]) if tag else "", inner)
            if c["score"] == "parts" and title.startswith("Part"):
                i = n_parts.index(t)
                nxt = "Go on to Part %d." % (i + 2) if i + 1 < len(n_parts) else "This is the end. Check your work."
                got = ctx["total"] - before
                if got != 8:
                    raise ValueError("%s: %s has %d marks, not 8" % (self.slug, t, got))
                out += '<div class="foot"><span>%s</span><div>%s total <b>/ 8</b></div></div>' % (nxt, key)
            out += "</section>"
        want = set(ctx["seen"])
        extra = set(space) - want
        if extra:
            raise ValueError("%s: data/papers.yaml gives space for question(s) %s that are not on the page" % (self.slug, sorted(extra)))
        for q, mk in self.marks.items():
            if q in ctx["seen"] and c["score"] == "parts" and "**[%d]**" % mk not in self.body:
                raise ValueError("%s: question %d marks" % (self.slug, q))
        return shell(out, COL[self.crit])

    def stems(self, bl, ctx):
        """Keep a story or a table together with the question under it."""
        out, group = "", []

        def flush():
            nonlocal group
            if group:
                h = blocks_html(group, ctx)
                out_parts.append(h)
                group = []
        out_parts = []
        i = 0
        while i < len(bl):
            b = bl[i]
            if b[0] == "ol":
                nxt = bl[i + 1] if i + 1 < len(bl) else None
                take = [b] + ([nxt] if nxt and nxt[0] == "table" else [])
                beside = self.cfg.get("beside") or []
                if len(group) == 1 and group[0][0] == "p" and IMG.match(group[0][1]) and any(r in group[0][1] for r in beside):
                    m = IMG.match(group[0][1])       # the diagram goes inside its question, on the right
                    ctx["side"] = figure(m.group(2), m.group(1)).replace("<figure ", '<figure class="side" ', 1)
                    group = []
                if group:      # wrap the stem with the first question of the list
                    right = self.cfg.get("right") or []
                    group.sort(key=lambda g: 0 if g[0] == "p" and any(r in g[1] for r in right) and IMG.match(g[1]) else 1)
                    stem = blocks_html(group, ctx)
                    if group and group[0][0] == "p" and IMG.match(group[0][1]) and any(r in group[0][1] for r in right):
                        stem = stem.replace("<figure ", '<figure class="right" ', 1)
                    group = []
                    one = [("ol", b[1][:1])] + (take[1:] if len(b[1]) == 1 else [])
                    out_parts.append('<div class="stem">%s%s</div>' % (stem, blocks_html(one, ctx)))
                    if len(b[1]) > 1:
                        out_parts.append(blocks_html([("ol", b[1][1:])] + take[1:], ctx))
                else:
                    out_parts.append(blocks_html(take, ctx))
                i += len(take)
                continue
            group.append(b)
            i += 1
        flush()
        out = "".join(out_parts)
        return out

    def teacher(self):
        fm = self.fm
        out = '<div class="hd">%s</div>' % self.head(True)
        rows = [("Time", fm.get("duration", "")), ("Students need", self.cfg.get("need", "")), ("How to mark", {
            "parts": "Each question has a mark box. Add up each part, write the four totals on page 1 and use the level guide.",
            "marks": "Each question has a mark box. Add up the marks, then check the level against the rubric.",
            "strands": "Give a level for each strand with the rubric, then use best fit for the final level."}[self.cfg["score"]])]
        rows += [(m["title"], m["description"]) for m in (fm.get("teacher_moves") or [])[:3]]
        out += '<table class="glance">%s</table>' % "".join("<tr><td>%s</td><td>%s</td></tr>" % (esc(a), inline(str(b))) for a, b in rows)
        lev = dict(gp.split_sections(gp.parse_blocks(self.level_body), 2))
        mark = self.h2["Marking Guide"]
        if self.ver == "b":
            mark = mark + [("h", 3, "Finding the level")] + dict(gp.split_sections(lev["Marking Guide"], 3))["Finding the level"]
        out += "<h2>Answers and marks</h2>" + self.keyed(mark)
        out += "<h2>Rubric for this task</h2>" + blocks_html(lev["Task-Specific Rubric"])
        if fm.get("misconceptions") and self.ver == "a":
            out += "<h2>Common mistakes</h2><table><tr><th>Students may think</th><th>What to say</th></tr>%s</table>" % "".join(
                "<tr><td>%s</td><td>%s</td></tr>" % (inline(x["myth"]), inline(x["truth"])) for x in fm["misconceptions"])
        if lev.get("Teaching Notes"):
            out += "<h2>Teaching notes</h2>" + blocks_html(lev["Teaching Notes"])
        for t in self.cfg.get("teacher_break") or []:      # a heading that starts a new page, so its table is not split
            if "<h3>%s</h3>" % t not in out:
                raise ValueError("%s: no heading %r in the marking guide" % (self.slug, t))
            out = out.replace("<h3>%s</h3>" % t, '<h3 style="break-before:page">%s</h3>' % t, 1)
        return shell(out, COL[self.crit], "T")

    def keyed(self, blocks):
        """**Q4** (3 marks): ... paragraphs become an answer table: question, answer, marks."""
        out, rows = "", []

        def flush():
            nonlocal rows, out
            if rows:
                out += '<table class="key"><tr><th>Q</th><th>Answer and how to give the marks</th><th>Marks</th></tr>%s</table>' % "".join(
                    "<tr><td>%s</td><td>%s</td><td>%s</td></tr>" % tuple(r) for r in rows)
                rows = []
        buf = []

        def rest():
            nonlocal buf, out
            if buf:
                out += blocks_html(buf)
                buf = []
        for b in blocks:
            m = re.match(r"^\*\*Q(\d+)\*\* \((\d+) marks?\):\s*(.*)$", b[1], re.S) if b[0] == "p" else None
            if m:
                rest()
                rows.append([m.group(1), "<p>%s</p>" % (lambda s: s[:1].upper() + s[1:] if re.match(r"^[a-z]{2}", s) and not re.match(r"^[a-z]+\d", s) else s)(inline(m.group(3))), m.group(2)])
            elif rows and b[0] in ("ul", "table"):
                rows[-1][1] += blocks_html([b])
            else:
                flush()
                buf.append(b)
        flush()
        rest()
        return out


_cfg = None


def load():
    global _cfg
    if _cfg is None:
        with open(DATA, encoding="utf-8") as f:
            _cfg = yaml.safe_load(f)
    return _cfg


def jobs(slugs=None):
    for slug, cfg in load()["pages"].items():
        if slugs and slug not in slugs:
            continue
        yield Paper(slug, cfg)
        if cfg.get("b") is not None:
            yield Paper(slug, cfg, "b")


def paths(p):
    d = os.path.join(OUT, "b") if p.ver == "b" else OUT
    s = p.slug + ("-version-b" if p.ver == "b" else "")
    return os.path.join(d, s + "-student.pdf"), os.path.join(d, s + "-teacher.pdf")


def key(p):
    return p.slug + ("-b" if p.ver == "b" else "")


def build(slugs=None):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    from pypdf import PdfReader, PdfWriter
    os.makedirs(os.path.join(OUT, "b"), exist_ok=True)
    os.makedirs(PAGES, exist_ok=True)
    built = yaml.safe_load(open(BUILT, encoding="utf-8")) if os.path.exists(BUILT) else {}
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        pg = br.new_page()
        for p in jobs(slugs):
            counts = []
            for kind, target, src in (("Student paper", paths(p)[0], p.student()), ("Teacher copy", paths(p)[1], p.teacher())):
                with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
                    f.write(src)
                pg.goto("file://" + f.name)
                pg.evaluate("document.fonts.ready")
                foot = ('<div style="width:100%%;padding:0 1.5cm;font:8.5px Arial;color:#46545A;display:flex;justify-content:space-between"><span>%s%s · Criterion %s · %s</span>'
                        '<span>learnlattice.org · Free to copy for your classes</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>'
                        % (esc(p.name), "", p.crit, kind))
                data = pg.pdf(format="A4", print_background=True, display_header_footer=True, header_template="<span></span>", footer_template=foot,
                              margin={"top": "1.3cm", "bottom": "1.55cm", "left": "1.5cm", "right": "1.5cm"}, tagged=True)
                os.unlink(f.name)
                r = PdfReader(io.BytesIO(data))
                w = PdfWriter(clone_from=r)
                w.add_metadata({"/Title": "%s: %s" % (p.fm["title"], kind.lower()), "/Author": "LearnLattice", "/Creator": "learnlattice.org", "/Producer": "learnlattice.org",
                                "/CreationDate": "D:20260101000000Z", "/ModDate": "D:20260101000000Z"})
                with open(target, "wb") as f:
                    w.write(f)
                counts.append(len(r.pages))
            built[key(p)] = {"source": p.hash(), "student_pages": counts[0], "teacher_pages": counts[1],
                             "student_kb": round(os.path.getsize(paths(p)[0]) / 1024), "teacher_kb": round(os.path.getsize(paths(p)[1]) / 1024)}
            if p.ver == "a":
                for old in os.listdir(PAGES):
                    if re.match(re.escape(p.slug) + r"-\d+\.webp$", old):
                        os.unlink(os.path.join(PAGES, old))
                with tempfile.TemporaryDirectory() as d:
                    subprocess.run(["pdftoppm", "-r", "80", "-png", paths(p)[0], d + "/p"], check=True)
                    for i, fn in enumerate(sorted(os.listdir(d)), 1):
                        im = Image.open(os.path.join(d, fn)).convert("RGB")
                        im.resize((620, 877), Image.LANCZOS).save(os.path.join(PAGES, "%s-%d.webp" % (p.slug, i)), quality=72, method=6)
            print("gen_papers: %-55s student %d pages, teacher %d pages" % (key(p), *counts))
        br.close()
    with open(BUILT, "w", encoding="utf-8") as f:
        f.write("# Written by tools/gen_papers.py. Do not edit.\n" + yaml.safe_dump(built, sort_keys=True))


def check():
    built = yaml.safe_load(open(BUILT, encoding="utf-8")) if os.path.exists(BUILT) else {}
    bad = []
    n = 0
    for p in jobs():
        n += 1
        b = built.get(key(p)) or {}
        if b.get("source") != p.hash():
            bad.append("%s: the PDFs are out of date with the page" % key(p))
        p.student()
        p.teacher()
        files = list(paths(p)) + ([os.path.join(PAGES, "%s-%d.webp" % (p.slug, i + 1)) for i in range(b.get("student_pages", 1))] if p.ver == "a" else [])
        bad += ["%s: missing %s" % (key(p), os.path.relpath(f, ROOT)) for f in files if not os.path.exists(f)]
    import zipfile
    for slug in load()["pages"]:
        figs = len(re.findall(r"\]\(/img/papers/", gp.read_page(gp.page_path(slug))[1]))
        for f in ("%s.docx" % slug, "%s-eal.docx" % slug):
            p = os.path.join(gp.PACK_DIR, f)
            if figs and os.path.exists(p) and len([n for n in zipfile.ZipFile(p).namelist() if n.startswith("word/media/")]) < figs:
                bad.append("%s: the Word pack has lost its diagrams (use tools/gen_papers.py --word, not gen_packs.py)" % f)
    for b in bad:
        print("FAIL " + b + ". Run python3 tools/gen_papers.py")
    print("gen_papers --check: %d paper(s), %d problem(s)" % (n, len(bad)))
    return 1 if bad else 0


# --------------------------------------------------------------------------- Word pack with diagrams and answer lines

class PaperMixin:
    """Diagrams and answer lines for a Word pack; mixed into the normal writer and the EAL writer."""
    space = {}
    _student = False

    def student_part(self):
        self._student = True
        self._asked = {it["text"] for sec in self.m.student for b in sec.blocks if b[0] == "ol" for it in b[1]}
        super().student_part()
        self._student = False

    def question_spaces(self, sec):
        k = next(i for i, b in enumerate(sec.blocks) if b[0] == "ol")
        self.blocks(sec.blocks[:k], student=True)
        self.part_extras(sec)
        self.blocks(sec.blocks[k:], student=True)  # list_block below adds the space of data/papers.yaml

    def _svg_png(self, src):
        from playwright.sync_api import sync_playwright
        with open(os.path.join(ROOT, "static", src.lstrip("/")), encoding="utf-8") as f:
            s = f.read()
        w, h = (int(x) for x in re.search(r'width="(\d+)" height="(\d+)"', s).groups())
        with sync_playwright() as pw:
            br = pw.chromium.launch()
            pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=3)
            pg.set_content('<body style="margin:0">' + s)
            data = pg.screenshot(clip={"x": 0, "y": 0, "width": w, "height": h})
            br.close()
        return data, min(12.5, w / 40.0)

    def blocks(self, blocks, container=None, student=False, level_offset=0):
        run = []
        for b in blocks:
            m = IMG.match(b[1]) if b[0] == "p" else None
            if m:
                super().blocks(run, container, student, level_offset)
                run = []
                png, w = self._svg_png(m.group(2))
                self.image(png, w)
            else:
                run.append(b)
        super().blocks(run, container, student, level_offset)

    def list_block(self, b, container, depth):
        if not (self._student and depth == 0 and b[0] == "ol" and container is None):
            return super().list_block(b, container, depth)
        for it in b[1]:
            kids = [("ul", [dict(x, text="☐  " + x["text"]) for x in ch[1]]) if ch[0] == "ul" else ch for ch in it["children"]]
            spec = self.space.get(it["n"], "none") if it["text"] in self._asked else "none"
            if isinstance(spec, list):           # a), b), c): one space after each part
                spec = list(spec)
                super().list_block(("ol", [dict(it, children=[])]), container, depth)
                if SUB.match(it["text"]):
                    self.space_below(spec.pop(0))
                for ch in kids:
                    super().blocks([ch], container, True)
                    if ch[0] == "p":
                        self.doc.paragraphs[-1].paragraph_format.left_indent = self.Cm(0.75)
                    if spec and ch[0] == "p" and SUB.match(ch[1]):
                        self.space_below(spec.pop(0))
                continue
            super().list_block(("ol", [dict(it, children=kids)]), container, depth)
            self.space_below(spec)
        return None

    def space_below(self, spec):
        for one in str(spec).split(" + "):
            kind, _, arg = one.partition(" ")
            if kind == "table5" and "|" in arg:
                names, cols = (x.split(";") for x in arg.split("|"))
                self.table(cols, [[r] + [""] * (len(cols) - 1) for r in names], student=True)
                continue
            if kind in ("grid", "grid1", "axes"):
                self.image(gp.grid_png(self.width_cm - 0.4, 8.5), self.width_cm - 0.4)
                continue
            n = {"line": 1, "letters": len(arg.split()), "chain": 1, "solution": 16}.get(kind)
            if n is None:
                n = 0 if kind in ("none", "table") else int(float(arg)) if kind == "lines" else max(1, round(float(arg) / 0.9)) if kind in ("work", "blank") else 0
            for i in range(n):
                pre = arg.split()[i] + "  " if kind == "letters" else ""
                q = self.para(pre, after=0)
                q.paragraph_format.line_spacing = self.Pt(24)
                q.paragraph_format.left_indent = self.Cm(0.75)
                pPr = q._p.get_or_add_pPr()
                pPr.append(self.parse_xml('<w:pBdr %s><w:bottom w:val="single" w:sz="4" w:space="1" w:color="8C9AA0"/><w:between w:val="single" w:sz="4" w:space="1" w:color="8C9AA0"/></w:pBdr>' % self.nsdecls("w")))
            if n:
                self.para("", after=4)


class PaperDocx(PaperMixin, gp.DocxWriter):
    pass


def needs_word(slug):
    return True        # every paper: its Word pack has the same writing space as the PDF


def word(slugs=None):
    import gen_eal_packs as ge
    old, old_eal = gp.DocxWriter, ge.EalWriter

    class PaperEal(PaperMixin, old_eal):
        pass
    for slug, cfg in load()["pages"].items():
        if (slugs and slug not in slugs) or not needs_word(slug):
            continue
        PaperMixin.space = cfg.get("space") or {}
        gp.DocxWriter, ge.EalWriter = PaperDocx, PaperEal
        try:
            gp.generate(slug, set_fm=False)
            if ge.eligible(gp.read_page(gp.page_path(slug))[0]):
                ge.generate(slug)
        finally:
            gp.DocxWriter, ge.EalWriter = old, old_eal


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("slugs", nargs="*")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--word", action="store_true", help="also write the Word packs that need diagrams or answer lines")
    a = ap.parse_args()
    if a.check:
        return check()
    build(a.slugs or None)
    if a.word:
        word(a.slugs or None)
    return 0


if __name__ == "__main__":
    sys.exit(main())
