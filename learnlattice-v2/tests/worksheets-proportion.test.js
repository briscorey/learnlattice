// Direct and inverse proportion generator: every answer recomputed, every level, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("A recipe for 4 people uses 300 g of flour. …",
// "Use the exchange rate £1 = €1.16. …", "Pack A: … Pack B: …", "4 builders take 6 days …", "Table: x = …; y = …",
// "Graph: a curve through (2, 6), …", "y is inversely proportional to x². When x = 2, y = 9. …") is read here, the answer
// is worked out here (integer pence and cents, exact fractions for k, square roots checked exactly), and the printed
// answer text is compared with it. The worked steps are read back: the value for one, the constant product, k.
// Run: node tests/worksheets-proportion.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'proportion.js'));
const SK = L.skills.proportion;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const flat = h => String(h).replace(/<[^>]+>/g, '');
// exact fractions [n, d] (independent of the engine)
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
const qd = s => { const [w, f = ''] = String(s).split('.'); return Q(+(w + f), 10 ** f.length); }; // "13.5" -> [27, 2]
const qm = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const qp = (a, p) => { let o = [1, 1]; for (let i = 0; i < Math.abs(p); i++) o = qm(o, a); return p < 0 ? qv([1, 1], o) : o; };
const qe = (a, b) => a[0] === b[0] && a[1] === b[1], qn = a => a[0] / a[1];
const term = a => { let d = a[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 && 10000 % a[1] === 0; };
const dec = a => { let k = 0; while (10 ** k % a[1]) k++; return (a[0] / a[1]).toFixed(k); };
const isq = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };
const sf3 = v => String(+v.toPrecision(3));
const money = (c, u) => u + (c % 100 ? (c / 100).toFixed(2) : String(c / 100)); // cents -> £5.44 or £5
const cents = s => Math.round(+s * 100);
const SUP = { '': 1, '²': 2 };

