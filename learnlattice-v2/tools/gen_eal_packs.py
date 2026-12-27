#!/usr/bin/env python3
"""EAL versions of the Word packs: static/downloads/packs/<slug>-eal.docx.

"Amplify, not simplify": the same grade-level task, word for word, with language support added alongside.
A page is eligible when it has `pack_docx` and `eal_unit: <id>` (or `eal_units: [..]`) naming a unit that has a
word list in data/eal/terms/<id>.yaml. The EAL pack is the normal pack (tools/gen_packs.py) plus:

  page 1     "Key words for this task": every unit word (headword or a family form) that appears in the
             student sheet, as picture cards with the simple meaning and an empty "My language" box
  Part 1     the student sheet, unchanged in wording and numbering, in slightly larger type with more line
             spacing; each key word is bold where it first appears; after each Part that asks students to write,
             a "Sentence help" box with tier 1 frames chosen by the Part's criterion and command terms
             (data/eal/frames.yaml), and a "Show it without writing" box where the matching writing genre has a
             sort or order activity
  Part 2     the teacher notes, then "EAL support": how to use this version, the key words in Chinese
             (Simplified and Traditional), Korean and Japanese, and the answers to the "Show it" activities

Word pictures are the inline SVG partials (layouts/partials/eal/pics/<id>.html) turned into PNG with rsvg-convert
(or headless Chromium through Playwright when rsvg-convert is missing). The source hash stored in the docx
(learnlattice-eal-pack source=...) covers the page, tools/gen_packs.py, this file, the unit entries and word
lists, frames.yaml and the pictures, so tools/check_packs.py catches a stale EAL pack.

Usage:
  python3 tools/gen_eal_packs.py               # every eligible page
  python3 tools/gen_eal_packs.py SLUG [...]    # these pages
  python3 tools/gen_packs.py --eal [SLUG...]   # the same, through the pack generator
Needs python-docx, pandoc and rsvg-convert (or Playwright) to write; eligibility and hashing need only PyYAML.
"""
import argparse
import hashlib
import io
import os
import re
import shutil
import subprocess
import sys
import tempfile

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_packs as gp  # noqa: E402

ROOT = gp.ROOT
EAL_URL = "/downloads/packs/{slug}-eal.docx"
HASH_PREFIX = "learnlattice-eal-pack source="
KEYWORDS_TITLE = "Key words for this task"
FRAMES_TITLE = "Sentence help"
SHOW_TITLE = "Show it without writing"
OTHER_EXAMPLE = "Practise the language with a different example"
APPENDIX_TITLE = "EAL support"

TIERS = {  # same colours and names as tools/gen_eal_mats.py and static/css/eal-unit.css
    3: ("7B3FBF", "F3ECFC", "{Subj} word"),
    2: ("B4570C", "FCF0E4", "Everyday word, {subj} meaning"),
    1: ("1F6FB2", "E8F1FA", "Academic word"),
}
FRAME_C, FRAME_TINT = "7B3FBF", "F6F1FD"     # tier 1 "Full frame" colour from frames.yaml
SHOW_C, SHOW_TINT = "1D9E75", "E9F7F1"
LANGS = [  # key, column heading, Word East Asian font, w:lang
    ("zh_hans", "简体中文", "Microsoft YaHei", "zh-CN"),
    ("zh_hant", "繁體中文", "Microsoft JhengHei", "zh-TW"),
    ("ko", "한국어", "Malgun Gothic", "ko-KR"),
    ("ja", "日本語", "Yu Gothic", "ja-JP"),
]
CARDS_ON_PAGE_1 = 10
PIC_PX = 256        # PNG size for a 64x64 picture (about 400 dpi at 1.6 cm)


# --------------------------------------------------------------------------- data

def _load(path, default):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f) or default


def unit_ids(fm):
    ids = []
    if fm.get("eal_unit"):
        ids.append(str(fm["eal_unit"]))
    for u in fm.get("eal_units") or []:
        ids.append(str(u))
    out = []
    for u in ids:
        if u not in out:
            out.append(u)
    return out


def terms_path(unit, root=ROOT):
    return os.path.join(root, "data", "eal", "terms", unit + ".yaml")


def units_with_terms(fm, root=ROOT):
    """The page's units that have a non-empty word list, as (unit entry, terms)."""
    all_units = {u.get("id"): u for u in _load(os.path.join(root, "data", "eal", "units.yaml"), []) if isinstance(u, dict)}
    out = []
    for uid in unit_ids(fm):
        terms = _load(terms_path(uid, root), [])
        if isinstance(terms, list) and terms:
            out.append((all_units.get(uid) or {"id": uid, "title": uid.replace("-", " ").title()}, terms))
    return out


def eligible(fm, root=ROOT):
    return bool(fm.get("pack_docx")) and bool(units_with_terms(fm, root))


def eal_url(slug):
    return EAL_URL.format(slug=slug)


def eal_path(slug, root=ROOT):
    return os.path.join(root, "static", eal_url(slug).lstrip("/"))


def pic_path(picture, root=ROOT):
    return os.path.join(root, "layouts", "partials", "eal", "pics", "%s.html" % picture)


def load_frames(root=ROOT):
    return _load(os.path.join(root, "data", "eal", "frames.yaml"), {})


