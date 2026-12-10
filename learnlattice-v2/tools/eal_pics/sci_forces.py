"""EAL pictures for the Forces and Motion (fm-*) and Electricity and Magnetism (em-*) units.

Exec'd by tools/gen_eal_pics.py with its helpers (svg, rect, circ, path, line, text, arrow, dot...) and P in scope.
Every name here starts with fm- or em- so it cannot clash with pictures from other units."""

BLUE_S = "#4C8DF0"   # south pole (north is RED), the usual school colours
COPPER = "#D9804A"
WOOD = SAND


def _spring(x, y0, y1, n=6, w=8, sw=None, stroke="currentColor"):
    """Vertical zigzag spring from (x, y0) to (x, y1) with n zigs."""
    h = (y1 - y0 - 4) / float(n)
    d = "M%s %sv2" % (x, y0)
    for i in range(n):
        d += "l%s %s" % (w if i % 2 == 0 else -w, h / 2.0)
        d += "l%s %s" % (-w if i % 2 == 0 else w, h / 2.0)
    d += "v2"
    return path(d, sw=sw, stroke=stroke)


def _hanger(x, y, n=3):
    """Slotted-mass hanger: rod and n discs, top at y."""
    out = line(x, y, x, y + 4, sw=2)
    for i in range(n):
        out += rect(x - 8, y + 4 + i * 5, 16, 5, rx=1.5, fill=IRON, sw=1.6)
    return out


def _axes(x0=10, y0=54, x1=58, y1=6):
    return path("M%s %sV%sH%s" % (x0, y1, y0, x1), sw=2.4)


def _block(x, y, w=22, h=16, fill=WOOD):
    return rect(x, y, w, h, rx=2, fill=fill) + line(x + 4, y + h / 2.0, x + w - 4, y + h / 2.0, sw=1.2)


def _stopwatch(cx, cy, r, hand=(0.5, -0.8)):
    return (rect(cx - 3, cy - r - 6, 6, 4, rx=1, fill=IRON, sw=1.8) + line(cx + r * 0.7, cy - r * 0.7, cx + r * 0.9, cy - r * 0.9, sw=2.2) +
            circ(cx, cy, r, fill=SALT, op=0.3) + line(cx, cy, cx + hand[0] * r * 0.75, cy + hand[1] * r * 0.75, stroke=RED, sw=2.4) +
            circ(cx, cy, 1.8, fill="currentColor", stroke="none"))


def _bob_pend(px, py, bx, by, r=6, fill=ORANGE, op=None, sw=None):
    return line(px, py, bx, by, sw=sw or 2) + circ(bx, by, r, fill=fill, op=op)


def _ball(cx, cy, r=8, fill=LEAF):
    return circ(cx, cy, r, fill=fill) + path("M%s %sq%s %s 0 %s" % (cx - r * 0.55, cy - r * 0.75, r * 0.6, r * 0.75, r * 1.5), sw=1.4)


def _bulb(cx, cy, r=7, lit=True):
    out = ""
    if lit:
        for ang in range(-150, 151, 50):
            import math as _m
            a_ = _m.radians(ang - 90)
            out += line(cx + (r + 3) * _m.cos(a_), cy + (r + 3) * _m.sin(a_), cx + (r + 6) * _m.cos(a_), cy + (r + 6) * _m.sin(a_),
                        stroke=YELLOW, sw=2.2)
    out += circ(cx, cy, r, fill=YELLOW if lit else SALT, op=None if lit else 0.7)
    k = r * 0.62
    out += line(cx - k, cy - k, cx + k, cy + k, sw=1.6) + line(cx - k, cy + k, cx + k, cy - k, sw=1.6)
    return out


def _cell_v(x, y, h=14):
    """Cell symbol in a horizontal wire at x: long thin plate (+) then short thick plate (-)."""
    return (line(x - 3, y - h / 2.0, x - 3, y + h / 2.0, sw=2.2) + line(x + 3, y - h / 4.0, x + 3, y + h / 4.0, sw=4.5))


def _meter(cx, cy, r, letter, fill=SALT):
    return circ(cx, cy, r, fill=fill, op=0.3) + text(cx, cy + r * 0.42, letter, size=r * 1.15)


def _bar_magnet(x, y, w=28, h=12, flip=False, rot=None):
    n_col, s_col = (BLUE_S, RED) if flip else (RED, BLUE_S)
    l_lab, r_lab = ("S", "N") if flip else ("N", "S")
    g = (rect(x, y, w / 2.0, h, fill=n_col, sw=0) + rect(x + w / 2.0, y, w / 2.0, h, fill=s_col, sw=0) +
         rect(x, y, w, h, rx=1.5) +
         text(x + w / 4.0, y + h * 0.78, l_lab, size=h * 0.85, fill="#fff") + text(x + w * 0.75, y + h * 0.78, r_lab, size=h * 0.85, fill="#fff"))
    if rot is not None:
        return '<g transform="rotate(%s %s %s)">%s</g>' % (rot[0], rot[1], rot[2], g)
    return g


