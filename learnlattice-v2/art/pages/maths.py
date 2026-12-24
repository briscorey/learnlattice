"""One picture for each maths page that opens on the resource hero. Drawn from the task: its shapes, its numbers, its story."""


def area_perimeter(a):                       # 12 tiles: a 12 by 1 strip and a 4 by 3 block
    s = 21
    for x0, y0, nx, ny, t in ((34, 48, 12, 1, "pink"), (110, 104, 4, 3, "green")):
        a.wash(rect(x0, y0, nx * s, ny * s), t)
        grid(a, x0, y0, nx * s, ny * s, nx, ny, "fine")
        a.accent(rect(x0 - 6, y0 - 6, nx * s + 12, ny * s + 12, 3), "red" if t == "pink" else "green", w="main")
    ground(a, 70, 250, 196)


def four_consecutive(a):                     # four towers, each one block taller
    for i, n in enumerate((3, 4, 5, 6)):
        for k in range(3):
            fill(a, rect(66 + i * 50, 182 - k * 24, 36, 23, 2), "blue", "fine", **SMALL)
        for k in range(3, n):
            with a.move("from", y=-34, o=0, dl=1 + k * .16 + i * .2, du=.45):
                fill(a, rect(66 + i * 50, 182 - k * 24, 36, 23, 2), "yellow", "fine", **SMALL)
    ground(a, 46, 274, 207)


def painting_cube(a):                        # a painted 3 by 3 by 3 cube with one corner cube taken out
    big_cube(a, 124, 208, 29, 3, "red")
    with a.move("from", x=-88, y=34, o=0, du=1):
        cube(a, 262, 116, 29, "red", "red", "red")
    a.accent(curve([(172, 96), (204, 66), (240, 72)]), "red")
    arrow(a, 232, 68, 243, 74, "red", "fine", 6)


def broken_calculator(a):
    card(a, 92, 26, 136, 186, "purple", 12)
    fill(a, rect(106, 40, 108, 34, 4), "green", dx=-2, dy=1.5)
    work = {(0, 0), (1, 1), (2, 3), (3, 3)}
    for r_ in range(4):
        for c in range(4):
            k = rect(106 + c * 28, 86 + r_ * 29, 23, 22, 4)
            if (r_, c) in work:
                fill(a, k, "yellow", "main", **SMALL)
            else:
                a.ink(k, w="hair", passes=1)
                a.accent(line(111 + c * 28, 91 + r_ * 29, 124 + c * 28, 103 + r_ * 29), "red", w="hair")
    a.ink(line(196.5, 155 + 1, 206.5, 155 + 1), w="fine"); a.ink(line(201.5, 151, 201.5, 161), w="fine")
    a.ink(line(196.5, 179, 206.5, 189), w="fine"); a.ink(line(196.5, 189, 206.5, 179), w="fine")


def prison(a):                               # 41 places in a circle; the 19th is the last one left
    n = 41
    for i in range(n):
        x, y = pol(160, 120, 92, -90 + 360 * i / n)
        if i == 18:
            fill(a, circle(x, y, 9), "green", "bold", **SMALL)
            tick(a, x, y, 4.5)
        else:
            a.ink(circle(x, y, 5), w="fine", passes=1)
            if i % 2:
                a.accent(line(x - 5, y - 5, x + 5, y + 5), "red")
    a.ink(arc(160, 120, 64, -84, -14), w="fine")
    p = pol(160, 120, 64, -14)
    a.ink(poly([(p[0] - 9, p[1] - 5), p, (p[0] + 4, p[1] - 10)]), w="fine")


def data_investigation(a):                   # a clipboard with a tally, and the dot plot it becomes
    card(a, 40, 44, 104, 160, "pink", 6)
    solid(a, rect(74, 34, 36, 18, 4), "slate", **SMALL)
    for r_, n in enumerate((4, 5, 3, 5)):
        y = 80 + r_ * 30
        for k in range(min(n, 4)):
            a.ink(line(62 + k * 9, y - 8, 61 + k * 9, y + 8), w="fine")
        if n == 5:
            a.accent(line(56, y + 6, 96, y - 6), "pink", w="main")
        a.ink(line(110, y, 130, y), w="hair")
    a.ink(line(168, 190, 292, 190))
    for i, n in enumerate((1, 3, 5, 6, 4, 2)):
        for k in range(n):
            fill(a, circle(181 + i * 19, 180 - k * 17, 7), "blue", "fine", **SMALL)


def newspaper(a, x, y, w=120, h=150, tone="slate"):
    card(a, x, y, w, h, tone, 2)
    a.wash(rect(x + 10, y + 10, w - 20, 14), "slate", dx=0, dy=0, j=.4)
    a.ink(line(x + 10, y + 32, x + w - 10, y + 32), w="fine")
    rows(a, x + 10, y + 44, w * .36, 9, 11)


def statistical_claims(a):                   # a headline about screens, and the phones that test it
    newspaper(a, 34, 40, 138, 156)
    bars(a, 100, 150, (26, 44, 70), 14, 5, ("pink",))
    card(a, 206, 52, 74, 136, "blue", 10)
    a.wash(rect(213, 66, 60, 98), "blue", dx=0, dy=0, j=.4, o=.7)
    a.ink(circle(243, 114, 23))
    a.ink(poly([(243, 98), (243, 114), (254, 121)]))
    a.ink(line(236, 177, 250, 177), w="fine")


def paper_folds(a):                          # 1, 2, 4, 8, 16 layers
    x = 44
    for i, n in enumerate((1, 2, 4, 8, 16)):
        w = 52 - i * 7
        for k in range(n):
            fill(a, poly([(x, 196 - k * 6.4), (x + w, 196 - k * 6.4), (x + w + 9, 188 - k * 6.4), (x + 9, 188 - k * 6.4)], closed=True) if k == n - 1 else rect(x, 193 - k * 6.4, w, 4.6), ("yellow", "blue")[k % 2], "hair" if k < n - 1 else "fine", **SMALL)
        x += w + 16
    a.accent(curve([(66, 176), (118, 170), (166, 150), (210, 118), (246, 76)]), "red", w="main")
    ground(a, 34, 288, 206)


def polygon_triangles(a):                    # a pentagon makes 3 triangles, a hexagon makes 4
    for cx, cy, r_, n, tones in ((92, 134, 56, 5, ("blue", "yellow", "pink")), (222, 122, 72, 6, ("blue", "yellow", "pink", "green"))):
        P = ngon(cx, cy, r_, n)
        for k in range(1, n - 1):
            a.wash(poly([P[0], P[k], P[k + 1]], closed=True), tones[k - 1], dx=-1, dy=1, j=.5)
            if k > 1:
                a.ink(line(*P[0], *P[k]), w="fine")
        a.ink(poly(P, closed=True), w="bold")
        for q in P:
            a.dot(*q, 2.6)
        a.dot(*P[0], 5, "red")


def number_pattern(a):                       # 4, 7, 10, 13: one start tile and three more each time
    for i in range(4):
        x = 46 + i * 62
        fill(a, circle(x + 16, 186, 7.5), "pink", "fine", **SMALL)
        for k in range(i + 1):
            with a.move("from", x=-62 if i else 0, o=0, dl=.9 + i * .5, du=.5):
                for c in range(3):
                    fill(a, circle(x + c * 16, 166 - k * 19, 7), "blue", "fine", **SMALL)
    ground(a, 36, 284, 204)


