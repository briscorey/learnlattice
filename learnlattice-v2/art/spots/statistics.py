"""Statistics: a histogram card with its bell curve, taped to the page, a spinner of chance and a die that has just landed."""
SIZE = (320, 240)


def R(pts, ang, c):
    s, k = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    return [(c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k) for x, y in pts]


def draw(a):
    # ---- the histogram card, tilted a little, with a blue offset shadow
    C = (104, 104)
    card = lambda p: R(p, 4, C)
    x0, y0, x1, y1 = 24, 34, 188, 168
    CARD = card([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    a.wash(poly(CARD, closed=True), "blue", dx=7, dy=7, under=True)
    a.paper(poly(CARD, closed=True))
    a.ink(poly(CARD, closed=True), w="bold")
    base = 152
    heights = (16, 38, 66, 84, 60, 32, 12)
    bw = 20
    bx0 = 36
    for i, h in enumerate(heights):
        x = bx0 + i * bw
        bar = poly(card([(x, base - h), (x + bw, base - h), (x + bw, base), (x, base)]), closed=True)
        a.wash(bar, "pink" if i == 3 else "blue", dx=-1.6, dy=1.4, o=0.95 if i == 3 else 0.75)
        a.ink(bar, w="fine")
    a.ink(poly(card([(bx0 - 6, base), (bx0 + 7 * bw + 8, base)])), w="main")
    # the bell curve over the bars, and the mean marked
    mu, sd = bx0 + 3.5 * bw, 26
    bell = [(x, base - 92 * math.exp(-((x - mu) ** 2) / (2 * sd * sd))) for x in range(bx0 - 4, bx0 + 7 * bw + 6, 8)]
    a.accent(curve(card(bell)), "pink", w="main")
    top = card([(mu, base - 92)])[0]
    a.dot(top[0], top[1], 3.4, "pink")
    for yy in range(base - 86, base, 10):
        a.ink(poly(card([(mu, yy), (mu, yy + 5)])), w="hair", passes=1)
    # washi tape
    tape = R([(80, 26), (130, 26), (130, 42), (80, 42)], -6, (105, 34))
    a.wash(poly(tape, closed=True), "yellow", dx=0, dy=0, o=0.9)
    a.ink(poly([tape[0], tape[3]]), w="hair", passes=1)
    a.ink(poly([tape[1], tape[2]]), w="hair", passes=1)
    # ---- the spinner: three sectors on a dial, an arrow that wobbles to a stop
    sx, sy, sr = 254, 88, 40
    for a0, a1, tone in ((-90, 30, "pink"), (30, 150, "blue"), (150, 270, "yellow")):
        sector = poly([(sx, sy)] + pts(arc(sx, sy, sr, a0, a1)), closed=True)
        a.wash(sector, tone, dx=-1.6, dy=1.4, o=0.85)
        a.ink(line(sx, sy, sx + sr * math.cos(math.radians(a0)), sy + sr * math.sin(math.radians(a0))), w="fine")
    a.ink(circle(sx, sy, sr), w="bold")
    a.ink(poly([(sx - 10, 206), (sx, sy + sr), (sx + 10, 206)]), w="main")
    a.ink(line(sx - 26, 206, sx + 26, 206), w="main")
    with a.group("art-sway", origin=(sx, sy)):
        arrow = poly([(sx - 6, sy + 10), (sx + 4, sy - 2), (sx + 24, sy - 26), (sx + 16, sy - 26), (sx + 25, sy - 33),
                      (sx + 27, sy - 23), (sx + 24, sy - 26)])
        a.ink(poly([(sx - 8, sy + 12), (sx + 22, sy - 24)]), w="main")
        a.ink(poly([(sx + 12, sy - 24), (sx + 25, sy - 30), (sx + 22, sy - 16)]), w="main")
        a.dot(sx, sy, 3.6)
        a.dot(sx, sy, 1.4, "hl")
    a.hl(arc(sx, sy, sr - 8, 200, 236), w="fine")
    # ---- a die that has just landed (pips: a three)
    dx0, dy0, s = 176, 206, 30
    front = [(dx0, dy0 - s), (dx0 + s, dy0 - s), (dx0 + s, dy0), (dx0, dy0)]
    top = [(dx0, dy0 - s), (dx0 + 12, dy0 - s - 9), (dx0 + s + 12, dy0 - s - 9), (dx0 + s, dy0 - s)]
    side = [(dx0 + s, dy0 - s), (dx0 + s + 12, dy0 - s - 9), (dx0 + s + 12, dy0 - 9), (dx0 + s, dy0)]
    a.paper(poly([front[3], front[0], top[1], top[2], side[2], front[2]], closed=True))
    a.wash(poly(front, closed=True), "yellow", dx=-1.6, dy=1.4)
    a.wash(poly(side, closed=True), "yellow", dx=-1, dy=1, o=0.55)
    a.ink(poly([front[3], front[0], top[1], top[2], side[2], front[2]], closed=True), w="main")
    a.ink(poly([front[0], front[1], front[2]]), w="fine")
    a.ink(line(*front[1], *top[2]), w="fine", passes=1)
    for f in (0.25, 0.5, 0.75):
        a.dot(dx0 + s * f, dy0 - s * (1 - f), 2.6)
    a.dot(dx0 + s / 2 + 6, dy0 - s - 4.5, 2)
    # ---- bench
    a.ink(line(18, 206, 160, 206), w="fine")
    a.ink(line(36, 212, 52, 212), w="hair")
    # motion lines behind the die
    a.ink(curve([(150, 186), (160, 182), (168, 184)]), w="hair", passes=1)
    a.ink(curve([(146, 196), (158, 193), (166, 195)]), w="hair", passes=1)
