// Indices and logarithms generator: every answer recomputed, every level, the worked steps read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("Simplify (3x²)³.", "Evaluate (16/81)^(3/4).",
// "Solve 9^(x) = 27.", "Write log₂ 32 = 5 in index form.", "Write ½ log 36 + log 2 as a single logarithm.",
// "Write log(x²y/z) in terms of ...", "Solve 3^(x) = 20. Give x to 3 significant figures.", the four whole-number
// growth and decay stories and the two models) is read here with this file's own parser and worked out with its own
// exact fractions (and Math.log only where the answer is a rounded decimal). The printed answer is read back the same
// way and compared. Run: node tests/worksheets-indices-and-logarithms.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'indices-and-logarithms.js'));
const SK = L.skills['indices-and-logarithms'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();

// ── exact fractions (this file's own) ──
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return [n / k + 0, d / k]; }
const qa = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qm = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const qd = (a, b) => Q(a[0] * b[1], a[1] * b[0]), qe = (a, b) => a[0] === b[0] && a[1] === b[1], qv = a => a[0] / a[1];
function root(n, k) { if (k === 1) return n; if (n < 0) return k % 2 ? (root(-n, k) == null ? null : -root(-n, k)) : null; for (let t = 0; t <= 1e6; t++) { const p = t ** k; if (p === n) return t; if (p > n) return null; } return null; }
function qpow(a, e) { // exact a^e, e a fraction; null if not exact
  let [n, d] = a, [p, r] = e; if (p < 0) { if (!n) return null; [n, d] = [d, n]; p = -p; }
  const x = root(Math.abs(n), r), y = root(Math.abs(d), r); if (x == null || y == null || (n < 0 && r % 2 === 0)) return null;
  return Q((n < 0 ? -1 : 1) * x ** p * (n < 0 && p % 2 === 0 ? -1 : 1), y ** p);
}
const qt = a => (a[0] < 0 ? '−' : '') + Math.abs(a[0]) + (a[1] > 1 ? '/' + a[1] : '');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
const norm = t => t.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, c => c === '⁻' ? '−' : SUP.indexOf(c) >= 0 ? SUP.indexOf(c) : SUB.indexOf(c)).replace(/[\^()/\s]/g, '');

