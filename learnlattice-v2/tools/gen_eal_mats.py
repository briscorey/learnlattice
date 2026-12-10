#!/usr/bin/env python3
"""Editable Word word mats for the EAL unit pages: static/downloads/eal/<unit>-word-mat.docx.

One file per unit in data/eal/units.yaml that has a word list (data/eal/terms/<unit>.yaml), built from that data
only, so the Word mat can never disagree with the page /eal/<unit>/ (layouts/eal/unit.html):

  page 1   student word mat: unit band (title, grades, big idea), tier key, then one row per word:
           an empty "Draw it" box, the word (tier colour) with its part of speech, the simple meaning,
           and an empty "My language" box for the student's own translation (translanguaging)
  page 2   teacher copy: every word in Chinese (Simplified and Traditional), Korean and Japanese,
           marked for review by a native speaker, plus three ways to use the mat

The source hash (the unit's entry in units.yaml, its terms file and this script) is stored in the docx core
properties; --check (CI) fails when a mat is missing, stale, or has no unit any more.

Usage:
  python3 tools/gen_eal_mats.py              # write every mat
  python3 tools/gen_eal_mats.py UNIT [...]   # these units
  python3 tools/gen_eal_mats.py --check      # exit 1 if any mat is missing or out of date (needs only PyYAML)
  --data DIR (default data/eal)  --out DIR (default static/downloads/eal)
Needs python-docx to write (pip install python-docx).
"""
import argparse
import hashlib
import io
import json
import os
import re
import sys
import zipfile

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA = os.path.join(ROOT, "data", "eal")
OUT = os.path.join(ROOT, "static", "downloads", "eal")
HASH_PREFIX = "learnlattice-eal-mat source="
SUFFIX = "-word-mat.docx"

TIERS = {  # same colours and names as static/css/eal-unit.css and layouts/eal/unit.html
    3: ("7B3FBF", "EFE6FB", "{Subj} word", "A technical word you mostly meet in {subj} lessons."),
    2: ("B4570C", "FBEBDC", "Everyday word, {subj} meaning", "A word you may know, with a different meaning in {subj}."),
    1: ("1F6FB2", "E3EEF8", "Academic word", "A word for thinking and writing in every subject."),
}
LANGS = [  # key, column heading, Word East Asian font, w:lang
    ("zh_hans", "简体中文", "Microsoft YaHei", "zh-CN"),
    ("zh_hant", "繁體中文", "Microsoft JhengHei", "zh-TW"),
    ("ko", "한국어", "Malgun Gothic", "ko-KR"),
    ("ja", "日本語", "Yu Gothic", "ja-JP"),
]


# --------------------------------------------------------------------------- data

def load_units(data_dir):
    path = os.path.join(data_dir, "units.yaml")
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f) or []


def terms_path(data_dir, unit_id):
    return os.path.join(data_dir, "terms", unit_id + ".yaml")


def load_terms(data_dir, unit_id):
    p = terms_path(data_dir, unit_id)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return yaml.safe_load(f) or []


def units_with_terms(data_dir):
    return [u for u in load_units(data_dir) if load_terms(data_dir, u["id"])]


def source_hash(unit, data_dir):
    h = hashlib.sha256()
    h.update(json.dumps(unit, sort_keys=True, ensure_ascii=False, default=str).encode("utf-8"))
    with open(terms_path(data_dir, unit["id"]), "rb") as f:
        h.update(f.read())
    with open(os.path.abspath(__file__), "rb") as f:
        h.update(f.read())
    return h.hexdigest()[:16]


def docx_source_hash(path):
    try:
        core = zipfile.ZipFile(path).read("docProps/core.xml").decode("utf-8")
    except (KeyError, zipfile.BadZipFile, OSError):
        return None
    m = re.search(re.escape(HASH_PREFIX) + r"([0-9a-f]+)", core)
    return m.group(1) if m else None


def grade_text(unit):
    g = unit.get("grades") or []
    if len(g) > 1:
        return "Grades %s–%s" % (g[0], g[-1])
    return "Grade %s" % g[0] if g else ""


# --------------------------------------------------------------------------- docx