def _nail(x0, x1, y, fill=IRON):
    return (path("M%s %sH%sL%s %sL%s %sH%sZ" % (x0, y - 3, x1 - 6, x1, y, x1 - 6, y + 3, x0), fill=fill, sw=1.8) +
            rect(x0 - 3, y - 6, 3, 12, rx=1, fill=fill, sw=1.8))


def _coil(x0, x1, y, n=6, rx=None, ry=9, col=COPPER, sw=2.6):
    step = (x1 - x0) / float(n)
    out = ""
    for i in range(n):
        cx = x0 + step * (i + 0.5)
        out += path("M%s %sQ%s %s %s %s" % (cx - step * 0.45, y + ry, cx, y - ry * 1.6, cx + step * 0.45, y + ry), stroke=col, sw=sw)
    return out


def _paper(x=10, y=4, w=44, h=56):
    return rect(x, y, w, h, rx=4, fill=SALT, op=0.3) + rect(x, y, w, h, rx=4)


def _bulb_icon(cx, cy, s=1.0, fill=YELLOW):
    return (path("M%s %sa%s %s 0 0 0-%s %sv%sh%sv-%sa%s %s 0 0 0-%s-%sz" % (
        cx, cy - 12 * s, 9 * s, 9 * s, 5.5 * s, 16 * s, 4 * s, 11 * s, 4 * s, 9 * s, 9 * s, 5.5 * s, 16 * s), fill=fill, sw=2) +
        line(cx - 4 * s, cy + 12 * s, cx + 4 * s, cy + 12 * s, sw=2))


def _bubble(x, y, w, h, fill=SALT, tail="left"):
    tx = x + 8 if tail == "left" else x + w - 8
    d = "M%s %sh%sa4 4 0 0 1 4 4v%sa4 4 0 0 1-4 4H%sl%s 7v-7H%sa4 4 0 0 1-4-4V%sa4 4 0 0 1 4-4z" % (
        x + 4, y, w - 8, h - 8, tx + (6 if tail == "left" else 0), -6 if tail == "left" else 6, x + 4, y + 4)
    return path(d, fill=fill, op=0.3 if fill == SALT else None)


# ======================= Forces and Motion =======================
P["fm-force"] = svg(line(4, 54, 60, 54, sw=2.4) + _block(32, 30, 24, 24) +
                    path("M6 42h14", stroke=RED, sw=5) + path("M18 33l12 9-12 9z", fill=RED, stroke=RED, sw=2))
P["fm-newton"] = svg(circ(30, 36, 24, fill=YELLOW, op=0.9) + text(30, 46, "N", size=28) +
                     circ(52, 12, 7, fill=RED) + path("M52 5q1-3 4-3", sw=2) + path("M53 6q5-3 7 1q-4 2-7-1z", fill=GREEN, sw=1.5))
P["fm-newtonmeter"] = svg(circ(32, 4, 2.6, sw=2) + rect(22, 7, 20, 34, rx=4, fill=SALT, op=0.3) +
                          "".join(line(25, y, 30 if i % 2 else 28, y, sw=1.5) for i, y in enumerate(range(12, 39, 4))) +
                          rect(30, 24, 10, 3.5, rx=1, fill=RED, stroke="none") + line(32, 41, 32, 49, sw=2) +
                          path("M23 50H41L45 62H19Z", fill=IRON) + text(32, 60, "N", size=9, fill="#fff"))
P["fm-friction"] = svg(path("M4 44" + "l3.5-4 3.5 4" * 8, fill=SAND, sw=2) + rect(4, 44, 56, 6, fill=SAND, op=0.5, stroke="none") +
                       _block(20, 22, 24, 16) + arrow(44, 30, 60, 30, sw=3, head=6) +
                       path("M30 56H10", stroke=RED, sw=4) + path("M14 51l-7 5 7 5z", fill=RED, stroke=RED, sw=1.5))
P["fm-air-resistance"] = svg(arrow(32, 3, 32, 18, stroke=RED, sw=3, head=6) +
                             path("M16 22H48L42 38H22Z", fill=PINK) + path("M22 22l3 16M28 22l1.5 16M36 22l-1.5 16M42 22l-3 16", sw=1.4) +
                             arrow(18, 62, 18, 44, stroke=WATER, sw=3.2, head=6) + arrow(32, 63, 32, 43, stroke=WATER, sw=3.2, head=6) +
                             arrow(46, 62, 46, 44, stroke=WATER, sw=3.2, head=6))
