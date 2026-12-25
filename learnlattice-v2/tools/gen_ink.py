#!/usr/bin/env python3
"""LearnLattice "ink + wash" art generator: clean geometry in, one recognisable hand out.

    python3 tools/gen_ink.py            regenerate the icon sprites (static/icons/) and layouts/partials/art/*.html
    python3 tools/gen_ink.py --check    exit 1 if any generated file is stale (CI)
    python3 tools/gen_ink.py --only labs,geometry    regenerate just these spot illustrations ("icons" = the sprite)

Sources
  art/icons/*.py   each defines ICONS = {"beaker": draw_fn, ...} (or ORDER + ICONS); draw_fn(a) gets a 48x48 Canvas.
                   The sprite keeps ICON_ORDER below first (the 63 ids the site already uses), then any new ids A-Z.
                   Outputs (PERF-05: pages load only the icons they use, not the 300 KB full sprite):
                     static/icons/v/core.svg     the icons of the site menu (hugo.toml params.nav_dropdowns), on every page
                     static/icons/v/<id>.svg     every icon on its own (symbol id = <id>), for everything else
                     static/icons/ink.svg        the full sprite, for scripts that build icons in the browser
                     data/ink.json               {"core": [...]}: which ids partial icon-href.html takes from core.svg
                   Templates never write these URLs by hand: partial "icon-href.html" "<id>" gives a content-versioned
                   URL, cached for a year (static/_headers /icons/v/*).
  art/spots/*.py   each defines SIZE = (320, 240) (optional), SEED (optional), and draw(a). One file = one
                   illustration = layouts/partials/art/<file name>.html, rendered with partial "art.html".
  art/pages/*.py   one picture for one resource page: each file defines PAGES = {"<page slug>": draw_fn}. The parts every
                   scene shares (sun, plant, beaker, graph...) are in art/pages/_kit.py and are ready to use by name.
                   Outputs layouts/partials/page-art/<slug>.html, which layouts/partials/resource-hero.html shows in
                   place of the subject's picture. Draw one page: --only page:<slug>
                   Every page picture is also written still, as assets/page-art/<slug>.svg, for the cards that link to the page
                   (partial "page-pic.html"). cards.py defines CARDS: pictures that only ever stand on cards.

The DSL (all coordinates in the clean viewBox; jitter, double strokes, off-register washes are added here,
deterministically, from a seed derived from the art's name, so every agent's art comes out in the same hand):

  shapes   line(x1, y1, x2, y2)       poly([(x, y), ...], closed=False)     curve([(x, y), ...], closed=False)
           rect(x, y, w, h, r=0)      circle(cx, cy, r)    ellipse(cx, cy, rx, ry)    arc(cx, cy, r, a0, a1)
           path("M .. L .. H .. V .. C .. Q .. Z")  (absolute commands only)
           curve() is a smooth Catmull-Rom spline THROUGH the points (organic outlines, liquid, leaves).
           Angles in degrees, 0 = east (+x), 90 = south (+y, SVG's y axis points down).
  layers   a.wash(shape, tone, dx=None, dy=None, o=None)   flat watercolour fill, off-register, soft edge
           a.ink(shape, w="main")                          double-pass hand-inked line, currentColor
           a.accent(shape, tone, w="fine")                 single-pass coloured line (liquid level, sparks)
           a.hl(shape, w="hl")                             white highlight stroke (glass glint), single pass
           a.dot(x, y, r, tone="ink")                      solid dot: "ink", "hl", "paper" or a wash tone
           a.paper(shape)                                  opaque paper fill (hides the grid behind glass etc.)
           with a.group("art-bubble"):  ...                wrap layers in an idle-animation group (spots only)
  weights  "bold", "main", "fine", "hair", "hl" (see WEIGHTS) or a number in viewBox units.
  tones    blue purple green pink indigo amber orange teal brown yellow red slate (CSS: --wash-<tone>, art.css).

Paint order is fixed, whatever order you call the layers in: paper, washes, accents, highlights, ink, dots.
Inside a group the same order applies, and groups paint after the plain layers.
"""
import glob
import hashlib
import math
import os
import random
import re
import runpy
import sys

def _read(path, n=-1):
    with open(path, encoding="utf-8") as fh:
        return fh.read(n)


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_DIR = os.path.join(ROOT, "art")
SPRITE = os.path.join(ROOT, "static", "icons", "ink.svg")
ICON_DIR = os.path.join(ROOT, "static", "icons", "v")
CORE_SPRITE = os.path.join(ICON_DIR, "core.svg")
INK_DATA = os.path.join(ROOT, "data", "ink.json")
SPOT_DIR = os.path.join(ROOT, "layouts", "partials", "art")
PAGE_DIR = os.path.join(ROOT, "layouts", "partials", "page-art")
CARD_DIR = os.path.join(ROOT, "assets", "page-art")

TONES = ["blue", "purple", "green", "pink", "indigo", "amber", "orange", "teal", "brown", "yellow", "red", "slate"]

# The 63 ids the site used before the redraw: they stay first and in this order (layouts reference them).
ICON_ORDER = ("beaker flask testtube funnel magnet microscope atom dna leaf seedling globe planet bolt plug graph "
              "chart ruler dice abacus pie compass wave pen bulb books book cap gamepad bag magnifier clipboard note "
              "target puzzle question telescope mountain speech abc brick recycle scales mirror palette clip gear "
              "cycle link diamond star flame tick cross calendar heart drop cup eye folder map brain expand dots").split()

