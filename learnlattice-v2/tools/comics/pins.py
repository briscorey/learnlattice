#!/usr/bin/env python3
"""Pinterest pins for the comics, made from the comics' own panels (1000 x 1500, under 400 KB):
    static/img/pins/comics/<slug>.jpg       one per comic: the wrong idea, one big panel and the next two
    static/img/pins/comics/_ten.jpg         all the wrong ideas on one pin, for the blog post
    docs/marketing/comic-pins.md            title, description, link and alt text to paste

    CHROME=/path/to/chrome python3 tools/comics/pins.py            # every pin
    python3 tools/comics/pins.py --check                           # fail if a comic has no pin or a pin is the wrong size (no browser)

A new comic: add its slug to START (the first of the three panels, chosen so that the pin stops before the answer).
"""
import glob, html, io, os, re, sys

import yaml
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = ROOT + "/static/img/pins/comics"
DOC = ROOT + "/docs/marketing/comic-pins.md"
SITE = "https://learnlattice.org"
POST = "/blog/common-misconceptions-maths-science-comics/"
W, H, MAX = 1000, 1500, 400 * 1024
START = {"where-did-the-sugar-go": 2, "divide-by-a-half-and-get-more": 2, "why-does-a-huge-ship-float": 2, "why-does-metal-feel-colder": 1,
         "below-zero": 1, "six-must-be-next": 1, "what-do-plants-eat": 1, "why-is-summer-hot": 1, "do-moving-things-need-a-push": 1, "longer-is-not-bigger": 1, "do-lamps-use-up-current": 1, "do-big-animals-have-big-cells": 1, "is-the-dominant-gene-the-most-common": 1, "does-fire-destroy-things": 1, "does-a-half-plus-a-third-make-two-fifths": 1, "is-the-average-what-most-people-have": 1, "does-a-mirror-swap-left-and-right": 1, "are-all-acids-dangerous": 1, "is-x-plus-3-squared-x-squared-plus-9": 2, "does-double-the-angle-make-double-the-height": 1, "does-a-mole-of-everything-weigh-the-same": 1, "does-a-louder-shout-travel-faster": 1, "does-your-brain-pull-your-hand-away": 2, "does-one-cold-day-end-global-warming": 1, "does-a-beep-always-mean-a-thief": 1, "are-rabbits-better-off-without-foxes": 3, "can-a-filter-take-the-salt-out-of-the-sea": 3, "does-adding-the-same-keep-the-taste": 1, "is-it-earths-shadow-on-the-moon": 1, "same-fence-same-field": 1, "is-that-graph-a-hill": 1, "why-dont-we-fall-through-the-floor": 1, "do-bigger-numbers-have-more-factors": 1, "is-there-a-sea-of-lava-under-your-feet": 1, "do-longer-lines-make-a-bigger-angle": 2, "will-a-coat-melt-the-snowman": 1, "is-two-cubed-the-same-as-two-times-three": 2, "is-your-blood-blue-inside": 1}
TINT = ["#FFC93C", "#FF8FB4", "#7CC98F", "#7CC8F5", "#C2A8EF", "#F6AC80"]


def comics():
    out = []
    for f in glob.glob(ROOT + "/content/comics/*.md"):
        if not f.endswith("_index.md"):
            out.append(yaml.safe_load(open(f, encoding="utf-8").read().split("---")[1]))
    return sorted(out, key=lambda c: c["weight"])


def panels(slug):
    t = open("%s/layouts/partials/comics/%s.html" % (ROOT, slug), encoding="utf-8").read()
    return re.findall(r'<svg viewBox="0 0 600 470".*?</svg>(?=</li>|<p class="cm-t")', t, re.S)


def font(name, weight, f):
    return "@font-face{font-family:'%s';font-weight:%s;src:url(file://%s/static/fonts/%s)}" % (name, weight, ROOT, f)


CSS = font("Atkinson Hyperlegible", "400", "atkinson-hyperlegible-latin-400-normal.woff2") + font("Atkinson Hyperlegible", "700", "atkinson-hyperlegible-latin-700-normal.woff2") + \
    font("Fraunces", "100 900", "fraunces-latin-wght-normal.woff2") + """
*{box-sizing:border-box;margin:0}body{width:1000px;height:1500px;overflow:hidden;background:#FBF6EC;color:#1F2A2E;font-family:'Atkinson Hyperlegible',sans-serif;position:relative}
.top{background:var(--k);border-bottom:6px solid #1F2A2E;padding:34px 50px 30px}
.k{font-size:27px;font-weight:700;letter-spacing:.09em;text-transform:uppercase}
h1{font:800 68px/1.04 'Fraunces',serif;letter-spacing:-.02em;margin-top:8px;text-wrap:balance}
.p{border:6px solid #1F2A2E;border-radius:14px;overflow:hidden;background:#fff}.p svg{display:block;width:100%;height:auto}
.big{margin:30px 50px 22px;box-shadow:12px 12px 0 var(--k)}.two{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:0 50px}
.foot{position:absolute;left:0;right:0;bottom:0;height:104px;background:#1F2A2E;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 50px;font-size:34px;font-weight:700}
.foot span{background:var(--k);color:#1F2A2E;border-radius:999px;padding:10px 26px;font-size:28px}
.ten{display:grid;grid-template-columns:1fr 1fr;gap:18px 20px;padding:26px 40px 0}.ten div{display:grid;grid-template-columns:186px 1fr;gap:14px;align-items:center;min-height:192px;background:#fff;border:4px solid #1F2A2E;border-radius:14px;padding:12px;box-shadow:6px 6px 0 var(--k)}
.ten img{width:186px;height:146px;border-radius:8px;border:3px solid #1F2A2E;object-fit:cover}.ten b{font-size:27px;line-height:1.16}
"""


