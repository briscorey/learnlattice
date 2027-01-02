// Checks the outbreak lab: meetings, R0, final size against the SIR equation, herd protection, and the sample results.
// Run: node tests/lab-outbreak.test.js   (about half a minute: it plays several hundred outbreaks)
const fs = require('fs'), path = require('path');
const O = require(path.join(__dirname, '../static/js/labs/outbreak.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
// the same random numbers as the engine
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function from(seed) { const r = rng(seed); for (let i = 0; i < 4; i++) r(); return r; }
const many = (n, share, spread, fewer, salt) => Array.from({ length: n }, (_, i) => O.run(share, spread, fewer, from(7919 * (i + 1) + salt)));

// theory, against values worked out by hand or printed in textbooks
ok(near(O.finalShare(2), 0.797, 0.001), 'SIR final size for R0 = 2 is 0.797');
ok(near(O.finalShare(1.5), 0.583, 0.001), 'SIR final size for R0 = 1.5 is 0.583');
ok(O.finalShare(0.9) === 0, 'no large outbreak below R = 1');
ok(near(O.threshold(2.5), 0.6 / 0.9, 1e-9) && near(O.threshold(1.5), 0.37, 0.001) && near(O.threshold(3.75), 0.815, 0.001), 'vaccinated share needed: 37%, 67%, 81%');
for (const k of ['low', 'mid', 'high']) ok(near(O.R0[k], 15 * O.P[k], 1e-9), 'R0 = 15 meetings x chance, ' + k);

// the town
const t0 = O.town(40, from(5)), count = a => a.reduce((x, y) => x + y, 0);
ok(count(t0.vac) === 80 && count(t0.prot) === 72, '40% vaccinated = 80 people, 9 in 10 of them (72) protected');
ok(t0.st[O.N] === 1 && count(t0.st) === 1, 'only the first case is ill at the start');
O.vaccinate(t0, 90); ok(count(t0.vac) === 180 && count(t0.prot) === 162, '90% vaccinated = 180 people, 162 protected');

// what an ill person does in 5 days
const meets = fewer => mean(Array.from({ length: 400 }, (_, i) => { const s = O.town(0, from(104729 * (i + 1) % 2147483647)); while (s.active) O.tick(s, 0, fewer); return s.meets; }));
const usual = meets(false), few = meets(true);
ok(near(usual, 15, 0.6), 'about 15 close meetings in 5 days: ' + usual.toFixed(1));
ok(few / usual > 0.45 && few / usual < 0.6, 'fewer meetings: about half: ' + (few / usual).toFixed(2));
for (const k of ['low', 'mid', 'high']) {
  const r0 = mean(Array.from({ length: 500 }, (_, i) => O.run(0, k, false, from(15485 * (i + 1) + 3), true).first));
  ok(near(r0, O.R0[k], 0.1 * O.R0[k]), 'the first case passes the ' + k + ' bug to ' + r0.toFixed(2) + ' people, R0 = ' + O.R0[k]);
}

// whole outbreaks: big ones against the SIR equation (people who live near each other meet again, so a little lower)
const res = {};
for (const v of [0, 20, 40, 60, 80, 90]) res[v] = many(60, v, 'mid', false, v);
for (const [v, k] of [[0, 'mid'], [20, 'mid'], [0, 'high'], [40, 'high']]) {
  const runs = k === 'mid' ? res[v] : many(60, v, k, false, 11 + v), open = 1 - 0.9 * v / 100;
  const th = O.finalShare(O.R0[k] * open) * open * 200, big = mean(runs.map(s => s.total).filter(n => n >= 20));
  ok(big < th * 1.05 && big > th * 0.85, `${k} at ${v}%: big outbreaks reach ${big.toFixed(0)}, SIR ${th.toFixed(0)}`);
}
ok(res[20].every(s => s.total === s.had && s.ill === 0 && s.total === Array.from(s.st).slice(0, 200).filter(k => k === 2).length), 'people on the bench = numbers in the table');
const T = v => mean(res[v].map(s => s.total)), U = v => mean(res[v].map(s => O.unvacPc(s, v)));
ok(T(0) > T(20) && T(20) > T(40) && T(40) > T(60) && T(60) > T(80), 'more vaccinated people, fewer ill');
ok(T(0) > 120 && T(80) < 6, 'steep fall, then low');
ok(U(0) > 60 && U(80) < 10 && U(90) < 10, 'people without the vaccine are protected above the threshold');
const died = res[0].filter(s => s.total < 20).length / 60;
ok(died > 0.01 && died < 0.25, 'a few outbreaks end early by chance (theory 11%): ' + died.toFixed(2));
const hi = many(60, 70, 'high', false, 1).map(s => O.unvacPc(s, 70)), hf = many(60, 70, 'high', true, 1).map(s => O.unvacPc(s, 70));
ok(mean(hi) > 10 && mean(hf) < 10, 'challenge 3: 70% is not enough for the high bug, 70% with fewer meetings is');
const pu = mean(res[0].map(s => s.peak)), pf = mean(many(60, 0, 'mid', true, 2).map(s => s.peak));
ok(pu > 45 && pf < 30, `challenge 1: peak ${pu.toFixed(0)} with usual, ${pf.toFixed(0)} with fewer meetings`);
ok([0, 20, 40].every(v => res[v].every(s => !s.active)), 'every run ends within 95 days');
// chain: starts with the first case, each link is a person who was ill when they passed it on
const c = O.chain(res[0].find(s => s.total > 100)), s1 = res[0].find(s => s.total > 100);
ok(c[0] === O.N && c.slice(1).every((w, i) => s1.by[w] === c[i] && s1.at[w] - s1.at[c[i]] <= 5.001 && s1.at[w] >= s1.at[c[i]]), 'the chain is a real chain');

// challenges need evidence
const row = (share, spread, mix, un, peak) => ({ vals: { share, spread, mix, un, peak } }), x3 = r => [r, r, r];
ok(!O.TESTS[0]([row(0, 'medium', 'fewer', 20, 15)]) && O.TESTS[0]([row(0, 'medium', 'fewer', 20, 15), row(0, 'medium', 'usual', 80, 70)]), 'challenge 1 needs both runs');
ok(!O.TESTS[0]([row(40, 'medium', 'fewer', 20, 15), row(40, 'medium', 'usual', 80, 70)]), 'challenge 1 is without vaccine');
const at = (share, list) => list.map(total => ({ vals: { share, spread: 'medium', mix: 'usual', total } }));
ok(O.TESTS[1](at(70, [0, 3, 19, 1, 0]).concat(at(60, [0, 20]))), 'challenge 2: five small runs, and a big one at 10% less');
ok(!O.TESTS[1](at(70, [0, 3, 1, 0]).concat(at(60, [30]))), 'challenge 2: four runs are not enough');
ok(!O.TESTS[1](at(70, [0, 3, 1, 0, 0, 20]).concat(at(60, [30]))), 'challenge 2: one big run rules a share out');
ok(!O.TESTS[1](at(70, [0, 3, 1, 0, 0]).concat(at(60, [19, 2]))), 'challenge 2: the step below must be shown to fail');
// challenge 2 is fair for any seed: groups move the van up in steps of 10% and do five runs at each share
const found = [];
for (let g = 0; g < 60; g++) { let list = []; for (let v = 20; v <= 90 && !O.TESTS[1](list); v += 10) { const runs = many(5, v, 'mid', false, 100003 * (g + 1) + v).map(s => s.total); list = list.concat(at(v, runs)); if (O.TESTS[1](list)) found.push(v); } }
ok(found.filter(v => v >= 60 && v <= 80).length >= 0.85 * 60, 'challenge 2: most groups land on 60 to 80%: ' + [30, 40, 50, 60, 70, 80, 90].map(v => v + ':' + found.filter(q => q === v).length).join(' '));
ok(!O.TESTS[2](x3(row(70, 'high', 'fewer', 1, 1))) && O.TESTS[2](x3(row(70, 'high', 'fewer', 1, 1)).concat(x3(row(70, 'high', 'usual', 30, 9)))), 'challenge 3 needs the comparison');

// the sample results are real runs in this order, from one seed (chosen because its means are near the true means)
let seed = 4065;
const yaml = fs.readFileSync(path.join(__dirname, '../data/lab_extras/outbreak.yaml'), 'utf8');
const rows = yaml.match(/^ {4}- \["\d.*$/gm).map(l => JSON.parse(l.trim().slice(2)).map(Number));
ok(rows.length >= 5, 'sample rows');
for (const r of rows) {
  const runs = [0, 1, 2].map(() => { seed = seed * 16807 % 2147483647; return O.run(r[0], 'mid', false, from(seed)); });
  ok(runs.every((s, i) => s.total === r[i + 1]) && Math.round(mean(runs.map(s => s.total))) === r[4] && Math.round(mean(runs.map(s => O.unvacPc(s, r[0])))) === r[5], 'sample row ' + r[0] + '%: ' + runs.map(s => s.total) + ' ' + mean(runs.map(s => O.unvacPc(s, r[0]))).toFixed(1));
}
console.log(`outbreak: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
