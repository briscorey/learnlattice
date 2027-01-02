#!/usr/bin/env python3
"""Performance budget for the built site: python3 tools/check_perf.py PUBLIC_DIR [-v]

Fails (exit 1) when a change makes pages slower in a way we have already fixed once:

 1. Byte budgets per page type (BUDGETS below): HTML, the CSS a page links (local files), the JS it loads
    up front (local <script src>; lazy-loaded modules not counted), and the inlined critical CSS.
 2. No render-blocking third-party CSS (<link rel=stylesheet href=https://...> outside <noscript>) and no
    third-party <script src> without async/defer. A preconnect only to an origin the page really uses.
 3. The pages each critical CSS file was sampled from inline it (<style data-critical>), and no page that
    inlines critical CSS has a render-blocking local stylesheet (they load CSS with preload + swap).
 4. Every <img> has width and height (no layout shift while images load).
 5. Every local /css/ and /js/ file is referenced with a version that cannot go stale: a fingerprinted
    file name (Hugo `fingerprint`) or ?v= equal to the first 10 hex of the file's SHA-256 (partial
    asset.html). /css/*, /js/*, /fonts/* are cached for a year as immutable (static/_headers), so a
    hand-typed ?v= that was not bumped serves the old file to returning visitors.
    The same holds for icon sprites under /icons/v/ (partial icon-href.html; immutable too), in pages and in
    static/js (a script that writes such a URL needs ?v= of that file; scripts that build icons from any id use
    the unversioned full sprite /icons/ink.svg instead). Pages copied from
    static/ (games, interactives...) are scanned as well: any quoted /css/ or /js/ URL in them (a <script src>, a
    <link>, or a URL built in a script such as e.src="/js/student-engine.js?v=...") needs the right ?v=, typed by
    hand there, so this rule is what catches a hash that was not updated after the file changed. /icons/v/ sprite
    URLs in those pages are checked the same way (tools/standalone.py writes all of these versions).
    Exceptions: tools/check_perf_allow.yaml (page path glob + asset + reason), reported when stale.
 6. Font preloads use exactly a URL that the page's CSS uses (otherwise the font downloads twice).
 7. assets/critical/*.css are up to date: the source hash in each header equals the hash of the CSS it
    was generated from (re-run python3 tools/gen_critical_css.py).
 8. static/_headers keeps the cache rules this relies on (a year, immutable, for versioned or fingerprinted paths).
 9. Listing pages (LISTING_PAGES: grade, subject, tag and other term pages...) list many resources, so
    they grow with the library. Past LISTING_WARN (85%) of their HTML budget a note names the page and its size;
    -v prints the headroom of the fullest ones. Keep their size independent of the number of resources: render a
    fixed number of cards and plain links for the rest (partials/find/panel.html draws cards from /index.json,
    see layouts/year-levels/term.html).
10. No Google Fonts anywhere in the build: no file (HTML, CSS, JS, JSON, XML, text) may mention
    fonts.googleapis.com or fonts.gstatic.com, including @import and pages copied from static/ (games,
    interactives). Every font is self-hosted from /fonts/ (static/css/fonts.css), so no player's IP address
    goes to Google and the pages load where Google is blocked.

Rules 1-4 and 6-9 skip pages copied verbatim from static/ (games, interactives...): they are not built by layouts.
"""
import fnmatch
import glob
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CRITICAL_DIR = os.path.join(ROOT, "assets", "critical")
STATIC_ROOT = os.path.join(ROOT, "static")  # pages that exist here are copied verbatim into the build
ALLOW_FILE = os.path.join(ROOT, "tools", "check_perf_allow.yaml")
KB = 1024
GF_RE = re.compile(r"fonts\.(?:googleapis|gstatic)\.com", re.I)
GF_EXTS = (".html", ".htm", ".css", ".js", ".mjs", ".json", ".xml", ".txt", ".svg", ".webmanifest")

