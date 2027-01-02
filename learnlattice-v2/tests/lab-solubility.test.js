// Checks the solubility lab against published values written here by hand.
// Run: node tests/lab-solubility.test.js
const path = require('path'), fs = require('fs');
const M = require(path.join(__dirname, '../static/js/labs/solubility.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// 1. The CRC points, worked out by hand: 100 w / (100 - w)
ok(near(M.sat('kno3', 20), 24.2 / 75.8 * 100, 1e-9) && near(M.sat('kno3', 20), 31.9, 0.05), 'KNO3 at 20 degC = 31.9 g');
ok(near(M.sat('kno3', 60), 109.2, 0.05), 'KNO3 at 60 degC = 109.2 g');
ok(near(M.sat('nacl', 20), 35.9, 0.05) && near(M.sat('nacl', 80), 37.9, 0.05), 'NaCl 35.9 g at 20, 37.9 g at 80 degC');

// 2. A second source (Lange's Handbook, g in 100 g of water)
const LANGE = {
  kno3: { 10: 20.9, 20: 31.6, 30: 45.8, 40: 63.9, 50: 85.5, 60: 110, 70: 138, 80: 169 },
  nacl: { 10: 35.72, 20: 35.89, 30: 36.09, 40: 36.37, 50: 36.69, 60: 37.04, 70: 37.46, 80: 37.93 },
  kcl: { 10: 31.2, 20: 34.2, 30: 37.2, 40: 40.1, 50: 42.6, 60: 45.8, 80: 51.3 },
  nh4cl: { 10: 33.2, 20: 37.2, 30: 41.4, 40: 45.8, 50: 50.4, 60: 55.3, 70: 60.2, 80: 65.6 }
};
for (const k in LANGE) for (const T in LANGE[k]) ok(near(M.sat(k, +T) / LANGE[k][T], 1, 0.03), `${k} at ${T} degC agrees with the second source`);
// anhydrous copper sulfate: 20.1 g at 20 degC and 40.4 g at 60 degC
ok(near(M.per100(M.CRC.cuso4[2]), 20.1, 0.1) && near(M.per100(M.CRC.cuso4[6]), 40.4, 0.1), 'anhydrous CuSO4 at 20 and 60 degC');

// 3. Copper sulfate as blue crystals: split them into CuSO4 and water, and the anhydrous value must come back
for (const T of [10, 20, 40, 60, 80]) {
  const blue = M.sat('cuso4', T), dry = blue * 159.61 / 249.69, water = 100 + blue - dry;
  ok(near(dry / water * 100, M.per100(M.CRC.cuso4[T / 10]), 1e-6), 'blue crystals give the anhydrous solubility at ' + T);
}
ok(near(M.sat('cuso4', 20), 35.4, 0.1) && near(M.sat('cuso4', 80), 131.4, 0.3), 'blue crystals: 35.4 g at 20, 131.4 g at 80 degC');

// 4. Smooth curves that always rise
for (const k of ['kno3', 'nacl', 'cuso4', 'kcl', 'nh4cl']) {
  let up = true; for (let T = 10; T < 80; T++) if (M.sat(k, T + 1) <= M.sat(k, T)) up = false;
  ok(up, k + ' rises all the way');
}
ok(near(M.sat('kno3', 25), 27.7 / 72.3 * 100, 0.5), 'KNO3 between the points: CRC gives 38.3 g at 25 degC');
ok(M.sat('mystery', 50) === M.sat('nh4cl', 50), 'the mystery salt is ammonium chloride');

// 5. The beaker
const mk = () => { let i = 0; return M.fresh(() => [0.1, 0.6, 0.9, 0.3][i++ % 4]); };
const at = (salt, T, m) => { let s = mk(); s.set = s.T = T; s = M.addSalt(s, m); return M.relax(s, salt, Infinity); };
let s = at('kno3', 20, 30);
ok(M.left(s) === 0 && !M.ready(s, 'kno3'), 'all dissolved: there is no reading');
s = at('kno3', 20, 32.5); ok(M.ready(s, 'kno3') && near(M.left(s), 0.57, 0.02), 'a few grains left: a reading');
s = at('kno3', 20, 40); ok(!M.ready(s, 'kno3') && near(M.left(s), 8.07, 0.02), 'too much solid: no reading');
// grains that are still dissolving must never count as a reading
let bad = false; s = mk(); s = M.addSalt(s, 20); for (let i = 0; i < 2000; i++) { M.relax(s, 'kno3', 0.01); if (M.ready(s, 'kno3')) bad = true; }
ok(!bad && M.left(s) === 0, 'no reading while 20 g is still dissolving at 20 degC');
// mass is conserved while it cools, and small steps end where one big step ends
s = at('kno3', 60, 110); s = M.turn(s, 'kno3', 20); for (let i = 0; i < 3000; i++) M.relax(s, 'kno3', 0.01);
ok(near(M.left(s), 110 - 31.93, 0.05) && s.cr > 77, 'cooling 110 g from 60 to 20 degC gives 78 g of solid, grown as crystals');
s = M.relax(M.turn(s, 'kno3', 60), 'kno3', Infinity); ok(near(M.left(s), 0.8, 0.05), 'warming dissolves the crystals again');
for (const r of [0, 0.5, 0.99999]) { const a = M.spoonful('small', () => r), b = M.spoonful('large', () => r); ok(a >= 0.9 && a <= 1.1 && b >= 9.6 && b <= 10.4, 'spoon sizes'); }
ok(1.1 < M.WINDOW, 'a small spoon can never jump over the reading window');

// 6. The challenges
const row = (salt, T, name) => ({ vals: { salt, T, dis: 1, name: name || 0 } }), [c1, c2, c3] = M.TEST;
const Na = 'Sodium chloride', K = 'Potassium nitrate', Q = 'Mystery salt';
ok(c1([row(Na, 20), row(Na, 50), row(Na, 80), row(K, 20), row(K, 40)]), 'challenge 1 solved');
ok(!c1([row(Na, 20), row(Na, 50), row(Na, 80)]) && !c1([row(Na, 20), row(Na, 30), row(Na, 40), row(K, 20), row(K, 80)]), 'challenge 1 needs both salts and a wide range');
const run = (pred, T1, m, T2) => { let q = at('kno3', T1, m); q.pred = pred; q = M.turn(q, 'kno3', T2); return M.filter(q, 'kno3'); };
ok(c2([], run(78, 60, 110, 20)), 'challenge 2 solved with 78 g');
ok(!c2([], run(110, 60, 110, 20)) && !c2([], run(0, 60, 110, 20)), 'challenge 2: a wrong or missing prediction fails');
ok(!c2([], run(48, 60, 80, 20)) && !c2([], run(139, 80, 171, 20)), 'challenge 2: not saturated at 60 degC fails');
ok(c3([row(Q, 20), row(Q, 50), row(Q, 80), row(Q, 70, 3)]), 'challenge 3 solved');
ok(!c3([row(Q, 20, 3), row(Q, 50, 3), row(Q, 80, 3)]) && !c3([row(Q, 20), row(Q, 50), row(Q, 80), row(Q, 80, 3)]) && !c3([row(Q, 20), row(Q, 50), row(Q, 80), row(Q, 70, 2)]), 'challenge 3 needs a check at a new temperature and the right name');

// a small move of the dial must not spoil the experiment
const go = (q, list) => list.reduce((a, T) => M.relax(M.turn(a, 'kno3', T), 'kno3', Infinity), q), begin = (T, m) => { const q = at('kno3', T, m); q.pred = 78; return q; };
ok(c2([], M.filter(go(begin(60, 109.7), [65, 60, 20]), 'kno3')), 'challenge 2 survives 60, 65, 60, 20');
ok(c2([], M.filter(go(begin(60, 109.7), [55, 40, 20, 25, 20]), 'kno3')), 'challenge 2 survives a move back to 25 on the way');
ok(c2([], M.filter(go(begin(60, 109.7), [55, 60, 20]), 'kno3')), 'challenge 2 survives starting to cool, back to 60, then 20');
ok(!c2([], M.filter(go(begin(60, 90), [65, 60, 20]), 'kno3')) && !c2([], M.filter(go(begin(80, 171), [60, 20]), 'kno3')), 'not saturated at 60 still fails');
let w = go(begin(60, 109.7), [65, 60]); ok(!M.locked(w, 'kno3'), 'prediction is open at a steady 60 degC');
w = go(w, [55]); ok(M.locked(w, 'kno3'), 'prediction is locked once crystals are due'); ok(!M.locked(M.filter(w, 'kno3'), 'kno3'), 'filtering opens it again');
// names cannot be tried one after the other, and an honest wrong name is not a dead end
const ev = [row(Q, 20), row(Q, 50), row(Q, 80)];
ok(!c3([...ev, row(Q, 70, 1), row(Q, 60, 2), row(Q, 40, 3)]), 'challenge 3: trying 1, 2, 3 fails');
ok(c3([...ev, row(Q, 70, 1), row(Q, 20), row(Q, 50), row(Q, 80), row(Q, 60, 3)]), 'challenge 3: new evidence after a wrong name works');
ok(c3([...ev, row(Q, 70, 1), row(Q, 20, 1), row(Q, 40, 1), row(Q, 60, 1), row(Q, 80, 3)]), 'challenge 3: leaving the old name on the card does no harm');
// what the challenge sentences say about the data card
const gap = T => { const v = ['nacl', 'kcl', 'nh4cl'].map(k => M.sat(k, T)).sort((a, b) => a - b); return [v[1] - v[0], v[2] - v[1]]; };
ok(gap(20).every(g => g > 1.5 && g < 2.1) && gap(80).every(g => g > 13), 'salts 2 to 4 g apart at 20, 13 g or more at 80 degC');
// too much solid: filter and one small spoon give a fair reading
ok(M.ready(M.relax(M.addSalt(M.filter(at('kno3', 20, 41), 'kno3'), 1), 'kno3', Infinity), 'kno3'), 'filter, one small spoon, reading');

// 7. The sample results are readings that the lab can really give
const y = fs.readFileSync(path.join(__dirname, '../data/lab_extras/solubility.yaml'), 'utf8'), KEY = { [K]: 'kno3', [Na]: 'nacl' };
const rows = [...y.matchAll(/- \["([A-Z][a-z ]+)", "(\d+)", "([\d.]+)"\]/g)];
ok(rows.length >= 5, 'five or more sample rows');
for (const r of rows) { const b = at(KEY[r[1]], +r[2], +r[3]); ok(M.ready(b, KEY[r[1]]), `sample row ${r[1]} ${r[2]} degC ${r[3]} g is a fair reading`); }

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
