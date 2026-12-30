// Transformations generator: every answer recomputed from the drawing, every level, every topic, the answer checker.
// How the skill writes a move: ['t', a, b] translation; ['r', 'x' or 'y', k] mirror x = k or y = k; ['r', 'd' or 'e'] mirror y = x or
// y = −x; ['o', q, cx, cy] q quarter turns clockwise; ['e', n, d, cx, cy] enlargement by n/d. Every shape has no symmetry, so a
// description has one answer; a shape and its image keep clear of the axes and of each other (enlargements may overlap). The order of
// `topics` is the digit in ?mix= and matches `topics:` on the page.
// Verified INDEPENDENTLY of the skill: each grid is read back from its SVG (the axis numbers give the scale, the polygons
// become corners again, the marked corners, centre and mirror line are found from their own marks). The move is read from the
// question's words with this file's own patterns and applied with complex numbers and a perpendicular foot, not the skill's
// formulas. Centres, mirrors, vectors and scale factors are solved here from the two drawn shapes. For A, B, C questions every
// option is applied to the shape and only the printed letter may land on the image. Run: node tests/worksheets-transformations.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'transformations.js'));
const SK = L.skills.transformations;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 4) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[\s\u00a0]+/g, ' ').trim();
const num = s => +String(s).replace('−', '-').replace(/^(-?)½$/, '$10.5');
const eq = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
const all = (A, B) => A.length === B.length && A.every((p, i) => eq(p, B[i]));

