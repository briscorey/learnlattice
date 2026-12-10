#!/usr/bin/env python3
"""Self-tests for the EAL Word packs (tools/gen_eal_packs.py, and its checks in tools/check_packs.py).
Run: python3 tests/gen_eal_packs.test.py

Eligibility, word matching, frame choice and staleness need only PyYAML. The end-to-end tests (build the normal and
the EAL pack, then break them on purpose) also need python-docx, pandoc and rsvg-convert (or Playwright); they are
skipped, with a message, when those are missing."""
import contextlib
import io
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(REPO, "tools"))
import check_packs as ck  # noqa: E402
import gen_eal_packs as ge  # noqa: E402
import gen_packs as gp  # noqa: E402

FIX = os.path.join(HERE, "fixtures", "check_packs")
SLUG = "demo-pack"

try:
    import docx  # noqa: F401
    HAVE_DOCX = shutil.which("pandoc") is not None
    if not shutil.which("rsvg-convert"):
        import playwright  # noqa: F401
except ImportError:
    HAVE_DOCX = False

UNITS = """- id: demo-unit
  title: Demo Unit
  subject: Mathematics
  grades: [7, 8]
  colour: "#7B3FBF"
  icon: "🔢"
  summary: "Demo."
  big_idea: "Demo."
  links: []
"""
TERMS = """- id: square-demo
  term: square
  pos: noun
  tier: 3
  def: "A shape with four equal sides and four right angles."
  example: "A chessboard has 64 small squares."
  picture: algebra
  zh_hans: "正方形"
  zh_hant: "正方形"
  ko: "정사각형"
  ja: "正方形"
  review: true
- id: board-demo
  term: chessboard
  pos: noun
  tier: 2
  def: "A board with 8 rows of 8 squares."
  example: "Draw a chessboard."
  family: [board, boards]
  picture: algebra
  zh_hans: "棋盘"
  zh_hant: "棋盤"
  ko: "체스판"
  ja: "チェス盤"
  note: "Board on its own is also counted."
  review: true
- id: explain-demo
  term: explain
  pos: verb
  tier: 1
  def: "Give reasons."
  example: "Explain your answer."
  picture: algebra
  zh_hans: "解释"
  zh_hant: "解釋"
  ko: "설명하다"
  ja: "説明する"
  review: true
- id: unused-demo
  term: hexagon
  pos: noun
  tier: 3
  def: "A shape with six sides."
  example: "A hexagon has six sides."
  picture: algebra
  zh_hans: "六边形"
  zh_hant: "六邊形"
  ko: "육각형"
  ja: "六角形"
  review: true
"""
EXTRA_PART = """
### Part C: Explain the Pattern

4. Explain why the number of squares on each board grows faster than the board's side.
5. Write the general rule for the total number of squares.
"""


def make_site(tmp):
    """The check_packs fixture plus an EAL word list, frames.yaml and one picture; demo-pack gets eal_unit."""
    root = os.path.join(tmp, "site")
    shutil.copytree(FIX, root)
    os.makedirs(os.path.join(root, "data", "eal", "terms"))
    with open(os.path.join(root, "data", "eal", "units.yaml"), "w", encoding="utf-8") as f:
        f.write(UNITS)
    with open(os.path.join(root, "data", "eal", "terms", "demo-unit.yaml"), "w", encoding="utf-8") as f:
        f.write(TERMS)
    shutil.copy(os.path.join(REPO, "data", "eal", "frames.yaml"), os.path.join(root, "data", "eal", "frames.yaml"))
    pics = os.path.join(root, "layouts", "partials", "eal", "pics")
    os.makedirs(pics)
    shutil.copy(os.path.join(REPO, "layouts", "partials", "eal", "pics", "algebra.html"), pics)
    page = gp.page_path(SLUG, root)
    with open(page, encoding="utf-8") as f:
        txt = f.read()
    txt = txt.replace("pack_docx:", "eal_unit: demo-unit\npack_docx:", 1)
    txt = txt.replace("\n## Teaching Notes", EXTRA_PART + "\n## Teaching Notes", 1)
    with open(page, "w", encoding="utf-8") as f:
        f.write(txt)
    return root, page


def run_check(root):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        code = ck.main(["--root", root])
    return code, buf.getvalue()


def student_lines(text):
    """Lines of the student sheet, from Part 1 to Part 2 (the cover differs on purpose)."""
    s = text.split("Part 1: Student sheet", 1)[1].split("Part 2: Teacher notes", 1)[0]
    return [x for x in s.split("\n") if x.strip()]


