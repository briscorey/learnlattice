# Pictures for the Light unit (data/eal/terms/light.yaml). Runs inside tools/gen_eal_pics.py: see the note there.
_V = ["#7C3AED", "#2563EB", "#16A34A", "#F5C842", "#F2994A", "#E5484D"]


def _bolt(x1, y1, x2, y2, col=RED, sw=3):
    """A ray with an arrowhead half way along."""
    ang = math.atan2(y2 - y1, x2 - x1)
    mx, my = (x1 + x2) / 2 + 2 * math.cos(ang), (y1 + y2) / 2 + 2 * math.sin(ang)
    h = "M%.1f %.1fL%.1f %.1fL%.1f %.1f" % (mx - 7 * math.cos(ang - 0.6), my - 7 * math.sin(ang - 0.6), mx, my,
                                             mx - 7 * math.cos(ang + 0.6), my - 7 * math.sin(ang + 0.6))
    return line(x1, y1, x2, y2, stroke=col, sw=sw) + path(h, stroke=col, sw=sw)


def _wave(x0, x1, y, amp, wl, col, sw=3):
    pts = ["%.1f %.1f" % (x0 + i, y - amp * math.sin(i / wl * 2 * math.pi)) for i in range(0, int(x1 - x0) + 1, 1 if wl < 10 else 2)]
    return path("M" + "L".join(pts), stroke=col, sw=sw)


def _mirror(y=50):
    return rect(6, y, 52, 5, fill=SKY) + "".join(line(10 + i * 8, y + 10, 14 + i * 8, y + 5, sw=1.6) for i in range(6))


def _arc(r, sign, deg, col):
    a_ = math.radians(deg)
    return path("M32 50V%dA%d %d 0 0 %d %.1f %.1fZ" % (50 - r, r, r, 1 if sign > 0 else 0, 32 + sign * r * math.sin(a_), 50 - r * math.cos(a_)),
                fill=col, op=0.55, stroke=col, sw=1.6)


_NORMAL = line(32, 8, 32, 50, sw=2, dash="4 4")
_LENS = path("M32 6C44 18 44 46 32 58C20 46 20 18 32 6Z", fill=SKY, op=0.75)

P["lt-source"] = svg(circ(32, 28, 15, fill=YELLOW) + path("M25 44h14v8a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z", fill=IRON) + path("M27 30l5 6 5-6", stroke=ORANGE) +
                     path("M32 4v4M10 12l4 4M54 12l-4 4M4 30h5M55 30h5", stroke=ORANGE))
P["lt-ray"] = svg(rect(4, 22, 16, 20, rx=4, fill=IRON) + rect(20, 29, 4, 6, fill=YELLOW) + _bolt(24, 32, 60, 32, sw=4))
P["lt-shadow"] = svg(circ(10, 12, 6, fill=YELLOW) + circ(30, 20, 5, fill=ORANGE) + path("M30 25v18M30 30l-7 6M30 30l7 6M30 43l-5 12M30 43l5 12") +
                     path("M28 56l26 3 6-5-10-3-6 1-10 1z", fill=IRON, op=0.8, stroke="none") + line(4, 58, 60, 58, sw=1.6))
P["lt-transparent"] = svg(rect(26, 6, 12, 52, rx=2, fill=SKY, op=0.45) + _bolt(4, 24, 60, 24) + _bolt(4, 42, 60, 42))
P["lt-translucent"] = svg(rect(26, 6, 12, 52, rx=2, fill=SALT, op=0.95) + _bolt(4, 32, 26, 32) + path("M38 32l20-14M38 32h22M38 32l20 14", stroke=RED, sw=2, dash="3 4"))
P["lt-opaque"] = svg(rect(26, 6, 12, 52, rx=2, fill="#5B6472") + _bolt(4, 24, 26, 24) + _bolt(4, 42, 26, 42) + path("M46 26l12 12M58 26l-12 12", stroke=RED, sw=3.5))
P["lt-reflection"] = svg(_mirror() + _bolt(8, 14, 32, 50) + _bolt(32, 50, 56, 14))
P["lt-mirror"] = svg(rect(30, 6, 5, 52, fill=SKY) + circ(14, 22, 6, fill=ORANGE) + path("M14 28v16M14 33l-6 6M14 33l6 6M14 44l-5 10M14 44l5 10") +
                     '<g opacity=".5">' + circ(50, 22, 6, fill=ORANGE) + path("M50 28v16M50 33l-6 6M50 33l6 6M50 44l-5 10M50 44l5 10") + "</g>")
P["lt-normal"] = svg(_mirror() + line(32, 6, 32, 50, stroke=PURPLE, sw=4, dash="6 5") + path("M32 41h9v9", sw=2))
P["lt-incidence"] = svg(_mirror() + _arc(26, -1, 40, WATER) + _NORMAL + _bolt(5, 18, 32, 50))
P["lt-angle-reflection"] = svg(_mirror() + _arc(26, 1, 40, GREEN) + _NORMAL + _bolt(32, 50, 59, 18))
P["lt-diffuse"] = svg(path("M4 52l7-5 6 5 7-6 8 6 7-5 7 6 7-6 7 5v8H4z", fill=SAND) + _bolt(6, 14, 32, 49) +
                      path("M32 49L20 22M32 49l3-32M32 49l18-26M32 49l25-12", stroke=RED, sw=2))
