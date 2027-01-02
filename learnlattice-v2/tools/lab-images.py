"""Regenerate lab thumbnails and share cards.

Run after adding or redrawing a lab:
  1. hugo --buildFuture -d /tmp/llq && (cd /tmp/llq && python3 -m http.server 8793)
  2. python3 tools/lab-images.py            (all labs)
     python3 tools/lab-images.py osmosis    (one lab)
     python3 tools/lab-images.py --small    (only the 320 px copies, from the existing thumbnails; no browser)

Writes static/img/labs/<slug>.webp (720x450 bench thumbnail, used on /labs/ and the homepage),
static/img/labs/<slug>-320.webp (320x200 copy for the small cards in the labs strip, via srcset)
and static/img/og/labs/<slug>.jpg (1200x630 share card for Google Classroom, Teams, social).
Needs Playwright and Pillow; uses Google Chrome at /usr/bin/google-chrome, or the program named in CHROME.
"""
import base64, glob, io, json, os, re, sys, urllib.parse
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get("LAB_BASE", "http://localhost:8793")
THUMBS = os.path.join(ROOT, "static/img/labs")
OG = os.path.join(ROOT, "static/img/og/labs")
FONT_DIR = os.path.join(ROOT, "static/fonts")


def font(name):
    with open(os.path.join(FONT_DIR, name), "rb") as f:
        return "data:font/woff2;base64," + base64.b64encode(f.read()).decode()

# Extra seconds to let slow labs develop before the bench is photographed
WAIT = {"crystals": 32, "heart-rate": 4}
# Buttons to press on step-by-step labs so the photo shows something happening
ACT = {"sound-waves": ["Strike the fork"], "electromagnet": ["Switch on and dip in paperclips"],
       "flame-tests": ["Hold the loop in the flame"], "planet-weight": ["Add a 100 g mass"] * 4,
       "quadrats": ["Place 5 quadrats"] * 2, "inheritance": ["Grow 20 seeds"],
       "antacid": ["Add 5 cm³ acid"] * 2, "gas-pressure": ["Push in 5 cm³"] * 3}

# Settings for labs whose first screen is not the best photo (the same ?lab= link as the Copy my setup button)
SETUP = {"reflection": {"i": 40}, "lenses": {"u": 25, "s": 16.5}, "colour": {"filt": "green", "obj": "tomato"}, "infrared": {"place": "past"}}

# Labs with things to pull: the steps before the photo, as a script (tools/lab_shot_steps.json; the same helpers as a student's hand)
with open(os.path.join(ROOT, "tools/lab_shot_steps.json"), encoding="utf-8") as f:
    STEPS = json.load(f)
HELP = """window.L=document.querySelector('[data-lab]')._lab;window.wait=ms=>new Promise(r=>setTimeout(r,ms));
window.pick=(id,v)=>{const i=L.inputs[id];i.value=v;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'))};
window.start=()=>document.querySelector('.lab-btn-go').click();
window.speed=()=>[...document.querySelectorAll('.lab-btn')].find(b=>/Speed/.test(b.textContent)).click();0"""

COLOURS = {"chemistry": ("#C0186A", "#FCE4F0"), "biology": ("#2E7A4C", "#DFF3E6"),
           "physics": ("#1F6FB2", "#E3EEF8"), "earth": ("#A0550C", "#F7EADB")}


def front_matter(slug):
    text = open(os.path.join(ROOT, "content/labs", slug + ".md"), encoding="utf-8").read()
    def field(name):
        m = re.search(r'^%s:\s*"?(.*?)"?\s*$' % name, text, re.M)
        return m.group(1) if m else ""
    grades = sorted(re.findall(r'"Grade (\d+)"', field("grades") or ""), key=int)
    return field("title"), field("topic"), grades


