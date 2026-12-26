/* Question set: factors and multiples. Makers for all five parts, plus reasoning questions and key words. */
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
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function lcm(a, b) { return a / gcd(a, b) * b; }
function facs(n) { for (var f = [], i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; }
function isP(n) { return n > 1 && facs(n).length === 2; }
function pfs(n) { for (var f = [], p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; }
function idx(f) { var c = {}, k; f.forEach(function (p) { c[p] = (c[p] || 0) + 1; }); k = Object.keys(c).map(Number).sort(function (a, b) { return a - b; }); return k.map(function (p) { return p + (c[p] > 1 ? '<sup>' + c[p] + '</sup>' : ''); }).join(' × '); }
function prod(f) { return f.reduce(function (t, z) { return t * z; }, 1); }
function rem(n, k) { return n + ' ÷ ' + k + ' leaves a remainder of ' + n % k + '.'; }
function orList(a) { return a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1]; }
function split(n) { for (var i = 2; i * i <= n; i++) if (n % i === 0) return i + ' × ' + n / i; return '1 × ' + n; }
function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
function clock(m) { var h = Math.floor(m / 60) % 24, k = Math.round(m % 60); return (h < 10 ? '0' : '') + h + ':' + (k < 10 ? '0' : '') + k; }
function range(a, b) { for (var v = [], i = a; i <= b; i++) v.push(i); return v; }

/* a fraction keeps its minus sign, whole number, brackets and full stop: no new line between them */
function keep(p) {
  var fr = '<span class="llg-fr"><span>(?:(?!</span>).)*</span><span>(?:(?!</span>).)*</span></span>', re = new RegExp('[\u2212\\d(]+' + fr + '[.,?;:)!%]*|' + fr + '[.,?;:)!%]+', 'g');
  function fix(s) { return s && typeof s === 'string' ? s.replace(re, '<span style="white-space:nowrap">$&</span>') : s; }
  function all(q) { if (q) { q.q = fix(q.q); q.a = fix(q.a); q.x = fix(q.x); q.w = q.w.map(function (c) { return [fix(c[0]), fix(c[1])]; }); } return q; }
  p.qs = p.qs.map(all); Object.keys(p.gen).forEach(function (k) { var f = p.gen[k]; p.gen[k] = function (r, l) { return all(f(r, l)); }; }); return p;
}
keep(LLG.pack({id: 'factors', name: 'Factors and multiples', subject: 'maths', grades: '6 to 8',
cats: [{id: 'fm', name: 'Factors and multiples'}, {id: 'primes', name: 'Prime numbers'}, {id: 'hcf', name: 'Highest common factor'}, {id: 'lcm', name: 'Lowest common multiple'}, {id: 'pf', name: 'Prime factors'}],
gen: {
fm: function (r, l) {
  var L = LLG, a, b, n, k, e, f;
  return r.pick([[
    function () {
      n = r.pick([12, 16, 18, 20, 24, 27, 28, 30, 32, 35, 36, 40, 42, 44, 45, 48, 50, 54, 56, 60, 63, 64]); f = facs(n).filter(function (z) { return z > 2 && z < n; }); e = r.pick(f);
      var non = r.sample(range(3, Math.min(n - 1, 16)).filter(function (z) { return n % z; }), 2);
      return mk(r.pick(['Which number is a factor of ' + n + '?', 'Which number divides into ' + n + ' with no remainder?']), e, [[2 * n, 2 * n + ' is a multiple of ' + n + '. A factor is not bigger than the number.'], [non[0], rem(n, non[0])], [non[1], rem(n, non[1])]], e + ' × ' + n / e + ' = ' + n + ', so ' + e + ' is a factor.');
    },
    function () {
      k = r.int(3, 12); e = k * r.int(3, 11); var c = [[e + 1, rem(e + 1, k)], [e - 1, rem(e - 1, k)], [10 * r.int(1, 4) + k, null], [e + 2, rem(e + 2, k)]]; c[2] = c[2][0] % k ? [c[2][0], 'It ends in ' + c[2][0] % 10 + ', but that is not enough. ' + rem(c[2][0], k)] : [null];
      return mk(r.pick(['Which number is a multiple of ' + k + '?', 'Which number is in the ' + k + ' times table?']), e, r.shuffle(c), k + ' × ' + e / k + ' = ' + e + '.');
    },
    function () {
      k = r.int(3, 12); a = r.int(3, 9); e = k * a;
      return mk('What is the ' + ord(a) + ' multiple of ' + k + '?', e, [[k * (a - 1), 'That is one too few. The first multiple is ' + k + ' itself.'], [k + a, 'That adds. A multiple comes from multiplying.'], [k * (a + 1), 'That is one too many.']], a + ' × ' + k + ' = ' + e + '.');
    },
    function () {
      n = r.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 25, 28]); e = facs(n).length;
      return mk(r.pick(['How many factors does ' + n + ' have?', 'You can write a list of all the factors of ' + n + '. How many numbers are in the list?']), e, [[e - 2, 'Did you forget 1 and ' + n + '? They are factors too.'], [e - 1, 'One is missing. List them in pairs.'], [e + 1, 'That is one too many. Did you count one twice?']], 'The factors are ' + facs(n).join(', ') + '.');
    }
  ], [
    function () {
      do { a = r.int(3, 10); b = r.int(4, 12); } while (a >= b || b % a === 0); var m = lcm(a, b); e = m * r.int(1, 3); if (e > 150) e = m; var c = [];
      [e + a, e - a, e + 2 * a].forEach(function (z) { if (z % b) c.push([z, z + ' is a multiple of ' + a + ', but not of ' + b + '.']); }); [e + b, e - b].forEach(function (z) { if (z % a) c.push([z, z + ' is a multiple of ' + b + ', but not of ' + a + '.']); });
      return mk('Which number is a multiple of both ' + a + ' and ' + b + '?', e, [c[c.length - 1], c[0], c[1]].concat(c), e + ' = ' + a + ' × ' + e / a + ' and ' + e + ' = ' + b + ' × ' + e / b + '.');
    },
    function () {
      n = r.pick([24, 30, 36, 40, 42, 45, 48, 54, 56, 60, 63, 64, 66, 70, 72, 80, 84, 90, 96]); f = facs(n).filter(function (z) { return z > 2 && z < 21; }); if (f.length < 3) { n = 72; f = facs(72).filter(function (z) { return z > 2 && z < 21; }); }
      e = r.pick(range(4, 14).filter(function (z) { return n % z; })); f = r.sample(f, 3); var u = r.pick([[n + ' chairs go in equal rows. How many chairs in a row is NOT possible?', 'rows'], [n + ' students make equal teams with nobody left over. Which team size is NOT possible?', 'teams'], [n + ' beads go on bracelets, the same number on each. Which number on each is NOT possible?', 'bracelets']]);
      return mk(u[0], e, f.map(function (z) { return [z, 'This works: ' + n / z + ' ' + u[1] + ' of ' + z + '.']; }), rem(n, e) + ' So ' + e + ' is not a factor.');
    },
    function () {
      k = r.int(6, 15); n = 10 * r.int(6, 15); var big = r.chance(.5); e = big ? Math.ceil(n / k) * k - k : Math.floor(n / k) * k + k;
      return mk('What is the ' + (big ? 'greatest multiple of ' + k + ' less than ' : 'smallest multiple of ' + k + ' greater than ') + n + '?', e, [[big ? e + k : e - k, big ? 'That is not less than ' + n + '.' : 'That is not greater than ' + n + '.'], [big ? e - k : e + k, 'That is a multiple of ' + k + ', but there is one closer to ' + n + '.'], [big ? n - 1 : n + 1, (n + (big ? -1 : 1)) % k ? rem(n + (big ? -1 : 1), k) : 'x']].filter(function (z) { return z[1] !== 'x'; }), k + ' × ' + e / k + ' = ' + e + '. The next one ' + (big ? 'up is ' + (e + k) : 'down is ' + (e - k)) + '.');
    },
    function () {
      var g, tries = 0; do { g = r.pick([3, 4, 5, 6, 7, 8, 9]); a = g * r.int(2, 6); b = g * r.int(2, 7); } while (a >= b || a % 1 || (b % a === 0 && ++tries < 50));
      var oa = facs(a).filter(function (z) { return b % z; }), ob = facs(b).filter(function (z) { return a % z; }), c = [[r.pick(oa) || null, 1], [r.pick(ob) || null, 2]]; c = c.map(function (z) { return z[0] ? [z[0], z[1] === 1 ? 'It is a factor of ' + a + ', but not of ' + b + '.' : 'It is a factor of ' + b + ', but not of ' + a + '.'] : [null]; });
      c.push([lcm(a, b), 'That is a common multiple. A common factor divides into both.']); oa.concat(ob).forEach(function (z) { c.push([z, 'It does not divide into both numbers.']); });
      return mk('Which number is a common factor of ' + a + ' and ' + b + '?', g, c, g + ' × ' + a / g + ' = ' + a + ' and ' + g + ' × ' + b / g + ' = ' + b + '.');
    }
  ], [
    function () {
      var d; do { d = [r.int(1, 9), r.int(0, 9), r.int(1, 9)]; } while ((d[0] + d[1] + d[2]) % 9 === 0); var s = d[0] + d[1] + d[2]; e = 9 - s % 9; var pos = r.int(1, 2), t = pos === 1 ? '' + d[0] + '□' + d[1] + d[2] : '' + d[0] + d[1] + '□' + d[2];
      return mk('The number ' + t + ' is a multiple of 9. What is the missing digit?', e, [[(e + 3) % 10, 'Then the digits add to ' + (s + (e + 3) % 10) + ', which is not a multiple of 9.'], [e > 3 ? e - 3 : (e + 6) % 10, 'Then the digits add to ' + (s + (e > 3 ? e - 3 : (e + 6) % 10)) + ', which is not a multiple of 9.'], [e === 9 ? 8 : 9, 'A 9 in the number is not enough. Add all the digits.'], [e > 1 ? e - 1 : 2, 'Add the digits. The total must be a multiple of 9.']], 'The digits must add to a multiple of 9: ' + s + ' + ' + e + ' = ' + (s + e) + '.', {max: 9});
    },
    function () {
      n = r.pick([36, 48, 60, 72, 80, 84, 90, 96, 100, 108, 120]); k = r.pick([4, 5, 6, 7, 8, 9, 10, 12].filter(function (z) { return n % z === 0; })); f = facs(n).filter(function (z) { return z % k === 0 && z > k && z < n; }); if (!f.length) { n = 72; k = 6; f = [12, 18, 24, 36]; } e = r.pick(f);
      var fo = r.shuffle(facs(n).filter(function (z) { return z % k && z > 4; })), mo = r.shuffle(range(2, 14).map(function (z) { return z * k; }).filter(function (z) { return n % z && z < n; })), c = [];
      if (fo[0]) c.push([fo[0], 'It is a factor of ' + n + ', but not a multiple of ' + k + '.']); mo.slice(0, 3).forEach(function (z) { c.push([z, 'It is a multiple of ' + k + ', but not a factor of ' + n + '.']); }); c.push([2 * n, 'It is a multiple of ' + k + ', but too big to be a factor of ' + n + '.']);
      return mk('I am a multiple of ' + k + ' and a factor of ' + n + '. Which number can I be?', e, c, e + ' = ' + k + ' × ' + e / k + ', and ' + e + ' × ' + n / e + ' = ' + n + '.');
    },
    function () {
      n = r.pick([24, 30, 32, 36, 40, 42, 48, 49, 50, 54, 56, 60, 64, 72, 80, 81, 100]); e = facs(n).length; var s = Math.sqrt(n), sq = s % 1 === 0;
      return mk('How many different factors does ' + n + ' have?', e, [[sq ? e + 1 : e - 1, sq ? s + ' × ' + s + ' = ' + n + ', but count ' + s + ' only once.' : 'Look for pairs. Only a square number has an odd number of factors.'], [e - 2, 'One pair is missing. Go up in order: 1, 2, 3, 4…'], [e + 2, 'That is too many. Check each one divides into ' + n + '.']], 'They are ' + facs(n).join(', ') + '.');
    },
    function () {
      do { a = r.int(4, 10); b = r.int(5, 12); } while (a >= b || b % a === 0 || lcm(a, b) < 20); var m = lcm(a, b); e = m * r.int(1, 3); if (e > 130) e = m; var lo = e - r.int(3, m - 3), hi = lo + m - r.int(0, 2); if (hi <= e) hi = e + 1; if (lo < 1) lo = 1;
      var c = []; range(lo, hi).forEach(function (z) { if (z !== e && z > lo && z < hi && (z % a === 0 || z % b === 0)) c.push([z, z % a === 0 ? 'It is a multiple of ' + a + ', but not of ' + b + '.' : 'It is a multiple of ' + b + ', but not of ' + a + '.']); }); if (a * b !== e) c.unshift([a * b > hi || a * b < lo ? a * b : null, 'It is a multiple of both, but it is not between ' + lo + ' and ' + hi + '.']);
      return mk('I am between ' + lo + ' and ' + hi + '. I am a multiple of ' + a + ' and of ' + b + '. What number am I?', e, c.slice(0, 1).concat(r.shuffle(c.slice(1))), 'The multiples of both go up in ' + m + 's. Only ' + e + ' is between ' + lo + ' and ' + hi + '.');
    }
  ]][l - 1])();
},
primes: function (r, l) {
  var L = LLG, a, b, n, e;
  function P(lo, hi) { return range(lo, hi).filter(isP); }
  function C(lo, hi) { return range(lo, hi).filter(function (z) { return z > 1 && !isP(z); }); }
  function which(lo, hi, not, pool) {
    var p = P(lo, hi), c = pool || C(lo, hi), v = not ? r.sample(p, 3).concat(r.pick(c)) : r.sample(c, 3).concat(r.pick(p)); e = v[3]; var o = r.shuffle(v);
    return mk(not ? r.pick(['Which number is NOT prime: ', 'One of these is not a prime number. Which one: ']) + orList(o) + '?' : r.pick(['Which number is prime: ', 'Only one of these is a prime number. Which one: ']) + orList(o) + '?', e, v.slice(0, 3).map(function (z) { return [z, not ? z + ' is prime. Its only factors are 1 and ' + z + '.' : z + ' = ' + split(z) + ', so it has more than two factors.']; }), not ? e + ' = ' + split(e) + ', so it has more than two factors.' : e + ' has only two factors: 1 and ' + e + '.');
  }
  return r.pick([[
    function () { return which(2, 31, false, [9, 15, 21, 25, 27, 4, 6, 10, 12, 14, 16, 22, 26, 28]); },
    function () { return which(2, 31, true, [9, 15, 21, 25, 27]); },
    function () { n = r.int(3, 45); a = n; do { a++; } while (!isP(a)); var odd = range(n + 1, a + 12).filter(function (z) { return z % 2 && !isP(z); }); b = a; do { b++; } while (!isP(b)); return mk('What is the ' + r.pick(['next', 'first']) + ' prime number after ' + n + '?', a, [[odd[0], odd[0] + ' is odd, but ' + odd[0] + ' = ' + split(odd[0]) + '.'], [b, 'That is prime, but there is a smaller one after ' + n + '.'], [n + 1 !== a ? n + 1 : n + 2 !== odd[0] ? n + 2 : n + 3, 'That number has more than two factors.'], [odd[1], odd[1] + ' = ' + split(odd[1]) + ', so it is not prime.']].filter(function (z) { return z[1].indexOf('That number') || !isP(z[0]); }), a + ' has only two factors, 1 and ' + a + ', and there is no prime between ' + n + ' and ' + a + '.'); }
  ], [
    function () { return which(37, 97, false, [39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 95]); },
    function () { return which(31, 97, true, [39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]); },
    function () { a = 2 * r.int(5, 38); b = a + 2 * r.int(5, 9); var p = P(a, b), od = range(a, b).filter(function (z) { return z % 2; }).length; e = p.length; if (e < 2) return which(37, 97, false, [39, 51, 57, 87, 91, 93, 49, 77]); return mk('How many prime numbers are there between ' + a + ' and ' + b + '?', e, [[od, 'That counts all the odd numbers. Not every odd number is prime.'], [e + 1, 'One of yours is not prime. Try dividing by 3 and by 7.'], [e - 1, 'You missed one. Check each odd number.']], 'They are ' + p.join(', ') + '.'); },
    function () { a = 2 * r.int(2, 18); b = a + 2 * r.int(3, 6); var p = P(a + 1, b); while (p.length > 3) p.pop(); if (p.length < 2) { a = 10; b = 18; p = [11, 13, 17]; } b = p[p.length - 1] + 1; e = p.reduce(function (t, z) { return t + z; }, 0); var o = range(a + 1, b).filter(function (z) { return z % 2; }).reduce(function (t, z) { return t + z; }, 0); return mk('Add all the prime numbers between ' + a + ' and ' + b + '. What is the total?', e, [[o, 'Some odd numbers are not prime. Check each one.'], [e - p[0], 'You missed ' + p[0] + '. It is prime.'], [e - p[p.length - 1], 'You missed ' + p[p.length - 1] + '. It is prime.'], [e + 1, '1 is not a prime number. It has only one factor.']], p.join(' + ') + ' = ' + e + '.'); }
  ], [
    function () {
      var N, good, badp; do { N = 2 * r.int(9, 40); good = []; badp = []; range(3, N / 2).forEach(function (z) { if (z % 2 && z !== N - z) (isP(z) && isP(N - z) ? good : badp).push(z); }); } while (!good.length || badp.length < 3); a = r.pick(good); function pr(z) { return z + ' and ' + (N - z); }
      return mk('Two prime numbers add up to ' + N + '. Which two could they be?', pr(a), r.sample(badp, 3).map(function (z) { var q = isP(z) ? N - z : z; return [pr(z), q + ' = ' + split(q) + ', so it is not prime.']; }), a + ' and ' + (N - a) + ' are both prime, and they add up to ' + N + '.');
    },
    function () { do { a = r.pick([2, 3, 5, 7, 11, 13]); b = r.pick([5, 7, 11, 13, 17, 19]); } while (a >= b || a * b > 150); n = a * b; e = a + b; return mk(n + ' is the product of two prime numbers. What do the two primes add up to?', e, [[1 + n, 'That uses 1 × ' + n + ', but 1 and ' + n + ' are not prime.'], [b - a, 'That is their difference. Add them.'], [b, 'That is the bigger prime. Add the other one.'], [e + 2, 'Check the two primes: they must multiply to ' + n + '.']], n + ' = ' + a + ' × ' + b + ', and ' + a + ' + ' + b + ' = ' + e + '.'); },
    function () {
      do { n = r.int(30, 130); } while (isP(n) || pfs(n).length < 2 || pfs(n)[0] === pfs(n)[pfs(n).length - 1]); var f = pfs(n), big = r.chance(.6) || f[0] === 2; e = big ? f[f.length - 1] : f[0]; var cf = facs(n).filter(function (z) { return z > 1 && z < n && !isP(z); }), o = f.filter(function (z) { return z !== e; }), c = [];
      if (cf.length) c.push([cf[cf.length - 1], cf[cf.length - 1] + ' is a factor, but it is not prime.']); c.push([o[0], o[0] + ' is a prime factor, but there is a ' + (big ? 'bigger' : 'smaller') + ' one.']); if (!big) c.push([1, '1 is not a prime number.']);
      range(e + 1, e + 14).concat(range(2, e)).filter(function (z) { return isP(z) && n % z; }).forEach(function (z) { c.push([z, z + ' is prime, but ' + rem(n, z)]); });
      return mk('What is the ' + (big ? 'greatest' : 'smallest') + ' prime factor of ' + n + '?', e, c, n + ' = ' + f.join(' × ') + '.');
    }
  ]][l - 1])();
},
hcf: function (r, l) {
  var L = LLG, a, b, c, g, x, y, w1 = r.pick(NAMES);
  function pair(lo, hi, m, mx) { do { g = r.int(lo, hi); x = r.int(2, m); y = r.int(2, m + 1); if (r.chance(.15)) x = 1; } while (x >= y || gcd(x, y) > 1 || g * y > mx); a = g * x; b = g * y; if (r.chance(.4)) { var t = a; a = b; b = t; } }
  function slips() { var sm = facs(g).filter(function (z) { return z < g && z > 1; }), d = Math.abs(a - b), mi = Math.min(a, b), ma = Math.max(a, b); return [[sm.length ? sm[sm.length - 1] : 1, 'It divides into both, but there is a bigger one.'], [mi, mi + ' does not divide into ' + ma + '.'], [d, d + ' is the difference. It does not divide into both.'], [lcm(a, b), lcm(a, b) === ma ? ma + ' does not divide into ' + mi + '.' : 'That is the lowest common multiple. A factor cannot be bigger than the numbers.'], [2 * g, 2 * g + ' does not divide into both numbers.']].filter(function (z) { return !(a % z[0] === 0 && b % z[0] === 0 && z[0] >= g); }); }
  function why() { return a + ' = ' + g + ' × ' + a / g + ' and ' + b + ' = ' + g + ' × ' + b / g + '. Nothing bigger divides into both.'; }
  return r.pick([[
    function () { pair(2, 10, 4, 50); return mk(r.pick(['What is the highest common factor of ' + a + ' and ' + b + '?', 'Find the HCF of ' + a + ' and ' + b + '.', 'What is the biggest number that divides into both ' + a + ' and ' + b + '?']), g, slips(), why()); },
    function () { pair(2, 9, 4, 40); var sm = facs(g).filter(function (z) { return z < g; }); return mk('Factors of ' + a + ': ' + facs(a).join(', ') + '. Factors of ' + b + ': ' + facs(b).join(', ') + '. What is the HCF?', g, [[sm[sm.length - 1], 'It is in both lists, but there is a bigger one.'], [Math.max(a, b), 'It must be in both lists.'], [Math.min(a, b), 'It must be in both lists.'], [2 * g, 'It must be in both lists.']].filter(function (z) { return a % z[0] || b % z[0] || z[0] < g; }), g + ' is the biggest number in both lists.'); },
    function () { pair(2, 8, 4, 40); return mk(w1 + ' has ' + a + ' apples and ' + b + ' oranges for equal bags, with none left over. What is the greatest number of bags?', g, slips(), why()); }
  ], [
    function () { pair(6, 18, 6, 110); return mk(r.pick(['What is the highest common factor of ' + a + ' and ' + b + '?', 'Find the HCF of ' + a + ' and ' + b + '.']), g, slips(), why()); },
    function () { pair(6, 15, 6, 100); var u = r.pick([['ribbons', 'cm'], ['ropes', 'm'], ['planks of wood', 'cm'], ['pipes', 'cm']]); return mk('Two ' + u[0] + ' are ' + a + ' ' + u[1] + ' and ' + b + ' ' + u[1] + ' long. You cut them into equal pieces, with none left. How long can a piece be at most?', g, slips(), why(), {f: function (v) { return v + ' ' + u[1]; }}); },
    function () { pair(10, 30, 6, 180); return mk('A floor is ' + a + '\u00a0cm by ' + b + '\u00a0cm. You cover it with square tiles and cut none. What is the biggest tile?', g, slips(), why(), {f: function (v) { return v + '\u00a0cm'; }}); },
    function () { pair(6, 16, 6, 100); return mk(L.frac(Math.min(a, b), Math.max(a, b)) + ': what is the biggest number you can divide the top and the bottom by?', g, slips(), why()); }
  ], [
    function () { do { g = r.int(3, 12); x = r.int(2, 6); y = r.int(3, 8); c = r.int(4, 10); } while (x >= y || y >= c || gcd(gcd(x, y), c) > 1 || g * c > 110); a = g * x; b = g * y; c = g * c; var ab = gcd(a, b), bc = gcd(b, c), sm = facs(g).filter(function (z) { return z < g; }); return mk('What is the HCF of ' + a + ', ' + b + ' and ' + c + '?', g, [[ab, ab + ' divides into ' + a + ' and ' + b + ', but not into ' + c + '.'], [bc, bc + ' divides into ' + b + ' and ' + c + ', but not into ' + a + '.'], [sm[sm.length - 1], 'It divides into all three, but there is a bigger one.'], [a, a + ' does not divide into all three.'], [2 * g, 2 * g + ' does not divide into all three.']].filter(function (z) { return z[0] < g || a % z[0] || b % z[0] || c % z[0]; }), 'Each number is ' + g + ' times something: ' + g + ' × ' + a / g + ', ' + g + ' × ' + b / g + ' and ' + g + ' × ' + c / g + '.'); },
    function () { var p = r.pick([[2, 3, 5], [2, 3, 7], [2, 5, 7]]), i = r.int(2, 4), j = r.int(1, 3), k = r.int(1, 3); if (i === j) j++; if (k === 1 && r.chance(.5)) k = 2; if (p[1] > 3) k = Math.min(k, 2); var A = Array(i).fill(p[0]).concat(Array(k).fill(p[1])), B = Array(j).fill(p[0]).concat([p[1], p[2]]); g = Math.pow(p[0], Math.min(i, j)) * p[1]; a = prod(A); b = prod(B); return mk('A = ' + idx(A) + ' and B = ' + idx(B) + '. What is the HCF of A and B?', g, [[p[0] * p[1], 'Use the shared powers too. Both have ' + p[0] + (Math.min(i, j) > 1 ? '<sup>' + Math.min(i, j) + '</sup>' : '') + '.'], [Math.pow(p[0], Math.max(i, j)) * p[1], 'Only one of them has that many ' + p[0] + 's. Take the smaller power.'], [g * p[2], 'Only B has a ' + p[2] + '.'], [lcm(a, b), 'That is the LCM. For the HCF, take only what both have.']], 'Take only what both have: ' + idx(pfs(g)) + ' = ' + g + '.'); },
    function () { pair(4, 12, 7, 90); var u = r.pick([['pens', 'pencils', 'packs'], ['red beads', 'blue beads', 'bracelets'], ['girls', 'boys', 'teams'], ['dates', 'figs', 'boxes'], ['rolls', 'cakes', 'plates']]), e = a / g; return mk(a + ' ' + u[0] + ' and ' + b + ' ' + u[1] + ' make the greatest number of equal ' + u[2] + ', with none left over. How many ' + u[0] + ' in each?', e, [[g, 'That is the number of ' + u[2] + '. Now share the ' + u[0] + '.'], [b / g, 'That is how many ' + u[1] + '.'], [a / facs(g).slice(-2)[0], 'You can make more ' + u[2] + ' than that.'], [(a + b) / g, 'That is everything in one. Count only the ' + u[0] + '.']], 'The HCF is ' + g + ', so there are ' + g + ' ' + u[2] + '. ' + a + ' ÷ ' + g + ' = ' + e + '.'); },
    function () { pair(6, 15, 7, 120); if (Math.min(a, b) === g) { a = g * 2; b = g * 5; } var bad = [], t = 0; while (bad.length < 3 && t++ < 200) { var u = r.int(2, 7), v = r.int(2, 8), h = r.pick([g, g / 2, g * 2, g + 1, g - 1, g / 3]); if (h % 1 || h < 2 || u >= v) continue; if (gcd(h * u, h * v) === g || h * v > 150) continue; bad.push([h * u + ' and ' + h * v, 'Their HCF is ' + gcd(h * u, h * v) + ', not ' + g + '.']); } return mk('Which two numbers have a highest common factor of ' + g + '?', Math.min(a, b) + ' and ' + Math.max(a, b), bad.concat([[g + ' and ' + (g + 1), 'Their HCF is 1.'], [2 * g + ' and ' + 4 * g, 'Their HCF is ' + 2 * g + '.'], [2 * g + ' and ' + 6 * g, 'Their HCF is ' + 2 * g + '.']]), why()); }
  ]][l - 1])();
},
lcm: function (r, l) {
  var L = LLG, a, b, c, m, g;
  function pair(lo, hi, mx, share) { do { a = r.int(lo, hi); b = r.int(lo, hi); m = lcm(a, b); g = gcd(a, b); } while (a >= b || m > mx || (share && g === 1) || (m === b && r.chance(.7))); if (r.chance(.4)) { var t = a; a = b; b = t; } }
  function slips() { var hi = Math.max(a, b); return [[a * b, 'That is a common multiple, but there is a smaller one.'], [g, 'That is the highest common factor. A multiple is not smaller than the numbers.'], [2 * m, 'It is in both times tables, but there is a smaller one.'], [hi, hi + ' is not a multiple of ' + Math.min(a, b) + '.'], [a + b, 'That adds. Look for a number in both times tables.'], [m - hi, 'It is a multiple of ' + hi + ', but not of ' + Math.min(a, b) + '.']].filter(function (z) { return z[0] > 0 && !(z[0] < m && z[0] % a === 0 && z[0] % b === 0) && !(z[1].indexOf('not a multiple') > 0 && z[0] % Math.min(a, b) === 0); }); }
  function why() { return m + ' = ' + a + ' × ' + m / a + ' and ' + m + ' = ' + b + ' × ' + m / b + '. No smaller number works.'; }
  return r.pick([[
    function () { pair(2, 12, 60); return mk(r.pick(['What is the lowest common multiple of ' + a + ' and ' + b + '?', 'Find the LCM of ' + a + ' and ' + b + '.', 'What is the first number in both the ' + a + ' and ' + b + ' times tables?']), m, slips(), why()); },
    function () { pair(2, 9, 42); return mk('Multiples of ' + a + ': ' + [1, 2, 3].map(function (z) { return z * a; }).join(', ') + '… Multiples of ' + b + ': ' + [1, 2, 3].map(function (z) { return z * b; }).join(', ') + '… Which number is in both lists first?', m, slips(), why()); },
    function () { pair(2, 10, 60); var u = r.pick(['A red light flashes every ' + a + '\u00a0s and a blue one every ' + b + '\u00a0s', 'One drum beats every ' + a + '\u00a0s and another every ' + b + '\u00a0s', 'One frog jumps every ' + a + '\u00a0s and another every ' + b + '\u00a0s']); return mk(u + '. They start together. How long until they do it together again?', m, slips(), why(), {f: function (v) { return v + '\u00a0s'; }}); }
  ], [
    function () { pair(6, 20, 120, true); return mk(r.pick(['What is the lowest common multiple of ' + a + ' and ' + b + '?', 'Find the LCM of ' + a + ' and ' + b + '.']), m, slips(), why()); },
    function () { pair(4, 15, 90, true); var u = r.pick([['Rolls', 'sausages'], ['Cups', 'plates'], ['Badges', 'ribbons'], ['Pencils', 'rubbers']]), e = m / a; return mk(u[0] + ' come in packs of ' + a + ' and ' + u[1] + ' in packs of ' + b + '. You want the same number of each. What is the fewest of each?', m, slips(), why()); },
    function () { pair(6, 20, 120, true); var P = r.pick(['Bus A leaves every ' + a + ' minutes and bus B every ' + b + ' minutes', 'One boat leaves every ' + a + ' minutes and another every ' + b + ' minutes']); return mk(P + '. Both leave now. How long until they next leave together?', m, slips(), why(), {f: function (v) { return v + '\u00a0min'; }}); },
    function () { pair(4, 15, 90, true); return mk('You want to add two fractions with denominators ' + a + ' and ' + b + '. What is the smallest common denominator?', m, slips(), why()); }
  ], [
    function () { do { a = r.int(3, 8); b = r.int(4, 12); c = r.int(6, 15); m = lcm(lcm(a, b), c); } while (a >= b || b >= c || m > 120 || m === c || m === lcm(b, c) && r.chance(.6)); var p1 = lcm(a, b), p2 = lcm(b, c), p3 = lcm(a, c); return mk('What is the lowest common multiple of ' + a + ', ' + b + ' and ' + c + '?', m, [[p1, p1 + ' works for ' + a + ' and ' + b + ', but not for ' + c + '.'], [p2, p2 + ' works for ' + b + ' and ' + c + ', but not for ' + a + '.'], [p3, p3 + ' works for ' + a + ' and ' + c + ', but not for ' + b + '.'], [2 * m, 'It works for all three, but there is a smaller one.'], [a * b * c, 'It works for all three, but there is a smaller one.']].filter(function (z) { return z[0] >= m || z[0] % a || z[0] % b || z[0] % c; }), m + ' is ' + a + ' × ' + m / a + ', ' + b + ' × ' + m / b + ' and ' + c + ' × ' + m / c + '.'); },
    function () { pair(6, 25, 150, true); var h = r.int(7, 17), s = h * 60 + 5 * r.int(0, 6), e = s + m, u = r.pick(['Tram 1 runs every ' + a + ' minutes and tram 2 every ' + b + ' minutes', 'Ferry A leaves every ' + a + ' minutes and ferry B every ' + b + ' minutes', 'The metro runs every ' + a + ' minutes and the bus every ' + b + ' minutes']); return mk(u + '. Both leave at ' + clock(s) + '. When do they next leave together?', e, [[s + a * b > 1430 ? null : s + a * b, 'They do leave together then, but not for the first time.'], [s + a + b, 'That adds the two times. Find the LCM.'], [s + Math.max(a, b), 'Only one of them leaves then.'], [s + 2 * m > 1430 ? null : s + 2 * m, 'They do leave together then, but not for the first time.'], [s + g, 'That uses the HCF. You need the LCM.']], 'The LCM is ' + m + ', and ' + m + ' minutes after ' + clock(s) + ' is ' + clock(e) + '.', {f: clock, up: 5}); },
    function () { pair(4, 24, 120, true); if (r.chance(.5)) { var t = a; a = b; b = t; } if (Math.max(a, b) === m) { a = 12; b = 18; g = 6; m = 36; } return mk('Two numbers have an HCF of ' + g + ' and an LCM of ' + m + '. One number is ' + a + '. What is the other?', b, [[m / a, 'Check: the HCF of ' + a + ' and ' + m / a + ' must be ' + g + '.'], [m / g, 'That is LCM ÷ HCF. Use the number ' + a + ' too.'], [m - a, 'Subtracting does not help. Think of factors.'], [g * a > m ? g : g * a, 'Check that the LCM with ' + a + ' is ' + m + '.']].filter(function (z) { return gcd(z[0], a) !== g || lcm(z[0], a) !== m; }), 'HCF × LCM = one number × the other: ' + g + ' × ' + m + ' ÷ ' + a + ' = ' + b + '.'); },
    function () { var p = r.pick([[2, 3, 5], [2, 3, 7]]), i = r.int(1, 3), j = r.int(1, 3); if (i === j) j = j % 3 + 1; var three = r.chance(.6), A = Array(i).fill(p[0]).concat([p[1]]), B = Array(j).fill(p[0]).concat(three ? [p[2]] : [p[1], p[1]]); a = prod(A); b = prod(B); m = lcm(a, b); g = gcd(a, b); return mk('A = ' + idx(A) + ' and B = ' + idx(B) + '. What is the LCM of A and B?', m, [[g, 'That is the HCF. The LCM must have every factor of A and of B.'], [a * b, 'That is a common multiple, but there is a smaller one.'], [m / 2, 'Take the bigger power of 2.'], [2 * m, 'That is a common multiple, but there is a smaller one.']], 'Take the bigger power of each prime: ' + idx(pfs(m)) + ' = ' + m + '.'); }
  ]][l - 1])();
},
pf: function (r, l) {
  var L = LLG, n, f, e, a, b, c;
  function comp(g) { var i = r.int(0, g.length - 2), h = g.slice(); h.splice(i, 2, g[i] * g[i + 1]); return h; }
  function big(g) { return g.filter(function (z) { return !isP(z); })[0]; }
  return r.pick([[
    function () {
      do { n = r.int(8, 100); f = pfs(n); } while (f.length < 3 || f.length > 5 || f[f.length - 1] > 13); var h = comp(f), g2 = f.slice(); g2.splice(r.int(0, f.length - 1), 1); var h2 = [1].concat(f);
      return mk(r.pick(['Which one shows ' + n + ' as a product of prime numbers?', 'Write ' + n + ' as a product of primes.']), f.join(' × '), r.shuffle([[h.sort(function (x, y) { return x - y; }).join(' × '), 'This makes ' + n + ', but ' + big(h) + ' is not prime.'], [g2.join(' × '), 'This makes only ' + prod(g2) + '.'], [h2.join(' × '), '1 is not a prime number.'], [split(n) === f.join(' × ') ? '1 × ' + n : split(n), split(n).split(' × ').map(Number).filter(function (z) { return !isP(z); })[0] + ' is not prime.']]), f.join(' × ') + ' = ' + n + ', and every number is prime.');
    },
    function () {
      do { f = [r.pick([2, 3]), r.pick([2, 3, 5]), r.pick([2, 3, 5, 7])]; if (r.chance(.4)) f.push(r.pick([2, 3, 5, 7])); f.sort(); n = prod(f); } while (n > 150); var s = f.reduce(function (t, z) { return t + z; }, 0);
      return mk('The prime factors of a number are ' + f.join(' × ') + '. What is the number?', n, [[s, 'That adds the factors. Multiply them.'], [n / f[0], 'You missed a ' + f[0] + '.'], [n * f[0], 'You used ' + f[0] + ' one time too many.'], [n / f[f.length - 1], 'You missed the ' + f[f.length - 1] + '.']], f.join(' × ') + ' = ' + n + '.');
    },
    function () {
      do { n = r.int(12, 90); f = pfs(n); } while (f.length < 2 || f[0] === f[f.length - 1] || f[f.length - 1] > 13); e = r.pick(f); var cf = r.pick(facs(n).filter(function (z) { return z > 1 && !isP(z); })), np = r.sample([2, 3, 5, 7, 11, 13].filter(function (z) { return n % z; }), 2);
      return mk('Which number is a prime factor of ' + n + '?', e, [[cf, cf + ' is a factor, but it is not prime.'], [np[0], np[0] + ' is prime, but ' + rem(n, np[0])], r.chance(.5) ? [1, '1 is a factor, but it is not prime.'] : [np[1], np[1] + ' is prime, but ' + rem(n, np[1])]], e + ' is prime, and ' + e + ' × ' + n / e + ' = ' + n + '.');
    }
  ], [
    function () {
      do { a = r.int(1, 4); b = r.int(1, 3); c = r.pick([0, 0, 5, 7]); f = Array(a).fill(2).concat(Array(b).fill(3)); if (c) f.push(c); n = prod(f); } while (n > 220 || a + b < 3 || n < 12); function w(i, j) { return idx(Array(i).fill(2).concat(Array(j).fill(3), c ? [c] : [])); } function v(i, j) { return Math.pow(2, i) * Math.pow(3, j) * (c || 1); }
      var o = [[a === b ? null : w(b, a), 'This makes ' + v(b, a) + '. The powers are swapped.'], [w(a + 1, b), 'This makes ' + v(a + 1, b) + '. Count the 2s again.'], [b > 1 ? w(a, b - 1) : w(a, b + 1), 'This makes ' + (b > 1 ? v(a, b - 1) : v(a, b + 1)) + '. Count the 3s again.'], [a > 1 ? w(a - 1, b) : null, 'This makes ' + v(a - 1, b) + '. Count the 2s again.']].map(function (z) { return z[0] ? z : [null]; });
      return mk(r.pick(['Which one is equal to ' + n + '?', 'Write ' + n + ' as a product of primes, using powers.']), idx(f), o, n + ' = ' + f.join(' × ') + ' = ' + LLG.text(idx(f)).replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^4/g, '⁴') + '.');
    },
    function () {
      do { a = r.int(2, 5); b = r.int(1, 2); c = r.pick([0, 5, 7]); var p = r.pick([3, 3, 5]); if (c === p) c = 7; f = Array(a).fill(2).concat(Array(b).fill(p), c ? [c] : []); n = prod(f); } while (n > 400);
      return mk('What number is ' + idx(f) + '?', n, [[2 * a * (b > 1 ? p * b : p) * (c || 1), 'A power is not “times”. 2' + '<sup>' + a + '</sup> means ' + Array(a).fill(2).join(' × ') + '.'], [Math.pow(2, a) + Math.pow(p, b) + c, 'Multiply the parts. Do not add them.'], [n / 2, 'You missed one of the 2s.'], [n * 2, 'You used one 2 too many.']], f.join(' × ') + ' = ' + n + '.');
    },
    function () {
      do { a = r.int(1, 3); b = r.int(0, 2); e = r.pick([3, 5, 7, 11, 13]); f = Array(a).fill(2).concat(Array(b).fill(3)); n = prod(f) * e; } while (n > 260 || a + b < 2 || (b && e === 3) || n < 20);
      return mk(n + ' = ' + idx(f) + ' × □. Which prime number goes in the box?', e, [[n / prod(f.slice(1)), 'You missed one of the 2s.'], [[3, 5, 7, 11, 13].filter(function (z) { return z !== e; })[r.int(0, 3)], 'Check it: the product must be ' + n + '.'], [prod(f), 'That is ' + LLG.text(idx(f)).replace(/\^2/g, '²').replace(/\^3/g, '³') + '. Now divide ' + n + ' by it.'], [e + 2, 'Check it: the product must be ' + n + '.']], idx(f).replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³') + ' = ' + prod(f) + ', and ' + n + ' ÷ ' + prod(f) + ' = ' + e + '.');
    }
  ], [
    function () {
      var x, bad; do { a = r.int(1, 3); b = r.int(1, 2); c = r.pick([5, 7, 11]); f = Array(a).fill(2).concat(Array(b).fill(3), [c]); n = prod(f); x = facs(n).filter(function (z) { return !isP(z) && z > 5 && z < 80 && z !== n; }); bad = range(4, 60).filter(function (z) { return n % z && !isP(z) && pfs(z).every(function (q) { return q <= 11; }); }); } while (!x.length); e = r.pick(x);
      return mk('N = ' + idx(f) + '. Without working out N, which number is a factor of N?', e, r.sample(bad, 3).map(function (z) { var q = pfs(z), miss = q.filter(function (y) { return f.indexOf(y) < 0; })[0]; if (miss) return [z, z + ' = ' + q.join(' × ') + ', but N has no ' + miss + '.']; miss = [2, 3, 5, 7, 11].filter(function (y) { return q.filter(function (t) { return t === y; }).length > f.filter(function (t) { return t === y; }).length; })[0]; return [z, z + ' = ' + q.join(' × ') + ', but N does not have that many ' + miss + 's.']; }), e + ' = ' + pfs(e).join(' × ') + ', and all of these are in N.');
    },
    function () {
      do { a = r.int(1, 4); b = r.int(0, 3); c = r.pick([0, 5, 7]); f = Array(a).fill(2).concat(Array(b).fill(3), c ? [c] : []); n = prod(f); e = (a % 2 ? 2 : 1) * (b % 2 ? 3 : 1) * (c || 1); } while (e === 1 || n > 400 || n < 8 || e === n || a + b < 2);
      return mk(n + ' = ' + idx(f) + '. What is the smallest number you can multiply ' + n + ' by to get a square number?', e, [[n, 'That makes a square, but a smaller number works too.'], [4 * e, 'That makes a square, but a smaller number works too.'], [e % 2 ? 2 * e : e / 2, 'Every prime needs an even power. Check the 2s.'], [e % 3 ? 3 * e : e / 3, 'Every prime needs an even power. Check the 3s.'], [2, 'Every prime needs an even power.']], 'Every prime needs an even power. ' + n + ' × ' + e + ' = ' + n * e + ' = ' + Math.sqrt(n * e) + '².');
    },
    function () {
      do { a = r.int(2, 6); b = r.pick([3, 5, 7, 9, 11, 15]); n = Math.pow(2, a) * b; } while (n > 400); var bs = b === 9 ? '3<sup>2</sup>' : b === 15 ? '3 × 5' : b;
      return mk(n + ' = 2<sup>□</sup> × ' + bs + '. Which power goes in the box?', a, [[Math.pow(2, a), 'That is the value of the power of 2. How many 2s is it?'], [Math.pow(2, a) / 2, 'You halved. Count how many 2s multiply to ' + Math.pow(2, a) + '.'], [a - 1, 'One more 2 is needed: 2 × 2 is already power 2.'], [a + 1, 'That is one 2 too many.']], n + ' ÷ ' + b + ' = ' + Math.pow(2, a) + ' = ' + Array(a).fill(2).join(' × ') + '.');
    },
    function () {
      do { a = r.int(1, 3); b = r.int(1, 2); c = r.pick([0, 5, 7]); f = Array(a).fill(2).concat(Array(b).fill(3), c ? [c] : []); n = prod(f); } while (n > 100); var k = r.pick([6, 10, 15, 4, 12]), kf = pfs(k), h = f.concat(kf).sort(function (x, y) { return x - y; }), ni = idx(f);
      function miss(q) { var t = h.slice(); t.splice(t.indexOf(q), 1); return t; } var kl = kf[kf.length - 1], extra = h.concat([kf[0]]).sort(function (x, y) { return x - y; });
      return mk(n + ' = ' + ni + '. Which one is ' + n * k + ' as a product of primes?', idx(h), [[idx(f) + ' × ' + k, 'This makes ' + n * k + ', but ' + k + ' is not prime. Split it.'], [idx(miss(kl)), 'This makes ' + n * k / kl + '. ' + n * k + ' is ' + n + ' × ' + k + '.'], [idx(extra), 'This makes ' + n * k * kf[0] + '. Count the ' + kf[0] + 's again.'], [idx(miss(kf[0])), 'This makes ' + n * k / kf[0] + '.']], n * k + ' = ' + n + ' × ' + k + ', and ' + k + ' = ' + kf.join(' × ') + '.');
    }
  ]][l - 1])();
}
},
qs: [
{c: 'fm', l: 1, q: 'Which number is a factor of every whole number?', a: '1', w: [['0', 'You cannot divide by 0.'], ['2', '2 is a factor of even numbers only.'], ['10', '10 is a factor only of numbers that end in 0.']], x: '1 × any number gives that number, so 1 always divides in.'},
{c: 'fm', l: 2, q: 'Nia says, “Bigger numbers always have more factors.” Which pair shows that this is false?', a: '12 and 13', w: [['6 and 12', '6 has 4 factors and 12 has 6. This pair fits what Nia says.'], ['5 and 10', '5 has 2 factors and 10 has 4. This pair fits what Nia says.'], ['9 and 18', '9 has 3 factors and 18 has 6. This pair fits what Nia says.']], x: '12 has 6 factors, but 13 has only 2.'},
{c: 'fm', l: 2, q: 'Which sentence about 6 and 24 is true?', a: '24 is a multiple of 6', w: [['24 is a factor of 6', '24 is too big to divide into 6. The words are swapped.'], ['6 is a multiple of 24', 'Multiples of 24 are 24, 48, 72… The words are swapped.'], ['6 and 24 have no common factors', '1, 2, 3 and 6 divide into both.']], x: '6 × 4 = 24, so 24 is a multiple of 6 and 6 is a factor of 24.'},
{c: 'fm', l: 3, q: 'Which numbers have an odd number of factors?', a: 'Square numbers', w: [['Odd numbers', '15 is odd, but it has 4 factors: 1, 3, 5, 15.'], ['Prime numbers', 'A prime always has 2 factors, and 2 is even.'], ['Multiples of 3', '6 has 4 factors: 1, 2, 3, 6.']], x: 'Factors come in pairs, but in a square like 36 the pair 6 × 6 is one factor.'},
{c: 'primes', l: 1, q: 'Why is 1 not a prime number?', a: 'It has only one factor', w: [['It is an odd number', 'Many primes are odd, like 3, 5 and 7.'], ['It is too small', 'Size is not the reason. Count its factors.'], ['It has too many factors', 'The only factor of 1 is 1.']], x: 'A prime has exactly two factors: 1 and itself.'},
{c: 'primes', l: 2, q: 'Sione says, “All prime numbers are odd.” Which number shows that this is false?', a: '2', w: [['9', '9 is not prime: 3 × 3 = 9.'], ['1', '1 is not prime, and it is odd.'], ['4', '4 is even, but it is not prime: 2 × 2 = 4.']], x: '2 is even, and its only factors are 1 and 2.'},
{c: 'primes', l: 3, q: 'Two different primes, both greater than 2, are added. What is always true about the total?', a: 'It is even', w: [['It is prime', 'Try 3 + 5 = 8. That is not prime.'], ['It is odd', 'Both primes are odd, and odd + odd is even.'], ['It is a multiple of 3', 'Try 3 + 5 = 8. That is not a multiple of 3.']], x: 'Every prime greater than 2 is odd, and odd + odd = even.'},
{c: 'primes', l: 3, q: 'p is a prime number. How many factors does p × p have?', a: '3', w: [['2', 'Do not forget p itself: 1, p and p × p.'], ['4', 'p × p uses the same number twice, so count p once.'], ['1', '1 is a factor, but there are more. Try p = 5.']], x: 'The factors are 1, p and p × p. For 25 they are 1, 5, 25.'},
{c: 'hcf', l: 1, q: 'Two numbers have an HCF of 1. What does this mean?', a: 'Only 1 divides into both of them', w: [['Both of them are prime', 'Not always. 8 and 9 have an HCF of 1.'], ['One of them must be 1', 'Not always. 4 and 9 have an HCF of 1.'], ['They have no common factor', '1 is always a common factor.']], x: 'The highest common factor is 1, so nothing bigger is shared.'},
{c: 'hcf', l: 2, q: 'Jonas says the HCF of 8 and 24 is 24. What is wrong?', a: '24 is not a factor of 8', w: [['24 is not a factor of 24', 'It is. Every number is a factor of itself.'], ['Nothing. It is 24', 'A common factor must divide into 8 too.'], ['The HCF is always 1', 'Only when nothing bigger is shared. Here 8 is shared.']], x: 'The HCF is 8, because 8 divides into 8 and into 24.'},
{c: 'hcf', l: 3, q: 'a is a factor of b. What is the HCF of a and b?', a: 'a', w: [['b', 'b is too big to divide into a, unless they are equal.'], ['1', 'Try 4 and 12. The HCF is 4.'], ['a × b', 'That is bigger than both, so it cannot be a factor.']], x: 'a divides into itself and into b, and no factor of a is bigger than a.'},
{c: 'lcm', l: 1, q: 'Why do we not ask for the HIGHEST common multiple?', a: 'Multiples go on for ever', w: [['It is always 100', 'Multiples do not stop at 100.'], ['There are no common multiples', 'There are many. 4 and 6 share 12, 24, 36…'], ['It is the same as the LCM', 'You can always find a bigger one.']], x: 'You can always add the LCM again to get a bigger common multiple.'},
{c: 'lcm', l: 2, q: 'When is the LCM of two numbers equal to their product?', a: 'When their HCF is 1', w: [['Always', 'Try 4 and 6: the product is 24, but the LCM is 12.'], ['When both are even', 'Then 2 is shared, so the LCM is smaller than the product.'], ['When one is a multiple of the other', 'Try 3 and 6: the product is 18, but the LCM is 6.']], x: 'If they share no factor but 1, no smaller common multiple exists.'},
{c: 'lcm', l: 3, q: 'Which problem needs the LCM, not the HCF?', a: 'When will two buses leave together again?', w: [['What is the biggest square tile for a floor?', 'The tile must divide into both sides: HCF.'], ['How do I simplify 24 out of 36?', 'Divide both by the biggest shared factor: HCF.'], ['What is the longest equal piece from two ropes?', 'The piece must divide into both ropes: HCF.']], x: 'The buses meet at a time that is a multiple of both.'},
{c: 'pf', l: 1, q: 'You make a factor tree. When do you stop a branch?', a: 'When you reach a prime number', w: [['When you reach an odd number', '9 is odd, but it still splits into 3 × 3.'], ['When you have two branches', 'Keep going until every end is prime.'], ['When you reach 1', '1 is not used in a factor tree.']], x: 'A prime number cannot be split into smaller factors.'},
{c: 'pf', l: 2, q: 'Mei starts a tree for 60 with 6 × 10. Ravi starts with 4 × 15. What happens at the end?', a: 'They get the same primes', w: [['Mei gets more primes', 'Every number has only one set of prime factors.'], ['Ravi gets bigger primes', 'Both trees end with 2, 2, 3 and 5.'], ['Only one of them can finish', 'You can start with any factor pair.']], x: 'Both trees end with 2 × 2 × 3 × 5.'},
{c: 'pf', l: 3, q: 'N = 2 × 3 × 5 × 7. What is the remainder when N + 1 is divided by 5?', a: '1', w: [['0', 'N is a multiple of 5, so N + 1 is one more.'], ['2', '2 is a factor of N. It is not the remainder.'], ['4', 'That would be the remainder for N ' + M + ' 1.']], x: 'N divides by 5 exactly, so N + 1 leaves 1.'}
],
words: [
{t: 'factor', d: 'A whole number that divides into another with nothing left over: 4 for 12.', no: ['divide', 'times', 'multiple', 'goes into']},
{t: 'multiple', d: 'A number in the times table of another: 15 for 5.', no: ['times', 'table', 'factor', 'multiply']},
{t: 'prime number', d: 'A number with exactly two factors, like 7.', no: ['factor', 'two', 'itself', 'one']},
{t: 'composite number', d: 'A number with more than two factors, like 12.', no: ['prime', 'factor', 'more', 'two']},
{t: 'common factor', d: 'It divides into both numbers: 3 for 12 and 15.', no: ['both', 'divide', 'share', 'same']},
{t: 'highest common factor', d: 'The biggest number that divides into both: 6 for 12 and 18.', no: ['biggest', 'HCF', 'divide', 'both']},
{t: 'common multiple', d: 'A number in both times tables: 24 for 4 and 6.', no: ['both', 'times table', 'share', 'same']},
{t: 'lowest common multiple', d: 'The first number in both times tables: 12 for 4 and 6.', no: ['first', 'smallest', 'LCM', 'both']},
{t: 'prime factor', d: 'It divides into a number and cannot be split again: 2, 3 and 5 for 30.', no: ['tree', 'divide', 'split', 'number']},
{t: 'factor tree', d: 'A picture that splits a number into branches until all the ends are prime.', no: ['branch', 'leaf', 'split', 'prime']},
{t: 'product', d: 'The answer when you multiply.', no: ['multiply', 'times', 'answer', 'shop']},
{t: 'remainder', d: 'What is left over when you divide.', no: ['left', 'over', 'divide', 'extra']},
{t: 'square number', d: 'A number times itself: 1, 4, 9, 16…', no: ['itself', 'times', 'shape', 'four']},
{t: 'even number', d: 'It is in the two times table and ends in 0, 2, 4, 6 or 8.', no: ['odd', 'two', 'half', 'pair']},
{t: 'odd number', d: 'It ends in 1, 3, 5, 7 or 9.', no: ['even', 'two', 'strange', 'half']},
{t: 'digit', d: 'One of the ten symbols 0 to 9. The number 472 has three.', no: ['number', 'finger', 'symbol', 'figure']},
{t: 'factor pair', d: 'Two numbers that multiply to make a number: 3 and 8 for 24.', no: ['two', 'multiply', 'together', 'times']},
{t: 'index form', d: 'A short way to write repeated multiplying with powers: 2³ × 5.', no: ['power', 'small', 'short', 'repeat']}
]}));
})();
