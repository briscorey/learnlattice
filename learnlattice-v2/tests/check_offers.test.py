#!/usr/bin/env python3
"""Self-tests for check_built.py rule 17 (sign-up forms, sample pack, thanks page, shop) and for
tools/gen_sample_pack.py --check.  Run: python3 tests/check_offers.test.py   (needs only PyYAML)

Each test builds a tiny fake site (data/shop.yaml, content/worksheets/*.md and a fake public/ dir),
breaks one thing on purpose and checks that the right failure is reported."""
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_built as cb  # noqa: E402
import gen_sample_pack as gsp  # noqa: E402

EP = "https://buttondown.com/api/emails/embed-subscribe/learnlattice"
SHOP = """buttondown: "%s"
tags_enabled: true
other_tags: ["rubric-pack"]
sample_pack: {title: "Algebra starter pack", file: "/downloads/worksheets/pack.pdf", tag: "sample-pack", thanks_url: "/worksheets/thanks/"}
packs:
  - {id: p1, title: "Pack one", status: waitlist, available: "spring 2027", tag: "waitlist-pack-1", price: "", buy_url: ""}
""" % EP
SKILL_MD = '---\ntitle: "X"\nurl: "/worksheets/algebra/x/"\nskill: "x"\npaid_pack_url: "/shop/"\n---\nBody\n'


def form(tag, action=EP, privacy=True):
    f = '<form class="wso-form" action="%s" method="post"><input type="hidden" name="tag" value="%s"><input type="email" name="email"></form>' % (action, tag)
    return f + ('<p class="wso-privacy">Privacy</p>' if privacy else "")


OFFER = form("sample-pack") + '<a class="wso-dl" href="/downloads/worksheets/pack.pdf" download>Download without signing up</a>'
PACKBOX = '<aside class="ws-pack"><h3>Pack one</h3><a href="/shop/">Join the waitlist</a></aside>'
GOOD = {
    "worksheets/index.html": "<main>" + OFFER + "</main>",
    "worksheets/algebra/x/index.html": "<main>" + OFFER + PACKBOX + "</main>",
    "worksheets/thanks/index.html": '<meta name="robots" content="noindex, follow"><main><a href="/downloads/worksheets/pack.pdf">Download</a></main>',
    "shop/index.html": "<main><h1>Unit packs</h1><span>Coming spring 2027</span>" + form("waitlist-pack-1") + "</main>",
    "downloads/worksheets/pack.pdf": "%PDF-1.7",
    "blog/index.html": '<main><form action="%s" method="post"><input name="email"></form></main>' % EP,
}


