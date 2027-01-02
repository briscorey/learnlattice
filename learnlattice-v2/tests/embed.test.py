#!/usr/bin/env python3
"""Tools for a class page on another site (/embed/): data, pictures, heights, headers and the code.
Run from learnlattice-v2: python3 tests/embed.test.py"""
import glob
import json
import os
import re
import subprocess
import unittest

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def path(p):
    return os.path.join(ROOT, p)


def read(p):
    with open(path(p), encoding="utf-8") as f:
        return f.read()


class Embed(unittest.TestCase):
    def setUp(self):
        self.tools = yaml.safe_load(read("data/embed_tools.yaml"))
        self.heights = yaml.safe_load(read("data/embed_heights.yaml"))
        self.keys = [t["k"] for g in ("maths", "science", "class") for t in self.tools[g]]

    def test_every_interactive_is_listed_or_skipped(self):
        files = {os.path.basename(f)[:-5] for f in glob.glob(path("static/interactives/*.html"))}
        self.assertEqual(files, set(self.keys) | set(self.tools["skip"]))
        self.assertEqual(len(self.keys), len(set(self.keys)))

    def test_each_has_a_picture_and_a_height(self):
        labs = ["lab-" + os.path.basename(f)[:-3] for f in glob.glob(path("content/labs/*.md")) if not f.endswith("_index.md")]
        for k in self.keys + labs:
            with self.subTest(k):
                self.assertTrue(700 <= self.heights.get(k, 0) <= 2400, "run tools/gen_embed_tools.py")
        for k in self.keys:
            self.assertTrue(os.path.exists(path("static/img/explorers/%s.webp" % k)), k)

    def test_only_the_tools_may_be_framed(self):
        rule, free = "", []
        for line in read("static/_headers").split("\n"):
            if line.startswith("/"):
                rule = line.strip()
            elif line.strip() == "! X-Frame-Options":
                free.append(rule)
        self.assertEqual(sorted(free), ["/interactives/:name", "/labs/:lab/embed", "/labs/:lab/embed.html"])
        self.assertRegex(read("static/_headers"), r"(?m)^/\*\n(  .*\n)*  X-Frame-Options: SAMEORIGIN$")

    def test_code(self):
        out = subprocess.run(["node", "-e", "const e=require('./static/js/embed.js');console.log(JSON.stringify(e.code({t:'A \"b\" & <c>',s:'/labs/x/embed',u:'/labs/x/',h:900},'https://learnlattice.org')))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
        code = json.loads(out)
        self.assertIn('src="https://learnlattice.org/labs/x/embed"', code)
        self.assertIn('title="A &quot;b&quot; &amp; &lt;c>"', code)
        self.assertIn('<a href="https://learnlattice.org/labs/x/">Free from LearnLattice</a>', code)
        self.assertEqual(len(re.findall("<iframe", code)), 1)


if __name__ == "__main__":
    unittest.main()
