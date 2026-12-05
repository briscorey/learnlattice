#!/usr/bin/env python3
"""Content lint for LearnLattice (maths-focused, runs over all content/**/*.md).

Each rule is a *kind* of mistake that has been found on the site at least once.
Problems on maths pages are errors (exit 1); the same problems on other pages are
warnings, so science pages are reported without blocking CI. A few rules are
always warnings. Justified exceptions go in tools/content_lint_allow.yaml
(page + rule + reason). See tools/README-checks.md for the antifragile loop.

Usage:
  python3 tools/content_lint.py                 # whole tree, report grouped by rule
  python3 tools/content_lint.py content/resources/the-pizza-problem.md
  python3 tools/content_lint.py --maths-only    # only report maths pages
  python3 tools/content_lint.py --rules         # list the rules
  python3 tools/content_lint.py --errors-only   # hide warnings
  python3 tools/content_lint.py --update-baseline   # after fixing ratchet backlog (em dashes...)
"""
import argparse
import glob
import os
import re
import sys
from collections import defaultdict

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("content_lint: PyYAML is required (pip install pyyaml)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ─────────────────────────────── rule catalogue ───────────────────────────────
# rule id -> (default severity on maths pages, severity elsewhere, description)
RULES = {
    "drafting-text": ("error", "error", "Leftover drafting / AI text (\"Wait:\", \"Let me recompute\", \"As an AI\", \"I apologise\" ...)"),
    "em-dash": ("error", "warning", "Em dash (\u2014) in text: the site style uses colons, commas or full stops"),
    "em-dash-damage": ("error", "warning", "Damage left by an em-dash replacement script: \"?.\", \"!.\" or \". lowercase\""),
    "single-dollar-maths": ("error", "warning", "Inline maths in single dollars ($x$) does not render: use \\\\( ... \\\\) in Markdown"),
    "garbled-money": ("error", "warning", "Currency turned into maths delimiters (\"\\\\(1 every ... \\\\)1\"): write prices as plain text"),
    "maths-delimiters": ("error", "warning", "Maths delimiter that will not render (\\( in Markdown is eaten by the escape; \\\\( in raw HTML stays doubled; unbalanced pairs)"),
    "raw-latex": ("error", "warning", "LaTeX command outside maths delimiters (renders as raw text)"),
    "fm-yaml": ("error", "error", "Front matter does not parse"),
    "fm-unknown-taxonomy": ("error", "warning", "Taxonomy-like front-matter key that hugo.toml [taxonomies] does not define (the page silently drops out of that hub)"),
    "fm-key-concept": ("error", "warning", "Key concept is not valid (maths pages: Form, Logic, Relationships; others: one of the 16 MYP key concepts)"),
    "fm-related-as-key": ("error", "warning", "A related concept is listed as a key concept"),
    "shell-thin": ("error", "warning", "Thin page: body under the word threshold and not marked noindex"),
    "shell-duplicate": ("error", "warning", "Near-identical body to another page (template shell) and not marked noindex"),
    "link-to-hidden": ("error", "warning", "Links to a hidden shell page (shell: true / noindex: true)"),
    "link-to-future": ("error", "warning", "Links to a page dated in the future (production builds omit it, so the link 404s until its date)"),
    "maths-strand-count": ("error", "warning", "Wrong number of strands for a maths criterion (MYP maths: A 3, B 3, C 5, D 5)"),
    "mixed-subject-wording": ("error", "warning", "\"mathematics or science\" style wording on a maths-only assessment guide (content/assessment, maths blog guides)"),
    "non-ib-band-label": ("error", "warning", "Non-IB band labels (Limited/Adequate/Substantial/Excellent) next to level ranges"),
    "punctuation-damage": ("error", "warning", "Broken punctuation such as \"word,.\" (a list item cut short)"),
    "hardcoded-count": ("warning", "warning", "Hard-coded resource count in prose (goes stale; templates compute live counts)"),
    "shell-missing-flags": ("error", "error", "Page has shell: true but is missing noindex: true or build.list: never"),
    # ---- Phase 0 consolidation (each one was found on the live site, December 2026)
    "html-code-block": ("error", "error", "Closing HTML tag indented 4+ spaces after a blank line: Markdown turns it into a code block showing '</div>' as text"),
    "display-maths-paragraph": ("error", "error", "$$ shares a paragraph with text: the passthrough extension silently DROPS the text before it (put $$ on its own line with a blank line above)"),
    "unescaped-dollar": ("error", "warning", "Bare $ in Markdown text: the $...$ passthrough swallows everything up to the next $ (Markdown inside stops rendering). Write \\$12, or \\\\( \\\\) for maths"),
    "template-text": ("error", "warning", "Generator placeholder text built from the page title (\"Students should reference the central question\", \"What makes X worth investigating?\" ...)"),
    "copied-front-matter": ("error", "warning", "Front-matter item copied from an unrelated page (pi-measurement myths without any measuring, acid/pH items on a maths-only page)"),
    "repeated-myth": ("warning", "warning", "Generic misconception repeated on 3+ pages with different topics (template filler: replace with a misconception this task really provokes)"),
    "truncated-front-matter": ("error", "warning", "hook/description cut off (ends in a contraction stem such as \"You can\", in '...', or is the description chopped mid-sentence)"),
    "heading-damage": ("error", "warning", "Em-dash damage in a heading or list label (\"Part A. The ...\", \"**Predict**. What ...\"): use a colon"),
    "science-criterion-on-maths": ("error", "error", "Science criterion name (Inquiring and designing, Processing and evaluating) on a maths-only page"),
    "invented-strand": ("error", "warning", "Criterion B strands that are not MYP (\"four Criterion B strands\", \"Select a method | Apply strategies | Describe patterns\" rows)"),
    "year5-wording": ("warning", "warning", "Year 5 descriptor wording (\"prove, or verify and justify\") on a page tagged only for Grades 6-8 / MYP Years 1-3"),
    "unit-slip": ("error", "warning", "Known unit or variable slip (\"1 cal = 4.184 kJ\" is 1 kcal; \"R₀ = 0\" clashes with the basic reproduction number)"),
    "mark-total": ("error", "error", "Question marks do not add up to the stated total (\"Total: N marks\")"),
    "fm-key-concept-maths": ("warning", "warning", "Maths-only page uses an MYP key concept other than Form, Logic or Relationships (allowed in some units, but check it is intended)"),
}

# Rendering rules are errors on every blog post too (broken maths is broken anywhere public).
RENDER_RULES = {"single-dollar-maths", "garbled-money", "maths-delimiters", "raw-latex", "unescaped-dollar"}
# Ratchet rules: the existing backlog (recorded in tools/content_lint_baseline.yaml) is
# reported as "baseline" warnings; any page that gets MORE hits than its baseline fails.
# The baseline may only shrink (--update-baseline refuses to grow it without --force).
RATCHET_RULES = {"em-dash", "fm-unknown-taxonomy"}

MATHS_HUBS = ("mathematics", "number-sense", "fractions", "geometry", "algebra", "statistics")
MATHS_KEY_CONCEPTS = {"Form", "Logic", "Relationships"}
MYP_KEY_CONCEPTS = {
    "Aesthetics", "Change", "Communication", "Communities", "Connections", "Creativity",
    "Culture", "Development", "Form", "Global interactions", "Identity", "Logic",
    "Perspective", "Relationships", "Systems", "Time, place and space",
}
# MYP related concepts (maths and sciences guides) plus spelling variants seen on the site
RELATED_CONCEPTS = {
    # mathematics
    "Change", "Equivalence", "Generalization", "Generalisation", "Justification", "Measurement",
    "Model", "Models", "Pattern", "Patterns", "Quantity", "Representation", "Simplification",
    "Space", "System", "Approximation", "Validity",
    # sciences
    "Balance", "Consequences", "Energy", "Environment", "Evidence", "Function", "Interaction",
    "Movement", "Transfer", "Transformation",
}
# Taxonomy-looking keys that are known front-matter params (read by templates), not taxonomies
KNOWN_TAXONOMY_PARAMS = {"year_levels", "resource_types"}
TAXONOMY_LIKE = re.compile(r"^(tags?|subjects?|year[_-]levels?|resource[_-]types?|key[_-]concepts?|global[_-]contexts?|related[_-]concepts?)$", re.I)

MATHS_STRANDS = {"A": 3, "B": 3, "C": 5, "D": 5}
NUM_WORDS = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7}
STRAND_COUNT = re.compile(r"\bCriterion ([ABCD])\b[^.\n]{0,60}?\b(one|two|three|four|five|six|seven|[1-7])[ -](?:separate |assessed |IB )?strands\b", re.I)
MIXED_SUBJECT = re.compile(r"\b(?:mathematical (?:or|and|/) ?scientific|scientific (?:or|and|/) ?mathematical|mathematics (?:or|and|/) ?science|science (?:or|and|/) ?mathematics|maths? (?:or|/) ?science)\b", re.I)
BAND_LABEL = re.compile(r"\b[1357]\s*[-–]\s*[2468]\b[^\n|]{0,40}?\b(Limited|Adequate|Substantial|Excellent)\b|\b(Limited|Adequate|Substantial|Excellent)\b[^\n|]{0,15}?\(?\s*[1357]\s*[-–]\s*[2468]\b")
HARDCODED_COUNT = re.compile(r"\b(?:over|more than|nearly|almost|about)\s+\d[\d,]*\+?\s+(?:\w+\s+){0,3}?(?:resources|investigations|tasks|activities|lessons|labs)\b|\b\d{2,}\+?\s+(?:free\s+)?(?:MYP\s+)?(?:maths?|mathematics|science|inquiry-based)?\s*(?:resources|investigations)\b", re.I)

