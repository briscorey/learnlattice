---
title: "Body Control: a Free MYP Homeostasis Unit (Grades 9–10)"
card_title: "Body control"
seo_title: "Free MYP Homeostasis Unit Plan: Biology, Grades 9–10"
description: "A free eight-week MYP Sciences unit on the nervous system, hormones and homeostasis for Grades 9–10: reaction time, reflexes, synapses, blood sugar, body temperature and the kidneys. A comic, a body control explorer, a sweat practical, worked examples, review games and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free eight-week MYP homeostasis unit for Grades 9–10: reflexes, synapses, blood sugar, temperature and kidneys, with practicals and Criteria A to D tasks."
date: 2026-12-31
url: "/sequences/body-control-unit/"
layout: "unit"
share_image: "img/og/units/body-control.jpg"
search_subjects: ["Biology", "Science"]
search_terms: ["homeostasis unit", "body control unit", "nervous system unit", "hormones unit", "homeostasis unit plan", "blood sugar unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether eight weeks is right for your classes."
  - "Week 5 is about diabetes. Please read the note for teachers in How to use this unit before you use it."
grades: "Grades 9–10"
myp_years: "MYP Years 4–5"
length: "About 8 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Systems"
myp_key_concept_why: "Nerves, hormones, organs and skin work together. When one part is missing, the whole system shows it."
related_concepts: ["Balance", "Function", "Consequences"]
myp_global_context: "Identities and Relationships"
myp_global_context_why: "What our bodies do without asking us, and what we choose to put into them."
soi: "A body stays in balance because it notices every change and answers it, so when we know the signals we can protect ourselves and others."
inquiry_questions:
  factual:
    - "What path does a signal take in a reflex?"
    - "What do insulin and glucagon do?"
  conceptual:
    - "Why is a reflex quicker than a decision?"
    - "How can something change all the time and still be in balance?"
  debatable:
    - "Should the law decide what young people drink?"
    - "Do we control our bodies, or do they control us?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Body Control Test in week 8, from a thorn in the foot to a race on a hot day. The two practicals in weeks 6 and 7 have a Criterion A rubric too." }
  - { letter: "B", name: "Inquiring and designing", how: "The Distracted Goalkeeper in week 3: does a busy brain react more slowly?" }
  - { letter: "C", name: "Processing and evaluating", how: "The Sugar Curve in week 5: two curves and a hypothesis that is only half true." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "The Energy Drink Law in week 4: should shops stop selling them to people under 16?" }
