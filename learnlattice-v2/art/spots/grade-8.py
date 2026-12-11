"""Grade 8: a right triangle with a square on each side (Pythagoras), and an atom with electrons circling."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- Pythagoras (left): legs 48 and 36, hypotenuse 60
    A, B, C = (80, 158), (140, 158), (80, 113)        # legs 60 and 45, hypotenuse 75
    s_b = [A, B, (140, 218), (80, 218)]              # square on the horizontal leg
    s_a = [A, C, (35, 113), (35, 158)]               # square on the vertical leg
    s_c = [C, B, (185, 98), (125, 53)]               # square on the hypotenuse
    a.wash(poly(s_c, closed=True), "blue")
    a.wash(poly(s_a, closed=True), "blue", o=0.55)
    a.wash(poly(s_b, closed=True), "blue", o=0.55)
    a.ink(poly(s_c, closed=True), w="main")
    a.ink(poly(s_a, closed=True), w="fine")
    a.ink(poly(s_b, closed=True), w="fine")
    a.ink(poly([A, B, C], closed=True), w="bold")
    a.ink(poly([(A[0], A[1] - 9), (A[0] + 9, A[1] - 9), (A[0] + 9, A[1])]), w="hair", passes=1)
    for P in (A, B, C):
        a.dot(P[0], P[1], 2.4)
    # ---- the atom (right): nucleus and three orbits, electrons circling
    N = (250, 112)
    for ang in (0, 60, 120):
        a.ink(ellipse(N[0], N[1], 52, 18, ang), w="main" if ang == 0 else "fine")
    for dx, dy in ((-6, -4), (5, -5), (0, 5), (-7, 6), (7, 4)):
        a.wash(circle(N[0] + dx, N[1] + dy, 7), "amber", dx=-1, dy=1)
        a.ink(circle(N[0] + dx, N[1] + dy, 7), w="fine", passes=1)
    a.dot(N[0] - 8, N[1] - 6, 1.4, "hl")
    with a.group("art-orbit", origin=N):
        for t in (30, 150, 270):
            r = math.radians(t)
            a.dot(N[0] + 38 * math.cos(r), N[1] + 38 * math.sin(r), 4, "pink")
    # ---- bench + sparkles
    a.ink(line(16, 218, 70, 218), w="fine")
    a.ink(line(196, 206, 300, 206), w="fine")
    for x, y, s in ((290, 40, 5), (216, 40, 6), (40, 60, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