def claim_check(a):                          # a headline chart under a magnifying glass
    newspaper(a, 44, 34, 150, 172)
    axes(a, 108, 176, 74, 86)
    bars(a, 116, 175, (30, 38, 62), 14, 6, ("yellow",))
    with a.move("from", x=70, y=40, o=0, dl=1, du=1.1):
        a.paper(circle(214, 112, 46))
        bars(a, 184, 142, (46, 50, 56), 17, 5, ("yellow",))
        a.ink(line(174, 142, 254, 142), w="fine")
        magnifier(a, 214, 112, 46, 52)


def angle_proof(a):                          # the three angles of a triangle, moved to one straight line
    A, B, C = (62, 188), (262, 188), (126, 62)
    a.accent(line(40, 62, 284, 62), "purple", w="main")
    for P, s0, s1, t in ((A, -63, 0, "blue"), (B, 180, 223, "green"), (C, 117, 43, "yellow"), (C, 180, 117, "blue"), (C, 43, 0, "green")):
        r_ = 30
        a.wash(poly([P] + pts(arc(P[0], P[1], r_, s0, s1), 3), closed=True), t, dx=0, dy=0, j=.3)
        a.ink(arc(P[0], P[1], r_, s0, s1), w="fine")
    a.ink(poly([A, B, C], closed=True), w="bold")
    for y in (62, 188):
        a.ink(poly([(196, y - 6), (204, y), (196, y + 6)]), w="fine")


def starting_number(a):                      # y = 2x + 1, 2x + 5, 2x - 3: same slope, three starts
    X, Y, u = 92, 170, 13
    axes(a, X, 214, 196, 192); a.ink(line(60, Y, 290, Y), w="hair")
    for c, t in ((5, "pink"), (1, "blue"), (-3, "green")):
        x1 = (10.6 - c) / 2
        with a.move("trace", dl=1 + (5 - c) * .12, du=1):
            a.accent(line(X, Y - c * u, X + x1 * 2 * u, Y - (2 * x1 + c) * u), t, w="bold")
        a.dot(X, Y - c * u, 5.5, t)
        for k in range(1, int(x1) + 1):
            a.dot(X + k * 2 * u, Y - (2 * k + c) * u, 3, t)


def place_value(a):                          # one flat, one rod, one unit
    fill(a, rect(36, 62, 120, 120), "blue"); grid(a, 36, 62, 120, 120, 10, 10)
    fill(a, rect(178, 62, 13, 120), "green", dx=-2); grid(a, 178, 62, 13, 120, 1, 10)
    fill(a, rect(214, 169, 13, 13), "pink", **SMALL)
    magnifier(a, 236, 128, 32, 48)
    ground(a, 30, 210, 194)


def school_survey(a):
    fill(a, circle(98, 120, 62), "yellow")
    a.wash(poly([(98, 120)] + pts(arc(98, 120, 62, -90, 36), 4), closed=True), "pink", dx=0, dy=0, j=.3)
    a.wash(poly([(98, 120)] + pts(arc(98, 120, 62, 36, 140), 4), closed=True), "blue", dx=0, dy=0, j=.3)
    for g in (-90, 36, 140):
        a.ink(line(98, 120, *pol(98, 120, 62, g)))
    card(a, 190, 48, 92, 140, "blue", 5)
    for i in range(4):
        a.ink(rect(202, 66 + i * 28, 14, 14, 2), w="fine")
        rows(a, 226, 69 + i * 28, 42, 2, 9)
    for i in (0, 1, 3):
        tick(a, 210, 72 + i * 28, 7)


def honeycomb(a):
    r_ = 25; w = r_ * math.sqrt(3)
    for row, n, off in ((0, 4, 0), (1, 5, -.5), (2, 4, 0), (3, 3, .5)):
        for i in range(n):
            x, y = 82 + (i + off) * w, 58 + row * r_ * 1.5
            if (row, i) not in ((0, 3),):
                fill(a, poly(ngon(x, y, r_, 6), closed=True), ("yellow", "amber")[(row + i) % 2], dx=-1.5, dy=1.5, j=.4)
    with a.group("art-float"):
        for d in (-1, 1):
            a.wash(ellipse(270 + d * 7, 66, 8, 15, d * 24), "blue", dx=0, dy=0, j=.3)
            a.ink(ellipse(270 + d * 7, 66, 8, 15, d * 24), w="fine", passes=1)
        solid(a, ellipse(270, 86, 20, 13), "yellow", **SMALL)
        for k in (-7, 1, 9):
            a.ink(line(270 + k, 75, 270 + k, 97), w="main")
        a.ink(line(250, 86, 243, 86), w="fine")
        a.ink(curve([(287, 78), (294, 70), (298, 72)]), w="fine")


def interest_race(a):                        # simple interest is a line, compound interest a curve
    axes(a, 48, 202, 240, 168)
    for i in range(6):
        x = 74 + i * 38
        coins(a, x - 8, 201, 3 + round(i * .8), 8.5, "slate")
        coins(a, x + 11, 201, round(3 * 1.33 ** i), 8.5, "yellow")
    with a.move("trace", dl=1.1, du=1.8):
        a.accent(curve([(85 + i * 38, 172 - 18 * (1.33 ** i - 1)) for i in range(6)]), "red", w="main")


def body_motion(a):                          # a running shoe, a stopwatch and lanes on the track
    for i in range(4):
        a.accent(line(24, 178 + i * 14, 296, 178 + i * 14), "orange")
    sole = [(48, 160), (58, 168), (120, 170), (182, 168), (196, 158)]
    up = [(52, 158), (50, 128), (62, 104), (84, 108), (100, 116), (128, 134), (160, 142), (192, 150), (196, 160)]
    with a.move("from", x=-40, dl=1, du=.9):
        solid(a, curve(up + [(120, 164)], closed=True), "blue", "bold")
        a.ink(curve(sole))
        for k in range(4):
            a.ink(line(98 + k * 13, 121 + k * 6, 90 + k * 13, 134 + k * 5), w="fine")
        a.accent(curve([(66, 150), (96, 146), (118, 152)]), "pink", w="main")
    stopwatch(a, 236, 92, 40, 20)
    for y, x in ((112, 22), (130, 14), (148, 22)):
        a.ink(line(x, y, x + 20, y), w="fine")


def circle_string(a):                        # the string round a circle is three diameters and a bit more
    d = 74
    fill(a, circle(160, 82, d / 2), "blue", "bold")
    a.accent(circle(160, 82, d / 2 + 6), "pink", w="main")
    a.ink(line(160 - d / 2, 82, 160 + d / 2, 82), w="fine"); a.dot(160, 82, 2.6)
    x0 = 160 - math.pi * d / 2
    with a.move("trace", dl=.9, du=1.5):
        a.accent(line(x0, 160, x0 + math.pi * d, 160), "pink", w="bold")
    for k in range(3):
        with a.move("from", y=-92, o=0, dl=1.6 + k * .4, du=.5):
            fill(a, rect(x0 + k * d, 174, d, 13), "blue", "fine", **SMALL)
    with a.move("from", s=.1, o=0, at=(x0 + 3 * d, 180), dl=2.9, du=.5):
        a.wash(rect(x0 + 3 * d, 174, .1416 * d, 13), "yellow", dx=0, dy=0, j=.3); a.ink(rect(x0 + 3 * d, 174, .1416 * d, 13), w="fine")


