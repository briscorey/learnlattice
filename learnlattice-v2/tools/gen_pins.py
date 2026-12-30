#!/usr/bin/env python3
"""Pinterest pins for the worksheet generators, made from the generators themselves.

    python3 tools/gen_pins.py                  # (re)make pins for every live skill, then docs/marketing/pins.md
    python3 tools/gen_pins.py --only factorising --shots /tmp/pins-shots
    python3 tools/gen_pins.py --check [PUBLIC_DIR]   # fail if any live skill has missing, stale or oversized pins

For each live skill in data/worksheets.yaml (status: live, with static/js/worksheets/<id>.js) it makes
  static/img/pins/<id>-1.png   "Free <skill> worksheet generator": a real question and answer at each level
  static/img/pins/<id>-2.png   a worked example in steps (area model or balance when the question allows it)
                               and a common mistake with the exact hint the online mode gives for it
1000 x 1500 PNG (Pinterest 2:3), under 400 KB. Every question, answer, step and hint on a pin comes from the
real engine (static/js/worksheets/engine.js + the skill file) run in Node at the fixed seed below: nothing is
typed by hand, so a pin cannot show a wrong answer. Rendering is HTML + the site's own fonts and worksheet CSS,
screenshotted with Playwright (Chrome at /usr/bin/google-chrome, or set CHROME=...).

static/img/pins/pins.json records, per skill, a hash of exactly what each pin shows (the "pin model") and the
PNG's own hash. --check rebuilds the models from the engine and fails when a pin is missing, stale (the engine,
the skill or its data/worksheets.yaml entry changed what the pin would show), the wrong size, too heavy, points
at a page that does not exist, or has no entry in docs/marketing/pins.md. A new generator needs nothing here:
flip it to live, run this script, commit the PNGs, pins.json and pins.md. Optional nicer copy: COPY below.
Tests: python3 tests/gen_pins.test.py
"""
import argparse
import glob
import hashlib
import html as htmlmod
import io
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile

import yaml

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SEED = "SHARE"                 # fixed sheet code seed: the pins show sheet SHARE-B12-A and friends
DESIGN = 3                     # bump when the pin design changes (forces a remake everywhere)
W, H = 1000, 1500
MAX_BYTES = 400 * 1024
SITE = "https://learnlattice.org"
UTM = "utm_source=pinterest&utm_medium=social&utm_campaign=worksheets"
PIN_DIR = os.path.join("static", "img", "pins")
SIDECAR = os.path.join(PIN_DIR, "pins.json")
PINS_MD = os.path.join("docs", "marketing", "pins.md")
LEVELS = ["bronze", "silver", "gold"]
ACCENTS = [  # (accent, wash) per skill, by position in data/worksheets.yaml: colourful but consistent
    ("#1F6FB2", "#E3EEF8"), ("#C2255C", "#FCE4EF"), ("#2E7A4C", "#DFF3E6"),
    ("#B4570C", "#FBEBDC"), ("#6D3FC0", "#EEE7FB"), ("#0E7490", "#DDF3F7"), ("#A16207", "#FDF3C4"),
]

# Optional hand-written copy per skill. Everything has a generic fallback built from data/worksheets.yaml and the
# engine, so a new generator gets sensible pins without an entry here.
#   how: pin 2 headline     keywords: extra search words (US spellings help on Pinterest)     board: a skill board
#   short: pick the shortest questions (word questions with diagrams would overflow the pin)
COPY = {
    "expanding-brackets": {"how": "How to expand brackets", "keywords": "distributive property, expanding single brackets",
                           "board": "Expanding brackets and the distributive property"},
    "factorising": {"how": "How to factorise", "keywords": "factoring, factorising expressions, highest common factor (GCF)",
                    "board": "Factorising (factoring) expressions"},
    "solving-equations": {"how": "Solve it like a balance", "keywords": "one-step equations, two-step equations, balance method",
                          "board": "Solving equations"},
    "equations-with-brackets": {"how": "Brackets first, then balance", "keywords": "multi-step equations, equations with parentheses, distributive property",
                                "board": "Solving equations"},
    "simplifying-expressions": {"how": "How to collect like terms", "keywords": "combining like terms, simplifying algebraic expressions",
                                "board": "Simplifying expressions (combining like terms)"},
    "substitution": {"how": "How to substitute", "keywords": "evaluating expressions, substitution into formulae",
                     "board": "Substitution and evaluating expressions"},
    "mixed": {"how": "One sheet, six skills", "keywords": "interleaved practice, mixed review, spiral review, algebra revision",
              "board": "Algebra revision and mixed practice"},
    "nth-term": {"how": "Difference, then zero term", "keywords": "nth term, arithmetic sequences, linear sequences, explicit formula",
                 "board": "Sequences and the nth term"},
    "inequalities": {"how": "Solve it, then draw it", "keywords": "solving inequalities, linear inequalities, inequalities on a number line",
                     "board": "Solving inequalities"},
    "expanding-double-brackets": {"how": "FOIL and the grid method", "keywords": "multiplying binomials, FOIL method, box method, expanding double brackets",
                                  "board": "Expanding brackets and the distributive property"},
    "rearranging-formulas": {"how": "Change the subject", "keywords": "literal equations, solving for a variable",
                             "board": "Solving equations"},
    "percentages": {"how": "Build it from 10% blocks", "keywords": "percent of a number, percentage of an amount, percent increase and decrease, fractions decimals percents",
                    "board": "Percentages"},
    "ratio": {"how": "Find one part first", "keywords": "ratios, simplifying ratios, sharing in a ratio, bar model, tape diagram, ratio tables",
              "board": "Ratio and proportion"},
    "fractions": {"how": "See it, then do it", "keywords": "unlike denominators, dividing fractions, keep change flip, mixed numbers",
                  "board": "Fractions"},
    "order-of-operations": {"how": "One step at a time, in colour", "keywords": "order of operations, BIDMAS, BODMAS, PEMDAS, parentheses and exponents, insert brackets",
                           "board": "Order of operations (PEMDAS, BIDMAS)"},
    "factors-and-multiples": {"how": "Every prime in its own colour", "keywords": "prime factorization, factor trees, greatest common factor (GCF), least common multiple (LCM), prime numbers",
                              "board": "Factors, multiples, GCF and LCM"},
    "decimals": {"how": "Think in place-value columns", "keywords": "decimal place value, adding and subtracting decimals, multiplying decimals, dividing decimals, short division",
                 "board": "Decimals"},
    "negative-numbers": {"how": "Jump along the number line", "keywords": "integers, adding and subtracting integers, integer rules, number line, subtracting a negative",
                         "board": "Integers and negative numbers"},
    "circles": {"how": "Radius first, then the formula", "keywords": "circumference, area of a circle, pi, semicircles, quarter circles, in terms of pi",
                "board": "Circles: circumference and area"},
    "pythagoras": {"how": "Square, add, square root", "keywords": "Pythagorean theorem, hypotenuse, right triangles, distance formula, converse of Pythagoras",
                   "board": "Pythagorean theorem"},
}
# Pinterest board for each branch in data/worksheets.yaml (Mixed revision is algebra revision)
BRANCH_BOARD = {"Number": "Middle school math: fractions, percent and ratio", "Geometry": "Middle school geometry"}
# Statistics and probability (averages, probability)
COPY.update({
    "averages": {"how": "Order it, find the middle", "short": True, "keywords": "mean median mode range, measures of center, dot plots, stem and leaf, frequency tables, grouped data",
                 "board": "Statistics: mean, median, mode and range"},
    "probability": {"how": "Ways over all the outcomes", "short": True, "keywords": "probability, theoretical probability, experimental probability, sample space, compound events, expected outcomes",
                    "board": "Probability"},
})
BRANCH_BOARD["Statistics and probability"] = "Middle school math: statistics and probability"
COPY.update({
    "angles": {"how": "Know the fact, then find x", "keywords": "angle facts, missing angles, angles on parallel lines, alternate and corresponding angles, vertical angles",
               "board": "Angles and angle facts"},
    "area-and-perimeter": {"how": "Formula first, then the numbers", "keywords": "area of triangles, area of trapezoids, area of parallelograms, perimeter, compound shapes",
                           "board": "Area and perimeter"},
})
BRANCH_BOARD["Geometry"] = "Middle school math: geometry, angles and area"
COPY.update({
    "transformations": {"how": "Follow one corner", "keywords": "geometric transformations, translations, reflections, rotations, dilations, enlargements, coordinate grid",
                        "board": "Transformations: reflections, rotations and translations"},
})
COPY.update({
    "acids-and-alkalis": {"how": "Name the salt", "short": True, "keywords": "acids and bases, pH scale, indicators, neutralization, salts, word equations",
                          "board": "Acids and bases: pH scale, indicators and salts"},
})

