#!/usr/bin/env python3
"""Resource card art in the "ink + wash" hand (docs/art-direction.md), made from each resource's front matter.

    python3 tools/gen_card_art.py            write every card picture
    python3 tools/gen_card_art.py --check    exit 1 if a picture is stale, missing or breaks the art rules (CI)

The listing cards (layouts/partials/resource-card.html: /assessment/, tags, resource types, year levels, global
contexts, key concepts, topic pages) show a small scene instead of a pattern: the resource's subject sets the
2-3 washes and 1-3 sprite icons (art/icons/*.py, re-inked at card size by tools/gen_covers.py's hand) stand on a
bench line. No text is ever drawn: the title and any formula stay real HTML in the card body.

Front matter (content/resources/<slug>.md), all optional:

    card_art:
      subject: chemistry              # a key of TONES in tools/gen_covers.py (maths, algebra, geometry, ...)
      icons: [flask, testtube, atom]  # 1-3 icon ids, the first is the hero

Without `card_art:` the subject comes from `subjects:` (maths pages pick a branch from their tags and title) and the
icons from TOPIC below (first matches in the title, tags and math_topic), topped up with the subject's own icons.

Outputs:
  assets/card-art/<key>.svg  one <symbol id="c"> per distinct scene (resources share scenes), palette via
                           static/css/art.css, so it follows dark mode; drawn with <use> by resource-card.html
  data/card_art.yaml       pages: slug -> key; subjects: subject key -> key (the fallback for pages with no entry)
"""
import glob
import hashlib
import os
import re
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import gen_ink  # noqa: E402
import gen_covers as gc  # noqa: E402
from gen_ink import curve, line  # noqa: E402

RES = os.path.join(ROOT, "content", "resources")
OUT_DIR = os.path.join(ROOT, "assets", "card-art")
OUT_DATA = os.path.join(ROOT, "data", "card_art.yaml")
W, H = 400, 150
BUDGET = 12 * 1024

# subjects: value -> (TONES key, default icons)
SUBJECT = {
    "mathematics": ("maths", ["abacus", "graph", "pencil"]),
    "algebra": ("algebra", ["variable-x", "balance", "brackets"]),
    "geometry": ("geometry", ["protractor", "compass-draw", "triangle-right"]),
    "statistics": ("statistics", ["histogram", "dice", "pie"]),
    "biology": ("biology", ["microscope", "leaf", "dna"]),
    "chemistry": ("chemistry", ["flask", "testtube", "atom"]),
    "physics": ("physics", ["magnet", "bolt", "pendulum"]),
    "earth-science": ("earth", ["volcano", "rock-layers", "globe"]),
    "space-science": ("space", ["planet", "telescope", "moon"]),
    "ecology": ("ecology", ["tree", "bee", "flower"]),
    "science": ("science", ["beaker", "microscope", "magnifier"]),
    "general": ("teaching", ["book", "pencil", "bulb"]),
}

# maths branch from tags and title (first match)
BRANCH = [
    (r"statistic|probab|data|survey|chance|dice|sampling|scatter|mean|median", "statistics"),
    (r"geometr|angle|triangle|circle|area|perimeter|volume|shape|tessellat|pythag|trigonom|scale|similar|polygon",
     "geometry"),
    (r"algebra|equation|variable|pattern|sequence|linear|expression|bracket|factoris|function|generalis|index law",
     "algebra"),
]

