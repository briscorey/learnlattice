---
title: "Pythagoras and Trigonometry: a Free MYP Maths Unit (Grades 9–10)"
card_title: "Pythagoras and trigonometry"
seo_title: "Free Trigonometry Unit Plan: Pythagoras, Grades 9–10"
description: "A free seven-week MYP Mathematics unit on Pythagoras and trigonometry for Grades 9–10: three squares, similar triangles, sin, cos and tan, measuring outdoors, and the sine and cosine rules. A comic, a triangle explorer, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP trigonometry unit for Grades 9–10: Pythagoras, sin, cos and tan, and the sine and cosine rules, with worksheets and Criteria A to D."
date: 2026-12-30
url: "/sequences/trigonometry-unit/"
layout: "unit"
share_image: "img/og/units/trigonometry.jpg"
search_subjects: ["Mathematics"]
search_terms: ["trigonometry unit", "pythagoras unit", "trigonometry unit plan", "right triangles unit", "pythagoras and trigonometry unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "Week 6 (the sine and cosine rules) is usually Extended content. The page says what a Standard class can do."
grades: "Grades 9–10"
myp_years: "MYP Years 4–5"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "The sides and the angles of a triangle depend on each other, so a few facts can give us all the others."
related_concepts: ["Measurement", "Generalisation", "Models"]
myp_global_context: "Orientation in Space and Time"
myp_global_context_why: "How people measure and find their way to places that they cannot reach."
soi: "When we know how the parts of a triangle are connected, we can measure what we cannot reach and make fairer decisions about space."
inquiry_questions:
  factual:
    - "What does Pythagoras' theorem say?"
    - "What are sine, cosine and tangent?"
  conceptual:
    - "Why do the ratios stay the same when a triangle grows?"
    - "What changes when the angle is not 90°?"
  debatable:
    - "When is a measurement good enough?"
    - "Who should decide how steep a ramp may be?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Trigonometry Test in week 7. The Lines and Triangles Test is the choice for Grade 9." }
  - { letter: "B", name: "Investigating patterns", how: "Not Only Squares in week 2: half circles, triangles and strips on the sides." }
  - { letter: "C", name: "Communicating", how: "The Short Cut in week 3: is it always shorter to walk across the park?" }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "How Tall Is Your School? in week 5, then A Ramp for Everyone in week 7." }
unit_ui:
  theme: "algebra"
  subject: "Geometry"
  subject_url: "/subjects/geometry/"
  crumb: "Trigonometry unit"
  sub: "a complete MYP geometry unit, lesson by lesson"
  lead: "From <em>three squares on a triangle</em> to a ramp that opens a library: every lesson links a free comic, explorer, investigation, worksheet, task or test, in teaching order."
  symbols: ["90°", "θ", "sin", "cos", "tan", "a² + b²"]
  tiles: ["3² + 4² = 5²", "sin 30° = 0.5", "tan 45° = 1", "1 in 12 is 4.8°", "12 × tan 38° + 1.5 = 10.9 m"]
  concepts_note: "Generalisation in weeks 1 to 3, measurement in weeks 4 and 5, models in weeks 6 and 7."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/geometry/"