# ── the engine, run in Node ──────────────────────────────────────────────────────────────────────────────────
NODE = r"""
const path = require('path');
const [dir, seed, ...ids] = process.argv.slice(1);
const L = require(path.join(dir, 'engine.js'));
const plain = h => String(h == null ? '' : h).replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const out = {};
function area(q) {           // one bracket times a sum of two terms: the area model works
  try {
    const one = (f, terms) => terms.length === 2 && f.t === 'mono' && terms.every(t => t.t === 'mono');
    if (q.factor && q.factor.t === 'br' && q.hcf && one(q.factor.f, q.factor.terms))
      return { kind: 'factor', f: L.html(q.hcf), terms: q.factor.terms.map(L.html),
               prods: q.factor.terms.map(t => L.polyHtml(L.P.mul(L.toPoly(q.hcf), L.toPoly(t)))) };
    const p = q.prompt;
    if (p && p.t === 'br' && one(p.f, p.terms))
      return { kind: 'expand', f: L.html(p.f), terms: p.terms.map(L.html),
               prods: p.terms.map(t => L.polyHtml(L.P.mul(L.toPoly(p.f), L.toPoly(t)))) };
  } catch (e) { /* not this shape */ }
  return null;
}
function mistake(q, sk) {     // a likely wrong answer whose engine hint is specific (not the generic "Not quite")
  if (!q.check) return null;
  const A = String(q.answerText), cands = [], seen = {};
  const bad = w => /(^|[^0-9])1[a-z(]/.test(w) || /(^|[^0-9])0[a-z]/.test(w) ||
    [...w.matchAll(/(\d+)\/(\d+)/g)].some(m => L.gcd(+m[1], +m[2]) > 1);
  const add = (type, w) => { if (w && w !== A && !seen[w] && !bad(w)) { seen[w] = 1; cands.push({ type, w }); } };
  const qnums = [...new Set((plain(q.text).match(/\d+/g) || []))];
  // not fully factorised: part of the common factor left inside the bracket
  const fm = A.match(/^(−?)(\d*)([a-z][a-z²³]*)?\((.+)\)$/);
  if (fm) {
    const c = +(fm[2] || 1), letters = fm[3] || '';
    for (let d = 2; d <= c; d++) if (c % d === 0) {
      const out = (c / d === 1 ? '' : String(c / d)) + letters;
      if (!out) break;
      const inner = fm[4].replace(/(^|[ (−])(\d+)?([a-z][a-z²³]*)?(?=[ )]|$)/g, (m0, pre, n, v) => (n || v) ? pre + (+(n || 1)) * d + (v || '') : m0);
      add(-1, fm[1] + out + '(' + inner + ')');
      break;
    }
  }
  // forgot to multiply / divide one term: one number of the answer replaced by a number from the question
  A.replace(/\d+/g, (m, off) => { qnums.forEach(n => add(0, A.slice(0, off) + n + A.slice(off + m.length))); return m; });
  // stopped one step early (equations): an intermediate value from the working
  const eq = A.match(/^([a-z]) = /);
  if (eq) (plain((q.steps || []).map(L.stepHtml).join(' ')).match(/\d+/g) || []).forEach(n => { add(1, eq[1] + ' = ' + n); add(1, eq[1] + ' = −' + n); });
  // a sign slip
  A.replace(/ [+−] /g, (m, off) => { add(2, A.slice(0, off) + (m === ' + ' ? ' − ' : ' + ') + A.slice(off + 3)); return m; });
  if (eq) add(2, A.indexOf('−') > 0 ? A.replace('−', '') : eq[1] + ' = −' + A.slice(4));
  else if (sk.id !== 'acids-and-alkalis' || /\d/.test(A)) add(2, A[0] === '−' ? A.slice(1) : '−' + A);
  // the salt of another acid
  const salt = A.match(/^([a-z]+) (chloride|sulfate|nitrate)$/);
  if (salt) ['chloride', 'nitrate', 'sulfate'].forEach(e => add(-1, salt[1] + ' ' + e));
  const GENERIC = /^(Look again|Substitute to check|Not quite|Compare your answer|Put each value in)/;
  let best = null;
  for (const c of cands) {
    let r; try { r = q.check(c.w); } catch (e) { continue; }
    if (!r || r.correct || r.kind === 'parse') continue;
    const fb = plain(r.feedback);
    if (!fb || /^Not quite/.test(fb)) continue;
    const generic = GENERIC.test(fb);
    const score = (generic ? 3000 : 0) + c.type * 1000 + Math.max(0, fb.length - 200) * 10 + fb.length / 1000;
    if (!best || score < best.score) best = { score, wrong: c.w, feedback: r.feedback, kind: r.kind || '', generic, type: c.type };
  }
  if (best) delete best.score;
  return best;
}
for (const id of ids) {
  try { require(path.join(dir, id + '.js')); } catch (e) { out[id] = { error: String(e && e.message || e) }; continue; }
  const sk = L.skills[id];
  if (!sk) { out[id] = { error: id + '.js did not register skill ' + id }; continue; }
  const levels = {};
  for (const lv of L.LEVELS) {
    const s = L.sheet(sk, { seed, level: lv, n: 12 });
    levels[lv] = { label: sk.levels[lv].label, instruction: (sk.instruction || {})[lv] || '', code: s.code,
      questions: s.questions.map(q => ({ num: q.num, text: q.text, html: q.html, answerText: q.answerText,
        answerHtml: q.answerHtml, steps: (q.steps || []).map(st => ({ k: st.k || '', html: L.stepHtml(st) })),
        area: area(q), mistake: mistake(q, sk),
        ...(q.tag ? { tag: q.tagText, part: q.part, src: q.skill, equation: q.equation } : {}) })) };
  }
  out[id] = { title: sk.title, equation: !!sk.equation, levels };
}
process.stdout.write(JSON.stringify(out));
"""


def rd(path, binary=False):
    with open(path, "rb" if binary else "r", **({} if binary else {"encoding": "utf-8"})) as f:
        return f.read()


def wr(path, data):
    with open(path, "wb" if isinstance(data, bytes) else "w", **({} if isinstance(data, bytes) else {"encoding": "utf-8"})) as f:
        f.write(data)


def load_skills(root):
    path = os.path.join(root, "data", "worksheets.yaml")
    data = yaml.safe_load(rd(path)) or {}
    return data.get("skills") or []


def live_skills(root):
    """Live skills with a generator file, in data/worksheets.yaml order, with their position (for the accent)."""
    out = []
    for i, sk in enumerate(load_skills(root)):
        if sk.get("status") == "live" and sk.get("id"):
            sk = dict(sk)
            sk["_pos"] = i
            sk["_js"] = os.path.exists(os.path.join(root, "static", "js", "worksheets", sk["id"] + ".js"))
            out.append(sk)
    return out


