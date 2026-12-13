"""Site and teaching icons (48 x 48), Agent I. Letters and numerals are drawn as strokes, not text."""

# Numerals and criterion letters as stroke paths in a 12 x 18 box (origin top-left), placed by _glyph().
_GLYPHS = {
    "6": "M10 2 C6 1 2 5 2 11 C2 16 5 17 7 17 C10 17 11 14 11 12 C11 9 9 8 7 8 C4 8 2 10 2 12",
    "7": "M1 2 L11 2 L5 17",
    "8": "M6 9 C2 8 2 2 6 2 C10 2 10 8 6 9 C1 10 1 17 6 17 C11 17 11 10 6 9 Z",
    "9": "M10 7 C10 10 8 11 6 11 C3 11 2 9 2 7 C2 4 4 2 6 2 C9 2 10 4 10 8 C10 13 8 17 3 16",
    # narrow forms for two-digit grades ("10"): same height as the single digits, about two thirds the width
    "1": "M2 5 L6 2 L6 17",
    "0": "M5 2 C8.5 2 9 6 9 9.5 C9 13 8.5 17 5 17 C1.5 17 1 13 1 9.5 C1 6 1.5 2 5 2 Z",
    "A": "M1 17 L6 1 L11 17 M3 11 L9 11",
    "B": "M2 1 L2 17 L7 17 C12 17 12 9 7 9 L2 9 M2 1 L6 1 C11 1 11 9 6 9",
    "C": "M11 4 C9 1 2 1 2 9 C2 17 9 17 11 14",
    "D": "M2 1 L2 17 L5 17 C12 17 12 1 5 1 Z",
}


def _glyph(a, ch, x, y, s=1.0, w="main"):
    import re
    out, nums = [], []
    for t in re.findall(r"[A-Za-z]|-?[0-9.]+", _GLYPHS[ch]):
        if t.isalpha():
            out.append(t); continue
        nums.append(float(t))
        if len(nums) == 2:
            out.append("%.2f %.2f" % (x + nums[0] * s, y + nums[1] * s)); nums = []
    a.ink(path(" ".join(out)), w=w)


def worksheet(a):
    a.wash(rect(10, 7, 28, 36, 2), "blue")
    a.paper(rect(13, 11, 21, 8))
    a.ink(rect(10, 5, 28, 38, 2))
    a.ink(rect(14, 11, 20, 8, 1), w="fine")
    for y in (25, 30, 35):
        a.ink(line(14, y, 34 - (y == 35) * 8, y), w="hair")


def printer(a):
    a.wash(rect(6, 18, 36, 15, 3), "slate")
    a.ink(rect(6, 18, 36, 15, 3))
    a.ink(path("M14 18 L14 6 L34 6 L34 18"), w="fine")
    a.paper(rect(14, 28, 20, 15))
    a.ink(rect(14, 28, 20, 15, 1))
    a.ink(line(18, 33, 30, 33), w="hair"); a.ink(line(18, 38, 26, 38), w="hair")
    a.dot(37, 23, 1.5)


def answer_key(a):
    a.wash(rect(6, 8, 24, 32, 2), "green")
    a.ink(rect(6, 6, 24, 34, 2))
    a.ink(poly([(10, 14), (12, 16.5), (16, 12)]), w="fine")
    a.ink(poly([(10, 24), (12, 26.5), (16, 22)]), w="fine")
    a.ink(line(19, 14, 26, 14), w="hair"); a.ink(line(19, 24, 24, 24), w="hair")
    a.paper(circle(33, 32, 6))
    a.ink(circle(33, 32, 6))
    a.ink(path("M37 36 L44 43 M41 40 L44 37"), w="fine")


def rubric(a):
    a.wash(rect(6, 8, 36, 8), "purple")
    a.ink(rect(6, 8, 36, 32, 2))
    a.ink(line(6, 16, 42, 16), w="fine")
    a.ink(line(18, 8, 18, 40), w="hair"); a.ink(line(30, 8, 30, 40), w="hair")
    a.ink(line(6, 24, 42, 24), w="hair"); a.ink(line(6, 32, 42, 32), w="hair")
    a.dot(36, 28, 2.2, "purple")


