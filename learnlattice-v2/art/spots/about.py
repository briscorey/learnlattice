"""About: the staircase problem that started the site: block steps of 1, 2, 3, a dotted fourth step still to work out,
a sticky note, a pencil and a mug of coffee."""
import math
SIZE = (320, 240)


def draw(a):
    s, d, x0, y0 = 36, (14, -12), 34, 206
    dx, dy = d
    # ---- front of the staircase (purple), steps of 1, 2, 3 blocks
    front = [(x0, y0), (x0, y0 - s), (x0 + s, y0 - s), (x0 + s, y0 - 2 * s), (x0 + 2 * s, y0 - 2 * s),
             (x0 + 2 * s, y0 - 3 * s), (x0 + 3 * s, y0 - 3 * s), (x0 + 3 * s, y0)]
    a.wash(poly(front, closed=True), "purple")
    # treads (visible parts) and the right side
    for c in range(3):
        xl, xr, y = x0 + c * s, x0 + (c + 1) * s, y0 - (c + 1) * s
        tread = [(xl, y), (xr, y), (xr + dx, y + dy), (xl + dx, y + dy)] if c == 2 else \
                [(xl, y), (xr, y), (xr, y + dy), (xl + dx, y + dy)]
        a.wash(poly(tread, closed=True), "purple", o=0.45)
        a.ink(poly([(xl, y), (xl + dx, y + dy), (xr if c < 2 else xr + dx, y + dy)]), w="main")
    side = [(x0 + 3 * s, y0 - 3 * s), (x0 + 3 * s + dx, y0 - 3 * s + dy), (x0 + 3 * s + dx, y0 + dy), (x0 + 3 * s, y0)]
    a.wash(poly(side, closed=True), "purple", o=0.6)
    a.ink(poly(side[:3] + [(x0 + 3 * s, y0)]), w="main")
    a.ink(poly(front, closed=True), w="bold")
    # block joints
    for c in range(3):
        x = x0 + c * s
        if c:
            a.ink(line(x, y0, x, y0 - c * s), w="fine")
        for k in range(1, c + 1):
            a.ink(line(x, y0 - k * s, x + s, y0 - k * s), w="fine")
    a.hl(line(x0 + 6, y0 - s + 8, x0 + 6, y0 - 8), w="fine")
    # ---- the dotted fourth step: still to work out
    x4 = x0 + 3 * s + dx + 4
    ghost = curve([(x4, y0 - 3 * s + dy), (x4, y0 - 4 * s), (x4 + s, y0 - 4 * s), (x4 + s, y0 + dy)])
    gp = pts(poly([(x0 + 3 * s + dx, y0 - 3 * s + dy - 2), (x0 + 3 * s + dx, y0 - 4 * s), (x4 + s - 4, y0 - 4 * s),
                   (x4 + s - 4, y0 - 2)]))
    for i in range(0, len(gp), 3):
        a.dot(gp[i][0], gp[i][1], 1.6, "pink")
    # ---- sticky note with a little rising scribble
    note = [(212, 30), (270, 26), (274, 82), (216, 86)]
    a.wash(poly(note, closed=True), "yellow", dx=-2, dy=2)
    a.ink(poly(note, closed=True), w="fine")
    a.accent(poly([(224, 72), (236, 72), (236, 62), (248, 62), (248, 50), (260, 50)]), "purple", w="fine")
    a.wash(rect(232, 20, 22, 10, 1), "pink", dx=0, dy=0, o=0.8)
    # ---- mug of coffee, steaming
    mug = path("M226 140 L230 204 Q231 210 238 210 L268 210 Q275 210 276 204 L280 140")
    a.wash(path("M228 150 L230 204 Q231 210 238 210 L268 210 Q275 210 276 204 L279 150 Z"), "brown")
    a.ink(mug, w="main")
    a.ink(ellipse(253, 140, 27, 6), w="main")
    a.ink(curve([(278, 158), (296, 160), (294, 184), (276, 186)]), w="main")
    a.hl(line(236, 158, 238, 194), w="fine")
    with a.group("art-float"):
        a.ink(curve([(246, 128), (240, 118), (248, 108), (242, 98)]), w="fine")
        a.ink(curve([(260, 126), (266, 116), (259, 106)]), w="hair")
    # ---- pencil on the desk
    a.wash(poly([(150, 216), (212, 216), (212, 224), (150, 224)], closed=True), "yellow", dx=-1.6, dy=1.4)
    a.ink(poly([(150, 216), (212, 216), (212, 224), (150, 224)], closed=True), w="fine")
    a.ink(poly([(150, 216), (138, 220), (150, 224)]), w="fine")
    a.dot(139.5, 220, 1.5)
    # ---- desk line
    a.ink(line(16, 210, 30, 210), w="fine")
    a.ink(line(218, 212, 304, 212), w="fine")
