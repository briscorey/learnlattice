#!/usr/bin/env python3
"""The site's ink icons as PNGs for the slides: python3 tools/staff_pack/icons.py OUTDIR (needs cairosvg)."""
import os, re, sys
import cairosvg

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WANT = "compass bulb puzzle checklist calendar chat flag book teacher trophy note pen hand-heart rubric question link group tick cycle stopwatch student".split()
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
src = open(ROOT + "/static/icons/ink.svg", encoding="utf-8").read()
for n in WANT:
    m = re.search(r'<symbol id="%s"([^>]*)>(.*?)</symbol>' % n, src, re.S); assert m, n
    t = "<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%s>%s</svg>" % (m[1], m[2])
    t = re.sub(r"var\(--icon-wash-o,([\d.]+)\)", "0", t)          # no wash: the circle behind gives the colour
    t = re.sub(r"var\(--art-[a-z-]+,none\)", "none", t)
    t = re.sub(r"var\(--icon-[a-z-]+,(?:var\([^)]*\)|[^()])*\)", "#1F2A2E", t).replace("currentColor", "#1F2A2E")
    assert "var(" not in t, re.findall(r"var\([^ ]*", t)[:3]
    cairosvg.svg2png(bytestring=t.encode(), write_to="%s/%s.png" % (out, n), output_width=384, output_height=384)
print(len(WANT), "icons")
