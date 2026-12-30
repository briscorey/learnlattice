// Light generator: every answer recomputed, every level, the drawings, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question is read here and worked out with this file's own rules
// (angles from the normal, a refraction table of speeds, colours as sets of red, green and blue, the spectrum in
// order, the lens equation with exact fractions), then compared with the generator's answer. Mirror drawings are
// read back: both rays are at the printed angle, and the two-mirror path obeys the law of reflection at each mirror.
// Run: node tests/worksheets-light.test.js
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'light.js'));
const SK = L.skills.light;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg.slice(0, 400));
  return false;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const n = s => +String(s).replace(/,/g, '');

// ── this file's own facts ──
const SPEED = { air: 299.7, water: 225, glass: 200, diamond: 124 }; // thousand km/s
const LIGHT = { white: 'rgb', red: 'r', green: 'g', blue: 'b', yellow: 'rg', cyan: 'gb', magenta: 'rb' };
const NAME = { rgb: 'white', r: 'red', g: 'green', b: 'blue', rg: 'yellow', gb: 'cyan', rb: 'magenta', '': null };
const and = (a, b) => [...a].filter(c => b.includes(c)).join('');
const OWN = ['the Sun', 'a candle flame', 'a phone screen that is on', 'a firefly', 'a torch that is on', 'a star', 'hot lava', 'a flash of lightning'];
const SEE = { 'clear window glass': 'transparent', 'clean water': 'transparent', air: 'transparent', 'cling film': 'transparent', 'the front of a phone screen': 'transparent', 'a clear plastic ruler': 'transparent', 'the lens in a pair of glasses': 'transparent',
  'tracing paper': 'translucent', 'frosted glass': 'translucent', 'a thin white curtain': 'translucent', 'baking paper': 'translucent', 'a paper lantern': 'translucent', 'a milky plastic bottle': 'translucent', 'thin fog': 'translucent',
  'a wooden door': 'opaque', 'thick card': 'opaque', 'aluminium foil': 'opaque', 'a brick wall': 'opaque', 'a metal spoon': 'opaque', 'a school desk': 'opaque', 'a dinner plate': 'opaque' };
const EM = ['radio waves', 'microwaves', 'infrared', 'visible light', 'ultraviolet', 'X-rays', 'gamma rays'];
const USES = [/radio station|roof aerial/, /kitchen oven|satellites/, /remote control|heat camera/, /with our eyes|phone camera/, /sunburn|banknotes/, /broken bones|airport/, /radioactive/];

