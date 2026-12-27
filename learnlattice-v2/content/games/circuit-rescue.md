---
home: "/resources/circuit-challenge-game/"
build: {render: never, list: always}
title: "Electric Circuits Game: Circuit Rescue"
seo_title: "Electric Circuits Game: Free, No Login (Grades 6–9)"
description: "Build and repair real circuits to light a dark town. Find faults, compare series and parallel, place ammeters and use V = IR."
seo_description: "A free circuit game with a true circuit solver. Fix faults, wire lamps in series and parallel, place ammeters and use V = IR. Three levels, no login."
date: 2026-12-26
weight: 15
game: circuit-rescue
mode: topic
name: "Circuit Rescue"
was: "Circuit Challenge"
line: "Repair the circuits and light the dark town."
subject: science
topic_id: electricity
grades: ["Grade 6", "Grade 7", "Grade 8", "Grade 9"]
minutes: 10
players: "One student, a pair, or the whole class on the board"
practises:
  - "Building complete loops, and finding gaps, reversed cells and short circuits"
  - "Choosing series or parallel to make lamps dim or bright"
  - "Placing switches and ammeters in the right branch"
  - "Reading circuit symbols and using V = IR"
run:
  - {t: "On the board", d: "Ask for a prediction before you press Switch on. Then follow the moving dots together and ask where they split."}
  - {t: "On laptops", d: "Share the link so everyone repairs the same circuits. Students draw each repaired circuit with symbols in their books."}
  - {t: "At the end", d: "Pick one circuit from the review list. Build it with real parts and compare."}
levels:
  bronze: "One loop: close gaps, turn a reversed cell, replace a broken lamp, remove a short circuit"
  silver: "Series and parallel: two bright lamps, two dim lamps, a switch for one lamp, an ammeter in one branch"
  gold: "V = IR: choose the resistor that gives 0.5 A from 6 V, the number of cells, or the right fuse"
examples:
  - {q: "Two equal lamps are on one path with a 3 V battery. How bright are they?", steps: ["One path, so the lamps are in series.", "They share the 3 V: 1.5 V each."], a: "Equally dim"}
  - {q: "One branch carries 1 A and the other 2 A. What does the ammeter by the battery read?", steps: ["The paths join before the battery.", "1 A + 2 A = 3 A"], a: "3 A"}
  - {q: "A 6 V battery drives a 2 Ω motor. Which resistor in series gives 1 A?", steps: ["Whole loop: 6 ÷ 1 = 6 Ω", "Take away the motor: 6 − 2 = 4 Ω"], a: "4 Ω"}
mistakes:
  - {m: "Thinking a lamp uses up current", f: "Count the dots before and after the lamp. Are there fewer?"}
  - {m: "Joining only one side of the lamp", f: "Start at the + of the cell. Can you get back to the − without lifting your finger?"}
  - {m: "Putting the ammeter beside a lamp instead of in the path", f: "An ammeter has almost no resistance. Which way will the current go?"}
  - {m: "Using V ÷ I and forgetting the motor", f: "That is the resistance of the whole loop. How much of it is already there?"}
questions:
  - {q: "A wire breaks after the lamp. Does the lamp light?", a: "No. A gap anywhere stops the current in the whole loop."}
  - {q: "Three 1.5 V cells are joined + to −. What is the total voltage?", a: "4.5 V"}
  - {q: "Two lamps are in parallel and one breaks. What happens to the other?", a: "It stays bright. It has its own path."}
  - {q: "An ammeter before a lamp reads 0.5 A. What does one after the lamp read?", a: "0.5 A"}
  - {q: "What current flows through a 4 Ω resistor on a 6 V battery?", a: "1.5 A"}
  - {q: "Lamps of 6 Ω and 3 Ω are in parallel on 6 V. What is the total current?", a: "1 A + 2 A = 3 A"}
talk:
  - "Why are the lights in a home wired in parallel?"
  - "The dots move from + to −. That is conventional current. Which way do the electrons move?"
  - "Why should a fuse be only a little above the normal current?"
next:
  - {t: "Series and parallel circuits lab", url: "/labs/circuits/"}
  - {t: "Resistance lab", url: "/labs/resistance/"}
  - {t: "Electricity worksheets", url: "/worksheets/science/physics/electricity/"}
  - {t: "Electricity words with pictures", url: "/eal/electricity-and-magnetism/"}
---