# Budgets in bytes (raw, before Brotli). Set ~15-25% above the December 2026 optimised build; raise one
# only on purpose, in the same pull request as the change that needs it, and say why.
BUDGETS = {
    #              html (incl. inline critical)  css (linked)  js (upfront)  critical (inline)
    # home html raised 90 -> 112 KB (Dec 2026 homepage redesign: hero, four feature bands, the explore map and proof,
    # with 41 KB of inline critical CSS; the page is 26 KB gzipped; section CSS/JS load below the fold)
    # home/pack critical +1 KB (Dec 2026, audit batch 2: dark-mode and contrast rules for above-the-fold parts)
    # home css 360 -> 364 KB (Dec 2026, menu spec step 1: the one-line header, phone accordions, grouped Assessment
    # menu and five-column footer add 2.5 KB to the site bundle; the home page sat 4 bytes under 360 before it)
    "home":      dict(html=112 * KB, css=364 * KB, js=60 * KB, critical=33 * KB),
    "maths-hub": dict(html=230 * KB, css=390 * KB, js=60 * KB, critical=38 * KB),
    # shelf-hub = a subject page on the shelf layout (layouts/subjects/shelf-hub.html; /subjects/mathematics/ from Dec 2026).
    # Measured 2026-12-16 on the maths page: html 108 KB (76 KB of page + 32 KB inline critical CSS), css 341 KB,
    # js 77 KB (site scripts + shelf-core.js + shelf.js), critical 32 KB. Budgets ~15% above. The shelves render a
    # fixed preview (data/jobs.yaml preview.size per column; the rest is in the fingerprinted pool JSON), so the HTML
    # grows only with new topics or chips, not with each resource; 132 keeps it under the 85% listing note.
    # One type, two pages: /subjects/science/ joined it on 2026-12-16 (critical CSS sampled on both). Measured then
    # (with the science shelf data merged): maths html 112 KB, science 105 KB; critical about 35 KB inline.
    "shelf-hub": dict(html=132 * KB, css=390 * KB, js=90 * KB, critical=37 * KB),
    # shelf-topic = a topic page (layouts/subjects/shelf-topic.html), 11 pages from 2026-12-22. Every card of the topic is
    # in the HTML, so this one does grow with new resources (about 0.5 KB each; Biology, the largest, has 60).
    "shelf-topic": dict(html=132 * KB, css=390 * KB, js=90 * KB, critical=37 * KB),
    "resource":  dict(html=200 * KB, css=360 * KB, js=105 * KB, critical=51 * KB),
    # pack and lab critical raised 2026-12 (Dec 2026, geometry/statistics generator batch): regenerating critical CSS
    # brought in the EAL support panel and home-language switch (above the fold on desktop since EAL batch 2) and the
    # worksheet-generator band of the Mathematics menu (pack 72 -> 78 KB, html 200 -> 210 KB; lab 40 -> 46 KB)
    # Raised again 2026-12 for the ink + wash illustration system (art.css, art-ornaments.css, inline blog covers and
    # spot art, two-tone icon sprite): pack css 390 -> 400, html 210 -> 216; blog html 120 -> 136, css 370 -> 380,
    # critical 40 -> 43; lab html 90 -> 94; worksheet html 80 -> 88, css 430 -> 440.
    # Worksheet html 88 -> 92 KB (Dec 2026, generators hub shelves): the hub now carries a shelf tile with an inline
    # icon for each of the 26 generators (it replaced the A–Z list); only the hub is near the budget.
    # 92 -> 100 KB (Dec 2026, statistics + science batch): 29 maths generators on the hub and the Science menu's
    # generator band. About 36 KB of the hub is inline icon SVG (each icon twice: finder row + shelf tile); a shared
    # <symbol> sprite would save about 12 KB and is the next step if the hub grows again.
    # Lowered Dec 2026 (audit batch 4, PERF-12): critical extraction keeps hidden elements only near the fold, only the
    # @font-face rules the first screen uses, and no hover/focus-only selectors (largest inline: pack 72 -> 65 KB,
    # resource 51 -> 49, home 33 -> 31, maths-hub 38 -> 36, blog 35 -> 32, lab 38 -> 34 KB). pack html 216 -> 205 follows. eal (EAL units)
    # and games (games index) got critical CSS in the same batch (PERF-06/07). Lab left at 46: its critical CSS
    # is being reworked for the lab brief (PERF-02).
    # Dec 2026, simpler pages: blog critical 34 -> 38 KB (the drawing moved beside the title, so more of the post is in the
    # first screen); pack html 216 -> 224 KB (Save to my shelf, partial keep-share.html, on every pack);
    # worksheet js 110 -> 116 KB (static/js/keep.js, 5 KB, the same button).
    # pack html 205 -> 216 KB (Dec 2026, first Grade 10 exam-style investigation): a full task (design + process),
    # two 0–8 band tables, a mark scheme, three model answers and lab deep links on one page (214 KB). The worksheet
    # hubs dropped below 100 KB again by drawing each icon once (worksheets/icon.html sprite mode).
    # worksheet html 100 -> 108 KB (Dec 2026, shelf-gap batch): seven new generators add about 3 KB of rows and
    # three sprite icons to the /worksheets/ hub (103 KB). Each new generator adds about 0.45 KB; past 108, split the
    # hub's maths and science shelves into their branch pages rather than raising this again.
    "pack":      dict(html=224 * KB, css=400 * KB, js=105 * KB, critical=68 * KB),
    # blog html 136 -> 138 KB (Dec 2026): the maths Criterion A guide now shows a hand-picked task for each of five grades.
    # 138 -> 139 KB (Jan 2027): one new line in the site menu and footer (/embed/); the longest post had 174 bytes left.
    "blog":      dict(html=139 * KB, css=380 * KB, js=60 * KB, critical=38 * KB),
    "lab":       dict(html=94 * KB, css=400 * KB, js=200 * KB, critical=46 * KB),
    # worksheet js 116 -> 118 KB (Jan 2027): the end of a class quiz in the engine (1 KB); class-code.js itself loads only with ?class=1.
    "worksheet": dict(html=108 * KB, css=440 * KB, js=118 * KB, critical=0),
    "eal":       dict(html=300 * KB, css=450 * KB, js=160 * KB, critical=34 * KB),
    "games":     dict(html=300 * KB, css=450 * KB, js=160 * KB, critical=31 * KB),
    # Dec 2026, the games suite: a game is one app-like script (engine 43 KB + its own file, most 45-90 KB with all its drawings,
    # about a third of that gzipped). Nothing else on the page is heavy.
    "game":      dict(html=300 * KB, css=450 * KB, js=236 * KB, critical=51 * KB),
    "other":     dict(html=300 * KB, css=450 * KB, js=160 * KB, critical=0),
    # owner-only review pages (/review/, noindex): they list every page awaiting the owner's check, so they grow
    # with the review backlog, never reach visitors from search and are not linked from the menus. Dec 2026: the
    # main /review/ page reached 301 KB once the Grade 6 summatives were added.
    "owner":     dict(html=600 * KB, css=450 * KB, js=160 * KB, critical=0),
}

