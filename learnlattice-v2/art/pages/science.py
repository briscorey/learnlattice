"""One picture for each science page that opens on the resource hero. Drawn from the task: its set-up, its data, its story."""


def moth(a, x, y, s, tone, ang=0):
    for d in (-1, 1):
        W = rot([(x + d * 3 * s, y - 8 * s), (x + d * 22 * s, y - 24 * s), (x + d * 40 * s, y - 16 * s), (x + d * 34 * s, y + 4 * s), (x + d * 4 * s, y + 6 * s)], ang, x, y)
        V = rot([(x + d * 3 * s, y + 4 * s), (x + d * 24 * s, y + 8 * s), (x + d * 20 * s, y + 24 * s), (x + d * 3 * s, y + 18 * s)], ang, x, y)
        for q in (W, V):
            solid(a, curve(q, closed=True), tone, "fine", dx=-1.5, dy=1.2)
        for dx, dy in ((16, -14), (27, -9), (14, 12)):
            a.dot(*rot([(x + d * dx * s, y + dy * s)], ang, x, y)[0], 1.8 * s)
        a.ink(curve(rot([(x + d * 2 * s, y - 16 * s), (x + d * 7 * s, y - 28 * s), (x + d * 13 * s, y - 33 * s)], ang, x, y)), w="fine")
    solid(a, ellipse(x, y, 4.5 * s, 18 * s, ang), tone, "main", **SMALL)


def moths(a):                                # one trunk, soot-dark on one side and pale on the other; two moths
    a.wash(poly([(62, 14), (160, 14), (160, 226), (56, 226)], closed=True), "slate", dx=0, dy=0); a.wash(poly([(160, 14), (258, 14), (264, 226), (160, 226)], closed=True), "yellow", dx=0, dy=0, o=.45)
    a.ink(curve([(62, 14), (58, 80), (64, 150), (54, 226)]), w="bold"); a.ink(curve([(258, 14), (262, 90), (256, 160), (266, 226)]), w="bold")
    for x, y, h in ((84, 26, 40), (100, 170, 44), (140, 30, 36), (178, 172, 40), (226, 26, 36), (242, 168, 44), (128, 190, 30), (204, 188, 28)):
        a.ink(curve([(x, y), (x + 4, y + h * .5), (x - 1, y + h)]), w="hair")
    with a.group("art-float"):
        moth(a, 110, 112, 1.02, "slate"); 
    moth(a, 210, 112, 1.02, "yellow")


def volcano(a):                              # cut open: magma chamber, pipe, layers of ash and lava
    a.wash(poly([(30, 206), (126, 76), (194, 76), (290, 206)], closed=True), "brown")
    for k, t in ((.26, "orange"), (.52, "amber"), (.78, "orange")):
        L = (126 - 96 * k, 76 + 130 * k); R = (194 + 96 * k, 76 + 130 * k)
        a.accent(curve([(152, 84 + 60 * k), ((L[0] + 152) / 2, (L[1] + 84 + 60 * k) / 2 + 3), L]), t, w="main"); a.accent(curve([(168, 84 + 60 * k), ((R[0] + 168) / 2, (R[1] + 84 + 60 * k) / 2 + 3), R]), t, w="main")
    a.wash(path("M150 78 L170 78 L170 168 Q208 176 204 196 Q200 214 160 214 Q120 214 116 196 Q112 176 150 168 Z"), "red", dx=0, dy=0)
    a.ink(path("M150 78 L150 168 Q112 176 116 196 Q120 214 160 214 Q200 214 204 196 Q208 176 170 168 L170 78"))
    a.ink(poly([(30, 206), (126, 76)]), w="bold"); a.ink(poly([(194, 76), (290, 206)]), w="bold"); a.ink(curve([(126, 76), (140, 82), (150, 78)])); a.ink(curve([(170, 78), (180, 82), (194, 76)]))
    with a.move("from", s=.1, o=0, at=(160, 78), dl=1, du=.8):
        for p in ([(154, 70), (146, 44), (126, 32)], [(160, 68), (160, 38), (160, 18)], [(166, 70), (174, 44), (194, 32)]):
            a.accent(curve(p), "red", w="bold")
        for x, y in ((112, 46), (206, 46), (140, 20), (182, 20)):
            a.dot(x, y, 3.4, "orange")


def transit(a):                              # a planet crosses its star and the light curve dips
    fill(a, circle(160, 76, 52), "yellow", "bold")
    for x, w in ((58, "hair"), (262, "hair")):
        a.ink(circle(x, 82, 9), w=w, passes=1)
    with a.move("to", x=-88, x2=116, dl=1.1, du=3.2, e="linear"):
        solid(a, circle(146, 82, 9), "slate"); a.dot(146, 82, 8)
    a.accent(line(74, 82, 100, 82), "purple"); arrow(a, 222, 82, 248, 82, "purple", "fine", 6)
    a.ink(poly([(36, 142), (36, 212), (288, 212)]))
    with a.move("trace", dl=1.1, du=3.2, e="linear"):
        a.accent(poly([(42, 162), (108, 162), (120, 190), (200, 190), (212, 162), (284, 162)]), "red", w="main")
    for i, x in enumerate(range(50, 284, 13)):
        y = 162 if x < 108 or x > 212 else 190 if 120 <= x <= 200 else 176
        a.dot(x, y + (-4, 3, 0, 4, -2)[i % 5], 2.2, "blue")
    for x, y in ((40, 34), (278, 30), (72, 124), (250, 128)):
        star(a, x, y, 5)


def microscope(a):
    a.ink(rect(52, 196, 100, 12, 4), w="bold"); a.wash(rect(52, 196, 100, 12, 4), "slate")
    fill(a, path("M112 196 Q150 170 142 124 Q136 92 108 80 L102 94 Q122 104 126 130 Q130 160 96 184 L96 196 Z"), "purple", "bold", dx=-2, dy=1.6)
    T = rot([(78, 36), (100, 36), (100, 112), (78, 112)], 18, 90, 90); fill(a, poly(T, closed=True), "blue", "bold", dx=-2, dy=1.6)
    T = rot([(74, 24), (104, 24), (104, 36), (74, 36)], 18, 90, 90); fill(a, poly(T, closed=True), "slate", **SMALL)
    T = rot([(82, 112), (96, 112), (94, 128), (84, 128)], 18, 90, 90); fill(a, poly(T, closed=True), "yellow", **SMALL)
    a.ink(rect(44, 150, 72, 8, 2)); a.ink(circle(136, 146, 9))
    a.accent(line(118, 60, 178, 48), "slate", w="hair"); a.accent(line(100, 148, 186, 176), "slate", w="hair")
    cx, cy, R = 230, 112, 64
    a.paper(circle(cx, cy, R))
    for (x, y, w, h) in ((186, 66, 44, 40), (232, 60, 40, 44), (176, 108, 40, 40), (218, 108, 48, 42), (268, 106, 20, 36), (200, 150, 42, 20), (244, 152, 30, 16)):
        s = rect(x, y, w, h, 7); a.wash(s, "green", dx=0, dy=0, j=.5); a.ink(s, w="fine"); 
        if w > 30 and h > 30:
            a.dot(x + w * .4, y + h * .5, 4.6, "purple")
    a.ink(circle(cx, cy, R), w="bold")


def sandwich(a):                             # from sandwich to stomach to blood to cell
    P = [(28, 112), (104, 96), (104, 122), (28, 138)]
    solid(a, poly([(26, 92), (62, 62), (110, 88)], closed=True), "amber", "bold")
    a.accent(wave(26, 110, 98, 3, 18), "green", w="main"); fill(a, rect(28, 104, 80, 9, 2), "yellow", "main", **SMALL); fill(a, rect(28, 115, 80, 13, 4), "amber", "main", **SMALL)
    arrow(a, 122, 104, 146, 104, None, "main")
    solid(a, path("M178 48 L178 78 Q156 82 158 116 Q162 152 198 150 Q226 148 228 122 L214 116 Q206 126 198 118 Q200 92 192 80 L192 48 Z"), "pink", "bold")
    a.accent(curve([(172, 104), (178, 130), (198, 138)]), "red")
    a.wash(curve([(150, 186), (200, 176), (250, 190), (300, 178), (300, 206), (250, 216), (200, 202), (150, 212)], closed=True), "red", dx=0, dy=0, o=.8)
    a.ink(curve([(150, 186), (200, 176), (250, 190), (300, 178)])); a.ink(curve([(150, 212), (200, 202), (250, 216), (300, 206)]))
    for x, y in ((172, 196), (206, 190), (240, 203), (274, 197)):
        a.ink(ellipse(x, y, 9, 6), w="fine")
    for x, y in ((190, 198), (224, 194), (258, 206)):
        a.ink(poly(ngon(x, y, 4, 6), closed=True), w="hair", passes=1)
    arrow(a, 214, 156, 220, 174, None, "fine", 6)


