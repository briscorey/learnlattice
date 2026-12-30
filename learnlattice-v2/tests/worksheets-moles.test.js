// Moles generator: every answer, every level, the drawings read back, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: this file has its own table of relative atomic
// masses and of names and formulae, its own formula reader (a recursive one), and exact BigInt fractions. The printed
// question ("Find the mass of magnesium oxide, MgO, that forms from 4.8 g of magnesium, Mg." with 2Mg + O₂ → 2MgO) is
// read here and worked out here. Every equation is counted atom by atom, every atomic mass tile is checked, and the
// printed answer is compared with a value formatted here: exact when it has at most 3 significant figures, otherwise
// rounded to the 3 significant figures the question then states. Run: node tests/worksheets-moles.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'moles.js'));
const SK = L.skills.moles;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const uni = (d, set) => [...d].map(c => set[+c]).join(''), ascii = s => s.replace(/[₀-₉]/g, c => SUBS.indexOf(c)).replace(/[⁰¹²³⁴-⁹]/g, c => SUPS.indexOf(c));
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<sub>(\d+)<\/sub>/g, (m, d) => uni(d, SUBS)).replace(/<sup>(\d+)<\/sup>/g, (m, d) => uni(d, SUPS)).replace(/<\/?(sub|i|b|span)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ── exact fractions, BigInt ──
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); const k = gcd(n, d) || 1n; return { n: n / k, d: d / k }; }
const D = s => { const [w, f = ''] = String(s).split('.'); return R(BigInt(w + f), 10n ** BigInt(f.length)); };
const rm = (a, b) => R(a.n * b.n, a.d * b.d), rd = (a, b) => R(a.n * b.d, a.d * b.n), ra = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
const req = (a, b) => a.n === b.n && a.d === b.d, fv = a => Number(a.n) / Number(a.d), lt = (a, b) => a.n * b.d < b.n * a.d;
function exact(a) { let k = 0n; while ((10n ** k) % a.d) { k++; if (k > 14n) return null; }
  const s = (a.n * (10n ** k) / a.d).toString().padStart(Number(k) + 1, '0');
  return k ? (s.slice(0, -Number(k)) + '.' + s.slice(-Number(k))).replace(/\.?0+$/, '') : s; }
const sigOf = s => { const d = s.replace('.', '').replace(/^0+/, ''); return s.includes('.') ? d.length : (d.replace(/0+$/, '').length || 1); };
function sf3(a) { const ge = e => e >= 0 ? a.n >= a.d * 10n ** BigInt(e) : a.n * 10n ** BigInt(-e) >= a.d;
  let e = 0; if (ge(0)) { while (ge(e + 1)) e++; } else { while (!ge(e)) e--; }
  const p = 2 - e, N = p >= 0 ? a.n * 10n ** BigInt(p) : a.n, Dd = p >= 0 ? a.d : a.d * 10n ** BigInt(-p);
  let q = N / Dd; const r = N % Dd, half = 2n * r === Dd; if (2n * r >= Dd) q++;
  const s = q.toString();
  return [p > 0 ? (p >= s.length ? '0.' + '0'.repeat(p - s.length) + s : s.slice(0, s.length - p) + '.' + s.slice(s.length - p)) : s + '0'.repeat(-p), half]; }
const HUND = R(100), THOU = R(1000), AV = D('6.02'), VM = R(24);

// ── this file's own chemistry ──
const AR = { H: '1', He: '4', C: '12', N: '14', O: '16', Na: '23', Mg: '24', Al: '27', P: '31', S: '32', Cl: '35.5', K: '39', Ca: '40', Mn: '55', Fe: '56', Cu: '63.5', Zn: '65', Ag: '108', I: '127', Pb: '207' };
const ELN = { hydrogen: 'H', helium: 'He', carbon: 'C', nitrogen: 'N', oxygen: 'O', sodium: 'Na', magnesium: 'Mg', aluminium: 'Al', phosphorus: 'P', sulfur: 'S', chlorine: 'Cl', potassium: 'K', calcium: 'Ca', manganese: 'Mn', iron: 'Fe', copper: 'Cu', zinc: 'Zn', silver: 'Ag', iodine: 'I', lead: 'Pb' };
const NAMES = `Mg=magnesium;Fe=iron;Cu=copper;Zn=zinc;Al=aluminium;C=carbon;S=sulfur;Na=sodium;He=helium;H2=hydrogen;O2=oxygen;N2=nitrogen;Cl2=chlorine;H2O=water;CO2=carbon dioxide;CO=carbon monoxide;SO2=sulfur dioxide;NH3=ammonia;CH4=methane;C3H8=propane;C2H5OH=ethanol;C6H12O6=glucose;H2O2=hydrogen peroxide;HCl=hydrochloric acid;H2SO4=sulfuric acid;HNO3=nitric acid;NaCl=sodium chloride;NaOH=sodium hydroxide;KOH=potassium hydroxide;KI=potassium iodide;KNO3=potassium nitrate;KMnO4=potassium manganate(VII);MgO=magnesium oxide;CaO=calcium oxide;CuO=copper(II) oxide;Fe2O3=iron(III) oxide;Al2O3=aluminium oxide;MgCl2=magnesium chloride;CaCl2=calcium chloride;ZnCl2=zinc chloride;FeCl3=iron(III) chloride;FeS=iron(II) sulfide;CaCO3=calcium carbonate;CuCO3=copper(II) carbonate;Na2CO3=sodium carbonate;NaHCO3=sodium hydrogencarbonate;CuSO4=copper(II) sulfate;Na2SO4=sodium sulfate;AgNO3=silver nitrate;PbI2=lead(II) iodide;Ca(OH)2=calcium hydroxide;Mg(OH)2=magnesium hydroxide;Al(OH)3=aluminium hydroxide;Ca(NO3)2=calcium nitrate;Mg(NO3)2=magnesium nitrate;Pb(NO3)2=lead(II) nitrate;Al2(SO4)3=aluminium sulfate;Fe2(SO4)3=iron(III) sulfate;(NH4)2SO4=ammonium sulfate;NH4NO3=ammonium nitrate;CO(NH2)2=urea;Ca3(PO4)2=calcium phosphate`
  .split(';').reduce((o, t) => { const i = t.indexOf('='); o[t.slice(0, i)] = t.slice(i + 1); return o; }, {});
