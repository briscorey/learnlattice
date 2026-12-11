"""Ornament: a hand-drawn loop circled round a key word: the pen overshoots where it started."""
SIZE = (200, 72)


def draw(a):
    a.accent(curve([(150, 10), (100, 5), (40, 10), (8, 34), (30, 62), (100, 67), (172, 60), (194, 36), (176, 12),
                    (120, 4), (70, 9)]), "blue", w=2.6)
