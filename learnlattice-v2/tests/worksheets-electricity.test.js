// Electricity calculations generator: every answer, every level, every circuit drawing read back, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("A resistor has a current of
// 250 mA through it and a resistance of 1.2 kΩ. Find the potential difference across it in V.", "... is used for 45 min
// a day for 7 days. Electricity costs 30 cents per kWh. Find the cost in cents.", "A 12 V battery is connected to
// resistors of 10 Ω and 4 Ω in parallel. ...") is read here and worked out here with exact BigInt fractions and this
// file's own unit factors. The printed answer is compared with a value formatted here: exact when it has at most 3
// significant figures, otherwise rounded to the 3 significant figures the question then states. Each circuit is read
// back: the cell shows the battery's p.d., the resistors their values in order, the ammeter the current, series or
// parallel as the question says. Run: node tests/worksheets-electricity.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'electricity.js'));
const SK = L.skills.electricity;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<span class="wel-ext">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ── exact fractions, BigInt ──
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const k = gcd(n, d) || 1n; return { n: n / k, d: d / k }; }
const D = s => { const [w, f = ''] = String(s).split('.'); return R(BigInt(w + f), 10n ** BigInt(f.length)); };
const rm = (a, b) => R(a.n * b.n, a.d * b.d), rdv = (a, b) => R(a.n * b.d, a.d * b.n), ra = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
const req = (a, b) => a.n === b.n && a.d === b.d, fv = a => Number(a.n) / Number(a.d);
function exact(a) { // a terminating decimal, shortest form, or null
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
// this file's own unit factors to the base unit
const U = { V: 1n, A: 1n, mA: [1n, 1000n], 'Ω': 1n, 'kΩ': 1000n, s: 1n, min: 60n, h: 3600n, C: 1n, W: 1n, J: 1n };
const B = (v, u) => { const f = U[u]; return Array.isArray(f) ? rdv(D(v), R(f[1])) : rm(D(v), R(f)); };
const ONE = R(1), THOU = R(1000);

const CO = '(resistor|lamp|heating element)', NUM = '([\\d.]+)';
function readQ(t) {
  let m, P;
  const rnd = / Give your answer to 3 significant figures\.$/.test(t); t = t.replace(/ Give your answer to 3 significant figures\.$/, '');
  const art = (a, w) => { if (a !== (/^[aeiou]/i.test(w) ? 'An' : 'A')) throw new Error('article: ' + t); };
  if ((m = t.match(new RegExp(`^(An?) ${CO} has a current of ${NUM} (A|mA) through it and a resistance of ${NUM} (Ω|kΩ)\\. Find the potential difference across it in V\\.$`)))) {
    art(m[1], m[2]); P = { kind: 'V', comp: m[2], I: m[3] + ' ' + m[4], R: m[5] + ' ' + m[6], ans: rm(B(m[3], m[4]), B(m[5], m[6])), unit: 'V', cell: '? V' };
    P.slips = [[rm(D(m[3]), B(m[5], m[6])), m[4] === 'mA' && /mA to A/], [rm(B(m[3], m[4]), D(m[5])), m[6] === 'kΩ' && /kΩ to Ω/]];
  } else if ((m = t.match(new RegExp(`^(An?) ${CO} has a resistance of ${NUM} (Ω|kΩ) and a potential difference of ${NUM} V across it\\. Find the current through it in (A|mA)\\.$`)))) {
    art(m[1], m[2]); const a = rdv(D(m[5]), B(m[3], m[4]));
    P = { kind: 'I', comp: m[2], R: m[3] + ' ' + m[4], cell: m[5] + ' V', I: '? ' + m[6], ans: m[6] === 'mA' ? rm(a, THOU) : a, unit: m[6] };
    if (m[6] === 'A' && fv(a) < 0.1) throw new Error('a current under 0.1 A asked in A: ' + t);
    P.slips = [[m[6] === 'mA' ? rm(rdv(B(m[3], m[4]), D(m[5])), THOU) : rdv(B(m[3], m[4]), D(m[5])), /Upside down/]];
  } else if ((m = t.match(new RegExp(`^(An?) ${CO} has a potential difference of ${NUM} V across it and a current of ${NUM} (A|mA) through it\\. Find (its resistance in Ω|its power in W)\\.$`)))) {
    art(m[1], m[2]); const i = B(m[4], m[5]), v = D(m[3]), r = /resistance/.test(m[6]);
    P = { kind: r ? 'R' : 'P', comp: m[2], cell: m[3] + ' V', I: m[4] + ' ' + m[5], R: r ? '? Ω' : 'P = ? W', ans: r ? rdv(v, i) : rm(v, i), unit: r ? 'Ω' : 'W' };
    P.slips = r ? [[rdv(i, v), /Upside down/]] : [[rdv(v, i), /multiply/]];
  } else if ((m = t.match(/^A current of ([\d.]+) (A|mA) flows for (\d+) (s|min)\. Find the charge that flows in C\.$/))) {
    P = { kind: 'Q', I: m[1] + ' ' + m[2], time: 't = ' + m[3] + ' ' + m[4], ans: rm(B(m[1], m[2]), B(m[3], m[4])), unit: 'C' };
    P.slips = [[rm(B(m[1], m[2]), D(m[3])), m[4] === 'min' && /minutes to seconds/]];
  } else if ((m = t.match(/^A charge of ([\d.]+) C flows in (\d+) s\. Find the current in A\.$/))) {
    P = { kind: 'Qi', I: '? A', time: 't = ' + m[2] + ' s', ans: rdv(D(m[1]), D(m[2])), unit: 'A', slips: [[rdv(D(m[2]), D(m[1])), /Upside down/]] };
  } else if ((m = t.match(/^A current of ([\d.]+) A carries a charge of ([\d.]+) C\. Find the time this takes in s\.$/))) {
    P = { kind: 'Qt', I: m[1] + ' A', time: 't = ?', ans: rdv(D(m[2]), D(m[1])), unit: 's', slips: [[rdv(D(m[1]), D(m[2])), /Upside down/]] };
  } else if ((m = t.match(new RegExp(`^A current of ${NUM} A flows through an? (resistor|heating element) of resistance ${NUM} Ω\\. Find the power in W\\.$`)))) {
    const i = D(m[1]);
    P = { kind: 'P2', I: m[1] + ' A', R: m[3] + ' Ω', ans: rm(rm(i, i), D(m[3])), unit: 'W', slips: [[rm(i, D(m[3])), /Square the current/]] };
  } else if ((m = t.match(/^(An?) ([a-z -]+) is rated (\d+) W and runs on (\d+) V\. Find the current it draws in A\.$/))) {
    art(m[1], m[2]); P = { kind: 'IP', app: m[2], plate: [m[2], m[3] + ' W', m[4] + ' V'], ans: rdv(D(m[3]), D(m[4])), unit: 'A', slips: [[rdv(D(m[4]), D(m[3])), /Upside down/]] };
  } else if ((m = t.match(/^(An?) ([a-z -]+) rated (\d+) W is switched on for (\d+) (s|min)\. Find the energy it transfers in (J|kJ)\.$/))) {
    art(m[1], m[2]); const e = rm(D(m[3]), B(m[4], m[5]));
    if ((m[6] === 'kJ') !== (fv(e) >= 1e5)) throw new Error('J or kJ chosen wrongly: ' + t);
    P = { kind: 'E', app: m[2], plate: [m[2], m[3] + ' W', m[4] + ' ' + m[5]], ans: m[6] === 'kJ' ? rdv(e, THOU) : e, unit: m[6] };
    P.slips = [[rdv(rm(D(m[3]), D(m[4])), m[6] === 'kJ' ? THOU : ONE), m[5] === 'min' && /minutes to seconds/]];
  } else if ((m = t.match(/^(An?) ([a-z -]+) rated (\d+) W is used for ([\d.]+) (h|min)( a day for (\d+) days)?\. (?:Find the energy it transfers in kWh\.|Electricity costs (\d+) cents per kWh\. Find the cost in cents\.)$/))) {
    art(m[1], m[2]); const days = R(m[7] || 1), hrs = rm(m[5] === 'h' ? D(m[4]) : rdv(D(m[4]), R(60)), days), kwh = rm(rdv(D(m[3]), THOU), hrs);
    const tl = m[4] + ' ' + m[5] + (m[7] ? ' × ' + m[7] : '');
    if (m[8]) { P = { kind: 'cost', app: m[2], plate: [m[2], m[3] + ' W', tl, m[8] + ' cents per kWh'], ans: rm(kwh, D(m[8])), unit: 'cents', kwh };
      if (P.ans.d !== 1n) throw new Error('cost not a whole number of cents: ' + t);
      P.slips = [[rm(rm(D(m[3]), hrs), D(m[8])), /watts to kilowatts/]]; }
    else { P = { kind: 'kWh', app: m[2], plate: [m[2], m[3] + ' W', tl], ans: kwh, unit: 'kWh', slips: [[rm(D(m[3]), hrs), /watts to kilowatts/]] }; }
    if (m[5] === 'min') P.slips.push([rm(rm(rdv(D(m[3]), THOU), rm(D(m[4]), days)), m[8] ? D(m[8]) : ONE), /minutes to hours/]);
  } else if ((m = t.match(/^Resistors of ([\d.]+) Ω(?:, ([\d.]+) Ω)? and ([\d.]+) Ω are connected in (series|parallel)\. Find (the total|their combined) resistance in Ω\.$/))) {
    const Rs = [m[1], m[2], m[3]].filter(Boolean).map(D), sum = Rs.reduce(ra);
    if (m[4] === 'series') { if (m[5] !== 'the total') throw new Error('wording: ' + t); P = { kind: 'sR', Rs: [m[1], m[2], m[3]].filter(Boolean), ans: sum, unit: 'Ω', par: false }; }
    else { if (Rs.length !== 2 || m[5] !== 'their combined') throw new Error('parallel of three or wording: ' + t);
      const rp = rdv(ONE, ra(rdv(ONE, Rs[0]), rdv(ONE, Rs[1])));
      if (!(fv(rp) < Math.min(fv(Rs[0]), fv(Rs[1])))) throw new Error('combined not below the smaller: ' + t);
      P = { kind: 'pR', Rs: [m[1], m[3]], ans: rp, unit: 'Ω', par: true, ext: true, slips: [[sum, /series total/]] }; }
  } else if ((m = t.match(/^A ([\d.]+) V battery is connected to resistors of ([\d.]+) Ω(?:, ([\d.]+) Ω)? and ([\d.]+) Ω in (series|parallel)\. Find (the current in the circuit in A|the current from the battery in A|the potential difference across the ([\d.]+) Ω resistor in V|the current through the ([\d.]+) Ω resistor in A)\.$/))) {
    const V = D(m[1]), Rn = [m[2], m[3], m[4]].filter(Boolean), Rs = Rn.map(D), sum = Rs.reduce(ra), par = m[5] === 'parallel';
    if (new Set(Rn).size !== Rn.length) throw new Error('two resistors the same, the one asked about is unclear: ' + t);
    P = { Rs: Rn, cell: m[1] + ' V', par };
    if (!par) {
      const I = rdv(V, sum);
      if (/in the circuit/.test(m[6])) Object.assign(P, { kind: 'sI', ans: I, unit: 'A', I: '? A', slips: [[rdv(V, Rs[0]), /every resistor/]] });
      else if (m[7]) { const k = Rn.indexOf(m[7]); if (k < 0) throw new Error('resistor not in circuit: ' + t); Object.assign(P, { kind: 'sV', ans: rm(I, Rs[k]), unit: 'V', hi: k, slips: [[V, /shared/]] }); }
      else throw new Error('series question with parallel wording: ' + t);
    } else {
      if (Rs.length !== 2) throw new Error('parallel of three: ' + t);
      const b = Rs.map(r => rdv(V, r));
      if (/from the battery/.test(m[6])) Object.assign(P, { kind: 'pI', ans: ra(b[0], b[1]), unit: 'A', I: '? A', slips: [[rdv(V, sum), /treats them as series/], [b[0], /one branch/]] });
      else if (m[8]) { const k = Rn.indexOf(m[8]); if (k < 0) throw new Error('resistor not in circuit: ' + t); Object.assign(P, { kind: 'pB', ans: b[k], unit: 'A', hi: k, slips: [[rdv(V, sum), /full p\.d\./]] }); }
      else throw new Error('parallel question with series wording: ' + t);
    }
  } else throw new Error('unknown question ' + t);
  P.rnd = rnd; P.slips = (P.slips || []).filter(x => x[1]);
  return P;
}
// the answer as it must be printed, and whether the question had to ask for 3 s.f.
function want(P) {
  const e = exact(P.ans);
  if (P.kind === 'cost') return [e, false]; // money: a whole number of cents, never rounded
  if (e !== null && sigOf(e) <= 3) return [e, false];
  const [s, half] = sf3(P.ans); if (half) throw new Error('exactly half way: ' + fv(P.ans));
  return [s, true];
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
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
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
        let P, W;
        try { P = readQ(q.text); W = want(P); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        const all = q.html + q.answerHtml + q.steps.map(x => x.html).join('');
        ok(!/NaN|undefined|Infinity|null|−0(?![.\d])|(^|[^\d])-0(?![.\d])/.test(strip(all)), `junk: NaN, undefined or −0 printed: ${tag}`);
        ok(strip(q.html) === q.text, `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        ok(P.ans.n > 0n, `value: not positive: ${tag}`);
        ok(W[1] === P.rnd, `sf: the question ${P.rnd ? 'asks for 3 s.f. but the answer is exact' : 'needs 3 s.f. but does not say so'}: ${tag}`);
        if (W[1]) st.rounded++;
        ok(q.answerText === W[0] + ' ' + P.unit, `value: printed ${q.answerText}, computed ${W[0]} ${P.unit}: ${tag}`);
        ok(fv(P.ans) < 1e5, `size: answer too big: ${tag}`);
        // the worked solution ends with the answer and rounds where it should
        const lines = q.steps.map(x => strip(x.html)), body = lines.join(' | ');
        ok(lines[lines.length - 1] === 'answer = ' + q.answerText, `steps: the last line "${lines[lines.length - 1]}": ${tag}`);
        if (P.rnd) ok(body.includes('≈ ' + q.answerText + ' (3 s.f.)'), `steps: no rounding line: ${tag}`);
        else ok(!/3 s\.f\./.test(body), `steps: rounds an exact answer: ${tag}`);
        if (/mA|kΩ| min /.test(q.text) && !/^Find/.test(q.text) && P.kind !== 'kWh' && P.kind !== 'cost') ok(/convert/.test(body), `steps: a unit is not converted: ${tag}`);
        if (P.kind === 'pR') ok(body.includes('1/R = 1/' + P.Rs[0] + ' + 1/' + P.Rs[1]) && /flip it/.test(body), `steps: the parallel formula: ${tag}`);
        if (P.kind === 'pI') ok(/I₁ =/.test(body) && /I₂ =/.test(body), `steps: the branch currents: ${tag}`);
        if (P.kind === 'sI' || P.kind === 'sV') ok(body.includes('R = ' + P.Rs.map(x => x + ' Ω').join(' + ') + ' = ' + exact(P.Rs.map(D).reduce(ra)) + ' Ω'), `steps: the series total: ${tag}`);
        if (P.kind === 'kWh' || P.kind === 'cost') ok(/÷ 1000 = [\d.]+ kW/.test(body), `steps: W to kW: ${tag}`);
        // Extended chip on the parallel formula only
        ok(/wel-ext/.test(q.html) === !!P.ext, `extended: the Extended label ${P.ext ? 'missing' : 'shown'}: ${tag}`);
        // ── the drawing, read back ──
        const svg = (q.html.match(/<svg class="wel-fig ([^"]*)"[^>]*>([\s\S]*?)<\/svg>/) || []);
        const texts = svg[2] ? [...svg[2].matchAll(/<text class="wel-t ([^"]*)"[^>]*>([^<]*)<\/text>/g)].map(x => [x[1].trim().split(' '), x[2]]) : [];
        const txt = c => texts.filter(x => x[0].includes(c)).map(x => x[1]);
        if (!ok(svg[2], `figure: nothing drawn: ${tag}`)) continue;
        st.figs++;
        if (P.plate) {
          ok(/wel-ap/.test(svg[1]), `figure: no rating plate: ${tag}`);
          const got = [txt('wel-tn')[0], txt('wel-tp')[0], ...txt('wel-tt'), ...txt('wel-tk')];
          ok(got.join('|') === P.plate.join('|'), `figure: the plate reads ${got}, expected ${P.plate}: ${tag}`);
        } else {
          ok(/wel-cc/.test(svg[1]) && /wel-pa/.test(svg[1]) === !!P.par, `figure: series or parallel drawn wrongly: ${tag}`);
          ok((svg[2].match(/class="wel-cl"/g) || []).length === 1 && (svg[2].match(/class="wel-cs"/g) || []).length === 1, `figure: the cell symbol: ${tag}`);
          ok((txt('wel-tc')[0] || '') === (P.cell || ''), `figure: the cell reads ${txt('wel-tc')}, expected ${P.cell || 'nothing'}: ${tag}`);
          if (P.Rs) ok(txt('wel-tr').join('|') === P.Rs.map(x => x + ' Ω').join('|'), `figure: the resistors read ${txt('wel-tr')}: ${tag}`);
          else if (P.R) ok(txt('wel-tr').join('|') === P.R, `figure: the component reads ${txt('wel-tr')}, expected ${P.R}: ${tag}`);
          const nR = (svg[2].match(/class="wel-r wel-r\d/g) || []).length + (svg[2].match(/class="wel-lp"/g) || []).length;
          ok(nR === (P.Rs ? P.Rs.length : 1), `figure: ${nR} components drawn: ${tag}`);
          if (P.comp === 'lamp') ok(/wel-lp/.test(svg[2]), `figure: a lamp drawn as a resistor: ${tag}`);
          if (P.I) ok(txt('wel-ta').join() === P.I, `figure: the ammeter reads ${txt('wel-ta')}, expected ${P.I}: ${tag}`);
          if (P.time) ok(txt('wel-tt').join() === P.time, `figure: the time reads ${txt('wel-tt')}: ${tag}`);
          if (P.hi != null) ok(new RegExp(`wel-r${P.hi} wel-hi"`).test(svg[2]) && (svg[2].match(/wel-hi/g) || []).length === 1, `figure: the resistor asked about is not highlighted: ${tag}`);
          const un = texts.filter(x => x[0].includes('wel-un')).map(x => x[1]);
          ok(un.every(x => x.includes('?')) && texts.filter(x => x[1].includes('?')).every(x => x[0].includes('wel-un')), `figure: the unknown is not marked pink: ${tag}`);
        }
        // ── level contents ──
        const lv = { bronze: ['V', 'I', 'R', 'Q', 'Qi', 'Qt'], silver: ['P', 'P2', 'IP', 'E', 'kWh', 'cost'], gold: ['sR', 'sI', 'sV', 'pR', 'pI', 'pB'] }[level];
        ok(lv.includes(P.kind), `level: ${P.kind} on a ${level} sheet: ${tag}`);
        // ── accepted forms ──
        const v = q.answerText.split(' ')[0], u = P.unit;
        const forms = [q.answerText, ' ' + q.answerText + ' ', v, v + u];
        forms.push(...({ V: [v + ' volts', 'V = ' + v], A: [v + ' amps', v + 'a', 'I = ' + v], mA: [v + ' ma', v + ' milliamps'], 'Ω': [v + ' ohms', v + 'ohm', v + ' Ω'], C: [v + ' coulombs', v + 'c'],
          W: [v + ' watts', v + 'w', 'P = ' + v], J: [v + ' joules', v + 'j'], kJ: [v + ' kj'], kWh: [v + ' kwh', v + ' kW h'], s: [v + ' seconds', v + 's'], cents: [v + 'c', v + ' cents', v + '¢'] })[u]);
        if (u === 'cents') forms.push('$' + (fv(P.ans) / 100).toFixed(2));
        if (P.rnd) { forms.push(fv(P.ans).toPrecision(4), fv(P.ans).toPrecision(5)); }
        if (+v >= 1000 && !v.includes('.')) forms.push(v.replace(/(\d)(?=(\d{3})+$)/, '$1,'));
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // ── wrong answers: never correct, always a hint ──
        const vv = fv(P.ans);
        for (const w of [vv * 2, vv / 10, vv * 10, vv + (P.rnd ? Math.pow(10, Math.floor(Math.log10(vv)) - 1) : 1)]) {
          const s2 = P.rnd ? w.toPrecision(3) : String(+w.toPrecision(8)), r = q.check(s2);
          if (Math.abs(+s2 - vv) < 1e-9 * vv) continue;
          ok(!r.correct && r.feedback.length > 15, `reject: "${s2}" accepted or no hint: ${tag}`);
        }
        if (P.rnd) { const r = q.check(vv.toPrecision(2)); ok(!r.correct && (/3 significant figures/.test(r.feedback) || r.feedback.length > 15), `round: 2 s.f. not asked for 3: ${tag}`); }
        // the classic slips, named
        for (const [sv, re] of P.slips) {
          if (req(sv, P.ans) || Math.abs(fv(sv) - vv) < 0.006 * vv) continue;
          const e = exact(sv), s3 = e !== null && sigOf(e) <= 4 ? e : sf3(sv)[0], r = q.check(s3);
          ok(!r.correct && re.test(r.feedback), `hint: slip ${s3} not named ${re} (${r.feedback}): ${tag}`);
        }
        // a wrong unit is never right; the right value in the other unit is named
        const other = { V: 'A', A: 'mA', mA: 'A', 'Ω': 'V', C: 'A', W: 'J', J: 'W', kJ: 'J', kWh: 'J', s: 'C', cents: 'kWh' }[u];
        const rw = q.check(v + ' ' + other); ok(!rw.correct && rw.kind === 'unit', `units: "${v} ${other}" accepted: ${tag}`);
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['V', 'I', 'R', 'Q'].every(k => share('bronze', k) > 0.1) && share('bronze', 'Qi') + share('bronze', 'Qt') > 0.03, `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['P', 'P2', 'IP', 'E', 'kWh', 'cost'].every(k => share('silver', k) > 0.05), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['sR', 'sI', 'sV', 'pR', 'pI', 'pB'].every(k => share('gold', k) > 0.05), `gold: mix (${JSON.stringify(stats.gold.kinds)})`);
for (const l of L.LEVELS) ok(stats[l].rounded > 0.04 * stats[l].n && stats[l].rounded < 0.6 * stats[l].n, `sf: ${stats[l].rounded} of ${stats[l].n} ${l} answers rounded`);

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

// ── 2b. topic sheets: only the chosen topics, no question twice, the code rebuilds the sheet ──
const TOPIC = { V: 1, I: 1, R: 1, Q: 2, Qi: 2, Qt: 2, P: 3, P2: 3, IP: 3, E: 4, kWh: 4, cost: 4, sR: 5, sI: 5, sV: 5, pR: 6, pI: 6, pB: 6 };
const HAS = { bronze: '12', silver: '34', gold: '56' };
const fm = fs.readFileSync(path.join(__dirname, '../content/worksheets/science/physics/electricity.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(fm && fm[1] === JSON.stringify(SK.topics.map(t => t.name)).replace(/","/g, '", "'), 'topics: the page lists the same names in the same order');
for (const level of L.LEVELS) {
  for (const m of HAS[level]) {
    for (let s = 0; s < 40; s++) {
      const k = s % 2 ? 24 : 12;
      L.sheets(SK, { seed: L.newCode(), level, n: k, v: 4, mix: m }).forEach(sh => {
        sh.questions.forEach(q => { const P = readQ(q.text); ok(TOPIC[P.kind] === +m, `topic: ${level} ${m} has ${q.text}`); });
        ok(new Set(sh.questions.map(q => q.text)).size === k, `topic: ${level} ${m} n=${k} repeats a question`);
        ok(sh.mix === m && sh.code.endsWith('-' + m) && sh.line, `topic: ${level} ${m} code ${sh.code}`);
        const c = L.parseCode(sh.code); ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === sh.questions.map(q => q.text).join(), `topic: code ${sh.code}`);
      });
    }
  }
  const full = L.sheet(SK, { seed: 'K7QM4', level, n: 12 });
  ['', HAS[level], '123456'].forEach(m => ok(L.sheet(SK, { seed: 'K7QM4', level, n: 12, mix: m }).code === full.code, `topic: ${level} "${m}" is the full sheet`));
}

// ── 3. the page's examples and the classic slips ──
const mk = z => SK.make(Object.assign({}, z), 'gold'), g = (s, u) => ({ s, u });
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(r.feedback), `hint: ${qq.text} "${a}" ${msg} (got: ${r.feedback})`); };
const acc = (qq, list) => list.forEach(a => ok(qq.check(a).correct, `checker-accept: ${qq.text} accepts "${a}"`));
q = mk({ k: 'V', c: ['resistor', 0], I: g('250', 'mA'), R: g('1.2', 'kΩ') }); ok(q.answerText === '300 V', 'make: 0.25 A × 1200 Ω = 300 V');
q = mk({ k: 'V', c: ['resistor', 0], I: g('250', 'mA'), R: g('12', 'Ω') }); ok(q.answerText === '3 V', 'make: 0.25 × 12 = 3');
hint(q, '3000', /mA to A/, 'mA not changed'); acc(q, ['3', '3 V', '3v', '3 volts', 'V = 3', '3.0']);
r = q.check('3 A'); ok(!r.correct && r.kind === 'unit', 'units: 3 A for 3 V');
q = mk({ k: 'I', c: ['resistor', 0], V: '6', R: g('4.7', 'kΩ'), u: 'mA' }); ok(q && q.answerText === '1.28 mA' && /3 significant figures\.$/.test(q.text), 'make: 6 ÷ 4700 = 1.28 mA');
acc(q, ['1.28', '1.277', '1.28 mA', '1.28ma']); hint(q, '1.3', /3 significant figures/, '2 s.f.');
r = q.check('0.00128 A'); ok(!r.correct && r.kind === 'unit' && /right in A/.test(r.feedback), 'units: 0.00128 A for 1.28 mA named');
hint(q, '783000', /Upside down/, 'R ÷ V');
q = mk({ k: 'R', c: ['lamp', 1], V: '6', I: g('250', 'mA') }); ok(q.answerText === '24 Ω', 'make: 6 ÷ 0.25 = 24'); hint(q, '0.024', /mA to A/, 'mA kept'); acc(q, ['24 ohms', '24 Ω', '24ohm', 'R = 24']);
q = mk({ k: 'Q', I: g('1.5', 'A'), t: g('4', 'min') }); ok(q.answerText === '360 C', 'make: 1.5 × 240 = 360'); hint(q, '6', /minutes to seconds/, 'min');
q = mk({ k: 'P2', c: ['resistor', 0], I: '0.5', R: '12' }); ok(q.answerText === '3 W', 'make: 0.5² × 12 = 3'); hint(q, '6', /Square the current/, 'I × R'); hint(q, '12', /I × I/, 'I × 2');
q = mk({ k: 'IP', a: 'kettle', P: '2000', V: '230' }); ok(q.answerText === '8.70 A', 'make: 2000 ÷ 230 = 8.70 (3 s.f.)'); acc(q, ['8.70', '8.696', '8.7 0'.replace(' ', '')]);
r = q.check('8.7'); ok(!r.correct && /3 significant figures/.test(r.feedback), 'sf: 8.7 asked for 3 s.f.');
q = mk({ k: 'E', a: 'kettle', P: '2000', t: g('3', 'min'), u: 'kJ' }); ok(q.answerText === '360 kJ', 'make: 2000 × 180 = 360 kJ');
r = q.check('360000 J'); ok(!r.correct && r.kind === 'unit' && /right in J/.test(r.feedback), 'units: 360000 J for 360 kJ named');
q = mk({ k: 'kWh', a: 'electric heater', P: '2000', t: g('45', 'min') }); ok(q.answerText === '1.5 kWh' && /^An electric heater/.test(q.text), 'make: 2 kW × 0.75 h = 1.5 kWh');
hint(q, '1500', /watts to kilowatts/, 'W'); hint(q, '90', /minutes to hours/, 'min');
q = mk({ k: 'cost', a: 'electric heater', P: '2000', t: g('3', 'h'), d: 7, c: '30' }); ok(q.answerText === '1260 cents', 'make: 2 × 21 × 30 = 1260');
acc(q, ['1260', '1,260', '$12.60', '1260c', '1260 cents']); hint(q, '180', /one day/, 'one day');
q = mk({ k: 'sV', V: '12', R: ['10', '20'], n: 1 }); ok(q.answerText === '8 V', 'make: series 12 V, 20 Ω of 30 Ω = 8 V'); hint(q, '4', /other resistor/, 'other'); hint(q, '6', /proportion/, 'equal share');
q = mk({ k: 'pR', R: ['6', '3'] }); ok(q.answerText === '2 Ω' && /wel-ext/.test(q.html), 'make: 6 ∥ 3 = 2'); hint(q, '9', /series total/, 'sum'); hint(q, '0.5', /Flip it/, '1/R');
q = mk({ k: 'pR', R: ['10', '15'] }); ok(q.answerText === '6 Ω', 'make: 10 ∥ 15 = 6');
q = mk({ k: 'P', c: ['lamp', 1], V: '12', I: g('0.6', 'A') }); ok(q.answerText === '7.2 W', 'make: 12 × 0.6 = 7.2 W');
q = mk({ k: 'pR', R: ['22', '100'] }); ok(q.answerText === '18.0 Ω' && /3 significant figures/.test(q.text), 'make: 22 ∥ 100 = 18.0 (3 s.f.)'); acc(q, ['18.0', '18.03', '18.0 ohms']);
q = mk({ k: 'kWh', a: 'electric heater', P: '2000', t: g('3', 'h'), d: 7 }); ok(q.answerText === '42 kWh', 'make: 2 kW × 21 h = 42 kWh');
q = mk({ k: 'pI', V: '12', R: ['4', '6'] }); ok(q.answerText === '5 A', 'make: 3 + 2 = 5 A'); hint(q, '1.2', /treats them as series/, 'series'); hint(q, '3', /one branch/, 'branch');
q = mk({ k: 'V', c: ['resistor', 0], I: g('250', 'mA'), R: g('12', 'Ω') });
for (const bad of ['', '   ', 'abc', '3,5', '1/0', '--5', '9'.repeat(50), '3 furlongs']) { r = q.check(bad); ok(r && !r.correct && r.feedback.length > 3, `fuzz: "${bad}"`); }
let seedR = 24680; const rnd = () => { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; };
const probes = [q, mk({ k: 'I', c: ['resistor', 0], V: '6', R: g('4.7', 'kΩ'), u: 'mA' }), mk({ k: 'cost', a: 'kettle', P: '2000', t: g('3', 'h'), d: 7, c: '30' }), mk({ k: 'pR', R: ['22', '100'] })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,./ vVaAmΩkwhcj$=ohs'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of probes) { let res; try { res = qq.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}

// ── 4. online marking: the skill reads units itself (q.unitGuard, so units.js leaves it alone) ──
require(path.join(DIR, 'units.js'));
for (const lv of L.LEVELS) for (let k = 0; k < 30; k++) for (const qq of L.sheet(SK, { seed: 'UNIT' + k, level: lv, n: 12 }).questions) {
  const [v] = qq.answerText.split(' ');
  ok(qq.unitGuard === true && qq.check(v).correct && qq.check(qq.answerText).correct, `units: ${qq.answerText} or its bare number rejected online`);
}

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'electricity.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 28 * 1024, `size: electricity.js is ${bytes} bytes (budget 28 KB: series and parallel circuits, rating plates and its own unit reader)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-electricity: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly (BigInt fractions), ` +
  `${stats.bronze.figs + stats.silver.figs + stats.gold.figs} drawings read back; rounded to 3 s.f.: ${L.LEVELS.map(l => stats[l].rounded).join(', ')}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
