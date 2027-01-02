---
title: "Averages and Data: a Free MYP Statistics Unit (Grades 7–8)"
card_title: "Averages and data"
seo_title: "Free MYP Averages and Data Unit (Grades 7–8)"
description: "A free seven-week MYP statistics unit for Grades 7–8: a class survey, the mean as an equal share, choosing an average, pie charts, scatter graphs, misleading graphs and a school canteen report. Comics, games, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP averages and data unit for Grades 7–8: surveys, mean, median, charts, scatter graphs and misleading graphs, with Criteria A to D."
date: 2026-12-30
url: "/sequences/statistics-unit/"
layout: "unit"
share_image: "img/og/units/statistics.jpg"
search_subjects: ["Mathematics"]
search_terms: ["statistics unit", "statistics unit plan", "averages and data unit", "averages unit", "data handling unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "Survey Your School is split: students plan and collect in week 1, then draw and present in week 4. Does that work in your school?"
grades: "Grades 7–8"
myp_years: "MYP Years 2–3"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "Every week connects one number or one picture with the group of people behind it."
related_concepts: ["Representation", "Quantity", "Validity"]
myp_global_context: "Fairness and Development"
myp_global_context_why: "How people use data to argue, to decide and sometimes to mislead, and how we can check them."
soi: "The way we represent data changes what people believe about it, so fair decisions need more than one number and more than one picture."
inquiry_questions:
  factual:
    - "What is the difference between the mean and the median?"
    - "What does a scatter graph show?"
  conceptual:
    - "How can one number describe a whole group?"
    - "Why can two groups have the same mean and still be very different?"
  debatable:
    - "Is it possible to ask a completely fair question?"
    - "Can a graph with correct numbers be a lie?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "What Is the Mean? in week 2 and The Averages and Graphs Test in week 7." }
  - { letter: "B", name: "Investigating patterns", how: "Questioning Statistical Claims in week 6, for Grade 8: test a newspaper's claim with your own data." }
  - { letter: "C", name: "Communicating", how: "The Screen Time Survey in week 4: organise the data, choose two graphs and write for a reader." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "School Canteen Health Check in week 7: averages, percentages and a report." }
unit_ui:
  theme: "algebra"
  subject: "Statistics"
  subject_url: "/subjects/statistics/"
  crumb: "Averages and data unit"
  sub: "a complete MYP statistics unit, lesson by lesson"
  lead: "From <em>towers of cubes</em> to a graph that tricks your eyes: every lesson links a free comic, game, investigation, worksheet or test, in teaching order."
  symbols: ["x̄", "%", "Σ", "360°", "?", "÷"]
  tiles: ["20 cubes ÷ 5 towers = 4", "2, 2, 3, 3, 40 → median 3", "same mean, different buses", "90° out of 360° = 1/4", "warmer day → more smoothies"]
  concepts_note: "Quantity in weeks 2 and 3, representation in weeks 4 and 5, validity in weeks 1 and 6."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/"
weeks:
  - title: "Ask a good question"
    question: "Who should we ask, and what should we say?"
    icon: "group"
    lessons:
      - focus: "Plan and collect"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/grade-6-survey-your-school-investigation/", title: "Survey Your School: plan and collect", meta: "Phases 1 and 2, 2 lessons", why: "Each group writes one question and decides who to ask. Collect 30 answers before week 4." }
          - { kind: words, page: "/eal/averages-and-data/", title: "Averages and data: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
  - title: "The equal share"
    question: "The average is 10. So why did Zib get 2?"
    icon: "scales"
    lessons:
      - focus: "Level the towers"
        span: 2
        steps:
          - { kind: comic, page: "/comics/is-the-average-what-most-people-have/", title: "Is the average what most people have?", why: "Stop after panel 3. How can the poster be true?" }
          - { kind: investigation, page: "/resources/what-is-the-mean-level-the-towers/", title: "What is the mean? Level the towers", why: "Cubes first, then the rule. In lesson 2, one giant value changes everything." }
      - focus: "Mean, median, mode and range"
        steps:
          - { kind: game, page: "/games/level-up-towers/", title: "Tower Shuffle", meta: "10 minutes", why: "Level the bricks for the mean, then line the towers up for the median." }
          - { kind: generator, page: "/worksheets/statistics/averages/", level: bronze, why: "All four from short lists. Ask for the ordered list first, every time." }
  - title: "Which average?"
    question: "Two groups have the same mean. Are they the same?"
    icon: "compass"
    lessons:
      - focus: "Pull one value"
        steps:
          - { kind: interactive, page: "/interactives/mean-median-mode.html", title: "Mean, median and mode", why: "Add one very large value. Which averages move?" }
          - { kind: generator, page: "/worksheets/statistics/averages/", level: silver, why: "Two middle values, a missing value and averages from diagrams." }
      - focus: "Compare your hands"
        steps:
          - { kind: investigation, page: "/resources/the-reaction-time-experiment/", title: "The Reaction Time Experiment", why: "Students catch a ruler and compare two sets of results. If they have not met box plots, use the median and the range." }
      - focus: "Averages from a table"
        steps:
          - { kind: worked, page: "/worked-examples/mean-from-table.html", title: "The mean from a frequency table", why: "Show one step at a time. What does each row stand for?" }
          - { kind: generator, page: "/worksheets/statistics/averages/", level: gold, title: "Averages from tables", why: "Frequency tables first. The grouped tables are for students who want more." }
  - title: "Draw it"
    question: "What can a circle show that bars cannot?"
    icon: "graph"
    lessons:
      - focus: "Pie charts"
        steps:
          - { kind: generator, page: "/worksheets/statistics/pie-charts/", level: bronze, level_to: silver, why: "Read the sectors first, then draw them with an angle column." }
      - focus: "Show your survey"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/grade-6-survey-your-school-investigation/", title: "Survey Your School: draw and present", meta: "Phases 3 and 4, 2 lessons", why: "The answers from week 1 come back. Each group picks one average and one graph, and defends both." }
      - focus: "Criterion C task"
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/summative-criterion-c-screen-time-data/", title: "The Screen Time Survey", why: "Two graphs of the same data, then a short text for newspaper readers." }
  - title: "Two things at once"
    question: "Do more smoothies make the day warmer?"
    icon: "sun"
    lessons:
      - focus: "Points and patterns"
        steps:
          - { kind: explainer, page: "/resources/understand-scatter-graphs/", title: "Scatter graphs explained", why: "Positive, negative or none. Then ask the question of the week." }
      - focus: "Practise"
        steps:
          - { kind: generator, page: "/worksheets/statistics/scatter-graphs/", level: bronze, level_to: silver, why: "Name the correlation, read a point, then plot from a table." }
          - { kind: investigation, page: "/resources/grade-8-scatter-graphs-investigation/", title: "Height and armspan", stretch: true, why: "For Grade 8: a line of best fit. Measuring is a choice, so offer the class data table on the sheet too." }
  - title: "Question it"
    question: "How can a true graph trick you?"
    icon: "eye"
    lessons:
      - focus: "The same data, twice"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/the-misleading-graph-statistics-investigation/", title: "The Misleading Graph", meta: "The first 2 lessons", why: "Students make one graph that looks dramatic and one that looks boring, from the same numbers." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/criterion-b-assessment-statistical-claims/", title: "Questioning Statistical Claims", meta: "1–2 lessons, Grade 8", why: "Is the newspaper right? Students collect their own data and judge the claim." }
          - { kind: checkpoint, page: "/worksheets/statistics/averages/", level: silver, title: "Checkpoint: averages", meta: "Grade 7 can do this instead", why: "Look for medians from lists that are not in order, and for totals that were not divided." }
  - title: "Use it and show it"
    question: "Is our canteen healthy, and how do we know?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/is-our-school-canteen-healthy/", title: "School Canteen Health Check", why: "Five lunches, one rule and a report with numbers. Written for Grades 6 and 7." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/averages/", title: "Mean, median and mode review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class." }
      - focus: "The test"
        steps:
          - { kind: summative, page: "/resources/averages-and-graphs-test-criterion-a/", title: "The Averages and Graphs Test", why: "Four parts that match the levels. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, and most weeks use data that students collect themselves. The worksheet makers give a new sheet every click, so the level on each card is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**One habit for the whole unit.** When someone says "average", ask: **"Which average?"** Do it with the news, with adverts and with your own school.

**Plan ahead for the survey.** Students write their questions in week 1 and use the answers in week 4, so they have time to ask 30 people. Check the questions first. Leave out anything about health, money, religion or family, and collect no names.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Averages and Graphs Test, week 7, one lesson. Grades 7–8.
- **Criterion B:** Questioning Statistical Claims, week 6, one or two lessons. Grades 8–9.
- **Criterion C:** The Screen Time Survey, week 4, one lesson of 55 minutes. Grade 7.
- **Criterion D:** School Canteen Health Check, week 7, two lessons. Grades 6–7.

The test and the Screen Time Survey have student papers and teacher copies in the [Grade 7 maths set](/assessment/grade-7-maths/).

## Adapting the unit {#adapt}

- **Short of time:** leave out week 5 and question 15 of the test. Do the survey as homework and share only the best graph from each group.
- **Grade 7 classes:** in week 6, do the averages checkpoint in place of the Criterion B task. In week 3, stop before the grouped tables.
- **Grade 8 classes:** for Criterion C, use [The Hot Chocolate Stall](/resources/the-hot-chocolate-stall-criterion-c/), which is about scatter graphs. For Criterion D, use the [capture-recapture investigation](/resources/how-many-fish-in-the-lake/).
- **Grade 6 classes:** weeks 1, 2 and 4 work well alone, without the Criterion C task.
- **Chance comes next:** the [probability test set](/assessment/probability/) and the comic [Six Must Be Next!](/comics/six-must-be-next/) follow on from this unit.
- **Multilingual learners:** the [word bank](/eal/averages-and-data/) has pictures, simple meanings and read-aloud. Many of the words, such as *mean*, *range* and *key*, have a different everyday meaning.
