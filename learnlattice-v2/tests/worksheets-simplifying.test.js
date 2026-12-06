// Worksheet generator #5, simplifying expressions (collecting like terms): every answer, every level, the checker.
// Verified INDEPENDENTLY of the engine: the printed question and the printed answer are evaluated at random points
// with code in this file, and the like terms are collected again here from the printed question text, so the
// printed answer must be exactly the fully simplified expression (one term per kind, none missing, none zero).
// Run: node tests/worksheets-simplifying.test.js
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '../static/js/worksheets');
const L = require(path.join(DIR, 'engine.js'));
require(path.join(DIR, 'simplifying-expressions.js'));
const SK = L.skills['simplifying-expressions'];

let pass = 0, fail = 0;
const fails = {};
function ok(cond, msg) {
  if (cond) { pass++; return true; }
  fail++; const k = msg.split(':')[0]; fails[k] = (fails[k] || 0) + 1;
  if (fails[k] <= 5) console.log('FAIL', msg);
  return false;
}

// ── independent helpers (no engine code) ──────────────────────────────────
function evalText(str, env) {                     // "3x² + 2x × 3 − 6p ÷ 2 + 3ba"
  let s = str.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (/[^0-9a-z+\-^()*/]/.test(s)) throw new Error('unexpected character in ' + str);
  s = s.replace(/([0-9a-z)])(?=[a-z(])/g, '$1*').replace(/([a-z)])(?=[0-9])/g, '$1*');
  s = s.replace(/([a-z])/g, 'E.$1').replace(/\^/g, '**');
  s = s.replace(/(^|[(*/+\-])-(E\.[a-z]|\d+)\*\*(\d)/g, '$1-($2**$3)');
  return Function('E', '"use strict";return (' + s + ');')(env);
}
let seedR = 24680;
function rnd() { seedR = (seedR * 1103515245 + 12345) % 2147483648; return seedR / 2147483648; }
function point() { const e = {}; for (const l of 'abcdefghijklmnopqrstuvwxyz') e[l] = Math.floor(rnd() * 23) - 11 || 13; return e; }
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
// one factor "3ba", "p²q", "4" -> {c, v}
function factor(f) {
  const m = f.match(/^(\d*)((?:[a-z][²³]?)*)$/);
  if (!m || f === '') throw new Error('cannot read factor ' + f);
  const v = {};
  for (const x of m[2].matchAll(/([a-z])([²³]?)/g)) v[x[1]] = (v[x[1]] || 0) + (x[2] === '²' ? 2 : x[2] === '³' ? 3 : 1);
  return { c: m[1] === '' ? 1 : +m[1], v };
}
// "5x − 3y + 2x × 3 − 6x ÷ 2" -> [{c, v, raw}] with products and quotients worked out
function termsOf(text) {
  return text.replace(/^−/, '- ').split(/ (?=[+−-] )/).map((t, i) => {
    let sign = 1, body = t;
    const m = t.match(/^([+−-]) (.*)$/);
    if (m) { sign = m[1] === '+' ? 1 : -1; body = m[2]; } else if (i) throw new Error('no sign in ' + t);
    const parts = body.split(/ ([×÷]) /);
    let { c, v } = factor(parts[0]);
    v = Object.assign({}, v);
    for (let j = 1; j < parts.length; j += 2) {
      const g = factor(parts[j + 1]);
      if (parts[j] === '×') { c *= g.c; for (const x in g.v) v[x] = (v[x] || 0) + g.v[x]; }
      else { if (Object.keys(g.v).length || c % g.c) throw new Error('inexact division in ' + text); c /= g.c; }
    }
    return { c: sign * c, v, raw: body, op: parts.length > 1, written: parts[0].replace(/[^a-z]/g, '') };
  });
}
const keyOfV = v => Object.keys(v).sort().map(x => x + (v[x] > 1 ? v[x] : '')).join('');
function collect(terms) { const o = {}; for (const t of terms) { const k = keyOfV(t.v); o[k] = (o[k] || 0) + t.c; } return o; }
const ascii = t => t.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '');
const plain = h => h.replace(/<sup>(\d)<\/sup>/g, (m, d) => (d === '2' ? '²' : '³')).replace(/<[^>]+>/g, '');
const termText = (c, k, first) => {                // independent printing of one term (for building student answers)
  const v = k.replace(/([a-z])(\d)/g, (m, x, d) => x + (d === '2' ? '²' : '³'));
  const a = Math.abs(c), body = (v && a === 1 ? '' : String(a)) + v;
  return first ? (c < 0 ? '−' : '') + body : (c < 0 ? ' − ' : ' + ') + body;
};
const join = list => list.map(([c, k], i) => termText(c, k, i === 0)).join('');
const marks = h => Array.from(h.matchAll(/<mark class="sx-t sx-f(\d)">(.*?)<\/mark>/g), m => ({ f: +m[1], t: plain(m[2]).replace(/^[+−] ?/, '') }));

