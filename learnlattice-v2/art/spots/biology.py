"""Biology: a seedling in a pot, and a magnifying glass hovering over one of its leaves, showing the cells inside."""
SIZE = (320, 240)

LC, LR = (214, 92), 56          # lens centre and radius


def leaf(base, tip, wdt):
    """A leaf outline from its base to its tip, bulging wdt to each side."""
    bx, by = base; tx, ty = tip
    dx, dy = tx - bx, ty - by
    L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    m1 = (bx + dx * 0.35 + nx * wdt, by + dy * 0.35 + ny * wdt)
    m2 = (bx + dx * 0.35 - nx * wdt, by + dy * 0.35 - ny * wdt)
    q1 = (bx + dx * 0.72 + nx * wdt * 0.7, by + dy * 0.72 + ny * wdt * 0.7)
    q2 = (bx + dx * 0.72 - nx * wdt * 0.7, by + dy * 0.72 - ny * wdt * 0.7)
    return [base, m1, q1, tip, q2, m2]


def draw(a):
    # ---- bench
    a.ink(line(20, 206, 150, 206), w="fine")
    a.ink(line(166, 206, 300, 206), w="fine")
    a.ink(line(40, 212, 54, 212), w="hair")
    # ---- the pot (pink) with soil
    pot = poly([(52, 152), (126, 152), (118, 205), (60, 205)], closed=True)
    a.wash(pot, "pink")
    a.ink(pot, w="main")
    rim = rect(46, 142, 86, 13, 3)
    a.wash(rim, "pink", dx=-2, dy=1.5)
    a.paper(rim)
    a.wash(rim, "pink", dx=-2, dy=1.5)
    a.ink(rim, w="main")
    a.ink(curve([(56, 143), (74, 138), (92, 140), (110, 137), (124, 143)]), w="fine")
    a.hl(line(64, 162, 68, 196), w="fine")
    # ---- the seedling: a curving stem and four leaves (one reaching toward the lens)
    a.ink(curve([(89, 140), (92, 116), (86, 92), (92, 64), (90, 46)]), w="main")
    leaves = [((90, 118), (52, 100), 10), ((88, 98), (128, 74), 11), ((88, 74), (58, 54), 9), ((90, 50), (110, 30), 7)]
    for base, tip, wd in leaves:
        L = curve(leaf(base, tip, wd), closed=True)
        a.wash(L, "green")
        a.ink(L, w="main")
        mid = ((base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2)
        a.ink(line(base[0], base[1], mid[0] + (tip[0] - base[0]) * 0.25, mid[1] + (tip[1] - base[1]) * 0.25), w="hair", passes=1)
    # ---- the magnifying glass, hovering: inside it, the leaf's cells, close up
    cx, cy = LC
    with a.group("art-float"):
        t = math.radians(48)
        h0 = (cx + (LR + 4) * math.cos(t), cy + (LR + 4) * math.sin(t))
        h1 = (cx + (LR + 62) * math.cos(t), cy + (LR + 62) * math.sin(t))
        nx, ny = -math.sin(t), math.cos(t)
        handle = poly([(h0[0] + nx * 7, h0[1] + ny * 7), (h1[0] + nx * 8, h1[1] + ny * 8),
                       (h1[0] - nx * 8, h1[1] - ny * 8), (h0[0] - nx * 7, h0[1] - ny * 7)], closed=True)
        a.wash(handle, "yellow", dx=-1.8, dy=1.5)
        a.ink(handle, w="main")
        a.paper(circle(cx, cy, LR))
        # plant cells: brick-like rounded cells, each with a nucleus and a few chloroplasts
        cw, ch = 30, 21
        for row in range(-3, 4):
            for col in range(-3, 4):
                x = cx - cw / 2 + col * cw + (cw / 2 if row % 2 else 0)
                y = cy - ch / 2 + row * ch
                corners = [(x, y), (x + cw, y), (x, y + ch), (x + cw, y + ch)]
                if any(math.dist(p, LC) > LR - 5 for p in corners):
                    continue
                c = rect(x + 1.5, y + 1.5, cw - 3, ch - 3, 5)
                a.wash(c, "green", dx=-1.5, dy=1.2, o=0.55 + 0.1 * ((row + col) % 3))
                a.ink(c, w="fine")
                a.dot(x + cw * 0.62, y + ch * 0.5, 2.6, "pink")
                a.dot(x + cw * 0.3, y + ch * 0.35, 1.3, "green")
                a.dot(x + cw * 0.35, y + ch * 0.7, 1.3, "green")
        a.ink(circle(cx, cy, LR), w="bold")
        a.ink(circle(cx, cy, LR + 6), w="fine")
        a.hl(arc(cx, cy, LR - 10, 200, 240))
        a.hl(arc(cx, cy, LR - 10, 248, 256), w="fine")
    # ---- a few sparkles: something to notice
    for x, y, s in ((150, 34, 6), (290, 30, 5)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
