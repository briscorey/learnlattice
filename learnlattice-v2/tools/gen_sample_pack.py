#!/usr/bin/env python3
"""Build the free "Algebra starter pack" PDF from the REAL worksheet engine, so it can be regenerated.

  static/downloads/worksheets/algebra-starter-pack.pdf   the pack (cover, Bronze, Silver and Gold sheets,
                                                          answer keys, worked solutions)
  data/worksheets_sample_pack.json                        sidecar: source hash, seeds, every question and
                                                          answer, page count, PDF size and SHA-256

How: build the site with Hugo, serve it locally, open the expanding brackets generator in Chrome
(Playwright) with a fixed seed for each level, let the engine fill its own print view (#ws-print-root,
the same HTML a teacher gets from the Print button), then print cover + sheets + keys + solutions with
page.pdf(). Nothing is typed by hand: every question and answer comes from static/js/worksheets/*.

Up to date? The source hash is SHA-256 over engine.js, expanding-brackets.js and this script. It is
stored in the sidecar and in the PDF's metadata (/LLSourceHash). `--check` (and tools/check_built.py)
fails when the engine, the skill or this script changed after the PDF was made, or when the PDF file
is not the one the sidecar describes; tests/worksheets.test.js regenerates every sheet from its seed
and compares it with the sidecar. Stale? Run:  python3 tools/gen_sample_pack.py

Usage:
  python3 tools/gen_sample_pack.py            build (needs Hugo, Playwright for Python, Chrome, pypdf)
  python3 tools/gen_sample_pack.py --check    verify only (needs nothing but Python)
Environment: HUGO (default: hugo on PATH, else /tmp/hugo), CHROME (default /usr/bin/google-chrome if present).
"""
import argparse
import functools
import hashlib
import http.server
import io
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PDF_URL = "/downloads/worksheets/algebra-starter-pack.pdf"
PDF = os.path.join(ROOT, "static", PDF_URL.strip("/"))
SIDECAR = os.path.join(ROOT, "data", "worksheets_sample_pack.json")
SOURCES = ["static/js/worksheets/engine.js", "static/js/worksheets/expanding-brackets.js", "tools/gen_sample_pack.py"]
PAGE = "/worksheets/algebra/expanding-brackets/"

# The pack: one seed for all three levels, so the sheet codes are EXPAND-B12-A, EXPAND-S12-A, EXPAND-G12-A.
# Type a code into the generator to rebuild that sheet. Change the seed only for a better mix of questions.
PACK = {"skill": "expanding-brackets", "seed": "EXPAND", "n": 12, "levels": ["bronze", "silver", "gold"], "paper": "a4"}
TITLE = "Algebra starter pack: Expanding brackets"


def source_hash(root=ROOT):
    h = hashlib.sha256()
    for rel in SOURCES:
        with open(os.path.join(root, rel), "rb") as f:
            h.update(rel.encode() + b"\0" + f.read().replace(b"\r\n", b"\n") + b"\0")
    return h.hexdigest()


