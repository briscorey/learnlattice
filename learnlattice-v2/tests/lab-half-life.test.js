// Checks the half-life lab model against hand calculations and published half-lives.
// Run: node tests/lab-half-life.test.js
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '../static/js/labs/half-life.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
// the engine's own random numbers, with fixed seeds here (in the browser every page gets its own seed)
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const next = (x) => (x * 16807) % 2147483647, SEED1 = next(1), SEED2 = next(SEED1);
const run = (src, size, d, seed, t) => M.advance(M.make(rng(seed)), t || M.ISO[src].run, src, size, d);

// Half-lives: NNDC ENSDF data sets name the value (1.159 m, 2.552 m, 3.743 m, 24.56 s, 2.382 m, 24.99 m)
ok(near(M.ISO.pa.T, 69.54, 1e-9), 'Pa-234m 1.159 min = 69.54 s');
ok(near(M.ISO.ba.T, 153.12, 1e-9), 'Ba-137m 2.552 min = 153.12 s');
ok(near(M.ISO.x.T, 224.58, 1e-9) && near(M.LIST.v52, M.ISO.x.T, 1e-9), 'the mystery is V-52, 3.743 min = 224.58 s');
ok(near(M.LIST.ag110, 24.56, 1e-9) && near(M.LIST.ag108, 142.92, 1e-9) && near(M.LIST.i128, 1499.4, 1e-9), 'the other names on the list');

// Decay law
for (const k of ['pa', 'ba', 'x']) {
  const T = M.ISO[k].T;
  ok(near(M.left(k, T), 0.5, 1e-12) && near(M.left(k, 2 * T), 0.25, 1e-12) && near(M.left(k, 3 * T), 0.125, 1e-12), k + ': 1/2, 1/4, 1/8 after 1, 2, 3 half-lives');
  const bg = M.BG * 10, a = M.mean(k, 'large', 5, 0, 10) - bg, b = M.mean(k, 'large', 5, T, T + 10) - bg;
  ok(near(b / a, 0.5, 1e-9), k + ': corrected count halves in one half-life');
  const c = M.mean(k, 'small', 9, 100, 110) - bg, e = M.mean(k, 'small', 9, 100 + T, 110 + T) - bg;
  ok(near(e / c, 0.5, 1e-9), k + ': same half-life for a small sample, another distance and a later start');
}
// Pa-234m at 5 cm: 62 per s at the start. Mean over 10 s by hand: 62 x (T / ln 2) x (1 - 2^(-10/T)) + 4
const lam = Math.log(2) / 69.54;
ok(near(M.mean('pa', 'large', 5, 0, 10), 62 / lam * (1 - Math.exp(-lam * 10)) + 4, 1e-9) && near(M.mean('pa', 'large', 5, 0, 10), 594.1, 0.1), 'first count near 594');
ok(near(M.mean('none', 'large', 5, 0, 60), 24, 1e-9), 'background 24 counts a minute');
ok(near(M.mean('none', 'large', 3, 0, 60), M.mean('none', 'small', 12, 0, 60), 1e-12), 'background does not depend on the distance');

// Distance: the share of a sphere that a round window covers
ok(near(M.geom(5), (1 - 5 / Math.sqrt(26)) / 2, 1e-12), 'solid angle at 5 cm');
ok(near(M.geom(1000) * 4 * 1000 * 1000, 1, 1e-4), 'far away: window area / sphere area (inverse square)');
ok(near(M.geom(6) / M.geom(12), 4, 0.1), 'twice as far: near to a quarter');
ok(near(M.rate0('pa', 'small', 5) / M.rate0('pa', 'large', 5), 0.5, 1e-12), 'half the amount gives half the rate');
let top = 0; for (const k of ['pa', 'ba', 'x']) top = Math.max(top, M.mean(k, 'large', M.DMIN, 0, 1));
ok(top * 1e-4 < 0.02, 'dead time of 0.1 ms would hide under 2% at the highest rate');

// Random counting: Poisson, so the variance is equal to the mean
let sd = 7, c = []; for (let i = 0; i < 6000; i++) { sd = next(sd); c.push(run('pa', 'large', 5, sd, 10).pts[0].c); }
const mu = c.reduce((a, b) => a + b) / c.length, va = c.reduce((a, b) => a + (b - mu) ** 2, 0) / c.length;
ok(near(mu, 594.1, 1.5), 'mean of 6000 first counts'); ok(near(va / mu, 1, 0.07), 'variance = mean');
c = []; for (let i = 0; i < 6000; i++) { sd = next(sd); c.push(run('none', 'large', 5, sd, 10).pts[0].c); }
ok(near(c.reduce((a, b) => a + b) / c.length, 4, 0.1) && near(c.filter((x) => x === 0).length / c.length, Math.exp(-4), 0.006), 'background: mean 4, and zero counts with chance e^-4');

// The same counts for any time step, and the same again with the same seed
const big = run('pa', 'large', 5, SEED2), small = M.make(rng(SEED2)); for (let i = 0; i < 360 / 0.02; i++) M.advance(small, 0.02, 'pa', 'large', 5);
const odd = M.make(rng(SEED2)); while (odd.t < 359.99) M.advance(odd, Math.min(0.37, 360 - odd.t), 'pa', 'large', 5);
ok(JSON.stringify(big.pts) === JSON.stringify(small.pts) && JSON.stringify(big.pts) === JSON.stringify(odd.pts), 'counts do not depend on the time step');
ok(big.pts.length === 36 && big.pts[35].t === 360, '36 counts of 10 s in 360 s');

