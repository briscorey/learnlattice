/* Question set: negative numbers. Makers for all five parts, plus reasoning questions and key words. */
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
SIGNED = true;
function p(v) { return v < 0 ? '(' + num(v) + ')' : num(v); }
function nw(s) { return '<span style="white-space:nowrap">' + s + '</span>'; } /* no new line inside */
function deg(v) { return nw(num(v) + '\u00a0°C'); }
function gbp(v) { return v < 0 ? nw(M + '£' + -v) : '£' + v; }
function list(a) { return a.map(num).join(', '); }
function orList(a) { return a.slice(0, -1).map(num).join(', ') + ' or ' + num(a[a.length - 1]); }
var COLD = ['Oslo', 'Harbin', 'Helsinki', 'Sapporo', 'Winnipeg', 'Astana', 'Nuuk', 'Tallinn', 'Reykjavik', 'Ulaanbaatar', 'Ushuaia', 'Yakutsk'];

LLG.pack({id: 'negatives', name: 'Negative numbers', subject: 'maths', grades: '6 to 8',
cats: [{id: 'line', name: 'Order and number line'}, {id: 'addsub', name: 'Adding and subtracting'}, {id: 'muldiv', name: 'Multiplying and dividing'}, {id: 'mixed', name: 'Powers and mixed sums'}, {id: 'real', name: 'Negatives in real life'}],
gen: {
line: function (r, l) {
  var L = LLG, most = r.chance(.5);
  function extreme(v) {
    var a = most ? Math.max.apply(null, v) : Math.min.apply(null, v);
    return mk('Which number is the ' + (most ? 'greatest' : 'smallest') + ': ' + orList(v) + '?', a, r.shuffle(v.filter(function (z) { return z !== a; })).map(function (z) {
      return [z, most ? (z < 0 && a < 0 ? num(z) + ' looks bigger, but it is further below zero than ' + num(a) + '.' : num(z) + ' is to the left of ' + num(a) + ' on the number line.')
        : (z < 0 ? num(z) + ' is closer to zero. ' + num(a) + ' is further below zero.' : num(z) + ' is not below zero, so it is greater than any negative number.')];
    }), num(a) + ' is furthest to the ' + (most ? 'right' : 'left') + ' on the number line.');
  }
  return r.pick([[
    function () { var v; if (r.chance(.5)) v = r.sample([-12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1], 4); else v = r.sample([-12, -10, -9, -8, -6, -5, -4, -3, -1], 2).concat(r.sample([0, 1, 2, 4, 5, 7], 2)); return extreme(r.shuffle(v)); },
    function () {
      var c = r.sample(COLD, 4), t = r.sample([-19, -17, -16, -14, -13, -11, -9, -8, -6, -5, -3, -2, 1, 2], 4), b = t.indexOf(most ? Math.max.apply(null, t) : Math.min.apply(null, t));
      return mk('One winter night: ' + c.map(function (z, i) { return z + ' ' + deg(t[i]); }).join(', ') + '. Which city is the ' + (most ? 'warmest' : 'coldest') + '?', c[b],
        c.map(function (z, i) { return i === b ? [null] : [z, deg(t[i]) + ' is ' + (most ? 'lower' : 'higher') + ' than ' + deg(t[b]) + '. Think of a thermometer.']; }), deg(t[b]) + ' is the ' + (most ? 'highest' : 'lowest') + ' of the four temperatures.');
    },
    function () {
      var s = r.int(-9, 4), m = r.int(3, 9), right = r.chance(.5), a = right ? s + m : s - m;
      return mk('Start at ' + num(s) + ' on a number line. Move ' + m + ' places to the ' + (right ? 'right' : 'left') + '. Where are you now?', a, [
        [right ? s - m : s + m, 'That is a move to the ' + (right ? 'left' : 'right') + '.'], [-a, 'The size is right, but look at which side of zero you are on.'], [right ? a - 1 : a + 1, 'Do not count the starting number as the first move.']],
        'From ' + num(s) + ', ' + m + ' places to the ' + (right ? 'right' : 'left') + ' is ' + num(a) + '.');
    },
    function () {
      var lo = r.int(-14, -5), hi = lo + r.int(2, 4), a = r.int(lo + 1, hi - 1); if (hi > 0) hi = 0;
      return mk('Which number is between ' + num(lo) + ' and ' + num(hi) + '?', a, [[lo - 1, num(lo - 1) + ' is less than ' + num(lo) + ', so it is outside.'], [hi + 1, num(hi + 1) + ' is greater than ' + num(hi) + ', so it is outside.'], [-a, 'That has no minus sign. It is on the other side of zero.']],
        num(a) + ' is to the right of ' + num(lo) + ' and to the left of ' + num(hi) + '.');
    }
  ], [
    function () { var a = r.int(0, 7), d = r.int(1, 5), e = r.int(d + 1, 9); return extreme(r.sample([-(a + d / 10), -(a + e / 10), -(a + d / 100), -(a + d / 10 + e / 100), -(a + 1 + d / 10)], 4)); },
    function () {
      var ne = r.sample([-12, -11, -9, -8, -7, -5, -4, -2, -1], r.int(2, 3)), v = r.shuffle(ne.concat(r.sample([0, 1, 3, 6, 10], 4 - ne.length))), up = v.slice().sort(function (a, b) { return a - b; }), ab = v.slice().sort(function (a, b) { return Math.abs(a) - Math.abs(b); }),
        n2 = up.filter(function (z) { return z < 0; }), ps = up.filter(function (z) { return z >= 0; });
      return mk('Put these in order, smallest first: ' + list(v) + '.', list(up), [[list(n2.slice().reverse().concat(ps)), 'The negative numbers are the wrong way round. ' + num(up[0]) + ' is the furthest below zero.'], [list(ab), 'That order looks at the digits and forgets the minus signs.'], [list(up.slice().reverse()), 'That goes from greatest to smallest.'], [list(ps.concat(n2)), 'Numbers below zero come before zero and the positive numbers.']],
        'Read the number line from left to right: ' + list(up) + '.');
    },
    function () {
      var lo = r.int(-15, -2), hi = r.chance(.7) ? r.int(1, 12) : r.int(lo + 1, -1); if (hi === lo) hi = lo + 5; var a = hi - lo;
      return mk(r.pick(['How far apart are ' + num(lo) + ' and ' + num(hi) + ' on the number line?', 'What is the distance on the number line from ' + num(lo) + ' to ' + num(hi) + '?']), a, [
        [Math.abs(hi) - Math.abs(lo) === a ? null : Math.abs(Math.abs(hi) - Math.abs(lo)), 'That subtracts the digits and forgets the minus sign.'], [hi < 0 ? -lo - hi : null, 'Both numbers are on the same side of zero, so do not add the distances.'], [a + 1, 'Count the jumps, not the numbers you land on.'], [-a, 'A distance is never negative.']],
        (hi > 0 ? 'It is ' + -lo + ' to get to zero, then ' + hi + ' more: ' : 'Count the jumps from ' + num(lo) + ' to ' + num(hi) + ': ') + a + '.');
    },
    function () {
      var d = r.int(3, 9), s = r.int(d - 2, 2 * d - 1), t = [s + d, s, s - d], a = s - 2 * d;
      return mk('The numbers go down by the same amount each time: ' + list(t) + ', □. What goes in the box?', a, [[-a, 'The size is right, but the pattern goes below zero.'], [s - d + d, 'That goes back up. The pattern goes down by ' + d + '.'], [a - d, 'That is one step too far.']], 'Each step takes away ' + d + ': ' + num(s - d) + ' ' + M + ' ' + d + ' = ' + num(a) + '.');
    }
  ], [
    function () {
      var lo = r.int(-19, -3), hi = lo + 2 * r.int(3, 11), a = (lo + hi) / 2;
      return mk(r.pick(['Which number is halfway between ' + num(lo) + ' and ' + num(hi) + '?', 'A number is the same distance from ' + num(lo) + ' as from ' + num(hi) + '. What is it?']), a, [[(hi - lo) / 2, 'That is half of the distance. Now count it from ' + num(lo) + '.'], [-a, 'Check the sign. Which side of zero is the middle?'], [hi + lo, 'You added the two numbers. Now halve it.'], [hi - lo, 'That is the whole distance between them.']],
        'Halfway is (' + num(lo) + ' + ' + p(hi) + ') ÷ 2 = ' + num(a) + '.');
    },
    function () {
      var P = r.int(-15, -3), d = 2 * r.int(2, 11), a = P + d / 2;
      return mk('P is at ' + num(P) + '. Q is ' + d + ' to the right of P. R is halfway between P and Q. Where is R?', a, [[P + d, 'That is Q. R is halfway there.'], [P - d / 2, 'That goes left. Q is to the right of P.'], [d / 2, 'That is the distance from P to R. Start from ' + num(P) + '.'], [-a, 'Check which side of zero R is on.']], 'Half of ' + d + ' is ' + d / 2 + ', and ' + num(P) + ' + ' + d / 2 + ' = ' + num(a) + '.');
    },
    function () {
      var lo = r.int(-12, -2), hi = r.int(2, 9), a = hi - lo - 1;
      return mk('How many whole numbers (with negatives and zero) are between ' + num(lo) + ' and ' + num(hi) + ', not counting these two?', a, [[a + 1, 'That is the distance from ' + num(lo) + ' to ' + num(hi) + '. There is one number fewer in between.'], [a - 1, 'Did you forget zero?'], [a + 2, 'That counts ' + num(lo) + ' and ' + num(hi) + ' too.']], 'There are ' + (-lo - 1) + ' below zero, zero itself, and ' + (hi - 1) + ' above zero: ' + a + '.');
    },
    function () {
      var a = r.int(2, 9), b = r.int(2, 9), s = r.int(-8, -1), e = s + a - b; if (a === b) { b++; e--; }
      return mk('A counter starts at ' + num(s) + '. It goes ' + a + ' right, then ' + 2 * b + ' left, then ' + b + ' right. Where does it stop?', e, [[s + a - 2 * b, 'You forgot the last move, ' + b + ' to the right.'], [s + a + 3 * b, 'Moving left takes away. You went right every time.'], [-e, 'Check which side of zero the counter is on.'], [s - a + b, 'Left and right are swapped.']], num(s) + ' + ' + a + ' ' + M + ' ' + 2 * b + ' + ' + b + ' = ' + num(e) + '.');
    }
  ]][l - 1])();
},
addsub: function (r, l) {
  var L = LLG, a, b;
  return r.pick([[
    function () {
      a = r.int(1, 12); b = r.int(1, 12); if (a === b) b++;
      var k = r.int(0, 2);
      if (k === 0) return mk(ask(r, num(-a) + ' + ' + b), b - a, [[-a - b, 'You added the digits and kept the sign. Adding ' + b + ' moves right, not left.'], [a - b, 'Check the sign: start at ' + num(-a) + ' and move ' + b + ' to the right.'], [a + b, 'That forgets that ' + num(-a) + ' is below zero.']], 'Start at ' + num(-a) + ' and move ' + b + ' to the right: ' + num(b - a) + '.');
      if (k === 1) { if (a > b) { var t = a; a = b; b = t; } return mk(ask(r, a + ' ' + M + ' ' + b), a - b, [[b - a, 'That is ' + b + ' ' + M + ' ' + a + '. The order matters when you subtract.'], [a + b, 'That adds. Taking away moves left.'], [-a - b, 'Start at positive ' + a + ', not at ' + num(-a) + '.']], 'Start at ' + a + ' and move ' + b + ' to the left, past zero: ' + num(a - b) + '.'); }
      return mk(ask(r, num(-a) + ' ' + M + ' ' + b), -a - b, [[a + b, 'Two minus signs do not always make a plus. You start below zero and go lower.'], [b - a, 'That moves right. Taking away ' + b + ' moves left.'], [a - b, 'Start at ' + num(-a) + ' and move left, away from zero.']], 'Start at ' + num(-a) + ' and move ' + b + ' more to the left: ' + num(-a - b) + '.');
    },
    function () {
      a = r.int(-11, 3); b = r.int(3, 12); var up = r.chance(.5), e = up ? a + b : a - b;
      return mk('What number is ' + b + ' ' + (up ? 'more' : 'less') + ' than ' + num(a) + '?', e, [[up ? a - b : a + b, 'That is ' + b + ' ' + (up ? 'less' : 'more') + ' than ' + num(a) + '.'], [-e, 'The size is right, but the sign is wrong.'], [up ? Math.abs(a) + b : b - Math.abs(a), 'Look again at the sign of ' + num(a) + '. Where is it on the number line?'], [up ? e - 1 : e + 1, 'Count the jumps. Do not count the starting number.']], num(a) + (up ? ' + ' : ' ' + M + ' ') + b + ' = ' + num(e) + '.');
    },
    function () {
      a = r.int(2, 11); b = r.int(1, 9); var e = a + b;
      return mk(r.pick([num(-a) + ' + □ = ' + b + '. What goes in the box?', 'You are at ' + num(-a) + '. What do you add to get to ' + b + '?']), e, [[Math.abs(b - a), 'That subtracts the digits. You must cross zero.'], [-e, 'Adding a negative number moves left. You need to move right.'], [e - 1, 'Count the jumps again. Zero is one of the stops.']], 'It is ' + a + ' up to zero and ' + b + ' more: ' + e + '.');
    }
  ], [
    function () {
      a = r.int(-10, 10) || 4; b = r.int(2, 12); var plus = r.chance(.45), e = plus ? a - b : a + b;
      return mk(ask(r, num(a) + (plus ? ' + ' : ' ' + M + ' ') + '(' + num(-b) + ')'), e, plus ? [[a + b, 'That adds positive ' + b + '. Adding a negative moves left.'], [-e, 'The size is right, but the sign is wrong.'], [Math.abs(a) + b, 'That forgets both minus signs.'], [a > 0 ? -a - b : b - a, 'Start at ' + num(a) + ', then move ' + b + ' to the left.'], [e + 1, 'Count the jumps. Do not count the starting number.']]
        : [[a - b, 'That takes away positive ' + b + '. Taking away a negative moves right.'], [-e, 'The size is right, but the sign is wrong.'], [a < 0 ? -a + b : -a - b, 'Start at ' + num(a) + ', then move ' + b + ' to the right.'], [e - 1, 'Count the jumps. Do not count the starting number.']],
        plus ? 'Adding ' + num(-b) + ' is the same as taking away ' + b + ': ' + num(e) + '.' : 'Taking away ' + num(-b) + ' is the same as adding ' + b + ': ' + num(e) + '.');
    },
    function () {
      b = r.int(2, 11); var c = r.int(-9, 3), plus = r.chance(.5), e = plus ? c - b : c + b;
      return mk('□ ' + (plus ? '+' : M) + ' ' + b + ' = ' + num(c) + '. What number is in the box?', e, [[plus ? c + b : c - b, 'Work backwards with the opposite operation.'], [-e, 'Put that in the box and check. The sign is wrong.'], [Math.abs(c) + b, 'That forgets the minus sign.'], [b - Math.abs(c), 'Check your answer in the box: it does not make ' + num(c) + '.'], [plus ? e + 1 : e - 1, 'Count the jumps. Do not count the starting number.']], 'Work backwards: ' + num(c) + (plus ? ' ' + M + ' ' : ' + ') + b + ' = ' + num(e) + '.');
    },
    function () {
      var n = r.int(1, 9), t = -r.int(1, 9); b = n - t; var fl = r.chance(.5), e = fl ? num(-b) + ' + ' + n : n + ' ' + M + ' ' + b;
      return mk('Which calculation has the answer ' + num(t) + '?', e, [[b + ' ' + M + ' ' + n, 'This is ' + num(b - n) + '. The order matters when you subtract.'], [fl ? num(-n) + ' ' + M + ' ' + b : num(-n) + ' + ' + b, 'This is ' + num(fl ? -n - b : b - n) + '. Check the direction of each move.'], [n + ' ' + M + ' (' + num(-b) + ')', 'Taking away a negative is adding: this is ' + (n + b) + '.']], LLG.text(e) + ' = ' + num(t) + '.');
    }
  ], [
    function () {
      a = r.int(-9, 9) || -5; b = r.int(2, 9); var c = r.int(2, 9), e = a + b - c;
      return mk(ask(r, num(a) + ' ' + M + ' (' + num(-b) + ') + (' + num(-c) + ')'), e, [[a - b - c, 'Taking away ' + num(-b) + ' is adding ' + b + '.'], [a + b + c, 'Adding ' + num(-c) + ' is taking away ' + c + '.'], [-e, 'The size is right, but the sign is wrong.'], [a - b + c, 'Both signs are the wrong way round.']], num(a) + ' + ' + b + ' ' + M + ' ' + c + ' = ' + num(e) + '.');
    },
    function () {
      a = r.int(-8, 8) || 3; b = r.int(2, 11); var c = a + b;
      return mk(num(a) + ' ' + M + ' □ = ' + num(c) + '. What number is in the box?', -b, [[b, num(a) + ' ' + M + ' ' + b + ' goes down to ' + num(a - b) + '. The answer went up.'], [a + c, 'That adds the two numbers you can see.'], [c, 'That is the result, not the missing number.']], 'The result is ' + b + ' bigger, so you took away a negative: ' + num(-b) + '.');
    },
    function () {
      var s = r.int(-12, 5); a = r.int(3, 14); if (r.chance(.4)) a = -a; var e = s - a;
      return mk('Two numbers add up to ' + num(s) + '. One of them is ' + num(a) + '. What is the other?', e, [[s + a, 'That adds. To find the missing part, take ' + num(a) + ' away from ' + num(s) + '.'], [a - s, 'You subtracted the wrong way round. Check: do the two add up to ' + num(s) + '?'], [-(s + a), 'Check it: do the two numbers add up to ' + num(s) + '?']], num(s) + ' ' + M + ' ' + p(a) + ' = ' + num(e) + ', and ' + num(a) + ' + ' + p(e) + ' = ' + num(s) + '.');
    },
    function () {
      a = r.int(-9, -2); b = r.int(1, 8); var c = a + b, d = b + c, e = c + d;
      return mk('Each number is the sum of the two before it: ' + list([a, b, c, d]) + ', □. What comes next?', e, [[d - c, 'That subtracts. Add the last two numbers.'], [-e, 'The size is right, but the sign is wrong.'], [Math.abs(c) + Math.abs(d), 'That forgets a minus sign.'], [b + d, 'Add the last two numbers, not ' + num(b) + ' and ' + num(d) + '.'], [a + b + c + d, 'That adds all four numbers. Add only the last two.']], num(c) + ' + ' + p(d) + ' = ' + num(e) + '.');
    }
  ]][l - 1])();
},
muldiv: function (r, l) {
  var L = LLG, a, b, e;
  return r.pick([[
    function () {
      a = r.int(2, 11); b = r.int(2, 9); e = -a * b; var fl = r.chance(.5);
      return mk(ask(r, fl ? a + ' × (' + num(-b) + ')' : num(-a) + ' × ' + b), e, [[a * b, 'A negative times a positive is negative.'], [fl ? a - b : b - a, 'That adds the two numbers. The question says multiply.'], [-(a + b), 'That is ' + a + ' + ' + b + ' with a minus sign. Multiply instead.']], a + ' × ' + b + ' = ' + a * b + ', and one negative number makes the answer negative.');
    },
    function () {
      b = r.int(2, 9); var q = r.int(2, 11); a = q * b; e = -q; var fl = r.chance(.5);
      return mk(ask(r, fl ? a + ' ÷ (' + num(-b) + ')' : num(-a) + ' ÷ ' + b), e, [[q, 'Do not lose the sign. One negative number makes the answer negative.'], [fl ? a - b : b - a, 'That adds the two numbers. The question says divide.'], [-(q + 1), 'Check with multiplying: ' + b + ' × ' + (q + 1) + ' = ' + b * (q + 1) + ', which is too big.']], a + ' ÷ ' + b + ' = ' + q + ', and one negative number makes the answer negative.');
    },
    function () {
      a = r.int(3, 8); b = r.int(2, 9); e = -a * b;
      return mk(r.pick(['What is ' + a + ' lots of ' + num(-b) + '?', 'In a game you lose ' + b + ' points, and this happens ' + a + ' times. What is the change in your score?']), e, [[a * b, 'Each part is below zero, so the total is below zero.'], [a - b, 'That is ' + a + ' + (' + num(-b) + '). Multiply instead.'], [-(a + 1) * b, 'That is ' + (a + 1) + ' lots, one too many.']], a + ' × (' + num(-b) + ') = ' + num(e) + '.');
    }
  ], [
    function () {
      a = r.int(2, 11); b = r.int(2, 9); e = a * b;
      return mk(ask(r, num(-a) + ' × (' + num(-b) + ')'), e, [[-e, 'A negative times a negative is positive.'], [-a - b, 'That adds the two numbers. The question says multiply.'], [a + b, 'The sign is right, but that adds ' + a + ' and ' + b + '.']], 'The signs are the same, so the answer is positive: ' + a + ' × ' + b + ' = ' + e + '.');
    },
    function () {
      b = r.int(2, 9); e = r.int(2, 11); a = e * b;
      return mk(ask(r, num(-a) + ' ÷ (' + num(-b) + ')'), e, [[-e, 'A negative divided by a negative is positive.'], [b - a, 'That subtracts. The question says divide.'], [e + 1, 'Check with multiplying: ' + b + ' × ' + (e + 1) + ' = ' + b * (e + 1) + '.']], 'The signs are the same, so the answer is positive: ' + a + ' ÷ ' + b + ' = ' + e + '.');
    },
    function () {
      a = r.int(2, 9); e = r.int(2, 9); if (r.chance(.5)) a = -a; if (a > 0 || r.chance(.5)) e = -e; var c = a * e;
      return mk(num(a) + ' × □ = ' + num(c) + '. What number is in the box?', e, [[-e, 'Check the signs: ' + num(a) + ' × ' + p(-e) + ' = ' + num(-c) + '.'], [c - a, 'That is what you add, not what you multiply by.'], [c * a > 0 ? Math.abs(c) - Math.abs(a) : c + a, 'Undo multiplying by dividing: ' + num(c) + ' ÷ ' + p(a) + '.']], num(c) + ' ÷ ' + p(a) + ' = ' + num(e) + '.');
    },
    function () {
      a = r.int(2, 9); b = r.int(2, 9); if (a === b) b++; var c = a * b, neg = r.chance(.5), e2 = neg ? r.pick([num(-a) + ' × ' + b, a + ' × (' + num(-b) + ')']) : num(-a) + ' × (' + num(-b) + ')';
      return mk('Which one is equal to ' + num(neg ? -c : c) + '?', e2, neg ? [[num(-a) + ' × (' + num(-b) + ')', 'Two negatives multiply to a positive: this is ' + c + '.'], [num(-a) + ' ' + M + ' ' + b, 'This is ' + num(-a - b) + '. It subtracts.'], [num(-c) + ' ÷ (' + num(-1) + ')', 'Two negatives divide to a positive: this is ' + c + '.']]
        : [[num(-a) + ' × ' + b, 'One negative makes a negative: this is ' + num(-c) + '.'], [a + ' × (' + num(-b) + ')', 'One negative makes a negative: this is ' + num(-c) + '.'], [num(c) + ' ÷ (' + num(-1) + ')', 'One negative makes a negative: this is ' + num(-c) + '.']], LLG.text(e2) + ' = ' + num(neg ? -c : c) + '. Look at the signs first.');
    }
  ], [
    function () {
      var s = r.pick([[-1, -1, -1], [-1, 1, -1], [1, -1, -1], [-1, -1, 1], [-1, 1, 1]]), v = [r.int(2, 5), r.int(2, 5), r.int(2, 6)].map(function (z, i) { return z * s[i]; }), m = s.filter(function (z) { return z < 0; }).length; e = v[0] * v[1] * v[2];
      return mk(ask(r, num(v[0]) + ' × ' + p(v[1]) + ' × ' + p(v[2])), e, [[-e, 'Count the negative numbers. There are ' + m + ', so the answer is ' + (m % 2 ? 'negative' : 'positive') + '.'], [v[0] * v[1], 'That stops after two numbers. Multiply by ' + num(v[2]) + ' too.'], [v[0] * v[1] + v[2], 'You added the last number. Multiply by it.']], 'There ' + (m === 1 ? 'is 1 negative number' : 'are ' + m + ' negative numbers') + ', so the answer is ' + (m % 2 ? 'negative' : 'positive') + ': ' + num(e) + '.');
    },
    function () {
      var q = r.int(2, 6); b = r.int(2, 6); a = r.int(2, 5) * q; var s = r.pick([[-1, 1, -1], [-1, -1, -1], [1, -1, 1], [-1, -1, 1]]), A = a * s[0], B = b * s[1], Q = q * s[2]; e = A * B / Q;
      return mk(ask(r, num(A) + ' × ' + p(B) + ' ÷ ' + p(Q)), e, [[-e, 'Take one step at a time and check the sign after each one.'], [A * B, 'You stopped too soon. Now divide by ' + num(Q) + '.'], [A * B - Q, 'You subtracted the last number. Divide by it.']], num(A) + ' × ' + p(B) + ' = ' + num(A * B) + ', then ' + num(A * B) + ' ÷ ' + p(Q) + ' = ' + num(e) + '.');
    },
    function () {
      a = -r.int(2, 9); b = r.int(1, 9); while (b === -a) b = r.int(1, 9); if (r.chance(.35)) b = -b; if (a === b) b = -b - 1; if (b === -a) b--; if (!b) b = 1;
      function pr(u, v) { return num(Math.min(u, v)) + ' and ' + num(Math.max(u, v)); } var P = a * b, S = a + b, c = [];
      function bad(u, v) { if (u * v === P && u + v === S) return; c.push([pr(u, v), 'These multiply to ' + num(u * v) + ' and add to ' + num(u + v) + '.']); }
      bad(-a, -b); bad(-a, b); bad(a, -b); bad(1, P);
      return mk('Two numbers multiply to ' + num(P) + ' and add to ' + num(S) + '. Which two?', pr(a, b), c, num(a) + ' × ' + p(b) + ' = ' + num(P) + ' and ' + num(a) + ' + ' + p(b) + ' = ' + num(S) + '.');
    },
    function () {
      a = r.pick([-2, -3, -4]); b = r.pick([2, 3, 5]); e = r.int(2, 7); if (r.chance(.5)) e = -e; var c = a * e * b;
      return mk(num(a) + ' × □ × ' + b + ' = ' + num(c) + '. What goes in the box?', e, [[-e, 'Check the signs: that gives ' + num(-c) + '.'], [c / a, 'You divided by ' + num(a) + '. Now divide by ' + b + ' too.'], [c / b, 'You divided by ' + b + '. Now divide by ' + num(a) + ' too.']], num(a) + ' × ' + b + ' = ' + num(a * b) + ', and ' + num(c) + ' ÷ (' + num(a * b) + ') = ' + num(e) + '.');
    }
  ]][l - 1])();
},
mixed: function (r, l) {
  var L = LLG, a, b, c, e, X = '<i class="llg-v">x</i>';
  return r.pick([[
    function () {
      a = r.int(2, 12); e = a * a;
      return mk(r.pick(['Work out (' + num(-a) + ')<sup>2</sup>.', 'What do you get when you multiply ' + num(-a) + ' by itself?', 'What is the square of ' + num(-a) + '?']), e, [[-e, 'A negative times a negative is positive.'], [-2 * a, 'That is 2 × (' + num(-a) + '). Squared means times itself.'], [2 * a, 'That is 2 × ' + a + '. Squared means times itself.'], [e + a, 'Check your times table: ' + a + ' × ' + a + '.']], '(' + num(-a) + ') × (' + num(-a) + ') = ' + e + '.');
    },
    function () {
      a = r.int(2, 9); b = r.int(3, 15); if (2 * a === b) b++; var up = r.chance(.6); e = -2 * a + (up ? b : -b);
      return mk('Double ' + num(-a) + ', then ' + (up ? 'add ' : 'subtract ') + b + '. What do you get?', e, [[2 * a + (up ? b : -b), 'Double ' + num(-a) + ' is ' + num(-2 * a) + ', not ' + 2 * a + '.'], [-2 * a - (up ? b : -b), 'The first step is right. Then you ' + (up ? 'subtracted' : 'added') + '.'], [-a + (up ? b : -b), 'You forgot to double first.'], [-2 * a, 'That is only the first step.']], 'Double ' + num(-a) + ' is ' + num(-2 * a) + '. Then ' + num(-2 * a) + (up ? ' + ' : ' ' + M + ' ') + b + ' = ' + num(e) + '.');
    },
    function () {
      a = r.int(2, 7); b = r.int(2, 6); c = r.int(1, 12); e = -a * b + c;
      return mk(ask(r, num(-a) + ' × ' + b + ' + ' + c), e, [[a * b + c, num(-a) + ' × ' + b + ' is negative.'], [-a * b - c, 'The multiplying is right. Now add ' + c + ': move to the right.'], [-a * (b + c), 'You added first. Multiply before you add.']], num(-a) + ' × ' + b + ' = ' + num(-a * b) + ', then add ' + c + ': ' + num(e) + '.');
    }
  ], [
    function () {
      a = r.int(2, 11); var br = r.chance(.4); b = r.int(1, 15); e = (br ? a * a : -a * a) + b;
      return mk(ask(r, (br ? '(' + num(-a) + ')' : num(-a)) + '<sup>2</sup> + ' + b), e, [[(br ? -a * a : a * a) + b, br ? 'The brackets mean (' + num(-a) + ') × (' + num(-a) + '), which is positive.' : 'No brackets: only the ' + a + ' is squared. The minus stays.'], [-2 * a + b, 'Squared means times itself, not times 2.'], [(br ? a * a : -a * a) - b, 'The square is right. Then add ' + b + '.']], (br ? '(' + num(-a) + ')² = ' + a * a : num(-a) + '² means ' + M + '(' + a + ' × ' + a + ') = ' + num(-a * a)) + ', then add ' + b + ': ' + num(e) + '.');
    },
    function () {
      a = r.int(2, 5); b = r.int(1, 9); e = -a * a * a + b;
      return mk(ask(r, '(' + num(-a) + ')<sup>3</sup> + ' + b), e, [[a * a * a + b, 'Three negatives multiply to a negative.'], [-3 * a + b, 'The small 3 means (' + num(-a) + ') × (' + num(-a) + ') × (' + num(-a) + '), not times 3.'], [a * a + b, 'That is (' + num(-a) + ')². Multiply by ' + num(-a) + ' once more.']], '(' + num(-a) + ')³ = ' + num(-a * a * a) + ', then add ' + b + ': ' + num(e) + '.');
    },
    function () {
      a = r.int(1, 12); b = r.int(2, 6); c = r.int(2, 6); e = a + b * c;
      return mk(ask(r, a + ' ' + M + ' ' + b + ' × (' + num(-c) + ')'), e, [[a - b * c, 'You take away ' + num(-b * c) + ', so you add ' + b * c + '.'], [(a - b) * -c, 'You subtracted first. Multiply before you subtract.'], [-e, 'The size is right, but the sign is wrong.']], b + ' × (' + num(-c) + ') = ' + num(-b * c) + ', and ' + a + ' ' + M + ' (' + num(-b * c) + ') = ' + e + '.');
    },
    function () {
      a = r.int(2, 6); b = r.int(-9, 12) || 5; c = -r.int(2, 6); e = a * c + b;
      return mk(X + ' = ' + num(c) + '. What is the value of ' + LLG.lin(a, b) + '?', e, [[-a * c + b, a + ' × (' + num(c) + ') is negative.'], [a + c + b, a + 'x means ' + a + ' times x, not ' + a + ' plus x.'], [a * c - b, 'The first part is right. Look at the sign of the ' + Math.abs(b) + '.']], a + ' × (' + num(c) + ') = ' + num(a * c) + ', then ' + (b < 0 ? 'subtract ' : 'add ') + Math.abs(b) + ': ' + num(e) + '.');
    }
  ], [
    function () {
      c = -r.int(2, 6); b = r.int(2, 6); var mi = r.chance(.5); e = c * c + (mi ? -b * c : b * c);
      return mk(X + ' = ' + num(c) + '. What is the value of ' + X + '<sup>2</sup> ' + (mi ? M : '+') + ' ' + b + X + '?', e, [[-c * c + (mi ? -b * c : b * c), '(' + num(c) + ')² is positive.'], [c * c - (mi ? -b * c : b * c), (mi ? 'Taking away ' : 'Adding ') + num(b * c) + (mi ? ' makes it bigger.' : ' makes it smaller.')], [2 * c + (mi ? -b * c : b * c), 'x² means x times x, not 2 times x.'], [-c * c - (mi ? -b * c : b * c), 'Both signs are the wrong way round.']], '(' + num(c) + ')² = ' + c * c + ' and ' + b + ' × (' + num(c) + ') = ' + num(b * c) + ', so the value is ' + num(e) + '.');
    },
    function () {
      a = r.int(1, 7); b = a + r.int(2, 7); c = r.int(2, 6); e = (a - b) * -c;
      return mk(ask(r, '(' + a + ' ' + M + ' ' + b + ') × (' + num(-c) + ')'), e, [[-e, a + ' ' + M + ' ' + b + ' is negative, and negative times negative is positive.'], [a + b * c, 'Do the brackets first.'], [-(a + b) * c, 'The first bracket is ' + a + ' ' + M + ' ' + b + ', not ' + a + ' + ' + b + '.']], a + ' ' + M + ' ' + b + ' = ' + num(a - b) + ', and ' + num(a - b) + ' × (' + num(-c) + ') = ' + e + '.');
    },
    function () {
      a = r.int(1, 20); b = r.int(2, 6); e = a - b * b;
      return mk(ask(r, a + ' ' + M + ' (' + num(-b) + ')<sup>2</sup>'), e, [[a + b * b, '(' + num(-b) + ')² is positive ' + b * b + ', and you take it away.'], [a + 2 * b, 'Squared means times itself, not times 2.'], [(a + b) * (a + b), 'Square first. Then subtract.'], [-e, 'You subtracted the wrong way round.']], '(' + num(-b) + ')² = ' + b * b + ', and ' + a + ' ' + M + ' ' + b * b + ' = ' + num(e) + '.');
    },
    function () {
      a = r.int(2, 6); b = r.int(2, 6); c = r.int(2, 4); var d = c * r.int(2, 6); e = a * b - d / c;
      return mk(ask(r, num(-a) + ' × (' + num(-b) + ') + ' + d + ' ÷ (' + num(-c) + ')'), e, [[-a * b - d / c, 'The first part is negative times negative: positive.'], [a * b + d / c, d + ' ÷ (' + num(-c) + ') is negative.'], [-e, 'Both parts have the wrong sign.']], 'The parts are ' + a * b + ' and ' + num(-d / c) + ', so the total is ' + num(e) + '.');
    }
  ]][l - 1])();
},
real: function (r, l) {
  var L = LLG, a, b, c, e, who = r.pick(NAMES), city = r.pick(COLD);
  return r.pick([[
    function () {
      a = r.int(-12, 4); b = r.int(3, 12); var up = r.chance(.5); e = up ? a + b : a - b;
      return mk('It is ' + deg(a) + ' in ' + city + '. The temperature ' + (up ? 'rises' : 'falls') + ' by ' + b + '\u00a0°C. What is it now?', e, [[up ? a - b : a + b, 'That is a ' + (up ? 'fall' : 'rise') + ' of ' + b + '\u00a0°C.'], [-e, 'Check the sign. Is it above or below zero?'], [up ? -(Math.abs(a) + b) : Math.abs(a) + b, 'Picture a thermometer. Start at ' + num(a) + ' and move ' + (up ? 'up.' : 'down.')], [up ? e - 1 : e + 1, 'Count the steps. Do not count the starting temperature.']], num(a) + (up ? ' + ' : ' ' + M + ' ') + b + ' = ' + num(e) + ', so it is ' + deg(e) + '.', {f: deg});
    },
    function () {
      a = r.int(-4, -1); b = r.int(3, 12); if (r.chance(.3)) { a = r.int(1, 6); b = -(a + r.int(1, 3)); } e = a + b;
      return mk('A lift is at floor ' + num(a) + '. Floor 0 is the street. It goes ' + (b > 0 ? 'up ' : 'down ') + Math.abs(b) + ' floors. Which floor is it at now?', e, [[a - b, 'That is the wrong direction.'], [b > 0 ? b - a : -a + b, 'Start at floor ' + num(a) + ', on the other side of the street.'], [b > 0 ? e + 1 : e - 1, 'Floor 0 is a floor too, so count it.'], [-e, 'Check which side of the street it is on.']], num(a) + ' + ' + p(b) + ' = ' + num(e) + '.');
    },
    function () {
      a = 5 * r.int(2, 12); b = 5 * r.int(1, 11); if (a === b) b += 5; var up = r.chance(.6); e = up ? b - a : -a - b;
      return mk(who + ' owes the bank £' + a + ', so the balance is ' + gbp(-a) + '. ' + who + (up ? ' pays in £' : ' spends £') + b + (up ? '' : ' more') + '. What is the balance now?', e, [[up ? -a - b : b - a, up ? 'Paying in makes the balance go up.' : 'Spending makes the balance go down.'], [-e, 'Check the sign. Is the balance above or below zero?'], [up ? a + b : a - b, 'The balance started below zero.']], num(-a) + (up ? ' + ' : ' ' + M + ' ') + b + ' = ' + num(e) + ', so the balance is ' + gbp(e) + '.', {f: gbp, up: 5});
    }
  ], [
    function () {
      a = r.int(-22, -3); b = r.int(1, 15); if (r.chance(.25)) b = r.int(a + 1, -1); if (a === b) b = a + 6; e = b - a; var c2 = r.pick(COLD.filter(function (z) { return z !== city; }));
      return mk(r.pick(['At night it was ' + deg(a) + ' in ' + city + '. At noon it was ' + deg(b) + '. By how much did the temperature rise?', 'It is ' + deg(a) + ' in ' + city + ' and ' + deg(b) + ' in ' + c2 + '. How much warmer is it in ' + c2 + '?']), e, [[Math.abs(Math.abs(b) - Math.abs(a)), 'That subtracts the digits. Look at the minus sign.'], [b < 0 ? -a - b : null, 'Both are below zero, so do not add the distances.'], [-e, 'It is warmer, so the answer is positive.'], [b + a, 'That adds the temperatures. Find the distance between them.']], (b > 0 ? -a + ' up to zero and ' + b + ' more: ' : 'From ' + num(a) + ' up to ' + num(b) + ' is ') + e + '\u00a0°C.', {f: deg});
    },
    function () {
      a = -5 * r.int(8, 30); b = 5 * r.int(1, 7); c = 5 * r.int(1, 7); if (b === c) c += 5; e = a + b - c;
      return mk('A submarine is at ' + num(a) + '\u00a0m. It rises ' + b + '\u00a0m, then dives ' + c + '\u00a0m. Where is it now?', e, [[a - b + c, 'Rising adds and diving takes away. You swapped them.'], [a + b + c, 'Diving goes down, so take away ' + c + '.'], [-e, 'It is still below the sea, so the answer is negative.'], [a + b, 'You forgot the dive.']], num(a) + ' + ' + b + ' ' + M + ' ' + c + ' = ' + num(e) + '\u00a0m.', {f: function (v) { return num(v) + '\u00a0m'; }, up: 5});
    },
    function () {
      a = r.int(3, 45); b = r.int(5, 60); if (a === b) b++; e = a + b;
      return mk(who + ' had a balance of ' + gbp(-a) + '. After pay day it is £' + b + '. How much was paid in?', e, [[Math.abs(b - a), 'That is only right if the balance started above zero.'], [b, 'Some of the money went to pay back the £' + a + '.'], [a, 'That only brings the balance to zero.']], '£' + a + ' brings it to zero and £' + b + ' more makes £' + e + '.', {f: gbp});
    },
    function () {
      a = -r.int(3, 9); b = r.int(1, 8); e = b - a; var kind = r.pick([['A bird flies', 'above the sea', 'A fish swims', 'below it'], ['A kite is', 'above the lake', 'A diver is', 'below the surface'], ['A crane hook is', 'above the street', 'A tunnel is', 'below the street']]); a *= 5; b *= 5; e *= 5;
      return mk(kind[0] + ' ' + b + '\u00a0m ' + kind[1] + '. ' + kind[2] + ' ' + -a + '\u00a0m ' + kind[3] + '. How far apart are their heights?', e, [[Math.abs(-a - b), 'One is above and one is below, so the distances add.'], [-a, 'That is only the part below zero.'], [b, 'That is only the part above zero.']], b + ' down to zero and ' + -a + ' more: ' + e + '\u00a0m.', {f: function (v) { return num(v) + '\u00a0m'; }, up: 5});
    }
  ], [
    function () {
      var v = [r.int(-9, -1), r.int(-9, 4), r.int(-6, 3)]; v.push(-(v[0] + v[1] + v[2]) % 4); var s = v[0] + v[1] + v[2] + v[3]; e = s / 4; if (e % 1) { v[3] -= ((s % 4) + 4) % 4; s = v[0] + v[1] + v[2] + v[3]; e = s / 4; } if (e === 0) { v[3] -= 4; s -= 4; e = -1; }
      var ab = v.reduce(function (t, z) { return t + Math.abs(z); }, 0);
      return mk('Four mornings in ' + city + ': ' + list(v) + '\u00a0°C. What is the mean temperature?', e, [[-e, 'Check the sign of the total: it is ' + num(s) + '.'], [ab / 4, 'That forgets the minus signs.'], [s, 'That is the total. Now divide by 4.'], [s / 2, 'Divide by 4, because there are 4 mornings.']], 'The total is ' + num(s) + ', and ' + num(s) + ' ÷ 4 = ' + num(e) + '.', {f: deg});
    },
    function () {
      a = r.int(1, 12); b = r.int(2, 4); c = r.int(4, 8); while (a >= b * c) c++; e = a - b * c;
      return mk('It is ' + deg(a) + ' at sunset. The temperature falls ' + b + '\u00a0°C every hour. What is it after ' + c + ' hours?', e, [[a - b, 'That is after one hour.'], [a + b * c, 'The temperature falls, so subtract.'], [-e, 'Check the sign. It has gone below zero.'], [-b * c, 'That is the change. Start from ' + deg(a) + '.']], 'It falls ' + b + ' × ' + c + ' = ' + b * c + '\u00a0°C, and ' + a + ' ' + M + ' ' + b * c + ' = ' + num(e) + '.', {f: deg});
    },
    function () {
      var g = r.int(2, 5), bad = r.int(1, 3); a = r.int(2, 9); b = r.int(3, 9); e = a * g - b * bad;
      return mk('A quiz gives ' + g + ' points for a right answer and ' + num(-bad) + ' for a wrong one. ' + who + ' gets ' + a + ' right and ' + b + ' wrong. What is the score?', e, [[a * g + b * bad, 'Wrong answers take points away.'], [a * g, 'That counts only the right answers.'], [(a - b) * g, 'A wrong answer is ' + num(-bad) + ', not ' + num(-g) + '.'], [-e, 'Check the sign: which part is bigger?']], a + ' × ' + g + ' = ' + a * g + ' and ' + b + ' × (' + num(-bad) + ') = ' + num(-b * bad) + ', so the score is ' + num(e) + '.');
    },
    function () {
      a = 10 * r.int(2, 9); b = 5 * r.int(2, 6); c = r.int(3, 5); var up = r.chance(.5); e = up ? -a + b * c : a - b * c; if (e === 0) { a += 10; e = up ? -10 : 10; }
      return mk(up ? who + ' has a balance of ' + gbp(-a) + ' and pays in £' + b + ' a week for ' + c + ' weeks. What is the balance now?' : who + ' has £' + a + ' in the bank. A bill of £' + b + ' is paid each month for ' + c + ' months. What is the balance now?', e, [[up ? -a + b : a - b, 'That is after only one payment.'], [-e, 'Check the sign. Did it pass zero?'], [up ? -a - b * c : a + b * c, up ? 'Paying in makes the balance go up.' : 'Paying a bill makes the balance go down.'], [up ? b * c : -b * c, 'That is the total of the payments. Start from ' + gbp(up ? -a : a) + '.']], c + ' payments make £' + b * c + ', and ' + num(up ? -a : a) + (up ? ' + ' : ' ' + M + ' ') + b * c + ' = ' + num(e) + '.', {f: gbp, up: 5});
    }
  ]][l - 1])();
}
},
qs: [
{c: 'line', l: 1, q: 'Which sentence about zero is true?', a: 'It is greater than every negative number', w: [['It is the smallest number there is', 'Negative numbers are all smaller than zero.'], ['It is a negative number', 'Zero is not negative and not positive.'], ['It is less than ' + M + '1', M + '1 is to the left of zero, so it is smaller.']], x: 'Zero is to the right of every negative number on the number line.'},
{c: 'line', l: 2, q: 'Diego says, “' + M + '9 is greater than ' + M + '4 because 9 is greater than 4.” What is wrong?', a: M + '9 is further below zero, so it is less', w: [['Nothing. Diego is right', 'Try temperatures: ' + M + '9\u00a0°C is colder than ' + M + '4\u00a0°C.'], ['The two numbers are equal', 'They are at two different places on the number line.'], ['You can never compare negative numbers', 'You can. The one further to the right is greater.']], x: 'On the number line, ' + M + '9 is to the left of ' + M + '4.'},
{c: 'line', l: 3, q: 'A number n is negative. Which one is always positive?', a: 'The opposite of n', w: [['n + 5', 'Try n = ' + M + '9. Then n + 5 is ' + M + '4.'], ['Double n', 'Double a negative number is still negative.'], ['Half of n', 'Half of a negative number is still negative.']], x: 'The opposite is the same distance from zero on the positive side.'},
{c: 'addsub', l: 1, q: 'You start at ' + M + '5 and add a positive number. What must happen?', a: 'You move right on the number line', w: [['You move left on the number line', 'Left is the direction for taking away a positive number.'], ['You end above zero', 'Not always. ' + M + '5 + 2 is still below zero.'], ['You stay at ' + M + '5', 'You only stay if you add 0.']], x: 'Adding a positive number always moves right.'},
{c: 'addsub', l: 2, q: 'Hana writes ' + M + '3 ' + M + ' 4 = 7 and says, “Two minuses make a plus.” What is wrong?', a: 'Taking 4 from ' + M + '3 goes further down', w: [['Nothing. The answer is 7', 'Start at ' + M + '3 and go down 4. You cannot end above zero.'], ['The answer should be 1', 'That is ' + M + '3 + 4. The question takes 4 away.'], ['The answer should be ' + M + '1', 'That is 3 ' + M + ' 4. The question starts at ' + M + '3.']], x: M + '3 ' + M + ' 4 = ' + M + '7. “Two minuses” only helps when you take away a negative number.'},
{c: 'addsub', l: 2, q: 'Which one is the same as 6 ' + M + ' (' + M + '2)?', a: '6 + 2', w: [['6 ' + M + ' 2', 'That takes away positive 2. Here you take away negative 2.'], [M + '6 + 2', 'The 6 is positive. Its sign does not change.'], [M + '6 ' + M + ' 2', 'Both signs are wrong. Only the taking away changes to adding.']], x: 'Taking away a negative number is the same as adding the positive number.'},
{c: 'addsub', l: 3, q: 'When does a + b come out smaller than a?', a: 'When b is negative', w: [['When a is negative', 'Try ' + M + '5 + 2 = ' + M + '3. That is greater than ' + M + '5.'], ['When b is smaller than a', 'Try 5 + 2 = 7. That is greater than 5.'], ['Never. Adding makes things bigger', 'Try 5 + (' + M + '2) = 3. That is smaller than 5.']], x: 'Adding a negative number moves left, so the result is smaller.'},
{c: 'addsub', l: 3, q: 'Two different numbers add up to 0. What do you know about them?', a: 'They are opposites, like 4 and ' + M + '4', w: [['Both of them are 0', 'The question says they are different.'], ['Both of them are negative', 'Two negatives add up to a negative number.'], ['One of them is 0', 'Then the other must be 0 too, and they would not be different.']], x: 'A number and its opposite always add up to zero.'},
{c: 'muldiv', l: 1, q: 'Which sum shows 3 × (' + M + '5)?', a: '(' + M + '5) + (' + M + '5) + (' + M + '5)', w: [['3 + (' + M + '5)', 'That is one 5 below zero added to 3. You need three of them.'], ['(' + M + '3) + (' + M + '3) + (' + M + '3)', 'That is 3 lots of ' + M + '3.'], ['5 + 5 + 5', 'That is 3 × 5. Keep the minus sign.']], x: '3 × (' + M + '5) means three lots of ' + M + '5, which is ' + M + '15.'},
{c: 'muldiv', l: 2, q: 'The pattern goes: ' + M + '2 × 2 = ' + M + '4, ' + M + '2 × 1 = ' + M + '2, ' + M + '2 × 0 = 0. What is ' + M + '2 × (' + M + '1)?', a: '2', w: [[M + '2', 'The answers go up by 2 each time. After 0 comes 2.'], ['0', 'That is ' + M + '2 × 0. The next answer is 2 more.'], [M + '6', 'The answers go up, not down.']], x: 'The answers go up by 2: ' + M + '4, ' + M + '2, 0, 2.'},
{c: 'muldiv', l: 3, q: 'You multiply five negative numbers together. What do you know about the answer?', a: 'It is negative', w: [['It is positive', 'Pairs of negatives make positives, but one negative is left over.'], ['It is zero', 'You only get zero if one of the numbers is zero.'], ['It could be positive or negative', 'The sign depends only on how many negatives there are.']], x: 'An odd number of negative numbers multiplies to a negative answer.'},
{c: 'muldiv', l: 3, q: 'a × b is positive and a + b is negative. What must be true?', a: 'Both a and b are negative', w: [['Both a and b are positive', 'Then a + b would be positive.'], ['One is positive and one is negative', 'Then a × b would be negative.'], ['One of them is zero', 'Then a × b would be zero.']], x: 'Same signs give a positive product. Only two negatives also give a negative sum.'},
{c: 'mixed', l: 1, q: 'Why is (' + M + '7) × (' + M + '7) not equal to ' + M + '49?', a: 'Two negatives multiply to a positive', w: [['7 × 7 is not 49', '7 × 7 is 49. The sign is the problem.'], ['You must add the two numbers', 'The × sign means multiply.'], ['Negative numbers cannot be squared', 'They can. The answer is always positive.']], x: '(' + M + '7) × (' + M + '7) = 49.'},
{c: 'mixed', l: 2, q: 'Omar says ' + M + '5<sup>2</sup> and (' + M + '5)<sup>2</sup> are the same. Which answer is right?', a: 'No: they are ' + M + '25 and 25', w: [['Yes: they are both 25', 'With no brackets, only the 5 is squared, then the minus is put on.'], ['Yes: they are both ' + M + '25', 'With brackets, ' + M + '5 is multiplied by itself, which is positive.'], ['No: they are ' + M + '10 and 10', 'Squared means times itself, not times 2.']], x: 'The brackets show that the minus sign is squared too.'},
{c: 'mixed', l: 3, q: 'n is a negative whole number. Which one is the greatest?', a: 'n × n', w: [['n + n', 'Two negatives add up to a negative number.'], ['n ' + M + ' 1', 'That is one less than n, so it is still negative.'], ['n × 1', 'That is n itself, which is negative.']], x: 'n × n is the only positive one.'},
{c: 'mixed', l: 3, q: 'Which number makes □ × □ = ' + M + '16 true if both boxes hold the same number?', a: 'No such number', w: [[M + '4', M + '4 × (' + M + '4) = 16, which is positive.'], ['4', '4 × 4 = 16, which is positive.'], [M + '8', M + '8 × (' + M + '8) = 64. You halved 16, but the box is multiplied by itself.']], x: 'A number times itself is never negative.'},
{c: 'real', l: 1, q: 'Which one would you write as a negative number?', a: '20 metres below sea level', w: [['20 metres above sea level', 'Above sea level is positive.'], ['20\u00a0°C above freezing', 'Above zero is positive.'], ['A deposit of £20 in the bank', 'Money put in is positive.']], x: 'Below sea level is below zero, so we write ' + M + '20\u00a0m.'},
{c: 'real', l: 2, q: 'It is ' + M + '6\u00a0°C in Astana and ' + M + '2\u00a0°C in Oslo. Which sentence is true?', a: 'Oslo is 4\u00a0°C warmer', w: [['Astana is 4\u00a0°C warmer', M + '6\u00a0°C is colder than ' + M + '2\u00a0°C.'], ['Oslo is 8\u00a0°C warmer', 'You added 6 and 2. Both are on the same side of zero.'], ['Oslo is 4\u00a0°C colder', M + '2\u00a0°C is closer to zero, so it is warmer.']], x: 'From ' + M + '6 up to ' + M + '2 is 4 degrees.'},
{c: 'real', l: 3, q: 'A freezer goes from ' + M + '18\u00a0°C to ' + M + '12\u00a0°C. Mei says it is colder now, because 12 is less than 18. What is true?', a: 'It is 6\u00a0°C warmer', w: [['It is 6\u00a0°C colder', M + '12\u00a0°C is closer to zero than ' + M + '18\u00a0°C, so it is warmer.'], ['It is 30\u00a0°C warmer', 'You added 18 and 12. Both are on the same side of zero.'], ['It is 30\u00a0°C colder', 'It moved up the thermometer, and only from ' + M + '18 to ' + M + '12.']], x: 'From ' + M + '18 up to ' + M + '12 is 6 degrees.'}
],
words: [
{t: 'negative number', d: 'A number less than zero, like ' + M + '3.', no: ['minus', 'zero', 'below', 'less']},
{t: 'positive number', d: 'A number greater than zero, like 8.', no: ['plus', 'zero', 'above', 'negative']},
{t: 'zero', d: 'The number between ' + M + '1 and 1. It has no sign.', no: ['nothing', 'nought', 'number', 'middle']},
{t: 'integer', d: 'A whole number. It can be below zero, zero or above zero.', no: ['whole', 'number', 'decimal', 'fraction']},
{t: 'number line', d: 'A straight line marked with values in order, smaller on the left.', no: ['ruler', 'left', 'right', 'order']},
{t: 'opposite', d: 'The partner on the other side of zero, the same distance away: 5 and ' + M + '5.', no: ['other', 'side', 'zero', 'different']},
{t: 'temperature', d: 'How hot or cold something is, measured in °C.', no: ['hot', 'cold', 'weather', 'degrees']},
{t: 'freezing point', d: 'For water, this is 0\u00a0°C: liquid turns to ice.', no: ['ice', 'water', 'cold', 'zero']},
{t: 'sea level', d: 'The height called 0\u00a0m on maps. Places can be above it or below it.', no: ['ocean', 'water', 'height', 'beach']},
{t: 'debt', d: 'Money that you must pay back.', no: ['money', 'owe', 'bank', 'borrow']},
{t: 'balance', d: 'How much money is in a bank account. It can go below zero.', no: ['bank', 'money', 'account', 'scales']},
{t: 'difference', d: 'What you get when you subtract. It tells you how far apart two numbers are.', no: ['subtract', 'minus', 'take away', 'apart']},
{t: 'sum', d: 'What you get when you add numbers together.', no: ['add', 'plus', 'total', 'together']},
{t: 'product', d: 'What you get when you multiply numbers together.', no: ['multiply', 'times', 'answer', 'shop']},
{t: 'quotient', d: 'What you get when you divide one number by another.', no: ['divide', 'share', 'answer', 'split']},
{t: 'square', d: 'To multiply a number by itself. With ' + M + '4 you get 16.', no: ['itself', 'multiply', 'shape', 'two']},
{t: 'greater than', d: 'Further to the right on a number line. The sign is >.', no: ['bigger', 'more', 'sign', 'less']},
{t: 'brackets', d: 'Curved marks around part of a sum. We often put them around ' + M + '3 after another sign.', no: ['curved', 'round', 'first', 'around']}
]});
})();
