// Two-way tables and Venn diagrams generator: every answer recomputed, every level, the drawn tables and Venn
// diagrams, the worked steps, the answer checker. Verified INDEPENDENTLY of the skill and of the engine: the printed
// question ("The table reads: Grade 6: Art 5, Chess A, total 20; ...", "In a group of 30 students, 18 play football,
// 12 play tennis and 5 play both. ...", "Given that the student is in Grade 7, what is the probability that they
// chose pasta?") is read here; the table's gaps are filled here, the Venn regions worked out here and every
// probability made with integer fractions here. The printed answer must match a value formatted here (a whole
// number, or a fraction in its simplest form). Every cell of each drawn table and every number in each drawn Venn
// diagram is read back from the HTML, and the cells or regions coloured in the worked solution are checked.
// Run: node tests/worksheets-two-way-tables.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'two-way-tables.js'));
const SK = L.skills['two-way-tables'];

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
function Q(n, d = 1) { const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qe = (a, b) => a.n === b.n && a.d === b.d;
const frac = v => v.n + (v.d > 1 ? '/' + v.d : '');
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const sum = a => a.reduce((x, y) => x + y, 0);
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// the words for each row and column header, written out here: [noun, "is in", "are in"] and [singular, plural]
const ROWS = {};
for (const a of [6, 7, 8, 9]) ROWS['Grade ' + a] = [`Grade ${a} students`, `is in Grade ${a}`, `are in Grade ${a}`];
for (const k of ['8A', '8B']) ROWS['Class ' + k] = [`students in ${k}`, `is in ${k}`, `are in ${k}`];
const COLS = {
  Art: ['chose art club'], Chess: ['chose chess club'], Drama: ['chose drama club'], Coding: ['chose coding club'],
  Pasta: ['chose pasta'], Salad: ['chose salad'], Soup: ['chose soup'], Curry: ['chose curry'],
  Walk: ['walks to school', 'walk to school'], Bus: ['comes by bus', 'come by bus'], Car: ['comes by car', 'come by car'], Bike: ['cycles to school', 'cycle to school'],
  Pet: ['has a pet', 'have a pet'], 'No pet': ['does not have a pet', 'do not have a pet'],
  Football: ['chose football'], Basketball: ['chose basketball'], Swimming: ['chose swimming'], Tennis: ['chose tennis'],
  Plays: ['plays an instrument', 'play an instrument'], 'Does not play': ['does not play an instrument', 'do not play an instrument']
};
const cs = h => COLS[h][0], cp = h => COLS[h][1] || COLS[h][0];
const VENN = [['play', 'plays', 'football', 'tennis'], ['have', 'has', 'a cat', 'a dog'], ['study', 'studies', 'French', 'Spanish'], ['play', 'plays', 'the piano', 'the guitar'], ['like', 'likes', 'apples', 'bananas'], ['go to', 'goes to', 'chess club', 'drama club']];
const hd = s => { s = s.replace(/^(a|the) /, ''); return s[0].toUpperCase() + s.slice(1); };

// "The table reads: Grade 6: Art 5, Chess A, total 20; Grade 7: ...; Total: ..." -> {rows, cols, T (strings)}
function readTable(t) {
  const m = t.match(/The table reads: (.+?)\.(?: |$)/); if (!m) return null;
  const parts = m[1].split('; ').map(p => { const k = p.match(/^(.+?): (.+)$/); return [k[1], k[2].split(', ').map(x => { const y = x.match(/^(.+) (\w+)$/); return [y[1], y[2]]; })]; });
  ok(parts.length === 3 && parts[2][0] === 'Total', 'table: not two rows and a Total row: ' + t);
  const cols = parts[0][1].map(x => x[0]).slice(0, -1);
  parts.forEach(p => ok(p[1].map(x => x[0]).join() === cols.concat('total').join(), 'table: the columns differ between rows: ' + t));
  return { rows: parts.slice(0, 2).map(p => p[0]), cols, T: parts.map(p => p[1].map(x => x[1])) };
}
// fill gaps (letters) of a 3 × (C + 1) table here: returns {G (numbers), round: {letter: first round it can be found}}
function fillHere(T) {
  const R = 3, C = T[0].length - 1, G = T.map(r => r.map(x => (/^\d+$/.test(x) ? +x : null))), round = {};
  const lns = [];
  for (let r = 0; r < R; r++) lns.push([[...Array(C).keys()].map(c => [r, c]), [r, C]]);
  for (let c = 0; c <= C; c++) lns.push([[[0, c], [1, c]], [2, c]]);
  for (let n = 1; n < 10; n++) {
    const found = [];
    for (const [ps, tk] of lns) {
      const cells = ps.concat([tk]), miss = cells.filter(([r, c]) => G[r][c] === null);
      if (miss.length !== 1) continue;
      const [r, c] = miss[0], tot = G[tk[0]][tk[1]];
      const v = r === tk[0] && c === tk[1] ? sum(ps.map(([a, b]) => G[a][b])) : tot - sum(ps.filter(([a, b]) => G[a][b] !== null).map(([a, b]) => G[a][b]));
      found.push([r, c, v]);
    }
    if (!found.length) break;
    for (const [r, c, v] of found) { if (G[r][c] === null) { G[r][c] = v; round[T[r][c]] = n; } else ok(G[r][c] === v, 'fill: two lines disagree'); }
  }
  return { G, round };
}
function checkSums(G, tag) {
  const C = G[0].length - 1;
  for (let r = 0; r < 3; r++) ok(G[r].every(x => Number.isInteger(x) && x >= 1) && sum(G[r].slice(0, C)) === G[r][C], `sums: row ${r} does not add up: ${tag}`);
  for (let c = 0; c <= C; c++) ok(G[0][c] + G[1][c] === G[2][c], `sums: column ${c} does not add up: ${tag}`);
}
// the drawn table: rows of {t, cls}
function tabRead(h) {
  const m = h.match(/<span class="wtw-tab" style="--c:(\d+)" aria-hidden="true">(.*?)<\/span>/); if (!m) return null;
  const c = +m[1], cells = [...m[2].matchAll(/<(b|i)(?: class="([^"]*)")?>([^<]*)<\/\1>/g)].map(x => ({ tag: x[1], cls: x[2] || '', t: x[3] }));
  const out = [];
  for (let i = c; i < cells.length; i += c) out.push(cells.slice(i + 1, i + c));
  return { c, head: cells.slice(1, c).map(x => x.t), rowsH: [0, 1, 2].map(i => cells[c * (i + 1)] && cells[c * (i + 1)].t), out };
}
// the drawn Venn diagram: {region: {t, hl}}, labels
function vennRead(h) {
  const m = h.match(/<svg class="wtw-venn"[^>]*>(.*?)<\/svg>/); if (!m) return null;
  const o = { lab: [...m[1].matchAll(/<text class="wtw-l[ab]"[^>]*>([^<]+)<\/text>/g)].map(x => x[1]) };
  for (const x of m[1].matchAll(/<g class="wtw-n wtw-v(\w)( wtw-hl)?"><circle[^>]*\/><text[^>]*>([^<]*)<\/text><\/g>/g)) o[x[1]] = { t: x[3], hl: !!x[2] };
  return o;
}
const REG = { a: 'a', b: 'b', i: 'i', n: 'n', A: 'ai', B: 'bi', N: 'aibn', ab: 'ab', or: 'aib', nA: 'bn', nB: 'an' };
function vennPhrases(c) {   // plural (How many students ...) and singular (the student ...) phrase -> region key
  const [u, us, a, b] = c, P = {}, S = {};
  for (const [vb, no, D] of [[u, 'do not ' + u, P], [us, 'does not ' + u, S]]) {
    Object.assign(D, { [`${vb} ${a} but not ${b}`]: 'a', [`${vb} ${b} but not ${a}`]: 'b', [`${vb} both ${a} and ${b}`]: 'i', [`${vb} neither ${a} nor ${b}`]: 'n',
      [`${vb} exactly one of ${a} and ${b}`]: 'ab', [`${vb} ${a}`]: 'A', [`${vb} ${b}`]: 'B', [`${no} ${a}`]: 'nA', [`${no} ${b}`]: 'nB', [`${vb} ${a} or ${b} or both`]: 'or' });
  }
  P['are in the group altogether'] = 'N';
  return { P, S };
}
const cnt = (V, k) => sum(REG[k].split('').map(x => V[x]));

// read a printed question: {kind, int | want, ...}
function readQ(t) {
  let m;
  if ((m = t.match(/^(.+?) The two-way table shows the results(, with some numbers missing)?\.( One of these students is chosen at random\.)? (The table reads: .+?\.) (.+)$/))) {
    const tb = readTable(m[4]), ask = m[5], C = tb.cols.length;
    ok(C >= 2 && C <= 3 && tb.rows.every(r => ROWS[r]) && tb.cols.every(c => COLS[c]), 'table: unknown headers: ' + t);
    if (m[2]) {   // gaps
      const k = ask.match(/^What number goes in box ([ABC])\?$/); if (!k) throw new Error('gap ask ' + ask);
      const letters = tb.T.flat().filter(x => /^[ABC]$/.test(x));
      ok(letters.join('') === 'ABC'.slice(0, letters.length), 'gaps: the boxes are not A, B, C in reading order: ' + t);
      const F = fillHere(tb.T); checkSums(F.G, t);
      const at = tb.T.map(r => r.indexOf(k[1])).findIndex(x => x >= 0), cc = tb.T[at].indexOf(k[1]);
      return { kind: 'gap', tb, G: F.G, letters, round: F.round, box: k[1], key: [at, cc], int: F.G[at][cc] };
    }
    const G = tb.T.map(r => r.map(Number)); checkSums(G, t);
    let k;
    if (m[3]) {   // probability
      let r, c, num, den, e;
      const ri = h => tb.rows.findIndex(x => ROWS[x][1] === h || ROWS[x][2] === h), ci = (h, pl) => tb.cols.findIndex(x => (pl ? cp(x) : cs(x)) === h);
      if ((k = ask.match(/^Given that the student (is in .+?), what is the probability that they (.+)\?$/))) { r = ri(k[1]); c = ci(k[2], 1); num = G[r][c]; den = G[r][C]; e = 'cr'; }
      else if ((k = ask.match(/^Given that the student (.+?), what is the probability that they (are in .+)\?$/))) { c = ci(k[1]); r = ri(k[2]); num = G[r][c]; den = G[2][c]; e = 'cc'; }
      else if ((k = ask.match(/^What is the probability that the student (is in [^ ]+(?: \d)?) and (.+)\?$/))) { r = ri(k[1]); c = ci(k[2]); num = G[r][c]; den = G[2][C]; e = 'j'; }
      else if ((k = ask.match(/^What is the probability that the student (is in [^ ]+(?: \d)?)\?$/))) { r = ri(k[1]); num = G[r][C]; den = G[2][C]; e = 'r'; }
      else if ((k = ask.match(/^What is the probability that the student (.+)\?$/))) { c = ci(k[1]); num = G[2][c]; den = G[2][C]; e = 'c'; }
      else throw new Error('table probability ' + ask);
      ok(r !== -1 && c !== -1 && num !== undefined, 'tp: the ask names no row or column: ' + t);
      return { kind: 'tp', tb, G, e, num, den, want: Q(num, den), r, c };
    }
    // read
    let v;
    const rn = h => tb.rows.findIndex(x => ROWS[x][0] === h);
    if (ask === 'How many students are there altogether?') v = G[2][C];
    else if ((k = ask.match(/^How many (.+) are there\?$/)) && rn(k[1]) >= 0) v = G[rn(k[1])][C];
    else if ((k = ask.match(/^How many students (.+)\?$/)) && tb.cols.some(x => cp(x) === k[1])) v = G[2][tb.cols.findIndex(x => cp(x) === k[1])];
    else {
      const hit = []; tb.rows.forEach((x, r) => tb.cols.forEach((y, c) => { if (ask === `How many ${ROWS[x][0]} ${cp(y)}?`) hit.push(G[r][c]); }));
      if (hit.length !== 1) throw new Error('read ask ' + ask); v = hit[0];
    }
    return { kind: 'read', tb, G, int: v };
  }
  if ((m = t.match(/^(Students in .+?\.) ((?:There are \d+ students altogether\. )?(?:\d+ of the .+?\. )+)(How many .+\?)$/))) {   // build
    const rm = m[1].match(/^Students in (Grades|classes) (\w+) and (\w+) /), rows = rm ? [rm[2], rm[3]].map(x => (rm[1] === 'Grades' ? 'Grade ' : 'Class ') + x) : [];
    ok(rows.length === 2, 'build: rows: ' + t);
    const giv = {}, put = (r, c, v) => { ok(giv[r + ',' + c] === undefined, 'build: a fact given twice: ' + t); giv[r + ',' + c] = v; };
    const C = 2; let cols = null;
    for (const s of m[2].trim().split(/(?<=\.) /)) {
      let k;
      if ((k = s.match(/^There are (\d+) students altogether\.$/))) { put(2, 2, +k[1]); continue; }
      if ((k = s.match(/^(\d+) of the students (are in .+)\.$/))) { const r = rows.findIndex(x => ROWS[x][2] === k[2]); ok(r >= 0, 'build: row ' + s); put(r, 2, +k[1]); continue; }
      if ((k = s.match(/^(\d+) of the (.+?) ((?:chose|walk|come|cycle|have|do|play) .+)\.$/)) && rows.some(x => ROWS[x][0] === k[2])) { const r = rows.findIndex(x => ROWS[x][0] === k[2]); const h = Object.keys(COLS).find(x => cp(x) === k[3]); ok(h, 'build: cell ' + s); put(r, '#' + h, +k[1]); continue; }
      if ((k = s.match(/^(\d+) of the students (.+)\.$/))) { cols = cols || []; const h = Object.keys(COLS).find(x => cp(x) === k[2]); if (!cols.includes(h)) cols.push(h); put(2, '#' + h, +k[1]); continue; }
      throw new Error('build sentence ' + s);
    }
    // the two columns, in the order the lead lists them
    const lead = m[1], lm = lead.match(/: (\w+) or (\w+)\.$/);
    const order = /have a pet\.$/.test(lead) ? ['Pet', 'No pet'] : /instrument\.$/.test(lead) ? ['Plays', 'Does not play'] : lm ? [lm[1], lm[2]].map(w => Object.keys(COLS).find(h => h.toLowerCase() === w)) : [];
    ok(order.length === C, 'build: the lead does not list two choices: ' + t);
    const T = [0, 1, 2].map(r => [0, 1, 2].map(c => { const v = c < 2 ? giv[r + ',#' + order[c]] : giv[r + ',2']; return v === undefined ? 'X' + r + c : String(v); }));
    ok(Object.keys(giv).length === 4, 'build: not four facts: ' + t);
    const F = fillHere(T); checkSums(F.G, t);
    const ask = m[3]; let v, k;
    rows.forEach((x, r) => order.forEach((y, c) => { if (ask === `How many ${ROWS[x][0]} ${cp(y)}?`) { v = F.G[r][c]; ok(T[r][c][0] === 'X', 'build: the asked cell was given: ' + t); } }));
    if (v === undefined) throw new Error('build ask ' + ask);
    return { kind: 'build', int: v, G: F.G, cols: order, rows };
  }
  if ((m = t.match(/^In a group of (\d+) students, (\d+) (.+?), (\d+) (.+?) and (\d+) (.+?) (both|neither)\. (.+)$/))) {
    const c = VENN.find(x => m[3] === x[0] + ' ' + x[2] && m[5] === x[0] + ' ' + x[3]); if (!c) throw new Error('venn context ' + t);
    ok(m[7] === (m[8] === 'neither' && m[6] === '1' ? c[1] : c[0]), 'grammar: the verb with ' + m[6] + ': ' + t);
    const N = +m[1], A = +m[2], B = +m[4], x = +m[6], V = {};
    if (m[8] === 'both') { V.i = x; } else { V.i = A + B - (N - x); }
    V.a = A - V.i; V.b = B - V.i; V.n = N - V.a - V.b - V.i;
    ok(['a', 'b', 'i'].every(k => V[k] >= 1) && V.n >= 0, 'venn: impossible numbers: ' + t);
    const ask = m[9], ph = vennPhrases(c); let k;
    if ((k = ask.match(/^How many students (.+)\?$/))) { const key = ph.P[k[1]]; if (!key) throw new Error('venn ask ' + ask); return { kind: m[8] === 'both' ? 'vfill' : 'vboth', c, V, key, int: cnt(V, key) }; }
    return vennProb(ask.replace(/^One student is chosen at random\. /, ''), c, V, ph, 'vpw');
  }
  if ((m = t.match(/^The Venn diagram shows a group of students\.( One student is chosen at random\.)? The Venn diagram shows: (\w+(?: \w+)?) only (\d+), both (\d+), (\w+(?: \w+)?) only (\d+), neither (\d+)\. (.+)$/))) {
    const c = VENN.find(x => hd(x[2]) === m[2] && hd(x[3]) === m[5]); if (!c) throw new Error('venn context ' + t);
    const V = { a: +m[3], i: +m[4], b: +m[6], n: +m[7] }, ph = vennPhrases(c);
    if (m[1]) return vennProb(m[8], c, V, ph, 'vp');
    const k = m[8].match(/^How many students (.+)\?$/), key = k && ph.P[k[1]]; if (!key) throw new Error('venn ask ' + m[8]);
    return { kind: 'vread', c, V, key, int: cnt(V, key) };
  }
  throw new Error('unknown question ' + t);
}
function vennProb(ask, c, V, ph, kind) {
  const [u, us, a, b] = c; let k, num, den;
  if (ask === `Given that the student ${us} ${a}, what is the probability that they also ${u} ${b}?`) { num = V.i; den = V.a + V.i; }
  else if (ask === `Given that the student ${us} ${b}, what is the probability that they also ${u} ${a}?`) { num = V.i; den = V.b + V.i; }
  else if (ask === `Given that the student does not ${u} ${a}, what is the probability that they ${u} ${b}?`) { num = V.b; den = V.b + V.n; }
  else if ((k = ask.match(/^What is the probability that the student (.+)\?$/)) && ph.S[k[1]]) { num = cnt(V, ph.S[k[1]]); den = cnt(V, 'N'); }
  else throw new Error('venn probability ' + ask);
  return { kind, c, V, num, den, want: Q(num, den), cond: /^Given/.test(ask) };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, drawn: 0 };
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
        const want = P.int !== undefined ? String(P.int) : frac(P.want);
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(!/NaN|undefined|null|-0\b|Infinity/.test(q.text + q.answerText + q.html + q.steps.map(x => L.stepHtml(x)).join('')), `nice: NaN, undefined or -0 printed: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText && !/<b[ >]/.test(q.answerHtml), `html: the answer html: ${tag}`);
        if (P.int !== undefined) ok(Number.isInteger(P.int) && P.int >= 0 && P.int < 1000, `int: not a sensible count: ${tag}`);
        if (P.want) ok(P.want.n > 0 && P.want.n < P.want.d, `range: a probability of 0 or 1 or more: ${tag}`);
        const H = q.html, all = q.steps.map(x => L.stepHtml(x)).join(' ');
        ok(strip(H).endsWith('Answer'), `html: the answer line is missing: ${tag}`);
        const last = strip(q.steps.map(x => L.stepHtml(x)).pop());
        ok(last.endsWith(' = ' + q.answerText), `steps: the last line (${last}) does not end with the answer: ${tag}`);
        // drawn tables
        if (P.tb) {
          const D = tabRead(H), C = P.tb.cols.length;
          ok(D && D.c === C + 2 && D.head.join() === P.tb.cols.concat('Total').join() && D.rowsH.join() === P.tb.rows.concat('Total').join(), `draw: the table headers differ: ${tag}`);
          if (D) D.out.forEach((rw, r) => rw.forEach((cell, c) => ok(cell.t === P.tb.T[r][c] && /wtw-gap/.test(cell.cls) === /^[ABC]$/.test(cell.t), `draw: cell ${r},${c} shows ${cell.t}, not ${P.tb.T[r][c]}: ${tag}`)));
          const S2 = tabRead(all.slice(all.lastIndexOf('wtw-tab') - 13));
          ok(S2 && S2.out.every((rw, r) => rw.every((cell, c) => +cell.t === P.G[r][c])), `draw: the solution table is not the completed table: ${tag}`);
          if (S2) {
            const hl = []; S2.out.forEach((rw, r) => rw.forEach((cell, c) => { if (/wtw-hl/.test(cell.cls)) hl.push([r, c, +cell.t]); }));
            ok(hl.length === 1, `draw: ${hl.length} cells coloured in the solution: ${tag}`);
            if (P.kind === 'tp') {
              const dn = []; S2.out.forEach((rw, r) => rw.forEach((cell, c) => { if (/wtw-dn/.test(cell.cls)) dn.push(+cell.t); }));
              ok(hl[0] && hl[0][2] === P.num && dn.length === 1 && dn[0] === P.den, `draw: the solution colours ${hl[0] && hl[0][2]} over ${dn}, not ${P.num} over ${P.den}: ${tag}`);
            } else ok(hl[0] && hl[0][2] === P.int, `draw: the coloured cell is not the answer: ${tag}`);
          }
          st.drawn++;
        }
        if (P.kind === 'gap') {
          ok(P.letters.every(x => P.round[x]), `gaps: a box cannot be filled: ${tag}`);
          if (level === 'bronze') ok(P.letters.length >= 2 && P.letters.length <= 3 && P.letters.every(x => P.round[x] === 1), `gaps: bronze needs a second step: ${tag}`);
          else ok(P.letters.length === 3 && P.round[P.box] >= 2, `gaps: gold box ${P.box} can be found in one step: ${tag}`);
          P.letters.forEach(x => { const r = P.tb.T.findIndex(rw => rw.includes(x)), c = P.tb.T[r].indexOf(x); ok(all.includes(`${x} = `) && new RegExp(x + ' = [^<]* = <b>' + P.G[r][c] + '</b>').test(all), `steps: box ${x} is not worked out to ${P.G[r][c]}: ${tag}`); });
        }
        if (P.kind === 'build') {
          const D = tabRead(H);
          ok(D && D.out.flat().filter(x => x.t === '?').length === 1 && D.out.flat().filter(x => /wtw-gap/.test(x.cls)).length === 5 && D.head.join() === P.cols.concat('Total').join(), `draw: the empty table to fill: ${tag}`);
          const S2 = tabRead(all.slice(all.lastIndexOf('wtw-tab') - 13));
          ok(S2 && S2.out.every((rw, r) => rw.every((cell, c) => +cell.t === P.G[r][c])), `draw: the solution table is not the completed table: ${tag}`);
          st.drawn++;
        }
        // drawn Venn diagrams
        if (P.V) {
          const D = vennRead(H), S2 = vennRead(all.slice(all.lastIndexOf('<svg class="wtw-venn"')));
          ok(D && D.lab.join() === [hd(P.c[2]), hd(P.c[3])].join(), `venn: labels: ${tag}`);
          if (P.kind === 'vread' || P.kind === 'vp') ok(D && 'aibn'.split('').every(k => D[k] && +D[k].t === P.V[k] && !D[k].hl), `venn: the drawn numbers differ: ${tag}`);
          else ok(D && 'aibn'.split('').every(k => !D[k] || D[k].t === '?') && (P.kind === 'vpw' || (P.kind === 'vboth' ? D.i && D.i.t === '?' : P.key === 'ab' || (D[P.key] && D[P.key].t === '?'))), `venn: the empty diagram: ${tag}`);
          ok(S2 && 'aibn'.split('').every(k => S2[k] && +S2[k].t === P.V[k]), `venn: the solution diagram is not filled: ${tag}`);
          const hlk = S2 ? 'aibn'.split('').filter(k => S2[k].hl).join('') : '';
          const wantHl = P.key ? (P.kind === 'vboth' ? 'i' : REG[P.key]) : null;
          if (wantHl) ok(hlk === 'aibn'.split('').filter(k => wantHl.includes(k)).join(''), `venn: the solution rings ${hlk}, not ${wantHl}: ${tag}`);
          else ok(S2 && sum(hlk.split('').map(k => P.V[k])) === P.num, `venn: the ringed regions do not add up to ${P.num}: ${tag}`);
          st.drawn++;
        }
        // accepted forms
        const forms = [q.answerText, ' ' + q.answerText + ' ', 'P = ' + q.answerText];
        if (P.int !== undefined) forms.push(P.int + ' students');
        else { forms.push(`${P.want.n} out of ${P.want.d}`); }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        if (P.want) {
          if (P.want.n * 2 < 1000) { const r = q.check(`${P.want.n * 2}/${P.want.d * 2}`); ok(!r.correct && r.kind === 'simplify', `simplify: an unsimplified fraction marked ${r.kind}: ${tag}`); }
          if (P.den !== P.want.d) { const r = q.check(`${P.num}/${P.den}`); ok(!r.correct && r.kind === 'simplify', `simplify: ${P.num}/${P.den} not sent back to simplify: ${tag}`); }
          const dv = (P.want.n / P.want.d).toFixed(4); const r = q.check(dv); ok(!r.correct && r.kind === 'form', `form: the decimal ${dv} marked ${r.kind}: ${tag}`);
          const wrongs = [Q(P.want.n + 1, P.want.d), Q(P.want.d, P.want.n), Q(P.num, P.den + 1)].filter(w => !qe(w, P.want));
          for (const w of wrongs) { const r2 = q.check(frac(w)); ok(!r2.correct && r2.feedback.length > 15, `reject: "${frac(w)}" accepted or no hint: ${tag}`); }
          if (P.num > 1) { const r2 = q.check(String(P.num)); ok(!r2.correct && /how many fit|more than 1|Upside/.test(r2.feedback), `hint: the count ${P.num} alone: ${tag}`); }
          if (P.cond || P.e === 'cr' || P.e === 'cc') { const all2 = P.G ? P.G[2][P.G[0].length - 1] : cnt(P.V, 'N'); if (!qe(Q(P.num, all2), P.want)) { const r2 = q.check(frac(Q(P.num, all2))); ok(!r2.correct && /given that/i.test(r2.feedback), `hint: out of everyone for a "given that": ${tag}`); } }
        } else {
          for (const x of [P.int + 1, P.int - 1, P.int + 10]) if (x >= 0) { const r = q.check(String(x)); ok(!r.correct && r.feedback.length > 15, `reject: "${x}" accepted: ${tag}`); }
        }
        // level rules
        if (level === 'bronze') ok(['gap', 'read'].includes(P.kind), `bronze: tables only: ${tag}`);
        else if (level === 'silver') ok(['build', 'vfill', 'vboth', 'vread'].includes(P.kind), `silver: build, Venn: ${tag}`);
        else ok(['tp', 'vp', 'vpw', 'gap'].includes(P.kind), `gold: probabilities and two-step tables: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['gap', 'read'].every(k => share('bronze', k) > 0.3), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['build', 'vfill', 'vboth', 'vread'].every(k => share('silver', k) > 0.05), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['tp', 'vp', 'vpw', 'gap'].every(k => share('gold', k) > 0.05), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);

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

// ── 3. the page's worked examples and the classic mistakes ──
const mk = z => SK.make(JSON.parse(JSON.stringify(z)));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
// Example 1: lunch by grade, Pasta 12 / 8, Salad 9 / 11, Soup 4 / 6
const lunch = { x: 1, ci: [0, 1, 2], M: [[12, 9, 4], [8, 11, 6]] };
q = mk({ k: 'read', t: lunch, ask: [1, 1] });
ok(/Grade 7: Pasta 12, Salad 9, Soup 4, total 25; Grade 8: Pasta 8, Salad 11, Soup 6, total 25; Total: Pasta 20, Salad 20, Soup 10, total 50\. How many Grade 8 students chose salad\?$/.test(q.text) && q.answerText === '11', 'example 1: read 11');
hint(q, '25', /total/, 'the row total');
q = mk({ k: 'fill', t: lunch, gap: [[0, 3], [1, 0], [2, 2]], q: 1 });
ok(/Grade 7: Pasta 12, Salad 9, Soup 4, total A; Grade 8: Pasta B, Salad 11, Soup 6, total 25; Total: Pasta 20, Salad 20, Soup C, total 50\. What number goes in box B\?$/.test(q.text) && q.answerText === '8', 'example 1: box B = 8');
ok(mk({ k: 'fill', t: lunch, gap: [[0, 3], [1, 0], [2, 2]], q: 0 }).answerText === '25' && mk({ k: 'fill', t: lunch, gap: [[0, 3], [1, 0], [2, 2]], q: 2 }).answerText === '10', 'example 1: A = 25, C = 10');
// Example 2: pets, build
q = mk({ k: 'build', t: { x: 3, ci: [0, 1], M: [[18, 10], [14, 18]] }, gap: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], ask: [1, 1] });
ok(q.text === 'Students in Grades 6 and 7 were asked whether they have a pet. There are 60 students altogether. 28 of the students are in Grade 6. 32 of the students have a pet. 18 of the Grade 6 students have a pet. How many Grade 7 students do not have a pet?' && q.answerText === '18', 'example 2: build 18 ' + q.text);
// Example 2: Venn
q = mk({ k: 'vfill', v: { x: 0, a: 13, b: 7, i: 5, n: 5 }, ask: 'n' });
ok(q.text === 'In a group of 30 students, 18 play football, 12 play tennis and 5 play both. How many students play neither football nor tennis?' && q.answerText === '5', 'example 2: neither 5');
hint(q, '0', /taken away twice/, '30 − 18 − 12'); hint(q, '3', /middle/, 'a guess');
q = mk({ k: 'vfill', v: { x: 0, a: 13, b: 7, i: 5, n: 5 }, ask: 'a' }); ok(q.answerText === '13', 'example 2: football only 13'); hint(q, '18', /overlap/, 'all of football');
q = mk({ k: 'vboth', v: { x: 0, a: 13, b: 7, i: 5, n: 5 } });
ok(q.text === 'In a group of 30 students, 18 play football, 12 play tennis and 5 play neither. How many students play both football and tennis?' && q.answerText === '5', 'example 2: both 5');
hint(q, '25', /inside a circle/, 'in a circle'); hint(q, '30', /twice/, 'the two totals');
q = mk({ k: 'vboth', v: { x: 0, a: 13, b: 7, i: 5, n: 1 } }); ok(/and 1 plays neither\./.test(q.text), 'grammar: 1 plays neither');
// Example 3: probabilities
q = mk({ k: 'tp', t: lunch, r: 1, c: 0, e: 'cr' });
ok(/Given that the student is in Grade 8, what is the probability that they chose pasta\?$/.test(q.text) && q.answerText === '8/25', 'example 3: P(pasta | Grade 8) = 8/25');
hint(q, '8/50', /given that/i, 'out of everyone'); hint(q, '2/5', /given that/i, 'out of the pasta column'); hint(q, '8', /how many fit/, 'the count');
r = q.check('0.32'); ok(!r.correct && r.kind === 'form', 'form: 0.32 for 8/25');
q = mk({ k: 'tp', t: lunch, r: 1, c: 0, e: 'cc' }); ok(/Given that the student chose pasta, what is the probability that they are in Grade 8\?$/.test(q.text) && q.answerText === '2/5', 'example 3: P(Grade 8 | pasta) = 8/20 = 2/5');
r = q.check('8/20'); ok(!r.correct && r.kind === 'simplify', 'simplify: 8/20');
q = mk({ k: 'tp', t: lunch, r: 1, c: 0, e: 'j' }); ok(q.answerText === '4/25', 'example 3: P(Grade 8 and pasta) = 8/50 = 4/25');
q = mk({ k: 'vp', v: { x: 0, a: 13, b: 7, i: 5, n: 5 }, e: 'ia', w: false });
ok(/Given that the student plays football, what is the probability that they also play tennis\?$/.test(q.text) && q.answerText === '5/18', 'example 3: P(tennis | football) = 5/18');
hint(q, '1/6', /given that/i, 'out of everyone'); hint(q, '5/12', /given that/i, 'the other circle');
q = mk({ k: 'vp', v: { x: 0, a: 13, b: 7, i: 5, n: 5 }, e: 'n', w: false }); ok(q.answerText === '1/6', 'example 3: P(neither) = 5/30 = 1/6');
q = mk({ k: 'vp', v: { x: 0, a: 13, b: 7, i: 5, n: 5 }, e: 'or', w: true }); ok(q.answerText === '5/6', 'example 3: P(football or tennis or both) = 25/30 = 5/6'); hint(q, '1', /never more than 1|twice/, '30/30');
q = mk({ k: 'three', t: lunch, gap: [[0, 0], [0, 3], [2, 0]], q: 0 });
r = q.steps.map(x => strip(L.stepHtml(x))).join(' | ');
ok(q.answerText === '12' && /Grade 7: Pasta A, Salad 9, Soup 4, total B;.*Total: Pasta C,/.test(q.text) && /C = 50 − 20 − 10 = 20 \| .*B = 50 − 25 = 25 \| .*A = 25 − 9 − 4 = 12/.test(r), 'example 3: two steps, C = 20, B = 25, then A = 25 − 9 − 4 = 12: ' + r);
for (const bad of ['', 'abc', '1/0', '3//4', '--1', '5:12', '-3']) { r = mk({ k: 'tp', t: lunch, r: 1, c: 0, e: 'cr' }).check(bad); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `parse: "${bad}" gets a friendly message`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789./%: -outfPr()=lsk'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [mk({ k: 'tp', t: lunch, r: 0, c: 1, e: 'j' }), mk({ k: 'read', t: lunch, ask: [2, 3] }), mk({ k: 'vread', v: { x: 2, a: 3, b: 4, i: 5, n: 0 }, ask: 'N' })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'two-way-tables.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: two-way-tables.js is ${bytes} bytes (budget 20 KB: it draws tables and Venn diagrams)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function', ' id="'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-two-way-tables: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.drawn + stats.silver.drawn + stats.gold.drawn} tables and Venn diagrams read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
