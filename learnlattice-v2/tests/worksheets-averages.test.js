// Averages generator: every answer recomputed, every level, the drawn diagrams, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine: the printed question ("Quiz marks out of 20 for 7 students:
// 3, 8, 5. Find the median.", a dot plot or frequency table given as "Values 0, 1, 2 have 3, 5, 4 dots", a
// stem-and-leaf "2 | 3 5 8; 3 | 1 4", grouped classes "0 < t ≤ 10: 5; ...") is read here, the data are expanded
// here and the mean, median, mode, range, estimated mean, modal class or median class worked out here with integer
// fractions and integer rounding; the printed answer must match a value formatted here. The question's SVG dot plot
// (circles above each value), the stem-and-leaf leaves and every table are read back from the HTML, and so are the
// tiles, the ringed middle values and the f × x column of the worked solution.
// Run: node tests/worksheets-averages.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'averages.js'));
const SK = L.skills.averages;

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
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; }
const qe = (a, b) => a.n === b.n && a.d === b.d;
const val = a => a.n / a.d;
const num = s => +String(s).replace(/−/g, '-');
const exact1 = a => 10 % a.d === 0;                      // exact with at most 1 decimal place
function round1(a) {                                     // half up, integers only (answers here are never negative when rounded)
  const t = Math.floor((20 * a.n + a.d) / (2 * a.d));     // round(10a)
  return (t < 0 ? '−' : '') + Math.floor(Math.abs(t) / 10) + '.' + (Math.abs(t) % 10);
}
function show(a) {                                       // exact value: whole, or 1 decimal place
  const neg = a.n < 0, n = Math.abs(a.n);
  const s = a.d === 1 ? String(n) : a.d === 2 ? (n - 1) / 2 + '.5' : (Math.floor(n * (10 / a.d) / 10)) + '.' + ((n * (10 / a.d)) % 10);
  return (neg && n ? '−' : '') + s;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// the measures of a data set, here
function measures(l) {
  const s = l.slice().sort((a, b) => a - b), n = s.length, sum = s.reduce((a, b) => a + b, 0), c = {};
  s.forEach(v => { c[v] = (c[v] || 0) + 1; });
  const best = Math.max(...Object.values(c)), modes = Object.keys(c).filter(k => c[k] === best).map(Number);
  return { s, n, sum, mean: Q(sum, n), median: n % 2 ? Q(s[(n - 1) / 2]) : Q(s[n / 2 - 1] + s[n / 2], 2), modes, best, range: Q(s[n - 1] - s[0]) };
}
// read a printed question: {kind, src, m, data, want (fraction or class), round}
function readQ(t) {
  let m;
  if ((m = t.match(/^(.+): ((?:−?\d+, )+−?\d+)\. Find the (mean|median|mode|range)\.$/))) return { kind: 'list', src: 'l', m: m[3], l: m[2].split(', ').map(num), label: m[1] };
  if ((m = t.match(/^The dot plot shows .+\. Values ([\d, ]+) have ([\d, ]+) dots\. Find the (mean|median|mode|range)\.$/))) {
    const xs = m[1].split(', ').map(Number), f = m[2].split(', ').map(Number), l = [];
    xs.forEach((x, i) => { for (let j = 0; j < f[i]; j++) l.push(x); });
    return { kind: 'dp', src: 'dp', m: m[3], l, xs, f };
  }
  if ((m = t.match(/^The stem-and-leaf diagram shows the scores of (\d+) players\. Key: (\d) \| (\d) means (\d+)\. Stems and leaves: (.+)\. Find the (mean|median|mode|range)\.$/))) {
    const rows = m[5].split('; ').map(r => { const [st, lv] = r.split(' | '); return [+st, lv.split(' ').map(Number)]; }), l = [];
    rows.forEach(r => r[1].forEach(x => l.push(r[0] * 10 + x)));
    ok(+m[4] === +m[2] * 10 + +m[3], 'key: the key does not read as stem and leaf: ' + t);
    ok(l.length === +m[1], 'count: the diagram does not hold n values: ' + t);
    return { kind: 'sl', src: 'sl', m: m[6], l, rows };
  }
  if ((m = t.match(/^The table shows .+\. Values ([\d, ]+) have frequencies ([\d, ]+)\. Work out the (mean|median|mode|range)\.( Round to 1 decimal place if you need to\.)?$/))) {
    const xs = m[1].split(', ').map(Number), f = m[2].split(', ').map(Number), l = [];
    xs.forEach((x, i) => { for (let j = 0; j < f[i]; j++) l.push(x); });
    return { kind: 'ft', src: 'ft', m: m[3], l, xs, f, roundSaid: !!m[4] };
  }
  if ((m = t.match(/^The mean of (\d+) numbers is (\d+)\. (Three|Four|Five) of the numbers are ([\d, ]+) and (\d+)\. Find the other number\.$/))) {
    const known = m[4].split(', ').map(Number).concat(+m[5]), N = +m[1];
    ok(known.length === N - 1 && ['Three', 'Four', 'Five'].indexOf(m[3]) + 3 === N - 1, 'words: the count of known numbers is wrong: ' + t);
    return { kind: 'miss', want: Q(+m[2] * N - known.reduce((a, b) => a + b, 0)), N, mean: +m[2], known };
  }
  if ((m = t.match(/^The mean of (\d+) numbers is (\d+)\. One more number is added and the mean of all (\d+) numbers is (\d+)\. What number was added\?$/))) {
    ok(+m[3] === +m[1] + 1, 'words: n + 1: ' + t);
    return { kind: 'add', want: Q(+m[4] * +m[3] - +m[2] * +m[1]), a: [+m[1], +m[2], +m[4]] };
  }
  if ((m = t.match(/^Class A has (\d+) students with a mean score of (\d+)\. Class B has (\d+) students with a mean score of (\d+)\. Work out the mean score of all (\d+) students\.( Round to 1 decimal place\.)?$/))) {
    ok(+m[5] === +m[1] + +m[3], 'words: the students do not add up: ' + t);
    return { kind: 'comb', want: Q(+m[1] * +m[2] + +m[3] * +m[4], +m[1] + +m[3]), roundSaid: !!m[6], a: [+m[1], +m[2], +m[3], +m[4]] };
  }
  if ((m = t.match(/^The table shows the (?:times|heights|masses|lengths), (\w) [a-z ]+, (?:that |of )(\d+) .+?\. ((?:\d+ < \w ≤ \d+: \d+; )+\d+ < \w ≤ \d+: \d+)\. (Work out an estimate of the mean\. Round to 1 decimal place if you need to\.|Write down the modal class\.|Which class contains the median\?)$/))) {
    const C = m[3].split('; ').map(r => { const k = r.match(/^(\d+) < (\w) ≤ (\d+): (\d+)$/); return { lo: +k[1], v: k[2], hi: +k[3], f: +k[4] }; });
    const N = C.reduce((a, c) => a + c.f, 0);
    ok(N === +m[2], 'count: the frequencies do not add up to the number in the question: ' + t);
    C.forEach((c, i) => { ok(c.v === m[1] && c.hi - c.lo === C[0].hi - C[0].lo && (!i || c.lo === C[i - 1].hi), 'classes: not equal, touching classes of the named variable: ' + t); });
    if (/estimate/.test(m[4])) return { kind: 'gm', C, N, want: Q(C.reduce((a, c) => a + (c.lo + c.hi) * c.f, 0), 2 * N) };
    if (/modal/.test(m[4])) { const mx = Math.max(...C.map(c => c.f)); ok(C.filter(c => c.f === mx).length === 1, 'modal: two classes share the highest frequency: ' + t); return { kind: 'gc', C, N, want: C.find(c => c.f === mx) }; }
    let run = 0; const pos2 = N + 1;   // median position (N + 1)/2, doubled to stay whole
    const cls = C.find(c => { run += c.f; return 2 * run >= pos2; });
    if (N % 2 === 0) { let r2 = 0; const lower = C.find(c => { r2 += c.f; return r2 >= N / 2; }); ok(lower === cls, 'median class: the two middle values are in different classes: ' + t); }
    return { kind: 'gd', C, N, want: cls };
  }
  throw new Error('unknown question ' + t);
}
const clsText = c => `${c.lo} < ${c.v} ≤ ${c.hi}`;
function solve(P) {               // fills P.want (fraction or class) and P.text (printed answer)
  if (P.l) {
    const M = measures(P.l);
    P.M = M;
    if (P.m === 'mode') { ok(M.modes.length === 1 && M.best > 1, 'mode: the data has no single mode: ' + P.l.join(',')); P.want = Q(M.modes[0]); }
    else P.want = M[P.m];
  }
  if (P.kind === 'gc' || P.kind === 'gd') { P.text = clsText(P.want); return; }
  P.round = !exact1(P.want);
  P.text = P.round ? round1(P.want) : show(P.want);
}

// worked-solution read-back helpers
const tiles = h => [...h.matchAll(/<span class="wav-tl">(.*?)<\/span>/g)].map(m => [...m[1].matchAll(/<i class="wav-c(\d)([^"]*)">([^<]+)<\/i>/g)].map(t => ({ c: +t[1], x: t[2].trim(), v: num(t[3]) })));
function dots(svg) {              // {x label: [circle classes]} read from the coordinates
  const lab = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+">([^<]+)<\/text>/g)].map(m => ({ x: +m[1], v: num(m[2]) }));
  const cir = [...svg.matchAll(/<circle class="([^"]+)" cx="([\d.]+)" cy="([\d.]+)" r="7"\/>/g)].map(m => ({ cls: m[1], x: +m[2], y: +m[3] }));
  return lab.map(l => ({ v: l.v, dots: cir.filter(c => c.x === l.x).sort((a, b) => b.y - a.y) }));
}
function table(h) {               // a span table: {cols, head, rows: [[cells]], hl: [row index]}
  const m = h.match(/<span class="wav-tb" style="--c:(\d+)" aria-hidden="true">(.*?)<\/span>/); if (!m) return null;
  const c = +m[1], cells = [...m[2].matchAll(/<(b|i)( class="([^"]*)")?>([^<]*)<\/\1>/g)].map(x => ({ tag: x[1], cls: x[3] || '', t: x[4].replace(/&lt;/g, '<') }));
  const head = cells.slice(0, c).map(x => x.t), body = cells.slice(c).filter(x => x.tag === 'i'), foot = cells.slice(c).filter(x => x.tag === 'b').map(x => x.t), rows = [], hl = [];
  for (let i = 0; i < body.length; i += c) { const r = body.slice(i, i + c); rows.push(r.map(x => x.t)); if (r.some(x => /wav-hl/.test(x.cls))) hl.push(rows.length - 1); }
  return { c, head, rows, hl, foot };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, diagrams: 0, round: 0 };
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
        try { P = readQ(q.text); solve(P); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        const kk = P.kind + (P.m ? ':' + P.m : ''); st.kinds[kk] = (st.kinds[kk] || 0) + 1;
        if (P.round) st.round++;
        ok(q.answerText === P.text, `value: printed ${q.answerText}, computed ${P.text}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html reads ${strip(q.answerHtml)}: ${tag}`);
        ok(!/<b[ >]/.test(q.answerHtml), `html: the answer uses <b>: ${tag}`);
        if (P.roundSaid !== undefined || P.kind === 'gm') ok(P.kind === 'gm' || P.round === P.roundSaid, `round: "round to 1 decimal place" said ${P.roundSaid}, needed ${P.round}: ${tag}`);
        else ok(!P.round, `round: a rounded answer the question does not ask to round: ${tag}`);
        // the question as drawn: text equivalent in the html, the dot plot, the stem-and-leaf, the table
        const H = q.html;
        ok(/aria-hidden="true"/.test(H) || P.src === 'l' || ['miss', 'add', 'comb'].includes(P.kind), `a11y: the diagram is not aria-hidden: ${tag}`);
        ok(strip(H).includes(q.text.split('. ').pop()) && strip(H).endsWith('Answer'), `html: the question's ask or answer line is missing: ${tag}`);
        if (P.src === 'dp') {
          const D = dots(H); st.diagrams++;
          ok(D.length === P.xs.length && D.every((d, i) => d.v === P.xs[i] && d.dots.length === P.f[i]), `dotplot: the plot does not show ${P.f.join(',')} dots: ${tag}`);
          ok(D.every(d => d.dots.every((c, j) => !j || Math.abs((d.dots[j - 1].y - c.y) - 17) < 1e-9)), `dotplot: dots not evenly stacked: ${tag}`);
          ok(/wav-sr">Values/.test(H), `a11y: the dot plot has no text equivalent: ${tag}`);
        }
        if (P.src === 'sl') {
          const rows = [...H.matchAll(/<span><b>(\d+)<\/b><span>(.*?)<\/span><\/span>/g)].map(m => [+m[1], [...m[2].matchAll(/<i[^>]*>(\d)<\/i>/g)].map(x => +x[1])]);
          ok(JSON.stringify(rows) === JSON.stringify(P.rows), `stemleaf: the drawn diagram differs from the text: ${tag}`);
          ok(rows.every(r => r[1].every((v, i) => !i || v >= r[1][i - 1])), `stemleaf: leaves not in order: ${tag}`);
          st.diagrams++;
        }
        if (P.src === 'ft' || P.C) {
          const T = table(H); st.diagrams++;
          if (P.C) ok(T && T.rows.length === P.C.length && T.rows.every((r, i) => r[0] === clsText(P.C[i]) && +r[1] === P.C[i].f), `table: the grouped table differs: ${tag}`);
          else ok(T && T.rows.length === P.xs.length && T.rows.every((r, i) => +r[0] === P.xs[i] && +r[1] === P.f[i]), `table: the frequency table differs: ${tag}`);
        }
        // accepted forms, built here
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.C && P.kind !== 'gm') { const c = P.want; forms.push(`${c.lo}-${c.hi}`, `${c.lo} to ${c.hi}`, `${c.lo}<${c.v}<=${c.hi}`, `${c.lo} < ${c.v} <= ${c.hi}`); }
        else {
          forms.push(q.answerText.replace('−', '-'), 'answer = ' + q.answerText);
          if (P.want.d > 1) forms.push(`${P.want.n}/${P.want.d}`);
          if (P.round) forms.push(val(P.want).toFixed(3));
          if (P.src === 'l' && /cm/.test(P.label)) forms.push(q.answerText + ' cm');
          if (P.src === 'l' && /°C/.test(P.label)) forms.push(q.answerText + ' °C', q.answerText.replace('−', '-') + 'C');
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // wrong answers get a hint, never "Correct"
        if (P.C && P.kind !== 'gm') {
          for (const c of P.C) if (c !== P.want) { const r = q.check(`${c.lo}-${c.hi}`); ok(!r.correct && r.feedback.length > 15, `reject: another class accepted: ${tag}`); }
          const r = q.check(String(P.want.f)); ok(!r.correct, `reject: the frequency accepted as a class: ${tag}`);
        } else {
          const w = val(P.want);
          for (const x of [w + 1, w - 1, w * 10 + 3]) { if (Math.abs(x - w) < 1e-9) continue; const r = q.check(String(+x.toFixed(4))); ok(!r.correct && strip(r.feedback).length > 15, `reject: "${x}" accepted or no hint: ${tag}`); }
          if (P.round) { const tr = Math.trunc(val(P.want) * 10) / 10; if (tr.toFixed(1) !== P.text) { const r = q.check(tr.toFixed(1)); ok(!r.correct && r.kind === 'round', `round: the cut-off ${tr.toFixed(1)} does not get the rounding hint: ${tag}`); } }
        }
        // the worked solution
        const Hs = q.steps.map(x => L.stepHtml(x)), all = Hs.join(' ');
        ok(strip(Hs[Hs.length - 1]).endsWith(q.answerText), `steps: the last line (${strip(Hs[Hs.length - 1])}) does not end with the answer: ${tag}`);
        if (P.l) {
          const M = P.M, mid = M.n % 2 ? [M.s[(M.n - 1) / 2]] : [M.s[M.n / 2 - 1], M.s[M.n / 2]];
          if (P.src === 'l') {
            const T = tiles(all);
            ok(T.length >= 1 && T.every(row => row.every(t => row.filter(u => u.v === t.v).every(u => u.c === t.c))), `tiles: equal values with different colours: ${tag}`);
            if (P.m !== 'mean') { const row = T[T.length - 1]; ok(row.map(t => t.v).join() === M.s.join(), `tiles: the solution's tiles are not the data in order: ${tag}`);
              if (P.m === 'median') ok(row.filter(t => /wav-hl/.test(t.x)).map(t => t.v).join() === mid.join(), `tiles: the ringed middle is not ${mid}: ${tag}`);
              if (P.m === 'mode') ok(row.filter(t => /wav-hl/.test(t.x)).length === M.best && row.filter(t => /wav-hl/.test(t.x)).every(t => t.v === M.modes[0]), `tiles: the ringed mode tiles: ${tag}`);
              if (P.m === 'range') ok(/wav-lo/.test(row[0].x) && /wav-hi/.test(row[row.length - 1].x), `tiles: the ends are not marked: ${tag}`); }
            else ok(strip(all).includes('= ' + (M.sum < 0 ? '−' : '') + Math.abs(M.sum) + ' ') && strip(all).includes(`÷ ${M.n} =`), `steps: the total ${M.sum} ÷ ${M.n} is not shown: ${tag}`);
          }
          if (P.src === 'dp' && P.m === 'median') { const D = dots(all.slice(all.indexOf('wav-vis'))); const hl = []; D.forEach(d => d.dots.forEach(c => { if (/wav-hl/.test(c.cls)) hl.push(d.v); })); ok(hl.join() === mid.join(), `dotplot: the ringed dots are ${hl}, not the middle ${mid}: ${tag}`); }
          if (P.src === 'sl' && P.m === 'median') { const hl = [...all.matchAll(/<b>(\d+)<\/b><span>(.*?)<\/span><\/span>/g)].flatMap(m => [...m[2].matchAll(/<i class="([^"]*)">(\d)<\/i>/g)].filter(x => /wav-hl/.test(x[1])).map(x => +m[1] * 10 + +x[2])); ok(hl.join() === mid.join(), `stemleaf: the ringed leaves are ${hl}, not ${mid}: ${tag}`); }
          if ((P.src === 'ft' || P.src === 'dp') && P.m === 'mean') {
            const T = table(all.slice(all.indexOf('wav-vis')));
            ok(T && T.rows.length === P.xs.length && T.rows.every((r, i) => +r[0] === P.xs[i] && +r[1] === P.f[i] && +r[2] === P.xs[i] * P.f[i]), `fx: the f × x column is wrong: ${tag}`);
            ok(strip(all).includes(`÷ ${M.n} =`) && T.foot.join() === ['total', M.n, M.sum].join(), `steps: the totals row or ÷ ${M.n} is wrong: ${tag}`);
          }
          if (P.src === 'ft' && P.m === 'median') {
            const T = table(all.slice(all.indexOf('wav-vis'))); let run = 0;
            ok(T && T.rows.every((r, i) => { run += P.f[i]; return +r[2] === run; }), `running: the running totals are wrong: ${tag}`);
            ok(T && T.hl.map(i => P.xs[i]).join() === [...new Set(mid)].join(), `running: the marked rows are not the middle values ${mid}: ${tag}`);
          }
        }
        if (P.kind === 'gm') {
          const T = table(all.slice(all.indexOf('wav-vis')));
          ok(T && T.rows.length === P.C.length && T.rows.every((r, i) => +r[2] === (P.C[i].lo + P.C[i].hi) / 2 && Math.abs(+r[3] - +r[2] * P.C[i].f) < 1e-9) && +T.foot[3] === P.C.reduce((a, c) => a + (c.lo + c.hi) / 2 * c.f, 0) && +T.foot[1] === P.N, `midpoints: the midpoint or f × midpoint column is wrong: ${tag}`);
        }
        if (P.kind === 'gd') { const T = table(all.slice(all.indexOf('wav-vis'))); ok(T && T.hl.length === 1 && T.rows[T.hl[0]][0] === clsText(P.want), `running: the marked class is not the median class: ${tag}`); }
        // level rules
        if (level === 'bronze') {
          ok(P.src === 'l' && P.want.d === 1 && !P.M.s.some(v => v < 0), `bronze: lists of positive whole numbers with whole answers: ${tag}`);
          if (P.m === 'median') ok(P.M.n % 2 === 1, `bronze: medians of an odd number of values: ${tag}`);
        } else if (level === 'silver') ok(['list', 'dp', 'sl', 'miss'].includes(P.kind) && !P.round, `silver: lists, dot plots, stem-and-leaf, a missing value, exact answers: ${tag}`);
        else ok(['ft', 'gm', 'gc', 'gd', 'add', 'comb'].includes(P.kind), `gold: tables, grouped data, combined means: ${tag}`);
        if (level === 'silver' && P.kind === 'list' && P.m === 'median') ok(P.M.n % 2 === 0, `silver: list medians have an even number of values: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['list:mean', 'list:median', 'list:mode', 'list:range'].every(k => share('bronze', k) > 0.12), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['dp:median', 'sl:median', 'miss', 'list:mean'].every(k => share('silver', k) > 0.02) && stats.silver.diagrams / stats.silver.n > 0.25, `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['ft:mean', 'gm', 'gc', 'gd', 'add', 'comb'].every(k => share('gold', k) > 0.02) && stats.gold.round / stats.gold.n > 0.15, `gold: mix (${JSON.stringify(stats.gold.kinds)}), rounded ${stats.gold.round}`);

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
const L7 = [3, 8, 5, 10, 5, 7, 4];
q = mk({ k: 'mean', m: 'mean', src: 'l', c: 2, l: L7 });
ok(q.text === 'Quiz marks out of 20 for 7 students: 3, 8, 5, 10, 5, 7, 4. Find the mean.' && q.answerText === '6', 'example 1: mean 6');
hint(q, '42', /total/, 'the total');
hint(q, '7', /Count the values again/, 'divided by 6');
for (const a of ['6', '6.0', 'mean = 6', '6 marks', '12/2']) ok(q.check(a).correct, `accept: example 1 mean "${a}"`);
q = mk({ k: 'median', m: 'median', src: 'l', c: 2, l: L7 });
ok(q.answerText === '5', 'example 1: median 5');
hint(q, '10', /order first/, 'unordered middle');
hint(q, '4', /position/, 'the position');
q = mk({ k: 'mode', m: 'mode', src: 'l', c: 2, l: L7 }); ok(q.answerText === '5', 'example 1: mode 5');
hint(q, '2', /how many times/, 'the count');
hint(q, '10', /not the largest/, 'the largest');
q = mk({ k: 'range', m: 'range', src: 'l', c: 2, l: L7 }); ok(q.answerText === '7', 'example 1: range 7');
hint(q, '10', /largest value/, 'the largest');
hint(q, '1', /first and last/, 'first and last');
q = mk({ k: 'range', m: 'range', src: 'l', c: 8, l: [4, -5, 8, -2, 6] }); ok(q.answerText === '13', 'range with negatives: 8 − (−5) = 13');
hint(q, '3', /Subtracting a negative/, '8 − 5');
for (const a of ['13', '13 °C', '13C', '13 degrees'.replace(' degrees', '°C')]) ok(q.check(a).correct, `accept: range "${a}"`);
q = mk({ k: 'median', m: 'median', src: 'l', c: 7, l: [12, 7, 9, 15, 10, 4] });
ok(q.answerText === '9.5', 'example 2: median 9.5');
hint(q, '9', /halfway/, 'one middle value'); hint(q, '10', /halfway/, 'the other middle value');
for (const a of ['9.5', '9.50', '19/2', '9 1/2', '9½']) ok(q.check(a).correct, `accept: median "${a}"`);
r = q.check('9,5'); ok(!r.correct && r.kind === 'parse' && /decimal point/.test(r.feedback), 'parse: decimal comma');
q = mk({ k: 'median', m: 'median', src: 'sl', st: [[2, [3, 5, 8]], [3, [1, 1, 4, 6, 9]], [4, [0, 2]]], l: [23, 25, 28, 31, 31, 34, 36, 39, 40, 42] });
ok(q.answerText === '32.5' && /Key: 2 \| 3 means 23/.test(q.text), 'example 2: stem-and-leaf median 32.5');
q = mk({ k: 'mode', m: 'mode', src: 'sl', st: [[2, [3, 5, 8]], [3, [1, 1, 4, 6, 9]], [4, [0, 2]]], l: [23, 25, 28, 31, 31, 34, 36, 39, 40, 42] });
ok(q.answerText === '31', 'example 2: stem-and-leaf mode 31');
q = mk({ k: 'range', m: 'range', src: 'sl', st: [[2, [3, 5, 8]], [3, [1, 1, 4, 6, 9]], [4, [0, 2]]], l: [23, 25, 28, 31, 31, 34, 36, 39, 40, 42] });
ok(q.answerText === '19', 'example 2: stem-and-leaf range 19');
const dpl = []; [3, 5, 6, 4, 2].forEach((f, i) => { for (let j = 0; j < f; j++) dpl.push(i); });
q = mk({ k: 'median', m: 'median', src: 'dp', c: 0, xs: [0, 1, 2, 3, 4], fs: [3, 5, 6, 4, 2], l: dpl });
ok(q.answerText === '2', 'example 2: dot plot median 2');
hint(q, '10.5', /position/, 'the position');
q = mk({ k: 'mode', m: 'mode', src: 'dp', c: 0, xs: [0, 1, 2, 3, 4], fs: [3, 5, 6, 4, 2], l: dpl });
ok(q.answerText === '2', 'example 2: dot plot mode 2'); hint(q, '6', /how many times/, 'the tallest column height');
q = mk({ k: 'miss', mn: 8, g: [6, 11, 7, 10] });
ok(q.text === 'The mean of 5 numbers is 8. Four of the numbers are 6, 11, 7 and 10. Find the other number.' && q.answerText === '6', 'example 2: missing value 6');
hint(q, '40', /total/, 'the total'); hint(q, '8', /mean/, 'the mean');
const ftl = []; [4, 9, 6, 4, 2].forEach((f, i) => { for (let j = 0; j < f; j++) ftl.push(i); });
q = mk({ k: 'mean', m: 'mean', src: 'ft', c: 2, xs: [0, 1, 2, 3, 4], fs: [4, 9, 6, 4, 2], l: ftl });
ok(q.answerText === '1.6' && /Round to 1 decimal place/.test(q.text), 'example 3: frequency table mean 1.6');
ok(/0 \+ 9 \+ 12 \+ 12 \+ 8 = 41/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'example 3: f × x adds to 41');
for (const a of ['1.6', '1.64', '41/25', '1.640']) ok(q.check(a).correct, `accept: frequency mean "${a}"`);
hint(q, '8.2', /number of rows/, 'divided by rows');
hint(q, '2', /Multiply each value by its frequency/, 'mean of the values');
hint(q, '41', /total/, 'the total');
r = q.check('1.7'); ok(!r.correct && r.kind === 'round', 'round: 1.7 gets the rounding hint');
hint(q, '1', /median/, 'the median');
{ const fs6 = [12, 6, 8, 11, 2, 2], l6 = []; fs6.forEach((f, i) => { for (let j = 0; j < f; j++) l6.push(i + 1); });
  q = mk({ k: 'mean', m: 'mean', src: 'ft', c: 0, xs: [1, 2, 3, 4, 5, 6], fs: fs6, l: l6 });
  ok(q.answerText === '2.8', 'round: 115/41 = 2.80… is 2.8'); r = q.check('2'); ok(!r.correct && r.kind === 'round', 'round: 2 for 2.80… gets "to 1 decimal place"'); }
q = mk({ k: 'median', m: 'median', src: 'ft', c: 2, xs: [0, 1, 2, 3, 4], fs: [4, 9, 6, 4, 2], l: ftl }); ok(q.answerText === '1', 'example 3: frequency table median 1');
q = mk({ k: 'mode', m: 'mode', src: 'ft', c: 2, xs: [0, 1, 2, 3, 4], fs: [4, 9, 6, 4, 2], l: ftl }); ok(q.answerText === '1', 'example 3: mode 1'); hint(q, '9', /how many times/, 'the frequency');
const GQ = k => mk({ k, c: 0, w: 10, lo: [0, 10, 20, 30], fs: [5, 12, 9, 4], f: false });
q = GQ('gm'); ok(q.answerText === '19' && /570 ÷ 30 = 19/.test(q.steps.map(x => strip(L.stepHtml(x))).join(' | ')), 'example 3: grouped estimate 19');
hint(q, '24', /midpoint/, 'class tops'); hint(q, '14', /midpoint/, 'class bottoms'); hint(q, '570', /total frequency/, 'the total'); hint(q, '142.5', /total frequency/, 'divided by classes');
q = GQ('gc'); ok(q.answerText === '10 < t ≤ 20', 'example 3: modal class 10 < t ≤ 20');
for (const a of ['10 < t ≤ 20', '10<t<=20', '10-20', '10 – 20', '10 to 20', '10 < t =< 20']) ok(q.check(a).correct, `accept: class "${a}"`);
hint(q, '12', /frequency/, 'the frequency'); hint(q, '20-30', /highest frequency/, 'another class'); hint(q, '15-25', /not a class/, 'not a class');
q = GQ('gd'); ok(q.answerText === '10 < t ≤ 20', 'example 3: median class 10 < t ≤ 20');
q = mk({ k: 'gd', c: 0, w: 10, lo: [0, 10, 20, 30], fs: [12, 4, 8, 6], f: false }); ok(q && q.answerText === '10 < t ≤ 20', 'median class: running totals 12, 16 pass position 15.5 in 10 < t ≤ 20');
ok(SK.make({ k: 'gd', c: 0, w: 10, lo: [0, 10, 20, 30], fs: [12, 3, 9, 6], f: false }) === null, 'median class: never asked when the two middle values fall in different classes');
q = mk({ k: 'comb', a: 20, x: 15, b: 10, y: 18 }); ok(q.answerText === '16', 'example 3: combined mean 16');
hint(q, '16.5', /differ in size/, 'average of the means');
q = mk({ k: 'add', n: 4, m1: 7, m2: 8 }); ok(q.answerText === '12', 'add: mean 7 of 4, then 8 of 5: the number is 12');
hint(q, '1', /change in the mean/, 'the change'); hint(q, '4', /new total/, '4 × 1');
for (const bad of ['', 'abc', '5 5', '1/0', '10 < t', '--3']) { r = SK.make({ k: 'mean', m: 'mean', src: 'l', c: 2, l: L7 }).check(bad); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 5, `parse: "${bad}" gets a friendly message`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.,<≤=-– tcmabx/%'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [mk({ k: 'mean', m: 'mean', src: 'ft', c: 2, xs: [0, 1, 2, 3, 4], fs: [4, 9, 6, 4, 2], l: ftl }), GQ('gc'), GQ('gm')]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'averages.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: averages.js is ${bytes} bytes (budget 20 KB: it draws dot plots, stem-and-leaf diagrams, tiles and tables)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-averages: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly, ` +
  `${stats.bronze.diagrams + stats.silver.diagrams + stats.gold.diagrams} diagrams read back; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
