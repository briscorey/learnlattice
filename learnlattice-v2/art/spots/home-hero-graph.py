"""Home hero object: a taped card with axes, plotted points and a rising line of best fit."""
SIZE = (200, 200)


def draw(a):
    card = rect(28, 34, 146, 132, 6)
    a.wash(card, "blue", dx=7, dy=7, under=True)
    a.paper(card)
    a.ink(card, w="bold")
    # washi tape
    a.wash(poly([(80, 24), (122, 28), (120, 44), (78, 40)], closed=True), "yellow", dx=0, dy=0, o=0.8)
    # axes
    a.ink(line(48, 52, 48, 148), w="main")
    a.ink(line(48, 148, 160, 148), w="main")
    for k in range(1, 5):
        a.ink(line(48 + k * 24, 145, 48 + k * 24, 151), w="hair", passes=1)
        a.ink(line(45, 148 - k * 22, 51, 148 - k * 22), w="hair", passes=1)
    # best fit and points
    a.accent(line(56, 138, 154, 62), "pink", w="main")
    for x, y in ((62, 132), (80, 124), (96, 104), (114, 100), (130, 82), (146, 70)):
        a.dot(x, y, 3.6, "blue")
