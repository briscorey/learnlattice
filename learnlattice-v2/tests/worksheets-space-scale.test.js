// Scale and distance in space generator: every answer recomputed from the printed question, every level, the checker.
// Verified INDEPENDENTLY of the skill: each question's text is read with this file's own patterns, worked out with this
// file's own constants and rounded with this file's own rounding (toPrecision / toFixed, not the skill's), and the
// printed answer must match digit for digit, in the precision the question states. The facts used on the sheets are
// checked against this file's copy of the NASA Planetary Fact Sheet.
// Run: node tests/worksheets-space-scale.test.js
const path = require('path');
const fs = require('fs');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'space-scale.js'));
require(path.join(DIR, 'units.js')); // the online page loads it; it must leave these questions alone (unitGuard)
const SK = L.skills['space-scale'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const sp = s => String(s).replace(/ /g, ' ');

// ── this file's own data: NASA Planetary Fact Sheet (diameter km, distance from the Sun in 10^6 km) ──
const NASA = { Mercury: [4879, 57.9], Venus: [12104, 108.2], Earth: [12756, 149.6], Mars: [6792, 228.0], Jupiter: [142984, 778.5],
  Saturn: [120536, 1432.0], Uranus: [51118, 2867.0], Neptune: [49528, 4515.0] };
const DIAM = { Moon: 3475, Sun: 1391400 }; for (const p in NASA) DIAM[p] = NASA[p][0];
const C = 3.00e5, AUKM = 1.496e8, LYKM = 9.46e12, PCLY = 3.26, YEAR = 3.16e7, DAYS = 86400;
const STARS = { 'Proxima Centauri': 4.24, 'Barnard’s Star': 5.96, Sirius: 8.6, Vega: 25.0, Arcturus: 36.7, Aldebaran: 65.3 };

// ── numbers in the text ──
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const supToInt = s => +s.replace(/./g, c => c === '⁻' ? '-' : SUPS.indexOf(c));
const intToSup = n => String(n).replace('-', '⁻').replace(/\d/g, d => SUPS[d]);
const N = '([\\d\\u00a0]+(?:\\.\\d+)?)';                         // 1 391 400 or 57.9
const SF = '([\\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)';                        // 4.01 × 10¹³
const num = s => +String(s).replace(/ /g, '');
const stdv = (m, e) => +m * 10 ** supToInt(e);
// this file's own rounding and printing
const group = s => { const [a, b] = s.split('.'); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, ' ') : a) + (b != null ? '.' + b : ''); };
function plainSF(v, n) { const t = v.toPrecision(n); return group(t.includes('e') ? String(Number(t)) : t); }
function stdSF(v, n) { let e = Math.floor(Math.log10(v)), m = (v / 10 ** e).toPrecision(n); if (+m >= 10) { e++; m = (v / 10 ** e).toPrecision(n); } return m + ' × 10' + intToSup(e); }
function precision(t) {
  let m;
  if (/to 1 decimal place/.test(t)) return { dp: 1 };
  if ((m = t.match(/to (\d) significant figures/))) return { sf: +m[1], std: /in standard form/.test(t) };
  return null;
}
function expect(v, p) { return !p ? group(String(Math.round(v))) : p.dp != null ? group(v.toFixed(p.dp)) : p.std ? stdSF(v, p.sf) : plainSF(v, p.sf); }

