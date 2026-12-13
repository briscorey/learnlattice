// Speed, distance and time generator: every answer recomputed, every graph read back, every level, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("A cyclist rides 45 km in 3 hours.", "Convert 72 km/h to
// m/s.", "... stops for 30 minutes, then ...") is read here with this file's own patterns and worked out with its own
// exact fractions. Graph questions are answered from the graph's text equivalent (the points of the journey) AND the
// SVG itself: the axis labels give the scale, then the drawn journey is converted back to times and distances and must
// match the text. Speeds must be believable for who is moving (a runner never at 25 m/s).
// Run: node tests/worksheets-speed-distance-time.test.js
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'speed-distance-time.js'));
require(path.join(DIR, 'units.js')); // the online page loads it; it must leave these questions alone (unitGuard)
const SK = L.skills['speed-distance-time'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ── exact fractions of our own: [n, d] ──
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return [n / k, d / k]; };
const dec = s => { const [a, b = ''] = String(s).split('.'); return Q(+(a + b), 10 ** b.length); };
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub = (a, b) => add(a, [-b[0], b[1]]);
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), div = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const eq = (a, b) => a[0] === b[0] && a[1] === b[1], val = a => a[0] / a[1];
// this file's own way to print a number: whole, or an exact decimal, else n/d
function txt(a) {
  if (a[1] === 1) return String(a[0]);
  let d = a[1], k = 0; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
  if (d !== 1) return a[0] + '/' + a[1];
  while ((10 ** k) % a[1]) k++;
  return (a[0] / a[1]).toFixed(k);
}
const N = '(\\d+(?:\\.\\d+)?(?:/\\d+)?)';
const num = s => s.includes('/') ? Q(+s.split('/')[0], +s.split('/')[1]) : dec(s);
// believable top speeds, in m/s
const TOP = { cyclist: 20, runner: 10, swimmer: 2.5, car: 40, bus: 25, train: 70, plane: 260, ferry: 20, 'toy car': 2 };
const KMH = Q(5, 18), MIN = 60, HR = 3600;
const toMS = (v, u) => u === 'km/h' ? mul(v, KMH) : u === 'cm/s' ? mul(v, Q(1, 100)) : v;

