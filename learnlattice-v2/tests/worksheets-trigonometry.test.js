// Trigonometry generator: every answer recomputed, every drawing read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question is read here (letters, given sides and angles, the
// context or the bearings) and solved here from scratch: right-angled triangles with sin, cos or tan, any other
// triangle by solving it completely (angle sum, sine rule, cosine rule), areas with ½ab sin C, a two-leg journey by
// adding the two legs as vectors, the back bearing, both angles of the ambiguous case. The printed answer is compared
// with a value rounded here (3 s.f. for lengths and areas, 1 d.p. for angles). Every figure is read back from its SVG:
// the vertices sit where their letters say, the triangle's drawn angles and side ratios match the solved triangle (so
// every triangle is valid and drawn to scale), right-angle marks sit on the right angle, every given side and angle
// carries its value in blue, the unknown is pink, angle arcs start and end on their arms, bearing lines point along
// their bearings from vertical north lines, no two labels on a bearings figure overlap, and the depression angle is
// measured from a horizontal.
// Run: node tests/worksheets-trigonometry.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'trigonometry.js'));
const SK = L.skills.trigonometry;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/span><span/g, '</span> <span').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R);
const asin = v => Math.asin(v) / R, acos = v => Math.acos(v) / R, atan = v => Math.atan(v) / R;

// rounding done here: 3 significant figures (lengths, areas), 1 decimal place (angles); exact values without zeros
function sf3(v) {
  let s = v.toPrecision(3);
  if (/e/.test(s)) throw new Error('3 s.f. of ' + v + ' needs an exponent');
  const dp = (s.split('.')[1] || '').length, sc = v * 10 ** dp;
  return Math.abs(sc - Math.round(sc)) < 1e-7 ? String(Number(s)) : s;
}
const dp1 = v => Math.abs(v * 10 - Math.round(v * 10)) < 1e-7 ? String(Number(v.toFixed(1))) : v.toFixed(1);
function nearHalf(v, dp) { const f = v * 10 ** dp - Math.floor(v * 10 ** dp); return Math.abs(f - 0.5) < 0.01 && Math.abs(v * 10 ** dp - Math.round(v * 10 ** dp)) > 1e-7; }
const dpOf3 = v => Math.max(0, 2 - Math.floor(Math.log10(Number(v.toPrecision(3)))));

