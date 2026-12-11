// Probability generator: every answer recomputed, every level, the drawn bags, spinners, scales and grids, the worked
// steps, the answer checker. Verified INDEPENDENTLY of the skill and of the engine: the printed question ("A bag holds
// 3 red, 5 blue and 4 green counters...", "A fair six-sided dice is rolled. ... a prime number?", "Two fair six-sided
// dice are rolled and the scores are added. ... the total is 8?") is read here, the outcomes are listed or enumerated
// here and the probability, expected number or count worked out with integer fractions; the printed answer must
// match a value formatted here (fraction in lowest terms, decimal or percentage as the question asks, a whole number,
// or a word on the scale). The counters in each bag and the sections of each spinner are counted back from the SVG,
// every cell of each sample space grid is recomputed and its colour checked, and the scale's marker is measured.
// Run: node tests/worksheets-probability.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'probability.js'));
const SK = L.skills.probability;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent integer fractions ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qe = (a, b) => a.n === b.n && a.d === b.d, qs = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d), qm = (a, b) => Q(a.n * b.n, a.d * b.d);
const val = a => a.n / a.d;
function num(s) {   // "0.35", "35%", "3/7", "1", "0"
  s = String(s);
  if (/%$/.test(s)) return qm(num(s.slice(0, -1)), Q(1, 100));
  if (s.includes('/')) { const [a, b] = s.split('/'); return Q(+a, +b); }
  const [w, f = ''] = s.split('.'); return Q(+(w + f), 10 ** f.length);
}
const places = v => { let k = 0; while ((10 ** k) % v.d) { k++; if (k > 8) return 99; } return k; };
const dec = v => { const k = places(v), s = String(v.n * 10 ** k / v.d).padStart(k + 1, '0'); return k ? s.slice(0, -k) + '.' + s.slice(-k) : s; };
const frac = v => v.n + (v.d > 1 ? '/' + v.d : '');
const pct = v => dec(qm(v, Q(100))) + '%';
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
const COL = ['red', 'blue', 'green', 'yellow', 'purple'];
const D6 = [1, 2, 3, 4, 5, 6];
const EVENTS = {   // dice events, read here from the words
  'an even number': x => x % 2 === 0, 'an odd number': x => x % 2 === 1, 'a number greater than 4': x => x > 4, 'a number less than 3': x => x < 3,
  'a multiple of 3': x => x % 3 === 0, 'a prime number': x => x === 2 || x === 3 || x === 5, 'a square number': x => x === 1 || x === 4, 'a 6': x => x === 6,
  'a factor of 6': x => 6 % x === 0
};
const list = s => s.replace(/ (and|or) /, ', ').split(', ');
function counts(s) { return list(s).map(p => { const m = p.match(/^(\d+) (\w+)$/); return [+m[1], m[2]]; }); }
const FORM = / Give your answer as a (decimal|percentage)\.$/;