# topic -> icons, in order of preference (first matches win; at most 3 icons)
TOPIC_SCI = [
    (r"densit|float|sink", ["drop", "scales"]),
    (r"separat|filtrat|mixture|distil|chromatog", ["funnel", "filter"]),
    (r"acid|alkali|base\b|indicator|cabbage|neutralis", ["testtube", "pipette"]),
    (r"reaction|combustion|fizz|rust|candle", ["flame", "flask"]),
    (r"particle|matter|kinetic|diffusion|states of", ["particles", "molecule"]),
    (r"atom|periodic|element", ["atom", "molecule"]),
    (r"electrolys|electric|circuit|battery", ["circuit", "battery", "bulb"]),
    (r"magnet", ["magnet", "magnet-field"]),
    (r"light|shadow|optic|refract|reflect|lens|mirror", ["ray", "prism", "lens"]),
    (r"sound|wave|music|harmony", ["sound", "wave"]),
    (r"orbit|satellite|gravity", ["orbit", "planet"]),
    (r"moon|lunar", ["moon-phases", "moon"]),
    (r"star|solar system|planet|exoplanet|habitable|life on other", ["planet", "star", "telescope"]),
    (r"pendulum|swing", ["pendulum", "stopwatch"]),
    (r"force|newton|motion|friction|bridge|machine|lift", ["force", "spring", "weight"]),
    (r"speed|distance|reaction time|race|sprint", ["stopwatch", "footprint"]),
    (r"energy|heat|thermal|temperature|insulat", ["thermometer", "flame"]),
    (r"pressure|depth", ["drop", "weight"]),
    (r"tecton|plate|crust|earthquake|seafloor|continental", ["earthquake", "globe"]),
    (r"volcano", ["volcano"]),
    (r"rock|fossil|geolog", ["rock-layers", "crystal"]),
    (r"climate|weather|heat island", ["thermometer", "cloud", "sun"]),
    (r"water quality|clean water|water", ["drop", "rain"]),
    (r"cell|microscop|organelle|mitosis|meiosis", ["plant-cell", "microscope", "cell"]),
    (r"breath|lung|respirat", ["lungs", "heart-organ"]),
    (r"heart|pulse|exercise|body|circulat", ["heart-organ", "stopwatch"]),
    (r"disease|pandemic|bacteri|germ", ["bacterium", "petri"]),
    (r"genetic|inherit|dna|evolution|natural selection|adaptation", ["dna", "footprint"]),
    (r"photosynth|plant|seed|grow", ["seedling", "sun", "leaf"]),
    (r"food web|food chain|ecosystem|biodiversity|habitat|population|schoolyard|invisible thread", ["bee", "tree",
                                                                                                   "bird"]),
    (r"decompos|compost", ["mushroom", "leaf"]),
    (r"sustainab|plastic|recycl|carbon|streaming", ["recycle", "globe"]),
    (r"nutrition|food test", ["cup", "testtube"]),
    (r"sleep", ["moon", "clock"]),
]

# maths topics (tried first on maths pages, after the science list elsewhere)
TOPIC_MATHS = [
    (r"scatter|correlation|armspan", ["scatter", "ruler"]),
    (r"fish|sampling|capture", ["fish", "magnifier"]),
    (r"probab|chance|dice|spinner|monty|game fair", ["dice-pair", "spinner"]),
    (r"misleading|claim|advert", ["chart", "magnifier"]),
    (r"survey|questionnaire|canteen|taste", ["clipboard", "pie"]),
    (r"sleep|screen time|habit", ["clock", "histogram"]),
    (r"mean|median|average|spread", ["histogram", "sigma"]),
    (r"climate|temperature", ["thermometer", "graph"]),
    (r"statistic|data|graph", ["histogram", "chart", "clipboard"]),
    (r"compound interest|savings|money|budget|financ|tax|price|ticket|phone plan|discount|currency", ["percent",
                                                                                                       "calculator"]),
    (r"percent", ["percent"]),
    (r"exponential|doubling|power|fold paper|rice|index law|standard form", ["layers", "graph"]),
    (r"fraction|decimal|fair share|chocolate", ["fraction", "pie"]),
    (r"ratio|proportion|recipe|scale|map|mapping", ["ratio", "map"]),
    (r"golden ratio|fibonacci|sunflower", ["flower", "ratio"]),
    (r"irrational|square root|broke mathematics", ["square-root", "infinity"]),
    (r"number line|negative|integer", ["number-line", "plus-minus"]),
    (r"place value|number sense|estimat|crowd", ["abacus", "number-line"]),
    (r"prime|factor|multiple|consecutive|number theory|locker|starting number", ["sigma", "puzzle"]),
    (r"angle|protractor|polygon|interior", ["angle", "protractor"]),
    (r"pythag|trigonom|right.angle|leaning tower|height", ["triangle-right", "ruler"]),
    (r"circle|\bpi\b|pizza|rope", ["circle-pi", "compass-draw"]),
    (r"tessellat|transform|translation|symmetr|shape", ["shapes", "diamond"]),
    (r"area|perimeter|volume|packag|tiny house|cube|tank", ["cube", "ruler"]),
    (r"simultaneous|balance|weighing|equation", ["balance", "equals"]),
    (r"linear|graph|function|parabola|quadratic", ["parabola", "coordinate-grid"]),
    (r"pattern|sequence|nth term|generalis|matchstick|growing|staircase", ["sequence", "dots"]),
    (r"bracket|expand|factoris|expression|algebra", ["brackets", "variable-x"]),
    (r"network|bridges|konigsberg|königsberg|river|puzzle|logic|nim|strategy|prison|chessboard", ["puzzle", "link"]),
    (r"gerrymander|fairness|vote", ["map", "group"]),
    (r"exemplar|annotated|student work", ["checklist", "pen"]),
]


