"""Fractions and ratios: a pie cut into eighths with one slice lifted out, and a fraction wall of bars below it."""
SIZE = (320, 240)

PC, PR = (104, 124), 58         # pie centre and radius


def draw(a):
    cx, cy = PC
    # ---- bench
    a.ink(line(14, 206, 150, 206), w="fine")
    a.ink(line(166, 206, 186, 206), w="fine")
    a.ink(line(36, 212, 52, 212), w="hair")
    # ---- the plate and the pie: seven of eight slices still in place
    a.ink(ellipse(cx, cy + 4, PR + 12, PR + 10), w="fine")
    body = poly([(cx, cy)] + pts(arc(cx, cy, PR, -45, 270)), closed=True)
    a.wash(body, "orange", o=0.8)
    a.ink(body, w="bold")
    for k in range(0, 7):
        t = math.radians(-90 + 45 * k)
        a.ink(line(cx, cy, cx + PR * math.cos(t), cy + PR * math.sin(t)), w="fine")
    a.ink(arc(cx, cy, PR - 9, -45, 270), w="hair", passes=1)
    a.hl(arc(cx, cy, PR - 20, 150, 200))
    a.dot(cx, cy, 2.6)
    # ---- the lifted slice, floating up and away
    with a.group("art-float"):
        ox, oy = cx + 30, cy - 34
        sl = poly([(ox, oy)] + pts(arc(ox, oy, PR, -90, -45)), closed=True)
        a.paper(sl)
        a.wash(sl, "orange", dx=-2, dy=1.6, o=0.8)
        a.ink(sl, w="main")
        a.ink(arc(ox, oy, PR - 9, -90, -45), w="hair", passes=1)
        a.ink(curve([(ox + 46, oy - 62), (ox + 56, oy - 58), (ox + 62, oy - 48)]), w="hair", passes=1)
        a.ink(curve([(ox + 54, oy - 72), (ox + 66, oy - 66), (ox + 72, oy - 54)]), w="hair", passes=1)
    # ---- the fraction wall on a card: one whole, a half shaded, two quarters shaded
    card = rect(192, 120, 116, 86, 4)
    a.wash(card, "blue", dx=6, dy=6, under=True, o=0.6)
    a.paper(card)
    a.ink(card, w="main")
    a.ink(line(244, 116, 256, 116), w="hair", passes=1)
    x0, w, h = 200, 92, 16
    rows = ((1, 132, "yellow", (0,)), (2, 154, "blue", (0,)), (4, 176, "blue", (0, 1)))
    for n, y, tone, shaded in rows:
        for i in shaded:
            a.wash(rect(x0 + i * w / n, y, w / n, h, 2), tone, dx=-1.5, dy=1.2, o=0.9 if n == 1 else 0.75)
        a.ink(rect(x0, y, w, h, 2), w="main")
        for i in range(1, n):
            a.ink(line(x0 + i * w / n, y, x0 + i * w / n, y + h), w="fine", passes=1)