# The hand, in numbers (docs/art-direction.md, "How to draw for LearnLattice", repeats these).
STYLE = {
    "icon": dict(
        weights={"bold": 2.4, "main": 2.0, "fine": 1.4, "hair": 1.0, "hl": 1.5},
        second=0.55,        # second pass width = second x first pass width
        jitter=0.45,        # max sideways wobble of a line (viewBox units)
        wave=(26.0, 9.0),   # wobble wavelengths (long, short)
        step=7.0,           # spline knot spacing
        overshoot=0.9,      # open strokes run on past their ends by up to this
        offset2=0.45,       # second pass drifts up to this from the first
        wash_jitter=0.7, wash_wave=30.0, wash_dx=-1.3, wash_dy=1.3, wash_soft=False,
    ),
    "spot": dict(
        weights={"bold": 3.0, "main": 2.4, "fine": 1.6, "hair": 1.1, "hl": 2.2},
        second=0.5,
        jitter=0.75,
        wave=(110.0, 46.0),
        step=24.0,
        overshoot=2.2,
        offset2=0.9,
        wash_jitter=2.2, wash_wave=80.0, wash_dx=-3.5, wash_dy=2.8, wash_soft=False,
    ),
}


# ---------------------------------------------------------------- geometry: shapes are lists of strokes
# A stroke is (points, closed, corners): a dense polyline in clean coordinates, plus the indices of sharp corners.

def _dense(pts, closed, max_seg=1.5, corner_deg=25):
    """Subdivide a polyline so no segment is longer than max_seg; return (points, corner indices).
    A vertex is a corner (kept sharp) when the line turns there by more than corner_deg."""
    out, corners = [], []
    n = len(pts)
    segs = n if closed else n - 1

    def turn(i):
        a, b, c = pts[(i - 1) % n], pts[i], pts[(i + 1) % n]
        a1 = math.atan2(b[1] - a[1], b[0] - a[0]); a2 = math.atan2(c[1] - b[1], c[0] - b[0])
        d = abs((a2 - a1 + math.pi) % (2 * math.pi) - math.pi)
        return math.degrees(d)

    for i in range(segs):
        a, b = pts[i], pts[(i + 1) % n]
        if (not closed and i == 0) or ((closed or i > 0) and turn(i) > corner_deg):
            corners.append(len(out))
        d = math.dist(a, b)
        k = max(1, int(math.ceil(d / max_seg)))
        for j in range(k):
            t = j / k
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    if not closed:
        corners.append(len(out))
        out.append(pts[-1])
    return out, corners


class Shape:
    def __init__(self, strokes):
        self.strokes = strokes  # list of (pts, closed, corners)

    def __add__(self, other):
        return Shape(self.strokes + other.strokes)

    def outline(self):
        """The first stroke as a closed polygon (for washes)."""
        pts, closed, _ = self.strokes[0]
        return pts


def pts(shape, every=1):
    """The clean points of a shape's first stroke (to build outlines from arcs etc.)."""
    return shape.strokes[0][0][::every]


def poly(points, closed=False):
    pts, corners = _dense([tuple(map(float, p)) for p in points], closed)
    return Shape([(pts, closed, corners)])


def line(x1, y1, x2, y2):
    return poly([(x1, y1), (x2, y2)])


def rect(x, y, w, h, r=0):
    if r <= 0:
        return poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], closed=True)
    r = min(r, w / 2, h / 2)
    pts = []
    for cx, cy, a0 in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
        for k in range(7):
            a = math.radians(a0 + 15 * k)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    s, _ = _dense(pts, True)
    return Shape([(s, True, [])])


def ellipse(cx, cy, rx, ry, rot=0):
    n = max(24, int((rx + ry) * 1.2))
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n - math.pi / 2
        x, y = rx * math.cos(a), ry * math.sin(a)
        pts.append((cx + x * c - y * s, cy + x * s + y * c))
    p, _ = _dense(pts, True)
    return Shape([(p, True, [])])


def circle(cx, cy, r):
    return ellipse(cx, cy, r, r)


def arc(cx, cy, r, a0, a1, ry=None):
    ry = r if ry is None else ry
    n = max(4, int(abs(a1 - a0) / 6))
    pts = [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * k / n)))
           for k in range(n + 1)]
    p, _ = _dense(pts, False)
    return Shape([(p, False, [0, len(p) - 1])])