def extract(root, ids):
    if not ids:
        return {}
    d = os.path.join(root, "static", "js", "worksheets")
    r = subprocess.run(["node", "-e", NODE, d, SEED] + list(ids), capture_output=True, text=True, timeout=300)
    if r.returncode:
        raise SystemExit("gen_pins: the engine failed in Node:\n" + r.stderr[-2000:])
    return json.loads(r.stdout)


SUPS = {"2": "\u00b2", "3": "\u00b3"}


def plain(h):
    """Text for Pinterest copy: fractions as a/b, powers as superscripts, tags stripped."""
    h = re.sub(r'<span class="wse-fr"><span>(.*?)</span><span>(.*?)</span></span>', r"\1/\2", h or "")
    h = re.sub(r"<sup>(\d)</sup>", lambda m: SUPS.get(m.group(1), "^" + m.group(1)), h)
    return re.sub(r"\s+", " ", htmlmod.unescape(re.sub(r"<[^>]+>", "", h or "")).replace("\xa0", " ")).strip()


# ── what each pin shows (the model is hashed: a pin is current when its model is) ──────────────────────────────
def short_tags(sk):
    tags = []
    for t in sk.get("tags") or []:
        t = re.sub(r"^(Common Core)\b.*", r"\1", t)
        t = re.sub(r"^(MYP)\b.*", r"\1", t)
        if t not in tags:
            tags.append(t)
    return tags


