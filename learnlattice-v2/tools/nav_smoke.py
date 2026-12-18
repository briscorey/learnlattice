#!/usr/bin/env python3
"""Browser smoke test of the site header and footer (layouts/partials/header.html, footer.html, static/js/nav.js).

Run by hand (or by an agent) against a local build, a preview deploy or production; NOT run in CI:

    python3 -m http.server 8764 -d /tmp/public &  python3 tools/nav_smoke.py http://localhost:8764 [OUT_DIR] [--no-shots]

Checks, failing (exit 1) on any miss:
  1. One line on desktop: the home page, /subjects/mathematics/ and /labs/ (the last two have a bold active item) at
     every 10 px from 1024 to 1440, after document.fonts.ready and with a classic 17 px scrollbar (as on Windows):
     every top link sits on one line at the same height, none under the search / dark-mode buttons or past the edge, the
     header is under NAV_MAX px tall and nothing overflows it sideways. Below 1200 px the search is an icon.
  2. Every dropdown, opened by hover at 1024 and 1440 px, sits inside the window.
  3. Keyboard: Enter on the Mathematics link opens its menu and focuses its first link; Escape closes it.
  4. The menu's subject-page links land: Exemplars (#exemplars) opens All topics with exemplar cards on both subject
     pages; Science's Earth and space (#earth-space) opens that shelf. No ?query links in the header.
  5. Phone (390 x 844): the menu button opens the panel with every section closed and the closed list under one
     screen (a note if under two, a failure past two); a top item opens its section (links tabbable, no
     navigation), a second one closes the first, tapping the open one closes it; each open section is under two
     screens; the Assessment section's Teaching blog link reaches /blog/ (Blog one tap away); Escape closes the menu.
  6. The footer has five columns, no URL twice and a link to every topic page; it does not overflow at 390 px.
  7. No console errors.
Screenshots (OUT_DIR, default /tmp/nav-smoke/): the header at 1100, 1230, 1280 and 1440 px; each dropdown open at
1280 px; the phone menu closed and with a section open; the footer on desktop and phone; light and dark. Look at
them: the checks cannot judge layout.

Needs: pip install playwright; a Chromium (playwright install chromium) or CHROME=/path/to/chrome.
"""
import os
import re
import sys

PAGES = ["/", "/subjects/mathematics/", "/labs/"]
NAV_MAX = 70          # px: the desktop header is 58 px; a second line of links would make it ~100
PHONE = (390, 844)
TOPIC_PAGES = ["/subjects/%s/" % s for s in ("number-sense", "fractions", "algebra", "geometry", "statistics", "physics",
                                              "chemistry", "biology", "ecology", "earth-science", "space-science")]
IGNORE = re.compile(r"katex|cdn\.jsdelivr|favicon|net::ERR_|Failed to load resource", re.I)
SCROLLBAR = "html{overflow-y:scroll!important}::-webkit-scrollbar{width:17px;height:17px}::-webkit-scrollbar-thumb{background:#bbb}"