function readQ(t) {
  let m;
  if ((m = t.match(/^A ray (?:hits a mirror at an angle of incidence|leaves a mirror at an angle of reflection) of (\d+)°\. What is the angle of (?:reflection|incidence)\?$/))) return { k: 'refl', ans: +m[1], draw: +m[1] };
  if ((m = t.match(/^The angle between a ray and the surface of a mirror is (\d+)°\. What is the angle of reflection\?$/))) return { k: 'surf', ans: 90 - m[1], draw: 90 - m[1] };
  if ((m = t.match(/^The angle between the ray going into a mirror and the ray coming out is (\d+)°\. What is the angle of incidence\?$/))) return { k: 'betw', ans: m[1] / 2, draw: m[1] / 2 };
  if ((m = t.match(/^A ray hits a mirror at an angle of incidence of (\d+)°\. What is the angle between the ray going in and the ray coming out\?$/))) return { k: 'betw', ans: 2 * m[1], draw: +m[1] };
  if ((m = t.match(/^Which one is a light source\? A (.+), B (.+), C (.+), D (.+)$/))) { const o = m.slice(1), y = o.filter(x => OWN.includes(x)); ok(y.length === 1 && new Set(o).size === 4, `source: one source, four different: ${t}`); return { k: 'src', word: 'ABCD'[o.indexOf(y[0])], name: y[0] }; }
  if ((m = t.match(/^Is (.+) transparent, translucent or opaque\?$/))) return { k: 'mat', word: SEE[m[1]] };
  if ((m = t.match(/^(\w+) light(?: \((.+) light\))? shines on an? (\w+)(?: filter, then on an? (\w+))? filter\. What colour of light comes out\?$/))) {
    let c = LIGHT[m[1].toLowerCase()]; if (m[2]) ok(m[2] === [...c].map(x => NAME[x]).join(' and '), `mix: ${m[1]} is not ${m[2]}`);
    [m[3], m[4]].filter(Boolean).forEach(f => { c = and(c, LIGHT[f]); }); return { k: 'filt', word: NAME[c] || 'no light', nf: m[4] ? 2 : 1 };
  }
  if ((m = t.match(/^An? (.+) is (\w+) in white light\. You shine only (\w+) light on it(?: \(.+\))?\. What colour does it look\?$/))) {
    if (/red|green|blue|yellow|white|black/.test(m[1])) ok(m[1].includes(m[2]), `object: ${m[1]} is ${m[2]}`);
    return { k: 'obj', word: NAME[and(m[2] === 'black' ? '' : LIGHT[m[2]], LIGHT[m[3]])] || 'black' };
  }
  if ((m = t.match(/^A ray goes from (\w+) into (\w+) and hits the boundary at (\d+)° to the normal\. Which path does it take: A, B or C\? \(A (.+), B (.+), C (.+)\.\)$/))) {
    const way = SPEED[m[2]] < SPEED[m[1]] ? 'bends towards the normal' : 'bends away from the normal';
    ok(Math.sin(m[3] * Math.PI / 180) * SPEED[m[2]] / SPEED[m[1]] < 1, `bend: total internal reflection: ${t}`);
    return { k: 'bend', word: 'ABC'[[m[4], m[5], m[6]].indexOf(way)], way };
  }
  if ((m = t.match(/^Which part of the electromagnetic spectrum can (.+)\?$/))) return { k: 'em', word: EM[USES.findIndex(r => r.test(m[1]))] };
  if ((m = t.match(/^The electromagnetic spectrum is in order\. Which part is missing, between (.+) and (.+)\?$/))) { ok(EM.indexOf(m[2]) - EM.indexOf(m[1]) === 2, `em: ${t}`); return { k: 'em', word: EM[EM.indexOf(m[1]) + 1] }; }
  if ((m = t.match(/^Which part of the electromagnetic spectrum has a wavelength just longer than (.+)\?$/))) return { k: 'em', word: EM[EM.indexOf(m[1]) - 1] };
  if ((m = t.match(/^Which part of the electromagnetic spectrum has a frequency just higher than (.+)\?$/))) return { k: 'em', word: EM[EM.indexOf(m[1]) + 1] };
  if ((m = t.match(/^An object is (\d+) cm tall\. A lens makes an image that is (\d+) cm tall\. What is the magnification\?$/))) return { k: 'mag', ans: m[2] / m[1], pre: '×' };
  if ((m = t.match(/^An object ([\d.]+) cm tall is (\d+) cm from a lens\. The sharp image is (\d+) cm from the lens\. How tall is the image, in cm\?$/))) return { k: 'hgt', ans: m[1] * m[3] / m[2], u: 'cm' };
  if ((m = t.match(/^Two mirrors meet at (\d+)°\. A ray hits the first mirror at an angle of incidence of (\d+)°, then goes to the second mirror\. What is the angle of incidence at the second mirror\?$/))) return { k: 'corn', ans: 90 - (180 - m[1] - (90 - m[2])), w: +m[1], i: +m[2] };
  if ((m = t.match(/^A ray hits a mirror at (\d+)° to the normal\. The ray stays still and the mirror turns by (\d+)°\. How far does the reflected ray turn, in degrees\?$/))) { const i = +m[1], a = +m[2]; return { k: 'turn', ans: (a + (i + a)) - i, draw: i }; } // new normal at a, ray leaves (i + a) beyond it
  if ((m = t.match(/^Light travels 300,000 km every second\. How many seconds does it take to travel ([\d,]+) km\?$/))) return { k: 'time', ans: n(m[1]) / 3e5, u: 's' };
  if ((m = t.match(/^Light travels 300,000 km every second\. How far does it travel in (\d+) seconds, in km\?$/))) return { k: 'time', ans: m[1] * 3e5, u: 'km' };
  if ((m = t.match(/^A convex lens has a focal length of (\d+) cm\. An object is (\d+) cm from the lens\. How far from the lens is the sharp image, in cm\? Use 1\/f = 1\/u \+ 1\/v\.$/))) { const f = +m[1], u = +m[2]; ok(u > f, `thin: a real image: ${t}`); return { k: 'thin', ans: f * u / (u - f), u: 'cm' }; }
  throw new Error('unknown question ' + t);
}
// the rays drawn, as [x1, y1, x2, y2]
const rays = h => [...h.matchAll(/<path class="wlt-ray [^"]*" d="M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)"\/>/g)].map(m => m.slice(1).map(Number));
const ang = (r, from) => { const [x1, y1, x2, y2] = from ? [r[2], r[3], r[0], r[1]] : r; return Math.atan2(x2 - x1, y1 - y2) * 180 / Math.PI; }; // clockwise from straight up

