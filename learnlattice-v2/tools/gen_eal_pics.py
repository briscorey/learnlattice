#!/usr/bin/env python3
"""Draw the EAL visual dictionary: layouts/partials/eal/pics/<picture>.html (flat 64x64 SVGs, see data/eal/README.md).

Run from learnlattice-v2/:   python3 tools/gen_eal_pics.py
Rewrites every picture defined in P below (hand edits to those partials are overwritten, so edit here).
Pictures not defined here are left alone. Then run python3 tools/check_eal.py."""
import math
import os
import re
import sys

# Palette: mid-tone fills that read on white and on the dark theme. Outlines use currentColor.
WATER = "#5AAEE8"
TEAL = "#1D9E75"
ORANGE = "#F2994A"
RED = "#E5484D"
YELLOW = "#F5C842"
PURPLE = "#8B6CD9"
PINK = "#E86AA6"
GREEN = "#3DBB6B"
SAND = "#D2A86A"
IRON = "#7A8494"
SALT = "#EEF3F8"
CELL = "#F7B7C9"
LEAF = "#7CCB5A"
FLAME = "#FF8A3D"
SKY = "#9AD0F5"

SW = 2.5


def svg(inner):
    inner = re.sub(r"\d+\.\d{3,}", lambda m: ("%.1f" % float(m.group(0))).rstrip("0").rstrip("."), inner)
    return ('<svg class="eal-pic" viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg" '
            'aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" '
            'stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>\n")


def a(**kw):
    out = []
    for k, v in kw.items():
        if v is None:
            continue
        out.append('%s="%s"' % (k.rstrip("_").replace("_", "-"), v))
    return " ".join(out)


def rect(x, y, w, h, rx=0, fill="none", stroke="currentColor", sw=None, op=None, extra=""):
    return "<rect %s%s/>" % (a(x=x, y=y, width=w, height=h, rx=rx or None, fill=fill, stroke=stroke,
                                 stroke_width=sw, fill_opacity=op), extra)


def circ(cx, cy, r, fill="none", stroke="currentColor", sw=None, op=None):
    return "<circle %s/>" % a(cx=cx, cy=cy, r=r, fill=fill, stroke=stroke, stroke_width=sw, fill_opacity=op)


def ell(cx, cy, rx, ry, fill="none", stroke="currentColor", sw=None, op=None, tr=None):
    return "<ellipse %s/>" % a(cx=cx, cy=cy, rx=rx, ry=ry, fill=fill, stroke=stroke, stroke_width=sw,
                                fill_opacity=op, transform=tr)


def path(d, fill="none", stroke="currentColor", sw=None, op=None, dash=None, tr=None):
    return "<path %s/>" % a(d=d, fill=fill, stroke=stroke, stroke_width=sw, fill_opacity=op,
                             stroke_dasharray=dash, transform=tr)


def line(x1, y1, x2, y2, stroke="currentColor", sw=None, dash=None):
    return "<line %s/>" % a(x1=x1, y1=y1, x2=x2, y2=y2, stroke=stroke, stroke_width=sw, stroke_dasharray=dash)


def text(x, y, s, size=14, fill="currentColor", weight=700, anchor="middle", italic=False):
    return ('<text %s font-family="system-ui,-apple-system,Segoe UI,sans-serif">%s</text>'
            % (a(x=x, y=y, font_size=size, fill=fill, stroke="none", font_weight=weight, text_anchor=anchor,
                 font_style="italic" if italic else None), s))


def arrow(x1, y1, x2, y2, stroke="currentColor", sw=None, head=5):
    ang = math.atan2(y2 - y1, x2 - x1)
    hx1 = x2 - head * math.cos(ang - 0.5)
    hy1 = y2 - head * math.sin(ang - 0.5)
    hx2 = x2 - head * math.cos(ang + 0.5)
    hy2 = y2 - head * math.sin(ang + 0.5)
    return (line(x1, y1, x2, y2, stroke=stroke, sw=sw) +
            path("M%.1f %.1fL%s %sL%.1f %.1f" % (hx1, hy1, x2, y2, hx2, hy2), stroke=stroke, sw=sw))


def dot(cx, cy, r=3, fill=WATER, sw=1.5):
    return circ(cx, cy, r, fill=fill, sw=sw)


def beaker(level=None, liquid=WATER, op=0.45, x=14, w=36, top=12, bottom=54):
    """Beaker outline with optional liquid up to y=level."""
    out = ""
    if level is not None:
        out += path("M%d %dH%dV%dA4 4 0 0 1 %d %dH%dA4 4 0 0 1 %d %dZ" % (
            x + 3, level, x + w - 3, bottom - 4, x + w - 7, bottom, x + 7, x + 3, bottom - 4),
            fill=liquid, stroke="none", op=op)
    out += path("M%d %dH%d" % (x - 1, top, x + 4))
    out += path("M%d %dV%dA4 4 0 0 0 %d %dH%dA4 4 0 0 0 %d %dV%d" % (
        x + 3, top, bottom - 4, x + 7, bottom, x + w - 7, x + w - 3, bottom - 4, top))
    return out


def fire(cx, by, h=12):
    """Clean flame shape."""
    t = by - h
    return (path("M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" % (
        cx, t, cx + h * 0.15, t + h * 0.35, cx + h * 0.55, t + h * 0.5, cx, by,
        cx - h * 0.55, t + h * 0.5, cx - h * 0.15, t + h * 0.35, cx, t), fill=FLAME, sw=2) +
        path("M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ" % (
            cx, t + h * 0.45, cx + h * 0.08, t + h * 0.6, cx + h * 0.28, t + h * 0.72, cx, by - 1,
            cx - h * 0.28, t + h * 0.72, cx - h * 0.08, t + h * 0.6, cx, t + h * 0.45), fill=YELLOW, stroke="none"))


def funnel(cx=32, top=8, paper=True, residue=False, hl=None):
    out = ""
    # filter paper cone inside the funnel
    if residue:
        out += path("M%d %dL%d %dL%d %dZ" % (cx - 10, top + 9, cx, top + 20, cx + 10, top + 9), fill=SAND, stroke="none")
        for (x, y) in ((cx - 5, top + 12), (cx + 3, top + 11), (cx, top + 15), (cx + 6, top + 13), (cx - 2, top + 11)):
            out += circ(x, y, 1.3, fill="currentColor", stroke="none", op=0.5)
    if paper:
        out += path("M%d %dL%d %dL%d %d" % (cx - 13, top + 2, cx, top + 21, cx + 13, top + 2), stroke=hl or "currentColor",
                    sw=1.5 if not hl else 2.5, dash=None if hl else "2 2")
    out += path("M%d %dH%dL%d %dV%dH%dV%dZ" % (cx - 16, top, cx + 16, cx + 3, top + 22, top + 30, cx - 3, top + 22))
    return out


def flask(cx=32, top=36, bottom=58, level=None, liquid=WATER, op=0.45, hl=False):
    out = ""
    if level is not None:
        out += path("M%d %dL%d %dQ%d %d %d %dH%dQ%d %d %d %dL%d %dZ" % (
            cx - 7, level, cx - 12, bottom - 3, cx - 13, bottom, cx - 9, bottom, cx + 9, cx + 13, bottom, cx + 12,
            bottom - 3, cx + 7, level), fill=liquid, stroke="none", op=op)
    out += path("M%d %dV%dL%d %dQ%d %d %d %dH%dQ%d %d %d %dL%d %dV%d" % (
        cx - 4, top, top + 6, cx - 12, bottom - 3, cx - 13, bottom, cx - 9, bottom, cx + 9, cx + 13, bottom, cx + 12,
        bottom - 3, cx + 4, top + 6, top))
    return out


def basin(cx=32, y=34, w=36, d=12, fill=None, op=0.45):
    out = ""
    if fill:
        out += path("M%s %sQ%s %s %s %sZ" % (cx - w / 2 + 3, y + 3, cx, y + d * 2 - 2, cx + w / 2 - 3, y + 3), fill=fill,
                    stroke="none", op=op)
    out += path("M%s %sQ%s %s %s %s" % (cx - w / 2, y, cx, y + d * 2, cx + w / 2, y))
    out += line(cx - w / 2 - 2, y, cx + w / 2 + 2, y)
    return out


def tripod(cx=32, y=46, w=30, h=14):
    return line(cx - w / 2, y, cx + w / 2, y) + line(cx - w / 2 + 3, y, cx - w / 2 - 1, y + h) + line(cx + w / 2 - 3, y, cx + w / 2 + 1, y + h)


def wavy_up(x, y, h=12, amp=2.5, stroke="currentColor", sw=2, op=None):
    seg = h / 3
    d = "M%s %s" % (x, y)
    for i in range(3):
        d += "q%s %s 0 %s" % (amp if i % 2 == 0 else -amp, -seg / 2, -seg)
    return path(d, stroke=stroke, sw=sw)


def box_particles(kind, x=10, y=10, s=44, fill=WATER):
    out = rect(x, y, s, s, rx=6)
    if kind == "solid":
        r = 4.2
        for i in range(4):
            for j in range(4):
                out += dot(x + 9 + i * 8.7, y + 9 + j * 8.7, r, fill)
    elif kind == "liquid":
        pts = [(16, 50), (24.5, 50.5), (33, 49.5), (41.5, 50), (49, 49), (20, 42), (28.5, 42.5), (37.5, 41.5),
               (46, 42.5), (16.5, 34.5), (25, 34), (41, 34.5), (33, 33.5)]
        for (px, py) in pts:
            out += dot(x - 10 + px, y - 13 + py, 4.2, fill)
    elif kind == "gas":
        pts = [(19, 22, 8, -10), (42, 20, 6, -10), (30, 37, 10, 8), (46, 46, 10, 6), (18, 46, -8, 4)]
        for (px, py, dx, dy) in pts:
            L = math.hypot(dx, dy)
            out += line(x - 10 + px - dx / L * 6, y - 10 + py - dy / L * 6, x - 10 + px - dx / L * 11, y - 10 + py - dy / L * 11, sw=1.8)
            out += dot(x - 10 + px, y - 10 + py, 4.2, fill)
    return out


def cell_animal(cx=32, cy=32, fill=CELL, nucleus=PURPLE, extra=""):
    return (path("M%s %sc8-3 18 1 20 10s-1 17-10 20-19 2-23-6-4-17 3-21 10-3 10-3z" % (cx - 2, cy - 21),
                 fill=fill, op=0.85) + extra +
            circ(cx + 1, cy + 1, 7, fill=nucleus) + circ(cx + 3, cy - 1, 2, fill="currentColor", stroke="none", op=0.35))


def plant_cell(x=12, y=10, w=40, h=44, hl=None):
    out = rect(x, y, w, h, rx=4, fill=LEAF if hl != "wall" else GREEN, op=0.9 if hl == "wall" else 0.55,
               sw=4 if hl == "wall" else None)
    out += rect(x + 4, y + 4, w - 8, h - 8, rx=3, fill="#FFF7D6" if hl != "cyto" else YELLOW, op=0.9 if hl != "cyto" else 0.75,
                sw=1.5)
    vac_op = 0.9 if hl == "vac" else 0.5
    out += rect(x + 11, y + 9, w - 18, h - 18, rx=8, fill=WATER, op=vac_op, sw=2.5 if hl == "vac" else 1.5)
    out += circ(x + 9, y + h - 9, 4.5, fill=PURPLE, sw=1.5)
    for (px, py) in ((x + 8, y + 10), (x + w - 7, y + h - 12), (x + w - 7, y + 14)):
        out += ell(px, py, 3, 2, fill=GREEN, sw=1.2)
    return out


def microscope(hl=None):
    ep = ORANGE if hl == "eye" else SKY
    ob = ORANGE if hl == "obj" else SKY
    out = rect(12, 52, 38, 7, rx=3, fill=IRON, op=0.6)
    out += path("M40 52C48 42 48 24 38 14", sw=5)
    out += line(31, 21, 40, 17, sw=4)
    out += rect(14, 40, 30, 4, rx=1.5, fill=IRON, op=0.6)
    out += path("M18 12L26 9L33 29L25 32Z", fill=IRON, op=0.45)
    out += path("M16 4L24 1L26 9L18 12Z", fill=ep, sw=2.5 if hl == "eye" else 2)
    out += path("M25 32L33 29L34 35L28 37Z", fill=ob, sw=2.5 if hl == "obj" else 2)
    out += circ(44, 32, 3.5, fill=IRON, sw=1.8)
    if hl == "eye":
        out += path("M2 14q6-6 12 0q-6 6-12 0z", sw=1.8) + circ(8, 14, 1.8, fill="currentColor", stroke="none")
        out += arrow(56, 6, 30, 5, stroke=ORANGE, sw=2.5)
    if hl == "obj":
        out += arrow(6, 26, 22, 33, stroke=ORANGE, sw=2.5)
    return out


def card(x=6, y=14, w=52, h=36, fill="none"):
    return rect(x, y, w, h, rx=8, fill=fill, op=0.25 if fill != "none" else None)


def tile(x, y, w, h, label, fill, size=12):
    return rect(x, y, w, h, rx=4, fill=fill, op=0.9, sw=2) + text(x + w / 2, y + h / 2 + size * 0.36, label, size=size,
                                                                     fill="#1B1B1B")


def speech(x=6, y=8, w=46, h=34, tail="left"):
    tx = x + 10 if tail == "left" else x + w - 18
    return path("M%s %sH%sa6 6 0 0 1 6 6V%sa6 6 0 0 1-6 6H%sl-8 9V%sH%sa6 6 0 0 1-6-6V%sa6 6 0 0 1 6-6Z" % (
        x + 6, y, x + w - 6, y + h - 6, tx + 8, y + h, x + 6, y + 6), fill=SKY, op=0.45)


def thermometer(x=32, top=6, bottom=52, level=30, liquid=RED, ticks=True):
    out = ""
    out += path("M%s %sV%sa4 4 0 0 0-8 0V%s" % (x + 4, bottom - 7, top + 4, bottom - 7))
    out += circ(x, bottom - 1, 7, fill=liquid)
    out += rect(x - 1.6, level, 3.2, bottom - level - 4, rx=1.6, fill=liquid, stroke="none")
    if ticks:
        for i, ty in enumerate(range(top + 8, bottom - 8, 6)):
            out += line(x + 7, ty, x + (12 if i % 2 == 0 else 10), ty, sw=1.6)
    return out


def venn(fl=ORANGE, fr=WATER, mid=None, label=None):
    out = circ(24, 32, 15, fill=fl, op=0.55) + circ(40, 32, 15, fill=fr, op=0.55)
    if label:
        out += text(32, 37, label, size=14)
    return out


P = {}

# ---------------- separating mixtures ----------------
P["mixture"] = svg(beaker() +
                   "".join(dot(x, y, 2.8, SAND) for (x, y) in ((22, 49), (30, 47), (38, 50), (44, 46), (27, 42), (35, 43), (41, 40), (20, 43)))
                   + "".join(rect(x, y, 4.5, 4.5, rx=0.5, fill=SALT, sw=1.3) for (x, y) in ((24, 45), (33, 38), (40, 47), (19, 37), (29, 35)))
                   + "".join(line(x, y, x + 5, y - 2, stroke=IRON, sw=2.5) for (x, y) in ((22, 34), (36, 34), (42, 42), (30, 52), (25, 50))))
P["magnet"] = svg(path("M14 10V30a18 18 0 0 0 36 0V10H40V30a8 8 0 0 1-16 0V10Z", fill=RED) +
                  rect(14, 6, 10, 9, fill=SALT, sw=2.5) + rect(40, 6, 10, 9, fill=SALT, sw=2.5) +
                  "".join(line(x, y, x + dx, y + 3, stroke=IRON, sw=2.5) for (x, y, dx) in ((15, 56, 4), (24, 58, -3), (31, 55, 4), (40, 58, -4), (46, 55, 4))) +
                  path("M19 52q0-3 0-5M45 52q0-3 0-5", sw=1.6, dash="1 3"))
P["dissolve"] = svg(beaker(level=24) +
                    rect(26, 3, 6, 6, fill=SALT, sw=1.6) + rect(34, 6, 5, 5, fill=SALT, sw=1.6) +
                    arrow(32, 13, 32, 22, sw=2) +
                    "".join(circ(x, y, 1.4, fill="currentColor", stroke="none", op=0.6) for (x, y) in ((22, 30), (30, 34), (38, 29), (44, 36), (26, 41), (35, 44), (42, 48), (21, 49), (31, 50), (39, 39))))
P["soluble"] = svg(beaker(level=24) +
                   "".join(circ(x, y, 1.4, fill="currentColor", stroke="none", op=0.6) for (x, y) in ((22, 30), (30, 34), (38, 29), (44, 36), (26, 41), (35, 44), (42, 48), (21, 49), (31, 50), (39, 39))) +
                   circ(48, 14, 9, fill=GREEN) + path("M44 14l3 3 6-6", stroke="#fff", sw=2.5))
P["insoluble"] = svg(beaker(level=24) +
                     path("M17 50Q32 38 47 50V51H17Z", fill=SAND, stroke="none") +
                     "".join(circ(x, y, 1.6, fill="currentColor", stroke="none", op=0.45) for (x, y) in ((24, 47), (30, 45), (36, 46), (41, 48), (33, 49), (27, 50))) +
                     circ(48, 14, 9, fill=RED) + path("M44.5 10.5l7 7M51.5 10.5l-7 7", stroke="#fff", sw=2.5))
P["solute"] = svg(circ(15, 22, 12, fill=YELLOW, op=0.35, stroke=YELLOW, sw=2) +
                  rect(9, 20, 6, 6, fill=SALT, sw=1.6) + rect(16, 21, 6, 6, fill=SALT, sw=1.6) + rect(12, 14, 6, 6, fill=SALT, sw=1.6) +
                  arrow(26, 26, 34, 32, sw=2) + beaker(level=38, x=34, w=24, top=24, bottom=58))
P["solvent"] = svg(circ(15, 22, 12, fill=YELLOW, op=0.35, stroke=YELLOW, sw=2) +
                   path("M15 12C19 18 21 21 21 24a6 6 0 0 1-12 0c0-3 2-6 6-12Z", fill=WATER) +
                   arrow(26, 26, 34, 32, sw=2) + beaker(level=36, x=34, w=24, top=24, bottom=58))
P["filter-funnel"] = svg(funnel(top=6, residue=True) + path("M32 36v4", stroke=WATER, sw=2.5) +
                         circ(32, 44, 1.6, fill=WATER, stroke="none") + flask(top=38, bottom=60, level=52) +
                         "")
P["filter-paper"] = svg(circ(20, 24, 15, fill=SALT, sw=2) + line(5, 24, 35, 24, sw=1.4, dash="2 2") + line(20, 9, 20, 39, sw=1.4, dash="2 2") +
                        arrow(36, 34, 42, 38, sw=2) +
                        path("M40 40L52 60L64 40", fill=SALT, sw=2, tr="translate(-6 0)") + path("M34 40Q46 36 58 40", sw=2))
P["filtrate"] = svg(funnel(top=4) + path("M32 34v3", stroke=WATER, sw=2.5) +
                    flask(top=38, bottom=60, level=48, liquid=WATER, op=0.85) + arrow(56, 42, 46, 52, stroke=ORANGE, sw=2.5))
P["residue"] = svg(funnel(top=10, residue=True, hl=ORANGE) + flask(top=42, bottom=62, level=56) +
                   arrow(58, 6, 46, 17, stroke=ORANGE, sw=2.5))
P["evaporate"] = svg(basin(y=36, fill=WATER) + wavy_up(22, 32, 14, stroke=WATER, sw=2.2) + wavy_up(32, 30, 16, stroke=WATER, sw=2.2) +
                     wavy_up(42, 32, 14, stroke=WATER, sw=2.2) + path("M18 10l4-5 4 5M28 8l4-5 4 5M38 10l4-5 4 5", sw=2))
P["evaporating-basin"] = svg(basin(y=22, fill=WATER, w=40) + tripod(y=34, h=24, w=34) + fire(32, 56, 14))
P["crystallisation"] = svg(basin(y=30, w=44) +
                           "".join(rect(x, y, 6, 6, rx=0.6, fill=SALT, sw=1.6, extra="") for (x, y) in ((18, 33), (26, 36), (34, 36), (41, 33), (30, 30))) +
                           wavy_up(24, 22, 10, sw=1.8, op=0.6) + wavy_up(40, 22, 10, sw=1.8) +
                           path("M48 8l3 3-3 3-3-3z", fill=YELLOW, sw=1.5) + path("M14 12l2 2-2 2-2-2z", fill=YELLOW, sw=1.5))
P["distillation"] = svg(circ(16, 44, 10, fill=WATER, op=0.35) + path("M13 35V20M19 35V20M11 20H21") + path("M13 35A10 10 0 1 0 19 35") +
                        fire(16, 64, 8) + path("M26 27L46 38", stroke=SKY, sw=9) + line(19, 23, 50, 40, sw=2.5) +
                        circ(50, 45, 1.8, fill=WATER, stroke="none") + beaker(level=55, x=40, w=22, top=48, bottom=62))
P["chromatography"] = svg(beaker(level=48, x=12, w=40, top=10, bottom=58) + rect(26, 6, 12, 48, rx=1, fill=SALT, sw=2) +
                          line(22, 6, 42, 6, sw=3) + line(27, 44, 37, 44, sw=1.2, dash="2 2") +
                          circ(32, 40, 2.2, fill=IRON, stroke="none") + circ(32, 32, 2.6, fill=WATER, stroke="none") +
                          circ(32, 24, 2.6, fill=RED, stroke="none") + circ(32, 16, 2.6, fill=YELLOW, stroke="none"))
P["mass"] = svg(path("M20 22H44L52 54H12Z", fill=IRON, op=0.75) + circ(32, 14, 6) + text(32, 46, "g", size=18, fill="#fff"))
P["pure-substance"] = svg(beaker() +
                          "".join(dot(20 + i * 8, 49 - j * 8, 3.4, TEAL) for i in range(4) for j in range(3)) +
                          path("M50 6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z", fill=YELLOW, sw=1.8))
P["solution"] = svg(beaker(level=22, liquid=WATER, op=0.55) + line(40, 6, 30, 50, sw=3) +
                    "".join(circ(x, y, 1.4, fill="currentColor", stroke="none", op=0.55) for (x, y) in ((22, 30), (26, 41), (35, 44), (42, 48), (21, 49), (39, 34), (44, 28), (24, 35))))
P["crystal"] = svg(path("M32 6L50 16V40L32 50L14 40V16Z", fill=SKY, op=0.8) + path("M14 16L32 26L50 16M32 26V50") +
                   path("M20 20l6 3", stroke="#fff", sw=2) + path("M52 52l3 3M55 52l-3 3M8 50l2 2M10 50l-2 2", sw=1.6))
P["sieve"] = svg(path("M8 20H56A24 22 0 0 1 8 20Z", fill=IRON, op=0.2) +
                 path("M8 20H56A24 22 0 0 1 8 20Z") + path("M16 30H48M20 36H44M14 25H50M26 40H38", sw=1.2) +
                 path("M20 22V34M28 22V41M36 22V41M44 22V34", sw=1.2) + line(56, 20, 62, 16, sw=3) +
                 circ(22, 16, 4, fill=SAND) + circ(32, 15, 4.5, fill=IRON) + circ(42, 16, 4, fill=SAND) +
                 "".join(circ(x, y, 1.4, fill=SAND, stroke="none") for (x, y) in ((28, 50), (34, 54), (31, 59), (37, 49), (25, 56))))
P["balance"] = svg(rect(8, 36, 48, 20, rx=4, fill=IRON, op=0.35) + rect(14, 41, 22, 10, rx=2, fill="#1B1B1B", stroke="none") +
                   text(25, 49.5, "4.32", size=8, fill="#7CFFB2") + circ(46, 46, 3, fill=GREEN, sw=1.5) +
                   line(32, 36, 32, 30) + line(16, 30, 48, 30, sw=3) + basin(cx=32, y=22, w=24, d=4, fill=SAND, op=0.9))
P["property"] = svg(rect(20, 22, 22, 22, rx=3, fill=IRON, op=0.6) +
                    path("M6 8v7a5 5 0 0 0 10 0V8", stroke=RED, sw=3) + line(16, 18, 21, 24, sw=1.6, dash="2 2") +
                    path("M52 4c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z", fill=WATER, sw=2) + line(47, 18, 41, 24, sw=1.6, dash="2 2") +
                    fire(52, 60, 11) + line(46, 50, 41, 44, sw=1.6, dash="2 2") +
                    path("M8 52l3 3 6-6", stroke=GREEN, sw=3) + line(16, 48, 21, 44, sw=1.6, dash="2 2"))
P["recover"] = svg(path("M50 26A20 20 0 1 0 50 40", sw=3, stroke=TEAL) + path("M44 22l6 4 2-7", stroke=TEAL, sw=3) +
                   "".join(rect(x, y, 6, 6, rx=0.6, fill=SALT, sw=1.6) for (x, y) in ((24, 33), (31, 33), (27.5, 27))))
P["sample"] = svg(ell(30, 46, 22, 7, fill=SKY, op=0.4) + ell(30, 42, 22, 7) + path("M8 42v4a22 7 0 0 0 44 0v-4") +
                  path("M22 42q8-6 16 0", fill=SAND, stroke="none") + path("M22 42q8-6 16 0", sw=1.6) +
                  path("M40 10h18v12H40l-4-6z", fill=YELLOW, sw=2) + circ(41, 16, 1.4, fill="currentColor", stroke="none") +
                  line(36, 16, 32, 34, sw=1.6, dash="2 2"))
P["separate"] = svg("".join(dot(x, y, 3, c) for (x, y, c) in ((12, 26, SAND), (18, 34, IRON), (10, 38, SAND), (20, 24, IRON), (16, 44, SAND), (8, 30, IRON))) +
                    arrow(26, 30, 38, 18, sw=2.2) + arrow(26, 36, 38, 48, sw=2.2) +
                    "".join(dot(x, y, 3, IRON) for (x, y) in ((46, 12), (54, 12), (50, 19))) +
                    "".join(dot(x, y, 3, SAND) for (x, y) in ((46, 48), (54, 48), (50, 55))))
P["method"] = svg(rect(12, 8, 40, 50, rx=4, fill=SALT, op=0.6) + rect(24, 4, 16, 8, rx=2, fill=IRON) +
                  "".join(circ(20, y, 3.5, fill=c, sw=1.5) + line(28, y, 44, y, sw=2) for (y, c) in ((22, TEAL), (34, ORANGE), (46, PURPLE))) +
                  text(20, 24.5, "1", size=6, fill="#fff") + text(20, 36.5, "2", size=6, fill="#fff") + text(20, 48.5, "3", size=6, fill="#fff"))
P["predict"] = svg(path("M18 12h30a10 10 0 0 1 0 20H44l-6 8v-8H18a10 10 0 0 1 0-20Z", fill=SKY, op=0.5) +
                   text(33, 28, "?", size=16) + circ(14, 44, 3.5, fill=SKY) + circ(9, 54, 2.5, fill=SKY) +
                   path("M24 58l8-8 6 4 12-12", stroke=ORANGE, sw=3) + path("M44 42h6v6", stroke=ORANGE, sw=3))
P["describe"] = svg(speech() + line(14, 18, 44, 18, sw=2) + line(14, 25, 40, 25, sw=2) + line(14, 32, 32, 32, sw=2) +
                    path("M46 50l10-10 4 4-10 10h-4z", fill=YELLOW, sw=2))
P["compare"] = svg(venn(ORANGE, WATER) + text(16, 36, "≠", size=12) + text(32, 36, "=", size=12) + text(48, 36, "≠", size=12))
P["evaluate"] = svg(path("M32 6l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z", fill=YELLOW, op=0.9) +
                    circ(14, 54, 7, fill=GREEN) + path("M10.5 54l2.5 2.5 4.5-4.5", stroke="#fff", sw=2.2) +
                    circ(50, 54, 7, fill=RED) + path("M47 51l6 6M53 51l-6 6", stroke="#fff", sw=2.2))

# ---------------- particles and states ----------------
P["particle"] = svg(circ(26, 26, 18, fill=SKY, op=0.25) + circ(26, 26, 18, sw=3) + line(39, 39, 56, 56, sw=6) +
                    dot(21, 22, 5, WATER) + dot(31, 24, 5, WATER) + dot(25, 32, 5, ORANGE))
P["solid"] = svg(box_particles("solid"))
P["liquid"] = svg(box_particles("liquid"))
P["gas"] = svg(box_particles("gas"))
P["states"] = svg(rect(3, 22, 18, 18, rx=3) + "".join(dot(7.5 + i * 4.5, 26.5 + j * 4.5, 2, WATER, 1) for i in range(3) for j in range(3)) +
                  rect(23, 22, 18, 18, rx=3) + "".join(dot(x, y, 2, WATER, 1) for (x, y) in ((27, 36), (31.5, 36.5), (36, 35.5), (28.5, 31.5), (33.5, 31), (37, 36))) +
                  rect(43, 22, 18, 18, rx=3) + "".join(dot(x, y, 2, WATER, 1) for (x, y) in ((47, 26), (56, 29), (50, 35))) +
                  text(12, 52, "S", size=9) + text(32, 52, "L", size=9) + text(52, 52, "G", size=9))
P["change-of-state"] = svg(rect(6, 34, 16, 16, rx=3, fill=SKY, op=0.8) + path("M38 50c-5 0-8-3-8-7 0-4 4-8 8-14 4 6 8 10 8 14 0 4-3 7-8 7z", fill=WATER) +
                           path("M24 18a6 6 0 0 1 11-3 5 5 0 0 1 9 3 4 4 0 0 1 0 8H25a4 4 0 0 1-1-8z", fill=SALT) +
                           arrow(22, 38, 28, 38, sw=2) + arrow(44, 34, 46, 28, sw=2) + path("M20 22Q12 26 14 32", sw=2) + path("M11 29l3 3 3-3", sw=2))
P["melting"] = svg(path("M18 8h22l4 4v18l-4 4H18l-4-4V12z", fill=SKY, op=0.85) + path("M20 14l6 0", stroke="#fff", sw=2) +
                   path("M22 34v6M30 34v10M38 34v5", stroke=WATER, sw=2.5) + circ(30, 47, 2, fill=WATER, stroke="none") +
                   ell(32, 56, 22, 5, fill=WATER, op=0.6))
P["freezing"] = svg(path("M14 18c-4 0-6-2-6-5 0-3 3-6 6-10 3 4 6 7 6 10 0 3-2 5-6 5z", fill=WATER) + arrow(18, 26, 26, 32, sw=2) +
                    "".join(line(42, 42, 42 + 16 * math.cos(t * math.pi / 3), 42 + 16 * math.sin(t * math.pi / 3), stroke=SKY, sw=3.5) for t in range(6)) +
                    "".join(line(42, 42, 42 + 16 * math.cos(t * math.pi / 3), 42 + 16 * math.sin(t * math.pi / 3), sw=1.5) for t in range(6)) +
                    circ(42, 42, 3, fill=SKY, sw=1.5))
P["boiling"] = svg(beaker(level=22, x=14, w=36, top=8, bottom=46) + "".join(circ(x, y, r, fill="#fff", sw=1.6, op=0.6) for (x, y, r) in ((24, 38, 3), (32, 30, 2.5), (40, 36, 3.5), (30, 41, 2), (36, 26, 2))) +
                   line(10, 50, 54, 50, sw=3) + fire(32, 64, 12))
P["condensation"] = svg(path("M18 14H46L42 58H22Z", fill=SKY, op=0.35) + path("M18 14H46L42 58H22Z") +
                        "".join(path("M%s %sc-1.6 2-2.4 3.2-2.4 4.2a2.4 2.4 0 0 0 4.8 0c0-1-.8-2.2-2.4-4.2z" % (x, y), fill=WATER, sw=1.3) for (x, y) in ((18, 22), (47, 28), (20, 40), (45, 46), (22, 52))) +
                        wavy_up(8, 50, 14, sw=1.8) + wavy_up(56, 40, 14, sw=1.8) + rect(22, 20, 20, 10, rx=2, fill=SKY, sw=1.4) + text(32, 28, "❄", size=8, fill="#fff"))
P["sublimation"] = svg(rect(16, 40, 28, 18, rx=3, fill=SALT, op=0.9) + wavy_up(23, 36, 16, stroke=PURPLE, sw=2.4) +
                       wavy_up(37, 36, 16, stroke=PURPLE, sw=2.4) + wavy_up(30, 34, 12, stroke=PURPLE, sw=2.4) +
                       path("M18 14a6 6 0 0 1 11-3 5 5 0 0 1 9 3 4 4 0 0 1 0 8H19a4 4 0 0 1-1-8z", fill=PURPLE, op=0.35, sw=2))
P["melting-point"] = svg(thermometer(x=16, level=34, liquid=WATER, ticks=False) + text(44, 30, "0°C", size=13) +
                         path("M38 44h16l2 2v10l-2 2H38l-2-2V46z", fill=SKY, op=0.85) + "")
P["boiling-point"] = svg(thermometer(x=14, level=12, liquid=RED, ticks=False) + text(44, 20, "100°C", size=11) +
                         "".join(circ(x, y, r, fill="#fff", sw=1.6, op=0.6) for (x, y, r) in ((40, 50, 4), (50, 44, 3), (46, 56, 2.5), (54, 54, 2))))
P["vapour"] = svg(path("M10 34H42V48a10 10 0 0 1-10 10H20A10 10 0 0 1 10 48Z", fill=ORANGE, op=0.8) + path("M42 38h4a5 5 0 0 1 0 10h-4") +
                  ell(26, 34, 16, 3, fill=WATER, op=0.6, sw=2) +
                  wavy_up(18, 26, 18, stroke=WATER, sw=2.2) + wavy_up(26, 24, 20, stroke=WATER, sw=2.2) + wavy_up(34, 26, 18, stroke=WATER, sw=2.2))
P["diffusion"] = svg(ell(32, 34, 26, 22, fill=WATER, op=0.18) + ell(32, 34, 26, 22) +
                     "".join(circ(32 + r * math.cos(t), 34 + r * math.sin(t) * 0.8, 2.2 if r < 9 else 1.8, fill=PINK, stroke="none", op=1 if r < 9 else 0.65)
                             for r in (4, 8, 14, 19) for t in [i * math.pi / (3 if r < 9 else 5) + r for i in range(6 if r < 9 else 10)]) +
                     circ(32, 34, 3, fill=PINK, stroke="none"))
P["vibrate"] = svg(dot(32, 32, 11, ORANGE, 2.5) + path("M14 22q-5 10 0 20M8 18q-7 14 0 28M50 22q5 10 0 20M56 18q7 14 0 28", sw=2.2))
P["compress"] = svg(rect(4, 22, 34, 20, rx=3, fill=SKY, op=0.3) + rect(4, 22, 34, 20, rx=3) +
                    rect(30, 24, 4, 16, fill=IRON, sw=1.5) + line(34, 32, 52, 32, sw=3) + line(52, 24, 52, 40, sw=4) +
                    "".join(dot(x, y, 2.8, WATER, 1.2) for (x, y) in ((9, 27), (15, 36), (21, 28), (10, 37), (25, 34), (17, 30))) +
                    arrow(58, 12, 40, 12, stroke=ORANGE, sw=3))
P["temperature"] = svg(thermometer(x=22, level=20) + text(46, 34, "°C", size=16) +
                       circ(50, 12, 5, fill=YELLOW, sw=1.8) + path("M50 3v2M50 19v2M41 12h2M57 12h2", sw=1.8) +
                       path("M50 46v12M45 49l10 6M55 49l-10 6", stroke=SKY, sw=2.4))
P["thermometer"] = svg(thermometer(x=32, level=26, liquid=RED))
P["heating-curve"] = svg(path("M10 6V54H60", sw=2.4) + path("M10 50L20 38H32L38 24H52L56 14", stroke=RED, sw=3) +
                         path("M20 38H32M38 24H52", stroke=WATER, sw=4) + text(5, 12, "°C", size=7, anchor="start", weight=600) +
                         text(57, 62, "t", size=8, italic=True))
P["energy"] = svg(path("M36 4L14 36H30L26 60L50 26H34Z", fill=YELLOW, sw=2.5))
P["heat"] = svg(rect(4, 20, 18, 24, rx=4, fill=RED, op=0.85) + rect(42, 20, 18, 24, rx=4, fill=WATER, op=0.85) +
                path("M24 26q4 3 0 6t0 6", sw=2, stroke=ORANGE) + arrow(26, 32, 40, 32, stroke=ORANGE, sw=3) +
                path("M10 14q2-3 0-6M16 14q2-3 0-6", stroke=RED, sw=2))
P["model"] = svg(line(18, 40, 32, 22, sw=4) + line(32, 22, 48, 38, sw=4) + dot(32, 22, 10, RED) + dot(16, 42, 7, SALT) + dot(48, 40, 7, SALT) +
                 path("M27 18q3-3 6-2", stroke="#fff", sw=2))
P["random"] = svg("".join(dot(x, y, 3.5, c) for (x, y, c) in ((14, 16, WATER), (48, 14, ORANGE), (30, 34, PURPLE), (52, 48, WATER), (14, 50, ORANGE))) +
                  path("M19 18l6 6-4 3 7 4", sw=1.8, dash="2 2.5") + path("M43 16l-6 3 2 6-4 4", sw=1.8, dash="2 2.5") +
                  path("M34 37l6 2-2 5 9 3", sw=1.8, dash="2 2.5") + path("M18 47l5-4-2-6 5-1", sw=1.8, dash="2 2.5"))
P["flow"] = svg(path("M6 14H26L30 22L22 30H10Z", fill=WATER, op=0.4) + path("M6 14H26L30 22L22 30H10Z", sw=2.5) +
                path("M30 22C40 22 38 40 40 50", stroke=WATER, sw=5) + ell(42, 56, 18, 4, fill=WATER, op=0.6) +
                path("M48 34q4 2 3 6", sw=1.8))
P["rate"] = svg(path("M8 46A24 24 0 0 1 56 46", sw=3) + path("M8 46A24 24 0 0 1 20 25", stroke=GREEN, sw=6) +
                path("M20 25A24 24 0 0 1 44 25", stroke=YELLOW, sw=6) + path("M44 25A24 24 0 0 1 56 46", stroke=RED, sw=6) +
                line(32, 46, 46, 30, sw=3) + circ(32, 46, 4, fill="currentColor"))
P["attraction"] = svg(dot(13, 32, 9, ORANGE) + dot(51, 32, 9, WATER) + arrow(24, 32, 30, 32, sw=2.6) + arrow(40, 32, 34, 32, sw=2.6) +
                      path("M22 22q10-7 20 0", sw=1.6, dash="2 2") + path("M22 42q10 7 20 0", sw=1.6, dash="2 2"))
P["variable"] = svg(line(10, 16, 54, 16, sw=2.4) + line(10, 32, 54, 32, sw=2.4) + line(10, 48, 54, 48, sw=2.4) +
                    circ(22, 16, 5.5, fill=ORANGE) + circ(42, 32, 5.5, fill=WATER) + circ(30, 48, 5.5, fill=PURPLE))
P["arrangement"] = svg("".join(rect(8 + i * 13, 8 + j * 13, 9, 9, rx=2, fill=[TEAL, ORANGE, PURPLE, WATER][(i + j) % 4], sw=1.6) for i in range(4) for j in range(4)))
P["explain"] = svg(speech(x=4, y=6, w=50, h=38) + path("M29 16a8 8 0 0 0-5 14v4h10v-4a8 8 0 0 0-5-14z", fill=YELLOW, sw=2) +
                   line(25, 38, 33, 38, sw=2) + path("M16 14l-3-3M42 14l3-3M14 26h-4M44 26h4", sw=1.8))
P["observe"] = svg(path("M4 32Q32 6 60 32Q32 58 4 32Z", fill=SALT, op=0.6) + path("M4 32Q32 6 60 32Q32 58 4 32Z") +
                   circ(32, 32, 11, fill=TEAL) + circ(32, 32, 5, fill="#1B1B1B", stroke="none") + circ(35, 29, 2, fill="#fff", stroke="none"))
P["identify"] = svg(circ(26, 26, 17, fill=SKY, op=0.3) + circ(26, 26, 17, sw=3) + line(38, 38, 56, 56, sw=6) +
                    path("M18 26l6 6 10-11", stroke=GREEN, sw=3.5))

# ---------------- cells ----------------
P["cell"] = svg(cell_animal() + ell(22, 36, 3.5, 2, fill=ORANGE, sw=1.3) + ell(42, 22, 3.5, 2, fill=ORANGE, sw=1.3))
P["organelle"] = svg(cell_animal(extra=ell(20, 38, 4, 2.4, fill=ORANGE, sw=1.3) + ell(40, 42, 4, 2.4, fill=ORANGE, sw=1.3) +
                                 "".join(circ(x, y, 1.3, fill="currentColor", stroke="none") for (x, y) in ((24, 22), (42, 26), (36, 44)))) +
                     circ(20, 38, 9, stroke=YELLOW, sw=3))
P["nucleus"] = svg(path("M30 11c8-3 18 1 20 10s-1 17-10 20-19 2-23-6-4-17 3-21 10-3 10-3z", fill=CELL, op=0.5, sw=1.6) +
                   circ(33, 33, 11, fill=PURPLE, sw=3) + circ(36, 30, 3.5, fill="currentColor", stroke="none", op=0.4) +
                   arrow(58, 56, 42, 42, stroke=ORANGE, sw=2.6))
P["cell-membrane"] = svg(path("M30 11c8-3 18 1 20 10s-1 17-10 20-19 2-23-6-4-17 3-21 10-3 10-3z", fill=CELL, op=0.35, stroke=ORANGE, sw=5) +
                         circ(33, 33, 6, fill=PURPLE, op=0.5, sw=1.4) + arrow(6, 58, 16, 48, stroke=ORANGE, sw=2.6))
P["cytoplasm"] = svg(path("M30 11c8-3 18 1 20 10s-1 17-10 20-19 2-23-6-4-17 3-21 10-3 10-3z", fill=YELLOW, op=0.75) +
                     circ(33, 33, 6, fill=PURPLE, op=0.5, sw=1.4) +
                     "".join(circ(x, y, 1.2, fill="currentColor", stroke="none", op=0.5) for (x, y) in ((22, 24), (26, 40), (44, 24), (42, 44), (20, 32), (36, 20), (46, 36))))
P["cell-wall"] = svg(plant_cell(hl="wall") + arrow(62, 4, 52, 12, stroke=ORANGE, sw=2.6))
P["chloroplast"] = svg(ell(32, 32, 26, 15, fill=GREEN, op=0.9, tr="rotate(-20 32 32)") +
                       "".join(rect(x, y, 8, 5, rx=1.5, fill=LEAF, sw=1.4, extra="") for (x, y) in ((14, 32), (24, 26), (34, 30), (42, 22), (28, 38))) +
                       path("M18 34.5h8M28 28.5h8M38 32.5h8M46 24.5h4M32 40.5h4", sw=0.9))
P["vacuole"] = svg(plant_cell(hl="vac") + arrow(62, 60, 44, 44, stroke=ORANGE, sw=2.6))
P["mitochondria"] = svg(ell(32, 32, 27, 15, fill=ORANGE, op=0.9) + ell(32, 32, 21, 10, fill="#FFD9B0", sw=1.5) +
                        path("M14 32q3-8 6 0t6 0 6 0 6 0 6 0 6 0", sw=2))
P["ribosome"] = svg(path("M10 40H54", sw=2, dash="3 3") + ell(22, 34, 9, 6, fill=PURPLE) + ell(22, 44, 7, 4.5, fill=PINK) +
                    "".join(circ(30 + i * 5.5, 30 - i * 3.8, 2.6, fill=[ORANGE, GREEN, YELLOW, WATER, RED][i % 5], sw=1.2) for i in range(6)))
P["plant-cell"] = svg(plant_cell())
P["animal-cell"] = svg(cell_animal(extra=ell(20, 38, 4, 2.4, fill=ORANGE, sw=1.3) + ell(41, 42, 4, 2.4, fill=ORANGE, sw=1.3) + ell(40, 20, 3.5, 2, fill=ORANGE, sw=1.3)))
P["microscope"] = svg(microscope())
P["eyepiece-lens"] = svg(microscope("eye"))
P["objective-lens"] = svg(microscope("obj"))
P["magnification"] = svg(circ(9, 10, 4, fill=CELL, sw=1.5) + arrow(15, 15, 21, 21, sw=2) +
                         circ(36, 34, 18, fill=SKY, op=0.3) + circ(36, 34, 18, sw=3) + line(49, 47, 60, 58, sw=6) +
                         path("M36 21c6-1 11 3 11 10s-4 12-11 12-12-3-12-10 6-11 12-12z", fill=CELL, sw=1.8) + circ(37, 32, 4, fill=PURPLE, sw=1.4) +
                         text(3, 62, "×400", size=10, anchor="start"))
P["field-of-view"] = svg(rect(2, 2, 60, 60, rx=10, fill="#2B2F36", stroke="none") + circ(32, 32, 26, fill="#FFF7D6", stroke="none") +
                         circ(32, 32, 26, sw=2) +
                         "".join(rect(x, y, 14, 10, rx=2, fill=LEAF, op=0.6, sw=1.4) for (x, y) in ((10, 22), (24, 22), (38, 22), (16, 32), (30, 32), (44, 32), (20, 42), (34, 42))))
P["cover-slip"] = svg(path("M4 44L40 52L60 42L24 34Z", fill=SKY, op=0.45) + path("M4 44L40 52L60 42L24 34Z") +
                      ell(32, 43, 6, 2.5, fill=PURPLE, op=0.7, sw=1.3) + path("M20 30L40 34L46 24L26 20Z", fill=SALT, op=0.9, sw=2) +
                      line(46, 24, 58, 6, sw=2.4) + arrow(14, 16, 22, 26, sw=2))
P["micrometre"] = svg(rect(4, 24, 56, 18, rx=2, fill=YELLOW, op=0.75) +
                      "".join(line(8 + i * 4, 24, 8 + i * 4, 24 + (10 if i % 5 == 0 else 6), sw=1.4) for i in range(13)) +
                      text(32, 58, "µm", size=14) + circ(48, 12, 6, fill=CELL, sw=1.5) + circ(48, 12, 2, fill=PURPLE, sw=1))
P["osmosis"] = svg(rect(4, 10, 56, 44, rx=6, fill=WATER, op=0.2) + rect(4, 10, 56, 44, rx=6) + line(32, 10, 32, 54, sw=2.4, dash="3 3") +
                   "".join(circ(x, y, 1.8, fill=WATER, stroke="none") for (x, y) in ((10, 18), (16, 26), (22, 16), (12, 36), (24, 30), (18, 44), (26, 46), (10, 48), (40, 18), (52, 22), (46, 40))) +
                   "".join(circ(x, y, 4, fill=ORANGE, sw=1.3) for (x, y) in ((20, 37), (42, 26), (52, 34), (40, 46), (52, 48))) +
                   arrow(20, 58, 44, 58, stroke=WATER, sw=3))
P["partially-permeable"] = svg(line(32, 6, 32, 58, sw=3, dash="5 3") +
                               "".join(circ(x, y, 2, fill=WATER, stroke="none") for (x, y) in ((12, 14), (20, 22), (10, 30), (46, 18))) +
                               arrow(18, 14, 44, 14, stroke=WATER, sw=2) + arrow(14, 26, 46, 26, stroke=WATER, sw=2) +
                               circ(16, 46, 6, fill=ORANGE, sw=1.5) + path("M24 46h4", sw=2) + path("M38 40l8 8M46 40l-8 8", stroke=RED, sw=3))
P["tissue"] = svg("".join(path("M%s %sl6-3.5 6 3.5v7l-6 3.5-6-3.5z" % (x, y), fill=CELL, op=0.85, sw=1.6) + circ(x + 6, y + 3.5, 2, fill=PURPLE, stroke="none")
                          for (x, y) in ((14, 10), (26, 10), (38, 10), (8, 21), (20, 21), (32, 21), (44, 21), (14, 32), (26, 32), (38, 32), (20, 43), (32, 43))))
P["organ"] = svg(path("M32 56C14 44 6 34 8 22c2-10 14-14 24-4 10-10 22-6 24 4 2 12-6 22-24 34z", fill=RED, op=0.9) +
                 path("M24 8v8M32 6v10M40 9v7", sw=3) + path("M20 28q4-6 10-4", stroke="#fff", sw=2.4))
P["slide"] = svg(path("M4 40L40 50L60 38L24 28Z", fill=SKY, op=0.45) + path("M4 40L40 50L60 38L24 28Z") + path("M4 40v4L40 54L60 42v-4", sw=2) +
                 ell(32, 39, 7, 3, fill=PINK, op=0.8, sw=1.4) + path("M8 41l6 1.6", stroke="#fff", sw=2))
P["stain"] = svg(path("M4 46L40 56L60 44L24 34Z", fill=SKY, op=0.45) + path("M4 46L40 56L60 44L24 34Z") +
                 ell(32, 45, 7, 3, fill=PURPLE, op=0.85, sw=1.4) +
                 rect(28, 4, 8, 8, rx=3, fill=PURPLE) + path("M29 12h6v14l-3 4-3-4z", fill=SALT, sw=2) +
                 path("M32 33c-1.6 2-2.4 3-2.4 4a2.4 2.4 0 0 0 4.8 0c0-1-.8-2-2.4-4z", fill=PURPLE, sw=1.2))
P["concentration"] = svg("".join(path("M%s 8V48a6 6 0 0 0 12 0V8" % x) + path("M%s 24V48a6 6 0 0 0 12 0V24Z" % x, fill=PURPLE, stroke="none", op=o)
                                 for (x, o) in ((6, 0.2), (26, 0.5), (46, 0.9))) +
                         line(4, 8, 20, 8) + line(24, 8, 40, 8) + line(44, 8, 60, 8))
P["dilute"] = svg(beaker(level=22, liquid=PURPLE, op=0.18) + "".join(circ(x, y, 2, fill=PURPLE, stroke="none") for (x, y) in ((24, 32), (38, 40), (30, 48))))
P["concentrated"] = svg(beaker(level=22, liquid=PURPLE, op=0.6) +
                        "".join(circ(x, y, 2, fill=PURPLE, sw=1) for (x, y) in ((22, 28), (30, 30), (38, 28), (44, 34), (26, 36), (34, 38), (42, 42), (22, 44), (30, 46), (38, 49), (24, 50), (44, 49))))
P["function"] = svg(path("".join("M%.1f %.1fL%.1f %.1f" % (32 + 18 * math.cos(t), 32 + 18 * math.sin(t), 32 + 25 * math.cos(t), 32 + 25 * math.sin(t))
                                 for t in [i * math.pi / 4 for i in range(8)]), stroke=TEAL, sw=8) +
                    circ(32, 32, 18, fill=TEAL, stroke=TEAL) + circ(32, 32, 7, fill="#fff", sw=2.5).replace('fill="#fff"', 'fill="var(--eal-pic-bg, #fff)"'))
P["mean"] = svg(path("M6 6V56H60", sw=2.4) + rect(12, 30, 9, 26, fill=WATER, sw=1.8) + rect(25, 18, 9, 38, fill=ORANGE, sw=1.8) +
                rect(38, 36, 9, 20, fill=PURPLE, sw=1.8) + rect(51, 26, 7, 30, fill=TEAL, sw=1.8) + line(8, 28, 60, 28, stroke=RED, sw=2.4, dash="4 3"))
P["estimate"] = svg(path("M14 18h22v6c6 4 8 10 8 18v10a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V42c0-8 2-14 8-18z", fill=SKY, op=0.35) +
                    path("M14 18h22v6c6 4 8 10 8 18v10a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V42c0-8 2-14 8-18z") + rect(12, 12, 26, 6, rx=2, fill=ORANGE) +
                    "".join(circ(x, y, 2.6, fill=[RED, YELLOW, GREEN, PURPLE][(i) % 4], sw=1) for i, (x, y) in enumerate(((14, 52), (20, 50), (26, 53), (32, 50), (38, 52), (17, 44), (24, 45), (31, 43), (37, 46), (21, 38), (28, 37), (34, 39)))) +
                    text(54, 28, "≈", size=22))
P["label"] = svg(circ(22, 34, 14, fill=CELL, op=0.8) + circ(24, 34, 5, fill=PURPLE, sw=1.6) +
                 line(26, 32, 42, 16, sw=1.8) + rect(42, 10, 18, 10, rx=2, fill=YELLOW, sw=1.8) +
                 line(34, 42, 42, 48, sw=1.8) + rect(42, 43, 18, 10, rx=2, fill=YELLOW, sw=1.8) +
                 line(46, 15, 56, 15, sw=1.4) + line(46, 48, 56, 48, sw=1.4))
P["structure"] = svg(path("M8 30h10a5 5 0 1 1 10 0h10V20a5 5 0 1 0 0-10V8H8z", fill=ORANGE, op=0.9) +
                     path("M8 34h10a5 5 0 1 0 10 0h10v10a5 5 0 1 1 0 10v2H8z", fill=WATER, op=0.9) +
                     path("M42 8h14v48H42v-2a5 5 0 1 0 0-10V34h0V30h0V20a5 5 0 1 1 0-10z", fill=GREEN, op=0.9))
P["anomaly"] = svg(path("M6 6V56H60", sw=2.4) + line(10, 50, 56, 12, sw=2, dash="4 3") +
                   "".join(circ(x, 50 - (x - 10) * 38 / 46 + d, 2.8, fill=WATER, sw=1.4) for (x, d) in ((14, 1), (22, -1), (30, 1), (46, -1), (54, 1))) +
                   circ(38, 44, 4, fill=RED, sw=1.6) + circ(38, 44, 8, stroke=RED, sw=1.6))

# ---------------- expanding brackets ----------------
P["algebra"] = svg(tile(6, 8, 24, 24, "x", ORANGE, 18) + tile(34, 8, 24, 24, "y", WATER, 18) + tile(6, 36, 24, 20, "a", GREEN, 16) +
                   text(46, 52, "+", size=20))
P["expression"] = svg(card(4, 18, 56, 28, SKY) + text(32, 37, "3x + 15", size=14))
P["equation"] = svg(card(2, 18, 60, 28, SKY) + text(32, 37, 'x + 3 <tspan fill="%s">=</tspan> 7' % ORANGE, size=12.5))
P["variable-algebra"] = svg(rect(18, 18, 28, 28, rx=6, fill=ORANGE, op=0.9) + text(32, 39, "x", size=22, fill="#1B1B1B", italic=True) +
                            text(8, 14, "2", size=11) + text(56, 14, "5", size=11) + text(8, 58, "9", size=11) + text(56, 58, "?", size=11) +
                            arrow(12, 16, 18, 22, sw=1.6) + arrow(52, 16, 46, 22, sw=1.6) + arrow(12, 52, 18, 46, sw=1.6))
P["coefficient"] = svg(rect(8, 18, 22, 30, rx=6, fill=ORANGE, op=0.9) + text(19, 42, "5", size=24, fill="#1B1B1B") +
                       text(42, 42, "x", size=24, italic=True, weight=600) + arrow(19, 60, 19, 50, stroke=ORANGE, sw=2.6))
P["like-terms"] = svg(tile(4, 10, 24, 18, "3x", ORANGE, 11) + tile(34, 10, 26, 18, "5x", ORANGE, 11) + tile(4, 38, 24, 18, "4", IRON, 11) +
                      tile(34, 38, 26, 18, "x²", PURPLE, 11) + path("M16 30q16 8 30 0", stroke=GREEN, sw=2.4))
P["multiply"] = svg(circ(32, 32, 24, fill=ORANGE, op=0.85) + path("M22 22l20 20M42 22L22 42", sw=5))
P["distributive-law"] = svg(text(12, 48, "a", size=16, italic=True) + text(19, 48, "(b + c)", size=15, anchor="start") +
                            path("M12 34Q19 18 27 32", stroke=ORANGE, sw=2.4) + path("M23 29l4 3.5 1.5-5", stroke=ORANGE, sw=2.4) +
                            path("M12 34Q30 4 47 32", stroke=WATER, sw=2.4) + path("M43 29l4 3.5 1.5-5", stroke=WATER, sw=2.4))
P["area-model"] = svg(rect(14, 20, 24, 24, fill=ORANGE, op=0.85) + rect(38, 20, 20, 24, fill=WATER, op=0.85) +
                      text(8, 36, "3", size=11) + text(26, 15, "x", size=11, italic=True) + text(48, 15, "5", size=11) +
                      text(26, 36, "3x", size=10, fill="#1B1B1B") + text(48, 36, "15", size=10, fill="#1B1B1B"))
P["grid-method"] = svg(rect(6, 8, 52, 48, rx=3) + line(6, 24, 58, 24, sw=2) + line(22, 8, 22, 56, sw=2) + line(40, 8, 40, 56, sw=2) +
                       rect(22, 24, 18, 32, fill=ORANGE, op=0.75, stroke="none") + rect(40, 24, 18, 32, fill=WATER, op=0.75, stroke="none") +
                       text(14, 20, "×", size=11) + text(31, 20, "x", size=11, italic=True) + text(49, 20, "+3", size=10) +
                       text(14, 44, "4", size=11) + text(31, 44, "4x", size=10, fill="#1B1B1B") + text(49, 44, "12", size=10, fill="#1B1B1B"))
P["factorise"] = svg(rect(6, 6, 20, 14, rx=3, fill=ORANGE, op=0.85, sw=2) + rect(30, 6, 28, 14, rx=3, fill=WATER, op=0.85, sw=2) +
                     text(16, 17, "3x", size=10, fill="#1B1B1B") + text(44, 17, "15", size=10, fill="#1B1B1B") +
                     arrow(32, 24, 32, 34, sw=2.4) + text(32, 54, "3(x+5)", size=14))
P["highest-common-factor"] = svg(venn(ORANGE, WATER) + text(16, 36, "x", size=11, italic=True) + text(48, 36, "5", size=11) +
                                 circ(32, 32, 7, fill=YELLOW, sw=2) + text(32, 36.5, "3", size=11, fill="#1B1B1B"))
P["equivalent"] = svg(rect(4, 18, 22, 20, fill=ORANGE, op=0.85, sw=2) + rect(4, 38, 22, 8, fill=WATER, op=0.85, sw=2) +
                      text(32, 38, "=", size=18) + rect(38, 16, 22, 14, fill=ORANGE, op=0.85, sw=2) + rect(42, 34, 14, 14, fill=WATER, op=0.85, sw=2))
P["squared"] = svg(rect(10, 10, 38, 38, fill=PURPLE, op=0.75) + text(29, 35, "n²", size=16, fill="#1B1B1B") +
                   text(29, 60, "n", size=12, italic=True) + text(56, 33, "n", size=12, italic=True))
P["order-of-operations"] = svg("".join(rect(6, y, 52, 14, rx=4, fill=c, op=0.85, sw=2) + text(14, y + 10.5, n, size=10, fill="#1B1B1B") +
                                       text(38, y + 10.5, s, size=11, fill="#1B1B1B") for (y, c, n, s) in ((6, ORANGE, "1", "( )"), (25, YELLOW, "2", "× ÷"), (44, WATER, "3", "+ −"))))
P["term"] = svg(rect(4, 20, 22, 24, rx=6, fill=ORANGE, op=0.9) + text(15, 37, "4x", size=14, fill="#1B1B1B") + text(34, 37, "+", size=14) +
                text(50, 37, "12", size=14) + arrow(15, 60, 15, 48, stroke=ORANGE, sw=2.6))
P["constant"] = svg(rect(12, 28, 40, 30, rx=6, fill=YELLOW, op=0.9) + path("M20 28v-8a12 12 0 0 1 24 0v8", sw=4) +
                    text(32, 50, "+7", size=15, fill="#1B1B1B"))
P["brackets"] = svg(path("M24 6Q8 32 24 58", stroke=ORANGE, sw=6) + path("M40 6Q56 32 40 58", stroke=ORANGE, sw=6))
P["expand"] = svg(path("M14 14Q4 32 14 50", stroke=ORANGE, sw=5) + path("M50 14Q60 32 50 50", stroke=ORANGE, sw=5) +
                  arrow(27, 32, 19, 32, sw=2.6) + arrow(37, 32, 45, 32, sw=2.6) + circ(32, 32, 3, fill="currentColor"))
P["product"] = svg(text(9, 38, "3", size=15) + text(19, 38, "×", size=14) + text(29, 38, "4", size=15) + text(39, 38, "=", size=14) +
                   rect(44, 22, 18, 22, rx=5, fill=GREEN, op=0.9) + text(53, 38, "12", size=12, fill="#1B1B1B"))
P["sum"] = svg(text(9, 38, "2", size=15) + text(19, 38, "+", size=14) + text(29, 38, "5", size=15) + text(39, 38, "=", size=14) +
               rect(44, 22, 18, 22, rx=5, fill=WATER, op=0.9) + text(53, 38.5, "7", size=13, fill="#1B1B1B"))
P["simplify"] = svg("".join(tile(x, y, 13, 13, "x", ORANGE, 10) for (x, y) in ((3, 17), (18, 17), (3, 33), (18, 33))) +
                    arrow(36, 32, 44, 32, sw=2.6) + tile(46, 21, 16, 22, "4x", ORANGE, 10))
P["collect"] = svg(tile(3, 6, 13, 13, "a", ORANGE, 10) + tile(18, 6, 13, 13, "3", IRON, 10) + tile(33, 6, 13, 13, "a", ORANGE, 10) +
                   tile(48, 6, 13, 13, "1", IRON, 10) + arrow(9, 22, 14, 38, sw=1.8) + arrow(39, 22, 20, 38, sw=1.8) +
                   arrow(24, 22, 44, 38, sw=1.8) + arrow(54, 22, 50, 38, sw=1.8) +
                   tile(3, 42, 26, 16, "2a", ORANGE, 11) + tile(35, 42, 26, 16, "4", IRON, 11))
P["negative"] = svg(line(4, 42, 60, 42, sw=2.4) + "".join(line(8 + i * 8, 38, 8 + i * 8, 46, sw=1.8) for i in range(7)) +
                    circ(16, 42, 5, fill=RED) + text(16, 30, "−4", size=12, fill=RED) + text(40, 58, "0", size=10))
P["sign"] = svg(circ(18, 32, 14, fill=GREEN, op=0.9) + path("M18 24v16M10 32h16", stroke="#fff", sw=4) +
                circ(46, 32, 14, fill=RED, op=0.9) + path("M38 32h16", stroke="#fff", sw=4))
P["substitute"] = svg(rect(10, 34, 44, 22, rx=6, fill=ORANGE, op=0.9) + text(32, 50, "3(x+5)", size=12, fill="#1B1B1B") +
                      circ(24, 14, 8, fill=WATER) + text(24, 18.5, "2", size=12, fill="#1B1B1B") +
                      path("M32 14C44 14 40 34 30 40", sw=2) + path("M28 35l2 5 5-2", sw=2))
P["value"] = svg(path("M8 22l14-14h34v34L42 56H8z", fill=YELLOW, op=0.9).replace("M8 22l14-14h34v34L42 56H8z", "M30 6H56V32L30 58L4 32Z") +
                 circ(46, 16, 3, fill="var(--eal-pic-bg, #fff)") + text(30, 38, "x=2", size=12, fill="#1B1B1B"))
P["area"] = svg("".join(rect(8 + i * 10, 14 + j * 10, 10, 10, fill=[GREEN, TEAL][(i + j) % 2], op=0.75, sw=1.2) for i in range(5) for j in range(4)) +
                rect(8, 14, 50, 40, sw=2.6))
P["calculate"] = svg(rect(14, 4, 36, 56, rx=6, fill=IRON, op=0.35) + rect(19, 9, 26, 12, rx=2, fill="#1B1B1B", stroke="none") +
                     text(42, 19, "21", size=9, fill="#7CFFB2", anchor="end") +
                     "".join(rect(19 + i * 9.5, 26 + j * 8.5, 7, 6, rx=1.5, fill=[SALT, SALT, ORANGE][i], sw=1.2) for i in range(3) for j in range(4)))
P["check"] = svg(circ(32, 32, 26, fill=GREEN, op=0.9) + path("M20 33l8 8 16-17", stroke="#fff", sw=5))
P["show"] = svg(rect(10, 4, 44, 56, rx=4, fill=SALT, op=0.6) +
                "".join(text(18, y, "=", size=10) + line(24, y - 3, 24 + w, y - 3, sw=2) + path("M%s %sl2 2 4-4" % (28 + w, y - 4), stroke=GREEN, sw=2)
                        for (y, w) in ((18, 18), (32, 14), (46, 20))))


# More pictures live in tools/eal_pics/<unit-or-group>.py, one file per batch of units, so several people can
# add units without editing this file. Each file runs with this module's helpers and P in scope and adds P[...] entries.
_EXTRA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "eal_pics")
if os.path.isdir(_EXTRA):
    for _f in sorted(os.listdir(_EXTRA)):
        if _f.endswith(".py") and not _f.startswith("_"):
            with open(os.path.join(_EXTRA, _f), encoding="utf-8") as _h:
                exec(compile(_h.read(), os.path.join(_EXTRA, _f), "exec"), globals())


def main(root):
    out = os.path.join(root, "layouts", "partials", "eal", "pics")
    os.makedirs(out, exist_ok=True)
    for name, s in sorted(P.items()):
        with open(os.path.join(out, name + ".html"), "w", encoding="utf-8") as f:
            f.write(s)
    print("wrote %d pictures to %s" % (len(P), os.path.normpath(out)))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
