"""Grade 9: a lit bulb in a circuit with a cell and a switch, and a DNA double helix twisting beside it."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- wires: a rectangular loop
    a.ink(poly([(116, 72), (44, 72), (44, 196), (98, 196)]), w="main")
    a.ink(poly([(150, 196), (200, 196), (200, 150)]), w="main")
    a.ink(poly([(200, 112), (200, 72), (148, 72)]), w="main")
    # switch (closed) on the right side
    a.ink(line(200, 150, 194, 114), w="fine")
    a.dot(200, 150, 2.6); a.dot(200, 112, 2.6)
    # cell (battery) on the bottom wire
    cell = rect(98, 184, 52, 24, 4)
    a.wash(cell, "indigo")
    a.ink(cell, w="main")
    a.ink(rect(150, 190, 6, 12, 1.5), w="fine")
    a.ink(line(134, 184, 134, 208), w="hair", passes=1)
    a.hl(line(104, 190, 128, 190), w="fine")
    # ---- the bulb (hero), lit, glowing gently
    with a.group("art-pulse"):
        a.wash(circle(132, 48, 30), "yellow", dx=0, dy=0, o=0.55)
        for t in (200, 240, 270, 300, 340):
            r = math.radians(t)
            a.accent(line(132 + 38 * math.cos(r), 48 + 38 * math.sin(r), 132 + 48 * math.cos(r), 48 + 48 * math.sin(r)),
                     "yellow", w="main")
    a.paper(path("M120 72 L120 64 C106 56 106 22 132 22 C158 22 158 56 144 64 L144 72 Z"))
    a.wash(path("M120 72 L120 64 C106 56 106 22 132 22 C158 22 158 56 144 64 L144 72 Z"), "yellow", o=0.8)
    a.ink(path("M120 72 L120 64 C106 56 106 22 132 22 C158 22 158 56 144 64 L144 72"), w="bold")
    a.ink(line(126, 64, 126, 50), w="hair", passes=1); a.ink(line(138, 64, 138, 50), w="hair", passes=1)
    a.accent(arc(132, 50, 6, 180, 360), "orange", w="fine")
    a.ink(rect(118, 72, 28, 12, 3), w="main")
    a.ink(line(120, 78, 144, 78), w="hair", passes=1)
    a.hl(arc(132, 40, 12, 190, 240), w="fine")
    # ---- DNA double helix (right)
    x0, top, bot = 262, 34, 206
    s1 = [(x0 + 22 * math.sin((y - top) / 22), y) for y in range(top, bot + 1, 6)]
    s2 = [(x0 - 22 * math.sin((y - top) / 22), y) for y in range(top, bot + 1, 6)]
    for i, y in enumerate(range(top + 8, bot - 4, 12)):
        xa, xb = x0 + 22 * math.sin((y - top) / 22), x0 - 22 * math.sin((y - top) / 22)
        if abs(xa - xb) > 8:
            a.accent(line(xa, y, xb, y), "pink" if i % 2 else "indigo", w="main")
    a.ink(curve(s1), w="main")
    a.ink(curve(s2), w="main")
    # ---- bench + sparkles
    a.ink(line(24, 214, 70, 214), w="fine")
    a.ink(line(226, 214, 300, 214), w="fine")
    for x, y, s in ((210, 34, 5), (64, 120, 6)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
