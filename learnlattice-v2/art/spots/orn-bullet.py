"""Ornament: a list bullet, a little inked tick over a wash dot. The tick is used as a CSS mask (static/css/art-ornaments.css,
block between the orn-bullet markers, rewritten by python3 tools/orn_masks.py)."""
SIZE = (24, 24)


def draw(a):
    a.wash(circle(11, 13, 7), "blue", dx=-1, dy=1, j=0.4)
    a.ink(poly([(5, 12.5), (10, 18), (19.5, 5.5)]), w=3.0, passes=1, jitter=0.25)
