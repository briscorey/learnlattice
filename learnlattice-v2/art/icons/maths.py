"""Maths and structure icons (48 x 48)."""


def graph(a):
    a.wash(curve([(10, 38), (16, 34), (24, 25), (32, 19), (40, 10), (40, 38)], closed=True), "blue")
    a.ink(poly([(8, 6), (8, 40), (43, 40)]))
    a.accent(curve([(10, 37), (17, 33), (24, 25), (32, 18), (40, 10)]), "pink", w="main")
    a.dot(24, 25, 2.1)


def chart(a):
    for x, h in ((10, 12), (20, 22), (30, 31)):
        a.wash(rect(x, 40 - h, 7, h), "blue")
        a.ink(rect(x, 40 - h, 7, h), w="fine")
    a.ink(line(6, 40, 42, 40))


def ruler(a):
    a.wash(poly([(5, 33), (33, 5), (43, 15), (15, 43)], closed=True), "yellow")
    a.ink(poly([(5, 33), (33, 5), (43, 15), (15, 43)], closed=True))
    for k in range(1, 7):
        x, y = 5 + k * 4, 33 - k * 4
        L = 6 if k % 2 == 0 else 3.5
        a.ink(line(x, y, x + L * 0.707, y + L * 0.707), w="hair")


def dice(a):
    a.wash(rect(8, 8, 32, 32, 6), "red")
    a.ink(rect(8, 8, 32, 32, 6))
    for x, y in ((16, 16), (24, 24), (32, 32), (32, 16), (16, 32)):
        a.dot(x, y, 2.4)


def abacus(a):
    a.ink(rect(6, 7, 36, 34, 2))
    a.wash(rect(7, 8, 34, 32), "amber", dx=0, dy=0)
    for y, beads in ((16, (11, 16, 32)), (24, (11, 27, 32)), (32, (11, 16, 21, 32))):
        a.ink(line(7, y, 41, y), w="hair")
        for x in beads:
            a.dot(x + 2, y, 2.8, "pink")


def pie(a):
    a.wash(path("M24 24 L24 7 C34 7 41 15 41 24 Z"), "pink")
    a.ink(circle(24, 24, 17))
    a.ink(poly([(24, 7), (24, 24), (41, 24)]), w="fine")
    a.ink(line(24, 24, 13, 37), w="fine")


def compass(a):
    a.wash(poly([(24, 9), (29, 24), (24, 24)], closed=True), "red")
    a.ink(circle(24, 24, 17))
    a.ink(poly([(24, 9), (29, 24), (24, 39), (19, 24)], closed=True), w="fine")
    a.dot(24, 24, 1.8)
    a.ink(line(24, 3, 24, 6), w="fine"); a.ink(line(24, 42, 24, 45), w="fine")


def target(a):
    a.wash(circle(24, 24, 10), "red")
    a.ink(circle(24, 24, 18)); a.ink(circle(24, 24, 10), w="fine")
    a.dot(24, 24, 2.8)


def scales(a):
    a.wash(path("M6 26 L18 26 C18 31 6 31 6 26 Z"), "amber", dx=0.6, dy=0.8)
    a.wash(path("M30 26 L42 26 C42 31 30 31 30 26 Z"), "amber", dx=0.6, dy=0.8)
    a.ink(line(24, 8, 24, 41)); a.ink(line(15, 42, 33, 42))
    a.ink(line(9, 13, 39, 13))
    a.ink(poly([(12, 13), (6, 26), (18, 26), (12, 13)]), w="fine")
    a.ink(poly([(36, 13), (30, 26), (42, 26), (36, 13)]), w="fine")
    a.ink(curve([(6, 26), (12, 31), (18, 26)]), w="fine"); a.ink(curve([(30, 26), (36, 31), (42, 26)]), w="fine")
    a.dot(24, 8, 2)


def diamond(a):
    a.wash(poly([(24, 5), (42, 24), (24, 43), (6, 24)], closed=True), "teal")
    a.ink(poly([(24, 5), (42, 24), (24, 43), (6, 24)], closed=True))
    a.ink(line(24, 5, 24, 43), w="hair"); a.ink(line(6, 24, 42, 24), w="hair")


def puzzle(a):
    shape = path("M9 15 L18 15 C17 9 26 9 25 15 L34 15 L34 23 C40 22 40 31 34 30 L34 39 L9 39 L9 30 "
                 "C14 31 14 22 9 23 Z")
    a.wash(shape, "purple")
    a.ink(shape)


def brick(a):
    a.wash(rect(16, 18, 16, 10), "red")
    a.ink(rect(5, 9, 38, 28, 2))
    a.ink(line(5, 18, 43, 18), w="fine"); a.ink(line(5, 28, 43, 28), w="fine")
    for x, y0, y1 in ((22, 9, 18), (16, 18, 28), (32, 18, 28), (24, 28, 37)):
        a.ink(line(x, y0, x, y1), w="fine")


def cycle(a):
    a.wash(circle(24, 24, 9), "green")
    _arrow_arc(a, 24, 24, 15, 200, 335)
    _arrow_arc(a, 24, 24, 15, 20, 155)


def _arrow_arc(a, cx, cy, r, a0, a1, w="main"):
    """An arc with an arrowhead at its a1 end (clockwise when a1 > a0)."""
    a.ink(arc(cx, cy, r, a0, a1), w=w)
    t = math.radians(a1)
    ex, ey = cx + r * math.cos(t), cy + r * math.sin(t)
    tx, ty = -math.sin(t), math.cos(t)          # clockwise tangent
    nx, ny = math.cos(t), math.sin(t)
    a.ink(poly([(ex - 5 * tx + 4 * nx, ey - 5 * ty + 4 * ny), (ex, ey), (ex - 5 * tx - 4 * nx, ey - 5 * ty - 4 * ny)]), w="fine")


def recycle(a):
    a.wash(circle(24, 24, 9), "green")
    for k in range(3):
        _arrow_arc(a, 24, 24, 15, -80 + k * 120, -10 + k * 120)


def wave(a):
    a.wash(curve([(5, 30), (13, 22), (21, 30), (29, 22), (37, 30), (43, 26), (43, 40), (5, 40)], closed=True), "blue")
    a.ink(curve([(5, 30), (13, 22), (21, 30), (29, 22), (37, 30), (43, 26)]))
    a.ink(curve([(5, 18), (13, 10), (21, 18), (29, 10), (37, 18), (43, 14)]), w="fine")


def gear(a):
    pts = []
    for k in range(8):
        t0 = math.radians(k * 45 - 12); t1 = math.radians(k * 45 + 12)
        tm0 = math.radians(k * 45 - 8); tm1 = math.radians(k * 45 + 8)
        pts += [(24 + 13 * math.cos(t0), 24 + 13 * math.sin(t0)), (24 + 18 * math.cos(tm0), 24 + 18 * math.sin(tm0)),
                (24 + 18 * math.cos(tm1), 24 + 18 * math.sin(tm1)), (24 + 13 * math.cos(t1), 24 + 13 * math.sin(t1))]
    a.wash(circle(24, 24, 13), "slate")
    a.ink(poly(pts, closed=True), w="main")
    a.ink(circle(24, 24, 5.5), w="fine")


ICONS = dict(graph=graph, chart=chart, ruler=ruler, dice=dice, abacus=abacus, pie=pie, compass=compass, target=target,
             scales=scales, diamond=diamond, puzzle=puzzle, brick=brick, cycle=cycle, recycle=recycle, wave=wave,
             gear=gear)
