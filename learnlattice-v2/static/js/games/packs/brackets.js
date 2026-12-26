/* Question set: brackets. New questions are made every time; wrong answers are real slips, each with its reason. */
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
function br(a, b, x) { return '(' + P([a, b], x) + ')'; }
function lx(r) { return r.pick(['x', 'x', 'n', 'y', 'k', 'p']); }
function sgn(r, lo, hi) { return r.int(lo, hi) * (r.chance(.5) ? 1 : -1); }
/* Any three different quadratics near [a,b,c], for the rare case when slips agree. */
function nearQ(c, x) { var o = []; [[0, 1, 0], [0, 0, 1], [0, 2, 0], [0, 0, 2]].forEach(function (d) { o.push([e(P([c[0], c[1] + d[1], c[2] + d[2]], x)), d[1] ? 'Check the [' + x + '] terms. Add them again.' : 'Check the last number. Multiply again.']); }); return o; }

function single(r, l) {
  var x = lx(r), a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), q = r.pick(['Expand [%].', 'Which is equal to [%]?', 'Multiply out [%].']);
  if (l === 1) { var s = r.chance(.6) ? 1 : -1, op = s > 0 ? '+' : '-'; return r.pick([
    function () { return made(q.replace('%', a + br(1, s * b, x)), e(P([a, s * a * b], x)), [[e(P([a, s * b], x)), 'The ' + b + ' must be multiplied by ' + a + ' too.'], [e(P([a, s * (a + b)], x)), 'Multiply ' + a + ' and ' + b + '. Do not add.'], [e(P([1, s * a * b], x)), 'The [' + x + '] must be multiplied by ' + a + ' too.'], [e(P([a, -s * a * b], x)), 'Keep the sign in the brackets.']], a + ' multiplies both terms: ' + a + ' × [' + x + '] and ' + a + ' × ' + b + '.'); },
    function () { return made('What is missing? [' + a + br(1, s * b, x) + ' = ' + a + x + ' ' + op + ' ?]', String(a * b), [[String(b), 'The ' + b + ' is multiplied by ' + a + ' too.'], [String(a + b), 'Multiply ' + a + ' and ' + b + '. Do not add.'], ['' + a + b, 'Multiply. Do not write the digits side by side.'], [e(a * b + x), 'There is no [' + x + '] in this term.']], a + ' × ' + b + ' = ' + a * b + '.'); },
    function () { return made('A rectangle is ' + a + '\u00a0cm wide and [' + x + ' ' + op + ' ' + b + '] cm long. What is its area?', e(P([a, s * a * b], x)), [[e(P([a, s * b], x)), 'Multiply both parts of the length by ' + a + '.'], [e(P([2, 2 * a + 2 * s * b], x)), 'That is the perimeter.'], [e(P([1, s * a * b], x)), 'The [' + x + '] part is ' + a + '\u00a0cm wide too.'], [e(P([a, -s * a * b], x)), 'Keep the sign in the length.']], 'Area is width × length: [' + a + br(1, s * b, x) + '].'); },
    function () { var z = r.int(2, 9); return made('What must go in the box? [' + a + '(' + x + ' + □) = ' + a + x + ' + ' + a * z + ']', String(z), [[String(a * z), 'That number is already multiplied by ' + a + '.'], [String(a * z - a), 'Divide by ' + a + '. Do not subtract it.'], [String(a), 'That is the number outside the brackets.']].concat(near(z)), a + ' × ' + z + ' = ' + a * z + '.'); }
  ])(); }
  if (l === 2) return r.pick([
    function () { var d = sgn(r, 2, 9); return made(q.replace('%', '-' + a + br(1, d, x)), e(P([-a, -a * d], x)), [[e(P([-a, a * d], x)), 'Check the sign: ' + (-a) + ' × ' + d + ' = ' + (-a * d) + '.'], [e(P([a, -a * d], x)), 'The number outside is negative, so [' + x + '] becomes negative.'], [e(P([-a, d], x)), 'The second term must be multiplied too.']], 'Multiply both terms by ' + (-a) + '. ' + (d < 0 ? 'Two negatives make a positive.' : 'Both terms become negative.')); },
    function () { var d = sgn(r, 1, 9); return made(q.replace('%', a + br(c, d, x)), e(P([a * c, a * d], x)), [[e(P([a * c, d], x)), 'The second term must be multiplied by ' + a + ' too.'], [e(P([a + c, a * d], x)), 'Multiply ' + a + ' and ' + c + '. Do not add.'], [e(P([a * c, -a * d], x)), 'Keep the sign in the brackets.'], [e(P([a * c, a * d + a], x)), 'Check the last number: ' + a + ' × ' + d + '.'], [e(P([a * c, a * d - a], x)), 'Check the last number: ' + a + ' × ' + d + '.']], a + ' × [' + c + x + '] = [' + a * c + x + '] and ' + a + ' × ' + d + ' = ' + a * d + '.'); },
    function () { var d = sgn(r, 2, 9); return made(q.replace('%', x + br(1, d, x)), e(P([1, d, 0], x)), [[e(P([1, d], x)), '[' + x + ' × ' + x + '] is [' + x + '^2], and the second term needs [' + x + '] too.'], [e(P([1, 0, d], x)), 'The second term must be multiplied by [' + x + '] too.'], [e(P([2 + d, 0], x)), '[' + x + ' × ' + x + '] is [' + x + '^2], not [2' + x + '].'], [e(P([1, -d, 0], x)), 'Keep the sign in the brackets.']], '[' + x + ' × ' + x + ' = ' + x + '^2] and [' + x + '] × ' + d + ' = [' + P([d, 0], x) + '].'); },
    function () { return made('Expand and simplify [' + a + br(1, b, x) + ' + ' + c + '].', e(P([a, a * b + c], x)), [[e(P([a, b + c], x)), 'Multiply the ' + b + ' by ' + a + ' first.'], [e(P([a, a * (b + c)], x)), 'The ' + c + ' is outside the brackets, so it is not multiplied.'], [e((a + a * b + c) + x), 'Numbers and [' + x + '] terms cannot join.']], 'Expand to [' + P([a, a * b], x) + '], then add ' + c + '.'); }
  ])();
  return r.pick([
    function () { var d = r.int(1, 7), f = r.int(1, 7); return made('Expand and simplify [' + a + br(1, d, x) + ' + ' + c + br(1, -f, x) + '].', e(P([a + c, a * d - c * f], x)), [[e(P([a + c, a * d + c * f], x)), 'The second part is ' + c + ' × ' + (-f) + ', which is negative.'], [e(P([a + c, d - f], x)), 'The numbers in the brackets must be multiplied too.'], [e(P([a * c, a * d - c * f], x)), 'Add the two [' + x + '] terms. Do not multiply them.']].concat(near(a * d - c * f, function (z) { return e(P([a + c, z], x)); })), '[' + P([a, a * d], x) + '] and [' + P([c, -c * f], x) + '], then collect like terms.'); },
    function () { var d = r.int(1, 7), f = r.int(1, 7); if (a === c) a += 1; return made('Expand and simplify [' + a + br(1, d, x) + ' - ' + c + br(1, -f, x) + '].', e(P([a - c, a * d + c * f], x)), [[e(P([a - c, a * d - c * f], x)), (-c) + ' × ' + (-f) + ' is positive.'], [e(P([a + c, a * d + c * f], x)), 'The [' + c + x + '] is taken away.'], [e(P([a - c, d + f], x)), 'The numbers in the brackets must be multiplied too.']].concat(near(a * d + c * f, function (z) { return e(P([a - c, z], x)); })), 'The second bracket gives [' + P([-c, c * f], x) + ']. Then collect like terms.'); },
    function () { var d = sgn(r, 1, 7); a = r.int(2, 6); return made(q.replace('%', a + x + br(c, d, x)), e(P([a * c, a * d, 0], x)), [[e(P([a * c, a * d], x)), '[' + x + ' × ' + x + '] is [' + x + '^2], and the second term needs [' + x + '] too.'], [e(P([a * c, 0, a * d], x)), 'The second term must be multiplied by [' + x + '] too.'], [e(P([a + c, a * d, 0], x)), 'Multiply ' + a + ' and ' + c + '. Do not add.'], [e(P([a * c, d, 0], x)), 'The second term must be multiplied by ' + a + ' too.']], '[' + a + x + ' × ' + c + x + ' = ' + a * c + x + '^2] and [' + a + x + '] × ' + d + ' = [' + P([a * d, 0], x) + '].'); }
  ])();
}

