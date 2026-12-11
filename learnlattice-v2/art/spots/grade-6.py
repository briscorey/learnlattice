"""Grade 6: separating a mixture: a filter funnel dripping into a beaker, sand caught in the paper, a magnet pulling
iron filings out of the pile."""
import math
SIZE = (320, 240)


def rot(pts, ang, c):
    s, k = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    return [(c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k) for x, y in pts]


def draw(a):
    # ---- retort stand
    a.ink(rect(30, 200, 70, 8, 2), w="fine")
    a.ink(line(46, 200, 46, 36), w="main")
    a.ink(line(46, 74, 104, 74), w="fine")
    a.ink(rect(40, 68, 12, 12, 2), w="fine", passes=1)
    # ---- filter funnel (hero) with sand in the paper
    a.wash(poly([(110, 66), (176, 66), (143, 102)], closed=True), "brown", o=0.8)
    a.ink(path("M98 46 L188 46 L150 112 L150 146 L138 146 L138 112 Z"), w="bold")
    a.ink(poly([(106, 50), (143, 110), (180, 50)]), w="fine")
    for x, y in ((124, 60), (134, 70), (150, 62), (160, 72), (142, 82), (130, 58), (168, 60)):
        a.dot(x, y, 1.6)
    a.hl(line(112, 54, 128, 82), w="fine")
    # drips
    for i, y in enumerate((156, 170)):
        with a.group("art-bubble art-d%d" % (i * 2)):
            a.wash(path("M144 %d C140 %d 140 %d 144 %d C148 %d 148 %d 144 %d Z" % (y, y + 6, y + 10, y + 10, y + 10, y + 6, y)),
                   "blue", dx=0, dy=0)
    # ---- beaker with clear blue filtrate
    a.wash(curve([(106, 182), (122, 179), (140, 183), (158, 179), (178, 182), (178, 204), (106, 204)], closed=True), "blue")
    a.accent(curve([(106, 182), (122, 179), (140, 183), (158, 179), (178, 182)]), "blue")
    a.ink(path("M98 140 L104 146 L104 206 L180 206 L180 146 L186 140"), w="main")
    for y in (160, 170):
        a.ink(line(104, y, 112, y), w="hair", passes=1)
    a.hl(line(112, 184, 112, 200))
    # ---- the mixture pile and a horseshoe magnet lifting iron filings
    pile = [(218, 206), (232, 188), (252, 182), (272, 190), (290, 206)]
    a.wash(curve(pile, closed=True), "brown", dx=-1.5, dy=1.5)
    a.ink(curve(pile[:-1] + [pile[-1]]), w="main")
    for x, y in ((240, 196), (256, 192), (266, 200), (248, 202), (276, 200)):
        a.dot(x, y, 1.5)
    with a.group("art-float"):
        M = lambda p: rot(p, 18, (254, 120))
        cx, cy, R, r, L = 254, 112, 26, 12, 36
        outer = pts(arc(cx, cy, R, 180, 360)); inner = pts(arc(cx, cy, r, 360, 180))
        body = [(cx - R, cy + L - 12)] + outer + [(cx + R, cy + L - 12), (cx + r, cy + L - 12)] + inner + [(cx - r, cy + L - 12)]
        full = [(cx - R, cy + L)] + outer + [(cx + R, cy + L), (cx + r, cy + L)] + inner + [(cx - r, cy + L)]
        a.wash(poly(M(body), closed=True), "red")
        a.ink(poly(M(full), closed=True), w="main")
        a.ink(poly(M([(cx - R, cy + L - 12), (cx - r, cy + L - 12)])), w="fine", passes=1)
        a.ink(poly(M([(cx + r, cy + L - 12), (cx + R, cy + L - 12)])), w="fine", passes=1)
        a.hl(arc(*M([(cx, cy)])[0], R - 6, 200, 250), w="fine")
        for x, y in ((232, 156), (238, 162), (234, 170), (270, 156), (276, 163), (272, 170)):
            p = M([(x, y)])[0]
            a.ink(line(p[0] - 2, p[1] - 2, p[0] + 2, p[1] + 2), w="hair", passes=1)
    a.ink(line(196, 208, 304, 208), w="fine")
    for x, y, s in ((210, 40, 6), (290, 60, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
