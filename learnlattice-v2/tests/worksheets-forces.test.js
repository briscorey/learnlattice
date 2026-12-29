// Forces, acceleration and momentum generator: every answer, every level, every drawing read back, the answer checker.
// Verified INDEPENDENTLY of the skill and of the engine's fractions: the printed question ("A car of mass 1200 kg
// accelerates at 2 m/s². ...", "Trolley A (2 kg) moves to the right at 3 m/s. Trolley B (1 kg) moves to the left at
// 2 m/s. ...") is read here and worked out here with exact BigInt fractions, right and up positive. Square roots
// (v² = u² + 2as) are checked by squaring. The printed answer is compared with a value formatted here: exact up to 4
// figures, otherwise rounded to the 3 significant figures the question then states. Each drawing is read back: the
// arrows point the right way with lengths to one scale, the labels are the question's numbers, the velocity–time graph
// passes through its points. Run: node tests/worksheets-forces.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'forces.js'));
const SK = L.skills.forces;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<span class="wfo-ext[^"]*">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, ' ').replace(/[ \n]+/g, ' ').trim();

// ── exact fractions, BigInt ──
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const k = gcd(n, d) || 1n; return { n: n / k, d: d / k }; }
const D = s => { const [w, f = ''] = String(s).split('.'); return R(BigInt(w + f), 10n ** BigInt(f.length)); };
const rs = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d), neg = a => R(-a.n, a.d), abs = a => a.n < 0n ? neg(a) : a;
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
const ONE = R(1), TWO = R(2), K = R(1000), G = D('9.8'), ZERO = R(0);
const clean = s => s.replace(/(\d)\u00a0(?=\d)/g, '$1'); // 14 000 (no-break space) -> 14000
const sn = s => /^[−-]/.test(s) ? neg(D(s.slice(1))) : D(s); // a signed number as printed
// v = √x to 3 s.f., checked by squaring: the only 3-figure decimal whose half steps bracket √x
function root3(x) {
  const g = Math.sqrt(fv(x)), e = Math.floor(Math.log10(g)), u = 10 ** (e - 2), t = (Math.round(g / u) * u).toFixed(Math.max(0, 2 - e));
  const half = rdv(D((u).toFixed(Math.max(0, 2 - e))), TWO), lo = rs(D(t), half), hi = ra(D(t), half);
  if (!(fv(rs(x, rm(lo, lo))) > 0 && fv(rs(rm(hi, hi), x)) > 0)) throw new Error('root rounding of ' + fv(x));
  return t;
}
function rootExact(x) { // exact root as a fraction, or null
  const q = n => { let r = BigInt(Math.round(Math.sqrt(Number(n)))); return r * r === n ? r : null; };
  const a = q(x.n), b = q(x.d); return a !== null && b !== null ? R(a, b) : null;
}
const WORLD = { Earth: '9.8', 'the Moon': '1.6', Mars: '3.7', Venus: '8.9', Jupiter: '24.8' };
const N = '([\\d.]+)', TH = '([a-z -]+?)', DIRS = { 'to the right': 1, 'to the left': -1, upwards: 1, downwards: -1 };
const mass = (v, u) => u === 'g' ? rdv(D(v), K) : D(v);

