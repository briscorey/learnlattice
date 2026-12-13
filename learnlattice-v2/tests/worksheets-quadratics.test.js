// Quadratic equations generator: every answer, every level, the area model, the plots, the answer checker.
// Verified INDEPENDENTLY of the engine and the skill: the printed equation ("x(x + 3) = 10", "2x² + 5x − 3 = 0") is
// evaluated with code in this file, its a, b and c are read back from three values, and the roots are found here with
// the discriminant; the printed answer ("x = −5/2 or x = 1/3", "x = −3 ± 2√3", "x = 0.62 or x = −1.62",
// "(x + 3)² − 4", "(−5/2, −21/4)") is read back and compared. Word problems are re-solved from the numbers in the text.
// Every cell of every printed area model must be its row header times its column header, and the cells must add up
// to the quadratic.
// Run: node tests/worksheets-quadratics.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'quadratics.js'));
const SK = L.skills.quadratics;

let pass = 0, fail = 0;
const fails = {};
const DISC = [0, 0, 0];   // discriminant questions by number of roots
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent helpers (no engine or skill code) ──
function evalText(str, x) {                      // "x(x + 3)", "(x + 2)(x − 1)", "2x² + 5x − 3", "−4x + 45", "5/2"
  let s = str.replace(/−/g, '-').replace(/²/g, '^2').replace(/\s+/g, '');
  if (/[^0-9a-z+\-^()/.]/.test(s)) throw new Error('unexpected character in ' + str);
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*').replace(/([a-z)])(?=[0-9])/g, '$1*');
  s = s.replace(/[a-z]/g, 'X').replace(/\^/g, '**');
  s = s.replace(/(^|[(*+\-])-(X|\d+|\([^()]*\))\*\*(\d)/g, '$1-($2**$3)');
  return Function('X', '"use strict";return (' + s + ');')(x);
}
function coeffs(lhs, rhs) {                       // a, b, c of lhs − rhs, and a check that it is a quadratic
  const f = x => evalText(lhs, x) - evalText(rhs, x), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2;
  const quad = [2, -3, 5, 0.5].every(x => Math.abs(f(x) - (a * x * x + b * x + c)) < 1e-7);
  return { a, b, c, quad };
}
function roots(a, b, c) { const D = b * b - 4 * a * c; if (D < 0) return []; return [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].sort((p, q) => p - q); }
const val = t => evalText(t.replace(/^\s*[a-z]+\s*=\s*/, ''), 0);
function answerVals(t) {                          // "x = 2 or x = −5", "x = −3 ± 2√3", "15 and 16", "t = 4.42 s"
  t = t.replace(/\s(cm|s)$/, '');
  const m = t.match(/^[a-z]+ = (.+?) ± (\d*)√(\d+)$/);
  if (m) { const p = evalText(m[1], 0), s = (m[2] ? +m[2] : 1) * Math.sqrt(+m[3]); return { v: [p - s, p + s], surd: [+m[2] || 1, +m[3]] }; }
  return { v: t.split(/ or | and /).map(val) };
}
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const r2 = x => (Math.round(x * 100) / 100).toFixed(2).replace('-', '−');
const strip = h => h.replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const squareFree = m => { for (let i = 2; i * i <= m; i++) if (m % (i * i) === 0) return false; return true; };
function term(t) {                                // "2x²", "x", "+3", "−5", "−x" -> {c, d}
  const m = t.replace(/^\+/, '').match(/^(−?)(\d*)(x|n|t)?(²)?$/);
  if (!m) throw new Error('cannot read term ' + t);
  return { c: (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1), d: m[3] ? (m[4] ? 2 : 1) : 0 };
}
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every question, every level, many seeds ──
const SEEDS = 150, N = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = {};
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N && new Set(sh.questions.map(q => q.text)).size === N, `count: ${sh.code} has a repeat or the wrong count`);
      for (const q of sh.questions) {
        st[q.k] = (st[q.k] || 0) + 1;
        const tag = `${level} ${sh.code} Q${q.num} [${q.k}] ${q.text} => ${q.answerText}`;
        const all = q.text + q.html + q.answerText + q.answerHtml + q.steps.map(x => L.stepHtml(x)).join('');
        ok(!/NaN|undefined|Infinity|null|−0(?![.\d/])|-0(?![.\d])|\+ −|− −|\+ \+/.test(all.replace(/<[^>]+>/g, ' ')), `clean: NaN, undefined, −0 or a double sign: ${tag}`);
        ok(/\d/.test(q.answerText), `answer: no answer: ${tag}`);
        ok(q.check(q.answerText).correct, `self: the printed answer is not accepted (${q.check(q.answerText).feedback}): ${tag}`);
        ok(q.steps.some(x => x.f === 'fin'), `steps: no final row: ${tag}`);
        const plots = q.steps.map(x => L.stepHtml(x)).join('').match(/<svg class="wqd-plot"[\s\S]*?<\/svg>/g) || [];
        ok(plots.length === 1 && !/NaN|Infinity/.test(plots[0]) && /class="wqd-cv"/.test(plots[0]), `plot: worked solution needs one clean parabola: ${tag}`);
        if (['fac', 'rr', 'sq', 'form', 'ctss'].includes(q.k)) {
          const eq = q.text.split(': ')[1].replace(/ \((2 d\.p\.|exact answers)\)$/, ''), sides = eq.split(' = ');
          if (!ok(sides.length === 2, `shape: not one equation: ${tag}`)) continue;
          const { a, b, c, quad } = coeffs(sides[0], sides[1]), rs = roots(a, b, c), A = answerVals(q.answerText);
          ok(quad && a !== 0, `equation: not a quadratic: ${tag}`);
          ok(rs.length === 2 && !near(rs[0], rs[1]), `roots: should have two different real roots: ${tag}`);
          const got = A.v.slice().sort((p, q) => p - q);
          if (/2 d\.p\./.test(q.text)) {
            ok(got.length === 2 && q.answerText === `x = ${r2(rs[0])} or x = ${r2(rs[1])}`, `answer: 2 d.p. answer is wrong (want ${r2(rs[0])}, ${r2(rs[1])}): ${tag}`);
            ok(rs.every(r => Math.abs(r * 100 - Math.floor(r * 100) - 0.5) > 0.01), `rounding: a root sits on a rounding boundary: ${tag}`);
          } else {
            ok(got.length === 2 && near(got[0], rs[0]) && near(got[1], rs[1]), `answer: exact roots wrong (want ${rs}): ${tag}`);
            ok(Number.isInteger(Math.round(b * 1e9) / 1e9) && Number.isInteger(a) && Number.isInteger(c), `numbers: non-integer coefficients: ${tag}`);
          }
          if (level === 'bronze') ok(got.every(Number.isInteger) && Math.abs(a) <= 5, `bronze: roots must be integers: ${tag}`);
          if (q.k === 'ctss') ok(A.surd && squareFree(A.surd[1]) && A.surd[1] > 1, `surd: not in simplest surd form: ${tag}`);
          if (q.k === 'form') ok(/D\.p\.|2 d\.p\./i.test(q.text) !== Number.isInteger(Math.sqrt(b * b - 4 * a * c)), `formula: exact iff b² − 4ac is square: ${tag}`);
          // the area model: cells are row × column, and add up to the quadratic
          if (q.k === 'fac' || q.k === 'rr') {
            const grid = q.steps.map(x => L.stepHtml(x)).join('').match(/<table class="wqd-grid"[\s\S]*?<\/table>/);
            if (!ok(grid, `grid: no area model: ${tag}`)) continue;
            const rows = [...grid[0].matchAll(/<tr>(.*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g)].map(c => strip(c[1])));
            let sum = [0, 0, 0];
            for (let i = 1; i < rows.length; i++) for (let j = 1; j < rows[0].length; j++) {
              const R = term(rows[i][0]), C = term(rows[0][j]), X = term(rows[i][j]);
              ok(X.c === R.c * C.c && X.d === R.d + C.d, `grid: cell ${rows[i][j]} is not ${rows[i][0]} × ${rows[0][j]}: ${tag}`);
              sum[X.d] += X.c;
            }
            const k = q.k === 'rr' ? coeffs(sides[0], sides[1]) : { a, b, c };
            ok(sum[2] === k.a && sum[1] === k.b && sum[0] === k.c, `grid: the cells do not add up to the quadratic: ${tag}`);
          }
        } else if (q.k === 'ctsf') {
          const m = q.text.match(/^Write (.+) in the form \(x \+ p\)² \+ q$/);
          if (!ok(m, `shape: ${tag}`)) continue;
          ok(/^\(x [+−] \d+\)² [+−] \d+$/.test(q.answerText), `form: answer is not (x + p)² + q: ${tag}`);
          ok([-3, 0, 1, 2.5, 7].every(x => near(evalText(q.answerText, x), evalText(m[1], x))), `form: (x + p)² + q is not equal to the expression: ${tag}`);
        } else if (q.k === 'tp') {
          const m = q.text.match(/^Find the turning point of y = (.+) by completing the square$/), { a, b, c } = coeffs(m[1], '0');
          const [x, y] = q.answerText.slice(1, -1).split(', ').map(t => evalText(t, 0)), h = -b / (2 * a);
          ok(near(x, h) && near(y, a * h * h + b * h + c), `turning point: wrong (want ${h}, ${a * h * h + b * h + c}): ${tag}`);
          ok(q.steps.some(s => /(minimum|maximum) turning point/.test(L.stepHtml(s))) && (a > 0) === /minimum/.test(q.answerHtml), `turning point: min/max wrong: ${tag}`);
        } else if (q.k === 'disc') {
          const m = q.text.match(/^How many real roots does (.+) = 0 have\?$/), { a, b, c } = coeffs(m[1], '0'), D = b * b - 4 * a * c;
          ok(+q.answerText[0] === (D > 0 ? 2 : D === 0 ? 1 : 0) && q.answerText.includes('= ' + String(D).replace('-', '−')), `discriminant: wrong count or value (${D}): ${tag}`);
          DISC[D > 0 ? 2 : D === 0 ? 1 : 0]++;
        } else {
          const n = (q.text.match(/\d+/g) || []).map(Number), dp = /2 decimal places/.test(q.text), A = answerVals(q.answerText).v;
          let want;
          if (q.k === 'area') want = roots(1, n[0], -n[1]).filter(x => x > 0);
          else if (q.k === 'tri') want = roots(2, 2 * n[0], n[0] * n[0] - n[1] * n[1]).filter(x => x > 0);
          else if (q.k === 'proj') want = roots(-5, n[2], n[1]).filter(x => x > 0);
          else if (q.k === 'con') {
            const even = /even/.test(q.text), sq = /squares/.test(q.text), [p, r] = A;
            ok(p > 0 && r === p + (even ? 2 : 1) && (sq ? p * p + r * r : p * r) === n[n.length - 1] && (!even || p % 2 === 0), `consecutive: wrong integers: ${tag}`);
            continue;
          }
          ok(want.length === 1, `word: should have exactly one valid root: ${tag}`);
          ok(A.length === 1 && (dp ? r2(want[0]) === r2(A[0]) && /\.\d\d /.test(q.answerText + ' ') : near(A[0], want[0])), `word: wrong answer (want ${want}): ${tag}`);
          ok(q.steps.some(s => /reject/.test(L.stepHtml(s))) && /wqd-rj/.test(q.steps.map(x => L.stepHtml(x)).join('')), `word: the invalid root is not rejected and crossed out: ${tag}`);
        }
      }
    }
  }
}

