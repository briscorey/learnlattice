"""Physics: a light bulb glowing in its holder, wired in a loop to a battery, beside a swinging pendulum."""
SIZE = (320, 240)

BC, BR = (138, 86), 44          # bulb glass centre and radius
PIVOT = (46, 40)                # pendulum pivot


def draw(a):
    cx, cy = BC
    # ---- the bench
    a.ink(line(14, 206, 110, 206), w="fine")
    a.ink(line(124, 206, 300, 206), w="fine")
    a.ink(line(250, 212, 268, 212), w="hair")
    # ---- pendulum stand (left): a retort-stand post and arm, a bob swinging on its string
    a.ink(rect(18, 196, 52, 10, 3), w="main")
    a.ink(line(30, 196, 30, 32), w="main")
    a.ink(line(24, 40, 62, 40), w="main")
    a.ink(rect(26, 34, 9, 12, 2), w="fine")
    a.dot(PIVOT[0] + 8, PIVOT[1], 2.2)
    with a.group("art-sway", origin=(PIVOT[0] + 8, PIVOT[1])):
        bx, by = PIVOT[0] + 8, 138
        a.ink(line(bx, PIVOT[1] + 1, bx, by - 11), w="hair", passes=1)
        a.wash(circle(bx, by, 11), "indigo", dx=-2, dy=2)
        a.ink(circle(bx, by, 11), w="main")
        a.hl(arc(bx, by, 6, 200, 250), w="fine")
        a.accent(arc(bx, 152, 30, 62, 118), "indigo", w="hair")
    # ---- the bulb: yellow glow inside clear glass
    top = pts(arc(cx, cy, BR, 128, 412))
    neck = [(cx + 15, cy + 52), (cx + 15, cy + 60), (cx - 15, cy + 60), (cx - 15, cy + 52)]
    glass = poly(top + neck, closed=True)
    a.wash(circle(cx, cy - 2, BR - 6), "yellow", o=0.85)
    a.ink(glass, w="bold")
    # filament on its two support wires
    a.ink(poly([(cx - 8, cy + 56), (cx - 10, cy + 24), (cx - 14, cy + 2)]), w="fine", passes=1)
    a.ink(poly([(cx + 8, cy + 56), (cx + 10, cy + 24), (cx + 14, cy + 2)]), w="fine", passes=1)
    coil = [(cx - 14 + i * 4, cy + 2 + (-6 if i % 2 else 0)) for i in range(8)]
    a.accent(poly(coil), "orange", w="main")
    a.hl(arc(cx, cy, BR - 12, 196, 246))
    a.hl(arc(cx, cy, BR - 12, 254, 262), w="fine")
    # screw cap and holder
    cap = rect(cx - 17, cy + 60, 34, 22, 3)
    a.wash(cap, "indigo", dx=-2, dy=1.8, o=0.75)
    a.ink(cap, w="main")
    for y in (cy + 67, cy + 75):
        a.ink(line(cx - 17, y, cx + 17, y + 2), w="hair", passes=1)
    holder = rect(cx - 34, cy + 82, 68, 38, 6)
    a.wash(holder, "indigo")
    a.ink(holder, w="main")
    a.dot(cx + 24, cy + 94, 3)
    a.dot(cx + 24, cy + 108, 3)
    # ---- rays of light around the glass
    with a.group("art-pulse"):
        for deg, r0 in ((200, 56), (228, 58), (256, 60), (284, 60), (312, 58), (340, 56)):
            t = math.radians(deg)
            a.accent(line(cx + r0 * math.cos(t), cy + r0 * math.sin(t), cx + (r0 + 13) * math.cos(t), cy + (r0 + 13) * math.sin(t)),
                     "yellow", w="main")
    # ---- battery lying on the bench (blue body, yellow positive end)
    bx0, by0, bw, bh = 202, 172, 76, 34
    body = rect(bx0, by0, bw, bh, 7)
    a.wash(rect(bx0, by0, bw - 20, bh, 7), "blue")
    a.wash(rect(bx0 + bw - 22, by0, 22, bh, 5), "yellow", dx=-2, dy=2)
    a.ink(body, w="main")
    a.ink(line(bx0 + bw - 22, by0 + 1, bx0 + bw - 22, by0 + bh - 1), w="fine")
    a.ink(rect(bx0 + bw, by0 + 10, 7, 14, 2), w="fine")
    a.ink(line(bx0 + bw - 15, by0 + 17, bx0 + bw - 7, by0 + 17), w="fine", passes=1)
    a.ink(line(bx0 + bw - 11, by0 + 13, bx0 + bw - 11, by0 + 21), w="fine", passes=1)
    a.hl(line(bx0 + 8, by0 + 7, bx0 + 44, by0 + 7), w="fine")
    # ---- the circuit: one wire to the battery's near end, one looping over it to the far end
    a.ink(curve([(cx + 24, cy + 108), (cx + 42, cy + 112), (cx + 54, cy + 104), (bx0 - 1, by0 + 17)]), w="fine")
    a.ink(curve([(cx + 24, cy + 94), (cx + 46, cy + 70), (bx0 + 30, by0 - 26), (bx0 + bw + 8, by0 - 18),
                 (bx0 + bw + 22, by0 + 4), (bx0 + bw + 7, by0 + 17)]), w="fine")
