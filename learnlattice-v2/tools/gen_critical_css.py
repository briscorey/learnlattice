#!/usr/bin/env python3
"""Generate the inlined critical CSS: assets/critical/<type>.css (see layouts/partials/critical-css.html).

Why: the site CSS is one big bundle (~340 KB minified). Linking it normally makes every page wait for it
before the first paint: on a slow phone network that is a whole extra round trip plus the download. The
main page types (home, resource, pilot pack, maths hub, shelf-layout subject page, lab, blog post, EAL unit, games
index) instead
inline the few rules that
style what is visible before scrolling, and load the bundle (and their page CSS) without blocking.

How: build the site with `hugo -e critical-gen` (critical CSS off, every stylesheet render-blocking), open
sample pages of each type in headless Chrome at phone, tablet and desktop sizes, light and dark, and keep
every rule whose selector matches an element that starts above the fold (pseudo-classes such as :hover and
pseudo-elements are ignored when matching, so their rules come along, except selectors that only style a hover,
focus or text selection, which the first paint never shows). @font-face is kept when a kept rule
names its family, @keyframes when a kept rule uses them; hidden elements count only where they would show
above the fold (see EXTRACT); @media/@supports/@container wrappers are kept around kept rules. The bundle still
loads afterwards in the same cascade position, so the final look is exactly the bundle's.

Run after changing static/css (bundle files or a page type's own CSS) or the markup at the top of a page:

    python3 tools/gen_critical_css.py            # all types
    python3 tools/gen_critical_css.py pack blog  # some types

Needs Playwright with a Chrome (CHROME=/path/to/chrome, default /usr/bin/google-chrome) and Hugo (HUGO=,
default `hugo` on PATH, else /tmp/hugo). tools/check_perf.py (CI) fails when a critical file is out of date
(the source hash in its header no longer matches the CSS it was made from).
"""
import functools
import glob
import http.server
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check_perf import ROOT, CRITICAL_DIR, critical_sources_hash, page_css_tokens  # noqa: E402

VIEWPORTS = [(360, 740), (412, 915), (768, 1024), (1280, 800), (1920, 1080)]
FOLD = 1.0  # keep rules for elements starting within the first viewport height

EXTRACT = r"""() => {
  const vh = innerHeight * %(fold)s;
  const above = new Set();
  // Rendered elements that start above the fold, plus the root of each hidden subtree (display:none or
  // visibility:hidden, e.g. the closed mega-menus and search dialog) that would show above the fold without
  // its rule: its own rules must be kept, or it would flash in the first paint, but its descendants are
  // skipped. A hidden root further down the page (a closed panel, a modal's markup at the end of <main>) is
  // left to the full stylesheet: shown for a moment below the fold, it moves nothing the reader can see.
  // "Would show above the fold": fixed or sticky, or the rendered element just before it (its previous
  // rendered sibling, else its parent) ends above the fold.
  const skip = new Set();
  function anchorBottom(el) {
    for (let s = el.previousElementSibling; s; s = s.previousElementSibling)
      if (s.getClientRects().length) return s.getBoundingClientRect().bottom;
    const p = el.parentElement;
    return p && p.getClientRects().length ? p.getBoundingClientRect().top : 0;
  }
  for (const el of document.querySelectorAll('body, body *')) {
    if (skip.has(el.parentElement)) { skip.add(el); continue; }
    const cs = getComputedStyle(el);
    const hidden = el.getClientRects().length === 0 || cs.visibility === 'hidden';
    if (hidden) {
      skip.add(el);
      if (cs.position === 'fixed' || cs.position === 'sticky' || anchorBottom(el) < vh) above.add(el);
    }
    else if (el.getBoundingClientRect().top < vh) above.add(el);
  }
  above.add(document.documentElement);
  const PSEUDO_EL = /::?(before|after|first-line|first-letter|marker|placeholder|selection|backdrop|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/gi;
  const DYNAMIC = /:(hover|focus-visible|focus-within|focus|active|visited|link|any-link|target|checked|disabled|enabled|indeterminate|placeholder-shown|invalid|valid|user-invalid|required|optional|read-only|read-write|default|autofill|open|popover-open|modal|fullscreen|playing|paused)(?![\w-])/gi;
  const INTERACTION = /:(hover|active|focus|focus-visible|focus-within)(?![\w-])|::selection/i;
  function split(sel) { const out = []; let d = 0, cur = '';
    for (const c of sel) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && !d) { out.push(cur); cur = ''; } else cur += c; }
    out.push(cur); return out; }
  // The selectors of a rule's list that match an above-the-fold element (only those are written out:
  // the bundle's merged rules list dozens of unrelated selectors). A selector Chrome cannot test is kept.
  function matching(selText) {
    const hit = [];
    for (const orig of split(selText)) {
      if (INTERACTION.test(orig)) continue;  // styles a hover, focus or selection: not part of the first paint
      let s = orig.replace(PSEUDO_EL, '').replace(DYNAMIC, '').trim();
      if (!s || /[>+~]$/.test(s)) s = (s + ' *').trim();
      let list; try { list = document.querySelectorAll(s); } catch (e) { hit.push(orig.trim()); continue; }
      for (const el of list) if (above.has(el)) { hit.push(orig.trim()); break; }
    }
    return hit;
  }
  const sheets = [];
  for (const sh of document.styleSheets) {
    if (!sh.href || sh.ownerNode.tagName !== 'LINK') continue;
    let rules; try { rules = sh.cssRules; } catch (e) { continue; }
    const keep = [], tree = [];
    (function walk(list, prefix, out) {
      for (let i = 0; i < list.length; i++) {
        const r = list[i], key = prefix + i, t = r.constructor.name;
        if (t === 'CSSStyleRule') { out.push({k: key, t: 'style', x: r.cssText.slice(r.cssText.indexOf('{'))}); const m = matching(r.selectorText); if (m.length) keep.push([key, m]); }
        else if (t === 'CSSMediaRule' || t === 'CSSSupportsRule' || t === 'CSSContainerRule') {
          const node = {k: key, t: 'group', p: r.cssText.slice(0, r.cssText.indexOf('{')).trim(), c: []};
          out.push(node); walk(r.cssRules, key + '.', node.c);
        }
        else if (t === 'CSSKeyframesRule') out.push({k: key, t: 'keyframes', n: r.name, x: r.cssText});
        else out.push({k: key, t: 'other', x: r.cssText});   // @font-face, @property, @page...
      }
    })(rules, '', tree);
    sheets.push({href: sh.href.replace(location.origin, ''), keep, tree});
  }
  return sheets;
}""" % {"fold": FOLD}

