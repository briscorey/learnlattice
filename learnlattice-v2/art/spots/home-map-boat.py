"""Home map (layouts/partials/home/map.html): the little sailing boat on the sea route between the islands."""
SIZE = (90, 70)


def draw(a):
    a.wash(poly([(46, 10), (46, 48), (18, 48)], closed=True), "red", dx=-1.6, dy=1.4)
    a.ink(poly([(46, 10), (46, 48), (18, 48)], closed=True), w="main")
    a.paper(poly([(50, 18), (50, 48), (72, 48)], closed=True))
    a.ink(poly([(50, 18), (50, 48), (72, 48)], closed=True), w="fine")
    hull = path("M10 52 L80 52 Q74 64 62 64 L26 64 Q16 64 10 52 Z")
    a.wash(hull, "brown", dx=-1.6, dy=1.4)
    a.ink(hull, w="main")
    a.accent(curve([(4, 66), (16, 62), (28, 66)]), "blue", w="fine")
    a.accent(curve([(60, 67), (72, 63), (84, 67)]), "blue", w="fine")
