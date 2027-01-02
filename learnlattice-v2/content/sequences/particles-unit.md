---
title: "Particles and Mixtures: a Free MYP Science Unit (Grades 6–7)"
card_title: "Particles and mixtures"
seo_title: "Free MYP Particles and Mixtures Unit (Grades 6–7)"
description: "A free seven-week MYP Sciences unit on particles and mixtures for Grades 6–7: solids, liquids and gases, melting and boiling, dissolving, diffusion, filtering, evaporating and chromatography. Virtual labs, an explorer, comics, games and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP Science unit for Grades 6–7: particles, states of matter, dissolving and separating mixtures, with labs, games and Criteria A to D."
date: 2026-12-31
url: "/sequences/particles-unit/"
layout: "unit"
share_image: "img/og/units/particles.jpg"
search_subjects: ["Chemistry", "Science"]
search_terms: ["particles unit", "mixtures unit", "separating mixtures unit plan", "states of matter unit", "particle model unit plan", "grade 6 chemistry unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan. Most pages are yours in a new order. The Squash Test, the second comic and the new Particle Explorer have not been used in class."
  - "The Criterion B task is written for Grades 7–8. The page tells a Grade 6 class to leave out part of it. Is that enough?"
  - "Week 6 has two larger tasks. Many classes will choose only one of them."
grades: "Grades 6–7"
myp_years: "MYP Years 1–2"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "Every week links something that we can see to particles that we cannot see."
related_concepts: ["Models", "Evidence", "Movement"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "People use the properties of substances to make salt, clean water and find out who wrote a note."
soi: "Models of moving particles help us to explain the evidence that we see, and to choose a way to separate a mixture."
inquiry_questions:
  factual:
    - "How are the particles arranged in a solid, a liquid and a gas?"
    - "Which method separates salt from water?"
  conceptual:
    - "Why does a mixture keep the properties of its parts?"
    - "How can a model be wrong and still be useful?"
  debatable:
    - "Is clear water clean water?"
    - "Can we be sure about something that nobody can see?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Squash Test in week 1 and The Particles and Mixtures Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "The Sunrise Drink Challenge in week 4: students plan a test of diffusion." }
  - { letter: "C", name: "Processing and evaluating", how: "Dissolving Sugar in week 3, or Who Wrote the Note? in week 6." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Clean Water for Riverside in week 6: which plan is best for a village?" }
unit_ui:
  theme: "chemistry"
  subject: "Chemistry"
  subject_url: "/subjects/chemistry/"
  crumb: "Particles and mixtures unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From <em>a syringe that will not move</em> to clean water for a village: every lesson links a free virtual lab, explorer, comic, game, worksheet, task or test, in teaching order."
  symbols: ["°C", "mL", "Rf", "?", "+", "g"]
  tiles: ["100 g + 10 g = 110 g", "ice stays at 0 °C", "sand stops, salt goes through", "Rf = 3.2 ÷ 8.0 = 0.40", "magnet → water → filter → heat"]
  concepts_note: "Models in weeks 1 and 2, movement in weeks 3 and 4, and evidence when students separate and compare in weeks 5 and 6."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "What is between the particles?"
    question: "Why can you squash air but not water?"
    icon: "particles"
    lessons:
      - focus: "Particles that move"
        steps:
          - { kind: interactive, page: "/interactives/particles.html", title: "Particle Explorer: heat it", why: "Start with ice at −20 °C and go up slowly. Ask what changes: the size, the number or the movement?" }
          - { kind: words, page: "/eal/particles-and-states/", title: "Particles and states: picture word bank and word mat", why: "Print the word mat now and keep it on the tables until week 4. The page reads each word aloud." }
      - focus: "Two syringes"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/the-squash-test/", title: "The Squash Test", why: "Everybody pushes first. The drawings of particles come after the surprise, not before it." }
          - { kind: interactive, page: "/interactives/particles.html#squash", title: "Particle Explorer: squash it", why: "Lesson 2: the same syringes with moving particles. Count them before and after the push." }
  - title: "Melt it, boil it"
    question: "Why does the thermometer stop when ice melts?"
    icon: "thermometer"
    lessons:
      - focus: "The heating curve"
        span: 2
        steps:
          - { kind: lab, page: "/labs/heating-curve/", why: "Everybody draws a prediction first. Nearly nobody draws the two flat parts of the line." }
          - { kind: interactive, page: "/understand/particles-and-states/", title: "Particles and states of matter", why: "Lesson 2: use the worked example to write four good sentences about melting." }
      - focus: "Play with 40 particles"
        steps:
          - { kind: game, page: "/resources/particle-party-game/", title: "State Shifter", meta: "10 minutes", why: "Heat and cool Mo to get through the rooms. Listen for the words melt, boil and condense." }
          - { kind: lab, page: "/labs/gas-pressure/", stretch: true, why: "For students who liked the squash test. Written for Grades 8–10, but the first step works for everybody." }
  - title: "Where did it go?"
    question: "Sugar disappears in tea. Is it really gone?"
    icon: "cup"
    lessons:
      - focus: "Gone or still there?"
        steps:
          - { kind: comic, page: "/comics/where-did-the-sugar-go/", title: "Where did the sugar go?", why: "Stop after panel 2. Everybody draws an idea of where the sugar went." }
          - { kind: interactive, page: "/interactives/particles.html#dissolve", title: "Particle Explorer: dissolve it", why: "Watch the balance, not the salt. Then let the water evaporate and get the salt back." }
      - focus: "How fast does it dissolve?"
        steps:
          - { kind: lab, page: "/labs/dissolving/", why: "Change one thing at a time: temperature, stirring or the size of the pieces." }
          - { kind: lab, page: "/labs/solubility/", stretch: true, title: "How much dissolves?", meta: "For Grades 7–8 that want more", why: "The last lab asked how fast. This one asks how much. When does the water say no?" }
          - { kind: worked, page: "/worked-examples/mixture-numbers.html", title: "Mixture numbers, step by step", meta: "Problems 1 and 4", why: "The mass of a solution, and what to do with a strange result. Useful before the task." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/dissolving-sugar-criterion-c/", why: "Kai says that double the temperature means half the time. He is right once, and then very wrong." }
  - title: "It spreads by itself"
    question: "Who stirs a drink that nobody touches?"
    icon: "drop"
    lessons:
      - focus: "A drop of colour"
        steps:
          - { kind: investigation, page: "/resources/the-sunrise-drink-diffusion-challenge/", title: "The Sunrise Drink: the hook", meta: "First 20 minutes", why: "One cold glass, one warm glass, one drop of colour in each. Nobody moves. What do you see?" }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-sunrise-drink-diffusion-challenge/", why: "Students plan how to test the temperature. Collect the plans before anybody opens the lab." }
      - focus: "Run the plan"
        steps:
          - { kind: lab, page: "/labs/diffusion/", why: "Now students follow their own method. What did the plan forget?" }
  - title: "Take it apart"
    question: "How do you get salt out of sand?"
    icon: "beaker"
    lessons:
      - focus: "Clear is not clean"
        steps:
          - { kind: comic, page: "/comics/can-a-filter-take-the-salt-out-of-the-sea/", title: "Can a filter take the salt out of the sea?", why: "Stop after panel 3 and ask how to test the water without a taste." }
          - { kind: interactive, page: "/understand/separating-mixtures/", title: "Four ways to separate", why: "Filter, evaporate, distil and chromatography, one animation for each. Print the second word mat too." }
          - { kind: words, page: "/eal/separating-mixtures/", title: "Separating mixtures: picture word bank and word mat", why: "Residue and filtrate are easy to mix up. The pictures help." }
      - focus: "Iron, sand and salt"
        span: 2
        steps:
          - { kind: lab, page: "/labs/separating-mixtures/", why: "Plan the order first. Which property does each step use?" }
          - { kind: investigation, page: "/resources/grade-6-mixtures-and-separation-companion-lab/", title: "Iron, Sand and Salt: get more back", why: "The sand dish is too heavy, and some salt is missing. Change one step and find it." }
      - focus: "Practise"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/separating-mixtures/", level: bronze, title: "Separating mixtures", meta: "Six questions are enough", why: "Choose the right method and say which property it uses." }
          - { kind: game, page: "/games/separation-station/", title: "Separation Station", meta: "10 minutes", why: "Put the methods on the train in the right order. A wrong order fills the wrong jar." }
  - title: "Ink and dirty water"
    question: "Is clear water safe to drink?"
    icon: "magnifier"
    lessons:
      - focus: "Who wrote the note?"
        steps:
          - { kind: lab, page: "/labs/chromatography/", why: "Five inks, one mystery note. Problem 3 of the worked examples shows how to find an Rf value." }
      - focus: "The case in numbers"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/who-wrote-the-note-chromatography-criterion-c/", stretch: true, why: "Use it in place of Dissolving Sugar, or as practice. One bad measurement tries to fool you." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/clean-water-for-riverside-criterion-d/", why: "Three plans, money for one of them, and real data. It starts in the water filter lab." }
  - title: "Use it and show it"
    question: "What can you explain now that was strange in week 1?"
    icon: "star"
    lessons:
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/chemistry/separating-mixtures/", level: silver, title: "Checkpoint: separating mixtures", meta: "Eight questions", why: "Look for students who filter to get salt. Show them the comic again before the test." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/particles/", title: "Particles review games", meta: "Teams on the board, no login", why: "One game for the first half of the unit." }
          - { kind: game, page: "/games/topics/mixtures/", title: "Separating mixtures review games", meta: "Teams on the board, no login", why: "And one for the second half. Let the teams choose the game." }
      - focus: "The Particles and Mixtures Test"
        steps:
          - { kind: summative, page: "/resources/particles-and-mixtures-test-criterion-a/", why: "32 marks in four parts that match the levels. The student paper and the teacher copy are ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question about something ordinary: air, tea, a drink, dirty water. Students predict first and then test.

**One drawing for seven weeks.** In week 1, every student draws the particles of a solid, a liquid and a gas on one page. Keep the page. In weeks 3, 4 and 5, add salt water, a drop of colour and a filter to it. In week 7 it is the best revision sheet in the room.

**Labs or real equipment?** You can also do most of these experiments with real water, salt, sugar, paper and food colouring. If you have time for both, do the real one first and use the virtual lab for clean numbers.

**Safety.** Nobody tastes anything in the lab, and nobody drinks water from a class filter. Hot water and hot salt solution can burn skin, so follow the safety notes on each page.

Cards marked **Stretch** are optional.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Particles and Mixtures Test, week 7, one lesson. Grades 6–7.
- **Criterion B:** The Sunrise Drink Challenge, week 4, two lessons. Grades 7–8.
- **Criterion C:** Dissolving Sugar, week 3, two lessons. Grades 6–7. Who Wrote the Note? is a second choice.
- **Criterion D:** Clean Water for Riverside, week 6, two lessons. Grades 6–7.

All four are on one page, with student papers and teacher copies: [the chemistry assessment set](/assessment/chemistry/).

## Adapting the unit {#adapt}

- **Grade 6 classes:** plan the Sunrise Drink together on the board, and let each student write only the question, the hypothesis and the variables. Bronze worksheets are enough.
- **Grade 7 classes:** make weeks 1 and 2 one week, use silver worksheets, and give the task [Filter Layer Order](/resources/filter-layer-order-criterion-c/) for Criterion C.
- **Short of time:** leave out week 4 and one of the two tasks in week 6. That saves about six lessons.
- **No lab:** The Squash Test works with plastic bottles. All the other experiments have a virtual lab.
- **What comes next:** the [chemical reactions unit](/sequences/reactions-unit/) and the [acids and alkalis unit](/sequences/acids-unit/), both for Grades 7–9.
- **Multilingual learners:** there are two word banks, [particles and states](/eal/particles-and-states/) and [separating mixtures](/eal/separating-mixtures/), with pictures, simple meanings and read-aloud.
