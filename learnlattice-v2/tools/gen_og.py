#!/usr/bin/env python3
"""Social share cards (Open Graph, 1200x630 PNG) in the "ink + wash" hand, for the home page, hubs and generators.

    python3 tools/gen_og.py              render every card in data/og_cards.yaml to static/img/og/p/<file>.png
    python3 tools/gen_og.py --only home  render just these cards
    python3 tools/gen_og.py --check      exit 1 if a card is missing, stale, over 120 KB or not 1200x630 (CI; no browser)

Each card is an HTML page (lab-notebook paper, the page title as real text in the site's own fonts: Caveat kicker,
Fraunces title, Atkinson footer) with an ink + wash illustration beside it: a spot from art/spots/ or 1-3 sprite icons
re-inked at size by tools/gen_covers.py. Playwright (Chromium) screenshots it; Pillow quantises it to a small PNG.
A fingerprint of everything that shapes a card is stored inside the PNG (tEXt "ll-og"), so --check knows a card is
stale without a browser. seo.html picks the card by URL (data/og_cards.yaml: path, prefix).
"""
import hashlib
import html
import io
import json
import os
import re
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import gen_covers  # noqa: E402
import gen_ink  # noqa: E402
from gen_ink import curve  # noqa: E402

DATA = os.path.join(ROOT, "data", "og_cards.yaml")
OUT = os.path.join(ROOT, "static", "img", "og", "p")
ART_CSS = os.path.join(ROOT, "static", "css", "art.css")
FONTS = os.path.join(ROOT, "static", "fonts")
LOGO = os.path.join(ROOT, "layouts", "partials", "logo.html")
MAX_BYTES = 120 * 1024
W, H = 1200, 630


def cards():
    return yaml.safe_load(open(DATA, encoding="utf-8"))["cards"]


def art_svg(c):
    """The illustration for one card, as an inline <svg> that reads the art.css palette."""
    if c.get("spot"):
        t = open(os.path.join(ROOT, "layouts", "partials", "art", c["spot"] + ".html"), encoding="utf-8").read()
        svg = re.search(r"<svg.*</svg>", t, re.S).group(0)
        svg = re.sub(r"\{\{ with \.class \}\}.*?\{\{ end \}\}", "", svg)
        return re.sub(r"\{\{ with \.title \}\}.*?\{\{ else \}\}(.*?)\{\{ end \}\}", r"\1", svg, flags=re.S)
    icons, _ = gen_ink.load_icons()
    names = c.get("icons") or ["bulb"]
    bad = [n for n in names if n not in icons]
    if bad:
        raise SystemExit("gen_og: %s: no icon %s in the sprite" % (c["file"], ", ".join(bad)))
    lead, p1, p2 = gen_covers.TONES[c["subject"]]
    a = gen_ink.Canvas("og-" + c["file"], "spot", 400, 300)
    gen_covers.BOXES.clear()
    gen_covers.bench(a, 18, 382, 250)
    a.wash(curve([(110, 240), (150, 222), (210, 218), (280, 228), (292, 246), (230, 256), (150, 256), (112, 250)],
                 closed=True), lead, o=0.45)
    gen_covers.place(a, icons[names[0]], 200, 250, 190, [lead, p1], hero=True)
    for i, n in enumerate(names[1:3]):
        gen_covers.place(a, icons[n], (66, 336)[i], 250, (96, 86)[i], [(p1, p2)[i], lead])
    gen_covers.trail(a, (64, 112), (126, 64), -18, p1)
    with a.group("art-pulse"):
        for x, y, s in ((300, 52, 8), (360, 108, 5), (30, 60, 5)):
            gen_covers.sparkle(a, x, y, s)
    a.dot(250, 26, 3.2, lead)
    a.dot(372, 40, 2.6, p2)
    return ('<svg class="art" viewBox="0 0 400 300" fill="none" stroke="currentColor" stroke-linecap="round" '
            'stroke-linejoin="round">%s</svg>' % a.body())


