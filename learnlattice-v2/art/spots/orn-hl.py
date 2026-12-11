"""Ornament: a watercolour highlighter wash behind a key word (stretched to the word). Yellow unless a tone is given."""
SIZE = (200, 40)


def draw(a):
    a.wash(curve([(6, 12), (60, 8), (130, 10), (194, 7), (197, 22), (190, 34), (120, 31), (50, 34), (4, 31), (2, 20)],
                 closed=True), "blue", dx=0, dy=0, j=0.6)
