// Checks the seasons lab against published values and hand calculations.
// Run: node tests/lab-seasons.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/seasons.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const hm = (h, m) => h + m / 60, R = Math.PI / 180;

// Declination on the 15th of each month at 12:00 GMT, British Sundial Society table for 2021 (degrees, minutes, seconds)
const DEC = [[-1, 21, 1, 40], [-1, 12, 30, 10], [-1, 1, 56, 17], [1, 9, 56, 49], [1, 18, 59, 7], [1, 23, 19, 40], [1, 21, 26, 23], [1, 13, 53, 17], [1, 2, 49, 50], [-1, 8, 42, 0], [-1, 18, 36, 23], [-1, 23, 17, 20]];
DEC.forEach((d, i) => ok(near(M.decl(M.dayN(i + 1), M.REAL), d[0] * (d[1] + d[2] / 60 + d[3] / 3600), 0.03), 'declination in month ' + (i + 1)));

// Published day lengths at the solstices (Wikipedia, June solstice 20 June 2016 and December solstice 22 December 2015), within 3 minutes
[['London', 51.51, [16, 38], [7, 49]], ['Sydney', -33.87, [9, 53], [14, 24]], ['Singapore', 1.35, [12, 11], [12, 3]], ['Dunedin', -45.87, [8, 39], [15, 44]], ['Helsinki', 60.17, [18, 55], [5, 49]]].forEach(([n, lat, j, d]) => {
  ok(near(M.daylight(lat, 23.43), hm(...j), 0.05), n + ' in June: ' + M.daylight(lat, 23.43));
  ok(near(M.daylight(lat, -23.43), hm(...d), 0.05), n + ' in December: ' + M.daylight(lat, -23.43));
});
// Singapore on 15 June: 12 h 11 min 44 s and the Sun 68.0 degrees high at noon (timeanddate.com)
const sgp = M.decl(M.dayN(6), M.REAL);
ok(near(M.daylight(1.35, sgp), 12 + 11.73 / 60, 0.02), 'Singapore, 15 June'); ok(near(M.noon(1.35, sgp), 68.0, 0.1), 'Singapore, noon height');

// Distance: nearest in early January (about 147.1 million km), farthest in early July (about 152.1)
let lo = [1e9], hi = [0]; for (let n = 9132; n < 9497; n++) { const d = M.distance(n); if (d < lo[0]) lo = [d, n - 9132]; if (d > hi[0]) hi = [d, n - 9132]; }
ok(near(lo[0], 147.1, 0.05) && lo[1] <= 7, 'nearest in the first week of January'); ok(near(hi[0], 152.1, 0.05) && near(hi[1], 184, 4), 'farthest in early July');

// Hand calculations
ok(near(M.noon(51.5, 23.4), 61.9, 1e-9) && near(M.noon(-34, 23.4), 32.6, 1e-9), 'noon height = 90 - |lat - dec|');
ok(near(M.height(51.5, 20, 12), M.noon(51.5, 20), 1e-9), 'path of the Sun agrees with the noon height');
ok(near(M.height(40, 15, 12 - M.daylight(40, 15) / 2), -0.833, 1e-6), 'the Sun is at -0.833 degrees at sunrise');
ok(near(M.share(30), 0.5, 1e-12) && M.share(90) === 1 && M.share(-5) === 0, 'energy share = sin(height)');
ok(near(M.height(-20, -10, 12), 80, 1e-9), 'height at noon in the south');

// Limits: polar day, polar night, equator, no tilt, big tilt
ok(M.read(6, 66.5, 23.4).hours === 24 && M.read(12, 70, 23.4).hours === 0, 'polar day and polar night');
ok(M.read(12, -70, 23.4).hours === 24 && M.read(6, -70, 23.4).hours === 0, 'the south is opposite');
for (let m = 1; m <= 12; m++) {
  ok(M.read(m, 0, 23.4).hours === 12.1, 'equator, month ' + m);
  ok(near(M.read(m, 51.5, 0).hours, 12.1, 0.11) && near(M.read(m, -34, 0).hours, 12.1, 0.11), 'no tilt, month ' + m);
}
for (const tilt of [0, 23.4, 45]) for (let m = 1; m <= 12; m++) for (let l = -M.MAXLAT; l <= M.MAXLAT; l += 1) { const r = M.read(m, l, tilt); if (!(r.hours >= 0 && r.hours <= 24 && isFinite(r.noon) && Math.abs(r.noon) <= 90)) ok(false, 'out of range ' + [tilt, m, l]); }
ok(M.read(6, 51.5, 45).hours === 24, '45 degree tilt: London has no night in June');

