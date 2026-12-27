#!/usr/bin/env python3
"""The staff meeting handout (two A4 pages) and the slide pictures on the page, from data/staff_pack.yaml:
    CHROME=/path/to/chrome python3 tools/staff_pack/handout.py [SLIDES.pdf]
    static/downloads/enhanced-myp/enhanced-myp-staff-handout.pdf
    static/img/enhanced-myp/slide-<n>.webp and handout-<n>.webp   (slides only when the PDF of the deck is given)
"""
import html, io, os, subprocess, sys, tempfile

import yaml
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = yaml.safe_load(open(ROOT + "/data/staff_pack.yaml", encoding="utf-8")); M = yaml.safe_load(open(ROOT + "/data/enhanced_myp.yaml", encoding="utf-8"))
PDF = ROOT + "/static/downloads/enhanced-myp/enhanced-myp-staff-handout.pdf"; IMG = ROOT + "/static/img/enhanced-myp"
e = lambda s: html.escape(s).replace("&#x27;", "’")
face = lambda n, w, f: "@font-face{font-family:'%s';font-weight:%s;src:url(file://%s/static/fonts/%s)}" % (n, w, ROOT, f)
TINT = ["#FFC93C", "#FF8FB4", "#7CC98F", "#7CC8F5", "#C2A8EF", "#F6AC80", "#FFE48A"]
CSS = face("AH", "400", "atkinson-hyperlegible-latin-400-normal.woff2") + face("AH", "700", "atkinson-hyperlegible-latin-700-normal.woff2") + face("Fr", "100 900", "fraunces-latin-wght-normal.woff2") + """
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:400 11pt/1.32 AH,sans-serif;color:#1F2A2E;-webkit-print-color-adjust:exact}
.pg{width:210mm;height:297mm;padding:12mm 14mm 0;position:relative;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}
h1{font:800 23pt/1.1 Fr,serif}h2{font:700 14pt/1.2 Fr,serif;margin:5.5mm 0 2.2mm}.k{font-weight:700;margin:1.2mm 0 0}
.tl{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:4.5mm}.tl div{border:.5mm solid #1F2A2E;border-radius:2mm;padding:2mm 2.6mm;background:var(--k)}.tl b{display:block;font-size:12.5pt}
table{width:100%;border-collapse:collapse}td,th{border:.35mm solid #1F2A2E;padding:1.5mm 2.4mm;text-align:left;vertical-align:middle}th{background:#1F2A2E;color:#fff}
.st td:first-child{width:39%;font-weight:700;background:color-mix(in srgb,var(--k) 45%,#fff)}
.ch td,.ch th{width:16.6%;text-align:center}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:5mm}.box{border:.5mm solid #1F2A2E;border-radius:2mm;padding:3mm 3.6mm}.box h2{margin:0 0 1.2mm}
.f{position:absolute;left:14mm;right:14mm;bottom:7mm;font-size:10pt;display:flex;justify-content:space-between;gap:6mm}
.sort td{height:12mm;font-size:12pt}.sort td+td,.sort th+th{width:21mm;text-align:center}.sort th{color:#1F2A2E;font-size:12pt}.sort th:first-child{background:#fff;border:0}.sq{display:inline-block;width:5.2mm;height:5.2mm;border:.5mm solid #1F2A2E;border-radius:1mm;vertical-align:middle}
.key{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:4mm 0}.key div{border:.5mm solid #1F2A2E;border-radius:2mm;background:var(--k);padding:2mm 3mm}.key b{display:block;font:700 14pt/1.2 Fr,serif}
.ln{border-bottom:.35mm solid #1F2A2E;height:9.5mm}.who{display:grid;grid-template-columns:2fr 1fr 1fr;gap:5mm;margin-top:1mm}.who p{font-weight:700}
"""
foot = '<p class="f"><span>Reported changes, not final. Not an IB document.</span><span>Free to copy (CC BY-SA) · learnlattice.org/enhanced-myp</span></p>'
now = '<div style="--k:#FFC93C"><b>Now</b>Teach and assess with today’s MYP</div>'
short = ["New guides published", "First teaching", "First eAssessment"]
dates = now + "".join('<div style="--k:%s"><b>%s</b>%s</div>' % (TINT[i + 1], d["label"], short[i]) for i, d in enumerate(M["dates"]))
stops = "".join('<tr style="--k:%s"><td>%s</td><td>%s</td></tr>' % (TINT[i], e(s["short"]), e(s["instead"])) for i, s in enumerate(D["stops"]))
CH = [("Statement of inquiry", "Central idea"), ("Global contexts", "MYP Themes"), ("Key and related concepts", "Specified concepts"), ("Four criteria", "Three criteria"), ("Service as action", "Community engagement")]
rows = "".join('<tr><td>%s</td>%s</tr>' % (e(c["t"]), '<td><span class="sq"></span></td>' * 3) for c in D["cards"])
PAGE = """<!doctype html><html lang="en"><meta charset="utf-8"><title>The Enhanced MYP: staff handout</title><style>%s</style>
<section class="pg"><h1>The Enhanced MYP on one page</h1><p class="k">Nothing changes in your lessons this year. The dates below are reported, not confirmed.</p><div class="tl">%s</div>
<h2>What is changing</h2><table class="ch"><thead><tr><th>Today</th>%s</tr></thead><tbody><tr><th>Reported for 2028</th>%s</tr></tbody></table>
<h2>What we can stop doing when it starts</h2><table class="st"><thead><tr><th>This is reported to go</th><th>Do this instead</th></tr></thead><tbody>%s</tbody></table>
<div class="two"><div class="box" style="background:#DDF3E2"><h2>What stays</h2><p>Teaching through concepts. Inquiry. ATL skills, taught on purpose. Interdisciplinary learning. The Personal Project.</p></div>
<div class="box" style="background:#FFE3EC"><h2>Not yet</h2><p>No new rubrics. No new unit planners. No MYP Themes on every unit. The final wording is not published.</p></div></div>
<p style="margin-top:4mm"><b>Where this comes from:</b> %s. Check the dates in the IB Transition Guide if you have a myIB login.</p>%s</section>
<section class="pg"><h1>Keep, change or wait?</h1><p class="k">Work in pairs. Tick one box for each job.</p>
<div class="key"><div style="--k:#A9DDB5"><b>Keep</b>We do it now, and it stays.</div><div style="--k:#FFDD80"><b>Change</b>We can start small this year.</div><div style="--k:#A9DBF8"><b>Wait</b>We leave it until the guides arrive.</div></div>
<table class="sort"><thead><tr><th></th><th style="background:#A9DDB5">Keep</th><th style="background:#FFDD80">Change</th><th style="background:#A9DBF8">Wait</th></tr></thead><tbody>%s</tbody></table>
<h2>Our one small step</h2><div class="who"><div><p>Unit</p><div class="ln"></div></div><div><p>Who</p><div class="ln"></div></div><div><p>By when</p><div class="ln"></div></div></div>
<p style="margin-top:3.5mm;font-weight:700">Our draft central idea</p><div class="ln"></div><div class="ln"></div>%s</section></html>""" % (CSS, dates, "".join("<td>%s</td>" % a for a, _ in CH), "".join('<td style="background:%s"><b>%s</b></td>' % (TINT[i], b) for i, (_, b) in enumerate(CH)), stops, " and ".join(e(s["name"]) for s in D["sources"].values()), foot, rows, foot)


