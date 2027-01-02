"""EAL pictures for the words added with the January 2027 labs (moments, upthrust, solubility, half-life, titration,
ripple tank, earthquake, outbreak). Picture ids keep the prefix of their unit (fm-, at-, ml-, wv-, rk-, bd-).

Exec'd by tools/gen_eal_pics.py after sci_life.py, with its helpers (svg, rect, circ, path, line, text, arrow, beaker, g,
person, axes ...) and P in scope. Helpers here start with nl_."""

NL_PROTON = "#F8A39B"     # same two colours as the hand-drawn at- pictures
NL_NEUTRON = "#FFD75E"
NL_ROCK = "#C79A6B"


def nl_nucleus(cx, cy, r=5.5, n=7, c1=NL_PROTON, c2=NL_NEUTRON, sw=1.8):
    """A tight cluster of n balls (up to 7), protons and neutrons in turn."""
    out = ""
    for i in range(n - 1):
        t = i * 2 * math.pi / (n - 1) + 0.3
        out += circ(round(cx + r * 1.55 * math.cos(t), 1), round(cy + r * 1.55 * math.sin(t), 1), r, fill=c1 if i % 2 else c2, sw=sw)
    return out + circ(cx, cy, r, fill=c1, sw=sw)


def nl_ray(x, y, ang, n=3, step=5, amp=3.2, stroke=PURPLE, sw=2.6, head=4.5):
    """A wavy ray from (x, y) at angle ang (degrees) with an arrowhead."""
    d = "M0 0"
    for i in range(n):
        d += "q%s %s %s 0" % (step / 2, -amp * 2 if i % 2 == 0 else amp * 2, step)
    end = n * step + 3
    d += "H%s" % end
    return g("translate(%s %s) rotate(%s)" % (x, y, ang),
             path(d, stroke=stroke, sw=sw) + path("M%s %sL%s 0L%s %s" % (end - head, -head * 0.8, end, end - head, head * 0.8), stroke=stroke, sw=sw))


def nl_germ(cx, cy, r=5, fill=GREEN, sw=1.8, face=False):
    """A round, friendly germ with short knobs."""
    out = ""
    for i in range(8):
        t = i * math.pi / 4 + 0.2
        out += line(round(cx + r * math.cos(t), 1), round(cy + r * math.sin(t), 1),
                    round(cx + (r + 3) * math.cos(t), 1), round(cy + (r + 3) * math.sin(t), 1), sw=sw)
    out += circ(cx, cy, r, fill=fill, sw=sw)
    if face:
        out += circ(cx - r * 0.35, cy - r * 0.15, r * 0.16, fill="#1B1B1B", stroke="none") + circ(cx + r * 0.35, cy - r * 0.15, r * 0.16, fill="#1B1B1B", stroke="none")
    return out


def nl_shield(cx, top, w=28, h=34, fill=WATER, op=0.55, sw=2.5):
    k = w / 2
    return path("M%s %sQ%s %s %s %sV%sQ%s %s %s %sQ%s %s %s %sV%sQ%s %s %s %sZ" % (
        cx, top, cx + k * 0.5, top + h * 0.13, cx + k, top + h * 0.13, top + h * 0.5,
        cx + k, top + h * 0.82, cx, top + h, cx - k, top + h * 0.82, cx - k, top + h * 0.5, top + h * 0.13,
        cx - k * 0.5, top + h * 0.13, cx, top), fill=fill, op=op, sw=sw)


# ======================= forces and motion =======================
P["fm-moment"] = svg(g("rotate(9 28 36)", rect(4, 32, 54, 5, rx=2, fill=SAND, sw=2.2) + rect(44, 18, 13, 14, rx=2, fill=ORANGE, sw=2.2)) +
                     path("M28 39L38 58H18Z", fill=PURPLE) + line(8, 58, 46, 58, sw=2.5) +
                     path("M13 21A19 19 0 0 1 37 15", stroke=TEAL, sw=4) + path("M31.5 8.5L39 16L29.5 20", stroke=TEAL, sw=4) +
                     path("M53 46V58M48 53L53 59L58 53", stroke=RED, sw=4))
P["fm-upthrust"] = svg(path("M7 20H57V53a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4Z", fill=WATER, op=0.5, stroke="none") +
                       path("M7 20q6-4 12.5 0t12.5 0 12.5 0 12.500 0", stroke=WATER, sw=3) +
                       path("M7 8V53a4 4 0 0 0 4 4H53a4 4 0 0 0 4-4V8") +
                       rect(21, 25, 22, 13, rx=2, fill=ORANGE) +
                       path("M32 54V43M25.5 48L32 41.500L38.5 48", stroke=GREEN, sw=5))

