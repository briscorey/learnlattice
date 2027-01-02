// Worksheet generators: every answer, every level, the student-answer parser, reproducible sheets.
// Answers are verified INDEPENDENTLY of the engine's polynomial code: the prompt tree, the printed
// prompt text and the printed answer text are each evaluated at random points with code in this file.
// Run: node tests/worksheets.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'expanding-brackets.js'));
const SK = L.skills['expanding-brackets'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent evaluators ────────────────────────────────────────────────
function evalTree(n, env) {                       // prompt tree, straight from its definition
  if (n.t === 'mono') { let x = n.c; for (const k in n.v) x *= env[k] ** n.v[k]; return x; }
  if (n.t === 'br') return evalTree(n.f, env) * n.terms.reduce((s, t) => s + evalTree(t, env), 0);
  return n.items.reduce((s, t) => s + evalTree(t, env), 0);
}
function evalText(str, env) {                     // printed text such as "−3(2x − 5)" or "6x² − 8x"
  let s = str.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '');
  if (/[^0-9a-z+\-^()]/.test(s)) throw new Error('unexpected character in ' + str);
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*').replace(/([a-z)])(?=[0-9])/g, '$1*');
  s = s.replace(/([a-z])/g, 'E.$1').replace(/\^/g, '**');
  s = s.replace(/(^|[(*+\-])-(E\.[a-z]|\d+)\*\*(\d)/g, '$1-($2**$3)');   // JS refuses -x**2
  return Function('E', '"use strict";return (' + s + ');')(env);
}
function evalPoly(p, env) {                       // {key: c} with keys like "x2y"
  let t = 0;
  for (const k in p) { let x = p[k]; for (const m of k.matchAll(/([a-z])(\d*)/g)) x *= env[m[1]] ** (m[2] ? +m[2] : 1); t += x; }
  return t;
}
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
let seedR = 12345;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
function point() { const e = {}; for (const l of LETTERS) e[l] = Math.floor(rnd() * 23) - 11 || 13; return e; }
function walk(n, f) { f(n); if (n.t === 'br') { walk(n.f, f); n.terms.forEach(t => walk(t, f)); } if (n.t === 'sum') n.items.forEach(t => walk(t, f)); }
function monos(n) { const a = []; walk(n, m => { if (m.t === 'mono') a.push(m); }); return a; }
function vars(n) { const s = new Set(); monos(n).forEach(m => Object.keys(m.v).forEach(v => s.add(v))); return s; }
function terms(text) { return text.replace(/ ([+−]) /g, '|$1').split('|'); }
function shuffleTerms(text) {                     // "6x − 15" -> "−15 + 6x" (same value, other order)
  const t = terms(text).map((x, i) => (i === 0 && !/^[−]/.test(x) ? '+' + x : x));
  t.push(t.shift());
  return t.join(' ').replace(/^\+/, '').replace(/ ([+−])/g, ' $1 ').replace(/([+−])(?=\S)/g, '$1 ').replace(/^([+−]) /, (m, s) => (s === '+' ? '' : '−'));
}
function ascii(text) { return text.replace(/−/g, '-').replace(/²/g, '^2').replace(/\s+/g, ''); }

// ── 1. every answer, at every level, many seeds ────────────────────────────
const SEEDS = 160, N = 30, POINTS = 5;
const perLevel = {};
for (const level of L.LEVELS) {
  let count = 0, keyOrder = 0;
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N, `count: ${sh.code} has ${sh.questions.length} questions`);
      const texts = new Set(sh.questions.map(q => q.text));
      ok(texts.size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        count++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} = ${q.answerText}`;
        for (let k = 0; k < POINTS; k++) {
          const e = point(), want = evalTree(q.prompt, e);
          ok(evalText(q.text, e) === want, `prompt-text: printed prompt differs from its tree: ${tag}`);
          ok(evalText(q.answerText, e) === want, `answer: printed answer is wrong: ${tag}`);
          ok(evalPoly(q.answer, e) === want, `answer-poly: answer polynomial is wrong: ${tag}`);
        }
        // the working adds up to the answer
        const prods = q.steps.filter(x => x.k === 'mul' || x.k === 'keep');
        const e = point();
        ok(Math.abs(prods.reduce((t, x) => t + evalTree(x.p, e), 0) - evalTree(q.prompt, e)) < 1e-9, `steps: products do not add up: ${tag}`);
        q.steps.filter(x => x.k === 'mul').forEach(x => ok(evalTree(x.p, e) === evalTree(x.f, e) * evalTree(x.t, e), `steps: wrong multiplication step: ${tag}`));
        q.steps.filter(x => x.k === 'collect').forEach(x => ok(x.sum === x.parts.reduce((a, b) => a + b, 0) && x.sum === (q.answer[x.key] || 0), `steps: wrong collecting step: ${tag}`));
        // the marking accepts the answer in several equivalent student forms
        ok(q.check(q.answerText).correct, `accept: own answer rejected: ${tag}`);
        ok(q.check(ascii(q.answerText)).correct, `accept: ascii form rejected: ${tag} (${ascii(q.answerText)})`);
        if (terms(q.answerText).length > 1) ok(q.check(shuffleTerms(q.answerText)).correct, `accept: reordered form rejected: ${tag} (${shuffleTerms(q.answerText)})`);
        ok(!q.check(q.text).correct && q.check(q.text).kind === 'form', `reject: the question itself (brackets) was accepted: ${tag}`);
        // level constraints
        const p = q.prompt, ms = monos(p), maxDeg = Math.max(...Object.keys(q.answer).map(L.P.degree));
        if (level === 'bronze') {
          ok(p.t === 'br' && Object.keys(p.f.v).length === 0 && p.f.c >= 2 && p.f.c <= 9, `bronze: number outside 2 to 9: ${tag}`);
          ok(ms.every(m => m.c > 0) && vars(p).size === 1 && maxDeg === 1, `bronze: positive, one letter, linear: ${tag}`);
          ok(p.terms.every(t => t.c <= 9), `bronze: small numbers inside: ${tag}`);
        } else if (level === 'silver') {
          ok(p.t === 'br' && Object.keys(p.f.v).length === 0 && Math.abs(p.f.c) <= 9, `silver: number outside: ${tag}`);
          ok(ms.some(m => m.c < 0), `silver: has a negative or a subtraction: ${tag}`);
          ok(maxDeg === 1 && vars(p).size <= 2, `silver: linear: ${tag}`);
        } else {
          const letterOutside = p.t === 'br' && Object.keys(p.f.v).length > 0;
          ok(letterOutside || (p.t === 'sum' && p.items.length >= 2), `gold: letter outside or expand and simplify: ${tag}`);
          ok(q.order.every(k => k === '' || q.answer[k]), `gold: no letter term cancels: ${tag}`);
          ok(maxDeg <= 2, `gold: at most quadratic: ${tag}`);
        }
        ok(ms.every(m => Math.abs(m.c) <= 9), `numbers: coefficient above 9 in a prompt: ${tag}`);
        if (q.order[0] !== undefined && q.answer[q.order[0]] !== undefined) keyOrder++;
      }
    }
  }
  perLevel[level] = count;
}

// ── 2. reproducible sheets, versions differ, codes round-trip ──────────────
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  ok(JSON.stringify(a.map(x => x.questions.map(q => q.text + '=' + q.answerText))) === JSON.stringify(b.map(x => x.questions.map(q => q.text + '=' + q.answerText))), `reproduce: ${seed} ${level} differs on rebuild`);
  ok(a.length === 4 && a.map(x => x.ver).join('') === 'ABCD', `versions: four versions A to D`);
  for (let v = 1; v < 4; v++) {
    const same = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(same <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${same} of ${n} the same) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && c.seed === seed && c.level === level && c.n === n && c.ver === 'C', `code: ${a[2].code} does not round-trip`);
  const again = L.sheet(SK, c);
  ok(again.questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}
ok(L.sheet(SK, { seed: 'ABCDE', level: 'gold', n: 2 }).n === 6 && L.sheet(SK, { seed: 'ABCDE', level: 'gold', n: 99 }).n === 30, 'limits: N is kept between 6 and 30');
ok(L.cleanSeed('7k3qf') === '7K3QF' && L.cleanSeed('O0I1L') === '' && L.parseCode('nonsense!') === null, 'code: seed cleaning');

// ── 3. the parser: equivalent forms accepted, wrong answers and common mistakes rejected ──
function q(prompt) {                               // build a question from a small spec
  const M = (c, x, e) => L.mono(c, x ? { [x]: e || 1 } : {});
  return SK.make(prompt(M, (f, t) => ({ t: 'br', f, terms: t }), items => ({ t: 'sum', items })), 'x');
}
const q1 = q((M, br) => br(M(3), [M(2, 'x'), M(5)]));                  // 3(2x + 5) = 6x + 15
for (const a of ['6x + 15', '15 + 6x', '6x+15', '6*x+15', '+6x+15', '15+x*6', ' 6x + 15 ', '6 x + 15', '= 6x + 15', '6X+15', '15+6x', '6×x + 15'])
  ok(q1.check(a).correct, `parser-accept: 3(2x + 5) should accept "${a}"`);
for (const a of ['6x + 5', '5x + 15', '6x - 15', '6x', '21x', '6x + 15 + x', '2x + 15', '6 + 15x'])
  ok(!q1.check(a).correct && q1.check(a).kind === 'wrong', `parser-reject: 3(2x + 5) should reject "${a}"`);
const q2 = q((M, br) => br(M(3), [M(1, 'x'), M(2)]));                  // 3(x + 2): the classic mistake 3x + 2
let r = q2.check('3x + 2');
ok(!r.correct && /every/.test(r.feedback) && /6/.test(r.feedback), 'mistake: 3(x + 2) -> 3x + 2 gets "multiply every term" with 3 × 2 = 6');
r = q2.check('3(x+2)'); ok(!r.correct && r.kind === 'form', 'mistake: answering with the bracket still there is not accepted');
r = q2.check('x + 6'); ok(!r.correct && /3/.test(r.feedback), 'mistake: forgetting the x term multiplication');
const q3 = q((M, br) => br(M(-3), [M(2, 'x'), M(-5)]));                // −3(2x − 5) = −6x + 15
for (const a of ['-6x+15', '15-6x', '−6x + 15', '15 − 6x', '-6x--15'.replace('--', '+'), '– 6x + 15'])
  ok(q3.check(a).correct, `parser-accept: −3(2x − 5) should accept "${a}"`);
r = q3.check('-6x - 15'); ok(!r.correct && /sign/.test(r.feedback) && /positive/.test(r.feedback), 'mistake: −3 × (−5) given as −15 gets a sign hint');
r = q3.check('6x + 15'); ok(!r.correct && /sign/.test(r.feedback), 'mistake: lost the minus on the x term');
const q4 = q((M, br, sum) => sum([br(M(5), [M(2, 'a'), M(-1)]), br(M(-3), [M(1, 'a'), M(-4)])]));  // 7a + 7
ok(q4.answerText === '7a + 7', 'gold: 5(2a − 1) − 3(a − 4) = 7a + 7');
for (const a of ['7a + 7', '7 + 7a', '7a+7', '+7+7a']) ok(q4.check(a).correct, `parser-accept: gold should accept "${a}"`);
r = q4.check('7a - 17'); ok(!r.correct && /sign/.test(r.feedback) && /12/.test(r.feedback), 'mistake: −3 × (−4) = −12 in expand and simplify gets the sign hint on that step');
r = q4.check('10a - 5 - 3a + 12'); ok(!r.correct && r.kind === 'simplify', 'gold: right value but not simplified asks to collect like terms');
r = q4.check('7(a + 1)'); ok(!r.correct && r.kind === 'form', 'gold: factorised form is not an expansion');
r = q4.check('13a + 7'); ok(!r.correct && /a/.test(r.feedback), 'gold: wrong letter term is diagnosed');
const q5 = q((M, br) => br(M(2, 'x'), [M(3, 'x'), M(-4)]));            // 2x(3x − 4) = 6x² − 8x
for (const a of ['6x^2 - 8x', '-8x + 6x^2', '6x²−8x', '6x^2-8x', '6*x^2 - 8*x', '6 x ^ 2 - 8 x', '-8x+6x²', '6(x^2) - 8x'.replace('(x^2)', 'x^2')])
  ok(q5.check(a).correct, `parser-accept: 2x(3x − 4) should accept "${a}"`);
r = q5.check('6x - 8x'); ok(!r.correct && /6<i>x<\/i><sup>2<\/sup>/.test(r.feedback), 'mistake: 2x × 3x given as 6x is shown the 6x² step');
r = q5.check('6x^2 - 4'); ok(!r.correct, 'mistake: 2x(3x − 4) -> 6x² − 4 rejected');
r = q5.check('6x^2 - 8x + 0'); ok(!r.correct && r.kind === 'simplify', 'parser: a + 0 term is not simplified');
const q6 = q((M, br) => br(M(2, 'a'), [M(3, 'b'), M(-4)]));            // 6ab − 8a
for (const a of ['6ab - 8a', '-8a + 6ba', '6ba-8a', '6*a*b - 8*a']) ok(q6.check(a).correct, `parser-accept: two letters "${a}"`);
ok(!q6.check('6ab - 8b').correct && !q6.check('6a - 8a').correct, 'parser-reject: two-letter mistakes');
const q7 = q((M, br, sum) => sum([br(M(1, 'x'), [M(1, 'x'), M(3)]), br(M(-2), [M(1, 'x'), M(-1)])]));   // x² + x + 2
ok(q7.answerText === 'x² + x + 2' && q7.check('x^2+x+2').correct && q7.check('2 + x + x^2').correct && q7.check('x*x+x+2').correct, 'gold: x(x + 3) − 2(x − 1) = x² + x + 2 in any order');
ok(!q7.check('x^2 + 5x + 2').correct && !q7.check('x^2+x-2').correct, 'gold: quadratic mistakes rejected');
for (const [a, re] of [['', /Type/], ['3x+', /early/], ['x2', /number first/], ['2/3', /dividing/], ['(x+1', /not closed/], ['x+1)', /closing/],
  ['2x^', /whole number/], ['3$', /symbol/], ['()', /nothing/], ['3x++2', /Two signs/], ['x^9', /too big/], ['5 5', /number first|/]])
  { r = L.parse(a); ok(!r.ok && re.test(r.error), `parser-errors: "${a}" gives a friendly error (${r.error})`); }
for (let i = 0; i < 4000; i++) {                  // fuzz: never throws, always answers
  const chars = '0123456789xy+-*^()² −a'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = L.parse(s); } catch (e) { res = null; }
  ok(res && (res.ok ? typeof res.poly === 'object' : typeof res.error === 'string'), `fuzz: parse("${s}") threw`);
}

// ── 4. hints for random wrong answers: one changed term always gets a hint, never "Correct" ──
for (let s = 0; s < 60; s++) for (const level of L.LEVELS) {
  for (const qq of L.sheet(SK, { seed: L.newCode(), level, n: 10 }).questions) {
    const t = terms(qq.answerText), i = Math.floor(rnd() * t.length);
    const changed = t.map((x, j) => (j === i ? x.replace(/\d+/, d => String(+d + 1)) : x)).join(' ').replace(/ ([+−])(?=\S)/g, ' $1 ');
    const wrong = changed === qq.answerText ? qq.answerText + ' + 1' : changed;
    const rr = qq.check(wrong);
    ok(!rr.correct && rr.feedback && rr.feedback.length > 10, `hint: ${qq.text}: wrong answer "${wrong}" gets a hint`);
    const dropped = t.slice(0, -1).join(' ').replace(/ ([+−])(?=\S)/g, ' $1 ');
    if (t.length > 1) ok(!qq.check(dropped).correct, `hint: ${qq.text}: answer with a missing term "${dropped}" rejected`);
  }
}

// ── 4b. the free sample pack PDF (tools/gen_sample_pack.py) holds exactly what the engine makes from its seeds ──
{
  const side = path.join(__dirname, '../data/worksheets_sample_pack.json');
  if (ok(fs.existsSync(side), 'sample pack: data/worksheets_sample_pack.json exists (run python3 tools/gen_sample_pack.py)')) {
    const meta = JSON.parse(fs.readFileSync(side, 'utf8'));
    ok(meta.sheets.length === meta.pack.levels.length, 'sample pack: one sheet per level');
    for (const s of meta.sheets) {
      const now = L.sheet(L.skills[meta.pack.skill], { seed: meta.pack.seed, level: s.level, n: meta.pack.n, ver: 'A' });
      ok(now.code === s.code, `sample pack: ${s.code} has code ${now.code} now`);
      now.questions.forEach((q, i) => {
        const was = s.questions[i] || {};
        ok(q.text === was.q && q.answerText === was.a, `sample pack: ${s.code} Q${i + 1} is now "${q.text} = ${q.answerText}", the PDF says "${was.q} = ${was.a}": run python3 tools/gen_sample_pack.py`);
        let same = true;
        for (let k = 0; k < 5; k++) { const e = point(); if (evalText(was.q || '', e) !== evalText(was.a || '', e)) same = false; }
        ok(same, `sample pack: ${s.code} Q${i + 1} printed answer ${was.a} equals ${was.q} at 5 random points`);
      });
    }
  }
}

// ── 5. small, private, offline ────────────────────────────────────────────
const src = ['engine.js', 'expanding-brackets.js'].map(f => fs.readFileSync(path.join(DIR, f), 'utf8'));
const bytes = src.reduce((a, s) => a + Buffer.byteLength(s), 0);
// budget (unminified): the shared engine 37 KB on its own (36 -> 37 in Jan 2027: class quizzes, ?class=1), each skill file 16 KB
ok(Buffer.byteLength(src[0]) <= 37 * 1024, `size: engine.js is ${Buffer.byteLength(src[0])} bytes (budget 37 KB unminified)`);
// Exceptions (KB): rearranging-formulas.js carries its own expression parser (fractions, roots, π), which the
// polynomial-only engine parser cannot read; tests/worksheets-rearranging.test.js holds it to the same figure.
// fractions.js draws its own pictures in every worked solution (fraction bars, area models, "how many ½ in 3?"
// groups) and explains each step in words; tests/worksheets-fractions.test.js holds it to 20 KB too.
// decimals.js draws place-value columns (carries, exchanges, sliding digits), the bus stop and the decimal-place tiles;
// negative-numbers.js draws SVG number lines with jump arrows, zero-pair counters and the sign table. Their own tests
// hold them to 20 KB and 18 KB too.
// straight-line-graphs.js draws every coordinate grid to scale (points, lines clipped to the grid, the gradient triangle,
// the walk from the origin) and carries its own reader for y = mx + c answers (fractions, decimals, either order);
// tests/worksheets-straight-line-graphs.test.js holds it to 20 KB too.
const SKILL_KB = { 'rearranging-formulas.js': 21, 'fractions.js': 20, 'decimals.js': 20, 'negative-numbers.js': 18, 'factors-and-multiples.js': 20, 'straight-line-graphs.js': 20 };   // factors: four kinds of diagram
// averages.js draws dot plots, stem-and-leaf diagrams, value tiles and tables that grow an f × x column; probability.js
// draws bags of counters, spinners, the probability scale and sample space grids. Their own tests hold them to 20 KB.
Object.assign(SKILL_KB, { 'averages.js': 20, 'probability.js': 20 });
// angles.js and area-and-perimeter.js draw every question's diagram in SVG (true angles and arcs, shapes to scale with
// labels that dodge each other); tests/worksheets-angles.test.js and tests/worksheets-area-and-perimeter.test.js hold them to 20 KB.
Object.assign(SKILL_KB, { 'angles.js': 20, 'area-and-perimeter.js': 20 });
// speed-distance-time.js (the reference science generator) draws distance–time graphs to scale, nine little vehicles and
// the formula triangle, and reads typed units (km/h, m/s, 2 h 30 min) itself; tests/worksheets-speed-distance-time.test.js
// holds it to 24 KB too.
Object.assign(SKILL_KB, { 'speed-distance-time.js': 24 });
// balancing-equations.js carries its list of about 100 real reactions and their names (about 6 KB of data);
// tests/worksheets-balancing-equations.test.js holds it to 20 KB.
Object.assign(SKILL_KB, { 'balancing-equations.js': 20 });
// atomic-structure.js (science) carries the element table (26 elements, isotopes, ions, abundances), draws Bohr diagrams
// and nucleus grids, and reads seven kinds of answer (counts, elements, arrangements, group and period, ions...);
// tests/worksheets-atomic-structure.test.js holds it to 24 KB too.
Object.assign(SKILL_KB, { 'atomic-structure.js': 24 });
// separating-mixtures.js (science) draws four labelled apparatus set-ups, chromatograms to scale and the step cards, and
// carries its scenario lists (24 mixtures, 7 separations, boiling points, sources of error); its own test holds it to 37 KB.
Object.assign(SKILL_KB, { 'separating-mixtures.js': 37 });
// processing-data.js (science, Criterion C) draws results tables and line or bar graphs for eleven kinds of question;
// tests/worksheets-processing-data.test.js holds it to 24 KB.
Object.assign(SKILL_KB, { 'processing-data.js': 24 });
// magnification.js (science) draws microscopes, specimens over an on-sheet ruler, scale bars, the I-A-M triangle and the
// mm → µm → nm ladder, and reads lengths with units; tests/worksheets-magnification.test.js holds it to 22 KB.
Object.assign(SKILL_KB, { 'magnification.js': 22 });
// scatter-graphs.js draws every scatter graph in SVG (gridlines, axis titles, the line of best fit through the mean point,
// reading guides) and carries ten real contexts; tests/worksheets-scatter-graphs.test.js holds it to 20 KB too.
Object.assign(SKILL_KB, { 'scatter-graphs.js': 20 });
// two-way-tables.js draws two-way tables (gaps filled line by line) and two-set Venn diagrams; its own test holds it to 20 KB.
Object.assign(SKILL_KB, { 'two-way-tables.js': 20 });
// tree-diagrams.js (Grades 8–10) draws every probability tree and has seven kinds of question; its own test holds it to 20 KB.
Object.assign(SKILL_KB, { 'tree-diagrams.js': 20 });
SKILL_KB['density.js'] = 22; // draws a balance, cuboids, measuring cylinders and beakers, reads its own units (tests/worksheets-density.test.js)
// space-scale.js (science, Grades 6–9) has 23 kinds of question over three levels, carries NASA's planet table, stars and
// probes, rounds to stated decimal places or significant figures, and reads standard form and twelve units itself;
// tests/worksheets-space-scale.test.js holds it to 32 KB too.
SKILL_KB['space-scale.js'] = 32;
// energy.js (Grades 9–10) has sixteen kinds of question, each with its own picture (moving things, heights, pushes, Sankey
// diagrams and efficiency chains to scale, heating, falling, a roller coaster), and reads its own units;
// tests/worksheets-energy.test.js holds it to 36.8 KB, inside the 110 KB script budget
// of the online page.
SKILL_KB['energy.js'] = 37;
SKILL_KB['electricity.js'] = 28; // draws series and parallel circuits and rating plates, six kinds of question per level, reads its own units (tests/worksheets-electricity.test.js)
// quadratics.js (Grades 9–10) has eleven kinds of question (factorising, the formula, rearranging, completing the square,
// turning points, surds, the discriminant, four word problems), draws an area model and a parabola for each, and reads
// roots, surds with ±, coordinates and completed squares; tests/worksheets-quadratics.test.js holds it to 36 KB too.
SKILL_KB['quadratics.js'] = 36;
// forces.js (science, Grades 9–10) has seventeen kinds of question over three levels, draws force diagrams, velocity–time graphs
// and collisions to scale, and reads units and directions itself; tests/worksheets-forces.test.js holds it to 37 KB (37.7 kB) too.
SKILL_KB['forces.js'] = 37;
// trigonometry.js covers three topics (SOH CAH TOA with contexts, sine and cosine rules, bearings and the ambiguous case),
// each drawn to scale, and places every label of a bearings figure clear of the others (side lengths slide along their
// side, bearing labels move along their arc); tests/worksheets-trigonometry.test.js holds it to 34 KB.
SKILL_KB['trigonometry.js'] = 34;
// simultaneous-equations.js draws every graph to scale (lines, parabolas as exact Bézier pieces, circles, xy = k), reads
// exact answers (fractions and surds, one or two pairs in any order), forms equations from contexts, and builds the online
// x and y boxes; tests/worksheets-simultaneous-equations.test.js holds it to 32 KB too.
SKILL_KB['simultaneous-equations.js'] = 32;
// indices-and-logarithms.js (Grades 9–10) is three units in one (laws of indices, fractional indices, logarithms: 15
// question kinds), carries its own readers for terms like 1/(4x^6), log statements and expanded logs, and draws the
// factor tokens; tests/worksheets-indices-and-logarithms.test.js holds it to 37 KB too (the page's 110 KB JS budget leaves no more).
SKILL_KB['indices-and-logarithms.js'] = 37;
// recurring-decimals.js draws the bus stop with the remainder that comes back ringed, prime factor chips and the
// subtraction whose repeating tails cancel, and carries its own reader for recurring decimals typed as 0.1(6), 0.16̇ or
// 0.1666… and for proof lines like 90x = 25; tests/worksheets-recurring-decimals.test.js holds it to 21 KB too.
SKILL_KB['recurring-decimals.js'] = 21;
// punnett-squares.js (science, Grades 8–10) covers monohybrid, sex, sex-linked, codominant (roan cattle) and ABO crosses,
// draws Punnett squares and pedigree charts, carries nine real single-gene traits, and reads genotypes (Rr, XRY, IAi), lists
// of genotypes or blood groups, probabilities, ratios and counts; tests/worksheets-punnett-squares.test.js holds it to 38 KB.
SKILL_KB['punnett-squares.js'] = 38;
// percentage-change.js (Grades 7–9) has 13 question kinds over three levels (multipliers, reverse and successive changes,
// compound growth and depreciation with trial for the rate or the years) and exact BigInt powers for the rounding;
// tests/worksheets-percentage-change.test.js holds it to 26 KB too.
SKILL_KB['percentage-change.js'] = 26;
// proportion.js (Grades 8–10) has eleven kinds of question over three units (unitary method and best buys, inverse
// proportion and direct/inverse/neither from tables and graphs, y ∝ x² and 1/x²), draws every graph to scale, area models
// and best-buy bars, and reads formulas (y = 36/x^2), multipliers (÷ 9) and words; tests/worksheets-proportion.test.js
// holds it to 30 KB.
SKILL_KB['proportion.js'] = 30;
// moles.js (Grades 9–10) has 20 kinds of question (Mr, moles, particles, concentration, gas volumes, reacting masses, limiting
// reactant, yield, empirical formula), 21 balanced equations and the names of about 55 substances, draws balances, flasks and
// gas syringes, and reads units, standard form and formulae; tests/worksheets-moles.test.js holds it to 37 KB too.
SKILL_KB['moles.js'] = 37;
// waves.js (science, Grades 8–10) has seventeen kinds of question over three levels, draws graphs to scale, waves, sound as
// compressions, echoes, the electromagnetic spectrum, unit ladders and rays at true angles, and reads standard form and
// units itself; tests/worksheets-waves.test.js holds it to 37 KB (the page's 110 KB JS budget leaves no more).
SKILL_KB['waves.js'] = 37;
// light.js (science, Grades 6–10) has fourteen kinds of question over three levels, draws mirrors with true angles, two mirrors,
// refraction paths, filters, lenses and the spectrum, and reads words, letters and units; tests/worksheets-light.test.js holds it to 28 KB.
SKILL_KB['light.js'] = 28;
// transformations.js (Grades 7–9) has twelve kinds of question over five topics, draws every shape, mirror, centre, arrow and ray on a
// grid, and reads points, vectors, lines, scale factors and words; tests/worksheets-transformations.test.js holds it to 24 KB too.
SKILL_KB['transformations.js'] = 24;
// acids-and-alkalis.js (science, Grades 7–9) has nineteen kinds of question over five topics, draws pH scales, test tubes, pH curves and
// indicator bars, and reads names, formulas, lists of products and numbers; its own test holds it to 23 KB too.
SKILL_KB['acids-and-alkalis.js'] = 23;
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.js') && !['engine.js', 'signup.js'].includes(f))) {
  const n = fs.statSync(path.join(DIR, f)).size, kb = SKILL_KB[f] || 16;
  ok(n <= kb * 1024, `size: ${f} is ${n} bytes (budget ${kb} KB per skill, unminified)`);
}
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.some(s => s.includes(bad)), `privacy: the generator code uses ${bad}`);
// the online page may keep typed answers in this tab (sessionStorage, gone when the tab closes), in its own file, and the maker never loads it
const keepSrc = fs.readFileSync(path.join(DIR, '..', 'ws-keep.js'), 'utf8'), LAY = path.join(DIR, '..', '..', '..', 'layouts');
for (const bad of ['localStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!keepSrc.includes(bad), `privacy: ws-keep.js uses ${bad}`);
ok(!fs.readFileSync(path.join(LAY, 'worksheets', 'single.html'), 'utf8').includes('ws-keep'), 'privacy: the worksheet maker loads ws-keep.js');
ok(!fs.readFileSync(path.join(LAY, 'partials', 'worksheets', 'generator.html'), 'utf8').includes('ws-keep'), 'privacy: the shared generator partial loads ws-keep.js');

// Online marking and units (FUN-07): a bare number is accepted, a matching unit is accepted, a wrong or extra unit is not.
{
  require(path.join(DIR, 'units.js')); // online pages load it after engine.js; it guards skills registered before and after
  for (const f of ['pythagoras.js', 'percentages.js', 'circles.js', 'area-and-perimeter.js']) require(path.join(DIR, f));
  const U = L.unitsIn;
  ok(U('29 mm') === 'mm' && U('29') === '' && U('5m + 3') === 'm' && U('x + 5') === '', 'units: reads mm, a bare number and algebra');
  ok(U('113.1 m²cm²') === 'cm² m²' && U('€52 kg') === 'kg €', 'units: finds every unit typed');
  ok(['81 mm²', '81 mm^2', '81mm2', '81 sq mm', '81 mm squared', '81 square millimetres'].every(t => U(t) === 'mm²'), 'units: area spellings all read as mm²');
  ok(U('−5 °C') === U('−5 degrees') && U('40°') === '°', 'units: degree spellings match');
  const SWAP = { mm: 'm', cm: 'mm', m: 'cm', km: 'm', kg: 'g', g: 'kg', ml: 'l' };
  let seen = 0;
  for (const id of ['pythagoras', 'percentages', 'circles', 'area-and-perimeter']) for (const lv of L.LEVELS) for (let k = 0; k < 20; k++) {
    for (const q of L.sheet(L.skills[id], { seed: 'UNIT' + k, level: lv, n: 12 }).questions) {
      const a = (q.answerHtml || '').replace(/<[^>]+>/g, '').trim(), m = a.match(/^([£$€]?)(−?[\d.,]+)\s?(mm|cm|km|m|kg|g|ml)?(²)?$/);
      if (!m || !(m[1] || m[3]) || !q.check(a).correct) continue;
      seen++;
      const bare = m[2].replace(/,/g, '');
      ok(q.check(bare).correct, `units: bare number "${bare}" rejected for ${id} ${a}`);
      ok(q.check(a).correct, `units: printed answer "${a}" rejected for ${id}`);
      const wrong = m[3] ? m[1] + m[2] + ' ' + SWAP[m[3]] + (m[4] || '') : a + ' kg';
      const r = q.check(wrong);
      ok(!r.correct && r.kind === 'unit' && /unit/.test(r.feedback), `units: wrong unit "${wrong}" marked ${r.correct ? 'correct' : r.kind} for ${id} ${a}`);
      if (m[3] && m[4]) ok(!q.check(a + 'cm²').correct || m[3] === 'cm', `units: extra unit accepted for ${id} ${a}`);
    }
  }
  ok(seen > 500, `units: only ${seen} unit answers checked`);
}

console.log(`worksheets: ${perLevel.bronze} bronze, ${perLevel.silver} silver, ${perLevel.gold} gold questions verified at ${POINTS} points each; engine + skill ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
