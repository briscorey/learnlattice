"""Earth science: a cutaway block of crust: rock layers, a volcano fed from a magma chamber, the sea lapping one side."""
SIZE = (320, 240)

X0, X1, TOP, BOT = 22, 298, 134, 206


def draw(a):
    # ---- the sea on the right, sitting on the block's top surface
    sea = poly([(236, 138), (X1, 138), (X1, 152), (246, 152)], closed=True)
    a.wash(sea, "teal", dx=-2, dy=1.5)
    a.accent(curve([(234, 138), (250, 134), (266, 138), (282, 134), (296, 138)]), "teal", w="main")
    a.accent(curve([(256, 146), (266, 143), (276, 146)]), "teal", w="hair")
    # ---- rock layers on the cut face: bands of brown getting darker with depth
    def band(y0, y1, s):
        return poly([(X0 + 1, y0)] + pts(curve([(X0 + 1, y0), (80, y0 - s), (160, y0 + s), (240, y0 - s), (X1 - 1, y0)])) +
                    [(X1 - 1, y1)] + pts(curve([(X1 - 1, y1), (240, y1 - s), (160, y1 + s), (80, y1 - s), (X0 + 1, y1)])),
                    closed=True)
    a.wash(band(TOP + 3, 152, 2), "brown", dx=-1.5, dy=1.2, o=0.3, j=0.4)
    a.wash(band(152, 170, 3), "brown", dx=-1.5, dy=1.2, o=0.55, j=0.4)
    a.wash(band(170, 188, 3), "brown", dx=-1.5, dy=1.2, o=0.8, j=0.4)
    a.wash(band(188, BOT - 1, 2), "brown", dx=-1.5, dy=1.2, o=1, j=0.4)
    for y0, s in ((152, 3), (170, 3), (188, 2)):
        a.ink(curve([(X0, y0), (80, y0 - s), (160, y0 + s), (240, y0 - s), (X1, y0)]), w="fine")
    for x, y, r in ((48, 178, 3), (214, 196, 3.5), (272, 178, 2.5), (92, 196, 2.2), (262, 160, 2)):
        a.ink(circle(x, y, r), w="hair", passes=1)
    # ---- the volcano: a light brown cone, the vent glowing orange from the chamber to the crater
    cone = curve([(92, TOP), (118, 110), (140, 82), (152, 64), (162, 68), (172, 64), (184, 82), (200, 110), (214, TOP)])
    a.wash(poly(pts(cone), closed=True), "brown", o=0.35, j=0.6)
    vent = curve([(156, 66), (168, 66), (169, 110), (173, 150), (198, 176), (180, 194), (138, 194), (124, 178),
                  (151, 150), (155, 110)], closed=True)
    a.wash(vent, "orange", dx=-1.5, dy=1.2)
    a.ink(curve([(156, 68), (155, 110), (151, 150), (124, 176), (138, 194), (180, 194), (198, 176), (173, 150),
                 (169, 110), (168, 68)]), w="fine")
    a.ink(cone, w="bold")
    a.hl(curve([(126, 112), (136, 94), (146, 78)]), w="fine")
    # ---- the block outline
    a.ink(poly([(X0, TOP + 2), (X0, BOT), (X1, BOT), (X1, 138)]), w="main")
    a.ink(curve([(X0, TOP + 2), (60, TOP + 1), (92, TOP)]), w="main")
    a.ink(curve([(214, TOP), (226, 137), (236, 138)]), w="main")
    # ---- a puff of steam drifting up from the crater
    with a.group("art-float"):
        puff = curve([(142, 46), (138, 36), (146, 28), (154, 30), (160, 20), (172, 20), (178, 28), (188, 30), (190, 40),
                      (182, 47), (162, 48)], closed=True)
        a.paper(puff)
        a.ink(puff, w="fine")
        a.ink(curve([(150, 38), (156, 34)]), w="hair", passes=1)
        a.dot(196, 18, 1.8, "orange")
        a.dot(134, 22, 1.4, "orange")
    # ---- a little tree on the hillside, for scale
    a.ink(line(56, TOP + 1, 56, 120), w="fine")
    tr = curve([(48, 122), (50, 110), (56, 100), (62, 110), (64, 122)], closed=True)
    a.wash(tr, "teal", dx=-1.5, dy=1.2)
    a.ink(tr, w="fine")