def page_html(c):
    css = open(ART_CSS, encoding="utf-8").read()
    logo = re.search(r"<svg.*</svg>", open(LOGO, encoding="utf-8").read(), re.S).group(0)
    lead = gen_covers.TONES[c["subject"]][0]
    f = lambda n: "file://" + os.path.join(FONTS, n)
    return """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fraunces;font-weight:100 900;src:url(%(fr)s)}
@font-face{font-family:Caveat;font-weight:400 700;src:url(%(cv)s)}
@font-face{font-family:Atkinson;font-weight:400;src:url(%(at)s)}
@font-face{font-family:Atkinson;font-weight:700;src:url(%(atb)s)}
%(css)s
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{background-color:#FBF6EC;color:#1F2A2E;position:relative;
  background-image:linear-gradient(rgba(31,111,178,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(31,111,178,.07) 1px,transparent 1px);
  background-size:30px 30px;background-position:-1px -1px}
.margin{position:absolute;left:64px;top:0;bottom:0;width:2px;background:rgba(192,24,106,.28)}
.copy{position:absolute;left:104px;top:86px;width:530px;height:400px;display:flex;flex-direction:column;justify-content:center}
.kicker{font:700 46px/1 Caveat;color:var(--wash-%(lead)s-ink);transform:rotate(-1.5deg);transform-origin:left;margin-bottom:22px;
  display:inline-block;align-self:flex-start;padding:0 8px;background:linear-gradient(transparent 58%%,color-mix(in srgb,var(--wash-%(lead)s) 70%%,transparent) 58%%,color-mix(in srgb,var(--wash-%(lead)s) 70%%,transparent) 92%%,transparent 92%%)}
h1{font:600 66px/1.04 Fraunces;letter-spacing:-.02em;font-variation-settings:"opsz" 72}
.foot{position:absolute;left:104px;bottom:52px;display:flex;align-items:center;gap:14px}
.foot svg{width:52px;height:52px}
.brand{font:600 34px/1 Fraunces;letter-spacing:-.01em}
.url{font:400 22px/1 Atkinson;color:#55636A;margin-left:10px}
.art-box{position:absolute;right:56px;top:96px;width:500px;height:375px;display:flex;align-items:center;justify-content:center}
.art-box .art{max-width:500px;width:500px;height:auto}
</style></head><body>
<div class="margin"></div>
<div class="copy"><div class="kicker">%(kicker)s</div><h1 id="t">%(title)s</h1></div>
<div class="art-box">%(art)s</div>
<div class="foot">%(logo)s<span class="brand">LearnLattice</span><span class="url">learnlattice.org · free, no login</span></div>
<script>document.fonts.ready.then(()=>{const t=document.getElementById('t');let s=66;
while(t.scrollHeight>300&&s>40){s-=2;t.style.fontSize=s+'px'}document.body.dataset.ready=1});</script>
</body></html>""" % dict(fr=f("fraunces-latin-wght-normal.woff2"), cv=f("caveat-latin-wght-normal.woff2"),
                         at=f("atkinson-hyperlegible-latin-400-normal.woff2"),
                         atb=f("atkinson-hyperlegible-latin-700-normal.woff2"), css=css, lead=lead,
                         kicker=html.escape(c["kicker"]), title=html.escape(c["title"]), art=art_svg(c), logo=logo)


def fingerprint(c):
    h = hashlib.sha256(json.dumps(c, sort_keys=True).encode())
    files = [os.path.abspath(__file__), gen_covers.__file__, gen_ink.__file__, ART_CSS, LOGO]
    if c.get("spot"):
        files.append(os.path.join(ROOT, "art", "spots", c["spot"] + ".py"))
    else:
        files += sorted(os.path.join(ROOT, "art", "icons", f) for f in os.listdir(os.path.join(ROOT, "art", "icons")))
    for f in files:
        h.update(open(f, "rb").read())
    return h.hexdigest()[:16]


def render(todo):
    from playwright.sync_api import sync_playwright
    from PIL import Image, PngImagePlugin
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(os.environ.get("TMPDIR", "/tmp"), "ll-og.html")
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": W, "height": H})
        for c in todo:
            open(tmp, "w", encoding="utf-8").write(page_html(c))
            pg.goto("file://" + tmp)
            pg.wait_for_selector("body[data-ready]")
            png = pg.screenshot(clip={"x": 0, "y": 0, "width": W, "height": H})
            im = Image.open(io.BytesIO(png)).convert("RGB").quantize(colors=128, method=Image.Quantize.MEDIANCUT,
                                                                       dither=Image.Dither.NONE)
            meta = PngImagePlugin.PngInfo()
            meta.add_text("ll-og", fingerprint(c))
            path = os.path.join(OUT, c["file"] + ".png")
            im.save(path, optimize=True, pnginfo=meta)
            print("gen_og: %s (%d KB)" % (os.path.relpath(path, ROOT), os.path.getsize(path) // 1024))
        b.close()
    os.remove(tmp)


def check(cs):
    from PIL import Image
    errs = []
    files = set()
    for c in cs:
        for k in ("path", "file", "kicker", "title", "subject"):
            if not c.get(k):
                errs.append("%s: no %s" % (c.get("file", c.get("path")), k))
        if c.get("subject") not in gen_covers.TONES:
            errs.append("%s: unknown subject %r" % (c.get("file"), c.get("subject")))
        path = os.path.join(OUT, "%s.png" % c.get("file"))
        files.add(os.path.basename(path))
        if not os.path.exists(path):
            errs.append("%s missing (run python3 tools/gen_og.py --only %s)" % (os.path.relpath(path, ROOT), c["file"]))
            continue
        im = Image.open(path)
        if im.size != (W, H):
            errs.append("%s: %dx%d, not %dx%d" % (c["file"], im.size[0], im.size[1], W, H))
        if os.path.getsize(path) > MAX_BYTES:
            errs.append("%s: %d KB, over %d KB" % (c["file"], os.path.getsize(path) // 1024, MAX_BYTES // 1024))
        if im.info.get("ll-og") != fingerprint(c):
            errs.append("%s: stale (run python3 tools/gen_og.py --only %s)" % (c["file"], c["file"]))
    for f in os.listdir(OUT) if os.path.isdir(OUT) else []:
        if f not in files:
            errs.append("static/img/og/p/%s: not in data/og_cards.yaml (delete it)" % f)
    for e in errs:
        print("gen_og: " + e)
    if not errs:
        print("gen_og: %d share cards are current" % len(cs))
    return 1 if errs else 0


def main(argv):
    cs = cards()
    if "--check" in argv:
        return check(cs)
    only = set(argv[argv.index("--only") + 1].split(",")) if "--only" in argv else None
    render([c for c in cs if not only or c["file"] in only])
    return check(cs) if not only else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
