"""Search, nothing found: a magnifying glass over an empty index card, a couple of loose cards and a few sparkles."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- loose index cards behind
    c1 = [(40, 74), (150, 62), (160, 150), (50, 162)]
    a.wash(poly(c1, closed=True), "slate", dx=6, dy=6, under=True)
    a.paper(poly(c1, closed=True))
    a.ink(poly(c1, closed=True), w="main")
    for t in (0.3, 0.5, 0.7):
        y0 = 74 + (162 - 74) * t
        a.ink(line(48 + 10 * t, y0 - 12 * t + 4, 140 + 10 * t, y0 - 22 + 8 * t), w="hair", passes=1)
    c2 = [(176, 150), (270, 164), (262, 214), (168, 200)]
    a.wash(poly(c2, closed=True), "pink", dx=5, dy=5, under=True)
    a.paper(poly(c2, closed=True))
    a.ink(poly(c2, closed=True), w="main")
    a.ink(line(182, 170, 248, 180), w="hair", passes=1)
    # ---- the magnifying glass (hero), swaying gently
    with a.group("art-sway", origin=(210, 120)):
        cx, cy, r = 182, 92, 50
        a.paper(circle(cx, cy, r))
        a.wash(circle(cx - 2, cy + 2, r - 6), "blue", o=0.45)
        a.hl(arc(cx, cy, r - 12, 200, 250))
        a.hl(arc(cx, cy, r - 22, 214, 232), w="fine")
        # an empty dashed box under the lens
        for i in range(5):
            x = cx - 24 + i * 12
            a.ink(line(x, cy + 12, x + 6, cy + 12), w="hair", passes=1)
        a.ink(circle(cx, cy, r), w="bold")
        a.ink(circle(cx, cy, r + 6), w="fine")
        hx, hy = cx + (r + 6) * 0.72, cy + (r + 6) * 0.70
        k = 0.72
        hand = [(hx - 7 * k, hy + 7 * k), (hx + 7 * k, hy - 7 * k), (hx + 7 * k + 40, hy - 7 * k + 42), (hx - 7 * k + 40, hy + 7 * k + 42)]
        hand = [(hx - 5, hy + 5), (hx + 5, hy - 5), (hx + 44, hy + 34), (hx + 34, hy + 44)]
        a.wash(poly(hand, closed=True), "yellow", dx=-1.8, dy=1.5)
        a.ink(path("M%.1f %.1f L%.1f %.1f L%.1f %.1f Q%.1f %.1f %.1f %.1f Z" % (
            hand[0][0], hand[0][1], hand[1][0], hand[1][1], hand[2][0], hand[2][1], hand[2][0] + 1, hand[3][1] + 1,
            hand[3][0], hand[3][1])), w="main")
        a.ink(line(hx + 6, hy + 6, hx + 2, hy + 10), w="fine", passes=1)
    # ---- sparkles: nothing here yet
    with a.group("art-pulse"):
        for x, y, s in ((60, 40, 6), (276, 46, 7), (110, 200, 5)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
    a.dot(258, 112, 2, "pink"); a.dot(34, 190, 2, "blue")
