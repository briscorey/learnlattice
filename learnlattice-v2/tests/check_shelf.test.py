#!/usr/bin/env python3
"""Self-tests for tools/check_shelf.py (the shelf collector places every live item once; the review page stays private).
Run: python3 tests/check_shelf.test.py   (needs only PyYAML)

Each test builds a tiny fake site (content/, data/ and a fake public/ with the review JSON), breaks one thing on
purpose and checks that the right failure is reported."""
import json
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import check_shelf as cs  # noqa: E402

NOINDEX = '<meta name="robots" content="noindex, follow">'


def item(subject, url, topic, column, source="resource", **flags):
    fl = {"override": False, "unmapped_type": False, "unmapped_topic": False}
    fl.update(flags)
    return {"subject": subject, "url": url, "topic": topic, "column": column, "source": source, "type": "Investigation",
            "title": url, "grades": [7], "flags": fl}


class Shelf(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.pub = os.path.join(self.root, "public")
        self.write("hugo.toml", '[params]\nretired_urls = ["/resources/old/"]\n')
        self.write("content/resources/ratio-task.md", '---\ntitle: R\nsubjects: ["Mathematics"]\nresource_types: ["Investigation"]\n---\n')
        self.write("content/resources/both.md", '---\ntitle: B\nsubjects: ["Mathematics", "Science"]\nresource_types: ["IDU"]\n---\n')
        self.write("content/resources/shell.md", '---\ntitle: S\nsubjects: ["Mathematics"]\nresource_types: ["Exemplar"]\nshell: true\nnoindex: true\n---\n')
        self.write("content/resources/old.md", '---\ntitle: O\nsubjects: ["Physics"]\nresource_types: ["Game"]\n---\n')
        self.write("content/labs/ramp.md", '---\ntitle: Ramp\ntopic: "Physics · motion"\n---\n')
        self.write("data/worksheets.yaml", 'skills:\n  - {id: ratio, status: live, url: /worksheets/number/ratio/}\n'
                   '  - {id: soon, status: soon, url: /worksheets/x/}\n')
        self.write("data/teach_tools.yaml", '"tools":\n  - {"title": "T", "url": "/worked-examples/t.html", "subject": "mathematics", "topic": "number"}\n')
        self.data = {
            "columns": ["teach", "practise", "assess"],
            "types": ["Investigation", "IDU", "Exemplar", "Game"],
            "subjects": [
                {"key": "mathematics", "topics": [{"key": "number"}, {"key": "algebra", "featured": {"teach": "/resources/ratio-task/"}}]},
                {"key": "science", "topics": [{"key": "physics"}]},
            ],
            "items": [
                item("mathematics", "/resources/ratio-task/", "algebra", "teach"),
                item("mathematics", "/resources/both/", "algebra", "teach", multi_subject=True),
                item("mathematics", "/worksheets/number/ratio/", "number", "practise", "generator"),
                item("mathematics", "/worked-examples/t.html", "number", "teach", "tool"),
                item("science", "/resources/both/", "physics", "teach", multi_subject=True),
                item("science", "/labs/ramp/", "physics", "teach", "lab"),
            ],
            "gaps": {"list": [{"subject": "science", "topic": "physics", "column": "assess", "grade": 7, "count": 0}]},
        }
        self.write("public/internal/shelf-review/index.html", "<head>%s</head><main>review</main>" % NOINDEX)
        self.write("public/sitemap.xml", "<urlset><url><loc>https://learnlattice.org/</loc></url></urlset>")
        self.write("public/index.json", '{"v":3,"p":[["Home","/","Page"]]}')
        self.write("public/index.html", '<a href="/subjects/mathematics/">Maths</a>')

    def tearDown(self):
        shutil.rmtree(self.root)

    def write(self, rel, text):
        path = os.path.join(self.root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)

    def items(self):
        return cs.check_items(self.data, root=self.root)

    def assertFails(self, fails, needle):
        self.assertTrue(any(needle in f for f in fails), "expected %r in %r" % (needle, fails))

    def test_clean_passes(self):
        self.assertEqual(self.items(), [])
        self.assertEqual(cs.check_private(self.pub), [])

    def test_missing_resource_fails(self):
        self.data["items"] = [i for i in self.data["items"] if i["url"] != "/resources/ratio-task/"]
        self.data["subjects"][0]["topics"][1].pop("featured")
        self.assertFails(self.items(), "live resource /resources/ratio-task/ is missing from the mathematics shelves")

    def test_both_subject_page_needs_both_shelves(self):
        self.data["items"] = [i for i in self.data["items"] if not (i["subject"] == "science" and i["url"] == "/resources/both/")]
        self.assertFails(self.items(), "/resources/both/ is missing from the science shelves")

    def test_missing_lab_and_generator_fail(self):
        self.data["items"] = [i for i in self.data["items"] if i["source"] not in ("lab", "generator")]
        fails = self.items()
        self.assertFails(fails, "live lab /labs/ramp/")
        self.assertFails(fails, "live generator /worksheets/number/ratio/")

    def test_hidden_or_retired_page_listed_fails(self):
        self.data["items"].append(item("mathematics", "/resources/shell/", "number", "assess"))
        self.data["items"].append(item("science", "/resources/old/", "physics", "practise"))
        fails = self.items()
        self.assertFails(fails, "/resources/shell/ on mathematics is not a live item")
        self.assertFails(fails, "/resources/old/ on science is not a live item")

    def test_two_columns_fails(self):
        self.data["items"].append(item("mathematics", "/resources/ratio-task/", "algebra", "assess"))
        self.assertFails(self.items(), "/resources/ratio-task/ is listed 2 times on mathematics")

    def test_two_topics_fails(self):
        self.data["items"].append(item("mathematics", "/resources/ratio-task/", "number", "teach"))
        self.assertFails(self.items(), "listed 2 times")

    def test_unmapped_column_topic_and_type_fail(self):
        self.data["items"][2]["column"] = ""
        self.data["items"][3]["topic"] = "nowhere"
        self.data["types"].remove("IDU")
        fails = self.items()
        self.assertFails(fails, "has no column")
        self.assertFails(fails, "has no known topic")
        self.assertFails(fails, "resource type 'IDU' is not in data/jobs.yaml")

    def test_too_many_overrides_fail(self):
        for n in range(11):
            url = "/resources/x%d/" % n
            self.write("content/resources/x%d.md" % n, '---\ntitle: X\nsubjects: ["Mathematics"]\nresource_types: ["Investigation"]\n---\n')
            self.data["items"].append(item("mathematics", url, "number", "teach", override=True))
        self.assertFails(self.items(), "11 front matter overrides")

    def test_stale_featured_fails(self):
        self.data["subjects"][0]["topics"][1]["featured"] = {"assess": "/resources/ratio-task/"}
        self.assertFails(self.items(), "featured /resources/ratio-task/ for mathematics/algebra assess")

    def test_review_page_must_stay_private(self):
        self.write("public/internal/shelf-review/index.html", "<main data-pagefind-body>review</main>")
        self.write("public/sitemap.xml", "<loc>https://learnlattice.org/internal/shelf-review/</loc>")
        self.write("public/index.json", '{"p":[["S","/internal/shelf-review/","Page"]]}')
        self.write("public/blog/index.xml", "<link>https://learnlattice.org/internal/shelf-review/</link>")
        self.write("public/about/index.html", '<a href="/internal/shelf-review/">x</a>')
        fails = cs.check_private(self.pub)
        for needle in ("lacks the robots noindex", "data-pagefind-body", "sitemap.xml", "search index", "feed blog/index.xml", "about/index.html links"):
            self.assertFails(fails, needle)

    def test_main_reads_built_json_and_prints_gaps(self):
        self.write("public/internal/shelf-review/index.json", json.dumps(self.data))
        old = cs.ROOT
        cs.ROOT = self.root
        try:
            import io
            import contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                rc = cs.main(["check_shelf.py", self.pub])
        finally:
            cs.ROOT = old
        self.assertEqual(rc, 0, buf.getvalue())
        self.assertIn("0  science", buf.getvalue())


if __name__ == "__main__":
    unittest.main(verbosity=1)