const F_OF = Object.fromEntries(Object.entries(NAMES).map(([f, n]) => [n, f]));
// recursive formula reader: opens the brackets by writing them out
function count(f) {
  let g = f; while (/\(/.test(g)) g = g.replace(/\(([^()]*)\)(\d*)/, (m, b, n) => b.repeat(+(n || 1)).replace(/([a-zA-Z])(?=[A-Z]|$)/g, '$1'));
  const o = {}; for (const [, e, n] of g.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[e] = (o[e] || 0) + +(n || 1); return o;
}
const M = f => Object.entries(count(f)).reduce((t, [e, n]) => { if (!AR[e]) throw new Error('no Ar for ' + e); return ra(t, rm(R(n), D(AR[e]))); }, R(0));
ok(JSON.stringify(count('Ca(OH)2')) === '{"Ca":1,"O":2,"H":2}' && exact(M('(NH4)2SO4')) === '132' && exact(M('CuSO4')) === '159.5' && exact(M('Al2(SO4)3')) === '342' && exact(M('CO(NH2)2')) === '60', 'self: this file reads formulae');
const DIAT = /^(H|N|O|Cl)$/;

// ── the data: names, atomic masses and every equation balanced ──
for (const [f, n] of Object.entries(SK.util.NM)) ok(NAMES[f] === n, `names: ${f} is called ${n}`);
for (const [e, d] of Object.entries(SK.util.EL)) ok(AR[e] === d[0] && ELN[d[1]] === e, `atomic mass: ${e} ${d}`);
const REAL = new Set(['2Mg+O2=2MgO', 'CaCO3=CaO+CO2', '2Cu+O2=2CuO', 'CH4+2O2=CO2+2H2O', 'C3H8+5O2=3CO2+4H2O', 'Fe2O3+3CO=2Fe+3CO2', 'Fe2O3+2Al=2Fe+Al2O3', 'Zn+2HCl=ZnCl2+H2', 'CaCO3+2HCl=CaCl2+H2O+CO2', '4Al+3O2=2Al2O3',
  '2Al2O3=4Al+3O2', '2NaHCO3=Na2CO3+H2O+CO2', 'CuCO3=CuO+CO2', '2Na+Cl2=2NaCl', '2Fe+3Cl2=2FeCl3', 'Fe+S=FeS', '2CuO+C=2Cu+CO2', 'CuO+H2SO4=CuSO4+H2O', 'C6H12O6=2C2H5OH+2CO2', 'Pb(NO3)2+2KI=PbI2+2KNO3', '2H2+O2=2H2O']);
function sides(eq) { return eq.split('=').map(s => s.split('+').map(t => { const m = t.match(/^(\d*)(.+)$/); return [+(m[1] || 1), m[2]]; })); }
function balanced(eq) { const [l, r] = sides(eq).map(s => s.reduce((o, [c, f]) => { for (const [e, n] of Object.entries(count(f))) o[e] = (o[e] || 0) + c * n; return o; }, {}));
  return Object.keys({ ...l, ...r }).every(e => l[e] === r[e]); }
for (const x of SK.util.RX) {
  ok(REAL.has(x.eq), `reaction: ${x.eq} is not on this file's list of checked reactions`);
  ok(balanced(x.eq), `reaction: ${x.eq} is not balanced`);
  ok([...x.eq.matchAll(/(^|[+=])(\d+)/g)].length === 0 || x.co.reduce((a, b) => L.gcd(a, b)) === 1, `reaction: ${x.eq} not in smallest whole numbers`);
  ok(!/L/.test(x.fl) || x.nl === 2, `reaction: ${x.eq} needs two reactants for a limiting question`);
  ok(x.pairs.every(([i, j]) => i !== j && (i < x.nl) !== (j < x.nl)), `reaction: pairs of ${x.eq}`);
}
ok(new Set(SK.util.RX.map(x => x.eq)).size === REAL.size, 'reaction: list differs from the checked list');
for (const f of SK.util.EMP) ok(Object.values(count(f)).reduce((a, b) => L.gcd(a, b), 0) === 1 && Object.keys(count(f)).every(e => AR[e]), `empirical: ${f} is not in its simplest ratio`);

// ── reading a question ──
const NUM = '([\\d.]+)', ST = '([\\d.]+) × 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)';
const sub1 = (s, t) => { // "calcium hydroxide, Ca(OH)₂" -> formula, the name checked
  const m = s.match(/^(.+?), (\S+?),?$/), f = m && ascii(m[2]); if (!m || NAMES[f] !== m[1]) throw new Error(`name and formula do not match (${s}): ${t}`); return f; };
const v3 = (v, u) => u === 'dm³' ? D(v) : rd(D(v), THOU);
function readQ(text) {
  const parts = text.split(' | '); let t = parts.shift(), eq = null, tiles = [], note = '';
  for (const p of parts) { if (/→/.test(p)) eq = p; else if (/^(1 mol|At r\.t\.p\.)/.test(p)) note = p; else tiles = p.split(', ').map(x => x.split(' ')); }
  const rnd = / Give your answer to 3 significant figures\.$/.test(t); t = t.replace(/ Give your answer to 3 significant figures\.$/, '');
  let m, P, need = []; const uses = (...f) => f.forEach(x => Object.keys(count(x)).forEach(e => { if (!need.includes(e)) need.push(e); }));
  if ((m = t.match(/^Find the relative formula mass \(Mr\) of (.+)\.$/))) { const f = sub1(m[1], t); uses(f); P = { kind: 'Mr', ans: M(f), unit: '', f }; }
  else if ((m = t.match(new RegExp(`^Find the number of moles in ${NUM} g of (.+?)\\.( Its molar mass is ${NUM} g/mol\\.)?$`)))) { const f = sub1(m[2], t);
    if (m[4]) { if (!req(D(m[4]), M(f))) throw new Error('molar mass given wrongly: ' + t); } else uses(f);
    P = { kind: 'n', f, ans: rd(D(m[1]), M(f)), unit: 'mol', lcd: [m[1] + ' g'], slips: [[rm(D(m[1]), M(f)), /do not multiply/], [rd(M(f), D(m[1])), /Upside down/]] }; }
  else if ((m = t.match(new RegExp(`^Find the mass of ${NUM} mol of (.+?)\\.( Its molar mass is ${NUM} g/mol\\.)?$`)))) { const f = sub1(m[2], t);
    if (m[4]) { if (!req(D(m[4]), M(f))) throw new Error('molar mass given wrongly: ' + t); } else uses(f);
    P = { kind: 'm', f, ans: rm(D(m[1]), M(f)), unit: 'g', lcd: ['? g'], cap: ['n = ' + m[1] + ' mol'], slips: [[rd(M(f), D(m[1])), /do not divide/]] }; }
  else if ((m = t.match(new RegExp(`^How many (molecules|atoms) are in ${NUM} (g|mol) of (.+)\\?$`)))) { const f = sub1(m[4], t), n = m[3] === 'g' ? rd(D(m[2]), M(f)) : D(m[2]);
    if (m[3] === 'g') uses(f); P = { kind: m[3] === 'g' ? 'mN' : 'N', f, std: rm(n, AV), unit: m[1], avo: 1 }; }
  else if ((m = t.match(new RegExp(`^A sample of (.+?) contains ${ST} (molecules|atoms)\\. Find the number of moles\\.$`)))) { const f = sub1(m[1], t), e = +ascii(m[3]) - 23;
    if (!(+m[2] >= 1 && +m[2] < 10)) throw new Error('not standard form: ' + t);
    P = { kind: 'nN', f, unit: 'mol', part: m[4], ans: rd(e >= 0 ? rm(D(m[2]), R(10n ** BigInt(e))) : rd(D(m[2]), R(10n ** BigInt(-e))), AV), avo: 1 }; }
  else if ((m = t.match(new RegExp(`^${NUM} (g|mol) of (.+?) is dissolved in water to make ${NUM} (cm³|dm³) of solution\\. Find the concentration in mol/dm³\\.$`)))) { const f = sub1(m[3], t), n = m[2] === 'g' ? rd(D(m[1]), M(f)) : D(m[1]);
    if (m[2] === 'g') uses(f); P = { kind: m[2] === 'g' ? 'cm' : 'c', f, ans: rd(n, v3(m[4], m[5])), unit: 'mol/dm³', cap: [`${m[2] === 'g' ? 'm' : 'n'} = ${m[1]} ${m[2]}`, `V = ${m[4]} ${m[5]}`], slips: [[rd(n, D(m[4])), m[5] === 'cm³' && /cm³ to dm³/]] };
    if (fv(P.ans) > 2) throw new Error('too concentrated: ' + t); }
  else if ((m = t.match(new RegExp(`^A solution of (.+?) has a concentration of ${NUM} mol/dm³\\. Find the number of moles in ${NUM} (cm³) of it\\.$`)))) { const f = sub1(m[1], t);
    P = { kind: 'cn', f, ans: rm(D(m[2]), v3(m[3], m[4])), unit: 'mol', cap: [`c = ${m[2]} mol/dm³`, `V = ${m[3]} ${m[4]}`], slips: [[rm(D(m[2]), D(m[3])), /cm³ to dm³/]] }; }
  else if ((m = t.match(new RegExp(`^Find the mass of (.+?) needed to make ${NUM} (cm³) of solution with a concentration of ${NUM} mol/dm³\\.$`)))) { const f = sub1(m[1], t); uses(f);
    P = { kind: 'cg', f, ans: rm(rm(D(m[4]), v3(m[2], m[3])), M(f)), unit: 'g', cap: [`c = ${m[4]} mol/dm³`, `V = ${m[2]} ${m[3]}`], slips: [[rm(rm(D(m[4]), D(m[2])), M(f)), /cm³ to dm³/], [rm(D(m[4]), v3(m[2], m[3])), /number of moles/]] }; }
  else if ((m = t.match(/^Find the percentage by mass of ([a-z]+) in (.+)\.$/))) { const f = sub1(m[2], t), e = ELN[m[1]], c = count(f); uses(f); if (!c[e]) throw new Error('element not in the compound: ' + t);
    P = { kind: 'pc', f, ans: rm(rd(rm(R(c[e]), D(AR[e])), M(f)), HUND), unit: '%', slips: c[e] > 1 ? [[rm(rd(D(AR[e]), M(f)), HUND), /Count the atoms/]] : [] }; }
  else if ((m = t.match(new RegExp(`^Find the number of moles in ${NUM} (cm³|dm³) of (.+), at r\\.t\\.p\\.$`)))) { const f = sub1(m[3], t); P = { kind: 'gn', f, gas: 1, ans: rd(v3(m[1], m[2]), VM), unit: 'mol', cap: [`V = ${m[1]} ${m[2]}`], slips: [[rd(D(m[1]), VM), m[2] === 'cm³' && /cm³ to dm³/]] }; }
  else if ((m = t.match(new RegExp(`^Find the volume of ${NUM} (g|mol) of (.+), at r\\.t\\.p\\. in dm³\\.$`)))) { const f = sub1(m[3], t), n = m[2] === 'g' ? rd(D(m[1]), M(f)) : D(m[1]); if (m[2] === 'g') uses(f);
    P = { kind: m[2] === 'g' ? 'gm' : 'gv', f, gas: 1, ans: rm(n, VM), unit: 'dm³', cap: [`${m[2] === 'g' ? 'm' : 'n'} = ${m[1]} ${m[2]}`], slips: m[2] === 'g' ? [[rm(D(m[1]), VM), /grams to moles/]] : [[rd(n, VM), /Multiply by 24/]] }; }
  else if ((m = t.match(/^A compound (contains|is) (.+?)( by mass)?\. Find its empirical formula\.$/))) { const pc = m[1] === 'is', it = m[2].split(/, | and /).map(x => x.match(pc ? /^([\d.]+)% ([a-z]+)$/ : /^([\d.]+) g of ([a-z]+)$/));
    const es = it.map(x => ELN[x[2]]), mol = it.map(x => rd(D(x[1]), D(AR[ELN[x[2]]]))); let lo = mol.reduce((a, b) => lt(b, a) ? b : a), c = null;
    if (pc && Math.abs(it.reduce((s, x) => s + +x[1], 0) - 100) > 1e-9) throw new Error('percentages do not add to 100: ' + t);
    for (let k = 1; k <= 5 && !c; k++) { const w = mol.map(x => fv(rd(x, lo)) * k); if (w.every(x => Math.abs(x - Math.round(x)) < (pc ? 0.03 * k : 1e-9))) c = w.map(Math.round); }
    if (!c) throw new Error('no whole-number ratio: ' + t);
    need = es.slice(); P = { kind: 'emp', emp: Object.fromEntries(es.map((e, i) => [e, c[i]])), ext: 'Extended' }; }
  else if ((m = t.match(new RegExp(`^The theoretical yield of (.+?) in an experiment is ${NUM} g\\. The actual yield is ${NUM} g\\. Find the percentage yield\\.$`)))) { const f = sub1(m[1], t); P = { kind: 'yt', f, ans: rm(rd(D(m[3]), D(m[2])), HUND), unit: '%', lcd: [m[3] + ' g'], cap: ['theoretical ' + m[2] + ' g'], ext: 'Extended', slips: [[rm(rd(D(m[2]), D(m[3])), HUND), /Upside down/]] }; }
  else {
    if (!eq) throw new Error('unknown question ' + t);
    const key = ascii(eq).replace(/ → /, '=').replace(/ \+ /g, '+'); if (!REAL.has(key) || !balanced(key)) throw new Error('equation: ' + key);
    const [l, r] = sides(key), all = l.concat(r), co = f => { const x = all.find(y => y[1] === f); if (!x) throw new Error(f + ' not in ' + key); return R(x[0]); };
    const from = (n, a, b) => rm(rd(rm(n, co(b)), co(a)), M(b));
    P = { ext: 'Extended · Higher', eq: key };
    if ((m = t.match(new RegExp(`^.+\\. Find the mass of (.+?) (needed to make|that forms from) ${NUM} g of (.+)\\.$`)))) { const b = sub1(m[1], t), a = sub1(m[4], t); if (l.some(x => x[1] === b) !== /needed/.test(m[2])) throw new Error('needed or forms: ' + t);
      uses(a, b); Object.assign(P, { kind: 'rm', ans: from(rd(D(m[3]), M(a)), a, b), unit: 'g', lcd: /needed/.test(m[2]) ? ['? g', m[3] + ' g'] : [m[3] + ' g', '? g'], slips: [[rm(rd(D(m[3]), M(a)), M(b)), /ratio/]] }); }
    else if ((m = t.match(new RegExp(`^(.+) reacts with (.+)\\. ${NUM} (g|mol) of (\\S+) is mixed with ${NUM} \\4 of (\\S+)\\. (?:Which reactant is limiting\\?|Find the maximum mass of (.+?) that can form\\.)$`)))) { const a = ascii(m[5]), b = ascii(m[7]);
      if (NAMES[a].toLowerCase() !== m[1].toLowerCase() || NAMES[b] !== m[2] || l[0][1] !== a || l[1][1] !== b) throw new Error('reactants: ' + t);
      const na = m[4] === 'g' ? rd(D(m[3]), M(a)) : D(m[3]), nb = m[4] === 'g' ? rd(D(m[6]), M(b)) : D(m[6]), ea = rd(na, co(a)), eb = rd(nb, co(b)), li = lt(ea, eb) ? a : b; if (Math.abs(fv(ea) / fv(eb) - 1) < 0.05) throw new Error('too close to call: ' + t);
      if (m[4] === 'g') uses(a, b); const lab = [m[3] + ' ' + m[4], m[6] + ' ' + m[4]]; if (m[4] === 'g') P.lcd = lab; else P.cap = lab;
      if (m[8]) { const c = sub1(m[8], t); uses(c); Object.assign(P, { kind: 'limm', ans: from(li === a ? na : nb, li, c), unit: 'g', slips: [[from(li === a ? nb : na, li === a ? b : a, c), /in excess/]] }); }
      else Object.assign(P, { kind: 'lim', lim: li, other: li === a ? b : a }); }
    else if ((m = t.match(new RegExp(`^.+\\. In one run, ${NUM} g of (.+?) gives ${NUM} g of (.+)\\. Find the percentage yield\\.$`)))) { const a = sub1(m[2], t), b = sub1(m[4], t); uses(a, b); const T = from(rd(D(m[1]), M(a)), a, b);
      Object.assign(P, { kind: 'yr', ans: rm(rd(D(m[3]), T), HUND), unit: '%', lcd: [m[1] + ' g', m[3] + ' g'], slips: [[rm(rd(D(m[3]), D(m[1])), HUND), /theoretical yield/], [rm(rd(T, D(m[3])), HUND), /Upside down/]] }); if (fv(P.ans) >= 100) throw new Error('yield over 100%: ' + t); }
    else throw new Error('unknown question ' + t);
  }
  if (P.f && P.gas && !['CO2', 'O2', 'N2', 'H2', 'NH3', 'CH4', 'SO2', 'Cl2', 'He', 'CO'].includes(P.f)) throw new Error('not a gas at r.t.p.: ' + t);
  if (P.f && (P.unit === 'atoms' || P.part === 'atoms') !== /^[A-Z][a-z]?$/.test(P.f) && P.avo) throw new Error('atoms or molecules: ' + t);
  if (P.f && DIAT.test(P.f)) throw new Error('a diatomic gas written as one atom: ' + t);
  if (!!P.avo !== /6\.02 × 10²³/.test(note) || !!P.gas !== /24 dm³/.test(note)) throw new Error('the constant is not stated: ' + t);
  P.rnd = rnd; P.tiles = tiles; P.need = need; P.slips = (P.slips || []).filter(x => x[1]);
  return P;
}
function want(P) { // [printed answer, rounded?]
  if (P.kind === 'emp') return [null, false]; if (P.kind === 'lim') return [P.lim, false];
  if (P.std) { let a = P.std, e = 23; while (a.n >= 10n * a.d) { a = rd(a, R(10)); e++; } while (a.n < a.d) { a = rm(a, R(10)); e--; }
    const x = exact(a), s = x !== null && sigOf(x) <= 3 ? [x, false] : [sf3(a)[0], true]; if (s[1] && sf3(a)[1]) throw new Error('exactly half way'); P.mant = s[0]; P.pow = e; return [`${s[0]} × 10${uni(String(e), SUPS)} ${P.unit}`, s[1]]; }
  const e = exact(P.ans), u = P.unit === '%' ? '%' : P.unit ? ' ' + P.unit : '';
  if (P.kind === 'Mr') return [e, false];
  if (e !== null && sigOf(e) <= 3) return [e + u, false];
  const [s, half] = sf3(P.ans); if (half) throw new Error('exactly half way: ' + fv(P.ans)); return [s + u, true];
}

// ── 1. every answer, every level, many seeds ──
const hints = [0, 0], SEEDS = 100, NQ = 30, stats = {}, LV = { bronze: ['Mr', 'n', 'm'], silver: ['N', 'nN', 'mN', 'c', 'cm', 'cn', 'cg', 'pc', 'gv', 'gn', 'gm'], gold: ['rm', 'lim', 'limm', 'yt', 'yr', 'emp'] };
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, rounded: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ && new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats or lacks a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P, W; try { P = readQ(q.text); W = want(P); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1; if (W[1]) st.rounded++;
        ok(LV[level].includes(P.kind) && P.kind === q.k, `level: ${P.kind} on a ${level} sheet: ${tag}`);
        const lines = q.steps.map(x => strip(x.html)), body = lines.join(' | '), all = strip(q.html) + ' ' + strip(q.answerHtml) + ' ' + body;
        ok(!/NaN(?!O)|undefined|Infinity|null|object|[{}]|−|(^|[^\d.])-\d/.test(all), `junk: ${tag} ${body}`);
        // html and text say the same; formulae carry real subscripts
        ok(!/[A-Za-z)]\d/.test(strip(q.html).replace(/r\.t\.p\./g, '')), `subscript: a plain digit after a symbol: ${tag}`);
        ok(strip(q.html).replace(/\s/g, '').includes(q.text.split(' | ')[0].replace(/\s/g, '')), `html: the question html differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html ${strip(q.answerHtml)}: ${tag}`);
        ok(q.equation === true && q.unitGuard === true, `flags: ${tag}`);
        // atomic mass tiles: exactly the elements needed, each with its value
        ok(P.tiles.every(([e, a]) => AR[e] === a) && P.tiles.map(x => x[0]).sort().join() === P.need.slice().sort().join(), `tiles: ${P.tiles.map(x => x.join(' '))}, needed ${P.need}: ${tag}`);
        const tl = [...q.html.matchAll(/<span class="mo-tile (mo-k\d+)"><b>([A-Za-z]+)<\/b> ([\d.]+)<\/span>/g)];
        ok(tl.map(x => x[2] + ' ' + x[3]).join() === P.tiles.map(x => x.join(' ')).join(), `tiles: html differs: ${tag}`);
        ok(new Set(tl.map(x => x[1])).size === tl.length, `colour: two elements share a colour: ${tag}`);
        // the answer
        if (P.kind === 'emp') { const c = count(ascii(q.answerText)); ok(Object.keys(P.emp).length === Object.keys(c).length && Object.keys(c).every(e => c[e] === P.emp[e]), `value: ${q.answerText}, computed ${JSON.stringify(P.emp)}: ${tag}`); }
        else ok(ascii(q.answerText) === ascii(W[0]), `value: printed ${q.answerText}, computed ${W[0]}: ${tag}`);
        ok(W[1] === P.rnd, `sf: rounding ${W[1]} but the question says ${P.rnd}: ${tag}`);
        // the worked solution
        ok(lines[lines.length - 1] === 'answer = ' + q.answerText, `steps: the last line "${lines[lines.length - 1]}": ${tag}`);
        ok(P.rnd === /≈ .*\(3 s\.f\.\)/.test(body), `steps: rounding line: ${tag}`);
        for (const [, sum, tot] of body.matchAll(/M = ((?:[\d.]+ × [\d.]+|[\d.]+)(?: \+ (?:[\d.]+ × [\d.]+|[\d.]+))*) = ([\d.]+) g\/mol/g)) ok(Math.abs(sum.split(' + ').reduce((t, x) => t + x.split(' × ').reduce((a, b) => a * b, 1), 0) - +tot) < 1e-9, `steps: ${sum} = ${tot}: ${tag}`);
        if (/ cm³/.test(q.text)) ok(/convert/.test(body) && /÷ 1000 =/.test(body), `steps: cm³ not converted: ${tag}`);
        if (P.eq && P.kind !== 'lim') ok(/ratio/.test(body), `steps: no ratio step: ${tag}`);
        ok(((q.html.match(/<span class="mo-ext">([^<]*)</) || [])[1] || '') === (P.ext || ''), `extended: label ${P.ext || 'none'} expected: ${tag}`);
        // the drawing
        if (P.kind === 'Mr') ok(tl.length > 0, `figure: no tiles: ${tag}`);
        else if (P.kind === 'emp') ok(/class="mo-bar"/.test(q.html), `figure: no bar: ${tag}`);
        else {
          const f = (q.html.match(/<svg class="mo-fig[\s\S]*?<\/svg>/) || [''])[0]; ok(f, `figure: nothing drawn: ${tag}`);
          const lcd = [...f.matchAll(/class="mo-lcd[^"]*"[^>]*>([^<]*)</g)].map(x => x[1]), cap = [...f.matchAll(/class="mo-t ([^"]*)"[^>]*>([^<]*)</g)];
          if (P.lcd) ok(lcd.join('|') === P.lcd.join('|'), `figure: the balance reads ${lcd}, expected ${P.lcd}: ${tag}`);
          ok(lcd.every(x => / g$/.test(x)), `figure: a balance reads grams: ${tag}`);
          if (P.cap) ok(P.cap.every(c => cap.some(x => x[2] === c)), `figure: labels ${cap.map(x => x[2])}, expected ${P.cap}: ${tag}`);
          ok(cap.every(x => /\?/.test(x[2]) === /mo-un/.test(x[1])), `figure: the unknown is not pink: ${tag}`);
          if (!P.eq || P.kind === 'rm') ok(/\?/.test(f), `figure: no unknown shown: ${tag}`);
        }
        // ── the checker: accepted forms ──
        const acc = a => { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }, rej = (a, re) => { const r = q.check(a); ok(!r.correct && r.feedback.length > 8 && (!re || re.test(r.feedback)), `reject: "${a}" ${re || ''} (${r.feedback}): ${tag}`); };
        acc(q.answerText);
        if (P.kind === 'emp') { const c = P.emp, wr = o => Object.entries(o).map(([e, n]) => e + (n > 1 ? n : '')).join(''); acc(wr(c)); acc(Object.entries(c).reverse().map(([e, n]) => e + (n > 1 ? n : '')).join(''));
          const tw = q.check(wr(Object.fromEntries(Object.entries(c).map(([e, n]) => [e, 2 * n])))); ok(!tw.correct && tw.kind === 'simplify', `reject: doubled ratio: ${tag}`);
          rej(wr({ ...c, [Object.keys(c)[0]]: c[Object.keys(c)[0]] + 1 })); rej('Zz2'); rej(wr({ ...c, Pb: 3, I: 1 }), /elements/); continue; }
        if (P.kind === 'lim') { acc(P.lim); acc(NAMES[P.lim]); acc(NAMES[P.lim].toUpperCase()); rej(P.other, /in excess/); rej(NAMES[P.other], /in excess/); rej(sides(P.eq)[1][0][1], /product/); rej('banana'); continue; }
        if (P.std) { const [a, e] = [P.mant, P.pow]; [`${a}e${e}`, `${a} x 10^${e}`, `${a}*10^${e}`, `${a} × 10${uni(String(e), SUPS)}`, `${a}×10^${e} ${P.unit}`, `N = ${a} × 10^${e}`].forEach(acc);
          rej(`${a}e${e + 1}`, /power of ten/); rej(`${a} x 10^${e - 1}`, /power of ten/); rej(a, /power of ten/); rej(`${(+a * 1.3).toFixed(2)}e${e}`);
          const o = q.check(`${a}e${e} ${P.unit === 'atoms' ? 'molecules' : 'atoms'}`); ok(!o.correct && o.kind === 'unit', `units: atoms for molecules: ${tag}`); continue; }
        const v = W[0].replace(/ .*|%/g, ''), vv = fv(P.ans);
        [v, ' ' + v + ' ', ...({ mol: [v + ' moles', v + 'mol', 'n = ' + v], g: [v + 'g', v + ' grams', 'm = ' + v + ' g'], 'mol/dm³': [v + ' mol/dm3', v + ' mol/dm^3', v + ' mol dm-3', v + ' M', 'c = ' + v], 'dm³': [v + ' dm3', v + 'dm^3', v + ' litres', 'V = ' + v], '%': [v + ' %', v + ' percent'], '': ['Mr = ' + v] })[P.unit]].forEach(acc);
        if (P.rnd) { acc(vv.toPrecision(4)); acc(vv.toPrecision(5)); rej(vv.toPrecision(1)); }
        for (const w of [vv * 2, vv / 10, vv * 10, vv * 1.05]) { const a = P.rnd ? w.toPrecision(3) : String(+w.toPrecision(8)); if (!/e/.test(a) && Math.abs(+a - vv) > 0.006 * vv) rej(a); }
        const ou = { mol: 'g', g: 'mol', 'mol/dm³': 'mol', 'dm³': 'mol', '%': 'g', '': 'g/mol' }[P.unit], rw = q.check(v + ' ' + ou); ok(!rw.correct && rw.kind === 'unit', `units: "${v} ${ou}" accepted: ${tag}`);
        for (const [sv, re] of P.slips) { if (Math.abs(fv(sv) - vv) < 0.07 * vv || fv(sv) < 1e-4 || P.slips.some(y => y[0] !== sv && Math.abs(fv(y[0]) / fv(sv) - 1) < 0.006)) continue; const e = exact(sv), a = e !== null && sigOf(e) <= 5 ? e : sf3(sv)[0]; if (a !== e && sigOf(a) < 3) continue; const r = q.check(a); hints[0]++; if (re.test(r.feedback)) hints[1]++; // two slips can land on the same number: then either hint will do
          ok(!r.correct && !/^(Look again|Nearly|Round)/.test(r.feedback), `hint: slip ${a} not named ${re} (${r.feedback}): ${tag}`); }
      }
    }
  }
}
for (const l of L.LEVELS) { ok(LV[l].every(k => (stats[l].kinds[k] || 0) > 0.03 * stats[l].n), `${l}: mix (${JSON.stringify(stats[l].kinds)})`); ok(stats[l].rounded > 0.02 * stats[l].n && stats[l].rounded < 0.6 * stats[l].n, `sf: ${stats[l].rounded} of ${stats[l].n} ${l} answers rounded`); }

ok(hints[1] > 0.98 * hints[0], `hints: only ${hints[1]} of ${hints[0]} classic slips got their own hint`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25), a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) ok(!a[v].questions.some((q, i) => q.text === a[0].questions[i].text), `versions: version ${a[v].ver} copies version A ${seed}`);
  const c = L.parseCode(a[2].code); ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples and the classic slips ──
