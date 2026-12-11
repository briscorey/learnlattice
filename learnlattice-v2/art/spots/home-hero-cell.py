"""Home hero object: a plant-ish cell: wobbly membrane, nucleus, a few organelles."""
SIZE = (200, 200)


def draw(a):
    mem = curve([(100, 28), (148, 40), (172, 92), (160, 146), (112, 174), (58, 162), (30, 116), (44, 56)], closed=True)
    a.wash(mem, "green", o=0.75)
    a.ink(mem, w="bold")
    a.ink(curve([(100, 38), (141, 49), (162, 93), (151, 140), (111, 164), (64, 153), (40, 115), (52, 62)], closed=True),
          w="hair", passes=1)
    a.paper(circle(106, 98, 26))
    a.wash(circle(106, 98, 26), "pink")
    a.ink(circle(106, 98, 26), w="main")
    a.dot(112, 92, 7, "pink")
    a.ink(circle(112, 92, 7), w="fine", passes=1)
    for (x, y, rot) in ((64, 92, 30), (80, 140, -20), (140, 132, 60)):
        a.wash(ellipse(x, y, 13, 7, rot), "yellow", dx=-1.6, dy=1.4)
        a.ink(ellipse(x, y, 13, 7, rot), w="fine")
    a.hl(arc(100, 100, 60, 200, 236))
    with a.group("art-pulse"):
        for x, y in ((138, 70), (72, 118), (124, 150), (86, 64)):
            a.dot(x, y, 2.2, "teal")
