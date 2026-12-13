// Density generator: every answer recomputed, every level, every drawing read back, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("A pebble has mass 60 g and
// volume 24 cm³. Find its density in g/cm³.", "... Will it float or sink in mercury (density 13.5 g/cm³)?", a cuboid,
// two measuring cylinder readings, "Convert 920 kg/m³ to g/cm³.", "Use the table to find what it is made of.") is read
// here and worked out here with exact BigInt fractions, against this file's own table of real densities. The printed
// answer is compared with a value formatted here (exact, or to the 2 decimal places the question states). Each
// question's drawing is read back: the balance display shows the mass, the block its volume, the cuboid its three
// sides, the measuring cylinders their two readings with water at the right height, the beaker its liquid.
// Run: node tests/worksheets-density.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'density.js'));
const SK = L.skills.density;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<small class="wde-tb">[\s\S]*?<\/small>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ── exact fractions, BigInt ──
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const k = gcd(n, d) || 1n; return { n: n / k, d: d / k }; }
const D = s => { const [w, f = ''] = String(s).split('.'); return R(BigInt(w + f), 10n ** BigInt(f.length)); };
const rm = (a, b) => R(a.n * b.n, a.d * b.d), rdv = (a, b) => R(a.n * b.d, a.d * b.n), rs = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
const req = (a, b) => a.n === b.n && a.d === b.d, lt = (a, b) => a.n * b.d < b.n * a.d, fv = a => Number(a.n) / Number(a.d);
const add = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
function exact(a) { // a terminating decimal, shortest form
  let d = a.d, k = 0n; while ((10n ** k) % d) { k++; if (k > 12n) return null; }
  const v = a.n * (10n ** k) / d, s = v.toString().padStart(Number(k) + 1, '0');
  return k ? (s.slice(0, -Number(k)) + '.' + s.slice(-Number(k))).replace(/\.?0+$/, '') : s;
}
function round2(a) { const t = a.n * 100n, q = t / a.d, r = t % a.d; const v = 2n * r >= a.d ? q + 1n : q; const s = v.toString().padStart(3, '0'); return s.slice(0, -2) + '.' + s.slice(-2); }
const dp2 = a => 100n % a.d === 0n;

// this file's own data: liquids and the gold table (g/cm³)
const LIQ = { water: '1.00', ethanol: '0.79', 'cooking oil': '0.92', seawater: '1.03', glycerol: '1.26', mercury: '13.5' };
const TAB = { cork: '0.24', oak: '0.75', ice: '0.92', water: '1.00', aluminium: '2.70', iron: '7.87', copper: '8.96', gold: '19.3' };
const THOU = R(1000);

