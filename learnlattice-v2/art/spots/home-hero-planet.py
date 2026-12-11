"""Home hero object: a ringed planet with a small moon on its orbit."""
SIZE = (200, 200)
PC, PR = (100, 100), 40


def draw(a):
    cx, cy = PC
    a.wash(circle(cx, cy, PR), "indigo")
    a.wash(curve([(cx - 38, cy + 8), (cx, cy + 14), (cx + 38, cy + 4), (cx + 34, cy + 18), (cx, cy + 26),
                  (cx - 32, cy + 20)], closed=True), "indigo", o=0.6)
    a.ink(circle(cx, cy, PR), w="bold")
    a.ink(curve([(cx - 36, cy - 14), (cx, cy - 20), (cx + 34, cy - 24)]), w="hair", passes=1)
    a.hl(arc(cx, cy, PR - 9, 200, 248))
    rot = math.radians(-14)
    c, s = math.cos(rot), math.sin(rot)

    def ring(rx, ry):
        o = []
        for i in range(0, 61):
            t = math.pi * i / 60
            x, y = rx * math.cos(t), ry * math.sin(t)
            o.append((cx + x * c - y * s, cy + x * s + y * c))
        return o
    outer, inner = ring(72, 18), ring(58, 12)
    a.wash(poly(outer + inner[::-1], closed=True), "yellow", dx=-2, dy=1.6, j=0.5)
    a.ink(poly(outer), w="main")
    a.ink(poly(inner), w="fine")
    for deg in range(0, 360, 14):
        a.ink(arc(cx, cy, 86, deg, deg + 5), w="hair", passes=1)
    with a.group("art-orbit", origin=PC):
        mx, my = cx - 86 * math.cos(math.radians(40)), cy - 86 * math.sin(math.radians(40))
        a.paper(circle(mx, my, 8))
        a.wash(circle(mx, my, 8), "slate", dx=-1.5, dy=1.2)
        a.ink(circle(mx, my, 8), w="main")