// read a printed question: {kind, want (fraction), form ('', 'd', 'p'), int (whole-number answer), word, ...}
function readQ(t) {
  let m, form = '';
  const fm = t.match(FORM); if (fm) { form = fm[1][0]; t = t.replace(FORM, ''); }
  if ((m = t.match(/^A bag holds (.+) counters\. One counter is taken at random\. What is the probability that it is (not )?(\w+)\?$/))) {
    const c = counts(m[1]), tot = c.reduce((a, x) => a + x[0], 0), k = c.find(x => x[1] === m[3])[0];
    ok(c.every((x, i) => x[1] === COL[i]), 'colours: ' + t);
    return { kind: 'bag', c, tot, not: !!m[2], ways: m[2] ? tot - k : k, want: Q(m[2] ? tot - k : k, tot), form, col: m[3] };
  }
  if ((m = t.match(/^A fair spinner has (\d+) equal sections: (.+)\. What is the probability that it lands on (not )?(\w+)\?$/))) {
    const c = counts(m[2]), tot = c.reduce((a, x) => a + x[0], 0), k = c.find(x => x[1] === m[4])[0];
    ok(tot === +m[1], 'sections: the colours do not add up to the sections: ' + t);
    return { kind: 'spin', c, tot, not: !!m[3], ways: m[3] ? tot - k : k, want: Q(m[3] ? tot - k : k, tot), form, col: m[4] };
  }
  if ((m = t.match(/^A fair six-sided dice is rolled\. What is the probability of rolling (.+)\?$/))) {
    const e = EVENTS[m[1]]; if (!e) throw new Error('dice event ' + m[1]);
    const w = D6.filter(e); return { kind: 'dice', faces: w, ways: w.length, want: Q(w.length, 6), form };
  }
  if ((m = t.match(/^Choose impossible, unlikely, even chance, likely or certain to describe this: (.+)\.$/))) {
    const e = m[1]; let p, k;
    if (e === 'a fair coin lands on heads') p = Q(1, 2);
    else if ((k = e.match(/^a fair six-sided dice shows (an even number|a number less than (\d)|a number greater than (\d)|a (\d))$/))) p = Q(D6.filter(x => k[2] ? x < +k[2] : k[3] ? x > +k[3] : k[4] ? x === +k[4] : x % 2 === 0).length, 6);
    else if ((k = e.match(/^a counter taken at random from a bag of (\d+) red and (\d+) blue counters is red$/))) p = Q(+k[1], +k[1] + +k[2]);
    else if ((k = e.match(/^an event with probability (\S+)$/))) p = num(k[1]);
    else throw new Error('scale event ' + e);
    const word = p.n === 0 ? 'impossible' : qe(p, Q(1)) ? 'certain' : qe(p, Q(1, 2)) ? 'even chance' : val(p) < 0.5 ? 'unlikely' : 'likely';
    return { kind: 'sc', p, word };
  }
  if ((m = t.match(/^The probability that (.+) is (\S+)\. What is the probability that (.+)\?$/))) {
    const p = num(m[2]); ok(/\b(not|does not)\b/.test(m[3]), 'not: the second event is not the opposite: ' + t);
    ok(form === 'p' ? /%$/.test(m[2]) : form === 'd' ? /^0\.\d+$/.test(m[2]) : /\//.test(m[2]), 'not: the given probability is not in the asked form: ' + t);
    return { kind: 'not', p, want: qs(Q(1), p), form };
  }
  if ((m = t.match(/^A spinner can land on (.+)\. The table shows some of the probabilities\. (.+)\. What is the probability that it lands on (\w+)\?$/))) {
    const cols = list(m[1]), known = m[2].split(', ').map(x => { const k = x.match(/^P\((\w+)\) = (\S+)$/); return [k[1], num(k[2])]; });
    ok(cols.length === known.length + 1 && cols[cols.length - 1] === m[3] && known.every((k, i) => k[0] === cols[i]), 'miss: colours: ' + t);
    let left = Q(1); known.forEach(k => { left = qs(left, k[1]); });
    return { kind: 'miss', known, want: left, form: 'd' };
  }
  if ((m = t.match(/^(A drawing pin is dropped|A biased coin is flipped|A basketball player takes a shot|A paper cup is thrown) (\d+) times\. (It lands point up|It lands on heads|She scores|It lands on its side) (\d+) times\. Estimate the probability that (.+)\.$/))) {
    ok(+m[4] < +m[2], 'rf: more successes than trials: ' + t);
    return { kind: 'rf', N: +m[2], k: +m[4], want: Q(+m[4], +m[2]), form };
  }
  if ((m = t.match(/^A spinner is spun (\d+) times\. The table shows the results\. The results are (.+)\. Estimate the probability that it lands on (\w+)\.$/))) {
    const r = m[2].split(', ').map(x => { const k = x.match(/^(\w+) (\d+)$/); return [k[1], +k[2]]; }), N = r.reduce((a, x) => a + x[1], 0);
    ok(N === +m[1], 'res: the results do not add up: ' + t);
    return { kind: 'res', r, N, k: r.find(x => x[0] === m[3])[1], want: Q(r.find(x => x[0] === m[3])[1], N), form };
  }
  if ((m = t.match(/^The probability that a spinner lands on red is (\S+)\. It is spun (\d+) times\. How many times would you expect it to land on red\?$/))) return { kind: 'exp', p: num(m[1]), T: +m[2], int: qm(num(m[1]), Q(+m[2])) };
  if ((m = t.match(/^A fair six-sided dice is rolled (\d+) times\. How many times would you expect to roll (.+)\?$/))) return { kind: 'exp', p: Q(D6.filter(EVENTS[m[2]]).length, 6), T: +m[1], int: qm(Q(D6.filter(EVENTS[m[2]]).length, 6), Q(+m[1])) };
  if ((m = t.match(/^In (\d+) spins, a spinner landed on red (\d+) times\. Estimate how many times it will land on red in (\d+) spins\.$/))) return { kind: 'est', N: +m[1], k: +m[2], T: +m[3], int: Q(+m[2] * +m[3], +m[1]) };
  if ((m = t.match(/^(?:Two fair six-sided dice are rolled|Spinner A has (\d) equal sections numbered 1 to (\d)\. Spinner B has (\d) equal sections numbered 1 to (\d)\. Both are spun)( and the scores are added| and the scores are multiplied| and the smaller score is taken from the larger)?\. What is the probability that (.+)\?$/))) {
    const a = m[1] ? +m[1] : 6, b = m[3] ? +m[3] : 6; ok(!m[1] || (m[1] === m[2] && m[3] === m[4]), 'spinners: numbering: ' + t);
    const op = { ' and the scores are added': (x, y) => x + y, ' and the scores are multiplied': (x, y) => x * y, ' and the smaller score is taken from the larger': (x, y) => Math.abs(x - y) }[m[5]];
    const word = { ' and the scores are added': 'total', ' and the scores are multiplied': 'product', ' and the smaller score is taken from the larger': 'difference' }[m[5]];
    let test, k;
    if (m[6] === 'the two scores are the same') { ok(!op, 'two: a double with an operation: ' + t); test = (x, y) => x === y; }
    else if ((k = m[6].match(/^the (total|product|difference) is (even|greater than (\d+)|(\d+))$/))) {
      ok(k[1] === word, 'two: the event names the wrong operation: ' + t);
      test = (x, y) => { const v = op(x, y); return k[2] === 'even' ? v % 2 === 0 : k[3] ? v > +k[3] : v === +k[4]; };
    } else throw new Error('two event ' + m[6]);
    let cnt = 0; for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) if (test(x, y)) cnt++;
    return { kind: 'two', a, b, op, test, cnt, want: Q(cnt, a * b), form };
  }
  if ((m = t.match(/^A fair coin is flipped and a fair six-sided dice is rolled\. (How many different outcomes are there\?|What is the probability of a (head|tail) and (.+)\?)$/))) {
    if (!m[2]) return { kind: 'cd', int: Q(12) };
    const w = D6.filter(EVENTS[m[3]]); return { kind: 'cd', side: m[2][0].toUpperCase(), faces: w, cnt: w.length, want: Q(w.length, 12), form };
  }
  if ((m = t.match(/^A café sells (.+)\. How many different meals of (.+) can you choose\?$/))) {
    const c = list(m[1]).map(x => +x.split(' ')[0]); ok(list(m[2]).length === c.length, 'meal: the courses do not match: ' + t);
    return { kind: 'meal', c, int: Q(c.reduce((a, b) => a * b, 1)) };
  }
  if ((m = t.match(/^Two fair coins are flipped together (\d+) times\. How many times would you expect (two heads|one head and one tail)\?$/))) return { kind: 'c2', T: +m[1], int: qm(Q(m[2] === 'two heads' ? 1 : 2, 4), Q(+m[1])) };
  throw new Error('unknown question ' + t);
}
const fmt = P => P.word || (P.int ? String(P.int.n) : P.form === 'd' ? dec(P.want) : P.form === 'p' ? pct(P.want) : frac(P.want));

