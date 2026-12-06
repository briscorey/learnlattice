---
title: "Capture-Recapture Investigation: MYP Criterion D (Grades 7–9)"
date: 2025-09-15
description: 'You cannot count every fish in a lake. But you can estimate the total population using nothing but a bucket, some paint, and proportional reasoning. This investigation builds the capture-recapture
  method from scratch and connects it to one of the most powerful ideas in applied mathematics: sampling.'
subjects:
- Mathematics
math_topic: Number Sense
year_levels:
  - "Grade 7"
  - "Grade 8"
  - "Grade 9"
  - "MYP Year 2"
  - "MYP Year 3"
  - "MYP Year 4"
difficulty: "exceeding"
duration: "2 lessons"
resource_types:
  - "Investigation"
tags:
  - "Number Sense"
  - "Proportional Reasoning"
  - "Estimation"
  - "Sampling"
  - "Criterion B"
  - "Criterion D"
  - "Statistics & Probability"
reasoning_branch: "Reasoning with data"
global-contexts:
  - "Globalization and Sustainability"
key-concepts:
  - "Relationships"
statement_of_inquiry: Systematic sampling allows us to estimate quantities we cannot directly measure, a fundamental skill in science, ecology, and policy.
formula: N ≈ (M × n) / m
download_url: ''
download_label: Investigation Pack PDF
hook: You can't count every fish. So how do scientists estimate populations? With a surprisingly simple trick.
warmup: Put 100 beads in a bag, 20 marked. Students draw samples of 10 and estimate total marked. How close can they get?
timeline: '10 min: Introduce the problem. Students predict before investigating. | 25 min: Students work through the investigation in pairs or small groups. | 15 min: Gallery walk or class discussion. Compare
  approaches and findings.'
self_check:
- level: Getting started
  items:
  - I can describe what we investigated
- level: Making progress
  items:
  - I can explain the key patterns or relationships
- level: Going deeper
  items:
  - I can use evidence to justify my conclusions
- level: Extending
  items:
  - I can connect this to other topics or real-world situations
sentence_starters:
  approaching:
  - I noticed that...
  - The pattern I see is...
  - My prediction was...
  meeting:
  - The evidence shows that...
  - I can explain this because...
  - Comparing the results...
  exceeding:
  - This connects to... because...
  - If we changed the variable...
  - The limitation of this approach is...
misconceptions:
- myth: "You can just count them"
  why: "Students do not appreciate the scale of wild populations"
  truth: "Wild populations are often too large, too mobile, or too hidden to count directly. Sampling is the only practical method for most species."
- myth: "One sample is enough"
  why: "Students want a quick answer"
  truth: "A single capture-recapture is unreliable because of random variation. Several trials averaged together give a much better estimate. This is the principle behind all statistical sampling."
- myth: "The estimate should be exactly right"
  why: "Students expect precision"
  truth: "Every estimate has a margin of error. Scientists report ranges, not single numbers, for example 'the population is estimated at 2,000 to 3,500 individuals'."
listen_for:
- level: 3-4
  phrase: "Calculates an estimate with the formula but cannot say why the marked fraction of the sample should match the marked fraction of the lake"
- level: 5-6
  phrase: Explains patterns using evidence from the investigation
- level: 7-8
  phrase: Evaluates the method, identifies limitations, and connects to broader concepts
quick_check:
- q: "Write the capture-recapture formula and say what each letter stands for."
  a: "N ≈ (M × n) / m, where M is the number marked in the first catch, n is the size of the second sample, m is the number of marked animals in the second sample and N is the estimated population."
  type: recall
- q: "200 butterflies are caught, marked and released. A week later, 150 butterflies are caught and 30 have marks. Estimate the total population."
  a: "N ≈ (200 × 150) / 30 = 1,000 butterflies."
  type: apply
- q: "Your estimate of a fish population is 500. But some marked fish were eaten by predators before the recapture. Would your estimate be too high or too low? Explain."
  a: "Too high. Fewer marked fish in the recapture makes m smaller, which makes N ≈ (M × n) / m larger. The loss of marked fish inflates the population estimate."
  type: extend
exit_ticket:
- "You mark 50 fish, release them, and recapture 40 fish, of which 8 are marked. Estimate the total population."
- "Why is the average of several trials more reliable than a single trial?"
- "Name one assumption of capture-recapture that might not hold in a real lake."
journal_prompts:
- Why would a government need to know how many fish are in a lake before setting fishing quotas?
- What was the hardest part of today's investigation? How did you work through it?
- How does this topic connect to something you already knew?
- If you could investigate one more question about this topic, what would it be?
differentiated:
  approaching: Complete the guided investigation with scaffolded questions. Focus on describing what you observe.
  meeting: Complete the investigation independently. Explain the patterns you find using evidence.
  exceeding: Complete the Grade 9 extension. Calculate percentage errors, compare sample sizes, and evaluate the method for migratory, endangered and marine populations.
