"""Home hero object: a protractor with an angle marked, and a pencil resting across it."""
SIZE = (200, 200)


def draw(a):
    cx, cy, r = 100, 132, 70
    pts_ = [(cx + r * math.cos(math.radians(180 + k * 3)), cy + r * math.sin(math.radians(180 + k * 3)))
            for k in range(61)]
    body = poly(pts_ + [(cx + r, cy + 8), (cx - r, cy + 8)], closed=True)
    a.wash(body, "green", o=0.55)
    a.ink(body, w="bold")
    a.ink(arc(cx, cy, r - 20, 180, 360), w="fine")
    for k in range(0, 181, 15):
        t = math.radians(180 + k)
        l = 10 if k % 45 == 0 else 6
        a.ink(line(cx + r * math.cos(t), cy + r * math.sin(t), cx + (r - l) * math.cos(t), cy + (r - l) * math.sin(t)),
              w="hair", passes=1)
    a.dot(cx, cy, 3)
    # the angle being measured
    a.accent(line(cx, cy, cx + 90 * math.cos(math.radians(-50)), cy + 90 * math.sin(math.radians(-50))), "pink", w="main")
    a.accent(line(cx, cy, cx + 84, cy), "pink", w="main")
    a.accent(arc(cx, cy, 26, 310, 360), "pink", w="fine")
    a.hl(arc(cx, cy, r - 8, 200, 232))
