"""EAL: two speech bubbles, one in handwriting, one in pictures, linked by a two-way arrow, beside a small globe."""
import math
SIZE = (320, 240)


def bubble(x, y, w, h, r, tail):
    """Rounded speech bubble; tail = (base x, tip x, tip y) on the bottom edge."""
    bx, tx, ty = tail
    return path("M%s %s L%s %s Q%s %s %s %s L%s %s Q%s %s %s %s L%s %s L%s %s L%s %s L%s %s Q%s %s %s %s L%s %s Q%s %s %s %s Z" % (
        x + r, y, x + w - r, y, x + w, y, x + w, y + r, x + w, y + h - r, x + w, y + h, x + w - r, y + h,
        bx + 14, y + h, tx, ty, bx, y + h, x + r, y + h, x, y + h, x, y + h - r, x, y + r, x, y, x + r, y))


def draw(a):
    # ---- bubble A: the English line, in handwriting (teal)
    A = bubble(26, 30, 150, 84, 24, (66, 54, 140))
    a.wash(A, "teal", o=0.75)
    a.ink(A, w="bold")
    for i, y in enumerate((56, 74, 92)):
        L = 104 if i < 2 else 70
        pts_ = [(46 + t * 6, y + (3.2 if t % 2 else -2.6)) for t in range(int(L / 6))]
        a.ink(curve(pts_), w="fine", passes=1)
    # ---- bubble B: the same idea in pictures (yellow): a flask, an arrow, a drop
    B = bubble(148, 128, 140, 76, 22, (244, 262, 222))
    a.wash(B, "yellow", o=0.8)
    a.ink(B, w="main")
    a.ink(path("M176 146 L176 158 L166 182 Q164 188 170 188 L194 188 Q200 188 198 182 L188 158 L188 146"), w="fine")
    a.ink(line(172, 146, 192, 146), w="fine", passes=1)
    a.accent(curve([(170, 172), (182, 169), (194, 172)]), "teal")
    a.ink(line(212, 166, 236, 166), w="fine"); a.ink(poly([(230, 160), (237, 166), (230, 172)]), w="fine", passes=1)
    drop = path("M260 150 C252 162 250 170 254 176 C258 182 266 182 270 176 C274 170 268 162 260 150 Z")
    a.wash(drop, "teal", dx=-1.2, dy=1.2)
    a.ink(drop, w="fine")
    # ---- two-way arrow between the bubbles
    a.accent(curve([(70, 160), (90, 186), (126, 188)]), "pink", w="main")
    a.accent(poly([(118, 181), (128, 188), (118, 195)]), "pink", w="main")
    a.accent(poly([(64, 170), (69, 158), (79, 166)]), "pink", w="main")
    # ---- small globe (home languages)
    G, r = (248, 72), 30
    a.wash(curve([(232, 56), (246, 50), (254, 62), (244, 76), (236, 72)], closed=True), "teal", dx=-1.2, dy=1.2)
    a.wash(curve([(256, 82), (270, 78), (272, 92), (260, 96)], closed=True), "teal", dx=-1.2, dy=1.2)
    a.ink(circle(G[0], G[1], r), w="main")
    a.ink(ellipse(G[0], G[1], 12, r), w="hair", passes=1)
    a.ink(line(G[0] - r, G[1], G[0] + r, G[1]), w="hair", passes=1)
    a.hl(arc(G[0], G[1], r - 6, 200, 245), w="fine")
    with a.group("art-orbit", origin=G):
        for t in range(0, 360, 60):
            a.dot(G[0] + 40 * math.cos(math.radians(t)), G[1] + 14 * math.sin(math.radians(t)), 1.6, "pink")
    for x, y, s in ((210, 24, 5), (30, 186, 6)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