P["lt-refraction"] = svg(rect(4, 32, 56, 28, fill=WATER, op=0.6) + line(32, 6, 32, 58, sw=1.6, dash="4 4") + _bolt(6, 8, 32, 32) + _bolt(32, 32, 44, 58))
P["lt-medium"] = svg(rect(4, 6, 56, 17, fill=SALT, op=0.5) + rect(4, 23, 56, 18, fill=WATER, op=0.65) + rect(4, 41, 56, 17, fill=TEAL, op=0.45) + _bolt(16, 6, 28, 23) + line(28, 23, 36, 41, stroke=RED, sw=3) + line(36, 41, 41, 58, stroke=RED, sw=3))
P["lt-convex"] = svg(_LENS)
P["lt-focus"] = svg('<g transform="translate(-12 0)">' + _LENS + "</g>" + path("M2 18H20L54 32M2 46H20L54 32M2 32H54", stroke=RED, sw=2.4) + circ(54, 32, 5, fill=YELLOW))
P["lt-focal-length"] = svg('<g transform="translate(-14 -6) scale(.9)">' + _LENS + "</g>" + circ(54, 23, 4.5, fill=YELLOW) + path("M15 23H50", stroke=RED, sw=2) +
                           path("M15 54H54M15 49v10M54 49v10M21 50l-6 4 6 4M48 50l6 4-6 4", stroke=PURPLE))
P["lt-image"] = svg(path("M14 54V14M7 22l7-9 7 9", stroke=RED, sw=4) + '<g transform="translate(13 9) scale(.6 .72)">' + _LENS + "</g>" + path("M52 24v24M47 42l5 7 5-7", stroke=RED, sw=3) + line(4, 56, 60, 56, sw=1.6))
P["lt-prism"] = svg("".join(line(39, 33, 61, 24 + i * 6.4, stroke=c, sw=3.4) for i, c in enumerate(reversed(_V))) + line(2, 42, 22, 34, stroke=YELLOW, sw=4) + path("M30 10L52 50H8Z", fill=SKY, op=0.85))
P["lt-visible"] = svg("".join(rect(6 + i * 8.7, 8, 8.7, 22, fill=c, stroke="none") for i, c in enumerate(reversed(_V))) + rect(6, 8, 52.2, 22, rx=2) +
                      path("M12 48q20-16 40 0q-20 14-40 0z", fill=SALT) + circ(32, 47, 5.5, fill="#7C5230"))
P["lt-em-spectrum"] = svg("".join(rect(24 + i * 2.7, 38, 2.7, 16, fill=c, stroke="none") for i, c in enumerate(reversed(_V))) + rect(4, 38, 56, 16, rx=2) +
                          _wave(4, 24, 20, 9, 20, RED) + _wave(24, 42, 20, 9, 9, GREEN, 2.4) + _wave(42, 60, 20, 9, 4.5, PURPLE, 1.8))
P["lt-wavelength"] = svg(_wave(4, 60, 40, 13, 28, WATER, 3.6) + path("M11 14H39M11 9v10M39 9v10M17 10l-6 4 6 4M33 10l6 4-6 4", stroke=ORANGE))
P["lt-infrared"] = svg(rect(4, 10, 16, 30, fill=RED, stroke="none") + path("M20 10h16v30H20z", sw=1.6, dash="4 4") +
                       path("M28 6v28", stroke=RED, sw=5) + circ(28, 40, 7, fill=RED) + path("M46 14q6 6 0 12t0 12M56 14q6 6 0 12t0 12", stroke=ORANGE, sw=3) + line(4, 54, 60, 54, sw=1.6))
P["lt-ultraviolet"] = svg(circ(16, 16, 10, fill=YELLOW) + path("M26 24l10 8M22 29l8 11M30 17l12 5", stroke=PURPLE, sw=3) + path("M34 58c-4-12 2-20 12-20s16 8 14 20z", fill="#E9B08C") + path("M42 46h.5M50 50h.5M46 53h.5", stroke=RED, sw=4))
P["lt-filter"] = svg(line(4, 22, 26, 22, stroke=RED) + line(4, 32, 26, 32, stroke=GREEN) + line(4, 42, 26, 42, stroke="#2563EB") +
                     rect(26, 8, 12, 48, rx=2, fill=RED, op=0.75) + _bolt(38, 22, 60, 22))
P["lt-absorb"] = svg(rect(38, 6, 22, 52, rx=3, fill="#262B33") + _bolt(4, 18, 38, 18) + _bolt(4, 32, 38, 32) + _bolt(4, 46, 38, 46))
P["lt-transmit"] = svg(rect(24, 6, 16, 52, rx=3, fill=SKY, op=0.5) + _bolt(4, 32, 60, 32, sw=4))
P["lt-measure"] = svg(path("M6 48A26 26 0 0 1 58 48Z", fill=SKY, op=0.6) + "".join(line(32 + 26 * math.cos(math.radians(d)), 48 - 26 * math.sin(math.radians(d)), 32 + 20 * math.cos(math.radians(d)), 48 - 20 * math.sin(math.radians(d)), sw=1.6) for d in range(30, 180, 30)) +
                       line(32, 48, 50, 14, stroke=RED, sw=3.2))
P["lt-explain"] = svg(path("M6 8h52v34H30L18 54V42H6z", fill=YELLOW, op=0.85) + text(32, 30, "because", size=12, fill="#1B1B1B"))
P["lt-compare"] = svg(circ(24, 32, 18, fill=WATER, op=0.55) + circ(40, 32, 18, fill=ORANGE, op=0.55))