P["fm-gravity"] = svg(circ(32, 78, 34, fill=GREEN, op=0.85) + path("M12 52q8-4 14 0t12 2", stroke=WATER, sw=3) +
                      circ(32, 13, 8, fill=RED) + path("M32 5q1-3 4-4", sw=2) + path("M33 6q6-4 9 0q-5 3-9 0z", fill=LEAF, sw=1.4) +
                      arrow(32, 24, 32, 40, stroke=ORANGE, sw=3.5, head=6))
P["fm-field-strength"] = svg(circ(32, 84, 40, fill=WATER, op=0.85) + path("M8 56q8-4 14-1M40 52q8-2 16 2", stroke=GREEN, sw=3) +
                             rect(20, 4, 24, 14, rx=2, fill=IRON) + text(32, 15, "1 kg", size=8.5, fill="#fff") +
                             arrow(32, 18, 32, 40, stroke=RED, sw=3.5, head=6) + text(52, 33, "9.8", size=9.5) + text(52, 42, "N", size=9.5))
P["fm-weight"] = svg(circ(22, 4, 2.4, sw=2) + rect(15, 7, 14, 22, rx=3, fill=SALT, op=0.3) +
                     "".join(line(18, y, 22, y, sw=1.4) for y in range(11, 27, 4)) + rect(22, 18, 6, 3, rx=1, fill=RED, stroke="none") +
                     line(22, 29, 22, 35, sw=2) + path("M12 36H32L36 50H8Z", fill=IRON) + text(22, 47, "kg", size=8, fill="#fff") +
                     path("M48 20V50", stroke=RED, sw=4.5) + path("M41 46l7 12 7-12z", fill=RED, stroke=RED, sw=1.5) +
                     text(48, 14, "N", size=11))
P["fm-resultant-force"] = svg(_block(22, 8, 20, 18) + arrow(42, 17, 62, 17, sw=3, head=6) + arrow(22, 17, 12, 17, sw=3, head=6) +
                              text(52, 30, "6", size=8) + text(15, 30, "2", size=8) + line(14, 36, 50, 36, sw=1.4, dash="2 2") +
                              path("M12 49H46", stroke=GREEN, sw=6) + path("M44 41l12 8-12 8z", fill=GREEN, stroke=GREEN, sw=2) +
                              text(28, 62, "4 N", size=7.5))
P["fm-balanced-forces"] = svg(line(4, 50, 60, 50, sw=2.4) + _block(22, 24, 20, 26) +
                              path("M22 37H8", stroke=RED, sw=4.5) + path("M11 31l-8 6 8 6z", fill=RED, stroke=RED, sw=1.5) +
                              path("M42 37H56", stroke=RED, sw=4.5) + path("M53 31l8 6-8 6z", fill=RED, stroke=RED, sw=1.5) +
                              path("M26 10h12M26 15h12", stroke=GREEN, sw=3))
P["fm-acceleration"] = svg(line(4, 48, 60, 48, sw=2.4) + "".join(dot(x, 40, 2.2, ORANGE, sw=1.2) for x in (6, 10, 17, 27)) +
                           rect(36, 28, 22, 12, rx=2.5, fill=ORANGE) + circ(41, 43, 3.5, fill=IRON, sw=1.8) + circ(53, 43, 3.5, fill=IRON, sw=1.8) +
                           path("M8 18H44", stroke=GREEN, sw=2) + path("M8 18L44 10V18", fill=GREEN, op=0.6, sw=2) +
                           arrow(46, 14, 58, 14, sw=2.6, head=5))
P["fm-terminal-velocity"] = svg(path("M10 26Q32 0 54 26Q48 22 43 26Q37 21 32 26Q27 21 21 26Q16 22 10 26Z", fill=ORANGE) +
                                path("M11 26L30 42M32 26V42M53 26L34 42", sw=1.4) + circ(32, 45, 3.2, fill=SKY, sw=1.8) +
                                path("M32 48v7M28 51h8M32 55l-3 5M32 55l3 5", sw=2) +
                                arrow(6, 58, 6, 36, stroke=WATER, sw=3, head=6) + arrow(58, 36, 58, 58, stroke=RED, sw=3, head=6))
P["fm-average-speed"] = svg(_stopwatch(20, 26, 13) + text(48, 30, "m/s", size=12) +
                            line(6, 52, 58, 52, sw=2.2) + path("M11 47l-6 5 6 5M53 47l6 5-6 5", sw=2.2) + text(32, 48, "1 m", size=8))
