---
title: "Chemical Reactions: a Free MYP Science Unit (Grades 7–9)"
card_title: "Chemical reactions"
seo_title: "Free MYP Chemical Reactions Unit Plan (Grades 7–9)"
description: "A free eight-week MYP Sciences unit on chemical reactions for Grades 7–9: burning, conservation of mass, balancing equations, hot and cold reactions, rates, metals, acids and rust. Virtual labs, games, a comic and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free eight-week MYP chemical reactions unit for Grades 7–9: conservation of mass, equations, rates, metals, acids and rust, with labs and Criteria A to D."
date: 2026-12-29
url: "/sequences/reactions-unit/"
layout: "unit"
share_image: "img/og/units/reactions.jpg"
search_subjects: ["Chemistry", "Science"]
search_terms: ["reactions unit", "chemical reactions unit", "chemical reactions unit plan", "chemistry unit plan", "chemical change unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether eight weeks is right for your classes."
  - "Week 7 is a short acids week, because about half the marks on the Chemical Reactions Test are about acids. Would you keep it here?"
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 8 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Change"
myp_key_concept_why: "New substances form in every reaction, but the atoms are the same ones that we started with."
related_concepts: ["Balance", "Energy", "Evidence"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use reactions, from cold packs to making metals, and how they stop the ones they do not want."
soi: "Atoms are kept in every chemical change, and when we understand how they rearrange, we can speed up the changes that we want and slow down the ones that we do not."
inquiry_questions:
  factual:
    - "What are the signs of a chemical reaction?"
    - "What does iron need before it rusts?"
  conceptual:
    - "How can something new appear if no atoms are made?"
    - "Why do some reactions finish in seconds and others take years?"
  debatable:
    - "Is a balanced equation always a true one?"
    - "How much should a town pay to stop a bridge from rusting?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Balancing Equations With Bricks in week 3 and The Chemical Reactions Test in week 8." }
  - { letter: "B", name: "Inquiring and designing", how: "The Instant Cold Pack Challenge in week 4: students plan how to test it." }
  - { letter: "C", name: "Processing and evaluating", how: "Where Did the Mass Go? in week 2, then The Metal League Table in week 6." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "The Cost of Rust in week 8: how to protect a footbridge by the sea." }
unit_ui:
  theme: "chemistry"
  subject: "Chemistry"
  subject_url: "/subjects/chemistry/"
  crumb: "Reactions unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From a log on the fire to <em>a bridge that is turning to rust</em>: every lesson links a free virtual lab, comic, game, worksheet, task or test, in teaching order."
  symbols: ["H", "O", "→", "Fe", "+", "°C"]
  tiles: ["2H₂ + O₂ → 2H₂O", "sealed jar: 350 g → 350 g", "hot water finishes first", "Mg > Zn > Fe > Cu", "acid + alkali → salt + water"]
  concepts_note: "Balance in weeks 1 to 3, energy in weeks 4 to 6, evidence in every week."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "What is a reaction?"
    question: "The log burned. Where did it go?"
    icon: "flame"
    lessons:
      - focus: "New substance or not?"
        steps:
          - { kind: game, page: "/resources/change-classifier-game/", title: "Change Classifier", meta: "1 lesson, with a recording sheet", why: "Melting, burning, dissolving: students sort each change and say what the evidence is." }
          - { kind: words, page: "/eal/chemical-reactions/", title: "Chemical reactions: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Where does a candle go?"
        span: 2
        steps:
          - { kind: comic, page: "/comics/does-fire-destroy-things/", title: "Does fire destroy things?", why: "Stop after panel 2 and ask where the log is now. Write the ideas down and keep them for week 2." }
          - { kind: investigation, page: "/resources/the-disappearing-candle-chemistry-investigation/", title: "The Disappearing Candle", why: "Do Parts A and B: a candle in a closed jar, then steel wool that rusts. Leave the equations in Part C for week 3." }
  - title: "Nothing is lost"
    question: "How can burning make something heavier?"
    icon: "scales"
    lessons:
      - focus: "Open or sealed?"
        steps:
          - { kind: lab, page: "/labs/conservation-of-mass/", why: "Run the same reaction open, then sealed. Ask for a prediction before every reading." }
      - focus: "Find the missing mass"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/grade-8-conservation-of-mass-investigation/", title: "Where Did the Mass Go?", why: "Lesson 1: weigh dissolving, fizzing and burning. Lesson 2: design a test that finds the mass that seems to be lost." }
  - title: "Count the atoms"
    question: "One brick is left over. What do we do with it?"
    icon: "brick"
    lessons:
      - focus: "Build it, then write it"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/balancing-equations-with-bricks/", title: "Balancing equations with bricks", why: "Whole molecules only, and no spare bricks. Grade 7 can stop after Part B and use word equations for the rest of the unit." }
      - focus: "Balance on paper"
        steps:
          - { kind: worked, page: "/worked-examples/balancing-equations.html", title: "Balancing equations, step by step", why: "Show one step at a time and ask for the next one." }
          - { kind: generator, page: "/worksheets/science/chemistry/balancing-equations/", level: bronze, title: "Balancing equations", meta: "Bronze suits Grade 8", why: "Begin with counting atoms. Students draw a table for every question." }
          - { kind: game, page: "/games/reaction-bench/", title: "Reaction Bench", meta: "Bronze level, 10 minutes", why: "Add whole molecules until every atom has a place, then press React." }
  - title: "Hot or cold?"
    question: "How can a bag turn cold without a fridge?"
    icon: "thermometer"
    lessons:
      - focus: "Watch the thermometer"
        steps:
          - { kind: lab, page: "/labs/exo-endo/", why: "Six reactions in a cup. Students sort them into two groups, then name the groups." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/instant-cold-pack-challenge/", why: "A sports team needs a cold pack that cools by at least 10 °C. Students plan the investigation." }
  - title: "How fast?"
    question: "Why does the tablet in hot water finish first?"
    icon: "stopwatch"
    lessons:
      - focus: "Three cups, one tablet each"
        steps:
          - { kind: investigation, page: "/resources/grade-8-reaction-rates-temperature/", title: "Temperature and reaction rate", meta: "1 lesson", why: "Cold, warm and hot water with a fizzing tablet. Then explain the results with moving particles." }
      - focus: "Speed it up"
        steps:
          - { kind: lab, page: "/labs/reaction-rates/", why: "Change one thing at a time: temperature, concentration or surface area. Which curve is steepest?" }
          - { kind: investigation, page: "/resources/reaction-rates-and-collision-theory-lab/", title: "Reaction rates and collision theory", stretch: true, why: "For Grade 9: two more experiments, with data to process." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/chemistry/balancing-equations/", level: silver, title: "Checkpoint: balancing equations", meta: "Silver suits Grade 9", why: "Two weeks after the bricks, can they still do it? Look for a small number that has changed. Grade 8 can stay on bronze." }
  - title: "Which metal wins?"
    question: "Why does an iron nail turn pink in a blue liquid?"
    icon: "trophy"
    lessons:
      - focus: "Metals against metals"
        steps:
          - { kind: lab, page: "/labs/reactivity/", why: "Four metals, four solutions. Students use the results to build their own league table." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/metal-league-table-reactivity-criterion-c/", why: "Three trials, one strange result and a hypothesis to test." }
      - focus: "Start the rust"
        steps:
          - { kind: investigation, page: "/resources/the-rusting-race/", title: "The Rusting Race", meta: "1 lesson, then 5 minutes a day", why: "Set up the nails now. Students check them at the start of each lesson next week." }
  - title: "Acids"
    question: "What can a red cabbage tell us?"
    icon: "drop"
    lessons:
      - focus: "Drop by drop"
        steps:
          - { kind: lab, page: "/labs/neutralisation/", why: "Add alkali to acid and watch the pH. Nothing much happens, and then it all changes at once." }
      - focus: "Red cabbage and a salt"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/acids-bases-and-neutralisation-investigation/", title: "Acids, bases and neutralisation", meta: "2 lessons", why: "Do Parts A to C: test eight substances, then follow the temperature as acid meets alkali. This prepares students for the test." }
  - title: "Use it and show it"
    question: "How much should a town pay to stop rust?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/the-cost-of-rust-criterion-d/", why: "Begin with the results of the Rusting Race. Then students advise a council on its footbridge by the sea." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/reactions/", title: "Chemical reactions review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class. There is a set on acids too." }
      - focus: "The Chemical Reactions Test"
        steps:
          - { kind: summative, page: "/resources/chemical-reactions-test-criterion-a/", why: "Four parts that match the levels. It uses word equations, so nothing on it has to be balanced. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test and practise. You can teach a lot of it with a projector and one device for each pair. The practical lessons use common things: candles, steel wool, fizzing tablets, iron nails and red cabbage. Each lesson page has its own equipment list and safety notes, so read them first and check your lab rules.

Cards marked **Stretch** are optional. The level named on each worksheet is a starting point: move a student up as soon as they are secure.

**One idea to come back to.** In week 1, keep the class's answers to "Where is the log now?" Read them again after week 2 and after week 3. Students can see how much their own thinking has changed.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Chemical Reactions Test, week 8, one lesson. Grades 7–9.
- **Criterion B:** The Instant Cold Pack Challenge, week 4, two lessons. Grades 7–8.
- **Criterion C:** The Metal League Table, week 6, two lessons. Grades 8–9.
- **Criterion D:** The Cost of Rust, week 8, two lessons. Grade 8.

All four are on one page, with student papers and teacher copies: [the chemistry assessment set](/assessment/chemistry/).

## Adapting the unit {#adapt}

- **Short of time:** leave out week 5, or teach only its first lesson. Rates are not in the test. If you leave out acids in week 7, about half the test has to go too, and the teaching notes on the [test page](/resources/chemical-reactions-test-criterion-a/) say which questions.
- **Grade 7 classes:** in week 3, do Parts A and B of the bricks lesson and leave the worksheets. Use word equations after that. In week 6, do the virtual lab and the Rusting Race, and leave out the Criterion C task.
- **Grade 9 classes:** for Criterion D, use [Is E10 Petrol Greener?](/resources/is-e10-petrol-greener-criterion-d/) It begins with the [energy from fuels lab](/labs/fuels/).
- **Grade 10 classes:** add [Plating With Copper](/resources/copper-plating-electrolysis-criterion-c/) for Criterion C, the [exam-style investigation on rates](/resources/rates-of-reaction-exam-style-investigation/) and the [moles worksheets](/worksheets/science/chemistry/moles/).
- **Grade 10 classes:** the [moles unit](/sequences/moles-unit/) comes next. It turns the balanced equations of this unit into grams.
- **More on acids:** the [acids and alkalis unit](/sequences/acids-unit/) gives seven weeks to the topic of week 7. If your class takes both units, leave out week 7 here and the acids questions on the test.
- **Multilingual learners:** the [chemical reactions word bank](/eal/chemical-reactions/) and the [acids and alkalis word bank](/eal/acids-and-alkalis/) have pictures, simple meanings and read-aloud. Every lab has four key words with a picture.
