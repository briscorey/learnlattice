// Checks the reaction-time lab (catch the ruler) against hand calculations.
// Run: node tests/lab-reaction-time.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/reaction-time.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
// the same small random number maker as in the engine
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

// The fall: d = 1/2 g t^2 with g = 9.8 (by hand: 0.20 s: 0.5 x 9.8 x 0.04 = 0.196 m)
ok(near(M.fallCm(0.20), 19.6, 1e-9), '19.6 cm in 0.20 s');
ok(near(M.fallCm(0.30), 44.1, 1e-9), '44.1 cm in 0.30 s');
ok(near(M.fallCm(0.40) / M.fallCm(0.20), 4, 1e-9), 'twice the time is four times the distance');
ok(near(M.fallCm(0.40, 1.62), 12.96, 1e-9), 'Moon: 0.5 x 1.62 x 0.16 = 0.1296 m');
// The times printed in the class paper The Distracted Goalkeeper: 5, 10, 15, 20, 25, 30 cm
[[5, 0.10], [10, 0.14], [15, 0.17], [20, 0.20], [25, 0.23], [30, 0.25]].forEach(([d, t]) => ok((M.timeMs(d) / 1000).toFixed(2) === t.toFixed(2), d + ' cm is ' + t + ' s, as in the class paper'));
ok(M.timeMs(12) === 156, '12 cm is 156 ms, as in The Reaction Time Experiment');
ok(near(M.limit(), Math.sqrt(2 / 9.8), 1e-12) && Math.round(M.limit() * 1000) === 452, 'a 1 m ruler gives 452 ms');
ok(near(M.limit(1.62), 1.111, 0.001), 'on the Moon 1.11 s');

// A press: early, guess, catch, miss
ok(M.judge(null).kind === 'early' && M.judge(-0.2).why === 'before', 'a press before the fall is a false start');
ok(M.judge(0.06).why === 'guess' && M.judge(0.0999).kind === 'early', 'under 100 ms is a guess');
ok(M.judge(0.1).kind === 'caught' && M.judge(0.1).d === 5, '0.10 s is a catch at 5 cm (4.9 read to 0.5)');
ok(M.judge(0.30).d === 44 && M.judge(0.30).t === 300, 'a press at 0.300 s reads 44.0 cm and 300 ms');
ok(M.judge(0.4517).kind === 'caught' && M.judge(0.453).kind === 'missed', 'the end of the ruler is the limit');
ok(M.judge(0.6, 1.62).kind === 'caught' && M.judge(1.2, 1.62).kind === 'missed', 'the Moon gives more time');
let worst = 0; for (let t = 0.1; t < 0.4517; t += 0.0007) { const j = M.judge(t); worst = Math.max(worst, Math.abs(j.t - t * 1000)); ok(Number.isInteger(j.d * 2), 'read to 0.5 cm'); }
ok(worst < 3.1, 'reading to 0.5 cm changes a time by 3 ms at most (' + worst.toFixed(2) + ')');

// The random wait and the shapes
let lo = 9, hi = 0, slowest = 9, nLo = 99, nHi = 0, sound = true, offered = true;
for (let k = 1; k <= 3000; k++) {
  const r = rng(k * 7919); r(); r(); r();
  const o = M.plan('dots', r), circles = o.shapes.filter((s) => !s.tri).length;
  lo = Math.min(lo, o.wait); hi = Math.max(hi, o.wait); nLo = Math.min(nLo, o.n); nHi = Math.max(nHi, o.n);
  if (circles !== o.n || o.shapes[o.shapes.length - 1].at >= o.wait) sound = false;
  if (!(o.low >= 1 && o.n >= o.low && o.n <= o.low + 2)) offered = false;
  for (let i = 1; i < o.shapes.length; i++) { slowest = Math.min(slowest, o.shapes[i].at - o.shapes[i - 1].at); if (o.shapes[i].cell === o.shapes[i - 1].cell) sound = false; }
}
ok(lo >= 2 && lo < 2.05 && hi <= 4.5 && hi > 4.45, 'the wait is 2.0 to 4.5 s (' + lo + ' to ' + hi + ')');
ok(sound, 'every circle appears before the fall and is counted, and no place is used twice in a row');
ok(slowest >= 0.5 - 1e-9, 'never more than two shapes a second');
ok(nLo >= 2 && nHi <= 8, 'between ' + nLo + ' and ' + nHi + ' circles');
ok(offered, 'the right number is always one of the three answers');
ok(JSON.stringify(M.plan('dots', rng(42))) === JSON.stringify(M.plan('dots', rng(42))), 'the same seed gives the same drop');
ok(M.plan('none', rng(5)).shapes.length === 0, 'no shapes without the circle job');

// Mean and range, path of the signal
const st = M.stats([273, 280, 289]); ok(st.mean === 281 && st.low === 273 && st.high === 289, 'mean of 273, 280, 289 is 281');
ok(Object.keys(M.stats([])).length === 0, 'no mean without a catch');
for (const T of [100, 150, 213, 300, 452, 1111]) { const p = M.path(T); ok(near(p.reduce((a, b) => a + b), T, 1e-9) && p.every((v) => v >= 0), 'the five parts add up to ' + T + ' ms'); }
ok(M.path(300).join() === '70,70,20,50,90', '300 ms: eye 70, brain 70, nerve 20, muscle 50, screen and button 90');
ok(M.path(400)[1] - M.path(300)[1] === 100, 'above 250 ms, all extra time goes to the brain');
ok(M.path(250)[1] === 20 && M.path(200)[4] === 40 && [100, 160, 200, 249].every((v) => M.path(v)[1] >= 20 - 1e-9), 'the brain never has less than 20 ms');

// The robot hand
let rLo = 9, rHi = 0; for (let k = 1; k < 2000; k++) { const t = M.robotTime(rng(k * 104729)); rLo = Math.min(rLo, t); rHi = Math.max(rHi, t); }
ok(rLo >= 0.20 && rHi <= 0.44 && M.fallCm(rHi) < M.LEN, 'robot times 0.20 to 0.44 s stay on the ruler');
ok(M.onMark(47, 0.31) && M.onMark(46.5, 0.31) && !M.onMark(45.5, 0.31) && !M.onMark(31, 0.31), 'robot at 0.31 s: 47.1 cm, within 1 cm');

// The sample rows on the page agree with the model
const yaml = fs.readFileSync(path.join(__dirname, '../data/lab_extras/reaction-time.yaml'), 'utf8');
const rows = [...yaml.matchAll(/- \["([^"]+)", "(\d)", "([\d.]+)", "(\d+)", "[^"]+"\]/g)];
ok(rows.length === 6, 'six sample rows'); rows.forEach((r) => ok(M.timeMs(+r[3]) === +r[4], 'sample: ' + r[3] + ' cm is ' + r[4] + ' ms'));
const mean = (j) => M.stats(rows.filter((r) => r[1] === j).map((r) => +r[4])).mean;
ok(mean('No second job') === 281 && mean('Counting circles') === 351, 'sample means 281 and 351 ms');

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
