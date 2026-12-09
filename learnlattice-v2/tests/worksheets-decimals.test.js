// Decimals generator: every answer recomputed, every level, the worked pictures read back, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("12.5 + 3.78", "3.4 × 100",
// "4.8 ÷ 0.6", "What is the value of the 7 in 36.472?", "Write in order, smallest first: ...", "... How much change ...")
// is read here, worked out here with exact BigInt decimals (a value is an integer count of 10^-6), and the printed
// answer is compared with a decimal formatted here. Every place-value grid in the worked solution is read back cell
// by cell under its column headers (Th H T O t h th): the rows of a column sum must be the two numbers and their exact
// sum or difference, the carries and exchanges must be the ones worked out here, the slid row must be the number × or
// ÷ 10^k with every coloured digit k columns along, the bus stop's answer row must be the quotient with the right
// remainders carried, and the "count the decimal places" tiles must read as the answer.
// Run: node tests/worksheets-decimals.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'decimals.js'));
const SK = L.skills.decimals;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── exact decimals: BigInt micro-units (10^-6) ──
const U = 6, ONE = 10n ** BigInt(U);
function D(s) {                       // "12.5", "0.054", "7" -> BigInt micro-units
  s = String(s).trim();
  if (!/^\d+(\.\d{1,6})?$/.test(s)) throw new Error('not a decimal: ' + s);
  const [w, f = ''] = s.split('.');
  return BigInt(w) * ONE + BigInt((f + '000000').slice(0, U));
}
function S(x) {                       // BigInt micro-units -> shortest decimal text
  const neg = x < 0n; if (neg) x = -x;
  const w = x / ONE, f = (x % ONE).toString().padStart(U, '0').replace(/0+$/, '');
  return (neg ? '-' : '') + w + (f ? '.' + f : '');
}
const places = x => { const f = (x % ONE).toString().padStart(U, '0').replace(/0+$/, ''); return x % ONE ? f.length : 0; };
const money = x => { const c = x / 10000n; return '£' + (c / 100n) + '.' + (c % 100n).toString().padStart(2, '0'); };
const pow = k => 10n ** BigInt(k);
const mulD = (a, b) => a * b / ONE;   // exact while the product has at most 6 decimal places (checked)
const divD = (a, b) => a * ONE / b;
const strip = h => String(h).replace(/<span class="wdc-fx"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
const ascii = t => t.replace(/−/g, '-');

// read a printed question: {kind, a, b, op, want (BigInt), list, money}
function readQ(t) {
  let m;
  if ((m = t.match(/^What is the value of the (\d) in ([\d.]+)\?$/))) {
    const [w, f = ''] = m[2].split('.'), digits = w + f, i = digits.indexOf(m[1]);
    if (i < 0 || digits.indexOf(m[1], i + 1) >= 0) throw new Error('the digit is not in the number exactly once: ' + t);
    const p = w.length - 1 - i;     // place: 0 ones, -1 tenths, ...
    return { kind: 'pv', d: +m[1], p, a: D(m[2]), want: p >= 0 ? BigInt(m[1]) * pow(p) * ONE : BigInt(m[1]) * ONE / pow(-p) };
  }
  if ((m = t.match(/^Write in order, smallest first: (.+)$/))) {
    const list = m[1].split(', ').map(D), srt = list.slice().sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
    return { kind: 'ord', list, sorted: srt, text: m[1].split(', ') };
  }
  if ((m = t.match(/^(\w+) buys (\d) [a-z ]+ at £(\d+\.\d\d) each and pays with a £(\d+) note\. How much change should \1 get\?$/))) {
    const n = BigInt(m[2]), p = D(m[3]), W = D(m[4]);
    return { kind: 'chg', n, p, W, cost: p * n, want: W - p * n, money: 1 };
  }
  if ((m = t.match(/^([\d.]+) ([+−×÷]) ([\d.]+)$/))) {
    const a = D(m[1]), b = D(m[3]), op = m[2];
    const want = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? mulD(a, b) : divD(a, b);
    if (op === '×' && places(a) + places(b) > U) throw new Error('too many places ' + t);
    if (op === '÷' && want * b !== a * ONE) throw new Error('division does not end within 6 places: ' + t);
    const pw = /^(10|100|1000)$/.test(m[3]);
    const kind = op === '+' ? 'add' : op === '−' ? 'sub' : op === '×' ? (pw ? 'm10' : 'mul') : (pw ? 'd10' : places(b) ? 'dd' : 'dw');
    return { kind, a, b, op, want, as: m[1], bs: m[3] };
  }
  throw new Error('unknown question ' + t);
}

// read every place-value grid in some html: [{places: [..], rows: [{op, cells: [{cls, txt, style}], ln}]}]
const PLACE = { Th: 3, H: 2, T: 1, O: 0, t: -1, h: -2, th: -3 };
function grids(html) {
  const out = [];
  for (const g of html.matchAll(/<div class="wdc-pv" style="grid-template-columns:auto repeat\((\d+),1\.7em\)">(.*?)<\/div>/g)) {
    const n = +g[1], cells = [...g[2].matchAll(/<i(?: class="([^"]*)")?(?: style="([^"]*)")?>(.*?)<\/i>/g)].map(c => ({ cls: c[1] || '', style: c[2] || '', html: c[3], txt: strip(c[3]) }));
    const head = cells.splice(0, n + 1), plc = head.slice(1).map(c => PLACE[c.txt]);
    const rows = [];
    while (cells.length) {
      if (/wdc-ln/.test(cells[0].cls)) { cells.shift(); rows.push({ ln: 1 }); continue; }
      const r = cells.splice(0, n + 1);
      rows.push({ op: r[0].txt, opHtml: r[0].html, cells: r.slice(1) });
    }
    out.push({ places: plc, rows, ok: plc.every((p, i) => p === plc[0] - i) });
  }
  return out;
}
const digitOf = c => { const m = c.html.replace(/<sup>\d+<\/sup>/, '').trim(); return m === '' ? null : +m; };
function rowValue(g, r) {     // BigInt micro-units from the digits under their column headers
  let v = 0n;
  r.cells.forEach((c, i) => { const d = digitOf(c); if (d != null) v += BigInt(d) * (g.places[i] >= 0 ? pow(g.places[i]) * ONE : ONE / pow(-g.places[i])); });
  return v;
}
const ptCol = (g, r) => r.cells.findIndex(c => /wdc-pt/.test(c.cls));
function digitsAt(x) { const m = {}; for (let p = 3; p >= -3; p--) { const d = p >= 0 ? (x / (pow(p) * ONE)) % 10n : (x * pow(-p) / ONE) % 10n; m[p] = Number(d); } return m; }

let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, grids: 0, pad: 0, carries: 0, exch: 0 };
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
        // the printed answer
        const want = P.kind === 'ord' ? P.sorted.map(S).join(', ') : P.money ? money(P.want) : S(P.want);
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html differs from the text: ${tag}`);
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b>: ${tag}`);
        ok(strip(q.html).replace(/ /g, '') === q.text.replace(/ /g, ''), `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        if (P.kind !== 'ord') ok(P.want > 0n && P.want < 10000n * ONE && places(P.want) <= 3, `range: answer out of range or more than 3 decimal places: ${tag}`);
        ok(q.equation === ['pv', 'ord', 'chg'].includes(P.kind), `equation: word questions carry their own wording, sums get " =": ${tag}`);
        // accepted forms, built here
        const forms = [q.answerText, '  ' + q.answerText + ' '];
        if (P.kind === 'ord') {
          forms.push(P.sorted.map(S).join(','), P.sorted.map(S).join(' '), P.sorted.map(S).join(' < '), P.sorted.map(S).join('; '),
            P.sorted.map(x => (x < ONE ? S(x).replace(/^0/, '') : S(x))).join(', '), 'smallest first: ' + P.sorted.map(S).join(', '));
        } else {
          const t = S(P.want);
          forms.push(t + (places(P.want) ? '0' : '.0'), '+' + t);
          if (P.want < ONE) forms.push(t.replace(/^0/, ''));
          if (P.money) forms.push(t, '£ ' + t, money(P.want).slice(1), 'change = ' + money(P.want));
          if (P.kind === 'pv' && P.p < 0) forms.push(P.d + '/' + 10 ** -P.p, P.d + ' ' + ['tenths', 'hundredths', 'thousandths'][-P.p - 1]);
          if (P.want >= 1000n * ONE && !places(P.want)) forms.push(S(P.want).replace(/(\d)(?=(\d{3})+$)/, '$1,'));
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong values get a hint, never "Correct"
        if (P.kind === 'ord') {
          const rev = P.sorted.slice().reverse().map(S).join(', '), r = q.check(rev);
          ok(!r.correct && /biggest first/.test(r.feedback), `reject: reversed order not named: ${tag}`);
          const r2 = q.check(P.sorted.slice(1).map(S).join(', '));
          ok(!r2.correct && /each of the/.test(r2.feedback), `reject: a missing number not named: ${tag}`);
          const lg = P.sorted.slice().sort((x, y) => { const a = BigInt(S(x).replace('.', '')), b = BigInt(S(y).replace('.', '')); return a < b ? -1 : a > b ? 1 : x < y ? -1 : 1; });
          if (lg.some((x, i) => x !== P.sorted[i])) { const r3 = q.check(lg.map(S).join(', ')); ok(!r3.correct && /More digits/.test(r3.feedback), `hint: the "longer is bigger" order is not named (${r3.feedback}): ${tag}`); st.long = (st.long || 0) + 1; }
        } else {
          for (const w of [P.want + ONE, P.want * 10n, P.want / 10n, P.want * 100n].filter(w => w > 0n && w !== P.want && places(w) <= 6)) {
            const r = q.check(S(w));
            ok(!r.correct && r.kind === 'wrong' && strip(r.feedback).length > 20, `reject: "${S(w)}" accepted or no hint (${r.kind}): ${tag}`);
          }
          if (P.kind !== 'pv') { const r = q.check(S(P.want).replace('.', ',')); if (places(P.want)) ok(!r.correct && r.kind === 'parse' && /decimal point/.test(r.feedback), `parse: a decimal comma is not named: ${tag}`); }
          if (!P.money && P.kind !== 'pv' && places(P.want)) { const r = q.check((P.want * 1000n / ONE).toString() + '/1000'); ok(!r.correct && r.kind === 'form', `form: a fraction for a decimal answer: ${tag}`); }
        }
        // the slips each kind names
        if (P.kind === 'add' || P.kind === 'sub') {
          const da = places(P.a), db = places(P.b);
          if (da !== db) {
            const ia = BigInt(S(P.a).replace('.', '')), ib = BigInt(S(P.b).replace('.', '')), v = P.kind === 'add' ? ia + ib : ia - ib;
            if (v > 0n) { const w = v * ONE / pow(Math.max(da, db)); if (w !== P.want) { const r = q.check(S(w)); ok(!r.correct && /Line up the decimal points/.test(r.feedback), `hint: misaligned points not named (${S(w)}: ${r.feedback}): ${tag}`); } }
          }
        }
        if (P.kind === 'm10' || P.kind === 'd10') {
          const r = q.check(S(P.a) + (places(P.a) ? '0' : '.0'));
          ok(!r.correct && /does not change it/.test(r.feedback), `hint: "add a zero" not named: ${tag}`);
          const back = P.kind === 'm10' ? P.a * ONE / P.b : P.a * P.b / ONE;
          if (places(back) <= 6 && back > 0n) { const r2 = q.check(S(back)); ok(!r2.correct && /bigger|smaller/.test(r2.feedback), `hint: the wrong direction is not named: ${tag}`); }
        }
        if (P.kind === 'mul' && places(P.want) < 6) { const r = q.check(S(P.want * 10n)); ok(!r.correct && /Count the decimal places/.test(r.feedback), `hint: miscounted places not named: ${tag}`); }
        if (P.kind === 'dd') { const r = q.check(S(P.want / pow(places(P.b)))); ok(!r.correct && /both numbers|same power of 10/.test(r.feedback), `hint: scaling one number only is not named (${r.feedback}): ${tag}`); }
        if (P.kind === 'chg') { const r = q.check(money(P.cost)); ok(!r.correct && /cost/.test(r.feedback), `hint: the cost instead of the change is not named: ${tag}`); }
        if (P.kind === 'pv') { const r = q.check(String(P.d)); if (P.p) ok(!r.correct && /digit itself/.test(r.feedback), `hint: the digit itself is not named: ${tag}`); }

        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' '), G = grids(all);
        G.forEach(g => ok(g.ok && g.places.length && g.places.every(p => p >= -3 && p <= 3), `grid: column headers out of order (${g.places}): ${tag}`));
        st.grids += G.length;
        // every row that shows decimals puts its point after the ones cell
        G.forEach(g => g.rows.filter(r => r.cells && r.cells.some(c => /wdc-pt/.test(c.cls))).forEach(r => ok(g.places[ptCol(g, r)] === 0, `grid: a point is not after the ones column: ${tag}`)));
        if (P.kind === 'add' || P.kind === 'sub' || P.kind === 'chg') {
          const g = G[0], rs = g.rows.filter(r => r.cells && !/wdc-sm/.test(r.cells.map(c => c.cls).join(' ')));
          const [x, y] = P.kind === 'chg' ? [P.W, P.cost] : [P.a, P.b], res = P.kind === 'add' ? x + y : x - y;
          ok(G.length === 1 && rs.length === 3, `grid: a column sum has ${rs.length} number rows: ${tag}`);
          ok(rowValue(g, rs[0]) === x && rowValue(g, rs[1]) === y && rowValue(g, rs[2]) === res, `grid: the rows read ${rs.map(r => S(rowValue(g, r))).join(' | ')}: ${tag}`);
          ok(rs[1].op === (P.kind === 'add' ? '+' : '−'), `grid: the sign column shows ${rs[1].op}: ${tag}`);
          const k = Math.max(places(x), places(y), P.money ? 2 : 0), lo = g.places[g.places.length - 1];
          ok(lo === -k, `grid: the columns go down to place ${lo}, not ${-k}: ${tag}`);
          // every number row is written out to the same last place (faded zeros fill the gaps)
          rs.forEach(r => ok(digitOf(r.cells[r.cells.length - 1]) != null, `grid: a row stops short of the last column (no zero filled in): ${tag}`));
          if (rs.some(r => /wdc-z/.test(r.cells.map(c => c.cls).join(' ')))) st.pad++;
          // carries or exchanges, worked out here
          const sm = g.rows.find(r => r.cells && /wdc-sm/.test(r.cells.map(c => c.cls).join(' '))), mark = {};
          const dx = digitsAt(x), dy = digitsAt(y);
          let c = 0;
          for (let p = -k; p <= 3; p++) {
            if (P.kind === 'add') { c = dx[p] + dy[p] + c > 9 ? 1 : 0; if (c) mark[p + 1] = '1'; }
            else { let u = dx[p] - c; c = u < dy[p] ? 1 : 0; u += 10 * c; if (u !== dx[p]) mark[p] = String(u); }
          }
          const shown = {};
          if (sm) sm.cells.forEach((cc, i) => { if (cc.txt) shown[g.places[i]] = cc.txt; });
          ok(JSON.stringify(Object.keys(mark).sort().map(p => [p, mark[p]])) === JSON.stringify(Object.keys(shown).sort().map(p => [p, shown[p]])),
            `grid: carries/exchanges shown ${JSON.stringify(shown)}, worked out ${JSON.stringify(mark)}: ${tag}`);
          if (Object.keys(mark).length) st[P.kind === 'add' ? 'carries' : 'exch']++;
          if (P.kind !== 'add') Object.keys(mark).forEach(p => { const i = g.places.indexOf(+p); ok(/wdc-x/.test(rs[0].cells[i].cls), `grid: the exchanged digit is not crossed out: ${tag}`); });
        }
        if (P.kind === 'm10' || P.kind === 'd10') {
          const g = G[0], [r0, r1] = g.rows, e = S(P.b).length - 1, sh2 = P.kind === 'm10' ? e : -e;
          ok(G.length === 1 && rowValue(g, r0) === P.a && rowValue(g, r1) === P.want, `slide: the rows read ${S(rowValue(g, r0))} and ${S(rowValue(g, r1))}: ${tag}`);
          ok(r1.op === (P.kind === 'm10' ? '×' : '÷') + ' ' + P.bs, `slide: the row is labelled ${r1.op}: ${tag}`);
          // each coloured digit of the first row sits sh2 columns along in the second row, same colour and digit
          const ids = r0.cells.map((c, i) => [c.cls.match(/wdc-k\d/), i]).filter(x => x[0]);
          ok(ids.length > 0, `slide: no coloured digits: ${tag}`);
          ids.forEach(([k, i]) => {
            const j = g.places.indexOf(g.places[i] + sh2), c2 = r1.cells[j];
            ok(c2 && c2.cls.includes(k[0]) && c2.txt === r0.cells[i].txt && c2.style === '--s:' + sh2, `slide: digit ${r0.cells[i].txt} (${k[0]}) did not move ${sh2} places: ${tag}`);
          });
          // every other digit shown is a faded zero (a placeholder)
          [r0, r1].forEach(r => r.cells.forEach(c => { if (c.txt && !/wdc-k\d/.test(c.cls)) ok(c.txt === '0' && /wdc-z/.test(c.cls), `slide: an uncoloured digit ${c.txt} is not a faded placeholder 0: ${tag}`); }));
        }
        if (P.kind === 'mul' || P.kind === 'chg') {
          const [x, y] = P.kind === 'chg' ? [P.p * 100n, P.n * ONE] : [P.a, P.b];
          const ix = BigInt(S(x).replace('.', '')), iy = BigInt(S(y).replace('.', ''));
          if (P.kind === 'mul') {
            const np = strip(Hs.find(h => /wdc-rk/.test(h)) || ''), m = np.match(/^no points (\d+) × (\d+) = (?:.* = )?(\d+)$/);
            ok(m && BigInt(m[1]) === ix && BigInt(m[2]) === iy && BigInt(m[3]) === ix * iy, `tiles: the "no points" line (${np}) is not ${ix} × ${iy} = ${ix * iy}: ${tag}`);
            if (m && / = .* = /.test(np)) { const parts = np.match(/= (\d+) × (\d+) \+ (\d+) × (\d+) = (\d+) \+ (\d+) =/); ok(parts && +parts[1] * +parts[2] === +parts[5] && +parts[3] * +parts[4] === +parts[6] && +parts[5] + +parts[6] === Number(ix * iy), `tiles: the split ${np} does not add up: ${tag}`); }
            const cnt = strip(Hs.find(h => /wdc-rn/.test(h)) || '').match(/= (\d+)$/);
            ok(cnt && +cnt[1] === places(x) + places(y), `tiles: the count of decimal places is wrong: ${tag}`);
            const tl = (all.match(/→ <span class="wdc-tl">(.*?)<\/span>/) || [])[1] || '', ts = strip(tl).replace(/ /g, '');
            ok(D(ts) === P.want && ts.split('.')[1] && ts.split('.')[1].length === places(x) + places(y), `tiles: the answer tiles read ${ts}: ${tag}`);
            ok((tl.match(/data-n="\d"/g) || []).length === places(x) + places(y), `tiles: the numbered decimal places are not ${places(x) + places(y)}: ${tag}`);
          } else {
            const cost = strip(Hs.find(h => /wdc-rk/.test(h)) || '');
            ok(cost.endsWith(money(P.cost)) && cost.includes(`${ix} × ${P.n} = ${ix * P.n}`), `change: the cost line (${cost}) is wrong: ${tag}`);
          }
        }
        if (P.kind === 'dw' || P.kind === 'dd') {
          let D0 = P.a, n = P.b / ONE;
          if (P.kind === 'dd') {
            const e = places(P.b), line = strip(Hs.find(h => /wdc-rk/.test(h)) || ''), m = line.match(/= ([\d.]+) ÷ (\d+) /);
            D0 = P.a * pow(e); n = P.b * pow(e) / ONE;
            ok(m && D(m[1]) === D0 && BigInt(m[2]) === n && line.includes('× ' + 10 ** e), `scale: the line (${line}) is not ${S(D0)} ÷ ${n}: ${tag}`);
          }
          const g = G[0];
          if (g) {
            const [rq, rd] = g.rows;
            ok(rowValue(g, rq) === P.want && rowValue(g, rd) === D0 && rd.op === String(n), `bus: reads ${S(rowValue(g, rd))} ÷ ${rd.op} = ${S(rowValue(g, rq))}: ${tag}`);
            // remainders carried: worked out here, digit by digit
            let r = 0n, okR = true;
            rd.cells.forEach((c, i) => { const sup = (c.html.match(/<sup>(\d+)<\/sup>/) || [])[1]; if ((sup ? BigInt(sup) : 0n) !== r) okR = false; const d = digitOf(c); if (d != null) r = (r * 10n + BigInt(d)) % n; });
            ok(okR && r === 0n, `bus: the carried remainders are wrong: ${tag}`);
            ok(g.places.indexOf(0) === ptCol(g, rd) || !places(P.want) && !places(D0), `bus: the points do not line up: ${tag}`);
          } else ok(P.kind === 'dd' && !places(P.want) && P.want <= 12n * ONE && all.includes(`because ${n} × ${S(P.want)} = ${S(D0)}`), `bus: no bus stop and no times-table fact: ${tag}`);
          const ck = strip(Hs.find(h => /wdc-re/.test(h)) || '');
          ok(ck === `check ${S(P.want)} × ${S(P.kind === 'dd' ? P.b : P.b)} = ${S(P.a)} ✓`, `check: the check line reads ${ck}: ${tag}`);
        }
        if (P.kind === 'ord') {
          const g = G[0], rk = g.rows.map(r => +strip(r.opHtml));
          ok(g.rows.every((r, i) => rowValue(g, r) === P.list[i]), `order: the grid rows are not the listed numbers: ${tag}`);
          ok(rk.every((k, i) => P.sorted[k - 1] === P.list[i]), `order: the rank badges (${rk}) are wrong: ${tag}`);
          ok(g.rows.every(r => digitOf(r.cells[r.cells.length - 1]) != null), `order: a row is not filled with zeros to the last column: ${tag}`);
          const fin = strip(Hs[Hs.length - 1]);
          ok(fin === P.sorted.map(S).join(' < '), `order: the last line reads ${fin}: ${tag}`);
        }
        if (P.kind === 'pv') {
          const g = G[0], hl = g.rows[0].cells.findIndex(c => /wdc-hl/.test(c.cls));
          ok(hl >= 0 && g.rows[0].cells[hl].txt === String(P.d) && g.places[hl] === P.p && rowValue(g, g.rows[0]) === P.a, `place value: the highlighted cell is wrong: ${tag}`);
        }
        if (q.equation) ok(strip(Hs[Hs.length - 1]).endsWith(P.kind === 'ord' ? P.sorted.map(S).join(' < ') : q.answerText), `steps: the last line does not end with the answer: ${tag}`);
        // level rules
        const K = P.kind;
        if (level === 'bronze') {
          ok(['pv', 'ord', 'add', 'sub', 'm10', 'd10'].includes(K), `bronze: kind ${K}: ${tag}`);
          if (K === 'add' || K === 'sub') ok(places(P.a) === places(P.b) && places(P.a) > 0, `bronze: + and − with the same number of decimal places: ${tag}`);
          if (K === 'd10') ok(P.b <= 100n * ONE, `bronze: ÷ 10 or 100 only: ${tag}`);
          if (K === 'ord') ok(P.list.length === 4 && P.list.every(x => places(x) <= 2), `bronze: four numbers, 2 decimal places: ${tag}`);
        } else if (level === 'silver') {
          ok(['pv', 'ord', 'add', 'sub', 'mul', 'dw', 'm10', 'd10'].includes(K), `silver: kind ${K}: ${tag}`);
          if (K === 'add' || K === 'sub') ok(places(P.a) !== places(P.b), `silver: + and − with different lengths: ${tag}`);
          if (K === 'mul') ok(!places(P.b) && P.b >= 2n * ONE && P.b <= 9n * ONE && places(P.a) > 0, `silver: a decimal × a whole number 2 to 9: ${tag}`);
          if (K === 'dw') ok(P.b >= 2n * ONE && P.b <= 9n * ONE, `silver: ÷ 2 to 9: ${tag}`);
          if (K === 'ord') ok(P.list.length === 5, `silver: five numbers: ${tag}`);
        } else {
          ok(['mul', 'dd', 'chg'].includes(K), `gold: kind ${K}: ${tag}`);
          if (K === 'mul') ok(places(P.a) > 0 && places(P.b) > 0, `gold: decimal × decimal: ${tag}`);
          if (K === 'chg') ok(P.want > 0n && places(P.p) >= 1, `gold: change is positive: ${tag}`);
        }
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['pv', 'ord', 'add', 'sub', 'm10', 'd10'].every(k => share('bronze', k) > 0.08), `bronze: mix of kinds (${JSON.stringify(stats.bronze.kinds)})`);
ok(['add', 'sub', 'mul', 'dw'].every(k => share('silver', k) > 0.1), `silver: mix of kinds (${JSON.stringify(stats.silver.kinds)})`);
ok(['mul', 'dd', 'chg'].every(k => share('gold', k) > 0.12), `gold: mix of kinds (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.silver.pad / stats.silver.n > 0.1 && stats.bronze.carries > 50 && stats.bronze.exch > 50, `columns: zeros filled in ${stats.silver.pad}, carries ${stats.bronze.carries}, exchanges ${stats.bronze.exch}`);
ok((stats.bronze.long || 0) > 100 && (stats.silver.long || 0) > 50, `order: the "longer is bigger" trap appears (${stats.bronze.long}, ${stats.silver.long})`);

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

// ── 3. the page's examples, the accepted forms and the classic slips ──
const mk = (z, lv) => SK.make(Object.assign({}, z), lv || 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const steps = qq => qq.steps.map(x => strip(L.stepHtml(x))).join(' | ');
q = mk({ k: 'ord', l: ['0.5', '0.45', '0.405', '0.054'] }, 'silver');
ok(q.text === 'Write in order, smallest first: 0.5, 0.45, 0.405, 0.054' && q.answerText === '0.054, 0.405, 0.45, 0.5', 'make: ordering 0.5, 0.45, 0.405, 0.054');
hint(q, '0.5, 0.45, 0.054, 0.405', /More digits does not mean bigger/, 'longer is bigger');
for (const a of ['0.054, 0.405, 0.45, 0.5', '.054, .405, .45, .5', '0.054 < 0.405 < 0.45 < 0.5', '0.054 0.405 0.450 0.500']) ok(q.check(a).correct, `checker-accept: order accepts "${a}"`);
q = mk({ k: 'add', a: '12.5', b: '3.78' }, 'silver');
ok(q.answerText === '16.28', 'make: 12.5 + 3.78 = 16.28');
hint(q, '5.03', /Line up the decimal points/, 'misaligned');
q = mk({ k: 'sub', a: '7', b: '2.35' }, 'silver');
ok(q.answerText === '4.65', 'make: 7 − 2.35 = 4.65');
ok(/write 7 as 7\. ?00/.test(steps(q)), 'steps: 7 is written as 7.00');
for (const a of ['4.65', '4.650', '+4.65', ' 4.65 ']) ok(q.check(a).correct, `checker-accept: 4.65 accepts "${a}"`);
hint(q, '9.35', /Check the sign/, 'added');
hint(q, '5.35', /take the bottom digit from the top.*exchange/, 'smaller from larger in every column');
q = mk({ k: 'm10', a: '3.4', e: 2 }, 'bronze');
ok(q.text === '3.4 × 100' && q.answerText === '340', 'make: 3.4 × 100 = 340');
hint(q, '3.400', /does not change it/, 'adds zeros');
hint(q, '0.034', /bigger/, 'wrong way');
hint(q, '34', /Move the digits 2 places/, 'one place');
q = mk({ k: 'd10', a: '0.36', e: 1 }, 'bronze');
ok(q.answerText === '0.036', 'make: 0.36 ÷ 10 = 0.036');
for (const a of ['0.036', '.036', '0.0360']) ok(q.check(a).correct, `checker-accept: 0.036 accepts "${a}"`);
q = mk({ k: 'mul', a: '3.4', b: '6' }, 'silver');
ok(q.answerText === '20.4' && /34 × 6 = 30 × 6 \+ 4 × 6 = 180 \+ 24 = 204/.test(steps(q)) && /3 × 6 = 18, close to 20\.4/.test(steps(q)), 'make: 3.4 × 6 = 20.4 with 34 × 6 split and an estimate: ' + steps(q));
hint(q, '18.24', /0\.4 × 6 = 2\.4, not 0\.24/, 'side by side');
hint(q, '2.04', /Count the decimal places/, 'two places');
q = mk({ k: 'dw', a: '8.46', n: 3 }, 'silver');
ok(q.answerText === '2.82', 'make: 8.46 ÷ 3 = 2.82');
q = mk({ k: 'dw', a: '7.5', n: 2 }, 'silver');
ok(q.answerText === '3.75' && /write extra zeros/.test(steps(q)), 'make: 7.5 ÷ 2 = 3.75 with an extra zero');
q = mk({ k: 'mul', a: '0.3', b: '0.4' });
ok(q.answerText === '0.12', 'make: 0.3 × 0.4 = 0.12');
hint(q, '1.2', /Count the decimal places: 1 in 0\.3 and 1 in 0\.4, so the answer has 2/, 'one place');
q = mk({ k: 'mul', a: '2.5', b: '1.2' });
ok(q.answerText === '3' && /3\.00=3/.test(steps(q).replace(/ /g, '')), 'make: 2.5 × 1.2 = 3.00 = 3: ' + steps(q));
q = mk({ k: 'dd', a: '4.8', b: '0.6' });
ok(q.answerText === '8' && /4\.8 ÷ 0\.6 = 48 ÷ 6/.test(steps(q)) && /48 ÷ 6 = 8 ?, because 6 × 8 = 48/.test(steps(q)), 'make: 4.8 ÷ 0.6 = 48 ÷ 6 = 8');
hint(q, '0.8', /same power of 10/, 'scaled one');
hint(q, '2.88', /multiplying/, 'multiplied');
q = mk({ k: 'pv', a: '36.472', p: -2 }, 'bronze');
ok(q.text === 'What is the value of the 7 in 36.472?' && q.answerText === '0.07', 'make: the 7 in 36.472 is worth 0.07');
for (const a of ['0.07', '.07', '7/100', '7 hundredths', '7 hundredth']) ok(q.check(a).correct, `checker-accept: 0.07 accepts "${a}"`);
hint(q, '7', /digit itself/, 'the digit');
hint(q, '0.7', /tenths, then hundredths/, 'wrong column');
q = mk({ k: 'chg', w: 0, n: 3, b: '1.35', N: 10 });
ok(q.text === 'Ana buys 3 pens at £1.35 each and pays with a £10 note. How much change should Ana get?' && q.answerText === '£5.95', 'make: change from £10 for 3 × £1.35 is £5.95');
for (const a of ['5.95', '£5.95', '£ 5.95', 'change = £5.95', '5.95 pounds']) ok(q.check(a).correct, `checker-accept: £5.95 accepts "${a}"`);
hint(q, '4.05', /That is what the 3 items cost/, 'the cost');
hint(q, '8.65', /change for one item/, 'one item');
r = q.check('5,95'); ok(!r.correct && r.kind === 'parse' && /decimal point/.test(r.feedback), 'checker-parse: a decimal comma');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.,£/ -−<abc=;'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'ord', l: ['0.5', '0.45', '0.405'] }, 'silver'), mk({ k: 'pv', a: '36.472', p: -2 }, 'bronze')]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'decimals.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: decimals.js is ${bytes} bytes (budget 20 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-decimals: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.grids + stats.silver.grids + stats.gold.grids} place-value grids read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
