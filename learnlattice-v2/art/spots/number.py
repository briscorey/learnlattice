"""Number: an abacus mid-count (beads counted to the left, one sliding across) and a tally note pinned beside it."""
SIZE = (320, 240)

FX0, FX1, FY0, FY1 = 42, 210, 50, 184   # inner frame
RODS = (80, 118, 156)
N, STEP = 6, 25


def draw(a):
    # ---- bench
    a.ink(line(10, 206, 120, 206), w="fine")
    a.ink(line(136, 206, 306, 206), w="fine")
    a.ink(line(270, 212, 286, 212), w="hair")
    # ---- frame: two blue posts standing on the bench, a top and a bottom rail
    for x in (FX0 - 12, FX1):
        post = rect(x, FY0 - 14, 12, 206 - FY0 + 14, 4)
        a.wash(post, "blue")
        a.ink(post, w="bold")
    a.ink(line(FX0, FY0 - 8, FX1, FY0 - 8), w="main")
    a.ink(line(FX0, FY1 + 4, FX1, FY1 + 4), w="main")
    a.hl(line(FX0 - 7, FY0, FX0 - 7, FY1 - 14), w="fine")
    # ---- rods and beads: some counted to the left, the rest waiting on the right
    rows = ((3, "yellow"), (4, "blue"), (2, "pink"))
    for r, ((n_left, tone), y) in enumerate(zip(rows, RODS)):
        a.ink(line(FX0, y, FX1, y), w="hair")
        n_right = N - n_left - (1 if r == 2 else 0)
        xs = [FX0 + 13 + i * STEP for i in range(n_left)] + [FX1 - 13 - i * STEP for i in range(n_right)]
        for x in xs:
            a.wash(circle(x, y, 11.5), tone, dx=-1.6, dy=1.4)
            a.ink(circle(x, y, 11.5), w="fine")
        a.hl(arc(FX0 + 13, y, 6, 200, 250), w="fine")
    # one bead on the move along the bottom rod
    with a.group("art-float"):
        y = RODS[2]
        x = FX0 + 13 + 2 * STEP + 9
        b = circle(x, y, 11.5)
        a.paper(b)
        a.wash(b, "pink", dx=-1.8, dy=1.5)
        a.ink(b, w="main")
        a.ink(line(x - 30, y - 6, x - 18, y - 6), w="hair", passes=1)
        a.ink(line(x - 34, y + 3, x - 18, y + 3), w="hair", passes=1)
    # ---- the tally note, pinned up beside the abacus: a gate of five and two more
    C = (268, 92)
    R = lambda p: (C[0] + (p[0] - C[0]) * math.cos(math.radians(6)) - (p[1] - C[1]) * math.sin(math.radians(6)),
                   C[1] + (p[0] - C[0]) * math.sin(math.radians(6)) + (p[1] - C[1]) * math.cos(math.radians(6)))
    note = poly([R(p) for p in ((232, 56), (304, 56), (304, 128), (232, 128))], closed=True)
    a.paper(note)
    a.wash(note, "yellow", dx=-3, dy=3, o=0.55)
    a.ink(note, w="fine")
    for i in range(4):
        a.ink(line(*R((244 + i * 8, 78)), *R((244 + i * 8, 108))), w="main")
    a.ink(line(*R((239, 104)), *R((275, 82))), w="main")
    for i in range(2):
        a.ink(line(*R((284 + i * 8, 78)), *R((284 + i * 8, 108))), w="main")
    a.dot(*R((268, 62)), 3.2, "pink")
