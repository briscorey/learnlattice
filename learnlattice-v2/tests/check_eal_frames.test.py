#!/usr/bin/env python3
"""Self-tests for tools/check_eal_frames.py (validator of data/eal/frames.yaml) and
tools/gen_eal_frames.py (Word sets in static/downloads/eal/). Run: python3 tests/check_eal_frames.test.py"""
import copy
import os
import shutil
import sys
import tempfile
import unittest

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import check_eal_frames as cf  # noqa: E402

DATA = os.path.join(ROOT, "data", "eal", "frames.yaml")


def load():
    with open(DATA, encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def term(data, tid):
    return next(t for t in data["command_terms"] if t["id"] == tid)


class ValidatorTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base = load()
        cls.urls = cf.site_urls()

    def errs(self, data, urls=False):
        return cf.validate(data, self.urls if urls else None)

    def assertError(self, data, needle):
        errs = self.errs(data)
        self.assertTrue(any(needle in e for e in errs), "expected %r in %s" % (needle, errs))

    def test_real_file_is_valid(self):
        self.assertEqual(self.errs(self.base, urls=True), [])

    def test_required_terms_present(self):
        ids = [t["id"] for t in self.base["command_terms"]]
        for need in cf.REQUIRED_TERMS:
            self.assertIn(need, ids)

    def test_missing_tier(self):
        d = copy.deepcopy(self.base)
        del term(d, "explain")["tier2"]
        self.assertError(d, "explain: tier2 must be a list")

    def test_tier_counts(self):
        d = copy.deepcopy(self.base)
        term(d, "state")["tier3"] = ["is", "are"]
        self.assertError(d, "tier3 needs 6-10 items")
        d = copy.deepcopy(self.base)
        term(d, "state")["tier1"] = ["The ___ is ___."]
        self.assertError(d, "tier1 needs 2-4 items")

    def test_frame_needs_blank(self):
        d = copy.deepcopy(self.base)
        term(d, "state")["tier1"][0] = "The answer is five."
        self.assertError(d, "has no blank")

    def test_meaning_length(self):
        d = copy.deepcopy(self.base)
        term(d, "state")["meaning"] = " ".join(["word"] * 16)
        self.assertError(d, "meaning has 16 words")

    def test_invalid_criteria(self):
        d = copy.deepcopy(self.base)
        term(d, "state")["criteria"] = {"science": ["E"]}
        self.assertError(d, "invalid letter 'E'")
        d = copy.deepcopy(self.base)
        term(d, "state")["criteria"] = {"history": ["A"]}
        self.assertError(d, "is not one of")

    def test_model_subject_must_be_tagged(self):
        d = copy.deepcopy(self.base)
        term(d, "design")["models"][0]["subject"] = "maths"
        self.assertError(d, "has no maths criteria")

    def test_missing_required_term(self):
        d = copy.deepcopy(self.base)
        d["command_terms"] = [t for t in d["command_terms"] if t["id"] != "verify"]
        self.assertError(d, "command terms missing: verify")

    def test_em_dash_and_american_spelling(self):
        d = copy.deepcopy(self.base)
        term(d, "state")["tip"] = "One fact — no reason."
        self.assertError(d, "em-dash")
        d = copy.deepcopy(self.base)
        term(d, "state")["tip"] = "Analyze the color."
        self.assertError(d, "American spelling")

    def test_bool_like_key(self):
        d = copy.deepcopy(self.base)
        d["meta"]["tiers"][0] = dict(d["meta"]["tiers"][0], n=1)
        self.assertError(d, "reads as a boolean")

    def test_activity_rules(self):
        d = copy.deepcopy(self.base)
        g = next(x for x in d["genres"] if x["activity"]["type"] == "sort")
        g["activity"]["groups"][1]["items"].append(g["activity"]["groups"][0]["items"][0])
        self.assertError(d, "is in two groups")
        d = copy.deepcopy(self.base)
        g = next(x for x in d["genres"] if x["activity"]["type"] == "order")
        g["activity"]["items"] = g["activity"]["items"][:2]
        self.assertError(d, "order needs 3+ strips")
        d = copy.deepcopy(self.base)
        d["genres"][0]["activity"]["type"] = "match"
        self.assertError(d, "type must be order or sort")

    def test_bad_url(self):
        d = copy.deepcopy(self.base)
        term(d, "state")["models"][0]["url"] = "/labs/no-such-lab/"
        errs = cf.validate(d, self.urls)
        self.assertTrue(any("not a page in content/" in e for e in errs), errs)

    def test_icon_must_exist(self):
        d = copy.deepcopy(self.base)
        d["genres"][0]["icon"] = "🔮"
        self.assertError(d, "is not a symbol")

    def test_word_problems(self):
        d = copy.deepcopy(self.base)
        d["word_problems"]["operations"][0]["words"] = ["sum"]
        self.assertError(d, "needs 4+ key words")


class CheckEalIntegrationTest(unittest.TestCase):
    """tools/check_eal.py (the one EAL checker in CI) runs these rules on data/eal/frames.yaml."""

    def test_check_eal_reports_frames_errors(self):
        import check_eal
        tmp = tempfile.mkdtemp()
        try:
            shutil.copytree(os.path.join(ROOT, "data"), os.path.join(tmp, "data"))
            for sub in ("content", "layouts", "static/icons"):
                shutil.copytree(os.path.join(ROOT, sub), os.path.join(tmp, sub))
            errors, _, stats = check_eal.check(tmp)
            self.assertEqual(errors, [])
            self.assertEqual(stats.get("_frames"), (25, 9))
            p = os.path.join(tmp, "data", "eal", "frames.yaml")
            with open(p, encoding="utf-8") as fh:
                raw = fh.read()
            with open(p, "w", encoding="utf-8") as fh:
                fh.write(raw.replace("    - tier: 1\n", "    - n: 1\n", 1))
            errors, _, _ = check_eal.check(tmp)
            self.assertTrue(any(e.startswith("frames.yaml:") and "boolean" in e for e in errors), errors)
        finally:
            shutil.rmtree(tmp)


class GeneratorTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_generate_and_check(self):
        import gen_eal_frames as gen
        try:
            import docx  # noqa: F401
        except ImportError:
            self.skipTest("python-docx not installed")
        out = gen.generate(out_dir=self.tmp, quiet=True)
        self.assertEqual(len(out), 3)
        self.assertEqual(gen.check(out_dir=self.tmp), [])
        first = [open(p, "rb").read() for p in out]
        gen.generate(out_dir=self.tmp, quiet=True)
        self.assertEqual(first, [open(p, "rb").read() for p in out], "Word files must be reproducible")
        sci = gen.docx_text(os.path.join(self.tmp, gen.FILES["science"]))
        self.assertIn("Explain", sci)
        self.assertNotIn("Prove", sci.split("Command terms by criterion")[1].split("\n")[0])
        genres = gen.docx_text(os.path.join(self.tmp, gen.FILES["genres"]))
        self.assertIn("Answer key", genres)
        self.assertNotIn("—", sci + genres)
        # a stale file is reported
        data = load()
        data["command_terms"][0]["tip"] += " Changed."
        alt = os.path.join(self.tmp, "frames.yaml")
        with open(alt, "w", encoding="utf-8") as fh:
            yaml.safe_dump(data, fh, allow_unicode=True)
        errs = gen.check(data_path=alt, out_dir=self.tmp)
        self.assertEqual(len(errs), 3)
        self.assertIn("out of date", errs[0])

    def test_committed_files_are_current(self):
        import gen_eal_frames as gen
        self.assertEqual(gen.check(), [])


if __name__ == "__main__":
    unittest.main(verbosity=1)
