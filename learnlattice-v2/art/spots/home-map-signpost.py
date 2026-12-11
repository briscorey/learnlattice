"""Home map place (layouts/partials/home/map.html): the Grade 6 to 9 path. A signpost with four arms over stepping stones."""
SIZE = (200, 170)


def arm(a, y, left, tone):
    if left:
        pts = [(98, y), (98, y + 14), (52, y + 14), (44, y + 7), (52, y)]
    else:
        pts = [(102, y), (102, y + 14), (148, y + 14), (156, y + 7), (148, y)]
    a.paper(poly(pts, closed=True))
    a.wash(poly(pts, closed=True), tone, dx=-1.8, dy=1.6)
    a.ink(poly(pts, closed=True), w="main")


def draw(a):
    for x, y, rx in ((60, 156, 16), (100, 160, 18), (142, 154, 15), (176, 146, 10), (26, 148, 10)):
        a.wash(ellipse(x, y, rx, rx * .4), "slate", dx=-1.4, dy=1.2)
        a.ink(ellipse(x, y, rx, rx * .4), w="fine")
    a.ink(line(100, 156, 100, 36), w="bold")
    arm(a, 44, False, "orange")
    arm(a, 64, True, "green")
    arm(a, 84, False, "purple")
    arm(a, 104, True, "pink")
    a.ink(line(100, 36, 100, 18), w="fine")
    with a.group("art-sway", origin=(100, 18)):
        a.wash(poly([(100, 16), (120, 22), (100, 28)], closed=True), "red", dx=-1.4, dy=1.2)
        a.ink(poly([(100, 16), (120, 22), (100, 28)], closed=True), w="fine")
