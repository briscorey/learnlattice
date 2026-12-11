// Straight-line graphs generator: every answer recomputed, every grid read back, every level, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("Find the gradient of the line through (−1, 4) and
// (6, −5).", "What is the gradient of the line 2y = 6x + 4?", the table of values, "Is the point ... on the line ...?")
// is read here with this file's own parser and worked out here with its own exact fractions. Questions that are
// answered from a drawing (read a point, the gradient or the equation of the line drawn) are answered from the SVG
// itself: the axis labels give the scale, then the plotted points and the drawn line are converted back to
// coordinates. The worked-solution grids are read the same way: every drawn line must pass through every plotted
// point, the gradient triangle's across and up must be the labelled lengths, and the walk from the origin must end
// on the point. Run: node tests/worksheets-straight-line-graphs.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'straight-line-graphs.js'));
const SK = L.skills['straight-line-graphs'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const num = s => +String(s).replace('−', '-');
const T = x => (x < 0 ? '−' : '') + Math.abs(x);

// ── exact fractions of our own: [n, d], d > 0, lowest terms ──
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return [n / k, d / k]; };
const qsub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qdiv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const qeq = (a, b) => a[0] === b[0] && a[1] === b[1];
const qT = a => T(a[0]) + (a[1] > 1 ? '/' + a[1] : '');
// y = mx + c printed as this file thinks it should be
function lineT(m, c) {
  const xs = m[1] === 1 && Math.abs(m[0]) === 1 ? (m[0] < 0 ? '−x' : 'x') : (m[0] < 0 ? '−' : '') + qT([Math.abs(m[0]), m[1]]) + 'x';
  if (!c[0]) return 'y = ' + xs;
  return 'y = ' + xs + (c[0] < 0 ? ' − ' : ' + ') + qT([Math.abs(c[0]), c[1]]);
}
// read "y = 5 − 2x", "y = 3x", "y = −x + 4" → [m, c]
function readLine(t) {
  const e = t.replace(/^y = /, '').replace(/−/g, '-').replace(/\s+/g, '');
  let m = Q(0), c = Q(0);
  for (const term of e.match(/[+-]?[^+-]+/g)) {
    const mm = term.match(/^([+-]?)(\d*)(x?)$/);
    if (!mm) throw new Error('cannot read ' + t);
    const v = (mm[1] === '-' ? -1 : 1) * (mm[2] ? +mm[2] : 1);
    if (mm[3]) m = Q(m[0] + v * m[1], m[1]); else c = Q(c[0] + v * c[1], c[1]);
  }
  return [m, c];
}
const PT = '\\((−?\\d+), (−?\\d+)\\)';
// ── the SVG grid, read back: scale from the axis labels ──
function grids(html) {
  return [...html.matchAll(/<svg class="wsl-g"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => {
    const s = m[1];
    const xl = [...s.matchAll(/<text class="wsl-nx" x="([-\d.]+)" y="[-\d.]+">(−?\d+)<\/text>/g)].map(t => [num(t[2]), +t[1]]);
    const yl = [...s.matchAll(/<text class="wsl-ny" x="[-\d.]+" y="([-\d.]+)">(−?\d+)<\/text>/g)].map(t => [num(t[2]), +t[1] - 3]);
    const fit = l => { const a = l[0], b = l[l.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); return { k, o: a[1] - a[0] * k, okay: l.every(([v, p]) => Math.abs(a[1] + (v - a[0]) * k - p) < 0.11) }; };
    const fx = fit(xl), fy = fit(yl.filter(([v]) => v !== 0 || true));
    const X = px => (px - fx.o) / fx.k, Y = py => (py - fy.o) / fy.k;
    const R = v => Math.abs(v - Math.round(v)) < 0.02 ? Math.round(v) : v;
    const pts = [...s.matchAll(/<circle class="wsl-pt wsl-(\w+)" cx="([-\d.]+)" cy="([-\d.]+)" r="4"\/>/g)].map(p => ({ cls: p[1], x: R(X(+p[2])), y: R(Y(+p[3])) }));
    const lines = [...s.matchAll(/<line class="wsl-ln wsl-(\w+)" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/g)].map(l => ({ cls: l[1], x1: X(+l[2]), y1: Y(+l[3]), x2: X(+l[4]), y2: Y(+l[5]) }));
    const run = [...s.matchAll(/<path class="wsl-run" d="M([-\d.]+) ([-\d.]+)H([-\d.]+)"\/>/g)].map(p => ({ x1: R(X(+p[1])), y: R(Y(+p[2])), x2: R(X(+p[3])) }));
    const rise = [...s.matchAll(/<path class="wsl-rise" d="M([-\d.]+) ([-\d.]+)V([-\d.]+)"\/>/g)].map(p => ({ x: R(X(+p[1])), y1: R(Y(+p[2])), y2: R(Y(+p[3])) }));
    const tr = (s.match(/<text class="wsl-tr"[^>]*>([+−]\d+)<\/text>/) || [])[1], tu = (s.match(/<text class="wsl-tu"[^>]*>([+−]\d+)<\/text>/) || [])[1];
    // labels on the axes run from −r to r (every 1, or every 2 past 6), and the grid is square
    const ok1 = fx.okay && fy.okay && fx.k > 0 && fy.k < 0 && Math.abs(fx.k + fy.k) < 0.01;
    return { ok: ok1, pts, lines, run, rise, tr, tu, raw: s, aria: /aria-hidden="true"/.test(m[0]) };
  });
}
const onLine = (l, p) => Math.abs((l.x2 - l.x1) * (p.y - l.y1) - (l.y2 - l.y1) * (p.x - l.x1)) < 0.05 * Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
const slope = l => (l.y2 - l.y1) / (l.x2 - l.x1);

let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 160, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, grids: 0, tri: 0, frac: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text + (q.html.match(/<svg[\s\S]*<\/svg>/) || [''])[0])).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`, t = q.text, G = grids(q.html);
        let kind, want, wantT, m;
        // the question, read and answered here
        if (t.match(/^Write the coordinates of point ([A-Z])\. \(On the grid, .*\.\)$/)) {
          kind = 'co';
          if (!ok(G.length === 1 && G[0].ok && G[0].pts.length === 1, `grid: no readable grid with one point: ${tag}`)) continue;
          const p = G[0].pts[0]; want = [p.x, p.y]; wantT = `(${T(p.x)}, ${T(p.y)})`;
          ok(Number.isInteger(p.x) && Number.isInteger(p.y) && Math.abs(p.x) <= 5 && Math.abs(p.y) <= 5, `grid: the point is not on a grid corner inside ±5: ${tag}`);
          const words = (x, a, b) => x ? Math.abs(x) + ' ' + (x < 0 ? a : b) : '0 ' + (b === 'right' ? 'across' : 'up');
          ok(strip(q.html).includes(`is ${words(p.x, 'left', 'right')} and ${words(p.y, 'down', 'up')} from the origin`), `text: the words for the point do not match the drawing: ${tag}`);
        } else if ((m = t.match(/^Complete the table of values for (y = .+)\. x: (.+)\. y: (−?\d+), \?, \?, \?, \?$/))) {
          kind = 'tb'; const [M, C] = readLine(m[1]), xs = m[2].split(', ').map(num), ys = xs.map(x => qsub(qmul(M, Q(x)), qmul(Q(-1), C)));
          ok(qeq(ys[0], Q(num(m[3]))), `table: the first y is wrong: ${tag}`);
          ok(xs.every((x, i) => !i || x === xs[i - 1] + 1), `table: the x values are not consecutive: ${tag}`);
          want = ys.slice(1); wantT = want.map(qT).join(', ');
          const cells = [...q.html.matchAll(/<td(?: class="wsl-gap")?>([^<]*)<\/td>/g)].map(c => c[1]);
          ok(cells.length === 10 && cells.slice(0, 5).map(num).join() === xs.join() && num(cells[5]) === num(m[3]) && cells.slice(6).every(c => c === ''), `table: the html table differs from the text: ${tag}`);
          Object.assign(q, { _M: M, _C: C, _xs: xs });
        } else if ((m = t.match(new RegExp(`^Is the point ${PT} on the line (y = .+)\\? Answer yes or no\\.$`)))) {
          kind = 'on'; const [M, C] = readLine(m[3]), x = num(m[1]), y = num(m[2]);
          wantT = want = qeq(Q(y), qsub(qmul(M, Q(x)), qmul(Q(-1), C))) ? 'Yes' : 'No';
        } else if (/^Find the gradient of the line drawn on the grid\. \(The line passes .*\.\)$/.test(t)) {
          kind = 'gg';
          if (!ok(G.length === 1 && G[0].ok && G[0].lines.length === 1 && G[0].pts.length === 2, `grid: no readable line with two points: ${tag}`)) continue;
          const [a, b] = G[0].pts, l = G[0].lines[0];
          ok(onLine(l, a) && onLine(l, b) && [a, b].every(p => Number.isInteger(p.x) && Number.isInteger(p.y)), `grid: the marked points are not grid corners on the line: ${tag}`);
          want = Q(b.y - a.y, b.x - a.x); wantT = qT(want);
          ok(Math.abs(slope(l) - want[0] / want[1]) < 0.01 + 0.02 * Math.abs(want[0] / want[1]), `grid: the drawn line has another gradient: ${tag}`);
          ok(strip(q.html).includes(`passes through the marked points (${T(a.x)}, ${T(a.y)}) and (${T(b.x)}, ${T(b.y)})`), `text: the text equivalent names other points: ${tag}`);
          Object.assign(q, { _rise: b.y - a.y, _run: b.x - a.x });
        } else if ((m = t.match(new RegExp(`^Find the gradient of the line through ${PT} and ${PT}\\.$`)))) {
          kind = 'gp'; const [x1, y1, x2, y2] = m.slice(1, 5).map(num);
          want = Q(y2 - y1, x2 - x1); wantT = qT(want); Object.assign(q, { _rise: y2 - y1, _run: x2 - x1 });
        } else if ((m = t.match(/^What is the gradient of the line (y = .+)\?$/))) {
          kind = 'rd'; want = readLine(m[1])[0]; wantT = qT(want); q._C = readLine(m[1])[1];
        } else if ((m = t.match(/^Where does the line (y = .+) cross the y-axis\? Give the coordinates\.$/))) {
          kind = 'rdc'; const c = readLine(m[1])[1]; want = [0, c[0]]; wantT = `(0, ${T(c[0])})`;
        } else if ((m = t.match(new RegExp(`^Write the equation of the line with gradient (−?\\d+) that crosses the y-axis at \\(0, (−?\\d+)\\)\\.$`)))) {
          kind = 'wr'; want = [Q(num(m[1])), Q(num(m[2]))]; wantT = lineT(...want);
        } else if (/^Write the equation of the straight line drawn on the grid\. \(The line passes .*\.\)$/.test(t)) {
          kind = 'wrg';
          if (!ok(G.length === 1 && G[0].ok && G[0].lines.length === 1 && G[0].pts.length === 2, `grid: no readable line: ${tag}`)) continue;
          const l = G[0].lines[0], [a, b] = G[0].pts, M = Q(b.y - a.y, b.x - a.x);
          ok(onLine(l, a) && onLine(l, b), `grid: the marked points are not on the line: ${tag}`);
          ok(a.x === 0 || b.x === 0, `grid: no marked point on the y-axis: ${tag}`);
          const c = Q(Math.round(l.y1 - slope(l) * l.x1)); want = [M, c]; wantT = lineT(M, c);
          ok(Math.abs(l.y1 - slope(l) * l.x1 - c[0]) < 0.05, `grid: the line does not cross the y-axis at a whole number: ${tag}`);
        } else if ((m = t.match(new RegExp(`^Find the equation of the straight line through ${PT} and ${PT}\\.$`)))) {
          kind = 'tp'; const [x1, y1, x2, y2] = m.slice(1, 5).map(num), M = Q(y2 - y1, x2 - x1), c = qsub(Q(y1), qmul(M, Q(x1)));
          want = [M, c]; wantT = lineT(M, c); Object.assign(q, { _p: [x1, y1] });
        } else if ((m = t.match(new RegExp(`^Find the equation of the line parallel to (y = .+) that passes through ${PT}\\.$`)))) {
          kind = 'pl'; const [M, c0] = readLine(m[1]), x = num(m[2]), y = num(m[3]), c = qsub(Q(y), qmul(M, Q(x)));
          want = [M, c]; wantT = lineT(M, c); Object.assign(q, { _c0: c0 });
          ok(!qeq(c, c0), `parallel: the new line is the same line: ${tag}`);
        } else if ((m = t.match(/^What is the gradient of the line (−?\d*)y = (−?\d*)x ([+−]) (\d+)\?$/))) {
          kind = 'ra'; const a = m[1] ? num(m[1]) : 1, b = m[2] === '' ? 1 : m[2] === '−' ? -1 : num(m[2]);
          want = Q(b, a); wantT = qT(want); Object.assign(q, { _a: a, _b: b, _c: (m[3] === '−' ? -1 : 1) * num(m[4]), _f: 0 });
        } else if ((m = t.match(/^What is the gradient of the line (−?\d*)x \+ (\d*)y = (−?\d+)\?$/))) {
          kind = 'ra'; const b = m[1] === '' ? 1 : m[1] === '−' ? -1 : num(m[1]), a = m[2] ? num(m[2]) : 1;
          want = Q(-b, a); wantT = qT(want); Object.assign(q, { _a: a, _b: b, _c: num(m[3]), _f: 1 });
        } else { ok(false, `parse: unknown question: ${tag}`); continue; }
        st.kinds[kind] = (st.kinds[kind] || 0) + 1;
        ok(q.answerText === wantT, `value: printed ${q.answerText}, computed ${wantT}: ${tag}`);
        ok(strip(q.answerHtml).replace(/ /g, '') === q.answerText.replace(/\//, '').replace(/ /g, '') || strip(q.answerHtml).replace(/ /g, '') === q.answerText.replace(/ /g, ''), `html: the answer html (${strip(q.answerHtml)}) differs: ${tag}`);
        ok(kind === 'tb' ? strip(q.html).replace(/ /g, '').startsWith(t.replace(/\. x: .*$/, '.').replace(/ /g, '')) : strip(q.html).replace(/ /g, '') === t.replace(/ /g, ''), `html: the question html (${strip(q.html)}) does not start with the text: ${tag}`);
        G.forEach(gr => ok(gr.aria, `a11y: a question grid is not aria-hidden: ${tag}`));
        if (G.length) ok(/class="wsl-sr"/.test(q.html), `a11y: a drawn question has no text equivalent: ${tag}`);
        const EQ = ['wr', 'wrg', 'tp', 'pl'].includes(kind), GR = ['gg', 'gp', 'rd', 'ra'].includes(kind);
        if (GR && want[1] > 1) st.frac++;

        // ── accepted forms, built here ──
        const forms = [q.answerText, ' ' + q.answerText + ' ', q.answerText.replace(/−/g, '-')];
        if (kind === 'co' || kind === 'rdc') forms.push(`${want[0]},${want[1]}`, `( ${want[0]} , ${want[1]} )`, `(${want[0]}; ${want[1]})`);
        if (['gg', 'gp', 'rd', 'ra'].includes(kind)) {
          forms.push('m = ' + q.answerText, 'gradient = ' + q.answerText.replace('−', '-'));
          let d = want[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
          if (d === 1 && want[1] > 1) forms.push(String(want[0] / want[1]));
          if (want[1] > 1) forms.push(`${want[0] * 3}/${want[1] * 3}`.replace(/^/, '#'));
        }
        if (EQ) {
          const [M, c] = want, mt = M[1] === 1 ? String(M[0]) : `${M[0]}/${M[1]}`, ct = String(c[0]);
          forms.push(`y=${mt}x${c[0] < 0 ? '' : '+'}${ct}`, `y = ${ct} + ${mt}x`.replace('+ -', '- '), `${mt}x + ${ct} = y`.replace('+ -', '- '), `y = ${mt}*x + ${ct}`.replace('+ -', '- '), `Y = ${mt}X + ${ct}`.replace('+ -', '- '));
        }
        if (kind === 'tb') forms.push(want.map(qT).join(' '), 'y = ' + want.map(x => qT(x).replace('−', '-')).join(','), want.map(qT).join(' ; '));
        if (kind === 'on') forms.push(want.toLowerCase(), want[0], want + ', because …');
        for (const a of forms) {
          const r = q.check(a.replace(/^#/, ''));
          if (a[0] === '#') ok(!r.correct && /simplif/i.test(r.feedback), `simplify: "${a.slice(1)}" not asked to simplify: ${tag}`);
          else ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`);
        }
        // ── the classic slips, each with its own hint ──
        const H = (a, re, what) => { const r = q.check(a); ok(!r.correct && r.kind !== 'parse' && re.test(strip(r.feedback)), `hint: ${what} ("${a}" got: ${strip(r.feedback || '')}): ${tag}`); };
        if (kind === 'co' && want[0] !== want[1]) H(`(${want[1]}, ${want[0]})`, /wrong way round/, 'x and y swapped');
        if (kind === 'co' && want[0] && want[1]) H(`(${-want[0]}, ${want[1]})`, /Check the signs/, 'a sign');
        if (['gg', 'gp'].includes(kind) && Math.abs(q._rise) !== Math.abs(q._run)) H(qT(Q(q._run, q._rise)), /not across ÷ up/, 'across ÷ up');
        if (['gg', 'gp'].includes(kind)) H(qT(Q(-want[0], want[1])), kind === 'gg' ? /goes (down|up) from left to right/ : /same order/, 'the sign');
        if (kind === 'rd' && !qeq(q._C, want)) H(qT(q._C), /crosses the y-axis/, 'c for m');
        if (kind === 'ra' && q._a > 1 && !qeq(Q(q._f ? -q._b : q._b), want)) H(qT(Q(q._f ? -q._b : q._b)), /Divide every term by/, 'not divided');
        if (kind === 'ra' && q._f && !qeq(Q(q._b, q._a), want)) H(qT(Q(q._b, q._a)), /changes sign/, 'the sign when moving the x term');
        if (EQ) {
          const [M, c] = want;
          if (!qeq(M, c) && c[0] && M[1] === 1 && c[1] === 1) H(`y = ${c[0]}x + ${M[0]}`.replace('+ -', '- '), /swapped/, 'm and c swapped');
          if (kind === 'pl') H(lineT(M, q._c0), /Parallel lines have the same gradient but/, 'the same c as the given line');
          if (kind === 'tp' && c[0] !== q._p[1]) H(lineT(M, Q(q._p[1])), /put one of the points/, 'c taken as a y-coordinate');
          if (kind === 'tp' || kind === 'wrg') H(lineT(Q(-M[0], M[1]), c), /sign of the gradient/, 'the sign of m');
        }
        if (kind === 'tb') {
          const xs = q._xs.slice(1), M = q._M, C = q._C, slip = xs.map(x => qmul(M, Q(x * C[1] + C[0], C[1])));
          if (!slip.every((v, i) => qeq(v, want[i]))) H(slip.map(qT).join(', '), /Multiply first/, 'm(x + c)');
          { const r = q.check(want.slice(0, 3).map(qT).join(', ')); ok(!r.correct && /4 gaps/.test(r.feedback), `hint: a missing value not named: ${tag}`); }
          const neg = xs.findIndex(x => x < 0);
          if (neg >= 0) { const w = want.map((v, i) => i === neg ? qsub(qmul(M, Q(-xs[i])), qmul(Q(-1), C)) : v); if (!qeq(w[neg], want[neg])) H(w.map(qT).join(', '), /x is negative/, 'a negative x'); }
        }
        if (kind === 'on') H(want === 'Yes' ? 'no' : 'yes', /Put x = /, 'yes/no');
        for (const w of ['(1, 2, 3)', 'y =', 'x = 3x', '3x - 2', 'banana', '1/0']) { const r = q.check(w); ok(!r.correct, `reject: "${w}" accepted: ${tag}`); }

        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), SG = grids(Hs.join(' '));
        ok(strip(Hs[Hs.length - 1]).replace(/ \(.*\)$/, '').replace(/^.* = /, '').replace(/^(Yes|No):.*$/, '$1').replace(/ /g, '') === (kind === 'co' ? q.answerText : q.answerText).replace(/^y=/, '').replace(/ /g, '').replace(/^y = /, '') ||
          strip(Hs[Hs.length - 1]).replace(/ /g, '').endsWith(q.answerText.replace(/ /g, '').replace(/\//, '')) || strip(Hs[Hs.length - 1]).replace(/ /g, '').endsWith(q.answerText.replace(/ /g, '')) ||
          strip(Hs[Hs.length - 1]).replace(/ /g, '').includes(q.answerText.replace(/ /g, '').replace(/\//, '')), `steps: the last line does not give the answer (${strip(Hs[Hs.length - 1])}): ${tag}`);
        st.grids += SG.length;
        for (const gr of SG) {
          ok(gr.ok && gr.aria, `steps-grid: unreadable axes: ${tag}`);
          for (const l of gr.lines) for (const p of gr.pts) if (!(kind === 'on' && p.cls === 'n') && !(kind === 'pl' && l.cls === 'o')) ok(onLine(l, p), `steps-grid: the point (${p.x}, ${p.y}) is off the drawn line: ${tag}`);
          if (kind === 'on' && want === 'No') ok(gr.pts.every(p => !gr.lines.some(l => onLine(l, p))), `steps-grid: the point not on the line is drawn on it: ${tag}`);
          if (gr.run.length && gr.tr) {
            st.tri++;
            const r = gr.run[0], u = gr.rise[0];
            ok(r && u && u.x === r.x2 && u.y1 === r.y, `triangle: the up does not start where the across ends: ${tag}`);
            if (gr.tu) {
              ok(num(gr.tr.replace('+', '')) === r.x2 - r.x1 && num(gr.tu.replace('+', '')) === u.y2 - u.y1, `triangle: labels ${gr.tr}, ${gr.tu} but measured ${r.x2 - r.x1}, ${u.y2 - u.y1}: ${tag}`);
              if (q._rise !== undefined) ok(Q(u.y2 - u.y1, r.x2 - r.x1).join() === Q(q._rise, q._run).join(), `triangle: the triangle shows another gradient: ${tag}`);
              ok(gr.pts.some(p => p.x === r.x1 && p.y === r.y) && gr.pts.some(p => p.x === u.x && p.y === u.y2), `triangle: the triangle does not join the two points: ${tag}`);
            }
          }
          if (kind === 'co' && gr.run.length) { const r = gr.run[0], u = gr.rise[0]; ok(r.x1 === 0 && r.y === 0 && r.x2 === want[0] && u.y2 === want[1], `walk: the walk from the origin does not end on the point: ${tag}`); }
        }
        if (['gg', 'gp', 'tp'].includes(kind)) {
          const gl = strip(Hs.find(h => /wsl-rm/.test(h)) || ''); ok(/change in y ÷ change in x = −?\d+ ÷ \(?−?\d+\)? = /.test(gl), `steps: no gradient line (${gl}): ${tag}`);
        }
        if (kind === 'tp' || kind === 'pl') { const cl = Hs.filter(h => /wsl-rc/.test(h)).map(strip).pop() || ''; ok(cl.endsWith('= ' + T(want[1][0])), `steps: the c line (${cl}) does not end with c: ${tag}`); }
        // level rules
        const lv = { bronze: ['co', 'tb', 'on'], silver: ['gg', 'gp', 'rd', 'rdc', 'wr', 'wrg'], gold: ['tp', 'pl', 'ra', 'wrg'] }[level];
        ok(lv.includes(kind), `level: ${kind} at ${level}: ${tag}`);
        if (kind === 'tp' || kind === 'pl') ok(want[0][1] === 1 && want[1][1] === 1, `gold: the equation has whole-number m and c: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['co', 'tb', 'on'].every(k => share('bronze', k) > 0.15), `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(['gg', 'gp', 'rd', 'wr'].every(k => share('silver', k) > 0.08) && share('silver', 'wrg') > 0.05 && share('silver', 'rdc') > 0.04, `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(['tp', 'pl', 'ra'].every(k => share('gold', k) > 0.12) && share('gold', 'wrg') > 0.03, `mix: gold ${JSON.stringify(stats.gold.kinds)}`);
ok(stats.silver.frac > 200 && stats.gold.frac > 200, `mix: fractional gradients silver ${stats.silver.frac}, gold ${stats.gold.frac}`);
ok(stats.silver.tri > 1000, `mix: gradient triangles drawn ${stats.silver.tri}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.html + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.html === a[0].questions[i].html).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.html).join() === a[2].questions.map(q => q.html).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples and named slips ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `example: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'co', x: 3, y: -2, l: 0 }); ok(q.answerText === '(3, −2)', 'example: A at (3, −2)'); hint(q, '(-2, 3)', /wrong way round/, 'swapped');
q = mk({ k: 'tb', m: 2, c: 1, x0: -1 }); ok(q.text === 'Complete the table of values for y = 2x + 1. x: −1, 0, 1, 2, 3. y: −1, ?, ?, ?, ?' && q.answerText === '1, 3, 5, 7', 'example: table for y = 2x + 1');
hint(q, '2, 4, 6, 8', /Multiply first/, 'm(x + c)');
q = mk({ k: 'tb', m: 3, c: -2, x0: -2 }); ok(q.answerText === '−5, −2, 1, 4', 'example: table for y = 3x − 2 from −2'); hint(q, '1, -2, 1, 4', /x is negative/, 'negative x');
q = mk({ k: 'on', m: 3, c: 1, x: 2, d: 0 }); ok(q.text === 'Is the point (2, 7) on the line y = 3x + 1? Answer yes or no.' && q.answerText === 'Yes', 'example: (2, 7) on y = 3x + 1');
q = mk({ k: 'gp', x1: 1, y1: 2, dx: 2, dy: 6 }); ok(q.text === 'Find the gradient of the line through (1, 2) and (3, 8).' && q.answerText === '3', 'example: gradient through (1, 2) and (3, 8)');
hint(q, '1/3', /not across ÷ up/, 'across ÷ up');
q = mk({ k: 'gp', x1: -1, y1: 4, dx: 4, dy: -6 }); ok(q.answerText === '−3/2', 'example: gradient through (−1, 4) and (3, −2) is −3/2');
ok(q.check('-1.5').correct && q.check('−3/2').correct && q.check('-6/4').kind === 'simplify', 'example: −1.5 accepted, −6/4 asked to simplify');
hint(q, '3/2', /same order/, 'sign');
q = mk({ k: 'gg', x1: -2, y1: 5, dx: 2, dy: -4 }); ok(q.answerText === '−2', 'example: a falling line has gradient −2'); hint(q, '2', /goes down from left to right/, 'sign');
q = mk({ k: 'rd', m: -2, c: 5, ask: 'm', nf: true }); ok(q.text === 'What is the gradient of the line y = 5 − 2x?' && q.answerText === '−2', 'example: y = 5 − 2x has gradient −2');
hint(q, '5', /crosses the y-axis/, 'c for m');
q = mk({ k: 'rd', m: 3, c: -4, ask: 'c', nf: false }); ok(q.answerText === '(0, −4)', 'example: y = 3x − 4 crosses at (0, −4)'); hint(q, '(-4, 0)', /x = 0/, '(c, 0)');
q = mk({ k: 'wr', m: 3, c: -2, g: false }); ok(q.answerText === 'y = 3x − 2', 'example: gradient 3 through (0, −2)'); hint(q, 'y = -2x + 3', /swapped/, 'swapped');
q = mk({ k: 'tp', m: 3, c: 2, x1: 1, x2: 3 }); ok(q.text === 'Find the equation of the straight line through (1, 5) and (3, 11).' && q.answerText === 'y = 3x + 2', 'example: through (1, 5) and (3, 11)');
hint(q, 'y = 3x + 5', /put one of the points/, 'c = y1');
q = mk({ k: 'pl', m: 2, c0: 3, c: 5, x: 1 }); ok(q.text === 'Find the equation of the line parallel to y = 2x + 3 that passes through (1, 7).' && q.answerText === 'y = 2x + 5', 'example: parallel to y = 2x + 3 through (1, 7)');
hint(q, 'y = 2x + 3', /Parallel lines have the same gradient but/, 'same c');
q = mk({ k: 'ra', a: 2, b: 6, c: 4, f: 0 }); ok(q.text === 'What is the gradient of the line 2y = 6x + 4?' && q.answerText === '3', 'example: 2y = 6x + 4 has gradient 3'); hint(q, '6', /Divide every term by 2/, 'not divided');
q = mk({ k: 'ra', a: 1, b: 3, c: 7, f: 1 }); ok(q.text === 'What is the gradient of the line 3x + y = 7?' && q.answerText === '−3', 'example: 3x + y = 7 has gradient −3'); hint(q, '3', /changes sign/, 'sign');
q = mk({ k: 'ra', a: 2, b: 3, c: 8, f: 1 }); ok(q.answerText === '−3/2', 'example: 3x + 2y = 8 has gradient −3/2');
// fuzz: never crash, always a message
const pool = [mk({ k: 'co', x: 3, y: -2, l: 0 }), mk({ k: 'tb', m: 2, c: 1, x0: -1 }), mk({ k: 'on', m: 3, c: 1, x: 2, d: 1 }), mk({ k: 'gp', x1: -1, y1: 4, dx: 4, dy: -6 }), mk({ k: 'tp', m: 3, c: 2, x1: 1, x2: 3 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+=/.,;()xyXYmc ^*eyesno'; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'straight-line-graphs.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: straight-line-graphs.js is ${bytes} bytes (budget 20 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-straight-line-graphs: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly; ` +
  `${stats.bronze.grids + stats.silver.grids + stats.gold.grids} worked-solution grids and ${stats.bronze.tri + stats.silver.tri + stats.gold.tri} gradient triangles read back; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
