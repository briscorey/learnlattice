// Checks the ripple tank model against hand calculations and published values.
// Run: node tests/lab-ripple-tank.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/ripple-tank.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const F = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], D = M.DEEP, H = M.SHALLOW;

// Hand calculation, 10 Hz on 5 mm: k = 283.4 /m gives (9.81 x 283.4 + 7.2946e-5 x 283.4^3) x tanh(1.417) = 3948 = (2 pi 10)^2
const k = 2 * Math.PI / (M.wavelength(10, D) / 100);
ok(near(k, 283.4, 0.3), 'k at 10 Hz, 5 mm');
ok(near((9.81 * k + 0.0728 / 998 * k ** 3) * Math.tanh(k * 0.005), (20 * Math.PI) ** 2, 0.01), 'the full water-wave rule is satisfied');
ok(near(M.wavelength(10, D), 2.217, 0.002), '2.22 cm at 10 Hz in deep water');
// Limits
ok(near(M.speed(0.2, D), 100 * Math.sqrt(9.81 * 0.005), 0.05), 'very long waves: speed = sqrt(g h) = 22.1 cm/s on 5 mm');
ok(near(M.speed(0.2, H), 100 * Math.sqrt(9.81 * 0.002), 0.05), 'very long waves: 14.0 cm/s on 2 mm');
ok(near(M.speed(1, 50), 981 / (2 * Math.PI), 0.3), 'very deep water, slow waves: g / (2 pi f) = 156 cm/s at 1 Hz');
ok(near(M.speed(1000, 1), 100 * Math.cbrt(2 * Math.PI * 1000 * 0.0728 / 998), 0.3), 'very short waves: surface tension only, (sigma w / rho)^(1/3)');
// Published: the slowest wave on very deep water, 0.23 m/s at 1.7 cm
let slow = [99, 0]; for (let f = 5; f < 30; f += 0.02) { const v = M.speed(f, 1); if (v < slow[0]) slow = [v, M.wavelength(f, 1)]; }
ok(near(slow[0], 23, 0.3) && near(slow[1], 1.7, 0.05), 'slowest wave 23 cm/s at 1.7 cm');
// What students discover
ok(F.every(f => near(M.speed(f, D), 22.5, 0.6)), 'deep water: 22 to 23 cm/s at every frequency');
ok(near(M.wavelength(5, D) / M.wavelength(10, D), 2, 0.03), 'double frequency, half wavelength');
ok(F.every(f => M.speed(f, H) < M.speed(f, D)), 'slower in shallow water at every frequency');
ok(F.every((f, i) => !i || (M.wavelength(f, D) < M.wavelength(F[i - 1], D) && M.wavelength(f, H) < M.wavelength(F[i - 1], H))), 'the wavelength falls as the frequency rises');
ok(near(M.speed(4, H), 15.1, 0.1) && near(M.speed(16, H), 20.5, 0.1), 'shallow: 15 to 20 cm/s');
// Refraction and diffraction
ok(F.every(f => near(Math.sin(M.bend(f) * Math.PI / 180) * M.wavelength(f, D), Math.sin(35 * Math.PI / 180) * M.wavelength(f, H), 1e-9)), 'Snell: the waves match along the edge of the plate');
ok(M.bend(4) < M.bend(16) && M.bend(16) < 35, 'slow waves bend most; all turn towards the normal');
ok(F.every(f => near(1 / Math.cos((35 - M.bend(f)) * Math.PI / 180), 1.0125, 0.01)), 'a level ruler over the plate reads 0.3 to 2.2% long');
ok(M.spread(2, 2, 0) === 1 && near(M.spread(2, 2, 30), 2 / Math.PI, 1e-9), 'slit rule: 0.64 at 30 degrees when gap = wavelength');
ok(M.spread(8, 2, 30) === 0 && M.spread(1, 2, 80) > 0.6, 'a wide gap does not fan out, a narrow gap does');
ok(F.every(f => M.fade(f, H) < M.fade(f, D)), 'waves fade faster in shallow water');
// Sample rows: what the ruler gives for that many waves
const yaml = fs.readFileSync(path.join(__dirname, '../data/lab_extras/ripple-tank.yaml'), 'utf8');
const rows = [...yaml.matchAll(/^ {4}- \["(\d+)", "([\d.]+)", "(\d+)", "([\d.]+)"\]/gm)].map(m => m.slice(1).map(Number));
ok(rows.length >= 5, 'five sample rows or more');
for (const [f, L, n, lam] of rows) {
  ok(near(L, M.wavelength(f, D) * n, 0.0501), 'sample length at ' + f + ' Hz');
  ok(M.result(L, n) === lam, 'sample wavelength at ' + f + ' Hz');
}
ok(near(M.speed(8, D), 22.0, 0.1) && near(M.speed(8, H), 17.0, 0.1), 'step 4: 22 and 17 cm/s at 8 Hz');
// The ruler must touch bright bands: distance from the nearest one, in wavelengths
ok(M.off(3) === 0 && near(M.off(2.9), 0.1, 1e-9) && near(M.off(-1.2), 0.2, 1e-9) && near(M.off(4.5), 0.5, 1e-9), 'distance from a bright band');
ok(M.off(6.9 / M.wavelength(8, D)) > 2 * M.TOL, 'the ruler as it opens (6.9 cm at 8 Hz) can never have both ends on bright bands');
// Challenges
const row = (mode, f, n, o) => { const h = mode === 'shallow' ? H : D, L = Math.round(M.wavelength(f, h) * n * 10) / 10; return { vals: Object.assign({ mode, f, n, L, lam: M.result(L, n), water: mode === 'shallow' ? 'shallow' : 'deep', gap: null, pred: false }, o) }; };
const T = M.TESTS;
ok(T[0]([row('deep', 5, 4), row('deep', 10, 6)]), '1 solved');
ok(!T[0]([row('deep', 5, 4), row('deep', 9, 6)]) && !T[0]([row('deep', 5, 1), row('deep', 10, 1)]), '1 needs 10 Hz and three waves');
ok(!T[0]([row('deep', 5, 4), row('deep', 10, 6, { lam: 2.6 })]), '1 needs a good measurement');
const g = (f, a) => row('gap', f, 4, { gap: a });
ok(T[1]([g(6, 3.7), g(10, 2.2)]), '2 solved');
ok(!T[1]([g(6, 3.7), g(8, 2.8)]) && !T[1]([g(6, 5), g(10, 5)]), '2 needs 4 Hz apart and the right gap');
const two = [row('shallow', 5, 4), row('shallow', 12, 5)], pr = (f, v, n) => row('shallow', f, n, { pred: true, lam: M.result(Math.round(v / f * n * 10) / 10, n) });
const mid = (M.speed(5, H) + M.speed(12, H)) / 2;
ok(near(mid, 17.2, 0.1), 'middle speed 17.2 cm/s');
for (const f of [8, 9]) ok(T[2]([...two, pr(f, mid, 5), row('shallow', f, 5)]), '3 solved with the middle speed at ' + f + ' Hz');
ok(!T[2]([...two, pr(9, 22, 5), row('shallow', 9, 5)]), '3 not with the deep-water speed');
ok(!T[2]([...two, row('shallow', 9, 5), pr(9, mid, 5), row('shallow', 9, 5)]), '3 not if it was measured first');
ok(!T[2]([...two, pr(14, M.speed(14, H), 5), row('shallow', 14, 5)]), '3 needs a measured frequency above');
ok(!T[2]([...two, pr(4, M.speed(4, H), 5), row('shallow', 4, 5)]), '3 needs a measured frequency below');
ok(!T[2]([...two, pr(9, mid, 5)]), '3 needs the check');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
