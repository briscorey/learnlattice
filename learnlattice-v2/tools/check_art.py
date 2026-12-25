#!/usr/bin/env python3
"""Art checks for the "ink + wash" illustration system (docs/art-direction.md): python3 tools/check_art.py [-v]

Fails (exit 1) when:
 1. Generated art is stale: static/icons/ink.svg or layouts/partials/art/*.html differ from what tools/gen_ink.py
    makes from art/icons/*.py, art/spots/*.py and art/pages/*.py (page pictures, layouts/partials/page-art/) (fix: python3 tools/gen_ink.py).
 2. An art file breaks the house rules: every icon symbol and spot illustration has a viewBox, draws in
    currentColor, colours its washes with variables (var(--icon-wash...) in icons, var(--wash-<tone>) in spots), has
    no hard-coded colour (hex, rgb(), hsl() or a named colour; colours live only in static/css/art.css), no <text>,
    and fits its size budget (icon symbol <= 2.5 KB, spot <svg> <= 14 KB). The 63 original icon ids all exist.
    Page pictures (layouts/partials/page-art/) follow the spot rules, and every page on the resource hero has one.
 3. A reference does not resolve: every literal name passed to partial "icon.html" (or an emoji it maps) in
    layouts/, every `art_icon:` in content/, every plain-word `icon` value in hugo.toml is a sprite id (data/*.yaml
    icon words belong to their own systems, e.g. the worksheet generator); every literal partial "art.html" (dict "name" "...") has layouts/partials/art/<name>.html.
 4. Emoji used as icons grow (ratchet): emoji characters in layouts/ (menus, hubs, cards, buttons), in `icon`
    fields of hugo.toml and data/*.yaml, are counted per file and may only go down. tools/check_art_baseline.yaml
    holds the counts; after replacing emoji with ink icons run `python3 tools/check_art.py --update-baseline`
    (it refuses to raise a count; --init-baseline records today's counts, used once when the rule was added). Emoji inside content prose, and the EAL/home-language features
    (layouts/partials/eal*, layouts/eal/, data/eal/), are allowed and not counted.
 5. A layout links the full sprite in markup (<use href="/icons/ink.svg#...">): that downloads all 185 icons (300 KB)
    for one. Use partial "icon.html" or partial "icon-href.html" (the menu's core sprite or the icon's own file,
    content-versioned). Scripts that build icons from any id (strings in JS) may keep the full sprite.
"""
import glob
import os
import re
import subprocess
import sys

def _read(path, n=-1):
    with open(path, encoding="utf-8") as fh:
        return fh.read(n)


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import gen_ink  # noqa: E402

SPRITE = os.path.join(ROOT, "static", "icons", "ink.svg")
SPOT_DIR = os.path.join(ROOT, "layouts", "partials", "art")
PAGE_DIR = os.path.join(ROOT, "layouts", "partials", "page-art")
BASELINE = os.path.join(ROOT, "tools", "check_art_baseline.yaml")
ICON_BUDGET = int(2.5 * 1024)
SPOT_BUDGET = 14 * 1024

EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿⬀-⯿⌀-⏿️]")
HARD_COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|(?:fill|stroke|color)\s*[:=]\s*\"?(?!none|currentColor|var)[a-z]{3,}",
                         re.I)
EMOJI_SKIP = ("layouts/partials/eal/pics/", "data/eal/", "layouts/partials/icon.html")  # icon.html: the emoji -> id map; data/eal: unit emoji kept for the Word packs (web pages use partial eal/unit-icon.html)


def rel(p):
    return os.path.relpath(p, ROOT).replace(os.sep, "/")


# ---------------------------------------------------------------- 2. house rules for one piece of art

def check_svg(label, svg, kind):
    """Problems with one icon <symbol> or spot <svg> (kind "icon" or "spot")."""
    errs = []
    body = re.sub(r"\{\{.*?\}\}", "", svg, flags=re.S)  # Hugo template bits in spot partials
    if "viewBox=" not in body:
        errs.append("%s: no viewBox" % label)
    if "currentColor" not in body:
        errs.append("%s: does not draw in currentColor" % label)
    if kind == "icon" and "var(--wash-" in body:
        errs.append("%s: icons take their wash from var(--icon-wash...), not a spot tone" % label)
    if kind == "spot" and "var(--wash-" not in body:
        errs.append("%s: no wash colour variable var(--wash-<tone>)" % label)
    m = HARD_COLOUR.search(body)
    if m:
        errs.append("%s: hard-coded colour %r (use a token from static/css/art.css)" % (label, m.group(0)))
    if re.search(r"<text\b", body):
        errs.append("%s: <text> in art (labels belong in the HTML)" % label)
    size = len(body.encode("utf-8"))
    budget = ICON_BUDGET if kind == "icon" else SPOT_BUDGET
    if size > budget:
        errs.append("%s: %d bytes, over the %s budget of %d" % (label, size, kind, budget))
    return errs


def sprite_symbols(text):
    return [(m.group(1), m.group(0)) for m in re.finditer(r'<symbol id="([^"]+)".*?</symbol>', text, re.S)]


