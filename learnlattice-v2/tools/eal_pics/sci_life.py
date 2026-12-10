"""EAL pictures for the life-science units: ecosystems, life-processes, genetics-and-evolution.

Exec'd by tools/gen_eal_pics.py with its helpers (svg, rect, circ, ell, path, line, text, arrow, dot, beaker, fire,
thermometer, speech, card, tile, cell_animal ...) and the palette in scope. Adds P[...] entries only.
Generic words use a "bio-" picture id so they cannot clash with pictures drawn for other units."""

BARK = "#B98B5E"
SOOT = "#4A4F5A"
BRICK = "#C8553D"
PEA = "#8BC34A"
BLUEBLK = "#2E3A6B"


def g(tr, inner):
    return '<g transform="%s">%s</g>' % (tr, inner)


def leafy(cx, cy, l=14, w=6, ang=0, fill=LEAF, sw=1.8):
    """A leaf from (cx, cy) pointing at angle ang (degrees), with a midrib."""
    return g("translate(%s %s) rotate(%s)" % (cx, cy, ang),
             path("M0 0Q%s %s %s 0Q%s %s 0 0Z" % (l / 2, -w, l, l / 2, w), fill=fill, sw=sw) +
             path("M1 0H%s" % (l - 3), sw=1))


def sprout(x, base, h, fill=LEAF, leaf=11):
    return (path("M%s %sV%s" % (x, base, base - h), stroke=GREEN, sw=2.6) +
            leafy(x, base - h * 0.55, leaf, 5, -35, fill) + leafy(x, base - h * 0.75, leaf, 5, 215, fill))


def sun(cx, cy, r=6, rays=8, ray=4):
    out = ""
    for i in range(rays):
        t = i * 2 * math.pi / rays
        out += line(round(cx + (r + 2.5) * math.cos(t), 1), round(cy + (r + 2.5) * math.sin(t), 1),
                    round(cx + (r + 2.5 + ray) * math.cos(t), 1), round(cy + (r + 2.5 + ray) * math.sin(t), 1), stroke=ORANGE, sw=2)
    return out + circ(cx, cy, r, fill=YELLOW, sw=2)


def daisy(cx, cy, r=5, sw=1.4):
    out = "".join(ell(round(cx + r * 0.9 * math.cos(i * math.pi / 4), 1), round(cy + r * 0.9 * math.sin(i * math.pi / 4), 1),
                      r * 0.55, r * 0.3, fill="#FFFFFF", sw=sw * 0.8, tr="rotate(%d %s %s)" % (i * 45, round(cx + r * 0.9 * math.cos(i * math.pi / 4), 1),
                                                                                      round(cy + r * 0.9 * math.sin(i * math.pi / 4), 1)))
                  for i in range(8))
    return out + circ(cx, cy, r * 0.45, fill=YELLOW, sw=sw)


def ladybird(cx, cy, r=7, sw=1.8):
    return (circ(cx, cy - r * 0.95, r * 0.45, fill="currentColor", stroke="none") +
            path("M%s %sA%s %s 0 0 1 %s %sZ" % (cx - r, cy, r, r, cx + r, cy), fill=RED, sw=sw).replace("Z", "Q%s %s %s %sZ" % (cx, cy + r * 0.9, cx - r, cy)) +
            line(cx, cy - r, cx, cy + r * 0.55, sw=sw * 0.7) +
            "".join(circ(cx + dx * r, cy + dy * r, r * 0.16, fill="currentColor", stroke="none")
                    for (dx, dy) in ((-0.45, -0.45), (0.45, -0.45), (-0.5, 0.1), (0.5, 0.1))))


def ladybird_round(cx, cy, r=7, sw=1.8, fill=RED):
    """Seen from above: round body, head, centre line, spots."""
    return (ell(cx, cy - r - 1, r * 0.5, r * 0.38, fill="currentColor", stroke="none") +
            circ(cx, cy, r, fill=fill, sw=sw) + line(cx, cy - r, cx, cy + r, sw=sw * 0.7) +
            "".join(circ(round(cx + dx * r, 1), round(cy + dy * r, 1), round(r * 0.17, 1), fill="currentColor", stroke="none")
                    for (dx, dy) in ((-0.45, -0.35), (0.45, -0.35), (-0.5, 0.3), (0.5, 0.3))))


def mushroom(cx, by, s=1.0, cap=RED):
    w = 12 * s
    h = 9 * s
    return (path("M%s %sV%sQ%s %s %s %sV%sZ" % (cx - 3 * s, by, by - 9 * s, cx, by - 10 * s, cx + 3 * s, by - 9 * s, by), fill=SALT, sw=1.8) +
            path("M%s %sA%s %s 0 0 1 %s %sZ" % (cx - w, by - 8 * s, w, h + 2, cx + w, by - 8 * s), fill=cap, sw=2) +
            circ(cx - 5 * s, by - 13 * s, 1.6 * s, fill="#fff", stroke="none") + circ(cx + 3 * s, by - 15 * s, 1.4 * s, fill="#fff", stroke="none") +
            circ(cx + 7 * s, by - 11 * s, 1.2 * s, fill="#fff", stroke="none"))


def rabbit(x, y, s=1.0, fill="#C9B79C", sw=2):
    """Side view, facing right; (x, y) = middle of the body."""
    return g("translate(%s %s) scale(%s)" % (x, y, s),
             ell(-3, 7, 3, 2.6, fill="#fff", sw=sw / s * 0.8) +
             ell(0, 3, 10, 7.5, fill=fill, sw=sw / s) +
             ell(10, -8, 2.4, 7, fill=fill, sw=sw / s, tr="rotate(-12 10 -8)") +
             ell(14, -8, 2.4, 7, fill=fill, sw=sw / s, tr="rotate(14 14 -8)") +
             circ(12, -1, 5.5, fill=fill, sw=sw / s) +
             circ(14, -2, 1.2, fill="currentColor", stroke="none") + circ(17.2, 0, 0.9, fill=PINK, stroke="none") +
             ell(-10, 2, 2.6, 2.6, fill="#fff", sw=sw / s * 0.8))


def fox_head(cx, cy, s=1.0, sw=2):
    return g("translate(%s %s) scale(%s)" % (cx, cy, s),
             path("M-14 -12L-8 -2L0 -4L8 -2L14 -12L16 2Q10 14 0 18Q-10 14 -16 2Z", fill=ORANGE, sw=sw / s) +
             path("M-16 2Q-10 6 -6 6L0 18Q-10 14 -16 2ZM16 2Q10 6 6 6L0 18Q10 14 16 2Z", fill="#fff", sw=sw / s * 0.7) +
             path("M-12 -9L-9 -3L-7 -6ZM12 -9L9 -3L7 -6Z", fill="currentColor", stroke="none", op=0.6) +
             circ(-6, 1, 1.6, fill="currentColor", stroke="none") + circ(6, 1, 1.6, fill="currentColor", stroke="none") +
             circ(0, 15.5, 2, fill="currentColor", stroke="none"))


def moth(cx, cy, s=1.0, fill=SALT, sw=1.6):
    return g("translate(%s %s) scale(%s)" % (cx, cy, s),
             path("M0 -2L-12 -8Q-15 2 -9 6L0 2Z", fill=fill, sw=sw / s) + path("M0 -2L12 -8Q15 2 9 6L0 2Z", fill=fill, sw=sw / s) +
             ell(0, 0, 1.8, 7, fill=fill, sw=sw / s) + path("M-1 -7L-4 -11M1 -7L4 -11", sw=1.2 / s))