function dbl(r, l) {
  var x = lx(r), a = r.int(2, 9), b = r.int(1, 9), q = r.pick(['Expand and simplify [%].', 'Multiply out [%].', 'Which is equal to [%]?']); if (a === b) b = b % 9 + 1;
  function set(p, s, u, t, pq) { /* (px + s)(ux + t) */
    var A = p * u, B = p * t + u * s, C = s * t;
    return made(pq || q.replace('%', br(p, s, x) + br(u, t, x)), e(P([A, B, C], x)), [[e(P([A, 0, C], x)), 'Two terms are missing. Multiply everything by everything.'], l === 3 ? [e(P([A, s + t, C], x)), 'Check the middle: multiply the outside pair and the inside pair.'] : [e(P([A, C, B], x)), 'The middle number is the sum. The last number is the product.'], [e(P([A, B, s + t], x)), 'The last number is ' + s + ' × ' + t + ', not the sum.'], [e(P([A, -B, C], x)), 'Check the sign of the middle term.'], [e(P([A, B, -C], x)), 'Check the sign of the last number.']].concat(nearQ([A, B, C], x)),
      'The four products are [' + P([A, 0, 0], x) + '], [' + P([p * t, 0], x) + '], [' + P([u * s, 0], x) + '] and ' + C + '.');
  }
  function coef(p, s, u, t) { var B = p * t + u * s; return made('Expand [' + br(p, s, x) + br(u, t, x) + ']. What is the coefficient of [' + x + '] in the answer?', String(B), [[String(s * t), 'That is the last number, the one with no [' + x + '].'], [String(p * u), 'That is the number of [' + x + '^2].'], [String(-B), 'Check the signs.'], [String(p * t - u * s), 'Add the two [' + x + '] terms with their signs.']].concat(near(B)), 'The [' + x + '] terms are [' + P([p * t, 0], x) + '] and [' + P([u * s, 0], x) + '].'); }
  if (l === 1) return r.pick([
    function () { return set(1, a, 1, b); }, function () { return coef(1, a, 1, b); },
    function () { return set(1, a, 1, b, 'A rectangle has sides [' + x + ' + ' + a + '] and [' + x + ' + ' + b + ']. What is its area?'); },
    function () { return made('What is missing? [' + br(1, a, x) + br(1, b, x) + ' = ' + x + '^2 + ' + (a + b) + x + ' + ?]', String(a * b), [[String(a + b), 'That is the sum. The last number is the product.'], [e(a * b + x), 'The last term has no [' + x + '].'], ['' + a + b, 'Multiply ' + a + ' and ' + b + '.']].concat(near(a * b)), a + ' × ' + b + ' = ' + a * b + '.'); }
  ])();
  if (l === 2) return r.pick([
    function () { return set(1, a, 1, -b); }, function () { return set(1, -a, 1, -b); }, function () { return coef(1, r.chance(.5) ? a : -a, 1, -b); },
    function () { var s = r.chance(.5) ? 1 : -1; a = r.int(2, 12); return made(q.replace('%', br(1, s * a, x) + '^2'), e(P([1, 2 * s * a, a * a], x)), [[e(P([1, 0, a * a], x)), 'Write the brackets two times. The middle term is missing.'], [e(P([1, s * a, a * a], x)), 'The middle term comes two times: [' + P([2 * s * a, 0], x) + '].'], s < 0 ? [e(P([1, -2 * a, -a * a], x)), (-a) + ' × ' + (-a) + ' is positive.'] : [e(P([1, 2 * a, 2 * a], x)), 'The last number is ' + a + ' × ' + a + ', not ' + a + ' + ' + a + '.']].concat(nearQ([1, 2 * s * a, a * a], x)), 'Squared means times itself: [' + br(1, s * a, x) + br(1, s * a, x) + '].'); },
    function () { a = r.int(2, 12); return made(q.replace('%', br(1, a, x) + br(1, -a, x)), e(P([1, 0, -a * a], x)), [[e(P([1, 0, a * a], x)), a + ' × ' + (-a) + ' is negative.'], [e(P([1, 2 * a, -a * a], x)), 'The two middle terms cancel: one is plus, one is minus.'], [e(P([1, -2 * a, a * a], x)), 'That is [' + br(1, -a, x) + '^2].'], [e(P([1, 0, -2 * a], x)), 'The last number is ' + a + ' × ' + (-a) + '.']], 'The middle terms [' + a + x + '] and [-' + a + x + '] add to 0.'); }
  ])();
  var p = r.int(2, 5), u = r.pick([1, 1, 2, 3]), s = sgn(r, 1, 6), t = sgn(r, 1, 6);
  return r.pick([
    function () { return set(p, s, u, t); }, function () { return coef(p, s, u, t); },
    function () { var g = s > 0 ? 1 : -1, k = Math.abs(s); return made(q.replace('%', br(p, s, x) + '^2'), e(P([p * p, 2 * p * s, k * k], x)), [[e(P([p * p, 0, k * k], x)), 'The middle term is missing. Write the brackets two times.'], [e(P([p, 2 * p * s, k * k], x)), 'The ' + p + ' must be squared too.'], [e(P([p * p, p * s, k * k], x)), 'The middle term comes two times.'], [e(P([p * p, 2 * p * s, g * -k * k], x)), 'Check the sign of ' + s + ' × ' + s + '.']].concat(nearQ([p * p, 2 * p * s, k * k], x)), '[' + br(p, s, x) + br(p, s, x) + '] has two middle terms of [' + P([p * s, 0], x) + '].'); }
  ])();
}

