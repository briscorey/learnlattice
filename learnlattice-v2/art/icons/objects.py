"""Everyday object icons (48 x 48)."""


def pen(a):
    a.wash(poly([(30, 8), (40, 18), (16, 42), (6, 42), (6, 32)], closed=True), "yellow")
    a.ink(poly([(30, 8), (40, 18), (16, 42), (6, 42), (6, 32)], closed=True))
    a.ink(line(25, 13, 35, 23), w="fine")
    a.ink(line(9, 35, 13, 39), w="fine")


def bulb(a):
    a.wash(path("M17 30 C11 25 11 9 24 8 C37 9 37 25 31 30 Z"), "yellow")
    a.ink(path("M18 32 C10 26 10 8 24 7 C38 8 38 26 30 32 L30 35 L18 35 Z"))
    a.ink(line(19, 39, 29, 39), w="fine"); a.ink(line(21, 43, 27, 43), w="fine")
    a.ink(poly([(21, 26), (24, 20), (27, 26)]), w="hair")
    a.hl(arc(24, 19, 7, 200, 260), w="fine")


def books(a):
    a.wash(rect(17, 8, 8, 33), "red")
    a.ink(rect(7, 10, 9, 31, 1.5))
    a.ink(rect(17, 7, 8, 34, 1.5))
    a.ink(poly([(27, 13), (35, 11), (42, 39), (34, 41)], closed=True))
    a.ink(line(7, 16, 16, 16), w="hair"); a.ink(line(17, 34, 25, 34), w="hair")


def book(a):
    a.wash(path("M24 13 C30 9 37 9 43 11 L43 37 C37 35 30 35 24 39 Z"), "blue")
    a.ink(path("M24 13 C18 9 11 9 5 11 L5 37 C11 35 18 35 24 39 C30 35 37 35 43 37 L43 11 C37 9 30 9 24 13 Z"))
    a.ink(line(24, 13, 24, 38), w="fine")
    a.ink(curve([(9, 17), (15, 16), (20, 18)]), w="hair"); a.ink(curve([(9, 23), (15, 22), (20, 24)]), w="hair")


def cap(a):
    a.wash(poly([(4, 19), (24, 10), (44, 19), (24, 28)], closed=True), "indigo")
    a.ink(poly([(4, 19), (24, 10), (44, 19), (24, 28)], closed=True))
    a.ink(path("M12 23 L12 32 C18 37 30 37 36 32 L36 23"))
    a.ink(curve([(40, 21), (41, 28), (40, 34)]), w="fine")
    a.dot(40, 35, 1.8, "pink")


def gamepad(a):
    pad = path("M14 15 L34 15 C41 15 44 22 44 30 C44 37 38 39 34 33 L31 29 L17 29 L14 33 C10 39 4 37 4 30 C4 22 7 15 14 15 Z")
    a.wash(pad, "purple")
    a.ink(pad)
    a.ink(line(10, 22, 18, 22), w="fine"); a.ink(line(14, 18, 14, 26), w="fine")
    a.dot(33, 20, 1.8, "pink"); a.dot(37, 24, 1.8)


def bag(a):
    a.wash(rect(10, 17, 28, 25, 6), "teal")
    a.ink(rect(10, 15, 28, 28, 6))
    a.ink(curve([(17, 15), (17, 7), (31, 7), (31, 15)]), w="fine")
    a.ink(rect(16, 27, 16, 9, 2), w="fine")


def magnifier(a):
    a.wash(circle(20, 20, 11), "blue")
    a.ink(circle(20, 20, 12))
    a.ink(line(29, 29, 42, 42), w="bold")
    a.hl(arc(20, 20, 7, 200, 260), w="fine")


def clipboard(a):
    a.wash(rect(9, 11, 30, 32, 3), "brown")
    a.paper(rect(13, 15, 22, 24))
    a.ink(rect(9, 9, 30, 35, 3))
    a.ink(rect(17, 5, 14, 7, 2), w="fine")
    a.ink(poly([(16, 22), (18, 25), (22, 19)]), w="fine")
    a.ink(line(25, 22, 32, 22), w="hair"); a.ink(line(16, 31, 32, 31), w="hair"); a.ink(line(16, 36, 28, 36), w="hair")


def note(a):
    a.wash(poly([(10, 6), (30, 6), (38, 14), (38, 42), (10, 42)], closed=True), "yellow")
    a.ink(poly([(10, 6), (30, 6), (38, 14), (38, 42), (10, 42)], closed=True))
    a.ink(poly([(30, 6), (30, 14), (38, 14)]), w="fine")
    for y in (21, 27, 33):
        a.ink(line(15, y, 33 - (y == 33) * 7, y), w="hair")


def mountain(a):
    a.wash(poly([(4, 40), (18, 14), (26, 26), (32, 19), (44, 40)], closed=True), "slate")
    a.ink(poly([(4, 40), (18, 14), (26, 26), (32, 19), (44, 40)], closed=True))
    a.ink(poly([(13, 23), (18, 20), (23, 23)]), w="fine")
    a.dot(36, 9, 2.6, "yellow")


def mirror(a):
    a.wash(ellipse(24, 18, 11, 13), "teal")
    a.ink(ellipse(24, 18, 11, 13))
    a.ink(line(24, 31, 24, 41)); a.ink(line(16, 42, 32, 42))
    a.hl(line(19, 12, 23, 9), w="fine")
    a.ink(line(18, 20, 22, 15), w="hair")