def golden(a):                               # golden rectangle and its spiral, beside a sunflower
    x, y, w, h = 30, 62, 178, 110
    a.wash(rect(x, y, w, h), "yellow", o=.7)
    a.ink(rect(x, y, w, h), w="bold")
    sq = []
    X, Y, W, H, k = x, y, w, h, 0
    while k < 6:
        s = min(W, H)
        if k % 4 == 0: sq.append((X + s, Y + H, s, 180, 270)); X += s; W -= s; a.ink(line(X, Y, X, Y + H), w="fine")
        elif k % 4 == 1: sq.append((X, Y + s, s, 270, 360)); Y += s; H -= s; a.ink(line(X, Y, X + W, Y), w="fine")
        elif k % 4 == 2: sq.append((X + W - s, Y, s, 0, 90)); W -= s; a.ink(line(X + W, Y, X + W, Y + H), w="fine")
        else: sq.append((X + s, Y + H - s, s, 90, 180)); H -= s; a.ink(line(X, Y + H, X + W, Y + H), w="fine")
        k += 1
    t0 = 1
    for cx, cy, s, g0, g1 in sq:
        with a.move("trace", dl=t0, du=max(.12, s / 130), e="linear"):
            a.accent(arc(cx, cy, s, g0, g1), "red", w="main")
        t0 += max(.12, s / 130)
    a.ink(curve([(256, 214), (260, 180), (256, 148)]))
    leaf(a, 259, 186, 26, -30)
    for i in range(13):
        leaf(a, *pol(256, 108, 20, i * 360 / 13), 20, i * 360 / 13, "amber")
    solid(a, circle(256, 108, 21), "brown")
    for i in range(1, 26):
        a.dot(*pol(256, 108, 3.6 * math.sqrt(i), i * 137.5), 1.3)


def match(a, x1, y1, x2, y2):
    a.accent(line(x1, y1, x2, y2), "amber", w=4)
    a.dot(x1, y1, 3.6, "red")


def matchsticks(a):                          # 1, 2, 3 triangles in a row: 3, 5, 7 sticks
    s = 56; h = s * .866
    for n, x, y in ((1, 40, 92), (2, 142, 92), (3, 88, 200)):
        g = 1.25 if n == 3 else 1
        S, Hh = s * g, h * g
        for t in range(n):
            l = x + t * S / 2
            up = t % 2 == 0
            b, u = (y, y - Hh)
            P = [(l, b), (l + S, b), (l + S / 2, u)] if up else [(l, u), (l + S, u), (l + S / 2, b)]
            if t == 0:
                match(a, P[0][0] + 2, P[0][1] - 3, P[2][0] - 2, P[2][1] + 4)
            match(a, P[2][0] + 2, P[2][1] + (4 if up else -4), P[1][0] - 2, P[1][1] - (3 if up else -3))
            match(a, P[1][0] - 5, P[1][1], P[0][0] + 5, P[0][1])
    spark(a, (262, 128, 6), (284, 146, 4))


def burger(a, x, y, s=1):
    solid(a, path("M%g %g Q%g %g %g %g Q%g %g %g %g Z" % (x - 25 * s, y - 18 * s, x - 24 * s, y - 40 * s, x, y - 40 * s, x + 24 * s, y - 40 * s, x + 25 * s, y - 18 * s)), "amber", dx=-1.5, dy=1.2)
    a.accent(wave(x - 27 * s, x + 27 * s, y - 15 * s, 2.5 * s, 13 * s), "green", w="main")
    fill(a, rect(x - 25 * s, y - 12 * s, 50 * s, 6 * s, 2), "brown", "fine", **SMALL)
    fill(a, rect(x - 24 * s, y - 6 * s, 48 * s, 8 * s, 3), "amber", "fine", **SMALL)
    for dx, dy in ((-10, -32), (2, -35), (12, -30)):
        a.dot(x + dx * s, y + dy * s, 1.2)


def drink(a, x, y, s=1):
    fill(a, poly([(x - 13 * s, y - 38 * s), (x + 13 * s, y - 38 * s), (x + 9 * s, y), (x - 9 * s, y)], closed=True), "pink", dx=-1.5, dy=1.2)
    a.ink(line(x - 16 * s, y - 38 * s, x + 16 * s, y - 38 * s)); a.ink(poly([(x + 2 * s, y - 38 * s), (x + 6 * s, y - 56 * s), (x + 15 * s, y - 59 * s)]), w="fine")


def burgers(a):                              # one burger and two drinks; two burgers and one drink
    burger(a, 72, 100); drink(a, 134, 101); drink(a, 178, 101)
    ground(a, 34, 216, 106); coins(a, 258, 104, 5, 15)
    burger(a, 72, 204); burger(a, 136, 204); drink(a, 186, 205)
    ground(a, 34, 216, 210); coins(a, 258, 208, 6, 15)


def streaming(a):                            # a screen, its plug and a meter that keeps turning
    card(a, 40, 46, 150, 100, "purple", 8)
    a.wash(rect(50, 56, 130, 80), "blue", dx=0, dy=0, j=.4)
    solid(a, poly([(104, 76), (104, 116), (138, 96)], closed=True), "pink", "bold", **SMALL)
    a.ink(poly([(100, 158), (94, 172), (136, 172), (130, 158)]), w="main")
    a.ink(curve([(196, 120), (216, 132), (208, 168), (232, 186), (250, 170)]))
    a.paper(circle(256, 104, 36)); a.wash(poly([(256, 104)] + pts(arc(256, 104, 28, -180, -40), 4), closed=True), "yellow", dx=0, dy=0, j=.3)
    a.ink(circle(256, 104, 36), w="bold")
    for i in range(7):
        p, q = pol(256, 104, 30, -180 + 30 * i), pol(256, 104, 24, -180 + 30 * i)
        a.ink(line(*p, *q), w="fine", passes=1)
    a.ink(line(256, 104, *pol(256, 104, 24, -40))); a.dot(256, 104, 3)
    fill(a, rect(242, 150, 28, 18, 3), "slate", "fine", **SMALL)
    ground(a, 40, 200, 206)


def school_map(a):
    P = [(34, 54), (98, 40), (162, 54), (226, 40), (226, 176), (162, 190), (98, 176), (34, 190)]
    a.wash(poly(P, closed=True), "green", dx=5, dy=5, under=True); a.paper(poly(P, closed=True))
    a.ink(poly(P, closed=True), w="bold")
    for i, j in ((1, 6), (2, 5)):
        a.ink(line(*P[i], *P[j]), w="hair")
    fill(a, poly([(50, 78), (86, 70), (86, 112), (50, 120)], closed=True), "orange", "fine", **SMALL)
    fill(a, poly([(112, 70), (150, 78), (150, 104), (112, 96)], closed=True), "blue", "fine", **SMALL)
    a.wash(ellipse(193, 142, 23, 17), "green", dx=0, dy=0); a.ink(ellipse(193, 142, 23, 17), w="fine")
    a.accent(curve([(86, 100), (104, 132), (130, 138), (168, 142)]), "red", w="main")
    x, y = 270, 84
    solid(a, poly([(x, y - 34), (x + 8, y), (x, y + 34), (x - 8, y)], closed=True), "red", **SMALL)
    a.ink(line(x - 24, y, x + 24, y), w="fine")
    fill(a, poly(rot([(212, 196), (300, 196), (300, 214), (212, 214)], -14, 256, 205), closed=True), "yellow", dx=-1.5, dy=1.2)
    for i in range(1, 9):
        p = rot([(212 + i * 10, 196), (212 + i * 10, 203)], -14, 256, 205); a.ink(line(*p[0], *p[1]), w="hair", passes=1)