def floating_ice(a):                         # ice floats: its particles are held further apart
    a.wash(rect(38, 90, 116, 112, 6), "blue", dx=0, dy=0, o=.8)
    a.ink(path("M30 48 L36 194 Q37 206 48 206 L146 206 Q156 206 157 194 L162 48"), w="bold")
    a.accent(wave(36, 158, 90, 2, 40), "blue", w="main")
    for i, (x, y, g) in enumerate(((64, 92, -8), (106, 88, 10), (84, 122, 24))):
      with a.move("from", y=-46, o=0, dl=1 + i * .3, du=.7):
        q = poly(rot([(x - 17, y - 17), (x + 17, y - 17), (x + 17, y + 17), (x - 17, y + 17)], g, x, y), closed=True); a.paper(q); a.wash(q, "teal", o=.5, **SMALL); a.ink(q)
    a.ink(circle(236, 66, 46)); a.ink(circle(236, 170, 46))
    for i in range(-1, 2):
        for j in range(-1, 2):
            a.dot(236 + i * 22 + (11 if j % 2 else 0) - 5, 66 + j * 21, 5.5, "teal")
    for i in range(17):
        a.dot(*pol(236, 170, 9.6 * math.sqrt(i + .2), i * 137.5), 5.5, "blue")
    a.ink(line(126, 84, 190, 66), w="hair"); a.ink(line(144, 180, 190, 170), w="hair")


def sugar(a):                                # a cube and crushed sugar, same water, same time
    beaker(a, 92, 200, 88, 96, .7, "blue"); beaker(a, 226, 200, 88, 96, .7, "blue")
    with a.move("from", y=-70, o=0, dl=1, du=.9):
        cube(a, 92, 194, 21, "yellow", "yellow", "yellow", "fine")
    for i in range(22):
        a.dot(200 + (i * 37 % 54), 190 - (i * 23 % 44) * (.3 if i % 3 else 1), 2, "ink" if i % 2 else "amber")
    cube(a, 92, 62, 17, None, None, None, "fine")
    for i in range(12):
        a.dot(206 + (i * 11 % 40), 60 - (i * 7 % 17), 2)
    arrow(a, 92, 70, 92, 88, None, "fine", 6); arrow(a, 226, 70, 226, 88, None, "fine", 6)
    ground(a, 34, 286, 208)


def three_pots(a):                           # light and water; no light; no water
    ground(a, 24, 296, 212)
    for x, h, t, l in ((62, 74, "green", 0), (160, 58, "yellow", 12), (258, 34, "brown", 16)):
        pot(a, x, 210, 44, 34)
        with a.move("from", s=.1, at=(x, 166), dl=.9, du=.6 + h * .012):
            plant(a, x, 166, h, 2, t, l, 20)
    sun(a, 40, 40, 15)
    a.ink(poly([(122, 206), (122, 72), (198, 72), (198, 206)]), w="bold"); a.wash(rect(122, 72, 76, 30), "slate", dx=0, dy=0, o=.8)
    for x in (92, 104, 98):
        a.accent(curve([(x, 60 + (x % 5) * 6), (x - 3, 70 + (x % 5) * 6), (x, 75 + (x % 5) * 6), (x + 3, 70 + (x % 5) * 6)], closed=True), "blue")
    cross(a, 286, 74, 7); a.accent(curve([(262, 64), (254, 78), (262, 87), (270, 78)], closed=True), "blue", w="main")


def dark_plant(a):                           # tall and pale in the dark, short and green in the light
    ground(a, 24, 296, 212)
    pot(a, 92, 210); pot(a, 226, 210)
    with a.move("from", s=.1, at=(92, 166), dl=.9, du=2.2):
        plant(a, 92, 166, 122, 2, "yellow", 14, 13)
    with a.move("from", s=.1, at=(226, 166), dl=.9, du=1.2):
        plant(a, 226, 166, 62, 3, "green", 0, 28)
    a.ink(poly([(48, 206), (48, 28), (142, 28), (142, 206)]), w="bold"); a.wash(rect(48, 28, 94, 178), "slate", dx=0, dy=0, o=.45)
    fill(a, rect(154, 40, 14, 166, 2), "yellow", "fine", **SMALL)
    for i in range(1, 16):
        a.ink(line(154, 40 + i * 10.4, 154 + (8 if i % 5 == 0 else 5), 40 + i * 10.4), w="hair", passes=1)
    sun(a, 270, 44, 17)


def lab_report(a):
    card(a, 34, 30, 134, 176, "blue", 4)
    a.ink(line(48, 48, 118, 48)); rows(a, 48, 62, 104, 3, 10)
    axes(a, 58, 160, 96, 60); 
    with a.move("trace", dl=1.1, du=1.3):
        a.accent(curve([(62, 154), (84, 142), (108, 124), (134, 104)]), "red", w="main")
    for p in ((66, 152), (84, 141), (104, 128), (122, 114), (136, 104)):
        a.dot(*p, 2.8, "red")
    rows(a, 48, 178, 104, 3, 10)
    beaker(a, 236, 196, 78, 88, .62, "amber"); thermo(a, 252, 180, 130, .55, "red", 10)
    for x, y in ((212, 178), (224, 186), (236, 172), (218, 164)):
        a.dot(x, y, 2.2)
    ground(a, 190, 292, 204)


def wetland(a):                              # reeds and water, or houses: the town has to choose
    a.wash(rect(18, 176, 136, 40), "blue", dx=0, dy=0); a.wash(rect(166, 180, 138, 36), "amber", dx=0, dy=0, o=.8)
    a.accent(wave(20, 154, 178, 2.5, 30), "blue", w="main"); a.accent(wave(34, 140, 196, 2, 26), "blue")
    for x, h in ((36, 92), (50, 74), (62, 104), (78, 66), (134, 84), (146, 62)):
        a.ink(curve([(x, 180), (x + 2, 180 - h * .5), (x + 1, 180 - h)]), w="fine"); fill(a, rect(x - 3, 180 - h, 8, 24, 4), "brown", "fine", **SMALL)
        a.accent(curve([(x, 180), (x + 8, 180 - h * .4), (x + 16, 180 - h * .62)]), "green", w="main")
    solid(a, curve([(92, 172), (98, 162), (112, 164), (118, 156), (124, 158), (122, 168), (112, 176), (98, 177)], closed=True), "yellow"); a.dot(120, 160, 1.6)
    for x, w, h, t in ((200, 44, 40, "orange"), (262, 50, 50, "pink")):
        house(a, x, 182, w, h, t, "red")
    a.ink(line(160, 212, 160, 96), w="bold")
    fill(a, poly([(156, 66), (156, 84), (122, 84), (112, 75), (122, 66)], closed=True), "green", **SMALL); fill(a, poly([(164, 90), (198, 90), (208, 99), (198, 108), (164, 108)], closed=True), "red", **SMALL)
    a.ink(line(160, 96, 160, 60), w="bold")


def footbridge(a):                           # an arch in compression, with the load on top
    a.wash(rect(20, 190, 280, 26), "blue", dx=0, dy=0); a.accent(wave(20, 300, 192, 2.5, 36), "blue", w="main")
    for x in (20, 262):
        solid(a, poly([(x, 200), (x, 122), (x + 38, 122), (x + 38, 200)], closed=True), "brown")
    fill(a, rect(20, 108, 280, 13, 2), "amber", "bold")
    a.ink(curve([(58, 186), (100, 142), (160, 124), (220, 142), (262, 186)]), w="bold")
    for x, y in ((82, 158), (108, 138), (134, 128), (186, 128), (212, 138), (238, 158)):
        a.ink(line(x, 121, x, y), w="fine")
    with a.move("beat", s=1.12, at=(160, 104), dl=1, n=3):
        for x in (110, 160, 210):
            arrow(a, x, 58, x, 100, "red", "main", 9)
    arrow(a, 72, 168, 50, 192, "purple", "main", 9); arrow(a, 248, 168, 270, 192, "purple", "main", 9)