unit_ui:
  theme: "biology"
  subject: "Biology"
  subject_url: "/subjects/biology/"
  crumb: "Body control unit"
  sub: "a complete MYP biology unit, lesson by lesson"
  lead: "From a falling ruler to <em>a runner on a very hot day</em>: every lesson links a free explorer, comic, lab, practical, worked example, task or test, in teaching order."
  symbols: ["37 °C", "ms", "mmol/L", "A → B → C", "↑ ↓", "1.2 m"]
  tiles: ["notice → decide → answer", "0.15 s to decide", "insulin ↓ sugar", "glucagon ↑ sugar", "sweat takes energy away"]
  concepts_note: "Function in weeks 1 to 4, balance in weeks 5 and 6, consequences in weeks 4 and 7."
  investigate: "Virtual labs and practicals"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "How fast are you?"
    question: "How long is the time between green and go?"
    icon: "stopwatch"
    lessons:
      - focus: "Wait for green"
        steps:
          - { kind: interactive, page: "/interactives/body-control.html", title: "Body Control Explorer: how fast are you?", why: "Five quiet tries, then five with a busy brain. Students compare only their own two means. Nothing is saved." }
          - { kind: words, page: "/eal/body-control/", title: "Body control: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "One number is not enough"
        steps:
          - { kind: generator, page: "/worksheets/science/skills/processing-data/", level: bronze, title: "Processing data: means and anomalies", meta: "Bronze suits Grade 9", why: "The same skill as in the first lesson, with new numbers. Students need it again in week 5." }
  - title: "The short cut"
    question: "Who gave the order to move?"
    icon: "bolt"
    lessons:
      - focus: "The hand and the cactus"
        steps:
          - { kind: comic, page: "/comics/does-your-brain-pull-your-hand-away/", title: "Does your brain pull your hand away?", why: "Stop after panel 4. Everybody writes down who gave the order." }
      - focus: "Two paths"
        steps:
          - { kind: interactive, page: "/interactives/body-control.html#signal", title: "Body Control Explorer: follow the signal", meta: "The second view", why: "Compare the way through the spinal cord with the way through the brain. Then try to make the brain win." }
          - { kind: worked, page: "/worked-examples/control-loops.html", title: "Control Loops, step by step", why: "Problem 1 today. Problem 2 belongs to week 3, problem 3 to week 5 and problem 4 to week 6." }
      - focus: "How fast is a signal?"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/speed-distance-time/", level: silver, title: "Speed, distance and time", meta: "Silver suits Grades 9–10", why: "Six questions are enough. Then ask how long a signal needs from a giraffe's foot: 5 m at 60 m/s." }
  - title: "A busy brain"
    question: "Can you do two things at once?"
    icon: "ruler"
    lessons:
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-distracted-goalkeeper-criterion-b/", why: "Students say which step of the path gets slower, find out when a goalkeeper is too late and plan a test with a falling ruler." }
      - focus: "Try the plan"
        steps:
          - { kind: investigation, page: "/resources/the-reaction-time-experiment/", title: "The Reaction Time Experiment", meta: "One lesson", why: "The ruler method in short steps, with box plots. Let students change it to fit their own plan: quiet and distracted." }
          - { kind: lab, page: "/labs/reaction-time/", title: "Catch the ruler", why: "The same test on a screen, for a class with no rulers or a student who was away. Catch, read the scale and change the distance into a time." }
  - title: "Crossing the gap"
    question: "How can a drink change a signal?"
    icon: "cup"
    lessons:
      - focus: "A chemical in the gap"
        steps:
          - { kind: interactive, page: "/interactives/body-control.html#signal", title: "Back to the gap", meta: "15 minutes", why: "Stop the signal in the gap. It is electrical before, chemical in the gap and electrical after it. Students draw the three steps." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/the-energy-drink-law-criterion-d/", why: "Six source cards about caffeine, sleep and a real law. Two of the studies do not agree, and students must say why." }
  - title: "Keep it level"
    question: "You eat a sweet breakfast. Why is your blood not sweet all day?"
    icon: "drop"
    lessons:
      - focus: "Up and back again"
        steps:
          - { kind: interactive, page: "/interactives/body-control.html#sugar", title: "Body Control Explorer: keep it level", meta: "The third view", why: "Students draw the curve in the air before they see it. Then they find out what each hormone does." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-sugar-curve-criterion-c/", why: "Invented patients, one sticky finger and two curves. Read the note about students with diabetes first." }
  - title: "Too hot, too cold"
    question: "Sweat is warm. How can it cool you?"
    icon: "thermometer"
    lessons:
      - focus: "Why Sweat Works"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/why-sweat-works/", title: "Why Sweat Works", meta: "2 lessons", why: "Three warm tubes are three model bodies. The one in the bag surprises nearly everybody." }
      - focus: "Fast and slow signals"
        steps:
          - { kind: lab, page: "/labs/heart-rate/", why: "Why does the heart not slow down at once when you stop? Nerves are fast, but hormones stay in the blood for some time." }
  - title: "Too much, too little"
    question: "You drink a litre of water. Where does it go?"
    icon: "filter"
    lessons:
      - focus: "A day of water"
        steps:
          - { kind: interactive, page: "/interactives/kidneys.html", title: "Kidney Explorer: a day of water", why: "Drink a bottle, then start again and run in the heat. Ask the class why the kidneys cannot help the runner." }
          - { kind: interactive, page: "/interactives/kidneys.html#filter", title: "Kidney Explorer: through the filter", meta: "The second view", why: "Six things, one filter and one long tube. Students say for each thing: held back, taken back or let go." }
      - focus: "Mystery Samples"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/mystery-samples-kidneys/", title: "Mystery Samples", meta: "2 lessons", why: "Four cups of coloured water and four people. Two of the cups look the same, and only a test strip can tell them apart." }
  - title: "Use it and show it"
    question: "What did your body do today without asking you?"
    icon: "heart-organ"
    lessons:
      - focus: "What does a good answer look like?"
        steps:
          - { kind: investigation, page: "/resources/criterion-a-exemplar-biology-systems/", title: "What Does Level 7 Look Like?", meta: "Three marked answers", why: "Students give each answer a level before they read the notes. One of the answers uses blood glucose data." }
      - focus: "Play it back"
        steps:
          - { kind: game, page: "/games/topics/body-control/", title: "Body control review games", meta: "Teams on the board", why: "Choose the hardest level for Grade 10. The questions go from reflexes to feedback." }
      - focus: "The Body Control Test"
        steps:
          - { kind: summative, page: "/resources/the-body-control-test-criterion-a/", why: "Four parts that match the levels, from a thorn in the foot to a race on a hot day. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question about the students' own bodies, but nobody has to share anything private. Students meet a fast signal first (nerves), then a slow one (hormones), and then see that both do the same job.

**One sentence for the whole unit.** Write it on the wall in week 2: **"Notice, decide, answer."** It explains the cactus, the goalkeeper, the breakfast, the sweat and the bottle of water.

**A note for teachers about health.** Some students live with diabetes, epilepsy or another condition. Speak to them in private before weeks 1, 3, 5 and 7. All the people in these lessons are invented. Do not ask students for their own blood sugar, their own illnesses, their own urine or what they drink, and do not put reaction times on the wall. Nobody should use these pages to choose a treatment. For questions about their own health, students can go to a school nurse or a doctor.

**What you need.** A 30 cm ruler for each pair in week 3. Three test tubes or small bottles, three thermometers, paper towel and a plastic bag for each group in week 6. Food colouring, a little glucose powder and glucose test strips in week 7. Each lesson page has its own safety notes, so read them first and check your school's rules.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Body Control Test, week 8, 60 minutes. Why Sweat Works in week 6 and Mystery Samples in week 7 have a Criterion A rubric too.
- **Criterion B:** The Distracted Goalkeeper, week 3, one or two lessons.
- **Criterion C:** The Sugar Curve, week 5, two lessons.
- **Criterion D:** The Energy Drink Law, week 4, two lessons.

All four are for Grades 9–10. They are on one page, with student papers and teacher copies: [the body control assessment set](/assessment/body-control/).

## Adapting the unit {#adapt}

- **Grade 9 classes:** use the bronze worksheets, and give the axes for The Sugar Curve. You can leave out week 7.
- **Grade 10 classes:** keep week 7, and use the extension challenges of the [Kidney Explorer](/interactives/kidneys.html). The kidneys are not in The Body Control Test, so the review games are a good way to check them.
- **Short of time:** leave out weeks 3 and 7. That is a unit of about six weeks.
- **No test tubes or strips:** show the practicals once at the front. Students read the thermometers, and you write the strip results on cards.
- **What comes before:** [the body at work](/sequences/body-unit/) for Grades 6–8 covers the heart, the lungs and the blood. The [cells unit](/sequences/cells-unit/) has the parts of a cell and how things move in and out of it.
- **For maths and science together:** [The Reaction Time Experiment](/resources/the-reaction-time-experiment/) in week 3 is a statistics lesson too.
- **Multilingual learners:** the [word bank](/eal/body-control/) has pictures, simple meanings and read-aloud. *Reaction*, *balance* and *feedback* have a different everyday meaning.
