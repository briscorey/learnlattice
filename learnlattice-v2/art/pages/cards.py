"""Pictures for cards only: tasks and generators whose own page opens on something else (an interactive, a generator), but which
stand on a card somewhere (a grade page's places to start, a subject page's Start here, the Students page). Same rules as the
page pictures. CARDS = {name: draw_fn}; a worksheet generator's name is "ws-" and its address. Shown by partial "page-pic.html"."""


def party_tables(a):                         # push square tables together and two seats go missing at every join
    s = 46
    for n, x0, y in ((1, 40, 62), (2, 150, 62), (3, 91, 164)):
        for i in range(n):
            fill(a, rect(x0 + i * s, y - 23, s, s, 2), "amber", "bold", **SMALL)
            for yy in (y - 37, y + 37):
                solid(a, circle(x0 + i * s + s / 2, yy, 9), "blue", "fine", **SMALL)
        for x in (x0 - 14, x0 + n * s + 14):
            solid(a, circle(x, y, 9), "pink", "fine", **SMALL)


def hand_plate(a):                           # one hand print on a plate, one clean plate
    for cx, dirty in ((92, True), (232, False)):
        a.wash(circle(cx, 118, 66), "amber" if dirty else "yellow", o=.55); a.ink(circle(cx, 118, 66), w="bold"); a.ink(circle(cx, 118, 59), w="hair")
    for x, y, L, g in ((66, 112, 26, -118), (80, 100, 34, -100), (96, 98, 36, -86), (112, 104, 30, -70), (120, 132, 24, -30)):
        for k in range(3):
            q = pol(x, y, L * (k + .4) / 3, g); a.wash(circle(*q, 5.4 - k * .4), "green", dx=0, dy=0, j=.4); a.ink(circle(*q, 5.4 - k * .4), w="hair", passes=1)
    for i in range(12):
        q = pol(94, 132, 18 * math.sqrt((i + .4) / 12), i * 137.5); a.wash(circle(*q, 5), "green", dx=0, dy=0, j=.4); a.ink(circle(*q, 5), w="hair", passes=1)
    for x, y in ((214, 98), (250, 130), (228, 146)):
        solid(a, circle(x, y, 4), "green", "hair", **SMALL)
    for x, y, r_ in ((166, 38, 11), (184, 24, 7), (150, 22, 5)):
        a.wash(circle(x, y, r_), "blue", dx=0, dy=0, j=.4); a.ink(circle(x, y, r_), w="fine")


def water_filter(a):                         # muddy water in, layers of gravel and sand, clearer water out
    F = [(74, 28), (186, 28), (186, 118), (142, 146), (142, 160), (118, 160), (118, 146), (74, 118)]
    a.wash(poly([(76, 34), (184, 34), (184, 60), (76, 60)], closed=True), "brown", dx=0, dy=0, j=.4)
    a.wash(poly([(76, 60), (184, 60), (184, 84), (76, 84)], closed=True), "slate", dx=0, dy=0, j=.4); a.wash(poly([(76, 84), (184, 84), (184, 118), (142, 146), (118, 146), (76, 118)], closed=True), "yellow", dx=0, dy=0, j=.4)
    a.ink(poly(F), w="bold")
    for i in range(7):
        a.ink(ellipse(86 + i * 15, 72 + (i % 2) * 4, 7, 5), w="fine", passes=1)
    for i in range(18):
        a.dot(84 + (i * 29 % 94), 92 + (i * 17 % 26), 1.6, "brown")
    a.ink(line(76, 60, 184, 60), w="fine"); a.ink(line(76, 84, 184, 84), w="fine")
    for y in (170, 184):
        a.accent(curve([(130, y - 6), (126, y + 1), (130, y + 5), (134, y + 1), (130, y - 6)]), "blue", w="main")
    beaker(a, 130, 226, 76, 40, .6, "blue", False)
    house(a, 254, 206, 48, 38, "orange", "red"); a.accent(wave(204, 300, 220, 3, 26), "blue", w="main"); sun(a, 262, 50, 15)


