"""Shared parts for the resource page pictures (art/pages/*.py). Same rules as the spots: docs/art-direction.md.
Positions: x is the middle and y the ground or base of a thing that stands; round things take their centre."""


def rot(points, ang, ox, oy):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return [(ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c) for x, y in points]


def pol(cx, cy, r, ang):
    return (cx + r * math.cos(math.radians(ang)), cy + r * math.sin(math.radians(ang)))


def ngon(cx, cy, r, n, a0=-90):
    return [pol(cx, cy, r, a0 + 360 * i / n) for i in range(n)]


def fill(a, shape, tone, w="main", **k):
    a.wash(shape, tone, **k)
    a.ink(shape, w=w)


def solid(a, shape, tone, w="main", **k):
    """Like fill, but hides what is behind it."""
    a.paper(shape)
    fill(a, shape, tone, w, **k)


SMALL = dict(dx=-1.6, dy=1.3, j=.45)


def ground(a, x0=34, x1=286, y=208):
    a.ink(line(x0, y, x0 + (x1 - x0) * .7, y), w="fine")
    a.ink(line(x0 + (x1 - x0) * .76, y, x1, y), w="fine")


def arrow(a, x1, y1, x2, y2, tone=None, w="main", h=8):
    t = math.degrees(math.atan2(y2 - y1, x2 - x1))
    head = poly([pol(x2, y2, h, t + 150), (x2, y2), pol(x2, y2, h, t - 150)])
    for s in (line(x1, y1, x2, y2), head):
        a.accent(s, tone, w=w) if tone else a.ink(s, w=w)


def sun(a, x, y, r=20, tone="yellow", rays=10):
    fill(a, circle(x, y, r), tone)
    with a.group("art-pulse"):
        for i in range(rays):
            p, q = pol(x, y, r + 6, 360 * i / rays), pol(x, y, r + (15 if i % 2 else 11), 360 * i / rays)
            a.ink(line(p[0], p[1], q[0], q[1]), w="fine", passes=1)


def spark(a, *spots):
    with a.group("art-pulse"):
        for x, y, s in spots:
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)


def star(a, x, y, r=5, tone=None):
    p = [pol(x, y, r if i % 2 == 0 else r * .42, -90 + 36 * i) for i in range(10)]
    if tone:
        a.wash(poly(p, closed=True), tone, **SMALL)
    a.ink(poly(p, closed=True), w="fine", passes=1)


def leaf(a, x, y, L, ang, tone="green", w="fine"):
    p = rot([(x, y), (x + L * .35, y - L * .26), (x + L, y), (x + L * .4, y + L * .24)], ang, x, y)
    fill(a, curve(p, closed=True), tone, w, **SMALL)
    q = rot([(x + L * .15, y), (x + L * .75, y)], ang, x, y)
    a.ink(line(*q[0], *q[1]), w="hair", passes=1)


def plant(a, x, y, h, pairs=2, tone="green", lean=0, L=22):
    top = (x + lean, y - h)
    a.ink(curve([(x, y), (x + lean * .2, y - h * .5), top]), w="main")
    for i in range(pairs):
        t = (i + 1) / (pairs + .35)
        px, py = x + lean * t * t, y - h * t
        leaf(a, px, py, L * (1 - .18 * i), -28, tone)
        leaf(a, px, py + 3, L * (1 - .18 * i), -152, tone)


def pot(a, x, y, w=44, h=34, tone="orange"):
    fill(a, poly([(x - w / 2, y - h), (x + w / 2, y - h), (x + w * .36, y), (x - w * .36, y)], closed=True), tone, dx=-2, dy=1.6)
    solid(a, rect(x - w / 2 - 4, y - h - 9, w + 8, 10, 2), tone, dx=-1.6, dy=1.2)


def tree(a, x, y, h=90, tone="green", bare=False):
    fill(a, poly([(x - 5, y), (x - 4, y - h * .45), (x + 4, y - h * .45), (x + 6, y)], closed=True), "brown", "fine", **SMALL)
    if bare:
        for dx, dy in ((-24, .8), (22, .85), (-10, 1), (12, .98), (-30, .6), (30, .62)):
            a.ink(curve([(x, y - h * .42), (x + dx * .4, y - h * (dy - .15)), (x + dx, y - h * dy)]), w="fine")
        return
    c = [(x - h * .3, y - h * .5), (x - h * .33, y - h * .75), (x - h * .1, y - h), (x + h * .18, y - h * .96), (x + h * .34, y - h * .7), (x + h * .28, y - h * .46), (x, y - h * .4)]
    solid(a, curve(c, closed=True), tone)


