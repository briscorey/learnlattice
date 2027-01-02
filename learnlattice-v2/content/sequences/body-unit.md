---
title: "The Body at Work: a Free MYP Science Unit (Grades 6–8)"
card_title: "The body at work"
seo_title: "Free MYP Body Systems Unit (Grades 6–8)"
description: "A free seven-week MYP Sciences unit on digestion, breathing, respiration, the heart, blood and exercise for Grades 6–8. Three virtual labs, a Body Explorer, a comic, a game and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP body systems unit, Grades 6–8: digestion, breathing, heart and blood. Virtual labs, an explorer, a comic and Criteria A to D."
date: 2027-01-02
url: "/sequences/body-unit/"
layout: "unit"
share_image: "img/og/units/body.jpg"
search_subjects: ["Biology", "Science"]
search_terms: ["body systems unit", "human body unit", "digestion unit", "circulatory system unit", "respiration unit", "organ systems unit plan"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Many pages are yours in a new order. The test, The Blood Bus, the blood comic and the Body Explorer are new."
  - "Students never have to share their own weight, food, pulse or health. Is the note in the unit clear enough for your school?"
  - "Running in week 5 and the food tests in week 2 need a risk assessment from your school."
grades: "Grades 6–8"
myp_years: "MYP Years 1–3"
length: "About 7 weeks"
lessons_per_week: "3 lessons a week"
myp_key_concept: "Systems"
myp_key_concept_why: "Food, air, heart and blood are separate systems, and each one fails without the others."
related_concepts: ["Function", "Interaction", "Evidence"]
myp_global_context: "Identities and Relationships"
myp_global_context_why: "The unit is about what every human body does, and about what people can give to each other."
soi: "No body system works alone: each one depends on what the others bring and take away."
inquiry_questions:
  factual:
    - "What happens to a sandwich after you swallow it?"
    - "Which way does the blood go round the body?"
  conceptual:
    - "Why is breathing not the same as respiration?"
    - "How do the systems change together when we run?"
  debatable:
    - "Should people get something for giving blood?"
    - "How much can one pulse count tell us?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Body at Work Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "The Lunchbox Detectives in week 2: plan food tests that check a poster." }
  - { letter: "C", name: "Processing and evaluating", how: "Exercise and Heart Rate in week 5: one prediction with two parts." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "The Blood Bus in week 6: how can a region find enough blood donors?" }
unit_ui:
  theme: "biology"
  subject: "Biology"
  subject_url: "/subjects/biology/"
  crumb: "Body unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From <em>a sandwich</em> to a sprint: every lesson links a free lab, explorer, comic, game, investigation, task or test, in teaching order."
  symbols: ["O₂", "CO₂", "♥", "→", "L", "?"]
  tiles: ["18 beats × 4 = 72 a minute", "air in 21% → air out 16%", "lungs → heart → body → heart", "0.5 L × 14 = 7 L a minute", "starch → sugar → blood"]
  concepts_note: "Function in weeks 1 and 4, evidence in weeks 2, 3 and 5, and interaction in weeks 5 and 6."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/games/topics/body/"
weeks:
  - title: "Follow a sandwich"
    question: "Where is your lunch now?"
    icon: "cell"
    lessons:
      - focus: "From mouth to blood"
        steps:
          - { kind: interactive, page: "/interactives/body.html", title: "Body Explorer: Follow a sandwich", why: "Move the food one place at a time. Which part of the bread is cut first, and which part is never cut?" }
          - { kind: words, page: "/eal/body-at-work/", title: "Body systems: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Cells, tissues, organs"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/from-cell-to-body-levels-of-organisation/", title: "From Cell to Body", meta: "2 lessons", why: "Sort 16 cards and build three chains, from one cell to a whole system." }
  - title: "What is in it?"
    question: "How can you find sugar in food without tasting it?"
    icon: "testtube"
    lessons:
      - focus: "Four tests"
        steps:
          - { kind: lab, page: "/labs/food-tests/", title: "Food tests", why: "Test two foods only. Keep the others for the task, so the plan is a real one." }
          - { kind: worked, page: "/worked-examples/body-numbers.html", stretch: true, title: "Why does the gut have folds?", meta: "Problem 4", why: "A strip of paper shows how four times as much wall fits into the same place." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/lunchbox-detectives-food-tests-challenge/", title: "The Lunchbox Detectives", meta: "2 lessons, written for Grade 7", why: "A poster says that bread is just starch. Students plan fair tests with controls to check it." }
  - title: "One breath"
    question: "What pulls the air in?"
    icon: "lungs"
    lessons:
      - focus: "The muscle under the lungs"
        steps:
          - { kind: interactive, page: "/interactives/body.html#breath", title: "Body Explorer: One breath", why: "Pull the diaphragm down and watch the lungs. Students put a hand on their ribs and compare." }
          - { kind: worked, page: "/worked-examples/body-numbers.html", title: "How much air in one minute?", meta: "Problem 2", why: "Breaths and litres both change in a run. Most students forget one of them." }
      - focus: "Who is in charge?"
        steps:
          - { kind: investigation, page: "/resources/the-breathing-rate-mystery/", title: "The Breathing Rate Mystery", meta: "1 lesson, written for Grades 7–8", why: "Breathing doubles after exercise. Is it the lungs that decide, or the cells?" }
      - focus: "Breathing is not respiration"
        steps:
          - { kind: lab, page: "/labs/yeast/", title: "Yeast respiration", why: "Yeast has no lungs, and it still respires. Count the bubbles and ask where the gas comes from." }
          - { kind: investigation, page: "/resources/yeast-respiration-criterion-c/", stretch: true, title: "Yeast Respiration and Temperature", meta: "2 lessons, Criterion C, Grades 7–8", why: "A second set of data for a class that is ready for a curve with a peak." }
  - title: "Round trip"
    question: "How does the blood find its way back?"
    icon: "heart-organ"
    lessons:
      - focus: "Ride with a red cell"
        steps:
          - { kind: interactive, page: "/interactives/body.html#heart", title: "Body Explorer: Round trip", why: "Two visits to the heart on every trip. Ask the class to say the eight places in order." }
          - { kind: comic, page: "/comics/is-your-blood-blue-inside/", title: "Is your blood blue inside?", why: "Stop after panel 2 and ask for a test. Then look at the colours in your textbook again." }
      - focus: "Plan the route"
        steps:
          - { kind: game, page: "/games/blood-run/", title: "Blood Run", meta: "15 minutes, bronze then silver", why: "Students steer one drop of blood and swap the gases at each organ. They say the vessel aloud." }
      - focus: "Draw it from memory"
        steps:
          - { kind: game, page: "/games/blood-run/", title: "Blood Run: harder routes", meta: "15 minutes, silver or gold", why: "Each pair draws the loop with two colours first, and then plays to check it." }
  - title: "Run!"
    question: "What changes in the first minute?"
    icon: "stopwatch"
    lessons:
      - focus: "All systems together"
        steps:
          - { kind: interactive, page: "/interactives/body.html#run", title: "Body Explorer: Run!", why: "Start to run, then stop one system. The muscles show at once what they miss." }
          - { kind: lab, page: "/labs/heart-rate/", title: "Exercise and heart rate", why: "The virtual lab gives every student data, and nobody has to show a pulse of their own." }
          - { kind: investigation, page: "/resources/grade-6-body-systems-inquiry-companion-investigation-pack/", stretch: true, title: "Body Systems Working Together", meta: "1 lesson, Grade 6", why: "One minute of real exercise. Use it if your class can go outside or to the gym." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/exercise-and-heart-rate-criterion-c/", title: "Exercise and Heart Rate", meta: "2 lessons, Grades 6–7", why: "The first half of Maya's prediction is easy to check. The second half is hiding between her readings." }
          - { kind: worked, page: "/worked-examples/body-numbers.html", title: "From a pulse to a percentage", meta: "Problems 1 and 3", why: "Use them in the first ten minutes: count × 4, and what to divide by." }
  - title: "Can you share it?"
    question: "What is inside one drop of blood?"
    icon: "drop"
    lessons:
      - focus: "Four parts of the blood"
        steps:
          - { kind: game, page: "/games/topics/body/", title: "Body systems review games", meta: "Choose Inside the blood", why: "Red cells, white cells, platelets and plasma in one team game. Students need them for the task." }
          - { kind: lab, page: "/labs/outbreak/", stretch: true, title: "Stopping an outbreak", meta: "For Grade 8", why: "What do white cells and a vaccine change for a whole town? An invented, mild bug, 200 people and one first case." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/the-blood-bus-criterion-d/", title: "The Blood Bus", meta: "2 lessons, Grades 7–8", why: "A gift card or a bus? Both plans bring enough blood, so students need more than a calculation." }
  - title: "Use it and show it"
    question: "Which system is the most important one?"
    icon: "star"
    lessons:
      - focus: "Look back"
        steps:
          - { kind: game, page: "/games/topics/body/", title: "Body systems review games", meta: "Teams on the board, no login", why: "Ask each team to say why an answer is right, and not only which one." }
          - { kind: interactive, page: "/interactives/body.html#run", title: "Body Explorer: one last mission", meta: "10 minutes", why: "The heart stays slow. Each pair writes two sentences to explain what the muscles miss." }
      - focus: "The test"
        steps:
          - { kind: summative, page: "/resources/the-body-at-work-test-criterion-a/", title: "The Body at Work Test", why: "Four parts that match the levels. The last question is about a climber on a high mountain." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

The unit follows two things on their way to a muscle: food and oxygen. In weeks 1 and 2 students follow the food. In week 3 they follow the air. In week 4 the blood brings both to the cells. In week 5 the body starts to run, and everything changes together. Each week opens with a question, and students say what they think before they find out.

**One large drawing.** Put the outline of a body on the wall in week 1. Each week, one group adds a system and draws an arrow to a system that is already there. By week 5 no organ should stand alone.

**Two words to listen for.** Breathing moves air. Respiration happens in cells. Each time somebody mixes them up, ask: "Does yeast do it too?"

**Look after your students.** The unit is about bodies in general, and nobody has to share anything about their own. Do not weigh students, compare pulses or ask what they ate. Anyone who is ill, or who should not run, can be the timer. Someone in the class may have asthma, diabetes or a heart condition, or may worry about a person at home. Say at the start that they can talk to you alone.

**Safety.** Food tests use chemicals and hot water, and running needs a safe surface and a warm-up. Follow the safety notes on each page and the rules of your school. The virtual labs need no equipment.

Cards marked **Stretch** are optional.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Body at Work Test, week 7, one lesson. Grades 6–8.
- **Criterion B:** The Lunchbox Detectives, week 2, two lessons. Grade 7.
- **Criterion C:** Exercise and Heart Rate, week 5, two lessons. Grades 6–7.
- **Criterion D:** The Blood Bus, week 6, two lessons. Grades 7–8.

All four have student papers and teacher copies in [the body assessment set](/assessment/body/).

## Adapting the unit {#adapt}

- **Grade 6 classes:** use the variables table of The Lunchbox Detectives together as a class, and leave the calculations in question 4 of The Blood Bus.
- **Grade 8 classes:** use [Yeast Respiration and Temperature](/resources/yeast-respiration-criterion-c/) for Criterion C. The heart rate task is then good practice.
- **Short of time:** leave out From Cell to Body if your class did it in the cells unit, and the second game lesson in week 4. That saves three lessons.
- **No equipment:** the three virtual labs and the Body Explorer cover the measurements.
- **With the sports department:** they can measure a class mean for the heart rate before and after a run, with no names.
- **What comes before:** the [cells unit](/sequences/cells-unit/) for Grades 7–9 or a first look at plant and animal cells.
- **What comes next:** [body control](/sequences/body-control-unit/) for Grades 9–10, where nerves and hormones take over.
- **Multilingual learners:** the [word bank](/eal/body-at-work/) has pictures, simple meanings and read-aloud. *Vessel*, *valve* and *swallow* all have another meaning outside biology.