def _catmull(points, closed, per=8):
    pts = list(points)
    n = len(pts)
    if n < 3:
        return pts
    out = []
    segs = n if closed else n - 1
    for i in range(segs):
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[0]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[-1]
        for k in range(per):
            t = k / per
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 +
                                    (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    if not closed:
        out.append(pts[-1])
    return out


def curve(points, closed=False):
    dense = _catmull([tuple(map(float, p)) for p in points], closed)
    p, _ = _dense(dense, closed)
    return Shape([(p, closed, [] if closed else [0, len(p) - 1])])


_TOK = re.compile(r"[MLHVCQZmlhvcqz]|-?\d*\.?\d+(?:e-?\d+)?")


def path(d):
    """Absolute M L H V C Q Z only. Each M starts a new stroke; curve joins are smooth, L joins are corners."""
    toks = _TOK.findall(d)
    strokes, cur, corners, pos, start, cmd, i = [], [], [], (0.0, 0.0), (0.0, 0.0), None, 0

    def flush(closed=False):
        nonlocal cur, corners
        if len(cur) > 1:
            if closed and len(cur) > 2 and math.dist(cur[0], cur[-1]) < 1e-6:
                cur.pop()
            p, c = _dense(cur, closed)
            strokes.append((p, closed, c))
        cur, corners = [], []

    def num():
        nonlocal i
        v = float(toks[i]); i += 1
        return v

    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]):
            cmd = toks[i]; i += 1
            if cmd in "mlhvcq":
                raise ValueError("path(): use absolute commands (got %r)" % cmd)
            if cmd in "Zz":
                flush(closed=True); pos = start
                continue
        if cmd == "M":
            flush(); pos = (num(), num()); start = pos; cur = [pos]; corners = [0]; cmd = "L"
        elif cmd in "LHV":
            if cmd == "L":
                pos = (num(), num())
            elif cmd == "H":
                pos = (num(), pos[1])
            else:
                pos = (pos[0], num())
            corners.append(len(cur) - 1); cur.append(pos); corners.append(len(cur) - 1)
        elif cmd == "C":
            c1, c2, p3 = (num(), num()), (num(), num()), (num(), num())
            p0 = pos
            for k in range(1, 13):
                t = k / 12; u = 1 - t
                cur.append((u**3 * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t**3 * p3[0],
                            u**3 * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t**3 * p3[1]))
            pos = p3
        elif cmd == "Q":
            c1, p3 = (num(), num()), (num(), num())
            p0 = pos
            for k in range(1, 11):
                t = k / 10; u = 1 - t
                cur.append((u * u * p0[0] + 2 * u * t * c1[0] + t * t * p3[0], u * u * p0[1] + 2 * u * t * c1[1] + t * t * p3[1]))
            pos = p3
        else:
            raise ValueError("path(): unsupported command %r" % cmd)
    flush()
    return Shape(strokes)


# ---------------------------------------------------------------- the hand

def _fmt(v):
    s = "%.1f" % v
    if s.endswith(".0"):
        s = s[:-2]
    if s == "-0":
        s = "0"
    if s.startswith("0."):
        s = s[1:]
    elif s.startswith("-0."):
        s = "-" + s[2:]
    return s


def _nums(vals):
    """Join numbers the way minifiers do: no separator before '-', or before '.' after a number with a '.'."""
    out = ""
    for v in vals:
        t = _fmt(v)
        if out and not (t[0] == "-" or (t[0] == "." and "." in _last_num(out))):
            out += " "
        out += t
    return out


def _last_num(s):
    i = len(s)
    while i > 0 and (s[i - 1].isdigit() or s[i - 1] == "."):
        i -= 1
    return s[i:]


def _r(v):
    return round(v, 1)


def _pts_d(pts, closed, cont=False):
    """Catmull-Rom through knots -> relative cubic Beziers (compact). cont=True: no M (continues from pts[0])."""
    n = len(pts)
    if n == 1:
        return ""
    cur = (_r(pts[0][0]), _r(pts[0][1]))
    out = [] if cont else ["M" + _nums(cur)]
    if n == 2:
        nxt = (_r(pts[1][0]), _r(pts[1][1]))
        out.append("l" + _nums((nxt[0] - cur[0], nxt[1] - cur[1])))
        return "".join(out)
    segs = n if closed else n - 1
    cs = []
    for i in range(segs):
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[0]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[-1]
        c1 = (_r(p1[0] + (p2[0] - p0[0]) / 6), _r(p1[1] + (p2[1] - p0[1]) / 6))
        c2 = (_r(p2[0] - (p3[0] - p1[0]) / 6), _r(p2[1] - (p3[1] - p1[1]) / 6))
        e = (_r(p2[0]), _r(p2[1]))
        cs.append(_nums((c1[0] - cur[0], c1[1] - cur[1], c2[0] - cur[0], c2[1] - cur[1], e[0] - cur[0], e[1] - cur[1])))
        cur = e
    out.append("c" + " ".join(cs) if False else "c" + _join_groups(cs))
    if closed:
        out.append("z")
    return "".join(out)


def _join_groups(groups):
    out = ""
    for g in groups:
        if out and not (g[0] == "-" or (g[0] == "." and "." in _last_num(out))):
            out += " "
        out += g
    return out


def _arclen(pts, closed):
    s = [0.0]
    for i in range(1, len(pts)):
        s.append(s[-1] + math.dist(pts[i - 1], pts[i]))
    total = s[-1] + (math.dist(pts[-1], pts[0]) if closed else 0)
    return s, total


def _normals(pts, closed):
    n = len(pts)
    out = []
    for i in range(n):
        a = pts[i - 1] if (closed or i > 0) else pts[i]
        b = pts[(i + 1) % n] if (closed or i < n - 1) else pts[i]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        out.append((-dy / L, dx / L))
    return out


class _Noise:
    def __init__(self, rng, amp, waves):
        self.amp = amp
        self.terms = [(0.6, waves[0] * rng.uniform(0.8, 1.25), rng.uniform(0, 6.283)),
                      (0.4, waves[1] * rng.uniform(0.8, 1.25), rng.uniform(0, 6.283))]

    def __call__(self, s):
        return self.amp * sum(w * math.sin(6.283 * s / lam + ph) for w, lam, ph in self.terms)


