"""Ornament: a wavy ink section rule with a pen loop in the middle, a soft wash behind the loop and two dots.
Lead tone "blue" is remapped per context with .orn-tone-<tone> (static/css/art-ornaments.css)."""
SIZE = (480, 40)


def wave(x0, x1, y=20, amp=3.6, step=26, phase=0):
    pts_ = []
    x, k = x0, phase
    while x <= x1 + 0.1:
        pts_.append((x, y + (amp if k % 2 else -amp)))
        x += step; k += 1
    return pts_


def draw(a):
    a.wash(ellipse(240, 21, 20, 11), "blue")
    a.ink(curve(wave(14, 196) + [(212, 19), (226, 26)]), w="main")
    # the loop: the pen swings up and round, then carries on
    a.ink(curve([(226, 26), (240, 30), (252, 22), (248, 10), (236, 10), (232, 22), (244, 30), (258, 25), (270, 19)]),
          w="main")
    a.ink(curve([(270, 19), (284, 22)] + wave(298, 466, phase=1)), w="main")
    a.dot(186, 31, 2.6, "yellow")
    a.dot(294, 10, 2.4, "pink")
    a.dot(240, 20, 1.6, "hl")
