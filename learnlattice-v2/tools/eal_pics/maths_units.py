"""EAL pictures for the maths units equations-and-inequalities, sequences-and-patterns and
fractions-decimals-percentages. Runs inside tools/gen_eal_pics.py (helpers, palette and P in scope)."""

BG = "var(--eal-pic-bg, #fff)"
INK = "#1B1B1B"


def mu_frac(cx, y, a, b, size=14, ca="currentColor", cb="currentColor", w=None):
    """A stacked fraction a/b; y is the fraction bar."""
    w = w or size * 0.75 * max(len(str(a)), len(str(b))) + 4
    return (text(cx, y - size * 0.25, a, size=size, fill=ca) + line(cx - w / 2, y, cx + w / 2, y, sw=1.8) +
            text(cx, y + size * 0.95, b, size=size, fill=cb))


def mu_nl(y=40, x1=4, x2=60, ticks=(), labels=(), size=9):
    """A number line with arrow heads, ticks at the given x values and (x, label) labels underneath."""
    out = line(x1 + 2, y, x2 - 2, y, sw=2.2)
    out += path("M%s %sl-4 -3.5M%s %sl-4 3.5" % (x2, y, x2, y), sw=2.2)
    out += path("M%s %sl4 -3.5M%s %sl4 3.5" % (x1, y, x1, y), sw=2.2)
    for x in ticks:
        out += line(x, y - 3.5, x, y + 3.5, sw=1.6)
    for (x, s) in labels:
        out += text(x, y + 14, s, size=size, weight=600)
    return out


def mu_pie(cx, cy, r, n, k, fill=ORANGE, start=-90):
    """A circle cut into n equal slices with the first k shaded."""
    out = ""
    for i in range(n):
        a0 = math.radians(start + 360.0 * i / n)
        a1 = math.radians(start + 360.0 * (i + 1) / n)
        x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
        x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        large = 1 if 360.0 / n > 180 else 0
        f = fill if i < k else "none"
        if n == 1:
            out += circ(cx, cy, r, fill=f, op=0.9 if i < k else None, sw=2)
        else:
            out += path("M%.1f %.1fL%.1f %.1fA%s %s 0 %d 1 %.1f %.1fZ" % (cx, cy, x0, y0, r, r, large, x1, y1),
                        fill=f, op=0.9 if i < k else None, sw=1.8)
    return out


def mu_bar(x, y, w, h, n, k, fill=ORANGE, sw=1.6):
    """A bar cut into n equal parts with the first k shaded."""
    out = ""
    pw = w / float(n)
    for i in range(n):
        out += rect(round(x + i * pw, 2), y, round(pw, 2), h, fill=fill if i < k else "none", op=0.9 if i < k else None, sw=sw)
    return out


def mu_tag(x, y, w, h, fill=YELLOW):
    """A price tag pointing left, with its hole."""
    return (path("M%s %sL%s %sH%sV%sH%sZ" % (x, y + h / 2.0, x + 9, y, x + w, y + h, x + 9), fill=fill, op=0.95) +
            circ(x + 8, y + h / 2.0, 2, fill=BG, sw=1.5))


def mu_check(cx, cy, r=8):
    return circ(cx, cy, r, fill=GREEN) + path("M%s %sl%s %s %s %s" % (cx - r * 0.45, cy, r * 0.3, r * 0.3, r * 0.6, -r * 0.6),
                                                 stroke="#fff", sw=2.4)


def mu_balance(left, right):
    """A balance with two pans; left and right are SVG drawn on the pans (pan tops at y=26)."""
    return (path("M32 12V52", sw=2.6) + path("M22 56H42", sw=3) + path("M32 12l-3 4h6z", fill="currentColor", sw=1.2) +
            line(8, 16, 56, 16, sw=2.6) + line(10, 16, 6, 30, sw=1.4) + line(10, 16, 14, 30, sw=1.4) +
            line(54, 16, 50, 30, sw=1.4) + line(54, 16, 58, 30, sw=1.4) +
            path("M2 30H18A8 5 0 0 1 2 30Z", fill=IRON, op=0.35) + path("M46 30H62A8 5 0 0 1 46 30Z", fill=IRON, op=0.35) +
            left + right)


def mu_dots(points, r=3, fill=WATER):
    return "".join(circ(x, y, r, fill=fill, sw=1.3) for (x, y) in points)


# ======================= Equations and Inequalities =======================
P["inequality"] = svg(card(2, 18, 60, 28, SKY) + text(32, 37, 'x + 4 <tspan fill="%s">&lt;</tspan> 9' % ORANGE, size=13))
P["linear-equation"] = svg(path("M8 6V56H60", sw=2.4) + line(12, 50, 56, 12, stroke=ORANGE, sw=3.2) +
                           "".join(circ(x, 50 - (x - 12) * 38 / 44.0, 2.6, fill=WATER, sw=1.4) for x in (20, 34, 48)) +
                           text(40, 52, "3x + 5", size=9, weight=700))
