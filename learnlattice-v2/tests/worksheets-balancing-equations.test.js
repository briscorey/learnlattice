// Balancing chemical equations generator: every reaction, every level, the box checker.
// Verified INDEPENDENTLY of the skill's own maths: formulae are read again here (brackets included), the printed
// balanced equation is parsed back and every element is counted on both sides, the numbers are confirmed to be the
// smallest whole numbers by a brute-force search, and a table of textbook answers pins the classic reactions.
// Run: node tests/worksheets-balancing-equations.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'balancing-equations.js'));
const SK = L.skills['balancing-equations'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent chemistry ─────────────────────────────────────────────────
function count(f) {                               // "Ca(OH)2" -> {Ca: 1, O: 2, H: 2}, nested brackets too
  let i = 0;
  function group() {
    const out = {};
    while (i < f.length && f[i] !== ')') {
      let part;
      if (f[i] === '(') { i++; part = group(); if (f[i] !== ')') throw new Error('no ) in ' + f); i++; }
      else { const m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) throw new Error('bad formula ' + f); i += m[0].length; part = { [m[0]]: 1 }; }
      const d = /^\d+/.exec(f.slice(i)); let n = 1; if (d) { n = +d[0]; i += d[0].length; }
      for (const k in part) out[k] = (out[k] || 0) + part[k] * n;
    }
    return out;
  }
  const r = group(); if (i !== f.length) throw new Error('stray ) in ' + f); return r;
}
function term(t) { const m = /^(\d*)([A-Z(].*)$/.exec(t); if (!m) throw new Error('cannot read ' + t); return { c: m[1] ? +m[1] : 1, f: m[2] }; }
function parseEq(s) {                             // "2H2 + O2 → 2H2O" -> {l: [{c, f}], r: [...]}
  const p = s.split(' → '); if (p.length !== 2) throw new Error('not one arrow: ' + s);
  return { l: p[0].split(' + ').map(term), r: p[1].split(' + ').map(term) };
}
function tally(side) { const o = {}; for (const t of side) { const a = count(t.f); for (const k in a) o[k] = (o[k] || 0) + t.c * a[k]; } return o; }
function balanced(e) { const a = tally(e.l), b = tally(e.r), ks = new Set([...Object.keys(a), ...Object.keys(b)]); return [...ks].every(k => a[k] === b[k]); }
const g = (a, b) => (b ? g(b, a % b) : a);
const SMALL = {};
function smallest(e) {                            // no balance with a smaller largest number, and the HCF is 1
  const all = e.l.concat(e.r), co = all.map(t => t.c), n = all.length, key = all.map(t => t.c + t.f).join(' ') + '|' + e.l.length;
  if (key in SMALL) return SMALL[key];
  if (co.reduce(g) !== 1) return (SMALL[key] = false);
  const lim = Math.min(Math.max(...co) - 1, 30);
  const els = [...new Set(all.flatMap(t => Object.keys(count(t.f))))];
  const M = els.map(el => all.map((t, j) => (j < e.l.length ? 1 : -1) * (count(t.f)[el] || 0))), c = Array(n).fill(1);
  function rec(i) {
    if (i === n) return M.every(row => row.reduce((s, v, j) => s + v * c[j], 0) === 0);
    for (let v = 1; v <= lim; v++) { c[i] = v; if (rec(i + 1)) return true; }
    return false;
  }
  return (SMALL[key] = lim < 1 || !rec(0));
}
// textbook answers (smallest whole numbers), written out by hand
const BOOK = {
  'H2 + O2 = H2O': [2, 1, 2], 'Mg + O2 = MgO': [2, 1, 2], 'Na + Cl2 = NaCl': [2, 1, 2], 'N2 + H2 = NH3': [1, 3, 2],
  'CH4 + O2 = CO2 + H2O': [1, 2, 1, 2], 'Fe + O2 = Fe2O3': [4, 3, 2], 'Al + O2 = Al2O3': [4, 3, 2], 'Zn + HCl = ZnCl2 + H2': [1, 2, 1, 1],
  'CaCO3 + HCl = CaCl2 + H2O + CO2': [1, 2, 1, 1, 1], 'C3H8 + O2 = CO2 + H2O': [1, 5, 3, 4], 'NaOH + H2SO4 = Na2SO4 + H2O': [2, 1, 1, 2],
  'Fe2O3 + CO = Fe + CO2': [1, 3, 2, 3], 'KClO3 = KCl + O2': [2, 2, 3], 'C8H18 + O2 = CO2 + H2O': [2, 25, 16, 18],
  'C2H6 + O2 = CO2 + H2O': [2, 7, 4, 6], 'NH3 + O2 = NO + H2O': [4, 5, 4, 6], 'Al + HCl = AlCl3 + H2': [2, 6, 2, 3],
  'Al + H2SO4 = Al2(SO4)3 + H2': [2, 3, 1, 3], 'Pb(NO3)2 + KI = PbI2 + KNO3': [1, 2, 1, 2], 'C6H12O6 + O2 = CO2 + H2O': [1, 6, 6, 6],
  'Cu(NO3)2 = CuO + NO2 + O2': [2, 2, 4, 1], 'Fe2(SO4)3 + NaOH = Fe(OH)3 + Na2SO4': [1, 6, 2, 3], 'Li + N2 = Li3N': [6, 1, 2],
  'Na + H2O = NaOH + H2': [2, 2, 2, 1], 'C4H10 + O2 = CO2 + H2O': [2, 13, 8, 10], 'Fe2O3 + C = Fe + CO2': [2, 3, 4, 3]
};
const strip = h => h.replace(/<[^>]+>/g, '');
const SUBS = s => s.replace(/<sub>(\d+)<\/sub>/g, '$1');

// ── 1. every reaction in the list: real formulae, balanced, smallest, names line up, one colour per element ──
const U = SK.util;
ok(U.ALL.length >= 90, `list: only ${U.ALL.length} reactions`);
const keys = new Set();
for (const x of U.ALL) {
  const tag = x.key;
  ok(!keys.has(x.key), `list: ${tag} is listed twice`); keys.add(x.key);
  const e = { l: x.sp.slice(0, x.nl).map((f, j) => ({ c: x.co[j], f })), r: x.sp.slice(x.nl).map((f, j) => ({ c: x.co[x.nl + j], f })) };
  ok(balanced(e), `balance: ${tag} with ${x.co} does not balance`);
  ok(smallest(e), `smallest: ${tag} with ${x.co} is not the smallest whole numbers`);
  ok(x.co.some(c => c > 1), `trivial: ${tag} is already balanced with all 1s`);
  if (x.lv !== 'b') ok(x.names.length === x.sp.length && x.names.every(n => /^[a-z][a-z() ,IV]*[a-z)]$/.test(n)), `names: ${tag} names do not line up: ${x.names}`);
  for (const f of x.sp) { const a = count(f), b = U.atoms(f).n; ok(JSON.stringify(Object.keys(a).sort().map(k => k + a[k])) === JSON.stringify(Object.keys(b).sort().map(k => k + b[k])), `atoms: ${f} counted differently`); }
  if (BOOK[x.key]) ok(BOOK[x.key].join() === x.co.join(), `book: ${tag} gives ${x.co}, the textbook says ${BOOK[x.key]}`);
  const els = new Set(x.sp.flatMap(f => Object.keys(count(f)))), col = U.colours([...els]), cs = [...els].map(e => col[e]);
  ok(new Set(cs).size === cs.length && cs.every(c => c >= 0 && c < 12), `colour: two elements share a colour in ${tag}`);
  // the same element means the same name everywhere (H2O is always water, HCl in a + with a metal is the acid)
}
for (const k in BOOK) ok(keys.has(k), `book: ${k} missing from the list`);
const NAME = {};
for (const x of U.ALL) if (x.names) x.sp.forEach((f, j) => { (NAME[f] = NAME[f] || new Set()).add(x.names[j]); });
for (const f in NAME) ok(NAME[f].size === 1 || f === 'HCl' && [...NAME[f]].sort().join() === 'hydrochloric acid,hydrogen chloride' || f === 'H2O' && [...NAME[f]].every(n => n === 'water'),
  `names: ${f} has different names: ${[...NAME[f]].join(', ')}`);
