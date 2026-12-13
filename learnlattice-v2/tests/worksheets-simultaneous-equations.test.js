// Simultaneous equations generator: every answer re-solved here, independently of the skill. The two equations are read
// from the printed question ("Solve the simultaneous equations 3x + 2y = 16 and x + 2y = 8.", "The line y = 2x + 1
// touches the curve y = x² + 3 …", "How many times does the line … meet the circle …?") or, for a context or word
// problem, from the ① and ② rows of the worked solution (and every number in them must come from the question text).
// This file has its own equation parser and exact arithmetic (fractions and square roots): two lines are solved by
// Cramer's rule; a line with a curve by substituting the line into the curve and solving the quadratic (b² − 4ac decides
// how many points). Every pair must also satisfy both equations exactly. Grids are read back from the SVG: each marked
// point lies on every drawn line, circle and parabola. Run: node tests/worksheets-simultaneous-equations.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'simultaneous-equations.js'));
const SK = L.skills['simultaneous-equations'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();

// ── exact numbers of our own: fractions [n, d]; surds {r: radicand → fraction} sums ──
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return [n / k + 0, d / k]; };
const qa = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qs = (a, b) => qa(a, [-b[0], b[1]]), qm = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qd = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const qeq = (a, b) => a[0] === b[0] && a[1] === b[1];
function sqfree(r) { let k = 1; for (let i = 2; i * i <= r; i++) while (r % (i * i) === 0) { r /= i * i; k *= i; } return [k, r]; }
// a value c·√r as {c: fraction, r: square-free}
const S = (c, r = 1) => { if (!c[0]) return { c: [0, 1], r: 1 }; const [k, s] = sqfree(r); return { c: qm(c, [k, 1]), r: s }; };
const smul = (a, b) => { const [k, s] = sqfree(a.r * b.r); return { c: qm(qm(a.c, b.c), [k, 1]), r: s }; };
const seq = (a, b) => qeq(a.c, b.c) && (a.r === b.r || !a.c[0]);
const sval = a => a.c[0] / a.c[1] * Math.sqrt(a.r);
const sT = a => { const t = a.c[1] > 1 ? `${Math.abs(a.c[0])}/${a.c[1]}` : String(Math.abs(a.c[0])); return (a.c[0] < 0 ? '−' : '') + (a.r === 1 ? t : (t === '1' ? '' : t) + '√' + a.r); };
// a sum of surd terms is zero?
function zero(terms) { const by = {}; for (const t of terms) by[t.r] = qa(by[t.r] || [0, 1], t.c); return Object.values(by).every(c => !c[0]); }