def spread(a):                               # one infects two, two infect four
    rows_ = [[(160, 40)], [(100, 92), (220, 92)], [(66, 144), (130, 144), (190, 144), (254, 144)]]
    rows_.append([(44 + i * 33, 196) for i in range(8)])
    for r_ in range(3):
        for i, p in enumerate(rows_[r_]):
            for k in (0, 1):
                q = rows_[r_ + 1][2 * i + k]; a.ink(line(*p, *q), w="fine")
    for r_, (rad, t) in enumerate(((17, "red"), (14, "orange"), (12, "amber"), (10, "yellow"))):
        with a.move("from", y=-14, o=0, dl=.7 + r_ * .5, du=.4):
            for p in rows_[r_]:
                solid(a, circle(*p, rad), t, **SMALL)


def bridges(a):                              # Konigsberg: two islands, two banks, seven bridges
    a.wash(curve([(14, 96), (80, 84), (150, 74), (230, 60), (306, 40), (306, 196), (230, 176), (150, 160), (80, 150), (14, 142)], closed=True), "blue", dx=0, dy=0)
    a.ink(curve([(14, 96), (80, 84), (150, 74), (230, 60), (306, 40)])); a.ink(curve([(14, 142), (80, 150), (150, 160), (230, 176), (306, 196)]))
    solid(a, ellipse(112, 118, 44, 17), "green"); solid(a, ellipse(240, 118, 48, 30), "green")

    def br(x1, y1, x2, y2):
        dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy); nx, ny = -dy / L * 5, dx / L * 5
        solid(a, poly([(x1 + nx, y1 + ny), (x2 + nx, y2 + ny), (x2 - nx, y2 - ny), (x1 - nx, y1 - ny)], closed=True), "brown", "fine", **SMALL)
    for b in ((90, 76, 92, 106), (128, 70, 130, 106), (90, 130, 88, 158), (128, 132, 130, 164), (240, 50, 240, 92), (240, 144, 240, 186), (152, 118, 196, 118)):
        br(*b)


def pizza(a, x, y, r_, cuts):
    solid(a, circle(x, y, r_), "amber", "bold", **SMALL)
    a.wash(circle(x, y, r_ - 6), "yellow", dx=0, dy=0, j=.3); a.ink(circle(x, y, r_ - 6), w="hair", passes=1)
    for g in cuts:
        a.ink(line(x, y, *pol(x, y, r_, g)))
    for g, q in ((20, .5), (140, .55), (260, .45), (320, .7), (80, .7), (200, .72)):
        a.dot(*pol(x, y, r_ * q, g), 3.2, "red")


def fair_pizza(a):                           # three plates for two pizzas, two plates for one pizza
    pizza(a, 62, 74, 34, (-90, 30, 150)); pizza(a, 138, 74, 34, (-90, 30, 150))
    pizza(a, 252, 74, 34, (-90, 90))
    for x in (46, 100, 154):
        a.ink(ellipse(x, 172, 23, 9)); a.ink(ellipse(x, 172, 14, 5), w="hair")
    for x in (228, 278):
        a.ink(ellipse(x, 172, 23, 9)); a.ink(ellipse(x, 172, 14, 5), w="hair")
    a.accent(line(196, 40, 196, 196), "purple")
    for x in (46, 100, 154):
        arrow(a, x, 126, x, 152, "red", "fine", 6)
    for x in (228, 278):
        arrow(a, x, 126, x, 152, "red", "fine", 6)


def growing_squares(a):                      # each new L adds 3, 5, 7, 9 tiles
    s = 31; x0, y0 = 82, 200
    T = ("red", "yellow", "green", "blue", "purple")
    for n in range(5):
        with a.move("from", x=12 if n else 0, y=-12 if n else 0, o=0, dl=.5 + n * .45, du=.45):
            for i in range(5):
                for j in range(5):
                    if max(i, j) == n:
                        fill(a, rect(x0 + i * s, y0 - (j + 1) * s, s - 2, s - 2, 2), T[n], "fine", **SMALL)
    arrow(a, 246, 50, 268, 28, None, "main")


def heat_island(a):
    a.wash(rect(20, 200, 138, 14), "slate", dx=0, dy=0); a.wash(rect(162, 200, 138, 14), "green", dx=0, dy=0)
    tower(a, 48, 200, 36, 104, "slate", 2, 5); tower(a, 92, 200, 34, 74, "orange", 2, 3)
    thermo(a, 136, 186, 116, .84, "red"); thermo(a, 188, 186, 116, .42, "blue")
    tree(a, 246, 200, 96); grass(a, 208, 292, 200, 9, 9)
    a.ink(line(18, 200, 302, 200)); sun(a, 268, 44, 16)


def districts(a):                            # 6 blue in 10 voters, but the borders decide the seats
    s = 24; x0, y0 = 40, 38
    red = {(0, 0), (1, 0), (2, 0), (5, 0), (6, 0), (0, 1), (3, 1), (6, 1), (9, 1), (1, 2), (4, 2), (7, 2), (9, 2), (2, 3), (3, 3), (8, 3), (0, 4), (4, 4), (6, 4), (1, 5), (5, 5), (8, 5), (9, 5), (2, 5)}
    for i in range(10):
        for j in range(6):
            a.dot(x0 + 12 + i * s, y0 + 12 + j * s, 6.5, "red" if (i, j) in red else "blue")
    a.ink(rect(x0, y0, 10 * s, 6 * s, 3), w="bold")

    def g(*c):
        return poly([(x0 + p * s, y0 + q * s) for p, q in c])
    a.ink(g((3, 0), (3, 1), (2, 1), (2, 3), (4, 3), (4, 4), (0, 4))); a.ink(g((7, 0), (7, 2), (5, 2), (5, 5), (3, 5), (3, 6)))
    a.ink(g((10, 3), (8, 3), (8, 2), (7, 2))); a.ink(g((5, 3), (7, 3), (7, 5), (9, 5), (9, 6)))
    ground(a, 60, 260, 204)


def line_walk(a):                            # three steps right, then five steps left
    y = 170
    a.ink(line(22, y, 298, y), w="bold")
    for i in range(-5, 6):
        a.ink(line(160 + i * 25, y - (9 if i == 0 else 6), 160 + i * 25, y + (9 if i == 0 else 6)), w="fine")
    a.dot(160, y, 5, "purple")
    for i in range(3):
        with a.move("trace", dl=.9 + i * .28, du=.28):
            a.accent(arc(172.5 + i * 25, y - 12, 12.5, 180, 360), "blue", w="main")
    with a.move("trace", dl=1.7, du=.2):
        arrow(a, 233, 146, 235, 156, "blue", "main", 7)
    for i in range(5):
        with a.move("trace", dl=2.1 + i * .28, du=.28):
            a.accent(arc(222.5 - i * 25, y - 44, 12.5, 360, 180), "pink", w="main")
    with a.move("trace", dl=3.5, du=.2):
        arrow(a, 111, 114, 110, 125, "pink", "main", 7)
    with a.move("from", s=.1, o=0, at=(110, y), dl=3.6, du=.35):
        a.dot(160 - 50, y, 6, "pink")
    for i in range(4):
        x, yy = 60 + i * 34, 70 - (i % 2) * 24
        fill(a, ellipse(x, yy, 13, 6.5), "yellow", "fine", **SMALL); fill(a, ellipse(x - 19, yy, 5, 5), "yellow", "fine", **SMALL)


