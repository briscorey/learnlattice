// nth term generator: every answer recomputed, every level, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("nth term of 5, 8, 11,
// 14, …", "4th term 22, 9th term 67: nth term", "Is 100 in 4, 7, 10, 13, …?") is read here, the sequence is checked
// to be linear, the difference and zero term are worked out here with exact fractions, and the printed answer
// (a rule such as 23 − 3n or (4n − 5)/3) is evaluated by this file's own expression reader at n = 1 to 6.
// Run: node tests/worksheets-nth-term.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'nth-term.js'));
const SK = L.skills['nth-term'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions and an expression reader ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d === 0) throw new Error('divide by 0'); if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d, qneg = a => Q(-a.n, a.d);
function numQ(s) {
  s = s.replace(/−/g, '-').trim();
  const neg = s[0] === '-'; s = s.replace(/^[-+]/, '');
  let v;
  if (s.includes('/')) { const [a, b] = s.split('/'); v = Q(+a, +b); }
  else { const [w, f = ''] = s.split('.'); v = Q(+(w + f), 10 ** f.length); }
  if (!/^\d+(\.\d+)?(\/\d+)?$/.test(s)) throw new Error('not a number: ' + s);
  return neg ? qneg(v) : v;
}
function evalText(t, env) {   // + − × / ( ) and side-by-side multiplication, letters from env
  const s = t.replace(/−/g, '-').replace(/\s+/g, ''); let i = 0;
  function expr() { let v = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const r = term(); v = o === '+' ? qa(v, r) : qs(v, r); } return v; }
  function term() {
    let v = atom();
    for (;;) {
      if (s[i] === '×' || s[i] === '*') { i++; v = qm(v, atom()); }
      else if (s[i] === '/') { i++; v = qd(v, atom()); }
      else if (s[i] && /[a-z(]/.test(s[i])) v = qm(v, atom());
      else return v;
    }
  }
  function atom() {
    const c = s[i];
    if (c === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error('unclosed ( in ' + t); i++; return v; }
    if (c === '-') { i++; return qneg(atom()); }
    if (/[a-z]/.test(c)) { i++; if (!(c in env)) throw new Error('no value for ' + c); return env[c]; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) throw new Error('cannot read ' + t + ' at ' + i);
    i += m[0].length; return numQ(m[0]);
  }
  const v = expr(); if (i !== s.length) throw new Error('cannot read the end of ' + t); return v;
}
const strip = h => String(h).replace(/<span class="wsn-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, (m, a, b) => (/ /.test(a.replace(/<[^>]+>/g, '')) ? '(' + a + ')' : a) + '/' + b).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const fracText = v => (v.n < 0 ? '-' : '') + Math.abs(v.n) + (v.d > 1 ? '/' + v.d : '');
const ends = v => { let d = v.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
const decText = v => { let k = 0; while ((10 ** k) % v.d) k++; return (v.n / v.d).toFixed(k); };
const terms = s => s.replace(/, …$/, '').split(', ').map(numQ);
const ordN = s => +s.match(/^(\d+)(st|nd|rd|th)$/)[1];
const fq = f => Q(f[0], f[1]);
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// read a printed question; returns {kind, d, z, ...} computed here
function readQ(text) {
  let m, t;
  const lin = list => {
    const d = qs(list[1], list[0]);
    for (let i = 1; i < list.length; i++) if (!qe(qs(list[i], list[i - 1]), d)) throw new Error('not linear: ' + text);
    return { d, z: qs(list[0], d), list };
  };
  if ((m = text.match(/^nth term of (.+)$/))) return { kind: 'nth', ...lin(terms(m[1])) };
  if ((m = text.match(/^(\d+(?:st|nd|rd|th)) term of (.+)$/))) return { kind: 'term', N: ordN(m[1]), ...lin(terms(m[2])) };
  if ((m = text.match(/^Is (\S+) in (.+)\?$/))) return { kind: 'in', X: numQ(m[1]), ...lin(terms(m[2])) };
  if ((m = text.match(/^Which term of (.+) is (\S+)\?$/))) return { kind: 'which', X: numQ(m[2]), ...lin(terms(m[1])) };
  if ((m = text.match(/^(\d+(?:st|nd|rd|th)) term (\S+), (\d+(?:st|nd|rd|th)) term (\S+): nth term$/))) {
    const p = ordN(m[1]), q = ordN(m[3]), A = numQ(m[2]), B = numQ(m[4]), d = qd(qs(B, A), Q(q - p));
    return { kind: 'two', p, q, d, z: qs(A, qm(d, Q(p))) };
  }
  if ((m = text.match(/^1st term (\S+), then (add|subtract) (\S+): nth term$/))) {
    const f = numQ(m[1]), d = m[2] === 'add' ? numQ(m[3]) : qneg(numQ(m[3]));
    return { kind: 'rule', d, z: qs(f, d) };
  }
  throw new Error('unknown question ' + text);
}
const Tn = (P, n) => qa(qm(P.d, Q(n)), P.z);

// ── 1. every answer, every level, many seeds ──
const SEEDS = 200, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, dec: 0, nonint: 0, neg: 0, yes: 0, ins: 0, lines: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b> (the online mode puts a tick before every <b> in its feedback): ${tag}`);
        let P;
        try { P = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(P.d.n !== 0, `linear: zero difference: ${tag}`);
        const T1 = Tn(P, 1), T4 = Tn(P, 4);
        if ([T1, T4, P.d, P.z].some(v => v.d > 1)) st.nonint++;
        if ([T1, Tn(P, 2), Tn(P, 3), T4].some(v => v.n < 0) || P.d.n < 0) st.neg++;
        // the printed answer
        if (['nth', 'two', 'rule'].includes(P.kind)) {
          let okRule = true;
          for (let n = 0; n <= 6; n++) {
            let v; try { v = evalText(q.answerText, { n: Q(n) }); } catch (e) { ok(false, `rule-read: ${e.message}: ${tag}`); okRule = false; break; }
            if (!qe(v, Tn(P, n))) { okRule = false; break; }
          }
          ok(okRule, `value: the printed rule does not give the sequence: ${tag}`);
          ok(!/n.*n/.test(q.answerText), `form: the rule has one n term: ${tag}`);
          ok(strip(q.answerHtml) === q.answerText, `html: the answer html differs from the text: ${tag}`);
          // accepted forms, built here from d and z
          const forms = [q.answerText, q.answerText.replace(/\s+/g, ''), q.answerText.replace(/−/g, '-'), 'T(n) = ' + q.answerText, 'Tn=' + q.answerText.replace(/\s+/g, ''), ' nth term = ' + q.answerText + ' '];
          const useDec = ends(P.d) && ends(P.z) && (P.d.d > 1 || P.z.d > 1) && /\./.test(q.answerText);
          const nf = v => useDec ? decText(v) : fracText(v);
          const A = qe(P.d, Q(1)) ? 'n' : qe(P.d, Q(-1)) ? '-n' : nf(P.d) + (P.d.d > 1 && !useDec ? ' n' : 'n');
          const Babs = nf(Q(Math.abs(P.z.n), P.z.d));
          if (P.z.n === 0) forms.push(A);
          else {
            forms.push(`${A} ${P.z.n < 0 ? '-' : '+'} ${Babs}`, `${nf(P.z)} + ${A}`.replace('+ -', '- '));
            if (P.d.d === 1 && P.z.d === 1) forms.push(`${P.z.n}+${P.d.n}n`.replace('+-', '-'), `${P.d.n}*n + ${P.z.n}`.replace('+ -', '- '));
          }
          if (P.d.d > 1 || P.z.d > 1) { const k = P.d.d * P.z.d / g(P.d.d, P.z.d); forms.push(`(${P.d.n * k / P.d.d}n + ${P.z.n * k / P.z.d})/${k}`.replace('+ -', '- ')); }
          for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
          // not simplified
          if (P.d.d === 1 && P.z.d === 1) {
            for (const a of [`${P.d.n}(n + 1) + ${P.z.n - P.d.n}`, `${P.d.n}n + 1 + ${P.z.n - 1}`]) {
              const r = q.check(a.replace(/\+ -/g, '- '));
              ok(!r.correct && r.kind === 'simplify', `simplify: "${a}" not flagged as unsimplified (${r.kind}): ${tag}`);
            }
          }
          // wrong rules get a hint, never "Correct"
          const wrongs = [[P.d, qa(P.z, Q(1))], [qneg(P.d), P.z], [P.d, T1], [T1, P.d], [Q(1), P.d], [P.d, qneg(P.z)]].filter(([a, b]) => !(qe(a, P.d) && qe(b, P.z)));
          for (const [a, b] of wrongs) {
            const txt = `${fracText(a)}*n + ${fracText(b)}`.replace('+ -', '- '), r = q.check(txt);
            ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 30, `reject: "${txt}" accepted or no hint: ${tag}`);
          }
          { const r = q.check(`${fracText(P.d)}*n + ${fracText(P.z)}`.replace('+ -', '- ').replace(/^(\S+)\*n \+ (\S+)$/, '$2 + $1n')); ok(r.correct || r.kind !== 'wrong', `accept: reversed with fractions: ${tag}`); }
          { const r = q.check(`${fracText(P.d)}*n + ${fracText(P.z)}`.replace('+ -', '- ')); ok(r.correct, `accept: "${fracText(P.d)}*n + ${fracText(P.z)}" (fractions, ×) rejected: ${tag}`); }
          if (!qe(P.z, T1)) { const r = q.check(`${fracText(P.d)}n + ${fracText(T1)}`.replace('+ -', '- ')); ok(/zero term/.test(strip(r.feedback)), `hint: using the first term as the number does not mention the zero term: ${tag}`); }
          if (!qe(P.d, qneg(P.d))) { const r = q.check(`${fracText(qneg(P.d))}n + ${fracText(P.z)}`.replace('+ -', '- ')); ok(/difference/.test(strip(r.feedback)), `hint: the wrong sign of d does not mention the difference: ${tag}`); }
        } else if (P.kind === 'term') {
          const want = Tn(P, P.N), A = numQ(q.answerText);
          ok(qe(A, want), `value: the ${P.N}th term is wrong: ${tag}`);
          ok(qe(fq(q.answer), want), `answer-data: stored answer differs: ${tag}`);
          for (const a of [q.answerText, q.answerText.replace(/−/g, '-'), ' ' + q.answerText + ' ']) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
          for (const w of [qa(want, Q(1)), qs(want, Q(1)), qa(want, P.d), qneg(want)]) {
            if (qe(w, want)) continue;
            const r = q.check(fracText(w)); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: ${fracText(w)} accepted: ${tag}`);
          }
          { const r = q.check(fracText(qa(want, P.d))); ok(/jumps/.test(strip(r.feedback)), `hint: one jump too many does not say so: ${tag}`); }
        } else if (P.kind === 'which') {
          const pos = qd(qs(P.X, P.z), P.d);
          ok(pos.d === 1 && pos.n >= 1, `value: ${fracText(P.X)} is not a term at a whole position: ${tag}`);
          ok(q.answerText === `the ${pos.n}${['th', 'st', 'nd', 'rd'][pos.n % 10] && !(pos.n % 100 > 10 && pos.n % 100 < 14) ? ['th', 'st', 'nd', 'rd'][pos.n % 10] : 'th'} term`, `value: printed position wrong: ${tag}`);
          for (const a of [String(pos.n), q.answerText, q.answerText.replace('the ', ''), 'n = ' + pos.n, 'It is the ' + q.answerText.slice(4), ` ${pos.n} `]) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
          for (const w of [pos.n - 1, pos.n + 1]) { const r = q.check(String(w)); ok(!r.correct && strip(r.feedback).length > 20, `reject: ${w} accepted: ${tag}`); }
          ok(/add 1/.test(strip(q.check(String(pos.n - 1)).feedback)), `hint: position − 1 (counting jumps) does not say add 1: ${tag}`);
        } else if (P.kind === 'in') {
          const pos = qd(qs(P.X, P.z), P.d), yes = pos.d === 1 && pos.n >= 1;
          st.ins++; if (yes) st.yes++;
          ok(yes ? q.answerText.startsWith('Yes') && q.answerText.includes(String(pos.n)) : q.answerText === 'No', `value: yes/no wrong: ${tag}`);
          for (const a of yes ? ['yes', 'Yes', 'y', 'YES ', `yes, the ${q.answerText.split('the ')[1]}`, `yes ${pos.n}`] : ['no', 'No', 'n', 'no, it is not']) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
          for (const a of yes ? ['no', `yes, ${pos.n + 1}`] : ['yes', 'yes 3']) { const r = q.check(a); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: "${a}" accepted: ${tag}`); }
          const r = q.check('maybe'); ok(!r.correct && r.kind === 'parse', `parse: "maybe" is not a friendly message: ${tag}`);
        }
        // worked solution: the strip of terms (zero term first), the difference and zero term coloured, a check
        const H = q.steps.map(x => L.stepHtml(x)), all = H.join(' ');
        const sm = all.match(/<span class="wsn-strip">(.*?)<\/span><\/span>(?=$| )/);
        const cells = [...all.matchAll(/<span class="wsn-c( [^"]*)?"><b>(.*?)<\/b><small>(.*?)<\/small><\/span>/g)];
        ok(cells.length >= 3, `steps: no strip of terms: ${tag}`);
        for (const c of cells) {
          const n = +strip(c[3]).replace('n = ', ''), v = strip(c[2]);
          if (v === '?') { ok(P.kind === 'two', `steps: a ? cell outside a two-terms question: ${tag}`); continue; }
          let val; try { val = numQ(v); } catch (e) { ok(false, `steps: cannot read cell ${v}: ${tag}`); continue; }
          ok(qe(val, Tn(P, n)), `steps: the cell for n = ${n} shows ${v}: ${tag}`);
          if (n === 0) ok(/wsn-c0/.test(c[1] || ''), `steps: the zero term cell is not marked: ${tag}`);
          st.lines++;
        }
        if (P.kind !== 'two') ok(cells.some(c => /wsn-c0/.test(c[1] || '')), `steps: no zero term cell: ${tag}`);
        const jumps = all.split(/<span class="wsn-j[^"]*">/).slice(1).map(x => strip(x.split('<span class="wsn-c')[0]));
        if (P.kind !== 'two') ok(jumps.length >= 4 && jumps.every(j => qe(numQ(j.replace(/^\+/, '')), P.d)), `steps: a jump is not the difference (${jumps}): ${tag}`);
        const dz = [...all.matchAll(/<span class="wsn-h(d|z)">/g)];
        ok(dz.some(x => x[1] === 'd') && dz.some(x => x[1] === 'z'), `steps: the difference and the zero term are not coloured: ${tag}`);
        const zrow = H.find(h => /wsn-row wsn-z/.test(h)), zv = zrow && strip(zrow).split('= ').pop();
        let zok = false; try { zok = /wsn-hz/.test(zrow) && qe(numQ(zv), P.z); } catch (e) { zok = false; }
        ok(zok, `steps: the zero-term line shows the wrong value (${zv}): ${tag}`);
        const ruleRow = H.find(h => h.includes('wsn-rule'));
        let rv = true;
        try { for (let n = 0; n < 5; n++) if (!qe(evalText(strip(ruleRow).replace(/^nth term ?/, '').replace(/ ?\(position-to-term rule\)$/, ''), { n: Q(n) }), Tn(P, n))) rv = false; } catch (e) { rv = false; }
        ok(rv, `steps: the nth term line is not the rule: ${tag}`);
        const ck = strip(H[H.length - 1]).match(/^check ?n = (\d+): (\S+) ✓ n = (\d+): (\S+) ✓$/);
        ok(ck && qe(numQ(ck[2]), Tn(P, +ck[1])) && qe(numQ(ck[4]), Tn(P, +ck[3])), `steps: the check line is wrong (${strip(H[H.length - 1])}): ${tag}`);
        if (P.kind === 'term') ok(new RegExp(q.answerText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$').test(strip(H[H.length - 2])), `steps: no line with the term: ${tag}`);
        // level rules
        const whole = [T1, Tn(P, 2), Tn(P, 3), T4, P.d, P.z].every(v => v.d === 1);
        if (level === 'bronze') ok(P.kind === 'nth' && P.d.n > 0 && whole && T1.n >= 1, `bronze: increasing, whole positive terms, nth term only: ${tag}`);
        else if (level === 'silver') ok(whole && (P.kind !== 'nth' || P.d.n < 0 || T1.n < 0), `silver: whole numbers; nth term questions decrease or start negative: ${tag}`);
        else ok(['two', 'rule', 'which'].includes(P.kind) || (P.kind === 'nth' && !whole), `gold: two terms, a term-to-term rule, which term, or decimals and fractions: ${tag}`);
        if (P.kind === 'nth' && P.list.some(v => v.d > 1 && ends(v))) st.dec++;
      }
    }
  }
}
const pc = (l, k) => stats[l].kinds[k] / stats[l].n;
ok(pc('silver', 'term') > 0.15 && pc('silver', 'in') > 0.15, `silver: mix of kinds (${JSON.stringify(stats.silver.kinds)})`);
ok(stats.silver.yes / stats.silver.ins > 0.3 && stats.silver.yes / stats.silver.ins < 0.7, `silver: "is it in?" yes in ${(100 * stats.silver.yes / stats.silver.ins).toFixed(0)}% (want 30–70%)`);
ok(['two', 'rule', 'which', 'nth'].every(k => pc('gold', k) > 0.1), `gold: mix of kinds (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.gold.dec / stats.gold.n > 0.1 && stats.gold.nonint / stats.gold.n > 0.25, `gold: decimals in ${(100 * stats.gold.dec / stats.gold.n).toFixed(0)}%, fractions or decimals in ${(100 * stats.gold.nonint / stats.gold.n).toFixed(0)}%`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
    for (let w = 0; w < v; w++) {
      const at = a[v].questions.findIndex((q, i) => q.text === a[w].questions[i].text);
      ok(at < 0, `versions: ${a[v].code} repeats version ${a[w].ver}'s question ${at + 1} at the same position`);
    }
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// Regression (flaky in about 1 run in 100): the engine gave each version independent numbers, so on Bronze, whose pool
// is small (about 130 questions, two templates with only 11), a 6-question version could repeat 3 of version A's
// questions at the same positions, e.g. S2222-B6-C (questions 2, 3 and 4). Versions now never repeat an earlier
// version's question at the same position. These seeds failed before the fix; the sweep keeps it deterministic.
{
  const sameAt = (x, y) => x.questions.filter((q, i) => q.text === y.questions[i].text).length;
  for (const [seed, ver] of [['S2222', 'C'], ['ZB222', 'B'], ['R4322', 'B'], ['8B322', 'D'], ['QG322', 'C']]) {
    const a = L.sheets(SK, { seed, level: 'bronze', n: 6, v: 4 }), b = a['ABCD'.indexOf(ver)];
    ok(sameAt(b, a[0]) === 0, `regression: ${b.code} repeats ${sameAt(b, a[0])} of version A's questions at the same positions`);
    ok(a[0].questions.map(q => q.text).join() === L.sheet(SK, { seed, level: 'bronze', n: 6, ver: 'A' }).questions.map(q => q.text).join(), `regression: version A of ${seed} is not built on its own as in the set`);
  }
  ok(L.sheet(SK, { seed: 'S2222', level: 'bronze', n: 6, ver: 'A' }).questions.map(q => q.text).join(' | ') ===
    'nth term of 5, 10, 15, 20, … | nth term of 3, 11, 19, 27, … | nth term of 2, 4, 6, 8, … | nth term of 4, 8, 12, 16, … | nth term of 12, 19, 26, 33, … | nth term of 17, 25, 33, 41, …',
    'regression: version A of S2222-B6 changed (version A must stay as it was, so printed codes still rebuild the same sheet)');
  const A30 = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  for (let s = 0; s < 1500; s++) {
    const seed = 'R' + A30[s % 30] + A30[Math.floor(s / 30) % 30] + A30[Math.floor(s / 900) % 30];
    for (const level of L.LEVELS) {
      const a = L.sheets(SK, { seed, level, n: 6, v: 4 });
      for (let v = 1; v < 4; v++) for (let w = 0; w < v; w++) ok(sameAt(a[v], a[w]) === 0, `regression: ${a[v].code} repeats version ${a[w].ver} at the same position`);
    }
  }
}

// ── 3. the brief's examples, the accepted forms and the classic mistakes ──
const F = L.frac.F, mk = (z, lv) => SK.make(Object.assign({}, z), lv || 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'nth', d: F(3), z: F(2) }, 'bronze');
ok(q.text === 'nth term of 5, 8, 11, 14, …' && q.answerText === '3n + 2', 'make: 5, 8, 11, 14 has nth term 3n + 2');
for (const a of ['3n + 2', '2 + 3n', '3n+2', '3 n + 2', 'T(n) = 3n + 2', 'Tn = 3n+2', 'nth term = 3n + 2', '3×n + 2', '+3n+2', '(3n + 2)']) ok(q.check(a).correct, `checker-accept: 3n + 2 accepts "${a}"`);
hint(q, '3n + 5', /zero term.*5 − 3 = 2/, 'first term as the number');
hint(q, '5n + 3', /common difference, not the first term/, 'swapped');
hint(q, 'n + 3', /add 3 each time means 3n/, 'term-to-term rule as n + 3');
hint(q, '-3n + 2', /difference is 3/, 'sign of d');
hint(q, '3n - 2', /sign of the number/, 'sign of z');
hint(q, '4n + 1', /Test it: with n = 1 your rule gives 5 and with n = 2 it gives 9, but the sequence starts 5, 8/, 'right first term, wrong difference');
hint(q, '3n + 5', /Test: n = 1 gives 8, not 5\./, 'a specific hint ends with a one-line test');
for (const a of ['3(n + 1) - 1', '3n + 1 + 1', '2n + n + 2', '3n + 4 - 2']) { r = q.check(a); ok(!r.correct && r.kind === 'simplify', `checker-simplify: "${a}" is flagged as not simplified (${r.kind})`); }
for (const [a, re] of [['', /Type/], ['3x + 2', /Use n/], ['n^2 + 2', /linear/], ['n3 + 2', /number first/], ['3n + ', /stops too early/], ['3n = 2 = 4', /just the rule/], ['(3n + 2', /not closed/], ['3n/n', /Divide by a number only/], ['3n/0', /divide by 0/i], ['n*n', /linear/]])
  { r = q.check(a); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `checker-parse: "${a}" gives a friendly message (${r.feedback})`); }
q = mk({ k: 'nth', d: F(-3), z: F(23) }, 'silver');
ok(q.text === 'nth term of 20, 17, 14, 11, …' && q.answerText === '23 − 3n', 'make: 20, 17, 14, 11 has nth term 23 − 3n');
for (const a of ['23 - 3n', '−3n + 23', '-3n+23', '23−3n']) ok(q.check(a).correct, `checker-accept: 23 − 3n accepts "${a}"`);
hint(q, '3n + 23', /go down by 3.*difference is −3/, 'decreasing with +3n');
hint(q, '20 - 3n', /zero term.*20 \+ 3 = 23/, 'first term as the number (decreasing)');
q = mk({ k: 'term', d: F(3), z: F(2), N: 50 }, 'silver');
ok(q.text === '50th term of 5, 8, 11, 14, …' && q.answerText === '152', 'make: the 50th term of 5, 8, 11, 14 is 152');
hint(q, '155', /49 jumps, not 50/, '5 + 50 × 3');
hint(q, '150', /only the 3n part/, '3 × 50');
hint(q, '250', /not 50 × the first term/, '50 × 5');
q = mk({ k: 'in', d: F(3), z: F(2), X: F(100), yes: false }, 'silver');
ok(q && q.text === 'Is 100 in 5, 8, 11, 14, …?' && q.answerText === 'No', 'make: 100 is not in 5, 8, 11, 14 (3n + 2 = 100 gives n = 32 2/3)');
hint(q, 'yes', /n = 98\/3.*not a whole number/, 'says yes');
q = mk({ k: 'in', d: F(3), z: F(1), X: F(100), yes: true }, 'silver');
ok(q && q.answerText === 'Yes, the 33rd term', 'make: 100 is the 33rd term of 4, 7, 10, 13');
ok(q.check('Yes, it is the 33rd term').correct && q.check('yes').correct && q.check('Yes 100 is in it').correct, 'checker-accept: yes forms (a number that is 100 itself is not read as the position)');
hint(q, 'yes, 34th', /check which one/, 'wrong position');
q = mk({ k: 'two', d: F(4), z: F(-1), p: 3, q: 7 });
ok(q.text === '3rd term 11, 7th term 27: nth term' && q.answerText === '4n − 1', 'make: 3rd term 11, 7th term 27 gives 4n − 1');
ok(/4 jumps: 27 − 11 = 16, so d = 16 ÷ 4 = 4/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: two terms: 4 jumps, d = 16 ÷ 4 = 4');
hint(q, '16n - 37', /4 jumps, so divide the change by 4/, 'forgot to divide by the gap');
q = mk({ k: 'rule', d: F(-3), z: F(10) });
ok(q.text === '1st term 7, then subtract 3: nth term' && q.answerText === '10 − 3n', 'make: first term 7, subtract 3 gives 10 − 3n');
hint(q, 'n - 3', /subtract 3 each time means −3n/, 'term-to-term rule written as n − 3');
q = mk({ k: 'which', d: F(4), z: F(3), N: 21, X: F(87) });
ok(q.text === 'Which term of 7, 11, 15, … is 87?' && q.answerText === 'the 21st term', 'make: 87 is the 21st term of 7, 11, 15');
hint(q, '20', /add 1/, 'counted jumps');
hint(q, '21.5', /whole number/, 'not whole');
q = mk({ k: 'nth', d: F(1, 2), z: F(1), D: 1 });
ok(q.text === 'nth term of 1.5, 2, 2.5, 3, …' && q.answerText === '0.5n + 1', 'make: 1.5, 2, 2.5, 3 has nth term 0.5n + 1');
for (const a of ['0.5n + 1', 'n/2 + 1', '1/2n + 1', '½n + 1', '(n + 2)/2', '1 + 0.5n', '.5n+1']) ok(q.check(a).correct, `checker-accept: 0.5n + 1 accepts "${a}"`);
q = mk({ k: 'nth', d: F(4, 3), z: F(-5, 3) });
ok(q.text === 'nth term of −1/3, 1, 7/3, 11/3, …' && q.answerText === '(4n − 5)/3', 'make: −1/3, 1, 7/3, 11/3 has nth term (4n − 5)/3');
for (const a of ['(4n - 5)/3', '4/3n - 5/3', '4n/3 - 5/3', '-5/3 + 4/3 n', '(4n−5)÷3']) ok(q.check(a).correct, `checker-accept: (4n − 5)/3 accepts "${a}"`);
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789n=-+./ ½()*x'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'term', d: F(3), z: F(2), N: 50 }, 'silver')]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'nth-term.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: nth-term.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-nth-term: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ${stats.bronze.lines + stats.silver.lines + stats.gold.lines} strip cells checked; ` +
  `silver ${JSON.stringify(stats.silver.kinds)}, ${(100 * stats.silver.yes / stats.silver.ins).toFixed(0)}% yes; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