P["inverse-operation"] = svg(circ(12, 32, 9, fill=WATER, op=0.9) + text(12, 36.5, "x", size=13, fill=INK, italic=True) +
                             circ(52, 32, 9, fill=ORANGE, op=0.9) + text(52, 35.5, "x+7", size=7.5, fill=INK) +
                             path("M18 24Q32 8 46 24", stroke=GREEN, sw=2.4) + path("M41 21l5 3 0-6", stroke=GREEN, sw=2.4) +
                             text(32, 12, "+7", size=10, fill=GREEN) +
                             path("M46 40Q32 56 18 40", stroke=RED, sw=2.4) + path("M23 43l-5-3 0 6", stroke=RED, sw=2.4) +
                             text(32, 60, "−7", size=10, fill=RED))
P["formula"] = svg(rect(8, 6, 34, 26, fill=GREEN, op=0.75) + text(25, 24, "A", size=14, fill=INK) +
                   text(25, 42, "l", size=11, italic=True) + text(50, 23, "w", size=11, italic=True) +
                   card(4, 46, 56, 16, SKY) + text(32, 58.5, "A = lw", size=12))
P["number-line"] = svg(mu_nl(34, ticks=(12, 22, 32, 42, 52), labels=((12, "0"), (22, "1"), (32, "2"), (42, "3"), (52, "4")), size=10))
P["integer"] = svg(mu_nl(30, x1=1, x2=63, ticks=(8, 20, 32, 44, 56), labels=((8, "−2"), (20, "−1"), (32, "0"), (44, "1"), (56, "2")), size=8.5) +
                   "".join(circ(x, 30, 3.6, fill=c, sw=1.4) for (x, c) in ((8, RED), (20, ORANGE), (32, YELLOW), (44, GREEN), (56, WATER))))
P["open-circle"] = svg(mu_nl(36, ticks=(16, 28), labels=((16, "4"), (28, "5"))) + line(4, 36, 26, 36, stroke=ORANGE, sw=4) +
                       circ(28, 36, 6, fill=BG, stroke=ORANGE, sw=3) + text(46, 20, "x &lt; 5", size=11))
P["filled-circle"] = svg(mu_nl(36, ticks=(28, 40), labels=((28, "4"), (40, "5"))) + line(30, 36, 58, 36, stroke=ORANGE, sw=4) +
                         circ(28, 36, 6, fill=ORANGE, stroke=ORANGE, sw=3) + text(18, 20, "x ≥ 4", size=11))
P["divide"] = svg(circ(32, 32, 24, fill=WATER, op=0.85) + line(20, 32, 44, 32, sw=5) +
                  circ(32, 22, 3.2, fill="currentColor", stroke="none") + circ(32, 42, 3.2, fill="currentColor", stroke="none"))
P["subtract"] = svg(circ(32, 32, 24, fill=RED, op=0.85) + line(20, 32, 44, 32, sw=5))
P["square-root"] = svg(path("M4 38l6-4 8 18 9-40H60", stroke=ORANGE, sw=3) + text(44, 42, "25", size=17))
P["solution-equation"] = svg(card(4, 12, 48, 28, SKY) + text(28, 31, "x = 5", size=14) + mu_check(48, 46, 11))
P["both-sides"] = svg(mu_balance(tile(3, 20, 14, 10, "−2", RED, 8), tile(47, 20, 14, 10, "−2", RED, 8)))
P["unknown"] = svg(rect(10, 16, 40, 40, rx=6, fill=PURPLE, op=0.85) + text(30, 46, "?", size=28, fill=INK) +
                   circ(50, 16, 10, fill=ORANGE) + text(50, 21, "x", size=14, fill=INK, italic=True))
P["less-than"] = svg(circ(12, 34, 8, fill=WATER) + text(12, 38.5, "3", size=12, fill=INK) +
                     text(30, 42, "&lt;", size=24, fill=ORANGE) +
                     circ(49, 34, 13, fill=WATER) + text(49, 40, "5", size=17, fill=INK))
P["greater-than"] = svg(circ(15, 34, 13, fill=GREEN) + text(15, 40, "5", size=17, fill=INK) +
                        text(34, 42, "&gt;", size=24, fill=ORANGE) +
                        circ(52, 34, 8, fill=GREEN) + text(52, 38.5, "3", size=12, fill=INK))
P["flip"] = svg(text(14, 50, "&lt;", size=26, fill=ORANGE) + text(50, 50, "&gt;", size=26, fill=WATER) +
                path("M14 24Q32 4 50 24", sw=2.4) + path("M44 22l6 2 1-6", sw=2.4) + text(32, 34, "÷ −2", size=8.5, weight=600))
