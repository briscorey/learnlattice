"""Algebra: a balance in equilibrium: a purple bag of unknown weight and one block on the left, four blocks on the right."""
SIZE = (320, 240)

PIV = (160, 60)                 # beam pivot
L, R = 74, 246                  # pan centres (x)
PAN_Y = 150


def cube(x, y, s, tone, a):
    """A small isometric block standing with its bottom-front corner at (x, y)."""
    dx, dy = s * 0.5, s * 0.28
    front = [(x - s / 2, y - s), (x + s / 2, y - s), (x + s / 2, y), (x - s / 2, y)]
    top = [(x - s / 2, y - s), (x - s / 2 + dx, y - s - dy), (x + s / 2 + dx, y - s - dy), (x + s / 2, y - s)]
    side = [(x + s / 2, y - s), (x + s / 2 + dx, y - s - dy), (x + s / 2 + dx, y - dy), (x + s / 2, y)]
    a.paper(poly([front[3], front[0], top[1], top[2], side[2], front[2]], closed=True))
    a.wash(poly(front, closed=True), tone, dx=-1.5, dy=1.2)
    a.wash(poly(side, closed=True), tone, dx=-1, dy=1, o=0.5)
    a.ink(poly([front[3], front[0], top[1], top[2], side[2], front[2]], closed=True), w="fine")
    a.ink(poly([front[0], front[1], front[2]]), w="fine", passes=1)
    a.ink(line(*front[1], *top[2]), w="hair", passes=1)


def draw(a):
    px, py = PIV
    # ---- bench and the stand
    a.ink(line(18, 206, 140, 206), w="fine")
    a.ink(line(156, 206, 302, 206), w="fine")
    base = poly([(126, 206), (134, 190), (186, 190), (194, 206)], closed=True)
    a.wash(base, "purple")
    a.ink(base, w="main")
    a.ink(line(156, 190, 156, py + 8), w="main")
    a.ink(line(164, 190, 164, py + 8), w="main")
    a.hl(line(158.5, 182, 158.5, 80), w="fine")
    # ---- the beam and pans (gently balancing on the pivot)
    with a.group("art-sway", origin=PIV):
        beam = poly([(L - 6, py - 3), (px, py - 6), (R + 6, py - 3), (R + 6, py + 3), (px, py + 5), (L - 6, py + 3)], closed=True)
        a.wash(beam, "purple", dx=-1.8, dy=1.5)
        a.ink(beam, w="bold")
        a.ink(poly([(px - 9, py - 4), (px, py - 20), (px + 9, py - 4)]), w="main")
        a.dot(px, py, 3.2)
        for x in (L, R):
            a.dot(x, py, 2.4)
            a.ink(line(x, py + 2, x - 34, PAN_Y), w="hair", passes=1)
            a.ink(line(x, py + 2, x + 34, PAN_Y), w="hair", passes=1)
            pan = path("M%s %s Q%s %s %s %s Z" % (x - 40, PAN_Y, x, PAN_Y + 20, x + 40, PAN_Y))
            a.wash(pan, "blue", dx=-1.8, dy=1.5)
            a.ink(pan, w="main")
            a.hl(curve([(x - 26, PAN_Y + 5), (x - 12, PAN_Y + 9)]), w="fine")
        # left pan: the unknown (a tied purple bag marked with a cross) and one block
        bag = curve([(L - 26, PAN_Y), (L - 32, PAN_Y - 18), (L - 22, PAN_Y - 34), (L - 14, PAN_Y - 38), (L - 6, PAN_Y - 34),
                     (L + 4, PAN_Y - 18), (L - 2, PAN_Y)], closed=True)
        a.wash(bag, "purple")
        a.ink(bag, w="main")
        a.ink(curve([(L - 20, PAN_Y - 38), (L - 14, PAN_Y - 44), (L - 8, PAN_Y - 38)]), w="fine")
        a.accent(line(L - 20, PAN_Y - 24, L - 8, PAN_Y - 10), "pink", w="main")
        a.accent(line(L - 8, PAN_Y - 24, L - 20, PAN_Y - 10), "pink", w="main")
        cube(L + 22, PAN_Y, 18, "blue", a)
        # right pan: four blocks, three with one on top
        for (dx, dy) in ((-20, 0), (0, 0), (-10, -18), (20, 0)):
            cube(R + dx, PAN_Y + dy, 18, "blue", a)
    # ---- the equals sign, floating over the pivot
    a.ink(line(146, 24, 174, 24), w="main")
    a.ink(line(146, 33, 174, 33), w="main")
