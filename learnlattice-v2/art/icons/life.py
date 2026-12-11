"""Biology, ecology, earth and space icons (48 x 48), Agent I."""


def cell(a):
    a.wash(curve([(8, 22), (14, 9), (30, 7), (41, 17), (40, 33), (26, 41), (11, 36)], closed=True), "green")
    a.ink(curve([(8, 22), (14, 9), (30, 7), (41, 17), (40, 33), (26, 41), (11, 36)], closed=True))
    a.paper(circle(22, 22, 6)); a.ink(circle(22, 22, 6), w="fine")
    a.dot(22, 22, 2.2, "pink")
    a.ink(ellipse(32, 31, 4, 2.2, rot=-25), w="hair")
    a.dot(14, 29, 1.1); a.dot(33, 15, 1.1); a.dot(29, 23, 0.9)


def plant_cell(a):
    a.wash(rect(9, 7, 30, 34, 4), "green")
    a.ink(rect(7, 5, 34, 38, 4))
    a.ink(rect(11, 9, 26, 30, 3), w="hair")
    a.paper(ellipse(24, 26, 8, 9)); a.ink(ellipse(24, 26, 8, 9), w="fine")
    a.dot(16, 15, 2.2, "pink")
    for x, y in ((31, 14), (15, 33), (33, 33)):
        a.dot(x, y, 1.6)


def bacterium(a):
    body = path("M15 16 L33 16 C42 16 42 32 33 32 L15 32 C6 32 6 16 15 16 Z")
    a.wash(body, "teal")
    a.ink(body)
    a.ink(curve([(17, 24), (22, 21), (27, 26), (31, 23)]), w="fine")
    for x1, y1, x2, y2 in ((40, 21, 45, 17), (40, 27, 45, 31), (8, 21, 3, 18), (24, 16, 25, 10), (24, 32, 23, 38)):
        a.ink(line(x1, y1, x2, y2), w="hair")


def heart_organ(a):
    shape = path("M24 42 C14 36 9 28 10 21 C11 14 17 12 21 15 C22 16 23 17 24 19 C25 16 28 13 32 13 "
                 "C37 13 40 18 39 24 C38 31 32 37 24 42 Z")
    a.wash(shape, "red")
    a.ink(shape)
    a.ink(path("M20 15 L19 6 M24 18 L25 5 M28 13 C30 9 34 8 36 9"), w="fine")
    a.ink(curve([(22, 24), (26, 30), (25, 37)]), w="hair")
    a.hl(arc(17, 23, 4, 190, 260), w="fine")


def lungs(a):
    left = path("M21 16 C14 12 8 18 7 28 C6 37 9 41 14 40 C19 39 21 35 21 28 Z")
    right = path("M27 16 C34 12 40 18 41 28 C42 37 39 41 34 40 C29 39 27 35 27 28 Z")
    a.wash(left, "pink"); a.wash(right, "pink")
    a.ink(left); a.ink(right)
    a.ink(path("M24 5 L24 20 M24 18 L18 24 M24 18 L30 24"), w="fine")
    a.ink(line(14, 27, 11, 33), w="hair"); a.ink(line(34, 27, 37, 33), w="hair")


def tooth(a):
    shape = path("M12 10 C17 6 21 10 24 10 C27 10 31 6 36 10 C40 14 38 22 36 26 C34 31 34 42 30 42 "
                 "C27 42 27 30 24 30 C21 30 21 42 18 42 C14 42 14 31 12 26 C10 22 8 14 12 10 Z")
    a.wash(shape, "teal")
    a.paper(shape)
    a.ink(shape)
    a.hl(curve([(15, 14), (14, 18), (15, 22)]), w="fine")
    a.accent(curve([(15, 14), (14, 18), (15, 22)]), "teal", w="hair")


def mushroom(a):
    cap = path("M5 25 C5 12 14 6 24 6 C34 6 43 12 43 25 Z")
    a.wash(cap, "red")
    a.ink(cap)
    a.ink(path("M19 25 L18 40 C18 43 30 43 30 40 L29 25"))
    a.paper(circle(15, 16, 2.4)); a.paper(circle(28, 12, 2.6)); a.paper(circle(35, 19, 2))
    a.ink(circle(15, 16, 2.4), w="hair"); a.ink(circle(28, 12, 2.6), w="hair"); a.ink(circle(35, 19, 2), w="hair")
    a.ink(curve([(8, 44), (24, 42), (40, 44)]), w="fine")


def fish(a):
    body = path("M6 24 C12 13 28 12 35 24 C28 36 12 35 6 24 Z")
    a.wash(body, "blue")
    a.ink(body)
    a.ink(path("M35 24 L44 15 L42 24 L44 33 Z"))
    a.ink(curve([(15, 18), (17, 24), (15, 30)]), w="fine")
    a.dot(11.5, 22.5, 1.5)
    a.ink(arc(25, 24, 4, -60, 60), w="hair"); a.ink(arc(21, 24, 4, -60, 60), w="hair")


