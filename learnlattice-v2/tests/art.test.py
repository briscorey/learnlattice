#!/usr/bin/env python3
"""Self-tests for the ink + wash art system: tools/gen_ink.py (the hand) and tools/check_art.py (the rules).
Run: python3 tests/art.test.py"""
import os
import re
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import gen_ink as g  # noqa: E402
import check_art as ca  # noqa: E402


def spot(draw, name="t"):
    a = g.Canvas(name, "spot", 320, 240)
    draw(a)
    return a.body()


class Hand(unittest.TestCase):
    def test_deterministic(self):
        f = lambda a: (a.wash(g.circle(100, 100, 40), "blue"), a.ink(g.circle(100, 100, 40)))
        self.assertEqual(spot(f), spot(f))
        self.assertNotEqual(spot(f, "a"), spot(f, "b"))  # the name seeds the wobble

    def test_editing_one_shape_keeps_the_others(self):
        one = lambda a: (a.ink(g.line(10, 10, 200, 10)), a.ink(g.circle(100, 100, 30)))
        two = lambda a: (a.ink(g.line(10, 10, 200, 10)), a.ink(g.rect(20, 20, 30, 30)), a.ink(g.circle(100, 100, 30)))
        circ = lambda a: a.ink(g.circle(100, 100, 30))
        c = spot(circ)
        d1 = re.findall(r'd="([^"]+)"', c)
        for f in (one, two):
            body = spot(f)
            for d in d1:
                self.assertIn(d, body)

    def test_double_pass_for_main_single_for_fine(self):
        main = spot(lambda a: a.ink(g.line(0, 0, 100, 0)))
        fine = spot(lambda a: a.ink(g.line(0, 0, 100, 0), w="fine"))
        self.assertEqual(main.count("<path"), 2)
        self.assertEqual(fine.count("<path"), 1)
        self.assertIn('stroke-width="2.4"', main)
        self.assertIn('stroke-width="1.2"', main)

    def test_wash_is_offset_and_tokenised(self):
        body = spot(lambda a: a.wash(g.rect(100, 100, 50, 50), "amber"))
        self.assertIn("var(--wash-amber,currentColor)", body)
        self.assertIn('class="w"', body)
        xs = [float(x) for x in re.findall(r"M(-?[\d.]+)", body)]
        self.assertTrue(xs and xs[0] < 100, "wash should sit off-register (left of the line)")

    def test_unknown_tone_rejected(self):
        with self.assertRaises(ValueError):
            spot(lambda a: a.wash(g.circle(10, 10, 5), "magenta"))

    def test_paint_order(self):
        body = spot(lambda a: (a.ink(g.circle(50, 50, 20)), a.wash(g.circle(50, 50, 20), "pink"), a.dot(50, 50, 2)))
        self.assertLess(body.index("--wash-pink"), body.index('stroke-width="2.4"'))
        self.assertLess(body.index('stroke-width="2.4"'), body.index("fill:currentColor"))

    def test_groups_animate(self):
        body = spot(lambda a: a.ink(g.circle(50, 50, 5), w="fine") if False else _grp(a))
        self.assertIn('<g class="art-sway" style="transform-origin:50px 60px">', body)

    def test_icon_uses_icon_wash(self):
        a = g.Canvas("x", "icon", 48, 48)
        a.wash(g.circle(24, 24, 10), "blue")
        a.ink(g.circle(24, 24, 10))
        self.assertIn("var(--icon-wash,var(--icon-accent,currentColor))", a.body())
        self.assertNotIn("--wash-blue", a.body())

    def test_path_dsl(self):
        s = g.path("M0 0 L10 0 C20 0 20 10 10 10 Q5 15 0 10 Z")
        pts, closed, corners = s.strokes[0]
        self.assertTrue(closed)
        self.assertIn(0, corners)
        with self.assertRaises(ValueError):
            g.path("m0 0 l10 0")

    def test_number_packing(self):
        # minified like SVG minifiers: "-" and a second "." both start a new number
        self.assertEqual(g._nums([1.0, -2.5, 0.5, 12.0, 0.75]), "1-2.5.5 12 .8")


def _grp(a):
    with a.group("art-sway", origin=(50, 60)):
        a.ink(g.line(0, 0, 10, 10))