// The smooth curve does not know the half-life: it returns a straight line exactly, and reads a perfect decay under 2% too high
// (a straight line across a bend: w^2 x (ln 2 / T)^2 / 10 = 1.3% for protactinium). The same share at every point, so it cancels in a half-life.
const line = []; for (let t = 10; t <= 300; t += 10) line.push({ t, c: 500 - t + 4 });
ok(near(M.smooth(line, 4, 100, 36), 400, 1e-6) && near(M.smooth(line, 4, 10, 36), 490, 1e-6), 'smooth keeps a straight line');
const exact = []; for (let t = 10; t <= 360; t += 10) exact.push({ t, c: M.mean('pa', 'large', 5, t - 10, t) });
for (const t of [20, 60, 120, 200]) ok(near(M.smooth(exact, 4, t, M.width('pa')) / (M.mean('pa', 'large', 5, t - 10, t) - 4), 1, 0.02), 'smooth curve on a perfect decay at ' + t);
// an honest reader gets the half-life from the noisy curve
function half(s, k, t1) { const w = M.width(k), v1 = M.smooth(s.pts, 4, t1, w); let m = null; for (let t = t1 + 5; t <= M.ISO[k].run; t += 5) { const v2 = M.smooth(s.pts, 4, t, w); if (!m || Math.abs(v2 / v1 - 0.5) < Math.abs(m.v2 / v1 - 0.5)) m = { t1, v1, t2: t, v2 }; } return m; }
const perfect = half({ pts: exact }, 'pa', 20);
ok(near(perfect.t2 - perfect.t1, 69.54, 3), 'a perfect decay reads as 70 s on the 5 s steps of the markers');
for (const [k, d] of [['pa', 5], ['ba', 5], ['x', 4]]) { let n = 0, sum = 0; for (let i = 0; i < 400; i++) { sd = next(sd); const m = half(run(k, 'large', d, sd), k, 30); if (M.good(k, m)) n++; sum += m.t2 - m.t1; } ok(n >= 396, k + ': an honest reading passes at least 99 times in 100, got ' + n / 4); ok(near(sum / 400 / M.ISO[k].T, 1, 0.03), k + ': mean reading is right'); }

// Challenge tests are strict
// two honest readings from one run, over many seeds
for (const [k, size, d, t1, t2, min] of [['pa', 'large', 5, 20, 90, 97], ['pa', 'small', 5, 20, 90, 90], ['pa', 'large', 3, 20, 90, 99], ['ba', 'large', 5, 20, 120, 98], ['x', 'large', 5, 20, 120, 98]]) {
  let n = 0; for (let i = 0; i < 400; i++) { sd = next(sd); const s = run(k, size, d, sd); if (M.twoStarts(k, [half(s, k, t1), half(s, k, t2)])) n++; }
  ok(n / 4 >= min, `${k} ${size} ${d} cm: two honest readings pass in ${n / 4}% of runs, want ${min}%`);
}
// every refusal has a reason
ok(/not at half/.test(M.reply('pa', [], { t1: 20, v1: 500, t2: 90, v2: 400 })), 'says that B is not at half');
ok(/closer/.test(M.reply('pa', [], { t1: 20, v1: 50, t2: 140, v2: 25 })), 'says that few counts make a rough curve');
ok(/40 s/.test(M.reply('pa', [1], { t1: 20, v1: 500, t2: 90, v2: 250 })) && /list/.test(M.reply('x', [1], { t1: 20, v1: 400, t2: 245, v2: 200 })), 'says what comes next after a good save');
const m1 = { t1: 20, v1: 500, t2: 90, v2: 250 }, m2 = { t1: 90, v1: 250, t2: 160, v2: 125 };
ok(M.twoStarts('pa', [m1, m2]), 'two good readings from different starts');
ok(!M.twoStarts('pa', [m1, m1]) && !M.twoStarts('pa', [m1]), 'one start is not enough');
ok(!M.good('pa', { t1: 20, v1: 500, t2: 90, v2: 400 }) && !M.good('pa', { t1: 20, v1: 500, t2: 140, v2: 250 }), 'wrong ratio or wrong time fails');
ok(!M.good('x', { t1: 20, v1: 400, t2: 163, v2: 200 }), 'the half-life of silver-108 is not accepted for the mystery');
const rows = [7, 1, 3, 1, 7, 3, 5, 3, 4, 10, 2, 3].map((x) => ({ trial: 1, vals: { src: 'none', c: x } }));
ok(M.backgroundOK(rows, 4) && !M.backgroundOK(rows, 5) && !M.backgroundOK(rows, 3) && !M.backgroundOK(rows, null) && !M.backgroundOK(rows.slice(0, 11), 4), 'background: 12 counts and the line at their mean (4.1)');

// Sample results on the teacher page: one run of the model with a fixed seed, tube at 5 cm
const bgRun = run('none', 'large', 5, SEED1);
ok(bgRun.pts.map((p) => p.c).join() === '7,1,3,1,7,3,5,3,4,10,2,3', 'a background run with a fixed seed');
const y = fs.readFileSync(path.join(__dirname, '../data/lab_extras/half-life.yaml'), 'utf8'), sample = [...y.matchAll(/^ {4}- \["(\d+)", "(\d+)", "([\d.]+)", "([\d.]+)"\]/gm)];
ok(sample.length >= 5, 'sample rows found');
for (const q of sample) { const p = big.pts[q[1] / 10 - 1]; ok(p && p.c === +q[2] && near(+q[4], p.c - +q[3], 1e-9) && +q[3] === 4, 'sample row at ' + q[1] + ' s'); }

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