seo_title: "Capture-Recapture Investigation: MYP Criterion D (Grades 7–9)"
seo_description: "You cannot count every fish in a lake. But you can estimate the total population using nothing but a bucket, some paint, and proportional reasoning."
summary_card:
  visual: fish-lake
  steps:
    - "Mark a sample of beans, mix, then take a second sample"
    - "Use proportion to estimate the total: N ≈ M × n ÷ m"
    - "Weigh up the sources of error and design a real study"
  level_top: "Evaluates the method, names its limits and gives the estimate as a range, not one exact number"
pack_docx: /downloads/packs/how-many-fish-in-the-lake.docx
---



## The Hook

Hold up a large bag of dried beans, beads, or small counters: approximately 400–600, but the students don't know the number. Do not count them.

Ask: *How would you estimate how many are in this bag, without counting every one?*

Students will suggest: weigh a handful and scale up, count a cup and multiply, use volume. These are all sampling methods. Acknowledge them.

Then ask: *What if the objects could move around and mix up between your samples, like fish in a lake? Does that change what method works best?*

This is the constraint that makes capture-recapture necessary.

---

## Core Concepts

### The Capture-Recapture Method

**Step 1:** Capture a sample of animals from the population. Mark them (paint a spot, tag an ear, clip a fin). Release them. Let them mix back into the population.

**Step 2:** After sufficient mixing time, capture a second sample. Count how many animals are in the second sample, and how many of those are marked.

**Step 3:** Set up a proportion:

$$\frac{\text{marked in second sample}}{\text{total in second sample}} = \frac{\text{total originally marked}}{\text{estimated total population}}$$

So: \\(N \approx \frac{M \times n}{m}\\)

Where:
- M = total originally marked
- n = total in second sample
- m = marked animals in second sample
- N = estimated total population

### Why This Works

The key assumption: *marked animals mix randomly and uniformly with the total population.*

If this is true, then the proportion of marked animals in the second sample reflects the proportion of marked animals in the whole population. We can solve for the unknown total.

### The Bean/Bead Simulation

This works perfectly with a bag of beans:
- Remove 50 beans. Mark them (paint them red). Return them. Shake well.
- Take a second sample of 40 beans. Count how many are red.
- Use the formula to estimate the total.

---

## Investigation Tasks

### Part A: The Simulation

Using a bag of beans (or beads) provided by your teacher:

**Round 1:**
1. Scoop out about 50 beans and count them exactly: this number is M. Mark them with a marker. Return them. Shake the bag for 30 seconds.
2. Scoop out a second sample of approximately 40 beans. Count: total in sample (n), and marked ones (m).
3. Calculate your estimate: N = (M × n) / m.
4. Record your estimate.

**Round 2:** Repeat with a fresh second sample. Get a second estimate.

**Round 3:** Repeat once more.

Average your three estimates. Your teacher will reveal the actual count. How close were you?

### Part B: Sources of Error

The capture-recapture method makes several assumptions that may be violated:

1. **Non-random mixing:** Marked animals might cluster together, or avoid the areas where sampling occurs.
2. **Population changes:** Animals might be born, die, or migrate between samples.
3. **Marking effects:** Being marked might make an animal more visible to predators (or less visible, e.g., white tags on brown birds).
4. **Sample size:** A small second sample introduces more uncertainty.

For each source of error:
- Explain how it would affect your estimate (would it overestimate or underestimate N?)
- Describe how an ecologist might try to reduce this error in a real study.

### Part C: Real Ecology Application

Capture-recapture (its simplest form is called the Lincoln-Petersen method) is used by ecologists to estimate populations of fish, birds, insects and large animals. For sharks, the "mark" can simply be a photo of the fin, because every fin is different.

A conservation team studying the wolves in one region of northern Canada collected this data:

- **First capture:** 12 wolves trapped, radio-collared, and released
- **Second capture** (3 weeks later): 8 wolves observed, 3 of which were radio-collared

1. Estimate the total wolf population.
2. What is the minimum possible wolf population consistent with this data?
3. The team wants a more reliable estimate. They plan a third observation. Explain how increasing the number of recaptures would improve the estimate's reliability.

### Part D: Designing a Study (Criterion D)

You are an ecologist hired to estimate the population of a species in a national park. You have three days and a team of six people. Design a complete capture-recapture study, including:

1. What species you are studying and why capture-recapture is appropriate
2. How you will capture and mark animals without harming them
3. How you will ensure good mixing between captures
4. How many animals you aim to capture in each phase and why
5. What assumptions your method requires, and how you will try to ensure they hold
6. How you will communicate uncertainty in your final estimate

---

## Common Misconceptions

| Belief | What's accurate |
|--------|----------------|
| "You need a very large first sample to get a good estimate" | Accuracy comes from having a high recapture rate in the second sample. A larger first sample helps, but sample *proportions* matter more than absolute sizes. |
| "If you get zero recaptures in the second sample, there are no marked animals in the population" | Zero recaptures means the estimate formula breaks down (division by zero). It likely means the second sample was too small, or mixing was poor. |
| "The method counts every animal at some point" | No: many animals are never captured. The estimate works because the sample proportions reflect population proportions. |
| "The formula gives the exact population" | It gives an estimate with uncertainty. Larger samples reduce uncertainty but don't eliminate it. |
| "This only works for animals" | Capture-recapture logic applies to any situation where you have a marked sub-population: epidemiology (tracking reinfection), business (estimating market size), even software testing (estimating remaining bugs). |

