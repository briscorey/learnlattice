#!/usr/bin/env python3
"""Diagrams for the printable assessment papers (static/img/papers/*.svg).

    python3 tools/gen_paper_figs.py            write every diagram
    python3 tools/gen_paper_figs.py --check    exit 1 if one is stale or missing (CI)

Ink lines with light tints, so they stay clear on a black and white printer. Used by the page (an image) and by the
PDF and Word papers (tools/gen_papers.py puts the SVG inline). Numbers in a diagram come from the question text.
"""
import math
import random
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


def garden_bed(extra):
    b = rect(70, 34, 250, 122, "#EAF6E4") + text(195, 26, "(x + %d) m" % extra, 20) + text(334, 101, "x m", 20, "start")
    b += "".join('<circle cx="%d" cy="%d" r="6" fill="#FCE4F0" stroke-width="1.6"/>' % (x, y) for y in (64, 95, 126) for x in range(100, 300, 38))
    return svg(410, 174, b)


def parabola():
    """y = x^2 - 4x + 3 on a grid: x from -1 to 5, y from -2 to 8."""
    u, ox, oy = 34, 78, 292
    X, Y = (lambda x: ox + x * u), (lambda y: oy - y * u)
    b = '<g stroke="#C3CFD4" stroke-width="1">' + "".join('<path d="M%d %dV%d"/>' % (X(i), Y(-2), Y(8)) for i in range(-1, 6))
    b += "".join('<path d="M%d %dH%d"/>' % (X(-1), Y(j), X(5)) for j in range(-2, 9)) + "</g>"
    b += '<path d="M%d %dH%dM%d %dV%d"/>' % (X(-1) - 8, Y(0), X(5) + 14, X(0), Y(-2) + 8, Y(8) - 12)
    b += '<path d="M%d %dl10 6l-10 6M%d %dl6 -10l6 10"/>' % (X(5) + 6, Y(0) - 6, X(0) - 6, Y(8) - 2)
    pts = [(-1 + i * .05, (-1 + i * .05) ** 2 - 4 * (-1 + i * .05) + 3) for i in range(121)]
    b += '<path d="M%s" stroke="#7B3FBF" stroke-width="3.6"/>' % "L".join("%.1f %.1f" % (X(x), Y(y)) for x, y in pts)
    b += "".join(text(X(i) + (0 if i > 0 else -2), Y(0) + 20, str(i).replace("-", "−"), 15) for i in (-1, 1, 2, 3, 4, 5))
    b += "".join(text(X(0) + (9 if j > 2 else -9), Y(j) + 5, str(j).replace("-", "−"), 15, "start" if j > 2 else "end") for j in (-2, -1, 1, 2, 3, 4, 5, 6, 7, 8))
    b += text(X(5) + 24, Y(0) + 6, "x", 18, "start", italic=True) + text(X(0) - 20, Y(8) - 4, "y", 18, "start", italic=True)
    b += text(X(5) + 14, Y(6), "y = x² − 4x + 3", 17, "start", fill="#5B2A94")
    return svg(400, 372, b)


def right_triangle(deg, hyp=None, opp=None, adj=None, ang=None, long=230, tint="#E3EEF8"):
    """A right-angled triangle drawn to scale: the marked angle (deg) sits bottom left, the right angle bottom right."""
    r = math.radians(deg)
    a, o = math.cos(r) * long, math.sin(r) * long
    x0, y0 = 60, o + 30
    b = '<path d="M%.1f %.1fh%.1fv-%.1fz" fill="%s"/>' % (x0, y0, a, o, tint)
    b += '<path d="M%.1f %.1fv-15h15" stroke-width="1.8"/>' % (x0 + a - 15, y0)
    R = 40
    b += '<path d="M%.1f %.1fA%d %d 0 0 0 %.1f %.1f" stroke-width="1.8"/>' % (x0 + R, y0, R, R, x0 + R * math.cos(r), y0 - R * math.sin(r))
    b += text(x0 + 60 * math.cos(r / 2) + 2, y0 - 60 * math.sin(r / 2) + 7, ang or "θ", 19)
    if adj:
        b += text(x0 + a / 2, y0 + 26, adj, 19)
    if opp:
        b += text(x0 + a + 13, y0 - o / 2 + 7, opp, 19, "start")
    if hyp:
        b += text(x0 + a / 2 - 14 * math.sin(r) - 4, y0 - o / 2 - 14 * math.cos(r), hyp, 19, "end")
    return svg(int(x0 + a + 90), int(y0 + 40), b)


def triangle(A, B, c, la, lb, lc, names="ABC", aa=None, bb=None, tint="#FBEBDC"):
    """Any triangle to scale from two base angles (degrees) and the base length in pixels. la, lb, lc label the sides opposite each corner."""
    ra, rb = math.radians(A), math.radians(B)
    b_ = c * math.sin(rb) / math.sin(math.pi - ra - rb)
    h, px = b_ * math.sin(ra), b_ * math.cos(ra)
    x0, y0 = 60, h + 44
    P = [(x0, y0), (x0 + c, y0), (x0 + px, y0 - h)]
    b = '<path d="M%sZ" fill="%s"/>' % ("L".join("%.1f %.1f" % q for q in P), tint)
    b += text(x0 - 16, y0 + 8, names[0], 20, weight=700) + text(x0 + c + 16, y0 + 8, names[1], 20, weight=700) + text(x0 + px, y0 - h - 11, names[2], 20, weight=700)
    if lc:
        b += text(x0 + c / 2, y0 + 26, lc, 19)
    if la:
        b += text((P[1][0] + P[2][0]) / 2 + 13, (P[1][1] + P[2][1]) / 2, la, 19, "start")
    if lb:
        b += text((P[0][0] + P[2][0]) / 2 - 13, (P[0][1] + P[2][1]) / 2, lb, 19, "end")
    R = 34
    if aa:
        b += '<path d="M%.1f %.1fA%d %d 0 0 0 %.1f %.1f" stroke-width="1.8"/>' % (x0 + R, y0, R, R, x0 + R * math.cos(ra), y0 - R * math.sin(ra)) + text(x0 + 57 * math.cos(ra / 2), y0 - 57 * math.sin(ra / 2) + 7, aa, 18)
    if bb:
        b += '<path d="M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" stroke-width="1.8"/>' % (x0 + c - R, y0, R, R, x0 + c - R * math.cos(rb), y0 - R * math.sin(rb)) + text(x0 + c - 57 * math.cos(rb / 2), y0 - 57 * math.sin(rb / 2) + 7, bb, 18)
    return svg(int(x0 + c + 70), int(y0 + 40), b)


def ship():
    """P to Q: 12 km on 050 degrees. Q to R: 9 km on 140 degrees."""
    k, px, py = 13, 80, 188
    s = lambda d, br: (d * k * math.sin(math.radians(br)), -d * k * math.cos(math.radians(br)))
    q = (px + s(12, 50)[0], py + s(12, 50)[1])
    r = (q[0] + s(9, 140)[0], q[1] + s(9, 140)[1])
    b = "".join('<path d="M%.1f %.1fv-58m-5 9l5 -10l5 10" stroke-width="1.8"/>' % pt + text(pt[0], pt[1] - 64, "N", 15, weight=700) for pt in ((px, py), q))
    b += '<path d="M%d %dL%.1f %.1fL%.1f %.1f" stroke="#1F6FB2" stroke-width="3.4"/>' % (px, py, q[0], q[1], r[0], r[1])
    b += "".join('<circle cx="%.1f" cy="%.1f" r="5" fill="%s" stroke="none"/>' % (x, y, INK) for x, y in ((px, py), q, r))
    b += '<path d="M%.1f %.1fA26 26 0 0 1 %.1f %.1f" stroke-width="1.8"/>' % (px, py - 26, px + 26 * math.sin(math.radians(50)), py - 26 * math.cos(math.radians(50)))
    b += '<path d="M%.1f %.1fA26 26 0 0 1 %.1f %.1f" stroke-width="1.8"/>' % (q[0], q[1] - 26, q[0] + 26 * math.sin(math.radians(140)), q[1] - 26 * math.cos(math.radians(140)))
    b += text(px + 8, py - 36, "050°", 15, "start") + text(q[0] + 32, q[1] - 4, "140°", 16, "start")
    b += text(px - 4, py + 26, "P", 20, weight=700) + text(q[0] - 18, q[1] + 2, "Q", 20, weight=700) + text(r[0] + 16, r[1] + 8, "R", 20, weight=700)
    b += text((px + q[0]) / 2 + 12, (py + q[1]) / 2 + 26, "12 km", 18, "start") + text((q[0] + r[0]) / 2 + 13, (q[1] + r[1]) / 2 - 2, "9 km", 18, "start")
    return svg(int(r[0] + 50), 220, b)


def cliff():
    """A person on a 60 m cliff looks down at two boats. To scale: 1 px = 0.5 m."""
    k = 2
    x0, y0, h = 120, 146, 60 * k
    d1, d2 = 60 / math.tan(math.radians(35)) * k, 60 / math.tan(math.radians(22)) * k
    b = '<path d="M10 %dV%dH%dV%dz" fill="#E9E2D6"/>' % (y0, y0 - h, x0, y0)
    b += '<path d="M%d %dH%d" stroke="#1F6FB2"/>' % (x0, y0, x0 + d2 + 60)
    b += '<path d="M%d %dH%d" stroke-width="1.6" stroke-dasharray="7 6"/>' % (x0, y0 - h, x0 + d2 + 40)
    b += "".join('<path d="M%d %dL%.1f %d" stroke-width="1.8"/>' % (x0, y0 - h, x0 + d, y0) for d in (d1, d2))
    for d, n in ((d1, "Boat 1"), (d2, "Boat 2")):
        b += '<path d="M%.1f %dh32l-6 11h-20z" fill="#FCE4F0"/>' % (x0 + d - 16, y0 - 2) + text(x0 + d, y0 + 30, n, 16)
    b += text(x0 - 10, y0 - h / 2 + 6, "60 m", 19, "end")
    return svg(int(x0 + d2 + 80), y0 + 44, b)


def identity_triangle():
    return right_triangle(38, "c", "a", "b", "θ", 220, "#EFE6FB")


def tea():
    """The story as a picture: the tea at 84, the room at 20, and the gap that halves."""
    b = '<path d="M60 64h110v70q0 34 -34 34h-42q-34 0 -34 -34z" fill="#FBEBDC"/><path d="M170 82h16q22 0 22 24t-22 24h-16"/><path d="M42 182h146"/>'
    b += '<path d="M92 48q-9 -12 0 -22t0 -20M118 48q-9 -12 0 -22t0 -20M144 48q-9 -12 0 -22t0 -20" stroke="#B4570C" stroke-width="2"/>'
    b += '<path d="M272 26v136" stroke-width="2"/><path d="M262 26h20M262 162h20"/>'
    b += text(294, 33, "84 °C  tea at the start", 18, "start") + text(294, 169, "20 °C  room", 18, "start") + text(294, 100, "The gap halves every 10 minutes", 18, "start")
    return svg(570, 196, b)


def match_grids():
    u, b, x0, base = 38, "", 30, 150
    for n in (1, 2, 3):
        for i in range(n + 1):
            for j in range(n):
                for (x1, y1, x2, y2) in ((x0 + j * u, base - i * u, x0 + (j + 1) * u, base - i * u), (x0 + i * u, base - j * u, x0 + i * u, base - (j + 1) * u)):
                    dx, dy = (4 if x2 != x1 else 0), (-4 if y2 != y1 else 0)
                    b += '<path d="M%g %gL%g %g" stroke="#B08850" stroke-width="4"/>' % (x1 + dx, y1 + dy, x2 - dx, y2 - dy)
                    b += '<circle cx="%g" cy="%g" r="3.6" fill="#C0392B" stroke="none"/>' % (x1 + dx, y1 + dy)
        b += text(x0 + n * u / 2, base + 30, "Size %d" % n, 17)
        x0 += n * u + 56
    return svg(int(x0 - 56 + 30), base + 44, b)


def ray_line(x1, y1, x2, y2, w=3.4):
    """A ray with an arrowhead half way along."""
    a = math.atan2(y2 - y1, x2 - x1)
    mx, my = (x1 + x2) / 2 + 5 * math.cos(a), (y1 + y2) / 2 + 5 * math.sin(a)
    h = " L".join("%.1f %.1f" % (mx - 15 * math.cos(a + k), my - 15 * math.sin(a + k)) for k in (0.45, -0.45))
    return '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="%g"/><path d="M%.1f %.1fL%sZ" fill="%s" stroke="none"/>' % (x1, y1, x2, y2, w, mx, my, h, INK)


def mirror_rays(deg=42):
    x, y, r = 250, 186, 158
    dx, dy = r * math.sin(math.radians(deg)), r * math.cos(math.radians(deg))
    b = rect(90, y, 320, 13, "#CFE4F6") + '<path d="%s" stroke-width="1.6"/>' % "".join("M%d %dl-10 12" % (108 + i * 18, y + 14) for i in range(17))
    b += '<path d="M%g %gV28" stroke-width="2" stroke-dasharray="9 7"/>' % (x, y)
    b += ray_line(x - dx, y - dy, x, y) + ray_line(x, y, x + dx, y - dy)
    b += label(x - dx * 0.78, y - dy * 0.78, 76, 60, "P") + label(x + dx * 0.78, y - dy * 0.78, 424, 60, "Q")
    b += label(x, 44, 306, 26, "R") + label(396, y + 5, 454, 158, "S")
    return svg(500, 222, b)


def glass_ray(deg=45, n=1.5):
    x, y, r = 210, 104, 116
    out = math.asin(math.sin(math.radians(deg)) / n)
    b = rect(60, y, 300, 116, "#DCEFF7") + '<path d="M%d 16V206" stroke-width="2" stroke-dasharray="9 7"/>' % x
    b += ray_line(x - r * math.sin(math.radians(deg)), y - r * math.cos(math.radians(deg)), x, y)
    b += ray_line(x, y, x + 112 * math.tan(out), y + 112)
    b += text(90, 90, "air", 19, "start") + text(90, 200, "glass", 19, "start") + text(218, 26, "normal", 17, "start")
    return svg(420, 234, b)


def big_arrow(x1, y1, x2, y2, fill="#fff"):
    a = math.atan2(y2 - y1, x2 - x1)
    h = " L".join("%.1f %.1f" % (x2 - 20 * math.cos(a + k), y2 - 20 * math.sin(a + k)) for k in (0.5, -0.5))
    return '<path d="M%g %gL%.1f %.1f" stroke-width="5"/><path d="M%g %gL%sZ" fill="%s" stroke="none"/>' % (x1, y1, x2 - 12 * math.cos(a), y2 - 12 * math.sin(a), x2, y2, h, INK)


def box_forces():
    b = '<path d="M40 176H460" stroke-width="3.4"/><path d="%s" stroke-width="1.6"/>' % "".join("M%d 178l-10 11" % (58 + i * 20) for i in range(21))
    b += rect(190, 96, 120, 80, "#F6E3C5", 4) + '<path d="M190 122h120M250 96v80" stroke-width="1.6"/>'
    b += big_arrow(250, 96, 250, 30) + big_arrow(250, 136, 250, 232) + big_arrow(310, 136, 424, 136) + big_arrow(190, 166, 120, 166)
    b += label(250, 212, 306, 214, "P") + label(250, 52, 306, 40, "Q") + label(384, 136, 424, 96, "R") + label(142, 166, 96, 126, "S")
    return svg(500, 246, b)


def journey():
    """Distance-time graph: 100 m in 20 s, still for 30 s, 100 m in 10 s."""
    X, Y = lambda t: 74 + t * 5.6, lambda d: 214 - d * 0.88
    b = "".join('<path d="M%g %gV%g" stroke="#C3CFD4" stroke-width="1.2"/>' % (X(t), Y(0), Y(200)) for t in range(10, 61, 10))
    b += "".join('<path d="M%g %gH%g" stroke="#C3CFD4" stroke-width="1.2"/>' % (X(0), Y(d), X(60)) for d in range(50, 201, 50))
    b += '<path d="M%g %gV%gH%g"/>' % (X(0), Y(208), Y(0), X(62))
    b += "".join(text(X(t), Y(0) + 24, str(t), 17) for t in range(0, 61, 10)) + "".join(text(X(0) - 9, Y(d) + 6, str(d), 17, "end") for d in range(0, 201, 50))
    b += '<path d="M%g %gL%g %gH%gL%g %g" stroke="#1F6FB2" stroke-width="4.6"/>' % (X(0), Y(0), X(20), Y(100), X(50), X(60), Y(200))
    b += text(X(9), Y(66), "A", 21, weight=700) + text(X(35), Y(110), "B", 21, weight=700) + text(X(52), Y(160), "C", 21, weight=700)
    b += text(X(30), 262, "time (s)", 18) + '<g transform="translate(20 %g) rotate(-90)">%s</g>' % (Y(100), text(0, 0, "distance (m)", 18))
    return svg(440, 276, b)


def circuit():
    b = '<path d="M110 60H226M258 60H390V110M390 150V200H282M218 200H110V146M110 102V60" stroke-width="3"/>'
    b += '<path d="M226 36V84" stroke-width="3"/><path d="M258 48V72" stroke-width="7"/>'
    b += '<circle cx="390" cy="130" r="20" fill="#FFF4CC"/><path d="M376 116l28 28M404 116l-28 28"/>'
    b += '<circle cx="218" cy="200" r="4.5" fill="%s"/><circle cx="282" cy="200" r="4.5" fill="%s"/><path d="M220 198L274 170" stroke-width="3"/>' % (INK, INK)
    b += '<circle cx="110" cy="124" r="22" fill="#E3F1FA"/>' + text(110, 131, "A", 22, weight=700)
    b += label(242, 84, 242, 116, "P") + label(408, 130, 456, 130, "Q") + label(248, 182, 300, 152, "R") + label(90, 124, 40, 124, "S")
    return svg(500, 234, b)


def filter_set():
    """Sand and water through filter paper: P paper, Q funnel, R residue, S filtrate."""
    cx, top, tip = 230, 40, 150
    b = '<path d="M%d %dL%d %dV206h14V%dL%d %d" fill="#EAF3FB"/>' % (cx - 78, top, cx - 7, tip, tip, cx + 78, top)
    b += '<path d="M%d %dL%d %dL%d %d" fill="#fff" stroke-dasharray="7 5"/>' % (cx - 66, top - 6, cx, tip - 12, cx + 66, top - 6)
    b += '<path d="M%d %dL%d %dL%d %dZ" fill="#CFE4F6" stroke-width="1.6"/>' % (cx - 48, top + 18, cx, tip - 18, cx + 48, top + 18)
    b += '<path d="M%d %dQ%d %d %d %dL%d %dZ" fill="#F1D9A8" stroke-width="1.6"/>' % (cx - 22, tip - 52, cx, tip - 64, cx + 22, tip - 52, cx, tip - 18)
    for x, y in ((-10, -48), (0, -54), (9, -47), (-3, -40), (5, -36), (0, -29)):
        b += '<circle cx="%d" cy="%d" r="1.8" fill="%s" stroke="none"/>' % (cx + x, tip + y, INK)
    b += '<path d="M%d 178V214L%d 290Q%d 302 %d 302H%dQ%d 302 %d 290L%d 214V178" />' % (cx - 20, cx - 70, cx - 76, cx - 60, cx + 60, cx + 76, cx + 70, cx + 20)
    b += '<path d="M%d 262L%d 290Q%d 302 %d 302H%dQ%d 302 %d 290L%d 262Z" fill="#CFE4F6" stroke-width="1.6"/>' % (cx - 51, cx - 70, cx - 76, cx - 60, cx + 60, cx + 76, cx + 70, cx + 51)
    b += '<path d="M%d 222v8M%d 240v8" stroke-width="3"/>' % (cx, cx)
    b += label(cx - 58, top + 9, 70, 40, "P") + label(cx + 45, top + 52, 390, 60, "Q") + label(cx - 8, tip - 44, 70, 118, "R") + label(cx + 40, 282, 390, 262, "S")
    return svg(460, 316, b)


def particle_boxes():
    """The same substance as a liquid (X), a gas (Y) and a solid (Z)."""
    r, w, h, b = 10, 150, 130, ""
    liquid = [(11 + i * 21.2 + (0, 7, 2, 9, 4)[j], 119 - j * 19.4 - (0, 3, 1, 4, 2, 0, 3)[(i + 2 * j) % 7]) for j in range(4) for i in range((7, 6, 7, 6)[j])]
    for _ in range(400):          # push overlapping circles apart, inside the box
        for a in range(len(liquid)):
            for c in range(a):
                (x1, y1), (x2, y2) = liquid[a], liquid[c]
                d = math.hypot(x1 - x2, y1 - y2) or 1
                if d < 2 * r + 0.8:
                    k = (2 * r + 0.8 - d) / 2 / d
                    liquid[a], liquid[c] = (x1 + (x1 - x2) * k, y1 + (y1 - y2) * k), (x2 - (x1 - x2) * k, y2 - (y1 - y2) * k)
        liquid = [(min(max(x, r + 1.5), w - r - 1.5), min(y, h - r - 1.5)) for x, y in liquid]
    gas = [(24, 28), (112, 20), (68, 62), (132, 84), (22, 104), (92, 112)]
    solid = [(15 + i * 20, 119 - j * 20) for j in range(4) for i in range(7)]
    for k, (name, pts) in enumerate((("X", liquid), ("Y", gas), ("Z", solid))):
        x0 = 20 + k * 178
        b += rect(x0, 14, w, h) + "".join('<circle cx="%.1f" cy="%.1f" r="%d" fill="#CFE4F6" stroke-width="1.8"/>' % (x0 + x, 14 + y, r) for x, y in pts)
        b += text(x0 + w / 2, 172, "Box " + name, 20, weight=700)
    return svg(546, 184, b)


def ph_scale():
    tint = ["#F4B6B0", "#F6BFAE", "#F8CBAE", "#FAD8AE", "#FBE3AE", "#FBECB4", "#F3F0B8", "#CFE8BF", "#C4E4CC", "#BFE0DA", "#BCD9E6", "#BCCFEA", "#C2C6EA", "#CBC0E8", "#D3BAE4"]
    b, s = "", 32
    for n in range(15):
        b += rect(14 + n * s, 74, s, 40, tint[n], 0, 'stroke-width="1.8"') + text(14 + n * s + s / 2, 101, str(n), 18, weight=700)
    for n, c in ((1, "P"), (5, "Q"), (7, "R"), (13, "S")):
        x = 14 + n * s + s / 2
        b += label(x, 80, x, 26, c)
    return svg(508, 128, b)


def line_graph():
    """y = 2x - 3 on a grid: x from -1 to 5, y from -5 to 5, with the points (0, -3), (2, 1) and (4, 5) marked."""
    u, ox, oy = 28, 56, 172
    X, Y = (lambda x: ox + x * u), (lambda y: oy - y * u)
    b = '<g stroke="#C3CFD4" stroke-width="1">' + "".join('<path d="M%d %dV%d"/>' % (X(i), Y(-5), Y(5)) for i in range(-1, 6))
    b += "".join('<path d="M%d %dH%d"/>' % (X(-1), Y(j), X(5)) for j in range(-5, 6)) + "</g>"
    b += '<path d="M%d %dH%dM%d %dV%d"/>' % (X(-1) - 8, Y(0), X(5) + 14, X(0), Y(-5) + 8, Y(5) - 14)
    b += '<path d="M%d %dl10 6l-10 6M%d %dl6 -10l6 10"/>' % (X(5) + 6, Y(0) - 6, X(0) - 6, Y(5) - 4)
    b += '<path d="M%g %gL%g %g" stroke="#1F6FB2" stroke-width="3.8"/>' % (X(-1), Y(-5), X(4.3), Y(5.6))
    b += "".join('<circle cx="%d" cy="%d" r="4.6" fill="#1F6FB2" stroke="none"/>' % (X(x), Y(2 * x - 3)) for x in (0, 2, 4))
    b += "".join(text(X(i) + (-9 if i < 0 else -6 if i == 1 else 0), Y(0) + 19, str(i).replace("-", "−"), 15) for i in (-1, 1, 2, 3, 4, 5))
    b += "".join(text(X(0) + (8 if j < -2 else -8), Y(j) + 5, str(j).replace("-", "−"), 15, "start" if j < -2 else "end") for j in (-5, -4, -3, -2, -1, 1, 2, 3, 4, 5))
    b += text(X(5) + 24, Y(0) + 6, "x", 18, "start", italic=True) + text(X(0) + 12, Y(5) - 6, "y", 18, "start", italic=True)
    return svg(236, 326, b)


def hypotenuse():
    b = '<path d="M60 40L60 168H262Z" fill="#E3EEF8"/><path d="M60 152h16v16" stroke-width="1.8"/>'
    b += text(44, 110, "k", 22, "end", italic=True) + text(160, 194, "n", 22, italic=True) + text(178, 94, "m", 22, italic=True)
    return svg(300, 208, b)


def pole_cable():
    """12 m pole, 13 m cable, drawn to scale (5, 12, 13)."""
    s = 17
    x, y, h, d = 70, 246, 12 * s, 5 * s
    b = '<path d="M%d %dv-%dL%d %d" stroke-width="2.4"/>' % (x, y, h, x + d, y)
    b += rect(x - 7, y - h - 6, 14, h + 6, "#E9DCC6") + '<path d="M22 %dH%d" stroke-width="3"/>' % (y, x + d + 60)
    b += '<path d="M%d %dh15v15" stroke-width="1.8"/>' % (x + 7, y - 15)
    b += '<circle cx="%d" cy="%d" r="4" fill="%s" stroke="none"/>' % (x + d, y, INK)
    b += text(x - 16, y - h / 2, "12 m", 19, "end") + text(x + d / 2 + 16, y - h / 2, "13 m", 19, "start") + text(x + d / 2 + 4, y + 26, "d", 21, italic=True)
    return svg(230, 286, b)


def short_cut_park():
    """A 30 m by 40 m park to scale: gate A bottom left, gate B top right, the short cut dashed."""
    x, y, w, h = 62, 40, 240, 180
    b = rect(x, y, w, h, "#E1F1DA", 3, 'stroke-width="5"')
    b += "".join('<path d="M%d %dv12" stroke-width="3"/><circle cx="%d" cy="%d" r="%d" fill="#A9D49A" stroke-width="1.8"/>' % (tx, ty + 10, tx, ty, r)
                 for tx, ty, r in ((94, 68, 15), (130, 82, 12), (92, 112, 12), (268, 180, 15), (230, 192, 12), (270, 142, 11)))
    b += '<path d="M%d %dL%d %d" stroke="#B4570C" stroke-width="4" stroke-dasharray="10 8"/>' % (x, y + h, x + w, y)
    b += "".join('<circle cx="%d" cy="%d" r="15" fill="#fff"/>' % p for p in ((x, y + h), (x + w, y))) + text(x, y + h + 7, "A", 19, weight=700) + text(x + w, y + 7, "B", 19, weight=700)
    b += text(x + w / 2, y + h + 30, "40 m", 19) + text(x + w + 14, y + h / 2 + 24, "30 m", 19, "start")
    b += text(x + w / 2 - 6, y - 14, "Size 1 park", 18, weight=700)
    b += '<g transform="rotate(-36.87 %g %g)">%s</g>' % (x + w / 2, y + h / 2, text(x + w / 2, y + h / 2 - 9, "short cut", 18, fill="#7A3A06", weight=700))
    return svg(372, 262, b)


def party_drink():
    """One batch: 2 cups of orange juice and 3 cups of fizzy water, all the same size."""
    b, w = "", 58
    for i in range(5):
        x = 26 + i * 76 + (22 if i > 1 else 0)
        juice = i < 2
        b += '<path d="M%g 62L%g 126H%gL%g 62Z" fill="%s" stroke="none"/>' % (x + 2.4, x + 9, x + w - 9, x + w - 2.4, "#F9A03F" if juice else "#CFE8F7")
        if not juice:
            b += "".join('<circle cx="%g" cy="%g" r="%g" fill="#fff" stroke="#1F6FB2" stroke-width="1.6"/>' % (x + a, c, r) for a, c, r in ((19, 80, 4), (37, 92, 5), (24, 108, 4), (38, 74, 3)))
        b += '<path d="M%g 44L%g 126H%gL%g 44"/>' % (x, x + 9, x + w - 9, x + w) + '<path d="M%g 62H%g" stroke-width="1.8"/>' % (x + 2.4, x + w - 2.4)
    b += text(93, 156, "orange juice", 18) + text(305, 156, "fizzy water", 18) + text(218, 26, "One batch", 18, weight=700)
    return svg(440, 170, b)


def class_garden():
    """20 beds in 4 rows of 5: 8 tomatoes, 5 carrots, 4 herbs, 3 flowers. Letters, so it also works in black and white."""
    look = {"T": ("#F6C3BC", "tomatoes"), "C": ("#FBD9A5", "carrots"), "H": ("#C9E6BD", "herbs"), "F": ("#DCCBF2", "flowers")}
    b = '<rect x="10" y="10" width="340" height="236" rx="10" fill="#F3EADC" stroke="#8A6B45" stroke-width="3"/>'
    for i, c in enumerate("TTTTTTTTCCCCCHHHHFFF"):
        x, y = 22 + i % 5 * 64, 21 + i // 5 * 55
        b += rect(x, y, 58, 48, look[c][0], 7) + text(x + 29, y + 32, c, 21, weight=700)
    for j, (c, (fill, name)) in enumerate(look.items()):
        b += rect(376, 40 + j * 48, 34, 30, fill, 6) + text(393, 62 + j * 48, c, 18, weight=700) + text(420, 62 + j * 48, name, 18, "start")
    return svg(508, 256, b)


def pond_web():
    """A pond food web: names in boxes, arrows from the food to the eater. Black outlines, so it photocopies well."""
    pos = {"heron": (330, 34), "duck": (560, 124), "small fish": (210, 124), "water flea": (110, 226), "tadpole": (330, 226),
           "snail": (560, 226), "algae": (190, 326), "pondweed": (470, 326)}
    wide = {"heron": 96, "duck": 84, "small fish": 128, "water flea": 128, "tadpole": 112, "snail": 84, "algae": 88, "pondweed": 132}
    tint = {"algae": "#E3F2DC", "pondweed": "#E3F2DC"}
    links = [("algae", "water flea"), ("algae", "tadpole"), ("pondweed", "tadpole"), ("pondweed", "snail"), ("pondweed", "duck", 40, 30),
             ("water flea", "small fish"), ("tadpole", "small fish"), ("snail", "duck", 0, 0), ("tadpole", "heron"), ("small fish", "heron")]
    b = ""
    for l in links:
        (x1, y1), (x2, y2) = pos[l[0]], pos[l[1]]
        if l[:2] == ("pondweed", "duck"):  # round the outside of the snail
            b += '<path d="M%g %gH640V%gH%g"/>' % (x1 + 66, y1, y2, x2 + 42 + 14)
            ax, ay, ux, uy = x2 + 42 + 3, y2, -1, 0
        else:
            sx, sy, ex, ey = x1 + (x2 - x1) * .12, y1 - 20, x2 - (x2 - x1) * .16, y2 + 20
            d = math.hypot(ex - sx, ey - sy); ux, uy = (ex - sx) / d, (ey - sy) / d
            ax, ay = ex, ey + 1
            b += '<path d="M%.1f %.1fL%.1f %.1f"/>' % (sx, sy, ax - ux * 11, ay - uy * 11)
        b += '<path d="M%.1f %.1fL%.1f %.1fL%.1f %.1fZ" fill="%s" stroke-width="1"/>' % (
            ax, ay, ax - ux * 14 - uy * 6, ay - uy * 14 + ux * 6, ax - ux * 14 + uy * 6, ay - uy * 14 - ux * 6, INK)
    for k, (x, y) in pos.items():
        b += rect(x - wide[k] / 2, y - 20, wide[k], 40, tint.get(k, "#fff"), 20) + text(x, y + 7, k, 20, weight=600)
    return svg(660, 358, b)


def worn_field():
    """The school field from above: bare path along the bottom, more daisies further away (example positions, not data)."""
    rnd = random.Random(7)
    b = rect(20, 12, 600, 172, "#E8F4E1") + rect(20, 152, 600, 32, "#E9DCC9", 0, 'stroke-dasharray="7 6"')
    pts = []
    while len(pts) < 62:
        x, y = rnd.uniform(36, 604), rnd.uniform(26, 144)
        if rnd.random() < min(1, (150 - y) / 85) ** 1.6 and all(math.hypot(x - a, y - c) > 17 for a, c in pts):
            pts.append((x, y))
    for x, y in pts:
        b += '<circle cx="%.1f" cy="%.1f" r="5" fill="#fff" stroke-width="1.6"/><circle cx="%.1f" cy="%.1f" r="1.7" fill="%s" stroke="none"/>' % (x, y, x, y, INK)
    b += text(320, 175, "path: hard, bare soil", 18, weight=600)
    b += '<path d="M20 200H620M20 194V206M620 194V206" stroke-width="1.8"/>' + rect(284, 189, 72, 22, "#fff", 0, 'stroke="none"') + text(320, 207, "30 m", 18)
    return svg(640, 218, b)


