---
title: "Growing Patterns and the nth Term: Interactive Pattern Builder"
description: "Drag a slider to grow dot and matchstick patterns, see the table and graph update, find the rule and justify it from the picture: the heart of MYP Maths Criterion B."
seo_description: "Grow dot and matchstick patterns with a slider, watch the table and graph update, then find the nth-term rule and justify it from the picture."
weight: 3
art_icon: "dots"
color: "ll-c-indigo"
eyebrow: "Maths · Criterion B"
badges: ["Interactive", "Maths"]
misconceptions:
  - myth: "Checking a few cases proves the rule"
    why: "If it works for 5 values it must always work"
    truth: "Checking is verification. To justify a rule, explain why it must work for every stage, using the structure of the pattern."
  - myth: "The rule is 'add 3'"
    why: "The table goes up by 3 each time"
    truth: "'Add 3' tells you how to get the next stage. A general rule like 3n + 1 tells you ANY stage directly."
next:
  - { title: "Maths Criterion B guide", url: "/blog/myp-math-criterion-b-complete-guide/", icon: "note", desc: "The full guide for teachers.", color: "ll-c-indigo" }
  - { title: "Graphs and anomalies", url: "/understand/graphs-and-anomalies/", icon: "graph", desc: "What a straight-line graph tells you.", color: "ll-c-sky" }
---

A **growing pattern** changes by the same rule at every stage. In MYP Criterion B you find that rule, test it, and then **justify** why it must work.

{{< pattern-builder pattern="arms" predict="20" >}}

{{< pattern-builder pattern="matchsticks" predict="50" title="Matchstick squares: same rule, different picture?" >}}

{{< worked-example title="Find the nth term of 5, 8, 11, 14…" try="1" >}}
The difference between terms is always **3**, so the rule contains **3n**. || A constant difference means a linear rule.
Compare 3n with the sequence: 3n gives 3, 6, 9, 12. || Line them up term by term.
Each term is **2 more** than 3n, so the rule is **3n + 2**. || The difference between the lists is the constant.
Check: n = 10 gives 3 × 10 + 2 = 32. Continuing the list, the 10th term is 32 ✓ || Always verify with a new case.
{{< /worked-example >}}

Not every growing pattern is linear. When the differences themselves grow (1, 3, 5, 7…), the totals are square numbers, and the picture shows you why.

{{< count-squares mode="grow" >}}

{{< exemplar-viewer id="math-b-dots" >}}
