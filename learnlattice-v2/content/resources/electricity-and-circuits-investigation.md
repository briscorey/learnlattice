---
title: The Circuit Detective
date: 2025-10-22
description: A string of holiday lights goes out. One bulb is broken. How do you find it without testing every single bulb? A diagnostic problem that builds understanding of series and parallel circuits, voltage, current and resistance.
subjects:
- Physics
- Science
year_levels:
- Grade 8
- Grade 9
- MYP Year 3
- MYP Year 4
resource_types:
- Investigation Pack
tags:
- Circuits
- Electricity
- Energy Transfer
- Criterion A
- Criterion B
- Criterion C
- Criterion D
key-concepts:
  - "Systems"
related_concepts:
  - "Energy"
  - "Function"
  - "Patterns"
global-contexts:
  - "Scientific and Technical Innovation"
statement_of_inquiry: Understanding how components are connected within a system allows us to predict, diagnose, and design solutions to real problems.
formula: 'V = IR. Series: same current everywhere. Parallel: branch currents add up.'
download_url: ''
download_label: Investigation Pack PDF
teacher_moves:
- title: Start with the Christmas lights
  description: One bulb dies, the whole string goes dark. Why? This is a real problem students have encountered. The physics explains a frustration they have already felt.
- title: Build before you diagram
  description: If you have circuit kits, build the series circuit physically before drawing the diagram. Students who see the bulb light up understand complete circuits viscerally.
- title: The binary search is a bonus
  description: Finding the broken bulb in a string of 100 is secretly a computer science algorithm. Students who discover the half-and-half strategy have invented binary search, which needs at most 7 tests for 100 bulbs.
difficulty: exceeding
duration: "2–3 lessons"
hook: "One bulb breaks and the whole string of lights goes dark. Another string keeps shining. What is the difference, and how do you find the broken bulb fast?"
warmup: "Draw how you think the wires connect the bulbs in a string of fairy lights. Compare with a partner: if one bulb broke in your drawing, would the others stay on?"
timeline: '0-10 min: Fairy lights hook and warmup. | 10-25 min: Build series and parallel circuits with three bulbs. | 25-40 min: Measure voltages and record. | 40-50 min: Part A questions. | Lessons 2-3: Part B analysis, the binary search challenge and the Part C design task.'
self_check:
- level: Getting started
  items:
  - I built a series circuit and a parallel circuit with three bulbs
- level: Making progress
  items:
  - I measured the voltage across each bulb with a voltmeter in parallel
- level: Going deeper
  items:
  - I can state the rule for how voltage divides in series and in parallel
- level: Extending
  items:
  - I can use V = IR to calculate the current in a lighting design
sentence_starters:
  approaching:
  - When I removed one bulb from the series circuit...
  - The voltmeter read...
  meeting:
  - In a series circuit, the voltage...
  - In a parallel circuit, each bulb...
  exceeding:
  - Using V = IR, the current in each branch is...
  - A parallel design is safer because...
misconceptions:
- myth: Current is used up by the bulbs
  why: The bulbs 'use' electricity, so students expect less current after each one
  truth: In a series circuit the current is the same everywhere, before and after each bulb. What the bulbs transfer is energy, not current.
- myth: A battery stores current
  why: Batteries 'run out'
  truth: A battery stores chemical energy and provides a voltage that pushes charge around the circuit. The charges are already in the wires; the battery gives them energy.
- myth: The bulb nearest the battery is brightest
  why: Students picture electricity arriving at one bulb first
  truth: In a series circuit of identical bulbs, every bulb is equally bright, because the same current flows through each one.
listen_for:
- level: 3-4
  phrase: In series they all go off when one breaks
- level: 5-6
  phrase: In series the 6 V is shared, about 2 V across each bulb; in parallel each bulb gets the full 6 V
- level: 7-8
  phrase: Each parallel branch connects straight across the supply, so it gets the full voltage and draws its own current, which is why the total current is the sum of the branch currents
quick_check:
- q: In which type of circuit does removing one bulb turn off all the others?
  a: A series circuit, because there is only one path for the current, so a break anywhere stops it everywhere.
  type: recall
- q: A circuit has a 12 V battery and a resistance of 4 Ω. Calculate the current.
  a: I = V ÷ R = 12 ÷ 4 = 3 A.
  type: apply
- q: Using a half-and-half (binary search) strategy, what is the most tests you need to find one broken bulb among 100?
  a: 7, because each test halves the number of suspects (100, 50, 25, 13, 7, 4, 2, 1) and 2 to the power 7 = 128 is the first power of 2 above 100.
  type: extend
exit_ticket:
- Draw a parallel circuit with a cell and two bulbs, each with its own switch.
- Three identical bulbs in series share a 6 V supply. What is the voltage across each?
- Why are the lights in your home wired in parallel?
journal_prompts:
- Where in your home or school do you think circuits are in series, and where in parallel?
- How did the half-and-half strategy change how you searched for the broken bulb?
differentiated:
  approaching: Build the circuits from the picture cards and complete the voltage table.
  meeting: Build both circuits, measure the voltages and write the rule for each type of circuit.
  exceeding: Complete the Part C design, including the current calculation and safety concerns.