const KINDS = { bronze: ['refl', 'src', 'mat', 'filt', 'mag'], silver: ['surf', 'betw', 'bend', 'obj', 'em', 'hgt'], gold: ['corn', 'turn', 'filt', 'time', 'thin', 'hgt'] };
const stats = {};
for (const level of L.LEVELS) {
  const st = stats[level] = {};
  for (let s = 0; s < 120; s++) for (const ver of ['A', 'B']) {
    const sh = L.sheet(SK, { seed: L.newCode(), level, n: 30, ver });
    ok(sh.questions.length === 30 && new Set(sh.questions.map(q => q.text)).size === 30, `duplicate: ${sh.code} repeats a question`);
    for (const q of sh.questions) {
      const tag = `${level} ${sh.code} Q${q.num} ${q.text} -> ${q.answerText}`;
      let P; try { P = readQ(q.text.replace(/\s+/g, ' ')); } catch (e) { ok(false, `parse: ${e.message}`); continue; }
      st[P.k] = (st[P.k] || 0) + 1;
      ok(KINDS[level].includes(P.k), `level: ${P.k} on ${level}: ${tag}`);
      ok(!/NaN|undefined|Infinity|null/.test(q.text + q.answerText + q.html + q.steps.map(L.stepHtml).join('')), `value: ${tag}`);
      ok(strip(q.answerHtml) === q.answerText, `html: ${tag}`);
      const S = q.steps.map(x => strip(L.stepHtml(x)));
      ok(S.length > 1 && S[S.length - 1] === q.answerText, `steps: the last line ${S[S.length - 1]}: ${tag}`);
      for (const x of S) { const m = x.match(/([\d.,]+)[° a-z]* ([+−×÷]) ([\d.,]+)[° a-z]* = ([\d.,]+)/); if (m && !/\d\/\d|° − .*° − /.test(x)) { const a = n(m[1]), b = n(m[3]), c = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]]; ok(Math.abs(c - n(m[4])) < 1e-6, `steps: ${m[0]} is wrong: ${tag}`); } }
      if (P.word !== undefined) {
        const w = P.word, want = P.k === 'src' ? `${w} (${P.name})` : P.k === 'bend' ? `${w} (${P.way.replace('bends ', '')})` : w;
        ok(w && q.answerText === want, `value: computed ${want}: ${tag}`);
        for (const a of [w, w.toUpperCase(), ' ' + w + '. ', q.answerText]) { const r = q.check(a); ok(r.correct, `accept: "${a}" (${r.feedback}): ${tag}`); }
        for (const a of ['purple', 'A', 'B', 'C', 'D', 'opaque', 'white', 'infrared']) if (a.toLowerCase() !== w.toLowerCase()) { const r = q.check(a); ok(!r.correct && r.feedback.length > 20, `reject: "${a}": ${tag}`); }
        ok(q.check('12').kind === 'parse', `reject: a number: ${tag}`);
        if (w === 'black' || w === 'no light') ok(q.check('black').correct, `accept: black: ${tag}`);
        if (w === 'ultraviolet') ok(q.check('UV').correct, 'accept: UV'); if (w === 'X-rays') ok(q.check('xrays').correct && q.check('X-ray').correct, 'accept: xrays');
        if (w === 'gamma rays') ok(q.check('gamma').correct, 'accept: gamma'); if (w === 'microwaves') ok(q.check('microwave').correct, 'accept: microwave');
      } else {
        const v = +P.ans.toFixed(6), txt = P.pre ? P.pre + v : P.u ? String(v).replace(/\B(?=(\d{3})+$)/g, ',') + ' ' + P.u : v + '°';
        ok(q.answerText === (v < 1000 ? txt.replace(/,/g, '') : txt), `value: computed ${txt}: ${tag}`);
        ok(v > 0 && (P.u || P.pre || v < 180), `value: sensible: ${tag}`);
        for (const a of [String(v), q.answerText, ' ' + v + ' ']) { const r = q.check(a); ok(r.correct, `accept: "${a}" (${r.feedback}): ${tag}`); }
        for (const a of [v * 2 + 1, v + 1, v / 3]) { const r = q.check(String(+a.toFixed(4))); ok(!r.correct && r.feedback.length > 20, `reject: ${a}: ${tag}`); }
        ok(!q.check(v + ' kg').correct && !q.check('').correct && !q.check('mirror').correct, `reject: wrong unit, empty, word: ${tag}`);
      }
      // the drawings
      const R = rays(q.html);
      if (P.draw != null) {
        ok(R.length === 2 && Math.abs(ang(R[0], 1) + P.draw) < 0.6 && Math.abs(ang(R[1]) - P.draw) < 0.6, `svg: rays at ${R.map((r, i) => ang(r, !i).toFixed(1))}, not ±${P.draw}: ${tag}`);
      }
      if (P.k === 'corn') { // law of reflection at both mirrors, and the second hit is on the second mirror
        ok(R.length === 3 && P.ans >= 18 && P.ans <= 68, `svg: ${tag}`);
        const d = R.map(r => { const l = Math.hypot(r[2] - r[0], r[3] - r[1]); return [(r[2] - r[0]) / l, (r[3] - r[1]) / l]; });
        const a = P.w * Math.PI / 180, n2 = [Math.sin(a), Math.cos(a)], inc = (v, m) => Math.acos(Math.abs(v[0] * m[0] + v[1] * m[1])) * 180 / Math.PI;
        ok(Math.abs(inc(d[0], [0, 1]) - P.i) < 0.7 && Math.abs(inc(d[1], [0, 1]) - P.i) < 0.7, `svg: mirror 1: ${tag}`);
        ok(Math.abs(inc(d[1], n2) - P.ans) < 0.8 && Math.abs(inc(d[2], n2) - P.ans) < 0.8, `svg: mirror 2 at ${inc(d[1], n2).toFixed(1)} and ${inc(d[2], n2).toFixed(1)}: ${tag}`);
      }
      if (P.k === 'bend') { // the printed letters sit in the order the text gives
        const T = [...q.html.matchAll(/<text class="wlt-t wlt-to" x="([\d.]+)" y="[\d.]+">([ABC])</g)].map(m => [+m[1], m[2]]).sort((x, y) => x[0] - y[0]);
        const order = q.text.match(/\(A (.+), B (.+), C (.+)\.\)/).slice(1), near = order.findIndex(x => /towards/.test(x));
        ok(T.length === 3 && T[0][1] === 'ABC'[near] && T[1][1] === 'B', `svg: letters ${T.map(x => x[1])}: ${tag}`);
      }
    }
  }
  ok(KINDS[level].every(k => (st[k] || 0) / 7200 > 0.05), `mix: ${level} ${JSON.stringify(st)}`);
}