def is_subsequence(small, big):
    it = iter(big)
    return all(any(x == y for y in it) for x in small)


class DataTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.root, self.page = make_site(self.tmp)
        self.fm, self.body, _ = gp.read_page(self.page)
        self.model = gp.PackModel(SLUG, self.fm, self.body)
        self.frames = ge.load_frames(self.root)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_eligibility(self):
        self.assertTrue(ge.eligible(self.fm, self.root))
        self.assertEqual(ge.unit_ids({"eal_unit": "a", "eal_units": ["b", "a"]}), ["a", "b"])
        self.assertFalse(ge.eligible({k: v for k, v in self.fm.items() if k != "pack_docx"}, self.root))
        self.assertFalse(ge.eligible({"pack_docx": "x", "eal_unit": "no-such-unit"}, self.root))
        self.assertFalse(ge.eligible({"pack_docx": "x"}, self.root))

    def test_matching(self):
        terms = ge.units_with_terms(self.fm, self.root)[0][1]
        m = ge.TermMatcher(terms)
        found = [t["id"] for t in m.find("Draw a chessboard. Count the squares on each board.")]
        self.assertEqual(found, ["board-demo", "square-demo"])     # plural and family forms, first appearance
        self.assertEqual(m.find("squarely hexagonal"), [])           # whole words only
        keys = [t["id"] for t in ge.key_terms(self.model, ge.units_with_terms(self.fm, self.root), self.frames)]
        self.assertIn("square-demo", keys)
        self.assertIn("board-demo", keys)
        self.assertNotIn("unused-demo", keys)    # not on the student sheet
        self.assertNotIn("explain-demo", keys)   # MYP command term: explained in the Sentence help box instead
        self.assertEqual(keys, sorted(keys, key=lambda i: {"square-demo": 0, "board-demo": 1}[i]))  # tier 3 first

    def test_frames_for_parts(self):
        parts = {s.title: ge.part_support(s, self.model, self.frames) for s in self.model.student}
        a, d, b = parts["Part A: Count"], parts["Part B: Draw"], parts["Part C: Explain the Pattern"]
        self.assertIsNone(a)                                  # no command term or writing genre: no box
        self.assertIn("present", [c["id"] for c in d["terms"]])  # "Draw ..." is the command term Present
        self.assertEqual(b["genre"]["id"], "maths-pattern")
        self.assertEqual([c["id"] for c in b["terms"]], ["explain"])
        self.assertTrue(all("___" in x or "..." not in x for x in b["lines"]))
        self.assertEqual(b["activity"]["type"], "order")
        self.assertEqual(b["criterion"], "B")

    def test_activity_fit(self):
        genres = {g["id"]: g for g in self.frames["genres"]}
        units = ge.units_with_terms(self.fm, self.root)
        pattern = genres["maths-pattern"]                      # its example is /worksheets/algebra/nth-term/
        self.assertEqual(ge.activity_fit(pattern, units, self.model), "subject")
        units[0][0]["links"] = [{"label": "nth term", "url": "/worksheets/algebra/nth-term/"}]
        self.assertEqual(ge.activity_fit(pattern, units, self.model), "unit")
        self.assertIsNone(ge.activity_fit(genres["conclusion"], units, self.model))   # science example on a maths page
        self.assertIsNone(ge.activity_fit({"models": []}, units, self.model))            # no activity at all

    def test_scramble(self):
        items = ["one", "two", "three", "four"]
        o = ge.scramble(items)
        self.assertEqual(sorted(o), [0, 1, 2, 3])
        self.assertNotEqual(o, [0, 1, 2, 3])
        self.assertEqual(o, ge.scramble(list(items)))

    def test_hash_covers_eal_data(self):
        h0 = ge.source_hash(self.page, self.root)
        tp = os.path.join(self.root, "data", "eal", "terms", "demo-unit.yaml")
        with open(tp, "a", encoding="utf-8") as f:
            f.write("\n# edit\n")
        h1 = ge.source_hash(self.page, self.root)
        self.assertNotEqual(h0, h1)
        with open(os.path.join(self.root, "data", "eal", "frames.yaml"), "a", encoding="utf-8") as f:
            f.write("\n# edit\n")
        self.assertNotEqual(h1, ge.source_hash(self.page, self.root))
        # eal_unit is web-only for the normal pack, but not for the EAL pack
        n0 = gp.source_hash(self.page)
        gp.set_front_matter_key(self.page, "eal_unit", "other")
        self.assertEqual(n0, gp.source_hash(self.page))


