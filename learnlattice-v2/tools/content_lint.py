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
import datetime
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
    "non-ib-band-label": ("error", "error", "Non-IB band labels (Limited/Adequate/Substantial/Excellent) next to level ranges"),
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
    "criterion-level-cap": ("error", "error", "A task part tied to a capped level band (\"Part A: Criterion C (Levels 1-4)\"): every criterion is assessed on the full 0-8 band; name tiers by challenge and state the criteria once for the whole task"),
    "fm-key-concept-maths": ("warning", "warning", "Maths-only page uses an MYP key concept other than Form, Logic or Relationships (allowed in some units, but check it is intended)"),
    # ---- Phase 1 consolidation: maths front-matter conventions (tools/README-checks.md)
    "fm-maths-type": ("error", "error", "Maths resource: resource_types[0] must be one of the 12 maths types (Exam Practice included); legacy Investigation Pack / Interactive Game / Visual Explainer are errors"),
    "fm-legacy-type": ("error", "error", "Legacy resource type (Interactive Game, Exam Revision): layouts read \"Game\" now"),
    "fm-difficulty": ("error", "error", "difficulty must be approaching, meeting or exceeding (required on maths resources); tier: standard|extended only on Grade 9/10 pages"),
    "fm-duration": ("error", "error", "duration must read \"1 lesson\", \"N lessons\", \"N–M lessons\" (en dash), \"N minutes\", or for work spread over days or weeks \"over 1 week\", \"over N weeks\", \"over N–M weeks\" or \"over several weeks\" (required on maths resources)"),
    "fm-singular-taxonomy": ("error", "error", "Singular key_concept / global_context: retired, use the plural taxonomy keys key-concepts / global-contexts"),
    "fm-branch": ("error", "error", "Maths-only resource needs a traditional branch tag (Number, Algebra, Geometry & Trigonometry, Statistics & Probability) and a valid reasoning_branch"),
    "fm-year-levels": ("error", "error", "year_levels: only Grade 6–10 / MYP Year 1–5 (data/grades.yaml), every Grade n paired with MYP Year n−5 and back, at least one on a resource"),
    "fm-tier": ("error", "error", "Grade 10 maths needs `tier: standard|extended` (MYP Year 5 standard/extended mathematics); a tier in the title ('(Grade 10, Extended)') must match it"),
    "fm-sciences-course": ("error", "error", "myp_sciences_course must be biology, chemistry, physics or integrated; Grade 10 science pages carry Biology, Chemistry or Physics in subjects unless the course is integrated"),
    "fm-criteria-framework": ("error", "error", "criteria_framework must be a key of data/criteria_frameworks.yaml, not one with status reported on a live page; criteria keys must belong to it"),
    "fm-alignment": ("error", "error", "alignment entries need a label from data/alignment.yaml and a value"),
    "fm-exam-practice": ("error", "error", "exam_practice (required on Exam Practice resources) needs subject, criteria and format, with values allowed by data/content_model.yaml"),
    "fm-checked": ("error", "error", "checked must be a YYYY-MM-DD date; expected on every Grade 10 resource (a warning when missing)"),
    "fm-maths-title": ("error", "error", "Maths resource title: '<Name>: MYP Criterion X (Grade n)' / 'Criteria A, B and C (Grades n–m)' or '<Name> (Grades n–m)', a tier as '(Grade 10, Extended)'; <= 75 chars; grades = year_levels; criteria tagged"),
    "seo-title-maths": ("error", "error", "Maths resource seo_title must start with the title's name part (old catchy names in seo_title override <title>)"),
    # ---- Phase 1 consolidation: science (errors on science pages: science was cleaned in Phase 1)
    "science-strand-count": ("error", "error", "Wrong number of strands for a sciences criterion (MYP sciences: A 3, B 4, C 5, D 4); also checks data/criteria.yaml"),
    "science-strand-content": ("warning", "warning", "A sciences strand attributed to the wrong criterion (validity/improvements are C, hypothesis/variables/method design are B)"),
    "science-maths-criterion": ("error", "error", "Maths criterion wording on a science page (Investigating patterns, Communicating, Applying ... in real-life contexts, Reflecting and evaluating, Math Criterion)"),
    "science-year5-wording": ("warning", "warning", "Year 5 sciences command terms (explain scientific knowledge, evaluate the validity...) on a page tagged only Grades 6-8"),
    "fm-key-concept-science": ("warning", "warning", "Science page with an MYP key concept other than Change, Relationships, Systems (the sciences key concepts)"),
    "fm-science-discipline": ("error", "error", "Science resource carries only the subject \"Science\": add its discipline (Physics, Chemistry, Biology...) or it appears on no science branch hub"),
    "teacher-moves-key": ("error", "error", "teacher_moves item without a description (the template renders an empty card)"),
    "math-topic-on-science": ("error", "error", "math_topic on a science-only page (copied front matter: files it under a maths topic)"),
    "empty-link": ("error", "error", "Empty Markdown link target \"]()\": renders a link to the page itself"),
    "placeholder-student-work": ("error", "error", "Placeholder instead of real student work or data (\"[Table with ...]\", \"[Full response includes ...]\", \"[detailed method ...]\")"),
    "unsafe-practical": ("warning", "warning", "Practical instruction that a safety review would reject (throwing quadrats over the shoulder, standing on chairs, tasting reagents...)"),
    "stale-count": ("warning", "warning", "Question count in the text does not match the game file (\"43-question review\")"),
    "generic-differentiated": ("warning", "error", "Template text in differentiated (\"Work through the guided version with scaffolded tables...\"): write task-specific support and extension"),
    "physics-slip": ("error", "error", "Known physics slip stated as fact (\"kinetic energy converts to force\", \"weight is the normal force\", \"orbits in exactly 24 hours\"...)"),
    "retired-link": ("error", "error", "Link to a retired URL (hugo.toml params.retired_urls) or to the source of a static/_redirects rule: link the target"),
    "fm-review": ("error", "error", "Owner review keys are malformed: owner_review must be true or false, reviewed a YYYY-MM-DD date, review_notes a list of short strings (see /review/ and tools/review_status.py)"),
    "page-scores-stale": ("error", "error", "data/page_scores.yaml (the Flagship gap on /review/) no longer matches tools/page_score.py: run python3 tools/page_score.py --write"),
    "fm-eal": ("error", "error", "EAL word support keys: eal_unit is one unit id (kebab-case), eal_units a list of them, spelled exactly so; with data/eal/units.yaml present every id must be a unit there (layouts/partials/eal/*)"),
    "seo-length": ("warning", "warning", "Search snippet too long: the meta description (seo_description, else description) is over 160 characters with no sentence break the head can trim at (partials/desc-trim.html would cut a clause), or a seo_title is over 70"),
    "summary-card": ("error", "error", "summary_card (pack pilot) is malformed: needs visual (an existing layouts/partials/pack-visuals/<visual>.html), exactly 3 short steps and level_top, and the page must still hold every value the diagram shows (its pack-check list)"),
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
LEVEL_CAP = re.compile(r"^#+ .*\((?:Levels?|Bands?) [0-8]\s*[-–]\s*[0-8]\)\s*$|\bCriteri(?:on|a) [A-D][^\n]{0,60}?\((?:Levels?|Bands?) [0-8]\s*[-–]\s*[0-8]\)", re.I)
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

# ---- Phase 1 consolidation patterns
SCIENCE_SUBJECTS = {"Science", "Biology", "Chemistry", "Physics", "Ecology", "Earth Science", "Space Science"}
SCIENCE_KEY_CONCEPTS = {"Change", "Relationships", "Systems"}
SCIENCE_STRANDS = {"A": 3, "B": 4, "C": 5, "D": 4}
MATHS_TYPES = ["Thinking Task", "Three-Act Task", "Investigation", "Criterion B Pack", "Summative Task", "Exemplar",
               "IDU", "Explainer", "Worked Example", "Maths Lab", "Game", "Exam Practice"]
