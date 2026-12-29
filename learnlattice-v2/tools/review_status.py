#!/usr/bin/env python3
"""The owner review queue: pages whose front matter has `owner_review: true`.

The same queue is built into the hidden page /review/ (layouts/pages/review.html, groups in data/review.yaml).

  python3 tools/review_status.py                  # counts by group and the oldest pages waiting
  python3 tools/review_status.py --all            # every page waiting, by group, oldest first
  python3 tools/review_status.py --approve content/resources/x.md [more.md ...] [--date 2026-12-09]

--approve edits only the front matter of each file: `owner_review: true` becomes `owner_review: false` and
`reviewed: YYYY-MM-DD` (today unless --date) goes on the next line (or replaces an existing `reviewed:`).
Every other line, comment and the body stay byte for byte as they were; the file is checked to parse with the same
keys before it is written. The page then leaves the queue and counts as approved on /review/.
"""
import argparse
import datetime
import functools
import os
import re
import subprocess
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("review_status: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLAG = re.compile(r"^owner_review:[ \t]*(\S.*?)?[ \t]*(#.*)?$")
REVIEWED = re.compile(r"^reviewed:")


Loader = getattr(yaml, "CSafeLoader", yaml.SafeLoader)


def load(text):
    return yaml.load(text, Loader=Loader)


@functools.lru_cache(maxsize=None)
def _groups():
    with open(os.path.join(ROOT, "data", "review.yaml"), encoding="utf-8") as fh:
        return load(fh.read())["groups"]


def groups():
    return [dict(g) for g in _groups()]


def split(text):
    """(front matter lines, index of the closing ---) or (None, None) when there is no YAML front matter."""
    lines = text.split("\n")
    if not lines or lines[0].rstrip("\r") != "---":
        return None, None
    for i in range(1, len(lines)):
        if lines[i].rstrip("\r") == "---":
            return lines, i
    return None, None


def front_matter(path):
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    lines, end = split(text)
    if lines is None:
        return {}
    try:
        return load("\n".join(lines[1:end])) or {}
    except yaml.YAMLError:
        return {}


def as_list(v):
    return v if isinstance(v, list) else [] if v is None else [v]


def group_of(rel, fm):
    """rel: path from the site root (content/<section>/...). Mirrors layouts/partials/review-group.html."""
    parts = rel.replace(os.sep, "/").split("/")
    section = parts[1] if len(parts) > 2 else ""
    types = [str(t) for t in as_list(fm.get("resource_types"))]
    if section == "worksheets":
        return "generators"
    if fm.get("task_bank"):
        return "tasks"
    if section == "sequences":
        return "units"
    if section == "understand" or any("Explainer" in t for t in types):
        return "explainers"
    if fm.get("summary_card") or fm.get("pack_docx"):
        return "packs"
    return "other"


def is_science(fm):
    subjects = [str(s) for s in as_list(fm.get("subjects"))]
    return any(s != "Mathematics" for s in subjects)


def what_to_check(group, fm):
    g = next(x for x in groups() if x["key"] == group)
    return (g.get("science") if is_science(fm) and g.get("science") else g["check"])


def git_added(path):
    try:
        out = subprocess.run(["git", "log", "--diff-filter=A", "--follow", "--format=%as", "--", path],
                             cwd=ROOT, capture_output=True, text=True, timeout=20).stdout.split()
        return out[-1] if out else ""
    except Exception:  # noqa: BLE001
        return ""


def as_date(v):
    if isinstance(v, datetime.datetime):
        return v.date().isoformat()
    if isinstance(v, datetime.date):
        return v.isoformat()
    m = re.match(r"^(\d{4}-\d{2}-\d{2})", str(v or ""))
    return m.group(1) if m else ""


def queue(with_git=True):
    """(pending, approved): lists of dicts for every content page with owner_review true / with reviewed set."""
    pending, approved = [], []
    for root, _, files in os.walk(os.path.join(ROOT, "content")):
        for f in files:
            if not f.endswith(".md"):
                continue
            path = os.path.join(root, f)
            rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
            fm = front_matter(path)
            if fm.get("draft"):
                continue
            item = {"path": rel, "title": str(fm.get("title", rel)), "group": group_of(rel, fm),
                    "date": as_date(fm.get("date")), "reviewed": as_date(fm.get("reviewed")),
                    "notes": [str(n) for n in as_list(fm.get("review_notes"))]}
            item["check"] = what_to_check(item["group"], fm)
            if fm.get("owner_review") is True:
                if with_git and not item["date"]:
                    item["date"] = git_added(rel)  # no front matter date: the day git first saw the file
                pending.append(item)
            elif fm.get("reviewed"):
                approved.append(item)
    pending.sort(key=lambda x: (x["date"] or "9999", x["path"]))
    approved.sort(key=lambda x: (x["reviewed"], x["path"]), reverse=True)
    return pending, approved


def approve(path, day):
    """Flip owner_review to false and set reviewed: day in one file. A page that was never in the queue only gets the date.
    The page then shows "Checked by Corey" with that date (layouts/partials/checked-by.html).
    Returns a message; raises ValueError."""
    full = path if os.path.isabs(path) else os.path.join(os.getcwd(), path)
    if not os.path.exists(full):
        full = os.path.join(ROOT, path)
    if not os.path.exists(full):
        raise ValueError("%s: no such file" % path)
    with open(full, "rb") as fh:
        text = fh.read().decode("utf-8")
    lines, end = split(text)
    if lines is None:
        raise ValueError("%s: no YAML front matter (--- ... ---)" % path)
    before = load("\n".join(lines[1:end])) or {}
    if "owner_review" not in before and not before.get("reviewed"):
        # a page that was never in the queue (a blog post, say): he read it, so it gets the date alone
        lines.insert(end, "reviewed: %s%s" % (day, "\r" if lines[0].endswith("\r") else ""))
        after = load("\n".join(lines[1:end + 1])) or {}
        if after != dict(before, reviewed=datetime.date.fromisoformat(day)):
            raise ValueError("%s: the edit would change more than reviewed; file left as it was" % path)
        return save(full, lines, day)
    if before.get("owner_review") is not True:
        raise ValueError("%s: not waiting for review (owner_review is %r)" % (path, before.get("owner_review")))
    flag = [i for i in range(1, end) if FLAG.match(lines[i].rstrip("\r"))]
    if len(flag) != 1:
        raise ValueError("%s: expected one top-level owner_review line, found %d" % (path, len(flag)))
    i = flag[0]
    cr = "\r" if lines[i].endswith("\r") else ""
    lines[i] = "owner_review: false" + cr
    old = [j for j in range(1, end) if REVIEWED.match(lines[j])]
    if old:
        lines[old[0]] = "reviewed: %s%s" % (day, cr)
    else:
        lines.insert(i + 1, "reviewed: %s%s" % (day, cr))
        end += 1
    after = load("\n".join(lines[1:end])) or {}
    want = dict(before, owner_review=False, reviewed=datetime.date.fromisoformat(day))
    if after != want:
        raise ValueError("%s: the edit would change more than owner_review and reviewed; file left as it was" % path)
    return save(full, lines, day)


def save(full, lines, day):
    tmp = full + ".tmp-review"
    with open(tmp, "wb") as fh:
        fh.write("\n".join(lines).encode("utf-8"))
    os.replace(tmp, full)
    return "approved %s (reviewed: %s)" % (os.path.relpath(full, ROOT), day)


def report(show_all):
    pending, approved = queue()
    gs = groups()
    total = len(pending) + len(approved)
    pct = 100 * len(approved) // total if total else 100
    bar = "#" * (pct // 5) + "." * (20 - pct // 5)
    print("Owner review queue: %d waiting, %d approved [%s] %d%%  (page: /review/)" % (len(pending), len(approved), bar, pct))
    for g in gs:
        n = sum(1 for p in pending if p["group"] == g["key"])
        if n:
            print("  %-26s %3d" % (g["label"], n))
    if not pending:
        print("Nothing waiting. Well done.")
        return
    if show_all:
        for g in gs:
            items = [p for p in pending if p["group"] == g["key"]]
            if items:
                print("\n%s" % g["label"])
                for p in items:
                    print("  %s  %s\n      %s\n      check: %s" % (p["date"] or "no date", p["title"], p["path"], p["check"]))
                    for n in p["notes"]:
                        print("      ! %s" % n)
    else:
        print("\nOldest waiting:")
        for p in pending[:8]:
            print("  %s  %-60s %s" % (p["date"] or "no date", p["title"][:60], p["path"]))
        print("\n(--all lists every page with what to check)")
    print("\nApprove: python3 tools/review_status.py --approve %s" % pending[0]["path"])


def main(argv=None):
    ap = argparse.ArgumentParser(description="Owner review queue (pages with owner_review: true)")
    ap.add_argument("--all", action="store_true", help="list every page waiting, with what to check")
    ap.add_argument("--approve", nargs="+", metavar="FILE", help="mark these pages approved")
    ap.add_argument("--date", default=None, help="reviewed date for --approve (YYYY-MM-DD, default today)")
    args = ap.parse_args(argv)
    if args.approve:
        day = args.date or datetime.date.today().isoformat()
        try:
            datetime.date.fromisoformat(day)
        except ValueError:
            ap.error("--date must be YYYY-MM-DD")
        bad = 0
        for p in args.approve:
            try:
                print(approve(p, day))
            except ValueError as e:
                print("review_status: %s" % e, file=sys.stderr)
                bad += 1
        return 1 if bad else 0
    report(args.all)
    return 0


if __name__ == "__main__":
    sys.exit(main())
