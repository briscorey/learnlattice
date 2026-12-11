// Area and perimeter generator: every answer recomputed, every diagram measured, every level, the answer checker.
// Verified INDEPENDENTLY of the skill: the question's words ("Find the area of the trapezium. The parallel sides are
// 6 cm and 10 cm, and the perpendicular height is 4 cm.", the L-shape's six sides going round, the missing-length and
// mixed-unit sentences) are read here and the answer is worked out here: areas and perimeters from the measurements,
// L-shapes rebuilt from their sides (a closed path of right-angle turns, missing sides solved, area by the shoelace
// formula), missing lengths solved backwards, and mixed units worked in whole millimetres. Every diagram is measured
// from its SVG: each label sits beside a drawn edge or dashed height, the edges are in proportion to their labels
// (or, when the picture says "Not drawn to scale", at least the horizontal and the vertical lengths are each in
// proportion), heights are at right angles with a square marker, and no two labels overlap.
// Run: node tests/worksheets-area-and-perimeter.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'area-and-perimeter.js'));
const SK = L.skills['area-and-perimeter'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5 || process.env.ALL) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const near = (a, b) => Math.abs(a - b) < 1e-9;
const MM = { mm: 1, cm: 10, m: 1000 };
const len = s => { const m = s.match(/^(\d+(?:\.\d+)?) (mm|cm|m)$/); if (!m) throw new Error('cannot read the length ' + s); return { v: +m[1], u: m[2] }; };
const fmt = v => String(+v.toFixed(4));
// an L-shape from its six sides going anticlockwise from the bottom left; '?' sides solved from the others
function lshape(sides) {
  for (const turns of [[0, 1, 2, 1, 2, 3], [0, 1, 2, 3, 2, 3]]) {       // R U L U L D  or  R U L D L D
    const s = sides.slice(), D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    // solve: sum of x moves = 0 and sum of y moves = 0, one unknown per axis at most
    for (const ax of [0, 1]) {
      const idx = [0, 1, 2, 3, 4, 5].filter(i => D[turns[i]][ax] !== 0), unk = idx.filter(i => s[i] == null);
      if (unk.length > 1) return null;
      if (unk.length === 1) { const i = unk[0], rest = idx.filter(j => j !== i).reduce((t, j) => t + D[turns[j]][ax] * s[j], 0); s[i] = -rest / D[turns[i]][ax]; }
    }
    if (s.some(v => !(v > 0))) continue;
    let x = 0, y = 0; const P = [[0, 0]];
    s.forEach((v, i) => { x += D[turns[i]][0] * v; y += D[turns[i]][1] * v; P.push([x, y]); });
    if (Math.abs(x) > 1e-9 || Math.abs(y) > 1e-9) continue;
    let A = 0; for (let i = 0; i < 6; i++) A += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1];
    return { s, area: A / 2, per: s.reduce((t, v) => t + v, 0), mirrored: turns[3] === 3 };
  }
  return null;
}
function readQ(t) {
  let m;
  if ((m = t.match(/^Find the (area|perimeter) of the rectangle in (cm²|m²|cm)\. It is (.+?) long and (.+?) wide\.$/))) {
    const a = len(m[3]), b = len(m[4]), x = a.v * MM[a.u], y = b.v * MM[b.u], u = m[2].replace('²', '');
    const want = m[1] === 'area' ? x * y / (MM[u] * MM[u]) : 2 * (x + y) / MM[u];
    return { kind: 'units', ask: m[1], u, want, mixed: a.u !== b.u || a.u !== u, a, b };
  }
  if ((m = t.match(/^Find the (area|perimeter) of the (rectangle|square|right-angled triangle|triangle|parallelogram|trapezium|L-shape)\. (.+)$/))) {
    const ask = m[1], shape = m[2], rest = m[3], L2 = []; let n, u;
    const nums = [...rest.matchAll(/(\d+(?:\.\d+)?) (mm|cm|m)\b|\?/g)].map(x => { if (x[0] === '?') return null; u = x[2]; return +x[1]; });
    const Q = { ask, shape, u, nums };
    if (shape === 'rectangle' && (n = rest.match(/^It is \S+ \w+ long and \S+ \w+ wide\.$/))) Q.want = ask === 'area' ? nums[0] * nums[1] : 2 * (nums[0] + nums[1]);
    else if (shape === 'square' && /^Each side is \S+ \w+\.$/.test(rest)) Q.want = ask === 'area' ? nums[0] ** 2 : 4 * nums[0];
    else if (shape === 'right-angled triangle' && /^The two shorter sides are/.test(rest)) {
      if (nums[2] != null) Q.hyp = Math.abs(nums[0] ** 2 + nums[1] ** 2 - nums[2] ** 2) < 1e-9;
      Q.want = nums[0] * nums[1] / 2; Q.slant = nums[2] != null ? [nums[0] * nums[2] / 2, nums[1] * nums[2] / 2] : [];
    } else if (shape === 'triangle' && /^Its sides are/.test(rest)) { const [a, b, c] = nums; Q.valid = a < b + c && b < a + c && c < a + b; Q.want = a + b + c; }
    else if (shape === 'triangle' && /^The base is .+ and the perpendicular height is .+\. The sloping sides are .+ and .+\.$/.test(rest)) {
      const [b, h, p, q] = nums; Q.want = b * h / 2; Q.full = b * h; Q.slant = [b * p / 2, b * q / 2];
      const o = Math.sqrt(p * p - h * h); Q.valid = [o, -o].some(x => Math.abs(Math.hypot(b - x, h) - q) < 0.3);
    } else if (shape === 'parallelogram' && ask === 'area' && /^The base is .+, the perpendicular height is .+ and the sloping side is .+\.$/.test(rest)) { const [b, h, s] = nums; Q.want = b * h; Q.valid = s > h; Q.half = b * h / 2; Q.slant = [b * s]; }
    else if (shape === 'parallelogram' && ask === 'perimeter' && /^The base is .+, the sloping side is .+\.$/.test(rest)) Q.want = 2 * (nums[0] + nums[1]);
    else if (shape === 'trapezium' && /^The parallel sides are .+ and .+, and the perpendicular height is .+\.$/.test(rest)) { const [a, b, h] = nums; Q.want = (a + b) * h / 2; Q.full = (a + b) * h; }
    else if (shape === 'L-shape' && /^Going round from the bottom left corner, its sides are .+\.$/.test(rest)) {
      const S = lshape(nums); if (!S) throw new Error('the L-shape does not close: ' + t);
      Q.L = S; Q.want = ask === 'area' ? S.area : S.per; Q.hidden = nums.filter(v => v == null).length;
    } else throw new Error('cannot read ' + t);
    return Object.assign(Q, { kind: shape });
  }
  if ((m = t.match(/^Find the shaded area\. The large rectangle is (\S+ \w+) by (\S+ \w+)\. The white rectangle inside it is (\S+ \w+) by (\S+ \w+)\.$/))) {
    const [W, H, w, h] = [m[1], m[2], m[3], m[4]].map(len);
    return { kind: 'frame', ask: 'area', u: W.u, want: W.v * H.v - w.v * h.v, inside: w.v < W.v && h.v < H.v, box: W.v * H.v };
  }
  const MISS = [
    [/^Find the length of the rectangle\. The rectangle has an area of (\S+) (\w+)² and a width of (\S+) \w+\.$/, (A, _, g) => A / g],
    [/^Find the length of the rectangle\. The rectangle has a perimeter of (\S+) (\w+) and a width of (\S+) \w+\.$/, (P, _, g) => P / 2 - g],
    [/^Find the perpendicular height of the triangle\. The triangle has an area of (\S+) (\w+)² and a base of (\S+) \w+\.$/, (A, _, g) => 2 * A / g],
    [/^Find the perpendicular height of the parallelogram\. The parallelogram has an area of (\S+) (\w+)² and a base of (\S+) \w+\.$/, (A, _, g) => A / g],
    [/^Find the perpendicular height of the trapezium\. The trapezium has an area of (\S+) (\w+)² and parallel sides of (\S+) \w+ and (\S+) \w+\.$/, (A, _, a, b) => 2 * A / (+a + +b)],
    [/^Find the length of one side of the square\. The square has an area of (\S+) (\w+)²\.$/, A => Math.sqrt(A)]
  ];
  for (let f = 0; f < MISS.length; f++) {
    const r = t.match(MISS[f][0]);
    if (r) return { kind: 'miss', f, ask: 'length', u: r[2], want: MISS[f][1](+r[1], r[2], +r[3], r[4]), g: +r[3], given: +r[1], inner: (f === 1 ? 'Perimeter = ' + r[1] + ' ' + r[2] : 'Area = ' + r[1] + ' ' + r[2] + '²') };
  }
  throw new Error('unknown question ' + t);
}