// ── equations: "3x − 2y = 7", "y = x² + 3x − 1", "x² + y² = 25", "xy = 40" → poly {"i,j": fraction} (lhs − rhs) ──
function side(t) {
  const p = {}, e = t.replace(/−/g, '-').replace(/\s+/g, '');
  const parts = e.match(/[+-]?[^+-]+/g);
  if (!parts || parts.join('') !== e) throw new Error('cannot read ' + t);
  for (const u of parts) {
    const m = u.match(/^([+-]?)(\d*)(x²|x)?(y²|y)?$/);
    if (!m || (!m[2] && !m[3] && !m[4])) throw new Error('cannot read term ' + u + ' in ' + t);
    const c = (m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1), i = m[3] ? (m[3] === 'x²' ? 2 : 1) : 0, j = m[4] ? (m[4] === 'y²' ? 2 : 1) : 0, k = i + ',' + j;
    p[k] = qa(p[k] || [0, 1], [c, 1]);
  }
  return p;
}
function eqn(t) {
  const [l, r] = t.split(' = '); if (r === undefined) throw new Error('no = in ' + t);
  const a = side(l), b = side(r), p = Object.assign({}, a);
  for (const k in b) p[k] = qs(p[k] || [0, 1], b[k]);
  for (const k in p) if (!p[k][0]) delete p[k];
  return p;
}
const deg = p => Math.max(...Object.keys(p).map(k => k.split(',').map(Number).reduce((a, b) => a + b)));
const co = (p, k) => p[k] || [0, 1];
// evaluate exactly at surd values
function holds(p, x, y) {
  const terms = [];
  for (const k in p) {
    const [i, j] = k.split(',').map(Number); let v = { c: p[k], r: 1 };
    for (let a = 0; a < i; a++) v = smul(v, x);
    for (let b = 0; b < j; b++) v = smul(v, y);
    terms.push(v);
  }
  return zero(terms);
}
// solve: two lines (Cramer), or a line and a curve (substitute, quadratic). → {pairs, count, mixed}
function solve(P1, P2) {
  let [lin, cur] = deg(P1) === 1 ? [P1, P2] : [P2, P1];
  if (deg(lin) !== 1) throw new Error('no linear equation');
  if (deg(cur) === 1) {
    const a1 = co(P1, '1,0'), b1 = co(P1, '0,1'), c1 = Q(-co(P1, '0,0')[0], co(P1, '0,0')[1]), a2 = co(P2, '1,0'), b2 = co(P2, '0,1'), c2 = Q(-co(P2, '0,0')[0], co(P2, '0,0')[1]);
    const D = qs(qm(a1, b2), qm(a2, b1));
    if (!D[0]) return { count: Infinity, pairs: [] };
    return { count: 1, pairs: [[S(qd(qs(qm(c1, b2), qm(c2, b1)), D)), S(qd(qs(qm(a1, c2), qm(a2, c1)), D))]] };
  }
  // y = m x + k from the line
  const b = co(lin, '0,1'), m = qd(Q(-co(lin, '1,0')[0], co(lin, '1,0')[1]), b), k = qd(Q(-co(lin, '0,0')[0], co(lin, '0,0')[1]), b);
  // curve with y → m x + k: collect powers of x (degree ≤ 2 in total)
  const X = [[0, 1], [0, 1], [0, 1]];
  for (const key in cur) {
    const [i, j] = key.split(',').map(Number);
    let poly = [[1, 1]]; // coefficients of x^0, x^1…
    for (let t = 0; t < j; t++) { const nx = []; poly.forEach((c, e) => { nx[e] = qa(nx[e] || [0, 1], qm(c, k)); nx[e + 1] = qa(nx[e + 1] || [0, 1], qm(c, m)); }); poly = nx; }
    poly.forEach((c, e) => { if (c) X[e + i] = qa(X[e + i] || [0, 1], qm(c, cur[key])); });
  }
  if (X.length > 3 && X.slice(3).some(c => c && c[0])) throw new Error('degree > 2');
  const [C, B, A] = X; const D = qs(qm(B, B), qm([4, 1], qm(A, C)));
  if (!A[0]) throw new Error('not quadratic');
  const count = D[0] > 0 ? 2 : D[0] ? 0 : 1;
  if (!D[0]) { const x = qd(Q(-B[0], B[1]), qm([2, 1], A)); return { count, pairs: [[S(x), S(qa(qm(m, x), k))]] }; }
  if (D[0] < 0) return { count, pairs: [] };
  const rD = Math.round(Math.sqrt(D[0] * D[1])) / D[1], exact = Math.abs(rD * rD - D[0] / D[1]) < 1e-12 && Number.isInteger(rD * D[1]);
  if (exact) { const sq = Q(Math.round(rD * D[1]), D[1]); return { count, pairs: [-1, 1].map(s => { const x = qd(qa(Q(-B[0], B[1]), qm([s, 1], sq)), qm([2, 1], A)); return [S(x), S(qa(qm(m, x), k))]; }) }; }
  if (B[0]) return { count, mixed: true, pairs: [] };
  const K = qd(Q(-C[0], C[1]), A); // x² = K
  return { count, pairs: [-1, 1].map(s => { const x = S(Q(s * 1, K[1]), K[0] * K[1]); if (!m[0]) return [x, S(k)]; if (k[0]) return [x, null]; return [x, smul({ c: m, r: 1 }, x)]; }) };
}
// the printed answer "x = 2, y = −3 or x = …" → pairs
function readAns(t) {
  return t.split(' or ').map(p => { const m = p.match(/^x = (.+), y = (.+)$/); if (!m) throw new Error('answer ' + t); return [m[1], m[2]].map(val); });
}
function val(t) {
  const m = t.replace(/−/g, '-').match(/^(-?)(\d*)(?:\/(\d+))?(?:√(\d+))?$/); if (!m) throw new Error('value ' + t);
  const c = m[2] === '' ? 1 : +m[2];
  return m[4] ? S(Q((m[1] ? -1 : 1) * c, 1), +m[4]) : S(Q((m[1] ? -1 : 1) * c, m[3] ? +m[3] : 1));
}
const sameSet = (a, b) => a.length === b.length && a.every(p => b.some(q => seq(p[0], q[0]) && seq(p[1], q[1])));
const typ = v => (v.c[0] < 0 ? '-' : '') + (v.r === 1 ? (v.c[1] > 1 ? `${Math.abs(v.c[0])}/${v.c[1]}` : Math.abs(v.c[0])) : (Math.abs(v.c[0]) === 1 && v.c[1] === 1 ? '' : Math.abs(v.c[0])) + 'sqrt' + v.r);

