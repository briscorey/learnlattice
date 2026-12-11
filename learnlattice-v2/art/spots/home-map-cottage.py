"""Home map place (layouts/partials/home/map.html): Corey's notebook cottage (the blog and the newsletter). Smoke, a window, a post box."""
SIZE = (200, 170)


def draw(a):
    roof = [(48, 104), (100, 60), (152, 104)]
    a.wash(rect(128, 62, 12, 26), "brown", dx=-1.6, dy=1.4)
    a.ink(rect(128, 62, 12, 26), w="main")
    a.wash(poly(roof, closed=True), "orange")
    a.ink(poly(roof, closed=True), w="main")
    a.paper(rect(60, 104, 80, 46))
    a.wash(rect(60, 104, 80, 46), "green")
    a.ink(rect(60, 104, 80, 46), w="bold")
    a.wash(rect(94, 120, 18, 30, 2), "brown", dx=-1.6, dy=1.4)
    a.ink(rect(94, 120, 18, 30, 2), w="fine")
    a.paper(rect(70, 116, 16, 14, 2))
    a.wash(rect(70, 116, 16, 14, 2), "yellow", dx=-1.4, dy=1.2, o=.8)
    a.ink(rect(70, 116, 16, 14, 2), w="fine")
    a.ink(line(78, 116, 78, 130), w="hair")
    # post box: the newsletter
    a.ink(line(168, 150, 168, 122), w="main")
    a.wash(rect(156, 106, 26, 16, 6), "red", dx=-1.6, dy=1.4)
    a.ink(rect(156, 106, 26, 16, 6), w="main")
    a.ink(line(162, 113, 176, 113), w="hair")
    with a.group("art-sway", origin=(182, 112)):
        a.ink(line(182, 112, 182, 96), w="fine")
        a.wash(rect(182, 96, 10, 7), "yellow", dx=-1, dy=1)
    a.ink(line(30, 150, 186, 150), w="fine")
    a.accent(curve([(34, 150), (40, 138), (46, 150)]), "green", w="fine")
    for i, (x, y, r) in enumerate([(136, 52, 6), (142, 40, 8), (152, 28, 10)]):
        with a.group("art-float art-d%d" % (i + 1)):
            a.ink(arc(x, y, r, 160, 380), w="fine")
