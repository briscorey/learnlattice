// Substitution generator: every answer recomputed, every level, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("x² − 3x when x = −2",
// "C = 5(F − 32)/9 when F = 100") is parsed and evaluated here with exact fractions and compared with the printed
// answer; every line of the worked solution is parsed from its HTML and must still have the same value.
// Run: node tests/worksheets-substitution.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'substitution.js'));
const SK = L.skills['substitution'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions and an expression parser/evaluator for the printed text ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d === 0) throw new Error('divide by 0'); if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d;
function numQ(s) { const neg = s[0] === '-'; s = s.replace('-', ''); const [w, f = ''] = s.split('.'); const v = Q(+(w + f), 10 ** f.length); return neg ? Q(-v.n, v.d) : v; }
function evalText(t, env) {                      // + − × / ^ ² ³ ½ ( ) and side-by-side multiplication
  const s = t.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, ''); let i = 0;
  if (/[^0-9a-zA-Z.+\-×/^()½]/.test(s)) throw new Error('unexpected character in ' + t);
  function expr() {
    let v = term();
    while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const r = term(); v = o === '+' ? qa(v, r) : qs(v, r); }
    return v;
  }
  function term() {
    let v = power();
    for (;;) {
      if (s[i] === '×') { i++; v = qm(v, power()); }
      else if (s[i] === '/') { i++; v = qd(v, power()); }
      else if (s[i] && /[a-zA-Z(½]/.test(s[i])) v = qm(v, power());
      else return v;
    }
  }
  function power() {
    let b = atom();
    if (s[i] === '^') { i++; const e = +s[i++]; let p = Q(1); for (let k = 0; k < e; k++) p = qm(p, b); b = p; }
    return b;
  }
  function atom() {
    const c = s[i];
    if (c === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error('unclosed ( in ' + t); i++; return v; }
    if (c === '½') { i++; return Q(1, 2); }
    if (c === '-') { i++; const v = power(); return Q(-v.n, v.d); }
    if (/[a-zA-Z]/.test(c)) { i++; if (!env || !(c in env)) throw new Error('no value for ' + c + ' in ' + t); return env[c]; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) throw new Error('cannot read ' + t + ' at ' + i);
    i += m[0].length; return numQ(m[0]);
  }
  const v = expr(); if (i !== s.length) throw new Error('cannot read the end of ' + t); return v;
}
function parseQ(t) {                              // "[S = ]expr when a = 1, b = −2.5" -> {subject, expr, env}
  const [lhs, when] = t.split(' when '); const env = {};
  for (const p of when.split(', ')) { const m = p.replace(/−/g, '-').match(/^([a-zA-Z]) = (-?\d+(?:\.\d+)?)$/); if (!m) throw new Error('cannot read value ' + p); env[m[1]] = numQ(m[2]); }
  const m = lhs.match(/^([A-Za-z]) = (.+)$/);
  return { subject: m ? m[1] : null, expr: m ? m[2] : lhs, env };
}
function parseAns(t) {
  const m = t.replace(/−/g, '-').match(/^(?:([A-Za-z]) = )?(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/);
  if (!m) throw new Error('cannot read answer ' + t);
  let v = numQ(m[2]); if (m[3]) v = qd(v, Q(+m[3]));
  return { subject: m[1] || null, v };
}
const lineText = h => h.replace(/<span class="wsu-chip">.*?<\/span>/, '')
  .replace(/<span class="wsu-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '(($1)/($2))').replace(/<sup>(\d)<\/sup>/g, '^$1')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim().split('= ').pop();
const strip = h => h.replace(/<span class="wsu-fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '$1/$2').replace(/<sup>(\d)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
const fq = f => Q(f[0], f[1]);
const ORDER = { S: 0, B: 1, I: 2, M: 3, D: 3, A: 4 };
let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 200, N = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, neg: 0, pow: 0, dec: 0, frac: 0, formula: 0, lines: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P, A, want;
        try { P = parseQ(q.text); A = parseAns(q.answerText); want = evalText(P.expr, P.env); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        ok(qe(want, A.v), `value: the printed answer is not the value of the expression: ${tag}`);
        ok(qe(fq(q.answer), A.v), `answer-data: stored answer differs from the printed one: ${tag}`);
        ok(A.subject === P.subject, `subject: formula answers name the subject: ${tag}`);
        const letters = new Set((P.expr.match(/[a-zA-Z]/g) || []));
        ok([...letters].every(l => l in P.env) && Object.keys(P.env).every(l => letters.has(l)), `values: every letter has exactly one value: ${tag}`);
        { // the printed html shows the same expression (fraction bars and all) and the same values
          const hm = q.html.match(/<span class="wsu-ex">(.*)<\/span> <span class="wsu-when">(.*?)<\/span>/);
          let hv; try { hv = hm && evalText(lineText(hm[1]), P.env); } catch (e) { hv = null; }
          ok(hm && hv && qe(hv, want) && strip(hm[2]) === 'when ' + q.text.split(' when ')[1], `html: printed html differs from the question: ${tag}`);
        }
        // worked solution: substitution with brackets round negatives, then each line keeps the value, BIDMAS order
        const rows = q.steps.filter(t => t.k === 'su' && t.f !== 'fin');
        ok(rows.length >= 2, `steps: fewer than two lines: ${tag}`);
        const sub = rows[0].html;
        ok(/wsu-S/.test(sub) && /substitute/.test(sub), `steps: the first line is not the substitution: ${tag}`);
        for (const m of sub.matchAll(/(\(?)<b class="wsu-val">([^<]*)<\/b>(\)?)/g))
          ok(m[2][0] !== '−' || (m[1] === '(' && m[3] === ')'), `steps: a negative value is substituted without brackets: ${tag}`);
        ok((sub.match(/wsu-val/g) || []).length === (P.expr.match(/[a-zA-Z]/g) || []).length, `steps: not every letter is replaced by its value: ${tag}`);
        let prev = -1;
        for (const r of rows) {
          let v; try { v = evalText(lineText(r.html), {}); } catch (e) { ok(false, `steps: cannot read the line "${lineText(r.html)}" (${e.message}): ${tag}`); continue; }
          ok(qe(v, want), `steps: the line "${lineText(r.html)}" has a different value: ${tag}`);
          const stg = (r.html.match(/wsu-row wsu-(\w)/) || [])[1];
          if (stg !== 'B') { ok(ORDER[stg] >= prev, `steps: BIDMAS order broken (${stg} after ${prev}): ${tag}`); prev = ORDER[stg]; }
          st.lines++;
        }
        const last = lineText(rows[rows.length - 1].html);
        ok(/^-?[\d.]+$|^-?\(\(\d+\)\/\(\d+\)\)$/.test(last.replace(/−/g, '-')), `steps: the last line is not a single number (${last}): ${tag}`);
        const fin = q.steps.find(t => t.f === 'fin');
        ok(fin && strip(fin.html).includes(strip(q.answerHtml)), `steps: no final answer line: ${tag}`);
        // the checker accepts the value in the forms students write, rejects near misses with a hint
        const val = q.answerText.replace(/^[A-Za-z] = /, ''), asc = val.replace(/−/g, '-');
        const forms = [q.answerText, val, asc, ' ' + asc + ' '];
        if (P.subject) forms.push(`${P.subject} = ${asc}`, `${P.subject.toLowerCase()}=${asc}`);
        for (const a of forms) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
        const x = A.v;
        if (x.d > 1) {
          ok(q.check(`${x.n}/${x.d}`).correct, `accept: fraction form rejected: ${tag}`);
          let d = x.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
          if (d === 1) { st.dec++; ok(q.check(String(x.n / x.d)).correct, `accept: exact decimal rejected: ${tag}`); }
          else { st.frac++; const rr = q.check((x.n / x.d).toFixed(2)); ok(!rr.correct && rr.kind === 'round', `reject: rounded decimal not flagged: ${tag}`); }
          ok(q.check(`${2 * x.n}/${2 * x.d}`).kind === 'simplify', `reject: unsimplified fraction not flagged: ${tag}`);
        }
        for (const w of [qa(x, Q(1)), qs(x, Q(1)), Q(-x.n, x.d)]) {
          const t = w.d > 1 ? `${w.n}/${w.d}` : String(w.n), rr = q.check(t);
          ok(!rr.correct && rr.kind === 'wrong' && rr.feedback.length > 30, `reject: wrong value ${t} accepted or no hint: ${tag}`);
        }
        // level rules
        const vals = Object.values(P.env), negv = vals.some(v => v.n < 0), decv = vals.some(v => v.d > 1), pow = /[²³]/.test(P.expr);
        ok(Math.abs(x.n / x.d) <= 999 && x.n !== 0, `numbers: answer zero or above 999: ${tag}`);
        if (negv) st.neg++; if (pow) st.pow++; if (P.subject) st.formula++;
        if (level === 'bronze') ok(vals.every(v => v.n > 0 && v.d === 1) && x.d === 1 && x.n > 0 && !pow, `bronze: positive whole numbers, no powers: ${tag}`);
        else if (level === 'silver') ok(x.d === 1 && (negv || pow) && !decv, `silver: whole numbers with a negative or a power: ${tag}`);
        else ok(P.subject || decv || x.d > 1, `gold: a formula, decimals or a fraction answer: ${tag}`);
      }
    }
  }
}
ok(stats.silver.neg / stats.silver.n > 0.7, `silver: negative values in ${(100 * stats.silver.neg / stats.silver.n).toFixed(0)}% (want > 70%)`);
ok(stats.silver.pow / stats.silver.n > 0.3, `silver: powers in ${(100 * stats.silver.pow / stats.silver.n).toFixed(0)}% (want > 30%)`);
ok(stats.gold.formula / stats.gold.n > 0.4, `gold: formulas in ${(100 * stats.gold.formula / stats.gold.n).toFixed(0)}% (want > 40%)`);
ok((stats.gold.dec + stats.gold.frac) / stats.gold.n > 0.3, `gold: non-whole answers in ${(100 * (stats.gold.dec + stats.gold.frac) / stats.gold.n).toFixed(0)}% (want > 30%)`);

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

