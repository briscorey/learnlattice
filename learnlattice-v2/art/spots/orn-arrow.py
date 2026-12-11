"""Ornament: a hand-drawn curly arrow that points at a call to action (points right and down; mirror with CSS).
Drawn small (viewBox 96x64) so it shows near 1:1 and keeps the house line weight."""
SIZE = (96, 64)


def draw(a):
    a.wash(circle(12, 14, 4.5), "blue", dx=-1.2, dy=1.2)
    a.dot(11, 13, 2.2)
    a.ink(curve([(11, 13), (24, 9), (38, 12), (47, 21), (43, 31), (34, 30), (34, 22), (45, 18), (60, 23),
                 (72, 35), (80, 50)]), w="main")
    a.ink(poly([(70, 47), (80.5, 52), (84, 41)]), w="main")
    a.dot(88, 58, 1.8, "pink")
