---
title: "Moles: a Free MYP Chemistry Unit (Grades 9–10)"
card_title: "Moles"
seo_title: "Free MYP Moles Unit Plan: Chemistry, Grades 9–10"
description: "A free seven-week MYP Sciences unit on moles for Grades 9–10: counting by weighing, molar mass, formulas from masses, reacting masses, limiting reactants, yield, concentration and gas volumes. A comic, a mole explorer, practicals, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP moles unit for Grades 9–10: molar mass, reacting masses, limiting reactants and yield, with practicals, worksheets and Criteria A to D."
date: 2026-12-30
url: "/sequences/moles-unit/"
layout: "unit"
share_image: "img/og/units/moles.jpg"
search_subjects: ["Chemistry", "Science"]
search_terms: ["moles unit", "moles unit plan", "stoichiometry unit", "quantitative chemistry unit", "the mole unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "In IGCSE and GCSE, most calculations with moles are for Extended and Higher classes. The page says what other classes can do."
grades: "Grades 9–10"
myp_years: "MYP Years 4–5"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "A mass that we can weigh tells us about a number of particles that we cannot see."
related_concepts: ["Evidence", "Models", "Consequences"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use measurement to make the right amount of a substance, and what happens when they use too much."
soi: "When we can count particles by weighing them, we can predict what a reaction needs, test our ideas and use only what we need."
inquiry_questions:
  factual:
    - "What is a mole?"
    - "What does a limiting reactant do?"
  conceptual:
    - "Why do equal moles not have equal masses?"
    - "Why is a balanced equation not always a true equation?"
  debatable:
    - "When is a prediction good enough to act on?"
    - "Who should decide how much fertiliser a farmer may use?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Baking Soda Mystery in week 5 and The Moles Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "The Fizz Limit in week 6: when does more powder stop making more gas?" }
  - { letter: "C", name: "Processing and evaluating", how: "The Formula in the Fire in week 3: is it really MgO?" }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Bread From the Air in week 7: how much fertiliser is too much?" }
unit_ui:
  theme: "chemistry"
  subject: "Chemistry"
  subject_url: "/subjects/chemistry/"
  crumb: "Moles unit"
  sub: "a complete MYP chemistry unit, lesson by lesson"
  lead: "From <em>a dozen eggs</em> to the reaction that feeds half the world: every lesson links a free comic, explorer, practical, worksheet, task or test, in teaching order."
  symbols: ["mol", "g", "n", "M", "→", "6.02"]
  tiles: ["1 mol of carbon = 12 g", "n = m ÷ M", "2Mg + O₂ → 2MgO", "4.20 g → 2.65 g", "the acid runs out at 3.5 g"]
  concepts_note: "Models in weeks 1 and 2, evidence in weeks 3 to 6, consequences in week 7."
  investigate: "Practicals and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "Count what you cannot see"
    question: "How do you count atoms with a balance?"
    icon: "scales"
    lessons:
      - focus: "A number, like a dozen"
        steps:
          - { kind: comic, page: "/comics/does-a-mole-of-everything-weigh-the-same/", title: "Does a mole of everything weigh the same?", why: "Stop after panel 2. Everybody writes a reason why the iron side goes down." }
          - { kind: words, page: "/eal/moles/", title: "Moles: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Weigh a mole"
        steps:
          - { kind: interactive, page: "/interactives/moles.html", title: "Mole Explorer: weigh a mole", why: "First, weigh 100 grains of rice and use that to count a whole cup without counting. Then do the same with atoms." }
      - focus: "Read a formula"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: bronze, mix: "1", title: "Relative formula mass", meta: "Bronze suits Grade 9", why: "Look at the brackets: in Ca(OH)₂ the 2 is for the O and the H." }
  - title: "Grams and moles"
    question: "Which way do I divide?"
    icon: "calculator"
    lessons:
      - focus: "There and back"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: bronze, mix: "2", title: "Moles and mass", meta: "Bronze suits Grades 9–10", why: "Ask before each answer: more than one mole, or less? A student who writes 5 mol for 8 g of NaOH will see the mistake." }
      - focus: "A very large number"
        steps:
          - { kind: generator, page: "/worksheets/number/standard-form/", level: bronze, title: "Standard form", meta: "A maths maker, 10 minutes", why: "A quick check. Students who are not sure about powers of ten will get lost in the next lesson." }
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: silver, mix: "3", title: "Particles", meta: "Silver suits Grade 10", why: "Moles × 6.02 × 10²³. Then ask how many atoms are in the molecules." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/chemistry/moles/", level: bronze, title: "Checkpoint: formula mass and moles", meta: "10 questions, calculator", why: "Everything later stands on this. Re-teach before week 3 if a third of the class divides the wrong way." }
  - title: "What is it made of?"
    question: "Can a balance find a formula?"
    icon: "molecule"
    lessons:
      - focus: "How much of it is iron?"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: silver, mix: "5", title: "Percentage by mass", meta: "Silver suits Grade 10", why: "The same question a farmer asks about a bag of fertiliser. Week 7 comes back to it." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-formula-in-the-fire-criterion-c/", why: "Six groups burn magnesium. The masses are a little low every time, and that is the most interesting part." }
      - focus: "Any formula"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: gold, mix: "5", title: "Empirical formulas", meta: "Gold suits Grade 10", stretch: true, why: "Grams to moles, divide by the smallest, then whole numbers. A ratio of 1.5 needs doubling, not rounding." }
  - title: "Read the recipe"
    question: "How much can I make?"
    icon: "clipboard"
    lessons:
      - focus: "Balance it first"
        steps:
          - { kind: game, page: "/games/reaction-bench/", title: "Reaction Bench", meta: "10 minutes", why: "A fast warm-up on balancing. If your class has never balanced an equation, use the bricks lesson in the notes below first." }
          - { kind: generator, page: "/worksheets/science/chemistry/balancing-equations/", level: silver, title: "Balancing equations", meta: "Silver suits Grade 9", why: "One page. The big numbers are the recipe that the next lesson needs." }
      - focus: "Grams, moles, moles, grams"
        steps:
          - { kind: worked, page: "/worked-examples/reacting-masses.html", title: "Reacting masses, step by step", why: "Problems 1 and 2 today. Keep the four boxes on the board for the rest of the unit." }
      - focus: "Your turn"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: gold, mix: "7", title: "Reacting masses", meta: "Gold suits Grade 10", why: "The worked solutions follow the same four boxes. Start with six questions, not twelve." }
  - title: "Which equation is true?"
    question: "Balanced. But does it happen?"
    icon: "fire-triangle"
    lessons:
      - focus: "The Baking Soda Mystery"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/the-baking-soda-mystery/", title: "The Baking Soda Mystery", meta: "2 lessons, one practical", why: "Three balanced equations, three predicted masses and one balance. Predict first, heat second." }
      - focus: "How much did we lose?"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: gold, mix: "9", title: "Percentage yield", meta: "Gold suits Grade 10", why: "Use the class's own results as the first question. Then print a page." }
  - title: "What runs out first?"
    question: "Is more always more?"
    icon: "flask"
    lessons:
      - focus: "Mix and see"
        steps:
          - { kind: interactive, page: "/interactives/moles.html#react", title: "Mole Explorer: what runs out?", meta: "The second view", why: "Before you say 'limiting reactant', ask students to make a mix with nothing left over." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-fizz-limit-criterion-b/", why: "Baking soda, vinegar and a balloon. Students calculate where the graph goes flat, then plan a test that can show it." }
      - focus: "Find the limit"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: gold, mix: "8", title: "Limiting reactant", meta: "Gold, for Extended and Higher classes", stretch: true, why: "Two masses in the question mean: find the moles of both." }
  - title: "Use it and show it"
    question: "How much is too much?"
    icon: "seedling"
    lessons:
      - focus: "In water and in air"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/moles/", level: silver, mix: "46", title: "Concentration and gas volumes", meta: "Silver suits Grade 10", why: "Change cm³ to dm³ on its own line, every time. This is not on the test, so leave it out if you are short of time." }
          - { kind: lab, page: "/labs/titration/", stretch: true, title: "Titration: how much acid is in vinegar?", meta: "For Grade 10, one extra lesson", why: "Concentration becomes a tool: stop on the right drop, take three readings that agree and work out the acid in two vinegars." }
          - { kind: game, page: "/games/topics/moles/", title: "Moles review games", meta: "Teams on the board, no calculator", why: "The last twenty minutes. The questions go from formula mass to reacting masses, with a few on concentration." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/bread-from-the-air-criterion-d/", why: "Six source cards about the reaction that feeds half the world. Students advise a valley with a green river." }
      - focus: "The Moles Test"
        steps:
          - { kind: summative, page: "/resources/the-moles-test-criterion-a/", why: "Four parts that match the levels, from formula mass to an air filter for a spacecraft. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question. Students meet an idea with something they can see or weigh, and calculate second. The worksheet maker lets you choose the topic, so each card opens a page of only the questions for that lesson. Cards marked **Stretch** are optional.

**One picture for the whole unit.** Draw four boxes on the board in week 4: **grams → moles → moles → grams**. Every calculation in weeks 4 to 6 is a walk along these boxes.

**What you need.** Rice and a balance in week 1. Baking soda, crucibles and burners in week 5. Baking soda, vinegar and balloons in week 6, if students try their plans. Each lesson page has its own safety notes, so read them first and check your lab rules.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Moles Test, week 7, 60 minutes.
- **Criterion B:** The Fizz Limit, week 6, one or two lessons.
- **Criterion C:** The Formula in the Fire, week 3, two lessons.
- **Criterion D:** Bread From the Air, week 7, two lessons.

All four are for Grades 9–10. They are on one page, with student papers and teacher copies: [the chemistry assessment set](/assessment/chemistry/).

## Adapting the unit {#adapt}

- **Grade 9 classes:** teach weeks 1 to 3 and Bread From the Air. That is a unit of about four weeks. Keep reacting masses for Grade 10.
- **Standard, Core and Foundation classes:** relative formula mass and percentage by mass are for everyone. In IGCSE and GCSE, most calculations with moles are for Extended and Higher.
- **Short of time:** leave out the stretch cards, the concentration lesson and one of the Criterion tasks.
- **A class that cannot balance equations yet:** add [Balancing Equations With Bricks](/resources/balancing-equations-with-bricks/), two lessons, at the start of week 4.
- **What comes before:** the [chemical reactions unit](/sequences/reactions-unit/) for Grades 7–9 has conservation of mass and word equations.
- **What comes next:** the [acids and alkalis unit](/sequences/acids-unit/) has neutralisation. With concentration in mol/dm³, a Grade 10 class can go on to titrations.
- **Multilingual learners:** the [word bank](/eal/moles/) has pictures, simple meanings and read-aloud. *Mole*, *yield* and *concentration* have a different everyday meaning.
