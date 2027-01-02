#!/usr/bin/env python3
"""The pictures of the whole units, made from the comics with the speech bubbles and sound words taken out (data/units.yaml):
    static/img/units/<id>.webp     the card (600 x 375)
    static/img/og/units/<id>.jpg   the picture shown when the unit is shared (1200 x 630); _hub.jpg for /sequences/
    static/img/og/default.png      the picture of every page that has none of its own

    CHROME=/path/to/chrome python3 tools/comics/unit_art.py [id ...]
"""
import base64, html, io, json, os, re, subprocess, sys
import yaml
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = yaml.safe_load(open(ROOT + "/data/units.yaml", encoding="utf-8"))
SCENES = json.loads(subprocess.check_output(["node", ROOT + "/tools/comics/unit-scenes.js"]))
TINT = {"Number": "#C2A8EF", "Algebra": "#FF8FB4", "Shape": "#7CC8F5", "Data": "#FFC93C", "Physics": "#7CC8F5", "Chemistry": "#FF8FB4", "Biology": "#7CC98F", "Earth and space": "#F6AC80"}
def face(fam, w, f):
    b = base64.b64encode(open("%s/static/fonts/%s" % (ROOT, f), "rb").read()).decode()
    return "@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s)}" % (fam, w, b)
FONTS = face("Atkinson Hyperlegible", "700", "atkinson-hyperlegible-latin-700-normal.woff2") + face("Fraunces", "100 900", next(f for f in sorted(os.listdir(ROOT + "/static/fonts")) if f.startswith("fraunces-latin-wgh") and "italic" not in f))
CARD = "<meta charset=utf-8><style>%s*{margin:0}body{overflow:hidden;width:600px;height:375px}svg{display:block;width:600px;height:470px;margin-top:-%dpx}.cm-b,g:has(>text[letter-spacing]){display:none}</style>%s"
SHARE = """<meta charset=utf-8><style>%s*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#FBF6EC;color:#1F2A2E;font-family:'Atkinson Hyperlegible';position:relative;overflow:hidden}
.t{position:absolute;left:56px;top:0;height:630px;width:%s;display:flex;flex-direction:column;justify-content:center}small{font-size:27px;color:#8A3B12}h1{font:700 %dpx/1.08 Fraunces;margin:14px 0 22px}p{font-size:31px;line-height:1.3}
b.l{position:absolute;left:56px;bottom:38px;font:700 30px Fraunces}img{position:absolute;border:5px solid #1F2A2E;border-radius:14px;box-shadow:14px 14px 0 var(--k)}</style>%s"""

def front(uid):
    return yaml.safe_load(open("%s/content/sequences/%s-unit.md" % (ROOT, uid), encoding="utf-8").read().split("---")[1])
def uri(im):
    b = io.BytesIO(); im.save(b, "PNG"); return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

for d in ("units", "og/units"):
    os.makedirs(ROOT + "/static/img/" + d, exist_ok=True)
units = DATA["maths"] + DATA["science"]; only = sys.argv[1:]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
    small, big = br.new_page(viewport={"width": 600, "height": 375}, device_scale_factor=2), br.new_page(viewport={"width": 1200, "height": 630})
    def shot(page, doc):
        page.set_content(doc); page.evaluate("document.fonts.ready"); page.wait_for_timeout(150)
        return Image.open(io.BytesIO(page.screenshot())).convert("RGB")
    def scene(u):
        src, n, top = u["art"]
        svg = '<svg viewBox="0 0 600 470">%s</svg>' % SCENES[n] if src == "scene" else re.findall(r'<svg viewBox="0 0 600 470".*?</svg>(?=<p class="cm-t")', open("%s/layouts/partials/comics/%s.html" % (ROOT, src), encoding="utf-8").read(), re.S)[n - 1]
        return shot(small, CARD % (FONTS, top, svg))
    for u in units:
        if only and u["id"] not in only:
            continue
        im, fm = scene(u), front(u["id"])
        out = "%s/static/img/units/%s.webp" % (ROOT, u["id"]); im.resize((600, 375), Image.LANCZOS).save(out, quality=80, method=6)
        t = fm["card_title"]; w = max(map(len, t.split())); size = min(62 if len(t) < 24 else 52 if len(t) < 36 else 46, 740 // w)
        weeks = re.search(r"\d+( to \d+)?", fm["length"]); weeks = weeks.group(0) if weeks else {"six": 6, "seven": 7, "eight": 8}[re.search("six|seven|eight", fm["length"].lower()).group(0)]
        body = '<div class="t"><small>Free MYP unit</small><h1>%s</h1><p>%s<br>%s weeks, every lesson in order</p></div><b class="l">LearnLattice</b><img src="%s" style="--k:%s;width:600px;left:540px;top:126px">' % (html.escape(t), fm["grades"], weeks, uri(im), TINT[u["strand"]])
        shot(big, SHARE % (FONTS, "440px", size, body)).save("%s/static/img/og/units/%s.jpg" % (ROOT, u["id"]), quality=84, optimize=True)
        print(u["id"], os.path.getsize(out) // 1024, "KB", os.path.getsize("%s/static/img/og/units/%s.jpg" % (ROOT, u["id"])) // 1024, "KB")
    if not only or "_hub" in only:
        by = {u["id"]: u for u in units}
        pos = [("cells", 620, 52), ("forces", 900, 52), ("area", 620, 236), ("electricity", 900, 236), ("graphs", 620, 420), ("ecosystems", 900, 420)]
        pics = "".join('<img src="%s" style="--k:%s;width:250px;left:%dpx;top:%dpx;box-shadow:8px 8px 0 var(--k)">' % (uri(scene(by[i]).resize((500, 312), Image.LANCZOS)), TINT[by[i]["strand"]], x, y) for i, x, y in pos)
        for h1, line, out in (("Whole units, ready to teach", "%d units for maths and science, Grades 6 to 10" % len(units), "og/units/_hub.jpg"), ("Maths and science for MYP", "Lessons, labs, games, worksheets and tests for Grades 6 to 10", "og/default.png")):
            im = shot(big, SHARE % (FONTS, "520px", 66, '<div class="t"><small>Free, with no login</small><h1>%s</h1><p>%s</p></div><b class="l">LearnLattice</b>%s' % (h1, line, pics)))
            if out.endswith("png"): im.quantize(128).save(ROOT + "/static/img/" + out, optimize=True)
            else: im.save(ROOT + "/static/img/" + out, quality=84, optimize=True)
