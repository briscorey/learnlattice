---
title: "Area, Perimeter and Circles: a Free MYP Maths Unit (Grades 6–8)"
card_title: "Area, perimeter and circles"
seo_title: "Free MYP Area, Perimeter and Circles Unit (Grades 6–8)"
description: "A free seven-week MYP maths unit on area, perimeter and circles for Grades 6–8: fences and fields, triangles and L-shapes, a reading corner, pi, the area of a circle and the volume of boxes and tins. A comic, games, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP area, perimeter and circles unit for Grades 6–8: lessons, a comic, games and worksheets in order, with Criteria A to D."
date: 2026-12-31
url: "/sequences/area-unit/"
layout: "unit"
share_image: "img/og/units/area.jpg"
search_subjects: ["Mathematics"]
search_terms: ["area unit", "area and perimeter unit plan", "circles unit", "geometry unit plan", "measurement unit", "area and volume unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "The unit covers three grades. The page says what to leave out for Grade 6 and for Grade 8. Is that clear enough?"
  - "The Scaling Investigation is also in the transformations unit. Is a second Criterion B task needed for classes that do both units?"
grades: "Grades 6–8"
myp_years: "MYP Years 1–3"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Form"
myp_key_concept_why: "The form of a shape decides how much space it has and how long its edge is."
related_concepts: ["Space", "Quantity", "Generalization"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "Builders, farmers and designers measure shapes to plan rooms, fields and packets."
soi: "When we understand the form of a shape, we can find general rules for its size and use them to design spaces."
inquiry_questions:
  factual:
    - "How do you find the area of a triangle?"
    - "What do you get when you divide the circumference of a circle by its diameter?"
  conceptual:
    - "How can two fields have the same fence and not the same area?"
    - "Why is the volume of a tin the area of its base times its height?"
  debatable:
    - "Is the shape with the most space always the best design?"
    - "Can we trust an answer that has π in it, when π never ends?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Area and Perimeter Test in week 7 for Grades 6–7. Grade 8 classes can take The Circles and Cylinders Test." }
  - { letter: "B", name: "Investigating patterns", how: "The Scaling Investigation in week 6: what happens to area and volume when every side is doubled?" }
  - { letter: "C", name: "Communicating", how: "The Goat and the Shed in week 5: draw, calculate and explain what a goat on a rope can reach." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "The Reading Corner in week 3 for Grade 6, or Designing a Tiny House for Grades 7–8." }
unit_ui:
  theme: "algebra"
  subject: "Geometry"
  subject_url: "/subjects/geometry/"
  crumb: "Area unit"
  sub: "a complete MYP maths unit, lesson by lesson"
  lead: "From <em>four sheep in a line</em> to a tin of soup: every lesson links a free comic, game, investigation, worksheet or test, in teaching order."
  symbols: ["cm²", "π", "½", "m³", "90°", "r"]
  tiles: ["24 m of fence → 11 m² or 36 m²", "10 × 7 ÷ 2 = 35 cm²", "circumference ÷ diameter = 3.14…", "π × 4 × 4 = 50.3 cm²", "50.3 × 10 = 503 cm³"]
  concepts_note: "Space in weeks 1 to 3, generalization in weeks 4 to 6, and quantity in every answer with a unit."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/"
weeks:
  - title: "Round it and inside it"
    question: "Two fields have the same fence. Do they have the same grass?"
    icon: "ruler"
    lessons:
      - focus: "Same fence, same field?"
        steps:
          - { kind: comic, page: "/comics/same-fence-same-field/", title: "Same fence, same field?", why: "Stop after panel 4 and vote. Then students draw both fields on squared paper and count." }
          - { kind: interactive, page: "/interactives/area-perimeter.html", title: "Area Explorer: Fence it", why: "Keep the fence at 24 m and change the width. Where is the most grass?" }
      - focus: "Words and rectangles"
        steps:
          - { kind: words, page: "/eal/area-and-circles/", title: "Area and circles: picture word bank and word mat", why: "Print the word mat now and keep it on the tables. Area and perimeter are easy to mix up." }
          - { kind: generator, page: "/worksheets/geometry/area-and-perimeter/", level: bronze, title: "Area and perimeter", why: "Rectangles, squares and right-angled triangles. Ask for the unit in every answer." }
      - focus: "Twelve tiles"
        steps:
          - { kind: investigation, page: "/resources/btc-area-vs-perimeter/", title: "Same Area, Different Perimeter", why: "Now the area stays and the edge changes. What is the longest edge you can make with 12 tiles?" }
  - title: "Cut it and move it"
    question: "How can a triangle be half of something?"
    icon: "puzzle"
    lessons:
      - focus: "From a parallelogram to a triangle"
        steps:
          - { kind: interactive, page: "/interactives/area-perimeter.html#cut", title: "Area Explorer: Cut and move", why: "Do it first with paper and scissors. Then change how much the shape leans: the area does not change." }
          - { kind: generator, page: "/worksheets/geometry/area-and-perimeter/", level: silver, title: "Triangles, trapezia and L-shapes", why: "Students mark the height in colour before they calculate." }
      - focus: "Shapes with missing sides"
        steps:
          - { kind: worked, page: "/worked-examples/area-and-circles.html", title: "Area, step by step", meta: "Problems 1 and 2", why: "An L-shaped room, and a triangle with too many numbers. Show one step at a time and ask what comes next." }
          - { kind: game, page: "/games/tiny-town/", title: "Tiny Town", meta: "10 minutes", why: "Students plan a town with the right area and the right perimeter for each family." }
      - focus: "Go further"
        steps:
          - { kind: generator, page: "/worksheets/geometry/area-and-perimeter/", level: gold, stretch: true, title: "Missing sides, frames and units", why: "For students who are secure with silver." }
  - title: "Plan a real space"
    question: "How much carpet does a reading corner need?"
    icon: "home"
    lessons:
      - focus: "Look back"
        steps:
          - { kind: checkpoint, page: "/worksheets/geometry/area-and-perimeter/", level: silver, title: "Checkpoint: area and perimeter", why: "Look for students who use the slanted side of a triangle, and for answers with cm where cm² is needed." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/summative-criterion-d-reading-corner-area/", title: "The Reading Corner", meta: "Grade 6, 60 minutes", why: "Carpet, edging strips and a budget of £120. Teach scale drawings and angles before it." }
          - { kind: task, label: "Criterion D task", page: "/resources/designing-a-tiny-house/", title: "Designing a Tiny House", meta: "For Grades 7–8, instead: 2 lessons", why: "A plot, some rules and a budget. Students draw a plan to scale and check every rule." }
  - title: "Round a circle"
    question: "How many diameters fit round a circle?"
    icon: "compass"
    lessons:
      - focus: "Measure and divide"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/investigating-circle-measurements/", title: "Circle Measurements and Pi", why: "Ten round things, a string and a ruler. Put all the results in one class table before you say the word pi." }
          - { kind: interactive, page: "/interactives/area-perimeter.html#circle", title: "Area Explorer: unroll a circle", why: "After the string: roll a circle along a line and count the diameters." }
      - focus: "Practise"
        steps:
          - { kind: worked, page: "/worked-examples/area-and-circles.html", title: "A bicycle wheel", meta: "Problem 3", why: "One turn is one circumference. Let students guess the distance for 100 turns first." }
          - { kind: generator, page: "/worksheets/geometry/circles/", level: bronze, title: "Circles", why: "Radius, diameter, circumference and area. Do only the circumference questions this week." }
  - title: "Inside a circle"
    question: "Can you make a rectangle from a circle?"
    icon: "cycle"
    lessons:
      - focus: "Slices"
        steps:
          - { kind: interactive, page: "/interactives/area-perimeter.html#circle", title: "Area Explorer: cut a circle into slices", why: "Cut a paper plate into 16 slices first. Then use 36 slices on the screen. Which shape is it now?" }
          - { kind: generator, page: "/worksheets/geometry/circles/", level: bronze, level_to: silver, title: "Area of a circle", why: "Ask first: did they give you the radius or the diameter?" }
      - focus: "Half circles and quarters"
        steps:
          - { kind: game, page: "/games/topics/area/", title: "Area review games", meta: "Teams on the board, no login", why: "A short game before the task. Choose the topic that needs it most." }
          - { kind: investigation, page: "/resources/the-pizza-problem/", stretch: true, title: "The Pizza Problem", meta: "Written for Grades 8–9", why: "Two small pizzas or one large one? A good extra lesson for Grade 8." }
      - focus: "Criterion C task"
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-goat-and-the-shed-criterion-c/", title: "The Goat and the Shed", why: "The rope goes round a corner and makes a new small quarter circle. Students need a compass." }
  - title: "Fill it"
    question: "How many cubes fit in the box?"
    icon: "brick"
    lessons:
      - focus: "Layer by layer"
        steps:
          - { kind: interactive, page: "/interactives/area-perimeter.html#fill", title: "Area Explorer: Fill it", why: "Fill one layer and count. How many layers? Then change the box into a tin." }
          - { kind: worked, page: "/worked-examples/area-and-circles.html", title: "A tin of soup", meta: "Problem 4", why: "Does half a litre fit? It is very close." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-scaling-investigation/", title: "The Scaling Investigation", why: "Double every side of a box. The class usually says that the volume doubles too." }
      - focus: "Go further"
        steps:
          - { kind: investigation, page: "/resources/btc-painting-the-cube/", stretch: true, title: "Painting the Cube", meta: "1 lesson", why: "A large painted cube is cut into small cubes. How many have three painted faces?" }
          - { kind: investigation, page: "/resources/idu-sustainable-packaging-design/", stretch: true, title: "Sustainable Packaging", meta: "5 lessons, with science", why: "Which packet holds the most and uses the least card?" }
  - title: "Use it and show it"
    question: "What can you measure now that you could not measure in week 1?"
    icon: "star"
    lessons:
      - focus: "Look back"
        steps:
          - { kind: checkpoint, page: "/worksheets/geometry/circles/", level: silver, title: "Checkpoint: circles", why: "Look for students who use the diameter in π × r × r, and for students who multiply the radius by 2 when they should multiply it by itself." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/area/", title: "Area and perimeter review games", meta: "Teams on the board, no login", why: "Start with the topic that the checkpoints showed is weakest." }
      - focus: "The test"
        steps:
          - { kind: summative, page: "/resources/area-test-criterion-a/", title: "The Area and Perimeter Test", meta: "Grades 6–7", why: "Four parts that match the levels. No circles, no calculator, ready to print." }
          - { kind: summative, page: "/resources/circles-and-cylinders-test-criterion-a/", title: "The Circles and Cylinders Test", meta: "For Grade 8, instead", why: "Circles, joined shapes and the volume of prisms and cylinders, with a calculator." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, and students use their hands before they use a rule: they draw fields, cut paper, roll a string round a cup and build a box with cubes. The worksheet makers give a new sheet every click, so the level on each card is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**One question for the whole unit.** Before every calculation, ask: "Do we go round it, cover it or fill it?" Round it is a length, in cm. Cover it is an area, in cm². Fill it is a volume, in cm³. This one question catches most of the wrong units.

**No rule before a picture.** Let students make each rule from a shape that they already know: a parallelogram from a rectangle, a triangle from a parallelogram, and a circle from many thin slices.

**Scissors and compasses.** Weeks 2 and 5 need scissors, and weeks 4 and 5 need compasses. Count them at the start and at the end of the lesson.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Area and Perimeter Test, week 7, one lesson, Grades 6–7. For Grade 8, use The Circles and Cylinders Test.
- **Criterion B:** The Scaling Investigation, week 6, one or two lessons. Grades 7–8.
- **Criterion C:** The Goat and the Shed, week 5, one lesson. Grades 7–8.
- **Criterion D:** The Reading Corner, week 3, 60 minutes, Grade 6. Designing a Tiny House, two lessons, Grades 7–8.

Most of the papers have student papers and teacher copies in the [Grade 6](/assessment/grade-6-maths/), [Grade 7](/assessment/grade-7-maths/) and [Grade 8](/assessment/grade-8-maths/) sets. Designing a Tiny House has a Word file on its own page.

## Adapting the unit {#adapt}

- **Grade 6 classes:** teach weeks 1 to 4 and 7, and only the first lesson of week 6. Circle Measurements and Pi is good practice for Criterion B. Leave the goat for next year.
- **Grade 7 classes:** teach all seven weeks. Bronze circles are enough before the goat, if you do some half circles together.
- **Grade 8 classes:** make weeks 1 to 3 one week, with the comic, the checkpoint and the gold worksheet. Then take more time for circles and tins.
- **Your class did the [transformations unit](/sequences/transformations-unit/):** they may know The Scaling Investigation. Use Part A of [Sustainable Packaging](/resources/idu-sustainable-packaging-design/) for Criterion B, where every box has a surface of 600 cm².
- **Short of time:** leave out week 3, and use the checkpoint as homework.
- **Multilingual learners:** the [word bank](/eal/area-and-circles/) has pictures, simple meanings and read-aloud. *Height* and *slanted side* need a picture, and *square* has two meanings: a shape, and a number times itself.
