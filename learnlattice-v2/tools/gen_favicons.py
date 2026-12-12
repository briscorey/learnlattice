#!/usr/bin/env python3
"""Favicons and app icons from the LearnLattice lattice logo (layouts/partials/logo.html), in the brand blue.

Writes (all in static/):
  favicon.svg            tab icon; follows the browser's colour scheme (paper in light, dark paper in dark)
  favicon.ico            16, 32 and 48 px
  apple-touch-icon.png   180 px, square (iOS rounds the corners itself)
  icon-192.png, icon-512.png   for site.webmanifest (512 keeps the lattice inside the maskable safe zone)
  site.webmanifest

Run: python3 tools/gen_favicons.py   (needs Playwright + Pillow; re-run after changing the logo or the palette)
     python3 tools/gen_favicons.py --check   (no browser: the SVG and the manifest are current)
"""
import io, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATIC = os.path.join(ROOT, "static")

BLUE, BLUE_DARK = "#1F6FB2", "#8CBDEB"          # --wash-blue-ink, light / dark (static/css/art.css)
WASH, WASH_DARK = "#A6CBEE", "#3871A6"          # --wash-blue
AMBER, AMBER_DARK = "#C27A1E", "#EDB06A"        # the logo's accent node
PAPER, PAPER_DARK = "#FBF6EC", "#1E2A26"        # --paper (static/css/notebook.css)

# The logo's lattice (logo.html coordinates): six nodes in a hexagon and the stem down to the accent node.
NODES = [(60, 15), (35, 30), (85, 30), (35, 62), (85, 62), (60, 78)]
EDGES = [(0, 1), (0, 2), (1, 3), (2, 4), (3, 5), (5, 4)]
STEM, ACCENT = ((60, 78), (60, 105)), (60, 105)


def lattice(scale=1.0, dx=0.0, dy=0.0):
    """The lattice as SVG elements using CSS classes (colours come from the <style> block)."""
    def p(x, y):
        return "%.1f %.1f" % (x * scale + dx, y * scale + dy)
    lines = "".join("M%sL%s" % (p(*NODES[a]), p(*NODES[b])) for a, b in EDGES)
    lines += "M%sL%s" % (p(*STEM[0]), p(*STEM[1]))
    out = ['<path class="l" d="%s"/>' % lines]
    r = 10.5 * scale
    for x, y in NODES:  # off-register wash under each node: a hint of the ink + wash look at large sizes
        out.append('<circle class="w" cx="%.1f" cy="%.1f" r="%.1f"/>' % (x * scale + dx - 2.2 * scale, y * scale + dy + 2.2 * scale, r))
    for x, y in NODES:
        out.append('<circle class="n" cx="%.1f" cy="%.1f" r="%.1f"/>' % (x * scale + dx, y * scale + dy, r * 0.78))
    out.append('<circle class="a" cx="%.1f" cy="%.1f" r="%.1f"/>' % (ACCENT[0] * scale + dx, ACCENT[1] * scale + dy, r * 0.72))
    return "".join(out)


def svg(theme="auto", rounded=True, scale=1.0, size=120):
    """theme auto: light with a prefers-color-scheme dark variant (the tab icon); light: fixed (PNG sources)."""
    # centre the lattice: x 35..85 -> 60, y 15..105 -> 60
    dx = size / 2 - 60 * scale
    dy = size / 2 - 60 * scale
    style = (".b{fill:%s}.l{fill:none;stroke:%s;stroke-width:%.1f;stroke-linecap:round;stroke-linejoin:round}"
             ".w{fill:%s}.n{fill:%s}.a{fill:%s}" % (PAPER, BLUE, 7 * scale, WASH, BLUE, AMBER))
    if theme == "auto":
        style += ("@media (prefers-color-scheme:dark){.b{fill:%s}.l{stroke:%s}.w{fill:%s}.n{fill:%s}.a{fill:%s}}"
                  % (PAPER_DARK, BLUE_DARK, WASH_DARK, BLUE_DARK, AMBER_DARK))
    rx = ' rx="%d"' % (size * 0.22) if rounded else ""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}" width="{s}" height="{s}"><style>{st}</style>'
            '<rect class="b" width="{s}" height="{s}"{rx}/>{lat}</svg>').format(s=size, st=style, rx=rx, lat=lattice(scale, dx, dy))


MANIFEST = {
    "name": "LearnLattice",
    "short_name": "LearnLattice",
    "description": "Free MYP maths and science investigations, labs, worksheets and games for Grades 6 to 10.",
    "start_url": "/",
    "scope": "/",
    "display": "standalone",
    "background_color": PAPER,
    "theme_color": BLUE,
    "icons": [
        {"src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml"},
        {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}


def manifest_text():
    return json.dumps(MANIFEST, indent=2) + "\n"


def main():
    check = "--check" in sys.argv
    want = {"favicon.svg": svg("auto", True, 1.0, 120) + "\n", "site.webmanifest": manifest_text()}
    if check:
        bad = [k for k, v in want.items() if not os.path.exists(os.path.join(STATIC, k))
               or open(os.path.join(STATIC, k), encoding="utf-8").read() != v]
        if bad:
            print("gen_favicons: stale: %s (run python3 tools/gen_favicons.py)" % ", ".join(bad))
            sys.exit(1)
        print("gen_favicons: OK")
        return
    for k, v in want.items():
        with open(os.path.join(STATIC, k), "w", encoding="utf-8") as f:
            f.write(v)
    from playwright.sync_api import sync_playwright
    from PIL import Image

    def render(markup, px):
        pg.set_viewport_size({"width": px, "height": px})
        head, rest = markup.split(">", 1)
        head = head.replace(' width="120" height="120"', ' style="display:block;width:%dpx;height:%dpx"' % (px, px))
        pg.set_content('<html><body style="margin:0;background:transparent">%s>%s</body></html>' % (head, rest))
        return Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert("RGBA")

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        # small sizes: rounded tile, lattice a little larger so it reads at 16 px
        ico = [render(svg("light", True, 1.0, 120), n) for n in (16, 32, 48)]
        ico[2].save(os.path.join(STATIC, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
        render(svg("light", False, 0.95, 120), 180).convert("RGB").save(os.path.join(STATIC, "apple-touch-icon.png"), optimize=True)
        render(svg("light", False, 0.9, 120), 192).convert("RGB").save(os.path.join(STATIC, "icon-192.png"), optimize=True)
        # maskable safe zone: a circle of 80 % of the width; the lattice's height is 75 % at this scale
        render(svg("light", False, 0.75, 120), 512).convert("RGB").save(os.path.join(STATIC, "icon-512.png"), optimize=True)
        b.close()
    print("gen_favicons: wrote favicon.svg, favicon.ico (16/32/48), apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest")


if __name__ == "__main__":
    main()
