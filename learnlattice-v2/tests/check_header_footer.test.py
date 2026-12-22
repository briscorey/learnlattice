#!/usr/bin/env python3
"""Self-test for tools/check_built.py check_header_footer (check 9b): a good header and footer pass, and each kind of
regression (an extra top item, a ?query menu link, Blog gone from the header, a footer URL twice, a topic page missing
from the footer, a fourth footer column, a dropdown with no menu entry) fails."""
import os
import re
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
from check_built import ROOT, check_header_footer  # noqa: E402
import tomllib  # noqa: E402
import yaml  # noqa: E402

CFG = tomllib.load(open(os.path.join(ROOT, "hugo.toml"), "rb"))
MENU = [m["url"] for m in CFG["menu"]["main"]]
DATA = yaml.safe_load(open(os.path.join(ROOT, "data", "subject_topics.yaml"), encoding="utf-8"))
TOPIC_URLS = [u for s in DATA["subjects"] for t in s["topics"] if not t.get("bucket") for u in t.get("see_all") or []]


def page(tops=None, extra_nav="", cols=None):
    tops = MENU if tops is None else tops
    nav = "".join('<li><a href="%s" class="nav-link">x</a><div><a href="/blog/">Blog</a></div></li>' % u for u in tops)
    cols = cols if cols is not None else [TOPIC_URLS[:6], TOPIC_URLS[6:], ["/blog/", "/about/"], ["/year-levels/"], ["/privacy/"]]
    foot = "".join('<div class="footer-col"><h2>c</h2>%s</div>' % "".join('<a href="%s">x</a>' % u for u in c) for c in cols)
    return ('<html><body><nav role=navigation aria-label="Main navigation"><ul>%s%s</ul></nav><main></main>'
            '<footer><div class="footer-links">%s</div></footer></body></html>' % (nav, extra_nav, foot))


def run_case(html, root=None):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "index.html"), "w").write(html)
        return check_header_footer(d, root)


def run():
    assert run_case(page()) == [], run_case(page())
    out = run_case(page(tops=MENU + ["/about/"]))
    assert len(out) == 1 and "top links" in out[0], out
    out = run_case(page(extra_nav='<a href="/subjects/mathematics/?type=exemplar#browse">E</a>'))
    assert len(out) == 1 and "query" in out[0], out
    out = run_case(page().replace('<a href="/blog/">Blog</a>', ""))
    assert len(out) == 1 and "/blog/" in out[0], out
    cols = [TOPIC_URLS[:6], TOPIC_URLS[6:], ["/blog/", "/about/"], ["/year-levels/", "/blog/"], ["/privacy/"]]
    out = run_case(page(cols=cols))
    assert len(out) == 1 and "more than once" in out[0], out
    cols = [TOPIC_URLS[:5], TOPIC_URLS[6:], ["/blog/", "/about/"], ["/year-levels/"], ["/privacy/"]]
    out = run_case(page(cols=cols))
    assert len(out) == 1 and TOPIC_URLS[5] in out[0], out
    cols = [TOPIC_URLS, ["/blog/", "/about/"], ["/year-levels/"], ["/privacy/"]]
    out = run_case(page(cols=cols))
    assert len(out) == 1 and "4 link columns" in out[0], out
    # a dropdown whose key has no menu entry (the old dead `grades` config)
    with tempfile.TemporaryDirectory() as r:
        shutil.copytree(os.path.join(ROOT, "data"), os.path.join(r, "data"), ignore=shutil.ignore_patterns("eal", "maths_checks", "lab_extras"))
        toml = open(os.path.join(ROOT, "hugo.toml"), encoding="utf-8").read()
        toml = re.sub(r"(\n  \[\[params\.nav_dropdowns\]\]\n    key = \"students\")",
                      '\n  [[params.nav_dropdowns]]\n    key = "grades"\n    [[params.nav_dropdowns.items]]\n      title = "All"\n      url = "/year-levels/"\\1', toml, count=1)
        open(os.path.join(r, "hugo.toml"), "w", encoding="utf-8").write(toml)
        out = run_case(page(), root=r)
        assert len(out) == 1 and "'grades'" in out[0] and "dead config" in out[0], out
    print("check_header_footer: 8 cases passed")


if __name__ == "__main__":
    run()
