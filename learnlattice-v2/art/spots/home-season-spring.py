"""Home season, spring (March to May): a bean sprouting in a beaker of soil with its roots showing through the glass,
a ruler measuring how tall it has grown, a ladybird on the ruler and a small rain cloud."""
SIZE = (320, 240)


def leaf(a, base, tip, tone="green", bulge=16):
    bx, by = base
    tx, ty = tip
    mx, my = (bx + tx) / 2, (by + ty) / 2
    dx, dy = tx - bx, ty - by
    n = math.hypot(dx, dy) or 1
    px, py = -dy / n * bulge, dx / n * bulge
    shape = curve([base, (mx + px, my + py), tip, (mx - px * 0.7, my - py * 0.7)], closed=True)
    a.wash(shape, tone)
    a.ink(shape, w="main")
    a.ink(line(bx, by, mx + (tx - mx) * 0.6, my + (ty - my) * 0.6), w="hair", passes=1)


def draw(a):
    # bench
    a.ink(line(22, 222, 150, 222), w="fine")
    a.ink(line(160, 222, 298, 222), w="fine")
    # beaker with soil and roots
    bx0, bx1, top, bot = 92, 182, 104, 218
    a.paper(rect(bx0, top, bx1 - bx0, bot - top, 6))
    soil = rect(bx0 + 3, 160, bx1 - bx0 - 6, bot - 163, 5)
    a.wash(soil, "brown", o=0.85)
    for x, y in ((106, 176), (128, 196), (160, 182), (170, 204), (116, 206), (146, 170)):
        a.dot(x, y, 1.6, "brown")
    for pts in ([(136, 162), (128, 178), (132, 194), (122, 210)], [(138, 162), (148, 180), (144, 198)],
                [(130, 172), (114, 186)], [(146, 176), (164, 190)]):
        a.ink(curve(pts), w="hair", passes=1)
    a.ink(path("M%d %d L%d %d Q%d %d %d %d L%d %d Q%d %d %d %d L%d %d" % (
        bx0, top, bx0, bot - 6, bx0, bot, bx0 + 6, bot, bx1 - 6, bot, bx1, bot, bx1, bot - 6, bx1, top)), w="bold")
    a.ink(line(bx0 - 6, top, bx1 + 6, top), w="fine")
    for k in range(4):
        y = 128 + k * 22
        a.ink(line(bx1 - 2, y, bx1 - 14, y), w="hair", passes=1)
    a.hl(line(bx0 + 9, top + 12, bx0 + 9, bot - 16), w="fine")
    # the sprout, swaying a little
    with a.group("art-sway", origin=(137, 160)):
        a.ink(curve([(137, 160), (134, 134), (140, 108), (136, 78), (138, 60)]), w="main")
        leaf(a, (136, 96), (102, 80))
        leaf(a, (138, 84), (176, 64))
        leaf(a, (138, 62), (126, 40), bulge=10)
        leaf(a, (138, 62), (156, 42), bulge=10)
    # ruler standing beside it
    r = rect(210, 40, 26, 182, 3)
    a.wash(r, "yellow", dx=-2, dy=1.6)
    a.ink(r, w="main")
    for k in range(16):
        y = 50 + k * 11
        a.ink(line(210, y, 210 + (12 if k % 5 == 0 else 7), y), w="hair", passes=1)
    a.accent(line(176, 60, 206, 60), "green", w="fine")
    # ladybird climbing the ruler
    lb = ellipse(234, 128, 11, 9)
    a.wash(lb, "red", dx=-1.2, dy=1)
    a.ink(lb, w="fine")
    a.ink(line(234, 119, 234, 137), w="hair", passes=1)
    a.dot(234, 117, 3.4)
    for x, y in ((229, 126), (239, 126), (230, 133), (238, 133)):
        a.dot(x, y, 1.5)
    # rain cloud with drops
    cl = curve([(32, 66), (36, 48), (54, 40), (70, 28), (94, 30), (106, 44), (110, 62), (90, 70), (56, 70)], closed=True)
    a.paper(cl)
    a.wash(cl, "blue", o=0.5)
    a.ink(cl, w="main")
    for i, (x, y) in enumerate(((46, 88), (68, 96), (90, 86), (58, 118), (82, 120))):
        with a.group("art-bubble art-d%d" % (i % 4)):
            d = curve([(x, y - 7), (x + 4, y + 2), (x, y + 5), (x - 4, y + 2)], closed=True)
            a.wash(d, "blue", dx=-1, dy=1)
            a.ink(d, w="hair", passes=1)
    # a small sun peeping out
    a.wash(circle(276, 32, 13), "yellow", dx=-1.6, dy=1.3)
    a.ink(circle(276, 32, 13), w="fine")
    for k in range(7):
        t = math.radians(100 + k * 30)
        a.ink(line(276 + 18 * math.cos(t), 32 + 18 * math.sin(t), 276 + 25 * math.cos(t), 32 + 25 * math.sin(t)), w="hair", passes=1)