P["subject-formula"] = svg(rect(2, 18, 18, 28, rx=5, fill=ORANGE, op=0.9) + text(11, 38, "l", size=17, fill=INK, italic=True) +
                           text(41, 38, "= A ÷ w", size=12) + arrow(11, 62, 11, 50, stroke=ORANGE, sw=2.6))
P["rearrange"] = svg(card(10, 4, 44, 20, SKY) + text(32, 18, "A = lw", size=11) +
                     path("M32 26v10", sw=2.4) + path("M27 32l5 5 5-5", sw=2.4) +
                     card(4, 40, 56, 20, ORANGE) + text(32, 54, "l = A ÷ w", size=11))
P["true-maths"] = svg(card(4, 6, 56, 22, SKY) + text(32, 21.5, "3 + 4 = 7", size=12) + mu_check(32, 45, 14))
P["solve"] = svg(path("M20 30V18a12 12 0 0 1 24 0v-2", sw=4) +
                 rect(12, 30, 40, 28, rx=5, fill=YELLOW, op=0.95) + text(32, 49, "x = ?", size=12, fill=INK))
P["at-least"] = svg(text(32, 18, "≥ 4", size=15, fill=ORANGE) +
                    mu_nl(38, ticks=(22, 36), labels=((22, "3"), (36, "4"))) + line(38, 38, 58, 38, stroke=ORANGE, sw=4) +
                    circ(36, 38, 5, fill=ORANGE, stroke=ORANGE, sw=2.5))
P["at-most"] = svg(text(32, 18, "≤ 8", size=15, fill=ORANGE) +
                   mu_nl(38, ticks=(28, 42), labels=((28, "8"), (42, "9"))) + line(6, 38, 26, 38, stroke=ORANGE, sw=4) +
                   circ(28, 38, 5, fill=ORANGE, stroke=ORANGE, sw=2.5))
P["more-than"] = svg(tile(4, 22, 20, 22, "x", ORANGE, 14) + text(31, 38, "+", size=16) +
                     "".join(rect(40, y, 10, 10, rx=2, fill=GREEN, op=0.9, sw=1.6) for y in (12, 27, 42)) +
                     text(58, 36, "3", size=11))
P["twice"] = svg(tile(6, 8, 22, 22, "x", ORANGE, 14) + tile(36, 8, 22, 22, "x", ORANGE, 14) +
                 text(32, 54, "= 2x", size=15))
P["set-up"] = svg(rect(8, 4, 48, 24, rx=4, fill=SALT, op=0.6) + line(14, 11, 50, 11, sw=2) + line(14, 17, 46, 17, sw=2) +
                  line(14, 23, 36, 23, sw=2) + path("M32 30v6", sw=2.4) + path("M28 33l4 4 4-4", sw=2.4) +
                  card(2, 40, 60, 20, ORANGE) + text(32, 54, "2x + 5 = 17", size=10.5))
P["represent"] = svg(card(12, 2, 40, 20, SKY) + text(32, 16, "x ≤ 3", size=11) +
                     path("M32 24v6", sw=2.4) + path("M28 27l4 4 4-4", sw=2.4) +
                     mu_nl(42, ticks=(36, 48), labels=((36, "3"), (48, "4"))) + line(6, 42, 34, 42, stroke=ORANGE, sw=4) +
                     circ(36, 42, 5, fill=ORANGE, stroke=ORANGE, sw=2.5))

# ======================= Sequences and Patterns =======================
P["sequence"] = svg("".join(tile(1 + i * 15.5, 20, 14, 22, s, c, 9) for i, (s, c) in enumerate((("5", YELLOW), ("8", ORANGE), ("11", PINK), ("14", PURPLE)))) +
                    text(32, 58, "…", size=14))
P["nth-term"] = svg(text(8, 14, "nth", size=10, italic=True, anchor="start") + card(4, 20, 56, 28, PURPLE) +
                    text(32, 39.5, '<tspan fill="%s">3</tspan>n + <tspan fill="%s">2</tspan>' % (PURPLE, ORANGE), size=16))
P["common-difference"] = svg("".join(text(x, 48, s, size=11) for (x, s) in ((8, "5"), (24, "8"), (40, "11"), (56, "14"))) +
                             "".join(path("M%s 36Q%s 22 %s 36" % (x, x + 8, x + 16), stroke=ORANGE, sw=2.2) +
                                     path("M%s 33l2 3 3-2" % (x + 13), stroke=ORANGE, sw=2.2) +
                                     text(x + 8, 22, "+3", size=8, fill=ORANGE) for x in (8, 24, 40)))
