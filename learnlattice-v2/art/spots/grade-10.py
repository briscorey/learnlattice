"""Grade 10: the exam year. A graph card with a parabola and a sine wave (functions and trigonometry), a conical
flask with a thermometer (chemical energetics), and a ribbon rosette for the final MYP year."""
import math
SIZE = (320, 240)


def draw(a):
    # ---- graph card (hero): offset teal shadow, paper, axes with ticks
    card = rect(26, 46, 146, 150, 4)
    a.wash(card, "teal", dx=7, dy=7, under=True)
    a.paper(card)
    a.ink(card, w="bold")
    O = (96, 140)
    a.ink(line(38, O[1], 158, O[1]), w="fine")
    a.ink(poly([(152, O[1] - 5), (159, O[1]), (152, O[1] + 5)]), w="fine")
    a.ink(line(O[0], 184, O[0], 60), w="fine")
    a.ink(poly([(O[0] - 5, 66), (O[0], 59), (O[0] + 5, 66)]), w="fine")
    for x in (56, 76, 116, 136):
        a.ink(line(x, O[1] - 3, x, O[1] + 3), w="hair", passes=1)
    for y in (80, 100, 120, 160):
        a.ink(line(O[0] - 3, y, O[0] + 3, y), w="hair", passes=1)
    # parabola y = k (x - h)^2 + c, opening up, crossing the x axis twice
    h, c, k = 112, 174, 0.04
    para = [(x, c - k * (x - h) ** 2) for x in range(72, 153, 6)]
    a.accent(curve(para), "teal", w="main")
    r = math.sqrt((c - O[1]) / k)
    for x in (h - r, h + r):
        a.dot(x, O[1], 2.6, "teal")
    a.dot(h, c, 2.6)
    # sine wave across the card
    sine = [(x, 96 - 16 * math.sin((x - 38) / 120 * 3 * math.pi)) for x in range(38, 159, 4)]
    a.accent(curve(sine), "pink", w="fine")
    # ---- conical flask with a thermometer (right)
    cx, top, sh, base, nw, bw = 238, 106, 134, 207, 10, 38
    side = lambda y, d: cx + d * (nw + (bw - nw) * (y - sh) / (base - 6 - sh))
    ly = 170
    surf = [(side(ly, -1), ly), (cx - 16, ly - 3), (cx, ly + 1), (cx + 16, ly - 3), (side(ly, 1), ly)]
    a.wash(curve(surf + [(cx + bw, base - 7), (cx + bw - 4, base - 2), (cx - bw + 4, base - 2), (cx - bw, base - 7)],
                 closed=True), "amber")
    a.accent(curve(surf), "amber")
    tx = cx + 4
    a.ink(rect(tx - 3.5, 78, 7, 104, 3.5), w="fine")
    a.wash(circle(tx, 183, 6), "pink", dx=-1, dy=1)
    a.ink(circle(tx, 183, 6), w="fine", passes=1)
    a.accent(line(tx, 177, tx, 116), "pink", w="fine")
    for y in (90, 102, 114, 126):
        a.ink(line(tx - 3.5, y, tx - 6.5, y), w="hair", passes=1)
    a.ink(path("M%s %s L%s %s L%s %s C%s %s %s %s %s %s L%s %s C%s %s %s %s %s %s L%s %s L%s %s" % (
        cx - nw, top, cx - nw, sh, cx - bw, base - 6, cx - bw - 2, base - 1, cx - bw + 1, base, cx - bw + 6, base,
        cx + bw - 6, base, cx + bw - 1, base, cx + bw + 2, base - 1, cx + bw, base - 6, cx + nw, sh, cx + nw, top)), w="main")
    a.ink(line(cx - nw - 4, top, cx + nw + 4, top), w="fine")
    a.hl(line(cx - nw - 6, sh + 12, cx - nw - 18, sh + 40))
    for i, (x, y) in enumerate(((cx - 20, 190), (cx + 22, 186))):
        with a.group("art-bubble art-d%d" % (i * 2 + 1)):
            a.ink(circle(x, y, 2.6), w="hair", passes=1)
            a.dot(x - 0.8, y - 0.8, 0.8, "hl")
    # ---- ribbon rosette: the final MYP year
    R = (282, 52)
    for tail in ("M275 62 L266 92 L273 88 L278 95 L284 66", "M289 62 L298 92 L291 88 L286 95 L280 66"):
        a.wash(path(tail + " Z"), "pink", dx=-1.5, dy=1.5, o=0.7)
        a.ink(path(tail), w="fine")
    a.paper(circle(R[0], R[1], 16))
    a.wash(circle(R[0], R[1], 16), "pink")
    a.ink(circle(R[0], R[1], 16), w="main")
    a.ink(circle(R[0], R[1], 9.5), w="hair", passes=1)
    a.hl(arc(R[0], R[1], 12, 200, 250), w="fine")
    # ---- bench + sparkles
    a.ink(line(186, 210, 210, 210), w="fine")
    a.ink(line(218, 210, 296, 210), w="fine")
    for x, y, s in ((206, 52, 6), (300, 120, 4)):
        a.ink(line(x - s, y, x + s, y), w="fine", passes=1)
        a.ink(line(x, y - s, x, y + s), w="fine", passes=1)
