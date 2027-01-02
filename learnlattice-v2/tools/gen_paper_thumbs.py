#!/usr/bin/env python3
"""Small copies of the page pictures of the printable papers, so that a list of papers does not load the large ones.

    python3 tools/gen_paper_thumbs.py            write the copies that are new or whose picture changed, remove old ones
    python3 tools/gen_paper_thumbs.py --check    exit 1 if a copy is missing, old or too many (CI; needs no Pillow)

Source: static/img/papers/pages/<slug>-<n>.webp (620 x 877, made by tools/gen_papers.py: run this tool after it).
    static/img/papers/thumb/<slug>-1.webp    160 px wide, first page only: shown at 60 to 80 px
                                             (partials/paper-picker.html, partials/paper-sets.html, js/paper-picker.js)
    static/img/papers/mid/<slug>-<1 to 3>.webp   260 px wide: shown at 90 to 200 px
                                             (layouts/assessment/paper-set.html, partials/paper-band.html)
tools/paper_thumbs.json holds a hash of every source picture. The check compares hashes, never pixels, because two versions of
the WebP library do not write the same bytes."""
import glob
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "static", "img", "papers")
LIST = os.path.join(ROOT, "tools", "paper_thumbs.json")
KINDS = {"thumb": (160, 1, 70), "mid": (260, 3, 70)}     # folder: width, last page, WebP quality


def wanted():
    """{"thumb/<slug>-1.webp": (source path, its hash)}"""
    out = {}
    for src in sorted(glob.glob(os.path.join(IMG, "pages", "*.webp"))):
        m = re.match(r".+-(\d+)\.webp$", os.path.basename(src))
        if not m:
            continue
        with open(src, "rb") as f:
            h = hashlib.sha256(f.read()).hexdigest()[:12]
        for kind, (_, last, _q) in KINDS.items():
            if int(m.group(1)) <= last:
                out["%s/%s" % (kind, os.path.basename(src))] = (src, h)
    return out


def main():
    want = wanted()
    old = json.load(open(LIST, encoding="utf-8")) if os.path.exists(LIST) else {}
    have = {"%s/%s" % (k, os.path.basename(f)) for k in KINDS for f in glob.glob(os.path.join(IMG, k, "*.webp"))}
    stale = [k for k, (_, h) in want.items() if k not in have or old.get(k) != h]
    extra = sorted(have - set(want))
    if "--check" in sys.argv:
        bad = ["missing or old: " + k for k in stale] + ["no such paper any more: " + k for k in extra] + ["in the list only: " + k for k in sorted(set(old) - set(want))]
        if not want:
            bad.append("no page pictures found in static/img/papers/pages")
        for b in bad[:20]:
            print(b)
        if bad:
            print("%d problems. Run: python3 tools/gen_paper_thumbs.py" % len(bad))
            return 1
        print("paper thumbs: %d small copies match their pictures" % len(want))
        return 0
    from PIL import Image
    for k in KINDS:
        os.makedirs(os.path.join(IMG, k), exist_ok=True)
    for k in stale:
        w, _, q = KINDS[k.split("/")[0]]
        im = Image.open(want[k][0]).convert("RGB")
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(IMG, k), quality=q, method=6)
    for k in extra:
        os.remove(os.path.join(IMG, k))
    with open(LIST, "w", encoding="utf-8") as f:
        json.dump({k: h for k, (_, h) in sorted(want.items())}, f, indent=0)
        f.write("\n")
    for k in KINDS:
        s = [os.path.getsize(f) for f in glob.glob(os.path.join(IMG, k, "*.webp"))]
        print("%s: %d pictures, %.1f KB each, %d KB in all" % (k, len(s), sum(s) / len(s) / 1024, sum(s) // 1024))
    print("%d written, %d removed" % (len(stale), len(extra)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