def source_hash(path, root=ROOT):
    """Hash of everything the EAL pack is built from (the normal pack's sources and the EAL data)."""
    fm, _, _ = gp.read_page(path)
    h = hashlib.sha256()
    h.update(gp.source_hash(path).encode())
    h.update(b"\0" + "|".join(unit_ids(fm)).encode() + b"\0")
    with open(os.path.abspath(__file__), "rb") as f:
        h.update(f.read())
    for unit, terms in units_with_terms(fm, root):
        h.update(b"\0" + yaml.safe_dump(unit, sort_keys=True, allow_unicode=True).encode())
        with open(terms_path(unit["id"], root), "rb") as f:
            h.update(f.read())
        for pic in sorted({str(t.get("picture")) for t in terms if t.get("picture")}):
            p = pic_path(pic, root)
            h.update(b"\0" + pic.encode() + b"\0")
            if os.path.exists(p):
                with open(p, "rb") as f:
                    h.update(f.read())
    fp = os.path.join(root, "data", "eal", "frames.yaml")
    if os.path.exists(fp):
        with open(fp, "rb") as f:
            h.update(b"\0" + f.read())
    return h.hexdigest()[:16]


# --------------------------------------------------------------------------- word matching

def term_forms(t):
    forms = [str(t["term"])] + [str(x) for x in (t.get("family") or [])]
    return sorted({f.strip() for f in forms if f.strip()}, key=lambda s: (-len(s), s))


def _alt(form):
    return r"\s+".join(re.escape(w) for w in form.split())


class TermMatcher:
    """One regex for every term of the page's units, longest form first (so "cell membrane" wins over "cell").
    Same rule as layouts/partials/eal/model.html: whole word, optional plural s/es, case-insensitive."""

    def __init__(self, terms):
        self.terms = []
        seen = set()
        for t in terms:
            if t["id"] not in seen:
                seen.add(t["id"])
                self.terms.append(t)
        pairs = sorted(((f, i) for i, t in enumerate(self.terms) for f in term_forms(t)), key=lambda p: (-len(p[0]), p[0]))
        self.form_ids = [i for _, i in pairs]
        alts = "|".join("(%s)" % _alt(f) for f, _ in pairs) or "(?!)"
        self.rx = re.compile(r"(?i)(?<![A-Za-z0-9-])(?:%s)(?:s|es)?(?![A-Za-z0-9])" % alts)

    def term_of(self, m):
        for g, i in enumerate(self.form_ids, 1):
            if m.group(g) is not None:
                return self.terms[i]
        return None

    def find(self, text):
        """Terms in order of first appearance."""
        out, seen = [], set()
        for m in self.rx.finditer(text):
            t = self.term_of(m)
            if t["id"] not in seen:
                seen.add(t["id"])
                out.append(t)
        return out


def _block_text(blocks, out):
    for b in blocks:
        k = b[0]
        if k == "h":
            out.append(gp.plain(b[2]))
        elif k == "p":
            out.append(gp.plain(b[1]))
        elif k in ("ol", "ul"):
            for it in b[1]:
                out.append(gp.plain(it["text"]))
                _block_text(it["children"], out)
        elif k == "table":
            out.extend(gp.plain(c) for c in b[1])
            for r in b[2]:
                out.extend(gp.plain(c) for c in r)
        elif k == "quote":
            _block_text(b[1], out)
        elif k == "html":
            out.append(gp.html_to_md(b[1]))
    return out


def student_text(model):
    """The plain text of the student sheet (titles, task text, tables, exit ticket)."""
    out = []
    for sec in model.student:
        if sec.title:
            out.append(gp.plain(sec.title))
        _block_text(sec.blocks, out)
    for q in model.fm.get("exit_ticket") or []:
        out.append(gp.plain(str(q)))
    return "\n".join(out)


def key_terms(model, units, frames=None):
    """Unit words in the student sheet: tier 3, then 2, then 1, each in order of first appearance.
    MYP command terms (tier 1 words such as describe or compare) are left out: the Sentence help box of the
    Part that uses one explains it there."""
    commands = {str(c.get("id")) for c in (frames or {}).get("command_terms") or []}
    terms = [t for _, ts in units for t in ts
             if not (int(t.get("tier") or 3) == 1 and str(t["term"]).lower() in commands)]
    found = TermMatcher(terms).find(student_text(model))
    return sorted(found, key=lambda t: -int(t.get("tier") or 3))


# --------------------------------------------------------------------------- choosing frames for a Part

PART_TITLE = re.compile(r"^(Part\s+[A-Z0-9]+|Stretch|Extension|Challenge)\b", re.I)
CT_ALIAS = {"name": "state", "list": "state", "give": "state", "draw": "present", "plot": "present", "sketch": "present",
            "label": "identify", "work": "calculate", "find": "calculate", "write": None, "complete": None}