P["fm-light-gate"] = svg(rect(8, 6, 9, 44, rx=2, fill=IRON, op=0.7) + rect(47, 6, 9, 44, rx=2, fill=IRON, op=0.7) +
                         line(17, 16, 47, 16, stroke=RED, sw=2.4, dash="3 2.5") + circ(14, 16, 2.2, fill=RED, stroke="none") +
                         rect(29, 10, 6, 22, rx=1, fill=YELLOW, sw=2) + rect(20, 32, 24, 10, rx=2, fill=ORANGE) +
                         circ(25, 45, 3, fill=IRON, sw=1.6) + circ(39, 45, 3, fill=IRON, sw=1.6) + line(4, 50, 60, 50, sw=2.2) +
                         text(32, 61, "0.01 s", size=8))
P["fm-proportional-graph"] = svg(_axes() + line(10, 54, 54, 10, stroke=GREEN, sw=3.5) +
                                 "".join(dot(x, 64 - x, 2.6, YELLOW, sw=1.4) for x in (20, 30, 40, 50)) + circ(10, 54, 3.6, fill=RED))
P["fm-gradient"] = svg(_axes() + path("M22 46H44V24Z", fill=YELLOW, op=0.6, stroke="none") + line(12, 54, 54, 12, stroke=GREEN, sw=3) +
                       path("M22 46H44", stroke=ORANGE, sw=2.6, dash="3 2") + path("M44 46V24", stroke=RED, sw=2.6, dash="3 2") +
                       text(33, 53, "across", size=6.5, weight=600) + text(50, 38, "up", size=7, weight=600))
P["fm-extension"] = svg(line(4, 4, 60, 4, sw=3) + line(16, 4, 16, 8) + _spring(16, 8, 26, n=5, w=6) + line(10, 26, 22, 26, sw=1.4, dash="2 2") +
                        line(42, 4, 42, 8) + _spring(42, 8, 42, n=6, w=6) + _hanger(42, 42, 2) +
                        line(30, 26, 54, 26, sw=1.4, dash="2 2") + path("M30 26V42", stroke=ORANGE, sw=3) +
                        path("M27 29l3-3 3 3M27 39l3 3 3-3", stroke=ORANGE, sw=2.2) + line(26, 42, 34, 42, stroke=ORANGE, sw=2))
P["fm-spring-constant"] = svg(line(4, 4, 34, 4, sw=3) + line(20, 4, 20, 8) + _spring(20, 8, 44, n=7, w=7) + _hanger(20, 44, 2) +
                              text(48, 30, "k", size=26, italic=True, fill=ORANGE) + text(48, 48, "N/m", size=10))
P["fm-limit-proportionality"] = svg(_axes() + line(10, 54, 34, 30, stroke=GREEN, sw=3.2) + path("M34 30Q42 22 46 6", stroke=ORANGE, sw=3.2) +
                                    line(34, 30, 52, 12, sw=1.6, dash="2.5 2.5") + circ(34, 30, 4.2, fill=RED))
P["fm-stiff"] = svg(line(4, 4, 60, 4, sw=3) + line(18, 4, 18, 8) + _spring(18, 8, 44, n=6, w=6, sw=1.8) + _hanger(18, 44, 2) +
                    line(46, 4, 46, 8) + _spring(46, 8, 22, n=6, w=7, sw=4, stroke=PURPLE) + _hanger(46, 22, 2))
P["fm-load"] = svg(line(10, 4, 54, 4, sw=3) + line(32, 4, 32, 8) + _spring(32, 8, 22, n=4, w=6) +
                   line(32, 22, 32, 26, sw=2) + "".join(rect(22, 26 + i * 6, 20, 6, rx=2, fill=IRON, sw=1.8) for i in range(4)) +
                   arrow(32, 52, 32, 63, stroke=RED, sw=3, head=5))
P["fm-pendulum"] = svg(line(10, 6, 54, 6, sw=3.5) + path("M14 46A34 34 0 0 0 50 46", sw=1.6, dash="2.5 3") +
                       _bob_pend(32, 6, 16, 45, fill=ORANGE, op=0.35, sw=1.4) + _bob_pend(32, 6, 47, 46, fill=ORANGE) + circ(32, 6, 2.4, fill="currentColor"))
P["fm-period"] = svg(line(6, 6, 40, 6, sw=3.5) + _bob_pend(23, 6, 23, 46, r=5.5, fill=ORANGE) + circ(23, 6, 2.2, fill="currentColor") +
                     path("M8 50Q23 60 38 50", stroke=GREEN, sw=2.6) + path("M34 46l4 4-5 2", stroke=GREEN, sw=2.6) +
                     path("M12 54l-4-4 5-2", stroke=GREEN, sw=2.6) + _stopwatch(50, 22, 9, hand=(0.6, -0.7)) + text(50, 46, "s", size=11))
