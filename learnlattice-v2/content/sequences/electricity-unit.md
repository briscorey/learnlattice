---
title: "Electricity and Magnets: a Free MYP Science Unit (Grades 7–9)"
card_title: "Electricity and magnets"
seo_title: "Free MYP Electricity and Magnets Unit Plan (Grades 7–9)"
description: "A free seven-week MYP Sciences unit on circuits, electricity at home and electromagnets for Grades 7–9: three virtual labs, a comic, a circuit game, worksheets, a word mat and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP Science unit on circuits, electricity at home and magnets, Grades 7–9: labs, worksheets, games and assessments for Criteria A to D."
date: 2026-12-29
url: "/sequences/electricity-unit/"
layout: "unit"
share_image: "img/og/units/electricity.jpg"
search_subjects: ["Physics", "Science"]
search_terms: ["electricity unit", "electricity unit plan", "circuits unit", "magnets unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "Week 6 opens the electromagnet lab for current and core only. The number of turns is the question in the Criterion B plan, so it stays closed until the plans are in. Is that how you would run it?"
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Systems"
myp_key_concept_why: "A circuit is a system. Change one part and every other part responds."
related_concepts: ["Function", "Energy", "Evidence"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use what they know about circuits and magnets to build things that work, and what those things cost."
soi: "When one part of a system changes, the whole system responds, and understanding how helps people to design technology that is safe and useful."
inquiry_questions:
  factual:
    - "What does a lamp need before it can light?"
    - "What makes an electromagnet stronger?"
    - "What does a fuse do?"
  conceptual:
    - "Why does changing one part of a circuit change the rest?"
    - "How can we map something that nobody can see?"
  debatable:
    - "Should a town buy a machine that takes away two jobs?"
    - "How much evidence do you need before you trust a claim about magnets?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The week 4 checkpoint and Too Many Plugs, then The Electricity Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "The Scrapyard Electromagnet in week 6: students plan how to test the number of turns." }
  - { letter: "C", name: "Processing and evaluating", how: "Lab results in most weeks, then Resistance of a Wire in week 3." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Magnets at the Recycling Centre in week 7: should a town buy a magnetic sorting line?" }
unit_ui:
  theme: "physics"
  subject: "Physics"
  subject_url: "/subjects/physics/"
  crumb: "Electricity unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From one lamp that will not light to <em>a magnet that can let go</em>: every lesson links a free virtual lab, comic, game, worksheet, task or test, in teaching order."
  symbols: ["A", "V", "Ω", "N", "S", "+"]
  tiles: ["6 V ÷ 12 Ω = 0.5 A", "one gap: no current", "2 lamps in series: dimmer", "double the length = double Ω", "N → S"]
  concepts_note: "Function in weeks 1 and 2, energy at home in week 4, evidence in the Criterion C and D tasks."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "Make it light"
    question: "What does a lamp need?"
    icon: "bulb"
    lessons:
      - focus: "Close the loop"
        steps:
          - { kind: words, page: "/eal/electricity-and-magnetism/", title: "Electricity and magnets: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for seven weeks. The page reads each word aloud." }
          - { kind: game, page: "/resources/circuit-challenge-game/", title: "Circuit Rescue", meta: "Bronze level, 10 minutes", why: "Every Bronze circuit is one loop with something wrong. Ask for a prediction before you press Switch on." }
      - focus: "Find the fault"
        steps:
          - { kind: investigation, page: "/resources/grade-7-electromagnetism-and-circuits-companion-lab/", title: "Circuit fault detective", meta: "Part F only, 1 lesson", why: "Use only Part F this week. Students write their ideas before they touch a wire. The faults to set up are in the teaching notes." }
      - focus: "What fills the gap?"
        steps:
          - { kind: investigation, page: "/resources/conductors-and-insulators-investigation/", title: "What lets a current through?", meta: "Parts A and B, 1 lesson", why: "Ten everyday things in the gap of a circuit. One paperclip lights the lamp and one does not. Why?" }
      - focus: "One loop or two?"
        steps:
          - { kind: comic, page: "/comics/do-lamps-use-up-current/", title: "Do lamps use up current?", why: "Stop after panel 2 and collect guesses. Many students expect the second lamp to get less." }
          - { kind: lab, page: "/labs/circuits/", why: "Add bulbs in series, then in parallel, and watch the ammeter. It falls in one circuit and climbs in the other." }
  - title: "Series and parallel"
    question: "Why did all the lights go out?"
    icon: "plug"
    lessons:
      - focus: "One broken bulb in a hundred"
        span: 3
        steps:
          - { kind: investigation, page: "/resources/electricity-and-circuits-investigation/", why: "Lesson 1: build both circuits and measure. Lesson 2: write the rules. Lesson 3: design the lights for a school." }
          - { kind: generator, page: "/worksheets/science/physics/electricity/", level: gold, mix: "5", title: "Series circuits", meta: "Gold suits Grades 9–10", stretch: true, why: "For Grade 9, after week 3: find the total resistance, then share out the battery's voltage." }
  - title: "Voltage, current and resistance"
    question: "What slows a current down?"
    icon: "bolt"
    lessons:
      - focus: "The push and the flow"
        steps:
          - { kind: interactive, page: "/interactives/circuits.html", title: "Voltage and resistance sliders", why: "Double the voltage, then double the resistance. Students say what the current will do before each move." }
          - { kind: generator, page: "/worksheets/science/physics/electricity/", level: bronze, mix: "1", title: "Voltage, current and resistance", meta: "Bronze suits Grades 8–9", why: "Some questions use mA or kΩ. Do one of those together first, then print." }
      - focus: "A longer wire"
        steps:
          - { kind: lab, page: "/labs/resistance/", why: "Change the length, read two meters, work out R = V ÷ I. Then swap in the thin wire and compare the lines." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/resistance-of-a-wire-criterion-c/", why: "Two wires, one loose clip and an ammeter with only two decimal places. How far can students trust the pattern?" }
          - { kind: investigation, page: "/resources/grade-9-electric-principles-and-energy-companion-lab/", stretch: true, why: "For Grade 9: a resistor gives a straight line and a filament lamp does not. What is the lamp doing?" }
  - title: "Electricity at home"
    question: "Four sockets, four plugs. Is it safe?"
    icon: "home"
    lessons:
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/physics/electricity/", level: bronze, mix: "1", title: "Checkpoint: voltage, current and resistance", meta: "Bronze suits Grades 8–9", why: "Eight questions. Look for mA used as A and for V ÷ I turned upside down, and re-teach before the next lesson." }
      - focus: "Too many plugs"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/too-many-plugs-electricity-safety-cost/", title: "Too many plugs", why: "Lesson 1: add the currents on an extension lead. Lesson 2: five dangers, then what a school stall costs to run." }
          - { kind: generator, page: "/worksheets/science/physics/electricity/", level: silver, mix: "4", title: "Energy and the cost of electricity", meta: "Silver suits Grades 9–10", stretch: true, why: "More practice with kilowatts, hours and the price. New numbers every time you print." }
  - title: "Magnetic fields"
    question: "Can you map something nobody can see?"
    icon: "magnet"
    lessons:
      - focus: "Map it, then measure it"
        span: 3
        steps:
          - { kind: investigation, page: "/resources/magnetism-and-fields-investigation/", why: "Lesson 1: iron filings and a compass. Lesson 2: plan a test of distance. Lesson 3: is it half as strong at twice the distance?" }
  - title: "Electromagnets"
    question: "How do you build a magnet that can let go?"
    icon: "battery"
    lessons:
      - focus: "Switch it on"
        steps:
          - { kind: lab, page: "/labs/electromagnet/", meta: "Steps 2 and 3 today", why: "Change the current, then the core. Leave the number of turns alone: that is the question in the next task." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-scrapyard-electromagnet/", why: "Students plan how to test the number of turns. Collect the plans before anyone goes back to the lab." }
      - focus: "Run the plan"
        steps:
          - { kind: lab, page: "/labs/electromagnet/", title: "Test your own plan", meta: "Step 1, then step 4", why: "Now students follow their own method in the same lab. What did the plan forget?" }
  - title: "Put it to work"
    question: "Should the town buy the magnet?"
    icon: "recycle"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/magnets-at-the-recycling-centre-criterion-d/", why: "A sorting line saves steel and costs two jobs. Students need a device for the first page, then only the source cards." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/electricity/", title: "Electricity review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class. The questions run from circuit symbols to fuses, like the test." }
          - { kind: game, page: "/resources/circuit-challenge-game/", title: "Circuit Rescue, one level up", meta: "Silver level, 10 minutes", why: "Now with branches, a switch for one lamp and an ammeter to place. Pairs who finish can try Gold." }
      - focus: "The Electricity Test"
        steps:
          - { kind: summative, page: "/resources/electricity-test-criterion-a/", why: "32 marks in four parts that match the levels. The student paper and the teacher copy are ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test and practise. You can teach nearly all of it with a projector and one device for each pair. Weeks 1 and 5 are better with real parts: cells, lamps, wires and things to test in week 1, and a bar magnet, iron filings and a compass in week 5.

Use low-voltage cells or a power pack only. Students never work with mains electricity: week 4 is a paper task.

Cards marked **Stretch** are optional. The level named on each worksheet is a starting point: move a student up as soon as they are secure.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Electricity Test, week 7, one lesson. Grades 7–8.
- **Criterion B:** The Scrapyard Electromagnet, week 6, two lessons. Grade 8.
- **Criterion C:** Resistance of a Wire, week 3, two lessons. Grades 8–10.
- **Criterion D:** Magnets at the Recycling Centre, week 7, two lessons. Grades 7–8.

All four are on one page, with student papers and teacher copies: [the electricity assessment set](/assessment/electricity/).

## Adapting the unit {#adapt}

- **Short of time:** leave out week 5 and the Criterion D task. That saves five lessons. The last question in the test is about magnets, so give it ten minutes first.
- **Grade 7 classes:** do the wire lab together and leave out the Criterion C task. In week 6, use Parts A to E of [Electromagnets and Circuit Faults](/resources/grade-7-electromagnetism-and-circuits-companion-lab/), a Criterion C lab written for Grade 7, in place of the Criterion B task. The worksheets start at Grade 8, so leave out the checkpoint and give the currents in Too Many Plugs.
- **Grade 9 classes:** the test is written for Grades 7–8. Add [Does Every Component Obey Ohm's Law?](/resources/grade-9-electric-principles-and-energy-companion-lab/) and a [silver worksheet on power](/worksheets/science/physics/electricity/?level=silver&mix=3) for students who need more.
- **Link to chemistry:** [Plating With Copper](/resources/copper-plating-electrolysis-criterion-c/) uses a current to move metal. It is a Criterion C task for Grades 9–10.
- **Multilingual learners:** the [electricity word bank](/eal/electricity-and-magnetism/) has pictures, simple meanings and read-aloud. Every lab has four key words with a picture.
