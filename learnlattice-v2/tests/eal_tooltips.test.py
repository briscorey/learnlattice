#!/usr/bin/env python3
"""Self-tests for the EAL word support checks: content_lint `fm-eal` and check_built rule 21
(Language support panel + word glossary on pages with `eal_unit`, nothing on other pages).
Run: python3 tests/eal_tooltips.test.py   (needs only PyYAML)

Each test builds a tiny fake site in a temp folder and breaks one thing on purpose.
A real build against the fixture data: tests/fixtures/eal/tooltips/hugo.fixture.toml (see its header)."""
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_built as cb  # noqa: E402
import content_lint as cl  # noqa: E402

SWITCH = ('<div class="eal-switch" data-eal-switch role="group" aria-label="Home language"><span class="eal-switch-opts">'
          '<button type="button" data-lang="off" aria-pressed="true">Off</button>'
          '<button type="button" data-lang="zh_hans" lang="zh-Hans" aria-pressed="false">简体</button>'
          '<button type="button" data-lang="zh_hant" lang="zh-Hant" aria-pressed="false">繁體</button>'
          '<button type="button" data-lang="ko" lang="ko" aria-pressed="false">한국어</button>'
          '<button type="button" data-lang="ja" lang="ja" aria-pressed="false">日本語</button></span></div>')
ASSETS = ('<link rel="stylesheet" href="/css/eal-lang.css?v=1"><script defer src="/js/eal-lang.js?v=1"></script>'
          '<script defer src="/js/eal-tips.js?v=1"></script>')


def panel(chips=("mixture",), switch=SWITCH):
    cs = "".join('<li><button type="button" class="eal-chip" data-eal-chip="%s">%s</button></li>' % (c, c) for c in chips)
    return '<aside class="eal-panel" id="eal-support" aria-labelledby="eal-support-h"><h2 id="eal-support-h">Language support</h2>%s<ul>%s</ul></aside>' % (switch, cs)


def glossary(obj):
    return '<script type="application/json" id="eal-glossary">%s</script>' % (obj if isinstance(obj, str) else json.dumps(obj))


GOOD = {"s": ".labs-main", "c": "#1D9E75", "t": ["mixture|mixture|mix", "filtration|filtration|filter", "solution|solution"],
        "k": ["solution"], "n": 12, "u": "/eal/data/separating-mixtures.abc.json"}
DETAILS = {"w": {"mixture": {"t": "mixture", "d": "Two or more substances mixed."}, "filtration": {"t": "filtration", "d": "A way to separate."},
                 "solution": {"t": "solution", "d": "A liquid with something dissolved in it."}, "method": {"t": "method", "d": "A way of doing it."}}, "g": {}}


class Site(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.pub = os.path.join(self.root, "public")
        self.data = os.path.join(self.root, "data", "eal")

    def tearDown(self):
        shutil.rmtree(self.root)

    def write(self, rel, text):
        path = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)


