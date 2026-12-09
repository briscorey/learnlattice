# Merge and retire audit: non-flagship resource pages (December 2026)

Status: **partly applied**. The owner approved the five high-confidence merges (M1 to M5) and the geometry sequence fix; they were applied on 2026-12-09 (see "Applied 2026-12-09" below). The medium-confidence merges (M6 to M10) and the hidden-shell retirements (section 6) are still proposals and have **not** been applied.

## Applied 2026-12-09

**Merges (source file deleted, 301 added to `static/_redirects`, maths_checks pins moved to the target):**

- **M1** `moon-journal` → `grade-6-moon-journal-investigation`. Carried over: the journal table with "direction of bright side" and "position in sky" columns; the Northern/Southern Hemisphere left-right note; the lamp, ball and head model (placed after the observations, with a teaching note saying so); the "month comes from Moon" note; "start at new Moon, switch to the morning sky after full Moon" tips. Updated `content/labs/moon-phases.md` (`lessons:`). Pin moved in `data/maths_checks/s2.yaml`.
- **M2** `the-rock-story` → `grade-6-rock-detectives-investigation`. Carried over: Part D "Write the Rock's Story" (rock biography through at least three rock-cycle stages, with an EAL note); the scratch-test safety lines (scratch away from your body, handle the nail point carefully, never taste or lick rocks); the "label the rocks with letters, do not name the types" tip. Pin moved in `s2.yaml`.
- **M3** `the-earthquake-detective` → `grade-7-earths-dynamic-crust-companion-investigation-pack`. Carried over: the grid-map practice problem as a second data set (stations (420, 560), (60, 400), (300, 80); answer (300, 400), using the rounded 8 km per second rule) and the "why three stations" and GPS trilateration extension. Updated the in-body links in `earth-science-review-g6.md` and in the target's overview. Pins moved in `s2.yaml`.
- **M4** `investigating-angle-sums-in-polygons` → `criterion-b-assessment-geometric-investigation`. Carried over: Phase 4 as extension question (g) (each interior angle of a regular polygon, and why regular pentagons do not tile), with its answer in the marking guide; Word pack regenerated. Updated `data/soi_examples.yaml` (m12 link), removed the `shell-thin` entry from `tools/content_lint_allow.yaml`, replaced the `c.yaml` pins with one pin on the carried-over extension.
- **M5** `how-big-is-the-solar-system-really` → `grade-6-solar-system-and-scale-companion-investigation-pack`. Carried over: the beach-ball scale (Sun 30 cm, 1 : 4,637,000,000) with the size-and-distance table and full answer key, as a second scale that shows planet sizes; the 2 cm marble Earth teaser; "most schools run out of space around Jupiter". To keep the search intent (about 380 impressions a quarter), the target's title is now "How Big Is the Solar System, Really? Pace Out a Scale Model (Grade 6)", its `seo_title` "How Big Is the Solar System, Really? Solar System Scale Model (Grade 6)", its description and `seo_description` open with "How big is the Solar System", and the new section heading is "How big is the Solar System with a beach-ball Sun?". Updated the in-body links in the target and in `understand-standard-form.md`. Pins moved in `s2.yaml`.

**Geometry sequence** (`content/sequences/_index.md`, "Angles and shape"): the step that taught the polygon rule is gone, and the assessed investigation now comes before every step that states the rule. New order: (1) `btc-area-vs-perimeter`, a low-floor shape investigation that practises the Criterion B habits without any angle rule; (2) `criterion-b-assessment-geometric-investigation`, the assessed pack where students discover the rule; (3) `grade-6-tessellation-explorer-investigation`, which consolidates the rule (interior angles of regular polygons, which ones tessellate); (4) `impossible-shapes-geometry-investigation`, formal proofs and the sphere. The tessellation and Impossible Shapes pages both state (n − 2) × 180°, so both now come after the assessment.

**Title protection (search traffic), outside the audit:** `which-fractions-terminate` is titled "Which Fractions Terminate? Terminating and Recurring Decimals (Grades 6–7)" (title and `seo_title`; the criterion is dropped from the title because the maths title rule caps titles at 75 characters, and Criterion B stays in the tags and `seo_description`). `density-and-floating-investigation` is titled "Density and Floating: The Sinking Orange Investigation (Grades 6–7)", `seo_title` "Density and Floating: The Sinking Orange (Sink or Float Lab) | Grades 6–7". Both pages' Word packs were regenerated, and new pins in `data/maths_checks/w1c.yaml` and `w1a.yaml` keep the search phrase at the start of both titles.

**Not applied:** M6 to M10 and the six shell retirements. Their redirect lines in section 3 remain proposals.

## Scope and method

- **Pages audited:** the 160 resource pages in `content/resources/` that are not yet flagship (flagship = `summary_card` or `pack_docx` in front matter, 70 pages) and are not hidden shells. Type counts match the brief: Investigation Pack 50, Investigation 33, Thinking Task 14, Game 13, Exemplar 9, IDU 9, Explainer 8, Three-Act Task 6, Lab Activity 6, Summative Task 5, plus Criterion B Pack 3 and one each of Case Study, Fieldwork Study, Simulation Activity and Comparison Task.
- **The 6 hidden shells** (`shell: true`, `noindex: true`) are outside the 160 and are covered separately in section 6.
- **Compared against:** the 70 flagship pages, the 44 virtual labs (`content/labs/`, including their `lessons:` and `assessments:` lists), the explainers in `content/understand/` and the `understand-*` resources, the worksheet generator pages, the learning sequences (`content/sequences/`) and the blog guides.
- **How:** every page's front matter (type, grades, criteria, description) and section headings were read; overlapping pages were read in full and compared side by side. A word-vector similarity pass over all 230 live resource bodies was used as a cross-check so that no high-overlap pair was missed (every pair involving a non-flagship page with a similarity above 0.40 is discussed below, apart from explainers on different topics that share a template).
- **How merges and retirements are done on this site** (for whoever implements this):
  - *Merge:* move the unique content into the target, delete the source file, and add a `301` from the old URL to the target in `static/_redirects` (as in the "Final tidy" merges: `the-fizzing-tablet-race`, `the-quadrat-investigation`).
  - *Retire while keeping the file:* add the URL to `params.retired_urls` in `hugo.toml`, which removes it from every list, hub, related strip and lab panel (`resources-live.html`, `pages-of-type.html`, `lab-assess-tasks.html`, `related-resources.html`), and add a `301` (as for the retired maths games).
  - Update any `lessons:` / `assessments:` entries in labs, sequence steps and in-body links that point at a merged page, so nothing relies on the redirect.

