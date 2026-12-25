"""Start-screen pictures for the warm-up games: one scene per game, shown on its start screen, its stage cards and its cards on the
site. Same rules as the other page pictures (docs/art-direction.md): no text, digits, faces, logos or emoji."""


def ball(a, x, y, r, tone):
    a.dot(x - .8, y + .8, r, "w:" + tone); a.ink(circle(x, y, r), w="fine", passes=1)


def bunting(a, y=26, n=5, x0=26, x1=294):
    f = lambda t: y + 22 * (1 - (2 * t - 1) ** 2)
    a.ink(curve([(x0 + (x1 - x0) * t / 8, f(t / 8)) for t in range(9)]), w="fine")
    for i in range(n):
        t = (i + .5) / n; x = x0 + (x1 - x0) * t
        fill(a, poly([(x - 10, f(t) + 1), (x + 10, f(t) + 1), (x, f(t) + 21)], closed=True), ("pink", "yellow", "teal", "purple")[i % 4], "fine", **SMALL)


def hat(a, x, y, s=1, tone="pink"):
    fill(a, poly([(x - 7 * s, y), (x + 7 * s, y), (x, y - 17 * s)], closed=True), tone, "fine", **SMALL); a.dot(x, y - 18 * s, 2.4 * s, "yellow")


def party(a):                                # solid, liquid and gas at the same party
    bunting(a, 12)
    boxes = ((22, "blue"), (118, "teal"), (214, "purple"))
    for x, t in boxes:
        a.wash(rect(x, 88, 84, 112, 10), t, dx=0, dy=0, o=.35); a.ink(rect(x, 88, 84, 112, 10), w="bold")
    P = [(38 + 18 * i, 188 - 18 * j) for j in range(3) for i in range(4)]
    L = [(130, 188), (149, 189), (167, 186), (186, 188), (138, 170), (157, 171), (176, 169), (129, 154), (148, 153), (168, 152)]
    G = [(232, 110), (278, 124), (246, 152), (284, 176), (230, 186)]
    with a.move("beat", at=(64, 200), s=1.03, n=4, du=.8):
        for x, y in P:
            ball(a, x, y, 8.4, "blue")
        hat(a, 56, 144, 1, "pink")
    with a.move("swing", at=(160, 200), r=3, n=5, du=.8):
        for x, y in L:
            ball(a, x, y, 8.4, "teal")
        hat(a, 168, 144, 1, "yellow")
    for i, (x, y) in enumerate(G):
        with a.move("from", x=(-26, 30, -20, 24, 30)[i], y=(40, -20, -30, -40, -46)[i], du=2.4):
            ball(a, x, y, 8.4, "purple")
            if i == 1:
                hat(a, x, y - 7.5, .95, "orange")


def circuit(a):                              # a battery, a switch that closes and a bulb that lights
    a.wash(rect(34, 60, 252, 138, 16), "green", dx=0, dy=0, o=.35)
    a.ink(poly([(126, 186), (52, 186), (52, 82), (120, 82)])); a.ink(poly([(196, 82), (268, 82), (268, 186), (194, 186)]))
    fill(a, rect(126, 168, 56, 36, 5), "red", "bold"); fill(a, rect(162, 168, 20, 36, 5), "yellow"); fill(a, rect(182, 178, 9, 16, 2), "slate", "fine")
    a.dot(120, 82, 6); a.dot(196, 82, 6)
    with a.move("from", at=(120, 82), r=-34, du=.9, dl=1.0):
        a.accent(line(120, 82, 196, 82), "red", w="bold")
    with a.move("beat", at=(268, 84), s=1.1, n=4, dl=1.8, du=.7):
        a.paper(circle(268, 128, 28)); bulb(a, 268, 126, 25)
    for x in (76, 96):
        a.accent(poly([(x, 178), (x + 8, 186), (x, 194)]), "blue", w="main")
    a.accent(poly([(218, 178), (226, 186), (218, 194)]), "blue", w="main")


def dash(a):                                 # wood and a ball float, a rock and a coin sink
    a.wash(rect(38, 84, 244, 122, 8), "blue", dx=0, dy=0, o=.8)
    a.ink(path("M34 44 L34 200 Q34 210 44 210 L276 210 Q286 210 286 200 L286 44"), w="bold"); a.accent(wave(38, 282, 84, 3.5, 44), "blue", w="main")
    with a.move("from", y=-34, du=1.1):
        solid(a, poly(rot([(70, 66), (130, 66), (130, 100), (70, 100)], -5, 100, 83), closed=True), "brown", "bold")
        for dy in (75, 84, 92):
            q = rot([(76, dy), (124, dy)], -5, 100, 83); a.ink(line(*q[0], *q[1]), w="hair", passes=1)
    with a.move("from", y=60, du=1.3, dl=1.3):
        solid(a, circle(222, 62, 27), "yellow", "bold")
        a.wash(poly([(222, 35), (238, 42), (246, 62), (222, 62)], closed=True), "red", dx=0, dy=0, j=.3); a.wash(poly([(222, 89), (206, 82), (198, 62), (222, 62)], closed=True), "red", dx=0, dy=0, j=.3)
        a.ink(curve([(222, 35), (232, 48), (232, 76), (222, 89)]), w="fine"); a.ink(line(195, 62, 249, 62), w="fine")
    with a.move("from", y=-110, du=1.5, dl=1.1):
        solid(a, curve([(84, 206), (78, 186), (96, 170), (122, 172), (138, 188), (132, 206)], closed=True), "slate", "bold")
    with a.move("from", y=-108, du=1.2, dl=1.6):
        coin(a, 196, 202, 18)
    for x, y, r_ in ((110, 156, 4), (118, 140, 3), (110, 126, 2.4), (198, 180, 3.4), (204, 162, 2.6)):
        a.ink(circle(x, y, r_), w="hair", passes=1)


