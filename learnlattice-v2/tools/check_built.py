#!/usr/bin/env python3
"""Checks on the BUILT site (run after `hugo -d DIR`). Catches what source lints cannot:
what Google, the search box and a teacher actually get.

  1. Hidden shells (front matter `shell: true` or `noindex: true` under content/resources)
     are absent from sitemap.xml, index.json, every RSS feed and every other HTML page's
     links, and carry <meta name="robots" content="noindex...">.
  2. Pages where the automatic widget must be off (summatives, pages tagged "Assessment",
     `interactive: false`, hugo.toml params.no_auto_interactive) have no auto widget and no
     "Stuck? Try the interactive" button.
  3. Every page whose visible text contains \\( or $$ loads KaTeX.
  4. No maths is left unrenderable in visible text: no doubled \\\\( and no $...$ holding
     LaTeX commands.

Usage: python3 tools/check_built.py PUBLIC_DIR      (exit 1 on any failure)
"""
import glob
import json
import os
import re
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("check_built: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from content_lint import Page, split_front_matter  # noqa: E402


def front_matter(path):
    fm, _, _, kind = split_front_matter(open(path, encoding="utf-8").read())
    if kind != "yaml":
        return {}
    try:
        return yaml.safe_load(fm) or {}
    except yaml.YAMLError:
        return {}


def visible(html):
    html = re.sub(r"<(script|style|noscript|template)\b.*?</\1>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<!--.*?-->", " ", html, flags=re.S)
    return re.sub(r"<[^>]+>", " ", html)


def main(argv):
    if len(argv) != 2:
        print(__doc__)
        return 2
    pub = argv[1]
    fails = []
    try:
        import tomllib
        params = tomllib.load(open(os.path.join(ROOT, "hugo.toml"), "rb")).get("params", {})
    except Exception:  # noqa: BLE001
        params = {}
    no_auto = set(params.get("no_auto_interactive", []))

    # Same policy as content_lint: rendering problems fail on maths pages and blog posts,
    # and are warnings on other (science) pages.
    strict_url = {}
    for md in glob.glob(os.path.join(ROOT, "content", "**", "*.md"), recursive=True):
        try:
            pg = Page(ROOT, md)
            strict_url[pg.url()] = pg.maths or pg.section == "blog"
        except Exception:  # noqa: BLE001
            pass
    warns = []

    def render_problem(own, msg):
        (fails if strict_url.get(own, True) else warns).append(msg)

    hidden, auto_off = {}, []
    for md in sorted(glob.glob(os.path.join(ROOT, "content", "resources", "*.md"))):
        slug = os.path.basename(md)[:-3]
        if slug == "_index":
            continue
        fm = front_matter(md)
        url = "/" + str(fm["url"]).strip("/") + "/" if fm.get("url") else "/resources/%s/" % slug
        if fm.get("shell") or fm.get("noindex"):
            hidden[url] = slug
        tags = [str(t) for t in (fm.get("tags") or [])]
        types = [str(t) for t in (fm.get("resource_types") or [])]
        if fm.get("interactive") is False or slug in no_auto or "Summative Task" in types or "Assessment" in tags:
            auto_off.append((url, slug))

    # 1. hidden shells
    sitemap = open(os.path.join(pub, "sitemap.xml"), encoding="utf-8").read()
    locs = set(re.findall(r"<loc>https?://[^/<]+(/[^<]*)</loc>", sitemap))
    idx_path = os.path.join(pub, "index.json")
    idx_urls = {e.get("url") for e in json.load(open(idx_path, encoding="utf-8"))} if os.path.exists(idx_path) else set()
    feeds = {}
    for f in glob.glob(os.path.join(pub, "**", "index.xml"), recursive=True):
        feeds[os.path.relpath(f, pub)] = set(re.findall(r"<link>https?://[^/<]+(/[^<]*)</link>", open(f, encoding="utf-8").read()))
    for url, slug in hidden.items():
        if url in locs:
            fails.append("shell %s is in sitemap.xml" % slug)
        if url in idx_urls:
            fails.append("shell %s is in index.json (search)" % slug)
        for f, links in feeds.items():
            if url in links:
                fails.append("shell %s is in feed %s" % (slug, f))
        page = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(page):
            fails.append("shell %s no longer renders at %s (Phase 2 must redirect, not 404)" % (slug, url))
            continue
        html = open(page, encoding="utf-8").read()
        if not re.search(r'<meta name="robots" content="noindex', html):
            fails.append("shell %s lacks the robots noindex meta" % slug)
        if "data-pagefind-body" in html:
            fails.append("shell %s is still marked data-pagefind-body (Pagefind would index it)" % slug)

    href = re.compile(r'href="(?:https?://learnlattice\.org)?(/[^"#?]*)')
    n_html = 0
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        n_html += 1
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        own = rel[: -len("index.html")] if rel.endswith("/index.html") else rel
        html = open(f, encoding="utf-8").read()
        for u in set(href.findall(html)):
            uu = u if u.endswith("/") else u + "/"
            if uu in hidden and uu != own and not own.startswith(uu):
                fails.append("%s links to hidden shell %s" % (own, uu))
        vis = None
        # 3. KaTeX where maths is
        if "\\(" in html or "$$" in html:
            vis = visible(html)
            has_maths = "\\(" in vis or "$$" in vis
            if has_maths and "katex.min.js" not in html:
                render_problem(own, "%s has maths (\\( or $$) but does not load KaTeX" % own)
            # 4. unrenderable maths
            if "\\\\(" in vis:
                render_problem(own, "%s shows a doubled \\\\( in visible text (write \\( in raw HTML, \\\\( only in Markdown)" % own)
        # 5. an indented closing tag after a blank line became a code block ("</div>" shown as text)
        m = re.search(r"<pre><code>&lt;/?[A-Za-z][^\n]{0,40}", html)
        if m:
            fails.append("%s shows HTML as a code block (indented tag after a blank line in the source): %s" % (own, m.group(0)[:60]))
        # 6. em-dash damage in the page title ("Geometry Review. Grade 6", "Pattern Lab. LearnLattice")
        t = re.search(r"<title>([^<]*)</title>", html)
        if t and re.search(r"\w[.!?]\.(?:\s|$)|[A-Za-z!)]\. (?:LearnLattice|Grade \d|Year \d|MYP\b)", t.group(1)):
            fails.append("%s has em-dash damage in <title>: %s (use ':' or ' | ')" % (own, t.group(1)[:80]))
        # 8. Markdown emphasis inside inline maths (two "_" in \\( \\) became <em>): use $$ or escape \\_
        if "\\(" in html:
            m = re.search(r"\\\((?:(?!\\\)).){0,200}?</?(?:em|strong)>", html, re.S)
            if m:
                render_problem(own, "%s has Markdown emphasis inside inline maths (underscores in \\\\( \\\\) became <em>): %s" % (own, m.group(0)[:60].replace("\n", " ")))
        # 7. Markdown left unrendered (a $...$ pair or broken emphasis swallowed it): literal **bold**
        if "**" in html:
            vis = vis if vis is not None else visible(html)
            m = re.search(r"\*\*[A-Za-z0-9][^*<\n]{0,80}\*\*", vis)
            if m:
                render_problem(own, "%s shows literal Markdown %s (a bare $ pair or broken emphasis swallowed it)" % (own, m.group(0)[:60]))
        if "$" in html:
            vis = vis if vis is not None else visible(html)
            m = re.search(r"(?<![\$\\])\$(?!\$)[^$\n]{0,60}\\(?:frac|times|sqrt|text|cdot|div|approx|le|ge|pi)\b[^$\n]{0,60}\$", vis)
            if m:
                render_problem(own, "%s shows single-dollar maths KaTeX will not render: %s" % (own, m.group(0)[:80]))

    # 2. auto widgets off
    widget = re.compile(r'(?:id|aria-labelledby)="[^"]*\bauto-(?!ta\b)([a-z]+)\b')
    for url, slug in auto_off:
        page = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(page):
            continue
        html = open(page, encoding="utf-8").read()
        m = widget.search(html)
        if m:
            fails.append("%s shows the automatic widget auto-%s (must be off here)" % (slug, m.group(1)))
        if 'class="stuck-fab"' in html:
            fails.append("%s shows the 'Stuck? Try the interactive' button (must be off here)" % slug)

    for w in warns:
        print("warn " + w)
    for f in fails:
        print("FAIL " + f)
    print("check_built: %d HTML pages, %d hidden shells, %d widget-off pages, %d failure(s), %d warning(s)" % (
        n_html, len(hidden), len(auto_off), len(fails), len(warns)))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