// ── 2. the checker ──
const mk = z => SK.make(z, 'gold');
let q = mk({ k: 'fac', f1: [1, 3], f2: [1, -5] }), r;
ok(q.text === 'Solve by factorising: x² − 2x − 15 = 0' && q.answerText === 'x = −3 or x = 5', `make: x² − 2x − 15 = 0 (${q.answerText})`);
for (const a of ['x = -3 or x = 5', '5, -3', 'x=5 and x=-3', '−3; 5', 'x = 5 or -3']) ok(q.check(a).correct, `accept: "${a}"`);
r = q.check('x = 5'); ok(!r.correct && /one solution/.test(r.feedback), `one root: ${r.feedback}`);
r = q.check('x = 3 or x = -5'); ok(!r.correct && /signs/.test(r.feedback), `signs: ${r.feedback}`);
r = q.check('x = 2 or x = 7'); ok(!r.correct && r.kind === 'wrong', `wrong: ${r.feedback}`);
q = mk({ k: 'fac', f1: [2, -1], f2: [3, 1] });
ok(q.text === 'Solve by factorising: 6x² − x − 1 = 0' && q.answerText === 'x = −1/3 or x = 1/2', `make: 6x² − x − 1 = 0 (${q.answerText})`);
ok(q.check('x = 1/2 or x = -1/3').correct && q.check('0.5, -1/3').correct, 'accept fractions and exact decimals');
r = q.check('0.5, -0.33'); ok(!r.correct && r.kind === 'round', `exact wanted: ${r.feedback}`);
q = mk({ k: 'fac', f1: [1, 0], f2: [1, -7] });
r = q.check('x = 7'); ok(!r.correct && /divide by/.test(r.feedback), `x = 0 lost: ${r.feedback}`);
q = mk({ k: 'sq', a: 3, r: 4 });
ok(q.text === 'Solve: 3x² = 48' && q.answerText === 'x = −4 or x = 4', `make: 3x² = 48 (${q.answerText})`);
ok(q.check('+-4').correct && q.check('x = ±4').correct, 'accept ±4');
r = q.check('4'); ok(!r.correct && /two values/.test(r.feedback), `± forgotten: ${r.feedback}`);
r = q.check('16'); ok(!r.correct && /square root/.test(r.feedback), `x² not x: ${r.feedback}`);
q = mk({ k: 'form', a: 2, b: 3, c: -4 });
ok(q.text === 'Use the quadratic formula: 2x² + 3x − 4 = 0 (2 d.p.)' && q.answerText === 'x = −2.35 or x = 0.85', `make: formula (${q.answerText})`);
for (const a of ['0.85, -2.35', 'x = -2.351 or x = 0.851', '(-3 + sqrt41)/4, (-3 - sqrt41)/4', '(-3 +- √41)/4']) ok(q.check(a).correct, `accept: "${a}"`);
r = q.check('0.9, -2.4'); ok(!r.correct && r.kind === 'round', `1 d.p.: ${r.feedback}`);
r = q.check('x = 2.35 or x = -0.85'); ok(!r.correct && /sign of/.test(r.feedback), `sign of b: ${r.feedback}`);
r = q.check('1.70, -4.70'); ok(!r.correct && /not by 2/.test(r.feedback), `divide by 2a: ${r.feedback}`);
q = mk({ k: 'form', a: 2, b: 7, c: -4 });
ok(q.text === 'Use the quadratic formula: 2x² + 7x − 4 = 0' && q.answerText === 'x = −4 or x = 1/2', `make: exact formula (${q.answerText})`);
q = mk({ k: 'rr', f1: [1, -2], f2: [1, 5], s: 0 });
ok(q.text === 'Rearrange, then solve: x(x + 3) = 10' && q.answerText === 'x = −5 or x = 2', `make: x(x + 3) = 10 (${q.answerText})`);
q = mk({ k: 'ctsf', b: 6, c: 5 });
ok(q.answerText === '(x + 3)² − 4', `make: x² + 6x + 5 (${q.answerText})`);
ok(q.check('(x+3)^2-4').correct && q.check('(x + 3)² − 4').correct, 'accept (x+3)^2-4');
r = q.check('x^2+6x+5'); ok(!r.correct && r.kind === 'form', `form: ${r.feedback}`);
r = q.check('(x+3)^2+5'); ok(!r.correct && /bracket is right/.test(r.feedback), `q wrong: ${r.feedback}`);
r = q.check('(x+6)^2-31'); ok(!r.correct && /Halve/.test(r.feedback), `not halved: ${r.feedback}`);
q = mk({ k: 'tp', a: 1, b: 5, c: 1 });
ok(q.answerText === '(−5/2, −21/4)', `make: turning point (${q.answerText})`);
ok(q.check('(-5/2, -21/4)').correct && q.check('(-2.5, -5.25)').correct && q.check('-2.5, -21/4').correct, 'accept the turning point');
r = q.check('(5/2, -21/4)'); ok(!r.correct && /sign/.test(r.feedback), `tp sign: ${r.feedback}`);
r = q.check('(-21/4, -5/2)'); ok(!r.correct && /order/.test(r.feedback), `tp order: ${r.feedback}`);
q = mk({ k: 'tp', a: -2, b: 8, c: 3 });
ok(q.answerText === '(2, 11)' && /maximum/.test(q.answerHtml), `make: maximum (${q.answerText})`);
q = mk({ k: 'ctss', m: 3, c: -3 });
ok(q.answerText === 'x = −3 ± 2√3', `make: ctss surd (${q.answerText})`);
for (const a of ['-3 +- 2sqrt3', 'x = -3 ± 2√3', '-3+2√3, -3-2√3', '-3 + 2 sqrt(3) or -3 - 2sqrt(3)']) ok(q.check(a).correct, `accept: "${a}"`);
r = q.check('-3 +- sqrt12'); ok(!r.correct && r.kind === 'simplify', `simplify surd: ${r.feedback}`);
r = q.check('0.46, -6.46'); ok(!r.correct && r.kind === 'round', `exact wanted: ${r.feedback}`);
r = q.check('3 +- 2sqrt3'); ok(!r.correct && /sign/.test(r.feedback), `ctss sign: ${r.feedback}`);
// repeated roots are about 1 in 6 of the discriminant questions (not 1 in 3), so a sheet rarely gets several
{ const n = DISC[0] + DISC[1] + DISC[2]; ok(DISC[1] / n > 0.1 && DISC[1] / n < 0.24 && DISC[0] / n > 0.18 && DISC[2] / n > 0.4, `discriminant: mix of 0, 1 and 2 roots ${JSON.stringify(DISC)}`); }
q = mk({ k: 'disc', a: 2, b: -3, c: 5 });
ok(q.answerText === '0 (b² − 4ac = −31 < 0)', `make: disc (${q.answerText})`);
ok(q.check('0').correct && q.check('none').correct && q.check('no real roots').correct, 'accept no real roots');
r = q.check('2'); ok(!r.correct && /Negative: 0/.test(r.feedback), `disc wrong: ${r.feedback}`);
q = mk({ k: 'area', d: 3, A: 40 });
ok(q.answerText === 'width = 5 cm', `make: area (${q.answerText})`);
ok(q.check('5').correct && q.check('5 cm').correct && q.check('x = 5').correct && q.check('width = 5cm').correct, 'accept 5 cm');
r = q.check('x = 5 or x = -8'); ok(!r.correct && /Reject/.test(r.feedback), `reject: ${r.feedback}`);
q = mk({ k: 'con', n: 11, g: 1 });
ok(q.answerText === '11 and 12' && q.check('12, 11').correct, `make: consecutive (${q.answerText})`);
r = q.check('-12 and -11'); ok(!r.correct && /positive/.test(r.feedback), `consecutive negative: ${r.feedback}`);
q = mk({ k: 'proj', h0: 20, u: 15 });
ok(/h = 20 \+ 15t − 5t²/.test(q.text) && q.answerText === 't = 4 s' && q.check('4 seconds').correct, `make: projectile (${q.answerText})`);
r = q.check('t = 4 or t = -1'); ok(!r.correct && /negative/.test(r.feedback), `projectile reject: ${r.feedback}`);
q = mk({ k: 'tri', t: [5, 12, 13] });
ok(q.answerText === 'x = 5 cm', `make: triangle (${q.answerText})`);
for (const [a, re] of [['', /Type/], ['x = ', /stops|Type/], ['(2', /not closed/], ['x = y', /value/]]) { r = mk({ k: 'fac', f1: [1, 3], f2: [1, -5] }).check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
const QS = [mk({ k: 'fac', f1: [1, 3], f2: [1, -5] }), mk({ k: 'ctsf', b: 6, c: 5 }), mk({ k: 'tp', a: 1, b: 5, c: 1 }), mk({ k: 'disc', a: 2, b: -3, c: 5 }), mk({ k: 'ctss', m: 3, c: -3 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789x+-^()² −√,./=±srqt'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of QS) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 3. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'quadratics.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 36 * 1024, `size: quadratics.js is ${bytes} bytes (budget 36 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

const fmt = o => Object.keys(o).map(k => k + ' ' + o[k]).join(', ');
console.log(`worksheets-quadratics: bronze ${fmt(stats.bronze)}; silver ${fmt(stats.silver)}; gold ${fmt(stats.gold)}; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
