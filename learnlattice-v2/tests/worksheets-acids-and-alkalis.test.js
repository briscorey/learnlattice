// Acids and alkalis generator: every answer worked out again, every level, every topic, the answer checker.
// Kinds: ph/cm/in/sa/w1/gv (bronze), or/di/i2/ac/mk/w2/pr (silver), te/dt/rg/fo/ba/cv (gold). `g` in a w1 or ba question is the
// position that is hidden; `d` in gv is 1 when alkali is added to acid. The order of `topics` is the digit in ?mix= and matches
// `topics:` on the page.
// Verified INDEPENDENTLY of the skill: this file has its own table of acids, ions and indicators. Each question is read with this
// file's own patterns. The pH scale, the curve and the indicator bars are read back from their SVG. Formulas are parsed atom by atom:
// charges must add up to 0, and balanced equations are counted on both sides. Run: node tests/worksheets-acids-and-alkalis.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'acids-and-alkalis.js'));
const SK = L.skills['acids-and-alkalis'];
let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 4) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// ── chemistry of our own ──
const END = { 'hydrochloric acid': 'chloride', 'sulfuric acid': 'sulfate', 'nitric acid': 'nitrate' };
const ACID = { HCl: 1, H2SO4: 2, HNO3: 1 };
const CHARGE = { Na: 1, K: 1, Li: 1, NH4: 1, Ca: 2, Mg: 2, Zn: 2, Cu: 2, Al: 3, Cl: -1, SO4: -2, NO3: -1, OH: -1 };
const SYMBOL = { sodium: 'Na', potassium: 'K', lithium: 'Li', ammonium: 'NH4', calcium: 'Ca', magnesium: 'Mg', zinc: 'Zn', copper: 'Cu', aluminium: 'Al', 'iron(II)': 'Fe', 'iron(III)': 'Fe', chloride: 'Cl', sulfate: 'SO4', nitrate: 'NO3' };
const kind = p => p < 7 ? 'acidic' : p > 7 ? 'alkaline' : 'neutral';
// which colours mean what (standard school colours)
const COLOUR = { litmus: { red: 'acidic', purple: 'neutral', blue: 'alkaline' }, 'universal indicator': { red: 'acidic', orange: 'acidic', yellow: 'acidic', green: 'neutral', blue: 'alkaline', purple: 'alkaline' }, 'red cabbage juice': { red: 'acidic', pink: 'acidic', blue: 'alkaline', green: 'alkaline' } };
const BAND = { red: [0, 2], orange: [3, 4], yellow: [5, 6], green: [7, 7], blue: [8, 10], purple: [11, 14] };
// published ranges of the single indicators: start, end, colour below, colour above
const RANGE = { 'methyl orange': [3.1, 4.4, 'red', 'yellow'], 'methyl red': [4.4, 6.2, 'red', 'yellow'], 'bromothymol blue': [6.0, 7.6, 'yellow', 'blue'], phenolphthalein: [8.2, 10.0, 'colourless', 'pink'], thymolphthalein: [9.3, 10.5, 'colourless', 'blue'] };
function atoms(f) { // Al2(SO4)3 -> {Al: 2, S: 3, O: 12}
  const out = {}, add = (o, k) => { for (const e in o) out[e] = (out[e] || 0) + o[e] * k; };
  const plain = s => { const o = {}; for (const m of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[m[1]] = (o[m[1]] || 0) + (+m[2] || 1); return o; };
  const rest = f.replace(/\(([^)]+)\)(\d*)/g, (_, a, n) => { add(plain(a), +n || 1); return ''; });
  add(plain(rest), 1); return out;
}
function units(f, metal, acid) { // how many metal ions and acid ions a formula has
  const g = s => { const e = s.replace(/[()]/g, '\\$&'); const m = f.match(new RegExp('\\(' + e + '\\)(\\d+)')); if (m) return +m[1]; const n = f.match(new RegExp(e + (/\d$/.test(s) ? '()' : '(\\d*)') + '(?![a-z])')); return n ? +n[1] || 1 : 0; };
  return [g(metal), g(acid)];
}
// ── drawings, read back ──
const arrows = h => [...h.matchAll(/<path class="wac-ar" d="M([\d.]+) [^"]*"\/>(?:<text class="wac-l"[^>]*>([XYZ])<\/text>)?/g)].map(m => [(+m[1] - 16) / 20, m[2] || '']);
function curve(h) {
  const m = h.match(/<path class="wac-cv" d="([^"]+)"/); if (!m) return null;
  const pts = [...m[1].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(p => [+p[1], +p[2]]);
  const ax = [...h.matchAll(/<text class="wac-ax" x="([\d.]+)" y="[\d.]+">(\d+)<\/text>/g)].map(t => [+t[2], +t[1]]), ay = [...h.matchAll(/<text class="wac-ax wac-ay" x="[\d.]+" y="([\d.]+)">(\d+)<\/text>/g)].map(t => [+t[2], +t[1] - 3.5]);
  const lin = l => { const a = l[0], b = l[l.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); return p => (p - a[1]) / k + a[0]; };
  const X = lin(ax), Y = lin(ay), P = pts.map(p => [X(p[0]), Y(p[1])]);
  for (let i = 1; i < P.length; i++) if ((P[i - 1][1] - 7) * (P[i][1] - 7) <= 0 && P[i][1] !== P[i - 1][1]) return { v: P[i - 1][0] + (7 - P[i - 1][1]) * (P[i][0] - P[i - 1][0]) / (P[i][1] - P[i - 1][1]), start: P[0][1], end: P[P.length - 1][1] };
  return null;
}

const KINDS = { bronze: { ph: 1, cm: 1, in: 2, sa: 3, w1: 4, gv: 5 }, silver: { or: 1, di: 1, i2: 2, ac: 3, mk: 3, w2: 4, pr: 5 }, gold: { te: 1, dt: 1, rg: 2, fo: 3, ba: 4, cv: 5 } };
let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
function verify(q, level, tag) {
  const t = q.text, A = q.answerText, h = q.html, Hs = q.steps.map(x => L.stepHtml(x)), last = strip(Hs[Hs.length - 1]);
  ok(!/NaN(?!O)|undefined|Infinity|null|\d-\d/.test(strip(h + q.answerHtml + Hs.join('')) + t), `nice: a bad value appears: ${tag}`);
  if (/<svg/.test(h)) ok(!/<svg(?![^>]*aria-hidden="true")/.test(h), `a11y: a drawing is read aloud: ${tag}`);
  let k, want, m; const wrong = [], forms = [];
  const opts = [...t.matchAll(/([ABC]): pH (\d+)/g)].map(x => +x[2]), letter = f => { const hit = opts.map(f); ok(opts.length === 3 && new Set(opts).size === 3 && hit.filter(x => x).length === 1, `options: ${hit.filter(x => x).length} options fit: ${tag}`); return 'ABC'[hit.indexOf(true)]; };
  if ((m = t.match(/^The arrow shows the pH of (.+?)\. The arrow points to (\d+)\. Is \1 acidic, neutral or alkaline\?$/))) {
    k = 'ph'; const a = arrows(h); ok(a.length === 1 && near(a[0][0], +m[2]), `scale: the arrow is not at ${m[2]}: ${tag}`); want = kind(+m[2]);
  } else if ((m = t.match(/^The scale shows the pH of two solutions, X and Y\. X is at (\d+) and Y is at (\d+)\. Which solution is more (acidic|alkaline)\?$/))) {
    k = 'cm'; const a = arrows(h), x = +m[1], y = +m[2]; ok(a.length === 2 && near(a[0][0], x) && a[0][1] === 'X' && near(a[1][0], y) && a[1][1] === 'Y' && x !== y, `scale: arrows ${JSON.stringify(a)}: ${tag}`);
    want = (m[3] === 'acidic') === (x < y) ? 'X' : 'Y'; wrong.push(want === 'X' ? 'Y' : 'X'); forms.push('solution ' + want, want.toLowerCase());
  } else if ((m = t.match(/^(Litmus|Red cabbage juice|Universal indicator) turns (\w+) in solution ([P-W])\. Is solution \3 acidic, neutral or alkaline\?$/))) {
    k = 'in'; want = COLOUR[m[1].toLowerCase()][m[2]]; ok(want, `colour: ${m[1]} is never ${m[2]}: ${tag}`);
  } else if ((m = t.match(/^(Hydrochloric|Sulfuric|Nitric) acid reacts with ([a-z ]+)\. Name the salt\.$/))) {
    k = 'sa'; const acid = m[1].toLowerCase() + ' acid', metal = m[2].split(' ')[0]; want = metal + ' ' + END[acid];
    ok(/ (oxide|hydroxide)$/.test(m[2]) || (/^(magnesium|zinc)$/.test(m[2]) && acid !== 'nitric acid'), `chemistry: ${acid} with ${m[2]}: ${tag}`);
    for (const e of Object.values(END)) if (e !== END[acid]) wrong.push(metal + ' ' + e); wrong.push('water'); forms.push(want.toUpperCase(), want.replace('sulf', 'sulph'), want.replace('aluminium', 'aluminum'));
  } else if ((m = t.match(/^Complete the word equation\. (.+) \+ (.+) → (.+?) \+ (.+)$/)) && !/\?.*\?/.test(t)) {
    k = 'w1'; const P = m.slice(1), i = P.indexOf('?'); const metal = P[1].split(' ')[0]; ok(i === 0 || i === 3, `gap: ${tag}`);
    if (i === 3) { ok(P[2] === metal + ' ' + END[P[0]], `chemistry: wrong salt: ${tag}`); want = 'water'; wrong.push('hydrogen', 'salt and water'); forms.push('H2O'); }
    else { want = Object.keys(END).find(a => P[2] === metal + ' ' + END[a]); ok(P[3] === 'water', `chemistry: ${tag}`); wrong.push(...Object.keys(END).filter(a => a !== want)); forms.push(want.replace(' acid', ''), want.replace('sulf', 'sulph')); }
  } else if ((m = t.match(/^A student adds (.+?) to (.+?) and measures the pH\. The pH is 7 when (\d+) cm³ is added\. How much (acid|alkali) makes the mixture neutral\?$/))) {
    k = 'gv'; const c = curve(h); ok(c && near(c.v, +m[3], 0.3), `curve: crosses 7 at ${c && c.v}, text ${m[3]}: ${tag}`);
    const acidFirst = /acid$/.test(m[2]); ok(/ solution$/.test(m[acidFirst ? 1 : 2]) && (m[4] === 'alkali') === acidFirst && (acidFirst ? c.start < 2 && c.end > 9 : c.start > 12 && c.end < 5), `curve: the wrong way round (${c.start} to ${c.end}): ${tag}`);
    want = m[3] + ' cm³'; forms.push(m[3], m[3] + 'cm3', m[3] + ' ml'); wrong.push('7', String(+m[3] + 5)); ok(curve(Hs.join('')), `steps: no curve: ${tag}`);
  } else if ((m = t.match(/^The scale shows the pH of three solutions, X, Y and Z\. X is at (\d+)\. Y is at (\d+)\. Z is at (\d+)\. Write the letters in order, from the most acidic to the most alkaline\.$/))) {
    k = 'or'; const p = m.slice(1).map(Number), a = arrows(h); ok(a.every(([v, l]) => near(v, p['XYZ'.indexOf(l)])) && a.length === 3, `scale: ${tag}`); ok(new Set(p).size === 3, `scale: two are equal: ${tag}`);
    const o = [0, 1, 2].sort((i, j) => p[i] - p[j]).map(i => 'XYZ'[i]); want = o.join(', '); forms.push(o.join(''), o.join(' ').toLowerCase(), o.join(' < ')); wrong.push(o.slice().reverse().join(''), [o[1], o[0], o[2]].join(''));
  } else if ((m = t.match(/^A solution of (.+?) has a pH of (\d+)\. Zoe adds a lot of water\. What could the new pH be\?/))) {
    k = 'di'; const p = +m[2]; ok(/acid$|vinegar/.test(m[1]) === (p < 7), `chemistry: ${m[1]} at pH ${p}: ${tag}`); want = letter(x => p < 7 ? x > p && x < 7 : x < p && x > 7);
  } else if ((m = t.match(/^Solution [P-W] turns universal indicator (\w+)\. It turns litmus (\w+)\. Which pH fits both results\?/))) {
    k = 'i2'; ok(COLOUR.litmus[m[2]] === COLOUR['universal indicator'][m[1]], `colour: the two indicators disagree: ${tag}`); const [lo, hi] = BAND[m[1]]; want = letter(x => x >= lo && x <= hi);
    ok(opts.every(x => (x >= lo && x <= hi) || x < lo - 1 || x > hi + 1), `options: one is too close: ${tag}`);
  } else if ((m = t.match(/^Mia wants to make ((\w+) (chloride|sulfate|nitrate))\. (.+)$/))) {
    const acid = Object.keys(END).find(a => END[a] === m[3]);
    if (/^Which acid does she need\?$/.test(m[4])) { k = 'ac'; want = acid; wrong.push(...Object.keys(END).filter(a => a !== acid)); forms.push(acid.split(' ')[0]); }
    else { k = 'mk'; const al = /an alkali/.test(m[4]); ok(al === /^(sodium|potassium|lithium)$/.test(m[2]) && (al || /an oxide/.test(m[4])), `chemistry: ${tag}`); const b = m[2] + (al ? ' hydroxide' : ' oxide'); want = `${acid} and ${b}`; forms.push(`${b} + ${acid}`, `${acid}, ${b}`); wrong.push(acid, b, `${Object.keys(END).find(a => a !== acid)} and ${b}`); }
  } else if ((m = t.match(/^Complete the word equation\. (\w+ acid) \+ ([a-z ]+) → \? \+ \?( \+ \?)?$/))) {
    k = 'w2'; const metal = m[2].split(' ')[0], carb = /carbonate$/.test(m[2]); ok(!!m[3] === carb, `gap: ${tag}`); ok(carb || (/^(magnesium|zinc|iron|aluminium)$/.test(m[2]) && m[1] !== 'nitric acid'), `chemistry: ${tag}`);
    const P = [metal + ' ' + END[m[1]]].concat(carb ? ['water', 'carbon dioxide'] : ['hydrogen']); want = P.join(' + '); forms.push(P.slice().reverse().join(', '), P.join(' and ').toUpperCase()); wrong.push(P[0], carb ? P[0] + ' + water' : P[0] + ' + water', metal + ' ' + Object.values(END).find(e => e !== END[m[1]]) + ' + ' + P.slice(1).join(' + '), P.concat('oxygen').join(' + '));
  } else if ((m = t.match(/^(\d+) cm³ of acid is neutralised by (\d+) cm³ of an alkali\. How much of the same alkali neutralises (\d+) cm³ of the same acid\?$/))) {
    k = 'pr'; const v = +m[2] * +m[3] / +m[1]; ok(Number.isInteger(v), `nice: ${v}: ${tag}`); want = v + ' cm³'; forms.push(String(v)); wrong.push(String(+m[2] + +m[3] - +m[1]));
  } else if ((m = t.match(/^Solution X has a pH of (\d+)\. Solution Y has a pH of (\d+)\. How many times more concentrated are the hydrogen ions in X\?$/))) {
    k = 'te'; const n = +m[2] - +m[1]; ok(n > 0, `order: ${tag}`); want = (10 ** n).toLocaleString('en-GB'); forms.push(String(10 ** n), '×' + 10 ** n, 10 ** n + ' times'); if (n > 1) wrong.push(String(10 * n)); wrong.push(String(n));
  } else if ((m = t.match(/^(\d+) cm³ of hydrochloric acid has a pH of (\d+)\. Water is added until the volume is ([\d,]+) cm³\. What is the new pH\?$/))) {
    k = 'dt'; const n = Math.log10(+m[3].replace(/,/g, '') / +m[1]); ok(near(n, Math.round(n)) && +m[2] + n < 7, `dilute: ${tag}`); want = 'pH ' + (+m[2] + Math.round(n)); forms.push(String(+m[2] + Math.round(n))); wrong.push(m[2], String(Math.max(0, +m[2] - Math.round(n))));
  } else if ((m = t.match(/^In solution [P-W], ([a-z ]+) is (\w+) and ([a-z ]+) is (\w+)\. (.+)\. Between which two pH values is it\?$/))) {
    k = 'rg'; const a = RANGE[m[1]], b = RANGE[m[3]]; ok(m[2] === a[3] && m[4] === b[2], `colour: ${tag}`); ok(m[5] === [[m[1], a], [m[3], b]].map(([n, r]) => `${n}: ${r[2]} below ${r[0].toFixed(1)}, ${r[3]} above ${r[1].toFixed(1)}`).join('; '), `text: ${tag}`);
    const lo = a[1], hi = b[0]; ok(hi - lo >= 0.5, `range: empty: ${tag}`); want = `${lo.toFixed(1)} and ${hi.toFixed(1)}`; forms.push(`${lo} to ${hi}`, `${hi} and ${lo}`, `pH ${lo}-${hi}`); wrong.push(`${a[0]} and ${b[1]}`);
    const R = [...h.matchAll(/<rect class="wac-c wac-mx" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map(r => [(+r[1] - 92) / 14, (+r[1] + +r[2] - 92) / 14]); ok(R.length === 2 && near(R[0][0], a[0], 0.02) && near(R[0][1], a[1], 0.02) && near(R[1][0], b[0], 0.02) && near(R[1][1], b[1], 0.02), `bars: drawn at ${JSON.stringify(R)}: ${tag}`);
  } else if ((m = t.match(/^The ions in ((\S+) (\w+)) are (\w+) (\d)\+ and (\w+) (\d)−\. Write the formula of the salt\.$/))) {
    k = 'fo'; ok(m[4] === SYMBOL[m[2]] && m[6] === SYMBOL[m[3]] && +m[7] === -CHARGE[m[6]] && (m[4] === 'Fe' ? +m[5] === { 'iron(II)': 2, 'iron(III)': 3 }[m[2]] : +m[5] === CHARGE[m[4]]), `ions: ${tag}`);
    const [x, y] = units(A, m[4], m[6]); ok(x > 0 && y > 0 && x * +m[5] === y * +m[7], `charge: ${A} has ${x} and ${y}: ${tag}`); const g = (a, b) => b ? g(b, a % b) : a; ok(g(x, y) === 1, `charge: ${A} is not in lowest terms: ${tag}`);
    ok(y === 1 || !/\d/.test(m[6]) || A.includes(`(${m[6]})${y}`), `brackets: ${A}: ${tag}`); wrong.push(m[4] + m[6] + '9', A.toLowerCase()); forms.push(A.split('').map(c => /\d/.test(c) ? '₀₁₂₃₄₅₆₇₈₉'[c] : c).join(''));
  } else if ((m = t.match(/^One number is missing from this balanced equation\. (.+) → (.+)$/))) {
    k = 'ba'; const side = s => s.split(' + ').map(x => { const r = x.match(/^(\?|\d*)(.+)$/); return [r[1] === '?' ? +A : +r[1] || 1, r[2]]; }), sum = s => { const o = {}; side(s).forEach(([n, f]) => { const a = atoms(f); for (const e in a) o[e] = (o[e] || 0) + a[e] * n; }); return JSON.stringify(Object.entries(o).sort()); };
    ok((t.match(/\?/g) || []).length === 1, `gap: ${tag}`); ok(sum(m[1]) === sum(m[2]), `balance: ${sum(m[1])} and ${sum(m[2])}: ${tag}`); const all = side(m[1]).concat(side(m[2])).map(x => x[0]); ok(all.some(n => all.every(x => x % 1 === 0)) && !all.every(x => x % 2 === 0) && !all.every(x => x % 3 === 0), `balance: not the smallest numbers: ${tag}`);
    ok(side(m[1])[0][1] in ACID, `chemistry: ${tag}`); wrong.push(String(+A + 1));
  } else if ((m = t.match(/^(\d+) cm³ of ([\d.]+) mol\/dm³ hydrochloric acid is neutralised by (?:(\d+) cm³ of |([\d.]+) mol\/dm³ )sodium hydroxide\. What (volume|is the concentration)/))) {
    k = 'cv'; const n = +m[1] * +m[2], v = +(n / +(m[3] || m[4])).toFixed(6); want = m[3] ? v + ' mol/dm³' : v + ' cm³'; ok(!!m[3] === (m[5] !== 'volume'), `ask: ${tag}`); forms.push(String(v), want.replace('³', '3')); wrong.push(String(+(v * 2).toFixed(4)), m[1]);
  } else { ok(false, `parse: unknown question: ${tag}`); return null; }
  if (want) ok(A === want, `value: printed ${A}, worked out ${want}: ${tag}`);
  ok(KINDS[level][k] && k === q.k, `level: ${k} at ${level}: ${tag}`);
  if (/^(ph|in)$/.test(k)) { forms.push(A.toUpperCase()); if (A === 'alkaline') forms.push('an alkali', 'basic'); if (A === 'acidic') forms.push('acid'); wrong.push(...['acidic', 'neutral', 'alkaline'].filter(x => x !== A)); }
  if (/^[ABC]$/.test(A)) { forms.push(A.toLowerCase(), `(${A})`, `option ${A}`); wrong.push(...'ABC'.replace(A, '')); }
  ok(last.replace(/\s/g, '').includes(A.replace(/\s/g, '')), `steps: the last line (${last}) does not give ${A}: ${tag}`);
  for (const f of [A, ' ' + A + ' ', ...forms]) { const r = q.check(f); ok(r.correct, `accept: "${f}" rejected (${strip(r.feedback || '')}): ${tag}`); }
  for (const w of wrong) { if (w === A || forms.includes(w)) continue; const r = q.check(w); ok(!r.correct && r.kind !== 'parse' && strip(r.feedback).length > 5, `reject: "${w}" ${r.correct ? 'accepted' : 'not read'} (${strip(r.feedback || '')}): ${tag}`); }
  for (const w of ['', '?', '1 2 3 4']) { const r = q.check(w); ok(!r.correct && r.feedback.length > 3, `reject: "${w}" accepted: ${tag}`); }
  return k;
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 45, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {} };
  for (let s = 0; s < SEEDS; s++) for (const ver of ['A', 'B']) {
    const sh = L.sheet(SK, { seed: L.newCode(), level, n: NQ, ver });
    ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
    for (const q of sh.questions) { const k = verify(q, level, `${level} ${sh.code} Q${q.num} ${q.text.slice(0, 220)} -> ${q.answerText}`); st.n++; st.kinds[k] = (st.kinds[k] || 0) + 1; }
  }
  for (const k of Object.keys(KINDS[level])) ok((st.kinds[k] || 0) / st.n > 0.04, `mix: ${level} ${k} is rare: ${JSON.stringify(st.kinds)}`);
}
// ── 2. topics, codes, versions ──
const front = fs.readFileSync(path.join(__dirname, '../content/worksheets/science/chemistry/acids-and-alkalis.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(SK.topics.length === 5 && front && JSON.stringify(JSON.parse(front[1])) === JSON.stringify(SK.topics.map(t => t.name)), 'topics: the page lists other names than the skill');
for (const level of L.LEVELS) for (const mix of ['1', '2', '3', '4', '5', '34']) for (let s = 0; s < 25; s++) for (const sh of L.sheets(SK, { seed: L.newCode(), level, n: 30, v: 4, mix })) {
  ok(sh.code.endsWith('-' + mix) && new Set(sh.questions.map(q => q.text)).size === 30, `topics: ${sh.code} repeats a question or loses its topic`);
  ok(sh.questions.every(q => mix.includes(KINDS[level][q.k])), `topics: ${sh.code} holds another topic`);
  ok(L.sheet(SK, L.parseCode(sh.code)).questions.map(q => q.html).join() === sh.questions.map(q => q.html).join(), `code: ${sh.code} does not rebuild`);
}
for (let s = 0; s < 60; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25), a = L.sheets(SK, { seed, level, n, v: 4 });
  for (let v = 1; v < 4; v++) ok(!a[v].questions.some((q, i) => q.text === a[0].questions[i].text), `versions: version ${a[v].ver} copies version A ${seed}`);
}
// ── 3. fuzz ──
const pool = L.LEVELS.flatMap(level => L.sheet(SK, { seed: 'FUZZ', level, n: 16 }).questions);
for (let i = 0; i < 800; i++) {
  const chars = '0123456789.,+-() abcxyzABCNaOHClSO4acidneutralkaline'; let s = ''; const n = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < n; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const q of pool) { let r; try { r = q.check(s); } catch (e) { r = null; } ok(r && typeof r.correct === 'boolean' && typeof r.feedback === 'string' && r.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}
// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'acids-and-alkalis.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 23 * 1024, `size: acids-and-alkalis.js is ${bytes} bytes (budget 23 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function']) ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);
console.log(`worksheets-acids-and-alkalis: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions worked out again; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
