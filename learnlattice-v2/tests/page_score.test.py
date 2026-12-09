#!/usr/bin/env python3
"""Self-tests for tools/page_score.py (the Flagship gap on /review/, docs/flagship-standard.md).
Run: python3 tests/page_score.test.py"""
import json
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import page_score as ps  # noqa: E402

TEMPLATE = """---
title: "Bare Task (Grade 7)"
date: 2026-01-01
description: "A thin page."
subjects: ["Mathematics"]
resource_types: ["Investigation"]
---

## The Hook

Some text. 3 + 4 = 7 and 2 + 2 = 4 and 5 + 5 = 10. See [the other page](/resources/full/) and [a dead one](/resources/nowhere/).
"""

FULL = """---
title: "Full Task: MYP Criterion D (Grade 7)"
date: 2026-01-01
description: "Everything."
hook: "Which plan?"
duration: "2 lessons"
difficulty: "meeting"
subjects: ["Mathematics"]
resource_types: ["Summative Task"]
statement_of_inquiry: "Models help."
key-concepts: ["Relationships"]
global-contexts: ["Globalization and Sustainability"]
seo_title: "Full Task: MYP Criterion D (Grade 7) | LearnLattice"
seo_description: "Free MYP Criterion D task with a task-specific rubric, worked mark scheme, annotated samples at three levels and an editable Word pack for teachers."
warmup: "Go."
teacher_moves:
  - {title: a, description: a}
  - {title: b, description: b}
  - {title: c, description: c}
misconceptions:
  - {myth: a, why: a, truth: a}
  - {myth: b, why: b, truth: b}
  - {myth: c, why: c, truth: c}
listen_for: [{level: "3-4", phrase: a}, {level: "5-6", phrase: b}, {level: "7-8", phrase: c}]
self_check: [{level: a, items: [a]}]
sentence_starters: {meeting: [a]}
exit_ticket: [a]
quick_check: [{q: a, a: a}, {q: b, a: b}, {q: c, a: c}]
differentiated: {approaching: a, meeting: b, exceeding: c}
timeline: "0-10 min"
parent_summary: "Ask them."
journal_prompts: [a]
summary_card:
  visual: demo
  steps: ["one", "two", "three"]
  level_top: "Finds both points"
pack_docx: /downloads/packs/full.docx
---

## The Hook

Hook.

## Why This Task Works

Why.

## Student Task Sheet

### Part A: One

### Part B: Two

### Part C: Three

## Task-Specific Rubric

| Level | The student... | In this task, that looks like... |
|---|---|---|
| 1–2 | a | a |
| 3–4 | b | b |
| 5–6 | c | c |
| 7–8 | d | d |

## Marking Guide

### Sample response at level 3–4

### Sample response at level 5–6

### Sample response at level 7–8

## Teaching Notes

WORDS
"""

GAME = """---
title: "Some Game"
resource_types: ["Game"]
subjects: ["Science", "Biology"]
game_url: "/games/some.html?embed=1"
---

## How to Use This Game

Text.
"""


class PageScoreTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        for d in ("content/resources", "content/labs", "content/blog", "data/maths_checks",
                  "layouts/partials/pack-visuals", "static/downloads/packs", "static/games", "tools"):
            os.makedirs(os.path.join(self.tmp, d))
        self.write("hugo.toml", '[params]\n  retired_urls = ["/resources/old/"]\n')
        self.write("layouts/partials/pack-visuals/demo.html", "<svg></svg>")
        self.write("static/downloads/packs/full.docx", "x")
        self.write("static/games/some.html", "<html></html>")
        self.write("content/resources/bare.md", TEMPLATE)
        self.write("content/resources/full.md", FULL.replace("WORDS", " ".join(["word"] * 2600)))
        self.write("content/resources/some-game.md", GAME)
        self.write("content/resources/shell.md", "---\ntitle: S\nshell: true\nnoindex: true\n---\n")
        self.write("content/resources/hidden.md", "---\ntitle: H\nnoindex: true\n---\n")
        self.write("content/resources/_index.md", "---\ntitle: R\n---\n")
        self.write("data/maths_checks/a.yaml", "".join(
            "- page: resources/full\n  what: x\n  compute: \"1+1\"\n  fmt: \"d\"\n  expect: \"2\"\n" for _ in range(3)))

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def write(self, rel, text):
        path = os.path.join(self.tmp, rel)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)
        return path

    def rows(self):
        return {r["page"]: r for r in ps.score_all(self.tmp)}

    def test_live_pages_only(self):
        self.assertEqual(sorted(self.rows()), ["resources/bare", "resources/full", "resources/some-game"])

    def test_flagship_scores_100(self):
        r = self.rows()["resources/full"]
        self.assertEqual(r["type"], "task")
        self.assertEqual(r["score"], 100, r["missing"])
        self.assertEqual(r["band"], "flagship")
        self.assertTrue(r["flagship"])

    def test_template_page_low_with_missing_items_biggest_first(self):
        r = self.rows()["resources/bare"]
        self.assertLess(r["score"], 20)
        self.assertEqual(r["band"], "template")
        self.assertIn("Word pack (pack_docx, built by gen_packs.py)", r["missing"])
        self.assertEqual(r["missing_keys"][0], "kit")  # the biggest weight comes first
        broken = [m for m in r["missing"] if m.startswith("Fix broken")]
        self.assertEqual(broken, ["Fix broken internal links: /resources/nowhere/"])

    def test_retired_link_is_broken(self):
        self.write("content/resources/bare.md", TEMPLATE.replace("/resources/nowhere/", "/resources/old/"))
        self.assertIn("Fix broken internal links: /resources/old/", self.rows()["resources/bare"]["missing"])

    def test_game_not_forced_into_word_pack_shape(self):
        r = self.rows()["resources/some-game"]
        self.assertEqual(r["type"], "game")
        self.assertFalse(any("Word pack" in m or "rubric" in m.lower() for m in r["missing"]))
        self.assertIn("## How to Use / How to Play (modes, controls, time)", r["passed"])
        os.remove(os.path.join(self.tmp, "static/games/some.html"))
        self.assertIn("game_url points at a game file in static/games", self.rows()["resources/some-game"]["missing"])

    def test_pins_not_applicable_without_numbers(self):
        self.write("content/resources/words.md", TEMPLATE.replace('["Mathematics"]', '["Science", "Biology"]')
                   .replace("3 + 4 = 7 and 2 + 2 = 4 and 5 + 5 = 10", "no sums"))
        r = self.rows()["resources/words"]
        self.assertFalse(any("Maths pins" in m for m in r["missing"]))
        self.assertIn("Link the matching virtual lab (lab: /labs/...)", r["missing"])  # science page

    def test_data_file_round_trip_and_check(self):
        rows = ps.score_all(self.tmp)
        text = ps.data_text(rows)
        self.assertEqual(text, ps.data_text(list(reversed(rows))))  # deterministic, sorted by page
        import yaml
        data = yaml.safe_load(text)
        self.assertEqual(len(data["pages"]), 3)
        for p in data["pages"]:
            self.assertLessEqual(len(p["missing"]), ps.TOP_MISSING)
            for k in p["missing"]:
                self.assertIn("%s.%s" % (p["type"], k), data["labels"])
        self.assertNotIn("—", text)
        ok, msg = ps.check_current(self.tmp)
        self.assertFalse(ok)
        self.assertIn("missing", msg)
        self.write(ps.DATA_FILE, text)
        self.assertTrue(ps.check_current(self.tmp)[0])
        self.write("content/resources/bare.md", TEMPLATE + "\n## Teaching Notes\n\nMore.\n")
        ok, msg = ps.check_current(self.tmp)
        self.assertFalse(ok)
        self.assertIn("resources/bare", msg)

    def test_cli_filters_and_json(self):
        out = os.path.join(self.tmp, "out.json")
        self.assertEqual(ps.main(["--root", self.tmp, "--below", "50", "--json", out]), 0)
        with open(out, encoding="utf-8") as fh:
            data = json.load(fh)
        self.assertTrue(data and all(r["score"] < 50 for r in data))
        self.assertEqual(ps.main(["--root", self.tmp, "--check"]), 1)
        self.assertEqual(ps.main(["--root", self.tmp, "--write"]), 0)
        self.assertEqual(ps.main(["--root", self.tmp, "--check"]), 0)


class RealSiteTest(unittest.TestCase):
    def test_review_yaml_matches_types_and_bands(self):
        import yaml
        with open(os.path.join(ROOT, "data", "review.yaml"), encoding="utf-8") as fh:
            rv = yaml.safe_load(fh)
        self.assertEqual([t["key"] for t in rv["flagship_types"]], ps.TYPES)
        self.assertEqual([(b["min"], b["key"]) for b in rv["flagship_bands"]], ps.BANDS)

    def test_named_flagships_reach_the_flagship_band(self):
        rows = {r["page"]: r for r in ps.score_all(ROOT)}
        for slug in ("the-mobile-phone-plan-problem", "the-pendulum-clock-challenge", "stretching-a-spring-criterion-c"):
            r = rows.get("resources/" + slug)
            if r:  # pages may be renamed later; the bar is what matters
                self.assertGreaterEqual(r["score"], 85, (slug, r["missing"]))


if __name__ == "__main__":
    unittest.main(verbosity=1)