def _knots(pts, closed, corners, step, s=None, turn=45.0):
    """Pick spline knots every ~step along the dense polyline, and wherever the line has turned by more than
    `turn` degrees since the last knot (so tight curves stay round), always keeping corners and ends."""
    if s is None:
        s, _ = _arclen(pts, closed)
    keep = set(corners)
    keep.add(0)
    if not closed:
        keep.add(len(pts) - 1)
    last, turned, prev = 0.0, 0.0, None
    n = len(pts)
    for i, si in enumerate(s):
        j = min(i + 1, n - 1)
        h = math.atan2(pts[j][1] - pts[i - 1 if i else 0][1], pts[j][0] - pts[i - 1 if i else 0][0])
        if prev is not None:
            turned += abs((h - prev + math.pi) % (2 * math.pi) - math.pi)
        prev = h
        if i in keep:
            last, turned = si, 0.0
        elif si - last >= step or math.degrees(turned) >= turn:
            keep.add(i); last, turned = si, 0.0
    idx = sorted(keep)
    if closed and len(idx) > 2 and s[-1] - s[idx[-1]] < step * 0.4 and idx[-1] not in corners:
        idx.pop()
    return idx


def _segments(knots_idx, corners):
    """Split a knot index list into runs that break at corners (so corners stay sharp)."""
    runs, cur = [], [knots_idx[0]]
    cset = set(corners)
    for k in knots_idx[1:]:
        cur.append(k)
        if k in cset:
            runs.append(cur); cur = [k]
    if len(cur) > 1:
        runs.append(cur)
    return runs


def _stroke_d(pts, closed, corners, noise, shift, step, trim=(0.0, 1.0), over=(0.0, 0.0), rot=0.0, loop=False):
    """One pass of the pen along a stroke: wobble, drift, trimmed or run-on ends."""
    pts = list(pts)
    corners = list(corners)
    n = len(pts)
    if closed:
        # start somewhere else on the loop (rot = fraction) and run past the start a little (over[1] = fraction)
        k0 = int(rot * n) % n if not corners else (corners[int(rot * len(corners)) % len(corners)] if corners else 0)
        pts = pts[k0:] + pts[:k0]
        corners = sorted(((c - k0) % n) for c in corners)
        extra = int(over[1] * n)
        if extra > 0:
            pts = pts + pts[:extra + 1]
            corners = corners + [c + n for c in corners if c <= extra]
        else:
            # closing back onto the start (a corner there keeps it sharp)
            pts = pts + [pts[0]]
            corners = corners + [n] if 0 in corners else corners
        closed_out = False
        corners = [0] + [c for c in corners if c > 0] + [len(pts) - 1]
    else:
        closed_out = False
        a, b = int(trim[0] * (n - 1)), int(math.ceil(trim[1] * (n - 1)))
        pts = pts[a:b + 1]
        corners = [c - a for c in corners if a <= c <= b]
        corners = sorted(set([0] + corners + [len(pts) - 1]))
        if over[0] > 0 and len(pts) > 2:
            # run on past both ends along the tangent
            def ext(p, q, d):
                dx, dy = p[0] - q[0], p[1] - q[1]
                L = math.hypot(dx, dy) or 1
                return (p[0] + dx / L * d, p[1] + dy / L * d)
            pts[0] = ext(pts[0], pts[min(3, len(pts) - 1)], over[0])
            pts[-1] = ext(pts[-1], pts[max(-4, -len(pts))], over[1] if over[1] > 0 else over[0] * 0.5)
    if len(pts) < 2:
        return ""
    s, _ = _arclen(pts, False)
    nor = _normals(pts, False)
    moved = [(p[0] + nn[0] * noise(si) + shift[0], p[1] + nn[1] * noise(si) + shift[1]) for p, nn, si in zip(pts, nor, s)]
    step = min(step, max(2.0, s[-1] / 3))
    idx = _knots(pts, False, corners, step, s)
    d = []
    for run in _segments(idx, corners):
        d.append(_pts_d([moved[k] for k in run], False, cont=bool(d)))
    return "".join(d) if not closed_out else "".join(d) + "Z"


def _var(k, v):
    """A move's setting as a CSS value: x, y in units, r in degrees, dl and du in seconds, c a wash tone."""
    if k == "c":
        return "var(--wash-%s)" % v
    return (_fmt(v) if isinstance(v, (int, float)) else v) + {"x": "px", "x2": "px", "y": "px", "r": "deg", "dl": "s", "du": "s"}.get(k, "")