def shield(a):                               # a shield cut into equal parts, five of the eight in colour
    for d in (-1, 1):
        with a.move("from", at=(160, 126), r=-26 * d, du=.8):
            b = [(160 - 104 * d, 38), (160 - 92 * d, 30), (160 + 88 * d, 196), (160 + 78 * d, 206)]
            fill(a, poly(b, closed=True), "yellow" if d > 0 else "teal", "bold"); t = [(160 - 104 * d, 38), (160 - 92 * d, 30), (160 - 112 * d, 20)]
            fill(a, poly(t, closed=True), "brown", "main"); fill(a, poly([(160 + 88 * d, 196), (160 + 78 * d, 206), (160 + 90 * d, 217), (160 + 100 * d, 207)], closed=True), "pink", "main")
    with a.move("beat", at=(160, 122), s=1.05, n=3, du=.7, dl=1.5):
        a.paper(circle(160, 122, 74))
        for i in range(8):
            w_ = poly([(160, 122)] + pts(arc(160, 122, 70, -90 + 45 * i, -45 + 45 * i), 4), closed=True)
            if i < 5:
                a.wash(w_, "orange", dx=0, dy=0, j=.3)
        a.ink(circle(160, 122, 76), w="bold"); a.ink(circle(160, 122, 70), w="fine")
        for i in range(4):
            p, q = pol(160, 122, 70, 45 * i), pol(160, 122, 70, 180 + 45 * i); a.ink(line(*p, *q), w="main")
        solid(a, circle(160, 122, 11), "yellow", "main", **SMALL)
    spark(a, (44, 112, 8), (280, 104, 8), (160, 26, 7))


def die(a, x, y, s, tone, top, left, right):
    """A die: pips given as positions 0 to 1 on each face, drawn as slanted dots."""
    cube(a, x, y, s, tone, tone, tone, "bold", (1, .6, .4)); c, h = s * .866, s * .5
    for (u, v) in top:
        a.dot(x + (u - v) * c, y - s - (u + v) * h, s * .085)
    for (u, v) in left:
        a.dot(x - u * c, y - u * h - v * s, s * .085)
    for (u, v) in right:
        a.dot(x + u * c, y - u * h - v * s, s * .085)


A5 = [(.25, .25), (.75, .25), (.5, .5), (.25, .75), (.75, .75)]


def chance(a):                               # two dice, a coin in the air and a spinner
    with a.move("spin", at=(236, 82), r=-540, du=2.6):
        a.paper(circle(236, 82, 50))
        for i, t in enumerate(("red", "blue", "red", "green", "blue")):
            a.wash(poly([(236, 82)] + pts(arc(236, 82, 49, 72 * i - 90, 72 * i - 18), 4), closed=True), t, dx=0, dy=0, j=.3)
            a.ink(line(236, 82, *pol(236, 82, 50, 72 * i - 90)), w="fine")
        a.ink(circle(236, 82, 50), w="bold")
    with a.group("art-top"):
        solid(a, poly([(236, 46), (243, 84), (229, 84)], closed=True), "slate", "main", **SMALL); solid(a, circle(236, 84, 8), "slate", "main", **SMALL)
    with a.move("from", x=-110, y=-60, r=-200, at=(82, 170), du=1.2):
        die(a, 82, 206, 44, "pink", A5, [(.5, .5)], [(.3, .3), (.5, .5), (.7, .7)])
    with a.move("from", x=-90, y=-90, r=-280, at=(166, 178), du=1.4, dl=1.2):
        die(a, 170, 208, 36, "yellow", [(.3, .3), (.7, .7)], [(.3, .25), (.3, .75), (.7, .25), (.7, .75)], A5)
    with a.move("beat", at=(92, 66), s=.7, n=3, du=.7):
        solid(a, circle(92, 62, 24), "amber", "bold"); a.ink(circle(92, 62, 17), w="fine"); star(a, 92, 62, 10, "yellow")
    for d in (-1, 1):
        a.ink(arc(92, 62, 36, 90 + 50 * d - 20, 90 + 50 * d + 20), w="fine")


