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


// ---- Batch 2 ----
const SM = require(path.join(__dirname, '../static/js/labs/separating-mixtures.js'));
const WF = require(path.join(__dirname, '../static/js/labs/water-filter.js'));
const PE = require(path.join(__dirname, '../static/js/labs/pendulum.js'));
const SP = require(path.join(__dirname, '../static/js/labs/spring.js'));
const all = { magnet: true, water: true, filtered: true };
for (const stir of ['short', 'long']) for (const rinse of ['no', 'yes']) for (const wet of [false, true]) {
  const r = SM.compute(Object.assign({ magnetWet: wet }, all), { stir, rinse, evap: 'dry' });
  ok(near(r.iron + r.sand + r.filtrateSalt, 20, 0.011), `mass conserved before evaporating (${stir}, ${rinse}, wet ${wet})`);
}
const best = SM.compute(Object.assign({ evaporated: true }, all), { stir: 'long', rinse: 'yes', evap: 'crystals' });
const worst = SM.compute(Object.assign({ evaporated: true }, all), { stir: 'short', rinse: 'no', evap: 'dry' });
ok(best.salt > worst.salt, 'better method recovers more salt');
ok(near(best.salt, 5 * 0.99 * 0.99, 0.01), 'best salt = 4.90 g');
ok(worst.sand > 10, 'impure sand weighs more than 10 g');
const noMag = SM.compute({ water: true, filtered: true }, { stir: 'long', rinse: 'yes', evap: 'dry' });
ok(noMag.iron == null && noMag.sand > 14.9, 'without a magnet the iron stays in the sand');
const wet = SM.compute({ water: true, magnet: true, magnetWet: true }, { stir: 'long', rinse: 'no', evap: 'dry' });
ok(near(wet.iron, 4.90, 0.001), 'magnet after water collects 4.50 g iron + 0.40 g sand');

const d = (pre, l1, l2, l3) => WF.design({ pre, l1, l2, l3 });
ok(near(d('none', 'none', 'none', 'none').ntu, 400, 0.01), 'no filter: 400 NTU');
ok(d('none', 'fine', 'coarse', 'gravel').time > 2 * d('none', 'gravel', 'coarse', 'fine').time, 'fine sand on top clogs: much slower');
ok(near(d('none', 'fine', 'coarse', 'gravel').ntu, d('none', 'gravel', 'coarse', 'fine').ntu, 0.01), 'same layers remove the same dirt in any order');
ok(d('alum', 'gravel', 'fine', 'charcoal').ntu < d('settle', 'gravel', 'fine', 'charcoal').ntu && d('settle', 'gravel', 'fine', 'charcoal').ntu < d('none', 'gravel', 'fine', 'charcoal').ntu, 'alum < settle < none');
ok(d('alum', 'gravel', 'fine', 'charcoal').ntu < 5, 'best design reaches below 5 NTU');
ok(d('none', 'gravel', 'coarse', 'fine').ntu > 5, 'sand alone leaves the water cloudy');

ok(near(PE.period(100, 10), 2 * Math.PI * Math.sqrt(1 / 9.81) * (1 + Math.pow(Math.PI / 18, 2) / 16), 1e-12), 'period formula');
ok(near(PE.period(100, 10) / PE.period(25, 10), 2, 1e-9), 'four times the length, twice the period');
ok(PE.period(50, 40) > PE.period(50, 10) && PE.period(50, 40) / PE.period(50, 10) < 1.03, 'angle has a small effect');
ok(near(PE.period(25, 10), 1.00, 0.01), 'about 1.0 s at 25 cm');

const F = n => n * 0.1 * 9.8;
ok(near(SP.extension('A', F(2), F(2)) / SP.extension('A', F(1), F(1)), 2, 1e-9), 'Hooke: double the force, double the extension');
ok(near(SP.extension('A', F(3), F(3)), 14.7, 1e-9), 'Spring A: 2.94 N gives 14.7 cm');
ok(SP.extension('A', F(6), F(6)) > 2 * SP.extension('A', F(3), F(3)), 'past the limit it stretches more');
ok(SP.extension('A', 0, F(5)) === 0, 'within the elastic limit it returns to its length');
ok(SP.extension('A', 0, F(8)) > 0, 'past the elastic limit it stays stretched');
ok(SP.extension('B', F(5), F(5)) < SP.extension('A', F(5), F(5)), 'Spring B is stiffer');

