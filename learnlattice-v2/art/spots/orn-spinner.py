"""Ornament: a hand-drawn loading spinner: an inked arc chasing its own washed dot round a pencil circle.
static/css/art-ornaments.css turns it (and slows it to a gentle pulse under reduced motion)."""
SIZE = (40, 40)


def draw(a):
    a.ink(circle(20, 20, 12.5), w="hair", passes=1)
    a.ink(arc(20, 20, 12.5, -80, 150), w="main", jitter=0.4)
    a.wash(circle(20, 7.5, 4), "blue", dx=-1, dy=1)
    a.dot(20, 7.5, 2.4, "blue")
    a.dot(7.8, 22.5, 1.3, "pink")