# 9. pages whose size grows with the number of resources (fnmatch globs on the path in the build; * spans folders)
LISTING_PAGES = [
    "browse/index.html", "browse/page/*/index.html", "resources/index.html", "investigations/index.html",
    "labs/index.html", "blog/index.html", "games/index.html", "assessment/*index.html", "subjects/*/index.html",
    "year-levels/*index.html", "tags/*index.html", "resource-types/*index.html", "key-concepts/*index.html",
    "global-contexts/*index.html", "concept-map/index.html", "statement-of-inquiry/index.html", "whats-new/index.html",
]
LISTING_WARN = 0.85


def is_listing(rel):
    return any(fnmatch.fnmatch(rel, g) for g in LISTING_PAGES)


def read_bytes(path):
    with open(path, "rb") as fh:
        return fh.read()


def read_text(path, limit=-1):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read(limit)


# ── shared with tools/gen_critical_css.py ──────────────────────────────────────────────────────────
def bundle_files():
    """The static/css files bundled by layouts/partials/critical-css.html, in order."""
    src = read_text(os.path.join(ROOT, "layouts", "partials", "critical-css.html"))
    m = re.search(r"\$files := slice ((?:\"[a-z0-9-]+\" ?)+)", src)
    return re.findall(r'"([a-z0-9-]+)"', m.group(1))


