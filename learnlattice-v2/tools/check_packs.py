#!/usr/bin/env python3
"""Check the Word packs (static/downloads/packs/*.docx) against their pages.

For every content page with `pack_docx`:
  1. the value is /downloads/packs/<page slug>.docx and the file exists in static/;
  2. the file is up to date: the source hash stored in its core properties equals the
     hash of the page now (front matter without pack_docx/summary_card, body, and
     tools/gen_packs.py itself). Stale? Run: python3 tools/gen_packs.py <slug>;
  3. it has a student sheet and teacher notes, and no answer text before the teacher notes;
  4. no leftover markup (\\( $$ {{< <div ** \\frac, em dashes...) anywhere in its text;
  5. every pinned answer in data/maths_checks for that page (`expect`, and `forbid`
     entries that are plain text) agrees with the Word file too.
  6. EAL version: a page that also has `eal_unit`/`eal_units` (naming a unit with a word list in data/eal/terms/)
     has a current /downloads/packs/<slug>-eal.docx (tools/gen_eal_packs.py: same hash idea, plus the unit data,
     frames.yaml and the pictures) with the key-words page, student sheet, teacher notes and EAL appendix.
Also: no orphan .docx in static/downloads/packs without a page pointing at it (an -eal.docx needs an eligible page).

Needs only PyYAML (no python-docx, no pandoc). Exit status 1 on any failure.
Usage: python3 tools/check_packs.py [--root DIR] [-v]
"""
import argparse
import glob
import os
import re
import sys

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import check_maths as cm  # noqa: E402
import gen_eal_packs as ge  # noqa: E402
import gen_packs as gp  # noqa: E402

MARKUP = re.compile(r"[|#\\]|^\s*[-*] |\n")


def strip_md(s):
    s = str(s).replace("**", "").replace("\\$", "$")
    return re.sub(r"(?<!\w)\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"\1", s)


def pinned_for(root, page_key):
    out = []
    for f in sorted(glob.glob(os.path.join(root, "data", "maths_checks", "*.yaml"))):
        with open(f, encoding="utf-8") as fh:
            entries = yaml.safe_load(fh) or []
        for e in entries:
            if isinstance(e, dict) and e.get("page") == page_key:
                out.append((os.path.basename(f), e))
    return out


def check_page(root, path, fm, verbose=False):
    errs = []
    slug = os.path.splitext(os.path.basename(path))[0]
    rel = os.path.relpath(path, root)
    want = gp.PACK_URL.format(slug=slug)
    if fm.get("pack_docx") != want:
        errs.append("%s: pack_docx is %r, expected %r" % (rel, fm.get("pack_docx"), want))
        return errs
    docx = os.path.join(root, "static", want.lstrip("/"))
    if not os.path.exists(docx):
        return errs + ["%s: %s does not exist (run python3 tools/gen_packs.py %s)" % (rel, want, slug)]
    stored = gp.docx_source_hash(docx)
    now = gp.source_hash(path)
    if stored != now:
        errs.append("%s: %s is out of date with the page (stored %s, page %s): run python3 tools/gen_packs.py %s"
                    % (rel, want, stored, now, slug))
    text = gp.docx_text(docx)
    if "Part 1: Student sheet" not in text or "Part 2: Teacher notes" not in text:
        errs.append("%s: %s lacks the student sheet or teacher notes" % (rel, want))
    student = text.split("Part 2: Teacher notes")[0]
    for marker in ("Answer:", "Answers:", "Model answer", "mark scheme", "Mark scheme"):
        if marker in student:
            errs.append("%s: %s shows %r on the student sheet" % (rel, want, marker))
    bad = gp.leftovers_in(text)
    if bad:
        errs.append("%s: %s contains leftover markup %s" % (rel, want, bad))
    hay = (cm.normalise(text), text)
    page_key = os.path.relpath(path, os.path.join(root, "content"))[:-3].replace(os.sep, "/")
    n = 0
    for fname, e in pinned_for(root, page_key):
        exp = e.get("expect")
        if exp is not None and not MARKUP.search(str(exp)):
            n += 1
            if not cm.find(strip_md(exp), hay):
                errs.append("%s: %s is missing the pinned answer %r (%s: %s)" % (rel, want, strip_md(exp), fname, e.get("what")))
        for f in e.get("forbid") or []:
            if not MARKUP.search(str(f)) and cm.find(strip_md(f), hay):
                errs.append("%s: %s contains forbidden text %r (%s: %s)" % (rel, want, f, fname, e.get("what")))
    if verbose:
        print("  %s: %d pinned answers checked" % (slug, n))
    return errs


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--root", default=os.path.dirname(HERE))
    ap.add_argument("-v", action="store_true")
    args = ap.parse_args(argv)
    root = os.path.abspath(args.root)
    gp_content = os.path.join(root, "content")
    errs, pages, eal, referenced = [], 0, 0, set()
    for dirpath, _, files in os.walk(gp_content):
        for fn in sorted(files):
            if not fn.endswith(".md"):
                continue
            path = os.path.join(dirpath, fn)
            try:
                fm, _, _ = gp.read_page(path)
            except Exception:
                continue
            if not fm.get("pack_docx"):
                continue
            pages += 1
            referenced.add(str(fm["pack_docx"]).lstrip("/"))
            errs.extend(check_page(root, path, fm, args.v))
            if ge.eligible(fm, root) and os.path.dirname(path) == os.path.join(root, "content", "resources"):
                eal += 1
                slug = os.path.splitext(fn)[0]
                referenced.add(ge.eal_url(slug).lstrip("/"))
                errs.extend(ge.check_page(root, path, fm))
    for f in sorted(glob.glob(os.path.join(root, "static", "downloads", "packs", "*.docx"))):
        relf = os.path.relpath(f, os.path.join(root, "static")).replace(os.sep, "/")
        if relf not in referenced:
            if relf.endswith("-eal.docx"):
                errs.append("static/%s: no page with pack_docx and an eal_unit word list for it (delete it, or add eal_unit)" % relf)
            else:
                errs.append("static/%s: no page has pack_docx pointing at it (delete it or add the key)" % relf)
    for e in errs:
        print("FAIL " + e)
    print("check_packs: %d page(s) with a Word pack, %d with an EAL version, %d problem(s)" % (pages, eal, len(errs)))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