def beaker(a, x, y, w=60, h=70, level=.6, tone="blue", marks=True):
    l, r_, t = x - w / 2, x + w / 2, y - h
    if level:
        ly = y - h * level
        a.wash(poly([(l + 2, ly), (r_ - 2, ly), (r_ - 2, y - 2), (l + 2, y - 2)], closed=True), tone, dx=-2, dy=1)
        a.accent(curve([(l + 2, ly), (x - w * .2, ly - 1.5), (x + w * .2, ly + 1.5), (r_ - 2, ly)]), tone)
    a.ink(path("M%g %g L%g %g Q%g %g %g %g L%g %g Q%g %g %g %g L%g %g" % (l - 5, t - 4, l, t + 3, l, y, l + 7, y, r_ - 7, y, r_, y, r_, y - 7, r_, t)))
    if marks:
        for i in (1, 2, 3):
            a.ink(line(r_ - 12, y - h * .2 * i, r_ - 4, y - h * .2 * i), w="hair", passes=1)
    a.hl(line(l + 8, t + 12, l + 8, y - 14), w="fine")


def tube(a, x, y, h=80, level=.5, tone="teal", w=18):
    r_ = w / 2
    body = [(x - r_, y - h), (x - r_, y - r_)] + pts(arc(x, y - r_, r_, 180, 0), 4) + [(x + r_, y - h)]
    if level:
        ly = y - h * level
        a.wash(curve([(x - r_ + 1, ly), (x + r_ - 1, ly), (x + r_ - 1, y - r_), (x, y - 1), (x - r_ + 1, y - r_)], closed=True), tone, dx=-1.2, dy=.6, j=.4)
        a.accent(line(x - r_ + 1, ly, x + r_ - 1, ly), tone)
    a.ink(path("M%g %g L%g %g Q%g %g %g %g Q%g %g %g %g L%g %g" % (x - r_, y - h, x - r_, y - r_, x - r_, y, x, y, x + r_, y, x + r_, y - r_, x + r_, y - h)))
    a.ink(line(x - r_ - 4, y - h, x + r_ + 4, y - h))


def thermo(a, x, y, h=100, level=.6, tone="red", w=12):
    """A thermometer: bulb at (x, y), tube h high, filled to level."""
    a.paper(rect(x - w / 2, y - h, w, h, w / 2))
    a.wash(rect(x - w * .22, y - h * level, w * .44, h * level, 1), tone, dx=0, dy=0, j=.2)
    a.ink(path("M%g %g L%g %g Q%g %g %g %g Q%g %g %g %g L%g %g" % (x - w / 2, y - 9, x - w / 2, y - h + 6, x - w / 2, y - h - 2, x, y - h - 2, x + w / 2, y - h - 2, x + w / 2, y - h + 6, x + w / 2, y - 9)))
    solid(a, circle(x, y, w * .85), tone, dx=-1, dy=1)
    for i in range(1, 7):
        a.ink(line(x + w / 2 + 3, y - 12 - (h - 20) * i / 7, x + w / 2 + (10 if i % 2 else 7), y - 12 - (h - 20) * i / 7), w="hair", passes=1)


def axes(a, x, y, w, h):
    a.ink(poly([(x, y - h), (x, y), (x + w, y)]))
    a.ink(poly([(x - 5, y - h + 8), (x, y - h - 1), (x + 5, y - h + 8)]), w="fine")
    a.ink(poly([(x + w - 8, y - 5), (x + w + 1, y), (x + w - 8, y + 5)]), w="fine")


def card(a, x, y, w, h, tone="blue", r=4):
    c = rect(x, y, w, h, r)
    a.wash(c, tone, dx=6, dy=6, under=True)
    a.paper(c)
    a.ink(c)


def rows(a, x, y, w, n, gap=10, last=.6):
    for i in range(n):
        a.ink(line(x, y + gap * i, x + w * (last if i == n - 1 else 1), y + gap * i), w="hair", passes=1)


def bars(a, x, y, hs, bw=14, gap=6, tones=("blue",)):
    for i, h in enumerate(hs):
        fill(a, rect(x + i * (bw + gap), y - h, bw, h), tones[i % len(tones)], "fine", **SMALL)


def bulb(a, x, y, r=16, on=True, down=False):
    """A light bulb, glass centre (x, y). down: hangs from its cap."""
    s = -1 if down else 1
    if on:
        a.wash(circle(x, y, r), "yellow", dx=-1.5, dy=1.5)
    a.ink(arc(x, y, r, 130 if s > 0 else -50, 410 if s > 0 else 230))
    a.ink(rect(x - r * .42, y + s * r * 1.12 - r * .3, r * .84, r * .62, 2), w="fine")
    a.ink(poly([(x - r * .35, y + s * r * .75), (x - r * .25, y), (x, y + s * r * .25), (x + r * .25, y), (x + r * .35, y + s * r * .75)]), w="hair")
    if on:
        with a.group("art-pulse"):
            for k in range(7):
                g = (180 if s > 0 else 0) + 30 * k
                p, q = pol(x, y, r + 5, g), pol(x, y, r + 11, g)
                a.ink(line(*p, *q), w="fine", passes=1)