// ---- Batch 3 ----
const CH = require(path.join(__dirname, '../static/js/labs/chromatography.js'));
const HC = require(path.join(__dirname, '../static/js/labs/heating-curve.js'));
const PH = require(path.join(__dirname, '../static/js/labs/photosynthesis.js'));
const CI = require(path.join(__dirname, '../static/js/labs/circuits.js'));
const f = CH.front(400, 'water');
ok(f > 7.9 && f <= 8, 'solvent front reaches about 8 cm');
for (const solv of ['water', 'ethanol']) {
  const B = CH.spots('B', solv, f).map(x => x.rf).join(), Mn = CH.spots('M', solv, f).map(x => x.rf).join(), A = CH.spots('A', solv, f).map(x => x.rf).join();
  ok(B === Mn && A !== Mn, 'mystery note matches pen B only (' + solv + ')');
}
ok(CH.spots('P', 'water', f)[0].dist === 0 && CH.spots('P', 'ethanol', f)[0].dist > 0, 'permanent marker moves only in ethanol');
for (const d of Object.values(CH.DYES)) for (const v of Object.values(d.rf)) ok(v >= 0 && v < 1, 'Rf between 0 and 1');

function heat(sub, power, until) { let s = { t: 0, T: -20, melted: 0, boiled: 0 }, log = []; while (s.t < until) { s = HC.step(s, 0.5, { sub, power }); log.push(s); } return log; }
const H = heat('pure', '200', 2000);
const melt = H.filter(x => x.melted > 1 && x.melted < 99), boil = H.filter(x => x.boiled > 1);
ok(melt.length > 100 && melt.every(x => Math.abs(x.T) < 1e-9), 'flat at 0 degC while melting');
ok(boil.length > 100 && boil.every(x => Math.abs(x.T - 100) < 1e-9), 'flat at 100 degC while boiling');
const iceE = 100 * 2.1 * 20 + 100 * 334;
const tMelt = H.find(x => x.melted >= 99.99).t;
ok(tMelt > iceE / 130 && tMelt < iceE / 110, 'melting time matches the energy needed');
const Hs = heat('salt', '200', 2000);
ok(Hs.filter(x => x.melted > 1 && x.melted < 99).every(x => Math.abs(x.T + 2) < 1e-9), 'salt water melts at -2 degC');
ok(Math.max(...Hs.map(x => x.T)) <= 100.6 + 1e-9 && Math.max(...Hs.map(x => x.T)) > 100.5, 'salt water boils at 100.6 degC');
ok(heat('pure', '300', 900).slice(-1)[0].T > heat('pure', '100', 900).slice(-1)[0].T, 'more power heats faster');
ok(HC.reading(23.26) === 23.5 && HC.reading(23.2) === 23, 'thermometer to 0.5 degC');

ok(PH.intensity(20) === 0.25 && PH.intensity(5) === 4, 'inverse square law');
const base = { co2: 'high', temp: '25' };
ok(PH.rate({ ...base, d: 10 }) > PH.rate({ ...base, d: 20 }) && PH.rate({ ...base, d: 20 }) > PH.rate({ ...base, d: 40 }), 'closer lamp, faster rate');
ok(PH.rate({ d: 5, co2: 'none', temp: '25' }) === PH.rate({ d: 10, co2: 'none', temp: '25' }), 'with little CO2, more light does not help');
ok(PH.limiting({ d: 5, co2: 'none', temp: '25' }) === 'carbon dioxide' && PH.limiting({ d: 40, co2: 'high', temp: '25' }) === 'light', 'limiting factor named');
ok(PH.rate({ d: 10, co2: 'high', temp: '45' }) < PH.rate({ d: 10, co2: 'high', temp: '25' }), 'too hot slows it down');