def flips(a):                                # one flag, its reflection and its turn on a grid
    a.ink(rect(60, 22, 200, 200, 4)); grid(a, 60, 22, 200, 200, 8, 8)
    a.ink(line(160, 18, 160, 226), w="bold"); a.ink(line(56, 122, 264, 122), w="bold")
    F = [(185, 97), (185, 35), (247, 47), (199, 66), (199, 97)]
    solid(a, poly(F, closed=True), "blue", "bold")
    with a.move("from", at=(160, 72), sx=-1, du=1.1):
        solid(a, poly([(320 - x, y) for x, y in F], closed=True), "pink", "bold")
    with a.move("from", at=(160, 122), r=-90, du=1.4, dl=1.7):
        solid(a, poly(rot(F, 90, 160, 122), closed=True), "green", "bold")


def machine(a):                              # one, two and three go in: three, five and seven come out
    ground(a, 26, 296, 212)
    solid(a, rect(112, 76, 96, 122, 12), "purple", "bold"); solid(a, poly([(124, 44), (196, 44), (180, 76), (140, 76)], closed=True), "teal", "bold")
    for x, y, r_, t, d in ((146, 124, 18, "yellow", 1), (178, 148, 14, "orange", -1)):
        with a.move("spin", at=(x, y), r=-300 * d, du=3):
            for i in range(6):
                p, q = pol(x, y, r_, 60 * i), pol(x, y, r_ + 6, 60 * i); a.ink(line(*p, *q), w="bold")
            solid(a, circle(x, y, r_), t, "main", **SMALL); a.dot(x, y, 3)
    a.ink(rect(126, 200, 16, 12), w="fine"); a.ink(rect(178, 200, 16, 12), w="fine"); solid(a, rect(208, 168, 90, 14, 5), "slate", "main")
    for i, y in ((1, 62), (2, 106), (3, 150)):
        with a.move("from", x=-34, du=.9, dl=.9 + .2 * i):
            for k in range(i):
                ball(a, 30 + 21 * k, y, 8.5, "pink")
    a.accent(curve([(92, 40), (120, 23), (152, 36)]), "pink", w="main"); a.accent(poly([(142, 36), (153, 37), (152, 26)]), "pink", w="main")
    for i in range(1, 4):
        n = 2 * i + 1; y = (62, 106, 150)[i - 1]
        with a.move("from", x=-60, o=0, du=.9, dl=1.4 + .4 * i):
            for k in range(n):
                ball(a, 226 + 19 * (k % (3 if n < 6 else 4)), y + 18 * (k // (3 if n < 6 else 4)) - (18 if n > 4 else 0) + 6, 7.5, "yellow")


def changes(a):                              # ice melts and is still water; a log burns and is gone
    a.wash(rect(18, 20, 136, 196, 18), "blue", dx=0, dy=0, o=.45); a.wash(rect(166, 20, 136, 196, 18), "orange", dx=0, dy=0, o=.4)
    a.ink(line(160, 24, 160, 212), w="fine")
    P = curve([(34, 184), (58, 176), (96, 174), (132, 180), (142, 190), (110, 200), (62, 200), (36, 194)], closed=True); solid(a, P, "blue", "main")
    with a.move("from", at=(84, 186), s=1.18, y=-3, du=2.4):
        cube(a, 84, 186, 46, "teal", "blue", "teal", "bold", (.7, .8, .5)); a.hl(line(62, 134, 72, 140), w="fine")
    for x, y in ((54, 158), (118, 160)):
        with a.move("from", y=-22, o=0, du=1.2, dl=1.8):
            d = path("M%g %g Q%g %g %g %g Q%g %g %g %g Z" % (x, y - 8, x + 7, y + 3, x, y + 5, x - 7, y + 3, x, y - 8)); fill(a, d, "blue", "fine", **SMALL)
    for y0, y1 in ((196, 184), (184, 196)):
        q = poly([(188, y0 - 6), (282, y1 - 6), (282, y1 + 6), (188, y0 + 6)], closed=True); solid(a, q, "brown", "main"); solid(a, ellipse(282, y1, 4, 6), "amber", "fine", **SMALL)
    with a.move("beat", at=(234, 184), s=1.09, n=6, du=.7):
        solid(a, path("M234 74 Q276 126 264 158 Q256 182 234 182 Q210 182 204 158 Q200 136 218 116 Q220 132 228 130 Q224 100 234 74 Z"), "orange", "bold")
        solid(a, path("M236 128 Q252 150 246 164 Q242 176 234 176 Q222 174 222 160 Q222 146 236 128 Z"), "yellow", "main", **SMALL)
    for x, y in ((204, 66), (252, 52), (228, 40)):
        a.ink(curve([(x, y + 14), (x - 5, y + 6), (x + 4, y - 2), (x, y - 10)]), w="fine")


def inside(a):                               # the Earth cut open, layers to scale: the crust is as thin as the line
    cx, cy, R = 160, 122, 98
    solid(a, circle(cx, cy, R), "blue", "bold")
    for L in ([(84, 74), (110, 46), (140, 44), (138, 66), (118, 76), (112, 98), (92, 100)], [(78, 130), (104, 124), (122, 142), (112, 176), (98, 184), (90, 158)], [(186, 32), (212, 40), (206, 50), (188, 46)]):
        fill(a, curve(L, closed=True), "green", "fine", **SMALL)
    with a.move("beat", at=(cx, cy), s=1.03, n=4, du=1):
        for r_, t in ((R - 2, "red"), (R * .545, "orange"), (R * .19, "yellow")):
            w_ = poly([(cx, cy)] + pts(arc(cx, cy, r_, -62, 62), 3), closed=True); a.paper(w_); a.wash(w_, t, dx=0, dy=0, j=.3); a.ink(w_, w="bold" if t == "red" else "main")
        a.accent(arc(cx, cy, R - 1, -62, 62), "brown", w="bold")
    for y, d in ((82, -1), (162, 1)):
        with a.move("swing", at=(236, y), r=10 * d, n=4, du=1):
            a.ink(arc(226, y, 13, 150, 420), w="fine"); p = pol(226, y, 13, 60); a.ink(poly([(p[0] + 8, p[1] - 2), p, (p[0] + 1, p[1] - 9)]), w="fine")
    with a.move("from", y=20, o=0, du=.8, dl=1.7):
        for x, y in ((296, 58), (286, 40), (304, 34)):
            fill(a, circle(x, y, 8), "slate", "fine", **SMALL)
    solid(a, poly([(258, 90), (284, 62), (298, 62), (316, 96)], closed=True), "brown", "main"); a.accent(poly([(284, 62), (290, 74), (298, 62)]), "red", w="main")


def pushes(a):                               # a crate on a skateboard: a big push against a small one
    ground(a, 20, 302, 206)
    with a.move("from", x=-52, du=1.8):
        solid(a, path("M96 172 Q84 172 78 162 L74 164 Q82 184 98 184 L224 184 Q240 184 248 164 L244 162 Q238 172 226 172 Z"), "teal", "bold")
        solid(a, rect(114, 96, 94, 76, 4), "amber", "bold"); a.ink(line(114, 122, 208, 122), w="fine"); a.ink(line(114, 146, 208, 146), w="fine"); a.ink(line(134, 98, 134, 170), w="fine"); a.ink(line(188, 98, 188, 170), w="fine")
        solid(a, path("M20 122 L74 122 L74 106 L106 134 L74 162 L74 146 L20 146 Z"), "pink", "bold")
        solid(a, path("M276 126 L242 126 L242 116 L218 134 L242 152 L242 142 L276 142 Z"), "blue", "main")
        for x in (108, 214):
            with a.move("spin", at=(x, 194), r=-540, du=1.8):
                solid(a, circle(x, 194, 11), "red", "main", **SMALL); a.ink(line(x - 7, 194, x + 7, 194), w="fine"); a.ink(line(x, 187, x, 201), w="fine")
    with a.move("beat", at=(161, 96), s=1.05, n=4, du=.8):
        solid(a, poly([(148, 92), (148, 56), (138, 56), (161, 32), (184, 56), (174, 56), (174, 92)], closed=True), "green", "main")
    for y, w_ in ((70, 26), (88, 40), (178, 30)):
        a.ink(line(28, y, 28 + w_, y), w="fine")


def cell(a):                                 # an animal cell under a lens, every part in its own colour
    E = curve([(160, 28), (232, 38), (284, 86), (282, 148), (238, 200), (160, 212), (80, 200), (36, 152), (38, 90), (88, 40)], closed=True)
    a.paper(E); a.wash(E, "teal", dx=0, dy=0, o=.45); a.ink(E, w="bold"); a.accent(curve([(160, 35), (229, 45), (276, 90), (274, 146), (234, 193), (160, 204), (84, 193), (44, 149), (46, 93), (92, 47)], closed=True), "teal", w="main")
    for k in (0, 1, 2):
        a.accent(curve([(66, 92 + 15 * k), (80, 84 + 15 * k), (94, 96 + 15 * k), (108, 88 + 15 * k)]), "blue", w="bold")
        for x in (70, 84, 98):
            a.dot(x, 84 + 15 * k + (4 if x == 84 else 0), 2, "purple")
    with a.move("beat", at=(158, 124), s=1.06, n=4, du=.9):
        solid(a, ellipse(158, 122, 43, 39), "purple", "bold"); solid(a, circle(168, 114, 14), "pink", "main", **SMALL)
    for x, y, g, k in ((224, 82, 32, 0), (118, 182, -10, 1), (240, 146, -40, 2)):
        with a.move("swing", at=(x, y), r=9 if k % 2 else -9, n=5, du=.8):
            solid(a, poly(pts(ellipse(x, y, 25, 13, g), 2), closed=True), "red", "main")
            q = rot([(x - 17, y), (x - 11, y - 6), (x - 5, y + 6), (x + 1, y - 6), (x + 7, y + 6), (x + 14, y - 3)], g, x, y); a.ink(curve(q), w="fine")
    for k in range(4):
        a.accent(arc(180, 186 - 7 * k, 25 - 3 * k, 205, 335, ry=9), "amber", w="bold")
    for x, y, r_, t in ((210, 172, 6, "yellow"), (76, 152, 11, "orange"), (128, 62, 10, "orange"), (170, 60, 9, "blue"), (262, 114, 7, "blue")):
        solid(a, circle(x, y, r_), t, "fine", **SMALL)


def web(a):                                  # sun, tree, caterpillar and pond: a small world that feeds itself
    sun(a, 54, 46, 19); a.wash(path("M20 178 Q100 160 168 178 L168 214 L20 214 Z"), "green", dx=0, dy=0, o=.6)
    tree(a, 108, 184, 108); ground(a, 22, 166, 186)
    a.wash(path("M170 178 L304 178 Q300 216 238 218 Q180 216 170 178 Z"), "blue", dx=0, dy=0); a.ink(path("M168 176 Q178 218 238 219 Q298 218 306 176"), w="bold"); a.accent(wave(172, 302, 180, 2.5, 34), "blue", w="main")
    with a.move("from", x=52, du=2.6):
        fish(a, 226, 198, 1.05, "orange", -1)
    for x in (286, 296):
        a.ink(curve([(x, 196), (x + 2, 160), (x - 2, 128)]), w="main"); fill(a, ellipse(x - 2, 122, 4, 12), "brown", "fine", **SMALL)
    a.ink(curve([(142, 118), (182, 104), (222, 108)]), w="bold"); leaf(a, 210, 106, 36, -20, "green", "main"); leaf(a, 176, 104, 28, -140, "green")
    with a.move("beat", at=(190, 98), s=1.1, n=5, du=.7):
        for i, (x, y) in enumerate(((172, 96), (184, 88), (196, 84), (208, 88))):
            solid(a, circle(x, y, 9), "yellow" if i % 2 else "green", "main", **SMALL)
        a.ink(line(212, 81, 218, 72), w="fine"); a.dot(219, 71, 2)
    for x, h, r_ in ((36, 16, 13), (56, 11, 9)):
        a.ink(rect(x - 3, 202 - h, 6, h, 2), w="fine"); solid(a, path("M%g %g Q%g %g %g %g Z" % (x - r_, 202 - h, x, 202 - h - r_ * 2, x + r_, 202 - h)), "red", "main", **SMALL); a.dot(x - 3, 197 - h, 1.8, "yellow"); a.dot(x + 4, 199 - h, 1.6, "yellow")
    for x1, y1, x2, y2 in ((74, 62, 92, 82), (232, 122, 240, 160)):
        arrow(a, x1, y1, x2, y2, "amber", "bold", 9)


# Outlines from Natural Earth (public domain), turned back about 200 million years.
AFRICA = [(229.5, 119.5), (231.4, 145.1), (216.2, 156.5), (216.2, 167.9), (197.2, 187.8), (178.2, 192.5), (162.1, 151.8), (166.9, 133.8), (154.5, 109.1), (156.5, 97.7), (143.2, 91.1), (110.9, 94.9), (92.9, 75.9), (94.8, 51.2), (124.2, 19.0), (160.3, 16.1), (159.3, 24.7), (178.2, 32.2), (183.0, 26.5), (210.5, 30.3), (214.3, 15.2), (230.4, 13.2), (250.4, 43.6), (250.4, 39.8), (257.9, 44.6), (261.7, 38.0), (271.2, 48.4), (262.7, 62.6), (238.0, 74.9), (223.8, 47.5), (213.4, 33.2), (212.5, 38.0), (207.7, 33.2), (239.9, 80.7), (256.1, 75.9), (251.3, 93.9)]
S_AMERICA = [(155.5, 179.2), (164.0, 185.0), (161.2, 200.2), (166.0, 200.2), (167.8, 208.7), (173.5, 209.7), (177.3, 218.2), (182.0, 219.1), (183.0, 223.9), (176.4, 226.7), (162.1, 221.9), (155.5, 212.4), (155.5, 216.3), (143.2, 206.8), (108.1, 172.6), (91.9, 176.5), (68.2, 169.8), (63.5, 160.3), (58.7, 159.3), (56.9, 143.2), (48.3, 133.8), (52.1, 116.7), (57.8, 123.3), (55.9, 113.9), (61.6, 114.8), (72.0, 103.4), (72.0, 106.2), (88.1, 105.3), (93.9, 100.6), (98.6, 108.1), (101.4, 98.6), (109.0, 105.3), (114.7, 105.3), (133.7, 93.9), (147.0, 92.0), (152.7, 98.6), (152.7, 111.9), (162.1, 131.8), (155.5, 148.0), (163.1, 173.6)]
FOSSIL_E = [(177.3, 168.8), (193.5, 184.0), (191.5, 139.4), (145.0, 83.5)]
FOSSIL_W = [(147.0, 152.7), (149.8, 193.5), (126.1, 141.3), (147.0, 106.2)]


def drift(a):                                # South America slides back to Africa, and the fossils line up
    for x, y in ((34, 52), (34, 206), (256, 186), (262, 40), (30, 118), (262, 128)):
        a.accent(wave(x, x + 34, y, 2.5, 17), "blue", w="fine")
    solid(a, poly(AFRICA, closed=True), "amber", "bold")
    with a.move("from", x=-58, r=-16, at=(118, 140), du=2.2, dl=1.2):
        solid(a, poly(S_AMERICA, closed=True), "green", "bold")
        for x, y in FOSSIL_W:
            a.dot(x, y, 3.6, "red")
    for x, y in FOSSIL_E:
        a.dot(x, y, 3.6, "red")


def tiles(a):                                # a bracket opened out as an area, tiles flying into place
    fill(a, rect(60, 74, 126, 92, 8), "teal", "bold"); fill(a, rect(192, 74, 72, 92, 8), "purple", "bold")
    a.accent(poly([(60, 62), (60, 54), (184, 54), (184, 62)]), "teal", w="main"); a.accent(poly([(194, 62), (194, 54), (264, 54), (264, 62)]), "purple", w="main"); a.accent(poly([(50, 76), (42, 76), (42, 164), (50, 164)]), "pink", w="main")
    for i in range(3):
        for j in range(4):
            with a.move("from", x=(60, 90, 40)[i], y=-70 + 20 * j, r=120, at=(210 + 18 * i, 89 + 21 * j), o=0, du=.7, dl=1 + .09 * (3 * j + i)):
                q = rect(202 + 18 * i, 81 + 21 * j, 15, 16); a.wash(q, "yellow", dx=-1, dy=1, j=.3); a.ink(q, w="fine", passes=1)
    with a.move("beat", at=(122, 120), s=1.08, n=3, du=.8):
        p = [(134, 80), (104, 124), (122, 124), (112, 160), (144, 112), (125, 112)]; solid(a, poly(p, closed=True), "yellow", "bold")
    for x, y, s in ((36, 40, 9), (288, 46, 10), (290, 188, 8)):
        star(a, x, y, s, "yellow")
    spark(a, (160, 32, 7), (160, 194, 7)); ground(a, 60, 264, 180)


PAGES = {
    "particle-party-game": party, "circuit-challenge-game": circuit, "density-dash-game": dash, "fraction-fighter-game": shield, "probability-lab-game": chance,
    "transform-game": flips, "pattern-lab-game": machine, "change-classifier-game": changes, "earth-science-review-g6": inside, "forces-motion-review-g7": pushes,
    "cell-explorer-game": cell, "ecosystem-architect-game": web, "tectonic-puzzle-game": drift, "factor-frenzy-game": tiles,
}


# ── Living things for Ecosystem Architect: 100 x 100 each, one file (static/icons/v/organisms.svg#name) ──────────────────────────
def eye(a, x, y):
    a.dot(x, y, 2.6)


def o_grass(a):
    for x, l, h in ((26, -9, 48), (36, -4, 66), (47, 2, 78), (58, 6, 70), (68, 10, 56), (77, 14, 40)):
        fill(a, curve([(x - 4, 90), (x + l * .5, 90 - h * .6), (x + l * 1.6, 90 - h), (x + l * .8 + 3, 90 - h * .5), (x + 5, 90)], closed=True), "green", "main", **SMALL)
    a.ink(line(12, 91, 90, 91))


def o_oak(a):
    fill(a, poly([(43, 92), (45, 56), (56, 56), (59, 92)], closed=True), "brown", "main", **SMALL)
    solid(a, curve([(20, 52), (12, 38), (22, 22), (40, 10), (62, 12), (80, 24), (88, 42), (76, 56), (56, 60), (36, 60)], closed=True), "green", "bold", **SMALL)
    a.ink(curve([(34, 34), (40, 28), (46, 34)]), w="fine"); a.ink(curve([(58, 42), (64, 36), (70, 42)]), w="fine")


def o_algae(a):
    for x, h, d in ((24, 60, 1), (40, 78, -1), (58, 70, 1), (74, 54, -1)):
        a.accent(curve([(x, 90), (x + 6 * d, 90 - h * .3), (x - 6 * d, 90 - h * .65), (x + 4 * d, 90 - h)]), "green", w="bold")
        for t in (.35, .65, .95):
            fill(a, circle(x + (5 if t == .65 else -5) * d, 90 - h * t, 5.5), "green", "fine", **SMALL)
    a.ink(line(10, 91, 90, 91))


def o_phyto(a):
    solid(a, circle(34, 34, 17), "green", "main", **SMALL); a.ink(line(17, 34, 51, 34), w="fine"); a.ink(line(34, 17, 34, 51), w="fine")
    solid(a, poly(rot([(52, 60), (66, 50), (90, 60), (66, 70)], 24, 70, 60), closed=True), "teal", "main", **SMALL); q = rot([(54, 60), (88, 60)], 24, 70, 60); a.ink(line(*q[0], *q[1]), w="fine")
    for i in range(3):
        solid(a, circle(24 + 14 * i, 78 + 3 * (i % 2), 7), "green", "fine", **SMALL)
    solid(a, poly(ngon(74, 26, 11, 6), closed=True), "yellow", "fine", **SMALL)


def o_rabbit(a):
    for x, g in ((62, -6), (72, 12)):
        solid(a, poly(pts(ellipse(x, 22, 5.5, 17, g), 2), closed=True), "pink", "main", **SMALL)
    solid(a, ellipse(42, 68, 27, 20), "brown", "bold", **SMALL); solid(a, circle(68, 48, 15), "brown", "bold", **SMALL); solid(a, circle(16, 64, 7), "slate", "main", **SMALL)
    a.ink(curve([(32, 88), (44, 80), (56, 88)]), w="main"); a.ink(line(60, 86, 72, 88)); eye(a, 73, 45); a.dot(82, 51, 2, "pink"); a.ink(line(24, 89, 74, 89), w="fine")


def o_caterpillar(a):
    for i, (x, y) in enumerate(((20, 66), (34, 56), (48, 52), (62, 56))):
        solid(a, circle(x, y, 12), "green" if i % 2 else "yellow", "main", **SMALL); a.ink(line(x, y + 12, x, y + 18), w="fine")
    solid(a, circle(77, 48, 13), "orange", "bold", **SMALL); eye(a, 81, 45); a.ink(line(73, 36, 69, 25), w="main"); a.ink(line(80, 35, 83, 24), w="main"); a.dot(69, 24, 2.4); a.dot(83, 23, 2.4); a.accent(line(8, 82, 92, 80), "green", w="bold")


def o_zoo(a):
    solid(a, curve([(50, 16), (68, 30), (66, 54), (54, 74), (46, 74), (34, 54), (32, 30)], closed=True), "blue", "bold", **SMALL)
    a.ink(line(37, 56, 63, 56), w="fine"); a.ink(line(40, 64, 60, 64), w="fine"); eye(a, 50, 28)
    for d in (-1, 1):
        a.ink(curve([(50 + 14 * d, 26), (50 + 34 * d, 22), (50 + 44 * d, 44)])); a.ink(curve([(50 + 16 * d, 44), (50 + 27 * d, 50), (50 + 26 * d, 60)]), w="fine"); a.ink(line(50 + 3 * d, 74, 50 + 10 * d, 92))


def o_hopper(a):
    a.ink(poly([(38, 56), (22, 22), (12, 82)]), w="bold")
    solid(a, curve([(20, 56), (44, 46), (72, 44), (86, 50), (84, 60), (62, 66), (36, 66)], closed=True), "green", "bold", **SMALL); a.ink(curve([(30, 56), (50, 50), (68, 54)]), w="fine")
    eye(a, 80, 50); a.ink(curve([(82, 44), (86, 30), (94, 22)]), w="fine"); a.ink(line(54, 66, 48, 82)); a.ink(line(68, 64, 74, 82)); a.ink(line(8, 83, 90, 83), w="fine")


def o_mouse(a):
    a.accent(curve([(20, 74), (6, 66), (10, 46), (24, 42)]), "pink", w="bold"); solid(a, curve([(18, 80), (22, 56), (46, 46), (72, 54), (92, 72), (74, 82)], closed=True), "slate", "bold", **SMALL)
    solid(a, circle(62, 46, 11), "pink", "main", **SMALL); eye(a, 78, 64); a.dot(92, 72, 3, "pink"); a.ink(line(84, 74, 74, 70), w="hair"); a.ink(line(84, 76, 73, 77), w="hair"); a.ink(line(14, 83, 90, 83), w="fine")


def o_fox(a):
    solid(a, curve([(38, 74), (14, 78), (6, 60), (14, 44), (26, 54), (40, 62)], closed=True), "orange", "bold", **SMALL); a.ink(curve([(6, 60), (14, 60), (18, 48)]), w="fine")
    solid(a, curve([(30, 82), (32, 58), (56, 52), (72, 62), (70, 82)], closed=True), "orange", "bold", **SMALL)
    for t in ([(56, 34), (56, 14), (68, 26)], [(76, 26), (88, 14), (88, 36)]):
        fill(a, poly(t, closed=True), "red", "main", **SMALL)
    solid(a, poly([(54, 32), (72, 26), (90, 34), (84, 50), (72, 62), (60, 50)], closed=True), "orange", "bold", **SMALL); eye(a, 65, 42); eye(a, 80, 42); a.dot(72, 60, 3.4); a.ink(line(26, 84, 76, 84), w="fine")


def o_frog(a):
    solid(a, curve([(16, 82), (20, 60), (46, 50), (78, 52), (88, 64), (80, 80), (50, 84)], closed=True), "green", "bold", **SMALL); solid(a, curve([(16, 84), (14, 66), (32, 62), (42, 74), (34, 86)], closed=True), "green", "main", **SMALL)
    solid(a, circle(68, 46, 10), "green", "main", **SMALL); solid(a, circle(69, 45, 5), "yellow", "fine", **SMALL); eye(a, 70, 45); a.ink(curve([(72, 66), (82, 68), (88, 63)]), w="fine"); a.ink(line(60, 82, 68, 90)); a.ink(line(10, 90, 88, 90), w="fine")


def o_fish(a):
    fish(a, 50, 52, 1.75, "teal", 1)


def o_snake(a):
    P = [(8, 80), (24, 66), (40, 80), (56, 66), (70, 74), (76, 56), (66, 40), (72, 24)]
    a.ink(curve(P), w="bold"); a.ink(curve([(x + (9 if i > 4 else 2), y - (9 if i < 5 else 0)) for i, (x, y) in enumerate(P)]), w="bold"); a.wash(curve(P + [(x + (9 if i > 4 else 2), y - (9 if i < 5 else 0)) for i, (x, y) in enumerate(P)][::-1], closed=True), "green", **SMALL)
    solid(a, ellipse(80, 20, 14, 10), "green", "bold", **SMALL); eye(a, 84, 17); a.accent(poly([(94, 22), (99, 20)]), "red", w="main")


def bird(a, body, wing):
    solid(a, curve([(4, 30), (24, 26), (44, 46), (50, 52), (56, 46), (76, 26), (96, 30), (82, 48), (62, 62), (50, 64), (38, 62), (18, 48)], closed=True), wing, "bold", **SMALL)
    solid(a, curve([(42, 46), (50, 38), (58, 46), (58, 70), (64, 86), (50, 80), (36, 86), (42, 70)], closed=True), body, "bold", **SMALL); solid(a, circle(50, 38, 9), body if body != "brown" else "slate", "main", **SMALL)
    eye(a, 46, 37); eye(a, 54, 37); a.accent(poly([(47, 43), (50, 49), (53, 43)]), "amber", w="main")
    for x in (18, 28, 72, 82):
        a.ink(line(x, 44, x + (3 if x < 50 else -3), 52), w="fine")


def o_eagle(a):
    bird(a, "brown", "brown")


def o_hawk(a):
    bird(a, "orange", "amber")


def o_shark(a):
    solid(a, poly([(46, 38), (56, 14), (66, 40)], closed=True), "slate", "main", **SMALL); solid(a, poly([(18, 52), (4, 30), (8, 54), (2, 74), (20, 58)], closed=True), "slate", "main", **SMALL)
    solid(a, curve([(14, 54), (40, 36), (70, 36), (96, 52), (76, 66), (44, 68)], closed=True), "slate", "bold", **SMALL); solid(a, poly([(50, 64), (42, 84), (62, 66)], closed=True), "slate", "main", **SMALL)
    eye(a, 80, 47); a.ink(curve([(76, 58), (84, 58), (91, 54)]), w="fine")
    for x in (62, 67, 72):
        a.ink(line(x, 46, x - 1, 57), w="fine")


def o_mushroom(a):
    fill(a, curve([(42, 90), (44, 52), (58, 52), (62, 90)], closed=True), "slate", "bold", **SMALL); solid(a, path("M14 54 Q20 14 52 14 Q84 14 90 54 Q52 64 14 54 Z"), "red", "bold", **SMALL)
    for x, y, r in ((36, 34, 5.5), (60, 28, 6.5), (74, 44, 4.5), (48, 46, 4)):
        solid(a, circle(x, y, r), "yellow", "fine", **SMALL)
    a.ink(line(22, 91, 84, 91), w="fine")


def o_bacteria(a):
    for x, y, g, t in ((36, 34, 24, "purple"), (66, 62, -30, "pink"), (26, 74, 8, "teal")):
        p = rot([(x - 18, y - 9), (x + 18, y - 9), (x + 22, y), (x + 18, y + 9), (x - 18, y + 9), (x - 22, y)], g, x, y); solid(a, curve(p, closed=True), t, "main", **SMALL)
        for k in (-8, 2, 11):
            q = rot([(x + k, y)], g, x, y)[0]; a.dot(q[0], q[1], 1.8)
        q = rot([(x + 22, y), (x + 30, y - 5), (x + 36, y + 3)], g, x, y); a.ink(curve(q), w="fine")


def o_worm(a):
    P = [(8, 66), (24, 50), (42, 62), (60, 74), (78, 60), (88, 42)]
    U = [(x + 3, y - 12) for x, y in P]; a.wash(curve(P + U[::-1], closed=True), "pink", **SMALL); a.ink(curve(P), w="bold"); a.ink(curve(U), w="bold"); a.ink(curve([P[0], (3, 58), U[0]]), w="bold"); a.ink(curve([P[-1], (97, 34), U[-1]]), w="bold")
    for x, y in ((24, 50), (33, 56), (51, 68), (69, 68)):
        a.ink(line(x, y, x + 3, y - 11), w="fine")
    a.accent(line(4, 84, 96, 84), "brown", w="bold"); a.dot(20, 90, 2, "brown"); a.dot(70, 91, 2, "brown")


SPRITE = ("organisms", {
    "grass": o_grass, "oak-tree": o_oak, "algae": o_algae, "phytoplankton": o_phyto, "rabbit": o_rabbit, "caterpillar": o_caterpillar, "zooplankton": o_zoo,
    "grasshopper": o_hopper, "mouse": o_mouse, "fox": o_fox, "frog": o_frog, "small-fish": o_fish, "snake": o_snake, "eagle": o_eagle, "shark": o_shark, "hawk": o_hawk,
    "mushroom": o_mushroom, "bacteria": o_bacteria, "earthworm": o_worm})
