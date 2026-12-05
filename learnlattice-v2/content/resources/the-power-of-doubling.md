---
title: "The Power of Doubling"
date: 2026-02-16
description: "Choose: $1 million today, or one penny that doubles every day for 30 days? On day 30 alone the penny pays over $5 million, and the running total passes $10 million. Yet after 20 days the total was only about $10,000. Exponential growth is invisible until it is not."
subjects:
  - "Mathematics"
math_topic: Number Sense
year_levels:
  - "Grade 7"
  - "Grade 8"
  - "MYP Year 2"
  - "MYP Year 3"
resource_types:
  - "Investigation Pack"
tags:
  - "Mathematics"
key-concepts:
  - "Relationships"
related_concepts:
  - "Change"
global-contexts:
  - "Scientific and Technical Innovation"
statement_of_inquiry: "Exponential growth starts slowly but eventually overwhelms any linear growth, and recognising the pattern early is one of the most useful skills in mathematics."
difficulty: "meeting"
hook: "Choose: $1 million today, or one penny that doubles every day for 30 days? On day 30 alone the penny pays over $5 million, and the running total passes $10 million. Yet after 20 days the total was only about $10,000. Exponential growth is invisible until it is not."
warmup: "Fold a piece of paper in half. Fold again. And again. How many layers after 10 folds? Can you fold it 10 times? (You probably cannot fold it more than 7.)"
seo_title: "The Power of Doubling | Free MYP Maths Investigation"
seo_description: "Choose: $1 million today, or one penny that doubles every day for 30 days? After 30 days the penny has paid out over $10 million in total."
teacher_moves:
  - title: "Start with the table, not the formula"
    description: "Students who build a table of values and look for patterns find the generalisation more meaningful than students who are given the formula first."
  - title: "Visibly random groups"
    description: "Use random grouping. Students who always work with friends miss the productive discomfort of explaining their thinking to someone new."
  - title: "Vertical non-permanent surfaces"
    description: "Get students working on whiteboards or windows. Standing work is more collaborative and erasable surfaces lower the stakes of being wrong."
timeline: '0-5 min: Present the hook. | 5-10 min: Warmup in pairs. | 10-30 min: Main investigation in groups. | 30-40 min: Gallery walk or class discussion. | 40-48 min: Exit ticket.'
misconceptions:
- myth: "Checking a few cases proves a formula"
  why: "If it works for 5 values it must always work"
  truth: "Verification is not proof. A formula must work for ALL values, not just the ones tested."
- myth: "There is only one correct method"
  why: "Textbooks typically show one approach"
  truth: "Multiple methods can reach the same answer. Comparing methods deepens understanding."
self_check:
- level: Getting started
  items:
  - I understand what the investigation is asking
  - I have started collecting data or working through the problem
- level: Building understanding
  items:
  - I can describe the pattern or relationship I found
  - I used a systematic approach
- level: Going deeper
  items:
  - I can explain WHY the pattern works
  - I verified my findings with additional cases
- level: Pushing further
  items:
  - I can generalise my findings to new contexts
  - I can evaluate limitations of my approach
exit_ticket:
- "What is the key pattern or formula you discovered today?"
- "Give one example that shows your finding works and explain why."
- "Rate your confidence: 1 (not sure) to 5 (totally got it)."
differentiated:
  approaching: "Work through the guided version with scaffolded tables. Focus on describing the pattern you see."
  meeting: "Complete the investigation independently. Find the pattern, write a general rule, and verify it."
  exceeding: "Extend with your own question. Prove why your formula must work. Connect to another area of mathematics."
sentence_starters:
  describing:
  - "I noticed that..."
  - "The pattern shows..."
  explaining:
  - "This works because..."
  - "I can generalise this as..."
  justifying:
  - "I know this is correct because..."
  - "My evidence is..."
listen_for:
- level: "3-4"
  phrase: "Describes what they see but cannot explain the pattern"
- level: "5-6"
  phrase: "Identifies the pattern and can predict the next case"
- level: "7-8"
  phrase: "States a general rule and explains WHY it works"
journal_prompts:
- "What was the most surprising thing you discovered today?"
- "What strategy did you use, and would you change it next time?"
- "How does this connect to something you already knew?"
- "If you had more time, what would you investigate next?"
---
## The Hook

Which would you choose?

**Option A:** Receive \$1,000,000 today.

**Option B:** Receive 1 cent today, 2 cents tomorrow, 4 cents the next day: doubling every day for 30 days.

Most people choose A. Let us see if that is wise.

---

## Track the Pennies

| Day | Paid that day | Total so far |
|---|---|---|
| 1 | \$0.01 | \$0.01 |
| 5 | \$0.16 | \$0.31 |
| 10 | \$5.12 | \$10.23 |
| 15 | \$163.84 | \$327.67 |
| 20 | \$5,242.88 | \$10,485.75 |
| 25 | \$167,772.16 | \$335,544.31 |
| 28 | \$1,342,177.28 | \$2,684,354.55 |
| 30 | \$5,368,709.12 | \$10,737,418.23 |

**Option B pays out over \$10 million in total.** The payment on day 30 alone is over \$5 million. But after day 20, two thirds of the way through, the total was only about \$10,000. The growth is invisible for most of the journey, then explodes.

> **Two columns, two questions.** "Paid that day" is \\(2^{n-1}\\) cents on day \\(n\\). "Total so far" is \\(2^n - 1\\) cents, which is always one cent less than the next day's payment.

---

## The Chessboard Legend

Legend says the inventor of chess asked the king for a reward: one grain of rice on the first square, two on the second, four on the third, doubling for all 64 squares.

On square 64: \\(2^{63}\\) = 9,223,372,036,854,775,808 grains. That is more rice than has been produced in all of human history.

---

## The General Pattern

$$\text{value after } n \text{ doublings} = 2^n$$

| Doublings | Value |
|---|---|
| 10 | 1,024 (≈ thousand) |
| 20 | 1,048,576 (≈ million) |
| 30 | 1,073,741,824 (≈ billion) |
| 40 | ≈ trillion |

> **Every 10 doublings multiplies by roughly 1,000.** Because \\(2^{10} = 1024 \approx 1000\\), this is one of the most useful rules of thumb in mathematics.

---

## Teaching Notes

This investigation creates the visceral understanding that "doubling sounds small but becomes enormous." Students who calculate the penny problem will never forget the shape of exponential growth, and will recognise it in population growth, compound interest, viral spread, and computing power.