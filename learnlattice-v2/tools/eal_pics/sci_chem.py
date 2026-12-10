"""EAL pictures for the acids-and-alkalis and chemical-reactions units (exec'd by tools/gen_eal_pics.py).

Helpers and colours from gen_eal_pics.py are in scope. Local helpers start with chm_ so they cannot clash with other
picture files. Generic words use chem- picture names for the same reason."""

CHM_PH = ["#E5484D", "#F2994A", "#F5C842", "#3DBB6B", "#2BA8A0", "#3A7BD5", "#8B6CD9"]
CHM_BLUE = "#3A7BD5"
CHM_CU = "#C8743A"
CHM_RUST = "#B5562B"
CHM_ZINC = "#B8C2CC"
CHM_DARK = "#1B1B1B"


def chm_ph_bar(y=30, hl=None, x=4, w=56, h=14):
    seg = w / 7.0
    out = ""
    for i, c in enumerate(CHM_PH):
        op = 0.95 if (hl is None or i in hl) else 0.22
        out += rect(x + i * seg, y, seg, h, fill=c, stroke="none", op=op)
    out += rect(x, y, w, h, rx=3)
    return out


def chm_drop(cx, cy, r, fill, sw=2):
    return path("M%s %sC%s %s %s %s %s %sA%s %s 0 0 1 %s %sC%s %s %s %s %s %sZ" % (
        cx, cy - 1.8 * r, cx + 0.3 * r, cy - 1.1 * r, cx + r, cy - 0.5 * r, cx + r, cy + 0.1 * r,
        r, r, cx - r, cy + 0.1 * r, cx - r, cy - 0.5 * r, cx - 0.3 * r, cy - 1.1 * r, cx, cy - 1.8 * r), fill=fill, sw=sw)


def chm_tube(x, top, bottom, level, fill, w=12, op=0.8):
    r = w / 2.0
    out = ""
    if level is not None:
        out += path("M%s %sV%sa%s %s 0 0 0 %s 0V%sZ" % (x, level, bottom - r, r, r, w, level), fill=fill, stroke="none", op=op)
    out += path("M%s %sV%sa%s %s 0 0 0 %s 0V%s" % (x, top, bottom - r, r, r, w, top))
    out += line(x - 2, top, x + w + 2, top)
    return out


def chm_cube(x, y, s, fill, op=0.9, sw=2):
    """Isometric cube; (x, y) is the top corner of the top face."""
    h = s * 0.5
    top = path("M%s %sL%s %sL%s %sL%s %sZ" % (x, y, x + s, y + h, x, y + 2 * h, x - s, y + h), fill=fill, op=op, sw=sw)
    left = path("M%s %sL%s %sV%sL%s %sZ" % (x - s, y + h, x, y + 2 * h, y + 2 * h + s, x - s, y + h + s), fill=fill, op=op * 0.7, sw=sw)
    right = path("M%s %sL%s %sV%sL%s %sZ" % (x + s, y + h, x, y + 2 * h, y + 2 * h + s, x + s, y + h + s), fill=fill, op=op * 0.45, sw=sw)
    return left + right + top


def chm_bottle(label, colour, size=11):
    return (rect(16, 18, 32, 40, rx=6, fill=SALT, op=0.5) + rect(25, 9, 14, 9, fill=SALT, op=0.5) +
            rect(22, 3, 20, 7, rx=2, fill=IRON, op=0.9) + rect(19, 28, 26, 20, rx=3, fill=colour, op=0.95, sw=2) +
            text(32, 38 + size * 0.36, label, size=size, fill="#fff"))


def chm_rxn(hl=None):
    out = ""
    if hl == "l":
        out += rect(1, 18, 30, 28, rx=8, fill=YELLOW, op=0.35, stroke=YELLOW, sw=2)
    if hl == "r":
        out += rect(40, 18, 23, 28, rx=8, fill=YELLOW, op=0.35, stroke=YELLOW, sw=2)
    dim = 0.35 if hl == "r" else None
    out += circ(9, 32, 6.5, fill=ORANGE, op=dim) + text(16.5, 36, "+", size=11) + circ(24, 32, 6.5, fill=WATER, op=dim)
    out += arrow(31, 32, 40, 32, sw=2.4)
    dim = 0.35 if hl == "l" else None
    out += circ(47, 32, 6.5, fill=ORANGE, op=dim) + circ(56, 32, 6.5, fill=WATER, op=dim)
    return out


