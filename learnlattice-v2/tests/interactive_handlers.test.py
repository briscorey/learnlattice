#!/usr/bin/env python3
"""Every inline handler in the standalone interactives and games calls a function the page defines (FUN-03:
algebra, particles and density called llTab without defining it, so the Practice and Extend tabs did nothing).
Run: python3 tests/interactive_handlers.test.py"""
import glob
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = sorted(glob.glob(os.path.join(ROOT, "static/interactives/*.html")) + glob.glob(os.path.join(ROOT, "static/games/*.html")))
HANDLER = re.compile(r'\son(?:click|input|change|keydown|submit)\s*=\s*(["\'])\s*([A-Za-z_$][\w$]*)\s*\(')
BUILTIN = {"alert", "confirm", "event", "this", "parseInt", "parseFloat", "setTimeout", "window", "document", "history", "location"}


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def defined(src, name):
    n = re.escape(name)
    return re.search(r"function\s+%s\s*\(|(?:var|let|const|,)\s*%s\s*=|window\.%s\s*=" % (n, n, n), src) is not None


class Handlers(unittest.TestCase):
    def test_pages_found(self):
        self.assertGreater(len(PAGES), 30)

    def test_every_inline_handler_is_defined(self):
        missing = []
        for p in PAGES:
            src = read(p)
            for name in sorted({m.group(2) for m in HANDLER.finditer(src)} - BUILTIN):
                if not defined(src, name):
                    missing.append("%s: %s" % (os.path.relpath(p, ROOT), name))
        self.assertEqual(missing, [])

    def test_tabbed_pages_define_the_tab_and_quiz_functions(self):
        for p in PAGES:
            src = read(p)
            if 'class="ll-tab' in src:
                self.assertTrue(defined(src, "llTab"), p)
            if "llCheck(" in src:
                self.assertTrue(defined(src, "llCheck"), p)


if __name__ == "__main__":
    unittest.main()
