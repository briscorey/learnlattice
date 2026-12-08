// Inequalities generator: every answer recomputed, every level, every balance line, the number line, the checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("5 − 2x ≥ 1",
// "−3 < 2x + 1 ≤ 9", "Integers with …", "Largest integer with …") is read here, solved here with exact fractions
// AND checked by brute force (hundreds of test values put into the printed question must fit the printed answer
// exactly when they fit the question). Every worked line must have the same solution set as the question.
// Run: node tests/worksheets-inequalities.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'inequalities.js'));
const SK = L.skills['inequalities'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions and a reader for the printed text ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d === 0) throw new Error('divide by 0'); if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d, qc = (a, b) => a.n * b.d - b.n * a.d, qneg = a => Q(-a.n, a.d);
const qv = a => a.n / a.d;
function numQ(s) {
  s = s.replace(/−/g, '-').trim(); const neg = s[0] === '-'; s = s.replace(/^[-+]/, '');
  if (!/^\d+(\.\d+)?(\/\d+)?$/.test(s)) throw new Error('not a number: ' + s);
  let v; if (s.includes('/')) { const [a, b] = s.split('/'); v = Q(+a, +b); } else { const [w, f = ''] = s.split('.'); v = Q(+(w + f), 10 ** f.length); }
  return neg ? qneg(v) : v;
}
function evalSide(t, x) {     // a linear side such as "5 − 2x", "x/3 + 1", "3y − 4" at a value
  const s = t.replace(/−/g, '-').replace(/\s+/g, ''); let i = 0;
  function expr() { let v = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const r = term(); v = o === '+' ? qa(v, r) : qs(v, r); } return v; }
  function term() { let v = atom(); for (;;) { if (s[i] === '/') { i++; v = qd(v, atom()); } else if (s[i] && /[a-z]/.test(s[i])) v = qm(v, atom()); else return v; } }
  function atom() {
    const c = s[i];
    if (c === '-') { i++; return qneg(atom()); }
    if (/[a-z]/.test(c)) { i++; return x; }
    const m = s.slice(i).match(/^\d+/); if (!m) throw new Error('cannot read ' + t); i += m[0].length; return Q(+m[0]);
  }
  const v = expr(); if (i !== s.length) throw new Error('cannot read the end of ' + t); return v;
}
const holds = (a, o, b) => { const c = qc(a, b); return o === '<' ? c < 0 : o === '≤' ? c <= 0 : o === '>' ? c > 0 : c >= 0; };
function readIneq(t) {        // "A op B" or "A op B op C" -> {fits(x), letter, parts}
  const parts = t.split(/ ([<>≤≥]) /), letter = (t.match(/[a-z]/) || [])[0];
  if (parts.length === 3) return { letter, parts, fits: x => holds(evalSide(parts[0], x), parts[1], evalSide(parts[2], x)) };
  if (parts.length === 5) return { letter, parts, fits: x => holds(evalSide(parts[0], x), parts[1], evalSide(parts[2], x)) && holds(evalSide(parts[2], x), parts[3], evalSide(parts[4], x)) };
  throw new Error('cannot read inequality ' + t);
}
// solve it here: the boundary from the linear function f(x) = left − right (or the middle), direction from its slope
function solveQ(I) {
  const p = I.parts, lin = s => ({ b: evalSide(s, Q(0)), a: qs(evalSide(s, Q(1)), evalSide(s, Q(0))) });
  const one = (A, o, B) => { // A(x) o B(x)
    const fa = lin(A), fb = lin(B), a = qs(fa.a, fb.a), b = qs(fb.b, fa.b); // a x o b
    if (a.n === 0) throw new Error('no letter');
    let op = o, c = qd(b, a); if (a.n < 0) op = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[o];
    return op === '<' || op === '≤' ? { hi: c, hI: op === '≤' } : { lo: c, li: op === '≥' };
  };
  if (p.length === 3) return one(p[0], p[1], p[2]);
  const A = one(p[0], p[1], p[2]), B = one(p[2], p[3], p[4]);
  return { lo: A.lo || B.lo, li: A.lo ? A.li : B.li, hi: A.hi || B.hi, hI: A.hi ? A.hI : B.hI };
}
const inS = (S, x) => (!S.lo || (S.li ? qc(x, S.lo) >= 0 : qc(x, S.lo) > 0)) && (!S.hi || (S.hI ? qc(x, S.hi) <= 0 : qc(x, S.hi) < 0));
function readSetText(t, v) {  // printed answers: "x < 5", "x ≥ −7/5", "−2 < x ≤ 4"
  const p = t.split(' ');
  if (p.length === 3 && p[0] === v) { const c = numQ(p[2]), o = p[1]; return o === '<' || o === '≤' ? { hi: c, hI: o === '≤' } : { lo: c, li: o === '≥' }; }
  if (p.length === 5 && p[2] === v && /[<≤]/.test(p[1]) && /[<≤]/.test(p[3])) return { lo: numQ(p[0]), li: p[1] === '≤', hi: numQ(p[4]), hI: p[3] === '≤' };
  throw new Error('cannot read answer ' + t);
}
const sameS = (A, B) => ['lo', 'hi'].every(k => !A[k] === !B[k] && (!A[k] || qe(A[k], B[k]))) && (!A.lo || !A.li === !B.li) && (!A.hi || !A.hI === !B.hI);
const strip = h => String(h).replace(/<svg.*?<\/svg>/g, '').replace(/<span class="wsi-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const tx = v => (v.n < 0 ? '-' : '') + Math.abs(v.n) + (v.d > 1 ? '/' + v.d : '');
const TESTS = []; for (let k = -60; k <= 60; k++) for (const d of [1, 2, 3, 4, 5, 7]) TESTS.push(Q(k, d));
let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, flip: 0, both: 0, frac: 0, neg: 0, lines: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        const m = q.text.match(/^(Integers with |Largest integer with |Smallest integer with )?(.+)$/);
        const kind = !m[1] ? (/ [<>≤≥] .* [<>≤≥] /.test(m[2]) ? 'dbl' : 'one') : m[1][0] === 'I' ? 'int' : 'end';
        st.kinds[kind] = (st.kinds[kind] || 0) + 1;
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b> (the online mode puts a tick before every <b> in its feedback): ${tag}`);
        let I, S;
        try { I = readIneq(m[2]); S = solveQ(I); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        const v = I.letter;
        // brute force: the solution set really is the set of values that fit
        ok(TESTS.every(x => I.fits(x) === inS(S, x)), `solve: this file's own solution disagrees with brute force: ${tag}`);
        if (kind === 'one' || kind === 'dbl') {
          let A; try { A = readSetText(q.answerText, v); } catch (e) { ok(false, `answer: ${e.message}: ${tag}`); continue; }
          ok(sameS(A, S), `value: the printed answer is not the solution set: ${tag}`);
          ok(TESTS.every(x => I.fits(x) === inS(A, x)), `value: a test value fits the question but not the answer (or the other way): ${tag}`);
          ok(strip(q.answerHtml) === q.answerText, `html: the answer html differs from the text: ${tag}`);
          if ([S.lo, S.hi].some(b => b && b.d > 1)) st.frac++;
          if ([S.lo, S.hi].some(b => b && b.n < 0)) st.neg++;
          // accepted forms
          const asc = q.answerText.replace(/−/g, '-'), forms = [q.answerText, asc, asc.replace(/\s+/g, ''), asc.replace(/≤/g, '<=').replace(/≥/g, '>='), ' ' + asc.replace(/≤/g, '=<').replace(/≥/g, '=>') + ' '];
          const p = asc.split(' '), rev = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
          if (p.length === 3) forms.push(`${p[2]} ${rev[p[1]]} ${v}`, `${p[2]}${rev[p[1]]}${v}`.replace(/≤/g, '<=').replace(/≥/g, '>='));
          else forms.push(`${p[4]} ${rev[p[3]]} ${v} ${rev[p[1]]} ${p[0]}`, `${v} ${rev[p[1]]} ${p[0]} and ${v} ${p[3]} ${p[4]}`, `${v} ${p[3]} ${p[4]}, ${v} ${rev[p[1]]} ${p[0]}`);
          for (const b of [S.lo, S.hi]) if (b && b.d > 1) {
            let dd = b.d; while (dd % 2 === 0) dd /= 2; while (dd % 5 === 0) dd /= 5;
            if (dd === 1) forms.push(asc.replace(tx(b), String(qv(b))));
            if (Math.abs(b.n) > b.d) forms.push(asc.replace(tx(b), (b.n < 0 ? '-' : '') + Math.floor(Math.abs(b.n) / b.d) + ' ' + (Math.abs(b.n) % b.d) + '/' + b.d));
          }
          for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
          // rejected: the sign turned round, the end included or not, the boundary off by one, just the boundary
          const flipS = x => x.lo && x.hi ? null : x.lo ? { hi: x.lo, hI: x.li } : { lo: x.hi, li: x.hI };
          const wrongs = [{ ...S, li: !S.li, hI: !S.hI }];
          if (!(S.lo && S.hi)) wrongs.push(flipS(S), S.lo ? { lo: qa(S.lo, Q(1)), li: S.li } : { hi: qs(S.hi, Q(1)), hI: S.hI });
          else wrongs.push({ ...S, lo: qs(S.lo, Q(1)) }, { ...S, hi: qa(S.hi, Q(1)) });
          for (const W of wrongs) {
            const t = W.lo && W.hi ? `${tx(W.lo)} ${W.li ? '<=' : '<'} ${v} ${W.hI ? '<=' : '<'} ${tx(W.hi)}` : W.hi ? `${v} ${W.hI ? '<=' : '<'} ${tx(W.hi)}` : `${v} ${W.li ? '>=' : '>'} ${tx(W.lo)}`;
            const r = q.check(t); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 30, `reject: "${t}" accepted or no hint (${r.kind}): ${tag}`);
            ok(/(true|false)\.$/.test(strip(r.feedback)) || /included|turn round|sign/.test(strip(r.feedback)), `hint: "${t}" gets no test value or sign advice (${strip(r.feedback)}): ${tag}`);
          }
          { const b = S.lo || S.hi, r = q.check(`${v} = ${tx(b)}`); ok(!r.correct && r.kind === 'parse' && /boundary/.test(r.feedback), `reject: "${v} = boundary" is not explained: ${tag}`); }
          // the sign flip gets named: one side has the letter, with a negative number in front, and no letter on the other side
          if (kind === 'one') {
            const sides = [I.parts[0], I.parts[2]], ha = sides.map(sd => /[a-z]/.test(sd));
            const coef = sd => qs(evalSide(sd, Q(1)), evalSide(sd, Q(0)));
            if (ha[0] !== ha[1] && coef(sides[ha[0] ? 0 : 1]).n < 0) {
              st.flip++;
              const r = q.check((() => { const W = flipS(S); return W.hi ? `${v} ${W.hI ? '<=' : '<'} ${tx(W.hi)}` : `${v} ${W.li ? '>=' : '>'} ${tx(W.lo)}`; })());
              ok(/turn round/.test(strip(r.feedback)), `hint: forgetting the flip after dividing by a negative is not named: ${tag}`);
            }
            if (ha[0] && ha[1]) st.both++;
          } else {
            const coef = qs(evalSide(I.parts[2], Q(1)), evalSide(I.parts[2], Q(0)));
            if (coef.n < 0) st.flip++;
          }
        } else if (kind === 'int') {
          const want = []; for (let k = -80; k <= 80; k++) if (I.fits(Q(k))) want.push(k);
          ok(want.length >= 2 && want.length <= 8, `int: ${want.length} integers: ${tag}`);
          ok(q.answerText === want.map(k => k < 0 ? '−' + -k : k).join(', '), `value: the integer list is wrong (want ${want}): ${tag}`);
          const sc = want.map(String);
          for (const a of [q.answerText, sc.join(','), sc.slice().reverse().join(' '), sc.join('; '), sc.slice(0, -1).join(', ') + ' and ' + sc[sc.length - 1], sc.concat(sc[0]).join(', ')]) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
          for (const a of [sc.slice(1).join(', '), sc.concat(String(want[want.length - 1] + 1)).join(', '), [String(want[0] - 1)].concat(sc).join(', ')]) {
            const r = q.check(a); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 30, `reject: "${a}" accepted or no hint: ${tag}`);
          }
          for (const a of ['', `${v} < 3`, '1.5, 2', 'one, two']) { const r = q.check(a); ok(!r.correct && r.kind === 'parse', `reject: "${a}" is not a friendly message: ${tag}`); }
          // an end left out or included gets the ≤ / < explanation
          const lo = S.lo, hi = S.hi;
          if (lo.d === 1 && !S.li) { const r = q.check([String(lo.n)].concat(sc).join(', ')); ok(/not included/.test(strip(r.feedback)), `hint: an excluded end in the list is not explained: ${tag}`); }
          if (hi.d === 1 && S.hI) { const r = q.check(sc.filter(k => +k !== hi.n).join(', ')); ok(!sc.length || /is included/.test(strip(r.feedback)), `hint: an included end left out is not explained: ${tag}`); }
        } else {
          const big = m[1][0] === 'L', fitsI = []; for (let k = -200; k <= 200; k++) if (I.fits(Q(k))) fitsI.push(k);
          const want = big ? Math.max(...fitsI) : Math.min(...fitsI);
          ok(q.answerText === `${v} = ${want < 0 ? '−' + -want : want}`, `value: the ${big ? 'largest' : 'smallest'} integer is ${want}: ${tag}`);
          for (const a of [String(want), `${v} = ${want}`, `${v}=${want}`]) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
          for (const w of [want - 1, want + 1]) { const r = q.check(String(w)); ok(!r.correct && strip(r.feedback).length > 30, `reject: ${w} accepted: ${tag}`); }
        }
        // worked solution: every balance line has the same solution set; the number line; the check
        const H = q.steps.map(x => L.stepHtml(x));
        const eqs = H.map(h => (h.match(/<span class="ws-m wsi-eq">(.*?)<\/span>(?= <span class="wsi-why"|<\/span>$)/) || [])[1]).filter(Boolean);
        ok(eqs.length >= 1 && !H.some(h => /wsi-first/.test(h)), `steps: no balance line (or the question repeated): ${tag}`);
        let last = null;
        for (const e of eqs) {
          const t = strip(e); let J, T;
          try { J = readIneq(t); T = solveQ(J); } catch (er) { ok(false, `steps: cannot read the line "${t}" (${er.message}): ${tag}`); continue; }
          ok(sameS(T, S), `steps: the line "${t}" has a different solution set: ${tag}`);
          last = t; st.lines++;
        }
        ok(last && (/^[a-z] [<>≤≥] \S+$/.test(last) || /^\S+ [<≤] [a-z] [<≤] \S+$/.test(last)), `steps: the last line is not the answer form (${last}): ${tag}`);
        const flips = H.filter(h => /wsi-row wsi-flip/.test(h));
        flips.forEach(h => ok(/÷ \(−|× \(−/.test(strip(h)) && /turns every inequality sign round/.test(strip(h)), `steps: a flip row without a negative divisor or the explanation: ${tag}`));
        if (flips.length) st.flips = (st.flips || 0) + 1;
        const svg = H.join('').match(/<svg class="wsi-nl"[^>]*>(.*?)<\/svg>/);
        ok(svg, `numberline: missing: ${tag}`);
        if (svg) {
          const open = (svg[1].match(/wsi-nl-o"/g) || []).length, closed = (svg[1].match(/wsi-nl-c"/g) || []).length, arrows = (svg[1].match(/wsi-nl-ar"/g) || []).length;
          const nEnds = [S.lo, S.hi].filter(Boolean).length, nInc = (S.lo && S.li ? 1 : 0) + (S.hi && S.hI ? 1 : 0);
          ok(open + closed === nEnds && closed === nInc && arrows === 2 - nEnds, `numberline: circles (${open} open, ${closed} filled) or arrows (${arrows}) do not match the answer: ${tag}`);
          const ticks = [...svg[1].matchAll(/<text class="wsi-nl-n" x="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map(t => ({ x: +t[1], k: +t[2].replace('−', '-') }));
          const X = k => { const a = ticks[0], b = ticks[ticks.length - 1]; return a.x + (k - a.k) * (b.x - a.x) / (b.k - a.k); };
          for (const [b, inc] of [[S.lo, S.li], [S.hi, S.hI]]) if (b) {
            const cs = [...svg[1].matchAll(new RegExp(`wsi-nl-${inc ? 'c' : 'o'}" cx="([\\d.]+)"`, 'g'))];
            ok(cs.some(c => Math.abs(+c[1] - X(qv(b))) < 0.2) && ticks[0].k < qv(b) && ticks[ticks.length - 1].k > qv(b), `numberline: the circle for ${tx(b)} is not at its place: ${tag}`);
          }
          if (kind === 'int') ok((svg[1].match(/wsi-nl-dot/g) || []).length === q.answerText.split(', ').length, `numberline: the integer dots do not match: ${tag}`);
        }
        const ck = strip(H[H.length - 1]).match(/^Check: [a-z] = (\S+): .* ✓ [a-z] = (\S+): .* ✗$/);
        ok(ck && I.fits(numQ(ck[1])) && !I.fits(numQ(ck[2])), `steps: the check line is wrong (${strip(H[H.length - 1])}): ${tag}`);
        // level rules
        const bnums = [S.lo, S.hi].filter(Boolean);
        if (level === 'bronze') ok(kind === 'one' && bnums.every(b => b.d === 1 && b.n > 0) && !flips.length, `bronze: one inequality, positive whole-number answer, no flip: ${tag}`);
        else if (level === 'silver') ok((kind === 'one' || kind === 'end') && bnums.every(b => b.d === 1 || kind === 'end'), `silver: one inequality, whole-number boundary (or an integer question): ${tag}`);
        else ok(kind === 'dbl' || kind === 'int' || bnums.some(b => b.d > 1) || I.parts.length === 3 && /[a-z]/.test(I.parts[0]) && /[a-z]/.test(I.parts[2]), `gold: double, integers, a fraction answer or letters on both sides: ${tag}`);
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok((stats.silver.flips || 0) / stats.silver.n > 0.35, `silver: a sign flip in ${(100 * (stats.silver.flips || 0) / stats.silver.n).toFixed(0)}% (want > 35%)`);
ok(stats.silver.both / stats.silver.n > 0.1 && pk('silver', 'end') > 0.08, `silver: letters on both sides ${(100 * stats.silver.both / stats.silver.n).toFixed(0)}%, largest/smallest integer ${(100 * pk('silver', 'end')).toFixed(0)}%`);
ok(pk('gold', 'dbl') > 0.2 && pk('gold', 'int') > 0.15 && stats.gold.frac / stats.gold.n > 0.15, `gold: double ${(100 * pk('gold', 'dbl')).toFixed(0)}%, integer lists ${(100 * pk('gold', 'int')).toFixed(0)}%, fraction answers ${(100 * stats.gold.frac / stats.gold.n).toFixed(0)}%`);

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

// ── 3. the brief's examples and the accepted forms ──
const F = L.frac.F, S1 = (a, b, o) => ({ a: Array.isArray(a) ? a : F(a), b: F(b || 0), o: o ? 1 : 0 });
const one = (l, op, r, v, lv) => SK.make({ l, op, r, v: v || 'x' }, lv || 'gold') || SK.make({ l, op, r, v: v || 'x' }, 'silver') || SK.make({ l, op, r, v: v || 'x' }, 'bronze');
const dbl = (lo, o1, m, o2, hi, k, v) => SK.make({ lo: F(lo), o1, m, o2, hi: F(hi), v: v || 'x', k }, 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const lines = qq => qq.steps.map(x => strip(L.stepHtml(x))).join(' | ');
q = one(S1(1, 4), '<', S1(0, 9));
ok(q.text === 'x + 4 < 9' && q.answerText === 'x < 5', 'make: x + 4 < 9 gives x < 5');
for (const a of ['x < 5', '5 > x', 'x<5', '5>x', ' x <5 ', 'X < 5']) ok(q.check(a).correct, `checker-accept: x < 5 accepts "${a}"`);
hint(q, 'x > 5', /sign points the wrong way/, 'wrong direction');
hint(q, 'x <= 5', /Check whether it is included/, '≤ instead of <');
hint(q, 'x < 13', /13 fits your answer|fits your answer/, 'added instead of subtracting');
for (const [a, re] of [['', /Type/], ['x = 5', /boundary/], ['5', /Write an inequality/], ['y < 5', /letter x/], ['2x < 10', /on its own/], ['x < 5 < 7 < 9', /Write it like/], ['x < 5/0', /0 on the bottom/], ['x < 5 > 3', /middle|same way/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(strip(r.feedback)), `checker-parse: "${a}" gives a friendly message (${strip(r.feedback)})`); }
q = one(S1(3), '≥', S1(0, 12));
ok(q.text === '3x ≥ 12' && q.answerText === 'x ≥ 4', 'make: 3x ≥ 12 gives x ≥ 4');
for (const a of ['x >= 4', 'x => 4', '4 <= x', '4 ≤ x', 'x ⩾ 4']) ok(q.check(a).correct, `checker-accept: x ≥ 4 accepts "${a}"`);
q = one(S1(-2), '<', S1(0, 8));
ok(q.text === '−2x < 8' && q.answerText === 'x > −4', 'make: −2x < 8 gives x > −4 (the sign flips)');
ok(/÷ \(−2\) divide both sides by −2 ⇄ flip the sign x > −4 Dividing by a negative number turns every inequality sign round/.test(lines(q)), `steps: −2x < 8 shows the flip (${lines(q)})`);
hint(q, 'x < -4', /negative number, so the inequality sign must turn round/, 'forgot to flip');
q = one(S1(-1, 5, 1), '≥', S1(0, 2));
ok(q.text === '5 − x ≥ 2' && q.answerText === 'x ≤ 3', 'make: 5 − x ≥ 2 gives x ≤ 3');
ok(/[÷×] \(−1\)/.test(lines(q)), `steps: 5 − x ≥ 2 multiplies by −1 (${lines(q)})`);
q = one(S1(5, 2), '>', S1(2, 11));
ok(q.text === '5x + 2 > 2x + 11' && q.answerText === 'x > 3', 'make: 5x + 2 > 2x + 11 gives x > 3');
ok(/subtract 2x from both sides 3x \+ 2 > 11/.test(lines(q)), `steps: letters on both sides (${lines(q)})`);
q = one(S1(2, -5), '≥', S1(5, 7));
ok(q.answerText === 'x ≤ −4' && /read it from the x side x ≤ −4/.test(lines(q)), `steps: 2x − 5 ≥ 5x + 7 ends with "read it from the x side" (${lines(q)})`);
q = dbl(-3, '<', S1(2, 1), '≤', 9);
ok(q.text === '−3 < 2x + 1 ≤ 9' && q.answerText === '−2 < x ≤ 4', 'make: −3 < 2x + 1 ≤ 9 gives −2 < x ≤ 4');
for (const a of ['-2 < x <= 4', '−2<x≤4', '4 >= x > -2', 'x > -2 and x <= 4', 'x<=4, x>-2']) ok(q.check(a).correct, `checker-accept: −2 < x ≤ 4 accepts "${a}"`);
hint(q, '-2 <= x <= 4', /ends are right/, 'both ends included');
r = q.check('x > -2 and x > 4'); ok(r.kind === 'parse' && /one double inequality/.test(r.feedback), 'checker-parse: two lower bounds');
q = dbl(-3, '<', S1(2, 1), '≤', 9, 'int');
ok(q.text === 'Integers with −3 < 2x + 1 ≤ 9' && q.answerText === '−1, 0, 1, 2, 3, 4', 'make: integers with −3 < 2x + 1 ≤ 9 are −1 to 4');
for (const a of ['-1, 0, 1, 2, 3, 4', '4 3 2 1 0 -1', '−1;0;1;2;3;4', '0, -1, 1, 2, 3 and 4', '{-1, 0, 1, 2, 3, 4}']) ok(q.check(a).correct, `checker-accept: the integer list accepts "${a}"`);
hint(q, '-2, -1, 0, 1, 2, 3, 4', /−2 is not included/, 'excluded end listed');
hint(q, '-1, 0, 1, 2, 3', /4 is included/, 'included end missing');
q = dbl(1, '≤', S1(-2, 5, 1), '<', 9);
ok(q.text === '1 ≤ 5 − 2x < 9' && q.answerText === '−2 < x ≤ 2', 'make: 1 ≤ 5 − 2x < 9 gives −2 < x ≤ 2');
ok(/2 ≥ x > −2 .*smaller number first −2 < x ≤ 2/.test(lines(q)), `steps: the double flip then smaller number first (${lines(q)})`);
q = one(S1(3, 2), '>', S1(0, 7));
ok(q.answerText === 'x > 5/3', 'make: 3x + 2 > 7 gives x > 5/3');
for (const a of ['x > 5/3', 'x > 1 2/3', '5/3 < x']) ok(q.check(a).correct, `checker-accept: x > 5/3 accepts "${a}"`);
r = q.check('x > 1.67'); ok(!r.correct && r.kind === 'round', 'checker: x > 1.67 is flagged as rounded');
r = q.check('x > 10/6'); ok(!r.correct && r.kind === 'simplify', 'checker: x > 10/6 is flagged as not simplified');
q = SK.make({ l: S1(2, 3), op: '<', r: S1(0, 12), v: 'x', k: 'end', big: true }, 'silver');
ok(q.text === 'Largest integer with 2x + 3 < 12' && q.answerText === 'x = 4', 'make: the largest integer with 2x + 3 < 12 is 4');
hint(q, '4.5', /whole number/, 'gave the boundary 4.5');
q = SK.make({ l: S1(2), op: '>', r: S1(0, 8), v: 'x', k: 'end', big: false }, 'silver');
ok(q.answerText === 'x = 5', 'make: the smallest integer with 2x > 8 is 5');
hint(q, '4', /4 itself is not included/, 'gave the boundary 4');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789x<>=≤≥-−+./ ,and()y'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, one(S1(-2), '<', S1(0, 8)), dbl(-3, '<', S1(2, 1), '≤', 9), dbl(-3, '<', S1(2, 1), '≤', 9, 'int')]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'inequalities.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: inequalities.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-inequalities: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions solved here and brute-forced, ` +
  `${stats.bronze.lines + stats.silver.lines + stats.gold.lines} balance lines re-solved; silver ${JSON.stringify(stats.silver.kinds)}, flips ${(100 * (stats.silver.flips || 0) / stats.silver.n).toFixed(0)}%; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
