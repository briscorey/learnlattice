---
title: "Forces and Motion: a Free MYP Science Unit (Grades 7–9)"
card_title: "Forces and motion"
seo_title: "Free MYP Forces and Motion Unit Plan (Grades 7–9)"
description: "A free eight-week MYP Sciences unit on forces and motion for Grades 7–9: five virtual labs, two worksheet generators, a game, a word mat and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free eight-week MYP Science unit on forces and motion, Grades 7–9: five virtual labs, worksheets, a game and printable assessments for Criteria A to D."
date: 2026-12-29
url: "/sequences/forces-unit/"
layout: "unit"
share_image: "img/og/units/forces.jpg"
search_subjects: ["Physics", "Science"]
search_terms: ["forces unit", "forces unit plan", "forces and motion unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether eight weeks is right for your classes."
  - "Week 6 keeps the trolley lab closed until students hand in their Criterion B plan. Is that how you would run it?"
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 8 weeks"
lessons_per_week: "3 or 4 lessons in most weeks"
myp_key_concept: "Change"
myp_key_concept_why: "Every week asks what a force changes: a speed, a direction or a shape."
related_concepts: ["Interaction", "Movement", "Evidence"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use what they know about forces to build better machines and safer streets."
soi: "Interactions between objects change how they move, and understanding that change helps people to design machines and make safer choices."
inquiry_questions:
  factual:
    - "What is a resultant force?"
    - "What is the difference between mass and weight?"
  conceptual:
    - "Why can something keep moving when no force pushes it?"
    - "How can evidence show where a pattern stops?"
  debatable:
    - "Should every street near a school be slower?"
    - "Is a stronger machine always a better machine?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Worksheets most weeks, the week 4 checkpoint and The Forces Test in week 8." }
  - { letter: "B", name: "Inquiring and designing", how: "The Robot Race Challenge in week 6: students plan an investigation into acceleration." }
  - { letter: "C", name: "Processing and evaluating", how: "Lab results in most weeks, then Stretching a Spring in week 4." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Slower Streets in week 7: should a town change its speed limit?" }
unit_ui:
  theme: "physics"
  subject: "Physics"
  subject_url: "/subjects/physics/"
  crumb: "Forces unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From a box that will not budge to <em>a safer street</em>: every lesson links a free virtual lab, worksheet, game, task or test, in teaching order."
  symbols: ["→", "N", "=", "g", "↓", "m/s"]
  tiles: ["6 N → and 2 N ←: 4 N →", "3 kg on Earth: 29.4 N", "2 N: 4 cm and 4 N: 8 cm", "100 m in 20 s = 5 m/s", "balanced forces: steady speed"]
  concepts_note: "Interaction in weeks 1 to 4, movement in weeks 5 and 6, evidence in the Criterion C and D tasks."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "Pushes and pulls"
    question: "Does a moving thing need a push?"
    icon: "force"
    lessons:
      - focus: "A comic, then words"
        steps:
          - { kind: comic, page: "/comics/do-moving-things-need-a-push/", title: "Do moving things need a push?", why: "Stop after panel 2 and ask what makes the box stop. Many students say it ran out of push. Keep that idea for lesson 2." }
          - { kind: words, page: "/eal/forces-and-motion/", title: "Forces: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for eight weeks. The page reads each word aloud." }
      - focus: "Balanced or not?"
        steps:
          - { kind: interactive, page: "/interactives/forces.html", title: "Push the box", why: "Push with friction off, then on. Students see that balanced forces mean no change, not no movement." }
      - focus: "Add up the forces"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/forces/", level: bronze, mix: "1", title: "Resultant force", meta: "Bronze suits Grades 7–9", why: "Force diagrams with arrows to scale. The size is quick to find. The direction is what students forget." }
  - title: "Friction"
    question: "What makes a surface grip?"
    icon: "footprint"
    lessons:
      - focus: "Rank the surfaces"
        steps:
          - { kind: lab, page: "/labs/friction/", why: "Students predict an order for five surfaces, then pull the block. Add masses to one surface and plot force against weight." }
      - focus: "Now with a real block"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/grade-6-force-and-motion-companion-lab/", title: "Friction Lab: which surface grips best?", why: "The same question on the bench, with an anomaly to find. It is written for Grade 6. Older classes can start at the added masses." }
  - title: "Mass, weight and falling"
    question: "Do heavy things fall faster?"
    icon: "moon"
    lessons:
      - focus: "One mass, four worlds"
        steps:
          - { kind: lab, page: "/labs/planet-weight/", why: "Hang the same mass on Earth, the Moon, Mars and Jupiter. The mass stays the same. The reading does not." }
      - focus: "Practise weight"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/forces/", level: bronze, mix: "2", title: "Weight on Earth and other worlds", meta: "Bronze suits Grades 7–9", why: "W = m × g. A few masses are in grams, so ask everyone to check the unit first." }
          - { kind: lab, page: "/labs/upthrust/", stretch: true, meta: "For Grades 7–9", why: "A block hangs from a newton meter and goes under water. Why does the reading fall, and where did that force come from?" }
      - focus: "The feather and the hammer"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/forces-and-falling-investigation/", why: "Plan a fair test, then use the class data. Students meet air resistance and terminal velocity, which come back in the test." }
          - { kind: investigation, page: "/resources/what-keeps-satellites-in-orbit/", stretch: true, why: "For Grades 8 and 9: the space station is falling too. Why does it never land?" }
  - title: "Stretching"
    question: "Does twice the force mean twice the stretch?"
    icon: "spring"
    lessons:
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/physics/forces/", level: bronze, mix: "12", title: "Checkpoint: resultant force and weight", meta: "Weeks 1 to 3 only", why: "Twelve questions. Look for missing directions and for grams used as kilograms, and re-teach before the next task." }
      - focus: "Load a spring"
        steps:
          - { kind: lab, page: "/labs/spring/", why: "Add masses until the straight line bends. Ask for the extension, not the length: that is the slip to catch today." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/stretching-a-spring-criterion-c/", why: "Three trials, one anomaly and a pattern that stops. Students decide where, and how sure they can be." }
  - title: "Speed"
    question: "Can one line tell the story of a journey?"
    icon: "stopwatch"
    lessons:
      - focus: "Down the ramp"
        steps:
          - { kind: lab, page: "/labs/ramp/", why: "Time the ball by hand, then with light gates. Which results are closer together, and why?" }
          - { kind: investigation, page: "/resources/speed-distance-time-investigation/", stretch: true, why: "A race where the slowest walker wins. Good for a younger class or a long corridor." }
      - focus: "Practise speed"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/speed-distance-time/", level: bronze, level_to: silver, why: "Speed first. Then distance, time and minutes that need to become hours." }
      - focus: "Read the graph"
        steps:
          - { kind: worked, page: "/worked-examples/distance-time-graphs.html", title: "Reading distance-time graphs", why: "One step at a time on the board. Ask for each step before you show it." }
          - { kind: generator, page: "/worksheets/science/physics/speed-distance-time/", level: gold, title: "Distance–time graphs and average speed", why: "Which section is fastest? Print six questions, not twelve: each one needs a calculation." }
  - title: "Force, mass and acceleration"
    question: "A stronger motor or a lighter robot?"
    icon: "gear"
    lessons:
      - focus: "What a resultant force does"
        steps:
          - { kind: game, page: "/games/force-lander/", title: "Force Lander", meta: "10 minutes, on the board or in pairs", why: "Set the arrows, predict, let go. The lander speeds up, slows down or stays steady, and the graph shows which." }
          - { kind: lab, page: "/labs/moments/", stretch: true, title: "Balancing a beam", meta: "For a class that also meets moments", why: "A force can also turn things. Students pull two weights along a beam, find the rule for balance and weigh a mystery parcel." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-robot-race-forces-challenge/", why: "Students choose a variable and plan. Collect the plans before anyone opens the trolley lab." }
      - focus: "Run it, then practise"
        steps:
          - { kind: lab, page: "/labs/newtons-second-law/", meta: "Steps 1 and 2 for Grades 7–8", why: "Now students test their own plan with a trolley and light gates. What did the plan forget?" }
          - { kind: generator, page: "/worksheets/science/physics/forces/", level: bronze, mix: "3", title: "Force = mass × acceleration", meta: "Bronze suits Grades 8–9", why: "Short questions that match the lab. Grade 9 can move to silver and find the resultant first." }
  - title: "Forces on our streets"
    question: "Should the street by the school be slower?"
    icon: "map"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/slower-streets-speed-limit-criterion-d/", why: "Five short source cards, no internet needed. Friction stops the car, but the evidence on speed limits is not simple." }
          - { kind: investigation, page: "/resources/the-egg-drop-challenge/", stretch: true, why: "For Grades 8 and 9: save a raw egg with paper, and find out what a longer stop does to the force." }
  - title: "Review and assess"
    question: "What do you know, and how will you show it?"
    icon: "star"
    lessons:
      - focus: "Mixed review"
        steps:
          - { kind: practice, label: "Review quiz", page: "/resources/forces-motion-review-g7/", title: "Forces and motion review", why: "43 questions in five stages, from recall to spotting errors. A few are on levers and gears, which this unit leaves out." }
          - { kind: generator, page: "/worksheets/science/physics/forces/", level: bronze, title: "All of bronze, mixed", meta: "Bronze suits Grades 8–9", why: "Force, weight and acceleration on one sheet. Versions A to D give neighbouring tables different numbers." }
      - focus: "The Forces Test"
        steps:
          - { kind: summative, page: "/resources/forces-test-criterion-a/", why: "32 marks in four parts that match the levels. The student paper and the teacher copy are ready to print." }
      - focus: "Reflect"
        steps:
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Students rate their own work against student-friendly descriptors and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test and practise. You can teach all of it with a projector and one device for each pair. If you have newtonmeters, springs and trolleys, use the virtual lab first as a plan and then let students try the real thing.

Cards marked **Stretch** are optional. The level named on each generator is a starting point: move a student up as soon as they are secure.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Forces Test, week 8, one lesson. Grades 7–8.
- **Criterion B:** The Robot Race Challenge, week 6, two lessons. Grades 8–9.
- **Criterion C:** Stretching a Spring, week 4, two lessons. Grades 8–9.
- **Criterion D:** Slower Streets, week 7, two lessons. Grades 7–9.

All four are on one page, with student papers and teacher copies: [the forces assessment set](/assessment/forces/).

## Adapting the unit {#adapt}

- **Short of time:** keep weeks 1, 3, 5 and 6, the spring lab and the test. That is about five weeks.
- **Grade 7 classes:** in week 6, use the [pendulum lab](/labs/pendulum/) and [The Pendulum Clock Challenge](/resources/the-pendulum-clock-challenge/), a Criterion B task for Grades 7–8. Do the Criterion C task together as a class.
- **Grade 9 classes:** the test is written for Grades 7–8, so make a gold forces worksheet for students who need more. [Nudging an Asteroid](/resources/nudging-an-asteroid-criterion-d/) is a harder choice for Criterion D.
- **Room for machines:** add [The Impossible Lift](/resources/simple-machines-investigation/) after week 2. It takes two lessons on levers.
- **Multilingual learners:** the [forces word bank](/eal/forces-and-motion/) has pictures, simple meanings and read-aloud. Every lab has four key words with a picture.
