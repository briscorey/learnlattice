#!/usr/bin/env python3
"""Tests for tools/gen_pins.py --check (Pinterest pins for the worksheet generators).
Run: python3 tests/gen_pins.test.py      (needs PyYAML, Pillow and Node; not Playwright or Chrome)

1. The real site: every live skill has both pins, current with the engine and data/worksheets.yaml, 1000x1500,
   under 400 KB, listed in docs/marketing/pins.md with a valid title, description and tracked link.
2. A tiny fake site (the real engine + expanding-brackets.js, fake PNGs) is broken one way at a time and the
   right failure must be reported."""
import io
import json
import os
import random
import shutil
import sys
import tempfile
import unittest

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(REPO, "tools"))
import gen_pins as gp  # noqa: E402

YAML = """skills:
  - id: expanding-brackets
    title: Expanding single brackets
    status: live
    url: /worksheets/algebra/expanding-brackets/
    grades: "Grades 7–8"
    tags: ["MYP Year 2", "GCSE"]
    levels: ["a(x + b), all positive", "Negatives and subtraction", "Letter outside, simplify"]
  - id: factorising
    title: Factorising
    status: soon
"""
PAGE = '---\ntitle: "X"\nurl: "/worksheets/algebra/expanding-brackets/"\nskill: "expanding-brackets"\n---\nBody\n'


def png(w=gp.W, h=gp.H, noise=False):
    im = Image.new("RGB", (w, h), (255, 244, 224))
    if noise:
        rnd = random.Random(1)
        im = Image.frombytes("RGB", (w, h), bytes(rnd.getrandbits(8) for _ in range(w * h * 3)))
    out = io.BytesIO()
    im.save(out, "PNG")
    return out.getvalue()


