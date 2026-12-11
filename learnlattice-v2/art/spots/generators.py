"""Worksheet generators: a fan of freshly made worksheets coming off a turning gear, with a gold medal ribbon."""
import math
SIZE = (320, 240)


def rot(pts, ang, c):
    s, k = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    return [(c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k) for x, y in pts]


def gear(cx, cy, r, teeth=7, depth=7):
    p = []
    for i in range(teeth * 4):
        t = math.radians(i * 360 / (teeth * 4))
        rr = r + (depth if i % 4 in (1, 2) else 0)
        p.append((cx + rr * math.cos(t), cy + rr * math.sin(t)))
    return p


def draw(a):
    # ---- three sheets fanned out (back to front)
    sheets = [(-8, "blue"), (4, None)]
    C = (150, 130)
    for ang, tone in sheets:
        S = rot([(96, 40), (204, 40), (204, 204), (96, 204)], ang, C)
        a.paper(poly(S, closed=True))
        a.ink(poly(S, closed=True), w="bold" if tone is None else "fine")
    # the front sheet: a title bar, numbered rows (dots), answer boxes, one worked line
    F = lambda p: rot(p, 4, C)
    a.wash(poly(F([(108, 52), (170, 52), (170, 62), (108, 62)]), closed=True), "purple", dx=-1.5, dy=1.5)
    for i, y in enumerate((88, 118, 148, 178)):
        p = F([(112, y)])[0]
        a.dot(p[0], p[1], 2.2, "purple")
        a.ink(poly(F([(122, y), (156 + (i % 2) * 10, y)])), w="hair", passes=1)
        a.ink(poly(F([(170, y - 7), (192, y - 7), (192, y + 5), (170, y + 5)]), closed=True), w="hair", passes=1)
    a.accent(poly(F([(173, 117), (178, 122), (189, 108)])), "pink", w="main")
    # ---- the gear that makes them (turning slowly)
    G = (248, 70)
    with a.group("art-orbit", origin=G):
        a.wash(poly(gear(G[0], G[1], 26), closed=True), "purple")
        a.ink(poly(gear(G[0], G[1], 26), closed=True), w="main")
        a.ink(circle(G[0], G[1], 9), w="fine")
    a.dot(G[0], G[1], 2.4)
    # ---- gold medal ribbon pinned to the corner
    M = (236, 168)
    a.wash(poly([(226, 136), (236, 136), (242, 156), (232, 156)], closed=True), "pink", dx=-1, dy=1)
    a.wash(poly([(246, 136), (256, 136), (240, 156), (232, 152)], closed=True), "pink", dx=-1, dy=1)
    a.ink(poly([(226, 136), (240, 160), (256, 136)]), w="fine", passes=1)
    a.wash(circle(M[0], M[1], 16), "yellow")
    a.ink(circle(M[0], M[1], 16), w="main")
    a.dot(M[0], M[1], 2.2, "yellow")
