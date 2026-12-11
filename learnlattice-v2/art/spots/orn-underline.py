"""Ornament: a hand-drawn marker underline for a key word (stretched to the word; strokes keep their width)."""
SIZE = (200, 20)


def draw(a):
    a.accent(curve([(4, 11), (50, 8), (110, 9), (160, 7), (196, 9)]), "blue", w=3.2)
    a.accent(curve([(18, 16), (80, 13), (150, 14), (184, 12)]), "blue", w=2.0)
