# The flagship standard: what "done" looks like for each kind of page

This is the brief for anyone upgrading a page. It is drawn from what the best pages already contain
(`the-mobile-phone-plan-problem`, `the-pendulum-clock-challenge`, `stretching-a-spring-criterion-c`,
`btc-the-locker-problem`, `three-act-the-folding-paper`, the `understand-*` explainers, `cell-explorer-game`,
the virtual labs and the worksheet generators). `tools/page_score.py` scores every live page against the
checklist for its type and `/review/` shows the gap (see the end of this file).

**Score bands:** flagship 85+, strong 65–84, partial 40–64, template under 40.

## Rules for every page

- **Write for a busy teacher and a 12-year-old.** British spelling, no em dashes (use a colon or a comma), no drafting text.
- **Front matter first.** `seo_title` (75 characters or fewer, it overrides `<title>`) and `seo_description`
  (110–200 characters: what students do, then what the teacher gets). Maths titles follow `fm-maths-title`.
- **Every number is pinned.** Any worked answer, total or data value a student could check goes into
  `data/maths_checks/<you>.yaml` (3+ pins per page with numbers). `check_maths.py` and `check_packs.py` then
  protect the page and its Word pack.
- **Every internal link resolves** (no retired URLs, no redirect sources). Link the next step: a lab, a generator, an explainer.
- **Specific, never template.** Misconceptions, differentiation and sample answers are about *this* task
  (content_lint `generic-differentiated`, `repeated-myth`, `template-text` catch filler).
- **Upgraded pages go to the owner.** Add `owner_review: true` (and `review_notes:` for anything to double-check)
  so the page joins the `/review/` queue.
- **Colourful and visual.** Each type below names its picture. A page with no picture is not finished.

## 1. Assessment and investigation tasks (`task`)

Summative Task, Investigation, Investigation Pack, Criterion B Pack, Lab Activity, case studies. Template:
`the-mobile-phone-plan-problem.md` (maths), `stretching-a-spring-criterion-c.md` (science).