class MatWriter:
    def __init__(self, unit, terms):
        from docx import Document
        from docx.enum.table import WD_TABLE_ALIGNMENT
        from docx.enum.text import WD_ALIGN_PARAGRAPH
        from docx.oxml import parse_xml
        from docx.oxml.ns import nsdecls, qn
        from docx.shared import Cm, Pt, RGBColor
        self.Cm, self.Pt, self.RGB, self.qn, self.parse_xml, self.nsdecls = Cm, Pt, RGBColor, qn, parse_xml, nsdecls
        self.CENTER, self.TCENTER = WD_ALIGN_PARAGRAPH.CENTER, WD_TABLE_ALIGNMENT.CENTER
        self.unit, self.terms = unit, terms
        self.colour = str(unit.get("colour") or "#1F6FB2").lstrip("#").upper()
        maths = unit.get("subject") == "Mathematics"
        self.subj = "maths" if maths else "science"
        self.doc = Document()
        self._setup()

    # helpers shared in spirit with tools/gen_packs.py (DocxWriter)
    def _setup(self):
        import gen_packs as gp
        self.gp = gp
        Cm, Pt, RGB = self.Cm, self.Pt, self.RGB
        sec = self.doc.sections[0]
        sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
        sec.left_margin = sec.right_margin = Cm(1.3)
        sec.top_margin = sec.bottom_margin = Cm(1.1)
        sec.header_distance = sec.footer_distance = Cm(0.6)
        self.width = 21.0 - 2.6
        normal = self.doc.styles["Normal"]
        normal.font.name = gp.FONT
        normal.font.size = Pt(10)
        normal.font.color.rgb = RGB.from_string(gp.INK)
        rpr = normal.element.get_or_add_rPr()
        rfonts = rpr.find(self.qn("w:rFonts"))
        if rfonts is None:
            rfonts = self.parse_xml('<w:rFonts %s/>' % self.nsdecls("w"))
            rpr.append(rfonts)
        for a in ("w:ascii", "w:hAnsi", "w:cs"):
            rfonts.set(self.qn(a), gp.FONT)
        normal.paragraph_format.space_after = Pt(0)
        normal.paragraph_format.line_spacing = 1.0
        cp = self.doc.core_properties
        cp.title = "%s: EAL word mat" % self.unit.get("title", self.unit["id"])
        cp.author = cp.last_modified_by = "LearnLattice"
        cp.subject = "LearnLattice EAL word mat"
        cp.language = "en-GB"
        cp.keywords = "LearnLattice, EAL, word mat, vocabulary, %s" % self.unit.get("subject", "")
        import datetime
        cp.created = cp.modified = datetime.datetime(2026, 1, 1)
        styles_el = self.doc.styles.element
        rd = styles_el.find(self.qn("w:docDefaults"))
        if rd is not None:
            r = rd.find(".//" + self.qn("w:rPr"))
            if r is not None:
                lang = r.find(self.qn("w:lang"))
                if lang is None:
                    lang = self.parse_xml('<w:lang %s/>' % self.nsdecls("w"))
                    r.append(lang)
                lang.set(self.qn("w:val"), "en-GB")

    def _shade(self, cell, fill):
        tcPr = cell._tc.get_or_add_tcPr()
        for old in tcPr.findall(self.qn("w:shd")):
            tcPr.remove(old)
        tcPr.append(self.parse_xml('<w:shd %s w:val="clear" w:color="auto" w:fill="%s"/>' % (self.nsdecls("w"), fill)))

    def _cell_border(self, cell, **edges):
        tcPr = cell._tc.get_or_add_tcPr()
        xml = "".join('<w:%s w:val="single" w:sz="%d" w:space="0" w:color="%s"/>' % (e, sz, col) for e, (sz, col) in edges.items())
        tcPr.append(self.parse_xml('<w:tcBorders %s>%s</w:tcBorders>' % (self.nsdecls("w"), xml)))

    def _table(self, rows, widths, borders="C9D3CE"):
        t = self.doc.add_table(rows=rows, cols=len(widths))
        t.alignment = self.TCENTER
        tblPr = t._tbl.tblPr
        tblPr.append(self.parse_xml('<w:tblW %s w:w="%d" w:type="dxa"/>' % (self.nsdecls("w"), int(sum(widths) * 567))))
        tblPr.append(self.parse_xml('<w:tblLayout %s w:type="fixed"/>' % self.nsdecls("w")))
        if borders:
            xml = "".join('<w:%s w:val="single" w:sz="4" w:space="0" w:color="%s"/>' % (e, borders)
                          for e in ("top", "left", "bottom", "right", "insideH", "insideV"))
        else:
            xml = "".join('<w:%s w:val="nil"/>' % e for e in ("top", "left", "bottom", "right", "insideH", "insideV"))
        tblPr.append(self.parse_xml('<w:tblBorders %s>%s</w:tblBorders>' % (self.nsdecls("w"), xml)))
        tblPr.append(self.parse_xml(
            '<w:tblCellMar %s><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/>'
            '<w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar>' % self.nsdecls("w")))
        t.autofit = False
        grid = t._tbl.tblGrid
        for gc, w in zip(grid.findall(self.qn("w:gridCol")), widths):
            gc.set(self.qn("w:w"), str(int(w * 567)))
        for row in t.rows:
            for c, w in zip(row.cells, widths):
                c.width = self.Cm(w)
        return t

    def _run(self, para, text, size=None, bold=False, italic=False, colour=None, east=None):
        r = para.add_run(text)
        r.bold, r.italic = bold, italic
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

    def _row_height(self, row, cm):
        trPr = row._tr.get_or_add_trPr()
        trPr.append(self.parse_xml('<w:trHeight %s w:val="%d" w:hRule="atLeast"/>' % (self.nsdecls("w"), int(cm * 567))))
        trPr.append(self.parse_xml('<w:cantSplit %s/>' % self.nsdecls("w")))

    def _header_row(self, row):
        trPr = row._tr.get_or_add_trPr()
        trPr.append(self.parse_xml('<w:tblHeader %s/>' % self.nsdecls("w")))

    def _tier(self, t):
        n = int(t.get("tier") or 3)
        col, tint, name, what = TIERS.get(n, TIERS[3])
        return col, tint, name.format(Subj=self.subj.capitalize(), subj=self.subj), what.format(subj=self.subj)

    def _band(self, title, sub, idea=True):
        u = self.unit
        band = self._table(1, [self.width], borders=None)
        c = band.cell(0, 0)
        self._shade(c, self.colour)
        p = c.paragraphs[0]
        self._run(p, title, size=18, bold=True, colour="FFFFFF")
        p2 = c.add_paragraph()
        self._run(p2, sub, size=9.5, bold=True, colour="FFFFFF")
        if not idea:
            return
        idea = self.doc.add_paragraph()
        idea.paragraph_format.space_before = self.Pt(6)
        idea.paragraph_format.space_after = self.Pt(4)
        self._run(idea, "Big idea: ", size=10, bold=True, colour=self.colour)
        self._run(idea, str(u.get("big_idea", "")), size=10)

    def build(self):
        u, terms = self.unit, self.terms
        g = grade_text(u)
        self._band("%s: word mat" % u.get("title"), "  ·  ".join(x for x in (u.get("subject"), g, "learnlattice.org/eal/%s/" % u["id"]) if x))
        key = self.doc.add_paragraph()
        key.paragraph_format.space_after = self.Pt(5)
        for n in (3, 2, 1):
            col, _, name, _ = self._tier({"tier": n})
            self._run(key, "■ ", size=10, colour=col)
            self._run(key, name + "     ", size=8.5, bold=True, colour=col)
        widths = [1.6, 3.9, 10.0, 2.9]
        t = self._table(len(terms) + 1, widths)
        hdr = t.rows[0]
        self._header_row(hdr)
        for c, h in zip(hdr.cells, ("Draw it", "Word", "Meaning", "My language")):
            self._shade(c, self.gp.SOFT)
            self._run(c.paragraphs[0], h, size=8.5, bold=True, colour=self.gp.MUTED)
        for i, term in enumerate(terms, 1):
            row = t.rows[i]
            self._row_height(row, 0.62)
            col, tint, _, _ = self._tier(term)
            draw, word, meaning, mine = row.cells
            self._cell_border(word, left=(24, col))
            self._shade(word, tint)
            p = word.paragraphs[0]
            self._run(p, str(term["term"]), size=10.5, bold=True, colour=col)
            if term.get("pos"):
                self._run(p, "  " + str(term["pos"]), size=7, italic=True, colour=self.gp.MUTED)
            self._run(meaning.paragraphs[0], str(term.get("def", "")), size=8.5)
        tip = self.doc.add_paragraph()
        tip.paragraph_format.space_before = self.Pt(5)
        self._run(tip, "Draw a small picture for each word. Write the word in your own language if it helps. Tick the words you can explain.",
                  size=8, italic=True, colour=self.gp.MUTED)

        # page 2: teacher copy with translations
        self.doc.add_page_break()
        self._band("Teacher copy: home-language words", "Chinese (Simplified and Traditional), Korean, Japanese  ·  %s" % u.get("title"), idea=False)
        note = self.doc.add_paragraph()
        note.paragraph_format.space_before = self.Pt(5)
        note.paragraph_format.space_after = self.Pt(5)
        self._run(note, "These are the usual school terms for each word. Please check them with a native speaker or a colleague before sharing, "
                        "and show them only when a student needs them: English stays the main language.", size=8.5, italic=True, colour=self.gp.MUTED)
        widths = [3.9] + [3.6] * 4
        t = self._table(len(terms) + 1, widths)
        hdr = t.rows[0]
        self._header_row(hdr)
        self._shade(hdr.cells[0], self.gp.SOFT)
        self._run(hdr.cells[0].paragraphs[0], "Word", size=8.5, bold=True, colour=self.gp.MUTED)
        for c, (k, head, font, lang) in zip(hdr.cells[1:], LANGS):
            self._shade(c, self.gp.SOFT)
            self._run(c.paragraphs[0], head, size=9, bold=True, colour=self.gp.MUTED, east=(font, lang))
        for i, term in enumerate(terms, 1):
            row = t.rows[i]
            self._row_height(row, 0.5)
            col, _, _, _ = self._tier(term)
            self._run(row.cells[0].paragraphs[0], str(term["term"]), size=9.5, bold=True, colour=col)
            for c, (k, head, font, lang) in zip(row.cells[1:], LANGS):
                self._run(c.paragraphs[0], str(term.get(k) or ""), size=9.5, east=(font, lang))
        how = self.doc.add_paragraph()
        how.paragraph_format.space_before = self.Pt(8)
        self._run(how, "Three ways to use the mat", size=11, bold=True, colour=self.colour)
        for line in ("Week 1: students fill “My language” and draw each picture, then keep the mat on the desk.",
                     "Week 2: fold back the “My language” column and use the English mat only.",
                     "Week 3: fold the mat so only the pictures show; students say the words, then use them in a sentence."):
            p = self.doc.add_paragraph(style="List Bullet")
            self._run(p, line, size=9.5)
        self.gp.schema_tidy(self.doc)
        return self.doc