// the question -> {kind, ans (signed), unit, axis, need, slips}
function readQ(t0) {
  let t = clean(t0), m, P; const T = s => new RegExp('^' + s + '$');
  const rnd = / Give your answer to 3 significant figures\./.test(t); t = t.replace(/ Give your answer to 3 significant figures\./, '');
  const art = (a, w) => { if (a.toLowerCase() !== (/^[aeiou]/i.test(w) ? 'an' : 'a')) throw new Error('article: ' + t); };
  let fd = null;
  if ((m = t.match(/^(.*?) Force diagram: (.*)\.$/))) { t = m[1]; fd = m[2].split(', ').map(x => { const y = x.match(/^([a-z ]+) ([\d.]+) N (to the right|to the left|upwards|downwards)$/); if (!y) throw new Error('force ' + x); return { n: y[1], v: D(y[2]), s: y[2], d: DIRS[y[3]], ax: /ward/.test(y[3]) ? 'v' : 'h' }; }); }
  let J = null;
  if ((m = t.match(/^(.*?) Velocity–time graph: starts at \((\d+) s, (\d+) m\/s\), (.*)\.$/))) { t = m[1]; J = [[+m[2], +m[3]], ...[...m[4].matchAll(/section ([ABC]) to \((\d+) s, (\d+) m\/s\)/g)].map((x, i) => { if (x[1] !== 'ABC'[i]) throw new Error('sections'); return [+x[2], +x[3]]; })]; if (J.length !== 4) throw new Error('graph points'); }
  const sum = f => f.reduce((a, x) => ra(a, x.d > 0 ? x.v : neg(x.v)), ZERO), tot = f => f.reduce((a, x) => ra(a, x.v), ZERO);
  if ((m = t.match(T(`The force diagram shows the (horizontal|vertical) forces on (an?) ${TH}\\. Find the resultant force in N, with its direction\\.`)))) {
    art(m[2], m[3]); const ax = m[1] === 'horizontal' ? 'h' : 'v'; if (fd.some(f => f.ax !== ax)) throw new Error('axis: ' + t);
    P = { kind: 'res', ans: sum(fd), unit: 'N', ax, need: 1, slips: [[tot(fd), /subtract/]] };
  } else if ((m = t.match(T(`The force diagram shows the forces on (an?) ${TH} of mass ${N} kg( at lift-off| as it takes off| lifted by a crane)?\\. Find the acceleration in m/s²\\.`)))) {
    art(m[1], m[2]); const M = D(m[3]), w = fd.find(f => f.n === 'weight');
    if (fd.length !== 2 || fd[0].d === fd[1].d) throw new Error('two opposite forces expected: ' + t);
    if (w && !req(w.v, rm(M, G))) throw new Error('the weight is not 9.8 × the mass: ' + t);
    P = { kind: 'net', ans: rdv(sum(fd), M), unit: 'm/s²', ax: fd[0].ax, M: m[3] + ' kg', slips: [[rdv(tot(fd), M), /subtract/], [rdv(fv(fd[0].v) > fv(fd[1].v) ? fd[0].v : fd[1].v, M), /resultant first/]] };
    if (Math.abs(fv(P.ans)) > 30.001) throw new Error('acceleration not realistic: ' + t);
  } else if ((m = t.match(T(`(An?) ${TH} has a mass of ${N} (kg|g)\\. Find the weight (?:on|at the cloud tops of) (.+) in N, where g = ${N} N/kg\\.`)))) {
    art(m[1], m[2]); if (WORLD[m[5]] !== m[6]) throw new Error('g on ' + m[5] + ' is ' + m[6]); if (/cloud tops/.test(t) !== (m[5] === 'Jupiter')) throw new Error('surface of Jupiter');
    P = { kind: 'W', ans: rm(mass(m[3], m[4]), D(m[6])), unit: 'N', M: m[3] + ' ' + m[4], g: m[6], grams: m[4] === 'g' && rm(D(m[3]), D(m[6])), slips: [[mass(m[3], m[4]), /mass/]] };
  } else if ((m = t.match(T(`(An?) ${TH} of mass ${N} (kg|g) accelerates at ${N} m/s²\\. Find the resultant force in N\\.`)))) {
    art(m[1], m[2]); P = { kind: 'F', ans: rm(mass(m[3], m[4]), D(m[5])), unit: 'N', M: m[3] + ' ' + m[4], top: 'a = ' + m[5] + ' m/s²', low: 'F = ? N', grams: m[4] === 'g' && rm(D(m[3]), D(m[5])), slips: [[rdv(mass(m[3], m[4]), D(m[5])), /[Mm]ultiply/]] };
  } else if ((m = t.match(T(`A resultant force of ${N} N acts on (an?) ${TH} of mass ${N} (kg|g)\\. Find the acceleration in m/s²\\.`)))) {
    art(m[2], m[3]); const M = mass(m[4], m[5]); P = { kind: 'aF', ans: rdv(D(m[1]), M), unit: 'm/s²', M: m[4] + ' ' + m[5], top: 'a = ? m/s²', low: 'F = ' + m[1] + ' N', slips: [[rdv(M, D(m[1])), /Upside down/], [rm(M, D(m[1])), /Divide/]] };
  } else if ((m = t.match(T(`A resultant force of ${N} N gives (an?) ${TH} an acceleration of ${N} m/s²\\. Find the mass in kg\\.`)))) {
    art(m[2], m[3]); P = { kind: 'mF', ans: rdv(D(m[1]), D(m[4])), unit: 'kg', M: 'm = ? kg', top: 'a = ' + m[4] + ' m/s²', low: 'F = ' + m[1] + ' N', slips: [[rdv(D(m[4]), D(m[1])), /Upside down/], [rm(D(m[1]), D(m[4])), /Divide/]] };
  } else if ((m = t.match(T(`(An?) ${TH} (?:starts from rest and reaches ${N} m/s|moving at ${N} m/s stops|(speeds up|slows down) from ${N} m/s to ${N} m/s) in ${N} s\\. Find the acceleration in m/s²\\.`)))) {
    art(m[1], m[2]); const u = m[4] || m[6] || '0', v = m[3] || m[7] || '0', T0 = D(m[8]);
    if (m[5] && (m[5] === 'speeds up') !== (+v > +u)) throw new Error('speeds up or slows down: ' + t);
    P = { kind: 'a', u, v, base: 'a = ? m/s², t = ' + m[8] + ' s', ans: rdv(rs(D(v), D(u)), T0), unit: 'm/s²', slips: [[rm(rs(D(v), D(u)), T0), /Divide/]] };
    if (+u && +v) P.slips.push([rdv(D(v), T0), /change in velocity/]);
  } else if (J && (m = t.match(T(`The velocity–time graph shows the journey of (an?) ${TH}\\. Find the (acceleration in section ([ABC]) in m/s²|distance travelled in section ([ABC]) in m|total distance travelled in m)\\.`)))) {
    art(m[1], m[2]); const area = i => R(BigInt((J[i][1] + J[i + 1][1]) * (J[i + 1][0] - J[i][0])), 2n);
    if (m[4]) { const i = 'ABC'.indexOf(m[4]), dv = J[i + 1][1] - J[i][1]; P = { kind: 'vg', ans: R(BigInt(dv), BigInt(J[i + 1][0] - J[i][0])), unit: 'm/s²', slips: dv ? [[area(i), /area/]] : [] }; }
    else if (m[5]) { const i = 'ABC'.indexOf(m[5]), b = R(Math.max(J[i][1], J[i + 1][1]) * (J[i + 1][0] - J[i][0])); P = { kind: 'vd', ans: area(i), unit: 'm', slips: J[i][1] !== J[i + 1][1] ? [[b, /½/]] : [] }; }
    else P = { kind: 'vd', all: 1, ans: ra(ra(area(0), area(1)), area(2)), unit: 'm', slips: [] };
    P.J = J;
  } else if ((m = t.match(T(`(An?) ${TH} of mass ${N} (kg|g) moves at ${N} m/s\\. Find the momentum in kg m/s\\.`)))) {
    art(m[1], m[2]); P = { kind: 'p', ans: rm(mass(m[3], m[4]), D(m[5])), unit: 'kg m/s', M: m[3] + ' ' + m[4], top: 'v = ' + m[5] + ' m/s', low: 'p = ? kg m/s', grams: m[4] === 'g' && rm(D(m[3]), D(m[5])), slips: [] };
  } else if ((m = t.match(T(`(An?) ${TH} of mass ${N} (kg|g) has a momentum of ${N} kg m/s\\. Find the velocity in m/s\\.`)))) {
    art(m[1], m[2]); const M = mass(m[3], m[4]); P = { kind: 'pv', ans: rdv(D(m[5]), M), unit: 'm/s', M: m[3] + ' ' + m[4], top: 'v = ? m/s', low: 'p = ' + m[5] + ' kg m/s', slips: [[rdv(M, D(m[5])), /Upside down/]] };
  } else if ((m = t.match(T(`(Trolley|Railway wagon|Bumper car) A \\(${N} kg\\) (?:and (?:trolley|railway wagon|bumper car) B \\(${N} kg\\) both move to the right, A at ${N} m/s and B at ${N} m/s|moves to the right at ${N} m/s\\. (?:Trolley|Railway wagon|Bumper car) B \\(${N} kg\\) (?:moves to the left at ${N} m/s|is at rest))\\. They collide and stick together\\. Find their velocity after the collision in m/s(, with its direction)?\\.`)))) {
    const a = D(m[2]), b = D(m[3] || m[7]), ua = D(m[4] || m[6]), ub = m[5] ? D(m[5]) : m[8] ? neg(D(m[8])) : ZERO, mt = ra(a, b), p = ra(rm(a, ua), rm(b, ub));
    if (!!m[9] !== !!m[8]) throw new Error('direction asked for only when head-on: ' + t);
    if (m[5] && fv(ub) >= fv(ua)) throw new Error('A never catches B: ' + t);
    P = { kind: 'st', ans: rdv(p, mt), unit: 'm/s', ax: 'h', need: !!m[8], ms: [m[2], m[3] || m[7]], us: [ua, ub], slips: [[p, /total mass/]] };
    if (m[8]) P.slips.push([rdv(ra(rm(a, ua), rm(b, abs(ub))), mt), /negative/]);
  } else if ((m = t.match(T(`(Trolley|Skater) A \\(${N} kg\\) and (trolley|skater) B \\(${N} kg\\) (are at rest with a squashed spring between them\\. The spring pushes them apart|stand still on smooth ice, then push each other apart)\\. ([AB]) moves to the (left|right) at ${N} m/s\\. Find the velocity of (?:trolley|skater) ([AB]) in m/s, with its direction\\.`)))) {
    if (m[6] === m[9] || (m[6] === 'A') !== (m[7] === 'left') || (m[1] === 'Skater') !== /ice/.test(m[5])) throw new Error('recoil wording: ' + t);
    const M = { A: D(m[2]), B: D(m[4]) }, v = rdv(rm(M[m[6]], D(m[8])), M[m[9]]);
    P = { kind: 're', ans: m[7] === 'left' ? v : neg(v), unit: 'm/s', ax: 'h', need: 1, ms: [m[2], m[4]], known: [m[6], m[8]], slips: [[D(m[8]), /not the velocities/], [rdv(rm(M[m[9]], D(m[8])), M[m[6]]), /Upside down/]] };
  } else if ((m = t.match(T(`(An?) ${TH} of mass ${N} (kg|g) (?:moving at ${N} m/s (?:crashes and stops|is stopped by an air bag|is caught and stops) in ${N} s|hits a (?:wall|racket) at ${N} m/s and bounces straight back at ${N} m/s\\. They touch for ${N} s)\\. Find the size of the average force in N\\.`)))) {
    art(m[1], m[2]); const M = mass(m[3], m[4]), u = D(m[5] || m[7]), r = m[8] ? D(m[8]) : ZERO, dt = D(m[6] || m[9]), dp = rm(M, ra(u, r));
    P = { kind: 'Ft', ans: rdv(dp, dt), unit: 'N', M: m[3] + ' ' + m[4], wall: [(m[5] || m[7]) + ' m/s', m[8] ? m[8] + ' m/s' : '', (m[8] ? 'contact ' : 'stops in ') + (m[6] || m[9]) + ' s'], grams: m[4] === 'g' && rdv(rm(D(m[3]), ra(u, r)), dt), slips: [[dp, /Divide by the time/]] };
    if (m[8]) P.slips.push([rdv(rm(M, rs(u, r)), dt), /add the two speeds/]);
  } else if (/Use v² = u² \+ 2as to find/.test(t)) {
    P = { chip: 'given' };
    if ((m = t.match(T(`(An?) ${TH} is dropped from rest and falls ${N} m\\. Its acceleration is 9\\.8 m/s² \\(ignore air resistance\\)\\. Use v² = u² \\+ 2as to find the final speed in m/s\\.`)))) Object.assign(P, { kind: 'V', u: '0', sq: rm(rm(TWO, G), D(m[3])), unit: 'm/s', drop: m[3] });
    else if ((m = t.match(T(`(An?) ${TH} (?:starts from rest and|moving at ${N} m/s) (?:accelerates at|has an acceleration of) (−?[\\d.]+) m/s² for ${N} m\\. Use v² = u² \\+ 2as to find the final velocity in m/s\\.`)))) { const u = D(m[3] || '0'); Object.assign(P, { kind: 'V', u: m[3] || '0', v: '?', sq: ra(rm(u, u), rm(rm(TWO, sn(m[4])), D(m[5]))), unit: 'm/s', base: `a = ${m[4]} m/s², s = ${m[5]} m` }); if (P.sq.n <= 0n) throw new Error('stops before that distance: ' + t); }
    else if ((m = t.match(T(`(An?) ${TH} (?:starts from rest and|moving at ${N} m/s) (brakes and stops|(?:reaches|speeds up to|slows down to) ${N} m/s) (?:with an acceleration of (−?[\\d.]+) m/s²|in a distance of ${N} m)\\. Use v² = u² \\+ 2as to find the (distance travelled in m|acceleration in m/s²)\\.`)))) {
      const u = m[3] || '0', v = m[5] || '0', df = rs(rm(D(v), D(v)), rm(D(u), D(u))), S = !!m[6]; if (S !== /distance trav/.test(m[8])) throw new Error('asks for a given: ' + t);
      if (/speeds up/.test(m[4]) && +v <= +u || /slows/.test(m[4]) && +v >= +u) throw new Error('speeds up or slows down: ' + t);
      Object.assign(P, { kind: S ? 'S' : 'A', u, v, unit: S ? 'm' : 'm/s²', ans: rdv(df, rm(TWO, S ? sn(m[6]) : D(m[7]))), base: S ? `a = ${m[6]} m/s², s = ? m` : `a = ? m/s², s = ${m[7]} m` });
      P.slips = [[rm(P.ans, TWO), /Do not lose the 2/]]; if (S && P.ans.n <= 0n) throw new Error('negative distance: ' + t);
    } else throw new Error('unknown question ' + t);
    art(m[1], m[2]);
    if (P.sq) { P.slips = [[P.sq, /square root/]]; P.ans = rootExact(P.sq); }
  } else throw new Error('unknown question ' + t);
  if (P.grams) P.slips.push([P.grams, /Change g to kg/]);
  P.rnd = rnd; P.fd = fd; P.sg = P.ans ? (P.ans.n < 0n ? -1 : P.ans.n > 0n ? 1 : 0) : 1;
  P.f = P.ans ? fv(P.ans) : Math.sqrt(fv(P.sq));
  return P;
}
// the size as it must be printed, and whether the question had to ask for 3 s.f.
function want(P) {
  if (!P.ans) return [root3(P.sq), true];
  if (!P.ans.n) return ['0', false];
  const a = abs(P.ans), e = exact(a); if (e !== null && sigOf(e) <= 4) return [e, false];
  const [s, half] = sf3(a); if (half) throw new Error('exactly half way: ' + fv(a));
  return [s, true];
}
const WORDS = { h: ['to the right', 'to the left'], v: ['upwards', 'downwards'] };
const pr = (P, W) => P.ax ? `${W} ${P.unit}${P.sg ? ' ' + WORDS[P.ax][P.sg > 0 ? 0 : 1] : ''}` : `${P.sg < 0 ? '−' : ''}${W} ${P.unit}`;

