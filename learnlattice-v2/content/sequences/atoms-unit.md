---
title: "Atoms and the Periodic Table: a Free MYP Chemistry Unit (Grades 8–9)"
card_title: "Atoms and the periodic table"
seo_title: "Free MYP Atoms and Periodic Table Unit (Grades 8–9)"
description: "A free seven-week MYP Sciences unit on atoms and the periodic table for Grades 8–9: protons, neutrons and electrons, isotopes, shells, groups, ions and noble gases. A comic, an atom explorer, a flame test lab, games, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP unit on atoms and the periodic table, Grades 8–9: shells, isotopes and groups, with a comic, a lab, games and Criteria A to D."
date: 2027-01-01
url: "/sequences/atoms-unit/"
layout: "unit"
share_image: "img/og/units/atoms.jpg"
search_subjects: ["Chemistry", "Science"]
search_terms: ["atoms unit", "atomic structure unit plan", "periodic table unit", "elements unit", "atoms and elements unit plan", "grade 8 chemistry unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "All four assessment papers are new. Weeks 2, 5 and 6 each have a task of two lessons, so most classes should choose."
  - "The unit uses Groups 1 to 7 and 0. Should it use 1 to 18 for your school?"
grades: "Grades 8–9"
myp_years: "MYP Years 3–4"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "The place of an element in the table, the electrons in its atoms and the way it reacts all belong together."
related_concepts: ["Models", "Patterns", "Evidence"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "Scientists found out about things that nobody can see, and used a pattern to predict elements that nobody had found."
soi: "Models and patterns help us to explain evidence that we can see with atoms that we cannot see, and to predict what nobody has seen yet."
inquiry_questions:
  factual:
    - "What is in the nucleus of an atom?"
    - "What do all the elements in one group have in common?"
  conceptual:
    - "How can we know about something that we cannot see?"
    - "Why do elements in the same group react in similar ways?"
  debatable:
    - "Should we use a rare element for a party?"
    - "Is a model of the atom ever true?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Atoms Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "The Hidden Target in week 2: find the size of something that you cannot see." }
  - { letter: "C", name: "Processing and evaluating", how: "The Missing Element in week 5: fill the hole in the periodic table." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Balloons or Brain Scans? in week 6: who should get the helium?" }
unit_ui:
  theme: "chemistry"
  subject: "Chemistry"
  subject_url: "/subjects/chemistry/"
  crumb: "Atoms unit"
  sub: "a complete MYP chemistry unit, lesson by lesson"
  lead: "From <em>a pea in a stadium</em> to an element that nobody has made: every lesson links a free comic, explorer, lab, game, worksheet, task or test, in teaching order."
  symbols: ["+", "−", "Na", "2, 8, 1", "He", "?"]
  tiles: ["13 protons = aluminium", "27 − 13 = 14 neutrons", "2, 8, 7 → Group 7", "12+ and 10− → Mg²⁺", "¾ × 35 + ¼ × 37 = 35.5"]
  concepts_note: "Models in weeks 1 to 4, patterns in weeks 5 and 6, and evidence in every task."
  investigate: "Practicals and virtual labs"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "Nearly all empty"
    question: "If atoms are nearly empty, why do we not fall through the floor?"
    icon: "atom"
    lessons:
      - focus: "A pea in a stadium"
        steps:
          - { kind: comic, page: "/comics/why-dont-we-fall-through-the-floor/", title: "Why don't we fall through the floor?", why: "Stop after panel 4. Everybody pushes on the desk and writes one idea." }
          - { kind: words, page: "/eal/atoms/", title: "Atoms: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Build an atom"
        steps:
          - { kind: interactive, page: "/interactives/atoms.html", title: "Atom Explorer: Build it", why: "Change one particle at a time. Which one changes the name, which one the mass and which one the charge?" }
          - { kind: explainer, page: "/understand/particles-and-states/", stretch: true, title: "Particles and states of matter", why: "For a class that needs the particle model again before it looks inside the particles." }
  - title: "Find out without looking"
    question: "How can you find something that you are not allowed to see?"
    icon: "target"
    lessons:
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-hidden-target-criterion-b/", title: "The Hidden Target", why: "Students plan a test with marbles and a hidden block. Then tell the story of the gold foil: it is the same plan." }
      - focus: "Try the plan"
        steps:
          - { kind: investigation, page: "/resources/the-hidden-target-criterion-b/", title: "Roll the marbles", meta: "1 lesson", why: "Each team uses its own plan. The teaching notes have the results that you can expect." }
  - title: "Name that element"
    question: "What makes carbon carbon?"
    icon: "magnifier"
    lessons:
      - focus: "Three particles, two numbers"
        steps:
          - { kind: worked, page: "/worked-examples/atoms.html", title: "Protons, neutrons and electrons", meta: "Problem 1", why: "Show one step at a time. Ask what the 27 counts." }
          - { kind: generator, page: "/worksheets/science/chemistry/atomic-structure/", level: bronze, title: "Atomic structure", why: "Look for students who write the mass number as the number of neutrons." }
      - focus: "Same element, new mass"
        steps:
          - { kind: interactive, page: "/interactives/atoms.html#isotopes", title: "Atom Explorer: Isotopes", why: "Fill a bag with 20 atoms and watch the mean. Why is 35.5 possible when no atom has this mass?" }
          - { kind: worked, page: "/worked-examples/atoms.html", title: "The mean mass of boron", meta: "Problem 4, mostly for Grade 9", why: "The same idea with numbers that students can check in their heads." }
      - focus: "Serve an atom"
        steps:
          - { kind: game, page: "/games/atom-builder/", title: "Atom Builder", meta: "10 minutes, bronze", why: "Customers order atoms in a diner. Students build them from the numbers." }
  - title: "Electrons in shells"
    question: "Where do the colours of fireworks come from?"
    icon: "flame"
    lessons:
      - focus: "2, 8, 8"
        steps:
          - { kind: worked, page: "/worked-examples/atoms.html", title: "From 15 electrons to a place in the table", meta: "Problem 2", why: "Draw the shells on the board while the steps appear." }
          - { kind: generator, page: "/worksheets/science/chemistry/atomic-structure/", level: silver, title: "Shells, groups and periods", why: "The solutions draw every atom. Students draw first and then compare." }
      - focus: "Colours from atoms"
        span: 2
        steps:
          - { kind: lab, page: "/labs/flame-tests/", title: "Flame tests", why: "Heat moves electrons to a higher shell. When they fall back, they give out light. Each metal has its own colour." }
          - { kind: lab, page: "/labs/half-life/", stretch: true, title: "Radioactive decay and half-life", meta: "For Grades 9–10", why: "Flame colours come from electrons. This time the nucleus changes. Students find a half-life from their own counts." }
          - { kind: investigation, page: "/resources/mystery-fireworks-flame-test-challenge/", stretch: true, title: "The Mystery Fireworks", meta: "2 lessons", why: "A second Criterion B task, for a class that did not do The Hidden Target." }
  - title: "Why has the table this shape?"
    question: "How did one man describe an element that nobody had found?"
    icon: "puzzle"
    lessons:
      - focus: "Rows and columns"
        steps:
          - { kind: interactive, page: "/interactives/atoms.html#table", title: "Atom Explorer: The table", why: "Go from 1 to 20 and stop each time a new row starts. What happened to the electrons?" }
          - { kind: checkpoint, page: "/worksheets/science/chemistry/atomic-structure/", level: silver, title: "Checkpoint: shells and the table", why: "Look for students who count all the electrons, when the outer shell decides the group." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-missing-element-criterion-c/", title: "The Missing Element", why: "Draw a line, predict the element in the gap and then look at the real one. Keep the last table back." }
  - title: "Families"
    question: "Why does potassium burn on water when helium does nothing at all?"
    icon: "group"
    lessons:
      - focus: "Down a group"
        steps:
          - { kind: interactive, page: "/interactives/atoms.html#families", title: "Atom Explorer: Families", why: "Group 1 reacts more as you go down, and Group 7 reacts less. Ask why before you show the sentence." }
          - { kind: worked, page: "/worked-examples/atoms.html", title: "From an atom to an ion", meta: "Problem 3", why: "The protons stay. Only the electrons come and go." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/balloons-or-brain-scans-criterion-d/", title: "Balloons or Brain Scans?", why: "Six short cards about helium. The calculation on Card 3 surprises most people." }
      - focus: "Go further"
        steps:
          - { kind: investigation, page: "/resources/grade-9-atomic-theory-and-periodic-patterns-companion-investigation-pack/", stretch: true, title: "Patterns in the Periodic Table", meta: "1–2 lessons, for Grade 9", why: "Real data for Group 1 and Group 7, with two more elements to predict." }
          - { kind: lab, page: "/labs/reactivity/", stretch: true, title: "Which metal is the most reactive?", why: "Metals that take each other's place. A bridge to the chemical reactions unit." }
  - title: "Use it and show it"
    question: "What can you say about an element that nobody has made?"
    icon: "star"
    lessons:
      - focus: "Look back"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/atomic-structure/", level: bronze, level_to: gold, title: "Mixed practice", why: "Each student starts one level below the last sheet and moves up. Gold has ions and relative atomic mass." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/atoms/", title: "Atoms and elements review games", meta: "Teams on the board, no login", why: "Start with the topic that the checkpoint showed is weakest." }
      - focus: "The test"
        steps:
          - { kind: summative, page: "/resources/the-atoms-test-criterion-a/", title: "The Atoms Test", why: "Four parts that match the levels. The last question is about element 119." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question that has an answer at the end of the week. Students meet the idea first with something that they can do: push on a desk, roll marbles, fill a bag with atoms. The names come after that. The worksheet maker gives a new sheet every click, so the level on each card is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**Three particles, three jobs.** Come back to this every week. Protons decide the name. Neutrons change the mass. Electrons decide how the atom reacts. Most mistakes in this unit mix up two of these jobs.

**"How do we know?"** Ask this question in every lesson. Nobody can see a proton with their eyes, so each fact needs a piece of evidence or a model.

**Safety.** Students never handle alkali metals. Show lithium, sodium and potassium on water only as a teacher demonstration with very small pieces behind a screen, or with a good video. Flame tests need eye protection, and long hair is tied back.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Atoms Test, week 7, one lesson.
- **Criterion B:** The Hidden Target, week 2, two lessons. The Mystery Fireworks in week 4 is a second choice.
- **Criterion C:** The Missing Element, week 5, two lessons.
- **Criterion D:** Balloons or Brain Scans?, week 6, two lessons.

All four are for Grades 8–9 and are on one page, with student papers and teacher copies: [the chemistry assessment set](/assessment/chemistry/).

## Adapting the unit {#adapt}

- **Grade 8 classes:** leave out relative atomic mass and ions, or do them together on the board. The test says which questions to take out.
- **Grade 9 classes:** make weeks 1 and 3 one week, use gold worksheets and add Patterns in the Periodic Table.
- **Short of time:** choose one of the tasks in weeks 2, 5 and 6, and leave out the other two. That saves four or five lessons.
- **No lab:** the flame tests have a virtual lab, and The Hidden Target works on any table.
- **What comes next:** the [chemical reactions unit](/sequences/reactions-unit/) for Grades 7–9, or the [moles unit](/sequences/moles-unit/) for Grades 9–10.
- **Multilingual learners:** the [word bank](/eal/atoms/) has pictures, simple meanings and read-aloud. *Shell*, *period*, *group* and *property* all have another meaning outside chemistry.