def circle_parts():
    b = '<circle cx="180" cy="130" r="96" fill="#E3EEF8"/><circle cx="180" cy="130" r="4" fill="%s" stroke="none"/>' % INK
    q = math.radians(18); dx, dy = 96 * math.cos(q), 96 * math.sin(q)
    b += '<path d="M%.1f %.1fL%.1f %.1f"/>' % (180 - dx, 130 + dy, 180 + dx, 130 - dy)            # Q, the diameter
    p = math.radians(112); px, py = 96 * math.cos(p), 96 * math.sin(p)
    b += '<path d="M180 130L%.1f %.1f"/>' % (180 + px, 130 - py)                                    # P, a radius
    c = 96 * math.cos(math.radians(38)); sy = 130 + 96 * math.sin(math.radians(38))
    b += '<path d="M%.1f %.1fH%.1f"/>' % (180 - c, sy, 180 + c)                                     # S, a chord
    b += label(180 + px * .6, 130 - py * .6, 60, 40, "P") + label(180 + dx * .62, 130 - dy * .62, 318, 60, "Q")
    e = math.radians(-12); b += label(180 + 96 * math.cos(e), 130 - 96 * math.sin(e), 330, 150, "R") + label(150, sy, 48, 226, "S")
    return svg(370, 250, b)


def can(x, y, rx, h, fill, ry=None, dash=True):
    """A cylinder: top centre (x, y), half-width rx, height h."""
    ry = ry or rx * .28
    b = '<path d="M%g %gV%gA%g %g 0 0 0 %g %gV%g" fill="%s"/>' % (x - rx, y, y + h, rx, ry, x + rx, y + h, y, fill)
    if dash:
        b += '<path d="M%g %gA%g %g 0 0 1 %g %g" stroke-width="1.4" stroke-dasharray="5 5"/>' % (x - rx, y + h, rx, ry, x + rx, y + h)
    return b + '<ellipse cx="%g" cy="%g" rx="%g" ry="%g" fill="#fff"/>' % (x, y, rx, ry)


def arrow(x1, y1, x2, y2):
    """A line with a small bar at each end, for a length."""
    d = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / d * 6, (y2 - y1) / d * 6
    return '<path d="M%g %gL%g %gM%g %gL%g %gM%g %gL%g %g" stroke-width="1.8"/>' % (
        x1, y1, x2, y2, x1 - uy, y1 + ux, x1 + uy, y1 - ux, x2 - uy, y2 + ux, x2 + uy, y2 - ux)


def cylinder_tin():
    b = can(110, 62, 48, 160, "#FBEBDC") + '<circle cx="110" cy="62" r="3.4" fill="%s" stroke="none"/><path d="M110 62H158"/>' % INK
    b += '<path d="M134 60V34" stroke-width="1.6"/>' + text(134, 26, "3 cm", 19) + arrow(182, 62, 182, 222) + text(194, 149, "10 cm", 19, "start")
    return svg(260, 244, b)


def garden_semicircle():
    b = '<path d="M80 20H320A60 60 0 0 1 320 140H80Z" fill="#E8F4E1"/><path d="M320 20V140" stroke-width="1.8" stroke-dasharray="7 6"/>'
    b += arrow(80, 162, 320, 162) + text(200, 186, "8 m", 19) + arrow(60, 20, 60, 140) + text(48, 87, "4 m", 19, "end")
    return svg(400, 196, b)


def tennis_tube():
    b, r = '<rect x="60" y="20" width="84" height="252" rx="3" fill="#F4F7F9"/>', 42
    for i in range(3):
        y = 20 + r + i * 2 * r
        b += '<circle cx="102" cy="%g" r="%g" fill="#E4F2A6" stroke-width="2"/>' % (y, r - 1.4)
        b += '<path d="M%g %gA44 44 0 0 1 %g %g M%g %gA44 44 0 0 0 %g %g" stroke-width="1.6"/>' % (76, y - 32, 76, y + 32, 128, y - 32, 128, y + 32)
    return svg(204, 290, b)


def paper_tubes():
    """A 30 by 20 sheet and its two tubes, all drawn to one scale (6 px = 1 cm)."""
    k = 6; b = rect(20, 40, 30 * k, 20 * k, "#FFF6D9") + text(110, 32, "30 cm", 18) + text(212, 106, "20 cm", 18, "start")
    ra, rb = 30 * k / (2 * math.pi), 20 * k / (2 * math.pi)
    b += can(350, 62, round(ra, 1), 20 * k, "#FFF6D9") + text(350, 220, "Tube A", 19, weight=700) + text(388, 126, "20 cm", 18, "start")
    b += can(530, 20, round(rb, 1), 30 * k, "#FFF6D9") + text(530, 228, "Tube B", 19, weight=700) + text(558, 116, "30 cm", 18, "start")
    return svg(630, 240, b)


def scaling_boxes():
    """The 3 by 2 by 1 block and the same block with every length doubled, to scale."""
    def box(x, y, k, names):
        w, d, h = 30 * k * 1.5, 20 * k * .75, 10 * k * 1.5
        b = '<path d="M%g %gh%gv%gh-%gz" fill="#F9D9B5"/>' % (x, y, w, h, w)
        b += '<path d="M%g %gl%g -%gh%gl-%g %gz" fill="#FDEBD6"/>' % (x, y, d, d * .8, w, d, d * .8)
        b += '<path d="M%g %gl%g -%gv%gl-%g %gz" fill="#EFC08D"/>' % (x + w, y, d, d * .8, h, d, d * .8)
        b += text(x + w / 2, y + h + 24, names[0], 18) + text(x + w + d + 8, y - d * .8 + h / 2 + 7, names[2], 18, "start")
        return b + text(x + w + d / 2 + 8, y + h - d * .4 + 20, names[1], 18, "start")
    b = box(30, 90, 1.7, ("3 cm", "2 cm", "1 cm")) + box(300, 70, 3.4, ("3 cm × 2", "2 cm × 2", "1 cm × 2"))
    return svg(630, 154, b)


def cell_to_gene():
    """A cell, its nucleus, one chromosome, the DNA and one gene, each drawn bigger than the last."""
    b = '<ellipse cx="96" cy="110" rx="82" ry="76" fill="#FBEFF5"/><circle cx="90" cy="112" r="30" fill="#E3D6F5"/>'
    b += '<path d="M120 98L196 60M118 124L196 168" stroke-width="1.4" stroke-dasharray="5 5"/>'
    b += '<g stroke-width="2.2" fill="#CBB5EC"><path d="M212 62c10-6 20 0 22 10c2 14 6 24 10 34c4-10 8-20 10-34c2-10 12-16 22-10c8 6 6 16 2 24c-6 12-14 20-20 28c6 8 14 16 20 28c4 8 6 18-2 24c-10 6-20 0-22-10c-2-14-6-24-10-34c-4 10-8 20-10 34c-2 10-12 16-22 10c-8-6-6-16-2-24c6-12 14-20 20-28c-6-8-14-16-20-28c-4-8-6-18 2-24z"/></g>'
    b += '<path d="M276 90L322 74M276 138L322 146" stroke-width="1.4" stroke-dasharray="5 5"/>'
    x0, x1, y, amp, per = 328, 610, 110, 30, 94
    b += '<rect x="%g" y="70" width="%g" height="80" fill="#FFE3B8" stroke="none"/>' % (x0 + per, per)
    n = 6
    rungs = "".join('<path d="M%.1f %.1fV%.1f" stroke-width="1.8"/>' % (x, y - amp * math.sin((x - x0) / per * 2 * math.pi), y + amp * math.sin((x - x0) / per * 2 * math.pi))
                    for x in [x0 + i * per / 8 for i in range(1, 24)] if abs(math.sin((x - x0) / per * 2 * math.pi)) > .2)
    for sg in (1, -1):
        pts = " ".join("%.1f,%.1f" % (x0 + i * 3, y - sg * amp * math.sin(i * 3 / per * 2 * math.pi)) for i in range(int((x1 - x0) / 3) + 1))
        rungs += '<polyline points="%s" stroke-width="3"/>' % pts
    b += rungs + '<path d="M%g 158V166H%gV158" stroke-width="1.8"/>' % (x0 + per, x0 + 2 * per)
    b += label(90, 112, 40, 214, "P") + label(244, 92, 244, 24, "Q") + label(560, 84, 580, 30, "R") + label(x0 + 1.5 * per, 166, x0 + 1.5 * per, 206, "S")
    return svg(640, 236, b)


def family_tree():
    """Squares are male, circles are female; the shaded person has the condition."""
    b = '<path d="M225 52H335M280 52V104M130 104H430M130 104V130M280 104V130M430 104V130"/>'
    b += rect(181, 30, 44, 44, "#fff") + '<circle cx="357" cy="52" r="22" fill="#fff"/><circle cx="130" cy="152" r="22" fill="#fff"/>'
    b += rect(258, 130, 44, 44, INK) + rect(408, 130, 44, 44, "#fff")
    for x, y, n in ((203, 52, 1), (357, 52, 2), (130, 152, 3), (430, 152, 5)):
        b += text(x, y + 7, str(n), 20, weight=700)
    b += text(280, 159, "4", 20, weight=700, fill="#fff")
    b += rect(500, 24, 22, 22, "#fff") + text(532, 42, "male", 17, "start") + '<circle cx="511" cy="70" r="11" fill="#fff"/>' + text(532, 76, "female", 17, "start")
    b += rect(500, 94, 22, 22, INK) + text(532, 112, "has the condition", 17, "start")
    return svg(680, 190, b)


def cat_tree(parents, kits, key, second=None):
    """A cat family tree: parents (male, female) and kits as (sex, shows); second = (kit number that has kittens, mate, kits)."""
    def cat(x, y, n, sex, on):
        c, k = (INK, "#fff") if on else ("#fff", INK)
        s = rect(x - 22, y - 22, 44, 44, c) if sex == "m" else '<circle cx="%g" cy="%g" r="22" fill="%s"/>' % (x, y, c)
        return s + text(x, y + 7, str(n), 20, weight=700, fill=k)

    def row(px, y, xs):
        """The line down from a pair at px to the kittens at xs."""
        return "M%g %gV%gM%g %gH%g" % (px, y, y + 52, min(xs), y + 52, max(xs)) + "".join("M%g %gV%g" % (x, y + 52, y + 78) for x in xs)

    n, mid, y = len(kits), 235, 40
    xs = [mid + (i - (n - 1) / 2) * 100 for i in range(n)]
    d = "M%g %gH%g" % (mid - 75, y, mid + 75) + row(mid, y, xs)
    b = cat(mid - 75, y, 1, "m", parents[0]) + cat(mid + 75, y, 2, "f", parents[1])
    b += "".join(cat(x, y + 100, 3 + i, k[0], k[1]) for i, (x, k) in enumerate(zip(xs, kits)))
    h = 178
    if second:
        who, mate, kk = second
        # the parent of the second family stands at the right end of its row, next to its mate
        x0 = xs[who - 3]; x1 = x0 + 120; m2 = (x0 + x1) / 2; ys = y + 100
        zs = [m2 + (i - (len(kk) - 1) / 2) * 100 for i in range(len(kk))]
        d += "M%g %gH%g" % (x0, ys, x1) + row(m2, ys, zs)
        b += cat(x1, ys, 3 + n, mate[0], mate[1]) + "".join(cat(z, ys + 100, 4 + n + i, k[0], k[1]) for i, (z, k) in enumerate(zip(zs, kk)))
        h = 278
    b += rect(520, 20, 22, 22, "#fff") + text(552, 38, "male", 17, "start") + '<circle cx="531" cy="66" r="11" fill="#fff"/>' + text(552, 72, "female", 17, "start")
    b += rect(520, 90, 22, 22, INK) + text(552, 108, key, 17, "start")
    return svg(680, h, '<path d="%s"/>' % d + b)


def molecule(x, y, kind, s=1.0):
    """A molecule of touching circles with letters: h2, o2, h2o, o (one spare atom)."""
    def at(dx, dy, e):
        r, c = {"O": (21, "#F8C4C7"), "H": (15, "#fff")}[e]
        return '<circle cx="%g" cy="%g" r="%g" fill="%s"/>' % (x + dx * s, y + dy * s, r * s, c) + text(x + dx * s, y + dy * s + r * s * .4, e, r * s * 1.15, weight=700)
    return "".join(at(*a) for a in {"h2": [(-15, 0, "H"), (15, 0, "H")], "o2": [(-21, 0, "O"), (21, 0, "O")], "o": [(0, 0, "O")],
                                    "h2o": [(-24, 20, "H"), (24, 20, "H"), (0, 0, "O")]}[kind])


def big_small():
    b = text(74, 104, "3", 84, weight=700, fill="#A3195B") + text(130, 104, "H", 84, weight=700) + text(176, 122, "2", 46, weight=700, fill="#1A5E98") + text(222, 104, "O", 84, weight=700)
    b += '<path d="M74 34V24H112" stroke-width="2"/>' + text(120, 30, "3 molecules", 20, "start", 700, fill="#A3195B")
    b += '<path d="M176 132V152H188" stroke-width="2"/>' + text(196, 158, "2 hydrogen atoms", 20, "start", 700, fill="#1A5E98") + text(196, 182, "in each molecule", 20, "start", 700, fill="#1A5E98")
    b += '<path d="M392 20V186" stroke-width="1.6" stroke-dasharray="5 7"/>' + molecule(462, 62, "h2o", 1.15) + molecule(582, 62, "h2o", 1.15) + molecule(522, 140, "h2o", 1.15)
    return svg(650, 200, b)


def spare_oxygen():
    b = molecule(66, 62, "h2", 1.15) + text(66, 116, "hydrogen", 18) + text(130, 70, "+", 34) + molecule(206, 62, "o2", 1.15) + text(206, 116, "oxygen", 18)
    b += '<path d="M282 62h62m-13-9l13 9-13 9" stroke-width="3.4"/>' + molecule(418, 54, "h2o", 1.15) + text(418, 116, "water", 18)
    b += rect(498, 18, 112, 78, "#FFF7D6", 10, 'stroke-dasharray="6 6"') + molecule(536, 57, "o", 1.15) + text(584, 69, "?", 36, weight=700) + text(554, 116, "one left over", 18)
    return svg(630, 130, b)


def towers(level=None):
    """Five towers of cubes: 2, 7, 4, 1 and 6 (mean 4). With a level: a dashed line and arrows from the tall towers to the short ones."""
    c, base, b = 24, 196, ""
    for i, (n, name, fill) in enumerate(((2, "Ana", "#FFE0AE"), (7, "Ben", "#D6E6FA"), (4, "Chloe", "#C9EFE3"), (1, "Dev", "#F6D3E4"), (6, "Eli", "#E4DAF8"))):
        x = 60 + i * 110
        for k in range(n):
            over = level and k >= level
            b += rect(x, base - (k + 1) * c, 44, c, fill, 3, 'stroke-dasharray="5 4"' if over else "")
        b += text(x + 22, base + 24, name, 19) + text(x + 22, base - n * c - 8, str(n), 20, weight=700)
    b += '<path d="M30 %gH590" stroke-width="3"/>' % base
    if level:
        y = base - level * c
        b += '<path d="M30 %gH590" stroke="#A3195B" stroke-width="2.6" stroke-dasharray="9 6"/>' % y + text(596, y + 6, "4", 20, "start", 700, fill="#A3195B")
    return svg(620, 230, b)


def sport_bars():
    """How many students chose each sport: football 9, swimming 6, tennis 4, running 5."""
    x0, y0, u, b = 62, 212, 19, ""
    for v in range(0, 11):
        b += '<path d="M%g %gH470" stroke="#C6D0D6" stroke-width="%g"/>' % (x0, y0 - v * u, 1.6 if v % 2 == 0 else .8)
        if v % 2 == 0:
            b += text(x0 - 10, y0 - v * u + 6, str(v), 17, "end")
    for i, (t, n, c) in enumerate((("Football", 9, "#FFE0AE"), ("Swimming", 6, "#D6E6FA"), ("Tennis", 4, "#C9EFE3"), ("Running", 5, "#F6D3E4"))):
        x = x0 + 26 + i * 98
        b += rect(x, y0 - n * u, 60, n * u, c) + text(x + 30, y0 + 24, t, 17)
    b += '<path d="M%g 16V%gH470" stroke-width="2.6"/>' % (x0, y0) + text(266, 264, "Favourite sport", 18, weight=700)
    b += '<g transform="translate(20 116) rotate(-90)">%s</g>' % text(0, 0, "Number of students", 18, weight=700)
    return svg(490, 276, b)


def travel_pie():
    """How 36 students travel to school: walk 120 degrees, bus 150, car 90."""
    cx, cy, r, b, a = 150, 126, 108, "", 0
    for name, d, c in (("Walk", 120, "#C9EFE3"), ("Bus", 150, "#FFE0AE"), ("Car", 90, "#D6E6FA")):
        p, q, m = (math.radians(t - 90) for t in (a, a + d, a + d / 2))
        b += '<path d="M%g %gL%.1f %.1fA%g %g 0 0 1 %.1f %.1fZ" fill="%s"/>' % (cx, cy, cx + r * math.cos(p), cy + r * math.sin(p), r, r, cx + r * math.cos(q), cy + r * math.sin(q), c)
        b += text(cx + 66 * math.cos(m), cy + 66 * math.sin(m), name, 20, weight=700) + text(cx + 66 * math.cos(m), cy + 66 * math.sin(m) + 21, "%d\u00b0" % d, 18)
        a += d
    return svg(300, 252, b)


def smoothie_scatter():
    """Eight days: temperature and smoothies sold. Positive correlation."""
    x0, y0, b = 66, 220, ""
    X, Y = lambda t: x0 + (t - 10) * 20, lambda n: y0 - n * 4.5
    for t in range(10, 31, 5):
        b += '<path d="M%g %gV%g" stroke="#C6D0D6" stroke-width="1.2"/>' % (X(t), Y(0), Y(44)) + text(X(t), y0 + 22, str(t), 17)
    for n in range(0, 41, 10):
        b += '<path d="M%g %gH%g" stroke="#C6D0D6" stroke-width="1.2"/>' % (x0, Y(n), X(30.8)) + text(x0 - 9, Y(n) + 6, str(n), 17, "end")
    b += '<path d="M%g %gV%gH%g" stroke-width="2.6"/>' % (x0, Y(44), y0, X(30.8))
    for t, n in ((12, 8), (14, 13), (16, 12), (19, 20), (21, 25), (24, 27), (26, 34), (29, 38)):
        b += '<path d="M%g %gl10 10m0 -10l-10 10" stroke-width="2.8"/>' % (X(t) - 5, Y(n) - 5)
    b += text(274, 266, "Temperature (\u00b0C)", 18, weight=700) + '<g transform="translate(20 122) rotate(-90)">%s</g>' % text(0, 0, "Smoothies sold", 18, weight=700)
    return svg(500, 278, b)


def frac(x, y, n, d, size=20, weight=700, fill=INK):
    """A fraction with a line, centred on (x, y)."""
    w = size * .5 * max(len(str(n)), len(str(d))) + 6
    return text(x, y - size * .22, str(n), size, weight=weight, fill=fill) + '<path d="M%g %gh%g" stroke="%s" stroke-width="2"/>' % (x - w / 2, y, w, fill) + text(x, y + size * .92, str(d), size, weight=weight, fill=fill)


def paper_strips():
    """The four paper strips of 24 cm: halves, thirds, quarters and sixths, under one whole."""
    b, w, h, x0 = "", 600, 46, 10
    for i, (n, c) in enumerate(((1, "#F3EDE0"), (2, "#FFE0AE"), (3, "#C9EFE3"), (4, "#D6E6FA"), (6, "#F6D3E4"))):
        y = 10 + i * (h + 8)
        for k in range(n):
            b += rect(x0 + k * w / n, y, w / n, h, c)
            b += text(x0 + w / 2, y + 30, "1 whole strip: 24 cm", 20, weight=700) if n == 1 else frac(x0 + (k + .5) * w / n, y + h / 2, 1, n, 18)
    return svg(620, 286, b)


def long_sandwich():
    """One long sandwich as a bar: a half, a third and an unknown part."""
    b = rect(10, 40, 300, 62, "#FFE0AE") + rect(310, 40, 200, 62, "#C9EFE3") + rect(510, 40, 100, 62, "#fff", extra='stroke-dasharray="7 6"')
    b += text(116, 78, "Nia:", 21, weight=700) + frac(160, 71, 1, 2, 21) + text(384, 78, "Omar:", 21, weight=700) + frac(434, 71, 1, 3, 21) + text(560, 80, "left: ?", 21, weight=700)
    b += '<path d="M10 26v-8h600v8" stroke-width="2"/>'
    return svg(620, 116, b)


def percent_bar(whole, unit, marks, shade=0, labels=None, blanks=()):
    """A 100% bar of ten blocks with two scales: per cent on top, the amount below. `marks` are the per cents that get a number."""
    x0, w, y, h = 40, 560, 44, 56
    b = "".join(rect(x0 + i * w / 10, y, w / 10, h, "#fff") for i in range(10))
    n = shade
    while n > 0:
        k = min(10, n)
        b += rect(x0 + (shade - n) * w / 100, y, k * w / 100, h, "#DCCBF6" if k == 10 else "#FFD9A3")
        n -= k
    for m in marks:
        x = x0 + m * w / 100
        b += '<path d="M%g %gv-9M%g %gv9" stroke-width="2"/>' % (x, y, x, y + h) + text(x, y - 15, "%d%%" % m, 18, weight=700)
        b += rect(x - 25, y + h + 12, 50, 28, "#fff", 5, 'stroke-width="1.6"') if m in blanks else text(x, y + h + 31, unit % (whole * m / 100), 18, weight=700)
    for x, t in labels or ():
        b += text(x0 + x * w / 100, y + 36, t, 17)
    return svg(650, 148, b)


def mint(x, y, h, tint, leaves):
    b = '<path d="M%g %gV%g" stroke-width="3"/>' % (x, y, y - h)
    for i in range(leaves):
        ly = y - h + 8 + i * (h - 16) / max(1, leaves - 1); w = 17 + 5 * (i > 0)
        for sg in (1, -1):
            b += '<path d="M%g %gq%g -14 %g -4q-%g 12 -%g 4z" fill="%s" stroke-width="1.8"/>' % (x, ly, sg * w * .6, sg * w, sg * w * .4, sg * w, tint) if sg == 1 else \
                 '<path d="M%g %gq-%g -14 -%g -4q%g 12 %g 4z" fill="%s" stroke-width="1.8"/>' % (x, ly, w * .6, w, w * .4, w, tint)
    return b


def pot(x, y, w=54, h=40):
    return '<path d="M%g %gh%gl-7 %gh-%gz" fill="#E9B48A"/>' % (x - w / 2, y, w, h, w - 14)


def clones():
    """One parent plant, cuttings, and three clones that look different."""
    b = mint(90, 150, 112, "#8CC47A", 5) + pot(90, 150, 64, 44) + text(90, 220, "parent plant", 18, weight=600)
    b += '<path d="M150 110H232M222 104l10 6l-10 6" stroke-width="2"/>' + text(192, 96, "cuttings", 18)
    for x, h, c, n in ((300, 106, "#5FA651", 5), (400, 74, "#A9CF8E", 3), (500, 46, "#E6EDB4", 2)):
        b += mint(x, 150, h, c, n) + pot(x, 150)
    b += text(400, 220, "clones: the same genes", 18, weight=600)
    return svg(570, 234, b)


def sine(x0, x1, y, amp, lam, step=3):
    n = int((x1 - x0) / step)
    return " ".join("%.1f,%.1f" % (x0 + i * step, y - amp * math.sin(i * step / lam * 2 * math.pi)) for i in range(n + 1))


def wave_parts():
    lam, y, amp, x0 = 180, 120, 56, 30
    b = '<path d="M%d %dH%d" stroke-width="1.6" stroke-dasharray="7 6"/>' % (x0 - 10, y, x0 + 3 * lam + 10)
    b += '<polyline points="%s" stroke="#1F6FB2" stroke-width="4"/>' % sine(x0, x0 + 3 * lam, y, amp, lam)
    c1, c2, c3 = x0 + lam / 4, x0 + 5 * lam / 4, x0 + 9 * lam / 4
    b += arrow(c1, y - 2, c1, y - amp + 3) + label(c1, y - amp / 2, c1 - 18, y + 40, "P")
    b += arrow(c1, y - amp - 16, c2, y - amp - 16) + label((c1 + c2) / 2, y - amp - 16, (c1 + c2) / 2, y - amp - 46, "Q")
    b += label(c3, y - amp, c3 + 56, y - amp - 30, "R") + label(x0 + 7 * lam / 4, y + amp, x0 + 7 * lam / 4 + 52, y + amp + 26, "S")
    return svg(620, 222, b)


def ship_echo():
    b = rect(0, 62, 560, 146, "#DCEEF9", 0, 'stroke="none"') + '<polyline points="%s" stroke="#1F6FB2" stroke-width="2.4"/>' % sine(0, 561, 62, 4, 56)
    b += '<path d="M0 200q70 -14 140 -2t140 2t140 -4t140 6V226H0Z" fill="#E9D8BF"/>'
    b += '<path d="M200 50H360L340 78H222Z" fill="#F4B6A6"/><path d="M240 50V30H300V50M300 38H320V50" fill="#fff"/>'
    b += '<path d="M262 82V190M256 178l6 13l6-13" stroke-width="2.6"/><path d="M300 194V86M294 98l6-13l6 13" stroke-width="2.6" stroke-dasharray="8 5"/>'
    b += text(250, 142, "sound", 18, "end") + text(314, 142, "echo", 18, "start") + text(540, 192, "sea bed", 18, "end")
    return svg(560, 226, b)


def rotor(x, y, r, tint="#fff", turn=0, w=.13):
    """Three blades and a hub."""
    b = ""
    for k in range(3):
        a = math.radians(turn - 90 + 120 * k); ux, uy = math.cos(a), math.sin(a); px, py = -uy * r * w, ux * r * w
        b += '<path d="M%.1f %.1fL%.1f %.1fL%.1f %.1fL%.1f %.1fZ" fill="%s" stroke-width="2"/>' % (
            x, y, x + ux * r * .22 + px, y + uy * r * .22 + py, x + ux * r, y + uy * r, x + ux * r * .15 - px * .35, y + uy * r * .15 - py * .35, tint)
    return b + '<circle cx="%g" cy="%g" r="%.1f" fill="%s"/>' % (x, y, max(3, r * .09), INK)


def model_turbine():
    b = '<circle cx="96" cy="92" r="62" fill="#E3EEF8"/><path d="M96 154V190M62 200H130M70 190H122V200" fill="#C9D8E4"/>'
    for k in range(4):
        a = math.radians(45 + 90 * k); b += '<ellipse cx="%.1f" cy="%.1f" rx="24" ry="12" transform="rotate(%d %.1f %.1f)" fill="#9DBEDB" stroke-width="1.8"/>' % (96 + 28 * math.cos(a), 92 + 28 * math.sin(a), 45 + 90 * k, 96 + 28 * math.cos(a), 92 + 28 * math.sin(a))
    b += '<circle cx="96" cy="92" r="7" fill="%s"/>' % INK
    b += "".join('<path d="M176 %gH236M227 %gl9 6l-9 6" stroke-width="2"/>' % (y, y - 6) for y in (62, 92, 122)) + text(206, 44, "wind", 18)
    b += '<path d="M330 100V200M300 200H360" stroke-width="3"/>' + rotor(330, 92, 74, "#FFE3B8") + text(330, 224, "model turbine", 18) + text(96, 224, "fan", 18)
    b += '<path d="M334 150C400 150 400 176 446 176M334 162C394 162 394 188 446 188" stroke-width="2"/>'
    b += rect(446, 116, 96, 84, "#F4F7F9", 8) + rect(458, 128, 72, 32, "#DFF0D8", 4) + text(494, 151, "0.42 V", 18, weight=700) + text(494, 224, "voltmeter", 18)
    return svg(580, 236, b)


def ripple_tank():
    b = rect(20, 14, 560, 150, "#DCEEF9", 8) + rect(40, 34, 12, 110, "#8A6B4E", 3)
    b += "".join('<path d="M%d 34V144" stroke="#1F6FB2" stroke-width="4"/>' % x for x in range(110, 561, 56))
    b += '<path d="M410 188H470M461 182l9 6l-9 6" stroke-width="2"/>' + text(480, 194, "waves move", 18, "start")
    b += arrow(110, 182, 390, 182) + text(250, 206, "5 waves", 18, weight=700) + text(46, 186, "bar", 18)
    return svg(600, 216, b)


def wind_farm():
    b = '<path d="M0 170C120 96 260 70 360 92S560 150 640 170V206H0Z" fill="#CFE8BF"/>'
    for x, y, r, t in ((130, 120, 34, 10), (220, 98, 36, 50), (316, 92, 36, 85), (412, 104, 36, 25), (500, 132, 34, 70)):
        b += '<path d="M%g %gL%g %gL%g %gL%g %gZ" fill="#fff" stroke-width="2"/>' % (x - 1.6, y - 52, x - 4, y + 12, x + 4, y + 12, x + 1.6, y - 52) + rotor(x, y - 52, r, "#fff", t, .1)
    b += '<path d="M0 188C160 160 420 170 640 184V214H0Z" fill="#A9D18E"/>'
    for x, y, c in ((90, 176, "#F4B6A6"), (130, 184, "#FFE3B8"), (176, 174, "#E3EEF8"), (214, 184, "#F4B6A6")):
        b += rect(x, y, 26, 18, c) + '<path d="M%g %gL%g %gL%g %gZ" fill="#B5651D"/>' % (x - 4, y, x + 13, y - 13, x + 30, y)
    return svg(640, 214, b)