## Guiding rule used

The site deliberately separates three roles for the same topic: a **lesson** (a hands-on practical or investigation, listed in a lab's `lessons:` or as an investigation step in a sequence), an **assessment** (a bank task or Criterion pack, often auto-linked to a lab via `lab:`) and an **exemplar** (annotated student work used for calibration). Several flagship bank tasks say so explicitly (for example "If students collect their own..." in the heart rate task). Two pages on the same practical that play different roles were therefore **kept**, even when they share data or a lab. Merges are proposed only where two pages play the **same role, for the same grades and criteria**, or where one page is a thin, older copy of the other.

## 1. Clusters and recommendations

### 1.1 Proposed merges (10)

**M1. Moon journal (Grade 6-7).** `moon-journal` → **MERGE into `grade-6-moon-journal-investigation`** (high).
Reason: the same 28 to 30-night observation journal for the same grades; both are listed in the Moon phases lab's `lessons:`. The Grade 6 page is the stronger one (tiered Criteria A, B and C tasks, answers, safety, lab link).
Carry over: the recording table columns "direction of bright side" and "position in sky"; the Northern/Southern Hemisphere left-right note; the lamp, ball and head model (to be done after the observations); the "month comes from Moon" note; "start at new Moon, switch to the morning sky after full Moon" tips.
Update: `content/labs/moon-phases.md` (`lessons:`).

**M2. Rock classification (Grade 6-7).** `the-rock-story` → **MERGE into `grade-6-rock-detectives-investigation`** (high).
Reason: `the-rock-story` is a 328-word version of the same unlabelled-rock sorting task; its Part A is even titled "Rock Detectives". The target has tiered criteria tasks and is listed in the crystals lab.
Carry over: Part C "Write the story" (a rock biography through three rock-cycle stages), which is a strong EAL and Criterion A writing task; the scratch-test safety note; the "label A to F, do not name the types" tip.
Update: no inbound links.

**M3. Locating an earthquake (Grade 7-8).** `the-earthquake-detective` → **MERGE into `grade-7-earths-dynamic-crust-companion-investigation-pack`** (high).
Reason: the target's Investigation 1 is the same S-P gap and three-circle method with the same wave speeds, plus real Pacific Northwest data and Criterion C questions. The thin page adds nothing that is not covered except a practice grid.
Carry over: the grid-map practice problem (stations at (420, 560), (60, 400), (300, 80); answer (300, 400)) as a second data set; the "why three stations" and GPS trilateration extension.
Update: in-body links in `earth-science-review-g6.md` and in the target itself.

**M4. Polygon angle sums (Grade 7-8).** `investigating-angle-sums-in-polygons` → **MERGE into `criterion-b-assessment-geometric-investigation`** (high).
Reason: 198 words, and the flagship is the same investigation (measure, triangulate, generalise to (n − 2) × 180°) with a rubric and annotated responses. Keeping both is also a teaching problem: the geometry sequence (`content/sequences/_index.md`) teaches the rule in this page and then sets the flagship, whose Teaching Notes say students "should not have been taught the polygon rule: the task assesses discovering it".
Carry over: Phase 4 (each interior angle of a regular polygon, and why regular pentagons do not tile) as an extension question.
Update: the geometry sequence step (replace with the tessellation investigation as the lead-in, or drop the step); `data/soi_examples.yaml`.

**M5. Solar System scale model (Grade 6-7).** `how-big-is-the-solar-system-really` → **MERGE into `grade-6-solar-system-and-scale-companion-investigation-pack`** (high).
Reason: the companion pack opens by saying it "turns the numbers in How Big Is the Solar System, Really? into a model students can walk through". Same activity, same grades; the companion has the criteria questions, answers and safety.
Carry over: the beach-ball scale (Sun 30 cm, 1 : 4,637,000,000) with the full size-and-distance answer key, as a second scale that also shows planet sizes (the 1 AU = 2 m scale cannot); "most schools run out of space around Jupiter". Consider using "How Big Is the Solar System, Really?" in the target's `seo_title`, as it is the better search phrase.
Update: in-body links in the target and in `understand-standard-form.md`.

**M6. Habitable zones (Grade 8-9).** `planetary-data-and-habitable-zones-investigation` → **MERGE into `is-there-life-on-other-planets`** (medium).
Reason: both use the 0.99 to 1.70 AU habitable zone, Venus/Earth/Mars and a Criterion D judgement on which exoplanets deserve attention; the target is the fuller page (1,238 words, misconceptions, real exoplanet data). Grade 9 only vs Grades 8-9.
Carry over: the √L scaling of the zone and the TRAPPIST-1 seven-planet table with answers (Part B), and the "which world deserves telescope time" decision (Part C) as the Criterion D task.
Update: `content/labs/planet-weight.md` (`lessons:`), `static/js/concept-graph-data.json`.
Keep separate: `can-you-find-a-planet` (models the transit method with a lamp and ball, Criteria B and C: a different skill).

**M7. Schoolyard quadrat survey (Grade 6).** `grade-6-habitats-investigation` → **MERGE into `grade-6-schoolyard-ecosystem-investigation`** (medium).
Reason: both are Grade 6, 1 m² schoolyard quadrats comparing shady, sheltered and sunny spots. The schoolyard page is the one the quadrats lab and the "5 investigations" blog link to and has tiered Criteria B, C and D tasks (including the car-park Criterion D argument).
Carry over: the three named micro-habitat sites (under a rock, base of a wall, sunny path), the abiotic "conditions" row (light, moisture, temperature, ground cover), the recording table and "replace rocks exactly as found".
Update: no inbound links.
Keep separate: `investigating-biodiversity-in-two-habitats` (Grades 6-8, designed fair comparison with Simpson's index: a step up) and `ecosystem-energy-and-biodiversity-study` (Grades 8-9, Criterion D).

**M8. Red cabbage indicator (Grade 6-8).** `the-colour-changing-cabbage` → **MERGE into `acids-bases-and-neutralisation-investigation`** (medium).
Reason: same three parts (household substances with an indicator, drop-by-drop neutralisation, build the pH scale). The target already uses red cabbage alongside universal indicator and litmus, has Criteria B and C, and is the URL Google still requests (see the old `acids-bases-neutralisation-investigation` redirect). Grade 6 loses a separate page, so add Grade 6 to the target and keep the kitchen version as a simpler route.
Carry over: how to make the cabbage indicator (teacher job, keeps a few days in the fridge); the 8-substance household table (milk, cola, toothpaste); the "make it exactly purple" challenge; the anthocyanin note; the corrosive-cleaner warning.
Update: `content/labs/neutralisation.md` (`lessons:`), `layouts/pages/students.html`.
Keep separate: `investigating-indicators-and-ph` (a planned Criterion B and C comparison of three natural indicators against known-pH standards; a different question).

**M9. Population growth and carrying capacity (Grade 8-9).** `the-population-crash` → **MERGE into `population-prediction-idu`** (medium).
Reason: both teach the J-curve, limiting factors, carrying capacity and the S-curve for the same grades. The IDU is the maths-and-ecology home for this idea and is linked from the Criterion D blog guide; the crash page has no inbound links.
Carry over: the St Matthew Island reindeer case (29 in 1944, about 6,000 in 1963, 42 in 1966) as the hook or a Criterion D case; the dice and lichen simulation with its teacher note; the overshoot and crash explanation. Keep Ecology in the target's subjects.
Risk: science teachers who filter Ecology, Grades 8-9, must still find it: check the IDU stays tagged Ecology.

**M10. Plant growth Criterion B task (Grade 6-7).** `criterion-b-assessment-plant-growth` → **MERGE into `seeds-after-the-flood`** (medium).
Reason: two Year 1 Criterion B design tasks on what plants need, both with three annotated responses, same grades. The flagship already has the rubric, virtual lab and Word pack. Upgrading the older page would produce a second flagship of the same kind.
Carry over: the claim "Plants only need water and sunlight" as an alternative context in the Teaching Notes, and the Criterion C follow-up paragraph.
Update: in-body links in `criterion-b-exemplar-plant-growth.md` and `content/blog/myp-science-criterion-b-complete-guide.md`.
Keep separate: `grade-6-seed-race-investigation` (the class practical listed in the germination lab's `lessons:`) and `criterion-b-exemplar-plant-growth` (a Criterion C exemplar on light, not a design task).

### 1.2 Overlapping clusters kept separate

| Cluster | Pages | Decision | Distinct value |
|---|---|---|---|
| Heart rate and exercise | `grade-6-body-systems-inquiry-companion-investigation-pack` vs flagship `exercise-and-heart-rate-criterion-c`; also `the-breathing-rate-mystery` (G7-8) | KEEP SEPARATE (medium) | The companion is the lab's `lessons:` practical where students collect their own pulse data (Criteria B and C); the flagship is a summative on given data. Breathing rate is a different measurement for older grades. |
| Osmosis | `grade-8-cells-and-life-processes-companion-investigation-pack` vs flagships `thirsty-cells-osmosis-challenge` (B) and `salt-in-the-fields-criterion-d` (D) | KEEP SEPARATE (medium) | Highest similarity in the audit (0.54), but the companion is the Criterion C processing practice (isotonic point from a graph) that the Criterion B flagship does not contain. |
| Pendulum | `the-pendulum-question` vs flagship `the-pendulum-clock-challenge` | KEEP SEPARATE (medium) | Guided three-experiment inquiry, listed as the pendulum lab's lesson; the flagship is a Criterion B design summative. Use them in different units or the summative loses its unfamiliarity. |
| Bouncing ball | `criterion-b-exemplar-bouncing-ball` (C exemplar), `energy-transfer-investigation` vs flagship `criterion-b-assessment-bouncing-ball` | KEEP SEPARATE (medium) | The exemplar is the annotated Criterion C follow-up the flagship points to; energy transfer is a concept investigation listed as a lesson. |
| Dissolving | `criterion-b-assessment-experimental-science` (B, G7-8), `criterion-c-exemplar-lab-report` (C exemplar, G8-9) vs flagship `dissolving-sugar-criterion-c` (C, G6-7) | KEEP SEPARATE (medium) | Different criteria or grades. |
| Electromagnets and circuits | `grade-7-electromagnetism-and-circuits-companion-lab`, `electricity-and-circuits-investigation` (G8-9), `grade-9-electric-principles-and-energy-companion-lab` vs flagships `the-scrapyard-electromagnet` (G8, B), `resistance-of-a-wire-criterion-c` | KEEP SEPARATE (medium) | Different grades and practicals (coil turns plus fault-finding at G7; series/parallel diagnosis at G8-9; I-V characteristics at G9). |
| Light | `grade-8-light-and-optical-systems-companion-lab` vs flagship `the-aquarium-window-refraction-challenge` | KEEP SEPARATE (medium) | The companion is mainly the law of reflection; refraction is only its extension. |
| Plate tectonics | `grade-8-plate-tectonic-theory-companion-investigation-pack`, `reading-rocks-earth-science-investigation`, `grade-7-earths-dynamic-crust-companion-investigation-pack`, `tectonic-puzzle-game` | KEEP SEPARATE (medium) | Grade 8 page is a focused spreading-rate calculation (Criterion C); Reading Rocks is the broad evidence investigation; the game is a separate format. |
| Food webs | `food-web-disruption-simulation` vs `the-invisible-thread-ecology-investigation`, `ecosystem-architect-game` | KEEP SEPARATE (medium) | The simulation is a hands-on rounds activity; Invisible Thread is the long systems-thinking investigation that mentions the same otter case. |
| Solar System scale (after M5) | `scaling-the-solar-system-idu` vs the Grade 6 companion pack and flagship `how-far-is-a-light-year` | KEEP SEPARATE (medium) | Maths-assessed IDU (proportional reasoning, Criteria B, C and D). When upgrading, give it a different scale or object so it does not repeat the companion's numbers. |
| Linear sequences (algebra unit) | `investigating-linear-growth-patterns`, `does-the-starting-number-matter`, `criterion-b-exemplar-number-patterns`, `criterion-b-assessment-number-patterns`, `summative-criterion-b-growing-garden-sequences` | KEEP SEPARATE (medium) | Each is a separate step in `sequences/algebra-unit.md` (investigation, follow-on, exemplar marking, dress rehearsal, summative). Different tasks with different rules (2n + 1, 2n − 1, 3n + 1, border tiles). |
| Probability | `investigating-probability-with-spinners` vs flagships `is-this-game-fair`, `is-this-die-cheating-probability-investigation`, `probability-lab-game` | KEEP SEPARATE (medium) | Separate steps in the probability sequence; spinners add sector-size reasoning. |
| Balances and simultaneous equations | `the-weighing-puzzle` (G7-8 hook) vs `investigating-simultaneous-equations-through-balances` (G8-9) | KEEP SEPARATE (medium) | Different grades and roles (algebra-unit hook vs a full investigation linked from the equations worksheets). |
| Compound interest | `grade-8-compound-interest-investigation` vs explainer `understand-compound-interest` and flagship `the-savings-goal-calculator` | KEEP SEPARATE (medium) | Lesson (discover the formula), explainer and Criterion D summative are three roles. |
| Disease modelling | `pandemic-math-modeling-disease-transmission` vs `idu-disease-detectives` | KEEP SEPARATE (medium) | SIR spreadsheet model vs a contact-tracing mystery unit. |
| Paper folding | `criterion-b-exemplar-geometric-growth` vs flagship `three-act-the-folding-paper` | KEEP SEPARATE (medium) | Criterion B exemplar vs Criterion D 3-Act. |
| Estimation | `three-act-the-coin-jar` vs flagship `how-many-grains-of-rice`, `estimating-crowd-sizes` | KEEP SEPARATE (medium) | Different contexts and criteria. |
| Shadows | `light-and-shadows-investigation` (G6-7) vs `the-shadow-stick` (G8-9) | KEEP SEPARATE (high) | Different grades; consecutive steps in the geometry sequence. |
| Inheritance and selection | `why-do-we-look-like-our-parents`, `adaptation-and-natural-selection-case-study`, `grade-7-ecosystems-and-evolution-companion-investigation-pack` vs flagships `pea-plant-ratios-criterion-c`, `superbugs-antibiotic-resistance-criterion-d` | KEEP SEPARATE (medium) | Different grades and activities (coin-flip model, peppered moth data, beak simulation). |
| Electrolysis | `grade-9-electrolysis-investigation` vs flagship `copper-plating-electrolysis-criterion-c` | KEEP SEPARATE (medium) | Splitting water vs copper plating. |
| Indicators | `investigating-indicators-and-ph` vs `acids-bases-and-neutralisation-investigation` | KEEP SEPARATE (medium) | See M8. |

### 1.3 Pages I was unsure about (low confidence, kept for now)

- `ecosystem-energy-and-biodiversity-study` (Fieldwork Study, G8-9): a generic outline whose three surveys overlap `investigating-biodiversity-in-two-habitats`, `the-invisible-thread-ecology-investigation` and `grade-8-human-impact-investigation`. Its distinct value is the Criterion D write-up and the energy-pyramid data, and the Criterion D blog guide links to it. Alternative: merge into `investigating-biodiversity-in-two-habitats` as a Grade 8-9 Criterion D extension.
- `cell-systems-and-microscopy-inquiry` (G7-8): an umbrella sequence whose Part A overlaps flagship `measuring-cells-microscope-criterion-c` (G6-7) and the onion and cheek cell blog post, and whose Part C points to the osmosis companion. Listed in the microscope lab's `lessons:`. Alternative: refocus it on Part B (specialised cells), which no other page covers.
- `criterion-b-assessment-data-investigation` and `criterion-b-assessment-statistical-claims` (both Criterion B, statistics, G8-9, annotated): different tasks (given dataset vs testing a newspaper claim with own data), both linked from `assessment/criterion-b.md`. A merge into one pack with two task options is possible but would make a long page.
- `earth-science-review-g6` and `forces-motion-review-g7`: revision quiz games. The equivalent `geometry-review-g6` was retired to its hub; `layouts/games/list.html` says science games stay, so they are kept.

### 1.4 Retirements

None of the 160 pages is recommended for outright retirement. Every page is in scope (MYP maths or science, Grades 6-9), the 13 game pages all have working game files, and the thin pages (under 300 words) are thin because of the old template, not because their task is superseded; where a newer page does supersede one, a merge with a 301 is proposed instead. Retirement is proposed only for the 6 hidden shells (section 6).

## 2. All 160 pages

Words = body words (front matter excluded). Grades from `year_levels`. Sorted by type, then slug. "keep-upgrade" includes the pages kept separate in section 1.2; their confidence reflects how close the nearest overlapping page is.

| # | Slug | Type | Grades | Words | Recommendation | Confidence |
|---|---|---|---|---|---|---|
| 1 | `adaptation-and-natural-selection-case-study` | Case Study | 9 | 556 | keep-upgrade | medium |
| 2 | `photosynthesis-and-cellular-respiration-comparison` | Comparison Task | 8/9 | 533 | keep-upgrade | high |
| 3 | `criterion-b-assessment-data-investigation` | Criterion B Pack | 8/9 | 814 | keep-upgrade | low |
| 4 | `criterion-b-assessment-number-patterns` | Criterion B Pack | 7/8 | 960 | keep-upgrade | medium |
| 5 | `criterion-b-assessment-statistical-claims` | Criterion B Pack | 8/9 | 713 | keep-upgrade | low |
| 6 | `criterion-a-exemplar-biology-systems` | Exemplar | 8/9 | 1078 | keep-upgrade | high |
| 7 | `criterion-a-exemplar-particle-theory` | Exemplar | 8/9 | 793 | keep-upgrade | high |
| 8 | `criterion-b-exemplar-bouncing-ball` | Exemplar | 7/8 | 1242 | keep-upgrade | medium |
| 9 | `criterion-b-exemplar-geometric-growth` | Exemplar | 8/9 | 847 | keep-upgrade | medium |
| 10 | `criterion-b-exemplar-number-patterns` | Exemplar | 7/8 | 1106 | keep-upgrade | medium |
| 11 | `criterion-b-exemplar-plant-growth` | Exemplar | 6/7 | 1120 | keep-upgrade | medium |
| 12 | `criterion-c-exemplar-lab-report` | Exemplar | 8/9 | 907 | keep-upgrade | medium |
| 13 | `criterion-d-exemplar-ecosystem-impact` | Exemplar | 8/9 | 911 | keep-upgrade | high |
| 14 | `criterion-d-exemplar-physics-application` | Exemplar | 8/9 | 986 | keep-upgrade | high |
| 15 | `understand-compound-interest` | Explainer | 8/9 | 2290 | keep-upgrade | high |
| 16 | `understand-expanding-brackets` | Explainer | 7/8 | 1677 | keep-upgrade | high |
| 17 | `understand-factorising-expressions` | Explainer | 7/8 | 1839 | keep-upgrade | high |
| 18 | `understand-fractions-decimals-and-percentages` | Explainer | 6/7 | 3470 | keep-upgrade | high |
| 19 | `understand-index-laws` | Explainer | 8/9 | 2205 | keep-upgrade | high |
| 20 | `understand-scatter-graphs` | Explainer | 7/8/9 | 3536 | keep-upgrade | high |
| 21 | `understand-standard-form` | Explainer | 8/9 | 1815 | keep-upgrade | high |
| 22 | `understand-trigonometric-ratios` | Explainer | 9 | 2453 | keep-upgrade | high |
| 23 | `ecosystem-energy-and-biodiversity-study` | Fieldwork Study | 8/9 | 514 | keep-upgrade | low |
| 24 | `cell-explorer-game` | Game | 8 | 419 | keep-upgrade | high |
| 25 | `change-classifier-game` | Game | 7/8 | 132 | keep-upgrade | high |
| 26 | `circuit-challenge-game` | Game | 6/7/8 | 54 | keep-upgrade | high |
| 27 | `density-dash-game` | Game | 6/7/8 | 91 | keep-upgrade | high |
| 28 | `earth-science-review-g6` | Game | 6 | 255 | keep-upgrade | low |
| 29 | `ecosystem-architect-game` | Game | 6/7/8 | 67 | keep-upgrade | high |
| 30 | `forces-motion-review-g7` | Game | 7 | 296 | keep-upgrade | low |
| 31 | `fraction-fighter-game` | Game | 6/7 | 50 | keep-upgrade | high |
| 32 | `particle-party-game` | Game | 6/7/8 | 85 | keep-upgrade | high |
| 33 | `pattern-lab-game` | Game | 6/7/8/9 | 88 | keep-upgrade | high |
| 34 | `probability-lab-game` | Game | 6/7/8 | 82 | keep-upgrade | high |
| 35 | `tectonic-puzzle-game` | Game | 7/8/9 | 262 | keep-upgrade | high |
| 36 | `transform-game` | Game | 6/7/8 | 49 | keep-upgrade | high |
| 37 | `idu-body-in-motion` | IDU | 8/9 | 619 | keep-upgrade | high |
| 38 | `idu-disease-detectives` | IDU | 8/9 | 605 | keep-upgrade | medium |
| 39 | `idu-earthquake-risk-mapping` | IDU | 7/8 | 622 | keep-upgrade | high |
| 40 | `idu-sound-and-harmony` | IDU | 6/7 | 605 | keep-upgrade | high |
| 41 | `idu-sustainable-packaging-design` | IDU | 7/8 | 596 | keep-upgrade | high |
| 42 | `idu-water-quality-investigation` | IDU | 7/8 | 924 | keep-upgrade | high |
| 43 | `population-prediction-idu` | IDU | 8/9 | 485 | keep-upgrade | high |
| 44 | `reading-climate-data-idu` | IDU | 8/9 | 543 | keep-upgrade | high |
| 45 | `scaling-the-solar-system-idu` | IDU | 6/7 | 499 | keep-upgrade | medium |
| 46 | `does-the-starting-number-matter` | Investigation | 7/8 | 340 | keep-upgrade | medium |
| 47 | `grade-6-place-value-detectives` | Investigation | 6 | 433 | keep-upgrade | high |
| 48 | `grade-6-survey-your-school-investigation` | Investigation | 6/7 | 393 | keep-upgrade | high |
| 49 | `grade-6-tessellation-explorer-investigation` | Investigation | 6/7 | 425 | keep-upgrade | high |
| 50 | `grade-8-compound-interest-investigation` | Investigation | 8/9 | 436 | keep-upgrade | medium |
| 51 | `grade-8-scatter-graphs-investigation` | Investigation | 8/9 | 1413 | keep-upgrade | high |
| 52 | `impossible-shapes-geometry-investigation` | Investigation | 7/8 | 2744 | keep-upgrade | high |
| 53 | `investigating-angle-sums-in-polygons` | Investigation | 7/8 | 198 | merge→criterion-b-assessment-geometric-investigation | high |
| 54 | `investigating-circle-measurements` | Investigation | 6/7 | 185 | keep-upgrade | high |
| 55 | `investigating-golden-ratio-in-nature` | Investigation | 8/9 | 220 | keep-upgrade | high |
| 56 | `investigating-linear-growth-patterns` | Investigation | 7/8 | 352 | keep-upgrade | medium |
| 57 | `investigating-probability-with-spinners` | Investigation | 6/7 | 187 | keep-upgrade | medium |
| 58 | `investigating-quadratic-patterns` | Investigation | 8/9 | 285 | keep-upgrade | high |
| 59 | `investigating-simultaneous-equations-through-balances` | Investigation | 8/9 | 253 | keep-upgrade | medium |
| 60 | `is-this-die-cheating-probability-investigation` | Investigation | 7/8 | 2493 | keep-upgrade | high |
| 61 | `is-your-streaming-habit-sustainable` | Investigation | 7/8 | 913 | keep-upgrade | high |
| 62 | `light-and-shadows-investigation` | Investigation | 6/7 | 398 | keep-upgrade | high |
| 63 | `nutrition-labels-do-the-numbers-add-up` | Investigation | 6/7 | 1242 | keep-upgrade | high |
| 64 | `pandemic-math-modeling-disease-transmission` | Investigation | 8/9 | 1258 | keep-upgrade | medium |
| 65 | `speed-distance-time-investigation` | Investigation | 6/7 | 452 | keep-upgrade | high |
| 66 | `the-bridges-of-konigsberg` | Investigation | 7/8/9 | 1441 | keep-upgrade | high |
| 67 | `the-fairness-problem-fractions-inquiry` | Investigation | 6/7 | 2645 | keep-upgrade | high |
| 68 | `the-heat-island-effect` | Investigation | 7/8 | 1110 | keep-upgrade | high |
| 69 | `the-mathematics-of-gerrymandering` | Investigation | 9 | 1363 | keep-upgrade | high |
| 70 | `the-million-dollar-question-number-sense` | Investigation | 6/7 | 2095 | keep-upgrade | high |
| 71 | `the-monty-hall-problem` | Investigation | 8/9 | 1366 | keep-upgrade | high |
| 72 | `the-number-that-broke-mathematics` | Investigation | 8/9 | 1204 | keep-upgrade | high |
| 73 | `the-power-of-doubling` | Investigation | 7/8/9 | 729 | keep-upgrade | high |
| 74 | `the-reaction-time-experiment` | Investigation | 7/8 | 251 | keep-upgrade | high |
| 75 | `the-scaling-investigation` | Investigation | 7/8 | 189 | keep-upgrade | medium |
| 76 | `the-shadow-stick` | Investigation | 8/9 | 371 | keep-upgrade | high |
| 77 | `which-fractions-terminate` | Investigation | 6/7 | 839 | keep-upgrade | high |
| 78 | `zero-point-nine-repeating-decimals-investigation` | Investigation | 7/8 | 2243 | keep-upgrade | high |
| 79 | `acids-bases-and-neutralisation-investigation` | Investigation Pack | 7/8 | 526 | keep-upgrade | high |
| 80 | `build-a-volcano` | Investigation Pack | 6/7 | 486 | keep-upgrade | high |
| 81 | `can-you-find-a-planet` | Investigation Pack | 8/9 | 671 | keep-upgrade | medium |
| 82 | `cell-systems-and-microscopy-inquiry` | Investigation Pack | 7/8 | 476 | keep-upgrade | low |
| 83 | `dead-or-alive-biology-investigation` | Investigation Pack | 6/7/8 | 3000 | keep-upgrade | high |
| 84 | `density-and-floating-investigation` | Investigation Pack | 6/7 | 568 | keep-upgrade | high |
| 85 | `electricity-and-circuits-investigation` | Investigation Pack | 8/9 | 678 | keep-upgrade | medium |
| 86 | `energy-transfer-investigation` | Investigation Pack | 7/8 | 562 | keep-upgrade | high |
| 87 | `forces-and-falling-investigation` | Investigation Pack | 7/8 | 885 | keep-upgrade | high |
| 88 | `grade-6-body-systems-inquiry-companion-investigation-pack` | Investigation Pack | 6 | 464 | keep-upgrade | medium |
| 89 | `grade-6-habitats-investigation` | Investigation Pack | 6 | 649 | merge→grade-6-schoolyard-ecosystem-investigation | medium |
| 90 | `grade-6-moon-journal-investigation` | Investigation Pack | 6 | 640 | keep-upgrade | high |
| 91 | `grade-6-mystery-powders-investigation` | Investigation Pack | 6 | 736 | keep-upgrade | high |
| 92 | `grade-6-rock-detectives-investigation` | Investigation Pack | 6 | 613 | keep-upgrade | high |
| 93 | `grade-6-schoolyard-ecosystem-investigation` | Investigation Pack | 6 | 447 | keep-upgrade | high |
| 94 | `grade-6-seed-race-investigation` | Investigation Pack | 6 | 585 | keep-upgrade | medium |
| 95 | `grade-6-solar-system-and-scale-companion-investigation-pack` | Investigation Pack | 6 | 511 | keep-upgrade | high |
| 96 | `grade-7-earths-dynamic-crust-companion-investigation-pack` | Investigation Pack | 7 | 1017 | keep-upgrade | high |
| 97 | `grade-7-ecosystems-and-evolution-companion-investigation-pack` | Investigation Pack | 7 | 755 | keep-upgrade | medium |
| 98 | `grade-8-cells-and-life-processes-companion-investigation-pack` | Investigation Pack | 8 | 512 | keep-upgrade | medium |
| 99 | `grade-8-human-impact-investigation` | Investigation Pack | 8 | 489 | keep-upgrade | high |
| 100 | `grade-8-matter-cycle-and-kinetic-theory-companion-investigation-pack` | Investigation Pack | 8 | 518 | keep-upgrade | high |
| 101 | `grade-8-plate-tectonic-theory-companion-investigation-pack` | Investigation Pack | 8 | 512 | keep-upgrade | medium |
| 102 | `grade-9-atomic-theory-and-periodic-patterns-companion-investigation-pack` | Investigation Pack | 9 | 494 | keep-upgrade | high |
| 103 | `grade-9-cell-division-and-reproduction-companion-investigation-pack` | Investigation Pack | 9 | 489 | keep-upgrade | high |
| 104 | `grade-9-electrolysis-investigation` | Investigation Pack | 9 | 634 | keep-upgrade | medium |
| 105 | `grade-9-stars-and-space-exploration-companion-investigation-pack` | Investigation Pack | 9 | 500 | keep-upgrade | high |
| 106 | `how-big-is-the-solar-system-really` | Investigation Pack | 6/7 | 337 | merge→grade-6-solar-system-and-scale-companion-investigation-pack | high |
| 107 | `investigating-biodiversity-in-two-habitats` | Investigation Pack | 6/7/8 | 922 | keep-upgrade | high |
| 108 | `investigating-indicators-and-ph` | Investigation Pack | 7/8 | 509 | keep-upgrade | medium |
| 109 | `is-there-life-on-other-planets` | Investigation Pack | 8/9 | 1238 | keep-upgrade | high |
| 110 | `magnetism-and-fields-investigation` | Investigation Pack | 7/8 | 544 | keep-upgrade | high |
| 111 | `moon-journal` | Investigation Pack | 6/7 | 519 | merge→grade-6-moon-journal-investigation | high |
| 112 | `planetary-data-and-habitable-zones-investigation` | Investigation Pack | 9 | 547 | merge→is-there-life-on-other-planets | medium |
| 113 | `pressure-and-depth-investigation` | Investigation Pack | 8/9 | 630 | keep-upgrade | high |
| 114 | `reading-rocks-earth-science-investigation` | Investigation Pack | 7/8/9 | 3309 | keep-upgrade | high |
| 115 | `simple-machines-investigation` | Investigation Pack | 7/8 | 655 | keep-upgrade | high |
| 116 | `the-breathing-rate-mystery` | Investigation Pack | 7/8 | 468 | keep-upgrade | medium |
| 117 | `the-colour-changing-cabbage` | Investigation Pack | 6/7 | 352 | merge→acids-bases-and-neutralisation-investigation | medium |
| 118 | `the-decomposition-race` | Investigation Pack | 7/8 | 507 | keep-upgrade | high |
| 119 | `the-earthquake-detective` | Investigation Pack | 7/8 | 488 | merge→grade-7-earths-dynamic-crust-companion-investigation-pack | high |
| 120 | `the-egg-drop-challenge` | Investigation Pack | 8/9 | 568 | keep-upgrade | high |
| 121 | `the-invisible-thread-ecology-investigation` | Investigation Pack | 7/8/9 | 3055 | keep-upgrade | medium |
| 122 | `the-pendulum-question` | Investigation Pack | 7/8 | 469 | keep-upgrade | medium |
| 123 | `the-population-crash` | Investigation Pack | 8/9 | 534 | merge→population-prediction-idu | medium |
| 124 | `the-rock-story` | Investigation Pack | 6/7 | 328 | merge→grade-6-rock-detectives-investigation | high |
| 125 | `waves-and-sound-investigation` | Investigation Pack | 8/9 | 489 | keep-upgrade | high |
| 126 | `what-keeps-satellites-in-orbit` | Investigation Pack | 8/9 | 1216 | keep-upgrade | high |
| 127 | `why-do-craters-look-like-that` | Investigation Pack | 6/7 | 1372 | keep-upgrade | high |
| 128 | `why-do-we-look-like-our-parents` | Investigation Pack | 8/9 | 492 | keep-upgrade | medium |
| 129 | `grade-6-force-and-motion-companion-lab` | Lab Activity | 6 | 495 | keep-upgrade | high |
| 130 | `grade-6-mixtures-and-separation-companion-lab` | Lab Activity | 6 | 510 | keep-upgrade | high |
| 131 | `grade-7-electromagnetism-and-circuits-companion-lab` | Lab Activity | 7 | 1014 | keep-upgrade | medium |
| 132 | `grade-8-light-and-optical-systems-companion-lab` | Lab Activity | 8 | 532 | keep-upgrade | medium |
| 133 | `grade-9-electric-principles-and-energy-companion-lab` | Lab Activity | 9 | 472 | keep-upgrade | high |
| 134 | `reaction-rates-and-collision-theory-lab` | Lab Activity | 8/9 | 550 | keep-upgrade | high |
| 135 | `food-web-disruption-simulation` | Simulation Activity | 8/9 | 580 | keep-upgrade | medium |
| 136 | `criterion-b-assessment-experimental-science` | Summative Task | 7/8 | 1069 | keep-upgrade | medium |
| 137 | `criterion-b-assessment-plant-growth` | Summative Task | 6/7 | 1122 | merge→seeds-after-the-flood | medium |
| 138 | `summative-criterion-a-fractions-decimals-percentages` | Summative Task | 7 | 595 | keep-upgrade | high |
| 139 | `summative-criterion-b-growing-garden-sequences` | Summative Task | 7 | 748 | keep-upgrade | high |
| 140 | `summative-criterion-d-school-market-percentages` | Summative Task | 7 | 1277 | keep-upgrade | high |
| 141 | `btc-area-vs-perimeter` | Thinking Task | 6/7 | 328 | keep-upgrade | high |
| 142 | `btc-crossing-the-river` | Thinking Task | 6/7 | 424 | keep-upgrade | high |
| 143 | `btc-four-consecutive-numbers` | Thinking Task | 7/8 | 296 | keep-upgrade | high |
| 144 | `btc-how-many-squares-on-a-chessboard` | Thinking Task | 6/7/8 | 224 | keep-upgrade | high |
| 145 | `btc-nim-game` | Thinking Task | 6/7/8 | 416 | keep-upgrade | high |
| 146 | `btc-painting-the-cube` | Thinking Task | 7/8/9 | 263 | keep-upgrade | high |
| 147 | `btc-the-broken-calculator` | Thinking Task | 6/7 | 307 | keep-upgrade | high |
| 148 | `btc-the-prison-problem` | Thinking Task | 8/9 | 240 | keep-upgrade | high |
| 149 | `btc-the-rope-around-the-earth` | Thinking Task | 8/9 | 402 | keep-upgrade | high |
| 150 | `btc-the-water-jug-problem` | Thinking Task | 6/7 | 347 | keep-upgrade | high |
| 151 | `the-growing-squares` | Thinking Task | 6/7 | 264 | keep-upgrade | high |
| 152 | `the-number-line-walk` | Thinking Task | 6/7 | 219 | keep-upgrade | high |
| 153 | `the-pizza-problem` | Thinking Task | 8/9 | 251 | keep-upgrade | high |
| 154 | `the-weighing-puzzle` | Thinking Task | 7/8 | 278 | keep-upgrade | medium |
| 155 | `three-act-the-basketball-court` | Three-Act Task | 8/9 | 344 | keep-upgrade | high |
| 156 | `three-act-the-coin-jar` | Three-Act Task | 6/7 | 392 | keep-upgrade | medium |
| 157 | `three-act-the-leaning-tower` | Three-Act Task | 6/7/8 | 319 | keep-upgrade | high |
| 158 | `three-act-the-shrinking-photo` | Three-Act Task | 6/7 | 433 | keep-upgrade | high |
| 159 | `three-act-the-ticket-price` | Three-Act Task | 8/9 | 368 | keep-upgrade | high |
| 160 | `three-act-the-water-tank` | Three-Act Task | 6/7 | 396 | keep-upgrade | high |

## 3. Proposed `static/_redirects` lines (first five applied 2026-12-09; the rest NOT applied)

To be added only when each merge is carried out (the source file deleted in the same commit). None of the source URLs is currently the target of another redirect, so these create no chains.

```
# Merge and retire audit (Dec 2026, proposal): merged pages -> the page that absorbed them
/resources/moon-journal/ /resources/grade-6-moon-journal-investigation/ 301
/resources/the-rock-story/ /resources/grade-6-rock-detectives-investigation/ 301
/resources/the-earthquake-detective/ /resources/grade-7-earths-dynamic-crust-companion-investigation-pack/ 301
/resources/investigating-angle-sums-in-polygons/ /resources/criterion-b-assessment-geometric-investigation/ 301
/resources/how-big-is-the-solar-system-really/ /resources/grade-6-solar-system-and-scale-companion-investigation-pack/ 301
/resources/planetary-data-and-habitable-zones-investigation/ /resources/is-there-life-on-other-planets/ 301
/resources/grade-6-habitats-investigation/ /resources/grade-6-schoolyard-ecosystem-investigation/ 301
/resources/the-colour-changing-cabbage/ /resources/acids-bases-and-neutralisation-investigation/ 301
/resources/the-population-crash/ /resources/population-prediction-idu/ 301
/resources/criterion-b-assessment-plant-growth/ /resources/seeds-after-the-flood/ 301

# Merge and retire audit (Dec 2026, proposal): hidden Phase 0 shells -> closest live page or hub
/resources/criterion-b-exemplar-geometry/ /resources/criterion-b-assessment-geometric-investigation/ 301
/resources/criterion-b-exemplar-statistics/ /resources/criterion-b-assessment-statistical-claims/ 301
/resources/criterion-c-exemplar-math-argument/ /assessment/criterion-c/ 301
/resources/the-sleep-investigation/ /resources/grade-6-survey-your-school-investigation/ 301
/resources/the-plastic-audit/ /resources/the-carbon-footprint-calculator/ 301
/resources/mapping-our-school/ /subjects/geometry/ 301
```

Implementation checklist per merge: delete the source file; add the redirect; update the inbound links listed under each merge in section 1.1; for shells also remove their entries from `data/maths_checks/_infra.yaml`, `data/maths_checks/e.yaml` (the three exemplar shells) and `tools/content_lint_baseline.yaml`; then run `python3 tools/content_lint.py` and the built-site check. `hugo.toml` `retired_urls` is only needed if a file is kept on disk.

## 4. Search traffic risk

Search Console data was not available for this audit, so this is judged from titles and slugs only. Pages whose titles match common teacher or student searches:

**Merge sources (all get a 301 to a close match, so the risk is low):**

| Page | Likely search phrase | Target is a close match? |
|---|---|---|
| `how-big-is-the-solar-system-really` | "how big is the solar system", "solar system scale model" | Yes: same activity. Reuse the phrase in the target's `seo_title`. |
| `the-colour-changing-cabbage` | "red cabbage indicator", "cabbage pH experiment" | Yes: the target uses red cabbage; make sure "red cabbage" appears in its title or description after the merge. |
| `moon-journal` | "moon journal", "moon phases journal" | Yes: same task. |
| `investigating-angle-sums-in-polygons` | "angle sum of polygons investigation" | Yes: same investigation. |
| `the-earthquake-detective` | "locate earthquake epicentre", "earthquake triangulation" | Yes: same method. |
| `planetary-data-and-habitable-zones-investigation` | "habitable zone activity", "TRAPPIST-1" | Yes, once the TRAPPIST-1 table is carried over. |
| `the-population-crash` | "St Matthew Island reindeer", "carrying capacity activity" | Yes, if the reindeer case is carried over. |
| `criterion-b-assessment-plant-growth` | "what do plants need to grow experiment" | Partly: the target is about water and germination. Keep the "what plants need" claim as a named alternative context so the redirect lands on relevant text. |
| `the-rock-story`, `grade-6-habitats-investigation` | "rock cycle story", "micro-habitats investigation" | Yes. |

**Kept pages with strong search-term titles** (no change proposed; flagged so that any later rename or merge keeps a 301): `the-monty-hall-problem`, `the-bridges-of-konigsberg`, `investigating-golden-ratio-in-nature`, `zero-point-nine-repeating-decimals-investigation`, `the-number-that-broke-mathematics` (√2 irrational), `btc-the-prison-problem` (Josephus problem), `btc-the-rope-around-the-earth`, `btc-the-water-jug-problem`, `btc-crossing-the-river`, `btc-how-many-squares-on-a-chessboard`, `btc-painting-the-cube`, `btc-nim-game`, `the-egg-drop-challenge`, `the-mathematics-of-gerrymandering`, `grade-9-cell-division-and-reproduction-companion-investigation-pack` (onion root tip mitosis), `grade-8-matter-cycle-and-kinetic-theory-companion-investigation-pack` (heating curve of water), `grade-9-electric-principles-and-energy-companion-lab` (Ohm's law), `adaptation-and-natural-selection-case-study` (peppered moth), `the-heat-island-effect`, and all eight `understand-*` explainers ("compound interest explained", "index laws", "standard form", "trigonometric ratios", "expanding brackets", "factorising", "scatter graphs", "fractions decimals percentages").

**Already-requested URLs:** `acids-bases-and-neutralisation-investigation` and `grade-6-body-systems-inquiry-companion-investigation-pack` are targets of redirects that were added from the Search Console 404 report, so both are known to receive Google traffic. Both are kept (the first absorbs M8).

## 5. Summary counts

| | Pages |
|---|---|
| Keep and upgrade | **150** |
| Merge into another page | **10** (5 high confidence, 5 medium) |
| Retire | **0** of the 160 (plus 6 hidden shells proposed for retirement with a 301, section 6) |
| Total audited | 160 |

Confidence across the 160 rows: 114 high, 40 medium, 6 low.

**Estimated upgrade workload saved.** The 10 merges remove 10 of 160 flagship upgrades (6%). Moving each page's unique content into its target costs roughly a quarter of an upgrade, so the net saving is about **7 to 8 upgrade-equivalents (about 5% of the backlog)**. Two of the targets are already flagship (`criterion-b-assessment-geometric-investigation`, `seeds-after-the-flood`), so those two merges are pure savings plus a small edit. If the owner also accepts the low-confidence alternatives in section 1.3 (the fieldwork study and the second statistics Criterion B pack), the saving rises to about 9 to 10 upgrade-equivalents.

The saving is modest because the overlap between the old pages is mostly in **format** (the same template headings, generic teacher moves, repeated misconceptions) rather than in **task**: most pages are a different task, grade or criterion. That template overlap is better fixed during each upgrade (the lint already reports 194 `generic-differentiated`, 61 `repeated-myth` and 19 `template-text` warnings) than by merging.

## 6. Hidden shells (outside the 160)

These six pages are Phase 0 shells: `shell: true`, `noindex: true`, `build.list: never`, and their front matter says "Rebuild or redirect in Phase 2". None has an inbound link from live content. Unless the owner wants to rebuild one, retire each with the 301 in section 3.

| Slug | Grades | Body words | Recommendation | Confidence |
|---|---|---|---|---|
| `criterion-b-exemplar-geometry` | 8/9 | 245 | retire → `criterion-b-assessment-geometric-investigation` (same polygon angle-sum task, already has annotated responses) | high |
| `criterion-b-exemplar-statistics` | 8/9 | 245 | retire → `criterion-b-assessment-statistical-claims` (same newspaper-headline task, already annotated) | high |
| `criterion-c-exemplar-math-argument` | 8/9 | 108 | retire → `/assessment/criterion-c/` (no live maths Criterion C exemplar exists; a rebuild would fill a real gap) | medium |
| `the-sleep-investigation` | 7/8 | 192 | retire → `grade-6-survey-your-school-investigation` (survey design with sleep as an example question) | medium |
| `the-plastic-audit` | 7/8 | 194 | retire → `the-carbon-footprint-calculator` (closest sustainability Criterion D task); a rebuild is reasonable if a waste audit is wanted | low |
| `mapping-our-school` | 6/7 | 196 | retire → `/subjects/geometry/` (no live scale-drawing task; a rebuild would fill a gap) | low |

## 7. Notes for the owner

- Merges M1 to M5 are near-certain duplicates and can be done in one batch. M6 to M10 are judgement calls: read the "Reason" line and veto any that cut something your classes use.
- The pendulum, osmosis and heart rate companion pages should be upgraded as **lessons** (own-data practicals), not as more bank-style summatives, so that each lab keeps one lesson and one assessment.
- The geometry sequence used to teach the polygon rule straight before the assessed pack that requires students not to know it (see M4). Fixed on 2026-12-09: the assessed pack now comes before every step that states the rule.
