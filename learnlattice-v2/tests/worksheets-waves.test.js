// Wave calculations generator: every answer, every level, every drawing read back, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question is read here and worked out here with exact BigInt fractions
// and this file's own unit factors (angles with Math.sin and this file's own rounding). Bronze graphs are measured from
// the drawing itself: the axis numbers give the scale, the curve's points give the crest height and the distance or time
// between crests. The electromagnetic spectrum is this file's own table. The printed answer is compared with a value
// formatted here: exact when it has at most 3 significant figures, otherwise the 3 significant figures (or, for angles,
// 1 decimal place) the question then states. Run: node tests/worksheets-waves.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'waves.js'));
const SK = L.skills.waves;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹', toSup = n => String(n).replace('-', '⁻').replace(/\d/g, d => SUPS[d]);
const fromSup = s => s.replace(/⁻/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUPS.indexOf(c));
const NB = /\u00a0/g;
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<span class="wwv-ext[^>]*>[^<]*<\/span>/g, '')
  .replace(/<sup>([^<]*)<\/sup>/g, (a, b) => toSup(b.replace('−', '-'))).replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ').trim();

// ── exact fractions, BigInt ──
const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
function R(n, d = 1n) { n = BigInt(n); d = BigInt(d); const k = gcd(n, d) || 1n; return { n: n / k, d: d / k }; }
const p10 = e => e >= 0 ? R(10n ** BigInt(e)) : R(1n, 10n ** BigInt(-e));
const rm = (a, b) => R(a.n * b.n, a.d * b.d), rd = (a, b) => R(a.n * b.d, a.d * b.n), fv = a => Number(a.n) / Number(a.d);
function D(s) { // '0.25' or '3.00 × 10⁸'
  const [m, e] = String(s).replace(NB, '').split(' × 10'), [w, f = ''] = m.split('.');
  return rm(R(BigInt(w + f), 10n ** BigInt(f.length)), p10(e ? +fromSup(e) : 0));
}
const UF = { m: 0, cm: -2, mm: -3, km: 3, 'µm': -6, nm: -9, Hz: 0, kHz: 3, MHz: 6, GHz: 9, s: 0, ms: -3 };
const BASE = { m: 'm', cm: 'm', mm: 'm', km: 'm', 'µm': 'm', nm: 'm', Hz: 'Hz', kHz: 'Hz', MHz: 'Hz', GHz: 'Hz', s: 's', ms: 's' };
const B = (v, u) => rm(D(v), p10(UF[u])), to = (a, u) => rd(a, p10(UF[u]));
const expo = a => { let e = Math.floor(Math.log10(fv(a))); while (a.n * p10(e + 1).d >= p10(e + 1).n * a.d) e++; while (a.n * p10(e).d < p10(e).n * a.d) e--; return e; };
function dec(a) { // terminating decimal, shortest, or null
  let k = 0n; while ((10n ** k) % a.d) { k++; if (k > 24n) return null; }
  const s = (a.n * (10n ** k) / a.d).toString().padStart(Number(k) + 1, '0');
  return k ? s.slice(0, -Number(k)) + '.' + s.slice(-Number(k)) : s;
}
const grp = s => s.split('.')[0].length > 4 ? s.replace(/^\d+/, m => m.replace(/\B(?=(\d{3})+$)/g, '\u00a0')) : s;
// the answer as it must be printed: [text, rounded, standard form]
function want(a, std) {
  const e = expo(a), S = std || e >= 5 || e < -3, m = S ? rd(a, p10(e)) : a, k = 2 - (S ? 0 : e), x = rm(m, p10(k)), tail = S ? ' × 10' + toSup(e) : '';
  if (x.d === 1n) return [grp(dec(m)) + tail, false, S];
  let q = x.n / x.d; if (2n * (x.n % x.d) === x.d) throw new Error('exactly half way');
  if (2n * (x.n % x.d) > x.d) q++;
  if (k < 0) throw new Error('rounded to 3 s.f. above 1000: ambiguous zeros');
  const s = q.toString().padStart(k + 1, '0');
  return [(k ? s.slice(0, -k) + '.' + s.slice(-k) : s) + tail, true, S];
}
const sin = d => Math.sin(d * Math.PI / 180), asin = x => Math.asin(x) * 180 / Math.PI;
const fl = v => { const [m, e] = v.toExponential(14).split('e'); return D(m + ' × 10' + toSup(+e)); }; // a float as a fraction, for formatting

// ── this file's own spectrum: name, longest and shortest wavelength in m ──
const SPEC = [['radio waves', Infinity, 1], ['microwaves', 1, 1e-3], ['infrared', 1e-3, 7e-7], ['visible light', 7e-7, 4e-7], ['ultraviolet', 4e-7, 1e-8], ['X-rays', 1e-8, 1e-11], ['gamma rays', 1e-11, 0]];
const NAMES = SPEC.map(x => x[0]);
const part = (l, t) => { const h = SPEC.filter(x => l < x[1] * 0.99 && l > x[2] * 1.01); if (h.length !== 1) throw new Error('too close to a boundary: ' + t); return h[0][0]; };
const TRUE_N = { water: '1.33', ice: '1.31', ethanol: '1.36', 'olive oil': '1.47', 'acrylic plastic': '1.49', 'crown glass': '1.52', 'flint glass': '1.62', diamond: '2.42' };
const COL = { red: [620, 700], orange: [590, 620], yellow: [570, 590], green: [495, 570], blue: [450, 495], violet: [400, 450] };

