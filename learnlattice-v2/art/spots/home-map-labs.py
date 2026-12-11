"""Home map place (layouts/partials/home/map.html): Labs island. A small lab with a giant bubbling flask on its roof and a palm tree."""
SIZE = (200, 170)


def draw(a):
    # liquid in the flask
    a.wash(curve([(76, 80), (90, 76), (104, 80), (118, 76), (126, 84), (130, 92), (126, 97), (74, 97), (70, 92)], closed=True), "teal")
    a.accent(curve([(78, 80), (90, 76), (104, 80), (118, 76)]), "teal", w="main")
    a.ink(path("M92 28 L92 54 L70 90 Q65 98 75 98 L125 98 Q135 98 130 90 L108 54 L108 28"), w="bold")
    a.ink(rect(87, 21, 26, 7, 3), w="fine")
    a.hl(curve([(84, 70), (77, 82)]))
    # the lab
    a.wash(rect(50, 98, 100, 52), "amber")
    a.ink(rect(50, 98, 100, 52))
    a.ink(line(44, 98, 156, 98), w="main")
    a.wash(rect(88, 120, 24, 30, 3), "brown", dx=-1.8, dy=1.5)
    a.ink(rect(88, 120, 24, 30, 3), w="fine")
    for x in (60, 124):
        a.paper(rect(x, 108, 16, 14, 2))
        a.ink(rect(x, 108, 16, 14, 2), w="fine")
        a.ink(line(x + 8, 108, x + 8, 122), w="hair")
    a.dot(107, 136, 1.6)
    # palm
    a.ink(curve([(30, 150), (32, 124), (38, 98)]), w="main")
    a.wash(curve([(38, 98), (20, 94), (8, 104), (24, 98), (38, 100), (54, 92), (64, 102), (52, 92)], closed=True), "green")
    a.ink(curve([(38, 98), (22, 92), (8, 104)]), w="fine")
    a.ink(curve([(38, 98), (54, 90), (64, 102)]), w="fine")
    a.ink(curve([(38, 98), (34, 84), (22, 80)]), w="fine")
    a.ink(line(16, 150, 184, 150), w="fine")
    for i, (x, y, r) in enumerate([(88, 90, 3.6), (104, 86, 2.6), (116, 92, 3.2), (96, 70, 2.4)]):
        with a.group("art-bubble art-d%d" % i):
            a.ink(circle(x, y, r), w="fine", passes=1)
            a.dot(x - r * .35, y - r * .35, max(.8, r * .25), "hl")
    with a.group("art-float"):
        a.ink(curve([(98, 16), (92, 9), (100, 2)]), w="fine")
        a.ink(curve([(106, 14), (111, 8), (105, 1)]), w="hair")
