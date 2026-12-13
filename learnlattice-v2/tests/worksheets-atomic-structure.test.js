// Atomic structure generator: every answer recomputed, every level, every Bohr diagram and nucleus read back, the
// answer checker. Verified INDEPENDENTLY of the skill: the element table below was checked by hand against the IUPAC
// periodic table (atomic number, symbol, name, mass number of the most common isotope, and for elements 1–20 the
// electron arrangement and the group (1–18) and period). The printed question ("How many protons, neutrons and
// electrons are in an atom of ²³₁₁Na?", "Write the electron arrangement of the ion Mg²⁺ (atomic number 12).",
// "Chlorine has two isotopes: 75% chlorine-35 and 25% chlorine-37. ...") is read here, worked out from this table and
// compared with the printed answer. Bohr diagrams are read back from their SVG: electrons are grouped by their
// distance from the centre and counted shell by shell. Run: node tests/worksheets-atomic-structure.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'atomic-structure.js'));
const SK = L.skills['atomic-structure'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBS = '₀₁₂₃₄₅₆₇₈₉';
const toSup = n => String(n).split('').map(d => SUPS[d]).join(''), toSub = n => String(n).split('').map(d => SUBS[d]).join('');
const chg = (d, s) => s ? (d && d !== '1' ? toSup(d) : '') + (s === '+' ? '⁺' : '⁻') : '';
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ')
  .replace(/<span class="wat-nuc">(?:<span class="wat-ms"><sup>(\d+)<\/sup><sub>(\d+)<\/sub><\/span>)?<b class="wat-sym">([A-Za-z]+)<\/b>(?:<sup class="wat-ch">(\d?)([+−])<\/sup>)?<\/span>/g,
    (m, A, Z, s, d, sg) => (A ? toSup(A) + toSub(Z) : '') + s + chg(d, sg === '−' ? '-' : sg))
  .replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').replace(/ ([,.?;)])/g, '$1').replace(/\( /g, '(').trim();

// ── the verified table: Z: [symbol, name, mass number of the most common isotope, arrangement, group 1–18, period] ──
const T = {
  1: ['H', 'hydrogen', 1, '1', 1, 1], 2: ['He', 'helium', 4, '2', 18, 1], 3: ['Li', 'lithium', 7, '2,1', 1, 2], 4: ['Be', 'beryllium', 9, '2,2', 2, 2],
  5: ['B', 'boron', 11, '2,3', 13, 2], 6: ['C', 'carbon', 12, '2,4', 14, 2], 7: ['N', 'nitrogen', 14, '2,5', 15, 2], 8: ['O', 'oxygen', 16, '2,6', 16, 2],
  9: ['F', 'fluorine', 19, '2,7', 17, 2], 10: ['Ne', 'neon', 20, '2,8', 18, 2], 11: ['Na', 'sodium', 23, '2,8,1', 1, 3], 12: ['Mg', 'magnesium', 24, '2,8,2', 2, 3],
  13: ['Al', 'aluminium', 27, '2,8,3', 13, 3], 14: ['Si', 'silicon', 28, '2,8,4', 14, 3], 15: ['P', 'phosphorus', 31, '2,8,5', 15, 3], 16: ['S', 'sulfur', 32, '2,8,6', 16, 3],
  17: ['Cl', 'chlorine', 35, '2,8,7', 17, 3], 18: ['Ar', 'argon', 40, '2,8,8', 18, 3], 19: ['K', 'potassium', 39, '2,8,8,1', 1, 4], 20: ['Ca', 'calcium', 40, '2,8,8,2', 2, 4],
  26: ['Fe', 'iron', 56], 29: ['Cu', 'copper', 63], 30: ['Zn', 'zinc', 64], 47: ['Ag', 'silver', 107], 53: ['I', 'iodine', 127], 79: ['Au', 'gold', 197]
};
// real isotopes (mass numbers) and the usual charge of each ion on the sheets
const REAL_ISO = { 1: [1, 2, 3], 3: [6, 7], 5: [10, 11], 6: [12, 13, 14], 7: [14, 15], 8: [16, 17, 18], 10: [20, 21, 22], 12: [24, 25, 26], 17: [35, 37], 19: [39, 40, 41], 29: [63, 65], 47: [107, 109], 14: [28, 29, 30] };
const IONC = { 3: [1], 11: [1], 19: [1], 12: [2], 20: [2], 13: [3], 7: [-3], 8: [-2], 9: [-1], 15: [-3], 16: [-2], 17: [-1], 26: [2, 3], 29: [2], 30: [2], 47: [1], 53: [-1] };
const bySym = {}, byName = {};
for (const z in T) { bySym[T[z][0]] = +z; byName[T[z][1]] = +z; }
const arrOf = e => T[e][3]; // the arrangement of e electrons = that of the neutral atom with atomic number e (e ≤ 20)

// the skill's own table must match the verified one
const EL = SK.util.EL;
ok(Object.keys(EL).join() === Object.keys(T).join(), `table: elements ${Object.keys(EL).join()}`);
for (const z in T) ok(EL[z] && EL[z][0] === T[z][0] && EL[z][1] === T[z][1] && EL[z][2] === T[z][2], `table: element ${z} is ${EL[z]}, verified ${T[z].slice(0, 3)}`);
for (let z = 1; z <= 20; z++) ok(SK.util.shells(z).join() === T[z][3], `table: shells(${z}) = ${SK.util.shells(z)}, verified ${T[z][3]}`);
for (const z in SK.util.ISO) for (const a of SK.util.ISO[z]) ok((REAL_ISO[z] || []).includes(a), `table: ${T[z][1]}-${a} is not a real isotope on the verified list`);
for (const [z, c] of SK.util.IONS) ok((IONC[z] || []).includes(c), `table: ion ${T[z][0]} ${c} is not a usual ion`);
for (const [z, l] of SK.util.RAM) { ok(l.reduce((s, x) => s + x[1], 0) === 100 && l.every(x => REAL_ISO[z].includes(x[0])), `table: abundances of ${T[z][1]}`); }

function readNuc(s) {   // "²³₁₁Na²⁺" -> {A, Z, sym, c}
  const m = s.match(/^([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?)([¹²³]?)([⁺⁻]?)$/); if (!m) throw new Error('not nuclide notation: ' + s);
  const A = +m[1].split('').map(c => SUPS.indexOf(c)).join(''), Z = +m[2].split('').map(c => SUBS.indexOf(c)).join('');
  const c = m[5] ? (m[5] === '⁺' ? 1 : -1) * (m[4] ? SUPS.indexOf(m[4]) : 1) : 0;
  return { A, Z, sym: m[3], c };
}
const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const cntText = (p, n, e) => `${pl(p, 'proton')}, ${pl(n, 'neutron')}, ${pl(e, 'electron')}`;
const elText = z => T[z][1][0].toUpperCase() + T[z][1].slice(1) + ' (' + T[z][0] + ')';
const ionText = (z, c) => T[z][0] + chg(String(Math.abs(c)), c > 0 ? '+' : '-');
const grp = z => { const g = T[z][4]; return g === 18 ? 0 : g > 12 ? g - 10 : g; };
function readQ(t) {
  let m;
  if ((m = t.match(/^How many protons, neutrons and electrons are in (an atom of|the ion) (\S+)\?$/))) {
    const u = readNuc(m[2]); if (T[u.Z][0] !== u.sym) throw new Error('symbol does not match Z: ' + t);
    return { kind: u.c ? 'ion' : 'pne', ...u, want: cntText(u.Z, u.A - u.Z, u.Z - u.c), cnt: [u.Z, u.A - u.Z, u.Z - u.c], ionWord: m[1] === 'the ion' };
  }
  if ((m = t.match(/^How many (protons|neutrons|electrons) are in an atom of (\S+)\?$/))) {
    const u = readNuc(m[2]); return { kind: 'one', ...u, w: m[1][0], want: String({ p: u.Z, n: u.A - u.Z, e: u.Z }[m[1][0]]) };
  }
  if ((m = t.match(/^An atom of ([a-z]+)-(\d+) has atomic number (\d+)\. How many protons, neutrons and electrons does it have\?$/))) {
    const Z = +m[3], A = +m[2]; if (byName[m[1]] !== Z) throw new Error('name/Z: ' + t);
    return { kind: 'isx', Z, A, c: 0, want: cntText(Z, A - Z, Z), cnt: [Z, A - Z, Z] };
  }
  if ((m = t.match(/^Which element has atomic number (\d+)\?$/))) return { kind: 'el', Z: +m[1], want: elText(+m[1]) };
  if ((m = t.match(/^An atom has (\d+) protons? and (\d+) neutrons?\. What is its mass number\?$/))) return { kind: 'mass', Z: +m[1], n: +m[2], want: String(+m[1] + +m[2]) };
  if ((m = t.match(/^Write the electron arrangement of ([a-z]+) \(atomic number (\d+)\)\.$/))) { const Z = +m[2]; if (byName[m[1]] !== Z) throw new Error('name/Z'); return { kind: 'arr', Z, want: arrOf(Z) }; }
  if ((m = t.match(/^Which element does this Bohr diagram show\? \[([\d,]+)\]$/))) { const e = m[1].split(',').reduce((s, x) => s + +x, 0); return { kind: 'bohr', Z: e, arr: m[1], want: elText(e) }; }
  if ((m = t.match(/^An atom has the electron arrangement ([\d,]+)\. Which group and which period of the periodic table is it in\?$/))) {
    const Z = m[1].split(',').reduce((s, x) => s + +x, 0); if (arrOf(Z) !== m[1]) throw new Error('arrangement: ' + t);
    return { kind: 'gp', Z, g: grp(Z), per: T[Z][5], want: `group ${grp(Z)}, period ${T[Z][5]}` };
  }
  if ((m = t.match(/^([A-Z][a-z]+)-(\d+) and ([a-z]+)-(\d+) are isotopes of ([a-z]+) \(atomic number (\d+)\)\. How many neutrons are in an atom of each\?$/))) {
    const Z = +m[6]; if (byName[m[1].toLowerCase()] !== Z || byName[m[3]] !== Z) throw new Error('isotope names');
    const a = +m[2], b = +m[4]; return { kind: 'iso', Z, a, b, want: `${a - Z} and ${pl(b - Z, 'neutron')}`, two: [a - Z, b - Z] };
  }
  if ((m = t.match(/^Write the electron arrangement of the ion ([A-Z][a-z]?)([¹²³]?)([⁺⁻]) \(atomic number (\d+)\)\.$/))) {
    const Z = +m[4], c = (m[3] === '⁺' ? 1 : -1) * (m[2] ? SUPS.indexOf(m[2]) : 1); if (bySym[m[1]] !== Z) throw new Error('symbol/Z');
    return { kind: 'iar', Z, c, want: arrOf(Z - c) };
  }
  if ((m = t.match(/^An ion has (\d+) protons? and (\d+) electrons?\. Write its symbol with its charge\.$/))) { const Z = +m[1], c = Z - +m[2]; return { kind: 'iid', Z, c, want: ionText(Z, c) }; }
  if ((m = t.match(/^(.+) has (two|three) isotopes: (.+)\. Use the mass numbers to work out the relative atomic mass of (.+) to 1 decimal place\.$/))) {
    const parts = m[3].split(/, | and /).map(p => p.match(/^(\d+)% (?:([a-z]+)|X)-(\d+)$/));
    if (parts.some(p => !p)) throw new Error('isotopes: ' + t);
    const l = parts.map(p => [+p[3], +p[1]]), name = parts[0][2];
    if (name && (parts.some(p => p[2] !== name) || m[4] !== name)) throw new Error('names');
    if (l.length !== (m[2] === 'two' ? 2 : 3)) throw new Error('count');
    const tot = l.reduce((s, x) => s + x[0] * x[1], 0), r = Math.floor((tot + 5) / 10);   // hundredths -> tenths, half up
    return { kind: 'ram', l, name, tot, want: `${Math.floor(r / 10)}.${r % 10}`, mean: l.reduce((s, x) => s + x[0], 0) / l.length, pct: l.reduce((s, x) => s + x[1], 0) };
  }
  throw new Error('unknown question ' + t);
}
// Bohr diagrams read back: shell radii, electrons grouped by distance from the centre, nucleus labels, ion brackets
function bohrsOf(html) {
  return [...html.matchAll(/<svg class="wat-bohr"[^>]*data-arr="([\d,]+)"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => {
    const s = m[2], R = [...s.matchAll(/<circle class="wat-sh" r="([\d.]+)"\/>/g)].map(x => +x[1]);
    const cnt = R.map(() => 0); let off = 0;
    for (const e of s.matchAll(/<circle class="wat-el" cx="([-\d.]+)" cy="([-\d.]+)"/g)) {
      const d = Math.hypot(+e[1], +e[2]), i = R.findIndex(r => Math.abs(r - d) < 0.3); if (i < 0) off++; else cnt[i]++;
    }
    const pts = [...s.matchAll(/<circle class="wat-el" cx="([-\d.]+)" cy="([-\d.]+)"/g)].map(e => e[1] + ',' + e[2]);
    const np = s.match(/<text class="wat-np"[^>]*>(\d+)p<\/text>/), nn = s.match(/<text class="wat-nn"[^>]*>(\d+)n<\/text>/);
    return { data: m[1], read: cnt.join(','), off, overlap: new Set(pts).size !== pts.length, p: np && +np[1], n: nn && +nn[1], hidden: /wat-nq/.test(s), ion: /wat-br/.test(s), chg: (s.match(/<text class="wat-chg"[^>]*>(\d?[+−])<\/text>/) || [])[1] };
  });
}
const gridsOf = html => [...html.matchAll(/<svg class="wat-grid"[^>]*data-pn="(\d+),(\d+)"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => ({ Z: +m[1], N: +m[2], p: (m[3].match(/wat-dp/g) || []).length, n: (m[3].match(/wat-dn/g) || []).length }));

let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
let bohrs = 0, grids = 0;
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {} };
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
        ok(T[P.Z] || P.kind === 'ram', `element: ${P.Z} is not on the table: ${tag}`);
        ok(q.answerText === P.want, `value: printed ${q.answerText}, computed ${P.want}: ${tag}`);
        ok(!/NaN|undefined|null|-0\b|−0\b/.test(q.text + q.answerText + q.html + q.answerHtml + q.steps.map(x => L.stepHtml(x)).join('')), `junk: NaN/undefined: ${tag}`);
        if (P.kind === 'bohr') ok(strip(q.html) === q.text.replace(/ \[[\d,]+\]$/, ''), `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        else ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml).replace(/[\s,]/g, '') === q.answerText.replace(/[\s,]/g, ''), `html: the answer html (${strip(q.answerHtml)}) differs: ${tag}`);
        if (P.kind === 'pne' || P.kind === 'one' || P.kind === 'ion') ok(P.A === T[P.Z][2], `nuclide: mass number ${P.A} is not the most common isotope of ${T[P.Z][1]}: ${tag}`);
        if (P.kind === 'ion') ok(P.ionWord && IONC[P.Z].includes(P.c), `ion: ${tag}`);
        if (P.kind === 'isx') ok(REAL_ISO[P.Z].includes(P.A), `isotope: not real: ${tag}`);
        if (P.kind === 'iso') ok(REAL_ISO[P.Z].includes(P.a) && REAL_ISO[P.Z].includes(P.b) && P.a !== P.b, `isotope: not real: ${tag}`);
        if (P.kind === 'iar' || P.kind === 'iid') ok(IONC[P.Z].includes(P.c), `ion: unusual ion: ${tag}`);
        if (P.kind === 'ram') ok(P.pct === 100 && new Set(P.l.map(x => x[0])).size === P.l.length && P.l.every(x => x[1] > 0), `ram: percentages add to ${P.pct}: ${tag}`);

        // ── accepted forms ──
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.cnt) { const [p, n, e] = P.cnt; forms.push(`${p}, ${n}, ${e}`, `${p} ${n} ${e}`, `${p}p ${n}n ${e}e`, `e = ${e}, p = ${p}, n = ${n}`, `${n} neutrons, ${p} protons and ${e} electrons`, `protons ${p} neutrons ${n} electrons ${e}`); }
        if (P.kind === 'one' || P.kind === 'mass') forms.push(P.want + ' ', P.want + (P.kind === 'one' ? { p: ' protons', n: ' neutrons', e: ' electrons' }[P.w] : ''));
        if (P.kind === 'el' || P.kind === 'bohr') forms.push(T[P.Z][1], T[P.Z][0], T[P.Z][1].toUpperCase(), `${T[P.Z][0]} ${T[P.Z][1]}`, `it is ${T[P.Z][1]}`);
        if (P.kind === 'arr' || P.kind === 'iar') forms.push(P.want.replace(/,/g, '.'), P.want.replace(/,/g, ' '), P.want.replace(/,/g, ', '), P.want.replace(/,/g, '-'), '(' + P.want + ')');
        if (P.kind === 'gp') {
          forms.push(`${P.g}, ${P.per}`, `Group ${P.g} Period ${P.per}`, `period ${P.per}, group ${P.g}`);
          if (P.g === 0) forms.push(`group 8, period ${P.per}`, `group 18, period ${P.per}`); else if (P.g > 2) forms.push(`group ${P.g + 10}, period ${P.per}`);
        }
        if (P.kind === 'iso') forms.push(`${P.two[0]}, ${P.two[1]}`, `${P.two[0]} and ${P.two[1]}`);
        if (P.kind === 'iid') { const sy = T[P.Z][0], a = Math.abs(P.c), sg = P.c > 0 ? '+' : '-'; forms.push(`${sy}${a > 1 ? a : ''}${sg}`, `${sy}^${a}${sg}`, `${sy}${sg}${a}`, `${sy} ${a}${sg}`, `${sy}${a}${sg === '-' ? '−' : '+'}`, sy.toLowerCase() + `${a}${sg}`); }
        if (P.kind === 'ram') { forms.push(P.want, String(P.tot / 100)); if (/\.0$/.test(P.want)) forms.push(P.want.slice(0, -2)); }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }

        // ── wrong answers and the named slips ──
        const H = (a, re, what) => { const r = q.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${what} ("${a}" got: ${strip(r.feedback || '')}): ${tag}`); };
        if (P.cnt) {
          const [p, n, e] = P.cnt;
          if (p !== n) H(`${n}, ${p}, ${e}`, /swapped/, 'p and n swapped');
          if (P.A !== p && P.A !== n) H(`${p}, ${P.A}, ${e}`, /counts protons and neutrons together/, 'the mass number as neutrons');
          if (P.c) { H(`${p}, ${n}, ${p}`, /This is an ion/, 'the charge ignored'); H(`${p}, ${n}, ${p + P.c}`, /Wrong way round/, 'the charge the wrong way'); }
          else H(`${p}, ${n}, ${p + 1}`, /no overall charge/, 'electrons not equal to protons');
        }
        if (P.kind === 'one' && P.w === 'n' && P.A !== P.A - P.Z) H(String(P.A), /mass number/, 'the mass number given');
        if (P.kind === 'mass') H(String(2 * P.Z + P.n), /Electrons have almost no mass/, 'electrons counted');
        if (P.kind === 'el') H(T[P.Z === 1 ? 2 : 1][1], /atomic number/, 'another element');
        if (P.kind === 'bohr') { const out = +P.arr.split(',').pop(); if (out !== P.Z && T[out]) H(T[out][1], /every electron/, 'only the outer shell'); }
        if (P.kind === 'iar') H(arrOf(P.Z), /That is the atom/, 'the atom, not the ion');
        if (P.kind === 'arr' && P.Z > 2) H('3,' + (P.Z - 3), /first shell holds up to 2/, 'three in the first shell');
        if (P.kind === 'arr') H(P.want + ',1', /add up to/, 'one electron too many');
        if (P.kind === 'gp' && P.g !== P.per && P.g) H(`${P.per}, ${P.g}`, /swapped/, 'group and period swapped');
        if (P.kind === 'iso') { if (P.two[0] !== P.two[1]) H(`${P.two[1]}, ${P.two[0]}`, /wrong order/, 'reversed'); H(`${P.a}, ${P.b}`, /mass number/, 'mass numbers'); }
        if (P.kind === 'iid') { H(ionText(P.Z, -P.c), P.c > 0 ? /lost electrons/ : /gained electrons/, 'the sign of the charge'); const r = q.check(T[P.Z][0]); ok(!r.correct && r.kind === 'parse', `hint: no charge accepted: ${tag}`); }
        if (P.kind === 'ram') {
          if (Math.abs(P.mean * 10 - Math.round(+P.want * 10)) > 1) H(String(P.mean), /plain average/, 'the plain average');
          H(String(P.tot), /divide the total by 100/, 'not ÷ 100');
        }
        for (const w of ['', 'abc', 'xyz 3', '1, 2, 3, 4, 5', 'Qq']) { const r = q.check(w); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `reject: "${w}" accepted: ${tag}`); }

        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' '), last = strip(Hs[Hs.length - 1]);
        const lastWant = { pne: P.want.replace(/,/g, ''), ion: P.want.replace(/,/g, ''), isx: P.want.replace(/,/g, ''), one: P.want + ' ' + { p: 'proton', n: 'neutron', e: 'electron' }[P.w] + (P.want === '1' ? '' : 's'),
          mass: 'mass number ' + P.want, gp: P.kind === 'gp' && P.want + ` (${T[P.Z][1]})`, ram: 'relative atomic mass = ' + P.want }[P.kind] || P.want;
        ok(last === lastWant, `steps: the last line (${last}) is not "${lastWant}": ${tag}`);
        if (P.cnt) ok(strip(all).includes(`${P.A} − ${P.Z} = ${P.A - P.Z} neutrons`), `steps: no neutron subtraction: ${tag}`);
        if (P.kind === 'ram') {
          ok(strip(all).includes(`= ${P.tot}`) && P.l.every(x => strip(all).includes(`${x[0]} × ${x[1]} = ${x[0] * x[1]}`)), `steps: the products and the total: ${tag}`);
          ok(/round/.test(all) === (String(P.tot / 100) !== P.want), `steps: a rounding line where none is needed, or none where one is: ${tag}`);
        }
        const B = bohrsOf(q.html + all);
        bohrs += B.length;
        for (const b of B) {
          ok(b.read === b.data && !b.off && !b.overlap, `bohr: drawn ${b.read} (${b.off} off a shell), labelled ${b.data}: ${tag}`);
          ok(b.data === arrOf(b.data.split(',').reduce((s, x) => s + +x, 0)), `bohr: ${b.data} is not a correct arrangement: ${tag}`);
        }
        const wantB = { pne: P.Z <= 20 ? 1 : 0, ion: P.Z <= 20 ? 1 : 0, isx: P.Z <= 20 ? 1 : 0, arr: 1, bohr: 2, gp: 1, iar: 2 }[P.kind] || 0;
        ok(B.length === wantB, `bohr: ${B.length} diagrams, expected ${wantB}: ${tag}`);
        if (P.kind === 'bohr') { const qb = bohrsOf(q.html); ok(qb.length === 1 && qb[0].hidden && qb[0].read === P.arr && qb[0].p == null, `bohr: the question diagram must hide the nucleus and show ${P.arr}: ${tag}`); }
        if (P.cnt && B.length) ok(B[0].p === P.Z && B[0].n === P.A - P.Z && B[0].read === arrOf(P.Z - P.c) && B[0].ion === !!P.c, `bohr: nucleus ${B[0].p}p ${B[0].n}n, shells ${B[0].read}: ${tag}`);
        if (P.kind === 'iar') ok(B[0].read === arrOf(P.Z) && !B[0].ion && B[1].read === P.want && B[1].ion && B[1].chg === (Math.abs(P.c) > 1 ? Math.abs(P.c) : '') + (P.c > 0 ? '+' : '−'), `bohr: atom then ion: ${tag}`);
        const G = gridsOf(all); grids += G.length;
        for (const g of G) ok(g.p === g.Z && g.n === g.N, `grid: ${g.p} red and ${g.n} amber dots for ${g.Z}p ${g.N}n: ${tag}`);
        if (P.kind === 'iso') ok(G.length === 2 && G[0].Z === P.Z && G[0].N === P.two[0] && G[1].N === P.two[1], `grid: isotopes: ${tag}`);
        if (P.kind === 'mass') ok(G.length === 1 && G[0].Z === P.Z && G[0].N === P.n, `grid: mass: ${tag}`);
        // level rules
        const lv = { bronze: ['pne', 'one', 'el', 'mass'], silver: ['arr', 'bohr', 'gp', 'iso', 'isx'], gold: ['ion', 'iar', 'iid', 'ram'] }[level];
        ok(lv.includes(P.kind), `level: ${P.kind} at ${level}: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['pne', 'one', 'el', 'mass'].every(k => share('bronze', k) > 0.12), `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(['arr', 'bohr', 'gp', 'iso', 'isx'].every(k => share('silver', k) > 0.1), `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(['ion', 'iar', 'iid', 'ram'].every(k => share('gold', k) > 0.12), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);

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

// ── 3. the page's worked examples ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `example: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'pne', Z: 11 }); ok(q.text === 'How many protons, neutrons and electrons are in an atom of ²³₁₁Na?' && q.answerText === '11 protons, 12 neutrons, 11 electrons', 'example: sodium-23');
hint(q, '11, 23, 11', /together/, 'mass number as neutrons'); hint(q, '12, 11, 11', /swapped/, 'swapped');
q = mk({ k: 'mass', Z: 13 }); ok(q.text === 'An atom has 13 protons and 14 neutrons. What is its mass number?' && q.answerText === '27', 'example: aluminium mass number 27');
q = mk({ k: 'el', Z: 12 }); ok(q.answerText === 'Magnesium (Mg)' && q.check('mg').correct && /capital/.test(q.check('mg').feedback), 'example: element 12 is magnesium; mg accepted with a nudge');
q = mk({ k: 'arr', Z: 20 }); ok(q.answerText === '2,8,8,2', 'example: calcium 2,8,8,2'); hint(q, '2,8,10', /up to 8/, 'third shell of 10');
q = mk({ k: 'gp', Z: 16 }); ok(q.answerText === 'group 6, period 3', 'example: sulfur group 6 period 3');
q = mk({ k: 'gp', Z: 18 }); ok(q.answerText === 'group 0, period 3' && q.check('group 18, period 3').correct, 'example: argon group 0 (18)');
q = mk({ k: 'iso', Z: 6, a: 12, b: 14 }); ok(q.text === 'Carbon-12 and carbon-14 are isotopes of carbon (atomic number 6). How many neutrons are in an atom of each?' && q.answerText === '6 and 8 neutrons', 'example: carbon-12 and carbon-14');
q = mk({ k: 'iso', Z: 17, a: 35, b: 37 }); ok(q.answerText === '18 and 20 neutrons', 'example: chlorine-35 and chlorine-37');
q = mk({ k: 'iso', Z: 1, a: 1, b: 2 }); ok(q.answerText === '0 and 1 neutron' && strip(q.answerHtml) === '0 and 1 neutron', 'example: hydrogen-1 and hydrogen-2 (got ' + q.answerText + ')');
q = mk({ k: 'ion', Z: 12, c: 2 }); ok(q.text === 'How many protons, neutrons and electrons are in the ion ²⁴₁₂Mg²⁺?' && q.answerText === '12 protons, 12 neutrons, 10 electrons', 'example: Mg²⁺');
q = mk({ k: 'ion', Z: 8, c: -2 }); ok(q.answerText === '8 protons, 8 neutrons, 10 electrons', 'example: O²⁻');
q = mk({ k: 'iar', Z: 17, c: -1 }); ok(q.text === 'Write the electron arrangement of the ion Cl⁻ (atomic number 17).' && q.answerText === '2,8,8', 'example: Cl⁻ 2,8,8'); hint(q, '2,8,7', /That is the atom/, 'atom');
q = mk({ k: 'iar', Z: 11, c: 1 }); ok(q.answerText === '2,8' && /neon/.test(q.steps.map(x => L.stepHtml(x)).join('')), 'example: Na⁺ 2,8 like neon');
q = mk({ k: 'iid', Z: 11, c: 1 }); ok(q.answerText === 'Na⁺' && q.check('Na+').correct && q.check('na+').correct, 'example: Na⁺'); hint(q, 'Na-', /lost electrons/, 'sign');
q = mk({ k: 'ram', Z: 17, l: [[35, 75], [37, 25]] });
ok(q.text === 'Chlorine has two isotopes: 75% chlorine-35 and 25% chlorine-37. Use the mass numbers to work out the relative atomic mass of chlorine to 1 decimal place.' && q.answerText === '35.5', 'example: chlorine 35.5');
hint(q, '36', /plain average/, 'mean'); hint(q, '3550', /divide the total by 100/, 'no ÷ 100');
q = mk({ k: 'ram', Z: 29, l: [[63, 69], [65, 31]] }); ok(q.answerText === '63.6' && q.check('63.62').correct, 'example: copper 63.6');
q = mk({ k: 'ram', Z: 12, l: [[24, 79], [25, 10], [26, 11]] }); ok(q.answerText === '24.3', 'example: magnesium 24.3');
// fuzz
const pool = ['pne', 'one', 'el', 'arr', 'gp', 'iso', 'iar', 'iid', 'ram', 'bohr'].map(k => mk({ k, Z: 17, w: 'n', a: 35, b: 37, c: -1, l: [[35, 75], [37, 25]] }));
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+.,;=()^²⁺⁻ pnegroupMgClNa '; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing (${qq.k})`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'atomic-structure.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 24 * 1024, `size: atomic-structure.js is ${bytes} bytes (budget 24 KB: the element table and two kinds of diagram)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-atomic-structure: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed from the verified table; ` +
  `${bohrs} Bohr diagrams and ${grids} nuclei read back; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
