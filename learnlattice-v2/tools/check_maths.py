#!/usr/bin/env python3
"""Regression checks for the maths stated on LearnLattice pages.

Every entry in data/maths_checks/*.yaml pins one fact on one page. The checker
recomputes the maths from scratch in Python and verifies that the page states the
right answer and no longer states a known wrong one. See tools/README-checks.md.

Entry format (a YAML list per file):

  - page: resources/the-misleading-graph-statistics-investigation   # under content/, no .md
    what: Mean salary of the seven staff                            # short description
    compute: "statistics.mean([31000, 33000, 35000, 36000, 38000, 40000, 656000])"
    fmt: ",.0f"          # format spec (or a "{...}" template such as "¥{:,.0f}")
    expect: "124,143"    # must equal the formatted value AND appear in the page
    tol: 0.005           # instead of fmt: |float(expect) - value| <= tol
    contains: ["..."]    # strings that must appear in the page
    forbid: ["121,286"]  # strings that must NOT appear (old wrong values, artefacts)

Text matching normalises whitespace (runs of spaces/newlines/nbsp become one
space). A search string that itself contains a newline is matched exactly against
the raw file instead (for layout checks such as an indented closing tag). A search string that starts or ends with a digit only matches at a number
boundary, so "92" does not match inside "1925" or "3.92".

Usage: python3 tools/check_maths.py [--root DIR] [--checks DIR] [-v]
Exit status 1 if any check fails.
"""
import argparse
import ast
import fractions
import glob
import math
import os
import re
import statistics
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("check_maths: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOWED_KEYS = {"page", "what", "compute", "expect", "fmt", "tol", "contains", "forbid", "id", "note"}

# The only names available to `compute`. No other builtins.
SAFE_NAMES = {
    "math": math,
    "statistics": statistics,
    "fractions": fractions,
    "Fraction": fractions.Fraction,
    "sum": sum, "min": min, "max": max, "round": round, "abs": abs, "len": len,
    "range": range, "sorted": sorted, "pow": pow,
    # harmless numeric helpers
    "int": int, "float": float, "divmod": divmod, "list": list, "tuple": tuple,
    "zip": zip, "enumerate": enumerate, "any": any, "all": all, "map": map,
    "str": str, "set": set, "dict": dict,
    "True": True, "False": False, "None": None,
}

_WS = re.compile(r"[\s   ]+")


def normalise(text):
    return _WS.sub(" ", text).strip()


def safe_eval(expr):
    """Evaluate a maths expression with only SAFE_NAMES available."""
    tree = ast.parse(expr, mode="eval")
    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute) and node.attr.startswith("_"):
            raise ValueError("access to private attribute '%s' is not allowed" % node.attr)
        if isinstance(node, ast.Name) and node.id.startswith("_"):
            raise ValueError("name '%s' is not allowed" % node.id)
    env = dict(SAFE_NAMES)
    env["__builtins__"] = {}  # names live in globals so comprehensions can see them
    return eval(compile(tree, "<compute>", "eval"), env)


def format_value(value, fmt):
    if fmt is None:
        if isinstance(value, float):
            raise ValueError("compute gave a float (%r): add `fmt` or `tol`" % value)
        return str(value)
    if "{" in fmt:
        return fmt.format(value)
    return format(value, fmt)


def parse_number(s):
    t = str(s).strip()
    t = re.sub(r"^(US\$|NZ\$|A\$|HK\$|S\$|[¥$£€])", "", t)
    t = t.replace(",", "").replace(" ", "").replace(" ", "").rstrip("%")
    t = t.replace("−", "-")
    return float(t)


def find(needle, page):
    """Whitespace-normalised, number-boundary-aware substring search.
    `page` is a (normalised, raw) pair; needles containing a newline use the raw text."""
    needle = str(needle)
    if "\n" in needle:
        return needle in page[1]
    haystack = page[0]
    needle = normalise(needle)
    if not needle:
        return False
    start = 0
    while True:
        i = haystack.find(needle, start)
        if i < 0:
            return False
        j = i + len(needle)
        ok = True
        if needle[0].isdigit() and i > 0:
            b = haystack[i - 1]
            if b.isdigit() or (b in ".," and i > 1 and haystack[i - 2].isdigit()):
                ok = False
        if needle[-1].isdigit() and j < len(haystack):
            a = haystack[j]
            if a.isdigit() or (a in ".," and j + 1 < len(haystack) and haystack[j + 1].isdigit()):
                ok = False
        if ok:
            return True
        start = i + 1


def as_list(x):
    if x is None:
        return []
    if isinstance(x, (list, tuple)):
        return list(x)
    return [x]


