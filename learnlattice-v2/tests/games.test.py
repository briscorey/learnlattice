#!/usr/bin/env python3
"""The warm-up games in static/games/: faults that were live until December 2026 and must not come back.
Run: python3 tests/games.test.py"""
import glob
import os
import re
import subprocess
import unittest

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAMES = sorted(glob.glob(os.path.join(ROOT, "static/games/*.html")) + glob.glob(os.path.join(ROOT, "static/games/revision/*.html")))
OWN = {"factor-frenzy.html"}     # has a start screen and a look of its own


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def script(p):
    return "\n".join(re.findall(r"<script(?![^>]*src=)[^>]*>(.*?)</script>", read(p), re.S))


class Games(unittest.TestCase):
    def setUp(self):
        self.covers = yaml.safe_load(read(os.path.join(ROOT, "data/game_covers.yaml")))

    def test_the_right_answer_moves(self):
        """Particle Party, Probability Lab and Transform showed the right answer first in every question."""
        for p in GAMES:
            s = script(p)
            if len(re.findall(r"opts:\s*\[[^\]]*\],\s*correct:\s*0\b", s)) > 4:
                self.assertTrue(re.search(r"function mix\(|_sh\b|_shuffledCorrect", s), os.path.basename(p) + ": options are never shuffled")

    def test_order_questions_can_be_right(self):
        """Four 'put in order' questions held places (0, 1, 2) where the check wanted words, so no order was ever right."""
        s = script(os.path.join(ROOT, "static/games/revision/earth-science-g6.html"))
        for m in re.finditer(r'type:"order".*?items:(\[.*?\]),correct:(\[.*?\])', s):
            items, right = eval(m.group(1)), eval(m.group(2))
            self.assertEqual(len(items), len(right))
            self.assertEqual(set(right), set(range(len(items))) if isinstance(right[0], int) else set(items))
        self.assertTrue('"number"==typeof t.correct[a]' in s)

    # ── the games suite (static/js/games, docs/games.md) ──
    def run_tool(self, *cmd):
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, (r.stdout + r.stderr)[-1500:])

    def test_suite_pages(self):
        self.run_tool("python3", "tools/check_game_pages.py")
        js = {os.path.basename(f)[:-3] for f in glob.glob(os.path.join(ROOT, "static/js/games/*.js"))} - {"engine", "topics", "download"}
        md = {os.path.basename(f)[:-3] for f in glob.glob(os.path.join(ROOT, "content/games/*.md"))} - {"_index"}
        self.assertEqual(js, md, "every game needs its file and its page")

    def test_suite_question_sets(self):
        self.run_tool("node", "tools/check_game_packs.js")

    def test_suite_generated_files(self):
        self.run_tool("node", "tools/gen_game_data.js", "--check")
        self.run_tool("python3", "tools/gen_game_topics.py", "--check")

    def test_suite_covers_are_valid(self):
        import xml.dom.minidom
        for f in glob.glob(os.path.join(ROOT, "static/img/games/covers/*.svg")):
            xml.dom.minidom.parse(f)

    def test_suite_manners(self):
        """A game keeps no data, calls nothing outside and can be finished by the test robot."""
        for f in glob.glob(os.path.join(ROOT, "static/js/games/*.js")):
            n, t = os.path.basename(f), read(f)
            if n in ("engine.js", "topics.js", "download.js"):
                continue
            for bad in ("localStorage", "sessionStorage", "fetch(", "XMLHttpRequest", "document.cookie", "https://", "—"):
                self.assertNotIn(bad, t.replace("http://www.w3.org", ""), n)
            self.assertIn("bot", t, n)

    def test_start_screens(self):
        for p in GAMES:
            if os.path.basename(p) in OWN:
                continue
            t = read(p)
            m = re.search(r'<!--lls-cover game="([\w-]+)"-->', t)
            self.assertTrue(m, p + ": no start screen")
            self.assertIn(m.group(1), self.covers)
            self.assertTrue("/js/game-feel.js" in t, p)
            self.assertTrue("gcov-on" in t, p)

    def test_every_cover_is_a_page_with_a_picture(self):
        for slug, c in self.covers.items():
            self.assertTrue(os.path.exists(os.path.join(ROOT, "content/resources", slug + ".md")), slug)
            self.assertTrue(os.path.exists(os.path.join(ROOT, "assets/page-art", slug + ".svg")), slug)
            self.assertIn(c["kind"], ("maths", "science"))
            self.assertLess(len(c["line"]), 110, slug)

    def test_no_system_pictures(self):
        """The site draws its own: emoji look different on every device."""
        for p in GAMES:
            found = set(re.findall(r"[\U0001F300-\U0001FAFF]", read(p)))
            self.assertEqual(found, set(), os.path.basename(p))

    def test_drawings_are_not_capped_by_the_site_css(self):
        """main.css caps div, svg and canvas on phones; the stage must opt out or drawings and taps drift apart."""
        css = read(os.path.join(ROOT, "static/css/games.css"))
        self.assertIn(".llg-fit,.llg-svg,.llg-cv{max-width:none!important;min-height:0!important}", css)


if __name__ == "__main__":
    unittest.main()
