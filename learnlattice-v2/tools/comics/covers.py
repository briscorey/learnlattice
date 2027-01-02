#!/usr/bin/env python3
"""Pictures of the comics, made from their panels:
    static/img/comics/<slug>.webp     the card on /comics/ (one panel, 600 x 470)
    static/img/og/comics/<slug>.jpg   the picture shown when the page is shared (two panels, 1200 x 630); _hub.jpg for /comics/

    CHROME=/path/to/chrome python3 tools/comics/covers.py
"""
import io, os, re
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PANEL = {"where-did-the-sugar-go": 7, "why-does-a-huge-ship-float": 2, "why-does-metal-feel-colder": 1, "divide-by-a-half-and-get-more": 5, "below-zero": 3, "six-must-be-next": 2, "what-do-plants-eat": 1, "why-is-summer-hot": 1, "do-moving-things-need-a-push": 5, "longer-is-not-bigger": 2, "do-lamps-use-up-current": 1, "do-big-animals-have-big-cells": 1, "is-the-dominant-gene-the-most-common": 1, "does-fire-destroy-things": 2, "does-a-half-plus-a-third-make-two-fifths": 2, "is-the-average-what-most-people-have": 3, "does-a-mirror-swap-left-and-right": 2, "are-all-acids-dangerous": 2, "is-x-plus-3-squared-x-squared-plus-9": 3, "does-double-the-angle-make-double-the-height": 3, "does-a-mole-of-everything-weigh-the-same": 1, "does-a-louder-shout-travel-faster": 3, "does-your-brain-pull-your-hand-away": 3, "does-one-cold-day-end-global-warming": 1, "does-a-beep-always-mean-a-thief": 1, "are-rabbits-better-off-without-foxes": 5, "can-a-filter-take-the-salt-out-of-the-sea": 3, "does-adding-the-same-keep-the-taste": 3, "is-it-earths-shadow-on-the-moon": 1, "same-fence-same-field": 3, "is-that-graph-a-hill": 3, "why-dont-we-fall-through-the-floor": 2, "do-bigger-numbers-have-more-factors": 1, "is-there-a-sea-of-lava-under-your-feet": 2, "do-longer-lines-make-a-bigger-angle": 1, "will-a-coat-melt-the-snowman": 2, "is-two-cubed-the-same-as-two-times-three": 1, "is-your-blood-blue-inside": 1}
FONT = "@font-face{font-family:'%s';font-weight:%s;src:url(file://" + ROOT + "/static/fonts/%s)}"
SECOND = {"where-did-the-sugar-go": 1, "why-does-a-huge-ship-float": 8, "why-does-metal-feel-colder": 8, "divide-by-a-half-and-get-more": 6, "below-zero": 2, "six-must-be-next": 3, "what-do-plants-eat": 8, "why-is-summer-hot": 4, "do-moving-things-need-a-push": 8, "longer-is-not-bigger": 5, "do-lamps-use-up-current": 3, "do-big-animals-have-big-cells": 6, "is-the-dominant-gene-the-most-common": 2, "does-fire-destroy-things": 4, "does-a-half-plus-a-third-make-two-fifths": 6, "is-the-average-what-most-people-have": 8, "does-a-mirror-swap-left-and-right": 7, "are-all-acids-dangerous": 6, "is-x-plus-3-squared-x-squared-plus-9": 6, "does-double-the-angle-make-double-the-height": 5, "does-a-mole-of-everything-weigh-the-same": 3, "does-a-louder-shout-travel-faster": 6, "does-your-brain-pull-your-hand-away": 5, "does-one-cold-day-end-global-warming": 4, "does-a-beep-always-mean-a-thief": 8, "are-rabbits-better-off-without-foxes": 4, "can-a-filter-take-the-salt-out-of-the-sea": 5, "does-adding-the-same-keep-the-taste": 4, "is-it-earths-shadow-on-the-moon": 5, "same-fence-same-field": 2, "is-that-graph-a-hill": 2, "why-dont-we-fall-through-the-floor": 3, "do-bigger-numbers-have-more-factors": 4, "is-there-a-sea-of-lava-under-your-feet": 6, "do-longer-lines-make-a-bigger-angle": 5, "will-a-coat-melt-the-snowman": 4, "is-two-cubed-the-same-as-two-times-three": 6, "is-your-blood-blue-inside": 4}
TINT = ["#FFC93C", "#FF8FB4", "#7CC98F", "#7CC8F5", "#C2A8EF", "#F6AC80"]
for d in ("comics", "og/comics"):
    os.makedirs(ROOT + "/static/img/" + d, exist_ok=True)


def share(panels, tint, out):
    """two panels side by side on cream, each with the site's ink frame and coloured shadow"""
    im = Image.new("RGB", (1200, 630), "#FBF6EC"); dr = ImageDraw.Draw(im)
    for k, pic in enumerate(panels):
        x, y, w, h = 28 + k * 584, 86, 556, 436
        dr.rounded_rectangle((x + 10, y + 10, x + w + 10, y + h + 10), 12, fill=tint)
        im.paste(pic.resize((w, h), Image.LANCZOS), (x, y)); dr.rounded_rectangle((x - 2, y - 2, x + w + 1, y + h + 1), 8, outline="#1F2A2E", width=5)
    im.save("%s/static/img/og/comics/%s.jpg" % (ROOT, out), quality=86, optimize=True)


with sync_playwright() as p:
    page = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome")).new_page(viewport={"width": 600, "height": 470}, device_scale_factor=2)
    def shot(slug, n):
        svg = re.findall(r"<svg.*?</svg></li>|<svg viewBox=\"0 0 600 470\".*?</svg>(?=<p class=\"cm-t\")", open("%s/layouts/partials/comics/%s.html" % (ROOT, slug), encoding="utf-8").read(), re.S)[n - 1]
        html = "/tmp/comic-cover.html"
        open(html, "w", encoding="utf-8").write("<meta charset=utf-8><style>" + FONT % ("Atkinson Hyperlegible", "700", "atkinson-hyperlegible-latin-700-normal.woff2") + FONT % ("Fraunces", "100 900", "fraunces-latin-wght-normal.woff2") + "body{margin:0}svg{display:block;width:600px}</style>" + svg)
        page.goto("file://" + html); page.wait_for_timeout(300)
        im = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
        return im
    hub = []
    for i, slug in enumerate(PANEL):
        im = shot(slug, PANEL[slug]); share([im, shot(slug, SECOND[slug])], TINT[i % 6], slug); hub.append(im)
        im = im.resize((600, 470), Image.LANCZOS)
        im.save("%s/static/img/comics/%s.webp" % (ROOT, slug), quality=82, method=6)
        print(slug, os.path.getsize("%s/static/img/comics/%s.webp" % (ROOT, slug)) // 1024, "KB")
    share([hub[1], hub[3]], TINT[0], "_hub")