// ── 1. answer every question from its printed text ──
function solve(q) {
  const t = sp(q.text).replace(/ /g, ' ').replace(/ /g, ' '); // one kind of space
  const T = q.text;
  let m, v, u;
  const R = re => { const x = T.match(re); if (!x) throw new Error('no match ' + re); return x; };
  switch (q.k) {
    case 'md': m = R(new RegExp(`1 cm stands for ${N} km\\. (?:The )?(\\w+)’s real diameter is ${N} km`));
      ok(DIAM[m[2]] === num(m[3]), 'fact: diameter of ' + m[2]); v = num(m[3]) / num(m[1]); u = 'cm'; break;
    case 'mp': m = R(new RegExp(`1 (m|cm) stands for (\\d+) million km\\. (\\w+) is ${N} million km from the Sun`));
      ok(NASA[m[3]][1] === num(m[4]), 'fact: distance of ' + m[3]); v = num(m[4]) / +m[2]; u = m[1];
      if (u === 'm') ok(v <= 100, 'pitch: fits on a 100 m pitch: ' + v); break;
    case 'sb': m = R(new RegExp(`shows that (\\d) cm stands for ${N} km\\. On the diagram, .* (?:is|are) ([\\d.]+) cm (?:wide|apart)`));
      v = +m[3] * num(m[2]) / +m[1]; u = 'km'; break;
    case 'rt':
      if ((m = T.match(new RegExp(`^(\\w+) is ${N} million km from the Sun and (\\w+) is ${N} million km`)))) { ok(NASA[m[1]][1] === num(m[2]) && NASA[m[3]][1] === num(m[4]), 'fact: rt distances'); v = num(m[2]) / num(m[4]); }
      else { m = R(new RegExp(`^(?:The )?(\\w+)’s diameter is ${N} km and (?:the )?(\\w+)’s diameter is ${N} km`)); ok(DIAM[m[1]] === num(m[2]) && DIAM[m[3]] === num(m[4]), 'fact: rt diameters'); v = num(m[2]) / num(m[4]); }
      ok(v > 1, 'rt: bigger ÷ smaller'); u = 'times'; break;
    case 'au': m = R(new RegExp(`^(\\w+) is ${N} million km from the Sun\\. Using 1 AU = 1\\.496 × 10⁸ km`)); ok(NASA[m[1]][1] === num(m[2]), 'fact: au'); v = num(m[2]) * 1e6 / AUKM; u = 'AU'; break;
    case 'auk': m = R(/^(\w+) is ([\d.]+) AU from the Sun/); ok(Math.abs(+m[2] - NASA[m[1]][1] / 149.6) < 0.006 * +m[2], 'fact: AU distance of ' + m[1]); v = +m[2] * AUKM; u = 'km'; break;
    case 'lt': {
      let d;
      if (/mirror on the Moon/.test(T)) d = 384400;
      else if ((m = T.match(/Mars is (\d+) million km from the Earth/))) { d = +m[1] * 1e6; ok(+m[1] >= 54 && +m[1] <= 402, 'fact: Earth–Mars distance'); }
      else { m = R(new RegExp(`(\\w+) is ${N} million km from the Sun`)); ok(NASA[m[1]][1] === num(m[2]), 'fact: lt'); d = num(m[2]) * 1e6; }
      ok(/3\.00 × 10⁵ km\/s/.test(T), 'lt: states c');
      u = /in seconds/.test(T) ? 's' : /in minutes/.test(T) ? 'min' : 'h';
      v = d / C / { s: 1, min: 60, h: 3600 }[u]; break;
    }
    case 'lk': m = R(new RegExp(`^(.+) is ([\\d.]+) light-years away\\. 1 light-year = 9\\.46 × 10¹² km`)); ok(STARS[m[1]] === +m[2], 'fact: star ' + m[1]); v = +m[2] * LYKM; u = 'km'; break;
    case 'kl': m = R(new RegExp(`A star is ${SF} km from the Earth`)); v = stdv(m[1], m[2]) / LYKM; u = 'ly'; break;
    case 'sv':
      if ((m = T.match(/travels 384 400 km from the Earth to the Moon in (\d+) hours/))) { v = 384400 / +m[1]; u = 'km/h'; }
      else { m = R(new RegExp(`travels ${SF} km in (\\d+) days`)); v = stdv(m[1], m[2]) / (+m[3] * DAYS); u = 'km/s'; ok(v > 4 && v < 61, 'believable: probe speed ' + v); }
      break;
    case 'st': m = R(new RegExp(`travels at (\\d+) km/s\\. How long does it take to travel ${SF} km\\? Give your answer in days`)); v = stdv(m[2], m[3]) / +m[1] / DAYS; u = 'days'; break;
    case 'sd': m = /Space Station/.test(T) ? [0, '7.66', '92'] : R(/moves at ([\d.]+) km\/s\. How far does it travel in (\d+) minutes/); v = +m[1] * +m[2] * 60; u = 'km';
      ok(+m[1] <= 8, 'believable: orbital speed'); break;
    case 'pl': m = R(/is ([\d.]+) parsecs \(pc\) away\. 1 pc = 3\.26 light-years/); v = +m[1] * PCLY; u = 'ly'; break;
    case 'lp': m = R(/^(.+) is ([\d.]+) light-years away\. 1 pc = 3\.26/); ok(STARS[m[1]] === +m[2], 'fact: star ' + m[1]); v = +m[2] / PCLY; u = 'pc'; break;
    case 'pk': m = R(/is ([\d.]+) pc away\. 1 pc = 3\.26 light-years and 1 light-year = 9\.46 × 10¹² km/); v = +m[1] * PCLY * LYKM; u = 'km'; break;
    case 'py': m = R(/is ([\d.]+) pc away \(1 pc = 3\.26 light-years\)\. For how many years/); v = +m[1] * PCLY; u = 'years'; break;
    case 'cp': m = R(/^(.+) is ([\d.]+) light-years away\. Another star is ([\d.]+) pc away/); ok(STARS[m[1]] === +m[2], 'fact: star ' + m[1]); v = +m[3] * PCLY / +m[2]; ok(v > 1, 'cp: further'); u = 'times'; break;
    case 'cg': m = R(new RegExp(`is about ${SF} light-years away\\. (.+) is ([\\d.]+) light-years away`)); ok(STARS[m[3]] === +m[4], 'fact: star ' + m[3]); v = stdv(m[1], m[2]) / +m[4]; u = 'times';
      ok([2.7e4, 1.6e5, 2.5e6].includes(stdv(m[1], m[2])), 'fact: galaxy distance'); break;
    case 'om': { m = R(new RegExp(`is ${SF} km\\. .* is ${SF} km\\. Divide`)); const r = stdv(m[1], m[2]) / stdv(m[3], m[4]); v = Math.floor(Math.log10(r)); u = '';
      const mant = r / 10 ** v; ok(mant > 1.04 && mant < 9.6, 'om: the ratio is clear of a power of 10: ' + mant); break; }
    case 'ep': {
      let tr, rn;
      if ((m = T.match(new RegExp(`is ${SF} (km|km/s)\\. A student rounds it to ${SF} (km|km/s)\\.`)))) { tr = stdv(m[1], m[2]); rn = stdv(m[4], m[5]); }
      else if ((m = T.match(/1 parsec is 3\.26 light-years\. A student rounds it to 3 light-years/))) { tr = 3.26; rn = 3; }
      else if ((m = T.match(new RegExp(`(\\w+)’s diameter is ${N} km\\. A student rounds it to ${SF} km`)))) { ok(DIAM[m[1]] === num(m[2]), 'fact: ep diameter'); tr = num(m[2]); rn = stdv(m[3], m[4]); }
      else { m = R(new RegExp(`(\\w+)’s distance from the Sun is ${N} million km\\. A student rounds it to ${SF} km`)); ok(NASA[m[1]][1] === num(m[2]), 'fact: ep distance'); tr = num(m[2]) * 1e6; rn = stdv(m[3], m[4]); }
      ok(rn !== tr, 'ep: the rounding changes the value');
      v = Math.abs(rn - tr) / tr * 100; u = '%'; break;
    }
    case 'ec': m = R(/^(.+) is ([\d.]+) light-years away\. A student uses 1 light-year ≈ 1 × 10¹³ km/); ok(STARS[m[1]] === +m[2], 'fact: star ' + m[1]); v = +m[2] * (1e13 - LYKM); u = 'km'; break;
    case 'et': { m = R(new RegExp(`^(\\w+) is ${N} million km from the Sun\\. Work out how long sunlight takes`)); const d = num(m[2]) * 1e6; v = d / 2.998e5 - d / 3e5; u = 's'; break; }
    case 'vt': { m = R(/^(.+) travels at about (\d+) km\/s\. How many years would it take to reach (.+), ([\d.]+) light-years away/);
      ok({ 'Voyager 1': 17, 'Voyager 2': 15, 'New Horizons': 14 }[m[1]] === +m[2], 'fact: probe speed ' + m[1]); ok(STARS[m[3]] === +m[4], 'fact: star ' + m[3]);
      v = +m[4] * LYKM / +m[2] / YEAR; u = 'years'; break; }
    default: throw new Error('unknown kind ' + q.k);
  }
  return { v, u, p: precision(T) };
}

