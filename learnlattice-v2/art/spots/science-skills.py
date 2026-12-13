"""Science skills: a measuring cylinder read at eye level, a stopwatch, a ruler on the bench and a pinned line graph."""
SIZE = (320, 240)


def draw(a):
    # ---- the bench
    a.ink(line(12, 206, 300, 206), w="fine")
    a.ink(line(240, 212, 262, 212), w="hair")
    # ---- pinned graph card (back right): axes, a rising line of results, one point circled
    card = rect(176, 22, 118, 92, 8)
    a.paper(card)
    a.wash(card, "teal", o=0.35)
    a.ink(card, w="main")
    a.dot(235, 28, 3.2, "pink")
    a.ink(poly([(192, 38), (192, 100), (282, 100)]), w="fine")
    for x in (210, 228, 246, 264):
        a.ink(line(x, 100, x, 104), w="hair", passes=1)
    for y in (82, 64, 46):
        a.ink(line(188, y, 192, y), w="hair", passes=1)
    a.accent(line(196, 94, 276, 46), "blue", w="main")
    for x, y in ((210, 87), (228, 74), (246, 66), (264, 52)):
        a.dot(x, y, 3, "blue")
    with a.group("art-pulse"):
        a.accent(circle(246, 66, 8), "orange", w="fine")
    # ---- measuring cylinder (left) with teal liquid and its meniscus
    a.wash(path("M44 120 Q60 126 76 120 L76 196 L44 196 Z"), "teal")
    a.accent(curve([(44, 120), (60, 126), (76, 120)]), "teal", w="main")
    a.ink(path("M44 46 L44 196 M76 46 L76 196"), w="bold")
    a.ink(path("M38 46 L44 46 M76 46 L84 42"), w="main")
    a.ink(rect(30, 196, 60, 10, 3), w="main")
    for i, y in enumerate(range(64, 192, 16)):
        a.ink(line(44, y, 54 if i % 2 else 60, y), w="hair", passes=1)
    a.hl(line(70, 58, 70, 110), w="fine")
    # eye-level reading line
    a.accent(line(22, 123, 98, 123), "orange", w="hair")
    # ---- stopwatch (middle) on the bench, hand sweeping
    cx, cy, r = 138, 160, 32
    a.wash(circle(cx, cy, r), "yellow", o=0.8)
    a.ink(circle(cx, cy, r), w="bold")
    a.ink(circle(cx, cy, r - 7), w="hair")
    a.ink(rect(cx - 7, cy - r - 12, 14, 8, 2), w="main")
    a.ink(line(cx, cy - r - 4, cx, cy - r), w="main")
    a.ink(line(cx + 22, cy - 26, cx + 27, cy - 31), w="main")
    for k in range(12):
        t = math.radians(k * 30)
        a.ink(line(cx + (r - 7) * math.cos(t), cy + (r - 7) * math.sin(t), cx + (r - 11) * math.cos(t), cy + (r - 11) * math.sin(t)),
              w="hair", passes=1)
    with a.group("art-sway", origin=(cx, cy)):
        a.accent(line(cx, cy, cx + 13, cy - 17), "red", w="main")
    a.dot(cx, cy, 2.6)
    a.hl(arc(cx, cy, r - 4, 200, 240), w="fine")
    # ---- ruler lying on the bench (right)
    ruler = rect(186, 186, 110, 18, 3)
    a.wash(ruler, "amber", dx=-2, dy=1.5)
    a.ink(ruler, w="main")
    for i in range(1, 11):
        x = 186 + i * 10
        a.ink(line(x, 186, x, 191 if i % 2 else 195), w="hair", passes=1)
    # ---- sparkles
    with a.group("art-pulse"):
        for x, y, s in ((112, 56, 6), (152, 92, 4)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
