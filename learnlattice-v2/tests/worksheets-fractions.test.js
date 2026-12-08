// Fractions generator: every answer recomputed, every level, the worked steps and pictures, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("2 1/3 + 1 3/4",
// "Simplify 12/18", "3/4 = ?/20") is read here and worked out with this file's own exact rational arithmetic (BigInt,
// like Python's fractions.Fraction) and compared with the printed answer. Every maths line of a worked solution is
// read back from its HTML (stacked fractions, mixed numbers) and every side of every "=" must have the same value;
// every fraction bar and area model must shade exactly the fraction it is labelled with.
// Run: node tests/worksheets-fractions.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const ROOT = path.join(__dirname, '..');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'fractions.js'));
const SK = L.skills['fractions'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact rationals (BigInt) ──
const gB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d); if (d === 0n) throw new Error('divide by 0');
  if (d < 0n) { n = -n; d = -d; } const k = gB(n, d) || 1n; return { n: n / k, d: d / k };
}
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d, qt = a => a.d === 1n ? String(a.n) : a.n + '/' + a.d;
const fq = f => Q(f[0], f[1]);
// "3", "3/4", "2 1/3" (proper part) -> rational
function num(s) {
  const m = s.trim().match(/^(\d+)(?: (\d+)\/(\d+))?$|^(\d+)\/(\d+)$/);
  if (!m) throw new Error('cannot read number ' + s);
  if (m[4]) return Q(m[4], m[5]);
  return m[2] ? qa(Q(m[1]), Q(m[2], m[3])) : Q(m[1]);
}
// expressions read back from the worked steps: numbers, + − × ÷ / ( )
function evalText(t) {
  const s = t.replace(/−/g, '-').replace(/\s+/g, ''); let i = 0;
  if (/[^0-9+\-×÷/()]/.test(s)) throw new Error('unexpected character in ' + t);
  function expr() { let v = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], r = term(); v = o === '+' ? qa(v, r) : qs(v, r); } return v; }
  function term() { let v = atom(); while ('×÷/'.includes(s[i] || '@')) { const o = s[i++], r = atom(); v = o === '×' ? qm(v, r) : qd(v, r); } return v; }
  function atom() {
    if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error('unclosed ( in ' + t); i++; return v; }
    const m = s.slice(i).match(/^\d+/); if (!m) throw new Error('cannot read ' + t + ' at ' + i); i += m[0].length; return Q(m[0]);
  }
  const v = expr(); if (i !== s.length) throw new Error('cannot read the end of ' + t); return v;
}
const FR = /<span class="wfr-f[^"]*"><span class="wfr-n">([^<]*)<\/span><span class="wfr-d">([^<]*)<\/span><\/span>/g;
const mathText = h => h.replace(FR, '(($1)/($2))').replace(/<span class="wfr-w">(\d+)<\/span>/g, '$1')
  .replace(/<span class="wfr-mx">(\d+)(\(\([^()]*\)\/\([^()]*\)\))<\/span>/g, '($1+$2)').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
const plain = h => String(h || '').replace(FR, '$1/$2').replace(/<span class="wfr-w">(\d+)<\/span>/g, '$1 ').replace(/<\/span><span class="wfr-say">/g, ': ')
  .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// the printed question -> {kind, value of the answer}