const s1 = CI.solve(2, 1, 'series'), s2 = CI.solve(2, 2, 'series'), p2 = CI.solve(2, 2, 'parallel');
ok(near(s1.I, 3 / 7, 1e-12), 'one bulb: I = 3 V / 7 ohm');
ok(s2.I < s1.I && p2.I > s1.I, 'series bulbs cut the current; parallel bulbs draw more');
ok(near(s2.Vb * 2 + s2.I * 1, 3, 1e-12), 'series: bulb voltages + lost volts = 3 V');
ok(near(p2.Ib * 2, p2.I, 1e-12), 'parallel: branch currents add up to the total');
ok(p2.P > s2.P, 'parallel bulbs are brighter than series bulbs');
ok(CI.solve(2, 3, 'series', true).I === 0 && CI.solve(2, 3, 'parallel', true).lit === 2, 'unscrew one: series goes out, parallel stays lit');

// ---- Batch 4 ----
const DI = require(path.join(__dirname, '../static/js/labs/diffusion.js'));
const EN = require(path.join(__dirname, '../static/js/labs/enzymes.js'));
const OS = require(path.join(__dirname, '../static/js/labs/osmosis.js'));
const RE = require(path.join(__dirname, '../static/js/labs/resistance.js'));
ok(near(DI.timeToEdge(20), 300, 1e-6), 'room temperature reaches the edge in 300 s');
ok(DI.timeToEdge(60) < DI.timeToEdge(40) && DI.timeToEdge(40) < DI.timeToEdge(20) && DI.timeToEdge(20) < DI.timeToEdge(5), 'hotter spreads sooner');
ok(near(DI.radius(20, 75), 2, 1e-9), 'r = sqrt(4Dt): half the distance in a quarter of the time');
ok(near(EN.VMAX, 52.8, 0.1), 'up to 53 cm3 of oxygen from 5 cm3 of 3% peroxide');
const vols = [10, 20, 30, 40, 50, 60, 70].map(T => EN.volume(T, 7, 60));
const peak = vols.indexOf(Math.max(...vols));
ok(peak === 3 || peak === 4, 'optimum between 40 and 50 degC');
ok(vols[6] < vols[0], 'at 70 degC slower than at 10 degC (denatured)');
ok(EN.volume(40, 4, 60) < EN.volume(40, 7, 60) && EN.volume(40, 10, 60) < EN.volume(40, 7, 60), 'pH away from 7 slows it');
ok(Math.abs(OS.fullChange(0.30)) < 1e-9 && OS.fullChange(0) > 10 && OS.fullChange(1) < -15, 'gain in water, loss in strong sugar, none at 0.30');
ok(OS.change(0, 1440) > OS.change(0, 30), 'longer soak, bigger change');
const c50 = RE.circuit('constantan', 0.40, 50), c100 = RE.circuit('constantan', 0.40, 100);
ok(near(c100.R / c50.R, 2, 1e-9), 'double the length, double the resistance');
ok(near(c50.V / c50.I, c50.R, 1e-9), 'V / I = R');
ok(RE.wireR('constantan', 0.25, 50) > RE.wireR('constantan', 0.40, 50), 'thinner wire, more resistance');
ok(near(RE.wireR('constantan', 0.40, 100), 3.9, 0.05), 'constantan 0.40 mm: about 3.9 ohm per metre');
ok(RE.circuit('copper', 0.40, 10).V < 0.05, 'copper: voltage too small to read well');