TEXT_CT = [(re.compile(r"\bresearch question\b", re.I), "formulate")]
# (regex on the Part title, genre id); the title decides first, then strong cues in the task text
GENRE_TITLE = [
    (r"hypothes", "hypothesis"),
    (r"safety|risk|hazard", "safety"),
    (r"valid|evaluat|improv|reliab|limitation|prediction and the method", "evaluate-method"),
    (r"\bmethod\b|procedure|plan\b", "method"),
    (r"present|graph|plot|process|trend|organise|transform", "graph-trend"),
    (r"conclu|explain the results|interpret", "conclusion"),
    (r"pattern|rule|sequence|general|nth", "maths-pattern"),
    (r"real[- ]life|context|model", "real-life-model"),
    (r"solve|expand|simplif|factoris|working|show that", "maths-step"),
]
GENRE_TEXT = [(r"\bhypothesis\b", "hypothesis"), (r"\b(draw|plot) a (line )?graph\b", "graph-trend"),
              (r"\bconclusion\b", "conclusion")]


def _items(blocks, out):
    for b in blocks:
        if b[0] == "p":
            out.append(gp.plain(b[1]))
        elif b[0] in ("ol", "ul"):
            for it in b[1]:
                out.append(gp.plain(it["text"]))
                _items(it["children"], out)
    return out


def part_criterion(sec, model):
    m = re.search(r"Criterion ([A-D])", sec.title or "")
    if m:
        return m.group(1)
    crit = model.criteria()
    return crit[0] if len(crit) == 1 else None


def command_terms(sec, frames):
    """MYP command terms that start a sentence of the Part's task text, in order."""
    by_id = {c["id"]: c for c in frames.get("command_terms") or []}
    found = []
    for text in _items(sec.blocks, []):
        text = re.sub(r"^\(?[a-h]\)\s+", "", text.strip())
        for sent in re.split(r"(?<=[.?!])\s+", text):
            w = re.match(r"[A-Za-z]+", sent.strip())
            if not w:
                continue
            word = w.group(0).lower()
            cid = CT_ALIAS.get(word, word)
            if cid in by_id and cid not in found:
                found.append(cid)
        for rx, cid in TEXT_CT:
            if rx.search(text) and cid in by_id and cid not in found:
                found.append(cid)
    cued = [c for _, c in TEXT_CT if c in found]
    return [by_id[c] for c in cued + [c for c in found if c not in cued]]


def part_genre(sec, model, frames):
    subj = "science" if model.is_science() else "maths"
    crit = part_criterion(sec, model)
    genres = {g["id"]: g for g in frames.get("genres") or []}
    title = re.sub(r"\(Criteri[^)]*\)", "", sec.title or "")
    for rx, gid in GENRE_TITLE:
        g = genres.get(gid)
        if g and subj in (g.get("subjects") or []) and re.search(rx, title, re.I):
            return g
    text = " ".join(_items(sec.blocks, []))
    for rx, gid in GENRE_TEXT:
        g = genres.get(gid)
        if g and subj in (g.get("subjects") or []) and re.search(rx, text, re.I):
            if crit is None or crit in ((g.get("criteria") or {}).get(subj) or []):
                return g
    return None


def part_support(sec, model, frames):
    """What the Sentence help box for this Part holds, or None when the Part asks for no writing."""
    q, graph = sec.box
    if not (q or graph) or not sec.title:
        return None
    if not PART_TITLE.search(sec.title) and q < 1:
        return None
    cts = command_terms(sec, frames)
    genre = part_genre(sec, model, frames)
    if genre:
        lines = list(genre.get("tier1") or [])[:4]
        starter = (genre.get("tier2") or [None])[0]
        heading = genre.get("title")
    else:
        lines = []
        for c in cts[:2]:
            lines.extend((c.get("tier1") or [])[: 2 if len(cts) > 1 else 3])
        starter = next(((c.get("tier2") or [None])[0] for c in cts if c.get("tier2")), None)
        heading = None
        if model.is_science():      # a command term's examples cover both subjects
            lines = [x for x in lines if "nth term" not in str(x)]
    if not lines:
        return None
    return {"genre": genre, "terms": cts[:3], "lines": lines, "starter": starter, "heading": heading,
            "criterion": part_criterion(sec, model), "activity": (genre or {}).get("activity")}


def activity_fit(genre, units, model):
    """Where a genre's "show it" activity comes from, judged by its worked example (frames.yaml `models`, whose url
    is the lab or task the activity is drawn from): "unit" when that url is one of the page's units' links (or the page
    itself), "subject" when the example is only from the same subject, None when neither fits."""
    if not (genre or {}).get("activity"):
        return None
    subj = "science" if model.is_science() else "maths"
    urls = {"/resources/%s/" % model.slug}
    for u, _ in units:
        for link in u.get("links") or []:
            if isinstance(link, dict) and link.get("url"):
                urls.add(str(link["url"]))
    examples = genre.get("models") or []
    if any(str(m.get("url") or "") in urls for m in examples):
        return "unit"
    if any(m.get("subject") == subj for m in examples):
        return "subject"
    return None


def example_context(genre):
    return next((str(m.get("context")) for m in genre.get("models") or [] if m.get("context")), "")


def scramble(items):
    """A fixed, never-identity order for cards (so the docx is reproducible)."""
    order = sorted(range(len(items)), key=lambda i: hashlib.sha1(items[i].encode()).hexdigest())
    if order == list(range(len(items))) and len(items) > 1:
        order = order[1:] + order[:1]
    return order


# --------------------------------------------------------------------------- pictures