/* ax + b with highest common factor g and two inside numbers that share no factor */
function pair(r, lo, hi) { var p, q; do { p = r.int(lo, hi); q = r.int(lo, hi); } while (L.gcd(p, q) > 1 || p === q); return [p, q]; }
function hcf(r, l) {
  var x = lx(r), g = r.int(2, 9), pq = pair(r, 1, 7), p = pq[0], b = pq[1] * (r.chance(.4) ? -1 : 1), A = g * p, B = g * b, ab = Math.abs(b);
  if (l === 1) return r.pick([
    function () { return made('Factorise fully [' + P([A, B], x) + '].', e(g + br(p, b, x)), [[e(g + br(p, B, x)), 'Divide the second term by ' + g + ' too.'], [e(g + br(A, b, x)), 'Divide the first term by ' + g + ' too.'], [e(g + br(p, -b, x)), 'The sign must stay the same.'], [e((g + 1) + br(p, b, x)), 'Expand it: ' + (g + 1) + ' × ' + b + ' is not ' + B + '.']], 'The highest common factor is ' + g + '. Divide both terms by ' + g + '.'); },
    function () { return made('What is the highest common factor of [' + T([[A, x]]) + '] and ' + Math.abs(B) + '?', String(g), [[String(g * p * ab), 'That is a multiple. A factor divides into both numbers.'], [e(T([[g, x]])), Math.abs(B) + ' has no [' + x + '], so [' + x + '] is not a common factor.'], ['1', 'There is a bigger number that divides into both.'], [String(g * 2), 'It does not divide exactly into both.']].concat(near(g)), g + ' is the biggest number that divides exactly into ' + A + ' and ' + Math.abs(B) + '.'); },
    function () { return made('What goes in the brackets? [' + P([A, B], x) + ' = ' + g + '(?)]', e(P([p, b], x)), [[e(P([p, B], x)), 'Divide ' + Math.abs(B) + ' by ' + g + ' too.'], [e(P([A, b], x)), 'Divide [' + T([[A, x]]) + '] by ' + g + ' too.'], [e(P([p, -b], x)), 'The sign must stay the same.'], [e(P([p, b + (b === -1 ? 2 : 1)], x)), 'Expand it to check the second term.']], 'Divide each term by ' + g + '.'); }
  ])();
  if (l === 2) return r.pick([
    function () { var k = r.int(2, 9) * (r.chance(.4) ? -1 : 1); return made('Factorise [' + P([1, k, 0], x) + '].', e(x + br(1, k, x)), [[e(x + '(' + P([1, k, 0], x).replace(x + '^2', x) + ')'), 'Divide the second term by [' + x + '] too.'], [e(Math.abs(k) + br(1, k, x)), 'The common factor is [' + x + '], not a number.'], [e(x + br(1, -k, x)), 'The sign must stay the same.'], [e(br(1, k, x) + '^2'), 'Expand it: this gives more than two terms.']], 'Both terms have [' + x + ']. Divide each term by [' + x + '].'); },
    function () { return made('Factorise fully [' + P([A, B, 0], x) + '].', e(g + x + br(p, b, x)), [[e(g + x + br(p, B, x)), 'Divide ' + Math.abs(B) + ' by ' + g + ' too.'], [e(g + x + '(' + P([p, b, 0], x).replace('^2', '') + ')'), 'Divide the second term by [' + x + '] too.'], [e(g + x + br(p, -b, x)), 'The sign must stay the same.'], [e(A + x + br(1, b, x)), 'Expand it: the second term is too big.']], 'The highest common factor is [' + g + x + '].'); },
    function () { return made('Factorise [' + P([g, g], x) + '].', e(g + br(1, 1, x)), [[e(g + '(' + x + ')'), g + ' divided by ' + g + ' is 1, not 0. The 1 must stay.'], [e(g + br(1, g, x)), 'Divide the second term by ' + g + ' too.'], [e(x + '(' + g + ' + ' + g + ')'), 'The second term has no [' + x + '].']], g + ' ÷ ' + g + ' = 1, so the brackets hold [' + x + ' + 1].'); },
    function () { return made('What goes in the brackets? [' + P([A, B, 0], x) + ' = ' + g + x + '(?)]', e(P([p, b], x)), [[e(P([p, B], x)), 'Divide ' + Math.abs(B) + ' by ' + g + ' too.'], [e(P([p, b, 0], x)), 'Divide by [' + x + '] too.'], [e(P([p, -b], x)), 'The sign must stay the same.'], [e(P([A, b], x)), 'Divide ' + A + ' by ' + g + ' too.']], 'Divide each term by [' + g + x + '].'); }
  ])();
  var y = x === 'y' ? 'x' : 'y'; g = r.int(2, 6); A = g * p; B = g * b;
  return r.pick([
    function () { return made('Factorise fully [' + T([[A, x + '^2' + y], [B, x + y]]) + '].', e(g + x + y + br(p, b, x)), [[e(g + x + y + br(p, B, x)), 'Divide ' + Math.abs(B) + ' by ' + g + ' too.'], [e(g + x + y + '(' + T([[p, x], [b, y]]) + ')'), 'The [' + y + '] is already outside the brackets.'], [e(g + x + y + br(p, -b, x)), 'The sign must stay the same.'], [e(g + x + '^2' + y + br(p, b, x)), 'The second term has only one [' + x + '].']], 'The highest common factor is [' + g + x + y + '].'); },
    function () { return made('Factorise fully [' + T([[A, x + y], [B, y + '^2']]) + '].', e(g + y + '(' + T([[p, x], [b, y]]) + ')'), [[e(g + y + '(' + T([[p, x], [B, y]]) + ')'), 'Divide ' + Math.abs(B) + ' by ' + g + ' too.'], [e(g + x + '(' + T([[p, y], [b, y]]) + ')'), 'The second term has no [' + x + '].'], [e(g + y + '(' + T([[p, x], [b, '']]) + ')'), 'One [' + y + '] is still needed in the second term.'], [e(g + y + '(' + T([[p, x], [-b, y]]) + ')'), 'The sign must stay the same.']], 'The highest common factor is [' + g + y + '].'); },
    function () { var c = r.int(1, 7) * (r.chance(.5) ? 1 : -1); return made('Take the highest common factor out of [' + P([A, B, g * c], x) + '].', e(g + '(' + P([p, b, c], x) + ')'), [[e(g + '(' + P([p, b, g * c], x) + ')'), 'Divide all three terms by ' + g + '.'], [e(g + x + '(' + P([p, b, c], x) + ')'), 'The last term has no [' + x + '].'], [e(g + '(' + P([p, b, -c], x) + ')'), 'The signs must stay the same.'], [e(g + '(' + P([p, B, c], x) + ')'), 'Divide all three terms by ' + g + '.']], g + ' divides into all three terms. Only two of them have [' + x + '].'); },
    function () { return made('What is the highest common factor of [' + T([[A, x + '^2']]) + '] and [' + T([[Math.abs(B), x + y]]) + ']?', e(g + x), [[e(g + x + y), 'The first term has no [' + y + '].'], [e(g + x + '^2'), 'The second term has only one [' + x + '].'], [String(g), 'Both terms have [' + x + '] too.'], [e(x), 'The numbers have a common factor too.']], g + ' divides into both numbers, and both terms have one [' + x + '].'); },
    function () { return made('Factorise fully [' + P([-g * p, -g * ab], x) + ']. Take out a negative number.', e('-' + g + br(p, ab, x)), [[e('-' + g + br(p, -ab, x)), (-g) + ' × ' + (-ab) + ' is positive, but we need a negative.'], [e(g + br(p, ab, x)), 'This gives two positive terms.'], [e('-' + g + br(p, g * ab, x)), 'Divide the second term by ' + (-g) + ' too.']], 'Divide both terms by ' + (-g) + '. Both become positive.'); }
  ])();
}

