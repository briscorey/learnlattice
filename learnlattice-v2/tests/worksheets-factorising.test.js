// Worksheet generator #2, factorising (common factor): every answer, every level, the factorised-form checker.
// Verified INDEPENDENTLY of the engine: the printed question and the printed answer are evaluated at random
// points with code in this file, and the factor taken out is compared with an HCF worked out here from the
// printed question text. Run: node tests/worksheets-factorising.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'factorising.js'));
const SK = L.skills.factorising;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent helpers (no engine code) ──────────────────────────────────
function evalText(str, env) {                     // "3x(x² + 2x − 3)", "−4x − 10"
  let s = str.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '');
  if (/[^0-9a-z+\-^()*]/.test(s)) throw new Error('unexpected character in ' + str);
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*').replace(/([a-z)])(?=[0-9])/g, '$1*');
  s = s.replace(/([a-z])/g, 'E.$1').replace(/\^/g, '**');
  s = s.replace(/(^|[(*+\-])-(E\.[a-z]|\d+)\*\*(\d)/g, '$1-($2**$3)');
  return Function('E', '"use strict";return (' + s + ');')(env);
}
let seedR = 98765;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
function point() { const e = {}; for (const l of 'abcdefghijklmnopqrstuvwxyz') e[l] = Math.floor(rnd() * 23) - 11 || 13; return e; }
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
// "12xy − 18x" -> [{c:12, v:{x:1,y:1}}, {c:-18, v:{x:1}}]
function termsOf(text) {
  return text.replace(/^−/, '-').replace(/ − /g, ' -').replace(/ \+ /g, ' ').split(' ').map(t => {
    const m = t.match(/^(-?)(\d*)((?:[a-z][²³]?)*)$/);
    if (!m) throw new Error('cannot read term ' + t + ' in ' + text);
    const v = {};
    for (const x of m[3].matchAll(/([a-z])([²³]?)/g)) v[x[1]] = x[2] === '²' ? 2 : x[2] === '³' ? 3 : 1;
    return { c: (m[1] ? -1 : 1) * (m[2] === '' ? 1 : +m[2]), v };
  });
}
function hcfOf(ts) {                              // {c, v}: positive number, lowest power of each letter in every term
  const c = ts.reduce((g, t) => gcd(g, t.c), 0), v = {};
  for (const x of Object.keys(ts[0].v)) { const lo = Math.min(...ts.map(t => t.v[x] || 0)); if (lo) v[x] = lo; }
  return { c, v };
}
const vtext = v => Object.keys(v).sort().map(x => x + (v[x] === 2 ? '²' : v[x] === 3 ? '³' : '')).join('');
const monoText = (c, v) => (vtext(v) && Math.abs(c) === 1 ? (c < 0 ? '−' : '') : String(c).replace('-', '−')) + vtext(v);
function split(ans) {                             // "−3x(2x + 3)" -> {out: "−3x", inner: "2x + 3"}
  const m = ans.match(/^([^(]*)\((.*)\)$/);
  return m ? { out: m[1], inner: m[2] } : null;
}
function outMono(o) { if (o === '') return { c: 1, v: {} }; if (o === '−') return { c: -1, v: {} }; return termsOf(o)[0]; }
function joinTerms(ts) { return ts.map((t, i) => (i ? (t.c < 0 ? ' − ' : ' + ') + monoText(Math.abs(t.c), t.v) : monoText(t.c, t.v))).join(''); }
const ascii = t => t.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '');
const plain = h => h.replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<[^>]+>/g, '');