def check_art_files():
    errs = []
    text = _read(SPRITE)
    syms = sprite_symbols(text)
    ids = [i for i, _ in syms]
    for i in gen_ink.ICON_ORDER:
        if i not in ids:
            errs.append("static/icons/ink.svg: icon id %r is missing (layouts use it)" % i)
    for i, s in syms:
        errs += check_svg("icon %s" % i, s, "icon")
    for f in sorted(glob.glob(os.path.join(SPOT_DIR, "*.html")) + glob.glob(os.path.join(PAGE_DIR, "*.html"))):
        t = _read(f)
        m = re.search(r"<svg\b.*</svg>", t, re.S)
        if not m:
            errs.append("%s: no <svg>" % rel(f))
            continue
        errs += check_svg(rel(f), m.group(0), "spot")
    for f in sorted(glob.glob(os.path.join(ROOT, "assets", "page-art", "*.svg"))):   # the still pictures cards show
        errs += check_svg(rel(f), _read(f), "spot")
    return errs, set(ids)


def check_page_art():
    """Every resource page that opens on the shared resource hero has its own picture (art/pages/), so two pages never
    show the same one. Pages with a summary card draw their own hero. A game's picture (art/pages/games.py) is on its start screen."""
    errs = []
    have = {os.path.basename(f)[:-5] for f in glob.glob(os.path.join(PAGE_DIR, "*.html"))}
    need = set()
    for f in glob.glob(os.path.join(ROOT, "content", "resources", "*.md")):
        slug, t = os.path.basename(f)[:-3], _read(f)
        front = t.split("\n---", 1)[0]
        if slug == "_index" or re.search(r"^summary_card:", front, re.M):
            continue
        need.add(slug)
    for s in sorted(need - have):
        errs.append("content/resources/%s.md: no picture of its own (draw one in art/pages/, then python3 tools/gen_ink.py --only pages)" % s)
    for s in sorted(have - need):
        errs.append("layouts/partials/page-art/%s.html: no page on the resource hero uses it" % s)
    return errs


def check_css_braces():
    """The art stylesheets are append-only by several agents: an unclosed @media block silently turns every rule
    after it into a mobile-only rule (it happened once: hero art blew up to full width on desktop)."""
    errs = []
    for name in ("art.css", "art-ornaments.css"):
        f = os.path.join(ROOT, "static", "css", name)
        if not os.path.exists(f):
            continue
        t = re.sub(r"/\*.*?\*/", "", _read(f), flags=re.S)
        depth = 0
        for ch in t:
            depth += (ch == "{") - (ch == "}")
            if depth < 0:
                break
        if depth:
            errs.append("static/css/%s: unbalanced braces (%+d): a block is not closed" % (name, depth))
    return errs


# ---------------------------------------------------------------- 3. references

def icon_map():
    """Emoji -> id map from layouts/partials/icon.html."""
    t = _read(os.path.join(ROOT, "layouts", "partials", "icon.html"))
    m = re.search(r"\$map := dict (.*?)-\}\}", t, re.S)
    vals = re.findall(r'"([^"]*)"', m.group(1)) if m else []
    return dict(zip(vals[0::2], vals[1::2]))


def icon_literals(expr):
    """Quoted names in a partial "icon.html" argument expression, minus dict keys and class values."""
    toks = re.findall(r'"([^"]*)"', expr)
    out, skip = [], False
    for t in toks:
        if skip:
            skip = False
            continue
        if t in ("name",):
            continue
        if t == "class":
            skip = True
            continue
        out.append(t)
    return out


def check_references(ids, files=None):
    errs = []
    emap = icon_map()

    def ok_icon(v):
        return v in ids or (v in emap and emap[v] in ids)

    layouts = files if files is not None else glob.glob(os.path.join(ROOT, "layouts", "**", "*.html"), recursive=True)
    for f in layouts:
        t = _read(f)
        for m in re.finditer(r'partial "icon\.html" (.*?)\}\}', t, re.S):
            for v in icon_literals(m.group(1)):
                if v and not ok_icon(v) and not v.startswith(("$", ".")) and v not in ("copper", "iodine", "phenol"):
                    errs.append("%s: icon %r is not in static/icons/ink.svg (or the emoji map in icon.html)" % (rel(f), v))
        for m in re.finditer(r'partial "art\.html" \(dict "name" "([^"]+)"', t):
            if not os.path.exists(os.path.join(SPOT_DIR, m.group(1) + ".html")):
                errs.append("%s: art %r has no layouts/partials/art/%s.html (add art/spots/%s.py, run gen_ink)" % (
                    rel(f), m.group(1), m.group(1), m.group(1)))
    if files is None:
        for f in glob.glob(os.path.join(ROOT, "content", "**", "*.md"), recursive=True):
            head = _read(f).split("\n---", 1)[0]
            m = re.search(r"^art_icon:\s*\"?([^\"\n]+)\"?\s*$", head, re.M)
            if m and not ok_icon(m.group(1).strip()):
                errs.append("%s: art_icon %r is not an icon id" % (rel(f), m.group(1).strip()))
        for f, v in icon_fields():
            if not f.endswith("hugo.toml"):
                continue  # data/*.yaml icon words belong to their own systems (worksheet generator icons...)
            if re.fullmatch(r"[a-z][a-z0-9-]*", v) and not ok_icon(v):
                errs.append("%s: icon %r is not an icon id" % (rel(f), v))
    return errs