// ---- Batch 5 ----
const EL = require(path.join(__dirname, '../static/js/labs/electrolysis.js'));
const NW = require(path.join(__dirname, '../static/js/labs/newtons-second-law.js'));
const RF = require(path.join(__dirname, '../static/js/labs/refraction.js'));
const FU = require(path.join(__dirname, '../static/js/labs/fuels.js'));
ok(near(EL.deposit(0.4, 1200), 480 * 63.55 / (2 * 96485), 1e-12), 'Faraday: 480 C deposits 0.158 g');
ok(near(EL.deposit(0.4, 1200) / EL.deposit(0.4, 600), 2, 1e-12), 'double the charge, double the copper');
ok(near(EL.deposit(0.2, 1200), EL.deposit(0.4, 600), 1e-12), 'same charge, same mass');
const a1 = NW.accel(2, 0.5, true), a2 = NW.accel(4, 0.5, true);
ok(near(a1, 2 * 0.02 * 9.8 / 0.54, 1e-12), 'a = F / (M + m)');
ok(near(a2 / a1, 2 * 0.54 / 0.58, 1e-9), 'double the force: 1.86x the acceleration, because the hanging mass is accelerated too');
ok(NW.accel(2, 1.0, true) < a1 && NW.accel(1, 0.5, false) < NW.accel(1, 0.5, true), 'more mass or friction, less acceleration');
const gt = NW.gates(a1); ok(gt && Math.abs(gt.a - a1) / a1 < 0.03, 'light gates measure a within 3%');
ok(NW.accel(0.5, 1.5, false) === 0, 'too little force to beat friction');
ok(near(Math.sin(30 * Math.PI / 180) / Math.sin(RF.refr(30, 'glass') * Math.PI / 180), 1.5, 1e-9), 'Snell: sin i / sin r = 1.50');
ok(RF.refr(60, 'water') > RF.refr(60, 'glass'), 'water bends light less than glass');
ok(RF.refr(0, 'glass') === 0, 'no bending along the normal');
const eth = FU.burned('ethanol', 'no');
ok(near(eth, 100 * 4.18 * 20 / (29700 * 0.3), 1e-12), 'ethanol: 0.94 g burned for a 20 degC rise');
ok(FU.burned('butanol', 'no') < FU.burned('methanol', 'no'), 'longer alcohol: less fuel needed');
ok(FU.burned('ethanol', 'yes') < eth, 'draught shield: less fuel needed');

// ---- Batch 6 ----
const RU = require(path.join(__dirname, '../static/js/labs/rusting.js'));
const RX = require(path.join(__dirname, '../static/js/labs/reactivity.js'));
const YE = require(path.join(__dirname, '../static/js/labs/yeast.js'));
const IN = require(path.join(__dirname, '../static/js/labs/insulation.js'));
ok(RU.rusted('C', 7) === 0 && RU.rusted('E', 7) === 0, 'no water or zinc coating: no rust');
ok(RU.rusted('D', 3) > RU.rusted('A', 3) && RU.rusted('A', 3) > RU.rusted('B', 3), 'salt > tap water > boiled water');
ok(RU.rusted('D', 7) <= 100, 'never more than 100%');
const order = ['Mg', 'Zn', 'Fe', 'Cu'];
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) ok((RX.rise(order[i], order[j]) > 0) === (i < j), order[i] + ' in ' + order[j] + ' salt: reacts only if more reactive');
ok(RX.rise('Mg', 'Cu') > RX.rise('Zn', 'Cu') && RX.rise('Zn', 'Cu') > RX.rise('Fe', 'Cu'), 'bigger gap, bigger temperature rise');
const yr = [10, 20, 30, 40, 50, 60].map(T => YE.rate(T, 'glucose'));
const ypk = yr.indexOf(Math.max(...yr)); ok(ypk === 2 || ypk === 3, 'yeast optimum 30-40 degC');
ok(YE.rate(30, 'none') < YE.rate(30, 'glucose') / 10, 'no sugar: almost no CO2');
ok(near(IN.temp('none', 'no', 600), 20 + 60 * Math.exp(-0.408), 1e-9) && IN.temp('none', 'no', 600) > 59 && IN.temp('none', 'no', 600) < 61, 'unwrapped: about 60 degC after 10 min');
ok(IN.temp('cotton', 'no', 600) > IN.temp('bubble', 'no', 600) && IN.temp('bubble', 'no', 600) > IN.temp('newspaper', 'no', 600) && IN.temp('newspaper', 'no', 600) > IN.temp('none', 'no', 600), 'cotton > bubble wrap > newspaper > nothing');
ok(IN.temp('none', 'yes', 600) > IN.temp('none', 'no', 600), 'a lid keeps it hotter');

