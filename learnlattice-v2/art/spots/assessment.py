"""Assessment: a clipboard holding a rubric with ticked levels, a highlighter lying across it and a gold star sticker."""
import math
SIZE = (320, 240)


def rot(pts, ang, c):
    s, k = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    return [(c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k) for x, y in pts]


def star(cx, cy, r1, r2, n=5, a0=-90):
    return [(cx + (r1 if i % 2 == 0 else r2) * math.cos(math.radians(a0 + i * 180 / n)),
             cy + (r1 if i % 2 == 0 else r2) * math.sin(math.radians(a0 + i * 180 / n))) for i in range(2 * n)]


def draw(a):
    # ---- clipboard (hero): wooden board, paper on it, metal clip
    board = rect(92, 44, 140, 172, 10)
    a.wash(board, "brown", dx=0, dy=0, under=True)
    a.paper(rect(104, 62, 116, 144, 2))
    a.ink(board, w="bold")
    a.ink(rect(104, 62, 116, 144, 2), w="fine")
    clip = path("M138 60 L138 46 Q138 36 148 36 L176 36 Q186 36 186 46 L186 60 Z")
    a.wash(clip, "slate", dx=-1.5, dy=1.5)
    a.ink(clip, w="main")
    a.ink(circle(162, 45, 4), w="fine")
    a.hl(line(144, 42, 144, 54), w="fine")
    # ---- rubric rows: a tick box, descriptor strokes, four level boxes (one ticked in each)
    for i, y in enumerate((84, 110, 136, 162)):
        a.ink(rect(112, y - 7, 12, 12, 2), w="fine")
        a.ink(line(130, y - 3, 164, y - 3), w="hair", passes=1)
        a.ink(line(130, y + 3, 156, y + 3), w="hair", passes=1)
        for j in range(4):
            a.ink(rect(170 + j * 11, y - 5, 8, 9, 1.5), w="hair", passes=1)
        lvl = (2, 3, 1, 3)[i]
        a.wash(rect(170 + lvl * 11, y - 5, 8, 9, 1.5), "yellow", dx=-1, dy=1)
        if i < 3:
            a.accent(poly([(113, y - 1), (117, y + 4), (126, y - 10)]), "pink", w="main")
    # highlighter swipe across the second row
    a.wash(rect(128, 102, 40, 9, 3), "yellow", dx=0, dy=0, j=0.5)
    # a mark circled at the bottom
    a.accent(curve([(170, 192), (178, 184), (184, 194), (192, 184), (198, 192), (210, 188)]), "pink", w="fine")
    # ---- gold star sticker on the corner of the paper
    with a.group("art-pulse"):
        a.wash(poly(star(214, 70, 15, 6.5), closed=True), "yellow", dx=-1.5, dy=1.5)
        a.ink(poly(star(214, 70, 15, 6.5), closed=True), w="fine")
    # ---- highlighter lying beside the board
    H = lambda p: rot(p, -58, (262, 160))
    body = H([(222, 152), (290, 152), (290, 168), (222, 168)])
    a.wash(poly(body, closed=True), "yellow", dx=-1.8, dy=1.5)
    a.ink(poly(body, closed=True), w="main")
    cap = H([(290, 151), (306, 151), (306, 169), (290, 169)])
    a.ink(poly(cap, closed=True), w="main")
    a.ink(poly(H([(222, 154), (210, 157), (210, 163), (222, 166)])), w="fine")
    a.hl(line(*H([(232, 156)])[0], *H([(280, 156)])[0]), w="fine")
    # ---- desk line
    a.ink(line(40, 222, 84, 222), w="fine")
    a.ink(line(236, 222, 290, 222), w="fine")
    for x, y, s in ((54, 60, 6), (64, 120, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
