// Checks the science in the earthquake lab against hand calculations. Run: node tests/lab-earthquake.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/earthquake.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const IDS = ['a', 'b', 'c'], KNOWN = ['1', '2', '3'];
const row = (ev, st, v) => ({ vals: Object.assign({ ev, st: M.ST[st].name }, v) });
const read = (ev, st) => { const b = M.best(ev, st); return { p: b.p, s: b.s, gap: b.gap, d: b.d }; };

// Typical crust: P 5 to 7 km/s, S 3 to 4 km/s
ok(M.VP >= 5 && M.VP <= 7 && M.VS >= 3 && M.VS <= 4, 'speeds are typical for the crust');
ok(near(M.VP / M.VS, 1.71, 0.01), 'P is about 1.7 times as fast as S (crust average 1.73)');
// 1/3.5 - 1/6.0 = 0.285714 - 0.166667 = 0.119048 s/km; 1/0.119048 = 8.40 km/s
ok(near(M.KM_PER_S, 8.4, 1e-9), '8.4 km for each second of gap');
ok(near(M.gapFor(84), 10, 1e-9), '84 km gives a gap of 10 s');
ok(near(M.gapFor(210), 60 - 35, 1e-9), '210 km: S after 60 s, P after 35 s, gap 25 s');
ok(M.gapFor(0) === 0, 'no distance, no gap');
// Distances by hand
ok(near(M.dist('1', 'a'), Math.sqrt(105 * 105 + 24 * 24), 1e-9) && near(M.dist('1', 'a'), 107.7, 0.05), 'earthquake 1 to Alder 107.7 km');
ok(near(M.dist('2', 'c'), Math.sqrt(50 * 50 + 20 * 20), 1e-9) && near(M.dist('2', 'c'), 53.9, 0.05), 'earthquake 2 to Cove 53.9 km');
// Arrival: 3.2 + 107.71/6.0 = 21.15 s; 3.2 + 107.71/3.5 + 0.3 = 34.27 s
ok(near(M.arrive('1', 'a').p, 21.15, 0.01) && near(M.arrive('1', 'a').s, 34.27, 0.01), 'arrival times at Alder');
let fits = true, lag = true, order = true, paper = true, ratio = true, circle = true;
for (const ev of Object.keys(M.EV)) for (const st of IDS) {
  const q = M.arrive(ev, st), d = M.dist(ev, st), g = q.s - q.p;
  if (Math.abs(g - M.gapFor(d)) > 0.4 + 1e-9) lag = false;
  if (!(q.p > M.EV[ev].t0 && q.s > q.p)) order = false;
  if (q.s > M.TMAX - 8) paper = false;
  if (d > M.RMAX - 3) circle = false;
  const b = M.best(ev, st); if (b.d / b.gap < 7.9 || b.d / b.gap > 9) ratio = false;
  if (Math.abs(b.p * 2 - Math.round(b.p * 2)) > 1e-9 || Math.abs(b.gap - g) > 0.5 + 1e-9) fits = false;
}
ok(lag, 'real rock changes the gap by 0.4 s at most');
ok(order, 'the P wave always arrives before the S wave');
ok(paper, 'every S wave is on the paper, with 8 s or more after it');
ok(circle, 'the circle can reach every epicentre');
ok(ratio, 'distance / gap is between 7.9 and 9 for every careful reading');
ok(fits, 'readings are in steps of 0.5 s and close to the true gap');
// Best line through zero for the nine known readings: gradient about 0.119 s/km
let xy = 0, xx = 0; KNOWN.forEach(e => IDS.forEach(s => { const b = M.best(e, s); xy += b.d * b.gap; xx += b.d * b.d; }));
ok(near(xy / xx, 0.119, 0.002), 'gradient of the graph ' + (xy / xx).toFixed(4));
// The trace
ok(M.shake(10, 12, 20) === 0, 'the ground is still before the P wave');
const top = (a, b) => { let m = 0; for (let t = a; t < b; t += 0.02) m = Math.max(m, Math.abs(M.shake(t, 20, 35))); return m; };
ok(top(20, 35) > 0.6 && top(35, 42) > 3 * top(20, 35), 'the S wave shakes more than three times as much as the P wave');
// Three circles
const P = M.EV.X, cs = IDS.map(i => ({ x: M.ST[i].x, y: M.ST[i].y, r: M.dist('X', i) })), m = M.meet(cs);
ok(near(m.x, P.x, 0.1) && near(m.y, P.y, 0.1) && m.rms < 0.1, 'three true circles meet at the epicentre');
ok(!M.meet([{ x: 238, y: 28, r: 20 }, { x: 400, y: 60, r: 20 }, { x: 215, y: 160, r: 20 }]) || M.meet([{ x: 238, y: 28, r: 20 }, { x: 400, y: 60, r: 20 }, { x: 215, y: 160, r: 20 }]).rms > 30, 'small circles do not meet');
// Mystery Y lies on the plate boundary; the second crossing is inland and much closer to Brook
const A = M.ST.a, C = M.ST.c, Y = M.EV.Y, k = ((Y.x - A.x) * (C.x - A.x) + (Y.y - A.y) * (C.y - A.y)) / ((C.x - A.x) ** 2 + (C.y - A.y) ** 2);
const mir = { x: 2 * (A.x + k * (C.x - A.x)) - Y.x, y: 2 * (A.y + k * (C.y - A.y)) - Y.y };
ok(near(Math.hypot(mir.x - A.x, mir.y - A.y), M.dist('Y', 'a'), 1e-6) && near(Math.hypot(mir.x - C.x, mir.y - C.y), M.dist('Y', 'c'), 1e-6), 'two stations allow a second point');
ok(mir.x > 300 && mir.x < M.W && mir.y > 0 && mir.y < M.H && Math.hypot(mir.x - M.ST.b.x, mir.y - M.ST.b.y) < 120 && M.dist('Y', 'b') > 260, 'the second point is on the map, inland, about 108 km from Brook');
// Challenges: a careful student solves them, careless work does not
const rule = (ev, st) => { const r = read(ev, st); r.d = Math.round(r.gap * 8.4); return r; };
ok(!M.test1([]) && M.test1(IDS.map(i => row('1', i, read('1', i)))), 'challenge 1 with three careful readings');
ok(!M.test1(IDS.map(i => row('1', i, Object.assign(read('1', i), { gap: read('1', i).gap + 3 })))) && !M.test1([row('1', 'a', read('1', 'a')), row('2', 'b', read('2', 'b')), row('1', 'c', read('1', 'c'))]), 'challenge 1 needs good gaps and one earthquake');
ok(M.test2(IDS.map(i => row('X', i, rule('X', i)))), 'challenge 2 with the rule 8.4 x gap');
ok(!M.test2(IDS.map(i => row('X', i, Object.assign(read('X', i), { d: read('X', i).d + 30 })))) && !M.test2(['a', 'b'].map(i => row('X', i, rule('X', i)))), 'challenge 2 needs the right distances and three stations');
const yr = ['a', 'c'].map(i => row('Y', i, rule('Y', i)));
ok(M.test3(yr, { ev: 'Y', r: { b: 272 } }), 'challenge 3: the point on the plate boundary');
ok(!M.test3(yr, { ev: 'Y', r: { b: 108 } }) && !M.test3([], { ev: 'Y', r: { b: 277 } }) && !M.test3(yr, { ev: 'Y', r: {} }), 'challenge 3: not the inland point, and not without readings');
const two = M.cross({ x: 0, y: 0, r: 5 }, { x: 8, y: 0, r: 5 });   // 3-4-5 triangles: (4, 3) and (4, -3)
ok(near(two[0].x, 4, 1e-9) && near(Math.abs(two[0].y), 3, 1e-9) && near(two[0].y, -two[1].y, 1e-9) && M.cross({ x: 0, y: 0, r: 1 }, { x: 8, y: 0, r: 1 }) === null, 'two circles cross at two points or not at all');
ok(!M.test3(yr, { ev: 'Y', r: { b: 262 } }) && !M.test3(yr, { ev: 'Y', r: { b: 284 } }), 'challenge 3: within 6 km of the crossing');
// The sample table is what the lab gives
const y = fs.readFileSync(path.join(__dirname, '../data/lab_extras/earthquake.yaml'), 'utf8');
const rows = y.split('rows:')[1].split('plot:')[0].split('\n').filter(l => /- \[/.test(l)).map(l => l.match(/"([^"]*)"/g).map(s => s.slice(1, -1)));
ok(rows.length >= 5, 'at least five sample rows');
rows.forEach(r => { const st = IDS.find(i => M.ST[i].name === r[1]), b = M.best(r[0], st); ok(+r[2] === b.p && +r[3] === b.s && +r[4] === b.d && +r[5] === b.gap, 'sample row ' + r.join(', ')); });

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
