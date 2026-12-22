#!/usr/bin/env python3
"""Browser smoke test of a subject page on the shelf layout (layouts/subjects/shelf-hub.html): maths or science.

Run by hand (or by an agent) against a preview deploy, production or a local build; NOT run in CI:

    python3 tools/shelf_smoke.py https://learnlattice.org [OUT_DIR] [--subject mathematics|science]
    python3 -m http.server 8742 -d /tmp/public &  python3 tools/shelf_smoke.py http://localhost:8742 --subject science

Loads the subject page (default /subjects/mathematics/) in headless Chromium (Playwright) and checks, failing
(exit 1) on any miss (the topic, grade, criterion and search words per subject are in SUBJECTS below):
  1. no console errors or page errors (KaTeX / CDN noise ignored);
  2. without JavaScript every shelf shows, each with cards;
  3. clicking a tile (Algebra / Chemistry) opens only that shelf (?topic=), and Back restores the page with no topic;
  4. Grade 8 narrows (fewer cards, every card in the open shelf covers Grade 8 or says nothing for Grade 8);
  5. one criterion (maths D, science C) with no topic opens All topics with only Teach and Assess columns, and every
     card there carries that criterion;
  6. searches find what they should (maths "Pythagoras"; science "forces", and "lab report" shows the marked lab
     report as a card or in the "Also see" line);
  7. old links land (maths #assessment, ?type=exemplar#browse, ?topic=number-sense, #fractions, #worked-examples;
     science #worksheets, #labs, #assessment, #physics, ?topic=physics, and #browse-by-discipline opens the
     About text);
  8. at 390 px wide the page has no horizontal overflow, also with a topic open;
  9. a keyboard pass: Tab reaches the search box, a grade button and a topic tile, and Enter on a tile opens it.
Screenshots (light, dark, phone, nojs, All topics by criterion, Grade 8 + a topic, search) go to OUT_DIR (default
/tmp/shelf-smoke/<subject>/): look at them, the checks cannot judge layout.

Needs: pip install playwright; a Chromium (playwright install chromium) or CHROME=/path/to/chrome.
"""
import os
import re
import sys