const RXN = e => SK.util.RX.find(x => x.eq === e), mk = z => SK.make({ ...z }, 'gold');
const is = (z, a, hints = [], good = []) => { const q = mk(z); ok(q && q.answerText === a, `make: ${JSON.stringify(z).slice(0, 90)} gives ${q && q.answerText}, expected ${a}`); if (!q) return null;
  hints.forEach(([x, re]) => { const r = q.check(x); ok(!r.correct && re.test(r.feedback), `hint: ${q.text} "${x}" (${r.feedback})`); }); good.forEach(x => ok(q.check(x).correct, `checker-accept: ${q.text} "${x}"`)); return q; };
is({ k: 'Mr', f: 'Ca(OH)2' }, '74', [['58', /after the bracket/], ['57', /after the bracket/], ['5', /number of atoms/]]);
is({ k: 'n', f: 'NaOH', m: '8' }, '0.2 mol', [['320', /do not multiply/], ['5', /Upside down/]], ['0.2', '.2 mol', '1/5']);
is({ k: 'n', f: 'O2', m: '8' }, '0.25 mol', [['0.5', /oxygen is O<sub>2|is <span class="mo-f">O<sub>2/]]);
is({ k: 'm', f: 'CaCO3', n: '0.25' }, '25 g', [['400', /do not divide/]]);
is({ k: 'N', f: 'CO2', n: '0.5' }, '3.01 × 10²³ molecules', [['1.204e24', /do not divide/], ['3.01', /power of ten/]], ['30.1e22']);
is({ k: 'c', f: 'NaOH', n: '0.05', V: '250' }, '0.2 mol/dm³', [['0.0002', /cm³ to dm³/], ['0.0125', /do not multiply/], ['5', /Upside down/]]);
is({ k: 'cm', f: 'NaOH', m: '4', V: '500' }, '0.2 mol/dm³', [['8', /g\/dm³/]]);
is({ k: 'pc', f: 'NH4NO3', e: 'N' }, '35%', [['17.5', /there are 2 N/], ['0.35', /fraction/]]);
is({ k: 'gm', f: 'CO2', m: '11' }, '6 dm³', [['264', /grams to moles/]]);
is({ k: 'gn', f: 'O2', V: '600', u: 'cm³' }, '0.025 mol', [['25', /cm³ to dm³/]]);
is({ k: 'rm', x: RXN('2Mg+O2=2MgO'), i: 0, j: 2, m: '4.8' }, '8 g', [['4.8', /moles/], ['0.2', /number of moles/]]);
is({ k: 'rm', x: RXN('Fe2O3+3CO=2Fe+3CO2'), i: 0, j: 2, m: '80' }, '56 g', [['28', /ratio/], ['14', /upside down/]]);
is({ k: 'lim', x: RXN('2Mg+O2=2MgO'), a: ['0.3', '0.2'], mol: 1 }, 'Mg', [['O2', /in excess/], ['MgO', /product/]], ['magnesium', 'mg'.toUpperCase()[0] + 'g']);
is({ k: 'limm', x: RXN('Fe+S=FeS'), a: ['11.2', '9.6'] }, '17.6 g', [['26.4', /excess/], ['20.8', /do not add/]]);
is({ k: 'yr', x: RXN('CaCO3=CaO+CO2'), i: 0, j: 1, m: '25', y: '10.5' }, '75%', [['42', /theoretical yield/], ['25', /lost/], ['0.75', /fraction/]]);
is({ k: 'emp', f: 'Fe2O3', v: ['11.2', '4.8'] }, 'Fe₂O₃', [['Fe3O2', /wrong way round/], ['Fe4O6', /smallest whole/], ['fe2o3', /capital/], ['FeO', /Look again/]], ['Fe2O3', 'O3Fe2', 'Fe₂O₃', 'Fe_2O_3']);
is({ k: 'emp', f: 'CH2O', v: ['40', '6.7', '53.3'], pc: 1 }, 'CH₂O', [['C6H12O6', /smallest whole/]]);
let q = mk({ k: 'm', f: 'CaCO3', n: '0.25' }), r = q.check('0.025 kg'); ok(!r.correct && r.kind === 'unit' && /right in kg/.test(r.feedback), 'units: 0.025 kg named');
q = mk({ k: 'gv', f: 'CO2', n: '0.5' }); r = q.check('12000 cm3'); ok(!r.correct && r.kind === 'unit' && /right in cm³/.test(r.feedback), 'units: 12000 cm³ named');
const probes = [q, mk({ k: 'Mr', f: 'Ca(OH)2' }), mk({ k: 'N', f: 'CO2', n: '0.5' }), mk({ k: 'emp', f: 'Fe2O3', v: ['11.2', '4.8'] }), mk({ k: 'lim', x: RXN('2Mg+O2=2MgO'), a: ['0.3', '0.2'], mol: 1 })];
let sR = 24680; const rnd = () => { sR = (sR * 1103515245 + 12345) % 2147483648; return sR / 2147483648; };
const CH = '0123456789-−+,./ eExX×*^()molgdc³²₂FeOMgH%_=';
for (let i = 0; i < 4000; i++) { let s = ''; const len = 1 + Math.floor(rnd() * 12); for (let j = 0; j < len; j++) s += CH[Math.floor(rnd() * CH.length)];
  for (const p of probes) { let res; try { res = p.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && res.feedback.length > 3, `fuzz: check("${s}") on ${p.k} threw or said nothing`); } }