def _crit(letter):
    def draw(a):
        a.wash(circle(24, 24, 16), "teal")
        a.ink(circle(24, 24, 17))
        _glyph(a, letter, 18, 15, 1.0, w="bold")
    return draw


def _xspan(ch):
    """Left and right x of a glyph's drawn points (its ink box inside the 12 x 18 cell)."""
    import re
    xs = [float(n) for n in re.findall(r"-?[0-9.]+", _GLYPHS[ch])[0::2]]
    return min(xs), max(xs)


def _grade(num):
    def draw(a):
        shape = path("M24 4 L40 11 L40 26 C40 35 33 41 24 44 C15 41 8 35 8 26 L8 11 Z")
        a.wash(shape, "indigo")
        a.ink(shape)
        if len(num) == 1:
            _glyph(a, num, 18, 14, 1.0, w="bold")
            return
        # several digits: set them side by side, 4 units apart, and centre the ink on the shield (x = 24)
        gap, spans = 4.0, [_xspan(ch) for ch in num]
        width = sum(r - l for l, r in spans) + gap * (len(num) - 1)
        x = 24 - width / 2
        for ch, (l, r) in zip(num, spans):
            _glyph(a, ch, x - l, 14, 1.0, w="bold")
            x += (r - l) + gap
    return draw


def teacher(a):
    a.wash(rect(4, 6, 26, 19, 1), "green")
    a.ink(rect(4, 6, 26, 19, 1))
    a.ink(line(9, 12, 22, 12), w="hair"); a.ink(line(9, 18, 18, 18), w="hair")
    a.ink(circle(36, 15, 5))
    a.ink(path("M27 44 L27 30 C27 25 45 25 45 30 L45 44"))
    a.ink(line(28, 30, 22, 20), w="fine")


def student(a):
    a.wash(path("M12 44 L12 33 C12 25 36 25 36 33 L36 44 Z"), "blue")
    a.ink(circle(24, 15, 7))
    a.ink(path("M12 44 L12 33 C12 25 36 25 36 33 L36 44"))
    a.ink(poly([(14, 9), (24, 4), (34, 9), (24, 13)], closed=True), w="fine")


def group(a):
    a.wash(path("M4 42 L4 34 C4 28 20 28 20 34 L20 42 Z"), "teal")
    a.ink(circle(12, 21, 5)); a.ink(path("M4 42 L4 34 C4 28 20 28 20 34 L20 42"), w="fine")
    a.ink(circle(34, 19, 6)); a.ink(path("M24 42 L24 33 C24 26 44 26 44 33 L44 42"))


def slides(a):
    a.wash(rect(6, 9, 36, 22, 2), "purple")
    a.ink(rect(5, 7, 38, 25, 2))
    a.ink(line(24, 32, 24, 37), w="fine")
    a.ink(line(24, 37, 16, 44), w="fine"); a.ink(line(24, 37, 32, 44), w="fine")
    a.ink(poly([(19, 13), (19, 25), (30, 19)], closed=True), w="fine")


def download(a):
    a.wash(rect(8, 30, 32, 12, 2), "blue")
    a.ink(path("M7 30 L7 41 L41 41 L41 30"))
    a.ink(line(24, 6, 24, 31), w="bold")
    a.ink(poly([(15, 22), (24, 31), (33, 22)]), w="bold")


def play(a):
    a.wash(circle(24, 24, 17), "pink")
    a.ink(circle(24, 24, 18))
    a.ink(poly([(19, 15), (19, 33), (34, 24)], closed=True), w="main")


def idea(a):
    a.wash(path("M17 30 C11 25 11 11 24 10 C37 11 37 25 31 30 Z"), "yellow")
    a.ink(path("M18 32 C10 26 10 10 24 9 C38 10 38 26 30 32 L30 36 L18 36 Z"))
    a.ink(line(19, 40, 29, 40), w="fine"); a.ink(line(21, 44, 27, 44), w="fine")
    a.hl(arc(24, 20, 7, 200, 260), w="fine")
    for x1, y1, x2, y2 in ((6, 8, 9, 11), (42, 8, 39, 11), (3, 21, 7, 21), (45, 21, 41, 21)):
        a.ink(line(x1, y1, x2, y2), w="fine")


