#!/usr/bin/env python3
"""Self-tests for tools/check_eal.py (the EAL word banks in data/eal/).
Run: python3 tests/check_eal.test.py   (needs only PyYAML)

Each test builds a tiny fake site (content/, data/eal/, layouts/partials/eal/pics/), breaks one thing on purpose
and checks that the right error is reported. The last test runs the checker on the real site."""
import os
import shutil
import sys
import tempfile
import unittest

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_eal as ce  # noqa: E402

SVG = '<svg class="eal-pic" viewBox="0 0 64 64" width="64" height="64" stroke="currentColor"><circle cx="32" cy="32" r="9"/></svg>\n'
TIER = [3] * 20 + [2] * 3 + [1] * 2


def make_terms(prefix, n=25):
    out = []
    for i in range(n):
        out.append({
            "id": "%s-word-%d" % (prefix, i), "term": "word%d" % i, "pos": "noun", "tier": TIER[i % len(TIER)],
            "def": "A short and simple meaning.", "example": "We used word%d in the lab." % i,
            "picture": "pic", "zh_hans": "过滤", "zh_hant": "過濾", "ko": "여과", "ja": "ろ過", "review": True,
        })
    return out


def unit(uid, url="/labs/mix/"):
    return {"id": uid, "title": "Mix", "subject": "Science", "grades": [6, 7], "colour": "#1D9E75", "icon": "x",
            "summary": "One sentence.", "big_idea": "One idea.", "links": [{"label": "Lab", "url": url}]}


