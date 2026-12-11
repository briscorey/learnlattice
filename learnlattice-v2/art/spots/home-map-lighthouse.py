"""Home map place (layouts/partials/home/map.html): the thinking lighthouse. Striped tower on rocks, its lamp pulsing over the sea."""
SIZE = (200, 170)


def draw(a):
    with a.group("art-pulse"):
        a.wash(poly([(112, 50), (196, 30), (196, 66)], closed=True), "yellow", dx=0, dy=0, o=.7)
        a.wash(poly([(88, 50), (4, 30), (4, 66)], closed=True), "yellow", dx=0, dy=0, o=.5)
    a.wash(curve([(40, 152), (56, 134), (80, 140), (100, 132), (126, 138), (150, 132), (166, 152)], closed=True), "slate")
    a.ink(curve([(40, 152), (56, 134), (80, 140), (100, 132), (126, 138), (150, 132), (166, 152)]), w="main")
    tower = [(82, 138), (90, 62), (110, 62), (118, 138)]
    a.paper(poly(tower, closed=True))
    a.wash(poly([(88, 82), (112, 82), (113.6, 96), (86.4, 96)], closed=True), "red", j=.5)
    a.wash(poly([(85.4, 110), (114.6, 110), (116.2, 124), (83.8, 124)], closed=True), "red", j=.5)
    a.ink(poly(tower), w="bold")
    a.paper(rect(88, 46, 24, 16, 2))
    a.wash(rect(88, 46, 24, 16, 2), "yellow", dx=-1.6, dy=1.4)
    a.ink(rect(88, 46, 24, 16, 2), w="main")
    a.ink(line(100, 46, 100, 62), w="hair")
    a.ink(path("M86 46 Q100 30 114 46 Z"), w="main")
    a.ink(line(84, 62, 116, 62), w="main")
    a.dot(100, 30, 2.2)
    a.accent(curve([(20, 156), (34, 152), (48, 156)]), "blue", w="main")
    a.accent(curve([(152, 158), (166, 154), (180, 158)]), "blue", w="main")