def calendar_week(a):
    a.wash(rect(6, 10, 36, 9), "blue")
    a.ink(rect(6, 10, 36, 32, 3))
    a.ink(line(6, 19, 42, 19), w="fine")
    a.ink(line(15, 6, 15, 13)); a.ink(line(33, 6, 33, 13))
    a.wash(rect(9, 24, 30, 7, 1), "blue", dx=-0.6, dy=0.6)
    for x in (12, 18, 24, 30, 36):
        a.dot(x, 27.5, 1.4); a.dot(x, 36, 1)


def sticky_note(a):
    shape = path("M8 7 L40 7 L40 31 L31 41 L8 41 Z")
    a.wash(shape, "yellow")
    a.ink(shape)
    a.ink(path("M40 31 L32 32 L31 41"), w="fine")
    a.ink(line(13, 16, 33, 16), w="hair"); a.ink(line(13, 23, 30, 23), w="hair")
    a.wash(rect(18, 3, 12, 6), "pink", dx=0, dy=0)


def sparkle(a):
    big = path("M20 6 C21 16 24 19 34 20 C24 21 21 24 20 34 C19 24 16 21 6 20 C16 19 19 16 20 6 Z")
    a.wash(big, "yellow")
    a.ink(big)
    a.ink(path("M36 30 C36.5 35 38 36.5 43 37 C38 37.5 36.5 39 36 44 C35.5 39 34 37.5 29 37 C34 36.5 35.5 35 36 30 Z"), w="fine")
    a.dot(38, 9, 1.4)


def globe_language(a):
    a.wash(circle(20, 22, 15), "teal")
    a.ink(circle(20, 22, 15))
    a.ink(ellipse(20, 22, 6, 15), w="hair"); a.ink(line(5, 22, 35, 22), w="hair")
    a.ink(curve([(7, 14), (20, 16), (33, 14)]), w="hair")
    bub = path("M30 28 L44 28 L44 39 L40 39 L37 43 L36 39 L30 39 Z")
    a.paper(bub)
    a.ink(bub, w="fine")
    a.ink(line(33, 33.5, 41, 33.5), w="hair")


def translate(a):
    b1 = path("M5 6 L27 6 L27 22 L14 22 L8 28 L9 22 L5 22 Z")
    b2 = path("M21 20 L43 20 L43 36 L39 36 L40 42 L34 36 L21 36 Z")
    a.wash(b1, "teal")
    a.ink(b1)
    a.paper(b2)
    a.ink(b2)
    a.ink(poly([(11, 18), (16, 9), (21, 18)]), w="fine")
    a.ink(line(26, 26, 38, 26), w="fine"); a.ink(curve([(35, 26), (32, 31), (27, 33)]), w="fine")


def envelope(a):
    a.wash(rect(6, 12, 36, 26, 2), "pink")
    a.ink(rect(5, 10, 38, 28, 3))
    a.ink(poly([(6, 12), (24, 26), (42, 12)]), w="fine")


def trophy(a):
    cup = path("M14 7 L34 7 L34 17 C34 25 29 29 24 29 C19 29 14 25 14 17 Z")
    a.wash(cup, "yellow")
    a.ink(cup)
    a.ink(curve([(14, 11), (7, 11), (8, 19), (15, 21)]), w="fine")
    a.ink(curve([(34, 11), (41, 11), (40, 19), (33, 21)]), w="fine")
    a.ink(line(24, 29, 24, 35)); a.ink(rect(15, 35, 18, 7, 1))
    a.hl(line(18, 11, 18, 18), w="fine")


def flag(a):
    a.wash(path("M12 7 C20 3 26 12 38 8 L38 24 C26 28 20 19 12 23 Z"), "red")
    a.ink(path("M12 7 C20 3 26 12 38 8 L38 24 C26 28 20 19 12 23"))
    a.ink(line(12, 5, 12, 44), w="bold")


def clock(a):
    a.wash(circle(24, 24, 15), "blue")
    a.ink(circle(24, 24, 17))
    a.ink(line(24, 24, 24, 13)); a.ink(line(24, 24, 32, 28), w="fine")
    for k in range(4):
        t = math.radians(k * 90)
        a.ink(line(24 + 14 * math.cos(t), 24 + 14 * math.sin(t), 24 + 16 * math.cos(t), 24 + 16 * math.sin(t)), w="hair")
    a.dot(24, 24, 1.6)


