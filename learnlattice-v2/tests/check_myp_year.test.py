#!/usr/bin/env python3
"""Self-test for tools/check_built.py check_myp_year_terms (check 24) and the soon-grade redirect allowance."""
import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from check_built import check_grade_hubs, check_myp_year_terms, soon_grade_hubs  # noqa: E402

GOOD = '<html><body><a href="/year-levels/grade-8/">Grade 8</a><p>MYP Year 3 (myp-year-3 as a class)</p></body></html>'
BAD = '<html><body><a href="https://learnlattice.org/year-levels/myp-year-3/">MYP Year 3</a></body></html>'


def run():
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "a"))
        open(os.path.join(d, "a", "index.html"), "w").write(GOOD)
        assert check_myp_year_terms(d, {"/a/", "/year-levels/grade-8/"}) == []
        open(os.path.join(d, "b.html"), "w").write(BAD)
        os.makedirs(os.path.join(d, "year-levels", "myp-year-4"))
        out = check_myp_year_terms(d, {"/year-levels/myp-year-1/"})
        joined = "\n".join(out)
        assert len(out) == 3, out
        assert "/b.html links to" in joined and "myp-year-4/ is built" in joined and "sitemap.xml lists" in joined, out
    # 24b: hubs follow data/grades.yaml status (a tiny registry: 8 live, 10 soon)
    with tempfile.TemporaryDirectory() as root, tempfile.TemporaryDirectory() as pub:
        os.makedirs(os.path.join(root, "data"))
        open(os.path.join(root, "data", "grades.yaml"), "w").write(
            "grades:\n  - {num: 8, slug: grade-8, label: Grade 8, status: live}\n"
            "  - {num: 10, slug: grade-10, label: Grade 10, status: soon}\n")
        out = check_grade_hubs(pub, root)
        assert len(out) == 1 and "grade-8/ is missing" in out[0], out
        for slug in ("grade-8", "grade-10"):
            os.makedirs(os.path.join(pub, "year-levels", slug))
            open(os.path.join(pub, "year-levels", slug, "index.html"), "w").write("<html></html>")
        out = check_grade_hubs(pub, root)
        assert len(out) == 1 and "grade-10/ is built" in out[0], out
    # Grade 10 is status soon in data/grades.yaml: its hub may be a redirect target before it is built
    hubs = soon_grade_hubs()
    assert "/year-levels/grade-8/" not in hubs, hubs
    print("check_myp_year.test: ok (soon hubs: %s)" % (", ".join(sorted(hubs)) or "none"))


if __name__ == "__main__":
    run()
