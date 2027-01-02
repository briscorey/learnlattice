---
title: "Waves and Sound: a Free MYP Physics Unit (Grades 9–10)"
card_title: "Waves and sound"
seo_title: "Free MYP Waves Unit Plan: Physics, Grades 9–10"
description: "A free seven-week MYP Sciences unit on waves for Grades 9–10: wave graphs, v = f × λ, the speed of sound, echoes, refraction and the electromagnetic spectrum. A comic, a wave explorer, virtual labs, an outdoor practical, worksheets and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP waves unit for Grades 9–10: the wave equation, sound, echoes, refraction and the EM spectrum, with labs and Criteria A to D tasks."
date: 2026-12-31
url: "/sequences/waves-unit/"
layout: "unit"
share_image: "img/og/units/waves.jpg"
search_subjects: ["Physics", "Science"]
search_terms: ["waves unit", "waves unit plan", "waves and sound unit", "sound unit", "wave equation unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "It overlaps a little with the Grade 7–9 light unit. The page says what to leave out if your class has already studied light."
grades: "Grades 9–10"
myp_years: "MYP Years 4–5"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Relationships"
myp_key_concept_why: "Speed, frequency and wavelength are tied together: change one, and another must change too."
related_concepts: ["Energy", "Patterns", "Consequences"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use waves to measure what they cannot reach, and what happens when our waves reach others."
soi: "Waves carry energy and information, so when we understand them we can measure what we cannot reach, and we must think about who else hears them."
inquiry_questions:
  factual:
    - "What do the frequency and the wavelength of a wave tell us?"
    - "What stays the same when a wave slows down?"
  conceptual:
    - "Why does a wave travel when the water does not?"
    - "Why can two methods give the same answer and not be equally good?"
  debatable:
    - "Is all radiation dangerous?"
    - "Who should be quiet in the sea?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "The Waves Test in week 7, from a wave graph to the sound at a concert." }
  - { letter: "B", name: "Inquiring and designing", how: "The Tray Tsunami in week 5: does the depth change the speed of a wave?" }
  - { letter: "C", name: "Processing and evaluating", how: "Ripples in a Tank in week 3 and Catch the Speed of Sound in week 4." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Quiet the Sea in week 7: should ships slow down for whales?" }
unit_ui:
  theme: "physics"
  subject: "Physics"
  subject_url: "/subjects/physics/"
  crumb: "Waves unit"
  sub: "a complete MYP physics unit, lesson by lesson"
  lead: "From a red bead on a rope to <em>a whale that listens for its lunch</em>: every lesson links a free explorer, lab, comic, practical, worksheet, task or test, in teaching order."
  symbols: ["λ", "f", "Hz", "v", "m/s", "T"]
  tiles: ["v = f × λ", "echo: there and back", "2 Hz = one wave every 0.5 s", "deep → shallow: shorter waves", "radio … gamma"]
  concepts_note: "Energy in week 1, patterns in weeks 2 to 5, consequences in weeks 6 and 7."
  investigate: "Virtual labs and practicals"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "What does a wave carry?"
    question: "The wave arrived. Did the water come with it?"
    icon: "wave"
    lessons:
      - focus: "One red bead"
        steps:
          - { kind: interactive, page: "/interactives/wave-explorer.html", title: "Wave Explorer: one wave, two graphs", why: "Start with a real rope or a long spring on the floor. Then ask everybody to follow the red bead with a finger. It never travels along the rope." }
          - { kind: words, page: "/eal/waves/", title: "Waves and sound: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for the whole unit." }
      - focus: "Make sound visible"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/waves-and-sound-investigation/", title: "Can You See Sound?", meta: "Two lessons", why: "Salt jumps on a drum of cling film. Use it to compare a sound wave with the rope: along, not across." }
  - title: "Read the wave"
    question: "What is on the horizontal axis?"
    icon: "graph"
    lessons:
      - focus: "Height and length"
        steps:
          - { kind: game, page: "/games/wave-match/", title: "Wave Match", meta: "10 minutes, silver level", why: "A fast warm-up on the board. The class votes before the wave goes." }
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: bronze, mix: "1", title: "Wave graphs", meta: "Bronze suits Grade 9", why: "The most common mistake is to measure the amplitude from the lowest point to the highest point." }
      - focus: "Time on the axis"
        steps:
          - { kind: lab, page: "/labs/sound-waves/", why: "Five tuning forks on an oscilloscope. The screen shows time, so students read a period and calculate a frequency." }
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: bronze, mix: "2", title: "Period and frequency", meta: "Bronze suits Grade 9", why: "One page. Change ms to s on its own line." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/physics/waves/", level: bronze, title: "Checkpoint: graphs and frequency", meta: "10 questions, calculator", why: "Look for students who call a period a wavelength. Re-teach before week 3 if a third of the class does this." }
  - title: "How fast does it go?"
    question: "More waves each second: are they faster waves?"
    icon: "stopwatch"
    lessons:
      - focus: "Three numbers, one equation"
        steps:
          - { kind: worked, page: "/worked-examples/wave-equation.html", title: "The Wave Equation, step by step", why: "Problems 1 and 2 today. Problem 3 belongs to week 4 and problem 4 to week 5." }
          - { kind: lab, page: "/labs/ripple-tank/", title: "Waves in a ripple tank", why: "Freeze the water and measure the waves with a ruler. Students change the frequency and find out what stays the same." }
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: bronze, mix: "3", title: "The wave equation", meta: "Bronze suits Grade 9", why: "Speed from frequency and wavelength. Start with six questions, not twelve." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/ripples-in-a-tank-criterion-c/", why: "Take a vote first: do faster taps make faster ripples? Go back to the vote after question 8." }
      - focus: "Turn it round"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: silver, mix: "34", title: "Wavelength, frequency and units", meta: "Silver suits Grades 9–10", why: "kHz, MHz, cm and mm. Students who change the units first make far fewer mistakes." }
  - title: "Sound and its echo"
    question: "Can you time something that is over before your thumb moves?"
    icon: "megaphone"
    lessons:
      - focus: "Shout louder"
        steps:
          - { kind: comic, page: "/comics/does-a-louder-shout-travel-faster/", title: "Does a louder shout travel faster?", why: "Stop after panel 3. Everybody writes a time for the loud shout." }
      - focus: "Catch the Speed of Sound"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/catch-the-speed-of-sound/", title: "Catch the Speed of Sound", meta: "2 lessons, one outside", why: "Two methods, nearly the same answer, and only one that you would trust. You need a large wall with 50 to 80 metres in front of it." }
      - focus: "There and back"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: silver, mix: "5", title: "Echoes", meta: "Silver suits Grades 9–10", why: "Ships, cliffs and bats. Ask before each answer: did the sound go one way, or there and back?" }
  - title: "When waves slow down"
    question: "Why do waves turn towards the beach?"
    icon: "ruler"
    lessons:
      - focus: "Into shallow water"
        steps:
          - { kind: interactive, page: "/interactives/wave-explorer.html#shallow", title: "Wave Explorer: into shallow water", meta: "The second view", why: "Before you say 'refraction', ask students to slow the waves down without turning them. There is only one angle that works." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-tray-tsunami-criterion-b/", why: "Students find a pattern in ocean data, use it to predict a number for a tray of water and plan a test that could prove them wrong." }
      - focus: "Light does it too"
        steps:
          - { kind: lab, page: "/labs/refraction/", why: "The same idea with light and glass. Compare the picture with the water waves from this week." }
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: gold, mix: "78", title: "A new medium and refractive index", meta: "Gold, for Extended classes", stretch: true, why: "n = c ÷ v and n = sin i ÷ sin r. Check that every calculator is in degrees." }
  - title: "Waves you cannot see"
    question: "Is all radiation dangerous?"
    icon: "sun"
    lessons:
      - focus: "One family, seven names"
        steps:
          - { kind: interactive, page: "/interactives/wave-explorer.html#spectrum", title: "Wave Explorer: which wave is it?", meta: "The third view", why: "Move from radio to gamma. Students write one use and one danger for each part." }
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: silver, mix: "6", title: "Electromagnetic spectrum", meta: "Silver suits Grades 9–10", why: "Ten minutes. The chart is on the page, so students read it and do not learn it by heart." }
      - focus: "Beyond the red"
        steps:
          - { kind: lab, page: "/labs/infrared/", why: "How do you find a wave that nobody can see? Students repeat a famous discovery from 1800." }
      - focus: "Very large and very small"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: gold, mix: "3", title: "The speed of light in standard form", meta: "Gold suits Grade 10", stretch: true, why: "The same equation as in week 3, with 3.00 × 10⁸ m/s. If powers of ten are new, do a page of standard form first." }
  - title: "Use it and show it"
    question: "Who should be quiet?"
    icon: "fish"
    lessons:
      - focus: "Play it back"
        steps:
          - { kind: game, page: "/games/topics/waves/", title: "Waves review games", meta: "Teams on the board, no calculator", why: "Choose the hardest level for Grade 10. The questions go from the parts of a wave to echoes and X-rays." }
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/quiet-the-sea-criterion-d/", why: "Six source cards about ships, whales and time. Students advise a port, and no answer is free." }
      - focus: "The Waves Test"
        steps:
          - { kind: summative, page: "/resources/the-waves-test-criterion-a/", why: "Four parts that match the levels, from a wave graph to a problem at a concert. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question. Students see or hear a wave first, and calculate second. The worksheet maker lets you choose the topic, so each card opens a page of only the questions for that lesson. Cards marked **Stretch** are optional.

**One sentence for the whole unit.** Write it on the wall in week 3: **"The source sets the frequency. The material sets the speed."** It explains the ripples, the echo, the shallow water and the glass block.

**What you need.** A rope or a long spring in week 1. Cling film, a bowl, salt and a speaker in week 1. A stopwatch, two blocks of wood and a large wall outside in week 4. A tray of water in week 5, if students try their plans. Each lesson page has its own safety notes, so read them first and check your school's rules.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Waves Test, week 7, 60 minutes.
- **Criterion B:** The Tray Tsunami, week 5, one or two lessons.
- **Criterion C:** Ripples in a Tank, week 3, two lessons. Catch the Speed of Sound in week 4 has a Criterion C rubric too.
- **Criterion D:** Quiet the Sea, week 7, two lessons.

All four are for Grades 9–10. They are on one page, with student papers and teacher copies: [the energy and waves assessment set](/assessment/energy-and-waves/).

## Adapting the unit {#adapt}

- **Your class has done the light unit:** leave out the refraction lab in week 5 and the infrared lab in week 6. Keep the Wave Explorer, because it joins light and water.
- **Grade 9 classes:** use the bronze and silver pages, and leave out the two stretch cards.
- **Core and Foundation classes:** refractive index is for Extended classes. The wave equation, echoes and the spectrum are for everyone.
- **Short of time:** leave out one of the Criterion tasks and the infrared lab. That is a unit of about five weeks.
- **No wall outside:** the speed of sound lesson has a method with two phones in a corridor.
- **What comes before:** the [light and electromagnetic spectrum unit](/sequences/light-unit/) for Grades 7–9 has mirrors, lenses and colour.
- **For maths and science together:** week 3 uses [rearranging formulas](/worksheets/algebra/rearranging-formulas/) and week 6 uses [standard form](/worksheets/number/standard-form/).
- **Multilingual learners:** the [word bank](/eal/waves/) has pictures, simple meanings and read-aloud. *Wave*, *period* and *vacuum* have a different everyday meaning.
