#!/usr/bin/env python3
"""Regenerate the criteria data inside static/interactives/criterion-self-assessment.html
from data/criteria.yaml, so the Self-Assessment Explorer can never drift from the site's
single source of criteria wording (strands, IB-style band summaries, look-fors).

The interactive is a static file (Hugo copies it as is), so it carries its own copy of the
data as `var CRITERIA={...}`. This script rewrites that object. check_built.py fails the
build check if the built copy differs from what this script would write.

Usage:
  python3 tools/gen_criteria_js.py           # rewrite the file in place
  python3 tools/gen_criteria_js.py --check   # exit 1 if the file is out of date
"""
import json
import os
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("gen_criteria_js: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "criteria.yaml")
TARGET = os.path.join(ROOT, "static", "interactives", "criterion-self-assessment.html")
START = "var CRITERIA="
END = ",KEY="


def build_object(data):
    out = {}
    for subject in ("math", "science"):
        crits = []
        for c in data[subject]:
            crits.append({
                "c": c["criterion"],
                "name": c["name"],
                "color": c["color"],
                "icon": c["icon"],
                "short": c["short"],
                "strands": list(c["strands"]),
                "bands": [{
                    "lv": b["level"],
                    "label": b["label"],
                    "student": b["student_friendly"],
                    "lookfors": list(b["look_fors"]),
                    "example": b["example"],
                } for b in c["bands"]],
            })
        out[subject] = crits
    return out


def expected_js(data_path=DATA):
    with open(data_path, encoding="utf-8") as fh:
        data = yaml.safe_load(fh)
    return START + json.dumps(build_object(data), ensure_ascii=False, separators=(",", ":"))


def current_js(html):
    i = html.find(START)
    j = html.find(END, i)
    if i < 0 or j < 0:
        return None, -1, -1
    return html[i:j], i, j


def check_file(path, data_path=DATA):
    """Return None if `path` holds the data generated from data/criteria.yaml, else a message."""
    html = open(path, encoding="utf-8").read()
    cur, _, _ = current_js(html)
    if cur is None:
        return "%s has no `%s...%s` block" % (path, START, END)
    if cur != expected_js(data_path):
        return "%s is out of date with data/criteria.yaml: run python3 tools/gen_criteria_js.py" % os.path.relpath(path, ROOT)
    return None


def main(argv):
    if "--check" in argv:
        msg = check_file(TARGET)
        if msg:
            print(msg)
            return 1
        print("gen_criteria_js: up to date")
        return 0
    html = open(TARGET, encoding="utf-8").read()
    cur, i, j = current_js(html)
    if cur is None:
        sys.exit("gen_criteria_js: no `%s` block in %s" % (START, TARGET))
    new = html[:i] + expected_js() + html[j:]
    if new != html:
        open(TARGET, "w", encoding="utf-8").write(new)
        print("gen_criteria_js: rewrote %s" % os.path.relpath(TARGET, ROOT))
    else:
        print("gen_criteria_js: already up to date")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