def front_matter(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"---\s*\n(.*?)\n---", text, re.S)
    return yaml.safe_load(m.group(1)) if m else {}


def subject_key(fm):
    subs = fm.get("subjects") or []
    s = re.sub(r"[^a-z]+", "-", str(subs[0]).lower()).strip("-") if subs else "general"
    if s == "mathematics":
        hay = " ".join([str(fm.get("title", "")), str(fm.get("math_topic", ""))] +
                       [str(t) for t in (fm.get("tags") or [])]).lower()
        for pat, b in BRANCH:
            if re.search(pat, hay):
                return b
    return s if s in SUBJECT else "general"


def plan(slug, fm, ids):
    """(tones key, icons) for one resource."""
    ca = fm.get("card_art") or {}
    skey = subject_key(fm)
    tones, base = SUBJECT[skey]
    hay = " ".join([str(fm.get("title", "")), str(fm.get("math_topic", ""))] +
                   [str(t) for t in (fm.get("tags") or [])
                    if not str(t).startswith(("Criterion", "Grade", "MYP")) and "&" not in str(t)])
    hay = hay.lower()  # strand tags ("Statistics & Probability") only pick the branch, not the icons
    icons = []
    maths = skey in ("mathematics", "algebra", "geometry", "statistics")
    for pat, ic in (TOPIC_MATHS + TOPIC_SCI if maths else TOPIC_SCI + TOPIC_MATHS):
        if re.search(pat, hay):
            for i in ic:
                if i not in icons:
                    icons.append(i)
        if len(icons) >= 3:
            break
    for i in base:
        if len(icons) >= 3:
            break
        if i not in icons:
            icons.append(i)
    tones = ca.get("subject", tones)
    icons = list(ca.get("icons") or icons)[:3]
    if tones not in gc.TONES:
        raise SystemExit("gen_card_art: %s: unknown card_art subject %r (use one of %s)" % (slug, tones, ", ".join(gc.TONES)))
    bad = [i for i in icons if i not in ids]
    if bad:
        raise SystemExit("gen_card_art: %s: no icon %s in art/icons/*.py" % (slug, ", ".join(bad)))
    return tones, icons


def key_of(tones, icons):
    return "%s--%s" % (tones, "-".join(icons))


def draw(a, tones, icons, fns):
    """Hero icon on a puddle of the lead wash, 1-2 companions on the same bench, a sparkle and a dot or two."""
    gc.BOXES.clear()
    lead, p1, p2 = gc.TONES[tones]
    h = int(hashlib.sha256(key_of(tones, icons).encode()).hexdigest()[:8], 16)
    fl = bool(h & 1)

    def X(x):
        return W - x if fl else x

    base = 132
    a.ink(line(28, base, 226, base), w="fine")
    a.ink(line(240, base, 372, base), w="fine")
    a.ink(line(250, base + 6, 274, base + 6), w="hair")
    hx = X(176)
    a.wash(curve([(hx - 66, base - 6), (hx - 30, base - 18), (hx + 34, base - 18), (hx + 70, base - 8),
                  (hx + 52, base + 4), (hx - 50, base + 4)], closed=True), lead, o=0.45)
    gc.place(a, fns[0], hx, base, 118, [lead, p1], hero=True)
    rest = fns[1:]
    spots = [(X(302), 80), (X(62), 66)]
    for i, fn in enumerate(rest[:2]):
        gc.place(a, fn, spots[i][0], base, spots[i][1], [(p1, p2)[i % 2], lead])
    free = lambda x, y: not any(b[0] - 8 <= x <= b[2] + 8 and b[1] - 8 <= y <= b[3] + 8 for b in gc.BOXES)
    with a.group("art-pulse"):
        for x, y, s in [(X(262), 30, 6), (X(98), 26, 5)]:
            if free(x, y):
                gc.sparkle(a, x, y, s)
    for i, (x, y) in enumerate([(X(372), 82), (X(236), 22)]):
        if free(x, y):
            a.dot(x, y, 2.6 if i == 0 else 2.2, (p2, p1)[i])