def root_two(a):                             # the diagonal of a unit square, swung down to the number line
    u = 96; x, y = 70, 178
    a.wash(rect(x, y - u, u, u), "blue"); a.ink(rect(x, y - u, u, u), w="bold")
    a.accent(line(x, y, x + u, y - u), "red", w="bold")
    with a.move("trace", dl=1, du=1.3):
        a.accent(arc(x, y, u * 1.4142, -45, 0), "red")
    a.ink(line(40, y, 292, y), w="main")
    for k in (0, 1, 2):
        a.ink(line(x + k * u, y - 6, x + k * u, y + 8), w="fine")
    with a.move("from", s=.1, o=0, at=(x + u * 1.4142, y), dl=2.2, du=.35):
        a.dot(x + u * 1.4142, y, 6, "red")
    spark(a, (x + u * 1.4142 + 18, y - 26, 6), (238, 128, 4))


def bottle(a, x, y, h=84, tone="blue"):
    w = h * .19
    P = [(x - w * .38, y - h), (x - w * .4, y - h * .84), (x - w, y - h * .66), (x - w, y), (x + w, y), (x + w, y - h * .66), (x + w * .4, y - h * .84), (x + w * .38, y - h)]
    fill(a, poly(P, closed=True), tone, dx=-1.6, dy=1.4)
    solid(a, rect(x - w * .5, y - h - 8, w, 9, 2), "red", "fine", **SMALL)
    a.ink(line(x - w, y - h * .45, x + w, y - h * .45), w="hair"); a.ink(line(x - w, y - h * .2, x + w, y - h * .2), w="hair")
    a.hl(line(x - w * .55, y - h * .6, x - w * .55, y - h * .1), w="fine")


def plastic_audit(a):
    bottle(a, 60, 200, 100); bottle(a, 100, 200, 80, "teal")
    fill(a, poly([(130, 200), (126, 132), (176, 132), (172, 200)], closed=True), "pink"); a.ink(arc(151, 132, 13, 180, 360))
    card(a, 206, 44, 82, 154, "yellow", 4)
    for r_, n in enumerate((5, 4, 5, 2)):
        yy = 68 + r_ * 32
        for k in range(min(4, n)):
            a.ink(line(224 + k * 10, yy - 8, 223 + k * 10, yy + 8), w="fine")
        if n == 5:
            a.accent(line(217, yy + 6, 262, yy - 6), "pink", w="main")
    ground(a, 34, 196, 208)


def ruler_drop(a):                           # a ruler falling between a finger and a thumb
    with a.move("from", y=-26, dl=1.3, du=.45, e="cubic-bezier(.5,0,.9,.5)"):
        fill(a, rect(146, 14, 28, 142, 2), "yellow", "bold")
        for i in range(1, 14):
            a.ink(line(146, 14 + i * 10.2, 146 + (12 if i % 5 == 0 else 7), 14 + i * 10.2), w="hair", passes=1)
    solid(a, path("M122 224 L118 196 Q104 178 106 150 Q108 134 118 134 Q129 134 129 150 Q130 170 146 178 L174 178 Q190 170 191 146 Q192 128 203 128 Q214 130 214 148 Q214 180 200 198 L196 224 Z"), "orange", "bold")
    a.ink(curve([(146, 178), (158, 184), (174, 178)])); a.ink(line(112, 224, 206, 224), w="bold")
    for x in (200, 214):
        arrow(a, x + 10, 40, x + 10, 74, None, "fine", 7)


def scaling(a):                              # double every edge and eight small boxes fit inside
    cube(a, 74, 196, 42, "yellow", "yellow", "yellow", "bold")
    with a.move("from", s=.5, at=(212, 208), dl=1, du=1.1):
        big_cube(a, 212, 208, 42, 2, "blue")
    arrow(a, 112, 150, 138, 142, "red")


def shadow_stick(a):                         # Eratosthenes: parallel rays, one stick with a shadow and one without
    R, cx, cy = 210, 150, 288
    a.wash(poly(pts(arc(cx, cy, R, -128, -52), 6) + [(262, 226), (38, 226)], closed=True), "blue", dx=0, dy=0, o=.7)
    a.wash(curve([pol(cx, cy, R, -106), pol(cx, cy, R, -92), pol(cx, cy, R, -78), pol(cx, cy, R - 36, -84), pol(cx, cy, R - 42, -100)], closed=True), "amber", dx=0, dy=0)
    a.ink(arc(cx, cy, R, -128, -52), w="bold")
    for g, h in ((-90, 40), (-68, 40)):
        p, q = pol(cx, cy, R, g), pol(cx, cy, R + h, g); a.ink(line(*p, *q), w="bold")
    p = pol(cx, cy, R, -68); a.accent(line(p[0], p[1], p[0] + 17, p[1] + 9), "slate", w=5)
    for x in (110, 150, 190, 230, 270):
        a.accent(line(x, 14, x, 60 if x in (150,) else 58), "amber")
    q = pol(cx, cy, R + 40, -68); a.accent(line(q[0], 14, q[0], q[1]), "amber", w="main")
    a.ink(line(cx, cy - R, cx, 224), w="hair"); a.ink(line(*pol(cx, cy, R, -68), *pol(cx, cy, 72, -68)), w="hair")
    a.accent(arc(cx, cy, 110, -90, -68), "red", w="main")


def sleep(a):
    a.wash(path("M96 40 Q60 62 66 106 Q74 150 122 150 Q88 132 88 96 Q88 60 96 40 Z"), "yellow"); a.ink(path("M96 40 Q60 62 66 106 Q74 150 122 150 Q88 132 88 96 Q88 60 96 40 Z"), w="bold")
    for x, y, r_ in ((130, 58, 7), (146, 96, 5), (44, 60, 5)):
        star(a, x, y, r_, "yellow")
    axes(a, 158, 196, 126, 140)
    bars(a, 168, 195, (26, 54, 98, 112, 72, 30), 13, 5, ("indigo",))
    solid(a, rect(38, 176, 96, 22, 8), "blue"); solid(a, rect(42, 162, 36, 18, 7), "pink", "fine", **SMALL)
    ground(a, 30, 146, 208)


def cup_tower(a):
    def cup(x, y, s=1):
        solid(a, poly([(x - 11, y - 30), (x + 11, y - 30), (x + 16, y), (x - 16, y)], closed=True), "red", dx=-1.6, dy=1.2)
        a.ink(line(x - 14, y - 5, x + 14, y - 5), w="hair")
    for r_, n in enumerate((5, 4, 3)):
        for i in range(n):
            cup(66 + i * 36 + r_ * 18, 200 - r_ * 31)
    with a.group("art-sway", origin=(140, 107)):
        for i in range(2):
            cup(124 + i * 35, 107)
        cup(143, 76)
    for d in (0, 10):
        a.ink(curve([(186 + d, 44), (194 + d, 58), (190 + d, 74)]), w="fine")
    ground(a, 34, 250, 206)
    fill(a, rect(262, 56, 16, 148), "yellow", "fine", **SMALL)
    for i in range(1, 12):
        a.ink(line(262, 56 + i * 12.3, 269, 56 + i * 12.3), w="hair", passes=1)


def photo(a, x, y, w, h, tone):
    card(a, x, y, w, h, tone, 3)
    a.wash(rect(x + 5, y + 5, w - 10, h - 10), "blue", dx=0, dy=0, j=.4, o=.6)
    a.wash(poly([(x + 6, y + h - 6), (x + w * .36, y + h * .34), (x + w * .56, y + h * .66), (x + w * .7, y + h * .5), (x + w - 6, y + h - 6)], closed=True), "green", dx=0, dy=0, j=.4)
    a.ink(poly([(x + 6, y + h - 8), (x + w * .36, y + h * .34), (x + w * .56, y + h * .66), (x + w * .7, y + h * .5), (x + w - 6, y + h - 8)]), w="fine")
    a.wash(ellipse(x + w * .78, y + h * .26, w * .075, h * .1), "yellow", dx=0, dy=0, j=.3); a.ink(ellipse(x + w * .78, y + h * .26, w * .075, h * .1), w="fine")


