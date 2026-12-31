// Probability tree diagrams generator: every answer recomputed, every level, the drawn trees, the worked steps, the
// answer checker. Verified INDEPENDENTLY of the skill and of the engine: the printed question is read here, every
// probability is found here by listing the four paths (or the 1000 things) with integer fractions, and each number on
// each drawn tree is read back from the HTML: branches from one point must add up to 1 (or 100%).
// Run: node tests/worksheets-tree-diagrams.test.js
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'tree-diagrams.js'));
const SK = L.skills['tree-diagrams'];
let pass = 0, fail = 0; const fails = {};
function ok(c, msg) { if (c) { pass++; return true; } fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1; if (fails[k] <= 5) console.log('FAIL', msg); return false; }
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const mul = (a, b) => Q(a.n * b.n, a.d * b.d), add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), one = Q(1), sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d), eq = (a, b) => a.n === b.n && a.d === b.d;
// "3/5", "0.3" or "30%" -> a fraction
function num(s) { let m; if ((m = s.match(/^(\d+)\/(\d+)$/))) return Q(+m[1], +m[2]); if ((m = s.match(/^(\d+)%$/))) return Q(+m[1], 100); if ((m = s.match(/^(\d+)(?:\.(\d+))?$/))) return Q(+(m[1] + (m[2] || '')), 10 ** (m[2] || '').length); throw new Error('number ' + s); }
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// the drawn trees: names, branch numbers and end texts, in the order top to bottom
function trees(h) {
  return [...h.matchAll(/<svg class="wtd-tree"[^>]*>(.*?)<\/svg>/g)].map(x => {
    const s = x[1], T = (c, re) => [...s.matchAll(re)].map(m => ({ x: +m[2], y: +m[3], t: m[4], on: / wtd-on/.test(m[1]) }));
    const n = T('n', /<text class="(wtd-n[^"]*)" x="([\d.]+)" y="([\d.]+)">([^<]*)</g), p = T('p', /<text class="(wtd-p[^"]*)" x="([\d.]+)" y="([\d.]+)">([^<]*)</g), e = T('e', /<text class="(wtd-e[^"]*)" x="([\d.]+)" y="([\d.]+)">([^<]*)</g);
    return { n, p, e, boxes: (s.match(/class="wtd-box"/g) || []).length, first: p.filter(k => k.x < 100).map(k => k.t), second: p.filter(k => k.x > 100).map(k => k.t), ends: n.filter(k => k.x > 200) };
  });
}
// every question, read from its text: the probability wanted
const COL = '(red|blue|black|green|grey|white|yellow|purple)';
function readQ(t) {
  let m, dec = false;
  const four = (p, q1, q2) => ({ xx: mul(p, q1), xy: mul(p, sub(one, q1)), yx: mul(sub(one, p), q2), yy: mul(sub(one, p), sub(one, q2)) });
  const W2 = [[/^Two spinners have only red and blue parts\. Spinner 1 lands on red with probability (\S+)\. Spinner 2 lands on red with probability (\S+)\. (.*)$/, { 'both spinners land on red': 'xx', 'both spinners land on blue': 'yy', 'spinner 1 lands on red and spinner 2 lands on blue': 'xy', 'spinner 1 lands on blue and spinner 2 lands on red': 'yx', 'the two spinners show different colours': 'xy yx', 'at least one spinner lands on red': 'xx xy yx', 'the two spinners show the same colour': 'xx yy' }],
    [/^There are two traffic lights on the way to school\. Light 1 is green with probability (\S+)\. Light 2 is green with probability (\S+)\. The lights do not affect each other\. (.*)$/, { 'both lights are green': 'xx', 'both lights are red': 'yy', 'light 1 is green and light 2 is red': 'xy', 'light 1 is red and light 2 is green': 'yx', 'exactly one light is green': 'xy yx', 'at least one light is green': 'xx xy yx', 'the two lights show the same colour': 'xx yy' }],
    [/^Zara plants two seeds\. The bean grows with probability (\S+)\. The pumpkin grows with probability (\S+)\. The seeds do not affect each other\. (.*)$/, { 'both seeds grow': 'xx', 'neither seed grows': 'yy', 'the bean grows and the pumpkin does not': 'xy', 'the pumpkin grows and the bean does not': 'yx', 'exactly one seed grows': 'xy yx', 'at least one seed grows': 'xx xy yx' }],
    [/^Kofi and Mei each take one shot\. Kofi scores with probability (\S+)\. Mei scores with probability (\S+)\. The shots do not affect each other\. (.*)$/, { 'both of them score': 'xx', 'both of them miss': 'yy', 'Kofi scores and Mei misses': 'xy', 'Mei scores and Kofi misses': 'yx', 'exactly one of them scores': 'xy yx', 'at least one of them scores': 'xx xy yx' }]];
  for (const [re, asks] of W2) if ((m = t.match(re))) {
    dec = /\./.test(m[1]); const p = num(m[1]), q = num(m[2]); let rest = m[3], T = null, k;
    if ((k = rest.match(/^The tree diagram reads: first \w+ (\S+), \w+ (\S+); after \w+: \w+ (\S+), \w+ (\S+); after \w+: \w+ (\S+), \w+ ([^ .]+(?:\.\d+)?)\. (.*)$/))) { T = k.slice(1, 7); rest = k[7]; }
    if (rest === 'What number goes in box A?') { ok(T && T.filter(x => x === 'A').length === 1, 'gap: one box A: ' + t); const i = T.indexOf('A'); ok(i % 2 === 1 && eq(num(T[i - 1]), i === 1 ? p : q), 'gap: the other branch: ' + t); return { kind: 'gap', want: sub(one, num(T[i - 1])), dec, T, p: [p, q, q] }; }
    if (!(k = rest.match(/^What is the probability that (.+)\?$/)) || !asks[k[1]]) throw new Error('ask ' + rest);
    if (T) [p, sub(one, p), q, sub(one, q), q, sub(one, q)].forEach((v, i) => ok(eq(num(T[i]), v), 'tree text: ' + t));
    const P = four(p, q, q), ks = asks[k[1]].split(' '); return { kind: ks.length > 1 ? 'two' : T ? 'path' : 'one?', want: ks.map(x => P[x]).reduce(add), dec, T, p: [p, q, q], ks, P };
  }
  if ((m = t.match(new RegExp(`^A (bag|box|drawer|pack) has (\\d+) ${COL} and (\\d+) ${COL} (\\w+)\\. You take one without looking(, put it back and take one again|\\. You keep it and take a second one)\\. What is the probability that (.+)\\?$`)))) {
    const a = +m[2], b = +m[4], [c1, c2, w] = [m[3], m[5], m[6]], rep = /put it back/.test(m[7]), N = a + b, d = rep ? 0 : 1;
    // count the ordered pairs of things one by one
    const cnt = { xx: 0, xy: 0, yx: 0, yy: 0 }; let tot = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (d && i === j) continue; tot++; cnt[(i < a ? 'x' : 'y') + (j < a ? 'x' : 'y')]++; }
    const A = { [`both ${w} have the same colour`]: 'xx yy', [`the two ${w} have different colours`]: 'xy yx', [`at least one of the ${w} is ${c1}`]: 'xx xy yx', [`both ${w} are ${c1}`]: 'xx', [`both ${w} are ${c2}`]: 'yy', [`the first is ${c1} and the second is ${c2}`]: 'xy', [`the first is ${c2} and the second is ${c1}`]: 'yx' }[m[8]]; if (!A) throw new Error('bag ask ' + m[8]);
    const ks = A.split(' ');
    return { kind: rep ? 'back in' : 'kept', want: Q(ks.reduce((s, k) => s + cnt[k], 0), tot), ks, p: [Q(a, N), Q(a - d, N - d), Q(a, N - d)], P: Object.fromEntries(Object.entries(cnt).map(([k, v]) => [k, Q(v, tot)])), noRep: rep ? null : Q(ks.reduce((s, k) => s + { xx: a * a, xy: a * b, yx: a * b, yy: b * b }[k], 0), N * N) };
  }
  const G = [/^(\d+)% of the trees on a farm are ill\. A test is positive for (\d+)% of the ill trees, but also for (\d+)% of the healthy trees\. Given that the test for a tree is positive, what is the probability that the tree is ill\?$/, /^(\d+)% of the emails to a school are spam\. A filter marks (\d+)% of the spam, but also (\d+)% of the good emails\. Given that an email is marked, what is the probability that it is spam\?$/,
    /^(\d+)% of the lamps from a factory are broken\. A camera rejects (\d+)% of the broken lamps, but also (\d+)% of the good lamps\. Given that the camera rejects a lamp, what is the probability that the lamp is broken\?$/, /^It rains on (\d+)% of the days\. The bus is late on (\d+)% of the rainy days and on (\d+)% of the dry days\. Given that the bus is late, what is the probability that the day is rainy\?$/];
  for (const re of G) if ((m = t.match(re))) { const [n, s, f] = m.slice(1).map(Number), yes = n * s, bad = (100 - n) * f; return { kind: 'given', want: Q(yes, yes + bad), n, s, f, all: Q(yes, 10000), rev: Q(s, 100) }; }
  if ((m = t.match(/(?:probability) (\d+)\/(\d+)\. (?:You spin it 3 times|She takes 3 shots, and they do not affect each other|You plant 3 seeds, and they do not affect each other)\. What is the probability that (?:at least one spin is red|she scores at least once|at least one seed grows)\?$/))) { const n = +m[1], d = +m[2]; let hit = 0; for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) for (let k = 0; k < d; k++) if (i < n || j < n || k < n) hit++; return { kind: 'three', want: Q(hit, d ** 3) }; }
  if ((m = t.match(/^(?:Ana spins the same spinner twice|Omar takes the same shot twice|Two seeds are of the same kind)\b.* is (\d+)\/(\d+)\. What is the probability (?:of red in one spin|that he scores with one shot|that one of these seeds grows)\?$/))) { const r = [Math.sqrt(+m[1]), Math.sqrt(+m[2])]; ok(r.every(Number.isInteger), 'back: not square: ' + t); return { kind: 'back', want: Q(r[0], r[1]) }; }
  throw new Error('unknown question ' + t);
}
// a full tree: every point adds up to 1, every number is the one worked out here
function fullTree(tr, P, tag) {
  ok(tr.first.length === 2 && tr.second.length === 4 && !tr.boxes, `draw: the solution tree is not complete: ${tag}`); if (tr.second.length !== 4) return;
  const F = tr.first.map(num), S = tr.second.map(num);
  ok(eq(add(F[0], F[1]), one) && eq(add(S[0], S[1]), one) && eq(add(S[2], S[3]), one), `draw: branches do not add up to 1: ${tag}`);
  if (P.p) ok(eq(F[0], P.p[0]) && eq(S[0], P.p[1]) && eq(S[2], P.p[2]), `draw: a branch has the wrong number: ${tag}`);
  if (P.P && tr.e.length) ['xx', 'xy', 'yx', 'yy'].forEach((k, i) => ok(eq(num(tr.e[i].t), P.P[k]), `draw: end ${k} shows ${tr.e[i].t}: ${tag}`));
}
const SEEDS = 120, NQ = 24, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, k: {} };
  for (let s = 0; s < SEEDS; s++) for (const ver of ['A', 'B']) {
    const sh = L.sheet(SK, { seed: L.newCode(), level, n: NQ, ver });
    ok(sh.questions.length === NQ && new Set(sh.questions.map(q => q.text)).size === NQ, `count: ${sh.code}`);
    for (const q of sh.questions) {
      st.n++; const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`; let P;
      try { P = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
      st.k[P.kind] = (st.k[P.kind] || 0) + 1;
      const all = q.steps.map(x => L.stepHtml(x)).join(' '), H = trees(q.html), V = trees(all);
      ok(eq(num(q.answerText), P.want), `value: printed ${q.answerText}, computed ${P.want.n}/${P.want.d}: ${tag}`);
      if (P.dec) ok(/^0\.\d{1,2}$/.test(q.answerText), `form: a question in decimals has a decimal answer: ${tag}`); else ok(q.answerText === `${P.want.n}/${P.want.d}`, `form: not in simplest form: ${tag}`);
      ok(P.want.n > 0 && P.want.n < P.want.d, `range: ${tag}`);
      ok(!/NaN|undefined|null|Infinity/.test(q.text + q.html + all), `nice: ${tag}`);
      ok(strip(q.steps.map(x => L.stepHtml(x)).pop()).endsWith(' = ' + q.answerText) && strip(q.html).endsWith('Answer'), `steps: the last line: ${tag}`);
      // sums and products printed in the steps are true
      for (const m of strip(all.replace(/<svg.*?<\/svg>/g, ' ')).matchAll(/(\d[\d./]*) ([×+−]) (\d[\d./]*) = (\d[\d./]*)(?= |$)/g)) { const [a, b, c] = [m[1], m[3], m[4]].map(num); if (!(m[2] === '+' && /^\d+$/.test(m[1]))) ok(eq(m[2] === '×' ? mul(a, b) : m[2] === '+' ? add(a, b) : sub(a, b), c) || /× [\d/]+ × /.test(all), `steps: ${m[0]} is wrong: ${tag}`); }
      if (P.kind === 'three' || P.kind === 'back') ok(!H.length, `draw: no tree here: ${tag}`);
      else {
        ok(H.length === 1 && V.length === 1, `draw: one tree in the question and one in the steps: ${tag}`); if (V[0]) fullTree(V[0], P, tag);
        const h = H[0]; if (P.kind === 'path') fullTree({ ...h, e: [] }, P, tag); else if (P.kind === 'gap') ok(h.p.filter(x => x.t === 'A').length === 1 && h.p.length === 6, `draw: box A: ${tag}`); else ok(h.boxes === 6 && !h.p.length, `draw: an empty tree has six boxes: ${tag}`);
        if (P.ks && V[0]) { const on = V[0].ends.map((x, i) => x.on ? ['xx', 'xy', 'yx', 'yy'][i] : 0).filter(Boolean).join(' '); ok(on === (P.ks.length === 3 ? 'yy' : P.ks.join(' ')), `draw: coloured paths ${on}: ${tag}`); }
        if (P.kind === 'given') { const e = V[0].e.map(x => +x.t), i = P.n * 10; ok(e.join() === [i * P.s / 100, i - i * P.s / 100, (1000 - i) * P.f / 100, (1000 - i) * (100 - P.f) / 100].join() && e.every(Number.isInteger), `draw: the 1000 things: ${tag}`); }
      }
      // the checker
      const W = P.want, wrong = (a, why) => { const r = q.check(a); ok(!r.correct && strip(r.feedback).length > 15, `reject: "${a}" ${why}: ${tag}`); return r; };
      for (const a of [q.answerText, ` ${q.answerText} `, 'P = ' + q.answerText, `${W.n}/${W.d}`, `${W.n} out of ${W.d}`]) ok(q.check(a).correct, `accept: "${a}": ${tag}`);
      if (P.dec) ok(q.check(Math.round(W.n / W.d * 100) + '%').correct, `accept: a percentage: ${tag}`);
      ok(q.check(`${W.n * 2}/${W.d * 2}`).kind === 'simplify', `simplify: ${tag}`);
      wrong(`${W.n}:${W.d}`, 'a ratio'); wrong(`${W.n}/${W.d + 1}`, 'near'); wrong(`${W.d}/${W.n}`, 'upside down'); wrong('', 'empty');
      if (P.noRep && !eq(P.noRep, W)) ok(/putting the first one back/.test(wrong(`${P.noRep.n}/${P.noRep.d}`, 'as if put back').feedback) || P.ks.some(k => eq(P.P[k], P.noRep)), `hint: with putting back: ${tag}`);
      if (P.kind === 'given') { if (!eq(P.all, W)) ok(/not from all 1000/.test(wrong(`${P.all.n}/${P.all.d}`, 'of all').feedback) || eq(P.all, P.rev), `hint: of all 1000: ${tag}`); if (!eq(P.rev, W)) ok(/other way round/.test(wrong(`${P.rev.n}/${P.rev.d}`, 'the other way').feedback), `hint: the other way round: ${tag}`); }
      if (P.ks && P.ks.length === 2) P.ks.forEach(k => { if (!eq(P.P[k], W)) wrong(`${P.P[k].n}/${P.P[k].d}`, 'one path'); });
      const LV = { bronze: ['gap', 'path'], silver: ['two', 'back in', 'kept'], gold: ['kept', 'given', 'three', 'back'] }[level]; ok(LV.includes(P.kind), `level: ${P.kind}: ${tag}`);
      if (level === 'silver' && P.kind === 'kept') ok(P.ks.length === 1, `level: silver keeps one path: ${tag}`); if (level === 'gold' && P.kind === 'kept') ok(P.ks.length > 1, `level: gold needs more than one path: ${tag}`);
    }
  }
}
for (const [l, ks] of [['bronze', ['gap', 'path']], ['silver', ['two', 'back in', 'kept']], ['gold', ['kept', 'given', 'three', 'back']]]) ks.forEach(k => ok((stats[l].k[k] || 0) / stats[l].n > .04, `mix: ${l} ${JSON.stringify(stats[l].k)}`));
// reproducible, versions differ
for (let s = 0; s < 90; s++) { const seed = L.newCode(), level = L.LEVELS[s % 3], f = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + q.answerText))); ok(f(L.sheets(SK, { seed, level, n: 12, v: 3 })) === f(L.sheets(SK, { seed, level, n: 12, v: 3 })), `reproduce: ${seed}`); }
// the page's worked examples
const mk = z => SK.make(JSON.parse(JSON.stringify(z))), ans = (z, a, re) => { const q = mk(z); ok(q.answerText === a && (!re || re.test(q.text)), `example: ${q.text} ${q.answerText}, not ${a}`); return q; };
ans({ k: 'gap', x: 0, p: [7, 10], q: [2, 5], dec: 1, g: [0, 1] }, '0.3'); ans({ k: 'path', x: 0, p: [7, 10], q: [2, 5], dec: 1, j: [0, 1] }, '0.42');
ans({ k: 'two', x: 2, p: [7, 10], q: [4, 5], dec: 1, e: 'least' }, '0.94'); ans({ k: 'bag', x: 0, a: 3, b: 2, rep: 0, e: 'one' }, '3/5', /3 red and 2 blue counters/); ans({ k: 'bag', x: 0, a: 3, b: 2, rep: 1, e: 'one' }, '12/25');
let q = ans({ k: 'given', x: 0, n: 10, s: 80, f: 5 }, '16/25'); ok(/other way round/.test(q.check('80%').feedback), 'example: 80% is the other way round');
ans({ k: 'three', x: 0, p: [2, 5] }, '98/125'); ans({ k: 'back', x: 0, p: [3, 5] }, '3/5');
// size
const kb = fs.statSync(path.join(DIR, 'tree-diagrams.js')).size / 1024; ok(kb < 20, `size: ${kb.toFixed(1)} KB`);
console.log(`worksheets-tree-diagrams: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
