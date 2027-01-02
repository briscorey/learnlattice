// Checks the roller coaster lab against hand calculations.
// Run: node tests/lab-roller-coaster.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/roller-coaster.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const NO = M.FR.none, LITTLE = M.FR.little, LOT = M.FR.lot;
// length of the track between two places, measured here with short straight lines
function length(h1, h2, a, b) { const K = M.track(h1, h2); let s = 0, n = 20000, dx = (b - a) / n; for (let i = 0; i < n; i++) s += Math.hypot(dx, M.at(K, a + (i + 1) * dx)[0] - M.at(K, a + i * dx)[0]); return s; }

// constants and the shape of the track
ok(M.G === 9.8 && NO === 0 && M.MASS.full === 2 * M.MASS.empty, 'g = 9.8 N/kg, full cart = twice the mass');
for (const [h1, h2] of [[4, 5], [10, 6], [20, 16]]) {
  const K = M.track(h1, h2);
  ok(near(M.at(K, M.X0)[0], h1, 1e-9) && near(M.at(K, M.X2)[0], h2, 1e-9) && near(M.at(K, M.XG)[0], 0, 1e-9), `hill heights ${h1} and ${h2}, gate at 0 m`);
  let low = 1e9; for (let x = M.X0; x < 42; x += 0.01) low = Math.min(low, M.at(K, x)[0]); ok(low > -1e-9, 'the gate is the lowest point');
  let smooth = true; for (const x of K.map(k => k[0]).slice(1, -1)) if (!near(M.at(K, x - 1e-7)[1], M.at(K, x + 1e-7)[1], 1e-4)) smooth = false; ok(smooth, 'no corners in the track');
}

// speed at the gate with no friction: v = sqrt(2 x 9.8 x h), worked out by hand
for (const [h, v] of [[5, 9.899], [8, 12.522], [10, 14.000], [15, 17.146], [20, 19.799]]) ok(near(M.run(h, 6, NO).vg, v, 0.002), `no friction, ${h} m gives ${v} m/s`);
ok(near(M.run(20, 6, NO).vg / M.run(5, 6, NO).vg, 2, 0.001), 'four times the height, twice the speed');
ok(near(M.run(10, 6, NO).top, Math.sqrt(2 * 9.8 * 4), 0.003), 'speed on a 6 m second hill from 10 m: 8.85 m/s');

// the total energy stays the same: within 0.5% is asked, and the model is much better
let worst0 = 0, worst = 0, ended = true, wrong = 0;
for (let h1 = M.H1[0]; h1 <= M.H1[1]; h1 += 0.5) for (let h2 = M.H2[0]; h2 <= M.H2[1]; h2 += 0.5) for (const f of [NO, LITTLE, LOT]) {
  const s = M.run(h1, h2, f); if (f) worst = Math.max(worst, s.worst); else worst0 = Math.max(worst0, s.worst);
  if (!/rest|back|station/.test(s.end)) ended = false;
  if (!f && (s.top != null) !== (h1 > h2)) wrong++;
  if (f && s.top != null && h1 <= h2) wrong++;
  if ((s.top != null && s.turn != null) || (s.end === 'station' && s.top == null)) wrong++;
}
ok(worst0 < 0.005, 'energy stays within 0.5% with no friction, every pair of hills: ' + worst0);
ok(worst < 0.005, 'kinetic + gravitational + friction work stays within 0.5%: ' + worst);
ok(ended, 'every run ends within 90 s'); ok(wrong === 0, 'no friction: the cart passes only a second hill that is lower than the first');

// with no friction the cart turns at its start height and comes back to the start
const b = M.run(10, 14, NO); ok(b.end === 'back' && near(M.at(b.K, b.turn)[0], 10, 0.01) && near(b.x, M.X0, 0.01), 'turns at 10 m and comes back to the start');

// friction: energy lost at the gate = force x distance along the track, distance measured separately
for (const [h, f] of [[10, LITTLE], [10, LOT], [20, LOT], [4, LOT]]) { const v = Math.sqrt(2 * 9.8 * (h - f * length(h, 6, M.X0, M.XG))); ok(near(M.run(h, 6, f).vg, v, 0.005), `friction ${f}, ${h} m: ${v.toFixed(2)} m/s`); }
ok(M.run(10, 6, LOT).vg < M.run(10, 6, LITTLE).vg && M.run(10, 6, LITTLE).vg < M.run(10, 6, NO).vg, 'more friction, less speed');
const r = M.run(10, 11, LOT); ok(r.end === 'rest' && near(r.q, 9.8 * 10, 9.8 * 0.1) && Math.abs(r.x - M.XG) < 1.5, 'the cart settles near the gate with almost all its energy in the thermal store');
// mass: 600 kg from 10 m holds 58.8 kJ
const c = M.cart(10, 6); ok(near(M.total(c) * M.MASS.full / 1000, 58.8, 0.001), 'full cart at 10 m: 58.8 kJ');
// step size does not change the answer
const fine = M.cart(10, 6); while (fine.vg == null) M.step(fine, 0.001, LOT); ok(near(fine.vg, M.run(10, 6, LOT).vg, 0.001), 'a smaller time step gives the same speed');
// light gate reads to 0.1 m/s
ok(M.read(14.03, 0) === 14 && M.read(14, 1) === 14.1 && M.read(14, -3) === 13.9, 'light gate rounding and random error');
// challenge 3 accepts both pairs of hills that are right, with a gate error of up to 2 standard deviations
for (const [a, b] of [[13, 7], [13.5, 7.5]]) { const s = M.run(a, b, LOT); ok([-2, 0, 2].every(e => M.read(s.vg, e) >= 13.7 && M.read(s.vg, e) <= 14.3 && M.read(s.top, e) <= 4), `challenge 3: ${a} m and ${b} m always count`); }
// challenge 3 has an answer at the heights that students can set
const s3 = M.run(13, 7, LOT); ok(s3.vg > 13.85 && s3.vg < 14.15 && s3.top < 3.8 && M.run(13, 6.5, LOT).top > 4.2 && M.run(13, 7.5, LOT).top == null, 'challenge 3: 13 m and 7 m work, 6.5 m and 7.5 m do not');
ok(M.run(12, 11.5, NO).top < 3.8 && M.run(12, 11, NO).top > 4.2, 'challenge 1: only half a metre lower works');

// the sample results on the page agree with the model
const rows = [...fs.readFileSync(path.join(__dirname, '../data/lab_extras/roller-coaster.yaml'), 'utf8').matchAll(/- \["([\d.]+)", "(empty|full)", "(none|a little|a lot)", "([\d.]+)"\]/g)];
ok(rows.length >= 5, 'at least 5 sample rows');
for (const q of rows) ok(near(+q[4], M.run(+q[1], 6, { none: NO, 'a little': LITTLE, 'a lot': LOT }[q[3]]).vg, 0.16), `sample row ${q[1]} m`);

console.log(pass + ' passed, ' + fail + ' failed' + ` (energy error: ${(worst0 * 100).toFixed(4)}% without friction, ${(worst * 100).toFixed(4)}% with)`);
process.exit(fail ? 1 : 0);