MEASURE = """() => {
  const nav = document.querySelector('nav[aria-label="Main navigation"]');
  const r = e => e.getBoundingClientRect();
  const links = [...nav.querySelectorAll('.nav-links > .nav-item > .nav-link')].map(a => {
    const b = r(a); return {t: a.textContent.trim(), top: Math.round(b.top), h: Math.round(b.height), left: b.left, right: b.right}; });
  const acts = r(nav.querySelector('.nav-actions'));
  const label = nav.querySelector('.nav-search span');
  return {h: Math.round(r(nav).height), links, acts: [acts.left, acts.right], navRight: r(nav).right, over: nav.scrollWidth - nav.clientWidth,
          cw: document.documentElement.clientWidth, searchText: label ? r(label).width > 2 : false};
}"""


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
    shots = "--no-shots" not in argv
    argv = [a for a in argv if a != "--no-shots"]
    if len(argv) < 2:
        print(__doc__)
        return 2
    base = argv[1].rstrip("/")
    out = argv[2] if len(argv) > 2 else "/tmp/nav-smoke"
    os.makedirs(out, exist_ok=True)
    fails, notes = [], []

    def check(ok, msg):
        (notes if ok else fails).append(("ok   " if ok else "FAIL ") + msg)

    with sync_playwright() as p:
        browser = launch(p)
        errors = []

        def open_page(path, w=1280, h=900, dark=False, scrollbar=False):
            ctx = browser.new_context(viewport={"width": w, "height": h}, color_scheme="dark" if dark else "light")
            ctx.add_init_script("try{localStorage.setItem('ll-dark','%s')}catch(e){}" % ("1" if dark else "0"))
            pg = ctx.new_page()
            pg.on("console", lambda m: errors.append("%s: %s" % (path, m.text)) if m.type == "error" and not IGNORE.search(m.text) else None)
            pg.on("pageerror", lambda e: errors.append("%s: pageerror: %s" % (path, e)))
            pg.goto(base + path, wait_until="networkidle")
            if scrollbar:
                pg.add_style_tag(content=SCROLLBAR)
            pg.evaluate("document.fonts.ready.then(()=>1)")
            pg.wait_for_timeout(300)
            return ctx, pg

        def shot(pg, name, clip_h=None, full=False):
            if not shots:
                return
            pg.wait_for_timeout(350)
            path = os.path.join(out, name + ".png")
            if clip_h:
                vw = pg.viewport_size["width"]
                pg.screenshot(path=path, clip={"x": 0, "y": 0, "width": vw, "height": clip_h})
            else:
                pg.screenshot(path=path, full_page=full)

        # 1. one line from 1024 to 1440
        for path in PAGES:
            ctx, pg = open_page(path, w=1440, scrollbar=True)
            bad = []
            for w in range(1024, 1441, 10):
                pg.set_viewport_size({"width": w, "height": 900})
                pg.wait_for_timeout(40)
                m = pg.evaluate(MEASURE)
                tops = {l["top"] for l in m["links"]}
                why = []
                if m["h"] > NAV_MAX:
                    why.append("header %d px tall" % m["h"])
                if max(tops) - min(tops) > 2:
                    why.append("links on %d rows" % len(tops))
                tall = [l["t"] for l in m["links"] if l["h"] > 30]
                if tall:
                    why.append("wrapped: %s" % ", ".join(tall))
                hit = [l["t"] for l in m["links"] if l["left"] < m["acts"][1] - 1 and l["right"] > m["acts"][0] + 1]
                if hit:
                    why.append("%s under the search / dark-mode buttons" % ", ".join(hit))
                last = max(l["right"] for l in m["links"])
                if last > m["navRight"] - 8:
                    why.append("the last link ends %d px from the edge" % (m["navRight"] - last))
                if m["over"] > 1:
                    why.append("%d px sideways overflow" % m["over"])
                if (w < 1200) == m["searchText"]:
                    why.append("search label %s at %d px" % ("shown" if m["searchText"] else "hidden", w))
                if why:
                    bad.append("%d: %s" % (w, "; ".join(why)))
            check(not bad, "%s: header on one line at every 10 px from 1024 to 1440 (17 px scrollbar)%s" % (
                path, (": " + " | ".join(bad[:6])) if bad else ""))
            ctx.close()

        # screenshots of the header, light and dark
        for dark in (False, True):
            tag = "dark" if dark else "light"
            for w in (1100, 1230, 1280, 1440):
                ctx, pg = open_page("/subjects/mathematics/", w=w, dark=dark)
                shot(pg, "header-%d-%s" % (w, tag), clip_h=90)
                ctx.close()

        # 2. dropdowns inside the window; 2b. screenshots of each open dropdown
        for w in (1024, 1440, 1280):
            for dark in ((False, True) if w == 1280 else (False,)):
                ctx, pg = open_page("/", w=w, dark=dark)
                keys = pg.eval_on_selector_all(".nav-item.has-dropdown > .nav-link", "as=>as.map(a=>a.id)")
                for k in keys:
                    pg.mouse.move(5, 300)
                    pg.wait_for_timeout(250)
                    pg.hover("#" + k)
                    pg.wait_for_timeout(400)
                    b = pg.evaluate("""k=>{const d=document.getElementById(k).nextElementSibling, b=d.getBoundingClientRect(),
                        s=getComputedStyle(d); return {l:b.left, r:b.right, v:s.visibility, o:+s.opacity, h:b.bottom}}""", k)
                    check(b["v"] == "visible" and b["o"] > 0.9 and b["l"] >= 0 and b["r"] <= w,
                          "%d px: the %s menu opens inside the window (%d to %d)" % (w, k[8:], b["l"], b["r"]))
                    if w == 1280:
                        shot(pg, "dropdown-%s-%s" % (k[8:], "dark" if dark else "light"), clip_h=int(min(b["h"], 1400)) + 20)
                ctx.close()

        # 3. keyboard
        ctx, pg = open_page("/", w=1280)
        pg.focus("#nav-btn-mathematics")
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(250)
        st = pg.evaluate("""()=>({ex:document.getElementById('nav-btn-mathematics').getAttribute('aria-expanded'),
            inMenu:!!document.activeElement.closest('#nav-menu-mathematics'), url:location.pathname})""")
        check(st["ex"] == "true" and st["inMenu"] and st["url"] == "/",
              "keyboard: Enter on Mathematics opens its menu and focuses its first link (%s)" % st)
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(200)
        st = pg.evaluate("()=>[document.getElementById('nav-btn-mathematics').getAttribute('aria-expanded'), document.activeElement.id]")
        check(st == ["false", "nav-btn-mathematics"], "keyboard: Escape closes it and returns focus (%s)" % st)
        hrefs = pg.eval_on_selector_all("nav[aria-label='Main navigation'] a", "as=>as.map(a=>a.getAttribute('href'))")
        check(not [h for h in hrefs if "?" in h], "no ?query links in the header (%s)" % [h for h in hrefs if "?" in h])
        ctx.close()

        # 4. the menu's links into the subject pages land
        for href, want, cards in (("/subjects/mathematics/#exemplars", "all", True), ("/subjects/science/#exemplars", "all", True),
                                  ("/subjects/science/#earth-space", "earth-space", False), ("/subjects/science/#labs", "all", True)):
            ctx, pg = open_page(href, w=1280)
            pg.wait_for_timeout(600)
            sp = pg.evaluate("document.documentElement.getAttribute('data-sp')")
            n = pg.evaluate("document.querySelectorAll('#sp-all .sp-c').length") if cards else -1
            check(sp == want and (n != 0), "%s lands (data-sp=%s, want %s%s)" % (href, sp, want, ", %d cards" % n if cards else ""))
            ctx.close()

        # 5. phone menu
        for dark in (False, True):
            tag = "dark" if dark else "light"
            ctx, pg = open_page("/", w=PHONE[0], h=PHONE[1], dark=dark)
            pg.click(".nav-toggle")
            pg.wait_for_timeout(300)

            def state():
                return pg.evaluate("""()=>{const n=document.querySelector('nav[aria-label="Main navigation"]'),
                  L=[...n.querySelectorAll('.has-dropdown')].map(i=>{const a=i.firstElementChild,d=a.nextElementSibling;
                    return {id:a.id, ex:a.getAttribute('aria-expanded'), shown:d.offsetHeight>0,
                            tab:[...d.querySelectorAll('a')].filter(x=>x.tabIndex===0).length}});
                  return {open:n.classList.contains('nav-open'), h:n.querySelector('.nav-panel').getBoundingClientRect().bottom,
                          L, url:location.pathname}}""")
            s = state()
            closed_h = s["h"]
            check(s["open"] and all(x["ex"] == "false" and not x["shown"] and x["tab"] == 0 for x in s["L"]),
                  "phone (%s): the menu opens with every section closed" % tag)
            check(closed_h <= 2 * PHONE[1], "phone (%s): the closed menu is %d px tall (2 screens = %d)" % (tag, closed_h, 2 * PHONE[1]))
            if closed_h > PHONE[1]:
                notes.append("note  phone (%s): the closed menu is %d px, more than one screen (%d)" % (tag, closed_h, PHONE[1]))
            if not dark:
                shot(pg, "phone-menu-closed-%s" % tag, full=False)
            tallest = 0
            for x in s["L"]:
                pg.click("#" + x["id"])
                pg.wait_for_timeout(200)
                t = state()
                me = [y for y in t["L"] if y["id"] == x["id"]][0]
                others = [y for y in t["L"] if y["id"] != x["id"]]
                tallest = max(tallest, t["h"])
                check(me["ex"] == "true" and me["shown"] and me["tab"] > 0 and t["url"] == "/" and
                      all(y["ex"] == "false" and not y["shown"] for y in others),
                      "phone (%s): %s opens alone, links tabbable, no navigation (menu %d px)" % (tag, x["id"][8:], t["h"]))
                check(t["h"] <= 2 * PHONE[1], "phone (%s): with %s open the menu is %d px (2 screens = %d)" % (tag, x["id"][8:], t["h"], 2 * PHONE[1]))
                if x["id"] == "nav-btn-assessment":
                    shot(pg, "phone-menu-assessment-%s" % tag, full=False)
            last = s["L"][-1]["id"]
            pg.click("#" + last)
            pg.wait_for_timeout(200)
            t = state()
            check(all(y["ex"] == "false" for y in t["L"]), "phone (%s): tapping the open section closes it" % tag)
            if not dark:
                pg.keyboard.press("Escape")
                pg.wait_for_timeout(200)
                t = state()
                check(not t["open"], "phone: Escape closes the menu")
                pg.click(".nav-toggle")
                pg.wait_for_timeout(200)
                pg.click("#nav-btn-assessment")
                pg.wait_for_timeout(200)
                with pg.expect_navigation():
                    pg.click("#nav-menu-assessment a[href='/blog/']")
                check(pg.evaluate("location.pathname") == "/blog/", "phone: Assessment > Teaching blog reaches /blog/")
            ctx.close()

        # 6. footer
        for dark in (False, True):
            tag = "dark" if dark else "light"
            for w, h in ((1280, 900), PHONE):
                ctx, pg = open_page("/", w=w, h=h, dark=dark)
                f = pg.evaluate("""()=>{const f=document.querySelector('footer');
                  return {cols:f.querySelectorAll('.footer-col').length, hrefs:[...f.querySelectorAll('.footer-links a')].map(a=>a.getAttribute('href')),
                          over:f.scrollWidth-f.clientWidth, top:f.getBoundingClientRect().top+scrollY, h:f.offsetHeight}}""")
                if w == 1280 and not dark:
                    dup = sorted({x for x in f["hrefs"] if f["hrefs"].count(x) > 1})
                    check(f["cols"] == 5, "footer: %d columns (want 5)" % f["cols"])
                    check(not dup, "footer: no URL twice %s" % (dup or ""))
                    miss = [u for u in TOPIC_PAGES if u not in f["hrefs"]]
                    check(not miss, "footer: links every topic page%s" % (" (missing %s)" % miss if miss else ""))
                if w == PHONE[0]:
                    check(f["over"] <= 1, "footer (%s): no sideways overflow at 390 px (%d px)" % (tag, f["over"]))
                    notes.append("note  footer (%s) at 390 px is %d px tall" % (tag, f["h"]))
                if shots:
                    pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                    pg.wait_for_timeout(400)
                    path = os.path.join(out, "footer-%s-%s.png" % ("desktop" if w > 500 else "phone", tag))
                    pg.screenshot(path=path, full_page=True, clip={"x": 0, "y": f["top"], "width": w, "height": f["h"]})
                ctx.close()

        # 7. console
        check(not errors, "no console errors%s" % (": " + " | ".join(errors[:4]) if errors else ""))
        browser.close()

    for n in notes:
        print(n)
    for f in fails:
        print(f)
    print("nav smoke: %d checks, %d failed; screenshots in %s" % (len(notes) + len(fails) - sum(1 for n in notes if n.startswith("note")),
                                                                  len(fails), out if shots else "(none)"))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
