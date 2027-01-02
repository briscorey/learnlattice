---
title: "Acids and Alkalis: a Free MYP Science Unit (Grades 7–9)"
card_title: "Acids and alkalis"
seo_title: "Free MYP Acids and Alkalis Unit Plan (Grades 7–9)"
description: "A free seven-week MYP Sciences unit on acids and alkalis for Grades 7–9: indicators, the pH scale, neutralisation, indigestion tablets, making salts and acid rain. Virtual labs, a comic, a game, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP acids and alkalis unit for Grades 7–9: indicators, the pH scale, neutralisation, salts and acid rain, with labs and Criteria A to D."
date: 2026-12-30
url: "/sequences/acids-unit/"
layout: "unit"
share_image: "img/og/units/acids.jpg"
search_subjects: ["Chemistry", "Science"]
search_terms: ["acids unit", "acids and alkalis unit", "acids and bases unit", "acids and alkalis unit plan", "pH unit", "acids and bases unit plan"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "The Reactions unit still has its own short acids week. Would you like it to stay there now?"
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Change"
myp_key_concept_why: "An acid and a base change each other, and what is left is a new substance."
related_concepts: ["Balance", "Evidence", "Consequences"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use acids and bases to make things and to repair damage, and what each repair costs."
soi: "When we can measure how acidic something is, we can change it on purpose, and we become responsible for the results."
inquiry_questions:
  factual:
    - "What does the pH scale measure?"
    - "Which acid makes a chloride, a sulfate or a nitrate?"
  conceptual:
    - "Why does a small change in pH mean a large change in the liquid?"
    - "Why can pH alone not tell us how much an acid can do?"
  debatable:
    - "Is an alkali safer than an acid?"
    - "Should we keep repairing a lake if the cause is still there?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Make a Salt in week 5 and The Acids and Alkalis Test in week 7." }
  - { letter: "B", name: "Inquiring and designing", how: "The Tablet Test in week 4: students plan a fair test of indigestion tablets." }
  - { letter: "C", name: "Processing and evaluating", how: "Acids, bases and neutralisation in week 3, then The Eggshell Test in week 6." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Lime for the Lakes in week 7: should a village keep adding lime?" }
unit_ui:
  theme: "chemistry"
  subject: "Chemistry"
  subject_url: "/subjects/chemistry/"
  crumb: "Acids unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From <em>a glass of lemonade</em> to a lake that lost its fish: every lesson links a free comic, virtual lab, game, worksheet, task or test, in teaching order."
  symbols: ["pH", "H⁺", "7", "OH⁻", "+", "→"]
  tiles: ["lemon juice: pH 2", "one step = ten times", "acid + alkali → salt + water", "black powder → blue crystals", "pH 5: most fish eggs cannot hatch"]
  concepts_note: "Evidence in weeks 1 and 2, balance in weeks 3 to 5, consequences in weeks 6 and 7."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "Acid or alkali?"
    question: "Lemonade is an acid. Is it dangerous?"
    icon: "drop"
    lessons:
      - focus: "What do we think already?"
        steps:
          - { kind: comic, page: "/comics/are-all-acids-dangerous/", title: "Are all acids dangerous?", why: "Stop after panel 4 and ask if the purple bottle is safe. Write down the class's answers for later." }
          - { kind: words, page: "/eal/acids-and-alkalis/", title: "Acids and alkalis: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Ask a cabbage"
        steps:
          - { kind: investigation, page: "/resources/the-colour-changing-cabbage/", title: "The Colour-Changing Cabbage", meta: "1 lesson", why: "Red cabbage juice sorts things from the kitchen into three groups. Students decide what the groups mean." }
      - focus: "Read a colour"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: bronze, mix: "2", title: "Indicators", meta: "Bronze suits Grade 7", why: "Litmus, universal indicator and cabbage juice, with a test tube drawn for every question." }
  - title: "The pH scale"
    question: "How much more acidic is pH 3 than pH 4?"
    icon: "ruler"
    lessons:
      - focus: "Put it on the scale"
        steps:
          - { kind: interactive, page: "/interactives/ph-scale.html", title: "The pH scale", why: "Students predict where each substance lands before you move it." }
          - { kind: generator, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: bronze, mix: "1", title: "The pH scale", meta: "10 questions, 10 minutes", why: "Read the arrow, then say acidic, neutral or alkaline." }
      - focus: "Which indicator is right for the job?"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/investigating-indicators-and-ph/", title: "Investigating indicators and pH", meta: "2 lessons", why: "Each indicator changes in its own range. Two together can find a pH that one cannot." }
      - focus: "Ten times"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: gold, mix: "1", title: "The pH scale", meta: "Gold suits Grade 9", stretch: true, why: "Every step is ten times. Two steps are a hundred. Question 13 of the test uses this idea." }
  - title: "Neutralise it"
    question: "Why does nothing happen, and then everything?"
    icon: "scales"
    lessons:
      - focus: "Drop by drop"
        steps:
          - { kind: lab, page: "/labs/neutralisation/", why: "Add alkali to acid and watch the pH. Ask for a prediction before the last few drops." }
      - focus: "Follow the temperature"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/acids-bases-and-neutralisation-investigation/", title: "Acids, bases and neutralisation", meta: "2 lessons", why: "The class has met the cabbage, so start with Part B. Students plan, measure the temperature and find the end point." }
      - focus: "Save the lake"
        steps:
          - { kind: game, page: "/games/lake-rescue/", title: "Lake Rescue", meta: "10 minutes", why: "Pour, watch the curve and stop in time. It also prepares the big question of week 7." }
          - { kind: checkpoint, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: silver, mix: "125", title: "Checkpoint: pH, indicators and neutralisation", meta: "Silver suits Grade 8", why: "Look for a student who adds water to an acid and goes past pH 7. Water alone can never do that." }
  - title: "Test a claim"
    question: "The box says 'strong'. How strong?"
    icon: "magnifier"
    lessons:
      - focus: "Four remedies"
        steps:
          - { kind: lab, page: "/labs/antacid/", why: "One tablet, one burette, one end point. Let students try one remedy before they plan, and keep the other three for later." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-tablet-test-criterion-b/", why: "Strong or fast? Students choose, then plan a fair test. The tablets have different masses, and good planners notice." }
      - focus: "Try the plan"
        steps:
          - { kind: lab, page: "/labs/antacid/", title: "Test your own plan", meta: "The same lab again", stretch: true, why: "Swap plans. Can another pair follow yours without asking a question?" }
  - title: "Make a salt"
    question: "Where did the black powder go?"
    icon: "star"
    lessons:
      - focus: "Name it, make it, grow it"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/make-a-salt-blue-crystals/", title: "Make a Salt", meta: "2 lessons, then 10 minutes a week later", why: "Black copper oxide becomes blue crystals. Students give a reason for every step before they do it." }
      - focus: "Name any salt"
        steps:
          - { kind: generator, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: bronze, level_to: silver, mix: "34", title: "Naming salts and equations", meta: "Bronze, then silver", why: "First word from the metal, second word from the acid. Move to silver when three answers in a row are right." }
          - { kind: generator, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: gold, mix: "34", title: "Formulas of salts", meta: "Gold suits Grade 9", stretch: true, why: "Balance the charges of the ions to write the formula." }
  - title: "A result that does not fit"
    question: "Why does cola lose to orange juice?"
    icon: "graph"
    lessons:
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-eggshell-test-criterion-c/", why: "Six drinks, one anomaly and a hypothesis that is half right. The second table explains the surprise." }
      - focus: "Crystals, then a checkpoint"
        steps:
          - { kind: reflect, page: "/resources/make-a-salt-blue-crystals/", title: "One week later: question 9", meta: "10 minutes", why: "Draw one crystal and count its faces. Then read the class's answers from week 1 again: what would they change?" }
          - { kind: checkpoint, page: "/worksheets/science/chemistry/acids-and-alkalis/", level: bronze, level_to: silver, title: "Checkpoint: all five topics", meta: "15 questions", why: "One mixed sheet before the test. Mark it with the answer key and send each student to one topic." }
  - title: "Use it and show it"
    question: "Should the village keep adding lime?"
    icon: "chat"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/lime-for-the-lakes-criterion-d/", why: "Six source cards about real lakes in Sweden. Students advise a village, and there is more than one good answer." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/acids/", title: "Acids and alkalis review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class." }
      - focus: "The Acids and Alkalis Test"
        steps:
          - { kind: summative, page: "/resources/acids-and-alkalis-test-criterion-a/", why: "Four parts that match the levels, from litmus to a spill on a road. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test and practise. Much of it works with a projector and one device for each pair. The practical lessons use red cabbage, dilute acid and alkali, copper oxide and eggshell. Each lesson page has its own equipment list and safety notes, so read them first and check your lab rules. **Nobody tastes anything in a laboratory, and that includes the lemon juice.**

Cards marked **Stretch** are optional. The level named on each worksheet is a starting point: move a student up as soon as they are secure.

**One idea to come back to.** In week 1, keep the class's answers to "Is the purple bottle safe?" Read them again in week 6. Students can see how much their own thinking has changed.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Acids and Alkalis Test, week 7, one lesson. Grades 7–9.
- **Criterion B:** The Tablet Test, week 4, one or two lessons. Grades 8–9.
- **Criterion C:** The Eggshell Test, week 6, two lessons. Grades 8–9.
- **Criterion D:** Lime for the Lakes, week 7, two lessons. Grades 8–9.

All four are on one page, with student papers and teacher copies: [the chemistry assessment set](/assessment/chemistry/).

## Adapting the unit {#adapt}

- **Short of time:** teach weeks 1, 2, 3 and 5, then the test. That is a unit of about five weeks. Leave out questions 10 to 12 of the test if you also skip the indicators investigation.
- **Grade 7 classes:** do the Criterion B and C tasks in groups, with the first section completed together. Use the Epsom salt version of Make a Salt, which needs no acid.
- **Grade 9 classes:** use week 1 as a short check, start the worksheets at silver and add the gold sheets.
- **Grade 10 classes:** add the [moles worksheets](/worksheets/science/chemistry/moles/) for concentration, or teach the [moles unit](/sequences/moles-unit/) first.
- **With the reactions unit:** the [chemical reactions unit](/sequences/reactions-unit/) has a short acids week. If you teach both units, leave that week out and use the time for rusting.
- **Multilingual learners:** the [word bank](/eal/acids-and-alkalis/) has pictures, simple meanings and read-aloud. *Salt*, *base* and *neutral* have a different everyday meaning.