// ---- Batch 7 ----
const DS = require(path.join(__dirname, '../static/js/labs/dissolving.js'));
const DE = require(path.join(__dirname, '../static/js/labs/density.js'));
const FR = require(path.join(__dirname, '../static/js/labs/friction.js'));
const RA = require(path.join(__dirname, '../static/js/labs/ramp.js'));
ok(near(DS.tDissolve(20, 'granulated', 'yes'), 60, 1e-9), 'granulated, stirred, 20 degC: 60 s');
ok(DS.tDissolve(80, 'granulated', 'yes') < DS.tDissolve(20, 'granulated', 'yes') && DS.tDissolve(20, 'cube', 'yes') > DS.tDissolve(20, 'icing', 'yes') && DS.tDissolve(20, 'granulated', 'no') > 60, 'hotter, finer and stirred all dissolve faster');
for (const o of Object.keys(DE.OBJ)) ok(near(DE.mass(o) / DE.OBJ[o].V, DE.OBJ[o].rho, 0.01), o + ': mass / volume gives its density');
ok(DE.floats('wood', 'water') && DE.floats('wax', 'water') && !DE.floats('rubber', 'water') && DE.floats('rubber', 'salt') && !DE.floats('steel', 'salt'), 'float or sink by density');
ok(near(FR.friction('wood', 0), 0.4 * 0.2 * 9.8, 1e-12), 'F = mu x weight');
ok(near(FR.friction('carpet', 2) / FR.weight(2), 0.6, 1e-12), 'F / W is the same for a surface');
ok(FR.friction('glass', 0) < FR.friction('sand', 0), 'glass slides more easily than sandpaper');
ok(near(RA.time(20), Math.sqrt(2 / (5 / 7 * 9.8 * 0.2)), 1e-12), 'rolling ball: a = 5/7 g sin theta');
ok(near(RA.time(10) / RA.time(40), 2, 1e-9), 'four times the height, half the time');

// ---- Batch 8 ----
const MO = require(path.join(__dirname, '../static/js/labs/moon-phases.js'));
const MI = require(path.join(__dirname, '../static/js/labs/microscope.js'));
const GE = require(path.join(__dirname, '../static/js/labs/germination.js'));
const FT = require(path.join(__dirname, '../static/js/labs/food-tests.js'));
ok(MO.lit(0) === 0 && near(MO.lit(MO.P / 2), 1, 1e-12) && near(MO.lit(MO.P / 4), 0.5, 1e-12), 'new 0%, quarter 50%, full 100%');
ok(MO.phase(0) === 'New moon' && MO.phase(7.4) === 'First quarter' && MO.phase(14.75) === 'Full moon' && MO.phase(22.1) === 'Third quarter' && MO.phase(29.4) === 'New moon', 'phase names in order');
ok(near(MI.across('onion', 100), 7.2, 1e-9) && MI.estimate('onion', 100) === 257, 'onion x100: 7 cells across 1.8 mm, about 257 um');
for (const k of Object.keys(MI.SAMPLE)) ok(Math.abs(MI.estimate(k, 40) - MI.SAMPLE[k].size) / MI.SAMPLE[k].size < 0.15, k + ': x40 estimate within 15%');
ok(MI.seen('onion', 40, 'iodine').indexOf('nucleus') < 0 && MI.seen('onion', 400, 'iodine').indexOf('nucleus') >= 0, 'nucleus needs magnification');
ok(MI.seen('cheek', 100, 'none').indexOf('cell wall') < 0 && MI.seen('elodea', 100, 'none').indexOf('chloroplasts') >= 0, 'animal cells have no wall; pondweed has chloroplasts');
const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
ok(GE.seeds({ water: 'dry', temp: '20' }, rr).every(x => x === Infinity), 'dry: none germinate');
const moist = GE.seeds({ water: 'moist', temp: '20' }, rr).filter(x => x <= 7).length, flood = GE.seeds({ water: 'flooded', temp: '20' }, rr).filter(x => x <= 7).length;
ok(moist >= 15 && flood <= 9, 'moist germinates far better than flooded (' + moist + ' vs ' + flood + ')');
ok(GE.expected({ water: 'moist', temp: '4' }, 3) < GE.expected({ water: 'moist', temp: '20' }, 3) && GE.expected({ water: 'moist', temp: '30' }, 3) > GE.expected({ water: 'moist', temp: '20' }, 3), 'warmer: faster');
ok(FT.result('bread', 'iodine').word === 'blue-black' && FT.result('apple', 'iodine').word === 'orange-brown', 'iodine: starch blue-black');
ok(FT.result('glucose', 'benedict').word === 'brick red' && !FT.result('oil', 'benedict').pos, "Benedict's: sugar");
ok(FT.result('egg', 'biuret').word === 'purple' && !FT.result('potato', 'biuret').pos, 'biuret: protein');
ok(FT.result('oil', 'emulsion').pos && FT.result('milk', 'emulsion').pos && !FT.result('apple', 'emulsion').pos, 'emulsion: fat');

