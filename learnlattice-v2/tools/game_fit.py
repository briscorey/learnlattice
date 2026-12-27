#!/usr/bin/env python3
"""Do the games' drawings fill their stage on REAL site pages? (static/css/games.css, .llg-fit)

The dev page (tools/game_dev.py) does not load the site's main.css. Two of its old phone rules cap every div, svg and
canvas, which once shrank the drawings away from the tap positions on every phone. So run this on a build, a preview
or production after changing games.css, main.css or the engine; NOT run in CI (tests/games.test.py guards the rule):

    python3 -m http.server 8764 -d /tmp/public &  python3 tools/game_fit.py http://localhost:8764 [OUT_DIR]

Every game is started at 360, 390, 700 and 1024 px. Fails (exit 1) if the drawing area is not its design size, if a
drawing layer is not the size of that area (Class Bingo's drum and Slime Swarm's canvas set their own size), or if a game does not start. OUT_DIR gets a 390 px picture of each game.
Needs: pip install playwright; a Chromium or CHROME=/path/to/chrome.
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from nav_smoke import launch  # noqa: E402

SIZES = [(360, 740), (390, 800), (700, 1000), (1024, 768)]
MEASURE = """() => {
  const f = document.querySelector('.llg-fit'); if (!f || !f.children.length) return ['nothing drawn'];
  const out = [], W = parseFloat(f.style.width), H = parseFloat(f.style.height);
  const w = e => { const c = getComputedStyle(e); return [parseFloat(c.width), parseFloat(c.height)]; };
  const bad = (n, a) => { if (Math.abs(a[0] - W) > 1 || Math.abs(a[1] - H) > 1) out.push(n + ' is ' + a.map(Math.round) + ', should be ' + [W, H].map(Math.round)); };
  bad('drawing area', w(f));
  f.querySelectorAll(':scope > .llg-svg, :scope > .llg-cv').forEach(e => /cb-drum|sls-cv/.test(e.getAttribute('class')) || bad('layer ' + e.getAttribute('class'), w(e)));
  return out; }"""


def games():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "games", "*.md"))):
        with open(f, encoding="utf-8") as fh:
            t = fh.read()
        gid = os.path.basename(f)[:-3]
        if gid == "_index" or not re.search(r"^mode:", t, re.M):
            continue
        home = re.search(r'^home: *"?([^"\n]+)', t, re.M)
        out.append((gid, home.group(1).strip() if home else "/games/%s/" % gid, "mode: class" in t.replace('"', "")))
    return out


def main():
    base, out = sys.argv[1].rstrip("/"), sys.argv[2] if len(sys.argv) > 2 else None
    if out:
        os.makedirs(out, exist_ok=True)
    from playwright.sync_api import sync_playwright
    bad, n = [], 0
    with sync_playwright() as p:
        b = launch(p)
        for w, h in SIZES:
            pg = b.new_context(viewport={"width": w, "height": h}).new_page()
            pg.set_default_timeout(9000)
            for gid, url, cls in games():
                n += 1
                try:
                    pg.goto(base + url + "?code=FIT1" + ("&topic=brackets" if cls else ""), wait_until="domcontentloaded")
                    pg.wait_for_function("document.querySelector('[data-a=play]')")
                    pg.click("[data-a=play]")
                    pg.wait_for_function("document.querySelectorAll('.llg-fit *').length > 2")
                    pg.wait_for_timeout(500)
                    bad += ["%s at %d px: %s" % (gid, w, x) for x in pg.evaluate(MEASURE)]
                    if out and w == 390:
                        pg.screenshot(path=os.path.join(out, gid + ".png"))
                except Exception as e:  # noqa: BLE001
                    bad.append("%s at %d px: did not start (%s)" % (gid, w, str(e).split("\n")[0][:90]))
        b.close()
    print("\n".join(bad) or "game_fit: %d starts, every drawing fills its stage" % n)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