class Rules(unittest.TestCase):
    OK = '<svg viewBox="0 0 10 10" stroke="currentColor"><path style="fill:var(--wash-blue,currentColor)" d="M0 0"/></svg>'

    def test_clean_spot_passes(self):
        self.assertEqual(ca.check_svg("t", self.OK, "spot"), [])

    def test_hard_coded_colour(self):
        bad = self.OK.replace("var(--wash-blue,currentColor)", "#ff0000")
        self.assertTrue(any("hard-coded" in e for e in ca.check_svg("t", bad, "spot")))
        bad = self.OK.replace('stroke="currentColor"', 'stroke="currentColor" fill="red"')
        self.assertTrue(any("hard-coded" in e for e in ca.check_svg("t", bad, "spot")))

    def test_text_and_viewbox_and_budget(self):
        errs = ca.check_svg("t", self.OK.replace('viewBox="0 0 10 10"', "").replace("</svg>", "<text>Hi</text></svg>"), "spot")
        self.assertTrue(any("viewBox" in e for e in errs))
        self.assertTrue(any("<text>" in e for e in errs))
        big = self.OK.replace('d="M0 0"', 'd="%s"' % ("M0 0" * 4000))
        self.assertTrue(any("budget" in e for e in ca.check_svg("t", big, "spot")))

    def test_icon_literals(self):
        self.assertEqual(ca.icon_literals('(dict "name" "flask" "class" "wash-amber")'), ["flask"])
        self.assertEqual(ca.icon_literals('(.icon | default "note")'), ["note"])

    def test_references(self):
        with tempfile.TemporaryDirectory() as d:
            f = os.path.join(d, "x.html")
            with open(f, "w") as fh:
                fh.write('{{ partial "icon.html" "flask" }}{{ partial "icon.html" "📚" }}{{ partial "icon.html" "nope" }}'
                         '{{ partial "art.html" (dict "name" "geometry") }}{{ partial "art.html" (dict "name" "missing") }}')
            errs = ca.check_references({"flask", "books"}, files=[f])
            self.assertEqual(len(errs), 2, errs)
            self.assertTrue(any("'nope'" in e for e in errs))
            self.assertTrue(any("'missing'" in e for e in errs))

    def test_full_sprite_link(self):
        d = tempfile.mkdtemp()
        self.addCleanup(__import__("shutil").rmtree, d)
        bad, ok = os.path.join(d, "bad.html"), os.path.join(d, "ok.html")
        open(bad, "w").write('<svg><use href="/icons/ink.svg#beaker"></use></svg>')
        open(ok, "w").write('<script>x=\'<use href="/icons/ink.svg#\'+n</script><use href="{{ partialCached "icon-href.html" "beaker" "beaker" }}">')
        self.assertEqual(len(ca.check_full_sprite_links([bad])), 1)
        self.assertEqual(ca.check_full_sprite_links([ok]), [])

    def test_emoji_ratchet(self):
        self.assertEqual(ca.check_emoji({"a.html": 2}, {"a.html": 3}), [])
        self.assertEqual(len(ca.check_emoji({"a.html": 4}, {"a.html": 3})), 1)
        self.assertEqual(len(ca.check_emoji({"new.html": 1}, {})), 1)
        self.assertEqual(ca.EMOJI.findall("plain ½ 𝑥 text"), [])
        self.assertTrue(ca.EMOJI.findall("📚 ✓"))


class Repo(unittest.TestCase):
    def test_generated_art_is_current(self):
        self.assertEqual(g.main(["--check"]), 0)

    def test_repo_art_passes_rules(self):
        errs, ids = ca.check_art_files()
        self.assertEqual(errs, [])
        self.assertTrue(set(g.ICON_ORDER) <= ids)
        self.assertEqual(len(g.ICON_ORDER), 63)


    def test_split_sprites(self):
        # PERF-05: every icon also ships on its own (one symbol, same id) and the menu icons share core.svg
        import json
        out = g.build_sprites()
        full = re.findall(r'<symbol id="([^"]+)"', out[g.SPRITE])
        for i in full:
            one = out[os.path.join(g.ICON_DIR, i + ".svg")]
            self.assertEqual(re.findall(r'<symbol id="([^"]+)"', one), [i])
            self.assertIn(re.search(r'<symbol id="%s".*?</symbol>' % re.escape(i), out[g.SPRITE], re.S).group(0), one)
        core = json.loads(out[g.INK_DATA])["core"]
        self.assertEqual(re.findall(r'<symbol id="([^"]+)"', out[g.CORE_SPRITE]), core)
        self.assertTrue(core and set(core) <= set(g.nav_icons()) and set(g.nav_icons()) <= set(full))


if __name__ == "__main__":
    unittest.main()