const LV = ['bronze', 'silver', 'gold'];
const kinds = {};
const UNITS = { km: 1e3, m: 1, cm: 0.01, AU: AUKM * 1e3, ly: LYKM * 1e3, pc: PCLY * LYKM * 1e3, s: 1, min: 60, h: 3600, days: DAYS, years: YEAR };
const OTHER = { km: 'm', cm: 'm', m: 'cm', AU: 'km', ly: 'km', pc: 'ly', s: 'min', min: 's', h: 'min', days: 'h', years: 'days' };
let seedN = 0;
for (const lv of LV) {
  for (let s = 0; s < 260; s++) {
    const seed = L.cleanSeed('SS' + (seedN++).toString(30).toUpperCase().replace(/[01ILOU]/g, 'Z') + 'XK') || 'SSPK' + s;
    const sh = L.sheet(SK, { seed, level: lv, n: s % 3 ? 12 : 30 });
    ok(sh.questions.length === (s % 3 ? 12 : 30), 'count: ' + sh.code);
    ok(typeof sh.intro === 'string' && /sp-data/.test(sh.intro), 'intro: data table on the sheet');
    const texts = new Set();
    for (const q of sh.questions) {
      kinds[lv + ':' + q.k] = (kinds[lv + ':' + q.k] || 0) + 1;
      ok(!texts.has(q.text), 'duplicate: ' + q.text); texts.add(q.text);
      const all = [q.text, q.html, q.answerHtml, q.answerText, ...q.steps.map(x => x.html)].join(' ');
      ok(!/NaN|undefined|Infinity|null|-0\b|\[object/.test(strip(all)), 'garbage: ' + strip(all).slice(0, 200));
      ok(!/\d\.\d{6,}/.test(strip(all)), 'long decimal: ' + strip(all).slice(0, 200));
      ok(q.unitGuard === true, 'unitGuard: units.js must leave ' + q.k + ' alone');
      ok(!/—/.test(q.text), 'style: no em dash');
      let r;
      try { r = solve(q); } catch (e) { ok(false, 'unreadable: ' + q.text + ' (' + e.message + ')'); continue; }
      // the stated precision: every rounded answer says how to round (the scale bar and orders of magnitude are exact)
      ok(!!r.p === !['sb', 'om'].includes(q.k), 'precision: stated for ' + q.k + ': ' + q.text);
      if (lv === 'bronze') ok(!r.p || r.p.dp === 1, 'bronze: 1 decimal place: ' + q.text);
      if (lv !== 'bronze') ok(!r.p || r.p.sf, 'silver/gold: significant figures: ' + q.text);
      if (!r.p) ok(Math.abs(r.v - Math.round(r.v)) < 1e-6, 'exact: ' + q.k + ' gives a whole number: ' + r.v);
      // the answer, digit for digit, with its unit
      const want = expect(r.v, r.p), wantText = want + (r.u === 'times' ? ' times' : r.u === '%' ? '%' : r.u ? ' ' + r.u : '');
      ok(sp(q.answerText) === wantText, 'answer: ' + q.text + ' => ' + sp(q.answerText) + ', want ' + wantText);
      ok(q.unit === r.u, 'unit: ' + q.unit + ' vs ' + r.u);
      ok(r.v > 0 || q.k === 'om', 'positive: ' + q.answerText);
      // big answers come in standard form where the question asks for it
      if (r.p && r.p.std) ok(/× 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/.test(q.answerText), 'std: ' + q.answerText);
      // the worked solution ends on the answer and shows the rounding
      const last = sp(strip(q.steps[q.steps.length - 1].html));
      ok(last.includes(sp(strip(q.answerHtml))), 'last step: ' + last + ' vs ' + q.answerText);
      if (r.p) ok(q.steps.some(x => /sp-rr/.test(x.html) && strip(x.html).includes(r.p.dp != null ? 'decimal place' : 'significant figure')), 'steps: a rounding step: ' + q.k);
      ok(q.steps.length >= 3, 'steps: at least three: ' + q.k);
      // ── the checker ──
      const at = sp(q.answerText);
      ok(q.check(q.answerText).correct, 'check: printed answer refused: ' + q.answerText);
      ok(q.check(at).correct, 'check: answer with plain spaces refused: ' + at);
      ok(q.check(want.replace(/ (?=\d{3})/g, '')).correct || r.p && r.p.std, 'check: a bare number is accepted: ' + want);
      if (r.p && r.p.std) {
        const mm = want.match(/^([\d.]+) × 10(.+)$/), e = supToInt(mm[2]);
        ok(q.check(`${mm[1]} x 10^${e}`).correct && q.check(`${mm[1]}e${e}`).correct && q.check(`${mm[1]}*10^${e} ${r.u === 'times' ? '' : r.u}`).correct, 'check: standard form spellings: ' + want);
        const dg = mm[1].replace('.', ''), plain = e >= dg.length - 1 ? dg + '0'.repeat(e - dg.length + 1) : null;
        const f = plain ? q.check(plain) : { kind: 'form' };
        ok(!f.correct && f.kind === 'form', 'check: a plain number asks for standard form: ' + plain + ' -> ' + JSON.stringify(f));
        const g = q.check(`${(+mm[1] * 10).toFixed(Math.max(0, r.p.sf - 2))} x 10^${e - 1}`);
        ok(!g.correct && g.kind === 'form', 'check: 43.1 × 10^12 is not standard form: ' + JSON.stringify(g));
      }
      // more figures than asked: a rounding hint
      if (r.p) {
        const fine = r.p.std ? null : r.v.toPrecision(7);
        if (fine && expect(+fine, r.p) === want && +fine !== +want.replace(/ /g, '')) { const x = q.check(fine); ok(!x.correct && x.kind === 'round', 'check: unrounded ' + fine + ' gets a rounding hint: ' + JSON.stringify(x)); }
      }
      // a wrong number
      const wv = r.p && r.p.std ? null : +want.replace(/ /g, '') * 1.37 + 1;
      if (wv) { const w = q.check(String(wv.toPrecision(3))); ok(!w.correct && w.feedback.length > 10, 'check: wrong number refused with a hint: ' + wv); }
      // units: the same amount in another unit gets a unit hint, a different kind of unit is refused
      if (UNITS[r.u]) {
        const o = OTHER[r.u], same = r.v * UNITS[r.u] / UNITS[o];
        const w1 = q.check(same.toPrecision(6) + ' ' + o);
        ok(!w1.correct && w1.kind === 'unit', 'check: other unit gets a unit hint: ' + same.toPrecision(6) + ' ' + o + ' ' + JSON.stringify(w1));
        const w2 = q.check(want.replace(/ (?=\d{3})/g, '').replace(/ × 10(.+)$/, (a, b) => 'e' + supToInt(b)) + ' ' + (UNITS[r.u] && ['s', 'min', 'h', 'days', 'years'].includes(r.u) ? 'km' : 'min'));
        ok(!w2.correct && w2.kind === 'unit' && /distance|time/.test(w2.feedback), 'check: wrong kind of unit: ' + JSON.stringify(w2));
      }
      ok(q.check('').kind === 'parse' && q.check('far').kind === 'parse' && q.check('12 furlongs').kind === 'parse', 'check: unreadable answers are a parse hint');
      // the slips the hints are written for
      if (q.k === 'lt' && r.u !== 's') { const sec = r.v * { min: 60, h: 3600 }[r.u]; ok(/seconds/.test(q.check(sec.toPrecision(3)).feedback), 'hint: lt answer left in seconds'); }
      if (q.k === 'rt') ok(/bigger/.test(q.check((1 / r.v).toPrecision(2)).feedback), 'hint: rt smaller ÷ bigger');
      if (q.k === 'vt') ok(/seconds/.test(q.check((r.v * YEAR).toExponential(1)).feedback), 'hint: vt left in seconds');
      if (q.k === 'om' && /less than 1/.test(strip(q.steps.map(x => x.html).join(' ')))) ok(/less than 1/.test(q.check(String(r.v + 1)).feedback), 'hint: om powers subtracted without dividing');
      if (q.k === 'ep') ok(/100/.test(q.check(String(+(r.v / 100).toPrecision(2))).feedback), 'hint: ep forgot × 100');
    }
  }
}
// ── 2. every kind of question turns up ──
for (const k of ['bronze:md', 'bronze:mp', 'bronze:sb', 'bronze:rt', 'silver:au', 'silver:auk', 'silver:lt', 'silver:lk', 'silver:kl', 'silver:sv', 'silver:st', 'silver:sd',
  'gold:pl', 'gold:lp', 'gold:pk', 'gold:py', 'gold:cp', 'gold:cg', 'gold:om', 'gold:ep', 'gold:ec', 'gold:et', 'gold:vt']) ok(kinds[k] > 20, 'mix: ' + k + ' appears (' + (kinds[k] || 0) + ')');
// ── 3. sheets are rebuilt from their code, versions differ, levels differ ──
for (const lv of LV) {
  const a = L.sheet(SK, { seed: 'K7MQ', level: lv, n: 12 }), b = L.sheet(SK, { seed: 'K7MQ', level: lv, n: 12 });
  ok(JSON.stringify(a.questions.map(q => q.text)) === JSON.stringify(b.questions.map(q => q.text)), 'repro: ' + lv);
  const vs = L.sheets(SK, { seed: 'K7MQ', level: lv, n: 12, v: 4 });
  ok(vs.every((v, i) => i === 0 || v.questions.every((q, j) => q.text !== vs[0].questions[j].text)), 'versions: no question repeats at the same position: ' + lv);
  ok(a.code === 'K7MQ-' + 'BSG'[LV.indexOf(lv)] + '12-A', 'code: ' + a.code);
  ok(vs.every(v => v.intro === a.intro), 'intro: every version carries the data table: ' + lv);
}
// the data tables state the reference values
const I = lv => L.sheet(SK, { seed: 'K7MQ', level: lv, n: 6 }).intro;
ok(/3\.00 × 10<sup>8<\/sup> m\/s/.test(I('silver')) && /1\.496 × 10<sup>8<\/sup> km/.test(I('silver')) && /9\.46 × 10<sup>12<\/sup> km/.test(I('silver')), 'intro: silver constants');
ok(/3\.26 light-years/.test(I('gold')) && /3\.16 × 10<sup>7<\/sup> s/.test(I('gold')), 'intro: gold constants');
ok(Object.keys(NASA).every(p => I('bronze').includes(p) && I('bronze').includes(String(NASA[p][1].toFixed(1)))), 'intro: bronze NASA table');
// ── 4. size (tests/worksheets.test.js has the same exception) and privacy ──
const SRC = fs.readFileSync(path.join(DIR, 'space-scale.js'), 'utf8');
ok(Buffer.byteLength(SRC) <= 32 * 1024, 'size: space-scale.js is ' + Buffer.byteLength(SRC) + ' bytes (budget 32 KB)');
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'http://', 'https://']) ok(!SRC.includes(bad), 'privacy: uses ' + bad);
// ── 5. the answer reader ──
const RD = SK.util.read;
const rd = (s, v, u, std) => { const r = RD(s); return !r.err && Math.abs(r.v - v) <= 1e-9 * Math.abs(v || 1) && r.u === u && (std == null || r.std === std); };
ok(rd('8.31 min', 8.31, 'min') && rd('8.31minutes', 8.31, 'min') && rd('1.43 × 10^9 km', 1.43e9, 'km', true) && rd('1.43x10^9km', 1.43e9, 'km', true) && rd('1.43e9', 1.43e9, '', true)
  && rd('1.43 × 10⁹ km', 1.43e9, 'km', true) && rd('4.01 × 10¹³', 4.01e13, '', true) && rd('384 400 km', 384400, 'km') && rd('384,400 km', 384400, 'km') && rd('t = 1.28 s', 1.28, 's')
  && rd('5.20 AU', 5.2, 'AU') && rd('12.9 light-years', 12.9, 'ly') && rd('7.67 parsecs', 7.67, 'pc') && rd('0.27%', 0.27, '%') && rd('11.2 times', 11.2, '') && rd('39.1 km/s', 39.1, 'km/s')
  && rd('39.1 kilometres per second', 39.1, 'km/s') && rd('4690 km per hour', 4690, 'km/h') && rd('184 days', 184, 'days') && rd('7.5 × 10^4 years', 7.5e4, 'years', true) && rd('2.5e-3', 2.5e-3, '', true), 'reader: the forms teachers expect');
ok(RD('12 mph').err && RD('km').err && RD('').err, 'reader: unknown unit and no number are errors');
// ── 6. the skill's rounding never splits a near-tie and never adds a digit ──
const U = SK.util;
ok(U.rd(28.95, { dp: 1 }) === null && U.rd(9.996, { sf: 3 }) === null && U.rd(8.3122, { sf: 3 }).t === '8.31' && U.sf(4.0107e13, 3).t === '4.01 × 10¹³' && U.rd(22680, { sf: 3 }).t === '22 700', 'rounding: ties refused, digits right');

for (const k in fails) if (fails[k] > 5) console.log('  …', fails[k], 'failures of', k);
console.log(`space-scale: ${pass} passed, ${fail} failed`);
console.log('kinds:', JSON.stringify(kinds));
process.exit(fail ? 1 : 0);
