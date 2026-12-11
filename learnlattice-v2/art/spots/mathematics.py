"""Mathematics: a graph card taped to the page with a parabola on it, an isometric cube, a pencil and floating signs."""
SIZE = (320, 240)


def R(pts, ang, c):
    s, k = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    return [(c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k) for x, y in pts]


def draw(a):
    C = (118, 124)
    card = lambda pts: R(pts, -5, C)
    x0, y0, x1, y1 = 36, 64, 200, 184
    # ---- the graph card: paper, an offset blue shadow, the area under a parabola washed in
    CARD = card([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    a.wash(poly(CARD, closed=True), "blue", dx=7, dy=7, under=True)
    a.paper(poly(CARD, closed=True))
    a.ink(poly(CARD, closed=True))
    ox, oy = 58, 166  # origin
    par = [(x, 96 + 0.0208 * (x - 126) ** 2) for x in range(68, 185, 6)]
    a.wash(curve(card(par[::2] + [(184, oy), (68, oy)]), closed=True), "blue", dx=-2, dy=2)
    a.ink(poly(card([(ox, y1 - 6), (ox, y0 + 12)])), w="fine")
    a.ink(poly(card([(x0 + 8, oy), (x1 - 10, oy)])), w="fine")
    a.ink(poly(card([(ox - 4, y0 + 19), (ox, y0 + 11), (ox + 4, y0 + 19)])), w="fine", passes=1)
    a.ink(poly(card([(x1 - 18, oy - 4), (x1 - 10, oy), (x1 - 18, oy + 4)])), w="fine", passes=1)
    for t in range(1, 6):
        a.ink(poly(card([(ox + t * 22, oy - 3), (ox + t * 22, oy + 3)])), w="hair", passes=1)
    a.accent(curve(card(par[::3] + [par[-1]])), "pink", w="main")
    for i in (2, 10, 17):
        p = card([par[i]])[0]
        a.dot(p[0], p[1], 3.2, "pink")
    # washi tape holding the card
    tape = R([(96, 52), (148, 52), (148, 68), (96, 68)], -9, (122, 60))
    a.wash(poly(tape, closed=True), "yellow", dx=0, dy=0, o=0.9)
    a.ink(poly([tape[0], tape[3]]), w="hair", passes=1)
    a.ink(poly([tape[1], tape[2]]), w="hair", passes=1)
    # ---- isometric cube
    cx, cy, s = 262, 128, 36
    dx, dy = s * 0.866, s * 0.5
    top = [(cx, cy - s), (cx + dx, cy - s + dy), (cx, cy - s + 2 * dy), (cx - dx, cy - s + dy)]
    left = [(cx - dx, cy - s + dy), (cx, cy - s + 2 * dy), (cx, cy + 2 * dy), (cx - dx, cy + dy)]
    right = [(cx, cy - s + 2 * dy), (cx + dx, cy - s + dy), (cx + dx, cy + dy), (cx, cy + 2 * dy)]
    a.wash(poly(left, closed=True), "purple")
    a.wash(poly(right, closed=True), "purple", o=0.5)
    a.ink(poly(top + [top[0]]))
    a.ink(poly([left[0], left[3], left[2], right[2], right[1]]))
    a.ink(line(*top[2], *left[2]))
    a.hl(line(cx - dx + 6, cy - s + dy + 10, cx - dx + 6, cy + dy - 6), w="fine")
    # ---- pencil lying on the page
    P = lambda pts: R(pts, -14, (236, 206))
    a.wash(poly(P([(184, 200), (276, 200), (276, 212), (184, 212)]), closed=True), "yellow", dx=-2, dy=2)
    a.wash(poly(P([(276, 200), (288, 200), (288, 212), (276, 212)]), closed=True), "pink", dx=-1, dy=1.5)
    a.ink(poly(P([(184, 200), (288, 200), (288, 212), (184, 212)]), closed=True), w="main")
    a.ink(poly(P([(276, 200), (276, 212)])), w="fine", passes=1)
    a.ink(poly(P([(184, 200), (166, 206), (184, 212)])), w="main")
    a.dot(*P([(168, 206)])[0], 2.2)
    a.ink(poly(P([(190, 206), (270, 206)])), w="hair", passes=1)
    # ---- floating signs
    with a.group("art-float"):
        a.ink(line(236, 36, 250, 36), w="main"); a.ink(line(243, 29, 243, 43), w="main")         # plus
        a.ink(line(284, 30, 296, 42), w="main"); a.ink(line(296, 30, 284, 42), w="main")         # times
    with a.group("art-float"):
        a.ink(line(212, 72, 226, 72), w="main"); a.ink(line(212, 79, 226, 79), w="main")         # equals
        a.dot(268, 58, 2.4, "pink"); a.dot(214, 40, 2, "blue")
