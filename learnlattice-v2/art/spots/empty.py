"""Empty state (all done): an empty in-tray, a green tick sticky note on the wall above it, and a mug gone cold."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- the in-tray (hero), empty
    tray_top = [(70, 150), (230, 150), (252, 168), (92, 168)]
    a.wash(poly([(70, 150), (230, 150), (252, 168), (252, 200), (92, 200), (70, 182)], closed=True), "brown", o=0.7)
    a.ink(poly([(70, 150), (230, 150), (252, 168), (92, 168)], closed=True), w="bold")
    a.ink(poly([(70, 150), (70, 182), (92, 200), (252, 200), (252, 168)]), w="bold")
    a.ink(line(92, 168, 92, 200), w="main")
    a.paper(poly([(84, 154), (224, 154), (240, 165), (98, 165)], closed=True))
    a.ink(rect(156, 178, 40, 12, 3), w="fine")
    a.hl(line(100, 176, 100, 194), w="fine")
    # ---- big tick sticky note, taped above
    note = [(124, 30), (196, 26), (200, 96), (128, 100)]
    a.wash(poly(note, closed=True), "green", dx=5, dy=5, under=True)
    a.paper(poly(note, closed=True))
    a.ink(poly(note, closed=True), w="main")
    a.accent(poly([(142, 62), (156, 80), (184, 42)]), "green", w="bold")
    a.wash(poly([(146, 20), (176, 18), (177, 30), (147, 32)], closed=True), "yellow", dx=0, dy=0)
    # ---- mug (right)
    a.wash(path("M264 160 L266 194 Q267 200 274 200 L290 200 Q297 200 298 194 L300 160 Z"), "green", o=0.6)
    a.ink(path("M262 152 L265 194 Q266 202 274 202 L290 202 Q298 202 299 194 L302 152"), w="main")
    a.ink(ellipse(282, 152, 20, 4.5), w="fine")
    a.ink(curve([(300, 164), (312, 168), (310, 184), (298, 186)]), w="fine")
    # ---- desk
    a.ink(line(40, 204, 62, 204), w="fine")
    a.ink(line(258, 206, 306, 206), w="fine")
    with a.group("art-pulse"):
        for x, y, s in ((84, 60, 7), (238, 48, 6), (56, 110, 4)):
            a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
            a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