def pick_display(qs, short=False):
    """A typical question of the level that still fits the pin: median length among the first 12 (ties: first).
    short (COPY "short": word questions with diagrams, such as statistics): the shortest one instead."""
    ok = [q for q in qs if len(q["text"]) <= 24 and len(q["answerText"]) <= 22] or qs
    size = lambda q: len(q["text"]) + len(q["answerText"])
    if short:
        return min(ok, key=lambda q: (size(q) + len(q["html"]) / 20.0, q["num"]))
    mid = sorted(size(q) for q in ok)[(len(ok) - 1) // 2]
    return min(ok, key=lambda q: (abs(size(q) - mid), q["num"]))


def pick_example(d, short=False):
    """The worked example for pin 2: a question with a specific mistake hint, preferring one that can be drawn
    (area model, balance), with few steps. short (COPY "short"): long questions and solutions weigh much more."""
    best = None
    for li, lv in enumerate(LEVELS):
        for q in d["levels"][lv]["questions"]:
            balance = any("wse-row" in s["html"] for s in q["steps"])
            machine = any("wrf-mach" in s["html"] for s in q["steps"])   # rearranging: a function machine is drawn too
            moves = [s for s in q["steps"] if s["k"] != "head" and "wse-first" not in s["html"] and "wse-ck" not in s["html"]]
            for chip in ("wse-chip", "wrf-chip"):   # equation working: only the balance moves count
                if any(chip in x["html"] for x in moves):
                    moves = [x for x in moves if chip in x["html"]]
            mk = q["mistake"]
            score = (100 if not mk else 60 if mk.get("generic") else 0) + (0 if (q["area"] or balance or machine) else 30) + \
                (12 if len(moves) < 2 else 0) + max(0, len(moves) - 4) * 6 + li * 4 + \
                (len(q["text"]) + len(q["answerText"])) / 10.0
            if mk:
                score += mk.get("type", 0) * 3 + max(0, len(plain(mk["feedback"])) - 190) / 8.0
            if short:
                score += len(q["text"]) / 3.0 + sum(len(s["html"]) for s in q["steps"]) / 120.0
            if q["area"] and q["area"]["kind"] == "expand" and lv != "bronze":
                score += 8    # the area model reads best with positive numbers
            if best is None or score < best[0]:
                best = (score, lv, q, balance)
    return best[1], best[2], best[3]


def models(sk, d):
    """The two pin models for one skill (plain JSON: hashed, then rendered)."""
    sid = sk["id"]
    name = d["title"]
    copy = COPY.get(sid, {})
    base = {"design": DESIGN, "seed": SEED, "id": sid, "name": name, "grades": sk.get("grades", ""),
            "tags": short_tags(sk), "url": sk["url"], "accent": list(ACCENTS[sk["_pos"] % len(ACCENTS)])}
    rows = []
    for lv in LEVELS:
        q = pick_display(d["levels"][lv]["questions"], copy.get("short"))
        rows.append({"level": lv, "label": d["levels"][lv]["label"], "instruction": d["levels"][lv]["instruction"],
                     "q": q["html"], "a": q["answerHtml"], "qt": q["text"], "at": q["answerText"],
                     "about": (sk.get("levels") or ["", "", ""])[LEVELS.index(lv)] if len(sk.get("levels") or []) == 3 else ""})
        if q.get("tag"):   # mixed practice: the question's coloured skill tag and its own skill's equation flag
            rows[-1].update(tag=q["tag"], part=q["part"], equation=q["equation"])
    p1 = dict(base, pin=1, rows=rows, equation=d["equation"])
    lv, q, balance = pick_example(d, copy.get("short"))
    p2 = dict(base, pin=2, how=copy.get("how") or name + ", step by step", level=lv, label=d["levels"][lv]["label"],
              instruction=d["levels"][lv]["instruction"], q=q["html"], a=q["answerHtml"], qt=q["text"], at=q["answerText"],
              steps=q["steps"], area=q["area"], balance=balance, mistake=q["mistake"], equation=d["equation"])
    if q.get("tag"):
        p2.update(tag=q["tag"], part=q["part"], src=q["src"], equation=q["equation"])
    return [p1, p2]


def model_hash(m):
    return hashlib.sha256(json.dumps(m, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:16]


# ── rendering ─────────────────────────────────────────────────────────────────────────────────────────────────
def furl(root, rel):
    return "file://" + os.path.join(root, rel)


LOGO = """<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="#1F6FB2" stroke-linecap="round" stroke-width="5">
<path d="M35 30 60 15 85 30M35 30v32M85 30v32M35 62l25 16 25-16M60 78v27"/></g>
<g fill="#1F6FB2"><circle cx="60" cy="15" r="11"/><circle cx="35" cy="30" r="10"/><circle cx="85" cy="30" r="10"/>
<circle cx="35" cy="62" r="10"/><circle cx="85" cy="62" r="10"/><circle cx="60" cy="78" r="11"/></g>
<circle cx="60" cy="105" r="9" fill="#E8590C"/></svg>"""


def page_css(root, accent, wash):
    f = lambda n: furl(root, "static/fonts/" + n)
    return """
@font-face{font-family:'Fraunces';font-weight:100 900;src:url(%s) format('woff2-variations')}
@font-face{font-family:'Atkinson Hyperlegible';font-weight:400;src:url(%s) format('woff2')}
@font-face{font-family:'Atkinson Hyperlegible';font-weight:700;src:url(%s) format('woff2')}
@font-face{font-family:'Caveat';font-weight:400 700;src:url(%s) format('woff2-variations')}
:root{--acc:%s;--accw:%s;--ink:#134E4A;--paper:#FFFDF8;--cream:#FFF4E0;
  --bronze:#B4570C;--bronze-w:#FBEBDC;--silver:#52637A;--silver-w:#E8EDF3;--gold:#A16207;--gold-w:#FDF3C4;
  --ok:#2E7A4C;--ok-w:#DFF3E6;--no:#C0186A;--no-w:#FCE4F0;--hint:#1F6FB2;--hint-w:#E3EEF8;--z:1}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:%dpx;height:%dpx;overflow:hidden}
body{font-family:'Atkinson Hyperlegible',Arial,sans-serif;color:var(--ink);background:var(--cream);position:relative;
  -webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;overflow:hidden;
  background-image:radial-gradient(circle at 2px 2px,rgba(19,78,74,.13) 2px,transparent 0);background-size:44px 44px}
.blob{position:absolute;border-radius:50%%}
.b1{width:520px;height:520px;right:-190px;top:-210px;background:var(--accw)}
.b2{width:300px;height:300px;left:-130px;top:470px;background:#FDE7B0}
.b3{width:360px;height:360px;right:-150px;top:820px;background:#FCE4F0}
.b4{width:220px;height:220px;left:70px;bottom:120px;background:#DFF3E6}
.pin{position:absolute;inset:0;display:flex;flex-direction:column;padding:50px 58px 0}
.top{display:flex;align-items:center;gap:14px}
.top svg{width:62px;height:62px}
.brand{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:38px;letter-spacing:-.5px}
.brand b{color:#1F6FB2;font-weight:400}
.pill{margin-left:auto;background:var(--ink);color:#fff;border-radius:999px;padding:11px 22px;font-weight:700;
  font-size:23px;letter-spacing:.08em;text-transform:uppercase}
h1{font-family:'Fraunces',Georgia,serif;font-weight:800;letter-spacing:-.025em;line-height:.98;color:var(--ink)}
.hl{background:linear-gradient(transparent 58%%,var(--accw) 58%%,var(--accw) 92%%,transparent 92%%);padding:0 .06em;margin:0 -.06em}
.kick{display:inline-block;font-family:'Atkinson Hyperlegible';font-weight:700;letter-spacing:.12em;text-transform:uppercase;
  font-size:26px;color:#fff;background:var(--acc);border-radius:10px;padding:7px 16px;transform:rotate(-2deg)}
.tags{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.tag{font-size:24px;font-weight:700;border:3px solid var(--ink);border-radius:999px;padding:5px 16px;background:#fff}
.tag.g{background:var(--ink);color:#fff}
.card{background:var(--paper);border:4px solid var(--ink);border-radius:30px;box-shadow:10px 12px 0 var(--ink);position:relative}
.ws-m{font-family:'Fraunces',Georgia,serif;font-variant-numeric:lining-nums;white-space:nowrap;font-weight:600}
.ws-m i{font-style:italic;padding:0 .02em}
.ws-m sup{font-size:.62em;line-height:0;vertical-align:.55em}
.lv{display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:22px;letter-spacing:.1em;
  text-transform:uppercase;border-radius:12px;padding:8px 0;width:150px}
.lv-bronze{background:var(--bronze-w);color:var(--bronze);border:3px solid var(--bronze)}
.lv-silver{background:var(--silver-w);color:var(--silver);border:3px solid var(--silver)}
.lv-gold{background:var(--gold-w);color:var(--gold);border:3px solid var(--gold)}
.foot{position:absolute;left:0;right:0;bottom:0;height:150px;background:var(--ink);color:#fff;display:flex;align-items:center;
  gap:22px;padding:0 58px}
.foot .u{flex:1;min-width:0;white-space:nowrap;font-weight:700;font-size:34px;letter-spacing:-.01em}
.foot .u b{display:block;overflow:hidden}
.foot .u small{display:block;font-size:22px;font-weight:400;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin-bottom:4px}
.foot .go{flex:none;background:var(--acc);color:#fff;border:3px solid #fff;font-weight:700;font-size:28px;border-radius:999px;padding:16px 28px}
""" % (f("fraunces-latin-wght-normal.woff2"), f("atkinson-hyperlegible-latin-400-normal.woff2"),
       f("atkinson-hyperlegible-latin-700-normal.woff2"), f("caveat-latin-wght-normal.woff2"), accent, wash, W, H)


PIN1_CSS = """
.head{margin-top:44px}
.head .free{font-family:'Caveat',cursive;font-weight:700;font-size:74px;color:var(--acc);line-height:1;display:block;
  transform:rotate(-3deg);margin:0 0 4px 6px}
.head h1{font-size:calc(var(--h1) * 1px)}
.head .sub{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:54px;letter-spacing:-.02em;margin-top:6px}
.sheet{margin-top:34px;padding:26px 30px 18px}
.sheet .sh{display:flex;align-items:baseline;justify-content:space-between;border-bottom:3px dashed #C9D6D2;padding-bottom:12px;margin-bottom:6px}
.sheet .sh b{font-family:'Fraunces',Georgia,serif;font-size:31px}
.sheet .sh span{font-size:22px;color:#5f8a82;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.row{display:flex;align-items:center;gap:24px;padding:16px 0;border-bottom:2px solid #E7EFEC}
.row:last-child{border-bottom:0}
.row .qa{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 26px}
.row .q{font-size:calc(var(--q) * 1px);line-height:1.15}
.row .a{display:inline-flex;align-items:center;gap:12px;background:var(--ok-w);color:var(--ok);border-radius:12px;
  padding:4px 16px 4px 10px;font-size:calc(var(--a) * 1px)}
.row .a .tick{font-family:'Atkinson Hyperlegible';font-weight:700;font-size:.8em;width:1.25em;height:1.25em;border-radius:50%;
  background:var(--ok);color:#fff;display:inline-flex;align-items:center;justify-content:center}
.wse-fr{display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;text-align:center;font-size:.78em;line-height:1.05;margin:0 .12em}
.wse-fr>span:first-child{border-bottom:.08em solid currentColor;padding:0 .18em .04em}
.wse-al{display:none}
.pin{padding-bottom:196px}
.sheet{margin-bottom:40px}
.pin > .head{margin-bottom:34px}
.pin > .sheet{margin-top:auto}
.feat{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-top:auto}
.feat div{background:#fff;border:3px solid var(--ink);border-radius:20px;padding:16px 16px 18px;font-weight:700;font-size:25px;line-height:1.2}
.feat div i{display:flex;width:46px;height:46px;border-radius:50%;align-items:center;justify-content:center;font-style:normal;
  font-size:26px;color:#fff;margin-bottom:10px}
.feat .f1 i{background:var(--ok)} .feat .f2 i{background:var(--acc)} .feat .f3 i{background:#E8590C}
.stamp{position:absolute;right:-26px;top:-46px;width:150px;height:150px;border-radius:50%;background:#FFD43B;border:4px solid var(--ink);
  display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:25px;line-height:1.05;
  transform:rotate(10deg);box-shadow:5px 6px 0 var(--ink)}
"""

PIN2_CSS = """
.head{margin-top:34px}
.head h1{font-size:calc(var(--h1) * 1px);margin-top:16px}
.ex{margin-top:28px;padding:24px 30px 22px}
.ex .qline{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.ex .qline .lv{width:auto;padding:6px 14px;font-size:19px}
.ex .qline .ins{font-size:25px;font-weight:700;color:#5f8a82}
.ex .big{font-size:calc(var(--q) * 1px);margin-top:8px;display:block;line-height:1.15}
.vis{margin:14px 0 6px}
/* area model */
.am{display:grid;gap:0;align-items:stretch;justify-content:start;font-size:calc(var(--am) * .9px)}
.am .lab{font-family:'Fraunces',Georgia,serif;font-weight:700;display:flex;align-items:center;justify-content:center;padding:4px 10px;color:var(--ink)}
.am .lab.f{color:#fff;background:var(--acc);border-radius:50%;width:calc(var(--am) * 1.9px);height:calc(var(--am) * 1.9px);margin:auto 18px auto 0;align-self:center;font-size:calc(var(--am) * .86px)}
.am .cell{display:flex;align-items:center;justify-content:center;border:4px solid var(--ink);min-height:calc(var(--am) * 2.6px);padding:0 16px;font-size:calc(var(--am) * 1px)}
.am .c1{background:var(--accw);border-radius:16px 0 0 16px}
.am .c2{background:#FDE7B0;border-left:0;border-radius:0 16px 16px 0}
.am .arrow{font-size:28px;color:#5f8a82;font-weight:700;padding-left:14px;align-self:center}
/* balance */
.bal{position:relative;height:200px;margin:8px 0 4px}
.bal .beam{position:absolute;left:40px;right:40px;top:108px;height:14px;border-radius:7px;background:var(--ink)}
.bal .post{position:absolute;left:50%;top:114px;width:0;height:0;margin-left:-38px;border-left:38px solid transparent;border-right:38px solid transparent;border-bottom:72px solid var(--acc)}
.bal .base{position:absolute;left:50%;top:184px;width:180px;margin-left:-90px;height:14px;border-radius:7px;background:var(--ink)}
.bal .pan{position:absolute;top:0;width:330px;height:104px;display:flex;align-items:center;justify-content:center;
  background:var(--accw);border:4px solid var(--ink);border-radius:20px;font-size:54px}
.bal .pl{left:30px}.bal .pr{right:30px}
.bal .eq{position:absolute;left:50%;top:14px;transform:translateX(-50%);font-family:'Fraunces',Georgia,serif;font-weight:800;font-size:64px;color:var(--acc)}
/* steps */
.steps{list-style:none;counter-reset:s;margin-top:10px}
.steps>li{counter-increment:s;display:flex;align-items:center;gap:18px;padding:11px 0;border-top:2px solid #E7EFEC;font-size:calc(var(--st) * 1px);line-height:1.25}
.steps>li::before{content:counter(s);flex:none;width:1.6em;height:1.6em;border-radius:50%;background:var(--acc);color:#fff;font-weight:700;
  display:flex;align-items:center;justify-content:center;font-size:.8em}
.steps>li.h{font-weight:700;color:var(--acc);counter-increment:none;padding-bottom:2px}
.steps>li.h::before{content:none}
.steps .ws-note{display:block;font-size:.72em;color:#5f8a82;font-weight:700}
.steps .ws-m{font-weight:600}
.steps .sx{min-width:0}
.ws-hcf{color:var(--acc)}
.steps u{text-decoration-thickness:3px;text-underline-offset:4px}
.ans{display:flex;align-items:center;gap:16px;margin-top:12px;background:var(--ok-w);border:3px solid var(--ok);border-radius:16px;padding:10px 20px;
  font-size:calc(var(--an) * 1px);color:var(--ok)}
.ans .lab{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:700;font-size:.62em;letter-spacing:.1em;text-transform:uppercase}
.oops{margin-top:30px;padding:20px 28px 22px;border-color:var(--no);box-shadow:10px 12px 0 var(--no);background:#FFF7FB}
.oops .t{display:flex;align-items:center;gap:14px;font-weight:700;font-size:27px;letter-spacing:.1em;text-transform:uppercase;color:var(--no)}
.oops .t i{font-style:normal;width:46px;height:46px;border-radius:50%;background:var(--no);color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px}
.oops .w{font-family:'Fraunces',Georgia,serif;font-weight:700;font-size:calc(var(--q) * .9px);margin-top:8px;color:var(--no)}
.oops .w s{text-decoration-thickness:4px}
.oops .fb{font-size:calc(var(--fb) * 1px);line-height:1.32;margin-top:8px}
.oops .fb .ws-m{font-weight:700}
.oops .src{font-size:21px;color:#5f8a82;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-top:8px}
.wse-sub-ck{display:block;color:#5f8a82;font-size:.92em;margin-top:4px}
.wse-fr{display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;text-align:center;font-size:.78em;line-height:1.05;margin:0 .12em}
.wse-fr>span:first-child{border-bottom:.08em solid currentColor;padding:0 .18em .04em}
.wse-al{display:none}
.steps li:has(.wse-first){display:none}
.steps .sx > [class*="-row"]{display:flex;align-items:center;gap:22px;flex-wrap:nowrap}
"""

FIT_JS = """
async () => {
  await document.fonts.ready;
  const root = document.documentElement, foot = document.querySelector('.foot');
  const bottom = () => Math.max(...[...document.querySelectorAll('.pin > *')].map(e => e.getBoundingClientRect().bottom));
  const start = JSON.parse(root.dataset.fit);           // {name: [start, min]}
  let vars;
  const set = k => root.style.setProperty('--' + k, vars[k][0]);
  const over = () => bottom() > foot.getBoundingClientRect().top - 34 ||
    [...document.querySelectorAll('.fitw')].some(e => e.scrollWidth > e.clientWidth + 1);
  // optional extras, dropped in this order only when shrinking to the minimum sizes is not enough
  document.querySelectorAll('.oops .src').forEach(e => e.dataset.drop = 1);
  document.querySelectorAll('.steps > li').forEach(e => { if (e.querySelector('[class*="-ck"]') || /^Check/.test(e.textContent.trim())) e.dataset.drop = 2; });
  document.querySelectorAll('.oops [class*="sub-ck"]').forEach(e => e.dataset.drop = 3);
  let dropped = 0;
  for (; dropped <= 3; dropped++) {
    document.querySelectorAll('[data-drop]').forEach(e => { if (+e.dataset.drop <= dropped) e.style.display = 'none'; });
    vars = JSON.parse(JSON.stringify(start)); Object.keys(vars).forEach(set);
    for (let i = 0; i < 80 && over(); i++) {
      let moved = false;
      for (const k of Object.keys(vars)) if (vars[k][0] > vars[k][1]) { vars[k][0] = Math.max(vars[k][1], vars[k][0] * 0.96); set(k); moved = true; }
      if (!moved) break;
    }
    if (!over()) break;
  }
  const u = document.querySelector('.foot .u b');
  let fs = 34; while (u && u.scrollWidth > u.clientWidth && fs > 18) { fs -= 1; u.style.fontSize = fs + 'px'; }
  return { overflow: over(), vars, dropped };
}
"""


SKILL_BASE = """
/* defaults for skill markup; the skill's own static/css/ws-<id>.css (loaded next) wins, the pin layout after it */
:where([class$="-al"]),:where(.wse-al){display:none}
:where(mark){background:none;color:inherit}
:where(.steps [class*="-row"]){display:flex;align-items:center;gap:18px;flex-wrap:nowrap}
:where(.steps [class*="-chip"]){display:inline-flex;flex-direction:column;align-items:flex-start;background:var(--accw);border-radius:12px;
  padding:4px 14px;font-size:.9em;line-height:1.1;min-width:5.2em;font-weight:700;color:var(--acc)}
:where(.steps [class*="-chip"] b){font-family:'Fraunces',Georgia,serif;font-size:1.15em;color:var(--acc)}
:where(.steps [class*="-chip"] small){font-size:.66em;color:#5f8a82;font-weight:700}
/* equation steps from the engine (.wse-row): the move chip, then the equation */
:where(.steps .wse-row){display:flex;align-items:center;gap:18px;flex-wrap:nowrap}
:where(.steps .wse-chip){display:inline-flex;flex-direction:column;align-items:flex-start;background:var(--accw);border-radius:12px;padding:4px 14px;
  font-size:.9em;line-height:1.1;min-width:5.2em}
:where(.steps .wse-chip b){font-family:'Fraunces',Georgia,serif;font-size:1.15em;color:var(--acc)}
:where(.steps .wse-chip small){font-size:.66em;color:#5f8a82;font-weight:700}
:where(.steps .wse-ck){font-size:.82em;color:var(--ok)}
:where(.steps .wse-tick){font-weight:700}
"""


def skill_css(root, sid, src=None):
    """The skill's own stylesheet; for a mixed-practice pin also the stylesheet(s) of the skill the example comes from."""
    ids = [sid] + (["solving-equations"] if src == "equations-with-brackets" else []) + ([src] if src else [])
    rels = ["static/css/ws-%s.css" % i for i in ids]
    return "".join('<link rel="stylesheet" href="%s">' % furl(root, rel) for rel in rels if os.path.exists(os.path.join(root, rel)))


TAG_CSS = """<style>.ptag{display:inline-flex;align-items:center;font:700 21px/1 'Atkinson Hyperlegible',sans-serif;letter-spacing:.07em;
text-transform:uppercase;color:#fff;background:var(--t);border-radius:999px;padding:8px 16px;white-space:nowrap}
.qline .ptag{font-size:19px}</style>"""


def ptag(m):
    return '<span class="ptag wsm-t%d">%s</span>' % (m["part"], esc(m["tag"])) if m.get("tag") else ""


def shell(root, m, body, css, fit):
    acc, wash = m["accent"]
    return """<!doctype html><html data-fit='%s'><head><meta charset="utf-8"><style>%s%s</style>%s<style>%s</style></head>
<body><div class="bg"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><span class="blob b4"></span></div>
<div class="pin ws"><div class="top">%s<span class="brand">Learn<b>Lattice</b></span><span class="pill">%s</span></div>%s</div>
<div class="foot"><div class="u"><small>%s</small><b>learnlattice.org%s</b></div><span class="go">%s</span></div>
</body></html>""" % (json.dumps(fit), page_css(root, acc, wash), SKILL_BASE, skill_css(root, m["id"], m.get("src")) + (TAG_CSS if (m.get("tag") or any(r.get("tag") for r in m.get("rows", []))) else ""), css, LOGO,
                     "Free · no login" if m["pin"] == 1 else "Worked example", body,
                     "Free generator · answer key" if m["pin"] == 2 else "Make a sheet in one click",
                     htmlmod.escape(m["url"].rstrip("/")), "Try it &rarr;" if m["pin"] == 1 else "Practise &rarr;")


def esc(s):
    return htmlmod.escape(s or "")


def pin1_html(root, m):
    name = m["name"]
    rows = "".join(
        '<div class="row"><span class="lv lv-%s">%s</span><div class="qa fitw">%s<span class="q ws-m">%s</span>'
        '<span class="a"><span class="tick">&#10003;</span><span class="ws-m">%s</span></span></div></div>' % (
            r["level"], esc(r["label"]), ptag(r), r["q"], r["a"]) for r in m["rows"])
    tags = "".join('<span class="tag%s">%s</span>' % (" g" if i == 0 else "", esc(t))
                   for i, t in enumerate([m["grades"]] + m["tags"]) if t)
    h1 = 104 if len(name) <= 18 else 92 if len(name) <= 24 else 78
    body = """<div class="head"><span class="free">Free</span><h1><span class="hl">%s</span></h1>
<div class="sub">worksheet generator</div><div class="tags">%s</div></div>
<div class="card sheet last"><div class="stamp">with<br>answer<br>key</div>
<div class="sh"><b>%s</b></div>%s</div>
<div class="feat"><div class="f1"><i>&#10003;</i>Answer key and worked solutions</div><div class="f2"><i>&#9113;</i>Print A4 or Letter, or do it online</div>
<div class="f3"><i>&#8635;</i>New questions every click</div></div>""" % (esc(name), tags, esc(m["rows"][0]["instruction"]), rows)
    return shell(root, m, body, PIN1_CSS, {"h1": [h1, 60], "q": [64, 36], "a": [50, 30]})


def area_html(a):
    sign = "&times;"
    lab = lambda h: '<span class="lab"><span>%s</span></span>' % h
    head = '<span></span>' + lab(a["terms"][0]) + lab(a["terms"][1]) + '<span></span>'
    if a["kind"] == "expand":
        row = '<span class="lab f"><span>%s</span></span><span class="cell c1 ws-m"><span>%s</span></span><span class="cell c2 ws-m"><span>%s</span></span>' \
              '<span class="arrow">multiply<br>each part</span>' % (a["f"], a["prods"][0], a["prods"][1])
    else:
        row = '<span class="lab f"><span>%s</span></span><span class="cell c1 ws-m"><span>%s</span></span><span class="cell c2 ws-m"><span>%s</span></span>' \
              '<span class="arrow">same height:<br>the HCF</span>' % (a["f"], a["prods"][0], a["prods"][1])
    del sign
    return '<div class="vis"><div class="am ws-m" style="grid-template-columns:auto minmax(250px,auto) minmax(190px,auto) auto">%s%s</div></div>' % (head, row)


def pin2_html(root, m):
    vis = ""
    if m["area"]:
        vis = area_html(m["area"])
    elif m["balance"]:
        vis = '<div class="vis"><div class="bal"><span class="pan pl ws-m" data-side="l"></span><span class="pan pr ws-m" data-side="r"></span>' \
              '<span class="beam"></span><span class="post"></span><span class="base"></span></div></div>'
    steps = "".join('<li class="%s"><span class="sx">%s</span></li>' % ("h" if s["k"] == "head" else "s", s["html"]) for s in m["steps"])
    oops = ""
    if m["mistake"]:
        oops = """<div class="card oops last"><div class="t"><i>&#10007;</i>Common mistake</div>
<div class="w ws-m"><s>%s</s></div><div class="fb">%s</div><div class="src">The hint the online mode gives</div></div>""" % (
            re.sub(r"&[a-z]+;|([a-z])", lambda x: "<i>%s</i>" % x.group(1) if x.group(1) else x.group(0), esc(m["mistake"]["wrong"])), m["mistake"]["feedback"])
    ans = "" if m["equation"] else '<div class="ans"><em class="lab">Answer</em><span class="ws-m">%s</span></div>' % m["a"]
    if m["equation"]:
        ans = '<div class="ans"><em class="lab">Answer</em><span class="ws-m">%s</span></div>' % m["a"]
    body = """<div class="head"><span class="kick">%s</span><h1>%s</h1></div>
<div class="card ex%s"><div class="qline"><span class="lv lv-%s">%s</span>%s<span class="ins">%s</span></div>
%s%s<ol class="steps">%s</ol>%s</div>%s""" % (
        esc(m["name"]), esc(m["how"]), "" if oops else " last", m["level"], esc(m["label"]), ptag(m), esc(m["instruction"]) if not m.get("tag") else "",
        "" if m["balance"] else '<span class="big ws-m">%s</span>' % m["q"], vis, steps, ans, oops)
    fit = {"h1": [88 if len(m["how"]) <= 22 else 76, 66], "q": [60, 50], "st": [36, 22], "an": [46, 38], "fb": [29, 22], "am": [44, 30]}
    return shell(root, m, body, PIN2_CSS, fit)


BALANCE_JS = """
() => {
  const first = document.querySelector('.steps .wse-first');
  if (!first) return;
  const l = first.querySelector('.wse-l'), r = first.querySelector('.wse-r');
  const pl = document.querySelector('.bal .pl'), pr = document.querySelector('.bal .pr');
  if (l && pl) pl.innerHTML = '<span>' + l.innerHTML + '</span>'; if (r && pr) pr.innerHTML = '<span>' + r.innerHTML + '</span>';
  const eq = document.createElement('span'); eq.className = 'eq'; eq.textContent = '=';
  document.querySelector('.bal').appendChild(eq);
}
"""


def optimise(png_bytes):
    """Palette PNG (256 colours, dithered off): flat colours and text stay crisp, a third of the bytes."""
    from PIL import Image
    im = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    out = io.BytesIO()
    q.save(out, format="PNG", optimize=True)
    data = out.getvalue()
    return data if len(data) < len(png_bytes) else png_bytes


def render_all(root, jobs, shots=None):
    """jobs: [(filename, html)] -> {filename: png bytes}"""
    from playwright.sync_api import sync_playwright
    out = {}
    tmp = tempfile.mkdtemp(prefix="pins-")
    chrome = os.environ.get("CHROME", "/usr/bin/google-chrome")
    with sync_playwright() as p:
        kw = {"executable_path": chrome} if os.path.exists(chrome) else {}
        b = p.chromium.launch(args=["--allow-file-access-from-files", "--font-render-hinting=none"], **kw)
        page = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        for name, doc in jobs:
            f = os.path.join(tmp, name + ".html")
            wr(f, doc)
            page.goto("file://" + f)
            page.evaluate(BALANCE_JS)
            res = page.evaluate(FIT_JS)
            if res.get("overflow"):
                print("  warning: %s still overflows at the smallest sizes; shorten its content" % name)
            raw = page.screenshot(type="png", clip={"x": 0, "y": 0, "width": W, "height": H})
            out[name] = optimise(raw)
            if shots:
                os.makedirs(shots, exist_ok=True)
                wr(os.path.join(shots, name), out[name])
        b.close()
    shutil.rmtree(tmp, ignore_errors=True)
    return out


# ── docs/marketing/pins.md ────────────────────────────────────────────────────────────────────────────────────
def lc(name):
    return name[0].lower() + name[1:] if name and not name[:2].isupper() else name


def clip(s, n):
    if len(s) <= n:
        return s
    s = s[: n - 1]
    return s[: s.rfind(" ")].rstrip(",;: ") + "."


SMALL = {"a", "an", "and", "as", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"}


def titlecase(s):
    return " ".join(w if (i and w.lower() in SMALL) or not w[:1].isalpha() else w[:1].upper() + w[1:]
                    for i, w in enumerate(s.split(" ")))


def example(m, qt, at):
    if qt.startswith("Make "):   # rearranging formulas: the question already says what to do
        return "%s: %s" % (qt, at)
    if re.search(r"= \?/|/\?$", qt):   # fractions: a missing number, 3/4 = ?/20
        return "%s, so ? = %s" % (qt, at)
    if qt.endswith("?") and BRANCH_BOARD.get(m.get("branch")):   # a number question in words: "What is the value of the 5 in 24.156? 0.05"
        return "%s %s" % (qt, at)
    if m.get("equation") and BRANCH_BOARD.get(m.get("branch")):   # number skills: "35% of £80: £28", "Simplify 12 : 18: 2 : 3"
        return "%s%s%s" % (qt.rstrip("."), " " if qt.endswith("?") else ": ", at)
    return ("solve %s, so %s" % (qt, at)) if m.get("equation") else "%s = %s" % (qt, at)


def sentence(t):
    t = t.strip()
    return t if t[-1:] in ".!?" else t + "."


def pin_copy(m, sk):
    """Title (<= 100), description (<= 500), alt text, boards for one pin."""
    m = dict(m, branch=sk.get("branch"))   # copy only (not part of the hashed pin model)
    name, grades, sid = m["name"], m["grades"], m["id"]
    extra = COPY.get(sid, {})
    kw = extra.get("keywords", "")
    tags = ", ".join(sk.get("tags") or [])
    if m["pin"] == 1:
        m1 = dict(m, equation=m["rows"][0].get("equation", m.get("equation")))
        title = titlecase("Free %s worksheet generator with answer key (%s)" % (name, grades))
        if len(title) > 100:
            title = titlecase("Free %s worksheet generator with answers" % name)
        lv = "; ".join("%s: %s" % (r["label"], r["about"]) for r in m["rows"] if r["about"])
        desc = ("Free %s worksheets in one click, at three levels (%s). Every sheet has an answer key and worked "
                "solutions, prints on A4 or US Letter, and has an online mode with instant feedback. No login. "
                "Example: %s. %s. %s.%s" % (lc(name), lv or "bronze, silver and gold",
                                             example(m1, m["rows"][0]["qt"], m["rows"][0]["at"]), grades, tags, (" Also: " + kw + ".") if kw else ""))
        alt = "%s worksheet generator: a bronze, silver and gold question with answers, for example %s" % (
            name, example(m1, m["rows"][0]["qt"], m["rows"][0]["at"]))
    else:
        title = titlecase("%s: worked example and a common mistake (%s)" % (m["how"], grades))
        if len(title) > 100:
            title = titlecase("%s: worked example and a common mistake" % m["how"])
        mk = m["mistake"]
        desc = ("%s: a worked example, step by step. %s. %sFrom a free %s worksheet generator with bronze, silver and gold "
                "levels, answer keys and worked solutions. %s.%s" % (
                    m["how"].rstrip("."), example(m, m["qt"], m["at"])[:1].upper() + example(m, m["qt"], m["at"])[1:],
                    ("A common mistake is %s; the online mode's hint: %s " % (mk["wrong"], sentence(plain(mk["feedback"])))) if mk else "",
                    lc(name), grades, (" " + kw[0].upper() + kw[1:] + ".") if kw else ""))
        if len(desc) > 500 and mk:   # keep the mistake, drop the hint text
            desc = desc.replace("; the online mode's hint: " + sentence(plain(mk["feedback"])), ". The online mode explains why.")
        alt = "Worked example in steps: %s%s" % (example(m, m["qt"], m["at"]), (", with the common mistake %s" % mk["wrong"]) if mk else "")
    boards = ["Free maths worksheets with answer keys", BRANCH_BOARD.get(sk.get("branch"), "Middle school algebra"), "MYP Mathematics"]
    if extra.get("board"):
        boards.insert(1, extra["board"])
    return {"title": clip(title, 100), "desc": clip(desc, 500), "alt": clip(alt, 500), "boards": boards}


def link(m, n):
    return "%s%s?%s&utm_content=%s-%d" % (SITE, m["url"], UTM, m["id"], n)


def write_pins_md(root, entries):
    lines = [
        "# Pinterest pins for the worksheet generators",
        "",
        "Generated by `python3 tools/gen_pins.py` from `data/worksheets.yaml` and the generators (seed %s). Do not edit by hand:"
        " change `COPY` in the script or the data, then rerun. `python3 tools/gen_pins.py --check` keeps this file, the"
        " PNGs and the engine in step." % SEED,
        "",
        "How to post (plan: Friday sharing, 3 to 5 pins a week): upload the PNG, paste title, description and link, add the"
        " alt text, pick one board (save to the others later, a few days apart). Pin 1s first, then pin 2s the next week.",
        "",
    ]
    for sk, ms in entries:
        lines += ["## %s" % ms[0]["name"], ""]
        for m in ms:
            fn = "%s-%d.png" % (sk["id"], m["pin"])
            c = pin_copy(m, sk)
            lines += [
                "### %s" % fn, "",
                "![%s](../../static/img/pins/%s)" % (esc(c["alt"]), fn), "",
                "- **Title** (%d/100): %s" % (len(c["title"]), c["title"]),
                "- **Description** (%d/500): %s" % (len(c["desc"]), c["desc"]),
                "- **Link:** %s" % link(m, m["pin"]),
                "- **Alt text:** %s" % c["alt"],
                "- **Boards:** %s" % "; ".join(c["boards"]),
                "",
            ]
    os.makedirs(os.path.join(root, os.path.dirname(PINS_MD)), exist_ok=True)
    wr(os.path.join(root, PINS_MD), "\n".join(lines))


# ── build and check ───────────────────────────────────────────────────────────────────────────────────────────
def png_size(path):
    with open(path, "rb") as f:
        head = f.read(24)
    if head[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    return struct.unpack(">II", head[16:24])


def sha(path):
    return hashlib.sha256(rd(path, True)).hexdigest()[:16]


def all_models(root, data=None):
    skills = live_skills(root)
    ids = [s["id"] for s in skills if s["_js"]]
    data = data if data is not None else extract(root, ids)
    out = []
    for sk in skills:
        d = data.get(sk["id"])
        if not sk["_js"] or not d or d.get("error"):
            out.append((sk, None, (d or {}).get("error") or "no static/js/worksheets/%s.js" % sk["id"]))
            continue
        out.append((sk, models(sk, d), None))
    return out


def build(root, only=None, shots=None):
    entries = all_models(root)
    side_path = os.path.join(root, SIDECAR)
    side = json.loads(rd(side_path)) if os.path.exists(side_path) else {}
    side = {"design": DESIGN, "seed": SEED, "skills": side.get("skills", {})}
    jobs, keep = [], []
    for sk, ms, err in entries:
        if err:
            print("skip %s: %s" % (sk["id"], err))
            continue
        keep.append((sk, ms))
        if only and sk["id"] not in only:
            continue
        for m in ms:
            jobs.append(("%s-%d.png" % (sk["id"], m["pin"]), pin1_html(root, m) if m["pin"] == 1 else pin2_html(root, m), sk, m))
    pngs = render_all(root, [(n, h) for n, h, _, _ in jobs], shots)
    os.makedirs(os.path.join(root, PIN_DIR), exist_ok=True)
    for name, _, sk, m in jobs:
        path = os.path.join(root, PIN_DIR, name)
        wr(path, pngs[name])
        e = side["skills"].setdefault(sk["id"], {"pins": {}})
        e["url"] = sk["url"]
        e["pins"][name] = {"model": model_hash(m), "png": sha(path), "bytes": os.path.getsize(path)}
        print("%-34s %6.0f KB" % (name, os.path.getsize(path) / 1024.0))
    live = {sk["id"] for sk, _ in keep}
    for sid in list(side["skills"]):
        if sid not in live:
            del side["skills"][sid]
    for f in glob.glob(os.path.join(root, PIN_DIR, "*.png")):
        sid = re.sub(r"-\d+\.png$", "", os.path.basename(f))
        if sid not in live:
            os.remove(f)
            print("removed %s (skill not live)" % os.path.basename(f))
    side["skills"] = dict(sorted(side["skills"].items()))
    wr(side_path, json.dumps(side, indent=1, sort_keys=True) + "\n")
    write_pins_md(root, keep)
    print("wrote %s and %s" % (SIDECAR, PINS_MD))


def built_page(root, url, public):
    if public:
        return os.path.exists(os.path.join(public, url.strip("/"), "index.html"))
    for f in glob.glob(os.path.join(root, "content", "**", "*.md"), recursive=True):
        txt = rd(f)[:3000]
        if re.search(r'^url:\s*["\']?%s["\']?\s*$' % re.escape(url), txt, re.M):
            return True
    return False


def check(root, public=None, data=None):
    """List of failures (empty = all pins present, current, within limits, and pointing at real pages)."""
    fails = []
    side_path = os.path.join(root, SIDECAR)
    side = json.loads(rd(side_path)) if os.path.exists(side_path) else {}
    if not side:
        fails.append("%s is missing: run python3 tools/gen_pins.py" % SIDECAR)
    md_path = os.path.join(root, PINS_MD)
    md = rd(md_path) if os.path.exists(md_path) else ""
    if not md:
        fails.append("%s is missing: run python3 tools/gen_pins.py" % PINS_MD)
    live = set()
    for sk, ms, err in all_models(root, data):
        live.add(sk["id"])
        if err:
            fails.append("%s: live but its generator does not run (%s)" % (sk["id"], err))
            continue
        e = (side.get("skills") or {}).get(sk["id"], {})
        if e.get("url") != sk["url"]:
            fails.append("%s: pins point at %s but data/worksheets.yaml says %s: rerun gen_pins.py" % (sk["id"], e.get("url"), sk["url"]))
        if not sk.get("url") or not built_page(root, sk["url"], public):
            fails.append("%s: pin URL %s is not a built page" % (sk["id"], sk.get("url")))
        for m in ms:
            name = "%s-%d.png" % (sk["id"], m["pin"])
            path = os.path.join(root, PIN_DIR, name)
            rec = (e.get("pins") or {}).get(name)
            if not os.path.exists(path):
                fails.append("%s is missing: run python3 tools/gen_pins.py --only %s" % (name, sk["id"]))
                continue
            size = png_size(path)
            if size != (W, H):
                fails.append("%s is %s, not %dx%d" % (name, "not a PNG" if size is None else "%dx%d" % size, W, H))
            if os.path.getsize(path) > MAX_BYTES:
                fails.append("%s is %d KB (limit %d KB)" % (name, os.path.getsize(path) // 1024, MAX_BYTES // 1024))
            if not rec:
                fails.append("%s has no entry in %s: rerun gen_pins.py" % (name, SIDECAR))
            elif rec.get("model") != model_hash(m):
                fails.append("%s is stale: the generator or data/worksheets.yaml now gives different content (or the pin "
                             "design changed). Run python3 tools/gen_pins.py --only %s" % (name, sk["id"]))
            elif rec.get("png") != sha(path):
                fails.append("%s was changed by hand (hash differs from %s): rerun gen_pins.py" % (name, SIDECAR))
            if md:
                sec = md.split("### " + name, 1)
                if len(sec) < 2:
                    fails.append("%s: no entry in %s" % (name, PINS_MD))
                else:
                    body = sec[1].split("\n### ", 1)[0].split("\n## ", 1)[0]
                    t = re.search(r"\*\*Title\*\* \(\d+/100\): (.*)", body)
                    d = re.search(r"\*\*Description\*\* \(\d+/500\): (.*)", body)
                    lk = re.search(r"\*\*Link:\*\* (\S+)", body)
                    if not t or len(t.group(1)) > 100:
                        fails.append("%s: title missing or over 100 characters in %s" % (name, PINS_MD))
                    if not d or len(d.group(1)) > 500:
                        fails.append("%s: description missing or over 500 characters in %s" % (name, PINS_MD))
                    if not lk or not lk.group(1).startswith(SITE + sk["url"] + "?") or UTM not in lk.group(1):
                        fails.append("%s: link in %s must be %s%s?%s..." % (name, PINS_MD, SITE, sk["url"], UTM))
    for f in glob.glob(os.path.join(root, PIN_DIR, "*.png")):
        sid = re.sub(r"-\d+\.png$", "", os.path.basename(f))
        if sid not in live:
            fails.append("%s: pin for a skill that is not live (rerun gen_pins.py to remove it)" % os.path.basename(f))
    return fails


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--check", nargs="?", const="", default=None, metavar="PUBLIC_DIR",
                    help="check only; with PUBLIC_DIR also check each pin URL is a built page")
    ap.add_argument("--only", nargs="*", help="remake only these skill ids")
    ap.add_argument("--shots", help="also copy the PNGs here (previews)")
    ap.add_argument("--root", default=ROOT)
    a = ap.parse_args(argv)
    if a.check is not None:
        fails = check(a.root, a.check or None)
        for f in fails:
            print("FAIL", f)
        n = len(live_skills(a.root))
        print("gen_pins --check: %d live skill(s), %s" % (n, "%d problem(s)" % len(fails) if fails else "all pins current"))
        return 1 if fails else 0
    build(a.root, set(a.only) if a.only else None, a.shots)
    return 0


if __name__ == "__main__":
    sys.exit(main())
