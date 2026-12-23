#!/usr/bin/env python3
"""Self-tests for the EAL hub pages (/eal/, /eal/teacher-guide/, /eal/graphic-organizers/, /eal/writing-guides/).
Source-level checks, no build: the fixture and data/eal/units.yaml (when present) carry every field the hub reads,
every citation key used in the EAL layouts exists in data/eal_sources.yaml, the retired iframe tools redirect,
and the hub never links a unit word page without checking that it exists.
Run: python3 tests/eal_hub.test.py"""
import glob
import os
import re
import unittest

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LAYOUTS = [os.path.join(ROOT, "layouts", "pages", f) for f in ("eal.html", "eal-teacher-guide.html", "eal-organizers.html", "eal-writing.html")]
UNIT_KEYS = {"id", "title", "subject", "grades", "colour", "icon", "summary", "links", "big_idea"}
TERM_KEYS = {"id", "term", "tier"}


def load(path):
    with open(path, encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


class UnitsSchema(unittest.TestCase):
    def check_units(self, units):
        self.assertIsInstance(units, list)
        self.assertGreater(len(units), 0)
        for u in units:
            self.assertTrue(UNIT_KEYS <= set(u), "unit %s lacks %s" % (u.get("id"), UNIT_KEYS - set(u)))
            self.assertIn(u["subject"], ("Science", "Mathematics"))
            self.assertTrue(all(isinstance(g, int) for g in u["grades"]))
            self.assertRegex(u["colour"], r"^#[0-9A-Fa-f]{6}$")
            for link in u["links"]:
                self.assertTrue(link["url"].startswith("/"), link)

    def test_fixture(self):
        self.check_units(load(os.path.join(HERE, "fixtures", "eal", "units.yaml")))
        for f in glob.glob(os.path.join(HERE, "fixtures", "eal", "terms", "*.yaml")):
            for t in load(f):
                self.assertTrue(TERM_KEYS <= set(t), t)
                self.assertIn(t["tier"], (1, 2, 3))

    def test_real_data_when_present(self):
        path = os.path.join(ROOT, "data", "eal", "units.yaml")
        if not os.path.exists(path):
            self.skipTest("data/eal/units.yaml not present (hub falls back to the four pilot units)")
        self.check_units(load(path))


class Layouts(unittest.TestCase):
    def test_citations_exist(self):
        sources = load(os.path.join(ROOT, "data", "eal_sources.yaml"))
        for path in LAYOUTS:
            for key in re.findall(r'partial "eal-hub/cite\.html" "([a-z0-9-]+)"', read(path)):
                self.assertIn(key, sources, "%s cites unknown source %s" % (os.path.basename(path), key))
            for keys in re.findall(r'partial "eal-hub/sources\.html" \(slice ([^)]*)\)', read(path)):
                for key in re.findall(r'"([a-z0-9-]+)"', keys):
                    self.assertIn(key, sources)

    def test_sources_have_notes(self):
        for key, s in load(os.path.join(ROOT, "data", "eal_sources.yaml")).items():
            for field in ("short", "title", "publisher", "note"):
                self.assertTrue(s.get(field), "%s lacks %s" % (key, field))
            self.assertNotIn("—", s["note"], "em dash in %s" % key)

    def test_unit_links_are_checked(self):
        units = read(os.path.join(ROOT, "layouts", "partials", "eal-hub", "units.html"))
        self.assertIn('where site.Pages "RelPermalink"', units, "unit word pages must be linked only when built")
        hub = read(LAYOUTS[0])
        self.assertIn(".url | default", hub, "a unit without its own page must still get a link that works")

    def test_no_em_dashes_in_new_text(self):
        for path in LAYOUTS + glob.glob(os.path.join(ROOT, "content", "pages", "eal*.md")):
            text = re.sub(r"\{\{/\*.*?\*/\}\}", "", read(path), flags=re.S)
            self.assertNotIn("—", text, os.path.basename(path))


class Redirects(unittest.TestCase):
    def test_retired_tools_redirect(self):
        rules = {}
        for line in read(os.path.join(ROOT, "static", "_redirects")).splitlines():
            parts = line.split()
            if len(parts) >= 2 and not line.startswith("#"):
                rules[parts[0]] = parts[1:]
        self.assertEqual(rules["/eal/word-wall/"][0], "/eal/#units")
        self.assertEqual(rules["/eal/vocab-cards/"][0], "/eal/#units")
        for old in ("word-wall.md", "vocab-flip-cards.md"):
            self.assertFalse(os.path.exists(os.path.join(ROOT, "content", "pages", old)))
        for page in ("graphic-organizers.md", "writing-guides.md"):
            fm = read(os.path.join(ROOT, "content", "pages", page))
            self.assertNotIn("tool_src", fm, "%s is still an iframe page" % page)


if __name__ == "__main__":
    unittest.main()