def page_path(root, page):
    page = page.strip().strip("/")
    if page.endswith(".md"):
        page = page[:-3]
    for cand in (page + ".md", os.path.join(page, "index.md"), os.path.join(page, "_index.md")):
        p = os.path.join(root, "content", cand)
        if os.path.isfile(p):
            return p
    return None


def check_entry(entry, root, cache):
    """Return a list of failure messages (empty = pass)."""
    errs = []
    if not isinstance(entry, dict):
        return ["entry is not a mapping: %r" % (entry,)]
    unknown = set(entry) - ALLOWED_KEYS
    if unknown:
        errs.append("unknown key(s) %s (allowed: %s)" % (", ".join(sorted(unknown)), ", ".join(sorted(ALLOWED_KEYS))))
    page = entry.get("page")
    if not page:
        return errs + ["missing `page`"]
    has_any = any(k in entry for k in ("compute", "contains", "forbid", "expect"))
    if not has_any:
        errs.append("entry checks nothing: give compute/expect, contains or forbid")
    path = page_path(root, str(page))
    if not path:
        return errs + ["page not found: content/%s.md" % page]
    if path not in cache:
        with open(path, encoding="utf-8") as fh:
            raw = fh.read()
            cache[path] = (normalise(raw), raw)
    text = cache[path]

    expect = entry.get("expect")
    if "compute" in entry:
        if expect is None:
            errs.append("`compute` given without `expect`")
        try:
            value = safe_eval(str(entry["compute"]))
        except Exception as e:  # noqa: BLE001
            return errs + ["compute failed: %s: %s" % (type(e).__name__, e)]
        if expect is not None:
            if "tol" in entry:
                try:
                    got = parse_number(expect)
                    if abs(got - float(value)) > float(entry["tol"]):
                        errs.append("value mismatch: computed %r, page states %s (tol %s)" % (value, expect, entry["tol"]))
                except ValueError:
                    errs.append("cannot read expect %r as a number for `tol`" % expect)
            else:
                try:
                    shown = format_value(value, entry.get("fmt"))
                except Exception as e:  # noqa: BLE001
                    return errs + ["fmt failed: %s" % e]
                if shown != str(expect):
                    errs.append("value mismatch: computed %r formats as %r, but expect is %r" % (value, shown, str(expect)))
    if expect is not None and not find(expect, text):
        errs.append("expected text %r not found in the page" % str(expect))
    for s in as_list(entry.get("contains")):
        if not find(s, text):
            errs.append("required text %r not found in the page" % str(s))
    for s in as_list(entry.get("forbid")):
        if find(s, text):
            errs.append("forbidden text %r is still in the page" % str(s))
    return errs


def load_checks(checks_dir):
    files = sorted(glob.glob(os.path.join(checks_dir, "*.yaml")) + glob.glob(os.path.join(checks_dir, "*.yml")))
    out = []
    for f in files:
        try:
            with open(f, encoding="utf-8") as fh:
                data = yaml.safe_load(fh)
        except yaml.YAMLError as e:
            out.append((f, None, "YAML error: %s" % e))
            continue
        if data is None:
            continue
        if not isinstance(data, list):
            out.append((f, None, "top level must be a YAML list of checks"))
            continue
        for i, entry in enumerate(data):
            out.append((f, (i, entry), None))
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--root", default=ROOT, help="site root (contains content/ and data/)")
    ap.add_argument("--checks", default=None, help="directory of check YAML files (default ROOT/data/maths_checks)")
    ap.add_argument("-v", "--verbose", action="store_true", help="list passing checks too")
    args = ap.parse_args(argv)
    checks_dir = args.checks or os.path.join(args.root, "data", "maths_checks")
    if not os.path.isdir(checks_dir):
        print("check_maths: no checks directory at %s" % checks_dir)
        return 1
    cache = {}
    n = failed = 0
    for f, item, load_err in load_checks(checks_dir):
        rel = os.path.relpath(f, args.root)
        if load_err:
            failed += 1
            print("FAIL %s: %s" % (rel, load_err))
            continue
        i, entry = item
        n += 1
        label = "%s #%d" % (rel, i + 1)
        if isinstance(entry, dict):
            label += " [%s] %s" % (entry.get("page", "?"), entry.get("what", ""))
        errs = check_entry(entry, args.root, cache)
        if errs:
            failed += 1
            print("FAIL " + label.rstrip())
            for e in errs:
                print("     - " + e)
        elif args.verbose:
            print("ok   " + label.rstrip())
    print("check_maths: %d checks in %s, %d failed" % (n, os.path.relpath(checks_dir, args.root), failed))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
