// Solving equations generator: every answer substituted back into its equation, every level, the answer checker.
// Answers are verified INDEPENDENTLY of the skill's fraction code: the printed equation and the printed answer are
// parsed here into exact fractions, and the answer is substituted into both sides. Each balance move in the worked
// solution is recomputed here and must keep the answer a solution. Run: node tests/worksheets-equations.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'solving-equations.js'));
const SK = L.skills['solving-equations'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions and parsers ────────────────────────────────
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d, qz = a => a.n === 0;
function num(s) {                                 // "3", "3.25", "" (= 1)
  if (s === '') return Q(1);
  const [w, f = ''] = s.split('.');
  return Q(+(w + f), 10 ** f.length);
}
function parseSide(t) {                           // "5 − 2x", "x/3 + 2", "0.5n − 6" -> {a, b, letters}
  const s = t.replace(/−/g, '-').replace(/\s+/g, '');
  if (/[^0-9a-z.+\-/]/.test(s)) throw new Error('unexpected character in ' + t);
  let a = Q(0), b = Q(0); const letters = new Set();
  for (const term of s.match(/[+-]?[^+-]+/g)) {
    const m = term.match(/^([+-]?)(\d*(?:\.\d+)?)([a-z]?)(?:\/(\d+))?$/);
    if (!m) throw new Error('cannot read term ' + term + ' in ' + t);
    let c = num(m[2]); if (m[1] === '-') c = Q(-c.n, c.d); if (m[4]) c = qd(c, Q(+m[4]));
    if (m[3]) { letters.add(m[3]); a = qa(a, c); } else { if (m[2] === '') throw new Error('empty term'); b = qa(b, c); }
  }
  return { a, b, letters };
}
function parseEq(t) { const p = t.split(' = '); if (p.length !== 2) throw new Error('not one equals sign: ' + t); return { l: parseSide(p[0]), r: parseSide(p[1]) }; }
function parseAns(t) {                            // "x = −5", "x = 5/2", "x = 9.5"
  const m = t.replace(/−/g, '-').match(/^([a-z]) = (-?)(\d+(?:\.\d+)?)(?:\/(\d+))?$/);
  if (!m) throw new Error('cannot read answer ' + t);
  let v = num(m[3]); if (m[4]) v = qd(v, Q(+m[4])); if (m[2]) v = Q(-v.n, v.d);
  return { v: m[1], x: v };
}
const side = (s, x) => qa(qm(s.a, x), s.b);
const fq = f => Q(f[0], f[1]);                    // skill fraction [n, d] -> test fraction
function applyMove(e, m) {                        // the balance move, recomputed here
  const n = fq(m.n), f = s => {
    if (m.op === 'sub') return m.x ? { a: qs(s.a, n), b: s.b } : { a: s.a, b: qs(s.b, n) };
    if (m.op === 'add') return m.x ? { a: qa(s.a, n), b: s.b } : { a: s.a, b: qa(s.b, n) };
    if (m.op === 'mul') return { a: qm(s.a, n), b: qm(s.b, n) };
    return { a: qd(s.a, n), b: qd(s.b, n) };
  };
  return { l: f(e.l), r: f(e.r) };
}
const sameSide = (s, t) => qe(s.a, fq(t.a)) && qe(s.b, fq(t.b));
let seedR = 987654;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
const strip = h => h.replace(/<[^>]+>/g, '');

// ── 1. every answer, every level, many seeds: substitute back ─────────────
const SEEDS = 200, N = 30, perLevel = {}, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, neg: 0, frac: 0, both: 0, dec: 0, moves: {} };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let E, A;
        try { E = parseEq(q.text); A = parseAns(q.answerText); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        const x = A.x;
        // the answer makes both sides equal, exactly
        ok(qe(side(E.l, x), side(E.r, x)), `substitute: answer does not balance the equation: ${tag}`);
        // it is the only solution (the letter terms do not cancel)
        ok(!qe(E.l.a, E.r.a), `unique: letter terms cancel: ${tag}`);
        ok(A.v === q.v && [...E.l.letters, ...E.r.letters].every(v => v === q.v), `letter: answer letter differs from the equation: ${tag}`);
        ok(qe(fq(q.answer), x), `answer-data: stored answer differs from the printed one: ${tag}`);
        ok(strip(q.html).includes(q.text.split(' = ')[1].replace(/\/\d+/, '')), `html: printed html lacks the right side: ${tag}`);
        // worked solution: each move recomputed here, the answer stays a solution, the last line is the answer
        let cur = E; const moves = q.steps.filter(t => t.by);
        for (const t of moves) {
          const want = applyMove(cur, t.by);
          ok(sameSide(want.l, t.eq.l) && sameSide(want.r, t.eq.r), `steps: a balance move does not do the same to both sides: ${tag}`);
          ok(qe(side(want.l, x), side(want.r, x)), `steps: the answer stops being a solution after "${t.by.op}": ${tag}`);
          ok(!qz(t.by.n), `steps: a move by zero: ${tag}`);
          cur = want;
        }
        const end = qz(cur.l.a) ? { s: cur.r, o: cur.l } : { s: cur.l, o: cur.r };
        ok(qe(end.s.a, Q(1)) && qz(end.s.b) && qz(end.o.a) && qe(end.o.b, x), `steps: the last line is not ${q.v} = answer: ${tag}`);
        const ck = q.steps.find(t => t.f === 'ck');
        ok(ck && /Check:/.test(ck.html) && /✓/.test(ck.html), `steps: no substitution check line: ${tag}`);
        st.moves[moves.length] = (st.moves[moves.length] || 0) + 1;
        // the checker accepts the answer in the forms students write
        const val = q.answerText.split(' = ')[1], asc = val.replace(/−/g, '-');
        for (const a of [q.answerText, val, asc, `${q.v}=${asc}`, `${asc} = ${q.v}`, ` ${q.v} = ${asc} `])
          ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
        if (x.d > 1) {
          const sg = x.n < 0 ? '-' : '', w = Math.floor(Math.abs(x.n) / x.d), r = Math.abs(x.n) % x.d;
          ok(q.check(`${sg}${Math.abs(x.n)}/${x.d}`).correct, `accept: fraction form rejected: ${tag}`);
          if (w) ok(q.check(`${sg}${w} ${r}/${x.d}`).correct, `accept: mixed number ${sg}${w} ${r}/${x.d} rejected: ${tag}`);
          let d = x.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
          if (d === 1) ok(q.check(String(x.n / x.d)).correct, `accept: exact decimal ${x.n / x.d} rejected: ${tag}`);
          else {
            const rr = q.check((x.n / x.d).toFixed(2));
            ok(!rr.correct && rr.kind === 'round', `reject: rounded decimal ${(x.n / x.d).toFixed(2)} accepted or not flagged: ${tag}`);
          }
          ok(q.check(`${2 * x.n}/${2 * x.d}`).kind === 'simplify', `reject: unsimplified fraction not flagged: ${tag}`);
        }
        const wrong = [qa(x, Q(1)), qs(x, Q(1))]; if (!qz(x)) wrong.push(Q(-x.n, x.d));
        for (const w of wrong) {
          const t = w.d > 1 ? `${w.n}/${w.d}` : String(w.n), rr = q.check(t);
          ok(!rr.correct && rr.kind === 'wrong' && /Substitute to check/.test(rr.feedback), `reject: wrong value ${t} accepted or no substitution hint: ${tag}`);
        }
        // level rules
        const nums = (q.text.match(/\d+(?:\.\d+)?/g) || []).map(Number), dec = /\d\.\d/.test(q.text);
        const both = !qz(E.l.a) && !qz(E.r.a);
        ok(!qz(x) && nums.every(n => n <= 99), `numbers: zero answer or a number above 99: ${tag}`);
        ok(!/(^|[^\d.])1[a-z]|[^\d.]0[a-z]|\+ −|− −|\+ 0(?![.\d])|− 0(?![.\d])/.test(q.text), `tidy: 1x, 0x or a double sign in the printed equation: ${tag}`);
        if (x.n < 0) st.neg++; if (x.d > 1) st.frac++; if (both) st.both++; if (dec) st.dec++;
        if (level === 'bronze') {
          ok(moves.length === 1 && x.d === 1 && x.n > 0 && !/(^|= )−/.test(q.text) && !both && !dec, `bronze: one step, positive whole-number answer, no negatives: ${tag}`);
        } else if (level === 'silver') {
          ok(moves.length === 2 && x.d === 1 && !both && !dec, `silver: two steps, whole-number answer: ${tag}`);
        } else {
          ok(both || x.d > 1 || dec, `gold: letter on both sides, a fraction answer or decimals: ${tag}`);
          if (dec) { let d = x.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; ok(d === 1 && /\./.test(q.answerText) === (x.d > 1), `gold: decimal question has an exact decimal answer: ${tag}`); }
        }
      }
    }
  }
  perLevel[level] = st.n;
}
ok(stats.silver.neg / stats.silver.n > 0.15, `silver: negative answers are ${(100 * stats.silver.neg / stats.silver.n).toFixed(0)}% (want > 15%)`);
ok(stats.gold.both / stats.gold.n > 0.4, `gold: letter on both sides in ${(100 * stats.gold.both / stats.gold.n).toFixed(0)}% (want > 40%)`);
ok(stats.gold.frac / stats.gold.n > 0.12, `gold: fraction answers in ${(100 * stats.gold.frac / stats.gold.n).toFixed(0)}% (want > 12%)`);
ok(stats.gold.dec / stats.gold.n > 0.08 && stats.gold.dec / stats.gold.n < 0.35, `gold: decimals in ${(100 * stats.gold.dec / stats.gold.n).toFixed(0)}% (want a few)`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──────────────
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const same = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(same <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${same} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the checker: forms accepted, the usual mistakes get the specific hint ──
const F = SK.util.F;
function eq(l, r, v = 'x', D = 0) {                // eq([a, b, numberFirst], [a, b]) with numbers or [n, d]
  const S = s => ({ a: F(s[0]), b: F(s[1] || 0), o: s[2] ? 1 : 0 });
  return SK.make({ l: S(l), r: S(r), v, D }, 'gold');
}
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = eq([1, 7], [0, 12]);                            // x + 7 = 12
ok(q.text === 'x + 7 = 12' && q.answerText === 'x = 5', 'make: x + 7 = 12 gives x = 5');
for (const a of ['5', 'x = 5', 'x=5', '5 = x', ' X = 5 ', '+5', '5.0', '10/2'.replace('10/2', '5'), '=5', 'x = +5'])
  ok(q.check(a).correct, `checker-accept: x + 7 = 12 accepts "${a}"`);
hint(q, '19', /undo the \+ 7, subtract 7 from both sides/, 'added instead of subtracting');
hint(q, '19', /if x = 19, the left side is 19 \+ 7 = 26, not 12/, 'substitutes the wrong value');
ok(q.check('10/2').kind === 'simplify', 'checker: 10/2 for 5 asks to simplify');
for (const [a, re] of [['', /Type/], ['y = 5', /letter x/], ['5x', /value of x/], ['x = 5 = 5', /one equals/], ['five', /value of x|whole number/],
  ['5/0', /0 on the bottom/], ['0.333...', /exact/], ['x + 2 = 7', /letter on one side/], ['3 + 2', /whole number/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
q = eq([1, -4], [0, 9]);                            // x − 4 = 9
ok(q.answerText === 'x = 13', 'make: x − 4 = 9 gives 13');
hint(q, '5', /undo the − 4, add 4 to both sides/, 'subtracted instead of adding');
q = eq([3], [0, 21]);                               // 3x = 21
hint(q, '63', /3x means 3 × x\. To undo it, divide both sides by 3/, 'multiplied instead of dividing');
hint(q, '1/7', /Divide the number side by the coefficient/, 'divided the wrong way round');
q = eq([[1, 5]], [0, 6]);                           // x/5 = 6
ok(q.text === 'x/5 = 6' && q.answerText === 'x = 30', 'make: x/5 = 6 gives 30');
hint(q, '6/5', /x\/?5 means x ÷ 5\. To undo it, multiply both sides by 5/, 'divided instead of multiplying');
hint(q, '6', /6 is the value of x\/?5, not of x/, 'stopped one step early');
q = eq([3, 5], [0, 20]);                            // 3x + 5 = 20
for (const a of ['5', 'x=5', '5=x']) ok(q.check(a).correct, `checker-accept: 3x + 5 = 20 accepts "${a}"`);
hint(q, '15', /15 is the value of 3x, not of x\. One more step: divide both sides by 3/, 'stopped at 3x = 15');
hint(q, '25/3', /undo the \+ 5, subtract 5 from both sides/, 'added 5 instead of subtracting');
hint(q, '5/3', /divide every term/, 'divided only one term (20 ÷ 3 − 5)');
hint(q, '4', /if x = 4, the left side is 3 × 4 \+ 5 = 17, not 20/, 'the substitution line from the brief');
ok(/subtract 5 from both sides/.test(strip(q.steps[1].html)) && /divide both sides by 3/.test(strip(q.steps[2].html)), 'steps: 3x + 5 = 20 is solved by − 5 then ÷ 3');
ok(/3 × 5 \+ 5 = 20/.test(strip(q.steps[q.steps.length - 1].html)), 'steps: 3x + 5 = 20 ends with the check 3 × 5 + 5 = 20');
q = eq([-2, 5, 1], [0, 1]);                         // 5 − 2x = 1
ok(q.text === '5 − 2x = 1' && q.answerText === 'x = 2', 'make: 5 − 2x = 1 gives 2');
hint(q, '-2', /signs/, 'sign error with the negative coefficient');
ok(/divide both sides by −2/.test(strip(q.steps[2].html)) && /÷ \(−2\)/.test(strip(q.steps[2].html)), 'steps: 5 − 2x = 1 divides by −2, shown as ÷ (−2)');
q = eq([[1, 3], 2], [0, 9]);                        // x/3 + 2 = 9
ok(q.text === 'x/3 + 2 = 9' && q.answerText === 'x = 21', 'make: x/3 + 2 = 9 gives 21');
ok(/multiply both sides by 3/.test(strip(q.steps[2].html)), 'steps: x/3 = 7 is solved by × 3');
q = eq([5, 3], [2, 18]);                            // 5x + 3 = 2x + 18
ok(q.answerText === 'x = 5' && /subtract 2x from both sides/.test(strip(q.steps[1].html)), 'make: 5x + 3 = 2x + 18 gives 5, taking 2x off both sides first');
hint(q, '15/7', /letter term changes sign/, 'moved 2x without changing its sign');
hint(q, '7', /number changes sign/, 'moved the 3 without changing its sign');
hint(q, '4', /if x = 4, the left side is 23 but the right side is 26/, 'both sides substituted');
ok(/left 5 × 5 \+ 3 = 28, right 2 × 5 \+ 18 = 28/.test(strip(q.steps[q.steps.length - 1].html)), 'steps: both-sides check line');
q = eq([-3, 7, 1], [1, -5]);                        // 7 − 3x = x − 5
ok(q.text === '7 − 3x = x − 5' && q.answerText === 'x = 3' && /add 3x to both sides/.test(strip(q.steps[1].html)), 'make: 7 − 3x = x − 5 gives 3, adding 3x first');
q = eq([2, 1], [0, 6]);                             // 2x + 1 = 6
ok(q.answerText === 'x = 5/2', 'make: 2x + 1 = 6 gives x = 5/2');
for (const a of ['5/2', '2.5', '2 1/2', 'x = 2 1/2', 'x=5/2', '2½', '5 / 2', '2.50', '5/2 = x'])
  ok(q.check(a).correct, `checker-accept: 2x + 1 = 6 accepts "${a}"`);
for (const a of ['2', '3', '2.4', '1/2', '2 1/3']) ok(!q.check(a).correct, `checker-reject: 2x + 1 = 6 rejects "${a}"`);
ok(q.check('10/4').kind === 'simplify' && q.check('2 2/4').kind === 'simplify', 'checker: unsimplified 10/4 and 2 2/4 are flagged');
ok(/also written 2 1\/2 or 2\.5/.test(strip(q.steps.find(t => t.f === 'fin').html)), 'steps: 5/2 is also shown as 2 1/2 and 2.5');
q = eq([3], [0, 1]);                                // 3x = 1
ok(q.answerText === 'x = 1/3' && q.check('1/3').correct, 'make: 3x = 1 gives 1/3');
for (const a of ['0.33', '0.333', '.3', '0.3333333']) { r = q.check(a); ok(!r.correct && r.kind === 'round', `checker: rounded "${a}" for 1/3 is flagged as rounded`); }
q = eq([-4], [0, 10]);                              // −4x = 10
ok(q.answerText === 'x = −5/2' && q.check('-5/2').correct && q.check('-2 1/2').correct && q.check('−2.5').correct && q.check('5/-2'.replace('5/-2', '-5/2')).correct, 'checker: negative fractions −5/2, −2 1/2, −2.5');
q = eq([[1, 2], 3], [0, 7], 'n', 1);                // 0.5n + 3 = 7
ok(q.text === '0.5n + 3 = 7' && q.answerText === 'n = 8' && /multiply both sides by 2/.test(strip(q.steps[2].html)), 'make: 0.5n + 3 = 7 gives n = 8 (0.5n = 4, then × 2), decimals kept');
q = eq([2, [3, 2]], [0, [13, 2]], 'x', 1);           // 2x + 1.5 = 6.5
ok(q.text === '2x + 1.5 = 6.5' && q.answerText === 'x = 2.5' && q.check('5/2').correct && q.check('2.5').correct, 'make: 2x + 1.5 = 6.5 gives x = 2.5, also accepted as 5/2');
for (let i = 0; i < 4000; i++) {                    // fuzz: never throws, always answers
  const chars = '0123456789x=-+./ ½yab−'; let s = ''; const len = 1 + Math.floor(rnd() * 12);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = q.check(s); } catch (e) { res = null; }
  ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
}

// ── 4. every wrong whole-number answer near the right one gets a hint, never "Correct" ──
for (let s = 0; s < 40; s++) for (const level of L.LEVELS) {
  for (const qq of L.sheet(SK, { seed: L.newCode(), level, n: 12 }).questions) {
    const x = fq(qq.answer);
    for (let k = -3; k <= 3; k++) {
      const w = qa(Q(Math.round(x.n / x.d)), Q(k)); if (qe(w, x)) continue;
      const rr = qq.check(String(w.n));
      ok(!rr.correct && rr.feedback.length > 20, `hint-wide: ${qq.text}: "${w.n}" gets a hint`);
    }
  }
}

// ── 5. small, private, offline ────────────────────────────────────────────
const src = fs.readFileSync(path.join(DIR, 'solving-equations.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 14 * 1024, `size: solving-equations.js is ${bytes} bytes (budget 14 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-equations: ${perLevel.bronze} bronze, ${perLevel.silver} silver, ${perLevel.gold} gold questions substituted back exactly; ` +
  `silver ${(100 * stats.silver.neg / stats.silver.n).toFixed(0)}% negative answers; gold ${(100 * stats.gold.both / stats.gold.n).toFixed(0)}% both sides, ` +
  `${(100 * stats.gold.frac / stats.gold.n).toFixed(0)}% fraction answers, ${(100 * stats.gold.dec / stats.gold.n).toFixed(0)}% decimals; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
