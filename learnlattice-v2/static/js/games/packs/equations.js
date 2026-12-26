/* Question set: equations. New questions are made every time; wrong answers are real slips, each with its reason. */
(function () { 'use strict';
var L = LLG;
/* Maths is typed plainly between [ ] and typeset here: [3x^2 - {x|4}] has italic letters, a true minus, a power and a stacked fraction. */
/* <em>, not <i>: the answer buttons draw every <i> as their number circle. */
function maths(s) {
  return s.replace(/\{([^{}|]*)\|([^{}|]*)\}|\^(?:\{([^{}]*)\}|(-?\d+|[a-z]))|([A-Za-z])|[-<>]|( )([-+×÷±])( )|, /g, function (t, a, b, p2, p1, v, s1, op) {
    var p = p2 || p1;
    return b !== undefined ? L.frac(maths(a), maths(b)) : p ? '<sup>' + maths(p) + '</sup>' : v ? L.v(v).replace(/(<\/?)i\b/g, '$1em') : op ? '&nbsp;' + (op === '-' ? L.MINUS : op) + '&nbsp;' : t === ', ' ? ',&nbsp;' : t === '<' ? '&lt;' : t === '>' ? '&gt;' : L.MINUS;
  });
}
function m(s) { return String(s).replace(/ ([-+]) -(\d+)/g, ' $1 (-$2)').replace(/\[([^\]]*)\]/g, function (t, a) { var h = maths(a); return a.length < 17 ? h.replace(/ = /g, '&nbsp;=&nbsp;') : h; }).replace(/(^|[\s(=])-(?=\d)/g, '$1' + L.MINUS).replace(/ - /g, ' ' + L.MINUS + ' '); }
/* T([[3,'a'],[-1,'b'],[5,'']]) -> 3a - b + 5    P([1,-5,6]) -> x^2 - 5x + 6    F(6,-4) -> -{3|2} */
function T(ts) { var s = ''; ts.forEach(function (t) { var c = t[0], k = Math.abs(c); if (c) s += (s ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : '') + (k === 1 && t[1] ? '' : k) + (t[1] || ''); }); return s || '0'; }
function P(c, x) { var d = c.length - 1; x = x || 'x'; return T(c.map(function (k, i) { return [k, i === d ? '' : d - i === 1 ? x : x + '^' + (d - i)]; })); }
function F(n, d) { var g = L.gcd(n, d); if (d < 0) g = -g; n /= g; d /= g; return d === 1 ? String(n) : (n < 0 ? '-' : '') + '{' + Math.abs(n) + '|' + d + '}'; }
function e(s) { return '[' + s + ']'; }
/* A question: the first three different wrong answers are kept, in the order given. */
function made(q, a, c, x, pic) {
  var A = m(a), seen = {}, w = [], o; seen[L.text(A)] = 1;
  c.forEach(function (k) { if (!k || w.length > 2) return; var h = m(k[0]), t = L.text(h); if (!seen[t]) { seen[t] = 1; w.push([h, m(k[1])]); } });
  o = {q: m(q), a: A, w: w, x: m(x)}; if (pic) o.pic = pic; return o;
}
/* Last wrong answers, only used when real slips give the same number. f turns a number into an answer. */
function near(a, f) {
  var d = [2, -2, 1, -1], k = Math.abs(a) % 4; if (k % 1) k = 0;
  return d.slice(k).concat(d.slice(0, k), 3, 4).map(function (z) { return a > 0 && a + z <= 0 ? 0 : [f ? f(a + z) : String(a + z), 'This is ' + Math.abs(z) + (z > 0 ? ' too big.' : ' too small.') + ' Check each step again.']; });
}
function hand(q) { var o = made(q[2], q[3], q.slice(4, 7), q[7], q[8]); o.c = q[0]; o.l = q[1]; return o; }
function word(w) { return {t: w[0], d: w[1], no: w[2].split('|')}; }
var WHO = ['Mia', 'Omar', 'Yuki', 'Ana', 'Kofi', 'Lena', 'Ravi', 'Zara', 'Wei', 'Amina', 'Leo', 'Noor', 'Hana', 'Diego', 'Sofia', 'Tariq'];
function lx(r) { return r.pick(['x', 'x', 'n', 'y', 'k', 'p']); }
function nz(r, lo, hi) { var v; do { v = r.int(lo, hi); } while (!v); return v; }
function ask(r, eq) { return r.pick(['Solve [%].', 'Find the value of the letter: [%]', 'Which value makes this true? [%]']).replace('%', eq); }
/* wrong: [number or fraction text, why]; the answer is written x = 5 */
function solve(r, x, eq, a, w, why, q) {
  function s(v) { return e(x + ' = ' + v); }
  return made(q || ask(r, eq), s(a), w.map(function (k) { return k && [s(k[0]), k[1]]; }).concat(/\{/.test(String(a)) ? [[s(F(1, 2)), 'Put it back in the equation to check.'], [s(2), 'Put it back in the equation to check.'], [s(3), 'Put it back in the equation to check.'], [s(4), 'Put it back in the equation to check.']] : near(+a, s)), why);
}
function test(r, x, v, good, bad, why) { return made('Which equation has the solution [' + x + ' = ' + v + ']?', e(good), bad.map(function (b) { return [e(b[0]), 'With [' + x + ' = ' + v + '] the left side is ' + b[1] + '.']; }), why); }

function one(r, l) {
  var x = lx(r), v = r.int(2, 12), a = r.int(2, 9), b = r.int(3, 15);
  if (l === 1) return r.pick([
    function () { return solve(r, x, x + ' + ' + b + ' = ' + (v + b), v, [[v + 2 * b, 'To undo + ' + b + ', subtract ' + b + '. This adds it.']], (v + b) + ' - ' + b + ' = ' + v + '. Take ' + b + ' off both sides.'); },
    function () { return solve(r, x, x + ' - ' + b + ' = ' + v, v + b, [[v - b, 'To undo - ' + b + ', add ' + b + '. This subtracts it.'], [b - v, 'To undo - ' + b + ', add ' + b + ' to both sides.']], v + ' + ' + b + ' = ' + (v + b) + '. Add ' + b + ' to both sides.'); },
    function () { return solve(r, x, a + x + ' = ' + a * v, v, [[a * v - a, '[' + a + x + '] means ' + a + ' times [' + x + ']. Divide, do not subtract.'], [a * v * a, 'To undo × ' + a + ', divide by ' + a + '. This multiplies.']], a * v + ' ÷ ' + a + ' = ' + v + '. Divide both sides by ' + a + '.'); },
    function () { return solve(r, x, '{' + x + '|' + a + '} = ' + v, a * v, [[v % a ? F(v, a) : v / a, 'To undo ÷ ' + a + ', multiply by ' + a + '. This divides.'], [v + a, '[' + x + '] is divided by ' + a + ', so multiply, do not add.']], v + ' × ' + a + ' = ' + a * v + '. Multiply both sides by ' + a + '.'); },
    function () { var k = r.pick([['[' + x + ' + ' + b + ' = ' + (v + b) + ']', 'Subtract ' + b, 'Add ' + b, 'Divide by ' + b, 'Multiply by ' + b, '+ ' + b], ['[' + x + ' - ' + b + ' = ' + v + ']', 'Add ' + b, 'Subtract ' + b, 'Multiply by ' + b, 'Divide by ' + b, '- ' + b], ['[' + a + x + ' = ' + a * v + ']', 'Divide by ' + a, 'Multiply by ' + a, 'Subtract ' + a, 'Add ' + a, '× ' + a], ['[{' + x + '|' + a + '} = ' + v + ']', 'Multiply by ' + a, 'Divide by ' + a, 'Add ' + a, 'Subtract ' + a, '÷ ' + a]]);
      return made(k[0] + '. What do we do to both sides to get [' + x + '] alone?', k[1], [[k[2], 'This does the same thing again. We need the opposite.'], [k[3], 'This is not the opposite of ' + k[5] + '.'], [k[4], 'This is not the opposite of ' + k[5] + '.']], k[1] + ' undoes ' + k[5] + '.'); },
    function () { var d = r.int(1, 3); return test(r, x, v, a + x + ' = ' + a * v, [[x + ' + ' + a + ' = ' + (v + a + d), String(v + a)], [x + ' - 1 = ' + (v + 1), String(v - 1)], [(a + 1) + x + ' = ' + a * v, String((a + 1) * v)]], a + ' × ' + v + ' = ' + a * v + '.'); }
  ])();
  if (l === 2) { v = -r.int(1, 12); return r.pick([
    function () { return solve(r, x, x + ' + ' + b + ' = ' + (v + b), v, [[-v, 'Check the sign: ' + (v + b) + ' - ' + b + '.'], [v + 2 * b, 'To undo + ' + b + ', subtract ' + b + '.']], (v + b) + ' - ' + b + ' = ' + v + '.'); },
    function () { var s = r.chance(.5) ? 1 : -1, z = s > 0 ? v : -v; return solve(r, x, '-' + a + x + ' = ' + -a * z, z, [[-z, 'Check the sign when you divide by ' + (-a) + '.'], [-a * z + a, '[' + x + '] is multiplied by ' + (-a) + '. Divide, do not add.']], (-a * z) + ' ÷ ' + (-a) + ' = ' + z + '.'); },
    function () { var z = r.int(2, 12); return solve(r, x, (b + 5) + ' - ' + x + ' = ' + (b + 5 - z), z, [[b + 5 + b + 5 - z, 'Which number do we take away from ' + (b + 5) + '? It is smaller.'], [-z, 'We take a positive number away here.']], (b + 5) + ' - ' + z + ' = ' + (b + 5 - z) + ', so [' + x + '] is ' + z + '.'); },
    function () { return solve(r, x, '{' + x + '|' + a + '} = ' + v, a * v, [[-a * v, 'A negative times a positive is negative.'], [v + a, '[' + x + '] is divided by ' + a + ', so multiply, do not add.'], [v % a ? F(v, a) : v / a, 'To undo ÷ ' + a + ', multiply by ' + a + '.']], v + ' × ' + a + ' = ' + a * v + '.'); },
    function () { return solve(r, x, x + ' - ' + b + ' = ' + (v - b), v, [[v - 2 * b, 'To undo - ' + b + ', add ' + b + '.'], [-v, 'Check the sign: ' + (v - b) + ' + ' + b + '.']], (v - b) + ' + ' + b + ' = ' + v + '.'); }
  ])(); }
  return r.pick([
    function () { var d = r.int(2, 9), n; do { n = r.int(1, 25); } while (n % d === 0); var s = r.chance(.3) ? -1 : 1; return solve(r, x, d + x + ' = ' + s * n, F(s * n, d), [[F(s * d, n), 'The ' + d + ' goes under the line, because we divide by ' + d + '.'], [s * n - d, 'Divide by ' + d + '. Do not subtract it.'], [F(-s * n, d), 'Check the sign.']], 'Divide both sides by ' + d + ' and leave the answer as a fraction.'); },
    function () { var n = r.int(2, 9), z = nz(r, -6, 6); return solve(r, x, '{' + x + '|-' + n + '} = ' + z, -n * z, [[n * z, 'Check the sign when you multiply by ' + (-n) + '.'], [z - n, '[' + x + '] is divided by ' + (-n) + ', so multiply.']], z + ' × ' + (-n) + ' = ' + (-n * z) + '.'); },
    function () { var c = r.int(2, 12), z = -r.int(1, 9); return solve(r, x, c + ' - ' + x + ' = ' + (c - z), z, [[-z, 'Taking a positive number away makes ' + c + ' smaller, not bigger.'], [2 * c - z, 'Put it back in: ' + c + ' - ' + (2 * c - z) + ' is not ' + (c - z) + '.']], c + ' - ' + z + ' = ' + (c - z) + ', because taking away a negative adds.'); },
    function () { var p = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [4, 5]]), k = r.int(2, 6); return solve(r, x, '{' + p[0] + x + '|' + p[1] + '} = ' + p[0] * k, p[1] * k, [[k, 'Now multiply by ' + p[1] + ' too.'], [p[0] * p[1] * k, 'Now divide by ' + p[0] + ' too.'], [F(p[0] * p[0] * k, p[1]), 'We multiply by ' + p[1] + ' and divide by ' + p[0] + ', not the other way round.']], 'Multiply by ' + p[1] + ', then divide by ' + p[0] + ': ' + p[1] * k + '.'); },
    function () { var d = r.int(1, 9), t = r.int(1, 9), s = (d + 10 * t) / 10, u = r.int(1, 9) / 10, z = Math.round((s + u) * 10) / 10; return solve(r, x, x + ' - ' + u + ' = ' + s, z, [[Math.round((s - u) * 10) / 10, 'To undo - ' + u + ', add ' + u + '.'], [Math.round((s + u / 10) * 100) / 100, 'Line up the decimal points when you add.'], [Math.round((s + 10 * u) * 10) / 10, u + ' is a part of 1. It is not ' + 10 * u + '.']], s + ' + ' + u + ' = ' + z + '.'); }
  ])();
}

function twoStep(r, l) {
  var x = lx(r), a = r.int(2, 9), b = r.int(1, 15), v = r.int(2, 10), s = r.chance(.5) ? 1 : -1, d = s * b, u = s > 0 ? 'subtract ' + b : 'add ' + b;
  function std(A, D, V, more) { var c = A * V + D, un = D > 0 ? 'subtract ' + D : 'add ' + -D; return solve(r, x, P([A, D], x) + ' = ' + c, V, (more || []).concat([[(c + D) % A ? F(c + D, A) : (c + D) / A, 'First ' + un + ' to undo the ' + (D > 0 ? '+ ' : '- ') + Math.abs(D) + '.'], [c - D, 'Now divide by ' + A + ' too.'], [c - D - A, 'Divide by ' + A + '. Do not subtract it.']]), 'First ' + un + ' to get [' + T([[A, x]]) + ' = ' + A * V + ']. Then divide by ' + A + '.'); }
  if (l === 1) { if (s < 0 && a * v <= b) { d = b; s = 1; u = 'subtract ' + b; } return r.pick([
    function () { return std(a, d, v); }, function () { return std(a, d, v); },
    function () { return made('[' + P([a, d], x) + ' = ' + (a * v + d) + ']. What do we do to both sides to get [' + a + x + '] alone?', s > 0 ? 'Subtract ' + b : 'Add ' + b, [[s > 0 ? 'Add ' + b : 'Subtract ' + b, 'This does the same thing again. We need the opposite.'], ['Divide by ' + a, 'That is for later. It does not remove the ' + b + '.'], ['Multiply by ' + a, 'This makes the numbers bigger and does not remove the ' + b + '.']], u.charAt(0).toUpperCase() + u.slice(1) + ', and [' + a + x + ' = ' + a * v + '] is left.'); },
    function () { return made(r.pick(WHO) + ' thinks of a number, multiplies it by ' + a + ' and then ' + (s > 0 ? 'adds ' : 'subtracts ') + b + '. The answer is ' + (a * v + d) + '. What was the number?', String(v), [[String(a * v), 'This is after multiplying. Now divide by ' + a + '.'], [String(a * v - a), 'To undo × ' + a + ', divide by ' + a + '.'], [String(a * (a * v + d) + d), 'Work backwards from ' + (a * v + d) + '.']].concat(near(v)), 'Work backwards: ' + u + ', then divide by ' + a + '.'); }
  ])(); }
  if (l === 2) return r.pick([
    function () { v = -r.int(1, 9); return std(a, d, v, [[-v, 'Check the sign when you divide.']]); },
    function () { var c = r.int(2, 9), z = r.int(2, 9) * r.pick([1, 1, -1]); return solve(r, x, '{' + x + '|' + a + '} ' + (s > 0 ? '+ ' : '- ') + c + ' = ' + (z + s * c), a * z, [[a * (z + 2 * s * c), 'First ' + (s > 0 ? 'subtract ' : 'add ') + c + '.'], [z, 'Now multiply by ' + a + ' too.'], [a * (z + s * c) - s * c, 'First ' + (s > 0 ? 'subtract ' : 'add ') + c + ', then multiply.']], 'First ' + (s > 0 ? 'subtract ' : 'add ') + c + ' to get ' + z + '. Then × ' + a + '.'); },
    function () { var c = a * v + r.int(1, 10); return solve(r, x, c + ' - ' + a + x + ' = ' + (c - a * v), v, [[-v, 'Put it back in: the left side is too big.'], [F(2 * c - a * v, a), 'Take ' + c + ' off both sides first.'], [a * v, 'Now divide by ' + a + ' too.']], c + ' - ' + (c - a * v) + ' = ' + a * v + ', so [' + a + x + ' = ' + a * v + '].'); },
    function () { var w = r.pick([v, -v]), c = a * w + d; return test(r, x, w, P([a, d], x) + ' = ' + c, [[P([a, -d], x) + ' = ' + c, String(a * w - d)], [P([a + 1, d], x) + ' = ' + c, String((a + 1) * w + d)], [P([a, d], x) + ' = ' + (c + a), String(c)]], 'Put ' + w + ' in: ' + a + ' × ' + w + ' ' + (s > 0 ? '+ ' : '- ') + b + ' = ' + c + '.'); }
  ])();
  return r.pick([
    function () { var n; a = r.int(2, 5); do { n = nz(r, -15, 15); } while (n % a === 0); return solve(r, x, P([a, d], x) + ' = ' + (n + d), F(n, a), [[F(n + 2 * d, a), 'First ' + u + ' on both sides.'], [n, 'Now divide by ' + a + ' too.'], [F(-n, a), 'Check the sign.'], [F(a, n), 'We divide by ' + a + ', so ' + a + ' goes under the line.']], 'First ' + u + ' to get [' + a + x + ' = ' + n + ']. Then divide by ' + a + '.'); },
    function () { v = nz(r, -8, 8); var c = r.int(1, 12), k = c - a * v; return solve(r, x, c + ' - ' + a + x + ' = ' + k, v, [[-v, 'Check the sign when you divide by ' + (-a) + '.'], [F(c + k, a), 'Take ' + c + ' off both sides first.'], [-a * v, 'Now divide by ' + (-a) + ' too.']], 'Take ' + c + ' off to get [-' + a + x + ' = ' + (-a * v) + ']. Then divide by ' + (-a) + '.'); },
    function () { var p = r.pick([[2, 3], [3, 4], [2, 5], [3, 5]]), k = r.int(1, 5), c = r.int(1, 9); return solve(r, x, '{' + p[0] + x + '|' + p[1] + '} ' + (s > 0 ? '+ ' : '- ') + c + ' = ' + (p[0] * k + s * c), p[1] * k, [[k, 'Now multiply by ' + p[1] + ' too.'], [p[0] * p[1] * k, 'Now divide by ' + p[0] + ' too.'], [F(p[1] * (p[0] * k + 2 * s * c), p[0]), 'First ' + (s > 0 ? 'subtract ' : 'add ') + c + '.']], 'First ' + (s > 0 ? 'subtract ' : 'add ') + c + '. Then × ' + p[1] + ' and ÷ ' + p[0] + '.'); },
    function () { var k = r.int(1, 9), z = r.int(1, 6); a = r.int(2, 6); return made('[' + x + ' = ' + z + '] is the solution of [' + a + x + ' + m = ' + (a * z + k) + ']. What is [m]?', String(k), [[String(a * z), 'That is [' + a + x + ']. Now find what is added.'], [String(2 * a * z + k), 'Take ' + a * z + ' away. Do not add it.'], [String(a * z + k - a - z), '[' + a + x + '] means ' + a + ' × ' + z + ', not ' + a + ' + ' + z + '.']].concat(near(k)), a + ' × ' + z + ' = ' + a * z + ', and ' + (a * z + k) + ' - ' + a * z + ' = ' + k + '.'); }
  ])();
}

function both(r, l) {
  var x = lx(r), c = r.int(1, 5), k = r.int(1, 6), a = c + k, v = r.int(1, 9), b = r.int(1, 12), d;
  function std(A, B, C, V) { var D = A * V + B - C * V, K = A - C; return solve(r, x, P([A, B], x) + ' = ' + P([C, D], x), V, [K === 1 ? 0 : [K * V, 'Now divide by ' + K + ' too.'], A + C ? [F(D - B, A + C), C < 0 ? 'Add [' + T([[-C, x]]) + '] to both sides. This subtracts it.' : 'Subtract [' + T([[C, x]]) + '] from both sides. This adds it.'] : 0, [F(D + B, K), B > 0 ? 'Subtract ' + B + ' from both sides. This adds it.' : 'Add ' + -B + ' to both sides. This subtracts it.'], [-V, 'Check the sign.']], 'Collect the letters on one side: [' + T([[K, x]]) + ' = ' + K * V + '].'); }
  if (l === 1) return r.pick([
    function () { return solve(r, x, a + x + ' = ' + T([[c, x]]) + ' + ' + k * v, v, [k === 1 ? 0 : [k * v, 'Now divide by ' + k + ' too.'], [F(k * v, a + c), 'Subtract [' + T([[c, x]]) + '] from both sides. This adds it.'], [F(k * v, a), 'The [' + T([[c, x]]) + '] is still there. Take it off both sides.']], 'Take [' + T([[c, x]]) + '] off both sides: [' + T([[k, x]]) + ' = ' + k * v + '].'); },
    function () { return std(a, b, c, v); },
    function () { d = b + k * v; return made('[' + P([a, b], x) + ' = ' + P([c, d], x) + ']. You take [' + T([[c, x]]) + '] off both sides. What is left?', e(P([k, b], x) + ' = ' + d), [[e(P([a + c, b], x) + ' = ' + d), 'On the left, [' + T([[c, x]]) + '] was added, not taken off.'], [e(P([a, b], x) + ' = ' + d), 'It was taken off the right side only.'], [e(P([k, b], x) + ' = ' + P([c, d], x)), 'It was taken off the left side only.']], '[' + a + x + ' - ' + T([[c, x]]) + ' = ' + T([[k, x]]) + '], and no letter is left on the right.'); },
    function () { return made('Two bags weigh the same. One has ' + a + ' equal boxes and ' + b + '\u00a0kg. The other has ' + (c === 1 ? '1 box' : c + ' boxes') + ' and ' + (b + k * v) + '\u00a0kg. How heavy is one box?', v + '\u00a0kg', [k === 1 ? 0 : [k * v + '\u00a0kg', 'That is ' + k + ' boxes. Now divide by ' + k + '.'], [(b + k * v) + '\u00a0kg', 'Take the same things off both sides first.']].concat(near(v, function (z) { return z + '\u00a0kg'; })), 'Take ' + (c === 1 ? '1 box' : c + ' boxes') + ' and ' + b + '\u00a0kg off each: ' + (k === 1 ? '1 box is ' : k + ' boxes are ') + k * v + '\u00a0kg.'); }
  ])();
  if (l === 2) return r.pick([
    function () { return std(a, -b, c, v); }, function () { return std(a, r.pick([b, -b]), c, -v); }, function () { return std(c, b + k * v, a, v); },
    function () { d = -b + k * v; return test(r, x, v, P([a, -b], x) + ' = ' + P([c, d], x), [[P([a, b], x) + ' = ' + P([c, d], x), (a * v + b) + ', but the right side is ' + (c * v + d)], [P([a, -b], x) + ' = ' + P([c, d + k], x), (a * v - b) + ', but the right side is ' + (c * v + d + k)], [P([a + 1, -b], x) + ' = ' + P([c, d], x), ((a + 1) * v - b) + ', but the right side is ' + (c * v + d)]], 'Put ' + v + ' in: both sides are ' + (a * v - b) + '.'); }
  ])();
  return r.pick([
    function () { a = r.int(1, 5); c = r.int(1, 5); v = nz(r, -6, 7); return std(-a, b, c, v); },
    function () { a = r.int(2, 5); c = r.pick([1, 2, 3, 4].filter(function (z) { return z !== a; })); v = nz(r, -6, 6); return std(-a, b, -c, v); },
    function () { var n; k = r.int(2, 5); do { n = r.int(1, 13); } while (n % k === 0); return solve(r, x, P([c + k, b], x) + ' = ' + P([c, b + n], x), F(n, k), [[n, 'Now divide by ' + k + ' too.'], [F(k, n), 'We divide by ' + k + ', so ' + k + ' goes under the line.'], [F(n, 2 * c + k), 'Subtract [' + T([[c, x]]) + '] from both sides. This adds it.']], 'Collect the letters: [' + k + x + ' = ' + n + ']. Then divide by ' + k + '.'); },
    function () { var g = r.int(2, 6), h = r.int(1, 9), t = r.int(0, 2), n = r.int(1, 6), eq = g + '(' + x + ' + ' + h + ') = ' + P([g, g * h + (t ? 0 : n)], x), A = ['Every number', 'No number', '[' + x + ' = 0] only', '[' + x + ' = ' + h + '] only'];
      return made('Which values of [' + x + '] make this true? [' + eq + ']', t ? A[0] : A[1], [t ? [A[1], 'Expand the left side. Both sides are the same.'] : [A[0], 'Expand the left side. The numbers ' + g * h + ' and ' + (g * h + n) + ' are different.'], [A[2], t ? '0 works, but so does every other number.' : 'With 0, the sides are ' + g * h + ' and ' + (g * h + n) + '.'], [A[3], t ? h + ' works, but so does every other number.' : 'With ' + h + ', the sides are ' + 2 * g * h + ' and ' + (2 * g * h + n) + '.']], t ? 'The two sides are the same expression, so they are always equal.' : 'The [' + g + x + '] cancels and leaves ' + g * h + ' = ' + (g * h + n) + ', which is never true.'); }
  ])();
}

function frac(r, l) {
  var x = lx(r), a = r.int(2, 8), b = r.int(1, 9), v = r.int(1, 9), s = r.chance(.5) ? 1 : -1; if (s < 0 && v <= b) v = b + r.int(1, 5); var d = s * b, un = s > 0 ? 'subtract ' + b : 'add ' + b;
  function br(p, q) { return '(' + P([p, q], x) + ')'; }
  if (l === 1) return r.pick([
    function () { var c = a * (v + d); return solve(r, x, a + br(1, d) + ' = ' + c, v, [[F(c - d, a), 'The ' + b + ' is in the brackets, so it is multiplied by ' + a + ' too.'], [c / a, 'Now ' + un + ' too.'], [v + 2 * d, 'To undo ' + (s > 0 ? '+ ' : '- ') + b + ', ' + un + '.'], [c - a - d, 'To undo × ' + a + ', divide by ' + a + '.']], c + ' ÷ ' + a + ' = ' + c / a + ', then ' + un + '.'); },
    function () { var q = r.int(2, 9), z = a * q - d; return solve(r, x, '{' + P([1, d], x) + '|' + a + '} = ' + q, z, [[a * (q - d), 'Multiply by ' + a + ' first. Then ' + un + '.'], [a * q, 'Now ' + un + ' too.'], [a * q + d, 'To undo ' + (s > 0 ? '+ ' : '- ') + b + ', ' + un + '.'], [F(q, a) === String(q / a) ? q / a - d : 0, 'To undo ÷ ' + a + ', multiply by ' + a + '.']], q + ' × ' + a + ' = ' + a * q + ', then ' + un + '.'); },
    function () { var c = a * (v + d); return made('[' + a + br(1, d) + ' = ' + c + ']. You divide both sides by ' + a + '. What is left?', e(P([1, d], x) + ' = ' + c / a), [[e(P([1, d], x) + ' = ' + (c - a)), 'The right side was not divided. ' + a + ' was taken away.'], [e(P([1, d], x) + ' = ' + c), 'The right side must be divided too.'], [e(P([a, d], x) + ' = ' + c / a), 'The ' + a + ' in front of the brackets is gone after dividing.'], [e(P([1, d], x) + ' = ' + c * a), 'Divide the right side. This multiplies it.']], c + ' ÷ ' + a + ' = ' + c / a + ', and the brackets are left alone.'); }
  ])();
  if (l === 2) return r.pick([
    function () { var m1 = r.int(2, 4), z = nz(r, -5, 7), c = a * (m1 * z + d); return solve(r, x, a + br(m1, d) + ' = ' + c, z, [[F(c - d, a * m1), 'The ' + b + ' is in the brackets, so it is multiplied by ' + a + ' too.'], [m1 * z, 'Now divide by ' + m1 + ' too.'], [F(c / a + d, m1), 'To undo ' + (s > 0 ? '+ ' : '- ') + b + ', ' + un + '.'], [-z, 'Check the sign.']], 'Divide by ' + a + ' to get [' + P([m1, d], x) + ' = ' + c / a + ']. Then solve.'); },
    function () { var m1 = r.int(2, 5), q, z, i = 0; do { q = r.int(1, 9); z = (a * q - d) / m1; } while ((z % 1 || !z) && ++i < 60); if (z % 1 || !z) { q = m1; d = 0; z = a; return solve(r, x, '{' + m1 + x + '|' + a + '} = ' + q, z, [[F(m1 * q, a), 'Multiply by ' + a + ' and divide by ' + m1 + ', not the other way round.'], [a * q, 'Now divide by ' + m1 + ' too.']], 'Multiply by ' + a + ', then divide by ' + m1 + '.'); }
      return solve(r, x, '{' + P([m1, d], x) + '|' + a + '} = ' + q, z, [[F(a * q + d, m1), 'To undo ' + (s > 0 ? '+ ' : '- ') + b + ', ' + un + '.'], [m1 * z, 'Now divide by ' + m1 + ' too.'], [F(a * (q - d), m1), 'Multiply by ' + a + ' first. Then ' + un + '.']], 'Multiply by ' + a + ' to get [' + P([m1, d], x) + ' = ' + a * q + ']. Then solve.'); },
    function () { var g = r.int(2, 6), z = r.int(1, 8), c = a * (z + b) + g; return solve(r, x, a + br(1, b) + ' + ' + g + ' = ' + c, z, [[F(c - g - b, a), 'The ' + b + ' is in the brackets, so it is multiplied by ' + a + ' too.'], [z + b, 'Now subtract ' + b + ' too.'], [F(c + g, a), 'First subtract ' + g + ', then divide by ' + a + ' and subtract ' + b + '.']], 'Subtract ' + g + ', divide by ' + a + ', then subtract ' + b + '.'); },
    function () { var A = '[' + P([a, a * d], x) + ' = ' + a * (v + d) + ']'; return made('Which equation has the same solution as [' + a + br(1, d) + ' = ' + a * (v + d) + ']?', A, [['[' + P([a, d], x) + ' = ' + a * (v + d) + ']', 'The ' + b + ' must be multiplied by ' + a + ' too.'], ['[' + P([1, a * d], x) + ' = ' + a * (v + d) + ']', 'The [' + x + '] must be multiplied by ' + a + ' too.'], ['[' + P([1, d], x) + ' = ' + a * (v + d) + ']', 'If you divide the left by ' + a + ', divide the right too.']], 'Expanding the brackets gives [' + P([a, a * d], x) + '].'); }
  ])();
  return r.pick([
    function () { /* a(x + b) = c(x + d) */ var c, f, z, i = 0; do { a = r.int(3, 7); c = r.int(2, a - 1); b = r.int(1, 6); z = nz(r, -5, 8); f = a * (z + b) - c * z; } while ((f % c || Math.abs(f / c) > 14 || f === 0 || f / c === b) && ++i < 400); f = f / c; return solve(r, x, a + br(1, b) + ' = ' + c + br(1, f), z, [[F(f - b, a - c), 'The numbers in the brackets must be multiplied too.'], a - c === 1 ? 0 : [(a - c) * z, 'Now divide by ' + (a - c) + ' too.'], [F(c * f - a * b, a + c), 'Subtract [' + c + x + '] from both sides. This adds it.'], [-z, 'Check the sign.']], 'Expand: [' + P([a, a * b], x) + ' = ' + P([c, c * f], x) + ']. Then collect the letters.'); },
    function () { /* x/p + x/q = n */ var p = r.pick([[2, 3], [2, 4], [3, 6], [2, 6], [3, 4], [2, 5], [4, 6], [3, 5]]), L1 = p[0] * p[1] / L.gcd(p[0], p[1]), t = L1 / p[0] + L1 / p[1], g = L.gcd(L1, t), k = r.int(1, 4), n = t / g * k, z = L1 / g * k; return solve(r, x, '{' + x + '|' + p[0] + '} + {' + x + '|' + p[1] + '} = ' + n, z, [[F(n * (p[0] + p[1]), 2), 'Adding the bottoms does not work. Make them the same first.'], [n * L1, 'Now divide by ' + t + ' too.'], [F(n, t), 'Multiply ' + n + ' by ' + L1 + ' too.']], 'Multiply every term by ' + L1 + ': [' + t + x + ' = ' + n * L1 + '].'); },
    function () { /* (x + b)/p = (x + d)/q */ var p, q, f, z, i = 0; do { p = r.int(2, 6); q = r.int(2, 6); b = nz(r, -6, 8); z = nz(r, -6, 12); f = q * (z + b) / p - z; } while ((p === q || f % 1 || !f || Math.abs(f) > 12 || z + b === 0 || f === b) && ++i < 900);
      if (i >= 900) return frac(r, 3); return solve(r, x, '{' + P([1, b], x) + '|' + p + '} = {' + P([1, f], x) + '|' + q + '}', z, [p + q - 0 && p !== q ? [F(q * f - p * b, p - q), 'The left top is multiplied by ' + q + ' and the right top by ' + p + '.'] : 0, [F(f - b, q - p), 'The numbers on top must be multiplied too.'], [-z, 'Check the sign.']], 'Multiply both sides by ' + p * q + ': [' + q + br(1, b) + ' = ' + p + br(1, f) + '].'); }
  ])();
}

function words(r, l) {
  var who = r.pick(WHO), two = r.pick(WHO.filter(function (z) { return z !== who; })), v = r.int(3, 12), a = r.int(2, 6), b = r.int(2, 9); if (a === b) b++;
  function usd(z) { return '$' + z; }
  if (l === 1) return r.pick([
    function () { var th = r.pick(['notebooks', 'sandwiches', 'tickets', 'plants']); return made(a + ' ' + th + ' cost $' + a * v + '. They all have the same price. What does one cost?', '$' + v, [['$' + (a * v - a), 'Divide the total by ' + a + '. Do not subtract.'], ['$' + a * a * v, 'One costs less than the total.']].concat(near(v, usd)), '[' + a + 'x = ' + a * v + '], so [x = ' + v + '].'); },
    function () { return made(who + ' has $' + b + ' and saves $' + a + ' each week. Which equation tells us when there is $' + (a * v + b) + '?', e(a + 'w + ' + b + ' = ' + (a * v + b)), [[e(b + 'w + ' + a + ' = ' + (a * v + b)), 'The $' + a + ' is saved each week, not the $' + b + '.'], [e((a + b) + 'w = ' + (a * v + b)), 'The first $' + b + ' comes only once.'], [e(a + 'w - ' + b + ' = ' + (a * v + b)), 'The $' + b + ' is there already, so add it.']], '[w] weeks give [' + a + 'w] dollars, plus the first ' + b + '.'); },
    function () { return made('I think of a number and add ' + b + '. I get ' + (v + b) + '. Which equation shows this?', e('n + ' + b + ' = ' + (v + b)), [[e(b + 'n = ' + (v + b)), 'That is ' + b + ' times the number.'], [e('n = ' + (v + b) + ' + ' + b), 'We add ' + b + ' to the number, not to ' + (v + b) + '.'], [e('n - ' + b + ' = ' + (v + b)), 'We add ' + b + '. This takes it away.']], 'The number is [n]. Adding ' + b + ' gives [n + ' + b + '].'); },
    function () { return made(who + ' is ' + b + ' years older than ' + two + '. ' + who + ' is ' + (v + b) + '. How old is ' + two + '?', String(v), [[String(v + 2 * b), two + ' is younger, so subtract.'], [String((v + b) * b), 'Older by ' + b + ' means add ' + b + ', not times ' + b + '.']].concat(near(v)), '[x + ' + b + ' = ' + (v + b) + '], so [x = ' + v + '].'); }
  ])();
  if (l === 2) return r.pick([
    function () { var w = v, len = w + b, p = 2 * (w + len); return made('A rectangle is ' + b + '\u00a0cm longer than it is wide. Its perimeter is ' + p + '\u00a0cm. How wide is it?', w + '\u00a0cm', [[len + '\u00a0cm', 'That is the length. The width is ' + b + '\u00a0cm less.'], [e(F(p - b, 4)) + '\u00a0cm', 'There are two lengths, so take ' + b + ' off two times.'], [(w + len) + '\u00a0cm', 'That is half the perimeter: one width and one length.']], '[4w + ' + 2 * b + ' = ' + p + '], so [4w = ' + 4 * w + '].'); },
    function () { var n = r.int(4, 30), t = 3 * n + 3; return made('Three whole numbers in a row add to ' + t + '. What is the smallest one?', String(n), [[String(n + 1), 'That is the middle number.'], [String(n + 2), 'That is the largest number.'], [String(n - 1), 'Check: ' + (n - 1) + ' + ' + n + ' + ' + (n + 1) + ' = ' + 3 * n + '.']], '[n + (n + 1) + (n + 2) = ' + t + '], so [3n = ' + 3 * n + '].'); },
    function () { var f = r.int(3, 9), n = r.int(2, 9), t = f + a * n; return made('A taxi costs $' + f + ' to start and $' + a + ' for each km. A trip costs $' + t + '. How long is the trip?', n + '\u00a0km', [[(t - f) + '\u00a0km', 'That is the money for the distance. Now divide by ' + a + '.'], [t + '\u00a0km', 'That is the cost in dollars, not the distance.']].concat(near(n, function (z) { return z + '\u00a0km'; })), '[' + a + 'k + ' + f + ' = ' + t + '], so [' + a + 'k = ' + a * n + '].'); },
    function () { var x1 = r.int(4, 14) * 5, d = r.pick([10, 20, 30]), third = 180 - 2 * x1 - d; if (third <= 0) { x1 = 40; third = 180 - 80 - d; } return made('The angles of a triangle are [x]°, [x]° + ' + d + '° and ' + third + '°. What is [x]?', String(x1), [[String(x1 + d), 'That is the second angle.'], [String(2 * x1), 'That is [2x]. Now divide by 2.'], [String((360 - third - d) / 2), 'The angles in a triangle add to 180°, not 360°.']].concat(near(x1)), '[2x + ' + (d + third) + ' = 180], so [2x = ' + 2 * x1 + '].'); }
  ])();
  return r.pick([
    function () { var c, n, f, g; do { n = r.int(2, 9); a = r.int(2, 4); c = a + r.int(1, 4); f = r.int(1, 5); g = f + (c - a) * n; } while (g > 40); return made('Gym A costs $' + g + ' to join and $' + a + ' a visit. Gym B costs $' + f + ' to join and $' + c + ' a visit. For how many visits is the cost equal?', String(n), [[String(g - f), 'That is the difference in the joining cost. Now divide by ' + (c - a) + '.'], [String(g + f), 'Compare the two costs. Do not add them.']].concat(near(n)), '[' + a + 'v + ' + g + ' = ' + c + 'v + ' + f + '], so [' + T([[c - a, 'v']]) + ' = ' + (g - f) + '].'); },
    function () { var y = r.int(4, 14), k = r.pick([2, 3]), t = r.int(2, 6), old = k * (y + t) - t; return made(two + ' is ' + y + ' and ' + who + ' is ' + old + '. In how many years will ' + who + ' be ' + (k === 2 ? 'twice' : '3 times') + ' as old as ' + two + '?', String(t), [[String(old - k * y), 'Both people get older, not only one of them.'], [String(old - y), 'That is the difference in their ages.']].concat(near(t)), '[' + old + ' + n = ' + k + '(' + y + ' + n)], so [n = ' + t + '].'); },
    function () { var w = r.int(2, 8), h = r.int(1, 6), k = r.int(2, 4), s = k * w - h; if (s <= 0) { h = 1; s = k * w - h; } return made('A square has sides of [' + k + 'x - ' + h + '] cm. Its perimeter is ' + 4 * s + '\u00a0cm. What is [x]?', String(w), [[String(s), 'That is the side of the square. Now find [x].'], [e(F(4 * s + h, k)), 'Divide the perimeter by 4 first.'], [String(4 * s), 'That is the perimeter.']].concat(near(w)), 'Each side is ' + 4 * s + ' ÷ 4 = ' + s + ', so [' + k + 'x - ' + h + ' = ' + s + '].'); },
    function () { var n = r.int(3, 12), c = r.int(6, 9), d = r.int(2, 5), m1 = r.int(2, 10), t = c * n + d * m1; return made('Adult tickets cost $' + c + ' and child tickets cost $' + d + '. ' + (n + m1) + ' tickets cost $' + t + '. How many adults were there?', String(n), [[String(m1), n === m1 ? 'Check the total cost again.' : 'That is the number of children.'], [String(n + m1), 'That is all the tickets.']].concat(near(n)), '[' + c + 'a + ' + d + '(' + (n + m1) + ' - a) = ' + t + '], so [' + T([[c - d, 'a']]) + ' = ' + (c - d) * n + '].'); }
  ])();
}

/* a fraction keeps its minus sign, whole number, brackets and full stop: no new line between them */
function keep(p) {
  var fr = '<span class="llg-fr"><span>(?:(?!</span>).)*</span><span>(?:(?!</span>).)*</span></span>', re = new RegExp('[\u2212\\d(]+' + fr + '[.,?;:)!%]*|' + fr + '[.,?;:)!%]+', 'g');
  function fix(s) { return s && typeof s === 'string' ? s.replace(re, '<span style="white-space:nowrap">$&</span>') : s; }
  function all(q) { if (q) { q.q = fix(q.q); q.a = fix(q.a); q.x = fix(q.x); q.w = q.w.map(function (c) { return [fix(c[0]), fix(c[1])]; }); } return q; }
  p.qs = p.qs.map(all); Object.keys(p.gen).forEach(function (k) { var f = p.gen[k]; p.gen[k] = function (r, l) { return all(f(r, l)); }; }); return p;
}
keep(L.pack({id: 'equations', name: 'Equations', subject: 'maths', grades: '6 to 9',
cats: [{id: 'one', name: 'One step'}, {id: 'two', name: 'Two steps'}, {id: 'both', name: 'Letters on both sides'}, {id: 'frac', name: 'Brackets and fractions'}, {id: 'word', name: 'Word problems'}],
gen: {one: one, two: twoStep, both: both, frac: frac, word: words},
qs: [
['one', 1, 'What does the equals sign tell us?', 'Both sides have the same value', ['The answer comes next', 'In [7 = x + 2] the letter comes after the sign.'], ['The left side is bigger', 'If it were bigger, the scale would tip.'], ['It is time to calculate', 'It tells us about balance, not about what to do.'], 'An equation is like a level scale.'],
['one', 1, 'Which equation is the same as [12 = x + 5]?', '[x + 5 = 12]', ['[x + 12 = 5]', 'The numbers have changed places.'], ['[12 + x = 5]', 'The [x] has moved to the wrong side.'], ['[x = 12 + 5]', 'To undo + 5 we subtract 5.'], 'We can swap the two whole sides. They are still equal.'],
['one', 2, 'Which equation has no whole number solution?', '[4x = 10]', ['[x + 4 = 10]', 'The solution is 6.'], ['[{x|4} = 10]', 'The solution is 40.'], ['[x - 4 = 10]', 'The solution is 14.'], '10 ÷ 4 = 2.5, which is not a whole number.'],
['one', 3, 'Yuki solves [{x|3} = 12] and gets 4. What went wrong?', '12 was divided by 3, not multiplied', ['3 was subtracted from 12', 'That gives 9, not 4.'], ['Nothing, 4 is correct', 'Put it in: 4 ÷ 3 is not 12.'], ['3 was added to 12', 'That gives 15, not 4.'], 'To undo ÷ 3, multiply both sides by 3: [x = 36].'],
['two', 1, 'How can you check that [x = 4] is a solution?', 'Put 4 in place of [x]', ['Solve it again the same way', 'You could make the same mistake again.'], ['See if 4 is in the equation', 'The solution often does not appear in the equation.'], ['Add 4 to both sides', 'That changes the equation. It does not test it.'], 'If both sides are equal, 4 is a solution.'],
['two', 2, 'Kofi solves [2x + 6 = 20]. Which step gives [x + 3 = 10]?', 'Divide every term by 2', ['Divide only [2x] by 2', 'That gives [x + 6 = 20].'], ['Subtract 6 from both sides', 'That gives [2x = 14].'], ['Subtract 2 from both sides', 'That gives [2x + 4 = 18].'], 'Half of [2x], 6 and 20 is [x], 3 and 10. So [x = 7].'],
['two', 3, 'Which equation has the same solution as [3x + 4 = 19]?', '[6x + 8 = 38]', ['[6x + 4 = 38]', 'The 4 was not doubled.'], ['[3x + 8 = 38]', 'The [3x] was not doubled.'], ['[3x + 4 = 38]', 'Only the right side was doubled.'], 'Every term was doubled, so the two sides stay equal: [x = 5].'],
['two', 3, 'Zara solves [10 - 2x = 4]: Line 1: [2x = 14]. Line 2: [x = 7]. What went wrong?', 'It should be [2x = 10 - 4]', ['It should be [2x = 4 - 10]', 'That gives a negative number. [2x] is what we take from 10.'], ['Line 2 should be [x = 12]', '14 ÷ 2 = 7. Line 2 follows from Line 1.'], ['Nothing, it is correct', 'Put 7 in: 10 - 14 = -4, not 4.'], 'What do we take from 10 to leave 4? It is 6, so [x = 3].'],
['both', 2, 'Which first step is best for [3x + 5 = 7x - 3]?', 'Subtract [3x] from both sides', ['Subtract [3x] from the left only', 'Then the sides are not equal any more.'], ['Add [3x] and [5]', 'They are not like terms.'], ['Divide the left side by 3', 'Both sides must change in the same way.'], 'It leaves [x] on one side only: [5 = 4x - 3].'],
['both', 3, 'What is the solution of [x + 3 = x + 5]?', 'There is no solution', ['[x = 2]', 'Put 2 in: 5 and 7 are not equal.'], ['[x = 0]', 'Put 0 in: 3 and 5 are not equal.'], ['Every number', 'The right side is always 2 more than the left.'], 'Take [x] off both sides: 3 = 5 is never true.'],
['both', 3, 'For which number [k] does [kx + 1 = 4x + 9] have no solution?', '4', ['9', 'With [k = 9] the solution is [x = {8|5}].'], ['1', 'With [k = 1] the solution is [x = -{8|3}].'], ['0', 'With [k = 0] the solution is [x = -2].'], 'With [k = 4] the letters cancel and 1 = 9 is left.'],
['frac', 2, 'Which two first steps both work for [5(x - 2) = 30]?', 'Expand, or divide by 5', ['Add 2, or divide by 5', 'The 2 is in the brackets, so + 2 does not cancel it yet.'], ['Expand, or subtract 5', 'The 5 multiplies, so subtracting does not remove it.'], ['Add 2, or subtract 5', 'Neither one undoes × 5.'], 'You get [5x - 10 = 30] or [x - 2 = 6]. Both give [x = 8].'],
['frac', 3, 'Noor multiplies [{x|2} + 3 = 7] by 2 and gets [x + 3 = 14]. What went wrong?', 'The 3 was not multiplied by 2', ['The 7 should stay 7', 'Both sides are multiplied, so 7 becomes 14.'], ['It should be [2x + 3 = 14]', 'Half of [x], times 2, is [x].'], ['Nothing, it is correct', '[x = 11] does not work in the first equation.'], 'Every term is multiplied: [x + 6 = 14], so [x = 8].'],
['word', 1, 'A story says “the total is 40”. What does this give in the equation?', '[= 40]', ['[+ 40]', 'The total is the result. It is not added.'], ['[x = 40]', 'The total is not always the unknown.'], ['[40x]', 'That means 40 times the unknown.'], 'The parts add up to 40, so they are equal to 40.'],
['word', 2, 'Which story fits [3x + 2 = 14]?', '3 pens and a $2 bag cost $14', ['2 pens and a $3 bag cost $14', 'That is [2x + 3 = 14].'], ['3 pens, $2 off, cost $14', 'That is [3x - 2 = 14].'], ['5 pens cost $14', 'That is [5x = 14].'], '3 pens cost [3x], and the bag adds 2.'],
['word', 3, 'You solve an equation about people and get [x = 4.5]. What should you do?', 'Check it: people come in whole numbers', ['Write 4.5 people', 'There is no half of a person.'], ['Always round it up to 5', 'First check the equation. Rounding can hide a mistake.'], ['Change it to -4.5', 'A negative number of people makes no sense.'], 'The answer must fit the story, not only the equation.'],
['word', 3, 'Two numbers add to 30. One is twice the other. Which equation fits?', '[x + 2x = 30]', ['[x + 2 = 30]', 'Twice means × 2, not + 2.'], ['[2x = 30]', 'The first number is missing from the total.'], ['[x - 2x = 30]', 'The numbers are added.'], 'The numbers are [x] and [2x], and they add to 30.']
].map(hand),
words: [
['equation', 'Two expressions joined by an equals sign, like 3x + 15 = 21.', 'equals|solve|sides|balance'],
['expression', 'Numbers, letters and signs together, with no equals sign, like 3x + 15.', 'equation|algebra|letters|equals'],
['solve', 'To find the value of the letter that makes both sides equal.', 'find|answer|letter|equation'],
['solution', 'The value of the letter that makes an equation true.', 'answer|solve|x|true'],
['unknown', 'The letter in an equation whose value you need to find.', 'letter|x|find|know'],
['inverse operation', 'The operation that undoes another: − undoes +, and ÷ undoes ×.', 'opposite|undo|reverse|back'],
['both sides', 'The left part and the right part of an equation.', 'left|right|equals|scale'],
['balance', 'To keep left and right equal by doing the same thing to each.', 'scale|equal|sides|same'],
['substitute', 'To put a number in place of a letter.', 'replace|number|letter|swap'],
['coefficient', 'The number in front of a letter. In 5x it is the 5.', 'number|front|letter|multiply'],
['constant', 'A term with no letter, so its value never changes, like +7.', 'number|same|change|letter'],
['term', 'One part of an expression, such as 3x or −4.', 'part|expression|like|collect'],
['expand', 'To multiply out the brackets.', 'multiply|brackets|out|bigger'],
['like terms', 'Parts with exactly the same letters and powers, such as 3x and 5x.', 'same|collect|letters|simplify'],
['integer', 'A whole number that is positive, negative or zero, like −2, 0 or 4.', 'whole|number|fraction|decimal'],
['consecutive', 'Next to each other in order, like 7 and 8.', 'next|row|order|follow'],
['twice', 'Two times. For a number x, it means 2x.', 'two|double|times|multiply'],
['check', 'To put your answer back in and see if both sides are equal.', 'test|right|correct|again'],
['formula', 'A rule written with letters that links quantities, like A = lw.', 'rule|letters|area|calculate'],
['linear equation', 'One with x but no x², like 3x + 5 = 20.', 'line|straight|graph|squared']
].map(word)}));
})();