def page_css_tokens(hrefs):
    """Stylesheet hrefs of a page -> tokens: 'bundle' for the site bundle, else the static/css file stem."""
    out = []
    for h in hrefs:
        h = re.sub(r"\?.*$", "", h)
        if not h.startswith("/css/"):
            continue
        tok = "bundle" if re.match(r"/css/site\.min(\.[0-9a-f]+)?\.css$", h) else h[len("/css/"):-len(".css")]
        # a Hugo-fingerprinted page stylesheet (/css/home-feat.min.<hash>.css): its source file's stem
        tok = re.sub(r"(\.min)?\.[0-9a-f]{16,}$", "", tok)
        if tok not in out:
            out.append(tok)
    return out


def critical_sources_hash(tokens):
    h = hashlib.sha256()
    for tok in tokens:
        names = bundle_files() if tok == "bundle" else [tok]
        for n in names:
            h.update(n.encode() + b"\n")
            src = os.path.join(ROOT, "static", "css", n + ".css")
            if not os.path.exists(src):  # a page stylesheet built by Hugo from assets/css (minified + fingerprinted)
                src = os.path.join(ROOT, "assets", "css", n + ".css")
            h.update(read_bytes(src))
    h.update(read_bytes(os.path.join(ROOT, "tools", "gen_critical_css.py")))
    return h.hexdigest()[:16]


# ── helpers ─────────────────────────────────────────────────────────────────────────────────────────
def sha10(path):
    return hashlib.sha256(read_bytes(path)).hexdigest()[:10]


def load_allow():
    if not os.path.exists(ALLOW_FILE):
        return []
    import yaml
    return yaml.safe_load(read_text(ALLOW_FILE)) or []


def page_type(rel, html):
    if re.search(r'<div class="llg" data-game="', html):  # a page that plays one of the games (layouts/games/single.html, resources/llgame.html)
        return "game"
    m = re.search(r'<style data-critical="([a-z-]+)"', html)
    if m:
        return m.group(1)
    if rel == "index.html":
        return "home"
    if rel.startswith("review/") and 'name="robots" content="noindex' in html:
        return "owner"
    if rel.startswith("worksheets/"):
        return "worksheet"
    if re.match(r"resources/[^/]+/index\.html$", rel):
        return "pack" if 'class="pack-' in html or "/css/pack.css" in html else "resource"
    if re.match(r"blog/(?!page/)[^/]+/index\.html$", rel):
        return "blog"
    if re.match(r"labs/[^/]+/index\.html$", rel):
        return "lab"
    if "data-sp-root" in html:  # a subject or topic page on the shelf design (layouts/subjects/shelf-hub.html, shelf-topic.html)
        return "shelf-topic" if "data-st" in html else "shelf-hub"
    if re.match(r"subjects/(mathematics|algebra|geometry|statistics|fractions|number-sense)/index\.html$", rel):
        return "maths-hub"
    return "other"


def attrs(tag):
    """Attributes of one tag; quoted values are consumed whole, so rel="stylesheet" inside an onload='...' is not an attribute."""
    return {k.lower(): (d if d is not None and q == '"' else s) for k, q, d, s in
            ((m.group(1), m.group(2)[:1], m.group(3), m.group(4)) for m in
             re.finditer(r'([a-zA-Z-]+)=("([^"]*)"|\'([^\']*)\')', tag))}


def strip_noscript(html):
    return re.sub(r"<noscript>.*?</noscript>", "", html, flags=re.S)