// ---- Batch 9 ----
const EE = require(path.join(__dirname, '../static/js/labs/exo-endo.js'));
const GP = require(path.join(__dirname, '../static/js/labs/gas-pressure.js'));
const AN = require(path.join(__dirname, '../static/js/labs/antacid.js'));
const IH = require(path.join(__dirname, '../static/js/labs/inheritance.js'));
const NS = require(path.join(__dirname, '../static/js/labs/natural-selection.js'));
const BB = require(path.join(__dirname, '../static/js/labs/bouncing-ball.js'));
['neut', 'mg', 'zn'].forEach(k => ok(EE.temp(k, '1', 'poly', 120) > EE.ROOM, k + ': exothermic, temperature rises'));
['citric', 'nh4cl', 'nh4no3'].forEach(k => ok(EE.temp(k, '1', 'poly', 120) < EE.ROOM, k + ': endothermic, temperature falls'));
ok(near(EE.temp('neut', '1', 'poly', 600), 26.5, 0.01), 'neutralisation settles at +6.5 degC in a lidded cup');
ok(EE.change('mg', '2', 'poly') === 2 * EE.change('mg', '1', 'poly'), 'two spatulas: double the change');
ok(EE.change('neut', '2', 'poly') === EE.change('neut', '1', 'poly'), 'liquid reaction: spatulas make no difference');
ok(EE.temp('neut', '1', 'glass', 120) < EE.temp('neut', '1', 'poly', 120), 'glass beaker: smaller rise');
ok(near(GP.pressure(60, 20), 100, 1e-9), 'syringe starts at 100 kPa, 60 cm3');
ok(near(GP.pressure(30, 20), 200, 1e-9), 'half the volume, double the pressure');
ok(near(GP.pressure(20, 20) * 20, GP.pressure(50, 20) * 50, 1e-9), 'p x V constant');
ok(near(GP.pressure(60, 60) / GP.pressure(60, 20), 333 / 293, 1e-9), 'warmer: pressure in proportion to kelvin temperature');
ok(near(AN.endpoint('A'), 19.98, 0.05) && near(AN.endpoint('B'), 20.58, 0.05) && near(AN.endpoint('C'), 14.28, 0.05) && near(AN.endpoint('D'), 29.10, 0.05), 'antacid end points match hand calculations');
ok(AN.pH('A', 0) > 9 && AN.pH('A', 19) > 7 && AN.pH('A', 21) < 3, 'antacid A: alkaline before the end point, acidic after');
ok(AN.pH('D', 25) > 7 && AN.pH('C', 25) < 2, 'D neutralises most acid, C least');
ok(IH.expectedTall('Tt', 'Tt') === 0.75 && IH.expectedTall('Tt', 'tt') === 0.5 && IH.expectedTall('TT', 'tt') === 1 && IH.expectedTall('tt', 'tt') === 0, 'Punnett ratios 3:1, 1:1, all tall, all short');
let rng9 = (function () { let s = 7; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; })();
let tallN = 0; for (let i = 0; i < 4000; i++) if (IH.offspring("Tt", "Tt", rng9) !== 'tt') tallN++;
ok(near(tallN / 4000, 0.75, 0.03), 'Tt x Tt: about 75% tall in a big sample');
ok(near(NS.nextDark(0.5, 'soot'), 0.35 / 0.55, 1e-9), 'sooty bark: dark fraction rises from 50% to 64%');
let fd = 0.05; for (let i = 0; i < 20; i++) fd = NS.nextDark(fd, "soot"); ok(fd > 0.9, 'sooty bark: dark moths take over in 20 generations');
fd = 0.95; for (let i = 0; i < 20; i++) fd = NS.nextDark(fd, "lichen"); ok(fd < 0.1, 'lichen bark: pale moths return');
ok(near(BB.bounce(100, 'tennis', 'hard'), 55, 1e-9) && near(BB.bounce(100, 'tennis', 'carpet'), 41.25, 1e-9), 'tennis ball: 55 cm on hard floor, less on carpet');
ok(near(BB.height(100, 0.55, 0), 100, 1e-9) && near(BB.height(100, 0.55, Math.sqrt(2 / 9.8)), 0, 1e-6), 'ball falls 1 m in 0.45 s');
ok(near(BB.height(100, 0.55, Math.sqrt(2 / 9.8) + Math.sqrt(2 * 0.55 / 9.8)), 55, 1e-6), 'first bounce peaks at 55 cm');
ok(BB.bounces(100, 0.55, 0.3) === 0 && BB.bounces(100, 0.55, 0.5) === 1 && BB.bounces(100, 0.55, 30) === 12, "bounce counter");