def woodland_edge(a):                        # a rich woodland edge and a trampled path
    tree(a, 66, 190, 128); tree(a, 126, 190, 88, "teal")
    grass(a, 26, 166, 192, 16, 15); flower(a, 150, 192, 30); flower(a, 100, 192, 22, "yellow")
    a.wash(rect(180, 186, 120, 24), "amber", dx=0, dy=0); a.ink(line(20, 192, 176, 192)); a.ink(line(180, 188, 300, 188))
    grass(a, 196, 290, 188, 6, 4)
    for x, y in ((204, 200), (232, 205), (262, 199)):
        a.ink(ellipse(x, y, 8, 3.4), w="hair", passes=1)
    a.ink(poly([(206, 158), (278, 158), (242, 62)], closed=True), w="bold")
    for i, (t, y0, y1) in enumerate((("green", 158, 127), ("yellow", 126, 95), ("red", 94, 64))):
        f = lambda y: (y - 62) / 96 * 36
        a.wash(poly([(242 - f(y0), y0), (242 + f(y0), y0), (242 + f(y1), y1), (242 - f(y1), y1)], closed=True), t, dx=0, dy=0, j=.4)
        if i:
            a.ink(line(242 - f(y0), y0, 242 + f(y0), y0), w="fine")


def string_lights(a):                        # series goes dark; parallel stays lit
    a.ink(curve([(24, 44), (90, 56), (160, 58), (230, 56), (296, 44)]), w="bold")
    for i, x in enumerate((60, 110, 160, 210, 260)):
        bulb(a, x, 88 - abs(x - 160) * .06, 13, False, True)
    cross(a, 160, 86, 8)
    a.ink(line(24, 136, 296, 136), w="bold"); a.ink(line(24, 214, 296, 214), w="bold")
    for i, x in enumerate((60, 110, 160, 210, 260)):
        a.ink(line(x, 136, x, 146)); a.ink(line(x, 192, x, 214)); bulb(a, x, 170, 13, x != 160, False)
        a.ink(line(x, 146, x, 156), w="fine")
    cross(a, 160, 168, 8)


def bounce(a):                               # each bounce is lower
    ground(a, 20, 300, 206)
    H = (0, 128, 84, 54, 34, 20); x = 40
    p = [(x + t * 4.2, 192 - 146 * (1 - (t / 5) ** 2)) for t in range(6)]
    with a.move("trace", dl=.8, du=.5, e="ease-in"):
        a.accent(curve(p), "orange")
    fill(a, circle(38, 44, 14), "red", "bold")
    x = 61; t0 = 1.3
    for h in H[1:]:
        w = 15 + h * .42
        T = .075 * math.sqrt(h)                   # time in the air grows with the square root of the height
        with a.move("trace", dl=t0, du=T, e="linear"):
            a.accent(curve([(x + w * t / 8, 192 - h * (1 - (t / 4 - 1) ** 2)) for t in range(9)]), "orange")
        with a.move("from", o=0, dl=t0 + T / 2, du=.15):
            a.wash(circle(x + w / 2, 192 - h, 12), "red", **SMALL); a.ink(circle(x + w / 2, 192 - h, 12), w="fine")
        x += w; t0 += T
        a.accent(line(x - 5, 200, x + 5, 200), "red", w="main")
    for k in range(3):
        a.accent(curve([(244 + k * 16, 150), (249 + k * 16, 138), (244 + k * 16, 126), (249 + k * 16, 114)]), "red")


def kelp_forest(a):                          # kelp, urchins and the fish between them
    for x, h in ((48, 184), (92, 150), (240, 184), (282, 150)):
        a.accent(curve([(x, 206), (x + 8, 206 - h * .3), (x - 6, 206 - h * .65), (x + 5, 206 - h)]), "green", w="main")
        for i in range(4):
            leaf(a, x + (4 if i % 2 else -3), 190 - h * i / 4.6, 27, -28 if i % 2 else -152)
    fish(a, 156, 60, 1.1); fish(a, 180, 104, .8, "yellow", -1); fish(a, 134, 128, .7, "pink")
    for x, y, r_ in ((128, 194, 14), (170, 190, 17), (208, 197, 11)):
        for i in range(8):
            a.ink(line(*pol(x, y, r_, 45 * i), *pol(x, y, r_ + 8, 45 * i)), w="fine", passes=1)
        solid(a, circle(x, y, r_), "purple")
    ground(a, 24, 296, 214)


def heartbeat(a):
    h = [(110, 176), (52, 118), (48, 78), (80, 58), (110, 84), (140, 58), (172, 78), (168, 118)]
    H = path("M110 178 L56 122 Q36 92 54 70 Q82 44 110 80 Q138 44 166 70 Q184 92 164 122 Z")
    with a.group("art-pulse"):
        a.accent(arc(110, 108, 88, 150, 200), "red"); a.accent(arc(110, 108, 88, -20, 30), "red")
    with a.move("beat", s=1.06, at=(110, 118), n=4, dl=1.1):
        a.wash(H, "red"); a.ink(H, w="bold"); a.hl(curve([(64, 92), (70, 80), (82, 74)]))
    with a.move("trace", dl=1.1, du=3.8, e="linear"):
        a.accent(poly([(18, 206), (84, 206), (94, 196), (104, 214), (114, 172), (126, 222), (134, 206), (184, 206), (194, 196), (204, 214), (214, 172), (226, 222), (234, 206), (304, 206)]), "purple", w="main")
    stopwatch(a, 248, 96, 38, 10)


def under_rock(a):                           # what lives under the rock
    solid(a, curve(rot([(70, 120), (90, 74), (150, 56), (212, 70), (244, 112), (170, 126)], -16, 240, 120), closed=True), "slate", "bold")
    a.wash(rect(30, 172, 260, 44), "brown", dx=0, dy=0); a.ink(curve([(24, 172), (100, 168), (180, 174), (296, 168)]))
    bug(a, 90, 156, 1.1, "orange"); bug(a, 188, 158, .9, "brown")
    a.accent(curve([(108, 196), (122, 186), (138, 198), (154, 188), (170, 198)]), "pink", w=6)
    for x in (222, 232, 242, 252, 262):
        a.wash(circle(x, 158, 7), "slate", dx=0, dy=0, j=.3); a.ink(arc(x, 160, 8, 180, 360), w="fine")
        a.ink(line(x, 160, x - 2, 168), w="hair", passes=1)
    grass(a, 30, 76, 172, 18, 6); grass(a, 268, 296, 170, 14, 4); sun(a, 40, 42, 14)


def moon(a, x, y, r_, lit):
    """lit: -1..1. 1 = full, 0 = new, .5 = right half (waxing), -.5 = left half (waning)."""
    d = 1 if lit > 0 else -1; k = abs(lit) * 2 - 1
    edge = [(x + d * r_ * math.cos(math.radians(g)), y + r_ * math.sin(math.radians(g))) for g in range(-90, 91, 10)]
    term = [(x - d * k * r_ * math.cos(math.radians(g)), y + r_ * math.sin(math.radians(g))) for g in range(90, -91, -10)]
    dark = [(2 * x - p, q) for p, q in edge]
    a.wash(poly(edge + term, closed=True), "yellow", dx=0, dy=0, j=.2)
    if k < 1:
        a.wash(poly(dark + term, closed=True), "slate", dx=0, dy=0, j=.2, o=.75)
    a.ink(circle(x, y, r_), w="main", passes=1 if r_ < 20 else None)