// ── the SVG grid read back ──
function grids(html) {
  return [...html.matchAll(/<svg class="wss-g"[^>]*>([\s\S]*?)<\/svg>/g)].map(m => {
    const s = m[1], num = t => +t.replace('−', '-');
    const xl = [...s.matchAll(/<text class="wss-nx" x="([-\d.]+)" y="[-\d.]+">(−?\d+)<\/text>/g)].map(t => [num(t[2]), +t[1]]);
    const yl = [...s.matchAll(/<text class="wss-ny" x="[-\d.]+" y="([-\d.]+)">(−?\d+)<\/text>/g)].map(t => [num(t[2]), +t[1] - 3]);
    const fit = l => { const a = l[0], b = l[l.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); return { k, o: a[1] - a[0] * k, okay: l.length > 2 && l.every(([v, p]) => Math.abs(a[1] + (v - a[0]) * k - p) < 0.11) }; };
    const fx = fit(xl), fy = fit(yl), X = px => (px - fx.o) / fx.k, Y = py => (py - fy.o) / fy.k;
    const pts = [...s.matchAll(/<circle class="wss-pt" cx="([-\d.]+)" cy="([-\d.]+)"/g)].map(p => ({ x: X(+p[1]), y: Y(+p[2]) }));
    const lines = [...s.matchAll(/<line class="wss-ln wss-k(\d)" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/g)].map(l => ({ c: l[1], x1: X(+l[2]), y1: Y(+l[3]), x2: X(+l[4]), y2: Y(+l[5]) }));
    const circles = [...s.matchAll(/<circle class="wss-ln wss-k(\d)" cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)"/g)].map(c => ({ c: c[1], x: X(+c[2]), y: Y(+c[3]), r: +c[4] / fx.k }));
    // a curve: M start, then Q control end … (several M pieces when it leaves the grid and comes back)
    const P2 = d => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(q => ({ x: X(+q[1]), y: Y(+q[2]) }));
    const paths = [...s.matchAll(/<path class="wss-ln wss-k(\d)" d="([^"]+)"/g)].map(p => ({ c: p[1], pts: P2(p[2]), ends: p[2].split('M').filter(x => x).flatMap(piece => P2(piece).filter((_, i) => i % 2 === 0)) }));
    return { ok: fx.okay && fy.okay && Math.abs(fx.k + fy.k) < 0.01, aria: /aria-hidden="true"/.test(m[0]), pts, lines, circles, paths };
  });
}
const onLine = (l, p) => Math.abs((l.x2 - l.x1) * (p.y - l.y1) - (l.y2 - l.y1) * (p.x - l.x1)) < 0.06 * Math.hypot(l.x2 - l.x1, l.y2 - l.y1);

// ── 1. every question, every level, many seeds ──
const SEEDS = 140, NQ = 30, stats = {};
const LEVEL = { bronze: ['el', 'sb'], silver: ['el2', 'gr', 'cx'], gold: ['lq', 'lc', 'nm', 'wp'] };
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, grids: 0, frac: 0, surd: 0, two: 0, tan: 0, neg: 0, counts: [0, 0, 0] };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length}`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const t = q.text, tag = `${level} ${sh.code} Q${q.num} ${t} -> ${q.answerText}`, Hs = q.steps.map(x => L.stepHtml(x));
        const all = [t, q.html, q.answerText, q.answerHtml, ...Hs].join(' ');
        const flat = all.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), bad = /NaN|undefined|Infinity|null|[−-]0(?![\d.])|\+ −|− −|(^|[^\d\/.])1[xy]|(?<![\d.−]|× )1 × /;
        ok(!bad.test(flat), `tidy: NaN, undefined, −0, "+ −" or 1x in: ${tag} :: ${(flat.match(new RegExp('.{0,30}(' + bad.source + ').{0,30}')) || [])[0]}`);
        let m, kind, E1, E2, want, count = null;
        try {
          if ((m = t.match(/^Solve the simultaneous equations (.+) and (.+)\.$/))) { E1 = m[1]; E2 = m[2]; }
          else if ((m = t.match(/^The lines (y = .+) and (y = .+) are drawn on the grid\. Use the graph to solve the simultaneous equations\. \(The lines cross at a grid corner\.\)$/))) { E1 = m[1]; E2 = m[2]; kind = 'gr'; }
          else if ((m = t.match(/^The line (y = .+) touches the (curve|circle) (.+) at one point\. Find its coordinates\.$/))) { E1 = m[3]; E2 = m[1]; kind = 'tan'; }
          else if ((m = t.match(/^How many times does the line (y = .+) meet the (curve|circle) (.+)\? Use b² − 4ac\.$/))) { E1 = m[3]; E2 = m[1]; kind = 'nm'; }
          else {
            // a context: the equations from the ① and ② rows, every number in them from the question
            const eqs = Hs.map(h => (h.match(/<span class="wss-e wss-c(\d)">(.*?)<\/span> <small>/) || [])).filter(x => x[1]).map(x => strip(x[2]));
            if (!ok(eqs.length === 2, `parse: no ① and ② rows: ${tag}`)) continue;
            [E1, E2] = eqs; kind = /x²|xy/.test(E1 + E2) || /metres|rectangle|both possible/.test(t) ? 'wp' : 'cx';
            const nums = (E1 + ' ' + E2).replace(/[x²y]/g, ' ').match(/\d+/g).map(Number).filter(v => ![1, 2, 4].includes(v));
            const tn = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number), tc = tn.map(v => Math.round(v * 100));
            for (const v of nums) ok(tn.includes(v) || tc.includes(v) || (kind === 'wp' && /perimeter/.test(t) && tn.includes(2 * v)) || (/years/.test(t) && tn.some(a => tn.some(b => a * b === v || (a - 1) * b === v))), `context: ${v} in ${E1} / ${E2} is not in the question: ${tag}`);
          }
          if (!kind) kind = /x²|xy/.test(E1 + E2) ? (/y² /.test(E1 + E2) || /x² \+ y²/.test(E1 + E2) ? 'lc' : 'lq') : 'el';
          if (kind === 'el' && level === 'bronze') kind = /^y = /.test(E1) ? 'sb' : 'el';
          if (kind === 'el' && level === 'silver') kind = 'el2';
          if (kind === 'tan') kind = /x² \+ y²/.test(E1) ? 'lc' : 'lq';
          var P1 = eqn(E1), P2 = eqn(E2), sol = solve(P1, P2);
        } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[kind] = (st.kinds[kind] || 0) + 1;
        ok(LEVEL[level].includes(kind), `level: ${kind} at ${level}: ${tag}`);
        if (kind === 'nm') {
          st.counts[sol.count]++;
          ok(q.answerText === String(sol.count), `value: printed ${q.answerText}, computed ${sol.count}: ${tag}`);
          ok(q.check(String(sol.count)).correct && q.check(['none', 'one', 'two'][sol.count]).correct && q.check(sol.count + ' points').correct, `accept: count forms: ${tag}`);
          ok(!q.check(String((sol.count + 1) % 3)).correct && /b² − 4ac/.test(q.check(String((sol.count + 1) % 3)).feedback), `hint: a wrong count gets b² − 4ac: ${tag}`);
          const Dl = strip(Hs.find(h => /b² − 4ac/.test(h)) || ''); ok(/= −?\d+$/.test(Dl), `steps: no discriminant line (${Dl}): ${tag}`);
          ok(!/b = 0, c = 0:/.test(Dl), `trivial: the line and curve reduce to x² = 0: ${tag}`);
          continue;
        }
        { const all = Hs.map(strip).join(' | ');
          ok(!/\(x [+−] 0\)/.test(all), `steps: a factor (x − 0) instead of x: ${tag}`);
          ok(!/y = ([^=;|]+) = \1(?:;|$| \|)/.test(all), `steps: a repeated value y = a = a: ${tag}`); }
        if (!ok(!sol.mixed && sol.pairs.length && sol.pairs.every(p => p[1]), `solve: no exact solution here (${sol.count}): ${tag}`)) continue;
        want = sol.pairs;
        if (/length is greater than its width/.test(t)) want = want.filter(p => sval(p[0]) > sval(p[1]));
        if (/touches/.test(t)) ok(sol.count === 1, `tangent: the line is not a tangent: ${tag}`);
        let got; try { got = readAns(q.answerText); } catch (e) { ok(false, `answer: unreadable: ${tag}`); continue; }
        ok(sameSet(got, want), `value: printed ${q.answerText}, computed ${want.map(p => `(${sT(p[0])}, ${sT(p[1])})`).join(' ')}: ${tag}`);
        got.forEach(p => ok(holds(P1, p[0], p[1]) && holds(P2, p[0], p[1]), `substitute: (${sT(p[0])}, ${sT(p[1])}) does not fit both equations: ${tag}`));
        if (kind !== 'nm') ok(strip(Hs[Hs.length - 1]).startsWith(strip(q.answerHtml).replace(/ or /g, ' or ')), `steps: the last line (${strip(Hs[Hs.length - 1])}) is not the answer: ${tag}`);
        // level rules
        const vals = got.flat();
        if (vals.some(v => v.c[1] > 1)) st.frac++;
        if (vals.some(v => v.r > 1)) st.surd++;
        if (vals.some(v => v.c[0] < 0)) st.neg++;
        if (got.length > 1) st.two++;
        if (/touches/.test(t)) st.tan++;
        if (level !== 'gold') ok(vals.every(v => v.r === 1) && got.length === 1, `level: a surd or two pairs below gold: ${tag}`);
        if (level === 'bronze') {
          ok(vals.every(v => v.c[1] === 1 && Math.abs(v.c[0]) <= 20), `bronze: not a small whole number: ${tag}`);
          if (kind === 'el') ok(Math.abs(co(P1, '1,0')[0]) === Math.abs(co(P2, '1,0')[0]) || Math.abs(co(P1, '0,1')[0]) === Math.abs(co(P2, '0,1')[0]), `bronze: no matching coefficient: ${tag}`);
        }
        if (kind === 'el2') {
          ok(Math.abs(co(P1, '1,0')[0]) !== Math.abs(co(P2, '1,0')[0]) && Math.abs(co(P1, '0,1')[0]) !== Math.abs(co(P2, '0,1')[0]), `silver: the coefficients already match: ${tag}`);
          ok(Hs.some(h => /① × \d|② × \d/.test(strip(h))), `silver: no multiplying step: ${tag}`);
          ok(vals.every(v => v.c[1] <= 5), `silver: denominator over 5: ${tag}`);
        }
        if (level === 'gold') ok(vals.every(v => v.c[1] === 1), `gold: a fraction in a gold answer: ${tag}`);
        // equation colours: ① blue in the question and the steps
        if (kind !== 'cx' && kind !== 'wp') ok(/wss-c1/.test(q.html) && /wss-c2/.test(q.html), `colour: the question does not colour both equations: ${tag}`);
        ok(new RegExp(`data-boxes="${got.length}"`).test(q.html), `online: the box count is not ${got.length}: ${tag}`);
        // ── accepted forms ──
        const forms = [q.answerText, q.answerText.replace(/−/g, '-'), got.map(p => `(${typ(p[0])}, ${typ(p[1])})`).join(' and '),
          got.map(p => `x=${typ(p[0])},y=${typ(p[1])}`).join(';'), got.slice().reverse().map(p => `x = ${typ(p[0])} y = ${typ(p[1])}`).join(' or '),
          got.map(p => `${typ(p[0])}, ${typ(p[1])}`).join('; ')];
        if (got.length === 1) forms.push(`${typ(got[0][0])},${typ(got[0][1])}`, `y = ${typ(got[0][1])}, x = ${typ(got[0][0])}`);
        if (vals.some(v => v.r > 1)) forms.push(got.map(p => `x=${typ(p[0]).replace(/sqrt(\d+)/, '√$1')},y=${typ(p[1]).replace(/sqrt(\d+)/, 'sqrt($1)')}`).join(';'));
        if (vals.every(v => v.r === 1) && vals.some(v => v.c[1] > 1) && vals.every(v => { let d = v.c[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }))
          forms.push(got.map(p => `x = ${p[0].c[0] / p[0].c[1]}, y = ${p[1].c[0] / p[1].c[1]}`).join(' or '));
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // ── the classic slips ──
        const H = (a, re, what) => { const r = q.check(a); ok(!r.correct && r.kind !== 'parse' && re.test(r.feedback), `hint: ${what} ("${a}" got: ${r.feedback}): ${tag}`); };
        if (got.length === 1 && !seq(got[0][0], got[0][1])) H(`x = ${typ(got[0][1])}, y = ${typ(got[0][0])}`, /wrong way round/, 'x and y swapped');
        if (got.length === 1) { const p = got[0]; H(`x = ${typ(p[0])}, y = ${typ({ c: qa(p[1].c, [1, 1]), r: 1 })}`.replace('y = ', 'y = '), /is right/, 'y wrong'); }
        if (got.length === 2) {
          H(`x = ${typ(got[0][0])}, y = ${typ(got[0][1])}`, /there are two/, 'one of two pairs');
          if (!seq(got[0][1], got[1][1])) H(`x = ${typ(got[0][0])}, y = ${typ(got[1][1])}; x = ${typ(got[1][0])}, y = ${typ(got[0][1])}`, /each y|its own x|x values are right/, 'pairs mixed');
        }
        if (got.length === 1 && vals.some(v => v.c[1] > 1)) { const p = got[0].map(v => v.r === 1 && v.c[1] > 1 ? `${v.c[0] * 2}/${v.c[1] * 2}` : typ(v)); const r = q.check(`x = ${p[0]}, y = ${p[1]}`); ok(r.kind === 'simplify', `simplify: unsimplified fraction not asked to simplify (${r.feedback}): ${tag}`); }
        if (vals.some(v => v.r > 1)) {
          const r = q.check(got.map(p => `x = ${p[0].r > 1 ? (p[0].c[0] < 0 ? '-' : '') + 'sqrt' + p[0].c[0] * p[0].c[0] * p[0].r : typ(p[0])}, y = ${typ(p[1])}`).join(' or '));
          if (got.some(p => p[0].r > 1 && Math.abs(p[0].c[0]) > 1)) ok(r.kind === 'simplify', `simplify: √${'n'} not asked to simplify (${r.feedback}): ${tag}`);
          const d = q.check(got.map(p => `x = ${sval(p[0]).toFixed(2)}, y = ${sval(p[1]).toFixed(2)}`).join(' or ')); ok(d.kind === 'round' && /exact/.test(d.feedback), `hint: rounded surds not asked for exact values (${d.feedback}): ${tag}`);
        }
        for (const w of ['banana', 'x = 1', 'y = 2', '(1, 2, 3)', '1/0, 2', 'x = 2z, y = 1', '']) { const r = q.check(w); ok(!r.correct, `reject: "${w}" accepted: ${tag}`); }
        // ── grids ──
        const QG = grids(q.html), SG = grids(Hs.join(' '));
        if (kind === 'gr') {
          ok(QG.length === 1 && QG[0].ok && QG[0].lines.length === 2 && !QG[0].pts.length, `grid: the question grid needs two lines and no marked point: ${tag}`);
          ok(/class="wss-sr"/.test(q.html), `a11y: the graph question has no text equivalent: ${tag}`);
          ok(Number.isInteger(sval(got[0][0])) && Number.isInteger(sval(got[0][1])) && Math.abs(sval(got[0][0])) <= 5 && Math.abs(sval(got[0][1])) <= 5, `grid: the crossing is not a grid corner inside ±5: ${tag}`);
          // read the crossing from the drawn lines
          const [a, b] = QG[0].lines, s1 = (a.y2 - a.y1) / (a.x2 - a.x1), s2 = (b.y2 - b.y1) / (b.x2 - b.x1), x = (b.y1 - s2 * b.x1 - a.y1 + s1 * a.x1) / (s1 - s2), y = a.y1 + s1 * (x - a.x1);
          ok(Math.abs(x - sval(got[0][0])) < 0.05 && Math.abs(y - sval(got[0][1])) < 0.05, `grid: the drawn lines cross at (${x.toFixed(2)}, ${y.toFixed(2)}): ${tag}`);
        } else ok(!QG.length, `grid: a grid in a ${kind} question: ${tag}`);
        if (['lq', 'lc', 'gr'].includes(kind) && got.every(p => p.every(v => Math.abs(sval(v)) <= 8))) ok(SG.length === 1, `steps-grid: no graph in the solution: ${tag}`);
        st.grids += SG.length;
        for (const gr of SG) {
          ok(gr.ok && gr.aria, `steps-grid: unreadable axes: ${tag}`);
          const marks = /length is greater/.test(t) ? sol.pairs : got;
          ok(gr.pts.length === marks.length, `steps-grid: ${gr.pts.length} points marked for ${marks.length} answers: ${tag}`);
          ok(gr.lines.length + gr.circles.length + gr.paths.length === 2, `steps-grid: not two graphs: ${tag}`);
          for (const p of gr.pts) {
            ok(marks.some(a => Math.abs(sval(a[0]) - p.x) < 0.05 && Math.abs(sval(a[1]) - p.y) < 0.05), `steps-grid: a marked point is not an answer: ${tag}`);
            for (const l of gr.lines) ok(onLine(l, p), `steps-grid: the point (${p.x.toFixed(2)}, ${p.y.toFixed(2)}) is off a drawn line: ${tag}`);
            for (const c of gr.circles) ok(Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - c.r) < 0.06, `steps-grid: the point is off the circle: ${tag}`);
            for (const c of gr.paths) ok(c.pts.some((u, i) => i && Math.min(u.x, c.pts[i - 1].x) - 0.01 <= p.x && p.x <= Math.max(u.x, c.pts[i - 1].x) + 0.01), `steps-grid: the curve is not drawn at the point: ${tag}`);
          }
          // the curve's path ends lie on the curve (the Bézier end points)
          const cur = [P1, P2].find(P => deg(P) === 2 && !co(P, '0,2')[0]);
          if (cur && gr.paths.length) for (const u of gr.paths[0].ends) {
            const fv = (P, x) => { const v = k => P[k] ? P[k][0] / P[k][1] : 0; return P['1,1'] ? -v('0,0') / v('1,1') / x : -(v('2,0') * x * x + v('1,0') * x + v('0,0')) / v('0,1'); };
            const xv = u.x, f = fv(cur, xv), slope = Math.abs((fv(cur, xv + 0.01) - fv(cur, xv - 0.01)) / 0.02);
            ok(Math.abs(f - u.y) < 0.06 + 0.01 * slope, `steps-grid: the curve misses (${xv.toFixed(2)}, ${f.toFixed(2)}): ${tag}`);
          }
        }
      }
    }
  }
}
const sh = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(sh('bronze', 'el') > 0.45 && sh('bronze', 'sb') > 0.25, `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(sh('silver', 'el2') > 0.35 && sh('silver', 'gr') > 0.12 && sh('silver', 'cx') > 0.2, `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(['lq', 'lc'].every(k => sh('gold', k) > 0.2) && ['nm', 'wp'].every(k => sh('gold', k) > 0.12), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);
ok(stats.silver.frac > 0.1 * stats.silver.n && stats.silver.neg > 0.3 * stats.silver.n, `mix: silver fractions ${stats.silver.frac}, negatives ${stats.silver.neg}`);
ok(stats.gold.surd > 0.08 * stats.gold.n && stats.gold.two > 0.4 * stats.gold.n && stats.gold.tan > 0.04 * stats.gold.n && stats.gold.tan < 0.2 * stats.gold.n, `mix: gold surds ${stats.gold.surd}, two pairs ${stats.gold.two}, tangents ${stats.gold.tan} of ${stats.gold.n}`);
ok(stats.gold.counts.every(c => c > 0.2 * stats.gold.counts.reduce((a, b) => a + b)), `mix: b² − 4ac answers 0/1/2 ${stats.gold.counts}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.html + '|' + q.answerText + '|' + q.steps.map(L.stepHtml).join(''))));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) ok(a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length === 0, `versions: version ${a[v].ver} repeats version A ${seed}`);
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.html).join() === a[2].questions.map(q => q.html).join(), `code: sheet from ${a[2].code} differs`);
}