def bird(cx, cy, s=1.0, fill=IRON, sw=2):
    """Simple flying bird of prey seen from below."""
    return g("translate(%s %s) scale(%s)" % (cx, cy, s),
             path("M0 -4Q-8 -8 -20 -4Q-12 0 -4 4L-3 10L0 8L3 10L4 4Q12 0 20 -4Q8 -8 0 -4Z", fill=fill, sw=sw / s) +
             circ(0, -5, 3.2, fill=fill, sw=sw / s) + path("M-1 -3L0 0L1 -3", fill=YELLOW, sw=1 / s))


def finch(cx, cy, beak=1.0, fill=SAND, sw=2):
    """Finch head facing right with a beak of relative size beak."""
    b = beak
    return (path("M%s %sL%s %sL%s %sZ" % (cx + 7, cy - 4 * b, cx + 7 + 9 * b, cy + 0.5, cx + 7, cy + 4 * b), fill=YELLOW, sw=sw * 0.8) +
            circ(cx, cy, 9, fill=fill, sw=sw) + circ(cx + 3, cy - 2.5, 1.6, fill="currentColor", stroke="none"))


def bacterium(cx, cy, l=18, w=8, ang=0, fill=GREEN, sw=1.8, tail=True):
    inner = rect(-l / 2, -w / 2, l, w, rx=w / 2, fill=fill, sw=sw)
    if tail:
        inner += path("M%s 0q3 -3 6 0t6 0" % (l / 2), sw=1.3)
    return g("translate(%s %s) rotate(%s)" % (cx, cy, ang), inner)


def tube(x, top=8, bottom=54, w=12, level=None, liquid=WATER, op=0.75, sw=None):
    """Test tube; x is the left edge."""
    out = ""
    r = w / 2
    if level is not None:
        out += path("M%s %sV%sa%s %s 0 0 0 %s 0V%sZ" % (x + 1.2, level, bottom - r, r - 1.2, r - 1.2, w - 2.4, level), fill=liquid, stroke="none", op=op)
    out += path("M%s %sV%sa%s %s 0 0 0 %s 0V%s" % (x, top, bottom - r, r, r, w, top), sw=sw)
    out += line(x - 2, top, x + w + 2, top, sw=sw)
    return out


def heart(cx, cy, s=1.0, fill=RED, sw=2.2):
    return g("translate(%s %s) scale(%s)" % (cx, cy, s),
             path("M0 10C-12 2-16-4-14-9-12-14-4-15 0-8 4-15 12-14 14-9 16-4 12 2 0 10Z", fill=fill, sw=sw / s))


def axes(x0=8, y0=56, x1=60, y1=6, sw=2.4):
    return path("M%s %sV%sH%s" % (x0, y1, y0, x1), sw=sw)


def hexring(cx, cy, r, fill=YELLOW, sw=2.2, op=None):
    pts = ["%s %s" % (round(cx + r * math.cos(math.pi / 6 + i * math.pi / 3), 1), round(cy + r * math.sin(math.pi / 6 + i * math.pi / 3), 1)) for i in range(6)]
    return path("M" + "L".join(pts) + "Z", fill=fill, sw=sw, op=op)


def enzyme_shape(cx, cy, fill=PURPLE, sw=2.2, broken=False):
    """Enzyme blob with a V notch (active site) open to the upper right."""
    if broken:
        return path("M%s %sq8 -10 16 -2t10 10 -6 14 -18 4 -6 -16z" % (cx - 14, cy - 2), fill=fill, sw=sw)
    return path("M%s %sl8 8 8 -8a18 18 0 1 1 -16 0z" % (cx - 8, cy - 16), fill=fill, sw=sw, tr=None)


def chromo(x, y, h=40, w=9, bands=(), fill=PURPLE, sw=2):
    out = rect(x, y, w, h, rx=w / 2, fill=fill, sw=sw, op=0.9)
    for (by, c) in bands:
        out += rect(x + 0.6, y + by, w - 1.2, 4, fill=c, stroke="none")
    return out


def xchromo(cx, cy, s=1.0, fill=PURPLE, sw=2):
    return g("translate(%s %s) scale(%s)" % (cx, cy, s),
             path("M-3 -1C-8 -10 -12 -16 -10 -18S-4 -14 0 -4C4 -14 8 -20 10 -18S8 -10 3 -1C8 8 12 16 10 18S4 14 0 4C-4 14 -8 20 -10 18S-8 8 -3 -1Z",
                  fill=fill, sw=sw / s) + circ(0, 0, 2.4, fill="currentColor", stroke="none"))


def person(cx, top, s=1.0, fill=SKY, sw=2.2):
    return g("translate(%s %s) scale(%s)" % (cx, top, s),
             circ(0, 6, 6, fill=fill, sw=sw / s) + path("M-11 30V22a11 9 0 0 1 22 0V30Z", fill=fill, sw=sw / s))


def helix(x0=8, x1=56, cy=32, amp=12, c1=PURPLE, c2=WATER, rungs=True, mut=None):
    out = ""
    n = 48
    pa, pb = [], []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        t = (x - x0) / (x1 - x0) * 2 * math.pi * 1.5
        pa.append("%s %s" % (round(x, 1), round(cy + amp * math.sin(t), 1)))
        pb.append("%s %s" % (round(x, 1), round(cy - amp * math.sin(t), 1)))
    if rungs:
        cols = [ORANGE, GREEN, YELLOW, RED]
        for k in range(11):
            x = x0 + 3 + k * (x1 - x0 - 6) / 10
            t = (x - x0) / (x1 - x0) * 2 * math.pi * 1.5
            ya, yb = cy + amp * math.sin(t), cy - amp * math.sin(t)
            if abs(ya - yb) < 4:
                continue
            c = (cols[k % 4] if mut is None else IRON) if mut != k else RED
            out += line(round(x, 1), round(ya, 1), round(x, 1), round(yb, 1), stroke=c, sw=3 if mut != k else 4)
            if mut == k:
                out += circ(round(x, 1), round((ya + yb) / 2, 1), 9, stroke=YELLOW, sw=2.6)
    out += path("M" + "L".join(pa), stroke=c1, sw=3.2) + path("M" + "L".join(pb), stroke=c2, sw=3.2)
    return out


def pea_plant(x, base, h, sw=2.4, flower=PINK):
    out = path("M%s %sV%s" % (x, base, base - h), stroke=GREEN, sw=sw)
    for i, yy in enumerate(range(int(base - 6), int(base - h + 2), -9)):
        out += leafy(x, yy, 9, 4, -30 if i % 2 == 0 else 210, LEAF, 1.4)
    out += circ(x, base - h - 2, 3.2, fill=flower, sw=1.4)
    return out


def bar(x, base, h, w=9, fill=WATER, sw=1.8):
    return rect(x, base - h, w, h, fill=fill, sw=sw)


def frame_quadrat(x, y, s, n=4, sw=2.6, fill=None):
    out = ""
    if fill:
        out += rect(x, y, s, s, fill=fill, stroke="none", op=0.35)
    for i in range(1, n):
        out += line(x + s * i / n, y, x + s * i / n, y + s, sw=1.2) + line(x, y + s * i / n, x + s, y + s * i / n, sw=1.2)
    return out + rect(x, y, s, s, rx=1, sw=sw, stroke=ORANGE)


def potato(cx, cy, rx=14, ry=10, sw=2):
    return (ell(cx, cy, rx, ry, fill=SAND, sw=sw) + circ(cx - rx * 0.4, cy - ry * 0.3, 1, fill="currentColor", stroke="none", op=0.5) +
            circ(cx + rx * 0.45, cy + ry * 0.2, 1, fill="currentColor", stroke="none", op=0.5))


