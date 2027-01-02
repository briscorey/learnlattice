// Checks the predator and prey model against hand calculations, published patterns and the sample results.
// Run: node tests/lab-predator-prey.test.js
const path = require('path'), fs = require('fs');
const P = require(path.join(__dirname, '../static/js/labs/predator-prey.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
// the same generator as the engine, and the seeds that it uses for the first 40 runs
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const seeds = []; for (let i = 0, s = 1; i < 40; i++) { s = (s * 16807) % 2147483647; seeds.push(s); }
const even = () => 0.5; // luck exactly 1: a normal year every year
const peak = (a, k, from, to) => a.slice(from, to + 1).reduce((m, q) => (q[k] > m[k] ? q : m));
const rows = (a) => a.map((vals) => ({ trial: 1, vals }));

// Formulas by hand
const q = P.rates(420, 10, 600);
ok(near(q.eaten, 350, 1e-9), '420 rabbits, 10 foxes: 70 x 10 x 420/840 = 350 eaten a year');
ok(near(q.born, 1008, 1e-9), '2.4 x 420 = 1008 born a year');
ok(near(q.died, 336 + 1.6 * 420 * 420 / 1200, 1e-9), 'other deaths: 336 + 235.2 from hunger');
ok(near(q.fborn, 8.75, 1e-9) && near(q.fdied, 8, 1e-9), 'foxes: 350/40 = 8.75 born, 0.8 x 10 = 8 die');
ok(P.limit(600) === 1200 && P.limit(300) === 600, 'the limit of the grass is 2 rabbits for each mm of rain');
ok(near(1 * 6 / (P.EAT * 1.5), 0.10, 1e-9), 'one 6 kg fox from 40 rabbits of 1.5 kg: 10% passed on');
ok(P.grass(0, 600) === 100 && P.grass(400, 600) === 70 && P.grass(1200, 600) === 10 && P.grass(1500, 600) === 5, 'grass left: 100% with no rabbits, 70% at 400, 10% at the limit, never below 5%');
// balance point worked out by hand: 420 x 0.8/(70/40 - 0.8) = 353.7; 1.6 x (1 - 353.7/1200) x (353.7 + 420)/70 = 12.47
const b = P.rates(353.684, 12.471, 600);
ok(near(b.born - b.died - b.eaten, 0, 0.1) && near(b.fborn - b.fdied, 0, 0.01), 'nothing changes at 353.7 rabbits and 12.47 foxes');

// No foxes: logistic growth against the exact solution K/(1 + (K/R0 - 1) e^-rt)
const free = P.run(300, 0, even);
for (const y of [1, 2, 4, 8]) ok(near(free[y].R, 1200 / (1 + 3 * Math.exp(-1.6 * y)), 8), 'logistic curve in year ' + y);
ok(free[30].R === 1200, 'without foxes the rabbits stop at 1200');
ok(P.run(300, 0, even, { 15: 300 })[30].R === 600, 'half the rain, half the limit');

// The pattern of every run
let order = true, alive = true, second = true, lag = true, bound = true;
for (const s of seeds) {
  const a = P.run(300, 4, rng(s)), r1 = peak(a, 'R', 0, 8), f1 = peak(a, 'F', 0, 10), r2 = peak(a, 'R', 9, 18), f2 = peak(a, 'F', 11, 21);
  if (!(f1.year > r1.year)) order = false;
  if (!(f2.year > r2.year && r2.R > 3 * Math.min(...a.slice(5, 12).map((x) => x.R)))) second = false;
  if (!(f2.year - r2.year >= 1 && f2.year - r2.year <= 4)) lag = false;
  if (a.some((x) => x.R <= 0 || x.F < 2)) alive = false;
  if (P.run(300, 0, rng(s)).some((x) => x.R > 1300)) bound = false;
}
ok(order, 'the foxes always peak after the rabbits');
ok(second, 'a second wave is visible before year 21');
ok(lag, 'the second fox peak comes 1 to 4 years after the rabbit peak');
ok(alive, '300 rabbits and 4 foxes: both live for 30 years');
ok(bound, 'without foxes the rabbits stay below 1300');
ok(P.run(300, 4, rng(5)).every((x) => x.R > 5 * x.F || x.F === 0), 'always far fewer foxes than rabbits after a normal start');

// What the eye sees: the island never shows more foxes than rabbits when there are more rabbits
ok([0, 4, 12, 20].every((F) => seeds.every((s) => P.run(300, F, rng(s)).every((x) => P.unit(x.R, x.F) === 5))), 'one drawn rabbit is 5 rabbits in every year, for 0, 4, 12 and 20 foxes');
ok([300, 600, 900].every((mm) => [4, 20, 40].every((F) => seeds.every((s) => P.run(300, F, rng(s), { 0: mm }).every((x) => x.R <= x.F || Math.ceil(x.R / P.unit(x.R, x.F)) > x.F)))), 'more rabbits than foxes are drawn whenever it is true, in dry and wet years too');
ok(P.unit(31, 14) === 2 && P.unit(20, 15) === 1 && P.unit(900, 20) === 5, 'the key: 31 rabbits and 14 foxes are drawn as 16 and 14');
// The words match the numbers
const at = (y) => { const s = P.create(300, 4, rng(seeds[0])); for (let i = 0; i < y * 10; i++) P.step(s, 0.1); return P.why(s); };
ok(/a lot of food/.test(at(2)) && /eat many rabbits/.test(at(5)) && /foxes are hungry/.test(at(7)) && /Fewer foxes/.test(at(10)), 'years 2, 5, 7 and 10 show the four parts of a wave');
// Typical highest and lowest numbers in the teacher notes (median of 40 runs)
const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
for (const [F, hi, lo] of [[0, 1270, 300], [4, 890, 120], [12, 530, 210], [20, 780, 110]]) {
  const runs = seeds.map((s) => P.run(300, F, rng(s)).map((x) => x.R));
  ok(near(med(runs.map((a) => Math.max(...a))), hi, 40) && near(med(runs.map((a) => Math.min(...a))), lo, 20), 'typical highest and lowest with ' + F + ' foxes');
}

// Too many foxes, and the actions
ok(seeds.every((s) => { const a = P.run(300, 40, rng(s)); return a[3].R < 20 && a[10].F === 0; }), '40 foxes: the rabbits crash and then the foxes die out');
const taken = P.run(300, 4, rng(seeds[0]), { 6: 'take' });
ok(taken[7].F === 0 && taken[10].R > 1000 && taken[7].change === 'foxes taken away', 'rabbits rise when the foxes are taken away (as in Pech 1992)');
const ill = P.run(300, 4, rng(seeds[0]), { 3: 'sick' }), well = P.run(300, 4, rng(seeds[0]));
ok(near(ill[4].last.sick, 0.7 * 908, 1) && ill[6].F < well[6].F, 'disease takes 7 in 10 rabbits, and the foxes have less food');
ok(ill.every((x, i) => !i || (ill[i - 1].R + x.last.born - x.last.eaten - x.last.died - x.last.sick === x.R && ill[i - 1].F + x.last.fborn + x.last.ship - x.last.fdied === x.F)), 'the numbers of each year add up');

// The page steps in small, uneven pieces: the result must be the same as one long run
const live = P.create(300, 4, rng(seeds[0])); for (let i = 0; i < 1700; i++) P.step(live, i % 2 ? 0.0167 : 0.0199);
ok(live.c.y === 30 && live.c.R === well[30].R && live.c.F === well[30].F, 'same seed, same result at any frame rate, and the clock stops at year 30');

// Challenges are fair for any luck
const share = (f) => seeds.filter(f).length / seeds.length;
ok(share((s) => P.steady(rows(P.run(350, 12, rng(s))))) >= 0.95 && share((s) => P.steady(rows(P.run(500, 12, rng(s))))) >= 0.7, 'challenge 1: a start that follows the hint passes in most runs');
ok(share((s) => P.steady(rows(P.run(300, 4, rng(s))))) === 0, 'challenge 1: the opening settings never pass');
ok(share((s) => P.limits(rows(P.run(300, 0, rng(s), { 12: 300 })))) === 1 && share((s) => P.rescue(rows(P.run(300, 0, rng(s), { 15: 'boat' })))) > 0.7 && share((s) => P.rescue(rows(P.run(300, 0, rng(s), { 10: 'boat' })))) === 0, 'challenges 2 and 3: fair, and not by chance');
// Challenges are strict
ok(P.steady(rows(P.run(350, 12, even))) && !P.steady(rows(P.run(300, 4, rng(seeds[0])))) && !P.steady(rows(P.run(350, 0, even))) && !P.steady(rows(P.run(350, 12, even).slice(0, 15))), 'challenge 1: only a calm start with foxes, for 20 years');
ok(P.limits(rows(P.run(300, 0, rng(7), { 12: 300 }))) && !P.limits(rows(P.run(300, 0, rng(7)))) && !P.limits(rows(P.run(300, 4, rng(7), { 12: 300 }))), 'challenge 2: two limits, without foxes');
ok(P.rescue(rows(P.run(300, 0, even, { 15: 'boat' }))) && !P.rescue(rows(P.run(300, 0, even, { 5: 'boat' }))) && !P.rescue(rows(P.run(300, 0, even, { 15: 'boat', 16: 'boat' }))) && !P.rescue(rows(P.run(300, 4, even, { 15: 'boat' }))), 'challenge 3: one boat at the right time');

// Sample results: the first run in the lab with its opening settings
const yaml = fs.readFileSync(path.join(__dirname, '../data/lab_extras/predator-prey.yaml'), 'utf8');
const sample = [...yaml.matchAll(/^ {4}- \["(\d+)", "(\d+)", "(\d+)", "(\d+)"\]/gm)].map((m) => m.slice(1).map(Number));
ok(sample.length === 12, '12 sample rows');
for (const [y, R, F, g] of sample) ok(well[y].R === R && well[y].F === F && well[y].grass === g, 'sample row of year ' + y + ' is what the lab gives: ' + JSON.stringify(well[y]));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