// ---- Batch 10 ----
const SW = require(path.join(__dirname, '../static/js/labs/sound-waves.js'));
const EM = require(path.join(__dirname, '../static/js/labs/electromagnet.js'));
const HR = require(path.join(__dirname, '../static/js/labs/heart-rate.js'));
const CR = require(path.join(__dirname, '../static/js/labs/crystals.js'));
const PW = require(path.join(__dirname, '../static/js/labs/planet-weight.js'));
const FL = require(path.join(__dirname, '../static/js/labs/flame-tests.js'));
const QD = require(path.join(__dirname, '../static/js/labs/quadrats.js'));
ok(near(SW.period(256), 3.906, 0.001) && near(SW.period(512), 1.953, 0.001), 'period = 1000 / f ms');
ok(EM.clips(40, 1, 'iron') === 2 * EM.clips(20, 1, 'iron') && EM.clips(20, 2, 'iron') === 2 * EM.clips(20, 1, 'iron'), 'clips proportional to turns and current');
ok(EM.clips(30, 1, 'none') < EM.clips(30, 1, 'iron') / 5 && near(EM.clips(60, 2.5, 'iron'), 18, 1e-9), 'iron core much stronger; 18 clips at 60 turns, 2.5 A');
ok(HR.rate('jog', 'average', 0) === 72 && HR.rate('jog', 'athlete', 0) === 58, 'resting rates');
ok(HR.rate('sprint', 'average', 180) > HR.rate('jog', 'average', 180) && HR.rate('jog', 'average', 180) > HR.rate('walk', 'average', 180), 'harder exercise, higher rate');
ok(HR.rate('jog', 'athlete', 300) - 58 < HR.rate('jog', 'average', 300) - 72, 'athlete recovers faster');
ok(near(HR.rate('jog', 'average', 179.9), 72 + 65 * (1 - Math.exp(-179.9 / 30)), 1e-9), 'exercise curve');
ok(CR.length('0', 1) < CR.length('20', 1) && CR.length('20', 1) < CR.length('38', 1), 'slower cooling, bigger crystals');
ok(near(CR.length('0', 1), 0.8, 1e-9) && CR.frac('0', 60) > 0.99 && CR.frac('38', 60) < 0.5, 'ice-cold slide sets fast with small crystals');
ok(near(PW.weight(1, 'earth'), 9.8, 1e-9) && near(PW.weight(0.5, 'moon'), 0.8, 1e-9) && near(PW.weight(1, 'jupiter') / PW.weight(1, 'earth'), 24.8 / 9.8, 1e-9), 'W = m g');
ok(FL.colourOf('li', 'clean') === 'crimson red' && FL.colourOf('cu', 'clean') === 'blue-green' && FL.colourOf('k', 'clean') === 'lilac', 'flame colours');
ok(FL.real('x') === 'ca' && FL.real('y') === 'cu' && FL.colourOf('k', 'dirty').indexOf('yellow') === 0 && FL.colourOf('na', 'dirty') === 'yellow-orange', 'unknowns and sodium contamination');
ok(QD.TRUE === 15 * 18 * 24 + 15 * 18 * 6 + 30 * 2 * 2, 'true daisy population');
let qr = (function () { let s = 99; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; })();
let qs = 0; for (let i = 0; i < 4000; i++) { const x = qr() * 29.5, y = qr() * 19.5; qs += QD.poisson(QD.density(x, y) * QD.A, qr); }
ok(near(QD.estimate(qs / 4000), QD.TRUE, 600), 'random quadrats: estimate close to the true population');
ok(QD.estimate(24 * QD.A) > QD.TRUE * 1.5, 'only sampling the sunny side overestimates');