for (const bad of ['', '   ', 'abc', '3,5', '1/0', '--5', '9'.repeat(60), '3 furlongs']) for (const p of probes) { const x = p.check(bad); ok(x && !x.correct && x.feedback.length > 3, `fuzz: "${bad}" on ${p.k}`); }

// ── 4. online marking: the skill reads units itself (q.unitGuard, so units.js leaves it alone) ──
require(path.join(DIR, 'units.js'));
for (const lv of L.LEVELS) for (let k = 0; k < 30; k++) for (const x of L.sheet(SK, { seed: 'UNIT' + k, level: lv, n: 12 }).questions) ok(x.unitGuard === true && x.check(x.answerText).correct, `units: ${x.answerText} rejected online`);

// ── topics: the page lists the same names, a chosen topic stays on the sheet and in its code ──
const front = fs.readFileSync(path.join(__dirname, '../content/worksheets/science/chemistry/moles.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(front && JSON.stringify(JSON.parse(front[1])) === JSON.stringify(SK.topics.map(t => t.name)), 'topics: the page lists other names than the skill');
const KT = { Mr: '1', n: '2', m: '2', N: '3', nN: '3', mN: '3', c: '4', cm: '4', cn: '4', cg: '4', pc: '5', emp: '5', gv: '6', gn: '6', gm: '6', rm: '7', lim: '8', limm: '8', yt: '9', yr: '9' };
for (const [level, all] of [['bronze', '12'], ['silver', '3456'], ['gold', '5789']]) for (const mix of all) for (let s = 0; s < 15; s++) for (const sh of L.sheets(SK, { seed: 'TOP' + s, level, n: 20, v: 2, mix }))
  ok(sh.code.endsWith('-' + mix) && sh.questions.every(q => KT[q.k] === mix) && new Set(sh.questions.map(q => q.text)).size === 20, `topics: ${sh.code} repeats a question or holds another topic`);

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'moles.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 37 * 1024, `size: moles.js is ${bytes} bytes (budget 37 KB: 20 kinds of question, nine topics, reactions, names and drawings)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function']) ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-moles: ${L.LEVELS.map(l => stats[l].n + ' ' + l).join(', ')} questions recomputed exactly (BigInt fractions); rounded to 3 s.f.: ${L.LEVELS.map(l => stats[l].rounded).join(', ')}; ${SK.util.RX.length} balanced equations; silver ${JSON.stringify(stats.silver.kinds)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
