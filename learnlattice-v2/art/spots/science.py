"""Science: one bench, three sciences: an atom model on its stand (physics), a bubbling flask (chemistry), a seedling (biology)."""
SIZE = (320, 240)

AC = (168, 82)                  # atom nucleus


def leaf(base, tip, wdt):
    bx, by = base; tx, ty = tip
    dx, dy = tx - bx, ty - by
    L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    return [base, (bx + dx * .35 + nx * wdt, by + dy * .35 + ny * wdt), (bx + dx * .72 + nx * wdt * .7, by + dy * .72 + ny * wdt * .7),
            tip, (bx + dx * .72 - nx * wdt * .7, by + dy * .72 - ny * wdt * .7), (bx + dx * .35 - nx * wdt, by + dy * .35 - ny * wdt)]


def draw(a):
    # ---- bench
    a.ink(line(10, 206, 150, 206), w="fine")
    a.ink(line(166, 206, 310, 206), w="fine")
    a.ink(line(284, 212, 298, 212), w="hair")
    # ---- the atom model: three orbits round a nucleus, on a rod in a wooden base (hero, centre)
    cx, cy = AC
    a.ink(line(cx, cy + 14, cx, 192), w="main")
    base = rect(cx - 30, 192, 60, 14, 4)
    a.wash(base, "amber", dx=-2, dy=1.6, o=0.6)
    a.ink(base, w="main")
    for rot in (0, 60, 120):
        a.ink(ellipse(cx, cy, 70, 24, rot), w="bold" if rot == 0 else "main")
    nuc = [(cx - 5, cy - 4, "indigo"), (cx + 5, cy - 3, "pink"), (cx, cy + 5, "indigo"), (cx + 6, cy + 6, "pink"), (cx - 6, cy + 5, "pink")]
    for x, y, tone in nuc:
        a.paper(circle(x, y, 6))
        a.wash(circle(x, y, 6), tone, dx=-1, dy=1)
        a.ink(circle(x, y, 6), w="fine")
    with a.group("art-pulse"):
        for rot, t in ((0, 20), (60, 200), (120, 300)):
            c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
            x, y = 70 * math.cos(math.radians(t)), 24 * math.sin(math.radians(t))
            ex, ey = cx + x * c - y * s, cy + x * s + y * c
            a.dot(ex, ey, 5.2, "indigo")
            a.dot(ex - 1.5, ey - 1.5, 1.4, "hl")
    # ---- the flask (left): amber liquid, bubbles
    a.wash(curve([(42, 168), (56, 165), (70, 169), (84, 165), (94, 168), (104, 194), (98, 203), (38, 203), (32, 194)],
                 closed=True), "amber")
    a.accent(curve([(42, 168), (56, 165), (70, 169), (84, 165), (94, 168)]), "orange")
    a.ink(path("M58 114 L58 146 L30 194 Q26 205 38 205 L98 205 Q110 205 106 194 L78 146 L78 114"), w="main")
    a.ink(rect(54, 106, 28, 8, 3), w="fine")
    a.hl(curve([(52, 156), (44, 170), (40, 182)]), w="fine")
    for i, (x, y, r) in enumerate([(56, 192, 3.4), (74, 184, 2.6), (86, 194, 3.6)]):
        with a.group("art-bubble art-d%d" % i):
            a.ink(circle(x, y, r), w="hair", passes=1)
    # ---- the seedling in a small pot (right)
    pot = poly([(250, 170), (296, 170), (290, 205), (256, 205)], closed=True)
    a.wash(pot, "green", o=0.35)
    a.ink(pot, w="main")
    a.ink(rect(246, 162, 54, 9, 3), w="main")
    a.ink(curve([(273, 162), (275, 140), (270, 118), (274, 100)]), w="main")
    for base, tip, wd in (((274, 140), (248, 124), 9), ((272, 122), (298, 106), 9), ((274, 102), (262, 80), 7)):
        L = curve(leaf(base, tip, wd), closed=True)
        a.wash(L, "green")
        a.ink(L, w="main")
    a.hl(line(258, 176, 261, 198), w="fine")
