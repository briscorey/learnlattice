#!/usr/bin/env python3
"""Pictures and heights for /embed/ ("Put a lab on your class page").

Run after adding a tool to data/embed_tools.yaml, a new lab, or a change that makes a tool taller:
  1. hugo -d /tmp/bm
  2. CHROME=... python3 tools/gen_embed_tools.py /tmp/bm            (every tool)
     CHROME=... python3 tools/gen_embed_tools.py /tmp/bm timer      (one tool; a lab is lab-<slug>)

Opens each tool as a class page would (an 800 px wide frame) and writes its height to data/embed_heights.yaml, and for
explorers and class tools a picture to static/img/explorers/<k>.webp (480x300). Labs use static/img/labs/<slug>.webp.
"""
import functools, glob, http.server, io, os, sys, threading

import yaml
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data/embed_heights.yaml")
PICS = os.path.join(ROOT, "static/img/explorers")
HEAD = "# Height in px of each tool in an 800 px wide frame, for the code on /embed/. Written by tools/gen_embed_tools.py.\n"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main(build, only):
    tools = yaml.safe_load(open(os.path.join(ROOT, "data/embed_tools.yaml"), encoding="utf-8"))
    jobs = [(t["k"], "/interactives/%s.html?embed=1" % t["k"], True) for g in ("class", "maths", "science") for t in tools[g]]
    jobs += [("lab-" + s, "/labs/%s/embed.html" % s, False) for s in sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(ROOT, "content/labs/*.md"))) if s != "_index"]
    jobs = [j for j in jobs if not only or j[0] in only]
    heights = yaml.safe_load(open(OUT, encoding="utf-8")) or {}
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=build))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.makedirs(PICS, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
        page = b.new_page(viewport={"width": 800, "height": 500}, device_scale_factor=1.5, reduced_motion="reduce")
        for k, url, pic in jobs:
            page.goto("http://127.0.0.1:%d%s" % (srv.server_address[1], url), wait_until="load")
            page.wait_for_timeout(900)
            h = page.evaluate("Math.ceil(Math.max(...[...document.body.children].map(e => e.getBoundingClientRect().bottom)) + scrollY)")
            heights[k] = min(2400, max(700, (h // 20 + 1) * 20))
            if pic:
                im = Image.open(io.BytesIO(page.screenshot(clip={"x": 0, "y": 0, "width": 800, "height": 500}))).convert("RGB")
                im.resize((480, 300), Image.LANCZOS).save(os.path.join(PICS, k + ".webp"), quality=82, method=6)
        b.close()
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(HEAD + "".join("%s: %d\n" % (k, heights[k]) for k in sorted(heights)))
    print("gen_embed_tools: %d tools, heights %d to %d px" % (len(jobs), min(heights.values()), max(heights.values())))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