function readQ(t) {
  let m;
  const art = (a, w) => { if (a !== (/^[aeiou]/.test(w) ? 'An' : 'A')) throw new Error('article: ' + t); };
  if ((m = t.match(/^(An?) (.+) has mass ([\d.]+) g and volume ([\d.]+) cm³\. Find its density in g\/cm³\.$/))) {
    art(m[1], m[2]); return { kind: 'D', m: D(m[3]), V: D(m[4]), ans: rdv(D(m[3]), D(m[4])), unit: 'g/cm³' };
  }
  if ((m = t.match(/^(An?) (.+) has mass ([\d.]+) g and volume ([\d.]+) cm³\. Will it float or sink in (water|ethanol|cooking oil|seawater|glycerol|mercury)(?: \(density ([\d.]+) g\/cm³\))?\?$/))) {
    art(m[1], m[2]);
    if ((m[5] === 'water') !== (m[6] == null)) throw new Error('liquid density shown for water or missing: ' + t);
    if (m[6] != null && m[6] !== LIQ[m[5]]) throw new Error('wrong liquid density: ' + t);
    const d = rdv(D(m[3]), D(m[4])), l = D(LIQ[m[5]]);
    if (req(d, l)) throw new Error('neither floats nor sinks: ' + t);
    return { kind: m[5] === 'water' ? 'F' : 'liq', m: D(m[3]), V: D(m[4]), d, lq: m[5], word: lt(d, l) ? 'floats' : 'sinks', margin: Math.abs(fv(d) - fv(l)) };
  }
  if ((m = t.match(/^(An?) (.+) has density ([\d.]+) g\/cm³ and volume ([\d.]+) cm³\. Find its mass in g\.$/))) {
    art(m[1], m[2]); return { kind: 'm', V: D(m[4]), dens: D(m[3]), ans: rm(D(m[3]), D(m[4])), unit: 'g' };
  }
  if ((m = t.match(/^(An?) (.+) has mass ([\d.]+) g and density ([\d.]+) g\/cm³\. Find its volume in cm³\.$/))) {
    art(m[1], m[2]); return { kind: 'V', m: D(m[3]), dens: D(m[4]), ans: rdv(D(m[3]), D(m[4])), unit: 'cm³' };
  }
  if ((m = t.match(/^(An?) (.+) is a cuboid ([\d.]+) cm × ([\d.]+) cm × ([\d.]+) cm\. Its mass is ([\d.]+) (g|kg)\. (?:Find its density in (g\/cm³|kg\/m³)\.|(Use the table to find what it is made of\.))$/))) {
    art(m[1], m[2]);
    const V = rm(rm(D(m[3]), D(m[4])), D(m[5])), g = m[7] === 'kg' ? rm(D(m[6]), THOU) : D(m[6]), d = rdv(g, V);
    const P = { kind: m[9] ? 'idc' : m[7] === 'kg' ? 'mix' : 'cub', sides: [m[3], m[4], m[5]], mass: m[6] + ' ' + m[7], m: g, V, d };
    if (m[9]) return Object.assign(P, { word: material(d) });
    return Object.assign(P, { ans: m[8] === 'kg/m³' ? rm(d, THOU) : d, unit: m[8] });
  }
  if ((m = t.match(/^(An?) (.+) is lowered into a measuring cylinder of water\. The level rises from (\d+) ml to (\d+) ml\. (?:Find the volume of the (.+) in cm³\.|Its mass is (\d+) g\. Find its density in g\/cm³\.( Give your answer to 2 decimal places\.)?)$/))) {
    art(m[1], m[2]);
    const a = +m[3], b = +m[4], V = R(b - a);
    if (!(b > a && b <= 95)) throw new Error('readings: ' + t);
    if (m[5]) return { kind: 'disp', a, b, ans: V, unit: 'cm³' };
    const d = rdv(D(m[6]), V);
    if (!!m[7] === dp2(d)) throw new Error('rounding stated for an exact answer, or not stated for a rounded one: ' + t);
    return { kind: 'disp', a, b, m: D(m[6]), V, ans: d, unit: 'g/cm³', round: !!m[7] };
  }
  if ((m = t.match(/^Convert ([\d.]+) (g\/cm³|kg\/m³) to (g\/cm³|kg\/m³)\.$/))) {
    if (m[2] === m[3]) throw new Error('same unit: ' + t);
    return { kind: 'cv', ans: m[2] === 'g/cm³' ? rm(D(m[1]), THOU) : rdv(D(m[1]), THOU), unit: m[3] };
  }
  if ((m = t.match(/^A solid (object|block) has mass ([\d.]+) (g|kg) and volume ([\d.]+) (cm³|m³)\. Use the table to find what it is made of\.$/))) {
    if ((m[3] === 'kg') !== (m[5] === 'm³')) throw new Error('mixed units: ' + t);
    let d = rdv(D(m[2]), D(m[4])); if (m[3] === 'kg') d = rdv(d, THOU);
    return { kind: 'id', si: m[3] === 'kg', mass: m[2] + ' ' + m[3], vol: m[4] + ' ' + m[5], d, word: material(d) };
  }
  throw new Error('unknown question ' + t);
}
function material(d) { // the table entry within 2%, and no other within 10%
  const near = Object.keys(TAB).filter(k => k !== 'water').map(k => [k, Math.abs(fv(d) - fv(D(TAB[k]))) / fv(D(TAB[k]))]).sort((a, b) => a[1] - b[1]);
  if (near[0][1] > 0.02 || near[1][1] < 0.1) throw new Error('no clear material for ' + fv(d));
  return near[0][0];
}

