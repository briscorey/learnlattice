---
title: "Expressions, Equations and Sequences: a Free MYP Algebra Unit (Grades 7–8)"
card_title: "Expressions, equations and sequences"
seo_title: "Free MYP Algebra Unit: Equations and Sequences (Grades 7–8)"
description: "A free seven-week MYP algebra unit for Grades 7–8: explainers, worksheet generators at named levels, Criterion B investigations, a formative checkpoint, a Criterion D task and a summative, in teaching order."
seo_description: "A free seven-week MYP algebra unit for Grades 7–8 in teaching order: explainers, worksheets, Criterion B investigations, a Criterion D task and a test."
date: 2026-12-08
url: "/sequences/algebra-unit/"
layout: "unit"
share_image: "img/og/units/algebra.jpg"
search_subjects: ["Mathematics"]
# Plain-text maths, as on the generator pages: no KaTeX, so this sign-up page loads no third-party script.
math: false
# The week-by-week plan below was drafted for the owner to check before launch.
owner_review: true
review_notes:
  - "Week-by-week plan: the order of lessons and the level named for each generator"
  - "Algebra pack 1 preview (weeks 2 to 4) and its waitlist wording"
grades: "Grades 7–8"
myp_years: "MYP Years 2–3"
length: "About 7 weeks"
lessons_per_week: "about 4 lessons a week"
# MYP framing (rendered in the overview). Key concept and global context link to their term pages.
myp_key_concept: "Relationships"
myp_key_concept_why: "Every week asks how two things are connected: an expression and its equivalent, a position and its term, use and cost."
related_concepts: ["Equivalence", "Generalisation", "Model"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use rules and models to predict, design and decide, from staircases to phone plans."
soi: "Representing relationships in equivalent forms lets us generalise patterns and build models that support predictions and decisions."
inquiry_questions:
  factual:
    - "What makes two expressions equivalent?"
    - "How do you find the nth term of a linear sequence?"
  conceptual:
    - "How can one relationship be shown as a pattern, a table, a rule and a graph?"
    - "Why does a constant difference always give a linear rule?"
  debatable:
    - "If a rule works for the first ten terms, has it been proved?"
    - "Can a straight-line model be trusted to choose the best phone plan?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Generators every week, the week 3 checkpoint and the week 7 mixed review (formative)." }
  - { letter: "B", name: "Investigating patterns", how: "The Staircase Problem, linear growth and the starting number, then the Growing Garden summative." }
  - { letter: "C", name: "Communicating", how: "Practised throughout: written justifications, and marking the annotated exemplar against the strands." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "The Mobile Phone Plan Problem in week 6, with its rubric and mark scheme." }