def card_html(title, topic, grades, bench_b64):
    subject = topic.split(" · ")[0].replace("Earth and space", "Earth & space")
    key = next((k for k in COLOURS if subject.lower().startswith(k)), "physics")
    c, w = COLOURS[key]
    g = ("Grades %s–%s" % (grades[0], grades[-1]) if len(grades) > 1 else "Grade %s" % grades[0]) if grades else "Grades 6–9"
    return f"""<!doctype html><html><head><style>
@font-face{{font-family:F;src:url({font('fraunces-latin-wght-normal.woff2')})}}
@font-face{{font-family:A;font-weight:400;src:url({font('atkinson-hyperlegible-latin-400-normal.woff2')})}}
@font-face{{font-family:A;font-weight:700;src:url({font('atkinson-hyperlegible-latin-700-normal.woff2')})}}
@font-face{{font-family:C;src:url({font('caveat-latin-wght-normal.woff2')})}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;font-family:A;color:#1F2A2E;
  background:radial-gradient(circle at 8% 12%,{c}33,transparent 40%),radial-gradient(circle at 96% 8%,#1F6FB233,transparent 45%),
  radial-gradient(circle at 70% 105%,#2E7A4C2e,transparent 45%),linear-gradient(135deg,#FFF8EE,#F1F7FD)}}
.l{{position:absolute;left:64px;top:70px;width:470px}}
.k{{display:inline-block;font:700 19px/1 A;letter-spacing:.12em;color:#fff;padding:11px 18px;border-radius:999px;background:linear-gradient(90deg,{c},#7B3FBF)}}
h1{{font:600 60px/1.04 F;letter-spacing:-.02em;margin:26px 0 18px}}
.s{{font:600 36px/1 C;color:{c}}}
.pills{{display:flex;gap:10px;margin-top:30px}}
.p{{font:700 20px/1 A;padding:11px 16px;border-radius:14px;border:3px solid {c};background:#fff;color:{c}}}
.p.b{{border-color:#1F6FB2;color:#1F6FB2}}
.u{{position:absolute;left:64px;bottom:44px;font:700 22px/1 A;color:#1F2A2E}}
.u b{{color:{c}}}
.img{{position:absolute;right:46px;top:84px;width:600px;border:10px solid #fff;border-radius:22px;background:#fff;
  box-shadow:0 24px 50px rgba(31,42,46,.22);transform:rotate(2.5deg)}}
.img img{{display:block;width:100%;border-radius:12px}}
.dot{{position:absolute;border-radius:50%;opacity:.55}}
</style></head><body>
<span class="dot" style="width:26px;height:26px;left:540px;top:520px;background:{c}"></span>
<span class="dot" style="width:14px;height:14px;left:600px;top:40px;background:#1F6FB2"></span>
<span class="dot" style="width:20px;height:20px;left:1150px;top:560px;background:#C27A1E"></span>
<div class="l"><span class="k">FREE VIRTUAL LAB · {subject.upper()}</span>
<h1>{title}</h1><span class="s">predict · run it · explain</span>
<div class="pills"><span class="p">{g}</span><span class="p b">No login</span></div></div>
<div class="img"><img src="data:image/webp;base64,{bench_b64}"></div>
<div class="u">learnlattice.org<b>/labs</b></div>
</body></html>"""


def small(slug):
    """320 px wide copy of a lab thumbnail (labs-strip srcset): the strip shows cards about 150-200 px wide."""
    src = os.path.join(THUMBS, slug + ".webp")
    im = Image.open(src).convert("RGB")
    im = im.resize((320, round(im.height * 320 / im.width)), Image.LANCZOS)
    im.save(os.path.join(THUMBS, slug + "-320.webp"), "WEBP", quality=80, method=6)


def main():
    want = sys.argv[1:]
    if want == ["--small"]:
        for f in sorted(glob.glob(os.path.join(THUMBS, "*.webp"))):
            if not f.endswith("-320.webp"):
                small(os.path.basename(f)[:-5])
        return
    slugs = sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(ROOT, "content/labs/*.md"))
                   if not f.endswith("_index.md"))
    if want:
        slugs = [s for s in slugs if s in want]
    os.makedirs(THUMBS, exist_ok=True); os.makedirs(OG, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
        pg = b.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=1.5)
        card = b.new_page(viewport={"width": 1200, "height": 630})
        for s in slugs:
            pg.goto(f"{BASE}/labs/{s}/" + ("?lab=" + urllib.parse.quote(json.dumps(SETUP[s])) if s in SETUP else "")); pg.wait_for_timeout(900)
            if s in STEPS:
                pg.locator("figure.lab-bench").first.scroll_into_view_if_needed()
                pg.evaluate(HELP); pg.evaluate("async()=>{" + STEPS[s]["do"] + "}"); pg.wait_for_timeout(STEPS[s]["wait"])
            for label in ACT.get(s, []):
                try: pg.get_by_role("button", name=label, exact=True).click(timeout=1500); pg.wait_for_timeout(150)
                except Exception: pass
            go = pg.locator("button.lab-btn-go") if s not in ACT and s not in STEPS else pg.locator("button.no-such-button")
            if go.count():
                try: go.first.click(timeout=1500)
                except Exception: pass
            if s not in STEPS: pg.wait_for_timeout(2600 + 1000 * WAIT.get(s, 0))
            im = Image.open(io.BytesIO(pg.locator("figure.lab-bench").first.screenshot())).convert("RGB")
            im.thumbnail((720, 720))
            im = im.crop((0, 0, im.width, min(im.height, int(im.width * 0.625))))
            im.save(os.path.join(THUMBS, s + ".webp"), "WEBP", quality=78)
            small(s)
            buf = io.BytesIO(); im.save(buf, "WEBP", quality=90)
            title, topic, grades = front_matter(s)
            card.set_content(card_html(title, topic, grades, base64.b64encode(buf.getvalue()).decode()))
            card.evaluate("document.fonts.ready"); card.wait_for_timeout(200)
            Image.open(io.BytesIO(card.screenshot())).convert("RGB").save(
                os.path.join(OG, s + ".jpg"), "JPEG", quality=84, optimize=True)
            print("ok", s)
        if not want:  # hub card for /labs/
            with open(os.path.join(THUMBS, "roller-coaster.webp"), "rb") as f:
                bench = base64.b64encode(f.read()).decode()
            card.set_content(card_html("Virtual Science Labs", "All sciences", ["6", "10"], bench))
            card.evaluate("document.fonts.ready"); card.wait_for_timeout(200)
            Image.open(io.BytesIO(card.screenshot())).convert("RGB").save(
                os.path.join(OG, "_hub.jpg"), "JPEG", quality=84, optimize=True)
            print("ok hub")
        b.close()


if __name__ == "__main__":
    main()
