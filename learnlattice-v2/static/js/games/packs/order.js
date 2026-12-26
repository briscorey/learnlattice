/* Question set: order of operations. Makers for all five parts, plus reasoning questions and key words. */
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
var S2 = '<sup>2</sup>', S3 = '<sup>3</sup>';
function gbp(v) { return '£' + v; }
function eq(q, a, c, x) { return mk(q, a, c, x); }   /* options are calculations: text */
/* the value of a calculation written with + − × ÷ and brackets */
function val(e) { return Function('return (' + e.replace(/<sup>(\d)<\/sup>/g, '**$1').replace(/\u2212/g, '-').replace(/×/g, '*').replace(/÷/g, '/') + ')')(); }

/* a fraction keeps its minus sign, whole number, brackets and full stop: no new line between them */
function keep(p) {
  var fr = '<span class="llg-fr"><span>(?:(?!</span>).)*</span><span>(?:(?!</span>).)*</span></span>', re = new RegExp('[\u2212\\d(]+' + fr + '[.,?;:)!%]*|' + fr + '[.,?;:)!%]+', 'g');
  function fix(s) { return s && typeof s === 'string' ? s.replace(re, '<span style="white-space:nowrap">$&</span>') : s; }
  function all(q) { if (q) { q.q = fix(q.q); q.a = fix(q.a); q.x = fix(q.x); q.w = q.w.map(function (c) { return [fix(c[0]), fix(c[1])]; }); } return q; }
  p.qs = p.qs.map(all); Object.keys(p.gen).forEach(function (k) { var f = p.gen[k]; p.gen[k] = function (r, l) { return all(f(r, l)); }; }); return p;
}
keep(LLG.pack({id: 'order', name: 'Order of operations', subject: 'maths', grades: '6 to 8',
cats: [{id: 'first', name: 'What comes first?'}, {id: 'four', name: 'The four operations'}, {id: 'brackets', name: 'Brackets'}, {id: 'powers', name: 'Powers and roots'}, {id: 'insert', name: 'Placing brackets'}],
gen: {
first: function (r, l) {
  var L = LLG, a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), d;
  function step(e, right, wr, x) { return eq(r.pick(['Which part do you work out first in ' + e + '?', 'You want the value of ' + e + '. What is your first step?', e + ': where do you start?']), right, wr, x); }
  return r.pick([[
    function () {
      while (a === b || a === c) a++; var s = r.pick(['+', M]); if (s === M) a += b * c;
      return step(a + ' ' + s + ' ' + b + ' × ' + c, b + ' × ' + c, [[a + ' ' + s + ' ' + b, 'Reading left to right does not work here. Multiply before you ' + (s === M ? 'subtract.' : 'add.')], [a + ' × ' + c, a + ' and ' + c + ' are not next to the same × sign.'], ['It makes no difference', 'It does. Try both ways: you get two different answers.']], '× comes before ' + s + ', so start with ' + b + ' × ' + c + '.');
    },
    function () {
      d = b * c; a += 9; if (a === d) a++; var s = r.pick(['+', M]);
      return step(a + ' ' + s + ' ' + d + ' ÷ ' + b, d + ' ÷ ' + b, [[a + ' ' + s + ' ' + d, 'Divide before you ' + (s === M ? 'subtract' : 'add') + '.'], [a + ' ÷ ' + b, 'Only ' + d + ' is divided by ' + b + '.'], ['It makes no difference', 'It does. The two orders give different answers.']], '÷ comes before ' + s + ', so start with ' + d + ' ÷ ' + b + '.');
    },
    function () {
      while (c === b || c === a) c++;
      return step(a + ' × (' + b + ' + ' + c + ')', b + ' + ' + c, [[a + ' × ' + b, 'The brackets come first, even before ×.'], [a + ' × ' + c, 'The brackets come first. ' + a + ' multiplies the whole bracket.'], ['It makes no difference', 'Working out only one × first gives a different answer.']], 'Brackets come first: ' + b + ' + ' + c + '.');
    }
  ], [
    function () {
      a += 3; if (b === c) b++; if (b === 2 || c === 2) { b += 1; c += 1; }
      if (b === c) b++;
      return step(a + ' + ' + b + ' × ' + c + S2, c + S2, [[a + ' + ' + b, 'Adding comes last here.'], [b + ' × ' + c, 'The small 2 belongs only to the ' + c + '. Square it first.'], ['(' + b + ' × ' + c + ')' + S2, 'There are no brackets. Only the ' + c + ' is squared.']], 'Powers come before × and +, so start with ' + c + '².');
    },
    function () {
      if (b === 2) b = 3; d = r.int(1, 9) + b * c * c; if (c === 2) { c = 3; d += 5 * b; }
      return eq('What is the next line of working for ' + d + ' ' + M + ' ' + b + ' × ' + c + S2 + '?', d + ' ' + M + ' ' + b + ' × ' + c * c, [[d + ' ' + M + ' ' + b * c + S2, 'Square the ' + c + ' before you multiply.'], [d + ' ' + M + ' ' + b + ' × ' + 2 * c, c + '² is ' + c + ' × ' + c + ', not ' + c + ' × 2.'], [(d - b) + ' × ' + c * c, 'Multiply before you subtract.']], 'Do the power first: ' + c + '² = ' + c * c + '.');
    },
    function () {
      d = r.int(2, 9); if (d === c) d++; a += c + d;
      return eq('What is the next line of working for ' + a + ' ' + M + ' ' + c + ' + ' + d + '?', (a - c) + ' + ' + d, [[a + ' ' + M + ' ' + (c + d), '+ and ' + M + ' are equal partners. Go from left to right.'], [a + ' + ' + (c + d), 'The ' + c + ' is taken away, not added.'], [(a - d) + ' + ' + c, 'The ' + d + ' is added, not taken away.']], 'Only + and ' + M + ', so work from left to right: ' + a + ' ' + M + ' ' + c + ' = ' + (a - c) + '.');
    },
    function () {
      d = b * c; a = b * r.int(3, 8); d = r.int(2, 5); 
      return eq('What is the next line of working for ' + a + ' ÷ ' + b + ' × ' + d + '?', a / b + ' × ' + d, [[a + ' ÷ ' + b * d, '× and ÷ are equal partners. Go from left to right.'], [a * d + ' ÷ ' + b * d, 'Only ' + a + ' is multiplied by ' + d + ', not ' + b + '.'], [a + ' × ' + b * d, 'The ' + b + ' divides. It does not multiply.']], 'Only × and ÷, so work from left to right: ' + a + ' ÷ ' + b + ' = ' + a / b + '.');
    }
  ], [
    function () {
      d = b + r.int(2, 6); a += 1; var k = r.int(0, 2), e = k === 0 ? a + ' + (' + d + ' ' + M + ' ' + b + ') × ' + c : k === 1 ? c + ' × ' + d + ' ' + M + ' ' + a + ' ÷ (' + b + ' + 1)' : '(' + a + ' + ' + d + ') ÷ ' + c + ' × ' + b,
        n = {p: 'The addition', m: 'The subtraction', t: 'The multiplication', v: 'The division'};
      if (k === 0) return eq('In ' + e + ', which operation do you do last?', n.p, [[n.t, 'Multiply before you add the ' + a + '.'], [n.m, 'The subtraction is in brackets, so it is first.'], ['Any of them: the order is free', 'Each order gives a different answer.']], 'Brackets, then ×, then +. The addition is last.');
      if (k === 1) return eq('In ' + e + ', which operation do you do last?', n.m, [[n.p, 'The addition is in brackets, so it is first.'], [n.v, 'Divide before you subtract.'], [n.t, 'Multiply before you subtract.']], 'Brackets, then × and ÷, then ' + M + '. The subtraction is last.');
      return eq('In ' + e + ', which operation do you do last?', n.t, [[n.p, 'The addition is in brackets, so it is first.'], [n.v, '÷ and × are equal partners, so go from left to right. ÷ is on the left.'], ['Any of them: the order is free', 'The rule tells you: brackets first, then left to right.']], 'Brackets first, then ÷ and × from left to right. The multiplication is last.');
    },
    function () {
      if (c < 3) c = 3; var g = r.int(1, 4), h = g + r.int(3, 5); d = r.int(2, 9);
      return eq('What is the next line of working for ' + d + ' + ' + c + ' × (' + h + ' ' + M + ' ' + g + ')' + S2 + '?', d + ' + ' + c + ' × ' + (h - g) + S2, [[(d + c) + ' × ' + (h - g) + S2, 'Do not add the ' + d + ' yet. It is last.'], [d + ' + ' + c + ' × ' + (h * h - g * g), 'Do the bracket first, then square the result.'], [d + ' + ' + (c * h - g) + S2, 'The brackets come before the ×.']], 'Do the bracket first: ' + h + ' ' + M + ' ' + g + ' = ' + (h - g) + '.');
    },
    function () {
      if (b === c) b++; d = r.int(2, 9); if (d === a) d++;
      return eq('Which one has the same value as ' + a + ' × ' + b + ' + ' + d + ' × ' + c + '?', '(' + a + ' × ' + b + ') + (' + d + ' × ' + c + ')', [[a + ' × (' + b + ' + ' + d + ') × ' + c, 'The + is last. These brackets would make it first.'], ['(' + a + ' × ' + b + ' + ' + d + ') × ' + c, 'Only the ' + d + ' is multiplied by ' + c + '.'], [a + ' × (' + b + ' + ' + d + ' × ' + c + ')', 'Only the ' + b + ' is multiplied by ' + a + '.']], 'Both × are done before the +. Here the brackets only show the usual order.');
    }
  ]][l - 1])();
},
four: function (r, l) {
  var L = LLG, a = r.int(2, 12), b = r.int(2, 9), c = r.int(2, 9), d, e, who = r.pick(NAMES);
  return r.pick([[
    function () { e = a + b * c; return mk(ask(r, a + ' + ' + b + ' × ' + c), e, [[(a + b) * c, 'You added first. Multiply before you add.'], [a + b + c, 'You added all three. One sign is ×.'], [a * b + c, 'You swapped the + and the ×.'], [b * c, 'You forgot to add the ' + a + '.']], b + ' × ' + c + ' = ' + b * c + ', then ' + a + ' + ' + b * c + ' = ' + e + '.'); },
    function () { a += b * c; e = a - b * c; return mk(ask(r, a + ' ' + M + ' ' + b + ' × ' + c), e, [[(a - b) * c, 'You subtracted first. Multiply before you subtract.'], [a - b - c, 'You subtracted both. ' + b + ' and ' + c + ' are multiplied.'], [a - b + c, 'You used the wrong sign with ' + c + '. It is ×.'], [b * c, 'Now take this away from ' + a + '.']], b + ' × ' + c + ' = ' + b * c + ', then ' + a + ' ' + M + ' ' + b * c + ' = ' + e + '.'); },
    function () { d = b * c; a = b * r.int(1, 6) + b * (r.chance(.5) ? 1 : 0); e = a + c; return mk(ask(r, a + ' + ' + d + ' ÷ ' + b), e, [[(a + d) / b, 'You added first. Divide before you add.'], [a + d - b, 'You subtracted the ' + b + '. The sign is ÷.'], [c, 'That is ' + d + ' ÷ ' + b + '. Now add the ' + a + '.']], d + ' ÷ ' + b + ' = ' + c + ', then ' + a + ' + ' + c + ' = ' + e + '.'); },
    function () {
      var T = r.pick([['a museum ticket', 'a map', 'maps'], ['a noodle soup', 'a dumpling', 'dumplings'], ['a notebook', 'a pen', 'pens'], ['a bus pass', 'a snack', 'snacks'], ['a football', 'a drink', 'drinks']]); a += 5; b = r.int(2, 4); c = r.int(3, 6); e = a + b * c;
      return mk('At a shop, ' + T[0] + ' costs £' + a + ' and ' + T[1] + ' costs £' + b + '. ' + who + ' buys one ' + T[0].replace(/^an? /, '') + ' and ' + c + ' ' + T[2] + '. What is the total?', e, [[(a + b) * c, 'Only the ' + T[2] + ' are multiplied by ' + c + '.'], [a + b, 'That is for one of each. There are ' + c + ' ' + T[2] + '.'], [a + b + c, c + ' is how many, not a price. Multiply it by £' + b + '.']], a + ' + ' + c + ' × ' + b + ' = ' + a + ' + ' + b * c + ' = £' + e + '.', {f: gbp});
    }
  ], [
    function () { d = r.int(2, 9); var mi = a * b > c * d && r.chance(.6); e = mi ? a * b - c * d : a * b + c * d; var s = mi ? M : '+'; return mk(ask(r, a + ' × ' + b + ' ' + s + ' ' + c + ' × ' + d), e, [[(mi ? a * b - c : a * b + c) * d, 'You went from left to right. Do both × before the ' + s + '.'], [mi ? a * (b - c) * d : a * (b + c) * d, 'You did the ' + s + ' first. It comes last.'], [mi ? a * b - c - d : a * b + c + d, 'The last sign is ×.'], [mi ? a * b + c * d : a * b - c * d, 'Look at the sign in the middle.']], a + ' × ' + b + ' = ' + a * b + ' and ' + c + ' × ' + d + ' = ' + c * d + '. Then ' + a * b + ' ' + s + ' ' + c * d + ' = ' + e + '.'); },
    function () { a += b + c + 2; e = a - b + c; return mk(ask(r, a + ' ' + M + ' ' + b + ' + ' + c), e, [[a - b - c, 'You added ' + b + ' + ' + c + ' first. Work from left to right.'], [a + b + c, 'The ' + b + ' is taken away.'], [a - b, 'You forgot to add the ' + c + '.']], 'Left to right: ' + a + ' ' + M + ' ' + b + ' = ' + (a - b) + ', then ' + (a - b) + ' + ' + c + ' = ' + e + '.'); },
    function () { c = r.int(2, 5); d = r.int(1, 6); a = b * c * d; e = a / b * c; return mk(ask(r, a + ' ÷ ' + b + ' × ' + c), e, [[a / (b * c), 'You did ' + b + ' × ' + c + ' first. Work from left to right.'], [a / b, 'That is ' + a + ' ÷ ' + b + '. Now multiply by ' + c + '.'], [a / b + c, 'The last sign is ×, not +.']], 'Left to right: ' + a + ' ÷ ' + b + ' = ' + a / b + ', then ' + a / b + ' × ' + c + ' = ' + e + '.'); },
    function () {
      var T = r.pick([['mangoes', 'melons', 'fruit'], ['pens', 'notebooks', 'school things'], ['adult tickets', 'child tickets', 'tickets'], ['samosas', 'juices', 'food and drink']]), k = r.int(2, 4); a = r.int(2, 6); b = r.int(2, 5); c = r.int(2, 5); if (a === c) c++; if (k === b) k++; if (T[0] === 'adult tickets' && b < k) { var sw = b; b = k; k = sw; } e = a * b + c * k;
      return mk(who + ' buys ' + a + ' ' + T[0] + ' at £' + b + ' each and ' + c + ' ' + T[1] + ' at £' + k + ' each. How much is it in total?', e, [[(a * b + c) * k, 'You went from left to right. Find each cost, then add.'], [(a + c) * (b + k), 'Not everything costs both prices. Find each cost, then add.'], [a * b, 'That is only the ' + T[0] + '.'], [a + b + c + k, 'Multiply how many by the price.']], a + ' × ' + b + ' = ' + a * b + ' and ' + c + ' × ' + k + ' = ' + c * k + '. The total is £' + e + '.', {f: gbp});
    }
  ], [
    function () { d = r.int(2, 9); a += b * c; e = a - b * c + d; return mk(ask(r, a + ' ' + M + ' ' + b + ' × ' + c + ' + ' + d), e, [[a - b * c - d, 'The ' + d + ' is added. Only ' + b + ' × ' + c + ' is taken away.'], [(a - b) * c + d, 'You subtracted first. Multiply first.'], [(a - b) * (c + d), 'Multiply before you add or subtract.'], [a - b * c, 'You forgot the + ' + d + '.']], b + ' × ' + c + ' = ' + b * c + '. Then ' + a + ' ' + M + ' ' + b * c + ' + ' + d + ' = ' + e + '.'); },
    function () { var k = r.int(2, 6), m = r.int(2, 8); d = k * m; e = a * b + m - 1; c = r.int(1, 9); e = a * b - m + c; if (e <= 0) { e += 20; c += 20; } return mk(ask(r, a + ' × ' + b + ' ' + M + ' ' + d + ' ÷ ' + k + ' + ' + c), e, [[(a * b - d) / k + c, 'You subtracted before you divided.'], [a * b - m - c, 'The ' + c + ' is added at the end.'], [a * b + m + c, 'The ' + m + ' is taken away.'], [a * b - m, 'You forgot the + ' + c + '.']], a + ' × ' + b + ' = ' + a * b + ' and ' + d + ' ÷ ' + k + ' = ' + m + '. Then ' + a * b + ' ' + M + ' ' + m + ' + ' + c + ' = ' + e + '.'); },
    function () { var t = a + b * c, sw = r.chance(.5); return mk((sw ? '□ × ' + b + ' + ' + a : a + ' + ' + b + ' × □') + ' = ' + t + '. What number is in the box?', c, [[t - a, 'That is what ' + b + ' × □ must be. Now divide by ' + b + '.'], [t / (a + b), 'You did ' + a + ' + ' + b + ' first. The × comes first.'], [(t - b) / a, 'You swapped the jobs of ' + a + ' and ' + b + '.'], [t - a - b, 'Undo × with ÷, not with ' + M + '.'], [t + a, 'Undo + ' + a + ' by taking ' + a + ' away.']], t + ' ' + M + ' ' + a + ' = ' + b * c + ', and ' + b * c + ' ÷ ' + b + ' = ' + c + '.'); },
    function () { a = r.int(3, 7); b = r.int(3, 9); c = r.int(2, 6); d = r.int(2, 4); var note = Math.ceil((a * b + c * d + 1) / 10) * 10; e = note - a * b - c * d; return mk(who + ' has £' + note + ' and buys ' + a + ' books at £' + b + ' each and ' + c + ' pens at £' + d + ' each. How much is left?', e, [[note - a * b, 'You forgot the pens.'], [a * b + c * d, 'That is the cost. Take it away from £' + note + '.'], [note - a * b + c * d, 'The pens cost money too. Take them away.'], [note - c * d, 'You forgot the books.']], note + ' ' + M + ' ' + a + ' × ' + b + ' ' + M + ' ' + c + ' × ' + d + ' = ' + note + ' ' + M + ' ' + a * b + ' ' + M + ' ' + c * d + ' = £' + e + '.', {f: gbp}); }
  ]][l - 1])();
},
brackets: function (r, l) {
  var L = LLG, a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), d, e, who = r.pick(NAMES);
  return r.pick([[
    function () { e = (a + b) * c; var fl = r.chance(.4); return mk(ask(r, fl ? c + ' × (' + a + ' + ' + b + ')' : '(' + a + ' + ' + b + ') × ' + c), e, [[fl ? c * a + b : a + b * c, 'That is the answer with no brackets. Do the bracket first.'], [fl ? c * b + a : a * c + b, 'The ' + c + ' multiplies the whole bracket.'], [a + b + c, 'The sign next to ' + c + ' is ×.']], a + ' + ' + b + ' = ' + (a + b) + ', then ' + (a + b) + ' × ' + c + ' = ' + e + '.'); },
    function () { a = b + r.int(2, 7); e = c * (a - b); return mk(ask(r, c + ' × (' + a + ' ' + M + ' ' + b + ')'), e, [[c * a - b, 'That is the answer with no brackets. Do the bracket first.'], [c * (a + b), 'The bracket says ' + M + ', not +.'], [a - b, 'That is only the bracket. Now multiply by ' + c + '.'], [c * a, 'You forgot to take ' + b + ' away.']], a + ' ' + M + ' ' + b + ' = ' + (a - b) + ', then ' + c + ' × ' + (a - b) + ' = ' + e + '.'); },
    function () { e = r.int(2, 9); d = e * (a + b); return mk(ask(r, d + ' ÷ (' + a + ' + ' + b + ')'), e, [[d / a + b, 'That is the answer with no brackets. Do the bracket first.'], [d / a, 'You divided only by ' + a + '. Divide by the whole bracket.'], [d / b, 'You divided only by ' + b + '. Divide by the whole bracket.'], [a + b, 'That is the bracket. Now do ' + d + ' ÷ ' + (a + b) + '.'], [d - a - b, 'You subtracted. The sign is ÷.'], [e + 1, 'Check: ' + (a + b) + ' × ' + (e + 1) + ' = ' + (a + b) * (e + 1) + ', which is too big.']], a + ' + ' + b + ' = ' + (a + b) + ', then ' + d + ' ÷ ' + (a + b) + ' = ' + e + '.'); }
  ], [
    function () { d = a + b + r.int(1, 12); e = d - a - b; return mk(ask(r, d + ' ' + M + ' (' + a + ' + ' + b + ')'), e, [[d - a + b, 'Take away the whole bracket, not only the ' + a + '.'], [d + a + b, 'The sign before the bracket is ' + M + '.'], [a + b, 'That is the bracket. Now take it away from ' + d + '.']], a + ' + ' + b + ' = ' + (a + b) + ', then ' + d + ' ' + M + ' ' + (a + b) + ' = ' + e + '.'); },
    function () { d = c + r.int(2, 6); e = (a + b) * (d - c); return mk(ask(r, '(' + a + ' + ' + b + ') × (' + d + ' ' + M + ' ' + c + ')'), e, [[a + b * d - c, 'That is the answer with no brackets.'], [(a + b) * d - c, 'Do the second bracket before you multiply.'], [a + b + d - c, 'The two brackets are multiplied, not added.'], [(a + b) * (d + c), 'The second bracket says ' + M + '.']], 'The brackets are ' + (a + b) + ' and ' + (d - c) + ', and ' + (a + b) + ' × ' + (d - c) + ' = ' + e + '.'); },
    function () { d = r.int(2, 6); e = r.int(2, 9); a = d * e - b; if (a < 1) { a += 2 * d; e += 2; } return mk(ask(r, L.frac(a + ' + ' + b, d)), e, [[a + b / d, 'The line works like brackets. Add first, then divide it all.'], [a / d + b, 'Divide the whole top, not only ' + a + '.'], [a + b, 'That is the top. Now divide by ' + d + '.'], [a + b - d, 'The line means divide, not subtract.']], 'Top first: ' + a + ' + ' + b + ' = ' + (a + b) + '. Then ' + (a + b) + ' ÷ ' + d + ' = ' + e + '.'); },
    function () { var k = r.pick([['A lunch box holds a roll for £', ' and a drink for £', 'lunch boxes'], ['A kit has a shirt for £', ' and socks for £', 'kits'], ['A set has a brush for £', ' and paint for £', 'sets']]); a += 3; e = (a + b) * c; return mk(k[0] + a + k[1] + b + '. ' + who + ' buys ' + c + ' ' + k[2] + '. What is the total cost?', e, [[a + b * c, 'Both things are in every one. Add them first: (' + a + ' + ' + b + ') × ' + c + '.'], [a * c + b, 'You multiplied only the first price.'], [a + b, 'That is the cost of one. There are ' + c + '.']], '(' + a + ' + ' + b + ') × ' + c + ' = ' + (a + b) + ' × ' + c + ' = £' + e + '.', {f: gbp}); }
  ], [
    function () { d = a + b + r.int(1, 6); c = r.int(2, 6); e = c * (d - (a + b)); return mk(ask(r, c + ' × [' + d + ' ' + M + ' (' + a + ' + ' + b + ')]'), e, [[c * (d - a + b), 'Take away the whole of (' + a + ' + ' + b + ').'], [c * d - (a + b), 'Finish the square brackets before you multiply.'], [d - a - b, 'Now multiply by ' + c + '.']], 'Inside out: ' + a + ' + ' + b + ' = ' + (a + b) + ', ' + d + ' ' + M + ' ' + (a + b) + ' = ' + (d - a - b) + ', then ' + c + ' × ' + (d - a - b) + ' = ' + e + '.'); },
    function () { d = r.int(2, 5); var m = r.int(1, 4); e = r.int(2, 7); var bot = d + m, top = bot * e; a = r.int(1, top - 2); b = top - a; return mk(ask(r, L.frac(a + ' + ' + b, d + ' + ' + m)), e, [[(a + b) / d + m, 'Add the bottom first too. The line works like two brackets.'], [a / d + b / m, 'Do not split the fraction. Work out the top and the bottom first.'], [top - bot, 'The line means divide, not subtract.'], [top, 'That is the top. Now divide by ' + bot + '.']], 'Top: ' + top + '. Bottom: ' + bot + '. Then ' + top + ' ÷ ' + bot + ' = ' + e + '.'); },
    function () { d = c * (a + b); return mk('(□ + ' + a + ') × ' + c + ' = ' + d + '. What number is in the box?', b, [[a + b, 'That is the whole bracket. Now take away ' + a + '.'], [d - a, 'Undo the × ' + c + ' first.'], [a + b + a, 'Undo + ' + a + ' with ' + M + ' ' + a + '.'], [d - a - c, 'Undo × with ÷, not with ' + M + '.']], d + ' ÷ ' + c + ' = ' + (a + b) + ', and ' + (a + b) + ' ' + M + ' ' + a + ' = ' + b + '.'); },
    function () { d = r.int(2, 5); c = r.int(2, 6); var k = r.int(2, 6), h = k * c, u = r.int(1, h - 1), v = h - u; e = d * b + k; return mk(ask(r, d + ' × ' + b + ' + (' + u + ' + ' + v + ') ÷ ' + c), e, [[(d * b + h) / c, 'Divide only the bracket by ' + c + '.'], [d * b + u + v / c, 'Add inside the bracket before you divide.'], [d * (b + k), 'Multiply ' + d + ' × ' + b + ' before you add.'], [d * b + h, 'You forgot to divide the bracket by ' + c + '.'], [d * b - k, 'The sign before the bracket is +.']], 'The bracket is ' + h + ', and ' + h + ' ÷ ' + c + ' = ' + k + '. Then ' + d * b + ' + ' + k + ' = ' + e + '.'); }
  ]][l - 1])();
},
powers: function (r, l) {
  var L = LLG, a = r.int(1, 12), b = r.int(2, 9), c = r.int(2, 6), d, e, R = r.pick([[9, 16], [16, 9], [36, 64], [64, 36]]);
  return r.pick([[
    function () { if (b === 2) b = 3; e = a + b * b; return mk(ask(r, a + ' + ' + b + S2), e, [[(a + b) * (a + b), 'You added first. Square before you add.'], [a + 2 * b, b + '² is ' + b + ' × ' + b + ', not ' + b + ' × 2.'], [b * b, 'Now add the ' + a + '.']], b + '² = ' + b * b + ', then ' + a + ' + ' + b * b + ' = ' + e + '.'); },
    function () { if (b === 2) b = 5; a = r.int(1, b * b - 1); if (a > 20) a -= 20; e = b * b - a; return mk(ask(r, b + S2 + ' ' + M + ' ' + a), e, [[2 * b - a, b + '² is ' + b + ' × ' + b + ', not ' + b + ' × 2.'], [(b - a) * (b - a), 'Only the ' + b + ' is squared.'], [b * b + a, 'The sign is ' + M + '.'], [b * b, 'Now take away the ' + a + '.']], b + '² = ' + b * b + ', then ' + b * b + ' ' + M + ' ' + a + ' = ' + e + '.'); },
    function () { a = r.int(2, 5); b = r.int(3, 6); if (r.chance(.3)) b = 10; e = a * b * b; return mk(ask(r, a + ' × ' + b + S2), e, [[a * a * b * b, 'Only the ' + b + ' is squared, not the ' + a + '.'], [a * b * 2, b + '² is ' + b + ' × ' + b + ', not ' + b + ' × 2.'], [b * b, 'Now multiply by ' + a + '.'], [a + b * b, 'The sign is ×.']], b + '² = ' + b * b + ', then ' + a + ' × ' + b * b + ' = ' + e + '.'); },
    function () { d = r.pick([4, 9, 16, 25, 36, 49, 64, 81, 100]); var s = Math.sqrt(d); a = r.int(2, 12); e = a + s; return mk(ask(r, a + ' + √' + d), e, [[a + d / 2, 'A square root is not half. Which number times itself makes ' + d + '?'], [a + d, 'You forgot the square root sign.'], [s, 'Now add the ' + a + '.'], [a * s, 'The sign is +, not ×.']], '√' + d + ' = ' + s + ', then ' + a + ' + ' + s + ' = ' + e + '.'); }
  ], [
    function () { if (c === 2) c = 3; b = r.int(2, 5); e = b * c * c + a; return mk(ask(r, b + ' × ' + c + S2 + ' + ' + a), e, [[b * c * b * c + a, 'Only the ' + c + ' is squared.'], [b * (c * c + a), 'Multiply before you add the ' + a + '.'], [b * c * 2 + a, c + '² is ' + c + ' × ' + c + ', not ' + c + ' × 2.']], c + '² = ' + c * c + '. Then ' + b + ' × ' + c * c + ' = ' + b * c * c + ', and ' + b * c * c + ' + ' + a + ' = ' + e + '.'); },
    function () { a = r.int(1, 7); b = r.int(2, 5); e = (a + b) * (a + b); return mk(ask(r, '(' + a + ' + ' + b + ')' + S2), e, [[a * a + b * b, 'Do the bracket first. Do not square each number by itself.'], [2 * (a + b), 'Squared means times itself, not times 2.'], [a + b * b, 'The whole bracket is squared.']], a + ' + ' + b + ' = ' + (a + b) + ', and ' + (a + b) + '² = ' + e + '.'); },
    function () { c = r.pick([2, 3, 4, 5, 10]); a = r.int(1, 9); var mi = r.chance(.5) && c > 2; e = c * c * c + (mi ? -a : a); return mk(ask(r, c + S3 + (mi ? ' ' + M + ' ' : ' + ') + a), e, [[3 * c + (mi ? -a : a), c + '³ is ' + c + ' × ' + c + ' × ' + c + ', not ' + c + ' × 3.'], [c * c + (mi ? -a : a), 'That uses ' + c + '². Multiply by ' + c + ' once more.'], [c * c * c + (mi ? a : -a), 'Look at the sign before the ' + a + '.']], c + '³ = ' + c * c * c + ', then ' + c * c * c + (mi ? ' ' + M + ' ' : ' + ') + a + ' = ' + e + '.'); },
    function () { d = r.pick([9, 16, 25, 36, 49, 64, 81, 100]); var s = Math.sqrt(d); b = r.int(2, 6); a = r.int(1, 9); e = b * s - a; return mk(ask(r, b + ' × √' + d + ' ' + M + ' ' + a), e, [[b * d / 2 - a, 'A square root is not half of the number.'], [b * (s - a), 'Multiply before you subtract.'], [b * s, 'You forgot to take away ' + a + '.'], [b * s + a, 'The sign before the ' + a + ' is ' + M + '.']], '√' + d + ' = ' + s + '. Then ' + b + ' × ' + s + ' = ' + b * s + ', and ' + b * s + ' ' + M + ' ' + a + ' = ' + e + '.'); }
  ], [
    function () { b = r.int(1, 5); a = b + r.int(2, 5); e = c * (a - b) * (a - b); return mk(ask(r, c + ' × (' + a + ' ' + M + ' ' + b + ')' + S2), e, [[c * (a - b) * c * (a - b), 'Only the bracket is squared, not the ' + c + '.'], [c * (a * a - b * b), 'Do the bracket first, then square it.'], [c * (a - b) * 2, 'Squared means times itself, not times 2.']], a + ' ' + M + ' ' + b + ' = ' + (a - b) + ', and ' + (a - b) + '² = ' + (a - b) * (a - b) + '. Then ' + c + ' × ' + (a - b) * (a - b) + ' = ' + e + '.'); },
    function () { var s = Math.sqrt(R[0]) + Math.sqrt(R[1]); d = Math.sqrt(R[0] + R[1]); a = r.int(2, 9); var mu = a < 6 && r.chance(.5); e = mu ? a * d : a + d; return mk(ask(r, a + (mu ? ' × ' : ' + ') + '√(' + R[0] + ' + ' + R[1] + ')'), e, [[mu ? a * s : a + s, 'Add under the root first. √' + R[0] + ' + √' + R[1] + ' is not the same.'], [d, 'Now ' + (mu ? 'multiply by ' : 'add ') + a + '.'], [mu ? a * (R[0] + R[1]) : a + R[0] + R[1], 'You forgot the square root.'], [mu ? a + d : a * d, 'Check the sign after the ' + a + '.']], R[0] + ' + ' + R[1] + ' = ' + (R[0] + R[1]) + ', √' + (R[0] + R[1]) + ' = ' + d + ', and ' + a + (mu ? ' × ' : ' + ') + d + ' = ' + e + '.'); },
    function () { b = r.int(2, 5); a = b + r.int(1, 5); e = a * a - b * b; return mk(ask(r, a + S2 + ' ' + M + ' ' + b + S2), e, [[(a - b) * (a - b), 'Square each number first, then subtract.'], [2 * (a - b), 'Squared means times itself, not times 2.'], [a * a + b * b, 'The sign is ' + M + '.']], a * a + ' ' + M + ' ' + b * b + ' = ' + e + '.'); },
    function () { c = r.pick([2, 3]); b = r.int(2, 6); d = r.int(1, 4); var k = r.int(2, 6), t = b * k; e = c * c * c * d - k; if (e <= 0) { d += 1; e += c * c * c; } return mk(ask(r, c + S3 + ' × ' + d + ' ' + M + ' ' + t + ' ÷ ' + b), e, [[c * 3 * d - k, c + '³ is ' + c + ' × ' + c + ' × ' + c + ', not ' + c + ' × 3.'], [(c * c * c * d - t) / b, 'Divide before you subtract.'], [c * c * c * d + k, 'The sign in the middle is ' + M + '.'], [c * c * c * d - t, 'You forgot to divide ' + t + ' by ' + b + '.']], c * c * c + ' × ' + d + ' = ' + c * c * c * d + ' and ' + t + ' ÷ ' + b + ' = ' + k + '. Then ' + c * c * c * d + ' ' + M + ' ' + k + ' = ' + e + '.'); }
  ]][l - 1])();
},
insert: function (r, l) {
  var L = LLG, a, b, c, d, e, i, who = r.pick(NAMES);
  /* show every option's true value in its reason */
  function place(forms, plain, t) {
    var good = forms.filter(function (f) { return val(f) === t; })[0], v0 = val(plain), c = r.shuffle(forms.filter(function (f) { return val(f) !== t; })).map(function (f) { return [f, 'This makes ' + num(val(f)) + (val(f) === v0 ? ', the same as with no brackets.' : ', not ' + num(t) + '.')]; });
    return mk(r.pick(['Put in brackets to make ' + plain + ' equal to ' + num(t) + '.', plain + ' = ' + num(t) + ' is wrong. Where do brackets make it true?', 'Where do the brackets go so that ' + plain + ' = ' + num(t) + '?']), good, c, 'With brackets: ' + good + ' = ' + num(t) + '. With no brackets it is ' + num(v0) + '.');
  }
  function tri(o, v) { var x = v[0], y = v[1], z = v[2]; return ['(' + x + ' ' + o[0] + ' ' + y + ') ' + o[1] + ' ' + z, x + ' ' + o[0] + ' (' + y + ' ' + o[1] + ' ' + z + ')']; }
  function four(o, v) { var s = function (i, j) { for (var t = '' + v[i], k = i; k < j; k++) t += ' ' + o[k] + ' ' + v[k + 1]; return t; }; return ['(' + s(0, 1) + ') ' + o[1] + ' ' + s(2, 3), v[0] + ' ' + o[0] + ' (' + s(1, 2) + ') ' + o[2] + ' ' + v[3], s(0, 1) + ' ' + o[1] + ' (' + s(2, 3) + ')', '(' + s(0, 2) + ') ' + o[2] + ' ' + v[3], v[0] + ' ' + o[0] + ' (' + s(1, 3) + ')', '(' + s(0, 1) + ') ' + o[1] + ' (' + s(2, 3) + ')']; }
  function pickFour(ops) {
    for (i = 0; i < 200; i++) {
      var o = r.pick(ops), v = [r.int(2, 12), r.int(2, 9), r.int(2, 9), r.int(2, 6)], plain = v[0] + ' ' + o[0] + ' ' + v[1] + ' ' + o[1] + ' ' + v[2] + ' ' + o[2] + ' ' + v[3], f = four(o, v), vs = f.map(val), v0 = val(plain);
      if (vs.concat(v0).some(function (z) { return z % 1 || z < 0 || z > 200; })) continue;
      var ok = f.filter(function (z, k) { return vs[k] !== v0 && vs.filter(function (y) { return y === vs[k]; }).length === 1; }); if (!ok.length || vs.filter(function (y, k) { return vs.indexOf(y) === k; }).length < 4) continue;
      return place(f, plain, val(r.pick(ok)));
    }
    return place(four(['+', '×', M], [3, 4, 9, 2]), '3 + 4 × 9 ' + M + ' 2', 61);
  }
  return r.pick([[
    function () {
      var k = r.int(0, 2), n = r.pick([['Add ', ' and ', '+'], ['Subtract ', ' from ', M]]); a = r.int(3, 12); b = r.int(2, 9); c = r.int(2, 9); if (n[2] === M && b >= a) a = b + r.int(1, 5); if (a === b) a++;
      var first = '(' + a + ' ' + n[2] + ' ' + b + ')', w = n[2] === M ? 'Subtract ' + b + ' from ' + a : 'Add ' + a + ' and ' + b;
      if (n[2] === M) return eq(w + ', then multiply by ' + c + '. Which one shows this?', first + ' × ' + c, [[a + ' ' + M + ' ' + b + ' × ' + c, 'With no brackets, ' + b + ' × ' + c + ' is first.'], ['(' + b + ' ' + M + ' ' + a + ') × ' + c, 'Subtract ' + b + ' from ' + a + ' means start with ' + a + '.'], [a + ' ' + M + ' (' + b + ' × ' + c + ')', 'These brackets make the × first.']], 'The subtraction is first, so it goes in brackets.');
      return eq(w + ', then multiply by ' + c + '. Which one shows this?', first + ' × ' + c, [[a + ' + ' + b + ' × ' + c, 'With no brackets, ' + b + ' × ' + c + ' is first.'], [a + ' × ' + c + ' + ' + b, 'Here only the ' + a + ' is multiplied.'], [a + ' + (' + b + ' × ' + c + ')', 'These brackets make the × first.']], 'The adding is first, so it goes in brackets.');
    },
    function () {
      a = r.int(2, 9); b = r.int(2, 9); c = r.int(2, 6); if (b === a) b++; var pl = a + ' + ' + b + ' × ' + c, t = (a + b) * c;
      return eq('Which one is equal to ' + t + '?', '(' + a + ' + ' + b + ') × ' + c, [[a + ' + ' + b + ' × ' + c, 'Multiply first: this is ' + (a + b * c) + '.'], [a + ' + (' + b + ' × ' + c + ')', 'This is ' + (a + b * c) + '. The brackets are around the wrong part.'], ['(' + a + ' × ' + c + ') + ' + b, 'This is ' + (a * c + b) + '. The ' + b + ' is not multiplied.']], a + ' + ' + b + ' = ' + (a + b) + ', then ' + (a + b) + ' × ' + c + ' = ' + t + '.');
    },
    function () {
      var T = r.pick([['cinema ticket', 'box of popcorn', 'friends'], ['train ticket', 'lunch', 'students'], ['shirt', 'cap', 'players'], ['bowl of rice', 'tea', 'people'], ['swim', 'locker', 'children']]); a = r.int(5, 12); b = r.int(2, 4); c = r.int(3, 9);
      return eq('For one person, a ' + T[0] + ' costs £' + a + ' and a ' + T[1] + ' costs £' + b + '. Which one gives the cost for ' + c + ' ' + T[2] + '?', '(' + a + ' + ' + b + ') × ' + c, [[a + ' + ' + b + ' × ' + c, 'This pays for one ' + T[0] + ' only.'], [a + ' × ' + c + ' + ' + b, 'This pays for one ' + T[1] + ' only.'], ['(' + a + ' + ' + b + ') + ' + c, c + ' is the number of ' + T[2] + ', not a price.']], 'Add the cost for one person, then multiply by ' + c + '.');
    }
  ], [
    function () { return pickFour([['+', '×', M], ['+', '×', '+'], ['×', '+', '+'], ['×', '+', '×'], ['×', M, '+']]); },
    function () {
      a = r.int(8, 20); b = r.int(2, 6); c = r.int(1, 5); d = r.int(2, 5); if (b === c) b++; if (a <= b * d) a = b * d + r.int(1, 9);
      return eq('Which one keeps the same value if you rub out the brackets?', '(' + b + ' × ' + d + ') + ' + c, [['(' + b + ' + ' + c + ') × ' + d, 'Without brackets the × is first, so the value changes.'], [a + ' ' + M + ' (' + b + ' + ' + c + ')', 'Without brackets the ' + c + ' is added, not taken away.'], [b + ' × (' + c + ' + ' + d + ')', 'Without brackets only ' + b + ' × ' + c + ' is multiplied.']], 'The × is first anyway, so these brackets change nothing.');
    },
    function () {
      a = r.int(12, 30); b = r.int(2, 6); c = r.int(1, 5); if (b === c) c++; var u = r.pick([['mangoes', 'eats', 'gives away'], ['stickers', 'uses', 'gives away'], ['beads', 'uses', 'loses'], ['eggs', 'cooks', 'breaks']]);
      return eq(who + ' has ' + a + ' ' + u[0] + ', ' + u[1] + ' ' + b + ' and ' + u[2] + ' ' + c + '. Which one shows how many are left?', a + ' ' + M + ' (' + b + ' + ' + c + ')', [[a + ' ' + M + ' ' + b + ' + ' + c, 'This puts ' + c + ' back. They are gone too.'], ['(' + a + ' ' + M + ' ' + b + ') + ' + c, 'This puts ' + c + ' back. They are gone too.'], [a + ' ' + M + ' (' + b + ' ' + M + ' ' + c + ')', 'Both numbers are taken away, so add them in the bracket.']], b + ' + ' + c + ' are gone, so take the whole bracket away.');
    }
  ], [
    function () { return pickFour([['×', M, '×'], ['+', '×', M], ['×', '+', M], ['+', '÷', '+'], ['×', '+', '÷'], [M, '+', '×'], ['÷', '+', '×']]); },
    function () {
      for (i = 0; i < 99; i++) { a = r.int(2, 9); b = r.int(2, 9); c = r.int(2, 9); d = r.int(2, 9); if (b !== c) break; }
      var f = four(['+', '×', '+'], [a, b, c, d]).slice(0, 5), vs = f.map(val), v0 = a + b * c + d, mx = Math.max.apply(null, vs);
      return mk('Put ONE pair of brackets in ' + a + ' + ' + b + ' × ' + c + ' + ' + d + '. What is the greatest answer you can make?', mx, vs.map(function (z, k) { return [z, 'That is ' + f[k] + '. Another place gives more.']; }).filter(function (z) { return z[0] !== mx; }).concat([[(a + b) * (c + d), 'That needs two pairs of brackets.'], [v0, 'That is with no brackets.']]), 'The greatest is ' + f[vs.indexOf(mx)] + ' = ' + mx + '.');
    },
    function () {
      a = r.int(2, 6); b = r.int(1, 5); c = r.int(1, 9); if (b === 1) b = 2; var t = (a + b) * (a + b) + c;
      return eq('Which one is equal to ' + t + '?', '(' + a + ' + ' + b + ')' + S2 + ' + ' + c, [[a + ' + ' + b + S2 + ' + ' + c, 'Only the ' + b + ' is squared here: this is ' + (a + b * b + c) + '.'], [a + S2 + ' + ' + b + S2 + ' + ' + c, 'Squaring each number first makes ' + (a * a + b * b + c) + '.'], ['(' + a + ' + ' + b + ') × 2 + ' + c, 'Squared is not times 2: this is ' + (2 * (a + b) + c) + '.']], '(' + a + ' + ' + b + ')² = ' + (a + b) * (a + b) + ', then ' + (a + b) * (a + b) + ' + ' + c + ' = ' + t + '.');
    }
  ]][l - 1])();
}
},
qs: [
{c: 'first', l: 1, q: 'Which operation is an equal partner of ×?', a: '÷', w: [['+', '+ comes after ×. Its partner is ' + M + '.'], [M, M + ' comes after ×. Its partner is +.'], ['√', 'Roots come before ×, with the powers.']], x: '× and ÷ are done together, from left to right.'},
{c: 'first', l: 2, q: 'Some students learn “BIDMAS” or “PEMDAS”. Does ÷ always come before ×?', a: 'No: work from left to right', w: [['Yes: D comes before M in BIDMAS', 'In PEMDAS, M comes first. The letters share one step.'], ['No: × always comes before ÷', 'Neither is first. In 12 ÷ 2 × 3 the ÷ is first.'], ['Yes: ÷ makes numbers smaller', 'The size of the answer does not decide the order.']], x: '× and ÷ are equal partners, so the one on the left is first.'},
{c: 'first', l: 3, q: 'Tariq works out 10 ' + M + ' 3 + 2 and gets 5. What did Tariq do wrong?', a: 'Added 3 + 2 before subtracting', w: [['Nothing. The answer is 5', 'Left to right: 10 ' + M + ' 3 = 7, then 7 + 2 = 9.'], ['Subtracted before adding', 'That is the right order here, because ' + M + ' is on the left.'], ['Added all three numbers', 'That would give 15.']], x: '+ and ' + M + ' are equal partners. Left to right gives 9.'},
{c: 'four', l: 1, q: 'Sofia presses 2 + 3 × 4 = on a simple calculator and gets 20. Why?', a: 'It added 2 + 3 first', w: [['20 is the right answer', 'Multiply first: 3 × 4 = 12, then 2 + 12 = 14.'], ['It multiplied 3 × 4 first', 'That would give 14, the right answer.'], ['It added all the numbers', 'That would give 9.']], x: 'Some calculators work from left to right. The right answer is 14.'},
{c: 'four', l: 2, q: 'In which one does working from left to right give the WRONG answer?', a: '8 + 6 ÷ 2', w: [['8 ÷ 2 + 6', 'The ÷ is on the left, so left to right works.'], ['8 ' + M + ' 6 + 2', 'Only ' + M + ' and +, so left to right is the rule.'], ['8 × 6 ÷ 2', 'Only × and ÷, so left to right is the rule.']], x: 'In 8 + 6 ÷ 2 the ÷ must be first, and it is on the right.'},
{c: 'four', l: 3, q: 'Which sign makes 12 □ 4 × 2 = 4 true?', a: M, w: [['+', '12 + 8 = 20.'], ['×', '12 × 4 × 2 = 96.'], ['÷', '12 ÷ 4 × 2 = 3 × 2 = 6.']], x: '12 ' + M + ' 4 × 2 = 12 ' + M + ' 8 = 4.'},
{c: 'four', l: 3, q: 'Lin says 20 ' + M + ' 2 × 5 + 3 = 7. What did Lin do wrong?', a: 'Took away the 3 as well', w: [['Subtracted before multiplying', 'That would give 18 × 5 + 3 = 93.'], ['Nothing. The answer is 7', '20 ' + M + ' 10 = 10, then 10 + 3 = 13.'], ['Forgot the 3', 'That would give 10.']], x: 'Lin did 20 ' + M + ' (10 + 3). Left to right gives 13.'},
{c: 'brackets', l: 1, q: 'What do brackets tell you?', a: 'Do this part first', w: [['Do this part last', 'It is the opposite.'], ['You can leave this part out', 'Everything in a calculation counts.'], ['Always multiply this part', 'Inside the brackets there can be any sign.']], x: 'The part in brackets is worked out before everything else.'},
{c: 'brackets', l: 2, q: 'Which pair has two DIFFERENT values?', a: '9 ' + M + ' (4 + 1) and 9 ' + M + ' 4 + 1', w: [['(9 × 4) + 1 and 9 × 4 + 1', 'The × is first in both. Both are 37.'], ['9 + (4 + 1) and 9 + 4 + 1', 'Adding works in any order. Both are 14.'], ['9 + (4 ' + M + ' 1) and 9 + 4 ' + M + ' 1', 'Both are 12.']], x: '9 ' + M + ' 5 = 4, but 9 ' + M + ' 4 + 1 = 6.'},
{c: 'brackets', l: 3, q: 'Kofi types 24 ÷ 4 + 2 for “24 divided by the sum of 4 and 2”. What should Kofi type?', a: '24 ÷ (4 + 2)', w: [['(24 ÷ 4) + 2', 'This still divides by 4 only. It makes 8.'], ['4 + 2 ÷ 24', 'The 24 is the number that is divided up.'], ['24 ÷ 4 ÷ 2', 'This divides by 4 and then by 2. It makes 3, not 4.']], x: 'The sum is one number, so it needs brackets: 24 ÷ 6 = 4.'},
{c: 'powers', l: 1, q: 'What does 5<sup>2</sup> mean?', a: '5 × 5', w: [['5 × 2', 'The small 2 tells you how many 5s to multiply.'], ['5 + 5', 'That is 10. A power is about multiplying.'], ['2 × 2 × 2 × 2 × 2', 'That is 2 to the power 5.']], x: '5² = 5 × 5 = 25.'},
{c: 'powers', l: 2, q: 'Which one is NOT equal to 36?', a: '2 × 3<sup>2</sup>', w: [['(2 × 3)<sup>2</sup>', '6² = 36.'], ['2<sup>2</sup> × 3<sup>2</sup>', '4 × 9 = 36.'], ['4 × 3<sup>2</sup>', '4 × 9 = 36.']], x: 'In 2 × 3² only the 3 is squared: 2 × 9 = 18.'},
{c: 'powers', l: 3, q: 'Zainab says (3 + 4)<sup>2</sup> = 3<sup>2</sup> + 4<sup>2</sup>. Is this true?', a: 'No: it is 49 and 25', w: [['Yes: both are 25', 'Do the bracket first: 7² = 49.'], ['Yes: both are 49', '3² + 4² = 9 + 16 = 25.'], ['No: it is 14 and 25', '7² is 7 × 7, not 7 × 2.']], x: 'The bracket is first: 7² = 49. Squaring each number first gives 25.'},
{c: 'insert', l: 1, q: 'Why do we need brackets in (6 + 4) × 3?', a: 'To make the adding come first', w: [['To make the × come first', 'The × would be first with no brackets.'], ['To show that 6 + 4 is 10', 'It is 10 with or without brackets.'], ['They change nothing here', 'Without them it is 6 + 12 = 18, not 30.']], x: 'With brackets it is 10 × 3 = 30.'},
{c: 'insert', l: 2, q: 'Which one is equal to 0?', a: '8 ' + M + ' (5 + 3)', w: [['8 ' + M + ' 5 + 3', 'Left to right: 3 + 3 = 6.'], ['(8 ' + M + ' 5) + 3', 'This is 3 + 3 = 6.'], ['8 ' + M + ' (5 ' + M + ' 3)', 'This is 8 ' + M + ' 2 = 6.']], x: '5 + 3 = 8, and 8 ' + M + ' 8 = 0.'},
{c: 'insert', l: 3, q: 'Which one makes 100 from 4, 6, 3 and 7?', a: '(4 + 6) × (3 + 7)', w: [['4 + 6 × 3 + 7', 'This is 4 + 18 + 7 = 29.'], ['(4 + 6) × 3 + 7', 'This is 30 + 7 = 37.'], ['4 + 6 × (3 + 7)', 'This is 4 + 60 = 64.']], x: '10 × 10 = 100. It needs two pairs of brackets.'}
],
words: [
{t: 'operation', d: 'Something you do to numbers: +, ' + M + ', × or ÷.', no: ['plus', 'doctor', 'add', 'sign']},
{t: 'brackets', d: 'Marks around a part of a calculation. That part is done first.', no: ['first', 'round', 'curved', 'inside']},
{t: 'power', d: 'A small raised number. It shows how many times to multiply a number by itself.', no: ['small', 'raised', 'squared', 'strong']},
{t: 'squared', d: 'Multiplied by itself, like 6 × 6.', no: ['itself', 'two', 'power', 'shape']},
{t: 'cubed', d: 'Three of the same number multiplied: 2 × 2 × 2.', no: ['three', 'box', 'power', 'times']},
{t: 'square root', d: 'The opposite of squaring. For 49 it is 7.', no: ['opposite', 'itself', 'tree', 'sign']},
{t: 'left to right', d: 'The direction to work in when the signs are equal partners.', no: ['read', 'direction', 'hand', 'order']},
{t: 'expression', d: 'Numbers and signs with no equals sign, like 3 + 4 × 2.', no: ['equals', 'numbers', 'face', 'sum']},
{t: 'sum', d: 'The answer when you add.', no: ['add', 'plus', 'total', 'answer']},
{t: 'difference', d: 'The answer when you subtract.', no: ['subtract', 'minus', 'take away', 'answer']},
{t: 'product', d: 'The answer when you multiply.', no: ['multiply', 'times', 'answer', 'shop']},
{t: 'quotient', d: 'The answer when you divide.', no: ['divide', 'share', 'answer', 'split']},
{t: 'calculation', d: 'Numbers and signs that you work out to get an answer.', no: ['work out', 'sum', 'maths', 'answer']},
{t: 'value', d: 'The number you get when you work everything out.', no: ['worth', 'answer', 'number', 'price']},
{t: 'inverse', d: 'The operation that undoes another one, as ÷ undoes ×.', no: ['opposite', 'undo', 'backwards', 'reverse']},
{t: 'fraction line', d: 'The bar between top and bottom. It means divide, and works like brackets.', no: ['divide', 'top', 'bottom', 'bar']},
{t: 'nested', d: 'One pair of brackets inside another pair.', no: ['inside', 'bird', 'brackets', 'pair']}
]}));
})();
