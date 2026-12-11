"""Home hero object: a round-bottomed flask of amber liquid with bubbles rising."""
SIZE = (200, 200)


def draw(a):
    cx, cy, r = 100, 128, 50
    a.wash(curve([(56, 124), (78, 118), (100, 124), (122, 118), (145, 124), (148, 150), (128, 174), (100, 179),
                  (72, 174), (53, 150)], closed=True), "amber")
    a.wash(curve([(62, 156), (100, 150), (140, 156), (122, 174), (100, 178), (78, 174)], closed=True), "orange", o=0.5)
    a.accent(curve([(58, 124), (78, 118), (100, 124), (122, 118), (143, 124)]), "orange", w="main")
    a.ink(path("M88 32 L88 82 C60 88 48 112 50 132 C52 160 74 179 100 179 C126 179 148 160 150 132 "
               "C152 112 140 88 112 82 L112 32"), w="bold")
    a.ink(rect(82, 22, 36, 10, 4))
    a.hl(arc(cx, cy, r - 12, 196, 240))
    a.hl(line(94, 42, 94, 72), w="fine")
    for i, (x, y, rr) in enumerate([(84, 160, 5), (112, 150, 3.6), (126, 164, 4.6), (98, 140, 3)]):
        with a.group("art-bubble art-d%d" % (i % 4)):
            a.ink(circle(x, y, rr), w="fine", passes=1)
            a.dot(x - rr * 0.35, y - rr * 0.35, max(0.9, rr * 0.24), "hl")
    with a.group("art-float"):
        a.ink(curve([(98, 16), (92, 9), (101, 3)]), w="fine")