// ── 3. the brief's examples and the classic mistakes get the specific hint ──
const mk = (s, vals, f) => SK.make({ s, vals, f }, 'gold') || SK.make({ s, vals, f }, 'silver') || SK.make({ s, vals, f }, 'bronze');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const lines = qq => qq.steps.map(t => strip(t.html)).join(' | ');
q = mk('3x + 4', { x: 5 });
ok(q.text === '3x + 4 when x = 5' && q.answerText === '19', 'make: 3x + 4 when x = 5 is 19');
ok(/substitute= 3 × 5 \+ 4 \| M multiply= 15 \+ 4 \| A add and subtract= 19/.test(lines(q)), `steps: 3x + 4 (${lines(q)})`);
hint(q, '39', /3x is 3 × x, so with x = 5 it is 15, not 35/, 'read 3x as 35');
hint(q, '12', /multiply, not add/, 'read 3x as 3 + x');
q = mk('2a + b', { a: 3, b: 7 });
ok(q.text === '2a + b when a = 3, b = 7' && q.answerText === '13', 'make: 2a + b when a = 3, b = 7 is 13');
hint(q, '42', /\+ means add/, 'multiplied instead of adding');
q = mk('x^2 − 3x', { x: -2 });
ok(q.text === 'x² − 3x when x = −2' && q.answerText === '10', 'make: x² − 3x when x = −2 is 10');
ok(/= \(−2\)\^2 − 3 × \(−2\) \| I powers= 4 − 3 × \(−2\) \| M multiply= 4 − \(−6\) \| A add and subtract= 10/.test(lines(q)), `steps: x² − 3x (${lines(q)})`);
hint(q, '2', /\(−2\)² = \(−2\) × \(−2\) = 4.*not −2²/, '−2² = −4');
hint(q, '-2', /Subtracting a negative/, '4 − 6');
q = mk('5 − 2y', { y: -4 });
ok(q.text === '5 − 2y when y = −4' && q.answerText === '13', 'make: 5 − 2y when y = −4 is 13');
ok(/5 − 2 × \(−4\)/.test(lines(q)), 'steps: 5 − 2 × (−4)');
hint(q, '-3', /Subtracting a negative is the same as adding/, '5 − 8');
q = mk('2x^2', { x: -3 });
ok(q.answerText === '18', 'make: 2x² when x = −3 is 18');
hint(q, '36', /Only the letter is squared/, '(2x)²');
hint(q, '-18', /Squaring a negative number gives a positive/, '−3² = −9');
q = mk('(p + q)^2', { p: -5, q: 2 });              // the squared negative is the bracket's value, not p
ok(q.text === '(p + q)² when p = −5, q = 2' && q.answerText === '9', 'make: (p + q)² when p = −5, q = 2 is 9');
hint(q, '-9', /\(−3\)² = \(−3\) × \(−3\) = 9.*not −3²/, 'squared bracket with a negative value');
ok(!/−5/.test(strip(q.check('-9').feedback)), 'hint: (p + q)² hint does not talk about (−5)²');
q = mk('x^2 + y^2', { x: 3, y: -4 });
hint(q, '-7', /\(−4\)² = \(−4\) × \(−4\) = 16/, 'only the negative letter is squared as a negative');
q = mk('ab − 1', { a: -2, b: -4 });
hint(q, '-9', /negative times a negative is positive/, '−2 × −4 = −8');
q = mk('2 + 3x', { x: 4 });
hint(q, '20', /order of operations/, 'left to right');
q = mk('u + at', { u: 4, a: '2.5', t: 6 }, 'v');
ok(q.text === 'v = u + at when u = 4, a = 2.5, t = 6' && q.answerText === 'v = 19', 'make: v = u + at gives v = 19');
for (const a of ['19', 'v = 19', 'v=19', 'V = 19', '19.0']) ok(q.check(a).correct, `checker-accept: v = u + at accepts "${a}"`);
hint(q, '39', /order of operations \(BIDMAS\)/, '(u + a)t');
r = q.check('u = 19'); ok(!r.correct && r.kind === 'parse', 'checker: the wrong subject letter is a friendly parse message');
q = mk('½bh', { b: 5, h: 3 }, 'A');
ok(q.text === 'A = ½bh when b = 5, h = 3' && q.answerText === 'A = 7.5', 'make: A = ½bh gives 7.5');
ok(/½ × 5 × 3/.test(lines(q)) && /also written 15\/2 or 7 1\/2/.test(lines(q)), `steps: ½ × 5 × 3 = 7.5 (${lines(q)})`);
for (const a of ['7.5', '15/2', '7 1/2', 'A = 7.5', '7½']) ok(q.check(a).correct, `checker-accept: ½bh accepts "${a}"`);
hint(q, '15', /forget the ½/, 'forgot the half');
q = mk('(a + b)/c', { a: 3, b: 4, c: 3 });
ok(q.text === '(a + b)/c when a = 3, b = 4, c = 3' && q.answerText === '7/3', 'make: (a + b)/c gives 7/3');
for (const a of ['7/3', '2 1/3', '14/6'.replace('14/6', '7/3')]) ok(q.check(a).correct, `checker-accept: 7/3 accepts "${a}"`);
r = q.check('2.33'); ok(!r.correct && r.kind === 'round', 'checker: 2.33 for 7/3 is flagged as rounded');
hint(q, '13/3', /fraction line groups the whole top/, 'a + b/c');
q = mk('3x^2 − 2y', { x: '-1.5', y: 4 });
ok(q.text === '3x² − 2y when x = −1.5, y = 4' && q.answerText === '−1.25', 'make: 3x² − 2y when x = −1.5, y = 4 is −1.25');
ok(/3 × \(−1\.5\)\^2 − 2 × 4 \| I powers= 3 × 2\.25 − 2 × 4 \| M multiply= 6\.75 − 8 \| A add and subtract= −1\.25/.test(lines(q)), `steps: 3x² − 2y (${lines(q)})`);
hint(q, '-14.75', /Squaring a negative/, '−1.5² = −2.25');
hint(q, '12.25', /Only the letter is squared/, '(3x)²');
for (const a of ['-1.25', '−1.25', '-5/4', '-1 1/4']) ok(q.check(a).correct, `checker-accept: −1.25 accepts "${a}"`);
q = mk('5(F − 32)/9', { F: 100 }, 'C');
ok(q.answerText === 'C = 340/9' && q.check('37 7/9').correct, 'make: C = 5(F − 32)/9 when F = 100 is 340/9 = 37 7/9');
q = mk('3x + 4', { x: 5 });
for (const [a, re] of [['', /Type/], ['x = 19', /just the value/], ['3 × 5 + 4', /whole number|single number/], ['19/0', /0 on the bottom/], ['6.333...', /exact/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
r = q.check('17'); ok(!r.correct && /BIDMAS/.test(r.feedback) && /3 × 5 \+ 4/.test(strip(r.feedback)), 'checker: a wrong value with no known slip shows the substitution line');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789x=-+./ ½()vab−'; let s = ''; const len = 1 + Math.floor(rnd() * 12);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = q.check(s); } catch (e) { res = null; }
  ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
}

// ── 4. every wrong whole number near the answer gets a hint, never "Correct" ──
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

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'substitution.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: substitution.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

const pc = (l, k) => (100 * stats[l][k] / stats[l].n).toFixed(0) + '%';
console.log(`worksheets-substitution: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.lines + stats.silver.lines + stats.gold.lines} worked lines re-evaluated; silver ${pc('silver', 'neg')} negative values, ${pc('silver', 'pow')} powers; ` +
  `gold ${pc('gold', 'formula')} formulas, ${pc('gold', 'dec')} decimal and ${pc('gold', 'frac')} fraction answers; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