// ── 1. every answer, every level, many seeds ──────────────────────────────
const SEEDS = 160, N = 30, POINTS = 5, perLevel = {}, kinds = {};
const tally = (k) => { kinds[k] = (kinds[k] || 0) + 1; };
for (const level of L.LEVELS) {
  let count = 0;
  for (let s = 0; s < SEEDS; s++) {
    const seed = L.newCode();
    for (const ver of ['A', 'B']) {
      const sh = L.sheet(SK, { seed, level, n: N, ver });
      ok(sh.questions.length === N && sh.questions.every(Boolean), `count: ${sh.code} has ${sh.questions.length} questions`);
      ok(new Set(sh.questions.map(q => q.text)).size === N, `duplicate: ${sh.code} repeats a question`);
      for (const q of sh.questions) {
        count++;
        const tag = `${level} ${sh.code} Q${q.num} ${q.text} = ${q.answerText}`;
        ok(plain(q.html) === q.text, `html: printed question html and text differ: ${tag}`);
        ok(plain(q.answerHtml) === q.answerText, `html: answer html and text differ: ${tag} (${plain(q.answerHtml)})`);
        // value: the printed answer equals the printed question at random points
        for (let k = 0; k < POINTS; k++) { const e = point(); ok(near(evalText(q.answerText, e), evalText(q.text, e)), `answer: printed answer is not equal to the question: ${tag}`); }
        // fully simplified: the answer's terms are exactly the like terms collected here (one per kind, none zero)
        const qt = termsOf(q.text), want = collect(qt), at = termsOf(q.answerText), got = {};
        for (const t of at) { const k = keyOfV(t.v); ok(!(k in got), `simplified: answer repeats the kind ${k || 'number'}: ${tag}`); got[k] = t.c; }
        ok(at.every(t => !t.op), `simplified: answer still has × or ÷: ${tag}`);
        const wk = Object.keys(want);
        ok(wk.every(k => want[k] !== 0), `cancel: a kind of term cancels out: ${tag}`);
        ok(wk.length === Object.keys(got).length && wk.every(k => got[k] === want[k]), `collect: answer is not the like terms collected: ${tag} (want ${JSON.stringify(want)})`);
        ok(wk.length < qt.length, `collect: nothing to collect: ${tag}`);
        ok(qt.every(t => Math.abs(t.c) <= 40) && at.every(t => Math.abs(t.c) <= 60), `numbers: too big: ${tag}`);
        const dg = t => Object.values(t.v).reduce((x, y) => x + y, 0);
        ok(at[0].c > 0 || at.every(t => t.c < 0) || (dg(at[0]) > 1 && at.every(t => t.c < 0 || dg(t) < dg(at[0]))), `order: answer starts with a minus when a positive term could lead: ${tag}`);
        // level rules (from the printed question)
        const letters = new Set(qt.flatMap(t => Object.keys(t.v))), negs = qt.filter(t => t.c < 0).length;
        const powers = qt.some(t => Object.values(t.v).some(e => e > 1)), multi = qt.some(t => Object.keys(t.v).length > 1), ops = qt.some(t => t.op);
        if (level === 'bronze') {
          ok(letters.size === 1 && !powers && !multi && !ops, `bronze: one letter, no powers or products: ${tag}`);
          ok(negs <= 1 && qt[0].c > 0 && at.every(t => t.c > 0), `bronze: at most one minus, positive start and answer: ${tag}`);
        } else if (level === 'silver') {
          ok(letters.size <= 3 && !powers && !multi && !ops, `silver: single letters only, at most three: ${tag}`);
          ok(negs >= 1, `silver: has a negative or subtraction: ${tag}`);
        } else {
          ok(powers || multi || ops, `gold: a power, a two-letter term, or × / ÷ inside: ${tag}`);
          ok(qt.filter(t => t.op).length <= 1, `gold: at most one × or ÷: ${tag}`);
        }
        // worked steps: × and ÷ worked out right, every term coloured, colours consistent, each combine line adds up
        const st = q.steps.map(x => ({ k: x.k, h: x.html || '', t: plain(x.html || x.text || '') }));
        st.filter(x => x.k === 'pre').forEach(x => { const [l, r] = x.t.split(' = '), e = point(); ok(near(evalText(l, e), evalText(r, e)), `steps: wrong × or ÷ ${x.t}: ${tag}`); });
        const col = st.find(x => x.k === 'col'), cm = col ? marks(col.h) : [];
        ok(wk.length < 2 ? !col : cm.length === qt.length, `steps: every term is coloured (one family: no colouring step): ${tag}`);
        const colour = {};
        cm.forEach(m => { const k = keyOfV(factor(m.t).v); if (k in colour) ok(colour[k] === m.f, `colour: one kind, two colours: ${tag}`); colour[k] = m.f; });
        ok(new Set(Object.values(colour)).size === Object.keys(colour).length, `colour: two kinds share a colour: ${tag}`);
        const cmb = st.filter(x => x.k === 'cmb');
        ok(cmb.length === wk.length, `steps: one combine line per kind: ${tag}`);
        if (wk.length < 2) cmb.forEach(x => marks(x.h).forEach(m => { colour[keyOfV(factor(m.t.split(/ [+−] /)[0].replace(/^−/, '')).v)] = m.f; }));
        cmb.forEach(x => {
          const e = point(), parts = x.t.split(' = ');
          if (parts.length === 2) ok(near(evalText(parts[0], e), evalText(parts[1], e)), `steps: combine line does not add up ${x.t}: ${tag}`);
          else ok(/has no like term/.test(x.t), `steps: odd combine line ${x.t}: ${tag}`);
          marks(x.h).forEach(m => { const k = keyOfV(factor(m.t.split(/ [+−] /)[0].replace(/^−/, '')).v); ok(colour[k] === m.f, `colour: combine line colour differs from the colouring step: ${tag}`); });
        });
        marks(q.answerHtml).forEach(m => { const k = keyOfV(factor(m.t.replace(/^−/, '')).v); ok(colour[k] === m.f, `colour: answer colour differs from the colouring step: ${tag}`); });
        if (powers && wk.filter(k => k).length > 1) {
          const ks = wk.filter(k => k).map(k => k.replace(/\d/g, '')), samelet = ks.some((k, i) => ks.indexOf(k) !== i);
          if (samelet) ok(st.some(x => x.k === 'note' && /are not like terms: the powers are different/.test(x.t)), `steps: note on x² and x: ${tag}`);
        }
        if (qt.some((t, i) => qt.some(u => u.written.length > 1 && t.written.length > 1 && keyOfV(t.v) === keyOfV(u.v) && t.written !== u.written)))
          ok(st.some(x => x.k === 'note' && /are like terms/.test(x.t)), `steps: note that ab and ba are like terms: ${tag}`);

        // marking: accepted forms
        ok(q.check(q.answerText).correct, `accept: own answer rejected: ${tag}`);
        ok(q.check(ascii(q.answerText)).correct, `accept: ascii form rejected: ${tag}`);
        const list = at.map(t => [t.c, keyOfV(t.v)]);
        if (list.length > 1) { const rev = join(list.slice().reverse()); ok(q.check(rev).correct, `accept: terms in another order rejected: ${tag} (${rev})`); }
        const starred = ascii(q.answerText).replace(/(\d)([a-z])/, '$1*$2');
        ok(q.check(starred).correct, `accept: 3*x rejected: ${tag} (${starred})`);
        const swapped = q.answerText.replace(/([a-z])([a-z])(?![²³])/, '$2$1');
        if (swapped !== q.answerText) ok(q.check(swapped).correct, `accept: ba for ab rejected: ${tag} (${swapped})`);
        // marking: rejected forms, each with the right hint
        let r;
        if (!ops) { r = q.check(ascii(q.text)); ok(!r.correct && (r.kind === 'simplify' || r.kind === 'baab') && /like terms/.test(r.feedback), `reject: the question itself gets "you still have like terms": ${tag} (${r.kind})`); }
        const lead = list.find(([c, k]) => k);
        if (lead) {   // split one kind into two pieces: 3a + 2a
          const [c, k] = lead, rest = list.filter(x => x !== lead), d = c === -3 ? 2 : -3, split = join([[c - d, k], [d, k]].concat(rest));
          r = q.check(split);
          ok(!r.correct && r.kind === 'simplify' && plain(r.feedback).includes('you still have like terms: ' + termText(c - d, k, true).replace(/^−/, '−')), `split: ${split} gets "you still have like terms": ${tag} (${plain(r.feedback)})`);
        }
        if (list.length > 1 && list[0][1] !== list[1][1]) {   // two kinds added together: 2x² + 7x = 9x²
          const s0 = list[0][0] + list[1][0];
          if (s0) {
            const merged = join([[s0, list[0][1]]].concat(list.slice(2)));
            r = q.check(merged);
            ok(!r.correct && r.kind === 'unlike' && /are not like terms/.test(plain(r.feedback)), `unlike: ${merged} gets "not like terms": ${tag} (${r.kind} ${plain(r.feedback)})`);
            tally('unlike');
          }
        }
        for (const [c, k] of list) {   // a sign slip on one negative term: −x read as +x
          const neg = qt.find(t => keyOfV(t.v) === k && t.c < 0), baab = new Set(qt.filter(t => keyOfV(t.v) === k).map(t => t.written)).size > 1;
          if (!neg || c - 2 * neg.c === 0) continue;
          const wrong = join(list.map(([c2, k2]) => [k2 === k ? c - 2 * neg.c : c2, k2]));
          r = q.check(wrong);
          ok(!r.correct && (r.kind === 'sign' || baab) && (baab || /Check the sign/.test(r.feedback)), `sign: ${wrong} gets "check the sign": ${tag} (${r.kind})`);
          if (r.kind === 'sign') tally('sign');
          break;
        }
        const ones = qt.find(t => Object.keys(t.v).length && Math.abs(t.c) === 1 && !t.op);
        if (ones) {   // x read as 0x
          const k = keyOfV(ones.v), c = want[k], baab = new Set(qt.filter(t => keyOfV(t.v) === k).map(t => t.written)).size > 1;
          if (c - ones.c !== 0 && !baab) {
            const wrong = join(list.map(([c2, k2]) => [k2 === k ? c - ones.c : c2, k2]));
            r = q.check(wrong);
            ok(!r.correct && r.kind === 'one' && /on its own means/.test(r.feedback), `one: ${wrong} gets "x on its own means 1x": ${tag} (${r.kind} ${plain(r.feedback)})`);
            tally('one');
          }
        }
        const pr = qt.find(t => t.op);
        if (pr) {     // × or ÷ ignored: 2x × 3 read as 2x
          const k = keyOfV(pr.v), fx = factor(pr.raw.split(/ [×÷] /)[0]), sign = Math.sign(pr.c), c = want[k] - pr.c + sign * fx.c;
          if (c && keyOfV(fx.v) === k) {
            const wrong = join(list.map(([c2, k2]) => [k2 === k ? c : c2, k2]));
            r = q.check(wrong);
            ok(!r.correct && ['product', 'sign', 'one'].includes(r.kind), `product: ${wrong} gets a hint: ${tag} (${r.kind})`);
            tally('product-' + r.kind);
          }
        }
        r = q.check(ascii(q.answerText) + '+0' + (lead ? lead[1].replace(/\d/g, '') : 'x'));
        ok(!r.correct && r.kind === 'simplify', `zero: a 0 term is not simplified: ${tag}`);
      }
    }
  }
  perLevel[level] = count;
}
ok((kinds['product-product'] || 0) > 3 * ((kinds['product-sign'] || 0) + (kinds['product-one'] || 0)), `product: the "work out 2x × 3 first" hint is the usual one (${JSON.stringify(kinds)})`);