seo_title: "The Circuit Detective: Series and Parallel Circuits Task"
seo_description: "Series and parallel circuits through a diagnostic problem: build circuits, measure voltages, use V = IR and design a safe lighting system. MYP Criteria A to D, Grades 8-9."
lastmod: 2026-12-05
eal_unit: "electricity-and-magnetism"
---



## The Hook

Show a photo or video of a string of old-style Christmas lights (series circuit): when one bulb is pulled out, the entire string goes dark.

Then show a string wired in parallel: when one bulb is removed, the rest stay lit.

Ask: **"Why does the first string go completely dark, but the second one doesn't?"**

Then: **"If you had 100 lights in a series string and one was broken, how would you find it without testing all 100?"**

This diagnostic problem is the investigation.

---

## Core Concept: Series and Parallel Circuits

**Series circuit:** Components connected end-to-end in a single loop. Current is the same everywhere. If one component breaks, the circuit breaks.

**Parallel circuit:** Components connected in separate branches. Each branch has its own path for current. If one branch breaks, the others continue working.

### Ohm's Law: \\(V = IR\\)

- **V** = voltage (the push, measured in volts)
- **I** = current (the flow, measured in amps)
- **R** = resistance (the opposition, measured in ohms)

### Key relationships:
- **Series:** \\(R_{\text{total}} = R_1 + R_2 + R_3\\)
- **Parallel:** \\(\frac{1}{R_{\text{total}}} = \frac{1}{R_1} + \frac{1}{R_2} + \frac{1}{R_3}\\)

---

## Tiered Tasks

**How this task is assessed:** the whole task is assessed against the criteria below, each on the full 0 to 8 band. The parts are tiers of challenge, not separate assessments or level caps: every student is marked on the same strands of each criterion, and the later parts give students the chance to show the higher-level descriptors.

- **Criterion A, Knowing and understanding:** scientific knowledge; applying it to solve problems; analysing information to make judgements.
- **Criterion B, Inquiring and designing:** the problem or question to test; a hypothesis that can be tested; the variables and how the data will be collected; the method.
- **Criterion C, Processing and evaluating:** presenting the data; interpreting the results with scientific reasoning; how far the results support the hypothesis; how reliable the method was; improvements or extensions.
- **Criterion D, Reflecting on the impacts of science:** how science is applied to a problem or issue; the implications of using it; scientific language; documenting sources.

### Part A: Getting started

1. Draw a series circuit with a battery and 3 bulbs. Draw a parallel circuit with a battery and 3 bulbs.
2. In which circuit does removing one bulb turn off all the others? Explain why.
3. A circuit has a 12V battery and a resistance of 4Ω. Calculate the current using \\(I = \frac{V}{R}\\).

### Part B: Building up

You will build a series circuit with 3 identical bulbs and measure the voltage across each bulb, then do the same with a parallel circuit.

1. **(Criterion B)** Before building, write a hypothesis about how the voltage will divide in each circuit, with a reason, and say how you will connect the voltmeter
2. **(Criterion C)** Record your measurements in a table
3. Describe the pattern: how does voltage divide in series compared with parallel?
4. State a general rule for each type of circuit, and say whether your hypothesis was supported

### Part C: Going further

You are designing the lighting system for a new school building. The principal wants:
- If one light breaks, the others must stay on
- The system must be energy efficient
- Maintenance staff need to be able to identify which light is broken quickly

Design the system. Draw the circuit diagram. Explain your choices using Ohm's law. The building uses 20 identical lamps, each with a resistance of 960 Ω, on a 240 V mains supply: calculate the current through each lamp and the total current. Discuss the implications of your design: energy use, cost, ease of maintenance and safety (fuses or circuit breakers, insulation, who is allowed to work on mains wiring).

**Answers for the teacher:** in parallel, each lamp has the full 240 V across it, so I = 240 ÷ 960 = 0.25 A per lamp and 20 × 0.25 = 5 A in total (each lamp is 60 W). One broken lamp leaves the others on, and a lamp that is not lit is easy to spot. Splitting the lamps over two or more circuits, each with its own circuit breaker, means a fault does not black out the whole building.

---

## Teaching Notes

If you have circuit kits, build both circuits physically. If not, use the [circuits virtual lab](/labs/circuits/). The Christmas lights hook requires no equipment: describe the scenario or show a photo.

**Safety:** students use only low-voltage cells or power packs (12 V or less). Mains electricity (240 V or 110 V) is never used in student practicals, and old light strings must not be opened or plugged in for demonstrations. Bulbs and resistors get hot: let them cool before handling. If a wire gets hot, disconnect it straight away, as it may be a short circuit.

The diagnostic problem ("find the broken bulb in 100") is a genuine computer science problem (binary search). Test the first 50 bulbs as a block with a continuity tester: if the fault is there, split those 50 in half, and so on. At most 7 tests are needed for 100 bulbs. Students who discover the half-and-half strategy have invented one of the most important algorithms in computing.
