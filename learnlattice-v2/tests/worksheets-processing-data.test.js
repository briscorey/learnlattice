// Processing data generator (science, Criterion C): every answer recomputed, every level, the drawn tables and graphs,
// the worked steps, the answer checker. Verified INDEPENDENTLY of the skill: the printed question ("Results: Water
// temperature (°C) | Time to dissolve (s), trials 1 to 3. 20: 152, 148, 155; ...") is read here, the values are turned
// into whole numbers of their last decimal place here, and the mean, range, anomaly, percentage change, trend,
// percentage error, uncertainty, significant figures, graph type and rate are worked out here with integer arithmetic
// and half-up rounding. The printed answer must match a value formatted here. The table in the question's HTML, the
// anomaly marked in the answer key and worked solution, and the plotted means of the key's graph are read back.
// Run: node tests/worksheets-processing-data.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'processing-data.js'));
require(path.join(DIR, 'units.js')); // the online page loads it; q.unitGuard tells it this skill reads units itself
const SK = L.skills['processing-data'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const p10 = k => 10 ** k;
// a printed decimal as [whole number of its last place, decimal places]
const dec = s => { const [a, b = ''] = s.split('.'); return [+(a + b), b.length]; };
const fmt = (n, d) => { const s = String(Math.abs(n)).padStart(d + 1, '0'); return (n < 0 ? '−' : '') + (d ? s.slice(0, -d) + '.' + s.slice(-d) : s); };
// num/den rounded half-up to k decimal places, as a whole number of 10^-k; tie flagged
const rnd = (num, den, k) => { const x = num * p10(k); return { v: Math.floor((2 * x + den) / (2 * den)), tie: (2 * x) % (2 * den) === den }; };
const exact = (num, den, k) => (num * p10(k)) % den === 0;
let seedR = 13579;
function rand() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// read the results table in a question
function readTable(t) {
  let m;
  if ((m = t.match(/Results: (.+?) \| (.+?), trials 1 to 3( and mean)?\. (.+?)\. (?=[A-Z])/))) {
    const rows = m[4].split('; ').map(r => {
      const k = r.match(/^([^:]+): (\d+(?:\.\d+)?), (\d+(?:\.\d+)?), (\d+(?:\.\d+)?)(?:, mean (\?|\d+\.\d+))?$/);
      if (!k) throw new Error('row ' + r);
      return { x: k[1], t: [k[2], k[3], k[4]].map(dec), mean: k[5] };
    });
    const d = rows[0].t[0][1];
    rows.forEach(r => r.t.forEach(v => ok(v[1] === d, 'table: values not all to the same decimal places: ' + t)));
    rows.forEach(r => { r.v = r.t.map(v => v[0]); });
    const iu = (m[1].match(/\((.+)\)$/) || [])[1], du = (m[2].match(/\((.+)\)$/) || [])[1];
    return { kind: 'xy', ivh: m[1], dvh: m[2], iu, du, hasMean: !!m[3], rows, d, cat: !iu };
  }
  if ((m = t.match(/Results: (.+) \((.+)\), trials 1 to 3 and mean: (\S+), (\S+), (\S+), mean (\S+)\. /))) {
    const v = [m[3], m[4], m[5]].map(dec);
    return { kind: 'k', name: m[1], u: m[2], v: v.map(x => x[0]), d: v[0][1], mean: dec(m[6]) };
  }
  if ((m = t.match(/Results: Time \(s\): ([\d, ]+); Volume of gas \(cm³\): ([\d, ]+)\. /))) return { kind: 'gas', t: m[1].split(', ').map(Number), v: m[2].split(', ').map(Number) };
  throw new Error('no table in ' + t);
}
const md = d => Math.max(1, d);
const meanOf = (row, d) => rnd(row.reduce((a, b) => a + b, 0), 3 * p10(d), md(d)).v;
const spreadOK = (row, d) => Math.max(...row) - Math.min(...row) <= Math.max(1, 0.075 * row.reduce((a, b) => a + b, 0) / 3);
const rowOf = (T, x) => T.rows.findIndex(r => r.x === x);
const IVWORDS = { 'water temperature': ['°C', /temp/], 'length of wire': ['cm', /length/], 'light intensity': ['lux', /light/], 'ramp height': ['cm', /height/] };
const DVWORDS = { 'time to dissolve': 's', resistance: 'Ω', 'oxygen bubbles per minute': 'bubbles/min', 'speed at the bottom': 'm/s' };
const KNOWN = { 'Boiling point of water': [100, 0], 'Acceleration due to gravity': [981, 2], 'Density of aluminium': [270, 2], 'Speed of sound in air': [343, 0] };

// work one question out here: {kind, text (the printed answer), val (number), A (value of the anomaly), ...}
function solve(q) {
  const t = q.text, T = readTable(t), ask = t.slice(t.lastIndexOf('. ', t.search(/(Work out|What is|One result|Use the|Complete the|Should these|A calculator)[^.]*[.?"]*$/) ) + 2);
  let m, P = { T };
  const tableOK = () => T.rows.forEach(r => ok(spreadOK(r.v, T.d), 'spread: a row of repeats is not consistent (and no anomaly was asked): ' + t));
  if ((m = t.match(/Work out the mean (.+) for (.+) = (\S+) (\S+)\. Give your answer to (\d) decimal places?\.$/))) {
    const i = rowOf(T, m[3]), r = T.rows[i], k = +m[5]; tableOK();
    ok(k === md(T.d) && r.mean === '?' && T.rows.every((x, j) => j === i || x.mean === fmt(meanOf(x.v, T.d), k)), 'mean: the other means or the ? are wrong: ' + t);
    Object.assign(P, { kind: 'mean', text: fmt(meanOf(r.v, T.d), k), dp: k, row: i, rounded: !exact(r.v[0] + r.v[1] + r.v[2], 3 * p10(T.d), k) });
  } else if ((m = t.match(/Work out the range of the repeats for (.+) = (\S+) (\S+)\.$/))) {
    const r = T.rows[rowOf(T, m[2])].v; tableOK();
    Object.assign(P, { kind: 'range', text: fmt(Math.max(...r) - Math.min(...r), T.d), dp: T.d });
    ok(Math.max(...r) > Math.min(...r), 'range: zero range asked: ' + t);
  } else if ((m = t.match(/What is the (unit of the )?(independent|dependent) variable\?$/))) {
    tableOK();
    const iv = T.ivh.replace(/ \(.+\)$/, '').toLowerCase(), dv = T.dvh.replace(/ \(.+\)$/, '').toLowerCase();
    ok(IVWORDS[iv] && DVWORDS[dv] && IVWORDS[iv][0] === T.iu && DVWORDS[dv] === T.du, 'var: unknown header or unit: ' + t);
    const want = m[1] ? (m[2] === 'independent' ? T.iu : T.du) : (m[2] === 'independent' ? iv : dv);
    Object.assign(P, { kind: m[1] ? 'unit' : 'var', text: want, other: m[1] ? (m[2] === 'independent' ? T.du : T.iu) : (m[2] === 'independent' ? dv : iv) });
  } else if (/One result in the table is anomalous\./.test(t)) {
    // exactly one repeat clearly out of line: at least 20 % from the mean of the other two in its row; every other
    // repeat within 8 % of the mean of the other two
    const devs = r => r.map((v, j) => { const o = r.filter((x, k) => k !== j), om = (o[0] + o[1]) / 2; return Math.abs(v - om) / om; });
    const hit = T.rows.map((x, i) => i).filter(i => Math.max(...devs(T.rows[i].v)) >= 0.2);
    ok(hit.length === 1, 'anomaly: not exactly one row with a value 20 % or more from its repeats: ' + t);
    T.rows.forEach((x, i) => { if (i !== hit[0]) ok(x.v.every((v, j) => { const o = x.v.filter((y, k) => k !== j), om = (o[0] + o[1]) / 2; return Math.abs(v - om) <= Math.max(1, 0.08 * om); }), 'anomaly: another row has a doubtful value: ' + t); });
    const r = T.rows[hit[0]].v, dv = devs(r), j = dv.indexOf(Math.max(...dv)), a = r[j], o = r.filter((x, k) => k !== j);
    ok(dv.filter(x => x === dv[j]).length === 1 && Math.abs(o[0] - o[1]) <= Math.max(1, 0.075 * (o[0] + o[1]) / 2), 'anomaly: the other two repeats do not agree: ' + t);
    const rowsHit = hit;
    P.A = fmt(a, T.d); P.arow = rowsHit[0]; P.aj = j;
    if (/Which value is it\?$/.test(t)) Object.assign(P, { kind: 'anom', text: fmt(a, T.d), dp: T.d });
    else {
      m = t.match(/Give your answer to (\d) decimal places?\.$/); const k = +m[1];
      ok(k === md(T.d), 'anmean: decimal places: ' + t);
      const s = o[0] + o[1], R = rnd(s, 2 * p10(T.d), k);
      ok(!R.tie && exact(s, 2 * p10(T.d), k), 'anmean: the mean of the other two is not exact at the stated places: ' + t);
      Object.assign(P, { kind: 'anmean', text: fmt(R.v, k), dp: k, incl: (s + a) / 3 / p10(T.d) });
    }
  } else if ((m = t.match(/Use the means\. Work out the percentage (increase|decrease) in (.+) from (\S+) \S+ to (\S+) \S+\. Give your answer to 1 decimal place\.$/))) {
    tableOK();
    T.rows.forEach(r => ok(r.mean === fmt(meanOf(r.v, T.d), md(T.d)), 'pc: a printed mean is wrong: ' + t));
    const a = dec(T.rows[rowOf(T, m[3])].mean)[0], b = dec(T.rows[rowOf(T, m[4])].mean)[0];
    ok((b > a) === (m[1] === 'increase'), 'pc: increase or decrease named wrongly: ' + t);
    const R = rnd(Math.abs(b - a) * 100, a, 1); ok(!R.tie, 'pc: a rounding tie: ' + t);
    Object.assign(P, { kind: 'pc', text: fmt(R.v, 1), dp: 1, rounded: true, neg: b < a });
  } else if ((m = t.match(/Complete the sentence with one word: "As the (.+) increases, the (.+) ____\."$/))) {
    tableOK();
    const M = T.rows.map(r => dec(r.mean)[0]), up = M.every((x, i) => !i || x > M[i - 1]), down = M.every((x, i) => !i || x < M[i - 1]);
    ok(up !== down, 'trend: the means are not strictly one way: ' + t);
    ok(!T.cat, 'trend: categories have no trend: ' + t);
    Object.assign(P, { kind: 'trend', text: up ? 'increases' : 'decreases' });
  } else if (/Should these results go on a line graph or a bar chart\?/.test(t)) {
    tableOK();
    const numeric = T.rows.every(r => /^\d+$/.test(r.x));
    ok(numeric !== T.cat, 'graph: categories without units or numbers with units: ' + t);
    Object.assign(P, { kind: 'graph', text: numeric ? 'line graph' : 'bar chart', means: T.rows.map(r => dec(r.mean)[0]) });
  } else if ((m = t.match(/Work out the uncertainty in the mean for (.+) = (\S+) (\S+), as ± half the range of the repeats\.$/))) {
    tableOK();
    const r = T.rows[rowOf(T, m[2])].v, g = Math.max(...r) - Math.min(...r);
    ok(g > 0, 'unc: zero range: ' + t);
    Object.assign(P, { kind: 'unc', text: '±' + (g % 2 ? fmt(g * 5, T.d + 1) : fmt(g / 2, T.d)), dp: g % 2 ? T.d + 1 : T.d });
  } else if ((m = t.match(/A calculator gives the mean for (.+) = (\S+) (\S+) as (\S+)\. Write the mean to the same number of significant figures as the data\.$/))) {
    tableOK();
    const r = T.rows[rowOf(T, m[2])].v, s = r[0] + r[1] + r[2];
    ok(Math.abs(+m[4] - s / 3 / p10(T.d)) < 1e-6 && m[4].replace(/\D/g, '').length >= 9, 'sf: the calculator display is not the mean: ' + t);
    // significant figures of each printed repeat (no value below 1, no trailing zero on a whole number)
    const sfs = T.rows[rowOf(T, m[2])].t.map(([v, d]) => { const s2 = fmt(v, d); ok(!/^0/.test(s2) && (d || !/0$/.test(s2)), 'sf: an ambiguous number of significant figures: ' + t); return s2.replace('.', '').length; });
    ok(sfs.every(x => x === sfs[0]), 'sf: the repeats have different significant figures: ' + t);
    // round the mean to sfs[0] significant figures, here: digits before the point + decimals
    const R = rnd(s, 3 * p10(T.d), T.d);
    ok(fmt(R.v, T.d).replace('.', '').length === sfs[0], 'sf: the rounded mean changes its number of digits: ' + t);
    Object.assign(P, { kind: 'sf', text: fmt(R.v, T.d), dp: T.d, sf: sfs[0], rounded: true });
  } else if ((m = t.match(/Use the mean: the accepted value (?:at sea level |at 20 °C )?is (\S+) (\S+)\. Work out the percentage error\. Give your answer to 1 decimal place\.$/))) {
    const K = KNOWN[T.name]; ok(K && dec(m[1])[0] === K[0] && dec(m[1])[1] === K[1], 'perr: the accepted value is not the known one: ' + t);
    const k = md(T.d); ok(T.mean[1] === k && T.mean[0] === meanOf(T.v, T.d), 'perr: the printed mean is wrong: ' + t);
    const kv = K[0] * p10(k - K[1]), df = Math.abs(T.mean[0] - kv), R = rnd(df * 100, kv, 1);
    ok(df > 0 && !R.tie, 'perr: zero error or a tie: ' + t);
    ok(Math.abs(T.mean[0] - kv) / kv < 0.1, 'perr: an unrealistic measurement: ' + t);
    Object.assign(P, { kind: 'perr', text: fmt(R.v, 1), dp: 1, rounded: true });
  } else if ((m = t.match(/Work out the mean rate of gas production between (\d+) s and (\d+) s, in cm³\/s\. Round to 2 decimal places if you need to\.$/))) {
    const i = T.t.indexOf(+m[1]), j = T.t.indexOf(+m[2]), dV = T.v[j] - T.v[i], dT = T.t[j] - T.t[i];
    ok(T.v.every((v, k) => !k || v >= T.v[k - 1]) && T.v[0] === 0, 'rate: the gas volumes do not rise from 0: ' + t);
    ok(i >= 0 && j > i && dV > 0, 'rate: times: ' + t);
    let text;
    if (exact(dV, dT, 2)) { text = String(dV / dT); ok(!/e/.test(text) && (text.split('.')[1] || '').length <= 2, 'rate: exact form: ' + t); }
    else { const R = rnd(dV, dT, 2); ok(!R.tie, 'rate: a tie: ' + t); text = fmt(R.v, 2); }
    Object.assign(P, { kind: 'rate', text, dp: 2, rounded: !exact(dV, dT, 2) });
  } else throw new Error('unknown ask: ' + ask);
  return P;
}

// read back a span table from HTML: header cells and body cells with classes
function tableCells(h) {
  const m = h.match(/<span class="wpd-tb[^"]*" style="--c:(\d+)" aria-hidden="true">(.*?)<\/span>/); if (!m) return null;
  return { c: +m[1], body: [...m[2].matchAll(/<i class="([^"]*)">([^<]*)<\/i>/g)].map(x => ({ cls: x[1], t: x[2] })) };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 120, NQ = 30, stats = {};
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
        try { P = solve(q); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(q.answerText === P.text, `value: printed ${q.answerText}, computed ${P.text}: ${tag}`);
        const all = [q.text, q.html, q.answerHtml, ...q.steps.map(x => L.stepHtml(x))].join(' ');
        ok(!/NaN|undefined|Infinity|null|−0(?![.\d])|\[object/.test(all), `junk: NaN, undefined or −0 in the question: ${tag}`);
        ok(strip(q.answerHtml).startsWith(q.answerText), `html: the answer html does not start with the answer: ${tag}`);
        ok(strip(q.html).includes(q.text.slice(q.text.lastIndexOf('Results:'))) && strip(q.html).endsWith('Answer'), `html: the text equivalent or answer line is missing: ${tag}`);
        // the drawn table holds the printed values
        const TC = tableCells(q.html), T = P.T;
        if (T.kind === 'xy') {
          const cells = TC && TC.body.filter(c => /wpd-t\b/.test(c.cls)).map(c => c.t), want = T.rows.flatMap(r => r.t.map(([v, d]) => fmt(v, d)));
          ok(TC && cells.join() === want.join() && TC.body.filter(c => /wpd-x/.test(c.cls)).map(c => c.t).join() === T.rows.map(r => r.x).join(), `table: the drawn table differs from the text: ${tag}`);
          if (T.hasMean) ok(TC.body.filter(c => /wpd-m\b/.test(c.cls)).map(c => c.t).join() === T.rows.map(r => r.mean).join(), `table: the drawn means differ: ${tag}`);
          ok(!/wpd-an/.test(q.html), `table: the question shows the anomaly: ${tag}`);
        } else if (T.kind === 'gas') ok(TC && TC.body.length === T.t.length * 2, `table: the gas table: ${tag}`);
        // accepted forms
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.dp !== undefined) {
          forms.push('answer = ' + q.answerText.replace('±', ''));
          if (P.kind === 'unc') forms.push(q.answerText.slice(1), '+/-' + q.answerText.slice(1), '+-' + q.answerText.slice(1));
          if (P.kind === 'pc' || P.kind === 'perr') forms.push(q.answerText + '%', q.answerText + ' %');
          if (P.kind === 'pc' && P.neg) forms.push('-' + q.answerText);
          if (P.kind === 'rate') forms.push(q.answerText + ' cm³/s', q.answerText + ' cm3/s');
          if (T.du === 's' && ['mean', 'range', 'anom', 'anmean', 'sf'].includes(P.kind)) forms.push(q.answerText + ' s', q.answerText + ' seconds');
        }
        if (P.kind === 'trend') forms.push(P.text === 'increases' ? 'increase' : 'decrease', P.text === 'increases' ? 'goes up' : 'goes down', P.text.toUpperCase());
        if (P.kind === 'graph') forms.push(P.text.split(' ')[0], P.text === 'bar chart' ? 'bar graph' : 'a line graph');
        if (P.kind === 'var') forms.push('the ' + P.text, { 'water temperature': 'temperature', 'length of wire': 'length', 'light intensity': 'intensity', 'ramp height': 'height', 'time to dissolve': 'time', resistance: 'Resistance', 'oxygen bubbles per minute': 'bubbles', 'speed at the bottom': 'speed' }[P.text]);
        if (P.kind === 'unit') forms.push({ '°C': 'degrees celsius', s: 'seconds', cm: 'centimetres', 'Ω': 'ohms', lux: 'lx', 'bubbles/min': 'bubbles per minute', 'm/s': 'metres per second' }[P.text], '(' + P.text + ')');
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong answers: a hint, never "Correct"
        if (P.dp !== undefined) {
          const w = +q.answerText.replace('±', '');
          for (const x of [w + 1, w * 2 + 3, w + 10]) { const r = q.check(String(+x.toFixed(4))); ok(!r.correct && strip(r.feedback).length > 15, `reject: "${x}" accepted or no hint: ${tag}`); }
          if (P.rounded && P.kind !== 'sf') { const r = q.check(w.toFixed(P.dp + 2 > 6 ? 6 : P.dp + 2).replace(/0+$/, '') + '7'); ok(!r.correct, `reject: a longer number accepted: ${tag}`); }
          if (P.kind === 'sf') { const r = q.check(w.toFixed(P.dp + 1)); ok(!r.correct && /significant/.test(r.feedback), `sf: too many figures not flagged: ${tag}`); }
          if (P.kind === 'anmean') { const r = q.check(P.incl.toFixed(P.dp)); ok(!r.correct, `anmean: the mean with the anomaly accepted: ${tag}`);
            const r2 = q.check(P.A); ok(!r2.correct && /anomaly/.test(r2.feedback), `anmean: the anomaly itself gets no hint: ${tag}`); }
          if (P.kind === 'anom') T.rows.forEach((r2, i) => r2.t.forEach(([v, d], j) => { if (i !== P.arow || j !== P.aj) { const r = q.check(fmt(v, d)); ok(!r.correct, `anom: a normal value accepted: ${tag}`); } }));
          if (P.kind === 'unc') { const r = q.check(String(2 * w)); ok(!r.correct && /half/.test(r.feedback), `unc: the full range gets no hint: ${tag}`); }
        } else {
          const bad = { trend: P.text === 'increases' ? 'decreases' : 'increases', graph: P.text === 'line graph' ? 'bar chart' : 'line graph', var: P.other, unit: P.other }[P.kind];
          const r = q.check(bad); ok(!r.correct && r.feedback.length > 15, `reject: "${bad}" accepted or no hint: ${tag}`);
        }
        // the worked solution and the key
        const Hs = q.steps.map(x => L.stepHtml(x)), sol = Hs.join(' ');
        ok(strip(Hs[Hs.length - 1]).includes(q.answerText), `steps: the last line does not give the answer: ${tag}`);
        if (P.kind === 'anom' || P.kind === 'anmean') {
          const an = [...sol.matchAll(/<i class="wpd-t[^"]*wpd-an[^"]*">([^<]+)<\/i>/g)].map(x => x[1]);
          ok(an.length === 1 && an[0] === P.A, `key: the worked solution does not mark the anomaly ${P.A}: ${tag}`);
          const ka = [...q.answerHtml.matchAll(/<i class="wpd-an">([^<]+)<\/i>/g)].map(x => x[1]);
          ok(ka.length === 1 && ka[0] === P.A, `key: the answer key does not mark the anomaly ${P.A}: ${tag}`);
        }
        if (P.kind === 'mean') ok(new RegExp(`÷ 3 = `).test(strip(sol)), `steps: no ÷ 3: ${tag}`);
        if (P.kind === 'graph' || P.kind === 'trend') {
          const g = (P.kind === 'graph' ? q.answerHtml : sol).match(/<svg class="wpd-gr"[^>]*>(.*?)<\/svg>/);
          ok(g, `graph: no graph: ${tag}`);
          if (g) {
            const base = +g[1].match(/<path class="wpd-ax" d="M[\d.]+ [\d.]+V([\d.]+)H/)[1];
            const ticks = [...g[1].matchAll(/<text class="wpd-yt" x="[\d.]+" y="([\d.]+)">([\d.]+)<\/text>/g)].map(x => ({ y: +x[1] - 4, v: +x[2] }));
            const top = ticks[ticks.length - 1], per = (base - top.y) / top.v;  // pixels per unit
            ok(ticks.every((k, i) => Math.abs(base - k.y - per * k.v) < 0.11), `graph: the y-axis ticks are not evenly spaced from 0: ${tag}`);
            const M = T.rows.map(r => dec(r.mean)), ys = T.cat ? [...g[1].matchAll(/<rect class="wpd-bar[^"]*" x="[\d.]+" y="([\d.]+)"/g)].map(x => +x[1])
              : g[1].match(/<polyline class="wpd-ln" points="([^"]+)"/)[1].split(' ').map(p => +p.split(',')[1]);
            ok(ys.length === M.length && ys.every((y, i) => Math.abs(base - y - per * M[i][0] / p10(M[i][1])) < 0.11), `graph: the plotted means are not at their values: ${tag}`);
            ok(top.v >= Math.max(...M.map(x => x[0] / p10(x[1]))) && ticks.length <= 11, `graph: the axis does not reach the largest mean: ${tag}`);
            if (P.kind === 'graph') ok(T.cat ? ys.length && !/wpd-ln/.test(g[1]) : !/wpd-bar/.test(g[1]), `graph: the key draws the wrong kind of graph: ${tag}`);
          }
        }
        // level rules
        const LV = { bronze: ['mean', 'range', 'var', 'unit'], silver: ['anom', 'anmean', 'pc', 'trend'], gold: ['perr', 'unc', 'sf', 'graph', 'rate'] };
        ok(LV[level].includes(P.kind), `level: ${P.kind} on a ${level} sheet: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['mean', 'range', 'var', 'unit'].every(k => share('bronze', k) > 0.1), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['anom', 'anmean', 'pc', 'trend'].every(k => share('silver', k) > 0.12), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['perr', 'unc', 'sf', 'graph', 'rate'].every(k => share('gold', k) > 0.1), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm === 0, `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples, the accepted forms and the classic mistakes ──
const mk = z => SK.make(JSON.parse(JSON.stringify(z)));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const TT = { c: 'T', d: 0, xs: [20, 30, 40, 50], rows: [[152, 148, 155], [121, 118, 120], [96, 95, 97], [77, 75, 76]] };
q = mk({ ...TT, k: 'mean', i: 0 });
ok(q.answerText === '151.7' && /455 ÷ 3 = 151\.666… = 151\.7/.test(strip(q.steps.map(x => L.stepHtml(x)).join(' '))), 'example 1: mean of 152, 148, 155 is 151.7');
hint(q, '455', /total/, 'the total'); hint(q, '227.5', /divide by 3/, 'divided by 2'); hint(q, '151.6', /rounding/, 'cut off');
hint(q, '151.67', /round to 1 decimal place/, 'too many places');
for (const a of ['151.7', '151.7 s', 'mean = 151.7']) ok(q.check(a).correct, `accept: example 1 "${a}"`);
ok(q.check('151.7 cm').kind === 'unit', 'units: a wrong unit is flagged (the skill reads units itself, q.unitGuard)');
q = mk({ ...TT, k: 'range', i: 0 }); ok(q.answerText === '7', 'example 1: range 155 − 148 = 7'); hint(q, '155', /largest/, 'the largest');
q = mk({ ...TT, k: 'var', w: 0 }); ok(q.answerText === 'water temperature', 'example 1: independent variable');
for (const a of ['temperature', 'Water temperature (°C)', 'the temperature of the water']) ok(q.check(a).correct, `accept: iv "${a}"`);
hint(q, 'time to dissolve', /dependent variable/, 'the dv');
q = mk({ ...TT, k: 'var', w: 3 }); ok(q.answerText === 's', 'example 1: unit s');
for (const a of ['s', 'seconds', 'sec', '(s)']) ok(q.check(a).correct, `accept: unit "${a}"`);
hint(q, '°C', /other variable/, 'the iv unit');
const TA = { c: 'T', d: 0, xs: [20, 30, 40, 50], rows: [[152, 148, 155], [121, 168, 120], [96, 95, 97], [77, 75, 76]] };
q = mk({ ...TA, k: 'anom', i: 1, t: 1 }); ok(q && q.answerText === '168', 'example 2: the anomaly is 168');
hint(q, '121', /fits/, 'a normal value');
q = mk({ ...TA, k: 'anmean', i: 1, t: 1 }); ok(q && q.answerText === '120.5', 'example 2: mean without the anomaly (121 + 120) ÷ 2 = 120.5');
hint(q, '136.3', /includes the anomaly/, 'with the anomaly'); hint(q, '168', /anomaly/, 'the anomaly'); hint(q, '80.3', /divide by 2/, 'divided by 3');
ok(SK.make({ c: 'T', d: 0, xs: [20, 30, 40, 50], rows: [[152, 148, 155], [121, 130, 120], [96, 95, 97], [77, 75, 76]], k: 'anom', i: 1, t: 1 }) === null, 'anomaly: never asked when the odd value is only a little out');
const TM = { ...TT, rows: [[152, 148, 155], [121, 118, 120], [96, 95, 97], [77, 75, 76]] };
q = mk({ ...TM, k: 'pc', i: 0, j: 3 }); ok(q && q.answerText === '49.9' && /percentage decrease/.test(q.text), 'example 2: 151.7 to 76.0 is a 49.9 % decrease');
for (const a of ['49.9', '49.9%', '-49.9', '−49.9 %']) ok(q.check(a).correct, `accept: pc "${a}"`);
hint(q, '75.7', /change/, 'the change'); hint(q, '99.6', /starting mean/, 'divided by the end'); hint(q, '50.1', /Take away 100/, 'new as a % of old');
q = mk({ ...TM, k: 'trend' }); ok(q.answerText === 'decreases', 'example 2: trend decreases');
for (const a of ['decreases', 'decrease', 'goes down', 'gets smaller', 'falls']) ok(q.check(a).correct, `accept: trend "${a}"`);
hint(q, 'increases', /means/, 'the opposite'); r = q.check('it changes'); ok(!r.correct && r.kind === 'parse', 'trend: another word gets the one-word hint');
q = mk({ k: 'perr', c: 0, rows: [[986, 984, 991]] }); ok(q && q.answerText === '1.3' && /mean 98\.7/.test(q.text), 'example 3: boiling point 98.7 °C, 1.3 % error');
hint(q, '1.32', /round/, 'too many places'); hint(q, '1.317', /round/, 'calculator');
q = mk({ k: 'perr', c: 1, rows: [[1007, 1001, 1002]] }); ok(q && q.answerText === '2.2', 'example 3: g = 10.03, 2.2 % error');
hint(q, '0.22', /difference/, 'the difference'); hint(q, '2.19', /round/, 'too many');
q = mk({ ...TT, k: 'unc', i: 0 }); ok(q.answerText === '±3.5', 'example 3: uncertainty ± 7 ÷ 2 = ±3.5');
for (const a of ['±3.5', '3.5', '+/- 3.5', '± 3.5 s']) ok(q.check(a).correct, `accept: unc "${a}"`);
hint(q, '7', /half/, 'the range');
q = mk({ c: 'W', d: 2, xs: [10, 20, 30, 40], rows: [[61, 62, 64], [124, 125, 128], [185, 188, 186], [247, 250, 246]], k: 'sf', i: 3 });
ok(q && q.answerText === '2.48' && /as 2\.476666667\./.test(q.text), 'example 3: 2.476666667 to 3 s.f. is 2.48');
hint(q, '2.477', /Too many significant figures/, 'too many'); hint(q, '2.5', /round|significant/, 'too few');
q = mk({ c: 'CT', d: 0, xs: ['icing sugar', 'caster sugar', 'granulated sugar', 'sugar cube'], rows: [[21, 20, 22], [36, 35, 37], [55, 57, 56], [131, 128, 130]], k: 'graph' });
ok(q.answerText === 'bar chart' && /<rect class="wpd-bar/.test(q.answerHtml), 'example 3: type of sugar is a bar chart');
hint(q, 'line graph', /categories/, 'line for categories');
q = mk({ ...TM, k: 'graph' }); ok(q.answerText === 'line graph', 'example 3: water temperature is a line graph');
q = mk({ k: 'rate', g: { t: [0, 10, 20, 30, 40, 50, 60], v: [0, 24, 41, 52, 60, 65, 68] }, i: 1, j: 3 });
ok(q.answerText === '1.4', 'example 3: (52 − 24) ÷ 20 = 1.4 cm³/s');
hint(q, '28', /Divide it by the time/, 'the change'); hint(q, '1.73', /change in volume between/, '52 ÷ 30');
q = mk({ k: 'rate', g: { t: [0, 10, 20, 30, 40, 50, 60], v: [0, 24, 41, 52, 60, 65, 68] }, i: 0, j: 3 }); ok(q.answerText === '1.73', 'rate: 52 ÷ 30 = 1.73 (2 d.p.)');
for (const bad of ['', 'abc', '5 5', '1/0', '--3', '12,5']) { r = mk({ ...TT, k: 'mean', i: 0 }).check(bad); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `parse: "${bad}" gets a friendly message`); }
for (let i = 0; i < 3000; i++) {
  const chars = '0123456789.,±+-/% sabcdeinr°'; let s = ''; const len = 1 + Math.floor(rand() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rand() * chars.length)];
  for (const qq of [mk({ ...TT, k: 'mean', i: 0 }), mk({ ...TM, k: 'trend' }), mk({ ...TT, k: 'var', w: 2 }), mk({ ...TT, k: 'unc', i: 0 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'processing-data.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 24 * 1024, `size: processing-data.js is ${bytes} bytes (budget 24 KB: results tables, graphs, eleven kinds of question)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-processing-data: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly; ` +
  `gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