for (const f of U.COUNT) ok(Object.keys(count(f)).length >= 2, `count list: ${f}`);
ok(U.COUNT.filter(f => f.includes('(')).length >= 10, 'count list: too few formulae with brackets');

// ── 2. sheets: every level, many seeds ────────────────────────────────────
const SEEDS = 150, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {} };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'C']) {
      const N = [6, 12, 30][s % 3];
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++; st.kinds[q.kind] = (st.kinds[q.kind] || 0) + 1;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        const all = q.text + q.html + q.answerText + q.answerHtml + q.steps.map(L.stepHtml).join('');
        ok(!/NaN|undefined|null|\[object|-0\b/.test(all.replace(/NaN(<sub>)?[O3]/g, '')), `tidy: NaN/undefined in ${tag}`);
        const last = q.steps[q.steps.length - 1];
        if (q.kind === 'count') {
          const m = /^Count: (\d*)(.+)$/.exec(q.text), c = m[1] ? +m[1] : 1, a = count(m[2]);
          const want = Object.keys(a).map(k => k + ' ' + c * a[k]).sort().join(', ');
          ok(q.answerText.split(', ').sort().join(', ') === want, `count: wrong atom count ${tag} (want ${want})`);
          ok(q.check(q.answer.join(',')).correct && q.check(q.answer.join(' ')).correct, `accept: count answer rejected ${tag}`);
          ok(!q.check(q.answer.map(v => v + 1).join(',')).correct, `reject: wrong count accepted ${tag}`);
          ok(q.check(q.answer.slice(1).join(',')).kind === 'parse', `reject: too few numbers not flagged ${tag}`);
          if (c > 1) { const r = q.check(Object.keys(a).map(k => a[k]).join(',')); ok(!r.correct && /big/.test(r.feedback), `hint: forgot the big number not named ${tag}`); }
          ok((q.html.match(/wsb-b"/g) || []).length === q.boxes, `boxes: one box per element ${tag}`);
          ok(q.steps.filter(t => t.k === 'bal').length === q.boxes, `steps: one line per element ${tag}`);
          q.steps.filter(t => t.k === 'bal').forEach((t, i) => ok(new RegExp('(= |^|>)' + q.answer[i] + '(<|$)').test(strip(t.html).trim().replace(/<b>/g, '')) || strip(t.html).trim().endsWith(' ' + q.answer[i]) || strip(t.html).trim().endsWith('= ' + q.answer[i]), `steps: element line does not end on ${q.answer[i]}: ${strip(t.html)} ${tag}`));
          ok(level === 'bronze', `level: counting outside bronze ${tag}`);
          continue;
        }
        let e;
        const eqPart = q.kind === 'miss' ? q.answerText.replace(/^\d+ \((.*)\)$/, '$1') : q.answerText;
        try { e = parseEq(eqPart); } catch (er) { ok(false, `parse: ${er.message}: ${tag}`); continue; }
        ok(balanced(e), `balance: printed answer does not balance: ${tag}`);
        ok(smallest(e), `smallest: printed answer is not the smallest whole numbers: ${tag}`);
        const co = e.l.concat(e.r).map(t => t.c), sp = e.l.concat(e.r).map(t => t.f), n = sp.length;
        ok(!/(^|[ +])1[A-Z(]/.test(eqPart), `tidy: a 1 is printed in front of a formula: ${tag}`);
        // the question shows the same substances, in the same order
        const qhtml = SUBS(strip(q.html.replace(/<span class="wsb-b"[^>]*><\/span>/g, '☐')));
        const bare = eqPart.replace(/(^|[ ])\d+(?=[A-Z(])/g, '$1');
        if (q.kind === 'bal') ok(qhtml.replace(/☐/g, '').replace(/\s+/g, ' ').trim() === bare, `html: the question shows "${qhtml}", not ${bare}: ${tag}`);
        const want = q.kind === 'miss' && e.l.concat(e.r).map((t, j) => (j === q.miss ? '☐' : t.c > 1 ? t.c : '') + t.f);
        if (q.kind === 'miss') ok(qhtml.replace(/\s+/g, ' ').trim() === want.slice(0, e.l.length).join(' + ') + ' → ' + want.slice(e.l.length).join(' + '), `html: missing-number question shows "${qhtml}": ${tag}`);
        ok(q.text === bare, `text: the sheet key is not the reaction ${tag}`);
        ok(q.x.sp.join() === sp.join() && q.x.co.join() === co.join(), `data: stored reaction differs from the printed answer ${tag}`);
        if (q.kind === 'miss') {
          ok((qhtml.match(/☐/g) || []).length === 1 && q.answer[0] === co[q.miss] && q.answer[0] > 1, `miss: one box, answer above 1 ${tag}`);
          ok(q.check(String(q.answer[0])).correct && q.check(' ' + q.answer[0] + ' ').correct, `accept: missing number rejected ${tag}`);
          for (const w of [q.answer[0] + 1, q.answer[0] - 1, 2 * q.answer[0]]) { const r = q.check(String(w)); ok(!r.correct && r.feedback.length > 20, `reject: ${w} accepted ${tag}`); }
          ok(q.check('').kind === 'parse' && q.check('x').kind === 'parse', `reject: empty box not flagged ${tag}`);
          ok(level === 'silver', `level: missing number outside silver ${tag}`);
        } else {
          ok(q.boxes === n && (q.html.match(/wsb-b"/g) || []).length === n, `boxes: one box per substance ${tag}`);
          ok(q.check(co.join(',')).correct, `accept: "${co.join(',')}" rejected ${tag}`);
          ok(q.check(co.map(c => c === 1 ? '' : c).join(',')).correct, `accept: blank 1s rejected ${tag}`);
          ok(q.check(co.join(' ')).correct, `accept: spaces rejected ${tag}`);
          const dbl = q.check(co.map(c => 2 * c).join(','));
          ok(!dbl.correct && dbl.kind === 'smallest' && /divide every number by 2/.test(dbl.feedback), `reject: doubled numbers not flagged as not smallest ${tag}`);
          const ones = q.check(co.map(() => 1).join(','));
          ok(!ones.correct && /on the left but/.test(strip(ones.feedback)), `reject: all 1s accepted or no element named ${tag}`);
          for (let j = 0; j < n; j++) { const w = co.slice(); w[j]++; ok(!q.check(w.join(',')).correct, `reject: off-by-one accepted ${tag}`); }
          ok(q.check(co.slice(1).join(',')).kind === 'parse' && q.check(co.map(() => 0).join(',')).kind === 'parse' && q.check(',,,,,,'.slice(0, n - 1)).kind === 'parse', `reject: bad input not flagged ${tag}`);
          // worked solution: a table before (something unbalanced) and after (all balanced)
          const tabs = q.steps.filter(t => /wsb-tab/.test(t.html || ''));
          ok(tabs.length === 2 && /is-no/.test(tabs[0].html) && !/is-no/.test(tabs[1].html), `steps: atom tables before and after ${tag}`);
          ok(last === tabs[1], `steps: the solution does not end with the after table ${tag}`);
          const rows = [...tabs[1].html.matchAll(/wsb-el[^>]*>([A-Za-z]+)<\/span>.*?<b>(\d+)<\/b>.*?<b>(\d+)<\/b>/g)];
          const tl = tally(e.l), tr = tally(e.r);
          ok(rows.length === Object.keys(tl).length && rows.every(r => +r[2] === tl[r[1]] && +r[3] === tr[r[1]]), `steps: after table counts differ from the independent count ${tag}`);
          const eqs = q.steps.map(t => t.html || '').filter(h => /wsb-do/.test(h) && /wsb-eq/.test(h));
          if (eqs.length) ok(SUBS(strip(eqs[eqs.length - 1].replace(/^.*?<\/span><span class="wsb-eq">/, '<span class="wsb-eq">'))).trim() === eqPart, `steps: last balancing line is not the answer ${tag}`);
          if (q.kind === 'word') {
            ok(level === 'gold' && /^<span class="wsb-q wsb-word"><span class="wsb-wd">[a-z]/.test(q.html) && /wsb-help/.test(q.html) && /wsb-sk/.test(q.html), `word: word equation with formulae and a skeleton ${tag}`);
            const help = strip(q.html.match(/wsb-help">(.*?)<\/span><span class="wsb-sk/)[1].replace(/<sub>(\d+)<\/sub>/g, '$1')).replace('Formulae: ', '').split(', ');
            ok([...new Set(sp)].sort().join() === help.slice().sort().join(), `word: formula list differs ${tag}`);
          }
        }
        // level rules
        const nm = n, hasBr = sp.some(f => f.includes('(')), comb = sp.includes('O2') && sp.includes('CO2') || sp.includes('CO') && sp.includes('H2O');
        if (level === 'bronze') ok(q.kind === 'bal' && nm <= 3 && !hasBr && Math.max(...co) <= 4, `bronze: simple reactions only ${tag}`);
        if (level === 'silver') ok(nm >= 3 && nm <= 4 && !hasBr, `silver: three or four substances, no brackets ${tag}`);
        if (level === 'gold') ok(q.kind === 'word' || hasBr || comb || sp.some(f => /^C\d|^CH/.test(f)) || /CO3|SO4|NO3|PO4|OH/.test(sp.join()), `gold: combustion, polyatomic ions or a word equation ${tag}`);
      }
    }
  }
}
ok(stats.bronze.kinds.count / stats.bronze.n > 0.35 && stats.bronze.kinds.bal / stats.bronze.n > 0.35, `bronze: mix of counting and balancing ${JSON.stringify(stats.bronze.kinds)}`);
ok(stats.silver.kinds.miss / stats.silver.n > 0.25, `silver: missing numbers ${JSON.stringify(stats.silver.kinds)}`);
ok(stats.gold.kinds.word / stats.gold.n > 0.2, `gold: word equations ${JSON.stringify(stats.gold.kinds)}`);

// ── 3. reproducible, versions differ, codes round-trip ────────────────────
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const same = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(same <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${same} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 4. specific checker messages ──────────────────────────────────────────
const find = k => U.ALL.find(x => x.key === k);
let q = SK.make({ t: 'bal', x: find('H2 + O2 = H2O') });
ok(q.text === 'H2 + O2 → H2O' && q.answerText === '2H2 + O2 → 2H2O', 'make: H2 + O2 → H2O');
for (const a of ['2,1,2', '2,,2', '2, ,2', ' 2 , 1 , 2 ', '2 1 2']) ok(q.check(a).correct, `checker-accept: "${a}"`);
let r = q.check('2,1,1'); ok(!r.correct && /H<\/span> has 4 on the left but 2 on the right/.test(r.feedback) && /O<\/span> has 2 on the left but 1/.test(r.feedback), 'checker: 2,1,1 names H and O');
r = q.check('4,2,4'); ok(r.kind === 'smallest', 'checker: 4,2,4 balances but is not smallest');
for (const a of ['', ',,', '2,1', '2,1,2,1', '2,a,2', '2,0,2', '-2,1,2', '2.5,1,2']) { r = q.check(a); ok(!r.correct && r.kind === 'parse', `checker-parse: "${a}" (${r.feedback})`); }
q = SK.make({ t: 'count', f: 'Ca(OH)2', c: 2 });
ok(q.answerText === 'Ca 2, O 4, H 4', 'count: 2Ca(OH)2 is Ca 2, O 4, H 4');
r = q.check('2,2,2'); ok(!r.correct && /bracket/.test(r.feedback), 'count: 2,2,2 for 2Ca(OH)2 names the bracket');
r = q.check('1,2,2'); ok(!r.correct && /big 2/.test(r.feedback), 'count: 1,2,2 for 2Ca(OH)2 names the big number');
ok(/1 × 2 = 2.*then 2 × 2 = 4/.test(strip(L.stepHtml(q.steps[3]))), 'count: O line reads 1 × 2 = 2, then 2 × 2 = 4');
q = SK.make({ t: 'count', f: 'C2H5OH', c: 1 });
ok(q.answerText === 'C 2, H 6, O 1' && /5 \+ 1 = 6/.test(strip(L.stepHtml(q.steps[3]))), 'count: C2H5OH has H 5 + 1 = 6');
q = SK.make({ t: 'miss', x: find('Al + O2 = Al2O3'), j: 1 });
ok(SUBS(strip(q.html.replace(/<span class="wsb-b"[^>]*><\/span>/g, '☐'))) === '4Al + ☐O2 → 2Al2O3' && q.check('3').correct && !q.check('2').correct, 'miss: 4Al + ?O2 → 2Al2O3 is 3');
ok(/6 ÷ 2 = 3/.test(strip(q.steps.map(L.stepHtml).join(' '))), 'miss: worked line 6 ÷ 2 = 3');
q = SK.make({ t: 'word', x: find('C3H8 + O2 = CO2 + H2O') });
ok(strip(q.html).startsWith('propane + oxygen → carbon dioxide + water') && q.answerText === 'C3H8 + 5O2 → 3CO2 + 4H2O', 'word: propane');
for (let i = 0, seedR = 4242; i < 3000; i++) {                 // fuzz: never throws, always answers
  const chars = '0123456789, -a.'; let s = '';
  for (let j = 0; j < 1 + (i % 9); j++) { seedR = (seedR * 1103515245 + 12345) % 2147483648; s += chars[seedR % chars.length]; }
  for (const qq of [q, SK.make({ t: 'count', f: 'Al2(SO4)3', c: 3 }), SK.make({ t: 'miss', x: find('KClO3 = KCl + O2'), j: 2 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 5. small, private, offline ────────────────────────────────────────────
const src = fs.readFileSync(path.join(DIR, 'balancing-equations.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: balancing-equations.js is ${bytes} bytes (budget 20 KB: a third of it is the list of real reactions and their names)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-balancing-equations: ${U.ALL.length} real reactions balanced and minimal; ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions checked; skill file ${bytes} bytes`);
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
