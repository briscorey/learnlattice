"""Support: a seedling growing out of a flask of pink liquid, watered from a tilted can, two small hearts drifting up."""
import math
SIZE = (320, 240)


def rot(pts, ang, c):
    s, k = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    return [(c[0] + x * k - y * s, c[1] + x * s + y * k) for x, y in pts]


def heart(cx, cy, s):
    return path("M%.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f Z" % (
        cx, cy + s, cx - 1.7 * s, cy - 0.1 * s, cx - 1.1 * s, cy - 1.4 * s, cx, cy - 0.5 * s,
        cx + 1.1 * s, cy - 1.4 * s, cx + 1.7 * s, cy - 0.1 * s, cx, cy + s))


def draw(a):
    # ---- liquid: pink, with roots trailing into it
    a.wash(curve([(110, 160), (128, 155), (146, 160), (165, 155), (182, 160), (203, 193), (196, 203),
                  (98, 203), (90, 193)], closed=True), "pink")
    a.accent(curve([(111, 160), (128, 155), (146, 160), (165, 155), (181, 160)]), "pink", w="main")
    a.ink(curve([(146, 158), (140, 170), (132, 178)]), w="hair", passes=1)
    a.ink(curve([(146, 158), (152, 172), (162, 180)]), w="hair", passes=1)
    a.ink(curve([(146, 160), (146, 176), (143, 188)]), w="hair", passes=1)
    # ---- the flask (hero)
    a.ink(path("M132 72 L132 114 L89 192 Q82 205 97 205 L195 205 Q210 205 203 192 L160 114 L160 72"), w="bold")
    a.ink(rect(125, 63, 42, 9, 4))
    for y in (128, 141):
        x = 132 - (y - 114) * 0.55
        a.ink(line(x + 4, y, x + 13, y), w="hair")
    a.hl(curve([(120, 134), (108, 156), (100, 172)]))
    a.hl(line(139, 80, 139, 104), w="fine")
    # ---- the seedling, growing out of the neck
    a.ink(curve([(146, 158), (145, 124), (148, 92), (146, 46)]), w="main")
    L = [(146, 56), (130, 38), (106, 30), (114, 50), (132, 58)]
    Rl = [(147, 54), (168, 40), (206, 42), (194, 58), (164, 62)]
    a.wash(curve(L, closed=True), "green")
    a.wash(curve(Rl, closed=True), "green")
    a.ink(curve(L, closed=True))
    a.ink(curve(Rl, closed=True))
    a.ink(curve([(144, 54), (128, 44), (112, 36)]), w="hair", passes=1)
    a.ink(curve([(149, 53), (172, 48), (198, 46)]), w="hair", passes=1)
    # ---- watering can, tilted toward the leaves
    C, ang = (274, 46), -14
    body = rot([(-26, -18), (26, -18), (26, 20), (-26, 20)], ang, C)
    spout = rot([(-26, 2), (-50, -14), (-50, -8), (-26, 12)], ang, C)
    rose = rot([(-50, -18), (-56, -20), (-56, -2), (-50, -4)], ang, C)
    a.wash(poly(body, closed=True), "yellow")
    a.ink(path("M%.1f %.1f L%.1f %.1f Q%.1f %.1f %.1f %.1f L%.1f %.1f Q%.1f %.1f %.1f %.1f Z" % tuple(
        v for p in rot([(-26, -18), (26, -18), (28, 20), (24, 22), (-24, 22), (-28, 20), (-26, -18)], ang, C) for v in p)))
    a.ink(poly(spout, closed=True), w="main")
    a.wash(poly(rose, closed=True), "yellow", dx=-1.5, dy=1.5)
    a.ink(poly(rose, closed=True), w="fine")
    a.ink(curve(rot([(-4, -18), (8, -32), (26, -30), (34, -6), (26, 2)], ang, C)), w="main")
    a.ink(line(*rot([(-20, -6)], ang, C)[0], *rot([(20, -6)], ang, C)[0]), w="hair", passes=1)
    a.hl(line(*rot([(-18, -10)], ang, C)[0], *rot([(-18, 12)], ang, C)[0]), w="fine")
    # drops falling from the rose onto the leaves
    tip = rot([(-58, -11)], ang, C)[0]
    with a.group("art-pulse"):
        for i, (dx, dy) in enumerate(((-3, 4), (-9, 9), (1, 9))):
            x, y = tip[0] + dx, tip[1] + dy
            a.accent(line(x, y, x - 1.2, y + 3.5), "blue", w="main")
    # ---- hearts drifting up from the flask
    with a.group("art-float"):
        for cx, cy, s, tone in ((76, 96, 9, "pink"), (98, 58, 6, "pink")):
            a.wash(heart(cx, cy, s), tone, dx=-1.5, dy=1.5)
            a.ink(heart(cx, cy, s), w="fine")
    a.dot(66, 130, 2.2, "pink"); a.dot(216, 150, 2, "green")
    # ---- bench
    a.ink(line(46, 206, 78, 206), w="fine")
    a.ink(line(214, 206, 280, 206), w="fine")
    a.ink(line(250, 211, 266, 211), w="hair")
