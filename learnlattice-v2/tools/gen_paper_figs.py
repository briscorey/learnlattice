#!/usr/bin/env python3
"""Diagrams for the printable assessment papers (static/img/papers/*.svg).

    python3 tools/gen_paper_figs.py            write every diagram
    python3 tools/gen_paper_figs.py --check    exit 1 if one is stale or missing (CI)

Ink lines with light tints, so they stay clear on a black and white printer. Used by the page (an image) and by the
PDF and Word papers (tools/gen_papers.py puts the SVG inline). Numbers in a diagram come from the question text.
"""
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "static", "img", "papers")
INK = "#1F2A2E"
F = "font-family=\"'Atkinson Hyperlegible',Arial,sans-serif\""


def svg(w, h, body):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d"><rect width="%d" height="%d" fill="#fff"/>'
            '<g stroke="%s" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">%s</g></svg>\n' % (w, h, w, h, w, h, INK, body))


def text(x, y, s, size=20, anchor="middle", weight=400, italic=False, fill=INK):
    s = s.replace("&", "&amp;").replace("<", "&lt;")
    return '<text x="%g" y="%g" %s font-size="%g" text-anchor="%s" font-weight="%d"%s fill="%s" stroke="none">%s</text>' % (
        x, y, F, size, anchor, weight, ' font-style="italic"' if italic else "", fill, s)


def rect(x, y, w, h, fill="none", rx=0, extra=""):
    return '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="%s" %s/>' % (x, y, w, h, rx, fill, extra)


def label(x1, y1, x2, y2, s):
    """A leader line from a part (x1, y1) to a lettered circle at (x2, y2)."""
    return ('<path d="M%g %gL%g %g" stroke-width="1.8"/><circle cx="%g" cy="%g" r="3.4" fill="%s" stroke="none"/>'
            '<circle cx="%g" cy="%g" r="15" fill="#fff" stroke-width="2"/>' % (x1, y1, x2, y2, x1, y1, INK, x2, y2)) + text(x2, y2 + 7, s, 19, weight=700)


def rectangle(side):
    b = rect(70, 34, 250, 110, "#EFE6FB")
    b += text(195, 26, "(x + %d) cm" % side, 20) + text(334, 95, "x cm", 20, "start")
    return svg(410, 162, b)


def stick_dots(pts):
    return "".join('<circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/>' % (x, y, INK) for x, y in sorted(set((round(x, 1), round(y, 1)) for x, y in pts)))


def hexagons():
    r = 26
    w = r * math.sqrt(3)
    b, x0 = "", 34
    for n in (1, 2, 3):
        pts = []
        for i in range(n):
            cx, cy = x0 + w / 2 + i * w, 58
            p = [(cx + r * math.sin(math.radians(60 * k)), cy - r * math.cos(math.radians(60 * k))) for k in range(6)]
            pts += p
            b += '<path d="M%sZ" fill="%s"/>' % ("L".join("%.1f %.1f" % q for q in p), "#EFE6FB")
        b += stick_dots(pts) + text(x0 + n * w / 2, 118, "Shape %d" % n, 17)
        x0 += n * w + 52
    return svg(int(x0 - 52 + 34), 132, b)


def pentagons():
    s = 42
    b, x0 = "", 34
    for n in (1, 2, 3):
        pts = []
        for i in range(n):
            x = x0 + i * s
            p = [(x, 88), (x + s, 88), (x + s, 88 - s), (x + s / 2, 88 - s - 24), (x, 88 - s)]
            pts += p
            b += '<path d="M%sZ" fill="%s"/>' % ("L".join("%.1f %.1f" % q for q in p), "#E3EEF8")
        b += stick_dots(pts) + text(x0 + n * s / 2, 118, "Shape %d" % n, 17)
        x0 += n * s + 60
    return svg(int(x0 - 60 + 34), 132, b)


def pyramid(a, c, top):
    w, h = 92, 46
    b = ""
    for row, vals in enumerate(([str(top)], ["", ""], [str(a), "x", str(c)])):
        for i, v in enumerate(vals):
            x, y = 20 + (2 - row) * w / 2 + i * w, 12 + row * h
            b += rect(x, y, w, h, ["#FCE4F0", "#fff", "#EFE6FB"][row])
            if v:
                b += text(x + w / 2, y + 31, v, 23, weight=700, italic=(v == "x"))
    return svg(316, 162, b)


