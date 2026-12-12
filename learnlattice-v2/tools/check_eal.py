#!/usr/bin/env python3
"""Check the EAL word banks in data/eal/ (schema: data/eal/README.md).

Run from learnlattice-v2/:   python3 tools/check_eal.py [-v]
Exit code 1 if any error is found. Self-tests: python3 tests/check_eal.test.py

What it checks
  units.yaml   known keys only, required keys, kebab-case unique ids, subject, grades, colour, links that
               resolve to a real content file (content/<path>.md, <path>/index.md, <path>/_index.md or a
               page whose front matter sets that url:)
  terms/*.yaml one file per unit and no orphan files; 25 to 35 terms; all three tiers present; known keys
               only; ids kebab-case and unique across ALL units; pos and tier from the allowed lists;
               def at most 15 words; the example uses the headword; picture partial exists
               (layouts/partials/eal/pics/<picture>.html) and is a 64x64 SVG using currentColor;
               zh_hans / zh_hant / ko / ja present and non-empty, Chinese fields contain Han characters,
               ko contains Hangul, ja contains kana or kanji, no Latin letters (no romanisation),
               no common traditional character in zh_hans or simplified character in zh_hant;
               review: true on every term; no em-dashes in any text.
  frames.yaml  (tiered sentence frames, if present) the rules in tools/check_eal_frames.py: schema, three tiers
               for every command term and genre, valid criteria, required terms and genres, activities,
               model URLs, no em-dashes or American spellings, no YAML keys Hugo reads as booleans.
Warnings (do not fail): picture partials that no term uses.
"""
import argparse
import glob
import os
import re
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("check_eal: needs PyYAML (pip install pyyaml)")

def _ink_ids(_c={}):
    """Symbol ids in static/icons/ink.svg (unit icons are drawn with partial icon.html)."""
    if "ids" not in _c:
        p = os.path.join(ROOT, "static", "icons", "ink.svg")
        _c["ids"] = set(re.findall(r'<symbol[^>]* id="([a-z0-9-]+)"', open(p, encoding="utf-8").read())) if os.path.exists(p) else set()
    return _c["ids"]


ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

MIN_TERMS, MAX_TERMS = 25, 35
MAX_DEF_WORDS = 15
LANGS = ("zh_hans", "zh_hant", "ko", "ja")
POS = {"noun", "verb", "adjective", "adverb", "phrase"}
TIERS = {1, 2, 3}
SUBJECTS = {"Science", "Mathematics"}

UNIT_REQUIRED = {"id", "title", "subject", "grades", "colour", "icon", "summary", "links", "big_idea"}
UNIT_KEYS = UNIT_REQUIRED
TERM_REQUIRED = {"id", "term", "pos", "tier", "def", "example", "picture", "review"} | set(LANGS)
TERM_OPTIONAL = {"family", "confusion", "note"}
TERM_KEYS = TERM_REQUIRED | TERM_OPTIONAL

KEBAB = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")
HAN = re.compile(r"[㐀-䶿一-鿿豈-﫿]")
HANGUL = re.compile(r"[가-힯ᄀ-ᇿ㄰-㆏]")
KANA_OR_KANJI = re.compile(r"[぀-ヿㇰ-ㇿ㐀-䶿一-鿿]")
LATIN = re.compile(r"[A-Za-z]")
EM_DASH = "—"

# Pairs (simplified, traditional) where the simplified form is not used in traditional text and vice versa.
# Deliberately conservative: characters shared by both scripts (or ambiguous ones like 干 台 里 并 叶 价) are left out.
SIMP_TRAD = (
    "滤濾 质質 剂劑 发發 馏餾 谱譜 层層 纯純 净淨 体體 筛篩 电電 样樣 评評 预預 较較 气氣 态態 变變 腾騰 华華 "
    "点點 扩擴 动動 压壓 缩縮 温溫 计計 热熱 规規 则則 无無 线線 绿綠 显顯 镜鏡 盖蓋 载載 渗滲 选選 择擇 "
    "过過 组組 织織 浓濃 数數 结結 标標 异異 类類 号號 开開 积積 简簡 负負 运運 顺順 验驗 证證 项項 识識 "
    "释釋 观觀 测測 细細 视視 这這 们們 时時 说說 经經 让讓 东東 车車 长長 门門 问問 关關 见見 实實 现現 "
    "种種 还還 进進 学學 写寫 级級 读讀 书書 图圖 纸紙  单單 质質 应應 统統 节節 养養"
)
SIMP_ONLY = set()
TRAD_ONLY = set()
for _pair in SIMP_TRAD.split():
    if len(_pair) == 2 and _pair[0] != _pair[1]:
        SIMP_ONLY.add(_pair[0])
        TRAD_ONLY.add(_pair[1])


