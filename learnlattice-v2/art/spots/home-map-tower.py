"""Home map place (layouts/partials/home/map.html): the Assessment tower. A stone tower on a hill, a pennant on top, the moon going round."""
SIZE = (200, 170)


def draw(a):
    a.wash(curve([(20, 152), (60, 128), (100, 122), (140, 128), (180, 152)], closed=True), "green")
    a.ink(curve([(20, 152), (60, 128), (100, 122), (140, 128), (180, 152)]), w="main")
    top = [(76, 52), (76, 40), (86, 40), (86, 46), (95, 46), (95, 40), (105, 40), (105, 46), (114, 46), (114, 40),
           (124, 40), (124, 52)]
    body = [(80, 52), (80, 126), (120, 126), (120, 52)]
    a.wash(poly(body + [(80, 52)], closed=True), "pink")
    a.wash(poly(top, closed=True), "slate", dx=-1.8, dy=1.5)
    a.ink(poly(top, closed=True), w="main")
    a.ink(poly(body), w="bold")
    for y in (72, 92, 112):  # the four levels of a criterion
        a.ink(line(84, y, 116, y), w="hair")
    a.paper(path("M94 64 L94 58 Q100 52 106 58 L106 64 Z"))
    a.ink(path("M94 64 L94 58 Q100 52 106 58 L106 64 Z"), w="fine")
    a.wash(path("M92 126 L92 112 Q100 104 108 112 L108 126 Z"), "brown", dx=-1.6, dy=1.4)
    a.ink(path("M92 126 L92 112 Q100 104 108 112 L108 126"), w="fine")
    a.ink(line(100, 40, 100, 12), w="fine")
    with a.group("art-sway", origin=(100, 14)):
        a.wash(poly([(100, 12), (124, 18), (100, 25)], closed=True), "yellow", dx=-1.5, dy=1.2)
        a.ink(poly([(100, 12), (124, 18), (100, 25)], closed=True), w="fine")
    with a.group("art-orbit hm-slower", origin=(100, 70)):
        a.wash(circle(164, 70, 9), "yellow", dx=-1.5, dy=1.2)
        a.ink(arc(164, 70, 9, 60, 300), w="fine")
        a.ink(curve([(166, 62), (160, 70), (166, 78)]), w="hair")
    with a.group("art-pulse"):
        for x, y, s in ((40, 60, 4), (152, 30, 3), (30, 100, 3)):
            a.ink(line(x - s, y, x + s, y), w="hair", passes=1)
            a.ink(line(x, y - s, x, y + s), w="hair", passes=1)
