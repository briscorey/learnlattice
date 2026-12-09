#!/usr/bin/env python3
"""Self-tests for check_built.py rule 18 (every virtual lab has an "Assess it" panel that links a real page).
Run: python3 tests/check_lab_assess.test.py   (needs only PyYAML)

Each test builds a tiny fake site (content/labs/*.md and a fake public/ dir), breaks one thing on purpose
and checks that the right failure is reported."""
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_built as cb  # noqa: E402


def panel(*hrefs):
    links = "".join('<a href="%s">x</a>' % h for h in hrefs)
    return '<section class="lab-assess" id="assess-it" data-lab-assess><h2>Assess it</h2>%s</section>' % links


class LabAssess(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.pub = os.path.join(self.root, "public")
        self.write("content/labs/_index.md", "---\ntitle: Labs\n---\n")
        self.write("content/labs/rusting.md", '---\ntitle: "Rust"\nlab: "rusting"\n---\n')
        self.write("public/resources/the-rusting-race/index.html", "<h1>Task</h1>")
        self.write("public/assessment/myp-science-assessment-tasks/index.html", "<h1>Bank</h1>")
        self.write("public/downloads/packs/rust.docx", "x")

    def tearDown(self):
        shutil.rmtree(self.root)

    def write(self, rel, text):
        path = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)

    def lab(self, html):
        self.write("public/labs/rusting/index.html", "<main>%s</main>" % html)

    def fails(self):
        return cb.check_lab_assess(self.pub, root=self.root)

    def test_task_and_word_pack_pass(self):
        self.lab(panel("/resources/the-rusting-race/", "/downloads/packs/rust.docx", "/assessment/myp-science-assessment-tasks/"))
        self.assertEqual(self.fails(), [])

    def test_bank_fallback_passes(self):
        self.lab(panel("/assessment/myp-science-assessment-tasks/"))
        self.assertEqual(self.fails(), [])

    def test_missing_panel_fails(self):
        self.lab('<div class="lab-ws">Teacher pack</div>')
        f = self.fails()
        self.assertEqual(len(f), 1)
        self.assertIn("no Assess-it panel", f[0])

    def test_panel_without_links_fails(self):
        self.lab(panel())
        self.assertTrue(any("no link to a real page" in x for x in self.fails()))

    def test_dead_link_fails(self):
        self.lab(panel("/resources/gone/", "/assessment/myp-science-assessment-tasks/"))
        f = self.fails()
        self.assertEqual(len(f), 1)
        self.assertIn("/resources/gone/", f[0])

    def test_only_dead_links_fail_twice(self):
        self.lab(panel("/resources/gone/"))
        f = self.fails()
        self.assertTrue(any("not in the build" in x for x in f))
        self.assertTrue(any("no link to a real page" in x for x in f))

    def test_unbuilt_lab_fails(self):
        f = self.fails()
        self.assertTrue(any("not in the build" in x for x in f))


if __name__ == "__main__":
    unittest.main()
