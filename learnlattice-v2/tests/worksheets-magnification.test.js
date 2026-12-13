// Magnification generator: every answer recomputed, every level, the drawings, the worked steps, the answer checker.
// Verified INDEPENDENTLY of the skill: the printed question ("A drawing of an ant is 80 mm long. The real ant is
// 4 mm long. …", "The image of a cheek cell is 24 mm long. The magnification is ×400. …", "Convert 0.25 mm to µm.",
// the ruler and scale-bar questions) is read here, every length is turned into an exact number of nanometres with
// BigInt, the answer is worked out here (M = I ÷ A, A = I ÷ M, I = A × M) and printed with this file's own formatter,
// then compared with the generator's answer. The ruler drawings are read back: the specimen and the scale bar are
// as long as the question says, the ruler is long enough. Real sizes must be realistic for the specimen.
// Run: node tests/worksheets-magnification.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'magnification.js'));
const SK = L.skills.magnification;

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }

// ── exact arithmetic: rationals of BigInt ──
const NMPER = { mm: 1000000n, 'µm': 1000n, nm: 1n };
const bg = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
const R = (n, d = 1n) => { const g = bg(n, d) || 1n; return [n / g, d / g]; };
const rdiv = (a, b) => R(a[0] * b[1], a[1] * b[0]), rmul = (a, b) => R(a[0] * b[0], a[1] * b[1]);
const isInt = a => a[1] === 1n;
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function num(s) { // "1,500", "0.25", "4 × 10⁵" -> rational
  s = s.replace(/,/g, '');
  let m = s.match(/^([\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
  let p = 0n;
  if (m) { s = m[1]; const e = m[2].split('').map(c => c === '⁻' ? '-' : SUPS.indexOf(c)).join(''); p = BigInt(e); }
  if (!/^\d+(\.\d+)?$/.test(s)) throw new Error('number ' + s);
  const [w, f = ''] = s.split('.');
  let r = R(BigInt(w + f), 10n ** BigInt(f.length));
  return p >= 0n ? rmul(r, [10n ** p, 1n]) : rdiv(r, [10n ** -p, 1n]);
}
const len = (s, u) => rmul(num(s), [NMPER[u], 1n]); // in nm
function decStr(r) { // exact decimal of a rational whose denominator is 2^a 5^b
  let [n, d] = r, k = 0;
  while (d !== 1n) { if (k > 40) throw new Error('not a finite decimal'); n *= 10n; k++; const g = bg(n, d); n /= g; d /= g; }
  let s = n.toString().padStart(k + 1, '0'), w = s.slice(0, s.length - k), f = s.slice(s.length - k).replace(/0+$/, '');
  if (w.length > 4) w = w.replace(/\B(?=(\d{3})+$)/g, ',');
  return w + (f ? '.' + f : '');
}
function sfStr(r) { // standard form, the mantissa exact
  let e = 0, x = r;
  while (x[0] >= 10n * x[1]) { x = rdiv(x, [10n, 1n]); e++; }
  while (x[0] < x[1]) { x = rmul(x, [10n, 1n]); e--; }
  return decStr(x) + ' × 10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(c => SUPS[+c]).join('');
}
const fval = r => Number(r[0]) / Number(r[1]);
const bigOK = r => fval(r) >= 1e5 || fval(r) < 1e-3;
const fmtM = m => '×' + decStr(m) + (fval(m) >= 1e5 ? ' (' + sfStr(m) + ')' : '');
const fmtL = (nmR, u) => { const v = rdiv(nmR, [NMPER[u], 1n]); return decStr(v) + ' ' + u + (bigOK(v) ? ' (' + sfStr(v) + ' ' + u + ')' : ''); };

// realistic real sizes (nm): textbook values, wider than the generator's own ranges
const REAL = { 'red blood cell': [6000, 9000], 'cheek cell': [40000, 80000], 'onion epidermis cell': [150000, 400000], chloroplast: [2000, 10000],
  bacterium: [500, 5000], mitochondrion: [500, 2000], virus: [20, 300], ribosome: [15, 35],
  flea: [1e6, 4e6], ant: [2e6, 1e7], aphid: [1e6, 4e6], ladybird: [3e6, 1e7], 'water flea': [5e5, 5e6] };
const real = (name, a, tag) => { const r = REAL[name]; ok(r && fval(a) >= r[0] && fval(a) <= r[1], `real: ${name} of ${fval(a)} nm is not realistic: ${tag}`); };

// read a printed question: {kind, ans (rational), at 'M'|'L', u, I (nm), plus drawing data}
const U = '(mm|µm|nm)', Nn = '([\\d.,]+)', Mx = '([\\d,]+(?:\\.\\d+)? × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+|[\\d,]+)';
function readQ(t) {
  let m;
  if ((m = t.match(new RegExp(`^A drawing of an? (.+) is ${Nn} mm long\\. The real \\1 is ${Nn} mm long\\. What is the magnification of the drawing\\?$`)))) {
    const I = len(m[2], 'mm'), A = len(m[3], 'mm'); real(m[1], A, t);
    return { kind: 'mag', at: 'M', ans: rdiv(I, A), I, A };
  }
  if ((m = t.match(/^A student looks at an? (.+) with a ×(\d+) eyepiece lens and a ×(\d+) objective lens\. What is the total magnification\?$/)))
    return { kind: 'tot', at: 'M', ans: R(BigInt(m[2]) * BigInt(m[3])), e: +m[2], o: +m[3], name: m[1] };
  if ((m = t.match(/^A microscope gives a total magnification of ×([\d,]+)\. The eyepiece lens is ×(\d+)\. What is the magnification of the objective lens\?$/)))
    return { kind: 'obj', at: 'M', ans: rdiv(num(m[1]), num(m[2])), e: +m[2], o: fval(rdiv(num(m[1]), num(m[2]))) };
  if ((m = t.match(new RegExp(`^An? (.+) is ${Nn} ${U} long\\. It is magnified ×([\\d,]+)\\. How long is the image, in mm\\?$`)))) {
    const A = len(m[2], m[3]); real(m[1], A, t);
    return { kind: 'img', at: 'L', u: 'mm', ans: rmul(A, num(m[4])), conv: m[3] !== 'mm' };
  }
  if ((m = t.match(new RegExp(`^(?:The image of an? (.+) is ${Nn} mm long\\. The magnification is ×${Mx}\\. What is the actual length of the \\1, in ${U}\\?|In an electron micrograph, an? (.+) is ${Nn} mm long\\. The magnification is ×${Mx}\\. What is its actual length, in ${U}\\?)$`)))) {
    const name = m[1] || m[5], I = len(m[2] || m[6], 'mm'), M = num(m[3] || m[7]), A = rdiv(I, M); real(name, A, t);
    return { kind: m[1] ? 'act' : 'ema', at: 'L', u: m[4] || m[8], ans: A, I, sf: /10/.test(m[3] || m[7]) };
  }
  if ((m = t.match(new RegExp(`^An? (.+) is viewed with a ×(\\d+) eyepiece and a ×(\\d+) objective lens\\. Its image is ${Nn} mm long\\. What is its actual length, in ${U}\\?$`)))) {
    const I = len(m[4], 'mm'), M = R(BigInt(m[2]) * BigInt(m[3])), A = rdiv(I, M); real(m[1], A, t);
    return { kind: 'tota', at: 'L', u: m[5], ans: A, I, e: +m[2], o: +m[3] };
  }
  if ((m = t.match(new RegExp(`^(?:The image of an? (.+) is ${Nn} mm long and|An electron micrograph shows an? (.+)\\. The image is ${Nn} mm long and) the real (.+) is ${Nn} ${U} long\\. What is the magnification\\?$`)))) {
    const name = m[1] || m[3], I = len(m[2] || m[4], 'mm'), A = len(m[6], m[7]); real(name, A, t);
    if (m[5] !== name) throw new Error('names differ');
    return { kind: m[1] ? 'magx' : 'emm', at: 'M', ans: rdiv(I, A), I, A };
  }
  if ((m = t.match(new RegExp(`^Convert ${Nn} ${U} to ${U}\\.$`))))
    return { kind: 'conv', at: 'L', u: m[3], ans: len(m[1], m[2]), from: m[2] };
  if ((m = t.match(/^Use the ruler to measure the drawing of the (.+)\. \(The drawing is (\d+) mm long\.\) (?:The drawing is magnified ×([\d,]+)\. What is the actual length of the \1, in (µm|nm)\?|The real \1 is ([\d.,]+) (µm|nm) long\. What is the magnification of the drawing\?)$/))) {
    const I = len(m[2], 'mm');
    if (m[3]) { const A = rdiv(I, num(m[3])); real(m[1], A, t); return { kind: 'measA', at: 'L', u: m[4], ans: A, Lmm: +m[2], name: m[1] }; }
    const A = len(m[5], m[6]); real(m[1], A, t);
    return { kind: 'measM', at: 'M', ans: rdiv(I, A), Lmm: +m[2], name: m[1] };
  }
  if ((m = t.match(new RegExp(`^Use the ruler to measure the (.+) and the scale bar\\. The scale bar represents ${Nn} ${U}\\. \\(The drawing is (\\d+) mm long and the scale bar is (\\d+) mm long\\.\\) (?:What is the actual length of the \\1, in ${U}\\?|What is the magnification\\?)$`)))) {
    const S = len(m[2], m[3]), I = len(m[4], 'mm'), B = len(m[5], 'mm'), M = rdiv(B, S), A = rdiv(I, M); real(m[1], A, t);
    return m[6] ? { kind: 'barA', at: 'L', u: m[6], ans: A, Lmm: +m[4], Bmm: +m[5], lab: m[2] + ' ' + m[3], M } : { kind: 'barM', at: 'M', ans: M, Lmm: +m[4], Bmm: +m[5], lab: m[2] + ' ' + m[3], M };
  }
  throw new Error('unknown question ' + t);
}

// read a ruler drawing back: the specimen's two guide lines, the scale bar, the ruler's ticks and numbers
function readSvg(h) {
  const g = h.match(/<path class="wmg-gd" d="M([\d.]+) [\d.]+V[\d.]+M([\d.]+) [\d.]+V[\d.]+"\/>/);
  const bar = h.match(/<rect class="wmg-bar" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/), bl = h.match(/<text class="wmg-bl"[^>]*>([^<]+)</);
  const ticks = [...h.matchAll(/<path class="wmg-tk" d="M([\d.]+) /g)].map(x => +x[1]);
  const nums = [...h.matchAll(/<text class="wmg-rn" x="([\d.]+)"[^>]*>(\d+)</g)].map(x => [+x[1], +x[2]]);
  return { x0: g && +g[1], x1: g && +g[2], bar: bar && [+bar[1], +bar[2]], bl: bl && bl[1], ticks, nums };
}

// ── 1. every answer, every level, many seeds ──
const SEEDS = 120, NQ = 30, stats = {};
const LEVEL_KINDS = { bronze: ['mag', 'tot'], silver: ['img', 'act', 'magx', 'conv', 'measA', 'measM', 'obj'], gold: ['conv', 'emm', 'ema', 'barA', 'barM', 'tota'] };
for (const level of L.LEVELS) {
  const st = stats[level] = { n: 0, kinds: {}, svg: 0 };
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
        ok(LEVEL_KINDS[level].includes(P.kind), `level: ${P.kind} on ${level}: ${tag}`);
        ok(!/NaN|undefined|Infinity|null/.test(q.text + q.answerText + q.html + q.steps.map(L.stepHtml).join('')) && !/−0|-0\b/.test(q.text + q.answerText + q.steps.map(x => strip(L.stepHtml(x))).join('')), `value: NaN/undefined/null/-0: ${tag}`);
        // the answer
        const want = P.at === 'M' ? fmtM(P.ans) : fmtL(P.ans, P.u);
        ok(q.answerText === want, `value: printed ${q.answerText}, computed ${want}: ${tag}`);
        ok(strip(q.answerHtml) === q.answerText, `html: answer html differs: ${tag}`);
        if (P.at === 'M') ok(isInt(P.ans) && P.ans[0] >= 2n, `value: the magnification is a whole number above 1: ${tag}`);
        else {
          const v = rdiv(P.ans, [NMPER[P.u], 1n]);
          ok(decStr(v).replace(/[.,]/g, '').replace(/^0+/, '').replace(/0+$/, '').length <= 4, `value: the answer has at most 4 significant figures: ${tag}`);
        }
        if (P.I) ok(fval(P.I) >= 4e6 && fval(P.I) <= 150e6, `value: the image is 4 to 150 mm: ${tag}`);
        if (P.kind === 'tot' || P.kind === 'obj' || P.kind === 'tota') ok([5, 10, 15].includes(P.e) && [4, 10, 40, 100].includes(P.o), `value: a real eyepiece and objective: ${tag}`);
        if (P.kind === 'tot' && REAL[P.name][0] >= 5e5) ok(P.o <= 10, `value: a whole insect under low power: ${tag}`);
        if (P.kind === 'conv') ok(P.from !== P.u && (level === 'gold') === (P.u === 'nm' || P.from === 'nm'), `level: mm ↔ µm on silver, nm on gold: ${tag}`);
        if (level === 'bronze' && P.kind === 'mag') ok(true, '');
        // the drawing
        if (/^meas|^bar/.test(P.kind)) {
          st.svg++;
          const D = readSvg(q.html);
          ok(D.x0 != null && Math.abs((D.x1 - D.x0) / 4 - P.Lmm) < 1e-9, `svg: the drawing is ${(D.x1 - D.x0) / 4} mm, not ${P.Lmm}: ${tag}`);
          const zero = D.nums.find(x => x[1] === 0), ten = D.nums.find(x => x[1] === 10);
          ok(zero && ten && zero[0] === D.x0 && ten[0] - zero[0] === 40, `svg: the ruler's 0 is not under the drawing's end, or 10 mm is not 40 px: ${tag}`);
          ok(D.ticks.length - 1 >= Math.max(P.Lmm, P.Bmm || 0) + 4 && D.ticks.every((x, i) => !i || x - D.ticks[i - 1] === 4), `svg: the ruler is too short or its mm ticks uneven: ${tag}`);
          if (P.kind.startsWith('bar')) {
            ok(D.bar && D.bar[0] === D.x0 && D.bar[1] / 4 === P.Bmm, `svg: the scale bar is not ${P.Bmm} mm from 0: ${tag}`);
            ok(D.bl === P.lab, `svg: the scale bar label ${D.bl} is not ${P.lab}: ${tag}`);
            ok(P.Lmm !== P.Bmm, `value: drawing and scale bar the same length: ${tag}`);
          } else ok(!D.bar, `svg: a scale bar on a measuring question: ${tag}`);
          ok(!q.html.replace(/<span class="wmg-sr">.*?<\/span>/, '').includes(`is ${P.Lmm} mm long`), `sheet: the measurement is printed on the visible sheet: ${tag}`);
        }
        if (P.kind === 'tot' || P.kind === 'obj') ok(/<svg class="wmg-sc"/.test(q.html) && q.html.includes('eyepiece ×' + P.e) && (P.kind === 'obj' ? q.html.includes('objective ?') : q.html.includes('objective ×' + P.o)), `svg: the microscope's lens tags: ${tag}`);
        // worked steps
        const S = q.steps.map(x => strip(L.stepHtml(x)));
        const all = q.steps.map(x => L.stepHtml(x)).join(' ');
        ok(S[S.length - 1].includes(P.at === 'M' ? fmtM(P.ans) : fmtL(P.ans, P.u)), `steps: the last line (${S[S.length - 1]}) is not the answer: ${tag}`);
        const conv = S.findIndex(x => x.startsWith('convert')), form = all.indexOf('class="wmg-tri"');
        if (!['mag', 'tot', 'obj', 'conv'].includes(P.kind)) {
          ok(form > 0, `steps: no I-A-M triangle: ${tag}`);
          if (P.kind !== 'img' || P.conv) ok(conv >= 0 && all.indexOf('class="wmg-lad"') < form, `steps: the units are not converted before the formula: ${tag}`);
        }
        for (const x of S) { // every "a unit ÷ b (unit) = c unit" and "a × b = c" line is right
          let mm;
          if ((mm = x.match(/([\d.,]+) (mm|µm|nm) ([×÷]) ([\d.,]+)(?: (mm|µm|nm))? = ([\d.,]+)(?: (mm|µm|nm))?/))) {
            const a = num(mm[1]), b = num(mm[4]), c = num(mm[6]), r = mm[3] === '×' ? rmul(a, b) : rdiv(a, b);
            ok(r[0] === c[0] && r[1] === c[1], `steps: ${mm[0]} is wrong: ${tag}`);
          }
        }
        // accepted answers
        const forms = [q.answerText, ' ' + q.answerText + ' '];
        if (P.at === 'M') {
          const d = decStr(P.ans).replace(/,/g, '');
          forms.push(d, 'x' + d, 'x ' + d, d + 'x', '× ' + decStr(P.ans));
          if (fval(P.ans) >= 1e5) forms.push(sfStr(P.ans), sfStr(P.ans).replace(' × 10', 'x10^').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/, c => c.split('').map(y => SUPS.indexOf(y)).join('')));
        } else {
          const d = decStr(rdiv(P.ans, [NMPER[P.u], 1n])), alt = P.u === 'µm' ? ['um', 'μm', 'micrometres', 'microns'] : P.u === 'mm' ? ['millimetres'] : ['nanometres'];
          forms.push(d + ' ' + P.u, d.replace(/,/g, '') + P.u, ...alt.map(a => d + ' ' + a));
        }
        for (const a of forms) { const r = q.check(a); ok(r.correct, `accept: "${a}" rejected (${r.feedback}): ${tag}`); }
        // wrong, and the hints
        if (P.at === 'L') {
          const d = decStr(rdiv(P.ans, [NMPER[P.u], 1n])).replace(/,/g, '');
          let r = q.check(d); ok(!r.correct && r.kind === 'unit', `unit: a bare number is not asked for its unit: ${tag}`);
          const other = P.u === 'mm' ? 'µm' : 'mm';
          r = q.check(decStr(rdiv(P.ans, [NMPER[other], 1n])).replace(/,/g, '') + ' ' + other); ok(!r.correct && r.kind === 'form', `form: the right length in ${other} not flagged: ${tag}`);
          r = q.check(decStr(rmul(rdiv(P.ans, [NMPER[P.u], 1n]), [1000n, 1n])).replace(/,/g, '') + ' ' + P.u); ok(!r.correct && /1000/.test(r.feedback), `hint: × 1000 slip not about units: ${tag}`);
          r = q.check(decStr(rmul(rdiv(P.ans, [NMPER[P.u], 1n]), [3n, 1n])).replace(/,/g, '') + ' ' + P.u); ok(!r.correct && r.kind === 'wrong' && r.feedback.length > 20, `reject: three times the answer: ${tag}`);
        } else {
          let r = q.check(decStr(rmul(P.ans, [1000n, 1n])).replace(/,/g, '')); ok(!r.correct && /units|1000|scale bar/.test(r.feedback), `hint: × 1000 slip: ${tag}`);
          r = q.check(decStr(P.ans).replace(/,/g, '') + ' mm'); ok(!r.correct && r.kind === 'form', `form: a magnification with a unit: ${tag}`);
          r = q.check(decStr(rmul(P.ans, [3n, 1n])).replace(/,/g, '')); ok(!r.correct && r.kind === 'wrong', `reject: three times the answer: ${tag}`);
          if (P.kind === 'tot') { r = q.check(String(P.e + P.o)); ok(!r.correct && /do not add/.test(r.feedback) || P.e + P.o === P.e * P.o, `hint: adding the lenses: ${tag}`); }
          if (['mag', 'magx', 'emm', 'measM'].includes(P.kind)) { r = q.check((1 / fval(P.ans)).toPrecision(3)); ok(!r.correct && /Upside down/.test(r.feedback), `hint: actual ÷ image: ${tag}`); }
        }
      }
    }
  }
}
const pk = (l, k) => (stats[l].kinds[k] || 0) / stats[l].n;
ok(pk('bronze', 'mag') > 0.4 && pk('bronze', 'tot') > 0.25, `mix: bronze ${JSON.stringify(stats.bronze.kinds)}`);
ok(LEVEL_KINDS.silver.every(k => pk('silver', k) > 0.03), `mix: silver ${JSON.stringify(stats.silver.kinds)}`);
ok(LEVEL_KINDS.gold.every(k => pk('gold', k) > 0.05), `mix: gold ${JSON.stringify(stats.gold.kinds)}`);

// ── 2. reproducible sheets, versions differ, codes round-trip ──
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '|' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const sm = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(sm === 0, `versions: version ${a[v].ver} repeats version A at the same position (${sm} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[2].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[2].questions.map(q => q.text).join(), `code: sheet from code ${a[2].code} differs`);
}

// ── 3. the page's worked examples and named slips ──
const mk = z => SK.make(Object.assign({}, z));
let q, r;
const hint = (qq, a, re, msg) => { r = qq.check(a); ok(!r.correct && re.test(r.feedback), `example: ${qq.text} "${a}" ${msg} (got: ${r.feedback})`); };
const steps = qq => qq.steps.map(x => strip(L.stepHtml(x))).join(' | ');
q = mk({ k: 'mag', s: 'ant', a: 4e6, m: 20 });
ok(q.text === 'A drawing of an ant is 80 mm long. The real ant is 4 mm long. What is the magnification of the drawing?' && q.answerText === '×20', 'example: ant 80 mm ÷ 4 mm = ×20');
hint(q, '0.05', /Upside down/, 'actual ÷ image');
q = mk({ k: 'tot', s: 'onion', e: 10, o: 40 });
ok(q.answerText === '×400', 'example: ×10 × ×40 = ×400'); hint(q, '50', /do not add/, 'added');
q = mk({ k: 'act', s: 'cheek', a: 6e4, m: 400 });
ok(q.text === 'The image of a cheek cell is 24 mm long. The magnification is ×400. What is the actual length of the cheek cell, in µm?' && q.answerText === '60 µm', 'example: 24 mm at ×400 is 60 µm');
ok(/24 mm × 1000 = 24,000 µm/.test(steps(q)) && /24,000 µm ÷ 400 = 60 µm/.test(steps(q)), 'example: the cheek cell steps convert first (' + steps(q) + ')');
hint(q, '0.06 mm', /asks for µm/, 'mm'); hint(q, '60', /add the unit/, 'no unit'); hint(q, '0.06 um', /1000/, 'not converted');
for (const a of ['60 um', '60µm', '60 μm', '60 micrometres', '60 microns']) ok(q.check(a).correct, `example: 60 µm accepts "${a}"`);
q = mk({ k: 'img', s: 'onion', a: 25e4, m: 100 });
ok(q.text === 'An onion epidermis cell is 250 µm long. It is magnified ×100. How long is the image, in mm?' && q.answerText === '25 mm', 'example: onion 250 µm × 100 = 25 mm');
ok(/250 µm ÷ 1000 = 0.25 mm/.test(steps(q)), 'example: onion converts 250 µm to 0.25 mm');
q = mk({ k: 'magx', s: 'rbc', a: 7500, m: 2000 });
ok(q.text === 'The image of a red blood cell is 15 mm long and the real red blood cell is 7.5 µm long. What is the magnification?' && q.answerText === '×2000', 'example: red blood cell 15 mm, 7.5 µm, ×2000 (got ' + q.text + ' ' + q.answerText + ')');
hint(q, '2', /units/, 'mm ÷ µm');
q = mk({ k: 'emm', s: 'virus', a: 100, m: 25e4 });
ok(q.text === 'An electron micrograph shows a virus. The image is 25 mm long and the real virus is 100 nm long. What is the magnification?' && q.answerText === '×250,000 (2.5 × 10⁵)', 'example: virus ×250,000');
for (const a of ['250000', 'x250,000', '2.5 x 10^5', '2.5×10⁵', '×2.5 × 10^5', '2.5e5']) ok(q.check(a).correct, `example: ×250,000 accepts "${a}"`);
q = mk({ k: 'ema', s: 'mito', a: 1000, m: 2e4, sf: 0 });
ok(q.answerText === '1 µm' && /20 mm/.test(q.text), 'example: mitochondrion 20 mm at ×20,000 is 1 µm');
q = mk({ k: 'conv', v: 'mm', to: 'µm', n: 25e4 }); ok(q.text === 'Convert 0.25 mm to µm.' && q.answerText === '250 µm', 'example: 0.25 mm = 250 µm');
hint(q, '0.00025 µm', /direction/, 'wrong way');
q = mk({ k: 'conv', v: 'mm', to: 'nm', n: 5e4 }); ok(q.answerText === '50,000 nm', 'example: 0.05 mm = 50,000 nm (got ' + q.answerText + ')');
q = mk({ k: 'conv', v: 'µm', to: 'nm', n: 100 }); ok(q.text === 'Convert 0.1 µm to nm.' && q.answerText === '100 nm', 'example: 0.1 µm = 100 nm');
q = mk({ k: 'bar', s: 'rbc', S: 5000, B: 20, a: 7500, t: 1 });
ok(/scale bar represents 5 µm/.test(q.text) && /drawing is 30 mm long and the scale bar is 20 mm long/.test(q.text) && q.answerText === '7.5 µm', 'example: scale bar 20 mm = 5 µm, cell 30 mm is 7.5 µm (got ' + q.text + ' ' + q.answerText + ')');
ok(/20,000 µm ÷ 5 µm = 4000/.test(steps(q)), 'example: the scale bar gives ×4000 (' + steps(q) + ')');
q = mk({ k: 'tota', s: 'onion', e: 10, o: 10, m: 100, a: 25e4 });
ok(q.answerText === '250 µm' && /25 mm/.test(q.text), 'example: ×10 eyepiece, ×10 objective, 25 mm image: 250 µm');
hint(q, '1250 um', /not eyepiece \+ objective/, 'added lenses');
q = mk({ k: 'meas', s: 'cheek', a: 6e4, m: 800, t: 1 });
ok(q.answerText === '60 µm' && /<svg class="wmg-d"/.test(q.html), 'example: a 48 mm drawing at ×800 is 60 µm');
const pool = [mk({ k: 'mag', s: 'ant', a: 4e6, m: 20 }), mk({ k: 'act', s: 'cheek', a: 6e4, m: 400 }), mk({ k: 'emm', s: 'virus', a: 100, m: 25e4 }), mk({ k: 'conv', v: 'mm', to: 'nm', n: 5e4 })];
for (let i = 0; i < 4000; i++) {
  const chars = '0123456789.,×x^ ⁵-eumnµμ()tims'; let s = ''; const n = 1 + Math.floor(rnd() * 14);
  for (let j = 0; j < n; j++) s += chars[Math.floor(rnd() * chars.length)];
  for (const qq of pool) {
    let res; try { res = qq.check(s); } catch (e) { res = null; }
    ok(res && typeof res.correct === 'boolean' && typeof res.feedback === 'string' && res.feedback.length > 3, `fuzz: check("${s}") threw or said nothing`);
  }
}

// ── 4. small, private, offline ──
const src = fs.readFileSync(path.join(DIR, 'magnification.js'), 'utf8'), bytes = Buffer.byteLength(src);
ok(bytes <= 22 * 1024, `size: magnification.js is ${bytes} bytes (budget 22 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: the skill code uses ${bad}`);

console.log(`worksheets-magnification: ${stats.bronze.n} bronze, ${stats.silver.n} silver, ${stats.gold.n} gold questions recomputed exactly; ` +
  `${stats.silver.svg + stats.gold.svg} ruler drawings read back; silver ${JSON.stringify(stats.silver.kinds)}; gold ${JSON.stringify(stats.gold.kinds)}; skill file ${bytes} bytes`);
if (fail) console.log('failures by kind:', JSON.stringify(fails));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