// worked-solution and question read-back helpers
const bagCounts = svg => { const c = {}; [...svg.matchAll(/<g class="wpr-c(\d)( wpr-hl)?"><circle[^>]*\/><text[^>]*>(\w)<\/text><\/g>/g)].forEach(m => { const k = COL[+m[1]]; c[k] = c[k] || { n: 0, hl: 0, l: m[3] }; c[k].n++; if (m[2]) c[k].hl++; }); return c; };
const spinCounts = svg => { const c = {}; [...svg.matchAll(/<g class="wpr-c(\d)( wpr-hl)?"><path d="M60 60L([\d. ]+)A52 52 0 0 1 ([\d. ]+)z"\/><text[^>]*>(\w+)<\/text><\/g>/g)].forEach(m => { const k = COL[+m[1]] || m[5]; c[k] = c[k] || { n: 0, hl: 0 }; c[k].n++; if (m[2]) c[k].hl++; }); return c; };
function gridRead(h) {     // {cols, R, C, cells: [[{t, hl}]]}
  const m = h.match(/<span class="wpr-grid" style="--c:(\d+)" aria-hidden="true">(.*?)<\/span>/); if (!m) return null;
  const c = +m[1], cells = [...m[2].matchAll(/<(b|i)( class="wpr-hl")?>([^<]*)<\/\1>/g)].map(x => ({ tag: x[1], hl: !!x[2], t: x[3] }));
  const C = cells.slice(1, c).map(x => x.t), rows = [];
  for (let i = c; i < cells.length; i += c) rows.push({ r: cells[i].t, cells: cells.slice(i + 1, i + c) });
  return { c, corner: cells[0].t, C, rows };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, forms: {}, drawn: 0 };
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
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1; if (P.form) st.forms[P.form] = (st.forms[P.form] || 0) + 1;
        ok(q.answerText === fmt(P), `value: printed ${q.answerText}, computed ${fmt(P)}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText && !/<b[ >]/.test(q.answerHtml), `html: the answer html reads ${strip(q.answerHtml)}: ${tag}`);
        if (P.want) ok(P.want.n >= 0 && P.want.n <= P.want.d, `range: a probability outside 0 to 1: ${tag}`);
        if (P.int) ok(P.int.d === 1 && P.int.n > 0, `int: the expected number is not a whole number: ${tag}`);
        if (P.form === 'd') ok(places(P.want) <= 3, `form: a decimal answer that does not stop: ${tag}`);
        if (P.form === 'p') ok(places(qm(P.want, Q(100))) <= 1, `form: a percentage with more than 1 decimal place: ${tag}`);
        const H = q.html, all = q.steps.map(x => L.stepHtml(x)).join(' ');
        ok(strip(H).endsWith('Answer') && strip(H).includes(q.text.replace(FORM, '').split(/[.?] /).pop()), `html: the ask or answer line is missing: ${tag}`);
        // drawn in the question and the solution
        if (P.kind === 'bag') {
          const c = bagCounts(H), cs = bagCounts(all.slice(all.indexOf('wpr-bag')));
          ok(P.c.every(([n, col]) => c[col] && c[col].n === n && c[col].l === col[0].toUpperCase() && !c[col].hl), `bag: the drawn bag does not hold ${P.c.map(x => x.join(' ')).join(', ')}: ${tag}`);
          ok(P.c.every(([n, col]) => cs[col] && cs[col].hl === ((col === P.col) !== P.not ? n : 0)), `bag: the solution rings the wrong counters: ${tag}`);
          st.drawn++;
        }
        if (P.kind === 'spin') {
          const c = spinCounts(H), cs = spinCounts(all);
          ok(P.c.every(([n, col]) => c[col] && c[col].n === n) && Object.keys(c).length === P.c.length, `spin: the drawn spinner does not have ${P.c.map(x => x.join(' ')).join(', ')}: ${tag}`);
          ok(P.c.every(([n, col]) => cs[col].hl === ((col === P.col) !== P.not ? n : 0)), `spin: the solution colours the wrong sections: ${tag}`);
          st.drawn++;
        }
        if (P.kind === 'dice') {
          const hl = [...all.matchAll(/<i class="(wpr-hl)?">(\d)<\/i>/g)].filter(x => x[1]).map(x => +x[2]);
          ok(hl.join() === P.faces.join(), `dice: the coloured faces are ${hl}, not ${P.faces}: ${tag}`);
        }
        if (P.kind === 'sc') {
          const mk = all.match(/<path class="wpr-mk" d="M([\d.]+) 25/);
          ok(mk && Math.abs(+mk[1] - (20 + 260 * val(P.p))) < 1e-6, `scale: the marker is not at ${frac(P.p)}: ${tag}`);
          st.drawn++;
        }
        if (P.kind === 'two') {
          const G = gridRead(all);
          ok(G && G.rows.length === P.a && G.C.length === P.b, `grid: not ${P.a} × ${P.b}: ${tag}`);
          let cnt = 0;
          if (G) G.rows.forEach((row, i) => row.cells.forEach((cell, j) => {
            const x = i + 1, y = j + 1, want = P.op ? String(P.op(x, y)) : x + ',' + y;
            ok(+row.r === x && +G.C[j] === y && cell.t === want, `grid: cell (${x}, ${y}) shows ${cell.t}, not ${want}: ${tag}`);
            ok(cell.hl === P.test(x, y), `grid: cell (${x}, ${y}) coloured wrongly: ${tag}`);
            if (cell.hl) cnt++;
          }));
          ok(cnt === P.cnt, `grid: ${cnt} cells coloured, ${P.cnt} work: ${tag}`);
          if (!/^Two fair six/.test(q.text)) ok((H.match(/<svg class="wpr-spin"/g) || []).length === 2, `spin: the two spinners are not drawn: ${tag}`);
          st.drawn++;
        }
        if (P.kind === 'cd' && P.faces) {
          const hl = [...all.matchAll(/<i class="(wpr-hl)?">([HT]\d)<\/i>/g)];
          ok(hl.length === 12 && hl.filter(x => x[1]).map(x => x[2]).join() === P.faces.map(f => P.side + f).join(), `list: the coloured outcomes are wrong: ${tag}`);
        }
        if (P.kind === 'miss' || P.kind === 'res') {
          const G = gridRead(H); ok(G && G.corner === 'colour' && G.rows.length === 1, `table: no table in the question: ${tag}`);
          if (G && P.kind === 'res') ok(G.rows[0].cells.map(x => +x.t).join() === P.r.map(x => x[1]).join(), `table: the results table differs: ${tag}`);
          if (G && P.kind === 'miss') ok(G.rows[0].cells.map(x => x.t).join() === P.known.map(k => dec(k[1])).concat('?').join(), `table: the probability table differs: ${tag}`);
        }
        const last = strip(q.steps.map(x => L.stepHtml(x)).pop());
        ok(last.endsWith(q.answerText), `steps: the last line (${last}) does not end with the answer: ${tag}`);
        // accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText.toUpperCase() + ' '];
        if (P.word) { if (P.word === 'even chance') forms.push('evens', '50-50', 'Even'); }
        else if (P.int) forms.push(P.int.n + ' times', 'expected = ' + P.int.n);
        else {
          const W = P.want;
          if (P.form === '') { forms.push(`${W.n * 3}/${W.d * 3}`, `P = ${frac(W)}`); if (W.d > 1) forms.push(`${W.n} out of ${W.d}`); if (places(W) <= 4) forms.push(dec(W), pct(W)); else forms.push(val(W).toFixed(3)); }
          if (P.form === 'd') forms.push(dec(W).replace(/^0\./, '.'), 'P(x) = ' + dec(W));
          if (P.form === 'p') forms.push(dec(qm(W, Q(100))), dec(qm(W, Q(100))) + ' %');
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // the wrong form gets "now write it as ..."
        if (P.form === 'd' && P.want.d > 1) { const r = q.check(frac(P.want)); ok(!r.correct && r.kind === 'form' && /decimal/.test(r.feedback), `form: the fraction for a decimal question: ${tag}`); }
        if (P.form === 'p') { const r = q.check(dec(P.want)); ok(!r.correct && r.kind === 'form' && /percentage/.test(r.feedback), `form: the decimal for a percentage question: ${tag}`); }
        // wrong answers get a hint, never "Correct"
        if (P.word) { for (const w of ['impossible', 'unlikely', 'even chance', 'likely', 'certain']) if (w !== P.word) { const r = q.check(w); ok(!r.correct && /probability/.test(r.feedback), `reject: "${w}" accepted: ${tag}`); } }
        else if (P.int) { for (const x of [P.int.n + 1, P.int.n * 2, P.int.n - 1]) if (x > 0) { const r = q.check(String(x)); ok(!r.correct && r.feedback.length > 15, `reject: "${x}" accepted: ${tag}`); } }
        else {
          const W = P.want, wrongs = [Q(W.n + 1, W.d), Q(W.d, W.n || 1), Q(W.n, W.d + 1)].filter(w => !qe(w, W) && !(P.form === 'p' && qe(w, qm(W, Q(100)))));
          for (const w of wrongs) { const r = q.check(frac(w)); ok(!r.correct && r.feedback.length > 15, `reject: "${frac(w)}" accepted or no hint: ${tag}`); }
          if (P.ways !== undefined && P.ways > 1 && W.d > 1) { const r = q.check(String(P.ways)); ok(!r.correct && /ways|never more than 1/.test(r.feedback), `hint: the count ${P.ways} alone: ${tag}`); }
        }
        // level rules
        if (level === 'bronze') ok(['bag', 'spin', 'dice', 'sc', 'not'].includes(P.kind) && !(P.kind === 'bag' && P.not), `bronze: single events, the scale, not: ${tag}`);
        else if (level === 'silver') ok(['miss', 'rf', 'res', 'exp', 'est', 'bag'].includes(P.kind) && (P.kind !== 'bag' || P.not), `silver: missing, relative frequency, expected, not: ${tag}`);
        else ok(['two', 'cd', 'meal', 'c2'].includes(P.kind), `gold: two events: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['bag', 'spin', 'dice', 'sc', 'not'].every(k => share('bronze', k) > 0.08) && stats.bronze.forms.d > 300 && stats.bronze.forms.p > 300, `bronze: mix (${JSON.stringify(stats.bronze.kinds)} ${JSON.stringify(stats.bronze.forms)})`);
