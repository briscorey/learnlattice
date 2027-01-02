/* Question set: powers, index laws, roots and standard form. Makers for all five parts, plus reasoning questions and key words. */
(function () { 'use strict';
/* helpers: num() writes a number, mk() builds a question from real slips (no two equal answers, by value) */
var M = '\u2212', SIGNED = false,
  NAMES = ['Amara', 'Kenji', 'Sofia', 'Omar', 'Lin', 'Priya', 'Mateo', 'Zainab', 'Aiko', 'Tariq', 'Leila', 'Diego', 'Hana', 'Kofi', 'Ingrid', 'Ravi', 'Mei', 'Yusuf', 'Chloe', 'Tane', 'Nia', 'Ivan', 'Thandi', 'Minh', 'Jonas', 'Fatima', 'Lucas', 'Sione'];
function num(v) { v = Math.round(v * 1e6) / 1e6; var s = String(Math.abs(v)); if (Math.abs(v) >= 10000) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); return (v < 0 ? M : '') + s; }
function mk(q, a, c, x, o) {
  o = o || {}; var f = o.f || (typeof a === 'string' ? String : num), seen = {}, w = [], whole = typeof a === 'number' && Math.abs(a - Math.round(a)) < 1e-9;
  function key(v) { return typeof v === 'number' ? 'v' + Math.round(v * 1e6) : Array.isArray(v) && !o.same ? 'v' + Math.round(v[0] / v[1] * 1e6) : LLG.text(f(v)); }
  function add(v, why) {
    if (w.length > 2 || v == null) return;
    if (typeof v === 'number' && (!isFinite(v) || (v <= 0 && !SIGNED && !(v === 0 && o.zero)) || (o.max && v > o.max) || (o.money && Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) || (whole && !o.dec && Math.abs(v - Math.round(v)) > 1e-9) || Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6)) return;
    if (Array.isArray(v) && (!(v[0] > 0) || !(v[1] > 0) || v[0] % 1 || v[1] % 1)) return;
    var k = key(v); if (seen[k]) return; seen[k] = 1; w.push([f(v), why]);
  }
  seen[key(a)] = 1; c.forEach(function (z) { add(z[0], z[1]); });
  if (typeof a === 'number') [1, -1, 2, -2, 3, -3, 4].forEach(function (k) { add(a + k * (o.up || 1), 'Close, but not right. Check each step again.'); });
  if (Array.isArray(a)) [[a[0] + 1, a[1]], [a[0], a[1] + 1], [a[0] + 2, a[1]], [a[0], a[1] + 2]].forEach(function (z) { add(z, 'Close, but not right. Check each step again.'); });
  return {q: q, a: f(a), w: w, x: x};
}
function ask(r, e) { return r.pick(['Work out ' + e + '.', 'What is ' + e + '?', 'What is the value of ' + e + '?', 'Find ' + e + '.']); }
/* a power; x: choices that are text */
function pw(b, n) { return b + '<sup>' + (n < 0 ? M + -n : n) + '</sup>'; }
function tx(q, a, c, x) { return mk(q, a, c, x); }
function sf(d, n) { return String(d) + ' × ' + pw(10, n); }
function small(d, n) { var s = String(Math.round(d * 10)).replace(/0$/, ''); return '0.' + Array(n).join('0') + s; }   /* d × 10^-n */
var NO = 'You cannot know';
LLG.pack({id: 'indices', name: 'Powers and standard form', subject: 'maths', grades: '7 to 9',
cats: [{id: 'powers', name: 'Powers'}, {id: 'laws', name: 'Index laws'}, {id: 'zero', name: 'Zero and below'}, {id: 'roots', name: 'Roots'}, {id: 'standard', name: 'Standard form'}],
gen: {
powers: function (r, l) {
  var b, n, v;
  return r.pick([[
    function () { n = r.int(2, 3); b = n === 2 ? r.int(3, 12) : r.pick([2, 3, 4, 5, 10]); v = Math.pow(b, n); return mk(ask(r, pw(b, n)), v, [[b * n, 'That is ' + b + ' × ' + n + '. The small ' + n + ' tells you how many ' + b + 's to multiply.'], [v * b, 'One ' + b + ' too many.'], [v / b, 'One ' + b + ' is missing.'], [b + n, 'Do not add. Multiply the ' + b + 's.']], Array(n + 1).join(b + ' × ').slice(0, -3) + ' = ' + num(v) + '.'); },
    function () { b = r.int(2, 9); n = r.int(3, 6); if (b === n) b++; return tx('Write ' + Array(n + 1).join(b + ' × ').slice(0, -3) + ' as a power.', pw(b, n), [[pw(n, b), 'The base is the number that you multiply: ' + b + '.'], [b + ' × ' + n, 'This is adding ' + b + ' again and again, not multiplying.'], [pw(b, n - 1), 'Count the ' + b + 's again.'], [pw(b, n + 1), 'Count the ' + b + 's again.']], 'There are ' + n + ' of them, so the index is ' + n + '.'); }
  ], [
    function () { var z = r.pick([[2, 4], [2, 5], [2, 6], [3, 4], [10, 4], [10, 5], [10, 6], [5, 4]]); b = z[0]; n = z[1]; v = Math.pow(b, n); return mk(ask(r, pw(b, n)), v, [[b * n, 'That is ' + b + ' × ' + n + '.'], [v / b, 'One ' + b + ' is missing.'], [v * b, 'One ' + b + ' too many.'], [Math.pow(n, b), 'That is ' + n + ' to the power of ' + b + '.']], Array(n + 1).join(b + ' × ').slice(0, -3) + ' = ' + num(v) + '.'); },
    function () { var z = r.pick([[2, 5], [2, 6], [2, 7], [3, 4], [3, 5], [2, 8], [3, 6]]); b = z[0]; n = z[1]; var f = r.chance(.5); return tx('Which is larger: ' + (f ? pw(b, n) + ' or ' + pw(n, b) : pw(n, b) + ' or ' + pw(b, n)) + '?', pw(b, n), [[pw(n, b), pw(n, b) + ' = ' + num(Math.pow(n, b)) + ', but ' + pw(b, n) + ' = ' + num(Math.pow(b, n)) + '.'], ['They are equal', 'Work out both. They are different.'], [NO, 'You can: work out both powers.']], pw(b, n) + ' = ' + num(Math.pow(b, n)) + ' and ' + pw(n, b) + ' = ' + num(Math.pow(n, b)) + '.'); },
    function () { var T = r.pick([['box', 'boxes', 'bags', 'bag', 'sweets'], ['street', 'streets', 'houses', 'house', 'cats'], ['shelf', 'shelves', 'tins', 'tin', 'biscuits'], ['team', 'teams', 'bags', 'bag', 'balls']]); b = r.int(3, 10); return mk('There are ' + b + ' ' + T[1] + '. Each ' + T[0] + ' has ' + b + ' ' + T[2] + ', and each ' + T[3] + ' has ' + b + ' ' + T[4] + '. How many ' + T[4] + '?', b * b * b, [[3 * b, 'Multiply, do not add: ' + b + ' × ' + b + ' × ' + b + '.'], [b * b, 'That is the number of ' + T[2] + '. Multiply by ' + b + ' once more.'], [b * b * 3, 'The last step is × ' + b + ', not × 3.']], pw(b, 3) + ' = ' + b * b * b + '.'); }
  ], [
    function () { var z = r.pick([[2, 6], [2, 7], [2, 5], [3, 4], [3, 5], [10, 7], [5, 3], [4, 3], [2, 8], [7, 2], [6, 3], [10, 5]]); b = z[0]; n = z[1]; v = Math.pow(b, n); return mk(b + '<sup>□</sup> = ' + num(v) + '. What number is in the box?', n, [[v / b > 60 ? n + 3 : v / b, 'The box is not ' + num(v) + ' ÷ ' + b + '. Count how many ' + b + 's you multiply.'], [n - 1, pw(b, n - 1) + ' = ' + num(v / b) + '. Too small.'], [n + 1, pw(b, n + 1) + ' = ' + num(v * b) + '. Too large.']], 'Multiply ' + b + 's until you reach ' + num(v) + '. You need ' + n + '.'); },
    function () { n = r.int(5, 9); b = r.pick([2, 2, 3]); if (b === 3) n = r.int(4, 6); var w = b === 2 ? 'twice' : 'three times', T = r.pick(['A video has 1 view. Every hour it has ' + w + ' as many.', 'One plant covers 1 m² of a lake. Every day it covers ' + w + ' as much.', 'A tank has 1 cell. Every hour it has ' + w + ' as many.']); v = Math.pow(b, n); return mk(T + ' What is the number after ' + n + (/day/.test(T) ? ' days' : ' hours') + '?', v, [[b * n, 'That adds ' + b + ' each time. Here you multiply by ' + b + '.'], [v / b, 'One step is missing.'], [v * b, 'One step too many.']], 'Each step is × ' + b + ', and there are ' + n + ' steps: ' + pw(b, n) + ' = ' + num(v) + '.'); },
    function () { var z = r.pick([[4, 3, 2, 6], [9, 2, 3, 4], [8, 2, 2, 6], [25, 2, 5, 4], [4, 4, 2, 8], [27, 2, 3, 6], [16, 2, 2, 8], [100, 3, 10, 6], [9, 3, 3, 6], [4, 5, 2, 10]]); var q = r.pick(['Which power is equal to ', 'Which one has the same value as ', 'Which of these powers is equal to ']); return tx(q + pw(z[0], z[1]) + '?', pw(z[2], z[3]), [[pw(z[2], z[3] + 1), 'One ' + z[2] + ' too many.'], [pw(z[2], z[3] - 1), 'One ' + z[2] + ' is missing.'], [pw(z[1], z[0]), 'You cannot swap the base and the index.']], z[0] + ' = ' + pw(z[2], z[3] / z[1]) + ', so ' + pw(z[0], z[1]) + ' = ' + pw(z[2], z[3]) + '.'); }
  ]][l - 1])();
},
laws: function (r, l) {
  var b = r.pick([2, 3, 5, 7, 10, 'x', 'a']), m = r.int(3, 9), n = r.int(2, 6), k = r.int(2, 4), S = typeof b === 'number', e;
  function W(s) { return r.pick(['Write ' + s + ' as a single power.', 'Simplify ' + s + '.', 'Which single power is equal to ' + s + '?']); }
  return r.pick([[
    function () { if (m * n === m + n) m++; e = m + n; return tx(W(pw(b, m) + ' × ' + pw(b, n)), pw(b, e), [[pw(b, m * n), 'You multiplied the indices. When you multiply powers, add them.'], [S ? pw(b * b, e) : '2' + pw(b, e), 'The base stays ' + b + '.'], [pw(b, Math.abs(m - n) || e + 1), 'You subtracted. That is for dividing.'], [pw(b, e + 1), 'Check the sum again.'], [pw(b, e - 1), 'Check the sum again.']], m + ' + ' + n + ' = ' + e + ', so the answer is ' + pw(b, e) + '.'); }
  ], [
    function () { m = n + r.int(2, 6); e = m - n; return tx(W(pw(b, m) + ' ÷ ' + pw(b, n)), pw(b, e), [[m % n ? pw(b, m + n) : pw(b, m / n), m % n ? 'You added. When you divide, subtract.' : 'You divided the indices. Subtract them.'], [pw(1, e), 'The base stays ' + b + '. Only the index changes.'], [pw(b, m + n), 'You added. When you divide, subtract.'], [pw(b, e + 1), 'Check the subtraction again.']], m + ' ' + M + ' ' + n + ' = ' + e + ', so the answer is ' + pw(b, e) + '.'); },
    function () { m = r.int(2, 6); n = r.int(2, 5); if (m === 2 && n === 2) n = 3; e = m * n; return tx(W('(' + pw(b, m) + ')<sup>' + n + '</sup>'), pw(b, e), [[pw(b, m + n), 'You added. This is ' + pw(b, m) + ' used ' + n + ' times, so multiply.'], [pw(b, Math.pow(m, n) > 99 ? e + 2 : Math.pow(m, n)), 'The index is ' + m + ' × ' + n + '.'], [S ? pw(b * n, m) : n + pw(b, m), 'The ' + n + ' is an index. It does not multiply the base.'], [pw(b, e + 1), 'Check ' + m + ' × ' + n + ' again.']], m + ' × ' + n + ' = ' + e + ', so the answer is ' + pw(b, e) + '.'); }
  ], [
    function () { e = m + n - k; return tx(W('(' + pw(b, m) + ' × ' + pw(b, n) + ') ÷ ' + pw(b, k)), pw(b, e), [[pw(b, m + n + k), 'The last step is a division, so subtract ' + k + '.'], [pw(b, m * n - k), 'Add the first two indices. Do not multiply them.'], [pw(b, m + n), 'You forgot to divide by ' + pw(b, k) + '.'], [pw(b, e + 1), 'Check ' + m + ' + ' + n + ' ' + M + ' ' + k + ' again.']], m + ' + ' + n + ' ' + M + ' ' + k + ' = ' + e + '.'); },
    function () { e = m + n; return mk(pw(b, m) + ' × ' + b + '<sup>□</sup> = ' + pw(b, e) + '. What number is in the box?', n, [[e, 'That is the index of the answer. Take ' + m + ' away.'], [e + m, 'Subtract, do not add: ' + e + ' ' + M + ' ' + m + '.'], [n + 1, 'Check: ' + m + ' + ' + (n + 1) + ' = ' + (e + 1) + '.']], m + ' + ' + n + ' = ' + e + '.'); },
    function () { var c = r.int(2, 5), d = r.int(2, 6), v = r.pick(['x', 'y', 'a']); if (c === d) d++; if (c * d === c + d) d++; return tx(r.pick(['Simplify ', 'Write in a shorter way: ']) + c + pw(v, m) + ' × ' + d + pw(v, n) + '.', c * d + pw(v, m + n), [[c + d + pw(v, m + n), 'Multiply the numbers: ' + c + ' × ' + d + '.'], [c * d + pw(v, m * n), 'Add the indices. Do not multiply them.'], [c + d + pw(v, m * n), 'Multiply the numbers, and add the indices.']], c + ' × ' + d + ' = ' + c * d + ' and ' + m + ' + ' + n + ' = ' + (m + n) + '.'); }
  ]][l - 1])();
},
zero: function (r, l) {
  var b = r.int(2, 12), n, v;
  return r.pick([[
    function () { b = r.pick([b, 15, 20, 25, 100]); return tx(ask(r, pw(b, 0)), '1', [['0', 'The index is 0, not the value. ' + b + ' ÷ ' + b + ' = 1.'], [String(b), 'That is ' + pw(b, 1) + '.'], ['1/' + b, 'That is ' + pw(b, -1) + '.']], 'From ' + pw(b, 1) + ' to ' + pw(b, 0) + ' you divide by ' + b + ': ' + b + ' ÷ ' + b + ' = 1.'); },
    function () { return tx(ask(r, pw(b, -1)), '1/' + b, [[M + b, 'The minus sign is in the index. The value is positive.'], ['0', 'The value gets small, but it never becomes 0.'], ['1', 'That is ' + pw(b, 0) + '.'], [String(b), 'That is ' + pw(b, 1) + '.']], 'A negative index means one over: 1/' + b + '.'); }
  ], [
    function () { b = r.pick([2, 3, 4, 5, 6, 7, 10]); n = b === 2 ? r.int(2, 5) : b === 3 ? r.int(2, 4) : b === 10 ? r.int(2, 4) : 2; v = Math.pow(b, n); return tx(ask(r, pw(b, -n)), '1/' + num(v), [[M + num(v), 'The value is never negative. The index tells you: one over.'], ['1/' + b * n, pw(b, n) + ' is not ' + b + ' × ' + n + '.'], [num(v), 'That is ' + pw(b, n) + '. Now take one over it.'], [M + b * n, 'A negative index is not a multiplication by ' + M + n + '.'], ['1/' + num(v * b), 'One ' + b + ' too many.']], 'One over ' + pw(b, n) + ' is 1/' + num(v) + '.'); },
    function () { b = r.pick([2, 3, 5, 10]); n = r.int(1, 4); var k = r.pick(['one step down', 'one step up']), up = k === 'one step up'; return tx('You are at ' + pw(b, -n) + ' on the ladder of powers of ' + b + '. You go ' + k + '. What do you do?', up ? 'Multiply by ' + b : 'Divide by ' + b, [[up ? 'Divide by ' + b : 'Multiply by ' + b, 'That is the other direction.'], ['Add ' + b, 'Powers change by multiplying and dividing.'], ['Subtract ' + b, 'Powers change by multiplying and dividing.']], 'One step up is × ' + b + ', and one step down is ÷ ' + b + '.'); }
  ], [
    function () { n = r.int(1, 6); return tx(r.pick(['Write ' + pw(10, -n) + ' as a decimal.', 'Which decimal is equal to ' + pw(10, -n) + '?', pw(10, -n) + ' is the same as...', 'What is ' + pw(10, -n) + ' as a decimal number?', 'Find ' + pw(10, -n) + '. Give a decimal.']), small(1, n), [[small(1, n + 1), 'That is ' + pw(10, -n - 1) + '. Count the places.'], [n > 1 ? small(1, n - 1) : '10', 'Count the places again.'], [M + n * 10, 'The value is small and positive.']], 'The 1 is in place ' + n + ' after the point.'); },
    function () { var z = r.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [5, 2], [5, 3], [10, 3], [7, 2], [6, 2]]); b = z[0]; n = z[1]; v = Math.pow(b, n); return tx(r.pick(['Which power is equal to 1/', 'Write as a power: 1/', 'Find a power with the value 1/']) + num(v) + '.', pw(b, -n), [[pw(b, n), 'That is ' + num(v) + '. You need one over it.'], [pw(M + b, n), 'The base is positive. The index is negative.'], [pw(b, -n - 1), 'One ' + b + ' too many.']], num(v) + ' = ' + pw(b, n) + ', so 1/' + num(v) + ' = ' + pw(b, -n) + '.'); },
    function () { b = r.pick([2, 3, 5, 10]); n = r.int(2, 5); var m = n + r.int(1, 3); return tx('Write ' + pw(b, n) + ' ÷ ' + pw(b, m) + ' as a single power.', pw(b, n - m), [[pw(b, m - n), 'Subtract in the correct order: ' + n + ' ' + M + ' ' + m + '.'], [pw(b, n + m), 'When you divide, subtract the indices.'], [pw(1, n - m), 'The base stays ' + b + '.']], n + ' ' + M + ' ' + m + ' = ' + M + (m - n) + '.'); }
  ]][l - 1])();
},
roots: function (r, l) {
  var a, s, c;
  return r.pick([[
    function () { s = r.int(3, 12); a = s * s; return mk(ask(r, '√' + a), s, [[a / 2, 'A root is not half. Which number times itself makes ' + a + '?'], [s + 1, (s + 1) + ' × ' + (s + 1) + ' = ' + (s + 1) * (s + 1) + '.'], [s - 1, (s - 1) + ' × ' + (s - 1) + ' = ' + (s - 1) * (s - 1) + '.']], s + ' × ' + s + ' = ' + a + '.'); },
    function () { s = r.int(3, 12); a = s * s; return mk('A square has an area of ' + a + ' cm². How long is one side, in cm?', s, [[a / 4, 'That shares the area between 4 sides. Find the number that you square.'], [a / 2, 'A root is not half.'], [4 * s, 'That is the distance round the square.']], s + ' × ' + s + ' = ' + a + '.'); }
  ], [
    function () { s = r.pick([2, 3, 4, 5, 10]); a = s * s * s; return mk(r.pick(['What is the cube root of ' + num(a) + '?', 'A cube has a volume of ' + num(a) + ' cm³. How long is one edge, in cm?', 'Which number, cubed, is ' + num(a) + '?', 'Find ∛' + a + '.', 'Three equal numbers multiplied make ' + num(a) + '. What is the number?']), s, [[a % 3 ? s * s : a / 3, 'Do not divide by 3. Which number do you multiply three times?'], [s * s, s + '² is one step too early: ' + s + ' × ' + s + ' × ' + s + '.'], [s + 1, (s + 1) + '³ = ' + Math.pow(s + 1, 3) + '.']], s + ' × ' + s + ' × ' + s + ' = ' + num(a) + '.'); },
    function () { s = r.int(3, 10); a = s * s + r.int(1, 2 * s); return tx('√' + a + ' is between two whole numbers. Which ones?', s + ' and ' + (s + 1), [[s - 1 + ' and ' + s, s + '² = ' + s * s + ', which is smaller than ' + a + '.'], [s + 1 + ' and ' + (s + 2), (s + 1) + '² = ' + (s + 1) * (s + 1) + ', which is larger than ' + a + '.'], [Math.floor(a / 2) + ' and ' + (Math.floor(a / 2) + 1), 'A root is not half.']], s + '² = ' + s * s + ' and ' + (s + 1) + '² = ' + (s + 1) * (s + 1) + '.'); }
  ], [
    function () { var z = r.pick([[9, 16, 5], [36, 64, 10], [25, 144, 13], [64, 225, 17], [81, 144, 15], [144, 256, 20]]), x = Math.sqrt(z[0]) + Math.sqrt(z[1]); return mk(ask(r, '√(' + z[0] + ' + ' + z[1] + ')'), z[2], [[x, 'Add first: ' + z[0] + ' + ' + z[1] + ' = ' + z[2] * z[2] + '. Then find the root.'], [z[2] * z[2], 'That is the sum. Now find its root.'], [(z[0] + z[1]) / 2, 'A root is not half.']], '√' + z[2] * z[2] + ' = ' + z[2] + '.'); },
    function () { s = r.int(4, 12); a = s * s; var T = r.pick(['garden', 'field', 'room', 'carpet']); return mk('A square ' + T + ' has an area of ' + a + ' m². What is the distance all the way round, in metres?', 4 * s, [[s, 'That is one side. Go round all four.'], [a, 'That is the area.'], [2 * s, 'A square has four sides.'], [a / 4, 'Find the side first: √' + a + '.']], 'One side is √' + a + ' = ' + s + ' m, and 4 × ' + s + ' = ' + 4 * s + '.'); },
    function () { s = r.int(4, 11); a = s * s + (r.chance(.5) ? 1 : -1); return mk('Which whole number is closest to √' + a + '?', s, [[s + 1, (s + 1) + '² = ' + (s + 1) * (s + 1) + '. Too far away.'], [s - 1, (s - 1) + '² = ' + (s - 1) * (s - 1) + '. Too far away.'], [Math.round(a / 2), 'A root is not half.']], s + '² = ' + s * s + ', and ' + a + ' is very close to it.'); }
  ]][l - 1])();
},
standard: function (r, l) {
  var d = r.int(11, 98) / 10, n = r.int(3, 8), v, k; if (d % 1 === 0) d = Math.round((d + .3) * 10) / 10; d = Math.round(d * 10) / 10;
  return r.pick([[
    function () { v = Math.round(d * Math.pow(10, n)); return tx('Write ' + num(v) + ' in standard form.', sf(d, n), [[sf(d, n - 1), 'You counted the zeros. Count how many places the point moves.'], [sf(Math.round(d * 10), n - 1), 'The first number must be less than 10.'], [sf(d, n + 1), 'One place too many.']], 'The point moves ' + n + ' places.'); },
    function () { n = r.int(2, 6); v = Math.round(d * Math.pow(10, n)); return mk('Write ' + sf(d, n) + ' as an ordinary number.', v, [[v * 10, 'The point moves ' + n + ' places, not ' + (n + 1) + '.'], [v / 10, 'The point moves ' + n + ' places, not ' + (n - 1) + '.'], [v * 100, 'You added ' + n + ' zeros. Move the point ' + n + ' places.']], 'Move the point ' + n + ' places to the right.'); }
  ], [
    function () { n = r.int(2, 6); return tx('Write ' + small(d, n) + ' in standard form.', sf(d, -n), [[sf(d, n), 'The number is smaller than 1, so the index is negative.'], [sf(d, -n + 1 || -n - 2), 'Count the places that the point moves, not the zeros after the point.'], [sf(d, -n - 1), 'One place too many.']], 'The point moves ' + n + ' places, and the number is small: ' + M + n + '.'); },
    function () { k = Math.round(d * 10); return tx(sf(k, n) + ' is not in standard form. Write it correctly.', sf(d, n + 1), [[sf(d, n - 1), 'The first number got smaller, so the power must get larger.'], [sf(d, n), 'This is 10 times too small.'], [sf(k / 100, n + 2), 'The first number must be 1 or more.']], k + ' = ' + d + ' × 10, so the index goes up by 1.'); },
    function () { var e = n + r.int(1, 2), f = r.int(11, 39) / 10; d = r.int(61, 97) / 10; return tx('Which number is larger: ' + sf(d, n) + ' or ' + sf(f, e) + '?', sf(f, e), [[sf(d, n), 'Look at the powers of 10 first. ' + e + ' is more than ' + n + '.'], ['They are equal', 'The powers of 10 are different.'], [NO, 'You can: compare the powers of 10 first.']], 'The larger power of 10 wins: ' + pw(10, e) + '.'); }
  ], [
    function () { var a = r.int(2, 4), b = a === 4 ? 2 : r.int(2, 3), m = r.int(2, 7); n = r.int(3, 8); if (m * n === m + n) m++; if (a * b > 9) b = 2; return tx('Calculate (' + sf(a, n) + ') × (' + sf(b, m) + ').', sf(a * b, n + m), [[sf(a * b, n * m), 'Add the indices. Do not multiply them.'], [sf(a + b === a * b ? a + b + 1 : a + b, n + m), 'Multiply the first numbers: ' + a + ' × ' + b + '.'], [sf(a * b, n + m + 1), 'Check ' + n + ' + ' + m + ' again.']], a + ' × ' + b + ' = ' + a * b + ' and ' + n + ' + ' + m + ' = ' + (n + m) + '.'); },
    function () { var b = r.int(2, 4), a = b * 2, m = r.int(2, 4); n = m + r.int(2, 5); return tx('Calculate (' + sf(a, n) + ') ÷ (' + sf(b, m) + ').', sf(2, n - m), [[sf(2, n + m), 'When you divide, subtract the indices.'], [sf(a - b === 2 ? a : a - b, n - m), 'Divide the first numbers: ' + a + ' ÷ ' + b + '.'], [sf(2, n - m + 1), 'Check ' + n + ' ' + M + ' ' + m + ' again.']], a + ' ÷ ' + b + ' = 2 and ' + n + ' ' + M + ' ' + m + ' = ' + (n - m) + '.'); },
    function () { var a = r.pick([5, 6, 8]), b = r.pick([5, 3, 4]), m = r.int(2, 5), p = a * b, q = p / 10; n = r.int(3, 7); return tx('Calculate (' + sf(a, n) + ') × (' + sf(b, m) + '). Give standard form.', sf(q, n + m + 1), [[sf(p, n + m), 'The value is correct, but ' + p + ' is not less than 10.'], [sf(q, n + m), p + ' is ' + q + ' × 10. The index goes up by 1.'], [sf(q, n + m - 1), 'The index goes up by 1, not down.']], a + ' × ' + b + ' = ' + p + ' = ' + q + ' × 10, so the index is ' + n + ' + ' + m + ' + 1.'); }
  ]][l - 1])();
}
},

qs: [
{c: 'powers', l: 1, q: 'What does the small 4 in ' + pw(3, 4) + ' tell you?', a: 'How many 3s to multiply', w: [['To multiply 3 by 4', 'That gives 12. But 3 × 3 × 3 × 3 = 81.'], ['To add four 3s', 'A power is about multiplying, not adding.'], ['To multiply 4 by itself', 'The large number is the one that you multiply.']], x: '3 × 3 × 3 × 3: four 3s.'},
{c: 'powers', l: 2, q: 'Which box of cookies do you want: ' + pw(1, 100) + ', ' + pw(10, 2) + ' or ' + pw(2, 6) + '?', a: pw(10, 2), w: [[pw(1, 100), '1 × 1 × 1 and so on is only 1 cookie.'], [pw(2, 6), 'That is 64 cookies. There is a better box.'], ['They are all equal', 'They hold 1, 100 and 64 cookies.']], x: '100 is more than 64, and more than 1.'},
{c: 'powers', l: 3, q: 'You fold a piece of paper in half 6 times. How many layers are there?', a: '64', w: [['12', 'Each fold doubles the layers. It does not add 2.'], ['32', 'That is after 5 folds.'], ['36', 'That is 6 × 6. The base is 2.']], x: pw(2, 6) + ' = 64.'},
{c: 'laws', l: 1, q: 'Why is ' + pw(5, 2) + ' × ' + pw(5, 3) + ' equal to ' + pw(5, 5) + '?', a: 'Two 5s and three 5s are five 5s', w: [['2 × 3 is nearly 5', '2 × 3 = 6. The indices are added: 2 + 3.'], ['5 is the base', 'Count all the 5s that you multiply.'], ['It is not equal', '25 × 125 = 3,125, and that is 5 to the power of 5.']], x: '(5 × 5) × (5 × 5 × 5) has five 5s.'},
{c: 'laws', l: 2, q: 'For which one can you NOT add the indices?', a: pw(2, 3) + ' × ' + pw(5, 4), w: [[pw(2, 3) + ' × ' + pw(2, 4), 'The bases are equal, so you can: 2 to the power of 7.'], [pw('x', 3) + ' × ' + pw('x', 4), 'The bases are equal, so you can.'], [pw(10, 3) + ' × ' + pw(10, 4), 'The bases are equal, so you can.']], x: 'The rule works only when the bases are the same.'},
{c: 'laws', l: 3, q: 'Mei says ' + pw(2, 3) + ' + ' + pw(2, 3) + ' = ' + pw(2, 6) + '. Is she right?', a: 'No: it is 16, or ' + pw(2, 4), w: [['Yes: add the indices', 'Add the indices only when you multiply the powers.'], ['No: it is ' + pw(4, 3), '4 × 4 × 4 = 64. But 8 + 8 = 16.'], ['No: it is ' + pw(2, 9), '8 + 8 = 16, which is much smaller.']], x: '8 + 8 = 16 = ' + pw(2, 4) + '.'},
{c: 'zero', l: 1, q: 'The pattern is 8, 4, 2, ... for ' + pw(2, 3) + ', ' + pw(2, 2) + ', ' + pw(2, 1) + '. What is next?', a: '1, because 2 ÷ 2 = 1', w: [['0, because the index is 0', 'The pattern divides by 2 each time.'], ['0, because 2 ' + M + ' 2 = 0', 'The pattern divides. It does not subtract.'], ['2, because it stops there', 'The pattern goes on.']], x: 'Each step divides by 2.'},
{c: 'zero', l: 2, q: 'Which one is negative?', a: M + pw(2, 3), w: [[pw(2, -3), 'This is 1/8. It is positive.'], [pw(2, 0), 'This is 1.'], ['(' + M + '2)<sup>2</sup>', 'Negative times negative is positive: 4.']], x: 'Only ' + M + '8 is below zero.'},
{c: 'zero', l: 3, q: 'Which one is the smallest?', a: pw(10, -5), w: [[pw(10, -2), 'This is 0.01, and there is a smaller one.'], [pw(10, 0), 'This is 1.'], [pw(5, -2), 'This is 1/25, or 0.04.']], x: pw(10, -5) + ' is 0.00001.'},
{c: 'roots', l: 1, q: 'Which numbers are all square numbers?', a: '1, 25, 64', w: [['2, 4, 8', '2 and 8 are not squares of whole numbers.'], ['9, 18, 36', '18 is not a square number.'], ['4, 12, 16', '12 is not a square number.']], x: '1 × 1, 5 × 5 and 8 × 8.'},
{c: 'roots', l: 2, q: 'Which number is a square number AND a cube number?', a: '64', w: [['16', '16 = 4 × 4, but it is not a cube number.'], ['27', '27 = 3 × 3 × 3, but it is not a square number.'], ['36', '36 = 6 × 6, but it is not a cube number.']], x: '8 × 8 = 64 and 4 × 4 × 4 = 64.'},
{c: 'roots', l: 3, q: 'You make the sides of a square 3 times as long. What happens to the area?', a: 'It is 9 times as large', w: [['It is 3 times as large', 'Both directions are 3 times as long: 3 × 3.'], ['It is 6 times as large', 'Multiply 3 by 3. Do not add.'], ['It stays the same', 'The square is much larger now.']], x: '3² = 9.'},
{c: 'standard', l: 1, q: 'Which number is in standard form?', a: sf(7.2, 5), w: [[sf(72, 4), '72 is not less than 10.'], [sf('0.72', 6), '0.72 is less than 1.'], [pw(7.2, 5), 'You need a power of 10.']], x: 'The first number is from 1 to less than 10, times a power of 10.'},
{c: 'standard', l: 2, q: 'A virus is about ' + sf(1, -7) + ' m wide. What does the minus sign tell you?', a: 'The size is smaller than 1 m', w: [['The size is below zero', 'A size is never below zero.'], ['The virus gets smaller', 'The sign says nothing about growing.'], ['You subtract 7', 'You divide by 10 seven times.']], x: 'A negative index means a small number.'},
{c: 'standard', l: 3, q: 'How many times as large is ' + sf(6, 8) + ' as ' + sf(3, 5) + '?', a: '2,000 times', w: [['2 times', 'Look at the powers of 10 too: 8 ' + M + ' 5 = 3.'], ['3 times', 'That is only the difference of the indices.'], ['1,000 times', 'That is only the powers of 10. Now 6 ÷ 3.']], x: '6 ÷ 3 = 2 and ' + pw(10, 3) + ' = 1,000.'}
],
words: [
{t: 'power', d: 'A short way to write a number that is multiplied by itself.', no: ['small', 'index', 'strong', 'multiply']},
{t: 'index', d: 'The small raised number in 5³.', no: ['small', 'raised', 'power', 'number']},
{t: 'base', d: 'The large number in 5³. You multiply this one.', no: ['large', 'bottom', 'multiply', 'power']},
{t: 'squared', d: 'Multiplied by itself, like 6 × 6.', no: ['itself', 'two', 'area', 'shape']},
{t: 'cubed', d: 'Three of the same number multiplied: 2 × 2 × 2.', no: ['three', 'box', 'volume', 'times']},
{t: 'square root', d: 'For 49 it is 7. It undoes squaring.', no: ['opposite', 'itself', 'tree', 'sign']},
{t: 'cube root', d: 'For 27 it is 3.', no: ['three', 'volume', 'edge', 'opposite']},
{t: 'standard form', d: 'A number from 1 to less than 10, times a power of 10.', no: ['ten', 'point', 'science', 'large']},
{t: 'decimal point', d: 'The dot after the whole number.', no: ['dot', 'number', 'move', 'comma']},
{t: 'million', d: 'A thousand thousands: 1,000,000.', no: ['thousand', 'zeros', 'rich', 'money']},
{t: 'billion', d: 'A thousand millions: 1,000,000,000.', no: ['million', 'zeros', 'rich', 'nine']},
{t: 'double', d: 'To multiply by 2.', no: ['two', 'twice', 'times', 'half']},
{t: 'reciprocal', d: 'One divided by the number. For 4 it is 1/4.', no: ['one', 'over', 'flip', 'fraction']},
{t: 'negative', d: 'Below zero.', no: ['minus', 'below', 'zero', 'positive']},
{t: 'simplify', d: 'To write something in a shorter way with the same value.', no: ['short', 'same', 'write', 'value']},
{t: 'estimate', d: 'To find an answer that is about right.', no: ['about', 'guess', 'round', 'close']},
{t: 'digit', d: 'One of the signs 0 to 9.', no: ['number', 'sign', 'finger', 'zero']}
]});
})();