// ── reading printed maths: 4a², 2a^(1/2), (16/81)^(3/4), √(x³), 1/(4x⁶), log₂ 32 ──
function prep(t) {
  return t.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + m.split('').map(c => c === '⁻' ? '-' : SUP.indexOf(c)).join('') + ')').replace(/−/g, '-').replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/');
}
// monomials {c, v}; implicit multiplication binds tighter than × and ÷ (4a² ÷ 2a = 4a² ÷ (2a)), as printed
function mono(t) {
  const s = prep(t); let i = 0;
  const mk = (c, v) => { const o = {}; for (const k in v) if (v[k][0]) o[k] = v[k]; return { c, v: o }; };
  const mul = (A, B, sg) => { const v = { ...A.v }; for (const k in B.v) { const e = sg < 0 ? [-B.v[k][0], B.v[k][1]] : B.v[k]; v[k] = v[k] ? qa(v[k], e) : e; } return mk(sg < 0 ? qd(A.c, B.c) : qm(A.c, B.c), v); };
  const pw = (A, e) => { const c = qpow(A.c, e); if (!c) throw new Error('inexact ' + t); const v = {}; for (const k in A.v) v[k] = qm(A.v[k], e); return mk(c, v); };
  function atom() {
    const c = s[i]; let m;
    if ((m = s.slice(i).match(/^\d+(?:\.(\d+))?/))) { i += m[0].length; return mk(Q(+m[0].replace('.', ''), 10 ** (m[1] || '').length), {}); }
    if (/[a-z]/.test(c)) { i++; return mk([1, 1], { [c]: [1, 1] }); }
    if (c === '(') { i++; const a = prod(); if (s[i] !== ')') throw new Error('bracket ' + t); i++; return a; }
    const r = { '√': 2, '∛': 3, '∜': 4 }[c]; if (r) { i++; return pw(power(), [1, r]); }
    throw new Error('cannot read "' + t + '" at ' + i);
  }
  function power() { let a = atom(); while (s[i] === '^') { i++; const m = s.slice(i).match(/^\((-?\d+)(?:\/(\d+))?\)/); i += m[0].length; a = pw(a, Q(+m[1], +(m[2] || 1))); } return a; }
  function una() { if (s[i] === '-') { i++; const a = una(); return mk([-a.c[0], a.c[1]], a.v); } return power(); }
  function grp() { let a = una(); while (i < s.length && /[\da-z(√∛∜]/.test(s[i])) a = mul(a, una()); return a; }
  function prod() { let a = grp(); while (s[i] === '*' || s[i] === '/') { const o = s[i++]; a = mul(a, grp(), o === '/' ? -1 : 1); } return a; }
  const a = prod(); if (i !== s.length) throw new Error('left over in ' + t); return a;
}
const meq = (A, B) => qe(A.c, B.c) && Object.keys(A.v).sort().join() === Object.keys(B.v).sort().join() && Object.keys(A.v).every(k => qe(A.v[k], B.v[k]));
const num = t => { const m = mono(t); if (Object.keys(m.v).length) throw new Error('letters in ' + t); return m.c; };
const asc = m => { // a typed form with negative powers, no fraction bar: (1/4)x^(-6)
  const ks = Object.keys(m.v).sort(), c = m.c;
  return (qe(c, [1, 1]) && ks.length ? '' : qe(c, [-1, 1]) && ks.length ? '-' : c[1] > 1 ? '(' + qt(c).replace('−', '-') + ')' : qt(c).replace('−', '-')) + ks.map(k => k + (qe(m.v[k], [1, 1]) ? '' : '^(' + qt(m.v[k]).replace('−', '-') + ')')).join('');
};
const logArg = t => { const m = t.match(/^log(?:([₀₁₂₃₄₅₆₇₈₉]+))?\s*(?:\((.+)\)|(\S+))$/); if (!m) throw new Error('log ' + t); return { b: m[1] ? +m[1].split('').map(c => SUB.indexOf(c)).join('') : 10, x: m[2] || m[3] }; };
function logVal(b, x) { // exact log_b x when it is rational, else null
  const lb = Math.log(b), lx = Math.log(qv(x)), r = lx / lb;
  for (let d = 1; d <= 12; d++) { const n = Math.round(r * d); const p = qpow(Q(b), Q(n, d)); if (p && qe(p, x)) return Q(n, d); }
  return null;
}
const s3 = x => +x.toPrecision(3);
const near3 = x => { const k = Math.floor(Math.log10(Math.abs(x))) - 2, f = Math.abs(x) / 10 ** k; return Math.abs(f - Math.floor(f) - 0.5) < 0.01; };

// ── what each printed question asks, worked out here ──
const CTX = [
  [/^A colony of ([\d,]+) bacteria grows by (\d+)% every hour\. After how many whole hours will there first be more than ([\d,]+) bacteria\?$/, 1, 'hours'],
  [/^A car is worth \$([\d,]+)\. Its value falls by (\d+)% each year\. After how many whole years will it first be worth less than \$([\d,]+)\?$/, -1, 'years'],
  [/^A patient takes ([\d,]+) mg of a medicine\. Each hour the amount in the body falls by (\d+)%\. After how many whole hours will less than ([\d,]+) mg be left\?$/, -1, 'hours'],
  [/^A savings account starts with \$([\d,]+) and earns (\d+)% compound interest each year\. After how many whole years will it first hold more than \$([\d,]+)\?$/, 1, 'years']];
const n_ = s => +s.replace(/,/g, '');
function readQ(t) {
  let m;
  if ((m = t.match(/^Write (.+) as a single power of (\d+)\.$/))) return { kind: 'pw', b: +m[2], want: num(m[1]), expr: m[1] };
  if ((m = t.match(/^Write (.+) as a single power of ([a-z])\.$/))) return { kind: 'w', x: m[2], want: mono(m[1]) };
  if ((m = t.match(/^Simplify (.+)\.$/))) return { kind: 'si', want: mono(m[1]), expr: m[1] };
  if ((m = t.match(/^Evaluate (.+)\.$/)) && !/log/.test(m[1])) return { kind: 'ev', want: num(m[1]), expr: m[1] };
  if ((m = t.match(/^Evaluate (log.+)\.$/)) || (m = t.match(/^Write (.+) as a single logarithm\.$/))) {
    const terms = m[1].replace(/ − /g, ' + −').split(' + '); let b = null, R = [1, 1];
    for (const u of terms) {
      const k = u.match(/^(−)?(½ |\d+ )?(log.*)$/), la = logArg(k[3]), c = k[2] ? (k[2] === '½ ' ? [1, 2] : Q(+k[2])) : [1, 1];
      if (b != null && b !== la.b) throw new Error('mixed bases ' + t); b = la.b;
      const v = qpow(num(la.x), c); R = k[1] ? qd(R, v) : qm(R, v);
    }
    const single = /single logarithm/.test(t);
    return single ? { kind: 'lc', b, want: R } : { kind: /^Evaluate log.* [+−] /.test(t) ? 'le' : 'lv', b, R, want: logVal(b, R) };
  }
  if ((m = t.match(/^Write log\((.+)\) in terms of (.+)\.$/))) { const A = mono(m[1]); return { kind: 'lx', want: A.v, names: m[2] }; }
  if ((m = t.match(/^Write (.+) = (.+) in logarithm form\.$/))) {
    const k = prep(m[1]).match(/^(\d+)\^\((-?\d+)(?:\/(\d+))?\)$/), b = +k[1], e = Q(+k[2], +(k[3] || 1)), x = num(m[2]);
    return { kind: 'il', b, e, x, ok: qe(qpow(Q(b), e), x) };
  }
  if ((m = t.match(/^Write (log.+) = (.+) in index form\.$/))) { const la = logArg(m[1]), x = num(la.x), e = num(m[2]); return { kind: 'li', b: la.b, e, x, ok: qe(qpow(Q(la.b), e), x) }; }
  if ((m = t.match(/^Solve (?:(\d+) × )?([\d.]+)\^\(x(?: ([+−]) (\d+))?\) = ([\d.]+)\. Give x to 3 significant figures\.$/))) {
    const c = +(m[1] || 1), a = +m[2], s = m[3] ? (m[3] === '+' ? 1 : -1) * +m[4] : 0, b = +m[5];
    const x = Math.log(b / c) / Math.log(a) - s; return { kind: 'ls', a, b, c, s, x, want: s3(x) };
  }
  if ((m = t.match(/^Solve (\d+)\^\((\d*)x(?: ([+−]) (\d+))?\) = (.+)\.$/))) {
    const B = +m[1], a = +(m[2] || 1), b = m[3] ? (m[3] === '+' ? 1 : -1) * +m[4] : 0, R = num(m[5]);
    const lr = Math.log(qv(R)) / Math.log(B), x = (lr - b) / a; return { kind: 'eq', B, a, b, R, x };
  }
  if ((m = t.match(/^The (?:number of fish in a lake is modelled by N|mass of a radioactive sample after t days is M) = ([\d,]+) × ([\d.]+)\^\(t\).*Find t when [NM] = ([\d,]+)(?: grams)?\. Give t to 3 significant figures\.$/))) {
    const P = n_(m[1]), gg = +m[2], T = n_(m[3]), x = Math.log(T / P) / Math.log(gg); return { kind: 'gm', P, g: gg, T, x, want: s3(x) };
  }
  for (const [re, dir, unit] of CTX) if ((m = t.match(re))) {
    const P = n_(m[1]), r = +m[2], T = n_(m[3]), gg = 1 + dir * r / 100;
    let n = 0; while (dir > 0 ? P * gg ** n <= T : P * gg ** n >= T) n++; // count, no logs
    return { kind: 'gx', P, g: gg, T, want: n, unit, x: Math.log(T / P) / Math.log(gg) };
  }
  throw new Error('unknown question ' + t);
}

let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 120, NQ = 30, stats = {};
const LV = { bronze: ['pw', 'ev', 'si'], silver: ['ev', 'si', 'w', 'eq'], gold: ['il', 'li', 'lv', 'lc', 'le', 'lx', 'ls', 'gx', 'gm'] };
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, chips: {} };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`, at = q.answerText;
        let P;
        try { P = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(LV[level].includes(P.kind), `level: ${P.kind} at ${level}: ${tag}`);
        const all = q.html + q.answerHtml + q.steps.map(x => L.stepHtml(x)).join(' ');
        ok(!/undefined|NaN|Infinity|null|\[object|−0(?![.\d])|-0\b/.test(all), `junk: undefined, NaN or −0 in the output: ${tag}`);
        ok(norm(strip(q.html)) === norm(q.text) && norm(strip(q.answerHtml)) === norm(at), `html: the html (${strip(q.html)} = ${strip(q.answerHtml)}) does not match the text: ${tag}`);
        // printed answer = worked out here
        let right = false, forms = [at, ' ' + at + ' '], wrong = [];
        try {
          if (P.kind === 'pw') {
            const m = at.match(/^(\d+)([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/); right = !!m && +m[1] === P.b && qe(num(at), P.want);
            const e = +prep(at).match(/\^\((-?\d+)\)/)[1]; forms.push(`${P.b}^${e}`, `${P.b}^(${e})`); wrong.push(`${P.b}^${e + 1}`, `${P.b}^${-e}`);
            const v = num(at); if (v[1] === 1 && Math.abs(v[0]) < 1e7) { const r = q.check(String(v[0])); ok(!r.correct && r.kind === 'form', `form: the value ${v[0]} typed as a number should be nudged to a power: ${tag}`); }
            const mm = P.expr.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) × \d+([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
            if (mm) { const a = num('1' + mm[2])[0] ? +prep('x' + mm[2]).match(/\((-?\d+)\)/)[1] : 0, b = +prep('x' + mm[3]).match(/\((-?\d+)\)/)[1];
              if (a * b !== a + b) { const r = q.check(`${P.b}^${a * b}`); ok(/add the indices/.test(strip(r.feedback)), `hint: multiplied powers should say add: ${strip(r.feedback)}: ${tag}`); } }
          } else if (P.kind === 'ev') {
            right = qe(num(at), P.want); const v = P.want;
            if (v[1] > 1 && [2, 5].reduce((d, p) => { while (d % p === 0) d /= p; return d; }, v[1]) === 1) forms.push(String(v[0] / v[1]));
            wrong.push(qt(qa(v, [1, 1])).replace('−', '-'), qt([-v[0], v[1]]).replace('−', '-'));
            if (v[0] !== v[1] && v[0] !== -v[1]) wrong.push(qt(Q(v[1], v[0])).replace('−', '-'));
            if (/⁻/.test(P.expr) && !/×|÷/.test(P.expr) && v[0] > 0) { const r = q.check(qt([-v[1], v[0]]).replace('−', '-')); ok(!r.correct && /negative|one over|flip/i.test(strip(r.feedback)), `hint: a negative power made negative: ${strip(r.feedback)}: ${tag}`); }
            const fe = P.expr.match(/^(\(?[\d/]+\)?)\^\((−?)(\d+)\/(\d+)\)$/);
            if (fe) { const B = num(fe[1]), sl = qm(B, Q((fe[2] ? -1 : 1) * +fe[3], +fe[4])); if (!qe(sl, v) && !qe(sl, Q(v[1], v[0])) && sl[0] > 0) { const r = q.check(qt(sl)); ok(/not a multiplication/.test(strip(r.feedback)), `hint: base × index: ${strip(r.feedback)}: ${tag}`); } }
          } else if (P.kind === 'si' || P.kind === 'w') {
            const A = mono(at); right = meq(A, P.want); forms.push(asc(P.want)); if (P.kind === 'w') forms.splice(0, 2, asc(P.want));
            const k0 = Object.keys(P.want.v)[0];
            wrong.push(asc({ c: qa(P.want.c, [1, 1]), v: P.want.v }), asc({ c: P.want.c, v: { ...P.want.v, [k0]: qa(P.want.v[k0], [1, 1]) } }));
            if (P.kind === 'si' && !/×|÷/.test(P.expr)) { const r = q.check(P.expr.replace(/−/g, '-').replace(/\./g, '')); ok(!r.correct && r.kind === 'form', `form: the question typed back should be "not simplified": ${strip(r.feedback)}: ${tag}`); }
            const pm = P.kind === 'si' && P.expr.match(/^\((\d+)([a-z].*)\)([²³⁴])$/);
            if (pm) { const n = SUP.indexOf(pm[3]), c = +pm[1]; if (c > 1 && c * n !== c ** n) { const r = q.check(asc({ c: Q(c * n), v: P.want.v })); ok(/gets the power too/.test(strip(r.feedback)), `hint: the number in the bracket: ${strip(r.feedback)}: ${tag}`); } }
          } else if (P.kind === 'eq') {
            const m = at.match(/^x = (.+)$/), v = num(m[1]); right = Math.abs(qv(v) - P.x) < 1e-9;
            forms.push(qt(v).replace('−', '-'), 'x=' + qt(v).replace('−', '-'));
            if (v[1] > 1 && [2, 5].reduce((d, p) => { while (d % p === 0) d /= p; return d; }, v[1]) === 1) forms.push(String(v[0] / v[1]));
            wrong.push(qt(qa(v, [1, 1])).replace('−', '-'), qt(qa(v, [-1, 2])).replace('−', '-'));
          } else if (P.kind === 'il' || P.kind === 'li') {
            ok(P.ok, `question: the statement in the question is false: ${tag}`);
            const lg = `log_${P.b} ${qt(P.x).replace('−', '-')} = ${qt(P.e).replace('−', '-')}`, ix = `${P.b}^(${qt(P.e).replace('−', '-')}) = ${qt(P.x).replace('−', '-')}`;
            if (P.kind === 'il') { right = at === `log${String(P.b).split('').map(d => SUB[d]).join('')}${P.x[1] > 1 ? '(' + qt(P.x) + ')' : ' ' + qt(P.x)} = ${qt(P.e)}`; forms.push(lg, `log${P.b}(${qt(P.x).replace('−', '-')})=${qt(P.e).replace('−', '-')}`, `${qt(P.e).replace('−', '-')} = log_${P.b} ${qt(P.x).replace('−', '-')}`);
              const r = q.check(`log_${P.b} ${qt(P.e).replace('−', '-')} = ${qt(P.x).replace('−', '-')}`); if (!qe(P.e, P.x) && P.e[0] > 0) ok(!r.correct && /Swapped/.test(r.feedback), `hint: swapped log: ${r.feedback}: ${tag}`);
              const r2 = q.check(ix); ok(!r2.correct && r2.kind === 'form', `form: index form typed back: ${tag}`); }
            else { right = qe(num(at.split(' = ')[0]), P.x) && qe(num(at.split(' = ')[1]), P.x) && at.startsWith(P.b + ''); forms.push(ix, `${qt(P.x).replace('−', '-')} = ${P.b}^(${qt(P.e).replace('−', '-')})`);
              const r2 = q.check(lg); ok(!r2.correct && r2.kind === 'form', `form: log form typed back: ${tag}`); }
            wrong.push(P.kind === 'il' ? `log_${P.b} ${qt(P.x).replace('−', '-')} = ${qt(qa(P.e, [1, 1])).replace('−', '-')}` : `${P.b}^(${qt(qa(P.e, [1, 1])).replace('−', '-')}) = ${qt(P.x).replace('−', '-')}`);
          } else if (P.kind === 'lv' || P.kind === 'le') {
            ok(P.want != null, `question: the log is not a nice number: ${tag}`);
            right = qe(num(at), P.want); if (P.want[1] > 1 && [2, 5].reduce((d, p) => { while (d % p === 0) d /= p; return d; }, P.want[1]) === 1) forms.push(String(P.want[0] / P.want[1]));
            wrong.push(qt(qa(P.want, [1, 1])).replace('−', '-')); if (P.want[0]) wrong.push(qt(Q(-P.want[0], P.want[1])).replace('−', '-'));
          } else if (P.kind === 'lc') {
            ok(P.want[1] === 1 && logVal(P.b, P.want) == null, `question: the single log should be a whole number that is not a power of the base: ${tag}`);
            const la = logArg(at); right = la.b === P.b && qe(num(la.x), P.want);
            forms.push(`log_${P.b} ${P.want[0]}`, `log${P.b}(${P.want[0]})`); if (P.b === 10) forms.push(`log ${P.want[0]}`, `lg ${P.want[0]}`, `log(${P.want[0]})`);
            else { const r = q.check(`log ${P.want[0]}`); ok(!r.correct && r.kind === 'form', `form: the base left out: ${tag}`); }
            wrong.push(`log_${P.b} ${P.want[0] + 1}`);
            const plus = q.text.match(/^Write log(\S*) (\d+) \+ log\S* (\d+) as/); if (plus && +plus[2] + +plus[3] !== P.want[0]) { const r = q.check(`log_${P.b} ${+plus[2] + +plus[3]}`); ok(/not log\(a \+ b\)/.test(strip(r.feedback)), `hint: added the numbers: ${strip(r.feedback)}: ${tag}`); }
          } else if (P.kind === 'lx') {
            const got = {}; at.replace(/ − /g, ' + −').split(' + ').forEach(u => { const k = u.match(/^(−)?(½ |\d+ )?log ([a-z])$/); got[k[3]] = Q((k[1] ? -1 : 1) * (k[2] === '½ ' ? 1 : k[2] ? +k[2] : 1), k[2] === '½ ' ? 2 : 1); });
            right = Object.keys(P.want).length === Object.keys(got).length && Object.keys(P.want).every(k => got[k] && qe(got[k], P.want[k]));
            ok(P.names === Object.keys(P.want).sort().map(k => 'log ' + k).join(', ').replace(/, (log \w)$/, ' and $1'), `question: the letters listed (${P.names}) differ: ${tag}`);
            const tx = ks => ks.map((k, i) => { const c = P.want[k]; return (c[0] < 0 ? '-' : i ? '+' : '') + (qe([Math.abs(c[0]), c[1]], [1, 1]) ? '' : qt([Math.abs(c[0]), c[1]])) + 'log' + k; }).join('');
            forms.push(tx(Object.keys(P.want)), tx(Object.keys(P.want)).replace(/1\/2/g, '0.5'), tx(Object.keys(P.want)).replace(/log/g, ' log ').replace(/1\/2/g, '½'));
            const neg = Object.keys(P.want).find(k => P.want[k][0] < 0);
            if (neg) { const r = q.check(tx(Object.keys(P.want)).replace('-log' + neg, '+log' + neg).replace(/-(\d+)log/, (m0, d) => '+' + d + 'log')); ok(!r.correct && /minus|power|Split|root/.test(strip(r.feedback)), `hint: denominators added: ${strip(r.feedback)}: ${tag}`); }
            const k0 = Object.keys(P.want)[0]; wrong.push(tx(Object.keys(P.want)).replace('log' + k0, 'log' + k0 + '+log' + k0));
          } else if (P.kind === 'ls' || P.kind === 'gm') {
            ok(!near3(P.x), `edge: ${P.x} sits on a rounding edge: ${tag}`);
            const v = P.kind === 'ls' ? 'x' : 't', m = at.match(new RegExp('^' + v + ' = (−?[\\d.]+)$'));
            right = !!m && +m[1].replace('−', '-') === P.want && m[1].replace(/^−?0?\.?0*/, '').replace('.', '').length === 3;
            forms.push(String(P.want), `${v}=${P.want}`); const more = q.check(P.x.toFixed(5)); ok(!more.correct && more.kind === 'form', `form: 5 decimal places should be nudged to round: ${tag}`);
            const up = s3(P.x + Math.abs(P.want) / 100); wrong.push(String(up), String(-P.want));
            if (P.kind === 'ls') { const sl = s3(Math.log10(P.b / P.c / P.a) - P.s); if (Math.abs(sl - P.want) > 1e-6 && Math.abs(sl) > 1e-9) { const r = q.check(String(sl)); ok(/Divide the logs/.test(strip(r.feedback)), `hint: log(b ÷ a): ${strip(r.feedback)}: ${tag}`); } }
          } else if (P.kind === 'gx') {
            right = at === `${P.want} ${P.unit}`; forms.push(String(P.want), `n = ${P.want}`, `${P.want} ${P.unit.replace(/s$/, '')}`);
            ok(Math.abs(P.x - Math.round(P.x)) > 0.04, `edge: the exact answer ${P.x} is too close to a whole number: ${tag}`);
            const r = q.check(String(P.want - 1)); ok(!r.correct && /Round up|Not yet/.test(strip(r.feedback)), `hint: one short: ${strip(r.feedback)}: ${tag}`);
            wrong.push(String(P.want + 1));
          }
        } catch (e) { ok(false, `read: ${e.message}: ${tag}`); continue; }
        ok(right, `value: printed ${at} is not the answer worked out here: ${tag}`);
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        for (const w of wrong) { const r = q.check(w); ok(!r.correct && typeof r.feedback === 'string' && strip(r.feedback).length > 12, `reject: "${w}" accepted or no hint (${strip(r.feedback || '')}): ${tag}`); }
        for (const w of ['', 'y y', 'abc', '((', '1,2', '^']) { const r = q.check(w); ok(!r.correct, `reject: "${w}" accepted: ${tag}`); }

        // ── the worked steps ──
        const Hs = q.steps.map(x => L.stepHtml(x)), last = strip(Hs[Hs.length - 1]);
        ok(Hs.length >= 2 || P.kind === 'li' || P.kind === 'il', `steps: only ${Hs.length} step: ${tag}`);
        ok(last.endsWith(strip(q.answerHtml)), `steps: the last line (${last}) does not end with the answer: ${tag}`);
        const chips = Hs.map(h => (h.match(/wix-r(\w)"><span class="wix-chip">([^<]*)</) || []).slice(1)).filter(x => x.length);
        chips.forEach(([c, n]) => { st.chips[n] = (st.chips[n] || 0) + 1; });
        const has = n => chips.some(x => x[1] === n);
        if (P.kind === 'pw') ok(has(/ × \d+/.test(P.expr) ? 'add the powers' : / ÷ /.test(P.expr) ? 'subtract the powers' : 'multiply the powers'), `steps: the law chip is missing: ${tag}`);
        if (P.kind === 'ev' && /\^\(/.test(P.expr)) ok(has('root'), `steps: no root step for a fractional index: ${tag}`);
        if (P.kind === 'ev' && /⁻|\^\(−/.test(P.expr) && !/×|÷/.test(P.expr)) ok(has('negative power'), `steps: no negative power step: ${tag}`);
        if (P.kind === 'eq') ok(has('match the powers') && has('same base'), `steps: same base and match the powers: ${tag}`);
        if (P.kind === 'lc' || P.kind === 'le') { if (/ \+ log/.test(q.text)) ok(has('product law'), `steps: no product law: ${tag}`); if (/ − (\d )?log/.test(q.text)) ok(has('quotient law'), `steps: no quotient law: ${tag}`); }
        { const sa = Hs.map(strip).join(' | '); ok(!/(?:check|because) (\d+) = \1(?!\d)/.test(sa), `steps: a check without its power (10 = 10, not 10¹ = 10): ${sa}: ${tag}`); }
        if (P.kind === 'lc' || P.kind === 'le') { const args = [...q.text.matchAll(/log(?:_\d+|[₀-₉]+)? (\d+)/g)].map(m => m[1]); ok(new Set(args).size === args.length, `gold: two logs of the same number (${args}): ${tag}`); }
        if (P.kind === 'ls' || P.kind === 'gm' || P.kind === 'gx') ok(has('take logs'), `steps: no take logs: ${tag}`);
        if (P.kind === 'ls') ok(has('power law') && has('3 s.f.'), `steps: power law and rounding: ${tag}`);
        if (P.kind === 'gx') { const ck = strip(Hs[Hs.length - 2]), mm = ck.match(/after (\d+): ([\d,.]+) \(not yet\); after (\d+): ([\d,.]+) ✓/);
          if (ok(!!mm, `steps: no check line (${ck}): ${tag}`)) { const a1 = n_(mm[2]), a2 = n_(mm[4]), up = P.g > 1; ok(+mm[3] === P.want && (up ? a1 <= P.T && a2 > P.T : a1 >= P.T && a2 < P.T), `steps: the check line does not show the target being passed: ${ck}: ${tag}`); } }
        for (const h of Hs) if (/wix-row wix-r/.test(h)) ok(/wix-r[a-z] /.test(h) || /wix-r[a-z]"/.test(h), `colour: a step without a law colour: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(share('bronze', 'pw') > 0.15 && share('bronze', 'ev') > 0.2 && share('bronze', 'si') > 0.3, `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(share('silver', 'ev') > 0.2 && share('silver', 'si') > 0.2 && share('silver', 'w') > 0.03 && share('silver', 'eq') > 0.15, `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(['il', 'li', 'lv', 'lc', 'le', 'lx', 'ls', 'gx', 'gm'].every(k => share('gold', k) > 0.02), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) { const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length; ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`); }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples and named slips ──
const mk = z => SK.make(JSON.parse(JSON.stringify(z)));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `example: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const is = (qq, t, a) => ok(qq && qq.text === t && qq.answerText === a, `example: ${t} = ${a} (got ${qq && qq.text} = ${qq && qq.answerText})`);
q = mk({ k: 'pw', b: 5, o: 'm', m: 4, n: 3 }); is(q, 'Write 5⁴ × 5³ as a single power of 5.', '5⁷'); hint(q, '5^12', /add the indices/, 'multiplied'); hint(q, '25^7', /Keep the base/, 'bases multiplied');
q = mk({ k: 'si', o: 'p', A: [3, { x: [2, 1] }], n: 3 }); is(q, 'Simplify (3x²)³.', '27x⁶'); hint(q, '9x^6', /gets the power too/, '3 × 3'); hint(q, '27x^5', /multiply the powers/, 'added powers');
q = mk({ k: 'si', o: 'd', A: [12, { x: [5, 1], y: [3, 1] }], B: [4, { x: [2, 1], y: [1, 1] }] }); is(q, 'Simplify 12x⁵y³ ÷ 4xy.'.replace('4xy', '4x²y'), '3x³y²');
q = mk({ k: 'ev', f: 'n', b: 2, n: 3 }); is(q, 'Evaluate 2⁻³.', '1/8'); for (const a of ['1/8', '0.125']) ok(q.check(a).correct, `example: 2⁻³ accepts ${a}`); hint(q, '-8', /does not make the answer negative/, 'negative'); hint(q, '-6', /negative/, '2 × −3');
q = mk({ k: 'ev', f: 'z', a: 7, c: 3, n: 2 }); is(q, 'Evaluate 7⁰ × 3².', '9');
q = mk({ k: 'si', o: 'p', A: [2, { x: [3, 1] }], n: -2 }); is(q, 'Simplify (2x³)⁻².', '1/(4x⁶)'); for (const a of ['1/(4x^6)', '(1/4)x^-6', '0.25x^(-6)', '1/4x^6']) ok(q.check(a).correct, `example: (2x³)⁻² accepts ${a}`);
q = mk({ k: 'fe', p: 2, r: 1, d: 3, n: 2 }); is(q, 'Evaluate 8^(2/3).', '4'); hint(q, '16/3', /not a multiplication/, '8 × 2/3');
q = mk({ k: 'fe', p: 3, r: 1, d: 3, n: -1 }); is(q, 'Evaluate 27^(−1/3).', '1/3'); hint(q, '-3', /negative/, 'negative');
q = mk({ k: 'fe', p: 2, r: 3, d: 4, n: 3 }); is(q, 'Evaluate (16/81)^(3/4).', '8/27');
q = mk({ k: 'fs', o: 'm', A: [1, { x: [1, 2] }], B: [1, { x: [3, 2] }] }); is(q, 'Simplify x^(1/2) × x^(3/2).', 'x²');
q = mk({ k: 'fs', o: 'p', A: [8, { x: [6, 1] }], n: [2, 3] }); is(q, 'Simplify (8x⁶)^(2/3).', '4x⁴');
q = mk({ k: 'fs', o: 'w', d: 3, p: 2, x: 'x', A: [1, {}] }); is(q, 'Write ∛(x²) as a single power of x.', 'x^(2/3)'); hint(q, 'x^(3/2)', /Upside down/, 'flipped');
q = mk({ k: 'eq', c: 2, m: 1, a: 1, b: 0, n: 5 }); is(q, 'Solve 2^(x) = 32.', 'x = 5');
q = mk({ k: 'eq', c: 3, m: 2, a: 1, b: 0, n: 3 }); is(q, 'Solve 9^(x) = 27.', 'x = 3/2'); for (const a of ['3/2', '1.5', 'x = 1.5', 'x=3/2']) ok(q.check(a).correct, `example: 9^x = 27 accepts ${a}`); hint(q, '3', /Write 9 as a power of 3/, 'not matched');
q = mk({ k: 'cv', dir: 'il', b: 3, n: 4 }); is(q, 'Write 3⁴ = 81 in logarithm form.', 'log₃ 81 = 4'); hint(q, 'log_3 4 = 81', /Swapped/, 'swapped');
q = mk({ k: 'cv', dir: 'li', b: 2, n: 5 }); is(q, 'Write log₂ 32 = 5 in index form.', '2⁵ = 32');
q = mk({ k: 'lv', c: 2, m: 3, j: 2 }); is(q, 'Evaluate log₈ 4.', '2/3'); hint(q, '3/2', /Upside down/, 'flipped');
q = mk({ k: 'lv', c: 10, m: 1, j: -3 }); is(q, 'Evaluate log 0.001.', '−3');
q = mk({ k: 'lc', b: 10, t: [[[1, 2], 36], [1, 2]] }); is(q, 'Write ½ log 36 + log 2 as a single logarithm.', 'log 12');
q = mk({ k: 'lc', b: 10, t: [[2, 3], [1, 5]] }); is(q, 'Write 2 log 3 + log 5 as a single logarithm.', 'log 45'); hint(q, 'log 30', /power law/, '2 log 3 = log 6'); hint(q, 'log 8', /not log\(a \+ b\)/, 'added');
q = mk({ k: 'le', b: 2, t: [[1, 40], [-1, 5]] }); is(q, 'Evaluate log₂ 40 − log₂ 5.', '3'); hint(q, '8', /evaluate the single log/, 'stopped at log 8');
q = mk({ k: 'lx', e: { x: [2, 1], y: [1, 1], z: [-1, 1] } }); is(q, 'Write log(x²y/z) in terms of log x, log y and log z.', '2 log x + log y − log z');
for (const a of ['2logx+logy-logz', '2 log x + log y - log z', 'log y + 2 log x - log z']) ok(q.check(a).correct, `example: log(x²y/z) accepts ${a}`);
hint(q, '2 log x + log y + log z', /minus/, 'sign'); hint(q, 'log x + log y - log z', /power law/, 'no power'); r = q.check('log x^2 + log y - log z'); ok(!r.correct && r.kind === 'form', 'example: log x^2 is not finished');
q = mk({ k: 'ls', a: 3, b: 20 }); is(q, 'Solve 3^(x) = 20. Give x to 3 significant figures.', 'x = 2.73'); for (const a of ['2.73', 'x = 2.73']) ok(q.check(a).correct, `example: 3^x = 20 accepts ${a}`);
r = q.check('2.7268'); ok(!r.correct && r.kind === 'form', 'example: 2.7268 should be rounded'); hint(q, '0.824', /Divide the logs/, 'log(20/3)'); hint(q, '2.72', /rounded/, 'cut off');
q = mk({ k: 'gx', f: 0, P: 500, r: 12, T: 2000 }); is(q, 'A colony of 500 bacteria grows by 12% every hour. After how many whole hours will there first be more than 2,000 bacteria?', '13 hours'); hint(q, '12', /Round up|Not yet/, 'rounded down');
q = mk({ k: 'gx', f: 1, P: 18000, r: 15, T: 6000 }); ok(q && q.answerText === '7 years', `example: car 18,000 falling 15% under 6,000 after 7 years (got ${q && q.answerText})`);
q = mk({ k: 'gx', f: 4, P: 240, g: 1.08, T: 600 }); ok(q && q.answerText === 't = 11.9', `example: fish 240 × 1.08^t = 600 at t = 11.9 (got ${q && q.answerText})`);
// fuzz
const pool = [mk({ k: 'pw', b: 5, o: 'm', m: 4, n: 3 }), mk({ k: 'si', o: 'p', A: [3, { x: [2, 1] }], n: 3 }), mk({ k: 'cv', dir: 'il', b: 3, n: 4 }), mk({ k: 'lx', e: { x: [2, 1], y: [1, 1], z: [-1, 1] } }), mk({ k: 'ls', a: 3, b: 20 }), mk({ k: 'lc', b: 2, t: [[1, 3], [1, 5]] }), mk({ k: 'gx', f: 0, P: 500, r: 12, T: 2000 })];
for (let i = 0; i < 3000; i++) {
  const chars = '0123456789-−+./^()xyz_log √½ =×÷*'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) { let res; try { res = qq.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing on ${qq.text}`); }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'indices-and-logarithms.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 37 * 1024, `size: indices-and-logarithms.js is ${bytes} bytes (budget 37 KB: the online page's JS budget is 110 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-indices-and-logarithms: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed; ` +
  `gold ${JSON.stringify(stats.gold.kinds)}; law chips ${Object.keys(Object.assign({}, stats.bronze.chips, stats.silver.chips, stats.gold.chips)).length}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
