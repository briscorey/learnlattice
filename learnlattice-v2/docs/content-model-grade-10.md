# Grade 10 content model

The front-matter fields that Grade 10 (MYP Year 5) resources carry from day one. Every field is optional on
Grades 6 to 9, and nothing renders unless a page sets it, so existing pages are unchanged. These are the
"Decisions to lock in now" from the Grade 10 expansion report.

| Field | Where it is defined | Expected on Grade 10 | Renders |
|---|---|---|---|
| `criteria_framework` | `data/criteria_frameworks.yaml` | yes (write `myp-2014`) | criteria chips, labels, JSON-LD |
| `criteria` / `criterion` | same registry | assessment resources | as today |
| Year 5 strands (`year5:`) | `data/criteria.yaml`, `data/rubric_cards.yaml` | automatic | rubric cards |
| `alignment` | `data/alignment.yaml` | where it genuinely fits | "Also fits" row, JSON-LD |
| `tier` | `data/content_model.yaml` | **required** on Grade 10 maths | "Course" badge, browse item `tier` |
| `myp_sciences_course` | `data/content_model.yaml` | integrated science | "Course" badge, browse item `course` |
| `resource_types: ["Exam Practice"]` + `exam_practice:` | `data/content_model.yaml` | exam-style practice | "Exam style" row |
| `checked` | `data/content_model.yaml` | **every** Grade 10 resource | quiet "Checked" row |

## A full example

```yaml
---
title: "Quadratic Functions Exam Practice (Grade 10, Extended)"
subjects: ["Mathematics"]
year_levels: ["Grade 10"]
resource_types: ["Exam Practice"]
tags: ["Algebra", "Criterion A", "Criterion D"]
tier: "extended"
criteria_framework: "myp-2014"
exam_practice:
  subject: "Mathematics Extended"
  criteria: ["A", "D"]
  format: "on-screen"
  task_style: "extended response"
  duration: "2 hours"
  session: "May"
alignment:
  - label: "IGCSE"
    value: "Cambridge IGCSE Mathematics (0580), Extended"
    codes: ["E2.11", "E2.13"]
    syllabus_years: "2025–2027"
  - label: "GCSE"
    value: "GCSE Mathematics, Higher tier"
checked: 2027-01-15
---
```

A Grade 10 integrated science lab task:

```yaml
subjects: ["Science"]
year_levels: ["Grade 10"]
myp_sciences_course: "integrated"
criteria_framework: "myp-2014"
tags: ["Criterion B", "Criterion C"]
checked: 2027-02-01
```

## 1. Criteria framework

`criteria_framework` names the set of criteria the page's `criteria`, `criterion`, `exam_practice.criteria` and
"Criterion X" tags belong to. Missing means the registry `default`, `myp-2014` (A to D, 0–8 each, names per
subject). `myp-enhanced` holds the three reported Enhanced MYP criteria (Knowing and understanding, Investigating,
Exploring beyond the classroom) as placeholders: `status: reported`, slug keys (`knowing`, `investigating`,
`beyond`) because no letters are published, and no mark ranges. Do not tag live pages `myp-enhanced` until the IB
publishes the guides (reported for Feb 2028); then fill in the entry and re-tag.

Read it only through these partials (`layouts/partials/criteria/`):

- `criteria/framework.html .` returns the registry entry plus `.key`.
- `criteria/of.html .` (or `(dict "page" . "subject" "math")`) returns `{framework, label, status, subject, keys, items}`
  with the page's criteria from every source, in framework order. Unknown keys are dropped.
- `criteria/label.html (dict "page" . "sep" " and ")` returns "MYP Criteria B and C" for `myp-2014` (exactly the
  old lab chip) and "MYP criteria: Investigating" for other frameworks. Used by `labs/single.html`.
- `seo/criteria-jsonld.html .` returns framework-aware AlignmentObjects (`assesses`); for `myp-2014` these match
  what the resource JSON-LD builds from "Criterion X" tags today.

`visual/level-ladder.html` accepts an optional `"page"`: a page on a framework other than the one
`data/criteria.yaml` holds (its `framework:` key) gets no A to D ladder. The `level-ladder` shortcode passes it.

## 2. Year 5 rubric wording

`data/criteria.yaml` (maths and sciences) and `data/rubric_cards.yaml` (maths) are Year 3 wording with the Year 5
command terms in brackets. Each criterion now also has:

```yaml
    year5:
      strands:
        - "Prove the rule, or test it on new cases and explain why it must always hold"
```

These are LearnLattice's own student-friendly paraphrases, **not IB wording** (same rule as the band labels).
Strand counts match Year 3 (maths A 3, B 3, C 5, D 5; sciences A 3, B 4, C 5, D 4).
`tests/content_model_g10.test.py` checks the counts and that no Year 5 strand repeats a Year 3 one.