def bubbles(pts, fill="#fff", sw=1.4):
    return "".join(circ(x, y, r, fill=fill, sw=sw, op=0.85) for (x, y, r) in pts)


def seed(cx, cy, rx=8, ry=5.5, ang=-20, fill=SAND, sw=2):
    return ell(cx, cy, rx, ry, fill=fill, sw=sw, tr="rotate(%s %s %s)" % (ang, cx, cy))


def badge(cx, cy, s, fill=YELLOW, size=11, r=8, col="#1B1B1B"):
    return circ(cx, cy, r, fill=fill, sw=1.8) + text(cx, cy + size * 0.36, s, size=size, fill=col)


def lens(cx, cy, r=10, fill=SKY):
    return circ(cx, cy, r, fill=fill, op=0.3) + circ(cx, cy, r, sw=2.8) + line(cx + r * 0.7, cy + r * 0.7, cx + r * 1.5, cy + r * 1.5, sw=5)


# ======================= ecosystems =======================
P["ecosystem"] = svg(path("M4 40Q20 34 34 38T60 36V58H4Z", fill=GREEN, op=0.55, sw=2) + sun(14, 14, 5, ray=3) +
                     ell(18, 48, 9, 3.5, fill=WATER, op=0.9, sw=1.8) +
                     rect(45, 26, 4, 14, fill=BARK, sw=1.8) + circ(47, 20, 10, fill=LEAF, sw=2) +
                     path("M30 40v-5M33 40v-7M36 40v-5", stroke=GREEN, sw=2) + rabbit(34, 50, 0.45))
P["organism"] = svg(leafy(6, 52, 50, 16, -40, LEAF, 2.2) + ladybird_round(36, 30, 12, 2.2))
P["habitat"] = svg(ell(32, 46, 27, 12, fill=WATER, op=0.55) + ell(32, 46, 27, 12) +
                   path("M10 44V20M14 44V26M54 44V18M50 44V24", stroke=GREEN, sw=2.4) +
                   ell(10, 18, 2, 5, fill=BARK, sw=1.4) + ell(54, 16, 2, 5, fill=BARK, sw=1.4) +
                   ell(32, 44, 11, 6.5, fill=GREEN, sw=2) + circ(26, 37, 3.4, fill=GREEN, sw=1.8) + circ(38, 37, 3.4, fill=GREEN, sw=1.8) +
                   circ(26, 37, 1.3, fill="currentColor", stroke="none") + circ(38, 37, 1.3, fill="currentColor", stroke="none") +
                   path("M28 46q4 2.5 8 0", sw=1.6))
P["species"] = svg("".join(path("M%s 58V40" % x, stroke=GREEN, sw=2.2) + daisy(x, 30 + d, 9) for (x, d) in ((12, 2), (32, -4), (52, 2))) +
                   path("M4 58H60", sw=2))
P["biodiversity"] = svg(rect(4, 4, 27, 27, rx=6, fill=LEAF, op=0.3, sw=2) + rect(33, 4, 27, 27, rx=6, fill=YELLOW, op=0.3, sw=2) +
                        rect(4, 33, 27, 27, rx=6, fill=ORANGE, op=0.25, sw=2) + rect(33, 33, 27, 27, rx=6, fill=SKY, op=0.3, sw=2) +
                        daisy(17.5, 17.5, 8) + ladybird_round(46.5, 19, 7.5) + mushroom(17.5, 55, 0.8) +
                        ell(46.5, 47, 9, 5, fill=SAND, sw=1.8) + path("M46.5 47m-5 0a5 4 0 1 1 5 4", sw=1.4) +
                        path("M55 45l3-5M53 44l1-5", sw=1.3))
P["species-richness"] = svg(frame_quadrat(4, 4, 46, 2, fill=LEAF) + daisy(15.5, 15.5, 7) + ladybird_round(38.5, 16.5, 6) +
                            mushroom(15.5, 44, 0.65) + path("M34 44v-10M38 44v-13M42 44v-9", stroke=GREEN, sw=2.2) +
                            badge(54, 54, "4", fill=YELLOW, size=12, r=9))
P["diversity-index"] = svg(path("M8 44A24 24 0 0 1 56 44", sw=3) + path("M8 44A24 24 0 0 1 20 23.2", stroke=RED, sw=6) +
                           path("M20 23.2A24 24 0 0 1 44 23.2", stroke=YELLOW, sw=6) + path("M44 23.2A24 24 0 0 1 56 44", stroke=GREEN, sw=6) +
                           line(32, 44, 47, 30, sw=3) + circ(32, 44, 3.5, fill="currentColor") +
                           text(8, 58, "0", size=10) + text(56, 58, "1", size=10) + text(32, 60, "D", size=12, italic=True))
P["quadrat"] = svg(path("M2 48Q16 44 32 47T62 46V62H2Z", fill=GREEN, op=0.45, stroke="none") +
                   path("M10 56V30M26 56V30", sw=1.4) +
                   path("M8 30L40 22L58 34L26 44Z", fill=LEAF, op=0.35, stroke="none") +
                   path("M16 28L34 40M24 26L42 38M32 24L50 36M17.5 35L49 26.5M21 39.5L53 30.5", stroke=ORANGE, sw=1.2) +
                   path("M8 30L40 22L58 34L26 44Z", stroke=ORANGE, sw=3) + daisy(30, 32, 4) + daisy(44, 31, 3.4))
P["percentage-cover"] = svg("".join(rect(6 + i * 9.6, 6 + j * 9.6, 9.6, 9.6, fill=LEAF if (i < 2 and j < 3) or (i == 2 and j == 0) else "none",
                                         op=0.85, sw=0.9) for i in range(5) for j in range(5)) +
                            rect(6, 6, 48, 48, sw=2.8, stroke=ORANGE) + badge(50, 50, "%", fill=YELLOW, size=11, r=10))
P["food-chain"] = svg(leafy(3, 58, 18, 7, -45, LEAF, 2) + arrow(17, 44, 21, 40, sw=2.4, head=4) +
                      rabbit(29, 34, 0.62) + arrow(39, 24, 43, 20, sw=2.4, head=4) + fox_head(51, 13, 0.6))
P["food-web"] = svg(arrow(14, 48, 14, 39.5, sw=1.8, head=3.5) + arrow(18, 51, 30, 38.5, sw=1.8, head=3.5) + arrow(46, 51, 38, 38.5, sw=1.8, head=3.5) + arrow(50, 48, 50, 39.5, sw=1.8, head=3.5) +
                    arrow(17, 29, 27, 16.5, sw=1.8, head=3.5) + arrow(33.5, 29.5, 32.5, 18.5, sw=1.8, head=3.5) + arrow(47, 29, 37, 16.5, sw=1.8, head=3.5) +
                    circ(14, 54, 5.5, fill=LEAF, sw=2) + circ(50, 54, 5.5, fill=LEAF, sw=2) +
                    circ(14, 33, 5.5, fill=SAND, sw=2) + circ(34, 35, 5.5, fill=SAND, sw=2) + circ(50, 33, 5.5, fill=SAND, sw=2) +
                    circ(32, 11, 6.5, fill=ORANGE, sw=2.2))
P["decomposer"] = svg(path("M4 54Q32 46 60 54V60H4Z", fill=BARK, op=0.75, sw=2) +
                      g("rotate(-15 20 48)", path("M6 48Q20 38 34 48Q20 56 6 48Z", fill=BARK, sw=1.8) + path("M8 48H32", sw=1)) +
                      mushroom(42, 50, 1.25, cap=ORANGE) + mushroom(24, 50, 0.7, cap=ORANGE) +
                      "".join(circ(x, y, 1.1, fill="currentColor", stroke="none", op=0.6) for (x, y) in ((12, 57), (30, 56), (50, 57), (40, 58))))