def bird(a):
    body = path("M8 30 C12 20 20 16 28 17 C32 12 39 12 41 17 L46 19 L41 21 C40 31 30 38 20 37 C14 37 10 34 8 30 Z")
    a.wash(body, "yellow")
    a.ink(body)
    a.ink(curve([(17, 26), (24, 23), (31, 26), (26, 30), (17, 26)]), w="fine")
    a.ink(path("M8 30 L2 28 M8 31 L3 34"), w="fine")
    a.dot(36, 17.5, 1.4)
    a.ink(line(22, 37, 21, 43), w="hair"); a.ink(line(27, 37, 28, 43), w="hair")


def tree(a):
    crown = curve([(24, 4), (34, 8), (40, 18), (37, 28), (27, 31), (17, 31), (9, 26), (8, 15), (15, 7)], closed=True)
    a.wash(crown, "green")
    a.ink(crown)
    a.wash(path("M21 30 L27 30 L28 42 L20 42 Z"), "brown", dx=-0.6, dy=0.6)
    a.ink(path("M21 30 L20 42 M27 30 L28 42"))
    a.ink(path("M24 34 L24 24 L19 18 M24 26 L30 20"), w="fine")
    a.ink(line(9, 43, 39, 43), w="fine")


def flower(a):
    a.wash(circle(24, 17, 12), "pink")
    for k in range(5):
        t = math.radians(-90 + k * 72)
        a.ink(ellipse(24 + 7.5 * math.cos(t), 17 + 7.5 * math.sin(t), 6, 4.2, rot=k * 72 - 90), w="fine")
    a.dot(24, 17, 3, "yellow")
    a.ink(curve([(24, 29), (23, 36), (24, 44)]))
    a.ink(curve([(24, 38), (31, 33), (35, 35), (29, 39), (24, 38)]), w="hair")


def bee(a):
    a.wash(ellipse(24, 28, 11, 8), "yellow")
    a.ink(ellipse(24, 28, 11, 8))
    a.ink(line(20, 21, 20, 35), w="main"); a.ink(line(27, 21, 27, 35), w="main")
    a.ink(ellipse(18, 14, 6, 8, rot=-25), w="fine"); a.ink(ellipse(29, 14, 6, 8, rot=25), w="fine")
    a.ink(line(35, 28, 40, 28), w="fine")
    a.dot(10, 26, 1.1)


def footprint(a):
    a.wash(curve([(20, 12), (31, 13), (32, 26), (28, 37), (19, 41), (16, 32), (17, 22)], closed=True), "brown")
    a.ink(curve([(20, 12), (31, 13), (32, 26), (28, 37), (19, 41), (16, 32), (17, 22)], closed=True))
    for x, y, r in ((18, 6, 2.6), (24, 4.5, 2.2), (29.5, 5.5, 2), (34, 8.5, 1.8)):
        a.ink(circle(x, y, r), w="fine")


def cloud(a):
    shape = curve([(10, 34), (6, 27), (11, 21), (17, 21), (21, 13), (31, 12), (35, 20), (42, 22), (43, 30), (38, 34)], closed=True)
    a.wash(shape, "blue")
    a.ink(shape)


def rain(a):
    shape = curve([(10, 28), (6, 22), (11, 16), (17, 16), (21, 8), (31, 7), (35, 15), (42, 17), (43, 25), (38, 28)], closed=True)
    a.wash(shape, "slate")
    a.ink(shape)
    for x in (14, 23, 32):
        a.accent(line(x + 2, 32, x, 38), "blue", w="main")
    a.accent(line(20, 41, 19, 44), "blue", w="fine"); a.accent(line(29, 41, 28, 44), "blue", w="fine")


def sun(a):
    a.wash(circle(24, 24, 9), "yellow")
    a.ink(circle(24, 24, 9))
    for k in range(8):
        t = math.radians(k * 45 + 22.5)
        a.ink(line(24 + 13 * math.cos(t), 24 + 13 * math.sin(t), 24 + 19 * math.cos(t), 24 + 19 * math.sin(t)), w="fine")


def moon(a):
    shape = path("M30 6 C20 8 13 16 13 25 C13 35 21 42 31 42 C35 42 38 41 41 39 C31 38 24 31 24 22 C24 15 27 9 30 6 Z")
    a.wash(shape, "yellow")
    a.ink(shape)
    a.ink(circle(19, 30, 2), w="hair"); a.ink(circle(23, 37, 1.3), w="hair")
    a.dot(38, 13, 1.3); a.dot(42, 25, 1)


