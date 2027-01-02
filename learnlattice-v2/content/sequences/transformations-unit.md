---
title: "Transformations: a Free MYP Geometry Unit (Grades 7–8)"
card_title: "Transformations"
seo_title: "Free MYP Transformations Unit (Grades 7–8)"
description: "A free six-week MYP geometry unit on transformations for Grades 7–8: translations, reflections, rotations, tessellations and enlargements. A comic, games, tracing paper lessons, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free six-week MYP transformations unit for Grades 7–8: translation, reflection, rotation, tessellation and enlargement, with tasks for Criteria A to D."
date: 2026-12-30
url: "/sequences/transformations-unit/"
layout: "unit"
share_image: "img/og/units/transformations.jpg"
search_subjects: ["Mathematics"]
search_terms: ["transformations unit", "transformations unit plan", "geometry unit", "reflection rotation translation unit", "transformation geometry"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether six weeks is right for your classes."
  - "Enlargement comes after the three moves that keep the size. Some schools teach it in a separate unit on similarity."
grades: "Grades 7–8"
myp_years: "MYP Years 2–3"
length: "About 6 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Form"
myp_key_concept_why: "Every week asks what happens to the form of a shape when it moves: what changes, and what stays the same."
related_concepts: ["Space", "Change", "Patterns"]
myp_global_context: "Personal and Cultural Expression"
myp_global_context_why: "How people slide, flip, turn and enlarge shapes to make tiles, patterns and logos."
soi: "When a shape moves or grows, some things change and others stay the same, and people use this to create patterns and designs."
inquiry_questions:
  factual:
    - "What do you need to describe a rotation fully?"
    - "Which transformations keep a shape the same size?"
  conceptual:
    - "Why can two flips make one turn?"
    - "Why does the area grow faster than the sides?"
  debatable:
    - "Is a pattern made with rules still art?"
    - "Can a small copy of a design be better than the original?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Translate, Reflect, Rotate in weeks 2 to 4 and The Transformations Test in week 6." }
  - { letter: "B", name: "Investigating patterns", how: "The Scaling Investigation in week 5: find a rule for the area and the volume, test it and explain it." }
  - { letter: "C", name: "Communicating", how: "Tessellations in week 4: explain with diagrams and angles why some shapes fit and others do not." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "One Logo, Three Sizes in week 6: scale factors, costs and a printer that is not exact." }
unit_ui:
  theme: "algebra"
  subject: "Geometry"
  subject_url: "/subjects/geometry/"
  crumb: "Transformations unit"
  sub: "a complete MYP geometry unit, lesson by lesson"
  lead: "From <em>a name that is backwards</em> to a logo in three sizes: every lesson links a free comic, game, investigation, worksheet or test, in teaching order."
  symbols: ["↔", "↻", "90°", "x = 2", "× 3", "A′"]
  tiles: ["slide: 5 left, 3 down", "flip: (2, 3) → (−2, 3)", "turn: 90° clockwise", "two flips = one turn", "3 times as wide, 9 times the ink"]
  concepts_note: "Space in weeks 1 to 3, patterns in week 4, change in weeks 5 and 6."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/geometry/"