// ── 1. answer every question from its printed text ──
function solve(q) {
  const t = q.text;
  let m, who = (t.match(/^The graph shows the ((?:toy )?[a-z]+)’s/) || t.match(/^(?:A|An|The) ((?:toy )?[a-z]+)/) || [])[1];
  if (q.k === 'sp') {
    m = t.match(new RegExp(`(?:rides|runs|swims|travels|flies|sails|rolls) ${N} (m|km|cm) in ${N} (s|hours?)\\.`));
    const d = num(m[1]), tt = num(m[3]), u = m[2] + '/' + (m[4] === 's' ? 's' : 'h');
    return { v: div(d, tt), u, who, speed: toMS(div(d, tt), u) };
  }
  if (q.k === 'ds') {
    m = t.match(new RegExp(`at an average speed of ${N} (km/h|m/s) for ${N} (s|hours?)\\.`));
    const s = num(m[1]), tt = num(m[3]);
    ok((m[2] === 'km/h') === m[4].startsWith('hour'), 'units: ds mixes ' + t);
    return { v: mul(s, tt), u: m[2] === 'km/h' ? 'km' : 'm', who, speed: toMS(s, m[2]) };
  }
  if (q.k === 'tm') {
    m = t.match(new RegExp(`(?:rides|runs|swims|travels|flies|sails|rolls) ${N} (m|km) at an average speed of ${N} (km/h|m/s)\\. How long does it take\\? Give your answer in (seconds|hours)\\.`));
    ok((m[2] === 'km') === (m[4] === 'km/h') && (m[4] === 'km/h') === (m[5] === 'hours'), 'units: tm mixes ' + t);
    return { v: div(num(m[1]), num(m[3])), u: m[5] === 'hours' ? 'h' : 's', who, speed: toMS(num(m[3]), m[4]) };
  }
  if (q.k === 'mn') {
    if ((m = t.match(new RegExp(`at an average speed of ${N} km/h for ${N} minutes\\. How far`)))) return { v: mul(num(m[1]), Q(num(m[2])[0], MIN * num(m[2])[1])), u: 'km', who, speed: toMS(num(m[1]), 'km/h') };
    m = t.match(new RegExp(`${N} km in ${N} minutes\\. Work out the average speed in km/h\\.`));
    const v = div(mul(num(m[1]), [MIN, 1]), num(m[2]));
    return { v, u: 'km/h', who, speed: toMS(v, 'km/h') };
  }
  if (q.k === 'cv') {
    m = t.match(new RegExp(`${N} (km/h|m/s)\\.? (?:to|Convert this speed to) (m/s|km/h)`)) || t.match(new RegExp(`Convert ${N} (km/h|m/s) to (m/s|km/h)\\.`));
    const v = num(m[1]), v2 = m[2] === 'km/h' ? mul(v, Q(1000, HR)) : mul(v, Q(HR, 1000));
    ok(m[2] !== m[3], 'cv: converts to the same unit ' + t);
    return { v: v2, u: m[3], who: /^Convert/.test(t) ? null : who, speed: toMS(v, m[2]) };
  }
  if (q.k === 'av') {
    let D = Q(0), T = Q(0), stops = 0, top = 0;
    const toH = (x, u) => u.startsWith('min') ? div(x, [MIN, 1]) : x;
    for (const l of t.matchAll(new RegExp(`(?:rides|runs|swims|travels|flies|sails|rolls) ${N} km in ${N} (hours?|minutes?)`, 'g'))) {
      const d = num(l[1]), h = toH(num(l[2]), l[3]); D = add(D, d); T = add(T, h); top = Math.max(top, val(div(d, h)) / 3.6);
    }
    for (const l of t.matchAll(new RegExp(`stops for ${N} (hours?|minutes?)`, 'g'))) { T = add(T, toH(num(l[1]), l[2])); stops++; }
    ok(stops === 1, 'av: one stop: ' + t);
    return { v: div(D, T), u: 'km/h', who, speed: [Math.round(top * 1000), 1000] };
  }
  // graphs: the points from the text equivalent
  const tu = /\((\d+(?:\.\d+)?) (s|min),/.exec(t)[2], du = tu === 's' ? 'm' : 'km';
  const pts = [...t.matchAll(new RegExp(`\\(${N} (?:s|min), ${N} (?:m|km)\\)`, 'g'))].map(p => [num(p[1]), num(p[2])]);
  const secs = pts.slice(1).map((p, i) => ({ dt: sub(p[0], pts[i][0]), dd: sub(p[1], pts[i][1]) }));
  const sp = s => tu === 'min' ? div(mul(s.dd, [MIN, 1]), s.dt) : div(s.dd, s.dt);
  const su = tu === 'min' ? 'km/h' : 'm/s';
  const top = Math.max(...secs.map(s => val(toMS(sp(s), su))));
  ok(secs.every(s => s.dt[0] > 0 && s.dd[0] >= 0), 'graph: time always moves on, distance never goes down: ' + t);
  q._pts = pts; q._tu = tu; q._du = du;
  if (q.k === 'gs') { const i = 'ABCD'.indexOf(t.match(/in section ([A-D])/)[1]); ok(secs[i].dd[0] > 0, 'gs: asks the speed of a flat section'); return { v: sp(secs[i]), u: su, who, speed: [Math.round(top * 1000), 1000] }; }
  if (q.k === 'gst') { const fl = secs.filter(s => s.dd[0] === 0); ok(fl.length === 1, 'gst: exactly one stop: ' + t); return { v: fl[0].dt, u: tu, who, speed: [Math.round(top * 1000), 1000] }; }
  if (q.k === 'gf') {
    const v = secs.map(s => val(sp(s))), mx = Math.max(...v);
    ok(v.filter(x => x === mx).length === 1, 'gf: one fastest section: ' + t);
    return { letter: 'ABCD'[v.indexOf(mx)], who, speed: [Math.round(top * 1000), 1000] };
  }
  if (q.k === 'ga') { const e = pts[pts.length - 1]; return { v: tu === 'min' ? div(mul(e[1], [MIN, 1]), e[0]) : div(e[1], e[0]), u: su, who, speed: [Math.round(top * 1000), 1000] }; }
  throw new Error('unknown kind ' + q.k);
}

// ── 2. read a question's graph back from its SVG: the axis labels give the scale ──
function readGraph(html) {
  const m = html.match(/<svg class="sdt-g"[^>]*>([\s\S]*?)<\/svg>/);
  if (!m) return null;
  const s = m[1];
  const xl = [...s.matchAll(/<text class="sdt-nx" x="([\d.]+)" y="[\d.]+">([\d./]+)<\/text>/g)].map(a => [val(num(a[2])), +a[1]]);
  const yl = [...s.matchAll(/<text class="sdt-ny" x="[\d.]+" y="([\d.]+)">([\d./]+)<\/text>/g)].map(a => [val(num(a[2])), +a[1] - 3]);
  const fit = l => { const a = l[0], b = l[l.length - 1], k = (b[1] - a[1]) / (b[0] - a[0]); return { k, o: a[1] - a[0] * k, even: l.every(([v, p]) => Math.abs(a[1] + (v - a[0]) * k - p) < 0.15) }; };
  const fx = fit(xl), fy = fit(yl);
  const pl = s.match(/<polyline class="sdt-jn" points="([^"]+)"/)[1].split(' ').map(p => p.split(',').map(Number)).map(([x, y]) => [(x - fx.o) / fx.k, (y - fy.o) / fy.k]);
  const y0 = (yl.length ? fy.o : 0);
  return { ok: fx.even && fy.even && fx.k > 0 && fy.k < 0, pts: pl, y0, tx: 0.2 / fx.k, ty: 0.2 / -fy.k, aria: /aria-hidden="true"/.test(m[0]), letters: (s.match(/<g class="sdt-sec/g) || []).length };
}

const UNIT = { 'm/s': 1, 'km/h': 1, 'cm/s': 1, m: 1, km: 1, cm: 1, s: 1, min: 1, h: 1 };
const OTHER = { 'm/s': 'km/h', 'km/h': 'm/s', 'cm/s': 'm/s', m: 'km', km: 'm', cm: 'm', s: 'min', min: 's', h: 'min' };
const SCALE = { 'm/s': [1, 1], 'km/h': [5, 18], 'cm/s': [1, 100], m: [1, 1], km: [1000, 1], cm: [1, 100], s: [1, 1], min: [60, 1], h: [3600, 1] };
const conv = (v, from, to) => div(mul(v, SCALE[from]), SCALE[to]);
const LV = ['bronze', 'silver', 'gold'];
const kinds = {};
let seedN = 0;
for (const lv of LV) {
  for (let s = 0; s < 260; s++) {
    const seed = L.cleanSeed('SD' + (seedN++).toString(30).toUpperCase().replace(/[01ILOU]/g, 'Z') + 'XK') || 'SDTK' + s;
    const sh = L.sheet(SK, { seed, level: lv, n: s % 3 ? 12 : 30 });
    const texts = new Set();
    for (const q of sh.questions) {
      kinds[lv + ':' + q.k] = (kinds[lv + ':' + q.k] || 0) + 1;
      ok(!texts.has(q.text), 'duplicate: ' + q.text); texts.add(q.text);
      const all = [q.text, q.html, q.answerHtml, q.answerText, ...q.steps.map(x => x.html)].join(' ');
      ok(!/NaN|undefined|Infinity|null|-0\b|\[object/.test(strip(all)), 'garbage: ' + strip(all).slice(0, 200));
      ok(q.unitGuard === true, 'unitGuard: units.js must leave ' + q.k + ' alone');
      ok(!/\d\.\d{4,}/.test(strip(all)), 'long decimal: ' + strip(all).slice(0, 200));
      let r;
      try { r = solve(q); } catch (e) { ok(false, 'unreadable: ' + q.text + ' (' + e.message + ')'); continue; }
      // the answer
      if (r.letter) {
        ok(q.answer === r.letter && q.answerText === 'Section ' + r.letter, 'answer: ' + q.text + ' => ' + q.answerText + ', want ' + r.letter);
      } else {
        ok(q.unit === r.u, 'unit: ' + q.text + ' gives ' + q.unit + ', want ' + r.u);
        ok(eq(q.answer, r.v), 'answer: ' + q.text + ' => ' + q.answerText + ', want ' + txt(r.v) + ' ' + r.u);
        ok(q.answerText === txt(r.v) + ' ' + r.u, 'answer text: ' + q.answerText + ' vs ' + txt(r.v) + ' ' + r.u);
        // nice numbers: whole, or at most 2 decimal places
        ok(r.v[1] === 1 || 100 % r.v[1] === 0, 'nice: ' + q.answerText);
        ok(val(r.v) > 0, 'positive: ' + q.answerText);
      }
      // believable speeds for who is moving
      if (r.who && TOP[r.who]) ok(val(r.speed) <= TOP[r.who] + 1e-9, 'believable: ' + r.who + ' at ' + val(r.speed).toFixed(1) + ' m/s: ' + q.text);
      // whole numbers at bronze, one unit system
      if (lv === 'bronze') ok(/^\d+ (m|km|cm)\/(s|h)$/.test(q.answerText) && !/\d\.\d/.test(q.text), 'bronze whole numbers: ' + q.text);
      // the worked solution ends on the answer, and starts from a formula (or a reading of the graph)
      const last = strip(q.steps[q.steps.length - 1].html);
      ok(last.includes(r.letter ? 'section ' + r.letter : q.answerText), 'last step: ' + last + ' vs ' + q.answerText);
      const first = strip(q.steps.map(x => x.html).join(' | '));
      if (['sp', 'ds', 'tm', 'mn', 'av', 'ga'].includes(q.k)) ok(/formula/.test(first) && /substitute|total distance|read/.test(first), 'steps: formula then substitute: ' + first.slice(0, 160));
      if (['ds', 'tm'].includes(q.k)) ok(q.steps.some(x => /sdt-tri/.test(x.html) && /sdt-want/.test(x.html)), 'triangle: ' + q.k + ' shows the formula triangle');
      if (q.k === 'mn') ok(/÷ 60/.test(first), 'mn: minutes into hours ÷ 60: ' + first.slice(0, 120));
      // graphs: the drawing matches the text, to scale, decorative (the text equivalent is in the question)
      if (q._pts) {
        const G = readGraph(q.html);
        ok(G && G.ok, 'graph: evenly spaced axis labels: ' + q.text);
        ok(G && G.aria, 'graph: aria-hidden');
        ok(G && G.pts.length === q._pts.length && G.pts.every((p, i) => Math.abs(p[0] - val(q._pts[i][0])) < G.tx && Math.abs(p[1] - val(q._pts[i][1])) < G.ty),
          'graph: drawn points match the text: ' + JSON.stringify(G && G.pts) + ' vs ' + JSON.stringify(q._pts.map(p => [val(p[0]), val(p[1])])));
        ok(G && G.letters === q._pts.length - 1, 'graph: one letter per section');
        ok(new RegExp(`Distance \\(${q._du}\\)`).test(q.html) && new RegExp(`Time \\(${q._tu}\\)`).test(q.html), 'graph: labelled axes with units');
        ok(/class="sdt-sr"/.test(q.html), 'graph: text equivalent for screen readers');
        // a worked-solution graph highlights the right section with its run (and rise when it moves)
        if (q.k === 'gs' || q.k === 'gst') ok(q.steps.some(x => /sdt-sec sdt-on/.test(x.html) && /sdt-run/.test(x.html)), 'graph: the solution highlights the section');
      }
      // ── the checker ──
      ok(q.check(q.answerText).correct, 'check: right answer refused: ' + q.answerText);
      if (r.letter) {
        ok(q.check(r.letter.toLowerCase()).correct && q.check('section ' + r.letter).correct, 'check: letter forms');
        ok(!q.check('ABCD'.replace(r.letter, '')[0]).correct, 'check: wrong letter accepted');
        ok(q.check('E').kind === 'parse', 'check: E is not a section');
        continue;
      }
      ok(q.check(txt(r.v)).correct, 'check: a bare number is accepted: ' + txt(r.v));
      ok(q.check(txt(r.v) + r.u).correct, 'check: no space before the unit: ' + txt(r.v) + r.u);
      if (r.u === 'km/h') ok(q.check(txt(r.v) + ' kph').correct && q.check(txt(r.v) + ' kilometres per hour').correct, 'check: km/h spellings');
      if (r.u === 'h' && r.v[1] === 2) ok(q.check(Math.floor(val(r.v)) + ' h 30 min').correct, 'check: 2 h 30 min form');
      const o = OTHER[r.u], same = conv(r.v, r.u, o);
      const w1 = q.check(txt(same) + ' ' + o);
      ok(!w1.correct && w1.kind === 'unit' && /right/.test(w1.feedback), 'check: same amount in another unit gets a unit hint: ' + txt(same) + ' ' + o + ' -> ' + JSON.stringify(w1));
      const wd = q.check(txt(r.v) + ' ' + (r.u.includes('/') ? 'km' : 'km/h'));
      ok(!wd.correct && wd.kind === 'unit', 'check: wrong kind of unit refused: ' + JSON.stringify(wd));
      const w2 = q.check(txt(add(r.v, [1, 1])) + ' ' + r.u);
      ok(!w2.correct && w2.kind === 'wrong' && w2.feedback.length > 10, 'check: wrong number refused with a hint');
      ok(q.check('').kind === 'parse' && q.check('fast').kind === 'parse' && q.check('12 furlongs').kind === 'parse', 'check: unreadable answers are a parse hint');
      // the slips the hints are written for
      if (q.k === 'sp') { const tt = q.t, d = q.d; ok(/time ÷ distance/.test(q.check(txt(div(tt, d)) + ' ' + r.u).feedback) || eq(div(tt, d), r.v), 'hint: sp time ÷ distance'); }
      if (q.k === 'mn' && q.ask === 'd') ok(/into hours|60/.test(q.check(txt(mul(q.s, q.m))).feedback), 'hint: mn minutes used as hours');
      if (q.k === 'cv') { const bad = q.to === 'ms' ? mul(q.kh, Q(18, 5)) : div(q.ms, Q(18, 5)); ok(/3\.6/.test(q.check(txt(bad)).feedback), 'hint: cv × 3.6 the wrong way'); }
      if ((q.k === 'av' || q.k === 'ga') && !eq(q.noStop, r.v)) ok(/stop/.test(q.check(txt(q.noStop)).feedback) || (q.mean && eq(q.mean, q.noStop)), 'hint: av leaves the stop out');
      if (q.k === 'gst') ok(/end time|ends|starts/.test(q.check(txt(q.ss.t1)).feedback) || eq(q.ss.t1, r.v), 'hint: gst end time');
    }
  }
}
// ── 3. every kind of question turns up ──
for (const k of ['bronze:sp', 'silver:ds', 'silver:tm', 'silver:mn', 'silver:cv', 'gold:gs', 'gold:gst', 'gold:gf', 'gold:ga', 'gold:av']) ok(kinds[k] > 20, 'mix: ' + k + ' appears (' + (kinds[k] || 0) + ')');
// ── 4. sheets are rebuilt from their code, versions differ, levels differ ──
for (const lv of LV) {
  const a = L.sheet(SK, { seed: 'K7MQ', level: lv, n: 12 }), b = L.sheet(SK, { seed: 'K7MQ', level: lv, n: 12 });
  ok(JSON.stringify(a.questions.map(q => q.text)) === JSON.stringify(b.questions.map(q => q.text)), 'repro: ' + lv);
  const vs = L.sheets(SK, { seed: 'K7MQ', level: lv, n: 12, v: 4 });
  ok(vs.every((v, i) => i === 0 || v.questions.every((q, j) => q.text !== vs[0].questions[j].text)), 'versions: no question repeats at the same position: ' + lv);
  ok(a.code === 'K7MQ-' + 'BSG'[LV.indexOf(lv)] + '12-A', 'code: ' + a.code);
}
// ── 5. size (tests/worksheets.test.js has the same exception) and privacy ──
const SRC = require('fs').readFileSync(path.join(DIR, 'speed-distance-time.js'), 'utf8');
ok(Buffer.byteLength(SRC) <= 24 * 1024, 'size: speed-distance-time.js is ' + Buffer.byteLength(SRC) + ' bytes (budget 24 KB)');
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'http://', 'https://']) ok(!SRC.includes(bad), 'privacy: uses ' + bad);
// ── 6. the unit reader ──
const R = SK.util.read;
const rd = (s, n, u) => { const r = R(s); return !r.err && eq(r.n, n) && r.u === u; };
ok(rd('12 m/s', Q(12), 'm/s') && rd('12m/s', Q(12), 'm/s') && rd('2.5 hours', Q(5, 2), 'h') && rd('2 h 30 min', Q(5, 2), 'h') && rd('1/3 h', Q(1, 3), 'h') && rd('45 km/h', Q(45), 'km/h') && rd('45 kph', Q(45), 'km/h')
  && rd('speed = 15 km/h', Q(15), 'km/h') && rd('300 km', Q(300), 'km') && rd('40 s', Q(40), 's') && rd('40 seconds', Q(40), 's') && rd('15 minutes', Q(15), 'min') && rd('7', Q(7), ''), 'reader: the forms teachers expect');
ok(R('12 mph').err && R('m/s').err, 'reader: unknown unit and no number are errors');

for (const k in fails) if (fails[k] > 5) console.log('  …', fails[k], 'failures of', k);
console.log(`speed-distance-time: ${pass} passed, ${fail} failed`);
console.log('kinds:', JSON.stringify(kinds));
process.exit(fail ? 1 : 0);