# The pack preview box reads data/shop.yaml (this pack's title, planned contents, release and waitlist tag).
pack_id: "g7-algebra-expanding-factorising"
pack_label: "Algebra pack 1"
pack_weeks: "weeks 2 to 4"
# Weeks -> lessons -> steps. Each step links a real page; the layout fails the Hugo build if one is missing,
# hidden or retired, and a generator step must be a live skill in data/worksheets.yaml.
# kind: hook | explainer | worked | interactive | generator | investigation | exemplar | checkpoint | practice | task | summative | reflect
# level / level_to: bronze | silver | gold (generator steps; the link opens the first level). mix: the mixed generator's skills.
# stretch: true marks an optional card for students who are ready (most often Grade 8).
weeks:
  - title: "Expressions and equivalence"
    question: "When are two expressions the same?"
    icon: "puzzle"
    lessons:
      - focus: "Why algebra?"
        steps:
          - { kind: hook, page: "/resources/btc-four-consecutive-numbers/", why: "Add any four consecutive numbers and compare the totals. A pattern appears that only algebra can explain." }
      - focus: "Like terms"
        steps:
          - { kind: generator, page: "/worksheets/algebra/simplifying-expressions/", level: bronze, why: "Model two questions on the board, then let the generator set the rest. One letter and numbers only." }
      - focus: "More letters, negatives"
        steps:
          - { kind: generator, page: "/worksheets/algebra/simplifying-expressions/", level: silver, why: "Two or three letters and negatives. The worked solutions colour each family of like terms." }
      - focus: "Substitution"
        steps:
          - { kind: worked, page: "/worked-examples/substitution.html", title: "Substituting into a formula", why: "One formula evaluated a step at a time, powers before multiplying, before students try their own." }
          - { kind: generator, page: "/worksheets/algebra/substitution/", level: bronze, level_to: silver, why: "Positive whole numbers first, then negatives in brackets, powers and BIDMAS." }
  - title: "Expanding brackets"
    question: "How does a rectangle explain 3(x + 4)?"
    icon: "ruler"
    lessons:
      - focus: "The area model"
        steps:
          - { kind: explainer, page: "/resources/understand-expanding-brackets/", why: "An animated area model shows why 3(x + 5) = 3x + 15, then the three classic mistakes." }
      - focus: "Practise expanding"
        steps:
          - { kind: generator, page: "/worksheets/algebra/expanding-brackets/", level: bronze, why: "a(x + b) with positive numbers. Print one version per table and swap to check." }
      - focus: "Negatives, expand and simplify"
        steps:
          - { kind: generator, page: "/worksheets/algebra/expanding-brackets/", level: silver, level_to: gold, why: "Negatives and subtraction at silver; a letter outside and expand-and-simplify at gold." }
      - focus: "Squares from tiles"
        steps:
          - { kind: hook, page: "/resources/the-growing-squares/", why: "Build a square, then a bigger one around it. The tiles you add are a first look at the difference of two squares." }
          - { kind: generator, page: "/worksheets/algebra/expanding-double-brackets/", level: bronze, stretch: true, why: "For Grade 8 or early finishers: (x + a)(x + b) with the grid method in colour." }
  - title: "Factorising and the checkpoint"
    question: "How do you run expanding backwards?"
    icon: "cycle"
    lessons:
      - focus: "Expanding in reverse"
        steps:
          - { kind: explainer, page: "/resources/understand-factorising-expressions/", why: "The area model packs 6x + 15 back into 3(2x + 5). Highest common factor first, always." }
      - focus: "Practise factorising"
        steps:
          - { kind: generator, page: "/worksheets/algebra/factorising/", level: bronze, level_to: silver, why: "Take out a number, then negatives and letters in the highest common factor." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/algebra/mixed-algebra-practice/", level: silver, mix: "1256", why: "Expand, factorise, simplify and substitute, shuffled on one sheet. Use the online mode to mark as students type, then group students by the coloured tags they miss." }
      - focus: "Respond to the checkpoint"
        steps:
          - { kind: generator, page: "/worksheets/algebra/mixed-algebra-practice/", level: bronze, mix: "1256", why: "Re-teach: untick the skills a student has secured, so the sheet targets only the gaps." }
          - { kind: generator, page: "/worksheets/algebra/factorising/", level: gold, stretch: true, why: "Powers and three terms, for students who were secure at silver." }
  - title: "Solving equations"
    question: "What stays balanced when you change both sides?"
    icon: "scales"
    lessons:
      - focus: "Balance"
        steps:
          - { kind: hook, page: "/resources/the-weighing-puzzle/", why: "Marbles, pencil cases and erasers on a scale: students solve an equation before they write one." }
          - { kind: interactive, page: "/interactives/algebra.html", title: "Algebra: the balance scale", why: "Do the same to both sides and watch the scale stay level." }
      - focus: "One and two steps"
        steps:
          - { kind: worked, page: "/worked-examples/solving-linear-equation.html", title: "Solving a linear equation", why: "Reveal one line of working at a time and ask the class to predict the next one." }
          - { kind: generator, page: "/worksheets/algebra/solving-equations/", level: bronze, why: "One step with whole-number answers, so every student starts with success." }
      - focus: "Letter on both sides"
        steps:
          - { kind: generator, page: "/worksheets/algebra/solving-equations/", level: silver, level_to: gold, why: "Two steps and negatives, then the letter on both sides: the skill the week 6 task needs for break-even points." }
      - focus: "Equations with brackets"
        steps:
          - { kind: generator, page: "/worksheets/algebra/equations-with-brackets/", level: bronze, level_to: silver, why: "Week 2 comes back: expand, then balance and check." }
          - { kind: generator, page: "/worksheets/algebra/inequalities/", level: bronze, stretch: true, why: "For Grade 8: the same balance steps with < and >, and a number line for the answer." }
  - title: "Sequences and the nth term"
    question: "How can you find any term without counting?"
    icon: "graph"
    lessons:
      - focus: "Growing patterns"
        steps:
          - { kind: explainer, page: "/understand/growing-patterns/", why: "Drag a slider to grow a pattern; the table and graph update, and students find and justify the rule." }
      - focus: "The nth term"
        steps:
          - { kind: worked, page: "/worked-examples/nth-term.html", title: "Finding the nth term", why: "The common difference and the zero term, one step at a time." }
          - { kind: generator, page: "/worksheets/algebra/nth-term/", level: bronze, why: "Increasing sequences of whole numbers. The solutions colour the difference and the zero term." }
      - focus: "Investigate"
        steps:
          - { kind: investigation, page: "/resources/the-staircase-problem-algebra-investigation/", why: "How many blocks for a staircase 100 steps high? From counting to a formula and an argument." }
      - focus: "From tables to rules"
        steps:
          - { kind: investigation, page: "/resources/investigating-linear-growth-patterns/", why: "Matchstick and tile patterns: organise a table, spot the linear rule, write it in algebra." }
          - { kind: generator, page: "/worksheets/algebra/nth-term/", level: silver, why: "Decreasing sequences, a given term and \"is 100 in the sequence?\" for homework." }
  - title: "Generalise, justify, model"
    question: "When can a rule be trusted?"
    icon: "compass"
    lessons:
      - focus: "Change one part"
        steps:
          - { kind: investigation, page: "/resources/does-the-starting-number-matter/", why: "Same difference, new start: what changes in the rule, the table and the graph?" }
      - focus: "What a strong answer looks like"
        steps:
          - { kind: exemplar, page: "/resources/criterion-b-exemplar-number-patterns/", why: "Students mark three sample responses against the Criterion B strands before writing their own." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, page: "/resources/the-mobile-phone-plan-problem/", why: "Model three phone plans as linear functions, find the break-even points and recommend a plan. Rubric and mark scheme included." }
          - { kind: generator, page: "/worksheets/algebra/rearranging-formulas/", level: bronze, stretch: true, why: "Warm-up for confident students: turn a cost formula round to find the minutes or gigabytes." }
          - { kind: task, page: "/resources/modelling-taxi-fares/", stretch: true, why: "Extension for Grade 8: a taxi fare model from receipts, gradient and intercept in context." }
  - title: "Review and assess"
    question: "What do you know, and how will you show it?"
    icon: "star"
    lessons:
      - focus: "Mixed review"
        steps:
          - { kind: checkpoint, page: "/worksheets/algebra/mixed-algebra-practice/", level: gold, why: "All six skills at gold, shuffled. Versions A to D give neighbouring tables different numbers on the same kinds of question." }
      - focus: "Practise Criterion B"
        steps:
          - { kind: practice, page: "/resources/criterion-b-assessment-number-patterns/", why: "Growing L-shapes in the same five parts as the summative, with a rubric and three annotated samples: a dress rehearsal." }
      - focus: "Summative"
        steps:
          - { kind: summative, page: "/resources/summative-criterion-b-growing-garden-sequences/", why: "Predict the tiles for week 50 without drawing 50 diagrams, then justify the rule. Rubric, mark scheme and annotated samples included." }
      - focus: "Reflect"
        steps:
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Students rate their own work against student-friendly descriptors and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question worth arguing about, then moves from **explain** to **practise** to **investigate**. The generators make a new sheet every click, so the level named on each card is a starting point: move a student up to the next level as soon as they are secure. Cards marked **Stretch** are optional and suit Grade 8 classes or early finishers.

The unit builds one idea: the same relationship can be written in different but equivalent forms. In week 2 students see that 3(x + 4) and 3x + 12 are the same expression; in week 5 the pattern 5, 8, 11, 14 becomes the rule 3n + 2; in week 6 a phone plan becomes a straight-line model they can solve and compare.

## Assessment at a glance {#assessment}

- **Formative:** the week 3 checkpoint (mixed practice at silver) and the week 7 mixed review at gold. Both mark themselves in the online mode.
- **Criterion D:** the Mobile Phone Plan Problem in week 6 (two lessons), with a rubric, a task-specific mark scheme and sample answers.
- **Criterion B summative:** the Growing Garden in week 7 (one lesson), after a full practice task with marking notes.

## Adapting the unit {#adapt}

- **Grade 7 classes:** skip the Stretch cards and give week 5 an extra lesson on the nth term at bronze.
- **Grade 8 classes:** add the double brackets and inequalities cards, and swap in Modelling Taxi Fares as the Criterion D task.
- **Multilingual learners:** every investigation has sentence starters at three levels, and the generator worked solutions show each step in colour, so the method is visible before the English is secure.