class Canvas:
    def __init__(self, name, kind, w, h, seed=None):
        self.name, self.kind, self.w, self.h = name, kind, w, h
        self.st = STYLE[kind]
        self.seed = seed if seed is not None else 0
        self.rng = random.Random(int(hashlib.sha256(("%s|%s" % (name, self.seed)).encode()).hexdigest()[:8], 16))
        self.layers = []         # (group, order, key, d)
        self._group = None

    # ---- helpers
    def _rng(self, kind, shape):
        """Each layer gets its own seed from the art's seed and its own geometry, so editing one shape
        never re-rolls the wobble of the others."""
        p = shape.strokes[0][0]
        key = "%s|%s|%s|%.1f,%.1f|%.1f,%.1f|%d" % (self.seed, self.name, kind, p[0][0], p[0][1], p[-1][0], p[-1][1], len(p))
        return random.Random(int(hashlib.sha256(key.encode()).hexdigest()[:12], 16))

    def _w(self, w):
        return self.st["weights"][w] if isinstance(w, str) else float(w)

    def _add(self, order, key, d):
        if d:
            self.layers.append((self._group, order, key, d))

    class _G:
        def __init__(self, c, cls, origin, style="", uid=0):
            self.c, self.key = c, (cls, origin, style, uid)

        def __enter__(self):
            self.prev = self.c._group
            self.c._group = self.key

        def __exit__(self, *a):
            self.c._group = self.prev

    def group(self, cls, origin=None):
        """Idle animation group: art-float, art-sway, art-bubble, art-orbit, art-blink, art-pulse.
        origin=(x, y) sets the transform origin (viewBox units) for sway/orbit."""
        return Canvas._G(self, cls, origin)

    def move(self, kind, at=None, **v):
        """Page pictures only: a part that shows the idea once the picture has drawn itself. The motion is in
        layouts/partials/page-art-motion.html. Whatever you draw is the part's final place, so a still picture is right.
          "from"   comes in from x=, y= (units), r= (deg), s=, sx=, sy= (scale), o= (opacity)
          "to"     goes from x= to x2= and stays there
          "swing"  swings from its place to r= and back, n half-swings       "spin"   turns r= degrees into its place
          "beat"   pulses to scale s=, n times                               "pluck"  vibrates up and down, n times
          "trace"  its lines are drawn slowly                                "turn"   its washes start as colour c=
        at=(x, y) is the point it turns or grows from; dl= wait and du= length in seconds; e= CSS easing."""
        st = "".join(";--%s:%s" % (k, _var(k, v[k])) for k in sorted(v))
        self._moves = getattr(self, "_moves", 0) + 1
        return Canvas._G(self, "mv mv-" + kind, at, st, self._moves)

    # ---- layers
    def ink(self, shape, w="main", passes=None, jitter=None):
        """Double pass for "bold"/"main" (and numbers >= main); one pass for "fine"/"hair" details."""
        st, rng = self.st, self._rng("ink", shape)
        W = self._w(w)
        if passes is None:
            passes = 2 if W >= st["weights"]["main"] - 1e-9 else 1
        amp = st["jitter"] if jitter is None else jitter
        for pts, closed, corners in shape.strokes:
            for p in range(passes):
                noise = _Noise(rng, amp * (1.0 if p == 0 else 0.8), st["wave"])
                o2 = st["offset2"]
                shift = (0, 0) if p == 0 else (rng.uniform(-o2, o2), rng.uniform(-o2, o2))
                if closed:
                    rot = rng.random()
                    over = (0, rng.uniform(0.03, 0.08)) if p == 0 else (0, -1)
                    if p == 1:
                        # second pass: a shorter retrace, 70-90% of the loop
                        n = len(pts)
                        k0 = int(rot * n)
                        loop = pts[k0:] + pts[:k0]
                        cut = int(n * rng.uniform(0.6, 0.85))
                        cs = [((c - k0) % n) for c in corners if ((c - k0) % n) <= cut]
                        d = _stroke_d(loop[:cut + 1], False, cs, noise, shift, st["step"], loop=True)
                    else:
                        d = _stroke_d(pts, True, corners, noise, shift, st["step"], over=over, rot=rot)
                else:
                    ov = st["overshoot"]
                    if p == 0:
                        d = _stroke_d(pts, False, corners, noise, shift, st["step"], over=(rng.uniform(0.2, 1) * ov, rng.uniform(0, 0.7) * ov))
                    else:
                        d = _stroke_d(pts, False, corners, noise, shift, st["step"], trim=(rng.uniform(0, 0.08), rng.uniform(0.86, 1)))
                width = W if p == 0 else W * st["second"]
                self._add(40, ("ink", width), d)

    def accent(self, shape, tone, w="fine"):
        self._tone(tone)
        st = self.st
        for pts, closed, corners in shape.strokes:
            noise = _Noise(self._rng("accent", shape), st["jitter"] * 0.8, st["wave"])
            d = _stroke_d(pts, closed, corners, noise, (0, 0), st["step"], over=(0, 0) if not closed else (0, 0.02))
            self._add(20, ("accent", tone, self._w(w)), d)

    def hl(self, shape, w="hl"):
        st = self.st
        for pts, closed, corners in shape.strokes:
            noise = _Noise(self._rng("hl", shape), st["jitter"] * 0.5, st["wave"])
            d = _stroke_d(pts, closed, corners, noise, (0, 0), st["step"])
            self._add(30, ("hl", self._w(w)), d)

    def wash(self, shape, tone, dx=None, dy=None, o=None, under=False, j=1.0):
        """under=True paints below paper fills (an offset coloured shadow behind a card).
        j scales the edge wobble (use ~0.5 for thin bands and narrow parts)."""
        self._tone(tone)
        st, rng = self.st, self._rng("wash" + tone, shape)
        dx = st["wash_dx"] if dx is None else dx
        dy = st["wash_dy"] if dy is None else dy
        for pts, closed, corners in shape.strokes:
            layers = [(1.0, 1.0)] + ([(1.025, 0.35)] if st["wash_soft"] else [])
            for scale, op in layers:
                noise = _Noise(rng, j * st["wash_jitter"] * (1.0 if scale == 1 else 1.3), (st["wash_wave"], st["wash_wave"] / 2.7))
                s, _ = _arclen(pts, True)
                nor = _normals(pts, True)
                cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
                moved = [(cx + (p[0] - cx) * scale + nn[0] * noise(si) + dx, cy + (p[1] - cy) * scale + nn[1] * noise(si) + dy)
                         for p, nn, si in zip(pts, nor, s)]
                idx = _knots(pts, True, [], st["step"], s)
                d = _pts_d([moved[k] for k in idx], True)
                key = ("wash", tone, op if o is None else o * op)
                self._add(3 if under else (10 if scale == 1 else 9), key, d)

    stack = 0                    # set to 1 and each paper() starts a new layer, so solid shapes hide the lines behind them

    def paper(self, shape):
        if self.stack:
            self.stack += 1
            self._group = ("art-top", None, "", self.stack)
        for pts, closed, corners in shape.strokes:
            idx = _knots(pts, True, corners, self.st["step"])
            self._add(5, ("paper",), _pts_d([pts[k] for k in idx], True))

    true_dots = False

    def dot(self, x, y, r, tone="ink"):
        """tone "w:blue" paints a round spot of wash instead of ink: much lighter than wash(circle()) when a picture has many."""
        if tone not in ("ink", "hl", "paper"):
            self._tone(tone.replace("w:", ""))
        jr = r * random.Random("%s|%s|%.1f|%.1f" % (self.name, self.seed, x, y)).uniform(0.9, 1.1)
        # the arc starts at the top of the circle. The spots were drawn with it starting at the left, which sets their dots a
        # radius down and left; page pictures need plotted points in the right place (true_dots), the spots stay as they are.
        d = "M%sa%s 0 1 0 .1 0z" % (_nums((x, y - r) if self.true_dots else (x - jr, y)), _nums((jr, r)))
        self._add(50, ("dot", tone), d)

    def _tone(self, tone):
        if tone not in TONES:
            raise ValueError("%s: unknown tone %r (use one of %s)" % (self.name, tone, ", ".join(TONES)))

    # ---- output
    def _paint(self, layers):
        """Group layers by style key in paint order -> SVG elements."""
        icon = self.kind == "icon"
        buckets = {}
        order = []
        for g, o, key, d in layers:
            k = (o, key)
            if k not in buckets:
                buckets[k] = []; order.append(k)
            buckets[k].append(d)
        out = []
        for o, key in sorted(order, key=lambda k: (k[0], order.index(k))):
            d = "".join(buckets[(o, key)])
            kind = key[0]
            if kind == "ink":
                out.append('<path d="%s" stroke-width="%s"/>' % (d, _fmt(key[1]) if key[1] >= 1 else ("%.2f" % key[1]).rstrip("0")))
            elif kind == "wash":
                tone, op = key[1], key[2]
                if icon:
                    out.append('<path d="%s" style="fill:var(--icon-wash,var(--icon-accent,currentColor));fill-opacity:var(--icon-wash-o,.26);stroke:none"/>' % d)
                else:
                    extra = "" if abs(op - 1) < 1e-6 else ' opacity="%s"' % _fmt(op) if op >= 1 else ' opacity="%s"' % ("%.2f" % op).rstrip("0")
                    # no pen edge: a wash is pigment, not an outline (the svg's stroke="currentColor" would draw a 1-unit line round it)
                    out.append('<path class="w" d="%s" style="fill:var(--wash-%s,currentColor);stroke:none"%s/>' % (d, tone, extra))
            elif kind == "accent":
                tone, w = key[1], key[2]
                col = "var(--icon-accent,currentColor)" if icon else "var(--wash-%s-ink,var(--wash-%s,currentColor))" % (tone, tone)
                out.append('<path d="%s" style="stroke:%s" stroke-width="%s"/>' % (d, col, _fmt(w)))
            elif kind == "hl":
                out.append('<path d="%s" style="stroke:var(--art-hl,none)" stroke-width="%s"/>' % (d, _fmt(key[1])))
            elif kind == "paper":
                out.append('<path d="%s" style="fill:var(--art-paper,none);stroke:none"/>' % d)
            elif kind == "dot" and key[1].startswith("w:"):
                out.append('<path class="w" d="%s" style="fill:var(--wash-%s,currentColor);stroke:none"/>' % (d, key[1][2:]))
            elif kind == "dot":
                tone = key[1]
                fill = {"ink": "currentColor", "hl": "var(--art-hl,none)",
                        "paper": "var(--art-paper,none)"}.get(tone, "var(--wash-%s-ink,var(--wash-%s,currentColor))" % (tone, tone))
                if icon and tone not in ("ink", "hl", "paper"):
                    fill = "var(--icon-accent,currentColor)"
                out.append('<path d="%s" style="fill:%s;stroke:none"/>' % (d, fill))
        return out

    def body(self):
        plain = [l for l in self.layers if l[0] is None]
        out = self._paint(plain)
        groups = []
        for l in self.layers:
            if l[0] is not None and l[0] not in groups:
                groups.append(l[0])
        for g in groups:
            cls, origin, extra, _ = g
            style = ("transform-origin:%spx %spx" % (_fmt(origin[0]), _fmt(origin[1])) if origin else "") + extra
            if style:
                style = ' style="%s"' % style.lstrip(";")
            out.append('<g class="%s"%s>%s</g>' % (cls, style, "".join(self._paint([l for l in self.layers if l[0] == g]))))
        return "".join(out)


