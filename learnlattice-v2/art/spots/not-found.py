"""404: a folded paper map whose dotted route wanders off the edge, and a paper plane that looped the loop and got lost."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- the folded map: three panels, zig-zag folds
    P = [(46, 98), (112, 86), (178, 98), (244, 86)]
    B = [(52, 208), (116, 196), (182, 208), (248, 196)]
    for i in range(3):
        panel = [P[i], P[i + 1], B[i + 1], B[i]]
        a.wash(poly(panel, closed=True), "teal", o=(0.8 if i != 1 else 0.45))
    a.ink(poly([P[0], P[1], P[2], P[3], B[3], B[2], B[1], B[0]], closed=True), w="bold")
    a.ink(line(*P[1], *B[1]), w="fine")
    a.ink(line(*P[2], *B[2]), w="fine")
    # a river and a little island on the map
    a.accent(curve([(60, 150), (88, 140), (116, 156), (150, 146), (176, 160)]), "blue", w="main")
    isl = [(196, 128), (214, 122), (228, 132), (220, 146), (202, 144)]
    a.wash(curve(isl, closed=True), "yellow", dx=-1.5, dy=1.5)
    a.ink(curve(isl, closed=True), w="fine")
    # the dotted route: starts at a pin, wanders, and walks straight off the map
    route = [(74, 186), (96, 174), (122, 182), (146, 170), (168, 182), (196, 170), (226, 176), (262, 160), (290, 140)]
    rp = pts(curve(route))
    for i in range(0, len(rp), 5):
        a.dot(rp[i][0], rp[i][1], 1.4, "pink")
    a.wash(path("M74 186 C62 172 66 160 74 160 C82 160 86 172 74 186 Z"), "pink", dx=-1.2, dy=1.2)
    a.ink(path("M74 186 C62 172 66 160 74 160 C82 160 86 172 74 186 Z"), w="fine")
    a.dot(74, 168, 2.2, "paper")
    # ---- the paper plane, looping the loop above the map
    loop = [(36, 60), (70, 42), (104, 54), (112, 30), (94, 20), (84, 38), (110, 56), (150, 52), (182, 40)]
    lp = pts(curve(loop))
    for i in range(0, len(lp), 5):
        a.dot(lp[i][0], lp[i][1], 1.3)
    with a.group("art-float"):
        nose, tail_t, tail_b, fold = (238, 24), (186, 30), (200, 54), (204, 38)
        a.wash(poly([nose, tail_t, fold], closed=True), "yellow", dx=-1.6, dy=1.6)
        a.ink(poly([nose, tail_t, fold, tail_b], closed=True), w="main")
        a.ink(line(*nose, *fold), w="fine")
        a.ink(line(*fold, 196, 44), w="fine", passes=1)
    # compass rose in the corner of the map
    a.ink(circle(270, 120, 13), w="fine")
    a.ink(line(270, 104, 270, 136), w="hair", passes=1)
    a.ink(line(254, 120, 286, 120), w="hair", passes=1)
    with a.group("art-sway", origin=(270, 120)):
        a.wash(poly([(270, 109), (274, 120), (266, 120)], closed=True), "pink", dx=-1, dy=1)
        a.ink(poly([(270, 109), (274, 120), (270, 131), (266, 120)], closed=True), w="hair", passes=1)
    a.dot(270, 120, 1.8)
    # sparkle of confusion
    for x, y, s in ((282, 60, 6), (40, 128, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