P["predator"] = svg(fox_head(32, 30, 1.45))
P["prey"] = svg(circ(32, 34, 26, stroke=RED, sw=1.8, ) .replace('stroke-width="1.8"', 'stroke-width="1.8" stroke-dasharray="4 3"') + rabbit(28, 38, 1.05))
P["apex-predator"] = svg(path("M32 6L58 56H6Z", fill=SKY, op=0.25) + path("M19.6 32H44.4M12.9 44.6H51.1", sw=2) +
                         path("M32 6L42.4 26H21.6Z", fill=ORANGE, op=0.9, stroke="none") +
                         path("M32 6L58 56H6Z", sw=2.6) + path("M14.5 46H49.5L56 56H8Z", fill=LEAF, op=0.75, stroke="none") +
                         path("M25.8 27.5L18.6 41.5H45.4L38.2 27.5Z", fill=SAND, op=0.75, stroke="none"))
P["abiotic-factor"] = svg(sun(16, 16, 7, ray=4) +
                          path("M46 6C40 14 38 18 38 22a8 8 0 0 0 16 0c0-4-2-8-8-16Z", fill=WATER, sw=2.2) +
                          thermometer(x=32, top=30, bottom=60, level=40, liquid=RED, ticks=False) +
                          path("M8 52h12M12 46h8M44 50h14", stroke=SKY, sw=2.4))
P["biotic-factor"] = svg(path("M8 48C10 24 28 10 56 8C56 34 40 50 16 54Z", fill=LEAF, sw=2.2) + path("M12 50L44 18", sw=1.4) +
                         circ(50, 34, 6, fill=LEAF, stroke="none") +
                         "".join(circ(x, 46, 4.2, fill=GREEN, sw=1.6) for x in (26, 33, 40)) + circ(47, 45, 5, fill=GREEN, sw=1.8) +
                         circ(48.5, 43.5, 1.2, fill="currentColor", stroke="none") + path("M46 39l-2-4M49 39l1-4", sw=1.3))
P["interdependence"] = svg(path("M16 58V34", stroke=GREEN, sw=2.6) + leafy(16, 48, 10, 4, 210) + daisy(16, 28, 9, 1.6) +
                           g("translate(46 34)", ell(0, 0, 9, 6, fill=YELLOW, sw=2) + path("M-3 -5.5v11M2 -5.5v11", sw=2.2) +
                             ell(-2, -9, 5, 3.5, fill=SKY, op=0.8, sw=1.4) + ell(4, -9, 5, 3.5, fill=SKY, op=0.8, sw=1.4) +
                             circ(9, -1, 1.2, fill="currentColor", stroke="none")) +
                           path("M24 18Q34 6 44 18", stroke=TEAL, sw=2.4) + path("M40.5 13.5l3.5 4.5 1-5.5", stroke=TEAL, sw=2.4) +
                           path("M42 48Q32 60 24 46", stroke=TEAL, sw=2.4) + path("M27.5 50.5l-3.5-4.5-1 5.5", stroke=TEAL, sw=2.4))
P["camouflage"] = svg(rect(4, 4, 56, 56, rx=6, fill="#E7E1CF", sw=2.2) +
                      path("M10 12q6 4 4 10t4 12M28 6q-4 10 2 18t0 22M46 8q4 8 0 16t6 18M54 30q-6 6-2 16", stroke=IRON, sw=1.4) +
                      circ(18, 46, 4, fill=LEAF, op=0.6, stroke="none") + circ(40, 16, 5, fill=LEAF, op=0.5, stroke="none") +
                      moth(22, 22, 1.0, fill="#E7E1CF", sw=1.2) + moth(42, 44, 1.05, fill=SOOT, sw=1.8))
P["producer"] = svg(sun(14, 14, 7, ray=4) + path("M20 22l8 8M24 18l6 6", stroke=YELLOW, sw=2) +
                    path("M8 58H58", sw=2) + path("M40 58V28", stroke=GREEN, sw=3) +
                    leafy(40, 44, 16, 7, -35, LEAF, 2) + leafy(40, 36, 15, 7, 210, LEAF, 2) + leafy(40, 30, 12, 6, -80, LEAF, 2))
P["consumer"] = svg(rabbit(26, 36, 1.2) + leafy(44, 40, 16, 6, 20, LEAF, 2) + path("M8 56H58", sw=2))
P["bio-population"] = svg(ell(32, 32, 28, 26, fill=LEAF, op=0.2) +
                          ell(32, 32, 28, 26).replace('stroke="currentColor"', 'stroke="currentColor" stroke-dasharray="4 3"') +
                          "".join(ladybird_round(x, y, 5.5, 1.6) for (x, y) in ((20, 20), (36, 16), (48, 30), (22, 40), (36, 34), (40, 50), (14, 30))))
P["bio-community"] = svg(ell(32, 32, 28, 26, fill=SKY, op=0.2) +
                         ell(32, 32, 28, 26).replace('stroke="currentColor"', 'stroke="currentColor" stroke-dasharray="4 3"') +
                         daisy(20, 21, 6.5) + ladybird_round(42, 21, 6) + mushroom(22, 50, 0.65) +
                         ell(44, 44, 8, 4.5, fill=SAND, sw=1.6) + path("M44 44m-4 0a4 3.4 0 1 1 4 3.4", sw=1.3) + path("M51 42l3-4", sw=1.3) +
                         path("M32 40v-8M35 40v-10", stroke=GREEN, sw=2))
P["bio-individual"] = svg("".join(ladybird_round(x, y, 5, 1.3).replace('fill="%s"' % RED, 'fill="%s" fill-opacity="0.35"' % RED)
                                  for (x, y) in ((10, 12), (54, 14), (10, 52), (54, 52))) +
                          circ(32, 33, 19, stroke=YELLOW, sw=3) + ladybird_round(32, 34, 11, 2.2))
P["bio-competition"] = svg(sun(32, 11, 6, ray=3) + path("M4 58H60", sw=2) +
                           path("M18 58C18 46 20 38 26 30", stroke=GREEN, sw=2.8) + leafy(26, 30, 11, 5, -60, LEAF) + leafy(20, 44, 10, 4, 200, LEAF) +
                           path("M46 58C46 46 44 38 38 30", stroke=GREEN, sw=2.8) + leafy(38, 30, 11, 5, 240, LEAF) + leafy(44, 44, 10, 4, -20, LEAF) +
                           arrow(26, 26, 30, 20, sw=2, head=3.5) + arrow(38, 26, 34, 20, sw=2, head=3.5))
P["bio-environment"] = svg(circ(32, 32, 26, fill=SKY, op=0.18) + circ(32, 32, 26, sw=2) +
                           ladybird_round(32, 34, 7.5, 1.8) + sun(32, 9, 4, ray=2.5) +
                           path("M8 32C6 28 6 26 6 25a3 3 0 0 1 6 0c0 1 0 3-2 7Z", fill=WATER, sw=1.6).replace("M8 32C6 28 6 26 6 25a3 3 0 0 1 6 0c0 1 0 3-2 7Z", "M9 27c-3 4-3 5-3 6a3 3 0 0 0 6 0c0-1 0-2-3-6Z") +
                           thermometer(x=54, top=24, bottom=42, level=32, liquid=RED, ticks=False).replace('r="7"', 'r="4"') +
                           leafy(26, 56, 12, 5, -10, LEAF, 1.6))