function two(p, s, u, t, x) { return p === u && s === t ? br(p, s, x) + '^2' : br(p, s, x) + br(u, t, x); }
function facQ(r, l) {
  var x = lx(r), pq, a, b;
  do { a = r.int(1, 9); b = r.int(1, 9); } while (a === b || a * b > 48); if (a > b) { pq = a; a = b; b = pq; }
  function opts(s, t) { /* wrong pairs for x² + (s+t)x + st */
    var S = s + t, C = s * t, o = [], i, k = Math.abs(C);
    if (s * t < 0) o.push([e(two(1, -s, 1, -t, x)), 'The signs are swapped. The numbers must add to ' + S + ', not ' + (-S) + '.']);
    for (i = 1; i <= k; i++) if (k % i === 0) [[i, C / i], [-i, -C / i]].forEach(function (z) { if (z[0] <= z[1] && z[0] + z[1] !== S && Math.abs(z[0] + z[1]) < 30) o.push([e(two(1, z[0], 1, z[1], x)), z[0] + ' and ' + z[1] + ' multiply to ' + C + ', but they add to ' + (z[0] + z[1]) + '.']); });
    o = o.slice(0, 2); if (S !== s && S !== t) o.push([e(two(1, Math.min(S, 1), 1, Math.max(S, 1), x)), 'These numbers do not multiply to ' + C + '.']);
    o.push([e(two(1, S, 1, C, x)), 'Find two numbers that add to ' + S + ' and multiply to ' + C + '.']); o.push([e(two(1, s, 1, t + 1, x)), 'Expand it to check the last number.']); o.push([e(two(1, s + 1, 1, t, x)), 'Expand it to check the last number.']);
    return o.filter(function (z) { return !same(z[0], s, t); });
  }
  function same(h, s, t) { return h === e(two(1, s, 1, t, x)) || h === e(two(1, t, 1, s, x)); }
  function find(s, t) { var S = s + t, C = s * t, A = '[' + s + '] and [' + t + ']', o = []; if (C < 0) o.push(['[' + -s + '] and [' + -t + ']', 'These add to ' + (-S) + '. Swap the signs.']); if (S - C) o.push(['[' + S + '] and [' + C + ']', 'We want the two numbers that make these, not the numbers in the question.']);
    for (var i = 1, k = Math.abs(C); i <= k; i++) if (k % i === 0) [[i, C / i], [-i, -C / i]].forEach(function (z) { if (z[0] <= z[1] && z[0] + z[1] !== S) o.push(['[' + z[0] + '] and [' + z[1] + ']', 'These add to ' + (z[0] + z[1]) + ', not ' + S + '.']); });
    o.push(['[' + s + '] and [' + (t + 1) + ']', 'These do not multiply to ' + C + '.']); o.push(['[' + (s - 1) + '] and [' + (t + 1) + ']', 'These do not multiply to ' + C + '.']);
    return made('Which two numbers multiply to make ' + C + ' and add to make ' + S + '?', A, o, s + ' × ' + t + ' = ' + C + ' and ' + s + ' + ' + t + ' = ' + S + '.'); }
  function plain(s, t, h) { return made((h || 'Factorise [%].').replace('%', P([1, s + t, s * t], x)), e(two(1, s, 1, t, x)), opts(s, t), s + ' and ' + t + ' multiply to ' + s * t + ' and add to ' + (s + t) + '.'); }
  function other(s, t) { return made('[' + P([1, s + t, s * t], x) + ' = ' + br(1, s, x) + '(?)] What goes in the second bracket?', e(P([1, t], x)), [[e(P([1, -t], x)), 'Check the sign. The last number is ' + s * t + '.'], [e(P([1, s * t], x)), 'Divide ' + s * t + ' by ' + s + ' to find the number.'], [e(P([1, s + t], x)), 'That is the middle number. Take ' + s + ' away from it.'], [e(P([1, t + 1], x)), 'Expand it to check the last number.'], [e(P([1, t + 2], x)), 'Expand it to check the last number.']], s + ' × ' + t + ' = ' + s * t + ' and ' + s + ' + ' + t + ' = ' + (s + t) + '.'); }
  if (l === 1) return r.pick([function () { return plain(a, b); }, function () { return find(a, b); }, function () { return other(b, a); }, function () { return plain(a, b, 'A rectangle has area [%]. What could its sides be?'); }])();
  if (l === 2) { var s = -a, t = b, z = r.int(0, 2); if (z === 1) { s = a; t = -b; } if (z === 2) { s = -b; t = -a; } return r.pick([
    function () { return plain(s, t); }, function () { return find(s, t); }, function () { return other(s, t); },
    function () { var k = r.int(2, 12); return made('Factorise [' + P([1, 0, -k * k], x) + '].', e(br(1, k, x) + br(1, -k, x)), [[e(br(1, -k, x) + '^2'), 'This has a middle term, and its last number is positive.'], [e(br(1, k * k, x) + br(1, -1, x)), 'This has a middle term. We need none.'], [e(x + br(1, -k * k, x)), 'The last number has no [' + x + '].'], [e(br(1, k, x) + '^2'), 'Expand it: this has a middle term.']], 'This is a difference of two squares: ' + k * k + ' is ' + k + ' squared.'); },
    function () { var k = r.int(2, 10), w = r.chance(.5) ? k : -k; return made('Factorise [' + P([1, 2 * w, k * k], x) + '].', e(br(1, w, x) + '^2'), [[e(br(1, -w, x) + '^2'), 'Check the sign of the middle term.'], [e(br(1, k, x) + br(1, -k, x)), 'This has no middle term.'], [e(br(1, 2 * w, x) + '^2'), 'Half of ' + 2 * w + ' goes in the brackets.'], [e(br(1, w / Math.abs(w) * k * k, x) + br(1, w / Math.abs(w), x)), 'These do not add to ' + 2 * w + '.']], w + ' and ' + w + ' add to ' + 2 * w + ' and multiply to ' + k * k + '.'); }
  ])(); }
  var p = r.pick([2, 2, 3, 5]), m1, n1; do { m1 = sgn(r, 1, 6); n1 = sgn(r, 1, 6); } while (L.gcd(p, m1) > 1 || p * n1 === m1 || p * n1 + m1 === 0);
  return r.pick([
    function () { var q = P([p, p * n1 + m1, m1 * n1], x), o = [[e(br(p, -m1, x) + br(1, -n1, x)), 'The signs are swapped. Check the middle term.']]; if (L.gcd(p, n1) === 1 && n1 !== m1) o.push([e(br(p, n1, x) + br(1, m1, x)), 'The numbers are in the wrong brackets. Check the middle term.']); o.push([e(br(p, -m1, x) + br(1, n1, x)), 'Check the sign of the last number.']); o.push([e(br(1, m1, x) + br(1, n1, x)), 'This starts with [' + x + '^2], not [' + p + x + '^2].']); o.push([e(br(p, m1, x) + br(1, -n1, x)), 'Check the sign of the last number.']);
      return made('Factorise [' + q + '].', e(br(p, m1, x) + br(1, n1, x)), o, 'The middle terms are [' + P([p * n1, 0], x) + '] and [' + P([m1, 0], x) + ']. Together they make [' + P([p * n1 + m1, 0], x) + '].'); },
    function () { var g = r.int(2, 5), s2 = r.chance(.5) ? a : -a, t2 = b; return made('Factorise fully [' + P([g, g * (s2 + t2), g * s2 * t2], x) + '].', e(g + two(1, s2, 1, t2, x)), [[e(two(1, s2, 1, t2, x)), 'The ' + g + ' has gone. It must stay in front.'], [e(g + two(1, -s2, 1, -t2, x)), 'Check the sign of the middle term.'], [e(g + two(1, s2, 1, t2 + 1, x)), 'Expand it to check the last number.']], 'Take out ' + g + ' first. Then ' + s2 + ' and ' + t2 + ' multiply to ' + s2 * t2 + ' and add to ' + (s2 + t2) + '.'); },
    function () { var c = r.int(2, 6), k; do { k = r.int(1, 9); } while (L.gcd(c, k) > 1); return made('Factorise [' + P([c * c, 0, -k * k], x) + '].', e(br(c, k, x) + br(c, -k, x)), [[e(br(c, -k, x) + '^2'), 'This has a middle term, and its last number is positive.'], [e(br(c * c, k, x) + br(1, -k, x)), 'This has a middle term. We need none.'], [e(br(c, k, x) + '^2'), 'Expand it: this has a middle term.']], '[' + c * c + x + '^2] is [' + c + x + '] squared, and ' + k * k + ' is ' + k + ' squared.'); }
  ])();
}

