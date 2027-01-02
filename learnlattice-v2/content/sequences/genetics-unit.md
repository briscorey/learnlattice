---
title: "Genetics: a Free MYP Science Unit (Grades 8–10)"
card_title: "Genetics"
seo_title: "Free MYP Genetics Unit Plan (Grades 8–10)"
description: "A free seven-week MYP Sciences unit on genetics for Grades 8–10: DNA, inheritance, Punnett squares, family trees, genes and the environment, and natural selection. Virtual labs, games, a comic and printable assessments for Criteria A, B, C and D, in teaching order."
seo_description: "Free seven-week MYP genetics unit for Grades 8–10: DNA, Punnett squares, family trees and natural selection, with labs, games and Criteria A to D."
date: 2026-12-29
url: "/sequences/genetics-unit/"
layout: "unit"
share_image: "img/og/units/genetics.jpg"
search_subjects: ["Biology", "Science"]
search_terms: ["genetics unit", "genetics unit plan", "inheritance unit", "dna unit", "heredity unit"]
math: false
owner_review: true
review_notes:
  - "New unit plan, not yet taught. Please check the order of lessons and whether seven weeks is right for your classes."
  - "The test is in week 6, because it does not cover natural selection. Week 7 is a natural selection week that ends with Superbugs. Would you keep it here, or give it its own unit?"
grades: "Grades 8–10"
myp_years: "MYP Years 3–5"
length: "About 7 weeks"
lessons_per_week: "3 or 4 lessons a week"
myp_key_concept: "Change"
myp_key_concept_why: "Alleles are shared out again in every generation, and over many generations a whole population can change."
related_concepts: ["Patterns", "Evidence", "Models"]
myp_global_context: "Identities and Relationships"
myp_global_context_why: "What we get from our parents, what comes from the world around us, and who decides what to do with that knowledge."
soi: "Patterns between parents and their young are evidence for a hidden code, and small changes in that code can change a population over time."
inquiry_questions:
  factual:
    - "What is a gene, and where is it?"
    - "What does a recessive allele need before it shows?"
  conceptual:
    - "How can chance make a pattern?"
    - "Why do living things with the same genes look different?"
  debatable:
    - "Should every baby's genome be read?"
    - "Who should pay to slow down superbugs?"
criteria:
  - { letter: "A", name: "Knowing and understanding", how: "What Is DNA in week 1, Cat Family Trees in week 4 and The Genetics Test in week 6." }
  - { letter: "B", name: "Inquiring and designing", how: "Same Genes, Different Plants in week 5: students plan an investigation with cuttings." }
  - { letter: "C", name: "Processing and evaluating", how: "Coin results in week 2, then Pea Plant Ratios in week 3." }
  - { letter: "D", name: "Reflecting on the impacts of science", how: "Reading Every Baby's Genome in week 6, or Superbugs in week 7." }
unit_ui:
  theme: "biology"
  subject: "Biology"
  subject_url: "/subjects/biology/"
  crumb: "Genetics unit"
  sub: "a complete MYP science unit, lesson by lesson"
  lead: "From the DNA in a strawberry to <em>bacteria that beat our medicines</em>: every lesson links a free virtual lab, comic, game, worksheet, task or test, in teaching order."
  symbols: ["A", "T", "C", "G", "×", "%"]
  tiles: ["T A C G → A T G C", "Tt × Tt = 3 : 1", "Ll × Ll: 1 in 4", "same genes, different plants", "5% dark → 95% dark"]
  concepts_note: "Models in weeks 1 and 2, patterns in weeks 3 and 4, evidence in weeks 5 to 7."
  investigate: "Virtual labs and investigations"
  apply: "Criteria B, C and D tasks"
  generators_url: "/worksheets/science/"