def chm_sparkle(cx, cy, r=4, fill=YELLOW):
    return path("M%s %sL%s %sL%s %sL%s %sL%s %sL%s %sL%s %sL%s %sZ" % (
        cx, cy - r, cx + r * 0.3, cy - r * 0.3, cx + r, cy, cx + r * 0.3, cy + r * 0.3, cx, cy + r, cx - r * 0.3, cy + r * 0.3,
        cx - r, cy, cx - r * 0.3, cy - r * 0.3), fill=fill, sw=1.4)


def chm_nail(fill=IRON, op=0.75, y=30):
    return (rect(6, y - 10, 6, 20, rx=1.5, fill=fill, op=op) + path("M12 %sH48L58 %sL48 %sH12Z" % (y - 4, y, y + 4), fill=fill, op=op))


def chm_cell(hl=None):
    """Electrolysis cell: beaker of blue solution, two electrodes, battery above. hl: 'cat', 'an' or 'el'."""
    out = beaker(level=30, liquid=CHM_BLUE, op=0.4, x=8, w=48, top=22, bottom=60)
    for (x, side) in ((20, "cat"), (40, "an")):
        on = hl in (side, None) or (hl == "el" and side == "cat")
        fill = CHM_CU if (side == "cat" and hl == "cat") else (CHM_CU if hl in (None, "el") else IRON)
        out += rect(x - 3, 16, 6, 36, rx=1, fill=fill, op=0.95 if on else 0.3, sw=2.5 if on else 1.6)
    if hl == "cat":
        out += rect(15.5, 32, 9, 20, rx=2, fill=CHM_CU, op=0.95, sw=1.4)
    out += path("M20 16V8H29M35 8H40V16", sw=2)
    out += line(29, 3, 29, 13, sw=2.6) + line(35, 5.5, 35, 10.5, sw=4)
    if hl == "cat":
        out += circ(10, 12, 6, fill=CHM_BLUE, sw=1.6) + line(7, 12, 13, 12, stroke="#fff", sw=2.2)
    if hl == "an":
        out += circ(54, 12, 6, fill=RED, sw=1.6) + path("M51 12h6M54 9v6", stroke="#fff", sw=2.2)
    if hl == "el":
        out += arrow(56, 6, 44, 18, stroke=ORANGE, sw=2.5)
    return out


def chm_graph():
    return path("M8 6V56H60", sw=2.4)


# ---------------- acids and alkalis ----------------
P["acid"] = svg(beaker(level=26, liquid=RED, op=0.5) + text(32, 46, "pH 2", size=9.5) +
                circ(50, 12, 9, fill=YELLOW) + circ(50, 12, 5.5, fill="#FFF3B0", sw=1.4) +
                path("M50 6.5V17.5M44.5 12H55.5M46 8l8 8M54 8l-8 8", sw=1, stroke=YELLOW))
P["alkali"] = svg(beaker(level=26, liquid=CHM_BLUE, op=0.5) + text(32, 46, "pH 12", size=9) +
                  circ(49, 11, 6, stroke=WATER, sw=2) + circ(57, 19, 3.5, stroke=WATER, sw=2) + circ(44, 20, 3, stroke=WATER, sw=2))
P["acidic"] = svg(chm_ph_bar(y=34, hl={0, 1, 2}) + chm_drop(16, 20, 6, RED) + text(16, 60, "&lt; 7", size=11))
P["alkaline"] = svg(chm_ph_bar(y=34, hl={4, 5, 6}) + chm_drop(48, 20, 6, CHM_BLUE) + text(48, 60, "> 7", size=11))
P["neutral"] = svg(chm_ph_bar(y=34, hl={3}) + circ(32, 18, 10, fill=GREEN) + text(32, 22.5, "7", size=13, fill="#fff") +
                   path("M32 28v4", sw=2))
P["ph-scale"] = svg(chm_ph_bar(y=22, h=18) + text(8, 54, "0", size=11) + text(32, 54, "7", size=11) + text(56, 54, "14", size=11) +
                    line(32, 42, 32, 45, sw=2) + text(32, 15, "pH", size=12))
P["indicator"] = svg(ell(32, 7, 6, 5, fill=PURPLE) + rect(29.5, 11, 5, 15, rx=1.5, fill=SALT, op=0.6) + path("M30.5 26L32 31L33.5 26", sw=1.8) +
                     chm_drop(32, 39, 2.6, PURPLE, sw=1.4) +
                     chm_tube(8, 30, 62, 44, RED) + chm_tube(44, 30, 62, 44, GREEN))
