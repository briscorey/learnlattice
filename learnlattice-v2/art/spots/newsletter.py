"""Newsletter: an envelope with a letter sliding out (a small chart on it), a stamp with a flask, and a paper plane leaving."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- letter rising out of the envelope
    let = [(108, 44), (214, 44), (214, 150), (108, 150)]
    a.paper(poly(let, closed=True))
    a.ink(poly(let, closed=True), w="main")
    for i, h in enumerate((14, 24, 34)):
        x = 124 + i * 16
        if i == 2:
            a.wash(rect(x, 94 - h, 10, h), "blue", dx=-1.5, dy=1.5)
        a.ink(rect(x, 94 - h, 10, h), w="hair", passes=1)
    a.accent(curve([(176, 88), (186, 74), (196, 80), (204, 62)]), "pink", w="main")
    a.dot(204, 62, 2.4, "pink")
    for y in (108, 118):
        a.ink(line(122, y, 200, y), w="hair", passes=1)
    # ---- envelope (hero)
    E = (70, 104, 252, 206)
    x0, y0, x1, y1 = E
    a.wash(poly([(x0, y0), (161, 156), (x1, y0), (x1, y1), (x0, y1)], closed=True), "pink", dx=8, dy=8, under=True)
    a.paper(poly([(x0, y0), (161, 156), (x1, y0), (x1, y1), (x0, y1)], closed=True))
    a.wash(poly([(x0, y1), (161, 150), (x1, y1)], closed=True), "pink", o=0.55)
    a.ink(poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], closed=True), w="bold")
    a.ink(poly([(x0, y0), (161, 156), (x1, y0)]), w="main")
    a.ink(poly([(x0, y1), (140, 162)]), w="fine")
    a.ink(poly([(x1, y1), (182, 162)]), w="fine")
    # ---- stamp with a tiny flask on it
    st = rect(214, 116, 28, 32, 2)
    a.wash(st, "yellow", dx=-1.5, dy=1.5)
    a.ink(st, w="fine")
    a.ink(path("M225 124 L225 130 L219 141 L237 141 L231 130 L231 124"), w="hair", passes=1)
    # ---- paper plane taking off with a dotted trail
    trail = [(266, 94), (270, 74), (258, 62), (262, 46), (280, 34)]
    tp = pts(curve(trail))
    for i in range(0, len(tp), 5):
        a.dot(tp[i][0], tp[i][1], 1.3)
    with a.group("art-float"):
        nose, tt, tb, f = (304, 14), (266, 24), (276, 42), (280, 28)
        a.wash(poly([nose, tt, f], closed=True), "blue", dx=-1.4, dy=1.4)
        a.ink(poly([nose, tt, f, tb], closed=True), w="main")
        a.ink(line(*nose, *f), w="fine")
    # sparkles
    for x, y, s in ((60, 60, 6), (88, 30, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
    a.dot(44, 150, 2.2, "yellow"); a.dot(282, 196, 2, "pink")