// ── drawings: arrows [class, x, y, dx, dy] and labels ──
function readFig(html) {
  const m = html.match(/<svg class="wfo-fig wfo-([a-z]+)"[^>]*>([\s\S]*?)<\/svg>/); if (!m) return null;
  const arrows = [...m[2].matchAll(/<path class="wfo-ar wfo-f-([a-z])" d="M([-\d.]+) ([-\d.]+)L[-\d. ]+"\/><path class="wfo-ah wfo-f-[a-z]" d="M([-\d.]+) ([-\d.]+)L/g)].map(x => [x[1], +x[2], +x[3], +x[4] - +x[2], +x[5] - +x[3]]);
  const labels = [...m[2].matchAll(/<text class="wfo-t ([^"]*)"[^>]*>(.*?)<\/text>/g)].map(x => clean(x[2].replace(/<[^>]+>/g, '')).trim());
  const un = [...m[2].matchAll(/<tspan class="wfo-un">([^<]*)<\/tspan>/g)].map(x => x[1].trim());
  return { type: m[1], body: m[2], arrows, labels, un };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 150, NQ = 30, stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, figs: 0, rounded: 0, zero: 0, neg: 0 };
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: NQ, ver });
      ok(sh.questions.length === NQ, `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === NQ, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        st.n++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`, printed = clean(q.answerText);
        let P, W;
        try { P = readQ(q.text); W = want(P); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        const vv = Math.abs(P.f);
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1; if (!P.sg) st.zero++; if (P.sg < 0) st.neg++;
        const all = q.html + q.answerHtml + q.steps.map(x => x.html).join('');
        ok(!/NaN|undefined|Infinity|null|\[object|−0(?![.\d])|(^|[^\d])-0(?![.\d])/.test(strip(all)) && !/NaN|undefined|null/.test(all), `junk: NaN, undefined or −0 printed: ${tag}`);
        ok(clean(strip(q.html)) === clean(q.text), `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(clean(strip(q.answerHtml)) === printed, `html: the answer html: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        ok(W[1] === P.rnd, `sf: the question ${P.rnd ? 'asks for 3 s.f. but the answer is exact' : 'needs 3 s.f. but does not say so'}: ${tag}`);
        if (W[1]) st.rounded++;
        ok(printed === pr(P, W[0]), `value: printed ${printed}, computed ${pr(P, W[0])}: ${tag}`);
        ok(!P.sg && P.kind !== 'res' && P.kind !== 'vg' ? false : vv < 2e7, `size: zero or too big: ${tag}`);
        if (P.unit === 'm/s²' && P.kind !== 'net') ok(vv <= 8.5, `real: acceleration ${vv}: ${tag}`);
        if (P.kind === 'V') ok(vv < 62, `real: final speed ${vv}: ${tag}`);
        // the worked solution ends with the answer and rounds where it should
        const lines = q.steps.map(x => clean(strip(x.html))), body = lines.join(' | ');
        ok(lines[lines.length - 1] === 'answer = ' + printed, `steps: the last line "${lines[lines.length - 1]}": ${tag}`);
        if (P.rnd) ok(body.includes(`≈ ${P.ax || P.sg > 0 ? '' : '−'}${W[0]} ${P.unit} (3 s.f.)`), `steps: no rounding line: ${tag}`);
        else ok(!/3 s\.f\./.test(body), `steps: rounds an exact answer: ${tag}`);
        if (/\d g /.test(clean(q.text).replace(/where g .*/, ''))) ok(/convert \d+ g ÷ 1000 = [\d.]+ kg/.test(body), `steps: g not converted: ${tag}`);
        const need = { F: 'F = m × a', W: 'W = m × g', aF: 'so a = F ÷ m', mF: 'so m = F ÷ a', a: 'a = (v − u) ÷ t', net: 'so a = F ÷ m', vg: 'gradient', vd: 'area under', p: 'p = m × v', pv: 'so v = p ÷ m', st: 'total momentum before = total momentum after', re: 'total momentum before = total momentum after', Ft: 'change in momentum ÷ time', V: 'v² = u² + 2as', A: 'v² = u² + 2as', S: 'v² = u² + 2as', res: 'opposite directions' }[P.kind];
        ok(body.includes(need), `steps: no "${need}": ${tag}`);
        // every "x op y = z" of plain numbers in the steps is true
        for (const e of body.matchAll(/(?:^|[|=:,] )(−?[\d.]+) (?:N |m\/s |s |kg |kg m\/s |N\/kg |m\/s² )?([−×÷+]) \(?(−?[\d.]+)\)?(?: (?:N|m\/s|s|kg|m\/s²|N\/kg|kg m\/s|cents))? = (−?[\d.]+)(…?)/g)) {
          const x = fv(sn(e[1])), y = fv(sn(e[3])), z = fv(sn(e[4])), r = { '−': x - y, '×': x * y, '÷': x / y, '+': x + y }[e[2]];
          ok(Math.abs(r - z) <= (e[5] ? 1.01 * 10 ** -(e[4].split('.')[1] || '').length : 1e-9 * Math.max(1, Math.abs(z))), `steps: "${e[0]}" is false: ${tag}`);
        }
        // the label: what goes beyond the common course, and the given equation
        const chip = (q.html.match(/<span class="wfo-ext[^"]*">([^<]*)</) || [])[1] || '';
        ok(chip === (P.chip ? 'Equation given' : /^(p|pv|st|re|Ft)$/.test(P.kind) ? 'Higher / Extended' : ''), `chip: "${chip}": ${tag}`);
        // ── the drawing, read back ──
        const f = readFig(q.html); if (!ok(f, `figure: nothing drawn: ${tag}`)) continue;
        st.figs++;
        ok(/^(vg|vd)$/.test(P.kind) || (f.labels.join(' ').match(/\?/g) || []).length === (/^(res|net|Ft)$/.test(P.kind) ? 0 : 1), `figure: the unknown is marked ${f.un}: ${tag}`);
        ok(f.un.length === (f.labels.join(' ').match(/\?/g) || []).length && f.un.every(x => /\?/.test(x)), `figure: pink ${f.un}: ${tag}`);
        const has = (...l) => l.every(x => f.labels.includes(x));
        if (P.fd) {
          const ax = P.fd[0].ax, big = Math.max(...P.fd.map(x => fv(x.v))), len = a => ax === 'h' ? a[3] : -a[4], top = Math.max(...f.arrows.map(a => Math.abs(len(a))));
          ok(f.type === 'f' + ax && f.arrows.length === P.fd.length, `figure: ${f.arrows.length} arrows for ${P.fd.length} forces: ${tag}`);
          const A = f.arrows.map(a => Math.round(1e4 * len(a) / top)).sort((a, b) => a - b), B = P.fd.map(x => Math.round(1e4 * x.d * fv(x.v) / big)).sort((a, b) => a - b);
          ok(A.every((a, i) => Math.abs(a - B[i]) < 40), `figure: arrows ${A} not to scale ${B}: ${tag}`);
          ok(Math.min(...B.map(Math.abs)) > 1400, `figure: an arrow too short to see: ${tag}`);
          for (const x of P.fd) ok(ax === 'h' ? has(x.s + ' N', x.n) : has(x.s + ' N ' + x.n), `figure: force ${x.s} N ${x.n} not labelled (${f.labels}): ${tag}`);
        } else if (P.J) {
          const pts = (f.body.match(/points="([^"]*)"/) || [])[1].split(' ').map(p => p.split(',').map(Number));
          const nx = [...f.body.matchAll(/class="wfo-nx" x="([\d.]+)" y="179">(\d+)</g)].map(x => [+x[1], +x[2]]), ny = [...f.body.matchAll(/class="wfo-ny" x="37" y="([\d.]+)">(\d+)</g)].map(x => [+x[1] - 4, +x[2]]);
          const sx = (nx[1][0] - nx[0][0]) / nx[1][1], x0 = nx[0][0], sy = (ny[0][0] - ny[1][0]) / (ny[1][1] - ny[0][1]), y0 = ny[0][0] + ny[0][1] * sy;
          ok(P.J.every((p, i) => Math.abs(x0 + p[0] * sx - pts[i][0]) < 1.2 && Math.abs(y0 - p[1] * sy - pts[i][1]) < 1.2), `figure: the graph misses its points: ${tag}`);
          ok(P.J.every(p => nx.some(n => n[1] === p[0]) && (!p[1] || ny.some(n => n[1] === p[1]))), `figure: a point off the grid lines: ${tag}`);
          ok(nx.length <= 12 && Math.max(...pts.map(p => p[0])) <= 282.1, `figure: the graph runs off its axis: ${tag}`);
          ok(/<svg/.test(q.steps[0].html) && (q.steps[0].html.match(/wfo-on/g) || []).length === (P.all ? 3 : 1), `figure: the solution does not mark the section: ${tag}`);
        } else if (P.kind === 'W') ok(f.type === 'wt' && has(P.M, 'W = ? N', `g = ${P.g} N/kg`) && f.arrows.length === 1 && f.arrows[0][4] > 0, `figure: weight ${f.labels}: ${tag}`);
        else if (P.top) ok(f.type === 'mo' && has(P.M, P.top, P.low) && f.arrows.length === 2 && f.arrows.every(a => a[3] > 0), `figure: ${f.labels}: ${tag}`);
        else if (P.wall) ok(f.type === 'wa' && has(P.M, ...P.wall.filter(Boolean)) && f.arrows.length === (P.wall[1] ? 2 : 1) && f.arrows[0][3] > 0 && !(P.wall[1] && f.arrows[1][3] >= 0), `figure: ${f.labels}: ${tag}`);
        else if (P.drop) ok(f.type === 'dp' && has('u = 0 m/s', 'a = 9.8 m/s²', `s = ${P.drop} m`, 'v = ? m/s'), `figure: ${f.labels}: ${tag}`);
        else if (P.base) {
          ok(f.type === 'st' && has('u = ' + P.u + ' m/s', 'v = ' + P.v + ' m/s', P.base), `figure: ${f.labels}: ${tag}`);
          const w = [P.u, P.v].filter(x => +x); ok(f.arrows.length === w.length && (w.length < 2 || w.every((x, i) => Math.abs(f.arrows[i][3] - 76 * x / Math.max(...w)) < 0.2)), `figure: velocity arrows not to scale: ${tag}`);
        } else if (P.kind === 'st') {
          const w = P.us.map(fv).filter(Boolean); ok(f.type === 'cl' && has(P.ms[0] + ' kg', P.ms[1] + ' kg', 'v = ? m/s', 'A', 'B'), `figure: ${f.labels}: ${tag}`);
          ok(f.arrows.length === w.length && w.every((x, i) => Math.sign(x) === Math.sign(f.arrows[i][3])) && (w.length < 2 || Math.abs(f.arrows[0][3] / f.arrows[1][3] - w[0] / w[1]) < 0.12 * Math.abs(w[0] / w[1])), `figure: velocity arrows: ${tag}`);
        } else if (P.kind === 're') ok(f.type === 'cl' && has('at rest', '? m/s', P.known[1] + ' m/s') && f.arrows.length === 1 && Math.sign(f.arrows[0][3]) === (P.known[0] === 'A' ? -1 : 1) && P.ms.every(x => f.labels.some(l => l.endsWith(x + ' kg'))), `figure: ${f.labels}: ${tag}`);
        else ok(false, `figure: no check for ${P.kind}: ${tag}`);
        // ── level contents ──
        const lv = { bronze: ['res', 'W', 'F'], silver: ['a', 'aF', 'mF', 'net', 'vg', 'vd'], gold: ['p', 'pv', 'st', 're', 'Ft', 'V', 'A', 'S'] }[level];
        ok(lv.includes(P.kind), `level: ${P.kind} on a ${level} sheet: ${tag}`);
        // ── accepted forms ──
        const v = W[0], u = P.unit, sg = P.sg < 0 ? '-' : '', forms = [];
        const us = { N: ['N', ' N', ' newtons', 'n'], kg: [' kg', 'kg', ' kilograms'], 'm/s': [' m/s', 'm/s', ' ms-1', ' m s^-1', ' metres per second'], 'm/s²': [' m/s²', 'm/s^2', ' m/s2', ' ms-2', ' m/s/s', ' metres per second squared'], m: [' m', 'm', ' metres', ' meters'], 'kg m/s': [' kg m/s', 'kgm/s', ' kg ms-1', ' N s', ' kg·m/s'] }[u];
        forms.push(q.answerText, ' ' + q.answerText + ' ');
        if (P.ax && P.sg) {
          const [w1, w2] = P.ax === 'h' ? [P.sg > 0 ? 'right' : 'left', P.sg > 0 ? 'r' : 'l'] : [P.sg > 0 ? 'up' : 'down', P.sg > 0 ? 'upwards' : 'downwards'];
          forms.push(v + ' ' + w1, v + us[0] + ' ' + w2, (P.sg > 0 ? '+' : '-') + v, (P.sg > 0 ? '+' : '−') + v + us[0], w1 + ' ' + v, v + us[1] + ', ' + w1, v + ' ' + (P.ax === 'h' ? (P.sg > 0 ? '→' : '←') : (P.sg > 0 ? '↑' : '↓')));
          for (const x of us) forms.push(v + x + ' ' + w1);
          if (!P.need && P.sg > 0) forms.push(v, v + us[0]);
        } else for (const x of ['', ...us]) forms.push(sg + v + x);
        if (P.sg < 0 && !P.ax) forms.push('−' + v, v + ' m/s² deceleration', 'deceleration of ' + v);
        const tail = P.need && P.sg ? ' ' + WORDS[P.ax][P.sg > 0 ? 0 : 1] : '';
        if (P.rnd && vv < 1e4) forms.push((P.ax && P.need ? '' : P.ax ? '' : sg) + vv.toPrecision(5) + (P.ax ? ' ' + WORDS[P.ax][P.sg > 0 ? 0 : 1] : ''));
        if (+v >= 1000) forms.push((P.ax ? '' : sg) + v.replace(/(\d)(?=(\d{3})+$)/g, '$1,') + tail, (P.ax ? '' : sg) + v.replace(/(\d)(?=(\d{3})+$)/g, '$1 ') + tail);
        if (!P.ax) forms.push({ N: 'F = ', kg: 'm = ', 'm/s': 'v = ', 'm/s²': 'a = ', m: 's = ', 'kg m/s': 'p = ' }[u] + sg + v);
        if (!P.rnd && P.ans && P.sg && sigOf(v) === 4) { const [s3, half] = sf3(abs(P.ans)); if (!half) forms.push((P.ax ? '' : sg) + s3 + (P.ax ? ' ' + WORDS[P.ax][P.sg > 0 ? 0 : 1] : '')); }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // ── the direction: missing, wrong, doubled ──
        const no = (a, kind, re, msg) => { const r = q.check(a); ok(!r.correct && r.kind === kind && re.test(r.feedback), `direction: ${msg} "${a}" gives ${r.correct ? 'correct' : r.kind + ' ' + r.feedback}: ${tag}`); };
        if (P.sg) {
          if (P.need) no(v, 'parse', /Add the direction/, 'missing');
          if (P.ax) { const o = WORDS[P.ax][P.sg > 0 ? 1 : 0]; no(v + ' ' + o, 'sign', /size is right/, 'opposite'); no('-' + v + ' ' + o, 'parse', /not both/, 'doubled'); no(v + (P.ax === 'h' ? ' up' : ' left'), 'parse', /direction/, 'wrong axis'); no(v + (P.ax === 'h' ? ' left right' : ' up down'), 'parse', /one direction/, 'two'); }
          else no((P.sg < 0 ? '' : '-') + v, 'sign', /size is right/, 'sign');
        } else ok(q.check('0').correct && q.check('0 N').correct === (P.unit === 'N') && !q.check('5' + (P.ax ? ' right' : '')).correct, `direction: zero: ${tag}`);
        // ── wrong answers: never correct, always a hint ──
        const dw = P.ax && P.sg ? ' ' + WORDS[P.ax][P.sg > 0 ? 0 : 1] : '', sx2 = P.ax ? '' : sg;
        if (P.sg) for (const w of [vv * 2, vv / 10, vv * 10, vv + (P.rnd ? 10 ** (Math.floor(Math.log10(vv)) - 1) : 10 ** Math.floor(Math.log10(vv)))]) {
          const s2 = String(+w.toPrecision(P.rnd ? 3 : 8)), r = q.check(sx2 + s2 + dw); if (Math.abs(+s2 - vv) < 1e-9 * vv || /e/.test(s2)) continue;
          ok(!r.correct && r.feedback.length > 12, `reject: "${s2}" accepted or no hint: ${tag}`);
        }
        if (P.rnd) { const r = q.check(sx2 + String(+vv.toPrecision(2)) + dw); ok(!r.correct && r.feedback.length > 12, `round: 2 s.f. accepted: ${tag}`); }
        // the classic slips, named
        if (P.sg) for (const [sv, re] of P.slips) {
          const a = abs(sv), x = fv(a); if (!a.n || Math.abs(x - vv) < 0.006 * vv) continue;
          const e = exact(a), s3 = e !== null && sigOf(e) <= 5 ? e : sf3(a)[0], near = P.slips.some(o => o[0] !== sv && Math.abs(Math.abs(fv(o[0])) - x) < 0.006 * x), r = q.check(s3 + (P.ax ? dw : ''));
          ok(!r.correct && (re.test(r.feedback) || near || /[a-z]/.test(r.feedback) && slipClash(q, x)), `hint: slip ${s3} not named ${re} (${r.feedback}): ${tag}`);
        }
        // a wrong unit is never right; the right value in the other unit is named
        const other = { N: 'kg', kg: 'N', 'm/s': 'm', 'm/s²': 'm/s', m: 's', 'kg m/s': 'N' }[u], rw = q.check(sx2 + v + ' ' + other + dw);
        ok(!rw.correct && rw.kind === 'unit', `units: "${v} ${other}" accepted: ${tag}`);
        if (u === 'N' && P.sg && !P.rnd) { const r = q.check(sx2 + exact(rdv(abs(P.ans), K)) + ' kN' + dw); ok(!r.correct && /right in kN/.test(r.feedback), `units: kN not named (${r.feedback}): ${tag}`); }
      }
    }
  }
}
// two slips can share a value (2 × 0.5 and 0.5 ÷ 0.5): then either hint will do.
// 1%: 1.0055 and 1.0124 both round to 1.01 (3 s.f.)
function slipClash(q, x) { return q.slips.filter(y => Math.abs(Math.abs(y[0]) - x) < 0.0101 * x).length > 1; }
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(['res', 'W', 'F'].every(k => share('bronze', k) > 0.2), `bronze: mix (${JSON.stringify(stats.bronze.kinds)})`);
ok(['a', 'aF', 'mF', 'net', 'vg', 'vd'].every(k => share('silver', k) > 0.03), `silver: mix (${JSON.stringify(stats.silver.kinds)})`);
ok(['p', 'pv', 'st', 're', 'Ft', 'V'].every(k => share('gold', k) > 0.05) && share('gold', 'S') + share('gold', 'A') > 0.03, `gold: mix (${JSON.stringify(stats.gold.kinds)})`);
ok(stats.bronze.zero > 0 && stats.bronze.zero < 0.08 * stats.bronze.n, `bronze: ${stats.bronze.zero} balanced force diagrams`);
ok(stats.silver.neg > 0.1 * stats.silver.n && stats.gold.neg > 0.05 * stats.gold.n, `signs: too few negative answers (${stats.silver.neg}, ${stats.gold.neg})`);
ok(stats.bronze.rounded < 0.1 * stats.bronze.n && stats.silver.rounded < 0.35 * stats.silver.n && stats.gold.rounded < 0.5 * stats.gold.n, `sf: rounded ${L.LEVELS.map(l => stats[l].rounded)}`);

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
const TOPIC = { res: 1, W: 2, F: 3, aF: 3, mF: 3, net: 3, a: 4, vg: 4, vd: 4, V: 4, S: 4, A: 4, p: 5, pv: 5, st: 5, re: 5, Ft: 6 };
const HAS = { bronze: '123', silver: '34', gold: '456' };
const fm = fs.readFileSync(path.join(__dirname, '../content/worksheets/science/physics/forces.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(fm && fm[1] === JSON.stringify(SK.topics.map(t => t.name)).replace(/","/g, '", "'), 'topics: the page lists the same names in the same order');
for (const level of L.LEVELS) {
  for (const m of [...HAS[level], HAS[level].slice(0, 2), HAS[level].slice(1)].filter(m => m !== HAS[level])) {
    const used = new Set();
    for (let s = 0; s < 40; s++) {
      const seed = L.newCode(), k = s % 2 ? 24 : 12, x = L.sheets(SK, { seed, level, n: k, v: 4, mix: m });
      x.forEach(sh => {
        sh.questions.forEach(q => { const P = readQ(q.text); ok(P && m.includes(TOPIC[P.kind]), `topic: ${level} ${m} has ${strip(q.text)}`); if (P) used.add(TOPIC[P.kind]); });
        ok(new Set(sh.questions.map(q => q.text)).size === k, `topic: ${level} ${m} n=${k} repeats a question`);
        ok(sh.mix === m && sh.code.endsWith('-' + m) && sh.line, `topic: ${level} ${m} code ${sh.code}`);
        const c = L.parseCode(sh.code); ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === sh.questions.map(q => q.text).join(), `topic: code ${sh.code}`);
      });
    }
    ok(used.size === m.length, `topic: ${level} ${m} uses every chosen topic`);
  }
  const full = L.sheet(SK, { seed: 'K7QM4', level, n: 12 });
  ['', HAS[level], '123456'].forEach(m => ok(L.sheet(SK, { seed: 'K7QM4', level, n: 12, mix: m }).code === full.code, `topic: ${level} "${m}" is the full sheet`));
}

// ── 3. the page's examples and the classic slips ──
const mk = z => SK.make(Object.assign({}, z), 'gold');
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(r.feedback), `hint: ${qq.text} "${a}" ${msg} (got: ${r.feedback})`); };
const is = (qq, a) => ok(qq && clean(qq.answerText) === a, `make: ${qq && qq.text} gives ${qq && qq.answerText}, expected ${a}`);
q = mk({ k: 'res', o: 'loaded sledge', i: 'sledge', f: [['pull', '40', 'r'], ['push', '25', 'r'], ['friction', '35', 'l']] }); is(q, '30 N to the right'); hint(q, '100 right', /subtract/, 'all added'); hint(q, '30 left', /direction/, 'wrong way'); hint(q, '5 right', /push of 25 N is missing/, 'push missed');
q = mk({ k: 'res', o: 'drone', i: 'drone', f: [['lift', '20', 'u'], ['weight', '20', 'd']] }); is(q, '0 N'); hint(q, '40 up', /equal/, 'added'); ok(q.check('0').correct && q.check('0 N balanced').correct, 'zero: 0 N accepted');
q = mk({ k: 'W', o: 'dog', m: '12', w: 0 }); is(q, '117.6 N'); ok(q.check('118').correct && q.check('117.6 N').correct && !q.check('117.4').correct && !q.check('117').correct, 'sf: 118 accepted for 117.6'); hint(q, '120', /9\.8/, 'g = 10');
q = mk({ k: 'W', o: 'rock sample', m: '2.5', w: 1 }); is(q, '4 N'); hint(q, '24.5', /1\.6/, 'g on Earth');
q = mk({ k: 'F', o: 'toy car', i: 'car', m: '250', g: 1, a: '2' }); is(q, '0.5 N'); hint(q, '500', /g to kg/, 'grams');
q = mk({ k: 'a', o: 'car', i: 'car', u: '24', v: '9', t: '5' }); is(q, '−3 m/s²'); hint(q, '3', /slowing down/, 'sign'); ok(q.check('3 m/s² deceleration').correct && q.check('-3 m/s^2').correct && q.check('decelerating at 3').correct, 'sign: deceleration accepted');
q = mk({ k: 'net', o: 'car', i: 'car', m: '1200', f: [['driving force', '3000', 'r'], ['drag', '600', 'l']] }); is(q, '2 m/s² to the right'); hint(q, '2.5', /subtract the drag/, 'drag ignored'); hint(q, '3', /subtract/, 'added'); ok(q.check('2').correct, 'direction: optional when not asked for');
q = mk({ k: 'net', o: 'model rocket', i: 'rocket', m: '0.5', w: ' at lift-off', f: [['thrust', '9', 'u'], ['weight', '4.9', 'd']] }); is(q, '8.2 m/s² upwards');
const J = { p: [[0, 0], [4, 12], [10, 12], [13, 0]], ts: 1, vs: 4, tn: 14, vn: 4 };
q = mk({ k: 'vg', o: 'car', J, n: 2 }); is(q, '−4 m/s²'); q = mk({ k: 'vd', o: 'car', J, n: -1 }); is(q, '114 m'); hint(q, '156', /½/, 'rectangle');
q = mk({ k: 'vd', o: 'car', J, n: 0 }); is(q, '24 m'); hint(q, '48', /½/, 'no half'); hint(q, '3', /gradient/, 'gradient');
q = mk({ k: 'p', o: 'cricket ball', i: 'ball', m: '160', g: 1, v: '25' }); is(q, '4 kg m/s'); hint(q, '4000', /g to kg/, 'grams'); ok(q.check('4 N s').correct, 'units: N s is kg m/s');
q = mk({ k: 'st', o: 'trolley', m: ['2', '1'], u: ['3', '-1.5'] }); is(q, '1.5 m/s to the right'); hint(q, '2.5 right', /negative/, 'sign lost'); hint(q, '1.5', /Add the direction/, 'no direction');
q = mk({ k: 'st', o: 'trolley', m: ['1', '3'], u: ['2', '-2'] }); is(q, '1 m/s to the left'); ok(q.check('-1').correct && q.check('1 left').correct, 'sign: −1 is 1 to the left');
q = mk({ k: 're', o: 'skater', c: 1, m: ['50', '40'], v: '1.2', n: 0 }); is(q, '1.5 m/s to the right'); hint(q, '0.96 right', /Upside down/, 'inverted'); hint(q, '1.2 right', /not the velocities/, 'same speed'); hint(q, '1.5 left', /apart in opposite/, 'same way');
q = mk({ k: 'Ft', o: 'car', i: 'car', m: '1200', u: '15', x: 'crashes and stops', t: '0.6' }); is(q, '30000 N'); hint(q, '18000', /Divide by the time/, 'Δp'); r = q.check('30 kN'); ok(!r.correct && /right in kN/.test(r.feedback), 'units: 30 kN');
q = mk({ k: 'Ft', o: 'football', i: 'ball', m: '430', g: 1, u: '12', r: '8', x: 'a wall', t: '0.02' }); is(q, '430 N'); hint(q, '86', /add the two speeds/, 'subtracted');
q = mk({ k: 'V', d: 1, o: 'ball', u: '0', a: '9.8', s: '10' }); is(q, '14 m/s'); hint(q, '196', /square root/, 'v²');
q = mk({ k: 'V', o: 'car', i: 'car', u: '10', a: '2', s: '50' }); is(q, '17.3 m/s'); hint(q, '300', /square root/, 'v²'); ok(q.check('17.32').correct, 'sf: 17.32');
q = mk({ k: 'S', o: 'car', i: 'car', u: '20', v: '0', a: '−5' }); is(q, '40 m'); hint(q, '80', /lose the 2/, '2');
q = mk({ k: 'A', o: 'car', i: 'car', u: '20', v: '0', s: '40' }); is(q, '−5 m/s²'); hint(q, '5', /slowing down/, 'sign');
for (const bad of ['', '   ', 'abc', '3,5', '1/0', '--5', '9'.repeat(70), '3 furlongs', 'left', 'left 5 right', '- 5 left']) { r = mk({ k: 'st', o: 'trolley', m: ['1', '3'], u: ['2', '-2'] }).check(bad); ok(r && !r.correct && r.kind === 'parse' && r.feedback.length > 3, `fuzz: "${bad}" (${r.kind} ${r.feedback})`); }
let seedR = 24680; const rnd = () => { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; };
const probes = [q, mk({ k: 'st', o: 'trolley', m: ['1', '3'], u: ['2', '-2'] }), mk({ k: 'W', o: 'dog', m: '12', w: 0 }), mk({ k: 'V', o: 'car', i: 'car', u: '10', a: '2', s: '50' })];
for (let i = 0; i < 4000; i++) {
  const toks = [...'0123456789-−+,./ ²^', 'm/s', 'N', 'kg', ' left', ' right ', 'up', 'l', 'r', 'dec', ' of ', '=', 'k']; let s = ''; const len = 1 + Math.floor(rnd() * 12);
  for (let j = 0; j < len; j++) s += toks[Math.floor(rnd() * toks.length)];
  for (const qq of probes) { let res; try { res = qq.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}

// ── 4. online marking: the skill reads units itself (q.unitGuard, so units.js leaves it alone) ──
require(path.join(DIR, 'units.js'));
for (const lv of L.LEVELS) for (let k = 0; k < 30; k++) for (const qq of L.sheet(SK, { seed: 'UNIT' + k, level: lv, n: 12 }).questions)
  ok(qq.unitGuard === true && qq.check(qq.answerText).correct, `units: ${qq.answerText} rejected online`);

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'forces.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes < 37700, `size: forces.js is ${bytes} bytes (budget 37 700: the online page's scripts must stay inside tools/check_perf.py)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-forces: ${L.LEVELS.map(l => stats[l].n + ' ' + l).join(', ')} questions recomputed exactly (BigInt fractions), ${L.LEVELS.reduce((a, l) => a + stats[l].figs, 0)} drawings read back; ` +
  `rounded to 3 s.f.: ${L.LEVELS.map(l => stats[l].rounded).join(', ')}; balanced ${stats.bronze.zero}; negative ${stats.silver.neg}, ${stats.gold.neg}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