P["universal-indicator"] = svg("".join(chm_tube(4 + i * 12, 14, 58, 30, c, w=9) for i, c in enumerate((RED, ORANGE, GREEN, CHM_BLUE, PURPLE))))
P["neutralisation"] = svg(chm_drop(18, 15, 5.5, RED) + text(32, 18, "+", size=13) + chm_drop(46, 15, 5.5, CHM_BLUE) +
                          arrow(32, 22, 32, 31, sw=2.2) + beaker(level=46, liquid=GREEN, op=0.6, x=18, w=28, top=34, bottom=62))
P["phenolphthalein"] = svg(flask(cx=17, top=26, bottom=60, level=46, liquid=WATER, op=0.15) +
                           flask(cx=47, top=26, bottom=60, level=46, liquid=PINK, op=0.85) +
                           path("M20 14Q32 4 44 14", sw=2.2) + path("M40 10.5l4 3.5-5 1.5", sw=2.2))
P["hydrochloric-acid"] = svg(chm_bottle("HCl", RED))
P["sodium-hydroxide"] = svg(chm_bottle("NaOH", CHM_BLUE, size=9.5))
P["sodium-chloride"] = svg(chm_cube(22, 18, 12, SALT) + chm_cube(43, 22, 9, SALT) + chm_cube(33, 34, 8, SALT) +
                           text(32, 62, "NaCl", size=10))
P["titration"] = svg(line(8, 4, 8, 60, sw=2.4) + rect(4, 59, 18, 3, rx=1, fill="currentColor") + line(8, 16, 28, 16, sw=2) +
                     rect(28, 3, 8, 34, rx=1.5, fill=SALT, op=0.6) + rect(29.5, 12, 5, 25, fill=CHM_BLUE, stroke="none", op=0.5) +
                     "".join(line(36, y, 39, y, sw=1.3) for y in (8, 14, 20, 26, 32)) +
                     line(26, 38, 38, 38, sw=2.4) + path("M30.5 37V42L32 45L33.5 42V37", sw=1.8) +
                     chm_drop(32, 49, 1.8, CHM_BLUE, sw=1.2) + flask(cx=32, top=50, bottom=63, level=58, liquid=PINK, op=0.8))
P["burette"] = svg(rect(24, 3, 14, 46, rx=2, fill=SALT, op=0.5) + rect(25.5, 14, 11, 35, fill=CHM_BLUE, stroke="none", op=0.5) +
                   path("M25.5 14Q31 18 36.5 14", stroke=CHM_BLUE, sw=1.8) +
                   "".join(line(38, y, 43 if i % 2 == 0 else 41, y, sw=1.4) for i, y in enumerate(range(8, 48, 5))) +
                   line(20, 51, 42, 51, sw=3) + circ(44, 51, 2.5, fill=IRON, sw=1.4) + path("M29 49V56L31 61L33 56V49", sw=2) +
                   path("M4 16q5-5 10 0q-5 5-10 0z", sw=1.6) + line(15, 16, 24, 16, sw=1.4, dash="2 2"))
P["end-point"] = svg(flask(cx=30, top=28, bottom=62, level=48, liquid=PINK, op=0.5) + rect(25, 2, 10, 12, rx=2, fill=SALT, op=0.6) +
                     path("M28 14V18L30 21L32 18V14", sw=1.8) + chm_drop(30, 27, 2.6, PINK, sw=1.4) +
                     chm_sparkle(52, 14, 7) + chm_sparkle(46, 30, 4))
P["antacid"] = svg(beaker(level=22, liquid=WATER, op=0.35) + ell(32, 48, 11, 4.5, fill=SALT, sw=2) + line(25, 48, 39, 48, sw=1.2) +
                   "".join(circ(x, y, r, sw=1.6) for (x, y, r) in ((26, 38, 2.2), (35, 34, 2.6), (30, 28, 1.8), (39, 26, 2), (24, 30, 1.6), (33, 41, 1.6))) +
                   path("M46 6l4-3 4 3M52 13l4-3 4 3", sw=1.8))
P["irritant"] = svg(path("M32 4L60 32L32 60L4 32Z", fill="#fff", stroke=RED, sw=4) +
                    rect(29, 18, 6, 19, rx=3, fill=CHM_DARK, stroke="none") + circ(32, 44, 3.5, fill=CHM_DARK, stroke="none"))