const NUM = '([\\d.]+(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)', C8 = '3.00 × 10⁸', C = D(C8);
const re = s => new RegExp('^' + s.replace(/#/g, NUM) + '$');
const low = s => s[0].toLowerCase() + s.slice(1);
// the graph, measured from the drawing
function graphOf(svg) {
  const t = [...svg.matchAll(/<text class="wwv-t ([^"]*)" x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(m => ({ c: m[1].split(' '), x: +m[2], y: +m[3], t: m[4].replace('−', '-') }));
  const X = t.filter(a => a.c.includes('wwv-nx')), Y = t.filter(a => a.c.includes('wwv-ny')), T = t.filter(a => a.c.includes('wwv-ti')).map(a => a.t);
  const sx = (+X[X.length - 1].t - +X[0].t) / (X[X.length - 1].x - X[0].x), sy = (+Y[Y.length - 1].t - +Y[0].t) / (Y[0].y - Y[Y.length - 1].y), y0 = Y.find(a => +a.t === 0).y - 3.5;
  for (const a of X) if (Math.abs((a.x - X[0].x) * sx - +a.t) > 1e-6 + 0.02 * sx * 10) throw new Error('x axis numbers not evenly spaced');
  const pts = svg.match(/<path class="wwv-w[^"]*" d="M([^"]+)"/)[1].split('L').map(p => p.split(' ').map(Number)).map(([x, y]) => [(x - X[0].x) * sx, (y0 - y) * sy]);
  const amp = Math.max(...pts.map(p => p[1])), z = [];
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; if ((a[1] < 0) !== (b[1] < 0)) z.push(a[0] + (b[0] - a[0]) * a[1] / (a[1] - b[1])); }
  const gaps = z.slice(1).map((v, i) => v - z[i]).filter(v => v > sx * 5), per = 2 * gaps.reduce((a, b) => a + b, 0) / gaps.length;
  return { amp, per, y: T[0], x: T[1], xmax: +X[X.length - 1].t };
}
const nice = v => +v.toPrecision(2);
function readQ(t0, svg) {
  let m, P; const t1 = t0.replace(/ \[graph: [^\]]*\]$/, ''), says = (t1.match(/ (Give your answer [^.]*\.)$/) || [])[1] || '', t = t1.replace(/ Give your answer [^.]*\.$/, '');
  const V = 'm/s';
  if ((m = t.match(/^The graph shows (.+?)\. (?:The frequency is ([\d.]+) Hz\. )?Find the (amplitude|wavelength|period|frequency|wave speed) in (\S+)\.$/))) {
    const G = graphOf(svg), time = /^how /.test(m[1]), yu = G.y.match(/^displacement \((\w+)\)$/)[1], xm = G.x.match(/^(time|distance) \((\w+)\)$/), xu = xm[2], per = nice(G.per), amp = nice(G.amp);
    if ((xm[1] === 'time') !== time || BASE[xu] !== (time ? 's' : 'm')) throw new Error('time or distance axis: ' + t);
    if (Math.abs(G.per - per) > 0.012 * per || Math.abs(G.amp - amp) > 0.012 * amp) throw new Error(`drawing not to scale: ${G.per} ${G.amp}: ` + t);
    if (G.xmax < 1.2 * per) throw new Error('less than a whole wave and a bit shown: ' + t);
    const pd = D(String(per)), ad = D(String(amp));
    if (m[3] === 'amplitude') P = { kind: 'A', ans: ad, unit: yu, slips: [[rm(ad, R(2)), /crest to trough/]] };
    else if (m[3] === 'wavelength' || m[3] === 'period') { if ((m[3] === 'period') !== time) throw new Error('wrong graph for ' + m[3]); P = { kind: time ? 'T' : 'L', ans: pd, unit: xu, slips: [[rd(pd, R(2)), /half a wave/], [ad, /amplitude|half a wave|whole axis|two waves/]] }; }
    else if (m[3] === 'frequency') { if (!time) throw new Error('frequency from a distance graph'); P = { kind: 'fg', ans: rd(R(1), B(String(per), xu)), unit: 'Hz', slips: [[pd, /period T/]] }; }
    else { if (time) throw new Error('speed from a time graph'); P = { kind: 'vg', ans: rm(D(m[2]), B(String(per), xu)), unit: V, slips: [[rm(D(m[2]), pd), xu !== 'm' && /to m first/]] };
      const v = fv(P.ans), r = /ripple/.test(m[1]) ? [0.1, 0.5] : /sea/.test(m[1]) ? [3, 20] : [0.5, 15]; if (v < r[0] || v > r[1]) throw new Error('unrealistic wave speed ' + v + ': ' + t); }
    if (m[4] !== P.unit) throw new Error('unit asked for: ' + t);
    P.graph = true;
  } else if ((m = t.match(re('(A [a-z ]+?) has a period of # (s|ms)\\. Find its frequency in Hz\\.')))) P = { kind: 'fT', ans: rd(R(1), B(m[2], m[3])), unit: 'Hz', labels: [`T = ${m[2]} ${m[3]}`, 'f = ? Hz'], slips: [[rd(R(1), D(m[2])), m[3] === 'ms' && /ms to s/]] };
  else if ((m = t.match(re('(A [a-z ]+?) has a frequency of # Hz\\. Find its period in s\\.')))) P = { kind: 'Tf', ans: rd(R(1), D(m[2])), unit: 's', labels: [`f = ${m[2]} Hz`, 'T = ? s'], slips: [[D(m[2]), /1 divided by/]] };
  else if ((m = t.match(re('(A [a-z ]+?) has a frequency of # Hz and a wavelength of # (m|cm)\\. Find its speed in m/s\\.')))) {
    P = { kind: 'v', ans: rm(D(m[2]), B(m[3], m[4])), unit: V, labels: [`f = ${m[2]} Hz`, `λ = ${m[3]} ${m[4]}`, 'v = ? m/s'], slips: [[rm(D(m[2]), D(m[3])), m[4] === 'cm' && /cm to m/]] };
    const v = fv(P.ans), r = { 'A sound wave in air': [340, 340], 'A sound wave in water': [1500, 1500], 'A wave on a rope': [0.5, 12], 'A wave on a guitar string': [60, 450], 'A wave at sea': [2, 16], 'A water wave in a ripple tank': [0.14, 0.46] }[m[1]];
    if (!r || v < r[0] - 1e-9 || v > r[1] + 1e-9) throw new Error('unrealistic speed ' + v + ': ' + t);
  } else if ((m = t.match(re('([A-Z].+?) has a (frequency|wavelength) of # (\\S+) and travels at # m/s\\. Find its (frequency|wavelength) in (\\S+)\\.')))) {
    const g = B(m[3], m[4]), v = D(m[5]), L1 = m[6] === 'wavelength';
    if (m[2] === m[6] || BASE[m[4]] !== (L1 ? 'Hz' : 'm') || BASE[m[7]] !== (L1 ? 'm' : 'Hz')) throw new Error('units: ' + t);
    P = { kind: L1 ? 'l' : 'f', ans: to(rd(v, g), m[7]), unit: m[7], labels: [L1 ? `f = ${m[3]} ${m[4]}` : `λ = ${m[3]} ${m[4]}`, L1 ? `λ = ? ${m[7]}` : `f = ? ${m[7]}`, `v = ${m[5]} m/s`], slips: [[to(rd(g, v), m[7]), /Upside down/]] };
    if (m[4] !== BASE[m[4]]) P.slips.push([to(rd(v, D(m[3])), m[7]), new RegExp(`Change ${m[4]} to`)]);
    const l = L1 ? fv(rd(v, g)) : fv(g), f = L1 ? fv(g) : fv(rd(v, g)), w = m[1];
    const col = w.match(/^(\w+) light$/);
    const good = /sound wave in air/.test(w) ? m[5] === '340' && f >= 20 && f <= 20000 : /ultrasound wave in water/.test(w) ? m[5] === '1500' && f > 20000 : m[5] === C8 &&
      (col ? l * 1e9 > COL[col[1].toLowerCase()][0] - 1 && l * 1e9 < COL[col[1].toLowerCase()][1] + 1 && part(l, t) === 'visible light' : { 'A radio wave': 'radio waves', 'A microwave': 'microwaves', 'An infrared wave': 'infrared', 'An ultraviolet wave': 'ultraviolet', 'An X-ray': 'X-rays' }[w] === part(l, t));
    if (!good) throw new Error(`speed or band does not fit the wave (λ ${l} m, f ${f} Hz): ` + t);
    if (/^3\.00/.test(m[5]) && m[7] === BASE[m[7]] && !/radio|microwave/.test(w)) P.std = true;
    if (col || L1 === false && m[7] === 'Hz' && m[5] === C8) P.std = true;
  } else if ((m = t.match(re('Convert a (frequency|wavelength) of # (\\S+) to (\\S+)\\.')))) {
    if (BASE[m[3]] !== BASE[m[4]] || (BASE[m[3]] === 'Hz') !== (m[1] === 'frequency')) throw new Error('units: ' + t);
    P = { kind: 'cv', ans: to(B(m[2], m[3]), m[4]), unit: m[4], slips: [[rm(to(B(m[2], m[3]), m[4]), R(1000)), /factor of 1000/]] };
  } else if ((m = t.match(re('(.+?)(?: after | returns after )# (s|ms)\\. The speed of sound in (air|water) is (\\d+) m/s\\. Find the (.+) in m\\.')))) {
    if (m[5] !== { air: '340', water: '1500' }[m[4]] || (m[4] === 'water') !== /ship/.test(m[1])) throw new Error('speed of sound: ' + t);
    const d = rm(D(m[5]), B(m[2], m[3])); P = { kind: 'ed', ans: rd(d, R(2)), unit: 'm', labels: [`v = ${m[5]} m/s`, `echo: t = ${m[2]} ${m[3]}`, '? m'], slips: [[d, /there and back/]] };
    if (/ship/.test(m[1]) && fv(P.ans) > 10900) throw new Error('deeper than the ocean: ' + t);
  } else if ((m = t.match(/^(.+?)([\d.]+) m (?:below|away|from a cliff and claps once)\. The speed of sound in (air|water) is (\d+) m\/s\. Find the time until the echo returns in (s|ms)\.$/))) {
    if (m[4] !== { air: '340', water: '1500' }[m[3]]) throw new Error('speed of sound: ' + t);
    P = { kind: 'et', ans: to(rd(rm(D(m[2]), R(2)), D(m[4])), m[5]), unit: m[5], labels: [`v = ${m[4]} m/s`, `echo: t = ? ${m[5]}`, m[2] + ' m'], slips: [[to(rd(D(m[2]), D(m[4])), m[5]), /double the distance/]] };
  } else if ((m = t.match(re('An electromagnetic wave has a wavelength of # (\\S+)\\. Use the chart to name the part of the electromagnetic spectrum it belongs to\\.')))) P = { kind: 'em', word: part(fv(B(m[1], m[2])), t) };
  else if ((m = t.match(re('An electromagnetic wave has a frequency of # Hz and travels at # m/s\\. Find its wavelength, then use the chart to name the part of the electromagnetic spectrum it belongs to\\.')))) { if (m[2] !== C8) throw new Error('speed of light: ' + t); P = { kind: 'ef', word: part(fv(rd(C, D(m[1]))), t) }; }
  else if ((m = t.match(/^Which part of the electromagnetic spectrum comes between (.+) and (.+)\?$/))) { const i = NAMES.indexOf(m[1]); if (NAMES[i + 2] !== m[2]) throw new Error('not neighbours: ' + t); P = { kind: 'gap', word: NAMES[i + 1] }; }
  else if ((m = t.match(/^Which part of the electromagnetic spectrum has the (longest wavelength|shortest wavelength|highest frequency|lowest frequency)\?$/))) P = { kind: 'gap', word: NAMES[/longest|lowest/.test(m[1]) ? 0 : 6] };
  else if ((m = t.match(re('(.+?) (has|have) a wavelength of # (\\S+) in (air|deep water), where (?:its|their) speed is # m/s\\. (?:It enters|They enter) (.+), where (?:its|their) speed is # m/s\\. Find the wavelength in the (.+) in (\\S+)\\.')))) {
    if (m[7] !== m[9] || m[4] !== m[10]) throw new Error('wording: ' + t);
    P = { kind: 'md', ans: rd(rm(D(m[3]), D(m[8])), D(m[6])), unit: m[4], labels: [`λ₁ = ${m[3]} ${m[4]}`, `λ₂ = ? ${m[4]}`, m[6] + ' m/s', m[8] + ' m/s'], slips: [[rd(rm(D(m[3]), D(m[6])), D(m[8])), /wrong way round/], [D(m[3]), /frequency stays the same/]] };
    if (/light/.test(m[1])) { const c = m[1].match(/A beam of (\w+) light/)[1], n = TRUE_N[m[7]], nm = +m[3]; if (m[6] !== C8 || want(rd(C, D(m[8])))[0] !== n || nm < COL[c][0] || nm > COL[c][1]) throw new Error('light in ' + m[7] + ': ' + t); }
    else if (/sound/.test(m[1])) { if (m[6] !== '340' || m[8] !== '1500') throw new Error('sound: ' + t); }
    else if (!(+m[8] < +m[6])) throw new Error('water waves slow down in shallow water: ' + t);
  } else if ((m = t.match(re('A beam of light travels at # m/s in (.+)\\. The speed of light in a vacuum is # m/s\\. Find the refractive index of (.+)\\.')))) {
    P = { kind: 'nv', mat: m[2], ans: rd(C, D(m[1])), unit: '', ext: 'Extended', labels: [C8 + ' m/s', m[1] + ' m/s'], slips: [[rd(D(m[1]), C), /Upside down/]] }; P.n = want(P.ans)[0];
  } else if ((m = t.match(re('(.+) has a refractive index of #\\. The speed of light in a vacuum is # m/s\\. Find the speed of light in (.+) in m/s\\.')))) P = { kind: 'vn', mat: low(m[1]), n: m[2], ans: rd(C, D(m[2])), std: true, unit: V, ext: 'Extended', labels: [C8 + ' m/s', '? m/s'], slips: [[rm(C, D(m[2])), /Divide/]] };
  else if ((m = t.match(re('A ray of light passes from air into (.+)\\. The angle of incidence is #° and the angle of refraction is #°\\. Find the refractive index of (.+)\\.')))) {
    P = { kind: 'sn', mat: m[1], ans: fl(sin(+m[2]) / sin(+m[3])), unit: '', ext: 'Extended', rays: [+m[2], +m[3]], labels: [`i = ${m[2]}°`, `r = ${m[3]}°`], slips: [[fl(+m[2] / +m[3]), /sines of the angles/], [fl(sin(+m[3]) / sin(+m[2])), /Upside down/]] }; P.n = want(P.ans)[0];
  } else if ((m = t.match(re('A ray of light passes from air into (.+), which has a refractive index of #\\. The angle of incidence is #°\\. Find the angle of refraction in degrees\\.')))) {
    const r = asin(sin(+m[3]) / +m[2]); P = { kind: 'sr', mat: m[1], n: m[2], ang: r, ans: fl(r), unit: '°', ext: 'Extended', rays: [+m[3], r], labels: [`i = ${m[3]}°`, 'r = ?'], slips: [[fl(+m[3] / +m[2]), /sine of the angle/], [fl(sin(+m[3]) / +m[2]), /That is sin r/]] };
  } else if ((m = t.match(re('(.+) has a refractive index of #\\. Find the critical angle for light travelling from (.+) into air, in degrees\\.')))) {
    const c = asin(1 / +m[2]); P = { kind: 'ca', mat: low(m[1]), n: m[2], ang: c, ans: fl(c), unit: '°', ext: 'Extended', rays: [c], labels: ['C = ?'], slips: [[fl(1 / +m[2]), /That is sin C/]] };
  } else if ((m = t.match(re('The critical angle for light travelling from (.+) into air is #°\\. Find the refractive index of (.+)\\.')))) {
    P = { kind: 'cn', mat: m[1], ans: fl(1 / sin(+m[2])), unit: '', ext: 'Extended', rays: [+m[2]], labels: [`C = ${m[2]}°`], slips: [[fl(sin(+m[2])), /Turn it over/]] }; P.n = want(P.ans)[0];
  } else throw new Error('unknown question ' + t);
  if (P.mat) { const x = TRUE_N[P.mat]; if (x ? P.n !== x : !/^a glass (block|prism|lens)$/.test(P.mat) || +P.n < 1.5 || +P.n > 1.7) throw new Error(`refractive index ${P.n} for ${P.mat}: ` + t); }
  P.says = says; P.slips = (P.slips || []).filter(x => x[1]);
  return P;
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 100, NQ = 30, stats = {};
const LV = { bronze: ['A', 'L', 'T', 'fg', 'fT', 'Tf', 'v', 'vg'], silver: ['l', 'f', 'cv', 'ed', 'et', 'em', 'gap'], gold: ['l', 'f', 'ef', 'md', 'nv', 'vn', 'sn', 'sr', 'ca', 'cn'] };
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
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`, svg = (q.html.match(/<svg[\s\S]*?<\/svg>/) || [''])[0];
        if (!ok(svg, `figure: nothing drawn: ${tag}`)) continue; st.figs++;
        let P, W;
        try { P = readQ(q.text, svg); if (!P.word) W = P.ang ? [(Math.round(P.ang * 10) / 10).toFixed(1), true, false] : want(P.ans, P.std); } catch (e) { ok(false, `parse: ${e.message}: ${tag}`); continue; }
        st.kinds[P.kind] = (st.kinds[P.kind] || 0) + 1;
        ok(LV[level].includes(P.kind), `level: ${P.kind} on a ${level} sheet: ${tag}`);
        const all = q.html + q.answerHtml + q.steps.map(x => x.html).join('');
        ok(!/NaN|undefined|Infinity|null|−0(?![.\d])|(^|[^\d⁻])-0(?![.\d])/.test(strip(all)) && !/NaN|undefined|Infinity/.test(svg), `junk: NaN, undefined or −0 printed: ${tag}`);
        ok(strip(q.html) === q.text.replace(/ \[graph: [^\]]*\]$/, ''), `html: the question html (${strip(q.html)}) differs from the text: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: the answer html: ${tag}`);
        ok(q.equation === true, `equation: every question is a sentence: ${tag}`);
        ok((q.html.match(/wwv-ext[^>]*>([^<]*)</) || [])[1] === P.ext, `extended: the label should be ${P.ext}: ${tag}`);
        const lines = q.steps.map(x => strip(x.html)), body = lines.join(' | ');
        ok(lines[lines.length - 1] === 'answer = ' + q.answerText, `steps: the last line "${lines[lines.length - 1]}": ${tag}`);
        // ── the labels on the drawing ──
        const txts = [...svg.matchAll(/<text class="wwv-t ([^"]*)"[^>]*>([^<]*)<\/text>/g)].map(x => [x[1].split(' '), x[2]]);
        for (const l of P.labels || []) ok(txts.some(x => x[1] === l), `figure: no label "${l}" (${txts.map(x => x[1]).join(', ')}): ${tag}`);
        ok(txts.every(x => x[1].includes('?') === x[0].includes('wwv-un')), `figure: the unknown is not marked pink: ${tag}`);
        if (P.rays) { // the rays drawn at their true angles
          const ln = [...svg.matchAll(/<path class="wwv-ar wwv-rh" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map(x => x.slice(1).map(Number)), an = a => Math.atan2(Math.abs(a[2] - a[0]), Math.abs(a[3] - a[1])) * 180 / Math.PI;
          ok(Math.abs(an(ln[0]) - P.rays[0]) < 0.6 && Math.abs(an(ln[1]) - (P.rays[1] || 90)) < 0.6, `figure: ray angles ${ln.map(an)}, expected ${P.rays}: ${tag}`);
        }
        if (P.graph) ok((svg.match(/class="wwv-an"/g) || []).length === 1, `figure: no reading marked for the solution: ${tag}`);
        if (P.word) {
          ok(q.answerText === P.word, `value: printed ${q.answerText}, computed ${P.word}: ${tag}`);
          const em = [...svg.matchAll(/wwv-em wwv-em(\d)/g)].map(x => +x[1]).join('');
          ok(em === '0123456', `figure: the spectrum order ${em}: ${tag}`);
          const short = { 'radio waves': ['radio'], infrared: ['ir', 'infra-red'], 'visible light': ['visible', 'light'], ultraviolet: ['uv', 'ultra violet'], 'X-rays': ['x-ray', 'xrays', 'x rays'], 'gamma rays': ['gamma', 'gamma ray'], microwaves: ['microwave'] }[P.word];
          for (const a of [P.word, P.word.toUpperCase(), ' ' + P.word + '. ', ...short]) ok(q.check(a).correct, `accept: "${a}" rejected: ${tag}`);
          for (const w of NAMES.filter(x => x !== P.word)) { const r = q.check(w); ok(!r.correct && r.kind === 'wrong' && r.feedback.length > 15, `reject: "${w}" accepted or no hint: ${tag}`); }
          for (const w of ['', '5', 'blue whale']) ok(q.check(w).kind === 'parse', `reject: "${w}" is not a name: ${tag}`);
          if (P.kind === 'ef') ok(/λ = 3\.00 × 10⁸ ÷ \(/.test(body.replace(/\s+/g, ' ')), `steps: the wavelength is not worked out: ${tag}`);
          continue;
        }
        // ── numbers ──
        const sp = P.unit === '°' ? '' : ' ', full = W[0] + (P.unit ? sp + P.unit : '');
        ok(q.answerText === full, `value: printed ${q.answerText}, computed ${full}: ${tag}`);
        const ask = W[2] ? 'Give your answer in standard form' + (W[1] ? ' to 3 significant figures.' : '.') : P.ang ? 'Give your answer to 1 decimal place.' : W[1] ? 'Give your answer to 3 significant figures.' : '';
        ok(P.says === ask, `sf: the question says "${P.says}", expected "${ask}": ${tag}`);
        if (level === 'bronze') ok(!W[1], `sf: a rounded answer at bronze: ${tag}`);
        if (W[1]) { st.rounded++; ok(body.includes('≈ ' + full + (P.ang ? ' (1 d.p.)' : ' (3 s.f.)')), `steps: no rounding line: ${tag}`); }
        else ok(!/≈/.test(body), `steps: rounds an exact answer: ${tag}`);
        if (P.kind === 'ed' || P.kind === 'et') ok(/there and back/.test(body), `steps: there and back: ${tag}`);
        if (P.kind === 'md') ok(/same frequency/.test(body), `steps: the frequency stays the same: ${tag}`);
        // ── accepted forms ──
        const v = W[0], vv = P.ang || fv(P.ans), ty = v.replace(NB, '').replace(/ × 10(.+)$/, (a, b) => ' x 10^' + fromSup(b)), u = P.unit;
        const forms = [q.answerText, ' ' + q.answerText + ' ', v, ty, ty + ' ' + u];
        if (W[2]) forms.push(ty.replace(' x 10^', 'e'), ty.replace(' x ', '×'), ty.replace(' x ', ' * '), ty.replace(/\^(-?\d+)/, '^($1)'));
        forms.push(...({ Hz: ['f = ' + ty, ty + ' hertz', ty + 'hz'], kHz: [ty + ' khz'], MHz: [ty + 'MHz'], GHz: [ty + ' gigahertz'], m: [ty + 'm', ty + ' metres', ty + ' meters'], cm: [ty + ' centimetres'], mm: [ty + 'mm'], nm: [ty + ' nanometres'], s: [ty + 's', ty + ' seconds', ty + ' sec'], ms: [ty + ' milliseconds'],
          'm/s': ['v = ' + ty, ty + 'm/s', ty + ' ms⁻¹', ty + ' m s^-1', ty + ' metres per second'], '°': [ty + ' degrees', ty + 'deg', ty + ' °'], '': ['n = ' + ty] })[u]);
        if (W[1] && !W[2]) forms.push(vv.toPrecision(5), vv.toPrecision(6));
        if (/^\d+$/.test(ty) && +ty >= 1000) forms.push(ty.replace(/\B(?=(\d{3})+$)/g, ','), ty.replace(/\B(?=(\d{3})+$)/g, ' '));
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        if (W[2] && !W[1]) { const r = q.check(dec(P.ans)); ok(!r.correct && r.kind === 'form' && /standard form/.test(r.feedback), `form: "${dec(P.ans)}" not asked for in standard form: ${tag}`); }
        // ── wrong answers: never correct, always a hint ──
        for (const w of [vv * 2, vv / 10, vv * 10, vv * 1.09]) { const s2 = W[2] ? w.toExponential(2) : w.toPrecision(3), r = q.check(s2); ok(!r.correct && r.feedback.length > 15, `reject: "${s2}" accepted or no hint: ${tag}`); }
        if (W[1]) { const s2 = P.ang ? String(Math.round(vv)) : W[2] ? vv.toExponential(1) : vv.toPrecision(2), r = q.check(s2); ok(!r.correct && r.feedback.length > 15, `round: "${s2}" accepted: ${tag}`); }
        for (const [sv, re2] of P.slips) {
          const w = fv(sv); if (Math.abs(w - vv) < 0.012 * vv) continue;
          const s3 = w >= 1e5 || w < 1e-3 ? w.toExponential(5) : String(+w.toPrecision(6)), r = q.check(s3);
          ok(!r.correct && P.slips.some(x => (x === sv || Math.abs(fv(x[0]) - w) < 0.012 * w) && x[1].test(r.feedback)), `hint: slip ${s3} not named ${re2} (${r.feedback}): ${tag}`);
        }
        if (u) { const other = u === 'm/s' ? 'm' : BASE[u] === 'm' ? 'Hz' : BASE[u] === 'Hz' ? 's' : 'm', r = q.check(ty + ' ' + other); ok(!r.correct && r.kind === 'unit', `units: "${ty} ${other}" accepted: ${tag}`); }
        else { const r = q.check(ty + ' m/s'); ok(!r.correct && /no unit/.test(r.feedback), `units: refractive index with a unit: ${tag}`); }
      }
    }
  }
}
const share = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
for (const l of L.LEVELS) ok(LV[l].every(k => share(l, k) > 0.03), `mix: ${l} ${JSON.stringify(stats[l].kinds)}`);
ok(['A', 'L', 'T', 'fg', 'vg'].reduce((t, k) => t + share('bronze', k), 0) > 0.45, `mix: bronze graphs ${JSON.stringify(stats.bronze.kinds)}`);
ok(stats.silver.rounded < 0.35 * stats.silver.n && stats.gold.rounded > 0.3 * stats.gold.n, `sf: ${stats.silver.rounded}, ${stats.gold.rounded} rounded`);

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
const mk = z => SK.make(Object.assign({}, z), 'gold'), g = (s, u) => ({ s, u });
let q, r;
const is = (z, a, msg) => { q = mk(z); ok(q && q.answerText.replace(NB, ' ') === a, `make: ${msg}: ${q && q.answerText}, expected ${a}`); };
const hint = (a, rx) => { r = q.check(a); ok(!r.correct && rx.test(r.feedback), `hint: ${q.text} "${a}" (got: ${r.feedback})`); };
is({ k: 'fT', c: 0, q: g('4', 'ms') }, '250 Hz', '1 ÷ 0.004'); hint('0.25', /ms to s/);
is({ k: 'v', n: 'A sound wave in air', m: 's', f: g('680', 'Hz'), l: g('0.5', 'm') }, '340 m/s', '680 × 0.5'); hint('1360', /multiply/);
is({ k: 'l', n: 'A radio wave', m: 'e', v: C8, q: g('93.5', 'MHz'), u: 'm' }, '3.21 m', '3.00 × 10⁸ ÷ 9.35 × 10⁷'); hint('3208556', /MHz to Hz/); hint('3.2', /3 significant figures/); hint('321 cm', /right in cm/);
is({ k: 'f', n: 'An ultrasound wave in water', m: 's', v: '1500', q: g('0.5', 'mm'), u: 'MHz' }, '3 MHz', '1500 ÷ 0.0005'); hint('3000000', /That is in Hz/); hint('3000 kHz', /right in kHz/); hint('0.003', /mm to m/);
is({ k: 'ed', s: 'sea', t: g('0.8', 's') }, '600 m', '1500 × 0.8 ÷ 2'); hint('1200', /halve/);
is({ k: 'et', s: 'cliff', d: '119', u: 's' }, '0.7 s', '238 ÷ 340'); hint('0.35', /double/);
is({ k: 'em', q: g('250', 'nm') }, 'ultraviolet', '250 nm'); hint('visible', /between 400 nm and 700 nm/);
is({ k: 'cv', q: g('650', 'nm'), u: 'm' }, '6.5 × 10⁻⁷ m', '650 nm'); hint('6.5 x 10^-4', /1000/); hint('0.00000065', /standard form/); hint('65 x 10^-8', /standard form/);
is({ k: 'cv', q: g('14.3', 'kHz'), u: 'Hz' }, '14 300 Hz', '14.3 kHz'); ok(q.check('14300').correct && q.check('14 300 Hz').correct && q.check('14,300').correct, 'accept: 14 300');
is({ k: 'f', n: 'Green light', m: 'e', hue: 'green', v: C8, q: g('520', 'nm'), u: 'Hz', o: { std: 1 } }, '5.77 × 10¹⁴ Hz', '3.00 × 10⁸ ÷ 5.2 × 10⁻⁷');
hint('5.8 x 10^14', /3 significant figures/); hint('5.77 x 10^15', /power of 10/); hint('5.77 x 1014', /with \^|power/); hint('577 x 10^12', /standard form/); ok(q.check('5.77e14').correct && q.check('5.769 × 10¹⁴ Hz').correct && q.check('5.77 x 10^14').correct, 'accept: 5.77 × 10¹⁴');
is({ k: 'md', n: 'A beam of green light has', a: 'air', b: 'water', l1: g('550', 'nm'), v1: C8, v2: '2.26 × 10⁸', hue: 'green' }, '414 nm', '550 × 2.26 ÷ 3.00'); hint('730', /slows down/);
is({ k: 'md', n: 'A sound wave has', a: 'air', b: 'water', l1: g('0.5', 'm'), v1: '340', v2: '1500', m: 's' }, '2.21 m', '0.5 × 1500 ÷ 340'); hint('0.113', /speeds up/); hint('0.5', /frequency stays the same/);
is({ k: 'nv', a: 'diamond', v: '1.24 × 10⁸' }, '2.42', '3.00 ÷ 1.24'); hint('0.413', /Upside down/); hint('2.42 m/s', /no unit/);
is({ k: 'vn', a: 'water', n: '1.33' }, '2.26 × 10⁸ m/s', '3.00 × 10⁸ ÷ 1.33'); hint('3.99e8', /faster than light/); hint('226000000', /standard form/);
is({ k: 'sn', a: 'crown glass', i: '50', r: '30.3', w: '1.52' }, '1.52', 'sin 50° ÷ sin 30.3°'); hint('1.65', /sines of the angles/); hint('0.659', /Upside down/); hint('0.2921', /radians/);
is({ k: 'sr', a: 'water', n: '1.33', i: '40' }, '28.9°', 'sin⁻¹(sin 40° ÷ 1.33)'); hint('30.1', /sine of the angle/); hint('0.483', /That is sin r/); hint('29', /1 decimal place/); ok(q.check('28.9 degrees').correct && q.check('28.90').correct, 'accept: 28.9');
is({ k: 'ca', a: 'crown glass', n: '1.52' }, '41.1°', 'sin⁻¹(1 ÷ 1.52)'); hint('0.658', /sin C/); hint('0.718', /radians/); hint('-0.7', /positive/);
is({ k: 'cn', a: 'diamond', c: '24.4', w: '2.42' }, '2.42', '1 ÷ sin 24.4°'); hint('0.413', /Turn it over/);
q = mk({ k: 'v', n: 'A sound wave in air', m: 's', f: g('680', 'Hz'), l: g('0.5', 'm') });
for (const bad of ['', '   ', 'abc', '3,5', '1/0', '--5', '9'.repeat(50), '3 furlongs', '3 x 10^', '3 x 10^99']) { r = q.check(bad); ok(r && !r.correct && r.feedback.length > 3, `fuzz: "${bad}"`); }
let seedR = 24680; const rnd = () => { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; };
const probes = [q, mk({ k: 'vn', a: 'water', n: '1.33' }), mk({ k: 'sr', a: 'water', n: '1.33', i: '40' }), mk({ k: 'em', q: g('250', 'nm') }), mk({ k: 'nv', a: 'diamond', v: '1.24 × 10⁸' })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789-−+,./ x×^*e()⁸⁻mMHzkns°'; let s = ''; const len = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of probes) { let res; try { res = qq.check(s); } catch (e) { res = null; } ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`); }
}