THIN_WORDS = 250
DUP_JACCARD = 0.6  # 5-word shingle similarity (the audit found the D shells at > 60%)

DRAFTING = [
    (re.compile(r"\bWait:"), "Wait:"),
    (re.compile(r"(?<![\"“‘'])\bWait,\s+(?:that|this|no|let)", re.I), "Wait, ... (not quoted)"),
    (re.compile(r"\bLet me (?:re)?(?:compute|calculate|check|recheck|recalculate|redo|think|try again|reconsider|verify|fix|correct)\b", re.I), "Let me ..."),
    (re.compile(r"(?:^|[.!?]\s+|\(\s*)Actually,\s", re.M), "Actually, "),
    (re.compile(r"\bAs an AI\b|\bas a language model\b", re.I), "As an AI"),
    (re.compile(r"\bI apologi[sz]e\b|\bmy apologies\b", re.I), "I apologise"),
    (re.compile(r"\b(?:Hmm|Hmmm)\b[,.]"), "Hmm"),
    (re.compile(r"\bthis exceeds the budget\. This is intentional\b", re.I), "self-correcting note"),
    (re.compile(r"\b(?:I'll|I will) (?:now )?(?:rewrite|recompute|recalculate|fix that)\b", re.I), "I'll ..."),
    (re.compile(r"\b(?:Oops|Scratch that)\b", re.I), "self-correction"),
    (re.compile(r"(?:^|[.!?]\s+)Correction:"), "self-correction"),
    (re.compile(r"\[(?:TODO|TBD|INSERT|PLACEHOLDER)[^\]]*\]|\bTODO:|\bLorem ipsum\b", re.I), "placeholder"),
]

ABBREV = {
    "e.g", "i.e", "etc", "vs", "approx", "cf", "incl", "no", "nos", "fig", "figs", "eq", "eqs",
    "ca", "esp", "al", "dr", "mr", "mrs", "ms", "st", "vol", "pp", "p", "ch", "sec", "min",
    "max", "hr", "hrs", "yr", "yrs", "approx", "est", "dept", "u.s", "a.m", "p.m", "ph.d",
    "resp", "viz", "aka", "misc", "dimin", "op", "ex", "def", "ft", "in", "lb", "lbs", "oz",
}
LATEX_CMDS = (
    "frac", "dfrac", "sqrt", "times", "div", "cdot", "approx", "leq", "geq", "le", "ge", "neq",
    "pm", "pi", "theta", "alpha", "beta", "infty", "sum", "text", "mathrm", "left", "right",
    "overline", "ldots", "cdots", "degree", "circ", "Rightarrow", "rightarrow", "therefore",
)
RAW_LATEX = re.compile(r"(?<![\\\w])\\(?:%s)(?![A-Za-z])" % "|".join(LATEX_CMDS))
HTML_BLOCK_START = re.compile(r"^ {0,3}<(?:/?[A-Za-z][A-Za-z0-9-]*(?:\s|/?>|$)|!--)")
CURRENCY_DOLLAR = re.compile(r"(?:US|NZ|A|HK|S|C)?\$\s?\d")

# ---- Phase 0 consolidation patterns
# key: "a "b" c"   or   - "a "b" c"   (YAML ends the string at the second quote)
INNER_QUOTES = re.compile(r'^\s*(?:-\s+)?(?:[\w-]+:\s+)?"(?:[^"\\\n]|\\.)*"[ \t]*[^\s#,\]}][^\n]*$')
INDENTED_CLOSE = re.compile(r"\n[ \t]*\n((?: {4,}|\t)</[A-Za-z][A-Za-z0-9-]*>)")
TEMPLATE_TEXT = re.compile(
    r"Students should (?:reference the central question|state the generalisation|apply the formula correctly"
    r"|reason about how changing a variable)"
    r"|Describes observations about .{3,} without explanation"
    r"|\bsimple example related to\b"
    r"|What makes .{3,} worth investigating\?"
    r"|\brelated to criterion\b", re.I)
