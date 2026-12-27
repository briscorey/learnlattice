# Building a LearnLattice game

One shared engine (`static/js/games/engine.js`), one look (`static/css/games.css`). A game is ONE file: `static/js/games/<id>.js`.
Read two finished games before you start: `tip-the-scale.js` (a topic game) and `hex-lands.js` (a class game for any topic).

## What makes a game good enough (the owner's words, then ours)
- "Really educational", plug and play for a teacher, beautiful, very colourful, calm. Never a wall of text. Students are 11 to 16; many are learning English.
- **The maths or science IS the move.** The player builds, turns, heats, pours, connects. If you could swap the topic for spelling words and the game still worked, it is a quiz with a skin: start again. (Class games are the exception: their depth is team talk, choice and strategy.)
- **The world answers first.** A wrong move has a visible, true consequence (the scale tips, the bulb stays dark, the population crashes). Then one short explanation: what happened, why, what to try. Then the player tries again. Never punish with a lost game after one slip.
- **New every time.** Generated puzzles from `g.rng`, never a fixed list of 8. Three levels that truly differ: bronze (one idea, friendly numbers), silver (grade level), gold (needs a plan).
- Every wrong option comes from a real, common mistake, and says why it is wrong. The right answer must not be the longest one.
- Random tapping must not win. Speed never scores. No timer unless the teacher chooses one.
- First round teaches by doing: easy, almost guided. Then mix look-alike types so the player must choose the method.
- 5 to 10 minutes for a game: usually 8 rounds (6 to 10).
- One goal on screen, one instruction in the top line (`g.say`), under 12 words. Simple English, British spelling. No em dashes. Never write "simply", "just", "easy", "obviously". Do not write that a teacher or class has tested it. Never use IB/MYP command text word for word.
- Accuracy is the first rule: check every formula, value, diagram and label. Molecules, circuits, rays, webs, cells must be right. Minus is `LLG.MINUS` (−), times is ×, divide is ÷, fractions stacked with `LLG.frac`.
- Original work only: no known characters, brands or copied puzzles. Do not name other game products.
- Its own world: a full, rich, colourful scene (sky, ground, props, characters) in the site's hand-inked look: thick dark outlines (#1F2A2E, 3 to 4 px), flat washes from `LLG.tones`, paper cream, a little movement. Not cards on a pale page. No emoji. Use `LLG.creature` for characters (dozens of looks from a seed) and draw the rest as SVG.

## The stage
Everything is drawn in stage units: **1200 × 600** on laptops and boards (`g.wide`), **420 × 640** on upright phones. The engine scales it to fit, so there is never any scrolling. Lay out BOTH. Text at least 19 units on wide, 15 on phones; buttons at least 44 tall. Draw backgrounds past the edges (from −600 to W+600 and 600 below), because screens have other shapes. The explanation panel covers the lowest ~110 units while it is open: keep what it talks about above it.

```js
(function () { 'use strict'; var L = window.LLG;
function start(g) { /* build the scene, play rounds, call g.end() */ }
L.game({ id, name, topic: 'Solving equations', grades: '6 to 8', time: '10 min', tone: 'teal',   // tone: a key of LLG.tones
  goal: 'One or two short sentences: the story and the aim.', how: ['three', 'very short', 'steps'],
  levels: {bronze: 'One step', silver: 'Two steps', gold: '…'}, keys: 'optional: keyboard help',
  sky: 'a CSS background for the stage', cover: function (L) { return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice">…</svg>'; },  // the picture on the start screen and on the games page: make it lovely, no words in it
  timed: true,            // only if a time limit makes sense: the teacher can then choose 3, 5 or 10 minutes
  players: {min: 2, max: 6, start: 2}, packs: true,   // class games only
  action: true,           // pauses when the tab is hidden (moving games)
  start: start });
})();
```

`g` in a game:
- `g.level`, `g.rng()` with `.int(lo,hi) .pick(arr) .shuffle(arr) .sample(arr,n) .chance(p)`. Use it for ALL chance that matters, so one class code gives everyone the same game.
- Scene: `g.svg(inner)`, `g.div(cls, html, x, y, w, h)`, `g.canvas()` → `{el, ctx}`; `g.W g.H g.wide g.still` (reduced motion). `g.pt(event)` gives stage units.
- `g.say(html)` top line. `g.dots(done, total, badIndexes)` progress. `g.hud(html)` other status (use `.llg-pill`).
- Time that stops when paused: `g.loop(fn(dt))`, `await g.wait(ms)`. Never raw setTimeout for game logic, never your own requestAnimationFrame.
- Events: `g.on(el, 'click', fn)` (cleaned up for you), `g.drag(el, {can, start, move(p, p0), end(p, moved)})`. Everything draggable must also work by tap-then-tap or by keyboard. `g.key = function (key) {}` for keys.
- `g.ok(x, y, text)` burst and rising text; `g.no()` a small shake; `g.sfx('ok no pop coin tick whoosh win bump up down')`; `g.burst`, `g.float`.
- `await g.feedback({ok, title, why, show, next})` the explanation panel; the player presses the button when ready.
- `g.log({ok, q, a, why, skill})` once per round or decision, for the end review: `q` a full question in words, `a` its answer, `why` one line. `ok` = right first time.
- `await g.ask(question, {head, explain: false})` a multiple-choice card (class games). `g.deck.next({cat, l})` a question, `g.pack.cats` its 5 parts, `g.teams` (name, tone, col.wash, creature, score).
- `g.end({title, line, stars, pic, teams: false})`. Stars come from the log if you leave them out.
- Buttons in the scene: class `llg-key` (`llg-key--main` for the one main action). Prefix your own classes with two or three letters and add them with one `<style>` element as the two examples do.
- **`g.bot(wrong)`: required.** One right move through the same functions a player uses (or one wrong move if `wrong`). Return false while an animation runs. The automatic player uses it to finish every level.