P["linear-sequence"] = svg(path("M6 6V56H60", sw=2.4) + line(10, 52, 58, 10, sw=1.8, dash="4 3") +
                           "".join(circ(x, 52 - (x - 10) * 42 / 48.0, 3, fill=c, sw=1.4) for (x, c) in ((16, YELLOW), (26, ORANGE), (36, PINK), (46, PURPLE), (56, WATER))))
P["term-to-term-rule"] = svg(tile(2, 30, 18, 22, "5", ORANGE, 12) + tile(44, 30, 18, 22, "8", ORANGE, 12) +
                             path("M12 26Q32 4 52 26", stroke=GREEN, sw=2.4) + path("M46 24l6 3 1-6", stroke=GREEN, sw=2.4) +
                             text(32, 14, "+3", size=11, fill=GREEN))
P["zero-term"] = svg(rect(2, 14, 14, 20, rx=4, sw=1.8, extra=' stroke-dasharray="3 2"') + text(9, 28, "2", size=10, fill=ORANGE) +
                     tile(18, 14, 14, 20, "5", YELLOW, 10) + tile(34, 14, 14, 20, "8", YELLOW, 10) + tile(50, 14, 13, 20, "11", YELLOW, 8) +
                     text(9, 48, "0", size=10, fill=ORANGE) + text(25, 48, "1", size=10) + text(41, 48, "2", size=10) + text(57, 48, "3", size=10) +
                     text(9, 60, "n", size=9, italic=True, fill=ORANGE))
P["quadratic-sequence"] = svg(rect(2, 46, 8, 8, fill=PURPLE, op=0.85, sw=1.4) +
                              "".join(rect(14 + i * 7, 40 + j * 7, 7, 7, fill=PURPLE, op=0.85, sw=1.4) for i in range(2) for j in range(2)) +
                              "".join(rect(32 + i * 7, 33 + j * 7, 7, 7, fill=PURPLE, op=0.85, sw=1.4) for i in range(3) for j in range(3)) +
                              text(6, 64, "1", size=8) + text(21, 64, "4", size=8) + text(42.5, 64, "9", size=8) + text(58, 38, "…", size=10) +
                              text(32, 18, "n²", size=14, fill=PURPLE))
P["second-difference"] = svg("".join(text(x, 14, s, size=10) for (x, s) in ((8, "1"), (24, "4"), (40, "9"), (56, "16"))) +
                             "".join(text(x, 34, s, size=10, fill=ORANGE) for (x, s) in ((16, "3"), (32, "5"), (48, "7"))) +
                             rect(10, 42, 44, 18, rx=5, fill=PINK, op=0.35, sw=1.6) +
                             text(24, 55, "2", size=11) + text(40, 55, "2", size=11))
P["triangular-number"] = svg(mu_dots([(32 - (r * 6) + c * 12, 12 + r * 12) for r in range(4) for c in range(r + 1)], r=4, fill=ORANGE))
P["square-number"] = svg("".join(rect(8 + i * 10, 8 + j * 10, 10, 10, fill=[WATER, SKY][(i + j) % 2], op=0.9, sw=1.4) for i in range(4) for j in range(4)) +
                         rect(8, 8, 40, 40, sw=2.6) + text(56, 60, "16", size=11) + text(28, 60, "4 × 4", size=9, weight=600))
P["multiple"] = svg("".join(rect(x, 12, 18, 18, rx=5, fill=SKY, op=0.4, sw=1.6) +
                            mu_dots([(x + 5, 17), (x + 13, 17), (x + 5, 25), (x + 13, 25)], r=2.4, fill=ORANGE) for x in (2, 23, 44)) +
                    text(11, 46, "4", size=10) + text(32, 46, "8", size=10) + text(53, 46, "12", size=10) +
                    text(32, 60, "× 4", size=9, weight=600, fill=ORANGE))
P["term-sequence"] = svg("".join(tile(2 + i * 15, 18, 12, 20, s, ORANGE if i == 3 else SALT, 9) for i, s in enumerate(("5", "8", "11", "14"))) +
                         arrow(53, 60, 53, 44, stroke=ORANGE, sw=2.6) + text(28, 56, "4th", size=9, weight=600))
P["difference"] = svg(rect(10, 12, 16, 44, rx=2, fill=WATER, op=0.9, sw=1.8) + rect(30, 29.5, 16, 26.5, rx=2, fill=ORANGE, op=0.9, sw=1.8) +
                      text(18, 50, "8", size=11, fill=INK) + text(38, 50, "5", size=11, fill=INK) +
                      line(30, 12, 50, 12, sw=1.2, dash="2 2") + path("M52 13v16", stroke=RED, sw=2.4) +
                      path("M49 13h6M49 29h6", stroke=RED, sw=2.4) + text(58, 25, "3", size=10, fill=RED))