// ── 2. reproducible sheets, versions differ, codes round-trip ─────────────
for (let s = 0; s < 150; s++) {
  const seed = L.newCode(), level = L.LEVELS[s % 3], n = 6 + (s % 25);
  const a = L.sheets(SK, { seed, level, n, v: 4 }), b = L.sheets(SK, { seed, level, n, v: 4 });
  const flat = x => JSON.stringify(x.map(y => y.questions.map(q => q.text + '=' + q.answerText)));
  ok(flat(a) === flat(b), `reproduce: ${seed} ${level} differs on rebuild`);
  for (let v = 1; v < 4; v++) {
    const same = a[v].questions.filter((q, i) => q.text === a[0].questions[i].text).length;
    ok(same <= Math.ceil(n / 3), `versions: version ${a[v].ver} copies version A (${same} of ${n}) ${seed}`);
  }
  const c = L.parseCode(a[1].code);
  ok(c && L.sheet(SK, c).questions.map(q => q.text).join() === a[1].questions.map(q => q.text).join(), `code: sheet from ${a[1].code} differs`);
}

// ── 3. the page's own examples and the hints teachers will see ────────────
const lt = s => Array.from(s.matchAll(/([a-z])(\d?)/g), m => [m[1], +m[2] || 1]);
const t = (c, f, k, n, g) => ({ c, f: lt(f || ''), op: k && { k, n, g: lt(g || '') } });
const Q = (level, ...items) => SK.make(items, level);
const ex = [
  [Q('bronze', t(3, 'a'), t(5, 'a')), '3a + 5a', '8a'],
  [Q('bronze', t(4, 'x'), t(7), t(2, 'x'), t(-3)), '4x + 7 + 2x − 3', '6x + 4'],
  [Q('silver', t(5, 'x'), t(-3, 'y'), t(2, 'x'), t(8, 'y'), t(-1, 'x')), '5x − 3y + 2x + 8y − x', '6x + 5y'],
  [Q('silver', t(7), t(-2, 'm'), t(4), t(-6, 'm')), '7 − 2m + 4 − 6m', '11 − 8m'],
  [Q('gold', t(3, 'x2'), t(2, 'x'), t(-1, 'x2'), t(5, 'x')), '3x² + 2x − x² + 5x', '2x² + 7x'],
  [Q('gold', t(4, 'ab'), t(-2, 'a'), t(3, 'ba'), t(7, 'a')), '4ab − 2a + 3ba + 7a', '7ab + 5a'],
  [Q('gold', t(4, 'x'), t(2, 'x', '×', 3), t(-5)), '4x + 2x × 3 − 5', '10x − 5'],
  [Q('gold', t(6, 'x', '÷', 2), t(5, 'x'), t(-4)), '6x ÷ 2 + 5x − 4', '8x − 4']
];
for (const [q, tx, a] of ex) ok(q && q.text === tx && q.answerText === a, `examples: ${tx} = ${a} (got ${q && q.text} = ${q && q.answerText})`);
const [e1, e2, e3, e4, e5, e6, e7, e8] = ex.map(x => x[0]);
const hint = (q, s) => { const r = q.check(s); return { ...r, t: plain(r.feedback) }; };
let r;
for (const s of ['8a', '8*a', '= 8a', ' 8 a '.replace(' a', 'a')]) ok(e1.check(s).correct, `accept: 3a + 5a should accept "${s}"`);
r = hint(e1, '3a+5a'); ok(r.kind === 'simplify' && r.t.includes('you still have like terms: 3a and 5a'), 'mistake: writing 3a + 5a back gets "you still have like terms: 3a and 5a"');
r = hint(e1, '3a+2a+3a'); ok(r.kind === 'simplify' && r.t.includes('3a, 2a and 3a'), 'mistake: three like terms listed');
r = hint(e1, '8a^2'); ok(r.kind === 'power' && r.t.includes('not a² terms'), 'mistake: 3a + 5a = 8a² gets "only the number in front changes"');
r = hint(e1, '15a'); ok(r.kind === 'wrong' && r.t.includes('3a and 5a'), 'mistake: multiplying the numbers gets "look again at the a terms"');
r = hint(e1, 'a*8'); ok(r.correct || r.kind === 'simplify', 'form: a × 8 is not marked wrong');
for (const s of ['6x+4', '4+6x', '6*x+4', '6x + 4']) ok(e2.check(s).correct, `accept: 4x + 7 + 2x − 3 should accept "${s}"`);
r = hint(e2, '10x'); ok(r.kind === 'unlike' && r.t.includes('Numbers and x terms are not like terms'), 'mistake: 4x + 7 + 2x − 3 = 10x gets "numbers and x terms are not like terms"');
r = hint(e2, '6x+10'); ok(r.kind === 'sign' && r.t.includes('Check the sign: −3 has a minus sign in front'), 'mistake: 6x + 10 gets "check the sign: −3"');
r = hint(e2, '6x+4+0'); ok(r.kind === 'simplify', 'tidy: + 0 is not simplified');
r = hint(e2, '2(3x+2)'); ok(r.kind === 'form' && /brackets/.test(r.t), 'form: 2(3x + 2) has brackets');
r = hint(e2, '6x+7-3'); ok(r.kind === 'simplify' && r.t.includes('you still have like terms: 7 and −3'), 'mistake: numbers not collected');
r = hint(e3, '8x+5y'); ok(r.kind === 'sign' && r.t.includes('Check the sign: −x has a minus sign in front'), 'mistake: 8x + 5y gets "check the sign: −x"');
r = hint(e3, '7x+5y'); ok(r.kind === 'one' && r.t.includes('−x on its own means −1x'), 'mistake: 7x + 5y gets "−x on its own means −1x"');
r = hint(e3, '6x+11y'); ok(r.kind === 'sign' && r.t.includes('−3y'), 'mistake: 6x + 11y gets "check the sign: −3y"');
r = hint(e3, '11xy'); ok(r.kind === 'unlike' && r.t.includes('x and y are not like terms (the letters are different)'), 'mistake: 6x + 5y = 11xy gets "x and y are not like terms"');
r = hint(e3, '6x+5z'); ok(r.kind === 'letter' && r.t.includes('There is no z in this question'), 'mistake: a letter that is not in the question');
r = hint(e3, '6x'); ok(r.kind === 'missing' && r.t.includes('no y term'), 'mistake: a missing kind of term');
r = hint(e3, '6x+5y+2x-2x'); ok(r.kind === 'simplify' && r.t.includes('6x, 2x and −2x'), 'mistake: right value, like terms left');
for (const s of ['11-8m', '-8m+11', '11 − 8m']) ok(e4.check(s).correct, `accept: 7 − 2m + 4 − 6m should accept "${s}"`);
r = hint(e4, '11-4m'); ok(r.kind === 'sign' && r.t.includes('Check the sign: −2m'), 'mistake: 11 − 4m gets "check the sign: −2m"');
r = hint(e4, '11+8m'); ok(!r.correct && r.kind === 'wrong', 'mistake: 11 + 8m is not correct');
r = hint(e4, '3m'); ok(r.kind === 'unlike', 'mistake: numbers and m terms added together');
for (const s of ['2x^2+7x', '2x²+7x', '7x+2x^2', '2*x*x+7x'.replace('2*x*x', '2x^2')]) ok(e5.check(s).correct, `accept: 3x² + 2x − x² + 5x should accept "${s}"`);
r = hint(e5, '9x^2'); ok(r.kind === 'unlike' && r.t.includes('x² and x are not like terms (the powers are different)'), 'mistake: 9x² gets "x² and x are not like terms"');
r = hint(e5, '9x^3'); ok(r.kind === 'unlike' && r.t.includes('x² and x are not like terms'), 'mistake: 9x³ gets "x² and x are not like terms"');
r = hint(e5, '9x'); ok(r.kind === 'unlike' && r.t.includes('x² and x are not like terms'), 'mistake: 9x gets "x² and x are not like terms"');
r = hint(e5, '4x^2+7x'); ok(r.kind === 'sign' && r.t.includes('Check the sign: −x² has a minus sign in front'), 'mistake: 4x² + 7x gets "check the sign: −x²"');
r = hint(e5, '3x^2+7x'); ok(r.kind === 'one' && r.t.includes('−x² on its own means −1x²'), 'mistake: 3x² + 7x gets "−x² means −1x²"');
r = hint(e5, '2x*x+7x'); ok(r.kind === 'simplify' && r.t.includes('not a single term'), 'tidy: 2x × x is not simplified');
r = hint(e5, '2xx+7x'); ok(r.kind === 'simplify', 'tidy: 2xx is not simplified');
for (const s of ['7ab+5a', '7ba+5a', '5a+7ab', '7*a*b+5a']) ok(e6.check(s).correct, `accept: 4ab − 2a + 3ba + 7a should accept "${s}"`);
r = hint(e6, '4ab+3ba+5a'); ok(r.kind === 'baab' && r.t.includes('ab and ba are like terms (b × a = a × b)') && r.t.includes('4ab and 3ba'), 'mistake: 4ab + 3ba + 5a gets "ab and ba are like terms"');
r = hint(e6, '4ab+5a'); ok(r.kind === 'baab' && r.t.includes('ab and ba are like terms'), 'mistake: leaving out the ba term gets "ab and ba are like terms"');
r = hint(e6, '12a+7ab'.replace('12a', '9a')); ok(r.kind === 'sign' && r.t.includes('−2a'), 'mistake: 7ab + 9a gets "check the sign: −2a"');
r = hint(e6, '12ab'); ok(r.kind === 'unlike' && r.t.includes('ab and a are not like terms (the letters are different)'), 'mistake: 12ab gets "ab and a are not like terms"');
for (const s of ['10x-5', '-5+10x']) ok(e7.check(s).correct, `accept: 4x + 2x × 3 − 5 should accept "${s}"`);
r = hint(e7, '6x-2'); ok(r.kind === 'product' && r.t.includes('Work out 2x × 3 first: it is one term, 6x'), 'mistake: 4x + 2x × 3 − 5 = 6x − 2 gets "work out 2x × 3 first"');
r = hint(e7, '6x-5'); ok(r.kind === 'product' && r.t.includes('2x × 3'), 'mistake: ignoring × 3 gets "work out 2x × 3 first"');
r = hint(e7, '4x+6x-5'); ok(r.kind === 'simplify' && r.t.includes('4x and 6x'), 'mistake: 4x + 6x − 5 still has like terms');
r = hint(e7, '4x+2x*3-5'); ok(r.kind === 'simplify', 'mistake: the question with × typed is not simplified');
r = hint(e8, '11x-4'); ok(r.kind === 'product' && r.t.includes('Work out 6x ÷ 2 first: it is one term, 3x'), 'mistake: 6x ÷ 2 read as 6x gets "work out 6x ÷ 2 first"');
r = hint(e8, '8x-4'); ok(r.correct, 'accept: 8x − 4');
r = hint(e8, '6x/2+5x-4'); ok(r.kind === 'parse' && /without dividing/.test(r.t), 'parse: a typed / gets a friendly error');
for (const [s, re] of [['', /Type/], ['6x+', /stops too early/], ['6x++4', /Two signs/], ['x6+4', /number first/], ['6x+4)', /closing/]]) {
  r = e2.check(s); ok(!r.correct && r.kind === 'parse' && re.test(r.feedback), `parser-errors: "${s}" gives a friendly error (${r.feedback})`);
}
for (let i = 0; i < 4000; i++) {                 // fuzz the checker: never throws, always explains
  const chars = '0123456789xyab+-*^()² −'; let s = ''; const len = 1 + Math.floor(rnd() * 16);
  for (let j = 0; j < len; j++) s += chars[Math.floor(rnd() * chars.length)];
  let res; try { res = ex[i % ex.length][0].check(s); } catch (e) { res = null; }
  ok(res && typeof res.feedback === 'string' && res.feedback.length > 0, `fuzz: check("${s}") threw or gave no feedback`);
}
// worked solutions of the page's gold example: colour, group, combine
const s5 = e5.steps.map(x => plain(x.html || x.text));
ok(s5.includes('Colour the like terms') && s5.includes('Group them') && s5.includes('Combine each colour'), 'solutions: colour, group, combine headings');
ok(s5.includes('3x² + 2x − x² + 5x') && s5.includes('3x² − x² + 2x + 5x') && s5.includes('3x² − x² = 2x²') && s5.includes('2x + 5x = 7x'), `solutions: 3x² + 2x − x² + 5x worked (${s5.join(' | ')})`);
ok(e6.steps.some(x => x.k === 'note' && x.text === 'ab and ba are like terms: b × a is the same as a × b.'), 'solutions: the ab and ba note');
ok(e7.steps.some(x => plain(x.html || '') === '2x × 3 = 6x'), 'solutions: 2x × 3 = 6x worked out first');

// ── 4. small, private, offline ───────────────────────────────────────────
const src = fs.readFileSync(path.join(DIR, 'simplifying-expressions.js'), 'utf8');
ok(Buffer.byteLength(src) <= 16 * 1024, `size: simplifying-expressions.js is ${Buffer.byteLength(src)} bytes (budget 16 KB)`);
for (const bad of ['localStorage', 'sessionStorage', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'indexedDB', 'http://', 'https://', 'eval(', 'new Function'])
  ok(!src.includes(bad), `privacy: simplifying-expressions.js uses ${bad}`);

console.log(`simplifying: ${perLevel.bronze} bronze, ${perLevel.silver} silver, ${perLevel.gold} gold questions verified (value at ${POINTS} points, like terms collected independently, colours, hints)`);
console.log('hint checks:', JSON.stringify(kinds));
console.log(pass + '/' + (pass + fail) + ' checks passed');
process.exit(fail ? 1 : 0);
