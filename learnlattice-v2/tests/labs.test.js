// Checks the science in the virtual-lab models against hand calculations.
// Run: node tests/labs.test.js
const path = require('path');
const RR = require(path.join(__dirname, '../static/js/labs/reaction-rates.js'));
const NE = require(path.join(__dirname, '../static/js/labs/neutralisation.js'));
const CM = require(path.join(__dirname, '../static/js/labs/conservation-of-mass.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;
function run(k, t) { let x = 0; for (let s = 0; s < t; s += 0.02) x = RR.advance(x, k, 0.02); return x; }

// Reaction rates
ok(near(RR.vmax(), 0.050 / 24.31 * 24000, 1e-9), 'vmax = n(Mg) x 24 dm3/mol');
ok(near(RR.vmax(), 49.4, 0.1), 'vmax about 49 cm3');
for (const c of [0.5, 1.0, 1.5, 2.0]) ok(RR.acidInExcess({ conc: c }), 'acid in excess at ' + c);
const k20 = RR.k({ conc: 1, temp: 20, form: 'ribbon' }), k30 = RR.k({ conc: 1, temp: 30, form: 'ribbon' });
ok(near(k30 / k20, 2, 1e-9), 'rate doubles per 10 degC');
ok(near(RR.k({ conc: 2, temp: 20, form: 'ribbon' }) / k20, 2, 1e-9), 'rate proportional to concentration');
ok(RR.k({ conc: 1, temp: 20, form: 'powder' }) > k20, 'powder faster than ribbon');
ok(near(RR.advance(0, k20, 10), 1 - Math.exp(-k20 * 10), 1e-12), 'first-order extent');
ok(near(run(k20, 600), 1, 1e-3), 'reaction completes by 600 s at 20 degC');
ok(RR.reading(run(k20, 30)) < RR.reading(run(k30, 30)), 'hotter collects more gas in 30 s');
ok(Number.isInteger(RR.reading(0.37)), 'syringe read to 1 cm3');

// Neutralisation: 25.0 cm3 HCl, 0.10 mol/dm3 NaOH
ok(near(NE.pH(0.10, 0), 1.00, 0.005), 'pH of 0.10 HCl = 1.00');
ok(near(NE.pH(0.20, 0), 0.70, 0.005), 'pH of 0.20 HCl = 0.70');
ok(near(NE.pH(0.10, 5), -Math.log10(2.0e-3 / 0.030), 1e-6), 'pH after 5 cm3 = 1.18');
ok(near(NE.pH(0.10, 25), 7.00, 0.01), 'equivalence at 25.00 cm3 is pH 7');
ok(near(NE.pH(0.20, 50), 7.00, 0.01), 'equivalence at 50.00 cm3 for 0.20 acid');
ok(near(NE.pH(0.10, 30), 14 + Math.log10(0.5e-3 / 0.055), 1e-6), 'pH after 30 cm3 = 11.96');
let prev = -1, mono = true; for (let v = 0; v <= 50; v += 0.05) { const p = NE.pH(0.10, v); if (p < prev) mono = false; prev = p; }
ok(mono, 'pH never falls as alkali is added');
ok(NE.colour('phenolphthalein', 7)[1] === 'colourless' && NE.colour('phenolphthalein', 10)[1] === 'pink', 'phenolphthalein colourless to pink');
ok(NE.colour('litmus', 2)[1] === 'red' && NE.colour('litmus', 12)[1] === 'blue', 'litmus red in acid, blue in alkali');
ok(NE.colour('universal', 7)[1] === 'green' && NE.colour('universal', 1)[1] === 'red', 'universal: green at 7, red at 1');
for (const ind of Object.keys(NE.INDICATORS)) for (let p = 0; p <= 14; p += 0.5) ok(/^#|^rgb\(/.test(NE.colour(ind, p)[0]), ind + ' colour at ' + p);

// Conservation of mass
const co2 = 2.00 / 84.01 * 44.01;
ok(near(-CM.R.fizz.delta.open, co2, 0.002), 'CO2 lost = 1.05 g');
ok(CM.R.fizz.delta.sealed === 0 && CM.R.precip.delta.open === 0 && CM.R.precip.delta.sealed === 0, 'closed systems and precipitation: no change');
const mgo = 0.24 / 24.31 * 40.30;
ok(near(CM.R.burn.delta.open, mgo - 0.24, 0.002), 'Mg gains 0.16 g of oxygen');
ok(CM.R.burn.delta.sealed < CM.R.burn.delta.open && CM.R.burn.delta.sealed > 0, 'smoke loss gives a smaller gain');
ok(near(CM.reading('fizz', 'open', 1), 164.40 - 1.05, 0.006), 'balance reads to 0.01 g');
ok(CM.reading('precip', 'open', 0.5) === CM.R.precip.start, 'precipitation mass constant');

console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
