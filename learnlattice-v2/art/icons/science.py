"""Science icons (48 x 48). Each draw function gets a Canvas `a`; see tools/gen_ink.py for the DSL."""


def beaker(a):
    a.wash(rect(14, 25, 20, 16), "blue")
    a.ink(path("M10 8 L14 11 L14 41 L34 41 L34 11 L37 8"))
    a.accent(curve([(14, 25), (20, 23.5), (27, 26), (34, 24.5)]), "blue")
    a.ink(line(14, 15, 19, 15), w="hair"); a.ink(line(14, 20, 18, 20), w="hair")


def flask(a):
    a.wash(poly([(13, 31), (35, 31), (39, 40), (9, 40)], closed=True), "amber")
    a.ink(path("M20 6 L20 18 L8 40 Q7 42 10 42 L38 42 Q41 42 40 40 L28 18 L28 6"))
    a.ink(line(17, 6, 31, 6), w="fine")
    a.accent(line(13, 31, 35, 31), "amber")
    a.dot(22, 25, 1.4); a.dot(26.5, 21, 1)


def testtube(a):
    a.wash(curve([(19, 27), (29, 27), (29, 37), (24, 42), (19, 37)], closed=True), "pink")
    a.ink(path("M19 7 L19 37 Q19 43 24 43 Q29 43 29 37 L29 7"))
    a.ink(line(16, 7, 32, 7), w="fine")
    a.accent(line(19, 27, 29, 27), "pink")


def funnel(a):
    a.wash(poly([(9, 12), (39, 12), (27, 27), (21, 27)], closed=True), "teal")
    a.ink(path("M7 11 L41 11 L27 27 L27 40 L21 43 L21 27 Z"))
    a.ink(curve([(12, 16), (24, 14.5), (36, 16)]), w="hair")


def magnet(a):
    a.wash(path("M11 30 L19 30 L19 38 L11 38 Z"), "red")
    a.wash(path("M29 30 L37 30 L37 38 L29 38 Z"), "red")
    a.ink(path("M11 38 L11 22 C11 8 37 8 37 22 L37 38 L29 38 L29 22 C29 15 19 15 19 22 L19 38 Z"))
    a.ink(line(11, 30, 19, 30), w="fine"); a.ink(line(29, 30, 37, 30), w="fine")


def microscope(a):
    a.wash(poly([(15, 8), (23, 5), (29, 23), (21, 26)], closed=True), "blue")
    a.ink(poly([(15, 8), (23, 5), (29, 23), (21, 26)], closed=True))
    a.ink(line(25.5, 25, 27, 30), w="fine")
    a.ink(curve([(31, 39), (38, 31), (36, 19), (27, 14)]))
    a.ink(line(16, 31, 34, 31), w="main")
    a.ink(rect(9, 38, 30, 5, 2))


def atom(a):
    a.wash(circle(24, 24, 6), "purple")
    a.ink(ellipse(24, 24, 19, 7.5), w="fine")
    a.ink(ellipse(24, 24, 19, 7.5, rot=60), w="fine")
    a.ink(ellipse(24, 24, 19, 7.5, rot=-60), w="fine")
    a.dot(24, 24, 3.2)
    a.dot(41, 22, 1.6, "pink")


def dna(a):
    a.wash(curve([(16, 6), (32, 18), (16, 30), (32, 42), (34, 42), (18, 30), (34, 18), (18, 6)], closed=True), "pink")
    a.ink(curve([(16, 5), (32, 17), (16, 31), (32, 43)]))
    a.ink(curve([(32, 5), (16, 17), (32, 31), (16, 43)]))
    for y in (9, 13, 21, 27, 35, 39):
        w = 7 - abs((y % 24) - 12) * 0.0
        a.ink(line(19, y, 29, y), w="hair")


def leaf(a):
    a.wash(curve([(9, 39), (11, 18), (24, 9), (40, 8), (37, 26), (26, 37)], closed=True), "green")
    a.ink(curve([(9, 39), (11, 18), (24, 9), (40, 8), (37, 26), (26, 37), (9, 39)]))
    a.ink(curve([(7, 41), (20, 28), (33, 15)]), w="fine")
    a.ink(line(19, 29, 18, 21), w="hair"); a.ink(line(25, 23, 31, 24), w="hair")


def seedling(a):
    a.wash(curve([(24, 24), (13, 21), (8, 12), (18, 12)], closed=True), "green")
    a.wash(curve([(25, 20), (31, 10), (41, 8), (37, 18)], closed=True), "green")
    a.ink(curve([(24, 42), (24, 30), (25, 20)]))
    a.ink(curve([(24, 25), (13, 22), (8, 12), (18, 12), (24, 25)]), w="fine")
    a.ink(curve([(25, 20), (31, 10), (41, 8), (37, 18), (25, 20)]), w="fine")
    a.ink(curve([(12, 42), (24, 40), (36, 42)]))