weeks:
  - title: "What is a gene?"
    question: "Did you eat any genes today?"
    icon: "dna"
    lessons:
      - focus: "Pull out some DNA"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/what-is-dna-strawberry-extraction/", title: "What is DNA?", why: "Lesson 1: squash a strawberry and lift out the white strings. Lesson 2: a scale model, then read the code." }
          - { kind: words, page: "/eal/genetics-and-evolution/", title: "Genetics: picture word bank and word mat", why: "Print the word mat now and keep it on the tables for seven weeks. This topic has many words that look alike." }
      - focus: "Copy it, then share it"
        steps:
          - { kind: investigation, page: "/resources/grade-9-cell-division-and-reproduction-companion-investigation-pack/", title: "Catching cells in the act", meta: "1 lesson", why: "Students find chromosomes in an onion root tip and count the cells that are dividing." }
  - title: "Half from each parent"
    question: "Why is no child a copy of another?"
    icon: "group"
    lessons:
      - focus: "Two coins, one gene"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/why-do-we-look-like-our-parents/", why: "Lesson 1: flip coins for two Tt plants and pool the class results. Lesson 2: plan a test cross, then run it." }
      - focus: "Draw the square"
        steps:
          - { kind: worked, page: "/worked-examples/punnett-squares.html", title: "Punnett squares, step by step", why: "Show one step at a time and ask for the next one." }
          - { kind: generator, page: "/worksheets/science/biology/punnett-squares/", level: bronze, title: "Punnett squares", meta: "Bronze suits Grades 8–9", why: "Ask for the two parent genotypes first. Most mistakes happen before the square is drawn." }
  - title: "Chance and ratios"
    question: "The square says 3 to 1. Why did we not get it?"
    icon: "dice"
    lessons:
      - focus: "Grow hundreds of peas"
        steps:
          - { kind: lab, page: "/labs/inheritance/", why: "Cross Tt with Tt and grow 20 seeds, then 100 more. When does the percentage settle near 75?" }
      - focus: "Criterion C task"
        span: 2
        steps:
          - { kind: task, label: "Criterion C task", page: "/resources/pea-plant-ratios-criterion-c/", why: "Priya expects exactly 15 tall and 5 short in every batch. Was the Punnett square wrong?" }
  - title: "Hidden alleles"
    question: "How can a trait skip a generation?"
    icon: "eye"
    lessons:
      - focus: "Dominant is not the same as common"
        steps:
          - { kind: comic, page: "/comics/is-the-dominant-gene-the-most-common/", title: "Is the dominant gene the most common one?", why: "Stop after panel 2. If white is dominant, why is only one cat in the street white?" }
          - { kind: game, page: "/games/monster-genes/", title: "Monster Genes", meta: "Silver level, 10 minutes", why: "Choose the parents, predict the babies, hatch the eggs. Now with carriers and percentages." }
      - focus: "Cat family trees"
        span: 2
        steps:
          - { kind: investigation, page: "/resources/cat-family-trees-dominant-recessive/", title: "Cat family trees", why: "Find the odd kitten. The third family looks as if it should work too, and it does not." }
  - title: "Genes or environment?"
    question: "Same genes. Why do they look different?"
    icon: "seedling"
    lessons:
      - focus: "Checkpoint"
        steps:
          - { kind: checkpoint, page: "/worksheets/science/biology/punnett-squares/", level: silver, title: "Checkpoint: chances and ratios", meta: "Silver suits Grades 9–10", why: "Eight questions. Look for a ratio read as a promise, and re-teach that before the test. Grade 8 can stay on bronze." }
      - focus: "Criterion B task"
        span: 2
        steps:
          - { kind: task, label: "Criterion B task", page: "/resources/same-genes-different-plants-criterion-b/", why: "Two hundred mint plants with the same genes, and they do not look the same. Students plan how to find out why." }
  - title: "Use it and show it"
    question: "Should every baby's genome be read?"
    icon: "star"
    lessons:
      - focus: "Criterion D task"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/reading-every-babys-genome-criterion-d/", why: "Four short sources and a decision with no simple answer. Tell students that nobody has to share a family story." }
      - focus: "Review as a class"
        steps:
          - { kind: game, page: "/games/topics/genetics/", title: "Genetics review games", meta: "Teams on the board, no login", why: "Pick one game for the whole class. The questions run from DNA to natural selection." }
      - focus: "The Genetics Test"
        steps:
          - { kind: summative, page: "/resources/genetics-test-criterion-a/", why: "Four parts that match the levels, from naming a chromosome to judging a plan for rare cats. Ready to print." }
          - { kind: reflect, page: "/students/criteria/", title: "Criterion self-assessment", why: "Ten minutes when you give the test back. Students rate their work and set one target for the next unit." }
  - title: "Natural selection"
    question: "No moth changed colour. So what changed?"
    icon: "leaf"
    lessons:
      - focus: "Moths on a tree"
        steps:
          - { kind: lab, page: "/labs/natural-selection/", why: "Start with 5% dark moths on sooty bark and run 20 generations. Then clean the air and watch it turn round." }
      - focus: "What really happened"
        steps:
          - { kind: investigation, page: "/resources/adaptation-and-natural-selection-case-study/", title: "The peppered moth", meta: "1 lesson", why: "Survey numbers from before and after cleaner air. Students explain the change without saying that a moth decided to change." }
      - focus: "Superbugs"
        span: 2
        steps:
          - { kind: task, label: "Criterion D task", page: "/resources/superbugs-antibiotic-resistance-criterion-d/", why: "The same idea, with bacteria and medicines. Students advise a health board that can pay for only one plan." }
          - { kind: investigation, page: "/resources/natural-selection-exam-style-investigation/", stretch: true, why: "For Grade 10: one hour of exam-style questions on design and data." }