P["adaptation"] = svg(finch(24, 30, 1.6, sw=2.2) + g("translate(0 0)", ell(48, 44, 9, 7, fill=BARK, sw=2) + path("M42 40l12 8", sw=1.4)) +
                      path("M50 26l4-4M54 32h5M46 24v-5", stroke=ORANGE, sw=2.2) + path("M20 39v12M28 39v12M17 51h6M25 51h6", sw=1.8))
P["bio-classify"] = svg(circ(32, 10, 7, fill=YELLOW, sw=2) + text(32, 14, "?", size=11, fill="#1B1B1B") +
                        path("M32 17V26M14 26H50M14 26V34M50 26V34", sw=2.2) +
                        rect(4, 34, 21, 24, rx=4, fill=LEAF, op=0.35, sw=2) + rect(39, 34, 21, 24, rx=4, fill=ORANGE, op=0.3, sw=2) +
                        leafy(8, 50, 13, 5, -40, LEAF, 1.6) + mushroom(49.5, 54, 0.6, cap=ORANGE))
P["bio-suggest"] = svg(path("M14 34a10 10 0 0 1 4-19a13 13 0 0 1 24-4a11 11 0 0 1 12 18a9 9 0 0 1-9 9H20a8 8 0 0 1-6-4Z", fill=SKY, op=0.45) +
                       path("M14 34a10 10 0 0 1 4-19a13 13 0 0 1 24-4a11 11 0 0 1 12 18a9 9 0 0 1-9 9H20a8 8 0 0 1-6-4Z") +
                       circ(16, 46, 3.5, fill=SKY, sw=1.8) + circ(10, 56, 2.4, fill=SKY, sw=1.6) +
                       text(26, 31, "?", size=16) + text(40, 31, "→", size=14))
P["bio-pattern"] = svg("".join((circ(10 + i * 15, 20, 5.5, fill=ORANGE, sw=1.8) if i % 2 == 0 else rect(4.5 + i * 15, 14.5, 11, 11, rx=2, fill=WATER, sw=1.8)) for i in range(4)) +
                       "".join((circ(10 + i * 15, 44, 5.5, fill=ORANGE, sw=1.8) if i % 2 == 0 else rect(4.5 + i * 15, 38.5, 11, 11, rx=2, fill=WATER, sw=1.8)) for i in range(3)) +
                       rect(49, 38.5, 11, 11, rx=2, sw=1.8).replace('stroke-width="1.8"', 'stroke-width="1.8" stroke-dasharray="3 2"') +
                       text(54.5, 48, "?", size=10))
P["bio-record"] = svg(rect(10, 8, 38, 50, rx=4, fill=SALT, op=0.9) + rect(20, 4, 18, 8, rx=2, fill=IRON, sw=2) +
                      line(16, 24, 42, 24, sw=1.6) + line(16, 33, 42, 33, sw=1.6) + line(16, 42, 42, 42, sw=1.6) + line(28, 18, 28, 50, sw=1.6) +
                      text(22, 31, "3", size=7, fill="#1B1B1B") + text(22, 40, "5", size=7, fill="#1B1B1B") +
                      g("rotate(35 48 40)", rect(45, 20, 7, 30, rx=1, fill=YELLOW, sw=2) + path("M45 50l3.5 7 3.5-7Z", fill=SAND, sw=1.6)))
P["bio-impact"] = svg(path("M4 56H60", sw=2) +
                      g("rotate(-28 14 56)", rect(10, 26, 9, 30, rx=1.5, fill=ORANGE, sw=2)) +
                      g("rotate(-14 30 56)", rect(26, 26, 9, 30, rx=1.5, fill=YELLOW, sw=2)) +
                      rect(44, 26, 9, 30, rx=1.5, fill=WATER, sw=2) + path("M6 18q6-8 12-6", sw=2) +
                      arrow(4, 14, 14, 22, stroke=RED, sw=2.4))

# ======================= life processes =======================
P["photosynthesis"] = svg(sun(12, 12, 6, ray=3.5) + arrow(20, 20, 26, 26, stroke=YELLOW, sw=2.4) +
                          path("M16 52C14 34 28 22 52 20C54 40 40 54 16 52Z", fill=LEAF, sw=2.4) + path("M18 50L46 26", sw=1.4) +
                          bubbles(((54, 30, 2.6), (58, 23, 2), (56, 16, 1.6))) + text(42, 9, "CO₂", size=9) + arrow(40, 12, 36, 22, sw=1.6, head=3) + text(62, 46, "O₂", size=10, anchor="end"))
P["bio-glucose"] = svg(hexring(32, 30, 18, fill=YELLOW) + circ(47.6, 21, 4.8, fill=RED, sw=1.8) + text(47.6, 24.3, "O", size=8, fill="#fff") +
                       text(32, 60, "C₆H₁₂O₆", size=10))
P["bio-carbon-dioxide"] = svg(line(14, 28, 50, 28, sw=2) +
                              path("M18 26H46M18 30H46", sw=2) +
                              circ(14, 28, 9, fill=RED, sw=2) + circ(50, 28, 9, fill=RED, sw=2) + circ(32, 28, 10, fill=SOOT, sw=2) +
                              text(14, 32, "O", size=10, fill="#fff") + text(50, 32, "O", size=10, fill="#fff") + text(32, 32, "C", size=11, fill="#fff") +
                              text(32, 56, "CO₂", size=14))
P["bio-oxygen"] = svg(circ(23, 26, 11, fill=RED, sw=2) + circ(41, 26, 11, fill=RED, sw=2) + path("M30 22H34M30 30H34", sw=2) +
                      text(23, 30.5, "O", size=12, fill="#fff") + text(41, 30.5, "O", size=12, fill="#fff") + text(32, 56, "O₂", size=14))
P["bio-chemical-energy"] = svg(hexring(26, 34, 18, fill=YELLOW, op=0.6) + hexring(26, 34, 18, fill="none") +
                               path("M44 6L32 26H40L36 44L54 20H45Z", fill=ORANGE, sw=2.2))
P["limiting-factor"] = svg(path("M6 58H60", sw=2.4) + bar(9, 58, 44, 13, YELLOW) + bar(26, 58, 18, 13, RED) + bar(43, 58, 38, 13, WATER) +
                           line(4, 40, 60, 40, stroke=RED, sw=2, dash="4 3"))
P["yeast"] = svg("".join(ell(x, y, rx, ry, fill="#F2D49B", sw=2, tr="rotate(%s %s %s)" % (a_, x, y))
                         for (x, y, rx, ry, a_) in ((22, 26, 11, 8.5, -15), (40, 40, 11, 8.5, 20), (20, 47, 8, 6.5, 10))) +
                 ell(47.5, 22, 6, 5, fill="#F2D49B", sw=2) +
                 ell(31, 20, 3.5, 3, fill="#F2D49B", sw=1.8) +
                 circ(22, 26, 3, fill=PURPLE, op=0.6, sw=1.2) + circ(40, 40, 3, fill=PURPLE, op=0.6, sw=1.2) + circ(20, 47, 2.4, fill=PURPLE, op=0.6, sw=1.2))
P["enzyme"] = svg(enzyme_shape(30, 36) +
                  g("translate(30 4)", path("M-6 0L6 0L0 9Z", fill=ORANGE, sw=2)))
P["catalase"] = svg(tube(16, 6, 58, 16, level=26, liquid=WATER, op=0.45) + rect(19, 44, 10, 8, rx=2, fill=SAND, sw=1.8) +
                    bubbles(((22, 38, 2.2), (27, 33, 1.8), (21, 30, 1.6), (25, 27, 1.4), (26, 40, 1.4))) +
                    potato(46, 44, 12, 9) + text(46, 22, "O₂", size=12))