// ── complex numbers ──
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const about = (c, k) => p => add(c, mul(k, sub(p, c)));
// reflection in the line through q with direction d: twice the foot of the perpendicular, minus the point
const flip = (q, d) => p => { const t = ((p[0] - q[0]) * d[0] + (p[1] - q[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); const foot = [q[0] + t * d[0], q[1] + t * d[1]]; return sub(add(foot, foot), p); };
const PT = '\\((−?\\d+), (−?\\d+)\\)', two = m => [num(m[1]), num(m[2])];
function mirror(s) {
  let m;
  if (/the x-axis/.test(s)) return flip([0, 0], [1, 0]);
  if (/the y-axis/.test(s)) return flip([0, 0], [0, 1]);
  if (/the line y = x$/.test(s)) return flip([0, 0], [1, 1]);
  if (/the line y = −x$/.test(s)) return flip([0, 0], [1, -1]);
  if ((m = s.match(/the line x = (−?\d+)$/))) return flip([num(m[1]), 0], [0, 1]);
  if ((m = s.match(/the line y = (−?\d+)$/))) return flip([0, num(m[1])], [1, 0]);
  return null;
}
// the words of one move -> a function on points
function read(s) {
  let m; s = s.trim().replace(/\.$/, '');
  if (/^(Translate|translation)/.test(s)) { m = s.match(new RegExp('vector ' + PT)); const v = two(m); return p => add(p, v); }
  if (/^(Reflect|reflect|reflection)/.test(s)) return mirror(s);
  if (/^(Rotate|rotate|rotation)/.test(s)) { m = s.match(/(180°|90° clockwise|90° anticlockwise)/); const c = two(s.match(new RegExp('about ' + PT))); return about(c, { '180°': [-1, 0], '90° clockwise': [0, -1], '90° anticlockwise': [0, 1] }[m[1]]); }
  if (/^(Enlarge|enlargement)/.test(s)) { m = s.match(/scale factor (−?[\d½]+), centre/); return about(two(s.match(new RegExp('centre ' + PT))), [num(m[1]), 0]); }
  return null;
}

// ── the SVG grid, read back ──
function grids(html) {
  return [...String(html).matchAll(/<svg class="wtr-b"([^>]*)>([\s\S]*?)<\/svg>/g)].map(m => {
    const s = m[2];
    const xs = [...s.matchAll(/<text class="wtr-n" x="([-\d.]+)" y="[-\d.]+">(−?\d+)<\/text>/g)].map(t => [num(t[2]), +t[1]]);
    const ys = [...s.matchAll(/<text class="wtr-n wtr-ny" x="[-\d.]+" y="([-\d.]+)">(−?\d+)<\/text>/g)].map(t => [num(t[2]), +t[1] - 3]);
    const lin = l => { const a = l[0], b = l[l.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); return { k, o: a[1] - a[0] * k, okay: l.length === 14 && l.every(([v, p]) => Math.abs(a[1] + (v - a[0]) * k - p) < 0.01) }; };
    const fx = lin(xs), fy = lin(ys), P = (x, y) => [(x - fx.o) / fx.k, (y - fy.o) / fy.k];
    const shapes = {};
    for (const g of s.matchAll(/<polygon class="wtr-s wtr-([pqr])" points="([^"]+)"\/>/g)) shapes[g[1]] = g[2].split(' ').map(t => P(...t.split(',').map(Number)));
    const dots = {};
    for (const g of s.matchAll(/<circle class="wtr-d wtr-([pq])" cx="([-\d.]+)" cy="([-\d.]+)"/g)) dots[g[1]] = P(+g[2], +g[3]);
    const c = s.match(/<path class="wtr-c" d="M([-\d.]+) ([-\d.]+)l10 10m0-10l-10 10"\/>/);
    const mi = s.match(/<path class="wtr-m" d="M([-\d.]+) ([-\d.]+)([VHL])([-\d.]+)(?: ([-\d.]+))?"\/>/);
    let line = null;
    if (mi) { const a = P(+mi[1], +mi[2]), b = mi[3] === 'V' ? P(+mi[1], +mi[4]) : mi[3] === 'H' ? P(+mi[4], +mi[2]) : P(+mi[4], +mi[5]); line = { a, d: sub(b, a) }; }
    const names = [...s.matchAll(/<text class="wtr-l[^"]*"[^>]*>([^<]*)<\/text>/g)].map(t => t[1]).join(' ').trim();
    return { ok: fx.okay && fy.okay && fx.k > 0 && fy.k < 0 && Math.abs(fx.k + fy.k) < 1e-9, aria: /aria-hidden="true"/.test(m[1]), shapes, dots, centre: c && P(+c[1] + 5, +c[2] + 5), line, names };
  });
}
const whole = V => V.every(p => p.every(c => Math.abs(c - Math.round(c)) < 1e-6 && Math.abs(c) <= 7));
const area2 = V => V.reduce((s, p, i) => { const q = V[(i + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const len = (a, b) => Math.hypot(...sub(a, b));
// corners listed in the hidden text: "Shape P has corners A(1, 2), (4, 2), (1, 4)."
const listed = (t, n) => { const m = t.match(new RegExp('Shape ' + n + ' has corners ([^.]+)\\.')); return m && { V: [...m[1].matchAll(new RegExp(PT, 'g'))].map(two), a: m[1].split(/(?<=\)), /).findIndex(x => /^A/.test(x)) }; };
const shapeOk = V => { // no symmetry: no other matching of corners keeps every length
  const n = V.length, D = V.map((p, i) => V.map(q => len(p, q)));
  for (let k = 0; k < n; k++) for (const s of [1, -1]) { if (k === 0 && s === 1) continue; if (V.every((_, i) => V.every((_, j) => Math.abs(D[i][j] - D[((k + s * i) % n + n) % n][((k + s * j) % n + n) % n]) < 1e-6))) return false; }
  return true;
};

const KINDS = { bronze: { tr: 1, rf: 2, ro: 3, en: 4, nm: 5 }, silver: { tv: 1, rf: 2, rl: 2, ro: 3, en: 4, sf: 4, mc: 5 }, gold: { tb: 1, rf: 2, rl: 2, fc: 3, en: 4, ec: 4, co: 5 } };
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
const stats = {};
function verify(q, level, tag) {
  const t = q.text, A = q.answerText, G = grids(q.html), K = grids(q.answerHtml), Hs = q.steps.map(x => L.stepHtml(x)), SG = grids(Hs.join(' ')), last = strip(Hs[Hs.length - 1]);
  ok(!/NaN|undefined|[−-]0(?![.\d])|Infinity|null|>-\d| -\d/.test(strip(q.html + q.answerHtml + Hs.join('')) + t), `nice: a bad value appears: ${tag}`);
  if (!ok(G.length === 1 && G[0].ok && G[0].aria, `grid: unreadable or not hidden from screen readers: ${tag}`)) return null;
  [...K, ...SG].forEach(g => ok(g.ok && g.aria, `grid: unreadable grid in the key or solution: ${tag}`));
  ok(/class="wtr-sr"/.test(q.html), `a11y: no text equivalent: ${tag}`);
  const g = G[0], P = g.shapes.p, lp = listed(t, 'P');
  ok(P && whole(P) && shapeOk(P), `shape: P is off the grid corners or has a symmetry: ${tag}`);
  ok(all(P, lp.V) && eq(g.dots.p, P[lp.a]), `text: the text lists other corners than the drawing: ${tag}`);
  const a = lp.a, pa = P[a], pt = p => `(${String(Math.round(p[0])).replace('-', '−')}, ${String(Math.round(p[1])).replace('-', '−')})`;
  let Q = g.shapes.q, kind, want, m, goal; // goal: the image the solution must draw
  if (Q) { const lq = listed(t, 'Q'); ok(whole(Q) && all(Q, lq.V) && lq.a === a && eq(g.dots.q, Q[a]), `text: Q in the text differs from the drawing: ${tag}`); }
  const slips = [];
  if ((m = t.match(/^((?:Translate|Reflect|Rotate|Enlarge) shape P .+?)\. Shape P has corners .* Draw the image, Q\. Where is A′\?$/))) {
    kind = { T: 'tr', R: /^Reflect/.test(m[1]) ? 'rf' : 'ro', E: 'en' }[m[1][0]]; ok(!Q, `draw: the image is already drawn: ${tag}`);
    const F = read(m[1]); if (!ok(F, `parse: unreadable move: ${tag}`)) return null;
    goal = P.map(F); want = pt(goal[a]); ok(whole(goal), `draw: the image leaves the grid: ${tag}`);
    ok(K.length === 1 && all(K[0].shapes.q, goal) && all(K[0].shapes.p, P), `key: the key does not draw the image: ${tag}`);
    if (kind === 'ro' || kind === 'en') ok(g.centre && eq(F(g.centre), g.centre), `draw: the marked centre moves: ${tag}`);
    if (level === 'bronze' && kind !== 'tr') ok(eq(F([0, 0]), [0, 0]), `level: bronze move does not keep (0, 0) still: ${tag}`);
    ok(!eq(goal[a], pa), `draw: the marked corner does not move: ${tag}`);
    slips.push([pt(pa), 'the corner itself']);
    if (kind === 'ro' && !/180/.test(m[1])) { const c = g.centre; slips.push([pt(add(add(c, c), [-goal[a][0], -goal[a][1]])), 'the other way', /other way/]); }
    if (kind === 'tr') { const v = two(m[1].match(new RegExp(PT))); if (v[0] !== v[1]) slips.push([pt([pa[0] + v[1], pa[1] + v[0]]), 'vector swapped', /top number/]); }
  } else if (!Q && !/then/.test(t)) { ok(false, `parse: unknown question: ${tag}`); return null; }
  else if (/Which type of transformation takes P to Q\?$/.test(t)) {
    kind = 'nm'; goal = Q; const r = Math.abs(area2(Q) / area2(P)), v = sub(Q[0], P[0]);
    want = Math.abs(r - 1) > 1e-6 ? 'enlargement' : P.every((p, i) => eq(add(p, v), Q[i])) ? 'translation' : area2(P) * area2(Q) > 0 ? 'rotation' : 'reflection';
    for (const w of ['translation', 'reflection', 'rotation', 'enlargement']) if (w !== A) slips.push([w, 'wrong type']);
  } else if (/^Shape P is translated to shape Q\. .* Write the vector\.$/.test(t)) {
    kind = 'tv'; goal = Q; const v = sub(Q[a], pa); ok(P.every((p, i) => eq(add(p, v), Q[i])), `vector: Q is not a translation of P: ${tag}`); want = pt(v);
    if (v[0] !== -v[1]) slips.push([pt([-v[0], -v[1]]), 'reversed', /from P to Q/]); if (v[0] !== v[1] && v[0] !== -v[1]) slips.push([pt([v[1], v[0]]), 'swapped', /top number/]);
  } else if ((m = t.match(new RegExp('^Shape P is translated by the vector ' + PT + ', then by the vector ' + PT + '\\. .* Which vector takes the final image back to P\\?$')))) {
    kind = 'tb'; const s = [num(m[1]) + num(m[3]), num(m[2]) + num(m[4])]; goal = P.map(p => add(p, s)); want = pt([-s[0], -s[1]]); ok(whole(goal), `vector: leaves the grid: ${tag}`);
    ok([m[1], m[2], m[3], m[4], ...s].every(x => num(x) !== 0), `vector: a zero in a gold vector: ${tag}`); slips.push([pt(s), 'not reversed', /way back/]);
  } else if (/^Shape P is reflected to shape Q\. .* Write the equation of the mirror line\.$/.test(t)) {
    kind = 'rl'; goal = Q; const mid = P.map((p, i) => [(p[0] + Q[i][0]) / 2, (p[1] + Q[i][1]) / 2]);
    const hit = [[/^x/, p => p[0]], [/^y/, p => p[1]]].filter(([, f]) => mid.every(p => Math.abs(f(p) - f(mid[0])) < 1e-6));
    want = hit.length === 1 ? (hit[0][0].source[1] + ' = ' + String(Math.round(hit[0][1](mid[0]))).replace('-', '−')) : mid.every(p => Math.abs(p[0] - p[1]) < 1e-6) ? 'y = x' : mid.every(p => Math.abs(p[0] + p[1]) < 1e-6) ? 'y = −x' : '?';
    ok(A.replace(/ \(the [xy]-axis\)$/, '') === want && /\(the/.test(A) === / = 0$/.test(want), `value: printed ${A}, solved ${want}: ${tag}`);
    ok((level === 'gold') === /x$/.test(want), `level: mirror ${want} at ${level}: ${tag}`); want = null;
    slips.push([/^x/.test(A) ? 'y = 5' : 'x = 5', 'wrong mirror', /upright|halfway/]);
  } else if (/^Shape Q is an enlargement of shape P\. .* What is the scale factor\?$/.test(t)) {
    kind = 'sf'; goal = Q; const r = P.map((p, i) => len(Q[i], Q[(i + 1) % Q.length]) / len(p, P[(i + 1) % P.length])); ok(r.every(x => Math.abs(x - r[0]) < 1e-6), `scale: sides disagree: ${tag}`); want = String(Math.round(r[0]));
    slips.push(['1/' + want, 'upside down', /from P to Q/i]);
  } else if ((m = t.match(/^Shape Q is (?:the image of P after a (rotation) of (180°|90° clockwise|90° anticlockwise)|an enlargement of P with scale factor (−?[\d½]+))\. .* Find the centre of (rotation|enlargement)\.$/))) {
    kind = m[1] ? 'fc' : 'ec'; goal = Q; const k = m[1] ? { '180°': [-1, 0], '90° clockwise': [0, -1], '90° anticlockwise': [0, 1] }[m[2]] : [num(m[3]), 0];
    // Q = c + k(P − c)  =>  c = (Q − kP) / (1 − k)
    const top = sub(Q[a], mul(k, pa)), d = sub([1, 0], k), n = d[0] * d[0] + d[1] * d[1], c = mul(top, [d[0] / n, -d[1] / n]);
    ok(whole([c]) && P.every((p, i) => eq(about(c, k)(p), Q[i])), `centre: (${c}) does not take P to Q: ${tag}`); want = pt(c); if (want !== '(7, 7)') slips.push(['(7, 7)', 'a wrong centre', /same distance|lines meet/]);
  } else if ((m = t.match(/ Which (is the full description|single transformation does the same job)\? Answer A, B or C\. A: (.+) B: (.+) C: (.+)$/))) {
    kind = m[1][0] === 'i' ? 'mc' : 'co';
    if (kind === 'co') { const w = t.match(/^(\w+ shape P .+?), then (.+?)\. Shape P/), F1 = read(w[1].replace('.', '')), F2 = read(w[2]); if (!ok(!Q && F1 && F2, `parse: unreadable pair: ${tag}`)) return null; goal = P.map(F1).map(F2);
      ok(whole(P.map(F1)) && whole(goal), `pair: leaves the grid: ${tag}`); ok(SG[SG.length - 1].shapes.r && all(SG[SG.length - 1].shapes.r, P.map(F1)), `steps: the middle shape is wrong: ${tag}`); } else goal = Q;
    const F = [2, 3, 4].map(i => read(m[i])); if (!ok(F.every(x => x), `parse: unreadable option: ${tag}`)) return null;
    const hits = F.map(f => all(P.map(f), goal)); ok(hits.filter(x => x).length === 1, `options: ${hits.filter(x => x).length} options are right: ${tag}`); want = 'ABC'[hits.indexOf(true)];
    ok(new Set([m[2], m[3], m[4]]).size === 3, `options: two are the same: ${tag}`); for (const w of 'ABC'.replace(A, '')) slips.push([w, 'wrong letter', /corner A/]);
  } else { ok(false, `parse: unknown question: ${tag}`); return null; }
  if (want) ok(A === want, `value: printed ${A}, worked out ${want}: ${tag}`);
  ok(KINDS[level][kind], `level: ${kind} at ${level}: ${tag}`);
  // the solution draws P and the goal, and ends with the answer
  const s = SG[SG.length - 1]; ok(SG.length === 1 && all(s.shapes.p, P) && all(s.shapes.q, goal) && eq(s.dots.q, goal[a]), `steps: the solution grid is wrong: ${tag}`);
  if (s.line) { const f = flip(s.line.a, s.line.d); ok(P.every((p, i) => eq(f(p), goal[i])), `steps: the drawn mirror does not take P to Q: ${tag}`); }
  if (s.centre) { const u = sub(pa, s.centre), v = sub(goal[a], s.centre), n = u[0] * u[0] + u[1] * u[1], k = mul(v, [u[0] / n, -u[1] / n]); ok(P.every((p, i) => eq(about(s.centre, k)(p), goal[i])), `steps: the marked centre is wrong: ${tag}`); }
  ok(kind === 'rf' || kind === 'rl' ? s.line : kind === 'ro' || kind === 'en' || kind === 'fc' || kind === 'ec' ? s.centre : true, `steps: no mirror or centre drawn: ${tag}`);
  const bare = A.replace(/ \(the .*$/, ''), vecText = /^\(/.test(A) && /tv|tb/.test(kind) ? A.slice(1, -1).replace(', ', ' ') : bare;
  ok(last.includes(vecText), `steps: the last line (${last}) does not give ${A}: ${tag}`);
  // every "3 right and 1 up" in the steps is about the right corner
  for (const x of strip(Hs.join(' ')).matchAll(/from \((−?\d+), (−?\d+)\), A(′?) is ((?:\d+ (?:right|left|up|down)(?: and )?)+)/g)) {
    const w = [0, 0]; x[4].replace(/(\d+) (right|left|up|down)/g, (_, n, d) => { w[/up|down/.test(d) ? 1 : 0] = (/left|down/.test(d) ? -1 : 1) * n; });
    ok(eq(add(two(x), w), x[3] ? goal[a] : pa), `steps: "${x[0]}" is wrong: ${tag}`); }

  // ── answers ──
  const forms = [bare, ' ' + bare + ' ', bare.replace(/−/g, '-')];
  if (/^\(/.test(A)) { const [x, y] = A.slice(1, -1).split(', '); forms.push(`${x},${y}`, `(${x},${y})`.replace(/−/g, '-'), `A' = (${x}, ${y})`); if (/tv|tb/.test(kind)) { const n = [num(x), num(y)]; forms.push(`${Math.abs(n[0])} ${n[0] < 0 ? 'left' : 'right'} ${Math.abs(n[1])} ${n[1] < 0 ? 'down' : 'up'}`, `${Math.abs(n[1])} squares ${n[1] < 0 ? 'down' : 'up'} and ${Math.abs(n[0])} squares ${n[0] < 0 ? 'left' : 'right'}`); } }
  if (/^[ABC]$/.test(A)) forms.push(A.toLowerCase(), `(${A})`, `option ${A}`, `${A})`);
  if (kind === 'rl') { forms.push(bare.replace(/ /g, '').toUpperCase(), 'the mirror line is ' + bare); if (/axis/.test(A)) forms.push(A.match(/[xy]-axis/)[0], 'the ' + A.match(/[xy]-axis/)[0]); if (bare === 'y = x') forms.push('x = y'); if (bare === 'y = −x') forms.push('x=-y'); }
  if (kind === 'sf') forms.push('×' + A, 'scale factor ' + A, A + '.0');
  if (kind === 'nm') forms.push(...{ translation: ['Translate', 'slide'], reflection: ['REFLECTED', 'a flip'], rotation: ['rotated', 'turn'], enlargement: ['Enlarge', 'dilation'] }[A]);
  for (const f of forms) { const r = q.check(f); ok(r.correct, `accept: "${f}" rejected (${strip(r.feedback || '')}): ${tag}`); }
  for (const [w, what, re] of slips) { if (forms.some(f => strip(f) === w)) continue; const r = q.check(w); ok(!r.correct && r.kind !== 'parse' && (!re || re.test(strip(r.feedback))), `hint: ${what} ("${w}" got: ${strip(r.feedback || '')}): ${tag}`); }
  for (const w of ['', 'banana', '1, 2, 3', '?']) { const r = q.check(w); ok(!r.correct && typeof r.feedback === 'string' && r.feedback.length > 3, `reject: "${w}" accepted: ${tag}`); }
  return kind;
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 45, NQ = 30;
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {} };
  for (let s = 0; s < SEEDS; s++) for (const ver of ['A', 'B']) {
    const sh = L.sheet(SK, { seed: L.newCode(), level, n: NQ, ver });
    ok(sh.questions.length === NQ && new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
    for (const q of sh.questions) { const k = verify(q, level, `${level} ${sh.code} Q${q.num} ${q.text.slice(0, 200)} -> ${q.answerText}`); st.n++; st.kinds[k] = (st.kinds[k] || 0) + 1; }
  }
  for (const k of Object.keys(KINDS[level])) ok((st.kinds[k] || 0) / st.n > 0.04, `mix: ${level} ${k} is rare: ${JSON.stringify(st.kinds)}`);
}

// ── 2. topics: only the chosen one, no repeats, the code brings it back ──
ok(SK.topics.length === 5 && SK.topics.every(t => t.name && t.line), 'topics: five, each with a line');
const front = fs.readFileSync(path.join(__dirname, '../content/worksheets/geometry/transformations.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(front && JSON.stringify(JSON.parse(front[1])) === JSON.stringify(SK.topics.map(t => t.name)), 'topics: the page lists other names than the skill');
for (const level of L.LEVELS) for (const mix of ['1', '2', '3', '4', '5', '23']) for (let s = 0; s < 12; s++) {
  const list = L.sheets(SK, { seed: L.newCode(), level, n: 30, v: 4, mix });
  for (const sh of list) {
    ok(sh.code.endsWith('-' + mix) && new Set(sh.questions.map(q => q.text)).size === 30, `topics: ${sh.code} repeats a question or loses its topic`);
    ok(sh.questions.every(q => mix.includes(KINDS[level][q.k])), `topics: ${sh.code} holds another topic`);
    const c = L.parseCode(sh.code); ok(L.sheet(SK, c).questions.map(q => q.html).join() === sh.questions.map(q => q.html).join(), `code: ${sh.code} does not rebuild`);
  }
}

// ── 3. reproducible sheets, versions differ ──
for (let s = 0; s < 60; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25), flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.html + '|' + q.answerText)));
  const a = L.sheets(SK, { seed, level, n, v: 4 }); ok(flat(a) === flat(L.sheets(SK, { seed, level, n, v: 4 })), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) ok(!a[v].questions.some((q, i) => q.text === a[0].questions[i].text), `versions: version ${a[v].ver} copies version A ${seed}`);
}

// ── 4. fuzz: never crash, always a message ──
const pool = L.LEVELS.flatMap(level => L.sheet(SK, { seed: 'FUZZ', level, n: 14 }).questions);
for (let i = 0; i < 800; i++) {
  const chars = '0123456789-−+=/.,;()xyabcABCrightlefup½ axis'; let s = ''; const n = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < n; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const q of pool) { let r; try { r = q.check(s); } catch (e) { r = null; } ok(r && typeof r.correct === 'boolean' && typeof r.feedback === 'string' && r.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}

// ── 5. the page's worked examples, with this file's own geometry ──
const at = (s, p) => read(s)(p), md = fs.readFileSync(path.join(__dirname, '../content/worksheets/geometry/transformations.md'), 'utf8');
for (const [s, p, r, words] of [
  ['Translate by the vector (3, −5)', [1, 2], [4, -3], 'A′ is (4, −3)'], ['Reflect in the x-axis', [1, 2], [1, -2], 'below it: (1, −2)'], ['Rotate 180° about (0, 0)', [1, 2], [-1, -2], '2 down: (−1, −2)'],
  ['Enlarge by scale factor 2, centre (0, 0)', [1, 2], [2, 4], 'A′ is (2, 4)'], ['Reflect in the line x = 2', [4, 1], [0, 1], 'to the left: (0, 1)'], ['Rotate 90° clockwise about (1, −1)', [4, 0], [2, -4], 'The image is (2, −4)'],
  ['Enlarge by scale factor 2, centre (−3, 1)', [-1, 2], [1, 3], 'The image is (1, 3)'], ['Reflect in the line y = x', [5, 2], [2, 5], 'swap: (2, 5)'], ['Reflect in the line y = −x', [5, 2], [-2, -5], 'change: (−2, −5)'],
  ['Enlarge by scale factor −2, centre (1, 0)', [3, 1], [-3, -2], 'The image is (−3, −2)']]) ok(eq(at(s, p), r) && md.includes(words), `example: ${s} (${p}) gives (${at(s, p)}); the page says "${words}"`);
ok(eq(at('Reflect in the line x = 4', at('Reflect in the line x = 1', [0, 2])), [6, 2]) && md.includes('It goes to (2, 2), then to (6, 2).'), 'example: two mirrors');

// ── 6. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'transformations.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 24 * 1024, `size: transformations.js is ${bytes} bytes (budget 24 KB, SKILL_KB in tests/worksheets.test.js)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function']) ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-transformations: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions solved again from the drawings; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
