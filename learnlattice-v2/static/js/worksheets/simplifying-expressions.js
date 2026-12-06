/* Skill #5: simplifying expressions, collecting like terms (Grades 6–8). Bronze one letter, silver two or three letters
 and negatives, gold x² and x, ab and ba, one × or ÷ inside. The engine compares values; this file judges "fully
 simplified", names the slip, colours each family. Tests: tests/worksheets-simplifying.test.js */
(() => {
'use strict';
var L = typeof module !== 'undefined' && module.exports ? require('./engine.js') : window.LLWS;
var P = L.P, mono = L.mono, MI = L.MINUS;
// term {c, f: [[letter, power]] as written (ba stays ba), op: {k: × or ÷, n, g}}: 2x × 3
const lt = s => Array.from((s || '').matchAll(/([a-z])(\d?)/g), m => [m[1], +m[2] || 1]);
const T = (c, f, k, n, g) => ({ c, f: lt(f), op: k && { k, n, g: lt(g) } });
const r9 = r => r.int(1, 9), s9 = r => r.sign(0.5) * r.int(1, 9);
var ONE = ['x', 'x', 'a', 'y', 'n', 'm', 'p', 't'], ANY = ['x', 'y', 'a', 'b', 'm', 'n', 'p', 't', 'k', 'w'];
var PAIRS = ['xy', 'ab', 'mn', 'pq', 'st', 'xy'], TRIPLES = ['abc', 'xyz', 'pqr', 'abc'];
function S(r, a, firstPos) { // shuffle; firstPos: a positive term first
  for (var i = a.length - 1; i > 0; i--) { var j = r.int(0, i), t = a[i]; a[i] = a[j]; a[j] = t; }
  var k = a.findIndex(t => t.c > 0); if (firstPos && k > 0) a.unshift(a.splice(k, 1)[0]);
  return a;
}
const tpl = (w, make) => ({ w, make });
var levels = {
  bronze: { label: 'Bronze', templates: [
    tpl(2, r => { var x = r.pick(ONE); return [T(r9(r), x), T(r9(r), x)]; }),
    tpl(1, r => { var x = r.pick(ONE); return [T(r9(r), x), T(r.int(1, 6), x), T(r.int(1, 6), x)]; }),
    tpl(5, r => { var x = r.pick(ONE), b = r.int(4, 12), a = T(r9(r), x), c = T(r9(r), x), B = T(b), d = T(r.sign(0.6) * r.int(1, b - 1));
      return r.pick([[a, B, c, d], [B, a, d, c], [a, c, B, d], [a, B, d, c]]); }),
    tpl(3, r => { var x = r.pick(ONE); return S(r, [T(r9(r), x), T(r9(r)), T(r9(r), x)], 1); }),
    tpl(2, r => { var x = r.pick(ONE), a = r.int(4, 9); return [T(a, x), T(r.int(1, 6), x), T(-r.int(1, a - 1), x)]; }),
    tpl(1, r => { var x = r.pick(ONE); return S(r, [T(1, x), T(r.int(2, 9), x), T(r9(r))], 1); })
  ] },
  silver: { label: 'Silver', templates: [
    tpl(4, r => { var p = r.pick(PAIRS); return S(r, [T(r9(r), p[0]), T(r9(r), p[0]), T(-r.int(1, 5), p[0]), T(s9(r), p[1]), T(s9(r), p[1])], 1); }),
    tpl(3, r => { var x = r.pick(ANY); return S(r, [T(r.int(2, 12)), T(-r9(r), x), T(s9(r)), T(-r9(r), x)]); }),
    tpl(3, r => { var p = r.pick(PAIRS); return S(r, [T(r9(r), p[0]), T(s9(r), p[1]), T(s9(r)), T(s9(r), p[0]), T(s9(r), p[1])], 1); }),
    tpl(2, r => S(r, Array.from(r.pick(TRIPLES).repeat(2), x => T(r.sign(0.5) * r.int(1, 7), x)), 1)),
    tpl(2, r => { var p = r.pick(PAIRS); return [T(-r9(r), p[0]), T(r9(r), p[1]), T(r9(r), p[0]), T(-r9(r), p[1])]; })
  ] },
  gold: { label: 'Gold', templates: [
    tpl(3, r => { var x = r.pick(ANY); return S(r, [T(r.int(2, 6), x + 2), T(r9(r), x), T(r.sign(0.5) * r.int(1, 5), x + 2), T(s9(r), x)], 1); }),
    tpl(2, r => { var p = r.pick(PAIRS); return S(r, [T(r.int(2, 6), p), T(s9(r), p[0]), T(r.sign(0.5) * r.int(1, 5), p[1] + p[0]), T(s9(r), p[0])], 1); }),
    tpl(2, r => { var x = r.pick(ANY), b = r.int(2, 5), n = r.int(2, 4); return S(r, [T(r9(r), x), r.int(0, 2) ? T(b, x, '×', n) : T(n, '', '×', b, x), T(s9(r)), T(s9(r), x)], 1); }),
    tpl(2, r => { var x = r.pick(ANY), n = r.int(2, 4); return S(r, [T(n * r.int(2, 5), x, '÷', n), T(s9(r), x), T(s9(r))], 1); }),
    tpl(2, r => { var p = r.pick(PAIRS); return S(r, [T(r.int(2, 7), p), T(r9(r), p[0]), T(-r.int(1, 5), p), T(s9(r), p[1]), T(s9(r), p[0])], 1); }),
    tpl(1, r => { var p = r.pick(PAIRS), a = p[0] + '2' + p[1], b = p[0] + p[1] + '2'; return S(r, [T(r.int(2, 7), a), T(r.int(1, 6), b), T(-r.int(1, 5), a), T(r.sign(0.5) * r.int(1, 6), b)], 1); }),
    tpl(1, r => { var p = r.pick(PAIRS); return S(r, [T(r.int(2, 4), p[0], '×', r.int(2, 4), p[1]), T(s9(r), p), T(s9(r), p[0])], 1); }),
    tpl(1, r => { var x = r.pick(ANY); return [T(-r.int(1, 5), x + 2), T(r9(r), x), T(s9(r)), T(r.int(2, 9), x + 2), T(s9(r), x), T(s9(r))]; })
  ] }
};

// Rendering: h=1 gives <i>x</i><sup>2</sup>, h=0 plain text (x²)
const lets = (f, h) => f.map(([x, e]) => h ? '<i>' + x + '</i>' + (e > 1 ? '<sup>' + e + '</sup>' : '') : x + (e > 1 ? '  ²³'[e] : '')).join('');
const fac = (c, f, h) => (f.length && Math.abs(c) === 1 ? '' : Math.abs(c)) + lets(f, h);
const itemOut = (t, h) => fac(t.c, t.f, h) + (t.op ? ' ' + t.op.k + ' ' + fac(t.op.n, t.op.g, h) : '');
const sgn = (c, i) => i ? (c < 0 ? ' ' + MI + ' ' : ' + ') : c < 0 ? MI : '';
const sp = s => '<span class="ws-m">' + s + '</span>';
const mk = (fam, s) => '<mark class="sx-t sx-f' + fam % 6 + '">' + s + '</mark>';
const ent = k => Object.entries(L.varsOf(k));
const name = k => k ? sp(lets(ent(k), 1)) : 'number';
const signed = t => sp((t.c < 0 ? MI : '') + fac(t.c, t.f, 1));
const andList = a => a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const times = w => w.split('').join(' × ');

function value(t) { // {c, key, f, w: letters as written}
  var v = {}, c = t.c;
  t.f.concat(t.op ? t.op.g : []).forEach(([x, e]) => { v[x] = (v[x] || 0) + e; });
  if (t.op) c = t.op.k === '×' ? c * t.op.n : c / t.op.n;
  var key = L.keyOf(v), f = t.op ? ent(key) : t.f;
  return { c, key, f, w: f.map(x => x[0]).join('') };
}

function build(items, level) {
  var vals = items.map(value), order = [], fam = {}, A = {};
  vals.forEach(v => { if (!fam[v.key]) { fam[v.key] = []; order.push(v.key); } fam[v.key].push(v); A = P.add(A, P.mono(v.c, L.varsOf(v.key))); });
  if (order.some(k => !A[k]) || order.length === items.length) return null;
  if (vals.some(v => Math.abs(v.c) > 40 || v.c % 1) || order.some(k => Math.abs(A[k]) > 60)) return null;
  var neg = items.filter(t => t.c < 0).length, fi = k => order.indexOf(k), steps = [], n = 0, i, j;
  if (level === 'bronze' && (neg > 1 || items[0].c < 0 || order.some(k => A[k] < 0))) return null;
  if (level === 'silver' && !neg) return null;
  const head = text => steps.push({ k: 'head', text }), step = (k, html) => steps.push({ k, html: sp(html) });
  var prods = items.filter(t => t.op);
  if (prods.length) {
    head('Work out × and ÷ first');
    prods.forEach(t => { var v = value(t); step('pre', itemOut(t, 1) + ' = ' + fac(v.c, v.f, 1)); });
  }
  var one = order.length < 2;
  if (!one) head('Colour the like terms');
  if (!one) step('col', vals.map((v, i) => (i ? ' ' : '') + mk(fi(v.key), sgn(v.c, i).trim() + (i ? ' ' : '') + fac(v.c, v.f, 1))).join(''));
  order.forEach(k => {
    var ws = fam[k].map(v => v.w).filter((w, i, a) => a.indexOf(w) === i);
    if (ws.length > 1) steps.push({ k: 'note', text: ws[0] + ' and ' + ws[1] + ' are like terms: ' + times(ws[1]) + ' is the same as ' + times(ws[0]) + '.' });
  });
  for (i = 0; i < order.length; i++) for (j = i + 1; j < order.length; j++) {
    var a = L.varsOf(order[i]), b = L.varsOf(order[j]);
    if (order[i] && Object.keys(a).join() === Object.keys(b).join())
      steps.push({ k: 'note', text: L.text(mono(1, a)) + ' and ' + L.text(mono(1, b)) + ' are not like terms: the powers are different, so they get different colours.' });
  }
  if (order.flatMap(k => fam[k]).some((v, i) => v !== vals[i])) {
    head('Group them');
    step('grp', order.map((k, gi) => (gi ? ' ' : '') + mk(gi, fam[k].map((v, j) => sgn(v.c, n++).slice(j || !gi ? 0 : 1) + fac(v.c, v.f, 1)).join(''))).join(''));
  }
  head(one ? 'Combine the like terms' : 'Combine each colour');
  const res = (k, lead) => (lead && A[k] < 0 ? MI : '') + fac(A[k], ent(k), 1);
  order.forEach((k, gi) => {
    var g = fam[k];
    if (g.length === 1) steps.push({ k: 'cmb', html: sp(mk(gi, res(k, 1))) + ' <span class="ws-note">has no like term, so it stays</span>' });
    else step('cmb', mk(gi, g.map((v, i) => sgn(v.c, i) + fac(v.c, v.f, 1)).join('')) + ' = ' + mk(gi, res(k, 1)));
  });
  // answer order: powers down, number last, a positive lead
  var deg = k => k ? P.degree(k) : -1, ak = order.slice().sort((a, b) => deg(b) - deg(a)), p = ak.findIndex(k => A[k] > 0);
  if (p > 0 && (deg(ak[0]) < 2 || deg(ak[p]) === deg(ak[0]))) ak.unshift(ak.splice(p, 1)[0]);
  var q = {
    items, text: items.map((t, i) => sgn(t.c, i) + itemOut(t, 0)).join(''), html: sp(items.map((t, i) => sgn(t.c, i) + itemOut(t, 1)).join('')),
    answer: A, order, ak, fam, answerText: L.text({ t: 'sum', items: ak.map(k => mono(A[k], L.varsOf(k))) }),
    answerHtml: sp(ak.map((k, i) => (i ? sgn(A[k], 1) : '') + mk(fi(k), res(k, !i))).join('')), steps
  };
  q.check = input => check(q, input);
  return q;
}

// Marking
const norm = s => String(s == null ? '' : s).trim().replace(/^=+/, '').replace(/[−–—﹣－]/g, '-').replace(/[×·⋅∙]/g, '*')
  .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '').toLowerCase();
const disp = p => sp(p.replace(/^\+/, '').replace(/-/g, MI).replace(/\*/g, ' × ').replace(/([a-z])/g, '<i>$1</i>').replace(/\^(\d)/g, '<sup>$1</sup>'));
function pieces(input) { // the student's terms (no brackets)
  var s = norm(input), out = [], st = 0;
  for (var i = 1; i < s.length; i++) if (/[+-]/.test(s[i]) && !/[*^+-]/.test(s[i - 1])) { out.push(s.slice(st, i)); st = i; }
  out.push(s.slice(st));
  return out.map(p => {
    var r = L.parse(p), k = r.ok ? Object.keys(r.poly) : [], w = p.replace(/[^a-z]/g, '');
    return { p, k: k.length === 1 ? k[0] : null, w, messy: r.unsimplified || /([a-z]).*\1/.test(w) };
  });
}
const no = (kind, feedback) => ({ correct: false, kind, feedback });
function check(q, input) {
  var r = L.parse(input);
  if (!r.ok) return no('parse', r.error);
  if (!P.eq(r.poly, q.answer)) return diagnose(q, r.poly);
  if (r.brackets) return no('form', 'The value is right. Now write it as separate terms, with no brackets.');
  var ps = pieces(input), by = {}, zero = ps.find(p => p.k === null), messy = ps.find(p => p.messy), k;
  const right = 'The value is right, but ';
  if (zero) return no('simplify', right + 'leave out ' + disp(zero.p) + ': a term worth 0 does not need writing.');
  if (messy) return no('simplify', right + disp(messy.p) + ' is not a single term yet. Work it out, like <i>x</i> × <i>x</i> = <i>x</i><sup>2</sup>.');
  ps.forEach(p => (by[p.k] = by[p.k] || []).push(p));
  for (k in by) if (by[k].length > 1) {
    var g = by[k], ws = g.map(p => p.w).filter((w, i, a) => a.indexOf(w) === i), list = andList(g.map(p => disp(p.p)));
    if (ws.length > 1) return no('baab', right + disp(ws[0]) + ' and ' + disp(ws[1]) + ' are like terms (' + times(ws[1]) + ' = ' + times(ws[0]) + '), so ' + list + ' still need collecting into one term.');
    return no('simplify', right + 'you still have like terms: ' + list + '. Collect them into one term.');
  }
  return { correct: true, feedback: 'Correct!' };
}

function diagnose(q, Sp) {
  var A = q.answer, order = q.order, sv = k => Sp[k] || 0, k, j;
  var qs = order.join(''), odd = Object.keys(Sp).join('').match(/[a-z]/g)?.find(x => !qs.includes(x));
  if (odd) return no('letter', 'There is no ' + name(odd) + ' in this question. Check your letters.');
  // two kinds of term added together
  var missing = order.filter(k => !(k in Sp));
  for (k in Sp) if (missing.length && sv(k) !== (A[k] || 0) && sv(k) === (A[k] || 0) + missing.reduce((s, m) => s + A[m], 0)) {
    var two = (k in A ? [k] : []).concat(missing).sort((a, b) => order.indexOf(a) - order.indexOf(b)), k1 = two[0], k2 = two[1];
    if (two.length < 2) return no('power', 'Only the number in front changes when you collect like terms: the ' + name(k1) + ' terms make ' + name(k1) + ' terms, not ' + (k ? name(k) + ' terms' : 'a number') + '.');
    if (k1 && k2) return no('unlike', name(k1) + ' and ' + name(k2) + ' are not like terms (the ' + (Object.keys(L.varsOf(k1)).join() === Object.keys(L.varsOf(k2)).join() ? 'powers' : 'letters') +
      ' are different), so they cannot be added together. Collect each kind separately.');
    var x = name(k1 || k2);
    return no('unlike', 'Numbers and ' + x + ' terms are not like terms, so a number cannot join the ' + x + ' terms. Keep them apart.');
  }
  for (var i = 0; i < order.length; i++) {
    k = order[i];
    var want = A[k], got = sv(k), fam = q.fam[k], nm = name(k), list = andList(fam.map(signed));
    if (got === want) continue;
    var ws = fam.map(v => v.w).filter((w, j, a) => a.indexOf(w) === j);
    if (ws.length > 1 && ws.some(w => fam.filter(v => v.w === w).reduce((s, v) => s + v.c, 0) === got))
      return no('baab', disp(ws[0]) + ' and ' + disp(ws[1]) + ' are like terms (' + times(ws[1]) + ' = ' + times(ws[0]) + '), so ' + list + ' all go together.');
    if (!(k in Sp)) return no('missing', 'Your answer has no ' + nm + ' term. The ' + nm + ' terms are ' + list + ': collect them too.');
    for (j = 0; j < fam.length; j++) {
      var v = fam[j];
      if (got === want - 2 * v.c) return no('sign', v.c < 0 ? 'Check the sign: ' + signed(v) + ' has a minus sign in front, so it is taken away.' :
        'Check the sign: ' + sp('+' + fac(v.c, v.f, 1)) + ' is added. A minus sign belongs only to the term straight after it.');
    }
    var one = fam.find(v => k && Math.abs(v.c) === 1 && got === want - v.c);
    if (one) return no('one', signed(one) + ' on its own means ' + sp((one.c < 0 ? MI : '') + '1' + lets(one.f, 1)) + ', so it counts as one ' + nm + '.');
    var pr = q.items.find(t => t.op && value(t).key === k);
    if (pr) { var pv = value(pr); return no('product', 'Work out ' + sp(itemOut(pr, 1)) + ' first: it is one term, ' + sp(fac(pv.c, pv.f, 1)) + '.'); }
    return no('wrong', 'Look again at the ' + nm + ' terms: ' + list + '. Add them up, keeping each sign with its term.');
  }
  for (k in Sp) if (!(k in A)) return no('extra', 'There should be no ' + name(k) + ' term in the answer. Only like terms can be added together.');
  return no('wrong', 'Not quite. Check each kind of term again.');
}

var CL = 'Simplify by collecting like terms.';
L.register({
  id: 'simplifying-expressions',
  title: 'Simplifying expressions',
  instruction: { bronze: CL, silver: CL, gold: 'Simplify fully.' },
  tip: 'Type <kbd>x^2</kbd> for x² and <kbd>ab</kbd> for a × b.',
  levels, make: build
});
})();