def paper_bridge(a):                         # flat paper sags; the same sheet folded holds a pile of coins
    for y, x in ((104, 0), (212, 0)):
        for bx in (34, 226):
            for k, t in ((0, "blue"), (1, "red"), (2, "green")):
                fill(a, rect(bx + (k % 2) * 4, y - 16 * (k + 1), 58, 15, 2), t, "fine", **SMALL)
    a.accent(curve([(60, 55), (110, 58), (159, 84), (210, 58), (258, 55)]), "slate", w="bold"); a.accent(line(144, 73, 178, 70), "amber", w=5)
    Z = [(62 + i * 12, 162 if i % 2 else 150) for i in range(17)]
    a.wash(poly(Z + [(254, 163), (62, 163)], closed=True), "yellow", dx=0, dy=0, j=.4); a.ink(poly(Z), w="bold")
    coins(a, 140, 151, 4, 13); coins(a, 168, 151, 6, 13)


def algebra_paper(a):                        # the test paper, a balance and a pencil
    card(a, 38, 26, 132, 186, "purple", 4)
    a.wash(rect(50, 38, 108, 18, 2), "purple", dx=0, dy=0, j=.3); a.ink(line(56, 47, 110, 47), w="fine")
    for j in range(3):
        y = 72 + j * 44
        rows(a, 50, y, 104, 2, 9)
        for k in range(3):
            fill(a, rect(52 + k * 22, y + 16, 17, 15, 2), ("blue", "blue", "yellow")[k], "fine", **SMALL)
        tick(a, 146, y + 22, 7)
    x, y = 240, 86
    a.ink(line(x, 70, x, 172), w="bold"); a.ink(line(x - 24, 174, x + 24, 174), w="bold"); a.ink(line(x - 48, y, x + 48, y), w="bold"); a.dot(x, 70, 4)
    for d, t in ((-1, "blue"), (1, "yellow")):
        px = x + d * 48
        a.ink(line(px, y, px - 18, y + 36), w="fine"); a.ink(line(px, y, px + 18, y + 36), w="fine"); a.ink(arc(px, y + 34, 20, 0, 180, ry=11))
        fill(a, rect(px - 9, y + 18, 18, 17, 2), t, **SMALL)
    b = rot([(196, 200), (262, 200), (276, 206), (262, 212), (196, 212)], -8, 236, 206); fill(a, poly(b, closed=True), "amber")


def magnet_field(a):                         # a bar magnet and the lines its field makes
    for h, w_ in ((34, 74), (62, 104), (92, 128)):
        for d in (-1, 1):
            a.accent(curve([(204, 120 + d * 4), (160 + w_, 120 + d * h * .55), (160, 120 + d * h), (160 - w_, 120 + d * h * .55), (116, 120 + d * 4)]), "blue", w="main" if h < 50 else "fine")
            a.accent(poly([(155, 120 + d * h - 6), (164, 120 + d * h), (155, 120 + d * h + 6)]), "blue", w="fine")
    fill(a, rect(104, 102, 56, 36, 3), "red", "bold", **SMALL); fill(a, rect(160, 102, 56, 36, 3), "slate", "bold", **SMALL)
    for x, y in ((40, 44), (280, 44), (40, 196), (280, 196)):
        a.paper(circle(x, y, 15)); a.ink(circle(x, y, 15)); g = 35 if (x < 160) == (y < 120) else -35
        p, q = pol(x, y, 10, g), pol(x, y, 10, g + 180); a.accent(line(x, y, *p), "red", w="main"); a.ink(line(x, y, *q), w="main")


def spirit_burner(a):                        # burn the fuel, warm the water, read the thermometer
    beaker(a, 132, 100, 84, 66, .7, "blue"); thermo(a, 146, 88, 76, .5, "red", 10)
    a.ink(line(76, 106, 188, 106), w="bold"); a.ink(line(84, 106, 78, 216)); a.ink(line(180, 106, 186, 216))
    F = path("M132 122 Q148 142 144 156 Q142 166 132 166 Q122 166 120 156 Q116 142 132 122 Z"); a.wash(F, "orange", dx=0, dy=0, j=.4); a.ink(F)
    a.ink(rect(126, 166, 12, 10, 1)); fill(a, path("M126 176 L138 176 Q158 184 158 202 Q158 214 148 214 L116 214 Q106 214 106 202 Q106 184 126 176 Z"), "purple", "bold")
    ground(a, 60, 206, 220)
    bars(a, 226, 214, (52, 84, 116), 18, 7, ("teal", "amber", "red")); a.ink(poly([(218, 84), (218, 215), (302, 215)]))


