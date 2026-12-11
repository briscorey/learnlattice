"""Physics and chemistry lab icons (48 x 48), Agent I. See tools/gen_ink.py for the DSL."""


def thermometer(a):
    a.wash(circle(24, 37, 5), "red")
    a.wash(rect(22, 20, 4, 14), "red", dx=-0.8, dy=0.8)
    a.ink(path("M20 31 L20 9 C20 4 28 4 28 9 L28 31 C33 34 33 43 24 43 C15 43 15 34 20 31 Z"))
    a.accent(line(24, 33, 24, 20), "red", w="main")
    for y in (12, 17, 22, 27):
        a.ink(line(28, y, 31, y), w="hair")
    a.hl(line(22, 10, 22, 16), w="fine")


def bunsen(a):
    a.wash(path("M24 6 C29 12 30 16 27 20 L21 20 C18 16 19 12 24 6 Z"), "blue")
    a.ink(path("M24 6 C29 12 30 16 27 20 L21 20 C18 16 19 12 24 6 Z"), w="fine")
    a.ink(rect(20.5, 21, 7, 15, 1))
    a.ink(line(20.5, 28, 27.5, 28), w="hair")
    a.ink(path("M11 43 L37 43 L34 37 L14 37 Z"))
    a.ink(curve([(27.5, 32), (34, 32), (41, 30)]), w="fine")


def pipette(a):
    a.wash(ellipse(32, 13, 6, 7, rot=45), "pink")
    a.ink(ellipse(32, 13, 6, 7, rot=45))
    a.ink(poly([(27, 20), (11, 36), (9, 41), (14, 39), (30, 23)]))
    a.accent(line(14, 35.5, 21, 28.5), "pink")
    a.dot(8, 44, 1.5, "pink")


def spring(a):
    a.ink(line(10, 5, 38, 5))
    a.ink(line(24, 5, 24, 9), w="fine")
    pts = [(24, 9)]
    for k in range(6):
        pts += [(15, 11.5 + k * 3.6), (33, 13.3 + k * 3.6)]
    pts.append((24, 33))
    a.ink(poly(pts), w="fine")
    a.wash(rect(16, 34, 16, 10, 2), "slate")
    a.ink(rect(16, 34, 16, 10, 2))


def pendulum(a):
    a.ink(line(8, 6, 40, 6))
    a.ink(line(24, 6, 32, 31.5), w="fine")
    a.ink(arc(24, 6, 33, 62, 118), w="hair")
    a.ink(line(24, 9, 24, 30), w="hair")
    a.wash(circle(34, 37, 5.5), "indigo")
    a.ink(circle(34, 37, 5.5))
    a.hl(arc(34, 37, 3, 200, 260), w="fine")


def circuit(a):
    a.wash(circle(24, 9, 5), "yellow")
    a.ink(rect(8, 9, 32, 30, 2), w="fine")
    a.paper(rect(19, 4, 10, 10))
    a.ink(circle(24, 9, 5))
    a.ink(line(20.5, 5.5, 27.5, 12.5), w="hair"); a.ink(line(27.5, 5.5, 20.5, 12.5), w="hair")
    a.paper(rect(20, 33, 8, 12))
    a.ink(line(20, 33, 20, 45)); a.ink(line(27, 35.5, 27, 42.5), w="bold")
    a.dot(8, 24, 2); a.dot(40, 24, 2)


def battery(a):
    a.wash(rect(8, 16, 13, 16, 1), "green")
    a.ink(rect(6, 14, 34, 20, 3))
    a.ink(rect(40, 20, 4, 8, 1), w="fine")
    a.ink(line(21, 14, 21, 34), w="fine")
    a.ink(line(28, 24, 34, 24), w="fine"); a.ink(line(31, 21, 31, 27), w="fine")


def bulb_on(a):
    a.wash(path("M18 30 C11 25 12 12 24 12 C36 12 37 25 30 30 Z"), "yellow")
    a.ink(path("M18 32 C11 27 11 12 24 12 C37 12 37 27 30 32 L30 36 L18 36 Z"))
    a.ink(line(19, 40, 29, 40), w="fine"); a.ink(line(21, 44, 27, 44), w="fine")
    a.ink(poly([(21, 28), (24, 22), (27, 28)]), w="hair")
    for x1, y1, x2, y2 in ((24, 3, 24, 7), (9, 9, 12, 12), (39, 9, 36, 12), (4, 22, 8, 22), (44, 22, 40, 22)):
        a.accent(line(x1, y1, x2, y2), "yellow", w="fine")


def sound(a):
    a.wash(path("M7 19 L15 19 L25 10 L25 38 L15 29 L7 29 Z"), "purple")
    a.ink(path("M7 19 L15 19 L25 10 L25 38 L15 29 L7 29 Z"))
    a.ink(arc(25, 24, 8, -40, 40), w="fine")
    a.ink(arc(25, 24, 14, -40, 40), w="fine")
    a.accent(arc(25, 24, 20, -35, 35), "purple", w="fine")


