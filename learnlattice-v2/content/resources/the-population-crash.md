---
title: "The Population Crash"
date: 2025-10-30
description: "A population of deer doubles every year on an island with no predators. Year 0: 10. Year 1: 20. Year 2: 40. Year 10: 10,240. A few years later, almost all of them are dead. What happened?"
subjects:
  - "Ecology"
year_levels:
  - "Grade 8"
  - "Grade 9"
  - "MYP Year 3"
  - "MYP Year 4"
resource_types:
  - "Investigation Pack"
tags:
  - "Ecology"
key-concepts:
  - "Systems"
global-contexts:
  - "Globalization and Sustainability"
statement_of_inquiry: "Populations grow exponentially when resources are abundant, but every ecosystem has a carrying capacity, and overshooting it can lead to collapse."
difficulty: "exceeding"
duration: "1–2 lessons"
hook: "A population of deer doubles every year on an island with no predators. Year 0: 10. Year 1: 20. Year 2: 40. Year 10: 10,240. A few years later, almost all of them are dead. What happened?"
warmup: "Fold a piece of paper in half. Now fold it again. And again. How many times can you fold it? If you could fold it 50 times, how thick would it be? (Hint: it is further than the distance to the Sun.)"
seo_title: "The Population Crash | Free MYP Ecology Investigation"
seo_description: "Model exponential growth, carrying capacity and overshoot with the real St. Matthew Island reindeer crash and a dice simulation. Free MYP Ecology investigation."
teacher_moves:
  - title: "Predictions before data"
    description: "Have every student commit to a prediction before any data is collected. Write predictions on the board. The gap between prediction and reality is where learning happens."
  - title: "Think-pair-share the key question"
    description: "30 seconds silent thinking, then pair discussion, then whole-class share. This ensures every student engages with the central question."
  - title: "Claim-evidence-reasoning"
    description: "Push students beyond description. What is your claim? What evidence supports it? Why? This structure separates 3-4 work from 5-6 work."
timeline: "0-5 min: Paper-folding warm-up. | 5-15 min: St. Matthew Island story and doubling table. | 15-35 min: Dice simulation with lichen. | 35-45 min: Compare class graphs, carrying capacity and overshoot. | 45-50 min: Exit ticket."
misconceptions:
- myth: "A population just keeps growing as long as nothing eats it"
  why: "Predators are the most visible limit on animal numbers"
  truth: "Food, water, space and disease limit populations too. St. Matthew Island had no predators, and the reindeer still crashed when the lichen ran out."
- myth: "A population that reaches its carrying capacity stops there"
  why: "Textbook S-curves level off neatly at K"
  truth: "Populations often overshoot K because births respond to past conditions, not future food. A slow-growing food supply, like lichen, can be eaten faster than it regrows, which lowers K for years afterwards."
- myth: "Exponential growth means growing fast"
  why: "Everyday speech uses 'exponential' for anything rapid"
  truth: "Exponential growth means the population multiplies by the same factor each time period. It starts slowly (10, 20, 40) and only looks explosive later."
self_check:
- level: Getting started
  items:
  - I understand what the investigation is asking
  - I have started collecting data or working through the problem
- level: Building understanding
  items:
  - I can describe the pattern or relationship I found
  - I used a systematic approach
- level: Going deeper
  items:
  - I can explain WHY the pattern works
  - I verified my findings with additional cases
- level: Pushing further
  items:
  - I can generalise my findings to new contexts
  - I can evaluate limitations of my approach
exit_ticket:
- "A population doubles every year from 10. How many are there after 6 years? Show your working."
- "Explain why the St. Matthew Island reindeer crashed even though no predators lived there."
- "Rate your confidence: 1 (not sure) to 5 (totally got it)."
differentiated:
  approaching: "Complete the doubling table and plot the J-curve with a partner."
  meeting: "Run the dice simulation, plot deer and lichen, and explain the boom and crash using carrying capacity."
  exceeding: "Change one rule in the simulation (for example faster lichen regrowth) and predict, test and explain how the carrying capacity changes."