def stretched_photo(a):                      # 4 : 3 pulled out to 16 : 9
    photo(a, 28, 42, 92, 69, "green")
    with a.move("from", sx=.72, at=(128, 214), dl=1.1, du=1.1):
        photo(a, 128, 124, 160, 90, "red")
    arrow(a, 84, 130, 112, 152, None, "main")
    cross(a, 278, 104, 9); tick(a, 140, 60, 10)


def ticket_price(a):                         # income climbs, peaks and falls as the price goes up
    axes(a, 42, 200, 170, 150)
    a.wash(curve([(48, 198), (74, 130), (100, 88), (124, 74), (150, 88), (176, 132), (202, 198)], closed=True), "pink", dx=0, dy=0, o=.6)
    with a.move("trace", dl=.9, du=1.7):
        a.accent(curve([(46, 198), (74, 128), (100, 86), (124, 74), (150, 86), (176, 130), (204, 198)]), "pink", w="bold")
    with a.move("from", y=-20, o=0, dl=2.4, du=.5):
        a.dot(124, 74, 6.5, "purple"); a.accent(line(124, 82, 124, 198), "purple")
    T = rot([(196, 66), (286, 66), (286, 110), (196, 110)], -12, 240, 88)
    a.wash(poly(T, closed=True), "yellow", dx=5, dy=5, under=True); a.paper(poly(T, closed=True)); a.ink(poly(T, closed=True), w="bold")
    p = rot([(262, 68), (262, 108)], -12, 240, 88)
    for i in range(5):
        k = [(p[0][0] + (p[1][0] - p[0][0]) * (i + z) / 5, p[0][1] + (p[1][1] - p[0][1]) * (i + z) / 5) for z in (.2, .7)]
        a.ink(line(*k[0], *k[1]), w="fine", passes=1)
    star(a, 228, 92, 13, "yellow")


def water_tank(a):                           # ten seconds of water, and a long way still to go
    with a.move("from", sy=.12, at=(120, 202), dl=1, du=3, e="linear"):
        a.wash(rect(52, 176, 136, 26), "blue", dx=0, dy=0); a.accent(wave(52, 188, 176, 2.5, 34), "blue", w="main")
    a.ink(poly([(50, 88), (50, 204), (190, 204), (190, 88)]), w="bold")
    for i in range(1, 7):
        a.ink(line(178, 204 - i * 16, 188, 204 - i * 16), w="hair", passes=1)
    fill(a, path("M20 40 L98 40 Q112 40 112 54 L112 66 L98 66 L98 56 L20 56 Z"), "slate", dx=-2, dy=1.5)
    a.ink(line(60, 40, 60, 28)); a.ink(line(46, 27, 74, 27))
    a.accent(line(103, 70, 103, 172), "blue", w="main"); a.accent(line(108, 70, 108, 172), "blue", w="fine")
    stopwatch(a, 250, 124, 38, -30)


def money_plant(a):                          # interest that earns its own interest: a plant that grows faster each year
    ground(a, 30, 290, 206)
    for i, (x, h, n) in enumerate(((62, 34, 1), (116, 56, 1), (180, 92, 2))):
        coins(a, x, 206, 1, 14)
        with a.move("from", s=.1, o=0, at=(x, 200), dl=.8 + i * .4, du=.6):
            plant(a, x, 200, h, n)
            coin(a, x, 200 - h - 6, 9, "yellow", 1)
    coins(a, 256, 206, 1, 17)
    with a.move("from", s=.1, o=0, at=(256, 200), dl=2, du=1):
        plant(a, 256, 200, 142, 2, L=30)
        for dx, dy in ((0, -148), (-24, -120), (24, -116), (-28, -84), (28, -78)):
            coin(a, 256 + dx, 200 + dy, 10, "yellow", 1)


def area_model(a):                           # 3(x + 5): three rows of x, and three rows of five
    x, y, u = 52, 72, 26
    fill(a, rect(x, y, 92, 3 * u), "blue", "bold")
    with a.move("from", x=34, o=0, dl=1, du=.8):
        fill(a, rect(x + 92, y, 5 * u, 3 * u), "yellow", "bold")
        grid(a, x + 92, y, 5 * u, 3 * u, 5, 3)
    for j in (1, 2):
        a.ink(line(x, y + j * u, x + 92, y + j * u), w="hair")
    for x0, x1, t in ((x, x + 90, "blue"), (x + 94, x + 92 + 5 * u, "amber")):
        a.accent(poly([(x0, 60), (x0, 52), (x1, 52), (x1, 60)]), t, w="main")
    a.accent(poly([(42, y), (34, y), (34, y + 3 * u), (42, y + 3 * u)]), "pink", w="main")
    ground(a, 60, 270, 178)