PI_MYTH = re.compile(r"different value for pi|Pi is exactly 3\.14", re.I)
ACID_ITEM = re.compile(r"\bacids?\b|\bacidic\b|\bpH\b|\balkali", re.I)
FM_TEXT_LISTS = ("misconceptions", "exit_ticket", "quick_check", "hints", "listen_for", "journal_prompts", "warmup")
TRUNC_STEM = re.compile(r"\b(?:wasn|isn|don|doesn|can|won|aren|didn|couldn|shouldn|haven|hasn|wouldn)$", re.I)
DANGLING = re.compile(r"(?:,|\b(?:and|or|but|the|a|an|to|of|for|with|in|on|by|that|which|from|into|using|is|are))$", re.I)
HEADING_DAMAGE = re.compile(r"^#+ .*\b(?:Phase|Part|Lesson|Step|Stage|Round|Task|Level) [0-9A-Z]+\. [A-Z]")
BOLD_LABEL_STOP = re.compile(r"^\s*(?:>\s*)?(?:[-*+]|\d+\.)\s+\*\*[^*\n]*[^.:!?*\s]\*\*\. [A-Z]")
SCIENCE_CRITERIA = re.compile(r"\b(?:Processing and evaluating|Inquiring and designing|Reflecting on the impacts of science)\b", re.I)
INVENTED_STRAND = re.compile(r"\bfour Criterion B strands\b|\bCriterion B (?:has|uses|with) four strands\b|\|\s*(?:Select a method|Apply strategies|Describe patterns)\s*\|", re.I)
YEAR5_WORDING = re.compile(r"prove, or verify and justify", re.I)
UNIT_SLIPS = [
    (re.compile(r"\b1 cal\s*=\s*4\.18\d*\s*kJ\b"), "1 cal = 4.184 J (it is 1 kcal = 4.184 kJ)"),
    (re.compile(r"\b1 kcal\s*=\s*4\.18\d*\s*J\b"), "1 kcal = 4.184 kJ, not J"),
    (re.compile(r"\bR(?:₀|_0|0)\s*=\s*0\b(?![.,]\d)"), "R₀ = 0: R₀ is the basic reproduction number; call the initial recovered count R(0) or I₀/R_start"),
]
# "### Question 3 (4 marks)", "**Q3-4** (6 marks, 3 per graph)", "**Organisation** (2 marks)", "1. ... [3]"
MARK_HEAD = re.compile(r"^\s*(?:#{2,6}\s+(?P<h>[^(\n]{1,40}?)|\*\*(?P<b>[^*\n]{1,40})\*\*:?)\s*\((?P<n>\d+)\s+marks?\b")
MARK_BRACKET = re.compile(r"^\s*(?P<q>(?:\d+[.)]|Q\d+[a-z]?)).*\[(?P<n>\d+)\]\s*$")
MARK_TOTAL = re.compile(r"^\W*Total(?:\s+marks)?\W{0,4}(?P<n>\d+)\s*marks?\W*$|^\W*Total\b[^/\n]{0,20}/\s*(?P<m>\d+)\W*$", re.I)
GRADES_6_8 = re.compile(r"^(?:Grade [678]|MYP Year [123]|Year [789])$", re.I)


# ─────────────────────────────── helpers ───────────────────────────────
def load_taxonomies(root):
    path = os.path.join(root, "hugo.toml")
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    try:
        import tomllib
        data = tomllib.loads(text)
        tax = data.get("taxonomies", {})
    except Exception:  # pragma: no cover - fallback for old Pythons
        tax = {}
        m = re.search(r"^\[taxonomies\]\s*\n(.*?)(?=^\[)", text, re.M | re.S)
        if m:
            for k, v in re.findall(r'^\s*(\w+)\s*=\s*"([^"]+)"', m.group(1), re.M):
                tax[k] = v
    return set(tax.values())


def split_front_matter(text):
    """Return (fm_text, body, body_start_line, kind)."""
    if text.startswith("---"):
        m = re.match(r"---[ \t]*\n(.*?)\n---[ \t]*(?:\n|$)", text, re.S)
        if m:
            return m.group(1), text[m.end():], text[:m.end()].count("\n") + 1, "yaml"
    if text.startswith("+++"):
        m = re.match(r"\+\+\+[ \t]*\n(.*?)\n\+\+\+[ \t]*(?:\n|$)", text, re.S)
        if m:
            return m.group(1), text[m.end():], text[:m.end()].count("\n") + 1, "toml"
    return "", text, 1, None


def blank_keep_lines(s):
    return re.sub(r"[^\n]", " ", s)


def mask_code(body):
    """Blank out fenced code, inline code, HTML comments and shortcode calls (keep line numbers)."""
    body = re.sub(r"^(```|~~~).*?^\1[^\n]*$", lambda m: blank_keep_lines(m.group(0)), body, flags=re.M | re.S)
    body = re.sub(r"<!--.*?-->", lambda m: blank_keep_lines(m.group(0)), body, flags=re.S)
    body = re.sub(r"\{\{[<%].*?[>%]\}\}", lambda m: blank_keep_lines(m.group(0)), body, flags=re.S)
    body = re.sub(r"`[^`\n]+`", lambda m: " " * len(m.group(0)), body)
    body = re.sub(r"<(script|style)\b.*?</\1>", lambda m: blank_keep_lines(m.group(0)), body, flags=re.S | re.I)
    return body


def mask_tags(s):
    """Blank HTML tags (attributes contain class names, URLs...) and Markdown link targets."""
    s = re.sub(r"<[^<>\n]*>", lambda m: " " * len(m.group(0)), s)
    s = re.sub(r"\]\([^)\s]*\)", lambda m: "]" + " " * (len(m.group(0)) - 1), s)
    s = re.sub(r"https?://\S+", lambda m: " " * len(m.group(0)), s)
    return s


def mask_maths(s):
    s = re.sub(r"\$\$.*?\$\$", lambda m: blank_keep_lines(m.group(0)), s, flags=re.S)
    s = re.sub(r"\\{1,2}\((.*?)\\{1,2}\)", lambda m: blank_keep_lines(m.group(0)), s, flags=re.S)
    s = re.sub(r"\\{1,2}\[(.*?)\\{1,2}\]", lambda m: blank_keep_lines(m.group(0)), s, flags=re.S)
    return s


def html_block_lines(body):
    """Set of 0-based line indexes that sit inside a raw HTML block (CommonMark types 6/7:
    from a line starting with a tag to the next blank line). Markdown escapes are not
    processed there, so \\( stays \\( and \\\\( stays \\\\(."""
    inside = set()
    in_block = False
    fence = False
    for i, line in enumerate(body.split("\n")):
        if re.match(r"^\s*(```|~~~)", line):
            fence = not fence
        if fence:
            in_block = False
            continue
        if not line.strip():
            in_block = False
            continue
        if not in_block and HTML_BLOCK_START.match(line):
            in_block = True
        if in_block:
            inside.add(i)
    return inside