// ── reading the question ──
const NUM = '([\\d.]+)', CX = [
  [new RegExp(`^From a point on level ground ${NUM} m from the foot of a (\\w+), the angle of elevation of the top of the \\2 is (\\d+)°\\. Find h, the height of the \\2\\.$`), m => ({ v: 0, d: +m[1], t: +m[3], ans: +m[1] * tan(+m[3]), m: 's' })],
  [new RegExp(`^A (\\w+) is ${NUM} m tall\\. From a point on level ground ${NUM} m from its foot, find θ, the angle of elevation of the top of the \\1\\.$`), m => ({ v: 1, h: +m[2], d: +m[3], ans: atan(+m[2] / +m[3]), m: 'a' })],
  [new RegExp(`^From the top of a ${NUM} m (cliff|lighthouse), the angle of depression of a boat at sea is (\\d+)°\\. Find d, the distance from the boat to the foot of the \\2\\.$`), m => ({ v: 2, h: +m[1], t: +m[3], ans: +m[1] / tan(+m[3]), m: 's' })],
  [new RegExp(`^A boat at sea is ${NUM} m from the foot of a ${NUM} m (cliff|lighthouse)\\. Find θ, the angle of depression of the boat from the top of the \\3\\.$`), m => ({ v: 3, d: +m[1], h: +m[2], ans: atan(+m[2] / +m[1]), m: 'a' })],
  [new RegExp(`^A kite string ${NUM} m long is pulled tight from a point on level ground and makes an angle of elevation of (\\d+)°\\. Find h, the height of the kite above the ground\\.$`), m => ({ v: 4, l: +m[1], t: +m[2], ans: +m[1] * sin(+m[2]), m: 's' })],
  [new RegExp(`^A ${NUM} m ladder leans against a vertical wall and makes an angle of (\\d+)° with the level ground\\. Find d, the distance from the foot of the ladder to the wall\\.$`), m => ({ v: 5, l: +m[1], t: +m[2], ans: +m[1] * cos(+m[2]), m: 's' })]
];
// solve a triangle from what the text gives: {sides: {XY: v}, angles: {X: v}} on the letters of the set
function solve(set, sides, angles) {
  const A = {}, S = {}, opp = v => [...set].filter(c => !v.includes(c)).join('');
  for (const v of set) if (angles[v] != null) A[v] = angles[v];
  for (const k in sides) S[opp(k)] = sides[k];        // S[v] = side opposite vertex v
  const nA = Object.keys(A).length, nS = Object.keys(S).length;
  let how;
  if (nA === 2 && nS === 1) {
    const third = [...set].find(v => A[v] == null); A[third] = 180 - Object.values(A).reduce((a, b) => a + b, 0);
    const k = Object.keys(S)[0], d = S[k] / sin(A[k]); for (const v of set) S[v] = d * sin(A[v]); how = 'AAS';
  } else if (nS === 3) {
    for (const v of set) { const [p, q] = [...opp(v)]; A[v] = acos((S[p] ** 2 + S[q] ** 2 - S[v] ** 2) / (2 * S[p] * S[q])); } how = 'SSS';
  } else if (nS === 2 && nA === 1) {
    const g = Object.keys(A)[0];
    if (S[g] != null) {   // SSA: the given angle is opposite a given side
      const o = Object.keys(S).find(v => v !== g);
      if (!(S[g] > S[o])) throw new Error('SSA with the angle opposite the shorter side (ambiguous)');
      A[o] = asin(S[o] * sin(A[g]) / S[g]); const t = [...set].find(v => v !== g && v !== o); A[t] = 180 - A[g] - A[o];
      S[t] = S[g] / sin(A[g]) * sin(A[t]); how = 'SSA';
    } else {              // SAS
      const [p, q] = [...opp(g)]; S[g] = Math.sqrt(S[p] ** 2 + S[q] ** 2 - 2 * S[p] * S[q] * cos(A[g]));
      for (const v of [p, q]) { const [x, y] = [...opp(v)]; A[v] = acos((S[x] ** 2 + S[y] ** 2 - S[v] ** 2) / (2 * S[x] * S[y])); } how = 'SAS';
    }
  } else throw new Error('cannot solve ' + JSON.stringify({ sides, angles }));
  return { A, S, how };
}
function readQ(t) {
  let m;
  if ((m = t.match(/^Triangle ([A-Z]{3}) has a right angle at ([A-Z])\. Angle ([A-Z]) = (\d+)° and ([A-Z]{2}) = ([\d.]+) (\w+)\. Find x, the length of ([A-Z]{2})\.$/))) {
    const [, set, rv, av, th, gs, gl, u, us] = m, opp = set.replace(av, '').replace(rv, ''), side = s => (s.includes(rv) && s.includes(av) ? 'A' : s.includes(av) ? 'H' : 'O');
    ok(gs !== us && [gs, us].every(s => s.length === 2 && [...s].every(c => set.includes(c))), `parse: sides ${gs} ${us}: ${t}`);
    const H = { O: g => g / sin(+th), A: g => g / cos(+th), H: g => g }[side(gs)](+gl), V = { O: H * sin(+th), A: H * cos(+th), H }[side(us)];
    return { kind: 'rs', set, rv, av, opp, th: +th, given: { [gs]: +gl }, unk: us, gr: side(gs), ur: side(us), u, ans: V, m: 's', angles: { [rv]: 90, [av]: +th, [opp]: 90 - +th } };
  }
  if ((m = t.match(/^Triangle ([A-Z]{3}) has a right angle at ([A-Z])\. ([A-Z]{2}) = ([\d.]+) (\w+) and ([A-Z]{2}) = ([\d.]+) \5\. Find θ, the size of angle ([A-Z])\.$/))) {
    const [, set, rv, s1, l1, u, s2, l2, av] = m, opp = set.replace(av, '').replace(rv, ''), side = s => (s.includes(rv) && s.includes(av) ? 'A' : s.includes(av) ? 'H' : 'O');
    const g = { [side(s1)]: +l1, [side(s2)]: +l2 }, th = g.H ? (g.O ? asin(g.O / g.H) : acos(g.A / g.H)) : atan(g.O / g.A);
    return { ratio: g.H ? (g.O || g.A) / g.H : g.O / g.A, kind: 'rt', set, rv, av, opp, th, given: { [s1]: +l1, [s2]: +l2 }, u, ans: th, m: 'a', angles: { [rv]: 90, [av]: th, [opp]: 90 - th } };
  }
  for (const [re, f] of CX) if ((m = t.match(re))) return Object.assign({ kind: 'cx', u: 'm' }, f(m));
  if ((m = t.match(/^In triangle ([A-Z]{3}), (.+)\. (?:Use the (sine|cosine) rule to find|Find) (?:x, the length of ([A-Z]{2})|θ, the size of angle ([A-Z])|the area of triangle \1)\.$/))) {
    const set = m[1], sides = {}, angles = {}; let u = null;
    const parts = m[2].split(/, | and /);
    for (const p of parts) {
      let k;
      if ((k = p.match(/^angle ([A-Z]) = (\d+)°$/))) angles[k[1]] = +k[2];
      else if ((k = p.match(/^([A-Z]{2}) = ([\d.]+) (\w+)$/))) { sides[k[1]] = +k[2]; ok(!u || u === k[3], `parse: two units: ${t}`); u = k[3]; }
      else throw new Error('given ' + p);
    }
    const T = solve(set, sides, angles), opp = s => set.replace(s[0], '').replace(s[1], '');
    const area = /the area/.test(t), ans = m[4] ? T.S[opp(m[4])] : m[5] ? T.A[m[5]] : (() => { const g = Object.keys(angles)[0], [p, q] = [...set.replace(g, '')]; return 0.5 * T.S[p] * T.S[q] * sin(T.A[g]); })();
    if (area) ok(T.how === 'SAS', `area: not two sides and the included angle: ${t}`);
    return { kind: area ? 'ar' : 'nr', set, sides, angles, rule: m[3], unk: m[4] || m[5] || null, unkSide: !!m[4], u: area ? u + '²' : u, ans, m: m[5] ? 'a' : 's', T, how: T.how };
  }
  if ((m = t.match(/^(A ship|A hiker|A drone) (sails|walks|flies) ([\d.]+) km from (a port|a camp|a base) P on a bearing of (\d{3})° to a point Q, then ([\d.]+) km on a bearing of (\d{3})° to a point R\. Find x, the distance PR\.$/))) {
    const d1 = +m[3], t1 = +m[5], d2 = +m[6], t2 = +m[7], Q = [d1 * sin(t1), d1 * cos(t1)], Rr = [Q[0] + d2 * sin(t2), Q[1] + d2 * cos(t2)];
    return { kind: 'bd', d1, t1, d2, t2, ans: Math.hypot(Rr[0], Rr[1]), u: 'km', m: 's' };
  }
  if ((m = t.match(/^The bearing of ([A-Z]) from ([A-Z]) is (\d{3})°\. Find the bearing of \2 from \1\.$/))) return { kind: 'bb', B: m[1], A: m[2], t: +m[3], ans: (+m[3] + 180) % 360, m: 'b' };
  if ((m = t.match(/^Ambiguous case: in triangle ABC, angle A = (\d+)°, AC = ([\d.]+) (\w+) and BC = ([\d.]+) \3\. B could be at B₁ or B₂\. Find both possible sizes of angle B, θ₁ and θ₂\.$/))) {
    const A = +m[1], b = +m[2], a = +m[4], s = b * sin(A) / a;
    ok(A < 90 && a < b && s < 1, `ambiguous: not two triangles (A ${A}, AC ${b}, BC ${a}): ${t}`);
    return { kind: 'am', A, b, a, u: m[3], ans: asin(s), ans2: 180 - asin(s), m: 'aa' };
  }
  throw new Error('unknown question ' + t);
}