class BuiltRule(Site):
    def setUp(self):
        super().setUp()
        self.write("content/labs/separating-mixtures.md", '---\ntitle: "Sep"\nlab: "separating-mixtures"\neal_unit: "separating-mixtures"\n---\n')
        self.write("content/labs/pendulum.md", '---\ntitle: "Pendulum"\nlab: "pendulum"\n---\n')
        self.write("data/eal/terms/separating-mixtures.yaml", "- id: mixture\n  term: mixture\n  tier: 3\n- id: filtration\n  term: filtration\n  tier: 3\n"
                   "- id: solution\n  term: solution\n  tier: 2\n- id: method\n  term: method\n  tier: 1\n")
        self.write("public/labs/pendulum/index.html", "<main>Pendulum</main>")
        self.write("public/eal/data/separating-mixtures.abc.json", json.dumps(DETAILS))

    def lab(self, html):
        self.write("public/labs/separating-mixtures/index.html", "<html><head>%s</head><body><main>%s</main></body></html>" % (ASSETS, html))

    def fails(self):
        return cb.check_eal(self.pub, root=self.root)

    def test_good_page_passes(self):
        self.lab(panel() + glossary(GOOD))
        self.assertEqual(self.fails(), [])

    def test_missing_panel_fails(self):
        self.lab(glossary(GOOD))
        f = self.fails()
        self.assertEqual(len(f), 1, f)
        self.assertIn("no Language support panel", f[0])

    def test_switch_without_all_languages_fails(self):
        self.lab(panel(switch=SWITCH.replace('<button type="button" data-lang="ja" lang="ja" aria-pressed="false">日本語</button>', "")) + glossary(GOOD))
        self.assertIn("home-language switch", " ".join(self.fails()))

    def test_bad_json_fails(self):
        self.lab(panel() + glossary('{"s": ".labs-main", "t": ['))
        self.assertIn("does not parse", " ".join(self.fails()))

    def test_empty_terms_fail(self):
        self.lab(panel() + glossary(dict(GOOD, t=[])))
        self.assertIn("non-empty list t", " ".join(self.fails()))

    def test_chip_missing_from_json_fails(self):
        self.lab(panel(chips=("mixture", "residue")) + glossary(GOOD))
        self.assertIn("residue", " ".join(self.fails()))

    def test_details_file_missing_fails(self):
        self.lab(panel() + glossary(dict(GOOD, u="/eal/data/nope.json")))
        self.assertIn("not in the build", " ".join(self.fails()))

    def test_tier1_word_in_body_list_fails(self):
        self.lab(panel() + glossary(dict(GOOD, t=GOOD["t"] + ["method|method"])))
        self.assertIn("tier-1 general words are underlined in body text: method", " ".join(self.fails()))

    def test_cap_over_12_fails(self):
        self.lab(panel() + glossary(dict(GOOD, n=30)))
        self.assertIn("cap underlines at 12", " ".join(self.fails()))

    def test_tier2_list_must_match(self):
        self.lab(panel() + glossary(dict(GOOD, k=[])))
        self.assertIn("exactly the tier-2 words (check solution)", " ".join(self.fails()))

    def test_details_lacking_a_word_fails(self):
        self.lab(panel() + glossary(dict(GOOD, t=GOOD["t"] + ["residue|residue"])))
        self.assertIn("lack term/definition for residue", " ".join(self.fails()))

    def test_missing_script_fails(self):
        self.write("public/labs/separating-mixtures/index.html", "<main>%s%s</main>" % (panel(), glossary(GOOD)))
        self.assertIn("eal-lang.js is not loaded", " ".join(self.fails()))

    def test_no_data_means_no_panel(self):
        os.remove(os.path.join(self.data, "terms", "separating-mixtures.yaml"))
        self.write("public/labs/separating-mixtures/index.html", "<main><p>Plain lab</p></main>")
        self.assertEqual(self.fails(), [])
        self.lab(panel() + glossary(GOOD))
        self.assertIn("must show no panel", " ".join(self.fails()))

    def test_page_without_eal_unit_must_not_load_tooltips(self):
        self.lab(panel() + glossary(GOOD))
        self.write("public/labs/pendulum/index.html", '<main>%s<script defer src="/js/eal-tips.js?v=1"></script></main>' % glossary(GOOD))
        f = self.fails()
        self.assertEqual(len(f), 1, f)
        self.assertIn("/labs/pendulum/", f[0])

    def test_data_dir_override(self):
        other = os.path.join(self.root, "fixture")
        os.makedirs(os.path.join(other, "terms"))
        self.lab(panel() + glossary(GOOD))
        self.assertIn("must show no panel", " ".join(cb.check_eal(self.pub, root=self.root, data_dir=other)))


class LintRule(Site):
    def setUp(self):
        super().setUp()
        self.write("hugo.toml", '[taxonomies]\n  tag = "tags"\n  subject = "subjects"\n')
        self.write("data/eal/units.yaml", "- id: separating-mixtures\n  title: Separating Mixtures\n- id: cells\n  title: Cells\n")

    def lint(self, fm):
        self.write("content/labs/x.md", "---\ntitle: \"X\"\n%s\n---\nA lab page with enough words to be a page.\n" % fm)
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            cl.main(["--root", self.root, os.path.join(self.root, "content", "labs", "x.md")])
        return [l for l in buf.getvalue().splitlines() if "content/labs/x.md" in l]

    def hits(self, fm):
        return [l for l in self.lint(fm) if "fm-eal" in l or "EAL" in l or "eal_" in l]

    def test_good_keys_pass(self):
        self.assertEqual(self.hits('eal_unit: "separating-mixtures"'), [])
        self.assertEqual(self.hits('eal_units: ["separating-mixtures", "cells"]'), [])

    def test_misspelt_key(self):
        self.assertTrue(self.hits('eal-unit: "cells"'))
        self.assertTrue(self.hits('ealUnits: ["cells"]'))

    def test_list_in_eal_unit(self):
        h = self.hits('eal_unit: ["cells"]')
        self.assertTrue(h and "eal_units" in h[0], h)

    def test_string_in_eal_units(self):
        self.assertTrue(self.hits('eal_units: "cells"'))

    def test_unknown_unit(self):
        h = self.hits('eal_unit: "cell"')
        self.assertTrue(h and "not in data/eal/units.yaml" in h[0], h)

    def test_without_units_file_only_shape_is_checked(self):
        os.remove(os.path.join(self.data, "units.yaml"))
        self.assertEqual(self.hits('eal_unit: "anything-at-all"'), [])
        self.assertTrue(self.hits('eal_unit: "Not Kebab"'))

    def test_rule_is_registered(self):
        self.assertIn("fm-eal", cl.RULES)


class Fixture(unittest.TestCase):
    """The committed fixture follows the data contract the layouts read."""

    def test_fixture_matches_schema(self):
        import yaml
        base = os.path.join(HERE, "fixtures", "eal", "tooltips")
        units = yaml.safe_load(open(os.path.join(base, "data", "units.yaml"), encoding="utf-8"))
        for u in units:
            terms = yaml.safe_load(open(os.path.join(base, "data", "terms", u["id"] + ".yaml"), encoding="utf-8"))
            for t in terms:
                for k in ("id", "term", "pos", "tier", "def", "zh_hans", "zh_hant", "ko", "ja"):
                    self.assertIn(k, t, (u["id"], t.get("id"), k))
                self.assertLessEqual(len(t["def"].split()), 15, t["id"])


if __name__ == "__main__":
    unittest.main(verbosity=1)