class CheckEal(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.write("content/labs/mix.md", '---\ntitle: "Mix"\n---\n')
        self.write("content/worksheets/algebra/brackets.md", '---\ntitle: "B"\nurl: "/worksheets/algebra/expanding-brackets/"\n---\n')
        self.write("layouts/partials/eal/pics/pic.html", SVG)
        self.units = [unit("mix")]
        self.terms = {"mix": make_terms("mix")}

    def tearDown(self):
        shutil.rmtree(self.root)

    def write(self, rel, text):
        path = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)

    def run_check(self):
        self.write("data/eal/units.yaml", yaml.safe_dump(self.units, allow_unicode=True))
        for uid, terms in self.terms.items():
            self.write("data/eal/terms/%s.yaml" % uid, yaml.safe_dump(terms, allow_unicode=True))
        errors, warnings, stats = ce.check(self.root)
        return errors, warnings, stats

    def assertError(self, needle):
        errors, _, _ = self.run_check()
        self.assertTrue(any(needle in e for e in errors), "expected an error containing %r, got %r" % (needle, errors))

    # ---- passes ----
    def test_valid_bank_passes(self):
        errors, warnings, stats = self.run_check()
        self.assertEqual(errors, [])
        self.assertEqual(stats["mix"], {1: 2, 2: 3, 3: 20})

    def test_front_matter_url_and_anchor_resolve(self):
        self.units[0]["links"].append({"label": "Gen", "url": "/worksheets/algebra/expanding-brackets/#week-2"})
        self.assertEqual(self.run_check()[0], [])

    def test_unused_picture_is_only_a_warning(self):
        self.write("layouts/partials/eal/pics/spare.html", SVG)
        errors, warnings, _ = self.run_check()
        self.assertEqual(errors, [])
        self.assertTrue(any("spare.html" in w for w in warnings))

    # ---- units.yaml ----
    def test_missing_terms_file(self):
        self.units.append(unit("cells"))
        self.assertError("terms/cells.yaml is missing")

    def test_orphan_terms_file(self):
        self.terms["ghost"] = make_terms("ghost")
        self.assertError("ghost.yaml has no unit")

    def test_link_must_resolve(self):
        self.units[0]["links"][0]["url"] = "/labs/nowhere/"
        self.assertError("does not resolve to a content file")

    def test_unit_unknown_key_and_bad_colour(self):
        self.units[0]["colur"] = "#123456"
        self.units[0]["colour"] = "green"
        errors, _, _ = self.run_check()
        self.assertTrue(any("unknown key colur" in e for e in errors))
        self.assertTrue(any("colour must be" in e for e in errors))

    def test_unit_subject(self):
        self.units[0]["subject"] = "Maths"
        self.assertError("subject must be one of")

    # ---- terms ----
    def test_too_few_terms(self):
        self.terms["mix"] = self.terms["mix"][:24]
        self.assertError("has 24 terms")

    def test_ids_unique_across_units(self):
        self.units.append(unit("cells"))
        cells = make_terms("cells")
        cells[0]["id"] = "mix-word-3"
        self.terms["cells"] = cells
        self.assertError("already used in terms/mix.yaml")

    def test_def_length(self):
        self.terms["mix"][0]["def"] = " ".join(["word"] * 16)
        self.assertError("def has 16 words")

    def test_missing_picture_partial(self):
        self.terms["mix"][0]["picture"] = "no-such-pic"
        self.assertError("no-such-pic.html is missing")

    def test_picture_needs_currentcolor_and_viewbox(self):
        self.write("layouts/partials/eal/pics/pic.html", '<svg viewBox="0 0 24 24" stroke="#000"></svg>')
        errors, _, _ = self.run_check()
        self.assertTrue(any("not a 64x64 SVG" in e for e in errors))
        self.assertTrue(any("currentColor" in e for e in errors))

    def test_empty_translation(self):
        self.terms["mix"][0]["ja"] = ""
        self.assertError("ja is empty")

    def test_missing_translation(self):
        del self.terms["mix"][0]["zh_hant"]
        self.assertError("missing key zh_hant")

    def test_korean_needs_hangul(self):
        self.terms["mix"][0]["ko"] = "過濾"
        self.assertError("has no Hangul")

    def test_no_romanisation(self):
        self.terms["mix"][0]["ja"] = "roka ろ過"
        self.assertError("has Latin letters")

    def test_chinese_needs_han(self):
        self.terms["mix"][0]["zh_hans"] = "여과"
        self.assertError("has no Chinese characters")

    def test_script_mix_up(self):
        self.terms["mix"][0]["zh_hans"] = "過濾"
        self.terms["mix"][1]["zh_hant"] = "过滤"
        errors, _, _ = self.run_check()
        self.assertTrue(any("zh_hans" in e and "traditional" in e for e in errors))
        self.assertTrue(any("zh_hant" in e and "simplified" in e for e in errors))

    def test_review_must_be_true(self):
        self.terms["mix"][0]["review"] = False
        self.assertError("review must be true")

    def test_every_tier_present(self):
        for t in self.terms["mix"]:
            t["tier"] = 3
        self.assertError("no tier 1 words")

    def test_bad_tier_and_pos(self):
        self.terms["mix"][0]["tier"] = 4
        self.terms["mix"][1]["pos"] = "thing"
        errors, _, _ = self.run_check()
        self.assertTrue(any("tier must be" in e for e in errors))
        self.assertTrue(any("pos must be" in e for e in errors))

    def test_unknown_term_key(self):
        self.terms["mix"][0]["defn"] = "typo"
        self.assertError("unknown key defn")

    def test_example_uses_headword(self):
        self.terms["mix"][0]["example"] = "Something else entirely."
        self.assertError("does not use the headword")

    def test_em_dash(self):
        self.terms["mix"][0]["confusion"] = "Not this — that."
        self.assertError("em-dash")

    def test_duplicate_headword_in_unit(self):
        self.terms["mix"][1]["term"] = "word0"
        self.terms["mix"][1]["example"] = "We used word0 again."
        self.assertError("appears twice")

    # ---- the real site ----
    def test_real_site_passes(self):
        errors, _, stats = ce.check(ce.ROOT)
        self.assertEqual(errors, [])
        self.assertGreaterEqual(len(stats), 4)


if __name__ == "__main__":
    unittest.main(verbosity=1)
