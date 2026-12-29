#!/usr/bin/env python3
"""data/help_links.yaml: every task page listed exists, and every explainer it points at exists.
Run: python3 tests/help_links.test.py"""
import os
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(name):
    with open(os.path.join(ROOT, "data", name), encoding="utf-8") as fh:
        return yaml.safe_load(fh)


pages = load("help_links.yaml")["pages"]
topics = {t["k"] for group in load("student_help.yaml").values() for t in group}
bad = []
for page, topic in pages.items():
    if not os.path.isfile(os.path.join(ROOT, "content", "resources", page + ".md")):
        bad.append("%s: no such task page" % page)
    if topic not in topics:
        bad.append("%s: no explainer called '%s'" % (page, topic))
for topic in sorted(topics):
    if not os.path.isfile(os.path.join(ROOT, "static", "interactives", topic + ".html")):
        bad.append("explainer file missing: static/interactives/%s.html" % topic)
if bad:
    print("\n".join(bad))
    sys.exit(1)
print("help links: %d task pages point at %d explainers, all found" % (len(pages), len(set(pages.values()))))
