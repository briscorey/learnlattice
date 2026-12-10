#!/usr/bin/env python3
"""Editable Word sets of the tiered sentence frames: python3 tools/gen_eal_frames.py [--check] [-v]

Reads data/eal/frames.yaml and writes, for teachers to edit and print (A4):
  static/downloads/eal/sentence-frames-science.docx   command terms tagged for MYP Sciences
  static/downloads/eal/sentence-frames-maths.docx     command terms tagged for MYP Mathematics
  static/downloads/eal/sentence-frames-genres.docx    writing genres (hypothesis, CER, Criterion D...) with
                                                      cut-out strips for the non-writing activities, and the
                                                      language of word problems
Each file stores a hash of frames.yaml + this script in its core properties (comments), so
--check (CI) fails when the data changed and the Word files were not regenerated. Output is reproducible:
fixed dates and zip timestamps.
"""
import hashlib
import io
import os
import random
import re
import sys
import zipfile

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "eal", "frames.yaml")
OUT_DIR = os.path.join(ROOT, "static", "downloads", "eal")
URL_PREFIX = "/downloads/eal/"
FILES = {
    "science": "sentence-frames-science.docx",
    "maths": "sentence-frames-maths.docx",
    "genres": "sentence-frames-genres.docx",
}
HASH_PREFIX = "learnlattice-eal-frames-source:"
FONT = "Arial"
SUBJECT_NAME = {"science": "Sciences", "maths": "Mathematics"}


def source_hash(data_path=DATA):
    h = hashlib.sha256()
    for p in (data_path, os.path.abspath(__file__)):
        with open(p, "rb") as fh:
            h.update(fh.read())
    return h.hexdigest()[:16]


def load(data_path=DATA):
    with open(data_path, encoding="utf-8") as fh:
        return yaml.safe_load(fh)


# ── docx helpers ────────────────────────────────────────────────────────────────────────────────────
def _docx():
    import docx  # python-docx
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    from docx.shared import Cm, Pt, RGBColor
    return docx, WD_ALIGN_PARAGRAPH, OxmlElement, qn, Cm, Pt, RGBColor


