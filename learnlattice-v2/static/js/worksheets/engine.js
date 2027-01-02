/* LearnLattice worksheet generator engine (shared by every skill page).
 Plain JS, no libraries, no network, nothing stored: no cookies, no tracking. Exact fractions (frac) and the number
 answer reader (readNumber, readSolution, checkNumber) serve the equation and substitution skills.
 Browser: window.LLWS. Node (tests): module.exports. Tests: tests/worksheets.test.js. */
(root => {
'use strict';
var MINUS = '−';
var LEVELS = ['bronze', 'silver', 'gold'];

// Seeded random numbers: a sheet is rebuilt from its code
var ALPHA = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // no 0/O, 1/I/L, U
function hash(s) { // FNV-1a, 32 bit
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) { // mulberry32
  var a = typeof seed === 'number' ? seed >>> 0 : hash(String(seed));
  function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  next.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  next.pick = arr => arr[Math.floor(next() * arr.length)];
  next.sign = pNeg => next() < pNeg ? -1 : 1;
  next.weighted = items => { // [{w}, ...] -> index
    var r = next() * items.reduce((t, x) => t + x.w, 0), i = 0;
    while ((r -= items[i].w) >= 0 && i < items.length - 1) i++;
    return i;
  };
  return next;
}
function newCode() {
  return Array.from(root.crypto.getRandomValues(new Uint32Array(5)), x => ALPHA[x % 30]).join('');
}
function cleanSeed(s) {
  s = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  for (var i = 0; i < s.length; i++) if (ALPHA.indexOf(s[i]) < 0) return '';
  return s.length >= 4 && s.length <= 8 ? s : '';
}
/* Full code printed on a sheet: SEED-L12-B (seed, level letter + questions, version letter), plus -135 on a mixed
 sheet (which skills it mixes: skill.mix, static/js/worksheets/mixed.js). */
function parseCode(s) {
  var m = String(s || '').toUpperCase().replace(/\s+/g, '').match(/^([0-9A-Z]{4,8})(?:-([BSG])(\d{1,2}))?(?:-([A-D]))?(?:-([1-9]{1,9}))?$/);
  if (!m || !cleanSeed(m[1])) return null;
  var o = { seed: m[1] };
  if (m[2]) { o.level = LEVELS[' BSG'.indexOf(m[2]) - 1]; o.n = clampN(+m[3]); }
  if (m[4]) o.ver = m[4];
  if (m[5]) o.mix = m[5];
  return o;
}
const clamp = (x, lo, hi, d) => Math.max(lo, Math.min(hi, Math.round(+x || d)));
const clampN = n => clamp(n, 6, 30, 12), clampV = v => clamp(v, 1, 4, 1);

// Polynomials: {monomialKey: integer coefficient}
// key: variables sorted, each followed by its power if > 1, e.g. "x2y" = x²y; "" = constant
function keyOf(vars) {
  return Object.keys(vars).filter(v => vars[v]).sort()
    .map(v => v + (vars[v] > 1 ? vars[v] : '')).join('');
}
function varsOf(key) {
  var o = {}, re = /([a-z])(\d*)/g, m;
  while ((m = re.exec(key))) o[m[1]] = m[2] ? +m[2] : 1;
  return o;
}
var P = {
  mono: (c, vars) => { var p = {}; if (c) p[keyOf(vars || {})] = c; return p; },
  add: (a, b) => {
    var p = {}, k;
    for (k in a) p[k] = a[k];
    for (k in b) { p[k] = (p[k] || 0) + b[k]; if (!p[k]) delete p[k]; }
    return p;
  },
  scale: (a, s) => { var p = {}; for (var k in a) if (a[k] * s) p[k] = a[k] * s; return p; },
  mul: (a, b) => {
    var p = {};
    for (var i in a) for (var j in b) {
      var v = varsOf(i), w = varsOf(j);
      for (var x in w) v[x] = (v[x] || 0) + w[x];
      p = P.add(p, P.mono(a[i] * b[j], v));
    }
    return p;
  },
  pow: (a, n) => { var p = { '': 1 }; while (n-- > 0) p = P.mul(p, a); return p; },
  eq: (a, b) => {
    var k;
    for (k in a) if ((b[k] || 0) !== a[k]) return false;
    for (k in b) if ((a[k] || 0) !== b[k]) return false;
    return true;
  },
  degree: key => { var v = varsOf(key), d = 0; for (var x in v) d += v[x]; return d; }
};

// Expression trees for prompts (data, rendered as HTML or text)
// {t:'mono', c, v:{x:1}}   {t:'br', f:mono, terms:[mono]}   {t:'sum', items:[mono|br]}
const mono = (c, vars) => ({ t: 'mono', c, v: vars || {} });
function toPoly(n) {
  if (n.t === 'mono') return P.mono(n.c, n.v);
  if (n.t === 'br') return P.mul(toPoly(n.f), n.terms.reduce((s, t) => P.add(s, toPoly(t)), {}));
  return n.items.reduce((s, t) => P.add(s, toPoly(t)), {});
}
function polyTerms(p, order) { // monomials in a sensible order
  var keys = Object.keys(p), rank = {};
  (order || []).forEach((k, i) => { if (!(k in rank)) rank[k] = i; });
  keys.sort((a, b) => {
    var ra = a in rank ? rank[a] : 1e3, rb = b in rank ? rank[b] : 1e3;
    if (ra !== rb) return ra - rb;
    return P.degree(b) - P.degree(a) || (a < b ? -1 : a > b ? 1 : 0);
  });
  return keys.map(k => mono(p[k], varsOf(k)));
}
function polyNode(p, order) {
  var t = polyTerms(p, order);
  return t.length ? { t: 'sum', items: t } : mono(0);
}
// Rendering: html=true gives <i>x</i><sup>2</sup> with true minus signs; false gives plain text (x², −).
var SUP = { 2: '²', 3: '³' };
function varsOut(v, html) {
  return Object.keys(v).sort().map(x => {
    var e = v[x];
    if (html) return '<i>' + x + '</i>' + (e > 1 ? '<sup>' + e + '</sup>' : '');
    return x + (e > 1 ? (SUP[e] || '^' + e) : '');
  }).join('');
}
function monoOut(m, html, unsigned) { // unsigned: print |c| (sign handled by caller)
  var c = unsigned ? Math.abs(m.c) : m.c, hasV = keyOf(m.v) !== '';
  var num = hasV && Math.abs(c) === 1 ? (c < 0 ? '-' : '') : String(c);
  return num.replace('-', MINUS) + (hasV ? varsOut(m.v, html) : '');
}
const lead = n => n.t === 'mono' ? n.c : n.t === 'br' ? n.f.c : lead(n.items[0]);
function render(n, html, unsigned) {
  if (n.t === 'mono') return monoOut(n, html, unsigned);
  if (n.t === 'br') {
    var f = n.f, inner = render({ t: 'sum', items: n.terms }, html);
    var fo = keyOf(f.v) === '' && Math.abs(f.c) === 1 ? (f.c < 0 && !unsigned ? MINUS : '') : monoOut(f, html, unsigned);
    return fo + '(' + inner + ')';
  }
  return n.items.map((it, i) => {
    if (i === 0) return render(it, html);
    return (lead(it) < 0 ? ' ' + MINUS + ' ' : ' + ') + render(it, html, true);
  }).join('');
}
const html = n => '<span class="ws-m">' + render(n, true) + '</span>';
const text = n => render(n, false);
const polyHtml = (p, order) => html(polyNode(p, order));
const polyText = (p, order) => text(polyNode(p, order));

// The student-answer parser (never string matching alone)
// Accepts integers, one-letter variables, + - * ^ ( ), implicit multiplication (2x, 3(x+1), x(x-2)),
// ², ³, ×, ·, unicode minus. Returns the polynomial plus facts about the written form.
function parse(input) {
  if (/\d\s+\d/.test(input)) return { ok: false, error: 'Put a × between two numbers.' };
  var s = String(input == null ? '' : input).trim().replace(/^=+/, '')
    .replace(/[−–—﹣－]/g, '-').replace(/[×·⋅∙]/g, '*')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')')
    .replace(/\s+/g, '').toLowerCase();
  if (!s) return { ok: false, error: 'Type your answer first.' };
  if (s.length > 80) return { ok: false, error: 'That answer is too long. Try a shorter form.' };
  var bad = s.match(/[^0-9a-z+\-*^()]/);
  if (bad) return { ok: false, error: bad[0] === '/' ? 'Please write the answer without dividing.' : 'I can’t read the symbol “' + bad[0] + '”. Use numbers, letters, + and −.' };
  var i = 0, brackets = false;
  const peek = () => s[i];
  function fail(msg) { throw new Error(msg); }
  function expr() {
    var terms = [], sign, t;
    do {
      sign = peek() === '-' ? -1 : 1;
      if (/[+-]/.test(peek())) { i++; if (/[+-]/.test(peek())) fail('Two signs in a row: check your + and −.'); }
      t = term(); terms.push({ p: P.scale(t.p, sign), info: t, sign });
    } while (/[+-]/.test(peek()));
    return { p: terms.reduce((a, t) => P.add(a, t.p), {}), terms };
  }
  function term() {
    var p = { '': 1 }, nums = 0, plain = true, f, c, fs = [];
    while (true) {
      f = factor(); p = P.mul(p, f.p); fs.push(f);
      if (f.num) nums++;
      if (f.br) plain = false;
      c = peek();
      if (c === '*') { i++; if (i >= s.length) fail('Something is missing after ×.'); continue; }
      if (c && /[a-z(]/.test(c)) continue; // implicit multiplication
      if (c && /[0-9]/.test(c)) fail('Write the number first: 2x, not x2.');
      break;
    }
    return { p, nums, plain, fs };
  }
  function factor() {
    var c = peek(), b;
    if (c === '-') { i++; b = factor(); b.p = P.scale(b.p, -1); return b; }
    if (c && /[0-9]/.test(c)) { var j = i; while (/[0-9]/.test(s[i] || '')) i++; b = { p: P.mono(+s.slice(j, i), {}), num: true }; }
    else if (c && /[a-z]/.test(c)) { i++; var v = {}; v[c] = 1; b = { p: P.mono(1, v) }; }
    else if (c === '(') {
      i++; brackets = true;
      if (peek() === ')') fail('There is nothing inside the brackets.');
      var e = expr(); b = { p: e.p, br: true, messy: messy(e.terms) };
      if (peek() !== ')') fail('A bracket is not closed.');
      i++;
    } else if (c === ')') fail('There is a closing bracket without an opening one.');
    else fail(c ? 'Something is missing before “' + c + '”.' : 'Your answer stops too early.');
    while (peek() === '^') {
      i++; var k = i; while (/[0-9]/.test(s[i] || '')) i++;
      if (k === i) fail('Write a whole number after ^ (for example x^2).');
      var e = +s.slice(k, i); if (e > 6) fail('That power is too big for this worksheet.');
      b.p = P.pow(b.p, e); b.num = b.num && e === 1; b.pow = e !== 1;
    }
    return b;
  }
  try {
    var r = expr();
    if (i < s.length) fail(s[i] === ')' ? 'There is a closing bracket without an opening one.' : 'I can’t read the end of your answer.');
    for (var k in r.p) if (Math.abs(r.p[k]) > 1e7) fail('Those numbers are too big.');
    // factorised form: one term that is (number and letters) × one bracket of two or more terms
    var t0 = r.terms[0], fs = t0.info.fs, brs = fs.filter(f => f.br && Object.keys(f.p).length > 1), factored = null;
    if (r.terms.length === 1 && brs.length === 1 && !brs[0].pow) {
      var out = P.scale(fs.filter(f => f !== brs[0]).reduce((a, f) => P.mul(a, f.p), { '': 1 }), t0.sign), ok = Object.keys(out);
      if (ok.length === 1) factored = { out: mono(out[ok[0]], varsOf(ok[0])), inner: brs[0].p, innerMessy: brs[0].messy, outMessy: t0.info.nums > 1 };
    }
    return { ok: true, poly: r.p, brackets, unsimplified: messy(r.terms), terms: r.terms.length, factored };
  } catch (e) { return { ok: false, error: e.message }; }
}

// simplified = one term per kind (like terms collected), no zero terms, no 2×3x style products
function messy(terms) {
  var seen = {};
  return terms.some(t => {
    var k = Object.keys(t.p);
    return k.length !== 1 || !t.info.plain || t.info.nums > 1 || seen[k[0]] || !(seen[k[0]] = 1);
  });
}

// Factorising: highest common factor of the terms (positive number, lowest power of each letter in every term)
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
function hcf(p) {
  var c = 0, v = null, k, x;
  for (k in p) {
    c = gcd(c, p[k]); var w = varsOf(k);
    if (!v) v = w; else for (x in v) v[x] = Math.min(v[x], w[x] || 0);
  }
  var o = {}; for (x in v) if (v[x]) o[x] = v[x];
  return mono(c, o);
}
// Exact fractions [n, d] in lowest terms, d > 0 (equation and substitution skills): no floating-point answers
function F(n, d) { if (Array.isArray(n)) return n; d = d || 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return [n / g, d / g]; }
var frac = {
  F, add: (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), neg: a => [-a[0], a[1]], sub: (a, b) => frac.add(a, [-b[0], b[1]]),
  mul: (a, b) => F(a[0] * b[0], a[1] * b[1]), div: (a, b) => F(a[0] * b[1], a[1] * b[0]),
  eq: (a, b) => a[0] === b[0] && a[1] === b[1], Z: a => !a[0], abs: a => [Math.abs(a[0]), a[1]], val: a => a[0] / a[1],
  ends: a => { var d = a[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }, // terminating decimal
  text: (a, D) => { // 3, −3, 5/2, or 2.5 when D (decimals wanted and exact)
    var s = Math.abs(a[0]) + '', k = 0;
    if (a[1] > 1 && D && frac.ends(a)) { while (Math.pow(10, k) % a[1]) k++; s = Math.abs(a[0] / a[1]).toFixed(k); } else if (a[1] > 1) s += '/' + a[1];
    return (a[0] < 0 ? MINUS : '') + s;
  }
};
/* Reading a number answer: 5, −3, 5/2, 2 1/2, 2½, 2.5 (exact decimals). With a letter v also x = 5 and 5 = x.
 Returns {n: fraction, d: typed as a decimal, u: fraction not in lowest terms} or {err: friendly message}. */
function readNumber(input, v) {
  var s = String(input == null ? '' : input).toLowerCase().replace(/[−–—﹣－]/g, '-').replace(/½/g, ' 1/2').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim(), p, m, y;
  var eg = ', for example ' + (v ? v + ' = 5.' : '7, −3, 5/2 or 2.5.');
  if (!s) return { err: 'Type your answer first.' };
  if (s.length > 30) return { err: 'That answer is too long. Type just the value' + eg };
  if (s.indexOf('=') >= 0) {
    p = s.split('=').map(t => t.trim());
    if (p.length > 2) return { err: 'Use one equals sign' + eg };
    if (v && /^[a-z]$/.test(p[0])) { y = p[0]; s = p[1]; } else if (v && /^[a-z]$/.test(p[1])) { y = p[1]; s = p[0]; } else if (!p[0]) s = p[1];
    else return { err: v ? 'Write the letter on one side and the number on the other' + eg : 'Type just the value' + eg };
    if (y && y !== v) return { err: 'This equation uses the letter ' + v + '. Write ' + v + ' = your answer.' };
  }
  if (/[a-z]/.test(s)) return { err: v ? 'Give the value of ' + v + eg : 'Work it out to a single number' + eg };
  if (/\.\.|…|\.$/.test(s)) return { err: 'Give the exact answer: write a fraction such as 1/3, not a recurring decimal.' };
  var sn = s[0] === '-' ? -1 : 1;
  if ((m = s.match(/^[+-]?(\d*)(?:\.(\d+))?$/)) && (m[1] || m[2])) return { n: F(sn * +(m[1] + (m[2] || '')), Math.pow(10, (m[2] || '').length)), d: !!m[2] };
  if ((m = s.match(/^[+-]?(?:(\d+) )?(\d+)\/(\d+)$/))) {
    var w = +(m[1] || 0), t = +m[2], b = +m[3];
    return b ? { n: F(sn * (w * b + t), b), u: gcd(t, b) > 1 || (m[1] && t >= b) } : { err: 'A fraction cannot have 0 on the bottom.' };
  }
  return { err: 'Write a whole number, a fraction like 5/2 or a decimal like 2.5.' };
}
const readSolution = (input, v) => readNumber(input, v || 'x');
/* Marking a number answer (exact fraction): right, right but not simplified, a rounded decimal, or wrong (then the
 skill's diagnose(value, typedAsDecimal) gives the hint). */
function checkNumber(want, r, diagnose) {
  var no = (kind, feedback) => ({ correct: false, kind, feedback });
  if (r.err) return no('parse', r.err);
  if (frac.eq(r.n, want)) return r.u ? no('simplify', 'The value is right. Now simplify the fraction.') : { correct: true, feedback: 'Correct!' };
  if (r.d && !frac.ends(want) && Math.abs(frac.val(r.n) - frac.val(want)) < 0.051) return no('round', 'Very close, but that decimal is rounded. This answer never stops as a decimal: write it as a fraction or a mixed number.');
  return no('wrong', diagnose(r.n, r.d));
}

function divide(p, m) { // polynomial ÷ monomial, or null if it does not go exactly
  var out = {};
  for (var k in p) {
    var w = varsOf(k);
    if (!m.c || p[k] % m.c) return null;
    for (var x in m.v) { if ((w[x] || 0) < m.v[x]) return null; w[x] -= m.v[x]; }
    out[keyOf(w)] = p[k] / m.c;
  }
  return out;
}
/* Marking for "factorise" skills. q.target = the expanded expression (the question), q.order = its term order.
 Any fully factorised form of the right value is accepted, in any order (3x(2x + 3), 3x(3 + 2x), (2x + 3)×3x), and
 for a negative first term both −2(2x + 5) and 2(−2x − 5) count (the key shows the first). */
function checkFactor(q, input) {
  var r = parse(input);
  if (!r.ok) return { correct: false, kind: 'parse', feedback: r.error };
  var T = q.target, f = r.factored, h = hcf(T), Q = polyHtml(T, q.order);
  if (f && keyOf(f.out.v) === '' && f.out.c === 1) f = null; // (6x + 15) alone is not factorised
  if (P.eq(r.poly, T)) {
    if (!f) return { correct: false, kind: 'form', feedback: r.brackets ?
      'That equals the question, but it is not factorised yet: write it as one factor × one bracket, like ' + html(h) + '( … ).' :
      'That is the question multiplied out, so it is not factorised yet. Find the highest common factor of the terms and write it outside a bracket.' };
    var g = hcf(f.inner);
    if (g.c > 1 || keyOf(g.v)) return { correct: false, kind: 'partial', feedback: 'Partly factorised: there is still a common factor of ' + html(g) + ' inside the bracket. Take it outside too.' };
    if (f.innerMessy || f.outMessy) return { correct: false, kind: 'simplify', feedback: 'Fully factorised, now tidy it: ' + (f.outMessy ? 'multiply the numbers outside the bracket together.' : 'collect the like terms inside the bracket.') };
    return { correct: true, feedback: 'Correct!' };
  }
  if (!f) return { correct: false, kind: 'wrong', feedback: 'Not quite: that is not equal to ' + Q + '. Find the highest common factor of the terms, then divide every term by it.' };
  var msg = 'The bracket expands to ' + polyHtml(r.poly, Object.keys(r.poly).every(k => q.order.includes(k)) && q.order) + ', not ' + Q + '.', o = f.out, want = divide(T, o);
  var keys = polyTerms(T, q.order).map(m => keyOf(m.v)), one = k => mono(T[k], varsOf(k));
  if (!want) {
    var k = keys.filter(k => !divide({ [k]: T[k] }, o))[0];
    return { correct: false, kind: 'wrong', feedback: msg + ' ' + html(o) + ' is not a factor of ' + html(one(k)) + '. Use the highest common factor, ' + html(h) + '.' };
  }
  var got = f.inner, ik = Object.keys(want), signs = ik.length === Object.keys(got).length && ik.every(k => Math.abs(got[k] || 0) === Math.abs(want[k]));
  for (var i = 0; i < keys.length; i++) {
    var d = divide({ [keys[i]]: T[keys[i]] }, o), dk = Object.keys(d)[0];
    if ((got[dk] || 0) !== d[dk]) return { correct: false, kind: signs ? 'sign' : 'wrong', feedback: (signs ? 'Check the sign inside the bracket. ' : msg + ' Divide every term by ' + html(o) + ': ') +
      html(one(keys[i])) + ' ÷ ' + (o.c < 0 ? '(' + html(o) + ')' : html(o)) + ' = ' + html(mono(d[dk], varsOf(dk))) + '.' };
  }
  return { correct: false, kind: 'wrong', feedback: msg };
}

// Shared marking for "write it as a polynomial" skills. Skills add q.diagnose(studentPoly) for hints.
function checkPoly(q, input) {
  var r = parse(input);
  if (!r.ok) return { correct: false, kind: 'parse', feedback: r.error };
  var same = P.eq(r.poly, q.answer);
  if (same && r.brackets) return { correct: false, kind: 'form', feedback: 'That has the same value, but the brackets are still there. Multiply every term inside the bracket by the term outside.' };
  if (same && r.unsimplified) return { correct: false, kind: 'simplify', feedback: 'The value is right. Now simplify: collect the like terms so each kind of term appears only once.' };
  if (same) return { correct: true, feedback: 'Correct!' };
  var d = q.diagnose ? q.diagnose(r.poly) : null;
  return { correct: false, kind: 'wrong', feedback: d ? d.text : 'Not quite. Look at the worked steps and try again.', step: d ? d.step : -1 };
}

// Skills and sheets
var skills = {};
// A skill with `topics` ([{ name, line }], templates marked t: '1', '2'...) can make a sheet on some of its topics:
// ?mix=2 or a code ending -2. No choice, or every topic of the level, is the full sheet, with the code it always had.
const has = (skill, level) => [...new Set(skill.levels[level].templates.map(g => g.t))].sort().join('');
const pickTopics = (skill, level, m) => { const all = has(skill, level), x = [...all].filter(c => String(m || '').includes(c)).join(''); return x === all ? '' : x; };
function register(skill) {
  if (skill.topics) skill.mix = m => [...new Set(String(m || '').replace(/\D/g, ''))].filter(c => skill.topics[c - 1]).sort().join('');
  skills[skill.id] = skill; if (root.document && document.readyState !== 'loading') boot(); return skill; }
function boot() { document.querySelectorAll('[data-ws-app]').forEach(el => { if (!el.ws && skills[el.dataset.skill]) { el.ws = 1; mount(el); } }); }
// Same template at each position in every version (parallel difficulty), different numbers per version.
// Versions B, C and D are built after the ones before them and never repeat an earlier version's question at the
// same position (neighbours swapping sheets would see the same question): small pools (Bronze nth term has ~130
// questions, some templates 11) used to collide by chance, about 1 sheet in 1000 at 6 questions. Version A is
// built exactly as before, so its codes and the sample pack are unchanged.
function sheet(skill, o) {
  if (skill.sheet) return skill.sheet(o); // a skill that builds its own sheets (mixed practice)
  var level = LEVELS.indexOf(o.level) >= 0 ? o.level : 'bronze', n = clampN(o.n);
  var vi = Math.max(0, 'ABCD'.indexOf(o.ver || 'A'));
  var gens = skill.levels[level].templates, mix = skill.topics ? pickTopics(skill, level, o.mix) : '';
  if (mix) gens = gens.filter(g => mix.includes(g.t)).map(g => Object.assign({}, g, { w: g.tw || g.w }));
  var tr = rng(o.seed + ':' + level + ':t');
  var plan = [], i, j, before = [], qs;
  for (i = 0; i < n; i++) plan.push(tr.weighted(gens));
  for (j = 0; j <= vi; j++) { qs = versionQs(skill, gens, plan, rng(o.seed + ':' + level + ':' + j), level, before); before.push(qs.map(q => q.text)); }
  var L = 'BSG'[LEVELS.indexOf(level)];
  return { skill: skill.id, seed: o.seed, level, n: plan.length, ver: 'ABCD'[vi], code: o.seed + '-' + L + plan.length + '-' + 'ABCD'[vi] + (mix ? '-' + mix : ''), questions: qs, mix,
    line: [...mix].map(c => { const l = skill.topics[c - 1].line; return l[level] || l; }).join(' ') };
}
function versionQs(skill, gens, plan, r, level, before) {
  var qs = [], seen = {};
  for (var i = 0; i < plan.length; i++) {
    var q = null, tries = 0, taken = before.map(t => t[i]);
    while (tries < 4000) { // was 200: a 30-question sheet from a pool of 31 repeated a question about once in 9000 sheets
      var g = gens[tries < 60 ? plan[i] : r.weighted(gens)];
      q = skill.make(g.make(r), level);
      if (q && !seen[q.text] && (tries >= 150 || taken.indexOf(q.text) < 0)) break;
      tries++;
    }
    seen[q.text] = 1; q.num = i + 1; qs.push(q);
  }
  return qs;
}
function sheets(skill, o) {
  var out = [];
  for (var v = 0; v < clampV(o.v); v++) out.push(sheet(skill, { seed: o.seed, level: o.level, n: o.n, ver: 'ABCD'[v], mix: o.mix }));
  return out;
}

// Worked steps (data) -> HTML
function wrapNeg(m) { var h = html(m); return m.c < 0 ? '(' + h + ')' : h; }
function stepHtml(st) {
  if (st.html) return st.html; // a skill's own step, already rendered
  if (st.k === 'mul') {
    var neg = st.f.c < 0 && st.t.c < 0, signed = (st.f.c < 0 || st.t.c < 0) && st.p.c > 0;
    return html(st.f) + ' × ' + wrapNeg(st.t) + ' = ' + (signed ? '+' : '') + html(st.p) +
      (neg ? ' <span class="ws-note">negative × negative = positive</span>' : '');
  }
  if (st.k === 'keep') return html(st.t) + ' <span class="ws-note">stays as it is</span>';
  if (st.k === 'collect') {
    var items = st.parts.map(c => mono(c, varsOf(st.key)));
    return html({ t: 'sum', items }) + ' = ' + html(mono(st.sum, varsOf(st.key)));
  }
  if (st.k === 'note') return '<span class="ws-note">' + st.text + '</span>';
  if (st.k === 'head') return '<b>' + st.text + '</b>';
  return '';
}

// Page app (browser only)
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const qn = n => `<span class="ws-qn">${n}</span>`;
const VER = 'ABCD';
// q.tag: a mixed sheet's coloured skill tag; q.equation: that question's own skill decides whether ' =' follows it
const tagged = (q, h) => (q.tag || '') + h;
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/'; } catch (e) { return 'America/'; } };
function mount(el) {
  const skill = skills[el.dataset.skill], online = el.dataset.mode === 'online';
  const q = new URLSearchParams(location.search), code = parseCode(q.get('code')) || {};
  const $ = s => el.querySelector(s), $$ = s => el.querySelectorAll(s), preview = $('[data-preview]');
  const st = {
    seed: cleanSeed(q.get('seed')) || code.seed || newCode(),
    level: LEVELS.includes(q.get('level')) ? q.get('level') : code.level || 'bronze',
    n: clampN(q.get('n') || code.n || (online ? 10 : 12)), v: clampV(q.get('v')),
    ver: /^[A-D]$/.test(q.get('ver')) ? q.get('ver') : code.ver || 'A', view: 'sheet',
    mix: skill.mix ? skill.mix(q.get('mix') || code.mix) : '',
    paper: /^(a4|letter)$/.test(q.get('paper')) ? q.get('paper') : /^(en|es)-(US|CA|MX)|^fr-CA/.test(navigator.language) && /^America\//.test(zone()) ? 'letter' : 'a4'
  };
  let sets, marks, printRoot;
  // ?class=1: a teacher set this sheet, so the level stays and the end shows a result code (js/class-code.js, /class-results/)
  const klass = online && q.get('class') === '1' && new Promise(ok => {
    el.classList.add('is-class');
    const s = document.createElement('script'); s.src = el.dataset.code; s.onload = () => ok(root.LLClass); document.head.appendChild(s);
  });
  const vi = () => VER.indexOf(st.ver), cur = () => sets[vi()] || sets[0], eqn = q => q.equation != null ? q.equation : skill.equation;
  if (vi() >= st.v) st.v = vi() + 1;
  function url(ver, base) {
    return (base || location.pathname) + '?' + new URLSearchParams(Object.assign({ seed: st.seed, level: st.level, n: st.n, [ver ? 'ver' : 'v']: ver || st.v }, st.mix ? { mix: st.mix } : {}, klass ? { class: 1 } : {}));
  }
  function set(sel, prop, val) { const x = $(sel); if (x) x[prop] = val; }
  function sync() {
    if (skill.topics) {
      const all = has(skill, st.level);
      if (![...st.mix].some(c => all.includes(c))) st.mix = '';
      $$('[name=mix]').forEach(b => { b.disabled = !all.includes(b.value); });
    }
    sets = sheets(skill, st);
    try { history.replaceState(null, '', url(online && st.ver)); } catch (e) { /* file:// */ }
    $$('[data-level-btn]').forEach(b => b.setAttribute('aria-pressed', b.value === st.level));
    $$('[data-view-btn]').forEach(b => b.setAttribute('aria-pressed', b.value === st.view));
    set('[name=n]', 'value', st.n); set('[data-n-out]', 'textContent', st.n); set('[name=v]', 'value', st.v);
    set('[name=paper]', 'value', st.paper); set('[name=code]', 'value', cur().code);
    $$('[name=mix]').forEach(b => { b.checked = !b.disabled && (!st.mix || st.mix.includes(b.value)); });
    const go = $('[data-online]'); if (go) go.href = url(st.ver, go.dataset.base);
    const res = $('[data-results]'); if (res) res.href = url(st.ver, '/class-results/').replace('?', '?w=' + skill.id + '&');
    const tabs = $('[data-vtabs]');
    if (tabs) tabs.innerHTML = st.v > 1 ? sets.map(x => `<button type="button" data-ver="${x.ver}" aria-pressed="${x.ver === st.ver}">Version ${x.ver}</button>`).join('') : '';
    const s = cur();
    set('[data-news]', 'textContent', `${skill.title}, ${skill.levels[s.level].label}: ${s.n} questions, code ${s.code}.`);
    preview.innerHTML = online ? onlineHtml(s) : st.view === 'key' ? keyHtml([s]) : st.view === 'solutions' ? solHtml(s) : sheetHtml(s);
    if (online) bringBack();
  }
  // the online page keeps typed answers for a refresh: js/ws-keep.js
  const keeper = root.LLWSkeep, keepKey = () => skill.id + '-' + cur().code;
  function keepAnswers() { if (keeper) keeper.write(keepKey(), marks); }
  function bringBack() {
    const old = keeper && keeper.read(keepKey());
    if (!Array.isArray(old) || old.length !== marks.length || !old.some(m => m && (m.v || m.tries))) return;
    old.forEach((m, i) => {
      if (!m) return;
      const li = preview.querySelector(`[data-q="${i}"]`), inp = li.querySelector('input');
      inp.value = m.v || ''; marks[i] = { tries: m.tries | 0, done: false, v: inp.value };
      if (m.done && cur().questions[i].check(inp.value).correct) { marks[i].tries--; checkOne(i, true); }
    });
    progress();
  }
  function progress() {
    const done = marks.filter(m => m.done).length;
    preview.querySelector('[data-progress]').textContent = done + ' of ' + marks.length + ' done';
    return done;
  }
  // "Light: mirrors" when the sheet is on one topic
  const name = s => skill.title + (skill.topics && s.mix && !s.mix[1] ? ': ' + skill.topics[s.mix - 1].name.toLowerCase() : '');
  function head(s, kind) {
    return `<div class="ws-sh-head"><div class="ws-sh-title"><b>${esc(name(s))}</b><span class="ws-lv ws-lv-${s.level}">${skill.levels[s.level].label}</span>` +
      (st.v > 1 ? `<span class="ws-ver">Version ${s.ver}</span>` : '') + (kind ? `<span class="ws-kind">${kind}</span></div>` :
      `</div><div class="ws-sh-name"><span>Name <i></i></span><span>Date <i class="ws-short"></i></span><span>Score <i class="ws-short"></i> / ${s.n}</span></div>`) + '</div>';
  }
  const foot = s => `<div class="ws-sh-foot"><span>Sheet code <b>${s.code}</b></span><span>learnlattice.org/worksheets</span></div>`;
  const instr = s => `<p class="ws-instr">${esc(s.line || skill.instruction[s.level])}`;
  const sheetHtml = s => `<article class="ws-sheet">${head(s)}${instr(s)}</p>${s.intro || ''}<ol class="ws-qs">` +
    s.questions.map(q => `<li>${qn(q.num)}<span class="ws-qp">${tagged(q, q.html)}${eqn(q) ? '' : ' ='}</span><span class="ws-line"></span></li>`).join('') + `</ol>${foot(s)}</article>`;
  const keyHtml = list => '<article class="ws-sheet ws-keysheet">' + list.map(s => head(s, 'Answer key') + '<ol class="ws-key">' +
    s.questions.map(q => `<li>${qn(q.num)}<span>${tagged(q, q.answerHtml)}</span></li>`).join('') + `</ol><p class="ws-sh-foot"><span>Sheet code <b>${s.code}</b></span></p>`).join('') + '</article>';
  const solHtml = s => `<article class="ws-sheet ws-solsheet">${head(s, 'Worked solutions')}<ol class="ws-sols">` + s.questions.map(q =>
    `<li><div class="ws-sol-q">${qn(q.num)}${tagged(q, q.html)}</div><ul>${q.steps.map(x => `<li class="ws-st-${x.k}">${stepHtml(x)}</li>`).join('')}</ul>${eqn(q) ? '' : `<div class="ws-sol-a">= ${q.answerHtml}</div>`}</li>`
  ).join('') + `</ol>${foot(s)}</article>`;

  /* online mode: type answers, instant marking, a hint showing the first wrong step, a score at the end */
  function onlineHtml(s) {
    marks = s.questions.map(() => ({ tries: 0, done: false, v: '' }));
    return `<div class="ws-online-head"><b>${esc(name(s))}</b> <span class="ws-lv ws-lv-${s.level}">${skill.levels[s.level].label}</span> <span class="ws-code">Code ${s.code}</span></div>` +
      `${instr(s)} Type each answer, then press Enter or Check. ${skill.tip || 'Type <kbd>x^2</kbd> for x².'}</p><ol class="ws-oq">` + s.questions.map((q, i) =>
      `<li data-q="${i}"><div class="ws-oq-row">${qn(q.num)}<label for="ws-a${i}" class="ws-qp">${tagged(q, q.html)}${eqn(q) ? '' : ' ='}</label></div><div class="ws-oq-in">` +
      `<input id="ws-a${i}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="ws-f${i}"><button type="button" class="ws-check" data-check="${i}">Check</button></div>` +
      `<div class="ws-echo" aria-hidden="true"></div><div class="ws-fb" id="ws-f${i}" role="status" aria-live="polite"></div></li>`).join('') +
      `</ol><div class="ws-score"><span data-progress>0 of ${s.n} done</span><button type="button" class="ws-btn ws-btn-go" data-finish>Finish and see my score</button></div><div class="ws-result" data-result hidden></div>`;
  }
  function checkOne(i, quiet) {
    const q = cur().questions[i], li = preview.querySelector(`[data-q="${i}"]`), inp = li.querySelector('input'), fb = li.querySelector('.ws-fb'), m = marks[i];
    if (m.done) return;
    const r = q.check(inp.value);
    if (r.kind !== 'parse') m.tries++;
    m.v = inp.value;
    li.classList.remove('is-wrong', 'is-hint');
    if (r.correct) {
      m.done = true; li.classList.add('is-right'); inp.readOnly = true;
      fb.innerHTML = `<b>${m.tries === 1 ? 'Correct, first time!' : 'Correct!'}</b> ${q.answerHtml}`;
      const next = preview.querySelector(`[data-q="${i + 1}"] input`); if (!quiet && next && !next.value) next.focus();
    } else {
      li.classList.add(r.kind === 'parse' ? 'is-hint' : 'is-wrong');
      fb.innerHTML = (r.kind === 'parse' ? '' : '<b>Not yet.</b> ') + r.feedback;
    }
    if (quiet) return;
    keepAnswers();
    if (progress() === marks.length) finish();
  }
  function classCode(C) {
    const s = cur(), key = C.keyOf({ k: 'w', id: skill.id, seed: s.seed, level: s.level, ver: s.ver, mix: s.mix || '' }, s.questions.map(x => x.text));
    return C.panel(C.encode(key, 3, marks.map(m => !m.done ? 0 : m.tries === 1 ? 2 : 1)));
  }
  function finish() {
    const n = marks.length, first = marks.filter(m => m.done && m.tries === 1).length, later = marks.filter(m => m.done && m.tries > 1).length;
    const box = preview.querySelector('[data-result]');
    box.hidden = false;
    box.innerHTML = `<p class="ws-big">${first} / ${n}</p><p>right first time${later ? ', plus ' + later + ' right after a hint' : ''}.</p><p>` +
      (first === n ? 'Perfect! Every answer right first time.' : first + later === n ? 'All done, and you fixed every mistake. That is how you learn.' : 'Good effort. Go back to the ones you left, or try new questions.') +
      `</p><p class="ws-code">${esc(name(cur()))} · ${skill.levels[st.level].label} · code ${cur().code} · ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` +
      (klass ? '' : '<button type="button" class="ws-btn ws-btn-go" data-act="new">New questions</button>');
    if (klass) klass.then(C => { box.insertAdjacentHTML('beforeend', classCode(C)); box.scrollIntoView({ block: 'nearest' }); });
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function preparePrint() {
    if (online) return;
    if (!printRoot) { printRoot = document.createElement('div'); printRoot.id = 'ws-print-root'; document.body.appendChild(printRoot); }
    const key = $('[name=key]');
    printRoot.innerHTML = st.view === 'key' ? keyHtml(sets) : st.view === 'solutions' ? sets.map(solHtml).join('') : sets.map(sheetHtml).join('') + (key && key.checked ? keyHtml(sets) : '');
    let css = document.getElementById('ws-page-size');
    if (!css) { css = document.createElement('style'); css.id = 'ws-page-size'; document.head.appendChild(css); }
    css.textContent = `@page{size:${st.paper === 'letter' ? 'letter' : 'A4'};margin:12mm 13mm}`;
  }
  root.addEventListener('beforeprint', preparePrint);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if ('levelBtn' in d) st.level = b.value;
    else if ('viewBtn' in d) st.view = b.value;
    else if (d.ver) st.ver = d.ver;
    else if (d.act === 'new') st.seed = newCode();
    else if (d.act === 'print') { preparePrint(); return root.print(); }
    else if (d.act === 'copy') {
      const link = location.origin + url(st.ver, $('[data-online]').dataset.base);
      const ask = () => root.prompt('Copy this link for your students:', link);
      if (!navigator.clipboard) return ask();
      return navigator.clipboard.writeText(link).then(() => { b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Copy student link'; }, 2000); }, ask);
    }
    else if (d.check) return checkOne(+d.check);
    else if ('finish' in d) return finish();
    else return;
    sync();
    if (online && d.act === 'new') preview.querySelector('input').focus();
  });
  el.addEventListener('change', e => {
    const t = e.target, c = t.name === 'code' && parseCode(t.value);
    if (t.name === 'n') st.n = clampN(t.value);
    else if (t.name === 'v') { st.v = clampV(t.value); if (vi() >= st.v) st.ver = 'A'; }
    else if (t.name === 'paper') return (st.paper = t.value);
    else if (t.name === 'mix') { const m = Array.from($$('[name=mix]:checked'), b => b.value).join(''); if (!m) return (t.checked = true); st.mix = skill.topics && !$('[name=mix]:enabled:not(:checked)') ? '' : skill.mix(m); }
    else if (c) { Object.assign(st, c); if (skill.mix) st.mix = skill.mix(c.mix); if (vi() >= st.v) st.v = vi() + 1; t.removeAttribute('aria-invalid'); }
    else if (t.name === 'code') return t.setAttribute('aria-invalid', 'true');
    else return;
    sync();
  });
  el.addEventListener('input', e => {
    const t = e.target, li = t.closest('[data-q]');
    if (t.name === 'n') set('[data-n-out]', 'textContent', t.value);
    if (!li) return;
    // echo what was typed (x^2 as x², - as −) without simplifying it, so nothing is given away
    li.querySelector('.ws-echo').innerHTML = t.value ? 'You typed: ' + esc(t.value).replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/-/g, MINUS).replace(/\*/g, '×') : '';
    li.classList.remove('is-wrong', 'is-hint');
    if (marks) { marks[+li.dataset.q].v = t.value; keepAnswers(); }
  });
  el.addEventListener('keydown', e => {
    const li = e.target.closest('[data-q]');
    if (e.key === 'Enter' && li) { e.preventDefault(); checkOne(+li.dataset.q); }
  });
  el.classList.add('is-ready');
  sync();
}

var LLWS = {
  MINUS, LEVELS, hash, rng, newCode, cleanSeed, parseCode,
  P, keyOf, varsOf, mono, toPoly, polyNode, polyHtml, polyText,
  html, text, parse, checkPoly, gcd, hcf, divide, checkFactor, frac, readNumber, readSolution, checkNumber, register, skills,
  sheet, sheets, stepHtml, mount
};
if (typeof module !== 'undefined' && module.exports) module.exports = LLWS;
else {
  root.LLWS = LLWS;
  document.addEventListener('DOMContentLoaded', boot);
}
})(typeof window !== 'undefined' ? window : globalThis);
