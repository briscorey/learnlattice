"""Geometry: a protractor, a pair of compasses swinging a construction arc, and a triangle with its angles marked."""
SIZE = (320, 240)

PC, PR, PI = (104, 206), 86, 56          # protractor centre, outer and inner radius
NEEDLE, HINGE, PENCIL = (206, 202), (246, 34), (294, 196)


def leg(top, tip, w0, w1):
    """A tapering compass leg from the hinge to its tip, as a closed outline."""
    dx, dy = tip[0] - top[0], tip[1] - top[1]
    L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    return [(top[0] + nx * w0, top[1] + ny * w0), (tip[0] + nx * w1, tip[1] + ny * w1),
            (tip[0] - nx * w1, tip[1] - ny * w1), (top[0] - nx * w0, top[1] - ny * w0)]


def draw(a):
    cx, cy = PC
    # ---- triangle on the paper, angles marked
    A, B, C = (30, 96), (122, 100), (62, 22)
    a.wash(poly([A, B, C], closed=True), "green")
    a.ink(poly([A, B, C], closed=True))
    a.accent(arc(A[0], A[1], 15, -68, -4), "green")
    a.accent(arc(B[0], B[1], 15, 182, 232), "green")
    a.accent(arc(B[0], B[1], 19, 182, 232), "green", w="hair")
    for P in (A, B, C):
        a.dot(P[0], P[1], 2.4)
    # ---- protractor: yellow see-through plastic band
    outer = pts(arc(cx, cy, PR, 180, 360))
    inner = pts(arc(cx, cy, PI, 360, 180))
    a.wash(poly(outer + inner, closed=True), "yellow", dx=-2.5, dy=2, j=0.5)
    a.ink(arc(cx, cy, PR, 180, 360), w="bold")
    a.ink(arc(cx, cy, PI, 184, 356), w="fine")
    a.ink(line(cx - PR - 5, cy, cx + PR + 5, cy), w="bold")
    for deg in range(190, 351, 10):
        r0 = PR - (13 if deg % 30 == 0 else 7)
        t = math.radians(deg)
        a.ink(line(cx + r0 * math.cos(t), cy + r0 * math.sin(t), cx + (PR - 2) * math.cos(t), cy + (PR - 2) * math.sin(t)),
              w="hair", passes=1)
    a.ink(line(cx, cy - 9, cx, cy - 2), w="fine")  # centre mark
    a.dot(cx, cy - 1, 2)
    a.hl(arc(cx, cy, PR - 26, 208, 242))
    # ---- the arc the compass is drawing, and a second arc crossing it (the construction mark)
    r = math.dist(NEEDLE, PENCIL)
    a0 = math.degrees(math.atan2(PENCIL[1] - NEEDLE[1], PENCIL[0] - NEEDLE[0]))
    a.accent(arc(NEEDLE[0], NEEDLE[1], r, a0 - 62, a0 - 4), "blue", w="fine")
    X = (NEEDLE[0] + r * math.cos(math.radians(a0 - 44)), NEEDLE[1] + r * math.sin(math.radians(a0 - 44)))
    a.accent(arc(X[0] + 40, X[1] + 30, 50, 196, 236), "pink", w="fine")
    a.dot(X[0], X[1], 2.4, "pink")
    # ---- compass, swaying gently on its needle
    with a.group("art-sway", origin=NEEDLE):
        top1 = (HINGE[0] - 3, HINGE[1] + 8)
        top2 = (HINGE[0] + 3, HINGE[1] + 8)
        L1 = leg(top1, NEEDLE, 4.5, 1.2)
        L2 = leg(top2, (PENCIL[0] - 4, PENCIL[1] - 24), 4.5, 4)
        a.wash(poly(L1, closed=True), "blue", dx=-1.8, dy=1.5)
        a.wash(poly(L2, closed=True), "blue", dx=-1.8, dy=1.5)
        a.ink(poly(L1, closed=True), w="fine")
        a.ink(poly(L2, closed=True), w="fine")
        cone = [(PENCIL[0] - 9, PENCIL[1] - 23), (PENCIL[0] + 1, PENCIL[1] - 25), PENCIL]
        a.wash(poly(cone, closed=True), "brown", dx=-1.5, dy=1)
        a.ink(poly(cone, closed=True), w="fine")
        a.dot(PENCIL[0], PENCIL[1] - 1, 1.8)
        a.paper(circle(HINGE[0], HINGE[1], 8))
        a.wash(circle(HINGE[0], HINGE[1], 8), "blue")
        a.ink(circle(HINGE[0], HINGE[1], 8))
        a.ink(rect(HINGE[0] - 3.5, HINGE[1] - 25, 7, 16, 3), w="fine")
        a.dot(HINGE[0], HINGE[1], 2)
        a.hl(line(HINGE[0] - 3, HINGE[1] + 22, HINGE[0] - 14, HINGE[1] + 80), w="fine")
