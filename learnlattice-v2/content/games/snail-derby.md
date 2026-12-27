---
home: "/resources/probability-lab-game/"
build: {render: never, list: always}
title: "Probability Game: Snail Race"
seo_title: "Probability Game: Dice, Spinners, Trees (Grades 6–9)"
description: "Snails race on dice, spinners and bags. Students choose the best chance and prove it before the race. Good choices score, not luck."
seo_description: "A free probability game with snail races. Prove the best chance first, then test it hundreds of times. Dice, spinners, bags and trees. No login."
date: 2026-12-26
weight: 38
game: snail-derby
mode: topic
name: "Snail Race"
was: "Probability Lab"
line: "Choose the snail with the best chance, then watch the race."
subject: maths
topic_id: probability
grades: ["Grade 6", "Grade 7", "Grade 8", "Grade 9"]
minutes: 10
players: "One student, a pair, or the whole class on the board"
practises:
  - "Counting equally likely outcomes and writing the chance as a fraction"
  - "Using the 36 squares for two dice, and seeing why 7 comes most often"
  - "Comparing real results with the theory after one race and after hundreds of turns"
  - "Drawing with and without replacement on a tree diagram (gold)"
run:
  - {t: "On the board", d: "Play the first derby together. Ask each team for a snail and a reason before anyone taps Race."}
  - {t: "On laptops", d: "Share the link so everyone gets the same races. Pairs agree on the outcomes to mark before they press the button."}
  - {t: "At the end", d: "Read the review list. Ask who made a good choice and still lost the race, and why it scored."}
levels:
  bronze: "Chance words and simple fractions, such as 3 red parts out of 8"
  silver: "Two dice, expected results and biased dice, such as 5/36 of 180 rolls"
  gold: "Tree diagrams, draws without replacement and fair races, such as 5/8 × 4/7"
examples:
  - {q: "A spinner has 8 equal parts: 4 red, 3 blue, 1 yellow. Which colour has the best chance?", steps: ["Count the red parts: 4", "Count all the parts: 8", "Chance of red: 4/8 = 1/2"], a: "Red, with a chance of 1/2"}
  - {q: "Two dice are rolled 180 times. About how many times should the total be 8?", steps: ["Squares with a total of 8: 2 + 6, 3 + 5, 4 + 4, 5 + 3, 6 + 2, so 5 of 36", "5/36 of 180 = 25"], a: "About 25 times"}
  - {q: "A bag has 3 red and 1 blue counter. Two are drawn and kept out. Same colour or different?", steps: ["Red then red: 3/4 × 2/3 = 6/12", "Blue then blue cannot happen, so same = 6/12", "Red then blue: 3/4 × 1/3 = 3/12. Blue then red: 1/4 × 3/3 = 3/12", "Different = 6/12"], a: "Equal chances: 1/2 each"}
mistakes:
  - {m: "Thinking the totals 2 to 12 are equally likely", f: "How many squares in the grid give 2? How many give 7?"}
  - {m: "Saying tails is due after five heads", f: "Does the coin know what it did before? Test it 200 times."}
  - {m: "Choosing the bag with more reds, not the bigger share of reds", f: "How many counters are in each bag? Write both chances as fractions."}
  - {m: "Using the same fraction for the second draw when the first counter stays out", f: "Look in the bag now. How many counters are left, and how many are red?"}
questions:
  - {q: "A fair dice is rolled once. What is the chance of a number less than 5?", a: "4/6 = 2/3"}
  - {q: "A fair coin lands on heads five times in a row. What is the chance of tails next?", a: "1/2"}
  - {q: "Two dice are rolled. What is the chance of a total of 9?", a: "4/36 = 1/9"}
  - {q: "A spinner has 12 equal parts and 3 are red. How many reds do you expect in 60 spins?", a: "About 15"}
  - {q: "Two coins are flipped. What is the chance of one head and one tail?", a: "2/4 = 1/2"}
  - {q: "A bag has 5 red and 3 blue counters. Two are drawn without replacement. What is the chance that both are red?", a: "5/8 × 4/7 = 20/56 = 5/14"}
talk:
  - "Can a good decision have a bad result? Give an example from the race."
  - "How many rolls do you need before you trust the bars? Why?"
  - "Pink gets four totals and blue gets seven. Can the race still be fair?"
next:
  - {t: "Probability worksheets", url: "/worksheets/statistics/probability/"}
  - {t: "Probability with spinners investigation", url: "/resources/investigating-probability-with-spinners/"}
  - {t: "Is this die cheating? investigation", url: "/resources/is-this-die-cheating-probability-investigation/"}
---