def digit_wheel(a):                          # the remainders go round and come back: a cycle of six
    cx, cy, R = 122, 120, 78
    P = [pol(cx, cy, R, -90 + 60 * i) for i in range(6)]
    for i in range(6):
        g0 = -90 + 60 * i; a.accent(arc(cx, cy, R, g0 + 14, g0 + 44), "purple", w="main")
        e = pol(cx, cy, R, g0 + 45); b = math.radians(g0 + 45 + 90)
        a.accent(poly([(e[0] - 9 * math.cos(b - .5), e[1] - 9 * math.sin(b - .5)), e, (e[0] - 9 * math.cos(b + .5), e[1] - 9 * math.sin(b + .5))]), "purple", w="main")
    for p, t in zip(P, ("red", "orange", "yellow", "green", "blue", "pink")):
        solid(a, circle(*p, 14), t, "bold", **SMALL)
    for j in range(3):
        for i, t in enumerate(("red", "orange", "yellow", "green", "blue", "pink")):
            q = rect(232 + (i % 3) * 22, 50 + j * 52 + (i // 3) * 21, 19, 18, 3); a.wash(q, t, dx=0, dy=0, j=.3, o=(1, .7, .4)[j]); a.ink(q, w="fine", passes=1)


def egg_drop(a):                             # an egg under paper, on its way down
    a.wash(curve([(94, 92), (104, 46), (160, 24), (216, 46), (226, 92), (160, 80)], closed=True), "pink"); a.ink(curve([(94, 92), (104, 46), (160, 24), (216, 46), (226, 92)]), w="bold")
    a.ink(curve([(94, 92), (116, 82), (138, 90), (160, 80), (182, 90), (204, 82), (226, 92)]))
    for x in (138, 182):
        a.ink(curve([(160, 24), (x + (160 - x) * .2, 52), (x, 90)]), w="fine")
    for x in (94, 138, 182, 226):
        a.ink(line(x, 91, 160 + (x - 160) * .16, 134), w="fine")
    solid(a, path("M160 130 C174 130 185 154 185 172 C185 188 174 197 160 197 C146 197 135 188 135 172 C135 154 146 130 160 130 Z"), "yellow", "bold"); a.hl(curve([(146, 172), (147, 160), (153, 150)]))
    for x in (86, 234):
        arrow(a, x, 138, x, 178, "red", "main", 8)
    ground(a, 50, 270, 220)


def bus_tram(a):                             # the bus is often quicker, the tram is more reliable
    fill(a, rect(28, 34, 108, 56, 8), "red", "bold"); a.wash(rect(38, 44, 88, 20, 2), "blue", dx=0, dy=0, j=.3)
    for x in (38, 60, 82, 104):
        a.ink(rect(x, 44, 20, 20, 2), w="fine")
    for x in (54, 110):
        solid(a, circle(x, 92, 11), "slate"); a.dot(x, 92, 3)
    fill(a, path("M184 90 L184 46 Q184 34 196 34 L282 34 Q296 34 298 50 L302 90 Z"), "green", "bold")
    for x in (194, 220, 246, 272):
        q = rect(x, 46, 20, 20, 2); a.wash(q, "blue", dx=0, dy=0, j=.3); a.ink(q, w="fine")
    a.ink(line(176, 100, 306, 100), w="main"); a.ink(poly([(230, 34), (240, 20), (250, 34)]), w="fine"); a.ink(line(196, 18, 290, 18), w="fine")
    for y, (l, q1, m, q3, h), t in ((144, (50, 74, 100, 176, 278), "red"), (186, (120, 138, 152, 168, 192), "green")):
        a.ink(line(l, y, q1, y)); a.ink(line(q3, y, h, y)); fill(a, rect(q1, y - 13, q3 - q1, 26, 2), t, "main", **SMALL); a.ink(line(m, y - 13, m, y + 13), w="bold")
        for x in (l, h):
            a.ink(line(x, y - 7, x, y + 7))
    a.ink(line(34, 218, 294, 218), w="main")
    for i in range(9):
        a.ink(line(40 + i * 31, 214, 40 + i * 31, 222), w="fine", passes=1)


def gas_syringe(a):                          # magnesium in acid, gas in a syringe, hot and cold runs
    F = path("M62 74 L62 108 L30 178 Q24 194 40 194 L108 194 Q124 194 118 178 L86 108 L86 74 Z")
    a.wash(path("M46 144 L102 144 L118 178 Q124 194 108 194 L40 194 Q24 194 30 178 Z"), "teal", dx=0, dy=0); a.ink(F, w="bold")
    for x, y, r_ in ((58, 168, 4), (72, 158, 5), (88, 172, 4), (76, 180, 3), (64, 150, 3)):
        a.ink(circle(x, y, r_), w="fine", passes=1)
    solid(a, rect(60, 64, 28, 12, 2), "brown"); a.ink(poly([(74, 64), (74, 42), (116, 42)]), w="main")
    fill(a, rect(116, 30, 92, 24, 3), "blue", "main", **SMALL); a.ink(line(160, 30, 160, 54), w="bold"); a.ink(line(160, 42, 236, 42), w="bold"); a.ink(line(236, 30, 236, 54), w="bold")
    for i in range(1, 5):
        a.ink(line(116 + i * 9, 30, 116 + i * 9, 37), w="hair", passes=1)
    axes(a, 168, 200, 124, 112); a.accent(curve([(168, 200), (182, 134), (204, 108), (284, 104)]), "red", w="bold"); a.accent(curve([(168, 200), (206, 160), (250, 122), (284, 108)]), "blue", w="bold")
    ground(a, 20, 136, 202)


def three_doors(a):                          # Monty opens a door with no prize behind it. Do you switch?
    for i, t in enumerate(("red", "yellow", "blue")):
        x = 28 + i * 94
        if i == 1:
            a.wash(rect(x, 56, 74, 142), "slate", dx=0, dy=0, o=.6); a.ink(rect(x, 56, 74, 142), w="bold"); cross(a, x + 44, 130, 14)
            q = poly([(x, 56), (x - 16, 68), (x - 16, 210), (x, 198)], closed=True); a.paper(q); a.wash(q, t, dx=0, dy=0); a.ink(q)
        else:
            fill(a, rect(x, 56, 74, 142), t, "bold")
            for yy in (68, 132):
                a.ink(rect(x + 12, yy, 50, 52, 2), w="fine")
            a.dot(x + 66, 128, 3.6)
    a.ink(line(16, 199, 304, 199), w="bold"); a.accent(curve([(66, 44), (110, 14), (210, 14), (252, 40)]), "purple", w="main"); a.accent(poly([(241, 34), (254, 42), (256, 26)]), "purple", w="main")


def doubling(a):                             # 1, 2, 4, 8, 16: the last pile beats all the others together
    for i, n in enumerate((1, 2, 4, 8, 16)):
        coins(a, 52 + i * 54, 206, n, 21)
    a.accent(curve([(48, 178), (106, 170), (160, 154), (212, 124), (258, 66)]), "red", w="main")
    ground(a, 24, 296, 212)


def pizzas(a):                               # one 16-inch pizza against a 12-inch one
    for x, y, r_ in ((112, 122, 84), (250, 142, 63)):
        solid(a, circle(x, y, r_), "amber", "bold", **SMALL); a.wash(circle(x, y, r_ - 9), "yellow", dx=0, dy=0, j=.3); a.ink(circle(x, y, r_ - 9), w="fine")
        for g in range(0, 180, 45):
            a.ink(line(*pol(x, y, r_ - 9, g), *pol(x, y, r_ - 9, g + 180)), w="fine", passes=1)
        for g in range(8):
            a.dot(*pol(x, y, (r_ - 9) * (.72 if g % 2 else .5), g * 45 + 22), 5.4, "red")


def chessboard(a):                           # small squares, bigger squares, and the whole board
    s = 25; x0, y0 = 60, 20
    for i in range(8):
        for j in range(8):
            if (i + j) % 2:
                a.wash(rect(x0 + i * s, y0 + j * s, s, s), "slate", dx=0, dy=0, j=.2)
    a.ink(rect(x0, y0, 8 * s, 8 * s), w="bold")
    a.accent(rect(x0 + s, y0 + s, 3 * s, 3 * s), "red", w="bold"); a.accent(rect(x0 + 5 * s, y0 + 2 * s, 2 * s, 2 * s), "blue", w="bold"); a.accent(rect(x0 + 3 * s, y0 + 5 * s, 2 * s, 2 * s), "purple", w="bold")


def currency(a):                             # notes and coins change hands on the way
    for x, y, t, g in ((34, 62, "green", -6), (160, 130, "purple", 5)):
        Q = rot([(x, y), (x + 122, y), (x + 122, y + 62), (x, y + 62)], g, x + 61, y + 31); fill(a, poly(Q, closed=True), t, "bold")
        a.ink(circle(x + 61, y + 31, 17)); a.ink(circle(x + 61, y + 31, 9), w="fine")
    a.accent(curve([(176, 62), (224, 62), (242, 104)]), "red", w="main"); a.accent(poly([(232, 98), (243, 108), (250, 94)]), "red", w="main")
    a.accent(curve([(146, 190), (98, 190), (80, 152)]), "blue", w="main"); a.accent(poly([(90, 156), (79, 147), (72, 161)]), "blue", w="main")
    coins(a, 262, 74, 4, 17); coins(a, 54, 212, 5, 17)


def alive(a):                                # yeast, seed, fire, crystal: which of these is alive?
    beaker(a, 82, 116, 74, 66, .6, "amber")
    for x, y, r_ in ((66, 90, 5), (82, 98, 6), (98, 88, 5), (74, 70, 4), (90, 66, 3)):
        a.ink(circle(x, y, r_), w="fine", passes=1)
    plant(a, 236, 104, 56, 2); a.wash(ellipse(236, 110, 40, 9), "brown", dx=0, dy=0); a.ink(ellipse(236, 110, 40, 9))
    F = path("M82 146 Q106 174 98 198 Q94 214 82 214 Q70 214 66 198 Q58 174 82 146 Z"); a.wash(F, "orange"); a.ink(F, w="bold"); a.accent(curve([(82, 178), (90, 194), (82, 208), (75, 194), (82, 178)]), "red")
    solid(a, poly([(206, 208), (198, 178), (216, 152), (232, 176), (230, 208)], closed=True), "blue", "bold"); solid(a, poly([(232, 208), (236, 172), (254, 160), (270, 182), (264, 208)], closed=True), "purple", "bold")
    a.ink(line(216, 152, 218, 206), w="hair"); a.ink(line(254, 160, 250, 206), w="hair"); a.ink(line(160, 24, 160, 216), w="hair"); a.ink(line(32, 130, 288, 130), w="hair")


def balance(a, left, right):
    x, y = 160, 72
    a.ink(line(x, 50, x, 196), w="bold"); a.ink(line(x - 42, 200, x + 42, 200), w="bold"); a.ink(line(x - 94, y, x + 94, y), w="bold"); solid(a, circle(x, 50, 7), "amber")
    for d, items in ((-1, left), (1, right)):
        px = x + d * 94
        a.ink(line(px, y, px - 42, 146), w="fine"); a.ink(line(px, y, px + 42, 146), w="fine"); q = path("M%g 146 Q%g 172 %g 146 Z" % (px - 46, px, px + 46)); a.wash(q, "slate", **SMALL); a.ink(q)
        W = sum(w for w, _ in items) + 3 * (len(items) - 1); X = px - W / 2
        for w, t in items:
            fill(a, rect(X, 145 - w, w, w, 2), t, "main", **SMALL); X += w + 3


def two_steps(a):                            # a box and a one balance four ones: how much is in the box?
    balance(a, [(36, "blue"), (18, "yellow")], [(18, "yellow")] * 4)


def bracket_boxes(a):                        # the same bag on both sides of the balance
    balance(a, [(28, "blue"), (14, "yellow"), (28, "blue"), (14, "yellow")], [(36, "purple"), (18, "yellow"), (18, "yellow")])


def double_brackets(a):                      # (x + 3)(x + 2) as one rectangle in four parts
    x, y, L, u = 66, 40, 92, 25
    fill(a, rect(x, y, L, L), "blue", "bold"); fill(a, rect(x + L, y, 3 * u, L), "green", "bold"); fill(a, rect(x, y + L, L, 2 * u), "pink", "bold"); fill(a, rect(x + L, y + L, 3 * u, 2 * u), "yellow", "bold")
    grid(a, x + L, y + L, 3 * u, 2 * u, 3, 2)
    for i in (1, 2):
        a.ink(line(x + L + i * u, y, x + L + i * u, y + L), w="hair")
    a.ink(line(x, y + L + u, x + L, y + L + u), w="hair")
    a.accent(poly([(x, 30), (x, 24), (x + L - 2, 24), (x + L - 2, 30)]), "blue", w="main"); a.accent(poly([(x + L + 2, 30), (x + L + 2, 24), (x + L + 3 * u, 24), (x + L + 3 * u, 30)]), "amber", w="main")
    a.accent(poly([(56, y), (50, y), (50, y + L - 2), (56, y + L - 2)]), "blue", w="main"); a.accent(poly([(56, y + L + 2), (50, y + L + 2), (50, y + L + 2 * u), (56, y + L + 2 * u)]), "pink", w="main")


def mixed_sheet(a):                          # a worksheet with one of everything
    for g, t in ((-9, "pink"), (5, "yellow")):
        Q = rot([(82, 24), (222, 24), (222, 214), (82, 214)], g, 152, 120); a.wash(poly(Q, closed=True), t, dx=0, dy=0); a.ink(poly(Q, closed=True), w="fine")
    with a.group("art-page-top"):
      card(a, 82, 22, 140, 192, "purple", 4)
      for j, t in enumerate(("blue", "green", "amber", "purple")):
        y = 40 + j * 42
        solid(a, circle(102, y + 12, 9), t, **SMALL); rows(a, 122, y + 6, 84, 2, 13, .7)
    b = rot([(214, 170), (278, 170), (292, 177), (278, 184), (214, 184)], -48, 250, 177); fill(a, poly(b, closed=True), "amber", "bold")


def separating(a):                           # filter the sand, evaporate the water
    P = [(38, 42), (122, 42), (86, 96), (86, 118), (74, 118), (74, 96)]
    a.wash(poly([(50, 56), (110, 56), (84, 94), (76, 94)], closed=True), "amber", dx=0, dy=0); a.ink(poly(P, closed=True), w="bold"); a.ink(poly([(44, 38), (80, 90), (116, 38)]), w="fine")
    for i in range(10):
        a.dot(66 + (i * 13 % 28), 64 + (i * 7 % 16), 1.7, "brown")
    a.accent(curve([(80, 124), (76, 132), (80, 137), (84, 132), (80, 124)]), "blue", w="main"); beaker(a, 80, 206, 78, 58, .55, "blue", False)
    a.wash(path("M186 104 Q236 140 286 104 Z"), "blue", dx=0, dy=0); a.ink(path("M180 100 Q236 152 292 100"), w="bold"); a.ink(line(180, 100, 292, 100), w="fine")
    for x in (216, 236, 256):
        a.ink(curve([(x, 88), (x - 5, 76), (x + 4, 64), (x - 2, 52)]), w="fine")
    a.ink(line(184, 134, 288, 134), w="bold"); a.ink(line(192, 134, 186, 206)); a.ink(line(280, 134, 286, 206))
    F = path("M236 146 Q252 168 247 182 Q244 192 236 192 Q228 192 225 182 Q220 168 236 146 Z"); a.wash(F, "orange", dx=0, dy=0); a.ink(F); a.ink(rect(224, 194, 24, 12, 2)); ground(a, 28, 300, 212)


CARDS = {
    "summative-criterion-b-party-tables-patterns": party_tables, "the-hand-bacteria-experiment": hand_plate, "clean-water-for-riverside-criterion-d": water_filter,
    "the-paper-bridge-challenge": paper_bridge, "algebra-test-criterion-a": algebra_paper, "magnetism-and-fields-investigation": magnet_field,
    "camping-stove-fuels-criterion-c": spirit_burner, "summative-criterion-b-recurring-decimal-cycles": digit_wheel, "the-egg-drop-challenge": egg_drop,
    "bus-or-tram-criterion-d": bus_tram, "rates-of-reaction-exam-style-investigation": gas_syringe, "the-monty-hall-problem": three_doors,
    "the-power-of-doubling": doubling, "the-pizza-problem": pizzas, "btc-how-many-squares-on-a-chessboard": chessboard, "currency-exchange-for-a-trip": currency,
    "dead-or-alive-biology-investigation": alive, "ws-solving-equations": two_steps, "ws-equations-with-brackets": bracket_boxes,
    "ws-expanding-double-brackets": double_brackets, "ws-mixed-algebra-practice": mixed_sheet, "ws-separating-mixtures": separating,
}
SAME = {"ws-expanding-brackets": "understand-expanding-brackets"}   # already drawn for that page
