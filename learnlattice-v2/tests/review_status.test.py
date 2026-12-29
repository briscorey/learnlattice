#!/usr/bin/env python3
"""Self-tests for tools/review_status.py (the owner review queue behind /review/).
Run: python3 tests/review_status.test.py"""
import glob
import os
import re
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import review_status as rs  # noqa: E402

PAGE = """---
title: "A page"
date: 2026-12-01
# The worked examples below were drafted for the owner to check before launch.
owner_review: true
review_notes:
  - "Check Part B"
summary_card:
  visual: x
  steps: ["a", "b", "c"]
---

Body text: owner_review: true stays here because it is not front matter.
"""


class ReviewStatusTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def write(self, name, text, newline="\n"):
        path = os.path.join(self.tmp, name)
        with open(path, "w", encoding="utf-8", newline=newline) as fh:
            fh.write(text)
        return path

    def read(self, path):
        with open(path, "rb") as fh:
            return fh.read().decode("utf-8")

    def test_approve_changes_only_the_flag(self):
        path = self.write("a.md", PAGE)
        rs.approve(path, "2026-12-09")
        want = PAGE.replace("owner_review: true\nreview_notes", "owner_review: false\nreviewed: 2026-12-09\nreview_notes", 1)
        self.assertEqual(self.read(path), want)
        self.assertIn("Body text: owner_review: true", self.read(path))
        with self.assertRaises(ValueError):  # already approved
            rs.approve(path, "2026-12-10")

    def test_approve_keeps_crlf_and_replaces_reviewed(self):
        text = PAGE.replace("owner_review: true", "owner_review: true\nreviewed: 2025-01-01", 1)
        path = self.write("b.md", text, newline="\r\n")
        rs.approve(path, "2026-12-09")
        out = self.read(path)
        self.assertIn("owner_review: false\r\nreviewed: 2026-12-09\r\n", out)
        self.assertEqual(out.count("reviewed:"), 1)
        self.assertEqual(out.count("\r\n"), text.count("\n"))

    def test_approve_refuses_unsafe_edits(self):
        for name, text in (("none.md", "no front matter\n"),
                           ("false.md", PAGE.replace("owner_review: true", "owner_review: false")),
                           ("nested.md", PAGE.replace("owner_review: true\n", "owner_review: true\nmeta:\n  owner_review: true\n")),
                           ("two.md", PAGE.replace("owner_review: true\n", "owner_review: true\nowner_review: true\n"))):
            path = self.write(name, text)
            before = self.read(path)
            if name == "nested.md":
                rs.approve(path, "2026-12-09")  # only the top-level line is the flag
                self.assertIn("  owner_review: true", self.read(path))
                self.assertIn("\nowner_review: false\n", self.read(path))
                continue
            with self.assertRaises(ValueError, msg=name):
                rs.approve(path, "2026-12-09")
            self.assertEqual(self.read(path), before, name)

    def test_a_page_outside_the_queue_gets_the_date_only(self):
        text = PAGE.replace("owner_review: true\n", "", 1)
        path = self.write("post.md", text)
        rs.approve(path, "2026-12-09")
        want = text.replace("\n---\n\nBody", "\nreviewed: 2026-12-09\n---\n\nBody", 1)
        self.assertEqual(self.read(path), want)
        with self.assertRaises(ValueError):  # already approved
            rs.approve(path, "2026-12-10")

    def test_approving_keeps_the_word_pack_current(self):
        import gen_packs
        src = os.path.join(ROOT, "content", "resources", "the-hand-bacteria-experiment.md")
        path = os.path.join(self.tmp, "pack.md")
        shutil.copy(src, path)
        if rs.front_matter(path).get("owner_review") is not True:
            self.skipTest("page already approved")
        before = gen_packs.source_hash(path)
        rs.approve(path, "2026-12-09")
        self.assertEqual(gen_packs.source_hash(path), before, "approving must not make the Word pack stale")

    def test_groups(self):
        g = rs.group_of
        self.assertEqual(g("content/worksheets/algebra/x.md", {}), "generators")
        self.assertEqual(g("content/resources/x.md", {"task_bank": "science-bc", "summary_card": {}}), "tasks")
        self.assertEqual(g("content/sequences/x.md", {}), "units")
        self.assertEqual(g("content/understand/x.md", {}), "explainers")
        self.assertEqual(g("content/resources/x.md", {"resource_types": ["Visual Explainer"]}), "explainers")
        self.assertEqual(g("content/resources/x.md", {"pack_docx": "x.docx"}), "packs")
        self.assertEqual(g("content/resources/x.md", {}), "other")
        keys = [x["key"] for x in rs.groups()]
        self.assertEqual(keys, ["generators", "tasks", "packs", "explainers", "units", "other"])
        self.assertIn("safety", rs.what_to_check("tasks", {"subjects": ["Physics"]}).lower())
        self.assertIn("safety", rs.what_to_check("packs", {"subjects": ["Chemistry", "Mathematics"]}).lower())
        self.assertNotIn("safety", rs.what_to_check("packs", {"subjects": ["Mathematics"]}).lower())
        with open(os.path.join(ROOT, "data", "review.yaml"), encoding="utf-8") as fh:
            self.assertNotIn("\u2014", fh.read())

    def test_queue_matches_the_source(self):
        flagged = set()
        for md in glob.glob(os.path.join(ROOT, "content", "**", "*.md"), recursive=True):
            fm = rs.front_matter(md)
            if fm.get("owner_review") is True and not fm.get("draft"):
                flagged.add(os.path.relpath(md, ROOT).replace(os.sep, "/"))
        pending, approved = rs.queue(with_git=False)
        self.assertEqual({p["path"] for p in pending}, flagged)
        dates = [p["date"] or "9999" for p in pending]
        self.assertEqual(dates, sorted(dates), "oldest first")
        for p in pending:
            self.assertTrue(p["check"], p["path"])
            for n in p["notes"]:
                self.assertNotIn("\u2014", n, p["path"])
        self.assertTrue(all(a["reviewed"] for a in approved))

    def test_partial_mirrors_group_of(self):
        # the Hugo partial and group_of() must test the same things in the same order
        with open(os.path.join(ROOT, "layouts", "partials", "review-group.html"), encoding="utf-8") as fh:
            src = fh.read()
        order = re.findall(r'\$g = "([a-z]+)"', src)
        self.assertEqual(order, ["generators", "tasks", "units", "explainers", "packs"])


if __name__ == "__main__":
    unittest.main()
