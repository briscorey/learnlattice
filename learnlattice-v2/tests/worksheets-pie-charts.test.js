// Pie charts generator: every answer recomputed, every level, the drawn charts, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine: the printed question ("The pie chart shows how 120 students
// travel to school. Angles: walk 90°, bus 135°, car 135°. How many students chose walk?", a frequency table given as
// "Frequencies: walk 5, bus 8", a half-finished table "walk 8 and 96°, bus 5 and ?", two schools' charts, a table of
// percentages) is read here and the fraction, percentage, frequency, angle, total or school worked out here with
// integer arithmetic; the printed answer must match a value formatted here. Each SVG sector is read back from its
// path (start and end points on the circle, the large-arc flag) and must have the angle in the text, in order,
// clockwise from 12 o'clock, with the labels written in it. The worked solution's tables and highlighted sectors are
// read back too.
// Run: node tests/worksheets-pie-charts.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'pie-charts.js'));
const SK = L.skills['pie-charts'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
const fracText = (n, d) => { const k = g(n, d); return d / k === 1 ? String(n / k) : `${n / k}/${d / k}`; };
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const sum = a => a.reduce((x, y) => x + y, 0);
let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// "walk 90°, bus ?, car 150°" -> [{n, v}] (v null for ?)
const pairs = (s, unit) => s.split(', ').map(p => { const m = p.match(new RegExp(`^([a-z]+) (\\?|\\d+(?=${unit}$))(?:${unit})?$`)); if (!m) throw new Error('bad pair ' + p); return { n: m[1], v: m[2] === '?' ? null : +m[2] }; });
// read a printed question -> {kind, charts: [[angles]], want, type}
function readQ(t) {
  let m;
  if ((m = t.match(/^The pie chart shows (.+?)\. Angles: (.+?)\. (.+)$/))) {
    const lead = m[1], P = pairs(m[2], '°'), ask = m[3], nm = P.map(p => p.n), a = P.map(p => p.v), N = (lead.match(/ (\d+) [a-z]+/) || [])[1];
    const idx = n => { const i = nm.indexOf(n); if (i < 0) throw new Error('no sector ' + n); return i; };
    let k;
    if ((k = ask.match(/^What fraction of the ([a-z]+) (?:chose |said they (?:travel by )?)([a-z]+)\?$/))) return { kind: 'frac', nm, a, want: fracText(a[idx(k[2])], 360), i: idx(k[2]) };
    if ((k = ask.match(/^What percentage of the ([a-z]+) (?:chose |said they (?:travel by )?)([a-z]+)\?$/))) { const v = a[idx(k[2])] * 100; ok(v % 360 === 0, 'pct: the percentage is not whole: ' + t); return { kind: 'pct', nm, a, want: v / 360 + '%', i: idx(k[2]) }; }
    if ((k = ask.match(/^Which choice was the (most|least) popular\?$/))) {
      const v = k[1] === 'most' ? Math.max(...a) : Math.min(...a); ok(a.filter(x => x === v).length === 1, 'tie: two sectors share the ' + k[1] + ' popular: ' + t);
      return { kind: k[1] === 'most' ? 'big' : 'small', nm, a, want: nm[a.indexOf(v)], i: a.indexOf(v), noLab: true };
    }
    if ((k = ask.match(/^How many ([a-z]+) (?:chose |said they (?:travel by )?)([a-z]+)\?$/)) && N) {
      const i = idx(k[2]); ok(a.every(x => x * N % 360 === 0), 'freq: a sector is not a whole number of ' + k[1] + ': ' + t);
      return { kind: 'freq', nm, a, N: +N, want: String(a[i] * N / 360), i };
    }
    if ((k = ask.match(/^Work out the angle for ([a-z]+)\.$/))) {
      const i = idx(k[1]); ok(a.filter(x => x === null).length === 1 && a[i] === null, 'missa: the ? is not the asked sector: ' + t);
      const v = 360 - sum(a.filter(x => x !== null)); const full = a.slice(); full[i] = v;
      return { kind: 'missa', nm, a: full, q: i, want: v + '°', i };
    }
    if ((k = ask.match(/^The ([a-z]+) sector stands for (\d+) ([a-z]+)\. How many ([a-z]+) (are there altogether|(?:chose |said they (?:travel by )?)([a-z]+))\?$/))) {
      const i = idx(k[1]), f = +k[2]; ok(a[i] % f === 0 && 360 % (a[i] / f) === 0, 'ft: the angle for one is not whole: ' + t);
      const each = a[i] / f;
      ok(a.every(x => x % each === 0), 'ft: another sector is not a whole number: ' + t);
      if (k[6]) { const j = idx(k[6]); ok(j !== i, 'fb: asks about the given sector: ' + t); return { kind: 'fb', nm, a, want: String(a[j] / each), i: j }; }
      return { kind: 'ft', nm, a, want: String(360 / each), i };
    }
    throw new Error('unknown pie question ' + t);
  }
  if ((m = t.match(/^The table shows (.+?)\. Frequencies: (.+?)\. A pie chart is drawn\. (How many degrees stand for one ([a-z]+)\?|Work out the angle for ([a-z]+)\.)$/))) {
    const P = pairs(m[2], ''), f = P.map(p => p.v), nm = P.map(p => p.n), N = sum(f);
    ok(360 % N === 0, 'table: the total does not divide 360: ' + t);
    if (m[4]) return { kind: 'per', nm, f, N, want: 360 / N + '°' };
    const i = nm.indexOf(m[5]); return { kind: 'ang', nm, f, N, i, want: f[i] * 360 / N + '°', a: f.map(x => x * 360 / N) };
  }
  if ((m = t.match(/^A pie chart is being drawn of (.+?)\. Frequencies and angles: (.+?)\. Work out the (angle|frequency) for ([a-z]+)\.$/))) {
    const R = m[2].split(', ').map(s => { const k = s.match(/^([a-z]+) (\?|\d+) and (\?|\d+)°?$/); return { n: k[1], f: k[2] === '?' ? null : +k[2], a: k[3] === '?' ? null : +k[3] }; });
    const full = R.filter(r => r.f !== null && r.a !== null);
    ok(full.length >= 1 && R.filter(r => r.f === null).length === 1 && R.filter(r => r.a === null).length === 1, 'tb: not one ? of each: ' + t);
    const each = full[0].a / full[0].f; ok(Number.isInteger(each) && full.every(r => r.a === r.f * each), 'tb: the complete rows disagree: ' + t);
    const i = R.findIndex(r => r.n === m[4]), r = R[i];
    const fa = R.map(x => x.f !== null ? x.f : x.a / each); ok(sum(fa) * each === 360, 'tb: the full table is not 360°: ' + t);
    if (m[3] === 'angle') { ok(r.a === null, 'tb: asks for a known angle: ' + t); return { kind: 'tba', nm: R.map(x => x.n), want: r.f * each + '°', i, f: fa, each }; }
    ok(r.f === null && Number.isInteger(r.a / each), 'tb: the frequency is not whole: ' + t);
    return { kind: 'tbf', nm: R.map(x => x.n), want: String(r.a / each), i, f: fa, each };
  }
  if ((m = t.match(/^The pie charts show (.+?) at two schools\. (.+?) has (\d+) students: (.+?)\. (.+?) has (\d+) students: (.+?)\. (Which school had more students who (?:chose |said they (?:travel by )?)([a-z]+)\?|How many more students (?:chose |said they (?:travel by )?)([a-z]+) at (.+?) than at (.+?)\?)$/))) {
    const sc = [m[2], m[5]], Ns = [+m[3], +m[6]], P = [pairs(m[4], '°'), pairs(m[7], '°')], nm = P[0].map(p => p.n);
    ok(P[1].map(p => p.n).join() === nm.join(), 'cmp: the two charts have different categories: ' + t);
    const A = P.map(p => p.map(x => x.v)), c = m[9] || m[10], i = nm.indexOf(c);
    A.forEach((a, s) => ok(a.every(x => x * Ns[s] % 360 === 0), 'cmp: a sector is not a whole number of students: ' + t));
    const f = A.map((a, s) => a[i] * Ns[s] / 360);
    ok(f[0] !== f[1], 'cmp: the same number at both schools: ' + t);
    const mo = f[0] > f[1] ? 0 : 1;
    if (m[9]) return { kind: 'cmpw', two: true, A, Ns, sc, nm, i, want: sc[mo], misc: (A[0][i] > A[1][i]) !== (mo === 0) };
    ok(m[11] === sc[mo] && m[12] === sc[1 - mo], 'cmpd: asks for a negative difference: ' + t);
    return { kind: 'cmpd', two: true, A, Ns, sc, nm, i, want: String(f[mo] - f[1 - mo]), misc: (A[0][i] > A[1][i]) !== (mo === 0) };
  }
  if ((m = t.match(/^The table shows (.+?) as percentages\. Percentages: (.+?)\. A pie chart is drawn\. Work out the angle for ([a-z]+)\.$/))) {
    const P = pairs(m[2], '%'), p = P.map(x => x.v), nm = P.map(x => x.n), i = nm.indexOf(m[3]);
    ok(sum(p) === 100, 'pa: the percentages do not add to 100: ' + t);
    ok(p[i] * 360 % 100 === 0, 'pa: the angle is not whole: ' + t);
    return { kind: 'pa', nm, p, i, want: p[i] * 360 / 100 + '°', a: p.map(x => x * 360 / 100) };
  }
  throw new Error('unknown question ' + t);
}

// read each pie in an html fragment: [{sectors: [{c, a, large, cls}], labels: [text]}]
function pies(h) {
  return h.split('<svg class="wpc-pie"').slice(1).map(s => {
    s = s.slice(0, s.indexOf('</svg>'));
    const sec = [...s.matchAll(/<path class="wpc-s wpc-c(\d)([^"]*)" d="M86 86L([\d.]+) ([\d.]+)A60 60 0 ([01]) 1 ([\d.]+) ([\d.]+)Z"\/>/g)].map(m => {
      const ang = (x, y) => (Math.atan2(x - 86, 86 - y) * 180 / Math.PI + 360) % 360;
      const a0 = ang(+m[3], +m[4]), a1 = ang(+m[6], +m[7]);
      let a = (a1 - a0 + 360) % 360; if (a < 0.01) a = 360;
      return { c: +m[1], cls: m[2], a0, a, large: m[5] === '1', r0: Math.hypot(+m[3] - 86, +m[4] - 86), r1: Math.hypot(+m[6] - 86, +m[7] - 86) };
    });
    const labels = [...s.matchAll(/<text class="wpc-t[^"]*" x="[\d.]+" y="[\d.]+" dy="\.35em">([^<]+)<\/text>/g)].map(m => m[1]);
    const ra = (s.match(/class="wpc-rt"/g) || []).length;
    return { sec, labels, ra };
  });
}
function checkPie(p, a, tag, o) {
  o = o || {};
  if (!ok(p && p.sec.length === a.length, `svg: ${p ? p.sec.length : 0} sectors drawn for ${a.length} angles: ${tag}`)) return;
  let t = 0;
  p.sec.forEach((s, i) => {
    ok(s.c === i && Math.abs(s.a - a[i]) < 0.05 && Math.abs(((s.a0 - t + 540) % 360) - 180) < 0.05 && s.large === (a[i] > 180) && Math.abs(s.r0 - 60) < 0.02 && Math.abs(s.r1 - 60) < 0.02,
      `svg: sector ${i} is drawn ${s.a.toFixed(2)}° from ${s.a0.toFixed(2)}°, not ${a[i]}° from ${t}°: ${tag}`);
    t += a[i];
  });
  ok(p.ra === a.filter(x => x === 90).length, `svg: right-angle marks ${p.ra} for ${a.filter(x => x === 90).length} right angles: ${tag}`);
  if (o.noLab) ok(p.labels.length === 0, `svg: angles written on a "which is biggest" chart: ${tag}`);
  else ok(p.labels.join() === a.map((x, i) => i === o.q ? '?' : x + '°').join(), `svg: labels ${p.labels} are not the angles: ${tag}`);
  if (o.hl != null) ok(p.sec.every((s, i) => (i === o.hl) === /wpc-hl/.test(s.cls)), `svg: the highlighted sector is not ${o.hl}: ${tag}`);
}
function table(h) {
  const st = h.indexOf('<span class="wpc-tb"'); if (st < 0) return null;
  const m = h.slice(st).match(/^<span class="wpc-tb" style="--c:(\d+)" aria-hidden="true">(.*?<\/(?:b|i)>)<\/span>/); if (!m) return null;
  const c = +m[1], body = m[2];
  const cells = [...body.matchAll(/<(b|i)( class="([^"]*)")?>(.*?)<\/\1>/g)].map(x => ({ tag: x[1], cls: x[3] || '', t: strip(x[4]) }));
  const head = cells.slice(0, c).map(x => x.t), bodyC = cells.slice(c).filter(x => x.tag === 'i'), foot = cells.slice(c).filter(x => x.tag === 'b').map(x => x.t), rows = [], hl = [];
  for (let i = 0; i < bodyC.length; i += c) { const r = bodyC.slice(i, i + c); rows.push(r.map(x => x.t)); if (r.some(x => /wpc-hl/.test(x.cls))) hl.push(rows.length - 1); }
  return { c, head, rows, hl, foot };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
const KINDS = { bronze: ['frac', 'pct', 'big', 'small', 'freq'], silver: ['per', 'ang', 'missa', 'tba', 'tbf'], gold: ['cmpw', 'cmpd', 'freq', 'ft', 'fb', 'pa'] };
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, pies: 0, misc: 0, cmp: 0 };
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
        ok(KINDS[level].includes(P.kind), `level: ${P.kind} is not a ${level} question: ${tag}`);
        ok(q.answerText === P.want, `value: printed ${q.answerText}, computed ${P.want}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html reads ${strip(q.answerHtml)}: ${tag}`);
        ok(!/NaN|undefined|null|Infinity|-0\b/.test(q.text + q.html + q.answerText + q.steps.map(x => L.stepHtml(x)).join('')), `junk: NaN, undefined or −0 printed: ${tag}`);
        // every chart: whole degrees, ≥ 18°, adding to 360°
        const charts = P.two ? P.A : P.a ? [P.a] : [];
        charts.forEach(a => ok(a.every(x => Number.isInteger(x) && x >= 18) && sum(a) === 360 && a.length >= 3 && a.length <= 5, `angles: not 3 to 5 whole angles of 18° or more adding to 360°: ${tag}`));
        if (level === 'bronze') ok(P.a.every(x => x % 18 === 0 || x % 15 === 0), `bronze: angles are not nice multiples: ${tag}`);
        // the question as drawn
        const H = q.html, D = pies(H);
        ok(strip(H).endsWith('Answer') && strip(H).includes(q.text.split('. ').pop()), `html: the ask or answer line is missing: ${tag}`);
        ok(/wpc-sr">(Angles|Frequencies|Percentages|[A-Z])/.test(H), `a11y: no text equivalent of the chart or table: ${tag}`);
        if (P.two) { ok(D.length === 2, `svg: two schools but ${D.length} charts: ${tag}`); D.forEach((p, s) => checkPie(p, P.A[s], tag)); st.pies += 2; st.cmp++; if (P.misc) st.misc++; }
        else if (['frac', 'pct', 'big', 'small', 'freq', 'missa', 'ft', 'fb'].includes(P.kind)) { ok(D.length === 1, `svg: ${D.length} charts: ${tag}`); checkPie(D[0], P.a, tag, { noLab: P.noLab, q: P.q }); st.pies++; }
        else {
          ok(D.length === 0, `svg: a chart drawn in a table question: ${tag}`);
          const T = table(H);
          if (P.kind === 'pa') ok(T && T.rows.every((r, i) => r[0] === P.nm[i] && r[1] === P.p[i] + '%'), `table: the percentage table differs: ${tag}`);
          else if (P.kind === 'per' || P.kind === 'ang') ok(T && T.rows.every((r, i) => r[0] === P.nm[i] && +r[1] === P.f[i]), `table: the frequency table differs: ${tag}`);
          else ok(T && T.rows.length === P.nm.length && T.rows.filter(r => r.includes('?')).length === 2, `table: the half-finished table differs: ${tag}`);
        }
        // the key names the colours in order
        if (D.length) { const keys = [...H.matchAll(/<i class="wpc-k wpc-c(\d)[^"]*">([a-z]+)<\/i>/g)]; ok(keys.length === P.nm.length && keys.every((k, i) => +k[1] === i && k[2] === P.nm[i]), `key: the colour key does not match the sectors: ${tag}`); }
        // accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText + ' ', 'answer = ' + q.answerText];
        if (/°$/.test(P.want)) forms.push(P.want.slice(0, -1), P.want.slice(0, -1) + ' degrees');
        if (/%$/.test(P.want)) forms.push(P.want.slice(0, -1), P.want.slice(0, -1) + ' %');
        if (/^\d+$/.test(P.want) && !P.two) forms.push(P.want + ' ' + (q.text.match(/How many ([a-z]+)/) || [, ''])[1]);
        if (P.kind === 'big' || P.kind === 'small' || P.kind === 'cmpw') forms.push(P.want.toUpperCase(), 'the ' + P.want);
        if (P.kind === 'cmpw') forms.push(P.want + ' school', P.want.toLowerCase());
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong answers get a hint, never "Correct"
        if (P.kind === 'big' || P.kind === 'small') P.nm.filter(n => n !== P.want).forEach(n => { const r = q.check(n); ok(!r.correct && r.feedback.length > 15, `reject: "${n}" accepted: ${tag}`); });
        else if (P.kind === 'cmpw') { const r = q.check(P.sc.find(x => x !== P.want)); ok(!r.correct && /different totals/.test(r.feedback), `reject: the other school accepted: ${tag}`); }
        else if (P.kind === 'frac') {
          const [n, d] = P.want.split('/').map(Number);
          if (d) { let r = q.check(`${n * 2}/${d * 2}`); ok(!r.correct && r.kind === 'simplify', `simplify: an unsimplified fraction: ${tag}`);
            r = q.check(`${n + 1}/${d}`); ok(!r.correct && r.feedback.length > 15, `reject: ${n + 1}/${d}: ${tag}`); }
          const r = q.check(String(P.a[P.i])); ok(!r.correct && /angle/.test(r.feedback), `hint: the angle typed as the fraction: ${tag}`);
        } else {
          const w = parseFloat(P.want);
          for (const x of [w + 1, w - 1, w * 10]) { if (x === w) continue; const r = q.check(String(x)); ok(!r.correct && strip(r.feedback).length > 15, `reject: "${x}" accepted or no hint: ${tag}`); }
        }
        // the worked solution
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' ');
        ok(strip(Hs[Hs.length - 1]).endsWith(q.answerText), `steps: the last line (${strip(Hs[Hs.length - 1])}) does not end with the answer: ${tag}`);
        const SD = pies(all);
        if (['frac', 'pct', 'big', 'small', 'freq', 'missa'].includes(P.kind)) { ok(SD.length === 1, `steps: no chart in the solution: ${tag}`); if (SD.length) checkPie(SD[0], P.a, tag, { hl: P.i }); }
        if (P.kind === 'fb') { ok(SD.length === 1, `steps: no chart in the solution: ${tag}`); if (SD.length) checkPie(SD[0], P.a, tag, { hl: P.i }); }
        if (P.kind === 'ang' || P.kind === 'pa') { ok(SD.length === 1, `steps: no chart in the solution: ${tag}`); if (SD.length) checkPie(SD[0], P.a, tag, { hl: P.i }); }
        if (P.two) { ok(SD.length === 2, `steps: the two charts are not redrawn: ${tag}`); SD.forEach((p, s) => checkPie(p, P.A[s], tag, { hl: P.i }));
          ok(P.misc === /careful/.test(all), `steps: the "bigger sector" warning ${P.misc ? 'is missing' : 'is wrong'}: ${tag}`); }
        if (P.kind === 'ang') {
          const T = table(all.slice(all.indexOf('wpc-vis')));
          ok(T && T.rows.every((r, i) => +r[1] === P.f[i] && r[2] === P.f[i] * 360 / P.N + '°') && T.hl.join() === String(P.i) && T.foot.join() === ['total', P.N, '360°'].join(), `steps: the angle column is wrong: ${tag}`);
          ok(strip(all).includes(`360° ÷ ${P.N} = ${360 / P.N}°`), `steps: 360 ÷ ${P.N} is not shown: ${tag}`);
        }
        if (P.kind === 'tba' || P.kind === 'tbf') {
          const T = table(all.slice(all.indexOf('wpc-vis')));
          ok(T && T.rows.every((r, i) => +r[1] === P.f[i] && r[2] === P.f[i] * P.each + '°') && T.hl.join() === String(P.i), `steps: the finished table is wrong: ${tag}`);
          ok(strip(all).includes(`= ${P.each}° for each`), `steps: the angle for one is not shown: ${tag}`);
        }
        if (P.kind === 'missa') ok(strip(all).includes(`360° − ${360 - parseInt(P.want)}° = ${P.want}`), `steps: 360 − known is not shown: ${tag}`);
        if (P.kind === 'per') ok(strip(all).includes(`${P.f.join(' + ')} = ${P.N}`), `steps: the total is not shown: ${tag}`);
        if (P.kind === 'pa') ok(strip(all).includes(`${P.p[P.i]} × 3.6° = ${P.want}`), `steps: × 3.6 is not shown: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['frac', 'pct', 'freq'].every(k => share('bronze', k) > 0.12) && share('bronze', 'big') + share('bronze', 'small') > 0.1, `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['per', 'ang', 'missa', 'tba', 'tbf'].every(k => share('silver', k) > 0.05), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['cmpw', 'cmpd', 'freq', 'ft', 'fb', 'pa'].every(k => share('gold', k) > 0.04), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.gold.misc / stats.gold.cmp > 0.6, `gold: only ${stats.gold.misc} of ${stats.gold.cmp} comparisons have the bigger sector at the school with fewer`);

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
// Example 1 (bronze): 120 students: walk 90°, bus 135°, car 135° -> walk is 1/4, 25%, 30 students
q = mk({ k: 'frac', c: 0, a: [90, 135, 135], i: 0 });
ok(q.text === 'The pie chart shows how a group of students travel to school. Angles: walk 90°, bus 135°, car 135°. What fraction of the students said they walk?' && q.answerText === '1/4', 'example 1: walk is 1/4');
hint(q, '90', /angle/, 'the angle'); hint(q, '90/360', /simplify/, 'unsimplified');
hint(q, '0.25', /fraction/, 'a decimal'); hint(q, '25%', /fraction/, 'a percentage');
for (const a of ['1/4', ' 1 / 4 ']) ok(q.check(a).correct, `accept: example 1 "${a}"`);
q = mk({ k: 'frac', c: 0, a: [90, 135, 135], i: 1 }); ok(q.answerText === '3/8', 'example 1: bus is 135/360 = 3/8');
ok(mk({ k: 'pct', c: 0, a: [90, 120, 150], i: 1 }) === null, 'pct: never asked when the percentage is not whole (120° is 33.3…%)');
q = mk({ k: 'pct', c: 0, a: [90, 135, 135], i: 0 }); ok(q && q.answerText === '25%', 'example 1: walk is 25%');
for (const a of ['25', '25%', '25 %', '25 percent']) ok(q.check(a).correct, `accept: pct "${a}"`);
hint(q, '0.25', /Multiply by 100/, 'the fraction'); hint(q, '90', /angle/, 'the angle');
q = mk({ k: 'freq', c: 0, a: [90, 135, 135], N: 120, i: 0 }); ok(q.answerText === '30' && /360° ÷ 120 = 3°/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' ')), 'example 1: 30 students walk');
hint(q, '90', /angle/, 'the angle'); hint(q, '108', /not 100/, 'out of 100');
for (const a of ['30', '30 students']) ok(q.check(a).correct, `accept: freq "${a}"`);
q = mk({ k: 'big', c: 0, a: [90, 150, 120], i: 0 }); ok(q.answerText === 'bus', 'most popular bus');
for (const a of ['bus', 'Bus', 'the bus', 'BUS.']) ok(q.check(a).correct, `accept: name "${a}"`);
hint(q, 'car', /biggest/, 'another sector'); r = q.check('plane'); ok(!r.correct && r.kind === 'parse' && /walk, bus, car/.test(r.feedback), 'name: an unknown word lists the choices');
ok(mk({ k: 'big', c: 0, a: [150, 150, 60], i: 0 }) === null, 'big: never asked with a tie');
// Example 2 (silver): frequencies 5, 8, 11, 6 (30 students): 12° each, bus 96°
q = mk({ k: 'ang', c: 0, f: [5, 8, 11, 6], i: 1 });
ok(q.text === 'The table shows how a group of students travel to school. Frequencies: walk 5, bus 8, car 11, bike 6. A pie chart is drawn. Work out the angle for bus.' && q.answerText === '96°', 'example 2: bus 96°');
hint(q, '8', /frequency/, 'the frequency'); hint(q, '12', /angle for one/, 'angle for one'); hint(q, '30', /total/, 'the total');
q = mk({ k: 'ang', c: 0, f: [5, 8, 15, 12], i: 1 }); hint(q, '20', /percentage/, '8/40 × 100');
q = mk({ k: 'per', c: 0, f: [5, 8, 11, 6], i: 0 }); ok(q.answerText === '12°', 'example 2: 12° each');
hint(q, '30', /total/, 'the total');
q = mk({ k: 'missa', c: 0, a: [90, 72, 108, 90], i: 2 }); ok(q.answerText === '108°' && /Angles: walk 90°, bus 72°, car \?, bike 90°/.test(q.text), 'example 2: missing angle 108°');
hint(q, '252', /total of the angles/, 'the known total'); hint(q, '-72', /360/, '180 − 252');
q = mk({ k: 'tbf', c: 0, f: [8, 5, 10, 7], per: 12, j: 0, i: 1, m: 2 });
ok(/walk 8 and 96°, bus 5 and \?, car \? and 120°, bike 7 and 84°/.test(q.text) && q.answerText === '10', 'example 2: the half-finished table, car 10');
hint(q, '12', /angle for one/, 'the angle for one'); hint(q, '1440', /do not multiply/, '120 × 12');
q = mk({ k: 'tba', c: 0, f: [8, 5, 10, 7], per: 12, j: 0, i: 1, m: 2 }); ok(q.answerText === '60°', 'example 2: bus 60°');
// Example 3 (gold): Northfield 120 students, football 90° (30); Southbrook 40 students, football 135° (15)
q = mk({ k: 'cmpw', c: 2, s: 0, fa: [30, 50, 40], fb: [15, 10, 15], i: 0 });
ok(/Northfield has 120 students: football 90°, basketball 150°, swimming 120°\. Southbrook has 40 students: football 135°, basketball 90°, swimming 135°\./.test(q.text) && q.answerText === 'Northfield', 'example 3: Northfield, despite the smaller sector');
ok(/careful/.test(q.steps.map(x => L.stepHtml(x)).join('')), 'example 3: the solution warns about the bigger sector');
hint(q, 'Southbrook', /different totals/, 'the bigger sector');
for (const a of ['Northfield', 'northfield school', 'the Northfield']) ok(q.check(a).correct, `accept: school "${a}"`);
q = mk({ k: 'cmpd', c: 2, s: 0, fa: [30, 50, 40], fb: [15, 10, 15], i: 0 }); ok(q.answerText === '15' && /at Northfield than at Southbrook/.test(q.text), 'example 3: 15 more');
hint(q, '45', /difference between the angles/, 'the angle difference');
q = mk({ k: 'fa', c: 1, a: [84, 120, 96, 60], N: 90, i: 0 });
ok(q.text === 'The pie chart shows the favourite fruit of 90 people. Angles: apple 84°, banana 120°, orange 96°, grapes 60°. How many people chose apple?' && q.answerText === '21', 'example 3: 84° of 90 people is 21');
hint(q, '84', /angle/, 'the angle');
q = mk({ k: 'ft', c: 3, f: [12, 9, 6, 9], i: 0, j: 1 }); ok(/dog 120°, cat 90°, fish 60°, rabbit 90°/.test(q.text) && q.answerText === '36', 'example 3: 120° is 12 children, 36 altogether');
hint(q, '10', /angle for one/, 'the angle for one'); hint(q, '43.2', /not 100/, '12 × 3.6');
q = mk({ k: 'fb', c: 3, f: [12, 9, 6, 9], i: 0, j: 2 }); ok(q.answerText === '6', 'example 3: fish 60° is 6 children');
q = mk({ k: 'pa', c: 4, p: [35, 25, 40], i: 0 }); ok(q.answerText === '126°', 'example 3: 35% is 126°');
hint(q, '35', /percentage/, 'the percentage'); hint(q, '105', /3\.6/, '35 × 3');
for (const bad of ['', 'abc', '5 5', '1/0', '--3']) { r = mk({ k: 'ang', c: 0, f: [5, 8, 11, 6], i: 1 }).check(bad); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `parse: "${bad}" gets a friendly message`); }
r = mk({ k: 'ang', c: 0, f: [5, 8, 11, 6], i: 1 }).check('9,6'); ok(!r.correct && /decimal point/.test(r.feedback), 'parse: decimal comma');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789./%° -abcdegnorstuw'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [mk({ k: 'frac', c: 0, a: [90, 135, 135], i: 0 }), mk({ k: 'big', c: 0, a: [90, 150, 120], i: 0 }), mk({ k: 'cmpw', c: 2, s: 0, fa: [30, 50, 40], fb: [15, 10, 15], i: 0 })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'pie-charts.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 16 * 1024, `size: pie-charts.js is ${bytes} bytes (budget 16 KB, as tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-pie-charts: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.pies + stats.silver.pies + stats.gold.pies} pie charts read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