def word_count(body):
    t = mask_code(body)
    t = re.sub(r"<[^>]+>", " ", t)
    t = re.sub(r"[#*_>|`\-]+", " ", t)
    return len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.,%-]*", t))


def shingles(body, n=5):
    t = mask_code(body).lower()
    t = re.sub(r"<[^>]+>", " ", t)
    words = re.findall(r"[a-z0-9']+", t)
    return {" ".join(words[i:i + n]) for i in range(max(0, len(words) - n + 1))}


def as_list(v):
    if v is None:
        return []
    if isinstance(v, (list, tuple)):
        return list(v)
    return [v]


class Page:
    def __init__(self, root, path):
        self.path = path
        self.rel = os.path.relpath(path, root)
        self.slug = self.rel[len("content/"):-3] if self.rel.startswith("content/") else self.rel
        with open(path, encoding="utf-8") as fh:
            self.text = fh.read()
        self.fm_text, self.body, self.body_line, self.fm_kind = split_front_matter(self.text)
        self.fm = {}
        self.fm_error = None
        if self.fm_kind == "yaml":
            try:
                self.fm = yaml.safe_load(self.fm_text) or {}
                if not isinstance(self.fm, dict):
                    self.fm_error = "front matter is not a mapping"
                    self.fm = {}
            except yaml.YAMLError as e:
                mark = getattr(e, "problem_mark", None)
                where = " at front-matter line %d, column %d (file line %d)" % (mark.line + 1, mark.column + 1, mark.line + 2) if mark else ""
                self.fm_error = "YAML error%s: %s. Hugo will refuse to build. Usually an unquoted value containing ': ' or a stray quote." % (
                    where, getattr(e, "problem", None) or str(e).splitlines()[0])
        elif self.fm_kind == "toml":
            try:
                import tomllib
                self.fm = tomllib.loads(self.fm_text)
            except Exception as e:  # noqa: BLE001
                self.fm_error = str(e)
        subjects = [str(s) for s in as_list(self.fm.get("subjects"))]
        self.subjects = subjects
        parts = self.rel.split("/")
        self.is_index = os.path.basename(path) == "_index.md"
        self.section = parts[1] if len(parts) > 2 else ""
        tags = " ".join(str(t) for t in as_list(self.fm.get("tags"))).lower()
        self.maths = (
            "Mathematics" in subjects
            or (self.section == "subjects" and len(parts) > 2 and parts[2] in MATHS_HUBS)
            or self.section == "assessment"
            or (self.section == "blog" and bool(re.search(r"\bmath", self.slug + " " + tags + " " + str(self.fm.get("title", "")), re.I)))
        )
        # maths-only scope for strand-count rules: maths-only resources, maths hubs, assessment, maths blog posts
        self.maths_scope_strict = self.maths and (not subjects or all(s == "Mathematics" for s in subjects))
        # maths-only criterion guides: /assessment/criterion-*/ and the myp-math-criterion-* blog guides
        self.maths_guide = bool(re.search(r"^(?:assessment/criterion-[a-d]|blog/myp-maths?-criterion-[a-d])", self.slug))
        self.maths_only = "Mathematics" in subjects and all(s == "Mathematics" for s in subjects)
        build = self.fm.get("build") or self.fm.get("_build") or {}
        self.hidden = bool(self.fm.get("noindex")) or bool(self.fm.get("shell")) or (isinstance(build, dict) and build.get("list") == "never")
        self.draft = bool(self.fm.get("draft"))

    def url(self):
        if "url" in self.fm:
            return "/" + str(self.fm["url"]).strip("/") + "/"
        s = self.slug
        if s.endswith("/_index"):
            s = s[: -len("/_index")]
        elif s.endswith("/index"):
            s = s[: -len("/index")]
        return "/" + s.strip("/") + "/"


