---
home: "/resources/pattern-lab-game/"
build: {render: never, list: always}
title: "Sequences and nth Term Game: Rule Machine"
seo_title: "nth Term Game: Function Machines, Free (Grades 6–9)"
description: "Feed a cartoon function machine, read what comes out, and set the dials to its rule. Then prove the rule on a surprise number."
seo_description: "A free function machine game for sequences and the nth term. Choose good tests, find the rule and prove it. Three levels, no login, any screen."
date: 2026-12-26
weight: 39
game: rule-machine
mode: topic
name: "Rule Machine"
was: "Pattern Lab"
line: "Feed the machine, find its rule, prove it."
subject: maths
topic_id: sequences
grades: ["Grade 6", "Grade 7", "Grade 8", "Grade 9"]
minutes: 10
players: "One student, a pair, or the whole class on the board"
practises:
  - "Choosing good tests: 0, 1, or numbers in order"
  - "Finding a rule from pairs of numbers and writing the nth term"
  - "Seeing the rule in a growing pattern: what stays and what grows"
  - "Deciding if a number is in a sequence, and undoing a machine (gold)"
run:
  - {t: "On the board", d: "Ask which number to feed next. Each team must say what the test will show."}
  - {t: "On laptops", d: "Share the link so everyone gets the same machines. Students copy each tape into their books as a table."}
  - {t: "At the end", d: "Ask for a rule that fits one pair but not the next. Write three such rules for 2 → 7."}
levels:
  bronze: "One or two parts, such as × 3 then + 2, and the 10th number"
  silver: "The nth term with negative and falling rules, such as 4n − 3 and −2n + 20"
  gold: "Rules with a square, such as n² + 3n + 2, and machines that go back"
examples:
  - {q: "0 gives 4, 1 gives 7, 2 gives 10. What is the rule?", steps: ["Input 0 gives 4, so the last part is + 4", "Each step goes up by 3, so × 3"], a: "3n + 4"}
  - {q: "Is 100 in the sequence 5, 8, 11, 14, …?", steps: ["The nth term is 3n + 2", "Take 2 off 100: 98", "98 ÷ 3 is not a whole number"], a: "No. Term 32 is 98 and term 33 is 101"}
  - {q: "0 gives 3, 1 gives 5, 2 gives 11, 3 gives 21. What is the rule?", steps: ["Input 0 gives 3, so the last number is + 3", "The steps are 2, 6, 10: they grow by 4", "Half of 4 is 2, so 2n²"], a: "2n² + 3"}
mistakes:
  - {m: "Finding a rule that fits only one pair", f: "Try your rule on the next pair. What does it give?"}
  - {m: "Writing n + 3 for a sequence that goes up in 3s", f: "What does n + 3 give for 1, 2 and 3? How big are its steps?"}
  - {m: "Doubling term 5 to get term 10", f: "The + part is added only once. How many steps are there from 5 to 10?"}
  - {m: "Undoing a machine in the same order", f: "Which part happened last? Take that one off first."}
questions:
  - {q: "1 gives 6, 2 gives 11, 3 gives 16. What does 0 give?", a: "1"}
  - {q: "What are the next two terms? 50, 47, 44, 41, …", a: "38 and 35"}
  - {q: "What is the nth term of 7, 11, 15, 19, …?", a: "4n + 3"}
  - {q: "What is the nth term of 18, 15, 12, 9, …?", a: "−3n + 21"}
  - {q: "Which term of 6n − 5 is 91?", a: "Term 16"}
  - {q: "A machine does × 4 then − 3. Which machine goes back?", a: "+ 3 then ÷ 4"}
talk:
  - "Why is 0 such a good number to feed the machine?"
  - "How many pairs do you need before you are sure of a rule with only n? What if there may be n²?"
  - "Which part of the picture shows the number in front of n?"
next:
  - {t: "nth term worksheets", url: "/worksheets/algebra/nth-term/"}
  - {t: "Sequence words with pictures", url: "/eal/sequences-and-patterns/"}
  - {t: "Linear growth patterns investigation", url: "/resources/investigating-linear-growth-patterns/"}
---
