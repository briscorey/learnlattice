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


def item(subject, url, topic, column, source="resource", grades=(7,), slot=0, chips=(), **flags):
    fl = {"override": False, "unmapped_type": False, "unmapped_topic": False, "grade10_only": False}
    fl.update(flags)
    return {"subject": subject, "url": url, "topic": topic, "column": column, "source": source, "type": "Investigation",
            "title": url, "short_title": url, "grades": list(grades), "flags": fl, "preview_slot": slot,
            "subtopics": list(chips)}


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
        self.write("data/unit_aliases.yaml", '"units":\n  "ratio and proportion": [{"topic": "number", "subtopic": "ratio"}]\n'
                   '  "forces": [{"subject": "science"}]\n'
                   '"words":\n  "rubric": {"column": "assess", "links": ["/assessment/criterion-a/"]}\n'
                   '  "game": {"column": "practise", "tag": "game"}\n  "criterion d": {"crit": "D"}\n')
        self.data = {
            "columns": ["teach", "practise", "assess"],
            "types": ["Investigation", "IDU", "Exemplar", "Game"],
            "tags": ["investigation", "game", "generator", "exemplar"],
            "preview": {"size": 4, "tool_cap": 1},
            "subjects": [
                {"key": "mathematics", "page": "/subjects/mathematics/",
                 "subject_featured": {"teach": "/resources/both/"},
                 "topics": [{"key": "number", "subtopics": [{"key": "ratio", "label": "Ratio"}, {"key": "other", "label": "Other"}]},
                            {"key": "algebra", "featured": {"teach": "/resources/ratio-task/"}}]},
                {"key": "science", "page": "/subjects/science/", "topics": [{"key": "physics"}]},
            ],
            "items": [
                item("mathematics", "/resources/ratio-task/", "algebra", "teach", slot=1),
                item("mathematics", "/resources/both/", "algebra", "teach", slot=2, multi_subject=True),
                item("mathematics", "/worksheets/number/ratio/", "number", "practise", "generator", slot=1, chips=["ratio"]),
                item("mathematics", "/worked-examples/t.html", "number", "teach", "tool", slot=1, chips=["other"]),
                item("science", "/resources/both/", "physics", "teach", slot=1, multi_subject=True),
                item("science", "/labs/ramp/", "physics", "teach", "lab", slot=2),
            ],
            "gaps": {"list": [{"subject": "science", "topic": "physics", "column": "assess", "grade": 7, "count": 0}]},
        }
        self.write("public/internal/shelf-review/index.html", "<head>%s</head><main>review</main>" % NOINDEX)
        self.write("public/sitemap.xml", "<urlset><url><loc>https://learnlattice.org/</loc></url></urlset>")
        self.write("public/index.json", '{"v":3,"p":[["Home","/","Page"]]}')
        self.write("public/index.html", '<a href="/subjects/mathematics/">Maths</a>')
        for page in ("subjects/science", "assessment/criterion-a"):
            self.write("public/%s/index.html" % page, "<main>x</main>")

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
        self.assertEqual(cs.check_aliases(self.data, root=self.root, pub=self.pub), [])

    def aliases(self):
        return cs.check_aliases(self.data, root=self.root, pub=self.pub)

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

    def test_featured_grade10_generator_and_science_first_fail(self):
        self.write("content/resources/sci.md", '---\ntitle: S\nsubjects: ["Science", "Mathematics"]\nresource_types: ["IDU"]\n---\n')
        self.data["items"].append(item("mathematics", "/resources/sci/", "algebra", "assess", grades=[10], grade10_only=True))
        self.data["items"].append(item("science", "/resources/sci/", "physics", "assess"))
        self.data["items"][2]["grades"] = [9, 10]
        self.data["subjects"][0]["topics"][1]["featured"] = {"teach": "/resources/ratio-task/", "assess": "/resources/sci/"}
        self.data["subjects"][0]["topics"][0]["featured"] = {"practise": "/worksheets/number/ratio/"}
        fails = self.items()
        self.assertFails(fails, "/resources/sci/ for mathematics/algebra assess is Grade 10 only")
        self.assertFails(fails, "/resources/sci/ for mathematics/algebra assess is science-first")
        self.assertFails(fails, "/worksheets/number/ratio/ for mathematics/number practise is a Grades 9-10 generator")

    def test_start_here_must_exist_and_differ_from_first_cards(self):
        self.data["subjects"][0]["subject_featured"] = {"teach": "/resources/ratio-task/", "assess": "/resources/nope/"}
        fails = self.items()
        self.assertFails(fails, "start-here /resources/ratio-task/ for mathematics teach is also the first teach card of algebra")
        self.assertFails(fails, "start-here /resources/nope/ for mathematics assess is not an item")

    def test_subtopic_chips(self):
        self.data["subjects"][0]["topics"][0]["subtopics"].append({"key": "empty", "label": "Empty"})
        self.data["items"][3]["subtopics"] = []
        for n in range(3):
            url = "/resources/n%d/" % n
            self.write("content/resources/n%d.md" % n, '---\ntitle: N\nsubjects: ["Mathematics"]\nresource_types: ["Investigation"]\n---\n')
            self.data["items"].append(item("mathematics", url, "number", "teach", chips=["bogus"] if n == 0 else []))
        fails = self.items()
        self.assertFails(fails, "subtopic chip number/empty matches no item")
        self.assertFails(fails, "subtopic chip number/other matches no item")
        self.assertFails(fails, "3 number items sit on no subtopic chip")
        self.assertFails(fails, "/resources/n0/ names unknown subtopic 'bogus'")

    def test_short_title_and_preview_caps(self):
        self.data["items"][0]["short_title"] = " "
        self.write("data/teach_tools.yaml", '"tools":\n  - {"title": "T", "url": "/worked-examples/t.html", "subject": "mathematics", "topic": "number"}\n'
                   '  - {"title": "U", "url": "/worked-examples/u.html", "subject": "mathematics", "topic": "number"}\n')
        self.data["items"].append(item("mathematics", "/worked-examples/u.html", "number", "teach", "tool", slot=2, chips=["other"]))
        fails = self.items()
        self.assertFails(fails, "/resources/ratio-task/ (mathematics) has an empty short title")
        self.assertFails(fails, "the mathematics/number/teach preview holds 2 teach tools, at most 1")

    def test_bad_aliases_fail(self):
        self.write("data/unit_aliases.yaml", '"units":\n  "Ratio": [{"topic": "number", "subtopic": "nope"}]\n'
                   '  "x": [{"topic": "trig"}]\n  "y": [{"subject": "art"}]\n'
                   '"words":\n  "rubric": {"column": "mark", "links": ["/no-such-page/"]}\n'
                   '  "game": {"tag": "toy", "crit": "E"}\n')
        fails = self.aliases()
        for needle in ("'Ratio': keys are lower-case", "unknown chip number/nope", "unknown maths topic 'trig'",
                       "unknown subject 'art'", "unknown column 'mark'", "/no-such-page/, which is not a built page",
                       "unknown card tag 'toy'", "unknown criterion 'E'"):
            self.assertFails(fails, needle)

    def test_science_featured_maths_first_fails(self):
        self.write("content/resources/mx.md", '---\ntitle: M\nsubjects: ["Mathematics", "Science"]\nresource_types: ["IDU"]\n---\n')
        self.data["items"].append(item("mathematics", "/resources/mx/", "algebra", "teach"))
        self.data["items"].append(item("science", "/resources/mx/", "physics", "teach", multi_subject=True))
        self.data["subjects"][1]["topics"][0]["featured"] = {"teach": "/resources/mx/"}
        self.assertFails(self.items(), "featured /resources/mx/ for science/physics teach is maths-first")
        self.data["subjects"][1]["topics"][0]["featured"] = {"teach": "/labs/ramp/"}
        self.data["subjects"][1]["subject_featured"] = {"teach": "/resources/mx/"}
        self.assertFails(self.items(), "start-here /resources/mx/ for science teach is maths-first")

    def test_science_chips_are_checked_too(self):
        self.data["subjects"][1]["topics"][0]["subtopics"] = [{"key": "forces", "label": "Forces"}, {"key": "waves", "label": "Waves"}]
        self.data["items"][5]["subtopics"] = ["forces"]
        fails = self.items()
        self.assertFails(fails, "subtopic chip physics/waves matches no item")
        self.data["items"][4]["subtopics"] = ["light"]
        self.assertFails(self.items(), "/resources/both/ names unknown subtopic 'light' on physics")

    def test_every_subject_needs_complete_shelf_data(self):
        chips = [{"key": k, "label": k} for k in ("a", "b", "c", "d")]
        full = {"teach": "/t/", "practise": "/p/", "assess": "/a/"}
        for s in self.data["subjects"]:
            s["subject_featured"] = dict(full)
            for t in s["topics"]:
                t.update({"subtitle": "Line", "featured": dict(full), "subtopics": list(chips)})
        self.data["subjects"][1]["topics"].append({"key": "skills", "bucket": True})  # a bucket needs none of it
        self.assertEqual(cs.check_complete(self.data), [])
        sci = self.data["subjects"][1]
        sci["subject_featured"].pop("assess")
        sci["topics"][0].update({"subtitle": " ", "featured": {"teach": "/t/"}, "subtopics": chips[:3] + [chips[0]] * 4})
        fails = cs.check_complete(self.data)
        for needle in ("science has no Start here pick (subject_featured) for assess", "topic science/physics has no subtitle",
                       "topic science/physics has no featured practise pick", "topic science/physics has 7 subtopic chips (4-6)",
                       "topic science/physics has two subtopic chips with key 'a'"):
            self.assertFails(fails, needle)
        self.data["subjects"][0]["topics"][0]["subtopics"] = chips[:3]
        self.assertFails(cs.check_complete(self.data), "topic mathematics/number has 3 subtopic chips (4-6)")

    def test_science_aliases_checked_against_science_topics(self):
        self.data["subjects"][1]["topics"][0]["subtopics"] = [{"key": "forces", "label": "Forces"}]
        self.write("data/unit_aliases.yaml", '"units":\n  "forces": [{"subject": "science"}]\n'
                   '"science_units":\n  "forces and motion": [{"topic": "physics", "subtopic": "forces"}]\n'
                   '  "algebra": [{"subject": "mathematics"}]\n'
                   '"words":\n  "fair test": {"crit": "B"}\n')
        self.write("public/subjects/mathematics/index.html", "<main>x</main>")
        self.assertEqual(self.aliases(), [])
        self.write("data/unit_aliases.yaml", '"units":\n  "physics": [{"topic": "physics"}]\n'
                   '"science_units":\n  "cells": [{"topic": "biology"}]\n  "waves": [{"topic": "physics", "subtopic": "waves"}]\n'
                   '  "ratio": [{"topic": "number"}]\n  "self": [{"subject": "science"}]\n'
                   '"art_units":\n  "x": [{"topic": "y"}]\n')
        fails = self.aliases()
        for needle in ("unit alias 'physics' points at unknown maths topic 'physics'",
                       "science_units alias 'cells' points at unknown science topic 'biology'",
                       "science_units alias 'waves' points at unknown chip physics/waves",
                       "science_units alias 'ratio' points at unknown science topic 'number'",
                       "science_units alias 'self' sends the science page to itself",
                       "unit_aliases map 'art_units' belongs to no subject"):
            self.assertFails(fails, needle)

    def test_review_page_must_stay_private(self):
        self.write("public/internal/shelf-review/index.html", "<main data-pagefind-body>review</main>")
        self.write("public/sitemap.xml", "<loc>https://learnlattice.org/internal/shelf-review/</loc>")
        self.write("public/index.json", '{"p":[["S","/internal/shelf-review/","Page"]]}')
        self.write("public/blog/index.xml", "<link>https://learnlattice.org/internal/shelf-review/</link>")
        self.write("public/about/index.html", '<a href="/internal/shelf-review/">x</a>')
        fails = cs.check_private(self.pub)
        for needle in ("lacks the robots noindex", "data-pagefind-body", "sitemap.xml", "search index", "feed blog/index.xml", "about/index.html links"):
            self.assertFails(fails, needle)

    TOPIC = """<div data-st data-sp-src="/pool.json"><div class="st-crumbs"><a href="/">Home</a><a href="/subjects/mathematics/">Maths</a><span aria-current="page">Number</span></div>
<a data-sp-g="6" aria-disabled="true">Grade 6 <i>0</i></a><a data-sp-g="7">Grade 7 <i>2</i></a><a data-sp-c="A" aria-disabled="true">A <i>0</i></a>
<section class="sp-shelf st-shelf"><span data-sp-sub="ratio">Ratio <i>1</i></span><span data-sp-sub="other">Other <i>1</i></span>
<div class="sp-col sp-col--teach" data-st-col="teach"><ul><li><a class="sp-c" href="/worked-examples/t.html">T</a></li></ul></div>
<div class="sp-col sp-col--practise" data-st-col="practise"><ul><li><a class="sp-c" href="/worksheets/number/ratio/">R</a></li></ul></div></section></div>
<script type="application/ld+json">{"@graph":[{"@type":"BreadcrumbList","itemListElement":[{"name":"Home","item":"https://learnlattice.org/"},{"name":"Maths","item":"https://learnlattice.org/subjects/mathematics/"},{"name":"Number"}]}]}</script>"""

    def topic(self, html, subs=""):
        self.write("content/subjects/number-sense/_index.md", '---\ntitle: N\nlayout: "shelf-topic"\nshelf_subject: "mathematics"\nshelf_topic: "number"\n%s---\n' % subs)
        self.write("public/subjects/number-sense/index.html", html)
        self.write("public/pool.json", "{}")
        return cs.check_topic_pages(self.data, self.pub, root=self.root)

    def test_topic_page_shows_exactly_its_items(self):
        self.assertEqual(self.topic(self.TOPIC), ([], ["/subjects/number-sense/"]))
        fails = self.topic(self.TOPIC.replace("/worked-examples/t.html", "/resources/both/"))[0]
        self.assertFails(fails, "lacks /worked-examples/t.html")
        self.assertFails(fails, "shows /resources/both/, which is not one of its items")
        twice = self.TOPIC.replace("<li><a class=\"sp-c\" href=\"/worksheets", "<li hidden><a class=\"sp-c\" href=\"/worked-examples/t.html\">T</a></li><li><a class=\"sp-c\" href=\"/worksheets")
        fails = self.topic(twice)[0]
        self.assertFails(fails, "shows /worked-examples/t.html 2 times")
        self.assertFails(fails, "hides a card in the HTML")
        moved = self.TOPIC.replace('data-st-col="teach"', 'data-st-col="assess"')
        self.assertFails(self.topic(moved)[0], "has /worked-examples/t.html under assess, not teach")

    def test_topic_page_numbers_and_breadcrumb(self):
        self.assertFails(self.topic(self.TOPIC.replace("Ratio <i>1", "Ratio <i>9"))[0], "chip ratio says 9, its items say 1")
        self.assertFails(self.topic(self.TOPIC.replace("Grade 7 <i>2", "Grade 7 <i>3"))[0], "Grade 7 says 3, its items say 2")
        self.assertFails(self.topic(self.TOPIC.replace('data-sp-g="6" aria-disabled="true"', 'data-sp-g="6"'))[0], "g 6 has 0 items and is on")
        self.assertFails(self.topic(self.TOPIC.replace('"name":"Maths"', '"name":"Mathematics"'))[0], "differs from its JSON-LD")
        # a subset page: only the chip's items belong on it
        fails = self.topic(self.TOPIC, 'shelf_subs: ["ratio"]\n')[0]
        self.assertFails(fails, "shows /worked-examples/t.html, which is not one of its items")
        # rolled back to the old design: skipped
        self.write("content/subjects/number-sense/_index.md", '---\ntitle: N\nlayout: "maths-branch"\n---\n')
        self.assertEqual(cs.check_topic_pages(self.data, self.pub, root=self.root), ([], []))

    def test_main_reads_built_json_and_prints_gaps(self):
        self.write("public/internal/shelf-review/index.json", json.dumps(self.data))
        old, old_complete = cs.ROOT, cs.check_complete
        cs.ROOT = self.root
        cs.check_complete = lambda data: []  # the tiny fixture has no chips or subtitles; rule 12 has its own tests
        try:
            import io
            import contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                rc = cs.main(["check_shelf.py", self.pub])
        finally:
            cs.ROOT, cs.check_complete = old, old_complete
        self.assertEqual(rc, 0, buf.getvalue())
        self.assertIn("0  science", buf.getvalue())


if __name__ == "__main__":
    unittest.main(verbosity=1)