// ── 1. every answer, every level, many seeds ──────────────────────────────
const SEEDS = 160, N = 30, POINTS = 5, perLevel = {};
for (const level of L.LEVELS) {
  let count = 0;
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N && sh.questions.every(Boolean), `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        count++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} = ${q.answerText}`;
        // the answer expands to the question (random points)
        for (let k = 0; k < POINTS; k++) { const e = point(); ok(evalText(q.answerText, e) === evalText(q.text, e), `answer: printed answer does not expand to the question: ${tag}`); }
        // the factor taken out is the highest common factor (worked out here from the printed question)
        const qt = termsOf(q.text), H = hcfOf(qt), sp = split(q.answerText);
        if (!ok(sp, `form: answer is not factor(bracket): ${tag}`)) continue;
        const o = outMono(sp.out), it = termsOf(sp.inner);
        ok(Math.abs(o.c) === H.c && vtext(o.v) === vtext(H.v), `hcf: factor outside is not the HCF ${monoText(H.c, H.v)}: ${tag}`);
        const ih = hcfOf(it);
        ok(ih.c === 1 && vtext(ih.v) === '', `primitive: the bracket still has a common factor: ${tag}`);
        ok(Math.sign(o.c) === Math.sign(qt[0].c) && it[0].c > 0, `sign: a negative first term takes out a negative (bracket starts positive): ${tag}`);
        ok(qt.every(t => Math.abs(t.c) <= 90), `numbers: question coefficient above 90: ${tag}`);
        ok(new Set(qt.map(t => vtext(t.v))).size === qt.length, `terms: question has like terms: ${tag}`);
        // the worked steps: one division per term, each correct
        const divs = q.steps.filter(x => x.k === 'div').map(x => plain(x.html));
        ok(divs.length === qt.length, `steps: one division per term: ${tag}`);
        divs.forEach((d, i) => {
          const m = d.split(/ ÷ | = /), e = point();
          ok(m.length === 3 && evalText(m[0], e) === evalText(m[1].replace(/^\((.*)\)$/, '$1'), e) * evalText(m[2], e), `steps: wrong division ${d}: ${tag}`);
        });
        ok(q.steps.some(x => x.k === 'hcf' && plain(x.html).includes(String(H.c))) || H.c === 1, `steps: the HCF number is shown: ${tag}`);
        // level rules
        const maxPow = Math.max(...qt.map(t => Math.max(0, ...Object.values(t.v)))), letters = new Set(qt.flatMap(t => Object.keys(t.v)));
        if (level === 'bronze') {
          ok(o.c >= 2 && o.c <= 9 && vtext(o.v) === '', `bronze: a number 2 to 9 is taken out: ${tag}`);
          ok(maxPow === 1 && qt[0].c > 0 && qt.length === 2, `bronze: linear, positive first term, two terms: ${tag}`);
        } else if (level === 'silver') {
          ok(maxPow === 1 && letters.size <= 2, `silver: no powers, at most two letters: ${tag}`);
          ok(vtext(o.v) !== '' || qt.some(t => t.c < 0), `silver: a letter in the HCF or a negative term: ${tag}`);
        } else {
          ok(vtext(o.v) !== '', `gold: the HCF has a letter: ${tag}`);
          ok(maxPow >= 2 && qt.length <= 3, `gold: powers, at most three terms: ${tag}`);
        }
        // marking: accepted forms
        ok(q.check(q.answerText).correct, `accept: own answer rejected: ${tag}`);
        ok(q.check(ascii(q.answerText)).correct, `accept: ascii form rejected: ${tag}`);
        const rev = sp.out + '(' + joinTerms(it.slice(1).concat(it[0])) + ')';
        ok(q.check(rev).correct, `accept: bracket terms in another order rejected: ${tag} (${rev})`);
        ok(q.check(sp.out + '*(' + sp.inner + ')').correct, `accept: a × sign before the bracket rejected: ${tag}`);
        const alt = monoText(-o.c, o.v).replace(/^−?1$/, m => (m === '1' ? '' : '−')) + '(' + joinTerms(it.map(t => ({ c: -t.c, v: t.v }))) + ')';
        ok(q.check(alt).correct, `accept: the other sign choice is also fully factorised: ${tag} (${alt})`);
        // marking: rejected forms with the right hint
        let r = q.check(q.text);
        ok(!r.correct && r.kind === 'form' && /not factorised/.test(r.feedback), `reject: the question itself gets "not factorised": ${tag}`);
        if (H.c > 1 && (H.c > 7 || vtext(o.v))) {           // (6p − 16) alone is "not factorised", tested below
          const p = [2, 3, 5, 7].find(p => H.c % p === 0);
          const part = monoText(o.c / p, o.v).replace(/^1$/, '').replace(/^−1$/, '−') + '(' + joinTerms(it.map(t => ({ c: t.c * p, v: t.v }))) + ')';
          r = q.check(part);
          ok(!r.correct && r.kind === 'partial' && new RegExp('factor of <span class="ws-m">' + p + '</span>').test(r.feedback), `partial: ${part} gets "still a common factor of ${p}": ${tag} (${r.feedback})`);
        }
        const xs = Object.keys(o.v);
        if (xs.length && Math.abs(o.c) > 1) {
          const x = xs[0], ov = Object.assign({}, o.v); ov[x]--; if (!ov[x]) delete ov[x];
          const part = monoText(o.c, ov) + '(' + joinTerms(it.map(t => ({ c: t.c, v: Object.assign({}, t.v, { [x]: (t.v[x] || 0) + 1 }) }))) + ')';
          r = q.check(part);
          ok(!r.correct && r.kind === 'partial' && plain(r.feedback).includes('factor of ' + x + ' inside'), `partial: ${part} gets "still a common factor of ${x}": ${tag} (${plain(r.feedback)})`);
        }
        const last = it.length - 1, flip = sp.out + '(' + joinTerms(it.map((t, i) => (i === last ? { c: -t.c, v: t.v } : t))) + ')';
        r = q.check(flip);
        ok(!r.correct && r.kind === 'sign' && /sign inside the bracket/.test(r.feedback), `sign: ${flip} gets "check the sign inside the bracket": ${tag}`);
        const off = sp.out + '(' + joinTerms(it.map((t, i) => (i === last ? { c: t.c + (t.c > 0 ? 1 : -1), v: t.v } : t))) + ')';
        r = q.check(off);
        ok(!r.correct && /expands to/.test(r.feedback) && plain(r.feedback).includes('not ' + q.text), `expands: ${off} gets "the bracket expands to ..., not ${q.text}": ${tag}`);
      }
    }
  }
  perLevel[level] = count;
}