def _svg_for_print(svg):
    svg = svg.replace("var(--eal-pic-bg, #fff)", "#FFFFFF").replace("var(--eal-pic-bg,#fff)", "#FFFFFF")
    svg = svg.replace("currentColor", "#" + gp.INK)
    svg = re.sub(r'\swidth="64" height="64"', ' width="%d" height="%d"' % (PIC_PX, PIC_PX), svg, count=1)
    return svg


_PNG_CACHE = {}


def pic_png(picture, root=ROOT):
    """PNG bytes for a word picture (None when the partial is missing)."""
    p = pic_path(picture, root)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        svg = _svg_for_print(f.read().strip())
    key = hashlib.sha1(svg.encode()).hexdigest()
    if key in _PNG_CACHE:
        return _PNG_CACHE[key]
    if shutil.which("rsvg-convert"):
        png = subprocess.run(["rsvg-convert", "-w", str(PIC_PX), "-h", str(PIC_PX), "-f", "png"],
                             input=svg.encode(), capture_output=True, check=True).stdout
    else:
        png = _chromium_png(svg)
    _PNG_CACHE[key] = png
    return png


def _chromium_png(svg):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": PIC_PX, "height": PIC_PX})
        pg.set_content('<html><body style="margin:0;background:transparent">%s</body></html>' % svg)
        png = pg.locator("svg").screenshot(omit_background=True)
        b.close()
    return png


# --------------------------------------------------------------------------- docx