// ── 4. online marking: the skill reads units itself (q.unitGuard, so units.js leaves it alone) ──
require(path.join(DIR, 'units.js'));
for (const lv of L.LEVELS) for (let k = 0; k < 30; k++) for (const qq of L.sheet(SK, { seed: 'UNIT' + k, level: lv, n: 12 }).questions)
  ok(qq.unitGuard === true && qq.check(qq.answerText).correct, `units: ${qq.answerText} rejected online`);

// ── topics: the page lists the same names, a chosen topic stays on the sheet and in its code ──
const front = fs.readFileSync(path.join(__dirname, '../content/worksheets/science/physics/waves.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(front && JSON.stringify(JSON.parse(front[1])) === JSON.stringify(SK.topics.map(t => t.name)), 'topics: the page lists other names than the skill');
const KT = { A: '1', L: '1', T: '2', fg: '2', fT: '2', Tf: '2', v: '3', vg: '3', l: '3', f: '3', cv: '4', ed: '5', et: '5', em: '6', gap: '6', ef: '6', md: '7', nv: '8', vn: '8', sn: '8', sr: '8', ca: '9', cn: '9' };
for (const [level, all] of [['bronze', '123'], ['silver', '3456'], ['gold', '36789']]) for (const mix of all) for (let s = 0; s < 15; s++) for (const sh of L.sheets(SK, { seed: 'TOP' + s, level, n: 20, v: 2, mix }))
  ok(sh.code.endsWith('-' + mix) && sh.questions.every(q => KT[q.k] === mix) && new Set(sh.questions.map(q => q.text)).size === 20, `topics: ${sh.code} repeats a question or holds another topic`);

// ── 5. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'waves.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 37 * 1024, `size: waves.js is ${bytes} bytes (budget 37 KB: seventeen kinds of question, nine topics, seven kinds of drawing, its own reader for standard form and units)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-waves: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed independently (BigInt fractions, graphs measured from the drawing), ` +
  `${stats.bronze.figs + stats.silver.figs + stats.gold.figs} drawings read back; rounded: ${L.LEVELS.map(l => stats[l].rounded).join(', ')}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