def file_sha256(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def check(root=ROOT):
    """Problems with the pack (empty list = up to date). Needs only the standard library."""
    side = os.path.join(root, "data", "worksheets_sample_pack.json")
    pdf = os.path.join(root, "static", PDF_URL.strip("/"))
    out = []
    if not os.path.exists(pdf):
        return ["sample pack %s is missing: run python3 tools/gen_sample_pack.py" % PDF_URL]
    if not os.path.exists(side):
        return ["sample pack sidecar data/worksheets_sample_pack.json is missing: run python3 tools/gen_sample_pack.py"]
    with open(side, encoding="utf-8") as f:
        meta = json.load(f)
    now = source_hash(root)
    if meta.get("source_hash") != now:
        out.append("sample pack %s is out of date: the worksheet engine, the skill or tools/gen_sample_pack.py changed "
                   "since it was built. Run: python3 tools/gen_sample_pack.py" % PDF_URL)
    if meta.get("pdf_sha256") != file_sha256(pdf):
        out.append("sample pack %s is not the file described in data/worksheets_sample_pack.json (edited by hand?). "
                   "Run: python3 tools/gen_sample_pack.py" % PDF_URL)
    with open(pdf, "rb") as f:
        raw = f.read()
    m = re.search(rb"/LLSourceHash\s*\((\w+)\)", raw)
    if not m or m.group(1).decode() != meta.get("source_hash"):
        out.append("sample pack %s has no /LLSourceHash metadata matching its sidecar" % PDF_URL)
    if meta.get("pack") != PACK:
        out.append("sample pack sidecar was built with %s but tools/gen_sample_pack.py now says %s" % (meta.get("pack"), PACK))
    codes = [s.get("code") for s in meta.get("sheets", [])]
    want = ["%s-%s%d-A" % (PACK["seed"], lv[0].upper(), PACK["n"]) for lv in PACK["levels"]]
    if codes != want:
        out.append("sample pack sheets are %s, expected %s" % (codes, want))
    for s in meta.get("sheets", []):
        if len(s.get("questions", [])) != PACK["n"]:
            out.append("sample pack sheet %s has %d questions, expected %d" % (s.get("code"), len(s.get("questions", [])), PACK["n"]))
    return out


# ── building ────────────────────────────────────────────────────────────────
PACK_CSS = r"""
@page{size:A4;margin:12mm 13mm}
#ws-print-root .pk-cover{height:268mm;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;gap:6mm;break-after:page;page-break-after:always;
  font-family:'Atkinson Hyperlegible',Arial,sans-serif;color:#1F2A2E;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pk-band{position:relative;overflow:hidden;border-radius:7mm;padding:11mm 11mm 10mm;color:#fff;
  background:radial-gradient(circle at 92% 8%,rgba(255,255,255,.22),transparent 34%),radial-gradient(circle at 6% 110%,rgba(192,24,106,.55),transparent 48%),
  linear-gradient(125deg,#1F6FB2 0%,#7B3FBF 52%,#C0186A 100%)}
.pk-band .pk-kick{display:inline-block;font:700 9pt/1 'Atkinson Hyperlegible',sans-serif;letter-spacing:.12em;text-transform:uppercase;
  background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);padding:2.2mm 3.4mm;border-radius:99px;margin:0 0 6mm}
.pk-band h1{font:700 34pt/1.02 'Fraunces',Georgia,serif;letter-spacing:-.02em;margin:0 0 3mm}
.pk-band h1 span{display:block;font-size:20pt;font-weight:600;opacity:.92;margin-top:2.5mm}
.pk-band p{font-size:12.5pt;line-height:1.45;margin:0;max-width:150mm;opacity:.95}
.pk-sym{position:absolute;right:10mm;top:7mm;font:italic 600 46pt/1 'Fraunces',serif;opacity:.16;letter-spacing:4mm}
.pk-levels{display:grid;grid-template-columns:repeat(3,1fr);gap:4.5mm}
.pk-lv{border-radius:5mm;padding:4.5mm 5mm;border:.6mm solid var(--c);background:var(--w);border-top:3mm solid var(--c)}
.pk-lv b{display:block;font:700 15pt/1.1 'Fraunces',serif;color:var(--c)}
.pk-lv small{display:block;font-size:9.5pt;line-height:1.35;color:#3d474a;margin:1.2mm 0 2.5mm}
.pk-lv .ws-m{font-size:13pt;color:#1F2A2E}
.pk-lv .pk-code{display:block;margin-top:2.5mm;font:700 8.5pt/1.3 'Atkinson Hyperlegible',sans-serif;letter-spacing:.03em;color:#5C6366;white-space:nowrap}
.pk-bronze{--c:#B4570C;--w:#FBEBDC}.pk-silver{--c:#52637A;--w:#E8EDF3}.pk-gold{--c:#A16207;--w:#FDF3C4}
.pk-cols{display:grid;grid-template-columns:1.05fr 1fr;gap:6mm}
.pk-box{border-radius:5mm;padding:5mm 6mm;background:#F6F8F7;border:.3mm solid #E2E8E4}
.pk-box h2{font:700 14pt/1.1 'Fraunces',serif;margin:0 0 3mm;color:#5B2A99}
.pk-box ol,.pk-box ul{margin:0;padding-left:5mm;font-size:10.5pt;line-height:1.5}
.pk-box li{margin:0 0 1.2mm}
.pk-box p{font-size:10.5pt;line-height:1.5;margin:0 0 2mm}
.pk-box.pk-try{background:#DFF3E6;border-color:#9fd3b2}
.pk-box.pk-try h2{color:#2E7A4C}
.pk-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:6mm;font-size:9pt;color:#5C6366;border-top:.3mm solid #D5DCDD;padding-top:3mm}
.pk-foot b{font:700 12pt/1 'Fraunces',serif;color:#7B3FBF}
#ws-print-root .pk-keys .ws-sh-head~.ws-sh-head{margin-top:9mm}
"""


def cover_html(sheets):
    def esc(s):
        return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    blurb = {"bronze": "a(x + b) with positive whole numbers", "silver": "Negatives and subtraction",
             "gold": "A letter outside, then expand and simplify"}
    lv = "".join(
        '<div class="pk-lv pk-%s"><b>%s</b><small>%s</small>%s<span class="pk-code">Sheet code %s</span></div>'
        % (s["level"], s["level"].title(), blurb[s["level"]], s["questions"][0]["html"], esc(s["code"])) for s in sheets)
    return (
        '<section class="pk-cover">'
        '<div class="pk-band"><span class="pk-kick">Free · printable · answers computed by code</span>'
        '<h1>Algebra starter pack<span>Expanding single brackets</span></h1>'
        '<p>Three worksheets of 12 questions at Bronze, Silver and Gold, with an answer key for each and '
        'step-by-step worked solutions. Ready for Grades 7 and 8 (MYP Years 2 and 3, GCSE, Common Core 7.EE.A.1).</p>'
        '<span class="pk-sym" aria-hidden="true">x(+)</span></div>'
        '<div class="pk-levels">%s</div>'
        '<div class="pk-cols">'
        '<div class="pk-box"><h2>Inside this pack</h2><ol>'
        '<li>Bronze worksheet (12 questions)</li><li>Silver worksheet (12 questions)</li><li>Gold worksheet (12 questions)</li>'
        '<li>Answer keys for all three levels, on one page</li><li>Worked solutions, Bronze</li>'
        '<li>Worked solutions, Silver</li><li>Worked solutions, Gold</li></ol></div>'
        '<div class="pk-box"><h2>How to use it</h2><ul>'
        '<li>Start everyone on Bronze or Silver; move on after 10 out of 12.</li>'
        '<li>Hand out the worked solutions for self-marking: students find the first step that went wrong.</li>'
        '<li>The habit worth teaching: check every expansion by putting in a number, such as x = 2.</li></ul></div>'
        '</div>'
        '<div class="pk-box pk-try"><h2>Want more sheets like these?</h2>'
        '<p>The free generator at <b>learnlattice.org/worksheets</b> makes a new sheet every click, with up to four '
        'versions so neighbours cannot copy, and an online mode that marks as students type. Type a sheet code from '
        'this pack into the generator to print that sheet again.</p></div>'
        '<div class="pk-foot"><span><b>LearnLattice</b><br>Free MYP maths and science resources by a classroom teacher.</span>'
        '<span>Free to print, copy and share.<br>Licensed CC BY-SA 4.0, like everything on LearnLattice.</span></div>'
        '</section>' % lv)


def build(hugo, chrome, keep=None):
    from playwright.sync_api import sync_playwright
    from pypdf import PdfReader, PdfWriter

    tmp = keep or tempfile.mkdtemp(prefix="ll-pack-")
    pub = os.path.join(tmp, "public")
    print("gen_sample_pack: building the site with %s ..." % hugo)
    subprocess.run([hugo, "--quiet", "-d", pub], cwd=ROOT, check=True)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=pub)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d" % httpd.server_address[1]
    sheets, parts = [], {"sheet": [], "key": [], "solutions": []}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 1600})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            for lv in PACK["levels"]:
                page.goto("%s%s?seed=%s&level=%s&n=%d&v=1&paper=%s" % (base, PAGE, PACK["seed"], lv, PACK["n"], PACK["paper"]))
                page.wait_for_selector("[data-ws-app].is-ready")
                page.evaluate("document.fonts.ready")
                page.uncheck("[name=key]")
                for view in ("sheet", "key", "solutions"):
                    page.click('[data-view-btn][value="%s"]' % view)
                    page.evaluate("dispatchEvent(new Event('beforeprint'))")
                    parts[view].append(page.inner_html("#ws-print-root"))
                data = page.evaluate("""s => { const sk = LLWS.skills[s.skill];
                    const sh = LLWS.sheet(sk, {seed: s.seed, level: s.level, n: s.n, ver: 'A'});
                    return {code: sh.code, level: sh.level, questions: sh.questions.map(q => ({q: q.text, a: q.answerText, html: q.html}))}; }""",
                                     {"skill": PACK["skill"], "seed": PACK["seed"], "level": lv, "n": PACK["n"]})
                sheets.append(data)
            if errors:
                raise SystemExit("gen_sample_pack: page errors: %s" % errors)
            # all three answer keys on one page
            keys = "".join(re.sub(r'^\s*<article class="ws-sheet ws-keysheet">|</article>\s*$', "", k) for k in parts["key"])
            body = (cover_html(sheets) + "".join(parts["sheet"]) +
                    '<article class="ws-sheet ws-keysheet pk-keys">%s</article>' % keys + "".join(parts["solutions"]))
            # page.pdf() fires beforeprint, and the engine rebuilds #ws-print-root from its own state: a listener
            # added after the engine's runs after it and puts the composed pack back, so the pack is printed.
            page.evaluate("""([html, css]) => {
                const put = () => { document.getElementById('ws-print-root').innerHTML = html; };
                addEventListener('beforeprint', put); put();
                const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
                document.documentElement.classList.remove('dark'); }""", [body, PACK_CSS])
            page.emulate_media(media="print", color_scheme="light")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(300)
            pdf_bytes = page.pdf(prefer_css_page_size=True, print_background=True)
            browser.close()
    finally:
        httpd.shutdown()
        if not keep:
            shutil.rmtree(tmp, ignore_errors=True)

    sh = source_hash()
    reader = PdfReader(io.BytesIO(pdf_bytes))
    writer = PdfWriter(clone_from=reader)
    writer.add_metadata({
        "/Title": TITLE, "/Author": "LearnLattice (learnlattice.org)", "/Subject":
        "Free expanding brackets worksheets: Bronze, Silver and Gold, with answer keys and worked solutions",
        "/Keywords": "expanding brackets, algebra, worksheet, answer key, MYP, GCSE, " + ", ".join(s["code"] for s in sheets),
        "/Creator": "tools/gen_sample_pack.py (LearnLattice worksheet engine)", "/LLSourceHash": sh})
    writer.compress_identical_objects()
    os.makedirs(os.path.dirname(PDF), exist_ok=True)
    with open(PDF, "wb") as f:
        writer.write(f)
    for s in sheets:
        for q in s["questions"]:
            q.pop("html", None)
    meta = {
        "_note": "Generated by tools/gen_sample_pack.py. Do not edit: run the script to rebuild the PDF and this file.",
        "title": TITLE, "file": PDF_URL, "pack": PACK, "source_hash": sh, "sources": SOURCES,
        "pages": len(reader.pages), "bytes": os.path.getsize(PDF), "pdf_sha256": file_sha256(PDF), "sheets": sheets,
    }
    with open(SIDECAR, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("gen_sample_pack: wrote %s (%d pages, %d KB) and data/worksheets_sample_pack.json" % (PDF_URL, meta["pages"], meta["bytes"] // 1024))


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="verify the PDF is current; build nothing")
    ap.add_argument("--keep", help="build in this directory and keep it (debugging)")
    a = ap.parse_args(argv)
    if a.check:
        probs = check()
        for p in probs:
            print("FAIL " + p)
        print("gen_sample_pack --check: %d problem(s)" % len(probs))
        return 1 if probs else 0
    hugo = os.environ.get("HUGO") or shutil.which("hugo") or ("/tmp/hugo" if os.path.exists("/tmp/hugo") else None)
    if not hugo:
        sys.exit("gen_sample_pack: Hugo not found (set HUGO=/path/to/hugo)")
    chrome = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
    build(hugo, chrome, a.keep)
    probs = check()
    for p in probs:
        print("FAIL " + p)
    return 1 if probs else 0


if __name__ == "__main__":
    sys.exit(main())