class EalWriter(gp.DocxWriter):
    BODY_PT, LINE_SPACING, TABLE_PT, BOX_SCALE = 12, 1.3, 10.5, 1.15
    COVER_TAG = "  ·  EAL VERSION"

    def __init__(self, model, units, frames, root=ROOT):
        self.units, self.frames, self.root = units, frames, root
        self.keys = key_terms(model, units, frames)
        self.matcher = TermMatcher(self.keys)
        self.bolded = set()
        self._bolding = False
        self.show_answers = []
        self.off_topic_used = False  # at most one "different example" activity per pack
        self.subj = "science" if model.is_science() else "maths"
        super().__init__(model)
        cp = self.doc.core_properties
        cp.title = "%s (EAL version)" % model.fm.get("title", model.slug)
        cp.subject = "LearnLattice teacher pack, EAL version"

    # ---- helpers
    def run(self, p, text, size=None, bold=False, italic=False, colour=None, east=None):
        r = p.add_run(text)
        r.bold, r.italic = bold or None, italic or None
        if size:
            r.font.size = self.Pt(size)
        if colour:
            r.font.color.rgb = self.RGB.from_string(colour)
        if east:
            font, lang = east
            rpr = r._r.get_or_add_rPr()
            rpr.append(self.parse_xml('<w:rFonts %s w:eastAsia="%s"/>' % (self.nsdecls("w"), font)))
            rpr.append(self.parse_xml('<w:lang %s w:eastAsia="%s"/>' % (self.nsdecls("w"), lang)))
        return r

    def tight(self, p, after=0, before=0, line=None):
        pf = p.paragraph_format
        pf.space_after, pf.space_before = self.Pt(after), self.Pt(before)
        if line:
            pf.line_spacing = line
        return p

    def tiny(self, p):
        """An empty paragraph that takes almost no height (a cell must end with a paragraph)."""
        self.tight(p)
        pf = p.paragraph_format
        pf.line_spacing = self.Pt(2)
        pPr = p._p.get_or_add_pPr()
        pPr.append(self.parse_xml('<w:rPr %s><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>' % self.nsdecls("w")))
        return p

    def cell_border(self, cell, **edges):
        tcPr = cell._tc.get_or_add_tcPr()
        for old in tcPr.findall(self.qn("w:tcBorders")):
            tcPr.remove(old)
        xml = "".join('<w:%s w:val="%s" w:sz="%d" w:space="0" w:color="%s"/>' % (e, v[2] if len(v) > 2 else "single", v[0], v[1])
                      for e, v in edges.items())
        tcPr.append(self.parse_xml('<w:tcBorders %s>%s</w:tcBorders>' % (self.nsdecls("w"), xml)))

    def valign(self, cell, where="center"):
        tcPr = cell._tc.get_or_add_tcPr()
        tcPr.append(self.parse_xml('<w:vAlign %s w:val="%s"/>' % (self.nsdecls("w"), where)))

    def tier(self, t):
        col, tint, name = TIERS.get(int(t.get("tier") or 3), TIERS[3])
        return col, tint, name.format(Subj=self.subj.capitalize(), subj=self.subj)

    def side_box(self, colour, tint, container=None):
        """A one-cell panel with a thick left rule, like the site's callouts."""
        c = container if container is not None else self.doc
        t = c.add_table(rows=1, cols=1)
        self._widths(t, [self.width_cm])
        self._borders(t, "FFFFFF", 0, inside=False, val="nil")
        cell = t.rows[0].cells[0]
        self.cell_border(cell, left=(36, colour), top=(4, tint), bottom=(4, tint), right=(4, tint))
        self._shade(cell, tint)
        self._cell_margins(t, 110, 110, 220, 180)
        return t, cell

    def header_footer(self, section, header_text):
        super().header_footer(section, header_text + "  ·  EAL version")

    # ---- bold key words where they first appear (student sheet only, not headings)
    def heading(self, text, level, container=None):
        was, self._bolding = self._bolding, False
        try:
            return super().heading(text, level, container)
        finally:
            self._bolding = was

    def add_inline(self, p, text, size=None, colour=None, bold=False, italic=False, html_mode=False):
        if not self._bolding:
            return super().add_inline(p, text, size=size, colour=colour, bold=bold, italic=italic, html_mode=html_mode)
        for kind, t, b, i in gp.inline_tokens(text, html_mode=html_mode):
            if kind == "math":
                ph = self.parse_xml('<w:r %s><w:t>[maths]</w:t></w:r>' % self.nsdecls("w"))
                p._p.append(ph)
                self.math.append((ph, t, False))
                continue
            t = t.replace("\\", "")
            pieces = []
            if b or bold:
                for m in self.matcher.rx.finditer(t):
                    self.bolded.add(self.matcher.term_of(m)["id"])
                pieces.append((t, True))
            else:
                pos = 0
                for m in self.matcher.rx.finditer(t):
                    tid = self.matcher.term_of(m)["id"]
                    if tid in self.bolded:
                        continue
                    self.bolded.add(tid)
                    pieces.append((t[pos:m.start()], False))
                    pieces.append((m.group(0), True))
                    pos = m.end()
                pieces.append((t[pos:], False))
            for txt, bb in pieces:
                if not txt:
                    continue
                r = p.add_run(txt)
                r.bold = bb or None
                r.italic = i or italic or None
                if size:
                    r.font.size = self.Pt(size)
                if colour:
                    r.font.color.rgb = self.RGB.from_string(colour)
        return p

    def student_part(self):
        self._bolding = True
        try:
            super().student_part()
        finally:
            self._bolding = False

    # ---- page 1: key words
    def before_student(self):
        if not self.keys:
            self.doc.add_page_break()
            return
        h = self.heading(KEYWORDS_TITLE, 2)
        h.paragraph_format.space_before = self.Pt(4)
        self.tight(self.para("These words are in your task. Look at the picture and read the meaning. "
                             "Write the word in your language if it helps.", size=10.5, colour=gp.MUTED), after=3)
        key = self.tight(self.doc.add_paragraph(), after=5)
        for n in (3, 2, 1):
            if any(int(t.get("tier") or 3) == n for t in self.keys):
                col, _, name = self.tier({"tier": n})
                self.run(key, "■ ", size=10, colour=col)
                self.run(key, name + "      ", size=8.5, bold=True, colour=col)
        pic_w, gap = 1.55, 0.3
        text_w = (self.width_cm - gap) / 2 - pic_w
        widths = [pic_w, text_w, gap, pic_w, text_w]
        rows = (len(self.keys) + 1) // 2
        t = self.doc.add_table(rows=rows * 2 - 1, cols=5)
        self._borders(t, "FFFFFF", 0, inside=False, val="nil")
        self._cell_margins(t, 80, 100, 90, 90)
        self._widths(t, widths)
        for i, term in enumerate(self.keys):
            r, side = divmod(i, 2)
            row = t.rows[r * 2]
            self._no_split(row)
            pc, tc = row.cells[side * 3], row.cells[side * 3 + 1]
            self.card(pc, tc, term)
        for r in range(rows - 1):  # thin spacer rows between card rows
            sp = t.rows[r * 2 + 1]
            self._row_height(sp, 0.18, "exact")
            for c in sp.cells:
                self.tiny(c.paragraphs[0])
        tip = self.tight(self.para("", before=6), after=0)
        self.run(tip, "Bold words in the task are these key words. ", size=9.5, bold=True, colour=self.accent)
        self.run(tip, "The %s box after each part gives you sentence frames to start your answers." % FRAMES_TITLE.lower(),
                 size=9.5, colour=gp.MUTED)
        if len(self.keys) <= CARDS_ON_PAGE_1:  # the cards fit under the cover: start Part 1 on a fresh page
            self.doc.add_page_break()

    def card(self, pc, tc, term):
        col, tint, name = self.tier(term)
        for c in (pc, tc):
            self._shade(c, tint)
        self.cell_border(pc, left=(30, col), top=(4, tint), bottom=(4, tint))
        self.cell_border(tc, right=(4, tint), top=(4, tint), bottom=(4, tint))
        self.valign(pc, "center")
        self.valign(tc, "top")
        pp = self.tight(pc.paragraphs[0], line=1.0)
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        png = pic_png(str(term.get("picture") or ""), self.root)
        if png:
            pp.add_run().add_picture(io.BytesIO(png), width=self.Cm(1.3))
        p = self.tight(tc.paragraphs[0], after=1, line=1.0)
        self.run(p, str(term["term"]), size=12.5, bold=True, colour=col)
        if term.get("pos"):
            self.run(p, "   " + str(term["pos"]), size=8, italic=True, colour=gp.MUTED)
        d = self.tight(tc.add_paragraph(), after=3, line=1.05)
        self.run(d, str(term.get("def", "")), size=9.5)
        box = tc.add_table(rows=1, cols=1)
        self._widths(box, [tc.width.cm - 0.35 if tc.width else 5.0])
        self._borders(box, col, 4, inside=False, val="dashed")
        self._shade(box.rows[0].cells[0], "FFFFFF")
        self._cell_margins(box, 20, 20, 80, 80)
        self._row_height(box.rows[0], 0.62, "exact")
        lp = self.tight(box.rows[0].cells[0].paragraphs[0], line=1.0)
        self.run(lp, "My language", size=7, italic=True, colour=gp.MUTED)
        self.tiny(tc.paragraphs[-1])  # python-docx adds an empty paragraph after a nested table

    # ---- after each Part: sentence help and "show it without writing"
    def part_extras(self, sec):
        was, self._bolding = self._bolding, False
        try:
            sup = part_support(sec, self.m, self.frames)
            if sup:
                self.frames_box(sec, sup)
                fit = activity_fit(sup["genre"], self.units, self.m)
                if fit == "unit":
                    self.show_box(sec, sup)
                elif fit == "subject" and not self.off_topic_used:
                    self.off_topic_used = True
                    self.show_box(sec, sup, other=True)
        finally:
            self._bolding = was

    def frames_box(self, sec, sup):
        if self.doc.paragraphs:
            self.doc.paragraphs[-1].paragraph_format.keep_with_next = True
        t, cell = self.side_box(FRAME_C, FRAME_TINT)
        self._no_split(t.rows[0])
        p = self.tight(cell.paragraphs[0], after=3, line=1.0)
        self.run(p, FRAMES_TITLE.upper(), size=9, bold=True, colour=FRAME_C)
        bits = [b for b in (sup["heading"], "Criterion %s" % sup["criterion"] if sup["criterion"] else None) if b]
        if bits:
            self.run(p, "   ·   " + "   ·   ".join(bits), size=9, colour=gp.MUTED)
        for c in sup["terms"]:
            q = self.tight(cell.add_paragraph(), after=2, line=1.1)
            self.run(q, str(c["term"]), size=10.5, bold=True, colour=FRAME_C)
            self.run(q, " means: " + str(c.get("meaning", "")), size=10.5)
        for line in sup["lines"]:
            q = self.tight(cell.add_paragraph(), after=3, before=1, line=1.25)
            q.paragraph_format.left_indent = self.Cm(0.5)
            q.paragraph_format.first_line_indent = self.Cm(-0.5)
            q.paragraph_format.tab_stops.add_tab_stop(self.Cm(0.5))
            self.run(q, "›\t", size=11, bold=True, colour=FRAME_C)
            parts = re.split(r"(_{3,})", str(line))
            for part in parts:
                if re.fullmatch(r"_{3,}", part):
                    self.run(q, "_" * 12, size=11, colour="9A8CB0")
                elif part:
                    self.run(q, part, size=11)
        if sup["starter"]:
            q = self.tight(cell.add_paragraph(), before=3, line=1.0)
            self.run(q, "Ready for more? ", size=9, bold=True, colour=gp.MUTED)
            self.run(q, "Swap these for a starter: “%s”" % sup["starter"], size=9, italic=True, colour=gp.MUTED)
        self.para("", after=4)

    def show_box(self, sec, sup, other=False):
        """other=True: the activity's example is from another unit of the same subject: smaller, and labelled."""
        act, genre = sup["activity"], sup["genre"]
        letters = "ABCDEFGHIJKLMNOP"
        self.fs = 0.88 if other else 1.0
        t, cell = self.side_box(SHOW_C, "F3F7F5" if other else SHOW_TINT)
        self._no_split(t.rows[0])
        p = self.tight(cell.paragraphs[0], after=2, line=1.0)
        self.run(p, SHOW_TITLE.upper(), size=9, bold=True, colour=SHOW_C)
        if other:
            ctx = example_context(genre)
            self.run(p, "   ·   " + OTHER_EXAMPLE + (" (%s)" % ctx if ctx else ""), size=8.5, italic=True, colour=gp.MUTED)
        else:
            self.run(p, "   ·   practise the language first", size=9, colour=gp.MUTED)
        q = self.tight(cell.add_paragraph(), after=4, line=1.1)
        self.run(q, str(act.get("prompt", "")), size=10.5 * self.fs, bold=True)
        how = "Write the letters" if act.get("type") == "order" else "Write each letter in the right column"
        self.run(q, "  %s, or cut out the cards." % how, size=10 * self.fs, colour=gp.MUTED)
        if act.get("type") == "order":
            items = [str(x) for x in act.get("items") or []]
            order = scramble(items)
            for k, idx in enumerate(order):
                self.card_line(cell, letters[k], items[idx])
            self.show_answers.append((sec.title, genre.get("title"), "Order: " + ", ".join(
                letters[order.index(i)] for i in range(len(items)))))
            g = cell.add_table(rows=1, cols=len(items) + 1)
            self._widths(g, [2.6] + [1.2] * len(items))
            self._borders(g, "FFFFFF", 0, inside=False, val="nil")
            self._cell_margins(g, 30, 30, 60, 60)
            self._row_height(g.rows[0], 0.9, "exact")
            lp = self.tight(g.rows[0].cells[0].paragraphs[0], before=5)
            self.run(lp, "My order:", size=10.5, bold=True, colour=SHOW_C)
            for c in g.rows[0].cells[1:]:
                self.cell_border(c, top=(8, SHOW_C), bottom=(8, SHOW_C), left=(8, SHOW_C), right=(8, SHOW_C))
                self._shade(c, "FFFFFF")
            self.tiny(cell.paragraphs[-1])
        else:
            groups = act.get("groups") or []
            cards = [(str(it), gi) for gi, g in enumerate(groups) for it in g.get("items") or []]
            order = scramble([c for c, _ in cards])
            for k, idx in enumerate(order):
                self.card_line(cell, letters[k], cards[idx][0])
            ans = []
            for gi, g in enumerate(groups):
                ans.append("%s: %s" % (g.get("label"), ", ".join(letters[k] for k, idx in enumerate(order) if cards[idx][1] == gi)))
            self.show_answers.append((sec.title, genre.get("title"), "; ".join(ans)))
            n = len(groups)
            avail = self.width_cm - 0.9
            g = cell.add_table(rows=2, cols=n)
            self._widths(g, [avail / n] * n)
            self._borders(g, SHOW_C, 6)
            self._cell_margins(g, 50, 50, 80, 80)
            self._repeat_header(g.rows[0])
            for gi, grp in enumerate(groups):
                hc = g.rows[0].cells[gi]
                self._shade(hc, SHOW_C)
                self.run(self.tight(hc.paragraphs[0], line=1.0), str(grp.get("label", "")), size=9.5, bold=True, colour="FFFFFF")
                self._shade(g.rows[1].cells[gi], "FFFFFF")
            self._row_height(g.rows[1], 1.3, "atLeast")
            self.tiny(cell.paragraphs[-1])
        self.para("", after=4)

    def card_line(self, cell, letter, text):
        q = self.tight(cell.add_paragraph(), after=2, line=1.1)
        q.paragraph_format.left_indent = self.Cm(0.8)
        q.paragraph_format.first_line_indent = self.Cm(-0.8)
        q.paragraph_format.tab_stops.add_tab_stop(self.Cm(0.8))
        self.run(q, " %s \t" % letter, size=10 * getattr(self, "fs", 1.0), bold=True, colour=SHOW_C)
        self.run(q, text, size=10.5 * getattr(self, "fs", 1.0))

    # ---- teacher appendix
    def after_teacher(self):
        self.heading(APPENDIX_TITLE, 2)
        self.para("This EAL version keeps the task exactly as it is: the same questions, numbers and criteria. It adds "
                  "language alongside (amplify, not simplify): the key words with pictures on page 1, the key words in bold "
                  "where they first appear, and a %s box after each part. The frames are tier 1 (full sentence frames). "
                  "As students grow, replace them with tier 2 starters, then tier 3 word boxes: all three tiers for every "
                  "command term are at learnlattice.org/eal/sentence-frames/." % FRAMES_TITLE.lower(), size=10.5)
        mats = ["learnlattice.org/downloads/eal/%s-word-mat.docx" % u["id"] for u, _ in self.units
                if os.path.exists(os.path.join(self.root, "static", "downloads", "eal", "%s-word-mat.docx" % u["id"]))]
        if mats:
            self.para("Word mat for the whole unit (Word): " + "; ".join(mats) + ".", size=10.5)
        if self.keys:
            self.heading("Key words in four languages", 3)
            self.para("Headwords only, as used in school textbooks in mainland China, Taiwan and Hong Kong, South Korea and Japan. "
                      "Offer them when a student needs them: English stays the main language."
                      + (" Not yet checked by a native-speaking teacher." if any(t.get("review") for t in self.keys) else ""),
                      size=9.5, colour=gp.MUTED, italic=True)
            widths = [4.0] + [(self.width_cm - 4.0) / 4] * 4
            t = self.doc.add_table(rows=len(self.keys) + 1, cols=5)
            t.style = self.doc.styles["Table Grid"]
            self._borders(t, gp.LINE, 4)
            self._cell_margins(t, 50, 50, 100, 100)
            self._widths(t, widths)
            hdr = t.rows[0]
            self._repeat_header(hdr)
            self._shade(hdr.cells[0], self.accent)
            self.run(self.tight(hdr.cells[0].paragraphs[0]), "Word", size=10, bold=True, colour="FFFFFF")
            for c, (k, head, font, lang) in zip(hdr.cells[1:], LANGS):
                self._shade(c, self.accent)
                self.run(self.tight(c.paragraphs[0]), head, size=10, bold=True, colour="FFFFFF", east=(font, lang))
            for i, term in enumerate(self.keys, 1):
                row = t.rows[i]
                self._no_split(row)
                col, _, _ = self.tier(term)
                if i % 2 == 0:
                    for c in row.cells:
                        self._shade(c, gp.SOFT)
                self.run(self.tight(row.cells[0].paragraphs[0]), str(term["term"]), size=10.5, bold=True, colour=col)
                for c, (k, head, font, lang) in zip(row.cells[1:], LANGS):
                    self.run(self.tight(c.paragraphs[0]), str(term.get(k) or ""), size=10.5, east=(font, lang))
            self.para("", after=2)
            notes = [t for t in self.keys if t.get("note")]
            if notes:
                for term in notes:
                    p = self.para("", style="List Bullet", after=1)
                    self.run(p, str(term["term"]) + ": ", size=9.5, bold=True)
                    for txt, east in _split_cjk(str(term["note"])):
                        self.run(p, txt, size=9.5, colour=gp.MUTED, east=east)
        if self.show_answers:
            self.heading("Show it without writing: answers", 3)
            for title, gtitle, ans in self.show_answers:
                p = self.para("", style="List Bullet", after=1)
                self.run(p, "%s (%s): " % (title, gtitle), bold=True, size=10.5)
                self.run(p, ans, size=10.5)


