// Equations with brackets generator: every answer substituted back into its equation, every level, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fraction code: the printed equation (brackets and all) is
// parsed here into exact linear forms, the printed answer is substituted into both sides, the printed expansion is
// re-expanded here, and each balance move is recomputed. Run: node tests/worksheets-equations-brackets.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'equations-with-brackets.js'));
const SK = L.skills['equations-with-brackets'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions, linear forms {a, b} = a·x + b, and a parser for the printed text ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d, qz = a => a.n === 0;
const fq = f => Q(f[0], f[1]);
const la = (p, r) => ({ a: qa(p.a, r.a), b: qa(p.b, r.b) });
const lm = (p, r) => {
  if (!qz(p.a) && !qz(r.a)) throw new Error('x times x');
  return { a: qa(qm(p.a, r.b), qm(p.b, r.a)), b: qm(p.b, r.b) };
};
function parseLin(t) {                               // "20 − 3(x − 2)", "4(2x − 1) + 1" -> {a, b, letters, brackets}
  const s = t.replace(/−/g, '-').replace(/\s+/g, ''); let i = 0; const letters = new Set(); let brackets = 0;
  if (/[^0-9a-z+\-()/]/.test(s)) throw new Error('unexpected character in ' + t);
  function expr() {
    let v = { a: Q(0), b: Q(0) }, first = true;
    while (i < s.length && s[i] !== ')') {
      let sign = 1;
      if (s[i] === '+' || s[i] === '-') { sign = s[i] === '-' ? -1 : 1; i++; } else if (!first) throw new Error('missing sign in ' + t);
      const p = term(); v = la(v, { a: qm(p.a, Q(sign)), b: qm(p.b, Q(sign)) }); first = false;
    }
    return v;
  }
  function term() {
    let v = { a: Q(0), b: Q(1) }, any = false;
    while (i < s.length && /[0-9a-z(]/.test(s[i])) {
      let f;
      if (/[0-9]/.test(s[i])) { let j = i; while (/[0-9]/.test(s[i] || '')) i++; f = { a: Q(0), b: Q(+s.slice(j, i)) }; }
      else if (/[a-z]/.test(s[i])) { letters.add(s[i]); i++; f = { a: Q(1), b: Q(0) }; }
      else { i++; brackets++; f = expr(); if (s[i] !== ')') throw new Error('unclosed bracket in ' + t); i++; }
      v = lm(v, f); any = true;
    }
    if (!any) throw new Error('empty term in ' + t);
    return v;
  }
  const v = expr(); if (i !== s.length) throw new Error('cannot read ' + t);
  return Object.assign(v, { letters, brackets });
}
function parseEq(t) { const p = t.split(' = '); if (p.length !== 2) throw new Error('not one equals sign: ' + t); return { l: parseLin(p[0]), r: parseLin(p[1]), lt: p[0], rt: p[1] }; }
function parseAns(t) {
  const m = t.replace(/−/g, '-').match(/^([a-z]) = (-?)(\d+)(?:\/(\d+))?$/);
  if (!m) throw new Error('cannot read answer ' + t);
  let v = Q(+m[3], m[4] ? +m[4] : 1); if (m[2]) v = Q(-v.n, v.d);
  return { v: m[1], x: v };
}
const at = (s, x) => qa(qm(s.a, x), s.b);
const strip = h => h.replace(/<span class="wse-fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
function applyMove(e, m) {
  const n = fq(m.n), f = s => {
    if (m.op === 'div') return { a: qd(s.a, n), b: qd(s.b, n) };
    const op = m.op === 'sub' ? qs : qa;
    return m.x ? { a: op(s.a, n), b: s.b } : { a: s.a, b: op(s.b, n) };
  };
  return { l: f(e.l), r: f(e.r) };
}
const same = (s, t) => qe(s.a, fq(t.a)) && qe(s.b, fq(t.b));
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 200, N = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, neg: 0, frac: 0, both: 0, minus: 0, negk: 0, extra: 0, collect: 0 };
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
        ok(qe(at(E.l, x), at(E.r, x)), `substitute: answer does not balance the equation: ${tag}`);
        ok(!qe(E.l.a, E.r.a), `unique: letter terms cancel: ${tag}`);
        ok(E.l.brackets + E.r.brackets >= 1, `brackets: no bracket in the equation: ${tag}`);
        ok(A.v === q.v && [...E.l.letters, ...E.r.letters].every(v => v === q.v), `letter: answer letter differs: ${tag}`);
        ok(qe(fq(q.answer), x), `answer-data: stored answer differs from the printed one: ${tag}`);
        ok(strip(q.html).includes(q.text), `html: printed html differs from the text: ${tag}`);
        // worked solution: the expansion, the collecting, each move, the answer, the check
        const sol = q.steps.map(t => strip(t.html));
        ok(sol[0].replace(/\s+/g, ' ').trim() === q.text, `steps: the first line is not the equation: ${tag}`);
        const exd = q.steps.find(t => t.f === 'expd');
        let cur = { l: { a: E.l.a, b: E.l.b }, r: { a: E.r.a, b: E.r.b } };
        if (ok(exd, `steps: no expanded line: ${tag}`)) {
          const xe = parseEq(strip(exd.html).replace(/\s+/g, ' ').trim());
          ok(xe.l.brackets + xe.r.brackets === 0, `steps: brackets left after expanding: ${tag}`);
          ok(qe(xe.l.a, E.l.a) && qe(xe.l.b, E.l.b) && qe(xe.r.a, E.r.a) && qe(xe.r.b, E.r.b), `steps: the expansion is wrong: ${tag}`);
        }
        const mults = q.steps.find(t => t.f === 'mults');
        if (ok(mults, `steps: no multiplications shown: ${tag}`)) {
          for (const m of strip(mults.html).split(', ')) {          // "3 × x = 3x", "−2 × (−4) = 8"
            const mm = m.replace(/−/g, '-').match(/^(-?\d+) × \(?(-?\d*)([a-z]?)\)? = (-?\d*)([a-z]?)$/);
            if (!ok(mm, `steps: cannot read the multiplication "${m}": ${tag}`)) continue;
            const f2 = mm[2] === '' || mm[2] === '-' ? +(mm[2] + '1') : +mm[2], p = mm[4] === '' || mm[4] === '-' ? +(mm[4] + '1') : +mm[4];
            ok(+mm[1] * f2 === p && mm[3] === mm[5], `steps: a multiplication is wrong "${m}": ${tag}`);
          }
          ok(/class="web-k"/.test(mults.html), `steps: the multiplier is not colour coded: ${tag}`);
        }
        const cl = q.steps.find(t => t.f === 'col');
        if (cl) {
          st.collect++;
          const c = parseEq(strip(cl.html).replace(/\s+/g, ' ').trim());
          ok(qe(c.l.a, E.l.a) && qe(c.l.b, E.l.b) && qe(c.r.a, E.r.a) && qe(c.r.b, E.r.b), `steps: collecting like terms changed a side: ${tag}`);
        }
        const moves = q.steps.filter(t => t.by);
        for (const t of moves) {
          const want = applyMove(cur, t.by);
          ok(same(want.l, t.eq.l) && same(want.r, t.eq.r), `steps: a balance move does not do the same to both sides: ${tag}`);
          ok(qe(at(want.l, x), at(want.r, x)), `steps: the answer stops being a solution after "${t.by.op}": ${tag}`);
          ok(!qz(fq(t.by.n)), `steps: a move by zero: ${tag}`);
          cur = want;
        }
        const end = qz(cur.l.a) ? { s: cur.r, o: cur.l } : { s: cur.l, o: cur.r };
        ok(qe(end.s.a, Q(1)) && qz(end.s.b) && qz(end.o.a) && qe(end.o.b, x), `steps: the last line is not ${q.v} = answer: ${tag}`);
        const ck = q.steps.find(t => t.f === 'ck');
        if (ok(ck && /✓/.test(ck.html), `steps: no substitution check: ${tag}`)) {
          // every "= value" chain in the check line ends on the same value as the side it checks
          const vals = strip(ck.html).replace(/^Check in the original: /, '').replace(/✓/, '').split(/, right /).map(p => p.replace(/^left /, '').split(' = ').pop().trim());
          for (const v of vals) { const m = v.replace(/−/g, '-').match(/^(-?\d+)(?:\/(\d+))?$/); ok(m && qe(Q(+m[1], m[2] ? +m[2] : 1), at(E.l, x)), `steps: the check line does not end on the value of the sides (${v}): ${tag}`); }
          ok(/^Check in the original: /.test(strip(ck.html)), `steps: the check is not in the original equation: ${tag}`);
          ok(strip(ck.html).includes('(') , `steps: the check does not keep the bracket: ${tag}`);
        }
        // the checker accepts the forms students write, rejects near misses with a substitution hint
        const val = q.answerText.split(' = ')[1], asc = val.replace(/−/g, '-');
        for (const a of [q.answerText, val, asc, `${q.v}=${asc}`, `${asc} = ${q.v}`])
          ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
        if (x.d > 1) {
          const sg = x.n < 0 ? '-' : '', w = Math.floor(Math.abs(x.n) / x.d), r = Math.abs(x.n) % x.d;
          if (w) ok(q.check(`${sg}${w} ${r}/${x.d}`).correct, `accept: mixed number rejected: ${tag}`);
          let d = x.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
          if (d === 1) ok(q.check(String(x.n / x.d)).correct, `accept: exact decimal rejected: ${tag}`);
          else { const rr = q.check((x.n / x.d).toFixed(2)); ok(!rr.correct && rr.kind === 'round', `reject: rounded decimal not flagged: ${tag}`); }
          ok(q.check(`${2 * x.n}/${2 * x.d}`).kind === 'simplify', `reject: unsimplified fraction not flagged: ${tag}`);
        }
        for (const w of [qa(x, Q(1)), qs(x, Q(1)), Q(-x.n, x.d)]) {
          const t = w.d > 1 ? `${w.n}/${w.d}` : String(w.n), rr = q.check(t);
          ok(!rr.correct && rr.kind === 'wrong' && /Substitute to check/.test(rr.feedback), `reject: wrong value ${t} accepted or no substitution hint: ${tag}`);
        }
        // level rules
        const nums = (q.text.match(/\d+/g) || []).map(Number), both = !qz(E.l.a) && !qz(E.r.a);
        const negk = /(^|[=−] ?|^)−\d*\(/.test(q.text) || / − \d+\(/.test(q.text), minus = /\d − \d+\(/.test(q.text);
        const extra = /\) [+−] \d+(?![\d(])|\d [+−] \d+\(/.test(q.text);
        ok(nums.every(n => n <= 99), `numbers: a number above 99: ${tag}`);
        ok(!/(^|[^\d])1[a-z(]|[^\d]0[a-z]|\+ −|− −|\+ 0(?!\d)|− 0(?!\d)/.test(q.text), `tidy: 1x, 1(, 0x or a double sign: ${tag}`);
        for (const m of q.text.matchAll(/\((\d*)[a-z] [+−] (\d+)\)/g)) ok(g(+(m[1] || 1), +m[2]) === 1, `tidy: a common factor left inside a bracket: ${tag}`);
        if (x.n < 0) st.neg++; if (x.d > 1) st.frac++; if (both) st.both++; if (minus) st.minus++; if (negk) st.negk++; if (extra) st.extra++;
        if (level === 'bronze') {
          ok(/^(\d+\([a-z] [+−] \d+\) = \d+|\d+ = \d+\([a-z] [+−] \d+\))$/.test(q.text) && x.d === 1 && x.n > 0 && moves.length === 2,
            `bronze: k(x ± b) = n, positive whole-number answer, two moves after expanding: ${tag}`);
        } else if (level === 'silver') {
          ok(x.d === 1 && !both && E.l.brackets + E.r.brackets === 1, `silver: one bracket, letter on one side, whole-number answer: ${tag}`);
          ok(negk || extra || /\(\d+[a-z]/.test(q.text), `silver: a negative multiplier, a term after the bracket or ax inside: ${tag}`);
        } else {
          ok(both || x.d > 1 || minus, `gold: letter on both sides, a fraction answer or minus a bracket: ${tag}`);
          ok(x.d <= 5, `gold: fraction answers have small denominators: ${tag}`);
        }
      }
    }
  }
}
ok(stats.silver.neg / stats.silver.n > 0.15, `silver: negative answers ${(100 * stats.silver.neg / stats.silver.n).toFixed(0)}% (want > 15%)`);
ok(stats.silver.negk / stats.silver.n > 0.15, `silver: negative multipliers ${(100 * stats.silver.negk / stats.silver.n).toFixed(0)}% (want > 15%)`);
ok(stats.silver.extra / stats.silver.n > 0.15, `silver: a second step after expanding ${(100 * stats.silver.extra / stats.silver.n).toFixed(0)}% (want > 15%)`);
ok(stats.gold.both / stats.gold.n > 0.5, `gold: letter on both sides ${(100 * stats.gold.both / stats.gold.n).toFixed(0)}% (want > 50%)`);
ok(stats.gold.frac / stats.gold.n > 0.15 && stats.gold.frac / stats.gold.n < 0.45, `gold: fraction answers ${(100 * stats.gold.frac / stats.gold.n).toFixed(0)}% (want 15–45%)`);
ok(stats.gold.minus / stats.gold.n > 0.08, `gold: minus a bracket ${(100 * stats.gold.minus / stats.gold.n).toFixed(0)}% (want > 8%)`);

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
const S = (k, a, b, c, d, o) => ({ k, a: a || 0, b: b || 0, c: c || 0, d: d || 0, o: o ? 1 : 0 }), C = n => S(0, 0, 0, 0, n);
const mk = (l, r, v = 'x') => SK.make({ l, r, v }, 'gold') || SK.make({ l, r, v }, 'silver');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const has = (qq, re, msg) => ok(re.test(qq.steps.map(t => strip(t.html)).join(' | ')), `steps: ${qq.text} ${msg} (${qq.steps.map(t => strip(t.html)).join(' | ')})`);
q = mk(S(3, 1, 2), C(21));
ok(q.text === '3(x + 2) = 21' && q.answerText === 'x = 5', 'make: 3(x + 2) = 21 gives x = 5');
has(q, /3 × x = 3x, 3 × 2 = 6 \| 3x \+ 6 = 21 \| − 6 subtract 6 from both sides3x = 15 \| ÷ 3 divide both sides by 3x = 5/, 'expands then balances');
has(q, /Check in the original: 3\(5 \+ 2\) = 3 × 7 = 21/, 'checks in the original equation');
hint(q, '19/3', /multiply every term in the bracket by 3: 3 × 2 = 6, not 2/, 'forgot to multiply the second term');
hint(q, '9', /if x = 9, the left side is 3\(9 \+ 2\) = 3 × 11 = 33, not 21/, 'substitution hint');
for (const a of ['5', 'x = 5', 'x=5', '5 = x', '10/2'.replace('10/2', '5')]) ok(q.check(a).correct, `checker-accept: 3(x + 2) = 21 accepts "${a}"`);
q = mk(S(4, 1, -5), C(12));
ok(q.text === '4(x − 5) = 12' && q.answerText === 'x = 8', 'make: 4(x − 5) = 12 gives x = 8');
has(q, /4 × \(−5\) = −20/, 'shows 4 × (−5) = −20');
q = mk(S(5, 2, -3), C(25));
ok(q.text === '5(2x − 3) = 25' && q.answerText === 'x = 4', 'make: 5(2x − 3) = 25 gives x = 4');
hint(q, '14/5', /multiply every term in the bracket by 5: 5 × \(−3\) = −15, not −3/, 'forgot to multiply the second term');
hint(q, '40', /40 is the value of 10x, not of x\. One more step: divide both sides by 10/, 'stopped at 10x = 40 (solving hint)');
hint(q, '20', /Multiply the letter term by 5 too: 5 × 2x = 10x/, 'multiplied only the number');
q = mk(S(-2, 1, 4), C(6));
ok(q.text === '−2(x + 4) = 6' && q.answerText === 'x = −7', 'make: −2(x + 4) = 6 gives x = −7');
has(q, /−2 × x = −2x, −2 × 4 = −8 \| −2x − 8 = 6/, 'expands the negative multiplier');
has(q, /−2\(−7 \+ 4\) = −2 × \(−3\) = 6/, 'check with brackets round negatives');
hint(q, '1', /Check the sign when you expand: −2 × 4 = −8\. A negative times a positive is negative/, 'sign error expanding a negative');
q = mk(S(-3, 1, -2), C(9));
ok(q.answerText === 'x = −1', 'make: −3(x − 2) = 9 gives −1');
hint(q, '-5', /−3 × \(−2\) = 6\. A negative times a negative is positive/, 'negative times negative');
q = mk(S(2, 1, 3, 0, 4), C(20));
ok(q.text === '2(x + 3) + 4 = 20' && q.answerText === 'x = 5', 'make: 2(x + 3) + 4 = 20 gives x = 5');
has(q, /2x \+ 6 \+ 4 = 20 \| Collect add the like terms on each side \| 2x \+ 10 = 20/, 'collects after expanding');
has(q, /2\(5 \+ 3\) \+ 4 = 2 × 8 \+ 4 = 20/, 'check line');
q = mk(S(3, 1, 1), S(2, 1, 5));
ok(q.text === '3(x + 1) = 2(x + 5)' && q.answerText === 'x = 7', 'make: 3(x + 1) = 2(x + 5) gives x = 7');
has(q, /3x \+ 3 = 2x \+ 10 \| − 2x subtract 2x from both sides/, 'takes 2x off both sides');
has(q, /left 3\(7 \+ 1\) = 3 × 8 = 24, right 2\(7 \+ 5\) = 2 × 12 = 24/, 'both-sides check');
hint(q, '7/5', /letter term changes sign/, 'moved 2x without changing sign');
q = mk(S(4, 2, -1), S(3, 1, 2, 0, 1));
ok(q.text === '4(2x − 1) = 3(x + 2) + 1' && q.answerText === 'x = 11/5', 'make: 4(2x − 1) = 3(x + 2) + 1 gives x = 11/5');
has(q, /8x − 4 = 3x \+ 6 \+ 1 \| Collect.* \| 8x − 4 = 3x \+ 7/, 'collects the right side');
has(q, /x = 11\/5 also written 2 1\/5 or 2\.2/, 'shows 11/5 as 2 1/5 and 2.2');
for (const a of ['11/5', '2 1/5', '2.2', 'x = 11/5']) ok(q.check(a).correct, `checker-accept: 11/5 accepts "${a}"`);
r = q.check('2.20'); ok(r.correct, 'checker: 2.20 accepted');
q = mk(S(3, 1, 4), S(2, 1, -1));                    // 3(x + 4) = 2(x − 1) -> −14
ok(q.answerText === 'x = −14', 'make: 3(x + 4) = 2(x − 1) gives −14');
q = mk(S(5, 1, 1), S(0, 0, 0, 0, 0));
q = mk(S(2, 1, 1), S(0, 0, 0, 3, 0));               // 2(x + 1) = 3x -> 2
ok(q.text === '2(x + 1) = 3x' && q.answerText === 'x = 2', 'make: 2(x + 1) = 3x gives 2');
q = mk(S(-3, 1, -2, 0, 20, 1), C(5));
ok(q.text === '20 − 3(x − 2) = 5' && q.answerText === 'x = 7', 'make: 20 − 3(x − 2) = 5 gives x = 7');
has(q, /20 − 3x \+ 6 = 5 \| Collect.* \| 26 − 3x = 5/, 'expands minus a bracket');
hint(q, '3', /Check the sign when you expand: −3 × \(−2\) = 6\. A negative times a negative is positive/, '20 − 3x − 6');
hint(q, '39/17', /Multiply before you add or subtract.*not 17\(…\)/, '(20 − 3)(x − 2)');
q = mk(S(3, 1, 1), S(3, 1, 5));
ok(q === null, 'make: 3(x + 1) = 3(x + 5) has no solution and is refused');
q = mk(S(3, 1, 2), C(21));
for (const [a, re] of [['', /Type/], ['y = 5', /letter x/], ['5x', /value of x/], ['5/0', /0 on the bottom/], ['0.333...', /exact/], ['3(5 + 2)', /value of x|whole number/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
for (let i = 0; i < 4000; i++) {                    // fuzz: never throws, always answers
  const chars = '0123456789x=-+./ ½()yab−'; let s = ''; const len = 1 + Math.floor(rnd() * 12);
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
const src = fs.readFileSync(path.join(DIR, 'equations-with-brackets.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: equations-with-brackets.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

const pc = (l, k) => (100 * stats[l][k] / stats[l].n).toFixed(0) + '%';
console.log(`worksheets-equations-brackets: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions substituted back exactly; ` +
  `silver ${pc('silver', 'neg')} negative answers, ${pc('silver', 'negk')} negative multipliers, ${pc('silver', 'extra')} a term after the bracket; ` +
  `gold ${pc('gold', 'both')} both sides, ${pc('gold', 'frac')} fraction answers, ${pc('gold', 'minus')} minus a bracket; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