function spot(r, l) {
  var who = r.pick(WHO), a = r.int(2, 7), b = r.int(2, 9), c = r.int(2, 6); if (a === b) b++; if (a === c) c = a === 6 ? 2 : c + 1;
  /* ways a line can be wrong: [left, wrong right, true right, what went wrong] */
  var one = [
    [a + br(1, b), P([a, b]), P([a, a * b]), 'The ' + b + ' was not multiplied by ' + a], [a + br(1, b), P([a, a + b]), P([a, a * b]), a + ' and ' + b + ' were added, not multiplied'],
    [a + br(1, -b), P([a, a * b]), P([a, -a * b]), 'The minus sign was lost'], [a + br(1, b), P([1, a * b]), P([a, a * b]), 'The [x] was not multiplied by ' + a]];
  var two2 = [
    ['-' + a + br(1, -b), P([-a, -a * b]), P([-a, a * b]), 'A negative times a negative is positive'], ['x' + br(1, b), P([1, 0, b]), P([1, b, 0]), 'The ' + b + ' was not multiplied by [x]'],
    [br(1, a) + br(1, b), P([1, 0, a * b]), P([1, a + b, a * b]), 'The two middle terms are missing'], [br(1, a) + '^2', P([1, 0, a * a]), P([1, 2 * a, a * a]), 'The two middle terms are missing'],
    [a + br(c, b), P([a + c, a * b]), P([a * c, a * b]), a + ' and ' + c + ' were added, not multiplied']];
  function line(z, h) { var t = z[0], no = 'Nothing is wrong', sg = z[1].indexOf('-') < 0 && t.indexOf('-') < 0;
    var o = [[no, 'Try [x = 2] on both sides. They are different.'], z[3].indexOf('minus') > 0 || z[3].indexOf('negative') > 0 ? ['The [x] term is wrong', 'The [x] term is correct. Look at the last number.'] : ['A minus sign was lost', sg ? 'There is no minus sign in this question.' : 'The signs are not the problem here.'], ['The brackets should stay', 'Expanding takes the brackets away.'], ['The terms are in the wrong order', 'The order of the terms does not change the value.']];
    return made(h + ' writes [' + t + ' = ' + z[1] + ']. What went wrong?', z[3], o, 'It should be [' + z[2] + '].'); }
  function right(set) { var s = r.shuffle(set), good = s[0], o = s.slice(1).filter(function (z) { return z[0] !== good[0]; }); return made(who + r.pick([' checks four lines. Which one is correct?', ' writes four lines, but only one is correct. Which one?', ' looks for the correct line. Which one is it?']), e(good[0] + ' = ' + good[2]), o.map(function (z) { return [e(z[0] + ' = ' + z[1]), z[3] + '.']; }), 'Expanding [' + good[0] + '] gives [' + good[2] + '].'); }
  function steps(L1, L2, L3, bad, why) { var names = ['Line 1', 'Line 2', 'Line 3', 'No line, it is all correct']; return made('Find the first line with a mistake. <br>Line 1: [' + L1 + '] <br>Line 2: [' + L2 + '] <br>Line 3: [' + L3 + ']', names[bad], names.filter(function (n, j) { return j !== bad; }).map(function (n) { var j = names.indexOf(n); return [n, j === 3 ? 'Test it with [x = 1]. The first and last lines are different.' : j < bad ? 'This line is correct.' : bad === 3 ? 'This line is correct.' : 'The mistake comes before this line.']; }), why); }
  if (l === 1) return r.pick([
    function () { return line(r.pick(one), who); },
    function () { var z = r.pick(one); return made(who + ' writes [' + z[0] + ' = ' + z[1] + ']. What should it be?', e(z[2]), one.filter(function (y) { return y[0] === z[0] && y !== z; }).map(function (y) { return [e(y[1]), y[3] + '.']; }).concat([[e(P([a, a * b + 1])), 'Check: ' + a + ' × ' + b + '.'], [e(P([a, -(a * b + a)])), 'Check: ' + a + ' × ' + b + ' and the sign.'], [e(P([a, -b])), 'The ' + b + ' was not multiplied by ' + a + '.']].filter(function (y) { return y[0] !== e(z[2]); })), 'Multiply both terms in the brackets by ' + a + '.'); },
    function () { return right([one[r.int(0, 1)], one[2], [c + br(1, b), P([1, c * b]), P([c, c * b]), 'The [x] was not multiplied by ' + c], [c + br(2, 1), P([2 * c, 1]), P([2 * c, c]), 'The 1 was not multiplied by ' + c]]); }
  ])();
  if (l === 2) return r.pick([
    function () { return line(r.pick(two2), who); },
    function () { return right([two2[0], two2[1], r.pick([two2[2], two2[3]]), two2[4]]); },
    function () { var g = c, k = r.int(2, 5), A = g * k, B = g * (k % 2 ? 2 : k + 1); var bb = B / g, z = r.pick([[g + br(k, B), 'The second term was not divided by ' + g], [g + br(A, bb), 'The first term was not divided by ' + g], [g + br(k, -bb), 'The sign was changed']]);
      return made(who + ' factorises [' + P([A, B]) + '] and gets [' + z[0] + ']. What went wrong?', z[1], [['The second term was not divided by ' + g, 'It was: ' + B + ' ÷ ' + g + ' = ' + bb + '.'], ['The first term was not divided by ' + g, 'It was: ' + A + ' ÷ ' + g + ' = ' + k + '.'], ['The sign was changed', 'Both terms are still added.'], ['Nothing is wrong', 'Expand it to check. It does not give [' + P([A, B]) + '].'], [g + ' is not a common factor', g + ' divides into both ' + A + ' and ' + B + '.']], 'It should be [' + g + br(k, bb) + '].'); }
  ])();
  return r.pick([
    function () { var d = r.int(1, 6), bad = r.int(1, 3), q0 = a + br(1, d) + ' - ' + c + br(1, -b), t2 = [[a, 'x'], [a * d, ''], [-c, 'x'], [c * b, '']], w2 = [[a, 'x'], [a * d, ''], [-c, 'x'], [-c * b, '']], u = bad === 1 ? w2 : t2, e3 = [u[0][0] + u[2][0], u[1][0] + u[3][0]]; if (bad === 2) e3[0] = a + c;
      return steps(q0, T(u), P(e3), bad, bad === 1 ? (-c) + ' × ' + (-b) + ' is positive ' + c * b + '.' : bad === 2 ? '[' + T([[a, 'x']]) + ' - ' + T([[c, 'x']]) + '] is [' + (P([a - c, 0]) === '0' ? '0' : P([a - c, 0])) + '].' : 'Each line is equal to the line before it.'); },
    function () { var bad = r.int(1, 3), C = a * b; return steps(br(1, a) + br(1, -b), bad === 1 ? T([[1, 'x^2'], [-b, 'x'], [a, 'x'], [C, '']]) : T([[1, 'x^2'], [-b, 'x'], [a, 'x'], [-C, '']]), P([1, bad === 2 ? b - a : a - b, bad === 1 ? C : -C]), bad, bad === 1 ? a + ' × ' + (-b) + ' is negative.' : bad === 2 ? '[' + T([[-b, 'x'], [a, 'x']]) + '] is [' + P([a - b, 0]) + '].' : 'Each line is equal to the line before it.'); },
    function () { var s = r.chance(.5) ? 1 : -1, z = r.pick([['x^2 ' + (s > 0 ? '+' : '-') + ' ' + 2 * a + 'x + ' + a * a, br(1, 2 * s * a) + '^2', br(1, s * a) + '^2', 'The middle number was not halved'], [P([1, 0, -a * a]), br(1, -a) + '^2', br(1, a) + br(1, -a), 'The two brackets need different signs'], [P([1, a + b, a * b]), br(1, a + b) + br(1, a * b), two(1, a, 1, b), 'The numbers were copied, not found from factors'], [P([1, a - b, -a * b]), br(1, -a) + br(1, b), br(1, a) + br(1, -b), 'The two signs are swapped']]);
      var pool = [['The middle number was not halved', 'There is no middle number to halve here.'], ['The two brackets need different signs', 'Look at the numbers, not the signs.'], ['The two signs are swapped', 'Swapping the signs does not fix this one.'], ['Nothing is wrong', 'Expand it to check. It does not match.'], ['There should be only one bracket', 'A quadratic like this one needs two brackets.'], ['The [x] should be outside', 'The last number has no [x], so [x] is not a common factor.']];
      return made(who + ' factorises [' + z[0] + '] and gets [' + z[1] + ']. What went wrong?', z[3], pool.slice(3), 'It should be [' + z[2] + '].'); }
  ])();
}