P["substrate"] = svg(enzyme_shape(30, 38, fill=PURPLE).replace('fill-opacity', 'fill-opacity') +
                     g("translate(30 13)", path("M-7 0L7 0L0 10.5Z", fill=ORANGE, sw=2.4)) +
                     arrow(54, 6, 40, 12, stroke=ORANGE, sw=2.4))
P["active-site"] = svg(enzyme_shape(30, 38) + path("M22 22l8 8 8-8", stroke=YELLOW, sw=4.5) +
                       circ(30, 26, 11, stroke=YELLOW, sw=1.8).replace('stroke-width="1.8"', 'stroke-width="1.8" stroke-dasharray="3 2"') +
                       arrow(56, 8, 42, 18, stroke=ORANGE, sw=2.4))
P["denature"] = svg(enzyme_shape(26, 38, broken=True) + g("translate(46 14)", path("M-6 0L6 0L0 9Z", fill=ORANGE, sw=2)) +
                    path("M38 28l6 6M44 28l-6 6", stroke=RED, sw=2.6) + fire(14, 20, 14))
P["optimum-temperature"] = svg(axes() + path("M10 52C22 50 30 14 40 14C46 14 48 40 56 52", stroke=RED, sw=3) +
                               line(40, 14, 40, 56, sw=1.8, dash="3 3") + circ(40, 14, 3.5, fill=YELLOW, sw=1.8) + text(40, 63, "°C", size=7))
P["pulse"] = svg(path("M4 34H16L21 22L27 48L33 12L38 40L42 34H60", stroke=RED, sw=3) + circ(60, 34, 2.6, fill=RED, stroke="none"))
P["heart-rate"] = svg(heart(32, 24, 1.7) + path("M14 24H24L27 18L31 30L34 22L36 24H50", stroke="#fff", sw=2.2) + text(32, 60, "bpm", size=12))
P["bio-starch"] = svg(ell(30, 40, 24, 16, fill=SAND, sw=2.2) + path("M14 40c4-8 10-6 14-2s10 6 16-2", fill=BLUEBLK, op=0) +
                      ell(30, 42, 11, 7, fill=BLUEBLK, sw=1.4) +
                      path("M44 4h8v6h-8z", fill=IRON, sw=1.8) + path("M45 10h6l-1 14h-4z", fill=ORANGE, sw=1.6) +
                      path("M48 27c-1.3 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.7-2-2-4z", fill=ORANGE, sw=1.2))
P["bio-protein"] = svg(path("M12 30c-4-12 8-22 20-18 8-6 22 0 20 12 8 6 2 22-10 20-6 8-20 8-24 0-10 0-12-10-6-14z", fill="#FFFFFF", sw=2.2) +
                       circ(32, 32, 9, fill=YELLOW, sw=2.2) + circ(29, 29, 2.4, fill="#fff", stroke="none", op=0.8))
P["bio-reagent"] = svg(rect(16, 26, 32, 32, rx=6, fill=SKY, op=0.5, sw=2.4) + rect(16, 26, 32, 32, rx=6) +
                       path("M26 26V18H38V26", sw=2.2) + rect(27, 4, 10, 14, rx=4, fill=IRON, sw=2) + rect(21, 36, 22, 12, rx=2, fill="#fff", sw=1.6) +
                       line(25, 42, 39, 42, sw=1.6))
P["iodine-solution"] = svg(rect(8, 28, 26, 30, rx=5, fill="#C8742B", op=0.85, sw=2.4) + path("M15 28V20H27V28", sw=2.2) +
                           rect(16, 6, 10, 14, rx=4, fill=IRON, sw=2) + rect(13, 38, 16, 10, rx=2, fill="#fff", sw=1.4) + text(21, 46, "I₂", size=8, fill="#1B1B1B") +
                           ell(48, 46, 12, 8, fill=SAND, sw=2) + ell(48, 46, 6, 4, fill=BLUEBLK, sw=1.2) +
                           path("M48 22c-1.6 2.4-2.4 3.6-2.4 4.8a2.4 2.4 0 0 0 4.8 0c0-1.2-.8-2.4-2.4-4.8z", fill="#C8742B", sw=1.2))
P["benedicts-reagent"] = svg(tube(6, 8, 56, 13, level=30, liquid="#3D7FE0", op=0.85) + tube(25.5, 8, 56, 13, level=30, liquid="#7FB43A", op=0.85) +
                             tube(45, 8, 56, 13, level=30, liquid=BRICK, op=0.95))
P["germination"] = svg(path("M4 46H60", sw=2) + path("M4 46H60V60H4Z", fill=SAND, op=0.35, stroke="none") +
                       seed(32, 42, 9, 6, 0, SAND) + path("M32 47C32 52 28 56 30 60", stroke=BARK, sw=2.4) +
                       path("M30 53l-4 2M31 57l4 1", stroke=BARK, sw=1.4) +
                       path("M32 36C32 28 32 22 32 16", stroke=GREEN, sw=2.6) + leafy(32, 17, 11, 5, -40, LEAF) + leafy(32, 17, 11, 5, 220, LEAF))
P["respiration"] = svg(cell_animal(28, 34, extra=ell(18, 40, 4.5, 2.6, fill=ORANGE, sw=1.3) + ell(38, 44, 4.5, 2.6, fill=ORANGE, sw=1.3)) +
                       hexring(8, 12, 6, fill=YELLOW, sw=1.8) + arrow(13, 16, 19, 21, sw=2, head=3.5) +
                       path("M54 30L46 42H51L48 52L58 38H53Z", fill=YELLOW, sw=2))
P["bio-sugar"] = svg("".join(g("translate(%s %s)" % (x, y), path("M0 6L10 0L20 6L10 12Z", fill="#FFFFFF", sw=1.8) +
                                path("M0 6V18L10 24V12Z", fill=SALT, sw=1.8) + path("M20 6V18L10 24V12Z", fill="#DCE3EA", sw=1.8))
                             for (x, y) in ((8, 32), (28, 32), (18, 14))))
P["bio-fat"] = svg(path("M28 6C18 22 12 30 12 40a16 16 0 0 0 32 0c0-10-6-18-16-34Z", fill=YELLOW, sw=2.4) +
                   path("M20 40a8 8 0 0 0 6 8", stroke="#fff", sw=2.6) + tube(46, 18, 58, 11, level=36, liquid="#F4F4F4", op=0.95))
P["bio-positive"] = svg(tube(14, 8, 58, 16, level=24, liquid=BLUEBLK, op=0.9) + circ(46, 22, 13, fill=GREEN, sw=2.2) +
                        path("M40 22l4.5 4.5 8-8.5", stroke="#fff", sw=3.4))
P["bio-control"] = svg(tube(8, 10, 54, 14, level=26, liquid=YELLOW, op=0.55) + bubbles(((14, 40, 2), (18, 34, 1.6), (13, 31, 1.4))) +
                       tube(40, 10, 54, 14, level=26, liquid=YELLOW, op=0.55) +
                       rect(34, 4, 26, 56, rx=6, stroke=TEAL, sw=2.2).replace('stroke-width="2.2"', 'stroke-width="2.2" stroke-dasharray="4 3"') +
                       text(29, 36, "vs", size=9))
P["resting-heart-rate"] = svg(path("M10 60V46H30V60M10 46V24", sw=2.6) + circ(22, 14, 5.5, fill=SKY, sw=2) +
                              path("M22 20V36H36V52", stroke=SKY, sw=5) + path("M22 26L32 32", stroke=SKY, sw=4) +
                              heart(48, 20, 0.75) + text(48, 42, "60", size=10))