# ---------------------------------------------------------------- builders

DSL = dict(pts=pts, line=line, poly=poly, curve=curve, rect=rect, circle=circle, ellipse=ellipse, arc=arc, path=path,
           math=math, TONES=TONES)


def load_icons():
    """{id: draw_fn} from art/icons/*.py, plus the order they go in the sprite."""
    icons = {}
    for f in sorted(glob.glob(os.path.join(ART_DIR, "icons", "*.py"))):
        ns = runpy.run_path(f, init_globals=DSL)
        for k, fn in ns.get("ICONS", {}).items():
            if k in icons:
                raise SystemExit("icon id %r defined twice (%s)" % (k, f))
            icons[k] = fn
    order = [i for i in ICON_ORDER if i in icons] + sorted(i for i in icons if i not in ICON_ORDER)
    return icons, order


def build_icon(name, fn):
    a = Canvas(name, "icon", 48, 48)
    fn(a)
    return ('<symbol id="%s" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" '
            'stroke-linejoin="round">%s</symbol>' % (name, a.body()))


def sprite_doc(syms):
    return ('<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n'
            '<!-- Generated by tools/gen_ink.py from art/icons/*.py. Do not edit by hand. -->\n'
            + "\n".join(syms) + "\n</svg>\n")


def nav_icons():
    """Icon ids used by the site menu (hugo.toml params.nav_dropdowns): rendered on every page, so they share core.svg."""
    import tomllib
    with open(os.path.join(ROOT, "hugo.toml"), "rb") as fh:
        cfg = tomllib.load(fh)
    out = []
    for dd in cfg.get("params", {}).get("nav_dropdowns", []):
        for it in dd.get("items", []):
            if it.get("icon") and it["icon"] not in out:
                out.append(it["icon"])
    return out


