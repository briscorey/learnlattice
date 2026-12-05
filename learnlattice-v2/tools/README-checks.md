# Content checks: how LearnLattice gets stronger from every mistake

Each error found on the site should leave the site harder to break, not just patched.

```
found an error  ->  fix the page  ->  pin it with a maths check  ->  if it is a pattern, add a lint rule
```

1. **Fix it** in the page.
2. **Pin it** in `data/maths_checks/<you>.yaml` so it cannot come back unnoticed. The checker
   recomputes the maths in Python, checks the page states the right answer, and checks the
   old wrong text is gone.
3. **Generalise it.** If the mistake is a *kind* of mistake (drafting text, em-dash damage,
   `$x$` maths, a mislabelled key concept...), add a rule to `tools/content_lint.py` and a
   fixture line to `tests/fixtures/content_lint/content/resources/bad.md` (the rule must fire)
   and, if needed, `good.md` (it must not fire on correct text).

CI (`.github/workflows/content-checks.yml`, on every pull request and push to `main`) runs:

| Command | What it does |
|---|---|
| `python3 tools/check_maths.py` | every entry in `data/maths_checks/*.yaml` |
| `python3 tools/content_lint.py` | all `content/**/*.md`; errors fail, warnings are reported |
| `node tests/labs.test.js` | science in the virtual-lab models |
| `python3 tests/check_maths.test.py`, `python3 tests/content_lint.test.py` | the tools' own tests |
| `hugo` then `python3 tools/check_built.py PUBLIC_DIR` | the built site: shells hidden, no widget on assessments, KaTeX wherever maths appears, no unrenderable maths |

Run them locally before you push (`pip install pyyaml` once).

## Maths checks (`data/maths_checks/*.yaml`)

```yaml
- page: resources/the-misleading-graph-statistics-investigation   # under content/, no .md
  what: Mean salary of the seven staff
  compute: "statistics.mean([31000, 33000, 35000, 36000, 38000, 40000, 656000])"
  fmt: ",.0f"            # format spec, or a template such as "¥{:,.0f}"
  expect: "124,143"      # must equal the formatted value AND appear in the page
  forbid: ["121,286"]    # old wrong text that must not appear
```

- `tol: 0.005` instead of `fmt` compares `float(expect)` with the computed value.
- `contains: [...]` for facts that are words; `forbid` alone for removed artefacts (`"Wait: 50 x 6"`).
- `compute` sees only `math`, `statistics`, `fractions`/`Fraction`, `sum min max round abs len range sorted pow`
  and a few harmless helpers (`int float str list tuple set dict zip map enumerate any all divmod`). No other builtins.
- Copy the data in `compute` from the page itself, so the check really tests the page.
- Matching ignores runs of whitespace. Numbers match only at number boundaries (`92` does not match `1925` or `3.92`).
  A search string containing a newline is matched exactly against the raw file.
- One file per author: `b.yaml`, `c.yaml`... `_infra.yaml` pins the hidden shells.

## Content lint (`tools/content_lint.py`)

`python3 tools/content_lint.py --rules` lists the rules. Highlights:

- **Rendering:** in Markdown write inline maths as `\\( ... \\)` and display maths as `$$ ... $$`.
  A single `\(` in Markdown is eaten by the escape and shows as `(`. Inside a raw HTML block
  (`<div>` ... blank line) it is the other way round: write `\(`. `$x$` never renders. Prices are
  plain text (`$12`, `US$12`), never inside maths delimiters.
- **Writing:** no em dashes, no drafting text, no em-dash damage (`?.`, `. lowercase`, `word,.`).
- **Front matter:** must parse as YAML (quote any value that contains `: `); taxonomy keys must
  exist in `hugo.toml [taxonomies]` (`key-concepts`, `global-contexts`, not `key_concept`);
  maths key concepts are Form, Logic, Relationships (Patterns, Equivalence, Generalisation... are related
  concepts: error; another MYP key concept such as Change or Systems: warning, as MYP allows it in some units).
- **Assessment:** maths strand counts (A 3, B 3, C 5, D 5), IB band wording, no "mathematics or science" on maths guides.
- **Shells and links:** thin or near-duplicate pages must be rebuilt or hidden; no links to hidden or future-dated pages.

### Rules added in the Phase 0 consolidation (each one was a real bug on the live site)

