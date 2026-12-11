"""Ornament: the "made by hand" footer flourish: a pencil finishing a looping line that ends in a small heart.
On every page, so it is drawn small (84x22, few knots, under 1.5 KB) and needs no stylesheet: without art.css the
pink heart falls back to a solid ink heart."""
SIZE = (84, 22)


def draw(a):
    heart = path("M10 16 C4.5 12 3.5 8 6.5 6 C8.5 5 10 6.5 10 8 C10 6.5 11.5 5 13.5 6 C16.5 8 15.5 12 10 16 Z")
    a.wash(heart, "pink", dx=-1, dy=0.9, j=0.4)
    a.ink(heart, w="fine")
    a.ink(curve([(16, 13), (26, 15), (34, 9), (31, 5), (27, 8), (32, 13), (46, 14), (58, 12), (64, 15)]), w="fine")
    a.ink(poly([(64, 15), (68, 10), (80, 2.5), (82, 5.5), (70, 13)], closed=True), w="fine")
    a.dot(64.6, 14.2, 0.9)