def build_sprites():
    """{path: text} for the full sprite, the core sprite, one file per icon and data/ink.json."""
    import json
    icons, order = load_icons()
    missing = [i for i in ICON_ORDER if i not in icons]
    if missing:
        raise SystemExit("art/icons: these sprite ids have no source: %s" % " ".join(missing))
    syms = {i: build_icon(i, icons[i]) for i in order}
    core = [i for i in order if i in set(nav_icons())]
    out = {SPRITE: sprite_doc([syms[i] for i in order]), CORE_SPRITE: sprite_doc([syms[i] for i in core])}
    for i in order:
        if i == "core":
            raise SystemExit("art/icons: the id 'core' is reserved (static/icons/v/core.svg)")
        out[os.path.join(ICON_DIR, i + ".svg")] = ('<svg xmlns="http://www.w3.org/2000/svg" style="display:none">'
                                                   + syms[i] + "</svg>\n")
    out[INK_DATA] = json.dumps({"_": "Generated by tools/gen_ink.py: icon ids served from static/icons/v/core.svg",
                                "core": core}, indent=1) + "\n"
    return out


def build_sprite():
    return build_sprites()[SPRITE]


SPOT_HEAD = ('{{- /* Generated by tools/gen_ink.py from art/spots/%(name)s.py. Do not edit: edit the source and re-run.\n'
             '       Render with partial "art.html" (dict "name" "%(name)s" "class" "..." "title" "..." "page" .). */ -}}\n')


def spot_sources():
    return sorted(glob.glob(os.path.join(ART_DIR, "spots", "*.py")))


def build_spot(src):
    name = os.path.splitext(os.path.basename(src))[0]
    ns = runpy.run_path(src, init_globals=DSL)
    w, h = ns.get("SIZE", (320, 240))
    a = Canvas(name, "spot", w, h, ns.get("SEED"))
    ns["draw"](a)
    anim = " art-anim" if any(l[0] for l in a.layers) else ""
    svg = ('<svg class="art art-%s%s{{ with .class }} {{ . }}{{ end }}" viewBox="0 0 %s %s" fill="none" stroke="currentColor" '
           'stroke-linecap="round" stroke-linejoin="round" focusable="false"'
           '{{ with .title }} role="img" aria-label="{{ . }}"><title>{{ . }}</title>{{ else }} aria-hidden="true">{{ end }}'
           '%s</svg>\n') % (name, anim, w, h, a.body())
    return name, SPOT_HEAD % {"name": name} + svg


def load_pages():
    """({page slug: draw_fn}, {card name: draw_fn}) from art/pages/*.py; every file sees the shared parts of _kit.py.
    PAGES open a page (and stand on its cards); CARDS only stand on cards; SAME = {card name: the picture it shares}."""
    kit = runpy.run_path(os.path.join(ART_DIR, "pages", "_kit.py"), init_globals=DSL)
    ns = dict(DSL, **{k: v for k, v in kit.items() if not k.startswith("__")})
    pages, cards, same = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(ART_DIR, "pages", "*.py"))):
        if os.path.basename(f) == "_kit.py":
            continue
        got = runpy.run_path(f, init_globals=ns)
        for part, out in (("PAGES", pages), ("CARDS", cards)):
            for slug, fn in got.get(part, {}).items():
                if slug in pages or slug in cards:
                    raise ValueError("art/pages: two pictures for %s" % slug)
                out[slug] = fn
        same.update(got.get("SAME", {}))
    cards.update({k: pages.get(v) or cards[v] for k, v in same.items()})
    return pages, cards


