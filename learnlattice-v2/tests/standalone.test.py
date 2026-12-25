#!/usr/bin/env python3
"""Self-tests for the standalone kit (docs/art-direction.md, "Standalone pages"): pages that use it are current with
tools/standalone.py (shell markup, spot art, ?v= versions), every /interactives/ page uses it, and kit pages keep to
the site's fonts. Run: python3 tests/standalone.test.py"""
import glob
import os
import re
import subprocess
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STATIC = os.path.join(ROOT, "static")
OLD_FONTS = re.compile(r"font-family:\s*['\"]?(Segoe UI|Outfit|DM Sans|DM Serif|Nunito|Space Grotesk|Space Mono|IBM Plex|Courier New|Inter)\b")


def read(p):
    with open(p, encoding="utf-8") as fh:
        return fh.read()


def kit_pages():
    return [f for f in sorted(glob.glob(os.path.join(STATIC, "**", "*.html"), recursive=True)) if "<!--lls-" in read(f)]


class Standalone(unittest.TestCase):
    def test_pages_current(self):
        r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "standalone.py"), "--check"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_interactives_use_the_kit(self):
        missing = [os.path.basename(f) for f in glob.glob(os.path.join(STATIC, "interactives", "*.html"))
                   if "<!--lls-head-->" not in read(f) or 'class="lls"' not in read(f)]
        self.assertEqual(missing, [], "interactives without the standalone kit")

    def test_kit_pages_shell_and_fonts(self):
        for f in kit_pages():
            s, rel = read(f), os.path.relpath(f, ROOT)
            self.assertRegex(s, r"<!--lls-head( art=\"1\")?-->", rel)
            self.assertIn("<!--lls-bar", s, rel)
            self.assertIn('id="main"', s, rel + ": the skip link needs a #main target")
            self.assertIsNone(OLD_FONTS.search(s), "%s uses an old font family: %s" % (rel, OLD_FONTS.search(s) and OLD_FONTS.search(s).group(0)))
            self.assertNotIn("fonts.googleapis", s, rel)

    def test_tool_fills_markers(self):
        sys.path.insert(0, os.path.join(ROOT, "tools"))
        import standalone
        page = ('<head><!--lls-head--><!--/lls-head--></head><body class="lls"><!--lls-bar hub="/games/" label="Games"-->'
                '<!--/lls-bar--><main id="main"></main><!--lls-foot--><!--/lls-foot--></body>')
        out = standalone.version_urls(standalone.fill_shell(page))
        self.assertRegex(out, r'/css/standalone\.css\?v=[0-9a-f]{10}')
        self.assertRegex(out, r'/js/standalone\.js\?v=[0-9a-f]{10}')
        self.assertIn('href="/games/">Games</a>', out)
        self.assertIn('class="lls-dark"', out)
        self.assertEqual(standalone.version_urls(out), out, "versioning is idempotent")


if __name__ == "__main__":
    unittest.main(verbosity=1)