def pack_brackets(a):                        # 6x + 15 packed back into one rectangle
    for i in range(2):
        for j in range(3):
            fill(a, poly(rot([(30 + i * 44, 34 + j * 20), (68 + i * 44, 34 + j * 20), (68 + i * 44, 48 + j * 20), (30 + i * 44, 48 + j * 20)], (-14, 9, -5)[j], 70, 60), closed=True), "blue", "fine", **SMALL)
    for i in range(15):
        x, y = 150 + (i % 5) * 24 + (i * 7 % 5), 36 + (i // 5) * 22 + (i * 5 % 7)
        fill(a, poly(rot([(x, y), (x + 14, y), (x + 14, y + 14), (x, y + 14)], (i * 37 % 30) - 15, x + 7, y + 7), closed=True), "yellow", "hair", **SMALL)
    arrow(a, 160, 104, 160, 130, "pink")
    u = 20
    fill(a, rect(56, 142, 116, 3 * u), "blue", "bold"); fill(a, rect(172, 142, 5 * u, 3 * u), "yellow", "bold")
    a.ink(line(114, 142, 114, 202), w="fine"); grid(a, 172, 142, 5 * u, 3 * u, 5, 3)
    for j in (1, 2):
        a.ink(line(56, 142 + j * u, 172, 142 + j * u), w="hair")


def hundred_grid(a):                         # 35 out of 100, and its place on the number line
    s = 14.4; x, y = 88, 22
    a.wash(rect(x, y, 10 * s, 3 * s), "pink", dx=0, dy=0, j=.4); a.wash(rect(x, y + 3 * s, 5 * s, s), "pink", dx=0, dy=0, j=.4)
    grid(a, x, y, 10 * s, 10 * s, 10, 10); a.ink(rect(x, y, 10 * s, 10 * s), w="bold")
    a.ink(line(48, 200, 272, 200))
    for i in range(11):
        a.ink(line(54 + i * 21.2, 200 - (8 if i % 5 == 0 else 5), 54 + i * 21.2, 200 + (8 if i % 5 == 0 else 5)), w="fine", passes=1)
    with a.move("trace", dl=1.1, du=1.2, e="linear"):
        a.accent(line(54, 200, 54 + 3.5 * 21.2, 200), "pink", w="bold")
    with a.move("from", x=-3.5 * 21.2, dl=1.1, du=1.2, e="linear"):
        a.dot(54 + 3.5 * 21.2, 200, 6.5, "pink")


def index_blocks(a):                         # three 2s and four 2s in one chain of seven
    s = 28
    for i in range(3):
        fill(a, rect(40 + i * (s + 4), 60, s, s, 4), "purple", "main", **SMALL)
    for i in range(4):
        fill(a, rect(154 + i * (s + 4), 60, s, s, 4), "yellow", "main", **SMALL)
    a.ink(line(137, 69, 147, 79), w="fine"); a.ink(line(137, 79, 147, 69), w="fine")
    arrow(a, 160, 104, 160, 130, "pink")
    for i in range(7):
        x = 48 + i * (s + 4)
        with a.move("from", x=-8 if i < 3 else 10, y=-86, o=0, dl=1 + (i >= 3) * .7, du=.8):
            fill(a, rect(x, 146, s, s, 4), "purple" if i < 3 else "yellow", "main", **SMALL)
            if i:
                a.ink(line(x - 4, 160, x, 160), w="main")
    a.accent(poly([(48, 184), (48, 192), (268, 192), (268, 184)]), "pink", w="main")


def shark_icecream(a):                       # both go up in summer: correlation, not cause
    axes(a, 40, 156, 168, 122)
    P = [(56, 142), (72, 128), (84, 134), (98, 112), (112, 118), (126, 96), (140, 102), (154, 78), (168, 82), (186, 56)]
    with a.move("trace", dl=1.1, du=1.1):
        a.accent(line(48, 148, 198, 52), "pink", w="main")
    for p in P:
        a.dot(*p, 4.2, "blue")
    fill(a, poly([(236, 84), (276, 84), (256, 142)], closed=True), "amber"); a.ink(line(246, 110, 266, 92), w="hair"); a.ink(line(262, 118, 246, 94), w="hair")
    solid(a, circle(256, 66, 21), "pink"); solid(a, circle(256, 44, 14), "yellow", "main")
    a.wash(rect(24, 194, 272, 22), "blue", dx=0, dy=0)
    with a.move("from", x=-100, dl=.9, du=2.6):
        solid(a, path("M150 196 Q164 172 194 166 Q188 184 200 196 Z"), "slate", "bold")
    a.accent(wave(24, 296, 196, 4, 44), "blue", w="main"); a.accent(wave(50, 270, 208, 3, 38), "blue")


def point_hops(a):                           # the decimal point hops along; from a cell to the Sun
    fill(a, circle(256, 74, 42), "yellow", "bold")
    with a.group("art-pulse"):
        for i in range(12):
            p, q = pol(256, 74, 49, 30 * i), pol(256, 74, 57, 30 * i); a.ink(line(*p, *q), w="fine", passes=1)
    solid(a, ellipse(62, 88, 26, 22), "red"); a.ink(ellipse(62, 88, 12, 9), w="fine")
    for i in range(7):
        x = 44 + i * 34
        a.ink(rect(x, 158, 27, 36, 3), w="fine" if i else "bold")
        if i == 0:
            a.wash(rect(x, 158, 27, 36, 3), "blue", dx=0, dy=0, j=.4)
        else:
            a.ink(ellipse(x + 13.5, 176, 6, 10), w="hair", passes=1)
    for i in range(6):
        with a.move("trace", dl=1 + (5 - i) * .3, du=.3, e="linear"):
            a.accent(arc(74.5 + 17 + i * 34 - 0, 152, 14, 360, 180), "pink", w="fine")
    with a.move("from", x=204, dl=1, du=1.8, e="linear"):
        a.dot(75, 196, 5, "pink")
    arrow(a, 82, 144, 77, 152, "pink", "fine", 6)


def two_ramps(a):                            # a small ramp and a big ramp, equally steep
    g = math.radians(27)
    for x, y, b, t in ((30, 196, 92, "yellow"), (140, 196, 152, "blue")):
        h = b * math.tan(g)
        fill(a, poly([(x, y), (x + b, y), (x + b, y - h)], closed=True), t, "bold")
        a.ink(poly([(x + b - 11, y), (x + b - 11, y - 11), (x + b, y - 11)]), w="fine")
        a.accent(arc(x, y, 30, -27, 0), "red", w="main")
    p = (140 + 78, 196 - 78 * math.tan(g))
    with a.move("from", x=-44, y=44 * math.tan(g), dl=1, du=1.5):
        for dx in (0, 34):
            q = (p[0] + dx - 4, p[1] - dx * math.tan(g) - 9)
            solid(a, circle(q[0], q[1], 9), "slate", "main", **SMALL); a.dot(*q, 2)
        b = rot([(p[0] - 12, p[1] - 20), (p[0] + 44, p[1] - 20), (p[0] + 44, p[1] - 42), (p[0] - 12, p[1] - 42)], -27, p[0], p[1])
        solid(a, poly(b, closed=True), "pink")


def slow_race(a):                            # the slowest wins: a snail on a track with a finish flag
    for i in range(3):
        a.accent(line(24, 196 + i * 10, 296, 196 + i * 10), "orange")
    with a.move("from", x=-34, dl=1, du=3.8, e="linear"):
        solid(a, curve([(66, 192), (80, 178), (150, 180), (190, 172), (204, 142), (218, 146), (216, 176), (196, 194)], closed=True), "amber")
        solid(a, circle(130, 138, 46), "purple", "bold")
        a.ink(curve([pol(130, 138, 42 - i * 2.6, 60 + i * 42) for i in range(15)]), w="main")
        a.ink(line(208, 142, 204, 120), w="fine"); a.ink(line(214, 144, 220, 122), w="fine"); a.dot(204, 118, 3); a.dot(221, 120, 3)
    flag(a, 262, 192, 96, "red")
    for i in range(3):
        a.ink(line(36 + i * 6, 120 + i * 20, 62 + i * 4, 120 + i * 20), w="fine")


def contact_tracing(a):                      # who met whom, and the one it started with
    P = [(92, 120), (44, 78), (40, 150), (92, 58), (100, 186), (150, 92), (156, 152), (204, 66), (212, 130), (206, 188), (264, 98)]
    for i, j in ((0, 1), (0, 2), (0, 3), (0, 4), (0, 5), (0, 6), (5, 7), (5, 8), (6, 8), (6, 9), (8, 10), (7, 10)):
        a.ink(line(*P[i], *P[j]), w="fine")
    for i, p in enumerate(P):
        solid(a, circle(*p, 15 if i == 0 else 11), "red" if i == 0 else "orange" if i in (2, 3, 5, 6, 9) else "blue", **SMALL)
    magnifier(a, 92, 120, 32, 128)


def quake_map(a):
    card(a, 34, 34, 150, 116, "teal", 5)
    a.wash(curve([(58, 56), (96, 46), (118, 70), (104, 104), (128, 128), (92, 138), (64, 108)], closed=True), "green", dx=0, dy=0); a.ink(curve([(58, 56), (96, 46), (118, 70), (104, 104), (128, 128), (92, 138), (64, 108)], closed=True), w="fine")
    for r_ in (10, 21, 33):
        with a.move("from", s=.1, o=0, at=(132, 88), dl=.9 + r_ * .025, du=.9):
            a.accent(circle(132, 88, r_), "red", w="main" if r_ < 20 else "fine")
    a.dot(132, 88, 4, "red")
    card(a, 34, 168, 252, 42, "yellow", 3)
    P = [(40, 189), (96, 189), (104, 182), (112, 196), (120, 189), (150, 189)] + [(156 + i * 8, 189 + (-1) ** i * h) for i, h in enumerate((8, 15, 18, 14, 17, 10, 12, 6, 8, 3))] + [(244, 189), (280, 189)]
    with a.move("trace", dl=1, du=2.4, e="linear"):
        a.accent(poly(P), "red", w="main")
    house(a, 236, 150, 46, 36, "orange", "red"); a.ink(poly([(222, 118), (230, 130), (224, 138), (232, 148)]), w="fine")


def harmony(a):                              # strings of length 1, two thirds and a half
    fill(a, rect(28, 176, 264, 26, 4), "brown", "bold")
    for y, L, t in ((70, 1, "blue"), (108, 2 / 3, "pink"), (146, .5, "amber")):
        x0, x1 = 44, 44 + 232 * L
        with a.move("pluck", at=(x0, y), dl=1, du=.3 * L, n=round(10 / L)):   # half the length, twice the speed
            a.accent(curve([(x0, y), ((x0 + x1) / 2, y - 15), (x1, y)]), t, w="main"); a.accent(curve([(x0, y), ((x0 + x1) / 2, y + 15), (x1, y)]), t, w="fine")
        for x in (x0, x1):
            solid(a, poly([(x - 7, y + 13), (x, y - 6), (x + 7, y + 13)], closed=True), "yellow", "fine", **SMALL)
    for x, y in ((250, 138), (222, 40)):
        with a.group("art-float"):
            fill(a, ellipse(x, y, 8, 6, -20), "purple", **SMALL); a.ink(line(x + 7, y - 2, x + 7, y - 30)); a.ink(curve([(x + 7, y - 30), (x + 18, y - 24), (x + 16, y - 14)]), w="fine")


def water_quality(a):                        # tap, bottle, river: clearer to cloudier
    for x, t in ((66, "blue"), (134, "teal"), (202, "brown")):
        beaker(a, x, 200, 54, 78, .66, t)
    for x, y in ((188, 176), (204, 164), (214, 184), (196, 190), (210, 172)):
        a.dot(x, y, 2.2, "brown")
    fill(a, rect(262, 70, 20, 130, 3), "yellow", "main", dx=-1, dy=1, j=.4)
    for i, t in enumerate(("red", "orange", "yellow", "green", "blue", "purple")):
        a.wash(rect(264, 74 + i * 20.5, 16, 18), t, dx=0, dy=0, j=.3); a.ink(line(262, 73 + i * 20.5, 282, 73 + i * 20.5), w="hair", passes=1)
    with a.group("art-float"):
        for x in (66, 134, 202):
            fill(a, path("M%g 48 C%g 62 %g 70 %g 80 C%g 98 %g 98 %g 80 C%g 70 %g 62 %g 48 Z" % (x, x - 5, x - 14, x - 14, x - 14, x + 14, x + 14, x + 14, x + 5, x)), "blue", "fine", **SMALL)
    ground(a, 34, 250, 208)


def bacteria_growth(a):                      # 1, 2, 4, 8 in the dish, until the dish is full
    for k, (cx, n) in enumerate(((52, 1), (128, 4), (230, 26))):
        R = (28, 34, 54)[k]; cy = 96
        a.wash(circle(cx, cy, R), "yellow", o=.8); a.ink(circle(cx, cy, R), w="bold"); a.ink(circle(cx, cy, R + 5), w="hair")
        with a.move("from", s=.2, o=0, at=(cx, cy), dl=.9 + k * .6, du=.7):
            for i in range(n):
                q = pol(cx, cy, (R - 9) * math.sqrt((i + .3) / n) if n > 1 else 0, i * 137.5)
                g = i * 47 % 180
                e = ellipse(q[0], q[1], 7 if n < 10 else 5.6, 3.6 if n < 10 else 3, g); a.wash(e, "green", dx=0, dy=0, j=.2); a.ink(e, w="hair", passes=1)
    with a.move("trace", dl=.9, du=2.2):
        a.accent(curve([(30, 214), (110, 212), (170, 204), (214, 184), (250, 176), (292, 174)]), "red", w="main")


def warming(a):                              # yearly stripes from cool to warm, and the line that climbs
    T = ("blue", "blue", "teal", "blue", "teal", "yellow", "teal", "yellow", "amber", "yellow", "orange", "amber", "orange", "red", "orange", "red", "red")
    for i, t in enumerate(T):
        a.wash(rect(34 + i * 11.6, 46, 11.8, 148), t, dx=0, dy=0, j=.1, o=.8)
    a.ink(rect(34, 46, 197, 148, 3), w="bold")
    P = [(40, 168), (52, 172), (64, 160), (76, 166), (88, 156), (100, 148), (112, 158), (124, 144), (136, 136), (148, 142), (160, 122), (172, 128), (184, 108), (196, 92), (208, 98), (218, 76), (226, 66)]
    with a.move("trace", dl=1, du=2, e="linear"):
        a.ink(poly(P), w="main")
    thermo(a, 268, 184, 140, .8, "red", 16)


PAGES = {
    "btc-area-vs-perimeter": area_perimeter, "btc-four-consecutive-numbers": four_consecutive, "btc-painting-the-cube": painting_cube,
    "btc-the-broken-calculator": broken_calculator, "btc-the-prison-problem": prison, "criterion-b-assessment-data-investigation": data_investigation,
    "criterion-b-assessment-statistical-claims": statistical_claims, "criterion-b-exemplar-geometric-growth": paper_folds,
    "criterion-b-exemplar-geometry": polygon_triangles, "criterion-b-exemplar-number-patterns": number_pattern, "criterion-b-exemplar-statistics": claim_check,
    "criterion-c-exemplar-math-argument": angle_proof, "does-the-starting-number-matter": starting_number, "grade-6-place-value-detectives": place_value,
    "grade-6-survey-your-school-investigation": school_survey, "grade-6-tessellation-explorer-investigation": honeycomb,
    "grade-8-compound-interest-investigation": interest_race, "idu-body-in-motion": body_motion, "investigating-circle-measurements": circle_string,
    "investigating-golden-ratio-in-nature": golden, "investigating-linear-growth-patterns": matchsticks,
    "investigating-simultaneous-equations-through-balances": burgers, "is-your-streaming-habit-sustainable": streaming, "mapping-our-school": school_map,
    "pandemic-math-modeling-disease-transmission": spread, "the-bridges-of-konigsberg": bridges, "the-fairness-problem-fractions-inquiry": fair_pizza,
    "the-growing-squares": growing_squares, "the-heat-island-effect": heat_island, "the-mathematics-of-gerrymandering": districts,
    "the-number-line-walk": line_walk, "the-number-that-broke-mathematics": root_two, "the-plastic-audit": plastic_audit,
    "the-reaction-time-experiment": ruler_drop, "the-scaling-investigation": scaling, "the-shadow-stick": shadow_stick, "the-sleep-investigation": sleep,
    "three-act-the-leaning-tower": cup_tower, "three-act-the-shrinking-photo": stretched_photo, "three-act-the-ticket-price": ticket_price,
    "three-act-the-water-tank": water_tank, "understand-compound-interest": money_plant, "understand-expanding-brackets": area_model,
    "understand-factorising-expressions": pack_brackets, "understand-fractions-decimals-and-percentages": hundred_grid, "understand-index-laws": index_blocks,
    "understand-scatter-graphs": shark_icecream, "understand-standard-form": point_hops, "understand-trigonometric-ratios": two_ramps,
    "speed-distance-time-investigation": slow_race, "idu-disease-detectives": contact_tracing, "idu-earthquake-risk-mapping": quake_map,
    "idu-sound-and-harmony": harmony, "idu-water-quality-investigation": water_quality, "population-prediction-idu": bacteria_growth,
    "reading-climate-data-idu": warming,
}
