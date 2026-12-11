"""Ecology: a tree beside a pond; one leaf drifts down toward mushrooms at the roots, reeds and a lily pad in the water."""
SIZE = (320, 240)


def draw(a):
    # ---- ground line, broken where the pond begins
    a.ink(curve([(14, 196), (60, 192), (110, 194), (150, 196)]), w="fine")
    a.ink(curve([(286, 196), (304, 195)]), w="fine")
    # grass tufts
    for x, y in ((24, 195), (128, 195), (298, 195)):
        a.ink(poly([(x - 5, y - 9), (x, y), (x + 1, y - 12)]), w="hair", passes=1)
        a.ink(line(x + 2, y, x + 7, y - 8), w="hair", passes=1)
    # ---- the pond: teal water with ripples, a lily pad and reeds
    pond = curve([(150, 196), (190, 190), (250, 190), (288, 196), (270, 214), (210, 220), (160, 212)], closed=True)
    a.wash(pond, "teal")
    a.ink(curve([(146, 197), (160, 212), (210, 220), (270, 214), (290, 197)]), w="main")
    a.accent(curve([(160, 196), (190, 191), (250, 191), (280, 196)]), "teal")
    for x0, y0, w0 in ((178, 205, 22), (232, 210, 26)):
        a.accent(line(x0, y0, x0 + w0, y0), "teal", w="hair")
    pad = curve([(232, 199), (246, 194), (262, 197), (262, 202), (246, 205), (232, 202)], closed=True)
    a.wash(pad, "green")
    a.ink(pad, w="fine")
    a.ink(line(247, 199, 258, 197), w="hair", passes=1)
    for x, top, lean in ((268, 136, 6), (278, 150, -2), (286, 160, 8)):
        a.ink(curve([(x, 196), (x + lean * 0.3, 170), (x + lean, top)]), w="fine")
    a.wash(rect(266.5, 140, 7, 22, 3.5), "brown", dx=-1.2, dy=1.2)
    a.ink(rect(266.5, 140, 7, 22, 3.5), w="fine")
    a.ink(curve([(274, 176), (290, 162), (298, 166)]), w="hair", passes=1)
    # ---- the tree: brown trunk, a big green crown
    trunk = poly([(86, 194), (92, 150), (88, 118), (110, 118), (104, 150), (112, 194)], closed=True)
    a.wash(trunk, "brown")
    a.ink(poly([(86, 194), (92, 150), (88, 120)]), w="bold")
    a.ink(poly([(112, 194), (104, 150), (108, 120)]), w="bold")
    a.ink(curve([(96, 160), (98, 172), (95, 182)]), w="hair", passes=1)
    a.ink(curve([(93, 132), (80, 116), (74, 108)]), w="fine")
    a.ink(curve([(104, 134), (118, 118), (126, 112)]), w="fine")
    crown = curve([(64, 122), (40, 106), (40, 78), (58, 60), (66, 36), (98, 24), (128, 34), (146, 54), (160, 76),
                   (152, 104), (132, 122), (100, 126)], closed=True)
    a.wash(crown, "green")
    a.ink(crown, w="bold")
    for c in ([(62, 94), (72, 84), (86, 86)], [(102, 56), (114, 48), (126, 54)], [(116, 98), (128, 90), (140, 94)]):
        a.ink(curve(c), w="hair", passes=1)
    a.hl(curve([(56, 82), (62, 66), (76, 52)]))
    # ---- mushrooms at the roots (the decomposers)
    for x, h, r in ((128, 16, 13), (146, 10, 9)):
        cap = path("M%s %s Q%s %s %s %s Z" % (x - r, 194 - h, x, 194 - h - r * 1.5, x + r, 194 - h))
        a.wash(cap, "brown", dx=-1.5, dy=1.2)
        a.ink(cap, w="fine")
        a.ink(line(x - 2, 194 - h, x - 2, 194), w="fine", passes=1)
        a.ink(line(x + 2, 194 - h, x + 2, 194), w="fine", passes=1)
        a.dot(x - r * 0.3, 194 - h - r * 0.6, 1.3, "paper")
    # ---- a leaf on its way down (the cycle: crown, leaf, soil, roots)
    with a.group("art-float"):
        L = curve([(176, 108), (186, 100), (198, 102), (190, 112), (178, 112)], closed=True)
        a.wash(L, "green", dx=-1.5, dy=1.2)
        a.ink(L, w="fine")
        a.ink(line(176, 110, 194, 104), w="hair", passes=1)
        for k, (x, y) in enumerate(((166, 86), (172, 94), (174, 102))):
            a.dot(x, y, 1.3 - k * 0.2)
    # the cycle arrow, in teal, from the leaf down to the mushrooms
    a.accent(curve([(198, 124), (196, 150), (172, 172), (156, 178)]), "teal", w="fine")
    a.accent(poly([(164, 170), (155, 178), (166, 183)]), "teal", w="fine")