---

## How to use this unit {#how}

Each week opens with a question, then students predict, test and practise. You can teach nearly all of it with a projector and one device for each pair. For week 1 you need strawberries, dish soap, salt and ice-cold alcohol, and microscopes or the pictures in the pack.

Cards marked **Stretch** are optional. The level named on each worksheet is a starting point: move a student up as soon as they are secure.

**Keep it kind.** Do not ask students to collect traits from their own family. Some are adopted, some do not know a parent and some have a condition in the family. The unit uses peas, cats, monsters and moths, so everyone can join in.

## Assessment at a glance {#assessment}

You don't need all four assessments. Choose the criteria you are reporting on, and use the others as practice or leave them out.

- **Criterion A:** The Genetics Test, week 6, one lesson. Grades 9–10.
- **Criterion B:** Same Genes, Different Plants, week 5, two lessons. Grades 9–10.
- **Criterion C:** Pea Plant Ratios, week 3, two lessons. Grades 8–9.
- **Criterion D:** Reading Every Baby's Genome, week 6, two lessons, Grades 9–10. Or Superbugs, week 7, two lessons, Grades 8–10.

The test, the genome task and the Criteria B and C tasks are on one page, with student papers and teacher copies: [the genetics assessment set](/assessment/genetics/).

## Adapting the unit {#adapt}

- **Short of time:** leave out week 7. It is not in the test. Then leave out the genome task too, and you save six lessons.
- **Grade 8 classes:** use Superbugs for Criterion D. For Criterion B, Part C of [Why Do We Look Like Our Parents?](/resources/why-do-we-look-like-our-parents/) asks students to plan a test cross. The Genetics Test is written for Grades 9–10, so use the review games to check knowledge.
- **Younger classes for week 7:** [Beaks, Seeds and Drought](/resources/grade-7-ecosystems-and-evolution-companion-investigation-pack/) is a hands-on natural selection lesson for Grade 7.
- **Grade 10 classes:** add [gold Punnett squares](/worksheets/science/biology/punnett-squares/?level=gold) with family trees, test crosses and sex chromosomes.
- **Before this unit:** students need the parts of a cell. The [cells unit](/sequences/cells-unit/) covers them.
- **Multilingual learners:** the [genetics word bank](/eal/genetics-and-evolution/) has pictures, simple meanings and read-aloud. Every lab has four key words with a picture.