# ─────────────────────────────── linter ───────────────────────────────
class Linter:
    def __init__(self, root, allow):
        self.root = root
        self.allow = allow  # list of dicts
        self.allow_used = set()
        self.findings = []  # (rule, severity, rel, line, message)
        self.taxonomies = load_taxonomies(root)

    def report(self, page, rule, line, msg, sev=None):
        strict = page.maths or (rule in RENDER_RULES and page.section == "blog")
        sev = sev or (RULES[rule][0] if strict else RULES[rule][1])
        for i, a in enumerate(self.allow):
            if a.get("rule") in (rule, "*") and self._page_match(a.get("page", ""), page) and (
                not a.get("match") or a["match"] in msg
            ):
                self.allow_used.add(i)
                return
        self.findings.append((rule, sev, page.rel, line, msg))

    @staticmethod
    def _page_match(pattern, page):
        pattern = pattern.strip()
        if not pattern:
            return False
        cands = {page.rel, page.slug, page.rel[len("content/"):] if page.rel.startswith("content/") else page.rel}
        if pattern.endswith("*"):
            return any(c.startswith(pattern[:-1]) for c in cands)
        return pattern in cands or pattern + ".md" in cands

    # ---- text rules
    def lint_text(self, page):
        body = page.body
        masked = mask_code(body)
        lines = masked.split("\n")
        html_lines = html_block_lines(body)
        off = page.body_line

        # Front matter string values that render as text are linted too (with line numbers)
        fm_lines = page.fm_text.split("\n")

        def each_line(include_fm=True):
            if include_fm:
                for i, l in enumerate(fm_lines):
                    yield i + 2, l, True, False
            for i, l in enumerate(lines):
                yield i + off, l, False, i in html_lines

        for ln, line, is_fm, in_html in each_line():
            if is_fm and re.match(r"^\s*(?:#|[\w-]+:\s*(?:https?:|/)|(?:url|aliases|layout|lab|tool_src|game_url|download_url|handout_url|image|images|og_image)\s*:)", line):
                continue
            text = mask_tags(line)
            # drafting text
            for rx, label in DRAFTING:
                if rx.search(text):
                    self.report(page, "drafting-text", ln, "%s: %s" % (label, line.strip()[:120]))
            # em dash
            if "\u2014" in text:
                self.report(page, "em-dash", ln, line.strip()[:120])
            if re.search(r"[A-Za-z],\.(?!\.)", text):
                self.report(page, "punctuation-damage", ln, line.strip()[:120])
            if page.maths and page.maths_scope_strict:
                for m in STRAND_COUNT.finditer(text):
                    n = m.group(2).lower()
                    n = NUM_WORDS.get(n, int(n) if n.isdigit() else 0)
                    want = MATHS_STRANDS[m.group(1).upper()]
                    if n != want and not re.search(r"scien", text, re.I):
                        self.report(page, "maths-strand-count", ln, "Criterion %s has %d strands in MYP maths, text says %d: %s" % (m.group(1).upper(), want, n, line.strip()[:100]))
            if page.maths_guide:
                m = MIXED_SUBJECT.search(text)
                if m:
                    self.report(page, "mixed-subject-wording", ln, "'%s': %s" % (m.group(0), line.strip()[:110]))
            if page.maths:
                m = BAND_LABEL.search(text)
                if m:
                    self.report(page, "non-ib-band-label", ln, "'%s': %s" % (m.group(0), line.strip()[:110]))
            m = HARDCODED_COUNT.search(text)
            if m and not is_fm:
                self.report(page, "hardcoded-count", ln, "'%s': %s" % (m.group(0), line.strip()[:110]))
            # em-dash damage
            nomath = mask_maths(text)
            for m in re.finditer(r"[?!]\.(?!\.)(?=\s|$|[\"'*)])", nomath):
                self.report(page, "em-dash-damage", ln, "'%s' in: %s" % (m.group(0), line.strip()[:120]))
            for m in re.finditer(r"(?<!\.)\.[ \t]+([a-z][a-z'’-]*)(?![A-Z])", nomath):
                before = nomath[: m.start()]
                tok = re.search(r"([A-Za-z][A-Za-z.]*)$", before)
                token = tok.group(1).lower() if tok else ""
                if not tok:
                    # number before the period: "1. then" at list start is a list item; "3.5. x" etc.
                    if re.match(r"^\s*(?:[-*+]\s+)?\d+$", before):
                        continue
                    if not re.search(r"[\d)\]\"'*’”]$", before):
                        continue
                if token in ABBREV or (len(token) == 1 and token.isalpha()):
                    continue
                if re.search(r"\b[a-z]\.[a-z]$", token):  # e.g, i.e written oddly
                    continue
                word = m.group(1)
                if word in ("js", "md", "html", "css", "com", "org", "pdf", "png", "jpg", "svg", "yaml", "py"):
                    continue
                self.report(page, "em-dash-damage", ln, "'. %s' in: %s" % (word, line.strip()[:120]))
            if is_fm:
                continue
            # maths delimiters, money, raw LaTeX: body only
            raw = line
            for m in re.finditer(r"\\{1,2}\)\s?\d", raw):
                self.report(page, "garbled-money", ln, "closing maths delimiter followed by a number (a price?): %s" % raw.strip()[:120])
            for m in re.finditer(r"\\{1,2}\(\s*\d[\d,.]*\s+(?:[a-z]{3,}\s+){2,}", raw):
                self.report(page, "garbled-money", ln, "maths delimiter wrapping words after a number (a price?): %s" % raw.strip()[:120])
            # single dollars
            for m in re.finditer(r"(?<![\$\\\w])\$(?!\$)([^$\n]{1,80}?)(?<![\s\\])\$(?![\$\w])", raw):
                inner = m.group(1)
                if CURRENCY_DOLLAR.match(m.group(0)) or re.match(r"^\s?\d", inner) or "|" in inner or inner.lstrip().startswith(")"):
                    # "$12 and $15": currency pair, not maths
                    continue
                if re.search(r"[\\^_=+<>]|^[A-Za-z]$|\d\s*[a-z]\b|[a-z]\s*\(", inner):
                    self.report(page, "single-dollar-maths", ln, "$%s$ (use \\\\( %s \\\\))" % (inner, inner))
            # delimiter style vs context
            if in_html:
                if re.search(r"\\\\[()]", raw):
                    self.report(page, "maths-delimiters", ln, "\\\\( inside a raw HTML block stays doubled: use \\( there: %s" % raw.strip()[:100])
            else:
                if re.search(r"(?<!\\)\\[()](?!\\)", raw) and not re.search(r"\\\\[()]", raw):
                    self.report(page, "maths-delimiters", ln, "\\( in Markdown renders as '(' (the backslash is an escape): write \\\\( : %s" % raw.strip()[:100])
            opens = len(re.findall(r"\\{1,2}\(", raw))
            closes = len(re.findall(r"\\{1,2}\)", raw))
            if opens != closes:
                self.report(page, "maths-delimiters", ln, "unbalanced \\( \\) on this line (%d open, %d close): %s" % (opens, closes, raw.strip()[:100]))
            # raw LaTeX
            outside = mask_maths(mask_tags(raw))
            for m in RAW_LATEX.finditer(outside):
                self.report(page, "raw-latex", ln, "%s outside \\\\( \\\\) or $$: %s" % (m.group(0), raw.strip()[:100]))
                break

    # ---- front matter rules
    def lint_front_matter(self, page):
        if page.fm_error:
            msg = page.fm_error
            for i, l in enumerate(page.fm_text.split("\n")):
                if INNER_QUOTES.match(l):
                    msg += " Hint: file line %d has double quotes inside a double-quoted value; wrap the value in single quotes (doubling any ') or use curly quotes inside: %s" % (i + 2, l.strip()[:90])
                    break
            self.report(page, "fm-yaml", 1, msg)
            return
        fm = page.fm
        for k in fm:
            if TAXONOMY_LIKE.match(k) and k not in self.taxonomies and k not in KNOWN_TAXONOMY_PARAMS:
                hint = ""
                for t in self.taxonomies:
                    if t.replace("-", "").replace("_", "").rstrip("s") == k.replace("-", "").replace("_", "").rstrip("s"):
                        hint = " (did you mean `%s`?)" % t
                if k.lower().startswith("related"):
                    continue  # related_concepts is a plain param, checked below
                self.report(page, "fm-unknown-taxonomy", 1, "`%s`%s" % (k, hint))
        keys = []
        for k in ("key-concepts", "key_concepts", "key_concept", "key-concept"):
            keys += [str(v).strip() for v in as_list(fm.get(k))]
        allowed = MATHS_KEY_CONCEPTS if page.maths_only else MYP_KEY_CONCEPTS
        for v in keys:
            vt = v[:1].upper() + v[1:]
            if vt in allowed:
                continue
            if page.maths_only and vt in MYP_KEY_CONCEPTS:
                # MYP lets a maths unit use another key concept (Change, Systems...): flag, don't fail.
                # Checked before RELATED_CONCEPTS because Change and Systems are both.
                self.report(page, "fm-key-concept-maths", 1, "'%s' is an MYP key concept but not one of the maths three (Form, Logic, Relationships): intended?" % v)
                continue
            if vt in RELATED_CONCEPTS:
                self.report(page, "fm-related-as-key", 1, "'%s' is a related concept, not a key concept%s" % (
                    v, " (maths key concepts: Form, Logic, Relationships)" if page.maths_only else ""))
            else:
                self.report(page, "fm-key-concept", 1, "'%s' is not a valid key concept%s" % (
                    v, " for maths (use Form, Logic or Relationships)" if page.maths_only else ""))
        rel = [str(v).strip() for v in as_list(fm.get("related_concepts"))]
        for v in rel:
            if v in keys:
                self.report(page, "fm-related-as-key", 1, "'%s' is listed both as a key and a related concept" % v)
        if fm.get("shell"):
            build = fm.get("build") or fm.get("_build") or {}
            if not fm.get("noindex") or not (isinstance(build, dict) and build.get("list") == "never"):
                self.report(page, "shell-missing-flags", 1, "shell: true needs noindex: true and build: {list: never, render: always}")

    def run(self, pages, all_pages):
        for p in pages:
            self.lint_front_matter(p)
            if not p.fm_error:
                self.lint_text(p)
                self.lint_phase0(p)
        self.lint_shells(pages, all_pages)
        self.lint_links(pages, all_pages)
        self.lint_repeated_myths(pages, all_pages)

    # ---- Phase 0 consolidation rules (each kind of mistake was found on the live site)
    def lint_phase0(self, page):
        body = page.body
        off = page.body_line
        masked = mask_code(body)
        lines = masked.split("\n")
        html_lines = html_block_lines(body)
        fm = page.fm

        # 1. indented closing tag after a blank line -> code block showing "</div>"
        for m in INDENTED_CLOSE.finditer(masked):
            ln = masked[: m.start(1)].count("\n") + off
            self.report(page, "html-code-block", ln, "'%s' after a blank line renders as a code block: remove the indent (or the blank line)" % m.group(1).strip())

        # 2. $$ display maths sharing a paragraph with text (passthrough drops the text)
        in_display = False
        prev = ""
        for i, line in enumerate(lines):
            raw = line
            q = re.sub(r"^\s*(?:>\s?)+", "", raw)  # blockquote markers do not protect
            if i in html_lines:
                prev = ""
                continue
            pos = 0
            for m in re.finditer(r"\$\$", q):
                if not in_display:
                    before = q[pos:m.start()] if pos else q[: m.start()]
                    if pos == 0:
                        b = before.strip()
                        if b and not re.match(r"^(?:[-*+]|\d+[.)])(?:\s|$)", b) and not re.match(r"^\s{2,}", before):
                            self.report(page, "display-maths-paragraph", i + off, "text before $$ on the same line is dropped by the passthrough: %s" % raw.strip()[:100])
                        elif not b:
                            p = prev.strip()
                            if p and not p.startswith("#") and not re.match(r"^(?:[-*+]|\d+[.)])\s", p) \
                                    and not re.match(r"^\s", prev) and not p.endswith("$$") and not p.startswith("<") \
                                    and (i - 1) not in html_lines:
                                what = "the table row above absorbs it" if p.startswith("|") else "the paragraph above (%r) is dropped" % p[:50]
                                self.report(page, "display-maths-paragraph", i + off, "$$ directly under text with no blank line: %s" % what)
                in_display = not in_display
                pos = m.end()
            prev = q if q.strip() else ""

        # 3. bare $ in Markdown text (outside raw HTML, maths and code)
        nomath = mask_maths(masked)
        for i, line in enumerate(nomath.split("\n")):
            if i in html_lines:
                continue
            t = mask_tags(line)
            m = re.search(r"(?<!\\)\$", t)
            if m:
                self.report(page, "unescaped-dollar", i + off, "write \\$ for money (or \\\\( \\\\) for maths): %s" % lines[i].strip()[:100])

        # 4. template placeholder text (front matter and body)
        for n, line in enumerate(page.text.split("\n"), 1):
            m = TEMPLATE_TEXT.search(line)
            if m:
                # Hidden shells are generator output by definition (Phase 2 rebuilds them): report, don't fail.
                self.report(page, "template-text", n, "'%s': %s%s" % (m.group(0)[:60], line.strip()[:100],
                            "  [hidden shell]" if page.hidden else ""), sev="warning" if page.hidden else None)

        # 5. copied front matter
        fm_items = []
        for k in FM_TEXT_LISTS:
            fm_items.append((k, yaml.safe_dump(fm.get(k), allow_unicode=True) if fm.get(k) else ""))
        body_l = body.lower()
        for k, txt in fm_items:
            if PI_MYTH.search(txt) and not re.search(r"circumference|diameter|measur", body_l):
                self.report(page, "copied-front-matter", 1, "`%s` has a pi-measurement item but the page measures nothing round" % k)
            if page.maths_only and ACID_ITEM.search(txt) and not ACID_ITEM.search(body):
                self.report(page, "copied-front-matter", 1, "`%s` has an acid/pH item on a maths-only page: %s" % (k, ACID_ITEM.search(txt).group(0)))

        # 6. truncated hook / description
        desc = str(fm.get("description") or "").strip()
        for k in ("hook", "description", "summary"):
            v = fm.get(k)
            if not isinstance(v, str) or not v.strip():
                continue
            s = v.strip().strip("\"'").rstrip()
            why = None
            if TRUNC_STEM.search(s):
                why = "ends in '%s'" % TRUNC_STEM.search(s).group(0)
            elif re.search(r"(?<![\d.])(?:\.\.\.|…)$", s):
                why = "ends in '...'"
            elif k != "description" and desc and len(s) >= 20 and desc.startswith(s) and len(desc) > len(s) + 1 \
                    and ((s[-1].isalnum() and desc[len(s)].isalnum()) or DANGLING.search(s)):
                # a prefix of the description that stops mid-word ("cheape") or on a dangling word
                # ("... and", "... to", "...,"); a prefix ending at a phrase boundary is a fine short hook
                why = "is the description cut off mid-%s" % ("word" if (s[-1].isalnum() and desc[len(s)].isalnum()) else "sentence")
            if why:
                ln = next((i + 2 for i, l in enumerate(page.fm_text.split("\n")) if l.startswith(k + ":")), 1)
                self.report(page, "truncated-front-matter", ln, "%s %s: %s%s" % (k, why, s[-60:], "  [hidden shell]" if page.hidden else ""),
                            sev="warning" if page.hidden else None)

        # 7-10. line rules on the body
        grades = [str(g).strip() for g in as_list(fm.get("year_levels"))]
        junior_only = bool(grades) and all(GRADES_6_8.match(g) for g in grades)
        for i, line in enumerate(lines):
            ln = i + off
            if HEADING_DAMAGE.search(line):
                self.report(page, "heading-damage", ln, "use a colon: %s" % line.strip()[:100])
            elif BOLD_LABEL_STOP.search(line):
                self.report(page, "heading-damage", ln, "bold label then '. ': use a colon: %s" % line.strip()[:100])
            if page.maths_only:
                m = SCIENCE_CRITERIA.search(line)
                if m:
                    self.report(page, "science-criterion-on-maths", ln, "'%s' is a sciences criterion: %s" % (m.group(0), line.strip()[:100]))
            m = INVENTED_STRAND.search(line)
            if m:
                self.report(page, "invented-strand", ln, "'%s' (MYP maths B: (i) select and apply problem-solving techniques, (ii) describe patterns as general rules, (iii) verify and justify)" % m.group(0).strip())
            if junior_only and YEAR5_WORDING.search(line) and not re.search(r"Year 5|Grade 10|extended|Year 4", line, re.I):
                self.report(page, "year5-wording", ln, "Year 5 wording on a Grades 6-8 page (Years 1-3: 'verify and justify'): %s" % line.strip()[:90])
            for rx, label in UNIT_SLIPS:
                if rx.search(line):
                    self.report(page, "unit-slip", ln, "%s: %s" % (label, line.strip()[:90]))

        # 11. mark totals
        self.lint_mark_total(page, lines, off)

    def lint_mark_total(self, page, lines, off):
        marks = {}  # question label -> marks (last one wins, so a repeated student/teacher list is not double-counted)
        sub = []  # (label, header marks, [sub-part marks], line)
        for i, line in enumerate(lines):
            m = MARK_TOTAL.match(line)
            if m:
                stated = int(m.group("n") or m.group("m"))
                got = sum(marks.values())
                if marks and got != stated:
                    self.report(page, "mark-total", i + off, "questions add up to %d but the total says %d (%s)" % (
                        got, stated, ", ".join("%s=%d" % kv for kv in marks.items())))
                marks = {}
                continue
            m = MARK_HEAD.match(line)
            if m:
                label = re.sub(r"\W+", " ", (m.group("h") or m.group("b"))).strip().lower()
                marks[label] = int(m.group("n"))
                sub.append([label, int(m.group("n")), [], i + off])
                continue
            m = MARK_BRACKET.match(line)
            if m:
                marks[m.group("q").lower()] = int(m.group("n"))
                continue
            # sub-parts "a) ... (2 marks)" under a "### Question" header
            sm = re.match(r"^\s*[a-h]\)\s.*\((\d+)\s+marks?\)\s*$", line)
            if sub and sm:
                sub[-1][2].append(int(sm.group(1)))
            elif sub and re.match(r"^\s*[a-h]\)\s", line):
                sub[-1][2].append(None)  # a sub-part without a mark: cannot check this question
        for label, head, parts, ln in sub:
            if len(parts) >= 2 and None not in parts and sum(parts) != head:
                self.report(page, "mark-total", ln, "question '%s' says %d marks but its parts add up to %d" % (label, head, sum(parts)))

    def lint_repeated_myths(self, pages, all_pages):
        seen = defaultdict(list)
        for p in all_pages:
            if p.hidden or p.draft:
                continue
            for it in as_list(p.fm.get("misconceptions")):
                s = it.get("myth") if isinstance(it, dict) else it
                if s:
                    seen[re.sub(r"\W+", " ", str(s).lower()).strip()].append(p)
        targets = {p.rel for p in pages}
        for myth, ps in seen.items():
            topics = {str(p.fm.get("math_topic") or (as_list(p.fm.get("tags")) or [""])[0]).lower() for p in ps}
            if len(ps) >= 3 and len(topics) >= 2:
                for p in ps:
                    if p.rel in targets:
                        self.report(p, "repeated-myth", 1, "'%s' is on %d pages (%s)" % (myth[:60], len(ps), ", ".join(sorted(topics))[:80]))

    # ---- shells
    def lint_shells(self, pages, all_pages):
        def candidate(p):
            # /understand/ pages are shortcode-driven explainers, so word counts mislead there
            return (p.section in ("resources", "blog") and not p.is_index and not p.hidden and not p.draft
                    and "Interactive Game" not in [str(x) for x in as_list(p.fm.get("resource_types"))]
                    and not p.fm.get("game_url") and str(p.fm.get("layout", "")) not in ("game",))
        cands = [p for p in all_pages if candidate(p)]
        targets = {p.rel for p in pages}
        for p in cands:
            if p.rel not in targets:
                continue
            wc = word_count(p.body)
            if wc < THIN_WORDS:
                self.report(p, "shell-thin", p.body_line, "%d words in the body (threshold %d)" % (wc, THIN_WORDS))
        sh = {p.rel: shingles(p.body) for p in cands}
        for i, a in enumerate(cands):
            for b in cands[i + 1:]:
                if a.rel not in targets and b.rel not in targets:
                    continue
                sa, sb = sh[a.rel], sh[b.rel]
                if len(sa) < 20 or len(sb) < 20:
                    continue
                inter = len(sa & sb)
                if not inter:
                    continue
                j = inter / len(sa | sb)
                if j >= DUP_JACCARD:
                    for x, y in ((a, b), (b, a)):
                        if x.rel in targets:
                            self.report(x, "shell-duplicate", x.body_line, "%.0f%% of its 5-word phrases match %s" % (100 * j, y.rel))

    # ---- links to hidden pages
    def lint_links(self, pages, all_pages):
        import datetime
        today = datetime.date.today()

        def pdate(p):
            d = p.fm.get("publishDate") or p.fm.get("date")
            if isinstance(d, datetime.datetime):
                return d.date()
            if isinstance(d, datetime.date):
                return d
            if isinstance(d, str):
                try:
                    return datetime.date.fromisoformat(d[:10])
                except ValueError:
                    return None
            return None
        future = {p.url(): (p.rel, pdate(p)) for p in all_pages if pdate(p) and pdate(p) > today}
        frx = re.compile(r"""(?:\]\(|href=["'])(?:https?://learnlattice\.org)?(/[^)"'\s#?]+)""")
        for p in pages:
            pd = pdate(p)
            if pd and pd > today:
                continue  # a future page linking to another future page is fine
            for n, line in enumerate(p.text.split("\n"), 1):
                for m in frx.finditer(line):
                    u = m.group(1) if m.group(1).endswith("/") else m.group(1) + "/"
                    if u in future:
                        self.report(p, "link-to-future", n, "links to %s, dated %s (not live until then)" % (u, future[u][1]))
        hidden = {p.url(): p.rel for p in all_pages if p.hidden}
        hidden_res = {u for u in hidden}
        if not hidden_res:
            return
        rx = re.compile(r"""(?:\]\(|href=["']|link:\s*["']?)(?:https?://learnlattice\.org)?(/[^)"'\s#?]+)""")
        for p in pages:
            if p.hidden:
                continue
            for n, line in enumerate(p.text.split("\n"), 1):
                for m in rx.finditer(line):
                    u = m.group(1)
                    if not u.endswith("/"):
                        u += "/"
                    if u in hidden_res:
                        self.report(p, "link-to-hidden", n, "links to %s (hidden: %s)" % (u, hidden[u]))


