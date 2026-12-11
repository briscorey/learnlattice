"""Home season, autumn (back to school): falling leaves, a sharpened pencil and a ruler, an apple."""
SIZE = (320, 240)


def leaf(a, x, y, s, rot, tone):
    c, k = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    P = lambda u, v: (x + (u * c - v * k) * s, y + (u * k + v * c) * s)
    shape = curve([P(0, -1), P(0.5, -0.5), P(0.45, 0.3), P(0, 1), P(-0.45, 0.3), P(-0.5, -0.5)], closed=True)
    a.wash(shape, tone)
    a.ink(shape, w="main")
    a.ink(line(*P(0, -0.9), *P(0, 1.25)), w="fine")
    for v in (-0.3, 0.2):
        a.ink(line(*P(0, v), *P(0.3, v - 0.25)), w="hair", passes=1)
        a.ink(line(*P(0, v), *P(-0.3, v - 0.25)), w="hair", passes=1)


def draw(a):
    # ruler
    r = poly([(30, 190), (250, 160), (254, 186), (34, 216)], closed=True)
    a.wash(r, "yellow")
    a.ink(r, w="main")
    for i in range(1, 20):
        x0, y0 = 30 + i * 11, 190 - i * 1.5
        a.ink(line(x0, y0, x0 + 0.8, y0 + (7 if i % 5 == 0 else 4)), w="hair", passes=1)
    # pencil
    pen = poly([(60, 150), (210, 112), (214, 128), (64, 166)], closed=True)
    a.wash(pen, "orange", dx=-1.8, dy=1.5)
    a.ink(pen, w="main")
    tip = poly([(210, 112), (240, 114), (214, 128)], closed=True)
    a.wash(tip, "brown", dx=-1.2, dy=1)
    a.ink(tip, w="main")
    a.dot(236, 115.5, 2.2)
    a.ink(line(78, 145, 82, 161), w="fine")
    # apple
    ap = curve([(270, 92), (290, 80), (306, 98), (300, 130), (280, 142), (262, 134), (250, 106), (258, 88)], closed=True)
    a.wash(ap, "red")
    a.ink(ap, w="bold")
    a.ink(curve([(274, 90), (276, 76), (282, 66)]), w="main")
    a.hl(curve([(262, 104), (264, 118)]))
    # leaves drifting down
    with a.group("art-sway"):
        leaf(a, 64, 60, 26, 30, "orange")
    with a.group("art-sway art-d2"):
        leaf(a, 150, 44, 22, -40, "amber")
    with a.group("art-float art-d1"):
        leaf(a, 222, 64, 18, 70, "red")
        leaf(a, 290, 30, 14, -10, "yellow")
