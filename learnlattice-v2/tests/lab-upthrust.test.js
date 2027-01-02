// Checks the upthrust lab against hand calculations and published densities.
// Run: node tests/lab-upthrust.test.js
const fs = require('fs'), path = require('path');
const U = require(path.join(__dirname, '../static/js/labs/upthrust.js'));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL', msg); } }
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// Densities: CRC / published values at about 20 degC, in g/cm3
ok(near(U.LIQ.water.rho, 0.998, 0.005), 'fresh water 0.998');
ok(near(U.LIQ.salt.rho, 1.1478, 0.005), 'salt water, 20% by mass, 1.1478');
ok(near(U.LIQ.oil.rho, 0.919, 0.005), 'sunflower oil 0.919');
ok(near(U.OBJ.metal.rho, 2.70, 0.01) && near(U.OBJ.crown.rho, 8.5, 0.2) && near(U.OBJ.stone.rho, 2.65, 0.1) && near(U.OBJ.wood.rho, 0.75, 0.1), 'aluminium, brass, granite, oak');

// Weights by hand: mass (kg) x 9.8
ok(near(U.weight('metal'), 0.540 * 9.8, 1e-9), 'aluminium block 540 g weighs 5.292 N');
ok(near(U.weight('wood'), 1.47, 1e-9), 'oak block 150 g weighs 1.47 N');
ok(near(U.weight('crown'), 4.998, 1e-9), 'crown 510 g weighs 4.998 N');
ok(near(U.weight('stone'), 0.318 * 9.8, 1e-9), 'stone 318 g weighs 3.116 N');

// Archimedes by hand
ok(near(U.upthrust(200, 'water'), 1.96, 1e-9), '200 cm3 of water weighs 1.96 N');
ok(near(U.upthrust(200, 'salt'), 2.254, 1e-9), '200 cm3 of salt water weighs 2.254 N');
ok(near(U.upthrust(60, 'oil'), 0.54096, 1e-9), '60 cm3 of oil weighs 0.541 N');
ok(near(U.upthrust(120, 'water'), 2 * U.upthrust(60, 'water'), 1e-12), 'double the volume, double the upthrust');

// Volume under the liquid
for (const o of Object.keys(U.OBJ)) {
  ok(U.under(o, -1) === 0 && U.under(o, 0) === 0, o + ': nothing under at the surface');
  ok(near(U.under(o, 5), U.OBJ[o].V, 1e-9) && near(U.under(o, 8), U.OBJ[o].V, 1e-9), o + ': all under at 5 cm and deeper');
  let up = true; for (let i = 0; i < 5; i += 0.05) if (U.under(o, i + 0.05) < U.under(o, i)) up = false;
  ok(up, o + ': the volume never falls on the way down');
}
ok(near(U.under('metal', 2), 80, 1e-9), 'block: 40 cm3 for each cm');
ok(near(U.under('stone', 2.5), 60, 1e-9), 'half of an ellipsoid at half its height');
ok(near(4 / 3 * Math.PI * 4 * 2.5 * 2.865, 120, 0.1), 'an ellipsoid 8 x 5 x 5.73 cm has 120 cm3');

// Floating: density ratio, and the upthrust equals the weight
ok(near(U.floatDepth('wood', 'water'), 3.75, 1e-9), 'oak floats with 3.75 of 5 cm under in water');
ok(U.floatDepth('metal', 'salt') === null && U.floatDepth('crown', 'salt') === null && U.floatDepth('stone', 'salt') === null, 'the others sink');
for (const l of Object.keys(U.LIQ)) {
  const q = U.solve('wood', l, 8, 0);
  ok(q.floats && near(U.upthrust(q.V, l), 1.47, 1e-6), 'floating in ' + l + ': upthrust = weight');
  ok(U.read('wood', l, 8, 0).F === 0 && U.read('wood', l, 8, 0).m === 150, 'floating in ' + l + ': meter 0, pushes out its own mass');
}
ok(U.read('wood', 'oil', 8, 0).V - U.read('wood', 'salt', 8, 0).V >= 30 && U.read('wood', 'water', 8, 0).V - U.read('wood', 'salt', 8, 0).V < 30 && U.read('wood', 'oil', 8, 0).V - U.read('wood', 'water', 8, 0).V < 30, 'challenge 2 needs oil and salt water');

// Deeper does not change the upthrust, even with the largest friction in the meter
for (const o of ['metal', 'stone', 'crown']) for (const l of Object.keys(U.LIQ)) for (const e of [-0.006, 0, 0.006])
  ok(near(U.read(o, l, 5, 0, e).U, U.read(o, l, 8, 0, -e).U, 0.051), o + ' in ' + l + ': same upthrust at 5 and 8 cm');

// Lifting: the level drops and no liquid is lost
const q = U.solve('metal', 'water', 2, 200);
ok(near(q.drop, (200 - q.V) / 130, 1e-9) && near(q.i + q.drop, 2, 1e-6), 'lifted block: level and depth agree');
ok(q.vmax === 200 && U.read('metal', 'water', 2, 200).notFull && !U.read('metal', 'water', 6, 200).notFull, 'the can needs a refill after lifting');
ok(near(U.solve('metal', 'water', -1, 200).drop, 200 / 130, 1e-6), 'lifted out: the level is 1.54 cm lower');

// Challenge 3: the crown matches 60 cm3 of the block in every liquid, and only brass fits
for (const l of Object.keys(U.LIQ)) for (const e of [-0.006, 0.006]) {
  const c = U.read('crown', l, 7, 0, e), b = U.read('metal', l, 1.5, 0, -e);
  ok(b.V === 60 && Math.abs(c.U - b.U) < 0.051, 'crown and 60 cm3 of block match in ' + l);
  const rho = c.W / c.U * U.LIQ[l].rho;
  const best = [['aluminium', 2.7], ['brass', 8.5], ['silver', 10.5], ['lead', 11.3], ['gold', 19.3]].sort((x, y) => Math.abs(x[1] - rho) - Math.abs(y[1] - rho))[0][0];
  ok(best === 'brass', 'weight and upthrust in ' + l + ' say brass, got ' + rho.toFixed(1));
}

// The sample rows in data/lab_extras are what the lab shows
const text = fs.readFileSync(path.join(__dirname, '../data/lab_extras/upthrust.yaml'), 'utf8');
const rows = text.split('\n').filter(l => /^\s+- \["/.test(l)).map(l => JSON.parse(l.trim().slice(2)));
ok(rows.length >= 5, 'five or more sample rows');
for (const r of rows) {
  const l = Object.keys(U.LIQ).find(k => U.LIQ[k].label === r[1]), o = Object.keys(U.OBJ).find(k => U.OBJ[k].label === r[0]), m = U.read(o, l, +r[2] / 40, 0, 0, 0.5);
  ok(m.V === +r[2] && m.F === +r[3] && m.U === +r[4] && Math.abs(m.m - +r[5]) <= 1, 'sample row ' + r.join(', ') + ' / ' + JSON.stringify(m));
}
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