def tick(a, x, y, s=8, tone="green"):
    a.accent(poly([(x - s, y), (x - s * .3, y + s * .7), (x + s, y - s * .8)]), tone, w="main")


def cross(a, x, y, s=6, tone="red"):
    a.accent(line(x - s, y - s, x + s, y + s), tone, w="main")
    a.accent(line(x - s, y + s, x + s, y - s), tone, w="main")


def cube(a, x, y, s, top="pink", left="pink", right="pink", w="main", o=(1, .72, .5)):
    """An isometric cube; (x, y) is its front bottom corner."""
    c, h = s * .866, s * .5
    T = poly([(x, y - s), (x - c, y - s - h), (x, y - 2 * s), (x + c, y - s - h)], closed=True)
    L = poly([(x, y), (x - c, y - h), (x - c, y - h - s), (x, y - s)], closed=True)
    R = poly([(x, y), (x + c, y - h), (x + c, y - h - s), (x, y - s)], closed=True)
    for f, t, op in ((T, top, o[0]), (L, left, o[1]), (R, right, o[2])):
        a.paper(f)
        if t:
            a.wash(f, t, dx=-1.2, dy=1, o=op, j=.35)
        a.ink(f, w=w)


def wave(x0, x1, y, amp=8, wl=40, ph=0):
    n = max(8, int((x1 - x0) / wl * 12))
    return curve([(x0 + (x1 - x0) * i / n, y + amp * math.sin(2 * math.pi * ((x1 - x0) * i / n / wl) + ph)) for i in range(n + 1)])


def cloud(a, x, y, s=1, tone="blue"):
    c = [(x - 28 * s, y), (x - 32 * s, y - 12 * s), (x - 18 * s, y - 20 * s), (x - 4 * s, y - 28 * s), (x + 12 * s, y - 20 * s), (x + 28 * s, y - 14 * s), (x + 28 * s, y)]
    solid(a, curve(c, closed=True), tone, "fine", dx=-2, dy=2)


def magnifier(a, x, y, r=34, ang=45, tone="blue"):
    p, q = pol(x, y, r + 3, ang), pol(x, y, r * 2.05, ang)
    n = (math.cos(math.radians(ang + 90)) * 5, math.sin(math.radians(ang + 90)) * 5)
    fill(a, poly([(p[0] + n[0], p[1] + n[1]), (q[0] + n[0], q[1] + n[1]), (q[0] - n[0], q[1] - n[1]), (p[0] - n[0], p[1] - n[1])], closed=True), "brown", **SMALL)
    a.ink(circle(x, y, r), w="bold")
    a.hl(arc(x, y, r - 7, 190, 235))


def fish(a, x, y, s=1, tone="orange", d=1):
    b = [(x + 22 * s * d, y), (x + 6 * s * d, y - 10 * s), (x - 14 * s * d, y - 2 * s), (x - 14 * s * d, y + 2 * s), (x + 6 * s * d, y + 10 * s)]
    solid(a, curve(b, closed=True), tone, "fine", **SMALL)
    a.ink(poly([(x - 13 * s * d, y), (x - 26 * s * d, y - 9 * s), (x - 23 * s * d, y), (x - 26 * s * d, y + 9 * s), (x - 13 * s * d, y)]), w="fine")
    a.dot(x + 13 * s * d, y - 2 * s, 1.6 * s)


def house(a, x, y, w=50, h=40, tone="orange", roof="red"):
    solid(a, rect(x - w / 2, y - h, w, h), tone, dx=-2, dy=1.5)
    solid(a, poly([(x - w / 2 - 6, y - h), (x, y - h - w * .5), (x + w / 2 + 6, y - h)], closed=True), roof, dx=-2, dy=1.5)
    a.ink(rect(x - 6, y - 20, 12, 20), w="fine")


def tower(a, x, y, w, h, tone="slate", cols=2, floors=4):
    solid(a, rect(x - w / 2, y - h, w, h), tone, dx=-2, dy=1.5)
    for i in range(floors):
        for k in range(cols):
            a.ink(rect(x - w / 2 + w * (k + .5) / cols - 3.5, y - h + 9 + (h - 16) * i / floors, 7, 7), w="hair", passes=1)


