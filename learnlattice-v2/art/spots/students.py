"""Students: a school backpack with a star keyring, leaning on a stack of books, a pencil and a ruler beside it."""
import math
SIZE = (320, 240)


def star(cx, cy, r1, r2, n=5, a0=-90):
    return [(cx + (r1 if i % 2 == 0 else r2) * math.cos(math.radians(a0 + i * 180 / n)),
             cy + (r1 if i % 2 == 0 else r2) * math.sin(math.radians(a0 + i * 180 / n))) for i in range(2 * n)]


def draw(a):
    # ---- stack of books (left)
    books = [((34, 186, 92, 18), "pink"), ((40, 168, 82, 18), "yellow"), ((30, 150, 88, 18), "blue")]
    for (x, y, w, h), tone in books:
        a.wash(rect(x, y, w, h, 3), tone, dx=-2, dy=2, o=0.85)
        a.ink(rect(x, y, w, h, 3), w="main")
        a.ink(line(x + w - 12, y + 4, x + w - 12, y + h - 4), w="hair", passes=1)
    # ---- backpack (hero)
    body = path("M128 204 L128 96 Q128 50 180 50 Q232 50 232 96 L232 204 Q232 212 224 212 L136 212 Q128 212 128 204 Z")
    a.wash(body, "blue")
    a.ink(body, w="bold")
    a.ink(arc(180, 50, 14, 180, 360), w="main")
    a.ink(curve([(140, 98), (160, 84), (200, 84), (220, 98)]), w="fine")
    pocket = path("M146 206 L146 148 Q146 136 158 136 L202 136 Q214 136 214 148 L214 206")
    a.paper(rect(146, 136, 68, 70, 12))
    a.wash(rect(146, 136, 68, 70, 12), "blue", o=0.45)
    a.ink(pocket, w="main")
    a.ink(curve([(146, 156), (180, 150), (214, 156)]), w="fine")
    a.ink(rect(174, 158, 12, 6, 2), w="fine", passes=1)
    a.hl(curve([(140, 108), (138, 140), (140, 180)]))
    # side strap
    a.ink(curve([(232, 104), (244, 140), (240, 196)]), w="fine")
    # ---- star keyring, swinging from the zip
    with a.group("art-sway", origin=(200, 90)):
        a.ink(line(200, 90, 202, 104), w="hair", passes=1)
        a.ink(circle(202, 106, 3), w="hair", passes=1)
        a.paper(poly(star(204, 120, 11, 5), closed=True))
        a.wash(poly(star(204, 120, 11, 5), closed=True), "yellow", dx=-1.2, dy=1.2)
        a.ink(poly(star(204, 120, 11, 5), closed=True), w="fine")
    # ---- pencil and ruler on the floor (right)
    a.wash(rect(250, 190, 48, 10, 2), "yellow", dx=-1.8, dy=1.5)
    a.ink(rect(250, 190, 48, 10, 2), w="fine")
    for x in range(256, 296, 6):
        a.ink(line(x, 190, x, 194 if x % 12 else 196), w="hair", passes=1)
    P = [(244, 176), (296, 160), (299, 168), (247, 184)]
    a.wash(poly(P, closed=True), "pink", dx=-1.5, dy=1.2)
    a.ink(poly(P, closed=True), w="fine")
    a.ink(poly([(244, 176), (232, 183), (247, 184)]), w="fine")
    a.dot(234, 182.6, 1.6)
    # ---- floor
    a.ink(line(20, 214, 124, 214), w="fine")
    a.ink(line(238, 214, 300, 214), w="fine")
    a.ink(line(60, 220, 78, 220), w="hair")
    with a.group("art-pulse"):
        for x, y, s in ((70, 112, 6), (276, 70, 7), (100, 60, 4)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
