#!/usr/bin/env python3
"""The "MYP now / Enhanced MYP" switch: data/enhanced_units.yaml against the units and the reported themes.
Run from learnlattice-v2: python3 tests/myp_switch.test.py"""
import os
import re
import unittest

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return yaml.safe_load(f)


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()


class Switch(unittest.TestCase):
    def setUp(self):
        self.units = load("data/enhanced_units.yaml")
        self.myp = load("data/enhanced_myp.yaml")
        lib = load("data/units.yaml")
        self.ids = [u["id"] for s in ("maths", "science") for u in lib[s]]

    def test_every_unit_has_one_suggestion(self):
        self.assertEqual(sorted(self.ids), sorted(self.units))

    def test_themes_and_questions(self):
        seen = set()
        for uid, u in self.units.items():
            with self.subTest(uid):
                self.assertIn(u["theme"], self.myp["themes"])
                q = u["question"]
                self.assertTrue(q.endswith("?") and q.count("?") == 1, q)
                self.assertLessEqual(len(q.split()), 16, q)
                self.assertNotIn(q, seen)
                seen.add(q)
                self.assertNotRegex(q + u.get("why", ""), "\u2014|\u2013")
        self.assertEqual({u["theme"] for u in self.units.values()}, set(self.myp["themes"]), "every theme has a unit")

    def test_every_global_context_has_one_theme(self):
        used = set()
        for uid in self.ids:
            used.add(re.search(r'^myp_global_context: "(.+)"', read("content/sequences/%s-unit.md" % uid), re.M).group(1))
        self.assertLessEqual(used, {t["from"] for t in self.myp["themes"].values()})
        self.assertEqual(len({t["from"] for t in self.myp["themes"].values()}), 6)

    def test_crosswalk_covers_a_to_d(self):
        for s in ("math", "science"):
            self.assertEqual([c["from"][0] for c in self.myp["crosswalk"][s]], list("ABCD"))

    def test_the_page_always_says_reported(self):
        self.assertIn("Reported, not final.", read("layouts/partials/myp/switch.html"))
        self.assertIn("reported, not final", read("layouts/sequences/unit.html"))


if __name__ == "__main__":
    unittest.main()
