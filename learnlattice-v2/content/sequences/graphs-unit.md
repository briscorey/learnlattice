---
title: "Sequences and Straight-Line Graphs: a Free MYP Maths Unit (Grades 7–9)"
card_title: "Sequences and straight-line graphs"
seo_title: "Free MYP Sequences and Straight-Line Graphs Unit (Gr 7–9)"
description: "A free seven-week MYP maths unit on sequences and straight-line graphs for Grades 7–9: tile patterns and the nth term, plotting, gradient, y = mx + c, lines at 90° and two prices that meet. A comic, games, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP unit on sequences and straight-line graphs, Grades 7–9: a comic, games and worksheets in order, with Criteria A to D."
date: 2027-01-01
url: "/sequences/graphs-unit/"
layout: "unit"
share_image: "img/og/units/graphs.jpg"
search_subjects: ["Mathematics"]
search_terms: ["straight-line graphs unit", "straight line graphs unit plan", "linear graphs unit", "linear functions unit", "gradient unit", "y = mx + c unit", "sequences unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "Week 1 repeats some of the algebra unit (week 5). The page says where to start if your class has done that unit. Is this clear enough?"
  - "Turn the Line is a Criterion B task for Grades 8–9. Is it too hard for your Grade 8?"
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "A table, a rule and a line all show how one number depends on another number."
related_concepts: ["Patterns", "Representation", "Change"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "People use straight lines as models to predict costs, journeys and water in a tank."
soi: "When a relationship changes by the same amount each time, we can show it as a pattern, a rule or a line and use it to predict."
inquiry_questions:
  factual:
    - "How do you find the gradient of a line?"
    - "What do m and c tell you in y = mx + c?"
  conceptual:
    - "Why is the common difference of a sequence the same as the gradient of its line?"
    - "Why does double the picture number not always give double the tiles?"
  debatable:
    - "Is a straight line ever a perfect model of real life?"
    - "Which is the best way to show a change: words, a table, a rule or a graph?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Straight Lines Test in week 7 for Grade 8. Grade 7 classes can take The Algebra Test, and Grade 9 classes The Lines and Triangles Test." }
  - { letter: "B", name: "Investigating patterns", how: "Turn the Line in week 5: what happens to the gradient when a line turns by 90°?" }
  - { letter: "C", name: "Communicating", how: "The Fish Tank in week 4: show one change in words, in symbols, in a table and on a graph." }
  - { letter: "D", name: "Applying mathematics in real-life contexts", how: "Modelling Taxi Fares in week 6 for Grades 8–9, or The Mobile Phone Plan Problem for Grade 7." }
unit_ui:
  theme: "algebra"
  subject: "Algebra"
  subject_url: "/subjects/algebra/"
  crumb: "Graphs unit"
  sub: "a complete MYP maths unit, lesson by lesson"
  lead: "From <em>a pattern of tiles</em> to the cheaper taxi: every lesson links a free comic, game, investigation, worksheet or test, in teaching order."
  symbols: ["3n + 2", "x", "y", "m", "c", "90°"]
  tiles: ["5, 8, 11, 14 → 3n + 2", "6 up ÷ 3 across = 2", "y = 2x + 1", "2 × (−½) = −1", "6 + 2x = 3.5x → x = 4"]
  concepts_note: "Patterns in weeks 1, 2 and 5, representation in weeks 2 to 4, and change in weeks 3 and 6."
  investigate: "Lessons and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/"
weeks:
  - title: "Patterns that grow"
    question: "Picture 5 has 17 tiles. Does picture 10 have 34?"
    icon: "brick"
    lessons:
      - focus: "Tiles at the start, tiles each time"
        steps:
          - { kind: interactive, page: "/interactives/lines.html", title: "Line Explorer: Patterns", why: "Vote on the question first. Then build the pattern and look at pictures 5 and 10. What is different about the yellow tiles?" }
          - { kind: words, page: "/eal/sequences-and-patterns/", title: "Sequences: picture word bank and word mat", why: "Term, rule and difference have a special meaning here. Print the word mat now." }
      - focus: "The nth term"
        steps:
          - { kind: worked, page: "/worked-examples/nth-term.html", title: "Finding the nth term", why: "One step at a time. Ask the class what comes next before you show it." }
          - { kind: generator, page: "/worksheets/algebra/nth-term/", level: bronze, level_to: silver, title: "The nth term", why: "Students test each rule with the first and the second number." }
      - focus: "From a picture to a rule"
        steps:
          - { kind: investigation, page: "/resources/investigating-linear-growth-patterns/", title: "Linear Growth Patterns", why: "Matchsticks and tiles. Each group makes a table, finds a rule and shows it in the picture." }
          - { kind: generator, page: "/worksheets/algebra/nth-term/", level: gold, stretch: true, title: "Two numbers from the middle of a sequence", why: "For students who are secure with silver." }
  - title: "From a rule to a line"
    question: "What do you see when you plot a pattern?"
    icon: "graph"
    lessons:
      - focus: "Numbers in, numbers out"
        steps:
          - { kind: game, page: "/games/rule-machine/", title: "Rule Machine", meta: "10 minutes", why: "Students feed a machine and find its rule. Good tests are small numbers, and 0 is the best one." }
          - { kind: interactive, page: "/interactives/coordinates.html", title: "Coordinates: plot the point", why: "A quick check of all four parts of the grid. Across first, then up." }
      - focus: "Plot a rule"
        steps:
          - { kind: worked, page: "/worked-examples/straight-lines.html", title: "Draw y = 2x − 1", meta: "Problem 1", why: "A table, five points and a ruler. The negative number is where most mistakes happen." }
          - { kind: generator, page: "/worksheets/algebra/straight-line-graphs/", level: bronze, title: "Points and tables of values", why: "Ask of every table: how much does y go up each time?" }
      - focus: "Same step, new start"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/does-the-starting-number-matter/", title: "Linear Sequences and Graphs", why: "Three rules with the same step. Students plot all three and explain why the lines never meet." }
  - title: "How steep?"
    question: "Can a graph go up when the road is flat?"
    icon: "ruler"
    lessons:
      - focus: "Is that graph a hill?"
        steps:
          - { kind: comic, page: "/comics/is-that-graph-a-hill/", title: "Is that graph a hill?", why: "Stop after panel 4 and ask what goes up. Then students draw a graph of their own way to school." }
          - { kind: words, page: "/eal/straight-line-graphs/", title: "Straight-line graphs: picture word bank and word mat", why: "Gradient, steep, flat and across, before students write about a line." }
      - focus: "Up and across"
        steps:
          - { kind: interactive, page: "/interactives/lines.html#steep", title: "Line Explorer: How steep?", why: "Move one point and watch the triangle. Then choose 'One step at a time': what happens for each square across?" }
          - { kind: generator, page: "/worksheets/algebra/straight-line-graphs/", level: silver, title: "Gradients", why: "Do the gradient questions only. Students draw the triangle on every line, also on lines that go down." }
      - focus: "When the gradient is a speed"
        steps:
          - { kind: worked, page: "/worked-examples/distance-time-graphs.html", title: "Reading a distance-time graph", why: "Flat means a stop, and steep means fast. Students tell the story of the graph to a partner." }
          - { kind: investigation, page: "/resources/speed-distance-time-investigation/", stretch: true, title: "Speed, Distance and Time", meta: "2 lessons, written for Grades 6–7", why: "A race to be the slowest. A good choice for Grade 7, with real times to put on a graph." }
  - title: "The rule on the line"
    question: "Can you see the 3 and the 2 of y = 3x + 2 on its graph?"
    icon: "compass"
    lessons:
      - focus: "m turns it, c moves it"
        steps:
          - { kind: interactive, page: "/interactives/lines.html#rule", title: "Line Explorer: y = mx + c", why: "Three missions with stars. Use 'Parallel', but keep the button 'At 90°' for week 5." }
          - { kind: game, page: "/games/line-launch/", title: "Line Launch", meta: "10 minutes", why: "Set a gradient and a start, and catch the stars with a comet." }
      - focus: "Read it and write it"
        steps:
          - { kind: worked, page: "/worked-examples/straight-lines.html", title: "From a line to its equation", meta: "Problems 2 and 3", why: "A line that goes down, and a line through two points. Every answer ends with a check." }
          - { kind: generator, page: "/worksheets/algebra/straight-line-graphs/", level: silver, title: "y = mx + c", why: "Now do the whole sheet." }
      - focus: "Look back"
        steps:
          - { kind: checkpoint, page: "/worksheets/algebra/straight-line-graphs/", level: silver, title: "Checkpoint: gradients and equations", why: "Look for students who do across ÷ up, and for students who forget the minus sign of a line that goes down." }
      - focus: "Criterion C task"
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/the-fish-tank-criterion-c/", title: "The Fish Tank", why: "One tank fills and one tank leaks. Students get marks for how clearly they show it." }
  - title: "Turn the line"
    question: "What happens to the gradient when a line turns by 90°?"
    icon: "cycle"
    lessons:
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/turn-the-line-criterion-b/", title: "Turn the Line", meta: "60 minutes", why: "Students find the rule, test it with the corner of a piece of paper and meet a line that breaks it." }
          - { kind: interactive, page: "/interactives/lines.html#rule", title: "Line Explorer: at 90°", why: "Only after the task. Now press 'At 90°' and compare the two gradients." }
      - focus: "Go further"
        steps:
          - { kind: generator, page: "/worksheets/algebra/straight-line-graphs/", level: gold, stretch: true, title: "Two points, parallel lines and equations to rearrange", why: "For Grade 9, and for students who are secure with silver." }
  - title: "Where two lines meet"
    question: "Which bike shop is cheaper, and for how long?"
    icon: "scales"
    lessons:
      - focus: "Two prices"
        steps:
          - { kind: interactive, page: "/interactives/lines.html#story", title: "Line Explorer: Two prices", why: "What does the star mean? Ask for the answer in a full sentence, with hours and euros." }
          - { kind: worked, page: "/worked-examples/straight-lines.html", title: "Two bike shops", meta: "Problem 4", why: "The same answer without a graph: make the two rules equal." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/modelling-taxi-fares/", title: "Modelling Taxi Fares", meta: "Grades 8–9, 2 lessons", why: "Five receipts, one that does not fit, and an app that is cheaper until there is traffic." }
          - { kind: task, label: "Criterion D task", page: "/resources/the-mobile-phone-plan-problem/", title: "The Mobile Phone Plan Problem", meta: "For Grade 7, instead: 2 lessons", why: "Three plans, six months of data and one good piece of advice." }
          - { kind: generator, page: "/worksheets/algebra/simultaneous-equations/", level: bronze, stretch: true, title: "Simultaneous equations", why: "For Grade 9: the point where two lines meet, without the lines." }
  - title: "Use it and show it"
    question: "What can you predict now that you could not predict in week 1?"
    icon: "star"
    lessons:
      - focus: "Look back"
        steps:
          - { kind: checkpoint, page: "/worksheets/algebra/nth-term/", level: silver, title: "Checkpoint: sequences", why: "Six weeks later, do they still know it? Ask where the gradient is in each rule." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/graphs/", title: "Straight-line graphs review games", meta: "Teams on the board, no login", why: "Start with the topic that the checkpoints showed is weakest." }
          - { kind: game, page: "/games/topics/sequences/", title: "Sequences review games", meta: "Teams on the board, no login", why: "Ten minutes at the end of the lesson." }
      - focus: "The test"
        steps:
          - { kind: summative, page: "/resources/straight-lines-test-criterion-a/", title: "The Straight Lines Test", meta: "Grade 8", why: "Four parts that match the levels. No calculator, ready to print." }
          - { kind: summative, page: "/resources/algebra-test-criterion-a/", title: "The Algebra Test", meta: "For Grade 7, instead", why: "Expressions and equations, with one pattern and one problem with two prices. Teach expressions before it." }
          - { kind: summative, page: "/resources/lines-and-triangles-test-criterion-a/", title: "The Lines and Triangles Test", meta: "For Grade 9, instead", why: "Lines, simultaneous equations and Pythagoras. Use it after your Pythagoras lessons." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question. The same idea comes back in new clothes: a number that is there at the start, and a number that is added each time. In week 1 they are tiles, in week 4 they are c and m, and in week 6 they are the two prices of a taxi. The worksheet makers give a new sheet every click, so the level on each card is a starting point: move a student up as soon as they are secure. Cards marked **Stretch** are optional.

**One question for the whole unit.** For every pattern, table, rule and graph, ask: "What is there at the start, and what changes each time?" Students who can answer this can change from one form to another.

**Say what the axes say.** Before students read a graph, they read the words on the two axes aloud. This stops most of the students who see a graph as a picture of a hill.

**Rulers and squared paper.** Every week needs them. Week 5 also needs one piece of spare paper for each student, because its corner is the test for 90°.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Straight Lines Test, week 7, one lesson, Grade 8. For Grade 7, use The Algebra Test. For Grade 9, use The Lines and Triangles Test.
- **Criterion B:** Turn the Line, week 5, 60 minutes, Grades 8–9. For Grade 7, use [The Growing Garden](/resources/summative-criterion-b-growing-garden-sequences/).
- **Criterion C:** The Fish Tank, week 4, one lesson, Grades 7–8.
- **Criterion D:** Modelling Taxi Fares, week 6, two lessons, Grades 8–9. The Mobile Phone Plan Problem, two lessons, Grade 7.

All these papers have a student paper and a teacher copy in the [algebra](/assessment/algebra/), [Grade 8](/assessment/grade-8-maths/) and [Grade 9](/assessment/grade-9-maths/) sets.

## Adapting the unit {#adapt}

- **Grade 7 classes:** teach weeks 1 to 4 and 6. Leave out week 5, and use The Growing Garden for Criterion B.
- **Grade 8 classes:** teach all seven weeks.
- **Grade 9 classes:** make weeks 1 and 2 two lessons, with the tile question and a silver checkpoint. Then add the gold worksheet and simultaneous equations.
- **Your class did the [algebra unit](/sequences/algebra-unit/):** they know the nth term, and they may know Linear Sequences and Graphs and the phone plans. Use the first lesson of week 1, then go to the second lesson of week 2, and choose the taxis for Criterion D.
- **Short of time:** leave out week 5, and use the two checkpoints as homework.
- **Multilingual learners:** there are two word banks, one for [sequences](/eal/sequences-and-patterns/) and one for [straight-line graphs](/eal/straight-line-graphs/). *Term*, *point* and *cross* all have another meaning outside maths.
