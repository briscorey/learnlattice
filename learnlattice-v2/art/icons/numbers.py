"""More maths icons (48 x 48), Agent I. Maths signs are drawn as strokes, never as text."""


def fraction(a):
    a.wash(path("M24 24 L24 7 C33 7 41 15 41 24 C41 33 33 41 24 41 Z"), "amber")
    a.ink(circle(24, 24, 17))
    a.ink(line(24, 7, 24, 41), w="fine")
    a.ink(line(7, 24, 41, 24), w="hair")


def percent(a):
    a.wash(circle(14, 14, 6), "pink"); a.wash(circle(34, 34, 6), "pink")
    a.ink(circle(14, 14, 6)); a.ink(circle(34, 34, 6))
    a.ink(line(37, 8, 11, 40), w="bold")


def ratio(a):
    for x, t in ((8, "blue"), (16, "blue"), (24, "blue")):
        a.wash(rect(x, 14, 7, 20, 1.5), t, dx=-0.8, dy=0.8)
        a.ink(rect(x, 14, 7, 20, 1.5), w="fine")
    for x in (33, 40):
        a.ink(rect(x, 14, 6, 20, 1.5), w="fine")
    a.dot(31.5, 19, 1.4); a.dot(31.5, 29, 1.4)


def equals(a):
    a.wash(rect(8, 13, 32, 22, 5), "purple")
    a.ink(line(12, 19, 36, 19), w="bold"); a.ink(line(12, 29, 36, 29), w="bold")


def variable_x(a):
    a.wash(rect(8, 8, 32, 32, 8), "purple")
    a.ink(curve([(13, 15), (17, 14), (21, 19), (27, 30), (31, 34), (36, 33)]), w="bold")
    a.ink(curve([(14, 34), (18, 32), (24, 24), (29, 16), (34, 14)]), w="bold")


def parabola(a):
    a.wash(curve([(14, 10), (19, 28), (24, 34), (29, 28), (34, 10)], closed=True), "purple")
    a.ink(line(4, 37, 44, 37), w="fine"); a.ink(line(24, 4, 24, 44), w="fine")
    a.accent(curve([(9, 6), (16, 28), (24, 36), (32, 28), (39, 6)]), "purple", w="main")
    a.dot(24, 36, 2)


def triangle_right(a):
    a.wash(poly([(8, 40), (8, 10), (40, 40)], closed=True), "green")
    a.ink(poly([(8, 40), (8, 10), (40, 40)], closed=True))
    a.ink(poly([(8, 34), (14, 34), (14, 40)]), w="fine")
    a.accent(arc(40, 40, 9, 180, 223), "green", w="fine")


def angle(a):
    a.wash(path("M10 38 L40 38 L33 15 Z"), "green")
    a.ink(poly([(40, 38), (10, 38), (34, 12)]))
    a.accent(arc(10, 38, 13, -47, 0), "green", w="main")
    a.dot(10, 38, 2)


def protractor(a):
    a.wash(path("M6 38 C6 18 42 18 42 38 Z"), "yellow")
    a.ink(path("M5 38 C5 15 43 15 43 38 Z"))
    a.ink(arc(24, 38, 7, 180, 360), w="fine")
    for k in range(1, 12):
        t = math.radians(180 + k * 15)
        L = 4 if k % 3 == 0 else 2.5
        a.ink(line(24 + 18.5 * math.cos(t), 38 + 18 * math.sin(t), 24 + (18.5 - L) * math.cos(t), 38 + (18 - L) * math.sin(t)), w="hair")
    a.dot(24, 38, 1.4)


def compass_draw(a):
    a.wash(arc(24, 36, 13, 190, 350), "green")
    a.ink(line(24, 9, 14, 38)); a.ink(line(24, 9, 33, 36))
    a.ink(rect(22, 4, 4, 6, 1), w="fine")
    a.ink(poly([(31, 30), (36, 31), (33, 39)]), w="fine")
    a.accent(arc(24, 38, 11, 200, 340), "green", w="fine")
    a.dot(14, 39, 1.4)