// ── reading the figure ──
const pt = s => s.split(',').map(Number);
function readFig(svg) {
  const f = { V: {}, sides: {}, labs: {}, angs: {}, vl: {}, ra: {} };
  const tri = svg.match(/<path class="wtg-tri( wtg-ar)?" data-k="([^"]+)" d="M([^"]+)Z"\/>/);
  if (tri) { f.area = !!tri[1]; f.tri = tri[2]; tri[3].split('L').forEach((p, i) => { f.V[tri[2][i]] = pt(p); }); }
  for (const m of svg.matchAll(/<line class="wtg-s wtg-([gun])( wtg-\w+)?" data-k="([^"]+)" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"\/>/g))
    f.sides[m[3]] = { cl: m[1], x: (m[2] || '').trim(), p: [+m[4], +m[5]], q: [+m[6], +m[7]] };
  for (const m of svg.matchAll(/<text class="wtg-l wtg-([gun])" data-k="([^"]+)" x="([-\d.]+)" y="([-\d.]+)">([^<]+)<\/text>/g)) f.labs[m[2]] = { cl: m[1], t: m[5], p: [+m[3], +m[4]] };
  for (const m of svg.matchAll(/<g class="wtg-a wtg-([gu])" data-k="([^"]+)"><path d="M([-\d.]+),([-\d.]+)A([\d.]+) [\d.]+ 0 ([01]) 1 ([-\d.]+),([-\d.]+)"\/>(?:<text data-k="[^"]+" x="([-\d.]+)" y="([-\d.]+)">([^<]+)<\/text>)?<\/g>/g))
    f.angs[m[2]] = { cl: m[1], s: [+m[3], +m[4]], r: +m[5], big: m[6] === '1', e: [+m[7], +m[8]], t: m[11], tp: m[9] ? [+m[9], +m[10]] : null };
  for (const m of svg.matchAll(/<text class="wtg-v" data-k="([^"]+)" x="([-\d.]+)" y="([-\d.]+)">([^<]+)<\/text>/g)) f.vl[m[1]] = { t: m[4], p: [+m[2], +m[3]] };
  for (const m of svg.matchAll(/<path class="wtg-ra" data-k="([^"]+)" d="M([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)"\/>/g)) f.ra[m[1]] = m.slice(2).map(Number);
  const hz = svg.match(/<path class="wtg-hz" data-k="(\w)(\w)" d="M([-\d.]+),([-\d.]+)H([-\d.]+)"\/>/); if (hz) f.hz = { from: hz[1], p: [+hz[3], +hz[4]], x2: +hz[5] };
  for (const m of svg.matchAll(/<path class="wtg-nl" data-k="n(\w)" d="M([-\d.]+),([-\d.]+)V([-\d.]+)m/g)) (f.north = f.north || {})[m[1]] = { p: [+m[2], +m[3]], y2: +m[4] };
  f.nt = [...svg.matchAll(/<text class="wtg-nt" data-k="[^"]+" x="([-\d.]+)" y="([-\d.]+)">N<\/text>/g)].map(m => [+m[1], +m[2]]);
  f.ground = /class="wtg-gr"/.test(svg); f.kite = /class="wtg-kite"/.test(svg);
  f.nums = [...svg.matchAll(/ (?:x\d?|y\d?|cx|cy)="([-\d.]+)"/g)].map(m => +m[1]);
  return f;
}
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function angAt(v, a, b) { const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]; return acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)); }
const dirOf = (v, p) => Math.atan2(p[1] - v[1], p[0] - v[0]) / R;            // screen direction (y down)
const bearingOf = (v, p) => ((Math.atan2(p[0] - v[0], -(p[1] - v[1])) / R) + 360) % 360;   // clockwise from up
const dAng = (a, b) => { const x = Math.abs(((a - b) % 360 + 360) % 360); return Math.min(x, 360 - x); };
// an arc: both ends at radius r from v; one on each arm (directions to a and b), either order
function arcOn(A, v, a, b) {
  if (!A) return false;
  const r1 = d(A.s, v), r2 = d(A.e, v), fs = dirOf(v, A.s), fe = dirOf(v, A.e), da = dirOf(v, a), db = dirOf(v, b);
  return Math.abs(r1 - A.r) < 0.4 && Math.abs(r2 - A.r) < 0.4 && (dAng(fs, da) < 2.5 && dAng(fe, db) < 2.5 || dAng(fs, db) < 2.5 && dAng(fe, da) < 2.5);
}
const sideKey = (f, a, b) => f.sides[a + b] ? a + b : f.sides[b + a] ? b + a : null;
// key of the vertex labelled with letter c
const keyOf = (f, c) => Object.keys(f.vl).find(k => f.vl[k].t === c);

let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