P["pattern"] = svg("".join(circ(8 + i * 14, 52 - j * 10, 4, fill=[YELLOW, ORANGE, PINK][i], sw=1.4) for i in range(3) for j in range(i + 1)) +
                   "".join(circ(50, 52 - j * 10, 4, sw=1.4, fill="none") for j in range(4)).replace('stroke-width="1.4"', 'stroke-width="1.4" stroke-dasharray="2 2"') +
                   text(56, 14, "?", size=12))
P["rule"] = svg(text(6, 36, "n", size=13, italic=True) + arrow(12, 32, 20, 32, sw=2) +
                rect(20, 20, 26, 24, rx=4, fill=ORANGE, op=0.9) + text(33, 30, "× 2", size=8, fill=INK) + text(33, 40, "− 1", size=8, fill=INK) +
                arrow(46, 32, 54, 32, sw=2) + text(59, 36, "T", size=12, italic=True))
P["position"] = svg("".join(tile(2 + i * 15, 14, 12, 18, "", ORANGE if i == 2 else SALT, 9) for i in range(4)) +
                    "".join(text(8 + i * 15, 46, s, size=11, weight=700, fill=ORANGE if i == 2 else "currentColor") for i, s in enumerate(("1", "2", "3", "4"))) +
                    path("M38 62v-8", stroke=ORANGE, sw=2.4) + path("M35 57l3-3 3 3", stroke=ORANGE, sw=2.4))
P["figure"] = svg(rect(4, 42, 7, 7, fill=ORANGE, op=0.9, sw=1.3) +
                  "".join(rect(x, y, 7, 7, fill=PINK, op=0.9, sw=1.3) for (x, y) in ((16, 35), (16, 42), (23, 42))) +
                  "".join(rect(x, y, 7, 7, fill=PURPLE, op=0.9, sw=1.3) for (x, y) in ((35, 28), (35, 35), (35, 42), (42, 42), (49, 42))) +
                  text(7.5, 60, "1", size=8) + text(23, 60, "2", size=8) + text(45, 60, "3", size=8))
P["power"] = svg(text(26, 46, "2", size=34) + text(44, 26, "5", size=18, fill=ORANGE) + text(32, 62, "= 32", size=10, weight=600))
P["table"] = svg(rect(10, 4, 44, 56, rx=3, sw=2.2) + rect(10, 4, 44, 12, rx=3, fill=TEAL, op=0.8, sw=2.2) + line(32, 4, 32, 60, sw=1.8) +
                 "".join(line(10, y, 54, y, sw=1.2) for y in (27, 38, 49)) +
                 text(21, 13.5, "n", size=9, italic=True, fill=INK) + text(43, 13.5, "T", size=9, italic=True, fill=INK) +
                 "".join(text(21, y, a, size=8) + text(43, y, b, size=8) for (y, a, b) in ((24, "1", "1"), (35, "2", "3"), (46, "3", "5"), (57, "4", "7"))))
P["odd-number"] = svg("".join(circ(10 + i * 14, y, 5, fill=WATER, sw=1.4) for i in range(3) for y in (24, 38)) +
                      "".join(rect(4 + i * 14, 17, 12, 28, rx=6, sw=1.2, fill="none") for i in range(3)) +
                      circ(52, 24, 5, fill=RED, sw=1.4) + text(52, 54, "7", size=12, fill=RED) + text(24, 58, "odd", size=9, weight=600))
P["even-number"] = svg("".join(circ(10 + i * 14, y, 5, fill=WATER, sw=1.4) for i in range(4) for y in (24, 38)) +
                       "".join(rect(4 + i * 14, 17, 12, 28, rx=6, sw=1.2, fill="none") for i in range(4)) +
                       text(32, 58, "8 even", size=9, weight=600))
P["continue"] = svg(tile(2, 22, 12, 20, "2", ORANGE, 9) + tile(16, 22, 12, 20, "4", ORANGE, 9) + tile(30, 22, 12, 20, "6", ORANGE, 9) +
                    rect(46, 22, 14, 20, rx=4, sw=1.8, extra=' stroke-dasharray="3 2"') + text(53, 36, "?", size=10) +
                    path("M10 50Q32 62 53 48", stroke=GREEN, sw=2.2) + path("M48 47l5 1-1 5", stroke=GREEN, sw=2.2))
P["consecutive"] = svg("".join(rect(5 + i * 18, 20, 18, 24, rx=0, fill=[YELLOW, ORANGE, PINK][i], op=0.9, sw=2) +
                               text(14 + i * 18, 37, s, size=12, fill=INK) for i, s in enumerate(("7", "8", "9"))) +
                       path("M8 50q6 6 12 0M26 50q6 6 12 0M44 50q6 6 12 0", stroke=GREEN, sw=2))
