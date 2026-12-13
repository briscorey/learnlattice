#!/usr/bin/env python3
"""Self-tests for tools/content_lint.py.  Run: python3 tests/content_lint.test.py"""
import contextlib
import io
import os
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import content_lint as cl  # noqa: E402

FIX = os.path.join(HERE, "fixtures", "content_lint")


def run(*paths):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        code = cl.main(["--root", FIX] + [os.path.join(FIX, "content", p) for p in paths])
    return code, buf.getvalue()


def rules_hit(out, page):
    hits = set()
    current = None
    for line in out.splitlines():
        if line.startswith("== "):
            current = line[3:].split(":")[0]
        elif current and ("content/%s:" % page) in line:
            hits.add(current)
    return hits


class ContentLintTest(unittest.TestCase):
    def test_bad_page_hits_every_rule(self):
        code, out = run("resources/bad.md")
        self.assertEqual(code, 1, out)
        want = {"drafting-text", "em-dash", "em-dash-damage", "single-dollar-maths", "garbled-money",
                "maths-delimiters", "raw-latex", "fm-unknown-taxonomy", "fm-related-as-key",
                "maths-strand-count", "non-ib-band-label", "punctuation-damage", "link-to-future",
                "link-to-hidden",
                # Phase 0 consolidation rules
                "html-code-block", "display-maths-paragraph", "unescaped-dollar", "template-text",
                "copied-front-matter", "truncated-front-matter", "heading-damage",
                "science-criterion-on-maths", "invented-strand", "year5-wording", "unit-slip", "mark-total",
                # Phase 1 consolidation rules
                "fm-maths-type", "fm-legacy-type", "fm-difficulty", "fm-duration", "fm-singular-taxonomy", "fm-branch",
                "fm-maths-title", "teacher-moves-key", "empty-link", "placeholder-student-work", "unsafe-practical",
                "generic-differentiated", "physics-slip", "retired-link",
                # pack pilot
                "summary-card"}
        got = rules_hit(out, "resources/bad.md")
        self.assertEqual(want - got, set(), out)

    def test_maths_front_matter_conventions(self):
        code, out = run("resources/bad-maths-fm.md")
        self.assertEqual(code, 1, out)
        self.assertEqual({"fm-maths-title", "seo-title-maths", "fm-branch"} - rules_hit(out, "resources/bad-maths-fm.md"), set(), out)
        self.assertIn("title says 'Grade 7' but year_levels give Grades 7–8", out)
        self.assertIn("title names Criterion C but the page is not tagged", out)
        self.assertIn("use an en dash: '1–2 lessons'", run("resources/bad.md")[1])

    def test_science_rules(self):
        code, out = run("resources/bad-science.md")
        self.assertEqual(code, 1, out)
        want = {"science-strand-count", "science-strand-content", "science-maths-criterion", "science-year5-wording",
                "fm-key-concept-science", "fm-science-discipline", "math-topic-on-science", "stale-count",
                "generic-differentiated", "non-ib-band-label", "fm-related-as-key", "fm-duration"}
        self.assertEqual(want - rules_hit(out, "resources/bad-science.md"), set(), out)
        self.assertIn("text says 40 questions, /games/quiz.html has 3", out)
        # on science pages these are errors, not warnings
        self.assertIn("E content/resources/bad-science.md:12: differentiated.approaching is template text", out)
        self.assertIn("E content/resources/bad-science.md:1: 'Energy' is a related concept", out)

    def test_year_levels_and_grade10_maths(self):
        """fm-year-levels (allowed values, Grade n <-> MYP Year n-5 pairs) and fm-tier (Grade 10 maths needs a tier)."""
        code, out = run("resources/bad-year-levels.md")
        self.assertEqual(code, 1, out)
        self.assertEqual({"fm-year-levels", "fm-tier"} - rules_hit(out, "resources/bad-year-levels.md"), set(), out)
        for msg in ("year_levels value 'Grade 11' is not Grade 6–10 or MYP Year 1–5",
                    "year_levels value 'Year 9' is not",
                    "Grade 10 without its pair MYP Year 5", "MYP Year 4 without its pair Grade 9",
                    "Grade 10 maths page without `tier`", "title says 'Extended' but tier is missing"):
            self.assertIn(msg, out)
        # "(Grade 10, Extended)" is a valid maths title shape (no fm-maths-title shape error)
        self.assertNotIn("does not follow '<Name>: MYP Criterion X", out)
        # "(Grades 9–10, Extended)" with tier: extended and paired year_levels is clean
        code, out = run("resources/good.md")
        self.assertFalse({"fm-year-levels", "fm-tier", "fm-maths-title"} & rules_hit(out, "resources/good.md"), out)

    def test_title_regex_accepts_tiers(self):
        for t in ("Name (Grade 10, Extended)", "Name (Grades 9–10, Standard)", "Name: MYP Criterion C (Grade 10, Standard)",
                  "Name: MYP Criteria A, B and C (Grades 9–10, Extended)", "Name (Grade 8)"):
            self.assertTrue(cl.TITLE_PLAIN.match(t) or cl.TITLE_CRIT.match(t), t)
        for t in ("Name (Grade 10, extended)", "Name (Grade 10 Extended)", "Name (Grade 10, Higher)"):
            self.assertFalse(cl.TITLE_PLAIN.match(t) or cl.TITLE_CRIT.match(t), t)
        self.assertEqual(cl.TITLE_PLAIN.match("Name (Grades 9–10, Standard)").group("tier"), "Standard")

    def test_grade10_science_course(self):
        code, out = run("resources/bad-g10-science.md")
        self.assertEqual(code, 1, out)
        self.assertIn("fm-sciences-course", rules_hit(out, "resources/bad-g10-science.md"), out)
        self.assertIn("myp_sciences_course 'geology' is not one of: biology, chemistry, integrated, physics", out)
        self.assertIn("Grade 10 science page without Biology, Chemistry or Physics in subjects", out)
        code, out = run("resources/good-g10-science.md")
        self.assertEqual(code, 0, out)
        self.assertFalse({"fm-sciences-course", "fm-year-levels", "fm-science-discipline"} & rules_hit(out, "resources/good-g10-science.md"), out)

    def test_grade10_content_model(self):
        """criteria_framework, alignment, exam_practice and checked against the content-model data files
        (fixture copies of data/criteria_frameworks.yaml, data/alignment.yaml, data/content_model.yaml)."""
        code, out = run("resources/bad-g10-model.md")
        self.assertEqual(code, 1, out)
        want = {"fm-criteria-framework", "fm-alignment", "fm-exam-practice", "fm-checked"}
        self.assertEqual(want - rules_hit(out, "resources/bad-g10-model.md"), set(), out)
        for msg in ("criteria_framework 'myp-enhanced' is only reported, not published",
                    "alignment label 'A-level' is not in data/alignment.yaml", "alignment entry 'GCSE' has no value",
                    "exam_practice.format is missing", "exam_practice.subject 'Mathematics Higher' is not one of",
                    "exam_practice.task_style 'essay' is not one of", "exam_practice.marks is not a known field",
                    "checked '13/12/2026' is not a YYYY-MM-DD date"):
            self.assertIn(msg, out)
        self.assertNotIn("not a maths type", out)  # Exam Practice is a maths type
        code, out = run("resources/bad-g10-missing.md")
        self.assertEqual(code, 1, out)
        self.assertIn("Exam Practice resource without an exam_practice block", out)
        self.assertIn("w content/resources/bad-g10-missing.md:5: Grade 10 resource without `checked: YYYY-MM-DD`", out)

    def test_content_model_rules_skip_without_data(self):
        lint = cl.Linter(FIX, [])
        lint.frameworks = lint.alignment_labels = lint.content_model = None
        page = cl.Page(FIX, os.path.join(FIX, "content", "resources", "bad-g10-model.md"))
        lint.lint_content_model(page, page.fm, ["Exam Practice"], ["Grade 10", "MYP Year 5"], lambda k: 1)
        self.assertEqual(lint.findings, [])

    def test_duration_convention(self):
        ok = ["1 lesson", "3 lessons", "1–2 lessons", "20 minutes", "15–20 minutes",
              "over 1 week", "over 3 weeks", "over 2–4 weeks", "over several weeks"]
        bad = ["1-2 lessons", "3 weeks", "over 2-4 weeks", "over a few weeks", "several weeks",
               "over 3 week", "over 1 weeks", "over 2 week", "Over 3 weeks", "over several days"]
        for d in ok:
            self.assertTrue(cl.DURATION.match(d), d)
        for d in bad:
            self.assertFalse(cl.DURATION.match(d), d)
        # a hyphen in the multi-week form gets the en dash hint
        out = run("resources/bad-science.md")[1]
        self.assertIn("fm-duration", rules_hit(out, "resources/bad-science.md"))
        self.assertIn("use an en dash: 'over 3–4 weeks'", out)

    def test_good_science_page_is_clean(self):
        code, out = run("resources/good-science.md")
        self.assertEqual(code, 0, out)
        self.assertEqual(rules_hit(out, "resources/good-science.md"), set(), out)

    def test_data_files(self):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            cl.main(["--root", FIX])
        out = buf.getvalue()
        self.assertIn("science Criterion C has 3 strands, MYP has 5", out)
        self.assertIn("data/criteria.yaml:7: 'label: \"Limited'", out)
        self.assertIn("data/links.yaml:1: links to /resources/old-game/", out)
        self.assertNotIn("data/links.yaml:2", out)

    def test_mark_total_messages(self):
        code, out = run("resources/bad.md")
        self.assertIn("questions add up to 5 but the total says 6", out)
        self.assertIn("says 3 marks but its parts add up to 2", out)

    def test_repeated_myth_across_topics(self):
        code, out = run("resources/myth-a.md")
        self.assertIn("repeated-myth", rules_hit(out, "resources/myth-a.md"))
        self.assertIn("is on 3 pages", out)

    def test_non_maths_key_concept_is_only_a_warning(self):
        code, out = run("resources/key-change.md")
        self.assertEqual(code, 0, out)
        self.assertIn("fm-key-concept-maths", rules_hit(out, "resources/key-change.md"))
        self.assertNotIn("fm-related-as-key", rules_hit(out, "resources/key-change.md"))

    def test_related_concept_as_key_is_an_error(self):
        code, out = run("resources/bad.md")
        self.assertIn("'Patterns' is a related concept", out)

    def test_yaml_inner_quotes_hint(self):
        code, out = run("resources/broken-quotes.md")
        self.assertEqual(code, 1)
        self.assertIn("Hint: file line 3 has double quotes inside a double-quoted value", out)

    def test_hidden_shell_template_text_is_a_warning(self):
        code, out = run("resources/shell-template.md")
        self.assertEqual(code, 0, out)
        self.assertIn("template-text", rules_hit(out, "resources/shell-template.md"))

    def test_hook_cut_mid_word(self):
        code, out = run("resources/trunc-word.md")
        self.assertEqual(code, 1, out)
        self.assertIn("cut off mid-word", out)

    def test_review_keys(self):
        """owner_review / reviewed / review_notes (the /review/ queue): well-formed keys pass, typos and bad values fail."""
        import shutil
        import tempfile
        tmp = tempfile.mkdtemp()
        try:
            root = os.path.join(tmp, "site")
            shutil.copytree(FIX, root)
            with open(os.path.join(FIX, "content", "resources", "good.md"), encoding="utf-8") as fh:
                good = fh.read()
            assert good.startswith("---\n")
            ok = good.replace("---\n", "---\nowner_review: false\nreviewed: 2026-12-09\nreview_notes:\n  - \"Check the worked example in Part B\"\n", 1)
            bad = good.replace("---\n", "---\nowner_review: \"yes\"\nreviewed: next week\nreview_notes: \"one string\"\nOwner-Review: true\nreview_date: 2026-12-09\n", 1)
            for name, text in (("review-ok.md", ok), ("review-bad.md", bad)):
                with open(os.path.join(root, "content", "resources", name), "w", encoding="utf-8") as fh:
                    fh.write(text)
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                code = cl.main(["--root", root] + [os.path.join(root, "content", "resources", n) for n in ("review-ok.md", "review-bad.md")])
            out = buf.getvalue()
            self.assertEqual(code, 1, out)
            self.assertNotIn("fm-review", rules_hit(out, "resources/review-ok.md"), out)
            self.assertIn("fm-review", rules_hit(out, "resources/review-bad.md"), out)
            for msg in ("owner_review must be true or false", "reviewed must be a date", "review_notes must be a non-empty list",
                        "spell it `owner_review`", "`review_date` is not a review key"):
                self.assertIn(msg, out)
        finally:
            shutil.rmtree(tmp)

    def test_criterion_level_cap(self):
        code, out = run("resources/level-cap.md")
        self.assertEqual(code, 1, out)
        self.assertIn("criterion-level-cap", rules_hit(out, "resources/level-cap.md"))
        self.assertIn("level-cap.md:13:", out)
        self.assertIn("level-cap.md:15:", out)
        self.assertNotIn("level-cap.md:17:", out)
        self.assertNotIn("level-cap.md:19:", out)

    def test_good_page_is_clean(self):
        code, out = run("resources/good.md")
        self.assertEqual(code, 0, out)
        self.assertEqual(rules_hit(out, "resources/good.md"), set(), out)

    def test_thin_page_flagged_but_shell_with_noindex_is_not(self):
        code, out = run("resources/thin.md", "resources/shell.md")
        self.assertIn("shell-thin", rules_hit(out, "resources/thin.md"))
        self.assertEqual(rules_hit(out, "resources/shell.md"), set(), out)

    def test_allowlist(self):
        code, out = run("resources/allowed.md")
        self.assertEqual(code, 0, out)

    def test_yaml_error_has_line(self):
        code, out = run("resources/broken-yaml.md")
        self.assertEqual(code, 1)
        self.assertIn("file line 4", out)

    def test_summary_card(self):
        out = run("resources/bad.md")[1]
        self.assertIn("summary_card.visual 'missing-diagram' has no layouts/partials/pack-visuals/missing-diagram.html", out)
        self.assertIn("summary_card.steps must be a list of exactly 3 steps (has 1)", out)
        self.assertIn("unknown key(s) colour", out)
        code, out = run("resources/pack-stale.md")
        self.assertEqual(code, 1, out)
        # the diagram draws "100 steps high" from the page, which now says 50: the diagram is stale
        self.assertIn("the demo diagram shows '100 steps high' but the page no longer says it", out)
        self.assertNotIn("Criterion B has three strands' but", out)
        self.assertIn("summary_card step has 15 words", out)
        self.assertIn("summary_card.level_top is missing", out)

    def test_static_explainers_are_linted(self):
        """static/interactives/*.html: visible text and JS strings get the house-style rules (CON-01, CON-15)."""
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            code = cl.main(["--root", FIX, os.path.join(FIX, "static", "interactives", "bad.html")])
        out = buf.getvalue()
        self.assertEqual(code, 1, out)
        for want in ("'No. it' in: No. it sinks", "'. strong' in: Your stomach acid", "(fragment starts with '. ')",
                     "'. the' in: Acidic. the lower", "kinetic energy converts to force"):
            self.assertIn(want, out)
        em = [ln for ln in out.splitlines() if "static/interactives/bad.html" in ln and "—" in ln]
        self.assertEqual(len(em), 2, out)  # one in a text node, one written — in a script string

    def test_static_explainer_clean_and_no_false_positives(self):
        """Variables ("b = blue", "x = 4"), regex literals, comments, <br> breaks and ${} are not damage."""
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            code = cl.main(["--root", FIX, os.path.join(FIX, "static", "interactives", "good.html")])
        out = buf.getvalue()
        self.assertEqual(code, 0, out)
        self.assertNotIn("good.html", out)

    def test_static_text_units(self):
        """JS strings are unescaped and code is not mistaken for text."""
        with open(os.path.join(FIX, "static", "interactives", "bad.html"), encoding="utf-8") as fh:
            units = cl.static_text_units(fh.read())
        self.assertTrue(any("—only transferred" in t for _, t in units))
        self.assertFalse(any("getElementById" in t for _, t in units))

    def test_maths_guide_wording(self):
        code, out = run("assessment/criterion-c.md")
        self.assertIn("mixed-subject-wording", rules_hit(out, "assessment/criterion-c.md"))


if __name__ == "__main__":
    unittest.main(verbosity=1)
