// Expanding double brackets generator: every answer, every level, the grid and FOIL working, the answer checker.
// Verified INDEPENDENTLY of the engine and the skill: the printed question "(2x − 3)(3x + 4)" or "(x + 4)²" and the
// printed answer are evaluated at random points with code in this file, the printed answer must be fully simplified
// (one term per kind, none zero, highest power first), and every cell of the printed grid must be its row header
// times its column header, read back from the HTML.
// Run: node tests/worksheets-double-brackets.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'expanding-double-brackets.js'));
const SK = L.skills['expanding-double-brackets'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent helpers (no engine code) ──
function evalText(str, env) {                     // "(2x − 3)(3x + 4)", "(x + 4)²", "6x² − x − 12", "+5", "−2x"
  let s = str.replace(/−/g, '-').replace(/²/g, '^2').replace(/\s+/g, '');
  if (/[^0-9a-z+\-^()]/.test(s)) throw new Error('unexpected character in ' + str);
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*').replace(/([a-z)])(?=[0-9])/g, '$1*');
  s = s.replace(/(^|[(*])\+/g, '$1').replace(/([a-z])/g, 'E.$1').replace(/\^/g, '**');
  s = s.replace(/(^|[(*+\-])-(E\.[a-z]|\d+|\([^()]*\))\*\*(\d)/g, '$1-($2**$3)');
  return Function('E', '"use strict";return (' + s + ');')(env);
}
let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
function point() { const e = {}; for (const l of 'abcdefghijklmnopqrstuvwxyz') e[l] = Math.floor(rnd() * 23) - 11 || 13; return e; }
const strip = h => h.replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const terms = t => t.replace(/ ([+−]) /g, '|$1').split('|');
function key(term) {                              // "−6x²" -> {c: -6, k: "x2"}, "10mn" -> {c: 10, k: "mn"}
  const m = term.replace(/^\+/, '').match(/^(−?)(\d*)((?:[a-z]²?)*)$/);
  if (!m) throw new Error('cannot read term ' + term);
  const v = {}; for (const x of m[3].matchAll(/([a-z])(²?)/g)) v[x[1]] = (v[x[1]] || 0) + (x[2] ? 2 : 1);
  const k = Object.keys(v).sort().map(x => x + (v[x] > 1 ? v[x] : '')).join('');
  return { c: (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1), k, deg: Object.values(v).reduce((a, b) => a + b, 0), num: !!m[2] || !m[3] };
}
const shuffle = t => { const a = terms(t).map((x, i) => i || x[0] === '−' ? x : '+' + x); a.push(a.shift()); return a.join(' ').replace(/^\+/, '').replace(/([+−])(?=\S)/g, '$1 ').replace(/^− /, '−'); };
const ascii = t => t.replace(/−/g, '-').replace(/²/g, '^2').replace(/\s+/g, '');

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, N = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, sq: 0, neg: 0, dots: 0, coef: 0, two: 0, rev: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N && new Set(sh.questions.map(q => q.text)).size === N, `count: ${sh.code} has a repeat or the wrong count`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} = ${q.answerText}`;
        const m = q.text.match(/^\(([^()]+)\)(?:\(([^()]+)\)|²)$/);
        if (!ok(m, `shape: not two brackets or a square: ${tag}`)) continue;
        const A = m[1], B = m[2] || m[1], sq = !m[2];
        for (let k = 0; k < 5; k++) {
          const e = point(), want = evalText(A, e) * evalText(B, e);
          ok(evalText(q.text, e) === want, `question: the printed text is not (${A})(${B}): ${tag}`);
          ok(evalText(q.answerText, e) === want, `answer: the printed answer is wrong: ${tag}`);
        }
        // fully simplified: each kind of term once, none zero, highest power first, html says the same
        const ts = terms(q.answerText).map(key), ks = ts.map(t => t.k);
        ok(new Set(ks).size === ks.length && ts.every(t => t.c !== 0), `simplified: like terms left in the answer: ${tag}`);
        ok(ts.every((t, i) => !i || ts[i - 1].deg >= t.deg), `order: not highest power first: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText && strip(q.html) === q.text, `html: printed html differs from the text: ${tag}`);
        // the grid: every cell is its row header times its column header, F O I L in place, cells add up to the question
        const grid = q.steps.find(x => x.k === 'grid'), foil = q.steps.find(x => x.k === 'foil'), four = q.steps.find(x => x.k === 'four');
        if (!ok(grid && foil && four, `steps: grid, FOIL or the four products missing: ${tag}`)) continue;
        const rows = [...grid.html.matchAll(/<tr>(.*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[hd]([^>]*)>(.*?)<\/t[hd]>/g)].map(c => ({ cls: c[1], t: strip(c[2].replace(/<small>.*?<\/small>/, '')) })));
        ok(rows.length === 3 && rows.every(r => r.length === 3), `grid: not a 2 × 2 grid with headers: ${tag}`);
        const e = point(), cells = [];
        ok(Math.abs(evalText(rows[0][1].t, e) + evalText(rows[0][2].t, e) - evalText(B, e)) < 1e-9, `grid: column headers are not the second bracket: ${tag}`);
        ok(Math.abs(evalText(rows[1][0].t, e) + evalText(rows[2][0].t, e) - evalText(A, e)) < 1e-9, `grid: row headers are not the first bracket: ${tag}`);
        for (let i = 1; i <= 2; i++) for (let j = 1; j <= 2; j++) {
          const c = rows[i][j], v = evalText(c.t, e);
          ok(v === evalText(rows[i][0].t, e) * evalText(rows[0][j].t, e), `grid: cell ${c.t} is not ${rows[i][0].t} × ${rows[0][j].t}: ${tag}`);
          ok(c.cls.includes('wdb-' + 'FOIL'[2 * (i - 1) + (j - 1)]), `grid: FOIL colour in the wrong cell: ${tag}`);
          cells.push(c.t);
        }
        ok(Math.abs(cells.reduce((t, c) => t + evalText(c, e), 0) - evalText(q.text, e)) < 1e-9, `grid: the four cells do not add up to the question: ${tag}`);
        const fs4 = [...four.html.matchAll(/<span class="wdb-([FOIL])">(.*?)<\/span>(?= |<\/span>$)/g)];
        ok(fs4.map(x => x[1]).join('') === 'FOIL' && fs4.every((x, i) => evalText(strip(x[2]), e) === evalText(cells[i], e)), `four: the products line differs from the grid: ${tag}`);
        ok(['F', 'O', 'I', 'L'].every(k => foil.html.includes(`<path class="wdb-${k}"`)) && (foil.html.match(/class="wdb-t"/g) || []).length === 4, `foil: four arcs over four terms: ${tag}`);
        for (const c of q.steps.filter(x => x.k === 'collect')) ok(c.parts.reduce((a, b) => a + b, 0) === c.sum && (q.answer[c.key] || 0) === c.sum, `collect: like terms add up wrongly: ${tag}`);
        // the checker: right in any order and in typed form, the usual slips get a specific hint
        for (const a of [q.answerText, ascii(q.answerText), shuffle(q.answerText), ' ' + ascii(shuffle(q.answerText)) + ' ', '= ' + q.answerText])
          ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
        const unsimp = cells.map((c, i) => i ? (c[0] === '−' ? ' − ' + c.slice(1) : ' + ' + c) : c).join('');
        if (new Set(cells.map(c => key(c).k)).size < 4) { const r = q.check(unsimp); ok(!r.correct && r.kind === 'simplify', `reject: unsimplified "${unsimp}" not flagged: ${tag}`); }
        let r = q.check(q.text.replace('²', '^2')); ok(!r.correct && r.kind === 'form', `reject: the question itself is not flagged as not expanded: ${tag}`);
        const fl = [cells[0], cells[3]].map((c, i) => i ? (c[0] === '−' ? ' − ' + c.slice(1) : ' + ' + c) : c).join('');
        const flv = evalText(fl, e), ansv = evalText(q.answerText, e);
        if (flv !== ansv) { r = q.check(fl); ok(!r.correct && /four products/.test(r.feedback), `hint: firsts and lasts only "${fl}" (${strip(r.feedback || '')}): ${tag}`); }
        // one product with its sign flipped
        for (let i = 0; i < 4; i++) {
          const wrong = cells.map((c, j) => j === i ? (c[0] === '−' ? c.slice(1) : '−' + c) : c);
          const w = L.polyText((() => { const p = {}; for (const c of wrong) { const t = key(c); p[t.k] = (p[t.k] || 0) + t.c; if (!p[t.k]) delete p[t.k]; } return p; })());
          if (!w || evalText(w, e) === ansv) continue;
          r = q.check(w);
          ok(!r.correct && r.kind === 'wrong' && /Check the sign|come from|comes from|missed one/.test(strip(r.feedback)), `hint: sign slip in product ${'FOIL'[i]} "${w}" (${strip(r.feedback)}): ${tag}`);
        }
        for (const w of [q.answerText + ' + 1', ascii(q.answerText) + 'x']) { r = q.check(w); ok(!r.correct && r.feedback.length > 25 && !/^Not quite/.test(strip(r.feedback)), `hint: wrong "${w}" has no specific hint (${strip(r.feedback)}): ${tag}`); }
        // level rules
        const coefs = (A + ' ' + B).match(/\d+(?=[a-z])/g) || [], lets = new Set((A + B).match(/[a-z]/g));
        if (sq) st.sq++; if (/−/.test(A + B)) st.neg++; if (Object.keys(q.answer).length === 2 && !sq) st.dots++;
        if (coefs.length) st.coef++; if (lets.size > 1) st.two++; if (/^\d/.test(B) || /^\d/.test(A)) st.rev++;
        if (level === 'bronze') ok(!/−/.test(q.text) && !coefs.length && lets.size === 1, `bronze: (x + a)(x + b), all positive: ${tag}`);
        else if (level === 'silver') ok(/−/.test(q.text) && !coefs.length && lets.size === 1, `silver: a negative, x coefficient 1: ${tag}`);
        else ok(coefs.length || lets.size > 1 || /^\d/.test(B), `gold: a coefficient, two letters or (c − dx): ${tag}`);
        ok(Object.values(q.answer).every(c => Math.abs(c) <= 99), `numbers: a coefficient above 99: ${tag}`);
        for (const t of [A, B]) { const n = (t.match(/\d+/g) || ['1']).map(Number); ok(n.length < 2 || L.gcd(n[0], n[1]) === 1 || !/\d+[a-z]/.test(t), `bracket: (${t}) has a common factor: ${tag}`); }
      }
    }
  }
}
const pc = (l, k) => (100 * stats[l][k] / stats[l].n).toFixed(0) + '%';
ok(stats.bronze.sq / stats.bronze.n > 0.1, `bronze: squares in ${pc('bronze', 'sq')} (want > 10%)`);
ok(stats.silver.dots / stats.silver.n > 0.1 && stats.silver.sq / stats.silver.n > 0.1, `silver: difference of two squares ${pc('silver', 'dots')}, squares ${pc('silver', 'sq')} (want > 10% each)`);
ok(stats.gold.coef / stats.gold.n > 0.6 && stats.gold.two / stats.gold.n > 0.05 && stats.gold.sq / stats.gold.n > 0.1, `gold: coefficients ${pc('gold', 'coef')}, two letters ${pc('gold', 'two')}, squares ${pc('gold', 'sq')}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the brief's examples and the classic mistakes ──
const M = (c, x) => L.mono(c, x ? { [x]: 1 } : {});
const mk = (a, b, sq) => SK.make(sq ? { a, b: a, sq: 1 } : { a, b }, 'gold');
const hint = (q, a, re, msg) => { const r = q.check(a); ok(!r.correct && re.test(strip(r.feedback || '')), `hint: ${q.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
let q = mk([M(1, 'x'), M(3)], [M(1, 'x'), M(5)]);
ok(q.text === '(x + 3)(x + 5)' && q.answerText === 'x² + 8x + 15', `make: (x + 3)(x + 5) = x² + 8x + 15 (${q.answerText})`);
for (const a of ['x^2+8x+15', '15 + 8x + x^2', '8x + x² + 15', 'x*x + 8*x + 15', 'X^2 + 8X + 15']) ok(q.check(a).correct, `accept: (x + 3)(x + 5) accepts "${a}"`);
hint(q, 'x^2 + 15', /four products.*Outer.*Inner/, 'firsts and lasts only');
hint(q, 'y^2 + 8y + 15', /This question uses the letter x, not y/, 'the wrong letter');
hint(q, 'x^2 + 5x + 15', /missed one of the four products: Inner 3 × x = 3x/, 'an inner product missed');
hint(q, 'x^2 + 15x + 15', /x terms come from Outer x × 5 = 5x and Inner 3 × x = 3x\. Add them together: 8x/, 'multiplied 3 × 5 for the middle');
let r = q.check('x^2 + 5x + 3x + 15'); ok(!r.correct && r.kind === 'simplify', 'checker: x² + 5x + 3x + 15 is right but not simplified');
r = q.check('(x+3)(x+5)'); ok(!r.correct && r.kind === 'form', 'checker: the brackets themselves are not expanded');
q = mk([M(1, 'x'), M(4)], null, 1);
ok(q.text === '(x + 4)²' && q.answerText === 'x² + 8x + 16', `make: (x + 4)² = x² + 8x + 16 (${q.answerText})`);
ok(q.steps[0].k === 'note' && /means \(x \+ 4\)\(x \+ 4\)/.test(strip(L.stepHtml(q.steps[0]))), '(x + 4)² starts by writing it as (x + 4)(x + 4)');
hint(q, 'x^2 + 16', /Squaring a bracket is not squaring each term/, '(x + 4)² = x² + 16');
hint(q, 'x^2 + 4x + 16', /missed one of the four products/, 'only one middle term');
q = mk([M(1, 'x'), M(-5)], [M(1, 'x'), M(5)]);
ok(q.answerText === 'x² − 25' && q.steps.some(s => s.k === 'note' && /cancel out: this is the difference of two squares/.test(s.text)), `make: (x − 5)(x + 5) = x² − 25 with the cancelling note (${q.answerText})`);
hint(q, 'x^2 + 25', /Check the sign of this product: Last \(−5\) × 5 = −25\. A negative times a positive is negative/, 'x² + 25');
hint(q, 'x^2 - 10x - 25', /Check the sign of this product: Outer x × 5 = 5x/, 'x² − 10x − 25');
q = mk([M(2, 'x'), M(-3)], [M(3, 'x'), M(4)]);
ok(q.text === '(2x − 3)(3x + 4)' && q.answerText === '6x² − x − 12', `make: (2x − 3)(3x + 4) = 6x² − x − 12 (${q.answerText})`);
for (const a of ['6x^2 - x - 12', '-12 - x + 6x^2', '6x²−1x−12']) ok(q.check(a).correct, `accept: "${a}"`);
hint(q, '6x^2 + x - 12', /x terms come from Outer 2x × 4 = 8x and Inner \(−3\) × 3x = −9x\. Add them together: −x/, 'middle sign');
hint(q, '5x^2 - x - 12', /x2 terms|x² terms|comes from First 2x × 3x = 6x²/, '2x × 3x = 5x²');
hint(q, '6x^2 - 12', /four products/, 'firsts and lasts');
q = mk([M(2, 'x'), M(1)], [M(3), M(-1, 'x')]);
ok(q.answerText === '−2x² + 5x + 3', `make: (2x + 1)(3 − x) = −2x² + 5x + 3 (${q.answerText})`);
q = mk([M(1, 'x'), M(2, 'y')], [M(1, 'x'), M(-3, 'y')]);
ok(q.answerText === 'x² − xy − 6y²' && q.check('x^2 - xy - 6y^2').correct && q.check('x^2 - yx - 6y^2').correct, `make: (x + 2y)(x − 3y) = x² − xy − 6y² (${q.answerText})`);
q = mk([M(3, 'x'), M(-2)], null, 1);
ok(q.answerText === '9x² − 12x + 4', `make: (3x − 2)² = 9x² − 12x + 4 (${q.answerText})`);
hint(q, '9x^2 + 4', /Squaring a bracket is not squaring each term/, '(3x − 2)² = 9x² + 4');
hint(q, '9x^2 - 12x - 4', /Check the sign of this product: Last \(−2\) × \(−2\) = 4\. A negative times a negative is positive/, '−2 × −2');
for (const [a, re] of [['', /Type/], ['x^^2', /./], ['6x/2', /without dividing/], ['(x+3', /not closed/]]) { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789x+-^()² −y*'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = q.check(s); } catch (e) { res = null; }
  ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'expanding-double-brackets.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: expanding-double-brackets.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-double-brackets: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions checked at 5 random points each; ` +
  `bronze ${pc('bronze', 'sq')} squares; silver ${pc('silver', 'dots')} difference of two squares, ${pc('silver', 'sq')} squares; gold ${pc('gold', 'coef')} coefficients, ${pc('gold', 'two')} two letters; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