P["double"] = svg(circ(8, 32, 4.5, fill=ORANGE, sw=1.4) + arrow(14, 32, 20, 32, sw=1.8) +
                  mu_dots([(26, 26), (26, 38)], r=4.5, fill=ORANGE) + arrow(32, 32, 38, 32, sw=1.8) +
                  mu_dots([(44, 26), (54, 26), (44, 38), (54, 38)], r=4.5, fill=ORANGE) +
                  text(17, 22, "×2", size=7.5, weight=700, fill=GREEN) + text(35, 22, "×2", size=7.5, weight=700, fill=GREEN))
P["verify"] = svg(rect(6, 4, 40, 56, rx=4, fill=SALT, op=0.6) +
                  "".join(text(10, y, s, size=8.5, anchor="start", weight=600) + mu_check(52, y - 3, 6.5) for (y, s) in ((20, "n = 3"), (38, "n = 5"))) +
                  line(12, 50, 38, 50, sw=2))
P["prove"] = svg(rect(10, 4, 44, 56, rx=4, fill=SALT, op=0.6) + "".join(line(16, y, 46, y, sw=2) for y in (14, 22, 30)) +
                 text(18, 42, "∴", size=12) + line(24, 39, 40, 39, sw=2) + rect(42, 46, 8, 8, fill="currentColor"))
P["investigate"] = svg("".join(rect(4 + i * 7, 50 - j * 7, 7, 7, fill=ORANGE, op=0.85, sw=1.2) for i in range(4) for j in range(i + 1)) +
                       circ(40, 24, 13, fill=SKY, op=0.3) + circ(40, 24, 13, sw=3) + line(49, 33, 58, 42, sw=5))
P["justify"] = svg(speech(4, 4, 56, 30) + text(32, 24, "because…", size=10) +
                   rect(14, 42, 8, 8, fill=RED, op=0.9, sw=1.3) + "".join(rect(x, 42, 8, 8, fill=WATER, op=0.9, sw=1.3) for x in (22, 30, 38)) +
                   "".join(rect(14, y, 8, 8, fill=PURPLE, op=0.9, sw=1.3) for y in (50,)) + text(54, 52, "4n", size=8, weight=700))

# ======================= Fractions, Decimals and Percentages =======================
P["fraction"] = svg(mu_pie(24, 32, 20, 4, 3, ORANGE) + mu_frac(54, 32, "3", "4", 13, PINK, WATER, w=12))
P["decimal"] = svg(text(32, 40, '0<tspan fill="%s">.</tspan>75' % RED, size=24) + mu_bar(6, 48, 52, 8, 4, 3, ORANGE, sw=1.4))
P["percentage"] = svg(rect(8, 8, 48, 48, fill=SALT, op=0.5, sw=1) + rect(8, 8, 14.4, 48, fill=PURPLE, op=0.85, sw=1) +
                      rect(22.4, 8, 4.8, 24, fill=ORANGE, op=0.9, sw=1) +
                      path("".join("M%s 8V56" % round(8 + i * 4.8, 1) for i in range(1, 10)) + "".join("M8 %sH56" % round(8 + i * 4.8, 1) for i in range(1, 10)), sw=0.6, op=None) +
                      rect(8, 8, 48, 48, sw=2.4) + rect(36, 40, 26, 18, rx=5, fill=YELLOW, sw=1.8) + text(49, 53, "35%", size=10, fill=INK))
P["numerator"] = svg(rect(20, 4, 24, 24, rx=6, fill=PINK, op=0.9) + text(32, 23, "3", size=18, fill=INK) + line(16, 32, 48, 32, sw=2.6) +
                     text(32, 54, "4", size=18) + arrow(56, 16, 47, 16, stroke=PINK, sw=2.6))
P["denominator"] = svg(text(32, 23, "3", size=18) + line(16, 32, 48, 32, sw=2.6) + rect(20, 36, 24, 24, rx=6, fill=WATER, op=0.9) +
                       text(32, 54, "4", size=18, fill=INK) + arrow(56, 48, 47, 48, stroke=WATER, sw=2.6))
P["equivalent-fraction"] = svg(mu_bar(4, 8, 56, 14, 4, 3, ORANGE) + text(32, 37, "=", size=14) + mu_bar(4, 42, 56, 14, 8, 6, ORANGE, sw=1.3))
P["ratio"] = svg("".join(circ(8 + i * 9, 18, 4, fill=ORANGE, sw=1.4) for i in range(3)) +
                 "".join(circ(8 + i * 9, 34, 4, fill=WATER, sw=1.4) for i in range(5)) +
                 text(32, 58, '<tspan fill="%s">3</tspan> : <tspan fill="%s">5</tspan>' % (ORANGE, WATER), size=15))
P["decimal-point"] = svg(text(18, 44, "2", size=30) + text(46, 44, "5", size=30) + circ(32, 40, 5, fill=RED, stroke="none") +
                         arrow(32, 60, 32, 50, stroke=RED, sw=2.6))