---

## Teaching Notes

**On the simulation:** The physical simulation with beans is essential. Do not skip it. Students who see their three estimates hovering around the actual count, without ever counting directly, find it genuinely astonishing. That astonishment is the hook for the entire topic of sampling.

**On Part C (answers):** (1) N ≈ (12 × 8) / 3 = 32 wolves. (2) The minimum is 17: the 12 collared wolves plus the 5 uncollared wolves seen in the second sample. (3) More recaptures mean the proportion of marked animals is based on more data, so one lucky or unlucky sample changes the estimate less.

**On Part B:** The discussion of error sources is explicitly about the gap between mathematical models and real-world application. This is where ecology and mathematics genuinely intersect. Encourage students to think like scientists, not just mathematicians.

**On Part D:** This is an excellent Criterion D task precisely because it requires students to think about uncertainty, design, and communication, not just calculate. The best responses will acknowledge that the estimate has a range, not a single value.

---

## Grade 9 Extension: Repeated Trials, Percentage Error and Bias

This extension replaces the old Grade 9 "How Many Fish?" page. Use it after Parts A to C with Grade 9 (MYP Year 4), or as the main lesson for a Grade 9 class that has met proportion before.

### Warm-up

A bag contains an unknown number of beads. You pull out 20 beads, mark them with a dot, put them back, and shake. You pull out 20 again. 4 of them have dots. Estimate the total number of beads in the bag.

(Answer: \\(N \approx \frac{20 \times 20}{4} = 100\\) beads.)

### Five Trials

Use at least 150 beads (count them exactly beforehand). Fewer than 100 makes the proportions too coarse.

1. **Capture:** remove 30 beads. Mark each one. Record M = 30. Return all marked beads to the bag.
2. **Mix thoroughly.** Shake for 30 seconds.
3. **Recapture:** remove 30 beads. Record n = 30 and m = the number with marks.
4. Calculate \\(N \approx \frac{30 \times 30}{m}\\).
5. Return all beads and repeat **4 more times** (5 trials in total). Before each new trial, wipe off the dots or use a different colour of mark, and count only that trial's marks: otherwise beads marked in earlier trials will be counted as recaptures and the estimates will be too low.

| Trial | M (marked) | n (recaptured) | m (marked in recapture) | Estimate N |
|---|---|---|---|---|
| 1 | 30 | 30 | | |
| 2 | 30 | 30 | | |
| 3 | 30 | 30 | | |
| 4 | 30 | 30 | | |
| 5 | 30 | 30 | | |
| **Average** | | | | |

Your teacher reveals the true number. Work out the **percentage error** of each trial and of your average:

$$\text{percentage error} = \frac{|\text{estimate} - \text{actual}|}{\text{actual}} \times 100\%$$

### What You Should Find

Individual trials vary: some too high, some too low. The average of 5 trials is usually much closer to the actual number (typically within 15 to 20%). Larger samples give better estimates, and more trials give better averages. This is the fundamental principle of statistical sampling.

### Questions

1. Explain why some trials were more accurate than others.
2. Repeat one trial with a recapture sample of 60 instead of 30. Does the estimate get closer? Why should it?
3. Some marked fish are eaten by predators before the recapture. Is the estimate too high or too low? (Too high: m falls, so \\(N \approx \frac{M \times n}{m}\\) rises.)
4. Evaluate the method for (a) a migratory species, (b) an endangered species with a very small population, (c) a marine population.

### Case Study for Criterion D: The Yangtze Finless Porpoise

Large boat surveys estimated about 1,012 Yangtze finless porpoises in 2017 and about 1,249 in 2022, the first increase on record, after China banned fishing on the Yangtze. These surveys count sightings along routes rather than using capture-recapture, which is a good discussion point: why would you not mark and recapture a critically endangered porpoise?

### Teacher Notes for the Extension

- The most common error: students forget to return ALL beads (including marked ones) before each trial. If marked beads build up outside the bag, every later trial overestimates the population.
- Exit ticket answer: \\(N \approx \frac{50 \times 40}{8} = 250\\) fish.
- Five averaged trials teach the power of repeated sampling without needing to explain standard error formally.
- Journal prompt: could capture-recapture be used to estimate the number of homeless people in a city? What would the "marking" step look like?

---

## Assessment Alignment

| Task | MYP Criterion | Descriptor |
|------|--------------|-----------|
| Part A | Criterion A | Knowing and understanding: applying the Lincoln-Petersen formula |
| Parts B + C | Criterion B | Investigating patterns: analysing sources of error and applying to ecological data |
| Part D | Criterion D | Applying mathematics in real-world contexts: designing a scientific sampling study |

---

> **The bigger idea:** The capture-recapture method is a microcosm of how mathematics serves science. An unmeasurable quantity (total population) is made measurable through the logic of proportional reasoning. The method is not perfect: it depends on assumptions that may not hold. But imperfect knowledge, systematically obtained, is vastly better than no knowledge at all. This is how environmental policy is made.
