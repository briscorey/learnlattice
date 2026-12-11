"""Virtual labs: a laptop running a pendulum simulation with a live graph, beside a real beaker on the bench."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- laptop (hero): screen, keyboard deck
    scr = rect(54, 34, 176, 118, 8)
    a.wash(scr, "indigo", dx=7, dy=7, under=True)
    a.paper(scr)
    a.ink(scr, w="bold")
    a.ink(rect(64, 44, 156, 98, 3), w="fine")
    deck = path("M48 160 L236 160 L252 196 Q254 202 246 202 L32 202 Q24 202 26 196 Z")
    a.wash(deck, "slate", o=0.7)
    a.ink(deck, w="main")
    a.ink(line(54, 152, 230, 152), w="fine")
    a.ink(rect(118, 186, 48, 10, 3), w="fine", passes=1)
    for r in range(2):
        y = 168 + r * 9
        for k in range(9):
            x = 60 + k * 18 + r * 5
            a.ink(line(x, y, x + 10, y), w="hair", passes=1)
    # ---- the simulation on screen: a pendulum on a stand (left), a live graph (right)
    a.ink(line(78, 54, 128, 54), w="fine")
    a.ink(line(84, 54, 84, 132), w="fine")
    a.ink(line(74, 132, 96, 132), w="fine")
    with a.group("art-sway", origin=(110, 55)):
        a.ink(line(110, 55, 110, 108), w="hair", passes=1)
        a.wash(circle(110, 114, 8), "amber", dx=-1.2, dy=1.2)
        a.ink(circle(110, 114, 8), w="fine")
    a.accent(arc(110, 55, 64, 72, 108), "amber", w="hair")
    gx0, gy0 = 144, 128
    a.ink(line(gx0, 56, gx0, gy0), w="hair", passes=1)
    a.ink(line(gx0, gy0, 210, gy0), w="hair", passes=1)
    wave = [(gx0 + t, 92 - 26 * math.exp(-t / 30) * math.cos(t / 4.2)) for t in range(0, 64, 2)]
    a.accent(curve(wave), "pink", w="main")
    a.dot(wave[-1][0], wave[-1][1], 2.6, "pink")
    a.hl(line(70, 50, 70, 70), w="fine")
    # ---- a real beaker beside it
    a.wash(curve([(270, 160), (280, 157), (290, 161), (300, 157), (306, 160), (306, 200), (270, 200)], closed=True), "amber")
    a.accent(curve([(270, 160), (280, 157), (290, 161), (300, 157), (306, 160)]), "amber")
    a.ink(path("M264 128 L268 133 L268 202 L308 202 L308 133 L312 128"), w="main")
    for y in (144, 152):
        a.ink(line(268, y, 274, y), w="hair", passes=1)
    a.hl(line(274, 168, 274, 194), w="fine")
    for i, (x, y, r) in enumerate([(282, 188, 2.6), (294, 178, 2), (288, 170, 1.6)]):
        with a.group("art-bubble art-d%d" % i):
            a.ink(circle(x, y, r), w="hair", passes=1)
    # ---- bench
    a.ink(line(14, 206, 120, 206), w="fine")
    a.ink(line(180, 206, 308, 206), w="fine")
    with a.group("art-pulse"):
        for x, y, s in ((262, 54, 7), (290, 92, 4)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