def ray(a):
    a.wash(path("M4 24 C8 14 12 14 16 24 C20 34 24 34 28 24 C32 14 36 14 40 24 L40 30 L4 30 Z"), "indigo", dx=0, dy=1.5)
    a.ink(curve([(4, 24), (10, 15), (16, 24), (22, 33), (28, 24), (34, 15), (40, 24)]))
    a.ink(line(4, 40, 40, 40), w="fine")
    a.ink(poly([(36, 36), (42, 40), (36, 44)]), w="fine")


def prism(a):
    a.wash(poly([(24, 9), (38, 36), (10, 36)], closed=True), "slate")
    a.ink(poly([(24, 9), (38, 36), (10, 36)], closed=True))
    a.ink(line(3, 28, 17, 22), w="fine")
    a.accent(line(31, 22, 45, 16), "red", w="fine")
    a.accent(line(32, 24, 45, 22), "yellow", w="fine")
    a.accent(line(33, 26, 45, 28), "indigo", w="fine")
    a.hl(line(20, 18, 16, 26), w="fine")


def lens(a):
    a.wash(path("M24 7 C31 15 31 33 24 41 C17 33 17 15 24 7 Z"), "teal")
    a.ink(path("M24 7 C31 15 31 33 24 41 C17 33 17 15 24 7 Z"))
    a.ink(line(4, 17, 24, 17), w="fine"); a.ink(line(4, 31, 24, 31), w="fine")
    a.ink(line(24, 17, 42, 26), w="fine"); a.ink(line(24, 31, 42, 22), w="fine")
    a.dot(38, 24, 1.6)
    a.hl(curve([(22, 14), (20.5, 20), (21, 26)]), w="fine")


def rocket(a):
    body = path("M24 4 C32 11 33 21 31 32 L17 32 C15 21 16 11 24 4 Z")
    a.wash(body, "indigo")
    a.ink(body)
    a.wash(path("M17 24 L10 33 L17 32 Z"), "red", dx=-0.6, dy=0.6)
    a.ink(path("M17 24 L10 33 L17 32"), w="fine"); a.ink(path("M31 24 L38 33 L31 32"), w="fine")
    a.paper(circle(24, 17, 3.6))
    a.ink(circle(24, 17, 3.6), w="fine")
    a.accent(curve([(20, 36), (22, 41), (24, 45), (26, 41), (28, 36)]), "orange", w="fine")


def orbit(a):
    a.wash(circle(24, 24, 7), "yellow")
    a.ink(circle(24, 24, 7))
    a.ink(ellipse(24, 24, 19, 11, rot=-20), w="fine")
    a.wash(circle(40, 17, 3.5), "blue", dx=-0.6, dy=0.6)
    a.paper(circle(40.5, 17.5, 3.5))
    a.ink(circle(40.5, 17.5, 3.5), w="fine")
    a.dot(9, 8, 1); a.dot(38, 41, 1)


def crystal(a):
    a.wash(poly([(24, 4), (36, 15), (31, 43), (17, 43), (12, 15)], closed=True), "purple")
    a.ink(poly([(24, 4), (36, 15), (31, 43), (17, 43), (12, 15)], closed=True))
    a.ink(poly([(12, 15), (21, 17), (24, 4)]), w="fine")
    a.ink(poly([(21, 17), (27, 17), (36, 15)]), w="fine")
    a.ink(line(21, 17, 17, 43), w="hair"); a.ink(line(27, 17, 31, 43), w="hair")
    a.hl(line(15, 20, 16, 30), w="fine")


def salt(a):
    a.wash(rect(8, 20, 20, 20), "slate")
    a.ink(rect(8, 20, 20, 20))
    a.ink(poly([(8, 20), (15, 13), (35, 13), (28, 20)]))
    a.ink(poly([(35, 13), (35, 33), (28, 40)]))
    a.ink(line(18, 20, 18, 40), w="hair"); a.ink(line(8, 30, 28, 30), w="hair")
    a.dot(40, 8, 1.4); a.dot(42, 20, 1.2)


def fire_triangle(a):
    a.wash(poly([(24, 6), (42, 40), (6, 40)], closed=True), "orange")
    a.paper(path("M24 36 C18 36 16 31 18 27 C20 24 22 23 22 18 C26 21 30 25 30 30 C30 34 27 36 24 36 Z"))
    a.ink(poly([(24, 6), (42, 40), (6, 40)], closed=True))
    a.ink(path("M24 36 C18 36 16 31 18 27 C20 24 22 23 22 18 C26 21 30 25 30 30 C30 34 27 36 24 36 Z"), w="fine")


def filter(a):
    a.wash(poly([(10, 9), (38, 9), (26, 24), (22, 24)], closed=True), "teal")
    a.ink(path("M8 8 L40 8 L27 24 L27 32 L21 32 L21 24 Z"))
    a.ink(poly([(12, 8), (24, 23), (36, 8)]), w="hair")
    a.ink(path("M14 33 L14 44 L34 44 L34 33"), w="fine")
    a.accent(line(14, 40, 34, 40), "teal", w="fine")
    a.dot(24, 36, 1.3, "teal")


