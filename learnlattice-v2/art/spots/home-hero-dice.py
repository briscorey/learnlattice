"""Home hero object: two dice, one just landed, one tumbling."""
SIZE = (200, 200)


def die(a, x, y, s, rot, faces, tone):
    c, k = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    P = lambda u, v: (x + u * c - v * k, y + u * k + v * c)
    sq = poly([P(-s, -s), P(s, -s), P(s, s), P(-s, s)], closed=True)
    a.wash(sq, tone)
    a.ink(sq, w="bold")
    for u, v in faces:
        px, py = P(u * s * 0.5, v * s * 0.5)
        a.dot(px, py, s * 0.13)


def draw(a):
    die(a, 78, 120, 34, -8, [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], "red")
    with a.group("art-sway"):
        die(a, 146, 64, 22, 22, [(-1, -1), (1, 1)], "purple")
    a.ink(line(30, 166, 70, 166), w="fine")
    a.ink(line(110, 166, 170, 166), w="fine")
    for x in (120, 128, 136):
        a.ink(line(x, 98 - (x - 120) * 0.6, x + 4, 102 - (x - 120) * 0.6), w="hair", passes=1)