def _split_cjk(text):
    """Runs of a note with an East Asian font hint on the CJK parts."""
    out = []
    for m in re.finditer(r"([぀-ヿ㐀-鿿가-힯豈-﫿]+)|([^぀-ヿ㐀-鿿가-힯豈-﫿]+)", text):
        if m.group(1):
            s = m.group(1)
            if re.search(r"[가-힯]", s):
                out.append((s, ("Malgun Gothic", "ko-KR")))
            elif re.search(r"[぀-ヿ]", s):
                out.append((s, ("Yu Gothic", "ja-JP")))
            else:
                out.append((s, ("Microsoft YaHei", "zh-CN")))
        else:
            out.append((m.group(2), None))
    return out


# --------------------------------------------------------------------------- main

def generate(slug, out_dir=None, quiet=False, root=ROOT):
    path = gp.page_path(slug, root)
    out_dir = out_dir or os.path.join(root, "static", "downloads", "packs")
    fm, body, _ = gp.read_page(path)
    units = units_with_terms(fm, root)
    if not units:
        raise ValueError("%s: no EAL word list (needs eal_unit naming a unit with data/eal/terms/<unit>.yaml)" % slug)
    model = gp.PackModel(slug, fm, body)
    if not model.student:
        raise ValueError("%s: no student task section found" % slug)
    w = EalWriter(model, units, load_frames(root), root)
    doc = w.build()
    doc.core_properties.comments = HASH_PREFIX + source_hash(path, root)
    doc.core_properties.keywords = "LearnLattice, MYP, EAL, %s" % ", ".join(map(str, fm.get("tags") or []))
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, slug + "-eal.docx")
    buf = io.BytesIO()
    doc.save(buf)
    data = gp._strip_dir_entries(buf.getvalue())
    bad = gp.leftovers_in(gp.docx_text(data))
    if bad:
        raise ValueError("%s: leftover markup in the EAL Word file: %s" % (slug, bad))
    with open(out, "wb") as f:
        f.write(data)
    if not quiet:
        print("gen_eal_packs: wrote %s (%d key words)" % (os.path.relpath(out, root), len(w.keys)))
    return out