# ======================= separating mixtures =======================
P["solubility"] = svg(axes(x0=14, y0=52, x1=60, y1=6) + path("M16 47C30 45 42 34 54 9", stroke=RED, sw=4) +
                      "".join(circ(x, y, 3, fill=YELLOW, sw=1.6) for (x, y) in ((25, 44.5), (38, 35), (48.5, 20))) +
                      text(6, 14, "g", size=13) + rect(20, 8, 10, 10, rx=1.5, fill=ORANGE, sw=2) + rect(25, 18, 8, 8, rx=1.5, fill=ORANGE, sw=2) +
                      text(38, 63, "°C", size=10))
P["saturated-solution"] = svg(beaker(level=20, liquid=WATER, op=0.6) +
                              "".join(circ(x, y, 1.5, fill="currentColor", stroke="none", op=0.7)
                                      for (x, y) in ((21, 25), (27, 27), (33, 24), (39, 27), (44, 24), (23, 32), (30, 33), (36, 32), (43, 33), (21, 39), (40, 39), (44, 40))) +
                              "".join(rect(x, y, 6.5, 6.5, rx=0.8, fill=ORANGE, sw=1.7) for (x, y) in ((18.5, 46), (25.3, 46), (32.1, 46), (38.9, 46), (28.7, 39.500))))

# ======================= atoms =======================
P["at-radioactive"] = svg(path("M32 5L60 55H4Z", fill=YELLOW, sw=3) +
                          "".join(g("rotate(%d 32 38)" % d, path("M29.8 34.200L25.500 26.700A13 13 0 0 1 38.500 26.700L34.200 34.200A4.4 4.4 0 0 0 29.800 34.200Z", fill="#1B1B1B", stroke="none"))
                                  for d in (60, 180, 300)) + circ(32, 38, 2.600, fill="#1B1B1B", stroke="none"))
P["at-radiation"] = svg(nl_nucleus(20, 40, 5.5) + nl_ray(31, 30, -42, n=4) + nl_ray(34, 43, 8, n=3, stroke=ORANGE) + nl_ray(18, 26, -95, n=3, stroke=TEAL))
P["at-background"] = svg(path("M2 52H62V61H2Z", fill=NL_ROCK, op=0.8, stroke="none") + line(2, 52, 62, 52) + person(32, 26.5, 0.84, fill=SKY) +
                         "".join(nl_ray(x, y, t, n=3, step=4, amp=2.6, sw=2.2, head=4)
                                 for (x, y, t) in ((5, 8, 45), (59, 8, 135), (32, 2, 90), (2, 34, 0), (62, 34, 180))))
P["at-decay"] = svg(nl_nucleus(14, 36, 4.6) + arrow(27, 36, 35, 36, sw=2.8) + nl_nucleus(49, 40, 4.6, c1=WATER, c2=NL_NEUTRON) +
                    circ(38, 13, 4, fill=RED, sw=1.8) + path("M45 27L41 19.500", stroke=RED, sw=2.4, dash="2 3.500") + path("M33 9L29.500 5.500M31 14H26", stroke=RED, sw=2.2))
P["at-half-life"] = svg(line(4, 58, 60, 58) + rect(7, 14, 12, 44, fill=PURPLE, sw=2) + rect(25, 36, 12, 22, fill=PURPLE, sw=2) + rect(43, 47, 12, 11, fill=PURPLE, sw=2) +
                        text(13, 10, "1", size=11) + text(31, 32, "½", size=13) + text(49, 43.500, "¼", size=13) +
                        circ(49, 16, 10, fill=SALT, op=0.9) + path("M49 10V16L53.500 18.500", stroke=RED, sw=2.4))

# ======================= moles =======================
P["ml-titre"] = svg(rect(16, 3, 14, 48, rx=2, fill=SALT, op=0.5) + rect(17.3, 36, 11.400, 15, fill=CHM_BLUE, stroke="none", op=0.55) +
                    rect(17.3, 12, 11.400, 24, fill=YELLOW, stroke="none", op=0.55) +
                    line(16, 12, 30, 12, sw=2.4) + line(16, 36, 30, 36, sw=2.4) +
                    line(12, 53, 34, 53, sw=3) + path("M21 51V58L23 62L25 58V51", sw=2) +
                    path("M39 13V35M34.500 17.500L39 12.500L43.500 17.500M34.500 30.500L39 35.500L43.500 30.500", stroke=RED, sw=3) +
                    text(54, 28, "cm³", size=9))