let seedR = 13579;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, words: {}, figs: 0, rounded: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P;
        try { P = readQ(q.text); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        const all = q.html + q.answerHtml + q.steps.map(x => x.html).join('');
        ok(!/NaN|undefined|Infinity|null|−0(?![.\d])|-0(?![.\d])/.test(strip(all).replace(/\d-\d/g, '')), `junk: NaN, undefined or −0 printed: ${tag}`);
        ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        // the answer, worked out here
        let want;
        if (P.word) { want = P.word; st.words[P.word] = (st.words[P.word] || 0) + 1; }
        else {
          ok(P.ans.n > 0n, `value: not positive: ${tag}`);
          const e = exact(P.ans);
          if (P.round) { want = round2(P.ans) + ' ' + P.unit; st.rounded++;
            const t = P.ans.n * 1000n / P.ans.d % 10n; ok(t !== 5n || P.ans.n * 1000n % P.ans.d !== 0n, `edge: exactly half way: ${tag}`);
          } else { ok(e !== null && (P.unit !== 'g/cm³' || dp2(P.ans) || P.kind === 'cv'), `value: an exact answer with too many places: ${tag}`); want = e + ' ' + P.unit; }
        }
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        if (P.margin != null) ok(P.margin >= 0.015, `margin: the density is too close to the liquid's to call: ${tag}`);
        // the last worked step states the answer; every step is about this question
        const last = strip(q.steps[q.steps.length - 1].html);
        ok(last.endsWith(q.answerText), `steps: the last line "${last}" does not end with the answer: ${tag}`);
        const body = strip(q.steps.map(x => x.html).join(' | '));
        if (P.m && P.kind !== 'disp') ok(body.includes(exact(P.m) + ' g'), `steps: the mass ${exact(P.m)} g is not substituted: ${tag}`);
        if (P.V && !['disp', 'F', 'liq', 'D'].includes(P.kind)) ok(body.includes(exact(P.V) + ' cm³'), `steps: the volume is not worked out: ${tag}`);
        if (P.d && (P.kind === 'F' || P.kind === 'liq')) ok(body.includes(dp2(P.d) ? exact(P.d) + ' g/cm³' : round2(P.d) + ' g/cm³') && body.includes(LIQ[P.lq] + ' g/cm³'), `steps: the comparison is not shown: ${tag}`);
        if (P.kind === 'idc' || P.kind === 'id') ok(body.includes(exact(P.d) + ' g/cm³ matches ' + P.word + ' ' + TAB[P.word]), `steps: the table match: ${tag}`);
        if (P.kind === 'disp') ok(body.includes(`${P.b} ml − ${P.a} ml = ${P.b - P.a} ml`), `steps: the rise in level: ${tag}`);
        if (P.round) ok(body.includes('≈ ' + round2(P.ans) + ' (2 decimal places)'), `steps: the rounding line: ${tag}`);
        // ── the drawing, read back ──
        const svg = (q.html.match(/<svg class="wde-fig[^"]*"[^>]*>([\s\S]*?)<\/svg>/) || [])[1];
        const texts = svg ? [...svg.matchAll(/<text class="wde-t ([^"]*)"[^>]*>([^<]*)<\/text>/g)].map(x => [x[1].trim(), x[2]]) : [];
        const txt = c => texts.filter(x => x[0].split(' ').includes(c)).map(x => x[1]);
        if (P.kind === 'cv') ok(!svg, `figure: a conversion needs no drawing: ${tag}`);
        else if (ok(svg, `figure: nothing drawn: ${tag}`)) {
          st.figs++;
          if (['D', 'm', 'V', 'id'].includes(P.kind)) {
            const mass = P.kind === 'm' ? '? g' : P.kind === 'id' ? P.mass : exact(P.m) + ' g', vol = P.kind === 'V' ? '? cm³' : P.kind === 'id' ? P.vol : exact(P.V) + ' cm³';
            ok(txt('wde-tm').join() === mass && txt('wde-tv').join() === vol, `figure: the balance shows ${txt('wde-tm')} and the block ${txt('wde-tv')}, the question gives ${mass} and ${vol}: ${tag}`);
            if (P.kind === 'm' || P.kind === 'V') ok(texts.some(x => x[0].includes('wde-un')), `figure: the unknown is not marked: ${tag}`);
          } else if (['cub', 'mix', 'idc'].includes(P.kind)) {
            ok(txt('wde-ta')[0] === P.sides[0] + ' cm' && txt('wde-tc')[0] === P.sides[1] + ' cm' && txt('wde-tb2')[0] === P.sides[2] + ' cm' && txt('wde-tm')[0] === 'mass ' + P.mass,
              `figure: the cuboid is labelled ${JSON.stringify(texts)}: ${tag}`);
            const fr = svg.match(/<rect class="wde-fr" x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)"/);
            ok(fr && Math.abs(+fr[1] / +fr[2] - fv(D(P.sides[0])) / fv(D(P.sides[2]))) < 0.01, `figure: the cuboid is not to scale: ${tag}`);
          } else if (P.kind === 'disp') {
            ok(txt('wde-tr').join() === `${P.a} ml,${P.b} ml`, `figure: the cylinders read ${txt('wde-tr')}: ${tag}`);
            const w = [...svg.matchAll(/<rect class="wde-wt" x="[\d.]+" y="([\d.]+)" width="34" height="([\d.]+)"\/>/g)].map(x => +x[2]);
            ok(w.join() === `${P.a},${P.b}`, `figure: the water heights ${w} do not match the readings: ${tag}`);
            ok((svg.match(/class="wde-o /g) || []).length === 1, `figure: the object is not in the second cylinder only: ${tag}`);
          } else {
            ok(txt('wde-tl').join() === `${P.lq} ${LIQ[P.lq]} g/cm³` && txt('wde-tq').join() === '?', `figure: the beaker is labelled ${txt('wde-tl')}: ${tag}`);
            const res = q.steps.map(x => x.html).join('').match(/<svg[\s\S]*?<\/svg>/);
            if (ok(res, `figure: no beaker in the worked solution: ${tag}`)) {
              const fy = +(res[0].match(/<rect class="wde-fr" x="[\d.]+" y="([\d.]+)"/) || [])[1];
              ok(P.word === 'floats' ? fy < 48 && fy + 22 > 48 : fy + 22 >= 110, `figure: the object is drawn at y ${fy} but it ${P.word}: ${tag}`);
            }
          }
        }
        if (P.kind === 'id' || P.kind === 'idc') {
          const tb = (q.html.match(/<small class="wde-tb">([\s\S]*?)<\/small>/) || [])[1] || '';
          const rows = [...tb.matchAll(/<span>([a-z]+)<\/span> <b>([\d.]+)<\/b>/g)].map(x => x[1] + ' ' + x[2]);
          ok(rows.join() === Object.keys(TAB).map(k => k + ' ' + TAB[k]).join(), `table: ${rows}: ${tag}`);
        } else ok(!/wde-tb"/.test(q.html), `table: shown where it is not needed: ${tag}`);
        // ── level contents ──
        const lv = { bronze: ['D', 'F'], silver: ['m', 'V', 'cub', 'disp', 'F'], gold: ['cv', 'id', 'idc', 'liq', 'mix', 'F'] }[level];
        ok(lv.includes(P.kind), `level: ${P.kind} on a ${level} sheet: ${tag}`);
        if (level === 'bronze') ok([P.m, P.V].every(x => x.d === 1n), `bronze: not whole numbers: ${tag}`);
        // ── accepted forms ──
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.word) forms.push(P.word.toUpperCase(), 'it ' + P.word, ...(P.kind === 'F' || P.kind === 'liq' ? [P.word.slice(0, -1)] : []), ...(P.word === 'aluminium' ? ['aluminum', 'Aluminium'] : []), ...(P.word.length > 5 || P.kind.startsWith('id') ? ['it is ' + P.word] : []));
        else {
          const v = q.answerText.split(' ')[0];
          forms.push(v, v + P.unit, P.unit === 'g/cm³' ? v + ' g/cm3' : P.unit === 'kg/m³' ? v + ' kg/m3' : P.unit === 'cm³' ? v + ' cm^3' : v + 'g');
          if (P.unit === 'g/cm³') forms.push(v + ' g/cm^3', 'density = ' + v, v + ' g per cm³');
          if (P.round) forms.push(fv(P.ans).toFixed(3), fv(P.ans).toFixed(4));
          if (!P.round && !v.includes('.')) forms.push(v + '.0');
          if (+v >= 1000) forms.push(v.replace(/(\d)(?=(\d{3})+$)/, '$1,'));
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // ── wrong answers: never correct, always a hint ──
        if (P.word) {
          const other = P.kind === 'F' || P.kind === 'liq' ? (P.word === 'floats' ? 'sinks' : 'floats') : (P.word === 'iron' ? 'copper' : 'iron');
          const r = q.check(other); ok(!r.correct && r.kind === 'wrong' && r.feedback.length > 20, `reject: "${other}" accepted or no hint: ${tag}`);
          const r2 = q.check('2.5'); ok(!r2.correct && r2.kind === 'parse', `reject: a number for a word answer: ${tag}`);
        } else {
          const vv = fv(P.ans), step = P.round ? 0.01 : 1;
          for (const w of [vv + step, vv * 2, vv / 10, vv * 10].filter(w => w > 0 && Math.abs(w - vv) > 1e-9)) {
            const s = P.round ? w.toFixed(2) : String(+w.toFixed(6)), r = q.check(s);
            ok(!r.correct && r.feedback.length > 15, `reject: "${s}" accepted or no hint: ${tag}`);
          }
          if (P.round) { const r = q.check(fv(P.ans).toFixed(1)); ok(!r.correct && /2 decimal places/.test(r.feedback), `round: 1 dp not asked to round to 2: ${tag}`); }
        }
        // the classic slips, named (where they give a different answer)
        const H = (wv, re, what) => { if (req(wv, P.ans || R(0))) return; const s = P.round ? round2(wv) : exact(wv) || fv(wv).toFixed(4); const r = q.check(s); ok(!r.correct && re.test(r.feedback), `hint: ${what} (${s}) not named (${r.feedback}): ${tag}`); };
        if (P.kind === 'D') H(rdv(P.V, P.m), /Upside down/, 'V ÷ m');
        if (P.kind === 'm') H(rdv(P.dens, P.V), /Multiply/, 'D ÷ V');
        if (P.kind === 'V') H(rm(P.m, P.dens), /Divide/, 'm × D');
        if (P.kind === 'cub') H(rdv(P.m, P.sides.map(D).reduce(add)), /multiplies the three sides/, 'sides added');
        if (P.kind === 'mix') H(rdv(rdv(P.m, THOU), P.V), /grams first/, 'kg left as kg');
        if (P.kind === 'disp' && P.m) H(rdv(P.m, R(P.b)), /reading after/, 'm ÷ the reading after');
        if (P.kind === 'disp' && !P.m) H(R(P.b), /reading after/, 'the reading after');
        if (P.kind === 'cv') H(P.unit === 'kg/m³' ? rdv(P.ans, R(10)) : rm(P.ans, R(10)), /not 100/, '× 100');
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['D', 'F'].every(k => share('bronze', k) > 0.25), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['m', 'V', 'cub', 'disp'].every(k => share('silver', k) > 0.1), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['cv', 'id', 'idc', 'liq', 'mix'].every(k => share('gold', k) > 0.05), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.silver.rounded > 100, `silver: only ${stats.silver.rounded} answers rounded to 2 decimal places`);
for (const l of L.LEVELS) if (stats[l].words.floats || stats[l].words.sinks) ok(stats[l].words.floats > 0.2 * stats[l].words.sinks && stats[l].words.sinks > 0.2 * stats[l].words.floats, `balance: floats ${stats[l].words.floats}, sinks ${stats[l].words.sinks} at ${l}`);
ok(Object.keys(stats.gold.words).filter(w => TAB[w]).length >= 6, `gold: materials ${JSON.stringify(stats.gold.words)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 200; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's examples and the classic slips ──
const O = (n, c) => [n, c, ['1']];
const mk = z => SK.make(Object.assign({}, z), 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(r.feedback), `hint: ${qq.text} "${a}" ${msg} (got: ${r.feedback})`); };
const acc = (qq, list) => list.forEach(a => ok(qq.check(a).correct, `checker-accept: ${qq.text} accepts "${a}"`));
q = mk({ k: 'D', o: O('pebble', 'st'), m: '60', V: '24' }); ok(q.answerText === '2.5 g/cm³', 'make: 60 ÷ 24 = 2.5');
hint(q, '0.4', /Upside down/, 'V ÷ m'); acc(q, ['2.5', '2.5 g/cm3', '2.50', '5/2', 'd = 2.5', '2.5g/cm³', '2.5 g cm-3']);
acc(q, ['2.5 g/ml', '2.5 grams per cubic centimetre', '2.5 g cm^-3']);
r = q.check('2500 kg/m³'); ok(!r.correct && r.kind === 'unit' && /right in kg\/m³/.test(r.feedback), 'units: 2500 kg/m³ for 2.5 g/cm³ named');
r = q.check('2.5 kg'); ok(!r.correct && r.kind === 'unit', 'units: 2.5 kg is the wrong unit');
r = q.check('2.5 furlongs'); ok(!r.correct && r.kind === 'parse', 'units: an unreadable unit');
q = mk({ k: 'F', o: O('candle', 'wx'), m: '45', V: '50' }); ok(q.answerText === 'floats', 'make: candle 0.9 floats');
q = mk({ k: 'F', o: O('plastic toy', 'pl'), m: '36', V: '30' }); ok(q.answerText === 'sinks', 'make: toy 1.2 sinks');
r = q.check('floats and sinks'); ok(!r.correct && r.kind === 'parse', 'checker: both words');
r = q.check('1.2'); ok(!r.correct && /density/.test(r.feedback), 'checker: the density instead of a word');
q = mk({ k: 'm', o: O('stone', 'st'), D: '2.5', V: '40' }); ok(q.answerText === '100 g', 'make: 2.5 × 40 = 100');
q = mk({ k: 'V', o: O('steel bolt', 'mt'), D: '7.8', m: '156' }); ok(q.answerText === '20 cm³', 'make: 156 ÷ 7.8 = 20');
hint(q, '1216.8', /Divide/, 'm × D'); acc(q, ['20 ml', '20 cm3', '20 cubic centimetres', '20cm^3']);
q = mk({ k: 'cub', o: O('wooden block', 'wd'), a: '8', b: '5', h: '3', m: '90' }); ok(q.answerText === '0.75 g/cm³', 'make: cuboid 0.75');
hint(q, '5.625', /multiplies the three sides/, 'sides added'); hint(q, '120', /That is the volume/, 'the volume');
q = mk({ k: 'disp', o: O('pebble', 'st'), a: 50, b: 68, m: '47', w: 'D' }); ok(q.answerText === '2.61 g/cm³' && /2 decimal places\.$/.test(q.text), 'make: 47 ÷ 18 ≈ 2.61');
hint(q, '0.69', /reading after/, 'the reading after'); hint(q, '2.6', /2 decimal places/, '1 dp'); acc(q, ['2.61', '2.611', '2.61 g/cm3']);
q = mk({ k: 'cv', u: 'g/cm³', x: '2.7' }); ok(q.answerText === '2700 kg/m³', 'make: 2.7 → 2700'); hint(q, '270', /not 100/, '× 100'); hint(q, '0.0027', /multiply by 1000/, 'wrong way');
acc(q, ['2700', '2,700', '2 700', '2700 kg/m3', '2700kg/m³']);
r = q.check('2.7 g/cm³'); ok(!r.correct && r.kind === 'unit' && /right in g\/cm³/.test(r.feedback), 'units: 2.7 g/cm³ for 2700 kg/m³ named');
q = mk({ k: 'cv', u: 'kg/m³', x: '920' }); ok(q.answerText === '0.92 g/cm³', 'make: 920 → 0.92');
q = mk({ k: 'id', V: '12', m: '94.44' }); ok(q.answerText === 'iron', 'make: 7.87 is iron'); hint(q, 'copper', /closest value/, 'wrong material');
r = q.check('7.87'); ok(!r.correct && /table/.test(r.feedback), 'checker: the density instead of the material');
q = mk({ k: 'id', si: 1, V: '0.002', m: '5.4' }); ok(q.answerText === 'aluminium', 'make: 5.4 kg / 0.002 m³ is aluminium'); acc(q, ['aluminum', 'Aluminium', 'It is aluminium.']);
q = mk({ k: 'mix', nm: 'bar', c: 'cu', a: '10', b: '5', h: '4', m: '1.792' }); ok(q.answerText === '8.96 g/cm³', 'make: 1.792 kg bar is 8.96'); hint(q, '0.00896', /grams first/, 'kg left');
q = mk({ k: 'mix', nm: 'bar', c: 'cu', a: '10', b: '5', h: '4', m: '1.792', ku: 1 }); ok(q.answerText === '8960 kg/m³', 'make: 8960 kg/m³'); hint(q, '8.96', /multiply by 1000/, 'left in g/cm³');
q = mk({ k: 'liq', nm: 'ice cube', c: 'ic', lq: 'ethanol', V: '20', m: '18.4' }); ok(q.answerText === 'sinks' && /^An ice cube/.test(q.text), 'make: ice sinks in ethanol');
q = mk({ k: 'liq', nm: 'iron nail', c: 'fe', lq: 'mercury', V: '3', m: '23.61' }); ok(q.answerText === 'floats', 'make: iron floats on mercury');
q = mk({ k: 'liq', nm: 'gold ring', c: 'au', lq: 'mercury', V: '2', m: '38.6' }); ok(q.answerText === 'sinks', 'make: gold sinks in mercury');
q = mk({ k: 'D', o: O('pebble', 'st'), m: '60', V: '24' });
for (const bad of ['', '   ', 'abc', '3,5', '1/0', '--5', '9'.repeat(50)]) { r = q.check(bad); ok(r && !r.correct && r.feedback.length > 3, `fuzz: "${bad}"`); }
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,./ gcmkl³^3=floatsinkiron'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of [q, mk({ k: 'F', o: O('candle', 'wx'), m: '45', V: '50' }), mk({ k: 'id', V: '12', m: '94.44' }), mk({ k: 'disp', o: O('pebble', 'st'), a: 50, b: 68, m: '47', w: 'D' })]) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. online marking: the skill reads units itself (q.unitGuard, so units.js leaves it alone): a bare number or the right unit is right, a wrong unit is not ──
require(path.join(DIR, 'units.js'));
for (const lv of L.LEVELS) for (let k = 0; k < 30; k++) for (const qq of L.sheet(SK, { seed: 'UNIT' + k, level: lv, n: 12 }).questions) {
  if (/^[a-z]+$/.test(qq.answerText)) { ok(qq.check(qq.answerText).correct, `units: word answer ${qq.answerText} rejected`); continue; }
  const [v, u] = qq.answerText.split(' ');
  ok(qq.check(v).correct && qq.check(qq.answerText).correct, `units: ${qq.answerText} or its bare number rejected online`);
  const wrong = v + ' ' + { 'g/cm³': 'kg/m³', 'kg/m³': 'g/cm³', g: 'kg', 'cm³': 'g' }[u];
  r = qq.check(wrong); ok(!r.correct && r.kind === 'unit', `units: "${wrong}" accepted for ${qq.answerText}`);
}

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'density.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 22 * 1024, `size: density.js is ${bytes} bytes (budget 22 KB: five kinds of diagram and its own unit reader)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-density: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly (BigInt fractions), ` +
  `${stats.bronze.figs + stats.silver.figs + stats.gold.figs} drawings read back; silver ${JSON.stringify(stats.silver.kinds)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