def build_card(slug, fn):
    """The picture standing still, as a file a card shows with <use> (cached for a year, drawn once however many cards)."""
    a = Canvas("page-" + slug, "spot", 320, 240, None)
    a.true_dots = True
    fn(a)
    body = re.sub(r'<g class="[^"]*"[^>]*>', "<g>", a.body())
    return ('<svg xmlns="http://www.w3.org/2000/svg"><!-- Generated by tools/gen_ink.py from art/pages/. Do not edit. -->'
            '<symbol id="c" viewBox="0 0 320 240" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'
            '%s</symbol></svg>\n') % body


def build_picture_sprites():
    """{path: svg} for a file's SPRITE = (name, {id: draw_fn}): small colour pictures, 100 x 100, that a game shows by id."""
    kit, out = runpy.run_path(os.path.join(ART_DIR, "pages", "_kit.py"), init_globals=DSL), {}
    for f in sorted(glob.glob(os.path.join(ART_DIR, "pages", "[!_]*.py"))):
        got = runpy.run_path(f, init_globals=dict(DSL, **{k: v for k, v in kit.items() if not k.startswith("__")})).get("SPRITE")
        if not got:
            continue
        syms = []
        for i, fn in got[1].items():
            a = Canvas("%s-%s" % (got[0], i), "spot", 100, 100, None)
            a.true_dots, a.stack = True, 1
            fn(a)
            syms.append('<symbol id="%s" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">%s</symbol>' % (i, a.body()))
        out[os.path.join(ICON_DIR, got[0] + ".svg")] = '<svg xmlns="http://www.w3.org/2000/svg"><!-- Generated by tools/gen_ink.py from art/pages/. Do not edit. -->%s</svg>\n' % "".join(syms)
    return out


def build_page(slug, fn):
    a = Canvas("page-" + slug, "spot", 320, 240, None)
    a.true_dots = True
    fn(a)
    anim = " art-anim" if any(l[0] for l in a.layers) else ""
    return ('{{- /* Generated by tools/gen_ink.py from art/pages/. Do not edit. */ -}}\n'
            '<svg class="art art-page%s{{ with .class }} {{ . }}{{ end }}" viewBox="0 0 320 240" fill="none" stroke="currentColor" '
            'stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">%s</svg>\n') % (anim, a.body())


def main(argv):
    check = "--check" in argv
    only = None
    if "--only" in argv:
        only = set(argv[argv.index("--only") + 1].split(","))
    outputs = {} if (only and "icons" not in only) else build_sprites()
    for src in spot_sources():
        name = os.path.splitext(os.path.basename(src))[0]
        if only and name not in only:
            continue
        _, html = build_spot(src)
        outputs[os.path.join(SPOT_DIR, name + ".html")] = html
    pages, cards = load_pages()
    if not only or "pages" in only or "icons" in only:
        outputs.update(build_picture_sprites())
    for slug, fn in list(pages.items()) + list(cards.items()):
        if not only or "page:" + slug in only or "pages" in only:
            if slug in pages:
                outputs[os.path.join(PAGE_DIR, slug + ".html")] = build_page(slug, fn)
            outputs[os.path.join(CARD_DIR, slug + ".svg")] = build_card(slug, fn)
    stale = []
    for path_, text in outputs.items():
        old = _read(path_) if os.path.exists(path_) else None
        if old != text:
            stale.append(os.path.relpath(path_, ROOT))
            if not check:
                os.makedirs(os.path.dirname(path_), exist_ok=True)
                with open(path_, "w", encoding="utf-8") as f:
                    f.write(text)
    if check:
        # a generated spot whose source was deleted is stale too
        srcs = {os.path.splitext(os.path.basename(s))[0] for s in spot_sources()}
        for f in glob.glob(os.path.join(SPOT_DIR, "*.html")):
            if os.path.splitext(os.path.basename(f))[0] not in srcs:
                stale.append(os.path.relpath(f, ROOT) + " (no source in art/spots)")
        for f in glob.glob(os.path.join(PAGE_DIR, "*.html")):
            if os.path.splitext(os.path.basename(f))[0] not in pages:
                stale.append(os.path.relpath(f, ROOT) + " (no picture with this slug in art/pages)")
        for f in glob.glob(os.path.join(CARD_DIR, "*.svg")):
            if os.path.splitext(os.path.basename(f))[0] not in pages and os.path.splitext(os.path.basename(f))[0] not in cards:
                stale.append(os.path.relpath(f, ROOT) + " (no picture with this slug in art/pages)")
        if not (only and "icons" not in only):
            for f in glob.glob(os.path.join(ICON_DIR, "*.svg")):
                if f not in outputs:
                    stale.append(os.path.relpath(f, ROOT) + " (no icon with this id)")
        if stale:
            print("gen_ink: stale generated art (run python3 tools/gen_ink.py):\n  " + "\n  ".join(stale))
            return 1
        print("gen_ink: sprites, %d spot illustrations, %d page pictures and %d card pictures are current" % (len(srcs), len(pages), len(pages) + len(cards)))
        return 0
    if not (only and "icons" not in only):
        for f in glob.glob(os.path.join(ICON_DIR, "*.svg")):
            if f not in outputs:
                os.remove(f)
                stale.append(os.path.relpath(f, ROOT) + " (removed)")
    print("gen_ink: wrote %d file(s)%s" % (len(stale), (": " + ", ".join(stale)) if stale else " (all current)"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
