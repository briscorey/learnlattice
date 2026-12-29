#!/usr/bin/env python3
"""Word packs for lessons that have diagrams in the text (![...](/img/papers/x.svg)) and are not assessment papers.

    python3 tools/gen_picture_packs.py [SLUG...]    write the packs (normal and EAL) with the diagrams inside
    python3 tools/gen_picture_packs.py --stale      rewrite every out-of-date pack on the site with the right builder
    python3 tools/gen_picture_packs.py --check      exit 1 if a pack has lost its diagrams, or a paper its writing lines

tools/gen_packs.py writes the picture description as text, so use this file for these lessons. Assessment papers
(data/papers.yaml) also need writing space: use tools/gen_papers.py --word for those.
"""
import os
import re
import sys
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_eal_packs as ge  # noqa: E402
import gen_packs as gp  # noqa: E402
import gen_papers as pa  # noqa: E402


class Pictures:
    """Draws a paragraph that is only a diagram as a picture; everything else is the normal writer."""

    def blocks(self, blocks, container=None, student=False, level_offset=0):
        run = []
        for b in blocks:
            m = pa.IMG.match(b[1]) if b[0] == "p" else None
            if not m:
                run.append(b)
                continue
            super().blocks(run, container, student, level_offset)
            run = []
            png, width = pa.PaperMixin._svg_png(self, m.group(2))
            self.image(png, width)
        super().blocks(run, container, student, level_offset)


class Pack(Pictures, gp.DocxWriter):
    pass


class EalPack(Pictures, ge.EalWriter):
    pass


def lessons():
    """{slug: number of diagrams} for every lesson with a Word pack and diagrams that is not a paper."""
    papers = pa.load()["pages"]
    out = {}
    for path, _ in gp.pages_with_pack():
        slug = os.path.basename(path)[:-3]
        n = len(re.findall(r"^!\[.*\]\(/img/papers/", gp.read_page(path)[1], re.M))
        if n and slug not in papers:
            out[slug] = n
    return out


def check():
    bad = []
    todo = lessons()
    for slug, n in todo.items():
        for f in (slug + ".docx", slug + "-eal.docx"):
            p = os.path.join(gp.PACK_DIR, f)
            if not os.path.exists(p):
                continue
            z = zipfile.ZipFile(p)
            text = gp.docx_text(p)
            if len([x for x in z.namelist() if x.startswith("word/media/")]) < n or re.search(r"(?m)^!\S", text):
                bad.append(f)
    lines = 0
    for slug, cfg in pa.load()["pages"].items():       # papers: the writing lines of data/papers.yaml must be there
        if not re.search(r"\b(lines?|work|letters|chain|solution)\b", str(cfg.get("space") or "")):
            continue
        for f in (slug + ".docx", slug + "-eal.docx"):
            p = os.path.join(gp.PACK_DIR, f)
            if os.path.exists(p) and "<w:pBdr>" not in zipfile.ZipFile(p).read("word/document.xml").decode():
                print("FAIL %s: the Word pack has lost its writing lines. Run python3 tools/gen_papers.py --word %s" % (f, slug))
                lines += 1
    for f in bad:
        print("FAIL %s: the Word pack has lost its diagrams. Run python3 tools/gen_picture_packs.py" % f)
    print("gen_picture_packs --check: %d lesson(s), %d problem(s)" % (len(todo), len(bad) + lines))
    return 1 if bad or lines else 0


def stale():
    """Rewrite each out-of-date pack: papers with gen_papers, lessons with diagrams here, the others with gen_packs."""
    papers, pics, n = pa.load()["pages"], lessons(), 0
    for path, fm in gp.pages_with_pack():
        slug = os.path.basename(path)[:-3]
        main_f, eal_f = os.path.join(gp.PACK_DIR, slug + ".docx"), ge.eal_path(slug, gp.ROOT)
        old_main = not os.path.exists(main_f) or gp.docx_source_hash(main_f) != gp.source_hash(path)
        old_eal = ge.eligible(fm) and (not os.path.exists(eal_f) or ge.docx_source_hash(eal_f) != ge.source_hash(path, gp.ROOT))
        if not (old_main or old_eal):
            continue
        n += 1
        keep = None if old_main else open(main_f, "rb").read()   # an up-to-date normal pack stays byte for byte the same
        if slug in papers:
            pa.word([slug])
        elif slug in pics:
            main([slug])
        else:
            gp.main([slug])
        if keep is not None:
            with open(main_f, "wb") as f:
                f.write(keep)
    print("gen_picture_packs --stale: %d page(s) rewritten" % n)
    return 0


def main(argv):
    if "--check" in argv:
        return check()
    if "--stale" in argv:
        return stale()
    old = gp.DocxWriter, ge.EalWriter
    for slug in lessons():
        if argv and slug not in argv:
            continue
        gp.DocxWriter, ge.EalWriter = Pack, EalPack
        try:
            gp.generate(slug, set_fm=False)
            if ge.eligible(gp.read_page(gp.page_path(slug))[0]):
                ge.generate(slug)
        finally:
            gp.DocxWriter, ge.EalWriter = old
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