| Part | What excellent looks like |
|---|---|
| `summary_card` | `visual` (a `layouts/partials/pack-visuals/<name>.html` diagram drawn from the task's own numbers), exactly 3 "what students do" steps, `level_top` (one line on a 7–8 response) |
| Teacher kit (front matter) | `warmup`, 3+ `teacher_moves`, 3+ `misconceptions` (myth, why, truth), `listen_for` at 3–4 / 5–6 / 7–8, `self_check`, `sentence_starters`, `exit_ticket`, 3 `quick_check` (recall, apply, extend), `differentiated` (approaching, meeting, exceeding), `timeline`, `parent_summary`, `journal_prompts` |
| `## The Hook` | a story, picture or question that makes "it depends" land before any method |
| `## Why This Task Works` | 3–5 sentences: the maths or science, the criterion, why the context is real |
| `## Student Task Sheet` | the situation and data, then `### Part A:` ... `### Part E:` (one strand each, a stretch part last) |
| `## Task-Specific Rubric` | MYP bands 0, 1–2, 3–4, 5–6, 7–8 with the IB descriptor **and** an "In this task, that looks like..." column |
| `## Marking Guide` | worked answers per part (strand), "Finding the level", then `### Sample response at level 3–4`, `5–6`, `7–8`, each annotated: why it is that level and what would lift it |
| `## Teaching Notes` | timings, what to watch for, safety (science), the virtual lab (`lab: "/labs/<slug>/"`) when one fits |
| Word pack | `pack_docx: /downloads/packs/<slug>.docx` built by `python3 tools/gen_packs.py <slug>` (student sheet, answers, rubric, notes) |
| Depth | 2,500+ words; maths pins 3+ |

## 2. Thinking tasks (`thinking`)

Building Thinking Classrooms problems. Template: `btc-the-locker-problem.md`.
Same summary card, visual, teacher kit and Word pack as tasks, plus: `## The Hook`, `## Why This Task Works`,
`## Student Task Sheet` with a low floor (`### Part A` with small cases) rising to a high ceiling (a generalisation
and an extension), `## Answers and Marking Guide` (part by part, criterion strand named), `## Teaching Notes`
(hint ladder: the nudge you give, in order, without giving the pattern away), `## Assessment Alignment`.
No rubric or samples needed. 1,500+ words; the pattern and its answers pinned.

## 3. Three-act tasks (`three-act`)

Template: `three-act-the-folding-paper.md`. `## Act 1: The Hook` (the picture or clip and the one question;
ask for a guess too high and too low), `## Act 2` (what students ask for and the information you then give),
`## Act 3: The Reveal` (the answer, shown), `## Student Task Sheet`, `## Answers and Marking Guide`,
`## The Sequel` (a harder follow-up), `## Teaching Notes`. Summary card with a visual of the situation, teacher kit,
Word pack, pinned answers, 1,500+ words.

## 4. Games (`game`)

No Word pack and no rubric: the game is the product. Template: `cell-explorer-game.md`.
- `game_url` points at a working file in `static/games/` (the page embeds it).
- `## How to Use This Game`: modes, controls, how long a round takes, whether it works on phones.
- `## A 20-Minute Lesson With ...`: before (a prediction), during (what to notice), after (a short written task).
- What it covers: `## ... in This Game` (the questions, organelles, ideas or vocabulary), with the question count.
- `misconceptions` it targets (front matter), plus `warmup`, `exit_ticket` and `differentiated`.
- `## MYP Connection` (criterion and key concept) and `## What to Do Next` with 2+ links to a task, lab or explainer.
- 400+ words of teacher guide; seo title and description.

## 5. Explainers (`explainer`)

Template: `understand-index-laws.md`, `understand-scatter-graphs.md`. No Word pack: the page is for students.
- `## The hook`: a real puzzle the idea solves.
- `## See it: ...`: a visual summary card from `{{< explainer-visual visual="..." >}}` (or another visual shortcode)
  that shows the idea in one picture.
- `## Key words`: 3–6 terms in student language.
- `## Worked examples`: 3+ (`xe-ex` blocks), easy to hard, each with steps and a "check with a number".
- `## Common mistakes and why they happen`: 3+, each the wrong answer, why it feels right, and the fix.
- `## Self-check`: 4–5 questions with hidden answers (`<details>`), each with its own check.
- `## Practise and go further`: 3+ cards: next idea, a task that uses it, the worksheet generator.
- `warmup` and `teacher_moves` for teachers; every example pinned; 1,200+ words.

## 6. Exemplars (`exemplar`)

The same task answered at three levels, for moderation and for students to mark. Template to build towards:
`criterion-b-exemplar-number-patterns.md`.
`## The Task` (the full prompt), `## Assessment Criteria` (the bands, clarified for this task), three responses
(`## Student Response A: Achievement Level 3–4`, `B: 5–6`, `C: 7–8`) each followed by an annotation (why this level,
what would move it up), `## Using This Exemplar` (before the task, after it, for moderation, EAL note).
Visual: a summary card or a `level-ladder` / `exemplar-viewer` shortcode. Teacher kit; Word pack (the three
responses unmarked for students, the annotations for teachers); 1,500+ words; numbers pinned.

## 7. IDUs (`idu`)

Interdisciplinary units, maths with a science. Tagged with both subjects.
`## Overview: Why This Works as an IDU` (the shared question and each subject's objective), `## Unit Structure`
(`### Lesson 1` ... with timings), `## Student Task Sheet`, `## Assessment` (each subject's criterion with a
task-specific rubric table), `## Materials`, `## EAL Scaffolds`, 3+ links to the tasks, labs and explainers it draws on.
Summary card and visual, teacher kit, Word pack, 2,000+ words, data pinned.

## 8. Virtual labs (`lab`, `content/labs/`)

The page is mostly data; excellence is completeness of the data around the model:
`question`, `variables` (independent, dependent, controlled), 3+ `steps` (the last an extension), `safety`,
`criteria`, `grades`, `worksheet` (table columns and graph axes); the model `static/js/labs/<lab>.js`;
a slide deck entry in `data/lab_decks.yaml` (hook, big idea, 3 key words, myth and truth, expected results,
real world); `data/lab_extras/<lab>.yaml` with sample results (4+ rows) and look-fors, and differentiation
(support, challenge, EAL words with icons); a marked task (`assessments:` or a task page with `lab:` naming it)
and 1+ `lessons`. `seo_title` 75 characters or fewer.

## 9. Worksheet generators (`generator`, `content/worksheets/`)

No Word pack: the generator prints its own sheets. A live entry in `data/worksheets.yaml` with three levels;
`static/js/worksheets/<skill>.js`; an online twin (`online_url`); `## Worked examples` with 3+ `### Example`
(bronze, silver, gold); 3+ common mistakes, each with the check that catches it; `curriculum` (MYP, GCSE,
Common Core); 4+ `related` links (unit, explainer, next skill); Pinterest pins (`static/img/pins/<skill>-1.png`,
`-2.png`); the worked examples pinned (`data/maths_checks/ws-<skill>.yaml`); its own test file; a one-line `promise`.

## 10. Blog guides (`blog`)

Template: `myp-math-criterion-b-complete-guide.md`. `seo_title` and `seo_description`; 1,200+ words in 4+ `##`
sections; a visual (an interactive shortcode such as `pattern-builder` or `exemplar-viewer`, a diagram or a figure);
5+ links into the site's tasks, labs, explainers or generators (the guide's job is to send teachers to them);
`## Frequently Asked Questions` with 3+ `### ...?` questions; `author` and `reading_time`.

## Scoring and the /review/ page

```
python3 tools/page_score.py                 # every live page, lowest first, plus counts per type and band
python3 tools/page_score.py --type thinking --below 60
python3 tools/page_score.py --page resources/<slug>   # every check, passed and missing
python3 tools/page_score.py --write         # after upgrading pages: refresh data/page_scores.yaml
```

Each check above has a weight in `CHECKS` in `tools/page_score.py`; checks that do not apply (maths pins on a page
with no numbers, a lab link on a maths page) are left out, so 100 means "everything this type needs".
`/review/` (Flagship gap section) shows the counts per type by band, the most common gaps and the 30 lowest pages.
Change this standard and the checks together.