SUBJECTS = {
    "mathematics": dict(
        path="/subjects/mathematics/", topics=5, tile="algebra", g8="algebra", crit="D", phone="geometry",
        searches=[("Pythagoras", r"pythagoras", "b")],
        old=[("#assessment", "all"), ("?type=exemplar#browse", "all"), ("?topic=number-sense", "number"),
             ("#fractions", "fractions-ratio"), ("#worked-examples", "all")],
        exemplars="?type=exemplar#browse", about=None),
    "science": dict(
        path="/subjects/science/", topics=4, tile="chemistry", g8="physics", crit="C", phone="biology",
        searches=[("forces", r"force", "b"), ("lab report", r"lab-report", "href")],
        old=[("#worksheets", "all"), ("#labs", "all"), ("#assessment", "all"), ("#physics", "physics"),
             ("?topic=physics", "physics")],
        exemplars=None, about="#browse-by-discipline"),
}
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
    argv = list(argv)
    subject = "mathematics"
    if "--subject" in argv:
        i = argv.index("--subject")
        subject = argv[i + 1] if i + 1 < len(argv) else ""
        del argv[i:i + 2]
    if len(argv) < 2 or subject not in SUBJECTS:
        print(__doc__)
        return 2
    C = SUBJECTS[subject]
    TOPICS = C["topics"]
    base = argv[1].rstrip("/")
    out = argv[2] if len(argv) > 2 else os.path.join("/tmp/shelf-smoke", subject)
    os.makedirs(out, exist_ok=True)
    url = base + C["path"]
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

        # 3. a tile, then Back
        T = C["tile"]
        ctx, pg, errs = open_page("tile")
        plain = visible_shelves(pg)
        pg.click(".sp-tiles [data-sp-topic='%s']" % T)
        pg.wait_for_timeout(600)
        check("topic=" + T in pg.url and visible_shelves(pg) == [T],
              "%s tile opens only its shelf (%s, shelves %s)" % (T, pg.url[len(base):], visible_shelves(pg)))
        pg.go_back()
        pg.wait_for_timeout(700)
        check(sp(pg) == "none" and "topic=" not in pg.url and visible_shelves(pg) == plain,
              "Back restores the plain page (data-sp=%s, %s, shelves %s)" % (sp(pg), pg.url[len(base):], visible_shelves(pg)))
        check(not errs, "tile and Back: no console errors %s" % (errs[:3] if errs else ""))
        ctx.close()

        # 4. Grade 8 + a topic
        G = C["g8"]
        ctx, pg, errs = open_page("g8", "?topic=" + G)
        before = pg.evaluate("document.querySelectorAll('#shelf-%s .sp-c').length" % G)
        pg.click("[data-sp-g='8']")
        pg.wait_for_timeout(1200)
        grades = pg.evaluate("[...document.querySelectorAll('#shelf-%s .sp-c .sp-m > span:first-child')].map(s=>s.textContent)" % G)

        def covers8(t):
            m = re.findall(r"\d+", t)
            return len(m) >= 1 and int(m[0]) <= 8 <= int(m[-1])
        off = [g for g in grades if not covers8(g)]
        check("grade=8" in pg.url and pg.get_attribute("[data-sp-g='8']", "aria-pressed") == "true",
              "Grade 8 is on (%s)" % pg.url[len(base):])
        check(grades and not off, "Grade 8 narrows %s: %d cards before, %d after, none outside Grade 8 %s" % (
            G, before, len(grades), off[:3]))
        shot(pg, "g8_" + G)
        check(not errs, "Grade 8: no console errors %s" % (errs[:3] if errs else ""))
        ctx.close()

        # 5. one criterion, no topic
        K = C["crit"]
        ctx, pg, errs = open_page("crit")
        pg.click("[data-sp-c='%s']" % K)
        pg.wait_for_timeout(1200)
        cols = all_cols(pg)
        n = pg.evaluate("document.querySelectorAll('#sp-all .sp-c').length")
        bad = pg.evaluate("[...document.querySelectorAll('#sp-all .sp-c')].filter(a=>!(a.querySelector('.sp-cr')||{textContent:''}).textContent.includes('%s')).length" % K)
        check(sp(pg) == "all" and n > 0 and sorted(cols) == ["assess", "teach"] and not bad,
              "criterion %s: All topics (data-sp=%s), %d cards (%d without %s), columns %s" % (K, sp(pg), n, bad, K, cols))
        shot(pg, "all_topics_" + K.lower())
        check(not errs, "criterion %s: no console errors %s" % (K, errs[:3] if errs else ""))
        ctx.close()

        # 6. search
        for word, want, where in C["searches"]:
            ctx, pg, errs = open_page("search")
            pg.fill("#sp-q", word)
            pg.wait_for_timeout(1300)
            if where == "href":
                # cards and the "Also see" link line (an alias word such as "lab report" links the marked example)
                hits = pg.evaluate("[...document.querySelectorAll('#sp-all .sp-c, #sp-all [data-sp-links] a')].map(a=>a.getAttribute('href'))")
            else:
                hits = pg.evaluate("[...document.querySelectorAll('#sp-all .sp-c b')].map(b=>b.textContent)")
            check(any(re.search(want, h, re.I) for h in hits), "search \"%s\": %d cards, e.g. %s" % (word, len(hits), hits[:2]))
            # tiles with nothing for this search say "No matches" and are dimmed, but stay working links
            tl = pg.evaluate("[...document.querySelectorAll('.sp-tiles [data-sp-topic]')].map(t=>[t.dataset.spTopic,t.querySelector('[data-sp-n]').textContent,t.classList.contains('sp-tile--none'),t.tagName==='A'&&!!t.getAttribute('href')&&!t.hasAttribute('aria-disabled'),getComputedStyle(t).opacity])")
            none = [t for t in tl if t[1] == "No matches"]
            check(not any(re.match(r"0 match", t[1]) for t in tl) and all(t[2] and t[3] and float(t[4]) < 1 for t in none)
                  and not any(t[2] for t in tl if t[1] != "No matches"),
                  "search \"%s\": tile counts %s, %d dimmed (\"No matches\", still links)" % (word, [t[1] for t in tl], len(none)))
            shot(pg, "search_" + re.sub(r"\W+", "_", word.lower()))
            check(not errs, "search %s: no console errors %s" % (word, errs[:3] if errs else ""))
            ctx.close()

        # 7. old links
        for q, want in C["old"]:
            ctx, pg, errs = open_page("old", q)
            pg.wait_for_timeout(800)
            extra = ""
            if q == C["exemplars"]:
                n = pg.evaluate("document.querySelectorAll('#sp-all .sp-c').length")
                extra = ", %d exemplar cards" % n
                check(n > 0, "old link %s shows exemplars (%d)" % (q, n))
            check(sp(pg) == want and not errs, "old link %s lands (data-sp=%s, want %s%s) %s" % (q, sp(pg), want, extra, errs[:2] if errs else ""))
            ctx.close()

        if C["about"]:
            ctx, pg, errs = open_page("about", C["about"])
            pg.wait_for_timeout(800)
            ok = pg.evaluate("(e=>!!e&&!!e.closest('details')&&e.closest('details').open&&e.getBoundingClientRect().top<innerHeight)(document.getElementById('%s'))" % C["about"][1:])
            check(ok and not errs, "old link %s opens the About text at that heading %s" % (C["about"], errs[:2] if errs else ""))
            ctx.close()

        # 8. phone
        ctx, pg, errs = open_page("phone", w=390, h=844)
        sw = pg.evaluate("document.documentElement.scrollWidth")
        check(sw <= 390, "390 px: no horizontal overflow (scrollWidth %d)" % sw)
        shot(pg, "phone")
        pg.click(".sp-tiles [data-sp-topic='%s']" % C["phone"])
        pg.wait_for_timeout(700)
        sw = pg.evaluate("document.documentElement.scrollWidth")
        check(sw <= 390, "390 px, %s open: no horizontal overflow (scrollWidth %d)" % (C["phone"], sw))
        shot(pg, "phone_" + C["phone"], full=False)
        # the subtopic chips wrap to at most two lines; "+N more" shows the rest
        rows = "(()=>{const u=document.querySelector('#shelf-%s .sp-chips');return new Set([...u.children].filter(l=>l.offsetParent).map(l=>l.offsetTop)).size})()" % C["phone"]
        nrows, more = pg.evaluate(rows), pg.query_selector("#shelf-%s [data-sp-chipmore]" % C["phone"])
        check(nrows <= 2, "390 px, %s chips: %d line(s)%s" % (C["phone"], nrows, ", " + more.text_content() if more else ""))
        if more:
            more.click()
            pg.wait_for_timeout(200)
            hidden = pg.evaluate("document.querySelectorAll('#shelf-%s .sp-chip-cut').length" % C["phone"])
            exp = pg.get_attribute("#shelf-%s [data-sp-chipmore]" % C["phone"], "aria-expanded")  # the button is drawn again
            check(hidden == 0 and exp == "true", "390 px, %s chips: \"more\" shows them all (%d hidden)" % (C["phone"], hidden))
            shot(pg, "phone_chips_" + C["phone"], full=False)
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
