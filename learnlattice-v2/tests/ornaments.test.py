#!/usr/bin/env python3
"""Self-tests for the ornament layer (docs/art-direction.md, "Ornaments"): the bullet mask in
static/css/art-ornaments.css is current (tools/orn_masks.py), every ornament named in layouts exists, ornaments stay
small, and the CSS stays out of critical CSS. Run: python3 tests/ornaments.test.py"""
import glob
import os
import re
import subprocess
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ART = os.path.join(ROOT, "layouts", "partials", "art")
CSS = os.path.join(ROOT, "static", "css", "art-ornaments.css")


def read(p):
    with open(p, encoding="utf-8") as fh:
        return fh.read()


class Ornaments(unittest.TestCase):
    def test_mask_block_current(self):
        r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "orn_masks.py"), "--check"],
                           capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_every_named_ornament_exists(self):
        names = set()
        for f in glob.glob(os.path.join(ROOT, "layouts", "**", "*.html"), recursive=True):
            names |= set(re.findall(r'partial "orn\.html" \(dict "name" "([a-z-]+)"', read(f)))
        self.assertTrue(names, "no ornaments used anywhere")
        for n in sorted(names):
            self.assertTrue(os.path.exists(os.path.join(ART, "orn-%s.html" % n)), "orn-%s.html missing" % n)

    def test_mark_shortcode_styles_exist(self):
        for style in ("hl", "underline", "circle"):
            self.assertTrue(os.path.exists(os.path.join(ART, "orn-%s.html" % style)))
            self.assertIn(".orn-mark-%s" % style, read(CSS))

    def test_ornaments_are_small(self):
        files = glob.glob(os.path.join(ART, "orn-*.html"))
        self.assertGreaterEqual(len(files), 9)
        for f in files:
            self.assertLessEqual(len(read(f).encode()), 4 * 1024, "%s: an ornament should stay under 4 KB" % f)

    def test_every_tone_has_a_class(self):
        css = read(CSS)
        for t in ("purple", "green", "pink", "indigo", "amber", "orange", "teal", "brown", "yellow", "red", "slate", "blue"):
            self.assertIn(".orn-tone-%s" % t, css)

    def test_motion_respects_reduced_motion(self):
        css = read(CSS)
        rm = css[css.index("@media (prefers-reduced-motion: reduce)"):]
        self.assertIn(".orn-spinner svg", rm)

    def test_not_critical(self):
        crit = os.path.join(ROOT, "tools", "gen_critical_css.py")
        if os.path.exists(crit):
            self.assertNotIn("art-ornaments", read(crit))


if __name__ == "__main__":
    unittest.main()