LEGACY_MATHS_TYPES = {"Investigation Pack", "Interactive Game", "Visual Explainer", "Exam Revision"}
LEGACY_TYPES = {"Interactive Game", "Exam Revision"}
DIFFICULTIES = {"approaching", "meeting", "exceeding"}
TIERS = {"standard", "extended"}
DURATION = re.compile(r"^(?:1 lesson|\d+ lessons|\d+–\d+ lessons|\d+(?:–\d+)? minutes|over 1 week|over (?!1 weeks)(?:several|\d+(?:–\d+)?) weeks)$")
BRANCH_TAGS = {"Number", "Algebra", "Geometry & Trigonometry", "Statistics & Probability"}
REASONING_BRANCHES = {"Numerical and abstract reasoning", "Thinking with models", "Spatial reasoning", "Reasoning with data"}
# "(Grade 9)", "(Grades 7–8)", and for MYP 4-5 maths tiers "(Grade 10, Extended)" / "(Grades 9–10, Standard)"
TITLE_CRIT = re.compile(r"^(?P<name>.+): MYP Criteri(?:on (?P<one>[A-D])|a (?P<many>[A-D](?:, [A-D])* and [A-D])) \((?P<g>Grades? (?P<a>\d+)(?:–(?P<b>\d+))?)(?:, (?P<tier>Standard|Extended))?\)$")
TITLE_PLAIN = re.compile(r"^(?P<name>.+) \((?P<g>Grades? (?P<a>\d+)(?:–(?P<b>\d+))?)(?:, (?P<tier>Standard|Extended))?\)$")
SCIENCES_COURSES = {"biology", "chemistry", "physics", "integrated"}
SCIENCE_DISCIPLINES = {"Biology", "Chemistry", "Physics"}
TITLE_MAX = 75
SCI_MATHS_CRITERION = re.compile(
    r"\bCriterion [A-D]\s*[:(\u2013-]?\s*(?:Investigating patterns|Communicating\b|Applying (?:mathematics|maths|physics|science|chemistry|biology)? ?in real-life contexts|Generali[sz]ation|Justification)"
    r"|\bInvestigating patterns\b|\bApplying (?:mathematics|maths|physics|science|chemistry|biology)? ?in real-life contexts\b"
    r"|\bReflecting and evaluating\b|\bMaths? Criterion\b", re.I)
SCI_STRAND_CONTENT = [
    (re.compile(r"\bCriterion B\b[^.\n]{0,80}?\b(?:validity of the (?:method|hypothesis)|evaluat\w* (?:the|your) method|improvements? (?:to|of) the method)", re.I),
     "validity and improvements belong to Criterion C (processing and evaluating)"),
    (re.compile(r"\bCriterion C\b[^.\n]{0,60}?\b(?:design(?:s|ing)? (?:a|the|your) method|formulat\w* (?:a|the|your) (?:testable )?hypothesis|manipulat\w* the variables)", re.I),
     "hypothesis, variables and method design belong to Criterion B (inquiring and designing)"),
    (re.compile(r"\bCriterion A\b[^.\n]{0,60}?\b(?:document\w* (?:the work of others|sources)|referenc\w* sources)", re.I),
     "documenting sources belongs to Criterion D"),
]
SCI_YEAR5 = re.compile(r"\b(?:explain scientific knowledge|formulate and explain a testable hypothesis|evaluate the validity of (?:the|a|your) (?:hypothesis|method|prediction)|analyse and evaluate information)\b", re.I)
EMPTY_LINK = re.compile(r"\]\(\s*\)")
PLACEHOLDER_WORK = re.compile(r"\[(?:Table (?:with|of|showing)|Graph (?:with|of|showing)|Diagram (?:of|showing)|Full response|Detailed|detailed|Student (?:response|work|answer)|Insert|Chart (?:of|showing)|Image of|Photo of|Sample (?:response|answer))[^\]\n]{0,120}\](?!\()")
UNSAFE = [
    re.compile(r"\bthrow\w* (?:the quadrats?|it|them) over (?:your|the|their) shoulders?", re.I),
    re.compile(r"\bstand\w* on (?:a|the) (?:chair|desk|table)\b", re.I),
    re.compile(r"\btast\w* (?:the|each|a) (?:solutions?|chemicals?|substances?|tablets?|samples?|reagents?|indicators?)\b", re.I),
    re.compile(r"\brub\w* [^.\n]{0,20}between (?:your )?fingers", re.I),
    re.compile(r"\blook (?:directly )?at the sun\b", re.I),
    re.compile(r"\bheat\w* (?:a |the )?sealed (?:container|tube|can|bottle)\b", re.I),
]
NEGATED = re.compile(r"\b(?:do not|don't|never|rather than|instead of|not\b|avoid|myth|misconception)", re.I)
GENERIC_DIFF = re.compile(
    r"^(?:Work through the guided version with scaffolded tables|Complete the investigation independently\. Find the pattern, write a general"
    r"|Extend the investigation with your own question|Extend with your own question\. Prove why"
    r"|Complete the guided investigation with scaffolded questions|Complete the investigation independently\. Explain the patterns you find using evidence"
    r"|Follow the guided procedure step by step|Design an extension experiment to test a related question)", re.I)
PHYSICS_SLIPS = [
    (re.compile(r"\bkinetic energy (?:converts|turns|is converted|changes) (?:in)?to force\b", re.I), "energy does not convert into force"),
    (re.compile(r"\bweight is the normal (?:contact )?force\b", re.I), "weight is the gravitational pull of the Earth; the normal force is the surface pushing back"),
    (re.compile(r"\bmass is measured in newtons\b|\bweight is measured in (?:kg|kilograms|grams)\b", re.I), "mass in kg, weight (a force) in N"),
    (re.compile(r"\bspeed of light is (?:about |roughly |approximately )?300,?000 m/s\b", re.I), "300,000 km/s (3 x 10^8 m/s)"),
    (re.compile(r"\borbits? (?:the Earth )?in exactly 24 hours\b", re.I), "a geostationary orbit takes one sidereal day (23 h 56 min)"),
    (re.compile(r"\bone complete swing takes exactly one second\b", re.I), "a 1 m pendulum has a period of about 2 s"),
    (re.compile(r"\bpitch (?:depends on|is set by|is determined by) (?:the )?(?:amplitude|loudness)\b", re.I), "pitch depends on frequency; amplitude sets loudness"),
]
GAME_QCOUNT = re.compile(r"\b(\d{1,3})[- ]question\b(?! per)|\b(\d{1,3}) questions\b(?! per| each| in each| a round)", re.I)


def dash_damage_hits(nomath, static=False):
    """Damage left by an em-dash replacement: "?." / "!." and ". lowercase" (not after an abbreviation).
    static=True (static/interactives text) also flags "No. it sinks" (in Markdown "No." is an abbreviation)
    and a text fragment that starts with ". lowercase" (a JS string glued after a tag or a value)."""
    hits = []
    for m in re.finditer(r"[?!]\.(?!\.)(?=\s|$|[\"'*)])", nomath):
        hits.append("'%s'" % m.group(0))
    if static and re.match(r"^\s*\.[ \t]+[a-z]", nomath):
        hits.append("'%s' (fragment starts with '. ')" % nomath.strip()[:12])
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
        if static and tok and tok.group(1) == "No":
            hits.append("'No. %s'" % m.group(1))
            continue
        if token in ABBREV or (len(token) == 1 and token.isalpha()):
            continue
        if re.search(r"\b[a-z]\.[a-z]$", token):  # e.g, i.e written oddly
            continue
        word = m.group(1)
        if static and len(word) == 1:
            continue  # "b = blue eyes", "x = 4": a variable name, not a sentence
        if word in ("js", "md", "html", "css", "com", "org", "pdf", "png", "jpg", "svg", "yaml", "py"):
            continue
        hits.append("'. %s'" % word)
    return hits