STUB_INIT = "try{localStorage.setItem('ll-dark','%s')}catch(e){}"


def hugo_bin():
    return os.environ.get("HUGO") or shutil.which("hugo") or "/tmp/hugo"


def front_matter(path):
    txt = open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---", txt, re.S)
    return m.group(1) if m else ""


def layout_pages(layouts):
    """URLs of the content pages whose front matter `layout:` is one of layouts (sorted by source path). A page type
    keyed on a layout reads its sample pages from the content, so switching a page to that layout needs no edit here."""
    out = []
    content = os.path.join(ROOT, "content")
    for path in sorted(glob.glob(os.path.join(content, "**", "*.md"), recursive=True)):
        fm = front_matter(path)
        m = re.search(r"^layout:\s*[\"']?([A-Za-z0-9_-]+)", fm, re.M)
        if not m or m.group(1) not in layouts or re.search(r"^draft:\s*true", fm, re.M):
            continue
        url = re.search(r"^url:\s*[\"']?([^\"'\n]+)", fm, re.M)
        if url:
            out.append("/" + url.group(1).strip().strip("/") + "/")
            continue
        rel = os.path.relpath(path, content).replace(os.sep, "/")[:-3]
        rel = rel[: -len("_index")] if rel.endswith("_index") else rel + "/"
        out.append("/" + rel.strip("/") + "/")
    return out


