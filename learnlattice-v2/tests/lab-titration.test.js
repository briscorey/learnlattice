// Checks the titration lab against hand calculations and published values.
// Run: node tests/lab-titration.test.js
const fs = require('fs'), path = require('path');
const T = require(path.join(__dirname, '../static/js/labs/titration.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
// the same random numbers as the lab engine
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
// a careful student: fast until 1 cm3 before the end point, then single drops, waiting for the flask to mix each time
function titrate(p, r, run) {
  let s = T.fresh(r, run || 1); const v = T.veq(T.conc(p));
  s.tap = 90; while (s.vb < v - 1) s = T.step(s, 0.02, p);
  s.tap = 0;
  for (let i = 0; i < 60; i++) { while (s.flash > 0.15) s = T.step(s, 0.02, p); if (T.readings(s, p).titre != null) break; s = T.copy(s); T.add(s, T.DROP); }
  return s;
}
const hcl = c => ({ acid: 'hcl', conc: c }), eth = c => ({ acid: 'eth', conc: c });

// moles: V = c(acid) x 25.0 / 0.100
ok(near(T.veq(0.100), 25.0, 1e-9), '0.100 mol/dm3 needs 25.0 cm3');
ok(near(T.veq(0.040), 10.0, 1e-9) && near(T.veq(0.120), 30.0, 1e-9), '0.040 needs 10.0 cm3, 0.120 needs 30.0 cm3');
ok(near(T.conc({ acid: 'cider', conc: 0.1 }), 0.086, 1e-12) && near(T.veq(0.086), 21.5, 1e-9), 'cider vinegar needs 21.5 cm3');
ok(near(T.veq(T.conc({ acid: 'wine' })), 25.5, 1e-9), 'white wine vinegar needs 25.5 cm3');

// pH, by hand
ok(near(T.pH(true, 0.1, 25, 0), 1.00, 0.005), 'pH of 0.100 HCl is 1.00');
ok(near(T.pH(false, 0.1, 25, 0), 2.88, 0.01), 'pH of 0.100 ethanoic acid is 2.88');
ok(near(T.pH(false, 0.1, 25, 12.5), 4.757, 0.005), 'half neutralised: pH = pKa = 4.76');
ok(near(T.pH(true, 0.1, 25, 25), 7.00, 0.01), 'HCl end point is pH 7');
ok(near(T.pH(false, 0.1, 25, 25), 7 + (4.757 + Math.log10(0.05)) / 2, 0.01), 'ethanoic acid end point is pH 8.73, inside the phenolphthalein range');
ok(near(T.pH(true, 0.1, 25, 25.5), 14 + Math.log10(0.1 * 0.5 / 50.5), 0.005), '0.50 cm3 too much: pH 11.0');
ok(T.pH(true, 0.1, 25, 24.95) < 8.2 && T.pH(true, 0.1, 25, 25.05) > 8.2, 'one drop either side of 25.00 cm3 crosses pH 8.2');

// the tap
ok(T.flow(0) === 0 && near(T.flow(90), 1, 1e-9), 'closed: nothing; fully open: 1 cm3/s');
let up = true; for (let a = 5; a <= 90; a += 5) if (T.flow(a) <= T.flow(a - 5)) up = false; ok(up, 'more open, more flow');
let s = T.fresh(rng(9), 1), p = hcl(0.1); s.tap = 10; for (let i = 0; i < 500; i++) s = T.step(s, 0.02, p);
ok(near(s.vb, s.drops * 0.05, 1e-9) && near(s.vb + s.acc, 10 * T.flow(10), 1e-6), 'slow flow falls as whole drops of 0.05 cm3');
s = T.fresh(rng(9), 1); s.tap = 90; for (let i = 0; i < 5000; i++) s = T.step(s, 0.02, p);
ok(near(s.start + s.vb, 50, 1e-9) && T.readings(s, p).end === 50, 'the burette stops at 50.00 cm3');

// colours and what can be recorded
s = T.fresh(rng(4), 1); s.va = 25; s.vb = 24.9; ok(T.colour(s, p) === 'colourless' && T.readings(s, p).titre === null, 'no titre while acid is left');
s.flash = 1; ok(T.colour(s, p) === 'pink flash', 'a fresh drop makes a pink flash');
s.flash = 0; s.vb = 25.05; ok(T.colour(s, p) === 'pale pink', 'one drop too many is pale pink');
s.tap = 5; ok(T.readings(s, p).titre === null, 'no titre while the tap is open'); s.tap = 0;
s.vb = 25.5; ok(T.colour(s, p) === 'bright pink', '0.50 cm3 too many is bright pink');

// every careful titre is honest: within 0.15 cm3 of the true value, and read to 0.05 cm3
let worst = 0, agree = 0, same = 0; const SEEDS = 200;
for (let k = 1; k <= SEEDS; k++) for (const q of [hcl(0.1), eth(0.06), { acid: 'cider', conc: 0.1 }]) {
  const r = rng(k * 16807), a = T.readings(titrate(q, r, 1), q), b = T.readings(titrate(q, r, 2), q);
  worst = Math.max(worst, Math.abs(a.titre - T.veq(T.conc(q)))); if (Math.abs(a.titre - b.titre) < 0.1001) agree++; if (a.titre === b.titre) same++;
  if (a.col !== 'pale pink' || !near(a.end * 20, Math.round(a.end * 20), 1e-6)) fail++;
}
ok(worst < 0.1501, 'worst careful titre is within 0.15 cm3: ' + worst.toFixed(3));
ok(agree / (SEEDS * 3) > 0.9 && same / (SEEDS * 3) < 0.7, 'careful pairs usually agree, but not always exactly');

// labels: 5.2 g and 6.1 g of ethanoic acid in 100 cm3
ok(near(T.ACIDS.cider.bottle * 60.05 / 10, 5.16, 0.01) && near(T.ACIDS.wine.bottle * 60.05 / 10, 6.13, 0.01), 'cider 5.2 g, white wine 6.1 g per 100 cm3');

// challenges cannot be solved by pressing buttons
const H = 'Hydrochloric acid', C = 'Cider vinegar';
const row = (name, conc, run, titre, over, col) => ({ vals: { name, conc, run, titre, over: over == null ? 0.02 : over, col: col || 'pale pink' } });
const twice = [row(H, 0.1, 1, 25.05), row(H, 0.1, 1, 25.1)]; twice.forEach(r => { r.trial = 1; });
ok(T.pair(twice) < 0, 'challenge 1: one titration recorded twice does not count');
const reset = [row(H, 0.1, 1, 25.05), row(H, 0.1, 1, 25.1)]; reset.forEach((r, i) => { r.trial = i + 1; });
ok(T.pair(reset) === 1, 'challenge 1: two titrations with Reset between them count');
ok(!T.matched([row(C, '?', 1, 21.5), row(C, '?', 1, 21.55), row(H, 0.086, 1, 21.5)]), 'challenge 3: the vinegar needs two titrations as well');
{ // a rough run that was not recorded, then Reset
  const q = hcl(0.11), r = rng(5); let a = T.fresh(r, 1); ok(T.readings(a, q).cold, 'a new concentration is a first try');
  T.add(a, 28.5); T.mark(a, q); ok(T.readings(a, q).cold, 'the first try stays a first try');
  const b = T.fresh(r, 1), v = T.readings(b, q); ok(!v.cold, 'after a rough run and Reset it is not a first try');
  const last = row(H, 0.11, 1, 27.5, 0.02); last.vals.cold = v.cold;
  ok(!T.firstTime([row(H, 0.1, 1, 25), row(H, 0.06, 1, 15), last]), 'challenge 2: not after a hidden rough run');
}
{ // the words on the bench
  const q = hcl(0.08), b = T.fresh(rng(2), 1), all = [T.say(b, q)];
  b.tap = 10; all.push(T.say(b, q)); b.tap = 0; b.vb = 5; all.push(T.say(b, q)); b.flash = 1; all.push(T.say(b, q)); b.flash = 0; b.va = 25; b.vb = 20.05; all.push(T.say(b, q)); all.push(T.say(b, q, { rows: [{ vals: T.readings(b, q) }] })); b.vb = 21; all.push(T.say(b, q)); b.vb = 50; all.push(T.say(b, q));
  ok(new Set(all).size === 8 && all.every(t => t.length < 46), 'eight different short messages that fit on the bench: ' + all.join(' | '));
}
ok(T.pair([row(H, 0.1, 1, 25.0), row(H, 0.1, 2, 25.1)]) === 1, 'challenge 1: 0.10 apart is concordant');
ok(T.pair([row(H, 0.1, 1, 25.0), row(H, 0.1, 2, 25.15)]) < 0 && T.pair([row(H, 0.1, 1, 25.6, 0.6, 'bright pink'), row(H, 0.1, 2, 25.6, 0.6, 'bright pink')]) < 0 && T.pair([row(H, 0.1, 1, 25), row(C, '?', 1, 25)]) < 0, 'challenge 1: not for 0.15 apart, bright pink or different acids');
ok(T.firstTime([row(H, 0.1, 1, 25.3), row(H, 0.06, 1, 15), row(H, 0.08, 1, 20.05, 0.04)]), 'challenge 2: a new concentration, first run, first drop');
ok(!T.firstTime([row(H, 0.1, 1, 25.3), row(H, 0.06, 1, 15), row(H, 0.08, 1, 20.1, 0.09)]) && !T.firstTime([row(H, 0.1, 1, 25), row(H, 0.08, 1, 20, 0.01)]) && !T.firstTime([row(H, 0.1, 1, 25, 0.2), row(H, 0.06, 1, 15, 0.2), row(H, 0.08, 2, 20, 0.01)]), 'challenge 2: not with two drops, one other concentration or a second run');
ok(T.matched([row(C, '?', 1, 21.5), row(C, '?', 2, 21.55), row('Ethanoic acid', 0.086, 1, 21.5)]), 'challenge 3: vinegar twice, then the matching acid');
ok(!T.matched([row(C, '?', 1, 21.5), row(C, '?', 2, 21.55), row('Ethanoic acid', 0.09, 1, 22.5)]) && !T.matched([row('Ethanoic acid', 0.086, 1, 21.5), row(C, '?', 1, 21.5), row(C, '?', 2, 21.5)]), 'challenge 3: not with the wrong acid or in the wrong order');

// the sample results on the page are real runs of this model (seed of each run on the left)
const SAMPLE = [[3, hcl(0.04)], [8, hcl(0.06)], [21, hcl(0.08)], [40, hcl(0.1)], [5, hcl(0.12)], [33, eth(0.1)]];
const made = SAMPLE.map(([k, q]) => { const v = T.readings(titrate(q, rng(k * 16807 + 77)), q); return [v.name, q.conc.toFixed(3), v.start.toFixed(2), v.end.toFixed(2), v.titre.toFixed(2)]; });
if (process.argv[2] === '--rows') console.log(made.map(r => '    - ' + JSON.stringify(r).replace(/,/g, ', ')).join('\n'));
const file = path.join(__dirname, '../data/lab_extras/titration.yaml');
if (fs.existsSync(file)) { const y = fs.readFileSync(file, 'utf8'); made.forEach(r => ok(y.includes(JSON.stringify(r).replace(/,/g, ', ')), 'sample row ' + r.join(' '))); } else ok(false, 'sample file is missing');

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