# ---- static explainers (static/interactives/*.html): their visible text is linted too
STATIC_GLOBS = ("static/interactives/*.html",)
JS_CODE_HINT = re.compile(r"\bfunction\b|=>|\bdocument\.|\bgetElementById\b|\binnerHTML\b|\bclassList\b|\breturn\b|\bvar |\bconst |\blet |[{};]\s*$|^\s*[#.]?[\w-]+\s*\{")


def _js_unescape(s):
    def rep(m):
        e = m.group(1)
        if e[0] == "u":
            return chr(int(e[1:], 16))
        if e[0] == "x":
            return chr(int(e[1:], 16))
        return {"n": "\n", "t": " ", "r": ""}.get(e, e)
    return re.sub(r"\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)", rep, s)


def js_strings(code):
    """(offset, value) for each string literal in a script. Skips comments and regex literals;
    ${...} in template literals becomes 'N' (a value)."""
    out, i, n = [], 0, len(code)
    prev = ""  # last significant character, to tell a regex literal from division
    while i < n:
        c = code[i]
        if c in "\"'`":
            j, buf = i + 1, []
            while j < n and code[j] != c:
                if code[j] == "\\" and j + 1 < n:
                    buf.append(code[j:j + 2])
                    j += 2
                    continue
                if c == "`" and code.startswith("${", j):
                    depth, j = 1, j + 2
                    while j < n and depth:
                        depth += {"{": 1, "}": -1}.get(code[j], 0)
                        j += 1
                    buf.append("N")
                    continue
                if c != "`" and code[j] == "\n":
                    break
                buf.append(code[j])
                j += 1
            out.append((i, _js_unescape("".join(buf))))
            i, prev = j + 1, c
            continue
        if c == "/" and code.startswith("//", i):
            j = code.find("\n", i)
            i = n if j < 0 else j
            continue
        if c == "/" and code.startswith("/*", i):
            j = code.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if c == "/" and (prev == "" or prev in "(,=:[!&|?{};+-*%<>~^"):
            j, cls = i + 1, False
            while j < n and code[j] != "\n":
                if code[j] == "\\":
                    j += 2
                    continue
                if code[j] == "[":
                    cls = True
                elif code[j] == "]":
                    cls = False
                elif code[j] == "/" and not cls:
                    break
                j += 1
            i, prev = j + 1, "/"
            continue
        if not c.isspace():
            prev = c
        i += 1
    return out


def static_text_units(html):
    """Visible teaching text of a static HTML page as (line, text) units: text nodes outside
    <script>/<style>, plus prose-like string literals inside inline scripts (tags stripped)."""
    from html.parser import HTMLParser
    import html as htmlmod
    units = []
    line_at = lambda pos: html.count("\n", 0, pos) + 1  # noqa: E731

    for m in re.finditer(r"<script\b([^>]*)>(.*?)</script>", html, re.S | re.I):
        if "json" in m.group(1).lower() or "src=" in m.group(1).lower():
            continue
        base = m.start(2)
        for off, val in js_strings(m.group(2)):
            if not re.search(r"[A-Za-z]{2,}\s+[A-Za-z]", val) and not re.search(r"\.\s+[a-z]|—", val):
                continue
            # block tags break the text into separate lines on screen; inline tags join words
            val = re.sub(r"<(?:br|/?(?:div|p|li|ul|ol|h[1-6]|tr|td|th|section))\b[^<>]*>", "\n", val, flags=re.I)
            for text in htmlmod.unescape(re.sub(r"<[^<>]*>", "", val)).split("\n"):
                if text.strip() and not JS_CODE_HINT.search(text):
                    units.append((line_at(base + off), text))

    class P(HTMLParser):
        def __init__(self):
            super().__init__(convert_charrefs=True)
            self.skip = 0
            self.buf = []

        def handle_starttag(self, tag, attrs):
            if tag in ("script", "style"):
                self.skip += 1

        def handle_endtag(self, tag):
            if tag in ("script", "style"):
                self.skip = max(0, self.skip - 1)

        def handle_data(self, data):
            if not self.skip and data.strip():
                self.buf.append((self.getpos()[0], data))

    p = P()
    p.feed(re.sub(r"<script\b.*?</script>", lambda m: "<script></script>" + "\n" * m.group(0).count("\n"), html, flags=re.S | re.I))
    units += p.buf
    return units


class StaticPage:
    """A static explainer page (static/interactives/*.html). Its text is student-facing, so problems are errors
    (em dashes are ratcheted per file in tools/content_lint_baseline.yaml)."""
    def __init__(self, root, path):
        self.path = path
        self.rel = os.path.relpath(path, root)
        self.slug = self.rel
        self.maths = True
        self.section = "static"
        self.hidden = False
        self.draft = False
        self.fm = {}
        with open(path, encoding="utf-8") as fh:
            self.text = fh.read()


def count_array_items(text, start):
    """Number of top-level {...} items in the JS array literal that starts at text[start] == '['."""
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


def game_question_count(html):
    """Questions in a static game: a QUESTIONS=[...] bank, or the questions:[...] arrays of its STAGES."""
    m = re.search(r"\bQUESTIONS\s*=\s*\[", html)
    if m:
        return count_array_items(html, m.end() - 1)
    total, found = 0, False
    for m in re.finditer(r"\bquestions\s*:\s*\[", html):
        n = count_array_items(html, m.end() - 1)
        if n:
            total += n
            found = True
    return total if found else None


def load_retired(root):
    """URLs that must not be linked: hugo.toml params.retired_urls plus every static/_redirects source."""
    out = set()
    try:
        import tomllib
        with open(os.path.join(root, "hugo.toml"), "rb") as fh:
            out |= set(tomllib.load(fh).get("params", {}).get("retired_urls", []))
    except Exception:  # noqa: BLE001
        pass
    path = os.path.join(root, "static", "_redirects")
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            parts = line.split()
            if len(parts) >= 2 and not line.lstrip().startswith("#") and "*" not in parts[0] and ":" not in parts[0]:
                out.add(parts[0])
    return {u.rstrip("/") for u in out if u.rstrip("/")}


class DataFile:
    """A non-content file (data/*.yaml) reported like a page; problems there are errors."""
    def __init__(self, root, path):
        self.path = path
        self.rel = os.path.relpath(path, root)
        self.slug = self.rel
        self.maths = True
        self.section = "data"
        self.hidden = False
        self.fm = {}
        with open(path, encoding="utf-8") as fh:
            self.text = fh.read()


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


def load_grade_nums(root):
    """Whole-number grades known to data/grades.yaml (every status: content may carry a grade before it goes live).
    Falls back to 6-10 when the file is missing (fixture roots)."""
    path = os.path.join(root, "data", "grades.yaml")
    try:
        with open(path, encoding="utf-8") as fh:
            nums = [int(g["num"]) for g in (yaml.safe_load(fh) or {}).get("grades") or []]
    except (OSError, KeyError, TypeError, ValueError, yaml.YAMLError):
        nums = []
    return sorted(nums) or [6, 7, 8, 9, 10]