def globe(a):
    a.wash(curve([(14, 15), (22, 13), (24, 20), (18, 26), (21, 33), (15, 34), (10, 25)], closed=True), "green")
    a.wash(curve([(28, 23), (36, 20), (38, 29), (31, 36), (27, 30)], closed=True), "green")
    a.ink(circle(24, 24, 16))
    a.ink(ellipse(24, 24, 7, 16), w="hair")
    a.ink(line(8, 24, 40, 24), w="hair")


def planet(a):
    a.wash(circle(24, 24, 11), "amber")
    a.ink(circle(24, 24, 11))
    a.ink(arc(24, 24, 21, -14, 194, ry=6.5), w="fine")
    a.ink(arc(24, 24, 21, 196, 214, ry=6.5), w="fine")
    a.ink(arc(24, 24, 21, 326, 344, ry=6.5), w="fine")
    a.dot(40, 9, 1.4); a.dot(8, 38, 1.1)


def bolt(a):
    a.wash(poly([(28, 5), (11, 27), (23, 27), (19, 43), (37, 19), (25, 19)], closed=True), "yellow")
    a.ink(poly([(28, 5), (11, 27), (23, 27), (19, 43), (37, 19), (25, 19)], closed=True))


def plug(a):
    a.wash(path("M13 17 L35 17 L35 25 C35 31 30 34 24 34 C18 34 13 31 13 25 Z"), "slate")
    a.ink(path("M13 17 L35 17 L35 25 C35 31 30 34 24 34 C18 34 13 31 13 25 Z"))
    a.ink(line(18, 6, 18, 17)); a.ink(line(30, 6, 30, 17))
    a.ink(curve([(24, 34), (24, 39), (28, 44)]))
    a.ink(line(20, 24, 28, 24), w="fine")


def telescope(a):
    a.wash(poly([(9, 22), (33, 10), (37, 18), (13, 30)], closed=True), "indigo")
    a.ink(poly([(9, 22), (33, 10), (37, 18), (13, 30)], closed=True))
    a.ink(poly([(33, 9), (40, 6), (44, 14), (37, 18)], closed=True), w="fine")
    a.ink(line(23, 23, 15, 42)); a.ink(line(23, 23, 31, 42)); a.ink(line(23, 23, 23, 42), w="fine")


def drop(a):
    a.wash(path("M24 6 C30 15 37 22 37 30 C37 38 31 43 24 43 C17 43 11 38 11 30 C11 22 18 15 24 6 Z"), "blue")
    a.ink(path("M24 6 C30 15 37 22 37 30 C37 38 31 43 24 43 C17 43 11 38 11 30 C11 22 18 15 24 6 Z"))
    a.hl(curve([(17, 30), (18, 35), (22, 38)]), w="fine")
    a.accent(curve([(17, 29), (18, 35), (22, 38)]), "blue", w="hair")


def flame(a):
    a.wash(path("M24 43 C14 43 10 35 12 27 C14 20 20 18 20 9 C28 14 34 22 35 30 C36 38 31 43 24 43 Z"), "orange")
    a.ink(path("M24 43 C14 43 10 35 12 27 C14 20 20 18 20 9 C28 14 34 22 35 30 C36 38 31 43 24 43 Z"))
    a.accent(path("M24 41 C19 41 17 37 19 33 C21 29 23 28 23 24 C27 28 30 32 29 36 C28 39 26 41 24 41 Z"), "orange")


def brain(a):
    a.wash(curve([(24, 9), (34, 8), (41, 17), (40, 30), (31, 39), (24, 38), (17, 39), (8, 30), (7, 17), (14, 8)], closed=True), "pink")
    a.ink(curve([(24, 10), (17, 7), (9, 13), (7, 22), (10, 31), (16, 38), (24, 37)]))
    a.ink(curve([(24, 10), (31, 7), (39, 13), (41, 22), (38, 31), (32, 38), (24, 37)]))
    a.ink(line(24, 10, 24, 37), w="fine")
    a.ink(curve([(12, 20), (17, 18), (19, 23)]), w="hair"); a.ink(curve([(36, 20), (31, 18), (29, 23)]), w="hair")
    a.ink(curve([(13, 30), (18, 28), (20, 32)]), w="hair"); a.ink(curve([(35, 30), (30, 28), (28, 32)]), w="hair")


def eye(a):
    a.wash(circle(24, 24, 7.5), "teal")
    a.ink(path("M5 24 C12 13 36 13 43 24 C36 35 12 35 5 24 Z"))
    a.ink(circle(24, 24, 7.5), w="fine")
    a.dot(24, 24, 3)
    a.dot(26.5, 21.5, 1.2, "hl")


ICONS = dict(beaker=beaker, flask=flask, testtube=testtube, funnel=funnel, magnet=magnet, microscope=microscope,
             atom=atom, dna=dna, leaf=leaf, seedling=seedling, globe=globe, planet=planet, bolt=bolt, plug=plug,
             telescope=telescope, drop=drop, flame=flame, brain=brain, eye=eye)