def tank():
    b = rect(70, 70, 250, 150, "#fff", 4) + rect(71.4, 172, 247.2, 46.6, "#CFE4F6", 0, 'stroke="none"')
    b += '<path d="M71 172q15 -7 31 0t31 0t31 0t31 0t31 0t31 0t31 0t30 0" stroke="#1F6FB2"/>'
    b += '<path d="M20 28h150v22h-22v-6H20z" fill="#D9DFE1"/><path d="M80 28v-12M64 14h32"/>'
    b += '<path d="M159 56v110" stroke="#1F6FB2" stroke-width="4" stroke-dasharray="9 7"/>'
    b += text(186, 44, "4 litres every minute", 18, "start") + text(195, 203, "6 litres to start", 18)
    b += '<path d="M104 218q-6 -22 4 -40M112 218q8 -16 4 -34M286 218q-6 -20 4 -38M294 218q8 -12 6 -30" stroke="#2E7A4C"/>'
    return svg(390, 234, b)


def chloroplast(x, y, rot=0):
    return ('<g transform="translate(%g %g) rotate(%g)"><ellipse rx="19" ry="11" fill="#CBE8C6"/>'
            '<path d="M-9 -4v8M-3 -6v12M3 -6v12M9 -4v8" stroke-width="1.6"/></g>' % (x, y, rot))


def mito(x, y, rot=0, s=1.0):
    return ('<g transform="translate(%g %g) rotate(%g) scale(%g)"><ellipse rx="22" ry="11" fill="#FBDCC8"/>'
            '<path d="M-15 0l5 -6l5 11l5 -11l5 11l5 -11l5 7" stroke-width="1.6"/></g>' % (x, y, rot, s))


def leaf_cell():
    b = rect(90, 22, 320, 206, "#DDEBC9", 16, 'stroke-width="7"') + rect(98, 30, 304, 190, "#F7FBF0", 11, 'stroke-width="2"')
    b += '<path d="M176 74q74 -22 150 0q26 52 0 104q-76 20 -150 0q-26 -52 0 -104z" fill="#E3F1FA"/>'
    b += '<circle cx="132" cy="122" r="25" fill="#D8C8EE"/><circle cx="138" cy="118" r="7" fill="%s" stroke="none"/>' % INK
    for x, y, a in ((140, 55, -20), (215, 48, 0), (300, 48, 5), (374, 74, 70), (374, 165, 80), (300, 201, 0), (215, 202, 0), (140, 196, 20)):
        b += chloroplast(x, y, a)
    b += label(408, 38, 462, 34, "P") + label(384, 160, 462, 150, "Q") + label(120, 132, 38, 150, "R") + label(250, 126, 462, 92, "S")
    return svg(500, 250, b)


def animal_cell():
    b = '<path d="M250 24c86 -10 158 32 156 98c-2 70 -74 112 -158 106c-90 -4 -158 -44 -154 -108c4 -58 70 -90 156 -96z" fill="#FDF1E6" stroke-width="3"/>'
    b += '<circle cx="228" cy="122" r="42" fill="#D8C8EE"/><circle cx="238" cy="116" r="11" fill="%s" stroke="none"/>' % INK
    for x, y, a in ((330, 84, 25), (326, 172, -20), (150, 82, -40), (158, 178, 30)):
        b += mito(x, y, a)
    b += label(388, 72, 462, 36, "P") + label(340, 168, 462, 190, "Q") + label(208, 132, 40, 130, "R") + label(300, 128, 462, 112, "S")
    return svg(500, 250, b)


def root_hair():
    b = '<path d="M60 30H150V84C230 84 330 74 414 92C428 96 428 112 414 114C330 112 230 118 150 120V176H60Z" fill="#F7FBF0" stroke-width="4"/>'
    b += '<path d="M76 46h58v44c60 6 120 -2 190 4c-70 8 -130 6 -190 14v14h-58z" fill="#E3F1FA" stroke-width="1.8"/>'
    b += '<circle cx="106" cy="154" r="14" fill="#D8C8EE"/><circle cx="109" cy="152" r="4" fill="%s" stroke="none"/>' % INK
    for x, y, r in ((200, 52, 15), (262, 40, 19), (330, 50, 14), (392, 58, 18), (208, 154, 18), (276, 150, 14), (340, 156, 20), (404, 146, 14), (452, 104, 15)):
        b += '<ellipse cx="%g" cy="%g" rx="%g" ry="%g" fill="#E9E2D6" stroke-width="1.8"/>' % (x, y, r * 1.25, r)
    b += text(105, 200, "root", 17) + text(330, 200, "soil", 17)
    return svg(490, 212, b)


