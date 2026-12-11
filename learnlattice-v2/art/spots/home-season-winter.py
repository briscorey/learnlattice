"""Home season, winter: a snowflake crystal under a hand lens, a thermometer reading cold, a steaming mug, snow."""
SIZE = (320, 240)


def flake(a, x, y, r, w="fine"):
    for k in range(6):
        t = math.radians(k * 60 - 90)
        ex, ey = x + r * math.cos(t), y + r * math.sin(t)
        a.ink(line(x, y, ex, ey), w=w, passes=1)
        for f in (0.5, 0.75):
            bx, by = x + r * f * math.cos(t), y + r * f * math.sin(t)
            for side in (-35, 35):
                u = t + math.radians(side)
                a.ink(line(bx, by, bx + r * 0.22 * math.cos(u), by + r * 0.22 * math.sin(u)), w="hair", passes=1)


def draw(a):
    # hand lens with a snowflake magnified inside
    lc, lr = (128, 104), 62
    a.paper(circle(*lc, lr))
    a.wash(circle(*lc, lr), "blue", o=0.45)
    a.ink(circle(*lc, lr), w="bold")
    a.ink(circle(*lc, lr - 7), w="hair", passes=1)
    flake(a, lc[0], lc[1], 38, w="main")
    a.hl(arc(lc[0], lc[1], lr - 14, 200, 244))
    hx, hy = lc[0] + lr * math.cos(math.radians(45)), lc[1] + lr * math.sin(math.radians(45))
    handle = poly([(hx - 6, hy + 4), (hx + 4, hy - 6), (hx + 52, hy + 42), (hx + 42, hy + 52)], closed=True)
    a.wash(handle, "brown", dx=-1.8, dy=1.5)
    a.ink(handle, w="main")
    # thermometer, liquid low
    tx = 262
    a.paper(rect(tx - 9, 30, 18, 150, 9))
    a.ink(rect(tx - 9, 30, 18, 150, 9), w="main")
    a.wash(circle(tx, 190, 15), "red")
    a.ink(circle(tx, 190, 15), w="main")
    a.wash(rect(tx - 3.5, 140, 7, 44, 3), "red", dx=-1, dy=1)
    for k in range(9):
        y = 46 + k * 14
        a.ink(line(tx + 9, y, tx + (17 if k % 2 == 0 else 13), y), w="hair", passes=1)
    a.accent(line(tx - 16, 124, tx - 10, 124), "blue", w="main")
    a.hl(line(tx - 4, 42, tx - 4, 120), w="fine")
    # mug of cocoa with steam
    mug = path("M26 168 L30 218 Q31 226 40 226 L74 226 Q83 226 84 218 L88 168 Z")
    a.wash(mug, "pink")
    a.ink(mug, w="main")
    a.ink(curve([(88, 180), (102, 184), (100, 204), (86, 208)]), w="main")
    a.accent(curve([(32, 176), (57, 172), (84, 176)]), "brown", w="fine")
    with a.group("art-float"):
        a.ink(curve([(46, 156), (40, 146), (48, 136), (42, 124)]), w="fine")
        a.ink(curve([(66, 158), (72, 148), (64, 138)]), w="hair")
    # snow falling
    with a.group("art-float art-d1"):
        for x, y in ((22, 40), (54, 74), (204, 28), (300, 214), (214, 200), (36, 112), (196, 176)):
            a.dot(x, y, 2.6, "slate")
        flake(a, 222, 64, 10, w="hair")
        flake(a, 40, 24, 8, w="hair")
    a.ink(line(110, 228, 236, 228), w="fine")