class Writer:
    def __init__(self, data, title, subtitle):
        docx, self.ALIGN, self.OxmlElement, self.qn, self.Cm, self.Pt, self.RGB = _docx()
        self.data = data
        self.doc = docx.Document()
        sec = self.doc.sections[0]
        sec.page_width, sec.page_height = self.Cm(21.0), self.Cm(29.7)
        for side in ("left_margin", "right_margin", "top_margin", "bottom_margin"):
            setattr(sec, side, self.Cm(1.6))
        st = self.doc.styles
        st["Normal"].font.name = FONT
        st["Normal"].font.size = self.Pt(11)
        st["Normal"].paragraph_format.space_after = self.Pt(4)
        for name, size in (("Title", 24), ("Heading 1", 17), ("Heading 2", 14), ("Heading 3", 12)):
            st[name].font.name = FONT
            st[name].font.size = self.Pt(size)
            st[name].font.color.rgb = self.RGB(0x13, 0x4E, 0x4A)
        cp = self.doc.core_properties
        cp.title = title
        cp.subject = subtitle
        cp.author = cp.last_modified_by = "LearnLattice"
        cp.language = "en-GB"
        cp.keywords = "LearnLattice, MYP, EAL, ELL, sentence frames"
        import datetime
        cp.created = cp.modified = datetime.datetime(2026, 12, 1)
        cp.revision = 1
        self.tiers = {t["tier"]: t for t in data["meta"]["tiers"]}
        self.doc.add_paragraph(title, style="Title")
        p = self.doc.add_paragraph(subtitle)
        p.runs[0].italic = True

    @staticmethod
    def hex_rgb(h):
        h = h.lstrip("#")
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

    def tint(self, h, amount):
        """Mix a #RRGGBB colour with white (amount 0 = white, 1 = colour) -> RRGGBB."""
        r, g, b = self.hex_rgb(h)
        return "%02X%02X%02X" % tuple(round(255 - (255 - c) * amount) for c in (r, g, b))

    def shade(self, cell, fill):
        tcPr = cell._tc.get_or_add_tcPr()
        shd = self.OxmlElement("w:shd")
        shd.set(self.qn("w:val"), "clear")
        shd.set(self.qn("w:color"), "auto")
        shd.set(self.qn("w:fill"), fill)
        tcPr.append(shd)

    def no_split(self, row):
        trPr = row._tr.get_or_add_trPr()
        el = self.OxmlElement("w:cantSplit")
        trPr.append(el)

    def para(self, text, bold=False, italic=False, size=None, colour=None, cell=None, style=None):
        p = cell.add_paragraph() if cell is not None else self.doc.add_paragraph(style=style)
        r = p.add_run(text)
        r.bold, r.italic = bold, italic
        if size:
            r.font.size = self.Pt(size)
        if colour:
            r.font.color.rgb = self.RGB(*self.hex_rgb(colour))
        p.paragraph_format.space_after = self.Pt(2)
        return p

    def tier_key(self):
        t = self.doc.add_table(rows=1, cols=3)
        t.style = "Table Grid"
        for i, n in enumerate((1, 2, 3)):
            tier = self.tiers[n]
            c = t.rows[0].cells[i]
            self.shade(c, self.tint(tier["colour"], [0.30, 0.18, 0.08][i]))
            c.paragraphs[0].add_run("Tier %d: %s" % (n, tier["name"])).bold = True
            self.para(tier["help"], size=9.5, cell=c)
        self.doc.add_paragraph()

    def tier_table(self, item):
        t = self.doc.add_table(rows=2, cols=3)
        t.style = "Table Grid"
        widths = (self.Cm(7.2), self.Cm(5.8), self.Cm(4.8))
        for i, n in enumerate((1, 2, 3)):
            tier = self.tiers[n]
            head = t.rows[0].cells[i]
            body = t.rows[1].cells[i]
            head.width = body.width = widths[i]
            self.shade(head, tier["colour"].lstrip("#").upper())
            r = head.paragraphs[0].add_run("%d  %s" % (n, tier["name"]))
            r.bold = True
            r.font.color.rgb = self.RGB(0xFF, 0xFF, 0xFF)
            self.shade(body, self.tint(tier["colour"], [0.16, 0.09, 0.0][i]) if i < 2 else "FFFFFF")
            vals = item["tier%d" % n]
            if n == 3:
                body.paragraphs[0].add_run("  ·  ".join(vals))
            else:
                first = True
                for v in vals:
                    p = body.paragraphs[0] if first else body.add_paragraph()
                    p.add_run(v)
                    p.paragraph_format.space_after = self.Pt(5)
                    first = False
        for row in t.rows:
            self.no_split(row)

    def models(self, item, subject=None):
        for m in item.get("models") or []:
            if subject and m["subject"] != subject:
                continue
            p = self.doc.add_paragraph()
            r = p.add_run("Model (%s): " % m["context"])
            r.bold = True
            r.font.size = self.Pt(10)
            r2 = p.add_run(m["text"])
            r2.italic = True
            r2.font.size = self.Pt(10)

    def crit_tags(self, crit):
        bits = []
        for s in ("science", "maths"):
            if s in crit:
                bits.append("%s %s" % (SUBJECT_NAME[s], ", ".join(crit[s])))
        return "Criteria: " + "; ".join(bits)

    def strips(self, act, seed):
        """Cut-out cards for a non-writing activity, mixed reproducibly."""
        if act["type"] == "order":
            cards = list(act["items"])
        else:
            cards = [x for g in act["groups"] for x in g["items"]]
        random.Random(seed).shuffle(cards)
        self.para("Try it without writing: " + act["prompt"], bold=True, size=10.5)
        if act["type"] == "sort":
            self.para("Groups: " + "  |  ".join(g["label"] for g in act["groups"]), size=10)
        t = self.doc.add_table(rows=len(cards), cols=1)
        t.style = "Table Grid"
        for row, card in zip(t.rows, cards):
            c = row.cells[0]
            c.paragraphs[0].add_run("✂  " + card).font.size = self.Pt(12)
            self.no_split(row)
        self.doc.add_paragraph()

    def save(self, path, h):
        self.doc.core_properties.comments = HASH_PREFIX + h
        buf = io.BytesIO()
        self.doc.save(buf)
        data = normalise_zip(buf.getvalue())
        bad = [s for s in ("—", "{{", "<div") if s in docx_text(data)]
        if bad:
            raise ValueError("%s: leftovers in the Word file: %s" % (path, bad))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as fh:
            fh.write(data)
        return path


