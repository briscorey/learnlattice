---
home: "/resources/transform-game/"
build: {render: never, list: always}
title: "Transformations Game: Shape Shift"
seo_title: "Transformations Game: Reflect, Rotate, Translate (Free)"
description: "Program real moves on a grid so a paper animal lands exactly on its leaf. Translate, reflect, rotate and enlarge."
seo_description: "A free transformations game on a coordinate grid. Translate, reflect, rotate and enlarge a paper animal until it fits. Three levels, no login."
date: 2026-12-26
weight: 34
game: shape-shift
mode: topic
name: "Shape Shift"
line: "Slide, flip, turn or grow: land each paper animal."
subject: maths
topic_id: transformations
grades: ["Grade 6", "Grade 7", "Grade 8", "Grade 9"]
minutes: 10
players: "One student, a pair, or the whole class on the board"
practises:
  - "Translating by a column vector"
  - "Choosing a mirror line, or a centre, an angle and a direction"
  - "Telling a reflection from a rotation, and joining two moves into one"
run:
  - {t: "On the board", d: "Ask for a full description before you press Go: which move, where, how far? Then test it."}
  - {t: "On laptops", d: "Share the link so everyone gets the same animals. One student describes the move, the other sets it."}
  - {t: "At the end", d: "Compare two programs that both landed. Which one is shorter, and why does it work?"}
levels:
  bronze: "Translate by a vector and reflect in lines such as x = 2 or y = −1"
  silver: "Rotate about a centre, reflect in y = x, and choose between a flip and a turn"
  gold: "One move that does the job of two, and enlargements, also by 1/2 and −2"
examples:
  - {q: "A shape moves so that (−4, 1) goes to (1, 3)", steps: ["From −4 to 1 is 5 right", "From 1 to 3 is 2 up"], a: "Translate 5 right and 2 up (top number 5, bottom number 2)"}
  - {q: "Reflect (1, 2) in the line x = 3", steps: ["(1, 2) is 2 squares left of the mirror", "Its image is 2 squares right of the mirror"], a: "(5, 2)"}
  - {q: "Reflect in x = 1, then in x = 4. Which one move is the same?", steps: ["Two flips: the shape is the right way round again", "The mirrors are 3 apart, so it moves 2 × 3 = 6 right"], a: "Translate 6 right"}
mistakes:
  - {m: "Reading a vector as up first, then across", f: "Which number moves the animal left or right: the top or the bottom one?"}
  - {m: "Counting the gap between the two shapes", f: "Follow one corner only. Where does the red dot start and where does it end?"}
  - {m: "Drawing x = 2 as a flat line", f: "Name three points with x = 2. Join them. What do you see?"}
  - {m: "Turning about the middle of the shape, not the given centre", f: "Hold the pin still. Which points move, and does the centre move?"}
questions:
  - {q: "(2, 3) moves 4 right and 1 down. Where is it now?", a: "(6, 2)"}
  - {q: "Reflect (2, 5) in the line y = 1.", a: "(2, −3)"}
  - {q: "Rotate (4, 1) by 180° about (0, 0).", a: "(−4, −1)"}
  - {q: "Reflect (−2, 5) in the line y = x.", a: "(5, −2)"}
  - {q: "Rotate (3, 1) by 90° anticlockwise about (0, 0).", a: "(−1, 3)"}
  - {q: "Enlarge (3, 2) by scale factor −1 from the centre (1, 1).", a: "(−1, 0)"}
talk:
  - "How can you tell a reflection from a half turn without any numbers?"
  - "Does the order of two moves matter? Find a pair where it does and a pair where it does not."
next:
  - {t: "Line Launch: a game about straight lines on the grid", url: "/games/line-launch/"}
  - {t: "Reflection of light: a virtual lab", url: "/labs/reflection/"}
  - {t: "Geometry worksheets", url: "/worksheets/geometry/"}
---