# --------------------------------------------------------------------------- main

def generate(unit, data_dir=DATA, out_dir=OUT, quiet=False):
    sys.path.insert(0, HERE)
    import gen_packs as gp
    terms = load_terms(data_dir, unit["id"])
    doc = MatWriter(unit, terms).build()
    doc.core_properties.comments = HASH_PREFIX + source_hash(unit, data_dir)
    buf = io.BytesIO()
    doc.save(buf)
    data = gp._strip_dir_entries(buf.getvalue())
    text = gp.docx_text(data)
    bad = [s for s in ("—", "**", "<", "{{") if s in text]
    if bad:
        raise ValueError("%s: unexpected text in the word mat: %s" % (unit["id"], bad))
    missing = [t["term"] for t in terms if str(t["term"]) not in text]
    if missing:
        raise ValueError("%s: words missing from the word mat: %s" % (unit["id"], missing))
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, unit["id"] + SUFFIX)
    with open(out, "wb") as f:
        f.write(data)
    if not quiet:
        print("gen_eal_mats: wrote %s (%d words)" % (os.path.relpath(out, ROOT) if out.startswith(ROOT) else out, len(terms)))
    return out


def check(data_dir=DATA, out_dir=OUT, verbose=False):
    """List of problems (empty = every mat present and current, no orphans)."""
    problems = []
    units = units_with_terms(data_dir)
    want = set()
    for u in units:
        fn = u["id"] + SUFFIX
        want.add(fn)
        path = os.path.join(out_dir, fn)
        if not os.path.exists(path):
            problems.append("%s: missing. Run: python3 tools/gen_eal_mats.py %s" % (fn, u["id"]))
            continue
        if docx_source_hash(path) != source_hash(u, data_dir):
            problems.append("%s: out of date with data/eal (units.yaml, terms/%s.yaml or the generator). Run: python3 tools/gen_eal_mats.py %s"
                            % (fn, u["id"], u["id"]))
        elif verbose:
            print("gen_eal_mats: %s current" % fn)
    if os.path.isdir(out_dir):
        for fn in sorted(os.listdir(out_dir)):
            if fn.endswith(SUFFIX) and fn not in want:
                problems.append("%s: no unit with a word list in data/eal any more (delete it)" % fn)
    return problems


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("units", nargs="*")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--data", default=DATA)
    ap.add_argument("--out", default=OUT)
    ap.add_argument("-v", "--verbose", action="store_true")
    a = ap.parse_args(argv)
    if a.check:
        problems = check(a.data, a.out, a.verbose)
        for p in problems:
            print("gen_eal_mats --check: " + p)
        if not problems:
            print("gen_eal_mats --check: %d word mat(s) current" % len(units_with_terms(a.data)))
        return 1 if problems else 0
    units = units_with_terms(a.data)
    if a.units:
        by = {u["id"]: u for u in units}
        unknown = [x for x in a.units if x not in by]
        if unknown:
            ap.error("no unit with a word list: %s" % ", ".join(unknown))
        units = [by[x] for x in a.units]
    if not units:
        print("gen_eal_mats: no unit in %s has a word list yet; nothing to write" % os.path.relpath(a.data, ROOT))
        return 0
    for u in units:
        generate(u, a.data, a.out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
