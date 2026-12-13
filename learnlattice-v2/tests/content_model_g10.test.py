#!/usr/bin/env python3
"""Self-tests for the Grade 10 content model data (docs/content-model-grade-10.md). Source-level, no build:
the criteria framework registry is well formed (default exists, myp-2014 is A to D for both subjects,
myp-enhanced is marked reported with no mark ranges), data/criteria.yaml and data/rubric_cards.yaml carry a Year 5
strand list per criterion with the same strand counts as Year 3, the Year 5 strands are not the Year 3 strands
(so they are not copied wording), the alignment label list is the agreed controlled list, the exam_practice schema
lists the six fields, and no data file uses an em dash.
Run: python3 tests/content_model_g10.test.py"""
import os
import unittest

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA = os.path.join(ROOT, "data")


def load(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def text(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as fh:
        return fh.read()


class Frameworks(unittest.TestCase):
    def setUp(self):
        self.reg = load("criteria_frameworks.yaml")

    def test_default(self):
        self.assertEqual(self.reg["default"], "myp-2014")
        self.assertIn(self.reg["default"], self.reg["frameworks"])

    def test_myp_2014(self):
        fw = self.reg["frameworks"]["myp-2014"]
        self.assertEqual(fw["status"], "current")
        for subj in ("math", "science"):
            self.assertEqual([c["key"] for c in fw["criteria"][subj]], ["A", "B", "C", "D"])
            self.assertTrue(all(c.get("max") == 8 and c.get("name") for c in fw["criteria"][subj]))

    def test_myp_enhanced_reported(self):
        fw = self.reg["frameworks"]["myp-enhanced"]
        self.assertEqual(fw["status"], "reported")
        for subj in ("math", "science"):
            names = [c["name"] for c in fw["criteria"][subj]]
            self.assertEqual(names, ["Knowing and understanding", "Investigating", "Exploring beyond the classroom"])
            for c in fw["criteria"][subj]:
                self.assertEqual(c.get("status"), "reported")
                self.assertNotIn("max", c, "no mark ranges until the IB publishes them")

    def test_criteria_data_names_framework(self):
        self.assertEqual(load("criteria.yaml")["framework"], "myp-2014")
        self.assertEqual(load("rubric_cards.yaml")["framework"], "myp-2014")


class Year5(unittest.TestCase):
    def test_criteria_yaml(self):
        data = load("criteria.yaml")
        for subj in ("math", "science"):
            for c in data[subj]:
                y5 = (c.get("year5") or {}).get("strands") or []
                self.assertEqual(len(y5), len(c["strands"]), "%s %s" % (subj, c["criterion"]))
                for s in y5:
                    self.assertNotIn(s, c["strands"], "Year 5 strand copies the Year 3 one: %s" % s)
                    self.assertNotIn("Year 5", s)

    def test_rubric_cards(self):
        data = load("rubric_cards.yaml")
        crit = {c["criterion"]: c for c in load("criteria.yaml")["math"]}
        for letter in "ABCD":
            card = data[letter]
            y5 = card["year5"]["strands"]
            self.assertEqual(len(y5), len(card["strands"]))
            self.assertEqual(y5, crit[letter]["year5"]["strands"], "maths Year 5 strands must agree across files")


class Alignment(unittest.TestCase):
    def test_labels(self):
        keys = [l["key"] for l in load("alignment.yaml")["labels"]]
        self.assertEqual(sorted(keys), sorted(["MYP", "IGCSE", "GCSE", "KS3", "KS4", "NGSS", "Common Core", "IB DP prep"]))
        for l in load("alignment.yaml")["labels"]:
            self.assertTrue(l.get("framework"))


class ContentModel(unittest.TestCase):
    def test_exam_practice_schema(self):
        cm = load("content_model.yaml")
        self.assertEqual(cm["exam_practice"]["fields"], ["subject", "criteria", "format", "task_style", "duration", "session"])
        self.assertIn("Exam Practice", [t["name"] for t in cm["resource_types"]])
        self.assertEqual(set(cm["tiers"]), {"standard", "extended"})
        self.assertEqual(set(cm["sciences_courses"]), {"integrated", "biology", "chemistry", "physics"})

    def test_no_em_dashes(self):
        for name in ("criteria_frameworks.yaml", "alignment.yaml", "content_model.yaml", "criteria.yaml", "rubric_cards.yaml"):
            self.assertNotIn("—", text(name), name)


if __name__ == "__main__":
    unittest.main()