P["base-chem"] = svg(beaker(level=32, liquid=GREEN, op=0.55, top=22) + line(4, 6, 30, 18, sw=3) + ell(32, 18, 6, 3, fill=SALT, sw=1.8) +
                     "".join(circ(x, y, 1.4, fill="currentColor", stroke="none", op=0.55) for (x, y) in ((33, 24), (30, 27), (35, 29))) +
                     chm_sparkle(52, 10, 6, GREEN))
P["salt-chem"] = svg(chm_cube(17, 26, 11, SALT) + chm_cube(45, 22, 11, CHM_BLUE) + chm_cube(31, 8, 9, GREEN) +
                     path("M4 58H60", sw=2))
P["strong-acid"] = svg(beaker(level=18, liquid=SKY, op=0.3) +
                       "".join(circ(x, y, 2.6, fill=RED, sw=1.3) for (x, y) in ((22, 26), (42, 26), (32, 37), (22, 48), (42, 48))) +
                       "".join(circ(x, y, 3.4, fill=YELLOW, sw=1.3) for (x, y) in ((32, 25), (22, 37), (42, 37), (32, 49))))
P["weak-acid"] = svg(beaker(level=18, liquid=SKY, op=0.3) +
                     "".join(circ(x + 5, y, 3.4, fill=YELLOW, sw=1.3) + circ(x, y, 2.6, fill=RED, sw=1.3)
                             for (x, y) in ((21, 26), (34, 32), (21, 40), (34, 47))) +
                     circ(42, 24, 2.6, fill=RED, sw=1.3) + circ(24, 51, 3.4, fill=YELLOW, sw=1.3))
P["range-indicator"] = svg(chm_ph_bar(y=34, hl={1, 2}) + path("M12 28V22H28V28", stroke=ORANGE, sw=3) + line(20, 22, 20, 14, stroke=ORANGE, sw=3) +
                           circ(20, 10, 5, fill=ORANGE) + text(8, 60, "3", size=10) + text(28, 60, "4", size=10))
P["test-acids"] = svg(rect(4, 26, 56, 32, rx=6, fill=SALT, op=0.6) +
                      "".join(circ(13 + i * 13, 35 + j * 14, 4.5, fill=c, sw=1.6) for j, row in enumerate(((RED, PINK, PURPLE, GREEN), (YELLOW, CHM_BLUE, ORANGE, None)))
                              for i, c in enumerate(row) if c) +
                      ell(51, 6, 5, 4, fill=PURPLE) + rect(48.5, 9, 5, 10, rx=1.5, fill=SALT, op=0.6) + path("M49.5 19L51 23L52.5 19", sw=1.6))
P["chem-classify"] = svg("".join(rect(x, 38, 16, 22, rx=3, fill=c, op=0.45) for (x, c) in ((3, RED), (24, GREEN), (45, CHM_BLUE))) +
                         circ(11, 10, 4, fill=RED) + circ(32, 8, 4, fill=GREEN) + circ(53, 10, 4, fill=CHM_BLUE) +
                         arrow(11, 16, 11, 33, sw=2) + arrow(32, 14, 32, 33, sw=2) + arrow(53, 16, 53, 33, sw=2))
P["chem-record"] = svg(rect(10, 8, 38, 52, rx=4, fill=SALT, op=0.6) + rect(20, 4, 18, 8, rx=2, fill=IRON) +
                       path("M15 20H43M15 31H43M15 42H43M15 53H43M27 20V53", sw=1.5) +
                       path("M44 48l12-22 4 2-12 22-5 2z", fill=YELLOW, sw=2))
P["chem-interpret"] = svg(chm_graph() + path("M12 50C24 49 28 48 30 44S32 16 36 13S48 11 58 10", stroke=PURPLE, sw=2.6) +
                          circ(32, 30, 9, fill=SKY, op=0.3) + circ(32, 30, 9, sw=2.4) + line(39, 37, 48, 46, sw=4))
P["chem-justify"] = svg(rect(8, 6, 48, 16, rx=4, fill=YELLOW, op=0.9) + path("M26 14l4 4 8-8", stroke=CHM_DARK, sw=2.6) +
                        rect(13, 22, 10, 30, fill=SKY, op=0.8) + rect(41, 22, 10, 30, fill=SKY, op=0.8) + rect(27, 22, 10, 30, fill=SKY, op=0.8) +
                        rect(6, 52, 52, 6, rx=2, fill=IRON, op=0.6))