weeks:
  - title: "Say where it is"
    question: "Can you tell a friend exactly where to dig?"
    icon: "compass"
    lessons:
      - focus: "Four quadrants"
        steps:
          - { kind: interactive, page: "/interactives/coordinates.html", title: "Coordinates", why: "Move the point and watch the two numbers. When does each one become negative?" }
          - { kind: words, page: "/eal/transformations/", title: "Transformations: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Points and moves"
        steps:
          - { kind: game, page: "/games/treasure-dig/", title: "Treasure Dig", meta: "10 minutes, bronze then silver", why: "Read a clue, find the point, dig. The silver clues use vectors, so week 2 starts here." }
  - title: "Slide and flip"
    question: "Does a mirror swap left and right?"
    icon: "eye"
    lessons:
      - focus: "The mirror"
        steps:
          - { kind: comic, page: "/comics/does-a-mirror-swap-left-and-right/", title: "Does a mirror swap left and right?", why: "Stop after panel 4. If up is still up, what did the mirror swap?" }
      - focus: "Slide and flip with paper"
        steps:
          - { kind: investigation, page: "/resources/translate-reflect-rotate-follow-one-corner/", title: "Follow One Corner: Parts A and B", meta: "Lesson 1 of 3", why: "Tracing paper first. The coordinate rules come last." }
      - focus: "Practise"
        steps:
          - { kind: generator, page: "/worksheets/geometry/transformations/", title: "Translations and reflections", level: bronze, level_to: silver, mix: "12", why: "Vectors and the two axes first, then mirror lines such as x = 2." }
  - title: "Turn"
    question: "Which point does not move?"
    icon: "scales"
    lessons:
      - focus: "Hold the pencil still"
        steps:
          - { kind: investigation, page: "/resources/translate-reflect-rotate-follow-one-corner/", title: "Follow One Corner: Part C", meta: "Lesson 2 of 3", why: "Turn about (0, 0), then about a corner of the shape itself." }
      - focus: "Practise"
        steps:
          - { kind: generator, page: "/worksheets/geometry/transformations/", title: "Rotations", level: bronze, level_to: silver, mix: "3", why: "The centre is (0, 0) at bronze and any point at silver." }
      - focus: "Mix the moves"
        steps:
          - { kind: game, page: "/resources/transform-game/", title: "Shape Shift", meta: "10 minutes", why: "Before each Go, one student says the full description aloud." }
          - { kind: interactive, page: "/interactives/transformations.html", title: "Transformations", why: "Predict the new coordinates, then press Apply." }
  - title: "Describe it, repeat it"
    question: "Which shapes can cover a floor with no gaps?"
    icon: "puzzle"
    lessons:
      - focus: "Say it so I can draw it"
        steps:
          - { kind: investigation, page: "/resources/translate-reflect-rotate-follow-one-corner/", title: "Follow One Corner: Parts D and E", meta: "Lesson 3 of 3", why: "Kai forgot two details. Then: which one move does the job of two?" }
          - { kind: checkpoint, page: "/worksheets/geometry/transformations/", title: "Checkpoint: describe fully", level: silver, mix: "5", why: "Look for a missing centre or a missing direction." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/grade-6-tessellation-explorer-investigation/", title: "Tessellations and Bee Hexagons", why: "Slides, flips and turns make the pattern. The angles decide if it works." }
  - title: "Grow"
    question: "Twice as long: is it twice as big?"
    icon: "magnifier"
    lessons:
      - focus: "From a centre"
        steps:
          - { kind: generator, page: "/worksheets/geometry/transformations/", title: "Enlargements", level: bronze, level_to: silver, mix: "4", why: "Count from the centre to each corner, then multiply. Do the first two together." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-scaling-investigation/", title: "The Scaling Investigation", why: "Students find out what the scale factor does to the area and the volume." }
      - focus: "Go further"
        steps:
          - { kind: generator, page: "/worksheets/geometry/transformations/", title: "Diagonal mirrors and finding a centre", level: gold, stretch: true, why: "For students who want more: y = x, negative scale factors and one move for two." }
  - title: "Use it and show it"
    question: "Three times as wide: how much more ink?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/one-logo-three-sizes-criterion-d/", title: "One Logo, Three Sizes", why: "Badges, T-shirts and a banner. The best scale factor on paper is not the best one to order." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/transformations/", title: "Transformations review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class." }
      - focus: "The test"
        steps:
          - { kind: summative, page: "/resources/transformations-test-criterion-a/", title: "The Transformations Test", why: "Four parts that match the levels. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question. Students move real paper first and write rules second. The worksheet maker gives a new sheet every click, and each card opens it on the right topic. The level is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**One habit for the whole unit.** When a student is lost, ask: **"Where does corner A go?"** One point is a much smaller problem than a whole shape.

**What you need.** Tracing paper or baking paper for every lesson in weeks 2 to 4, and squared paper.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Transformations Test, week 6, one lesson. Grades 7–8.
- **Criterion B:** The Scaling Investigation, week 5, one or two lessons. Grades 7–8.
- **Criterion C:** Tessellations and Bee Hexagons, week 4, two lessons. Grades 6–7.
- **Criterion D:** One Logo, Three Sizes, week 6, one or two lessons. Grade 8.

The test, The Scaling Investigation and One Logo, Three Sizes have student papers and teacher copies in the [Grade 8 maths set](/assessment/grade-8-maths/).

## Adapting the unit {#adapt}

- **Short of time:** leave out week 5, the Criterion D task and questions 4, 12, 13 and 15 of the test. That is a unit of four weeks on slides, flips and turns.
- **Grade 7 classes:** do the Criterion D task as group work, and give the scale factors for question 4.
- **Grade 8 classes:** use week 1 as a short check. Many students can start with week 2.
- **Grade 9 classes:** start at silver and use the gold sheets for centres, diagonal mirrors and negative scale factors.
- **What comes next:** enlargement leads to similar triangles, and from there to [Pythagoras](/worksheets/geometry/pythagoras/) and [trigonometry](/worksheets/geometry/trigonometry/).
- **Multilingual learners:** the [word bank](/eal/transformations/) has pictures, simple meanings and read-aloud. *Translation* and *image* have a different everyday meaning.