P["fm-kinetic-energy"] = svg(path("M4 24H22M8 33H24M4 42H22", sw=2.6, stroke=SKY) + _ball(38, 33, 13) +
                             path("M56 6L48 18H54L50 28L60 14H54Z", fill=YELLOW, sw=1.8))
P["fm-gpe"] = svg(rect(4, 18, 30, 6, rx=1, fill=WOOD) + line(10, 24, 10, 58, sw=2.4) + _ball(22, 10, 7.5) +
                  line(4, 58, 60, 58, sw=2.4) + path("M46 12V56", stroke=ORANGE, sw=2.6) + path("M42 16l4-4 4 4M42 52l4 4 4-4", stroke=ORANGE, sw=2.6) +
                  text(55, 39, "h", size=14, italic=True))
P["fm-energy-transfer"] = svg(line(4, 56, 60, 56, sw=2.4) + path("M8 6Q14 58 20 56Q26 24 32 56Q37 38 42 56", sw=1.6, dash="2.5 2.5") +
                              _ball(50, 48, 7.5) + path("M18 62q2-3 0-5M23 62q2-3 0-5", stroke=RED, sw=2) +
                              path("M28 46q4 3 0 6M24 44q7 6 0 11", stroke=PURPLE, sw=1.8) + circ(8, 6, 4.5, fill=LEAF, sw=1.8))
P["fm-hypothesis"] = svg(_paper(4, 10, 40, 50) + text(9, 26, "If", size=9, anchor="start") + line(19, 23, 38, 23, sw=2) +
                         text(9, 40, "then", size=9, anchor="start") + line(31, 37, 38, 37, sw=2) +
                         text(9, 53, "because", size=7, anchor="start", weight=600) +
                         _bulb_icon(51, 17, s=0.85))
P["fm-fair-test"] = svg("".join(_block(4 + i * 20, 20, 16, 14) for i in range(3)) +
                        rect(3, 36, 18, 6, rx=1, fill=SKY) + rect(23, 36, 18, 6, rx=1, fill=RED, op=0.8) + rect(43, 36, 18, 6, rx=1, fill=SAND) +
                        "".join(circ(46 + j * 3, 39, 0.9, fill="currentColor", stroke="none") for j in range(5)) +
                        path("M20 52l7 7 15-14", stroke=GREEN, sw=4) + text(12, 14, "=", size=12) + text(52, 14, "=", size=12))
P["fm-relationship"] = svg(circ(16, 38, 11, fill=ORANGE) + circ(48, 38, 11, fill=WATER) + text(16, 43, "x", size=13, italic=True) +
                           text(48, 43, "y", size=13, italic=True) + path("M27 38H37", sw=2.4) + path("M30 34l-3 4 3 4M34 34l3 4-3 4", sw=2.2) +
                           arrow(16, 22, 16, 6, stroke=GREEN, sw=3, head=5) + arrow(48, 22, 48, 6, stroke=GREEN, sw=3, head=5) +
                           path("M24 58h16", sw=1.6, dash="2 2"))
P["fm-interpret"] = svg(_paper(4, 4, 42, 44) + path("M10 10V40H40", sw=2) + path("M10 38Q22 34 26 22T40 14", stroke=GREEN, sw=2.6) +
                        circ(42, 42, 11, fill=SKY, op=0.55) + circ(42, 42, 11, sw=3) + line(50, 50, 60, 60, sw=5))
P["fm-justify"] = svg(rect(8, 36, 10, 22, fill=WATER, op=0.85) + rect(27, 28, 10, 30, fill=ORANGE, op=0.85) + rect(46, 40, 10, 18, fill=PURPLE, op=0.85) +
                      line(4, 58, 60, 58, sw=2.4) + rect(4, 20, 56, 6, rx=2, fill=SAND) + circ(32, 11, 9, fill=GREEN) +
                      path("M27 11l3.5 3.5 6.5-7", stroke="#fff", sw=2.6))
P["fm-repeat"] = svg(path("M48 22A18 18 0 1 0 50 40", sw=3.2, stroke=TEAL) + path("M42 21l7 1 1-7", stroke=TEAL, sw=3.2) +
                     text(32, 38, "×3", size=14))

# ======================= Electricity and Magnetism =======================
P["em-circuit"] = svg(path("M25 10H8V54H29M35 54H56V10H39", sw=2.4) + _cell_v(32, 54) + _bulb(32, 10, 7) +
                      arrow(56, 26, 56, 40, stroke=ORANGE, sw=2.4, head=4) + arrow(8, 40, 8, 26, stroke=ORANGE, sw=2.4, head=4))