function solve(text) {
  let m;
  if ((m = text.match(/^Simplify (\d+)\/(\d+)$/))) return { kind: 'simp', want: Q(m[1], m[2]), given: [+m[1], +m[2]] };
  if ((m = text.match(/^(\d+)\/(\d+) = (?:\?\/(\d+)|(\d+)\/\?)$/))) {
    const a = Q(m[1], m[2]);
    const want = m[3] ? qm(a, Q(m[3])) : qd(Q(m[4]), a);
    return { kind: 'eq', want, a, hidden: m[3] ? 'n' : 'd', other: +(m[3] || m[4]) };
  }
  m = text.match(/^(.+?) ([+−×÷]) (.+)$/); if (!m) throw new Error('cannot read question ' + text);
  const a = num(m[1]), b = num(m[3]), o = m[2];
  return { kind: { '+': 'add', '−': 'sub', '×': 'mul', '÷': 'div' }[o], a, b, A: m[1], B: m[3],
    want: o === '+' ? qa(a, b) : o === '−' ? qs(a, b) : o === '×' ? qm(a, b) : qd(a, b) };
}
// answers are printed in simplest form: a whole number, a proper fraction or a mixed number with a proper part
function printedForm(t) {
  const m = t.match(/^(\d+)$|^(\d+)\/(\d+)$|^(\d+) (\d+)\/(\d+)$/); if (!m) return false;
  if (m[2]) return gB(BigInt(m[2]), BigInt(m[3])) === 1n && +m[2] < +m[3];
  if (m[4]) return gB(BigInt(m[5]), BigInt(m[6])) === 1n && +m[5] < +m[6] && +m[4] > 0;
  return true;
}
// the contents of every <span> that starts with `open`, nested spans and all
function inner(h, open) {
  const out = []; let i = 0;
  while ((i = h.indexOf(open, i)) >= 0) {
    let j = i + open.length, depth = 1;
    while (depth) { const a = h.indexOf('<span', j), b = h.indexOf('</span>', j); if (a >= 0 && a < b) { depth++; j = a + 5; } else { depth--; j = b + 7; } }
    out.push(h.slice(i + open.length, j - 7)); i = j;
  }
  return out;
}
const isMixed = s => / \d+\//.test(s);
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, N = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, mixedIn: 0, mixedOut: 0, lines: 0, pics: 0, bigger: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P, A;
        try { P = solve(q.text); A = num(q.answerText); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(qe(P.want, A), `value: the printed answer is not the value of the question: ${tag}`);
        ok(qe(fq(q.answer), A), `answer-data: stored answer differs from the printed one: ${tag}`);
        ok(printedForm(q.answerText), `form: the answer is not in simplest form (or not a mixed number): ${tag}`);
        ok(A.n > 0n, `numbers: the answer is not positive: ${tag}`);
        ok(plain(q.html).replace(/\s+/g, ' ').includes(P.kind === 'eq' ? q.text.split(' = ')[0] : P.kind === 'simp' ? q.text.replace('Simplify ', '') : ''), `html: the printed html does not show the question: ${tag}`);
        if (P.kind === 'eq') ok(A.d === 1n, `eq: the missing number is not a whole number: ${tag}`);
        if (P.kind === 'simp') ok(P.given[1] > A.d, `simp: the fraction was already in its simplest form: ${tag}`);
        const mixedIn = isMixed(P.A || '') || isMixed(P.B || '');
        if (mixedIn) st.mixedIn++; if (isMixed(q.answerText)) st.mixedOut++;
        // level rules
        if (level === 'bronze') {
          ok(!mixedIn, `bronze: no mixed numbers in the question: ${tag}`);
          if (P.kind === 'add' || P.kind === 'sub') ok(q.text.split(' ')[0].split('/')[1] === q.text.split(' ')[2].split('/')[1], `bronze: + and − have the same denominator: ${tag}`);
          if (P.kind === 'div') ok(P.b.n === 1n && P.a.d === 1n, `bronze: division is a whole number ÷ a unit fraction: ${tag}`);
          if (P.kind === 'mul') ok(P.a.n < P.a.d && P.b.n < P.b.d, `bronze: × of two proper fractions: ${tag}`);
        } else if (level === 'silver') {
          ok(!mixedIn, `silver: no mixed numbers in the question: ${tag}`);
          if (P.kind === 'add' || P.kind === 'sub') ok(q.text.split(' ')[0].split('/')[1] !== q.text.split(' ')[2].split('/')[1], `silver: + and − have different denominators: ${tag}`);
        } else {
          ok(mixedIn, `gold: a mixed number in every question: ${tag}`);
          if (P.kind === 'add' || P.kind === 'sub') ok(A.d > 1n, `gold: + and − keep a fraction part: ${tag}`);
        }
        if (A.n > A.d) st.bigger++;

        // worked solution: every maths line keeps one value on each side of every =
        ok(q.steps.length >= 1 && q.steps.every(x => x.k === 'fr' && x.html), `steps: missing or not fraction steps: ${tag}`);
        const all = q.steps.map(x => x.html).join(''), lines = inner(all, '<span class="ws-m wfr-m">');
        const vals = [];
        for (const body of lines) {
          const sides = mathText(body).split(' = ');
          let v0 = null;
          for (const sd of sides) {
            let v; try { v = evalText(sd); } catch (e) { ok(false, `steps: cannot read "${sd}" (${e.message}): ${tag}`); continue; }
            if (v0 && !qe(v, v0)) ok(false, `steps: "${mathText(body)}" has sides of different value: ${tag}`);
            v0 = v0 || v; st.lines++;
          }
          if (v0) vals.push(v0);
        }
        ok(lines.length, `steps: no maths lines: ${tag}`);
        if (P.kind === 'eq') ok(vals.some(v => qe(v, P.a)) && plain(all).includes(String(A.n)), `steps: the equivalent fraction is not worked: ${tag}`);
        else ok(vals.length && qe(vals[vals.length - 1], A) || P.kind === 'simp' && vals.some(v => qe(v, A)), `steps: the last maths line is not the answer (${vals.map(qt).join(', ')}): ${tag}`);
        if (P.kind === 'mul' || P.kind === 'div') ok(vals.some(v => qe(v, A)), `steps: the working never reaches the answer: ${tag}`);
        if (P.kind === 'div') ok(/Keep, change, flip/.test(all) && /wfr-sw/.test(all), `steps: no keep-change-flip in a division: ${tag}`);
        const den = x => (x || '').split('/')[1];
        if ((P.kind === 'add' || P.kind === 'sub') && den(P.A) !== den(P.B)) ok(/Same-size pieces/.test(all), `steps: different denominators without same-size pieces: ${tag}`);
        // pictures: every bar or area model shades exactly the fraction it is labelled with
        for (const m of all.matchAll(/<span class="wfr-pic" data-v="(\d+)\/(\d+)">(<svg class="wfr-(bar|area)"[^>]*data-(?:bar|area)="(\d+)\/(\d+)"[^>]*>.*?<\/svg>)/g)) {
          st.pics++;
          const vn = +m[1], vd = +m[2], svg = m[3], rects = [...svg.matchAll(/class="(wfr-[a-z]+)"\/>/g)].map(x => x[1]).filter(c => c !== 'wfr-cut');
          if (m[4] === 'area') {
            ok(rects.length === vd && rects.filter(c => c === 'wfr-ab').length === vn, `pic: area model shades ${rects.filter(c => c === 'wfr-ab').length}/${rects.length}, labelled ${vn}/${vd}: ${tag}`);
          } else {
            // k: each part cut into k by dashed lines (equivalent fractions), so a shaded part is k of the small pieces
            const on = rects.filter(c => c === 'wfr-a' || c === 'wfr-b').length, per = +m[6], k = 1 + (svg.match(/class="wfr-cut"/g) || []).length / rects.length;
            ok(Number.isInteger(k) && on * k === vn && vd === per && (rects.length * k) % per === 0 && rects.length * k >= Math.max(per, on * k), `pic: bar shades ${on} parts (cut in ${k}) of ${per}ths in ${rects.length} parts, labelled ${vn}/${vd}: ${tag}`);
            const gn = [...svg.matchAll(/class="wfr-gn">(\d+)</g)].map(x => +x[1]);
            if (gn.length) ok(gn.length === Number(A.n / A.d) && gn.every((x, i) => x === i + 1), `pic: "how many?" counts ${gn.length} groups for answer ${q.answerText}: ${tag}`);
          }
        }
        if (P.kind === 'div' && level === 'bronze') ok(/wfr-gn/.test(all), `pic: bronze division has no "how many ½ in 3?" bar: ${tag}`);
        if (P.kind === 'mul' && level === 'bronze') ok(/wfr-area/.test(all), `pic: bronze × has no area model: ${tag}`);
        if ((P.kind === 'add' || P.kind === 'sub') && level !== 'gold') ok(/wfr-bar/.test(all), `pic: + or − without fraction bars: ${tag}`);

        // the checker: the forms students write
        const at = q.answerText, imp = qt(A);
        const accept = P.kind === 'eq' ? [at, ' ' + at + ' ', (P.hidden === 'n' ? A.n + '/' + P.other : P.other + '/' + A.n)] : [at, ' ' + at + ' ', imp, at.replace(' ', '  '), at.replace('/', ' / ')];
        if (P.kind !== 'eq' && P.kind !== 'simp') {
          let d = A.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n;
          if (d === 1n && A.d > 1n) accept.push(String(Number(A.n) / Number(A.d)));
        }
        const uni = { '1/2': '½', '1/4': '¼', '3/4': '¾', '1/3': '⅓', '2/3': '⅔', '1/8': '⅛', '5/6': '⅚' };
        if (P.kind !== 'eq' && uni[at.split(' ').pop()]) accept.push(at.replace(/(\d+\/\d+)$/, x => uni[x]).replace(' ', ''));
        for (const a of accept) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        if (P.kind !== 'eq') {
          const r = q.check(`${2n * A.n}/${2n * A.d}`); ok(!r.correct && r.kind === 'simplify' && /simplify/i.test(r.feedback), `reject: unsimplified ${2n * A.n}/${2n * A.d} not flagged "simplify": ${tag}`);
          if (A.n > A.d && A.d > 1n) { const w = A.n / A.d, rr = q.check(`${w - 1n} ${A.n % A.d + A.d}/${A.d}`); ok(!rr.correct && rr.kind === 'simplify', `reject: mixed number with an improper part not flagged: ${tag}`); }
          let d = A.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n;
          if (d !== 1n) { const rr = q.check((Number(A.n) / Number(A.d)).toFixed(2)); ok(!rr.correct && rr.kind === 'round', `reject: rounded decimal not flagged: ${tag}`); }
          if (P.kind === 'simp' && d === 1n) { const rr = q.check(String(Number(A.n) / Number(A.d))); ok(!rr.correct && rr.kind === 'form', `reject: a decimal for "simplify" not asked for a fraction: ${tag}`); }
        }
        for (const w of [qa(A, Q(1)), qa(A, Q(1, A.d * 2n + 1n)), Q(A.d, A.n)]) {
          if (qe(w, A)) continue;
          const t = qt(w), rr = q.check(t);
          ok(!rr.correct && rr.kind !== 'parse' && rr.feedback.length > 30, `reject: wrong value ${t} accepted or no hint: ${tag}`);
        }
      }
    }
  }
}
const pc = (l, k) => (100 * stats[l][k] / stats[l].n).toFixed(0) + '%';
for (const l of L.LEVELS) for (const k of (l === 'gold' ? ['add', 'sub', 'mul', 'div'] : ['simp', 'add', 'sub', 'mul', 'div']))
  ok((stats[l].kinds[k] || 0) / stats[l].n > 0.05, `mix: ${l} has ${stats[l].kinds[k] || 0} ${k} questions of ${stats[l].n}`);