class FakeSite(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp(prefix="pins-test-")
        r = self.root
        os.makedirs(os.path.join(r, "data"))
        os.makedirs(os.path.join(r, "static", "js", "worksheets"))
        os.makedirs(os.path.join(r, "content", "worksheets", "algebra"))
        open(os.path.join(r, "data", "worksheets.yaml"), "w").write(YAML)
        open(os.path.join(r, "content", "worksheets", "algebra", "expanding-brackets.md"), "w").write(PAGE)
        for f in ("engine.js", "expanding-brackets.js"):
            shutil.copy(os.path.join(REPO, "static", "js", "worksheets", f), os.path.join(r, "static", "js", "worksheets", f))
        self.write_pins()

    def tearDown(self):
        shutil.rmtree(self.root, ignore_errors=True)

    def write_pins(self):
        """What gen_pins.py would write, with plain PNGs instead of rendered ones."""
        r = self.root
        os.makedirs(os.path.join(r, gp.PIN_DIR), exist_ok=True)
        side = {"design": gp.DESIGN, "seed": gp.SEED, "skills": {}}
        keep = []
        for sk, ms, err in gp.all_models(r):
            self.assertIsNone(err)
            keep.append((sk, ms))
            e = side["skills"][sk["id"]] = {"url": sk["url"], "pins": {}}
            for m in ms:
                name = "%s-%d.png" % (sk["id"], m["pin"])
                path = os.path.join(r, gp.PIN_DIR, name)
                open(path, "wb").write(png())
                e["pins"][name] = {"model": gp.model_hash(m), "png": gp.sha(path), "bytes": os.path.getsize(path)}
        open(os.path.join(r, gp.SIDECAR), "w").write(json.dumps(side))
        gp.write_pins_md(r, keep)

    def fails(self, public=None):
        return gp.check(self.root, public)

    def assertFails(self, needle, public=None):
        f = self.fails(public)
        self.assertTrue(any(needle in x for x in f), "expected a failure containing %r, got %r" % (needle, f))

    def pin(self, n=1):
        return os.path.join(self.root, gp.PIN_DIR, "expanding-brackets-%d.png" % n)

    def test_good_site_passes(self):
        self.assertEqual(self.fails(), [])

    def test_missing_pin(self):
        os.remove(self.pin(2))
        self.assertFails("expanding-brackets-2.png is missing")

    def test_wrong_size(self):
        open(self.pin(1), "wb").write(png(1200, 630))
        self.assertFails("is 1200x630, not 1000x1500")

    def test_too_heavy(self):
        open(self.pin(1), "wb").write(png(noise=True))
        self.assertFails("KB (limit 400 KB)")

    def test_stale_after_data_change(self):
        p = os.path.join(self.root, "data", "worksheets.yaml")
        open(p, "w").write(YAML.replace("Grades 7–8", "Grades 7–9"))
        self.assertFails("expanding-brackets-1.png is stale")

    def test_stale_after_engine_change(self):
        p = os.path.join(self.root, "static", "js", "worksheets", "expanding-brackets.js")
        js = open(p).read()
        self.assertIn("'Multiply <em>every</em> term inside the bracket by '", js)
        open(p, "w").write(js.replace("'Multiply <em>every</em> term inside the bracket by '", "'Multiply each term by '"))
        self.assertFails("expanding-brackets-2.png is stale")

    def test_hand_edited_png(self):
        im = Image.open(self.pin(1)).convert("RGB")
        im.putpixel((5, 5), (0, 0, 0))
        im.save(self.pin(1))
        self.assertFails("was changed by hand")

    def test_new_live_skill_without_pins(self):
        p = os.path.join(self.root, "data", "worksheets.yaml")
        shutil.copy(os.path.join(REPO, "static", "js", "worksheets", "factorising.js"),
                    os.path.join(self.root, "static", "js", "worksheets", "factorising.js"))
        open(p, "w").write(YAML.replace("status: soon", "status: live\n    url: /worksheets/algebra/factorising/"))
        self.assertFails("factorising-1.png is missing")
        self.assertFails("factorising: pin URL /worksheets/algebra/factorising/ is not a built page")

    def test_live_skill_without_generator(self):
        os.remove(os.path.join(self.root, "static", "js", "worksheets", "expanding-brackets.js"))
        self.assertFails("live but its generator does not run")

    def test_orphan_pin(self):
        open(os.path.join(self.root, gp.PIN_DIR, "factorising-1.png"), "wb").write(png())
        self.assertFails("factorising-1.png: pin for a skill that is not live")

    def test_url_not_built(self):
        pub = tempfile.mkdtemp()
        try:
            self.assertFails("is not a built page", public=pub)
            os.makedirs(os.path.join(pub, "worksheets", "algebra", "expanding-brackets"))
            open(os.path.join(pub, "worksheets", "algebra", "expanding-brackets", "index.html"), "w").write("<html>")
            self.assertEqual(self.fails(pub), [])
        finally:
            shutil.rmtree(pub)

    def test_pins_md_entry_missing_or_bad(self):
        p = os.path.join(self.root, gp.PINS_MD)
        md = open(p, encoding="utf-8").read()
        open(p, "w", encoding="utf-8").write(md.replace("### expanding-brackets-2.png", "### something-else.png"))
        self.assertFails("expanding-brackets-2.png: no entry in docs/marketing/pins.md")
        open(p, "w", encoding="utf-8").write(md.replace("utm_source=pinterest", "utm_source=pin"))
        self.assertFails("link in docs/marketing/pins.md must be")
        lines = [("- **Title** (1/100): " + "x" * 101) if l.startswith("- **Title**") else l for l in md.split("\n")]
        open(p, "w", encoding="utf-8").write("\n".join(lines))
        self.assertFails("title missing or over 100 characters")

    def test_copy_limits_on_long_names(self):
        sk = {"id": "x", "tags": ["MYP Year 2"] * 30}
        m = {"pin": 1, "name": "A very long skill name " * 6, "grades": "Grades 6–10", "id": "x",
             "rows": [{"label": "Bronze", "about": "about " * 40, "qt": "1 + 1", "at": "2"}] * 3, "equation": False}
        c = gp.pin_copy(m, sk)
        self.assertLessEqual(len(c["title"]), 100)
        self.assertLessEqual(len(c["desc"]), 500)


@unittest.skipUnless(shutil.which("node"), "needs node")
class RealSite(unittest.TestCase):
    def test_real_pins_current(self):
        self.assertEqual(gp.check(REPO), [])

    def test_models_use_engine_answers(self):
        """Pin content is computed: each row's answer is what the engine gives for its question."""
        for sk, ms, err in gp.all_models(REPO):
            self.assertIsNone(err, sk["id"])
            p1, p2 = ms
            self.assertEqual([r["level"] for r in p1["rows"]], gp.LEVELS)
            self.assertTrue(all(r["qt"] and r["at"] for r in p1["rows"]))
            self.assertTrue(p2["steps"], sk["id"] + " pin 2 has no worked steps")


if __name__ == "__main__":
    unittest.main(verbosity=1)