P["em-series-circuit"] = svg(path("M13.5 14H6V54H29M35 54H58V14H50.5M26.5 14H37.5", sw=2.4) + _cell_v(32, 54) +
                             _bulb(20, 14, 6.5) + _bulb(44, 14, 6.5) +
                             arrow(58, 28, 58, 42, stroke=ORANGE, sw=2.4, head=4))
P["em-parallel-circuit"] = svg(path("M25.5 10H10V58H29M35 58H54V10H38.5M10 34H25.5M38.5 34H54", sw=2.4) + _cell_v(32, 58) +
                               _bulb(32, 10, 6.5) + _bulb(32, 34, 6.5) +
                               circ(10, 34, 2, fill="currentColor", stroke="none") + circ(54, 34, 2, fill="currentColor", stroke="none") +
                               arrow(4, 48, 4, 38, stroke=ORANGE, sw=2.4, head=4))
P["em-voltage"] = svg(rect(6, 20, 44, 24, rx=4, fill=TEAL) + rect(50, 26, 6, 12, rx=1.5, fill=IRON) + rect(6, 20, 14, 24, rx=4, fill=IRON, op=0.7) +
                      text(35, 37, "1.5 V", size=11, fill="#fff") + text(56, 18, "+", size=12) + text(10, 58, "−", size=14) +
                      arrow(24, 54, 48, 54, stroke=ORANGE, sw=3, head=6))
P["em-ohm"] = svg(circ(32, 32, 25, fill=PURPLE, op=0.85) + text(32, 44, "Ω", size=32, fill="#fff"))
P["em-ammeter"] = svg(line(2, 48, 14, 48, sw=2.4) + line(50, 48, 62, 48, sw=2.4) + circ(32, 34, 22, fill=SALT, op=0.3) +
                      path("M17 34A15 15 0 0 1 47 34", sw=1.6) + line(32, 34, 41, 22, stroke=RED, sw=2.6) + circ(32, 34, 2.4, fill="currentColor") +
                      text(32, 51, "A", size=13) + rect(14, 45, 6, 6, rx=1, fill=RED, sw=1.4) + rect(44, 45, 6, 6, rx=1, fill=IRON, sw=1.4))
P["em-voltmeter"] = svg(path("M4 58H24M40 58H60", sw=2.4) + rect(24, 54, 16, 8, rx=1, fill=SALT, sw=2) +
                        path("M14 58V44M50 58V44", sw=2) + circ(32, 28, 20, fill=SALT, op=0.3) + path("M18 28A14 14 0 0 1 46 28", sw=1.6) +
                        line(32, 28, 24, 17, stroke=RED, sw=2.6) + circ(32, 28, 2.4, fill="currentColor") + text(32, 44, "V", size=13) +
                        path("M14 44Q14 36 16 34M50 44Q50 36 48 34", sw=2))
P["em-short-circuit"] = svg(path("M6 44H24M40 44H58V24H6V44", sw=2.4) + _cell_v(32, 44) + line(24, 44, 29, 44, sw=2.4) + line(35, 44, 40, 44, sw=2.4) +
                            path("M6 24H58", stroke=RED, sw=3.5) + path("M18 18q2-4 0-8M30 18q2-4 0-8M42 18q2-4 0-8", stroke=RED, sw=2.2) +
                            path("M50 50l4 6h-3l3 6", stroke=ORANGE, sw=2.2))
P["em-electron"] = svg(rect(4, 20, 56, 24, rx=12, fill=COPPER, op=0.35) + rect(4, 20, 56, 24, rx=12) +
                       "".join(circ(x, y, 5, fill=WATER, sw=1.6) + line(x - 2.5, y, x + 2.5, y, stroke="#fff", sw=1.6) for (x, y) in ((16, 32), (32, 28), (48, 35))) +
                       arrow(14, 54, 50, 54, stroke=WATER, sw=3, head=6))
P["em-power-supply"] = svg(rect(6, 12, 52, 40, rx=5, fill=IRON, op=0.45) + rect(6, 12, 52, 40, rx=5) +
                           rect(12, 18, 22, 12, rx=2, fill="#1B1B1B", stroke="none") + text(32, 28, "6 V", size=9, fill="#7CFFB2", anchor="end") +
                           circ(46, 24, 6, fill=SALT) + line(46, 24, 49, 20, sw=2) + circ(18, 42, 4, fill=RED) + circ(46, 42, 4, fill="#1B1B1B") +
                           text(28, 46, "+", size=9) + text(36, 46, "−", size=10))