const SEEDS = 120, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, figs: 0, hows: {}, exact: 0, cx: {} };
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
        if (P.how) st.hows[P.how] = (st.hows[P.how] || 0) + 1;
        if (P.kind === 'cx') st.cx[P.v] = (st.cx[P.v] || 0) + 1;
        ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText && q.equation === true, `html: the answer html: ${tag}`);
        ok(!/NaN|undefined|Infinity/.test(q.html + q.answerHtml) && !/[−-]0(?![.\d])/.test(q.text + q.answerText), `html: NaN, undefined or −0: ${tag}`);
        // ── the answer, rounded here ──
        let want;
        if (P.m === 's') { ok(P.ans >= 1 && P.ans < 999.5, `value: ${P.ans} out of range: ${tag}`); ok(!nearHalf(P.ans, dpOf3(P.ans)), `edge: too close to a rounding boundary: ${tag}`); want = sf3(P.ans) + ' ' + P.u; }
        if (P.m === 'a') { ok(P.ans > 0 && P.ans < 180, `value: angle ${P.ans}: ${tag}`); ok(!nearHalf(P.ans, 1), `edge: too close to a rounding boundary: ${tag}`); want = dp1(P.ans) + '°'; }
        if (P.m === 'b') want = String(P.ans).padStart(3, '0') + '°';
        if (P.m === 'aa') { ok(!nearHalf(P.ans, 1), `edge: ambiguous: ${tag}`); want = dp1(P.ans) + '° or ' + dp1(P.ans2) + '°'; }
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        if (P.m === 's' && Math.abs(P.ans - Number(sf3(P.ans))) < 1e-7) st.exact++;
        // ── the figure, read back ──
        const svg = (q.html.match(/<svg class="wtg-fig"[^>]*>([\s\S]*?)<\/svg>/) || [])[1];
        if (!ok(svg, `figure: nothing drawn: ${tag}`)) continue;
        st.figs++;
        const f = readFig(svg);
        ok(f.nums.every(v => v >= -8 && v <= 208), `figure: drawn outside its box: ${tag}`);
        if (P.kind === 'rs' || P.kind === 'rt' || P.kind === 'nr' || P.kind === 'ar') {
          const K = {}; for (const c of P.set) K[c] = keyOf(f, c);
          if (!ok(Object.values(K).every(k => k && f.V[k]), `figure: the vertex letters ${JSON.stringify(f.vl)}: ${tag}`)) continue;
          for (const c of P.set) { const lp = f.vl[K[c]].p, near = Object.keys(f.V).sort((a, b) => d(f.V[a], lp) - d(f.V[b], lp))[0]; ok(near === K[c] && d(lp, f.V[K[c]]) < 16, `figure: letter ${c} is not by its vertex: ${tag}`); }
          const pos = c => f.V[K[c]], angs = P.T ? P.T.A : P.angles;
          for (const c of P.set) { const [a, b] = [...P.set.replace(c, '')]; ok(Math.abs(angAt(pos(c), pos(a), pos(b)) - angs[c]) < 0.6, `scale: angle ${c} drawn ${angAt(pos(c), pos(a), pos(b)).toFixed(2)}°, true ${angs[c].toFixed(2)}°: ${tag}`); }
          if (P.T) for (const c of P.set) { const [a, b] = [...P.set.replace(c, '')], [x, y] = [...P.set.replace(a, '')]; ok(Math.abs(d(pos(b), pos(c)) / d(pos(a), pos(c)) - P.T.S[a] / P.T.S[b]) < 0.03 * P.T.S[a] / P.T.S[b], `scale: sides at ${c}: ${tag}`); }
          // sides: given in blue with their value, the unknown pink "x", the rest unlabelled
          for (const s of [P.set[0] + P.set[1], P.set[0] + P.set[2], P.set[1] + P.set[2]]) {
            const k = sideKey(f, K[s[0]], K[s[1]]), L0 = k && f.labs[k];
            if (!ok(k, `figure: side ${s} not drawn: ${tag}`)) continue;
            const giv = P.given ? P.given[s] : P.sides[s];
            if (giv != null) ok(f.sides[k].cl === 'g' && L0 && L0.cl === 'g' && L0.t === `${giv} ${P.u.replace('²', '')}`, `figure: given side ${s} (${giv}) shows ${L0 && L0.t} / ${f.sides[k].cl}: ${tag}`);
            else if ((P.unk === s && P.kind !== 'rt') || (P.kind === 'nr' && P.unkSide && P.unk === s)) ok(f.sides[k].cl === 'u' && L0 && L0.cl === 'u' && L0.t === 'x', `figure: unknown side ${s}: ${tag}`);
            else ok(f.sides[k].cl === 'n' && !L0, `figure: side ${s} should be plain: ${tag}`);
          }
          // angles: given value blue, unknown θ pink, arcs on their arms; right angle marked
          const gA = P.kind === 'rs' ? { [P.av]: P.th } : P.kind === 'rt' ? {} : P.angles, uA = P.kind === 'rt' ? P.av : P.kind === 'nr' && !P.unkSide ? P.unk : null;
          for (const c of P.set) {
            const A0 = f.angs[K[c]], [a, b] = [...P.set.replace(c, '')];
            if (gA[c] != null) ok(A0 && A0.cl === 'g' && A0.t === gA[c] + '°' && arcOn(A0, pos(c), pos(a), pos(b)), `figure: given angle ${c}: ${tag}`);
            else if (uA === c) ok(A0 && A0.cl === 'u' && A0.t === 'θ' && arcOn(A0, pos(c), pos(a), pos(b)), `figure: unknown angle ${c}: ${tag}`);
            else ok(!A0, `figure: an arc on angle ${c}: ${tag}`);
          }
          if (P.rv) {
            const m = f.ra[K[P.rv]], v = pos(P.rv);
            ok(m && Object.keys(f.ra).length === 1 && Math.abs(d([m[0], m[1]], v) - 8) < 0.3 && Math.abs(d([m[4], m[5]], v) - 8) < 0.3 && Math.abs(d([m[2], m[3]], v) - 8 * Math.SQRT2) < 0.4, `figure: right-angle mark not at ${P.rv}: ${tag}`);
          } else ok(!Object.keys(f.ra).length, `figure: a right-angle mark on a triangle without one: ${tag}`);
          if (P.kind === 'ar') ok(f.area, `figure: the area is not shaded: ${tag}`);
        }
        if (P.kind === 'cx') {
          // V0 the observer (or the boat, the kite holder, the ladder foot), V1 the foot, V2 the top
          const V = f.V, ra = f.ra['1'], up = V['2'][1] < V['1'][1] - 5;
          ok(f.tri === '012' && f.ground && up && Math.abs(V['0'][1] - V['1'][1]) < 0.15 && Math.abs(V['1'][0] - V['2'][0]) < 0.15, `context: level ground and a vertical side: ${tag}`);
          ok(ra && Math.abs(d([ra[0], ra[1]], V['1']) - 8) < 0.3, `context: the right angle at the foot: ${tag}`);
          const th = P.m === 'a' ? P.ans : P.t, along = d(V['0'], V['1']), high = d(V['1'], V['2']);
          ok(Math.abs(atan(high / along) - th) < 0.6, `context: drawn elevation ${atan(high / along).toFixed(2)}°, true ${th}°: ${tag}`);
          const lab = k => (f.labs[k] || f.labs[k[1] + k[0]] || {}).t, cl = k => (f.labs[k] || f.labs[k[1] + k[0]] || {}).cl, ang = f.angs[P.v === 2 || P.v === 3 ? '2' : '0'];
          if (P.v === 2 || P.v === 3) {
            ok(f.hz && f.hz.from === '2' && Math.abs(f.hz.p[1] - V['2'][1]) < 0.15 && (f.hz.x2 - V['2'][0]) * (V['0'][0] - V['2'][0]) > 0, `context: no horizontal at the top towards the boat: ${tag}`);
            ok(ang && arcOn(ang, V['2'], [f.hz.x2, f.hz.p[1]], V['0']) && !f.angs['0'], `context: the depression arc is not between the horizontal and the line of sight: ${tag}`);
          } else ok(!f.hz && ang && arcOn(ang, V['0'], V['1'], V['2']), `context: the elevation arc at the observer: ${tag}`);
          ok(ang && ang.t === (P.m === 'a' ? 'θ' : P.t + '°') && ang.cl === (P.m === 'a' ? 'u' : 'g'), `context: the angle label ${ang && ang.t}: ${tag}`);
          const want2 = { 0: ['12', P.d + ' m', '01', 'h'], 1: ['12', P.h + ' m', '01', P.d + ' m'], 2: ['12', P.h + ' m', '01', 'd'], 3: ['12', P.h + ' m', '01', P.d + ' m'], 4: ['02', P.l + ' m', '12', 'h'], 5: ['02', P.l + ' m', '01', 'd'] }[P.v];
          if (P.v === 0) ok(lab('01') === P.d + ' m' && cl('01') === 'g' && lab('12') === 'h' && cl('12') === 'u', `context: labels: ${tag}`);
          else if (P.v === 1 || P.v === 3) ok(lab('12') === P.h + ' m' && lab('01') === P.d + ' m' && cl('12') === 'g' && cl('01') === 'g', `context: labels: ${tag}`);
          else if (P.v === 2) ok(lab('12') === P.h + ' m' && lab('01') === 'd' && cl('01') === 'u', `context: labels: ${tag}`);
          else ok(lab(want2[0]) === want2[1] && cl(want2[0]) === 'g' && lab(want2[2]) === want2[3] && cl(want2[2]) === 'u', `context: labels: ${tag}`);
          if (P.v === 4) ok(f.kite, `context: no kite: ${tag}`);
        }
        if (P.kind === 'bd') {
          const V = f.V;
          ok(f.tri === 'PQR' && Math.abs(bearingOf(V.P, V.Q) - P.t1) < 0.6 && Math.abs(dAng(bearingOf(V.Q, V.R), P.t2)) < 0.6, `bearings: the legs do not point along their bearings: ${tag}`);
          ok(Math.abs(d(V.P, V.Q) / d(V.Q, V.R) - P.d1 / P.d2) < 0.03 * P.d1 / P.d2, `bearings: not to scale: ${tag}`);
          ok(f.north && ['P', 'Q'].every(k => f.north[k] && d(f.north[k].p, V[k]) < 0.15 && f.north[k].y2 < V[k][1] - 10), `bearings: north lines at P and Q: ${tag}`);
          for (const [k, to, t] of [['P', 'Q', P.t1], ['Q', 'R', P.t2]]) {
            const A0 = f.angs[k], s0 = A0 && bearingOf(V[k], A0.s), e0 = A0 && bearingOf(V[k], A0.e);
            ok(A0 && A0.cl === 'g' && A0.t === String(t).padStart(3, '0') + '°' && dAng(s0, 0) < 2.5 && dAng(e0, t) < 2.5 && A0.big === (t > 180), `bearings: the arc at ${k} (${A0 && A0.t}) does not sweep clockwise from north to ${to}: ${tag}`);
          }
          ok((f.labs.PQ || {}).t === P.d1 + ' km' && (f.labs.QR || {}).t === P.d2 + ' km' && (f.labs.PR || {}).t === 'x' && f.sides.PR.cl === 'u', `bearings: labels: ${tag}`);
        }
        if (P.kind === 'bb') {
          const a = f.vl[P.A], b = f.vl[P.B], line = f.sides[P.A + P.B];
          if (ok(a && b && line && f.north && f.north[P.A] && f.north[P.B], `bearings: letters, line and north lines: ${tag}`)) {
            const VA = line.p, VB = line.q;
            ok(Math.abs(bearingOf(VA, VB) - P.t) < 0.6, `bearings: ${P.B} is not on the bearing ${P.t} from ${P.A}: ${tag}`);
            const A0 = f.angs[P.A], B0 = f.angs[P.B];
            ok(A0 && A0.t === String(P.t).padStart(3, '0') + '°' && dAng(bearingOf(VA, A0.s), 0) < 2.5 && dAng(bearingOf(VA, A0.e), P.t) < 2.5, `bearings: the given arc: ${tag}`);
            ok(B0 && B0.t === '?' && B0.cl === 'u' && dAng(bearingOf(VB, B0.s), 0) < 2.5 && dAng(bearingOf(VB, B0.e), P.ans) < 2.5, `bearings: the unknown arc does not sweep to the answer: ${tag}`);
          }
        }
        if (P.kind === 'bd' || P.kind === 'bb') {
          // no two labels overlap: boxes from the text size (12.5 px bold, about 6.9 px a character; letters 9 px; N 8 px)
          const bxs = [], box = (p, hw, hh, t) => bxs.push({ t, b: [p[0] - hw, p[1] - 4.3 - hh, p[0] + hw, p[1] - 4.3 + hh] });
          for (const k in f.labs) box(f.labs[k].p, f.labs[k].t.length * 3.45, 5, f.labs[k].t);
          for (const k in f.angs) if (f.angs[k].tp) box(f.angs[k].tp, f.angs[k].t.length * 3.45, 5, f.angs[k].t);
          for (const k in f.vl) box(f.vl[k].p, 4.5, 5, f.vl[k].t);
          for (const p of f.nt) box([p[0], p[1] + 1], 3.5, 4, 'N');
          for (let i = 0; i < bxs.length; i++) for (let j = i + 1; j < bxs.length; j++) {
            const a = bxs[i].b, b = bxs[j].b;
            ok(!(a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]), `bearings: the labels "${bxs[i].t}" and "${bxs[j].t}" overlap: ${tag}`);
          }
          stats.lab = (stats.lab || 0) + 1;
        }
        if (P.kind === 'am') {
          const V = f.V, cd = f.sides.CD, D = cd && cd.q;
          if (ok(f.tri === 'ABC' && cd && f.vl.B.t === 'B₁' && f.vl.D.t === 'B₂', `ambiguous: the figure: ${tag}`)) {
            ok(Math.abs(angAt(V.A, V.B, V.C) - P.A) < 0.6 && Math.abs(angAt(V.B, V.A, V.C) - P.ans) < 0.6 && Math.abs(angAt(D, V.A, V.C) - P.ans2) < 0.6, `ambiguous: angles drawn ${angAt(V.A, V.B, V.C).toFixed(1)}, ${angAt(V.B, V.A, V.C).toFixed(1)}, ${angAt(D, V.A, V.C).toFixed(1)}: ${tag}`);
            ok(Math.abs(d(V.C, D) - d(V.C, V.B)) < 0.3 && Math.abs(d(V.A, D) + d(D, V.B) - d(V.A, V.B)) < 0.3, `ambiguous: B₂ is not on the base at the same distance from C: ${tag}`);
            ok(Math.abs(d(V.A, V.C) / d(V.C, V.B) - P.b / P.a) < 0.02 * P.b / P.a, `ambiguous: not to scale: ${tag}`);
            ok(f.angs.B && f.angs.B.t === 'θ₁' && f.angs.D && f.angs.D.t === 'θ₂' && f.angs.A.t === P.A + '°' && arcOn(f.angs.D, D, V.A, V.C) && arcOn(f.angs.B, V.B, V.A, V.C), `ambiguous: arcs and labels: ${tag}`);
            ok(cd.cl === 'g' && /alt/.test(cd.x) && (f.labs.CD || {}).t === `${P.a} ${P.u}` && (f.labs.AC || {}).t === `${P.b} ${P.u}`, `ambiguous: side labels: ${tag}`);
          }
        }
        // ── accepted forms ──
        const plain = q.answerText.replace(/ (cm|mm|m|km)²?$/, '').replace(/°$/, ''), forms = [q.answerText, plain, ' ' + plain + ' '];
        if (P.m === 's') { forms.push('x = ' + plain, P.ans.toPrecision(4), P.ans.toPrecision(5)); }
        if (P.m === 'a') { forms.push('θ = ' + plain + '°', P.ans.toFixed(2), plain + ' degrees'); }
        if (P.m === 'b') forms.push(plain + '°');
        if (P.m === 'aa') forms.push(`${dp1(P.ans2)} or ${dp1(P.ans)}`, `${dp1(P.ans)}, ${dp1(P.ans2)}`, `θ₁ = ${dp1(P.ans)}°, θ₂ = ${dp1(P.ans2)}°`, `${P.ans.toFixed(2)} and ${P.ans2.toFixed(2)}`);
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${strip(r.feedback || '')}): ${tag}`); }
        // ── wrong answers ──
        if (P.m === 's') for (const w of [P.ans * 1.1, P.ans * 0.9, P.ans * 1.04, P.ans * 2]) { const s = sf3(w), r = q.check(s); ok(!r.correct && r.feedback.length > 15, `reject: "${s}" accepted or no hint: ${tag}`); }
        if (P.m === 'a') for (const w of [P.ans + 1, P.ans - 1.5, 90 - P.ans + 3, P.ans * 1.5].filter(w => Math.abs(w - P.ans) > 0.6)) { const s = w.toFixed(1), r = q.check(s); ok(!r.correct && r.feedback.length > 15, `reject: "${s}" accepted or no hint: ${tag}`); }
        if (P.m === 'b') { ok(!q.check(String((P.t + 90) % 360)).correct && !q.check(String(P.t)).correct, `reject: a wrong bearing: ${tag}`); if (P.ans < 100) ok(q.check(String(P.ans)).kind === 'parse', `bearings: ${P.ans} without three figures is not flagged: ${tag}`); }
        if (P.m === 'aa') { const r = q.check(dp1(P.ans)); ok(!r.correct && /other/.test(r.feedback), `ambiguous: one angle alone gets no hint about the other: ${tag}`); ok(!q.check(dp1(P.ans2)).correct, `ambiguous: the obtuse angle alone accepted: ${tag}`); }
        if (P.m === 's') { const s = String(Number(P.ans.toPrecision(2))), r = q.check(s); if (Math.abs(+s - P.ans) > 0.003 * P.ans && +s !== +sf3(P.ans)) ok(!r.correct && /3 significant/.test(r.feedback), `round: "${s}" (2 s.f.) not asked for 3 s.f.: ${tag}`); }
        if (P.m === 'a' && Math.abs(Math.round(P.ans) - P.ans) > 0.1) { const r = q.check(String(Math.round(P.ans))); ok(!r.correct && /1 decimal place/.test(r.feedback), `round: a whole-number angle not asked for 1 d.p.: ${tag}`); }
        // the classic slips, worked out here: degrees vs radians, a ratio for an angle, x² for x, no ½
        const H = (wv, re, what, fx) => { if (!(wv > 0) || !isFinite(wv) || wv >= 999.5) return; const s = fx ? wv.toFixed(fx) : P.m === 's' ? wv.toPrecision(3) : wv.toFixed(1); if (Math.abs(+s - P.ans) < (P.m === 's' ? 0.02 * P.ans : 0.6)) return; const r = q.check(s); ok(!r.correct && re.test(r.feedback), `hint: ${what} (${s}) not named (${r.feedback}): ${tag}`); };
        if (P.kind === 'rs') {   // the same formula with the calculator in radians, and with the ratio upside down
          const g = Object.values(P.given)[0], pr = [P.gr, P.ur].sort().join(''), fn = { HO: 'sin', AH: 'cos', AO: 'tan' }[pr], top = P.ur === (fn === 'cos' ? 'A' : 'O');
          H(top ? g * Math[fn](P.th) : g / Math[fn](P.th), /radians/, 'radians');
          H(top ? g / Math[fn](P.th * R) : g * Math[fn](P.th * R), /fraction/, 'multiplied for divided');
        }
        if (P.kind === 'rt') H(P.ratio, /⁻¹/, 'ratio instead of angle', 3);
        if (P.kind === 'nr' && P.rule === 'cosine' && P.unkSide) H(P.ans * P.ans, /square root/, 'x² for x');
        if (P.kind === 'ar') H(2 * P.ans, /½/, 'no ½');
        if (P.kind === 'bd') H(P.d1 + P.d2, /straight line/, 'd1 + d2');
        // ── the worked solution, read back ──
        const Hs = q.steps.map(x => L.stepHtml(x)), all = strip(Hs.join(' | ')), last = strip(Hs[Hs.length - 1]);
        ok(last.endsWith('= ' + q.answerText), `steps: the last line (${last}) does not end with the answer: ${tag}`);
        ok(!/-\d/.test(all), `steps: a hyphen for a minus sign (${all}): ${tag}`);
        if (P.m === 's' || P.m === 'a') {
          const cut = v => Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6 ? null : (Math.floor(v * 1e4 + 1e-7) / 1e4).toFixed(4) + '…', c = cut(P.ans);
          if (c) ok(all.includes(c), `steps: the calculator value ${c} is missing: ${tag}`);
        }
        if (P.kind === 'rs' || P.kind === 'rt') ok(/from the angle .*opposite .*adjacent .*hypotenuse/.test(all) && /SOH|CAH|TOA/.test(all) && /opp|adj|hyp/.test(Hs.join('')), `steps: no labelling of the sides: ${tag}`);
        if (P.kind === 'nr') ok(all.includes(P.how === 'SAS' || P.how === 'SSS' ? 'cos' : 'sin'), `steps: the rule: ${tag}`);
        // ── level rules ──
        if (level === 'bronze') ok(['rs', 'rt', 'cx'].includes(P.kind), `bronze: kind ${P.kind}: ${tag}`);
        else if (level === 'silver') ok(P.kind === 'nr' && !!P.rule && (P.rule === 'sine') === (P.how === 'AAS' || P.how === 'SSA'), `silver: a named rule that fits (${P.rule}, ${P.how}): ${tag}`);
        else ok(['nr', 'ar', 'bd', 'bb', 'am'].includes(P.kind) && !P.rule, `gold: kind ${P.kind}, rule named ${P.rule}: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(share('bronze', 'rs') > 0.3 && share('bronze', 'rt') > 0.15 && share('bronze', 'cx') > 0.15 && [0, 1, 2, 3, 4, 5].every(v => stats.bronze.cx[v] > 30), `bronze: mix ${JSON.stringify(stats.bronze.kinds)} ${JSON.stringify(stats.bronze.cx)}`);