ok(['miss', 'rf', 'res', 'exp', 'est', 'bag'].every(k => share('silver', k) > 0.04), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['two', 'cd', 'meal', 'c2'].every(k => share('gold', k) > 0.04), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);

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

// ── 3. the page's examples, the accepted forms and the classic mistakes ──
const mk = z => SK.make(JSON.parse(JSON.stringify(z)));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'bag', n: [3, 5, 4], c: 1, f: '' });
ok(q.text === 'A bag holds 3 red, 5 blue and 4 green counters. One counter is taken at random. What is the probability that it is blue?' && q.answerText === '5/12', 'example 1: P(blue) = 5/12');
for (const a of ['5/12', '10/24', '5 out of 12', 'P(blue) = 5/12', '0.417', '41.7%']) ok(q.check(a).correct, `accept: P(blue) "${a}"`);
hint(q, '5/7', /total of all counters: 12/, 'blue against the others');
hint(q, '12/5', /Upside down/, 'upside down'); hint(q, '5', /how many ways/, 'the count'); hint(q, '7/12', /not blue/, 'P(not blue)');
r = q.check('5:12'); ok(!r.correct && r.kind === 'parse' && /ratio/.test(r.feedback), 'parse: a ratio gets a friendly message');
r = q.check('-5/12'); ok(!r.correct && r.kind === 'parse' && /never negative/.test(r.feedback), 'parse: a negative probability gets a friendly message');
q = mk({ k: 'bag', n: [3, 5, 4], c: 1, not: 1, f: '' }); ok(q.answerText === '7/12', 'example 1: P(not blue) = 7/12');
q = mk({ k: 'bag', n: [3, 5, 4], c: 0, f: 'd' }); ok(q.answerText === '0.25' && /as a decimal/.test(q.text), 'example 1: P(red) = 0.25');
r = q.check('1/4'); ok(!r.correct && r.kind === 'form', 'form: 1/4 for a decimal');
for (const a of ['0.25', '.25', '0.250']) ok(q.check(a).correct, `accept: decimal "${a}"`);
q = mk({ k: 'bag', n: [3, 5, 4], c: 0, f: 'p' }); ok(q.answerText === '25%', 'example 1: P(red) = 25%');
for (const a of ['25%', '25 %', '25', '25 per cent']) ok(q.check(a).correct, `accept: percentage "${a}"`);
r = q.check('0.25'); ok(!r.correct && r.kind === 'form' && /100/.test(r.feedback), 'form: 0.25 for a percentage');
q = mk({ k: 'dice', e: 5, f: '' }); ok(q.text === 'A fair six-sided dice is rolled. What is the probability of rolling a prime number?' && q.answerText === '1/2', 'example 1: P(prime) = 1/2');
for (const a of ['1/2', '3/6', '0.5', '50%']) ok(q.check(a).correct, `accept: dice "${a}"`);
hint(q, '3/5', /2, 3 and 5/, 'out of 5');
q = mk({ k: 'sc', p: [1, 4], t: 'a counter taken at random from a bag of 3 red and 9 blue counters is red' }); ok(q.answerText === 'unlikely', 'example 1: 1/4 is unlikely');
for (const a of ['unlikely', 'Unlikely', ' UNLIKELY ']) ok(q.check(a).correct, `accept: word "${a}"`);
hint(q, 'likely', /1\/4/, 'the wrong word'); r = q.check('very unlikely'); ok(!r.correct && r.kind === 'parse', 'parse: "very unlikely" is not one of the five words');
q = mk({ k: 'sc', p: [1, 2], t: 'a fair coin lands on heads' }); for (const a of ['even chance', 'evens', '50-50', '50/50', 'fifty-fifty', 'equally likely']) ok(q.check(a).correct, `accept: even chance "${a}"`);
q = mk({ k: 'sc', p: [17, 20], t: 'an event with probability 0.85', ps: '0.85' }); ok(q.answerText === 'likely', 'example 1: 0.85 is likely');
q = mk({ k: 'not', p: [7, 20], c: 0, f: 'd' });
ok(q.text === 'The probability that a bus is late is 0.35. What is the probability that the bus is not late? Give your answer as a decimal.' && q.answerText === '0.65', 'example 1: 1 − 0.35 = 0.65');
hint(q, '65', /never more than 1/, '100 − 35'); hint(q, '0.35', /happens/, 'the same probability');
q = mk({ k: 'miss', ps: [[3, 10], [1, 4], [1, 10]] });
ok(/P\(red\) = 0.3, P\(blue\) = 0.25, P\(green\) = 0.1\. What is the probability that it lands on yellow\?$/.test(q.text) && q.answerText === '0.35', 'example 2: P(yellow) = 0.35');
hint(q, '0.65', /add up to 1/, 'the total of the others');
q = mk({ k: 'rf', c: 0, N: 50, k2: 18, f: '' }); ok(q.text === 'A drawing pin is dropped 50 times. It lands point up 18 times. Estimate the probability that it lands point up.' && q.answerText === '9/25', 'example 2: 18/50 = 9/25');
for (const a of ['18/50', '9/25', '0.36', '36%']) ok(q.check(a).correct, `accept: relative frequency "${a}"`);
hint(q, '32/50', /not happening/, 'the other outcome'); hint(q, '18/32', /total number of trials/, 'against the others');
q = mk({ k: 'exp', s: 0, T: 200, e: 0, p: [3, 20], pf: 'd' }); ok(q.answerText === '30', 'example 2: 0.15 × 200 = 30');
hint(q, '0.15', /probability/, 'the probability'); for (const a of ['30', '30 times']) ok(q.check(a).correct, `accept: expected "${a}"`);
q = mk({ k: 'exp', s: 1, T: 120, e: 7, p: [1, 6], pf: '' }); ok(q.text === 'A fair six-sided dice is rolled 120 times. How many times would you expect to roll a 6?' && q.answerText === '20', 'example 2: 1/6 × 120 = 20');
q = mk({ k: 'est', N: 40, k2: 12, T: 300 }); ok(q.answerText === '90', 'example 2: 12/40 × 300 = 90');
q = mk({ k: 'two', d: 1, A: [1, 2, 3, 4, 5, 6], B: [1, 2, 3, 4, 5, 6], op: 'add', c: 'eq', t: 8 }); ok(q.answerText === '5/36', 'example 3: P(total 8) = 5/36');
for (const a of ['5/36', '0.14', '0.139', '13.9%'.replace('13.9%', '0.1389')]) ok(q.check(a).correct, `accept: two dice "${a}"`);
hint(q, '3/36', /different outcomes/, 'unordered pairs'); hint(q, '1/11', /11 different totals/, 'the 11 totals'); hint(q, '5/12', /not 6 \+ 6/, '6 + 6 outcomes');
r = q.check('0.1'); ok(!r.correct, 'round: 0.1 is not 5/36');
q = mk({ k: 'cd', e: 0, t: false, n: false }); ok(q.text === 'A fair coin is flipped and a fair six-sided dice is rolled. What is the probability of a head and an even number?' && q.answerText === '1/4', 'example 3: H and even = 3/12 = 1/4');
hint(q, '1', /Do not add/, '1/2 + 1/2');
q = mk({ k: 'cd', e: 0, t: false, n: true }); ok(q.answerText === '12', 'example 3: 12 outcomes'); hint(q, '8', /2 × 6/, 'added');
q = mk({ k: 'meal', c: [3, 4] }); ok(q.text === 'A café sells 3 starters and 4 main courses. How many different meals of one starter and one main course can you choose?' && q.answerText === '12', 'example 3: 3 × 4 = 12');
hint(q, '7', /multiply, do not add/, 'added');
q = mk({ k: 'meal', c: [3, 4, 2] }); ok(/one starter, one main course and one dessert/.test(q.text) && q.answerText === '24', 'meal: three courses 24');
q = mk({ k: 'c2', T: 80, t: false }); ok(q.text === 'Two fair coins are flipped together 80 times. How many times would you expect two heads?' && q.answerText === '20', 'example 3: 1/4 × 80 = 20');
hint(q, '40', /HH, HT, TH, TT/, 'one half'); hint(q, '0.25', /probability/, 'the probability');
q = mk({ k: 'c2', T: 120, t: true }); ok(q.answerText === '60', 'two coins: one head and one tail 60 of 120'); hint(q, '40', /four outcomes, not three/, 'three outcomes');
for (const bad of ['', 'abc', '1/0', '3//4', '--1', '%', 'P(']) { r = mk({ k: 'bag', n: [3, 5, 4], c: 1, f: '' }).check(bad); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `parse: "${bad}" gets a friendly message`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789./%: -outfPr()=lkey'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [mk({ k: 'bag', n: [3, 5, 4], c: 0, f: 'p' }), mk({ k: 'sc', p: [1, 2], t: 'a fair coin lands on heads' }), mk({ k: 'meal', c: [3, 4] }), mk({ k: 'two', d: 1, A: D6, B: D6, op: 'mul', c: 'ev', t: 0 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'probability.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: probability.js is ${bytes} bytes (budget 20 KB: it draws bags, spinners, the scale and sample space grids)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function', ' id="'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-probability: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.drawn + stats.silver.drawn + stats.gold.drawn} bags, spinners, scales and grids read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