P["em-electromagnet"] = svg(_nail(10, 50, 22) + _coil(14, 44, 22, n=6, ry=7) + path("M14 30Q10 44 18 50M44 30Q50 44 40 50", stroke=COPPER, sw=2) +
                            rect(18, 46, 22, 9, rx=2, fill=TEAL, sw=2) + text(29, 53, "+ −", size=7, fill="#fff") +
                            path("M50 25v6a2.5 2.5 0 0 0 5 0v-3", stroke=IRON, sw=2.2) + path("M52 34v6a2.5 2.5 0 0 0 5 0v-3", stroke=IRON, sw=2.2) +
                            path("M54 43v6a2.5 2.5 0 0 0 5 0v-3", stroke=IRON, sw=2.2))
P["em-coil"] = svg(_coil(8, 56, 32, n=6, ry=11, sw=3.2) + path("M8 43Q4 52 8 58M56 43Q60 52 56 58", stroke=COPPER, sw=2.6))
P["em-magnetic-field"] = svg(path("M18 32C18 6 46 6 46 32M18 32C18 58 46 58 46 32", sw=1.8, stroke=PURPLE) +
                             path("M18 32C14 0 50 0 46 32M18 32C14 64 50 64 46 32", sw=1.6, stroke=PURPLE, dash="3 2.5") +
                             path("M18 32C4 18 4 46 18 32M46 32C60 18 60 46 46 32", sw=1.6, stroke=PURPLE) +
                             _bar_magnet(18, 26, 28, 12) + path("M30 9l3 2-3 2", stroke=PURPLE, sw=2) + path("M34 53l-3 2 3 2", stroke=PURPLE, sw=2))
P["em-field-lines"] = svg(_bar_magnet(4, 26, 22, 12) + path("M26 30Q44 14 60 14M26 34Q44 34 60 34M26 38Q44 54 60 54", stroke=PURPLE, sw=1.8) +
                          path("M42 19l3-1-1 3", stroke=PURPLE, sw=2) + path("M44 31l3 3-3 3", stroke=PURPLE, sw=2) + path("M42 49l3 1-1-3", stroke=PURPLE, sw=2) +
                          '<g transform="rotate(-24 52 18)">' + path("M46 18l6-3v6z", fill=RED, sw=1.2) + path("M58 18l-6-3v6z", fill=SALT, sw=1.2) + "</g>" +
                          '<g transform="rotate(20 52 50)">' + path("M46 50l6-3v6z", fill=RED, sw=1.2) + path("M58 50l-6-3v6z", fill=SALT, sw=1.2) + "</g>")
P["em-compass"] = svg(circ(32, 32, 26, fill=SALT, op=0.3) + circ(32, 32, 26, sw=3) + circ(32, 32, 20, sw=1.2) +
                      path("M32 10L38 32H26Z", fill=RED, sw=1.8) + path("M32 54L38 32H26Z", fill="#fff", sw=1.8) +
                      circ(32, 32, 2.4, fill="currentColor") + text(32, 9, "N", size=7, fill="currentColor"))
P["em-magnetic-material"] = svg(_bar_magnet(4, 6, 30, 12, rot=(90, 19, 12)) + rect(12, 38, 14, 12, rx=1.5, fill=IRON) +
                                arrow(19, 36, 19, 30, sw=2.4, head=4) + rect(40, 30, 16, 26, rx=3, fill=SALT, op=0.3) + rect(40, 30, 16, 5, rx=2, fill=IRON, op=0.4) +
                                path("M44 40h8M44 46h8", sw=1.4) + line(4, 58, 60, 58, sw=2.2) + path("M38 12l14 14M52 12L38 26", stroke=RED, sw=3))
P["em-current"] = svg(path("M4 32H60", stroke=COPPER, sw=8) + path("M4 32H60", sw=1.5, stroke="currentColor", op=None) +
                      "".join(path("M%s 26l6 6-6 6" % x, stroke=ORANGE, sw=3) for x in (12, 26, 40)) +
                      _meter(52, 52, 9, "A") + text(14, 56, "amps", size=8, anchor="start"))
P["em-resistance"] = svg(line(2, 32, 18, 32, sw=2.6) + line(46, 32, 62, 32, sw=2.6) + rect(18, 24, 28, 16, rx=1, fill=ORANGE, op=0.8) +
                         arrow(4, 22, 16, 22, stroke=WATER, sw=2.4, head=4) + arrow(48, 22, 56, 22, stroke=WATER, sw=1.4, head=3) +
                         text(32, 58, "Ω", size=16))
P["em-electric-cell"] = svg(rect(10, 22, 40, 20, rx=4, fill=GREEN) + rect(50, 27, 5, 10, rx=1.5, fill=IRON) + rect(10, 22, 12, 20, rx=4, fill=IRON, op=0.6) +
                            text(36, 36, "1.5 V", size=9, fill="#fff") + line(14, 52, 26, 52, sw=2) + line(30, 47, 30, 57, sw=2) +
                            line(35, 49, 35, 55, sw=4) + line(35, 52, 50, 52, sw=2) + text(30, 15, "+", size=11) + text(36, 15, "−", size=12))
