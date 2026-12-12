#!/usr/bin/env python3
"""Self-test for tools/check_built.py check_seo_head (check 23)."""
import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from check_built import check_seo_head  # noqa: E402

GOOD = ('<html><head><link rel="canonical" href="https://learnlattice.org/labs/x/worksheet">'
        '<meta property="og:url" content="https://learnlattice.org/labs/x/worksheet">'
        '<meta name="robots" content="index, follow">'
        '<meta property="article:published_time" content="2026-01-02T00:00:00Z"></head><body></body></html>')
BAD = ('<html><head><link rel="canonical" href="https://learnlattice.org/labs/x/slides.html">'
       '<meta name="robots" content="index, follow"><meta name="robots" content="noindex">'
       '<script type="application/ld+json">{"datePublished":"2027-02-12"}</script></head></html>')


def run():
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "a"))
        open(os.path.join(d, "a", "index.html"), "w").write(GOOD)
        open(os.path.join(d, "sitemap.xml"), "w").write("<urlset><url><loc>https://learnlattice.org/a/</loc></url></urlset>")
        assert check_seo_head(d, today="2026-12-12") == [], check_seo_head(d, today="2026-12-12")
        open(os.path.join(d, "b.html"), "w").write(BAD)
        open(os.path.join(d, "sitemap.xml"), "w").write("<urlset><url><loc>https://learnlattice.org/labs/x/slides.html</loc></url></urlset>")
        out = check_seo_head(d, today="2026-12-12")
        joined = "\n".join(out)
        assert "future" in joined and "canonical" in joined and "robots" in joined and "sitemap" in joined, out
        assert len(out) == 4, out
    print("check_seo_head.test: ok")


if __name__ == "__main__":
    run()
