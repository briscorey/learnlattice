---
title: "Quadratics: a Free MYP Maths Unit (Grades 9–10)"
card_title: "Quadratics"
seo_title: "Free Quadratics Unit Plan: MYP Maths, Grades 9–10"
description: "A free seven-week MYP Mathematics unit on quadratics for Grades 9–10: double brackets, factorising, curved patterns, parabolas, completing the square and the formula. A comic, a parabola explorer, games, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP quadratics unit for Grades 9–10: factorising, parabolas, completing the square and the formula, with worksheets and Criteria A to D."
date: 2026-12-30
url: "/sequences/quadratics-unit/"
layout: "unit"
share_image: "img/og/units/quadratics.jpg"
search_subjects: ["Mathematics"]
search_terms: ["quadratics unit", "quadratic equations unit", "quadratics unit plan", "quadratic functions unit", "parabola unit", "grade 10 unit plan"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "Weeks 5 and 6 are usually Extended content. The page says what a Standard class can leave out."
grades: "Grades 9–10"
myp_years: "MYP Years 4–5"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Form"
myp_key_concept_why: "One quadratic can be expanded, factorised or written with a completed square, and each form shows something new."
related_concepts: ["Equivalence", "Patterns", "Models"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How one kind of curve describes water, bridges and prices, and helps people to decide before they build."
soi: "When we change the form of a rule, we keep its value and find new facts, and those facts help us to model and decide."
inquiry_questions:
  factual:
    - "What are the roots and the turning point of a parabola?"
    - "How do you complete the square?"
  conceptual:
    - "Why is it useful to write the same rule in three ways?"
    - "Why do some quadratic equations have no solution?"
  debatable:
    - "Is the formula better than factorising?"
    - "How much can you trust a curve that fits only three points?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Complete the Square with Tiles in week 5 and The Quadratics Test in week 7." }
  - { letter: "B", name: "Investigating patterns", how: "Quadratic Sequences and Matchstick Grids in week 3." }
  - { letter: "C", name: "Communicating", how: "The Fountain in week 6: one jet of water, three forms of its rule." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "The Ticket Price in week 4, then The Carnival Arch in week 7." }
unit_ui:
  theme: "algebra"
  subject: "Algebra"
  subject_url: "/subjects/algebra/"
  crumb: "Quadratics unit"
  sub: "a complete MYP algebra unit, lesson by lesson"
  lead: "From <em>a garden with two bare strips</em> to a carnival float under an arch: every lesson links a free comic, game, explorer, worksheet, task or test, in teaching order."
  symbols: ["x²", "±", "√", "= 0", "( )²", "y"]
  tiles: ["(x + 3)² = x² + 6x + 9", "x² + 5x + 6 = (x + 2)(x + 3)", "roots: 1 and 3", "lowest point: (2, −1)", "6x tiles need a corner of 9"]
  concepts_note: "Equivalence in weeks 1, 2 and 5, patterns in week 3, models in weeks 4, 6 and 7."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/algebra/"
weeks:
  - title: "Two brackets"
    question: "Is (x + 3)² the same as x² + 9?"
    icon: "puzzle"
    lessons:
      - focus: "Two bare strips"
        steps:
          - { kind: comic, page: "/comics/is-x-plus-3-squared-x-squared-plus-9/", title: "Is (x + 3)² the same as x² + 9?", why: "Stop after panel 4. Students sketch the garden and find the area of one bare strip before they read on." }
          - { kind: words, page: "/eal/quadratics/", title: "Quadratics: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Every part meets every part"
        steps:
          - { kind: generator, page: "/worksheets/algebra/expanding-double-brackets/", level: bronze, title: "Expanding double brackets", meta: "Bronze suits Grade 9", why: "The worked solutions draw the grid. Ask students to draw it too for the first five questions." }
      - focus: "Watch the signs"
        steps:
          - { kind: generator, page: "/worksheets/algebra/expanding-double-brackets/", level: silver, title: "Expanding double brackets", meta: "Silver suits Grade 10", why: "Move on when a student has five right in a row. Minus signs are the main reason for mistakes here." }
  - title: "Undo it"
    question: "Which two numbers multiply to 6 and add to 5?"
    icon: "group"
    lessons:
      - focus: "Make one rectangle"
        steps:
          - { kind: game, page: "/games/tile-garden/", title: "Tile Garden", meta: "Gold level, 10 to 15 minutes", why: "Turn tiles into one full rectangle. The two sides are the two brackets, so factorising becomes something to see." }
      - focus: "If a product is 0"
        steps:
          - { kind: generator, page: "/worksheets/algebra/quadratics/", level: bronze, title: "Quadratic equations", meta: "Bronze suits Grades 9–10", why: "Before you start, ask: if two numbers multiply to 0, what do you know? The whole method comes from the answer." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/algebra/quadratics/", level: bronze, title: "Checkpoint: solve by factorising", meta: "10 questions", why: "Look for students who divide by x and lose the solution x = 0, or who write 2 and 3 when the roots are −2 and −3." }
  - title: "Patterns that curve"
    question: "How many matchsticks make a grid of any size?"
    icon: "graph"
    lessons:
      - focus: "The gaps between the gaps"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/investigating-quadratic-patterns/", title: "Quadratic Sequences", meta: "1 or 2 lessons", why: "Growing squares, handshakes and triangles all have something in common: the second difference stays the same." }
      - focus: "Criterion B task"
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/matchstick-grids-criterion-b/", why: "Build it, find a rule, test it and prove it from the picture. Ready to print, 60 minutes." }
  - title: "The parabola"
    question: "What does each number in the rule do to the curve?"
    icon: "eye"
    lessons:
      - focus: "Drag the curve"
        steps:
          - { kind: interactive, page: "/interactives/parabolas.html", title: "Parabola Explorer", why: "Move the curve and watch its rule change in three forms. Then students match a target curve." }
      - focus: "The best price"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/three-act-the-ticket-price/", title: "The Ticket Price", meta: "3-Act Task, 1 or 2 lessons", why: "A higher price sells fewer tickets. The money follows a parabola, and the turning point answers the question." }
  - title: "Complete the square"
    question: "One corner is missing. How big is it?"
    icon: "brick"
    lessons:
      - focus: "Build it with tiles"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/complete-the-square-with-tiles/", title: "Complete the Square with Tiles", meta: "2 lessons", why: "Six long tiles and a hole in the corner. The same picture gives the turning point, and then a way to solve any quadratic." }
      - focus: "Do it without tiles"
        steps:
          - { kind: generator, page: "/worksheets/algebra/quadratics/", level: gold, title: "Quadratic equations", meta: "Gold suits Extended classes", stretch: true, why: "Completed square form, turning points and exact answers with square roots." }
  - title: "Solve and explain"
    question: "Which method would you choose, and why?"
    icon: "chat"
    lessons:
      - focus: "The formula"
        steps:
          - { kind: generator, page: "/worksheets/algebra/quadratics/", level: silver, title: "Quadratic equations", meta: "Silver suits Grade 10", why: "Each question has a tag that names a method. Cover the tags and ask students to choose for themselves." }
      - focus: "Criterion C task"
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-fountain-criterion-c/", why: "One jet of water, three forms of its rule. Students say what each form shows, then design a second jet." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/algebra/quadratics/", level: silver, title: "Checkpoint: choose a method", meta: "10 questions, online or on paper", why: "Give each student one method to work on before the test. Bronze is ready for students who need another try." }
  - title: "Use it and show it"
    question: "Will the float fit under the arch?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/the-carnival-arch-criterion-d/", why: "The first answer is yes. Then the driver moves half a metre to the left. Parts D and E fit well in the second lesson." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/quadratics/", title: "Quadratics review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class." }
      - focus: "The Quadratics Test"
        steps:
          - { kind: summative, page: "/resources/quadratics-test-criterion-a/", why: "Four parts that match the levels, no calculator. Ready to print, with a teacher copy." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question. Students see an idea first, in tiles or on a graph, and write it in algebra second. The worksheet makers give a new sheet every click, with worked solutions that draw the grid or the parabola. The level is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**One habit for the whole unit.** When a student has an answer, ask: **"Which form shows that?"** The factorised form shows the roots, the completed square shows the turning point and the expanded form shows where the curve starts.

**What you need.** Algebra tiles or paper and scissors for week 5, and one device for each pair in week 4.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Quadratics Test, week 7, 60 minutes. Grade 10.
- **Criterion B:** Matchstick Grids, week 3, 60 minutes. Grade 10.
- **Criterion C:** The Fountain, week 6, 60 minutes. Grades 9–10.
- **Criterion D:** The Carnival Arch, week 7, one or two lessons. Grade 10.

All four have student papers and teacher copies in the [Grade 10 maths set](/assessment/grade-10-maths/).

## Adapting the unit {#adapt}

- **Standard classes:** leave out week 5. In week 6, use the formula sheet and mark Part 3 of The Fountain without questions 9 and 10. Leave out questions 15 and 16 of the test. The notes on each page say how to mark it.
- **Short of time:** leave out the Ticket Price and Quadratic Sequences. That is a unit of about five weeks.
- **Grade 9 classes:** take weeks 1 to 4 this year, with The Fountain (Parts 1 and 2) as the assessment, and weeks 5 to 7 next year.
- **Extended classes:** use week 1 as a short check, start the worksheets at silver and do Part E of the tiles lesson, where students find the formula for themselves.
- **IGCSE and GCSE classes:** the content matches the quadratics sections of Cambridge IGCSE Extended (0580) and GCSE Higher. Leave out the levels if you do not need them.
- **What comes before:** the [expressions and equations unit](/sequences/algebra-unit/) for Grades 7–8 has single brackets and linear equations.
- **Multilingual learners:** the [word bank](/eal/quadratics/) has pictures, simple meanings and read-aloud. *Root*, *square* and *range* have more than one meaning.