def eligible_pages(root=ROOT):
    out = []
    for p, fm in gp.pages_with_pack(root):
        if os.path.dirname(p) == os.path.join(root, "content", "resources") and eligible(fm, root):
            out.append((p, fm))
    return out


def docx_source_hash(path):
    import zipfile
    core = zipfile.ZipFile(path).read("docProps/core.xml").decode("utf-8")
    m = re.search(re.escape(HASH_PREFIX) + r"([0-9a-f]+)", core)
    return m.group(1) if m else None


def check_page(root, path, fm):
    """Problems with one eligible page's EAL pack (used by tools/check_packs.py)."""
    slug = os.path.splitext(os.path.basename(path))[0]
    rel = os.path.relpath(path, root)
    want = eal_url(slug)
    f = eal_path(slug, root)
    if not os.path.exists(f):
        return ["%s: has pack_docx and eal_unit but %s does not exist (run python3 tools/gen_packs.py %s)" % (rel, want, slug)]
    errs = []
    stored, now = docx_source_hash(f), source_hash(path, root)
    if stored != now:
        errs.append("%s: %s is out of date (stored %s, now %s): run python3 tools/gen_packs.py %s" % (rel, want, stored, now, slug))
    text = gp.docx_text(f)
    for must in (KEYWORDS_TITLE, "Part 1: Student sheet", "Part 2: Teacher notes", APPENDIX_TITLE):
        if must not in text:
            errs.append("%s: %s lacks %r" % (rel, want, must))
    student = text.split("Part 2: Teacher notes")[0]
    for marker in ("Answer:", "Answers:", "Model answer", "mark scheme", "Mark scheme"):
        if marker in student:
            errs.append("%s: %s shows %r on the student sheet" % (rel, want, marker))
    bad = gp.leftovers_in(text)
    if bad:
        errs.append("%s: %s contains leftover markup %s" % (rel, want, bad))
    return errs


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("slugs", nargs="*", help="resource slugs (default: every eligible page)")
    ap.add_argument("--out", default=None)
    ap.add_argument("--root", default=ROOT)
    args = ap.parse_args(argv)
    root = os.path.abspath(args.root)
    slugs = args.slugs or [os.path.splitext(os.path.basename(p))[0] for p, _ in eligible_pages(root)]
    for s in slugs:
        generate(s, out_dir=args.out, root=root)
    if not slugs:
        print("gen_eal_packs: no page has both pack_docx and an eal_unit with a word list")
    return 0


if __name__ == "__main__":
    sys.exit(main())