sentence_starters:
  describing:
  - "I observed that..."
  - "The data shows..."
  explaining:
  - "This happens because..."
  - "The evidence suggests..."
  justifying:
  - "I can support this because..."
  - "The limitation is..."
listen_for:
- level: "3-4"
  phrase: "There were too many deer so they ran out of food"
- level: "5-6"
  phrase: "The population grew exponentially, overshot the carrying capacity, ate the lichen faster than it regrew, and then starved"
- level: "7-8"
  phrase: "Our dice model only crashed when the lichen store ran out; the real island also had a severe winter in 1963-64, so the crash had more than one cause and our model leaves some out"
journal_prompts:
- "What was the most surprising thing you discovered today?"
- "What strategy did you use, and would you change it next time?"
- "How does this connect to something you already knew?"
- "If you had more time, what would you investigate next?"
---
## The Hook

In 1944, the US Coast Guard released 29 reindeer on St. Matthew Island in the Bering Sea. The island had no predators and abundant lichen.

By 1963, the population had exploded to **6,000 reindeer**.

By 1966, there were **42 left**. The rest had starved.

**What happened?** And could mathematics have predicted the crash?

---

## Model the Growth

### Phase 1: Exponential Growth

Start with 10 deer. Each year, the population doubles.

| Year | Population | Change |
|---|---|---|
| 0 | 10 | – |
| 1 | 20 | +10 |
| 2 | 40 | +20 |
| 3 | 80 | +40 |
| 5 | 320 | |
| 10 | 10,240 | |

Plot this on a graph. This is **exponential growth**: the J-curve.

### Phase 2: The Carrying Capacity

Suppose the island can sustain a maximum of 2,000 deer (set by how fast the lichen regrows). This is the **carrying capacity** (K). In the 10-deer model above, the population passes 2,000 between year 7 (1,280) and year 8 (2,560).

What happens when the population exceeds K?
- More deer than food → starvation
- Weakened deer → disease spreads
- Less lichen → soil erosion → even less food next year
- **Positive feedback loop → population crash**

### Phase 3: The S-Curve vs The Crash

In a stable ecosystem, population growth slows as it approaches K, forming an **S-curve** (logistic growth).

But if the population **overshoots** K (grows past it before the braking effect kicks in), the crash can be catastrophic. The reindeer ate the lichen faster than it could regrow. Once the lichen was gone, there was nothing to eat.

---

## Simulation

Use dice (or a spreadsheet with `RANDBETWEEN(1,6)`) and keep a tally of lichen. The numbers are smaller than on the real island so the model runs quickly.

**Start:** 30 deer (3 groups of 10) and 1,000 units of lichen.

**Each year, in this order:**
1. **Feeding:** each deer eats 1 unit of lichen. If there is not enough lichen for every deer, it is a **hungry year** and the lichen falls to 0.
2. **Births:** in a normal year, roll a die for each group of 10 deer: 1-4 = 10 calves born, 5-6 = none. In a hungry year there are no births.
3. **Deaths:** in a normal year, roll for each group: 1 = 10 die. In a hungry year, roll for each group: 1-4 = 10 die.
4. **Regrowth:** the lichen grows back by 100 units (up to a maximum of 1,000).

Run the simulation for 20 years. Plot deer and lichen on the same graph. Do you get a crash? When does it happen?

> **Teacher note:** regrowth of 100 units a year can feed only about 100 deer for ever: that is the carrying capacity in this model. The stored 1,000 units let the herd boom to several hundred, usually by year 6 to 8, before the store runs out and the population crashes, then it rises and falls around 100. Different groups will get different years and peaks because of the dice: pooling class results is a good Criterion C discussion.

---

## Teaching Notes

The St. Matthew Island reindeer story is one of the most dramatic case studies in ecology. It is real, well documented (by the biologist David Klein, who surveyed the island), and mathematically rich. Students who see the numbers understand carrying capacity viscerally: not as a definition to memorise, but as a limit that kills when exceeded. The very harsh winter of 1963-64 triggered the die-off, so it is a good example of a crash with more than one cause.

The simulation connects mathematics to ecology: exponential growth, carrying capacity, and feedback loops are all concepts that students model with dice and graphs before encountering the equations.