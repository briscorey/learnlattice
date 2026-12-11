"""Chemistry: a conical flask of warm amber liquid, bubbling, with a teal test tube leaning beside it."""
SIZE = (320, 240)


def tilt(pts, ang=12, ox=246, oy=204):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return [(ox + x * c - y * s, oy + x * s + y * c) for x, y in pts]


def draw(a):
    # liquid: warm amber, pooling orange at the bottom
    a.wash(curve([(108, 147), (130, 141), (152, 147), (174, 141), (193, 147), (214, 190), (206, 203),
                  (94, 203), (86, 190)], closed=True), "amber")
    a.wash(curve([(96, 186), (150, 181), (206, 187), (208, 199), (150, 203), (92, 199)], closed=True), "orange", o=0.55)
    a.accent(curve([(110, 147), (130, 141), (151, 147), (172, 141), (191, 147)]), "orange", w="main")
    # flask
    a.ink(path("M136 44 L136 96 L84 190 Q77 205 94 205 L206 205 Q223 205 216 190 L164 96 L164 44"), w="bold")
    a.ink(rect(129, 34, 42, 10, 4))
    for y in (114, 128):  # graduations on the left shoulder
        x = 136 - (y - 96) * 0.54
        a.ink(line(x + 4, y, x + 13, y), w="hair")
    # glints
    a.hl(curve([(122, 124), (110, 146), (101, 166)]))
    a.hl(line(143, 54, 143, 84), w="fine")
    # the bench
    a.ink(line(48, 206, 74, 206), w="fine")
    a.ink(line(228, 206, 286, 206), w="fine")
    a.ink(line(262, 211, 274, 211), w="hair")
    # bubbles in the liquid (each rises on its own clock)
    for i, (x, y, r) in enumerate([(130, 186, 5), (160, 175, 3.6), (182, 190, 5.6), (146, 162, 3), (114, 195, 3.2)]):
        with a.group("art-bubble art-d%d" % (i % 4)):
            a.ink(circle(x, y, r), w="fine", passes=1)
            a.dot(x - r * 0.35, y - r * 0.35, max(0.9, r * 0.24), "hl")
    # vapour curling out of the neck
    with a.group("art-float"):
        a.ink(curve([(147, 27), (140, 19), (150, 11), (143, 2)]), w="fine")
        a.ink(curve([(160, 24), (166, 16), (159, 8)]), w="hair")
    # test tube leaning on the flask (drawn upright in its own frame, then tilted)
    a.wash(curve(tilt([(-11, -50), (11, -53), (11, -14), (0, -2), (-11, -14)]), closed=True), "teal")
    a.accent(curve(tilt([(-11, -50), (0, -51), (11, -53)])), "teal")
    a.ink(path("M%s %s L%s %s Q%s %s %s %s Q%s %s %s %s L%s %s" % tuple(
        v for p in tilt([(-11, -104), (-11, -14), (-11, 0), (0, 0), (11, 0), (11, -14), (11, -104)]) for v in p)))
    a.ink(poly(tilt([(-15, -104), (15, -104), (15, -110), (-15, -110)]), closed=True), w="fine")
    a.hl(line(*tilt([(-5, -92)])[0], *tilt([(-5, -62)])[0]), w="fine")
    # sparkles
    with a.group("art-pulse"):
        for x, y, s in ((60, 96, 7), (270, 56, 6), (92, 60, 4)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