// ── reading a diagram ──
function readSvg(h) {
  const num = s => s.split(' ').map(Number);
  const pm = h.match(/<polygon class="wap-sh[^"]*" points="([^"]+)"\/>/), n = pm ? num(pm[1]) : [], V = [];
  for (let i = 0; i < n.length; i += 2) V.push([n[i], n[i + 1]]);
  const hole = (h.match(/<polygon class="wap-hole" points="([^"]+)"\/>/) || [])[1];
  const HV = []; if (hole) { const k = num(hole); for (let i = 0; i < k.length; i += 2) HV.push([k[i], k[i + 1]]); }
  const heights = [...h.matchAll(/<line class="wap-h" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/g)].map(m => [[+m[1], +m[2]], [+m[3], +m[4]]]);
  const labels = [...h.matchAll(/<g class="wap-e wap-c(\w)" data-e="([-\d. ]+)"><text x="([-\d.]+)" y="([-\d.]+)">([^<]+)<\/text><\/g>/g)]
    .map(m => { const e = num(m[2]); return { cls: m[1], a: [e[0], e[1]], b: [e[2], e[3]], x: +m[3], y: +m[4], t: m[5] }; });
  const squares = (h.match(/class="wap-sq"/g) || []).length, nds = /Not drawn to scale/.test(h);
  const inner = [...h.matchAll(/<text class="wap-in" x="([-\d.]+)" y="([-\d.]+)">([^<]+)<\/text>/g)].map(m => ({ x: +m[1], y: +m[2], t: m[3] }));
  return { V, HV, heights, labels, squares, nds, inner };
}
const same = (p, q) => Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01;
const isEdge = (P, a, b) => P.some((v, i) => { const w = P[(i + 1) % P.length]; return (same(v, a) && same(w, b)) || (same(v, b) && same(w, a)); });
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every diagram, every level ──
const SEEDS = 150, NQ = 30, stats = {};
let scaled = 0, stretched = 0, labelsRead = 0;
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
        let Q;
        try { Q = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        const K = Q.kind === 'L-shape' && Q.hidden ? 'L?' : Q.kind;
        st.kinds[K] = (st.kinds[K] || 0) + 1;
        const unit = Q.ask === 'area' ? Q.u + '²' : Q.u, want = fmt(Q.want) + ' ' + unit;
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(Q.want > 0 && Math.abs(Q.want * 100 - Math.round(Q.want * 100)) < 1e-6, `value: ${Q.want} is not a tidy number: ${tag}`);
        if ('valid' in Q) ok(Q.valid, `shape: the measurements cannot make this shape: ${tag}`);
        if ('hyp' in Q) ok(Q.hyp, `shape: the longest side breaks Pythagoras: ${tag}`);
        if ('inside' in Q) ok(Q.inside, `shape: the white rectangle does not fit inside: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html: ${tag}`);
        const words = strip(q.html).replace(/ (Area|Perimeter|Length) =$/, '');
        ok(words === q.text, `html: the question words (${words}) differ from the text: ${tag}`);
        ok(/<svg[^>]*aria-hidden="true"/.test(q.html), `a11y: the diagram is hidden from screen readers: ${tag}`);

        // ── the diagrams ──
        const sol = q.steps.map(x => L.stepHtml(x)).join(' '), solSvg = (sol.match(/<svg[\s\S]*?<\/svg>/g) || []);
        ok(solSvg.length === 1, `steps: ${solSvg.length} diagrams in the worked solution: ${tag}`);
        for (const [which, d] of [['question', readSvg(q.html)], ['solution', readSvg(solSvg[0] || '')]]) {
          ok(d.V.length >= 3, `diagram: no shape (${which}): ${tag}`);
          const lab = d.labels;
          ok(lab.length >= 1, `diagram: no labels (${which}): ${tag}`);
          const vals = [];
          for (const l of lab) {
            labelsRead++;
            const onShape = isEdge(d.V, l.a, l.b) || (d.HV.length && isEdge(d.HV, l.a, l.b)) || d.heights.some(h => (same(h[0], l.a) && same(h[1], l.b)));
            ok(onShape, `diagram: the label ${l.t} is not on a drawn edge or height (${which}): ${tag}`);
            const m = [(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2], far = dist(m, [l.x, l.y]);
            ok(far < l.t.length * 3.6 + 2 + 70, `diagram: the label ${l.t} is ${far.toFixed(0)} away from its edge (${which}): ${tag}`);
            if (l.t === '?') { ok(which === 'question' && l.cls === 'x', `diagram: a ? in the worked solution: ${tag}`); continue; }
            const L1 = len(l.t);
            vals.push({ l, mm: L1.v * MM[L1.u], d: dist(l.a, l.b), h: Math.abs(l.a[1] - l.b[1]) < 0.01, v: Math.abs(l.a[0] - l.b[0]) < 0.01 });
          }
          // the answer appears in the solution's picture when it is a length
          if (which === 'solution' && Q.ask === 'length') ok(lab.some(l => l.t === q.answerText && l.cls === 'x'), `diagram: the found length is not drawn in the solution: ${tag}`);
          // in proportion
          const ratio = g => { const r = g.map(x => x.d / x.mm); return r.every(x => Math.abs(x / r[0] - 1) < 0.02 + 0.6 / Math.min(...g.map(y => y.d))); };
          if (!d.nds) { if (vals.length > 1) { scaled++; ok(ratio(vals), `scale: the labelled lengths are not in proportion (${vals.map(x => x.l.t + '→' + x.d.toFixed(1)).join(', ')}) (${which}): ${tag}`); } }
          else {
            stretched++;
            const hz = vals.filter(x => x.h), vt = vals.filter(x => x.v);
            if (hz.length > 1) ok(ratio(hz), `scale: horizontal lengths not in proportion in a stretched picture (${which}): ${tag}`);
            if (vt.length > 1) ok(ratio(vt), `scale: vertical lengths not in proportion in a stretched picture (${which}): ${tag}`);
          }
          if (Q.inner) ok(d.inner.length === 1 && d.inner[0].t === Q.inner, `diagram: the shape does not say ${Q.inner} (${which}): ${tag}`);
          else ok(!d.inner.length, `diagram: an unexpected label inside the shape (${which}): ${tag}`);
          // labels never overlap (the label inside the shape included)
          lab.push(...d.inner);
          for (let i = 0; i < lab.length; i++) for (let j = i + 1; j < lab.length; j++) {
            const w = (lab[i].t.length + lab[j].t.length) * 3.4;
            ok(Math.abs(lab[i].x - lab[j].x) >= w || Math.abs(lab[i].y - lab[j].y) >= 14, `diagram: labels ${lab[i].t} and ${lab[j].t} overlap (${which}): ${tag}`);
          }
          // heights: vertical, from a vertex to the base line, with a right-angle square
          for (const h of d.heights) {
            ok(Math.abs(h[0][0] - h[1][0]) < 0.01 && d.V.some(v => same(v, h[0])) && Math.abs(h[1][1] - Math.max(...d.V.map(v => v[1]))) < 0.01, `height: the dashed height is not at right angles to the base (${which}): ${tag}`);
          }
          if (d.heights.length) ok(d.squares >= d.heights.length, `height: no right-angle marker (${which}): ${tag}`);
          if (Q.kind === 'rectangle' || Q.kind === 'square' || Q.kind === 'frame') ok(d.V.length === 4 && d.V.every((v, i) => { const a = d.V[(i + 3) % 4], b = d.V[(i + 1) % 4]; return Math.abs((a[0] - v[0]) * (b[0] - v[0]) + (a[1] - v[1]) * (b[1] - v[1])) < 0.5; }), `shape: not a rectangle (${which}): ${tag}`);
          if (Q.L) ok(d.V.length === 6 && lab.length === 6, `shape: the L-shape needs six corners and six labels (${which}): ${tag}`);
        }

        // ── the worked solution ──
        const w = strip(sol);
        ok(w.endsWith(`${Q.ask} = ${q.answerText}`), `steps: the last line (${w.slice(-50)}): ${tag}`);
        if (Q.kind === 'triangle' && Q.ask === 'area') ok(/½ × base × perpendicular height/.test(w) && /not a sloping side/.test(w), `steps: triangle: ${tag}`);
        if (Q.kind === 'trapezium') ok(/a \+ b = /.test(w), `steps: trapezium: ${tag}`);
        if (Q.L && Q.ask === 'area') ok(/split it into two rectangles/.test(w) && /wap-x/.test(sol), `steps: L split: ${tag}`);
        if (Q.L && Q.hidden) ok(/missing sides/.test(w), `steps: L missing sides: ${tag}`);
        if (Q.kind === 'units') ok(/change to/.test(w), `steps: units: ${tag}`);
        if (Q.kind === 'miss') ok(/✓/.test(w), `steps: no check: ${tag}`);

        // ── answers accepted ──
        const v = fmt(Q.want), forms = [v, ` ${v} `, `${v} ${unit}`, `${v}${unit}`];
        if (Q.ask === 'area') forms.push(`${v} ${Q.u}^2`, `${v}${Q.u}2`, `${v} sq ${Q.u}`, `${v} square ${{ mm: 'millimetres', cm: 'centimetres', m: 'metres' }[Q.u]}`, `area = ${v}`, `${v} ${Q.u} squared`);
        else forms.push(`${v} ${{ mm: 'millimetres', cm: 'centimeters', m: 'metres' }[Q.u]}`, `${Q.ask} = ${v} ${Q.u}`);
        if (Q.want >= 1000) forms.push(Q.want.toLocaleString('en-GB'));
        if (Number.isInteger(Q.want)) forms.push(v + '.0');
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback)}): ${tag}`); }
        // ── wrong units and wrong values ──
        { const r = q.check(Q.ask === 'area' ? `${v} ${Q.u}` : `${v} ${Q.u}²`); ok(!r.correct && r.kind === 'unit', `unit: a ${Q.ask === 'area' ? 'length unit for an area' : 'square unit for a length'} accepted: ${tag}`); }
        { const other = Q.u === 'cm' ? 'm' : 'cm', r = q.check(`${v} ${other}${Q.ask === 'area' ? '²' : ''}`); ok(!r.correct && r.kind === 'unit' && r.feedback.includes(unit), `unit: the wrong unit accepted: ${tag}`); }
        for (const x of [Q.want + 1, Q.want * 2, Q.want + 0.5]) { const r = q.check(fmt(x)); ok(!r.correct && r.kind === 'wrong' && r.feedback.length > 20, `reject: ${fmt(x)} accepted or no hint: ${tag}`); }
        const H = (x, re, what) => { if (x == null || near(x, Q.want)) return; const r = q.check(fmt(x)); ok(!r.correct && re.test(r.feedback), `hint: ${what} (${fmt(x)}) not named (${r.feedback}): ${tag}`); };
        const n = Q.nums || [];
        if (Q.kind === 'rectangle' && Q.ask === 'area') H(2 * (n[0] + n[1]), /That is the perimeter/, 'perimeter for area');
        if (Q.kind === 'square' && Q.ask === 'perimeter') H(n[0], /That is one side/, 'one side');
        if (Q.kind === 'rectangle' && Q.ask === 'perimeter') { H(n[0] * n[1], /That is the area/, 'area for perimeter'); H(n[0] + n[1], /only two of the sides/, 'half the perimeter'); }
        if ((Q.kind === 'right-angled triangle' && !(n[2] && n[0] * n[1] === n[0] + n[1] + n[2])) || Q.kind === 'triangle' && Q.ask === 'area') H(Q.full || 2 * Q.want, /halve it/, 'not halved');
        if (Q.slant) Q.slant.filter(x => !near(x, Q.full || -1)).forEach(x => H(x, /perpendicular height/, 'the sloping side'));
        if (Q.kind === 'parallelogram' && Q.ask === 'area' && Q.half !== 2 * (n[0] + n[2])) H(Q.half, /Don’t halve/, 'halved');
        if (Q.kind === 'trapezium') H(Q.full, /Halve it/, 'not halved');
        if (Q.L && Q.ask === 'area') H(Q.L.s[0] * Math.max(Q.L.s[1], Q.L.s[5]), /whole rectangle around the shape/, 'the bounding box');
        if (Q.L && Q.ask === 'perimeter' && Q.hidden) H(Q.L.per - Q.L.s.filter((x, i) => Q.nums[i] == null).reduce((t, x) => t + x, 0), /Two sides have no label/, 'missing sides left out');
        if (Q.kind === 'frame') H(Q.box, /Take away the white rectangle/, 'the large rectangle');
        if (Q.kind === 'miss' && Q.f === 2) H(Q.given / Q.g, /Double your answer/, 'triangle height not doubled');
        if (Q.kind === 'miss' && Q.f === 1) { H(Q.given / 2, /half the perimeter/, 'stopped at l + w'); H(Q.given - Q.g, /Halve it first/, 'did not halve'); }
        if (Q.kind === 'miss' && Q.f === 5) H(Q.given / 2, /square root/, 'halved the area');
        if (Q.kind === 'units' && Q.mixed) {
          const raw = Q.ask === 'area' ? Q.a.v * Q.b.v : 2 * (Q.a.v + Q.b.v);
          H(raw, /Change both lengths|Use one unit|change the metres/, 'no conversion');
          if (Q.u === 'm') H(Q.want * 100, /10,000 cm²/, '×100 for m² to cm²');
        }
        { const r = q.check('2,5'); ok(!r.correct && r.kind === 'parse' && /decimal point/.test(r.feedback), `parse: a decimal comma: ${tag}`); }
        // level rules
        if (level === 'bronze') ok(['rectangle', 'square', 'right-angled triangle', 'triangle'].includes(K) && !(K === 'triangle' && Q.ask === 'area'), `bronze: kind ${K}: ${tag}`);
        else if (level === 'silver') ok(['triangle', 'parallelogram', 'trapezium', 'L-shape'].includes(K) && (K !== 'triangle' || Q.ask === 'area'), `silver: kind ${K}: ${tag}`);
        else ok(['L?', 'frame', 'miss', 'units'].includes(K), `gold: kind ${K}: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['rectangle', 'right-angled triangle', 'triangle'].every(k => share('bronze', k) > 0.15) && share('bronze', 'square') > 0.03, `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['triangle', 'parallelogram', 'trapezium', 'L-shape'].every(k => share('silver', k) > 0.15), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['L?', 'frame', 'miss', 'units'].every(k => share('gold', k) > 0.12), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText + '|' + q.html)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) ok(a[v].questions.every((q, i) => q.text !== a[0].questions[i].text), `versions: version ${a[v].ver} repeats version A at a position ${seed}`);
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples and the classic slips ──
const mk = z => SK.make(Object.assign({}, z), 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
q = mk({ k: 'rect', w: 8, h: 5, u: 'cm', ask: 'A' }); ok(q.text === 'Find the area of the rectangle. It is 8 cm long and 5 cm wide.' && q.answerText === '40 cm²', 'example: 8 × 5 = 40 cm²');
hint(q, '26', /That is the perimeter/, 'perimeter'); hint(q, '40 cm', /square units/, 'unit');
q = mk({ k: 'rect', w: 8, h: 5, u: 'cm', ask: 'P' }); ok(q.answerText === '26 cm', 'example: perimeter 26 cm'); hint(q, '13', /only two of the sides/, 'half');
q = mk({ k: 'rtri', b: 6, h: 8, c: 10, u: 'cm' }); ok(q.answerText === '24 cm²', 'example: ½ × 6 × 8 = 24'); hint(q, '48', /halve it/, 'not halved'); hint(q, '40', /perpendicular height/, 'hypotenuse');
q = mk({ k: 'tri', b: 10, h: 6, o: 4, u: 'cm' }); ok(q.text === 'Find the area of the triangle. The base is 10 cm and the perpendicular height is 6 cm. The sloping sides are 7.2 cm and 8.5 cm.' && q.answerText === '30 cm²', 'example: triangle 30 cm²');
hint(q, '42.5', /perpendicular height/, 'sloping side');
q = mk({ k: 'par', b: 9, t: [3, 4, 5], u: 'cm', ask: 'A' }); ok(q.text === 'Find the area of the parallelogram. The base is 9 cm, the perpendicular height is 4 cm and the sloping side is 5 cm.' && q.answerText === '36 cm²', 'example: parallelogram 36 cm²');
hint(q, '45', /perpendicular height/, 'slant'); hint(q, '18', /Don’t halve/, 'halved');
q = mk({ k: 'trap', a: 6, b: 10, h: 4, o: 2, u: 'cm' }); ok(q.answerText === '32 cm²', 'example: trapezium 32 cm²'); hint(q, '64', /Halve it/, 'not halved');
q = mk({ k: 'L', W: 10, H: 8, cw: 4, ch: 3, m: false, u: 'cm', ask: 'A' }); ok(q.text === 'Find the area of the L-shape. Going round from the bottom left corner, its sides are 10 cm, 5 cm, 4 cm, 3 cm, 6 cm, 8 cm.' && q.answerText === '68 cm²', 'example: L-shape 68 cm²');
hint(q, '80', /whole rectangle around the shape/, 'bounding box');
q = mk({ k: 'L', W: 10, H: 8, cw: 4, ch: 3, m: false, u: 'cm', ask: 'P', hid: [2, 3] }); ok(q.text === 'Find the perimeter of the L-shape. Going round from the bottom left corner, its sides are 10 cm, 5 cm, ?, ?, 6 cm, 8 cm.' && q.answerText === '36 cm', 'example: L-shape perimeter 36 cm');
hint(q, '29', /Two sides have no label/, 'missing sides');
q = mk({ k: 'frame', w: 12, h: 8, hw: 6, hh: 4, hx: 3, hy: 2, u: 'm' }); ok(q.answerText === '72 m²', 'example: frame 96 − 24 = 72'); hint(q, '96', /Take away the white rectangle/, 'outer');
q = mk({ k: 'miss', f: 0, g: 6, v: 8, a: 2, b: 4, u: 'cm' }); ok(q.text === 'Find the length of the rectangle. The rectangle has an area of 48 cm² and a width of 6 cm.' && q.answerText === '8 cm', 'example: 48 ÷ 6 = 8');
q = mk({ k: 'miss', f: 2, g: 8, v: 6, a: 2, b: 4, u: 'cm' }); ok(q.answerText === '6 cm' && /area of 24 cm²/.test(q.text), 'example: triangle height 2 × 24 ÷ 8 = 6'); hint(q, '3', /Double your answer/, 'not doubled');
q = mk({ k: 'units', f: 0, c1: 200, c2: 35 }); ok(q.text === 'Find the area of the rectangle in cm². It is 2 m long and 35 cm wide.' && q.answerText === '7000 cm²', 'example: 200 × 35 = 7000 cm²');
hint(q, '70', /change the metres/, 'not converted'); ok(q.check('7,000 cm²').correct, 'checker-accept: 7,000 cm²');
q = mk({ k: 'units', f: 1, c1: 250, c2: 120 }); ok(q.answerText === '3 m²', 'example: 2.5 × 1.2 = 3 m²'); hint(q, '300', /10,000 cm²/, '÷100');
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,.²^ cmsquaretrsi=?'; let s = ''; const ln = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < ln; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'rect', w: 8, h: 5, u: 'cm', ask: 'A' }), mk({ k: 'miss', f: 5, g: 3, v: 7, a: 2, b: 4, u: 'm' })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'area-and-perimeter.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 20 * 1024, `size: area-and-perimeter.js is ${bytes} bytes (budget 20 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-area-and-perimeter: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed, ${labelsRead} labels read off the diagrams, ${scaled} pictures checked to scale and ${stretched} stretched ones checked axis by axis; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