@unittest.skipUnless(HAVE_DOCX, "python-docx, pandoc or a picture renderer missing")
class EndToEndTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.root, self.page = make_site(self.tmp)
        with contextlib.redirect_stdout(io.StringIO()):
            gp.main(["--root", self.root, SLUG])
        self.normal = os.path.join(self.root, "static", "downloads", "packs", SLUG + ".docx")
        self.eal = ge.eal_path(SLUG, self.root)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_default_run_builds_both_and_passes(self):
        self.assertTrue(os.path.exists(self.eal))
        code, out = run_check(self.root)
        self.assertEqual(code, 0, out)
        self.assertIn("1 with an EAL version", out)

    def test_content(self):
        text = gp.docx_text(self.eal)
        self.assertEqual(gp.leftovers_in(text), [])
        first = text.split("Part 1: Student sheet")[0]
        self.assertIn(ge.KEYWORDS_TITLE, first)
        for w in ("square", "chessboard", "My language", "A shape with four equal sides and four right angles."):
            self.assertIn(w, first)
        self.assertNotIn("hexagon", first)
        student = text.split("Part 2: Teacher notes")[0]
        self.assertEqual(student.count(ge.FRAMES_TITLE.upper()), 2)
        self.assertIn("The pattern goes up by ", student)       # maths-pattern tier 1 frame
        self.assertIn(ge.SHOW_TITLE.upper(), student)
        self.assertIn(ge.OTHER_EXAMPLE, student)                # the nth-term example is not from this unit
        self.assertNotIn("正方形", student)                        # translations stay in the teacher appendix
        teacher = text.split("Part 2: Teacher notes")[1]
        self.assertIn("正方形", teacher)
        self.assertIn("Show it without writing: answers", teacher)
        # the task text is unchanged: every student-sheet line of the normal pack is there, in order
        self.assertTrue(is_subsequence(student_lines(gp.docx_text(self.normal)), student_lines(text)))
        import zipfile
        xml = zipfile.ZipFile(self.eal).read("word/document.xml").decode()
        self.assertIn("<pic:pic", xml)
        self.assertIn("<w:b/></w:rPr><w:t>square", xml.replace("<w:b w:val=\"1\"/>", "<w:b/>"))

    def test_stale_and_orphan(self):
        with open(os.path.join(self.root, "data", "eal", "terms", "demo-unit.yaml"), "a", encoding="utf-8") as f:
            f.write("\n# edit\n")
        code, out = run_check(self.root)
        self.assertEqual(code, 1)
        self.assertIn("-eal.docx is out of date", out)
        with open(self.page, encoding="utf-8") as f:
            txt = f.read()
        with open(self.page, "w", encoding="utf-8") as f:
            f.write(txt.replace("eal_unit: demo-unit\n", ""))
        code, out = run_check(self.root)
        self.assertEqual(code, 1)
        self.assertIn("demo-pack-eal.docx: no page with pack_docx and an eal_unit", out)
        self.assertNotIn("demo-pack.docx is out of date", out)  # eal_unit is web-only for the normal pack

    def test_missing_eal_pack(self):
        os.remove(self.eal)
        code, out = run_check(self.root)
        self.assertEqual(code, 1)
        self.assertIn("-eal.docx does not exist", out)

    def test_real_eligible_pages(self):
        # every real eligible page builds, keeps its task text and gets key words and sentence help
        out = os.path.join(self.tmp, "real")
        for path, _ in ge.eligible_pages():
            s = os.path.splitext(os.path.basename(path))[0]
            with contextlib.redirect_stdout(io.StringIO()):
                ep = ge.generate(s, out_dir=out)
                npth = gp.generate(s, set_fm=False, out_dir=out, quiet=True)
            text = gp.docx_text(ep)
            self.assertEqual(gp.leftovers_in(text), [], s)
            self.assertIn(ge.KEYWORDS_TITLE, text, s)
            self.assertIn(ge.FRAMES_TITLE.upper(), text, s)
            self.assertTrue(is_subsequence(student_lines(gp.docx_text(npth)), student_lines(text)), s)
            student = text.split("Part 2: Teacher notes")[0]
            self.assertLessEqual(student.count(ge.OTHER_EXAMPLE), 1, s)   # never more than one off-topic activity
            # every activity shown is either from the page's unit or the single labelled one
            self.assertEqual(student.count(ge.SHOW_TITLE.upper()),
                             student.count("practise the language first") + student.count(ge.OTHER_EXAMPLE), s)


if __name__ == "__main__":
    if not HAVE_DOCX:
        print("gen_eal_packs.test: python-docx, pandoc or a picture renderer missing, end-to-end tests will be skipped")
    unittest.main(verbosity=1)