def moon_phases(a):
    a.wash(circle(24, 24, 7), "yellow")
    a.ink(circle(24, 24, 7))
    for x, k in ((8, 0), (40, 1)):
        a.ink(circle(x, 24, 4.5), w="fine")
    a.wash(path("M8 19.5 C11 21 11 27 8 28.5 C5 28.5 3.5 26 3.5 24 C3.5 21.5 5 19.5 8 19.5 Z"), "yellow", dx=0, dy=0)
    a.wash(path("M40 19.5 C44 19.5 44.5 28.5 40 28.5 Z"), "yellow", dx=0, dy=0)
    a.ink(arc(24, 24, 15, 200, 340), w="hair"); a.ink(arc(24, 24, 15, 20, 160), w="hair")


def volcano(a):
    a.wash(poly([(4, 42), (17, 17), (31, 17), (44, 42)], closed=True), "brown")
    a.ink(path("M4 42 L17 17 L31 17 L44 42"))
    a.accent(path("M18 17 C19 22 22 22 23 26 C24 22 26 24 27 21 C28 19 30 19 30 17"), "red", w="fine")
    a.wash(circle(24, 9, 4), "slate", dx=0, dy=0)
    a.ink(curve([(20, 12), (18, 7), (23, 4), (27, 6), (31, 4), (34, 8), (30, 12)]), w="fine")


def rock_layers(a):
    a.wash(path("M4 18 C14 14 30 20 44 15 L44 26 C30 30 16 24 4 29 Z"), "brown")
    a.wash(path("M4 36 C16 33 30 38 44 34 L44 43 L4 43 Z"), "amber")
    a.ink(rect(4, 8, 40, 35, 2))
    a.ink(curve([(4, 18), (14, 15.5), (30, 19.5), (44, 15)]), w="fine")
    a.ink(curve([(4, 29), (16, 24.5), (30, 28.5), (44, 26)]), w="fine")
    a.ink(curve([(4, 36), (16, 33), (30, 37.5), (44, 34)]), w="fine")
    a.ink(curve([(14, 39), (16, 37.5), (18, 39)]), w="hair")


def earthquake(a):
    a.wash(path("M4 33 L44 33 L44 43 L4 43 Z"), "brown")
    a.ink(line(4, 33, 44, 33))
    a.ink(poly([(4, 20), (12, 20), (15, 12), (19, 28), (23, 6), (27, 30), (31, 14), (34, 24), (36, 20), (44, 20)]), w="fine")
    a.ink(poly([(22, 33), (25, 37), (21, 39), (24, 43)]), w="fine")


def wind(a):
    a.ink(curve([(5, 16), (22, 16), (30, 15), (32, 9), (27, 7), (24, 11)]))
    a.ink(curve([(5, 25), (30, 25), (39, 24), (42, 31), (37, 34), (33, 31)]))
    a.accent(curve([(9, 34), (18, 34), (23, 35), (24, 40), (20, 42)]), "teal", w="fine")


def snowflake(a):
    a.wash(circle(24, 24, 8), "blue")
    for k in range(3):
        t = math.radians(90 + k * 60)
        dx, dy = 18 * math.cos(t), 18 * math.sin(t)
        a.ink(line(24 - dx, 24 - dy, 24 + dx, 24 + dy), w="main")
        for s in (1, -1):
            ex, ey = 24 + s * dx * 0.62, 24 + s * dy * 0.62
            for d in (30, -30):
                u = math.radians(math.degrees(t) + (180 if s < 0 else 0) + 180 + d)
                a.ink(line(ex, ey, ex + 6 * math.cos(u) * -1, ey + 6 * math.sin(u) * -1), w="fine")


def mountain_snow(a):
    a.wash(poly([(4, 41), (20, 12), (36, 41)], closed=True), "teal")
    a.ink(poly([(4, 41), (20, 12), (29, 29), (33, 23), (44, 41)], closed=True))
    a.paper(poly([(15, 21), (20, 12), (25, 21), (22, 19), (18, 22)], closed=True))
    a.ink(poly([(15, 21), (18, 22), (22, 19), (25, 21)]), w="fine")


ICONS = {"cell": cell, "plant-cell": plant_cell, "bacterium": bacterium, "heart-organ": heart_organ, "lungs": lungs,
         "tooth": tooth, "mushroom": mushroom, "fish": fish, "bird": bird, "tree": tree, "flower": flower, "bee": bee,
         "footprint": footprint, "cloud": cloud, "rain": rain, "sun": sun, "moon": moon, "moon-phases": moon_phases,
         "volcano": volcano, "rock-layers": rock_layers, "earthquake": earthquake, "wind": wind,
         "snowflake": snowflake, "peak": mountain_snow}
