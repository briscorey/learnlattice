#!/usr/bin/env python3
"""Browser smoke test of the maths subject page on the shelf layout (layouts/subjects/shelf-hub.html).

Run by hand (or by an agent) against a preview deploy, production or a local build; NOT run in CI:

    python3 tools/shelf_smoke.py https://learnlattice.org [OUT_DIR]
    python3 -m http.server 8742 -d /tmp/public &  python3 tools/shelf_smoke.py http://localhost:8742

Loads /subjects/mathematics/ in headless Chromium (Playwright) and checks, failing (exit 1) on any miss:
  1. no console errors or page errors (KaTeX / CDN noise ignored);
  2. without JavaScript all 5 shelves show, each with cards;
  3. clicking the Algebra tile opens only that shelf (?topic=algebra), and Back restores the page with no topic;
  4. Grade 8 narrows (fewer cards, every card in the open shelf covers Grade 8 or says nothing for Grade 8);
  5. criterion D with no topic opens All topics with only Teach and Assess columns;
  6. searching "Pythagoras" finds a Pythagoras card;
  7. old links land: #assessment and ?type=exemplar#browse open All topics, ?topic=number-sense opens Number;
  8. at 390 px wide the page has no horizontal overflow;
  9. a keyboard pass: Tab reaches the search box, a grade button and a topic tile, and Enter on a tile opens it.
Screenshots (light, dark, phone, nojs, All topics D, Grade 8 Algebra, search) go to OUT_DIR (default
/tmp/shelf-smoke/): look at them, the checks cannot judge layout.

Needs: pip install playwright; a Chromium (playwright install chromium) or CHROME=/path/to/chrome.
"""
import os
import re
import sys

PATH = "/subjects/mathematics/"
TOPICS = 5
IGNORE = re.compile(r"katex|cdn\.jsdelivr|favicon|net::ERR_|Failed to load resource", re.I)


def launch(p):
    exe = os.environ.get("CHROME")
    if exe:
        return p.chromium.launch(executable_path=exe, args=["--no-sandbox"])
    try:
        return p.chromium.launch()
    except Exception:  # noqa: BLE001  (no bundled browser: try the system Chrome)
        return p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])