def page(slug_tint, body):
    return "<!doctype html><meta charset=utf-8><style>%s:root{--k:%s}</style>%s" % (CSS, slug_tint, body)


def foot(t):
    return '<div class="foot">learnlattice.org<span>%s</span></div>' % t


def subject(c):
    return "maths" if "Mathematics" in c["search_subjects"] else "science"


def doc(cs):
    n = 10  # the ten comics of the blog post and of the _ten pin; later comics have their own pin only
    out = ["# Pinterest pins for the comics", "", "Made by `python3 tools/comics/pins.py` from the comics. Upload the picture, then paste the title, description, link and alt text.",
           "One or two a day is plenty. Start with the pin that shows them all.", ""]
    rows = [("_ten.jpg", "%d Wrong Ideas in Maths and Science (Free Comics)" % n,
             "%d common misconceptions in middle school maths and science, with a free printable comic for each one. Each comic has a place to stop and ask, empty speech bubbles and three quick questions. Grades 6 to 9. No login." % n,
             POST, "ten", "Free science and maths comics for middle school; Middle school science; Middle school math",
             "%d small comic pictures, each with a wrong idea such as: %s" % (n, "; ".join(c["wrong_idea"].rstrip(".") for c in cs[:3])))]
    for c in cs:
        s = subject(c)
        rows.append((c["comic"] + ".jpg", c["title"] + " (Free Printable)",
                     "%s Free to print, with empty speech bubbles for students to fill and three quick questions. Fixes the wrong idea: “%s”" % (c["description"], c["wrong_idea"]),
                     "/comics/%s/" % c["comic"], c["comic"], "Free science and maths comics for middle school; " + ("Middle school math" if s == "maths" else "Middle school science"),
                     "Three panels of a %s comic with two characters, Zib and Moss. The wrong idea is: %s" % (s, c["wrong_idea"])))
    for f, title, desc, link, uc, boards, alt in rows:
        assert len(title) <= 100 and len(desc) <= 500 and len(alt) <= 500, f
        out += ["## " + title, "", "![%s](../../static/img/pins/comics/%s)" % (alt, f), "", "- **Title** (%d/100): %s" % (len(title), title), "- **Description** (%d/500): %s" % (len(desc), desc),
                "- **Link:** %s%s?utm_source=pinterest&utm_medium=social&utm_campaign=comics&utm_content=%s" % (SITE, link, uc), "- **Alt text:** " + alt, "- **Boards:** " + boards, ""]
    return "\n".join(out)


def check(cs):
    bad = []
    for f in ["_ten"] + [c["comic"] for c in cs]:
        p = "%s/%s.jpg" % (OUT, f)
        if not os.path.exists(p):
            bad.append(f + ": no pin")
        elif Image.open(p).size != (W, H) or os.path.getsize(p) > MAX:
            bad.append(f + ": wrong size or over 400 KB")
    if not os.path.exists(DOC) or open(DOC, encoding="utf-8").read() != doc(cs):
        bad.append("docs/marketing/comic-pins.md is out of date")
    print("\n".join(bad) or "comic pins: %d comics OK" % len(cs))
    return 1 if bad else 0


def make(cs):
    from playwright.sync_api import sync_playwright
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        pg = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome")).new_page(viewport={"width": W, "height": H})

        def shot(body, tint, name):
            tmp = "/tmp/comic-pin.html"
            open(tmp, "w", encoding="utf-8").write(page(tint, body))
            pg.goto("file://" + tmp); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
            low = pg.evaluate("Math.max(...[...document.querySelectorAll('.p,.ten div')].map(e=>e.getBoundingClientRect().bottom))")
            wide = pg.evaluate("[...document.querySelectorAll('.ten b')].some(e=>e.scrollWidth>e.clientWidth+1)")
            assert low <= H - 104 - 8 and not wide, "%s does not fit (%d)" % (name, low)
            Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save("%s/%s.jpg" % (OUT, name), quality=88)
            print(name, os.path.getsize("%s/%s.jpg" % (OUT, name)) // 1024, "KB, lowest", round(low))
        for i, c in enumerate(cs):
            a = START[c["comic"]] - 1; s = panels(c["comic"]); assert len(s) == 8, c["comic"]
            shot('<div class="top"><p class="k">Free %s comic · %s</p><h1>%s</h1></div><div class="p big">%s</div><div class="two"><div class="p">%s</div><div class="p">%s</div></div>%s'
                 % (subject(c), html.escape(c["grades"]), html.escape(c["short_title"]), s[a], s[a + 1], s[a + 2], foot("Read the ending free")), TINT[i % 6], c["comic"])
        cells = "".join('<div style="--k:%s"><img src="file://%s/static/img/comics/%s.webp"><b>“%s”</b></div>' % (TINT[i % 6], ROOT, c["comic"], html.escape(c["wrong_idea"])) for i, c in enumerate(cs[:10]))
        shot('<div class="top"><p class="k">Free comics · Grades 6 to 9</p><h1>10 wrong ideas in maths and science</h1></div><div class="ten">%s</div>%s' % (cells, foot("Print them free")), "#FFC93C", "_ten")
    open(DOC, "w", encoding="utf-8").write(doc(cs))


if __name__ == "__main__":
    c = comics()
    sys.exit(check(c)) if "--check" in sys.argv else make(c)