def _load(path, errors):
    try:
        with open(path, encoding="utf-8") as f:
            return yaml.safe_load(f)
    except (OSError, yaml.YAMLError) as e:
        errors.append("%s: does not parse: %s" % (rel(path), e))
        return None


def rel(path):
    try:
        return os.path.relpath(path, ROOT_FOR_MESSAGES)
    except ValueError:  # pragma: no cover
        return path


ROOT_FOR_MESSAGES = ROOT


def content_urls(root):
    """Every URL a content page is served at: its path, or its front-matter url:."""
    urls = set()
    content = os.path.join(root, "content")
    for path in glob.glob(os.path.join(content, "**", "*.md"), recursive=True):
        r = os.path.relpath(path, content).replace(os.sep, "/")[:-3]
        if r.endswith("/_index") or r.endswith("/index"):
            r = r.rsplit("/", 1)[0]
        elif r in ("_index", "index"):
            r = ""
        urls.add("/" + r + "/" if r else "/")
        try:
            with open(path, encoding="utf-8") as f:
                head = f.read(4000)
        except OSError:  # pragma: no cover
            continue
        if head.startswith("---"):
            fm = head.split("\n---", 1)[0]
            m = re.search(r'^url:\s*["\']?([^"\'\s#]+)', fm, re.M)
            if m:
                u = m.group(1)
                urls.add(u if u.endswith("/") or "." in u.rsplit("/", 1)[-1] else u + "/")
    return urls