def sample_pages(public):
    """Deterministic sample URLs per type (only pages that exist in the build)."""
    res_dir = os.path.join(ROOT, "content", "resources")
    resources, packs, seen = [], [], set()
    for name in sorted(os.listdir(res_dir)):
        if not name.endswith(".md") or name.startswith("_"):
            continue
        fm = front_matter(os.path.join(res_dir, name))
        if re.search(r"^(shell|draft): *true", fm, re.M) or re.search(r"^layout:", fm, re.M):
            continue
        url = "/resources/%s/" % name[:-3]
        if not os.path.exists(os.path.join(public, url.strip("/"), "index.html")):
            continue
        if re.search(r"^summary_card:", fm, re.M):
            packs.append(url)
            continue
        subj = re.search(r"^subjects:\s*\[?\s*\"?([A-Za-z ]+)", fm, re.M)
        rtype = re.search(r"^resource_types:\s*\[?\s*\"?([A-Za-z -]+)", fm, re.M)
        combo = ((subj.group(1) if subj else "?").strip(), (rtype.group(1) if rtype else "?").strip())
        if combo not in seen:
            seen.add(combo)
            resources.append(url)

    def existing(urls):
        return [u for u in urls if os.path.exists(os.path.join(public, u.strip("/"), "index.html"))]

    blog = sorted(d for d in os.listdir(os.path.join(public, "blog")) if os.path.isdir(os.path.join(public, "blog", d)) and d != "page")
    labs = sorted(d for d in os.listdir(os.path.join(public, "labs")) if os.path.exists(os.path.join(public, "labs", d, "index.html")))
    # EAL units (type eal, layout unit)
    eal = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "pages", "*.md"))):
        fm = front_matter(f)
        url = re.search(r"^url:\s*\"?([^\"\n]+)", fm, re.M)
        if url and re.search(r"^type:\s*\"?eal\b", fm, re.M) and re.search(r"^layout:\s*\"?unit\b", fm, re.M):
            eal.append(url.group(1).strip())
    eal = existing(eal)
    return {
        "eal": eal[::max(1, len(eal) // 4)][:4],
        "games": existing(["/games/"]),
        "home": ["/"],
        # maths-hub: the five maths topic pages (layout maths-branch), and the maths page itself only while it uses the
        # old layout (the rollback); shelf-hub: every subject page on the shelf layout. Both read from front matter.
        "maths-hub": existing(layout_pages({"mathematics", "maths-branch"})),
        "shelf-hub": existing(layout_pages({"shelf-hub"})),
        # the topic pages (every third one, so both subjects and a page with no text of its own are in the sample)
        "shelf-topic": existing(layout_pages({"shelf-topic"}))[::3],
        "resource": resources[:10],
        "pack": packs,
        "blog": ["/blog/%s/" % d for d in blog[::max(1, len(blog) // 6)]][:7],
        "lab": ["/labs/%s/" % d for d in labs[::max(1, len(labs) // 4)]][:5],
    }


FACE_FAMILY = re.compile(r"^@font-face\s*\{[^}]*?font-family:\s*([^;]+);", re.I)


def norm_family(f):
    return f.strip().strip("'\"").lower()


def used_families(kept_text):
    """The kept rules' text, lower case, without @font-face: a face is inlined only if its family name appears in
    it (the bundle declares about 25 faces; a page's first screen uses a few). Plain substring match, so it can
    only keep too much (a family named inside a longer one), never too little."""
    return "\n".join(l for l in kept_text.lower().split("\n") if not l.startswith("@font-face"))


def serialize(nodes, keep, used_frames, families):
    out = []
    for n in nodes:
        if n["t"] == "style" and n["k"] in keep:
            out.append(",".join(keep[n["k"]]) + " " + n["x"])
        elif n["t"] == "group":
            inner = serialize(n["c"], keep, used_frames, families)
            if inner:
                out.append("%s {\n%s\n}" % (n["p"], inner))
        elif n["t"] == "keyframes" and n["n"] in used_frames:
            out.append(n["x"])
        elif n["t"] == "other":
            m = FACE_FAMILY.match(n["x"])
            if not m or norm_family(m.group(1)) in families:  # families: used_families() text
                out.append(n["x"])
    return "\n".join(out)


def main(argv):
    from playwright.sync_api import sync_playwright
    only = set(argv)
    tmp = tempfile.mkdtemp(prefix="ll-critical-")
    public = os.path.join(tmp, "public")
    subprocess.run([hugo_bin(), "--quiet", "-e", "critical-gen", "-d", public], cwd=ROOT, check=True)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=public)
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d" % httpd.server_address[1]
    samples = sample_pages(public)
    os.makedirs(CRITICAL_DIR, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        for ptype, urls in samples.items():
            if only and ptype not in only:
                continue
            if not urls:  # no page of this type in the build (e.g. no page uses the shelf layout): keep the old file
                print("%-10s no sample pages in the build: skipped" % ptype)
                continue
            trees, keeps, order = {}, {}, []
            for vw, vh in VIEWPORTS:
                for dark in ("0", "1"):
                    ctx = browser.new_context(viewport={"width": vw, "height": vh})
                    ctx.add_init_script(STUB_INIT % dark)
                    ctx.route(lambda u: not u.startswith(base), lambda r: r.fulfill(status=200, body=""))
                    page = ctx.new_page()
                    for url in urls:
                        page.goto(base + url, wait_until="load")
                        page.evaluate("document.fonts.ready.then(()=>0)")
                        page.wait_for_timeout(150)
                        for sh in page.evaluate(EXTRACT):
                            href = re.sub(r"\?.*$", "", sh["href"])
                            if href not in trees:
                                trees[href] = sh["tree"]
                                order.append(href)
                            kh = keeps.setdefault(href, {})
                            for key, sels in sh["keep"]:
                                kh.setdefault(key, [])
                                kh[key] += [x for x in sels if x not in kh[key]]
                    ctx.close()
            kept_text = "\n".join(serialize(trees[h], keeps[h], set(), set()) for h in order)
            frames = {n for n in re.findall(r"animation(?:-name)?:\s*([^;}]+)", kept_text) for n in re.split(r"[\s,]+", n)}
            families = used_families(kept_text)
            css = "\n".join(serialize(trees[h], keeps[h], frames, families) for h in order)
            tokens = page_css_tokens(order)
            header = ("/* Critical CSS for %s pages. GENERATED by tools/gen_critical_css.py: do not edit, re-run it.\n"
                      "   sources: %s\n   source-hash: %s\n   sampled: %s */\n") % (
                ptype, " ".join(tokens), critical_sources_hash(tokens), " ".join(urls))
            with open(os.path.join(CRITICAL_DIR, ptype + ".css"), "w", encoding="utf-8") as f:
                f.write(header + css + "\n")
            print("%-10s %3d pages  %6d bytes  sources: %s" % (ptype, len(urls), len(css.encode()), " ".join(tokens)))
        browser.close()
    httpd.shutdown()
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main(sys.argv[1:])