def home(a):
    a.wash(rect(11, 22, 26, 20), "amber")
    a.ink(path("M6 24 L24 7 L42 24"), w="bold")
    a.ink(path("M11 20 L11 42 L37 42 L37 20"))
    a.ink(path("M20 42 L20 31 L28 31 L28 42"), w="fine")


def arrow_right(a):
    a.wash(circle(24, 24, 14), "blue")
    a.ink(curve([(6, 26), (16, 23), (28, 24), (40, 23)]), w="bold")
    a.ink(poly([(31, 14), (41, 23), (31, 32)]), w="bold")


def external(a):
    a.wash(rect(7, 15, 26, 26, 2), "blue")
    a.ink(path("M24 9 L9 9 C7 9 6 10 6 12 L6 39 C6 41 7 42 9 42 L36 42 C38 42 39 41 39 39 L39 24"))
    a.ink(line(22, 26, 42, 6)); a.ink(poly([(30, 6), (42, 6), (42, 18)]))


def lock(a):
    a.wash(rect(9, 21, 30, 22, 3), "amber")
    a.ink(rect(9, 21, 30, 22, 3))
    a.ink(path("M15 21 L15 14 C15 3 33 3 33 14 L33 21"))
    a.dot(24, 30, 2.4); a.ink(line(24, 31, 24, 36), w="fine")


def bookmark(a):
    a.wash(path("M12 5 L36 5 L36 43 L24 33 L12 43 Z"), "red")
    a.ink(path("M12 5 L36 5 L36 43 L24 33 L12 43 Z"))


def share(a):
    a.ink(line(14, 24, 33, 13), w="fine"); a.ink(line(14, 24, 33, 35), w="fine")
    for x, y in ((13, 24), (34, 12), (34, 36)):
        a.wash(circle(x, y, 5.5), "teal", dx=-0.8, dy=0.8)
        a.paper(circle(x, y, 5.5))
        a.ink(circle(x, y, 5.5))


def megaphone(a):
    body = path("M8 19 L18 19 L38 8 L38 40 L18 29 L8 29 Z")
    a.wash(body, "orange")
    a.ink(body)
    a.ink(path("M13 29 L15 41 L21 41 L19 31"), w="fine")
    a.ink(line(18, 19, 18, 29), w="fine")
    a.ink(arc(38, 24, 6, -50, 50), w="hair")


def gift(a):
    a.wash(rect(8, 22, 32, 20, 1), "pink")
    a.ink(rect(8, 22, 32, 20, 1)); a.ink(rect(5, 15, 38, 7, 1))
    a.ink(line(24, 15, 24, 42), w="fine")
    a.ink(curve([(24, 15), (17, 6), (12, 11), (24, 15)]), w="fine")
    a.ink(curve([(24, 15), (31, 6), (36, 11), (24, 15)]), w="fine")


def hand_heart(a):
    shape = path("M24 38 C16 32 9 27 9 19 C9 13 13 10 17 10 C20 10 22 12 24 15 C26 12 28 10 31 10 "
                 "C35 10 39 13 39 19 C39 27 32 32 24 38 Z")
    a.wash(shape, "pink")
    a.ink(shape)
    a.ink(curve([(4, 34), (14, 40), (24, 44), (34, 40), (44, 34)]), w="fine")
    a.hl(arc(16, 19, 4, 200, 260), w="fine")


def search_doc(a):
    a.wash(rect(7, 7, 24, 32, 2), "blue")
    a.ink(rect(6, 5, 26, 34, 2))
    a.ink(line(11, 13, 25, 13), w="hair"); a.ink(line(11, 19, 22, 19), w="hair")
    a.paper(circle(30, 30, 7.5))
    a.ink(circle(30, 30, 7.5)); a.ink(line(35.5, 35.5, 43, 43), w="bold")


def film(a):
    a.wash(rect(9, 8, 30, 32, 2), "purple")
    a.ink(rect(8, 6, 32, 36, 2))
    a.ink(line(14, 6, 14, 42), w="fine"); a.ink(line(34, 6, 34, 42), w="fine")
    a.ink(line(14, 24, 34, 24), w="fine")
    for y in (11, 18, 30, 37):
        a.dot(11, y, 1.2); a.dot(37, y, 1.2)