L.pack({id: 'brackets', name: 'Expanding and factorising', subject: 'maths', grades: '7 to 10',
cats: [{id: 'single', name: 'Expanding one bracket'}, {id: 'double', name: 'Expanding two brackets'}, {id: 'hcf', name: 'Factorising: the HCF'}, {id: 'quad', name: 'Factorising quadratics'}, {id: 'spot', name: 'Spotting mistakes'}],
gen: {single: single, double: dbl, hcf: hcf, quad: facQ, spot: spot},
qs: [
['single', 1, 'What does “expand” mean?', 'Multiply out the brackets', ['Put brackets in', 'That is factorising, the reverse.'], ['Make the answer bigger', 'The value stays the same.'], ['Find the value of [x]', 'That is solving an equation.'], 'Expanding takes the brackets away and keeps the value the same.'],
['single', 2, 'Which rectangle has an area of [6x + 12]?', 'Sides 6 and [x + 2]', ['Sides 6 and [x + 12]', 'That area is [6x + 72].'], ['Sides 3 and [2x + 6]', 'That area is [6x + 18].'], ['Sides 2 and [3x + 12]', 'That area is [6x + 24].'], '[6(x + 2) = 6x + 12].'],
['single', 2, 'Which one is always equal to [4(x + 3)]?', '[2(2x + 6)]', ['[4x + 3]', 'The 3 must be multiplied by 4.'], ['[2(2x + 3)]', 'That is [4x + 6].'], ['[(x + 3)^4]', 'That is a power, not 4 lots.'], 'Both expand to [4x + 12].'],
['single', 3, 'For which value of [k] is [k(x + 5) = 3x + 15] true for every [x]?', '3', ['5', 'That is the number in the brackets.'], ['15', 'That is [k] times 5.'], ['No value works', 'Try 3: [3(x + 5) = 3x + 15].'], '3 × 5 = 15 and 3 × [x] = [3x].'],
['double', 1, 'You expand [(x + 2)(x + 5)]. How many products do you find before you simplify?', '4', ['2', 'Each term in one bracket meets both terms in the other.'], ['3', 'After simplifying there are 3 terms, but first there are more.'], ['1', 'There are two terms in each bracket.'], '2 terms × 2 terms = 4 products. Then two of them join.'],
['double', 2, 'Omar says [(x + 3)^2 = x^2 + 9]. Which value of [x] shows this is false?', '[x = 1]', ['[x = 0]', 'With 0, both sides are 9. It looks right by luck.'], ['No value shows it', 'Try 1: the left is 16 and the right is 10.'], ['Every value shows it', 'Not every value: with 0, both sides are 9.'], 'With 1, the left side is 16 and the right side is 10.'],
['double', 3, 'What is [(x + 1)^2 - (x - 1)^2]?', '[4x]', ['0', 'The middle terms have different signs, so they do not cancel.'], ['2', 'The 1s cancel. Look at the [x] terms.'], ['[2x^2 + 2]', 'That is the sum, not the difference.'], '[x^2 + 2x + 1] take away [x^2 - 2x + 1] leaves [4x].'],
['double', 3, 'Use brackets to work out 101 × 99.', '9999', ['9900', 'That is 100 × 99. One more 99 is needed.'], ['10001', 'It is 100 squared minus 1, not plus 1.'], ['10000', 'That is 100 × 100. The answer is a little less.'], '(100 + 1)(100 - 1) = 10000 - 1.'],
['hcf', 1, 'How can you check that you factorised correctly?', 'Expand your answer', ['Factorise it again', 'You could make the same mistake again.'], ['Count the brackets', 'Wrong answers have brackets too.'], ['Look for an equals sign', 'An expression has no equals sign.'], 'Expanding undoes factorising, so you must get back to the start.'],
['hcf', 2, 'Which one is factorised fully?', '[6(2x + 3)]', ['[2(6x + 9)]', '6 and 9 still share the factor 3.'], ['[3(4x + 6)]', '4 and 6 still share the factor 2.'], ['[6(2x + 4)]', '2 and 4 still share the factor 2.'], '2 and 3 have no common factor except 1.'],
['hcf', 2, 'Which one cannot be factorised with whole numbers?', '[4x + 9]', ['[4x + 6]', 'This is [2(2x + 3)].'], ['[3x + 9]', 'This is [3(x + 3)].'], ['[4x + 4]', 'This is [4(x + 1)].'], '4 and 9 share no factor except 1, and 9 has no [x].'],
['hcf', 3, '[n] is a whole number. Why is [6n + 9] always a multiple of 3?', 'It is equal to [3(2n + 3)]', ['It is equal to [9n]', '[6n] and 9 are not like terms.'], ['It is always odd', 'That is true, but odd numbers like 5 are not multiples of 3.'], ['It ends in 9', 'With [n = 1] it is 15.'], 'It is 3 times a whole number.'],
['quad', 2, 'What is special about [x^2 - 25]?', 'It is a difference of two squares', ['It is a perfect square', 'A perfect square like [(x - 5)^2] has a middle term.'], ['It cannot be factorised', 'It can: [(x + 5)(x - 5)].'], ['It is always positive', 'With [x = 0] it is -25.'], '[x^2] is a square and 25 is a square, with a minus between them.'],
['quad', 3, 'Which quadratic cannot be factorised with whole numbers?', '[x^2 + 9]', ['[x^2 - 9]', 'This is [(x + 3)(x - 3)].'], ['[x^2 + 9x]', 'This is [x(x + 9)].'], ['[x^2 + 6x + 9]', 'This is [(x + 3)^2].'], 'No two whole numbers add to 0 and multiply to 9.'],
['quad', 3, 'In [x^2 + bx + 12], [b] is a positive whole number. How many values of [b] give whole number brackets?', '3', ['1', 'There is more than one pair of factors of 12.'], ['6', '12 has 6 factors, but they go in pairs.'], ['12', 'Only pairs that multiply to 12 can work.'], 'The pairs are 1 and 12, 2 and 6, 3 and 4. So [b] is 13, 8 or 7.'],
['spot', 1, 'Lena writes [2(x + 4) = 2x + 4]. Which picture helps to show the mistake?', 'A rectangle, 2 by [x + 4]', ['A number line from 0 to 4', 'It does not show two equal rows.'], ['A circle cut into 4', 'Fractions are not the idea here.'], ['A triangle with sides 2 and 4', 'We need an area made of two parts.'], 'The area has two parts: [2x] and 8. The picture shows the 8.'],
['spot', 2, 'Wei factorises [5x + 5] as [5(x)]. What did Wei forget?', '5 ÷ 5 = 1, so + 1 must stay', ['5 × 5 = 25, so + 25 must stay', 'We divide by 5 here. We do not multiply.'], ['The [x] should be [x^2]', 'There is no [x^2] in the question.'], ['Nothing, it is correct', 'Expand it: [5(x)] is only [5x].'], '[5(x + 1) = 5x + 5].'],
['spot', 3, 'Sofia says [4x + 8 = 2(2x + 4)] is factorised fully. What would you say?', 'Equal, but 2 is still a common factor', ['It is false for every [x]', 'Expand it: the two sides are equal.'], ['It is correct and finished', '[2x] and 4 can still be divided by 2.'], ['The sign is wrong', 'Both terms are positive, so the signs are right.'], 'Take out the biggest factor: [4(x + 2)].']
].map(hand),
words: [
['expand', 'To multiply out, so the expression has no brackets.', 'multiply|brackets|out|bigger'],
['factorise', 'To put an expression back into brackets: the reverse of expanding.', 'brackets|expand|factor|reverse'],
['brackets', 'The symbols ( ) that keep terms together as one group.', 'round|group|inside|symbol'],
['highest common factor', 'The biggest number or term that divides exactly into all the terms.', 'biggest|divide|HCF|share'],
['factor', 'A number or term that divides exactly into another one.', 'divide|multiply|times|exactly'],
['common', 'Shared by two or more things, like a factor of both terms.', 'share|both|same|factor'],
['quadratic', 'An expression where the highest power of the letter is 2, like x² + 5x + 6.', 'squared|power|two|curve'],
['coefficient', 'The number in front of a letter. In 5x it is the 5.', 'number|front|letter|multiply'],
['constant', 'A term with no letter, so its value never changes, like +7.', 'number|same|change|letter'],
['term', 'One part of an expression, such as 3x or −4.', 'part|expression|like|collect'],
['like terms', 'Parts with exactly the same letters and powers, such as 3x and 5x.', 'same|collect|letters|simplify'],
['simplify', 'To write an expression in a shorter way by collecting like terms.', 'short|collect|like|terms'],
['product', 'The answer when you multiply.', 'multiply|times|answer|shop'],
['equivalent', 'Equal for every value of the letter, like 3(x + 5) and 3x + 15.', 'same|equal|value|always'],
['area model', 'A rectangle picture that shows why 3(x + 5) = 3x + 15.', 'rectangle|picture|width|length'],
['grid method', 'A table for expanding: one bracket on the left, the other along the top.', 'table|box|rows|multiply'],
['distributive law', 'The rule a(b + c) = ab + ac: multiply every term inside the bracket.', 'multiply|every|inside|rule'],
['perfect square', 'What you get when you multiply a bracket or number by itself, like (x + 3)².', 'itself|times|two|root'],
['difference of two squares', 'One squared term minus another, like x² − 25.', 'minus|subtract|x|cancel'],
['negative', 'Less than zero, written with a minus sign, like −4.', 'minus|zero|below|positive']
].map(word)});
})();
