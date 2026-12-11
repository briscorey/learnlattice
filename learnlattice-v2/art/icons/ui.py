"""Interface and language icons (48 x 48)."""


def question(a):
    a.wash(circle(24, 24, 18), "purple")
    a.ink(curve([(16, 17), (19, 10), (28, 9), (32, 15), (29, 21), (24, 24), (24, 30)]), w="bold")
    a.dot(24, 38, 2.6)


def speech(a):
    shape = path("M10 8 L38 8 C41 8 43 10 43 13 L43 28 C43 31 41 33 38 33 L22 33 L12 41 L14 33 L10 33 "
                 "C7 33 5 31 5 28 L5 13 C5 10 7 8 10 8 Z")
    a.wash(shape, "teal")
    a.ink(shape)
    a.ink(line(12, 17, 35, 17), w="hair"); a.ink(line(12, 24, 28, 24), w="hair")


def abc(a):
    a.wash(rect(4, 10, 40, 28, 6), "yellow")
    a.ink(poly([(6, 34), (12, 14), (18, 34)]), w="main")
    a.ink(line(8.5, 27, 15.5, 27), w="fine")
    a.ink(line(22, 13, 22, 34), w="main")
    a.ink(curve([(22, 24), (26, 21), (30, 25), (29, 32), (22, 33)]), w="main")
    a.ink(curve([(43, 23), (38, 21), (34, 27), (37, 33), (43, 32)]), w="main")


def tick(a):
    a.wash(circle(24, 24, 15), "green")
    a.ink(poly([(10, 25), (19, 34), (39, 12)]), w="bold")


def cross(a):
    a.wash(circle(24, 24, 15), "red")
    a.ink(line(12, 12, 36, 36), w="bold"); a.ink(line(36, 12, 12, 36), w="bold")


def expand(a):
    a.wash(rect(15, 15, 18, 18, 3), "blue")
    for p in ([(6, 16), (6, 6), (16, 6)], [(32, 6), (42, 6), (42, 16)], [(42, 32), (42, 42), (32, 42)], [(16, 42), (6, 42), (6, 32)]):
        a.ink(poly(p))


def dots(a):
    for x, t in ((11, "pink"), (24, "blue"), (37, "green")):
        a.wash(circle(x, 24, 5.5), t, dx=0.8, dy=0.8)
        a.ink(circle(x, 24, 5), w="fine")


ICONS = dict(question=question, speech=speech, abc=abc, tick=tick, cross=cross, expand=expand, dots=dots)