def nerve_cell():
    b = '<path d="M92 104c-22 -8 -40 -30 -62 -50c26 12 48 26 70 24c4 -20 -2 -40 -10 -62c16 20 28 38 34 54c16 -4 26 -20 44 -42c-10 26 -18 44 -20 58c14 8 30 10 48 12h196v12h-196c-20 2 -36 8 -50 18c4 14 12 28 26 44c-20 -12 -34 -26 -44 -32c-10 12 -14 30 -24 52c2 -26 4 -46 -2 -60c-20 0 -42 14 -70 30c22 -24 44 -42 60 -58z" fill="#FDF1E6" stroke-width="2.6"/>'
    b += '<circle cx="118" cy="104" r="15" fill="#D8C8EE"/><circle cx="122" cy="102" r="4.5" fill="%s" stroke="none"/>' % INK
    b += '<path d="M392 104q24 -8 40 -34M410 96q26 -4 48 -12M392 104q28 4 62 6M402 106q24 10 46 30M392 106q14 18 24 40"/>'
    for x, y in ((432, 70), (458, 84), (454, 110), (448, 136), (416, 146)):
        b += '<circle cx="%d" cy="%d" r="5" fill="#fff" stroke-width="2"/>' % (x, y)
    return svg(490, 212, b)


def cubes(sides):
    u, b, x0, base = 30, "", 40, 40 + 30 * max(sides) + 14 * max(sides) * .62
    H = int(base + 44)
    for n in sides:
        s, d = u * n, u * n * .42
        x, y = x0, base - s
        b += '<path d="M%g %gh%gv%gh-%gz" fill="#fff"/><path d="M%g %gl%g -%gh%gl-%g %gz" fill="#E3EEF8"/><path d="M%g %gl%g -%gv%gl-%g %gz" fill="#CFE0F0"/>' % (
            x, y, s, s, s, x, y, d, d * .62, s, d, d * .62, x + s, y, d, d * .62, s, d, d * .62)
        for k in range(1, n):
            o = k * u
            b += ('<path stroke-width="1.1" d="M%g %gv%gM%g %gh%gM%g %gl%g -%gM%g %gh%gM%g %gv%gM%g %gl%g -%g"/>' % (
                x + o, y, s, x, y + o, s, x + o, y, d, d * .62,
                x + d * k / n, y - d * .62 * k / n, s, x + s + d * k / n, y - d * .62 * k / n, s, x + s, y + o, d, d * .62))
        b += text(x + s / 2, base + 27, "%d cm" % n, 18)
        x0 += s + d + 46
    return svg(int(x0 - 46 + 34), H, b)


FIGS = {
    "algebra-rectangle": lambda: rectangle(3), "algebra-rectangle-b": lambda: rectangle(5),
    "algebra-hexagons": hexagons, "algebra-pentagons": pentagons,
    "algebra-pyramid": lambda: pyramid(5, 8, 37), "algebra-pyramid-b": lambda: pyramid(6, 9, 43),
    "fish-tank": tank, "leaf-cell": leaf_cell, "animal-cell": animal_cell, "root-hair-cell": root_hair, "nerve-cell": nerve_cell,
    "cell-cubes": lambda: cubes((1, 2, 3)), "cell-cubes-b": lambda: cubes((1, 2, 4)),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    bad = []
    for name, fn in FIGS.items():
        p, s = os.path.join(OUT, name + ".svg"), fn()
        if "--check" in sys.argv:
            if not os.path.exists(p) or open(p, encoding="utf-8").read() != s:
                bad.append(name)
        else:
            open(p, "w", encoding="utf-8").write(s)
    if bad:
        print("gen_paper_figs: stale or missing: %s. Run python3 tools/gen_paper_figs.py" % ", ".join(bad))
        return 1
    print("gen_paper_figs: %d diagrams %s" % (len(FIGS), "are current" if "--check" in sys.argv else "written"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