// The globe: the drawn part of the town circle in the light is the true share of the day (without refraction)
for (const [m, lat] of [[1, 51.5], [4, -34], [6, 20], [9, 60], [12, -46]]) {
  const F = M.frame(M.dayN(m), M.REAL); let lit = 0; for (let H = 0; H < 3600; H++) if (M.spot(F, lat, H / 10)[0] * F.f < 0) lit++;
  const H0 = Math.acos(-Math.tan(lat * R) * Math.tan(F.dec * R)) / R;
  ok(near(lit / 3600 * 24, 2 * H0 / 15, 0.02), 'lit part of the circle, month ' + m);
  ok(near(Math.hypot(...F.A), 1, 1e-9) && near(Math.hypot(...F.m), 1, 1e-9) && near(Math.acos(F.A[1]) / R, M.REAL, 1e-9), 'the axis keeps its tilt, month ' + m);
  ok(near(-F.A[0] * F.f, Math.sin(F.dec * R), 1e-9), 'the axis leans to the Sun by the declination, month ' + m);
}

// The window agrees with the orbit picture: N leans right in every month, and the Sun is on the same side as in the orbit picture
for (let m = 1; m <= 12; m++) {
  const F = M.frame(M.dayN(m), M.REAL);
  ok(F.A[0] > 0 && F.f === (m >= 4 && m <= 9 ? -1 : 1), 'N leans right, Sun on the correct side, month ' + m);
  ok(near(F.m[0] * M.spot(F, 0, 90)[1] - F.m[1] * M.spot(F, 0, 90)[0], F.A[2], 1e-9), 'the globe is not a mirror image, month ' + m);
}

// The words of every panel come from one function and agree with the table, also near the polar circles
for (let m = 1; m <= 12; m++) for (let l = -80; l <= 80; l++) for (const tilt of [0, 23.4, 45]) {
  const w = M.words(l, M.decl(M.dayN(m), M.tiltOf(tilt))), r = M.read(m, l, tilt), s = M.say({ m, lat: l, name: '' }, { tilt });
  if ((w.L === 0) !== (w.all === 'The Sun does not rise') || (w.L === 24) !== (w.all === 'The Sun does not set') || s.length > 90) ok(false, 'words ' + [m, l, tilt, s]);
  if (w.L > 0 && !w.edge && w.noon !== r.noon + '° high at noon') ok(false, 'noon words ' + [m, l, tilt]);
}
ok(M.say({ m: 6, lat: 51.5, name: 'London' }, { tilt: '23.4' }) === 'London, June: sunrise 3:42, sunset 20:18. The Sun is 62° high at noon.', 'London in June in words');
ok(M.say({ m: 12, lat: 66.5, name: 'Rovaniemi' }, { tilt: '23.4' }).endsWith('The Sun is at the horizon at noon.') && M.say({ m: 12, lat: 67, name: '' }, { tilt: '23.4' }).endsWith('at the horizon at noon.'), 'polar circle in December');
ok(M.say({ m: 12, lat: 70, name: '' }, { tilt: '23.4' }) === '70° N, December: The Sun does not rise.', 'polar night in words');

// Challenges: right answers pass, near misses do not
const row = (m, l, t) => ({ trial: 1, vals: M.read(m, l, t == null ? 23.4 : t) }), set = (l, ms, t) => ms.map(m => row(m, l, t)), Q = M.QUEST;
ok(Q[0](set(2, [6, 12, 3])) && !Q[0](set(0, [6, 12])) && !Q[0](set(15, [3, 6, 12])) && !Q[0](set(51.5, [3, 6, 12], 0)), 'challenge 1');
ok(Q[1](set(-70, [12, 6])) && !Q[1](set(-67, [12, 6])) && !Q[1](set(70, [12, 6])) && !Q[1](set(-70, [12])), 'challenge 2');
ok(Q[2](set(-46, [6, 12])) && !Q[2](set(-46, [6, 1])) && !Q[2](set(-45, [6, 12])) && !Q[2](set(-47, [6, 12])), 'challenge 3');
for (const q of Q) ok(!q([row(6, 51.5), row(12, 51.5), row(3, 51.5), row(6, -34), row(12, -34), row(3, -34), row(6, 66.5), row(12, 66.5), row(3, 66.5)]), 'the town buttons alone do not solve a challenge');

// The sample results in data/lab_extras/seasons.yaml come from this model
const y = fs.readFileSync(path.join(__dirname, '../data/lab_extras/seasons.yaml'), 'utf8');
const rows = [...y.matchAll(/^    - (\["\d.*\])$/gm)].map(m => JSON.parse(m[1]));
ok(rows.length >= 5, 'sample has at least 5 rows');
rows.forEach(r => { const v = M.read(+r[0], 51.5, 23.4); ok(r[1] === v.place && r[2] === v.hours.toFixed(1) && r[3] === String(v.noon) && r[4] === v.dist.toFixed(1), 'sample row ' + r[0]); });
// numbers quoted in the teaching notes
ok(M.read(6, -34, 23.4).hours === 9.9 && M.read(12, -34, 23.4).hours === 14.4 && M.read(6, 40, 23.4).noon === 73, 'quoted numbers');

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