# ---------------- chemical reactions ----------------
P["chemical-reaction"] = svg(chm_rxn() + chm_sparkle(36, 18, 5) + chm_sparkle(48, 48, 3.5) + chm_sparkle(14, 48, 3))
P["reactant"] = svg(chm_rxn("l"))
P["product-chem"] = svg(chm_rxn("r"))
P["word-equation"] = svg(rect(2, 14, 60, 36, rx=6, fill=SALT, op=0.35) +
                         rect(5, 24, 12, 16, rx=3, fill=ORANGE, op=0.9, sw=2) + text(20.5, 36, "+", size=10) + rect(24, 24, 12, 16, rx=3, fill=WATER, op=0.9, sw=2) +
                         arrow(38, 32, 45, 32, sw=2) + rect(47, 24, 12, 16, rx=3, fill=GREEN, op=0.9, sw=2) +
                         "".join(line(x + 3, y, x + 9, y, stroke=CHM_DARK, sw=1.6) for x in (5, 24, 47) for y in (30, 35)))
P["exothermic"] = svg(beaker(level=30, liquid=ORANGE, op=0.4, x=16, w=32, top=18, bottom=58) +
                      thermometer(x=32, top=6, bottom=50, level=14, liquid=RED, ticks=False) +
                      arrow(14, 40, 4, 40, stroke=RED, sw=2.6) + arrow(50, 40, 60, 40, stroke=RED, sw=2.6) +
                      arrow(14, 26, 5, 20, stroke=RED, sw=2.6) + arrow(50, 26, 59, 20, stroke=RED, sw=2.6))
P["endothermic"] = svg(beaker(level=30, liquid=WATER, op=0.4, x=16, w=32, top=18, bottom=58) +
                       thermometer(x=32, top=6, bottom=50, level=38, liquid=CHM_BLUE, ticks=False) +
                       arrow(4, 40, 14, 40, stroke=CHM_BLUE, sw=2.6) + arrow(60, 40, 50, 40, stroke=CHM_BLUE, sw=2.6) +
                       arrow(5, 20, 14, 26, stroke=CHM_BLUE, sw=2.6) + arrow(59, 20, 50, 26, stroke=CHM_BLUE, sw=2.6))
P["combustion"] = svg(rect(25, 36, 14, 24, rx=2, fill=SALT, op=0.8) + line(32, 36, 32, 31, sw=2) + fire(32, 33, 18) +
                      circ(6, 24, 3.2, fill=RED, sw=1.4) + circ(11, 24, 3.2, fill=RED, sw=1.4) + arrow(15, 24, 22, 24, sw=2) +
                      arrow(40, 14, 48, 8, sw=2) + circ(53, 7, 3.5, fill=IRON, sw=1.4) + circ(57, 14, 3, fill=WATER, sw=1.4))
P["fuel-burner"] = svg(path("M14 44Q14 36 24 36H40Q50 36 50 44V56a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4Z", fill=SALT, op=0.5) +
                       path("M16 46H48V56a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4Z", fill=WATER, stroke="none", op=0.5) +
                       rect(27, 30, 10, 7, rx=1.5, fill=IRON, op=0.9) + line(32, 30, 32, 26, sw=2) + fire(32, 28, 20))
P["conservation-of-mass"] = svg(rect(6, 44, 52, 16, rx=4, fill=IRON, op=0.35) + rect(11, 48, 28, 9, rx=2, fill=CHM_DARK, stroke="none") +
                                text(25, 55.5, "50.00", size=7.5, fill="#7CFFB2") + line(16, 44, 48, 44, sw=3) +
                                flask(cx=32, top=12, bottom=42, level=32, liquid=WATER, op=0.5) + rect(26.5, 7, 11, 7, rx=1.5, fill=IRON) +
                                circ(52, 14, 8, fill=GREEN) + path("M48.5 12h7M48.5 16h7", stroke="#fff", sw=2))
P["chem-collision"] = svg(circ(15, 32, 9, fill=ORANGE) + circ(49, 32, 9, fill=WATER) +
                          path("M32 20l2.5 7 7-2.5-4.5 6 6 4-7.5.5 1 7.5-5-5.5-5 5.5 1-7.5-7.5-.5 6-4-4.5-6 7 2.5z", fill=YELLOW, sw=1.6) +
                          line(1, 26, 5, 26, sw=2) + line(1, 38, 5, 38, sw=2) + line(59, 26, 63, 26, sw=2) + line(59, 38, 63, 38, sw=2))