def moon_journal(a):
    card(a, 44, 96, 232, 112, "indigo", 5); a.ink(line(160, 96, 160, 208), w="fine")
    for i, l in enumerate((.1, .3, .5, .75, 1, -.75, -.5, -.2)):
        with a.move("from", o=0, dl=.9 + i * .28, du=.3):
            moon(a, (74, 126, 194, 246)[i % 4], 128 + (i // 4) * 48, 16, l)
    moon(a, 160, 50, 32, .72)
    for x, y in ((84, 48), (236, 44)):
        star(a, x, y, 6, "yellow")


def rocks(a):                                # layers, crystals, bands
    A = curve([(34, 178), (40, 128), (84, 112), (118, 130), (122, 178), (80, 190)], closed=True); fill(a, A, "amber", "bold")
    for y in (136, 150, 164):
        a.ink(curve([(40, y), (78, y - 4), (118, y + 1)]), w="fine")
    B = poly([(138, 182), (134, 138), (164, 114), (202, 124), (212, 160), (190, 188)], closed=True); fill(a, B, "pink", "bold")
    for x, y, r_ in ((152, 146, 6), (170, 134, 7), (190, 146, 6), (162, 168, 7), (184, 170, 6)):
        a.ink(poly(ngon(x, y, r_, 5, x), closed=True), w="hair", passes=1)
    C = curve([(226, 182), (228, 144), (262, 126), (292, 146), (290, 184), (256, 192)], closed=True); fill(a, C, "slate", "bold")
    for k in range(4):
        a.accent(wave(232, 288, 148 + k * 11, 3, 28, k), "purple")
    magnifier(a, 162, 62, 32, 128); a.wash(circle(162, 62, 30), "blue", dx=0, dy=0, o=.5)
    ground(a, 24, 296, 200)


def quadrat(a):                              # one square of schoolyard, counted
    P = [(58, 92), (232, 92), (282, 204), (18, 204)]
    a.wash(poly(P, closed=True), "green", dx=0, dy=0); a.ink(poly(P, closed=True), w="bold")
    for i in (1, 2, 3):
        t = i / 4
        a.ink(line(58 + 174 * t, 92, 18 + 264 * t, 204), w="fine"); y = 92 + 112 * (t ** 1.25); u = (y - 92) / 112
        a.ink(line(58 - 40 * u, y, 232 + 50 * u, y), w="fine")
    flower(a, 92, 128, 34); flower(a, 222, 168, 40, "yellow"); bug(a, 160, 146, 1.1); bug(a, 98, 186, .9, "orange")
    grass(a, 128, 160, 118, 12, 4); grass(a, 176, 212, 196, 14, 5)
    with a.group("art-float"):
        for d in (-1, 1):
            a.wash(ellipse(256 + d * 11, 52, 12, 9, d * 30), "pink", dx=0, dy=0, j=.4); a.ink(ellipse(256 + d * 11, 52, 12, 9, d * 30), w="fine")
        a.ink(line(256, 42, 256, 66))


def seed_race(a):                            # four seedlings in four lanes
    for i, (h, n) in enumerate(((112, 3), (70, 2), (92, 3), (28, 1))):
        x = 60 + i * 56
        a.ink(line(x - 28, 60, x - 28, 206), w="hair")
        with a.move("from", s=.1, at=(x, 182), dl=.9, du=2.4, e="cubic-bezier(.3,.%d,.6,1)" % (6 + i % 3)):
            plant(a, x, 182, h, n, "green", 0, 21)
        a.wash(rect(x - 24, 182, 48, 24, 3), "brown", dx=0, dy=0, j=.5)
    a.ink(line(256, 60, 256, 206), w="hair"); a.ink(rect(32, 182, 224, 25, 3), w="bold")
    a.accent(line(24, 62, 262, 62), "red", w="main"); flag(a, 270, 206, 150)


def solar_scale(a):
    fill(a, circle(52, 104, 42), "yellow", "bold")
    for x, r_, t in ((108, 4, "slate"), (125, 6, "amber"), (145, 6.5, "blue"), (163, 5, "red"), (194, 18, "orange"), (238, 14, "yellow"), (271, 8.5, "teal"), (295, 7.5, "blue")):
        g = math.degrees(math.asin(min(.7, 60 / (x - 52))))
        a.ink(arc(52, 104, x - 52, -g, g), w="hair", passes=1)
        solid(a, circle(x, 104, r_), t, "main", **SMALL)
    a.ink(ellipse(238, 104, 24, 5.5, -14), w="fine")
    fill(a, rect(76, 188, 232, 15, 2), "yellow", "fine", **SMALL)
    for i in range(1, 23):
        a.ink(line(76 + i * 10, 188, 76 + i * 10, 188 + (9 if i % 5 == 0 else 5)), w="hair", passes=1)


def epicentre(a):                            # three stations, three circles, one crossing point
    X = (164, 108)
    a.wash(curve([(36, 60), (110, 30), (190, 42), (262, 34), (286, 96), (250, 150), (170, 168), (84, 158), (40, 116)], closed=True), "amber", dx=0, dy=0, o=.7)
    for p, t in (((108, 82), "blue"), ((226, 84), "green"), ((158, 152), "purple")):
        with a.move("from", s=.1, o=0, at=p, dl=1 + "bgp".index(t[0]) * .7, du=.9):
            a.accent(circle(*p, math.dist(p, X)), t, w="main")
        solid(a, poly(ngon(*p, 10, 3), closed=True), t)
    with a.move("from", s=.1, o=0, at=X, dl=3.3, du=.5):
        star(a, *X, 13, "red")
    a.accent(poly([(24, 212), (96, 212), (102, 206), (108, 217), (114, 208), (120, 212), (158, 212)] + [(164 + i * 7, 212 + (-1) ** i * h) for i, h in enumerate((8, 13, 15, 12, 14, 9, 10, 5))] + [(224, 212), (296, 212)]), "red", w="main")


def finch(a, x, y, d, deep):
    body = [(x - d * 52, y + 34), (x - d * 30, y - 2), (x - d * 6, y - 26), (x + d * 20, y - 18), (x + d * 24, y + 4), (x + d * 12, y + 34), (x - d * 18, y + 46)]
    solid(a, curve(body, closed=True), "brown", "bold")
    k = 13 if deep else 6
    L = 22 if deep else 30
    solid(a, curve([(x + d * 21, y - 8 - k * .6), (x + d * (21 + L * .6), y - 5 - k * .3), (x + d * (21 + L), y), (x + d * (21 + L * .5), y + k * .7), (x + d * 23, y + k)], closed=True), "yellow", "main", **SMALL)
    a.ink(line(x + d * 23, y - 1, x + d * (21 + L), y), w="fine"); a.dot(x + d * 10, y - 9, 2.8)
    a.ink(curve([(x - d * 36, y + 18), (x - d * 16, y + 14), (x - d * 4, y + 28)]), w="fine")
    for k in (-10, 2):
        a.ink(line(x + k, y + 44, x + k, y + 66), w="fine")


def finches(a):                              # a deep beak for hard seeds, a slim one for small seeds
    with a.move("swing", r=16, at=(82, 150), dl=1.2, du=.3, n=6):
        finch(a, 82, 96, 1, True)
    with a.move("swing", r=-16, at=(238, 150), dl=1.4, du=.26, n=8):
        finch(a, 238, 96, -1, False)
    ground(a, 24, 296, 166)
    for x, y in ((64, 190), (92, 194), (118, 188)):
        solid(a, ellipse(x, y, 11, 8, 20), "amber"); a.ink(line(x - 6, y - 2, x + 6, y + 2), w="hair")
    for i in range(12):
        a.dot(206 + (i * 13 % 62), 182 + (i * 7 % 17), 2.6, "green")


def dam(a):                                  # the same valley with a dam across it
    a.wash(poly([(18, 90), (62, 34), (106, 92)], closed=True), "slate", dx=0, dy=0); a.wash(poly([(76, 92), (130, 48), (178, 92)], closed=True), "slate", dx=0, dy=0, o=.8)
    a.ink(poly([(18, 92), (62, 34), (92, 74), (130, 46), (182, 96)]))
    a.wash(poly([(18, 100), (176, 100), (196, 196), (18, 196)], closed=True), "blue", dx=0, dy=0); a.accent(wave(20, 176, 101, 2, 34), "blue", w="main"); a.accent(wave(40, 150, 122, 2, 30), "blue")
    fill(a, poly([(178, 82), (206, 82), (252, 200), (186, 200)], closed=True), "slate", "bold")
    for y in (112, 142, 172):
        a.ink(line(181 + (y - 82) * .07, y, 205 + (y - 82) * .4, y), w="hair")
    a.accent(curve([(238, 190), (262, 192), (300, 204)]), "blue", w="bold"); a.accent(curve([(240, 198), (264, 202), (300, 212)]), "blue", w="main")
    for x, y in ((258, 186), (286, 194)):
        a.ink(rect(x - 6, y - 10, 12, 10), w="fine"); a.ink(ellipse(x, y - 10, 6, 2.4), w="fine")
    for x in (40, 74, 112, 146):
        a.ink(line(x, 100, x, 84), w="main"); a.ink(line(x, 90, x + 8, 82), w="fine")


def heating_curve(a):                        # the temperature stops rising twice
    axes(a, 150, 200, 146, 162)
    with a.move("trace", dl=1, du=3.4, e="linear"):
        a.accent(poly([(154, 192), (170, 164), (200, 164), (232, 84), (268, 84), (284, 58)]), "red", w="bold")
    for y in (164, 84):
        a.accent(line(152, y, 288, y), "blue", w="hair")
    a.wash(rect(38, 92, 76, 56, 4), "blue", dx=0, dy=0, o=.8)
    a.ink(path("M32 58 L36 144 Q36 152 44 152 L108 152 Q116 152 116 144 L120 58"), w="bold")
    for x, y, g in ((56, 100, 12), (82, 98, -10), (100, 116, 20), (62, 126, -14)):
        q = poly(rot([(x - 10, y - 10), (x + 10, y - 10), (x + 10, y + 10), (x - 10, y + 10)], g, x, y), closed=True); a.paper(q); a.ink(q, w="fine")
    a.ink(line(26, 158, 126, 158), w="bold"); a.ink(line(36, 158, 30, 206)); a.ink(line(116, 158, 122, 206))
    with a.group("art-sway", origin=(76, 206)):
        F = path("M76 164 Q90 182 86 194 Q84 204 76 204 Q68 204 66 194 Q62 182 76 164 Z"); a.wash(F, "orange", dx=0, dy=0, j=.4); a.ink(F, w="fine")
    a.ink(rect(64, 204, 24, 8, 2))
    with a.group("art-float"):
        for x in (60, 78, 96):
            a.ink(curve([(x, 50), (x - 5, 40), (x + 4, 30), (x - 2, 20)]), w="fine")


def ridge(a):                                # matching magnetic stripes on both sides of the ridge
    a.wash(rect(18, 34, 284, 58), "blue", dx=0, dy=0, o=.8); a.accent(wave(18, 302, 36, 2.5, 40), "blue", w="main")
    T = ("orange", None, "amber", None, "orange", None)
    for d in (-1, 1):
        for i, t in enumerate(T):
            x0, x1 = 160 + d * (8 + i * 22), 160 + d * (8 + (i + 1) * 22); y0, y1 = 84 + i * 5, 84 + (i + 1) * 5
            q = poly([(x0, y0), (x1, y1), (x1, y1 + 46), (x0, y0 + 46)], closed=True)
            with a.move("from", x=-d * 22, y=-5, o=0, dl=1 + (5 - i) * .4, du=.5):    # the oldest rock is furthest out
                a.paper(q)
                if t:
                    a.wash(q, t, dx=0, dy=0, j=.3)
                a.ink(q, w="fine")
        arrow(a, 160 + d * 50, 172, 160 + d * 104, 178, None, "bold", 10)
    a.wash(poly([(152, 84), (168, 84), (190, 214), (130, 214)], closed=True), "red", dx=0, dy=0); a.ink(line(152, 84, 130, 214)); a.ink(line(168, 84, 190, 214))
    arrow(a, 160, 206, 160, 150, "red", "main", 9)


def periodic(a):                             # shells filling, and the column they belong to
    s = 15; x0, y0 = 172, 52
    full = {(0, 0), (7, 0)} | {(i, j) for i in (0, 1, 2, 3, 4, 5, 6, 7) for j in range(1, 6)}
    for i in range(8):
        for j in range(6):
            if (i, j) in full:
                q = rect(x0 + i * s, y0 + j * s, s, s)
                if i in (0, 6, 7):
                    a.wash(q, {0: "red", 6: "green", 7: "purple"}[i], dx=0, dy=0, j=.2)
                a.ink(q, w="hair", passes=1)
    a.accent(rect(x0 - 3, y0 - 3, s + 6, s * 6 + 6, 3), "red", w="main"); arrow(a, x0 + 7, 152, x0 + 7, 190, "red", "main", 9)
    cx, cy = 88, 120
    for r_, n in ((24, 2), (44, 8), (64, 1)):
        a.ink(circle(cx, cy, r_), w="fine", passes=1)
        with a.move("spin", r=-360, at=(cx, cy), dl=1, du=1.4 + r_ * .045):
            for k in range(n):
                a.dot(*pol(cx, cy, r_, 360 * k / n - 90), 4.6, "red" if n == 1 else "blue")
    fill(a, circle(cx, cy, 11), "yellow", "bold", **SMALL)


def dividing_cells(a):                       # onion root tip cells caught at different stages
    s = 58; x0, y0 = 28, 26
    for i in range(3):
        for j in range(3):
            q = rect(x0 + i * (s + 3), y0 + j * (s + 3), s, s, 7); a.wash(q, "pink", dx=0, dy=0, j=.4, o=.5); a.ink(q, passes=1)
    C = lambda i, j: (x0 + i * 61 + 29, y0 + j * 61 + 29)
    for i, j in ((0, 0), (2, 1), (1, 2)):
        c = C(i, j); a.wash(circle(*c, 15), "purple", dx=0, dy=0, j=.4); a.ink(circle(*c, 15), w="fine"); a.dot(c[0] - 4, c[1] + 2, 3)
    c = C(1, 0)
    for k in range(5):
        p = pol(*c, 10, k * 72); a.accent(line(p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), "purple", w="main")
    c = C(0, 1)
    for k in range(5):
        a.accent(line(c[0], c[1] - 18 + k * 9, c[0] + (2 if k % 2 else -2), c[1] - 12 + k * 9), "purple", w=4)
    for d in (-1, 1):
        a.ink(curve([(c[0] - 22, c[1]), (c[0], c[1] + d * 18), (c[0] + 22, c[1])]), w="hair")
    c = C(1, 1)
    for d in (-1, 1):
        for k in range(4):
            a.accent(poly([(c[0] + d * 7, c[1] - 14 + k * 9 - 3), (c[0] + d * 14, c[1] - 14 + k * 9), (c[0] + d * 7, c[1] - 14 + k * 9 + 3)]), "purple", w="main")
    c = C(2, 0); a.ink(line(c[0], c[1] - 28, c[0], c[1] + 28), w="fine")
    c2 = C(0, 2); a.ink(line(c2[0], c2[1] - 28, c2[0], c2[1] + 28), w="fine")
    for q in (c, c2):
        for d in (-1, 1):
            a.wash(circle(q[0] + d * 14, q[1], 8), "purple", dx=0, dy=0, j=.3); a.ink(circle(q[0] + d * 14, q[1], 8), w="fine")
    c = C(2, 2); a.wash(circle(*c, 15), "purple", dx=0, dy=0, j=.4); a.ink(circle(*c, 15), w="fine")
    S = path("M252 214 L252 150 Q252 120 264 112 Q276 120 276 150 L276 214"); a.wash(path("M252 214 L252 150 Q252 120 264 112 Q276 120 276 150 L276 214 Z"), "yellow", dx=0, dy=0, j=.4); a.ink(S, w="bold")
    B = curve([(264, 24), (246, 58), (232, 84), (246, 108), (264, 112), (282, 108), (296, 84), (282, 58)], closed=True); solid(a, B, "amber", "bold")
    a.ink(curve([(264, 30), (252, 72), (258, 110)]), w="hair"); a.ink(curve([(264, 30), (276, 72), (270, 110)]), w="hair")


def lamp_graph(a):                           # the resistor gives a line, the lamp gives a curve
    axes(a, 46, 200, 160, 160)
    with a.move("trace", dl=1, du=1.2, e="linear"):
        a.accent(line(46, 200, 176, 62), "blue", w="bold")
    with a.move("trace", dl=2, du=1.4, e="linear"):
        a.accent(curve([(46, 200), (70, 152), (98, 124), (132, 108), (186, 98)]), "red", w="bold")
    for x, y in ((72, 172), (98, 145), (124, 117), (150, 90)):
        a.dot(x, y, 4, "blue")
    for x, y in ((62, 166), (84, 137), (114, 115), (150, 104)):
        a.dot(x, y, 4, "red")
    bulb(a, 254, 78, 27)
    a.ink(line(214, 176, 226, 176)); a.wash(rect(226, 166, 56, 20, 3), "amber", **SMALL); a.ink(rect(226, 166, 56, 20, 3), w="bold"); a.ink(line(282, 176, 296, 176))
    for x, t in ((238, "red"), (250, "purple"), (262, "orange")):
        a.accent(line(x, 167, x, 185), t, w=4)


def inverse_square(a):                       # twice as far, four times the area; three times as far, nine
    S = (34, 120)
    with a.group("art-pulse"):
        for g in range(0, 360, 40):
            a.ink(line(*pol(*S, 17, g), *pol(*S, 24, g)), w="fine", passes=1)
    fill(a, circle(*S, 12), "yellow", "bold", **SMALL)
    k = 80
    for n in (3, 2, 1):
        x, h = S[0] + n * k, n * 23; sk = n * 9
        q = [(x - sk, 120 - h - sk * .5), (x + sk, 120 - h + sk * .5), (x + sk, 120 + h + sk * .5), (x - sk, 120 + h - sk * .5)]
        P = lambda u, v: (x - sk + 2 * sk * u, 120 - h - sk * .5 + sk * u + 2 * h * v)
        with a.move("from", s=(.4, .5, .667)[n - 1], o=0, at=S, dl=.4 + n * .7, du=.8):
            a.wash(poly(q, closed=True), "yellow", dx=0, dy=0, j=.3, o=(1, .7, .45)[n - 1]); a.ink(poly(q, closed=True))
            for i in range(1, n):
                a.ink(line(*P(i / n, 0), *P(i / n, 1)), w="fine"); a.ink(line(*P(0, i / n), *P(1, i / n)), w="fine")
    for v in (-1, 1):
        a.accent(line(S[0] + 12, 120 + v * 4, 34 + 240 - 27, 120 + v * 69 - 13), "amber"); 
    star(a, 58, 34, 7, "yellow"); star(a, 96, 206, 5, "yellow"); star(a, 34, 188, 5)


def lawn_or_wild(a):                         # one lawn, one wild strip
    a.wash(rect(18, 190, 136, 22), "green", dx=0, dy=0); a.wash(rect(166, 190, 136, 22), "green", dx=0, dy=0)
    a.ink(line(18, 190, 154, 190), w="bold"); a.ink(line(166, 190, 302, 190), w="bold")
    grass(a, 24, 148, 190, 8, 13); grass(a, 172, 298, 190, 54, 10)
    for x, h, t in ((186, 74, "pink"), (212, 92, "yellow"), (240, 66, "purple"), (266, 86, "red"), (290, 60, "yellow")):
        flower(a, x, 190, h, t)
    for x, y in ((226, 60), (278, 74)):
        for d in (-1, 1):
            a.wash(ellipse(x + d * 9, y, 10, 7, d * 32), "blue", dx=0, dy=0, j=.4); a.ink(ellipse(x + d * 9, y, 10, 7, d * 32), w="fine")
        a.ink(line(x, y - 8, x, y + 9))
    for x in (52, 210):
        a.accent(poly([(x, 196), (x + 60, 196), (x + 52, 208), (x - 8, 208)], closed=True), "red", w="main")
    for x in (28, 68, 108, 148):
        a.ink(line(x, 138, x, 178), w="fine")
    a.ink(line(20, 146, 154, 146), w="fine"); a.ink(line(20, 166, 154, 166), w="fine")


def living_planet(a):                        # is anyone there? a telescope and a blue-green world
    fill(a, circle(222, 86, 54), "blue", "bold")
    for P in ([(186, 62), (208, 50), (222, 66), (212, 88), (192, 84)], [(236, 96), (260, 88), (264, 108), (244, 124), (230, 114)], [(232, 44), (250, 48), (246, 60), (234, 58)]):
        a.wash(curve(P, closed=True), "green", dx=0, dy=0); a.ink(curve(P, closed=True), w="fine")
    a.ink(ellipse(222, 86, 78, 15, -18), w="fine")
    T = rot([(34, 128), (112, 124), (112, 152), (34, 148)], -30, 74, 138); fill(a, poly(T, closed=True), "purple", "bold")
    T = rot([(112, 118), (132, 118), (132, 158), (112, 158)], -30, 74, 138); fill(a, poly(T, closed=True), "yellow")
    a.ink(line(74, 146, 46, 208)); a.ink(line(74, 146, 102, 208)); a.ink(line(74, 146, 74, 206)); a.dot(74, 145, 4)
    for x, y, r_, t in ((40, 46, 7, "yellow"), (104, 34, 5, None), (138, 74, 5, "yellow"), (288, 176, 6, "yellow"), (176, 186, 5, None), (232, 200, 4, None)):
        star(a, x, y, r_, t)


def pondweed(a):                             # the same plant in the dark and in the light
    ground(a, 34, 286, 214)
    for x, t in ((100, "yellow"), (220, "purple")):
        tube(a, x, 210, 142, .84, t, 46)
        for i in range(3):
            leaf(a, x, 188 - i * 27, 20, -24, "green", "hair"); leaf(a, x, 188 - i * 27, 20, -156, "green", "hair")
        a.ink(curve([(x, 200), (x + 2, 150), (x, 108)])); solid(a, rect(x - 17, 54, 34, 18, 3), "brown")
    a.wash(rect(68, 92, 64, 122, 4), "slate", dx=0, dy=0, o=.35); a.ink(poly([(66, 214), (66, 90), (134, 90), (134, 214)]), w="fine")
    sun(a, 280, 44, 17)
    with a.group("art-bubble"):
        for x, y, r_ in ((210, 104, 3.4), (230, 118, 2.8), (224, 96, 2.4)):
            a.ink(circle(x, y, r_), w="fine", passes=1)
    M = path("M44 26 Q28 34 30 50 Q34 66 52 66 Q40 58 40 44 Q40 34 44 26 Z"); a.wash(M, "yellow", dx=0, dy=0, j=.4); a.ink(M)


def habitable_zone(a):                       # a small red star, its narrow band, and the planets inside it
    S = (52, 120)
    band = pts(arc(*S, 178, -36, 36), 6) + pts(arc(*S, 112, 36, -36), 6)
    a.wash(poly(band, closed=True), "green", dx=0, dy=0, o=.8)
    a.accent(arc(*S, 112, -36, 36), "green"); a.accent(arc(*S, 178, -36, 36), "green")
    fill(a, circle(*S, 38), "red", "bold")
    for r_, g, R, t in ((62, -16, 7, "orange"), (86, 22, 8, "amber"), (126, -24, 9, "blue"), (148, 8, 10, "teal"), (166, -8, 8, "blue"), (206, 20, 9, "slate"), (240, -12, 8, "slate")):
        k = min(40, math.degrees(math.asin(min(1, 96 / r_)))); a.ink(arc(*S, r_, -k, k), w="hair", passes=1); solid(a, circle(*pol(*S, r_, g), R), t, "main", **SMALL)
    for x, y in ((262, 36), (300, 200), (24, 40), (302, 60)):
        star(a, x, y, 5)


def water_jets(a):                           # the deeper the hole, the further the jet
    a.wash(rect(48, 50, 72, 154, 4), "blue", dx=0, dy=0)
    a.ink(path("M46 30 L46 196 Q46 206 56 206 L112 206 Q122 206 122 196 L122 30"), w="bold"); a.accent(wave(48, 120, 50, 2, 28), "blue", w="main")
    for y, x1 in ((82, 164), (122, 208), (162, 246)):
        a.dot(122, y, 4)
        with a.move("trace", dl=1, du=.8, e="ease-in"):
            a.accent(curve([(124 + (x1 - 124) * t / 5, y + (206 - y) * (t / 5) ** 2) for t in range(6)]), "blue", w="main")
            a.accent(curve([(124 + (x1 + 5 - 124) * t / 5, y + 3 + (203 - y) * (t / 5) ** 2) for t in range(6)]), "blue")
    for y, L in ((82, 10), (122, 18), (162, 26)):
        arrow(a, 112 - L, y, 113, y, "red", "main", 6)
    ground(a, 30, 296, 212)
    fill(a, rect(262, 50, 16, 156), "yellow", "fine", **SMALL)
    for i in range(1, 13):
        a.ink(line(262, 50 + i * 12, 269, 50 + i * 12), w="hair", passes=1)


def inside_earth(a):                         # crust, mantle, outer core, inner core
    cx, cy = 160, 122
    a.wash(circle(cx, cy, 92), "blue", dx=0, dy=0); 
    for P in ([(92, 80), (120, 58), (134, 84), (114, 116), (90, 108)], [(110, 150), (136, 140), (142, 172), (122, 188)]):
        a.wash(curve(P, closed=True), "green", dx=0, dy=0); a.ink(curve(P, closed=True), w="fine")
    a.ink(arc(cx, cy, 92, 60, 270), w="bold")
    with a.group("art-page-cut"):
        for r_, t in ((92, "brown"), (84, "orange"), (50, "amber"), (26, "yellow")):
            q = poly([(cx, cy)] + pts(arc(cx, cy, r_, -90, 60), 4), closed=True); a.paper(q)
        for r0, r1, t in ((84, 92, "brown"), (50, 84, "orange"), (26, 50, "red"), (0, 26, "yellow")):
            q = pts(arc(cx, cy, r1, -90, 60), 4) + (pts(arc(cx, cy, r0, 60, -90), 4) if r0 else [(cx, cy)])
            a.wash(poly(q, closed=True), t, dx=0, dy=0, j=.3); a.ink(arc(cx, cy, r1, -90, 60), w="bold" if r1 == 92 else "main")
        a.ink(poly([(cx, cy - 92), (cx, cy), pol(cx, cy, 92, 60)]))
        for g in (-60, -20, 20):
            p = pol(cx, cy, 67, g); a.ink(arc(p[0], p[1], 10, g, g + 270), w="fine", passes=1)


def lever(a):                                # a small push far from the block lifts a big weight
    solid(a, poly([(92, 206), (124, 206), (108, 172)], closed=True), "yellow", "bold")
    T = rot([(36, 166), (292, 166), (292, 174), (36, 174)], -13, 108, 170); b = rot([(40, 166), (84, 166), (84, 122), (40, 122)], -13, 108, 170)
    with a.move("swing", r=20, at=(108, 170), dl=1.1, du=1.1, n=2):
        fill(a, poly(T, closed=True), "brown", "bold", dx=-1.6, dy=1.3); solid(a, poly(b, closed=True), "slate", "bold")
        a.ink(arc(*rot([(62, 118)], -13, 108, 170)[0], 9, 170, 350))
    p = rot([(282, 162)], -13, 108, 170)[0]; arrow(a, p[0], p[1] - 62, p[0], p[1] - 6, "red", "bold", 12)
    q = rot([(62, 108)], -13, 108, 170)[0]; arrow(a, q[0], q[1] - 12, q[0], q[1] - 46, "green", "bold", 12)
    ground(a, 24, 296, 210)


def lungs(a):
    a.ink(line(154, 24, 154, 78), w="bold"); a.ink(line(166, 24, 166, 78), w="bold")
    for i in range(4):
        a.ink(line(154, 34 + i * 12, 166, 34 + i * 12), w="fine")
    for d in (-1, 1):
        L = curve([(160 + d * 14, 88), (160 + d * 34, 58), (160 + d * 66, 78), (160 + d * 84, 128), (160 + d * 78, 172), (160 + d * 44, 164), (160 + d * 18, 158), (160 + d * 20, 120)], closed=True)
        with a.move("beat", s=1.07, at=(160 + d * 20, 90), dl=1, du=.95, n=4):
            fill(a, L, "pink", "bold")
        for q in ([(160 + d * 5, 80), (160 + d * 30, 100), (160 + d * 50, 118)], [(160 + d * 30, 100), (160 + d * 34, 128), (160 + d * 48, 146)], [(160 + d * 40, 108), (160 + d * 58, 104), (160 + d * 66, 122)]):
            a.accent(curve(q), "red", w="main")
    with a.move("trace", dl=1, du=3.8, e="linear"):
        a.accent(curve([(24 + i * 4, 204 - (6 if i < 24 else 16) * math.sin((i * .42) if i < 24 else (i - 24) * .85 + 24 * .42)) for i in range(69)]), "blue", w="main")
    with a.group("art-float"):
        arrow(a, 206, 40, 184, 28, "blue", "main", 7); arrow(a, 136, 28, 114, 40, "red", "main", 7)


def cabbage(a):                              # one purple juice, five colours
    solid(a, circle(66, 142, 44), "purple", "bold")
    for P in ([(66, 100), (84, 130), (72, 184)], [(66, 100), (46, 130), (58, 184)], [(66, 108), (100, 124), (106, 152)], [(66, 108), (32, 124), (26, 152)], [(66, 104), (65, 140), (66, 184)]):
        a.ink(curve(P), w="fine")
    a.ink(rect(130, 100, 170, 14, 3), w="bold"); a.wash(rect(130, 100, 170, 14, 3), "brown", o=.8); a.ink(rect(130, 186, 170, 12, 3), w="main")
    for i, t in enumerate(("red", "pink", "purple", "teal", "yellow")):
        with a.move("turn", c="purple", dl=1.1 + i * .35, du=1):
            tube(a, 148 + i * 33.5, 188, 128, .52, t, 21)
    ground(a, 24, 304, 206)


def rotting(a):                              # six weeks underground: the peel goes, the bag stays
    a.wash(rect(18, 82, 284, 132), "brown", dx=0, dy=0, o=.85); a.ink(curve([(16, 82), (90, 78), (170, 84), (250, 79), (304, 82)]), w="bold")
    grass(a, 24, 296, 81, 12, 20); a.ink(line(160, 92, 160, 212), w="hair")
    for g, L in ((-150, 46), (-95, 40), (-40, 46), (15, 40)):
        q = rot([(88, 150), (88 + L * .5, 141), (88 + L, 150), (88 + L * .5, 159)], g, 88, 150); solid(a, curve(q, closed=True), "yellow")
    for x, y in ((62, 146), (108, 128), (92, 170), (74, 126), (118, 156)):
        a.dot(x, y, 2.6, "brown"); a.ink(circle(x + 6, y + 4, 3), w="hair", passes=1)
    a.accent(curve([(40, 192), (54, 184), (68, 194), (82, 186)]), "pink", w=5)
    B = path("M206 122 L212 194 Q213 202 222 202 L252 202 Q261 202 262 194 L268 122 L254 122 L254 106 Q254 98 248 98 L246 122 L228 122 L226 98 Q220 98 220 106 L220 122 Z"); a.paper(B); a.wash(B, "blue", o=.8); a.ink(B, w="bold")
    a.hl(line(222, 134, 226, 184)); a.ink(line(236, 130, 238, 190), w="hair")


def food_thread(a):                          # a boat, a fish, an urchin, a forest: one thread
    a.wash(rect(16, 82, 288, 134), "blue", dx=0, dy=0, o=.65); a.accent(wave(16, 304, 82, 3, 40), "blue", w="main")
    solid(a, poly([(36, 58), (112, 58), (100, 84), (48, 84)], closed=True), "red", "bold"); solid(a, rect(60, 36, 26, 22, 2), "yellow"); a.ink(line(94, 58, 94, 20))
    a.accent(curve([(94, 22), (128, 60), (134, 116)]), "red"); fish(a, 134, 126, 1); fish(a, 186, 154, .8, "yellow")
    for i in range(14):
        a.ink(line(*pol(222, 194, 12, 26 * i), *pol(222, 194, 20, 26 * i)), w="fine", passes=1)
    fill(a, circle(222, 194, 12), "purple")
    a.accent(curve([(150, 134), (164, 142), (172, 148)]), "red"); a.accent(curve([(200, 160), (210, 170), (216, 180)]), "red"); a.accent(curve([(236, 190), (246, 184), (256, 172)]), "red")
    for x, h in ((264, 96), (288, 118)):
        a.accent(curve([(x, 214), (x + 6, 214 - h * .4), (x - 4, 214 - h * .7), (x + 3, 214 - h)]), "green", w="main")
        for i in range(4):
            leaf(a, x, 202 - i * h / 4.6, 14, -30 if i % 2 else -150)
    a.wash(rect(20, 206, 180, 10), "amber", dx=0, dy=0, j=.4)


def pendulums(a):                            # three lengths, same angle
    a.ink(line(24, 30, 296, 30), w="bold")
    for i, (x, L, t) in enumerate(((66, 70, "red"), (152, 118, "blue"), (236, 160, "yellow"))):
        p = (x + L * math.sin(math.radians(20)), 30 + L * math.cos(math.radians(20))); q = (x - L * math.sin(math.radians(20)), p[1])
        a.ink(line(x, 30, x, 30 + L), w="hair"); a.accent(arc(x, 30, L, 70, 110), t)
        a.ink(circle(*q, 10), w="hair", passes=1)
        with a.move("swing", at=(x, 30), r=40, du=.08 * math.sqrt(L), n=(6, 4, 4)[i], dl=.8):   # slower when longer, as in the real thing
            a.ink(line(x, 30, *p)); fill(a, circle(*p, 12), t, "bold", **SMALL)
        a.dot(x, 30, 3.4)
    ground(a, 40, 280, 216)


def boom_crash(a):                           # doubling every year, then almost none; and the bare island they left
    axes(a, 34, 178, 176, 144)
    P = [(38, 176), (70, 172), (98, 160), (122, 134), (140, 92), (152, 46), (160, 48), (166, 110), (174, 162), (204, 173)]
    a.wash(poly([(38, 177)] + pts(curve(P)) + [(204, 177)], closed=True), "green", dx=0, dy=0, o=.75); 
    with a.move("trace", dl=1, du=2.6, e="linear"):
        a.accent(curve(P), "green", w="bold")
    a.wash(ellipse(256, 206, 48, 12), "blue", dx=0, dy=0); solid(a, curve([(214, 200), (232, 184), (262, 180), (292, 190), (300, 202), (256, 208)], closed=True), "brown")
    tree(a, 246, 184, 74, bare=True); tree(a, 280, 188, 52, bare=True)
    for x, y in ((50, 200), (72, 208), (94, 200), (116, 208), (138, 200)):
        for d in (-3, 3):
            a.ink(ellipse(x + d, y, 2, 5, d * 4), w="fine", passes=1)


def salt_speaker(a):                         # salt dances on a drum of cling film; the wave that moves it
    a.wash(poly([(44, 132), (156, 132), (140, 200), (60, 200)], closed=True), "slate"); a.ink(poly([(44, 132), (60, 200), (140, 200), (156, 132)]), w="bold")
    a.paper(ellipse(100, 130, 58, 16)); a.wash(ellipse(100, 130, 58, 16), "yellow", dx=0, dy=0); a.ink(ellipse(100, 130, 58, 16), w="bold")
    for r_, n in ((14, 8), (30, 14), (46, 20)):
        for i in range(n):
            a.dot(100 + r_ * math.cos(2 * math.pi * i / n), 130 + r_ * .27 * math.sin(2 * math.pi * i / n), 1.9)
    with a.group("art-float"):
        for x, y in ((72, 104), (86, 88), (100, 100), (114, 84), (128, 106), (94, 72), (112, 66)):
            a.dot(x, y, 2.2)
    a.accent(wave(178, 298, 78, 26, 60), "red", w="main"); a.accent(wave(178, 298, 160, 12, 24), "blue", w="main")
    a.ink(line(178, 78, 298, 78), w="hair"); a.ink(line(178, 160, 298, 160), w="hair")
    ground(a, 36, 168, 206)


def orbiting(a):                             # always falling, always missing
    cx, cy = 138, 132
    fill(a, circle(cx, cy, 50), "blue", "bold")
    for P in ([(108, 112), (126, 96), (144, 106), (134, 128), (114, 130)], [(146, 140), (166, 132), (172, 150), (152, 164)]):
        a.wash(curve(P, closed=True), "green", dx=0, dy=0); a.ink(curve(P, closed=True), w="fine")
    a.accent(circle(cx, cy, 86), "purple")
    with a.move("spin", r=-360, at=(cx, cy), dl=.9, du=4):
        p = pol(cx, cy, 86, -48)
        b = lambda pts_: rot([(p[0] + x, p[1] + y) for x, y in pts_], 42, *p)
        for d in (-1, 1):
            fill(a, poly(b([(d * 10, -7), (d * 34, -7), (d * 34, 7), (d * 10, 7)]), closed=True), "blue", "main", **SMALL)
            for k in (18, 26):
                u = b([(d * k, -7), (d * k, 7)]); a.ink(line(*u[0], *u[1]), w="hair", passes=1)
        solid(a, poly(b([(-9, -11), (9, -11), (9, 11), (-9, 11)]), closed=True), "yellow", "bold", **SMALL)
        t = (p[0] + 62 * math.sin(math.radians(48)), p[1] + 62 * math.cos(math.radians(48)))
        arrow(a, p[0] + 16, p[1] + 16, t[0] + 16, t[1] + 14, "green", "main", 9)
        q = pol(cx, cy, 56, -48); arrow(a, *pol(cx, cy, 72, -48), *q, "red", "main", 8)
    for x, y in ((36, 40), (270, 180), (240, 214), (28, 206), (284, 36)):
        star(a, x, y, 5, "yellow")


def sun_shadow(a):                           # low sun, long shadow; high sun, short shadow
    a.wash(rect(18, 198, 284, 20), "green", dx=0, dy=0)
    ground(a, 20, 300, 200)
    for x in (112, 232):
        a.ink(line(x, 200, x, 128), w=5)
    a.accent(line(112, 204, 210, 204), "slate", w=7); a.accent(line(232, 204, 254, 204), "slate", w=7)
    a.accent(line(40, 84, 208, 200), "amber"); a.accent(line(214, 64, 254, 200), "amber")
    sun(a, 34, 78, 14); sun(a, 206, 40, 14)


PAGES = {
    "adaptation-and-natural-selection-case-study": moths, "build-a-volcano": volcano, "can-you-find-a-planet": transit,
    "cell-systems-and-microscopy-inquiry": microscope, "criterion-a-exemplar-biology-systems": sandwich, "criterion-a-exemplar-particle-theory": floating_ice,
    "criterion-b-assessment-experimental-science": sugar, "criterion-b-assessment-plant-growth": three_pots, "criterion-b-exemplar-plant-growth": dark_plant,
    "criterion-c-exemplar-lab-report": lab_report, "criterion-d-exemplar-ecosystem-impact": wetland, "criterion-d-exemplar-physics-application": footbridge,
    "ecosystem-energy-and-biodiversity-study": woodland_edge, "electricity-and-circuits-investigation": string_lights, "energy-transfer-investigation": bounce,
    "food-web-disruption-simulation": kelp_forest, "grade-6-body-systems-inquiry-companion-investigation-pack": heartbeat, "grade-6-habitats-investigation": under_rock,
    "grade-6-moon-journal-investigation": moon_journal, "grade-6-rock-detectives-investigation": rocks, "grade-6-schoolyard-ecosystem-investigation": quadrat,
    "grade-6-seed-race-investigation": seed_race, "grade-6-solar-system-and-scale-companion-investigation-pack": solar_scale,
    "grade-7-earths-dynamic-crust-companion-investigation-pack": epicentre, "grade-7-ecosystems-and-evolution-companion-investigation-pack": finches,
    "grade-8-human-impact-investigation": dam, "grade-8-matter-cycle-and-kinetic-theory-companion-investigation-pack": heating_curve,
    "grade-8-plate-tectonic-theory-companion-investigation-pack": ridge, "grade-9-atomic-theory-and-periodic-patterns-companion-investigation-pack": periodic,
    "grade-9-cell-division-and-reproduction-companion-investigation-pack": dividing_cells, "grade-9-electric-principles-and-energy-companion-lab": lamp_graph,
    "grade-9-stars-and-space-exploration-companion-investigation-pack": inverse_square, "investigating-biodiversity-in-two-habitats": lawn_or_wild,
    "is-there-life-on-other-planets": living_planet, "photosynthesis-and-cellular-respiration-comparison": pondweed,
    "planetary-data-and-habitable-zones-investigation": habitable_zone, "pressure-and-depth-investigation": water_jets, "reading-rocks-earth-science-investigation": inside_earth,
    "simple-machines-investigation": lever, "the-breathing-rate-mystery": lungs, "the-colour-changing-cabbage": cabbage, "the-decomposition-race": rotting,
    "the-invisible-thread-ecology-investigation": food_thread, "the-pendulum-question": pendulums, "the-population-crash": boom_crash,
    "waves-and-sound-investigation": salt_speaker, "what-keeps-satellites-in-orbit": orbiting, "light-and-shadows-investigation": sun_shadow,
}