# ======================= waves =======================
P["wv-diff"] = svg("".join(line(x, 8, x, 56, stroke=WATER, sw=3.4) for x in (5, 13, 21)) +
                   rect(27, 4, 5, 20, rx=1, fill=IRON, sw=2) + rect(27, 40, 5, 20, rx=1, fill=IRON, sw=2) +
                   "".join(path("M%s %sA%s %s 0 0 1 %s %s" % (round(32 + r * math.cos(1.25), 1), round(32 - r * math.sin(1.25), 1), r, r,
                                                             round(32 + r * math.cos(1.25), 1), round(32 + r * math.sin(1.25), 1)), stroke=WATER, sw=3.4)
                           for r in (11, 19, 27)))

# ======================= rocks and plates =======================
P["rk-seis"] = svg(rect(3, 7, 58, 50, rx=3, fill="#FFF3D0") + path("M4.500 47H59.500", stroke="#C9B27A", sw=1.4) + path("M10 47V51M20 47V51M30 47V51M40 47V51M50 47V51", stroke="#C9B27A", sw=1.4) +
                   path("M6 32H14L16 28L18.500 36L21 29L23 34L24.500 32H33L36 20L40 43L44 21L48 41L51 29L53 34L54.500 32H58", stroke=RED, sw=3) +
                   text(18, 21, "P", size=12, fill="#1B1B1B") + text(53, 20, "S", size=12, fill="#1B1B1B"))
P["rk-pwave"] = svg(rect(4, 26, 56, 26, rx=2, fill=NL_ROCK, op=0.85) +
                    "".join(line(x, 26, x, 52, sw=2) for x in (9, 12, 15, 18, 25, 32, 36, 39, 42, 45, 52)) +
                    path("M8 14H34M14 8.500L7.500 14L14 19.500M28 8.500L34.500 14L28 19.500", stroke=RED, sw=3.600) + text(50, 20, "P", size=18))
P["rk-swave"] = svg(path("M4 38Q11 24 18 38T32 38 46 38 60 38V56Q53 70 46 56T32 56 18 56 4 56Z".replace("Q53 70 46 56T32 56 18 56 4 56", "Q53 69 46 56T32 56 18 56 4 56"), fill=NL_ROCK, op=0.85) +
                    path("M14 4V24M8.500 9.500L14 3.500L19.500 9.500M8.500 18.500L14 24.500L19.500 18.500", stroke=RED, sw=3.600) + text(50, 20, "S", size=18))

# ======================= body at work =======================
P["bd-vaccine"] = svg(rect(10, 4, 16, 8, rx=2, fill=IRON) + path("M13 12V17Q7 19 7 25V54a5 5 0 0 0 5 5H24a5 5 0 0 0 5-5V25Q29 19 23 17V12", fill=SALT, op=0.6) +
                      path("M8.300 34H27.700V54a3.700 3.700 0 0 1-3.700 3.700H12a3.700 3.700 0 0 1-3.700-3.700Z", fill=TEAL, op=0.75, stroke="none") +
                      nl_shield(46, 20, 28, 34, fill=YELLOW, op=0.9) + path("M39 36l5 6 9-11", stroke=GREEN, sw=4.500))
P["bd-outbreak"] = svg("".join(line(32, 32, x, y, sw=2.2) for (x, y) in ((11, 15), (53, 15), (11, 50), (53, 50))) +
                       g("translate(0 2)", person(32, 12, 1.0, fill=ORANGE)) +
                       "".join(person(x, y, 0.62, fill=c, sw=2) for (x, y, c) in ((10, 3, ORANGE), (54, 3, ORANGE), (10, 41, ORANGE), (54, 41, SKY))))
P["bd-contagious"] = svg(person(14, 20, 1.05, fill=ORANGE) + person(50, 20, 1.05, fill=SKY) + path("M20 13Q32 2 43 12M36.500 12.500L43.500 12.500L43 5.500", stroke=RED, sw=3) +
                         nl_germ(32, 24, 3.600, sw=1.6))
P["bd-infection"] = svg(path("M26 4C40 2 56 10 58 26S50 58 34 60 6 50 5 34 12 6 26 4Z", fill=CELL, op=0.75) +
                        nl_germ(21, 23, 5) + nl_germ(40, 20, 5) + nl_germ(44, 39, 5) + nl_germ(25, 42, 5))
P["bd-immune"] = svg(nl_shield(25, 5, 42, 54, fill=YELLOW, op=0.75) + person(25, 15, 0.95, fill=SKY) +
                     nl_germ(56, 12, 4) + line(58, 23, 50, 32, stroke=RED, sw=3) + arrow(50, 32, 60, 43, stroke=RED, sw=3, head=7))