P["place-value"] = svg("".join(rect(2 + i * 15, 8, 15, 48, fill=c, op=0.35, sw=1.2) + text(9.5 + i * 15, 20, h, size=8, weight=700) +
                               text(9.5 + i * 15, 44, d, size=15) for i, (c, h, d) in enumerate(((GREEN, "O", "0"), (ORANGE, "t", "4"), (PINK, "h", "0"), (PURPLE, "th", "5")))) +
                       circ(17, 40, 2.6, fill=RED, stroke="none"))
P["decimal-places"] = svg(text(4, 34, '3<tspan fill="%s">.</tspan>142' % RED, size=20, anchor="start") +
                          path("M24 40v4H58v-4", stroke=ORANGE, sw=2.2) + text(41, 58, "3", size=13, fill=ORANGE))
P["mixed-number"] = svg(mu_pie(10, 22, 8, 1, 1, ORANGE) + mu_pie(30, 22, 8, 1, 1, ORANGE) + mu_pie(50, 22, 8, 3, 1, ORANGE) +
                        text(22, 54, "2", size=18) + mu_frac(38, 47, "1", "3", 10, PINK, WATER, w=10))
P["improper-fraction"] = svg(mu_pie(16, 22, 12, 4, 4, PINK) + mu_pie(46, 22, 12, 4, 3, PINK) + mu_frac(32, 50, "7", "4", 10, PINK, WATER, w=12))
P["common-denominator"] = svg(mu_bar(4, 6, 56, 10, 3, 1, ORANGE) + mu_bar(4, 18, 56, 10, 12, 4, ORANGE, sw=1) +
                              mu_bar(4, 36, 56, 10, 4, 1, WATER) + mu_bar(4, 48, 56, 10, 12, 3, WATER, sw=1))
P["reciprocal"] = svg(mu_frac(14, 32, "3", "4", 15, PINK, WATER, w=14) + mu_frac(50, 32, "4", "3", 15, WATER, PINK, w=14) +
                      path("M22 18Q32 6 42 18", sw=2.2) + path("M37 17l5 1 1-5", sw=2.2) +
                      path("M42 48Q32 60 22 48", sw=2.2) + path("M27 49l-5-1-1 5", sw=2.2))
P["terminating-decimal"] = svg(text(28, 30, '0<tspan>.</tspan>375', size=17) +
                               path("M28 38h5l4 4v5l-4 4h-5l-4-4v-5z", fill=RED, sw=1.6) + line(27, 44.5, 34, 44.5, stroke="#fff", sw=2.2))
P["recurring-decimal"] = svg(text(30, 30, '0<tspan>.</tspan>333…', size=15) +
                             path("M18 40Q32 56 46 40", stroke=PURPLE, sw=2.4) + path("M41 40l5 0 0 5", stroke=PURPLE, sw=2.4))
P["multiplier"] = svg(mu_tag(2, 6, 44, 20) + text(28, 20.5, "£450", size=10, fill=INK) + path("M32 30v8", sw=2.2) + path("M28 35l4 4 4-4", sw=2.2) +
                      rect(12, 42, 40, 18, rx=9, fill=GREEN, op=0.9) + text(32, 55, "× 0.7", size=11, fill=INK))
P["simplest-form"] = svg(mu_frac(12, 30, "6", "9", 14, PINK, WATER) + arrow(22, 30, 34, 30, sw=2.4) +
                         mu_frac(44, 30, "2", "3", 14, PINK, WATER) + mu_check(54, 52, 8))
P["whole"] = svg(mu_pie(28, 32, 22, 4, 4, GREEN) + rect(46, 42, 16, 18, rx=5, fill=YELLOW, sw=1.8) + text(54, 55.5, "1", size=12, fill=INK))
P["exact"] = svg(circ(28, 34, 22, fill=RED, op=0.85) + circ(28, 34, 15, fill=BG) + circ(28, 34, 8, fill=RED, op=0.85) +
                 line(28, 34, 54, 8, sw=2.6) + path("M48 6l8-2-2 8", sw=2.2) + circ(28, 34, 2, fill="currentColor", stroke="none"))
P["share"] = svg(mu_dots([(20 + i * 8, 10) for i in range(4)] + [(24 + i * 8, 18) for i in range(3)] + [(32, 26)], r=3.2, fill=YELLOW) +
                 arrow(28, 32, 16, 42, sw=2) + arrow(36, 32, 48, 42, sw=2) +
                 mu_dots([(8, 52), (16, 52), (12, 59)], r=3.2, fill=ORANGE) +
                 mu_dots([(40, 52), (48, 52), (56, 52), (44, 59), (52, 59)], r=3.2, fill=WATER))