// ---- Batch 11: light ----
const RL = require(path.join(__dirname, '../static/js/labs/reflection.js'));
const LN = require(path.join(__dirname, '../static/js/labs/lenses.js'));
const CO = require(path.join(__dirname, '../static/js/labs/colour.js'));
const IF = require(path.join(__dirname, '../static/js/labs/infrared.js'));
for (let i = 0; i <= 80; i += 10) ok(RL.reflected(i) === i, 'law of reflection at ' + i);
ok(RL.facet(30, 5) === 40, 'tilt a mirror by 5 degrees: the reflected ray turns by 10');
ok(RL.sensor('Mirror') > RL.sensor('Crinkled foil') && RL.sensor('Crinkled foil') > RL.sensor('White card'), 'mirror sends most light along the beam');
ok(near(LN.image(10, 30), 15, 1e-9) && near(LN.image(10, 20), 20, 1e-9) && near(LN.image(15, 20), 60, 1e-9), 'thin lens: 10 cm lens at 30 and 20 cm, 15 cm lens at 20 cm');
ok(LN.image(10, 10) === null && LN.image(15, 10) === null, 'slide at or inside the focal length: no real image');
ok(near(LN.height(10, 20), 2, 1e-9) && near(LN.height(10, 30), 1, 1e-9), 'image height = 2.0 x v / u');
[5, 10, 15].forEach(f => { for (let u = 10; u <= 60; u += 5) if (LN.image(f, u) != null) { let n = 0; for (let s = 5; s <= 60; s += 0.5) if (LN.sharp(f, u, s)) n++; ok(n >= 1 && n <= 2, 'a sharp place exists on the slider: f ' + f + ', u ' + u); } });
ok(near(LN.blur(10, 20, 20), 0, 1e-9) && LN.blur(10, 20, 25) > LN.blur(10, 20, 22), 'blur grows away from the image');
ok(CO.looks(CO.eye('white', 'none', 'tomato')) === 'red' && CO.looks(CO.eye('green', 'none', 'tomato')) === 'black' && CO.looks(CO.eye('white', 'blue', 'banana')) === 'black', 'red tomato is black in green light; yellow banana is black through a blue filter');
ok(CO.looks(CO.eye('white', 'magenta', 'card')) === 'magenta' && CO.looks(CO.eye('yellow', 'none', 'banana')) === 'yellow' && CO.looks(CO.eye('yellow', 'cyan', 'card')) === 'green', 'magenta, yellow, and yellow lamp through cyan is green');
ok(CO.looks(CO.eye('red', 'green', 'card')) === 'black', 'red light through a green filter: nothing');
['violet', 'blue', 'green', 'yellow', 'red'].forEach((k, i, a) => ok(IF.temp(a[i + 1] || 'past', 'black', 480) > IF.temp(k, 'black', 480), k + ': cooler than the next place along'));
ok(IF.temp('shade', 'black', 480) === 20 && IF.temp('past', 'clear', 480) < IF.temp('past', 'black', 480), 'the control stays at 20 degC; black paint absorbs more');

console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