`criteria/myp-year.html .` returns 5 when the page's grades (`grades/of.html`) are only `[10]`, or when the page
sets `rubric_year: 5`; 3 otherwise (Grade 9-only and mixed 9–10 pages keep today's wording).
`criteria/strands.html (dict "page" . "entry" $criterion)` returns `{year, strands}`. `assessment/rubric-card.html`
uses it and adds "in MYP Year 5" to the strands heading for Year 5. Band descriptors stay Year 3 for now; add
`year5.bands` later in the same block if Grade 10 cards need them.

`tools/gen_criteria_js.py` copies named keys only, so the Self-Assessment Explorer is unchanged.

## 3. Curriculum alignment

```yaml
alignment:
  - label: "IGCSE"        # MYP | IGCSE | GCSE | KS3 | KS4 | NGSS | Common Core | IB DP prep (data/alignment.yaml)
    value: "Cambridge IGCSE Mathematics (0580)"
    codes: ["E2.5"]       # optional
    syllabus_years: "2025–2027"   # optional: the exam years the codes were checked against
```

This generalises the worksheet `curriculum: [{label, value}]` field (worksheets keep theirs). At a Glance shows
"Also fits: IGCSE, GCSE" (MYP entries are left out, since every page is MYP; values and codes are in the tooltip).
`seo/alignment-jsonld.html .` returns one AlignmentObject per known entry (`teaches`, `educationalFramework` from
the label list, `targetName` = value, `targetDescription` = codes and syllabus years). Unknown labels are skipped.

**For the seo.html owner:** include both partials at the end of the resource `"educationalAlignment"` array in
`layouts/partials/seo.html`, after the `{{- range .Params.tags }}...{{- end }}{{ end }}` loop and before the
closing `],` (about line 320):

```
    {{- range partial "seo/alignment-jsonld.html" . }},
    {{ . | jsonify | safeJS }}{{ end }}
```

and, when `criteria_framework` is not `myp-2014`, replace the "Criterion X" tag loop with
`{{ range partial "seo/criteria-jsonld.html" . }}, {{ . | jsonify | safeJS }}{{ end }}`. The lab JSON-LD
(about line 134) can take the alignment include the same way, after its `{{ range .Params.criteria }}` loop.

## 4. Maths tier and science course

- `tier: "standard" | "extended"` (lowercase; `content_lint` already validates `TIERS`). Required on Grade 10 maths.
  Title convention: "(Grade 10, Extended)".
- `myp_sciences_course: "integrated" | "biology" | "chemistry" | "physics"`. Discipline work also keeps the
  discipline plus "Science" in `subjects`; integrated work carries "Science" with `myp_sciences_course: integrated`.

Both render as a small "Course" badge in At a Glance (`partials/resources/glance-g10.html`) and add `tier` /
`course` (the display label) to the dict from `partials/browse/item.html`, only when set. The browse JSON index
lists its fields explicitly, so exposing a tier filter there needs a field in `layouts/index.json` and `static/js/find.js`.

## 5. Exam practice

New resource type `"Exam Practice"` (icon `stopwatch`), listed in `data/content_model.yaml` and the CMS
(`static/admin/config.yml`). The structured block:

```yaml
exam_practice:
  subject: "Mathematics Extended"   # Mathematics Standard | Mathematics Extended | Biology | Chemistry | Physics | Sciences
  criteria: ["A", "D"]              # keys from the page's criteria framework
  format: "on-screen"               # on-screen | paper | either
  task_style: "extended response"   # short response | extended response | investigation | data analysis | mixed
  duration: "2 hours"
  session: "May"                    # May | November
```

`subject`, `criteria` and `format` are required on Exam Practice pages. At a Glance shows "Exam style: May session,
2 hours". The hub URL is reserved as `/exam-practice/` (copy: "MYP eAssessment-style practice"; keep "eAssessment"
out of titles and the URL). No hub page until there is content.

## 6. Checked date

`checked: 2027-01-15` (YYYY-MM-DD): the date a person last checked the page against its criteria framework,
syllabus codes and facts. Expected on every Grade 10 resource, and the date to compare against at the 2028 review.
Shown quietly (muted) as "Checked 15 Jan 2027" in At a Glance.

## Still to wire (files owned elsewhere)

- `tools/content_lint.py`: add `"Exam Practice"` to `MATHS_TYPES` (line ~210); new rules: `criteria_framework` is a
  key of `data/criteria_frameworks.yaml` and not `status: reported` on live pages; criteria letters belong to it;
  `alignment[].label` is in `data/alignment.yaml`; `exam_practice` has the required keys and allowed values;
  `checked` is a YYYY-MM-DD date and present on Grade 10 resources; `tier` required on Grade 10 maths.
- `layouts/partials/maths/info.html` (type list, line 16), `maths/card.html` (icons dict: `"Exam Practice" "stopwatch"`),
  `maths/browser.html` (types list, line 7), `static/js/search.js` (type icon map, line 22),
  `layouts/year-levels/term.html` (type map) and `tools/page_score.py` (`TYPE_OF_RESOURCE`) list resource types.
- `layouts/index.json`: criteria keywords could use `criteria/of.html`; `seo.html` as above.
