#!/usr/bin/env python3
"""Self-tests for the EAL unit word pages: tools/gen_eal_mats.py (Word word mats and their --check) and
tools/check_built.py rule 21 (check_eal_units). Run: python3 tests/eal_pages.test.py  (needs PyYAML and python-docx)

Data comes from tests/fixtures/eal/pages (same schema as data/eal). Each test copies it to a temporary folder, breaks one
thing on purpose and checks that the right problem is reported."""
import html
import os
import shutil
import sys
import tempfile
import unittest

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_built as cb  # noqa: E402
import gen_eal_mats as gem  # noqa: E402

FIXTURE = os.path.join(HERE, "fixtures", "eal", "pages")


def page_html(unit_id, terms, tr_hidden=True, drop_term=None, langsel=True, docx=None):
    """What layouts/eal/unit.html renders, reduced to the markers rule 21 reads."""
    cards, mat = [], []
    for t in terms:
        if t["id"] == drop_term:
            continue
        term = html.escape(t["term"], quote=False)
        tr = "".join('<span data-l="%s">%s</span>' % (k, t[k]) for k in ("zh_hans", "zh_hant", "ko", "ja") if t.get(k))
        cards.append('<li class="eu-card eu-t%s" id="w-%s"><h3 class="eu-term" lang="en">%s</h3>'
                     '<button type="button" class="eu-say" data-say="%s" hidden></button><p class="eu-def">%s</p>'
                     '<p class="eu-tr" id="tr-%s"%s>%s</p></li>'
                     % (t["tier"], t["id"], term, term, html.escape(t["def"], quote=False), t["id"], " hidden" if tr_hidden else "", tr))
        mat.append('<li class="eu-t%s"><b>%s</b></li>' % (t["tier"], term))
    games = "".join('<div data-game="%s"></div>' % g for g in ("flip", "match", "sort", "gap"))
    return ('<html><head><meta name="robots" content="index, follow"></head><body><article class="eu" data-pagefind-body>'
            '<h1>Unit</h1>%s<ul class="eu-grid">%s</ul>%s<ol class="eu-mat-grid">%s</ol>%s'
            '<script src="/js/eal-unit.js?v=0123456789" defer></script></article></body></html>'
            % ('<select data-eu-langsel></select>' if langsel else "", "".join(cards), games, "".join(mat),
               '<a href="%s" download>Word</a>' % docx if docx else ""))


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.data = os.path.join(self.tmp, "data", "eal")
        shutil.copytree(FIXTURE, self.data)
        self.out = os.path.join(self.tmp, "static", "downloads", "eal")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def terms(self, uid):
        return gem.load_terms(self.data, uid)

    def write(self, rel, text):
        p = os.path.join(self.tmp, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(text)


class WordMats(Base):
    def test_fixture_matches_schema(self):
        tiers, pos = {1, 2, 3}, {"noun", "verb", "adjective", "adverb", "phrase"}
        seen = set()
        for u in gem.load_units(self.data):
            for k in ("id", "title", "subject", "grades", "colour", "icon", "summary", "big_idea", "links"):
                self.assertIn(k, u, u.get("id"))
            for t in self.terms(u["id"]):
                self.assertNotIn(t["id"], seen)
                seen.add(t["id"])
                self.assertIn(t["tier"], tiers)
                self.assertIn(t["pos"], pos)
                self.assertLessEqual(len(t["def"].split()), 15, t["id"])
                for k in ("zh_hans", "zh_hant", "ko", "ja"):
                    self.assertTrue(t.get(k), (t["id"], k))

    def test_generate_then_check_passes(self):
        for u in gem.units_with_terms(self.data):
            gem.generate(u, self.data, self.out, quiet=True)
        self.assertEqual(gem.check(self.data, self.out), [])
        import gen_packs as gp
        t = gp.docx_text(os.path.join(self.out, "separating-mixtures-word-mat.docx"))
        for term in self.terms("separating-mixtures"):
            self.assertIn(term["term"], t)
            self.assertIn(term["def"], t)
            self.assertIn(term["ko"], t)
        self.assertIn("My language", t)
        self.assertIn("Teacher copy", t)
        self.assertNotIn("—", t)

    def test_generation_is_reproducible(self):
        u = gem.units_with_terms(self.data)[0]
        with open(gem.generate(u, self.data, self.out, quiet=True), "rb") as f:
            a = f.read()
        with open(gem.generate(u, self.data, self.out, quiet=True), "rb") as f:
            b = f.read()
        self.assertEqual(a, b)

    def test_missing_mat_fails(self):
        probs = gem.check(self.data, self.out)
        self.assertEqual(len(probs), 4)
        self.assertTrue(all("missing" in p for p in probs))

    def test_edited_terms_make_mat_stale(self):
        for u in gem.units_with_terms(self.data):
            gem.generate(u, self.data, self.out, quiet=True)
        p = gem.terms_path(self.data, "cells")
        terms = self.terms("cells")
        terms[0]["def"] = "A changed meaning."
        with open(p, "w", encoding="utf-8") as f:
            yaml.safe_dump(terms, f, allow_unicode=True)
        probs = gem.check(self.data, self.out)
        self.assertEqual(len(probs), 1)
        self.assertIn("cells-word-mat.docx: out of date", probs[0])

    def test_edited_unit_makes_mat_stale(self):
        for u in gem.units_with_terms(self.data):
            gem.generate(u, self.data, self.out, quiet=True)
        units = gem.load_units(self.data)
        units[0]["big_idea"] = "Something else."
        with open(os.path.join(self.data, "units.yaml"), "w", encoding="utf-8") as f:
            yaml.safe_dump(units, f, allow_unicode=True)
        probs = gem.check(self.data, self.out)
        self.assertEqual(len(probs), 1)
        self.assertIn(units[0]["id"], probs[0])

    def test_orphan_mat_fails(self):
        for u in gem.units_with_terms(self.data):
            gem.generate(u, self.data, self.out, quiet=True)
        os.remove(gem.terms_path(self.data, "cells"))
        probs = gem.check(self.data, self.out)
        self.assertEqual(probs, ["cells-word-mat.docx: no unit with a word list in data/eal any more (delete it)"])

    def test_no_data_is_fine(self):
        empty = os.path.join(self.tmp, "nothing")
        self.assertEqual(gem.check(empty, self.out), [])
        self.assertEqual(gem.main(["--check", "--data", empty, "--out", self.out]), 0)
        self.assertEqual(gem.main(["--data", empty, "--out", self.out]), 0)


class BuiltPages(Base):
    def setUp(self):
        super().setUp()
        self.root = self.tmp
        self.pub = os.path.join(self.tmp, "public")
        for u in gem.load_units(self.data):
            self.write("content/pages/eal-%s.md" % u["id"],
                       '---\ntitle: "x"\nurl: "/eal/%s/"\ntype: "eal"\nlayout: "unit"\neal_unit: "%s"\n---\n' % (u["id"], u["id"]))
            self.page(u["id"])

    def page(self, uid, **kw):
        self.write("public/eal/%s/index.html" % uid, page_html(uid, self.terms(uid), **kw))

    def fails(self):
        return cb.check_eal_units(self.pub, root=self.root, data_dir=self.data)

    def test_good_pages_pass(self):
        self.assertEqual(self.fails(), [])

    def test_missing_word_fails(self):
        self.page("cells", drop_term="nucleus")
        f = self.fails()
        self.assertTrue(any("3 word cards for 4 words" in x for x in f), f)
        self.assertTrue(any("'nucleus' as real text" in x for x in f), f)

    def test_visible_translations_fail(self):
        self.page("cells", tr_hidden=False)
        self.assertTrue(any("shows translations by default" in x for x in self.fails()))

    def test_no_language_control_fails(self):
        self.page("cells", langsel=False)
        self.assertTrue(any("no home-language control" in x for x in self.fails()))

    def test_unit_without_page_fails(self):
        os.remove(os.path.join(self.tmp, "content/pages/eal-cells.md"))
        self.assertTrue(any("unit cells has a word list but no page" in x for x in self.fails()))

    def test_page_for_unknown_unit_fails(self):
        self.write("content/pages/eal-forces.md", '---\ntitle: "x"\nurl: "/eal/forces/"\ntype: "eal"\nlayout: "unit"\neal_unit: "forces"\n---\n')
        self.assertTrue(any("eal_unit forces, which is not in data/eal/units.yaml" in x for x in self.fails()))

    def test_unbuilt_page_fails(self):
        os.remove(os.path.join(self.pub, "eal/cells/index.html"))
        self.assertTrue(any("/eal/cells/ (unit cells) is not built" in x for x in self.fails()))

    def test_word_mat_must_be_linked_when_it_exists(self):
        self.write("static/downloads/eal/cells-word-mat.docx", "x")
        self.assertTrue(any("does not link its Word mat" in x for x in self.fails()))
        self.page("cells", docx="/downloads/eal/cells-word-mat.docx")
        self.assertEqual(self.fails(), [])

    def test_noindex_fails(self):
        p = os.path.join(self.pub, "eal/cells/index.html")
        h = open(p, encoding="utf-8").read().replace('content="index, follow"', 'content="noindex, follow"')
        open(p, "w", encoding="utf-8").write(h)
        self.assertTrue(any("/eal/cells/ is noindex" in x for x in self.fails()))

    def test_no_data_skips(self):
        self.assertEqual(cb.check_eal_units(self.pub, root=self.root, data_dir=os.path.join(self.tmp, "none")), [])


if __name__ == "__main__":
    unittest.main(verbosity=1)