def load_allow(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as fh:
        data = yaml.safe_load(fh) or []
    bad = [a for a in data if not (isinstance(a, dict) and a.get("page") and a.get("rule") and a.get("reason"))]
    if bad:
        sys.exit("content_lint: every allowlist entry needs page, rule and reason: %r" % bad[:3])
    unknown = [a["rule"] for a in data if a["rule"] not in RULES and a["rule"] != "*"]
    if unknown:
        sys.exit("content_lint: unknown rule(s) in allowlist: %s" % ", ".join(sorted(set(unknown))))
    return data


def main(argv=None):
    ap = argparse.ArgumentParser(description="LearnLattice content lint")
    ap.add_argument("paths", nargs="*", help="files to lint (default: all content/**/*.md)")
    ap.add_argument("--root", default=ROOT)
    ap.add_argument("--allow", default=None, help="allowlist YAML (default tools/content_lint_allow.yaml)")
    ap.add_argument("--maths-only", action="store_true", help="only report maths pages")
    ap.add_argument("--errors-only", action="store_true", help="hide warnings")
    ap.add_argument("--rules", action="store_true", help="list rules and exit")
    ap.add_argument("--show-baseline", action="store_true", help="also list ratchet-baseline hits")
    ap.add_argument("--update-baseline", action="store_true", help="rewrite tools/content_lint_baseline.yaml (counts may only shrink)")
    ap.add_argument("--force", action="store_true", help="with --update-baseline: allow counts to grow")
    ap.add_argument("--max-per-rule", type=int, default=0, help="limit lines printed per rule (0 = all)")
    args = ap.parse_args(argv)
    if args.rules:
        for k, (sm, so, d) in RULES.items():
            print("%-22s maths:%-7s other:%-7s %s" % (k, sm, so, d))
        return 0
    root = os.path.abspath(args.root)
    allow_path = args.allow or os.path.join(root, "tools", "content_lint_allow.yaml")
    allow = load_allow(allow_path)
    files = sorted(glob.glob(os.path.join(root, "content", "**", "*.md"), recursive=True))
    all_pages = [Page(root, f) for f in files]
    if args.paths:
        want = {os.path.abspath(p) for p in args.paths}
        pages = [p for p in all_pages if os.path.abspath(p.path) in want]
    else:
        pages = all_pages
    if args.maths_only:
        pages = [p for p in pages if p.maths]
    lint = Linter(root, allow)
    lint.run(pages, all_pages)

    baseline_path = os.path.join(root, "tools", "content_lint_baseline.yaml")
    baseline = {}
    if os.path.exists(baseline_path):
        with open(baseline_path, encoding="utf-8") as fh:
            baseline = yaml.safe_load(fh) or {}
    counts = defaultdict(int)
    for f in lint.findings:
        if f[0] in RATCHET_RULES and f[1] == "error":
            counts[(f[0], f[2])] += 1
    if args.update_baseline:
        new = defaultdict(dict)
        grew = []
        for (rule, rel), n in sorted(counts.items()):
            old = (baseline.get(rule) or {}).get(rel, 0)
            if n > old:
                grew.append("%s %s: %d -> %d" % (rule, rel, old, n))
            new[rule][rel] = n if (n <= old or args.force) else old
        with open(baseline_path, "w", encoding="utf-8") as fh:
            fh.write("# content_lint ratchet baseline: existing backlog per page for %s.\n"
                     "# Counts may only go DOWN. Regenerate with: python3 tools/content_lint.py --update-baseline\n"
                     % ", ".join(sorted(RATCHET_RULES)))
            yaml.safe_dump({k: dict(v) for k, v in sorted(new.items())}, fh, sort_keys=True, allow_unicode=True)
        if grew and not args.force:
            print("baseline NOT grown for (fix these instead, or pass --force with a reason in the PR):")
            for g in grew:
                print("  " + g)
        print("wrote %s" % os.path.relpath(baseline_path, root))
    findings = []
    for f in lint.findings:
        if f[0] in RATCHET_RULES and f[1] == "error":
            allowed_n = (baseline.get(f[0]) or {}).get(f[2], 0)
            n = counts[(f[0], f[2])]
            if n <= allowed_n:
                f = (f[0], "baseline", f[2], f[3], f[4])
            else:
                f = (f[0], f[1], f[2], f[3], f[4] + "  [page has %d, baseline %d]" % (n, allowed_n))
        findings.append(f)
    lint.findings = findings
    by_rule = defaultdict(list)
    for f in lint.findings:
        by_rule[f[0]].append(f)
    n_err = sum(1 for f in lint.findings if f[1] == "error")
    n_warn = sum(1 for f in lint.findings if f[1] == "warning")
    n_base = sum(1 for f in lint.findings if f[1] == "baseline")
    for rule in RULES:
        items = by_rule.get(rule)
        if not items:
            continue
        errs = [f for f in items if f[1] == "error"]
        warns = [f for f in items if f[1] == "warning"]
        base = [f for f in items if f[1] == "baseline"]
        if args.errors_only and not errs:
            continue
        print("\n== %s: %d error(s), %d warning(s)%s\n   %s" % (
            rule, len(errs), len(warns), ", %d baseline" % len(base) if base else "", RULES[rule][2]))
        shown = errs + ([] if args.errors_only else warns + (base if args.show_baseline else []))
        if args.max_per_rule:
            shown = shown[: args.max_per_rule]
        for _, sev, rel, line, msg in shown:
            print("  %s %s:%d: %s" % ({"error": "E", "warning": "w"}.get(sev, "b"), rel, line, msg))
        if base and not args.show_baseline and not args.errors_only:
            print("  (%d baseline hit(s) on %d page(s) hidden: --show-baseline to list)" % (len(base), len({f[2] for f in base})))
        if args.max_per_rule and len(shown) < len(errs) + len(warns):
            print("  ... more not shown (--max-per-rule)")
    unused = [a for i, a in enumerate(allow) if i not in lint.allow_used]
    if unused and not args.paths and not args.maths_only:
        print("\n== stale allowlist entries (nothing to allow any more; delete them):")
        for a in unused:
            print("  %s [%s]" % (a["page"], a["rule"]))
    print("\ncontent_lint: %d page(s), %d error(s), %d warning(s), %d baseline (ratchet: %s)" % (
        len(pages), n_err, n_warn, n_base, ", ".join(sorted(RATCHET_RULES))))
    summary = ", ".join("%s %d" % (r, len(by_rule[r])) for r in RULES if by_rule.get(r))
    if summary:
        print("by rule: " + summary)
    return 1 if n_err else 0


if __name__ == "__main__":
    sys.exit(main())