def palette(a):
    shape = path("M24 6 C36 6 43 14 43 22 C43 28 38 29 34 28 C30 27 28 31 31 35 C34 40 29 43 24 43 "
                 "C13 43 5 34 5 24 C5 13 13 6 24 6 Z")
    a.wash(shape, "amber")
    a.ink(shape)
    a.dot(15, 18, 2.6, "pink"); a.dot(24, 13, 2.6, "blue"); a.dot(33, 16, 2.6, "green"); a.dot(14, 30, 2.6, "yellow")


def clip(a):
    a.ink(path("M30 15 L30 34 C30 42 18 42 18 34 L18 11 C18 5 26 5 26 11 L26 32 C26 35 22 35 22 32 L22 15"))
    a.wash(rect(17, 14, 14, 20, 4), "slate")


def link(a):
    a.wash(rect(6, 18, 20, 12, 6), "blue")
    a.ink(rect(6, 18, 20, 12, 6))
    a.ink(rect(22, 18, 20, 12, 6))


def star(a):
    pts = []
    for k in range(10):
        r = 18 if k % 2 == 0 else 7.5
        t = math.radians(-90 + k * 36)
        pts.append((24 + r * math.cos(t), 25 + r * math.sin(t)))
    a.wash(poly(pts, closed=True), "yellow")
    a.ink(poly(pts, closed=True))


def heart(a):
    shape = path("M24 41 C14 33 6 27 6 18 C6 11 11 8 15 8 C19 8 22 10 24 14 C26 10 29 8 33 8 C37 8 42 11 42 18 "
                 "C42 27 34 33 24 41 Z")
    a.wash(shape, "red")
    a.ink(shape)
    a.hl(arc(15, 18, 5, 200, 260), w="fine")


def cup(a):
    a.wash(poly([(12, 19), (36, 19), (33, 42), (15, 42)], closed=True), "brown")
    a.ink(poly([(10, 13), (38, 13), (34, 43), (14, 43)], closed=True))
    a.ink(line(11, 19, 37, 19), w="fine")
    a.ink(poly([(27, 13), (29, 5), (35, 5)]), w="fine")


def folder(a):
    a.wash(path("M5 16 L43 16 L43 41 L5 41 Z"), "amber")
    a.ink(path("M5 41 L5 9 L18 9 L22 14 L43 14 L43 41 Z"))
    a.ink(line(5, 19, 43, 19), w="fine")


def map(a):
    a.wash(poly([(17, 8), (31, 13), (31, 41), (17, 36)], closed=True), "green")
    a.ink(poly([(5, 12), (17, 8), (31, 13), (43, 9), (43, 37), (31, 41), (17, 36), (5, 40)], closed=True))
    a.ink(line(17, 8, 17, 36), w="fine"); a.ink(line(31, 13, 31, 41), w="fine")
    a.accent(curve([(9, 30), (15, 22), (23, 27), (28, 20), (37, 18)]), "red", w="hair")


def calendar(a):
    a.wash(rect(6, 10, 36, 9), "red")
    a.ink(rect(6, 10, 36, 32, 3))
    a.ink(line(6, 19, 42, 19), w="fine")
    a.ink(line(15, 6, 15, 13)); a.ink(line(33, 6, 33, 13))
    for x in (14, 24, 34):
        a.dot(x, 26, 1.5); a.dot(x, 34, 1.5)


def picture(a):
    """A framed picture (a landscape with a sun): "match the picture", image tasks."""
    a.wash(path("M8 38 L19 23 L27 31 L32 26 L41 38 Z"), "green")
    a.ink(rect(4, 8, 40, 33, 2))
    a.ink(poly([(8, 37), (19, 23), (28, 33)]), w="fine")
    a.ink(poly([(25, 30), (32, 25), (41, 36)]), w="fine")
    a.wash(circle(34, 16, 4.2), "yellow")
    a.ink(circle(34, 16, 4.2), w="fine")


def cards(a):
    """Two flash cards, the front one tilted: flip cards, card games."""
    a.ink(poly([(8, 13), (28, 9), (32, 33), (12, 37)], closed=True), w="fine")
    a.wash(poly([(18, 12), (40, 14), (38, 40), (16, 38)], closed=True), "blue")
    a.paper(poly([(19, 11), (41, 13), (39, 39), (17, 37)], closed=True))
    a.ink(poly([(19, 11), (41, 13), (39, 39), (17, 37)], closed=True))
    a.ink(line(23, 20, 35, 21), w="hair"); a.ink(line(22, 26, 34, 27), w="hair")


def ladder(a):
    """A ladder: fading scaffolds, step by step."""
    a.wash(poly([(11, 42), (17, 6), (31, 6), (37, 42)], closed=True), "amber", dx=-1.8, dy=1.5, o=0.5)
    a.ink(line(11, 43, 17, 5)); a.ink(line(37, 43, 31, 5))
    for y in (12, 20, 28, 36):
        x0 = 17 - (y - 5) * 6 / 38.0
        a.ink(line(x0 + 0.6, y, 48 - x0 - 0.6, y), w="fine")


ICONS = dict(pen=pen, bulb=bulb, books=books, book=book, cap=cap, gamepad=gamepad, bag=bag, magnifier=magnifier,
             clipboard=clipboard, note=note, mountain=mountain, mirror=mirror, palette=palette, clip=clip, link=link,
             star=star, heart=heart, cup=cup, folder=folder, map=map, calendar=calendar,
             picture=picture, cards=cards, ladder=ladder)
