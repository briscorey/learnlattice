// Percentages generator: every answer recomputed, every level, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("35% of £80", "Decrease 240 kg
// by 35%", "What percentage of 80 is 28?", "30% of a number is 24. Find the number.", "Write 3/8 as a percentage.") is
// read here, the answer is worked out here with exact integer fractions, and the printed answer text is compared with a
// value formatted here (money to 2 decimal places). The worked solution's bar is read back (its coloured widths must
// add up to the percentage) and the build-up pills must add up to it too.
// Run: node tests/worksheets-percentages.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'percentages.js'));
const SK = L.skills.percentages;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent exact fractions ──
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qs = (a, b) => qa(a, Q(-b.n, b.d));
const qm = (a, b) => Q(a.n * b.n, a.d * b.d), qd = (a, b) => Q(a.n * b.d, a.d * b.n);
const qe = (a, b) => a.n === b.n && a.d === b.d;
function num(s) {   // "35", "2.5", "0.075", "3/8"
  s = String(s).trim();
  if (!/^\d+(\.\d+)?(\/\d+)?$/.test(s)) throw new Error('not a number: ' + s);
  if (s.includes('/')) { const [a, b] = s.split('/'); return Q(+a, +b); }
  const [w, f = ''] = s.split('.'); return Q(+(w + f), 10 ** f.length);
}
const places = v => { let k = 0; while ((10 ** k) % v.d) { k++; if (k > 8) return 99; } return k; };
const dec = v => { const k = places(v); const s = String(v.n * (10 ** k) / v.d); return k ? (s.padStart(k + 1, '0').slice(0, -k) + '.' + s.padStart(k + 1, '0').slice(-k)) : s; };
const fracT = v => v.n + (v.d > 1 ? '/' + v.d : '');
const H = Q(100);
const strip = h => String(h).replace(/<span class="wpc-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
// an amount with its unit: £, $, € before (money, 2 dp when not whole), kg, m, g, ml, km after
function money(v, u) {
  if (!u) return dec(v);
  if ('£$€'.includes(u[0])) return u + (v.d === 1 ? String(v.n) : (v.n / v.d).toFixed(2));
  return dec(v) + ' ' + u;
}
function readAmt(s) {   // "£80", "240 kg", "80" -> {v, u}
  const m = s.match(/^([£$€]?)(\d+(?:\.\d+)?)(?: (kg|m|g|ml|km))?$/);
  if (!m) throw new Error('not an amount: ' + s);
  return { v: num(m[2]), u: m[1] || m[3] || '' };
}

// read a printed question; returns {kind, p, W, u, want (exact), at ('v'|'p'|'f'|'d')}
function readQ(t) {
  let m;
  if ((m = t.match(/^(\d+(?:\.\d+)?)% of (\S+(?: (?:kg|m|g|ml|km))?)$/))) {
    const p = num(m[1]), a = readAmt(m[2]);
    return { kind: 'of', p, W: a.v, u: a.u, want: qm(a.v, qd(p, H)), at: 'v' };
  }
  const inc = [/^Increase (.+) by (\d+)%$/, /^A \w+ costs (\S+)\. The price rises by (\d+)%\. Find the new price\.$/];
  const decs = [/^Decrease (.+) by (\d+)%$/, /^A (\S+) \w+ is reduced by (\d+)% in a sale\. Find the sale price\.$/];
  for (const [list, up] of [[inc, 1], [decs, 0]]) for (const re of list) if ((m = t.match(re))) {
    const a = readAmt(m[1]), p = num(m[2]), ch = qm(a.v, qd(p, H));
    return { kind: up ? 'inc' : 'dec', p, W: a.v, u: a.u, want: up ? qa(a.v, ch) : qs(a.v, ch), at: 'v', ch, words: re === list[1] };
  }
  if ((m = t.match(/^What percentage of (\d+) is (\d+)\?$/)) || (m = t.match(/^\w+ scored (\d+) out of (\d+) in a test\. What percentage is that\?$/))) {
    const [W, P] = /^What/.test(t) ? [num(m[1]), num(m[2])] : [num(m[2]), num(m[1])];
    return { kind: 'pct', W, P, p: qm(qd(P, W), H), want: qm(qd(P, W), H), at: 'p' };
  }
  if ((m = t.match(/^(\d+)% of a number is (\d+)\. Find the number\.$/)) || (m = t.match(/^(\d+)% of the pupils in a year group walk to school\. That is (\d+) pupils\. How many pupils are in the year group\?$/))) {
    const p = num(m[1]), P = num(m[2]);
    return { kind: 'whole', p, P, want: qd(P, qd(p, H)), at: 'v' };
  }
  if ((m = t.match(/^Write (\S+) as (a percentage|a decimal|a fraction in its simplest form)\.$/))) {
    const from = m[1], to = m[2].split(' ')[1];
    const X = from.endsWith('%') ? qd(num(from.slice(0, -1)), H) : num(from);
    const kind = (from.endsWith('%') ? 'p' : from.includes('/') ? 'f' : 'd') + '2' + to[0];
    return { kind, X, p: qm(X, H), want: to === 'percentage' ? qm(X, H) : X, at: to === 'percentage' ? 'p' : to[0] };
  }
  throw new Error('unknown question ' + t);
}
const fmt = P => P.at === 'p' ? dec(P.want) + '%' : P.at === 'f' ? fracT(P.want) : P.at === 'd' ? dec(P.want) : money(P.want, P.u);
let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, money: 0, dp: 0, bars: 0 };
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
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b> (the online mode puts a tick before every <b> in its feedback): ${tag}`);
        // the printed answer
        ok(q.answerText === fmt(P), `value: printed ${q.answerText}, computed ${fmt(P)}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html differs from the text (${strip(q.answerHtml)}): ${tag}`);
        ok(P.want.n > 0 && P.want.n / P.want.d < 10000, `range: answer out of range: ${tag}`);
        if (P.u && '£$€'.includes(P.u)) st.money++;
        if (P.at === 'v') {
          const k = places(P.want), isMoney = P.u && '£$€'.includes(P.u);
          ok(k <= (isMoney ? 2 : 1), `dp: ${k} decimal places (money 2, other amounts 1): ${tag}`);
          if (k) st.dp++;
        }
        if (P.kind === 'pct') ok(P.P.n < P.W.n && P.P.d === 1, `value: the part is a whole number less than the whole: ${tag}`);
        if (P.kind === 'whole') ok(P.want.d === 1, `value: the whole is a whole number: ${tag}`);
        if (P.at === 'f') ok(P.want.d > 1, `value: a fraction answer is not a whole number: ${tag}`);
        // accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.at === 'v') {
          forms.push(dec(P.want));
          if (P.u && '£$€'.includes(P.u)) { forms.push((P.want.n / P.want.d).toFixed(2), P.u + ' ' + dec(P.want)); if (P.want.d === 1) forms.push(P.u + P.want.n + '.00'); }
          if (P.u && !'£$€'.includes(P.u)) forms.push(dec(P.want) + P.u);
          if (P.kind === 'inc' || P.kind === 'dec') forms.push((P.words ? (P.kind === 'inc' ? 'new price = ' : 'sale price = ') : 'new amount = ') + dec(P.want));
        }
        if (P.at === 'p') forms.push(dec(P.want), dec(P.want) + ' %', dec(P.want) + ' percent');
        if (P.at === 'd' && P.want.n < P.want.d) forms.push(dec(P.want).replace(/^0/, ''));
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong values get a hint, never "Correct"
        const wrongs = [qa(P.want, Q(1)), qm(P.want, Q(10)), qs(P.want, Q(1, 10))].filter(w => w.n > 0 && !qe(w, P.want));
        for (const w of wrongs) {
          const txt = P.at === 'f' ? fracT(w) : dec(w), r = q.check(txt);
          ok(!r.correct && ['wrong', 'form'].includes(r.kind) && strip(r.feedback).length > 20, `reject: "${txt}" accepted or no hint (${r.kind}): ${tag}`);
        }
        if (P.at === 'f') {
          const r1 = q.check(dec(P.want)); ok(!r1.correct && r1.kind === 'form', `form: the decimal for a fraction answer is not asked to be a fraction: ${tag}`);
          const r2 = q.check((P.want.n * 5) + '/' + (P.want.d * 5)); ok(!r2.correct && r2.kind === 'simplify', `simplify: an unsimplified fraction is not flagged: ${tag}`);
        }
        if (P.at === 'p') { const r = q.check(dec(qd(P.want, H))); ok(!r.correct && /100/.test(strip(r.feedback)), `hint: the decimal for a percentage does not say × 100: ${tag}`); }
        if (P.at === 'v') { const r = q.check(dec(P.want) + '%'); ok(!r.correct && r.kind === 'parse', `parse: a % sign on an amount is not a friendly message: ${tag}`); }
        // worked solution: the 100% bar, the coloured widths, the build-up pills
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' ');
        const bm = all.match(/<span class="wpc-bar" style="--n:(\d+)">/);
        ok(bm, `steps: no percentage bar: ${tag}`);
        const cells = (all.match(/<span class="wpc-c( wpc-cx)?">/g) || []).length;
        const fills = [...all.matchAll(/<i class="wpc-(\w)" style="width:([\d.]+)%"><\/i>/g)];
        const by = {}; fills.forEach(f => { by[f[1]] = (by[f[1]] || 0) + (+f[2]) / 10; });
        const tot = Object.values(by).reduce((a, b) => a + b, 0), pv = P.p.n / P.p.d;
        const wantCells = P.kind === 'inc' ? Math.ceil((100 + pv) / 10) : Math.max(10, Math.ceil(pv / 10));
        ok(bm && +bm[1] === cells && cells === wantCells,
          `steps: the bar has ${cells} cells: ${tag}`);
        if (P.kind === 'inc') ok(Math.abs((by.k || 0) - 100) < 1e-6 && Math.abs((by.n || 0) - pv) < 1e-6 && cells === Math.ceil((100 + pv) / 10), `steps: increase bar is not 100% + ${pv}% (${JSON.stringify(by)}): ${tag}`);
        else if (P.kind === 'dec') ok(Math.abs((by.k || 0) - (100 - pv)) < 1e-6 && Math.abs((by.x || 0) - pv) < 1e-6, `steps: decrease bar is not ${100 - pv}% kept + ${pv}% taken (${JSON.stringify(by)}): ${tag}`);
        else ok(Math.abs(tot - pv) < 1e-6, `steps: the bar fills ${tot}%, not ${pv}%: ${tag}`);
        st.bars++;
        if (['of', 'inc', 'dec'].includes(P.kind) && level !== 'bronze') {
          const pills = [...all.matchAll(/<span class="wpc-pl wpc-(\w)">(\d+)%<\/span>/g)];
          const build = Hs.find(h => /wpc-rb/.test(h));
          if (build) {
            const sumP = strip(build).replace(/^build /, '').split(' = ')[1].split(' + ').reduce((t, term) => { const mm = term.match(/^(?:(\d+) × )?(\d+)%$/); return t + (mm ? (+(mm[1] || 1)) * +mm[2] : NaN); }, 0);
            ok(sumP === pv && pills.length >= 1, `steps: the build-up adds to ${sumP}%, not ${pv}%: ${tag}`);
            const add = strip(Hs.find(h => /wpc-ra/.test(h)) || '').replace(/^add /, '');
            const lhs = add.split(' = ')[0].split(' + ').reduce((t, term) => { const mm = term.match(/^(?:(\d+) × )?([\d.]+)$/); return mm ? qa(t, qm(Q(+(mm[1] || 1)), num(mm[2]))) : Q(-1); }, Q(0));
            const part = qm(P.W, qd(P.p, H));
            ok(qe(lhs, part), `steps: the add line (${add}) is not ${dec(part)}: ${tag}`);
          } else ok([10, 5, 1].includes(pv) || pv % 10 === 0 && pv <= 10, `steps: no build-up line for ${pv}%: ${tag}`);
          const ten = strip(Hs.find(h => /wpc-rt/.test(h)) || '');
          ok(ten.endsWith(money(qd(P.W, Q(10)), P.u)), `steps: the 10% line (${ten}) is wrong: ${tag}`);
        }
        const fin = strip(Hs[Hs.length - 1]);
        ok(fin.endsWith(q.answerText), `steps: the last line (${fin}) does not end with the answer: ${tag}`);
        // level rules
        if (level === 'bronze') ok(P.kind === 'of' && [10, 25, 50].includes(pv) && P.want.d === 1, `bronze: 10%, 25% or 50% with a whole answer: ${tag}`);
        else if (level === 'silver') ok(P.kind === 'of' && ![10, 25, 50].includes(pv) && P.p.d === 1, `silver: other whole percentages of an amount: ${tag}`);
        else ok(P.kind !== 'of', `gold: increase, decrease, the percentage, the whole, conversions: ${tag}`);
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['inc', 'dec', 'pct', 'whole'].every(k => pk('gold', k) > 0.1), `gold: mix of kinds (${JSON.stringify(stats.gold.kinds)})`);
ok(Object.keys(stats.gold.kinds).filter(k => k.includes('2')).length === 5, `gold: all five conversions appear (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.silver.dp / stats.silver.n > 0.1 && stats.silver.money / stats.silver.n > 0.25, `silver: decimals in ${(100 * stats.silver.dp / stats.silver.n).toFixed(0)}%, money in ${(100 * stats.silver.money / stats.silver.n).toFixed(0)}%`);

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
q = mk({ k: 'of', p: 25, W: 80 }, 'bronze');
ok(q.text === '25% of 80' && q.answerText === '20', 'make: 25% of 80 = 20');
ok(/80 ÷ 4 = 20/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')) && /80 ÷ 2 = 40, then ÷ 2 = 20/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: 25% of 80 divides by 4 and halves twice');
hint(q, '3.2', /quarter: divide by 4/, '80 ÷ 25');
hint(q, '60', /what is left, 75%/, 'the rest');
hint(q, '2000', /divide by 100/, '25 × 80');
q = mk({ k: 'of', p: 35, W: 80, u: ['£'] }, 'silver');
ok(q.text === '35% of £80' && q.answerText === '£28', 'make: 35% of £80 = £28');
const S = q.steps.map(x => strip(L.stepHtml(x))).join(' | ');
ok(/80 ÷ 10 = £8/.test(S) && /8 ÷ 2 = £4/.test(S) && /35% = 10% \+ 10% \+ 10% \+ 5%/.test(S) && /8 \+ 8 \+ 8 \+ 4 = £28/.test(S), 'steps: 35% of £80 is built from 10% + 10% + 10% + 5% (' + S + ')');
for (const a of ['28', '£28', '£ 28', '28.00', '£28.00', '28 pounds']) ok(q.check(a).correct, `checker-accept: £28 accepts "${a}"`);
hint(q, '24', /10% blocks.*5% as well/, 'only the 10% blocks');
hint(q, '52', /what is left, 65%/, 'the rest');
hint(q, '8', /only 10%/, '10% only');
hint(q, '35', /percentage itself/, 'the percentage');
q = mk({ k: 'of', p: 12, W: 800, u: ['', ' g'] }, 'silver');
ok(q.text === '12% of 800 g' && q.answerText === '96 g', 'make: 12% of 800 g = 96 g');
ok(/12% = 10% \+ 1% \+ 1%/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: 12% = 10% + 1% + 1%');
for (const a of ['96', '96 g', '96g', '96.0']) ok(q.check(a).correct, `checker-accept: 96 g accepts "${a}"`);
q = mk({ k: 'dec', p: 15, W: 60, u: ['£'], w: 0 });
ok(q.text === 'A £60 coat is reduced by 15% in a sale. Find the sale price.' && q.answerText === '£51', 'make: a £60 coat reduced by 15% is £51');
ok(/× 0.85 = £51/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: decrease shows the multiplier 0.85');
hint(q, '9', /That is the decrease/, 'the discount');
hint(q, '45', /not the number 15/, '60 − 15');
hint(q, '69', /increases the amount/, 'wrong direction');
for (const a of ['51', '£51.00', 'sale price = £51', '51.0']) ok(q.check(a).correct, `checker-accept: £51 accepts "${a}"`);
q = mk({ k: 'inc', p: 8, W: 30, u: ['£'], w: -1 });
ok(q.text === 'Increase £30 by 8%' && q.answerText === '£32.40', 'make: increase £30 by 8% = £32.40');
for (const a of ['32.40', '32.4', '£32.40', '£32.4']) ok(q.check(a).correct, `checker-accept: £32.40 accepts "${a}"`);
q = mk({ k: 'pct', p: 85, W: 80, w: 0 });
ok(q.text === 'Mia scored 68 out of 80 in a test. What percentage is that?' && q.answerText === '85%', 'make: 68 out of 80 is 85%');
ok(/68\/80 = 17\/20/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: 68/80 = 17/20');
for (const a of ['85%', '85', '85 %', '85 per cent']) ok(q.check(a).correct, `checker-accept: 85% accepts "${a}"`);
hint(q, '0.85', /Multiply by 100/, 'decimal');
hint(q, '68', /score, not the percentage/, 'the score');
q = mk({ k: 'whole', p: 30, W: 80, w: -1 });
ok(q.text === '30% of a number is 24. Find the number.' && q.answerText === '80', 'make: 30% of a number is 24, the number is 80');
hint(q, '7.2', /That is 30% of 24/, '30% of 24');
q = mk({ k: 'f2p', a: 3, b: 8 });
ok(q.text === 'Write 3/8 as a percentage.' && q.answerText === '37.5%', 'make: 3/8 = 37.5%');
ok(/3 ÷ 8 = 0.375/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'steps: 3 ÷ 8 = 0.375');
q = mk({ k: 'p2f', p: 35 });
ok(q.text === 'Write 35% as a fraction in its simplest form.' && q.answerText === '7/20', 'make: 35% = 7/20');
r = q.check('35/100'); ok(!r.correct && r.kind === 'simplify', 'checker-simplify: 35/100');
r = q.check('0.35'); ok(!r.correct && r.kind === 'form', 'checker-form: 0.35 for a fraction');
q = mk({ k: 'p2d', p: 7 });
ok(q.text === 'Write 7% as a decimal.' && q.answerText === '0.07', 'make: 7% = 0.07');
hint(q, '0.7', /place value/, 'one place');
r = q.check('7/100'); ok(!r.correct && r.kind === 'form', 'checker-form: 7/100 for a decimal');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.%£/ -xabc='; let s = ''; const len = 1 + Math.floor(rnd() * 12);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'of', p: 35, W: 80, u: ['£'] }, 'silver')]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'percentages.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: percentages.js is ${bytes} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-percentages: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ${stats.bronze.bars + stats.silver.bars + stats.gold.bars} bars read back; ` +
  `gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
