---
title: "Cells: a Free MYP Science Unit (Grades 7–9)"
card_title: "Cells"
seo_title: "Free MYP Cells Unit Plan (Grades 7–9)"
description: "A free seven-week MYP Sciences unit on cells for Grades 7–9: what is alive, microscopes, plant and animal cells, tissues and organs, cell size and osmosis. Virtual labs, games, a comic and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP Science unit on cells for Grades 7–9: microscopes, plant and animal cells, organs and osmosis, with labs, games and Criteria A to D."
date: 2026-12-29
url: "/sequences/cells-unit/"
layout: "unit"
share_image: "img/og/units/cells.jpg"
search_subjects: ["Biology", "Science"]
search_terms: ["cells unit", "cells unit plan", "cell biology unit", "cells and life unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan. The order is close to your Grade 8 Cells and Life lessons. It stops at osmosis and leaves out photosynthesis, respiration and microbes. Is that right?"
  - "Week 6 keeps the osmosis lab closed until students hand in their Criterion B plan. Is that how you would run it?"
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "Every week links what a part looks like to what it does."
related_concepts: ["Function", "Form", "Models"]
myp_global_context: "Identities and Relationships"
myp_global_context_why: "What it means to be alive, and how trillions of small parts make one living thing."
soi: "The size and shape of each part of a living thing are related to its function, and models help us to understand parts that are too small to see."
inquiry_questions:
  factual:
    - "Which parts do plant cells and animal cells share?"
    - "What moves into and out of a cell?"
  conceptual:
    - "How is the shape of a cell linked to its job?"
    - "Why do living things grow by making more cells and not bigger ones?"
  debatable:
    - "Is a virus alive?"
    - "Should meat grown from cells be sold as meat?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Dead or Alive in week 1, From Cell to Body in week 4 and The Cells Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "Thirsty Cells in week 6: students plan an investigation into osmosis." }
  - { letter: "C", name: "Processing and evaluating", how: "Measuring Cells in week 3, then the cube investigation in week 5." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Meat Without the Animal in week 7: who is right about meat grown from cells?" }
unit_ui:
  theme: "biology"
  subject: "Biology"
  subject_url: "/subjects/biology/"
  crumb: "Cells unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From a seed that might be alive to <em>meat grown from a few cells</em>: every lesson links a free virtual lab, comic, game, worksheet, task or test, in teaching order."
  symbols: ["µm", "×", "?", "+", "=", "%"]
  tiles: ["×10 × ×40 = ×400", "24 mm ÷ 400 = 0.06 mm", "cell → tissue → organ", "double the side = half the ratio", "water in: firm, water out: floppy"]
  concepts_note: "Models in weeks 2 and 5, form and function in weeks 3 to 5, and function again when water moves in week 6."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "What is alive?"
    question: "Is a seed alive? Is fire?"
    icon: "seedling"
    lessons:
      - focus: "Dead or alive?"
        span: 3
        steps:
          - { kind: investigation, page: "/resources/dead-or-alive-biology-investigation/", title: "Dead or Alive? The criteria problem", why: "Lesson 1: sort the hard cards. Lesson 2: test dried yeast. Lesson 3: prions and a decision about food." }
          - { kind: words, page: "/eal/cells/", title: "Cells: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for seven weeks. The page reads each word aloud." }
  - title: "Look closer"
    question: "How do you study something you cannot see?"
    icon: "microscope"
    lessons:
      - focus: "Learn the microscope"
        steps:
          - { kind: lab, page: "/labs/microscope/", why: "Start at ×40 and move up. Students see more detail and fewer cells each time. Try one slide without stain." }
      - focus: "Now with a real onion"
        steps:
          - { kind: investigation, page: "/resources/cell-systems-and-microscopy-inquiry/", title: "Onion cells under the microscope", meta: "Part A, 1 lesson", why: "Make a slide with onion skin and iodine. Draw what you see, not what you expect to see." }
      - focus: "How big is it really?"
        steps:
          - { kind: generator, page: "/worksheets/science/biology/magnification/", level: bronze, title: "Magnification", meta: "Bronze suits Grades 7–8", why: "Eyepiece × objective, then image ÷ real size. Ask everyone to check that both sizes have the same unit." }
  - title: "Plant and animal cells"
    question: "Whose cell is this?"
    icon: "leaf"
    lessons:
      - focus: "Parts and jobs"
        steps:
          - { kind: interactive, page: "/interactives/cells.html", title: "Inside a cell", why: "Switch between the animal cell and the plant cell. Which parts stay, and which three appear?" }
          - { kind: game, page: "/resources/cell-explorer-game/", title: "Cell City", meta: "Bronze level, 10 minutes", why: "Send each job to the right part. A wrong part shows what goes wrong in the cell." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/measuring-cells-microscope-criterion-c/", why: "Sam thinks cells are bigger at ×400. The numbers disagree. Written for Grades 6–7." }
  - title: "Cells work together"
    question: "What can a team of cells do that one cell cannot?"
    icon: "group"
    lessons:
      - focus: "Cells with special jobs"
        steps:
          - { kind: investigation, page: "/resources/cell-systems-and-microscopy-inquiry/", title: "Cells with jobs", meta: "Part B, 1 lesson", why: "Red blood, root hair, nerve and palisade cells. Cover the name and ask what the shape tells you." }
          - { kind: game, page: "/resources/cell-explorer-game/", title: "Cell City, one level up", meta: "Silver level, 10 minutes", why: "Build a special cell to order. Does a root hair cell need chloroplasts?" }
      - focus: "From cell to body"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/from-cell-to-body-levels-of-organisation/", title: "From cell to body", why: "Sort 16 cards, build three chains, then follow a problem from one cell to the whole body." }
  - title: "Why so small?"
    question: "Do big animals have big cells?"
    icon: "ruler"
    lessons:
      - focus: "The cube investigation"
        span: 2
        steps:
          - { kind: comic, page: "/comics/do-big-animals-have-big-cells/", title: "Do big animals have big cells?", why: "Five minutes before the cubes. Stop after panel 2 and vote: bigger cells, or more cells?" }
          - { kind: investigation, page: "/resources/why-are-cells-so-small-cube-investigation/", title: "Why are cells so small?", why: "One purple cube turns pink all the way through and one does not. Start the soak before you explain anything." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/biology/magnification/", level: silver, title: "Checkpoint: magnification and real size", meta: "Silver suits Grades 8–9", why: "Eight questions. Look for mm and µm mixed up, and re-teach that before the test. Grade 7 can stay on bronze." }
  - title: "In and out"
    question: "How can a plant be thirsty in wet ground?"
    icon: "drop"
    lessons:
      - focus: "Things spread out"
        steps:
          - { kind: lab, page: "/labs/diffusion/", why: "Food colouring in cold and hot water. Turn on the particle view and ask what pushes the colour. Nothing does." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/thirsty-cells-osmosis-challenge/", why: "Students plan with potato and sugar solution. Collect the plans before anyone opens the osmosis lab." }
      - focus: "Run the plan"
        steps:
          - { kind: lab, page: "/labs/osmosis/", why: "Now students follow their own method. Where does the line cross 0%, and what did the plan forget?" }
          - { kind: investigation, page: "/resources/grade-8-cells-and-life-processes-companion-investigation-pack/", stretch: true, why: "The same idea on the bench, over two lessons, with one cylinder that somebody forgot to dry." }
  - title: "Use it and show it"
    question: "Can meat come from cells and not from an animal?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/meat-without-the-animal-criterion-d/", why: "Five short source cards and studies that disagree. Vote at the start, then vote again at the end." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/cells/", title: "Cells review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class. The questions run from cell parts to osmosis." }
      - focus: "The Cells Test"
        steps:
          - { kind: summative, page: "/resources/cells-test-criterion-a/", why: "32 marks in four parts that match the levels. The student paper and the teacher copy are ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test and practise. If you have no microscopes, the virtual lab does the same job in week 2. For week 5 you need agar and vinegar, or modelling clay.

Cards marked **Stretch** are optional. The level named on each worksheet is a starting point: move a student up as soon as they are secure.

Students should not make slides from their own body unless your school allows it. Prepared slides and the virtual lab show the same cells.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Cells Test, week 7, one lesson. Grades 7–8.
- **Criterion B:** Thirsty Cells, week 6, two lessons. Grades 8–9.
- **Criterion C:** Measuring Cells, week 3, two lessons. Grades 6–7.
- **Criterion D:** Meat Without the Animal, week 7, two lessons. Grades 8–9.

All four are on one page, with student papers and teacher copies: [the cells assessment set](/assessment/cells/).

## Adapting the unit {#adapt}

- **Short of time:** use only the first lesson of week 1, and leave out the Criterion D task. That saves four lessons.
- **Grade 7 classes:** in week 6, use [The Sunrise Drink Challenge](/resources/the-sunrise-drink-diffusion-challenge/), a Criterion B task on diffusion for Grades 7–8, and open the diffusion lab only after the plans are in. For Criterion D, [Salt in the Fields](/resources/salt-in-the-fields-criterion-d/) is written for Grades 7–8.
- **Grade 8 and 9 classes:** the cube investigation in week 5 has a Year 3 rubric, so you can use it for Criterion C in place of Measuring Cells.
- **Grade 9 classes:** add [Catching Cells in the Act](/resources/grade-9-cell-division-and-reproduction-companion-investigation-pack/), on how cells divide, before the Criterion D task.
- **What comes next:** [the body at work](/sequences/body-unit/), where cells build organs and systems, or photosynthesis and respiration. Start with the comic [What do plants eat?](/comics/what-do-plants-eat/), the [photosynthesis lab](/labs/photosynthesis/) and the [yeast lab](/labs/yeast/).
- **For Grades 9–10:** the [body control unit](/sequences/body-control-unit/) for Grades 9–10 shows how nerve cells and hormones keep the body in balance.
- **Multilingual learners:** the [cells word bank](/eal/cells/) has pictures, simple meanings and read-aloud. Every lab has four key words with a picture.
