"""Labs: a lab bench with a microscope, a bubbling beaker and a test-tube rack, a shelf and a pinned chart above."""
SIZE = (320, 240)


def tube(x, top, bot):
    return path("M%s %s L%s %s Q%s %s %s %s Q%s %s %s %s L%s %s" % (
        x - 7, top, x - 7, bot - 9, x - 7, bot, x, bot, x + 7, bot, x + 7, bot - 9, x + 7, top))


def draw(a):
    # ---- bench
    a.wash(rect(10, 186, 300, 12), "brown")
    a.ink(line(8, 186, 312, 186), w="bold")
    a.ink(line(10, 198, 310, 198), w="fine")
    a.ink(line(30, 199, 30, 234)); a.ink(line(290, 199, 290, 234))
    # ---- pinned chart card (top left)
    a.paper(rect(22, 18, 74, 50))
    a.wash(rect(22, 18, 74, 50), "blue", dx=5, dy=5, under=True)
    a.ink(rect(22, 18, 74, 50), w="fine")
    for i, h in enumerate((16, 26, 34)):
        x = 36 + i * 18
        if i == 2:
            a.wash(rect(x, 60 - h, 11, h), "pink", dx=-1.5, dy=1.5)
        a.ink(rect(x, 60 - h, 11, h), w="hair", passes=1)
    a.dot(59, 22, 3, "pink")
    # ---- shelf with a round-bottomed flask and a jar
    a.ink(line(150, 62, 304, 62))
    a.ink(poly([(166, 63), (166, 72), (176, 63)]), w="fine", passes=1)
    a.ink(poly([(288, 63), (288, 72), (278, 63)]), w="fine", passes=1)
    a.wash(curve([(178, 46), (192, 49), (205, 46), (203, 56), (191, 61), (180, 56)], closed=True), "pink")
    a.ink(path("M186 18 L186 33 C172 37 172 61 191 61 C210 61 210 37 196 33 L196 18"))
    a.ink(line(183, 18, 199, 18), w="fine")
    a.hl(arc(191, 46, 10, 190, 240), w="fine")
    a.wash(curve([(229, 44), (243, 42), (257, 44), (257, 60), (229, 60)], closed=True), "blue")
    a.ink(rect(228, 34, 30, 27, 4))
    a.wash(rect(225, 26, 36, 8, 2), "brown")
    a.ink(rect(225, 26, 36, 8, 2), w="fine")
    # ---- microscope
    arm = path("M80 174 L92 174 C108 150 106 110 88 90 L77 97 C92 116 94 148 80 166 Z")
    a.wash(arm, "blue")
    a.ink(arm)
    a.ink(rect(38, 174, 64, 12, 4))
    a.ink(rect(46, 146, 46, 6, 2), w="main")
    a.ink(poly([(62, 127), (76, 129), (84, 88), (70, 85)], closed=True))
    a.ink(poly([(64, 129), (74, 130), (72, 141), (65, 140)], closed=True), w="fine")
    a.ink(poly([(69, 86), (85, 89), (87, 76), (72, 73)], closed=True), w="fine")
    a.ink(circle(96, 130, 6), w="fine")
    a.hl(line(72, 120, 78, 94), w="fine")
    # ---- beaker of blue liquid, bubbling, with a stirring rod
    a.wash(curve([(122, 148), (136, 145), (150, 149), (164, 145), (175, 148), (175, 183), (122, 183)], closed=True), "blue")
    a.accent(curve([(122, 148), (136, 145), (150, 149), (164, 145), (175, 148)]), "blue")
    a.ink(line(160, 98, 170, 180), w="fine")
    a.ink(path("M114 112 L120 118 L120 185 L176 185 L176 118 L181 112"), w="bold")
    for y in (128, 138):
        a.ink(line(120, y, 128, y), w="hair", passes=1)
    a.hl(line(126, 154, 126, 178))
    for i, (x, y, r) in enumerate([(138, 172, 3.6), (150, 162, 2.6), (134, 156, 2.2), (166, 168, 3)]):
        with a.group("art-bubble art-d%d" % i):
            a.ink(circle(x, y, r), w="hair", passes=1)
    # ---- test-tube rack
    for x, lvl, tone in ((216, 140, "pink"), (244, 128, "blue")):
        a.wash(curve([(x - 7, lvl), (x + 7, lvl), (x + 7, 168), (x, 176), (x - 7, 168)], closed=True), tone, dx=-2, dy=2)
        a.accent(line(x - 6, lvl, x + 6, lvl), tone)
    for x in (216, 244, 272):
        a.ink(tube(x, 104, 176), w="main")
        a.ink(line(x - 9, 104, x + 9, 104), w="fine", passes=1)
    a.wash(rect(266, 96, 12, 12, 2), "brown", dx=-1.5, dy=1.5)
    a.ink(rect(266, 96, 12, 12, 2), w="fine")
    a.paper(rect(198, 132, 92, 9, 2))
    a.ink(rect(198, 132, 92, 9, 2), w="main")
    a.ink(rect(198, 177, 92, 8, 2), w="main")
    a.ink(line(204, 141, 204, 177), w="fine"); a.ink(line(284, 141, 284, 177), w="fine")
    a.hl(line(212, 146, 212, 164), w="fine")