def normalise_zip(data):
    """No folder entries (Word online refuses them) and fixed timestamps (reproducible files)."""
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


def docx_text(path_or_bytes):
    import html
    src = io.BytesIO(path_or_bytes) if isinstance(path_or_bytes, bytes) else path_or_bytes
    xml = zipfile.ZipFile(src).read("word/document.xml").decode("utf-8")
    out = []
    for p in re.findall(r"<w:p[ >].*?</w:p>", xml, re.S):
        out.append(html.unescape("".join(re.findall(r"<w:t(?: [^>]*)?>(.*?)</w:t>", p, re.S))))
    return "\n".join(out)


def docx_hash(path):
    core = zipfile.ZipFile(path).read("docProps/core.xml").decode("utf-8")
    m = re.search(re.escape(HASH_PREFIX) + r"([0-9a-f]+)", core)
    return m.group(1) if m else None


# ── builders ────────────────────────────────────────────────────────────────────────────────────────
def build_subject(data, subject):
    name = SUBJECT_NAME[subject]
    w = Writer(data, "MYP %s: tiered sentence frames" % name,
               "EAL / ELL support for every command term. Free from learnlattice.org/eal/sentence-frames/")
    w.para("How to use: give students the tier they need. Tier 1 is a full frame with gaps, tier 2 is a "
           "starter, tier 3 is a word box. Move students to the next tier as they grow in confidence. "
           "Edit anything: add your own topic words, or cut the tables into cards.", size=10.5)
    w.tier_key()
    crit_meta = {c["letter"]: c for c in data["meta"]["criteria"][subject]}
    w.doc.add_paragraph("Command terms by criterion", style="Heading 1")
    for L in ("A", "B", "C", "D"):
        names = [t["term"] for t in data["command_terms"] if L in (t["criteria"].get(subject) or [])]
        p = w.doc.add_paragraph()
        r = p.add_run("Criterion %s, %s: " % (L, crit_meta[L]["name"]))
        r.bold = True
        r.font.color.rgb = w.RGB(*w.hex_rgb(crit_meta[L]["colour"]))
        p.add_run(", ".join(names))
    for t in data["command_terms"]:
        if subject not in t["criteria"]:
            continue
        h = w.doc.add_paragraph(t["term"], style="Heading 2")
        h.paragraph_format.keep_with_next = True
        p = w.para("Meaning: " + t["meaning"], bold=True)
        p.paragraph_format.keep_with_next = True
        p = w.para("%s.  Tip: %s" % (w.crit_tags({subject: t["criteria"][subject]}), t["tip"]), size=9.5,
                   colour="#4A5558")
        p.paragraph_format.keep_with_next = True
        w.tier_table(t)
        w.models(t, subject)
    return w