P["round"] = svg(text(32, 20, "2.33", size=15) + path("M32 26v10", sw=2.4) + path("M28 32l4 4 4-4", sw=2.4) +
                 rect(10, 40, 44, 20, rx=6, fill=GREEN, op=0.85) + text(32, 55, "≈ 2.3", size=13, fill=INK))
P["order"] = svg("".join(rect(4 + i * 15, 56 - h, 12, h, rx=2, fill=c, op=0.9, sw=1.6) for i, (h, c) in enumerate(((10, YELLOW), (20, ORANGE), (30, PINK), (44, PURPLE)))) +
                 arrow(6, 62, 58, 62, sw=1.8))
P["of"] = svg("".join(circ(10 + i * 10, y, 4, fill=ORANGE if i < 2 else SALT, sw=1.4) for i in range(4) for y in (14, 26)) +
              rect(3, 7, 22, 26, rx=6, stroke=ORANGE, sw=2) +
              text(32, 54, "½ of 8", size=12))
P["total"] = svg(rect(4, 41, 10, 15, rx=2, fill=ORANGE, op=0.9, sw=1.6) + rect(17, 31, 10, 25, rx=2, fill=WATER, op=0.9, sw=1.6) +
                 text(9, 52, "3", size=8, fill=INK) + text(22, 47, "5", size=8, fill=INK) + arrow(30, 40, 40, 40, sw=2) +
                 rect(44, 41, 14, 15, fill=ORANGE, op=0.9, sw=1.6) + rect(44, 16, 14, 25, fill=WATER, op=0.9, sw=1.6) + rect(44, 16, 14, 40, sw=2.4) +
                 text(51, 11, "8", size=11))
P["each"] = svg("".join(circ(11 + i * 21, 44, 8, fill=RED, op=0.9) + path("M%s 36q2-5 5-6" % (11 + i * 21), stroke=GREEN, sw=2) +
                        mu_tag(2 + i * 21, 8, 19, 14) + text(15.5 + i * 21, 18.5, "£2", size=7.5, fill=INK) for i in range(3)))
P["per"] = svg(path("M14 26h26l8 30H6z", fill=IRON, op=0.75) + circ(27, 20, 5) + text(27, 48, "1 kg", size=9, fill="#fff") +
               mu_tag(36, 6, 26, 16) + text(51, 18, "£3", size=9, fill=INK))
P["out-of"] = svg(rect(8, 4, 40, 56, rx=4, fill=SALT, op=0.6) + "".join(line(14, y, 40, y, sw=2) for y in (36, 44, 52)) +
                  circ(36, 18, 13, stroke=RED, sw=2.4) + text(36, 18, "68", size=9, fill=RED) + line(28, 20, 44, 20, stroke=RED, sw=1.2) +
                  text(36, 29, "80", size=8, fill=RED))
P["off-price"] = svg(path("".join(("M" if i == 0 else "L") + "%.1f %.1f" % (32 + (26 if i % 2 == 0 else 20) * math.cos(math.pi * i / 10), 32 + (26 if i % 2 == 0 else 20) * math.sin(math.pi * i / 10)) for i in range(20)) + "Z",
                          fill=RED, op=0.9) + text(32, 31, "30%", size=13, fill="#fff") + text(32, 44, "OFF", size=10, fill="#fff"))
P["discount"] = svg(mu_tag(2, 8, 58, 48) + text(36, 27, "£60", size=11, fill=INK) + line(25, 23, 47, 23, stroke=RED, sw=2.4) +
                    text(36, 47, "£51", size=15, fill=INK))
P["increase"] = svg(path("M6 6V56H60", sw=2.4) + rect(14, 38, 10, 18, fill=GREEN, op=0.85, sw=1.6) + rect(30, 28, 10, 28, fill=GREEN, op=0.85, sw=1.6) +
                    rect(46, 16, 10, 40, fill=GREEN, op=0.85, sw=1.6) + arrow(12, 30, 46, 8, stroke=GREEN, sw=2.8))
P["decrease"] = svg(path("M6 6V56H60", sw=2.4) + rect(14, 16, 10, 40, fill=RED, op=0.85, sw=1.6) + rect(30, 28, 10, 28, fill=RED, op=0.85, sw=1.6) +
                    rect(46, 38, 10, 18, fill=RED, op=0.85, sw=1.6) + arrow(12, 8, 46, 30, stroke=RED, sw=2.8))
P["convert"] = svg(mu_frac(32, 16, "3", "4", 10, PINK, WATER, w=10) + text(12, 56, "0.75", size=10) + text(52, 56, "75%", size=10) +
                   arrow(24, 22, 14, 40, sw=1.8) + arrow(24, 52, 40, 52, sw=1.8) + arrow(50, 40, 40, 22, sw=1.8))
