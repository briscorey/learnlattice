"""Home map place (layouts/partials/home/map.html): the EAL bridge. A small arched bridge over the river, word bubbles drifting above it."""
SIZE = (200, 170)


def draw(a):
    a.accent(curve([(10, 140), (24, 136), (38, 140), (52, 136)]), "blue", w="main")
    a.accent(curve([(148, 142), (162, 138), (176, 142), (190, 138)]), "blue", w="main")
    deck = path("M14 122 Q100 84 186 122 L186 132 Q100 96 14 132 Z")
    a.wash(deck, "brown")
    a.ink(deck, w="bold")
    a.ink(path("M44 122 Q100 70 156 122"), w="fine")
    a.wash(path("M58 132 Q100 100 142 132 Z"), "teal", o=.7)
    a.ink(path("M58 132 Q100 102 142 132"), w="main")
    for x in (30, 58, 86, 114, 142, 170):
        y = 128 - 38 * (1 - ((x - 100) / 86) ** 2) * 0.88
        a.ink(line(x, y - 2, x, y - 16), w="fine")
    a.ink(curve([(28, 110), (100, 76), (172, 110)]), w="fine")
    for i, (x, y, w_, tone) in enumerate(((40, 58, 40, "pink"), (130, 46, 46, "teal"), (90, 70, 28, "yellow"))):
        with a.group("art-float art-d%d" % i):
            b = path("M%s %s L%s %s Q%s %s %s %s L%s %s L%s %s L%s %s L%s %s Q%s %s %s %s Z" % (
                x, y - 12, x + w_ - 6, y - 12, x + w_, y - 12, x + w_, y - 6, x + w_, y + 6, x + 18, y + 6,
                x + 10, y + 14, x + 10, y + 6, x, y + 6, x, y))
            a.paper(b)
            a.wash(b, tone, dx=-1.8, dy=1.6)
            a.ink(b, w="fine")
            a.ink(line(x + 7, y - 3, x + w_ - 8, y - 3), w="hair")
