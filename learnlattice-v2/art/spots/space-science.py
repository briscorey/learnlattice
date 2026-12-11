"""Space science: a ringed planet with a small moon on its orbit, a telescope on a hill pointing up at it, and stars."""
SIZE = (320, 240)

PC, PR = (206, 98), 46          # planet centre and radius
RING = (82, 20, -16)            # ring rx, ry, rotation


def ring_points(rx, ry, rot, n=120):
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    out = []
    for i in range(n + 1):
        t = 2 * math.pi * i / n
        x, y = rx * math.cos(t), ry * math.sin(t)
        out.append((PC[0] + x * c - y * s, PC[1] + x * s + y * c, math.sin(t) > 0))
    return out


def star(x, y, r):
    k = r * 0.28
    return curve([(x, y - r), (x + k, y - k), (x + r, y), (x + k, y + k), (x, y + r), (x - k, y + k), (x - r, y),
                  (x - k, y - k)], closed=True)


def draw(a):
    cx, cy = PC
    # ---- planet: indigo, with soft bands
    a.wash(circle(cx, cy, PR), "indigo")
    a.wash(curve([(cx - 44, cy + 8), (cx, cy + 14), (cx + 44, cy + 4), (cx + 40, cy + 18), (cx, cy + 28),
                  (cx - 38, cy + 22)], closed=True), "indigo", o=0.6)
    a.ink(circle(cx, cy, PR), w="bold")
    a.ink(curve([(cx - 40, cy - 20), (cx - 6, cy - 26), (cx + 34, cy - 30)]), w="hair", passes=1)
    a.ink(curve([(cx - 46, cy + 2), (cx, cy - 4), (cx + 46, cy - 10)]), w="hair", passes=1)
    a.hl(arc(cx, cy, PR - 10, 200, 248))
    # ---- ring: yellow band; the back half hides behind the planet
    rx, ry, rot = RING
    outer = ring_points(rx, ry, rot)
    inner = ring_points(rx - 14, ry - 6, rot)
    front_o = [(x, y) for x, y, f in outer if f]
    front_i = [(x, y) for x, y, f in inner if f]
    a.wash(poly(front_o + front_i[::-1], closed=True), "yellow", dx=-2, dy=1.6, j=0.5)
    a.ink(poly(front_o), w="main")
    a.ink(poly(front_i), w="fine")
    for pts_ in (outer, inner):
        run = []
        for x, y, f in pts_ + [(0, 0, True)]:
            if not f and math.dist((x, y), PC) > PR + 2:
                run.append((x, y))
            else:
                if len(run) > 2:
                    a.ink(poly(run), w="main" if pts_ is outer else "fine")
                run = []
    # ---- the moon's orbit (dotted) and the moon going round
    for deg in range(0, 360, 12):
        a.ink(arc(cx, cy, 98, deg, deg + 4), w="hair", passes=1)
    with a.group("art-orbit", origin=PC):
        mx, my = cx - 98 * math.cos(math.radians(35)), cy - 98 * math.sin(math.radians(35))
        a.paper(circle(mx, my, 9))
        a.wash(circle(mx, my, 9), "slate", dx=-1.5, dy=1.2)
        a.ink(circle(mx, my, 9), w="main")
        a.dot(mx + 2, my + 2, 1.4)
    # ---- stars: washed yellow sparkles and dots
    for x, y, r in ((54, 40, 11), (286, 26, 8), (112, 92, 6)):
        s = star(x, y, r)
        a.wash(s, "yellow", dx=-1.2, dy=1, j=0.4)
        a.ink(s, w="fine")
    for x, y, r in ((24, 90, 1.8), (150, 20, 2), (300, 170, 2), (90, 140, 1.6), (250, 220, 1.6)):
        a.dot(x, y, r)
    # ---- telescope on its tripod, on a little hill (bottom left)
    a.ink(curve([(12, 214), (50, 200), (94, 198), (130, 212)]), w="fine")
    T = lambda p: (60 + p[0] * math.cos(math.radians(-32)) - p[1] * math.sin(math.radians(-32)),
                   160 + p[0] * math.sin(math.radians(-32)) + p[1] * math.cos(math.radians(-32)))
    tube = poly([T(p) for p in ((-26, -8), (34, -10), (34, 10), (-26, 8))], closed=True)
    a.wash(tube, "indigo", dx=-1.8, dy=1.5)
    a.paper(tube)
    a.wash(tube, "indigo", dx=-1.8, dy=1.5)
    a.ink(tube, w="main")
    a.ink(poly([T(p) for p in ((34, -13), (44, -13), (44, 13), (34, 13))], closed=True), w="main")
    a.ink(poly([T(p) for p in ((-26, -5), (-34, -4), (-34, 4), (-26, 5))], closed=True), w="fine")
    a.hl(line(*T((-18, -3)), *T((26, -4))), w="fine")
    for fx in (44, 62, 80):
        a.ink(line(62, 166, fx, 200), w="fine")