P["em-charge"] = svg(circ(20, 32, 13, fill=RED) + path("M20 25v14M13 32h14", stroke="#fff", sw=3.2) + circ(46, 32, 13, fill=WATER) +
                     path("M39 32h14", stroke="#fff", sw=3.2) + path("M4 12q28-10 56 0", sw=1.6, dash="2 3"))
P["em-poles"] = svg(_bar_magnet(4, 20, 56, 24) + arrow(12, 58, 12, 48, sw=2.4, head=4) + arrow(52, 58, 52, 48, sw=2.4, head=4))
P["em-core"] = svg(_coil(14, 46, 30, n=6, ry=8, col=COPPER, sw=1.8) + _nail(8, 58, 30, fill=IRON) +
                   path("M8 30H52", stroke=YELLOW, sw=2, dash="1 0") + _coil(14, 46, 30, n=6, ry=8, col=COPPER, sw=1.6) +
                   path("M28 50l4 -8 4 8", stroke=ORANGE, sw=2.6) + text(32, 62, "iron", size=8))
P["em-turns"] = svg(_coil(6, 58, 30, n=4, ry=12, sw=3.2) + "".join(text(6 + 13 * (i + 0.5), 12, str(i + 1), size=10) for i in range(4)) +
                    line(6, 52, 58, 52, sw=1.4, dash="2 2"))
P["em-complete-circuit"] = svg(path("M25 14H8V54H29M35 54H56V41M56 27V14H39", sw=2.4) + _cell_v(32, 54) + _bulb(32, 14, 7) +
                               circ(56, 27, 2.4, fill="currentColor") + circ(56, 41, 2.4, fill="currentColor") +
                               line(56, 27, 56, 41, stroke=GREEN, sw=3.2) + path("M18 38l5 5 9-10", stroke=GREEN, sw=3))
P["em-attract"] = svg(_bar_magnet(2, 26, 26, 12, flip=False) + _bar_magnet(36, 26, 26, 12, flip=False) +
                      arrow(16, 50, 28, 50, sw=2.6, head=5) + arrow(48, 50, 36, 50, sw=2.6, head=5))
P["em-repel"] = svg(_bar_magnet(2, 26, 26, 12, flip=True) + _bar_magnet(36, 26, 26, 12, flip=False) +
                    arrow(24, 50, 8, 50, sw=2.6, head=5) + arrow(40, 50, 56, 50, sw=2.6, head=5))
P["em-state"] = svg(_bubble(6, 10, 52, 34) + text(32, 33, "6 N", size=14) + path("M44 52l4 4 8-9", stroke=GREEN, sw=3))
P["em-outline"] = svg(_paper(8, 4, 48, 56) + "".join(circ(17, y, 2.6, fill=ORANGE, sw=1.4) + line(24, y, 46 - i * 4, y, sw=2.4)
                                                    for i, y in enumerate((18, 32, 46))))
P["em-discuss"] = svg(_bubble(2, 6, 34, 24, fill=GREEN) + text(19, 23, "+", size=16, fill="#fff") +
                      _bubble(28, 32, 34, 24, fill=RED, tail="right") + text(45, 49, "−", size=16, fill="#fff"))
P["em-design"] = svg(rect(10, 8, 38, 52, rx=4, fill=SALT, op=0.3) + rect(10, 8, 38, 52, rx=4) + rect(21, 4, 16, 8, rx=2, fill=IRON) +
                     "".join(text(16, y, str(i + 1), size=8, anchor="start") + line(23, y - 3, 40, y - 3, sw=2) for i, y in enumerate((24, 36, 48))) +
                     path("M44 52L58 20l4 2-14 32-5 3z", fill=YELLOW, sw=2))
P["em-suggest"] = svg(path("M10 40c-6 0-8-8-2-11-2-7 7-11 11-6 3-6 13-6 15 0 5-4 13 0 11 7 6 2 4 10-2 10z", fill=SALT, op=0.3) +
                      circ(18, 50, 3, sw=1.8) + circ(12, 57, 2, sw=1.6) + text(28, 37, "?", size=14) + _bulb_icon(52, 22, s=0.8))
P["em-investigate"] = svg(_bulb(24, 24, 9) + path("M24 34v8H8M24 42h10", sw=2.2) + circ(40, 38, 13, fill=SKY, op=0.5) + circ(40, 38, 13, sw=3) +
                          line(49, 47, 60, 58, sw=5))