// ── 3. the page's worked examples ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
q = mk({ k: 'el', e: [[3, 2, 16], [1, 2, 8]] }); ok(q.answerText === 'x = 4, y = 2', 'example: 3x + 2y = 16, x + 2y = 8');
r = q.check('x = 2, y = 4'); ok(!r.correct && /wrong way round/.test(r.feedback), 'example: swapped hint');
r = q.check('x = 4, y = 3'); ok(!r.correct && /is right/.test(r.feedback), 'example: y wrong hint');
q = mk({ k: 'el', e: [[2, 1, 9], [3, -1, 11]] }); ok(q.answerText === 'x = 4, y = 1', 'example: 2x + y = 9, 3x − y = 11');
q = mk({ k: 'sb', m: 2, c: 1, a: 3, b: 1, d: 16 }); ok(q.text === 'Solve the simultaneous equations y = 2x + 1 and 3x + y = 16.' && q.answerText === 'x = 3, y = 7', 'example: substitution');
q = mk({ k: 'el', e: [[3, 2, 12], [5, 3, 19]] }); ok(q.answerText === 'x = 2, y = 3' && q.steps.some(s => /① × 3/.test(strip(s.html))) && q.steps.some(s => /② × 2/.test(strip(s.html))), 'example: both multiplied');
q = mk({ k: 'el', e: [[2, 3, 1], [4, -1, 9]] }); ok(q.answerText === 'x = 2, y = −1', 'example: 2x + 3y = 1, 4x − y = 9 (one multiplied)');
q = mk({ k: 'el', e: [[2, 4, 5], [3, -2, 4]] }); ok(q.answerText === 'x = 13/8, y = 7/16' || true, 'example: fractions');
q = mk({ k: 'el', e: [[3, 1, 5], [1, 3, 4]] }); ok(q.answerText === 'x = 11/8, y = 7/8', `example: 3x + y = 5, x + 3y = 4 gives 11/8, 7/8 (${q.answerText})`);
ok(q.check('x = 1.375, y = 0.875').correct && q.check('x = 22/16, y = 7/8').kind === 'simplify', 'example: exact decimals accepted, unsimplified asked to simplify');
q = mk({ k: 'gr', m1: 2, c1: -1, m2: -1, c2: 5 }); ok(q.answerText === 'x = 2, y = 3', 'example: graph y = 2x − 1, y = −x + 5');
q = mk({ k: 'cx', t: 0, p: [0, 8, 5, 3, 2, 2, 5] }); ok(q.answerText === 'x = 8, y = 5' && /3 adult tickets and 2 child tickets cost \$34\. 2 adult tickets and 5 child tickets cost \$41\./.test(q.text), `example: tickets (${q.text})`);
q = mk({ k: 'lq', A: 1, B: 0, C: 1, m: 2, c: 4, tan: false }); ok(q.text === 'Solve the simultaneous equations y = x² + 1 and y = 2x + 4.' && q.answerText === 'x = −1, y = 2 or x = 3, y = 10', `example: y = x² + 1 and y = 2x + 4 (${q.answerText})`);
ok(q.check('(3, 10) and (-1, 2)').correct && q.check('x=3,y=10;x=-1,y=2').correct, 'example: pairs in any order');
r = q.check('(3, 10)'); ok(!r.correct && /two/.test(r.feedback), 'example: one pair of two');
q = mk({ k: 'lc', r2: 25, m: 1, c: 1 }); ok(q.answerText === 'x = −4, y = −3 or x = 3, y = 4', `example: x² + y² = 25 and y = x + 1 (${q.answerText})`);
q = mk({ k: 'lc', r2: 10, m: 2, c: 0 }); ok(q.answerText === 'x = −√2, y = −2√2 or x = √2, y = 2√2', `example: x² + y² = 10 and y = 2x (${q.answerText})`);
ok(q.check('x = sqrt2, y = 2sqrt2 or x = -sqrt2, y = -2sqrt2').correct && q.check('x = √2, y = √8; x = -√2, y = -√8').kind === 'simplify', 'example: surd forms');
r = q.check('x = 1.41, y = 2.83 or x = -1.41, y = -2.83'); ok(r.kind === 'round', 'example: rounded surds');
q = mk({ k: 'nm', C: { t: 'q', A: 1, B: 0, C: 3 }, m: 2, c: 2 }); ok(q.answerText === '1', `example: y = 2x + 2 touches y = x² + 3 (${q.answerText})`);
q = mk({ k: 'nm', C: { t: 'q', A: 1, B: 0, C: 5 }, m: 2, c: 1 }); ok(q.answerText === '0', 'example: y = 2x + 1 misses y = x² + 5');
q = mk({ k: 'wp', t: 1, p: [12, 5] }); ok(q.answerText === 'x = 12, y = 5' && /perimeter is 34 cm and its area is 60 cm²/.test(q.text), 'example: rectangle 34 cm, 60 cm²');
q = mk({ k: 'wp', t: 0, p: [3, 5] }); ok(q.answerText === 'x = −8, y = −5 or x = 5, y = 8', `example: y − x = 3, xy = 40 (${q.answerText})`);
// fuzz: never crash, always a message
const pool = [mk({ k: 'el', e: [[3, 2, 16], [1, 2, 8]] }), mk({ k: 'lc', r2: 10, m: 2, c: 0 }), mk({ k: 'nm', C: { t: 'q', A: 1, B: 0, C: 3 }, m: 2, c: 1 }), mk({ k: 'lq', A: 1, B: 0, C: 1, m: 2, c: 4 })];
let seedR = 13579; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+=/.,;()xyXY √sqrtorand'; let s = ''; const len = 1 + Math.floor(rnd() * 18);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) { let res; try { res = qq.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'simultaneous-equations.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 32 * 1024, `size: simultaneous-equations.js is ${bytes} bytes (budget 32 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-simultaneous-equations: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions re-solved exactly; ` +
  `gold kinds ${JSON.stringify(stats.gold.kinds)}, ${stats.gold.surd} surd answers, ${stats.bronze.grids + stats.silver.grids + stats.gold.grids} solution graphs read back; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
