"""Ornament: a corner doodle for cards (top-right): a washed sparkle, attention marks and two dots."""
SIZE = (72, 72)


def draw(a):
    star = poly([(42, 14), (45.5, 23.5), (55, 27), (45.5, 30.5), (42, 40), (38.5, 30.5), (29, 27), (38.5, 23.5)],
                closed=True)
    a.wash(star, "yellow", dx=-1.6, dy=1.6)
    a.ink(star, w="main")
    a.ink(line(56, 12, 62, 6), w="fine")
    a.ink(line(60, 19, 66, 17), w="fine")
    a.ink(line(51, 8, 52, 2), w="fine")
    a.dot(22, 14, 2.4, "blue")
    a.dot(58, 46, 1.9, "pink")
    a.ink(circle(24, 44, 3.2), w="fine", passes=1)