def icon_fields():
    """(file, value) for every `icon` field in hugo.toml and data/*.yaml (recursively)."""
    out = []
    files = [os.path.join(ROOT, "hugo.toml")] + glob.glob(os.path.join(ROOT, "data", "**", "*.y*ml"), recursive=True)
    for f in files:
        for m in re.finditer(r"^\s*-?\s*icon\s*[:=]\s*[\"']?([^\"'\n#]*)[\"']?", _read(f), re.M):
            out.append((f, m.group(1).strip()))
    return out


# ---------------------------------------------------------------- 4. emoji ratchet

def emoji_counts():
    counts = {}
    for f in glob.glob(os.path.join(ROOT, "layouts", "**", "*.html"), recursive=True):
        r = rel(f)
        if r.startswith(EMOJI_SKIP):
            continue
        n = len([c for c in EMOJI.findall(_read(f)) if c != "\uFE0F"])
        if n:
            counts[r] = n
    for f, v in icon_fields():
        r = rel(f)
        if r.startswith(EMOJI_SKIP):
            continue
        n = len([c for c in EMOJI.findall(v) if c != "\uFE0F"])
        if n:
            counts[r] = counts.get(r, 0) + n
    return counts


def read_baseline():
    if not os.path.exists(BASELINE):
        return {}
    out = {}
    for line in open(BASELINE, encoding="utf-8"):
        m = re.match(r'^"?([^":#]+)"?:\s*(\d+)', line)
        if m:
            out[m.group(1).strip()] = int(m.group(2))
    return out


def write_baseline(counts):
    with open(BASELINE, "w", encoding="utf-8") as f:
        f.write("# Emoji used as icons, per file (tools/check_art.py). Counts may only go down: replace emoji with\n"
                "# {{ partial \"icon.html\" \"name\" }} (static/icons/ink.svg), then python3 tools/check_art.py --update-baseline\n")
        for k in sorted(counts):
            f.write('"%s": %d\n' % (k, counts[k]))


def check_emoji(counts, base):
    errs = []
    for f, n in sorted(counts.items()):
        if n > base.get(f, 0):
            errs.append("%s: %d emoji (baseline %d). Use an ink icon: {{ partial \"icon.html\" \"name\" }} "
                        "(ids: /review/art/)" % (f, n, base.get(f, 0)))
    return errs


def check_full_sprite_links(files=None):
    errs = []
    for f in files if files is not None else glob.glob(os.path.join(ROOT, "layouts", "**", "*.html"), recursive=True):
        markup = re.sub(r"<script\b.*?</script>", "", _read(f), flags=re.S | re.I)  # scripts may build from any id
        for m in re.finditer(r'<use href="/icons/ink\.svg#', markup):
            errs.append("%s: links the full icon sprite (/icons/ink.svg); use partial \"icon.html\" or \"icon-href.html\"" % rel(f))
    return errs


def main(argv):
    verbose = "-v" in argv
    errs = []
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "gen_ink.py"), "--check"], capture_output=True, text=True)
    if r.returncode:
        errs.append(r.stdout.strip() or r.stderr.strip())
    art_errs, ids = check_art_files()
    errs += art_errs
    errs += check_css_braces()
    errs += check_page_art()
    errs += check_references(ids)
    errs += check_full_sprite_links()
    counts, base = emoji_counts(), read_baseline()
    if "--update-baseline" in argv or "--init-baseline" in argv:
        up = [f for f, n in counts.items() if n > base.get(f, 0)]
        if up and "--init-baseline" not in argv:
            print("check_art: refusing to raise the emoji baseline for: " + ", ".join(sorted(up)))
            return 1
        write_baseline(counts)
        print("check_art: emoji baseline updated (%d left in %d files)" % (sum(counts.values()), len(counts)))
        return 0
    errs += check_emoji(counts, base)
    stale = [f for f in base if counts.get(f, 0) < base[f]]
    if errs:
        print("check_art: %d problem(s)\n  " % len(errs) + "\n  ".join(errs))
        return 1
    n_spots = len(glob.glob(os.path.join(SPOT_DIR, "*.html")))
    print("check_art: OK (%d icons, %d spot illustrations; %d emoji-as-icon left in %d files)" % (
        len(ids), n_spots, sum(counts.values()), len(counts)))
    if stale:
        print("  note: emoji count went down in %d file(s): run python3 tools/check_art.py --update-baseline" % len(stale))
    if verbose:
        for f, n in sorted(counts.items(), key=lambda x: -x[1])[:15]:
            print("  %3d  %s" % (n, f))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
