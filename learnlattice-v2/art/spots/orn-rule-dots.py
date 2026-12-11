"""Ornament: a dotted path rule (a trail of pencil dots) meeting at a small washed sparkle star in the middle."""
SIZE = (480, 40)


def draw(a):
    import math as m
    # trail: gentle S curves either side of the star
    for i in range(14):
        x = 16 + i * 13.5
        y = 20 + 5 * m.sin(i * 0.62)
        a.dot(x, y, 2.3 if i % 3 else 2.8, "blue" if i % 2 else "ink")
    for i in range(14):
        x = 464 - i * 13.5
        y = 20 + 5 * m.sin(i * 0.62 + 1.2)
        a.dot(x, y, 2.3 if i % 3 else 2.8, "blue" if i % 2 else "ink")
    star = poly([(240, 5), (244.5, 15.5), (256, 20), (244.5, 24.5), (240, 35), (235.5, 24.5), (224, 20), (235.5, 15.5)],
                closed=True)
    a.wash(star, "yellow", dx=-2, dy=1.8)
    a.ink(star, w="main")
    a.dot(262, 9, 1.8, "pink")
    a.dot(219, 32, 1.6, "pink")