def build(key, tones, icons, all_icons):
    a = gen_ink.Canvas("card-" + key, "spot", W, H)
    draw(a, tones, icons, [all_icons[i] for i in icons])
    body = a.body()
    return ('<svg xmlns="http://www.w3.org/2000/svg"><!-- Generated by tools/gen_card_art.py. Do not edit. -->'
            '<symbol id="c" viewBox="0 0 %d %d" fill="none" stroke="currentColor" stroke-linecap="round" '
            'stroke-linejoin="round">%s</symbol></svg>\n') % (W, H, body)


def main(argv):
    check = "--check" in argv
    all_icons, _ = gen_ink.load_icons()
    from check_art import check_svg
    pages, scenes, errs = {}, {}, []
    for f in sorted(glob.glob(os.path.join(RES, "*.md"))):
        slug = os.path.splitext(os.path.basename(f))[0]
        if slug == "_index":
            continue
        fm = front_matter(f)
        tones, icons = plan(slug, fm, all_icons)
        k = key_of(tones, icons)
        pages[slug] = k
        scenes[k] = (tones, icons)
    subjects = {}
    for s, (tones, icons) in SUBJECT.items():
        k = key_of(tones, icons)
        subjects[s] = k
        scenes[k] = (tones, icons)
    outputs = {}
    for k, (tones, icons) in sorted(scenes.items()):
        svg = build(k, tones, icons, all_icons)
        inner = re.search(r"<symbol.*</symbol>", svg, re.S).group(0)
        chk = '<svg class="art" viewBox="0 0 %d %d" fill="none" stroke="currentColor">%s</svg>' % (
            W, H, re.search(r"<symbol[^>]*>(.*)</symbol>", inner, re.S).group(1))
        errs += [e for e in check_svg("card %s" % k, chk, "spot") if "budget" not in e]
        if len(svg.encode()) > BUDGET:
            errs.append("card %s: %d bytes, over the card budget of %d" % (k, len(svg.encode()), BUDGET))
        outputs[os.path.join(OUT_DIR, k + ".svg")] = svg
    data = {"pages": pages, "subjects": subjects}
    outputs[OUT_DATA] = ("# Generated by tools/gen_card_art.py from content/resources/*.md. Do not edit.\n" +
                         yaml.safe_dump(data, sort_keys=True, width=200))
    stale = []
    for p, text in outputs.items():
        old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
        if old != text:
            stale.append(os.path.relpath(p, ROOT))
            if not check:
                os.makedirs(os.path.dirname(p), exist_ok=True)
                open(p, "w", encoding="utf-8").write(text)
    for f in glob.glob(os.path.join(OUT_DIR, "*.svg")):
        if f not in outputs:
            stale.append(os.path.relpath(f, ROOT) + " (unused)")
            if not check:
                os.remove(f)
    for e in errs:
        print("gen_card_art: " + e)
    if check:
        if stale:
            print("gen_card_art: stale (run python3 tools/gen_card_art.py):\n  " + "\n  ".join(stale))
        if stale or errs:
            return 1
        print("gen_card_art: %d card scenes for %d resources are current" % (len(scenes), len(pages)))
        return 0
    print("gen_card_art: %d scenes, %d resources, wrote %d file(s)" % (len(scenes), len(pages), len(stale)))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