def load_data_yaml(root, name):
    """data/<name>.yaml as a dict, or None when the file is missing or unreadable (rules that need it are skipped)."""
    path = os.path.join(root, "data", name + ".yaml")
    if not os.path.exists(path):
        return None
    try:
        with open(path, encoding="utf-8") as fh:
            d = yaml.safe_load(fh)
    except (OSError, yaml.YAMLError):
        return None
    return d if isinstance(d, dict) else None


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
        self.science = any(s in SCIENCE_SUBJECTS for s in subjects)
        # science-only scope: a science subject and no maths, or a science blog guide
        self.science_only = (self.science and "Mathematics" not in subjects) or (
            self.section == "blog" and bool(re.search(r"scien", self.slug)) and not re.search(r"math", self.slug))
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
        self.grade_nums = load_grade_nums(root)
        # Grade 10 content model (data files from the content-model work; each rule is skipped when its file is missing)
        self.frameworks = load_data_yaml(root, "criteria_frameworks")
        self.alignment_labels = load_data_yaml(root, "alignment")
        self.content_model = load_data_yaml(root, "content_model")
        self.retired = load_retired(root)
        self.with_data = True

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
            if True:  # site-wide since Phase 1 (science bands were cleaned too)
                m = BAND_LABEL.search(text)
                if m:
                    self.report(page, "non-ib-band-label", ln, "'%s': %s" % (m.group(0), line.strip()[:110]))
            m = HARDCODED_COUNT.search(text)
            if m and not is_fm:
                self.report(page, "hardcoded-count", ln, "'%s': %s" % (m.group(0), line.strip()[:110]))
            # em-dash damage
            for hit in dash_damage_hits(mask_maths(text)):
                self.report(page, "em-dash-damage", ln, "%s in: %s" % (hit, line.strip()[:120]))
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
            if page.science_only and vt in MYP_KEY_CONCEPTS and vt not in SCIENCE_KEY_CONCEPTS:
                self.report(page, "fm-key-concept-science", 1, "'%s' is an MYP key concept but not one of the sciences three (Change, Relationships, Systems): intended?" % v)
                continue
            if vt in allowed:
                continue
            if page.maths_only and vt in MYP_KEY_CONCEPTS:
                # MYP lets a maths unit use another key concept (Change, Systems...): flag, don't fail.
                # Checked before RELATED_CONCEPTS because Change and Systems are both.
                self.report(page, "fm-key-concept-maths", 1, "'%s' is an MYP key concept but not one of the maths three (Form, Logic, Relationships): intended?" % v)
                continue
            if vt in RELATED_CONCEPTS:
                self.report(page, "fm-related-as-key", 1, "'%s' is a related concept, not a key concept%s" % (
                    v, " (maths key concepts: Form, Logic, Relationships)" if page.maths_only else
                    " (sciences key concepts: Change, Relationships, Systems)" if page.science_only else ""),
                    sev="error" if page.science_only else None)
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
                self.lint_phase1(p)
        self.lint_shells(pages, all_pages)
        self.lint_links(pages, all_pages)
        self.lint_repeated_myths(pages, all_pages)
        if self.with_data:
            self.lint_data()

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

        # 6b. search snippet length (layouts/partials/desc-trim.html and page-title.html trim in the head,
        # but a trim at a clause or with an ellipsis reads badly: write seo_description / seo_title instead)
        if not page.hidden:
            sd = str(fm.get("seo_description") or "").strip()
            meta = sd or desc
            st = str(fm.get("seo_title") or "").strip()
            if len(meta) > 160:
                cut = re.match(r"^(.*[.!?])\s", meta[:159])
                if not cut or len(cut.group(1)) < 80:
                    self.report(page, "seo-length", 1, "%s is %d characters with no sentence break to trim at: write a seo_description of 155 or fewer" % ("seo_description" if sd else "description", len(meta)))
            if len(re.sub(r"\s*\|\s*LearnLattice$", "", st)) > 70:
                self.report(page, "seo-length", 1, "seo_title is %d characters (search results show about 60)" % len(st))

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
            m = INVENTED_STRAND.search(line) if not page.science_only else None
            if m:
                self.report(page, "invented-strand", ln, "'%s' (MYP maths B: (i) select and apply problem-solving techniques, (ii) describe patterns as general rules, (iii) verify and justify)" % m.group(0).strip())
            if junior_only and YEAR5_WORDING.search(line) and not re.search(r"Year 5|Grade 10|extended|Year 4", line, re.I):
                self.report(page, "year5-wording", ln, "Year 5 wording on a Grades 6-8 page (Years 1-3: 'verify and justify'): %s" % line.strip()[:90])
            for rx, label in UNIT_SLIPS:
                if rx.search(line):
                    self.report(page, "unit-slip", ln, "%s: %s" % (label, line.strip()[:90]))
            # printable papers built in four parts, one for each pair of levels (data/papers.yaml, score: parts), are the owner's own format
            if LEVEL_CAP.search(line) and not (page.section == "resources" and "**[1]**" in page.text and "A part is **secure** at 5 marks" in page.text):
                self.report(page, "criterion-level-cap", ln, "level band as a cap on a task part: %s" % line.strip()[:100])

        # 11. mark totals
        self.lint_mark_total(page, lines, off)

    # ---- Pack pilot: the summary card (layouts/partials/pack-summary.html)
    SC_KEYS = {"visual", "steps", "level_top", "materials", "answer"}  # materials: optional, a short list (science packs); answer: optional, a short answer behind a tap

    def summary_card_problems(self, page, sc):
        """Problems with a summary_card block. The diagram partial lists, in a `pack-check:` comment,
        the values it draws from the page ("| 2019 | 72% |", "3.23 hours"...): each must still be in
        the page, so an edit to the page's data cannot leave the diagram showing old numbers."""
        if not isinstance(sc, dict):
            return ["summary_card must be a mapping with visual, steps and level_top"]
        out = []
        extra = set(sc) - self.SC_KEYS
        if extra:
            out.append("summary_card has unknown key(s) %s (allowed: visual, steps, level_top, materials, answer)" % ", ".join(sorted(map(str, extra))))
        visual = str(sc.get("visual") or "")
        partial = os.path.join(self.root, "layouts", "partials", "pack-visuals", visual + ".html")
        if not re.match(r"^[a-z0-9][a-z0-9-]*$", visual):
            out.append("summary_card.visual '%s' must be a partial name such as staircase" % visual)
        elif not os.path.exists(partial):
            out.append("summary_card.visual '%s' has no layouts/partials/pack-visuals/%s.html (Hugo would fail)" % (visual, visual))
        else:
            with open(partial, encoding="utf-8") as fh:
                src = fh.read()
            m = re.search(r"pack-check:(.*?)\*/", src, re.S)
            text = re.sub(r"\s+", " ", page.text)
            for want in re.findall(r'"([^"]+)"', m.group(1)) if m else []:
                if re.sub(r"\s+", " ", want) not in text:
                    out.append("the %s diagram shows '%s' but the page no longer says it: update the diagram (layouts/partials/pack-visuals/%s.html) with the page" % (visual, want, visual))
        steps = sc.get("steps")
        if not isinstance(steps, list) or len(steps) != 3:
            out.append("summary_card.steps must be a list of exactly 3 steps (has %s)" % (len(steps) if isinstance(steps, list) else "none"))
        else:
            for s in steps:
                n = len(str(s or "").split())
                if not isinstance(s, str) or not s.strip():
                    out.append("summary_card.steps has an empty step")
                elif n > 14:
                    out.append("summary_card step has %d words (keep it under about 12): %s" % (n, s[:80]))
        mats = sc.get("materials")
        if mats is not None:
            if not isinstance(mats, list) or not 1 <= len(mats) <= 8 or not all(isinstance(x, str) and x.strip() for x in mats):
                out.append("summary_card.materials must be a list of 1 to 8 short items")
            else:
                for x in mats:
                    if len(x.split()) > 6:
                        out.append("summary_card.materials item has %d words (keep each to about 4): %s" % (len(x.split()), x[:60]))
        top = sc.get("level_top")
        if not isinstance(top, str) or not top.strip():
            out.append("summary_card.level_top is missing (one line on what a level 7–8 response does)")
        elif len(top.split()) > 26:
            out.append("summary_card.level_top has %d words (keep it to one line, about 20)" % len(top.split()))
        return out

    # ---- Phase 1 consolidation rules (maths conventions, science, links)
    def lint_phase1(self, page):
        fm = page.fm
        fm_lines = page.fm_text.split("\n")

        def fm_line(key):
            return next((i + 2 for i, l in enumerate(fm_lines) if re.match(r"^%s\s*:" % re.escape(key), l)), 1)

        types = [str(t) for t in as_list(fm.get("resource_types"))]
        tags = [str(t) for t in as_list(fm.get("tags"))]
        grades = [str(g).strip() for g in as_list(fm.get("year_levels"))]
        maths_res = page.section == "resources" and not page.is_index and "Mathematics" in page.subjects

        # site-wide front matter
        self.lint_review_keys(page, fm, fm_line)
        self.lint_eal_keys(page, fm, fm_line)
        for k in ("key_concept", "global_context"):
            if k in fm:
                self.report(page, "fm-singular-taxonomy", fm_line(k), "`%s` is retired: move the value to `%s` (a list)" % (
                    k, "key-concepts" if k == "key_concept" else "global-contexts"))
        for t in types:
            if t in LEGACY_TYPES:
                self.report(page, "fm-legacy-type", fm_line("resource_types"), "resource type '%s': use \"Game\"" % t)
        diff = fm.get("difficulty")
        if diff is not None and str(diff) not in DIFFICULTIES:
            hint = " (MYP 4-5 tiers go in `tier: %s`)" % str(diff).lower() if str(diff).lower() in TIERS else \
                " (lower case)" if str(diff).lower() in DIFFICULTIES else ""
            self.report(page, "fm-difficulty", fm_line("difficulty"), "difficulty '%s' is not approaching, meeting or exceeding%s" % (diff, hint))
        tier = fm.get("tier")
        if tier is not None:
            if str(tier) not in TIERS:
                self.report(page, "fm-difficulty", fm_line("tier"), "tier '%s' is not standard or extended" % tier)
            if not any(re.match(r"^(?:Grade (?:9|10)|MYP Year [45])$", g) for g in grades):
                self.report(page, "fm-difficulty", fm_line("tier"), "tier (MYP 4-5 standard/extended) on a page not tagged Grade 9 or 10")
        self.lint_year_levels(page, fm, grades, fm_line)
        self.lint_content_model(page, fm, types, grades, fm_line)
        nums10 = "Grade 10" in grades or "MYP Year 5" in grades
        if nums10 and "Mathematics" in page.subjects and page.section == "resources" and not page.is_index and tier is None:
            self.report(page, "fm-tier", fm_line("year_levels"), "Grade 10 maths page without `tier` (standard or extended: MYP Year 5 has two maths courses)")
        course = fm.get("myp_sciences_course")
        if course is not None and str(course) not in SCIENCES_COURSES:
            self.report(page, "fm-sciences-course", fm_line("myp_sciences_course"), "myp_sciences_course '%s' is not one of: %s" % (
                course, ", ".join(sorted(SCIENCES_COURSES))))
        if nums10 and page.science and page.section == "resources" and not page.is_index and str(course) != "integrated" \
                and not SCIENCE_DISCIPLINES & set(page.subjects):
            self.report(page, "fm-sciences-course", fm_line("subjects"), "Grade 10 science page without Biology, Chemistry or Physics in subjects "
                        "(MYP Year 5 sciences are taught as separate courses; set `myp_sciences_course: integrated` for an integrated course)")
        dur = fm.get("duration")
        if dur is not None and not DURATION.match(str(dur)):
            hint = " (use an en dash: '%s')" % re.sub(r"(\d)\s*-\s*(\d)", "\\1–\\2", str(dur)) if re.search(r"\d\s*-\s*\d", str(dur)) else \
                " (work spread over weeks reads 'over 1 week', 'over N weeks', 'over N–M weeks' or 'over several weeks')" if "week" in str(dur).lower() else ""
            self.report(page, "fm-duration", fm_line("duration"), "duration '%s' does not match '1 lesson', 'N lessons', 'N–M lessons', 'N minutes' or 'over N weeks'%s" % (dur, hint))
        for it in as_list(fm.get("teacher_moves")):
            if not isinstance(it, dict) or not str(it.get("description") or "").strip():
                self.report(page, "teacher-moves-key", fm_line("teacher_moves"), "teacher_moves item without a description: %s" % str(it)[:80])
        if "summary_card" in fm:
            for msg in self.summary_card_problems(page, fm.get("summary_card")):
                self.report(page, "summary-card", fm_line("summary_card"), msg)
        if page.section == "resources" and not page.is_index and page.subjects and all(s == "Science" for s in page.subjects):
            self.report(page, "fm-science-discipline", fm_line("subjects"), "subjects is only \"Science\": add the discipline (Physics, Chemistry, Biology, Ecology, Earth Science, Space Science)")
        diffd = fm.get("differentiated")
        if isinstance(diffd, dict):
            for k, v in diffd.items():
                for it in as_list(v):
                    if GENERIC_DIFF.match(str(it).strip()):
                        self.report(page, "generic-differentiated", fm_line("differentiated"), "differentiated.%s is template text: %s" % (k, str(it)[:70]))

        # maths conventions
        if maths_res:
            if not types:
                self.report(page, "fm-maths-type", fm_line("resource_types"), "no resource_types (first entry must be one of: %s)" % ", ".join(MATHS_TYPES))
            elif types[0] not in MATHS_TYPES:
                self.report(page, "fm-maths-type", fm_line("resource_types"), "resource_types[0] '%s' is not a maths type (%s)" % (types[0], ", ".join(MATHS_TYPES)))
            for t in types:
                if t in LEGACY_MATHS_TYPES and t not in LEGACY_TYPES:
                    self.report(page, "fm-maths-type", fm_line("resource_types"), "legacy type '%s' on a maths page" % t)
            if diff is None:
                self.report(page, "fm-difficulty", 1, "maths resource without difficulty (approaching, meeting or exceeding)")
            if dur is None:
                self.report(page, "fm-duration", 1, "maths resource without duration (estimate it from the lesson structure)")
            title = str(fm.get("title") or "")
            m = TITLE_CRIT.match(title)
            plain = TITLE_PLAIN.match(title)
            if not m and not (plain and "Criteri" not in title):
                hint = " (en dash in grade ranges)" if re.search(r"Grades? \d+-\d+", title) else ""
                self.report(page, "fm-maths-title", fm_line("title"), "title '%s' does not follow '<Name>: MYP Criterion X (Grade n)' or '<Name> (Grades n–m)'%s" % (title, hint))
            else:
                mm = m or plain
                if len(title) > TITLE_MAX:
                    self.report(page, "fm-maths-title", fm_line("title"), "title is %d characters (max %d): %s" % (len(title), TITLE_MAX, title))
                a, b = int(mm.group("a")), int(mm.group("b")) if mm.group("b") else None
                plural = mm.group("g").startswith("Grades")
                if plural != bool(b):
                    self.report(page, "fm-maths-title", fm_line("title"), "'%s': use 'Grade n' for one grade and 'Grades n–m' for a range" % mm.group("g"))
                nums = sorted(int(x) for g in grades for x in re.findall(r"^Grade (\d+)$", g))
                if nums and (a, b or a) != (nums[0], nums[-1]):
                    want = "Grade %d" % nums[0] if nums[0] == nums[-1] else "Grades %d–%d" % (nums[0], nums[-1])
                    self.report(page, "fm-maths-title", fm_line("title"), "title says '%s' but year_levels give %s" % (mm.group("g"), want))
                ttier = mm.group("tier")
                if ttier and ttier.lower() != str(tier).lower():
                    self.report(page, "fm-tier", fm_line("title"), "title says '%s' but tier is %s" % (ttier, tier if tier is not None else "missing"))
                if m:
                    letters = [m.group("one")] if m.group("one") else re.findall(r"[A-D]", m.group("many"))
                    tagged = set(re.findall(r"^Criterion ([A-D])$", "\n".join(types + tags), re.M))
                    missing = [x for x in letters if x not in tagged]
                    if missing:
                        self.report(page, "fm-maths-title", fm_line("title"), "title names Criterion %s but the page is not tagged \"Criterion %s\" (tags or resource_types)" % (
                            "/".join(missing), missing[0]))
                st = fm.get("seo_title")
                if st:
                    name = mm.group("name") if mm else title
                    if not str(st).startswith(name):
                        self.report(page, "seo-title-maths", fm_line("seo_title"), "seo_title '%s' does not start with the title's name '%s' (it overrides <title>)" % (st, name))
            if page.maths_only:
                branches = [t for t in tags if t in BRANCH_TAGS]
                if not branches:
                    self.report(page, "fm-branch", fm_line("tags"), "no traditional branch tag (one of: %s)" % ", ".join(sorted(BRANCH_TAGS)))
                rb = fm.get("reasoning_branch")
                if rb not in REASONING_BRANCHES:
                    self.report(page, "fm-branch", fm_line("reasoning_branch") if rb else 1, "reasoning_branch %r is not one of: %s" % (rb, ", ".join(sorted(REASONING_BRANCHES))))

        # science pages
        if page.science_only and "math_topic" in fm:
            self.report(page, "math-topic-on-science", fm_line("math_topic"), "math_topic: %s on a science-only page (use science_topic, or drop it)" % fm.get("math_topic"))
        junior_only = bool(grades) and all(GRADES_6_8.match(g) for g in grades)
        masked = mask_code(page.body)
        html_lines = html_block_lines(page.body)
        off = page.body_line
        game_n = None
        gu = str(fm.get("game_url") or "").split("?")[0]
        if gu.startswith("/") and gu.endswith(".html"):
            gp = os.path.join(self.root, "static", gu.lstrip("/"))
            if os.path.exists(gp):
                game_n = game_question_count(open(gp, encoding="utf-8").read())
        all_lines = [(i + 2, l, True) for i, l in enumerate(fm_lines)] + [(i + off, l, False) for i, l in enumerate(masked.split("\n"))]
        for ln, line, is_fm in all_lines:
            if is_fm and re.match(r"^\s*(?:url|aliases|layout|lab|tool_src|game_url|download_url|handout_url|image|og_image)\s*:", line):
                continue
            text = mask_tags(line) if not is_fm else line
            if page.science_only:
                for mt in STRAND_COUNT.finditer(text):
                    n = mt.group(2).lower()
                    n = NUM_WORDS.get(n, int(n) if n.isdigit() else 0)
                    want = SCIENCE_STRANDS[mt.group(1).upper()]
                    if n != want and not re.search(r"\bmath", text, re.I):
                        self.report(page, "science-strand-count", ln, "Criterion %s has %d strands in MYP sciences, text says %d: %s" % (mt.group(1).upper(), want, n, line.strip()[:100]))
                mt = SCI_MATHS_CRITERION.search(text)
                # a line that names both subjects is a comparison ("unlike Maths Criterion B (Investigating patterns)")
                if mt and not (is_fm and re.match(r"^\s*-?\s*myth:", line)) and not (re.search(r"\bscien", text, re.I) and re.search(r"\bmath", text, re.I)):
                    self.report(page, "science-maths-criterion", ln, "'%s' is maths criterion wording (sciences: Knowing and understanding, Inquiring and designing, Processing and evaluating, Reflecting on the impacts of science): %s" % (mt.group(0), line.strip()[:90]))
                for rx, why in SCI_STRAND_CONTENT:
                    if rx.search(text):
                        self.report(page, "science-strand-content", ln, "%s: %s" % (why, line.strip()[:100]))
                if junior_only and SCI_YEAR5.search(text) and not re.search(r"Year 5|Grade 10|Year 4|Grade 9", text, re.I):
                    self.report(page, "science-year5-wording", ln, "'%s' is Year 5 wording on a Grades 6-8 page (Year 1: outline/interpret; Year 3: describe/discuss): %s" % (
                        SCI_YEAR5.search(text).group(0), line.strip()[:80]))
            if is_fm:
                continue
            if EMPTY_LINK.search(line):
                self.report(page, "empty-link", ln, "empty link target: %s" % line.strip()[:100])
            mt = PLACEHOLDER_WORK.search(line)
            if mt:
                self.report(page, "placeholder-student-work", ln, "'%s': write the real table, response or method" % mt.group(0)[:70])
            if not NEGATED.search(line):
                for rx in UNSAFE:
                    mt = rx.search(line)
                    if mt:
                        self.report(page, "unsafe-practical", ln, "'%s': %s" % (mt.group(0), line.strip()[:90]))
            if not re.search(r"myth|misconception|\"|“|'[^']+'", line, re.I):
                for rx, why in PHYSICS_SLIPS:
                    mt = rx.search(line)
                    if mt:
                        self.report(page, "physics-slip", ln, "'%s' (%s): %s" % (mt.group(0), why, line.strip()[:80]))
        if game_n:
            for ln, line, is_fm in all_lines:
                if re.search(r"\bStage \d|\b(?:per|each) (?:stage|round|level)", line, re.I):
                    continue  # per-stage counts are parts of the total
                for mt in GAME_QCOUNT.finditer(line):
                    n = int(mt.group(1) or mt.group(2))
                    if n != game_n and n > 10:
                        self.report(page, "stale-count", ln, "text says %d questions, %s has %d: %s" % (n, gu, game_n, line.strip()[:80]))
        # links to retired URLs and redirect sources (front matter link fields and body)
        self.lint_retired_links(page, page.text)

    def lint_retired_links(self, page, text):
        if not self.retired:
            return
        rx = re.compile(r"""(?:\]\(|href=["']|(?:link|url|u)\s*:\s*["']?)(?:https?://learnlattice\.org)?(/[^)"'\s#?]+)""")
        for n, line in enumerate(text.split("\n"), 1):
            for m in rx.finditer(line):
                u = m.group(1).rstrip("/")
                if u in self.retired:
                    self.report(page, "retired-link", n, "links to %s, which is retired or redirected: link the target" % m.group(1))

    def lint_static(self, page):
        """House-style rules on the visible text of a static explainer (static/interactives/*.html)."""
        for ln, text in static_text_units(page.text):
            line = " ".join(text.split())
            for rx, label in DRAFTING:
                if rx.search(line):
                    self.report(page, "drafting-text", ln, "%s: %s" % (label, line[:120]))
            if "—" in line:
                self.report(page, "em-dash", ln, line[:120])
            if re.search(r"[A-Za-z],\.(?!\.)", line):
                self.report(page, "punctuation-damage", ln, line[:120])
            for hit in dash_damage_hits(line, static=True):
                self.report(page, "em-dash-damage", ln, "%s in: %s" % (hit, line[:120]))
            if not re.search(r"myth|misconception", line, re.I):
                for rx, why in PHYSICS_SLIPS:
                    mt = rx.search(line)
                    if mt:
                        self.report(page, "physics-slip", ln, "'%s' (%s): %s" % (mt.group(0), why, line[:80]))

    def lint_data(self):
        """Checks on data/*.yaml: band labels, criteria strand counts, links to retired URLs, page scores current."""
        self.lint_page_scores()
        for path in sorted(glob.glob(os.path.join(self.root, "data", "*.yaml"))):
            df = DataFile(self.root, path)
            for n, line in enumerate(df.text.split("\n"), 1):
                if line.lstrip().startswith("#"):
                    continue
                m = BAND_LABEL.search(line) or re.search(r"\blabel:\s*[\"']?(?:Limited|Adequate|Substantial|Excellent|Some, adequate)\b", line)
                if m:
                    self.report(df, "non-ib-band-label", n, "'%s': use an IB-style band summary: %s" % (m.group(0), line.strip()[:90]))
            self.lint_retired_links(df, df.text)
            if os.path.basename(path) == "criteria.yaml":
                try:
                    data = yaml.safe_load(df.text) or {}
                except yaml.YAMLError as e:
                    self.report(df, "fm-yaml", 1, "data/criteria.yaml does not parse: %s" % e)
                    continue
                for subject, want, rule in (("science", SCIENCE_STRANDS, "science-strand-count"), ("math", MATHS_STRANDS, "maths-strand-count")):
                    for c in data.get(subject) or []:
                        got = len(c.get("strands") or [])
                        if got != want.get(c.get("criterion"), got):
                            self.report(df, rule, 1, "%s Criterion %s has %d strands, MYP has %d" % (subject, c.get("criterion"), got, want[c.get("criterion")]))
                        for b in c.get("bands") or []:
                            for k in ("label", "student_friendly", "ib", "example"):
                                if k in b and "—" in str(b[k]):
                                    self.report(df, "em-dash", 1, "%s Criterion %s band %s %s has an em dash" % (subject, c.get("criterion"), b.get("level"), k))

    def lint_page_scores(self):
        """data/page_scores.yaml is generated from the pages (tools/page_score.py): fail when it is stale, so the
        Flagship gap on /review/ always shows the pages as they are. Only where the scorer exists (not in fixtures)."""
        script = os.path.join(self.root, "tools", "page_score.py")
        if not os.path.exists(script):
            return
        import importlib.util
        spec = importlib.util.spec_from_file_location("page_score", script)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        ok, msg = mod.check_current(self.root)
        if not ok:
            path = os.path.join(self.root, mod.DATA_FILE)
            df = DataFile(self.root, path) if os.path.exists(path) else None
            if df is None:
                df = DataFile.__new__(DataFile)
                df.path, df.rel, df.slug, df.maths, df.section, df.hidden, df.fm, df.text = path, mod.DATA_FILE, mod.DATA_FILE, True, "data", False, {}, ""
            self.report(df, "page-scores-stale", 1, msg)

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
    # Owner review queue (/review/, tools/review_status.py): known keys, checked so a typo cannot hide a page
    REVIEW_KEYS = ("owner_review", "reviewed", "review_notes")

    def framework_keys(self, name):
        """All criterion keys of a framework in data/criteria_frameworks.yaml (maths and science), or None."""
        fw = ((self.frameworks or {}).get("frameworks") or {}).get(name)
        if not isinstance(fw, dict):
            return None
        keys = set()
        for lst in (fw.get("criteria") or {}).values():
            for c in lst or []:
                if isinstance(c, dict) and c.get("key") is not None:
                    keys.add(str(c["key"]))
        return keys

    def lint_content_model(self, page, fm, types, grades, fm_line):
        """Grade 10 content model fields (docs/content-model-grade-10.md): criteria_framework, alignment, exam_practice,
        checked. Each check is skipped when its data file is missing."""
        resource = page.section == "resources" and not page.is_index
        fw_name = None
        if self.frameworks is not None:
            fws = self.frameworks.get("frameworks") or {}
            fw_name = str(fm.get("criteria_framework") or self.frameworks.get("default") or "")
            if "criteria_framework" in fm:
                if fw_name not in fws:
                    self.report(page, "fm-criteria-framework", fm_line("criteria_framework"), "criteria_framework '%s' is not in data/criteria_frameworks.yaml (%s)" % (
                        fw_name, ", ".join(sorted(fws))))
                    fw_name = None
                elif str((fws.get(fw_name) or {}).get("status")) == "reported" and not page.draft and not page.hidden:
                    self.report(page, "fm-criteria-framework", fm_line("criteria_framework"), "criteria_framework '%s' is only reported, not published: keep live pages on %s" % (
                        fw_name, self.frameworks.get("default") or "myp-2014"))
            keys = self.framework_keys(fw_name) if fw_name else None
            if keys and isinstance(fm.get("criteria"), list):
                bad = [str(c) for c in fm["criteria"] if isinstance(c, (str, int)) and str(c) not in keys]
                if bad:
                    self.report(page, "fm-criteria-framework", fm_line("criteria"), "criteria %s are not keys of framework %s (%s)" % (
                        ", ".join(bad), fw_name, ", ".join(sorted(keys))))
        if self.alignment_labels is not None and "alignment" in fm:
            labels = {str(l.get("key")) for l in self.alignment_labels.get("labels") or [] if isinstance(l, dict)}
            for it in as_list(fm.get("alignment")):
                if not isinstance(it, dict):
                    self.report(page, "fm-alignment", fm_line("alignment"), "alignment entry is not a {label, value} mapping: %s" % str(it)[:60])
                    continue
                if str(it.get("label")) not in labels:
                    self.report(page, "fm-alignment", fm_line("alignment"), "alignment label '%s' is not in data/alignment.yaml (%s)" % (
                        it.get("label"), ", ".join(sorted(labels))))
                if not str(it.get("value") or "").strip():
                    self.report(page, "fm-alignment", fm_line("alignment"), "alignment entry '%s' has no value" % it.get("label"))
        ep_schema = (self.content_model or {}).get("exam_practice") if self.content_model is not None else None
        if isinstance(ep_schema, dict):
            ep = fm.get("exam_practice")
            if ep is None and resource and "Exam Practice" in types:
                self.report(page, "fm-exam-practice", fm_line("resource_types"), "Exam Practice resource without an exam_practice block (%s)" % ", ".join(ep_schema.get("required") or []))
            elif ep is not None:
                ln = fm_line("exam_practice")
                if not isinstance(ep, dict):
                    self.report(page, "fm-exam-practice", ln, "exam_practice must be a mapping (subject, criteria, format...)")
                else:
                    for k in ep_schema.get("required") or []:
                        if ep.get(k) in (None, "", []):
                            self.report(page, "fm-exam-practice", ln, "exam_practice.%s is missing" % k)
                    for k in ep:
                        if k not in (ep_schema.get("fields") or ep):
                            self.report(page, "fm-exam-practice", ln, "exam_practice.%s is not a known field (%s)" % (k, ", ".join(ep_schema.get("fields") or [])))
                    for k, allowed in (("subject", "subjects"), ("format", "formats"), ("task_style", "task_styles"), ("session", "sessions")):
                        if ep.get(k) is not None and ep_schema.get(allowed) and str(ep[k]) not in ep_schema[allowed]:
                            self.report(page, "fm-exam-practice", ln, "exam_practice.%s '%s' is not one of: %s" % (k, ep[k], ", ".join(ep_schema[allowed])))
                    keys = self.framework_keys(fw_name) if fw_name else None
                    if ep.get("criteria") is not None and keys:
                        bad = [str(c) for c in as_list(ep.get("criteria")) if str(c) not in keys]
                        if bad:
                            self.report(page, "fm-exam-practice", ln, "exam_practice.criteria %s are not keys of framework %s" % (", ".join(bad), fw_name))
        if self.content_model is not None:
            chk = fm.get("checked")
            if chk is not None:
                ok = isinstance(chk, datetime.date)
                if not ok and isinstance(chk, str) and re.match(r"^\d{4}-\d{2}-\d{2}$", chk):
                    try:
                        datetime.date.fromisoformat(chk)
                        ok = True
                    except ValueError:
                        pass
                if not ok:
                    self.report(page, "fm-checked", fm_line("checked"), "checked '%s' is not a YYYY-MM-DD date" % chk)
            elif resource and ("Grade 10" in grades or "MYP Year 5" in grades) and not page.hidden:
                self.report(page, "fm-checked", fm_line("year_levels"), "Grade 10 resource without `checked: YYYY-MM-DD` (the date a person last checked it)", sev="warning")

    def lint_year_levels(self, page, fm, grades, fm_line):
        """fm-year-levels: allowed values (data/grades.yaml), Grade n <-> MYP Year n-5 pairs, at least one on a resource."""
        has = "year_levels" in fm
        if not has:
            if page.section == "resources" and not page.is_index and not page.hidden:
                self.report(page, "fm-year-levels", 1, "resource without year_levels (e.g. [\"Grade 8\", \"MYP Year 3\"])")
            return
        ln = fm_line("year_levels")
        if not grades:
            self.report(page, "fm-year-levels", ln, "year_levels is empty: give at least one grade and its MYP year")
            return
        lo, hi = self.grade_nums[0], self.grade_nums[-1]
        g_nums, y_nums = set(), set()
        for g in grades:
            mg, my = re.match(r"^Grade (\d+)$", g), re.match(r"^MYP Year (\d+)$", g)
            if mg and int(mg.group(1)) in self.grade_nums:
                g_nums.add(int(mg.group(1)))
            elif my and int(my.group(1)) + 5 in self.grade_nums:
                y_nums.add(int(my.group(1)) + 5)
            else:
                self.report(page, "fm-year-levels", ln, "year_levels value '%s' is not Grade %d–%d or MYP Year %d–%d" % (g, lo, hi, lo - 5, hi - 5))
        for n in sorted(g_nums - y_nums):
            self.report(page, "fm-year-levels", ln, "Grade %d without its pair MYP Year %d" % (n, n - 5))
        for n in sorted(y_nums - g_nums):
            self.report(page, "fm-year-levels", ln, "MYP Year %d without its pair Grade %d" % (n - 5, n))

    def lint_review_keys(self, page, fm, fm_line):
        for k in fm:
            low = str(k).lower().replace("-", "_")
            if low != k and low in self.REVIEW_KEYS:
                self.report(page, "fm-review", fm_line(k), "`%s`: spell it `%s` or the review queue will not see it" % (k, low))
            elif re.match(r"^(owner_?reviews?|reviews?_?notes?|review(ed)?_?(on|date)?)$", low) and low not in self.REVIEW_KEYS:
                self.report(page, "fm-review", fm_line(k), "`%s` is not a review key (use %s)" % (k, ", ".join(self.REVIEW_KEYS)))
        if "owner_review" in fm and not isinstance(fm["owner_review"], bool):
            self.report(page, "fm-review", fm_line("owner_review"), "owner_review must be true or false, not %r" % fm["owner_review"])
        if "reviewed" in fm:
            v = fm["reviewed"]
            if not (isinstance(v, datetime.date) or re.match(r"^\d{4}-\d{2}-\d{2}$", str(v))):
                self.report(page, "fm-review", fm_line("reviewed"), "reviewed must be a date written YYYY-MM-DD, not %r" % (v,))
        if "review_notes" in fm:
            v = fm["review_notes"]
            if not isinstance(v, list) or not v or any(not isinstance(x, str) or not x.strip() or len(x) > 200 for x in v):
                self.report(page, "fm-review", fm_line("review_notes"), "review_notes must be a non-empty list of short strings (one thing to check each, under 200 characters)")

    # EAL word tooltips and Language support panel (layouts/partials/eal/model.html): opt-in per page
    EAL_KEYS = ("eal_unit", "eal_units")
    EAL_ID = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")

    def eal_unit_ids(self):
        if not hasattr(self, "_eal_ids"):
            self._eal_ids = None
            path = os.path.join(self.root, "data", "eal", "units.yaml")
            if os.path.exists(path):
                try:
                    import yaml
                    data = yaml.safe_load(open(path, encoding="utf-8")) or []
                    self._eal_ids = {str(u.get("id")) for u in data if isinstance(u, dict)}
                except Exception:  # noqa: BLE001  (units.yaml has its own checker)
                    self._eal_ids = None
        return self._eal_ids

    def lint_eal_keys(self, page, fm, fm_line):
        for k in fm:
            low = str(k).lower().replace("-", "_")
            if k not in self.EAL_KEYS and re.match(r"^eal_?units?$", low):
                self.report(page, "fm-eal", fm_line(k), "`%s`: spell it `eal_unit` (one id) or `eal_units` (a list), or the page gets no word support" % k)
        ids = []
        if "eal_unit" in fm:
            v = fm["eal_unit"]
            if isinstance(v, str) and self.EAL_ID.match(v):
                ids.append(v)
            else:
                self.report(page, "fm-eal", fm_line("eal_unit"), "eal_unit must be one unit id in kebab-case (e.g. \"separating-mixtures\"), not %r%s" % (
                    v, "; use eal_units for a list" if isinstance(v, list) else ""))
        if "eal_units" in fm:
            v = fm["eal_units"]
            if isinstance(v, list) and v and all(isinstance(x, str) and self.EAL_ID.match(x) for x in v):
                ids += v
            else:
                self.report(page, "fm-eal", fm_line("eal_units"), "eal_units must be a non-empty list of kebab-case unit ids, not %r" % (v,))
        known = self.eal_unit_ids()
        if known is not None:
            for u in ids:
                if u not in known:
                    self.report(page, "fm-eal", fm_line("eal_units" if "eal_units" in fm and u in as_list(fm["eal_units"]) else "eal_unit"),
                                "EAL unit `%s` is not in data/eal/units.yaml (known: %s)" % (u, ", ".join(sorted(known))))

    def lint_shells(self, pages, all_pages):
        def candidate(p):
            # /understand/ pages are shortcode-driven explainers, so word counts mislead there
            return (p.section in ("resources", "blog") and not p.is_index and not p.hidden and not p.draft
                    and "Game" not in [str(x) for x in as_list(p.fm.get("resource_types"))]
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
    static_files = sorted(f for g in STATIC_GLOBS for f in glob.glob(os.path.join(root, g)))
    if args.paths:
        want = {os.path.abspath(p) for p in args.paths}
        pages = [p for p in all_pages if os.path.abspath(p.path) in want]
        static_files = [f for f in static_files if os.path.abspath(f) in want]
    else:
        pages = all_pages
    if args.maths_only:
        pages = [p for p in pages if p.maths]
        static_files = []
    lint = Linter(root, allow)
    lint.with_data = not args.paths and not args.maths_only
    lint.run(pages, all_pages)
    for f in static_files:
        lint.lint_static(StaticPage(root, f))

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
    print("\ncontent_lint: %d page(s) + %d static explainer(s), %d error(s), %d warning(s), %d baseline (ratchet: %s)" % (
        len(pages), len(static_files), n_err, n_warn, n_base, ", ".join(sorted(RATCHET_RULES))))
    summary = ", ".join("%s %d" % (r, len(by_rule[r])) for r in RULES if by_rule.get(r))
    if summary:
        print("by rule: " + summary)
    return 1 if n_err else 0


if __name__ == "__main__":
    sys.exit(main())