P["bio-recovery"] = svg(axes() + rect(12, 8, 14, 48, fill=ORANGE, op=0.2, stroke="none") +
                        path("M10 46H12C14 46 16 14 24 14C32 14 36 44 56 46", stroke=RED, sw=3) + line(10, 46, 60, 46, sw=1.6, dash="3 3") +
                        arrow(36, 22, 44, 34, stroke=TEAL, sw=2.2))
P["shoot"] = svg(path("M4 44H60V60H4Z", fill=SAND, op=0.35, stroke="none") + path("M4 44H60", sw=2) +
                 seed(28, 44, 7, 5, 0, SAND) + path("M28 49v8", stroke=BARK, sw=2.2) +
                 path("M28 39C28 30 30 24 30 16", stroke=GREEN, sw=3.4) + leafy(30, 17, 12, 5.5, -40, LEAF, 2) + leafy(30, 17, 12, 5.5, 220, LEAF, 2) +
                 arrow(56, 10, 40, 20, stroke=ORANGE, sw=2.4))
P["bio-hypothesis"] = svg(rect(4, 10, 22, 18, rx=4, fill=SKY, op=0.5, sw=2) + text(15, 23, "if", size=11, italic=True) +
                          arrow(27, 19, 36, 19, sw=2.2, head=4) + rect(37, 10, 23, 18, rx=4, fill=ORANGE, op=0.4, sw=2) + text(48.5, 23, "then", size=8.5, italic=True) +
                          path("M24 46a8 8 0 1 1 16 0c0 3-2 4-3 6v3H27v-3c-1-2-3-3-3-6Z", fill=YELLOW, sw=2) + line(28, 59, 36, 59, sw=2) +
                          path("M15 38l-3-3M49 38l3-3", sw=1.6))
P["bio-trend"] = svg(axes() + "".join(circ(x, y, 2.6, fill=WATER, sw=1.4) for (x, y) in ((16, 48), (24, 44), (32, 36), (40, 32), (48, 22))) +
                     arrow(12, 52, 56, 14, stroke=ORANGE, sw=2.6, head=6))
P["bio-interpret"] = svg(axes(4, 52, 50, 6, sw=2.2) + path("M8 46L18 36L28 40L40 16", stroke=WATER, sw=2.6) +
                         lens(40, 38, 10) + path("M36 38h8", stroke=ORANGE, sw=2))
P["bio-conclusion"] = svg(rect(10, 4, 44, 56, rx=4, fill=SALT, op=0.6) + line(18, 14, 46, 14, sw=1.8) + line(18, 22, 42, 22, sw=1.8) +
                          line(18, 30, 46, 30, sw=1.8) + rect(15, 38, 34, 16, rx=3, fill=YELLOW, op=0.7, sw=2) +
                          path("M21 46l4 4 8-9", stroke=GREEN, sw=3) + line(36, 46, 44, 46, sw=1.8))

# ======================= genetics and evolution =======================
P["dna"] = svg(helix())
P["chromosome"] = svg(xchromo(32, 32, 1.45))
P["gene"] = svg(chromo(26, 6, 52, 12, bands=((8, WATER), (16, YELLOW), (34, GREEN), (44, WATER)), fill=PURPLE) +
                rect(24, 26, 16, 8, rx=2, fill=ORANGE, sw=2.2) + arrow(56, 22, 44, 29, stroke=ORANGE, sw=2.4))
P["allele"] = svg(chromo(14, 6, 52, 11, bands=((10, YELLOW),), fill=PURPLE) + chromo(39, 6, 52, 11, bands=((10, YELLOW),), fill=PINK) +
                  rect(12.5, 28, 14, 7, rx=2, fill=ORANGE, sw=2) + rect(37.5, 28, 14, 7, rx=2, fill=WATER, sw=2) +
                  text(7, 34, "T", size=10) + text(57, 34, "t", size=10))
P["genotype"] = svg(tile(6, 16, 24, 30, "T", ORANGE, 20) + tile(34, 16, 24, 30, "t", WATER, 20))
P["phenotype"] = svg(path("M4 58H60", sw=2) + pea_plant(20, 58, 40) + pea_plant(46, 58, 16) +
                     path("M30 8Q40 0 50 8Q40 16 30 8Z", fill=SALT, sw=1.8) + circ(40, 8, 3, fill=TEAL, sw=1.2))
P["recessive"] = svg(tile(6, 6, 22, 24, "t", WATER, 16) + tile(32, 6, 22, 24, "t", WATER, 16) + path("M4 60H60", sw=2) + pea_plant(30, 60, 16))
P["homozygous"] = svg(tile(3, 18, 22, 28, "T", ORANGE, 18) + tile(39, 18, 22, 28, "T", ORANGE, 18) + text(32, 37, "=", size=14))
P["heterozygous"] = svg(tile(3, 18, 22, 28, "T", ORANGE, 18) + tile(39, 18, 22, 28, "t", WATER, 18) + text(32, 37, "≠", size=14))
P["punnett-square"] = svg(rect(18, 18, 40, 40, sw=2.2) + line(38, 18, 38, 58, sw=2) + line(18, 38, 58, 38, sw=2) +
                          rect(18.5, 18.5, 19, 19, fill=ORANGE, op=0.35, stroke="none") + rect(38.5, 18.5, 19, 19, fill=ORANGE, op=0.35, stroke="none") +
                          rect(18.5, 38.5, 19, 19, fill=ORANGE, op=0.35, stroke="none") + rect(38.5, 38.5, 19, 19, fill=WATER, op=0.45, stroke="none") +
                          text(28, 13, "T", size=10) + text(48, 13, "t", size=10) + text(10, 32, "T", size=10) + text(10, 52, "t", size=10) +
                          text(28, 32, "TT", size=8.5) + text(48, 32, "Tt", size=8.5) + text(28, 52, "Tt", size=8.5) + text(48, 52, "tt", size=8.5))
P["offspring"] = svg(circ(18, 14, 8, fill=PINK, sw=2) + circ(46, 14, 8, fill=WATER, sw=2) + path("M26 14H38M32 14V30M14 30H50M14 30V38M32 30V38M50 30V38", sw=2) +
                     circ(14, 46, 6, fill=PURPLE, sw=1.8) + circ(32, 46, 6, fill=PINK, sw=1.8) + circ(50, 46, 6, fill=WATER, sw=1.8))
P["mutation"] = svg(helix(mut=5))
P["natural-selection"] = svg(rect(4, 4, 56, 56, rx=6, fill=SOOT, op=0.9, sw=2.2) +
                             path("M14 8q-4 12 2 22t-2 26M46 6q6 14 0 26t4 24", stroke="#2B2F36", sw=2) +
                             moth(20, 22, 1.0, fill="#E7E1CF", sw=1.8) + path("M12 14l16 16M28 14L12 30", stroke=RED, sw=3) +
                             moth(42, 44, 1.05, fill="#3A3F49", sw=1.2) + circ(42, 44, 15, stroke=GREEN, sw=2.2))
P["selection-pressure"] = svg(bird(32, 16, 1.25) + arrow(32, 30, 32, 40, stroke=RED, sw=2.4) +
                              rect(4, 44, 56, 16, rx=3, fill=BARK, op=0.6, sw=2) + moth(18, 51, 0.7, fill="#E7E1CF") + moth(46, 51, 0.7, fill=SOOT))
