// Ratio generator: every answer recomputed, every level, the bar models, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("Simplify 12 : 18", "Simplify 40 cm : 2 m", "3 : 5 = 12 : ?",
// "Share 40 in the ratio 3 : 5", "Amy and Ben share some sweets in the ratio 7 : 4. Amy gets 15 more than Ben. …",
// "The ratio of boys to girls … is 2 : 3. There are 12 boys. …", the ratio table) is read here, the answer is worked out
// here with integer arithmetic (and exact fractions for decimal ratios), and the printed answer text is compared with
// it. The worked solution's bar model is read back: one block per part, every block the same value, the right total.
// Run: node tests/worksheets-ratio.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'ratio.js'));
const SK = L.skills.ratio;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
const G = a => a.reduce((t, x) => g(t, x), 0);
const simplest = a => { const k = G(a); return a.map(x => x / k); };
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const UNITS = { cm: ['m', 100], g: ['kg', 1000], minutes: ['hours', 60], ml: ['litres', 1000], mm: ['cm', 10], seconds: ['minutes', 60] };
const amt = s => +String(s).replace(/^[£$€]/, '');
const cur = s => (String(s).match(/^[£$€]/) || [''])[0];
const money = (v, u) => u + (v % 1 ? v.toFixed(2) : v);
let seedR = 97531;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// read a printed question; returns {kind, r (the ratio as printed), want (numbers), at ('r'|'n'|'l'), u}
function readQ(t) {
  let m;
  if ((m = t.match(/^Simplify (\d+) (\w+) : (\d+) (\w+)$/))) {
    const [, a, ua, b, ub] = m, U = UNITS[ua];
    if (!U || !(ub === U[0] || ub + 's' === U[0])) throw new Error('units ' + ua + ' ' + ub);
    return { kind: 'units', parts: [+a, +b * U[1]], want: simplest([+a, +b * U[1]]), at: 'r' };
  }
  if ((m = t.match(/^Simplify ([\d.]+(?: : [\d.]+)+)$/))) {
    const raw = m[1].split(' : '), dp = Math.max(...raw.map(x => (x.split('.')[1] || '').length)), k = 10 ** dp;
    const ints = raw.map(x => Math.round(+x * k));
    ints.forEach((x, i) => { if (x / k !== +raw[i]) throw new Error('decimal ' + raw[i]); });
    return { kind: dp ? 'dec' : 'simp', parts: ints, want: simplest(ints), at: 'r' };
  }
  if ((m = t.match(/^(\d+) : (\d+) = (\d+|\?) : (\d+|\?)$/))) {
    const [a, b, c, d] = m.slice(1);
    const want = c === '?' ? +d * +a / +b : +c * +b / +a;
    return { kind: 'eq', r: [+a, +b], want: [want], at: 'n', scale: c === '?' ? +d / +b : +c / +a };
  }
  if ((m = t.match(/^Share (\S+) in the ratio (\d+(?: : \d+)+)$/))) {
    const r = m[2].split(' : ').map(Number), T = amt(m[1]), n = r.reduce((a, b) => a + b);
    return { kind: 'share', r, T, u: cur(m[1]), want: r.map(x => T * x / n), at: 'l', names: r.map((x, i) => 'ABC'[i]) };
  }
  if ((m = t.match(/^(.+) share (\S+)(?: sweets)? in the ratio (\d+(?: : \d+)+)\. How (?:much|many sweets) does (each|\w+) get\?$/))) {
    const names = m[1].split(/, | and /), r = m[3].split(' : ').map(Number), T = amt(m[2]), n = r.reduce((a, b) => a + b), sh = r.map(x => T * x / n);
    if (names.length !== r.length) throw new Error('names');
    return m[4] === 'each' ? { kind: 'share', r, T, u: cur(m[2]), want: sh, at: 'l', names } : { kind: 'share1', r, T, u: cur(m[2]), want: [sh[names.indexOf(m[4])]], at: 'n', names, who: names.indexOf(m[4]) };
  }
  if ((m = t.match(/^The ratio of (.+) to (.+) in .+ is (\d+) : (\d+)\. There are (\d+) \1\. How many (.+) are there(?: altogether)?\?$/))) {
    const a = +m[3], b = +m[4], N = +m[5], one = N / a, tot = /altogether/.test(t);
    return { kind: tot ? 'oneT' : 'one', r: [a, b], want: [tot ? one * (a + b) : one * b], at: 'n', one };
  }
  if ((m = t.match(/^(\w+) and (\w+) share some (sweets|money) in the ratio (\d+) : (\d+)\. \1 gets (\S+) more than \2\. (.+)$/))) {
    const a = +m[4], b = +m[5], D = amt(m[6]), one = D / (a - b), tot = /altogether/.test(m[7]);
    if (!(tot || m[7].includes(m[2]))) throw new Error('who');
    return { kind: tot ? 'diffT' : 'diff', r: [a, b], u: cur(m[6]), want: [tot ? one * (a + b) : one * b], at: 'n', one, D };
  }
  if ((m = t.match(/^Ratio table: (.+?) (\d+), (\d+), \? and (.+?) (\d+), \?, (\d+)\. Find the missing numbers\.$/))) {
    const [a1, a2, b1, b3] = [+m[2], +m[3], +m[5], +m[6]];
    return { kind: 'tab', r: [a1, b1], want: [b1 * a2 / a1, a1 * b3 / b1], at: 'l', k: [a2 / a1, b3 / b1] };
  }
  throw new Error('unknown question ' + t);
}
const fmtAns = P => P.at === 'r' ? P.want.join(' : ') : P.at === 'n' ? money(P.want[0], P.u || '') :
  P.want.map(x => money(x, P.u || '')).join(' and ').replace(/ and (?=.* and )/g, ', ');

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, three: 0, blocks: 0 };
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
        if ((P.r || P.want).length === 3) st.three++;
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b>: ${tag}`);
        ok(P.want.every(x => Number.isInteger(x) && x > 0 || P.u && Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 && x > 0), `value: answers are positive whole numbers (or money): ${tag}`);
        ok(q.answerText === fmtAns(P), `value: printed ${q.answerText}, computed ${fmtAns(P)}: ${tag}`);
        ok(q.answerHtml.replace(/<[^>]+>/g, '') === q.answerText, `html: the answer html differs from the text (${strip(q.answerHtml)}): ${tag}`);
        if (P.at === 'r') {
          ok(P.kind === 'dec' ? /\./.test(q.text) : P.parts.some((x, i) => x !== P.want[i]), `value: the ratio is already simplified (or has no decimals): ${tag}`);
          ok(P.want.every(x => x <= 12), `value: simplified parts at most 12: ${tag}`);
          if (P.want.length === 2) ok(P.want[0] !== P.want[1], `value: 1 : 1: ${tag}`);
        }
        if (P.kind === 'one' || P.kind === 'oneT' || P.kind === 'diff' || P.kind === 'diffT') ok(Number.isInteger(P.one) && P.one >= 2, `value: one part is a whole number: ${tag}`);
        if (P.kind === 'tab') ok(P.k.every(Number.isInteger) && P.k[0] !== P.k[1], `value: the table multipliers are whole and different: ${tag}`);
        // accepted forms
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.at === 'r') forms.push(P.want.join(':'), P.want.join(' to '), P.want.join(' :'), P.want.join('∶'));
        if (P.at === 'n') forms.push(String(P.want[0]), P.u ? P.u + P.want[0].toFixed(2) : P.want[0] + '.0');
        if (P.at === 'l') {
          forms.push(P.want.join(', '), P.want.join(' and '), P.want.join(':'), P.want.join(' '), P.want.map(x => money(x, P.u || '')).join(', '));
          if (P.names) forms.push(P.names.map((x, i) => x + ': ' + P.want[i]).join(', '), P.names.map((x, i) => x + ' gets ' + money(P.want[i], P.u || '')).join(' and '));
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // not simplified, the wrong order, wrong values
        if (P.at === 'r') {
          const r1 = q.check(P.want.map(x => x * 2).join(' : ')); ok(!r1.correct && r1.kind === 'simplify', `simplify: double the ratio not flagged: ${tag}`);
          const r2 = q.check(P.kind === 'dec' ? q.text.replace('Simplify ', '') : P.parts.join(' : ')); ok(!r2.correct && r2.kind === 'simplify', `simplify: the question's ratio not flagged: ${tag}`);
          const r3 = q.check(P.want.map(x => x / 2).join(' : ')); ok(!r3.correct && r3.kind === 'simplify' || P.want.every(x => x % 2 === 0), `simplify: halves (decimals) not flagged: ${tag}`);
          if (P.want.length === 2) { const r4 = q.check(P.want.slice().reverse().join(' : ')); ok(!r4.correct && /order/.test(r4.feedback), `order: reversed ratio not flagged: ${tag}`); }
          const r5 = q.check(P.want.map((x, i) => i ? x + 1 : x).join(' : ')); ok(!r5.correct && r5.kind === 'wrong' && strip(r5.feedback).length > 20, `reject: a wrong ratio accepted: ${tag}`);
          const r6 = q.check(P.want.join(' ')); ok(!r6.correct && r6.kind === 'parse', `parse: a ratio without a colon is not a friendly message: ${tag}`);
          if (P.kind === 'units') { const r7 = q.check(simplest([P.parts[0], P.parts[1] / UNITS[q.text.match(/\d+ (\w+) :/)[1]][1]]).join(' : ')); ok(!r7.correct && /same units/.test(r7.feedback), `hint: units not matched first: ${tag}`); }
        } else {
          const w = P.want;
          for (const bad of [w.map(x => x + 1), w.map(x => x * 2)]) { const r = q.check(bad.join(' and ')); ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: "${bad}" accepted or no hint: ${tag}`); }
          if (w.length > 1 && new Set(w).size === w.length) { const r = q.check(w.slice().reverse().join(' and ')); ok(!r.correct && /order/.test(r.feedback), `order: reversed shares not flagged: ${tag}`); }
          if (w.length > 1) { const r = q.check(String(w[0])); ok(!r.correct && r.kind === 'parse', `parse: one number for ${w.length} shares: ${tag}`); }
        }
        // worked solution: the bar model (shares and simplifying) read back
        const all = q.steps.map(x => L.stepHtml(x)).join(' ');
        const rows = [...all.matchAll(/<span class="wrt-bl"><span class="wrt-nm">(.*?)<\/span><span class="wrt-bk">(.*?)<\/span><span class="wrt-sum">(.*?)<\/span><\/span>/g)];
        if (P.kind !== 'eq' && P.kind !== 'tab') {
          ok(rows.length >= 2, `steps: no bar model: ${tag}`);
          const parts = P.at === 'r' ? P.want : P.r;
          ok(rows.length === parts.length && rows.every((rw, i) => (rw[2].match(/<i /g) || []).length === parts[i]), `steps: the blocks do not match the ratio ${parts}: ${tag}`);
          const vals = rows.map(rw => [...rw[2].matchAll(/<i [^>]*>(.*?)<\/i>/g)].map(x => strip(x[1])));
          const blockVals = new Set(vals.flat());
          ok(blockVals.size === 1, `steps: the blocks are not all worth the same (${[...blockVals]}): ${tag}`);
          const one = amt([...blockVals][0]);
          if (P.kind === 'share' || P.kind === 'share1') ok(one * P.r.reduce((a, b) => a + b) === P.T, `steps: block value × parts ≠ total: ${tag}`);
          if (P.one) ok(one === P.one, `steps: the block value is not one part: ${tag}`);
          rows.forEach((rw, i) => { const sv = strip(rw[3]).replace(/^= /, ''); ok(Math.abs(amt(sv) - one * (rw[2].match(/<i /g) || []).length) < 1e-9, `steps: row ${i + 1} sum ${sv} ≠ blocks × ${one}: ${tag}`); });
          if (P.kind === 'diff' || P.kind === 'diffT') ok((rows[0][2].match(/wrt-dd/g) || []).length === P.r[0] - P.r[1], `steps: the striped difference is not ${P.r[0] - P.r[1]} blocks: ${tag}`);
          st.blocks += vals.flat().length;
        } else {
          ok(/<span class="wrt-tb">/.test(all), `steps: no ratio table: ${tag}`);
          if (P.kind === 'tab') ok(!/× \d/.test(strip(q.html)), `sheet: the table on the question gives away the multipliers: ${tag}`);
        }
        const fin = strip(q.steps[q.steps.length - 1].html);
        ok(P.at === 'l' ? P.want.every(x => fin.includes(money(x, P.u || ''))) : fin.endsWith(P.at === 'r' ? P.want.join(' : ') : money(P.want[0], P.u || '')), `steps: the last line (${fin}) does not give the answer: ${tag}`);
        // level rules
        if (level === 'bronze') ok(['simp', 'eq', 'share'].includes(P.kind) && (P.r || P.want).length === 2, `bronze: two-part simplify, equivalent, share: ${tag}`);
        else if (level === 'silver') ok(['simp', 'share', 'share1', 'tab', 'one'].includes(P.kind), `silver: kinds: ${tag}`);
        else ok(['units', 'dec', 'diff', 'diffT', 'share', 'share1', 'oneT'].includes(P.kind) && (P.kind.startsWith('share') ? P.r.length === 3 : true), `gold: kinds (three-part shares): ${tag}`);
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['simp', 'eq', 'share'].every(k => pk('bronze', k) > 0.2), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['simp', 'tab', 'one'].every(k => pk('silver', k) > 0.1) && pk('silver', 'share') + pk('silver', 'share1') > 0.2 && stats.silver.three > 0, `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['units', 'dec', 'oneT'].every(k => pk('gold', k) > 0.05) && pk('gold', 'diff') + pk('gold', 'diffT') > 0.15, `gold: mix (${JSON.stringify(stats.gold.kinds)})`);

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
const mk = (z, lv) => SK.make(Object.assign({}, z), lv || 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'simp', r: [2, 3], m: 6 }, 'bronze');
ok(q.text === 'Simplify 12 : 18' && q.answerText === '2 : 3', 'make: 12 : 18 = 2 : 3');
for (const a of ['2:3', '2 : 3', '2 to 3', '2 :3', ' 2∶3 ']) ok(q.check(a).correct, `checker-accept: 2 : 3 accepts "${a}"`);
r = q.check('6 : 9'); ok(!r.correct && r.kind === 'simplify' && /divided by 3/.test(r.feedback), 'checker-simplify: 6 : 9 can be divided by 3');
r = q.check('1.2 : 1.8'); ok(!r.correct && r.kind === 'simplify', 'checker-simplify: decimals');
hint(q, '3 : 2', /order/, 'reversed');
r = q.check('2/3'); ok(!r.correct && r.kind === 'parse' && /colon/.test(r.feedback), 'checker-parse: 2/3 is a fraction, not a ratio');
q = mk({ k: 'share', r: [3, 5], m: 5, n: 0, a: -1, w: 0 }, 'bronze');
ok(q.text === 'Share 40 in the ratio 3 : 5' && q.answerText === '15 and 25', 'make: share 40 in 3 : 5 = 15 and 25');
for (const a of ['15 and 25', '15, 25', '15:25', 'A = 15, B = 25', '15 25']) ok(q.check(a).correct, `checker-accept: 15 and 25 accepts "${a}"`);
hint(q, '25 and 15', /wrong order/, 'reversed');
hint(q, '13.33 and 8', /total number of parts/, '40 ÷ 3 and 40 ÷ 5');
q = mk({ k: 'eq', r: [3, 5], m: 1, j: 0, t: 4 }, 'bronze');
ok(q.text === '3 : 5 = 12 : ?' && q.answerText === '20', 'make: 3 : 5 = 12 : 20');
hint(q, '14', /multiplying, not adding/, 'additive');
q = mk({ k: 'one', r: [2, 3], m: 6, n: 0, t: 0 }, 'silver');
ok(q.text === 'The ratio of boys to girls in a club is 2 : 3. There are 12 boys. How many girls are there?' && q.answerText === '18', 'make: 2 : 3 with 12 boys gives 18 girls');
hint(q, '6', /one part/, 'one part');
hint(q, '30', /total/, 'the total');
hint(q, '13', /multiply, they do not add/, 'additive');
q = mk({ k: 'diff', r: [7, 4], m: 5, n: 0, t: 0 });
ok(q.text === 'Amy and Ben share some sweets in the ratio 7 : 4. Amy gets 15 more than Ben. How many sweets does Ben get?' && q.answerText === '20', 'make: 7 : 4, difference 15, Ben gets 20');
ok(/7 − 4 = 3 parts, worth 15/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: the difference is 3 parts');
hint(q, '35', /Amy’s share/, 'the other share');
hint(q, '5', /one part/, 'one part');
hint(q, '55', /total/, 'the total');
q = mk({ k: 'share', r: [1, 2, 3], m: 20, n: 0, a: -1, w: 1, u: '£', s: 1 });
ok(q.text === 'Amy, Ben and Cara share £120 in the ratio 1 : 2 : 3. How much does each get?' && q.answerText === '£20, £40 and £60', 'make: £120 in 1 : 2 : 3');
for (const a of ['20, 40, 60', '£20, £40 and £60', 'Amy £20, Ben £40, Cara £60', '20:40:60']) ok(q.check(a).correct, `checker-accept: £20, £40 and £60 accepts "${a}"`);
q = mk({ k: 'units', r: [1, 5], m: 40, n: 0 });
ok(q.text === 'Simplify 40 cm : 2 m' && q.answerText === '1 : 5', 'make: 40 cm : 2 m = 1 : 5');
hint(q, '20 : 1', /same units/, '40 : 2');
q = mk({ k: 'dec', r: [3, 5], m: 1, d: 2 });
ok(q.text === 'Simplify 1.5 : 2.5' && q.answerText === '3 : 5', 'make: 1.5 : 2.5 = 3 : 5');
ok(/1.5 × 10 = 15, 2.5 × 10 = 25/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: 1.5 : 2.5 × 10');
r = q.check('15 : 25'); ok(!r.correct && r.kind === 'simplify', 'checker-simplify: 15 : 25');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.: £,/-abtoAB'; let s = ''; const len = 1 + Math.floor(rnd() * 12);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'share', r: [3, 5], m: 5, n: 0, a: -1, w: 0 }, 'bronze'), mk({ k: 'diff', r: [7, 4], m: 5, n: 0, t: 0 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'ratio.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: ratio.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-ratio: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed, ${stats.bronze.blocks + stats.silver.blocks + stats.gold.blocks} bar-model blocks read back; ` +
  `silver ${JSON.stringify(stats.silver.kinds)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
