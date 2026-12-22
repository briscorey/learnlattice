// Energy calculations generator: every answer, every level, every drawing's labels read back, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("A football of mass 430 g
// moves at 20 m/s. Find its kinetic energy in J.", "A roller coaster car starts from rest at the top of a 40 m hill and
// rolls to the top of a 15 m hill. ...") is read here and worked out here with exact BigInt fractions, this file's own
// unit factors and an exact integer square root for speeds. The printed answer is compared with a value formatted here:
// exact when it has at most 3 significant figures, otherwise rounded to the 3 significant figures the question then
// states. The numbers must also be sensible (running speeds, lift heights, kettle times), and every number on a drawing
// must be one in the question. Run: node tests/worksheets-energy.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'energy.js'));
const SK = L.skills.energy;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const norm = t => String(t).replace(/\s+/g, ' ').trim();
const strip = h => norm(String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<span class="enj-ext">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, ' '));
const flat = h => norm(String(h).replace(/<[^>]+>/g, '')); // tags removed without a gap (Eₖ stays "Ek")

// ── exact fractions, BigInt ──
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const k = gcd(n, d) || 1n; return { n: n / k, d: d / k }; }
const D = s => { const [w, f = ''] = String(s).replace(/\s/g, '').split('.'); return R(BigInt(w + f), 10n ** BigInt(f.length)); };
const mu = (...a) => a.reduce((x, y) => R(x.n * y.n, x.d * y.d)), dv = (a, b) => R(a.n * b.d, a.d * b.n), ad = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d), sb = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
const fv = a => Number(a.n) / Number(a.d);
function isqrt(n) { if (n < 2n) return n; let x = 1n << BigInt((n.toString(2).length + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
// √(n/d): exact when it is one, otherwise cut (never rounded) to 24 decimal places, which is enough to round to 3 s.f.
function rt(a) { const n = isqrt(a.n), d = isqrt(a.d); if (n * n === a.n && d * d === a.d) return R(n, d); const r = R(isqrt(a.n * 10n ** 48n / a.d), 10n ** 24n); r.surd = true; return r; }
function exact(a) { // a terminating decimal, shortest form, or null
  if (a.surd) return null;
  let k = 0n; while ((10n ** k) % a.d) { k++; if (k > 12n) return null; }
  const v = a.n * (10n ** k) / a.d, s = v.toString().padStart(Number(k) + 1, '0');
  return k ? (s.slice(0, -Number(k)) + '.' + s.slice(-Number(k))).replace(/\.?0+$/, '') : s;
}
const sigOf = s => { const d = s.replace('.', '').replace(/^0+/, ''); return s.includes('.') ? d.length : (d.replace(/0+$/, '').length || 1); };
function sf3(a) { // round half up to 3 significant figures: [text, exactly half way]
  const ge = e => e >= 0 ? a.n >= a.d * 10n ** BigInt(e) : a.n * 10n ** BigInt(-e) >= a.d; // a >= 10^e
  let e = 0; if (ge(0)) { while (ge(e + 1)) e++; } else { while (!ge(e)) e--; }
  const p = 2 - e, N = p >= 0 ? a.n * 10n ** BigInt(p) : a.n, Dd = p >= 0 ? a.d : a.d * 10n ** BigInt(-p);
  let q = N / Dd; const r = N % Dd, half = 2n * r === Dd; if (2n * r >= Dd) q++;
  const s = q.toString();
  return [p > 0 ? (p >= s.length ? '0.' + '0'.repeat(p - s.length) + s : s.slice(0, s.length - p) + '.' + s.slice(s.length - p)) : s + '0'.repeat(-p), half];
}
const U = { kg: R(1), g: R(1, 1000), m: R(1), km: R(1000), J: R(1), kJ: R(1000), W: R(1), kW: R(1000), s: R(1), min: R(60) };
const B = (v, u) => mu(D(v), U[u]);
const G = R(49, 5), TWO = R(2), HUN = R(100), TEN = R(10), ONE = R(1); // g = 9.8 N/kg
// real materials (J/kg °C), typed again here
const SHC = { water: 4200, aluminium: 900, copper: 385, iron: 450, 'olive oil': 1970, concrete: 880 }, METALS = [900, 385, 450, 130];

const Nn = '(\\d[\\d ]*(?:\\.\\d+)?)', rx = s => new RegExp('^' + s.replace(/#/g, Nn) + '$');
const within = (v, lo, hi, what) => { const x = typeof v === 'number' ? v : fv(v); if (!(x >= lo && x <= hi)) throw new Error(`${what} ${x} is not sensible (${lo} to ${hi})`); };
const SPEED = { cyclist: [4, 12], runner: [3, 9], car: [8, 30], football: [10, 30], 'tennis ball': [20, 50], skateboarder: [2, 7] };
const WHO = '(cyclist and bike|runner|car|football|tennis ball|skateboarder)';
const whose = w => ({ 'cyclist and bike': 'their', runner: 'the runner’s', skateboarder: 'the skateboarder’s' })[w] || 'its';
const HMAX = { crane: [5, 30], drone: [20, 100], books: [1.1, 2.1], lift: [6, 40], climber: [4, 25], hiker: [200, 900] };
function readQ(t) {
  let m, P;
  const rnd = / Give your answer to 3 significant figures\.$/.test(t); t = t.replace(/ Give your answer to 3 significant figures\.$/, '');
  const hasG = / Use g = 9\.8 N\/kg\.$/.test(t); t = t.replace(/ Use g = 9\.8 N\/kg\.$/, '');
  const out = (e, u) => dv(e, U[u]), big = (e, u, hi) => { if ((u === hi) !== (fv(e) >= 1e4)) throw new Error('wrong size of unit asked for: ' + t); };
  if ((m = t.match(rx(`An? ${WHO} of (?:total )?mass # (kg|g) (?:moves?|runs|travels) at # m/s\\. Find (.+) kinetic energy in (J|kJ)\\.`)))) {
    const [, w, a, au, v, ps, u] = m, M = B(a, au), V = D(v), e = dv(mu(M, V, V), TWO); within(V, ...SPEED[w.replace(' and bike', '')], w + ' speed'); big(e, u, 'kJ');
    if (ps !== whose(w)) throw new Error('possessive: ' + t);
    P = { kind: 'ek', ans: out(e, u), unit: u, g: false, slips: [[out(mu(e, TWO), u), /½/], [out(dv(mu(M, V), TWO), u), /Square the speed/], [out(mu(M, V), u), /v × v/], [au === 'g' && out(mu(e, R(1000)), u), /g to kg/]] };
  } else if ((m = t.match(rx('A crane lifts an? # (kg) load of bricks through # (m)\\. Find the gravitational potential energy (it gains) in (J|kJ)\\.'))) || (m = t.match(rx('A drone of mass # (g) rises # (m)\\. Find the gravitational potential energy (it gains) in (J|kJ)\\.')))
    || (m = t.match(rx('# (g) of books are lifted # (m) from the floor to a shelf\\. Find the gravitational potential energy (they gain) in (J|kJ)\\.'))) || (m = t.match(rx('A lift and its passengers have a total mass of # (kg)\\. They rise # (m)\\. Find the gravitational potential energy (they gain) in (J|kJ)\\.')))
    || (m = t.match(rx('A climber of mass # (kg) climbs # (m) up a cliff\\. Find the gravitational potential energy (the climber gains) in (J|kJ)\\.'))) || (m = t.match(rx('A hiker of mass # (kg) walks up a mountain to a point # (km) higher\\. Find the gravitational potential energy (the hiker gains) in (J|kJ)\\.')))) {
    const [, a, au, h, hu, , u] = m, M = B(a, au), H = B(h, hu), e = mu(M, G, H), k = Object.keys(HMAX).find(x => t.includes(x)); within(H, ...HMAX[k], k + ' height'); big(e, u, 'kJ');
    P = { kind: 'ep', ans: out(e, u), unit: u, g: true, slips: [[out(mu(M, H), u), /forget g/], [out(mu(M, H, TEN), u), /g = 10/], [au === 'g' && out(mu(e, R(1000)), u), /g to kg/], [hu === 'km' && out(dv(e, R(1000)), u), /km to m/]] };
  } else if ((m = t.match(rx('A (?:shopper pushes a trolley|worker pushes a crate|child pulls a sledge along level snow) with a (?:horizontal )?force of # N for # (m|km)(?: across a floor)?\\. Find the work done by this force in (J|kJ)\\.')))
    || (m = t.match(rx('A (?:cyclist rides|car travels) # (m|km) on a flat road with a constant driving force of # N\\. Find the work done by this force in (J|kJ)\\.')) ) && (m = [m[0], m[3], m[1], m[2], m[4]])) {
    const [, f, d, du, u] = m, e = mu(D(f), B(d, du)); big(e, u, 'kJ'); within(D(f), 15, 600, 'force');
    P = { kind: 'w', ans: out(e, u), unit: u, g: false, slips: [[u === 'kJ' && e, /in J/]] };
  } else if ((m = t.match(rx('(A student running upstairs|A lift motor|The motor of an electric bike) (?:does|transfers) # (J|kJ) of (work|energy) in # (s|min)\\. Find (.+) power in (W|kW)\\.')))) {
    const [, w, e, eu, , s, su, , u] = m, E = B(e, eu), S = B(s, su), p = dv(E, S); big(p, u, 'kW');
    within(p, ...({ 'A student running upstairs': [180, 520], 'A lift motor': [3800, 18500], 'The motor of an electric bike': [110, 265] })[w], w + ' power');
    P = { kind: 'p', ans: out(p, u), unit: u, g: false, slips: [[su === 'min' && out(mu(p, R(60)), u), /minutes to seconds/], [out(dv(S, E), u), /Upside down/], [u === 'kW' && p, /in W/]] };
  } else if ((m = t.match(rx('A crane lifts an? # kg load of bricks through # m in # s\\. Find the crane’s useful power in (W|kW)\\.'))) || (m = t.match(rx('A student of mass # kg runs up stairs to a floor # m higher in # s\\. Find the student’s useful power in (W|kW)\\.')))) {
    const E = mu(D(m[1]), G, D(m[2])), p = dv(E, D(m[3])); big(p, m[4], 'kW'); within(p, 150, 9000, 'power'); if (/student/.test(t)) within(p, 150, 600, 'student power');
    P = { kind: 'pl', ans: out(p, m[4]), unit: m[4], g: true, slips: [[out(E, m[4]), /divide by the time/], [out(dv(mu(D(m[1]), D(m[2])), D(m[3])), m[4]), /forget g/]] };
  } else if ((m = t.match(rx('(An? [\\w ]+?) takes in # J of energy\\. It (?:wastes|usefully transfers) # J(.*)\\. Find its efficiency as a (percentage|decimal)\\.')))) {
    const I = D(m[2]), ws = / wastes /.test(t), O = ws ? sb(I, D(m[3])) : D(m[3]), e = dv(O, I), pc = m[5] === 'percentage', k = pc ? HUN : ONE;
    P = { kind: 'ef', ans: mu(e, k), unit: pc ? '%' : '', g: false, dev: [m[1], fv(e) * 100], sankey: fv(e), slips: [[mu(dv(I, O), k), /Upside down/], [mu(dv(sb(I, O), I), k), /wasted share/], [pc ? e : mu(e, HUN), pc ? /× 100/ : /÷ 100/]] };
  } else if ((m = t.match(rx('(An? [\\w ]+?) is # ?% efficient\\. It takes in # J of energy\\. Find the energy it (wastes|usefully transfers .+) in J\\.')))) {
    const I = D(m[3]), p = dv(D(m[2]), HUN), O = mu(I, p), Wd = sb(I, O), ws = m[4] === 'wastes';
    P = { kind: 'eu', ans: ws ? Wd : O, unit: 'J', g: false, dev: [m[1], fv(p) * 100], sankey: fv(p), slips: [[ws ? O : Wd, ws ? /useful energy/ : /wasted energy/], [mu(I, D(m[2])), /÷ 100/]] };
  } else if ((m = t.match(rx('(.+) from # °C to # °C\\. The specific heat capacity of ([a-z ]+) is # J/kg °C\\. Find the energy (.+) in (J|kJ)\\.')))) {
    const a = m[1].match(rx('.*?# (kg|g) .*')), mat = m[4], T1 = D(m[2]), T2 = D(m[3]), dT = sb(T2, T1), e = mu(B(a[1], a[2]), D(m[5]), dT);
    if (SHC[mat] !== +m[5]) throw new Error('specific heat capacity of ' + mat + ': ' + t); if (!m[1].includes(mat)) throw new Error('material: ' + t);
    if (m[6] !== 'transferred to the ' + mat || !(dT.n > 0n)) throw new Error('heating: ' + t); if (mat === 'water') within(T2, 1, 100, 'water temperature'); big(e, m[7], 'kJ');
    P = { kind: 'sh', ans: out(e, m[7]), unit: m[7], g: false, slips: [[out(mu(B(a[1], a[2]), D(m[5]), T2), m[7]), /final temperature/], [a[2] === 'g' && out(mu(e, R(1000)), m[7]), /g to kg/]] };
  } else if ((m = t.match(rx(`An? ${WHO} of (?:total )?mass # (kg|g) (?:has|have) # (J|kJ) of kinetic energy\\. Find (.+) speed in m/s\\.`)))) {
    const X = dv(mu(TWO, B(m[4], m[5])), B(m[2], m[3])), v = rt(X), lim = SPEED[m[1].replace(' and bike', '')]; within(v, lim[0] * 0.93, lim[1] * 1.07, m[1] + ' speed');
    if (m[6] !== whose(m[1])) throw new Error('possessive: ' + t);
    P = { kind: 'rv', ans: v, unit: 'm/s', g: false, slips: [[X, /square root/], [rt(dv(X, TWO)), /forget the 2/], [m[5] === 'kJ' && rt(dv(X, R(1000))), /kJ to J/]] };
  } else if ((m = t.match(rx('(.*?)# (kg|g)(.*?)# (J|kJ) of gravitational potential energy(.*)\\. Find the height (it rises|they rise|they are lifted|climbed) in m\\.')))) {
    const M = B(m[2], m[3]), E = B(m[5], m[6]), h = dv(E, mu(M, G)), k = Object.keys(HMAX).find(x => t.includes(x)); within(h, HMAX[k][0] * 0.94, HMAX[k][1] * 1.06, k + ' height');
    P = { kind: 'rh', ans: h, unit: 'm', g: true, slips: [[dv(E, M), /forget g/], [dv(mu(M, G), E), /Upside down/], [m[6] === 'kJ' && dv(h, R(1000)), /kJ to J/]] };
  } else if ((m = t.match(rx('(A kettle holding # (kg) of water|A # (kg) block of (?:aluminium|copper|iron)) at # °C is given # (J|kJ) of energy\\. The specific heat capacity of ([a-z]+) is # J/kg °C\\. Find its (temperature rise|final temperature) in °C\\.')))) {
    const M = D(m[2] || m[4]), T1 = D(m[6]), E = B(m[7], m[8]), c = D(m[10]), d = dv(E, mu(M, c)), fin = m[11] === 'final temperature'; if (SHC[m[9]] !== +m[10] || !m[1].includes(m[9])) throw new Error('specific heat capacity: ' + t);
    if (m[9] === 'water') within(ad(T1, d), 20, 99, 'water temperature');
    P = { kind: 'rt', ans: fin ? ad(T1, d) : d, unit: '°C', g: false, rise: !fin, slips: [[fin ? d : ad(T1, d), fin ? /Add it to/ : /final temperature/], [dv(mu(M, c), E), /Upside down/]] };
  } else if ((m = t.match(rx('A # kg metal block needs # (J|kJ) of energy to warm up from # °C to # °C\\. Find the specific heat capacity of the metal in J/kg °C\\.')))) {
    const d = sb(D(m[5]), D(m[4])), c = dv(B(m[2], m[3]), mu(D(m[1]), d)); if (!METALS.includes(fv(c))) throw new Error('not a real metal: ' + t);
    P = { kind: 'rc', ans: c, unit: 'J/kg °C', g: false, slips: [[dv(B(m[2], m[3]), mu(D(m[1]), D(m[5]))), /final temperature/]] };
  } else if ((m = t.match(rx('(A diver steps off a platform|A stone is dropped from rest from a bridge|A drop-tower ride starts from rest and falls freely through) # m(?: above (?:the water|a river))?\\. There is no air resistance\\. Find (the diver’s|its) speed just before (.+) in m/s\\.')))) {
    const h = D(m[2]), X = mu(TWO, G, h); within(h, ...(/diver/.test(t) ? [3, 10]  : /bridge/.test(t) ? [8, 30] : [15, 50]), 'drop');
    P = { kind: 'dr', ans: rt(X), unit: 'm/s', g: true, slips: [[X, /square root/], [rt(mu(G, h)), /forget the 2/], [rt(mu(R(20), h)), /g = 10/]] };
  } else if ((m = t.match(rx('A roller coaster car starts from rest at the top of an? # m hill and rolls (?:down to ground level|to the top of an? # m hill)\\. There is no friction or air resistance\\. Find its speed there in m/s\\.')))) {
    const a = D(m[1]), b = D(m[2] || 0), X = mu(TWO, G, sb(a, b)); within(a, 20, 60, 'hill'); within(b, 0, fv(a) * 0.8, 'second hill');
    P = { kind: 'rc2', ans: rt(X), unit: 'm/s', g: true, slips: [[X, /square root/], [m[2] && rt(mu(TWO, G, a)), /height it has lost/], [rt(dv(X, TWO)), /forget the 2/], [m[2] && rt(mu(TWO, G, b)), /height it has lost/]] };
  } else if (/% efficient/.test(t) && (m = t.match(/^(.+ efficient)\. (?:Find the overall efficiency as a percentage\.|Find the energy that ends up (.+) in J for every ([\d ]+) J that goes in\.)$/))) {
    const ps = [...m[1].matchAll(/(\d+)% efficient/g)].map(x => D(x[1])); if (ps.length < 2 || ps.length > 3) throw new Error('stages: ' + t);
    const pr = ps.map(p => dv(p, HUN)).reduce((x, y) => mu(x, y)), I = m[3] ? D(m[3]) : HUN;
    P = { kind: 'ch', ans: mu(pr, I), unit: m[3] ? 'J' : '%', g: false, slips: [[mu(dv(ps.reduce(ad), R(100 * ps.length)), I), /average/], [!m[3] && pr, /× 100/]] };
  } else if ((m = t.match(rx('A # W kettle heats # kg of water from # °C to 100 °C\\. The specific heat capacity of water is 4200 J/kg °C\\. (?:The kettle is # ?% efficient|All of the energy goes to the water)\\. Find the time this takes in s\\.')))) {
    const p = m[4] ? dv(D(m[4]), HUN) : ONE, E = mu(D(m[2]), R(4200), sb(HUN, D(m[3]))), s = dv(E, mu(D(m[1]), p)); within(s, 40, 480, 'kettle time');
    P = { kind: 'kt', ans: s, unit: 's', g: false, slips: [[m[4] && dv(E, D(m[1])), /% of the power/], [dv(mu(D(m[1]), p), E), /Upside down/]] };
  } else if ((m = t.match(rx('# (kg|g) of hot water at # °C is mixed with # (kg|g) of cold water at # °C\\. No energy is lost to the surroundings\\. Find the final temperature in °C\\.')))) {
    const a = D(m[1]), T1 = D(m[3]), b = D(m[4]), T2 = D(m[6]), T = dv(ad(mu(a, T1), mu(b, T2)), ad(a, b)); if (m[2] !== m[5] || m[1] === m[4]) throw new Error('masses: ' + t); within(T, fv(T2), fv(T1), 'mixture');
    P = { kind: 'mx', ans: T, unit: '°C', g: false, ext: true, slips: [[dv(ad(T1, T2), TWO), /average/], [dv(ad(mu(b, T1), mu(a, T2)), ad(a, b)), /swapped/]] };
  } else throw new Error('unknown question ' + t);
  if (P.g !== hasG) throw new Error('g = 9.8 N/kg ' + (P.g ? 'missing' : 'not needed') + ': ' + t);
  P.rnd = rnd; P.slips = P.slips.filter(x => x[0]);
  return P;
}
// each machine's usual efficiency (%), typed again here
const DEV = { 'An LED lamp': [30, 45], 'A filament lamp': [4, 6], 'An electric motor': [75, 95], 'A kettle': [80, 92], 'A phone charger': [75, 90], 'A petrol engine': [20, 35], 'A solar panel': [15, 22], 'A wind turbine': [30, 45], 'A gas boiler': [85, 94], 'An electric fan': [50, 80] };
function want(P) {
  const e = exact(P.ans);
  if (e !== null && sigOf(e) <= 3) return [e, false];
  const [s, half] = sf3(P.ans); if (half) throw new Error('exactly half way: ' + fv(P.ans));
  return [s, true];
}
const LV = { bronze: ['ek', 'ep', 'w'], silver: ['p', 'pl', 'ef', 'eu', 'sh'], gold: ['rv', 'rh', 'rt', 'rc', 'dr', 'rc2', 'ch', 'kt', 'mx'] };
const FAMILY = { ek: 'move', rv: 'move', ep: 'high', rh: 'high', pl: 'high', w: 'push', p: 'work', ef: 'sankey', eu: 'sankey', sh: 'heat', rt: 'heat', rc: 'heat', kt: 'heat', dr: 'fall', rc2: 'coaster', ch: 'chain', mx: 'mix' };

// ── 1. every answer, every level, many seeds ──
const SEEDS = 90, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, figs: 0, rounded: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const text = norm(q.text), at = norm(q.answerText), tag = `${level} ${sh.code} Q${q.num} ${text} -> ${at}`;
        let P, W;
        try { P = readQ(text); W = want(P); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        const all = q.html + q.answerHtml + q.steps.map(x => x.html).join('');
        ok(!/NaN|undefined|Infinity|null|−0(?![.\d])|(^|[^\d])-0(?![.\d])|e[+-]\d/.test(all.replace(/<[^>]*>/g, ' ')) && !/NaN|undefined|Infinity/.test(all), `junk: NaN, undefined or −0 printed: ${tag}`);
        ok(strip(q.html) === text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === at, `html: the answer html: ${tag}`);
        ok(!/\ba (8|11 |18 )|\ban (?!8|11 |18 |[aeiouAEIOUL])/i.test(text.replace(/8 °C is/, '')), `article: a or an before a number: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        ok(P.ans.n > 0n, `value: not positive: ${tag}`);
        ok(W[1] === P.rnd, `sf: the question ${P.rnd ? 'asks for 3 s.f. but the answer is exact' : 'needs 3 s.f. but does not say so'}: ${tag}`);
        if (W[1]) st.rounded++;
        const suf = P.unit === '%' ? '%' : P.unit ? ' ' + P.unit : '';
        ok(at.replace(/(\d) (?=\d)/g, '$1') === W[0] + suf, `value: printed ${at}, computed ${W[0]}${suf}: ${tag}`);
        ok(LV[level].includes(P.kind), `level: ${P.kind} on a ${level} sheet: ${tag}`);
        ok(/enj-ext/.test(q.html) === !!P.ext, `challenge: the label ${P.ext ? 'missing' : 'shown'}: ${tag}`);
        if (P.dev) { const r = DEV[P.dev[0]]; ok(r && P.dev[1] >= r[0] - 1e-9 && P.dev[1] <= r[1] + 1e-9, `efficiency: ${P.dev[0]} at ${P.dev[1]}%: ${tag}`); }
        // the worked solution ends with the answer and rounds where it should
        const lines = q.steps.map(x => flat(x.html.replace('enj-chip">', 'enj-chip">').replace('</span><span', '</span> <span'))), body = lines.join(' | ');
        ok(lines[lines.length - 1] === 'answer = ' + at, `steps: the last line "${lines[lines.length - 1]}": ${tag}`);
        if (P.rnd) ok(body.includes('≈ ' + at + ' (3 s.f.)'), `steps: no rounding line: ${tag}`);
        else ok(!/3 s\.f\./.test(body), `steps: rounds an exact answer: ${tag}`);
        ok(/formula/.test(body), `steps: no formula: ${tag}`);
        if (/ \d[\d.]* (g|km) /.test(text) && P.kind !== 'mx') ok(/convert \d[\d.]* (g ÷ 1000|km × 1000) = /.test(body), `steps: g or km not converted: ${tag}`);
        if (/ min\./.test(text)) ok(/min × 60 = /.test(body), `steps: minutes not converted: ${tag}`);
        // every "a × b = c" or "a ÷ b = c" of plain numbers printed in a step is true (to the figures shown)
        for (const x of body.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').matchAll(/(?<![\d.√²×÷−+] ?)(\d[\d.]*)(?: (?:J|W|kg|m|g|km|kJ|s|min|N|m\/s))? ([×÷]) (\d[\d.]*)(?: (?:J|W|s|m|kg))? = (\d[\d.]*)(…?)(?![\d.]| ×| ÷)/g)) {
          const v = x[2] === '×' ? x[1] * x[3] : x[1] / x[3]; ok(Math.abs(v - x[4]) <= (x[5] ? 2e-4 : 1e-9) * v, `steps: "${x[0]}" is false: ${tag}`);
        }
        // ── the drawing: the right family, and every number on it is in the question ──
        const svg = (q.html.match(/<svg class="enj-fig enj-f-([a-z]+)"[^>]*>([\s\S]*?)<\/svg>/) || []);
        if (!ok(svg[1] === FAMILY[P.kind], `figure: ${svg[1]} drawn for ${P.kind}: ${tag}`)) continue;
        st.figs++;
        const texts = [...svg[2].matchAll(/<text class="enj-t ([^"]*)"[^>]*>([^<]*)<\/text>/g)].map(x => [x[1], norm(x[2])]);
        ok(texts.some(x => x[1].includes('?')) || ['ek', 'ep', 'w', 'p', 'pl', 'sh', 'rc', 'kt', 'ef'].includes(P.kind), `figure: the unknown is not shown: ${tag}`);
        ok(texts.every(x => x[1].includes('?') === /enj-un/.test(x[0])), `figure: the unknown is not marked pink: ${tag}`);
        const inQ = text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1') + (P.kind === 'ch' ? ' 100% in' : '');
        for (const [, x] of texts) for (const nn of x.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').match(/\d[\d.]*/g) || [])
          ok(new RegExp('(^|[^\\d.])' + nn.replace('.', '\\.') + '(?![\\d]|\\.\\d)').test(inQ), `figure: the label "${x}" is not in the question: ${tag}`);
        for (const [, x] of texts) ok(x.length <= 26, `figure: the label "${x}" is too long: ${tag}`);
        if (P.sankey) { // the useful arrow and the input, to scale
          const inp = +svg[2].match(/enj-si" x="10" y="30" width="\d+" height="([\d.]+)"/)[1], u = svg[2].match(/enj-su" d="M\d+ 30H168V24L184 ([\d.]+) /)[1];
          ok(Math.abs((u - 30) * 2 / inp - P.sankey) < 0.002, `figure: the Sankey arrow is not to scale: ${tag}`);
        }
        // ── accepted forms ──
        const v = W[0], u = P.unit, forms = [q.answerText, at, ' ' + at + ' ', v, v + u];
        forms.push(...({ J: [v + ' joules', v + 'j'], kJ: [v + ' kj', v + ' kilojoules'], W: [v + ' watts', v + 'w', 'P = ' + v], kW: [v + ' kw'], m: [v + ' metres', v + 'm', 'h = ' + v], 'm/s': [v + ' ms-1', v + 'm/s', 'v = ' + v, v + ' metres per second'], s: [v + ' seconds', v + 's', 't = ' + v],
          '%': [v + ' %', v + ' percent'], '': ['efficiency = ' + v], '°C': [v + ' °c', v + 'c', v + ' degrees C'], 'J/kg °C': [v + ' J/kg°C', v + ' J/kg C', v + ' J/(kg °C)'] })[u]);
        if (P.rise) forms.push(v + ' K');
        if (P.rnd) forms.push(fv(P.ans).toFixed(6), String(+fv(P.ans).toPrecision(5)));
        if (+v >= 1000 && !v.includes('.')) forms.push(v.replace(/(\d)(?=(\d{3})+$)/, '$1,'), v.replace(/(\d)(?=(\d{3})+$)/, '$1 '));
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // ── wrong answers: never correct, always a hint ──
        const vv = fv(P.ans);
        for (const w of [vv * 2, vv / 10, vv * 10, vv * 1.13]) {
          const s2 = String(+w.toPrecision(P.rnd ? 3 : 8)), r = q.check(s2);
          if (Math.abs(+s2 - vv) < 1e-9 * vv) continue;
          ok(!r.correct && r.feedback.length > 15, `reject: "${s2}" accepted or no hint: ${tag}`);
        }
        if (P.rnd) { const s2 = String(+vv.toPrecision(2)), r = q.check(s2); if (+s2 !== +v) ok(!r.correct && r.feedback.length > 15, `round: 2 s.f. not asked for 3: ${tag}`); }
        // the classic slips, named
        for (const [sv, re] of P.slips) {
          if (Math.abs(fv(sv) - vv) < 0.011 * vv) continue;
          const others = P.slips.filter(x => x[0] !== sv && Math.abs(fv(x[0]) - fv(sv)) < 0.006 * fv(sv));
          const s3 = (e => e !== null && sigOf(e) <= 4 ? e : sf3(sv)[0])(exact(sv)), r = q.check(s3);
          if (/^\d+0$/.test(s3) && exact(sv) !== s3) continue; // rounds to a whole number ending in 0: too coarse to name
          if (P.rnd && sigOf(s3) < 3 && Math.abs(+s3 - vv) <= 0.06 * vv) continue; // two figures close to the answer: asked for 3 s.f. instead
          ok(!r.correct && (re.test(r.feedback) || others.some(x => x[1].test(r.feedback))), `hint: slip ${s3} not named ${re} (${r.feedback}): ${tag}`);
        }
        // a wrong unit is never right; the right value in another unit is named
        const other = { J: 'W', kJ: 'J', W: 'J', kW: 'W', m: 's', 'm/s': 'm', s: 'm', '%': 'J', '': 'J', '°C': 'J', 'J/kg °C': 'J' }[u];
        const rw = q.check(v + ' ' + other); ok(!rw.correct && rw.kind === 'unit', `units: "${v} ${other}" accepted: ${tag}`);
        const cv = { kJ: [1000, 'J'], kW: [1000, 'W'], '%': [0.01, ''], '': [100, '%'], m: [100, 'cm'], s: [1 / 60, 'min'] }[u];
        if (cv && cv[1]) { const r = q.check(+(vv * cv[0]).toPrecision(7) + ' ' + cv[1]); ok(!r.correct && r.kind === 'unit' && /That is right/.test(r.feedback), `units: the right value in ${cv[1]} is not named (${r.feedback}): ${tag}`); }
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
for (const l of L.LEVELS) { ok(LV[l].every(k => share(l, k) > 0.025), `mix: ${l} (${JSON.stringify(stats[l].kinds)})`); ok(stats[l].rounded > 0.1 * stats[l].n && stats[l].rounded < 0.6 * stats[l].n, `sf-share: ${stats[l].rounded} of ${stats[l].n} ${l} answers rounded`); }

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const fl = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(fl(a) === fl(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples and the classic slips ──
const mk = z => SK.make(Object.assign({}, z), 'gold'), g = (s, u) => ({ s, u });
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(r.feedback), `hint: ${qq.text} "${a}" ${msg} (got: ${r.feedback})`); };
const acc = (qq, list) => list.forEach(a => ok(qq.check(a).correct, `checker-accept: ${qq.text} accepts "${a}"`));
const T = { a: 'foot', t: (m, x) => /m\/s/.test(x) ? `A football of mass ${m} moves at ${x}.` : `A football of mass ${m} has ${x} of kinetic energy.` };
const say = (qq, a, msg) => ok(qq && norm(qq.answerText) === a, `make: ${msg} (got ${qq && qq.answerText})`);
q = mk({ k: 'ek', w: T, m: g('400', 'g'), v: '20' }); say(q, '80 J', '½ × 0.4 × 20² = 80 J'); hint(q, '80000', /g to kg/, 'g kept'); hint(q, '160', /½/, 'no ½'); hint(q, '4', /Square the speed/, 'not squared'); hint(q, '16', /Only the speed/, 'all squared');
acc(q, ['80', '80 J', '80j', '80 joules', 'Ek = 80', 'E = 80', '80.0']); r = q.check('0.08 kJ'); ok(!r.correct && r.kind === 'unit' && /right in kJ/.test(r.feedback), 'units: 0.08 kJ for 80 J named');
q = mk({ k: 'ep', w: { a: 'climb', t: (m, h) => `A climber of mass ${m} climbs ${h} up a cliff.`, p: 'the climber gains' }, m: g('60', 'kg'), h: g('15', 'm') }); say(q, '8820 J', '60 × 9.8 × 15'); hint(q, '900', /forget g/, 'no g'); hint(q, '9000', /g = 10/, 'g = 10');
q = mk({ k: 'w', w: { a: 'bike', t: (f, d) => `A cyclist rides ${d} on a flat road with a constant driving force of ${f}.` }, f: '20', d: g('3', 'km') }); say(q, '60 kJ', '20 × 3000 = 60 kJ'); hint(q, '60000', /in J/, 'J'); 
q = mk({ k: 'rv', w: { a: 'car', t: (m, e) => `A car of mass ${m} has ${e} of kinetic energy.` }, m: g('1200', 'kg'), e: g('240', 'kJ') }); say(q, '20 m/s', '√(2 × 240 000 ÷ 1200) = 20'); hint(q, '400', /square root/, 'v²'); hint(q, '14.1', /forget the 2/, 'no 2'); hint(q, '0.632', /kJ to J/, 'kJ'); r = q.check('72 km/h'); ok(!r.correct && /right in km\/h/.test(r.feedback), 'units: 72 km/h for 20 m/s named');
q = mk({ k: 'rc2', h: '40', h2: '15' }); say(q, '22.1 m/s', '√(2 × 9.8 × 25) = 22.1'); acc(q, ['22.1', '22.136', '22.14 m/s', 'v = 22.1']); hint(q, '28', /height it has lost/, 'h1'); hint(q, '22', /3 significant figures/, '2 s.f.');
q = mk({ k: 'kt', P: '2400', m: g('1.2', 'kg'), a: '20', p: 0 }); say(q, '168 s', '1.2 × 4200 × 80 ÷ 2400 = 168'); r = q.check('2.8 min'); ok(!r.correct && /right in min/.test(r.feedback), 'units: 2.8 min for 168 s named');
q = mk({ k: 'kt', P: '2400', m: g('1.2', 'kg'), a: '20', p: '80' }); say(q, '210 s', '168 ÷ 0.8 = 210'); hint(q, '168', /80% of the power/, 'no efficiency'); hint(q, '134.4', /takes longer/, 'times the efficiency');
q = mk({ k: 'mx', m: g('0.2', 'kg'), n: g('0.3', 'kg'), a: '80', b: '20' }); say(q, '44 °C', '(16 + 6) ÷ 0.5 = 44'); hint(q, '50', /average/, 'average'); hint(q, '56', /swapped/, 'swapped');
q = mk({ k: 'dr', w: { a: 'pool', t: h => `A diver steps off a platform ${h} above the water.`, p: 'the diver’s', e: 'entering the water' }, h: '10' }); say(q, '14 m/s', '√196 = 14');
q = mk({ k: 'ch', o: 'as light', S: [['a', '50', 'a'], ['b', '92', 'b'], ['c', '40', 'c']], i: 0 }); say(q, '18.4%', '0.5 × 0.92 × 0.4 = 18.4%'); hint(q, '0.184', /percentage/, 'decimal'); hint(q, '60.7', /average/, 'average');
for (const [a, b] of [['12', '12 J'], ['3', '3 kg']]) { r = q.check(b); ok(!r.correct, `units: ${a}`); }
for (const bad of ['', '   ', 'abc', '3,5', '1/0', '--5', '9'.repeat(50), '3 furlongs']) { r = q.check(bad); ok(r && !r.correct && r.feedback.length > 3, `fuzz: "${bad}"`); }
let seedR = 13579; const rnd = () => { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; };
const probes = [...L.sheet(SK, { seed: 'FUZZ2', level: 'gold', n: 8 }).questions, ...L.sheet(SK, { seed: 'FUZZ2', level: 'silver', n: 6 }).questions];
for (let i = 0; i < 2500; i++) {
  const chars = '0123456789-−+,./ jJkKwWmsgN%°cC=vh√'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of probes) { let res; try { res = qq.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}

// ── 4. online marking: the skill reads units itself (q.unitGuard, so units.js leaves it alone) ──
require(path.join(DIR, 'units.js'));
for (const lv of L.LEVELS) for (let k = 0; k < 30; k++) for (const qq of L.sheet(SK, { seed: 'UNIT' + k, level: lv, n: 12 }).questions)
  ok(qq.unitGuard === true && qq.check(qq.answerText).correct, `units: ${qq.answerText} rejected online`);

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'energy.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 36.8 * 1024, `size: energy.js is ${bytes} bytes (budget 36.8 KB, which keeps the online page inside its script budget: sixteen kinds of question, a picture for each context and its own unit reader)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-energy: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly (BigInt fractions and square roots), ` +
  `${stats.bronze.figs + stats.silver.figs + stats.gold.figs} drawings read back; rounded to 3 s.f.: ${L.LEVELS.map(l => stats[l].rounded).join(', ')}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