P["activation-energy"] = svg(chm_graph() + path("M10 42H18C26 42 26 12 34 12S42 50 50 50H58", stroke=ORANGE, sw=2.8) +
                             line(10, 12, 30, 12, sw=1.4, dash="2 3") + arrow(22, 41, 22, 15, stroke=RED, sw=2.6))
P["chem-surface-area"] = svg(chm_cube(15, 18, 11, SALT) + arrow(28, 32, 36, 32, sw=2.2) +
                             chm_cube(46, 12, 5, SALT, sw=1.4) + chm_cube(56, 18, 5, SALT, sw=1.4) + chm_cube(44, 28, 5, SALT, sw=1.4) +
                             chm_cube(55, 34, 5, SALT, sw=1.4) + chm_cube(45, 43, 5, SALT, sw=1.4) + chm_cube(56, 48, 4, SALT, sw=1.4))
P["rust"] = svg(chm_nail() + ell(26, 30, 5, 3.5, fill=CHM_RUST, stroke="none") + ell(38, 29, 4, 3, fill=CHM_RUST, stroke="none") +
                ell(9, 24, 2, 3, fill=CHM_RUST, stroke="none") + circ(44, 31, 2, fill=CHM_RUST, stroke="none") +
                chm_drop(18, 50, 5, WATER) + circ(40, 50, 3.4, fill=RED, sw=1.4) + circ(46, 50, 3.4, fill=RED, sw=1.4))
P["galvanised"] = svg(path("M11 23H49L60 32L49 41H11Z", stroke=CHM_ZINC, sw=5) + chm_nail(fill=IRON, y=32) +
                      path("M48 4l9 3v7c0 6-4 9-9 11-5-2-9-5-9-11V7z", fill=GREEN, sw=2) + path("M44 13l3 3 5-6", stroke="#fff", sw=2.2) +
                      text(32, 60, "Zn", size=11))
P["displacement"] = svg(beaker(level=24, liquid=CHM_BLUE, op=0.45) + rect(27, 4, 10, 48, rx=1.5, fill=CHM_ZINC, op=0.95) +
                        rect(25.5, 30, 13, 22, rx=2, fill=CHM_CU, sw=1.6) +
                        "".join(circ(x, y, 1.8, fill=CHM_CU, stroke="none") for (x, y) in ((20, 48), (44, 47), (22, 38), (43, 36))) +
                        text(32, 15, "Zn", size=8, fill=CHM_DARK))
P["reactivity-series"] = svg("".join(rect(14, y, w, 11, rx=3, fill=c, op=0.95, sw=2) + text(20, y + 8.5, s, size=8.5, fill=CHM_DARK, anchor="start")
                                     for (y, w, c, s) in ((6, 46, YELLOW, "Mg"), (21, 38, CHM_ZINC, "Zn"), (36, 30, SAND, "Fe"), (51, 22, CHM_CU, "Cu"))) +
                             arrow(6, 6, 6, 60, sw=2.4))
P["electrolysis"] = svg(chm_cell())
P["electrode"] = svg(chm_cell("el"))
P["cathode"] = svg(chm_cell("cat"))
P["anode"] = svg(chm_cell("an"))
P["chem-ion"] = svg(circ(28, 36, 18, fill=CHM_CU, op=0.9) + text(28, 41, "Cu", size=15, fill=CHM_DARK) +
                    circ(49, 15, 10, fill=YELLOW) + text(49, 19, "2+", size=10, fill=CHM_DARK))
P["flame-test"] = svg(path("M32 6C40 16 42 24 38 32C37 35 36 37 35 38H29C28 37 27 35 26 32C22 24 24 16 32 6Z", fill="#2BC4A0", sw=2) +
                      path("M32 20C35 25 35 30 33 36H31C29 30 29 25 32 20Z", fill=CHM_BLUE, stroke="none", op=0.6) +
                      rect(28, 38, 8, 18, fill=IRON, op=0.8) + rect(18, 56, 28, 5, rx=2, fill=IRON, op=0.8) +
                      line(60, 8, 41, 22, sw=2) + circ(38.5, 24, 3, sw=2))
