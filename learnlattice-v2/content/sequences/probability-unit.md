---
title: "Probability: a Free MYP Maths Unit (Grades 9–10)"
card_title: "Probability"
seo_title: "Free MYP Probability Unit Plan, Grades 9–10"
description: "A free seven-week MYP Mathematics unit on probability for Grades 9–10: many tries, fair games, tree diagrams, at least one, Venn diagrams, independence and given that. Two comics, a chance explorer, worked examples, worksheets, review games and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP probability unit for Grades 9–10: tree diagrams, Venn diagrams, independence and conditional probability, with Criteria A to D."
date: 2026-12-31
url: "/sequences/probability-unit/"
layout: "unit"
share_image: "img/og/units/probability.jpg"
search_subjects: ["Mathematics"]
search_terms: ["probability unit", "probability unit plan", "tree diagrams unit", "conditional probability unit", "combined probability unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "Some families do not want games of chance. No task uses money or bets, and the unit page says how to change the dice."
grades: "Grades 9–10"
myp_years: "MYP Years 4–5"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Logic"
myp_key_concept_why: "Every week, students must say which cases are possible before they say how likely one of them is."
related_concepts: ["Models", "Representation", "Validity"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "Alarms, filters and tests help people to decide, and all of them are sometimes wrong."
soi: "A good model of chance shows what new information should change, and what it should not."
inquiry_questions:
  factual:
    - "When do we multiply probabilities, and when do we add them?"
    - "What does 'given that' do to the group we look at?"
  conceptual:
    - "Why do results settle down after many tries if chance has no memory?"
    - "Why can a very good test be wrong most of the time?"
  debatable:
    - "Is it better to have too many false alarms or to miss something?"
    - "Can a game be fair if one player always wins more often?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Chance Test in week 7, from a tree with two gaps to a dog that barks at the wrong bags." }
  - { letter: "B", name: "Investigating patterns", how: "The Monty Hall Problem in week 2: play it, list every case, then find a rule for any number of doors." }
  - { letter: "C", name: "Communicating", how: "The Sock Drawer in week 4: show it in different ways and write it for a stranger." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "The Orange Grove in week 6: what should a farmer do when the test can be wrong?" }
unit_ui:
  theme: "algebra"
  subject: "Statistics"
  subject_url: "/subjects/statistics/"
  crumb: "Probability unit"
  sub: "a complete MYP probability unit, lesson by lesson"
  lead: "From <em>ten spins of a wheel</em> to a test that is sometimes wrong: every lesson links a free comic, explorer, investigation, worksheet, task or test, in teaching order."
  symbols: ["P(A)", "1 − P", "∩", "∪", "×", "%"]
  tiles: ["0.7 × 0.6 = 0.42", "at least one = 1 − none", "3/5 × 2/4 = 6/20", "switch and win 2/3", "12 beeps, 2 thieves"]
  concepts_note: "Models in weeks 1 and 2, representation in weeks 3 and 4, validity in weeks 5 and 6."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/statistics/"
weeks:
  - title: "Chance has no memory"
    question: "No six in ten rolls. Is a six next?"
    icon: "dice"
    lessons:
      - focus: "Is a six due?"
        steps:
          - { kind: comic, page: "/comics/six-must-be-next/", title: "Six Must Be Next!", why: "Stop after panel 3 and take a vote. Is the chance bigger, smaller or the same?" }
          - { kind: words, page: "/eal/probability/", title: "Probability: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "From 10 spins to 10,000"
        steps:
          - { kind: interactive, page: "/interactives/chance.html", title: "Chance Explorer: many tries", why: "The share settles down, but the number of extra reds does not have to. Ask students to explain how both can be true." }
      - focus: "All the outcomes"
        steps:
          - { kind: generator, page: "/worksheets/statistics/probability/", level: gold, title: "Probability: two dice and two spinners", meta: "Gold is a good start for Grade 9", why: "Tables of outcomes and expected results. Students who need it can begin at silver." }
  - title: "The door with the goat"
    question: "Should you stay, or should you switch?"
    icon: "question"
    lessons:
      - focus: "Is it fair?"
        steps:
          - { kind: investigation, page: "/resources/is-this-die-cheating-probability-investigation/", title: "Is This Die Cheating?", meta: "The first lesson only", stretch: true, why: "How strange must a result be before you doubt the dice? It is written for Grades 7–8, so move fast." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-monty-hall-problem/", title: "The Monty Hall Problem", meta: "1–2 lessons", why: "Nearly everybody says one half. Let them play 20 rounds before anybody explains anything." }
  - title: "Branch by branch"
    question: "Do you multiply, or do you add?"
    icon: "sequence"
    lessons:
      - focus: "Build a tree"
        steps:
          - { kind: interactive, page: "/interactives/chance.html#tree", title: "Chance Explorer: two picks", meta: "The second view", why: "Build a bag and read the tree. Then try it 1000 times and see if the tree was right." }
          - { kind: generator, page: "/worksheets/statistics/tree-diagrams/", level: bronze, title: "Tree diagrams: one path", why: "Find the missing branch and multiply along one path. Six questions are enough." }
      - focus: "Is it still in the bag?"
        steps:
          - { kind: worked, page: "/worked-examples/trees-and-given-that.html", title: "Trees and Given That, step by step", why: "Problems 1 and 2 this week. Problem 3 belongs to week 4 and problem 4 to week 5." }
          - { kind: generator, page: "/worksheets/statistics/tree-diagrams/", level: silver, title: "Tree diagrams: two paths and at least one", why: "Before each question, students say aloud: put back, or keep?" }
  - title: "Show it another way"
    question: "Half black, half white. Is a pair one half?"
    icon: "venn"
    lessons:
      - focus: "Circles and tables"
        steps:
          - { kind: generator, page: "/worksheets/statistics/two-way-tables/", level: silver, level_to: gold, title: "Two-way tables and Venn diagrams", why: "Fill the overlap first. The gold level has the first 'given that' questions." }
      - focus: "Criterion C task"
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-sock-drawer-criterion-c/", title: "The Sock Drawer", meta: "50 minutes", why: "The answer is not one half. Students must write it so well that a stranger believes them." }
      - focus: "Mix it"
        steps:
          - { kind: game, page: "/games/say-it/", title: "Say It with probability words", meta: "15 minutes", stretch: true, why: "Explain 'independent' without the words on the card. It shows quickly who only knows the rule." }
  - title: "Given that"
    question: "The alarm beeps. Is there a thief?"
    icon: "sound"
    lessons:
      - focus: "The cookie alarm"
        steps:
          - { kind: comic, page: "/comics/does-a-beep-always-mean-a-thief/", title: "Does a beep always mean a thief?", why: "Stop after panel 4. Everybody colours 100 small squares before they see panel 5." }
          - { kind: interactive, page: "/interactives/chance.html#given", title: "Chance Explorer: what does a beep mean?", meta: "The third view", why: "Change only the number of thieves. The alarm stays the same, but the meaning of a beep does not." }
      - focus: "Whole trees, not decimals"
        steps:
          - { kind: generator, page: "/worksheets/statistics/tree-diagrams/", level: gold, title: "Tree diagrams: keep it, and given that", meta: "Gold suits Grade 10", why: "Ask for 1000 trees, lamps or days first. The fraction comes at the end." }
  - title: "When the test is wrong"
    question: "The test says ill. Do you cut down the tree?"
    icon: "tree"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/the-orange-grove-criterion-d/", why: "Three plans for 2000 orange trees. The best plan this year is not the best plan next year." }
      - focus: "A bigger question"
        steps:
          - { kind: task, label: "Criterion D task, science", page: "/resources/reading-every-babys-genome-criterion-d/", title: "Reading Every Baby's Genome", stretch: true, why: "The same mathematics, but now about people. Use it with your science colleague and choose only a few cards." }
  - title: "Use it and show it"
    question: "What would you never say about chance again?"
    icon: "star"
    lessons:
      - focus: "Play it back"
        steps:
          - { kind: game, page: "/games/topics/combined-probability/", title: "Trees and given that: review games", meta: "Teams on the board", why: "Choose the hardest level for Grade 10. No game uses money or bets." }
      - focus: "The Chance Test"
        steps:
          - { kind: summative, page: "/resources/chance-test-criterion-a/", why: "Four parts that match the levels, from two gaps in a tree to a dog at an airport. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question that most people answer wrongly at first. Let students vote before they calculate, and keep the votes on the board. Being wrong together is a good start for this topic.

**Two short sentences for the whole unit.** Write them on the wall in week 3: **"Along a path, multiply. Between paths, add."** In week 5, add a third one: **"Given that: which group are we in now?"**

**Whole things before decimals.** When a question has percentages, ask for 100 or 1000 real things first: trees, bags or nights. Students make fewer mistakes, and they can explain the answer to somebody else.

**Games of chance.** Some families do not want their children to play them. No task in this unit uses money or bets. You can change every dice to a set of cards from 1 to 6, and the spinner in the explorer does not need a real one.

**What you need.** Three playing cards for each pair in week 2, or three pieces of paper. Counters and a bag are helpful in week 3, but the explorer can do the same job.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Chance Test, week 7, 50 minutes. Grades 9–10.
- **Criterion B:** The Monty Hall Problem, week 2, one or two lessons. Grades 8–10.
- **Criterion C:** The Sock Drawer, week 4, 50 minutes. Grades 8–9.
- **Criterion D:** The Orange Grove, week 6, 60 minutes or two lessons. Grades 9–10.

Three of them are print-ready papers with teacher copies: [the probability assessment set](/assessment/probability/). The Monty Hall Problem has a Word pack.

## Adapting the unit {#adapt}

- **Grade 9 classes:** stay with bronze and silver tree diagrams, and use [The Outdoor Film Night](/resources/the-outdoor-film-night-criterion-d/) for Criterion D.
- **Grade 10 classes:** make week 1 one lesson, and use the extension challenges of the Chance Explorer. For Criterion C, ask students to write an explanation of the third comic question for a newspaper.
- **Short of time:** leave out week 2 or the stretch cards. That is a unit of about five or six weeks.
- **What comes before:** the [Averages and Data unit](/sequences/statistics-unit/) for Grades 7–8, and [The Probability Test](/resources/probability-test-criterion-a/) as a check of simple probability.
- **For maths and science together:** the [genetics unit](/sequences/genetics-unit/) uses the same multiplying for traits that parents pass on.
- **Multilingual learners:** the [word bank](/eal/probability/) has pictures, simple meanings and read-aloud. *Fair*, *certain*, *independent* and *given* have a different everyday meaning.