def webp(png, name, w):
    im = Image.open(io.BytesIO(png)).convert("RGB"); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save("%s/%s.webp" % (IMG, name), quality=84, method=6)


def pages(pdf):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["pdftoppm", "-r", "110", "-png", pdf, t + "/p"], check=True)
        return [open(t + "/" + f, "rb").read() for f in sorted(os.listdir(t))]


os.makedirs(IMG, exist_ok=True)
with sync_playwright() as p:
    pg = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome")).new_page()
    f = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8"); f.write(PAGE); f.close()
    pg.goto("file://" + f.name); pg.evaluate("document.fonts.ready"); pg.emulate_media(media="print")
    gap = pg.evaluate("[...document.querySelectorAll('.pg')].map(s=>{const f=s.querySelector('.f').getBoundingClientRect().top;return Math.round(f-Math.max(...[...s.children].filter(c=>!c.matches('.f')).map(c=>c.getBoundingClientRect().bottom)))})")
    assert min(gap) > 4, "a page is too full: %s" % gap
    pg.pdf(path=PDF, prefer_css_page_size=True, print_background=True, tagged=True)
P = pages(PDF); assert len(P) == 2, len(P)
for i, x in enumerate(P):
    webp(x, "handout-%d" % (i + 1), 560)
if len(sys.argv) > 1:
    for n, x in enumerate(pages(sys.argv[1]), 1):
        if n in (1, 3, 4, 6):
            webp(x, "slide-%d" % n, 720)
print("handout: 2 pages, free space (px)", gap, os.path.getsize(PDF) // 1024, "KB")
