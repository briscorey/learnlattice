// Scatter graphs generator: every answer recomputed from the drawing, every level, the answer checker.
// Verified INDEPENDENTLY of the skill: each graph is read back from its SVG (the axis labels give the scale, then the
// circles, the line of best fit, the mean-point cross, the guides and the threshold line are turned back into data
// values). The correlation is recomputed here (Pearson r), the outlier is found here (leave-one-out residuals), the
// line of best fit is checked against a least-squares fit worked out here, and every estimate is read off the drawn
// line. The question text is read with this file's own patterns. Run: node tests/worksheets-scatter-graphs.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'scatter-graphs.js'));
const SK = L.skills['scatter-graphs'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// ── statistics of our own ──
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
function lsq(P) {
  const mx = mean(P.map(p => p.x)), my = mean(P.map(p => p.y));
  let xx = 0, yy = 0, xy = 0;
  for (const p of P) { xx += (p.x - mx) ** 2; yy += (p.y - my) ** 2; xy += (p.x - mx) * (p.y - my); }
  return { mx, my, b: xy / xx, r: xy / Math.sqrt(xx * yy) };
}
const corr = r => r >= 0.85 ? 'positive' : r <= -0.85 ? 'negative' : Math.abs(r) <= 0.15 ? 'none' : 'unclear';

// ── the SVG graph, read back ──
function graphs(html) {
  return [...String(html).matchAll(/<svg class="wsc-g"([^>]*)>([\s\S]*?)<\/svg>/g)].map(m => {
    const s = m[2];
    const xl = [...s.matchAll(/<text class="wsc-nx" x="([-\d.]+)" y="[-\d.]+">([\d.]+)<\/text>/g)].map(t => [+t[2], +t[1]]);
    const yl = [...s.matchAll(/<text class="wsc-ny" x="[-\d.]+" y="([-\d.]+)">([\d.]+)<\/text>/g)].map(t => [+t[2], +t[1] - 3.5]);
    const fitAx = l => { const a = l[0], b = l[l.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); return { k, o: a[1] - a[0] * k, okay: l.length >= 3 && l.every(([v, p]) => Math.abs(a[1] + (v - a[0]) * k - p) < 0.05) }; };
    const fx = fitAx(xl), fy = fitAx(yl);
    const X = px => (px - fx.o) / fx.k, Y = py => (py - fy.o) / fy.k;
    const gx = [...s.matchAll(/<line class="wsc-gl[^"]*" x1="([-\d.]+)" x2="\1" y1/g)].map(g => X(+g[1]));
    const gy = [...s.matchAll(/<line class="wsc-gl[^"]*" x1="[-\d.]+" x2="[-\d.]+" y1="([-\d.]+)" y2="\1"/g)].map(g => Y(+g[1]));
    const sx = (gx[gx.length - 1] - gx[0]) / (gx.length - 1), sy = (gy[gy.length - 1] - gy[0]) / (gy.length - 1);
    const snap = (v, st, o) => { const k = Math.round((v - o) / st); return Math.abs(v - o - k * st) < st * 0.01 ? +(o + k * st).toFixed(6) : NaN; };
    const pts = [...s.matchAll(/<circle class="wsc-pt([^"]*)" cx="([-\d.]+)" cy="([-\d.]+)" r="[\d.]+"\/>/g)].map(p => ({ cls: p[1], x: snap(X(+p[2]), sx, gx[0]), y: snap(Y(+p[3]), sy, gy[0]), px: +p[2], py: +p[3] }));
    const lb = (s.match(/<line class="wsc-lb" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/) || []).slice(1).map(Number);
    const line = lb.length ? { x1: X(lb[0]), y1: Y(lb[1]), x2: X(lb[2]), y2: Y(lb[3]) } : null;
    const mn = s.match(/<path class="wsc-mn" d="M([-\d.]+) ([-\d.]+)h10M([-\d.]+) ([-\d.]+)v10"\/>/);
    const cross = mn ? { x: X(+mn[3]), y: Y(+mn[2]), ok: near(+mn[1] + 5, +mn[3], 0.02) && near(+mn[4] + 5, +mn[2], 0.02) } : null;
    const gd = s.match(/<path class="wsc-gd" d="M([-\d.]+) ([-\d.]+)V([-\d.]+)H([-\d.]+)"\/>/);
    const guide = gd ? { x: X(+gd[1]), y0: Y(+gd[2]), y: Y(+gd[3]), x0: X(+gd[4]) } : null;
    const th = s.match(/<line class="wsc-th" x1="([-\d.]+)" x2="([-\d.]+)" y1="([-\d.]+)" y2="([-\d.]+)"\/>/);
    const thr = th ? (th[3] === th[4] ? { ax: 'y', v: Y(+th[3]) } : { ax: 'x', v: X(+th[1]) }) : null;
    const rg = s.match(/<circle class="wsc-ring" cx="([-\d.]+)" cy="([-\d.]+)"/);
    const ring = rg ? pts.find(p => near(p.px, +rg[1], 0.01) && near(p.py, +rg[2], 0.01)) : null;
    const A = pts.find(p => / wsc-A/.test(p.cls)), lab = s.match(/<text class="wsc-al" x="([-\d.]+)" y="([-\d.]+)">A<\/text>/);
    const titles = [(s.match(/<text class="wsc-tx"[^>]*>([^<]+)<\/text>/) || [])[1], (s.match(/<text class="wsc-ty"[^>]*>([^<]+)<\/text>/) || [])[1]];
    return { ok: fx.okay && fy.okay && fx.k > 0 && fy.k < 0 && sx > 0 && sy > 0, aria: /aria-hidden="true"/.test(m[1]), pts, line, cross, guide, thr, ring, A, lab, titles,
      xr: [xl[0][0], xl[xl.length - 1][0]], yr: [yl[0][0], yl[yl.length - 1][0]], sx, sy };
  });
}
const onLine = (l, x) => l.y1 + (x - l.x1) * (l.y2 - l.y1) / (l.x2 - l.x1);
const key = p => p.x + ',' + p.y;
const textPts = t => [...(t.match(/Points \(.*?\): (\(.*?)\.(?: |$)/) || ['', ''])[1].matchAll(/\(([\d.]+), ([\d.]+)\)/g)].map(m => ({ x: +m[1], y: +m[2] }));

// hand-written: which axis each reading question and each "how many" phrase is about
// [words in the question, the axis title they are about]
const READ = [[/hours did this student revise/, /^Hours revised/], [/temperature (on this day|at this place)/, /^Temperature/], [/How old/, /^Age/], [/How tall/, /^Height \(cm\)/],
  [/days was this student absent/, /^Days absent/], [/mass of this parcel/, /^Mass/], [/How high above sea level/, /sea level/], [/shoe size\?/, /^Shoe/], [/hours of TV/, /^TV/],
  [/test score\?/, /^Test score/], [/ice creams were sold/, /^Ice creams/], [/car worth/, /^Value/], [/arm span/, /^Arm span/], [/cost to post/, /^Postage/], [/spelling score/, /^Spelling/]];
const COUNT = [[/revised for more than/, /^Hours revised/], [/temperature above/, /^Temperature/], [/years old/, /^Age/], [/are taller than/, /^Height/], [/absent for more than/, /^Days absent/],
  [/weigh more than/, /^Mass/], [/m above sea level/, /sea level/], [/shoe size bigger/, /^Shoe/], [/hours of TV a week/, /^TV/], [/scored more than \d+%/, /^Test score/],
  [/ice creams sold/, /^Ice creams/], [/worth more than/, /^Value/], [/arm span of more than/, /^Arm span/], [/cost more than/, /^Postage/], [/in spelling/, /^Spelling/]];
const axisOf = (list, t, titles) => { const h = list.filter(([q]) => q.test(t)); if (h.length !== 1) return null; const i = titles.findIndex(x => h[0][1].test(x)); return i < 0 ? null : 'xy'[i]; };
const money = (pound, v) => pound && v >= 1000 ? v / 1000 : v;

let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 70, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, types: {}, grids: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const t = q.text, tag = `${level} ${sh.code} Q${q.num} ${t.slice(0, 160)} -> ${q.answerText}`, G = graphs(q.html);
        ok(!/NaN|undefined|[−-]0(?![.\d])|(?<!rotate\()-\d|Infinity|null/.test(q.html + q.answerHtml + t + q.steps.map(L.stepHtml).join('')), `nice: a bad value appears: ${tag}`);
        ok(strip(q.html).length > 20 && strip(q.answerHtml).length > 0, `html: empty question or answer: ${tag}`);
        G.forEach(g => ok(g.ok && g.aria, `grid: unreadable or not aria-hidden: ${tag}`));
        if (G.length) ok(/class="wsc-sr"/.test(q.html), `a11y: a graph question has no text equivalent: ${tag}`);
        const g = G[0], P = g ? g.pts : [], TP = textPts(t);
        if (g && P.length) {
          ok(P.every(p => !isNaN(p.x) && !isNaN(p.y)), `grid: a point is off the grid corners: ${tag}`);
          ok(P.every(p => p.x >= g.xr[0] && p.x <= g.xr[1] && p.y > g.yr[0] && p.y < g.yr[1]), `grid: a point is outside the axes: ${tag}`);
          ok(new Set(P.map(key)).size === P.length, `grid: two points drawn on top of each other: ${tag}`);
          ok(TP.length === P.length && TP.every((p, i) => key(p) === key(P[i])), `text: the text equivalent lists other points: ${tag}`);
          ok(g.titles[0] && g.titles[1] && t.includes(`Points (${g.titles[0]}, ${g.titles[1]})`), `text: axis titles differ from the text: ${tag}`);
        }
        let kind, want, m;
        const lead = t.match(/^The (?:scatter graph|table) shows (.+?) and (.+?) for (\d+) (\w+)/);
        if (/Plot the points on the scatter graph\. What type of correlation does it show\?$/.test(t)) {
          kind = 'pl';
          ok(g && g.pts.length === 0, `plot: the question graph is not blank: ${tag}`);
          m = t.match(/\. ([^.]+?): ([\d., ]+)\. ([^.]+?): ([\d., ]+)\. Plot/);
          const xs = m[2].split(', ').map(Number), ys = m[4].split(', ').map(Number), T = xs.map((x, i) => ({ x, y: ys[i] }));
          ok(xs.length === ys.length && xs.length >= 6 && new Set(xs).size === xs.length, `plot: table rows differ in length or repeat an x: ${tag}`);
          const cells = [...q.html.matchAll(/<i>([\d.]+)<\/i>/g)].map(c => +c[1]);
          ok(cells.join() === xs.concat(ys).join(), `plot: the html table differs from the text: ${tag}`);
          const KG = graphs(q.answerHtml)[0];
          ok(KG && KG.ok && KG.pts.length === T.length && T.every((p, i) => key(p) === key(KG.pts[i])), `plot: the key graph does not show the table: ${tag}`);
          want = corr(lsq(T).r); st.types[want] = (st.types[want] || 0) + 1;
          ok(want !== 'unclear', `data: unclear correlation r = ${lsq(T).r.toFixed(2)}: ${tag}`);
          ok(q.answerText === { positive: 'positive', negative: 'negative', none: 'no correlation' }[want], `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        } else if (/What type of correlation does it show\?$/.test(t)) {
          kind = 'ty'; want = corr(lsq(P).r); st.types[want] = (st.types[want] || 0) + 1;
          ok(want !== 'unclear', `data: unclear correlation r = ${lsq(P).r.toFixed(2)}: ${tag}`);
          ok(q.answerText === { positive: 'positive', negative: 'negative', none: 'no correlation' }[want], `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        } else if (/Which sentence describes the relationship\? Answer A, B or C\. A: (.+) B: (.+) C: (.+)$/.test(t)) {
          kind = 'dc'; m = t.match(/A: (.+) B: (.+) C: (.+)$/); want = corr(lsq(P).r);
          ok(want !== 'unclear', `data: unclear correlation: ${tag}`);
          const re = { positive: /tends to increase\.$/, negative: /tends to decrease\.$/, none: /^There is no clear relationship/ }[want], hits = [1, 2, 3].filter(i => re.test(m[i]));
          ok(hits.length === 1 && q.answerText === 'ABC'[hits[0] - 1], `value: printed ${q.answerText}, the ${want} sentence is ${hits.map(i => 'ABC'[i - 1])}: ${tag}`);
          ok(new Set([m[1], m[2], m[3]]).size === 3, `mc: two options are the same: ${tag}`);
          ok(m[1].includes(lead[1]) || m[1].includes(lead[1].replace(/^the /, '')), `mc: the sentence is not about this graph: ${tag}`);
        } else if ((m = t.match(/Point A is one of the \w+\. (.+\?)$/))) {
          kind = 'rd';
          if (!ok(g.A && g.lab, `read: no labelled point A: ${tag}`)) continue;
          const ax = axisOf(READ, m[1], g.titles);
          ok(ax, `read: unknown reading question "${m[1]}": ${tag}`);
          want = g.A[ax]; ok(q.answerText === String(want), `value: printed ${q.answerText}, read ${want}: ${tag}`);
          ok(near(+g.lab[1], g.A.px + 7, 0.02) && near(+g.lab[2], g.A.py - 6, 0.02), `read: the label A is not next to its point: ${tag}`);
          ok(g.pts.every(p => p === g.A || Math.hypot(p.px - g.A.px, p.py - g.A.py) >= 11), `read: point A is crowded by another point: ${tag}`);
          Object.assign(q, { _ax: ax, _other: g.A[ax === 'x' ? 'y' : 'x'] });
        } else if ((m = t.match(/How many (\w+) (.*?(?:more than|above|bigger than|taller than) (£?)(\d+).*)\?$/))) {
          kind = 'ct';
          const ax = axisOf(COUNT, m[2], g.titles), th = money(m[3], +m[4]);
          ok(ax, `count: unknown phrase: ${tag}`);
          ok(P.every(p => p[ax] !== th), `count: a point sits on the threshold: ${tag}`);
          want = P.filter(p => p[ax] > th).length; ok(q.answerText === String(want), `value: printed ${q.answerText}, counted ${want}: ${tag}`);
          ok(want >= 2 && want <= P.length - 2, `count: too few or too many: ${tag}`);
          Object.assign(q, { _ax: ax, _th: th, _below: P.filter(p => p[ax] < th).length });
        } else if (/One point does not fit the pattern\. Write down its coordinates\.$/.test(t)) {
          kind = 'ol';
          const e = P.map((p, i) => { const F = lsq(P.filter((x, j) => j !== i)); return Math.abs(p.y - F.my - F.b * (p.x - F.mx)); });
          const i = e.indexOf(Math.max(...e)), rest = Math.max(...e.filter((x, j) => j !== i));
          ok(e[i] >= 3 * rest && e[i] >= 0.3 * (g.yr[1] - g.yr[0]), `outlier: not clearly an outlier (${e[i].toFixed(1)} vs ${rest.toFixed(1)}): ${tag}`);
          const others = lsq(P.filter((x, j) => j !== i)).r; ok(Math.abs(others) >= 0.85, `outlier: the other points have no clear pattern: ${tag}`);
          want = [P[i].x, P[i].y]; ok(q.answerText === `(${want[0]}, ${want[1]})`, `value: printed ${q.answerText}, found (${want}): ${tag}`);
        } else if ((m = t.match(/Use the line of best fit to estimate (.+?) for \D*?(£?)(\d+(?:\.\d+)?)\D*\.(?: Give your answer in £1000s\.)?$/))) {
          kind = 'es';
          if (!ok(g.line && g.cross && g.cross.ok, `line: no line of best fit or mean point: ${tag}`)) continue;
          const F = lsq(P), v = money(m[2], +m[3]), toX = m[1] === lead[1];
          ok(toX || m[1] === lead[2], `estimate: estimates neither variable: ${tag}`);
          ok(near(g.cross.x, F.mx, 0.002 * (g.xr[1] - g.xr[0])) && near(g.cross.y, F.my, 0.002 * (g.yr[1] - g.yr[0])), `line: the cross is not at the mean point: ${tag}`);
          ok(Math.abs(onLine(g.line, F.mx) - F.my) < 0.004 * (g.yr[1] - g.yr[0]), `line: the line misses the mean point: ${tag}`);
          ok(Math.abs((g.line.y2 - g.line.y1) / (g.line.x2 - g.line.x1) - F.b) < 0.01 * Math.abs(F.b) + 0.002, `line: the gradient is not least squares: ${tag}`);
          ok(Math.abs(F.r) >= 0.85, `line: the correlation is not strong: ${tag}`);
          const xs = P.map(p => p.x), lo = Math.min(...xs), hi = Math.max(...xs);
          ok(g.line.x1 >= lo - 1e-6 && g.line.x2 <= hi + 1e-6, `line: the line runs past the data: ${tag}`);
          const val = toX ? g.line.x1 + (v - g.line.y1) * (g.line.x2 - g.line.x1) / (g.line.y2 - g.line.y1) : onLine(g.line, v), step = toX ? g.sx : g.sy;
          ok(toX ? val > lo && val < hi : v > lo && v < hi, `estimate: not inside the data: ${tag}`);
          ok(toX ? (v - g.line.y1) * (v - g.line.y2) < 0 : v > g.line.x1 && v < g.line.x2, `estimate: the given value is off the drawn line: ${tag}`);
          ok(val > (toX ? g.xr[0] : g.yr[0]) && val < (toX ? g.xr[1] : g.yr[1]), `estimate: off the axes: ${tag}`);
          const pm = q.answerText.match(/^about ([\d.]+) \(accept ([\d.]+) to ([\d.]+)\)$/);
          if (!ok(pm, `value: unreadable estimate "${q.answerText}": ${tag}`)) continue;
          ok(Math.abs(+pm[1] - val) <= (step >= 100 ? 5 : step >= 5 ? 0.5 : 0.05) + 0.002 * (toX ? g.xr[1] - g.xr[0] : g.yr[1] - g.yr[0]), `value: printed about ${pm[1]}, read ${val.toFixed(3)} off the line: ${tag}`);
          ok(+pm[2] <= val - 0.45 * step && +pm[3] >= val + 0.45 * step && +pm[3] - +pm[2] <= 2.6 * step, `value: accept range ${pm[2]} to ${pm[3]} around ${val.toFixed(2)}, step ${step}: ${tag}`);
          Object.assign(q, { _val: val, _lo: +pm[2], _hi: +pm[3], _step: step, _toX: toX, _v: v });
          want = val;
        } else if ((m = t.match(/Leo uses the line to estimate .+? for \D*(\d+(?:\.\d+)?)\D*\. (Is this interpolation or extrapolation\?|Why is this estimate unreliable\?)(?: A: (.+) B: (.+) C: (.+))?$/))) {
          if (!ok(g.line, `line: no line of best fit: ${tag}`)) continue;
          const v = +m[1], xs = P.map(p => p.x), out = v < Math.min(...xs) || v > Math.max(...xs);
          ok(Math.abs(lsq(P).r) >= 0.85, `line: the correlation is not strong: ${tag}`);
          ok(v > 0 && v !== Math.min(...xs) && v !== Math.max(...xs), `interp: the value sits on the end of the data: ${tag}`);
          if (m[2][0] === 'I') { kind = 'ie'; want = out ? 'extrapolation' : 'interpolation'; ok(q.answerText === want, `value: printed ${q.answerText}, worked out ${want}: ${tag}`); }
          else {
            kind = 'wy'; ok(out, `why: the estimate is inside the data: ${tag}`);
            const hits = [3, 4, 5].filter(i => /outside the range of the data/.test(m[i]));
            ok(hits.length === 1 && q.answerText === 'ABC'[hits[0] - 3], `value: printed ${q.answerText}: ${tag}`);
            ok([3, 4, 5].some(i => /There is no correlation/.test(m[i])), `why: no false distractor: ${tag}`);
          }
          q._v = v;
        } else if ((m = t.match(/correlation\. Which is the best explanation\? Answer A, B or C\. A: (.+) B: (.+) C: (.+)$/))) {
          kind = 'cc';
          const causal = /cause|make|would mean|lowers|stop/i, right = [1, 2, 3].filter(i => !causal.test(m[i]));
          ok(right.length === 1 && q.answerText === 'ABC'[right[0] - 1], `value: printed ${q.answerText}, the non-causal option is ${right.map(i => 'ABC'[i - 1])}: ${tag}`);
          ok(G.length === 0, `cc: a graph appears: ${tag}`);
        } else { ok(false, `parse: unknown question: ${tag}`); continue; }
        st.kinds[kind] = (st.kinds[kind] || 0) + 1;
        const lv = { bronze: ['ty', 'rd', 'ct'], silver: ['pl', 'dc', 'ol'], gold: ['es', 'ie', 'wy', 'cc'] }[level];
        ok(lv.includes(kind), `level: ${kind} at ${level}: ${tag}`);
        if (['ty', 'rd', 'ct', 'dc', 'ol'].includes(kind)) ok(P.length >= 7 && P.length <= 12, `data: ${P.length} points: ${tag}`);

        // ── accepted forms, built here ──
        const A = q.answerText, forms = [A, ' ' + A + ' '];
        if (kind === 'ty' || kind === 'pl') forms.push(...{ positive: ['Positive', 'positive correlation', 'strong positive', '+ve'], negative: ['Negative correlation', 'NEGATIVE', 'neg'], 'no correlation': ['none', 'No', 'no correlation at all'] }[A]);
        if (/^[ABC]$/.test(A)) forms.push(A.toLowerCase(), `(${A})`, `option ${A}`, `${A})`);
        if (kind === 'rd' || kind === 'ct') forms.push(A + '.0');
        if (kind === 'rd' && /£1000s/.test(g.titles[1]) && q._ax === 'y') forms.push(`£${A}000`, `${+A * 1000}`, `£${(+A * 1000).toLocaleString('en-GB')}`);
        if (kind === 'rd' && /%/.test(g.titles[q._ax === 'x' ? 0 : 1])) forms.push(A + '%');
        if (kind === 'ol') { const [x, y] = A.slice(1, -1).split(', '); forms.push(`${x},${y}`, `(${x},${y})`, `${x}, ${y}`); }
        if (kind === 'es') forms.push(String(q._lo), String(q._hi), String(+q._val.toFixed(2)));
        if (kind === 'ie') forms.push(A.toUpperCase(), 'it is ' + A);
        if (kind === 'es') forms.splice(0, 2);
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // ── the slips, each with its own hint ──
        const H = (a, re, what) => { const r = q.check(a); ok(!r.correct && r.kind !== 'parse' && re.test(strip(r.feedback)), `hint: ${what} ("${a}" got: ${strip(r.feedback || '')}): ${tag}`); };
        if (kind === 'ty' || kind === 'pl') for (const w of ['positive', 'negative', 'no correlation'].filter(w => w !== A)) H(w, /the points (go|show)/, 'wrong type');
        if (/^[ABC]$/.test(A)) for (const w of 'ABC'.replace(A, '')) H(w, kind === 'cc' ? /does not prove/ : kind === 'wy' ? /pattern|where the data/ : /The points/, 'wrong letter');
        if (kind === 'rd' && q._other !== +A) H(String(q._other), /other axis/, 'the other coordinate');
        if (kind === 'ct' && q._below !== +A) H(String(q._below), /below|left/, 'counted the other side');
        if (kind === 'ol') { const [x, y] = A.slice(1, -1).split(', '); if (x !== y) H(`(${y}, ${x})`, /across first/, 'swapped'); const p = P.find(p => `(${p.x}, ${p.y})` !== A && `(${p.y}, ${p.x})` !== A); H(`(${p.x}, ${p.y})`, /follows the pattern/, 'a point on the pattern'); }
        if (kind === 'es') { H(String(+(q._lo - 0.5 * q._step).toFixed(2)), /to the line/, 'too low'); H(String(+(q._hi + 0.5 * q._step).toFixed(2)), /to the line/, 'too high'); }
        if (kind === 'ie') H(A === 'interpolation' ? 'extrapolation' : 'interpolation', /inside or outside/, 'swapped');
        for (const w of ['', 'banana', '1, 2, 3', 'positive and negative', 'D']) { const r = q.check(w); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 3, `reject: "${w}" accepted: ${tag}`); }

        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), last = strip(Hs[Hs.length - 1]), SG = graphs(Hs.join(' '));
        ok(kind === 'es' ? last === A.replace(/ \(.*$/, '') : last.includes(A), `steps: the last line (${last}) does not give the answer: ${tag}`);
        st.grids += SG.length;
        SG.forEach(sg => ok(sg.ok && sg.aria, `steps-grid: unreadable axes: ${tag}`));
        if (['ty', 'dc', 'pl', 'rd', 'ct', 'ol', 'es'].includes(kind)) ok(SG.length === 1 && SG[0].pts.length === (kind === 'pl' ? TP.length || graphs(q.answerHtml)[0].pts.length : P.length), `steps-grid: no graph with every point: ${tag}`);
        if (kind === 'rd') { const s = SG[0]; ok(s.guide && near(s.guide.x, g.A.x, s.sx / 100) && near(s.guide.y, g.A.y, s.sy / 100) && near(s.guide.y0, s.yr[0], s.sy / 100) && near(s.guide.x0, s.xr[0], s.sx / 100), `steps-grid: the guides do not run from the axes to A: ${tag}`); }
        if (kind === 'ct') { const s = SG[0]; ok(s.thr && s.thr.ax === q._ax && near(s.thr.v, q._th, (q._ax === 'x' ? s.sx : s.sy) / 100), `steps-grid: the threshold line is not at ${q._th}: ${tag}`);
          ok(s.pts.filter(p => / wsc-h/.test(p.cls)).length === +A && s.pts.filter(p => / wsc-h/.test(p.cls)).every(p => p[q._ax] > q._th), `steps-grid: the highlighted points are not the ones counted: ${tag}`); }
        if (kind === 'ol') { const s = SG[0]; ok(s.ring && A === `(${s.ring.x}, ${s.ring.y})`, `steps-grid: the ring is not on the outlier: ${tag}`); }
        if (kind === 'es') { const s = SG[0]; ok(s.guide && s.line && Math.abs(onLine(s.line, s.guide.x) - s.guide.y) < 0.004 * (s.yr[1] - s.yr[0]) && near(q._toX ? s.guide.y : s.guide.x, q._v, (q._toX ? s.sy : s.sx) / 100), `steps-grid: the guide does not meet the line at the given value: ${tag}`); }
        if (['ty', 'dc', 'pl'].includes(kind)) { const s = SG[0], tp = corr(lsq(s.pts).r); ok(tp === 'none' ? !s.line : s.line && Math.abs((s.line.y2 - s.line.y1) / (s.line.x2 - s.line.x1) - lsq(s.pts).b) < 0.01 * Math.abs(lsq(s.pts).b) + 0.002, `steps-grid: the trend line is missing or wrong: ${tag}`); }
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['ty', 'rd', 'ct'].every(k => share('bronze', k) > 0.2), `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(['pl', 'dc', 'ol'].every(k => share('silver', k) > 0.2), `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(share('gold', 'es') > 0.3 && ['ie', 'wy', 'cc'].every(k => share('gold', k) > 0.12), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);
ok(['positive', 'negative', 'none'].every(k => (stats.bronze.types[k] || 0) > 100), `mix: bronze correlation types ${JSON.stringify(stats.bronze.types)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 120; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.html + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm === 0, `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.html).join() === a[2].questions.map(q => q.html).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples ──
const mk = z => SK.make(JSON.parse(JSON.stringify(z)));
const E1 = [[1, 30], [2, 40], [3, 35], [4, 50], [5, 55], [6, 65], [7, 60], [8, 75], [9, 85], [10, 90]];
let q = mk({ k: 'ty', c: 0, P: E1 });
ok(q.answerText === 'positive' && Math.abs(lsq(E1.map(p => ({ x: p[0], y: p[1] }))).r - 0.98) < 0.01, `example: revision data is strong positive (r = ${lsq(E1.map(p => ({ x: p[0], y: p[1] }))).r.toFixed(3)})`);
q = mk({ k: 'rd', c: 0, P: E1, a: 5, w: 1 }); ok(q.answerText === '65', 'example: point A (6, 65) has test score 65');
q = mk({ k: 'ct', c: 0, P: E1, w: 1, t: 60 }); ok(q.answerText === '4' && /scored more than 60%\?$/.test(q.text), `example: 4 students scored more than 60% (${q.answerText})`);
const E2 = [[1, 18], [2, 16], [3, 14], [4, 14], [5, 4], [6, 10], [7, 8], [8, 6], [9, 6]];
q = mk({ k: 'ol', c: 2, P: E2, a: 4 }); ok(q.answerText === '(5, 4)', 'example: the car outlier is (5, 4)');
const E3 = [[2, 25], [3, 30], [4, 45], [5, 45], [6, 55], [7, 65], [8, 70]];
const F3 = lsq(E3.map(p => ({ x: p[0], y: p[1] })));
ok(near(F3.mx, 5) && near(F3.my, 47.857142857, 1e-6) && near(F3.b, 7.678571428, 1e-6), `example: E3 mean point (5, 47.9), gradient ${F3.b}`);
q = mk({ k: 'es', c: 0, P: E3, w: 0, v: 4 }); ok(q.answerText === 'about 40 (accept 35 to 45)', `example: estimate at 4 hours (${q.answerText})`);
q = mk({ k: 'es', c: 0, P: E3, w: 1, v: 60 }); ok(q.answerText === 'about 6.6 (accept 5.6 to 7.6)', `example: estimate for 60% (${q.answerText})`);
q = mk({ k: 'ie', c: 0, P: E3, v: 12 }); ok(q.answerText === 'extrapolation', 'example: 12 hours is extrapolation');
q = mk({ k: 'ie', c: 0, P: E3, v: 5 }); ok(q.answerText === 'interpolation', 'example: 5 hours is interpolation');
q = mk({ k: 'cc', i: 0, o: [2, 0, 1] }); ok(q.answerText === 'B' && /^B: Both go up on hot, sunny days\./.test(q.text.replace(/^.*?(?=B: )/, '')), `example: ice cream and sunburn (${q.answerText})`);
// fuzz: never crash, always a message
const pool = L.sheet(SK, { seed: 'FUZZ', level: 'bronze', n: 12 }).questions.concat(L.sheet(SK, { seed: 'FUZZ', level: 'silver', n: 12 }).questions, L.sheet(SK, { seed: 'FUZZ', level: 'gold', n: 12 }).questions);
for (let i = 0; i < 1500; i++) {
  const chars = '0123456789-−+=/.,;()£%abcABCpositvengxr '; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'scatter-graphs.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: scatter-graphs.js is ${bytes} bytes (budget 20 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-scatter-graphs: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed from the drawings; ` +
  `${stats.bronze.grids + stats.silver.grids + stats.gold.grids} worked-solution graphs read back; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