weeks:
  - title: "Three squares"
    question: "When do two small squares make one large one?"
    icon: "puzzle"
    lessons:
      - focus: "Open and close the angle"
        steps:
          - { kind: interactive, page: "/interactives/triangles.html", title: "Triangle Explorer: three squares", why: "Say nothing about Pythagoras. Students open the angle and find the one moment when the squares fit." }
          - { kind: words, page: "/eal/triangles-and-trigonometry/", title: "Triangles and trigonometry: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Find the longest side"
        steps:
          - { kind: worked, page: "/worked-examples/pythagoras.html", title: "Pythagoras' theorem, step by step", why: "Show one step at a time and ask for the next one." }
          - { kind: generator, page: "/worksheets/geometry/pythagoras/", level: bronze, title: "Pythagoras", meta: "Bronze suits Grade 8 and Grade 9", why: "The worked solutions draw the squares on the sides. Look for students who add the sides and not the squares." }
  - title: "Not only squares"
    question: "Does it work with half circles?"
    icon: "group"
    lessons:
      - focus: "Any side"
        steps:
          - { kind: generator, page: "/worksheets/geometry/pythagoras/", level: silver, title: "Pythagoras", meta: "Silver suits Grade 9", why: "Now the hypotenuse is known. Ask 'Is it the longest side?' before every calculation." }
      - focus: "Criterion B task"
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/not-only-squares-criterion-b/", why: "Change the shapes and keep the triangle. The rule survives, and then a strip breaks it. Ready to print, 60 minutes." }
      - focus: "Is it a right angle?"
        steps:
          - { kind: generator, page: "/worksheets/geometry/pythagoras/", level: gold, title: "Pythagoras", meta: "Gold suits Grades 9–10", stretch: true, why: "Ladders, kites, the distance between two points, and a test for a right angle." }
  - title: "Same shape, new size"
    question: "Can a stick measure the Earth?"
    icon: "sun"
    lessons:
      - focus: "The Shadow Stick"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/the-shadow-stick/", title: "The Shadow Stick", meta: "1 or 2 lessons", why: "Two shadows, two triangles, one shape. Similar triangles are the reason why trigonometry works." }
      - focus: "Criterion C task"
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-short-cut-criterion-c/", why: "Is the short cut always shorter? Students must write it so that a stranger can follow. No calculator." }
  - title: "Sin, cos and tan"
    question: "Double the angle, double the height?"
    icon: "eye"
    lessons:
      - focus: "Three ratios"
        span: 2
        steps:
          - { kind: explainer, page: "/resources/understand-trigonometric-ratios/", title: "Trigonometric ratios explained", meta: "2 lessons", why: "Label the sides from the angle, and see why the ratio stays the same when the triangle grows." }
      - focus: "Watch them change"
        steps:
          - { kind: comic, page: "/comics/does-double-the-angle-make-double-the-height/", title: "Does double the angle make double the height?", why: "Stop after panel 2. Everybody writes down the height that they expect at 60°." }
          - { kind: interactive, page: "/interactives/triangles.html#ratio", title: "Triangle Explorer: sin, cos and tan", meta: "The second view", why: "Change only the size: the ratios stay. Change only the angle: they all move." }
      - focus: "Find a side or an angle"
        steps:
          - { kind: generator, page: "/worksheets/geometry/trigonometry/", level: bronze, title: "Trigonometry", meta: "Bronze suits Grades 9–10", why: "Label first, choose second, calculate last. Ask students to write O, A and H on every triangle." }
  - title: "Measure the sky"
    question: "How tall is your school?"
    icon: "ruler"
    lessons:
      - focus: "Make a clinometer"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/how-tall-is-your-school-clinometer/", title: "How Tall Is Your School?", meta: "2 lessons, one of them outside", why: "A protractor, a straw and a string. Then students find out what one degree is worth, and where to stand." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/geometry/trigonometry/", level: bronze, title: "Checkpoint: right-angled triangles", meta: "10 questions, calculator", why: "Look for the wrong ratio, and for calculators that are not in degree mode. Re-teach before week 6." }
  - title: "No right angle"
    question: "What if nothing is 90°?"
    icon: "compass"
    lessons:
      - focus: "Two new rules"
        steps:
          - { kind: worked, page: "/worked-examples/sine-and-cosine-rules.html", title: "The sine rule and the cosine rule, step by step", why: "The question is always the same: do we have a pair? Problem 4 is a good starter for the next lesson." }
      - focus: "Use them"
        steps:
          - { kind: generator, page: "/worksheets/geometry/trigonometry/", level: silver, title: "Trigonometry", meta: "Silver suits Extended classes", why: "Each question names the rule, so students can practise one thing at a time." }
      - focus: "Choose for yourself"
        steps:
          - { kind: generator, page: "/worksheets/geometry/trigonometry/", level: gold, title: "Trigonometry", meta: "Gold, for Extended classes", stretch: true, why: "The rule is not named any more. Bearings, areas and two triangles that fit the same facts." }
  - title: "Use it and show it"
    question: "Can you design the way in?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/a-ramp-for-everyone-criterion-d/", why: "Three steps close a library for one student. Students compare three plans and find out what one degree means." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/trigonometry/", title: "Trigonometry review games", meta: "Teams on the board, no calculator", why: "Pick one game for the whole class. There is a set on Pythagoras too, for the first ten minutes." }
      - focus: "The Trigonometry Test"
        steps:
          - { kind: summative, page: "/resources/trigonometry-test-criterion-a/", why: "Four parts that match the levels, with a calculator. It is written for Extended classes, and the notes say what to change." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question. Students see an idea first, on a screen or outside, and calculate second. The worksheet makers draw every triangle to scale and give a new sheet every click. The level is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**One habit for the whole unit.** Before any calculation, ask: **"Where is the right angle, and which side is the longest?"** If there is no right angle, the answer to that question chooses the method.

**What you need.** One device for each pair in weeks 1 and 4, protractors, straws and string in week 5, and a calculator in degree mode from week 4.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Trigonometry Test, week 7, 60 minutes. Grade 10, Extended. For Grade 9, use the [Lines and Triangles Test](/resources/lines-and-triangles-test-criterion-a/), which has Pythagoras and straight lines.
- **Criterion B:** Not Only Squares, week 2, 60 minutes. Grades 9–10.
- **Criterion C:** The Short Cut, week 3, 50 minutes. Grade 9.
- **Criterion D:** A Ramp for Everyone, week 7, one or two lessons. Grades 9–10.

The papers for Criteria B, C and D are in the [Grade 9 maths set](/assessment/grade-9-maths/), and The Trigonometry Test is in the [Grade 10 maths set](/assessment/grade-10-maths/).

## Adapting the unit {#adapt}

- **Grade 9 classes:** teach weeks 1 to 5 and the ramp task, and leave the sine and cosine rules for Grade 10. That is a unit of about six weeks.
- **Standard classes:** leave out week 6. In the test, use Parts 1 and 2 with questions 14 to 17, and use your own judgement for the level.
- **Extended classes:** use weeks 1 and 2 as a short check, and spend two weeks on week 6.
- **Short of time:** leave out The Shadow Stick and one of the Criterion tasks.
- **IGCSE and GCSE classes:** weeks 1 to 5 match the core content of Cambridge IGCSE (0580) and GCSE. Week 6 is for Extended and Higher.
- **What comes before:** the [transformations unit](/sequences/transformations-unit/) for Grades 7–8 has enlargements, which lead to similar triangles.
- **Multilingual learners:** the [word bank](/eal/triangles-and-trigonometry/) has pictures, simple meanings and read-aloud. *Opposite*, *right* and *similar* have a different everyday meaning.
