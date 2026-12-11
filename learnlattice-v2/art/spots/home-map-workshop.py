"""Home map place (layouts/partials/home/map.html): the Generator workshop. A saw-tooth shed, smoking chimney, turning gear, fresh worksheets."""
SIZE = (200, 170)


def draw(a):
    a.wash(rect(138, 34, 16, 36), "slate", dx=-1.8, dy=1.5)
    a.ink(rect(138, 34, 16, 36), w="main")
    roof = [(36, 92), (66, 62), (66, 92), (96, 62), (96, 92), (126, 62), (126, 92), (164, 62), (164, 92)]
    a.wash(poly(roof, closed=True), "blue")
    a.paper(rect(36, 92, 128, 58))
    a.wash(rect(36, 92, 128, 58), "purple")
    a.ink(poly(roof, closed=True), w="main")
    a.ink(rect(36, 92, 128, 58), w="bold")
    for x in (52, 82, 112, 142):
        a.hl(line(x, 72, x + 6, 66), w="fine")
    # slot and a worksheet coming out
    a.ink(rect(108, 108, 44, 7, 2), w="fine")
    with a.group("art-float"):
        a.paper(rect(114, 113, 32, 34, 2))
        a.wash(rect(114, 113, 32, 34, 2), "yellow", dx=3, dy=3, under=True)
        a.ink(rect(114, 113, 32, 34, 2), w="fine")
        for y in (121, 128, 135, 142):
            a.ink(line(119, y, 140 - (y % 3) * 3, y), w="hair")
    # the gear
    with a.group("art-orbit hm-slow", origin=(70, 122)):
        a.wash(circle(70, 122, 15), "yellow", dx=-1.8, dy=1.5)
        a.ink(circle(70, 122, 15), w="main")
        a.ink(circle(70, 122, 5), w="fine")
        for k in range(8):
            t = math.radians(k * 45)
            a.ink(line(70 + 15 * math.cos(t), 122 + 15 * math.sin(t), 70 + 21 * math.cos(t), 122 + 21 * math.sin(t)), w="main")
    a.ink(line(24, 150, 178, 150), w="fine")
    for i, (x, y, r) in enumerate([(146, 24, 7), (154, 12, 9), (166, 0, 11)]):
        with a.group("art-float art-d%d" % (i + 1)):
            a.wash(circle(x, y, r), "slate", dx=-1.5, dy=1.2, o=.6)
            a.ink(arc(x, y, r, 150, 380), w="fine")
