"""Home "Explore the lattice" map (layouts/partials/home/map.html): the land the LearnLattice logo becomes. Sea, a labs island, the main island
with hills, a river (the EAL bridge crosses it) and a coast for the lighthouse. Places are drawn as separate spots
(home-map-*) and roads are the logo's lattice lines, drawn by the page; this is only the land and water."""
SIZE = (645, 434)
# Drawn in a 1400 x 700 plan (the page places the lattice nodes in those units), cropped to plan x 360..1400
# (X0: the open sea on the left is cut away) and scaled by K into the viewBox,
# which keeps the hand's knot spacing, and so the file size, inside the 14 KB spot budget.
K = 868 / 1400
X0 = 360
_curve, _poly, _line, _circle, _ellipse = curve, poly, line, circle, ellipse


def curve(p, closed=False):
    return _curve([((x - X0) * K, y * K) for x, y in p], closed=closed)


def poly(p, closed=False):
    return _poly([((x - X0) * K, y * K) for x, y in p], closed=closed)


def line(x1, y1, x2, y2):
    return _line((x1 - X0) * K, y1 * K, (x2 - X0) * K, y2 * K)


def circle(x, y, r):
    return _circle((x - X0) * K, y * K, r * K)


def ellipse(x, y, rx, ry):
    return _ellipse((x - X0) * K, y * K, rx * K, ry * K)


MAIN = [(800, 34), (905, 16), (1030, 40), (1170, 72), (1268, 140), (1300, 250), (1286, 372), (1236, 452),
        (1140, 500), (1052, 548), (996, 628), (930, 676), (842, 670), (796, 612), (744, 548), (650, 512),
        (560, 470), (508, 398), (520, 322), (590, 290), (700, 276), (772, 232), (792, 140)]
LABS = [(560, 92), (628, 66), (706, 80), (750, 138), (742, 214), (690, 252), (610, 258), (548, 226), (522, 160)]
RIVER = [(1006, 120), (984, 196), (920, 250), (820, 300), (720, 340), (640, 356), (560, 372), (506, 384)]


def tree(a, x, y, s=1.0, tone="green"):
    a.wash(circle(x, y - 14 * s, 11 * s), tone)
    a.ink(circle(x, y - 14 * s, 11 * s), w="fine")
    a.ink(line(x, y - 3 * s, x, y + 6 * s), w="fine")


def draw(a):
    # land
    a.wash(curve(MAIN, closed=True), "green", o=0.75)
    a.wash(curve(LABS, closed=True), "yellow", o=0.8)
    a.ink(curve(MAIN, closed=True), w="bold")
    a.ink(curve(LABS, closed=True), w="main")
    # fields and a sandy bay on the main island
    a.wash(curve([(1050, 240), (1150, 228), (1196, 280), (1150, 318), (1060, 300)], closed=True), "yellow", o=0.7)
    # river
    a.accent(curve(RIVER), "blue", w=5.6)
    a.accent(curve([(x, y - 6) for x, y in RIVER[1:-1]]), "teal", w="fine")
    a.ink(curve([(x - 2, y - 7) for x, y in RIVER[:-1]]), w="fine")
    a.ink(curve([(x + 2, y + 7) for x, y in RIVER[:-1]]), w="fine")
    # hills behind the tower and the spring of the river
    for x, y, w_, h in ((960, 150, 70, 64), (1040, 128, 60, 52), (816, 120, 54, 40)):
        a.wash(poly([(x - w_, y), (x, y - h), (x + w_, y)], closed=True), "brown", o=0.7)
        a.ink(curve([(x - w_, y), (x - w_ * 0.4, y - h * 0.8), (x, y - h), (x + w_ * 0.5, y - h * 0.6), (x + w_, y)]))
    # woods
    for x, y, s in ((1210, 210, 1), (1080, 520, 1), (560, 430, .9)):
        tree(a, x, y, s, "green" if x % 2 == 0 else "teal")
    # little islets: the logo's four faint outer nodes
    for x, y, r in ((430, 107, 26), (1350, 107, 22), (430, 420, 30), (1350, 420, 24)):
        a.wash(ellipse(x, y, r, r * 0.55), "brown", o=0.6)
        a.ink(ellipse(x, y, r, r * 0.55), w="fine")
    # waves on the open sea (some breathe)
    waves = [(430, 250), (470, 40), (1330, 260), (420, 560), (560, 640), (700, 600), (1180, 630)]
    for i, (x, y) in enumerate(waves):
        sh = curve([(x - 22, y), (x - 11, y - 6), (x, y), (x + 11, y - 6), (x + 22, y)])
        if i % 3 == 0:
            with a.group("art-float art-d%d" % (i % 4)):
                a.accent(sh, "blue", w="main")
        else:
            a.accent(sh, "blue", w="main")
    # compass rose, bottom right of the sea
    with a.group("art-sway", origin=((1300 - X0) * K, 640 * K)):
        a.ink(circle(1300, 640, 26), w="fine")
        a.wash(poly([(1300, 604), (1310, 640), (1300, 676), (1290, 640)], closed=True), "red", dx=-1.5, dy=1.2)
        a.ink(poly([(1300, 604), (1310, 640), (1300, 676), (1290, 640)], closed=True), w="fine")
        a.ink(line(1266, 640, 1334, 640), w="hair")
    a.dot((1300 - X0) * K, 640 * K, 2.2)