def text_fields(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for v in obj.values():
            yield from text_fields(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from text_fields(v)


def uses_headword(term, example):
    """True if every word of the headword appears in the example (first 5 letters, so plurals and -ed count)."""
    ex = example.lower()
    for w in re.findall(r"[a-z]+", term.lower()):
        if w[:5] not in ex:
            return False
    return True


def check_picture(path, where, errors):
    try:
        with open(path, encoding="utf-8") as f:
            svg = f.read()
    except OSError:
        errors.append("%s: picture partial %s is missing" % (where, rel(path)))
        return
    if "<svg" not in svg or 'viewBox="0 0 64 64"' not in svg:
        errors.append("%s: %s is not a 64x64 SVG (needs <svg viewBox=\"0 0 64 64\">)" % (where, rel(path)))
    if "currentColor" not in svg:
        errors.append("%s: %s does not use currentColor (needed for dark mode)" % (where, rel(path)))
    try:  # must be well-formed XML: Word packs convert these to PNG with rsvg-convert
        import xml.etree.ElementTree as ET
        ET.fromstring(svg.strip())
    except Exception as e:
        errors.append("%s: %s is not well-formed SVG/XML (%s); escape < and & in text as &lt; and &amp;" % (where, rel(path), e))
    if re.search(r"<script|on[a-z]+\s*=|xlink:href\s*=\s*\"http|href\s*=\s*\"http", svg, re.I):
        errors.append("%s: %s has a script, event handler or external link" % (where, rel(path)))


def check_translation(code, value, where, errors):
    if not isinstance(value, str) or not value.strip():
        errors.append("%s: %s is empty" % (where, code))
        return
    if LATIN.search(value):
        errors.append("%s: %s %r has Latin letters (no romanisation; put extra info in note:)" % (where, code, value))
    if code in ("zh_hans", "zh_hant") and not HAN.search(value):
        errors.append("%s: %s %r has no Chinese characters" % (where, code, value))
    if code == "ko" and not HANGUL.search(value):
        errors.append("%s: ko %r has no Hangul" % (where, value))
    if code == "ja" and not KANA_OR_KANJI.search(value):
        errors.append("%s: ja %r has no kana or kanji" % (where, value))
    if code == "zh_hans":
        bad = sorted(set(value) & TRAD_ONLY)
        if bad:
            errors.append("%s: zh_hans %r has traditional character(s) %s" % (where, value, " ".join(bad)))
    if code == "zh_hant":
        bad = sorted(set(value) & SIMP_ONLY)
        if bad:
            errors.append("%s: zh_hant %r has simplified character(s) %s" % (where, value, " ".join(bad)))


def check(root=ROOT):
    """Return (errors, warnings, stats). stats: {unit_id: {1: n, 2: n, 3: n}}."""
    global ROOT_FOR_MESSAGES
    ROOT_FOR_MESSAGES = root
    errors, warnings, stats = [], [], {}
    eal = os.path.join(root, "data", "eal")
    units_path = os.path.join(eal, "units.yaml")
    pics_dir = os.path.join(root, "layouts", "partials", "eal", "pics")
    if not os.path.exists(units_path):
        return ["data/eal/units.yaml is missing"], warnings, stats
    units = _load(units_path, errors)
    if units is None:
        return errors, warnings, stats
    if not isinstance(units, list) or not units:
        return ["data/eal/units.yaml must be a non-empty list of units"], warnings, stats

    urls = content_urls(root)
    unit_ids = []
    for i, u in enumerate(units):
        where = "units.yaml[%d]" % i
        if not isinstance(u, dict):
            errors.append("%s: must be a mapping" % where)
            continue
        uid = u.get("id")
        where = "units.yaml %s" % (uid or "[%d]" % i)
        for k in sorted(UNIT_REQUIRED - set(u)):
            errors.append("%s: missing key %s" % (where, k))
        for k in sorted(set(u) - UNIT_KEYS):
            errors.append("%s: unknown key %s" % (where, k))
        if not isinstance(uid, str) or not KEBAB.match(uid):
            errors.append("%s: id must be kebab-case" % where)
            continue
        if uid in unit_ids:
            errors.append("%s: duplicate unit id" % where)
        unit_ids.append(uid)
        if "subject" in u and u["subject"] not in SUBJECTS:
            errors.append("%s: subject must be one of %s" % (where, ", ".join(sorted(SUBJECTS))))
        g = u.get("grades")
        if "grades" in u and (not isinstance(g, list) or not g or not all(isinstance(x, int) and 1 <= x <= 12 for x in g)):
            errors.append("%s: grades must be a list of whole numbers 1 to 12" % where)
        if "colour" in u and not (isinstance(u["colour"], str) and HEX.match(u["colour"])):
            errors.append("%s: colour must be a #RRGGBB hex string" % where)
        for k in ("title", "icon", "summary", "big_idea"):
            if k in u and (not isinstance(u[k], str) or not u[k].strip()):
                errors.append("%s: %s must be a non-empty string" % (where, k))
        if isinstance(u.get("icon"), str) and u["icon"].strip():
            ids = _ink_ids()
            if ids and u["icon"] not in ids:
                errors.append("%s: icon %r must be an ink icon id in static/icons/ink.svg (not an emoji)" % (where, u["icon"]))
        links = u.get("links")
        if "links" in u:
            if not isinstance(links, list) or not links:
                errors.append("%s: links must be a non-empty list" % where)
                links = []
            for link in links:
                if not isinstance(link, dict) or set(link) != {"label", "url"}:
                    errors.append("%s: each link needs exactly label and url" % where)
                    continue
                url = str(link["url"]).split("#", 1)[0]
                if not url.startswith("/"):
                    errors.append("%s: link %s must be a site path starting with /" % (where, url))
                elif url not in urls:
                    errors.append("%s: link %s does not resolve to a content file" % (where, link["url"]))
        if any(EM_DASH in t for t in text_fields(u)):
            errors.append("%s: has an em-dash; use a colon, comma or full stop" % where)

    files = {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(eal, "terms", "*.yaml"))}
    for orphan in sorted(set(files) - set(unit_ids)):
        errors.append("data/eal/terms/%s.yaml has no unit in units.yaml" % orphan)

    seen_ids = {}
    used_pics = set()
    for uid in unit_ids:
        path = os.path.join(eal, "terms", uid + ".yaml")
        if uid not in files:
            errors.append("unit %s: data/eal/terms/%s.yaml is missing" % (uid, uid))
            continue
        terms = _load(path, errors)
        if terms is None:
            continue
        if not isinstance(terms, list):
            errors.append("terms/%s.yaml must be a list of terms" % uid)
            continue
        if not MIN_TERMS <= len(terms) <= MAX_TERMS:
            errors.append("terms/%s.yaml has %d terms (need %d to %d)" % (uid, len(terms), MIN_TERMS, MAX_TERMS))
        tiers = {1: 0, 2: 0, 3: 0}
        headwords = set()
        for i, t in enumerate(terms):
            where = "terms/%s.yaml[%d]" % (uid, i)
            if not isinstance(t, dict):
                errors.append("%s: must be a mapping" % where)
                continue
            tid = t.get("id")
            where = "terms/%s.yaml %s" % (uid, tid or "[%d]" % i)
            for k in sorted(TERM_REQUIRED - set(t)):
                errors.append("%s: missing key %s" % (where, k))
            for k in sorted(set(t) - TERM_KEYS):
                errors.append("%s: unknown key %s" % (where, k))
            if not isinstance(tid, str) or not KEBAB.match(tid):
                errors.append("%s: id must be kebab-case" % where)
            elif tid in seen_ids:
                errors.append("%s: id %s is already used in terms/%s.yaml (ids are unique across all units)" % (where, tid, seen_ids[tid]))
            else:
                seen_ids[tid] = uid
            term = t.get("term")
            if not isinstance(term, str) or not term.strip():
                errors.append("%s: term must be a non-empty string" % where)
                term = ""
            elif term.lower() in headwords:
                errors.append("%s: headword %r appears twice in this unit" % (where, term))
            headwords.add(term.lower())
            if "pos" in t and t["pos"] not in POS:
                errors.append("%s: pos must be one of %s" % (where, ", ".join(sorted(POS))))
            if "tier" in t:
                if t["tier"] not in TIERS or isinstance(t["tier"], bool):
                    errors.append("%s: tier must be 1, 2 or 3" % where)
                else:
                    tiers[t["tier"]] += 1
            d = t.get("def")
            if "def" in t:
                if not isinstance(d, str) or not d.strip():
                    errors.append("%s: def is empty" % where)
                elif len(d.split()) > MAX_DEF_WORDS:
                    errors.append("%s: def has %d words (max %d)" % (where, len(d.split()), MAX_DEF_WORDS))
            ex = t.get("example")
            if "example" in t:
                if not isinstance(ex, str) or not ex.strip():
                    errors.append("%s: example is empty" % where)
                elif term and not uses_headword(term, ex):
                    errors.append("%s: example does not use the headword %r" % (where, term))
            for k in ("confusion", "note"):
                if k in t and (not isinstance(t[k], str) or not t[k].strip()):
                    errors.append("%s: %s must be a non-empty string" % (where, k))
            if "family" in t and (not isinstance(t["family"], list) or not all(isinstance(x, str) and x for x in t["family"])):
                errors.append("%s: family must be a list of words" % where)
            pic = t.get("picture")
            if "picture" in t:
                if not isinstance(pic, str) or not KEBAB.match(pic):
                    errors.append("%s: picture must be a kebab-case id" % where)
                else:
                    used_pics.add(pic)
                    check_picture(os.path.join(pics_dir, pic + ".html"), where, errors)
            for code in LANGS:
                if code in t:
                    check_translation(code, t[code], where, errors)
            if "review" in t and t["review"] is not True:
                errors.append("%s: review must be true until a native speaker has checked the translations" % where)
            if any(EM_DASH in s for s in text_fields(t)):
                errors.append("%s: has an em-dash; use a colon, comma or full stop" % where)
        for tier, n in tiers.items():
            if n == 0:
                errors.append("terms/%s.yaml has no tier %d words (each unit needs tiers 1, 2 and 3)" % (uid, tier))
        stats[uid] = tiers

    check_frames(root, errors, stats)

    for p in sorted(glob.glob(os.path.join(pics_dir, "*.html"))):
        name = os.path.basename(p)[:-5]
        if name not in used_pics:
            warnings.append("layouts/partials/eal/pics/%s.html is not used by any term" % name)
    return errors, warnings, stats


def check_frames(root, errors, stats):
    """data/eal/frames.yaml (tiered sentence frames): validated by the rules in tools/check_eal_frames.py."""
    path = os.path.join(root, "data", "eal", "frames.yaml")
    if not os.path.exists(path):
        return
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import check_eal_frames as cf
    with open(path, encoding="utf-8") as fh:
        raw = fh.read()
    if EM_DASH in raw:
        errors.append("frames.yaml: %d em-dash(es) (comments included)" % raw.count(EM_DASH))
    data = _load(path, errors)
    if data is None:
        return
    errors.extend("frames.yaml: " + e for e in cf.validate(data, cf.site_urls(root)))
    if isinstance(data, dict):
        stats["_frames"] = (len(data.get("command_terms") or []), len(data.get("genres") or []))


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("-v", "--verbose", action="store_true", help="print counts per unit and tier")
    ap.add_argument("--root", default=ROOT, help=argparse.SUPPRESS)
    args = ap.parse_args(argv)
    errors, warnings, stats = check(args.root)
    frames = stats.pop("_frames", None)
    if args.verbose:
        if frames:
            print("  frames.yaml            %2d command terms, %d genres" % frames)
        for uid, tiers in stats.items():
            print("  %-22s %2d terms  (tier 3: %d, tier 2: %d, tier 1: %d)" % (uid, sum(tiers.values()), tiers[3], tiers[2], tiers[1]))
    for w in warnings:
        print("warning: " + w)
    for e in errors:
        print("error: " + e)
    total = sum(sum(t.values()) for t in stats.values())
    print("check_eal: %d units, %d terms, %d error(s), %d warning(s)" % (len(stats), total, len(errors), len(warnings)))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
