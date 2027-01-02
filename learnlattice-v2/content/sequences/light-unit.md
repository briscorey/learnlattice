---
title: "Light and the Electromagnetic Spectrum: a Free MYP Science Unit (Grades 7–9)"
card_title: "Light and the electromagnetic spectrum"
seo_title: "Free MYP Light Unit: Mirrors, Lenses, Colour (Grades 7–9)"
description: "A free eight-week MYP Sciences unit on light for Grades 7–9: five virtual labs, a worksheet generator with diagrams, a word mat and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free eight-week MYP Science unit on light, Grades 7–9: five virtual labs, worksheets, a word mat and printable assessments for Criteria A to D."
date: 2026-12-25
url: "/sequences/light-unit/"
layout: "unit"
share_image: "img/og/units/light.jpg"
search_subjects: ["Physics", "Science"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and the level named for each generator."
  - "The unit has all four criteria. Most classes will report on one or two, so say if you want fewer assessment lessons."
grades: "Grades 7–9"
myp_years: "MYP Years 2–4"
length: "About 8 weeks"
lessons_per_week: "3 lessons in most weeks"
myp_key_concept: "Relationships"
myp_key_concept_why: "Every week links two things: an angle in and an angle out, a distance and an image, a colour and a wavelength."
related_concepts: ["Interaction", "Patterns", "Evidence"]
myp_global_context: "Scientific and Technical Innovation"
myp_global_context_why: "How people use light to see further, make better pictures and choose the lights on their own street."
soi: "Patterns in the way light interacts with materials help people to design tools and to judge what new technology will change."
inquiry_questions:
  factual:
    - "What is the law of reflection?"
    - "What is the order of the electromagnetic spectrum?"
  conceptual:
    - "Why does light change direction when it changes speed?"
    - "How can we find something that nobody can see?"
  debatable:
    - "Is a brighter street always a better street?"
    - "Does an object have a colour in the dark?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "Generators every week, the week 4 checkpoint and The Light Test in week 8." }
  - { letter: "B", name: "Inquiring and designing", how: "The Aquarium Window Challenge in week 3: students plan an investigation into refraction." }
  - { letter: "C", name: "Processing and evaluating", how: "Lab results every week, then Catching the Picture in week 4." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Lights Out in week 7: should a town change its street lights?" }
unit_ui:
  theme: "physics"
  subject: "Physics"
  subject_url: "/subjects/physics/"
  crumb: "Light unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From a shadow on the wall to light that <em>nobody can see</em>: every lesson links a free virtual lab, worksheet, task or test, in teaching order."
  symbols: ["↗", "i", "=", "r", "λ", "°"]
  tiles: ["40° in = 40° out", "air → glass: slower", "10 cm lens, sharp image", "red + green = yellow", "red → infrared"]
  concepts_note: "Interaction in weeks 1 to 3, patterns in lab results in weeks 4 to 6, evidence in the Criterion D task."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "Light on the move"
    question: "What does a shadow tell you about light?"
    icon: "sun"
    lessons:
      - focus: "Words first"
        steps:
          - { kind: words, page: "/eal/light/", title: "Light: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for eight weeks. The page reads each word aloud." }
      - focus: "Shadows"
        steps:
          - { kind: hook, page: "/resources/light-and-shadows-investigation/", why: "Move the lamp, measure the shadow. Students see that light travels in straight lines before anyone tells them." }
      - focus: "Sources and materials"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/light/", level: bronze, mix: "1", title: "Light sources and materials", why: "Light sources, then transparent, translucent and opaque. Nothing on mirrors yet. Do two questions together, then print." }
          - { kind: investigation, page: "/resources/how-far-is-a-light-year/", stretch: true, why: "For students who ask how fast light is: build a light-year from the speed of light." }
  - title: "Mirrors"
    question: "Why can you see your face in glass but not in paper?"
    icon: "mirror"
    lessons:
      - focus: "Find the law"
        steps:
          - { kind: lab, page: "/labs/reflection/", why: "Students predict, then measure angles from 0 to 80°. The graph is a straight line through zero." }
      - focus: "Practise with angles"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/light/", level: bronze, level_to: silver, mix: "2", title: "Mirror angles", why: "Angles from the normal first, then angles from the mirror: the slip that costs the most marks." }
      - focus: "Rough and smooth"
        steps:
          - { kind: investigation, page: "/resources/grade-8-light-and-optical-systems-companion-lab/", why: "With ray boxes: test the law of reflection on the bench, then keep the glass blocks out for next week." }
  - title: "Bending light"
    question: "Why does a straw look broken in water?"
    icon: "ray"
    lessons:
      - focus: "Into glass"
        steps:
          - { kind: lab, page: "/labs/refraction/", why: "Measure the angle in and the angle out. Is the pattern a straight line this time?" }
          - { kind: generator, page: "/worksheets/science/physics/light/", level: silver, mix: "3", title: "Which way does the ray bend?", why: "Towards or away from the normal? Students choose the path on a drawing." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/the-aquarium-window-refraction-challenge/", why: "Students plan an investigation for an aquarium, then test the plan in the refraction lab. Print the student paper." }
  - title: "Lenses"
    question: "How can glass make a picture?"
    icon: "lens"
    lessons:
      - focus: "Find the sharp image"
        steps:
          - { kind: lab, page: "/labs/lenses/", why: "Move the screen until the boat is sharp. It is upside down, and that is the best question of the lesson." }
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/physics/light/", level: silver, mix: "234", title: "Checkpoint: mirrors, refraction and lenses", why: "Twelve questions on weeks 2 to 4 only. Look at the mirror angles and the bending rays, and re-teach before the next task." }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/catching-the-picture-criterion-c/", why: "Three trials, one anomaly and a hypothesis that works only once. Students decide how much evidence is enough." }
  - title: "Colour"
    question: "What colour is a tomato in green light?"
    icon: "palette"
    lessons:
      - focus: "Filters and objects"
        steps:
          - { kind: lab, page: "/labs/colour/", why: "Predict first. Then follow red, green and blue light through the filter to the eye." }
      - focus: "Practise colour"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/light/", level: silver, level_to: gold, mix: "5", title: "Coloured light and filters", why: "Objects in coloured light at silver, two filters at gold." }
  - title: "Light you cannot see"
    question: "How do you find something invisible?"
    icon: "wave"
    lessons:
      - focus: "Past the red"
        steps:
          - { kind: lab, page: "/labs/infrared/", why: "A thermometer just past the red gets the hottest. Students repeat a famous discovery from 1800." }
      - focus: "Wavelength and frequency"
        steps:
          - { kind: interactive, page: "/interactives/waves.html", title: "Waves: wavelength and frequency", why: "Change the wave and watch what happens to its wavelength and frequency." }
          - { kind: generator, page: "/worksheets/science/physics/waves/", level: bronze, why: "Read a wavelength from a graph drawn to scale. Silver adds the order of the spectrum." }
      - focus: "Messages from stars"
        steps:
          - { kind: investigation, page: "/resources/how-do-we-know-stars-space-investigation/", stretch: true, why: "For Grade 9 or a keen class: how a spectrum tells us what a star is made of." }
  - title: "Light in our town"
    question: "Is a brighter street a better street?"
    icon: "bulb"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/lights-out-streetlights-criterion-d/", why: "Five short source cards, no internet needed. Students weigh energy, stars, insects and safety." }
  - title: "Review and assess"
    question: "What do you know, and how will you show it?"
    icon: "star"
    lessons:
      - focus: "Mixed review"
        steps:
          - { kind: generator, page: "/worksheets/science/physics/light/", level: silver, level_to: gold, why: "Versions A to D give neighbouring tables different numbers. Use the online mode if students want instant marking." }
      - focus: "The Light Test"
        steps:
          - { kind: summative, page: "/resources/light-test-criterion-a/", why: "32 marks in four parts that match the levels. The student paper and the teacher copy are ready to print." }
      - focus: "Reflect"
        steps:
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Students rate their own work against student-friendly descriptors and set one target for the next unit." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test in a virtual lab and practise. You can teach all of it with a projector and one device for each pair. If you have ray boxes, prisms and lenses, use the virtual lab first as a plan and then let students try the real thing.

Cards marked **Stretch** are optional. The level named on each generator is a starting point: move a student up as soon as they are secure.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Light Test, week 8, one lesson.
- **Criterion B:** The Aquarium Window Challenge, week 3, two lessons.
- **Criterion C:** Catching the Picture, week 4, two lessons.
- **Criterion D:** Lights Out, week 7, two lessons.

All four are on one page, with student papers and teacher copies: [the light assessment set](/assessment/light/).

## Adapting the unit {#adapt}

- **Short of time:** keep weeks 2, 3, 5 and 6 and the test. That is about four weeks.
- **Grade 7 classes:** use bronze first, and give the Criterion C task as a class activity.
- **Grade 9 classes:** add gold every week, and calculate the refractive index in the refraction lab.
- **What comes next:** the [waves and sound unit](/sequences/waves-unit/) for Grades 9–10 has the wave equation, echoes and the whole spectrum.
- **Multilingual learners:** the [light word bank](/eal/light/) has pictures, simple meanings and read-aloud. Every lab has four key words with a picture.