def stopwatch(a, x, y, r=30, hand=-50, tone="yellow", sector=True):
    a.ink(rect(x - 5, y - r - 11, 10, 9, 2), w="fine")
    p, q = pol(x, y, r + 1, -45), pol(x, y, r + 8, -45)
    a.ink(line(*p, *q))
    a.paper(circle(x, y, r))
    if sector:
        a.wash(poly([(x, y)] + pts(arc(x, y, r - 5, -90, hand), 3), closed=True), tone, dx=0, dy=0, j=.3)
    a.ink(circle(x, y, r), w="bold")
    for i in range(12):
        p, q = pol(x, y, r - 4, 30 * i), pol(x, y, r - 9, 30 * i)
        a.ink(line(*p, *q), w="hair", passes=1)
    a.ink(line(x, y, *pol(x, y, r - 10, hand)))
    a.dot(x, y, 2.4)


def coin(a, x, y, r=16, tone="yellow", flat=.3):
    solid(a, ellipse(x, y, r, r * flat), tone, "fine", **SMALL)


def coins(a, x, y, n, r=15, tone="yellow"):
    """A stack of n coins standing on y."""
    t, f = y - r * .3 - n * 6, r * .3
    a.wash(poly([(x - r, t), (x + r, t), (x + r, y - f)] + pts(arc(x, y - f, r, 0, 180, ry=f), 4) + [(x - r, y - f)], closed=True), tone, **SMALL)
    a.ink(ellipse(x, t, r, f), w="fine", passes=1)
    a.ink(line(x - r, t, x - r, y - f), w="fine", passes=1); a.ink(line(x + r, t, x + r, y - f), w="fine", passes=1)
    for i in range(1, n + 1):
        a.ink(arc(x, t + i * 6, r, 0, 180, ry=f), w="fine" if i == n else "hair", passes=1)


def big_cube(a, x, y, s, n, tone):
    """An isometric cube made of n x n x n small cubes with edge s; (x, y) is its front bottom corner."""
    c, h, S = s * .866, s * .5, s * n
    P = lambda i, j, k: (x + (i - j) * c, y - (i + j) * h - k * s)
    for f, o in (([(0, 0, n), (n, 0, n), (n, n, n), (0, n, n)], 1), ([(0, 0, 0), (n, 0, 0), (n, 0, n), (0, 0, n)], .55), ([(0, 0, 0), (0, n, 0), (0, n, n), (0, 0, n)], .8)):
        q = poly([P(*p) for p in f], closed=True)
        a.wash(q, tone, dx=-1.5, dy=1.2, o=o, j=.4); a.ink(q, w="bold")
    for m in range(1, n):
        for u, v in (((m, 0, n), (m, n, n)), ((0, m, n), (n, m, n)), ((m, 0, 0), (m, 0, n)), ((0, 0, m), (n, 0, m)), ((0, m, 0), (0, m, n)), ((0, 0, m), (0, n, m))):
            a.ink(line(*P(*u), *P(*v)), w="fine")


def flag(a, x, y, h=40, tone="red"):
    a.ink(line(x, y, x, y - h))
    fill(a, curve([(x, y - h), (x + 12, y - h + 3), (x + 24, y - h), (x + 24, y - h + 14), (x + 12, y - h + 17), (x, y - h + 14)], closed=True), tone, "fine", **SMALL)


def grid(a, x, y, w, h, nx, ny, w_="hair"):
    for i in range(nx + 1):
        a.ink(line(x + w * i / nx, y, x + w * i / nx, y + h), w=w_, passes=1)
    for j in range(ny + 1):
        a.ink(line(x, y + h * j / ny, x + w, y + h * j / ny), w=w_, passes=1)


def grass(a, x0, x1, y, h=10, n=9):
    for i in range(n):
        x = x0 + (x1 - x0) * i / (n - 1)
        a.accent(curve([(x, y), (x + (2 if i % 2 else -2), y - h * .6), (x + (5 if i % 2 else -5), y - h * (1 if i % 3 else .7))]), "green")


def flower(a, x, y, h=30, tone="pink"):
    a.ink(curve([(x, y), (x + 2, y - h * .5), (x, y - h)]), w="fine")
    for i in range(5):
        a.wash(circle(*pol(x, y - h, 5.5, 72 * i), 4), tone, dx=0, dy=0, j=.3)
        a.ink(circle(*pol(x, y - h, 5.5, 72 * i), 4), w="hair", passes=1)
    a.dot(x, y - h, 2.4, "yellow")


def bug(a, x, y, s=1, tone="red"):
    for d in (-1, 1):
        for k in (-5, 0, 5):
            a.ink(line(x + k * s, y, x + (k + 2 * (k > 0) - 2 * (k < 0)) * s, y + d * 9 * s), w="hair", passes=1)
    solid(a, ellipse(x, y, 9 * s, 6.5 * s), tone, "fine", **SMALL)
    a.ink(line(x - 9 * s, y, x + 8 * s, y), w="hair", passes=1)
    a.dot(x + 10 * s, y, 3.2 * s)
    a.dot(x - 3 * s, y - 3 * s, 1.3 * s)
    a.dot(x - 3 * s, y + 3 * s, 1.3 * s)