## Files you may touch
Only your own: `static/js/games/<id>.js`, `content/games/<id>.md`, and your scratch folder `/tmp/games/<id>/`. Never the engine, css, topics, other games, or anything in git (no git commands at all). No Hugo builds. If the engine lacks something or has a fault, work around it in your file and say so in your report. No network, no libraries, no localStorage. Keep a game under 45 KB.

## Test it like a player
A light page is already served: `http://127.0.0.1:8800/dev/<id>?level=silver&code=TEST` (class games: `&topic=light&teams=3`). Do not start or stop servers.
- `python3 tools/play_game.py <id>` plays every level on laptop (1280×700) and phone (390×800) with the bot, including wrong moves, and writes pictures to `/tmp/games/<id>/`: LOOK at them with Read and be hard on them. It waits its turn for the browser (the machine has 2 cores; run it when you have something to see, not after each line).
- `python3 tools/game_fit.py <built site or preview address> [OUT_DIR]` starts every game on the REAL pages at four widths. The dev page does not load the site's `main.css`, whose phone rules once shrank the drawings away from the tap positions, so run this before a merge.
- Then write one short Playwright script of your own that plays with real mouse clicks and drags (not the bot): the bot can pass while a button is covered.
- Ask at every picture: is it beautiful and full of colour? Would a 12-year-old know what to do in 5 seconds? Is anything cut off, overlapping, tiny, or empty? Fix, then look again. At least two rounds of this.

## The page: content/games/<id>.md
Front matter only, no body. Teachers read this under the game. Short lines, true, useful, specific.
```yaml
---
title: "Solving Equations Game: Tip the Scale"        # topic first
seo_title: "Solving Equations Game: Free, No Login (Grades 6–8)"      # 60 characters at most
description: "One or two sentences on what students do and learn."     # 150 characters at most; seo_description the same rule
seo_description: "…"
date: 2026-12-26
game: tip-the-scale
mode: topic            # topic | class
name: "Tip the Scale"
line: "Keep it level and find out who is in the box."      # for the card, 70 characters at most
subject: maths         # maths | science | any
topic_id: equations    # an id from static/js/games/topics.js (leave out for class games)
grades: ["Grade 6", "Grade 7", "Grade 8"]
minutes: 10
players: "One student, a pair, or the whole class on the board"
practises: ["…", "…", "…"]
run:                   # three ways to use it, two short sentences each
  - {t: "On the board", d: "…"}
  - {t: "On laptops", d: "…"}
  - {t: "At the end", d: "…"}
levels: {bronze: "…", silver: "…", gold: "…"}     # one line each, with an example
examples:              # three worked examples like the game's own rounds
  - {q: "3x + 2 = 11", steps: ["Take 2 off both sides: 3x = 9", "Share both sides into 3: x = 3"], a: "x = 3"}
mistakes:              # four real mistakes and what to say
  - {m: "Taking weights off one side only", f: "Watch the scale tip. What must happen on the other side?"}
questions:             # six questions with answers, bronze to gold, to use without a screen
  - {q: "…", a: "…"}
talk: ["…", "…"]       # two or three questions to discuss after the game
next:                  # two to four links that exist on the site (check content/labs, data/worksheets.yaml, data/eal/units.yaml)
  - {t: "Solving equations worksheets", url: "/worksheets/algebra/solving-equations/"}
---
```
Plain text with real symbols (−, ×, ÷, ², →). No HTML, no LaTeX.

## Question sets for the class games: static/js/games/packs/<topic>.js
Read `packs/light.js` for the shape, and `deckOf` in the engine. One file per topic id in `topics.js`. Check with `node tools/check_game_packs.js <topic>`.
- `cats`: exactly 5 parts of the topic, names of 24 characters at most.
- `qs`: `{c: part, l: 1|2|3, q, a, w: [[wrong, why it is wrong] × 3], x: the reason in one sentence}`. Science: at least 60 questions (4 or more in every part and level). Question 125 characters at most, answers 52 at most and best under 35. Level 1 remember and recognise, 2 use it in a new case, 3 reason, compare, predict, spot the fault.
- `gen` (maths): a maker for each part, `function (r, level) { return {q, a, w, x}; }`, exact arithmetic, real slips as wrong answers, never two equal answers (build candidates, remove doubles, top up). A few hand-written `qs` as well for ideas a maker cannot ask ("Which one is not…", "What did Mia do wrong?").
- `words`: 14 to 24 key words `{t: term, d: meaning without the term, 95 characters at most, no: [4 words you may not say when you explain it]}`. Reuse the meanings in `data/eal/terms/*.yaml` where they exist.
- Original questions only, British spelling, names from many cultures, simple English. The right answer must not be the longest. Every wrong answer must be clearly wrong, and its reason speaks to the student ("That is the angle to the mirror. We measure from the normal.").
- After writing, read every question again as a hostile examiner: is there exactly one right answer? Work out every number a second time.
