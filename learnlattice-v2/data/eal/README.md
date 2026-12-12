# EAL word banks (`data/eal/`)

The data behind the EAL support pages (`/eal/` and `/eal/<unit-id>/`): one bilingual visual dictionary per unit,
with simple English definitions, a classroom example sentence and the headword in Chinese (Simplified and
Traditional), Korean and Japanese. English stays the main language: pages show home-language words only when
the student turns them on (localStorage key `ll-eal-lang`).

Check it with `python3 tools/check_eal.py -v` (CI runs it, and `python3 tests/check_eal.test.py`).

```
data/eal/
  units.yaml               the list of units (order = order on the hub)
  terms/<unit-id>.yaml     25 to 35 words for that unit
layouts/partials/eal/pics/<picture>.html   one 64x64 SVG picture per word (a few shared)
tools/gen_eal_pics.py      draws those pictures (edit there, then rerun)
```

In templates: `site.Data.eal.units`, and `index site.Data.eal.terms "separating-mixtures"` (unit ids have
hyphens, so use `index`). This README is skipped by Hugo via `ignoreFiles` in `hugo.toml`
(Hugo cannot load `.md` as data). A picture: `{{ partial (printf "eal/pics/%s.html" .picture) . }}`.

## `units.yaml`

```yaml
- id: separating-mixtures       # kebab-case; page is /eal/<id>/; words are in terms/<id>.yaml
  title: Separating Mixtures
  subject: Science              # Science | Mathematics
  grades: [6, 7]
  colour: "#1D9E75"             # unit accent colour, #RRGGBB
  icon: funnel                  # an ink icon id (static/icons/v/<id>.svg; see /review/art/#icons), not an emoji
  summary: "One plain-English sentence."
  big_idea: "One sentence big idea in simple English."
  links:                        # real pages that use these words; each url must resolve to a content file
    - { label: "Separating mixtures lab", url: "/labs/separating-mixtures/" }
```

All keys are required and no others are allowed.

## `terms/<unit-id>.yaml`

```yaml
- id: filtration                # kebab-case, unique across ALL units (if a headword is needed twice, give it
                                #   a different id, e.g. variable / variable-algebra)
  term: filtration              # the English headword as students meet it
  pos: noun                     # noun | verb | adjective | adverb | phrase
  tier: 3                       # see "Tiers" below
  def: "A way to separate an insoluble solid from a liquid using a filter."   # 15 words or fewer, CEFR A2-B1
  example: "We used filtration to remove the sand from the salty water."      # must contain the headword
  family: [filter, filtering]   # optional: related forms
  confusion: "Filtration does not remove dissolved salt."                     # optional: a real, common mix-up
  picture: filter-funnel        # layouts/partials/eal/pics/filter-funnel.html must exist
  zh_hans: "过滤"               # mainland China school term
  zh_hant: "過濾"               # Taiwan / Hong Kong school term
  ko: "여과"                    # South Korean school term
  ja: "ろ過"                    # Japanese school term
  note: "Optional: why a translation was chosen, or the regional alternative."
  review: true                  # stays true until a native-speaking teacher has checked the translations
```

Required: `id term pos tier def example picture zh_hans zh_hant ko ja review`. Optional: `family confusion note`.
Any other key is an error (so a typo cannot hide data).

### Tiers

| tier | what | examples |
|---|---|---|
| 3 | technical subject word, only met in this subject | residue, filtrate, chloroplast, coefficient |
| 2 | everyday word with a special subject meaning (the classic EAL trap: put the everyday meaning in `confusion`) | solution, property, mean, expand, term, product |
| 1 | general academic or command word the unit needs | describe, compare, explain, estimate, show |

Every unit needs all three tiers. MYP command terms are tier 1; say so in `note:`.

### Writing definitions and examples

- 15 words or fewer, short common words, present tense, British spelling, no em-dashes.
- Accurate science and maths: simple is fine, wrong is not (e.g. "evaporate" happens at the surface, below the boiling point too).
- The example sentence is something a student would say or read in this unit's lab, task or worksheet, using the site's
  own numbers and materials where possible (iron, sand and salt; potato cylinders; 3(x + 5)).
- Maths uses the true minus sign (−) and × as on the site.

### Translations

- Headword only. Never translate the definition or example sentence (these must stay English, and machine
  translation of sentences is not allowed).
- Use the word in that country's middle-school textbooks, not a dictionary gloss. Where mainland and Taiwan differ,
  give each its own (方程 / 方程式, 细胞器 / 胞器, 线粒体 / 粒線體). Where there is no single school word, give the
  usual classroom wording and explain in `note:`.
- No romanisation or Latin letters (the checker rejects them); put alternatives in `note:` instead.
- The checker also catches common script mix-ups (a traditional character in `zh_hans` or a simplified one in
  `zh_hant`), but it is not a translation check: `review: true` until a person has checked.

## Pictures (`layouts/partials/eal/pics/<picture>.html`)

One inline SVG per file: `viewBox="0 0 64 64"`, class `eal-pic`, `aria-hidden="true"` (the word next to it is the
label), flat shapes, 2.5 px rounded outlines in `currentColor` (so they follow the text colour in light and dark
mode) and a few bright mid-tone fills from the palette in `tools/gen_eal_pics.py`. Two pictures (`function`,
`value`) punch a hole with `var(--eal-pic-bg, #fff)`: set `--eal-pic-bg` to the card background on dark cards.
Size with CSS (`.eal-pic { width: 48px; height: 48px }`); the width/height attributes are only a no-CSS fallback.

Abstract words may share a picture. No scripts, event handlers or external links (checked).

To add or change a picture, edit `P["<name>"]` in `tools/gen_eal_pics.py` and run it. A hand-drawn partial that
is not in the generator is fine too: the generator leaves it alone.

## Adding a unit

1. Add the unit to `units.yaml` (links must be real pages).
2. Read those pages and list the words they actually use; pick 25 to 35 across the three tiers.
3. Write `terms/<unit-id>.yaml`, draw any new pictures, run `python3 tools/check_eal.py -v`.
4. Ask a native-speaking colleague to check each language; leave `review: true` until they have.

## EAL versions of the Word packs

A resource page with `pack_docx` and `eal_unit` (or `eal_units`) also gets `static/downloads/packs/<slug>-eal.docx`
from `tools/gen_eal_packs.py` (run `python3 tools/gen_packs.py`, which builds both). Same task, word for word, plus:
key words of the student sheet as picture cards with a "My language" box, key words in bold where they first appear,
larger type, a "Sentence help" box (tier 1 frames from `frames.yaml`, chosen by each Part's criterion and command
terms) and a "Show it without writing" box where the genre has a sort or order activity, and the four translations in
a teacher appendix. Its hash covers this folder's unit data, frames and pictures: `tools/check_packs.py` fails when it
is stale, so rerun `python3 tools/gen_packs.py` after changing a word list that a pack page uses.
