"""Blog: an open notebook with handwriting and a sketched graph, a fountain pen, a pressed leaf and a cup of tea."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- open notebook (hero): two pages with a spine
    L = path("M40 70 Q90 58 152 74 L152 200 Q90 186 40 196 Z")
    R = path("M152 74 Q214 58 264 70 L264 196 Q214 186 152 200 Z")
    a.wash(path("M34 76 Q90 64 152 80 Q214 64 270 76 L270 204 Q214 194 152 208 Q90 194 34 204 Z"), "blue",
           dx=0, dy=6, under=True)
    a.paper(L); a.paper(R)
    a.ink(L, w="bold"); a.ink(R, w="bold")
    a.ink(line(152, 74, 152, 200), w="fine")
    # handwriting on the left page
    for i, y in enumerate((92, 108, 124, 140, 156)):
        n = 15 if i not in (2, 4) else 10
        pts_ = [(52 + t * 6, y + 2 + (3 if t % 2 else -2) - (y - 92) * 0.0) for t in range(n)]
        a.ink(curve(pts_), w="hair", passes=1)
    a.accent(line(52, 170, 110, 170), "pink", w="fine")
    # a little sketched graph on the right page
    a.ink(line(172, 98, 172, 172), w="fine"); a.ink(line(172, 172, 246, 172), w="fine")
    pts_ = [(176, 164), (192, 150), (206, 154), (222, 128), (240, 112)]
    a.wash(curve(pts_ + [(240, 172), (176, 172)], closed=True), "blue", dx=-1.5, dy=1.5, o=0.55)
    a.accent(curve(pts_), "pink", w="main")
    for p in pts_[1::2]:
        a.dot(p[0], p[1], 2.4, "pink")
    # ---- pressed leaf on the right page corner
    leaf = [(226, 186), (242, 174), (262, 178), (252, 190), (234, 192)]
    a.wash(curve(leaf, closed=True), "green", dx=-1.5, dy=1.5)
    a.ink(curve(leaf, closed=True), w="fine")
    a.ink(curve([(222, 190), (240, 184), (258, 180)]), w="hair", passes=1)
    # ---- fountain pen lying across the spine
    P = [(110, 40), (190, 18), (194, 28), (114, 50)]
    a.wash(poly(P, closed=True), "green", dx=-1.6, dy=1.4, o=0.8)
    a.ink(poly(P, closed=True), w="main")
    a.ink(poly([(110, 40), (92, 50), (114, 50)]), w="fine")
    a.dot(93.5, 49.5, 1.6)
    a.ink(line(162, 30, 166, 40), w="fine", passes=1)
    # ---- cup of tea, steaming
    a.wash(path("M276 132 L280 176 Q281 182 288 182 L300 182 Q307 182 308 176 L312 132 Z"), "yellow", o=0.8)
    a.ink(path("M274 124 L279 176 Q280 184 288 184 L300 184 Q308 184 309 176 L314 124"), w="main")
    a.ink(line(272, 124, 316, 124), w="fine")
    with a.group("art-float"):
        a.ink(curve([(288, 112), (282, 102), (290, 92), (284, 82)]), w="fine")
        a.ink(curve([(300, 110), (306, 100), (299, 90)]), w="hair")
    # sparkles
    for x, y, s in ((36, 36, 6), (232, 34, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
