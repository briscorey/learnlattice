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
| `python3 tools/content_lint.py` | all `content/**/*.md` and the visible text of `static/interactives/*.html`; errors fail, warnings are reported |
| `node tests/labs.test.js` | science in the virtual-lab models |
| `node tests/worksheets.test.js` | worksheet generators: every generated answer, the answer parser, reproducible sheets (see below) |
| `python3 tests/check_maths.test.py`, `python3 tests/content_lint.test.py`, `python3 tests/gen_packs.test.py`, `python3 tests/check_offers.test.py`, `python3 tests/check_lab_assess.test.py` | the tools' own tests |
| `python3 tools/gen_sample_pack.py --check` | the free Algebra starter pack PDF is current with the worksheet engine (see below) |
| `python3 tools/gen_eal_mats.py --check` | every EAL unit with a word list (data/eal) has a current Word word mat in `static/downloads/eal/` (stale or missing: run `python3 tools/gen_eal_mats.py`); self-test `python3 tests/eal_pages.test.py` |
| `python3 tools/check_eal.py` (and `python3 tests/check_eal.test.py`) | EAL word banks in `data/eal/`: schema, unique ids, definitions of 15 words or fewer, every unit file and picture partial exists, translations present and in the right script, links resolve (see `data/eal/README.md`) |
| `python3 tools/check_packs.py` | every page with `pack_docx` has an up-to-date Word pack that agrees with its pinned answers |
| `hugo` then `python3 tools/check_built.py PUBLIC_DIR` | the built site: shells hidden, no widget on assessments, KaTeX wherever maths appears, no unrenderable maths, worksheet generator markup, no adverts where they must not be; every `page#fragment` link lands on an id (rule 25: ids inside `<details>` count; `#`, `#top` and `#:~:` skipped; a page that routes its hash in JavaScript declares it with a `data-hash-routes` attribute, like `/students/help/`; duplicate ids are warnings); the maths and science pages on whichever layout they use (shelf layout, with the old links' anchors from `data/shelf_pages.yaml`, or the old hub after a rollback); the header and footer (rule 9b: no dead `nav_dropdowns` config, one top link per `[menu]` entry, no `?query` menu link, Blog reachable from a dropdown, a five-column footer with no URL twice that links every topic page, /blog/ and /about/; self-test `python3 tests/check_header_footer.test.py`) |
| `python3 tools/check_art.py` (and `python3 tests/art.test.py`) | the ink + wash art: generated art current with `art/` (`tools/gen_ink.py`), house rules (viewBox, currentColor, wash variables, no hard-coded colours, no `<text>`, icon <= 2.5 KB, spot <= 14 KB), icon and art references resolve, emoji-as-icon ratchet (see "Art" below) |
| `python3 tests/ornaments.test.py` (fix: `python3 tools/orn_masks.py`) | the ornament layer: the bullet mask in `static/css/art-ornaments.css` is current with `orn-bullet`, every `partial "orn.html"` name exists, ornaments stay under 4 KB, art-ornaments.css stays out of critical CSS |
| `python3 tools/check_perf.py PUBLIC_DIR` (and `python3 tests/check_perf.test.py`) | performance budget on the same build: see "Page speed" below |
| `python3 tools/check_shelf.py PUBLIC_DIR` (and `python3 tests/check_shelf.test.py`) | subject shelves (`data/jobs.yaml`, `data/subject_topics.yaml`, `data/teach_tools.yaml`, `data/unit_aliases.yaml`, `layouts/partials/shelf/collect.html`): every live maths and science resource, lab, generator and teach tool sits on exactly one topic and column per subject, no unmapped type or topic, at most 10 `shelf:`/`home:` overrides, featured and Start-here (`subject_featured`) picks valid (right topic and column, not Grade 10 only, no Grades 9–10 generator, never led by the other subject (no science-first page on maths, no maths-first page on science), Start here never a topic's first card), every subtopic chip matches an item and at most 2 items per topic sit on none, every subject's topic tiles have a subtitle, a featured pick per column and 4–6 chips and every subject a Start here pick per column (science held to the maths rules), unit aliases (`units` for maths, `science_units` for science) point at that subject's real topics and chips, and at real columns, tags, criteria and built pages, every card has a short title, the default preview holds at most 4 cards and 1 teach tool, and the private review page `/internal/shelf-review/` stays out of the sitemap, search, feeds and links; a subject page on the shelf layout (`/subjects/mathematics/`, `/subjects/science/`) shows each item once across its shelves, every topic column has a card or the empty line, every See-all link is built, every bucket item (science skills) is linked from the help strip, and its fingerprinted pool JSON holds exactly the review page's shelf items; `data/shelf_pages.yaml` (each page's criterion chips and guides, column lines, help strip, old `#links`, search words) names only real columns, tags, criteria, buckets and built pages; prints the gap list and short titles over 60 characters |

Run them locally before you push (`pip install pyyaml` once).

**By hand, not in CI: `python3 tools/shelf_smoke.py BASE_URL [OUT_DIR] [--subject science]`.** A Playwright smoke test of
the maths page (or, with `--subject science`, the science page: Chemistry tile, Grade 8 Physics, criterion C, "forces"
and "lab report", `#worksheets`, `#labs`, `#assessment`, `#physics`, `#browse-by-discipline` opening the About text) on
the shelf layout (`layouts/subjects/shelf-hub.html`), for a local build (`python3 -m http.server 8742 -d PUBLIC_DIR`,
then `http://localhost:8742`), a preview deploy or production: no console errors; without JavaScript all 5 shelves
show; the Algebra tile opens only its shelf and Back restores the page; Grade 8 narrows; criterion D with no topic
opens All topics with Teach and Assess only; "Pythagoras" finds Pythagoras; the old links (`#assessment`,
`?type=exemplar#browse`, `?topic=number-sense`, `#fractions`, `#worked-examples`) land; during a search, topic tiles
with nothing say "No matches" and are dimmed but stay links; no horizontal overflow at 390 px, where the open shelf's
subtopic chips sit on at most two lines and "+N more" shows the rest; a keyboard pass reaches the search box, a grade and a tile, and Enter opens the tile. It saves screenshots
(light, dark, phone, no-JS, All topics D, Grade 8 Algebra, search) to OUT_DIR (default `/tmp/shelf-smoke/<subject>/`): look at
them, the checks cannot judge layout. Run it after any change to the shelf page and after each deploy of one.

**By hand, not in CI: `python3 tools/topic_smoke.py BASE_URL [OUT_DIR] [--only biology,ecology]`.** The same for the 11
topic pages (`layout: "shelf-topic"`, `layouts/subjects/shelf-topic.html`, `static/js/shelf-topic.js`): every grade,
criterion and subtopic button shows as many cards as its number says; a resource is found by its own title; a reload
keeps the filters and Back leaves the page; without JavaScript, or when the pool JSON fails, every card is still there;
phone tabs; keyboard; no sideways overflow. Run it after any change to those files or to `static/js/shelf-core.js`.

**By hand, not in CI: `python3 tools/nav_smoke.py BASE_URL [OUT_DIR] [--no-shots]`.** A Playwright smoke test of the
header and footer (`layouts/partials/header.html`, `footer.html`, `static/js/nav.js`; menu spec, December 2026), for a
local build (`python3 -m http.server 8764 -d PUBLIC_DIR`, then `http://localhost:8764`), a preview deploy or production:
the header stays on one line on the home, maths and labs pages at every 10 px from 1024 to 1440 px, after the fonts
load and with a 17 px scrollbar as on Windows (no wrapped label, no link under the search and dark-mode buttons, no
sideways overflow, header under 70 px, the search an icon below 1200 px); every dropdown opens inside the window at 1024
and 1440 px; Enter and Escape work on a top link; the menu's subject-page links (`#exemplars` on both subjects,
`#earth-space`, `#labs`) land and the header has no `?query` link; on a 390 px phone the menu opens with every section
closed (closed list under one screen is the target, two the limit), each section opens alone without navigating and
with its links tabbable, each open section stays under two screens, Assessment > Teaching blog reaches /blog/, Escape
closes the menu; the footer has five columns, no URL twice, every topic page, and no sideways overflow on a phone; no
console errors. Screenshots (header at 1100/1230/1280/1440, each dropdown, phone menu, footer desktop and phone, light
and dark) go to OUT_DIR (default `/tmp/nav-smoke/`): look at them. Run it after any change to the header, footer, menu
config or the site CSS they use, and after each deploy of one. After changing the header or `static/css/nav-colour.css`
also run `python3 tools/gen_critical_css.py` (the header is above the fold on every page type) and, after changing a
menu icon, `python3 tools/gen_ink.py` (menu icons share `/icons/v/core.svg`).

**Rollback of the maths or science page:** set `layout: "mathematics"` in `content/subjects/mathematics/_index.md`, or
`layout: "science"` in `content/subjects/science/_index.md` (the science branch of `layouts/_default/list.html`), and
drop `shelf_subject`. The old templates are kept and every check accepts either layout (tested for science on
2026-12-16: check_built, check_shelf, the node tests and check_perf green); `node tests/shelf-core.test.js PUBLIC`
skips that page's built-pool tests then, and `check_perf.py` notes that the critical CSS was sampled for the other layout
(re-run `python3 tools/gen_critical_css.py maths-hub shelf-hub` if the rollback is for more than a day).

**Rollback of a topic page** (one at a time, in `content/subjects/<slug>/_index.md`): a maths page gets
`layout: "maths-branch"` back; a science page loses its `layout` line (`layouts/_default/list.html`). The `shelf_*` and
`refresher` lines can stay. The first maths page rolled back also needs `python3 tools/gen_critical_css.py maths-hub`:
no page uses that type now, so its file is kept but not refreshed.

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
- **Static explainers:** `static/interactives/*.html` are student-facing too. Their text nodes and the prose
  strings in their inline scripts (quiz questions, answers, feedback) get the writing rules above plus
  `physics-slip`, as errors. Em dashes there are ratcheted per file in `tools/content_lint_baseline.yaml`;
  `No. it sinks` and a string starting `. lowercase` count as em-dash damage.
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

`check_built.py` navigation rules (Phase 1): every subject hub and every taxonomy term page that has a
visible page lists it; no zero type counts ("0 games", "0 explainers") on list pages; the maths hub keeps
its grade/criterion/type/topic filter markup and each maths branch hub its grade/criterion/type filters;
`/sequences/` steps are 4+ (a missing step fails the Hugo build); maths pages have no Related Games strip;
no internal link to a URL in `hugo.toml params.retired_urls`, to the source of a `static/_redirects` rule,
or to a path missing from the build. Retire a URL by adding it to `params.retired_urls` (layouts then skip
it everywhere) and writing the redirect.

### Rules added in the Phase 1 consolidation (maths structure and science accuracy, December 2026)

Maths front-matter conventions (on `content/resources` pages whose `subjects` include Mathematics; all errors):

| Rule | Checks |
|---|---|
| `fm-maths-type` | `resource_types[0]` is one of the 11 maths types (Thinking Task, Three-Act Task, Investigation, Criterion B Pack, Summative Task, Exemplar, IDU, Explainer, Worked Example, Maths Lab, Game); no Investigation Pack / Visual Explainer |
| `fm-legacy-type` | `Interactive Game` / `Exam Revision` anywhere on the site: layouts read `Game` (revision games are found by `game_url` under `/games/revision/`) |
| `fm-difficulty` | `approaching`, `meeting` or `exceeding` (required on maths pages); `tier: standard\|extended` only on Grade 9/10 pages |
| `fm-duration` | required on maths pages, checked wherever it is set; `1 lesson`, `N lessons`, `N–M lessons` (en dash, the message suggests it) or `N minutes`; for investigations that genuinely run over several weeks or across days of observation (daily observations, cultures, rusting, decomposition) `over 1 week`, `over N weeks`, `over N–M weeks` or `over several weeks` (the schema.org `timeRequired` becomes `PnW`) |
| `fm-singular-taxonomy` | `key_concept` / `global_context` (site-wide): use `key-concepts` / `global-contexts` |
| `fm-branch` | maths-only pages: a branch tag (Number, Algebra, Geometry & Trigonometry, Statistics & Probability) and a valid `reasoning_branch` |
| `fm-maths-title` | `<Name>: MYP Criterion X (Grade n)`, `<Name>: MYP Criteria A, B and C (Grades n–m)` or `<Name> (Grades n–m)`; max 75 characters; the grade range equals min–max of `year_levels`; `Grade`/`Grades` agrees; every criterion letter is tagged `Criterion X` |
| `seo-title-maths` | `seo_title` starts with the title's name part (it overrides `<title>`): use the title, plus ` \| LearnLattice` if that stays within 70 characters |

Science (errors on science pages, which were cleaned in Phase 1; warnings where marked):

| Rule | Checks |
|---|---|
| `science-strand-count` | prose "Criterion X has N strands" on science pages (A 3, B 4, C 5, D 4), and the strand lists in `data/criteria.yaml` (maths lists too, as `maths-strand-count`) |
| `science-strand-content` (warning) | a strand under the wrong criterion: validity/improvements under B, hypothesis/variables/method design under C, documenting sources under A |
| `science-maths-criterion` | maths criterion wording on a science page: Investigating patterns, Communicating, Applying ... in real-life contexts, Reflecting and evaluating, Math Criterion. A line naming both subjects (a comparison) is fine |
| `science-year5-wording` (warning) | Year 5 command terms (explain scientific knowledge, evaluate the validity...) on Grades 6-8 pages |
| `fm-key-concept-science` (warning) | a key concept other than Change, Relationships, Systems; a related concept as key concept is the error `fm-related-as-key` |
| `fm-science-discipline` | a resource with only `subjects: ["Science"]` appears on no science branch hub: add Physics, Chemistry, Biology... |
| `math-topic-on-science` | `math_topic` on a science-only page |
| `generic-differentiated` | template text in `differentiated` (error on science pages; warning on maths pages, Phase 2 de-templating backlog) |
| `physics-slip` | known slips stated as fact (kinetic energy converts to force, weight is the normal force, 300,000 m/s for light, orbits in exactly 24 hours...) |
| `unsafe-practical` (warning) | throwing quadrats over the shoulder, standing on chairs, tasting reagents (negated lines are fine) |
| `stale-count` (warning) | "N-question" in a game page that does not match the questions in its `game_url` file |

Site-wide: `teacher-moves-key` (a `teacher_moves` item without `description`: the templates print an empty card; three pages used `body`),
`empty-link` (`[text]()`), `placeholder-student-work` (`[Table with ...]`, `[Full response includes ...]`), `non-ib-band-label` (now an
error everywhere, content and `data/*.yaml`, including `label: "Limited"` / `"Some, adequate"` in rubric data), and `retired-link`
(a link in content or `data/*.yaml` to a URL in `params.retired_urls` or to a `static/_redirects` source: link the target).

`data/*.yaml` is linted on whole-tree runs (band labels, retired links, criteria strand counts, em dashes in band text).

`check_built.py`, added in the Phase 1 consolidation:
11. `static/_redirects`: no duplicate source, no source still built, every target built, no chains (A→B→C: point A at C), and every
    `params.retired_urls` entry has a rule and is gone from the build.
12. Quoted internal paths in built `.html`/`.js`/`.json` (JS arrays such as `{u:"/resources/x/"}`, `link:` data emitted as JSON)
    exist and are not retired or redirected: href checks cannot see these (the student help page had 20 dead links this way).
13. `/interactives/criterion-self-assessment.html` holds exactly the data generated from `data/criteria.yaml`. After editing the
    criteria, run `python3 tools/gen_criteria_js.py` (it rewrites the `var CRITERIA=` block; `--check` reports drift).
14. Static games with `qRange:[first,last]` stages cover the question bank exactly (the Grade 7 forces review ran one past the end).

Severity: on maths pages (and for rendering rules, on every blog post) problems are **errors**; on other
pages the Phase 0 rules are warnings. The Phase 1 science rules above are errors on science pages. `html-code-block`,
`display-maths-paragraph` and `mark-total` are errors everywhere (they lose or garble text on any page).

**Allowlist** (`tools/content_lint_allow.yaml`): only for justified exceptions, each with `page`, `rule`,
`reason` (and optional `match`, a substring of the message). Say why, or which plan phase removes it.
The lint reports stale entries; delete them.

**Ratchet** (`tools/content_lint_baseline.yaml`): `em-dash` and `fm-unknown-taxonomy` have a large existing
backlog. Existing hits are shown as "baseline"; a page that gets *more* hits than its baseline fails.
After cleaning pages, run `python3 tools/content_lint.py --update-baseline` to lock the lower counts in.
The baseline never grows unless you pass `--force` (and explain why in the PR).

## Word packs (`tools/gen_packs.py`, `tools/check_packs.py`)

A page with `pack_docx: /downloads/packs/<slug>.docx` offers a teacher-ready Word file. The file is
**generated from the page**, never edited by hand:

```
python3 tools/gen_packs.py <slug>      # build one pack (adds pack_docx to the page if missing)
python3 tools/gen_packs.py             # rebuild every page that has pack_docx
```

Needs `pip install python-docx matplotlib` and `pandoc` (maths becomes real Word equations).

What goes where (decided by the page's real headings, so keep them conventional):

| Page | Word file |
|---|---|
| `## Student Task Sheet`, `## Investigation Tasks`, `## The Investigation`, `## ... Extension` | Part 1, student sheet, with an answer box after each `###` part (graph paper where a question says draw/plot/create a graph) |
| `*[Answers: ...]*` or `(Answer: ...)` paragraphs, a trailing `? (answer)` in a question, `**On Part X (answers):**` in Teaching Notes, the teacher-moves "Answers" callout | Part 2, Answers (never on the student sheet) |
| paragraphs in a task section that talk *about* students ("students who...", "This part replaces...", "It suits...") and `### What You Should Find` / `### Teacher Notes...` | Part 2, Teaching notes |
| `## Task-Specific Rubric` | student sheet, "How your work will be assessed"; otherwise `self_check` becomes "Check your progress" |
| `## Marking Guide`, `## Assessment Alignment`, `## The Hook`, teacher-moves widget, `## Teacher Moves`, `## Formative...`, `## Teaching Notes`, `## Core Concepts` / `## The Explanation`, `## Common Misconceptions` | Part 2 (mark scheme, task-specific clarification, running the lesson, notes, key ideas, misconceptions) |
| front matter `duration`, `timeline`, `warm_up`, `quick_check`, `listen_for`, `teacher_moves`, `misconceptions`, `differentiated`, `exit_ticket` | at a glance, timings, answers, what to listen for, differentiation; the exit ticket goes on the student sheet |
| `## Why This ...`, "The bigger idea" quote | left out (web framing) |

A heading the generator does not recognise goes to teacher notes (safe: answers never leak) and is
reported when you build. `PAGE_HINTS` in `gen_packs.py` holds tiny per-page hints (sentences that
give the result away); `DIAGRAMS` adds a static picture drawn from the page's own data. Both fail the
build if their anchor text or heading is no longer on the page.

`check_packs.py` (CI) fails when: `pack_docx` is not `/downloads/packs/<slug>.docx` or the file is
missing; the file is **out of date** (the source hash in its core properties no longer matches the
page's front matter + body + `gen_packs.py`; editing `summary_card` or `pack_docx` does not count);
the student sheet shows "Answer:"/"Mark scheme"; any leftover markup (`\(`, `$$`, `{{<`, `<div`, `**`,
`\frac`, em dash) is in the text; a pinned `expect` from `data/maths_checks` for that page is missing
from the Word file (or a plain-text `forbid` is present); or a `.docx` in `static/downloads/packs/` has
no page. Fix an error on the page, then rebuild the pack: the maths checks then protect both.

To look at a pack: `soffice --headless --convert-to pdf X.docx && pdftoppm -png -r 70 X.pdf page`
(LibreOffice needs `libreoffice-math` to draw the equations).

## Worksheet generators (`/worksheets/`, `static/js/worksheets/`, `tests/worksheets.test.js`)

One shared engine (`engine.js`: seeded RNG, polynomial maths, answer parser, print, answer key, worked solutions,
online mode) and one small file per skill (`expanding-brackets.js`). Every answer is computed by code, never typed.
A sheet is rebuilt from its code (`7K3QF-S12-A` = seed, level and number of questions, version) or its URL
(`?seed=&level=&n=&v=`), so a teacher can reprint the same sheet. Nothing is stored or sent; no login, no tracking.

`node tests/worksheets.test.js` (CI) generates about 29,000 questions (160 seeds x 2 versions x 30 questions per level)
and checks each one **independently of the engine**: the question tree, the printed question text and the printed
answer text are each evaluated at five random points with code in the test file and must agree. It also checks
that the working adds up, each level keeps its rules (bronze positive, silver has a negative, gold has a letter
outside or two parts to simplify, no letter term cancels), no question repeats within a sheet, sheets and codes
rebuild identically, versions differ (the engine never lets version B, C or D repeat an earlier version's question at the same position; version A is built exactly as before, so printed codes still rebuild), the parser accepts equivalent forms (`15 + 6x`, `6*x+15`, unicode minus,
`x^2`, `x²`) and rejects wrong ones, including the classic mistakes (3(x + 2) = 3x + 2 gets "multiply every term";
the brackets still there; right value but not simplified), 4,000 fuzzed inputs never crash it, the engine plus
skill stay under budget (engine.js ≤ 36 KB, each skill file ≤ 16 KB, unminified, except `rearranging-formulas.js` at 21 KB because it carries its own parser for fractions, roots and π, `fractions.js` at 20 KB because it draws its own fraction bars and area models, and `factors-and-multiples.js` at 20 KB for its factor trees, Venn diagrams, rainbows and hops: `SKILL_KB` in tests/worksheets.test.js; each skill has its own test file: tests/worksheets-<skill>.test.js, wired into CI), and the code never touches storage or the network.
skill stay under budget (engine.js ≤ 36 KB, each skill file ≤ 16 KB, unminified, except `rearranging-formulas.js` at 21 KB because it carries its own parser for fractions, roots and π, `fractions.js` at 20 KB because it draws its own fraction bars and area models, `averages.js` and `probability.js` at 20 KB (dot plots, stem-and-leaf, bags, spinners, sample space grids), `decimals.js` at 20 KB (place-value columns, the bus stop, decimal-place tiles) and `negative-numbers.js` at 18 KB (SVG number lines, counters, the sign table): `SKILL_KB` in tests/worksheets.test.js; each skill has its own test file: tests/worksheets-<skill>.test.js, wired into CI), and the code never touches storage or the network.
skill stay under budget (engine.js ≤ 36 KB, each skill file ≤ 16 KB, unminified, except `rearranging-formulas.js` at 21 KB because it carries its own parser for fractions, roots and π, `fractions.js` at 20 KB because it draws its own fraction bars and area models, `decimals.js` at 20 KB (place-value columns, the bus stop, decimal-place tiles), `negative-numbers.js` at 18 KB (SVG number lines, counters, the sign table) and `angles.js` and `area-and-perimeter.js` at 20 KB (an SVG diagram in every question): `SKILL_KB` in tests/worksheets.test.js; each skill has its own test file: tests/worksheets-<skill>.test.js, wired into CI), and the code never touches storage or the network.

**Adding a skill:** add it to `data/worksheets.yaml` (`status: soon` shows "coming soon" with no link; `live`
needs `url`), write `static/js/worksheets/<id>.js` (register levels with `templates: [{w, make(rng)}]` and a
`make(tree)` that returns `{prompt, text, html, answer, answerText, answerHtml, steps, check}`), add a page in
`content/worksheets/` with `skill:` and `online_url:`, plus its online page (`layout: online`, `noindex: true`),
and extend the test with the skill's level rules and common mistakes. When a teacher reports a wrong answer or a
hint that misleads, add that exact case to the test first.

**Mixed practice** (`static/js/worksheets/mixed.js`, page `mixed-algebra-practice`) has no maths of its own: its
`sheet()` (the engine's `skill.sheet` hook) deals questions from the six skills in rounds, so neighbours never share
a skill, and calls each skill's own templates and `make()` at the same level. Questions carry `q.tag` (the coloured
skill tag) and `q.equation`; the sheet carries `intro` (the "In this mix" line). The skill choice is `?mix=135` in
links and `-135` at the end of the sheet code (`parseCode` → `mix`). The page loads only engine + mixed.js up front;
mixed.js then loads the six skill scripts and stylesheets from `data-mix-files` (versioned URLs from
`layouts/partials/worksheets/mix-files.html`), which keeps the page inside the worksheet JS and CSS budgets of
`check_perf.py`. Adding a seventh skill to the mix: append it to `PARTS` in mixed.js and to `mix:` in both
mixed pages' front matter (same order: the position is the code digit and the tag colour, `.wsm-t7` in
`static/css/ws-mixed.css`). `tests/worksheets-mixed.test.js` checks the dealing, codes, the wiring and that each
question's own checker accepts its own answer.

`check_built.py` rule 16: skill pages carry the generator markup and load their scripts, canonical URLs have no
query string, online pages are noindex, out of the sitemap and free of ad slots and the newsletter, the hub links
every live skill, and **no ad code or ad slot appears anywhere unless `params.ads_enabled = true`** (then only on
teacher-facing `/worksheets/` pages: never online mode, labs, student pages or the homepage). Ad slots are
`layouts/partials/worksheets/ad-slot.html`, which renders nothing while ads are off. AdSense / Google ad
code makes this rule fail until `ads_enabled` is switched on, on purpose. The Grow by Mediavine widget is not
matched (the plan installs it site-wide to start Journey's 30-day clock); when Journey ads go live, add its ad
markers to `AD_CODE` in `check_built.py` so they too stay off labs, student pages and online mode.

The worked examples on the skill page are pinned in `data/maths_checks/worksheets.yaml`.

**Algebraic answers beyond polynomials** (rearranging formulas): the engine's parser reads polynomials only, so
`rearranging-formulas.js` has its own small parser (`/`, `÷`, `^`, `²`, `√` or `sqrt( )`, `π` or `pi`; side by side
binds before `/`, so `v^2/2s` is v²/(2s), but a bracket after a fraction multiplies it: `1/3(y − 5)`). An answer is
marked **by value**: it is right when it gives the subject's value at six random points where the model answer is
defined (NaN only matches NaN, ∞ never matches), so every equivalent form counts. Before the numeric test it
rejects an answer that still contains the subject and names unknown letters. `tests/worksheets-rearranging.test.js`
checks every printed answer by putting it back into the printed formula with its own evaluator, every balance step
and both rows of the function machine, equivalent forms (accepted) and the listed slips (each with its own hint).
Double brackets use the engine's `checkPoly` (any term order, like terms must be collected) plus a FOIL diagnosis;
`tests/worksheets-double-brackets.test.js` re-reads the printed grid from the HTML and checks every cell.

**Number skills** (`percentages`, `ratio`, branch `Number`, pages under `/worksheets/number/`): answers are amounts,
percentages, fractions, decimals, ratios or lists, so each skill reads its own answers with `LLWS.readNumber` after
stripping units, currency signs, `%` and labels (`£12`, `12`, `12.00`, `12 kg`, `sale price = 51`, `35%` or `35`).
Ratios need a colon or "to" (`2:3`, `2 : 3`, `2 to 3`); an equivalent ratio not in simplest form (or with decimals)
gets "simplify", the right ratio reversed gets "check the order". Lists (two or three shares) are read as the
numbers in order (`12 and 18`, `12, 18`, `Amy 12, Ben 18`). Money answers print to 2 decimal places; one decimal
place (24.5) is accepted. `tests/worksheets-percentages.test.js` re-reads the 100% bar (its coloured widths must add
up to the percentage) and the build-up line; `tests/worksheets-ratio.test.js` re-reads every bar model (one block per
part, every block the same value, row sums, the striped difference). The branch sets the page colours: `Number` is
the maths hub's Number blue (`b-number-sense`), every other branch purple (`b-algebra`); the hub groups cards by
branch (Mixed revision with Algebra).
**Branches and the finder** (`branch:`, `topic:`, `icon:`, `job:` in `data/worksheets.yaml`; the branches themselves in
`data/worksheet_branches.yaml`: name, short label, URL folder, colour key and hex, icon, hero symbols, topic order,
"Not sure? Start with" skill, planned topics for an empty branch; plus `most_used` and the finder's grade chips).
Skills live at `/worksheets/<dir>/<skill>/` (Algebra and Mixed revision under `algebra/`). Nothing lists skills by
hand, so a new generator needs only its yaml entry:
- `/worksheets/` (`layouts/worksheets/list.html`) is a calm front door: short hero, a finder (search box + grade chips,
  `static/js/worksheets/finder.js`, filtering into compact rows; without JS they are links to the A–Z list; `?q=&grade=`
  in the URL), one colour tile per branch (count, topics), a "Most used" row and a collapsed A–Z list of every
  generator (the crawlable list check_built rule 16 reads).
- Branch pages `content/worksheets/<dir>/_index.md` (`layout: branch`, `branch:`, `intro`, `faq`; layout
  `layouts/worksheets/branch.html`): pill tabs between branches, cards grouped by topic in the branch's topic order
  (an unlisted topic follows), an empty state while a branch has no live skill, CollectionPage + ItemList + FAQPage
  JSON-LD (`partials/worksheets/jsonld.html`) and Home › Mathematics › Worksheet generators › Branch breadcrumbs
  (also on skill pages, in `seo.html`).
- Skill pages show the "More in <branch>" strip under the generator (`partials/worksheets/more-in.html`, same topic
  first) and take their colours and hero symbols from the branch (`.mh.ws.b-<key>` in worksheet-generator.css).
- The header's Mathematics menu (`worksheets = true` in `hugo.toml`) ends with a band: the generator count and the
  four branches with colour dots and counts (`partials/worksheets/nav-menu.html`, styles in `nav-colour.css`).
- Icons are inline SVGs in `partials/worksheets/icon.html`; an unknown `icon:` falls back to the branch icon.
`python3 tests/worksheets_finder.test.py [PUBLIC_DIR]` (CI, after the build) checks the data and the built pages.
gen_pins.py picks the Pinterest board from `BRANCH_BOARD`.

**Fractions** (`fractions.js`, Number branch): exact answers with `LLWS.frac` and `readNumber`, after turning ¾, ⅔
and the fraction slash into `3/4`. Calculation answers count as a simplified fraction, an improper fraction, a mixed
number or an exact decimal; a right value not in its simplest form (6/8, 1 5/4) gets "simplify" with the common
factor named; "Simplify 12/18" wants a fraction; "3/4 = ?/20" takes 15 or 15/20. `tests/worksheets-fractions.test.js`
re-reads every question and every worked line (stacked fractions and mixed numbers in the HTML) with its own BigInt
rationals, counts the shaded parts of every fraction bar and area model against its label, and checks the
"how many ½ in 3?" groups.

**Order of operations** (`order-of-operations.js`, Number branch): questions are built from a small source language
(`3+4*2`, `(6-2)^2/4`, `2*[3+(8-2)/3]`, `{12+6|5-2}` for a fraction bar) parsed into a tree; the worked solution does
one operation per line (innermost bracket first, then powers, then × ÷ and + − left to right) and recomputes the
classic slips by reparsing with other precedences (left to right, × before ÷, + before −, powers as × 2, brackets or
fraction bar ignored). Answers are a number (`readNumber`), or for "insert brackets" the calculation itself: any
placement of brackets with the same numbers and signs that makes the target counts. `tests/worksheets-order-of-operations.test.js`
re-reads every line with its own parser, checks each line still equals the answer and that the underlined step is
the one BIDMAS picks next.

**Factors and multiples** (`factors-and-multiples.js`, Number branch, 20 KB because it draws factor trees, Venn
diagrams, factor-pair rainbows and multiple hops): lists are read as sets of whole numbers (any order, any
separators), products of primes as a multiset (`2^2 x 3 x 5`, `2²·3·5`, any order), HCF and LCM answers as a number,
a unit or a product, bus times as `9:36` or `9.36`. `tests/worksheets-factors-and-multiples.test.js` recomputes every
answer by trial division and reads back every factor tree (leaves prime, product right), every Venn diagram (regions,
colours, middle = HCF, all = LCM) and every rainbow (pairs cover the factors).
**Decimals** (`decimals.js`, Number branch, budget 20 KB): answers are exact decimals read with `LLWS.readNumber`
(0.5, .5, 0.50, +4.65; money with or without £; a place value also as 7/100 or "7 hundredths"); a decimal comma (2,5)
gets "use a decimal point" (1,250 is read as a thousands separator unless 1.25 is the answer); a right value typed as
a fraction gets "write it as a decimal". Ordering answers are lists, smallest first. Named hints: points not lined up
(the misaligned sum), a forgotten carry, smaller-from-larger in every column, a 0 written on the end for × 10, the
wrong direction or the wrong number of places, miscounted decimal places, 18.24 for 3.4 × 6, only one number scaled
when dividing by a decimal, the cost instead of the change, "longer is bigger" ordering. `tests/worksheets-decimals.test.js`
recomputes every answer with BigInt micro-units and reads every place-value grid back under its column headers: the
rows, the carries and exchanges, the slid digits (same colour, k columns along), the bus stop's carried remainders,
the decimal-place tiles and the ranked rows of an ordering.

**Negative numbers** (`negative-numbers.js`, Number branch, budget 18 KB): integers, typed −3, -3, − 3, "minus 3" or
"negative 3", units optional (−3 °C, -3C, −£21, £-21, -11 m, "3 below zero"). Named hints: "two negatives make a
positive" used for + and −, a − (−c) taken as a − c, a + (−c) taken as a + c, the wrong direction on the line, a
sign-rule slip, working left to right instead of × first, (−4)² as −16, a temperature rise as 8 − 5, the freezer's
fall for one hour only, the total instead of the mean, negatives ordered by size. `tests/worksheets-negative-numbers.test.js`
evaluates every question with its own BigInt parser and reads every SVG number line back: evenly spaced labels,
jumps chained from the start dot to the answer dot, split at zero, labelled with their signed size; it also counts
the zero-pair counters, the highlighted cell of the sign table and the rows of the × pattern.

**Circles** (`circles.js`, Geometry branch, pages under `/worksheets/geometry/`): decimal answers are marked to 1
decimal place (the question says so): a correct rounding at the places typed counts (31.4, 31.42), and so do more
places that still round to the answer (31.41); a whole number for x.0 counts (8 for 8.0). "In terms of π" answers
are read as a + bπ (`36π`, `36pi`, `5π + 10`, `10 + 5pi`, `25π/4`, `6.25π`); a decimal there, or π in a 1 dp answer,
gets a parse message (not a wrong try). Units optional (cm, cm², cm2, sq cm). Named hints: the diameter used as the
radius, πr without the 2, the area for the circumference and back, r² as r × 2, (πr)², the whole circle for a half or
a quarter, a perimeter without its straight edges or with one radius, r² for r, d for r, ÷ 2 for ÷ π, one turn of a
wheel, 3.14 or 22/7 when not accurate enough, rounding. Questions too close to a rounding boundary are not made.
`tests/worksheets-circles.test.js` recomputes every answer in BigInt decimals with π to 39 places, reads every shape
back (circle, semicircle or quarter circle; the radius or diameter drawn the right length from or through the centre
and labelled with the question's value; the unknown dashed; the label inside for working backwards), every
perimeter picture's curved and straight labels, and the rounding line's first four decimal places.
**Pythagoras** (`pythagoras.js`, Geometry branch): lengths with units optional, the same 1 dp rule; whole-number and
half answers (13, 8.5) need no rounding and the question then says nothing about it; √117 gets "work it out on your
calculator"; "is it right-angled?" takes yes or no. Triangles are turned and flipped and drawn to scale unless one
leg is over 4 times the other ("not drawn to scale"). Named hints: the sides added, x² for x, the squares subtracted
for the hypotenuse or added for a shorter side, 5² as 5 × 2, across and up added, the coordinates added, the ladder
or kite string not taken as the hypotenuse, rounding. `tests/worksheets-pythagoras.test.js` recomputes every answer
with BigInt square roots and reads back every triangle (right angle at the marked vertex, hypotenuse joining the
ends, labels, the unknown dashed, to scale or marked), every grid (A and B at their coordinates from the axes) and
the squares on the sides (areas and sizes).
**Straight-line graphs** (`straight-line-graphs.js`, Algebra branch, topic "Sequences and graphs", budget 20 KB because it
draws every coordinate grid to scale and reads y = mx + c answers itself): answers are coordinates (`(3, −2)`, `3, -2`),
gradients (`3`, `−3/2`, `-1.5`, `m = 3`; −6/4 gets "simplify"), equations in any order (`y = 3x − 2`, `y = -2 + 3x`,
`3x - 2 = y`, `y = 1/2x + 4`), tables (the missing y values in order) or yes/no. Grids are SVG, `aria-hidden`, with the
text equivalent in a visually hidden span and in `q.text` (so the engine never treats two grid questions as the same
one). Named hints: x and y swapped, a sign of a coordinate, across ÷ up, the sign of a falling line or of y₂ − y₁ in the
wrong order, the change in y only, c given as the gradient, (c, 0) for the y-intercept, m and c swapped, c taken from a
point's y-coordinate, a parallel line that keeps the old c, 2y not divided by 2, the x term moved without changing sign,
m(x + c) in a table, a negative x in a table. `tests/worksheets-straight-line-graphs.test.js` reads every question
grid back from its axis labels (the point, the drawn line, the marked points) and recomputes the answer with its own
fractions, and reads every worked-solution grid: each line passes through its points, the gradient triangle's across
and up are the labelled lengths and give the gradient, the walk from the origin ends on the point.

**Standard form** (`standard-form.js`, Number branch, topic "Powers and standard form"): values are exact `[n, k]` =
n × 10^k (n whole), so nothing is a float. Answers: `3.4 × 10^4`, `3.4x10^4`, `3.4*10^4`, `3.4 × 10⁴`, `3.4 × 10^(−4)`;
ordinary numbers with or without commas or spaces; units optional in contexts. Right value, wrong form: an ordinary
number when standard form is asked, 34 × 10³ (first number not between 1 and 10), calculator form 3.4e4, or a power of
10 when an ordinary number is asked. Named hints: zeros counted instead of places, the sign of the power, the point
moved the wrong way, the first number changed without the power (23 × 10⁴), ordering by first numbers before powers,
powers multiplied (×) or added (÷), the adjusting step missed or done the wrong way. `tests/worksheets-standard-form.test.js`
recomputes every answer with BigInt decimals, reads every hop diagram back (the boxed digits are the ordinary number's,
the point starts and ends in the right gaps, one numbered hop per place) and the ordering ladder, and checks the
numbers, powers and adjusting lines of every × and ÷ working.
**Averages** (`averages.js`, Statistics and probability branch, pages under `/worksheets/statistics/`, budget 20 KB:
dot plots, stem-and-leaf diagrams, value tiles and tables that grow an f × x column): answers are numbers read with
`LLWS.readNumber` after stripping units (cm, °C, kg, minutes, goals...) and `mean =`; exact means print to at most
1 decimal place, otherwise the question says "round to 1 decimal place" and accepts the rounded value, a more
precise decimal or the exact fraction (a cut-off value gets the rounding hint). Classes (modal class, class with the
median) are read as their two ends: `10 < t ≤ 20`, `10<t<=20`, `10-20`, `10 to 20`. Named hints: the total for the
mean, the median from an unordered list, one of the two middle values, the position instead of the value, the count
instead of the mode, the largest value for the range, a − (−b) in a temperature range, dividing by the number of rows
or classes, the mean of the values ignoring frequencies, class ends instead of midpoints, the average of two group
means. `tests/worksheets-averages.test.js` re-reads every question (lists, dot plots, stem-and-leaf, tables, grouped
classes) and recomputes every answer with integer fractions and integer rounding; it reads back every dot plot from
its SVG coordinates, every stem-and-leaf and table, the ordered tiles and ringed middle values, the running totals
and the f × x and midpoint columns of the worked solutions.

**Probability** (`probability.js`, Statistics and probability branch, budget 20 KB: bags of counters, spinners, the
probability scale, sample space grids): a probability is a fraction (any equivalent fraction, "5 out of 12"), a
decimal or a percentage; a question that asks for a decimal or a percentage wants that form ("now write it as a
decimal"), and 25 counts for 25%. A value that does not stop within 3 decimal places is also accepted rounded (0.14
or 13.9% for 5/36). Scale answers are one of five words (evens, 50-50 accepted for even chance); expected numbers
and counts are whole numbers. Named hints: the count alone, upside down, the colour against the others instead of
the total, P(not) for P, more than 1, the total of the others for a missing probability, the probability instead
of the expected number, adding choices instead of multiplying, (2, 6) and (6, 2) counted once, 11 totals instead
of 36 outcomes, 6 + 6 outcomes. `tests/worksheets-probability.test.js` re-reads every question, lists or enumerates
the outcomes itself, counts every bag's counters and every spinner's sections in the SVG (and the ones ringed in the
solution), recomputes every sample space cell and its colour, and measures the scale's marker.
**Angles** (`angles.js`, Geometry branch, budget 20 KB): every question carries an SVG diagram drawn with its true
angles (aria-hidden, with the same facts in words in a visually hidden sentence): rays on a straight line or round a
point, crossing lines, triangles (the largest angle on top so the longest side is the base), quadrilaterals closed from
their four angles, isosceles ticks, parallel-line arrows; a known 90° is a square, an unknown 90° never is. Labels sit on
the angle bisector far enough out to clear both arms, go outside a polygon's corner when there is no room, and the
viewBox grows to hold them. Answers 55, 55°, "x = 55", "55 degrees"; a one-step parallel-lines answer needs a reason
("65, alternate", co-interior/allied/same-side interior accepted; "Z angles" asks for the proper name). Named hints: 360°
for a straight line (180° for a point or quadrilateral), the known total not taken away, opposite against adjacent, an
isosceles total not halved, an angle given for x, equal against adding to 180°. `tests/worksheets-angles.test.js`
reads every question's words and solves it itself (angle sums, linear equations, parallel-line positions), then
measures every angle mark in every question and solution diagram: both ends on drawn lines through its centre, the arc
centred, the angle equal to its label (x at the answer, 2x + 10 at x), squares only on a known 90°, ticks on two equal
sides that meet at the right angle, labels inside the picture and never on top of each other.

**Area and perimeter** (`area-and-perimeter.js`, Geometry branch, budget 20 KB): every shape is drawn to scale; a shape
more than 3.2 times wider than tall (or twice as tall as wide) is stretched to fit and says "Not drawn to scale".
Lengths are labelled outside each edge (sliding along it or further out when two labels would touch), heights are
dashed with a right-angle square at the foot, a frame's white rectangle is labelled inside. Answers with or without the
unit (24, 24 cm², 24 cm^2, 24cm2, "24 sq cm", 7,000); a length unit on an area, a square unit on a length, or the wrong
unit gets its own hint. Named hints: perimeter for area and back, a triangle or trapezium not halved, a parallelogram
halved, the sloping side for the height, the box round an L-shape, the ? sides left out, the white rectangle added,
formulas used forwards, units not changed, ×100 for m² to cm². `tests/worksheets-area-and-perimeter.test.js` reads
every question and works the answer out itself (L-shapes rebuilt from their six sides as a closed right-angle path,
area by the shoelace formula; mixed units in whole millimetres), then reads every diagram: each label beside a drawn
edge or height, the lengths in proportion (or, when stretched, in proportion along each axis), heights at right angles,
no two labels overlapping.

## Front-matter switches honoured by the templates

| Key | Effect |
|---|---|
| `shell: true` | Empty placeholder page. Always together with `noindex: true` and `build: {list: never, render: always}`: the URL still resolves, but the page is out of every list, count, hub, related strip, `index.json`, Pagefind, sitemap and RSS, and carries `robots: noindex`. Remove all four lines when the page is rebuilt (and its `_infra.yaml` entry). |
| `noindex: true` | `robots: noindex` meta, and out of `sitemap.xml`, `index.json` and Pagefind. |
| `interactive: false` | No topic-matched automatic widget and no "Stuck? Try the interactive" / Visual Explainer links. Applied automatically to `resource_types: Summative Task`, pages tagged `Assessment`, shells, and slugs in `hugo.toml` `params.no_auto_interactive` (see `layouts/partials/auto-interactive-allowed.html`). |
| `owner_review: true` | The page waits for the site owner's review: it is listed on the private `/review/` queue. Approve it with `owner_review: false` (or delete the line) plus `reviewed: YYYY-MM-DD`, or `python3 tools/review_status.py --approve content/...md`. |
| `review_notes:` | Optional list of specific things to check (a figure, a safety step, a quoted study), shown in orange on `/review/`. Only for real flags from whoever drafted the page. |
| `reviewed: YYYY-MM-DD` | The day the owner approved the page; it counts towards the `/review/` progress bar. |
| `math: true` / `math: false` | Force KaTeX on or off. By default KaTeX loads on any page (any section) whose body or front matter contains `\(` or `$$`. |

Rubric cards on `/assessment/criterion-*/` render from `data/rubric_cards.yaml`; edit the data, not the template.

### Sample pack, sign-up forms and the shop (worksheets plan, December 2026)

The free **Algebra starter pack** (`static/downloads/worksheets/algebra-starter-pack.pdf`) is printed from the real
generator, never edited by hand: `python3 tools/gen_sample_pack.py` builds the site with Hugo, opens the expanding
brackets page in Chrome (Playwright) with the fixed seed `EXPAND` (sheet codes `EXPAND-B12-A`, `-S12-A`, `-G12-A`),
takes the engine's own print view for each level (sheet, answer key, worked solutions), adds a cover and prints one PDF.
It writes the sidecar `data/worksheets_sample_pack.json` (source hash, seeds, every question and answer, pages, size,
SHA-256 of the PDF); the pages read the page count and size from it.

| Check | Fails when | Fix |
|---|---|---|
| `gen_sample_pack.py --check` (also run by `check_built.py`) | `engine.js`, `expanding-brackets.js` or the script changed since the PDF was built; the PDF is not the file in the sidecar; no `/LLSourceHash` in its metadata | `python3 tools/gen_sample_pack.py` (needs Hugo, Playwright for Python, Chrome, pypdf), commit the PDF and the JSON |
| `tests/worksheets.test.js` (4b) | a sheet rebuilt from its seed differs from the sidecar, or a printed answer is wrong at random points | same |

`check_built.py` rule 17 (data in `data/shop.yaml`; tests in `tests/check_offers.test.py`):

- Buttondown tags need a paid plan. While `tags_enabled: false` in `data/shop.yaml`, forms must send no hidden
  `tag` field (it could make sign-ups fail); each form carries `data-tag="…"` instead so these checks still know which
  offer it is. After upgrading and creating the tags in Buttondown, set `tags_enabled: true`.
- every Buttondown form in the build posts (`method="post"`) to exactly `buttondown` in `data/shop.yaml`, with no tag or a
  tag listed there (`sample_pack.tag`, each pack's `tag`, `other_tags`); sample-pack and waitlist forms have a
  `.wso-privacy` note under them. Forms post straight to Buttondown: no third-party `<script src>` on the hub, skill
  pages, thanks page or `/shop/`;
- the `/worksheets/` hub and every skill page offer the pack with a form tagged `sample-pack` **and** a plain
  "Download without signing up" link (the site promise is free with no login: the email is optional);
- `/worksheets/thanks/` is built, `noindex`, out of the sitemap, links the PDF, has no form and no ad;
- `/shop/` has a waitlist form with each waitlist pack's tag and says "Coming <available>"; it shows no price
  (`$`, `US$`, `£`, `€` amounts) and no "Buy", and a skill page's pack box has no "Buy", unless a pack has
  `status: live` with a `price` (and `buy_url`). A waitlist pack with a price is itself an error.

To open sales later: set the pack's `status: live`, `price` and `buy_url` in `data/shop.yaml`, and set the skill page's
`paid_pack_cta` (for example "Get the pack").

### Owner review queue (`/review/`, `tools/review_status.py`, `check_built.py` rule 19)

`/review/` (`content/pages/review.md`, `layouts/pages/review.html`) lists every page with `owner_review: true`,
grouped by `data/review.yaml` (generators, science task bank, packs, explainers, unit pages, other; the group rule is
`layouts/partials/review-group.html`, mirrored by `group_of()` in the script), oldest first, with what to check, any
`review_notes`, and the approve command. It is private: `noindex`, `sitemap.disable`, `build.list: never`, no
Pagefind body, and nothing links to it. `python3 tools/review_status.py` prints the same queue; `--approve FILE`
flips the flag and adds `reviewed:` without touching any other line.

| Check | Fails when | Fix |
|---|---|---|
| rule 19 | `/review/` is missing, indexable, in the sitemap, search or a feed, linked from a page, or does not list exactly the source pages with `owner_review: true` in the group the script gives them | keep the page's front matter; keep the partial and `group_of()` in step |
| `fm-review` (content_lint) | `owner_review` is not true/false, `reviewed` is not YYYY-MM-DD, `review_notes` is not a list of short strings, or a review key is misspelt | fix the front matter |

### Flagship gap (`tools/page_score.py`, `data/page_scores.yaml`, `/review/`, content_lint `page-scores-stale`)

`docs/flagship-standard.md` says what a finished page of each type contains (task, thinking, three-act, game,
explainer, exemplar, IDU, lab, generator, blog). `tools/page_score.py` scores every live page (resources, labs,
generator pages, blog; not drafts, shells, noindex pages or retired URLs) 0–100 against its type's checklist
(`CHECKS`: front matter keys, headings, word count, a visual, the Word pack file, maths pins, links resolving, lab
data...). It reads only the source tree, so it is fast (under 1 s) and gives the same answer on every machine.
`--type`, `--below N`, `--page resources/<slug>`, `--json [FILE]`, `--csv FILE` (keep big exports in `/tmp`).

The Flagship gap section at the bottom of `/review/` (`layouts/partials/flagship-gap.html`) reads
`data/page_scores.yaml`, which the script writes: one line per page (type, score, its 5 biggest missing checks) plus
the check labels. Every count on the page is built from those lines, so there is no summary to drift, and two
branches that upgrade different pages change different lines.

**Keeping it current (the simplest approach that cannot silently rot):** Cloudflare builds with plain `hugo`, so
the data file is committed. content_lint (whole-tree runs, so CI) recomputes the scores and fails with
`page-scores-stale`, naming the pages, whenever the file differs. After upgrading pages, or after a merge
conflict in the file, run `python3 tools/page_score.py --write` and commit it; never edit it by hand.
Types and band colours for the page are in `data/review.yaml` (`flagship_types`, `flagship_bands`) and must match
`TYPES` and `BANDS` in the script (`tests/page_score.test.py` checks this). Change a check and the standard together.

| Check | Fails when | Fix |
|---|---|---|
| `page-scores-stale` (content_lint) | `data/page_scores.yaml` is missing or does not match the pages | `python3 tools/page_score.py --write` |
| `python3 tests/page_score.test.py` | the scorer misjudges a fake site (live filter, a flagship at 100, broken and retired links, games not asked for a Word pack, staleness) or the named flagships fall under 85 | fix the scorer, or the page |

### Lab to marked task (`check_built.py` rule 18, `tests/check_lab_assess.test.py`)

Every virtual lab page shows a 4-step strip (Explore the lab, Lesson slides, Worksheet, Marked task) and an
"Assess it" panel (`layouts/partials/lab-assess.html`) with up to 3 tasks. Tasks come, in order, from any resource
whose `lab: "/labs/<slug>/"` names the lab (the science task bank pages), then from the lab's own
`assessments: ["/resources/<slug>"]` list. Link a task only when it really assesses the lab's science; a lab with no
task links the science task bank instead. Task pages link back ("Run it in the virtual lab") through
`layouts/partials/lab-backlinks.html`.

| Check | Fails when | Fix |
|---|---|---|
| rule 18 | a lab page has no `section.lab-assess[data-lab-assess]`, the panel has no link to a built page, or a link in it is dead | fix the lab's `assessments` paths or the task's `lab` |

### Pinterest pins (`tools/gen_pins.py`, `static/img/pins/`, `docs/marketing/`)

Two 1000×1500 pins per live generator, made from the generator itself: `<id>-1.png` ("Free … worksheet generator",
a real question and answer at bronze, silver and gold) and `<id>-2.png` (a worked example in the engine's own steps,
drawn as an area model or a balance when the question allows, plus a common mistake with the exact hint the online
mode gives for it). The engine runs in Node at the fixed seed `SHARE`; the pins are HTML with the site fonts, colours
and the skill's `ws-<id>.css`, screenshotted with Playwright + Chrome. The script also writes `docs/marketing/pins.md`
(title, description, tracked link, alt text and boards for each pin). `docs/marketing/posts.md` is hand-written.

- **New generator:** flip it to `status: live` in `data/worksheets.yaml`, then `python3 tools/gen_pins.py` (or
  `--only <id> --shots /tmp/pins-shots` to look first). Commit the PNGs, `static/img/pins/pins.json` and `pins.md`.
  Optional nicer headline and keywords: the `COPY` table at the top of the script.
- **After an engine or skill change** the check names the stale pins; rerun the script.

| Check | Fails when | Fix |
|---|---|---|
| `python3 tools/gen_pins.py --check [PUBLIC_DIR]` | a live skill has no pin, a pin is stale (what it would show, hashed in `pins.json`, changed: engine, skill, yaml entry or design), a PNG was edited by hand, is not 1000×1500 or is over 400 KB, a pin exists for a skill that is not live, the pin URL is not a page (in `PUBLIC_DIR` if given, otherwise in `content/`), or `pins.md` lacks the pin, a title ≤ 100, a description ≤ 500 or the `utm_source=pinterest&utm_medium=social&utm_campaign=worksheets` link | `python3 tools/gen_pins.py` (needs Node, Playwright for Python, Chrome, Pillow) |
| `python3 tests/gen_pins.test.py` | the check itself misses a broken fake site (Node, Pillow; no browser) | fix `gen_pins.py` |

## Page speed (`tools/check_perf.py`, `tools/gen_critical_css.py`)

Every slow-page fix from the December 2026 speed pass is pinned by `check_perf.py` (CI, after `check_built.py`):

| Rule | Fails when | Fix |
|---|---|---|
| byte budgets | a page's HTML, linked CSS, up-front JS or inlined critical CSS is over `BUDGETS` for its type (home, maths-hub, shelf-hub, shelf-topic, resource, pack, blog, lab, worksheet, eal, games, other) | make it smaller; raise a budget only on purpose, in the same PR, and say why |
| third parties | `<link rel="stylesheet" href="https://...">` outside `<noscript>`, a third-party `<script src>` without `async`/`defer`, a `preconnect` to an origin the page never uses | preload + swap (as KaTeX does), defer, drop the preconnect |
| asset versions | a local `/css/` or `/js/` file without a version that follows its content | `{{ partialCached "asset.html" "/js/x.js" "/js/x.js" }}` gives `/js/x.js?v=<sha256 prefix>`; dynamic names: `{{ $js := printf "/js/labs/%s.js" .Params.lab }}{{ partialCached "asset.html" $js $js }}`. Pages copied from `static/` (games, interactives) and `/icons/v/` URLs in `static/js` are checked too: type `?v=<first 10 hex of the file's SHA-256>` there (the failure message gives it) |
| images | an `<img>` without `width` and `height` | add the intrinsic size (CSS still sets the shown size; add `height:auto` where CSS sets only the width) |
| font preloads | a `rel=preload as=font` URL that is not exactly a `url()` in the page's CSS (downloads twice) | preload through `asset.html`: the bundle's font URLs are versioned the same way |
| critical CSS | `assets/critical/*.css` older than the CSS it was made from, a sampled page that does not inline it, or a page that inlines it but still has a render-blocking local stylesheet | `python3 tools/gen_critical_css.py`; page CSS through `{{ partial "css.html" (dict "page" . "href" "/css/x.css") }}` |
| listing pages (note) | a page that lists resources (`LISTING_PAGES`: /browse/, grade, subject, tag and other term pages, the maths hub...) passes 85% of its HTML budget. A note, not a failure: these pages grow with every batch, so it comes early. `check_perf.py -v` lists the fullest | give the page a fixed size: a fixed number of cards, the rest loaded on demand and still reachable as plain links (see "Listing pages" below) |
| `_headers` | the year-long immutable caching of `/css/*`, `/js/*`, `/fonts/*`, `/icons/v/*`, the fingerprinted `/art/*`, `/eal/data/*`, `/browse/cards.*.json`, `/subjects/mathematics/tasks.*.json`, `/subjects/mathematics/shelf.*.json`, `/subjects/science/shelf.*.json`, or the HTML default with `stale-while-revalidate` is gone | restore it |

Exceptions go in `tools/check_perf_allow.yaml` (page glob, asset, reason); stale entries are reported. There are none:
`layouts/worksheets/**` moved to `asset.html` in December 2026, and `/js/worksheets/*` and the worksheet CSS are immutable again.

**How the CSS loads.** `layouts/partials/critical-css.html` bundles the site CSS into `/css/site.min.css?v=<hash>`
(a stable path, so a page cached from an older deploy never asks for a deleted file). On the main page types
(`layouts/partials/perf-type.html`: home, resource, pack, maths-hub, shelf-hub, shelf-topic, lab, blog, EAL unit, games index) it
inlines `assets/critical/<type>.css`
and loads the bundle and the page CSS without blocking the first paint; every other page links the bundle normally.
**After changing anything in `static/css/` that those pages use, or the markup at the top of those pages, run
`python3 tools/gen_critical_css.py`** (Playwright + Chrome; about 3 minutes; `gen_critical_css.py pack` for one type).
It builds with `hugo -e critical-gen`, opens sample pages at five screen sizes in light and dark, and keeps the rules
that style anything visible before scrolling (hidden elements only where they would show above the fold, @font-face
only for families those rules use). To check it by eye, block `/css/` in the browser's network panel:
the top of the page must look the same.

**Listing pages.** Pages that list resources must not grow with the library. `/browse/` (`layouts/browse/list.html`,
a section so Hugo can paginate it) renders 48 cards per page (`/browse/page/2/` ...), each filter name is a link to its
collection page, and `static/js/browse.js` runs filters and search over every resource from a compact, fingerprinted
JSON index (`layouts/partials/browse/index.html`, fetched on first use). Server and script build the same card
(`partials/browse/card.html` and `card()` in browse.js: change both together). Grade pages show 4 flagship cards and 6
rows per type for each subject; "Show all" loads the rest from the same index (without JavaScript it opens the
subject page). The maths hub renders 24 task cards and 12 + 12 in "Start here"; the rest come from
`partials/maths/index.html`, and the topic pages list every task. `check_built.py` (rule 20) checks that every
resource in the browse index is linked from some `/browse/` page and that the JSON files load.

**Fonts.** Fraunces is the fontsource "soft" file instanced at SOFT=0 with `fonttools varLib.instancer` (40% smaller,
same outlines). `fonts.css` also defines metric-matched fallbacks (`Fraunces Fallback`, `Atkinson Fallback`, limited
to the web fonts' own characters) so text does not jump when the web fonts arrive; `Caveat Fallback` (Arial at
76.5%) follows `'Caveat'` in every stack, so add it to any new one. Caveat ships as two unicode-range subsets
(`python3 tools/gen_caveat.py`: basic Latin plus common punctuation, and the accented letters, fetched only when a page
uses one). Atkinson 400 and Fraunces are preloaded everywhere, the Caveat core subset only on page types whose first
screen shows it (`layouts/partials/font-preload-hand.html`).

**HTML** is minified on every build (`[minify] minifyOutput` in `hugo.toml`, whitespace runs collapsed, never removed).


## EAL sentence frames (`data/eal/frames.yaml`)

`/eal/sentence-frames/`, the panel partial `layouts/partials/eal/frames-for.html` (shortcode `eal-frames`) and the
Word sets in `static/downloads/eal/` all read `data/eal/frames.yaml`.

- `python3 tools/check_eal.py -v` validates it (with the word banks), using the rules in `tools/check_eal_frames.py`: every command term has an IB-style meaning (15 words max),
  criteria tags (science/maths, A to D) and three tiers (2-4 frames with `___`, 2-4 starters, 6-10 words); the
  required command terms and genres exist; activities are valid; model URLs are real pages; no em-dashes or American
  spellings; no YAML keys Hugo reads as booleans (`n`, `on`...: a tier key once named `n` rendered as 0).
- `python3 tools/gen_eal_frames.py` rebuilds the Word sets after any change to the data; `--check` (CI) fails when
  they are stale. Self-tests: `python3 tests/check_eal_frames.test.py`.
## EAL word support (`eal_unit`, layouts/partials/eal/)

A page opts in with front matter `eal_unit: <unit-id>` (or `eal_units: [ids]`, ids from `data/eal/units.yaml`). Its layout then
shows the Language support panel (`partials/eal/support-panel.html`: key-word chips, the home-language switch
`partials/eal/lang-switch.html`, word mat, sentence frames) and `partials/eal/glossary.html` underlines the first use of each
unit word in the main content (`static/js/eal-tips.js`; word details and pictures are one cached JSON file per unit under
`/eal/data/`, fetched on the first tooltip). The home language (`localStorage ll-eal-lang`, `window.LLEal`) lives in
`static/js/eal-lang.js`. A unit without `data/eal/terms/<id>.yaml` renders nothing, and pages without `eal_unit` load nothing.

- content_lint `fm-eal`: misspelt keys (`eal-unit`, `ealUnits`), a list in `eal_unit`, a non-list `eal_units`, non-kebab ids,
  and (when `data/eal/units.yaml` exists) unknown unit ids.
- check_built rule 22: pages with unit data render the panel (switch with Off + 4 languages, aria-pressed, lang attributes),
  a glossary JSON that parses (scope, `id|term|forms` entries including every chip) and a built word-details file holding
  every listed id; other pages carry no glossary or tooltip script. Self-tests: `python3 tests/eal_tooltips.test.py`,
  `node tests/eal-lang.test.js`.

## Art: ink icons, not emoji (`tools/check_art.py`)

The site has one illustration language, "ink + wash" (`docs/art-direction.md`, gallery at `/review/art/`).
Icons come via `{{ partial "icon.html" "flask" }}` (or `partial "icon-href.html"` for a bare `<use href>`): the
menu's icons from `/icons/v/core.svg`, every other icon from its own `/icons/v/<id>.svg`, content-versioned and cached
for a year; `static/icons/ink.svg` (all icons) is only for scripts, and check_art fails a layout that links it; spot illustrations via
`{{ partial "art.html" (dict "name" "geometry" "page" .) }}`. Both are generated by `python3 tools/gen_ink.py` from
`art/icons/*.py` and `art/spots/*.py`: never edit the outputs by hand (CI fails when they are stale).

**Emoji rule.** No emoji as an icon in nav menus, hubs, cards or buttons. The check counts emoji characters per file
in `layouts/` and in the `icon` fields of `hugo.toml` and `data/*.yaml`; counts may only go down
(`tools/check_art_baseline.yaml`). Replace an emoji with an ink icon, then run
`python3 tools/check_art.py --update-baseline` and commit the baseline (it refuses to raise a count). Allowed and not
counted: emoji in content prose (`content/**/*.md`), the EAL and home-language features (`layouts/partials/eal*`,
`layouts/eal/`, `data/eal/`), and the emoji -> id map inside `layouts/partials/icon.html`. Need an icon that does not
exist? Add it to `art/icons/` (three steps in `docs/art-direction.md`), never an emoji.