def circle_pi(a):
    a.wash(circle(24, 24, 17), "blue")
    a.ink(circle(24, 24, 17))
    a.ink(curve([(14, 19), (19, 17), (28, 17.5), (35, 16.5)]), w="main")
    a.ink(curve([(20, 18), (19.5, 25), (17, 32)]), w="main")
    a.ink(curve([(28, 18), (27.5, 26), (29, 31), (32, 31)]), w="main")


def cube(a):
    a.wash(poly([(8, 16), (28, 16), (28, 40), (8, 40)], closed=True), "blue")
    a.ink(poly([(8, 16), (20, 8), (40, 8), (28, 16)], closed=True))
    a.ink(rect(8, 16, 20, 24))
    a.ink(poly([(40, 8), (40, 32), (28, 40)]))
    a.ink(poly([(8, 40), (20, 32), (40, 32)]), w="hair"); a.ink(line(20, 8, 20, 32), w="hair")


def coordinate_grid(a):
    for v in (10, 17, 31, 38):
        a.ink(line(v, 5, v, 43), w="hair"); a.ink(line(5, v, 43, v), w="hair")
    a.ink(line(24, 4, 24, 44), w="main"); a.ink(line(4, 24, 44, 24), w="main")
    a.wash(circle(31, 17, 4), "blue", dx=0, dy=0)
    a.dot(31, 17, 2.4, "blue"); a.dot(17, 31, 2.4, "pink")


def histogram(a):
    for x, h, t in ((7, 10, "pink"), (15, 22, "pink"), (23, 30, "pink"), (31, 18, "pink"), (39, 7, "pink")):
        a.wash(rect(x, 40 - h, 7, h), t, dx=-0.8, dy=0.8)
        a.ink(rect(x, 40 - h, 7, h), w="fine")
    a.ink(line(4, 40, 44, 40))


def scatter(a):
    a.ink(poly([(7, 5), (7, 41), (44, 41)]))
    a.accent(line(10, 37, 42, 9), "pink", w="hair")
    for x, y in ((13, 33), (17, 30), (20, 32), (24, 24), (28, 25), (31, 19), (35, 18), (39, 12)):
        a.wash(circle(x, y, 2.4), "pink", dx=-0.6, dy=0.6)
        a.dot(x, y, 1.5)


def dice_pair(a):
    a.wash(rect(5, 16, 22, 22, 4), "red")
    a.ink(rect(5, 16, 22, 22, 4))
    for x, y in ((11, 22), (16, 27), (21, 32)):
        a.dot(x, y, 1.9)
    a.paper(poly([(25, 12), (39, 6), (45, 20), (31, 26)], closed=True))
    a.ink(poly([(25, 12), (39, 6), (45, 20), (31, 26)], closed=True))
    a.dot(31, 14, 1.8); a.dot(39, 18, 1.8)


def spinner(a):
    a.wash(path("M24 24 L24 7 C33 7 40 14 41 22 Z"), "pink")
    a.wash(path("M24 24 L11 35 C7 31 7 26 7 24 Z"), "blue")
    a.ink(circle(24, 24, 17))
    a.ink(path("M24 7 L24 24 L41 22 M24 24 L11 35 M24 24 L33 39"), w="fine")
    a.ink(line(24, 24, 15, 13), w="main")
    a.ink(poly([(15, 18), (14, 12), (20, 13)]), w="fine")
    a.dot(24, 24, 2.2)


def sequence(a):
    for k, r in enumerate((3, 4.5, 6, 7.5)):
        x = 6 + k * 9 + r * 0.6
        a.wash(rect(x - r, 40 - 2 * r, 2 * r, 2 * r, 1), "purple", dx=-0.7, dy=0.7)
        a.ink(rect(x - r, 40 - 2 * r, 2 * r, 2 * r, 1), w="fine")
    a.accent(curve([(8, 30), (18, 18), (30, 12), (40, 13)]), "purple", w="hair")
    a.ink(poly([(36, 9), (41, 13), (36, 16)]), w="hair")


