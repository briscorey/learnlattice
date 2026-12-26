#!/usr/bin/env python3
"""A light page for building one game without a site build: python3 tools/game_dev.py [port]  (default 8800)
/dev/<game-id>   the game in a page like the real one (static/js/games/<game-id>.js)      /dev/   every game
Everything else is served from static/, never cached."""
import glob, http.server, os, sys
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static")
SKIP = {"engine", "topics", "download"}
PAGE = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{id}</title>
<link rel="stylesheet" href="/css/fonts.css"><link rel="stylesheet" href="/css/games.css">
<style>body{{margin:0;background:#FBF6EC}}header{{height:58px;border-bottom:1px solid #1F2A2E}}main{{padding:8px 12px}}</style>
<header></header><main><div data-game="{id}"></div></main>
<script src="/js/games/engine.js"></script><script src="/js/games/topics.js"></script><script src="/js/games/{id}.js"></script></html>"""


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass

    def do_GET(self):
        p = self.path.split("?")[0]
        if p.startswith("/dev/"):
            gid = p[5:].strip("/")
            ids = sorted(os.path.basename(f)[:-3] for f in glob.glob(ROOT + "/js/games/*.js"))
            body = PAGE.format(id=gid) if gid else "".join('<p><a href="/dev/%s">%s</a>' % (i, i) for i in ids if i not in SKIP)
            b = body.encode()
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.end_headers()
            return self.wfile.write(b)
        return super().do_GET()


if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8800), H).serve_forever()