def main(argv):
    verbose = "-v" in argv
    args = [a for a in argv if not a.startswith("-")]
    if not args:
        print(__doc__)
        return 2
    public = args[0]
    errors, notes = [], []
    allow = load_allow()
    allow_used = set()
    static_root = STATIC_ROOT
    sizes = {}
    worst = {}
    listing = []

    def local_file(url):
        path = re.sub(r"[?#].*$", "", url)
        f = os.path.join(public, path.lstrip("/"))
        return f if os.path.isfile(f) else None

    def allowed(rel, asset):
        for i, a in enumerate(allow):
            if fnmatch.fnmatch(rel, a["page"]) and asset == a["asset"]:
                allow_used.add(i)
                return True
        return False

    pages = sorted(glob.glob(os.path.join(public, "**", "*.html"), recursive=True))
    checked = 0
    def check_version(rel, url, path, hint):
        lf = local_file(url)
        if not lf:
            errors.append("%s: %s is missing from the build" % (rel, path))
            return
        m = re.search(r"[?&]v=([^&#]+)", url)
        if (m and m.group(1) == sha10(lf)) or allowed(rel, path):
            return
        errors.append("%s: %s has %s: %s" % (
            rel, path, "a stale version ?v=%s" % m.group(1) if m else "no version", hint % {"path": path, "v": sha10(lf)}))

    for f in pages:
        rel = os.path.relpath(f, public).replace(os.sep, "/")
        if os.path.exists(os.path.join(static_root, rel)):
            # copied verbatim from static/: only rule 5, on every quoted local /css/ or /js/ URL
            for url in sorted(set(re.findall(r"[\"'](/(?:css|js)/[^\"'\s]+)[\"']", read_text(f)))):
                path = re.sub(r"[?#].*$", "", url)
                if not re.search(r"\.[0-9a-f]{16,}\.(css|js)$", path):
                    check_version(rel, url, path, "write %(path)s?v=%(v)s in static/" + rel + " (first 10 hex of its SHA-256)")
            # ink icon sprites in hand-written pages (the standalone kit): python3 tools/standalone.py writes them
            for url in sorted(set(re.findall(r"[\"'](/icons/v/[\w-]+\.svg(?:\?v=[0-9a-f]+)?)[#\"']", read_text(f)))):
                check_version(rel, url, re.sub(r"[?#].*$", "", url), "run python3 tools/standalone.py (writes ?v=%(v)s)")
            continue
        html = read_text(f)
        if "<head" not in html or 'http-equiv="refresh"' in html[:600]:
            continue  # alias / redirect stubs
        checked += 1
        ptype = page_type(rel, html)
        live = strip_noscript(html)
        head = live.split("</head>", 1)[0]

        # 2. third-party CSS / JS / preconnect
        for tag in re.findall(r"<link\b[^>]*>", live):
            a = attrs(tag)
            if a.get("rel") == "stylesheet" and a.get("href", "").startswith(("http:", "https:", "//")):
                errors.append("%s: render-blocking third-party stylesheet %s (load it with preload + swap, or self-host)" % (rel, a["href"]))
            if a.get("rel") == "preconnect":
                origin = a.get("href", "").rstrip("/")
                if origin and html.count(origin) < 2:
                    errors.append("%s: preconnect to %s, which the page never uses" % (rel, origin))
        for tag in re.findall(r"<script\b[^>]*\bsrc=\"(?:https?:)?//[^>]*>", head):
            if not re.search(r"\s(async|defer)\b", tag) and 'type="module"' not in tag:
                errors.append("%s: third-party script without async/defer in <head>: %s" % (rel, tag[:120]))

        # collect local CSS/JS
        css_urls, blocking_local, js_urls, preload_fonts = [], [], [], []
        for tag in re.findall(r"<link\b[^>]*>", html):
            a = attrs(tag)
            href = a.get("href", "")
            if not href.startswith("/"):
                continue
            if a.get("rel") == "stylesheet" or (a.get("rel") == "preload" and a.get("as") == "style"):
                if href not in css_urls:
                    css_urls.append(href)
            if a.get("rel") == "preload" and a.get("as") == "font":
                preload_fonts.append(href)
        for tag in re.findall(r"<link\b[^>]*>", live):
            a = attrs(tag)
            if a.get("rel") == "stylesheet" and a.get("href", "").startswith("/") and a.get("media", "all") != "print":
                blocking_local.append(a["href"])
        for src in re.findall(r"<script\b[^>]*\bsrc=[\"'](/[^\"']+)[\"']", html):
            js_urls.append(src)

        # 5. versions
        for url in css_urls + js_urls:
            path = re.sub(r"[?#].*$", "", url)
            if not path.startswith(("/css/", "/js/")):
                continue
            lf = local_file(url)
            if not lf:
                errors.append("%s: %s is missing from the build" % (rel, path))
                continue
            if re.search(r"\.[0-9a-f]{16,}\.(css|js)$", path):
                continue  # fingerprinted name
            m = re.search(r"[?&]v=([^&#]+)", url)
            if m and m.group(1) == sha10(lf):
                continue
            if allowed(rel, path):
                continue
            errors.append("%s: %s has %s: use {{ partialCached \"asset.html\" \"%s\" \"%s\" }} (content version)" % (
                rel, path, "a hand-typed version ?v=%s" % m.group(1) if m else "no version", path, path))

        # 5b. icon sprites (partial icon-href.html)
        for url in sorted(set(re.findall(r'href="(/icons/v/[^"]+)"', html))):
            check_version(rel, url, re.sub(r"[?#].*$", "", url), "use partial \"icon-href.html\" (content version)")

        # 6. font preloads must match the CSS
        css_text = "".join(read_text(local_file(u)) for u in css_urls if local_file(u))
        css_text += "".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
        for fu in preload_fonts:
            if "url(%s)" % fu not in css_text and "url('%s')" % fu not in css_text and 'url("%s")' % fu not in css_text:
                errors.append("%s: font preload %s does not match any url() in the page's CSS (it would download twice)" % (rel, fu))

        # 4. images
        for tag in re.findall(r"<img\b[^>]*>", html):
            a = attrs(tag)
            if not (a.get("width") and a.get("height")):
                errors.append("%s: <img src=\"%s\"> without width and height" % (rel, a.get("src", "?")[:80]))

        # 3. critical CSS
        crit = re.search(r'<style data-critical="[a-z-]+">(.*?)</style>', html, re.S)
        crit_bytes = len(crit.group(1).encode()) if crit else 0
        if crit and blocking_local:
            errors.append("%s: render-blocking stylesheet(s) on a page with critical CSS: %s (use partial css.html)" % (rel, " ".join(blocking_local)))

        # 1. budgets
        b = BUDGETS[ptype]
        meas = dict(
            html=len(html.encode()),
            css=sum(os.path.getsize(local_file(u)) for u in css_urls if local_file(u)),
            js=sum(os.path.getsize(local_file(u)) for u in js_urls if local_file(u)),
            critical=crit_bytes,
        )
        for k, v in meas.items():
            if b[k] and v > b[k]:
                errors.append("%s (%s): %s %d KB over the %d KB budget" % (rel, ptype, k, v // KB, b[k] // KB))
            w = worst.setdefault(ptype, {})
            if v > w.get(k, (0, ""))[0]:
                w[k] = (v, rel)
        sizes[ptype] = sizes.get(ptype, 0) + 1
        if is_listing(rel):
            share = meas["html"] / float(b["html"])
            listing.append((share, rel, ptype, meas["html"]))
            if share > LISTING_WARN and meas["html"] <= b["html"]:
                notes.append("listing page %s (%s) is at %d%% of its %d KB html budget (%d KB) and grows with the library: "
                             "render a fixed number of cards and load the rest on demand (see layouts/year-levels/term.html)" % (
                                 rel, ptype, round(share * 100), b["html"] // KB, meas["html"] // KB))

    # 5c. scripts that build icons in the browser: an /icons/v/ URL needs the right ?v= (typed by hand in static/js)
    for f in sorted(glob.glob(os.path.join(public, "js", "**", "*.js"), recursive=True)):
        rel = os.path.relpath(f, public).replace(os.sep, "/")
        for url in sorted(set(re.findall(r"(/icons/v/[\w-]+\.svg(?:\?v=[0-9a-f]+)?)", read_text(f)))):
            check_version(rel, url, re.sub(r"[?#].*$", "", url), "write %(path)s?v=%(v)s in static/" + rel)

    # 10. no Google Fonts anywhere in the build (static copies included)
    for f in sorted(glob.glob(os.path.join(public, "**", "*"), recursive=True)):
        if not f.endswith(GF_EXTS) or not os.path.isfile(f):
            continue
        text = read_text(f)
        m = GF_RE.search(text)
        if m:
            rel = os.path.relpath(f, public).replace(os.sep, "/")
            errors.append("%s: loads Google Fonts (%s): use the self-hosted faces in /css/fonts.css instead" % (rel, m.group(0)))

    # 7. critical files up to date
    for cf in sorted(glob.glob(os.path.join(CRITICAL_DIR, "*.css"))):
        head = read_text(cf, 2000)
        ms, mh = re.search(r"sources: ([^\n]+)", head), re.search(r"source-hash: ([0-9a-f]+)", head)
        name = os.path.basename(cf)
        if not (ms and mh):
            errors.append("assets/critical/%s: no generator header: run python3 tools/gen_critical_css.py" % name)
            continue
        try:
            now = critical_sources_hash(ms.group(1).split())
        except FileNotFoundError as e:
            now = "missing %s" % e.filename
        for url in (re.search(r"sampled: ([^*]+)\*/", head) or re.search("()", "")).group(1).split():
            sp = os.path.join(public, url.strip("/"), "index.html")
            if not os.path.exists(sp) or '<style data-critical="%s">' % name[:-4] in read_text(sp):
                continue
            other = re.search(r'<style data-critical="([a-z-]+)">', read_text(sp))
            if other:  # the page changed layout on purpose (e.g. the maths page rolled back): its old type's file is stale
                notes.append("%s was sampled for %s critical CSS but now inlines %s (layout switched?): re-run "
                             "python3 tools/gen_critical_css.py %s %s" % (url, name[:-4], other.group(1), name[:-4], other.group(1)))
            else:
                errors.append("%s: sampled %s page does not inline its critical CSS (layouts/partials/perf-type.html?)" % (url, name[:-4]))
        if now != mh.group(1) and not sizes.get(name[:-4]) and name[:-4] in BUDGETS:
            # no page of this type in the build: a rollback's file (maths-hub since the topic pages moved, Dec 2026)
            notes.append("assets/critical/%s is not used by any page (kept for a rollback; re-run the generator for %s after one)" % (name, name[:-4]))
        elif now != mh.group(1):
            errors.append("assets/critical/%s is out of date (its CSS changed): run python3 tools/gen_critical_css.py %s" % (name, name[:-4]))

    # 8. cache headers
    hdr = read_text(os.path.join(ROOT, "static", "_headers"))
    for path, must in (("/css/*", "immutable"), ("/js/*", "immutable"), ("/fonts/*", "immutable"), ("/icons/v/*", "immutable"),
                       ("/art/*", "immutable"), ("/eal/data/*", "immutable"), ("/browse/cards.*.json", "immutable"),
                       ("/subjects/mathematics/tasks.*.json", "immutable"),
                       ("/subjects/mathematics/shelf.*.json", "immutable"), ("/subjects/science/shelf.*.json", "immutable"),
                       ("/*", "stale-while-revalidate")):
        block = re.search(r"^%s\n((?:[ \t]+.*\n?)+)" % re.escape(path), hdr, re.M)
        if not block or must not in block.group(1):
            errors.append("static/_headers: %s must keep a Cache-Control with %s" % (path, must))

    for i, a in enumerate(allow):
        if i not in allow_used:
            notes.append("stale allowlist entry in tools/check_perf_allow.yaml: %s %s (delete it)" % (a["page"], a["asset"]))

    if verbose:
        for t in sorted(worst):
            print("  %-10s %4d pages  " % (t, sizes[t]) + "  ".join(
                "%s max %d KB (%s)" % (k, v[0] // KB, v[1]) for k, v in worst[t].items() if v[0]))
    if verbose and listing:
        print("  listing pages, fullest first (note past %d%% of the html budget):" % round(LISTING_WARN * 100))
        for share, rel, ptype, n in sorted(listing, reverse=True)[:12]:
            print("    %3d%%  %4d KB  %-9s %s" % (round(share * 100), n // KB, ptype, rel))
    for n in notes:
        print("note: " + n)
    for e in errors[:200]:
        print("FAIL " + e)
    if len(errors) > 200:
        print("... and %d more" % (len(errors) - 200))
    print("check_perf: %d pages, %d failure(s), %d note(s)" % (checked, len(errors), len(notes)))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