def build_genres(data):
    w = Writer(data, "MYP science and maths writing: tiered frames and sorting cards",
               "Hypothesis, method, safety, graphs, CER conclusions, evaluation, maths reasoning, Criterion D "
               "and word problems. Free from learnlattice.org/eal/sentence-frames/")
    w.para("Each genre has three tiers of support and a non-writing option: cut out the cards and let students "
           "order or sort them before (or instead of) writing. The answer key is at the end.", size=10.5)
    w.tier_key()
    for g in data["genres"]:
        h = w.doc.add_paragraph(g["title"], style="Heading 1")
        h.paragraph_format.keep_with_next = True
        p = w.para(g["purpose"], bold=True)
        p.paragraph_format.keep_with_next = True
        p = w.para(w.crit_tags(g["criteria"]), size=9.5, colour="#4A5558")
        p.paragraph_format.keep_with_next = True
        w.tier_table(g)
        w.models(g)
        w.strips(g["activity"], g["id"])
    wp = data["word_problems"]
    w.doc.add_paragraph(wp["title"], style="Heading 1")
    w.para(wp["purpose"], bold=True)
    t = w.doc.add_table(rows=1, cols=4)
    t.style = "Table Grid"
    for c, label in zip(t.rows[0].cells, ("Operation", "Key words", "Example", "Watch out")):
        w.shade(c, "134E4A")
        r = c.paragraphs[0].add_run(label)
        r.bold = True
        r.font.color.rgb = w.RGB(0xFF, 0xFF, 0xFF)
    for op in wp["operations"]:
        row = t.add_row()
        w.no_split(row)
        c = row.cells
        w.shade(c[0], w.tint(op["colour"], 0.18))
        c[0].paragraphs[0].add_run("%s  %s" % (op["symbol"], op["label"])).bold = True
        c[1].paragraphs[0].add_run(", ".join(op["words"]))
        c[2].paragraphs[0].add_run("%s  →  %s" % (op["example"]["words"], op["example"]["maths"]))
        c[3].paragraphs[0].add_run(op["trap"])
    w.doc.add_paragraph()
    w.para("Traps to look for", bold=True)
    for tr in wp["traps"]:
        w.doc.add_paragraph(tr, style="List Bullet")
    w.strips(wp["activity"], "word-problems")
    # answer key
    w.doc.add_paragraph("Answer key", style="Heading 1")
    for g in data["genres"] + [dict(title=wp["title"], activity=wp["activity"])]:
        act = g["activity"]
        w.para(g["title"], bold=True)
        if act["type"] == "order":
            for i, x in enumerate(act["items"], 1):
                w.para("%d. %s" % (i, x), size=10)
        else:
            for grp in act["groups"]:
                w.para("%s: %s" % (grp["label"], "; ".join(grp["items"])), size=10)
    return w


def generate(data_path=DATA, out_dir=OUT_DIR, quiet=False):
    data = load(data_path)
    h = source_hash(data_path)
    out = []
    for key, fn in FILES.items():
        w = build_genres(data) if key == "genres" else build_subject(data, key)
        out.append(w.save(os.path.join(out_dir, fn), h))
        if not quiet:
            print("gen_eal_frames: wrote %s" % os.path.relpath(out[-1], ROOT))
    return out


def check(data_path=DATA, out_dir=OUT_DIR):
    """Errors when a Word file is missing or was built from an older frames.yaml / generator."""
    h = source_hash(data_path)
    errors = []
    for fn in FILES.values():
        p = os.path.join(out_dir, fn)
        if not os.path.exists(p):
            errors.append("%s is missing" % os.path.relpath(p, ROOT))
        elif docx_hash(p) != h:
            errors.append("%s is out of date with data/eal/frames.yaml" % os.path.relpath(p, ROOT))
    return errors


def main(argv):
    if "--check" in argv:
        errors = check()
        for e in errors:
            print("gen_eal_frames: ERROR " + e)
        if errors:
            print("gen_eal_frames: run python3 tools/gen_eal_frames.py and commit static/downloads/eal/")
            return 1
        print("gen_eal_frames: Word sets are current")
        return 0
    generate(quiet="-q" in argv)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