def soup_wraps():
    """Four beakers of hot water in the four wrappings, each with its own texture so that it copies well in black and white."""
    b, w, h, y = "", 92, 92, 62
    names = ("newspaper", "foil", "bubble wrap", "cotton wool"); fills = ("#F1EFE6", "#DCE3E8", "#DDF0F7", "#FFFFFF")
    for i, name in enumerate(names):
        x = 24 + i * 150
        b += "".join('<path d="M%g %gq-7 -9 0 -18t0 -18" stroke-width="1.8"/>' % (x + 26 + 20 * k, 44) for k in range(3))
        if i == 3:                                    # a cloud-shaped edge
            pts = [(x + 6 + 20 * k, y - 1) for k in range(5)] + [(x + w, y + 8 + 19 * k) for k in range(5)] + [(x + w - 6 - 20 * k, y + h + 1) for k in range(5)] + [(x, y + h - 8 - 19 * k) for k in range(5)]
            b += "".join('<circle cx="%g" cy="%g" r="13" fill="#fff" stroke-width="2"/>' % p for p in pts) + rect(x + 2, y + 2, w - 4, h - 4, "#fff", 8, 'stroke="none"')
            b += "".join('<path d="M%g %gq9 -9 17 0" stroke-width="1.5"/>' % (x + 14 + 26 * (k % 3) + 6 * (k // 3 % 2), y + 24 + 24 * (k // 3)) for k in range(9))
        else:
            b += rect(x, y, w, h, fills[i], 6)
        if i == 0:
            b += "".join('<path d="M%g %gh%g" stroke-width="%g"/>' % (x + 10, y + 16 + 9 * k, w - 20 - (k % 3) * 9, 3.4 if k == 0 else 1.4) for k in range(8))
        if i == 1:
            b += "".join('<path d="M%g %gl22 -%g l14 %g l20 -%g" stroke-width="1.4"/>' % (x + 12, y + 26 + 18 * k, 8 + k % 2 * 5, 11, 7) for k in range(4))
        if i == 2:
            b += "".join('<circle cx="%g" cy="%g" r="6.4" fill="#fff" stroke-width="1.5"/>' % (x + 13 + 16.6 * c + (8 if r % 2 else 0), y + 14 + 16 * r) for r in range(5) for c in range(5 if r % 2 == 0 else 4))
        b += '<ellipse cx="%g" cy="%g" rx="%g" ry="8" fill="#F9D9B5"/>' % (x + w / 2, y, w / 2 - 4) + text(x + w / 2, y + h + 34, name, 18)
    return svg(590, 204, b)


def sunlight(x, ys, w=70):
    return "".join('<path d="M%g %gh%gM%g %gl9 6l-9 6" stroke-width="2.2"/>' % (x, y, w, x + w - 9, y - 6) for y in ys)


def moon_orbit():
    """The Moon at four places, seen from above, with the sunlit half white. Letters in the order top, right, bottom, left."""
    cx, cy, r, m = 350, 164, 98, 21
    b = text(20, 58, "sunlight", 18, "start") + sunlight(20, (84, 124, 164, 204, 244), 110)
    b += '<circle cx="%g" cy="%g" r="%g" stroke-width="1.6" stroke-dasharray="6 6"/>' % (cx, cy, r)

    def half(x, y, q, tint):
        return ('<circle cx="%g" cy="%g" r="%g" fill="%s"/><path d="M%g %gA%g %g 0 0 1 %g %gZ" fill="%s"/>' % (x, y, q, tint, x, y - q, q, q, x, y + q, INK))
    b += half(cx, cy, 34, "#CFE6F5") + text(cx, cy + 58, "Earth", 18, weight=600)
    for x, y, n, tx, ty in ((cx, cy - r, "P", cx, cy - r - 30), (cx + r, cy, "Q", cx + r + 38, cy + 7), (cx, cy + r, "R", cx, cy + r + 44), (cx - r, cy, "S", cx - r - 38, cy + 7)):
        b += half(x, y, m, "#fff") + text(tx, ty, n, 22, weight=700)
    return svg(520, 318, b)


def june_tilt():
    """Earth in June: the axis leans 23.4 degrees towards the Sun on the left, and the right half is dark."""
    cx, cy, r, a = 330, 132, 88, math.radians(23.4)
    ux, uy = -math.sin(a), -math.cos(a)                       # from the centre to the North Pole
    b = text(20, 30, "sunlight", 18, "start") + sunlight(20, (56, 94, 132, 170, 208), 150)
    b += '<circle cx="%g" cy="%g" r="%g" fill="#CFE6F5"/><path d="M%g %gA%g %g 0 0 1 %g %gZ" fill="#8C979E"/>' % (cx, cy, r, cx, cy - r, r, r, cx, cy + r)
    b += '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="2.6" stroke-dasharray="9 6"/>' % (cx + ux * (r + 26), cy + uy * (r + 26), cx - ux * (r + 26), cy - uy * (r + 26))
    b += '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="2.6"/>' % (cx + uy * r, cy - ux * r, cx - uy * r, cy + ux * r)
    b += '<circle cx="%.1f" cy="%.1f" r="5" fill="%s"/>' % (cx + ux * r, cy + uy * r, INK)
    b += text(cx + ux * r - 16, cy + uy * r - 8, "North Pole", 18, "end", 600) + text(cx + 92, cy - 32, "equator", 18, "start", 600) + text(cx - ux * (r + 26) + 12, cy - uy * (r + 26) + 4, "axis", 18, "start")
    b += text(cx + 100, 40, "day on the left,", 17, "start") + text(cx + 100, 62, "night on the right", 17, "start")
    return svg(580, 266, b)


def two_rocks():
    """Granite with large crystals and basalt with crystals too small to see, side by side at the same size."""
    rnd, b = random.Random(7), ""
    w, h, nx, ny, y0 = 230, 130, 9, 5, 16
    pt = {(i, j): (20 + w * i / nx + (rnd.uniform(-8, 8) if 0 < i < nx else 0), y0 + h * j / ny + (rnd.uniform(-8, 8) if 0 < j < ny else 0)) for i in range(nx + 1) for j in range(ny + 1)}
    for i in range(nx):
        for j in range(ny):
            q = [pt[i, j], pt[i + 1, j], pt[i + 1, j + 1], pt[i, j + 1]]
            b += '<path d="M%sZ" fill="%s" stroke-width="1.5"/>' % ("L".join("%.1f %.1f" % p for p in q), rnd.choice(["#fff", "#fff", "#F3D9CF", "#F3D9CF", "#D9DDDF", INK]))
    b += rect(20, y0, w, h, "none", 0) + rect(300, y0, w, h, "#7C878D")
    b += "".join('<circle cx="%.1f" cy="%.1f" r=".9" fill="%s" stroke="none"/>' % (rnd.uniform(304, 526), rnd.uniform(y0 + 4, y0 + h - 4), c) for c in ("#fff", INK) for _ in range(130))
    b += text(135, 174, "granite", 19, weight=700) + text(135, 196, "large crystals", 17) + text(415, 174, "basalt", 19, weight=700) + text(415, 196, "crystals too small to see", 17)
    return svg(550, 208, b)


def rock(x, y, s, sharp):
    if sharp:
        p = [(-1, .25), (-.7, -.6), (-.1, -.95), (.5, -.55), (1, -.4), (.75, .45), (.1, .9), (-.55, .7)]
        return '<path d="M%sZ" fill="#E9D3B0"/>' % "L".join("%.1f %.1f" % (x + s * a, y + s * c) for a, c in p)
    return '<ellipse cx="%g" cy="%g" rx="%.1f" ry="%.1f" fill="#E9D3B0"/>' % (x, y, s * .78, s * .62)


def rock_shaker():
    """Shake, sieve, weigh, and what happens to one piece of rock."""
    def step(x):
        return '<path d="M%g 104h34M%g 98l9 6l-9 6" stroke-width="2"/>' % (x, x + 25)
    b = rect(44, 34, 60, 16, "#C9D8E4", 4) + rect(34, 50, 80, 112, "#fff", 12) + '<path d="M36 92H112V150q0 10 -10 10H46q-10 0 -10 -10z" fill="#DCEEF9" stroke-width="1.4"/>'
    b += "".join(rock(x, y, 11, True) for x, y in ((52, 146), (74, 149), (97, 145), (62, 126), (87, 126)))
    b += '<path d="M22 70q-9 14 0 28M12 64q-13 20 0 40M126 70q9 14 0 28M136 64q13 20 0 40" stroke-width="2"/>' + text(74, 190, "shake", 18)
    b += step(158) + '<path d="M214 78H294L282 118H226Z" fill="#fff"/>' + "".join('<path d="M%g 118v6" stroke-width="2"/>' % x for x in range(230, 282, 8))
    b += "".join(rock(x, 106, 10, True) for x in (236, 254, 272)) + '<path d="M240 134v16M254 134v22M268 134v16" stroke="#1F6FB2" stroke-width="2.2" stroke-dasharray="4 5"/>' + text(254, 190, "sieve", 18)
    b += step(312) + '<path d="M366 100H446M406 100V116" stroke-width="3"/>' + "".join(rock(x, 88, 10, True) for x in (386, 406, 426)) + rect(366, 116, 80, 44, "#F4F7F9", 6) + text(406, 145, "44.1 g", 17, weight=700) + text(406, 190, "weigh", 18)
    b += '<path d="M480 24V200" stroke-width="1.4" stroke-dasharray="5 5"/>' + rock(544, 62, 34, True) + text(544, 116, "sharp corners", 17) + rock(544, 150, 32, False) + text(544, 190, "round", 17)
    return svg(620, 206, b)


def asteroid_nudge():
    """The old path leads to Earth (dashed); after the push the new path passes next to it."""
    b = '<path d="M90 60L508 150" stroke-width="2.2" stroke-dasharray="9 7"/><path d="M222 88.5Q400 118 600 46" stroke="#1F6FB2" stroke-width="3.4"/><path d="M588 43l13 2.6l-8 10.6" stroke="#1F6FB2" stroke-width="3"/>'
    b += '<circle cx="548" cy="160" r="44" fill="#CFE6F5"/><path d="M522 142q12 -14 28 -8q-2 16 -14 20q-14 0 -14 -12zM552 172q14 -8 26 2q-4 14 -14 16q-10 -4 -12 -18z" fill="#CFE8BF" stroke-width="1.6"/>' + text(548, 224, "Earth", 18, weight=700)
    b += '<path d="M196 78l16 -14l20 2l14 12l-3 18l-16 12l-20 -3l-13 -11z" fill="#D8CFC2"/><circle cx="214" cy="84" r="4" stroke-width="1.5"/><circle cx="229" cy="93" r="3" stroke-width="1.5"/>' + text(224, 48, "asteroid", 18, weight=700)
    b += '<g transform="translate(196 146) rotate(-68)">' + rect(-10, -9, 22, 18, "#fff", 2, 'stroke-width="2"') + rect(-7, -34, 15, 24, "#9DBEDB", 0, 'stroke-width="1.6"') + rect(-7, 10, 15, 24, "#9DBEDB", 0, 'stroke-width="1.6"') + '<path d="M18 0H34M27 -6l8 6l-8 6" stroke-width="2"/></g>'
    b += text(190, 206, "spacecraft", 18, weight=700) + text(330, 144, "old path", 18) + text(20, 226, "not to scale", 16, "start") + text(430, 72, "new path", 18, fill="#1F6FB2", weight=700)
    return svg(630, 236, b)


def prob_spinner():
    """Eight equal parts: R four times, B three times, G once, and a pointer."""
    cx, cy, r, b = 130, 126, 108, ""
    for i, n in enumerate("RBRGRBRB"):
        a, z, m = (math.radians(45 * i - 90 + d) for d in (0, 45, 22.5))
        b += '<path d="M%g %gL%.1f %.1fA%g %g 0 0 1 %.1f %.1fZ" fill="%s"/>' % (cx, cy, cx + r * math.cos(a), cy + r * math.sin(a), r, r, cx + r * math.cos(z), cy + r * math.sin(z), {"R": "#F9D9D0", "B": "#CFE6F5", "G": "#CFE8BF"}[n])
        b += text(cx + 80 * math.cos(m), cy + 80 * math.sin(m) + 8, n, 24, weight=700)
    a = math.radians(-32)
    b += '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="5"/>' % (cx - 18 * math.cos(a), cy - 18 * math.sin(a), cx + 34 * math.cos(a), cy + 34 * math.sin(a))
    b += '<path d="M%.1f %.1fl-7 -11l20 3l-13 14z" fill="%s" stroke-width="1"/><circle cx="%g" cy="%g" r="7" fill="#fff"/>' % (cx + 34 * math.cos(a), cy + 34 * math.sin(a), INK, cx, cy)
    return svg(260, 250, b)


def prob_cup():
    """The three ways that a paper cup lands."""
    up = '<path d="M%g 40H%gL%g 120H%gZ" fill="#FBEBD3"/><ellipse cx="%g" cy="40" rx="34" ry="8" fill="#fff"/>'
    b = '<g transform="rotate(-78 100 88)"><path d="M66 44H134L122 122H78Z" fill="#FBEBD3"/><ellipse cx="100" cy="44" rx="34" ry="9" fill="#fff"/></g>'
    b += '<path d="M278 40H322L334 120H266Z" fill="#FBEBD3"/><path d="M266 120q34 9 68 0"/>'
    b += up % (466, 534, 522, 478, 500)
    b += '<path d="M20 126H580" stroke-width="1.6" stroke="#8C979E"/>'
    return svg(600, 164, b + text(100, 154, "on its side", 19) + text(300, 154, "upside down", 19) + text(500, 154, "right way up", 19))


def prob_two_bags():
    """Bag X: 3 gold and 7 black. Bag Y: 5 gold and 13 black."""
    def bag(x, w, gold, black, cols, name):
        b = '<path d="M%g 50q-18 60 -8 104q3 10 16 10h%gq13 0 16 -10q10 -44 -8 -104z" fill="#F4F7F9"/>' % (x + 10, w - 36) + '<path d="M%g 50q%g -16 %g 0" />' % (x + 10, (w - 20) / 2, w - 20)
        for i in range(gold + black):
            cx, cy = x + w / 2 + (i % cols - (cols - 1) / 2) * 27, 74 + i // cols * 27
            b += '<circle cx="%g" cy="%g" r="10.5" fill="%s" stroke-width="1.8"/>' % (cx, cy, "#F5C542" if i in PICK[gold] else INK)
        return b + text(x + w / 2, 26, name, 20, weight=700) + text(x + w / 2, 190, "%d gold, %d black" % (gold, black), 18)
    PICK = {3: (1, 6, 8), 5: (2, 6, 9, 13, 16)}
    return svg(520, 204, bag(30, 180, 3, 7, 4, "Bag X") + bag(280, 220, 5, 13, 6, "Bag Y"))


def sock(x, y, fill, turn=0):
    return '<path transform="translate(%g %g) rotate(%g)" d="M-11 -34H11V2q0 5 5 9l12 9q7 7 1 14q-7 7 -16 1L-6 18q-5 -4 -5 -11z" fill="%s" stroke="%s" stroke-width="2.2"/>' % (x, y, turn, fill, INK if fill == "#fff" else "#5B6970")


def prob_sock_drawer():
    b = rect(20, 20, 460, 150, "#E9D3B0", 6) + rect(38, 34, 424, 106, "#FBF3E4", 3) + rect(20, 146, 460, 46, "#D9B98A", 6) + rect(220, 160, 60, 14, "#fff", 7)
    for i, (f, t) in enumerate(((INK, -8), ("#fff", 6), ("#fff", -5), (INK, 9), ("#fff", 12), (INK, -10))):
        b += sock(76 + i * 68, 88, f, t)
    return svg(500, 206, b)


def die(x, y, n, s=54):
    p = {1: "4", 2: "08", 3: "048", 4: "0268", 5: "02468", 6: "035268"}[n]
    return rect(x, y, s, s, "#fff", 10) + "".join('<circle cx="%g" cy="%g" r="5" fill="%s" stroke="none"/>' % (x + s * (.25 + .25 * (int(k) % 3)), y + s * (.25 + .25 * (int(k) // 3)), INK) for k in p)


def prob_dice_game():
    b = ""
    for x, m, n, w, f in ((20, 2, 4, "even: Player A scores", "#CFE6F5"), (330, 3, 4, "odd: Player B scores", "#F9D9D0")):
        b += die(x + 8, 16, m) + text(x + 82, 52, "+", 26) + die(x + 102, 16, n) + text(x + 178, 52, "=", 26) + '<circle cx="%g" cy="43" r="25" fill="%s"/>' % (x + 222, f) + text(x + 222, 51, str(m + n), 24, weight=700) + text(x + 128, 102, w, 19, weight=600)
    return svg(600, 118, b)


def prob_film_night():
    """The three plans: open air, tent, hall."""
    def screen(x):
        return rect(x - 34, 78, 68, 44, "#CFE6F5", 2) + '<path d="M%g 92l14 8l-14 8z" fill="%s" stroke-width="1"/><path d="M%g 122v14M%g 122v14"/>' % (x - 5, INK, x - 24, x + 24)
    b = '<path d="M20 136H610" stroke-width="1.6" stroke="#8C979E"/>'
    b += '<path d="M82 52q-16 0 -16 -13q0 -13 15 -13q4 -14 20 -14q15 0 19 13q17 -1 17 13q0 14 -17 14z" fill="#E5EAED"/>' + "".join('<path d="M%g 58l-4 11" stroke="#1F6FB2"/>' % x for x in (84, 100, 116)) + screen(100)
    b += '<path d="M228 136V70L315 22L402 70V136" fill="#FBF3E4"/><path d="M216 76L315 20L414 76" /><path d="M315 20V8l16 5l-16 5" stroke-width="2"/>' + screen(315)
    b += '<path d="M446 136V58H614V136" fill="#F1E3D8"/><path d="M434 58L530 16L626 58Z" fill="#D9A58A"/>' + screen(530) + "".join(rect(x, 76, 18, 24, "#fff", 1, 'stroke-width="1.6"') for x in (462, 580))
    return svg(640, 172, b + text(100, 162, "1: open air", 19, weight=600) + text(315, 162, "2: tent", 19, weight=600) + text(530, 162, "3: school hall", 19, weight=600))


def on_grid(x0, x1, y0, y1, shapes, mirrors=(), marks=(), u=26):
    """A coordinate grid with shapes: (corners, fill, letter), dashed mirror lines ('x', 1) and named corners (x, y, letter, dx, dy)."""
    X, Y, b = lambda x: 24 + (x - x0) * u, lambda y: 20 + (y1 - y) * u, ""
    num = lambda n: str(n).replace("-", "\u2212")
    for x in range(x0, x1 + 1):
        b += '<path d="M%g %gV%g" stroke="#C6D0D6" stroke-width="1"/>' % (X(x), Y(y1), Y(y0))
    for y in range(y0, y1 + 1):
        b += '<path d="M%g %gH%g" stroke="#C6D0D6" stroke-width="1"/>' % (X(x0), Y(y), X(x1))
    b += '<path d="M%g %gH%gM%g %gV%g" stroke-width="2.4"/>' % (X(x0), Y(0), X(x1) + 6, X(0), Y(y1) - 6, Y(y0))
    for v, fill, name in shapes:
        b += '<polygon points="%s" fill="%s" fill-opacity=".85" stroke-width="2.6"/>' % (" ".join("%g,%g" % (X(x), Y(y)) for x, y in v), fill)
    halo = 'paint-order="stroke" stroke="#fff" stroke-width="4"'
    for a, k in mirrors:
        b += ('<path d="M%g %gV%g" ' % (X(k), Y(y1), Y(y0)) if a == "x" else '<path d="M%g %gH%g" ' % (X(x0), Y(k), X(x1))) + 'stroke="#A3195B" stroke-width="3" stroke-dasharray="9 6"/>'
        b += text(X(k) + 6, Y(y1) + 16, "%s = %s" % (a, num(k)), 15, "start", 700, fill="#A3195B").replace('stroke="none"', halo) if a == "x" else ""
    for x in range(x0, x1 + 1):
        if x:
            b += text(X(x), Y(0) + 17, num(x), 13).replace('stroke="none"', halo)
    for y in range(y0, y1 + 1):
        if y:
            b += text(X(0) - 6, Y(y) + 5, num(y), 13, "end").replace('stroke="none"', halo)
    for v, fill, name in shapes:
        if name:
            a = [(p, v[(i + 1) % len(v)]) for i, p in enumerate(v)]
            w = [p[0] * q[1] - q[0] * p[1] for p, q in a]
            cx, cy = (sum((p[i] + q[i]) * k for (p, q), k in zip(a, w)) / (3 * sum(w)) for i in (0, 1))
            b += text(X(cx), Y(cy) + 7, name, 19, weight=700)
    for x, y, name, dx, dy in marks:
        b += '<circle cx="%g" cy="%g" r="4.6" fill="%s" stroke="none"/>' % (X(x), Y(y), "#1A5E98") + text(X(x) + dx, Y(y) + dy, name, 18, weight=700, fill="#1A5E98").replace('stroke="none"', halo)
    return svg(48 + (x1 - x0) * u, 40 + (y1 - y0) * u, b)


BLUE, PEACH, MINT, ROSE, LILAC = "#D6E6FA", "#FFE0AE", "#C9EFE3", "#F6D3E4", "#E4DAF8"
TF_L = [(1, 1), (3, 1), (3, 2), (2, 2), (2, 4), (1, 4)]
TF_P = [(1, 1), (4, 1), (1, 3)]
TF_K = [(1, 1), (3, 1), (3, 2), (1, 4)]
TF = {
    "tf-corners": lambda: on_grid(-6, 6, -6, 6, [(TF_L, BLUE, "")], marks=[(1, 1, "A", -13, 17), (3, 1, "B", 13, 17), (3, 2, "C", 14, 0), (2, 2, "D", 13, -5), (2, 4, "E", 13, -5), (1, 4, "F", -13, -5)]),
    "tf-describe": lambda: on_grid(-6, 6, -6, 6, [(TF_P, BLUE, "P"), ([(-3, 1), (-6, 1), (-3, 3)], ROSE, "Q"), ([(1, -1), (1, -4), (3, -1)], PEACH, "R"), ([(-5, -4), (-2, -4), (-5, -2)], MINT, "S")]),
    "tf-types": lambda: on_grid(-6, 10, -5, 7, [(TF_K, BLUE, "P"), ([(-5, 2), (-3, 2), (-3, 3), (-5, 5)], MINT, "A"), ([(1, -1), (3, -1), (3, -2), (1, -4)], ROSE, "B"),
                                                ([(-1, -1), (-3, -1), (-3, -2), (-1, -4)], PEACH, "C"), ([(5, 1), (9, 1), (9, 3), (5, 7)], LILAC, "D")], marks=[(3, 1, "K", 14, 16)]),
    "tf-draw": lambda: on_grid(-6, 6, -6, 6, [([(2, 1), (5, 1), (2, 3)], BLUE, "T")]),
    "tf-enlarge": lambda: on_grid(-7, 6, -2, 7, [([(-5, 4), (-3, 4), (-5, 5)], BLUE, "")], marks=[(-6, 6, "C", -13, -6)]),
    "tf-fully": lambda: on_grid(-3, 6, -6, 5, [([(1, 2), (4, 2), (4, 3), (1, 4)], BLUE, "M"), ([(1, -2), (1, -5), (2, -5), (3, -2)], PEACH, "N")]),
    "tf-mirrors": lambda: on_grid(-1, 10, -1, 5, [([(1, 1), (3, 1), (3, 2), (2, 2), (2, 4), (1, 4)], BLUE, "")], [("x", 4), ("x", 7)], u=30),
    "tf-squares": lambda: on_grid(-1, 9, -1, 6, [([(1, 1), (3, 1), (3, 3), (1, 3)], BLUE, "S"), ([(5, 1), (7, 1), (7, 3), (5, 3)], PEACH, "T")], u=30),
}


def one_logo():
    """The logo, 8 cm by 6 cm, and the banner, 200 cm by 120 cm, with a dashed margin of 10 cm."""
    b = rect(40, 40, 176, 132, "#E3F2FB", 4) + '<circle cx="176" cy="76" r="17" fill="#FFD766"/>'
    b += '<path d="M40 172L98 86L136 142L158 114L216 172Z" fill="#9BD3A9"/><path d="M83 108L98 86L113 108L104 103L97 110L90 103Z" fill="#fff"/>'
    b += text(128, 200, "8 cm", 19, weight=700) + text(30, 112, "6 cm", 19, "end", 700).replace('x="30" y="112"', 'x="0" y="0" transform="translate(26 82) rotate(-90)"') + text(128, 26, "The logo", 19)
    b += rect(290, 28, 270, 162, "#fff", 4) + rect(303.5, 41.5, 243, 135, "none", 2, 'stroke="#A3195B" stroke-width="2" stroke-dasharray="8 6"') + text(425, 116, "banner", 21)
    b += text(425, 214, "200 cm", 19, weight=700) + text(572, 116, "120 cm", 19, "start", 700) + text(425, 20, "at least 10 cm of white on every side", 16, fill="#A3195B")
    return svg(650, 226, b)


def hazard(x, y, r, mark):
    """A warning diamond with a red edge, centred on (x, y)."""
    d = lambda q: "M%g %gL%g %gL%g %gL%g %gz" % (x, y - q, x + q, y, x, y + q, x - q, y)
    b = '<path d="%s" fill="#fff" stroke="#C62839" stroke-width="7"/>' % d(r)
    if mark == "flame":
        return b + '<path d="M%g %gc20 14 24 30 14 42c-3 -8 -7 -11 -11 -13c2 9 -3 17 -10 21c-18 -8 -20 -24 -7 -35c2 6 5 8 8 9c4 -8 6 -15 6 -24z" fill="%s" stroke="none"/><path d="M%g %gh36" stroke-width="4"/>' % (x - 1, y - 26, INK, x - 18, y + 29)
    if mark == "corrosive":
        return b + ('<path d="M%g %gl15 -9M%g %gl15 9" stroke-width="7"/>' % (x - 28, y - 14, x + 13, y - 23)
                    + "".join('<path d="M%g %gq5 7 0 10q-5 -3 0 -10z" fill="%s" stroke="none"/>' % (x + dx, y + dy, INK) for dx, dy in ((-13, -14), (-19, -2), (13, -14), (19, -2)))
                    + '<path d="M%g %gh11l4 6h6l4 -6h9M%g %gh12q3 6 8 6t8 -6h6" stroke-width="5"/>' % (x - 34, y + 14, x + 2, y + 14))
    return b + '<path d="M%g %gl5 28h2l5 -28z" fill="%s" stroke="none"/><circle cx="%g" cy="%g" r="5.4" fill="%s" stroke="none"/>' % (x - 6, y - 24, INK, x, y + 17, INK)


def hazard_signs():
    """Three warning signs: P flammable, Q corrosive, R harmful or irritant."""
    b = ""
    for i, (k, c) in enumerate((("flame", "P"), ("corrosive", "Q"), ("harm", "R"))):
        b += hazard(80 + i * 150, 72, 58, k) + text(80 + i * 150, 156, c, 22, weight=700)
    return svg(460, 166, b)


def indicator_bars():
    """Three indicators on one pH scale. The middle part of each bar is the range where the colour changes."""
    X = lambda q: 172 + q * 26
    b = ""
    for i, (name, lo, hi, a, z, ca, cz) in enumerate((("methyl orange", 3.1, 4.4, "red", "yellow", "#F4B6B0", "#FBECB4"),
                                                      ("bromothymol blue", 6.0, 7.6, "yellow", "blue", "#FBECB4", "#BCCFEA"),
                                                      ("phenolphthalein", 8.2, 10, "no colour", "pink", "#FFFFFF", "#F6C3DA"))):
        y = 14 + i * 44
        b += text(158, y + 22, name, 17, "end", 700) + rect(X(0), y, X(lo) - X(0), 32, ca, 0, 'stroke-width="1.8"') + rect(X(hi), y, X(14) - X(hi), 32, cz, 0, 'stroke-width="1.8"')
        b += rect(X(lo), y, X(hi) - X(lo), 32, "#D9DEE1", 0, 'stroke-width="1.8"')
        for q in (0, 12, 24, 36, 48):
            if X(lo) + q + 8 < X(hi):
                b += '<path d="M%g %gl9 -32" stroke-width="1.4"/>' % (X(lo) + q + 1, y + 32)
        b += (text((X(0) + X(lo)) / 2, y + 22, a, 16)) + text((X(hi) + X(14)) / 2, y + 22, z, 16)
    b += '<path d="M%g 154H%g"/>' % (X(0), X(14)) + "".join('<path d="M%g 154v7"/>' % X(n) + text(X(n), 178, str(n), 15) for n in range(15)) + text(158, 178, "pH", 17, "end", 700)
    return svg(556, 188, b)


def beaker(x, y, w, h, fill, level):
    """A beaker standing on (x, y), its middle at x, filled up to level (0 to 1)."""
    return (rect(x - w / 2, y - h * level, w, h * level, fill, 0, 'stroke="none"') +
            '<path d="M%g %gV%gH%gV%gl6 -6"/>' % (x - w / 2, y - h, y, x + w / 2, y - h))


def salt_steps():
    """Making copper sulfate: react, filter, evaporate, crystals."""
    dots = lambda pts: "".join('<circle cx="%g" cy="%g" r="2.6" fill="%s" stroke="none"/>' % (x, y, INK) for x, y in pts)
    b = ""
    # 1 react: warm acid, black powder, a spatula and a flame
    b += beaker(74, 128, 72, 78, "#BFDDF3", .62) + dots([(48 + i * 7, 124 - (i % 2) * 5) for i in range(8)]) + '<path d="M96 24L78 116" stroke-width="3.4"/><path d="M34 128H114M44 128L36 168M104 128L112 168"/>'
    b += '<path d="M74 138q13 12 0 27q-13 -15 0 -27z" fill="#F7B267" stroke-width="2"/>' + '<path d="M22 34l26 10" stroke-width="6"/>' + dots([(50, 50), (54, 58), (51, 66)])
    # 2 filter: funnel with black powder, blue drops into a flask
    b += '<path d="M176 40H252L220 88V108H208V88z" fill="#fff"/><path d="M184 46L214 88L244 46" stroke-width="1.8"/>' + dots([(204, 72), (210, 78), (217, 78), (223, 72), (214, 70)]) + '<path d="M204 104V120L178 164H250L224 120V104"/><path d="M190 144H238L249 163H179z" fill="#8FC1E8" stroke="none"/><path d="M178 164H250"/><path d="M214 112v8" stroke="#1F6FB2" stroke-width="3.4"/>'
    # 3 leave: a wide dish, water vapour going up
    b += '<path d="M302 132q2 32 34 32h22q32 0 34 -32z" fill="#6FAEE0"/><path d="M296 132H398"/>' + "".join('<path d="M%d 116q-8 -12 0 -24t0 -24"/><path d="M%d 74l5 -8l5 8"/>' % (x, x - 5) for x in (322, 347, 372))
    # 4 crystals
    b += '<path d="M438 146q2 20 30 20h34q28 0 30 -20z" fill="#EAF3FA"/><path d="M432 146H538"/>'
    for x, y, k in ((462, 146, 1), (484, 146, 1.35), (508, 146, 1.05)):
        b += '<path d="M%g %gl%g %gl%g %gl%g %gl%g %gz" fill="#4C93D6"/><path d="M%g %gl%g %gv%g" stroke-width="1.6"/>' % (x - 11 * k, y, 0, -20 * k, 9 * k, -9 * k, 13 * k, 8 * k, 0, 21 * k, x - 11 * k, y - 20 * k, 12 * k, 7 * k, 13 * k)
    for x, n, t in ((74, "1", "React"), (214, "2", "Filter"), (347, "3", "Leave"), (485, "4", "Dry")):
        b += text(x, 198, n + "  " + t, 19, weight=700)
    b += "".join('<path d="M%g 100h18m-7 -6l7 6l-7 6" stroke-width="2.6"/>' % x for x in (134, 266, 408))
    return svg(556, 210, b)


def tablet_test():
    """A tablet on a balance, crushed, then in water with an indicator while acid is added from a burette."""
    b = rect(20, 150, 104, 34, "#E6E1F7", 6) + rect(44, 158, 56, 18, "#fff", 3) + text(72, 173, "1.4 g", 15) + '<path d="M30 150V142H114V150"/>' + '<ellipse cx="72" cy="135" rx="24" ry="8" fill="#FBE3AE"/><path d="M48 130v5M96 130v5"/><ellipse cx="72" cy="129" rx="24" ry="8" fill="#FDF3D3"/>'
    b += '<path d="M142 140h30m-8 -7l8 7l-8 7" stroke-width="2.6"/>'
    b += '<path d="M190 128q2 52 44 52t44 -52z" fill="#EDEFF0"/><path d="M184 128H284"/><path d="M268 60L240 150" stroke-width="13"/><path d="M268 60L240 150" stroke="#fff" stroke-width="8"/>' + "".join('<circle cx="%g" cy="%g" r="3" fill="#C9A227" stroke="none"/>' % q for q in ((216, 164), (226, 168), (252, 166), (244, 171), (234, 162)))
    b += '<path d="M298 140h30m-8 -7l8 7l-8 7" stroke-width="2.6"/>'
    b += rect(402, 10, 20, 86, "#fff") + rect(402, 34, 20, 62, "#F9D5D8", 0, 'stroke-width="1.8"') + "".join('<path d="M402 %gh9" stroke-width="1.6"/>' % (22 + 12 * i) for i in range(7)) + '<path d="M396 102h32M412 96v18M412 120v6"/>'
    b += beaker(412, 184, 96, 66, "#CFE3F7", .66) + '<path d="M484 18V184M424 58H484M462 184h40" stroke-width="3"/>' + text(392, 40, "acid", 17, "end") + text(412, 208, "tablet, water, indicator", 17)
    b += text(72, 208, "weigh", 17) + text(234, 208, "crush", 17)
    return svg(520, 224, b)


def eggshell_cups():
    """Six cups with pieces of eggshell, one for each drink."""
    b = ""
    for i, (n, c) in enumerate((("lemon juice", "#FBE58A"), ("cola", "#B08968"), ("apple juice", "#F2C879"), ("orange juice", "#F8B26A"), ("sparkling water", "#DCEBF5"), ("tap water", "#EAF3FA"))):
        x = 50 + i * 88
        b += '<path d="M%g 62L%g 132H%gL%g 62z" fill="%s" stroke="none"/><path d="M%g 40L%g 132H%gL%g 40z"/>' % (x - 28, x - 22, x + 22, x + 28, c, x - 30, x - 22, x + 22, x + 30)
        b += "".join('<path d="M%g %gq6 -9 14 -4l-3 8z" fill="#fff" stroke-width="1.8"/>' % (x + dx, y) for dx, y in ((-17, 129), (-1, 128), (-9, 119)))
        if n in ("cola", "sparkling water"):
            b += "".join('<circle cx="%g" cy="%g" r="2.6" stroke-width="1.5" fill="#fff"/>' % (x + dx, y) for dx, y in ((-12, 80), (4, 92), (12, 74), (-4, 104)))
        w = n.split(" ")
        b += text(x, 156, w[0], 17) + (text(x, 175, w[1], 17) if len(w) > 1 else "")
    b += text(270, 22, "24 hours, 100 ml in each cup, 5.00 g of eggshell", 18, weight=700)
    return svg(540, 184, b)


def lime_lake():
    """A lake with a boat that spreads lime, forest, a wetland and a village."""
    tree = lambda x, y, s=1: '<path d="M%g %gl%g %gh%gz" fill="#BFDDB8"/><path d="M%g %gv%g" stroke-width="3"/>' % (x, y - 44 * s, 15 * s, 36 * s, -30 * s, x, y - 8 * s, 9 * s)
    b = '<path d="M0 66q60 -30 130 -14t150 -8t240 16V210H0z" fill="#EAF1DD" stroke="none"/><path d="M0 66q60 -30 130 -14t150 -8t240 16"/>'
    b += '<path d="M120 116q60 -26 150 -20t132 26q28 24 -30 48t-150 14t-124 -26q-14 -22 22 -42z" fill="#C5E0F2"/>'
    b += "".join(tree(x, y, s) for x, y, s in ((36, 104, 1), (68, 96, .9), (96, 112, 1), (52, 134, 1.05), (22, 152, 1), (398, 92, .8), (424, 100, .9)))
    b += '<path d="M218 128H298L286 146H230z" fill="#F7D9A8"/>' + rect(236, 108, 24, 20, "#fff") + '<path d="M298 126q18 -16 34 4" stroke-dasharray="1 6" stroke-width="4"/><path d="M298 128q24 -8 44 14" stroke-dasharray="1 6" stroke-width="4"/>'
    b += '<path d="M176 158q14 -12 28 0q-14 12 -28 0zM176 158l-10 -7v14z" fill="#fff" stroke-width="2"/>'
    b += '<path d="M424 196q40 -26 96 -20V210H424z" fill="#D9E8C4" stroke="none"/>' + "".join('<path d="M%d 200v-20M%d 200l-7 -14M%d 200l7 -14" stroke-width="2"/>' % (x, x, x) for x in (440, 468, 496))
    b += rect(446, 104, 30, 24, "#fff") + '<path d="M440 104L461 86L482 104z" fill="#F4B6B0"/>' + rect(488, 110, 24, 20, "#fff") + '<path d="M483 110L500 96L517 110z" fill="#F4B6B0"/>'
    b += text(150, 138, "lake", 17, weight=700) + text(62, 178, "forest", 17, weight=700) + text(478, 150, "village", 17, weight=700) + text(468, 224, "wetland", 17, weight=700) + text(318, 163, "lime", 16, "start")
    return svg(530, 232, b)


def qd_corner():
    """x squared with three x strips on the right and three below. The 3 by 3 corner is missing."""
    a, w, x0, y0 = 150, 24, 60, 34
    b = rect(x0, y0, a, a, "#BFDDF3") + text(x0 + a / 2, y0 + a / 2 + 9, "x²", 30, weight=700)
    for i in range(3):
        b += rect(x0 + a + i * w, y0, w, a, "#F9D5E3", 0, 'stroke-width="2"') + rect(x0, y0 + a + i * w, a, w, "#F9D5E3", 0, 'stroke-width="2"')
        b += text(x0 + a + i * w + w / 2, y0 + a / 2 + 6, "x", 17, italic=True) + text(x0 + a / 2, y0 + a + i * w + 18, "x", 17, italic=True)
    b += rect(x0 + a, y0 + a, 3 * w, 3 * w, "#FFF8DD", 0, 'stroke-dasharray="7 6"') + text(x0 + a + 1.5 * w, y0 + a + 1.5 * w + 13, "?", 38, weight=700)
    b += text(x0 + a / 2, 24, "x", 20, italic=True) + text(x0 + a + 1.5 * w, 24, "3", 20) + text(x0 - 16, y0 + a / 2 + 6, "x", 20, italic=True) + text(x0 - 16, y0 + a + 1.5 * w + 7, "3", 20)
    return svg(330, 272, b)


def qd_words():
    """y = x^2 - 6x + 5 with letters: A y-intercept, B a root, C turning point, D line of symmetry."""
    u, ox, oy = 30, 66, 218
    X, Y = (lambda x: ox + x * u), (lambda y: oy - y * u)
    b = '<g stroke="#C3CFD4" stroke-width="1">' + "".join('<path d="M%d %dV%d"/>' % (X(i), Y(-5), Y(6)) for i in range(-1, 8)) + "".join('<path d="M%d %dH%d"/>' % (X(-1), Y(j), X(7)) for j in range(-5, 7)) + "</g>"
    b += '<path d="M%d %dH%dM%d %dV%d"/>' % (X(-1) - 8, Y(0), X(7) + 14, X(0), Y(-5) + 8, Y(6) - 12)
    b += '<path d="M%d %dl10 6l-10 6M%d %dl6 -10l6 10"/>' % (X(7) + 6, Y(0) - 6, X(0) - 6, Y(6) - 2)
    b += '<path d="M%d %dV%d" stroke-dasharray="9 7"/>' % (X(3), Y(6), Y(-5))
    pts = [(-.16 + i * .06, (-.16 + i * .06) ** 2 - 6 * (-.16 + i * .06) + 5) for i in range(106)]
    b += '<path d="M%s" stroke="#7B3FBF" stroke-width="3.6"/>' % "L".join("%.1f %.1f" % (X(x), Y(y)) for x, y in pts)
    b += "".join(text(X(i) + (12 if i in (3, 5) else 0), Y(0) + 20, str(i), 15) for i in (2, 3, 5, 7)) + "".join(text(X(0) - 9, Y(j) + 5, str(j).replace("-", "−"), 15, "end") for j in (-4, -3, -2, -1, 1, 2, 3, 4))
    b += label(X(0), Y(5), X(1.5), Y(5.4), "A") + label(X(1), Y(0), X(1.9), Y(1.7), "B") + label(X(3), Y(-4), X(4.7), Y(-4.3), "C") + label(X(3), Y(3), X(4.3), Y(3.4), "D")
    return svg(330, 392, b)


def qd_fountain():
    """A jet that starts at a nozzle on the ground and lands again. x along the ground, h up."""
    u, ox, oy = 72, 66, 236
    X, Y = (lambda x: ox + x * u), (lambda y: oy - y * 46)
    pts = [(i * .05, 4 * i * .05 - (i * .05) ** 2) for i in range(81)]
    line = "L".join("%.1f %.1f" % (X(x), Y(y)) for x, y in pts)
    b = '<path d="M%d %dh%dl-20 24h-%dz" fill="#CFE3F7"/>' % (X(-.6), oy, 5.2 * u, 5.2 * u - 40)
    b += '<path d="M%s" stroke="#5FA8E4" stroke-width="13"/><path d="M%s" stroke="#D8ECFB" stroke-width="4.5"/>' % (line, line)
    b += "".join('<circle cx="%g" cy="%g" r="%g" fill="#8FC1E8" stroke-width="1.6"/>' % q for q in ((X(4) + 20, oy - 24, 5), (X(4) - 22, oy - 18, 4), (X(4) + 8, oy - 38, 3.4), (X(3.4), Y(3.0) - 14, 3.6)))
    b += rect(X(0) - 11, oy - 22, 22, 24, "#D9DEE1", 3) + text(X(0) - 2, oy + 48, "nozzle", 18)
    b += '<path d="M%g %gV%g" stroke-dasharray="6 6"/><path d="M%g %gl5 -9l5 9M%g %gl5 9l5 -9" stroke-width="2"/>' % (X(1.2), oy - 4, Y(3.36) + 12, X(1.2) - 5, Y(3.36) + 20, X(1.2) - 5, oy - 12)
    b += text(X(1.2) + 13, oy - 62, "h", 24, "start", 700, True) + '<path d="M%g %gH%gm-8 -5l8 5l-8 5" stroke-width="2"/>' % (X(0) + 16, oy + 12, X(1.2)) + text(X(.78), oy + 47, "x", 24, "middle", 700, True)
    return svg(420, 296, b)


def qd_arch():
    """The arch, 8 m by 6 m, and the float: roof 4 m wide at 4.3 m, dragon's head 1 m wide at 5.6 m. Drawn to scale."""
    u, ox, oy = 46, 96, 330
    X, Y = (lambda x: ox + x * u), (lambda y: oy - y * u)
    curve = "L".join("%.1f %.1f" % (X(i * .1), Y(.375 * i * .1 * (8 - i * .1))) for i in range(81))
    b = '<path d="M%g %gV%gH%gV%gH%gL%sL%g %gz" fill="#E9E1D3" fill-rule="evenodd"/>' % (X(-1), oy, Y(6.7), X(9), oy, X(8), "L".join(reversed(curve.split("L"))), X(-1), oy)
    b += "".join('<path d="M%g %gh%g" stroke="#B9AB90" stroke-width="1.6"/>' % (X(x), Y(y), w * u) for x, y, w in ((-.8, 6.2, 1.1), (.9, 6.3, 1.2), (6, 6.3, 1.1), (7.6, 6.2, 1.1), (-.8, 5.2, 1.2), (.7, 5.1, .8), (6.7, 5.1, .7), (7.8, 5.2, .9), (-.7, 4, .9), (.4, 3.6, .6), (7.1, 3.7, .6), (8, 4.1, .8), (-.8, 2.6, .9), (8.1, 2.6, .7), (-.7, 1.2, .5), (8.3, 1.2, .5)))
    b += '<path d="M%g %gH%g"/>' % (X(-1.4), oy, X(9.4))
    b += rect(X(2), Y(4.3), 4 * u, 3.6 * u, "#CFE8BF", 4) + '<path d="M%g %gH%g" stroke-width="5"/>' % (X(2), Y(4.3), X(6))
    b += "".join('<circle cx="%g" cy="%g" r="%g" fill="#5B666B"/><circle cx="%g" cy="%g" r="6" fill="#fff"/>' % (X(x), Y(.38), .38 * u, X(x), Y(.38)) for x in (2.8, 5.2))
    b += '<path d="M%g %gV%gq0 -%g %g -%gq%g 0 %g %gV%gz" fill="#F6B48A"/>' % (X(3.5), Y(4.3), Y(5.25), .35 * u, .5 * u, .35 * u, .5 * u, .5 * u, .35 * u, Y(4.3))
    b += '<circle cx="%g" cy="%g" r="4" fill="%s" stroke="none"/><circle cx="%g" cy="%g" r="4" fill="%s" stroke="none"/><path d="M%g %gl6 8l6 -8l6 8l6 -8l6 8l6 -8" fill="#fff" stroke-width="2"/><path d="M%g %gl-7 -9l9 3M%g %gl7 -9l-9 3" stroke-width="2"/>' % (X(3.8), Y(5.1), INK, X(4.2), Y(5.1), INK, X(4) - 18, Y(4.75), X(3.78), Y(5.32), X(4.22), Y(5.32))
    dim = lambda x1, y1, x2, y2: '<path d="M%g %gL%g %g" stroke-width="1.8"/><circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/><circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/>' % (x1, y1, x2, y2, x1, y1, INK, x2, y2, INK)
    b += dim(X(0), oy + 20, X(8), oy + 20) + text(X(4), oy + 42, "8.0 m", 18, weight=700)
    b += dim(X(2), Y(2.35), X(6), Y(2.35)) + rect(X(4) - 30, Y(2.35) - 13, 60, 26, "#CFE8BF", 0, 'stroke="none"') + text(X(4), Y(2.35) + 6, "4.0 m", 18, weight=700)
    b += dim(X(5.55), oy - 2, X(5.55), Y(4.3) + 3) + rect(X(5.55) - 24, Y(1.45) - 13, 48, 26, "#CFE8BF", 0, 'stroke="none"') + text(X(5.55), Y(1.45) + 6, "4.3 m", 17, weight=700)
    b += dim(X(-1.9), oy, X(-1.9), Y(6)) + '<path d="M%g %gH%g" stroke-dasharray="5 6" stroke-width="1.6"/>' % (X(-1.8), Y(6), X(4)) + text(X(-1.9) - 6, Y(3) + 6, "6.0 m", 18, "end", 700)
    b += '<path d="M%g %gH%g" stroke-dasharray="5 6" stroke-width="1.6"/>' % (X(4.5), Y(5.6), X(9.7)) + dim(X(9.8), oy, X(9.8), Y(5.6)) + text(X(9.8) + 7, Y(2.8) + 6, "5.6 m", 18, "start", 700)
    b = '<g transform="translate(54 0)">' + b + "</g>"
    return svg(676, 384, b)


def tr_halves():
    """A 3, 4, 5 triangle with a half circle on each side, drawn to scale."""
    u, x0, y0 = 40, 116, 214
    A, B, C = (x0 + 4 * u, y0), (x0, y0 - 3 * u), (x0, y0)
    b = '<path d="M%g %gA%g %g 0 0 0 %g %g" fill="#F9D5E3"/>' % (C[0], C[1], 2 * u, 2 * u, A[0], A[1])
    b += '<path d="M%g %gA%g %g 0 0 0 %g %g" fill="#F9D5E3"/>' % (B[0], B[1], 1.5 * u, 1.5 * u, C[0], C[1])
    b += '<path d="M%g %gA%g %g 0 0 1 %g %g" fill="#BFDDF3"/>' % (B[0], B[1], 2.5 * u, 2.5 * u, A[0], A[1])
    b += '<path d="M%g %gL%g %gL%g %gz" fill="#FFF8DD" stroke-width="3"/>' % (A + B + C)
    b += '<path d="M%g %gh14v14" stroke-width="2"/>' % (C[0], C[1] - 14)
    b += text(x0 + 2 * u, y0 - 9, "4 cm", 17, weight=700) + text(x0 + 8, y0 - 1.35 * u, "3 cm", 17, "start", 700) + text(x0 + 2.05 * u, y0 - 1.75 * u, "5 cm", 17, "start", 700)
    return svg(350, 310, b)


def tr_strips():
    """The same triangle with a strip 2 cm tall on each side."""
    u, x0, y0 = 32, 96, 156
    A, B, C = (x0 + 4 * u, y0), (x0, y0 - 3 * u), (x0, y0)
    nx, ny = .6 * 2 * u, -.8 * 2 * u
    b = rect(x0, y0, 4 * u, 2 * u, "#F9D5E3") + rect(x0 - 2 * u, y0 - 3 * u, 2 * u, 3 * u, "#F9D5E3")
    b += '<path d="M%g %gL%g %gL%g %gL%g %gz" fill="#BFDDF3"/>' % (B + A + (A[0] + nx, A[1] + ny) + (B[0] + nx, B[1] + ny))
    b += '<path d="M%g %gL%g %gL%g %gz" fill="#FFF8DD" stroke-width="3"/><path d="M%g %gh13v13" stroke-width="2"/>' % (A + B + C + (C[0], C[1] - 13))
    b += text(x0 + 2 * u, y0 - 7, "4 cm", 15, weight=700) + text(x0 + 6, y0 - 1.3 * u, "3 cm", 15, "start", 700)
    b += text(x0 + 2 * u, y0 + u + 6, "2 cm tall", 15) + text(x0 - u, y0 - 1.5 * u + 5, "2 cm", 15) + text(A[0] - 2 * u + nx / 2 + 2, A[1] - 1.5 * u + ny / 2 + 5, "2 cm", 15)
    return svg(290, 236, b)


def tr_moons():
    """Half circles on the two short sides, and one on the long side drawn through the right angle: two moons are left."""
    u, x0, y0 = 26, 60, 196
    A, B = (x0, y0), (x0 + 10 * u, y0)
    C = (x0 + 3.6 * u, y0 - 4.8 * u)
    b = '<path d="M%g %gA%g %g 0 0 1 %g %gA%g %g 0 0 1 %g %g" fill="#F9D5E3"/>' % (A + (3 * u, 3 * u) + C + (4 * u, 4 * u) + B)
    b += '<path d="M%g %gA%g %g 0 0 1 %g %g" fill="#fff"/>' % (A + (5 * u, 5 * u) + B)
    b += '<path d="M%g %gL%g %gL%g %gz" fill="#FFF8DD" stroke-width="3"/>' % (A + C + B)
    b += text(A[0] + 2.5 * u, A[1] - 1.7 * u, "a", 19, "middle", 700, True) + text(B[0] - 3.8 * u, B[1] - 1.7 * u, "b", 19, "middle", 700, True) + text((A[0] + B[0]) / 2, y0 + 22, "c", 19, "middle", 700, True)
    return svg(390, 228, b)


def tr_ramp():
    """The library from the side: platform 0.72 m high, 7.0 m of free ground, then the fence. Heights are drawn four times too large."""
    x0, y0, u, v = 96, 176, 58, 58 * 2.1
    h = .72 * v
    b = '<path d="M10 %gH560"/>' % y0 + '<path d="M%g %gV30H10V%gz" fill="#E9E1D3"/>' % (x0 - 44, y0, y0)
    b += rect(18, y0 - h - 74, 26, 74, "#BCCFEA", 2) + '<circle cx="38" cy="%g" r="2.4" fill="%s"/>' % (y0 - h - 36, INK)
    b += rect(x0 - 44, y0 - h, 44, h, "#D9DEE1") + '<path d="M%g %gH%g" stroke-width="4"/>' % (x0 - 44, y0 - h, x0)
    b += "".join('<path d="M%g %gV%g"/>' % (x0 + 7 * u + 4 + i * 14, y0, y0 - 74 + (i % 2) * 5) for i in range(4)) + '<path d="M%g %gh48M%g %gh48"/>' % (x0 + 7 * u + 1, y0 - 56, x0 + 7 * u + 1, y0 - 24)
    b += '<path d="M%g %gL%g %g" stroke-dasharray="9 7" stroke="#A6155B" stroke-width="3"/>' % (x0, y0 - h, x0 + 5.6 * u, y0) + text(x0 + 3.1 * u, y0 - h * .62, "ramp?", 19, "start", 700, fill="#A6155B")
    dim = lambda a, c, d, e: '<path d="M%g %gL%g %g" stroke-width="1.8"/><circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/><circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/>' % (a, c, d, e, a, c, INK, d, e, INK)
    b += dim(x0, y0 + 22, x0 + 7 * u, y0 + 22) + text(x0 + 3.5 * u, y0 + 46, "7.0 m of flat ground", 18, weight=700)
    b += dim(x0 + 14, y0 - 1, x0 + 14, y0 - h) + rect(x0 + 21, y0 - h * .42 - 13, 58, 24, "#fff", 0, 'stroke="none"') + text(x0 + 24, y0 - h * .42 + 5, "0.72 m", 17, "start", 700)
    b += text(x0 - 36, y0 - h - 10, "platform", 15, "start") + text(x0 + 7 * u + 26, y0 - 84, "fence", 16) + text(560, 22, "not to scale", 14, "end", italic=True)
    return svg(570, 236, b)


def tr_turn():
    """The turning ramp from above: two lanes side by side and a flat landing at the turn."""
    x0, y0, u = 92, 34, 58
    b = rect(x0 - 66, y0, 66, 58, "#D9DEE1") + text(x0 - 33, y0 + 34, "platform", 14)
    b += rect(x0, y0, 4.32 * u, 52, "#F9D5E3") + rect(x0, y0 + 60, 4.32 * u, 52, "#F9D5E3") + rect(x0 + 4.32 * u, y0, 1.53 * u, 112, "#D9DEE1")
    b += text(x0 + 4.32 * u + .76 * u, y0 + 52, "flat", 16, weight=700) + text(x0 + 4.32 * u + .76 * u, y0 + 72, "landing", 16, weight=700)
    ar = lambda a, c, d: '<path d="M%g %gH%gm%g -6l%g 6l%g 6" stroke-width="2.6"/>' % (a, c, d, -8 if d > a else 8, 8 if d > a else -8, -8 if d > a else 8)
    b += ar(x0 + 24, y0 + 86, x0 + 3.9 * u) + ar(x0 + 3.9 * u, y0 + 26, x0 + 24) + text(x0 + 2.1 * u, y0 + 79, "up", 16) + text(x0 + 2.1 * u, y0 + 19, "up", 16)
    b += '<path d="M%g %gV%g" stroke-width="5"/>' % (x0 + 7 * u, y0 - 14, y0 + 124) + text(x0 + 7 * u + 10, y0 + 60, "fence", 16, "start")
    dim = lambda a, d, y, t: '<path d="M%g %gH%g" stroke-width="1.8"/><circle cx="%g" cy="%g" r="3.4" fill="%s" stroke="none"/><circle cx="%g" cy="%g" r="3.4" fill="%s" stroke="none"/>' % (a, y, d, a, y, INK, d, y, INK) + text((a + d) / 2, y + 22, t, 17, weight=700)
    b += dim(x0 + 4.32 * u, x0 + 5.85 * u, y0 + 128, "1.53 m") + dim(x0, x0 + 7 * u, y0 + 168, "7.0 m")
    return svg(560, 236, b)


def tr_clinometer():
    """A protractor with a straw along its flat edge, tilted up, and a string with a weight that hangs straight down."""
    a = math.radians(38)
    cx, cy, r = 150, 96, 92
    rot = 'transform="rotate(-38 %g %g)"' % (cx, cy)
    b = '<g %s><path d="M%g %gA%g %g 0 0 0 %g %gz" fill="#E6F3E3"/>' % (rot, cx - r, cy, r, r, cx + r, cy)
    for d in range(0, 181, 10):
        q = math.radians(d)
        k = 14 if d % 30 == 0 else 8
        b += '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="1.6"/>' % (cx + r * math.cos(q), cy + r * math.sin(q), cx + (r - k) * math.cos(q), cy + (r - k) * math.sin(q))
    for d in (30, 60, 90, 120, 150):
        q = math.radians(d)
        b += text(cx + (r - 27) * math.cos(q), cy + (r - 27) * math.sin(q) + 5, str(180 - d), 13)
    b += rect(cx - r - 26, cy - 11, 2 * r + 60, 11, "#F8CBAE", 4) + "</g>"
    b += '<path d="M%g %gV%g" stroke="#A6155B" stroke-width="2.6"/><circle cx="%g" cy="%g" r="11" fill="#5B666B"/>' % (cx, cy, cy + 130, cx, cy + 141)
    ex, ey = cx - (r + 44) * math.cos(a), cy + (r + 44) * math.sin(a)
    b += '<path d="M%g %gq14 -13 28 0q-14 13 -28 0z" fill="#fff" transform="rotate(-38 %g %g)"/><circle cx="%g" cy="%g" r="4.4" fill="%s" stroke="none"/>' % (ex - 24, ey, ex - 10, ey, ex - 9, ey, INK)
    b += text(cx + r * math.cos(a) + 34, cy - r * math.sin(a) + 4, "straw", 17, "start", 700) + text(cx + 14, cy + 124, "string", 17, "start", 700) + text(cx + 20, cy + 147, "weight", 17, "start", 700) + text(cx + r + 6, cy + 44, "protractor", 17, "start", 700)
    return svg(350, 260, b)


def tr_building():
    """Someone looks up at the top of a school. The line of sight starts at eye height."""
    x0, y0, ey = 52, 232, 38
    X, top = 420, 34
    b = '<path d="M14 %gH560"/>' % y0
    b += rect(X, top, 124, y0 - top, "#F8CBAE") + "".join(rect(X + 14 + i * 36, top + 22 + j * 44, 22, 24, "#D6E9F8", 2) for i in range(3) for j in range(4) if not (i == 1 and j == 3)) + rect(X + 48, y0 - 40, 28, 40, "#9A7B5B", 2)
    b += '<circle cx="%g" cy="%g" r="10" fill="#FBE3AE"/><path d="M%g %gV%gM%g %gl-11 20M%g %gl11 20M%g %gl18 -9"/>' % (x0 - 8, y0 - ey - 2, x0 - 8, y0 - ey + 8, y0 - 20, x0 - 8, y0 - 20, x0 - 8, y0 - 20, x0 - 8, y0 - 24)
    b += '<path d="M%g %gH%g" stroke-dasharray="8 6"/><path d="M%g %gL%g %g" stroke="#A6155B" stroke-width="3"/>' % (x0 + 4, y0 - ey, X, x0 + 4, y0 - ey, X, top)
    t = math.atan2(y0 - ey - top, X - x0 - 4)
    b += '<path d="M%g %gA64 64 0 0 0 %.1f %.1f" stroke-width="2.6"/>' % (x0 + 68, y0 - ey, x0 + 4 + 64 * math.cos(t), y0 - ey - 64 * math.sin(t)) + text(x0 + 88, y0 - ey - 13, "θ", 21, "start", 700)
    b += '<path d="M%g %gV%g" stroke-width="1.8"/>' % (x0 + 330, y0, y0 - ey) + text(x0 + 322, y0 - 13, "eye height", 16, "end")
    b += '<path d="M%g %gH%g" stroke-width="1.8"/><circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/><circle cx="%g" cy="%g" r="3.6" fill="%s" stroke="none"/>' % (x0 + 4, y0 + 18, X, x0 + 4, y0 + 18, INK, X, y0 + 18, INK) + text((x0 + X) / 2, y0 + 40, "distance", 18, weight=700)
    return svg(572, 280, b)


def crucible(x, y, s=1, lid=0):
    """A small pot with its base at (x, y); `lid` lifts the lid by that many units."""
    return '<g transform="translate(%g %g) scale(%g)"><path d="M-34 -52H34L22 0H-22z" fill="#F4EFE6"/><path d="M-40 -52H40"/>' % (x, y, s) + ('<path d="M-38 %gq38 -16 76 0z" fill="#E4DCCB"/><path d="M-5 %gv-7h10v7" fill="#E4DCCB"/>' % (-56 - lid, -64 - lid) if lid is not None else "") + "</g>"


def bunsen(x, y, h=38, k=.68):
    """A gas burner that stands at (x, y): `h` is the height of the tube, `k` the size of the flame."""
    t = y - 12 - h
    return '<g transform="translate(%g %g) scale(%g)"><path d="M0 0c-15 -18 -9 -32 0 -52c9 20 15 34 0 52z" fill="#F9D9A0"/><path d="M0 0c-6 -9 -4 -16 0 -25c4 9 6 16 0 25z" fill="#A9CDEB" stroke-width="1.6"/></g>' % (x, t, k) + rect(x - 7, t, 14, h, "#D9DEE1") + '<path d="M%g %gh44l-6 -12h-32z" fill="#D9DEE1"/><path d="M%g %gq-16 4 -30 0"/>' % (x - 22, y, x - 7, y - 20)


def scale_box(x, y, t, w=100):
    return rect(x - w / 2, y - 34, w, 34, "#E6E1F7", 6) + rect(x - 33, y - 27, 66, 20, "#fff", 3) + text(x, y - 11, t, 16) + '<path d="M%g %gV%gH%gV%g"/>' % (x - w / 2 + 6, y - 34, y - 41, x + w / 2 - 6, y - 34)


def ml_soda():
    """Weigh white powder in a pot, heat it gently and then strongly, let it cool, weigh it again."""
    go = lambda x: '<path d="M%g 118h26m-8 -7l8 7l-8 7" stroke-width="2.6"/>' % x
    b = scale_box(72, 186, "4.20 g") + crucible(72, 145, .95, None) + '<path d="M44 108q28 -20 56 0l-3 -3z" fill="#fff" stroke-width="2"/>' + go(136)
    b += '<path d="M172 122H278M186 122L172 186M264 122L278 186"/>' + crucible(225, 122, .95, 8) + bunsen(225, 186, 16, .6) + '<path d="M262 60q-8 -10 0 -20t0 -18M278 66q-8 -10 0 -20t0 -18" stroke="#5F6F78" stroke-width="2"/>' + go(292)
    b += rect(330, 176, 96, 10, "#EAD9C0") + crucible(378, 176, .95, None) + '<path d="M352 138q26 -14 52 0" stroke-width="2"/>' + text(378, 106, "wait", 17) + go(440)
    b += scale_box(526, 186, "? g") + crucible(526, 145, .95, None) + '<path d="M500 108q26 -14 52 0" stroke-width="2"/>'
    b += text(72, 210, "weigh", 17, weight=700) + text(225, 210, "heat", 17, weight=700) + text(378, 210, "cool", 17, weight=700) + text(526, 210, "weigh again", 17, weight=700) + text(300, 34, "gases", 16, "start")
    return svg(598, 222, b)


def ml_fire():
    """Magnesium ribbon in a pot with a lid on a clay triangle over a flame; the cut shows the coil."""
    b = '<path d="M92 128H268M110 128L92 224M250 128L268 224"/><path d="M128 128L180 134L232 128" stroke-width="5" stroke="#C9B79A"/>'
    b += '<path d="M126 48H234L214 128H146z" fill="#FBF7EE"/><path d="M118 48H242"/><path d="M122 40q58 -24 116 0z" fill="#E4DCCB"/><path d="M174 27v-9h12v9" fill="#E4DCCB"/>'
    b += '<path d="M158 104c-6 -26 44 -26 40 -4c-3 18 -32 16 -30 2c2 -10 18 -10 18 0" stroke-width="5" stroke="#6E7F88"/>' + bunsen(180, 222) + '<path d="M60 226H300"/>'
    b += '<path d="M200 98L300 82M240 38L300 34M236 160L300 150" stroke-width="1.6"/>'
    b += text(306, 87, "magnesium", 18, "start") + text(306, 39, "lid: open it a little, then close it", 18, "start") + text(306, 155, "strong heat from below", 18, "start")
    return svg(572, 238, b)


def ml_fizz():
    """A bottle with vinegar. A balloon full of white powder hangs from the top; then the powder falls in and the balloon grows."""
    def bottle(x, lvl, fizz):
        o = '<path d="M%g 96V120q-30 14 -30 38V206q0 8 8 8h72q8 0 8 -8V158q0 -24 -30 -38V96z" fill="#fff"/>' % (x - 14)
        o += '<path d="M%g %gh84V206q0 6 -6 6h-72q-6 0 -6 -6z" fill="#FBE9B7" stroke="none"/><path d="M%g %gh84" stroke-width="1.8"/>' % (x - 42, lvl, x - 42, lvl)
        return o + ("".join('<circle cx="%g" cy="%g" r="%g" fill="#fff" stroke-width="1.6"/>' % (x + a, c, r) for a, c, r in ((-26, 198, 4), (-10, 186, 5), (8, 200, 4), (24, 188, 5), (-20, 172, 3.6), (14, 172, 4), (0, 162, 3))) if fizz else "") + '<path d="M%g 96V120q-30 14 -30 38V206q0 8 8 8h72q8 0 8 -8V158q0 -24 -30 -38V96z"/>' % (x - 14)
    b = bottle(110, 172, 0) + '<path d="M94 104V90q0 -10 14 -10q26 2 40 24q14 24 4 38q-10 8 -20 -4q-10 -18 -12 -44V104z" fill="#F9D5E3"/><path d="M142 116q14 18 8 24q-8 4 -14 -8q-2 -8 6 -16z" fill="#fff" stroke-width="1.8"/>'
    b += '<path d="M212 150h46m-9 -8l9 8l-9 8" stroke-width="3"/>'
    b += bottle(352, 172, 1) + '<path d="M336 104V90q-34 -18 -34 -46q0 -36 50 -36t50 36q0 28 -34 46V104z" fill="#F9D5E3"/><path d="M322 28q8 -10 20 -11" stroke="#fff" stroke-width="5"/>'
    b += '<path d="M158 124L190 100" stroke-width="1.6"/>' + text(194, 100, "baking soda", 17, "start") + text(110, 236, "50 cm³ of vinegar", 17) + text(352, 236, "gas fills the balloon", 17)
    return svg(480, 250, b)


def ml_cabin():
    """A cabin in space: an astronaut breathes out, the air goes through a filter box and comes back clean."""
    b = '<path d="M60 30H400q70 0 100 84q-30 84 -100 84H60q-22 0 -22 -22V52q0 -22 22 -22z" fill="#F3F6FA"/><path d="M430 60q36 14 46 54h-58z" fill="#CFE3F7"/>'
    b += '<circle cx="120" cy="92" r="26" fill="#FBE3AE"/><circle cx="112" cy="88" r="2.6" fill="%s"/><circle cx="129" cy="88" r="2.6" fill="%s"/><path d="M114 103q7 6 13 0"/><path d="M84 184q0 -60 36 -60t36 60z" fill="#F7B267"/>' % (INK, INK)
    b += '<path d="M160 92h60m-9 -8l9 8l-9 8" stroke-width="3"/>' + rect(232, 70, 96, 62, "#E6E1F7", 8) + "".join('<path d="M%d 80V122" stroke-width="2"/>' % x for x in range(248, 320, 14)) + '<path d="M334 112h54m-9 -8l9 8l-9 8" stroke-width="3"/>'
    b += text(190, 76, "CO₂", 18, weight=700) + text(280, 154, "filter", 18, weight=700) + text(362, 98, "clean air", 16) + '<path d="M388 126q10 48 -40 50H176m8 -8l-8 8l8 8" stroke-width="2.4"/>'
    b += "".join('<path d="M%d %dv8M%d %dh8" stroke-width="1.8"/>' % (x, y - 4, x - 4, y) for x, y in ((520, 40), (538, 170), (20, 20), (14, 206), (508, 206)))
    return svg(556, 224, b)


def ml_bread():
    """Nitrogen from the air and natural gas go into a factory; fertiliser goes to a field; some of it reaches the river."""
    go = lambda x, y: '<path d="M%g %gh28m-8 -7l8 7l-8 7" stroke-width="2.8"/>' % (x, y)
    b = '<path d="M34 70q-18 -2 -16 -18t22 -14q6 -20 28 -16t24 18q20 0 18 16t-20 14z" fill="#E3EEF8"/>' + text(62, 58, "N₂", 20, weight=700) + rect(26, 112, 74, 36, "#FBE3AE", 6) + text(63, 136, "CH₄", 19, weight=700) + go(118, 98)
    b += rect(164, 78, 84, 70, "#E6E1F7", 4) + '<path d="M164 78L192 56V78L220 56V78L248 56V78" fill="#D3CAF0"/>' + rect(228, 24, 13, 42, "#D9DEE1") + '<path d="M234 18q-8 -8 2 -14M242 14q-4 -8 6 -12" stroke-width="2"/>' + rect(194, 112, 24, 36, "#fff") + go(258, 118)
    b += '<path d="M298 148V104q0 -8 8 -8h34q8 0 8 8V148z" fill="#fff"/><path d="M302 96l6 -10h30l6 10" fill="#fff"/>' + text(323, 130, "N", 24, weight=700) + go(358, 118)
    b += '<path d="M398 148q60 -16 132 0z" fill="#CFE8BF"/>' + "".join('<path d="M%d 144V%dM%d %dl-7 -8M%d %dl7 -8M%d %dl-6 -8M%d %dl6 -8" stroke="#B4870C" stroke-width="2.6"/>' % (x, 92, x, 106, x, 106, x, 118, x, 118) for x in range(410, 530, 18))
    b += '<path d="M530 150q14 24 46 20t44 18V152q-26 -8 -44 -4t-46 2z" fill="#A9CDEB"/><path d="M500 156q24 14 42 12m-8 -8l8 8l-9 6" stroke-width="2.4" stroke-dasharray="1 5"/>'
    for x, t in ((62, "air and gas"), (206, "factory"), (323, "fertiliser"), (464, "field"), (584, "river")):
        b += text(x, 206, t, 17, weight=700)
    return svg(634, 218, b)


def man(x, y, s=1, fill="#F7B267", arms=""):
    """A small person: head, body and legs, feet at (x, y)."""
    return '<g transform="translate(%g %g) scale(%g)"><path d="M-7 -30L-10 0M7 -30L10 0" stroke-width="4"/><path d="M-13 -30Q-13 -62 0 -62T13 -30z" fill="%s"/><circle cx="0" cy="-74" r="12" fill="#FBE3AE"/>%s</g>' % (x, y, s, fill, arms)


def wv_sound():
    """Two methods for the speed of sound: see and hear a clap at 100 m; clap with the echo from a wall at 75 m."""
    clap = '<path d="M-11 -52L-22 -76L-12 -96M11 -52L22 -76L12 -96" stroke-width="4"/>' + rect(-15, -116, 11, 26, "#C98F5A", 2) + rect(4, -116, 11, 26, "#C98F5A", 2)
    watch = '<path d="M-10 -50L-26 -44" stroke-width="4"/><circle cx="-32" cy="-44" r="9" fill="#fff"/><path d="M-32 -44v-6M-32 -53v-4" stroke-width="1.8"/>'
    ground = lambda y: '<path d="M10 %dH610" stroke-width="2"/>' % y
    go = lambda x1, x2, y, d="": '<path d="M%g %gH%gm%g -8l%g 8l%g 8" stroke="#1F6FB2" stroke-width="3" %s/>' % (x1, y, x2, -9 if x2 > x1 else 9, 9 if x2 > x1 else -9, -9 if x2 > x1 else 9, d)
    b = text(14, 28, "Method 1", 20, "start", 700) + ground(176) + man(70, 176, 1, "#F7B267", clap) + man(550, 176, 1, "#9CCBF0", watch)
    b += go(110, 494, 84, 'stroke-dasharray="1 7"') + text(300, 72, "see it: light arrives at once", 17) + go(110, 494, 128) + text(300, 118, "hear it: the sound is late", 17) + arrow(70, 196, 550, 196) + text(310, 218, "100 m", 18, weight=700)
    b += text(14, 262, "Method 2", 20, "start", 700) + ground(410) + man(70, 410, 1, "#F7B267", clap) + man(120, 410, .94, "#9CCBF0", watch.replace("-26", "26").replace("-32", "32").replace("L-26", "L26").replace("M-10 -50L26", "M10 -50L26"))
    b += rect(560, 262, 40, 148, "#F1C3B0") + "".join('<path d="M560 %dH600M%d %dv18" stroke-width="1.4"/>' % (y, 574 if (y // 18) % 2 else 588, y) for y in range(280, 400, 18))
    b += go(180, 546, 306) + text(362, 296, "sound", 17) + go(546, 180, 352, 'stroke-dasharray="8 6"') + text(362, 342, "echo", 17) + arrow(70, 430, 560, 430) + text(315, 452, "75 m", 18, weight=700)
    return svg(620, 462, b)


def wv_tray():
    """A tray of water: lift one end on a block, pull the block away, and a wave crosses it and comes back."""
    b = '<path d="M36 128H280" stroke-width="2"/><g transform="rotate(-5 40 126)"><path d="M40 78V126H260V78" stroke-width="3.4"/></g>'
    b += '<path d="M39 104L258 104L260 107L40 125z" fill="#A9CDEB" stroke="none"/><path d="M38 104H258" stroke="#1F6FB2" stroke-width="3"/>' + rect(236, 110, 26, 18, "#C98F5A") + text(150, 160, "1. lift one end", 18, weight=700)
    b += '<path d="M330 128H590" stroke-width="2"/><path d="M344 128V100Q372 74 402 100T464 101H564V128z" fill="#A9CDEB" stroke="none"/><path d="M344 100Q372 74 402 100T464 101H564" stroke="#1F6FB2" stroke-width="3"/><path d="M344 78V128H564V78" stroke-width="3.4"/>'
    b += '<path d="M412 84H520m-9 -7l9 7l-9 7" stroke-width="2.8"/>' + rect(572, 62, 14, 66, "#FBE3AE", 2) + "".join('<path d="M572 %dh%d" stroke-width="1.4"/>' % (y, 8 if k % 2 else 5) for k, y in enumerate(range(70, 126, 8))) + text(454, 160, "2. let it down fast", 18, weight=700)
    return svg(640, 172, b)


def wv_whale():
    """A ship makes noise at the surface; below it a killer whale sends clicks to a fish and hears the echo."""
    b = rect(0, 70, 620, 210, "#DCEEF9", 0, 'stroke="none"') + '<polyline points="%s" stroke="#1F6FB2" stroke-width="2.4"/>' % sine(0, 621, 70, 4, 62)
    b += '<path d="M330 44H590L566 92H356z" fill="#F4B6A6"/><path d="M356 44V26H392V44M400 44V30H436V44M444 44V22H480V44" fill="#FBE3AE"/><path d="M540 44V14H568V44" fill="#fff"/><circle cx="354" cy="98" r="7" fill="#D9DEE1"/>'
    for r in (26, 46, 66):
        a, c = math.radians(50), math.radians(165)
        b += '<path d="M%.1f %.1fA%d %d 0 0 1 %.1f %.1f" stroke="#A92B1E" stroke-width="3"/>' % (354 + r * math.cos(a), 98 + r * math.sin(a), r, r, 354 + r * math.cos(c), 98 + r * math.sin(c))
    b += text(424, 150, "noise", 19, "start", 700, fill="#A92B1E")
    b += '<path d="M36 214Q20 190 8 188Q14 206 24 218Q12 230 8 246Q24 240 40 224Q90 252 150 240Q190 232 204 212Q196 190 160 184L150 158Q136 166 130 184Q80 186 36 214z" fill="#3A464C"/><path d="M204 212Q190 236 150 240Q110 246 76 234Q120 236 150 222Q176 210 204 212z" fill="#fff"/><path d="M160 200q12 -8 22 -2q-8 8 -22 2z" fill="#fff" stroke="none"/><circle cx="188" cy="207" r="2.4" fill="#fff" stroke="none"/>'
    b += '<path d="M222 204H470m-10 -8l10 8l-10 8" stroke="#1F6FB2" stroke-width="3"/><path d="M470 228H222m10 -8l-10 8l10 8" stroke="#1F6FB2" stroke-width="3" stroke-dasharray="8 6"/>' + text(340, 194, "clicks", 18, weight=700) + text(340, 252, "echo", 18, weight=700)
    b += '<path d="M494 216q26 -24 58 0q-32 24 -58 0zM552 216l20 -14v28z" fill="#F6AC80"/><circle cx="508" cy="212" r="2.6" fill="%s" stroke="none"/>' % INK
    return svg(620, 280, b)


def wv_graph():
    """Displacement against distance: amplitude 3 cm, wavelength 40 cm, first crest at 10 cm."""
    x0, y0, dx, dy = 78, 118, 4.6, 24
    b = "".join('<path d="M%g %gV%g" stroke="#C9D2D6" stroke-width="1.4"/>' % (x0 + d * dx, y0 - 4 * dy, y0 + 4 * dy) for d in range(0, 101, 10))
    b += "".join('<path d="M%g %gH%g" stroke="#C9D2D6" stroke-width="1.4"/>' % (x0, y0 - v * dy, x0 + 100 * dx) for v in range(-4, 5))
    b += '<path d="M%g %gV%gM%g %gH%g" stroke-width="2.4"/>' % (x0, y0 - 4 * dy, y0 + 4 * dy, x0, y0, x0 + 100 * dx)
    b += '<polyline points="%s" stroke="#1F6FB2" stroke-width="4"/>' % sine(x0, x0 + 100 * dx, y0, 3 * dy, 40 * dx)
    b += "".join(text(x0 - 9, y0 - v * dy + 6, str(v).replace("-", "−"), 16, "end") for v in (-4, -2, 0, 2, 4)) + "".join(text(x0 + d * dx, y0 + 4 * dy + 20, str(d), 16) for d in range(0, 101, 20))
    b += text(x0 + 50 * dx, y0 + 4 * dy + 44, "distance (cm)", 18) + '<g transform="translate(22 %g) rotate(-90)">%s</g>' % (y0, text(0, 0, "height (cm)", 18))
    return svg(560, 266, b)


def wv_shallow():
    """Straight water waves cross from deep to shallow water at an angle: speeds 32 and 20 cm/s, so the wavelengths are 4.0 and 2.5 cm (11 units per cm)."""
    X, W, H, l1 = 300, 600, 220, 44.0
    l2, i = l1 * 20 / 32, math.radians(40)
    r = math.asin(math.sin(i) * 20 / 32)
    b = rect(0, 0, X, H, "#B9D7EF", 0, 'stroke="none"') + rect(X, 0, W - X, H, "#E3F1FB", 0, 'stroke="none"')
    ky = math.sin(i) / l1

    def fronts(kx, a, z):
        out = ""
        for n in range(-12, 30):
            p = []
            for x in (a, z):  # n = kx (x - X) + ky y
                y = (n + .5 - kx * (x - X)) / ky
                p.append((x, y))
            for y in (0, H):
                x = (n + .5 - ky * y) / kx + X
                p.append((x, y))
            q = sorted(set((round(x, 1), round(y, 1)) for x, y in p if a - .1 <= x <= z + .1 and -.1 <= y <= H + .1))
            if len(q) > 1:
                out += '<path d="M%g %gL%g %g" stroke="#1F6FB2" stroke-width="3"/>' % (q[0] + q[-1])
        return out
    b += fronts(math.cos(i) / l1, 0, X) + fronts(math.cos(r) / l2, X, W) + '<path d="M%d 0V%d" stroke-width="3" stroke-dasharray="9 6"/>' % (X, H)

    def go(x, y, a, n):
        ux, uy = math.cos(a), math.sin(a)
        ex, ey = x + ux * n, y + uy * n
        return '<path d="M%.1f %.1fL%.1f %.1fM%.1f %.1fL%.1f %.1fL%.1f %.1f" stroke="#A92B1E" stroke-width="5"/>' % (x, y, ex, ey, ex - 14 * ux - 9 * uy, ey - 14 * uy + 9 * ux, ex, ey, ex - 14 * ux + 9 * uy, ey - 14 * uy - 9 * ux)
    b += go(118, 48, i, 110) + go(372, 100, r, 110)
    for x, t in ((78, "deep water"), (512, "shallow water")):
        b += rect(x - 66, 186, 132, 27, "#fff", 6, 'stroke-width="1.6"') + text(x, 206, t, 18, weight=700)
    return svg(W, H, b)


def wv_concert():
    """A stage with speakers, a crowd and a delay tower 170 m away; a cable joins them."""
    spk = lambda x, y, k=1: rect(x, y, 26 * k, 52 * k, "#5B666B", 3) + '<circle cx="%g" cy="%g" r="%g" fill="#D9DEE1"/><circle cx="%g" cy="%g" r="%g" fill="#D9DEE1"/>' % (x + 13 * k, y + 15 * k, 8 * k, x + 13 * k, y + 37 * k, 10 * k)
    b = '<path d="M8 184H632" stroke-width="2.4"/>' + rect(20, 150, 142, 34, "#E9A66B") + '<path d="M14 58L91 26L168 58z" fill="#F3A8C4"/><path d="M24 58V150M158 58V150" stroke-width="3.4"/>' + man(66, 150, .8, "#C2A8EF") + man(106, 150, .8, "#9BD6A4") + spk(132, 96)
    b += '<path d="M488 184L500 66H540L552 184M497 104L545 136M543 104L494 136" stroke-width="3"/>' + spk(506, 34, 1.1)
    b += "".join(man(x, 184, .5, c) for x, c in zip(list(range(206, 470, 33)) + [578, 606], ["#F7B267", "#9CCBF0", "#FBE27D", "#9BD6A4", "#C2A8EF", "#F3A8C4"] * 3))
    b += "".join('<path d="M%g %gA%d %d 0 0 1 %g %g" stroke="#1F6FB2" stroke-width="3"/>' % (164 + r * .8, 118 - r * .6, r, r, 164 + r * .8, 118 + r * .6) for r in (18, 34, 50)) + text(262, 112, "sound: 340 m/s", 18, "start")
    b += '<path d="M150 184V200H520V184" stroke="#A92B1E" stroke-width="2.6"/>' + text(336, 219, "cable: the signal arrives almost at once", 17, fill="#A92B1E") + arrow(145, 240, 520, 240) + text(336, 262, "170 m", 19, weight=700) + text(91, 18, "stage", 18, weight=700) + text(523, 24, "tower", 18, weight=700)
    return svg(640, 272, b)


BC_SKIN = "#F2C9A5"


def bc_therm(x, y, h, level):
    """A thermometer that stands in a tube; level is 0 to 1."""
    return rect(x - 5, y, 10, h, "#fff", 5) + '<circle cx="%g" cy="%g" r="9" fill="#E05A4B"/>' % (x, y + h) + '<path d="M%g %gV%g" stroke="#E05A4B" stroke-width="5"/>' % (x, y + h - 6, y + h - 8 - level * (h - 24))


def bc_tubes():
    """Three tubes of warm water: dry paper, wet paper, wet paper in a closed bag."""
    b = ""
    for i, (n, a, c) in enumerate((("A", "dry paper", "#FBF3DF"), ("B", "wet paper", "#BFE0F7"), ("C", "wet, in a closed bag", "#BFE0F7"))):
        x = 92 + i * 190
        if n == "C":
            b += '<path d="M%g 62C%g 92 %g 120 %g 236Q%g 254 %g 252H%gQ%g 254 %g 236C%g 120 %g 92 %g 62z" fill="#EEF3F5" stroke-dasharray="7 5"/>' % (x - 10, x - 66, x - 70, x - 70, x - 70, x - 52, x + 52, x + 70, x + 70, x + 70, x + 66, x + 10)
        b += bc_therm(x, 30, 172, .62)
        b += '<path d="M%g 96V206A30 30 0 0 0 %g 206V96" fill="#FDE3D6" fill-opacity=".55"/><path d="M%g 96H%g"/>' % (x - 30, x + 30, x - 36, x + 36)
        b += '<path d="M%g 128H%gV206A33 33 0 0 1 %g 206z" fill="%s" fill-opacity=".82"/>' % (x - 33, x + 33, x - 33, c) + '<path d="M%g 140H%gM%g 196H%g" stroke="#A92B1E" stroke-width="3"/>' % (x - 34, x + 34, x - 34, x + 34)
        if n != "A":
            b += "".join('<path d="M%g %gq-6 9 0 12q6 -3 0 -12z" fill="#1F6FB2" stroke="none"/>' % (x + dx, y) for dx, y in ((-18, 152), (4, 160), (18, 148), (-6, 178), (16, 180)))
        if n == "C":
            b += '<path d="M%g 60H%g" stroke="#1F2A2E" stroke-width="6"/>' % (x - 13, x + 13)
        b += text(x - 58, 40, n, 26, weight=700) + text(x, 280, a, 18, weight=700)
    return svg(570, 294, b)


def pb_tree(names1, names2, one, two, w=600):
    """A tree diagram: names on the first and second branches, one = 2 numbers, two = 4 numbers ('' is an empty box, a letter is a lettered box)."""
    b, Y1, Y2 = "", (54, 162), (26, 82, 134, 190)

    def lab(x, y, s):
        if s == "" or (len(s) == 1 and s.isalpha()):
            return rect(x - 27, y - 16, 54, 32, "#fff", 6, 'stroke-width="2"') + (text(x, y + 7, s, 20, weight=700, fill="#A92B1E") if s else "")
        return rect(x - 27, y - 15, 54, 30, "#fff", 6, 'stroke="none"') + text(x, y + 7, s, 20, weight=700, fill="#1A5E98")
    for i, n in enumerate(names1):
        b += '<path d="M24 108L%d %d"/>' % (222, Y1[i])
        for j, m in enumerate(names2):
            b += '<path d="M%d %dL%d %d"/>' % (234 + len(n) * 12, Y1[i], 452, Y2[i * 2 + j]) + text(462, Y2[i * 2 + j] + 7, m, 21, "start", 700)
        b += text(230, Y1[i] + 7, n, 21, "start", 700)
    b += "".join(lab(118, (82, 134)[i], s) for i, s in enumerate(one)) + "".join(lab(366, (36, 72, 144, 180)[i], s) for i, s in enumerate(two))
    return svg(w, 212, b)


def pb_venn():
    """30 students: music only 9, both 6, sport only 10, neither 5."""
    b = rect(4, 4, 432, 186, "#fff", 14) + '<circle cx="176" cy="106" r="74" fill="#CFE6F5" fill-opacity=".75"/><circle cx="266" cy="106" r="74" fill="#FAD3E2" fill-opacity=".62"/>'
    b += "".join(text(x, y, s, 26, weight=700) for x, y, s in ((140, 115, "9"), (221, 115, "6"), (302, 115, "10"), (406, 178, "5"))) + text(60, 40, "Music", 21, weight=700) + text(382, 40, "Sport", 21, weight=700)
    return svg(440, 194, b)


def pb_dog():
    """A dog smells a row of bags at an airport. It barks at one of them."""
    b = '<path d="M8 214H632" stroke-width="3"/>' + rect(196, 158, 436, 20, "#C3CBCF", 10) + "".join('<circle cx="%d" cy="188" r="7" fill="#5B6B75"/>' % x for x in range(214, 628, 45))
    for i, c in enumerate(("#F7B267", "#A6CBEE", "#ADDCB9", "#CDB6F1", "#FBE27D")):
        x = 216 + i * 84
        b += '<path d="M%d 96v-13q0 -7 7 -7h16q7 0 7 7v13" stroke-width="3.4"/>' % (x + 17) + rect(x, 96, 64, 62, c, 9) + '<path d="M%d 97V157M%d 97V157" stroke-width="2"/>' % (x + 15, x + 49)
    b += '<path d="M42 204V160Q28 150 30 128Q22 116 18 98" stroke-width="5"/><path d="M34 128Q40 112 62 112H112Q120 82 142 74L148 56L160 74Q184 80 192 98Q194 110 178 112H164Q156 132 146 146V206H132V160Q100 166 74 158L70 206H54V160Q34 152 34 128z" fill="#E3B071"/><circle cx="160" cy="88" r="3.6" fill="#1F2A2E"/><circle cx="190" cy="99" r="5" fill="#1F2A2E"/><path d="M112 112Q120 126 134 122" stroke="#A92B1E" stroke-width="7"/>'
    b += '<path d="M210 60l-14 14M228 44l-4 20" stroke="#A92B1E" stroke-width="4"/>' + text(290, 50, "Woof!", 26, weight=700, fill="#A92B1E")
    return svg(640, 222, b)


def pb_grove():
    """An orange grove: healthy trees and one ill tree, a person with a quick test strip."""
    def tree(x, y, s, ill=False):
        o = '<g transform="translate(%g %g) scale(%g)"><path d="M-7 0V-40H7V0z" fill="#B98A5A"/><path d="M0 -122C34 -122 54 -98 48 -72C58 -48 34 -30 0 -34C-34 -30 -58 -48 -48 -72C-54 -98 -34 -122 0 -122z" fill="%s"/>' % (x, y, s, "#D9C36A" if ill else "#8FCB8F")
        return o + "".join('<circle cx="%d" cy="%d" r="8" fill="%s" stroke-width="2"/>' % (a, b, "#A99A52" if ill else "#F59A3C") for a, b in ((-22, -88), (12, -100), (26, -70), (-8, -62), (-30, -58))) + "</g>"
    b = '<path d="M0 176Q160 164 320 172T640 168V214H0z" fill="#E7F0D8"/>' + tree(70, 182, 1.02) + tree(186, 176, .92) + tree(302, 184, 1.04, True) + tree(496, 178, .9) + tree(588, 186, .88)
    b += man(406, 202, 1.18, "#A6CBEE", '<path d="M-12 -52L-40 -66" stroke-width="4"/><path d="M-44 -78h14v22h-14z" fill="#fff" stroke-width="2"/><path d="M-41 -72h8M-41 -66h8" stroke="#A92B1E" stroke-width="2.4"/>')
    b += text(302, 38, "ill", 21, weight=700, fill="#A92B1E") + text(424, 54, "quick test", 19, weight=700)
    return svg(640, 216, b)


def mix_squash():
    """The squash test: 20 mL of air, 20 mL of water and a block of wood, each with a push."""
    b = ""
    for i, (n, c) in enumerate((("air", "#fff"), ("water", "#A6CBEE"))):
        x = 40 + i * 226
        b += rect(x, 70, 150, 52, "#fff", 6) + rect(x + 3, 73, 104, 46, c, 3, 'stroke="none"') + rect(x - 14, 86, 14, 20, "#C3CBCF", 3)
        b += rect(x + 108, 72, 9, 48, "#5B6B75", 2, 'stroke-width="1.6"') + rect(x + 117, 90, 44, 12, "#C3CBCF", 2, 'stroke-width="1.8"') + rect(x + 160, 76, 9, 40, "#C3CBCF", 3, 'stroke-width="1.8"')
        b += '<path d="M%g 52H%gm12 -9l-13 9l13 9" stroke-width="4.4"/>' % (x + 182, x + 136) + text(x + 54, 103, "20 mL", 19, weight=700) + text(x + 74, 156, n, 21, weight=700)
    b += rect(520, 62, 74, 68, "#E3B982", 5) + '<path d="M530 80q28 -8 54 0M530 98q26 8 54 0M530 116q28 -7 54 0" stroke-width="1.8"/>' + text(557, 156, "wood", 21, weight=700)
    b += '<path d="M640 96H608m12 -9l-13 9l13 9M474 96H506m-12 -9l13 9l-13 9" stroke-width="4.4"/>'
    return svg(650, 172, b)


def eco_leaky():
    """The leaky food chain: a full jug for the grass, then two jugs with a question mark, and a bucket under each arrow."""
    b = ""
    for i, (n, v, h) in enumerate((("grass", "1000 mL", 104), ("vole", "?", 0), ("owl", "?", 0))):
        x = 92 + i * 228
        if h:
            b += '<path d="M%g %gH%gV160Q%g 168 %g 168H%gQ%g 168 %g 160z" fill="#A6CBEE" stroke-width="1.8"/>' % (x - 42, 168 - h, x + 42, x + 42, x + 34, x - 34, x - 42, x - 42)
        b += '<path d="M%g 46V160Q%g 170 %g 170H%gQ%g 170 %g 160V46M%g 46L%g 38"/><path d="M%g 74h22q12 0 12 14v34q0 14 -12 14h-22"/>' % (x - 44, x - 44, x - 34, x + 34, x + 44, x + 44, x - 44, x - 56, x + 44)
        b += text(x, 126 if h else 128, v, 18 if h else 40, weight=700) + text(x, 200, n, 21, weight=700)
        if i < 2:
            a = x + 136
            b += '<path d="M%g 84H%gm-13 -10l13 10l-13 10" stroke-width="4"/>' % (a - 40, a + 34) + text(a - 3, 62, "one tenth", 17)
            b += '<path d="M%g 100V152m-8 -10l8 10l8 -10" stroke-width="3"/>' % (a - 3)
            b += '<path d="M%g 164H%gL%g 214H%gz" fill="#F6D9A6"/>' % (a - 32, a + 26, a + 19, a - 25) + text(a - 3, 236, "the rest", 17)
    return svg(640, 250, b)


def bc_cups():
    """Four mystery samples: two pale ones that look the same, one dark and one yellow, with their volumes."""
    b = '<path d="M10 226H630" stroke-width="3"/>'
    for i, (n, v, f, c) in enumerate(((1, "640 mL", .80, "#FBF3B0"), (2, "45 mL", .16, "#B9740F"), (3, "410 mL", .62, "#FBF3B0"), (4, "120 mL", .30, "#F7E06E"))):
        x = 84 + i * 157
        w = lambda y: 34 + (226 - y) * .1
        y = 222 - f * 130
        b += '<path d="M%g %gH%gL%g 222H%gz" fill="%s" stroke-width="1.8"/>' % (x - w(y), y, x + w(y), x + 34, x - 34, c)
        b += '<path d="M%g 78L%g 224H%gL%g 78"/><path d="M%g 78H%g" stroke-width="2"/>' % (x - 49, x - 34, x + 34, x + 49, x - 49, x + 49)
        b += rect(x - 50, 22, 100, 34, "#fff", 8, 'stroke-width="2"') + text(x, 46, "sample %d" % n, 19, weight=700) + text(x, 256, v, 21, weight=700)
    return svg(640, 272, b)


def bc_arc():
    """The reflex when a foot stands on a thorn: A sensory, B relay, C motor."""
    b = rect(410, 14, 176, 116, "#F7E7EE", 26) + text(498, 36, "spinal cord", 18, weight=700)
    b += '<path d="M446 84q-2 -26 26 -24q26 2 26 14q0 -12 26 -14q28 -2 26 24q-4 28 -28 22q-20 -6 -24 -6t-24 6q-26 4 -28 -22z" fill="#E9BFD0"/>'
    b += '<path d="M92 30H172C170 90 168 130 160 166C158 190 176 204 226 210C262 214 270 228 264 240H96C84 226 86 200 90 172C96 130 96 90 92 30z" fill="%s"/>' % BC_SKIN
    b += '<path d="M112 60C104 90 106 124 116 146C132 124 134 86 126 60z" fill="#E58C84"/>' + text(66, 100, "muscle", 18, "end", 700) + '<path d="M70 95H106" stroke-width="1.8"/>'
    b += '<path d="M222 266L232 232L242 266z" fill="#5E8C4A"/><path d="M186 268H290" stroke="#5E8C4A" stroke-width="5"/>' + text(300, 262, "thorn", 18, "start", 700)
    b += '<path d="M232 226C300 226 350 190 410 134C430 116 450 106 480 106" stroke="#1F6FB2" stroke-width="5"/><circle cx="366" cy="152" r="11" fill="#1F6FB2"/><path d="M371 161L377 167" stroke="#1F6FB2" stroke-width="4"/>'
    b += '<path d="M488 104L514 78" stroke="#2E7A4C" stroke-width="5"/><circle cx="501" cy="91" r="7" fill="#2E7A4C"/>'
    b += '<path d="M524 72C480 62 440 66 400 62C320 54 220 66 128 98" stroke="#A92B1E" stroke-width="5"/><circle cx="526" cy="72" r="11" fill="#A92B1E"/><path d="M128 98l11 -11M128 98l15 2" stroke="#A92B1E" stroke-width="4"/>'
    b += label(316, 208, 356, 216, "A") + label(503, 92, 560, 104, "B") + label(300, 62, 300, 26, "C")
    return svg(620, 284, b)


def bc_path():
    """See the ball, decide in the brain, move the hand: three steps on one line."""
    b = '<circle cx="46" cy="96" r="24" fill="#fff"/><path d="M46 84l11 8l-4 13h-14l-4 -13z" fill="%s"/><path d="M46 72v12M69 90l-12 2M60 116l-7 -11M32 116l7 -11M23 90l12 2" stroke-width="1.8"/>' % INK
    b += '<path d="M116 96q34 -34 68 0q-34 34 -68 0z" fill="#fff"/><circle cx="150" cy="96" r="13" fill="#8BC1EE"/><circle cx="150" cy="96" r="5" fill="%s"/>' % INK
    b += '<path d="M266 98c-8 -20 8 -38 26 -34c6 -14 32 -16 40 -4c18 -6 36 10 30 28c12 10 4 32 -14 32c-6 12 -28 14 -36 4c-16 8 -44 -2 -46 -26z" fill="#F3A8C4"/><path d="M292 64c0 14 10 18 18 18M332 60c-6 12 2 22 12 24M284 104c12 -4 20 2 24 12M348 120c-2 -10 -12 -12 -20 -8" stroke-width="1.8"/>'
    b += '<path d="M470 66V126" stroke="#E58C84" stroke-width="22"/><path d="M470 60V132" stroke="#A92B1E" stroke-width="1.8" stroke-dasharray="5 4"/>'
    b += '<path d="M560 130V88q0 -9 8 -9t8 9V66q0 -8 7 -8t7 8V60q0 -8 7 -8t7 8V68q0 -8 7 -8t7 8V108q0 14 -10 22z" fill="%s"/>' % BC_SKIN
    for x1, x2 in ((78, 108), (194, 254), (384, 446), (494, 548)):
        b += '<path d="M%g 96H%g" stroke-width="3.4"/><path d="M%g 88L%g 96L%g 104" stroke-width="3.4"/>' % (x1, x2, x2 - 9, x2, x2 - 9)
    for x, s in ((46, "ball"), (150, "eye sees it"), (314, "brain decides"), (470, "muscle"), (590, "hand moves")):
        b += text(x, 164, s, 18, weight=700)
    b += text(224, 76, "nerve", 17, fill="#1F6FB2") + text(415, 76, "nerve", 17, fill="#1F6FB2")
    return svg(650, 180, b)


def bc_meter():
    """A sweet drink, a drop of blood from a finger and a meter with a value."""
    b = '<path d="M34 60H104L96 168H42z" fill="#fff"/><path d="M38 92H100L95 166H43z" fill="#F9C27A" stroke="none"/><path d="M78 60L92 22H112" stroke="#A92B1E" stroke-width="5"/>' + text(69, 196, "75 g glucose", 18, weight=700)
    go = lambda x1, x2: '<path d="M%g 112H%gM%g 103L%g 112L%g 121" stroke-width="3.4"/>' % (x1, x2, x2 - 10, x2, x2 - 10)
    b += go(128, 188)
    b += '<path d="M206 98H300q22 0 22 20t-22 20H206z" fill="%s"/><path d="M300 108q14 0 14 10t-14 10" stroke-width="1.8"/><path d="M318 138q-9 14 0 20q10 -5 0 -20z" fill="#D8362A"/>' % BC_SKIN + text(262, 196, "one drop of blood", 18, weight=700)
    b += go(342, 402)
    b += rect(420, 46, 128, 118, "#DCE6EA", 16) + rect(436, 62, 96, 52, "#EAF6E3", 6) + text(484, 98, "8.1", 32, weight=700) + '<circle cx="484" cy="138" r="11" fill="#9CCBF0"/>' + rect(470, 164, 28, 14, "#fff") + text(484, 204, "mmol/L", 18, weight=700)
    return svg(570, 216, b)


def bc_day():
    """The blood sugar of Lena from 8:00 to 13:00."""
    X = lambda h: 70 + (h - 8) * 100
    Y = lambda v: 236 - (v - 3) * 36
    b = "".join('<path d="M%g %gH%g" stroke="#D5DCDF" stroke-width="1.4"/>' % (70, Y(v), X(13)) + text(60, Y(v) + 6, str(v), 17, "end") for v in range(3, 10))
    b += "".join('<path d="M%g %gV%g" stroke="#D5DCDF" stroke-width="1.4"/>' % (X(8 + q / 4), Y(9), Y(3)) for q in range(1, 21))
    b += "".join(text(X(h), 256, "%d:00" % h, 17) for h in range(8, 14))
    b += rect(X(11), Y(9), 100, Y(3) - Y(9), "#CBE8C6", 0, 'fill-opacity=".55" stroke="none"') + text(X(11.5), Y(8.4), "sport", 18, weight=700) + text(X(8) + 6, Y(8.4), "breakfast", 18, "start", 700)
    b += '<path d="M%g %gV%gH%g"/>' % (X(8), Y(9), Y(3), X(13))
    pts = [(8, 5.0), (8.2, 5.7), (8.5, 7.3), (8.75, 7.8), (9, 7.4), (9.5, 6.0), (10, 5.15), (10.25, 5.0), (11, 4.95), (11.5, 4.5), (12, 4.2), (12.4, 4.65), (12.75, 4.9), (13, 4.95)]
    P = [(X(a), Y(v)) for a, v in pts]
    d = "M%g %g" % P[0]
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        d += "C%.1f %.1f %.1f %.1f %.1f %.1f" % (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    b += '<path d="%s" stroke="#A92B1E" stroke-width="4"/>' % d + text(320, 280, "time of day", 18) + '<text x="22" y="128" %s font-size="18" text-anchor="middle" fill="%s" stroke="none" transform="rotate(-90 22 128)">blood sugar (mmol/L)</text>' % (F, INK)
    return svg(596, 290, b)


def bc_race():
    """Two plans for a race on a hot day: a plastic cape, or fans with a mist of water."""
    def runner(x, y, col):
        return ('<circle cx="%g" cy="%g" r="13" fill="%s"/>' % (x, y - 84, BC_SKIN) + '<path d="M%g %gL%g %g" stroke="%s" stroke-width="15"/>' % (x - 2, y - 66, x - 8, y - 36, col)
                + '<path d="M%g %gL%g %gL%g %gM%g %gL%g %gL%g %g" stroke-width="4.4"/>' % (x - 6, y - 32, x + 16, y - 20, x + 8, y, x - 8, y - 32, x - 18, y - 14, x - 38, y - 12)
                + '<path d="M%g %gL%g %gL%g %gM%g %gL%g %gL%g %g" stroke-width="4.4"/>' % (x, y - 62, x + 16, y - 48, x + 28, y - 58, x - 4, y - 62, x - 22, y - 52, x - 26, y - 38))
    sun = lambda x: '<circle cx="%g" cy="44" r="17" fill="#FBD34D"/>' % x + "".join('<path d="M%.1f %.1fL%.1f %.1f" stroke-width="3"/>' % (x + 23 * math.cos(a), 44 + 23 * math.sin(a), x + 31 * math.cos(a), 44 + 31 * math.sin(a)) for a in [math.radians(45 * k) for k in range(8)])
    b = '<path d="M14 190H296M344 190H630" stroke-width="3"/>' + sun(44) + sun(376)
    b += runner(166, 190, "#9CCBF0") + '<path d="M160 86C188 84 196 104 198 138L204 168H118C126 134 126 96 160 86z" fill="#D9DEE1" fill-opacity=".62"/>' + text(156, 222, "Plan 1: a plastic cape", 19, weight=700)
    b += runner(458, 190, "#F7B267") + '<path d="M590 190V130" stroke-width="5"/><circle cx="590" cy="100" r="35" fill="#EEF3F5"/>' + "".join('<path d="M590 100q%.1f %.1f %.1f %.1f" stroke-width="7" stroke="#8C99A0"/>' % (18 * math.cos(a) - 8 * math.sin(a), 18 * math.sin(a) + 8 * math.cos(a), 26 * math.cos(a), 26 * math.sin(a)) for a in [math.radians(120 * k + 20) for k in range(3)]) + '<circle cx="590" cy="100" r="5" fill="%s"/>' % INK
    b += "".join('<path d="M%g %gq-5 8 0 10q5 -2 0 -10z" fill="#1F6FB2" stroke="none"/>' % (x, y) for x, y in ((548, 84), (532, 100), (540, 122), (516, 86), (512, 112), (500, 98), (520, 134), (498, 124), (492, 80), (538, 66), (508, 62)))
    b += text(488, 222, "Plan 2: fans and a mist of water", 19, weight=700)
    return svg(644, 236, b)


def bc_caffeine():
    """Two receptors at a synapse: adenosine gives the signal, caffeine blocks it."""
    def side(x, blocked):
        b = '<path d="M%g 14C%g 40 %g 56 %g 66Q%g 84 %g 84H%gQ%g 84 %g 66C%g 56 %g 40 %g 14z" fill="#E3EEF8"/>' % (x - 24, x - 30, x - 104, x - 110, x - 112, x - 92, x + 92, x + 112, x + 110, x + 104, x + 30, x + 24)
        b += '<path d="M%g 236V178Q%g 162 %g 162H%gV186H%gV162H%gQ%g 162 %g 178V236" fill="#FBE9D8"/>' % (x - 112, x - 112, x - 92, x - 25, x + 25, x + 92, x + 112, x + 112)
        if blocked:
            b += '<path d="M%g 146H%gV183H%gz" fill="#8A5A3C"/>' % (x - 23, x + 23, x - 23) + "".join('<circle cx="%g" cy="%g" r="10" fill="#8FC7F2"/>' % c for c in ((x - 62, 126), (x + 56, 118), (x + 4, 104)))
            b += '<path d="M%g 206l22 22m0 -22l-22 22" stroke="#A92B1E" stroke-width="5"/>' % (x - 11) + text(x, 262, "no signal: awake", 19, weight=700)
        else:
            b += '<circle cx="%g" cy="172" r="12" fill="#8FC7F2"/>' % x + "".join('<circle cx="%g" cy="%g" r="10" fill="#8FC7F2"/>' % c for c in ((x - 52, 120), (x + 48, 110)))
            b += '<path d="M%g 196V226M%g 217l9 10l9 -10" stroke="#2E7A4C" stroke-width="5"/>' % (x, x - 9) + text(x, 262, "signal: tired", 19, weight=700)
        return b
    b = side(130, False) + side(400, True)
    b += '<circle cx="556" cy="104" r="10" fill="#8FC7F2"/>' + text(576, 110, "adenosine", 18, "start") + rect(546, 134, 21, 18, "#8A5A3C") + text(576, 150, "caffeine", 18, "start")
    return svg(680, 276, b)


CL_T = {1960: -0.02, 1961: 0.06, 1962: 0.03, 1963: 0.05, 1964: -0.2, 1965: -0.11, 1966: -0.06, 1967: -0.02, 1968: -0.08, 1969: 0.05, 1970: 0.03, 1971: -0.08, 1972: 0.01, 1973: 0.16, 1974: -0.07, 1975: -0.01, 1976: -0.1, 1977: 0.18, 1978: 0.07, 1979: 0.16, 1980: 0.26, 1981: 0.32, 1982: 0.14, 1983: 0.32, 1984: 0.16, 1985: 0.12, 1986: 0.18, 1987: 0.32, 1988: 0.39, 1989: 0.27, 1990: 0.45, 1991: 0.41, 1992: 0.22, 1993: 0.23, 1994: 0.31, 1995: 0.45, 1996: 0.33, 1997: 0.47, 1998: 0.61, 1999: 0.38, 2000: 0.4, 2001: 0.54, 2002: 0.63, 2003: 0.62, 2004: 0.54, 2005: 0.68, 2006: 0.64, 2007: 0.67, 2008: 0.55, 2009: 0.66, 2010: 0.73, 2011: 0.61, 2012: 0.65, 2013: 0.68, 2014: 0.75, 2015: 0.9, 2016: 1.01, 2017: 0.92, 2018: 0.85, 2019: 0.98, 2020: 1.01, 2021: 0.85, 2022: 0.89, 2023: 1.17, 2024: 1.28, 2025: 1.19}


def cl_sun(x, y, r=24, ray=12):
    return '<circle cx="%g" cy="%g" r="%g" fill="#FBD34D"/>' % (x, y, r) + "".join('<path d="M%.1f %.1fL%.1f %.1f" stroke-width="3.2"/>' % (x + (r + 7) * math.cos(a), y + (r + 7) * math.sin(a), x + (r + 7 + ray) * math.cos(a), y + (r + 7 + ray) * math.sin(a)) for a in [math.radians(45 * k) for k in range(8)])


def cl_go(d, x, y, a, col=INK, w=4):
    """A path d with an arrow head at (x, y); a is the direction in degrees."""
    h = [(x - 13 * math.cos(math.radians(a + s)), y - 13 * math.sin(math.radians(a + s))) for s in (-32, 32)]
    return '<path d="%s" stroke="%s" stroke-width="%g"/><path d="M%.1f %.1fL%g %gL%.1f %.1f" stroke="%s" stroke-width="%g"/>' % (d, col, w, h[0][0], h[0][1], x, y, h[1][0], h[1][1], col, w)


def cl_bottles():
    """Two black bottles under one lamp; bottle B has a clear coat."""
    b = '<path d="M20 252H560" stroke-width="3"/><path d="M290 14V44" stroke-width="5"/><path d="M262 44H318L340 84H240z" fill="#D9DEE1"/><path d="M268 84a22 16 0 0 0 44 0z" fill="#FBD34D"/>'
    b += "".join('<path d="M%g %gL%g %g" stroke="#D08A2E" stroke-width="2.6" stroke-dasharray="7 6"/>' % p for p in ((258, 106, 196, 160), (274, 112, 236, 180), (322, 106, 384, 160), (306, 112, 344, 180)))
    for x, coat in ((140, 0), (440, 1)):
        if coat:
            b += '<path d="M%g 250V130Q%g 96 %g 84V66H%gV84Q%g 96 %g 130V250z" fill="#EAF4FB" stroke-dasharray="8 6"/>' % (x - 58, x - 58, x - 26, x + 26, x + 58, x + 58)
        b += '<path d="M%g 250V146Q%g 122 %g 112V96H%gV112Q%g 122 %g 146V250z" fill="#4A5358"/>' % (x - 36, x - 36, x - 13, x + 13, x + 36, x + 36)
        b += rect(x - 5, 44, 10, 66, "#fff", 5) + '<path d="M%g 106V%g" stroke="#E05A4B" stroke-width="5"/>' % (x, 78 - 14 * coat)
        b += text(x + (80 if coat else -82), 74, "B" if coat else "A", 26, weight=700) + text(x, 278, "with a clear coat" if coat else "open", 19, weight=700)
    return svg(580, 290, b)


def cl_roof():
    """The same sunlight on a dark grey roof (20% back) and on a white roof (80% back)."""
    b = '<path d="M10 236H630" stroke-width="3"/>' + cl_sun(320, 46)
    for x, col, back, name in ((170, "#6B757B", 20, "dark grey"), (470, "#fff", 80, "white")):
        b += rect(x - 78, 160, 156, 76, "#FBE9D8") + '<path d="M%g 164L%g 108L%g 164z" fill="%s"/>' % (x - 96, x, x + 96, col) + rect(x - 14, 190, 28, 46, "#A6CBEE")
        s = 1 if x < 320 else -1
        b += cl_go("M%g 62L%g 122" % (x + s * 92, x + s * 34), x + s * 34, 122, 90 + s * 44, "#D08A2E", 5)
        b += cl_go("M%g 116L%g 52" % (x - s * 24, x - s * 72), x - s * 72, 52, -90 - s * 37, "#D08A2E", 2.4 if back == 20 else 7)
        b += text(x - s * 96, 44, "%d%% back" % back, 19, weight=700) + text(x, 262, name, 20, weight=700)
    return svg(640, 274, b)


def cl_ice():
    """Two trays: ice cubes on a stone, and the same ice cubes afloat."""
    cube = lambda x, y, r=0: '<path d="M%g %gh26v26h-26z" fill="#EAF6FD" transform="rotate(%g %g %g)"/>' % (x, y, r, x + 13, y + 13)
    b = ""
    for x0, land in ((16, 1), (324, 0)):
        b += rect(x0 + 3, 136, 278, 72, "#A9D3F2", 0, 'stroke="none"')
        if land:
            b += '<path d="M%g 208L%g 118Q%g 104 %g 106L%g 104Q%g 106 %g 122L%g 208z" fill="#B9A08A"/>' % (x0 + 90, x0 + 104, x0 + 112, x0 + 130, x0 + 196, x0 + 212, x0 + 218, x0 + 236)
            b += cube(x0 + 120, 80, -4) + cube(x0 + 150, 78, 3) + cube(x0 + 180, 79, -2) + cube(x0 + 136, 52, 5) + cube(x0 + 166, 51, -5)
        else:
            b += cube(x0 + 66, 128, -6) + cube(x0 + 106, 129, 5) + cube(x0 + 146, 128, -3) + cube(x0 + 186, 129, 8) + cube(x0 + 226, 128, -7)
        b += '<path d="M%g 136H%g" stroke="#1F6FB2" stroke-width="3"/>' % (x0 + 3, x0 + (92 if land else 281)) + ('<path d="M%g 136H%g" stroke="#1F6FB2" stroke-width="3"/>' % (x0 + 222, x0 + 281) if land else "")
        b += '<path d="M%g 92V212H%gV92" stroke-width="4"/>' % (x0, x0 + 284) + rect(x0 + 16, 86, 22, 122, "#FBF3DF") + "".join('<path d="M%g %gh%g" stroke-width="1.6"/>' % (x0 + 16, 98 + 11 * k, 13 if k % 2 else 8) for k in range(10))
        b += text(x0 + 142, 242, "land tray" if land else "sea tray", 20, weight=700)
    return svg(626, 254, b)


def cl_energy():
    """Energy to and from the Earth: A sunlight in, B reflected, C infrared to space, D infrared back."""
    b = rect(0, 0, 640, 96, "#E9EDF6", 0, 'stroke="none"') + rect(0, 96, 640, 150, "#DCEFFB", 0, 'stroke="none"') + '<path d="M0 262Q320 226 640 262V300H0z" fill="#CBE8C6"/>'
    b += cl_sun(56, 48, 26) + text(560, 30, "space", 19, weight=700) + text(590, 200, "air", 19, weight=700) + text(320, 288, "ground", 19, weight=700)
    b += '<path d="M232 150a19 19 0 0 1 6 -37a27 27 0 0 1 50 2a18 18 0 0 1 6 35z" fill="#fff"/>'
    b += cl_go("M92 74L180 246", 180, 246, 63, "#C98512", 7) + cl_go("M100 62L252 106L330 24", 330, 24, -47, "#C98512", 4)
    wig = lambda x, y1, y2, s: "M%g %g" % (x, y1) + "".join("q%g %g 0 %g" % ((11 if k % 2 else -11), (y2 - y1) / 16, (y2 - y1) / 8) for k in range(8))
    b += cl_go(wig(410, 240, 40, 1), 410, 38, -90, "#A92B1E", 4) + cl_go(wig(500, 128, 240, 1), 500, 242, 90, "#A92B1E", 4)
    b += label(140, 168, 104, 184, "A") + label(300, 58, 352, 66, "B") + label(410, 96, 448, 84, "C") + label(500, 176, 540, 160, "D")
    return svg(640, 300, b)


def cl_record():
    """The temperature of the Earth each year from 1960 to 2025 (NASA GISTEMP v4, against 1951 to 1980)."""
    X = lambda y: 74 + (y - 1960) * 8.2
    Y = lambda v: 226 - (v + .2) * 126
    b = "".join('<path d="M74 %gH616" stroke="#D5DCDF" stroke-width="1.4"/>' % Y(v / 10) + text(64, Y(v / 10) + 6, ("%.1f" % (v / 10)).replace("-", "−"), 17, "end") for v in range(-2, 15, 2))
    b += "".join('<path d="M%g %gV%g" stroke="#D5DCDF" stroke-width="1.4"/>' % (X(y), Y(1.4), Y(-.2)) + text(X(y), 248, str(y), 17) for y in range(1960, 2030, 10))
    b += '<path d="M74 %gV%gH616"/><path d="M74 %gH616" stroke-width="1.8" stroke-dasharray="6 5"/>' % (Y(1.4), Y(-.2), Y(0))
    b += '<path d="M%s" stroke="#8FB9DC" stroke-width="2.4"/>' % "L".join("%.1f %.1f" % (X(y), Y(v)) for y, v in CL_T.items())
    b += "".join('<circle cx="%.1f" cy="%.1f" r="4" fill="#C0392B" stroke-width="1.2"/>' % (X(y), Y(v)) for y, v in CL_T.items())
    b += text(340, 272, "year", 18) + '<text x="20" y="138" %s font-size="17" text-anchor="middle" fill="%s" stroke="none" transform="rotate(-90 20 138)">warmer than 1951–1980 (°C)</text>' % (F, INK)
    return svg(630, 282, b)


def cl_choices():
    """An old coal power station in the middle and four choices around it."""
    b = '<path d="M10 236H670" stroke-width="3"/>'
    b += '<path d="M270 236L280 92H312L320 236z" fill="#D9DEE1"/><path d="M280 116H314M278 140H315" stroke="#A92B1E" stroke-width="7"/>' + rect(320, 164, 104, 72, "#C9A58A") + rect(340, 182, 22, 20, "#FBE27D") + rect(380, 182, 22, 20, "#FBE27D")
    b += '<path d="M296 82q-12 -20 10 -28q-8 -24 20 -26q10 -18 32 -8q26 -6 26 16q18 10 2 24q-10 14 -28 6q-16 14 -30 2q-10 16 -32 14z" fill="#9AA5AB"/>' + text(346, 262, "old: coal", 19, weight=700)
    turb = lambda x, y, h: '<path d="M%g %gV%g" stroke-width="5"/>' % (x, y, y - h) + "".join('<path d="M%g %gL%.1f %.1f" stroke-width="6"/>' % (x, y - h, x + 34 * math.cos(math.radians(a)), y - h + 34 * math.sin(math.radians(a))) for a in (-80, 40, 160)) + '<circle cx="%g" cy="%g" r="5" fill="#fff"/>' % (x, y - h)
    b += turb(48, 236, 96) + turb(100, 236, 70) + text(72, 262, "wind", 19, weight=700)
    b += '<path d="M146 214L172 160H242L216 214z" fill="#4C7FB8"/><path d="M155 196H225M163 178H234M190 160L164 214M216 160L190 214" stroke="#fff" stroke-width="2"/><path d="M182 214V236"/>' + rect(222, 206, 34, 30, "#9BD6A4", 3) + '<path d="M232 206v-6h14v6M234 221h10M239 216v10" stroke-width="2.2"/>' + text(196, 262, "solar + battery", 17, weight=700)
    b += rect(448, 180, 66, 56, "#DCE6EA") + '<path d="M500 180V126H514V180"/><path d="M480 224q-14 -12 0 -30q14 18 0 30z" fill="#5AAEE8"/>' + text(482, 262, "gas", 19, weight=700)
    b += '<path d="M546 236Q568 190 556 136H612Q600 190 622 236z" fill="#EEF1F2"/><path d="M556 136h56" stroke-width="3.6"/><path d="M566 126q-6 -14 10 -16q4 -14 20 -6q14 2 6 20" fill="#fff"/>' + '<path d="M628 236V208a18 18 0 0 1 36 0V236z" fill="#FBE27D"/>' + text(604, 262, "nuclear", 19, weight=700)
    b += "".join(text(x, y, "?", 34, weight=700, fill="#A92B1E") for x, y in ((74, 96), (196, 140), (466, 160), (644, 172)))
    return svg(680, 274, b)


def ratio_counters():
    """Ten counters in two rows: 4 red (R) and 6 blue (B)."""
    b = ""
    for i, c in enumerate("RBBRBBRBRB"):
        x, y = 40 + i % 5 * 58, 38 + i // 5 * 58
        b += '<circle cx="%g" cy="%g" r="23" fill="%s"/>' % (x, y, "#F9C9C0" if c == "R" else "#CFE6F5") + text(x, y + 8, c, 22, weight=700)
    return svg(312, 136, b)


def ratio_photo():
    """A photo 10 cm wide and 15 cm high, and the empty frame of the larger copy."""
    def pic(x, y, w, h):
        return (rect(x, y, w, h, "#E3EEF8") + '<path d="M%g %gQ%g %g %g %gT%g %gV%gH%gZ" fill="#CFE8BF"/>' % (x, y + h * .72, x + w * .25, y + h * .55, x + w * .5, y + h * .7, x + w, y + h * .66, y + h, x)
                + '<circle cx="%g" cy="%g" r="%g" fill="#FBE3AE"/>' % (x + w * .7, y + h * .25, w * .14))
    b = pic(70, 62, 90, 135) + text(115, 222, "10 cm", 19) + text(60, 136, "15 cm", 19, "end")
    b += '<path d="M190 130H246M236 121l12 9l-12 9"/>'
    b += rect(276, 24, 128, 173, "#fff", 0, 'stroke-dasharray="8 7"') + text(340, 118, "?", 40, weight=700) + text(340, 222, "Mia's copy", 19)
    return svg(430, 236, b)


def ratio_jugs():
    """Two full jugs of 1 litre: syrup and water 1 : 4 and 1 : 1. The syrup is drawn as if it had not mixed yet."""
    def jug(x, parts, syrup, name, line):
        b, h = "", 120
        for i in range(parts):
            y = 150 - (i + 1) * h / parts
            b += rect(x, y, 100, h / parts, "#F4A9B8" if i < syrup else "#DDF0FA", 0, 'stroke-width="1.4"')
        b += '<path d="M%g 20V146q0 8 8 8h84q8 0 8 -8V20M%g 46h16q14 0 14 14v44q0 14 -14 14h-16"/>' % (x, x + 100)
        return b + text(x + 50, 182, name, 20, weight=700) + text(x + 50, 206, line, 18)
    b = jug(60, 5, 1, "Jug P: 1 litre", "syrup : water = 1 : 4") + jug(290, 2, 1, "Jug Q: 1 litre", "syrup : water = 1 : 1")
    return svg(450, 218, b)


def fold_sheet():
    """A sheet folded in half across its long side: the short side becomes the new long side."""
    b = rect(40, 40, 180, 120, "#EFE6FB") + '<path d="M130 40V160" stroke-dasharray="8 7"/>'
    b += text(130, 28, "long side", 19) + text(30, 106, "short", 19, "end").replace('x="30"', 'x="34"') + ""
    b += '<path d="M196 76Q130 20 68 76M66 62l1 16l15 -4" stroke="#A6155B"/>'
    b += '<path d="M250 100H300M290 91l12 9l-12 9"/>'
    b += rect(340, 40, 90, 120, "#EFE6FB") + '<path d="M340 40V160" stroke-width="5"/>'
    b += text(444, 94, "new", 19, "start") + text(444, 118, "long side", 19, "start") + text(385, 184, "new short side", 19) + text(130, 184, "Fold here, in the middle", 19)
    return svg(540, 200, '<g transform="translate(14 0)">' + b + "</g>")


def half_ball(x, y, r, light, dark):
    """A ball in sunlight from the left."""
    return '<circle cx="%g" cy="%g" r="%g" fill="%s"/><path d="M%g %gA%g %g 0 0 0 %g %gZ" fill="%s"/><circle cx="%g" cy="%g" r="%g"/>' % (x, y, r, dark, x, y - r, r, r, x, y + r, light, x, y, r)


def sp_day_night():
    """Earth from the side, sunlight from the left, A on the light side and B on the dark side."""
    b = text(74, 24, "sunlight", 19) + sunlight(20, (52, 90, 128, 166), 128) + half_ball(256, 109, 78, "#FFFFFF", "#9AA6AD")
    for x, x2, s in ((178, 204, "A"), (334, 362, "B")):
        b += '<circle cx="%g" cy="109" r="5" fill="%s"/>' % (x, INK) + text(x2, 117, s, 24, weight=700)
    return svg(400, 214, b + text(256, 208, "Earth", 19))


def sp_no_eclipse():
    """From the side: Earth's shadow to the right, the tilted path of the Moon, and a full moon above the shadow."""
    b = text(74, 40, "sunlight", 19) + sunlight(20, (66, 104, 142, 180), 128)
    b += '<path d="M300 89L560 107V139L300 157Z" fill="#C5CCD0" stroke="none"/>' + text(478, 130, "shadow of Earth", 18)
    b += '<path d="M196 164L484 64" stroke-dasharray="8 7"/>' + half_ball(300, 123, 34, "#FFFFFF", "#9AA6AD") + half_ball(446, 77, 13, "#FFFFFF", "#9AA6AD")
    return svg(640, 204, b + text(300, 184, "Earth", 19) + text(436, 50, "full moon", 19) + text(494, 66, "path of the Moon", 17, "start"))


def sp_lamp_line():
    """A lamp and four thermometers on black card at 20, 40, 60 and 80 cm."""
    b = '<path d="M20 168H600" stroke-width="3"/><path d="M52 168V96M30 168H74" stroke-width="5"/><circle cx="52" cy="78" r="24" fill="#FBE3AE"/>'
    b += "".join('<path d="M%g %gL%g %g" stroke-width="2"/>' % (52 + 32 * math.cos(math.radians(a)), 78 + 32 * math.sin(math.radians(a)), 52 + 44 * math.cos(math.radians(a)), 78 + 44 * math.sin(math.radians(a))) for a in range(-150, 60, 30))
    for i in range(4):
        x = 52 + 132 * (i + 1)
        b += rect(x - 26, 156, 52, 12, "#4A555B") + '<path d="M%g 150V76q0 -7 7 -7t7 7V150" fill="#fff"/><circle cx="%g" cy="146" r="11" fill="#E8A79B"/><path d="M%g 140V%g" stroke="#C0503C" stroke-width="5"/>' % (x - 7, x, x, (92, 112, 120, 125)[i])
        b += text(x, 196, "%d cm" % (20 * (i + 1)), 19)
    return svg(620, 210, b + text(52, 196, "lamp", 19))


def goat(x, y, s=1.0):
    """A small goat from the side."""
    return ('<g transform="translate(%g %g) scale(%g)" stroke-width="2.6"><path d="M-14 8v14M-6 9v13M8 9v13M15 8v14"/><path d="M-20 -4q-6 -8 -8 -3M-20 -4q2 -8 12 -8h16q4 0 7 -5l5 -7q9 -2 14 7q-1 5 -8 5q-2 14 -10 18q-18 7 -32 2q-6 -5 -4 -12z" fill="#fff"/>'
            '<path d="M20 -24q-2 -9 -10 -10M25 -24q0 -9 -6 -13M31 -12v6"/><circle cx="25" cy="-19" r="1.6" fill="%s" stroke="none"/></g>') % (x, y, s, INK)


def ar_grid():
    """A rectangle of 6 by 4 squares."""
    b = rect(26, 16, 192, 128, "#E3F3D6")
    b += "".join('<path d="M%g 16v128" stroke-width="1.4"/>' % (26 + 32 * i) for i in range(1, 6)) + "".join('<path d="M26 %gh192" stroke-width="1.4"/>' % (16 + 32 * i) for i in range(1, 4))
    return svg(244, 160, b)


def ar_tri_para():
    """A triangle (base 10, height 7, slanted side 8) and a parallelogram (base 9, height 4, slanted side 5)."""
    b = '<path d="M30 170H230L107.4 30Z" fill="#E3EEF8"/><path d="M107.4 30V170M107.4 158h12v12" stroke-dasharray="none" stroke-width="1.8"/>'
    b += text(130, 194, "10 cm", 19) + text(116, 128, "7 cm", 19, "start") + text(58, 96, "8 cm", 19, "end")
    b += '<path d="M296 170H476L536 90H356Z" fill="#FBEBDC"/><path d="M356 90V170M356 158h12v12" stroke-width="1.8"/>'
    b += text(386, 194, "9 cm", 19) + text(366, 128, "4 cm", 19, "start") + text(318, 122, "5 cm", 19, "end")
    return svg(560, 206, b)


def ar_lshape():
    """An L-shape in a 10 by 8 rectangle: top 6, right side 5, so the bite is 4 by 3."""
    b = '<path d="M70 30H190V90H270V190H70Z" fill="#E3EEF8"/>'
    return svg(330, 220, b + text(170, 212, "10 cm", 19) + text(62, 116, "8 cm", 19, "end") + text(130, 22, "6 cm", 19) + text(278, 146, "5 cm", 19, "start"))


def ar_two_fields():
    """A field with a fence on four sides, and a field next to a wall."""
    def fence(d):
        return '<path d="%s" stroke-width="6"/><path d="%s" stroke="#fff" stroke-width="2" stroke-dasharray="7 6"/>' % (d, d)
    b = rect(40, 60, 110, 110, "#E3F3D6", 0, 'stroke="none"') + fence("M40 60H150V170H40Z") + text(95, 121, "field", 19)
    b += rect(230, 34, 300, 26, "#D9C2B4") + text(380, 54, "long wall", 18) + rect(290, 62, 180, 108, "#E3F3D6", 0, 'stroke="none"') + fence("M290 62V170H470V62") + text(380, 122, "field", 19)
    return svg(560, 204, b + text(95, 196, "fence on 4 sides", 18) + text(380, 196, "fence on 3 sides", 18))


def goat_field():
    b = '<circle cx="150" cy="118" r="98" fill="#E3F3D6" stroke-dasharray="7 6"/><path d="M150 118L214 60" stroke-width="3"/><circle cx="150" cy="118" r="6" fill="%s"/>' % INK
    return svg(300, 236, b + goat(222, 62, .95) + text(142, 142, "post", 18) + text(170, 80, "rope", 18, "end"))


def goat_corner():
    b = rect(20, 20, 210, 120, "#E8DDD2") + text(112, 86, "large shed", 20) + '<circle cx="230" cy="140" r="7" fill="#fff"/><path d="M234 146L330 190" stroke-width="3"/>'
    return svg(420, 226, b + goat(350, 186, .95) + text(300, 156, "4 m", 19) + text(218, 172, "ring", 18, "end"))


def goat_small_shed():
    b = rect(80, 50, 200, 120, "#E8DDD2") + text(180, 116, "shed", 20)
    b += '<circle cx="280" cy="170" r="7" fill="#fff"/><circle cx="180" cy="170" r="7" fill="#fff"/>' + text(294, 194, "P", 22, "start", 700) + text(180, 200, "Q", 22, "middle", 700)
    return svg(360, 214, b + text(180, 40, "5 m", 19) + text(292, 104, "3 m", 19, "start"))


def on_lines(x0, x1, y0, y1, lines=(), marks=(), u=26):
    """on_grid with straight lines: (x1, y1, x2, y2, colour, letter, letter x, letter y)."""
    s, b = on_grid(x0, x1, y0, y1, [], marks=marks, u=u), ""
    X, Y = lambda x: 24 + (x - x0) * u, lambda y: 20 + (y1 - y) * u
    for a, c, d, e, col, name, lx, ly in lines:
        b += '<path d="M%g %gL%g %g" stroke="%s" stroke-width="3.6"/>' % (X(a), Y(c), X(d), Y(e), col)
        b += text(X(lx), Y(ly) + 6, name, 20, weight=700, fill=col).replace('stroke="none"', 'paint-order="stroke" stroke="#fff" stroke-width="5"') if name else ""
    return s.replace("</g></svg>", b + "</g></svg>")


def sl_tiles():
    """Pictures 1 to 3 of a tile pattern: 2 tiles and then 3 more for each picture (5, 8, 11)."""
    b, x, z = "", 24, 24
    for n in (1, 2, 3):
        w = (n + 1) * z
        b += "".join(rect(x, 106 - (j + 1) * z, z, z, "#FFE0AE", 2) for j in range(2))
        b += "".join(rect(x + (i + 1) * z, 106 - (j + 1) * z, z, z, "#D6E6FA", 2) for i in range(n) for j in range(3))
        b += text(x + w / 2, 136, "Picture %d" % n, 18)
        x += w + 74
    return svg(x - 50, 148, b)


def sl_candles():
    """A thin candle of 24 cm and a thick candle of 16 cm (7 units for each cm)."""
    def one(x, w, h, tint):
        y = 206 - h * 7
        return (rect(x, y, w, h * 7, tint, 4) + '<path d="M%g %gv-10" stroke-width="3"/><path d="M%g %gq-9 -12 0 -24q9 12 0 24z" fill="#FFD98A"/>' % (x + w / 2, y, x + w / 2, y - 9)
                + '<path d="M%g %gV206M%g %gh10M%g 206h10" stroke-width="1.8"/>' % (x - 16, y, x - 21, y, x - 21) + text(x - 28, 206 - h * 3.5 + 6, "%d cm" % h, 19, "end"))
    b = one(112, 26, 24, "#F6D3E4") + one(352, 62, 16, "#D6E6FA") + '<path d="M30 206H520" stroke-width="3"/>'
    b += text(154, 120, "3 cm shorter", 18, "start") + text(154, 143, "every hour", 18, "start") + text(430, 146, "1 cm shorter", 18, "start") + text(430, 169, "every hour", 18, "start")
    return svg(550, 222, b)


def tl_pairs():
    """Three pairs of lines that cross at 90 degrees on squares: gradients 2 and -1/2, 3 and -1/3, 1/2 and -2."""
    b, u = "", 21
    for k, (dx, dy) in enumerate(((1, 2), (1, 3), (2, 1))):
        ox, oy = 14 + k * 204, 14
        b += "".join('<path d="M%g %gv%gM%g %gh%g" stroke="#C6D0D6" stroke-width="1"/>' % (ox + i * u, oy, 8 * u, ox, oy + i * u, 8 * u) for i in range(9))
        cx, cy, m = ox + 4 * u, oy + 4 * u, 4 / max(dx, dy)
        for ex, ey, col, name in ((dx, dy, "#1F6FB2", "A"), (-dy, dx, "#A3195B", "B")):
            b += '<path d="M%g %gL%g %g" stroke="%s" stroke-width="3.4"/>' % (cx - m * ex * u, cy + m * ey * u, cx + m * ex * u, cy - m * ey * u, col)
            q = .7 * m
            b += text(cx + q * ex * u + (13 if name == "A" else 3), cy - q * ey * u + (10 if name == "A" else -9), name, 18, weight=700, fill=col).replace('stroke="none"', 'paint-order="stroke" stroke="#fff" stroke-width="5"')
            b += "".join('<circle cx="%g" cy="%g" r="4" fill="%s" stroke="none"/>' % (cx + s * ex * u, cy - s * ey * u, col) for s in (-1, 1))
        b += '<circle cx="%g" cy="%g" r="4.6" fill="%s" stroke="none"/>' % (cx, cy, INK) + text(cx, oy + 8 * u + 24, "Pair %d" % (k + 1), 18)
    return svg(604, 218, b)


def tl_draw():
    """One line with a gradient of 2/3 on squares, and the point C on it."""
    u, ox, oy = 26, 14, 14
    b = "".join('<path d="M%g %gv%g" stroke="#C6D0D6" stroke-width="1"/>' % (ox + i * u, oy, 10 * u) for i in range(13)) + "".join('<path d="M%g %gh%g" stroke="#C6D0D6" stroke-width="1"/>' % (ox, oy + i * u, 12 * u) for i in range(11))
    cx, cy = ox + 6 * u, oy + 5 * u
    b += '<path d="M%g %gL%g %g" stroke="#1F6FB2" stroke-width="3.6"/><circle cx="%g" cy="%g" r="5" fill="%s" stroke="none"/>' % (cx - 6 * u, cy + 4 * u, cx + 6 * u, cy - 4 * u, cx, cy, INK)
    return svg(340, 288, b + text(cx + 4, cy + 26, "C", 20, "start", 700) + text(cx + 4.9 * u, cy - 1.9 * u, "A", 20, weight=700, fill="#1F6FB2"))


def tl_triangle():
    """A gradient triangle (a across, b up) at the point O, and the same triangle after a quarter turn to the left."""
    a, h, ox, oy = 190, 80, 190, 226
    b = '<path d="M%g %gh%gv%gz" fill="#D6E6FA"/><path d="M%g %gv%gh%gz" fill="#F6D3E4"/>' % (ox, oy, a, -h, ox, oy, -a, -h)
    b += '<path d="M%g %gL%g %g" stroke="#1F6FB2" stroke-width="4"/><path d="M%g %gL%g %g" stroke="#A3195B" stroke-width="4"/>' % (ox, oy, ox + a * 1.16, oy - h * 1.16, ox, oy, ox - h * 1.1, oy - a * 1.1)
    b += '<path d="M%g %gh-12v-12M%g %gh-12v12" stroke-width="1.8"/>' % (ox + a, oy - 12, ox, oy - a + 12)
    b = b.replace("M%g %gh-12v-12" % (ox + a, oy - 12), "M%g %gh-12v12" % (ox + a, oy - 12))
    b += '<path d="M%g %gA66 66 0 0 0 %g %g" stroke-width="2.4" stroke-dasharray="5 5"/>' % (ox + 61, oy - 26, ox - 26, oy - 61) + text(ox + 52, oy - 62, "90\u00b0", 18, "start")
    b += text(ox + a / 2, oy + 24, "a", 21, italic=True) + text(ox + a + 16, oy - h / 2 + 7, "b", 21, italic=True) + text(ox + 14, oy - a * .72, "a", 21, italic=True) + text(ox - h / 2, oy - a - 10, "b", 21, italic=True) + text(ox - 6, oy + 24, "O", 20, weight=700)
    return svg(430, 262, b)


def at_dot(x, y, r, sign, fill):
    """A particle with its charge: + for a proton, - for an electron, empty for a neutron."""
    return '<circle cx="%g" cy="%g" r="%g" fill="%s" stroke-width="2"/>' % (x, y, r, fill) + (text(x, y + r * .55, sign, r * 1.7, weight=700) if sign else "")


def at_atom():
    """A lithium atom: 3 protons, 4 neutrons and electrons 2, 1. A proton, B neutron, C electron."""
    cx, cy = 190, 138
    b = '<circle cx="%g" cy="%g" r="72"/><circle cx="%g" cy="%g" r="112"/>' % (cx, cy, cx, cy)
    spots = [(0, -24, 1), (21, -11, 0), (21, 13, 1), (0, 25, 0), (-21, 13, 1), (-21, -11, 0), (0, 0, 0)]
    b += "".join(at_dot(cx + x, cy + y, 13, "+" if k else "", "#F8C9C4" if k else "#FFF1C9") for x, y, k in spots)
    b += at_dot(cx, cy - 72, 11, "\u2212", "#CFE4F6") + at_dot(cx, cy + 72, 11, "\u2212", "#CFE4F6") + at_dot(cx, cy - 112, 11, "\u2212", "#CFE4F6")
    b += label(cx + 23, cy + 20, 350, 196, "A") + label(cx + 27, cy - 12, 350, 96, "B") + label(cx + 9, cy - 116, 350, 30, "C")
    return svg(390, 264, b)


def at_table():
    """The outline of the periodic table (main groups and the block of transition metals) with the letters P to S."""
    u, x0, y0, b = 27, 16, 34, ""
    X, Y = lambda g: x0 + (g - 1) * u, lambda q: y0 + (q - 1) * u
    cells = [(1, 1), (18, 1)] + [(g, q) for q in (2, 3) for g in (1, 2, 13, 14, 15, 16, 17, 18)] + [(g, q) for q in (4, 5, 6) for g in range(1, 19)]
    tint = {(1, 4): ("P", "#F8C9C4"), (18, 3): ("Q", "#E4DAF8"), (17, 2): ("R", "#CFE4F6"), (8, 4): ("S", "#FFE9B8")}
    for c in cells:
        name, fill = tint.get(c, ("", "#fff"))
        b += rect(X(c[0]), Y(c[1]), u, u, fill, 0, 'stroke-width="1.6"') + (text(X(c[0]) + u / 2, Y(c[1]) + 20, name, 18, weight=700) if name else "")
    for g, n in ((1, "1"), (2, "2"), (13, "3"), (14, "4"), (15, "5"), (16, "6"), (17, "7"), (18, "0")):
        b += text(X(g) + u / 2, 24, n, 16)
    return svg(x0 * 2 + 18 * u, y0 + 6 * u + 14, b)


def at_target():
    """A square board on four blocks, seen from above. Marbles roll in from the left; one comes back."""
    b = rect(190, 20, 230, 190, "#F1E6D6", 6) + "".join(rect(x, y, 24, 24, "#D9C2B4", 2) for x, y in ((194, 24), (392, 24), (194, 182), (392, 182)))
    b += '<circle cx="305" cy="115" r="30" fill="#E4DAF8" stroke-dasharray="6 5"/>' + text(305, 122, "?", 24, weight=700)
    for y in (62, 172):
        b += '<circle cx="40" cy="%g" r="9" fill="#CFE4F6"/><path d="M58 %gH452" stroke-width="2.6"/><path d="M442 %gl12 7l-12 7" stroke-width="2.6"/>' % (y, y, y - 7)
    b += '<circle cx="40" cy="110" r="9" fill="#F8C9C4"/><path d="M58 110H274L64 142" stroke-width="2.6"/><path d="M78 133l-15 9l16 5" stroke-width="2.6"/>'
    return svg(480, 240, b + text(305, 232, "board on four blocks, seen from above", 17) + text(40, 200, "marbles", 17))


def at_gap():
    """Four places in one group: silicon, a gap, tin and lead."""
    b = ""
    for i, (q, s, n, f) in enumerate((("3", "Si", "silicon", "#CFE4F6"), ("4", "?", "missing", "#fff"), ("5", "Sn", "tin", "#FFE9B8"), ("6", "Pb", "lead", "#E4DAF8"))):
        x = 20 + i * 128
        b += rect(x, 20, 104, 104, f, 8, 'stroke-dasharray="8 6"' if s == "?" else "") + text(x + 52, 76, s, 38, weight=700) + text(x + 52, 108, n, 18) + text(x + 52, 150, "period " + q, 17)
        b += '<path d="M%g 72h12M%g 66l8 6l-8 6"/>' % (x + 108, x + 114) if i < 3 else ""
    return svg(528, 162, b)


def at_party():
    """Two balloons at a party and a hospital scanner."""
    b = '<path d="M20 196H600" stroke-width="3"/>'
    for x, y, c in ((70, 62, "#F8C9C4"), (128, 46, "#FFE9B8"), (178, 74, "#CFE4F6")):
        b += '<path d="M%g %gQ%g %g 124 196" stroke-width="1.8"/><ellipse cx="%g" cy="%g" rx="27" ry="33" fill="%s"/><path d="M%g %gl-6 9h12z" fill="%s"/>' % (x, y + 40, x, y + 90, x, y, c, x, y + 33, c)
    b += rect(372, 52, 150, 144, "#EAF3FB", 22) + '<circle cx="447" cy="120" r="44" fill="#fff"/><circle cx="447" cy="120" r="33" fill="#CFE4F6" stroke-width="1.8"/>'
    b += rect(420, 132, 160, 14, "#fff", 5) + '<path d="M560 146V196" stroke-width="5"/><circle cx="486" cy="121" r="9" fill="#FFF1C9"/><path d="M498 130q34 -16 66 0z" fill="#F8C9C4"/>'
    return svg(620, 232, b + text(124, 222, "a city party", 18) + text(450, 222, "a hospital scanner", 18))


def nt_thermo():
    """A thermometer that lies down, from -10 to 10, with the liquid at -4."""
    u, x0, b = 25, 330, ""
    X = lambda v: x0 + v * u
    b += rect(X(-10) - 34, 30, 20 * u + 52, 30, "#fff", 15) + '<circle cx="%g" cy="45" r="25" fill="#8FC7EE"/>' % (X(-10) - 42)
    b += '<path d="M%g 45H%g" stroke="#8FC7EE" stroke-width="15"/>' % (X(-10) - 36, X(-4))
    for v in range(-10, 11):
        b += '<path d="M%g 66v%g" stroke-width="%g"/>' % (X(v), 14 if v % 5 == 0 else 8, 2.6 if v % 5 == 0 else 1.6)
        if v % 5 == 0:
            b += text(X(v), 102, str(v).replace("-", "\u2212"), 19)
    return svg(640, 112, b + text(622, 102, "\u00b0C", 17, "end"))


def pegs(cx, cy, r, n, jump=0, num=True, name=""):
    """A circle of n pegs, numbered from 0 at the top, with the string for one jump."""
    P = lambda i, q=r: (cx + q * math.sin(2 * math.pi * i / n), cy - q * math.cos(2 * math.pi * i / n))
    b = '<circle cx="%g" cy="%g" r="%g" stroke="#C6D0D6" stroke-width="1.6"/>' % (cx, cy, r)
    if jump:
        k, pts = 0, []
        while True:
            pts.append("%g,%g" % P(k))
            k = (k + jump) % n
            if not k:
                break
        b += '<polygon points="%s" fill="%s" fill-opacity=".5" stroke="#A3195B" stroke-width="3"/>' % (" ".join(pts), "#F6D3E4")
    for i in range(n):
        b += '<circle cx="%g" cy="%g" r="5" fill="%s" stroke="none"/>' % (*P(i), INK)
        if num:
            x, y = P(i, r + 17)
            b += text(x, y + 6, str(i), 15, weight=700 if i == 0 else 400)
    return b + (text(cx, cy + r + 50, name, 18, weight=700) if name else "")


def sm_example():
    return svg(560, 246, pegs(140, 112, 78, 8, 3, name="8 pegs, jump 3") + pegs(420, 112, 78, 8, 2, name="8 pegs, jump 2"))


def sm_blank():
    return svg(620, 462, "".join(pegs(104 + (k % 3) * 206, 104 + (k // 3) * 230, 72, 12, name="Jump %d" % (k + 1)) for k in range(6)))


def sm_ten():
    return svg(560, 246, pegs(140, 112, 78, 10, name="10 pegs") + pegs(420, 112, 78, 10, name="10 pegs (to try again)"))


def ll_hotel():
    """A hotel with the floors -4 to 8 and a lift at the street, floor 0."""
    h, b = 17, '<rect x="2" y="%g" width="436" height="%g" fill="#EFE3D3" stroke="none"/>' % (20 + 9 * 17, 4 * 17 + 8)
    for v in range(-4, 9):
        y = 20 + (8 - v) * h
        b += rect(130, y, 180, h, "#D6E6FA" if v > 0 else "#FFE9B8" if v == 0 else "#DDD5CC") + text(118, y + 14, str(v).replace("-", "\u2212"), 15, "end", 700 if v == 0 else 400)
        b += rect(256, y, 40, h, "#fff")
        if v > 0:
            b += "".join(rect(144 + i * 34, y + 4, 20, 9, "#fff", 0, 'stroke-width="1.4"') for i in range(3))
    b += rect(260, 20 + 8 * h + 3, 32, h - 6, "#FFC857", 3) + '<path d="M276 %gv%g" stroke-width="1.8"/>' % (20 + 8 * h + 3, h - 6)
    b += '<path d="M2 %gH130M310 %gH438" stroke-width="3.4"/>' % (20 + 9 * h, 20 + 9 * h) + text(324, 20 + 9 * h - 8, "street", 17, "start") + text(324, 20 + 11 * h + 12, "car park", 17, "start") + text(324, 20 + 4 * h, "rooms", 17, "start")
    return svg(440, 255, b)


def bb_packs():
    """A pack of 10 veggie burgers and a pack of 8 buns."""
    b = rect(24, 20, 236, 104, "#F6E3C5", 12) + rect(330, 20, 196, 104, "#FFF3D1", 12)
    for i in range(10):
        x, y = 54 + (i % 5) * 44, 50 + (i // 5) * 44
        b += '<ellipse cx="%g" cy="%g" rx="17" ry="14" fill="#A8703F"/><path d="M%g %gh4m6 4h4m-12 5h4" stroke="#E8C79B" stroke-width="2.4"/>' % (x, y, x - 8, y - 4)
    for i in range(8):
        x, y = 360 + (i % 4) * 45, 50 + (i // 4) * 44
        b += '<path d="M%g %gq0 -18 18 -18t18 18z" fill="#E9A95B"/><path d="M%g %gh36q0 9 -9 9h-18q-9 0 -9 -9z" fill="#F3C98B"/>' % (x - 18, y + 3, x - 18, y + 5)
    return svg(550, 158, b + text(142, 148, "10 veggie burgers, \u20ac4.50", 18) + text(428, 148, "8 buns, \u20ac2.00", 18))


def rk_layers():
    """Earth cut open, with the letters A to D for the crust, the mantle, the outer core and the inner core."""
    cx, cy, b = 150, 142, ""
    for r, c in ((130, "#D9B48C"), (122, "#F6C896"), (70, "#FFE39A"), (26, "#FFF8E0")):
        b += '<circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (cx, cy, r, c)
    for name, x, y, ty in (("A", 200, 23, 30), ("B", 234, 92, 92), ("C", 200, 142, 154), ("D", 160, 150, 216)):
        b += '<path d="M%d %dL330 %d" stroke-width="1.8"/><circle cx="%d" cy="%d" r="3.6" fill="%s" stroke="none"/>' % (x, y, ty, x, y, INK) + text(346, ty + 8, name, 24, "start", 700)
    return svg(390, 284, b)


def rk_rocks():
    """Three rocks: P has crystals, Q has grains, layers and a shell, R has wavy bands."""
    import random
    rnd, b = random.Random(7), ""
    blob = "M%d 104Q%d 52 %d 34T%d 30Q%d 52 %d 92T%d 128Q%d 138 %d 104z"
    at = lambda x: blob % (x, x - 4, x + 34, x + 118, x + 156, x + 142, x + 92, x + 24, x)
    b += '<clipPath id="rp"><path d="%s"/></clipPath><path d="%s" fill="#F4E6DD"/><g clip-path="url(#rp)">' % (at(20), at(20))
    for i in range(7):
        for j in range(5):
            x, y = 22 + i * 24 + rnd.uniform(-4, 4), 32 + j * 24 + rnd.uniform(-4, 4)
            b += '<path d="M%.0f %.0fl%.0f %.0fl%.0f %.0fl%.0f %.0fz" fill="%s" stroke-width="1.3"/>' % (x, y, 20, rnd.uniform(-6, 6), rnd.uniform(-2, 5), 19, -20, rnd.uniform(-4, 4), ("#F2B8A2", "#FFFFFF", "#8A8F94", "#F7D9C4")[(i * 3 + j) % 4])
    b += '</g><path d="%s"/>' % at(20)
    b += '<clipPath id="rq"><path d="%s"/></clipPath><path d="%s" fill="#F5E3B5"/><g clip-path="url(#rq)"><path d="M200 62H400M200 92H400" stroke-width="2"/>' % (at(214), at(214))
    for _ in range(90):
        b += '<circle cx="%.0f" cy="%.0f" r="1.9" fill="#B08D45" stroke="none"/>' % (rnd.uniform(214, 372), rnd.uniform(28, 134))
    b += '</g><path d="%s"/><path d="M276 88a20 20 0 0 1 40 0zM296 68v20M284 72l6 16M308 72l-6 16" fill="#fff" stroke-width="2"/>' % at(214)
    b += '<clipPath id="rr"><path d="%s"/></clipPath><path d="%s" fill="#ECE8F6"/><g clip-path="url(#rr)">' % (at(408), at(408))
    for k in range(6):
        b += '<path d="M396 %dq32 -16 62 -2t58 -4t60 -6" stroke="%s" stroke-width="8"/>' % (46 + k * 19, ("#8F86B8", "#C9C2E4")[k % 2])
    b += '</g><path d="%s"/>' % at(408)
    for x, n, s in ((92, "P", "large crystals"), (286, "Q", "grains and a shell"), (480, "R", "bands, no grains")):
        b += text(x, 164, n, 22, weight=700) + text(x, 188, s, 17)
    return svg(576, 200, b)


def rk_ridge():
    """Two ocean plates move apart under the sea. X is the gap between them."""
    b = rect(0, 20, 540, 92, "#D6EDF9", 0, 'stroke="none"') + rect(0, 168, 540, 62, "#FBDDB6", 0, 'stroke="none"')
    b += '<path d="M0 112H196L252 84L258 168H0z" fill="#CFD6DB"/><path d="M540 112H344L288 84L282 168H540z" fill="#CFD6DB"/><path d="M252 84L270 78L288 84L282 168L300 230H240L258 168z" fill="#F7A98F"/>'
    b += '<path d="M150 140H70M84 130l-14 10l14 10M390 140H470M456 130l14 10l-14 10" stroke-width="4"/>' + text(60, 62, "sea", 19) + text(180, 205, "mantle", 19) + text(270, 62, "X", 26, weight=700)
    return svg(540, 234, b)


def rk_cliff():
    """A cliff with the layers A, B and C. The dyke X cuts A and B and stops under C."""
    b = rect(20, 20, 380, 56, "#F5E3B5") + rect(20, 76, 380, 62, "#DDE7D2") + rect(20, 138, 380, 66, "#E4D3C4")
    b += '<path d="M232 204L250 76H284L270 204z" fill="#8A8F94"/>'
    for y, n in ((54, "C"), (114, "B"), (178, "A")):
        b += text(64, y, n, 23, weight=700)
    b += "".join('<circle cx="%d" cy="%d" r="2" fill="#B08D45" stroke="none"/>' % (110 + i * 37, 34 + (i * 17) % 32) for i in range(8))
    b += "".join('<path d="M%d %da9 9 0 0 1 18 0z" fill="#fff" stroke-width="1.6"/>' % (x, y) for x, y in ((120, 118), (172, 104), (320, 120), (360, 106)))
    b += "".join('<path d="M%d %dh26" stroke-width="1.6"/>' % (x, y) for x, y in ((110, 160), (160, 182), (300, 162), (346, 184)))
    return svg(440, 216, b + text(258, 150, "X", 23, weight=700, fill="#fff"))


def rk_islands():
    """Four Hawaiian islands in a line with the age of their rocks, above one hot place in the mantle."""
    b = rect(0, 62, 580, 64, "#D6EDF9", 0, 'stroke="none"') + rect(0, 126, 580, 30, "#CFD6DB") + rect(0, 156, 580, 74, "#FBDDB6", 0, 'stroke="none"')
    for x, w, h, s in ((70, 40, 74, "5 million"), (206, 46, 82, "3 million"), (338, 50, 92, "1 million"), (474, 60, 106, "0")):
        b += '<path d="M%g 126L%g %gH%gL%g 126z" fill="#E4D3C4"/>' % (x - w, x - 9, 126 - h, x + 9, x + w) + text(x, 250, s, 18, weight=700)
    b += '<path d="M452 230Q466 190 474 128Q482 190 496 230z" fill="#F7A98F"/><path d="M466 20q8 9 16 0l-3 16l-5 -6l-5 8z" fill="#F7A98F" stroke-width="1.6"/>'
    b += '<path d="M350 141H190M206 133l-16 8l16 8" stroke-width="3.4"/>' + text(272, 184, "the plate moves this way", 18) + text(392, 214, "hot place", 18) + text(290, 274, "age of the rock in years (the numbers are rounded)", 18)
    return svg(580, 286, b)


def rk_town():
    """A town between the sea and a volcano, 8 km from the top."""
    b = '<path d="M196 196L330 46H366L520 196z" fill="#DDD5CC"/><path d="M330 46q18 12 36 0l-8 20l-10 -8l-8 12z" fill="#F7A98F" stroke-width="1.8"/>'
    b += '<path d="M0 196H580" stroke-width="3"/><path d="M0 196h40q-10 18 6 34H0z" fill="#D6EDF9"/>'
    for x, h, c in ((66, 34, "#FFE9B8"), (102, 46, "#F8C9C4"), (140, 30, "#CFE4F6"), (172, 38, "#FFE9B8")):
        b += rect(x, 196 - h, 30, h, c) + '<path d="M%d %dL%d %dL%d %dz" fill="#B4570C"/>' % (x - 4, 196 - h, x + 15, 178 - h, x + 34, 196 - h) + rect(x + 11, 182, 9, 14, "#fff", 0, 'stroke-width="1.4"')
    b += "".join('<path d="M%d 196v-16m0 0q-9 -3 -9 -11q9 0 9 11q0 -11 9 -11q0 8 -9 11" stroke="#2E7D4F" stroke-width="2.4"/>' % x for x in (226, 250, 274))
    b += '<path d="M132 214H348M132 207v14M348 207v14" stroke-width="2.4"/>' + text(240, 236, "8 km", 20, weight=700) + text(132, 128, "Santa Brasa", 19, weight=700) + text(446, 62, "Monte Brasa", 19, "start", 700)
    return svg(580, 248, b)


def polar(x, y, r, t):
    return x + r * math.cos(math.radians(t)), y - r * math.sin(math.radians(t))


def wedge(x, y, r, a, b, fill="#FFE2A8", sq=True):
    """The angle from a to b degrees (anticlockwise from the right) at (x, y). A right angle gets a small square."""
    p, q = polar(x, y, r, a), polar(x, y, r, b)
    if sq and abs(b - a - 90) < 0.01:
        k = r * 0.66
        p, m, q = polar(x, y, k, a), polar(x, y, k * math.sqrt(2), a + 45), polar(x, y, k, b)
        return '<path d="M%g %gL%.1f %.1fL%.1f %.1fL%.1f %.1fz" fill="%s" stroke-width="1.8"/>' % (x, y, *p, *m, *q, fill)
    return '<path d="M%g %gL%.1f %.1fA%g %g 0 %d 0 %.1f %.1fz" fill="%s" stroke-width="1.8"/>' % (x, y, *p, r, r, b - a > 180, *q, fill)


def seg(a, b, w=3, extra=""):
    return '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="%g" %s/>' % (*a, *b, w, extra)


def tick(a, b, n=1):
    """A small mark across the middle of a side: equal sides have the same mark."""
    mx, my, t = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, math.atan2(b[1] - a[1], b[0] - a[0])
    return '<path d="M%.1f %.1fL%.1f %.1f" stroke-width="2.6"/>' % (mx - 9 * math.sin(t), my + 9 * math.cos(t), mx + 9 * math.sin(t), my - 9 * math.cos(t))


def an_kinds():
    """An acute angle of 40, a right angle, an obtuse angle of 130 and a reflex angle of 250 degrees."""
    b = ""
    for (x, y, t, n) in ((30, 110, 40, "A"), (200, 110, 90, "B"), (390, 110, 130, "C"), (560, 76, 250, "D")):
        b += wedge(x, y, 30, 0, t) + seg((x, y), polar(x, y, 88, 0)) + seg((x, y), polar(x, y, 88 if t < 200 else 66, t)) + text(x + 44 if t != 250 else x + 44, 150, n, 20, weight=700)
    return svg(670, 160, b)


def an_protractor():
    """A protractor with two scales on an angle of 125 degrees."""
    x, y, r, b = 260, 210, 170, ""
    b += '<path d="M%g %gA%g %g 0 0 1 %g %gz" fill="#EAF4FB"/>' % (x - r, y, r, r, x + r, y)
    for t in range(0, 181, 5):
        b += seg(polar(x, y, r, t), polar(x, y, r - (14 if t % 10 == 0 else 8), t), 2 if t % 10 == 0 else 1.2)
        if t % 10 == 0 and 10 < t < 170:
            for q, s in ((r - 24, t), (r - 46, 180 - t)):
                u, v = polar(x, y, q, t)
                b += '<g transform="rotate(%g %.1f %.1f)">' % (90 - t, u, v) + text(u, v + 4, str(s), 12.5, weight=700 if s == t else 400) + "</g>"
    b += text(x + r - 21, y - 5, "0", 12.5, weight=700) + text(x - r + 23, y - 5, "180", 12.5, weight=700) + text(x + r - 56, y - 5, "180", 12.5) + text(x - r + 54, y - 5, "0", 12.5)
    b += wedge(x, y, 38, 0, 125) + seg((x, y), polar(x, y, 236, 0), 4) + seg((x, y), polar(x, y, 205, 125), 4) + '<circle cx="%g" cy="%g" r="4.5" fill="%s"/>' % (x, y, INK)
    return svg(520, 226, b)


def an_three():
    """A right angle, 145 and a round a point; an isosceles triangle with 40 at the top and b; a quadrilateral with 85, 110, 95 and c."""
    x, y = 100, 104
    b = wedge(x, y, 24, 0, 90) + wedge(x, y, 30, 90, 235, "#D6E6FA") + wedge(x, y, 26, 235, 360, "#FBD5E5")
    b += "".join(seg((x, y), polar(x, y, 88, t)) for t in (0, 90, 235)) + text(*polar(x - 6, y + 6, 54, 162), "145\u00b0", 18) + text(*polar(x, y + 6, 46, 297), "a", 21, italic=True)
    t, l, r = (320, 16), None, None
    l, r = polar(*t, 170, 250), polar(*t, 170, 290)
    b += wedge(*t, 40, 250, 290) + wedge(*l, 28, 0, 70, "#FBD5E5") + seg(t, l) + seg(t, r) + seg(l, r) + tick(t, l) + tick(t, r) + text(t[0], t[1] + 62, "40\u00b0", 17) + text(*polar(l[0] + 2, l[1] + 4, 42, 32), "b", 21, italic=True)
    # a quadrilateral with the angles 85 (bottom left), 110, 95 and 70 (true angles)
    p0, p1 = (480.0, 176.0), (600.0, 176.0)
    d1, d2 = math.radians(85), math.radians(180 - 110)
    p3 = (p0[0] + 156 * math.cos(d1), p0[1] - 156 * math.sin(d1))
    h3 = 85 - (180 - 70)                       # direction of the top side: the angle at p3 is 70
    ux, uy, vx, vy = math.cos(math.radians(h3)), -math.sin(math.radians(h3)), math.cos(d2), -math.sin(d2)
    den = ux * (-vy) - uy * (-vx)
    k = ((p1[0] - p3[0]) * (-vy) - (p1[1] - p3[1]) * (-vx)) / den
    p2 = (p3[0] + k * ux, p3[1] + k * uy)
    b += wedge(*p0, 24, 0, 85) + wedge(*p1, 22, 70, 180) + wedge(*p2, 22, 180 + h3, 250) + wedge(*p3, 26, 265, 360 + h3, "#FBD5E5")
    b += seg(p0, p1) + seg(p1, p2) + seg(p2, p3) + seg(p3, p0) + text(p0[0] + 42, p0[1] - 14, "85\u00b0", 17) + text(p1[0] - 28, p1[1] - 26, "110\u00b0", 17) + text(p2[0] - 38, p2[1] + 16, "95\u00b0", 17) + text(p3[0] + 34, p3[1] + 42, "c", 21, italic=True)
    return svg(690, 192, b)


def an_two():
    """Parallel lines with 68, d and e; a triangle ABC with AB = AC and the angle 125 outside at C."""
    u, v, t = (196, 50), None, 68
    v = (u[0] - 110 / math.tan(math.radians(t)), 160)
    b = wedge(*u, 26, 180, 180 + t) + wedge(*v, 26, 0, t, "#FBD5E5") + wedge(*v, 20, t, 180, "#D6E6FA")
    b += seg((20, 50), (300, 50)) + seg((20, 160), (300, 160)) + seg(polar(*u, 44, t), polar(*v, 40, 180 + t))
    b += "".join('<path d="M262 %gl10 7l-10 7" stroke-width="2.4"/>' % (q - 7) for q in (50, 160))
    b += text(u[0] - 46, u[1] + 30, "68\u00b0", 18) + text(v[0] + 42, v[1] - 14, "d", 21, italic=True) + text(v[0] - 24, v[1] - 26, "e", 21, italic=True)
    B, C = (400.0, 160.0), (540.0, 160.0)
    A = (470.0, 160 - 70 * math.tan(math.radians(55)))
    b += wedge(*C, 30, 0, 125) + seg(B, (656, 160)) + seg(B, A) + seg(C, A) + tick(A, B) + tick(A, C)
    b += text(470, A[1] - 10, "A", 20, weight=700) + text(390, 182, "B", 20, weight=700) + text(540, 184, "C", 20, weight=700) + text(650, 184, "D", 20, weight=700) + text(588, 140, "125\u00b0", 18)
    return svg(680, 204, b)


def an_clock():
    """A clock at three o'clock."""
    c, b = 110, '<circle cx="110" cy="110" r="100" fill="#FFF9E8" stroke-width="5"/>'
    for i in range(12):
        t = 90 - 30 * i
        b += seg(polar(c, c, 94, t), polar(c, c, 84, t), 3)
        x, y = polar(c, c, 69, t)
        b += text(x, y + 7, str(i or 12), 20, weight=700)
    return svg(220, 220, b + seg((c, c), (c, c - 54), 5) + seg((c, c), (c + 48, c), 8) + '<circle cx="110" cy="110" r="7" fill="%s"/>' % INK)


def robot(x, y, t):
    """The drawing robot, seen from above, looking in the direction t (degrees, anticlockwise from the right)."""
    return ('<g transform="translate(%.1f %.1f) rotate(%g)">' % (x, y, -t) + rect(-26, -24, 15, 9, "#5B6B76", 4) + rect(-26, 15, 15, 9, "#5B6B76", 4) + rect(4, -24, 15, 9, "#5B6B76", 4) + rect(4, 15, 15, 9, "#5B6B76", 4)
            + rect(-28, -18, 50, 36, "#C9B1F0", 11) + '<circle cx="12" cy="-8" r="5" fill="#fff"/><circle cx="12" cy="8" r="5" fill="#fff"/><path d="M26 -7l12 7l-12 7z" fill="#FFC857"/></g>')


def rp_robot():
    """F5, then R40, then forward again."""
    p = (330, 42)
    q = polar(*p, 190, -40)
    b = seg((60, 42), p, 4) + seg(p, (520, 42), 2, 'stroke-dasharray="3 9"') + seg(p, q, 4) + wedge(*p, 74, -40, 0, "#FFE2A8") + '<circle cx="60" cy="42" r="6" fill="%s"/>' % INK
    b += robot(165, 42, 0) + robot(*polar(*p, 142, -40), -40)
    return svg(620, 172, b + text(60, 22, "start", 17) + text(240, 28, "F5: 5 cm", 19, weight=700) + text(414, 72, "R40", 19, "start", 700) + text(530, 30, "straight ahead", 16))


def ladder_at(x, y, l, t, w=11):
    """A ladder of length l from the foot (x, y), at t degrees."""
    a, n = math.radians(t), int(l // 20)
    dx, dy, ox, oy = math.cos(a), -math.sin(a), math.sin(a) * w / 2, math.cos(a) * w / 2
    s = "".join('<path d="M%.1f %.1fL%.1f %.1f" stroke-width="2"/>' % (x + dx * l * (i + .6) / n - ox, y + dy * l * (i + .6) / n - oy, x + dx * l * (i + .6) / n + ox, y + dy * l * (i + .6) / n + oy) for i in range(n))
    return s + "".join('<path d="M%.1f %.1fL%.1f %.1f" stroke-width="3.4"/>' % (x + k * ox, y + k * oy, x + dx * l + k * ox, y + dy * l + k * oy) for k in (-1, 1))


def ld_wall():
    """The school wall with a hook at 3.6 m and a gutter at 4.5 m; a ladder at 75 degrees. 44 px is 1 m."""
    m, g, X, b = 46, 250, 330, ""
    b += rect(X, g - 4.5 * m, 150, 4.5 * m, "#FFF3C9") + '<path d="M%g %gL%g %gH500V%gz" fill="#D9A58B"/>' % (X - 26, g - 4.5 * m, X + 30, g - 4.5 * m - 30, g - 4.5 * m)
    b += '<path d="M%g %ga9 9 0 0 0 18 0z" fill="#AEB9C0"/>' % (X - 20, g - 4.5 * m)
    b += "".join(rect(X + 46, g - y * m, 50, 44, "#D6E6FA") for y in (1.9, 3.9))
    b += '<path d="M%g %gh-10q-6 0 -6 7q0 7 7 7" stroke-width="4"/>' % (X, g - 3.6 * m)
    b += '<path d="M20 %gH500" stroke-width="3.4"/>' % g
    L = 3.3
    fx = X - 8 - L * m * math.cos(math.radians(75))
    b += wedge(fx, g, 40, 0, 75) + ladder_at(fx, g, L * m, 75) + text(fx - 8, g - 20, "75\u00b0", 19, "end", 700)
    for (x, h, s) in ((190, 3.6, "hook 3.6 m"), (70, 4.5, "gutter 4.5 m")):
        y = g - h * m
        b += '<path d="M%g %gV%gM%g %gl5 -9l5 9M%g %gl5 9l5 -9" stroke-width="2"/>' % (x, g, y, x - 5, y + 9, x - 5, g - 9) + '<path d="M%g %gH%g" stroke-width="1.4" stroke-dasharray="4 6"/>' % (x, y, X - 22) + text(x + 10, y + 26, s, 18, "start")
    return svg(520, 268, b + text(480, g - 8, "", 10))


def ld_three():
    """Anna: 28 at the top. Ben: 104 outside at the foot. Cleo: 6 at the top (true angles)."""
    b, g, L = "", 176, 150
    for (X, t, n, s) in ((170, 62, "Anna", "28\u00b0"), (390, 76, "Ben", "104\u00b0"), (600, 84, "Cleo", "6\u00b0")):
        fx = X - L * math.cos(math.radians(t))
        top = (X, g - L * math.sin(math.radians(t)))
        b += rect(X, 14, 26, g - 14, "#EFE3D3") + '<path d="M%g %gH%g" stroke-width="3.2"/>' % (X - 140, g, X + 26)
        b += (wedge(fx, g, 30, t, 180) if n == "Ben" else wedge(*top, 52 if n == "Anna" else 74, 180 + t, 270)) + seg((fx, g), top, 5)
        b += text(fx - 34, g - 30, s, 18, "end", 700) if n == "Ben" else (text(X - 34, top[1] + 84, s, 18, "end", 700) + '<path d="M%g %gL%g %g" stroke-width="1.4"/>' % (X - 32, top[1] + 74, X - (13 if n == "Anna" else 4), top[1] + (44 if n == "Anna" else 62)) if n == "Cleo" else text(X - 21, top[1] + 96, s, 18, "middle", 700))
        b += text(X - 50, g + 26, n, 19, weight=700)
    return svg(650, 210, b)


def en_stores():
    """A stretched catapult, a fast ball, a book on a high shelf and a battery."""
    b = "".join(rect(6 + i * 158, 6, 150, 120, "#FBFBF7", 10) + text(24 + i * 158, 30, n, 19, weight=700) for i, n in enumerate("ABCD"))
    b += '<path d="M70 112V78M70 78L46 46M70 78L94 46" stroke-width="7"/><path d="M46 46L34 86L94 46" stroke="#C0392B" stroke-width="4"/><circle cx="33" cy="88" r="9" fill="#B9B2AA"/>'
    b += '<circle cx="262" cy="74" r="21" fill="#FFD36B"/><path d="M182 58h40M174 74h46M182 90h40" stroke-width="3"/>'
    b += '<path d="M344 60h98M352 60v14M434 60v14" stroke-width="5"/>' + rect(376, 24, 16, 34, "#8FC7EE", 2) + rect(394, 30, 14, 28, "#F5A3A3", 2) + '<path d="M332 118h130" stroke-width="3.4"/><path d="M420 112V72M414 80l6 -9l6 9M414 104l6 9l6 -9" stroke-width="2"/>'
    b += rect(516, 52, 88, 40, "#BFE3C6", 6) + rect(604, 64, 9, 16, "#8D9AA2", 2) + text(536, 80, "\u2212", 24, weight=700) + text(586, 80, "+", 24, weight=700)
    return svg(638, 132, b)


def en_flow():
    """An electric motor: 200 J in, 150 J useful movement, the rest wasted (the width of each arrow shows the energy)."""
    b = '<path d="M10 20H190V140H10l20 -60z" fill="#FFE2A8"/><path d="M190 20H410v-12L456 65L410 122v-12H190z" fill="#BFE3C6"/>'
    b += '<path d="M190 110H236Q262 110 262 136V168h12L247 196L220 168h12V152Q232 140 220 140H190z" fill="#F7B7A3"/>'
    return svg(620, 204, b + text(108, 76, "200 J", 24, weight=700) + text(108, 100, "energy in", 17) + text(304, 62, "150 J", 24, weight=700) + text(304, 86, "useful: movement", 17) + text(290, 176, "wasted: ? J", 19, "start", 700))


def en_cool():
    """Cooling curves of two cups of tea: P 80, 62, 50, 41 and Q 80, 71, 64, 58 at 0, 10, 20 and 30 minutes. Room 20."""
    X, Y, b = (lambda t: 76 + t * 12.4), (lambda v: 204 - (v - 20) * 2.8), ""
    for v in range(20, 81, 10):
        b += '<path d="M76 %gH460" stroke="#D5DCE0" stroke-width="1.4"/>' % Y(v) + text(66, Y(v) + 6, str(v), 16, "end")
    for t in range(0, 31, 5):
        b += '<path d="M%g 204V34" stroke="#D5DCE0" stroke-width="1.4"/>' % X(t) + (text(X(t), 226, str(t), 16) if t % 10 == 0 else "")
    b += '<path d="M76 28V204H462" stroke-width="2.8"/>' + text(268, 248, "time (minutes)", 17) + text(76, 18, "temperature (\u00b0C)", 17, "middle")
    for vs, c, n in (((80, 62, 50, 41), "#C0392B", "P"), ((80, 71, 64, 58), "#1F5FA8", "Q")):
        p = [(X(i * 10), Y(v)) for i, v in enumerate(vs)]
        d = "M%.1f %.1f" % p[0]
        for i in range(3):                         # a smooth curve through the four points
            a, q = p[max(0, i - 1)], p[min(3, i + 2)]
            d += "C%.1f %.1f %.1f %.1f %.1f %.1f" % (p[i][0] + (p[i + 1][0] - a[0]) / 6, p[i][1] + (p[i + 1][1] - a[1]) / 6, p[i + 1][0] - (q[0] - p[i][0]) / 6, p[i + 1][1] - (q[1] - p[i][1]) / 6, *p[i + 1])
        b += '<path d="%s" stroke="%s" stroke-width="3.4"/>' % (d, c) + "".join('<circle cx="%.1f" cy="%.1f" r="4.6" fill="%s" stroke="none"/>' % (x, y, c) for x, y in p) + text(p[3][0] + 18, p[3][1] + 7, n, 22, weight=700)
    return svg(500, 258, b)


def en_box():
    """Two cool boxes with the same food: ice at the bottom (box 1, Ben) and ice at the top (box 2, Mia)."""
    b = ""
    for k, n in enumerate(("Box 1 (Ben)", "Box 2 (Mia)")):
        x = 14 + k * 310
        b += rect(x, 24, 280, 156, "#D6E6FA", 12) + rect(x + 18, 40, 244, 124, "#fff", 4) + '<path d="M%g 24h296" stroke-width="7"/>' % (x - 8)
        iy, fy = (136, 46) if k == 0 else (42, 76)
        b += "".join(rect(x + 26 + i * 58, iy, 54, 26, "#BFE6F7", 5) + text(x + 53 + i * 58, iy + 19, "ice", 15) for i in range(4))
        for i, (c, h) in enumerate((("#F5C26B", 36), ("#F7B7A3", 36), ("#BFE3C6", 36), ("#F5C26B", 36))):
            for j in (0, 1):
                b += rect(x + 30 + i * 58, fy + j * 43, 46, h, c if j == 0 else ("#BFE3C6", "#F5C26B", "#F7B7A3", "#BFE3C6")[i], 7)
        b += text(x + 140, 204, n, 19, weight=700)
    return svg(618, 214, b)


def en_jumper():
    """An ice cube in a small bag, the same bag in layers of wool, and a stopwatch."""
    cube = lambda x, y: '<path d="M%g %gh50q8 0 8 8v46q0 8 -8 8h-50q-8 0 -8 -8v-46q0 -8 8 -8z" fill="#fff"/><path d="M%g %gh66" stroke-width="4"/>' % (x - 25, y - 34, x - 33, y - 38) + rect(x - 18, y - 16, 36, 36, "#BFE6F7", 5) + '<path d="M%g %gl10 -8" stroke-width="2"/>' % (x - 10, y)
    b = cube(84, 84) + text(84, 158, "20 g ice cube", 17) + text(84, 180, "in a closed bag", 17)
    for i in range(4, 0, -1):
        b += rect(300 - 42 - i * 13, 82 - 40 - i * 9, 84 + i * 26, 76 + i * 18, "#F2B8C6" if i % 2 else "#F9DDE3", 16 + i * 4)
    b += cube(300, 84) + text(300, 180, "0 to 5 layers of wool", 17) + '<path d="M146 82h40M176 73l11 9l-11 9" stroke-width="3.4"/>'
    b += '<circle cx="506" cy="88" r="46" fill="#FFF9E8" stroke-width="4"/><path d="M506 42V28M494 26h24M540 54l9 -9M506 88V58M506 88l20 12" stroke-width="4"/>' + text(506, 158, "time until all", 17) + text(506, 180, "the ice is gone", 17)
    return svg(600, 192, b)


def pw_cube():
    """A 4 x 4 x 4 cube of small cubes, seen from a corner."""
    u, cx, cy, b = 27, 130, 118, ""
    c, s = u * math.cos(math.radians(30)), u * 0.5
    P = lambda x, y, z: (cx + (x - y) * c, cy + (x + y) * s - z * u)
    for i in range(4):
        for j in range(4):
            for f, col in (((lambda p, q: P(p, q, 4)), "#FFE2A8"), ((lambda p, q: P(p, 4, q)), "#F7B7A3"), ((lambda p, q: P(4, p, q)), "#A9CDEB")):
                v = (f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1))
                b += '<path d="M%s z" fill="%s" stroke-width="2"/>' % (" L".join("%.1f %.1f" % k for k in v), col)
    return svg(260, 236, b)


def pw_square():
    """A square with area 40 square centimetres and an unknown side."""
    return svg(210, 196, rect(20, 14, 136, 136, "#DDF2EF") + text(88, 92, "40 cm\u00b2", 24, weight=700) + '<path d="M20 166H156M28 160l-8 6l8 6M148 160l8 6l-8 6" stroke-width="2"/>' + text(88, 190, "? cm", 20))


def pw_objects():
    """A virus, a bee, a tower, a mountain and the Moon (not to scale)."""
    b = ""
    for a in range(0, 360, 30):
        x, y = polar(60, 62, 30, a)
        X, Y = polar(60, 62, 42, a)
        b += '<path d="M%.1f %.1fL%.1f %.1f"/><circle cx="%.1f" cy="%.1f" r="3.600" fill="#E5566B"/>' % (x, y, X, Y, X, Y)
    b += '<circle cx="60" cy="62" r="30" fill="#F7B7A3"/><circle cx="52" cy="54" r="5" fill="#fff"/><circle cx="70" cy="68" r="6" fill="#fff"/>'
    b += '<ellipse cx="176" cy="42" rx="13" ry="21" fill="#E3F4FD" transform="rotate(-24 176 42)"/><ellipse cx="200" cy="42" rx="13" ry="21" fill="#E3F4FD" transform="rotate(24 200 42)"/><ellipse cx="188" cy="72" rx="36" ry="21" fill="#FFD24D"/><path d="M176 53v38M190 51v42M204 54v36" stroke-width="7" stroke="#4A3B2A"/><circle cx="160" cy="66" r="3.400" fill="#1F2A2E"/><path d="M158 54l-9 -12M166 52l-4 -14M224 72h9"/>'
    b += '<path d="M318 8L304 60L288 112M318 8L332 60L348 112M304 60H332M297 84H339M300 112q18 -24 36 0" stroke-width="4"/><path d="M304 60L339 84M332 60L297 84" stroke-width="2"/>'
    b += '<path d="M396 112L446 20L470 62L482 46L518 112z" fill="#B9C6CE"/><path d="M430 50L446 20L461 47L452 42L445 52L438 43z" fill="#fff"/>'
    b += '<circle cx="592" cy="62" r="46" fill="#F1EBD8"/><circle cx="576" cy="46" r="9" fill="#D9CFB3"/><circle cx="606" cy="72" r="12" fill="#D9CFB3"/><circle cx="580" cy="82" r="6" fill="#D9CFB3"/><circle cx="612" cy="40" r="5" fill="#D9CFB3"/>'
    for x, n in ((60, "virus"), (188, "bee"), (318, "Eiffel Tower"), (456, "Mount Everest"), (592, "the Moon")):
        b += text(x, 136, n, 18)
    return svg(650, 146, b)


def pw_line():
    """The powers of ten from 10^-8 to 10^12 in metres, with equal steps; a label at every second mark."""
    sup = str.maketrans("0123456789-", "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b")
    b = '<path d="M14 74H786M780 66l8 8l-8 8" stroke-width="3"/>'
    for i, k in enumerate(range(-8, 13)):
        x = 30 + i * 36.5
        b += '<path d="M%g %gV%g" stroke-width="%g"/>' % (x, 62 if k % 2 == 0 else 67, 86 if k % 2 == 0 else 81, 3 if k % 2 == 0 else 2)
        if k % 2 == 0:
            b += text(x, 110, "10" + str(k).translate(sup), 19)
    # as wide as the page on the printed paper: students draw arrows on this line
    return svg(800, 142, '<style>@media print{svg[viewBox="0 0 800 142"]{width:16.4cm!important}}</style>' + b + text(400, 136, "size in metres", 17))


def pw_pin():
    """Four places in a code, with 10 choices for each place."""
    b = ""
    for i in range(4):
        x = 14 + i * 126
        b += rect(x, 10, 92, 58, "#DDF2EF", 10) + text(x + 46, 50, "?", 30, weight=700) + text(x + 46, 92, "0 to 9", 16) + text(x + 46, 114, "10 choices", 16)
        if i < 3:
            b += text(x + 109, 48, "\u00d7", 28, weight=700)
    return svg(500, 124, b)


def bd_organs():
    """The front of a body with four organs: A the lungs, B the heart, C the stomach, D the small intestine."""
    b = '<path d="M262 104c-8 16 -24 20 -52 24c-30 4 -44 22 -46 52l-8 168M358 104c8 16 24 20 52 24c30 4 44 22 46 52l8 168M262 104c2 -10 2 -18 0 -26M358 104c-2 -10 -2 -18 0 -26M206 200c4 60 8 92 4 150M414 200c-4 60 -8 92 -4 150" fill="none" stroke-width="3"/>'
    b += '<path d="M310 6c36 0 52 24 52 46s-20 50 -52 50s-52 -28 -52 -50s16 -46 52 -46z" fill="#FFF6E3" stroke-width="3"/>'
    b += '<path d="M310 104V150M310 150L288 164M310 150L332 164" stroke-width="7"/><path d="M310 104V150M310 150L288 164M310 150L332 164" stroke="#CFE6F7" stroke-width="3.4"/>'
    b += '<path d="M296 148c-26 -14 -56 16 -60 56c-2 24 2 36 16 34c16 -2 26 -14 44 -14zM324 148c26 -14 56 16 60 56c2 24 -2 36 -16 34c-16 -2 -26 -14 -44 -14z" fill="#F7C6CF"/>'
    b += '<path d="M316 224c-18 -12 -26 -26 -20 -38c6 -10 18 -8 22 0c6 -8 20 -8 24 2c4 14 -8 26 -26 36z" fill="#E0566B"/>'
    b += '<path d="M316 246c0 -8 10 -8 12 0c2 10 14 2 26 4c20 4 16 36 -6 42c-20 6 -40 -2 -46 8c-4 -16 12 -26 14 -56z" fill="#F5C26B"/>'
    b += '<path d="M282 306c20 -8 48 -8 62 2c10 10 -8 16 -24 12c-20 -4 -40 2 -38 12c4 10 24 4 38 4c16 0 30 2 26 12c-6 10 -44 8 -62 4" stroke-width="13"/><path d="M282 306c20 -8 48 -8 62 2c10 10 -8 16 -24 12c-20 -4 -40 2 -38 12c4 10 24 4 38 4c16 0 30 2 26 12c-6 10 -44 8 -62 4" stroke="#F3B9A0" stroke-width="8.4"/>'
    b += label(252, 190, 110, 150, "A") + label(326, 200, 512, 150, "B") + label(346, 268, 512, 250, "C") + label(290, 334, 110, 320, "D")
    return svg(620, 364, b)


def bd_jar():
    """A model of the chest: a bottle with no base, two balloons on a tube and a rubber sheet. Left: at rest. Right: the sheet is pulled down."""
    b = ""
    for k in (0, 1):
        x = 150 + k * 300
        b += '<path d="M%g 212V110C%g 78 %g 74 %g 60V30H%gV60C%g 74 %g 78 %g 110V212" fill="#F1F8FC"/>' % (x - 84, x - 84, x - 24, x - 24, x + 24, x + 24, x + 84, x + 84)
        b += '<path d="M%g 10V92M%g 92L%g 112M%g 92L%g 112" stroke-width="11"/><path d="M%g 10V92M%g 92L%g 112M%g 92L%g 112" stroke="#fff" stroke-width="6"/>' % (x, x, x - 32, x, x + 32, x, x, x - 32, x, x + 32)
        b += rect(x - 26, 26, 52, 20, "#C98A4B", 4) + '<path d="M%g 10V58" stroke-width="11"/><path d="M%g 8V60" stroke="#fff" stroke-width="6"/>' % (x, x)
        rx, ry = ((16, 24) if k == 0 else (30, 42))
        for s in (-1, 1):
            b += '<ellipse cx="%g" cy="%g" rx="%g" ry="%g" fill="#F7C6CF"/>' % (x + s * 36, 112 + ry, rx, ry)
        b += ('<path d="M%g 212H%g" stroke="#C0392B" stroke-width="7"/>' % (x - 86, x + 86)) if k == 0 else ('<path d="M%g 212Q%g 272 %g 212" stroke="#C0392B" stroke-width="7"/><path d="M%g 246V282M%g 272l9 11l9 -11" stroke-width="3.4"/>' % (x - 86, x, x + 86, x, x - 9))
        b += '<path d="M%g 204v16M%g 204v16" stroke-width="6"/>' % (x - 84, x + 84)
    b += text(32, 168, "balloon", 17) + '<path d="M58 156L98 142" stroke-width="1.8"/>' + text(300, 236, "rubber sheet", 17) + '<path d="M252 226L238 216M348 226L362 220" stroke-width="1.8"/>'
    b += text(150, 264, "1", 22, weight=700) + text(494, 282, "2", 22, weight=700)
    return svg(600, 294, b)


def bd_flow():
    """Blood flow in litres each minute, at rest and in hard exercise: muscles 1.2 and 12, gut 1.4 and 0.6, brain 0.7 and 0.7."""
    X, b = (lambda v: 148 + v * 32), ""
    for v in range(0, 13, 2):
        b += '<path d="M%g 14V158" stroke="#D5DCE0" stroke-width="1.4"/>' % X(v) + text(X(v), 178, str(v), 16)
    for i, (n, a, c) in enumerate((("muscles", 1.2, 12), ("gut", 1.4, 0.6), ("brain", 0.7, 0.7))):
        y = 16 + i * 47
        b += text(136, y + 25, n, 19, "end", 700) + rect(X(0), y, a * 32, 17, "#8FC7EE") + rect(X(0), y + 19, c * 32, 17, "#E0566B")
        b += text(X(a) + 8, y + 15, "%g" % a, 16, "start", 700) + text(X(c) + 8, y + 34, "%g" % c, 16, "start", 700)
    b += '<path d="M148 8V158H552" stroke-width="2.8"/>' + text(340, 200, "blood flow (litres each minute)", 17)
    b += rect(388, 76, 18, 18, "#8FC7EE") + text(414, 91, "at rest", 17, "start") + rect(388, 106, 18, 18, "#E0566B") + text(414, 121, "in hard exercise", 17, "start")
    return svg(580, 208, b)


def bl_bags():
    """One bag of donated blood goes into a machine. Three bags come out: red cells, platelets and plasma."""
    bag = lambda x, y, c, k=1: '<path d="M%g %gh%gq10 0 10 10v%gq0 14 -14 14h%gq-14 0 -14 -14v%gq0 -10 10 -10z" fill="%s"/>' % (x - 34 * k, y, 68 * k, 74 * k, -68 * k - 0, -74 * k, c) + '<path d="M%g %gv-14M%g %gv14" stroke-width="5"/>' % (x, y, x + 4, y + 98 * k)
    b = bag(70, 50, "#C0314A") + text(70, 192, "one donation", 18, weight=700)
    b += '<path d="M128 100h44M162 91l11 9l-11 9" stroke-width="3.4"/>' + '<circle cx="232" cy="100" r="50" fill="#EEF3F6" stroke-width="3"/><circle cx="232" cy="100" r="12" fill="#8D9AA2"/><path d="M200 76a40 40 0 0 1 52 -12M264 124a40 40 0 0 1 -52 12M244 54l9 10l-13 5M220 146l-9 -10l13 -5"/>' + text(232, 178, "it spins", 17) + text(232, 198, "very fast", 17)
    b += '<path d="M292 100h40M322 91l11 9l-11 9" stroke-width="3.4"/>'
    for i, (c, n) in enumerate((("#9E1B32", "red cells"), ("#F7E3A1", "platelets"), ("#F5C26B", "plasma"))):
        b += bag(392 + i * 104, 62, c, .82) + text(392 + i * 104, 192, n, 18, weight=700)
    return svg(660, 210, b)


FIGS = {
    "bd-organs": bd_organs, "bd-jar": bd_jar, "bd-flow": bd_flow, "bl-bags": bl_bags,
    "pw-cube": pw_cube, "pw-square": pw_square, "pw-objects": pw_objects, "pw-line": pw_line, "pw-pin": pw_pin,
    "en-stores": en_stores, "en-flow": en_flow, "en-cool": en_cool, "en-box": en_box, "en-jumper": en_jumper,
    "an-kinds": an_kinds, "an-protractor": an_protractor, "an-three": an_three, "an-two": an_two, "an-clock": an_clock, "rp-robot": rp_robot, "ld-wall": ld_wall, "ld-three": ld_three,
    "cl-bottles": cl_bottles, "cl-roof": cl_roof, "cl-ice": cl_ice, "cl-energy": cl_energy, "cl-record": cl_record, "cl-choices": cl_choices,
    "pb-spins": lambda: pb_tree(("red", "blue"), ("red", "blue"), ("0.6", "A"), ("0.6", "0.4", "0.6", "B"), 540), "pb-keep": lambda: pb_tree(("green", "yellow"), ("green", "yellow"), ("5/8", "3/8"), ("", "", "", ""), 560), "pb-venn": pb_venn, "pb-dog": pb_dog, "pb-grove": pb_grove,
    "bc-tubes": bc_tubes, "bc-cups": bc_cups, "bc-arc": bc_arc, "bc-path": bc_path, "bc-meter": bc_meter, "bc-day": bc_day, "bc-race": bc_race, "bc-caffeine": bc_caffeine,
    "wv-sound": wv_sound, "wv-tray": wv_tray, "wv-whale": wv_whale, "wv-graph": wv_graph, "wv-shallow": wv_shallow, "wv-concert": wv_concert,
    "ml-soda": ml_soda, "ml-fire": ml_fire, "ml-fizz": ml_fizz, "ml-cabin": ml_cabin, "ml-bread": ml_bread,
    "tr-halves": tr_halves, "tr-strips": tr_strips, "tr-moons": tr_moons, "tr-ramp": tr_ramp, "tr-turn": tr_turn, "tr-clinometer": tr_clinometer, "tr-building": tr_building,
    "qd-corner": qd_corner, "qd-words": qd_words, "qd-fountain": qd_fountain, "qd-arch": qd_arch,
    "acid-hazards": hazard_signs, "acid-indicators": indicator_bars, "acid-salt-steps": salt_steps, "acid-tablets": tablet_test, "acid-eggshell": eggshell_cups, "acid-lake": lime_lake,
    "prob-spinner": prob_spinner, "prob-cup": prob_cup, "prob-two-bags": prob_two_bags, "prob-sock-drawer": prob_sock_drawer, "prob-dice-game": prob_dice_game, "prob-film-night": prob_film_night,
    "es-moon-orbit": moon_orbit, "es-june-tilt": june_tilt, "es-two-rocks": two_rocks, "es-rock-shaker": rock_shaker, "es-asteroid-nudge": asteroid_nudge,
    "soup-wraps": soup_wraps,
    "wave-parts": wave_parts, "ship-echo": ship_echo, "model-turbine": model_turbine, "ripple-tank": ripple_tank, "wind-farm": wind_farm,
    "cat-tree-long-hair": lambda: cat_tree((0, 0), (("f", 0), ("m", 0), ("m", 1)), "long hair", (5, ("f", 0), (("f", 1), ("m", 0)))),
    "cat-tree-white-fur": lambda: cat_tree((1, 1), (("f", 1), ("m", 0), ("f", 1), ("m", 1)), "all white"),
    "cat-tree-tail-tip": lambda: cat_tree((1, 0), (("f", 1), ("m", 0), ("f", 0), ("m", 1)), "white tip"),
    "gen-cell-to-gene": cell_to_gene, "gen-family-tree": family_tree, "gen-clones": clones,
    "circle-parts": circle_parts, "cylinder-tin": cylinder_tin, "garden-semicircle": garden_semicircle,
    "tennis-tube": tennis_tube, "paper-tubes": paper_tubes, "scaling-boxes": scaling_boxes,
    "eco-worn-field": worn_field,
    "eco-pond-web": pond_web, "eco-leaky": eco_leaky, "mix-squash": mix_squash,
    "class-garden": class_garden,
    "party-drink": party_drink,
    "short-cut-park": short_cut_park,
    "lines-graph": line_graph, "lines-hypotenuse": hypotenuse, "lines-pole": pole_cable,
    "chem-filter": filter_set, "chem-particles": particle_boxes, "chem-ph": ph_scale,
    "quadratics-graph": parabola, "quadratics-garden": lambda: garden_bed(4),
    "trig-sides": lambda: right_triangle(34, "p", "q", "r"), "trig-find-side": lambda: right_triangle(35, "12 cm", "x", None, "35°"),
    "trig-find-tan": lambda: right_triangle(52, None, "y", "9 cm", "52°", 210), "trig-find-angle": lambda: right_triangle(math.degrees(math.asin(5 / 13)), "13 cm", "5 cm"),
    "trig-sine-rule": lambda: triangle(48, 67, 190, "9.5 cm", "x", None, "ABC", "48°", "67°"),
    "trig-cosine-rule": lambda: triangle(60, math.degrees(math.acos((100 + 79 - 49) / (2 * 10 * 79 ** .5))), 215, "y", "7 cm", "10 cm", "DEF", "60°"),
    "trig-ship": ship, "trig-cliff": cliff, "trig-identity": identity_triangle,
    "cooling-cup": tea, "matchstick-grids": match_grids,
    "algebra-rectangle": lambda: rectangle(3), "algebra-rectangle-b": lambda: rectangle(5),
    "algebra-hexagons": hexagons, "algebra-pentagons": pentagons,
    "algebra-pyramid": lambda: pyramid(5, 8, 37), "algebra-pyramid-b": lambda: pyramid(6, 9, 43),
    "fish-tank": tank, "leaf-cell": leaf_cell, "animal-cell": animal_cell, "root-hair-cell": root_hair, "nerve-cell": nerve_cell,
    "light-mirror": mirror_rays, "light-glass": glass_ray, "forces-box": box_forces, "forces-journey": journey, "electric-circuit": circuit,
    "level-towers": towers, "level-towers-line": lambda: towers(4), "sport-bars": sport_bars, "travel-pie": travel_pie, "smoothie-scatter": smoothie_scatter,
    "paper-strips": paper_strips, "long-sandwich": long_sandwich,
    "percent-jacket": lambda: percent_bar(60, "€%g", (0, 10, 20, 50, 100), blanks=(10, 20, 50)),
    "percent-build": lambda: percent_bar(120, "%g g", (0, 10, 35, 100), 35, [(5, "12 g"), (15, "12 g"), (25, "12 g"), (32.5, "6 g")]),
    "balance-numbers": big_small, "balance-spare": spare_oxygen,
    "sp-day-night": sp_day_night, "sp-no-eclipse": sp_no_eclipse, "sp-lamp-line": sp_lamp_line,
    "ar-grid": ar_grid, "ar-tri-para": ar_tri_para, "ar-lshape": ar_lshape, "ar-two-fields": ar_two_fields,
    "goat-field": goat_field, "goat-corner": goat_corner, "goat-small-shed": goat_small_shed,
    "sl-points": lambda: on_lines(-4, 5, -3, 5, marks=[(3, 2, "A", 13, -7), (-2, 4, "B", -14, -6)]),
    "sl-lines": lambda: on_lines(-1, 7, -1, 7, [(0, 1, 7, 4.5, "#1F6FB2", "L", 6.3, 4.8), (0, 6, 3.5, -1, "#A3195B", "M", .9, 5.3)], u=30),
    "sl-tiles": sl_tiles, "sl-candles": sl_candles,
    "tl-pairs": tl_pairs, "tl-draw": tl_draw, "tl-axes": lambda: on_lines(-6, 6, -6, 6, u=24), "tl-triangle": tl_triangle,
    "at-atom": at_atom, "at-table": at_table, "at-target": at_target, "at-gap": at_gap, "at-party": at_party,
    "nt-thermo": nt_thermo, "sm-example": sm_example, "sm-blank": sm_blank, "sm-ten": sm_ten, "ll-hotel": ll_hotel, "bb-packs": bb_packs,
    "rk-layers": rk_layers, "rk-rocks": rk_rocks, "rk-ridge": rk_ridge, "rk-cliff": rk_cliff, "rk-islands": rk_islands, "rk-town": rk_town,
    "ratio-counters": ratio_counters, "ratio-photo": ratio_photo, "ratio-jugs": ratio_jugs, "fold-sheet": fold_sheet,
    **TF, "one-logo": one_logo,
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