// read a printed question: {kind, want (answer text), val (number or word), at, ...}
function readQ(t) {
  let m;
  if ((m = t.match(/^A recipe for (\d+) people uses (\d+) (g|ml) of (.+)\. How much \4 is needed for (\d+) people\?$/))) {
    const [a, A, u, b] = [+m[1], +m[2], m[3], +m[5]];
    if (A % a) throw new Error('one person is not whole');
    return { kind: 'rec', at: 'n', a, b, one: A / a, val: A / a * b, want: A / a * b + ' ' + u, unit: u };
  }
  if ((m = t.match(/^A car uses (\d+) litres of fuel to travel (\d+) km\. How far can it travel on (\d+) litres\?$/))) {
    const [a, A, b] = [+m[1], +m[2], +m[3]];
    if (A % a) throw new Error('one litre is not whole');
    return { kind: 'rec', at: 'n', a, b, one: A / a, val: A / a * b, want: A / a * b + ' km', unit: 'km' };
  }
  if ((m = t.match(/^(\d+) (.+) cost ([£$€])([\d.]+)\. How much do (\d+) \2 cost\?$/))) {
    const [a, u, C, b] = [+m[1], m[3], cents(m[4]), +m[5]];
    if (C % a) throw new Error('one item is not whole pence');
    return { kind: 'buy', at: 'n', a, b, u, one: C / a / 100, val: C / a * b / 100, want: money(C / a * b, u) };
  }
  if ((m = t.match(/^(\w+) earns ([£$€])([\d.]+) for (\d+) hours of work\. How much does \1 earn for (\d+) hours\?$/))) {
    const [u, C, a, b] = [m[2], cents(m[3]), +m[4], +m[5]];
    if (C % a) throw new Error('one hour is not whole pence');
    return { kind: 'buy', at: 'n', a, b, u, one: C / a / 100, val: C / a * b / 100, want: money(C / a * b, u) };
  }
  if ((m = t.match(/^Use the exchange rate ([£$€])1 = ([£$€])(\d\.\d\d)\. Change ([£$€])([\d.]+) into (pounds|euros|dollars)\.$/))) {
    const [c1, c2, R, c, A] = [m[1], m[2], Math.round(+m[3] * 100), m[4], cents(m[5])], NAME = { '£': 'pounds', '€': 'euros', '$': 'dollars' };
    if (c === c1) { if (NAME[c2] !== m[6]) throw new Error('into'); if (A * R % 100) throw new Error('not whole cents'); return { kind: 'fx', at: 'n', val: A * R / 10000, want: money(A * R / 100, c2), u: c2 }; }
    if (c !== c2 || NAME[c1] !== m[6]) throw new Error('currencies');
    if (A * 100 % R) throw new Error('not whole cents back');
    return { kind: 'fxb', at: 'n', val: A / R, want: money(A * 100 / R, c1), u: c1 };
  }
  if ((m = t.match(/^(Pack|Box) A: (\d+) (?:g of )?(.+?) for ([£$€])([\d.]+)\. \1 B: (\d+) (?:g of )?\3 for \4([\d.]+)\. Which (pack|box) is better value\?$/))) {
    const n = [+m[2], +m[6]], c = [cents(m[5]), cents(m[7])], per = n.map((x, i) => c[i] / x);
    if (per[0] === per[1]) throw new Error('same value');
    const w = per[0] < per[1] ? 'A' : 'B';
    return { kind: 'best', at: 'ab', val: w, other: w === 'A' ? 'B' : 'A', want: m[1] + ' ' + w, mass: m[1] === 'Box', per, n, c, diff: Math.abs(per[0] - per[1]) / Math.min(...per) };
  }
  const inv = [/^(\d+) (?:builders|painters) take (\d+) days to [^.]+\. Working at the same rate, how many (days) would (\d+) (?:builders|painters) take\?$/,
    /^(\d+) identical pumps empty a pond in (\d+) hours\. How many (hours) would (\d+) of these pumps take\?$/,
    /^A farmer has enough hay to feed (\d+) horses for (\d+) (days)\. How many days would the same hay last (\d+) horses\?$/,
    /^At an average speed of (\d+) km\/h, a journey takes ([\d.]+) (hours)\. How long does the same journey take at \d+ km\/h\? Give your answer in hours\.$/];
  for (const re of inv) if ((m = t.match(re))) {
    let b = +m[4]; if (!m[4] || /speed/.test(t)) b = +t.match(/at (\d+) km\/h\?/)[1];
    const a = +m[1], d = +m[2], K = a * d, v = K / b;
    return { kind: /speed/.test(t) ? 'spd' : 'inv', at: 'n', a, d, b, K, val: v, want: +v.toFixed(6) + ' ' + m[3], dir: d * b / a };
  }
  const ask = ' Is y directly proportional to x, inversely proportional to x, or neither?';
  if ((m = t.match(/^Table: x = ([\d, ]+); y = ([\d., ]+)\.(.*)$/)) && m[3] === ask) {
    const xs = m[1].split(', ').map(Number), ys = m[2].split(', ').map(Number);
    return Object.assign({ kind: 'tab', at: 'w', xs, ys }, classify(xs, ys));
  }
  if ((m = t.match(/^Graph: (a straight line|a curve) through (.+)\.(.*)$/)) && m[3] === ask) {
    const pts = [...m[2].matchAll(/\((\d+(?:\.\d+)?), (\d+(?:\.\d+)?)\)/g)].map(p => [+p[1], +p[2]]);
    const zero = pts[0][0] === 0 && pts[0][1] === 0, P = zero ? pts.slice(1) : pts, c = classify(P.map(p => p[0]), P.map(p => p[1]));
    if (zero !== (c.val === 'd')) throw new Error('(0, 0) listed for a graph that is not direct');
    if ((m[1] === 'a curve') !== (c.val === 'i')) throw new Error('shape does not match the points');
    if (m[1] !== 'a curve' && c.val === 'n') { // the points must lie on one straight line
      const g = (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]);
      if (!P.every(p => Math.abs(p[1] - P[0][1] - g * (p[0] - P[0][0])) < 1e-9)) throw new Error('not a straight line');
      c.down = g < 0;
    }
    return Object.assign({ kind: 'gr', at: 'w', pts: P }, c);
  }
  const PR = '(directly|inversely) proportional to (the square of )?(\\w)(²)?';
  if ((m = t.match(new RegExp(`^(\\w) is ${PR}\\. When \\4 = ([\\d.]+), \\1 = ([\\d.]+)\\. (.+)$`)))) {
    const [Y, X] = [m[1], m[4]], sq = m[3] || m[5] ? 2 : 1, p = m[2] === 'directly' ? sq : -sq;
    if (m[3] && m[5]) throw new Error('square twice');
    const x0 = qd(m[6]), y0 = qd(m[7]), K = qv(y0, qp(x0, p)), rest = m[8];
    const r = { kind: 'alg', p, K, Y, X, x0, y0, k: dec(K) };
    if (!term(K)) throw new Error('k does not stop');
    const fo = `${Y} = ` + (p > 0 ? (qe(K, [1, 1]) ? '' : dec(K)) + X + (p > 1 ? '²' : '') : dec(K) + '/' + X + (p < -1 ? '²' : ''));
    if (rest === `Write a formula for ${Y} in terms of ${X}.`) return Object.assign(r, { kind: 'algf', at: 'f', want: fo, fo });
    const sfq = / Give your answer to 3 significant figures\.$/.test(rest), base = rest.replace(/ Give your answer to 3 significant figures\.$/, '');
    let ex, v, mm;
    if ((mm = base.match(new RegExp(`^Find ${Y} when ${X} = ([\\d.]+)\\.$`)))) {
      const x1 = qd(mm[1]); ex = qm(K, qp(x1, p)); v = qn(ex); r.kind = 'algy'; r.g = x1;
      r.wrong = [qn(qm(qv(y0, qp(x0, -p)), qp(x1, -p)))];
      if (Math.abs(p) === 2) r.wrong.push(qn(qm(qv(y0, qp(x0, p / 2)), qp(x1, p / 2))));
    } else if ((mm = base.match(new RegExp(`^Find (the positive value of )?${X} when ${Y} = ([\\d.]+)\\.$`)))) {
      if (!!mm[1] !== (Math.abs(p) === 2)) throw new Error('"positive" only for squares');
      const y1 = qd(mm[2]), X2 = p > 0 ? qv(y1, K) : qv(K, y1); r.kind = 'algx'; r.g = y1; r.X2 = X2;
      if (Math.abs(p) === 1) { ex = X2; v = qn(X2); } else { const a = isq(X2[0]), b = isq(X2[1]); ex = a !== null && b !== null ? Q(a, b) : null; v = Math.sqrt(qn(X2)); }
    } else throw new Error('ask ' + rest);
    const exact = ex && term(ex);
    if (exact === sfq) throw new Error('3 s.f. stated ' + sfq + ' but exact ' + exact);
    const s = exact ? dec(ex) : sf3(v);
    return Object.assign(r, { at: 'n', sf: !exact, val: exact ? qn(ex) : +s, raw: v, want: (r.kind === 'algy' ? Y : X) + ' = ' + s });
  }
  if ((m = t.match(new RegExp(`^(\\w) is ${PR}\\. \\4 is (doubled|tripled|halved|multiplied by (\\d+)|divided by (\\d+))\\. What happens to \\1\\?$`)))) {
    const sq = m[3] || m[5] ? 2 : 1, p = m[2] === 'directly' ? sq : -sq;
    const f = { doubled: [2, 1], tripled: [3, 1], halved: [1, 2] }[m[6]] || (m[7] ? [+m[7], 1] : [1, +m[8]]), M = qp(f, p);
    return { kind: 'sc', at: 's', p, f, M, Y: m[1], X: m[4], want: M[1] === 1 ? `${m[1]} is multiplied by ${M[0]}` : M[0] === 1 ? `${m[1]} is divided by ${M[1]}` : 'bad' };
  }
  throw new Error('unknown question ' + t);
}
function classify(xs, ys) {
  const r = xs.map((x, i) => Q(Math.round(ys[i] * 100), Math.round(x * 100))), pr = xs.map((x, i) => x * ys[i]);
  const d = r.every(a => qe(a, r[0])), i = pr.every(v => Math.abs(v - pr[0]) < 1e-9);
  if (d && i) throw new Error('both');
  const val = d ? 'd' : i ? 'i' : 'n';
  return { val, want: { d: 'direct proportion', i: 'inverse proportion', n: 'neither' }[val], k: d ? qn(r[0]) : i ? pr[0] : null };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
const WORDS = { d: ['direct', 'Direct proportion', 'directly proportional', 'y is directly proportional to x'], i: ['inverse', 'Inverse proportion', 'inversely proportional', 'indirect'], n: ['neither', 'Neither', 'none', 'not proportional'] };
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, sf: 0, pw: {} };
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
        if (P.sf) st.sf++;
        if (P.p) st.pw[P.p] = (st.pw[P.p] || 0) + 1;
        ok(q.answerText === P.want, `value: printed ${q.answerText}, computed ${P.want}: ${tag}`);
        ok(flat(q.answerHtml) === q.answerText, `html: the answer html differs from the text: ${tag}`);
        const all = q.steps.map(x => L.stepHtml(x)).join(' '), txt = strip(all);
        ok(!/NaN|undefined|Infinity|null|[−-]0(?![.\d])|\be[+-]\d/.test(q.html + q.answerHtml + all + q.text), `nice: NaN, undefined or −0: ${tag}`);
        ok(!/\d\.\d{5,}(?!…)/.test(strip(q.html) + ' ' + txt.replace(/\d+\.\d+…/g, '')), `nice: a long decimal on the sheet: ${tag}`);
        // numbers nice
        if (P.at === 'n') {
          if (P.kind === 'rec') ok(Number.isInteger(P.val) && P.val <= 3600, `value: a whole amount: ${tag}`);
          if (P.kind === 'buy' || P.kind === 'fx' || P.kind === 'fxb') ok(Math.abs(P.val * 100 - Math.round(P.val * 100)) < 1e-9 && P.val > 0, `value: whole pence: ${tag}`);
          if (P.kind === 'inv' || P.kind === 'spd') {
            ok(Number.isInteger(P.val * 2) && P.val >= 1.5 && P.val !== P.d && P.a !== P.b, `value: inverse answers are halves at least 1.5: ${tag}`);
            ok(txt.includes(`${P.a} × ${P.d} = ${P.K}`), `steps: the constant product ${P.a} × ${P.d} = ${P.K} is not shown: ${tag}`);
          }
          if (P.kind === 'rec' || P.kind === 'buy') ok(txt.includes(`÷ ${P.a} = ${P.kind === 'rec' ? P.one + ' ' + P.unit : money(Math.round(P.one * 100), P.u)} `), `steps: the value for one (${P.one}) is not shown: ${tag}`);
          if (P.kind.startsWith('alg')) {
            ok(txt.includes(`= ${P.k}`) && new RegExp(`k = [\\d.]+ [×÷] [\\d.]+ = ${P.k.replace('.', '\\.')}\\b`).test(txt), `steps: k = ${P.k} is not worked out: ${tag}`);
            ok(P.raw >= 0.01 && P.raw < 1e5, `value: answer size: ${tag}`);
            if (P.sf) ok(txt.includes(`= ${P.want.split(' = ')[1]} (3 s.f.)`), `steps: the rounding is not shown: ${tag}`);
          }
        }
        if (P.kind === 'best') ok(P.diff < 0.35 && P.n[0] !== P.n[1], `value: best buy prices close enough to need working: ${tag}`);
        if (P.kind === 'tab' || P.kind === 'gr') {
          if (P.k != null) ok(txt.includes(P.val === 'd' ? `always ${P.k}` : `= ${P.k}`), `steps: the constant ${P.k} is not shown: ${tag}`);
          if (P.kind === 'gr') {
            ok((q.html.match(/<circle /g) || []).length === P.pts.length && /<polyline class="wpp-cu" points="[\d.,]+ [\d., ]+"/.test(q.html), `graph: the points or the line are missing: ${tag}`);
            ok(/class="wpp-sr"/.test(q.html), `graph: no words for screen readers: ${tag}`);
          } else ok((q.html.match(/<i>/g) || []).length === 2 * P.xs.length, `table: the table on the sheet is not ${P.xs.length} pairs: ${tag}`);
        }
        // the last step gives the answer
        const fin = strip(q.steps[q.steps.length - 1].html);
        const core = P.at === 'w' ? P.want.split(' ')[0] : P.at === 'ab' ? P.val : P.at === 's' ? P.want.split(' ').pop() : P.at === 'f' ? P.want : P.want.replace(/ (g|ml|km|days|hours)$/, '').replace(/^\w = /, '');
        ok(fin.replace(/ /g, '').includes(String(core).replace(/ /g, '')), `steps: the last line (${fin}) does not give ${core}: ${tag}`);
        // accepted forms
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.at === 'n') { const n0 = P.want.replace(/^\w = /, '').replace(/ \w+$/, '').replace(/^[£$€]/, ''); forms.push(n0); if (P.u) forms.push(P.u + (+n0).toFixed(2)); if (P.kind.startsWith('alg')) forms.push(n0); }
        if (P.at === 'w') forms.push(...WORDS[P.val]);
        if (P.at === 'ab') forms.push(P.val, P.val.toLowerCase(), `${P.want} is better value`, `${P.want.split(' ')[0].toLowerCase()} ${P.val.toLowerCase()}`);
        if (P.at === 's') forms.push(...(P.M[1] === 1 ? [`× ${P.M[0]}`, `x${P.M[0]}`, String(P.M[0]), `multiplied by ${P.M[0]}`, `${P.M[0]} times bigger`] : [`÷ ${P.M[1]}`, `/${P.M[1]}`, `divided by ${P.M[1]}`, `1/${P.M[1]}`, `× 1/${P.M[1]}`]));
        if (P.at === 'f') {
          const k = P.k, X = P.X, Y = P.Y, e = Math.abs(P.p) === 2 ? '^2' : '';
          forms.push(P.p > 0 ? `${Y}=${k}${X}${e}` : `${Y}=${k}/${X}${e}`, P.p > 0 ? `${k}*${X}${e}` : `${k}/(${X}${e})`, P.p > 0 ? `${Y} = ${k} × ${X}${e}` : `${Y} = ${k}${X}^-${Math.abs(P.p)}`);
          if (P.K[1] > 1) forms.push(P.p > 0 ? `${Y} = ${P.K[0]}${X}${e}/${P.K[1]}` : `${Y} = ${P.K[0]}/(${P.K[1]}${X}${e})`);
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // rejections
        const bad = [];
        // val + 1 is a genuine near-miss (a rounding slip) once it is within 1% of a 3 s.f. answer, so the checker rightly
        // answers it with a rounding hint; only use it as a plain wrong answer when it is further away.
        if (P.at === 'n') { if (!P.sf || 1 / Math.abs(P.val) >= 0.01) bad.push(String(+(P.val + 1).toFixed(2))); bad.push(String(+(P.val * 2).toFixed(2))); }
        if (P.at === 'w') bad.push(...'din'.split('').filter(x => x !== P.val).map(x => WORDS[x][0]));
        if (P.at === 'ab') bad.push(P.other, 'Pack ' + P.other);
        if (P.at === 's') bad.push(P.M[1] === 1 ? `÷ ${P.M[0]}` : `× ${P.M[1]}`, String(qn(P.M) + 1));
        if (P.at === 'f') bad.push(P.p > 0 ? `${P.Y} = ${P.k}/${P.X}${Math.abs(P.p) === 2 ? '²' : ''}` : `${P.Y} = ${P.k}${P.X}${Math.abs(P.p) === 2 ? '²' : ''}`, `${P.Y} = ${+(qn(P.K) + 1).toFixed(3)}${P.p > 0 ? '' : '/'}${P.X}${Math.abs(P.p) === 2 ? '²' : ''}`);
        for (const a of bad) { const r = q.check(a); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 15, `reject: "${a}" accepted or no hint (${r.kind}): ${tag}`); }
        if (P.sf) { const r = q.check(String(+P.raw.toPrecision(6))); ok(!r.correct && r.kind === 'round', `round: an unrounded answer not flagged: ${tag}`); }
        // level rules
        const K = { bronze: ['rec', 'buy', 'fx', 'fxb', 'best'], silver: ['inv', 'spd', 'tab', 'gr'], gold: ['algf', 'algy', 'algx', 'sc'] }[level];
        ok(K.includes(P.kind), `level: ${P.kind} on ${level}: ${tag}`);
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['rec', 'buy', 'best'].every(k => pk('bronze', k) > 0.15) && pk('bronze', 'fx') > 0.05 && pk('bronze', 'fxb') > 0.05, `mix: bronze (${JSON.stringify(stats.bronze.kinds)})`);
ok(['inv', 'tab', 'gr'].every(k => pk('silver', k) > 0.2) && pk('silver', 'spd') > 0.03, `mix: silver (${JSON.stringify(stats.silver.kinds)})`);
ok(['algf', 'algy', 'algx', 'sc'].every(k => pk('gold', k) > 0.1) && stats.gold.sf > stats.gold.n * 0.05 && stats.gold.sf < stats.gold.n * 0.4, `mix: gold (${JSON.stringify(stats.gold.kinds)}, ${stats.gold.sf} to 3 s.f.)`);
ok([1, 2, -1, -2].every(p => (stats.gold.pw[p] || 0) > stats.gold.n * 0.08), `mix: gold powers (${JSON.stringify(stats.gold.pw)})`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const fl = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(fl(a) === fl(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples, the accepted forms and the classic mistakes ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${r.kind}: ${strip(r.feedback || '')})`); };
const F = (n, d = 1) => L.frac.F(n, d);
q = mk({ k: 'rec', c: 0, a: 4, b: 6, u: 15 });
ok(q.text === 'A recipe for 4 people uses 300 g of flour. How much flour is needed for 6 people?' && q.answerText === '450 g', 'make: 300 g for 4, 450 g for 6');
for (const a of ['450', '450 g', '450g', ' 450 grams ']) ok(q.check(a).correct, `checker-accept: 450 g accepts "${a}"`);
hint(q, '75', /for one/, 'one person');
hint(q, '1800', /for one first/, '300 × 6');
hint(q, '302', /does not add/, '300 + 2');
q = mk({ k: 'buy', w: 0, n: 0, a: 5, b: 8, u: '£', p: 68 });
ok(q.text === '5 pens cost £3.40. How much do 8 pens cost?' && q.answerText === '£5.44', 'make: 5 pens £3.40, 8 pens £5.44');
for (const a of ['5.44', '£5.44', '£ 5.44']) ok(q.check(a).correct, `checker-accept: £5.44 accepts "${a}"`);
q = mk({ k: 'fx', c: 0, r: 116, A: 50, d: 1 });
ok(q.text === 'Use the exchange rate £1 = €1.16. Change €58 into pounds.' && q.answerText === '£50', 'make: €58 at £1 = €1.16 is £50');
hint(q, '67.28', /divide/, 'multiplied back');
q = mk({ k: 'fx', c: 0, r: 116, A: 40, d: 0 });
ok(q.text === 'Use the exchange rate £1 = €1.16. Change £40 into euros.' && q.answerText === '€46.40', 'make: £40 at £1 = €1.16 is €46.40');
q = mk({ k: 'best', m: 0, c: 0, n1: 6, n2: 10, p1: 45, p2: 42, u: '£' });
ok(q.text === 'Pack A: 6 rolls of tape for £2.70. Pack B: 10 rolls of tape for £4.20. Which pack is better value?' && q.answerText === 'Pack B', 'make: best buy, 45p against 42p');
for (const a of ['B', 'b', 'pack B', 'Pack B is better value', 'B is better than A']) ok(q.check(a).correct, `checker-accept: Pack B accepts "${a}"`);
hint(q, 'A', /costs less in total, but you get less/, 'the cheaper pack');
r = q.check('C'); ok(!r.correct && r.kind === 'parse', 'checker-parse: C is not a pack');
q = mk({ k: 'best', m: 1, c: 0, n1: 500, n2: 750, p1: 48, p2: 46, u: '£' });
ok(q.text === 'Box A: 500 g of cereal for £2.40. Box B: 750 g of cereal for £3.45. Which box is better value?' && q.answerText === 'Box B', 'make: cereal per 100 g');
ok(/£3\.45 ÷ 7\.5 = £0\.46 per 100 g/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: price per 100 g');
q = mk({ k: 'inv', c: 0, a: 4, d: 6, b: 3 });
ok(q.text === '4 builders take 6 days to build a wall. Working at the same rate, how many days would 3 builders take?' && q.answerText === '8 days', 'make: 4 builders 6 days, 3 builders 8 days');
ok(/4 × 6 = 24 builder-days of work/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: 24 builder-days');
ok(/wpp-amg/.test(q.steps.map(x => L.stepHtml(x)).join('')), 'steps: the area model for 24 builder-days');
hint(q, '4.5', /inverse proportion/, 'treated as direct');
hint(q, '24', /total/, 'the total');
q = mk({ k: 'inv', c: 4, a: 60, d: 3, b: 45 });
ok(q.text === 'At an average speed of 60 km/h, a journey takes 3 hours. How long does the same journey take at 45 km/h? Give your answer in hours.' && q.answerText === '4 hours', 'make: 60 km/h for 3 h, 45 km/h for 4 h');
const tz = { k: 'tab', t: 'i', kk: 12, xs: [1, 2, 3, 4], f: x => 12 / x };
q = mk(tz);
ok(q.text === 'Table: x = 1, 2, 3, 4; y = 12, 6, 4, 3. Is y directly proportional to x, inversely proportional to x, or neither?' && q.answerText === 'inverse proportion', 'make: 12/x table');
hint(q, 'direct', /x × y/, 'direct');
q = mk({ k: 'gr', t: 'n', tn: 1, f: x => 12 - 2 * x, xm: 6, ym: 12, xs: [1, 2, 3] });
ok(q.text === 'Graph: a straight line through (1, 10), (2, 8) and (3, 6). Is y directly proportional to x, inversely proportional to x, or neither?' && q.answerText === 'neither', 'make: a falling line is neither');
hint(q, 'inverse', /straight line going down is not inverse/, 'a falling line called inverse');
q = mk({ k: 'gr', t: 'n', f: x => 2 * x + 3, xm: 8, ym: 19, xs: [2, 4, 6] });
hint(q, 'direct', /\(0, 0\)/, 'a line with an intercept called direct');
q = mk({ k: 'alg', s: 'f', p: 2, L: 0, w: 0, x0: 3, K: F(4) });
ok(q.text === 'y is directly proportional to x². When x = 3, y = 36. Write a formula for y in terms of x.' && q.answerText === 'y = 4x²', 'make: y = 4x²');
for (const a of ['y = 4x^2', 'y=4x²', '4x^2', 'y = 4 × x^2', 'y=4*x*x', 'y = (4)(x^2)']) ok(q.check(a).correct, `checker-accept: y = 4x² accepts "${a}"`);
hint(q, 'y = 4/x^2', /not k ÷/, 'inverse instead of direct');
hint(q, 'y = 12x', /x² in it/, 'no square');
hint(q, 'y = 9x^2', /check k/, 'k = 9');
hint(q, 'y = kx^2', /value of k/, 'k left in');
r = q.check('y = 4z^2'); ok(!r.correct && r.kind === 'parse', 'checker-parse: wrong letter');
r = q.check('x = 4y^2'); ok(!r.correct && r.kind === 'parse', 'checker-parse: wrong subject');
q = mk({ k: 'alg', s: 'y', p: -2, L: 0, w: 1, x0: 2, K: F(36), q: F(3) });
ok(q.text === 'y is inversely proportional to the square of x. When x = 2, y = 9. Find y when x = 3.' && q.answerText === 'y = 4', 'make: y = 36/x², x = 3 gives 4');
for (const a of ['y = 36/x^2', 'y=36x^-2', '36/(x^2)']) ok(mk({ k: 'alg', s: 'f', p: -2, L: 0, w: 1, x0: 2, K: F(36) }).check(a).correct, `checker-accept: y = 36/x² accepts "${a}"`);
hint(q, '20.25', /Inversely proportional/, 'treated as direct');
hint(q, '6', /square/, 'square forgotten');
q = mk({ k: 'alg', s: 'x', p: 2, L: 0, w: 0, x0: 3, K: F(4), q: F(5), y1: 50 });
ok(q.text === 'y is directly proportional to x². When x = 3, y = 36. Find the positive value of x when y = 50. Give your answer to 3 significant figures.' && q.answerText === 'x = 3.54', 'make: 50 = 4x², x = 3.54');
r = q.check('3.5355'); ok(!r.correct && r.kind === 'round', 'checker-round: 3.5355');
r = q.check('3.53'); ok(!r.correct && r.kind === 'round', 'checker-round: 3.53 is close');
hint(q, '12.5', /square root/, 'x² given');
q = mk({ k: 'sc', s: 'sc', p: -2, L: 0, w: 0, f: 1 });
ok(q.text === 'y is inversely proportional to x². x is tripled. What happens to y?' && q.answerText === 'y is divided by 9', 'make: 1/x², x tripled, y ÷ 9');
for (const a of ['÷ 9', 'divided by 9', '1/9', 'y is divided by 9', 'x 1/9', '/9']) ok(q.check(a).correct, `checker-accept: ÷ 9 accepts "${a}"`);
hint(q, '× 9', /smaller/, 'the wrong way');
hint(q, '÷ 3', /square/, 'not squared');
q = mk({ k: 'sc', s: 'sc', p: 2, L: 0, w: 0, f: 0 });
ok(q.answerText === 'y is multiplied by 4' && q.check('quadrupled').correct === false && q.check('4 times').correct && q.check('multiplied by 4').correct, 'make: x², doubled, × 4');
// fuzz: nothing throws, every reply says something
let seedR = 97531;
const rnd = () => { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; };
const fq = [mk({ k: 'rec', c: 0, a: 4, b: 6, u: 15 }), mk({ k: 'best', m: 0, c: 0, n1: 6, n2: 10, p1: 45, p2: 42, u: '£' }), mk(tz), mk({ k: 'alg', s: 'f', p: -2, L: 0, w: 1, x0: 2, K: F(36) }), q, mk({ k: 'alg', s: 'x', p: 2, L: 0, w: 0, x0: 3, K: F(4), q: F(5), y1: 50 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.: £,/-^()*xyk=²abAB÷× '; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of fq) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'proportion.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 30 * 1024, `size: proportion.js is ${bytes} bytes (budget 30 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-proportion: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed (${stats.gold.sf} to 3 s.f.); ` +
  `bronze ${JSON.stringify(stats.bronze.kinds)}; silver ${JSON.stringify(stats.silver.kinds)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