// ── 2. reproducible sheets, versions differ, codes round-trip ─────────────
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '=' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const same = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(same <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${same} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[1].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[1].questions.map(q => q.text).join(), `code: sheet from ${a[1].code} differs`);
}

// ── 3. the page's own examples and the hints teachers will see ────────────
const M = (c, v) => L.mono(c, v || {});
const Q = (out, inner) => SK.make({ out, inner });
const ex = [
  [Q(M(3), [M(2, { x: 1 }), M(5)]), '6x + 15', '3(2x + 5)'],
  [Q(M(4), [M(2, { a: 1 }), M(-3)]), '8a − 12', '4(2a − 3)'],
  [Q(M(6, { x: 1 }), [M(2, { y: 1 }), M(-3)]), '12xy − 18x', '6x(2y − 3)'],
  [Q(M(-2), [M(2, { x: 1 }), M(5)]), '−4x − 10', '−2(2x + 5)'],
  [Q(M(3, { x: 1 }), [M(2, { x: 1 }), M(3)]), '6x² + 9x', '3x(2x + 3)'],
  [Q(M(2, { a: 1, b: 1 }), [M(2, { a: 1 }), M(-5, { b: 1 })]), '4a²b − 10ab²', '2ab(2a − 5b)'],
  [Q(M(3, { x: 1 }), [M(1, { x: 2 }), M(2, { x: 1 }), M(-3)]), '3x³ + 6x² − 9x', '3x(x² + 2x − 3)']
];
for (const [q, t, a] of ex) ok(q && q.text === t && q.answerText === a, `examples: ${t} = ${a} (got ${q && q.text} = ${q && q.answerText})`);
const [e1, e2, e3, e4, e5, e6, e7] = ex.map(x => x[0]);
const hint = (q, s) => { const r = q.check(s); return { ...r, t: plain(r.feedback) }; };
let r;
for (const s of ['3(2x+5)', '3(5+2x)', '3*(2x+5)', '(2x+5)*3', '(2x + 5)3'.replace('3', '×3'), '3 ( 2x + 5 )', '3[2x+5]', '= 3(2x+5)']) ok(e1.check(s).correct, `accept: 6x + 15 should accept "${s}"`);
r = hint(e1, '6x+15'); ok(r.kind === 'form' && /multiplied out/.test(r.t), 'mistake: writing the question back gets "not factorised"');
r = hint(e1, '15+6x'); ok(r.kind === 'form', 'mistake: the question reordered is still not factorised');
r = hint(e1, '3(2x+15)'); ok(r.kind === 'wrong' && r.t.includes('expands to 6x + 45, not 6x + 15') && r.t.includes('15 ÷ 3 = 5'), 'mistake: 3(2x + 15) gets "expands to 6x + 45, not 6x + 15" and 15 ÷ 3 = 5');
r = hint(e1, '3(2x)+15'); ok(r.kind === 'form' && /one factor × one bracket/.test(r.t), 'mistake: a bracket on one term only is not factorised');
r = hint(e1, '(6x+15)'); ok(r.kind === 'form', 'mistake: a bracket round the whole question is not factorised');
r = hint(e1, '2(3x+5)'); ok(r.kind === 'wrong' && /expands to 6x \+ 10/.test(r.t), 'mistake: wrong factor outside');
r = hint(e2, '4(2a+3)'); ok(r.kind === 'sign' && r.t.includes('Check the sign inside the bracket') && r.t.includes('−12 ÷ 4 = −3'), 'mistake: 8a − 12 = 4(2a + 3) gets the sign hint');
r = hint(e2, '2(4a-6)'); ok(r.kind === 'partial' && r.t.includes('still a common factor of 2 inside the bracket'), 'mistake: 2(4a − 6) is partly factorised (common factor 2)');
r = hint(e2, '2*2(2a-3)'); ok(r.kind === 'simplify', 'tidy: 2 × 2(2a − 3) asks to multiply the numbers outside');
r = hint(e2, '4(a+a-3)'); ok(r.kind === 'simplify', 'tidy: like terms inside the bracket');
ok(e2.check('-4(3-2a)').correct && e2.check('−4(−2a + 3)').correct, 'accept: −4(3 − 2a) is fully factorised');
r = hint(e3, '6(2xy-3x)'); ok(r.kind === 'partial' && r.t.includes('common factor of x inside'), 'mistake: 6(2xy − 3x) still has x inside');
r = hint(e3, 'x(12y-18)'); ok(r.kind === 'partial' && r.t.includes('common factor of 6 inside'), 'mistake: x(12y − 18) still has 6 inside');
r = hint(e3, '3x(4y-6)'); ok(r.kind === 'partial' && r.t.includes('common factor of 2 inside'), 'mistake: 3x(4y − 6) still has 2 inside');
r = hint(e3, '2(6xy-9x)'); ok(r.kind === 'partial' && r.t.includes('common factor of 3x inside'), 'mistake: 2(6xy − 9x) still has 3x inside');
ok(e4.check('-2(2x+5)').correct && e4.check('2(-2x-5)').correct, 'sign choice: both −2(2x + 5) and 2(−2x − 5) are accepted');
r = hint(e4, '-2(2x-5)'); ok(r.kind === 'sign' && r.t.includes('−10 ÷ (−2) = 5'), 'mistake: −2(2x − 5) gets the sign hint with −10 ÷ (−2) = 5');
r = hint(e4, '2(2x+5)'); ok(r.kind === 'sign', 'mistake: 2(2x + 5) for −4x − 10 gets the sign hint');
r = hint(e4, '-(4x+10)'); ok(r.kind === 'partial' && r.t.includes('common factor of 2'), 'mistake: −(4x + 10) is partly factorised');
r = hint(e5, 'x(6x+9)'); ok(r.kind === 'partial' && r.t.includes('common factor of 3 inside'), 'mistake: x(6x + 9) still has 3 inside');
r = hint(e5, '3(2x^2+3x)'); ok(r.kind === 'partial' && r.t.includes('common factor of x inside'), 'mistake: 3(2x² + 3x) still has x inside');
r = hint(e5, '3x(2x+3x)'); ok(!r.correct, 'mistake: 3x(2x + 3x) rejected');
r = hint(e5, '6x(x+3)'); ok(r.kind === 'wrong' && r.t.includes('6x is not a factor of 9x') && r.t.includes('highest common factor, 3x'), 'mistake: 6x(x + 3): 6x is not a factor of 9x');
r = hint(e5, '3x(2x^2+3)'); ok(r.kind === 'wrong' && r.t.includes('expands to 6x³ + 9x, not 6x² + 9x'), 'mistake: power slip shows what the bracket expands to');
for (const s of ['2ab(2a-5b)', '2ab(-5b+2a)', '2ba(2a-5b)', '2*a*b*(2a-5b)', '-2ab(5b-2a)']) ok(e6.check(s).correct, `accept: 4a²b − 10ab² should accept "${s}"`);
r = hint(e6, '2a(2ab-5b^2)'); ok(r.kind === 'partial' && r.t.includes('common factor of b inside'), 'mistake: 2a(2ab − 5b²) still has b inside');
r = hint(e6, 'ab(4a-10b)'); ok(r.kind === 'partial' && r.t.includes('common factor of 2 inside'), 'mistake: ab(4a − 10b) still has 2 inside');
for (const s of ['3x(x^2+2x-3)', '3x(x²+2x−3)', '3x(2x+x^2-3)', '-3x(-x^2-2x+3)']) ok(e7.check(s).correct, `accept: 3x³ + 6x² − 9x should accept "${s}"`);
r = hint(e7, '3(x^3+2x^2-3x)'); ok(r.kind === 'partial' && r.t.includes('common factor of x inside'), 'mistake: 3(x³ + 2x² − 3x) still has x');
r = hint(e7, 'x(3x^2+6x-9)'); ok(r.kind === 'partial' && r.t.includes('common factor of 3 inside'), 'mistake: x(3x² + 6x − 9) still has 3');
r = hint(e7, '3x(x^2+2x+3)'); ok(r.kind === 'sign' && r.t.includes('−9x ÷ 3x = −3'), 'mistake: 3x(x² + 2x + 3) gets the sign hint');
r = hint(e7, '3x^2(x+2-3)'); ok(r.kind === 'wrong' && r.t.includes('not a factor of −9x'), 'mistake: taking out x² when one term has only x');
for (const [s, re] of [['', /Type/], ['3(2x+5', /not closed/], ['3(2x+5))', /closing/], ['3()', /nothing/], ['3(2x/5)', /dividing/]]) {
  r = e1.check(s); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `parser-errors: "${s}" gives a friendly error (${r.feedback})`);
}
for (let i = 0; i < 4000; i++) {                 // fuzz the factorised-form checker: never throws, always explains
  const chars = '0123456789xy+-*^()² −ab'; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = ex[i % ex.length][0].check(s); } catch (e) { res = null; }
  ok(res && typeof res.feedback === 'string' && res.feedback.length > 0, `fuzz: check("${s}") threw or gave no feedback`);
}

// ── 4. small, private, offline ───────────────────────────────────────────
const src = fs.readFileSync(path.join(DIR, 'factorising.js'), 'utf8');
ok(Buffer.byteLength(src) <= 16 * 1024, `size: factorising.js is ${Buffer.byteLength(src)} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: factorising.js uses ${bad}`);

console.log(`factorising: ${perLevel.bronze} bronze, ${perLevel.silver} silver, ${perLevel.gold} gold questions verified (answer at ${POINTS} points, HCF, bracket, hints)`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