ok(['AAS', 'SSA', 'SAS', 'SSS'].every(h => stats.silver.hows[h] / stats.silver.n > 0.12), `silver: mix ${JSON.stringify(stats.silver.hows)}`);
ok(['nr', 'ar', 'bd', 'bb', 'am'].every(k => share('gold', k) > 0.04) && share('gold', 'nr') > 0.25, `gold: mix ${JSON.stringify(stats.gold.kinds)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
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

// ── 3. the page's examples and the classic slips ──
const mk = z => SK.make(z, 'gold');
const B = { ls: 0, pm: [0, 1, 2], fl: false, u: 'cm', j: 0, rot: 0 };
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(strip(r.feedback)), `hint: ${qq.text} "${a}" ${msg} (got: ${strip(r.feedback || '')})`); };
const acc = (qq, list) => list.forEach(a => { r = qq.check(a); ok(r.correct, `checker-accept: ${qq.text} accepts "${a}" (${r.feedback})`); });
// Example 1: right angle at B, angle A = 35°, AC = 12 cm, find BC = 12 sin 35° = 6.88
q = mk(Object.assign({}, B, { f: 'sin', un: 'O', t: 35, gv: [12] }));
ok(q.text === 'Triangle ABC has a right angle at B. Angle A = 35° and AC = 12 cm. Find x, the length of BC.' && q.answerText === '6.88 cm', 'make: 12 sin 35° = 6.88 (' + q.text + ' ' + q.answerText + ')');
acc(q, ['6.88', '6.88 cm', 'x = 6.88', '6.883', '6.8829', '6.89']);
hint(q, '9.83', /ratio/, 'cos instead of sin'); hint(q, '20.9', /top of the fraction/, 'divided'); hint(q, '−5.14', /positive/, 'radians (negative)'); hint(q, '6.9', /3 significant/, '2 s.f.');
// Example 2: AB = 8 adjacent, BC = 5 opposite → θ = tan⁻¹(5/8) = 32.0°
q = mk(Object.assign({}, B, { f: 'tan', un: 't', gv: [5, 8] }));
ok(q.text === 'Triangle ABC has a right angle at B. BC = 5 cm and AB = 8 cm. Find θ, the size of angle A.' && q.answerText === '32.0°', 'make: tan⁻¹(5/8) = 32.0° (' + q.text + ' ' + q.answerText + ')');
acc(q, ['32.0', '32', '32.0°', '32.01', 'θ = 32.0']); hint(q, '0.625', /tan⁻¹/, 'the ratio'); hint(q, '0.559', /radians/, 'radians'); hint(q, '58.0', /other angle/, 'the other angle');
// Example 3: elevation, 40 m, 32° → h = 40 tan 32° = 25.0
q = mk({ k: 'cx', v: 0, o: 0, fl: false, t: 32, a: 40, b: 0 });
ok(q.answerText === '25.0 m' && /tower/.test(q.text), 'make: 40 tan 32° = 25.0 (' + q.answerText + ')');
q = mk({ k: 'cx', v: 2, o: 0, fl: false, t: 25, a: 0, b: 60 });
ok(q.answerText === '129 m' && /cliff/.test(q.text), 'make: 60 ÷ tan 25° = 129 (' + q.answerText + ')'); hint(q, '28.0', /bottom of the fraction/, 'multiplied');
// Example 4: sine rule, A = 42°, B = 63°, BC = 8.4 → AC = 8.4 sin 63° / sin 42° = 11.2
q = SK.make(Object.assign({}, B, { k: 'ss', a0: 42, a1: 63, s0: 8.4 }), 'silver');
ok(q.text === 'In triangle ABC, angle A = 42°, angle B = 63° and BC = 8.4 cm. Use the sine rule to find x, the length of AC.' && q.answerText === '11.2 cm', 'make: sine rule 11.2 (' + q.text + ' ' + q.answerText + ')');
hint(q, '6.31', /opposite/, 'inverted');
// Example 5: sine rule angle, A = 50°, BC = 9, AC = 6 → B = sin⁻¹(6 sin 50° / 9) = 30.7°
q = SK.make(Object.assign({}, B, { k: 'sa', a0: 50, s0: 9, s1: 6 }), 'silver');
ok(q.text === 'In triangle ABC, angle A = 50°, AC = 6 cm and BC = 9 cm. Use the sine rule to find θ, the size of angle B.' && q.answerText === '30.7°', 'make: sine rule angle 30.7 (' + q.text + ' ' + q.answerText + ')');
hint(q, '149.3', /acute/, 'the obtuse angle');
// Example 6: cosine rule side, AB = 7, AC = 9, A = 50° → BC = 7.00 (6.9958…)
q = SK.make(Object.assign({}, B, { k: 'cs', a0: 50, s1: 9, s2: 7 }), 'silver');
ok(q.text === 'In triangle ABC, AB = 7 cm, AC = 9 cm and angle A = 50°. Use the cosine rule to find x, the length of BC.' && q.answerText === '7.00 cm', 'make: cosine rule 7.00 (' + q.text + ' ' + q.answerText + ')');
hint(q, '48.9', /square root/, 'x²'); hint(q, '14.5', /subtracts/, 'added 2bc cos A'); acc(q, ['7', '7.00', '6.996']);
// Example 7: cosine rule angle, 7, 9, 6 → angle A = cos⁻¹(94/126) = 41.8°
q = SK.make(Object.assign({}, B, { k: 'ca', s0: 6, s1: 9, s2: 7 }), 'silver');
ok(q.text === 'In triangle ABC, AB = 7 cm, AC = 9 cm and BC = 6 cm. Use the cosine rule to find θ, the size of angle A.' && q.answerText === '41.8°', 'make: cosine rule angle 41.8 (' + q.text + ' ' + q.answerText + ')');
hint(q, '0.746', /cos⁻¹/, 'the ratio');
// Example 8: area ½ × 9 × 7 × sin 50° = 24.1
q = mk(Object.assign({}, B, { k: 'ar', ch: 1, a0: 50, s1: 9, s2: 7 }));
ok(q.answerText === '24.1 cm²' && q.text === 'In triangle ABC, AB = 7 cm, AC = 9 cm and angle A = 50°. Find the area of triangle ABC.', 'make: area 24.1 (' + q.text + ' ' + q.answerText + ')');
hint(q, '48.3', /½/, 'no ½'); acc(q, ['24.1', '24.1 cm²', '24.13']);
// Example 9: 12 km on 050°, then 8 km on 140° → 14.4 km (right angle at Q)
q = mk({ k: 'bd', t1: 50, t2: 140, d1: 12, d2: 8, w: 0 });
ok(q.answerText === '14.4 km' && q.text === 'A ship sails 12 km from a port P on a bearing of 050° to a point Q, then 8 km on a bearing of 140° to a point R. Find x, the distance PR.', 'make: bearings 14.4 (' + q.answerText + ')');
hint(q, '20', /straight line/, 'd1 + d2');
q = mk({ k: 'bb', t: 65, l: 'AB' });
ok(q.answerText === '245°' && q.text === 'The bearing of B from A is 065°. Find the bearing of A from B.', 'make: back bearing 245');
q = mk({ k: 'bb', t: 230, l: 'PQ' }); ok(q.answerText === '050°', 'make: back bearing 050'); acc(q, ['050', '050°']); r = q.check('50'); ok(r.kind === 'parse' && /three figures/.test(r.feedback), 'bearing 50 needs three figures'); hint(q, '410', /less than 360/, 'over 360');
// Example 10: ambiguous, A = 35°, AC = 10, BC = 7 → 55.0° or 125.0°
q = mk({ k: 'am', a0: 35, b: 10, a: 7, u: 'cm', fl: false });
ok(q && q.answerText === '55.0° or 125.0°', 'make: ambiguous 55.0 or 125.0 (' + (q && q.answerText) + ')');
if (q) { acc(q, ['55.0 or 125.0', '125 or 55', '55.0°, 125.0°', '55.0 and 125.0']); hint(q, '55.0', /other/, 'one answer'); }
const fq = [mk(Object.assign({}, B, { f: 'sin', un: 'O', t: 35, gv: [12] })), mk({ k: 'bb', t: 230, l: 'PQ' }), mk({ k: 'am', a0: 35, b: 10, a: 7, u: 'cm', fl: false })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,.√ cmxθ°=orand²sin'; let s = ''; const l = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < l; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of fq) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'trigonometry.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 34 * 1024, `size: trigonometry.js is ${bytes} bytes (budget 34 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

const tot = k => stats.bronze[k] + stats.silver[k] + stats.gold[k];
console.log(`worksheets-trigonometry: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions solved independently, ${tot('figs')} figures read back; ` +
  `silver ${JSON.stringify(stats.silver.hows)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
