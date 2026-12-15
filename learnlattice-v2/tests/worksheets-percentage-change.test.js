// Percentage change generator: every answer recomputed, every level, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("Increase £240 by 15%.",
// "In a 15% sale, a coat costs £68. ...", "£2,500 is invested at 3% compound interest per year. ...") is read here,
// the answer is worked out here with exact BigInt fractions and rounded here (money 2 d.p., percentages 1 d.p., people
// to the nearest whole number, half up), and the printed answer is compared with a value formatted here. The worked
// solution's bars are read back (the after bar must be the multiplier × 100%), and its multiplier and last line too.
// Run: node tests/worksheets-percentage-change.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'percentage-change.js'));
const SK = L.skills['percentage-change'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions (BigInt) ──
const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const k = g(n, d) || 1n; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d, qp = (a, n) => { let r = Q(1); for (let i = 0; i < n; i++) r = qm(r, a); return r; };
const qv = a => Number(a.n * 1000000n / a.d) / 1e6, qabs = a => Q(a.n < 0n ? -a.n : a.n, a.d);
function num(s) { s = String(s).replace(/,/g, ''); if (!/^\d+(\.\d+)?$/.test(s)) throw new Error('not a number: ' + s); const [w, f = ''] = s.split('.'); return Q(BigInt(w + f), 10n ** BigInt(f.length)); }
const round = (v, k) => Q((2n * v.n * 10n ** BigInt(k) + v.d) / (2n * v.d), 10n ** BigInt(k)); // half up, v > 0
const places = v => { let k = 0; while ((10n ** BigInt(k)) % v.d) { k++; if (k > 12) return 99; } return k; };
const dec = v => { const k = places(v); const s = String(v.n * 10n ** BigInt(k) / v.d).padStart(k + 1, '0'); return k ? s.slice(0, -k) + '.' + s.slice(-k) : s; };
const commas = s => s.replace(/^\d{4,}/, m => m.replace(/\B(?=(\d{3})+$)/g, ','));
const H = Q(100), ONE = Q(1);
function money(v, u) { // £1,234.50 (2 d.p. when not whole), 45.6 kg, 3,255
  if (u && '£$€'.includes(u)) return u + commas(v.d === 1n ? String(v.n) : dec(round(v, 2)).replace(/\.(\d)$/, '.$10'));
  return commas(dec(v)) + (u ? ' ' + u : '');
}
function readAmt(s) { const m = s.match(/^([£$€]?)([\d,]+(?:\.\d+)?)(?: (kg|m|km))?$/); if (!m) throw new Error('not an amount: ' + s); return { v: num(m[2]), u: m[1] || m[3] || '' }; }
const mult = (p, up) => qa(ONE, qm(Q(up ? 1 : -1), qd(p, H)));
const strip = h => String(h).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<s>.*?<\/s>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();

// read a printed question: {kind, want (exact or rounded), at ('v'|'p'|'d'|'n'), u, R (rounding dp or null), m (multiplier)}
const A = '([£$€]?[\\d,]+(?:\\.\\d+)?(?: (?:kg|m|km))?)', P = '(\\d+(?:\\.\\d+)?)%', an = '(?:a|an)';
function readQ(t) {
  let m;
  if ((m = t.match(new RegExp(`^Write the multiplier for ${an} ${P} (increase|decrease)\\.$`)))) {
    const mm = mult(num(m[1]), m[2] === 'increase'); return { kind: 'mul', want: mm, at: 'd', m: mm, bar: qm(mm, H) };
  }
  const id = [[`^(Increase|Decrease) ${A} by ${P}\\.$`, x => [x[2], x[3], x[1] === 'Increase']],
    [`^A \\w+ costs ${A}\\. Its price rises by ${P}\\. Find the new price\\.$`, x => [x[1], x[2], true]],
    [`^A \\w+ costs ${A}\\. In a sale, it is reduced by ${P}\\. Find the sale price\\.$`, x => [x[1], x[2], false]],
    [`^\\w+ earns ${A} a month and gets ${an} ${P} pay rise\\. Find the new monthly pay\\.$`, x => [x[1], x[2], true]],
    [`^A town has ${A} people\\. The population (grows|falls) by ${P}\\. Find the new population\\.$`, x => [x[1], x[3], x[2] === 'grows']]];
  for (const [re, f] of id) if ((m = t.match(new RegExp(re)))) {
    const [a, p, up] = f(m), W = readAmt(a), mm = mult(num(p), up);
    return { kind: up ? 'inc' : 'dec', want: qm(W.v, mm), at: 'v', u: W.u, m: mm, W: W.v, pop: /people/.test(t), bar: qm(mm, H) };
  }
  const pc = [[`^The price of a \\w+ (rises|falls) from ${A} to ${A}\\. Find the percentage (increase|decrease)\\.$`, 'pc'],
    [`^The population of a town (rises|falls) from ${A} to ${A}\\. Find the percentage (increase|decrease)\\.$`, 'pc'],
    [`^A museum had ${A} visitors in May and ${A} visitors in June\\. Find the percentage (increase|decrease)\\.$`, 'pcm'],
    [`^A shop buys a \\w+ for ${A} and sells it for ${A}\\. Find the percentage (profit)\\.$`, 'pl'],
    [`^\\w+ buys a \\w+ for ${A} and later sells it for ${A}\\. Find the percentage (loss)\\.$`, 'pl']];
  for (const [re, kind] of pc) if ((m = t.match(new RegExp(re)))) {
    const off = kind === 'pc' ? 1 : 0, a = readAmt(m[1 + off]).v, b = readAmt(m[2 + off]).v, up = b.n * a.d > a.n * b.d, word = m[3 + off];
    const ch = qabs(qm(qs(qd(b, a), ONE), H));
    return { kind: kind === 'pcm' ? 'pc' : kind, want: round(ch, 1), exact: ch, at: 'p', R: 1, up, a, b, word, m: qd(b, a), bar: qm(qd(b, a), H),
      wordOk: kind === 'pl' ? word === (up ? 'profit' : 'loss') && (word === 'profit') === /^A shop/.test(t) : word === (up ? 'increase' : 'decrease') && (kind === 'pcm' || (m[1] === 'rises') === up) };
  }
  const rev = [[`^After ${an} ${P} pay rise, \\w+ earns ${A} a month\\. Find the pay before the rise\\.$`, x => [x[1], x[2], true]],
    [`^After ${an} ${P} (rise|fall), a town has ${A} people\\. Find the population before the change\\.$`, x => [x[1], x[3], x[2] === 'rise']],
    [`^After ${an} ${P} increase, the price of a \\w+ is ${A}\\. Find the original price\\.$`, x => [x[1], x[2], true]],
    [`^In ${an} ${P} sale, a \\w+ costs ${A}\\. Find the price before the sale\\.$`, x => [x[1], x[2], false]]];
  for (const [re, f] of rev) if ((m = t.match(new RegExp(re)))) {
    const [p, a, up] = f(m), V = readAmt(a), mm = mult(num(p), up);
    return { kind: 'rev', want: qd(V.v, mm), at: 'v', u: V.u, m: mm, pop: /people/.test(t), bar: qm(mm, H) };
  }
  if ((m = t.match(new RegExp(`^A \\w+ costs ${A}\\. Its price (rises|falls) by ${P}, then the new price (rises|falls) by ${P}\\. Find the final price\\.$`)))) {
    const W = readAmt(m[1]), m1 = mult(num(m[3]), m[2] === 'rises'), m2 = mult(num(m[5]), m[4] === 'rises');
    return { kind: 'sv', want: qm(qm(W.v, m1), m2), at: 'v', u: W.u, m: m1, m2 };
  }
  if ((m = t.match(new RegExp(`^A price (rises|falls) by ${P} and then (rises|falls) by ${P}\\. Find the overall percentage (increase|decrease)\\.$`)))) {
    const m1 = mult(num(m[2]), m[1] === 'rises'), m2 = mult(num(m[4]), m[3] === 'rises'), tot = qm(qm(m1, m2), H), up = tot.n > 100n * tot.d;
    const ch = qabs(qs(tot, H));
    return { kind: 'sp', want: round(ch, 1), exact: ch, at: 'p', R: 1, m: m1, m2, bar: tot, wordOk: m[5] === (up ? 'increase' : 'decrease') };
  }
  // gold
  const cmp = [[`^${A} is invested at ${P} compound interest per year\\. Find its value after (\\d+) years\\.$`, x => [x[1], x[2], x[3], true, 'v']],
    [`^A \\w+ is bought for ${A}\\. It loses ${P} of its value each year\\. Find its value after (\\d+) years\\.$`, x => [x[1], x[2], x[3], false, 'v']],
    [`^A town has ${A} people\\. The population (grows|falls) by ${P} each year\\. Find the population after (\\d+) years, to the nearest whole number\\.$`, x => [x[1], x[3], x[4], x[2] === 'grows', 'pop']],
    [`^${A} is saved at ${P} compound interest per year\\. How much interest is earned in (\\d+) years\\?$`, x => [x[1], x[2], x[3], true, 'int']]];
  for (const [re, f] of cmp) if ((m = t.match(new RegExp(re)))) {
    const [a, p, n, up, what] = f(m), S = readAmt(a), mm = mult(num(p), up), V = qm(S.v, qp(mm, +n)), R = what === 'pop' ? 0 : 2;
    const want = what === 'int' ? qs(round(V, 2), S.v) : round(V, R);
    return { kind: what === 'int' ? 'int' : 'cmp', want, exact: what === 'int' ? qs(V, S.v) : V, at: 'v', R, u: S.u, m: mm, n: +n, S: S.v };
  }
  const rt = [[`^${A} is invested at a whole-number rate of compound interest\\. After (\\d+) years it is worth ${A}\\. Find the rate\\.$`, x => [x[1], x[2], x[3], true]],
    [`^A \\w+ bought for ${A} is worth ${A} after (\\d+) years\\. It loses the same whole-number percentage of its value each year\\. Find the percentage\\.$`, x => [x[1], x[3], x[2], false]]];
  for (const [re, f] of rt) if ((m = t.match(new RegExp(re)))) {
    const [a, n, b, up] = f(m), S = readAmt(a).v, V = readAmt(b).v, hits = [];
    for (let r = 1; r < 50; r++) if (qe(round(qm(S, qp(mult(Q(r), up), +n)), 2), V)) hits.push(r);
    return { kind: 'rt', want: hits.length === 1 ? Q(hits[0]) : Q(-1), at: 'p', hits, n: +n, S, V, up };
  }
  const yr = [[`^${A} is invested at ${P} compound interest per year\\. After how many whole years will it first be worth more than ${A}\\?$`, x => [x[1], x[2], x[3], true]],
    [`^A \\w+ bought for ${A} loses ${P} of its value each year\\. After how many whole years will it first be worth less than ${A}\\?$`, x => [x[1], x[2], x[3], false]]];
  for (const [re, f] of yr) if ((m = t.match(new RegExp(re)))) {
    const [a, p, b, up] = f(m), S = readAmt(a).v, mm = mult(num(p), up), Tg = readAmt(b).v;
    let y = 0, v = S; for (let k = 1; k <= 60 && !y; k++) { v = qm(v, mm); const d = qs(v, Tg); if (up ? d.n > 0n : d.n < 0n) y = k; }
    return { kind: 'yr', want: Q(y), at: 'n', m: mm, S, y, Tg, up };
  }
  const rc = [[`^After (\\d+) years at ${P} compound interest, an investment is worth ${A}\\. How much was invested\\?$`, x => [x[1], x[2], x[3], true]],
    [`^A \\w+ loses ${P} of its value each year\\. After (\\d+) years it is worth ${A}\\. What was it worth when new\\?$`, x => [x[2], x[1], x[3], false]]];
  for (const [re, f] of rc) if ((m = t.match(new RegExp(re)))) {
    const [n, p, a, up] = f(m), V = readAmt(a), mm = mult(num(p), up);
    return { kind: 'rc', want: qd(V.v, qp(mm, +n)), at: 'v', u: V.u, m: mm, n: +n };
  }
  throw new Error('unknown question ' + t);
}
const fmt = P => P.at === 'p' ? dec(P.want) + '%' : P.at === 'd' ? dec(P.want) : P.at === 'n' ? P.want.n + ' years' : money(P.want, P.u);
const KINDS = { bronze: ['mul', 'inc', 'dec', 'pc'], silver: ['rev', 'sv', 'sp', 'pl'], gold: ['cmp', 'int', 'rt', 'yr', 'rc'] };

// ── 1. every answer, every level, many seeds ──
const SEEDS = 120, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, rounded: 0, bars: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P;
        try { P = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(KINDS[level].includes(P.kind), `level: ${P.kind} does not belong at ${level}: ${tag}`);
        ok(!/NaN|undefined|−0\b|Infinity/.test(q.text + q.answerText + q.steps.map(x => L.stepHtml(x)).join('')), `nan: bad value printed: ${tag}`);
        ok(!/\ba (8|11|18)/.test(q.text) && !/\ban (?!8|11|18|investment|increase)/.test(q.text), `grammar: a/an: ${tag}`);
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b>: ${tag}`);
        if ('wordOk' in P) ok(P.wordOk, `words: increase/decrease or profit/loss does not match the numbers: ${tag}`);
        ok(q.answerText === fmt(P), `value: printed ${q.answerText}, computed ${fmt(P)}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html differs from the text: ${tag}`);
        ok(P.want.n > 0n && qv(P.want) < 1e6, `range: answer out of range: ${tag}`);
        if (P.R != null && !qe(P.want, P.exact)) st.rounded++;
        // nice numbers: exact amounts are whole people, money to 2 d.p., other units to 1 d.p.
        if (P.at === 'v' && P.R == null) ok(P.pop || !P.u ? P.want.d === 1n : places(P.want) <= ('£$€'.includes(P.u) ? 2 : 1), `nice: exact answer has too many places: ${tag}`);
        if (P.kind === 'pc' || P.kind === 'pl') ok(qv(P.exact) >= 0.5 && qv(P.exact) <= 200, `nice: change ${qv(P.exact)}%: ${tag}`);
        if (P.kind === 'sp') ok(P.want.n > 0n, `value: no overall change: ${tag}`);
        if (P.kind === 'rt') ok(P.hits.length === 1, `value: rate has ${P.hits.length} whole-number solutions: ${tag}`);
        if (P.kind === 'yr') ok(P.y >= 2 && P.y <= 10, `value: ${P.y} years: ${tag}`);
        if (P.kind === 'rc') ok(P.want.d === 1n, `value: the start value is whole: ${tag}`);
        // accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText + ' ', dec(P.want)];
        if (P.at === 'v' && P.u && '£$€'.includes(P.u)) { forms.push(dec(P.want).replace(/^(\d+)\.(\d)$/, '$1.$20'), P.u + ' ' + dec(P.want)); if (P.want.d === 1n) forms.push(P.u + P.want.n + '.00'); }
        if (P.at === 'v' && P.u && !'£$€'.includes(P.u)) forms.push(dec(P.want) + P.u);
        if (P.at === 'p') forms.push(dec(P.want) + ' %', dec(P.want) + ' percent');
        if (P.at === 'n') forms.push('after ' + P.want.n + ' years', P.want.n + ' yrs');
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong values get a hint, never "Correct"
        const wrongs = [qa(P.want, Q(1)), qm(P.want, Q(10)), qs(P.want, Q(1, 10))].filter(w => w.n > 0n && !qe(w, P.want));
        for (const w of wrongs) { const txt = dec(w), r = q.check(txt); ok(!r.correct && strip(r.feedback).length > 20, `reject: "${txt}" accepted or no hint (${r.kind}): ${tag}`); }
        if (P.R != null && !qe(P.want, P.exact)) {
          const more = dec(round(P.exact, P.R + 3)); if (!qe(num(more), P.want)) { const r = q.check(more); ok(!r.correct && r.kind === 'round', `round: unrounded "${more}" not asked to round (${r.kind}): ${tag}`); }
        }
        if (P.at === 'v') { const r = q.check(dec(P.want) + '%'); ok(!r.correct && r.kind === 'parse', `parse: a % sign on an amount: ${tag}`); }
        if (P.at === 'p') { const r = q.check('−' + dec(P.want)); ok(!r.correct && r.kind === 'form', `form: a minus sign on a named change: ${tag}`); }
        // worked solution: the multiplier, the bars, the last line
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' '), txt = strip(all);
        if (P.m) ok(txt.includes(places(P.m) > 5 ? dec(P.m).slice(0, dec(P.m).indexOf('.') + 6) + '…' : dec(P.m)), `steps: the multiplier ${dec(P.m)} is not shown: ${tag}`);
        if (P.m2) ok(txt.includes(dec(P.m2)), `steps: the second multiplier ${dec(P.m2)} is not shown: ${tag}`);
        if (P.bar) {
          const bm = all.match(/<span class="wpg-bars" data-p="([\d.]+)">/);
          ok(bm && Math.abs(+bm[1] - qv(P.bar)) < 1e-3, `steps: the bars show ${bm && bm[1]}%, not ${qv(P.bar)}%: ${tag}`);
          const ws = [...all.matchAll(/<span class="wpg-f wpg-f(\d)" style="width:([\d.]+)%">/g)];
          const mx = Math.max(100, qv(P.bar));
          ok(ws.length === 2 && Math.abs(+ws[0][2] - 10000 / mx) < 0.02 && Math.abs(+ws[1][2] - qv(P.bar) * 100 / mx) < 0.02 && (+ws[1][1] === (qv(P.bar) >= 100 ? 1 : 2)),
            `steps: bar widths ${ws.map(w => w[2])}: ${tag}`);
          st.bars++;
        }
        if (P.kind === 'cmp' || P.kind === 'int') ok(txt.includes('^' + P.n) && all.includes('wpg-chain'), `steps: no power or year chain: ${tag}`);
        if (P.kind === 'yr') {
          for (const h of Hs.filter(h => /wpg-row wpg-r[ag]/.test(h) && /year \d+/.test(strip(h)))) {
            const mm = strip(h).match(/year (\d+) .* = ([£$€][\d,]+(?:\.\d+)?)/); if (!mm) { ok(false, `steps: unreadable year row ${strip(h)}: ${tag}`); continue; }
            ok(mm[2] === money(round(qm(P.S, qp(P.m, +mm[1])), 2), mm[2][0]), `steps: year ${mm[1]} value ${mm[2]} is wrong: ${tag}`);
          }
        }
        if (P.kind === 'rt') ok((txt.match(/✓/g) || []).length === 1 && txt.includes('try ' + P.want.n + '%'), `steps: the trial does not end on the rate: ${tag}`);
        const fin = strip(Hs[Hs.length - 1]);
        ok(fin.endsWith(q.answerText), `steps: the last line (${fin}) does not end with the answer: ${tag}`);
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
for (const l of L.LEVELS) ok(KINDS[l].every(k => pk(l, k) > 0.05), `mix: ${l} kinds ${JSON.stringify(stats[l].kinds)}`);
ok(stats.bronze.rounded / stats.bronze.n > 0.1 && stats.gold.rounded / stats.gold.n > 0.2, `mix: rounding needed in ${stats.bronze.rounded} bronze, ${stats.gold.rounded} gold`);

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

// ── 3. the page's examples, the accepted forms and the classic mistakes ──
const mk = (z, lv) => SK.make(Object.assign({ w: 0 }, z), lv || 'gold');
const S = q => q.steps.map(x => strip(L.stepHtml(x))).join(' | ');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got ${r.kind}: ${strip(r.feedback || '')})`); };
q = mk({ k: 'mul', up: true, p: 7 });
ok(q.text === 'Write the multiplier for a 7% increase.' && q.answerText === '1.07', 'make: 7% increase multiplier 1.07');
hint(q, '0.07', /keeps the whole 100%/, '0.07'); hint(q, '1.7', /divide the percentage by 100/, '1.7'); hint(q, '0.93', /multiplier for a decrease/, '0.93');
r = q.check('107%'); ok(!r.correct && r.kind === 'parse', 'checker: 107% for a multiplier');
q = mk({ k: 'mul', up: false, p: 8 });
ok(q.text === 'Write the multiplier for an 8% decrease.' && q.answerText === '0.92', 'make: an 8% decrease multiplier 0.92');
q = mk({ k: 'id', c: 1, up: true, p: 15, W: 240, u: ['£'] });
ok(q.text === 'A coat costs £240. Its price rises by 15%. Find the new price.' && q.answerText === '£276', 'make: £240 up 15% = £276');
ok(/£240 × 1.15 = £276/.test(S(q)) && /100% \+ 15% = 115% = 1.15/.test(S(q)), 'steps: £240 × 1.15 (' + S(q) + ')');
hint(q, '36', /increase only/, 'the increase'); hint(q, '204', /decreases the amount/, 'wrong way'); hint(q, '255', /not the number 15/, '240 + 15');
for (const a of ['276', '£276', '276.00', 'new price = £276', '276 pounds']) ok(q.check(a).correct, `checker-accept: £276 accepts "${a}"`);
q = mk({ k: 'id', c: 1, up: false, p: 35, W: 64, u: ['£'] });
ok(q.text === 'A coat costs £64. In a sale, it is reduced by 35%. Find the sale price.' && q.answerText === '£41.60', 'make: £64 down 35% = £41.60');
ok(/£64 × 0.65 = £41.60/.test(S(q)), 'steps: £64 × 0.65');
for (const a of ['41.6', '41.60', '£41.6']) ok(q.check(a).correct, `checker-accept: £41.60 accepts "${a}"`);
q = mk({ k: 'pc', c: 0, a: 40, b: 46, u: ['£'] });
ok(q.text === 'The price of a coat rises from £40 to £46. Find the percentage increase.' && q.answerText === '15%', 'make: £40 to £46 is 15%');
ok(/46 ÷ 40 = 1.15/.test(S(q)) && /115% − 100% = 15%/.test(S(q)), 'steps: 46 ÷ 40 = 1.15 (' + S(q) + ')');
hint(q, '6', /actual change/, 'the change'); hint(q, '13', /not by £46/, '÷ new'); hint(q, '115', /how far it is from 100%/, '115'); hint(q, '0.15', /Multiply by 100/, 'decimal');
q = mk({ k: 'pc', c: 1, a: 12500, b: 11800 });
ok(q.text === 'The population of a town falls from 12,500 to 11,800. Find the percentage decrease.' && q.answerText === '5.6%', 'make: 12,500 to 11,800 is 5.6%');
ok(/11,800 ÷ 12,500 = 0.944/.test(S(q)) && /100% − 94.4% = 5.6%/.test(S(q)), 'steps: 0.944 (' + S(q) + ')');
q = mk({ k: 'pc', c: 2, a: 1250, b: 1410 });
ok(q.answerText === '12.8%' && q.check('12.8').correct, 'make: 1,250 to 1,410 is 12.8%');
q = mk({ k: 'pc', c: 1, a: 7200, b: 6500 });
ok(q.answerText === '9.7%', 'make: 7,200 to 6,500 is 9.7%');
r = q.check('9.72'); ok(!r.correct && r.kind === 'round', 'checker-round: 9.72 asks for 1 d.p.');
r = q.check('9.8'); ok(!r.correct && r.kind === 'round', 'checker-round: 9.8 is a rounding slip');
q = mk({ k: 'rev', c: 0, up: false, p: 15, W: 80, u: ['£'] });
ok(q.text === 'In a 15% sale, a coat costs £68. Find the price before the sale.' && q.answerText === '£80', 'make: £68 after 15% off was £80');
ok(/£68 ÷ 0.85 = £80/.test(S(q)), 'steps: £68 ÷ 0.85');
hint(q, '78.2', /not of £68/, '£68 + 15%'); hint(q, '57.8', /You multiplied/, '× 0.85');
q = mk({ k: 'rev', c: 0, up: true, p: 20, W: 80, u: ['£'] });
ok(q.text === 'After a 20% increase, the price of a coat is £96. Find the original price.' && q.answerText === '£80', 'make: £96 after 20% up was £80');
hint(q, '76.8', /not of £96/, '£96 − 20%');
q = mk({ k: 'sv', up: true, p: 10, up2: false, p2: 10, W: 80, u: ['£'] });
ok(q.text === 'A coat costs £80. Its price rises by 10%, then the new price falls by 10%. Find the final price.' && q.answerText === '£79.20', 'make: £80 +10% −10% = £79.20');
hint(q, '80', /do not add up/, 'back to £80'); hint(q, '88', /first change only/, 'after one change');
q = mk({ k: 'sp', up: true, p: 20, up2: false, p2: 20 });
ok(q.text === 'A price rises by 20% and then falls by 20%. Find the overall percentage decrease.' && q.answerText === '4%', 'make: +20% then −20% is a 4% decrease');
ok(/1.2 × 0.8 = 0.96/.test(S(q)) && /100% − 96% = 4%/.test(S(q)), 'steps: 1.2 × 0.8 = 0.96 (' + S(q) + ')');
hint(q, '0', /do not add up/, '0%'); hint(q, '96', /from 100%/, '96%');
q = mk({ k: 'sp', up: false, p: 25, up2: true, p2: 25 });
ok(q.answerText === '6.3%' && q.check('6.3%').correct && q.check('6.25').kind === 'round', 'make: −25% then +25% is 6.25% ≈ 6.3%');
q = mk({ k: 'pl', a: 40, b: 52, u: ['£'] });
ok(q.text === 'A shop buys a coat for £40 and sells it for £52. Find the percentage profit.' && q.answerText === '30%', 'make: £40 to £52 is 30% profit');
hint(q, '12', /actual profit/, 'the profit'); hint(q, '23.1', /cost price/, '÷ selling price');
q = mk({ k: 'pl', a: 250, b: 190, u: ['£'] });
ok(q.text === 'Mia buys a coat for £250 and later sells it for £190. Find the percentage loss.' && q.answerText === '24%', 'make: £250 to £190 is a 24% loss');
q = mk({ k: 'cmp', c: 0, up: true, P: 2500, r: 3, n: 4, u: ['£'] });
ok(q.text === '£2,500 is invested at 3% compound interest per year. Find its value after 4 years.' && q.answerText === '£2,813.77', 'make: £2,500 at 3% for 4 years = £2,813.77');
ok(/£2,500 × 1.03\^4 = £2,813.7720…/.test(S(q)), 'steps: 2500 × 1.03^4 (' + S(q) + ')');
for (const a of ['2813.77', '£2,813.77', '2,813.77', '£2813.77']) ok(q.check(a).correct, `checker-accept: £2,813.77 accepts "${a}"`);
hint(q, '2800', /simple interest/, 'simple'); hint(q, '10300', /Use a power/, '× 4'); hint(q, '313.77', /how much it grew/, 'interest only');
hint(q, '2731.82', /number of years/, 'three years');
r = q.check('2813.7702'); ok(!r.correct && r.kind === 'round', 'checker-round: 2813.7702');
r = q.check('2813.78'); ok(!r.correct && r.kind === 'round', 'checker-round: 2813.78');
q = mk({ k: 'cmp', c: 1, up: false, P: 18000, r: 12, n: 3, u: ['£'] });
ok(q.text === 'A car is bought for £18,000. It loses 12% of its value each year. Find its value after 3 years.' && q.answerText === '£12,266.50', 'make: £18,000 down 12% for 3 years = £12,266.50');
hint(q, '25288.7', /multiplier is 0.88/, '× 1.12');
q = mk({ k: 'cmp', c: 2, up: true, P: 24000, r: 2.5, n: 5 });
ok(/to the nearest whole number\.$/.test(q.text) && q.answerText === '27,154', 'make: 24,000 people up 2.5% for 5 years = 27,154 (' + q.answerText + ')');
q = mk({ k: 'int', up: true, P: 4000, r: 2.5, n: 3, u: ['£'] });
ok(q.text === '£4,000 is saved at 2.5% compound interest per year. How much interest is earned in 3 years?' && q.answerText === '£307.56', 'make: interest on £4,000 at 2.5% for 3 years = £307.56');
hint(q, '4307.56', /total value/, 'the total'); hint(q, '300', /simple interest/, 'simple');
q = mk({ k: 'rt', up: true, P: 5000, r: 5, n: 3, u: ['£'] });
ok(q.text === '£5,000 is invested at a whole-number rate of compound interest. After 3 years it is worth £5,788.13. Find the rate.' && q.answerText === '5%', 'make: £5,000 to £5,788.13 in 3 years is 5%');
ok(/try 4% £5,000 × 1.04\^3 = £5,624.32 \(too low\)/.test(S(q)) && /try 5% £5,000 × 1.05\^3 = £5,788.13 ✓/.test(S(q)), 'steps: trial 4%, 5% (' + S(q) + ')');
q = mk({ k: 'yr', up: true, P: 3000, r: 4, T: 3500, u: ['£'] });
ok(q.text === '£3,000 is invested at 4% compound interest per year. After how many whole years will it first be worth more than £3,500?' && q.answerText === '4 years', 'make: £3,000 at 4% first above £3,500 after 4 years');
ok(/year 3 £3,000 × 1.04\^3 = £3,374.59/.test(S(q)) && /year 4 £3,000 × 1.04\^4 = £3,509.58 ✓/.test(S(q)), 'steps: years 3 and 4 (' + S(q) + ')');
hint(q, '3', /Not yet: after 3 years it is worth £3,374.59/, 'one year short'); hint(q, '5', /Too far/, 'one year over');
for (const a of ['4', '4 years', 'after 4 years']) ok(q.check(a).correct, `checker-accept: 4 years accepts "${a}"`);
q = mk({ k: 'rc', up: true, n: 2, P: 2000, r: 5, u: ['£'] });
ok(q.text === 'After 2 years at 5% compound interest, an investment is worth £2,205. How much was invested?' && q.answerText === '£2,000', 'make: £2,205 after 2 years at 5% was £2,000');
ok(/£2,205 ÷ 1.1025 = £2,000/.test(S(q)), 'steps: £2,205 ÷ 1.1025 (' + S(q) + ')');
hint(q, '2431.01', /You multiplied/, '× 1.05²'); hint(q, '1990.01', /cannot take it off/, '× 0.95²'); hint(q, '2004.55', /simple interest/, '÷ 1.1');
for (let i = 0; i < 3000; i++) {
  const chars = '0123456789.%£/ -xabc=,'; let s = ''; const len = 1 + Math.floor(Math.random() * 12);
  for (let j = 0; j < len; j++) s += chars[Math.floor(Math.random() * chars.length)];
  for (const qq of [q, mk({ k: 'pc', c: 1, a: 7200, b: 6500 }), mk({ k: 'yr', up: true, P: 3000, r: 4, T: 3500, u: ['£'] })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'percentage-change.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 26 * 1024, `size: percentage-change.js is ${bytes} bytes (budget 26 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-percentage-change: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ${stats.bronze.bars + stats.silver.bars} bars read back; ` +
  `kinds ${JSON.stringify(Object.assign({}, stats.bronze.kinds, stats.silver.kinds, stats.gold.kinds))}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