def chat(a):
    b1 = path("M6 8 L30 8 C32 8 33 9 33 11 L33 24 C33 26 32 27 30 27 L16 27 L9 33 L10 27 L6 27 C4 27 3 26 3 24 L3 11 C3 9 4 8 6 8 Z")
    b2 = path("M22 31 L38 31 L42 31 C44 31 45 32 45 34 L45 41 C45 43 44 44 42 44 L41 44 L41 47 L36 44 L22 44 C20 44 19 43 19 41 L19 34 C19 32 20 31 22 31 Z")
    a.wash(b1, "teal"); a.ink(b1)
    a.paper(b2); a.ink(b2, w="fine")
    a.dot(12, 17.5, 1.5); a.dot(18, 17.5, 1.5); a.dot(24, 17.5, 1.5)


def checklist(a):
    for y in (10, 22, 34):
        a.wash(rect(6, y, 9, 9, 1.5), "green", dx=-0.7, dy=0.7)
        a.ink(rect(6, y, 9, 9, 1.5), w="fine")
        a.ink(line(20, y + 4.5, 42 - (y == 34) * 8, y + 4.5), w="fine")
    a.ink(poly([(7, 13), (10, 17), (16, 7)]), w="main"); a.ink(poly([(7, 25), (10, 29), (16, 19)]), w="main")


def layers(a):
    a.wash(poly([(24, 6), (43, 16), (24, 26), (5, 16)], closed=True), "blue")
    a.ink(poly([(24, 6), (43, 16), (24, 26), (5, 16)], closed=True))
    a.ink(poly([(5, 24), (24, 34), (43, 24)]), w="fine")
    a.ink(poly([(5, 32), (24, 42), (43, 32)]), w="fine")


def pencil_ruler(a):
    a.wash(poly([(30, 6), (40, 16), (18, 38), (8, 40), (10, 30)], closed=True), "yellow")
    a.ink(poly([(30, 6), (40, 16), (18, 38), (8, 40), (10, 30)], closed=True))
    a.ink(line(14, 34, 34, 14), w="hair")
    a.ink(line(25, 11, 35, 21), w="fine")


def brain_bolt(a):
    a.wash(curve([(24, 9), (34, 8), (41, 17), (40, 30), (31, 39), (24, 38), (17, 39), (8, 30), (7, 17), (14, 8)], closed=True), "pink")
    a.ink(curve([(24, 10), (17, 7), (9, 13), (7, 22), (10, 31), (16, 38), (24, 37), (32, 38), (38, 31), (41, 22), (39, 13), (31, 7), (24, 10)]))
    a.ink(poly([(26, 13), (19, 25), (26, 25), (21, 35)]), w="main")


SITE = {"worksheet": worksheet, "printer": printer, "answer-key": answer_key, "rubric": rubric, "teacher": teacher,
        "student": student, "group": group, "slides": slides, "download": download, "play": play, "idea": idea,
        "calendar-week": calendar_week, "sticky-note": sticky_note, "sparkle": sparkle,
        "globe-language": globe_language, "translate": translate, "envelope": envelope, "trophy": trophy,
        "flag": flag, "clock": clock, "home": home, "arrow-right": arrow_right, "external": external, "lock": lock,
        "bookmark": bookmark, "share": share, "megaphone": megaphone, "gift": gift, "hand-heart": hand_heart,
        "search-doc": search_doc, "film": film, "chat": chat, "checklist": checklist, "layers": layers,
        "pencil": pencil_ruler, "thinking": brain_bolt}
for _l in "ABCD":
    SITE["crit-" + _l.lower()] = _crit(_l)


def _grade_nums():
    """Every grade in the registry (data/grades.yaml, live and soon), so a new grade gets its icon with no edit here."""
    import os
    import yaml
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    with open(os.path.join(root, "data", "grades.yaml"), encoding="utf-8") as fh:
        return [str(g["num"]) for g in yaml.safe_load(fh)["grades"]]


for _n in _grade_nums():
    SITE["grade-" + _n] = _grade(_n)
ICONS = SITE
