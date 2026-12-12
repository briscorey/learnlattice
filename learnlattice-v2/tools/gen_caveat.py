#!/usr/bin/env python3
"""Split the Caveat handwriting font into two unicode-range subsets (PERF-10): python3 tools/gen_caveat.py

Source: static/fonts/caveat-latin-wght-normal.woff2 (fontsource Latin, wght 400-700; also used by the image tools
gen_og.py, gen_pins.py, lab-images.py). Outputs:
  static/fonts/caveat-core-wght-normal.woff2   basic Latin and the usual punctuation: what nearly every page needs
  static/fonts/caveat-ext-wght-normal.woff2    the rest of the source's characters (accented letters, symbols);
                                               browsers fetch it only on a page that uses one of them
Every glyph, alternate (calt) and the weight axis are kept, so text looks exactly as before; TrueType hinting is
dropped (no effect at these display sizes). The unicode-range lines in static/css/fonts.css must equal CORE / the
rest: this script prints both. Needs fontTools and brotli.
"""
import os

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "static", "fonts", "caveat-latin-wght-normal.woff2")
CORE = [(0x20, 0x7E), (0xA0, 0xA0), (0xB0, 0xB0), (0xB7, 0xB7), (0xD7, 0xD7), (0x2013, 0x2014), (0x2018, 0x201A), (0x201C, 0x201E), (0x2022, 0x2022),
        (0x2026, 0x2026), (0x2032, 0x2033), (0x2039, 0x203A), (0x2212, 0x2212)]


def ranges(cps):
    cps, out = sorted(cps), []
    for c in cps:
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ",".join("U+%X" % a if a == b else "U+%X-%X" % (a, b) for a, b in out)


def write(cps, name):
    f = TTFont(SRC)
    o = subset.Options()
    o.layout_features = ["*"]
    o.hinting = False
    o.name_IDs = ["*"]
    o.name_languages = ["*"]
    o.notdef_outline = True
    o.flavor = "woff2"
    s = subset.Subsetter(o)
    s.populate(unicodes=cps)
    s.subset(f)
    out = os.path.join(ROOT, "static", "fonts", name)
    f.flavor = "woff2"
    f.save(out)
    print("%-32s %6d bytes  %d glyphs  unicode-range:%s" % (name, os.path.getsize(out), f["maxp"].numGlyphs, ranges(cps)))


def main():
    have = set(TTFont(SRC).getBestCmap())
    core = {c for a, b in CORE for c in range(a, b + 1)} & have
    write(core, "caveat-core-wght-normal.woff2")
    write(have - core - {0x0, 0xD}, "caveat-ext-wght-normal.woff2")


if __name__ == "__main__":
    main()
