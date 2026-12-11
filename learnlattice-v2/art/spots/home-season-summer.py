"""Home season, summer (June and July, exams then the holiday): a marked revision card on a clipboard, an hourglass
running down, a sun, and a paper boat waiting for the holiday."""
SIZE = (320, 240)


def draw(a):
    # bench / desk
    a.ink(line(18, 222, 170, 222), w="fine")
    a.ink(line(180, 222, 302, 222), w="fine")
    # clipboard with a marked paper
    board = poly([(44, 52), (150, 44), (160, 214), (54, 222)], closed=True)
    a.wash(board, "pink", dx=7, dy=7, under=True)
    a.wash(board, "brown", o=0.7)
    a.ink(board, w="bold")
    sheet = poly([(56, 66), (142, 60), (150, 204), (64, 210)], closed=True)
    a.paper(sheet)
    a.ink(sheet, w="main")
    clip = rect(82, 36, 40, 18, 4)
    a.wash(clip, "slate", dx=-1.4, dy=1.2)
    a.ink(clip, w="main")
    for i in range(5):
        y = 88 + i * 24
        a.ink(line(68, y + 1 - i * 0.6, 112, y - 2 - i * 0.6), w="hair", passes=1)
        a.accent(poly([(118, y - 3), (123, y + 3), (134, y - 10)]), "green", w="main")
    a.accent(curve([(70, 196), (96, 190), (124, 194)]), "pink", w="fine")
    # hourglass, sand running
    hx, ht, hb = 210, 120, 216
    a.ink(line(hx - 26, ht, hx + 26, ht), w="main")
    a.ink(line(hx - 26, hb, hx + 26, hb), w="main")
    glass = path("M%d %d Q%d %d %d %d Q%d %d %d %d L%d %d Q%d %d %d %d Q%d %d %d %d Z" % (
        hx - 20, ht + 4, hx - 20, ht + 34, hx - 3, 168, hx - 20, 186, hx - 20, hb - 4,
        hx + 20, hb - 4, hx + 20, 186, hx + 3, 168, hx + 20, ht + 34, hx + 20, ht + 4))
    a.paper(glass)
    a.wash(curve([(hx - 14, 148), (hx, 146), (hx + 14, 148), (hx + 4, 162), (hx - 4, 162)], closed=True), "yellow")
    a.wash(curve([(hx - 19, hb - 5), (hx - 12, 196), (hx, 186), (hx + 12, 196), (hx + 19, hb - 5)], closed=True), "yellow")
    a.ink(glass, w="bold")
    a.hl(curve([(hx - 13, ht + 12), (hx - 11, ht + 30)]), w="fine")
    with a.group("art-pulse"):
        a.accent(line(hx, 168, hx, 186), "amber", w="fine")
    for x in (hx - 26, hx + 26):
        a.ink(line(x + (3 if x < hx else -3), ht, x + (3 if x < hx else -3), hb), w="fine")
    # sun
    sx, sy = 268, 54
    a.wash(circle(sx, sy, 22), "yellow")
    a.wash(circle(sx + 4, sy + 4, 12), "orange", o=0.5)
    a.ink(circle(sx, sy, 22), w="main")
    with a.group("art-pulse"):
        for k in range(10):
            t = math.radians(k * 36 + 8)
            a.ink(line(sx + 30 * math.cos(t), sy + 30 * math.sin(t), sx + 40 * math.cos(t), sy + 40 * math.sin(t)), w="fine")
    # paper boat, waiting for the holiday
    boat = poly([(250, 196), (298, 196), (288, 214), (260, 214)], closed=True)
    sail = poly([(262, 196), (276, 168), (288, 196)], closed=True)
    a.wash(boat, "blue", dx=-1.6, dy=1.4)
    a.ink(boat, w="main")
    a.paper(sail)
    a.ink(sail, w="main")
    a.accent(curve([(240, 222), (256, 218), (272, 222), (288, 218), (304, 222)]), "blue", w="fine")