P["evolution"] = svg(moth(12, 22, 0.75, fill="#E7E1CF") + arrow(22, 22, 26, 22, sw=1.8, head=3) + moth(36, 22, 0.75, fill="#A9A79E") +
                     arrow(46, 22, 50, 22, sw=1.8, head=3) + moth(56, 22, 0.75, fill=SOOT) +
                     path("M6 44H58", sw=2.2) + path("M52 39l6 5-6 5", sw=2.2) +
                     "".join(line(6 + i * 13, 40, 6 + i * 13, 48, sw=1.6) for i in range(4)))
P["bacteria"] = svg(bacterium(22, 20, 22, 10, -20, GREEN) + bacterium(42, 34, 22, 10, 30, LEAF) + bacterium(20, 46, 20, 9, 10, TEAL, tail=False))
P["antibiotic"] = svg(g("rotate(-35 32 32)", path("M12 24h20v16H12a8 8 0 0 1 0-16Z", fill=RED, sw=2.4) +
                        path("M32 24h20a8 8 0 0 1 0 16H32Z", fill="#FFFFFF", sw=2.4) + path("M15 28h8", stroke="#fff", sw=2)))
P["genome"] = svg("".join(xchromo(10 + i * 11, 12 + j * 20, 0.38, fill=[PURPLE, PINK, WATER, ORANGE, GREEN][(i + j) % 5], sw=1.6)
                          for i in range(5) for j in range(3)))
P["inherit"] = svg(person(16, 6, 1.0, fill=SKY) + person(48, 22, 0.75, fill=PINK) +
                   path("M24 20Q36 8 44 22", stroke=ORANGE, sw=2.4) + path("M40 18l4 4 1-5", stroke=ORANGE, sw=2.4) +
                   rect(10, 48, 12, 8, rx=2, fill=ORANGE, sw=1.6) + rect(42, 50, 12, 8, rx=2, fill=ORANGE, sw=1.6))
P["trait"] = svg(path("M4 58H60", sw=2) + pea_plant(28, 58, 42) +
                 rect(44, 10, 10, 48, rx=1.5, fill=YELLOW, op=0.85, sw=2) + "".join(line(44, 14 + i * 6, 48 if i % 2 else 50, 14 + i * 6, sw=1.4) for i in range(8)) +
                 arrow(40, 14, 34, 14, stroke=ORANGE, sw=2, head=3.5))
P["dominant"] = svg(tile(6, 18, 30, 38, "T", ORANGE, 26) + tile(42, 34, 16, 22, "t", WATER, 13) +
                    path("M10 16l3-10 5 6 3-8 3 8 5-6 3 10Z", fill=YELLOW, sw=1.8))
P["bio-cross"] = svg(pea_plant(12, 30, 20, flower=PINK) + pea_plant(52, 30, 20, flower="#FFFFFF") + text(32, 24, "×", size=18) +
                     path("M4 30H60", sw=1.8) + arrow(32, 32, 32, 44, sw=2.2) + seed(18, 52, 5, 4, 0, PEA) + seed(32, 54, 5, 4, 0, PEA) + seed(46, 52, 5, 4, 0, PEA))
P["bio-variation"] = svg(finch(12, 18, 0.7) + finch(42, 18, 1.0) + finch(12, 46, 1.25) + finch(42, 46, 1.55))
P["bio-generation"] = svg(circ(24, 9, 5, fill=PINK, sw=1.8) + circ(40, 9, 5, fill=WATER, sw=1.8) + path("M29 9h6M32 9v8M20 17H44M20 17v6M44 17v6", sw=1.8) +
                          circ(20, 28, 5, fill=PURPLE, sw=1.8) + circ(44, 28, 5, fill=PINK, sw=1.8) + path("M20 33v6M44 33v6M10 39H54M10 39v6M28 39v6M36 39v6M54 39v6", sw=1.8) +
                          "".join(circ(x, 50, 4.5, fill=c, sw=1.6) for (x, c) in ((10, WATER), (28, PINK), (36, ORANGE), (54, PURPLE))))
P["survival-of-the-fittest"] = svg(path("M4 40H22L26 30H38L42 40H60V60H4Z", fill=BARK, op=0.6, sw=2.2) +
                                   path("M25 14H39L43 24H21Z", fill=GREEN, sw=2.2) + arrow(32, 25, 32, 29, stroke=GREEN, sw=2.2, head=3) +
                                   circ(52, 14, 7.5, fill=GREEN, sw=1.8) + path("M48.5 14l2.5 2.5 4.5-5", stroke="#fff", sw=2.4) +
                                   circ(12, 18, 7, fill=ORANGE, sw=2) + path("M7 30l8 8M15 30l-8 8", stroke=RED, sw=2.8))
P["antibiotic-resistance"] = svg(bacterium(24, 38, 26, 12, -15, GREEN) +
                                 path("M40 18L54 22V32C54 40 48 45 40 49C32 45 26 40 26 32V22Z", fill=YELLOW, op=0.55, sw=2.2) +
                                 g("rotate(-35 12 12)", path("M4 8h8v8H4a4 4 0 0 1 0-8Z", fill=RED, sw=1.8) + path("M12 8h8a4 4 0 0 1 0 8h-8Z", fill="#FFFFFF", sw=1.8)) +
                                 path("M20 18l4 -6M24 22l6-2", stroke=ORANGE, sw=1.8))
P["carrier"] = svg(person(24, 6, 1.5, fill=SKY) + rect(12, 42, 11, 12, rx=2, fill=ORANGE, sw=1.8) + rect(25, 42, 11, 12, rx=2, fill=WATER, sw=2.6) +
                   text(17.5, 51.5, "T", size=8, fill="#1B1B1B") + text(30.5, 51.5, "t", size=8, fill="#1B1B1B") +
                   arrow(52, 58, 36, 50, stroke=ORANGE, sw=2.2))
P["bio-outline"] = svg(rect(8, 6, 48, 52, rx=4, fill=SALT, op=0.6) +
                       "".join(circ(16, y, 3, fill=c, sw=1.4) + line(24, y, 24 + w, y, sw=2.2) for (y, c, w) in ((18, ORANGE, 24), (32, WATER, 18), (46, GREEN, 22))))
P["bio-discuss"] = svg(speech(4, 6, 34, 24) + text(21, 23, "+", size=16) +
                       path("M26 34H54a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H50l-6 7v-7H26a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6Z", fill=ORANGE, op=0.35) +
                       path("M26 34H54a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H50l-6 7v-7H26a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6Z") + text(40, 51, "−", size=16))
P["bio-justify"] = svg(rect(8, 8, 48, 14, rx=3, fill=YELLOW, op=0.85, sw=2.2) + path("M14 15l3 3 6-6", stroke=GREEN, sw=2.4) + line(28, 15, 48, 15, sw=2) +
                       rect(12, 24, 8, 28, fill=SKY, sw=2) + rect(28, 24, 8, 28, fill=SKY, sw=2) + rect(44, 24, 8, 28, fill=SKY, sw=2) +
                       rect(6, 52, 52, 6, rx=1.5, fill=IRON, op=0.6, sw=2))
P["bio-implication"] = svg(circ(32, 32, 7, fill=PURPLE, sw=2) + arrow(32, 24, 32, 15, sw=2, head=3.5) + arrow(25, 36, 17, 42, sw=2, head=3.5) +
                           arrow(39, 36, 47, 42, sw=2, head=3.5) + heart(32, 8, 0.4) +
                           person(12, 40, 0.5, fill=SKY) + circ(52, 49, 7, fill=YELLOW, sw=2) + text(52, 53, "£", size=10, fill="#1B1B1B"))
