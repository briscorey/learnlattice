# How to make a virtual lab

The engine is `static/js/labs/lab-engine.js` (the comment at the top lists every option). The drawing kit is `static/js/labs/lab-art.js`
(`LLLab.scene(prefix)` gives the room, shadows, arrows and labels that all labs share).

## Files for one lab
| File | What it is |
|---|---|
| `static/js/labs/<slug>.js` | the model, the bench, the zoom view, the challenges |
| `content/labs/<slug>.md` | the page: question, variables, steps, safety, `challenges: 3` |
| `data/lab_extras/<slug>.yaml` | sample results, look-fors, support |
| `tests/lab-<slug>.test.js` | the model against known values, and every challenge |
| `data/lab_decks.yaml`, `data/lab_shots.yaml`, `tools/lab_shot_steps.json` | slides, alt text, steps for the photo |

Then join it: `data/us_standards.yaml`, `data/topic_sets.yaml`, `data/student_topics.yaml`, `data/eal/units.yaml`, a unit page in
`content/sequences/`. Run `tools/lab-images.py <slug>`, `tools/gen_embed_tools.py <built site> lab-<slug>`, `tools/page_score.py --write`,
and `tools/gen_critical_css.py lab` when `labs.css` changed.

## Rules that the reviews of January 2027 taught us
1. The bench opens with one job. The next job appears when the first is done.
2. Never print the answer before the student can find it.
3. Every picture, tile, graph and sentence gives the same number. Check the edges (empty, full, zero, polar circle).
4. A challenge accepts every correct method and no wrong one. Press buttons at random 500 times: nothing may be solved.
5. With chance in the model, set `vary: true` and test each challenge over hundreds of seeds.
6. On a phone the finger must not cover the thing to watch. Add `say`, so the bench message is also page text.
7. Say in `notes` what the model leaves out. Mark invented values as examples.
8. Somebody who did not build the lab plays it first.
