#!/usr/bin/env python3
"""Browser smoke test of the topic pages on the shelf design (layouts/subjects/shelf-topic.html).

Run by hand against a preview deploy, production or a local build; NOT run in CI:

    python3 tools/topic_smoke.py https://learnlattice.org [OUT_DIR] [--only biology,ecology]
    python3 -m http.server 8742 -d /tmp/public &  python3 tools/topic_smoke.py http://localhost:8742

Pages are read from content/subjects/*/_index.md (layout: "shelf-topic"). On each one, headless Chromium checks:
  1. no page errors; without JavaScript every card is in the page and "Show N more" opens;
  2. each grade button shows as many cards as its number says, and "Clear filters" brings every card back;
  3. each criterion button leaves as many Teach and Assess cards as its number says; Practise says it ignores it;
  4. each subtopic chip shows as many cards as its number says;
  5. a search finds a card by its own title; a nonsense search offers "Search all maths / science";
  6. the URL carries the filters (reload keeps them) and Back leaves the page (nothing is pushed);
  7. if the pool JSON fails, a filter click leaves every card on the page;
  8. at 390 px: no horizontal overflow (plain and filtered), the tabs sit above the column and switch it;
  9. Tab reaches the search box and a grade button; Enter on it filters.
Screenshots (light, dark, phone) go to OUT_DIR (default /tmp/topic-smoke/): look at them.
Needs what tools/shelf_smoke.py needs (Playwright and a Chromium, or CHROME=/path/to/chrome).
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from shelf_smoke import launch  # noqa: E402

VISIBLE = """(col) => [...document.querySelectorAll((col ? '[data-st-col="' + col + '"] ' : '[data-st-shelf] ') + '.sp-list > li')]
  .filter(li => !li.hidden && !(li.closest('.st-rest') && !li.closest('.st-rest').open)).length"""


def pages():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "subjects", "*", "_index.md"))):
        if re.search(r'^layout:\s*"?shelf-topic', open(f, encoding="utf-8").read(), re.M):
            out.append(os.path.basename(os.path.dirname(f)))
    return out


def main(argv):
    from playwright.sync_api import sync_playwright
    args = argv[1:]
    only = None
    if "--only" in args:
        i = args.index("--only")
        only = args[i + 1].split(",")
        del args[i:i + 2]
    if not args:
        print(__doc__)
        return 2
    base, out = args[0].rstrip("/"), (args[1] if len(args) > 1 else "/tmp/topic-smoke")
    os.makedirs(out, exist_ok=True)
    fails, n = [], 0

    def check(ok, what):
        nonlocal n
        n += 1
        if not ok:
            fails.append(what)
            print("  FAIL " + what)

    with sync_playwright() as p:
        b = launch(p)

        def context(**kw):
            c = b.new_context(**dict({"viewport": {"width": 1280, "height": 900}}, **kw))
            c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) or r.request.url.startswith("data:") else r.abort())
            return c

        for slug in only or pages():
            url = "%s/subjects/%s/" % (base, slug)
            print(slug)
            c = context(java_script_enabled=False)
            pg = c.new_page()
            pg.goto(url)
            total = pg.locator("[data-st-shelf] .sp-list > li").count()
            check(total > 0, slug + ": no cards without JavaScript")
            rest = pg.locator(".st-rest")
            for i in range(rest.count()):
                rest.nth(i).locator("summary").click()
                check(rest.nth(i).locator("li").last.is_visible(), slug + ": Show more does not open without JavaScript")
            c.close()

            c = context()
            pg = c.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(base + "/subjects/")
            pg.goto(url)
            pg.wait_for_selector("html.sp-ready")
            pg.screenshot(path=os.path.join(out, slug + "-light.png"), full_page=True)
            plain = pg.evaluate(VISIBLE)

            def click(sel):
                pg.click(sel)
                pg.wait_for_function("!document.querySelector('[data-st]').classList.contains('is-loading')")
                pg.wait_for_timeout(60)

            def number(el):
                return int(el.locator("i").inner_text())

            for attr, name in (("data-sp-g", "Grade"), ("data-sp-c", "Criterion"), ("data-sp-sub", "chip")):
                for i in range(pg.locator("button[%s]" % attr).count()):
                    el = pg.locator("button[%s]" % attr).nth(i)
                    v, want = el.get_attribute(attr), number(el)
                    if el.is_disabled():
                        check(want == 0, "%s: %s %s is off but says %d" % (slug, name, v, want))
                        continue
                    sel = 'button[%s="%s"]' % (attr, v)
                    click(sel)
                    got = pg.evaluate(VISIBLE) if attr != "data-sp-c" else pg.evaluate(VISIBLE, "teach") + pg.evaluate(VISIBLE, "assess")
                    check(got == want, "%s: %s %s says %d and shows %d" % (slug, name, v, want, got))
                    if attr == "data-sp-c" and pg.evaluate(VISIBLE, "practise"):
                        check(pg.locator("[data-st-critnote]").is_visible(), slug + ": Practise does not say it ignores the criterion")
                    click(sel)
            check(pg.evaluate(VISIBLE) == plain, slug + ": switching filters off does not restore the page")
            g = pg.locator("button[data-sp-g]:not([disabled])").first.get_attribute("data-sp-g")
            click('button[data-sp-g="%s"]' % g)
            check("grade=" + g in pg.url and "topic=" not in pg.url, slug + ": URL is " + pg.url)
            shown = pg.evaluate(VISIBLE)
            pg.reload()
            pg.wait_for_selector("[data-st].is-filtered")
            check(pg.evaluate(VISIBLE) == shown, slug + ": a reload loses the grade")
            click("[data-sp-reset]")
            check(pg.evaluate(VISIBLE) == plain and "?" not in pg.url, slug + ": Clear filters does not restore the page")
            title = pg.locator("[data-st-shelf] .sp-c b").last.text_content().strip()
            pg.fill("[data-sp-q]", title)
            pg.wait_for_selector("[data-st].is-filtered")
            hits = pg.evaluate("[...document.querySelectorAll('[data-st-shelf] .sp-list > li')].filter(l => !l.hidden).map(l => l.querySelector('b').textContent.trim())")
            check(title in hits and len(hits) < total, "%s: searching %r shows %s" % (slug, title, hits[:4]))
            pg.fill("[data-sp-q]", "zzqx")
            pg.wait_for_timeout(500)
            check(pg.evaluate(VISIBLE) == 0 and pg.locator('[data-st-none] a[href*="?q=zzqx"]').is_visible(), slug + ": a search with no match does not offer the whole subject")
            pg.go_back()
            check(pg.url.rstrip("/").endswith("/subjects"), slug + ": Back does not leave the page (%s)" % pg.url)
            pg.goto(url)
            pg.wait_for_selector("html.sp-ready")
            stops = []
            for _ in range(60):
                pg.keyboard.press("Tab")
                stops.append(pg.evaluate("(e => e.hasAttribute('data-sp-q') ? 'q' : e.hasAttribute('data-sp-g') ? 'g' : '')(document.activeElement)"))
                if stops[-1] == "g":
                    break
            check("q" in stops and stops[-1] == "g", slug + ": Tab does not reach the search box and a grade")
            pg.keyboard.press("Enter")
            pg.wait_for_selector("[data-st].is-filtered")
            check(not errs, "%s: page errors %s" % (slug, errs[:2]))
            c.close()

            c = context()
            c.route("**/shelf.*.json", lambda r: r.abort())
            pg = c.new_page()
            pg.goto(url)
            pg.wait_for_selector("html.sp-ready")
            pg.locator("button[data-sp-g]:not([disabled])").first.click()
            pg.wait_for_timeout(300)
            check(pg.evaluate(VISIBLE) == plain, slug + ": with no pool JSON a filter hides cards")
            c.close()

            c = context(viewport={"width": 390, "height": 844}, has_touch=True)
            pg = c.new_page()
            pg.goto(url)
            pg.wait_for_selector("html.sp-ready")
            wide = "document.documentElement.scrollWidth - document.documentElement.clientWidth"
            check(pg.evaluate(wide) <= 0, "%s: %d px too wide on a phone" % (slug, pg.evaluate(wide)))
            gap = "document.querySelector('#teach .sp-col-h').getBoundingClientRect().top - document.querySelector('.st .sp-tabs').getBoundingClientRect().bottom"
            check(pg.evaluate(gap) >= 0, slug + ": the phone tabs cover the column heading")
            for k in ("practise", "assess", "teach"):
                pg.click('[data-sp-tab="%s"]' % k)
                vis = [x for x in ("teach", "practise", "assess") if pg.locator("#" + x).is_visible()]
                check(vis == [k], "%s: phone tab %s shows %s" % (slug, k, vis))
            pg.locator("button[data-sp-g]:not([disabled])").first.click()
            pg.wait_for_timeout(300)
            check(pg.evaluate(wide) <= 0, slug + ": too wide on a phone when filtered")
            pg.screenshot(path=os.path.join(out, slug + "-phone.png"), full_page=True)
            c.close()

            c = context(color_scheme="dark")
            pg = c.new_page()
            pg.goto(url)
            pg.evaluate("document.documentElement.classList.add('dark')")
            pg.wait_for_timeout(200)
            pg.screenshot(path=os.path.join(out, slug + "-dark.png"), full_page=True)
            c.close()
        b.close()
    print("topic_smoke: %d checks, %d failed" % (n, len(fails)))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
