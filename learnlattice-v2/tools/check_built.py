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
  9. Navigation (Phase 1): every subject hub and every taxonomy term page lists at least one
     resource and shows no zero count; the maths hub and maths branch hubs carry their filter
     markup; teaching sequences have 4+ steps; maths pages have no Related Games strip; no page
     shows a zero type count ("0 games", "0 explainers"...).
 10. Links: no internal link to a retired URL (hugo.toml params.retired_urls), to the source of a
     redirect in static/_redirects, or to a path that does not exist in the build.
 11. Redirects (static/_redirects): no duplicate source; every source is gone from the build (a built
     page would shadow or contradict the rule); every target exists in the build; no chains or loops
     (a target that is itself a source: point straight at the final target). Every retired URL in
     params.retired_urls has a redirect and is not built.
 12. Links held in scripts and data (JS arrays such as {u:"/resources/x/"}, link: fields emitted as
     JSON, curiosity cards...): every quoted internal path in built .html/.js/.json exists and is not
     a retired URL or a redirect source. href checks (10) cannot see these.
 13. The Criterion Self-Assessment Explorer (/interactives/criterion-self-assessment.html) holds
     exactly the data generated from data/criteria.yaml (tools/gen_criteria_js.py), so its strands
     and band wording cannot drift from the rubric data.
 14. Static games that split QUESTIONS into STAGES with qRange:[first,last] cover every question
     exactly once: ranges contiguous from 0, last index = number of questions - 1 (an off-by-one
     made the last stage of the Grade 7 forces review unwinnable as a "perfect stage").
 15. Summary-first pack pages (front matter `summary_card`): the card and its animated diagram (with a
     replay button) are there, pack.css/pack.js load, there is one <h1>, the full page is folded in
     <details id="full-pack"> and still in the HTML (.resource-content and every ## heading of the source
     inside it), the Download pack button shows when pack_docx exists and links a built file. Pages
     without summary_card keep the old layout.
 16. Worksheet generators (/worksheets/, data/worksheets.yaml): every skill page (content/worksheets/**.md with
     `skill:`) carries the generator markup (app, preview, three levels, questions, versions, Print, Answer key,
     Worked solutions, Do it online) and loads engine.js plus its skill script, which exist; its canonical URL has
     no query string and it has WebApplication JSON-LD. Online (student) pages (`layout: online`) are noindexed,
     out of the sitemap, in online mode and have no ad slots. Each hub links every live skill of its subject
     (/worksheets/ the maths skills, /worksheets/science/ the ones with `subject: science`). No ad code or ad slot
     anywhere in the build unless hugo.toml params.ads_enabled is true, and even then only on teacher-facing
     /worksheets/ pages.
 17. Email sign-ups, the free sample pack and the shop (data/shop.yaml): every Buttondown form in the build posts
     (method post) to exactly data/shop.yaml `buttondown`, with no tag or a known tag; sample-pack and waitlist forms
     carry a privacy note (.wso-privacy). The /worksheets/ hub and every maths skill page offer the starter pack with a form
     tagged `sample_pack.tag` AND a plain "Download without signing up" link to the PDF. The PDF is built and current
     (tools/gen_sample_pack.py check: engine + skill + script hash, PDF SHA-256 and metadata). The thanks page is built,
     noindex, out of the sitemap, links the PDF and has no form or ad. /shop/ has a waitlist form with each waitlist pack's
     tag and "Coming <available>"; no price ($, £, € amounts) or "Buy" on /shop/ or in a skill page's pack box unless a
     pack has status live AND a price. No third-party <script src> on these pages.
 19. Owner review queue (/review/, content/pages/review.md): built, robots noindex, no data-pagefind-body, absent from
     sitemap.xml, index.json and every feed, linked from no other page, and it lists exactly the source pages with
     `owner_review: true` (tools/review_status.py), each once, in the group review_status gives it.
 20. Listing pages stay small and complete (the guard against size is tools/check_perf.py, rule 9): /resources/ links
     every resource in /index.json and each grade page links every task, lab and worksheet generator of its grade, so
     nothing needs JavaScript to be reached. The maths hub's JSON (data-mh-src) holds exactly as many cards as the
     hub counts.
 18. Virtual labs (content/labs/*.md): every lab page has the "Assess it" panel (partials/lab-assess.html,
     section.lab-assess[data-lab-assess]) with at least one link to a page in the build, and no link in it is dead.
     Tasks come from resources whose `lab` names the lab and the lab's own `assessments` list; with none, the panel
     links the science task bank. Self-test: python3 tests/check_lab_assess.test.py
 21. EAL unit word pages (/eal/<unit>/, layouts/eal/unit.html): every unit in data/eal/units.yaml with a word list
     (data/eal/terms/<unit>.yaml) has a content page (`eal_unit: <unit>`) that is built, indexable and searchable, with
     every word as real text (one card and one read-aloud button per word, one word-mat entry per word), translations
     in the HTML but hidden until asked for, a home-language control, the four practice games, the page script, and a
     link to the Word mat when static/downloads/eal/<unit>-word-mat.docx exists (tools/gen_eal_mats.py --check keeps it
     current). A content page whose unit is not in units.yaml fails. Self-test: python3 tests/eal_pages.test.py

 21. EAL word support (layouts/partials/eal/*): every page with front matter `eal_unit` / `eal_units` whose unit has
     data/eal/terms/<id>.yaml renders the Language support panel (aside.eal-panel#eal-support with the home-language
     switch: Off + 4 languages, aria-pressed, lang attributes) and a valid word glossary: <script type="application/json"
     id="eal-glossary"> that parses, names its content scope, lists "id|term|forms" entries (chips included) with no
     tier-1 general word (only tier 3 and tier 2 are underlined), k = exactly the tier-2 ids, n = an underline cap of at
     most 12, and points at a built JSON file of word details holding every listed id; eal-lang.js and eal-tips.js load. When none of its
     units has data the page shows no panel and loads no EAL script, and no page without eal_unit ever does.
     EAL_DATA_DIR=<dir> checks against another data folder (a fixture build). Self-test: python3 tests/eal_tooltips.test.py
 24. MYP-year term pages (/year-levels/myp-year-N/, duplicates of the grade hubs that Hugo would build from the
     "MYP Year N" values in year_levels): not built, not in sitemap.xml, and no built page links to one (href, src or a
     quoted path). static/_redirects sends them to /year-levels/grade-(N+5)/; a redirect to the hub of a grade that is
     not live yet (data/grades.yaml status soon) may point at a page that is not built yet. 24b: the hub of every live
     grade is built and the hub of a grade that is not live yet is not (content/year-levels/_index.md holds it back).
 25. Fragment links: every internal link with a #fragment (another page's or the same page's, and SVG sprite
     references /icons/...svg#id) points at an id (or <a name>) on the target; ids inside <details> count. Skipped: "#",
     "#top", text fragments (#:~:), and targets that route the hash in JavaScript and say so with a `data-hash-routes`
     attribute on <body> or a container (/students/help/). Duplicate ids on a page are warnings. The maths and science
     pages (/subjects/mathematics/, /subjects/science/) are checked on whichever layout they use: the shelf layout
     (head script, one shelf per topic, never hidden, each item once, the old links' anchors from
     data/shelf_pages.yaml) or the old hub after a rollback.
 23. SEO head: no article:*_time or JSON-LD date after today (a scheduled post must not leak into a list page's head),
     no canonical, og:url or sitemap <loc> ending in .html (Cloudflare Pages serves /x.html at /x and redirects the
     .html address), one robots meta tag per page. Self-test: python3 tests/check_seo_head.test.py
  9b. Header and footer (menu spec, Dec 2026): every hugo.toml params.nav_dropdowns key is a [menu] main identifier (no
     dead dropdown config) and every subject-menu `topic` is a data/subject_topics.yaml topic; on the home page, a
     sample subject page and a sample resource, the header has one top link per menu entry, no ?query link (links into
     a subject page are #fragments; rule 25 checks they land), and reaches /blog/ from a dropdown; the footer has five
     columns, no URL twice, and links every topic page (`see_all` of each topic), /blog/ and /about/. Self-test:
     python3 tests/check_header_footer.test.py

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
    idx_urls = search_index_urls(idx_path)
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


    # 9-10. navigation, hubs, retired and dead links
    nav_fails = check_navigation(pub, params)
    fails.extend(nav_fails)
    # 9b. header and footer
    fails.extend(check_header_footer(pub))
    # 11. redirects
    fails.extend(check_redirects(pub, params))
    # 12. quoted paths in scripts and data
    fails.extend(check_quoted_paths(pub, params))
    # 15. summary-first pack pages: card, diagram, folded pack still holding the whole page
    fails.extend(check_pack_pages(pub))
    # 16. worksheet generators and the advert rules
    fails.extend(check_worksheets(pub, params, locs))
    # 17. sign-up forms, the sample pack, the thanks page and the shop
    fails.extend(check_offers(pub, locs))
    # 18. every virtual lab has an "Assess it" panel that links a real page
    fails.extend(check_lab_assess(pub))
    # 19. the owner review queue is private and complete
    fails.extend(check_review(pub, locs, idx_urls, feeds))
    # 20. listing pages: small pages, every resource still linked without JavaScript
    fails.extend(check_listings(pub))
    # 21. EAL unit word pages: every word as real text, translations hidden until asked for
    fails.extend(check_eal_units(pub))
    # 22. EAL word support: panel and glossary on pages with eal_unit data, nothing elsewhere
    fails.extend(check_eal(pub, data_dir=os.environ.get("EAL_DATA_DIR")))
    # 23. SEO head: no date in the future (a scheduled post must not leak its date into a list page's head),
    # canonicals never name a .html address (Cloudflare Pages redirects /x.html to /x), one robots tag per page
    fails.extend(check_seo_head(pub))
    fails.extend(check_broken_text(pub))
    # 24. no /year-levels/myp-year-N/ pages, sitemap entries or links
    fails.extend(check_myp_year_terms(pub, locs))
    # 24b. grade hubs follow data/grades.yaml: live grades built, not-yet-live grades held back
    fails.extend(check_grade_hubs(pub))
    # 25. fragment links land on an id
    ff, fw = check_fragments(pub)
    fails.extend(ff)
    warns.extend(fw)
    # 14. qRange stages cover the question bank exactly
    for g in glob.glob(os.path.join(pub, "games", "**", "*.html"), recursive=True):
        msg = check_qranges(open(g, encoding="utf-8").read())
        if msg:
            fails.append("/%s: %s" % (os.path.relpath(g, pub).replace(os.sep, "/"), msg))
    # 13. self-assessment data generated from data/criteria.yaml
    import gen_criteria_js
    csa = os.path.join(pub, "interactives", "criterion-self-assessment.html")
    if os.path.exists(csa):
        msg = gen_criteria_js.check_file(csa)
        if msg:
            fails.append(msg)
    for w in warns:
        print("warn " + w)
    for f in fails:
        print("FAIL " + f)
    print("check_built: %d HTML pages, %d hidden shells, %d widget-off pages, %d failure(s), %d warning(s)" % (
        n_html, len(hidden), len(auto_off), len(fails), len(warns)))
    return 1 if fails else 0


# ── Broken text and broken structured data ───────────────────────────────────
def check_broken_text(pub):
    """No "map[...]" in the visible text (an unquoted colon in a front matter list), and no JSON-LD value wrapped in a
    second pair of quotes (jsonify without safeJS inside a script)."""
    import json
    out = []
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        with open(f, encoding="utf-8", errors="replace") as fh:
            html = fh.read()
        if "map[" in html and re.search(r">[^<]*\bmap\[", re.sub(r"(?s)<(script|style)\b.*?</\1>", "", html)):
            out.append("TEXT: %s shows map[...]: quote the front matter line that holds a colon" % rel)
        for block in re.findall(r'(?s)<script type="?application/ld\+json"?>(.*?)</script>', html):
            try:
                data = json.dumps(json.loads(block))
            except ValueError as e:
                out.append("JSON-LD: %s does not parse (%s)" % (rel, e))
                continue
            if re.search(r'": "(\\"|\[\\")', data):
                out.append("JSON-LD: %s has a value in double quotes: add safeJS after jsonify" % rel)
            if "0001-01-01" in data:
                out.append("JSON-LD: %s gives the date 0001-01-01: leave an unknown date out" % rel)
    return out


# ── 23. SEO head ──────────────────────────────────────────────────────────────
SEO_DATE = re.compile(r'(?:article:(?:published|modified)_time" content="|"date(?:Published|Modified)":\s*")(\d{4}-\d{2}-\d{2})')


def check_seo_head(pub, today=None):
    """Built HTML heads: no article:*_time or JSON-LD datePublished/dateModified after today, no canonical,
    og:url or sitemap <loc> ending in .html, at most one robots meta tag. Self-test: tests/check_seo_head.test.py"""
    import datetime
    # "Today" is the latest date anywhere on Earth (UTC+14): a page merged in the morning in Asia is dated a day ahead of
    # the UTC clock on GitHub and Cloudflare, and that is not a leak.
    today = today or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=14)).date().isoformat()
    out = []
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        with open(f, encoding="utf-8", errors="replace") as fh:
            html = fh.read()
        head = html.split("</head>", 1)[0]
        for d in SEO_DATE.findall(head):
            if d > today:
                out.append("SEO: %s has a date in the future in its head (%s): a scheduled page leaks into it" % (rel, d))
                break
        m = re.search(r'<link rel="?canonical"? href="?([^" >]+)', head)
        if m and m.group(1).endswith(".html"):
            out.append("SEO: %s canonical %s ends in .html (Cloudflare redirects it): use the clean URL" % (rel, m.group(1)))
        m = re.search(r'property="?og:url"? content="?([^" >]+)', head)
        if m and m.group(1).endswith(".html"):
            out.append("SEO: %s og:url %s ends in .html: use the clean URL" % (rel, m.group(1)))
        if len(re.findall(r'<meta name="?robots"?', head)) > 1:
            out.append("SEO: %s has more than one robots meta tag" % rel)
    sm = os.path.join(pub, "sitemap.xml")
    if os.path.exists(sm):
        for loc in re.findall(r"<loc>([^<]+)</loc>", open(sm, encoding="utf-8").read()):
            if loc.endswith(".html"):
                out.append("SEO: sitemap <loc> %s ends in .html: list the clean URL" % loc)
    return out


# ── 21. EAL unit word pages ─────────────────────────────────────────────────
def check_eal_units(pub, root=ROOT, data_dir=None):
    import html as htmlmod
    import gen_eal_mats as gem
    data_dir = data_dir or os.path.join(root, "data", "eal")
    out = []
    pages = {}
    for md in glob.glob(os.path.join(root, "content", "**", "*.md"), recursive=True):
        fm = front_matter(md)
        # only the /eal/<unit>/ word pages; labs, tasks and generators also carry eal_unit (rule 22)
        if fm.get("eal_unit") and fm.get("type") == "eal" and fm.get("layout") == "unit":
            pages[str(fm["eal_unit"])] = (os.path.relpath(md, root), fm)
    units = gem.load_units(data_dir)
    if not units:
        return out  # no EAL data yet: the pages say the list is being prepared
    ids = {u.get("id") for u in units}
    for uid, (src, _) in sorted(pages.items()):
        if uid not in ids:
            out.append("EAL: %s has eal_unit %s, which is not in data/eal/units.yaml" % (src, uid))
    for u in units:
        uid = u["id"]
        terms = gem.load_terms(data_dir, uid)
        if not terms:
            continue
        if uid not in pages:
            out.append("EAL: unit %s has a word list but no page (add content/pages/eal-%s.md with eal_unit: %s, type: eal, layout: unit)" % (uid, uid, uid))
            continue
        url = "/" + str(pages[uid][1].get("url") or "/eal/%s/" % uid).strip("/") + "/"
        f = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(f):
            out.append("EAL: %s (unit %s) is not built" % (url, uid))
            continue
        h = open(f, encoding="utf-8").read()
        if re.search(r'<meta name="robots" content="noindex', h):
            out.append("EAL: %s is noindex" % url)
        if "data-pagefind-body" not in h:
            out.append("EAL: %s is not marked data-pagefind-body (site search would miss it)" % url)
        cards = len(re.findall(r'<li class="eu-card ', h))
        if cards != len(terms):
            out.append("EAL: %s shows %d word cards for %d words in terms/%s.yaml" % (url, cards, len(terms), uid))
        says = len(re.findall(r'class="eu-say" data-say=', h))
        if says < len(terms):
            out.append("EAL: %s has %d read-aloud buttons for %d words" % (url, says, len(terms)))
        mat = re.search(r'<ol class="eu-mat-grid">(.*?)</ol>', h, re.S)
        if not mat or len(re.findall(r"<li ", mat.group(1))) != len(terms):
            out.append("EAL: %s word mat does not hold one entry per word" % url)
        for t in terms:
            term = htmlmod.escape(str(t.get("term", "")), quote=False)
            if '<h3 class="eu-term" lang="en">%s</h3>' % term not in h:
                out.append("EAL: %s does not show the word %r as real text" % (url, t.get("term")))
            if t.get("def") and htmlmod.escape(str(t["def"]), quote=False) not in h:
                out.append("EAL: %s does not show the meaning of %r" % (url, t.get("term")))
        trs = re.findall(r'<p class="eu-tr"[^>]*>', h)
        if any(" hidden" not in x for x in trs):
            out.append("EAL: %s shows translations by default (each .eu-tr must start hidden)" % url)
        if not ("data-eu-langsel" in h or "eal-lang" in h):
            out.append("EAL: %s has no home-language control (partial eal/lang-switch.html or the fallback select)" % url)
        for g in ("flip", "match", "sort", "gap"):
            if 'data-game="%s"' % g not in h:
                out.append("EAL: %s lacks the %s practice game" % (url, g))
        if not re.search(r'<script src="/js/eal-unit\.js\?v=[0-9a-f]{10}"', h):
            out.append("EAL: %s does not load /js/eal-unit.js" % url)
        docx = "/downloads/eal/%s%s" % (uid, gem.SUFFIX)
        if os.path.exists(os.path.join(root, "static", docx.lstrip("/"))) and 'href="%s"' % docx not in h:
            out.append("EAL: %s does not link its Word mat %s" % (url, docx))
    return out


# ── 9-10. navigation and links ───────────────────────────────────────────────
RUNTIME_PATHS = ("/pagefind/", "/cdn-cgi/", "/admin/")   # created at deploy time, not by Hugo
ZERO_COUNT = re.compile(r"(?<![\d.,/])\b0\s+(resources?|games?|explainers?|worked examples?|examples?|reviews?|tasks?|investigations?|labs?)\b", re.I)


def redirect_sources(root):
    out = {}
    path = os.path.join(root, "static", "_redirects")
    if not os.path.exists(path):
        return out
    for line in open(path, encoding="utf-8"):
        parts = line.split()
        if len(parts) >= 2 and not line.lstrip().startswith("#") and "*" not in parts[0] and ":" not in parts[0]:
            out[parts[0]] = parts[1]
    return out


def built(pub, u):
    p = os.path.join(pub, u.split("?")[0].split("#")[0].lstrip("/"))
    return os.path.isfile(p) or os.path.isfile(os.path.join(p, "index.html")) or os.path.isfile(p.rstrip("/") + ".html")


def check_redirects(pub, params):
    fails = []
    path = os.path.join(ROOT, "static", "_redirects")
    if not os.path.exists(path):
        return fails
    rules = {}
    for n, line in enumerate(open(path, encoding="utf-8"), 1):
        parts = line.split()
        if not parts or line.lstrip().startswith("#"):
            continue
        if len(parts) < 2:
            fails.append("_redirects line %d is malformed: %s" % (n, line.strip()))
            continue
        src, dst = parts[0], parts[1]
        status = parts[2] if len(parts) > 2 else "301"
        if src in rules:
            fails.append("_redirects line %d: duplicate source %s (first rule wins on Cloudflare)" % (n, src))
            continue
        rules[src] = (dst, status, n)
    for src, (dst, status, n) in rules.items():
        if "*" in src or ":" in src:
            continue
        if not status.startswith("30"):
            continue
        if src == "/review":  # the owner's working page: built for these checks, kept off the public site on purpose
            continue
        if built(pub, src) and src != "/":
            fails.append("_redirects line %d: source %s is still built (delete the page or drop the rule)" % (n, src))
        if dst.startswith("http"):
            continue
        if dst in rules or dst.rstrip("/") + "/" in rules:
            fails.append("_redirects line %d: chain %s -> %s -> %s (point it at the final target)" % (
                n, src, dst, (rules.get(dst) or rules.get(dst.rstrip("/") + "/"))[0]))
        elif not built(pub, dst) and dst not in soon_grade_hubs():
            fails.append("_redirects line %d: target %s of %s does not exist in the build" % (n, dst, src))
    for r in params.get("retired_urls", []):
        if r not in rules and r.rstrip("/") + "/" not in rules:
            fails.append("retired URL %s (hugo.toml params.retired_urls) has no rule in static/_redirects" % r)
        if built(pub, r):
            fails.append("retired URL %s is still built (delete the page/file)" % r)
    return fails


def soon_grade_hubs(root=None):
    """Grade hub URLs of grades known to data/grades.yaml but not live yet (status soon): not built until launch."""
    path = os.path.join(root or ROOT, "data", "grades.yaml")
    if not os.path.exists(path):
        return set()
    grades = (yaml.safe_load(open(path, encoding="utf-8")) or {}).get("grades") or []
    return {"/year-levels/%s/" % g.get("slug") for g in grades if g.get("status") != "live" and g.get("slug")}


MYP_YEAR_TERM = re.compile(r'(?:https?://learnlattice\.org)?/year-levels/myp-year-\d+/?(?=["\'#?\s<)]|$)')


def check_myp_year_terms(pub, locs):
    """24. The /year-levels/myp-year-N/ term pages duplicate the grade hubs: never built, in the sitemap or linked.
    Self-test: python3 tests/check_myp_year.test.py"""
    fails = []
    for d in sorted(glob.glob(os.path.join(pub, "year-levels", "myp-year-*"))):
        fails.append("/year-levels/%s/ is built (duplicate of a grade hub: content/year-levels/_index.md cascade "
                     "must keep it unrendered)" % os.path.basename(d))
    for loc in sorted(locs):
        if loc.startswith("/year-levels/myp-year-"):
            fails.append("sitemap.xml lists %s (MYP-year term pages redirect to the grade hubs)" % loc)
    for f in glob.glob(os.path.join(pub, "**", "*"), recursive=True):
        if not f.endswith((".html", ".xml", ".json", ".js")) or not os.path.isfile(f):
            continue
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        if rel == "/sitemap.xml":
            continue
        text = open(f, encoding="utf-8", errors="replace").read()
        if "myp-year-" not in text:
            continue
        m = MYP_YEAR_TERM.search(text)
        if m:
            fails.append("%s links to %s (link the grade hub /year-levels/grade-N/ instead)" % (rel, m.group(0)))
    return fails


def check_grade_hubs(pub, root=None):
    """24b. A grade that is not live yet (data/grades.yaml status soon) keeps its hub unbuilt, even if a page already
    carries that grade (content/year-levels/_index.md holds it back); a live grade's hub must exist (remove the hold
    then). Self-test: python3 tests/check_myp_year.test.py"""
    fails = []
    path = os.path.join(root or ROOT, "data", "grades.yaml")
    grades = ((yaml.safe_load(open(path, encoding="utf-8")) or {}).get("grades") or []) if os.path.exists(path) else []
    for g in grades:
        hub = os.path.join(pub, "year-levels", str(g.get("slug")), "index.html")
        if g.get("status") != "live" and os.path.exists(hub):
            fails.append("/year-levels/%s/ is built but %s is not live yet (data/grades.yaml status %s): keep the hold "
                         "cascade in content/year-levels/_index.md until launch" % (g["slug"], g.get("label"), g.get("status")))
        if g.get("status") == "live" and not os.path.exists(hub):
            fails.append("/year-levels/%s/ is missing although %s is live: remove its hold cascade in "
                         "content/year-levels/_index.md and give it an _index.md" % (g["slug"], g.get("label")))
    return fails


def count_array_items(text, start):
    """Number of top-level {...} items in the JS array literal starting at text[start] == '['."""
    depth, n, in_str, i = 0, 0, None, start
    while i < len(text):
        c = text[i]
        if in_str:
            if c == "\\":
                i += 2
                continue
            if c == in_str:
                in_str = None
        elif c in "\"'`":
            in_str = c
        elif c in "[{":
            if depth == 1 and c == "{":
                n += 1
            depth += 1
        elif c in "]}":
            depth -= 1
            if depth == 0:
                return n
        i += 1
    return None


# ── 15. summary-first pack pages (front matter `summary_card`) ─────────────────
class _PackScan(__import__("html.parser").parser.HTMLParser):
    """Text inside <details id="full-pack">, whether .resource-content sits inside it, and h1 count."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0          # <details> nesting depth
        self.pack_at = None     # depth of the full-pack <details>, while inside it
        self.found = self.closed = self.content_inside = self.content_outside = False
        self.text = []
        self.h1 = 0
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "details":
            self.depth += 1
            if a.get("id") == "full-pack":
                self.found, self.pack_at = True, self.depth
        elif tag == "h1":
            self.h1 += 1
        elif tag in ("script", "style"):
            self.skip += 1
        if "resource-content" in (a.get("class") or "").split():
            if self.pack_at:
                self.content_inside = True
            else:
                self.content_outside = True

    def handle_endtag(self, tag):
        if tag == "details":
            if self.pack_at == self.depth:
                self.pack_at, self.closed = None, True
            self.depth -= 1
        elif tag in ("script", "style"):
            self.skip = max(0, self.skip - 1)

    def handle_data(self, data):
        if self.pack_at and not self.skip:
            self.text.append(data)


AD_CODE = re.compile(r"adsbygoogle|googlesyndication|googleadservices|doubleclick\.net|data-ad-client|pagead2|class=\"ws-ad\"", re.I)


def check_worksheets(pub, params, sitemap_locs):
    fails = []
    ads_on = params.get("ads_enabled") is True
    skills, online = {}, {}
    for md in glob.glob(os.path.join(ROOT, "content", "worksheets", "**", "*.md"), recursive=True):
        fm = front_matter(md)
        if not fm.get("skill") or not fm.get("url"):
            continue
        url = "/" + str(fm["url"]).strip("/") + "/"
        (online if fm.get("layout") == "online" else skills)[url] = fm
    for url, fm in skills.items():
        page = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(page):
            fails.append("worksheet page %s is not built" % url)
            continue
        html = open(page, encoding="utf-8").read()
        sk = fm["skill"]
        need = ["data-ws-app", 'data-skill="%s"' % sk, "data-preview", 'value="bronze"', 'value="silver"', 'value="gold"',
                'name="n"', 'name="v"', 'data-act="print"', 'data-view-btn value="key"', 'data-view-btn value="solutions"',
                "data-online", "/js/worksheets/engine.js", "/js/worksheets/%s.js" % sk]
        for n in need:
            if n not in html:
                fails.append("worksheet page %s lacks generator markup: %s" % (url, n))
        for js in ("engine.js", sk + ".js"):
            if not os.path.exists(os.path.join(pub, "js", "worksheets", js)):
                fails.append("worksheet page %s loads /js/worksheets/%s, which is not built" % (url, js))
        m = re.search(r'<link rel="canonical" href="([^"]+)"', html)
        if not m or "?" in m.group(1) or not m.group(1).endswith(url):
            fails.append("worksheet page %s: canonical must be the page URL without query params (%s)" % (url, m and m.group(1)))
        if '"WebApplication"' not in html:
            fails.append("worksheet page %s has no WebApplication JSON-LD" % url)
        if fm.get("online_url") and ("/" + str(fm["online_url"]).strip("/") + "/") not in online:
            fails.append("worksheet page %s: online_url %s has no online page" % (url, fm["online_url"]))
    for url in online:
        page = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(page):
            fails.append("online worksheet page %s is not built" % url)
            continue
        html = open(page, encoding="utf-8").read()
        if not re.search(r'<meta name="robots" content="noindex', html):
            fails.append("online worksheet page %s must be noindex" % url)
        if url in sitemap_locs:
            fails.append("online worksheet page %s is in sitemap.xml" % url)
        if 'data-mode="online"' not in html:
            fails.append("online worksheet page %s is not in online mode (data-mode=\"online\")" % url)
        if "ws-ad" in html or "data-ad-slot" in html or AD_CODE.search(html):
            fails.append("online worksheet page %s has an ad slot or ad code (students use it: never)" % url)
        if "newsletter-form" in html:
            fails.append("online worksheet page %s shows the newsletter sign-up (student page)" % url)
    # two hubs: /worksheets/ lists the maths skills, /worksheets/science/ the science ones (`subject: science`)
    data = os.path.join(ROOT, "data", "worksheets.yaml")
    if os.path.exists(data):
        listed = (yaml.safe_load(open(data, encoding="utf-8")) or {}).get("skills") or []
        hubs = {"maths": "/worksheets/", "science": "/worksheets/science/"}
        hub_html = {}
        for subj, hu in hubs.items():
            f = os.path.join(pub, hu.strip("/"), "index.html")
            hub_html[subj] = open(f, encoding="utf-8").read() if os.path.exists(f) else ""
            if not hub_html[subj] and (subj == "maths" or any((s.get("subject") or "maths") == subj for s in listed)):
                fails.append("%s hub is not built" % hu)
        for sk in listed:
            subj = sk.get("subject") or "maths"
            if subj not in hubs:
                fails.append("data/worksheets.yaml: %s has subject %r (maths or science)" % (sk.get("id"), subj))
                continue
            if sk.get("status") == "live":
                if not sk.get("url") or ('href="%s"' % sk["url"]) not in hub_html[subj]:
                    fails.append("%s hub does not link live skill %s" % (hubs[subj], sk.get("id")))
            elif sk.get("url"):
                fails.append("data/worksheets.yaml: %s is not live but has a url (coming-soon items must not link)" % sk.get("id"))
    for f in glob.glob(os.path.join(pub, "**", "*"), recursive=True):
        if not f.endswith((".html", ".js", ".xml", ".json")) or os.sep + "pagefind" + os.sep in f:
            continue
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        text = open(f, encoding="utf-8", errors="ignore").read()
        m = AD_CODE.search(text) or (re.search(r"data-ad-slot", text) if f.endswith(".html") else None)
        if not m:
            continue
        own = rel[: -len("index.html")] if rel.endswith("/index.html") else rel
        teacher_ws = own.startswith("/worksheets/") and own not in online
        if not ads_on:
            fails.append("%s has ad code or an ad slot (%s) but params.ads_enabled is false" % (rel, m.group(0)))
        elif not teacher_ws:
            fails.append("%s has ad code (%s): ads are allowed only on teacher-facing /worksheets/ pages" % (rel, m.group(0)))
    return fails


# ── 17. sign-up forms, the free sample pack and the shop ─────────────────────
FORM_RE = re.compile(r"<form\b([^>]*)>(.*?)</form>", re.S | re.I)
PRICE_RE = re.compile(r"(?:US\$|A\$|C\$|\$|£|€)\s?\d|\b\d+(?:\.\d\d)?\s?(?:USD|GBP|EUR)\b")


def _attr(tag, name):
    m = re.search(r'\b%s="([^"]*)"' % name, tag)
    return m.group(1) if m else None


def _forms(html):
    """[(attrs, tags, hidden_tags)] for every form posting to Buttondown (tags include data-tag)."""
    out = []
    for m in FORM_RE.finditer(html):
        attrs, inner = m.group(1), m.group(2)
        if "buttondown" not in (_attr(attrs, "action") or ""):
            continue
        hidden = [_attr(t, "value") for t in re.findall(r"<input\b[^>]*>", inner) if _attr(t, "name") == "tag"]
        tags = hidden + ([_attr(attrs, "data-tag")] if _attr(attrs, "data-tag") else [])
        out.append((attrs, list(dict.fromkeys(tags)), hidden))
    return out


def _forms_compat(html):
    return [(a, t) for a, t, _h in _forms(html)]



def _main_text(html):
    m = re.search(r"<main\b[^>]*>(.*?)</main>", html, re.S | re.I)
    return re.sub(r"\s+", " ", visible(m.group(1) if m else html))


def check_offers(pub, sitemap_locs, root=None):
    root = root or ROOT
    fails = []
    path = os.path.join(root, "data", "shop.yaml")
    if not os.path.exists(path):
        return fails
    shop = yaml.safe_load(open(path, encoding="utf-8")) or {}
    endpoint = shop.get("buttondown", "")
    sp = shop.get("sample_pack") or {}
    packs = shop.get("packs") or []
    known = {sp.get("tag")} | {p.get("tag") for p in packs} | set(shop.get("other_tags") or [])
    known.discard(None)
    selling = [p for p in packs if p.get("status") == "live" and p.get("price")]
    for p in packs:
        if p.get("status") == "live" and not (p.get("price") and p.get("buy_url")):
            fails.append("data/shop.yaml: pack %s is live without both price and buy_url" % p.get("id"))
        if p.get("status") != "live" and (p.get("price") or p.get("buy_url")):
            fails.append("data/shop.yaml: pack %s is not live but has a price or buy_url (/shop/ must not sell it yet)" % p.get("id"))

    def page(url):
        f = os.path.join(pub, url.strip("/"), "index.html") if url.endswith("/") else os.path.join(pub, url.strip("/"))
        return open(f, encoding="utf-8").read() if os.path.exists(f) else None

    # every Buttondown form in the build
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        html = open(f, encoding="utf-8", errors="ignore").read()
        if "buttondown" not in html:
            continue
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        offer_forms = 0
        for attrs, tags, hidden in _forms(html):
            if hidden and not shop.get("tags_enabled"):
                fails.append("%s: a Buttondown form sends a hidden tag, but data/shop.yaml tags_enabled is false (tags need a paid Buttondown plan; the field could make sign-ups fail)" % rel)
            if _attr(attrs, "action") != endpoint:
                fails.append("%s: a Buttondown form posts to %s, not %s" % (rel, _attr(attrs, "action"), endpoint))
            if (_attr(attrs, "method") or "").lower() != "post":
                fails.append("%s: a Buttondown form does not use method=\"post\"" % rel)
            for t in tags:
                if t not in known:
                    fails.append("%s: a Buttondown form has unknown tag %r (add it to data/shop.yaml)" % (rel, t))
            if any(t != "rubric-pack" for t in tags) and tags:
                offer_forms += 1
        if offer_forms and html.count('class="wso-privacy"') < offer_forms:
            fails.append("%s: a sample-pack or waitlist form has no privacy note (.wso-privacy) under it" % rel)

    # the free sample pack
    file_url = sp.get("file")
    offer_pages = ["/worksheets/"]
    if file_url:
        if not os.path.exists(os.path.join(pub, file_url.strip("/"))):
            fails.append("sample pack %s is not in the build" % file_url)
        try:
            import gen_sample_pack
            if os.path.abspath(root) == os.path.abspath(ROOT):
                fails.extend(gen_sample_pack.check(root))
        except ImportError:  # pragma: no cover
            fails.append("tools/gen_sample_pack.py is missing")
        offer_pages[:] = ["/worksheets/"]
        # the starter pack is algebra: the maths hub and maths skill pages offer it, science pages do not
        try:
            sci = {s.get("id") for s in (yaml.safe_load(open(os.path.join(root, "data", "worksheets.yaml"), encoding="utf-8")) or {}).get("skills") or []
                   if s.get("subject") == "science"}
        except OSError:
            sci = set()
        for md in glob.glob(os.path.join(root, "content", "worksheets", "**", "*.md"), recursive=True):
            fm = front_matter(md)
            if fm.get("skill") and fm.get("url") and fm.get("layout") != "online" and fm.get("skill") not in sci:
                offer_pages.append("/" + str(fm["url"]).strip("/") + "/")
        for url in offer_pages:
            html = page(url)
            if html is None:
                continue
            if not any(sp.get("tag") in tags for _, tags in _forms_compat(html)):
                fails.append("%s does not offer the sample pack with a Buttondown form tagged %r" % (url, sp.get("tag")))
            if not re.search(r'<a\b[^>]*href="%s"[^>]*>\s*Download without signing up' % re.escape(file_url), html):
                fails.append("%s has no plain \"Download without signing up\" link to %s (the email must stay optional)" % (url, file_url))
    thanks = sp.get("thanks_url")
    if thanks:
        html = page(thanks)
        if html is None:
            fails.append("sample pack thanks page %s is not built" % thanks)
        else:
            if not re.search(r'<meta name="robots" content="noindex', html):
                fails.append("thanks page %s must be noindex" % thanks)
            if thanks in sitemap_locs:
                fails.append("thanks page %s is in sitemap.xml" % thanks)
            if file_url and ('href="%s"' % file_url) not in html:
                fails.append("thanks page %s does not link the sample pack %s" % (thanks, file_url))
            mm = re.search(r"<main\b[^>]*>(.*?)</main>", html, re.S | re.I)
            if "<form" in (mm.group(1) if mm else html):
                fails.append("thanks page %s has a form (it is the end of the sign-up)" % thanks)
            if "data-ad-slot" in html or AD_CODE.search(html):
                fails.append("thanks page %s has an ad slot or ad code" % thanks)

    # the shop
    shop_html = page("/shop/")
    if packs and shop_html is None:
        fails.append("/shop/ is not built")
    if shop_html is not None:
        forms = _forms_compat(shop_html)
        text = _main_text(shop_html)
        for p in packs:
            if p.get("status") == "live":
                continue
            if not any(p.get("tag") in tags for _, tags in forms):
                fails.append("/shop/: no waitlist form tagged %r for %s" % (p.get("tag"), p.get("id")))
            if p.get("available") and ("coming %s" % p["available"]).lower() not in text.lower():
                fails.append("/shop/: %s does not say \"Coming %s\"" % (p.get("id"), p.get("available")))
        if not selling:
            m = PRICE_RE.search(text) or re.search(r"\bBuy\b", text, re.I)
            if m:
                fails.append("/shop/ shows %r but no pack has status live and a price in data/shop.yaml" % m.group(0))
    if not selling:
        for md in glob.glob(os.path.join(root, "content", "worksheets", "**", "*.md"), recursive=True):
            fm = front_matter(md)
            if not fm.get("paid_pack_url") or not fm.get("url"):
                continue
            html = page("/" + str(fm["url"]).strip("/") + "/") or ""
            m = re.search(r'<aside class="ws-pack".*?</aside>', html, re.S)
            box = re.sub(r"\s+", " ", visible(m.group(0))) if m else ""
            hit = PRICE_RE.search(box) or re.search(r"\bBuy\b", box, re.I)
            if hit:
                fails.append("%s: the pack box says %r but no pack is on sale (label it \"Join the waitlist\")" % (fm["url"], hit.group(0)))

    # unit pages (/sequences/<unit>/, layouts/sequences/unit.html): the paid-pack preview box is as honest as the
    # generator pack boxes: no price or "Buy" while nothing is on sale, and a waitlist form tagged for a waitlist pack
    waitlist_tags = {p.get("tag") for p in packs if p.get("status") != "live"}
    unit_pages = []
    for f in sorted(glob.glob(os.path.join(pub, "sequences", "*", "index.html"))):
        html = open(f, encoding="utf-8").read()
        rel = "/" + os.path.relpath(os.path.dirname(f), pub).replace(os.sep, "/") + "/"
        for m in re.finditer(r'<aside class="au-pack"[^>]*>.*?</aside>', html, re.S):
            unit_pages.append(rel)
            if selling:
                continue
            box = re.sub(r"\s+", " ", visible(m.group(0)))
            hit = PRICE_RE.search(box) or re.search(r"\bBuy\b", box, re.I)
            if hit:
                fails.append("%s: the unit's pack preview says %r but no pack is on sale (label it \"Join the waitlist\")" % (rel, hit.group(0)))
            if not any(t in waitlist_tags for _, tags in _forms_compat(m.group(0)) for t in tags):
                fails.append("%s: the unit's pack preview has no waitlist form tagged for a pack in data/shop.yaml" % rel)

    # no third-party scripts where people type their email
    for url in sorted(set(offer_pages + ["/shop/"] + ([thanks] if thanks else []) + unit_pages)):
        html = page(url) or ""
        for src in re.findall(r'<script\b[^>]*\bsrc="(https?:)?//([^"/]+)', html):
            fails.append("%s loads a third-party script from %s (sign-up pages load first-party scripts only)" % (url, src[1]))
    return fails


def check_pack_pages(pub):
    """Pages with summary_card open on the card, its diagram has a replay button, the full page is
    folded in <details id="full-pack"> and still in the HTML (every ## heading of the source is
    inside it, so search engines and find-in-page still see it), the Word download is shown when
    pack_docx exists and links a built file. Pages without summary_card keep the old layout."""
    out = []
    for md in sorted(glob.glob(os.path.join(ROOT, "content", "resources", "*.md"))):
        slug = os.path.basename(md)[:-3]
        if slug == "_index":
            continue
        text = open(md, encoding="utf-8").read()
        fm = front_matter(md)
        url = "/" + str(fm["url"]).strip("/") + "/" if fm.get("url") else "/resources/%s/" % slug
        page = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(page):
            continue
        html = open(page, encoding="utf-8").read()
        if not fm.get("summary_card"):
            if "data-pack-summary" in html or 'id="full-pack"' in html:
                out.append("%s has no summary_card but shows the pack summary layout" % slug)
            continue
        if "data-pack-summary" not in html:
            out.append("%s has summary_card but no summary card in the built page" % slug)
            continue
        scan = _PackScan()
        scan.feed(html)
        if not scan.found or not scan.closed:
            out.append("%s: the full pack <details id=\"full-pack\"> is missing or never closed" % slug)
            continue
        if not scan.content_inside or scan.content_outside:
            out.append("%s: the page content (.resource-content) is not inside the folded full pack (unbalanced HTML in the page?)" % slug)
        if scan.h1 != 1:
            out.append("%s: %d <h1> elements on a pack page (the card's title must be the only one)" % (slug, scan.h1))
        inside = re.sub(r"\s+", " ", " ".join(scan.text))
        _, body, _, _ = split_front_matter(text)
        for h in re.findall(r"^##\s+(.+?)\s*#*\s*$", body, re.M):
            h = re.sub(r"[*_`]|\\\\?\(|\\\\?\)", "", h).strip()
            h = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", h)
            if h and re.sub(r"\s+", " ", h) not in inside:
                out.append("%s: heading '%s' is not inside the folded full pack" % (slug, h[:60]))
        if not re.search(r"<div class=\"pv [^\"]*\" data-pv>.*?<svg.*?data-pv-replay", html, re.S):
            out.append("%s: the pack diagram (data-pv svg with a replay button) is missing" % slug)
        if "/css/pack.css" not in html or "/js/pack.js" not in html:
            out.append("%s: pack.css / pack.js not loaded" % slug)
        docx = fm.get("pack_docx")
        m = re.search(r'class="pk-btn pk-btn--dl" href="([^"]+)"', html)
        if docx and os.path.exists(os.path.join(ROOT, "static", str(docx).lstrip("/"))) and not m:
            out.append("%s: pack_docx exists but the Download pack button is missing" % slug)
        if m and not os.path.exists(os.path.join(pub, m.group(1).lstrip("/"))):
            out.append("%s: Download pack links %s, which is not in the build" % (slug, m.group(1)))
    return out


# ── 18. "Assess it" panel on every virtual lab ──────────────────────────────
LAB_ASSESS = re.compile(r'<section class="lab-assess"[^>]*\bdata-lab-assess\b[^>]*>(.*?)</section>', re.S)


def _built_target(pub, u):
    """True when the site-relative URL u (no query or fragment) is a file in the build."""
    path = os.path.join(pub, u.lstrip("/"))
    return os.path.isfile(path) or os.path.isfile(os.path.join(path, "index.html"))


def search_index_urls(idx_path):
    """URLs in the site search index (layouts/index.json): the compact v2 format {"v":2,"p":[[title, url, ...]]},
    or the older list of {"url": ...} objects."""
    if not os.path.exists(idx_path):
        return set()
    data = json.load(open(idx_path, encoding="utf-8"))
    if isinstance(data, dict):
        return {row[1] for row in data.get("p", [])}
    return {e.get("url") for e in data}


def check_review(pub, locs, idx_urls, feeds, root=None):
    """/review/: hidden like a shell, and it lists exactly the pages waiting for owner review."""
    import review_status
    out, url = [], "/review/"
    page = os.path.join(pub, "review", "index.html")
    if not os.path.exists(page):
        return ["review queue: /review/ is not built (content/pages/review.md, layouts/pages/review.html)"]
    html = open(page, encoding="utf-8").read()
    if not re.search(r'<meta name="robots" content="noindex', html):
        out.append("review queue: /review/ lacks the robots noindex meta")
    if "data-pagefind-body" in html:
        out.append("review queue: /review/ is marked data-pagefind-body (Pagefind would index it)")
    if url in locs:
        out.append("review queue: /review/ is in sitemap.xml")
    if url in idx_urls:
        out.append("review queue: /review/ is in index.json (search)")
    for f, links in feeds.items():
        if url in links:
            out.append("review queue: /review/ is in feed %s" % f)
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        if os.path.abspath(f) == os.path.abspath(page):
            continue
        if re.search(r'href="(?:https?://learnlattice\.org)?/review/?["#?]', open(f, encoding="utf-8").read()):
            out.append("review queue: %s links to the private /review/ page" % os.path.relpath(f, pub))
    built = re.findall(r'data-review-src="([^"]+)" data-review-group="([^"]+)"', html)
    srcs = [b[0] for b in built]
    for s_ in sorted({x for x in srcs if srcs.count(x) > 1}):
        out.append("review queue: %s is listed more than once" % s_)
    pending, approved = review_status.queue(with_git=False)
    # "Checked by Corey" (partials/checked-by.html) is a promise: on every approved page, and on no other page.
    label = sum("data-checked-by" in open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True))
    if label != len(approved):
        out.append("review queue: %d page(s) approved, but %d show the Checked by Corey line (add partials/checked-by.html to "
                   "that page's layout; it must never show on a page that is not approved)" % (len(approved), label))
    want = {p["path"]: p["group"] for p in pending}
    got = dict(built)
    for pth in sorted(set(want) - set(got)):
        out.append("review queue: %s has owner_review: true but is not on /review/ (a shell or build.list never page?)" % pth)
    for pth in sorted(set(got) - set(want)):
        out.append("review queue: /review/ lists %s, which is not waiting for review" % pth)
    for pth in sorted(set(want) & set(got)):
        if want[pth] != got[pth]:
            out.append("review queue: %s is in group %s on /review/ but %s in tools/review_status.py (keep partials/review-group.html and group_of() in step)" % (pth, got[pth], want[pth]))
    m = re.search(r'data-pending="(\d+)"', html)
    if not m or int(m.group(1)) != len(want):
        out.append("review queue: /review/ counts %s waiting, the source has %d" % (m.group(1) if m else "?", len(want)))
    return out


def check_listings(pub):
    """20. /resources/ (the one Find page) and the grade pages link everything they stand for."""
    fails = []
    home = os.path.join(pub, "resources", "index.html")
    if not os.path.exists(home):
        return ["/resources/ is not built"]
    html = open(home, encoding="utf-8").read()
    if "data-fd " not in html:
        return ["/resources/ lacks its data-fd root (layouts/resources/list.html)"]
    try:
        rows = json.load(open(os.path.join(pub, "index.json"), encoding="utf-8"))["p"]
    except (OSError, ValueError, KeyError) as e:
        return ["/index.json (the site index behind /resources/ and the grade pages) does not load: %s" % e]

    def lacks(html, urls):
        return [u for u in urls if 'href="%s"' % u not in html and "href=%s " % u not in html and "href=%s>" % u not in html]
    tasks = [r for r in rows if r[1].startswith("/resources/") and r[1] != "/resources/"]
    missing = lacks(html[html.find('id="a-z"'):], [r[1] for r in tasks])
    if missing:
        fails.append("%d resource(s) are not in the A to Z list on /resources/ (no link without JavaScript), e.g. %s" % (
            len(missing), ", ".join(missing[:3])))
    # grade pages: the closed lists link every task, lab and worksheet generator the index gives that grade
    for f in sorted(glob.glob(os.path.join(pub, "year-levels", "grade-*", "index.html"))):
        g = os.path.basename(os.path.dirname(f)).split("-")[1]
        page = open(f, encoding="utf-8").read()
        want = [r[1] for r in tasks + [r for r in rows if r[2] in ("Virtual lab", "Worksheet generator")] if g in r[4].split("|")]
        missing = lacks(page, want)
        if missing:
            fails.append("/year-levels/grade-%s/ does not link %d of its %d resources, e.g. %s" % (g, len(missing), len(want), ", ".join(missing[:3])))
    # maths hub: the JSON behind "Show all" holds every task the hub counts
    mh = os.path.join(pub, "subjects", "mathematics", "index.html")
    if os.path.exists(mh):
        h = open(mh, encoding="utf-8").read()
        ms = re.search(r'data-mh-src="([^"]+)"', h)
        n = re.search(r'mh-stat s1"><b>(\d+)</b>', h)
        if ms and n:
            try:
                cards = json.load(open(os.path.join(pub, ms.group(1).lstrip("/")), encoding="utf-8"))["cards"]
                if len(cards) != int(n.group(1)):
                    fails.append("maths hub counts %s tasks but %s holds %d cards" % (n.group(1), ms.group(1), len(cards)))
            except (OSError, ValueError, KeyError) as e:
                fails.append("maths hub JSON %s does not load: %s" % (ms.group(1), e))
    # subject pages on the shelf layout: the pool behind filters, search and "See all" holds every item the tiles count
    for subj in ("mathematics", "science"):
        f = os.path.join(pub, "subjects", subj, "index.html")
        if not os.path.exists(f):
            continue
        h = open(f, encoding="utf-8").read()
        sp = re.search(r'data-sp-src="([^"]+)"', h)
        if sp:
            tiles = [int(n) for n in re.findall(r'<em class="sp-tile-n" data-sp-n>(\d+) resources</em>', h)]
            try:
                items = json.load(open(os.path.join(pub, sp.group(1).lstrip("/")), encoding="utf-8"))["items"]
                if not items or len(items) != sum(tiles):
                    fails.append("%s page tiles count %d items but %s holds %d" % (subj, sum(tiles), sp.group(1), len(items)))
            except (OSError, ValueError, KeyError) as e:
                fails.append("%s page pool %s does not load: %s" % (subj, sp.group(1), e))
    return fails


def check_lab_assess(pub, root=None):
    """Each content/labs/<slug>.md page shows the Assess-it panel (partials/lab-assess.html) with at least
    one link to a page in the build (a task, or the science task bank when the lab has no task yet), and
    every link in the panel resolves."""
    out = []
    root = root or ROOT
    for md in sorted(glob.glob(os.path.join(root, "content", "labs", "*.md"))):
        slug = os.path.basename(md)[:-3]
        if slug == "_index":
            continue
        fm = front_matter(md)
        if fm.get("draft") or fm.get("layout"):
            continue
        page = os.path.join(pub, "labs", slug, "index.html")
        if not os.path.exists(page):
            out.append("lab %s: /labs/%s/ is not in the build" % (slug, slug))
            continue
        m = LAB_ASSESS.search(open(page, encoding="utf-8").read())
        if not m:
            out.append("lab %s has no Assess-it panel (section.lab-assess data-lab-assess)" % slug)
            continue
        links = [re.sub(r"[?#].*$", "", h) for h in re.findall(r'href="(?:https?://learnlattice\.org)?(/[^"]*)"', m.group(1))]
        good = [u for u in links if u and _built_target(pub, u)]
        for u in links:
            if u and not _built_target(pub, u):
                out.append("lab %s: Assess-it panel links %s, which is not in the build" % (slug, u))
        if not good:
            out.append("lab %s: Assess-it panel has no link to a real page (a task or the science task bank)" % slug)
    return out


EAL_PANEL = re.compile(r'<aside class="eal-panel"[^>]*id="eal-support".*?</aside>', re.S)
EAL_JSON = re.compile(r'<script type="application/json" id="eal-glossary">(.*?)</script>', re.S)
EAL_LANGS = ("off", "zh_hans", "zh_hant", "ko", "ja")


def check_eal(pub, root=None, data_dir=None):
    """Rule 22: pages with eal_unit data show the Language support panel and a valid glossary; other pages none."""
    out = []
    root = root or ROOT
    data_dir = data_dir or os.path.join(root, "data", "eal")
    tiers = {}
    for tf in glob.glob(os.path.join(data_dir, "terms", "*.yaml")):
        for t in yaml.safe_load(open(tf, encoding="utf-8")) or []:
            if isinstance(t, dict) and t.get("id"):
                try:
                    tiers[str(t["id"])] = int(t.get("tier") or 0)
                except (TypeError, ValueError):
                    pass
    want = {}
    for md in glob.glob(os.path.join(root, "content", "**", "*.md"), recursive=True):
        fm = front_matter(md)
        if not (fm.get("eal_unit") or fm.get("eal_units")) or fm.get("draft"):
            continue
        if fm.get("type") == "eal" and fm.get("layout") == "unit":
            # the /eal/<unit>/ word pages are the glossary itself (checked by rule 21)
            continue
        ids = ([fm["eal_unit"]] if isinstance(fm.get("eal_unit"), str) else []) + [u for u in (fm.get("eal_units") or []) if isinstance(u, str)]
        has = [u for u in ids if os.path.exists(os.path.join(data_dir, "terms", u + ".yaml"))]
        try:
            url = Page(root, md).url()
        except Exception:  # noqa: BLE001
            continue
        want[url] = (ids, has)
    for url, (ids, has) in sorted(want.items()):
        page = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(page):
            out.append("eal %s: page not in the build" % url)
            continue
        html = open(page, encoding="utf-8").read()
        panel, js = EAL_PANEL.search(html), EAL_JSON.search(html)
        if not has:
            if panel or js or "/js/eal-tips.js" in html:
                out.append("eal %s: no data/eal/terms file for %s, so it must show no panel and load no EAL script" % (url, ", ".join(ids)))
            continue
        if not panel:
            out.append("eal %s (eal_unit %s): no Language support panel (aside.eal-panel#eal-support)" % (url, ", ".join(has)))
        else:
            sw = re.search(r'<div class="eal-switch" data-eal-switch role="group" aria-label="[^"]+">(.*?)</div>', panel.group(0), re.S)
            langs = re.findall(r'<button type="button" data-lang="([a-z_]+)"[^>]*aria-pressed="(?:true|false)"', sw.group(1)) if sw else []
            if tuple(langs) != EAL_LANGS:
                out.append("eal %s: home-language switch must offer %s with aria-pressed (found %s)" % (url, ", ".join(EAL_LANGS), langs or "none"))
            elif sw.group(1).count(' lang="') < 4:
                out.append("eal %s: the four home-language options need lang attributes" % url)
        for asset in ("/js/eal-lang.js", "/js/eal-tips.js", "/css/eal-lang.css"):
            if asset not in html:
                out.append("eal %s: %s is not loaded" % (url, asset))
        if not js:
            out.append("eal %s: no glossary JSON (script#eal-glossary)" % url)
            continue
        try:
            g = json.loads(js.group(1))
        except ValueError as e:
            out.append("eal %s: glossary JSON does not parse (%s)" % (url, e))
            continue
        if not isinstance(g, dict) or not isinstance(g.get("s"), str) or not g.get("s"):
            out.append("eal %s: glossary JSON needs a content scope selector (s)" % url)
            continue
        entries = g.get("t")
        if not isinstance(entries, list) or not entries or not all(isinstance(e, str) and "|" in e for e in entries):
            out.append("eal %s: glossary JSON needs a non-empty list t of \"id|term|forms\" entries" % url)
            continue
        tids = [e.split("|")[0] for e in entries]
        n, k = g.get("n"), g.get("k", [])
        if not isinstance(n, int) or not 1 <= n <= 12:
            out.append("eal %s: glossary JSON must cap underlines at 12 or fewer (n), found %r" % (url, n))
        if not isinstance(k, list) or [i for i in k if i not in tids]:
            out.append("eal %s: glossary JSON k (tier-2 ids) must be a list of listed ids" % url)
        tier1 = [i for i in tids if tiers.get(i) == 1]
        if tier1:
            out.append("eal %s: tier-1 general words are underlined in body text: %s (only tier 2 and 3)" % (url, ", ".join(tier1[:8])))
        wrong2 = [i for i in tids if (tiers.get(i) == 2) != (i in (k if isinstance(k, list) else []))]
        if wrong2:
            out.append("eal %s: k must list exactly the tier-2 words (check %s)" % (url, ", ".join(wrong2[:8])))
        chips = re.findall(r'data-eal-chip="([^"]+)"', panel.group(0)) if panel else []
        if [c for c in chips if c not in tids]:
            out.append("eal %s: key-word chips %s are missing from the glossary JSON" % (url, ", ".join(c for c in chips if c not in tids)))
        u = g.get("u")
        target = os.path.join(pub, str(u).lstrip("/")) if isinstance(u, str) and u.startswith("/") else None
        if not target or not os.path.exists(target):
            out.append("eal %s: word details file %r is not in the build" % (url, u))
            continue
        try:
            d = json.load(open(target, encoding="utf-8"))
        except ValueError as e:
            out.append("eal %s: word details %s do not parse (%s)" % (url, u, e))
            continue
        words = d.get("w") if isinstance(d, dict) else None
        if not isinstance(words, dict):
            out.append("eal %s: word details %s have no w map" % (url, u))
            continue
        missing = [i for i in tids if not (isinstance(words.get(i), dict) and words[i].get("t") and words[i].get("d"))]
        if missing:
            out.append("eal %s: word details %s lack term/definition for %s" % (url, u, ", ".join(missing[:8])))
    # nothing EAL on any other built page
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        url = rel[: -len("index.html")] if rel.endswith("/index.html") else rel
        if url in want:
            continue
        with open(f, encoding="utf-8", errors="replace") as fh:
            html = fh.read()
        if 'id="eal-glossary"' in html or "/js/eal-tips.js" in html:
            out.append("eal %s: loads the word tooltips but has no eal_unit" % url)
    return out


def check_qranges(html):
    ranges = [(int(a), int(b)) for a, b in re.findall(r"qRange:\[(\d+),(\d+)\]", html)]
    if not ranges:
        return None
    m = re.search(r"QUESTIONS\s*=\s*\[", html)
    if not m:
        return "has qRange stages but no QUESTIONS array"
    n = count_array_items(html, m.end() - 1)
    expect = 0
    for a, b in ranges:
        if a != expect or b < a:
            return "stage qRange [%d,%d] should start at %d (ranges must be contiguous)" % (a, b, expect)
        expect = b + 1
    if expect != n:
        return "stages cover questions 0-%d but there are %d questions (last index %d)" % (expect - 1, n, n - 1)
    return None


QUOTED_PATH = re.compile(r'''["'`](/(?:resources|blog|labs|understand|worked-examples|interactives|games|subjects|assessment|key-concepts|global-contexts|tags|resource-types|year-levels|sequences)/[A-Za-z0-9._/-]*)["'`]''')


def check_quoted_paths(pub, params):
    fails = []
    retired = {r.rstrip("/") for r in params.get("retired_urls", [])}
    redirects = {k.rstrip("/") for k in redirect_sources(ROOT)}
    for f in glob.glob(os.path.join(pub, "**", "*"), recursive=True):
        if not f.endswith((".html", ".js", ".json")) or os.sep + "pagefind" + os.sep in f:
            continue
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        text = open(f, encoding="utf-8", errors="ignore").read()
        for u in sorted(set(QUOTED_PATH.findall(text))):
            if u.endswith("/") and u.count("/") <= 2:
                continue  # a bare prefix such as "/resources/" used to build URLs in code
            key = u.rstrip("/")
            if key in retired:
                fails.append("%s holds a link to retired URL %s (in a script or data)" % (rel, u))
            elif key in redirects:
                fails.append("%s holds a link to %s, a redirect source (in a script or data): link the target" % (rel, u))
            elif not built(pub, u):
                fails.append("%s holds a link to %s (in a script or data), which does not exist in the build" % (rel, u))
    return fails


def resource_links(html):
    body = re.sub(r"<(nav|header|footer)\b.*?</\1>", " ", html, flags=re.S | re.I)
    return set(re.findall(r'href="(/resources/[^"/#?]+/)"', body))


def content_links(html):
    body = re.sub(r"<(nav|header|footer)\b.*?</\1>", " ", html, flags=re.S | re.I)
    return set(re.findall(r'href="(/(?:resources|blog|labs|understand)/[^"#?]+/)"', body))


def term_slug(term):
    """Hugo's path for a term: lower case, punctuation dropped, spaces to hyphens."""
    return re.sub(r"[^\w\s-]", "", str(term).lower()).replace(" ", "-")


def term_counts(retired):
    keys = {"resource_types": "resource-types", "key-concepts": "key-concepts", "global-contexts": "global-contexts",
            "tags": "tags", "subjects": "subjects"}
    out = {}
    for md in glob.glob(os.path.join(ROOT, "content", "**", "*.md"), recursive=True):
        if os.path.basename(md) == "_index.md":
            continue
        fm = front_matter(md)
        if not fm or fm.get("shell") or fm.get("noindex") or fm.get("draft"):
            continue
        rel = os.path.relpath(md, os.path.join(ROOT, "content"))[:-3]
        if "/resources/%s/" % os.path.basename(rel) in retired:
            continue
        for k, tax in keys.items():
            vals = fm.get(k) or []
            for v in (vals if isinstance(vals, list) else [vals]):
                out[(tax, term_slug(v))] = out.get((tax, term_slug(v)), 0) + 1
    return out


# Old layouts (the rollback of each subject page): markup the old page must keep. A page on the shelf layout is
# checked by check_subject_page instead.
OLD_LAYOUT_MARKS = {
    "mathematics": ("data-mh-browser", 'data-f="grade"', 'data-f="crit"', 'data-f="type"', 'data-f="topic"', 'id="assessment"', 'id="worked-examples"'),
    "science": ("subj-labs-wrap", 'id="worksheets"', 'href="/labs/"', 'href="/worksheets/science/"'),
}


def subject_shelf_conf(key, root=None):
    """(topics [(key, [old keys])], start: has Start here picks, anchors the page must keep) for a subject in
    data/subject_topics.yaml and data/shelf_pages.yaml (anchors: each `hashes` fragment and each `anchors` id, plus
    #start when the subject has Start here picks)."""
    root = root or ROOT
    data = yaml.safe_load(open(os.path.join(root, "data", "subject_topics.yaml"), encoding="utf-8")) or {}
    try:
        pages = yaml.safe_load(open(os.path.join(root, "data", "shelf_pages.yaml"), encoding="utf-8")) or {}
    except OSError:
        pages = {}
    for s in data.get("subjects") or []:
        if s.get("key") == key:
            p = pages.get(key) or pages.get("mathematics") or {}
            start = bool(s.get("subject_featured"))
            anchors = list((p.get("hashes") or {}).keys()) + list(p.get("anchors") or []) + (["start"] if start else [])
            return [(t["key"], list(t.get("old_keys") or [])) for t in s.get("topics") or []], start, anchors
    return [], False, []


def maths_topics(root=None):
    """[(key, [old keys])] of the maths topics in data/subject_topics.yaml."""
    return subject_shelf_conf("mathematics", root)[0]


def check_subject_page(html, key, url, root=None):
    """A subject page (/subjects/mathematics/, /subjects/science/) on whichever layout it uses. Shelf layout
    (layouts/subjects/shelf-hub.html, data-sp-root): the head script that sets <html data-sp> before first paint, one
    shelf per topic (id shelf-<key>), never `hidden` in the HTML, each item at most once across the shelves, and the
    old links' anchors (data/shelf_pages.yaml `hashes` and `anchors`, #start when there are Start here picks, each topic
    key and old topic name). Old layout (the rollback): the old page's markup (OLD_LAYOUT_MARKS)."""
    out = []
    name = "%s page %s" % (key, url)
    if "data-sp-root" not in html:
        for f in OLD_LAYOUT_MARKS.get(key, ()):
            if f not in html:
                out.append("%s lacks %s" % (name, f))
        return out
    head = html.split("</head>", 1)[0]
    if 'setAttribute("data-sp"' not in head:
        out.append("%s: the head script that sets <html data-sp> before first paint is missing (partial shelf-hub/head.html)" % name)
    topics, _, anchors = subject_shelf_conf(key, root)
    tags = re.findall(r'<section class="sp-shelf\b[^>]*>', html)
    ids = [re.search(r'\sid="shelf-([^"]+)"', t) for t in tags]
    got = [m.group(1) for m in ids if m]
    if len(tags) != len(topics) or sorted(got) != sorted(k for k, _ in topics):
        out.append("%s has shelves %s, expected one per %s topic: %s" % (name, got, key, [k for k, _ in topics]))
    for t in tags:
        if re.search(r"\shidden\b", t):
            out.append("%s: a shelf is hidden in the HTML (%s): never `hidden`, the head CSS hides closed shelves" % (name, t[:80]))
    seen = {}
    for body in re.findall(r'<section class="sp-shelf\b.*?</section>', html, re.S):
        for u in re.findall(r'<a class="sp-c" href="([^"]+)"', body):
            seen[u] = seen.get(u, 0) + 1
    for u, n in sorted(seen.items()):
        if n > 1:
            out.append("%s shows %s %d times across the shelves (each item once)" % (name, u, n))
    page_ids = set(re.findall(r'\sid="([^"]+)"', html))
    for a in anchors + [x for k, old in topics for x in [k] + old]:
        if a not in page_ids:
            out.append("%s lacks the anchor #%s (old links land on it)" % (name, a))
    return out


def check_maths_page(html, root=None):
    """/subjects/mathematics/ on whichever layout it uses (check_subject_page)."""
    return check_subject_page(html, "mathematics", "/subjects/mathematics/", root)



# ── 9b. header and footer ────────────────────────────────────────────────────
HF_SAMPLES = ("/", "/subjects/mathematics/", "/labs/")
MAIN_NAV = re.compile(r'<nav\b[^>]*aria-label="?Main navigation"?[^>]*>(.*?)</nav>', re.S)
FOOTER = re.compile(r"<footer\b[^>]*>(.*?)</footer>", re.S)


def check_header_footer(pub, root=None):
    """9b. The header menu and the footer: config that renders, the six top links, no ?query links, Blog one step
    from the header, and a footer of five columns with no URL twice that links every topic page, /blog/ and /about/."""
    import tomllib
    root = root or ROOT
    fails = []
    cfg = tomllib.load(open(os.path.join(root, "hugo.toml"), "rb"))
    menu = [m.get("identifier") for m in (cfg.get("menu") or {}).get("main") or []]
    data = yaml.safe_load(open(os.path.join(root, "data", "subject_topics.yaml"), encoding="utf-8")) or {}
    topics = {t["key"]: t for s in data.get("subjects") or [] for t in s.get("topics") or []}
    for dd in (cfg.get("params") or {}).get("nav_dropdowns") or []:
        if dd.get("key") not in menu:
            fails.append("hugo.toml nav_dropdowns %r matches no [menu] main identifier: dead config, delete it" % dd.get("key"))
        for it in dd.get("items") or []:
            if it.get("topic") and it["topic"] not in topics:
                fails.append("hugo.toml nav_dropdowns %s: topic %r is not in data/subject_topics.yaml" % (dd.get("key"), it["topic"]))
            if not it.get("topic") and not (it.get("title") and it.get("url")):
                fails.append("hugo.toml nav_dropdowns %s: an item needs a topic, or a title and a url" % dd.get("key"))
    want = sorted({u for t in topics.values() if not t.get("bucket") for u in t.get("see_all") or []})
    for url in HF_SAMPLES:
        f = os.path.join(pub, url.strip("/"), "index.html")
        if not os.path.exists(f):
            continue
        html = open(f, encoding="utf-8").read()
        m = MAIN_NAV.search(html)
        if not m:
            fails.append("%s has no main navigation" % url)
            continue
        nav = m.group(1)
        tops = re.findall(r'<a\b[^>]*\bclass="?nav-link\b', nav)
        if len(tops) != len(menu):
            fails.append("%s: the header has %d top links, hugo.toml [menu] has %d" % (url, len(tops), len(menu)))
        hrefs = re.findall(r'href="?([^" >]+)', nav)
        q = sorted({h for h in hrefs if "?" in h and not h.startswith("/icons/")})
        if q:
            fails.append("%s: the header links query URLs %s (use a #fragment the page routes)" % (url, q))
        if "/blog/" not in hrefs:
            fails.append("%s: the header does not link /blog/ (Assessment menu, Plan)" % url)
        m = FOOTER.search(html)
        if not m:
            fails.append("%s has no footer" % url)
            continue
        foot = m.group(1)
        cols = len(re.findall(r'class="?footer-col"?[ >]', foot))
        if cols != 5:
            fails.append("%s: the footer has %d link columns, want 5" % (url, cols))
        links = re.findall(r'<a\b[^>]*href="?(/[^" >]*)', foot)
        dup = sorted({h for h in links if links.count(h) > 1})
        if dup:
            fails.append("%s: the footer links %s more than once" % (url, ", ".join(dup)))
        miss = [u for u in want + ["/blog/", "/about/"] if u not in links]
        if miss:
            fails.append("%s: the footer does not link %s" % (url, ", ".join(miss)))
    return fails

# ── 25. fragment links ───────────────────────────────────────────────────────
FRAG_HREF = re.compile(r'href="((?:https?://learnlattice\.org)?/[^"#]*|)#([^"]*)"')
FRAG_SKIP = ("", "top")


def _frag_html(text):
    """Markup a browser shows as elements: no <script>/<template> bodies (their href="#..." strings and ids are
    built at run time) and no comments."""
    text = re.sub(r"<(script|template)\b.*?</\1>", " ", text, flags=re.S | re.I)
    return re.sub(r"<!--.*?-->", " ", text, flags=re.S)


def check_fragments(pub):
    """25. Every internal link with a fragment (href="/page/#frag", "#frag", or an SVG sprite "/icons/x.svg#id") points
    at an id (or <a name>) that exists on the target, <details> contents included. Skipped: "#", "#top", text
    fragments (#:~:), targets that are not in the build (rule 10 reports those) and targets that route the hash in
    JavaScript and declare it with a `data-hash-routes` attribute (on <body> or a container: /students/help/#algebra
    opens a topic). Duplicate ids on a page are warnings. Returns (fails, warnings)."""
    from urllib.parse import unquote
    fails, warns, cache = [], [], {}

    def target_file(path):
        p = os.path.join(pub, path.lstrip("/"))
        for c in ((os.path.join(p, "index.html"),) if path.endswith("/") else (p, p + ".html", os.path.join(p, "index.html"))):
            if os.path.isfile(c):
                return c
        return None

    def info(f):
        if f not in cache:
            text = _frag_html(open(f, encoding="utf-8", errors="ignore").read())
            ids = re.findall(r'\sid="([^"]+)"', text) + re.findall(r"\sid='([^']+)'", text)
            names = re.findall(r'<a\s[^>]*\bname="([^"]+)"', text)
            cache[f] = (text, set(ids) | set(names), "data-hash-routes" in text, ids)
        return cache[f]

    pages = sorted(glob.glob(os.path.join(pub, "**", "*.html"), recursive=True))
    bad = {}
    for f in pages:
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        own = rel[: -len("index.html")] if rel.endswith("/index.html") else rel
        text, _, _, ids = info(f)
        dup = sorted({i for i in ids if ids.count(i) > 1}) if len(ids) != len(set(ids)) else []
        if dup:
            warns.append("%s has %d duplicate id(s): %s" % (own, len(dup), ", ".join(dup[:5])))
        for path, frag in set(FRAG_HREF.findall(text)):
            frag = unquote(frag.replace("&amp;", "&"))
            if frag in FRAG_SKIP or frag.startswith(":~:"):
                continue
            path = re.sub(r"^https?://learnlattice\.org", "", path).split("?", 1)[0]
            tf = target_file(path) if path else f
            if not tf:
                continue
            _, tids, routes, _ = info(tf)
            if routes or frag in tids:
                continue
            tgt = path or own
            bad.setdefault((tgt, frag), []).append(own)
    for (tgt, frag), froms in sorted(bad.items()):
        fails.append("%s links to %s#%s, but that page has no id \"%s\"%s" % (
            froms[0], tgt, frag, frag, " (and %d more pages)" % (len(froms) - 1) if len(froms) > 1 else ""))
    return fails, warns


def check_navigation(pub, params):
    fails = []
    retired = set(params.get("retired_urls", []))
    redirects = redirect_sources(ROOT)

    def page(url):
        f = os.path.join(pub, url.strip("/"), "index.html")
        return open(f, encoding="utf-8").read() if os.path.exists(f) else None

    # subject hubs
    for md in sorted(glob.glob(os.path.join(ROOT, "content", "subjects", "*", "_index.md"))):
        slug = os.path.basename(os.path.dirname(md))
        url = "/subjects/%s/" % slug
        html = page(url)
        if html is None:
            fails.append("subject hub %s does not render" % url)
            continue
        counts = [int(n) for n in re.findall(r'(?:subj-hero-count|subj-card-count|mh-stat s1|mh-stat)"?>\s*(?:<b>)?(\d+)', html)]
        if not resource_links(html) and not any(counts):
            fails.append("subject hub %s lists no resources" % url)
        m = re.search(r'subj-card-count">0 resources|subj-hero-count">0<', html)
        if m:
            fails.append("subject hub %s shows a zero count (%s)" % (url, m.group(0)))
    # maths and science pages: the shelf layout or (after a rollback) the old hub
    fails.extend(check_maths_page(page("/subjects/mathematics/") or ""))
    # science page: the shelf layout or (after a rollback) the old science hub
    fails.extend(check_subject_page(page("/subjects/science/") or "", "science", "/subjects/science/"))
    for b in ("number-sense", "fractions", "algebra", "geometry", "statistics"):
        html = page("/subjects/%s/" % b) or ""
        if "data-st" in html:  # the topic page design (layouts/subjects/shelf-topic.html): tools/check_shelf.py rule 14
            continue
        for f in ('data-f="crit"', 'data-f="type"', 'data-f="grade"'):
            if f not in html:
                fails.append("maths branch hub /subjects/%s/ lacks the %s filter" % (b, f))
        n = len(re.findall(r'<a class="mh-card ', html))
        if n == 0:
            fails.append("maths branch hub /subjects/%s/ lists no tasks" % b)
    # taxonomy terms: every term that has at least one visible, non-retired page must list it
    expected = term_counts(retired)
    for tax in ("resource-types", "key-concepts", "global-contexts", "year-levels", "tags", "subjects"):
        if not os.path.isdir(os.path.join(pub, tax)):
            fails.append("taxonomy /%s/ was not built" % tax)
            continue
        terms = [d for d in os.listdir(os.path.join(pub, tax)) if os.path.isdir(os.path.join(pub, tax, d))]
        if not terms:
            fails.append("taxonomy /%s/ has no term pages" % tax)
        for t in terms:
            if tax not in ("subjects", "year-levels") and not expected.get((tax, t)):
                continue  # only hidden or retired pages carry this term: nothing to list
            html = page("/%s/%s/" % (tax, t)) or ""
            if not content_links(html) and not (tax == "subjects" and re.search(r'subj-card-count">[1-9]', html)):
                fails.append("taxonomy term /%s/%s/ lists nothing (%d visible page(s) carry it)" % (tax, t, expected.get((tax, t), 0)))
    # sequences
    seq = page("/sequences/")
    if seq:
        for sec in re.findall(r'<ol class="mh-seq-steps">(.*?)</ol>', seq, re.S):
            if sec.count("<li>") < 4:
                fails.append("/sequences/ has a sequence with fewer than 4 steps")
    # site-wide: retired links, redirect sources, dead internal links, zero type counts, maths Related Games
    href = re.compile(r'(?:href|src)="(/[^"#?]*)')
    exists_cache = {}

    def exists(u):
        if u not in exists_cache:
            p = os.path.join(pub, u.lstrip("/"))
            exists_cache[u] = os.path.isfile(p) or os.path.isfile(os.path.join(p, "index.html")) or os.path.isfile(p + ".html")
        return exists_cache[u]

    retired_norm = {r if r.endswith(".html") else r.rstrip("/") + "/" for r in retired}
    for f in glob.glob(os.path.join(pub, "**", "*.html"), recursive=True):
        rel = "/" + os.path.relpath(f, pub).replace(os.sep, "/")
        own = rel[: -len("index.html")] if rel.endswith("/index.html") else rel
        if own in retired_norm:
            continue
        html = open(f, encoding="utf-8").read()
        for u in set(href.findall(html)):
            if u.startswith("//") or u.startswith(RUNTIME_PATHS):
                continue
            uu = u if (u.endswith("/") or "." in u.rsplit("/", 1)[-1]) else u + "/"
            if uu in retired_norm:
                fails.append("%s links to retired URL %s" % (own, uu))
            elif u in redirects or uu in redirects:
                fails.append("%s links to %s, which is a redirect (to %s): link the target" % (own, u, redirects.get(u) or redirects.get(uu)))
            elif not exists(u):
                fails.append("%s links to %s, which does not exist in the build" % (own, u))
        vis = visible(html)
        m = ZERO_COUNT.search(vis)
        if m and not own.startswith(("/blog/", "/resources/")):
            fails.append("%s shows a zero count: '%s' (a list filtering on a type came up empty)" % (own, m.group(0)))
        if own.startswith("/resources/") and "rs-related-games" in html and re.search(r'rs-subject[^>]*>MATHEMATICS<', html):
            fails.append("%s (maths) shows the Related Games strip" % own)
    return fails


if __name__ == "__main__":
    sys.exit(main(sys.argv))
