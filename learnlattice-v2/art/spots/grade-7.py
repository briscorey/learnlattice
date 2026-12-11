"""Grade 7: a balance in equilibrium (a mystery bag weighs the same as three blocks), and a dish of cells beside it."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- balance (hero): base, post, beam, two pans
    a.wash(path("M120 206 L200 206 L188 192 L132 192 Z"), "purple", o=0.7)
    a.ink(path("M118 206 L202 206 L188 192 L132 192 Z"), w="main")
    a.ink(line(160, 192, 160, 64), w="bold")
    a.ink(line(64, 70, 256, 70), w="bold")
    a.wash(poly([(150, 56), (170, 56), (160, 72)], closed=True), "purple", dx=-1.5, dy=1.5)
    a.ink(poly([(150, 56), (170, 56), (160, 72)], closed=True), w="fine")
    a.dot(160, 70, 2.6)
    for cx in (76, 244):
        a.ink(line(cx, 70, cx - 30, 140), w="fine", passes=1)
        a.ink(line(cx, 70, cx + 30, 140), w="fine", passes=1)
        a.ink(path("M%d 140 Q%d 156 %d 156 Q%d 156 %d 140 Z" % (cx - 38, cx - 32, cx, cx + 32, cx + 38)), w="main")
        a.dot(cx, 70, 2.2)
    # left pan: a tied bag (the unknown)
    bag = path("M58 138 C50 118 62 104 70 102 L66 94 L86 94 L82 102 C90 104 102 118 94 138 Z")
    a.wash(bag, "purple")
    a.ink(bag, w="main")
    a.ink(line(64, 102, 88, 102), w="fine")
    a.hl(curve([(64, 116), (62, 126), (64, 134)]), w="fine")
    # right pan: three blocks
    for x, y in ((222, 122), (240, 122), (231, 104)):
        a.wash(rect(x, y, 17, 17, 2), "yellow", dx=-1.5, dy=1.5)
        a.ink(rect(x, y, 17, 17, 2), w="fine")
    # balanced: a small level mark above the beam
    a.accent(line(146, 44, 174, 44), "purple", w="fine")
    a.accent(line(146, 38, 174, 38), "purple", w="fine")
    # ---- petri dish with cells (front left)
    a.ink(ellipse(56, 196, 40, 12), w="main")
    a.ink(ellipse(56, 192, 40, 12), w="fine")
    for cx, cy in ((40, 192), (58, 196), (74, 190)):
        c = curve([(cx - 7, cy), (cx, cy - 4), (cx + 8, cy - 1), (cx + 5, cy + 4), (cx - 4, cy + 4)], closed=True)
        a.wash(c, "green", dx=-1, dy=1)
        a.ink(c, w="hair", passes=1)
        a.dot(cx + 1, cy, 1.4, "green")
    # ---- desk
    a.ink(line(104, 207, 112, 207), w="fine")
    a.ink(line(212, 207, 300, 207), w="fine")
    with a.group("art-pulse"):
        for x, y, s in ((290, 40, 6), (28, 52, 5)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