def balance(a):
    a.wash(rect(14, 10, 20, 3), "slate", dx=-0.6, dy=0.6)
    a.ink(rect(14, 10, 20, 3, 1))
    a.ink(line(24, 13, 24, 22), w="fine")
    a.wash(rect(7, 22, 34, 18, 3), "slate")
    a.ink(rect(7, 22, 34, 18, 3))
    a.paper(rect(13, 27, 14, 7, 1))
    a.ink(rect(13, 27, 14, 7, 1), w="fine")
    a.dot(33, 30.5, 2)


def stopwatch(a):
    a.wash(arc(24, 27, 15, -90, 30), "blue")
    a.wash(path("M24 27 L24 12 C32 12 38 18 38 25 Z"), "blue")
    a.ink(circle(24, 27, 15))
    a.ink(line(24, 12, 24, 7)); a.ink(line(19, 5, 29, 5), w="main")
    a.ink(line(36, 14, 39, 11), w="fine")
    a.ink(line(24, 27, 31, 20), w="fine")
    a.dot(24, 27, 1.8)


def particles(a):
    for x, y, t in ((14, 14, "blue"), (27, 12, "blue"), (36, 23, "pink"), (20, 26, "blue"), (12, 36, "pink"), (30, 35, "blue")):
        a.wash(circle(x, y, 5), t, dx=-0.8, dy=0.8)
        a.ink(circle(x, y, 5), w="fine")
    a.ink(line(40, 11, 44, 8), w="hair"); a.ink(line(41, 33, 45, 34), w="hair")


def molecule(a):
    a.ink(line(24, 24, 11, 14), w="fine"); a.ink(line(24, 24, 37, 14), w="fine"); a.ink(line(24, 24, 24, 39), w="fine")
    a.paper(circle(24, 24, 8)); a.wash(circle(24, 24, 8), "red")
    a.ink(circle(24, 24, 8))
    for x, y in ((10, 13), (38, 13), (24, 40)):
        a.paper(circle(x, y, 5))
        a.ink(circle(x, y, 5), w="fine")
    a.hl(arc(24, 24, 5, 200, 260), w="fine")


def goggles(a):
    shape = path("M6 18 C14 15 34 15 42 18 C44 24 41 32 35 32 C30 32 28 27 24 27 C20 27 18 32 13 32 C7 32 4 24 6 18 Z")
    a.wash(shape, "teal")
    a.ink(shape)
    a.ink(curve([(6, 20), (2, 23), (4, 27)]), w="fine"); a.ink(curve([(42, 20), (46, 23), (44, 27)]), w="fine")
    a.hl(line(10, 21, 14, 20), w="fine"); a.hl(line(30, 21, 34, 20), w="fine")


def petri(a):
    a.wash(ellipse(24, 26, 17, 9), "pink")
    a.ink(ellipse(24, 24, 19, 10))
    a.ink(curve([(5, 24), (5, 30), (24, 35), (43, 30), (43, 24)]))
    a.dot(17, 24, 2.2, "pink"); a.dot(27, 21, 1.6, "pink"); a.dot(31, 27, 2.6, "pink"); a.dot(20, 29, 1.2, "pink")
    a.hl(arc(24, 24, 15, 200, 240, ry=7), w="fine")


def weight(a):
    a.wash(path("M12 18 L36 18 L41 42 L7 42 Z"), "slate")
    a.ink(path("M12 18 L36 18 L41 42 L7 42 Z"))
    a.ink(circle(24, 11, 5), w="fine")
    a.ink(line(16, 32, 32, 32), w="hair")


def magnet_field(a):
    a.wash(rect(16, 20, 8, 8), "red", dx=-0.6, dy=0.6)
    a.ink(rect(8, 20, 32, 8, 1))
    a.ink(line(24, 20, 24, 28), w="fine")
    a.ink(curve([(8, 22), (4, 14), (14, 8), (24, 9), (34, 8), (44, 14), (40, 22)]), w="hair")
    a.ink(curve([(8, 26), (4, 34), (14, 40), (24, 39), (34, 40), (44, 34), (40, 26)]), w="hair")


def force(a):
    a.wash(rect(8, 18, 16, 16, 2), "blue")
    a.ink(rect(8, 18, 16, 16, 2))
    a.ink(line(24, 26, 42, 26), w="bold")
    a.ink(poly([(36, 20), (43, 26), (36, 32)]), w="main")
    a.ink(line(4, 37, 44, 37), w="fine")


ICONS = {"thermometer": thermometer, "bunsen": bunsen, "pipette": pipette, "spring": spring, "pendulum": pendulum,
         "circuit": circuit, "battery": battery, "bulb-on": bulb_on, "sound": sound, "ray": ray, "prism": prism,
         "lens": lens, "rocket": rocket, "orbit": orbit, "crystal": crystal, "salt": salt,
         "fire-triangle": fire_triangle, "filter": filter, "balance": balance, "stopwatch": stopwatch,
         "particles": particles, "molecule": molecule, "goggles": goggles, "petri": petri, "weight": weight,
         "magnet-field": magnet_field, "force": force}
