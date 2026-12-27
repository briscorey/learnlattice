#!/usr/bin/env python3
"""Self-tests for tools/gen_packs.py and tools/check_packs.py.  Run: python3 tests/gen_packs.test.py

The parsing and routing tests need only PyYAML. The end-to-end tests (build a Word
file, then break it on purpose) also need python-docx and pandoc; they are skipped,
with a message, when those are missing (CI installs both)."""
import contextlib
import io
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_packs as ck  # noqa: E402
import gen_packs as gp  # noqa: E402

FIX = os.path.join(HERE, "fixtures", "check_packs")
SLUG = "demo-pack"

try:
    import docx  # noqa: F401
    HAVE_DOCX = shutil.which("pandoc") is not None
except ImportError:
    HAVE_DOCX = False


def run_check(root):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        code = ck.main(["--root", root])
    return code, buf.getvalue()


class ParseTest(unittest.TestCase):
    def test_blocks(self):
        b = gp.parse_blocks("6. Question\n\n   a) part one?\n\n   b) part two\n7. Next\n   - sub\n\n| a | b |\n|---|---|\n| 1 | |\n\n$$x\n+ y$$\n")
        self.assertEqual(b[0][0], "ol")
        self.assertEqual([i["n"] for i in b[0][1]], [6, 7])
        self.assertEqual([c[0] for c in b[0][1][0]["children"]], ["p", "p"])
        self.assertEqual(b[0][1][1]["children"][0][0], "ul")
        self.assertEqual(b[1], ("table", ["a", "b"], [["1", ""]]))
        self.assertEqual(b[2], ("math", "x + y"))

    def test_html_block_balanced(self):
        b = gp.parse_blocks('<div class="a">\n<div>\n\n<p>x</p>\n</div>\n</div>\n\nAfter')
        self.assertEqual([x[0] for x in b], ["html", "p"])

    def test_inline(self):
        t = gp.inline_tokens(r"Use \\(n^2\\) and **bold _both_** \$5 [link](/x/)")
        self.assertIn(("math", "n^2", False, False), t)
        self.assertIn(("text", "both", True, True), t)
        self.assertEqual(gp.plain(r"costs \$5 [here](/x/)"), "costs $5 here")
        self.assertIn(("math", "x", False, False), gp.inline_tokens(r"a \(x\) b", html_mode=True))

    def test_questions(self):
        self.assertTrue(gp.is_question("Calculate the mean."))
        self.assertTrue(gp.is_question("b) Write a short paragraph"))
        self.assertFalse(gp.is_question('A survey asked: "How many hours?"'))
        self.assertFalse(gp.is_question("Record the time"))

    def test_routing(self):
        fm, body, _ = gp.read_page(gp.page_path(SLUG, FIX))
        m = gp.PackModel(SLUG, fm, body)
        student = " ".join(str(s.blocks) for s in m.student)
        self.assertNotIn("204", student, "answer block left on the student sheet")
        self.assertNotIn("Too low", student, "trailing (answer) left in a question")
        self.assertNotIn("This part suits", student, "teacher-voice paragraph left on the student sheet")
        answers = str(m.answers)
        for s in ("204", "Too low", "9 squares of size 2 by 2"):
            self.assertIn(s, answers)
        self.assertEqual(m.criteria(), ["B"])
        self.assertEqual(m.grades(), "Grades 7–8")
        boxes = {s.title: s.box for s in m.student}
        self.assertTrue(boxes["Part B: Draw"][1], "a drawing question gets a graph-paper box")
        self.assertFalse(boxes["Part A: Count"][1])

    def test_stale_hint_fails(self):
        fm, body, _ = gp.read_page(gp.page_path(SLUG, FIX))
        gp.PAGE_HINTS[SLUG] = {"teacher_from": ["no such sentence"]}
        try:
            with self.assertRaisesRegex(ValueError, "no longer on the page"):
                gp.PackModel(SLUG, fm, body)
        finally:
            del gp.PAGE_HINTS[SLUG]

    def test_hash_ignores_web_only_keys(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = os.path.join(tmp, "x.md")
            shutil.copy(gp.page_path(SLUG, FIX), p)
            h0 = gp.source_hash(p)
            gp.set_front_matter_key(p, "pack_docx", "/downloads/packs/x.docx")
            with open(p, encoding="utf-8") as f:
                txt = f.read()
            with open(p, "w", encoding="utf-8") as f:
                f.write(txt.replace('level_top: "x"', 'level_top: "changed"'))
            self.assertEqual(gp.source_hash(p), h0)
            with open(p, "a", encoding="utf-8") as f:
                f.write("\nOne more line.\n")
            self.assertNotEqual(gp.source_hash(p), h0)

    def test_set_front_matter_key(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = os.path.join(tmp, "x.md")
            shutil.copy(gp.page_path(SLUG, FIX), p)
            self.assertTrue(gp.set_front_matter_key(p, "pack_docx", "/a.docx"))
            self.assertFalse(gp.set_front_matter_key(p, "pack_docx", "/a.docx"))
            self.assertTrue(gp.set_front_matter_key(p, "pack_docx", "/b.docx"))
            fm, body, _ = gp.read_page(p)
            self.assertEqual(fm["pack_docx"], "/b.docx")
            self.assertEqual(fm["summary_card"]["steps"], ["a", "b", "c"])
            self.assertIn("## Investigation Tasks", body)


@unittest.skipUnless(HAVE_DOCX, "python-docx or pandoc missing: end-to-end pack tests skipped")
class EndToEndTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.root = os.path.join(self.tmp, "site")
        shutil.copytree(FIX, self.root)
        with contextlib.redirect_stdout(io.StringIO()):
            self.out = gp.generate(SLUG, root=self.root)
        self.page = gp.page_path(SLUG, self.root)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_generated_pack_passes(self):
        code, out = run_check(self.root)
        self.assertEqual(code, 0, out)
        xml = zipfile.ZipFile(self.out).read("word/document.xml").decode()
        self.assertIn("<m:oMath", xml, "maths must become Word equations")
        self.assertIn("<pic:pic", xml, "graph-paper box image")
        text = gp.docx_text(self.out)
        self.assertEqual(gp.leftovers_in(text), [])
        student, teacher = text.split("Part 2: Teacher notes")
        self.assertNotIn("204", student)
        self.assertIn("204", teacher)
        fm, _, _ = gp.read_page(self.page)
        self.assertEqual(fm["pack_docx"], "/downloads/packs/demo-pack.docx")

    def test_stale_pack_fails(self):
        with open(self.page, "a", encoding="utf-8") as f:
            f.write("\nA new sentence.\n")
        code, out = run_check(self.root)
        self.assertEqual(code, 1)
        self.assertIn("out of date", out)

    def test_web_only_edit_is_not_stale(self):
        with open(self.page, encoding="utf-8") as f:
            txt = f.read()
        with open(self.page, "w", encoding="utf-8") as f:
            f.write(txt.replace('level_top: "x"', 'level_top: "y"'))
        code, out = run_check(self.root)
        self.assertEqual(code, 0, out)

    def test_missing_pinned_answer_and_orphan(self):
        with open(os.path.join(self.root, "data", "maths_checks", "demo.yaml"), "a") as f:
            f.write('- page: resources/demo-pack\n  what: not in the pack\n  expect: "999"\n'
                    '- page: resources/demo-pack\n  what: forbidden\n  forbid: ["14 squares"]\n')
        shutil.copy(self.out, os.path.join(os.path.dirname(self.out), "orphan.docx"))
        code, out = run_check(self.root)
        self.assertEqual(code, 1)
        self.assertIn("missing the pinned answer '999'", out)
        self.assertIn("forbidden text '14 squares'", out)
        self.assertIn("orphan.docx: no page has pack_docx", out)

    def test_missing_file_and_wrong_path(self):
        os.remove(self.out)
        code, out = run_check(self.root)
        self.assertIn("does not exist", out)
        gp.set_front_matter_key(self.page, "pack_docx", "/downloads/packs/other.docx")
        code, out = run_check(self.root)
        self.assertEqual(code, 1)
        self.assertIn("expected '/downloads/packs/demo-pack.docx'", out)

    def test_real_pilot_pages_build_cleanly(self):
        # every page that has a pack must still build (catches page edits that break routing)
        slugs = [os.path.splitext(os.path.basename(p))[0] for p, _ in gp.pages_with_pack()]
        out = os.path.join(self.tmp, "real")
        for s in slugs:
            with contextlib.redirect_stdout(io.StringIO()):
                path = gp.generate(s, set_fm=False, out_dir=out)
            self.assertEqual(gp.leftovers_in(gp.docx_text(path)), [], s)


class StudentPartTest(unittest.TestCase):
    """The student part of every real pack: no answers, and room to write on a marked task."""

    def test_no_answers_on_student_sheets(self):
        import re
        norm = lambda s: re.sub(r"\W+", "", s.lower())  # noqa: E731
        for path, fm in gp.pages_with_pack():
            slug = os.path.basename(path)[:-3]
            fm, body, _ = gp.read_page(path)
            model = gp.PackModel(slug, fm, body)
            looks = [norm(gp.plain(r[2])) for s in model.teacher["rubric"] for b in s.blocks if b[0] == "table" for r in b[2] if len(r) > 2]
            for name in (slug + ".docx", slug + "-eal.docx"):
                f = os.path.join(gp.PACK_DIR, name)
                if not os.path.exists(f):
                    continue
                student, _, teacher = gp.docx_text(f).partition("Part 2: Teacher notes")
                self.assertTrue(teacher, name)
                s = norm(student)
                self.assertNotIn("rubricforthistask", s, name)
                for x in looks:
                    self.assertFalse(len(x) > 25 and x in s, "%s: the student part prints the task rubric: %s" % (name, x[:60]))
                if model.assessed() and fm.get("hook"):
                    self.assertNotIn(norm(gp.plain(str(fm["hook"]))), s, name + ": the hook is on the student sheet")

    def test_eal_packs_keep_their_sentence_help(self):
        import gen_eal_packs as ge
        frames = ge.load_frames()
        for path, fm in gp.pages_with_pack():
            slug = os.path.basename(path)[:-3]
            f = os.path.join(gp.PACK_DIR, slug + "-eal.docx")
            if not os.path.exists(f):
                continue
            fm, body, _ = gp.read_page(path)
            model = gp.PackModel(slug, fm, body)
            want = sum(1 for sec in model.student if ge.part_support(sec, model, frames))
            got = gp.docx_text(f).partition("Part 2: Teacher notes")[0].count(ge.FRAMES_TITLE.upper())
            self.assertEqual(got, want, slug + "-eal.docx: sentence help boxes")

    def test_writing_space(self):
        m = gp.PackModel("x", {"title": "T", "subjects": ["Science"], "resource_types": ["Summative Task"], "tags": ["Criterion C"]},
                         "## Student Task Sheet\n\n### Part A\n\n1. Why?\n\n## Marking Guide\n\n**Q1** (5 marks): x\n")
        self.assertTrue(m.assessed())
        self.assertEqual(m.question_marks(), {1: 5})
        it = lambda s, n=9: {"n": n, "text": s, "children": []}  # noqa: E731
        self.assertEqual(m.space_for(it("Plot a graph of mass against time."), {})[0], "grid")
        self.assertEqual(m.space_for(it("Draw a line or curve of best fit through each set of points."), {}), ("none", 0))
        self.assertEqual(m.space_for(it("Discuss the validity of the method."), {}), ("lines", 8))
        self.assertEqual(m.space_for(it("Write a report (about 250 to 350 words)."), {}), ("lines", 35))
        self.assertGreater(m.space_for(it("Why does it curve?", 1), m.question_marks())[1], m.space_for(it("Why does it curve?"), {})[1])

    def test_timeline(self):
        for x, when in (("0–5 min: a", "0–5 min"), ("Lesson 2, 0–45 min: b", "Lesson 2, 0–45 min"), ("60–80 min (lesson 2): c", "60–80 min (lesson 2)")):
            self.assertEqual(gp.TIMELINE.match(x).group(1).strip(), when)


if __name__ == "__main__":
    if not HAVE_DOCX:
        print("gen_packs.test: python-docx or pandoc missing, end-to-end tests will be skipped")
    unittest.main(verbosity=1)