// ── reproducible sheets, versions differ ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], k = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n: k, v: 4 }), b = L.sheets(SK, { seed, level, n: k, v: 4 }), flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level}`);
  for (let v = 1; v < 4; v++) ok(!a[v].questions.some((q, i) => q.text === a[0].questions[i].text), `versions: ${a[v].ver} repeats A ${seed}`);
  const c = L.parseCode(a[2].code); ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: ${a[2].code}`);
}

// ── the smallest pool: silver topic 6 has 31 questions, and these codes used to repeat one on a 30-question sheet ──
for (const code of ['39H7Y-S30-D-6', 'V478E-S30-D-6', 'RYFVP-S30-D-6', '3JVT5-S30-C-6', '8PMPX-S30-D-6']) {
  const c = L.parseCode(code), x = c && L.sheet(SK, c); ok(x && x.code === code && new Set(x.questions.map(q => q.text)).size === 30, `pool: ${code} repeats a question`);
}

// ── topic sheets: only the chosen topics, no question twice, the code and the link rebuild the sheet ──
const TOPIC = { src: 1, mat: 1, refl: 2, surf: 2, betw: 2, corn: 2, turn: 2, bend: 3, mag: 4, hgt: 4, thin: 4, filt: 5, obj: 5, em: 6, time: 6 };
const HAS = { bronze: '1245', silver: '23456', gold: '2456' };
const fm = require('fs').readFileSync(path.join(__dirname, '../content/worksheets/science/physics/light.md'), 'utf8').match(/^topics: (\[.*\])$/m);
ok(fm && fm[1] === JSON.stringify(SK.topics.map(t => t.name)).replace(/","/g, '", "'), 'topics: the page lists the same names in the same order');
for (const level of L.LEVELS) {
  for (const m of [...HAS[level], '24', '45', HAS[level].slice(1)]) {
    const used = new Set();
    for (let s = 0; s < 40; s++) {
    const seed = L.newCode(), k = s % 2 ? 30 : 12, x = L.sheets(SK, { seed, level, n: k, v: 4, mix: m });
    x.forEach(sh => {
      sh.questions.forEach(q => { const r = readQ(strip(q.text)) || readQ(q.text); ok(r && m.includes(TOPIC[r.k]), `topic: ${level} ${m} has ${q.text}`); if (r) used.add(TOPIC[r.k]); });
      ok(new Set(sh.questions.map(q => q.text)).size === k, `topic: ${level} ${m} n=${k} repeats a question`);
      ok(sh.mix === m && sh.code.endsWith('-' + m) && sh.line, `topic: ${level} ${m} code ${sh.code}`);
      const c = L.parseCode(sh.code); ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === sh.questions.map(q => q.text).join(), `topic: code ${sh.code}`);
    });
    }
    ok(used.size === m.length, `topic: ${level} ${m} uses every chosen topic`);
  }
  const full = L.sheet(SK, { seed: 'K7QM4', level, n: 12 });
  ['', HAS[level], '123456', level === 'bronze' ? '3' : '1'].forEach(m => ok(L.sheet(SK, { seed: 'K7QM4', level, n: 12, mix: m }).code === full.code, `topic: ${level} "${m}" is the full sheet`));
}

// ── the page's worked examples and named slips ──
const mk = z => SK.make(z), hint = (q, a, re) => { const r = q.check(a); ok(!r.correct && re.test(r.feedback), `example: ${q.text} "${a}" got: ${r.feedback}`); };
const ex = (z, a) => { const q = mk(z); ok(q && q.answerText === a, `example: ${q && q.text} ${q && q.answerText}, want ${a}`); return q; };
hint(ex({ k: 'refl', i: 35 }, '35°'), '70', /between the two rays/); hint(mk({ k: 'refl', i: 35 }), '55', /from the normal/);
ex({ k: 'mag', h: 3, m: 4 }, '×4'); hint(ex({ k: 'surf', s: 35 }, '55°'), '35', /angle to the mirror/);
ex({ k: 'bend', a: 'air', b: 'glass', i: 45, o: 'tsw' }, 'A (towards the normal)');
hint(ex({ k: 'obj', c: 'red', n: 'tomato', l: 'green' }, 'black'), 'brown', /which colours are in the light/);
ex({ k: 'filt', l: 'white', f: ['yellow', 'cyan'] }, 'green'); ex({ k: 'corn', w: 110, i: 50 }, '60°');
hint(ex({ k: 'thin', f: 6, u: 10, v: 15 }, '15 cm'), '3.75', /added/); hint(ex({ k: 'turn', i: 30, t: 12 }, '24°'), '12', /Double it/);
ok(SK.util.THIN.length > 60 && SK.util.THIN.every(([f, u, v]) => f * (u + v) === u * v), 'thin: 1/f = 1/u + 1/v for every triple');

console.log(`${pass}/${pass + fail} checks passed`, JSON.stringify(stats));
process.exit(fail ? 1 : 0);