| Rule | Catches | Fix |
|---|---|---|
| `html-code-block` | a closing tag indented 4+ spaces after a blank line (`\n\n    </div>`): Markdown shows `</div>` as a code block | remove the indent (or the blank line) |
| `display-maths-paragraph` | `$$` in the same paragraph as text. The passthrough extension **drops the whole paragraph before it** (text on the line before, text before `$$` on the same line, also inside `>` blockquotes); under a table row it is absorbed into the table. List items are safe | blank line above every `$$` block (`>` alone on the line in a blockquote) |
| `unescaped-dollar` | a bare `$` in Markdown text. The `$...$` passthrough swallows everything to the next `$` (`$60 ... **bold** ... $24` loses the bold) | `\$60` for money, `\\( \\)` for maths. Raw HTML lines are exempt |
| `template-text` | generator placeholders built from the title: "Students should reference the central question of...", "What makes X worth investigating?", "Describes observations about X without explanation", "simple example related to", "related to criterion" | write a real question/answer for the task. Warning only on hidden shells (Phase 2 rebuilds them) |
| `copied-front-matter` | pi-measurement myths on pages that measure nothing round; acid/pH items on maths-only pages | replace with a misconception this task provokes |
| `repeated-myth` (warning) | the same misconception on 3+ visible pages with different topics (template filler) | replace with a task-specific one |
| `truncated-front-matter` | hook/description/summary ending in a contraction stem ("You can"), in `...`, or a hook that is the description cut mid-word or on a dangling word | use complete sentence(s). (`seo_description` is not checked) |
| `heading-damage` | `### Part A. The ...` (also Phase/Lesson/Step/Stage/Round/Task/Level) and `- **Label**. Text` at list starts | colon: `Part A: The`, `**Label**: Text` |
| `science-criterion-on-maths` | "Inquiring and designing", "Processing and evaluating", "Reflecting on the impacts of science" on a maths-only page | use the maths criterion names |
| `invented-strand` | "four Criterion B strands", table rows `\| Select a method \|`, `\| Apply strategies \|`, `\| Describe patterns \|` | the three MYP maths B strands |
| `year5-wording` (warning) | "prove, or verify and justify" on a page tagged only Grades 6-8 / MYP Years 1-3 (lines naming Year 5 are fine) | "verify and justify" |
| `unit-slip` | `1 cal = 4.184 kJ` (that is 1 kcal), `1 kcal = 4.184 J`, `R₀ = 0` (R₀ is the reproduction number) | `1 kcal = 4.184 kJ`; name the initial recovered count differently |
| `mark-total` | question marks (`### Question 3 (4 marks)`, `**Q3-4** (6 marks, ...)`, `**Organisation** (2 marks)`, `... [3]`) that do not add up to `Total: N marks` / `Total ... / N`; also `a) ... (2 marks)` sub-parts that do not add up to their question | make the numbers agree (repeated labels count once, so a student list and a mark scheme are not double-counted) |
| `fm-key-concept-maths` (warning) | a maths-only page with an MYP key concept other than Form, Logic, Relationships (Change, Systems...: allowed in some units). A *related* concept as key concept (Patterns, Equivalence...) is still the error `fm-related-as-key` | check it is intended |
| `fm-yaml` hint | when front matter fails to parse because of `"...inner "quotes"..."`, the message names the line and suggests single quotes outside or curly quotes inside | |

`check_built.py` also fails on: `<pre><code>&lt;/div` (any HTML tag shown as a code block); em-dash damage in
`<title>` (`Geometry Review. Grade 6`, `Pattern Lab. LearnLattice`, including the static games, interactives and
worked examples: use `:` or ` | `); Markdown emphasis inside inline maths (two `_` in `\\( \\)` became `<em>`:
use `$$` or `\_`); literal `**bold**` in visible text (a bare `$` pair swallowed the Markdown).

Severity: on maths pages (and for rendering rules, on every blog post) problems are **errors**; on other
pages they are warnings, so science pages are reported without blocking CI. `html-code-block`,
`display-maths-paragraph` and `mark-total` are errors everywhere (they lose or garble text on any page).

**Allowlist** (`tools/content_lint_allow.yaml`): only for justified exceptions, each with `page`, `rule`,
`reason` (and optional `match`, a substring of the message). Say why, or which plan phase removes it.
The lint reports stale entries; delete them.

**Ratchet** (`tools/content_lint_baseline.yaml`): `em-dash` and `fm-unknown-taxonomy` have a large existing
backlog. Existing hits are shown as "baseline"; a page that gets *more* hits than its baseline fails.
After cleaning pages, run `python3 tools/content_lint.py --update-baseline` to lock the lower counts in.
The baseline never grows unless you pass `--force` (and explain why in the PR).

## Front-matter switches honoured by the templates

| Key | Effect |
|---|---|
| `shell: true` | Empty placeholder page. Always together with `noindex: true` and `build: {list: never, render: always}`: the URL still resolves, but the page is out of every list, count, hub, related strip, `index.json`, Pagefind, sitemap and RSS, and carries `robots: noindex`. Remove all four lines when the page is rebuilt (and its `_infra.yaml` entry). |
| `noindex: true` | `robots: noindex` meta, and out of `sitemap.xml`, `index.json` and Pagefind. |
| `interactive: false` | No topic-matched automatic widget and no "Stuck? Try the interactive" / Visual Explainer links. Applied automatically to `resource_types: Summative Task`, pages tagged `Assessment`, shells, and slugs in `hugo.toml` `params.no_auto_interactive` (see `layouts/partials/auto-interactive-allowed.html`). |
| `math: true` / `math: false` | Force KaTeX on or off. By default KaTeX loads on any page (any section) whose body or front matter contains `\(` or `$$`. |

Rubric cards on `/assessment/criterion-*/` render from `data/rubric_cards.yaml`; edit the data, not the template.