ok((stats.bronze.kinds.eq || 0) / stats.bronze.n > 0.1, 'mix: bronze has equivalent fraction questions');
ok(stats.silver.bigger / stats.silver.n > 0.1, `silver: answers bigger than 1 in ${pc('silver', 'bigger')} (want > 10%)`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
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

// ── 3. the page's examples and the classic mistakes get the specific hint ──
const mk = z => SK.make(z, 'gold') || SK.make(z, 'silver') || SK.make(z, 'bronze');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(plain(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${plain(r.feedback || '')})`); };
const steps = qq => qq.steps.map(t => plain(t.html)).join(' | ');
q = mk({ t: 'eq', a: [3, 4], k: 5, h: true });
ok(q.text === '3/4 = ?/20' && q.answerText === '15', 'make: 3/4 = ?/20 is 15');
for (const a of ['15', '15/20', ' 15 ']) ok(q.check(a).correct, `checker-accept: 3/4 = ?/20 accepts "${a}"`);
hint(q, '19', /Multiply, do not add/, 'added 16');
hint(q, '5', /5 is the number you multiply by/, 'gave the multiplier');
r = q.check('6/8'); ok(!r.correct && r.kind === 'form' && /must be 20/.test(r.feedback), 'checker: 6/8 for ?/20 asks for the bottom 20');
q = mk({ t: 'eq', a: [2, 3], k: 5, h: false });
ok(q.text === '2/3 = 10/?' && q.answerText === '15' && q.check('10/15').correct, 'make: 2/3 = 10/? is 15');
q = mk({ t: 'simp', a: [2, 3], k: 6 });
ok(q.text === 'Simplify 12/18' && q.answerText === '2/3', 'make: Simplify 12/18 is 2/3');
ok(/12 ÷ 6/.test(steps(q)) && /highest common factor/.test(steps(q)), `steps: 12/18 divides by 6 (${steps(q)})`);
r = q.check('6/9'); ok(!r.correct && r.kind === 'simplify' && /6 and 9 can both be divided by 3/.test(r.feedback), `checker: 6/9 is "simplify" naming 3 (${r.feedback})`);
for (const a of ['2/3', '⅔', '2 / 3']) ok(q.check(a).correct, `checker-accept: 12/18 accepts "${a}"`);
r = q.check('0.67'); ok(!r.correct && r.kind === 'round', 'checker: 0.67 for 2/3 is flagged as rounded');
q = mk({ t: 'add', a: [1, 3], b: [1, 4] });
ok(q.text === '1/3 + 1/4' && q.answerText === '7/12', 'make: 1/3 + 1/4 = 7/12');
ok(/lowest common multiple of 3 and 4 is 12/.test(steps(q)) && /4\/12 \+ 3\/12/.test(steps(q)), `steps: 1/3 + 1/4 in twelfths (${steps(q)})`);
hint(q, '2/7', /added the bottoms too/, 'added tops and bottoms');
hint(q, '2/12', /changed the bottoms to 12 but not the tops/, 'changed only the bottoms');
q = mk({ t: 'sub', a: [5, 6], b: [1, 4] });
ok(q.answerText === '7/12' && /10\/12 − 3\/12/.test(steps(q)), 'make: 5/6 − 1/4 = 10/12 − 3/12 = 7/12');
q = mk({ t: 'mul', a: [2, 3], b: [3, 4] });
ok(q.text === '2/3 × 3/4' && q.answerText === '1/2' && /wfr-area/.test(q.steps.map(x => x.html).join('')), 'make: 2/3 × 3/4 = 1/2 with an area model');
ok(/overlap is 6 of the 12/.test(steps(q)), 'steps: the overlap is 6 of 12');
hint(q, '8/9', /That is dividing/, 'cross-multiplied');
q = mk({ t: 'mul', a: [4, 1], b: [2, 3] });
ok(q.text === '4 × 2/3' && q.answerText === '2 2/3' && q.check('8/3').correct, 'make: 4 × 2/3 = 8/3 = 2 2/3');
hint(q, '4 2/3', /Multiply, do not add/, 'added the whole');
hint(q, '2/12', /Multiply the top by 4, not the bottom/, 'multiplied the bottom');
q = mk({ t: 'div', a: [3, 1], b: [1, 2] });
ok(q.text === '3 ÷ 1/2' && q.answerText === '6', 'make: 3 ÷ 1/2 = 6');
ok(/How many 1\/2 are in 3\?/.test(steps(q)) && /3 × 2\/1/.test(steps(q).replace(/2 1/, '2/1')), `steps: how many ½ in 3, then keep, change, flip (${steps(q)})`);
for (const a of ['6', '6/1', '12/2'.replace('12/2', '6')]) ok(q.check(a).correct, `checker-accept: 3 ÷ 1/2 accepts "${a}"`);
hint(q, '3/2', /Flip the fraction you divide by/, 'did not flip');
hint(q, '1/6', /flipped the wrong one/, 'flipped the first');
q = mk({ t: 'div', a: [2, 3], b: [3, 4] });
ok(q.answerText === '8/9' && /8\/12 ÷ 9\/12/.test(steps(q)) && /8\/9 of a group/.test(steps(q)), `make: 2/3 ÷ 3/4 = 8/9 via twelfths (${steps(q)})`);
hint(q, '1/2', /Flip the fraction you divide by/, 'no flip');
hint(q, '9/8', /flipped the wrong one/, 'upside down');
q = mk({ t: 'add', a: [7, 3], b: [7, 4] });
ok(q.text === '2 1/3 + 1 3/4' && q.answerText === '4 1/12', 'make: 2 1/3 + 1 3/4 = 4 1/12');
ok(/3 \+ 13\/12/.test(steps(q)) && /Carry/.test(steps(q)), `steps: 2 1/3 + 1 3/4 carries (${steps(q)})`);
for (const a of ['4 1/12', '49/12', '4 1/12 ']) ok(q.check(a).correct, `checker-accept: 4 1/12 accepts "${a}"`);
r = q.check('3 13/12'); ok(!r.correct && r.kind === 'simplify', 'checker: 3 13/12 is "simplify"');
hint(q, '3 1/12', /Check the carry/, 'lost the carried whole');
q = mk({ t: 'sub', a: [13, 4], b: [5, 3] });
ok(q.text === '3 1/4 − 1 2/3' && q.answerText === '1 7/12', 'make: 3 1/4 − 1 2/3 = 1 7/12');
ok(/Borrow a whole/.test(steps(q)) && /2 15\/12/.test(steps(q)), `steps: borrows a whole (${steps(q)})`);
hint(q, '2 5/12', /wrong way round/, 'subtracted the parts the wrong way');
q = mk({ t: 'mul', a: [3, 2], b: [8, 3] });
ok(q.text === '1 1/2 × 2 2/3' && q.answerText === '4', 'make: 1 1/2 × 2 2/3 = 4');
ok(/3\/2 × 8\/3/.test(steps(q)) && /24\/6/.test(steps(q)), `steps: improper fractions then 24/6 (${steps(q)})`);
hint(q, '2 1/3', /improper fractions first/, 'wholes and parts separately');
q = mk({ t: 'div', a: [9, 4], b: [3, 2] });
ok(q.text === '2 1/4 ÷ 1 1/2' && q.answerText === '1 1/2' && /18\/12/.test(steps(q)), `make: 2 1/4 ÷ 1 1/2 = 18/12 = 1 1/2 (${steps(q)})`);
for (const a of ['1 1/2', '3/2', '1.5', '1½', '1 ½']) ok(q.check(a).correct, `checker-accept: 1 1/2 accepts "${a}"`);
for (const [a, re] of [['', /Type/], ['x', /single number|value/], ['3/0', /0 on the bottom/], ['1.333...', /exact/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789/ .-½¾⅔x=+'; let s = ''; const len = 1 + Math.floor(rnd() * 10);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = q.check(s); } catch (e) { res = null; }
  ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
}

// ── 4. the page's worked examples come from the generator, in the same words ──
const md = fs.readFileSync(path.join(ROOT, 'content/worksheets/number/fractions.md'), 'utf8');
for (const t of ['3/4 = 15/20', '12/18 = 2/3', '1/3 + 1/4 = 7/12', '5/6 − 1/4 = 10/12 − 3/12 = 7/12', '2/3 × 3/4 = 6/12 = 1/2', '3 ÷ 1/2 = 3 × 2/1 = 6',
  '2/3 ÷ 3/4 = 2/3 × 4/3 = 8/9', '3 + 1 1/12 = 4 1/12', '2 15/12 − 1 8/12 = 1 7/12', '1 1/2 × 2 2/3 = 3/2 × 8/3 = 24/6 = 4', '2 1/4 ÷ 1 1/2 = 9/4 ÷ 3/2 = 9/4 × 2/3 = 18/12 = 1 1/2'])
  ok(md.includes(t), `page: the worked examples state "${t}"`);
ok(!/—/.test(md), 'page: no em dashes');
const online = fs.readFileSync(path.join(ROOT, 'content/worksheets/number/fractions-online.md'), 'utf8');
ok(/noindex: true/.test(online) && /url: "\/worksheets\/number\/fractions\/online\/"/.test(online), 'page: the online page is noindexed at /worksheets/number/fractions/online/');
const yml = fs.readFileSync(path.join(ROOT, 'data/worksheets.yaml'), 'utf8');
ok(/- id: fractions\n(?:\s+\w+:.*\n)*?\s+status: live\n\s+url: \/worksheets\/number\/fractions\/\n\s+branch: Number/.test(yml), 'wiring: data/worksheets.yaml lists fractions as live in the Number branch');

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'fractions.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: fractions.js is ${bytes} bytes (budget 20 KB, see SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);
ok(!/—/.test(src), 'text: no em dashes in fractions.js');

const tot = L.LEVELS.reduce((t, l) => t + stats[l].n, 0), ln = L.LEVELS.reduce((t, l) => t + stats[l].lines, 0), pics = L.LEVELS.reduce((t, l) => t + stats[l].pics, 0);
console.log(`worksheets-fractions: ${tot} questions recomputed exactly (${stats.bronze.n} per level), ${ln} sides of worked equalities re-evaluated, ` +
  `${pics} bars and area models counted; silver ${pc('silver', 'bigger')} answers above 1, gold ${pc('gold', 'mixedOut')} mixed-number answers; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