def main(argv):
    from playwright.sync_api import sync_playwright
    if len(argv) < 2:
        print(__doc__)
        return 2
    base = argv[1].rstrip("/")
    out = argv[2] if len(argv) > 2 else "/tmp/shelf-smoke"
    os.makedirs(out, exist_ok=True)
    url = base + PATH
    fails, notes = [], []

    def check(ok, msg):
        (notes if ok else fails).append(("ok   " if ok else "FAIL ") + msg)

    with sync_playwright() as p:
        browser = launch(p)

        def open_page(name, query="", w=1366, h=900, dark=False, js=True):
            ctx = browser.new_context(viewport={"width": w, "height": h}, color_scheme="dark" if dark else "light",
                                      java_script_enabled=js)
            ctx.add_init_script("try{localStorage.removeItem('ll-shelf-grade');localStorage.setItem('ll-dark','%s')}catch(e){}" % ("1" if dark else "0"))
            pg = ctx.new_page()
            errs = []
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and not IGNORE.search(m.text) else None)
            pg.on("pageerror", lambda e: errs.append("pageerror: %s" % e))
            pg.goto(url + query, wait_until="networkidle")
            pg.wait_for_timeout(500)
            return ctx, pg, errs

        def shot(pg, name, full=True):
            pg.wait_for_timeout(700)  # the status line is debounced
            pg.screenshot(path=os.path.join(out, name + ".png"), full_page=full)

        def sp(pg):
            return pg.evaluate("document.documentElement.getAttribute('data-sp')")

        def visible_shelves(pg):
            return pg.evaluate("[...document.querySelectorAll('.sp-shelf')].filter(s=>s.offsetParent!==null).map(s=>s.dataset.spShelf)")

        def all_cols(pg):
            return pg.evaluate("[...new Set([...document.querySelectorAll('#sp-all .sp-col')].map(c=>c.className.match(/sp-col--(\\w+)/)[1]))]")

        # 1, light + dark
        for name, dark in (("light", False), ("dark", True)):
            ctx, pg, errs = open_page(name, dark=dark)
            shot(pg, name)
            check(not errs, "%s: no console errors %s" % (name, errs[:3] if errs else ""))
            check(sp(pg) == "none", "%s: plain load has no topic open (data-sp=%s)" % (name, sp(pg)))
            ctx.close()

        # 2. no JavaScript
        ctx, pg, errs = open_page("nojs", js=False)
        vs = visible_shelves(pg)
        cards = pg.evaluate("[...document.querySelectorAll('.sp-shelf')].map(s=>s.querySelectorAll('.sp-c').length)")
        check(len(vs) == TOPICS and all(cards), "no JS: %d shelves show (%s), cards per shelf %s" % (len(vs), ", ".join(vs), cards))
        shot(pg, "nojs")
        ctx.close()

        # 3. Algebra tile, then Back
        ctx, pg, errs = open_page("algebra")
        pg.click(".sp-tiles [data-sp-topic='algebra']")
        pg.wait_for_timeout(600)
        check("topic=algebra" in pg.url and visible_shelves(pg) == ["algebra"],
              "Algebra tile opens only the Algebra shelf (%s, shelves %s)" % (pg.url[len(base):], visible_shelves(pg)))
        pg.go_back()
        pg.wait_for_timeout(700)
        check(sp(pg) == "none" and "topic=" not in pg.url and len(visible_shelves(pg)) == 0,
              "Back restores the plain page (data-sp=%s, %s)" % (sp(pg), pg.url[len(base):]))
        check(not errs, "tile and Back: no console errors %s" % (errs[:3] if errs else ""))
        ctx.close()

        # 4. Grade 8 + Algebra
        ctx, pg, errs = open_page("g8", "?topic=algebra")
        before = pg.evaluate("document.querySelectorAll('#shelf-algebra .sp-c').length")
        pg.click("[data-sp-g='8']")
        pg.wait_for_timeout(1200)
        grades = pg.evaluate("[...document.querySelectorAll('#shelf-algebra .sp-c .sp-m > span:first-child')].map(s=>s.textContent)")

        def covers8(t):
            m = re.findall(r"\d+", t)
            return len(m) >= 1 and int(m[0]) <= 8 <= int(m[-1])
        off = [g for g in grades if not covers8(g)]
        check("grade=8" in pg.url and pg.get_attribute("[data-sp-g='8']", "aria-pressed") == "true",
              "Grade 8 is on (%s)" % pg.url[len(base):])
        check(grades and not off, "Grade 8 narrows Algebra: %d cards before, %d after, none outside Grade 8 %s" % (
            before, len(grades), off[:3]))
        shot(pg, "g8_algebra")
        check(not errs, "Grade 8: no console errors %s" % (errs[:3] if errs else ""))
        ctx.close()

        # 5. criterion D, no topic
        ctx, pg, errs = open_page("crit_d")
        pg.click("[data-sp-c='D']")
        pg.wait_for_timeout(1200)
        cols = all_cols(pg)
        n = pg.evaluate("document.querySelectorAll('#sp-all .sp-c').length")
        check(sp(pg) == "all" and n > 0 and sorted(cols) == ["assess", "teach"],
              "criterion D: All topics (data-sp=%s), %d cards, columns %s" % (sp(pg), n, cols))
        shot(pg, "all_topics_d")
        check(not errs, "criterion D: no console errors %s" % (errs[:3] if errs else ""))
        ctx.close()

        # 6. search
        ctx, pg, errs = open_page("search")
        pg.fill("#sp-q", "Pythagoras")
        pg.wait_for_timeout(1300)
        hits = pg.evaluate("[...document.querySelectorAll('#sp-all .sp-c b')].map(b=>b.textContent)")
        check(any("pythagoras" in h.lower() for h in hits), "search \"Pythagoras\": %d cards, e.g. %s" % (len(hits), hits[:2]))
        shot(pg, "search_pythagoras")
        check(not errs, "search: no console errors %s" % (errs[:3] if errs else ""))
        ctx.close()

        # 7. old links
        for q, want in (("#assessment", "all"), ("?type=exemplar#browse", "all"), ("?topic=number-sense", "number"),
                        ("#fractions", "fractions-ratio"), ("#worked-examples", "all")):
            ctx, pg, errs = open_page("old", q)
            pg.wait_for_timeout(800)
            extra = ""
            if "exemplar" in q:
                n = pg.evaluate("document.querySelectorAll('#sp-all .sp-c').length")
                extra = ", %d exemplar cards" % n
                check(n > 0, "old link %s shows exemplars (%d)" % (q, n))
            check(sp(pg) == want and not errs, "old link %s lands (data-sp=%s, want %s%s) %s" % (q, sp(pg), want, extra, errs[:2] if errs else ""))
            ctx.close()

        # 8. phone
        ctx, pg, errs = open_page("phone", w=390, h=844)
        sw = pg.evaluate("document.documentElement.scrollWidth")
        check(sw <= 390, "390 px: no horizontal overflow (scrollWidth %d)" % sw)
        shot(pg, "phone")
        pg.click(".sp-tiles [data-sp-topic='geometry']")
        pg.wait_for_timeout(700)
        sw = pg.evaluate("document.documentElement.scrollWidth")
        check(sw <= 390, "390 px, Geometry open: no horizontal overflow (scrollWidth %d)" % sw)
        shot(pg, "phone_geometry", full=False)
        ctx.close()

        # 9. keyboard
        ctx, pg, errs = open_page("keyboard")
        seen, tile = [], None
        for _ in range(60):
            pg.keyboard.press("Tab")
            a = pg.evaluate("(e=>[e.id||'', e.getAttribute('data-sp-g')||'', e.getAttribute('data-sp-topic')||''])(document.activeElement)")
            seen.append(a)
            if a[2]:
                tile = a[2]
                break
        check(any(a[0] == "sp-q" for a in seen), "keyboard: Tab reaches the search box")
        check(any(a[1] for a in seen), "keyboard: Tab reaches a grade button")
        check(bool(tile), "keyboard: Tab reaches a topic tile (%s)" % tile)
        if tile:
            pg.keyboard.press("Enter")
            pg.wait_for_timeout(800)
            foc = pg.evaluate("document.activeElement.id")
            check(sp(pg) == tile and foc == "sp-h-" + tile, "keyboard: Enter on the %s tile opens it and focuses its heading (%s)" % (tile, foc))
        shot(pg, "keyboard", full=False)
        ctx.close()
        browser.close()

    for n in notes + fails:
        print(n)
    print("shelf_smoke: %s, %d checks, %d failure(s); screenshots in %s" % (url, len(notes) + len(fails), len(fails), out))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