def brackets(a):
    a.wash(rect(15, 15, 18, 18, 3), "purple")
    a.ink(curve([(15, 6), (9, 15), (8, 24), (9, 33), (15, 42)]), w="bold")
    a.ink(curve([(33, 6), (39, 15), (40, 24), (39, 33), (33, 42)]), w="bold")
    a.dot(24, 24, 2.4)


def sigma(a):
    a.wash(poly([(11, 8), (37, 8), (24, 24), (37, 40), (11, 40)], closed=True), "pink")
    a.ink(poly([(37, 12), (37, 8), (11, 8), (24, 24), (11, 40), (37, 40), (37, 36)]), w="bold")


def plus_minus(a):
    a.wash(circle(16, 16, 10), "blue"); a.wash(circle(32, 32, 10), "pink")
    a.ink(line(9, 16, 23, 16), w="bold"); a.ink(line(16, 9, 16, 23), w="bold")
    a.ink(line(25, 32, 39, 32), w="bold")


def number_line(a):
    a.ink(line(4, 28, 44, 28))
    a.ink(poly([(40, 24), (44, 28), (40, 32)]), w="fine"); a.ink(poly([(8, 24), (4, 28), (8, 32)]), w="fine")
    for x in (11, 18, 25, 32, 39):
        a.ink(line(x, 25, x, 31), w="hair")
    a.accent(arc(21.5, 28, 10.5, 200, 340), "blue", w="fine")
    a.dot(11, 28, 2.2, "blue"); a.dot(32, 28, 2.2, "pink")


def square_root(a):
    a.wash(rect(19, 14, 21, 24, 3), "purple")
    a.ink(poly([(5, 27), (10, 24), (17, 40), (22, 9), (44, 9)]), w="bold")
    a.dot(30, 26, 2.6)


def venn(a):
    a.wash(circle(18, 24, 12), "blue"); a.wash(circle(30, 24, 12), "pink")
    a.ink(circle(18, 24, 13)); a.ink(circle(30, 24, 13))


def shapes(a):
    a.wash(circle(15, 15, 9), "green")
    a.ink(circle(15, 15, 9))
    a.wash(rect(26, 26, 16, 16, 1), "yellow")
    a.ink(rect(26, 26, 16, 16, 1))
    a.ink(poly([(34, 5), (43, 21), (25, 21)], closed=True), w="main")
    a.ink(poly([(6, 42), (12, 29), (20, 42)], closed=True), w="main")


def calculator(a):
    a.wash(rect(10, 5, 28, 38, 4), "slate")
    a.ink(rect(10, 5, 28, 38, 4))
    a.paper(rect(14, 9, 20, 8, 1)); a.ink(rect(14, 9, 20, 8, 1), w="fine")
    for x in (17, 24, 31):
        for y in (23, 30, 37):
            a.dot(x, y, 1.8)


def infinity(a):
    a.wash(circle(15, 24, 6), "purple"); a.wash(circle(33, 24, 6), "purple")
    a.ink(curve([(24, 24), (30, 17), (38, 17), (41, 24), (38, 31), (30, 31), (24, 24), (18, 17), (10, 17), (7, 24),
                 (10, 31), (18, 31)], closed=True), w="bold")


ICONS = {"fraction": fraction, "percent": percent, "ratio": ratio, "equals": equals, "variable-x": variable_x,
         "parabola": parabola, "triangle-right": triangle_right, "angle": angle, "protractor": protractor,
         "compass-draw": compass_draw, "circle-pi": circle_pi, "cube": cube, "coordinate-grid": coordinate_grid,
         "histogram": histogram, "scatter": scatter, "dice-pair": dice_pair, "spinner": spinner,
         "sequence": sequence, "brackets": brackets, "sigma": sigma, "plus-minus": plus_minus,
         "number-line": number_line, "square-root": square_root, "venn": venn, "shapes": shapes,
         "calculator": calculator, "infinity": infinity}