class Offers(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.pub = os.path.join(self.root, "public")
        os.makedirs(os.path.join(self.root, "data"))
        os.makedirs(os.path.join(self.root, "content", "worksheets", "algebra"))
        self.put("data/shop.yaml", SHOP)
        self.put("content/worksheets/algebra/x.md", SKILL_MD)
        for rel, html in GOOD.items():
            self.write(rel, html)

    def tearDown(self):
        shutil.rmtree(self.root)

    def put(self, rel, text):
        p = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w") as f:
            f.write(text)

    def write(self, rel, html):
        self.put(os.path.join("public", rel), html)

    def run_check(self, locs=()):
        return cb.check_offers(self.pub, set(locs), root=self.root)

    def assertFails(self, needle, locs=()):
        out = self.run_check(locs)
        self.assertTrue(any(needle in f for f in out), "expected %r in %s" % (needle, out))

    def test_good_site_passes(self):
        self.assertEqual(self.run_check(), [])

    def test_wrong_endpoint(self):
        self.write("shop/index.html", GOOD["shop/index.html"].replace(EP, "https://example.com/subscribe/buttondown"))
        self.assertFails("not %s" % EP)

    def test_unknown_tag(self):
        self.write("blog/index.html", "<main>" + form("free-stuff") + "</main>")
        self.assertFails("unknown tag 'free-stuff'")

    def test_missing_privacy_note(self):
        self.write("shop/index.html", "<main>Coming spring 2027" + form("waitlist-pack-1", privacy=False) + "</main>")
        self.assertFails("no privacy note")

    def test_offer_needs_tagged_form_and_plain_download(self):
        self.write("worksheets/index.html", "<main>" + form("waitlist-pack-1") + "</main>")
        self.assertFails("/worksheets/ does not offer the sample pack")
        self.assertFails("/worksheets/ has no plain \"Download without signing up\"")

    def test_pack_file_missing(self):
        os.remove(os.path.join(self.pub, "downloads", "worksheets", "pack.pdf"))
        self.assertFails("is not in the build")

    def test_thanks_page_rules(self):
        self.write("worksheets/thanks/index.html", '<main><a href="/x.pdf">x</a>' + form("sample-pack") + "</main>")
        self.assertFails("must be noindex")
        self.assertFails("does not link the sample pack")
        self.assertFails("has a form")
        self.assertFails("is in sitemap.xml", locs=["/worksheets/thanks/"])

    def test_shop_waitlist_and_no_price(self):
        self.write("shop/index.html", "<main><b>US$9</b> Buy now" + form("sample-pack") + "</main>")
        self.assertFails("no waitlist form tagged 'waitlist-pack-1'")
        self.assertFails("does not say \"Coming spring 2027\"")
        self.assertFails("/shop/ shows")

    def test_pack_box_says_buy(self):
        self.write("worksheets/algebra/x/index.html", "<main>" + OFFER + PACKBOX.replace("Join the waitlist", "Buy the pack") + "</main>")
        self.assertFails("the pack box says 'Buy'")

    def test_price_allowed_once_live(self):
        self.put("data/shop.yaml",
            SHOP.replace("status: waitlist", "status: live").replace('price: ""', 'price: "US$8"').replace('buy_url: ""', 'buy_url: "https://shop.example/p1"'))
        self.write("shop/index.html", "<main>US$8 Buy the pack</main>")
        self.assertEqual(self.run_check(), [])

    def test_unit_pack_preview(self):
        unit = '<main><aside class="au-pack" data-unit-pack><h2>Algebra pack 1 (coming spring 2027)</h2>%s</aside></main>'
        self.write("sequences/algebra-unit/index.html", unit % form("waitlist-pack-1"))
        self.assertEqual(self.run_check(), [])
        self.write("sequences/algebra-unit/index.html", unit % ("<b>US$9</b> Buy it" + form("waitlist-pack-1")))
        self.assertFails("the unit's pack preview says 'US$9'")
        self.write("sequences/algebra-unit/index.html", unit % form("sample-pack"))
        self.assertFails("the unit's pack preview has no waitlist form")
        self.write("sequences/algebra-unit/index.html", (unit % form("waitlist-pack-1")) + '<script src="https://cdn.example/x.js"></script>')
        self.assertFails("/sequences/algebra-unit/ loads a third-party script from cdn.example")

    def test_hidden_tag_refused_when_tags_disabled(self):
        self.put("data/shop.yaml", SHOP.replace("tags_enabled: true", "tags_enabled: false"))
        self.assertFails("tags_enabled is false")

    def test_data_tag_counts_when_tags_disabled(self):
        self.put("data/shop.yaml", SHOP.replace("tags_enabled: true", "tags_enabled: false"))
        for rel, html in GOOD.items():
            self.write(rel, html.replace('<input type="hidden" name="tag" value="sample-pack">', '').replace('<input type="hidden" name="tag" value="waitlist-pack-1">', '')
                       .replace('class="wso-form" action="%s" method="post">' % EP, 'class="wso-form" action="%s" method="post" data-tag="TAG">' % EP))
        # restore per-offer data-tag values
        self.write("worksheets/index.html", GOOD["worksheets/index.html"].replace('<input type="hidden" name="tag" value="sample-pack">', '').replace('method="post">', 'method="post" data-tag="sample-pack">', 1))
        self.write("worksheets/algebra/x/index.html", GOOD["worksheets/algebra/x/index.html"].replace('<input type="hidden" name="tag" value="sample-pack">', '').replace('method="post">', 'method="post" data-tag="sample-pack">', 1))
        self.write("shop/index.html", GOOD["shop/index.html"].replace('<input type="hidden" name="tag" value="waitlist-pack-1">', '').replace('method="post">', 'method="post" data-tag="waitlist-pack-1">', 1))
        self.assertEqual(self.run_check(), [])

    def test_waitlist_pack_with_price_is_refused(self):
        self.put("data/shop.yaml", SHOP.replace('price: ""', 'price: "US$8"'))
        self.assertFails("is not live but has a price")

    def test_third_party_script(self):
        self.write("shop/index.html", GOOD["shop/index.html"] + '<script src="https://cdn.example.com/x.js"></script>')
        self.assertFails("third-party script from cdn.example.com")


class SamplePackCheck(unittest.TestCase):
    """gen_sample_pack.check() on a copy of the real files: current, then stale engine, then a hand-edited PDF."""

    def setUp(self):
        self.root = tempfile.mkdtemp()
        for rel in gsp.SOURCES + ["data/worksheets_sample_pack.json", "static" + gsp.PDF_URL]:
            dst = os.path.join(self.root, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy(os.path.join(cb.ROOT, rel), dst)

    def tearDown(self):
        shutil.rmtree(self.root)

    def test_real_pack_is_current(self):
        self.assertEqual(gsp.check(self.root), [])

    def test_engine_change_makes_it_stale(self):
        with open(os.path.join(self.root, "static/js/worksheets/engine.js"), "a") as f:
            f.write("\n// a change\n")
        self.assertTrue(any("out of date" in p for p in gsp.check(self.root)))

    def test_hand_edited_pdf(self):
        with open(os.path.join(self.root, "static" + gsp.PDF_URL), "ab") as f:
            f.write(b"\n%edited\n")
        self.assertTrue(any("not the file described" in p for p in gsp.check(self.root)))

    def test_missing_pdf(self):
        os.remove(os.path.join(self.root, "static" + gsp.PDF_URL))
        self.assertTrue(any("missing" in p for p in gsp.check(self.root)))


if __name__ == "__main__":
    unittest.main(verbosity=1)
