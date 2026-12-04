---
title: "Matchsticks Before Formulas: How I Teach the nth Term So It Sticks"
date: 2027-01-12
description: "Students who learn the nth term from a formula forget it. Students who see where the 3 and the 1 come from in a picture don't. Here is the four-step sequence I use in Grade 7, with an interactive pattern builder."
seo_title: "Teaching the nth Term With Visual Patterns (Grade 7 Lesson)"
seo_description: "A Grade 7 sequence for teaching the nth term of linear patterns with matchsticks: build, table, rule, justify. Includes an interactive pattern builder and common mistakes."
pillar: "Craft"
reading_time: 6
author: "Corey Zocchi"
tags:
  - "Algebra"
  - "Patterns"
  - "Criterion B"
  - "Grade 7"
  - "Mathematics"
---

> **Quick answer:** build it, table it, find the rule, then **justify it from the picture**. In a matchstick square pattern (4, 7, 10, 13…), the rule *3n + 1* means "one starting stick, plus 3 more for every square". If students can point to the 3 and the 1, they understand it.

Algebra has been the big focus with my Grade 7s this year, and the nth term is where I've noticed the most difference between students who *can do it* and students who *get it*.

The ones who can do it learned a trick: "find the difference, that's the number in front of *n*, then adjust." It works. Until the test has a pattern that starts differently, or asks them to explain why.

The ones who get it can point at a picture and tell you where every number comes from.

## The sequence

{{< figure-box title="Four steps, always in this order" kind="Sequence" color="#7c3aed" >}}
<svg viewBox="0 0 760 140" role="img" aria-label="Build, table, rule, justify">
  <g text-anchor="middle" font-weight="700">
    <rect x="8" y="20" width="170" height="100" rx="18" fill="#ccfbf1" stroke="#0d9488" stroke-width="2.5"/><text x="93" y="60" font-size="28">🪵</text><text x="93" y="96" font-size="16" fill="#0f766e">1. Build</text>
    <rect x="200" y="20" width="170" height="100" rx="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><text x="285" y="60" font-size="28">📋</text><text x="285" y="96" font-size="16" fill="#075985">2. Table</text>
    <rect x="392" y="20" width="170" height="100" rx="18" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/><text x="477" y="60" font-size="28">✏️</text><text x="477" y="96" font-size="16" fill="#92400e">3. Rule</text>
    <rect x="584" y="20" width="170" height="100" rx="18" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.5"/><text x="669" y="60" font-size="28">💡</text><text x="669" y="96" font-size="16" fill="#5b21b6">4. Justify</text>
  </g>
  <g fill="#94a3b8"><polygon points="182,62 194,70 182,78"/><polygon points="374,62 386,70 374,78"/><polygon points="566,62 578,70 566,78"/></g>
</svg>
{{< /figure-box >}}

### 1. Build

Real matchsticks (or lolly sticks, or toothpicks) on desks. Students build stages 1, 2 and 3 of a row of squares, then *predict* stage 4 before building it. Physically adding sticks is what makes step 4 possible later. They feel that each new square needs three more, because they've just put three more down.

### 2. Table

Stage number in one column, sticks in the other. Now the pattern goes up by 3 every time, and students can see it in two ways at once.

### 3. Rule

Here's the moment. Drag the slider, watch the table and the graph grow together, and make a prediction for stage 20 before you click.

{{< pattern-builder pattern="matchsticks" max="10" predict="20" title="Grow the squares: what's the rule?" >}}

Most groups find *3n + 1* from the table. Some find *4 + 3(n − 1)* from the picture ("the first square has 4, then each one after adds 3"). **Both are correct**, and I make a big deal of that. Then we expand the second one together and watch it become the first. That's the best five minutes of algebra in the whole unit.

### 4. Justify

This is where Criterion B lives. "It works for stages 1 to 5" is *verifying*. "It works because each square adds 3 sticks to the 1 stick that starts the row" is *justifying*. I ask every student to finish this sentence:

> The **3** in my rule is ________ in the picture, and the **1** is ________.

If they can fill both blanks, they've got it.

## Mistakes worth listening for

- **"It's n + 3."** They've seen "add 3" and written it as the rule. Ask: what does your rule give for stage 10? Does that match the picture?
- **"Stage 4 has 13 sticks, so stage 100 has 13 × 25."** Scaling up by multiplying gives 325 instead of 301. A lovely mistake to discuss, because the starting stick gets counted 25 times. It shows exactly why the "+1" can't be multiplied.
- **Mixing up stage and total.** Label the columns clearly from the start: *stage n* and *number of sticks*.

## Where to go next

Once linear patterns feel solid, try the staircase (triangular numbers) or a square pattern. The rule stops being linear, the graph curves, and the "difference" trick stops working. That's exactly when students who learned to *justify* pull ahead.

There's a student-facing version of this with a self-check in [Growing patterns and the nth term](/understand/growing-patterns/), and the [Maths Criterion B guide](/blog/myp-math-criterion-b-complete-guide/) shows what each level looks like.