P["chem-oxygen"] = svg(circ(23, 32, 13, fill=RED) + circ(41, 32, 13, fill=RED) + text(23, 37, "O", size=13, fill="#fff") +
                       text(41, 37, "O", size=13, fill="#fff"))
P["chem-carbon-dioxide"] = svg(circ(13, 32, 10, fill=RED) + circ(51, 32, 10, fill=RED) + circ(32, 32, 12, fill="#4A4F57") +
                               text(13, 36.5, "O", size=11, fill="#fff") + text(51, 36.5, "O", size=11, fill="#fff") + text(32, 36.5, "C", size=12, fill="#fff"))
P["chem-react"] = svg(beaker(level=26, liquid=SKY, op=0.35) + rect(20, 46, 24, 4, rx=1, fill=CHM_ZINC, sw=1.8) +
                      "".join(circ(x, y, r, sw=1.6) for (x, y, r) in ((24, 40, 2.2), (32, 36, 2.6), (40, 40, 2), (28, 30, 1.8), (37, 30, 2.2), (31, 43, 1.4))) +
                      chm_sparkle(50, 10, 6) + chm_sparkle(14, 12, 4))
P["chem-burn"] = svg(line(4, 60, 26, 38, sw=3) + line(8, 62, 28, 42, sw=3) + line(26, 38, 38, 26, stroke=CHM_ZINC, sw=3) +
                     circ(42, 22, 15, fill=YELLOW, op=0.45, stroke="none") +
                     path("M42 8l3 9 9-3-6 7 7 6-9 0 1 9-5-7-5 7 1-9-9 0 7-6-6-7 9 3z", fill="#fff", sw=1.8))
P["chem-charge"] = svg(circ(17, 24, 13, fill=SALT, op=0.6) + text(17, 29, "A", size=13) + text(32, 29, "×", size=13) +
                       circ(48, 24, 13, fill=SALT, op=0.6) + path("M48 16V24L54 28", sw=2.4) +
                       circ(32, 51, 10, fill=YELLOW) + text(32, 55.5, "C", size=12, fill=CHM_DARK))
P["chem-deposit"] = svg(rect(6, 24, 52, 36, rx=4, fill=CHM_BLUE, op=0.3, stroke="none") + rect(28, 4, 8, 52, rx=1.5, fill=IRON, op=0.7) +
                        rect(26, 30, 12, 26, rx=2, fill=CHM_CU, sw=1.6) +
                        "".join(circ(x, y, 2.8, fill=CHM_CU, sw=1.2) + arrow(x + (4 if x < 32 else -4), y, x + (11 if x < 32 else -11), y, sw=1.6, head=3.5)
                                for (x, y) in ((10, 36), (12, 50), (54, 40), (52, 53))))
P["chem-state"] = svg(speech() + line(14, 25, 30, 25, sw=3.5) + circ(34, 25, 1.8, fill="currentColor", stroke="none") +
                      circ(52, 50, 9, fill=GREEN) + path("M48 50l3 3 5-6", stroke="#fff", sw=2.4))
P["chem-analyse"] = svg(path("M28 36L28 14A22 22 0 1 0 50 36Z", fill=WATER, op=0.8) + path("M28 36L50 36A22 22 0 0 0 43.6 20.4Z", fill=YELLOW, op=0.9) +
                        path("M33 31L48.6 15.4A22 22 0 0 0 33 9Z", fill=ORANGE, op=0.9))
P["chem-discuss"] = svg(path("M6 8H32a4 4 0 0 1 4 4V26a4 4 0 0 1-4 4H16l-6 6V30H6a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4Z", fill=SKY, op=0.6) +
                        path("M58 30H32a4 4 0 0 0-4 4V48a4 4 0 0 0 4 4H48l6 6V52H58a4 4 0 0 0 4-4V34a4 4 0 0 0-4-4Z", fill=ORANGE, op=0.6) +
                        path("M14 19h10M19 14v10", stroke=GREEN, sw=3) + path("M40 41h10", stroke=RED, sw=3))
P["chem-suggest"] = svg(path("M32 10a14 14 0 0 0-8 25.5V42h16v-6.5A14 14 0 0 0 32 10z", fill=YELLOW, sw=2.4) +
                        line(26, 48, 38, 48, sw=2.4) + line(28, 54, 36, 54, sw=2.4) +
                        path("M32 2v3M12 24h-4M56 24h-4M16 10l-3-3M48 10l3-3", sw=2) + path("M28 30l4-6 4 6", sw=1.6))
