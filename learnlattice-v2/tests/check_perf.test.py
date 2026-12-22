#!/usr/bin/env python3
"""Tests for tools/check_perf.py: each rule fires on a small fake build, and a clean page passes."""
import contextlib
import hashlib
import io
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_perf  # noqa: E402

JS = b"console.log(1)\n"
JSV = hashlib.sha256(JS).hexdigest()[:10]
CSS = b"@font-face{font-family:X;src:url(/fonts/x.woff2?v=abc)}body{color:red}"
CSSV = hashlib.sha256(CSS).hexdigest()[:10]


def page(head="", body=""):
    return ('<!DOCTYPE html><html><head><link rel="stylesheet" href="/css/site.min.css?v=%s">%s</head>'
            '<body>%s<script src="/js/a.js?v=%s" defer></script></body></html>' % (CSSV, head, body, JSV))


class CheckPerfTest(unittest.TestCase):
    def setUp(self):
        self.pub = tempfile.mkdtemp(prefix="perf-test-")
        for rel, data in (("css/site.min.css", CSS), ("js/a.js", JS)):
            os.makedirs(os.path.join(self.pub, os.path.dirname(rel)), exist_ok=True)
            open(os.path.join(self.pub, rel), "wb").write(data)
        self._allow = check_perf.load_allow
        check_perf.load_allow = lambda: self.allow
        self.allow = []

    def tearDown(self):
        check_perf.load_allow = self._allow
        shutil.rmtree(self.pub)

    def run_on(self, rel, html):
        d = os.path.join(self.pub, "zz-test", os.path.dirname(rel))
        os.makedirs(d, exist_ok=True)
        open(os.path.join(self.pub, "zz-test", rel), "w").write(html)
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = check_perf.main([self.pub])
        return code, out.getvalue()

    def test_clean_page_passes(self):
        code, out = self.run_on("ok/index.html", page(body='<img src="/i.png" width="10" height="10" alt="">'))
        self.assertEqual(code, 0, out)

    def test_third_party_css_blocking(self):
        code, out = self.run_on("a/index.html", page('<link rel="stylesheet" href="https://cdn.example/x.css">'))
        self.assertIn("render-blocking third-party stylesheet", out)
        # preload + swap with the onload quoted by the minifier is fine; so is the <noscript> fallback
        code, out = self.run_on("a/index.html", page(
            '<link rel="preload" as="style" href="https://cdn.example/x.css" onload=\'this.onload=null,this.rel="stylesheet"\'>'
            '<noscript><link rel="stylesheet" href="https://cdn.example/x.css"></noscript>'))
        self.assertEqual(code, 0, out)

    def test_sync_third_party_script(self):
        code, out = self.run_on("a/index.html", page('<script src="https://cdn.example/x.js"></script>'))
        self.assertIn("without async/defer", out)

    def test_unused_preconnect(self):
        code, out = self.run_on("a/index.html", page('<link rel="preconnect" href="https://cdn.example">'))
        self.assertIn("never uses", out)

    def test_google_fonts_anywhere_fails(self):
        # an @import in a page's own <style> (as the static games had), even where rules 1-9 do not look
        code, out = self.run_on("g/index.html", page(
            '<style>@import url(https://fonts.googleapis.com/css2?family=Nunito&display=swap);</style>'))
        self.assertEqual(code, 1, out)
        self.assertIn("loads Google Fonts", out)
        # a CSS file copied from static/ that points at the font files directly
        os.remove(os.path.join(self.pub, "zz-test", "g", "index.html"))
        open(os.path.join(self.pub, "css", "game.css"), "w").write("@font-face{src:url(https://fonts.gstatic.com/s/x.woff2)}")
        code, out = self.run_on("ok/index.html", page())
        self.assertEqual(code, 1, out)
        self.assertIn("css/game.css: loads Google Fonts", out)

    def test_img_without_dimensions(self):
        code, out = self.run_on("a/index.html", page(body='<img src="/i.png" alt="">'))
        self.assertIn("without width and height", out)

    def test_hand_typed_version_and_allowlist(self):
        html = page().replace("?v=%s" % JSV, "?v=20261206a")
        code, out = self.run_on("a/index.html", html)
        self.assertIn("hand-typed version", out)
        self.allow = [{"page": "zz-test/a/*", "asset": "/js/a.js", "reason": "test"}]
        code, out = self.run_on("a/index.html", html)
        self.assertEqual(code, 0, out)

    def test_static_pages_need_versions(self):
        # a page copied from static/ (games, interactives): any quoted /js/ or /css/ URL, in a tag or a script
        static = tempfile.mkdtemp(prefix="perf-static-")
        self.addCleanup(shutil.rmtree, static)
        self._static, check_perf.STATIC_ROOT = check_perf.STATIC_ROOT, static
        self.addCleanup(setattr, check_perf, "STATIC_ROOT", self._static)
        os.makedirs(os.path.join(static, "zz-test"))
        open(os.path.join(static, "zz-test", "game.html"), "w").write("x")
        for body, want in (('<script>var e=document.createElement("script");e.src="/js/a.js"</script>', "no version"),
                           ('<script src="/js/a.js?v=0123456789"></script>', "stale version"),
                           ('<link href="/css/site.min.css?v=%s" rel="stylesheet"><script>e.src="/js/a.js?v=%s"</script>' % (CSSV, JSV), None)):
            code, out = self.run_on("game.html", "<html><head></head><body>%s</body></html>" % body)
            if want:
                self.assertIn(want, out)
                self.assertIn("in static/zz-test/game.html", out)
            else:
                self.assertNotIn("zz-test/game.html", out)

    def test_icon_sprite_versions(self):
        os.makedirs(os.path.join(self.pub, "icons", "v"))
        open(os.path.join(self.pub, "icons", "v", "bulb.svg"), "wb").write(b"<svg/>")
        v = hashlib.sha256(b"<svg/>").hexdigest()[:10]
        code, out = self.run_on("a/index.html", page(body='<svg><use href="/icons/v/bulb.svg#bulb"></use></svg>'))
        self.assertIn("/icons/v/bulb.svg has no version", out)
        code, out = self.run_on("a/index.html", page(body='<svg><use href="/icons/v/bulb.svg?v=%s#bulb"></use></svg>' % v))
        self.assertNotIn("bulb.svg", out)
        # and in a script that builds an icon
        open(os.path.join(self.pub, "js", "c.js"), "w").write('x.innerHTML=\'<use href="/icons/v/bulb.svg?v=0000000000#bulb">\'')
        code, out = self.run_on("a/index.html", page())
        self.assertIn("js/c.js: /icons/v/bulb.svg has a stale version", out)

    def test_stale_allowlist_reported(self):
        self.allow = [{"page": "nowhere/*", "asset": "/js/a.js", "reason": "test"}]
        code, out = self.run_on("a/index.html", page())
        self.assertIn("stale allowlist entry", out)

    def test_missing_version(self):
        code, out = self.run_on("a/index.html", page().replace("?v=%s" % JSV, ""))
        self.assertIn("no version", out)

    def test_font_preload_must_match_css(self):
        code, out = self.run_on("a/index.html", page('<link rel="preload" href="/fonts/x.woff2" as="font" type="font/woff2" crossorigin>'))
        self.assertIn("download twice", out)
        code, out = self.run_on("a/index.html", page('<link rel="preload" href="/fonts/x.woff2?v=abc" as="font" type="font/woff2" crossorigin>'))
        self.assertEqual(code, 0, out)

    def test_blocking_css_with_critical(self):
        code, out = self.run_on("a/index.html", page('<style data-critical="blog">body{}</style>'))
        self.assertIn("render-blocking stylesheet(s) on a page with critical CSS", out)

    def test_budget(self):
        code, out = self.run_on("a/index.html", page(body="x" * (310 * 1024)))
        self.assertIn("over the 300 KB budget", out)

    def test_listing_page_near_budget_is_noted(self):
        # listing pages grow with the library: a note well before they reach the budget, not after
        listing = check_perf.LISTING_PAGES
        check_perf.LISTING_PAGES = ["zz-test/browse/*"]
        try:
            code, out = self.run_on("browse/index.html", page(body="x" * (270 * 1024)))
            self.assertEqual(code, 0, out)
            self.assertIn("listing page zz-test/browse/index.html", out)
            code, out = self.run_on("browse/index.html", page(body="x" * (100 * 1024)))
            self.assertNotIn("listing page", out)
            code, out = self.run_on("other/index.html", page(body="x" * (270 * 1024)))
            self.assertNotIn("listing page zz-test/other", out)
        finally:
            check_perf.LISTING_PAGES = listing

    def test_listing_globs(self):
        for rel in ("browse/index.html", "browse/page/3/index.html", "year-levels/grade-8/index.html",
                    "tags/criterion-b/index.html", "subjects/mathematics/index.html", "assessment/myp-science-assessment-tasks/index.html"):
            self.assertTrue(check_perf.is_listing(rel), rel)
        for rel in ("resources/osmosis/index.html", "blog/a-post/index.html", "labs/osmosis/index.html"):
            self.assertFalse(check_perf.is_listing(rel), rel)

    def test_attrs_ignores_quoted_values(self):
        a = check_perf.attrs('<link rel="preload" as="style" href="/x.css" onload=\'this.rel="stylesheet"\'>')
        self.assertEqual(a["rel"], "preload")

    def test_critical_files_current(self):
        # the committed assets/critical/*.css must match today's CSS (re-run tools/gen_critical_css.py)
        import glob
        import re
        # maths-hub is only the rollback design: its file may be old while no page uses that layout
        md = glob.glob(os.path.join(check_perf.ROOT, "content", "subjects", "*", "_index.md"))
        old = any(re.search(r'^layout:\s*"?(maths-branch|mathematics)"?\s*$', open(f, encoding="utf-8").read(), re.M) for f in md)
        for cf in glob.glob(os.path.join(check_perf.CRITICAL_DIR, "*.css")):
            if os.path.basename(cf) == "maths-hub.css" and not old:
                continue
            head = open(cf).read(2000)
            toks = re.search(r"sources: ([^\n]+)", head).group(1).split()
            self.assertEqual(re.search(r"source-hash: (\w+)", head).group(1), check_perf.critical_sources_hash(toks), cf)


if __name__ == "__main__":
    unittest.main(verbosity=1)
