/* Treasure Dig: coordinates and vectors. The clues are true and leave exactly one point of the grid (checked by trying all 143).
   The digger always walks along first, then up or down, so a swapped pair (y, x) is seen going to the wrong place. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, X = L.v('x'), Y = L.v('y'), INK = '#1F2A2E', ROUNDS = 8, GX = 6, GY = 5, CC = ['#C81E6A', '#14649E', '#B4500A'], SQ = '<sup>2</sup>';
function N(k) { return L.num(k); }
function pt(p) { return '(' + N(p[0]) + ', ' + N(p[1]) + ')'; }
function vec(v) { return '<span class="td-v"><i>' + N(v[0]) + '</i><i>' + N(v[1]) + '</i></span>'; }
function br(k) { return k < 0 ? '(' + N(k) + ')' : '' + k; }
function st(k) { return k + (k === 1 ? ' step' : ' steps'); }
function way(dx, dy) { var a = dx ? st(Math.abs(dx)) + ' ' + (dx > 0 ? 'right' : 'left') : '', b = dy ? st(Math.abs(dy)) + ' ' + (dy > 0 ? 'up' : 'down') : ''; return a && b ? a + ' and ' + b : a || b; }
function inside(p) { return Math.abs(p[0]) <= GX && Math.abs(p[1]) <= GY; }
function solve(cl) { for (var o = [], x = -GX; x <= GX; x++) for (var y = -GY; y <= GY; y++) if (cl.every(function (c) { return c.f(x, y); })) o.push([x, y]); return o; }

/* ── clues: h the words, f the test, no(x, y) what is wrong at that point, art what to draw (see `paint`) ── */
var C = {
  at: function (T) { return {h: 'The chest is at <b>' + pt(T) + '</b>.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: ['walk', [0, 0], T], no: function (x, y) {
    if (x === T[1] && y === T[0]) return 'You dug at ' + pt([x, y]) + '. The clue says ' + pt(T) + '. The first number goes along, the second goes up or down.';
    if (x === -T[0] && x || y === -T[1] && y) return 'You dug at ' + pt([x, y]) + '. Minus goes left for ' + X + ' and down for ' + Y + '.';
    return 'You dug at ' + pt([x, y]) + '. Start at 0. Go along to ' + N(T[0]) + ' first, then up or down to ' + N(T[1]) + '.'; }}; },
  line: function (m, c) { return {h: 'It is on the line <b>' + Y + ' = ' + L.lin(m, c) + '</b>.', f: function (x, y) { return y === m * x + c; }, art: ['line', -m, 1, c], no: function (x, y) { return m ? 'Your ' + X + ' is ' + N(x) + ', so ' + Y + ' should be ' + (m === 1 ? N(x) : m === -1 ? M + br(x) : N(m) + ' × ' + br(x)) + (c ? (c < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(c) : '') + ' = ' + N(m * x + c) + '. You dug at ' + Y + ' = ' + N(y) + '.' : 'Every point on this line has ' + Y + ' = ' + N(c) + '. It lies flat. You dug at ' + Y + ' = ' + N(y) + '.'; }}; },
  vert: function (k) { return {h: 'It is on the line <b>' + X + ' = ' + N(k) + '</b>.', f: function (x) { return x === k; }, art: ['line', 1, 0, k], no: function (x) { return 'Every point on this line has ' + X + ' = ' + N(k) + '. It stands upright. You dug at ' + X + ' = ' + N(x) + '.'; }}; },
  sum: function (k) { return {h: '<b>' + X + ' + ' + Y + ' = ' + N(k) + '</b>', f: function (x, y) { return x + y === k; }, art: ['line', 1, 1, k], no: function (x, y) { return 'Here ' + X + ' + ' + Y + ' is ' + N(x) + ' + ' + br(y) + ' = ' + N(x + y) + ', not ' + N(k) + '.'; }}; },
  more: function (d) { return {h: '<b>' + X + '</b> is <b>' + Math.abs(d) + ' ' + (d > 0 ? 'more' : 'less') + '</b> than <b>' + Y + '</b>.', f: function (x, y) { return x - y === d; }, art: ['line', 1, -1, d], no: function (x, y) { return 'Here ' + Y + ' is ' + N(y) + ', so ' + X + ' should be ' + N(y + d) + '. You dug at ' + X + ' = ' + N(x) + '.'; }}; },
  ymore: function (d) { return {h: '<b>' + Y + '</b> is <b>' + Math.abs(d) + ' ' + (d > 0 ? 'more' : 'less') + '</b> than <b>' + X + '</b>.', f: function (x, y) { return y - x === d; }, art: ['line', -1, 1, d], no: function (x, y) { return 'Here ' + X + ' is ' + N(x) + ', so ' + Y + ' should be ' + N(x + d) + '. You dug at ' + Y + ' = ' + N(y) + '.'; }}; },
  is: function (ax, k) { return {h: 'The <b>' + (ax ? Y : X) + '</b> number is <b>' + N(k) + '</b>.', f: function (x, y) { return (ax ? y : x) === k; }, art: ['line', ax ? 0 : 1, ax ? 1 : 0, k], no: function (x, y) { return 'You dug at ' + pt([x, y]) + '. ' + (ax ? 'The second number is ' + Y : 'The first number is ' + X) + ': it must be ' + N(k) + '.'; }}; },
  half: function (ax, gt, k) { var v = ax ? Y : X; return {h: '<b>' + v + ' ' + (gt ? '&gt;' : '&lt;') + ' ' + N(k) + '</b>', f: function (x, y) { var a = ax ? y : x; return gt ? a > k : a < k; }, art: ['half', ax, gt, k], no: function (x, y) { var a = ax ? y : x; return 'You dug at ' + v + ' = ' + N(a) + '. ' + (a === k ? N(a) + ' is not ' + (gt ? 'greater' : 'less') + ' than ' + N(k) + '. The edge does not count.' : N(a) + ' is ' + (gt ? 'less' : 'greater') + ' than ' + N(k) + '. Look on the other side of the line.'); }}; },
  move: function (m, v, w) { var a = m.at, T = [a[0] + v[0] + (w ? w[0] : 0), a[1] + v[1] + (w ? w[1] : 0)]; return {h: 'From the ' + m.n + ', move ' + vec(v) + (w ? ', then ' + vec(w) : '') + '.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: w ? ['two', a, [a[0] + v[0], a[1] + v[1]], T] : ['walk', a, T], no: function (x, y) {
    var d = [x - a[0], y - a[1]]; if (!w && d[0] === v[1] && d[1] === v[0]) return 'You went ' + way(d[0], d[1]) + '. The top number is along, the bottom number is up or down.';
    if (w && d[0] === v[0] && d[1] === v[1]) return 'That is the end of the first move. Now add the second move.';
    return 'The move is ' + way(T[0] - a[0], T[1] - a[1]) + ' from the ' + m.n + '. You went ' + (way(d[0], d[1]) || 'nowhere') + '.'; }}; },
  from: function (m, dx, dy) { var T = [m.at[0] + dx, m.at[1] + dy]; return {h: 'It is <b>' + way(dx, dy) + '</b> from the ' + m.n + '.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: ['walk', m.at, T], no: function (x, y) { return 'You went ' + (way(x - m.at[0], y - m.at[1]) || 'nowhere') + ' from the ' + m.n + '. The clue says ' + way(dx, dy) + '.'; }}; },
  mid: function (a, b) { var T = [(a.at[0] + b.at[0]) / 2, (a.at[1] + b.at[1]) / 2]; return {h: 'It is <b>halfway</b> between the ' + a.n + ' and the ' + b.n + '.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: ['mid', a.at, b.at, T], no: function (x, y) { return x !== T[0] ? 'Halfway between ' + N(a.at[0]) + ' and ' + N(b.at[0]) + ' along is ' + N(T[0]) + '. You dug at ' + X + ' = ' + N(x) + '.' : 'Halfway between ' + N(a.at[1]) + ' and ' + N(b.at[1]) + ' up is ' + N(T[1]) + '. You dug at ' + Y + ' = ' + N(y) + '.'; }}; },
  end: function (a, m) { var T = [2 * m.at[0] - a.at[0], 2 * m.at[1] - a.at[1]]; return {h: 'The ' + m.n + ' is <b>halfway</b> between the ' + a.n + ' and the chest.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: ['mid', a.at, T, m.at], no: function (x, y) { return 2 * x === a.at[0] + m.at[0] && 2 * y === a.at[1] + m.at[1] ? 'That is halfway to the ' + m.n + '. The ' + m.n + ' itself is the middle, so go past it.' : 'From the ' + a.n + ' to the ' + m.n + ' is ' + way(m.at[0] - a.at[0], m.at[1] - a.at[1]) + '. Do the same move again from the ' + m.n + '.'; }}; },
  para: function (a, b, c) { var T = [a.at[0] + c.at[0] - b.at[0], a.at[1] + c.at[1] - b.at[1]], d = way(c.at[0] - b.at[0], c.at[1] - b.at[1]); return {h: 'The chest is <b>D</b>. The shape <b>ABCD</b> is a parallelogram.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: ['para', a.at, b.at, c.at, T], no: function () { return 'Opposite sides are the same move. B to C is ' + d + ', so A to D must be ' + d + ' too.'; }}; },
  flip: function (m, ax, k) { var T = ax === 2 ? [m.at[1], m.at[0]] : ax ? [m.at[0], 2 * k - m.at[1]] : [2 * k - m.at[0], m.at[1]], nm = ax === 2 ? Y + ' = ' + X : k ? (ax ? Y : X) + ' = ' + N(k) : (ax ? X : Y) + '-axis', d = Math.abs(ax ? m.at[1] - k : m.at[0] - k); return {h: 'It is the <b>reflection</b> of the ' + m.n + ' in ' + (ax === 2 || k ? 'the line ' : 'the ') + '<b>' + nm + '</b>.', f: function (x, y) { return x === T[0] && y === T[1]; }, art: ['flip', m.at, T, ax, k], no: function (x, y) {
    if (ax === 2) return 'A mirror along ' + Y + ' = ' + X + ' swaps the two numbers. The ' + m.n + ' is at ' + pt(m.at) + '.';
    if (ax ? y === m.at[1] : x === m.at[0]) return 'This mirror line ' + (ax ? 'lies flat, so go straight up or down from the ' : 'stands upright, so go straight left or right from the ') + m.n + '.';
    return 'The ' + m.n + ' is ' + st(d) + ' from the mirror line. The chest is ' + st(d) + ' on the other side, straight across.'; }}; },
  dist: function (m) { return {h: 'It is <b>5 units</b> from the ' + m.n + ', in a straight line.', f: function (x, y) { x -= m.at[0]; y -= m.at[1]; return x * x + y * y === 25; }, art: ['ring', m.at], no: function (x, y) { var a = Math.abs(x - m.at[0]), b = Math.abs(y - m.at[1]); return 'From the ' + m.n + ' that is ' + a + ' along and ' + b + ' up or down. ' + a + SQ + ' + ' + b + SQ + ' = ' + (a * a + b * b) + ', but 5' + SQ + ' = 25.'; }}; }
};

/* ── rounds ── */
var NAMES = {palm: 'palm tree', rock: 'rock', boat: 'boat', idol: 'statue', tent: 'tent', crab: 'crab'};
function make(r, lv, n) {
  var T, k, i, a, b, c, v, w, cl, used = {};
  function any(x0, x1, y0, y1) { return [r.int(x0, x1), r.int(y0, y1)]; }
  function four() { do T = any(-5, 5, -5, 5); while (!T[0] || !T[1] || Math.abs(T[0]) === Math.abs(T[1]) || T[0] > 0 && T[1] > 0); return T; }
  function mk(i, at, l) { return {i: i, n: l ? 'point ' + l : NAMES[i], at: at, l: l}; }
  function icon() { var z; do z = r.pick(Object.keys(NAMES)); while (used[z]); used[z] = 1; return z; }
  function near(p, lo, hi) { for (var q, j = 0; j < 200; j++) { q = any(-GX, GX, -GY, GY); v = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); if (v >= lo && v <= hi) return q; } return null; }
  function dig(T, clues, marks, o) { return Object.assign({t: 'dig', T: T, clues: clues, marks: marks || [], from: [0, 0]}, o || {}); }
  function pool(T, m) { var o = [C.sum(T[0] + T[1]), C.line(1, T[1] - T[0]), C.line(2, T[1] - 2 * T[0]), C.line(-1, T[1] + T[0])]; [0, 1].forEach(function (ax) { var d = r.int(1, 2); o.push(C.half(ax, true, T[ax] - d), C.half(ax, false, T[ax] + d)); }); if (m) o.push(C.dist(m)); return o.filter(function (c) { return c.art[0] === 'half' ? Math.abs(c.art[3]) <= 3 : c.art[0] !== 'line' || Math.abs(c.art[3]) <= 7; }); }
  /* clues that must be combined: together one point, and no clue may be left out */
  function combo(size, must) {
    for (var j = 0; j < 4000; j++) {
      T = any(-5, 5, -4, 4); var m = null; if (must === 'dist') { v = r.pick([[3, 4], [4, 3], [-3, 4], [-4, 3], [3, -4], [4, -3], [-3, -4], [-4, -3]]); a = [T[0] - v[0], T[1] - v[1]]; if (!inside(a)) continue; m = mk(r.pick(Object.keys(NAMES)), a); }
      var p = pool(T, m), s = r.sample(p.filter(function (c) { return c.art[0] !== 'ring'; }), size - (m ? 1 : 0)); if (m) s.unshift(p[p.length - 1]);
      if (must === 'half' && s.filter(function (c) { return c.art[0] === 'half'; }).length !== 2) continue; if (must === 'lines' && s.some(function (c) { return c.art[0] !== 'line'; })) continue; if (must === 'dist' && s.some(function (c) { return c.art[0] === 'line'; }) !== (size > 2 && j % 2 === 0) && size > 2) continue;
      if (solve(s).length !== 1) continue; if (s.some(function (c) { return solve(s.filter(function (d) { return d !== c; })).length < 2; })) continue;
      return dig(T, s, m ? [m] : [], {from: m ? m.at : [0, 0], skill: must});
    }
    return dig([2, 1], [C.vert(2), C.line(0, 1)]);
  }
  function wr(T, o) { return Object.assign({t: 'write', T: T, marks: [], from: [0, 0], clues: []}, o || {}); }
  if (lv === 'bronze') switch (n) {
    case 0: T = [r.int(3, 5), r.int(1, 2)]; return dig(T, [C.at(T)], [], {guide: 1, skill: 'read'});
    case 1: do T = any(1, 5, 1, 5); while (T[0] === T[1]); return wr(T, {skill: 'write'});
    case 2: T = [r.int(1, 2), r.int(3, 5)]; return dig(T, [C.at(T)], [], {skill: 'read'});
    case 3: T = four(); return dig(T, [C.at(T)], [], {skill: 'four quadrants'});
    case 4: T = four(); return wr(T, {skill: 'four quadrants'});
    case 5: k = r.int(2, 5) * (r.chance(.5) ? 1 : -1); T = r.chance(.5) ? [0, k] : [k, 0]; return dig(T, [C.at(T)], [], {skill: 'on an axis'});
    case 6: a = mk(icon(), any(-3, 3, -3, 3)); b = mk(icon(), near(a.at, 4, 7)); do { v = r.chance(.5) ? [r.int(2, 5) * (r.chance(.5) ? 1 : -1), 0] : [0, r.int(2, 5) * (r.chance(.5) ? 1 : -1)]; T = [a.at[0] + v[0], a.at[1] + v[1]]; } while (!inside(T) || T[0] === b.at[0] && T[1] === b.at[1]); return dig(T, [C.from(a, v[0], v[1])], [a, b], {from: a.at, skill: 'steps from a place'});
    default: do { T = any(-4, 4, -4, 4); k = T[1] - T[0]; } while (Math.abs(k) < 2 || Math.abs(k) > 5 || !T[0] || !T[1]); return r.chance(.5) ? dig(T, [C.is(0, T[0]), C.ymore(k)], [], {skill: 'two clues'}) : dig(T, [C.is(1, T[1]), C.more(-k)], [], {skill: 'two clues'});
  }
  function mv() { do { a = any(-GX, GX, -GY, GY); T = any(-5, 5, -4, 4); v = [T[0] - a[0], T[1] - a[1]]; } while (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || Math.abs(v[0]) > 7 || Math.abs(v[1]) > 6); return mk(icon(), a); }
  if (lv === 'silver') switch (n) {
    case 0: a = mv(); return dig(T, [C.move(a, v)], [a], {from: a.at, skill: 'vectors'});
    case 1: a = mv(); return wr(T, {vec: v, from: a.at, marks: [a], skill: 'vectors'});
    case 2: case 7: do { T = any(-3, 3, -2, 2); v = any(-3, 3, -3, 3); a = [T[0] - v[0], T[1] - v[1]]; b = [T[0] + v[0], T[1] + v[1]]; } while (!v[0] || !v[1] || !inside(a) || !inside(b) || n === 7 && !(T[0] || T[1])); a = mk(icon(), a); if (n === 2) { b = mk(icon(), b); return dig(T, [C.mid(a, b)], [a, b], {from: a.at, skill: 'midpoints'}); } c = mk(icon(), T); return dig(b, [C.end(a, c)], [a, c], {from: a.at, skill: 'midpoints'});
    case 3: T = any(-5, 5, -4, 4); return r.chance(.5) ? dig(T, r.shuffle([C.vert(T[0]), C.line(0, T[1])]), [], {skill: 'lines'}) : dig(T, r.shuffle([C.line(0, T[1]), C.sum(T[0] + T[1])]), [], {skill: 'lines'});
    case 4: do { a = any(-5, 5, -4, 4); v = any(-3, 3, 2, 4); w = any(3, 6, -2, 2); if (r.chance(.5)) w = [-w[0], w[1]]; b = [a[0] + v[0], a[1] + v[1]]; c = [b[0] + w[0], b[1] + w[1]]; T = [a[0] + w[0], a[1] + w[1]]; } while (!inside(b) || !inside(c) || !inside(T) || !w[1] && !v[0] || Math.abs(v[0] * w[1] - v[1] * w[0]) < 7); a = mk('stone', a, 'A'); b = mk('stone', b, 'B'); c = mk('stone', c, 'C'); return dig(T, [C.para(a, b, c)], [a, b, c], {from: a.at, sides: 1, skill: 'completing shapes'});
    case 5: do { a = any(-5, 5, -4, 4); v = any(-5, 5, -4, 4); w = any(-5, 5, -4, 4); b = [a[0] + v[0], a[1] + v[1]]; T = [b[0] + w[0], b[1] + w[1]]; } while (!inside(b) || !inside(T) || !v[0] || !v[1] || !w[0] || !w[1] || v[0] * w[0] > 0 && v[1] * w[1] > 0 || T[0] === a[0] && T[1] === a[1]); a = mk(icon(), a); return dig(T, [C.move(a, v, w)], [a], {from: a.at, skill: 'adding vectors'});
    default: do { k = r.pick([2, 2, 1, -1]); b = r.int(-3, 3); T = any(-3, 4, -5, 5); } while (!b || T[1] !== k * T[0] + b || !T[0]); return dig(T, [C.line(k, b), r.chance(.6) ? C.vert(T[0]) : C.line(0, T[1])], [], {skill: 'lines'});
  }
  switch (n) {
    case 0: return combo(2, 'lines');
    case 1: return combo(3, 'half');
    case 2: k = r.int(-2, 2); i = r.int(0, 1); do { a = any(-GX, GX, -GY, GY); T = i ? [a[0], 2 * k - a[1]] : [2 * k - a[0], a[1]]; } while (!inside(T) || Math.abs(a[i] - k) < 2 || !a[0] || !a[1]); a = mk(icon(), a); return dig(T, [C.flip(a, i, k)], [a], {from: a.at, skill: 'reflection'});
    case 3: return combo(3, 'dist');
    case 4: do { v = r.pick([[2, -1], [2, 1], [1, -1]]); T = any(-3, 4, -4, 4); a = T[1] - v[0] * T[0]; b = T[1] - v[1] * T[0]; } while (Math.abs(a) > 5 || Math.abs(b) > 6 || !a || !T[0]); cl = [C.line(v[0], a), v[1] === -1 ? C.sum(b) : C.line(v[1], b)]; return dig(T, cl, [], {skill: 'two lines'});
    case 5: do { a = any(-5, 5, -5, 5); T = [a[1], a[0]]; } while (!a[0] || !a[1] || Math.abs(a[0] - a[1]) < 2); a = mk(icon(), a); return dig(T, [C.flip(a, 2, 0)], [a], {from: a.at, skill: 'reflection'});
    case 6: return combo(3, 'dist');
    default: return combo(3, 'half');
  }
}

/* ── pictures ── */
var ICON = {
  palm: '<path d="M-3 20q5-20-1-34l6-2q7 18 3 36z" fill="#D9A066"/><path d="M1-14q-20-8-24 6 10-6 22-3zM1-14q20-8 24 6-10-6-22-3zM1-14q-12-16-22-8 12-1 20 10zM1-14q12-16 22-8-12-1-20 10z" fill="#5CB874"/><circle cx="-2" cy="-10" r="4" fill="#8A5A2E"/><circle cx="5" cy="-9" r="4" fill="#8A5A2E"/>',
  rock: '<path d="M-22 16q-4-18 8-26 10-10 22 0 16 6 14 26z" fill="#AEB9C4"/><path d="M-10-2l8 6M8-8l4 9" fill="none" stroke-width="2.4"/>',
  boat: '<path d="M-23 4H23q-3 16-14 16H-12Q-21 18-23 4z" fill="#E58478"/><path d="M0 4V-24" fill="none"/><path d="M3-23q18 8 17 22H3zM-3-18q-13 6-14 17h14z" fill="#fff"/>',
  idol: '<path d="M-15 20v-32q0-10 15-10t15 10v32z" fill="#C9B79A"/><path d="M-10-8h7M3-8h7M0-6l-3 11h6M-6 12H6" fill="none" stroke-width="3"/>',
  tent: '<path d="M0-20L25 18h-50z" fill="#F6AC80"/><path d="M0-6l9 24H-9z" fill="#7A4A17"/><path d="M0-20v-6" fill="none"/>',
  crab: '<path d="M-14 8l-9 7M14 8l9 7M-12 12l-6 8M12 12l6 8M-13-2q-10-2-9-11M13-2q10-2 9-11" fill="none"/><ellipse cy="5" rx="17" ry="12" fill="#EE7F6B"/><circle cx="-24" cy="-14" r="5.5" fill="#EE7F6B"/><circle cx="24" cy="-14" r="5.5" fill="#EE7F6B"/><path d="M-5-6v-6M5-6v-6" fill="none"/><circle cx="-5" cy="-13" r="3" fill="#fff"/><circle cx="5" cy="-13" r="3" fill="#fff"/>',
  stone: '<circle r="15" fill="#fff"/>'
};
function gi(s, w) { return '<g stroke="' + INK + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round">' + s + '</g>'; }
function chest(c, open) { return gi((open ? '<path d="M-20-10l4-20q18-9 32 0l4 20z" fill="' + c + '"/><path d="M-19-9h38v-3q-8-8-19-8t-19 8z" fill="#FBE27D"/><circle cx="-8" cy="-14" r="5" fill="#FBD34D"/><circle cx="3" cy="-17" r="5" fill="#FBD34D"/><circle cx="11" cy="-13" r="5" fill="#F0719F"/>' : '<path d="M-20-8q0-15 20-15t20 15z" fill="' + c + '"/>') + '<path d="M-20-9h40v23h-40z" fill="' + c + '"/><path d="M-20 1h40M-12-8v22M12-8v22" fill="none" stroke-width="2.4"/><path d="M-5-5h10v10h-10z" fill="#FFF6D2"/>'); }
var METAL = ['#F2C744', '#C3CFDA', '#D9995E', '#B9B09F'];
var LAND = 'M-300-120C-318-206-232-262-120-252-40-262 60-268 150-256 262-262 326-190 306-100 322-20 318 60 308 130 312 226 220 270 110 258 10 270-100 272-190 258-290 256-320 180-306 90-318 20-312-50-300-120z';
function bush(x, y, r, c) { return '<path d="M' + (x - r) + ' ' + (y + r * .5) + 'q' + -r * .4 + ' ' + -r * .8 + ' ' + r * .5 + ' ' + -r * .9 + 'q' + r * .5 + ' ' + -r * .9 + ' ' + r + ' 0q' + r * .9 + ' ' + r * .1 + ' ' + r * .5 + ' ' + r * .9 + 'z" fill="' + c + '"/>'; }
function island() {
  var s = '<path d="' + LAND + '" fill="#9FE0E6" stroke="#9FE0E6" stroke-width="58" stroke-linejoin="round"/><path d="' + LAND + '" fill="none" stroke="#fff" stroke-width="22" opacity=".7"/><path d="' + LAND + '" fill="#F8E2A6" stroke="' + INK + '" stroke-width="4.5"/><clipPath id="tdc"><path d="' + LAND + '"/></clipPath><g clip-path="url(#tdc)">';
  s += '<path d="M-400-300H4q-12 60 2 130t-6 172q-90 12-180-2t-220 4z" fill="#A8DB9B"/><path d="M4-300h400V-4q-80 12-190 2T-2 2q10-100 0-160t6-142z" fill="#F7BE9C"/><path d="M-2 0q100 10 200-2t210 4v300H6q-14-80-4-150t-4-152z" fill="#D9C6F0"/>';
  s += '<path d="M-262 150q-10-60 60-72 80-10 96 40 14 60-60 84-84 14-96-52z" fill="#8FD6E4" stroke="#fff" stroke-width="7"/><path d="M-222 128q8-7 16 0t16 0M-180 168q8-7 16 0t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
  s += '<g opacity=".62" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + bush(-262, -190, 34, '#6CBF7C') + bush(-196, -214, 30, '#84CC8C') + bush(-118, -196, 32, '#6CBF7C') + bush(-256, -96, 32, '#84CC8C') + bush(-180, -120, 36, '#6CBF7C') + bush(-86, -84, 28, '#84CC8C') + bush(-226, -30, 30, '#6CBF7C') + bush(-60, -230, 26, '#84CC8C') + bush(-130, -34, 26, '#6CBF7C') +
    '<path d="M52-34q40-50 62-138l16-14q30-8 62 0l16 14q24 90 66 138z" fill="#D98A66"/><path d="M114-172q8 26 22 6t24 14 22-8 26-12l-16-14q-32-8-62 0z" fill="#F0523D"/><path d="M96-110l-14 40M224-106l18 42M160-120v44" fill="none"/>' +
    '<path d="M62 214v-92h22v92zM112 214v-66h22v66zM212 214v-104h22v104zM54 122h38v-13H54zM204 110h38V97h-38zM48 214h208v16H40z" fill="#B7A0DB"/><path d="M160 214l6-22 30 6 4 16z" fill="#B7A0DB"/><path d="M150 60l26-26 26 26z" fill="#B7A0DB"/>' +
    '<path d="M-60 214l10-60" fill="none"/><path d="M-98 156q44-46 92 10-14-4-22 4-10-10-24-4-10-10-22-4-10-8-24-6z" fill="#F5859F"/><path d="M-36 50l5 11 12 1-9 8 3 12-11-7-10 7 3-12-10-8 13-1z" fill="#F6AC80"/></g>';
  return s + '</g>';
}
function wave(x, y) { return 'M' + x + ' ' + y + 'q9-9 18 0t18 0 18 0'; }

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, S = wide ? 42 : 31, cx = wide ? 400 : 210, cy = wide ? 239 : 188, k = S / 44, n = 0, bad = [], seen = {}, e, m = null, busy = true, miss = 0, help = 0, shown = [], holes = [], val = [0, 0], foot = [], got = [], me = [0, 0], up = null, hold = null, guide = 0;
  function sx(x) { return cx + x * S; } function sy(y) { return cy - y * S; }
  var s = '<rect x="-600" y="-600" width="2400" height="1900" fill="#6FBFDD"/><path d="' + [[-90, 60], [-70, 300], [-60, 520], [60, 575], [250, 588], [470, 580], [650, 560], [-300, 160], [-320, 420], [1290, 90], [1330, 330], [1270, 520], [-200, 610], [900, 640]].map(function (p) { return wave(p[0], p[1]); }).join('') + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>', i;
  if (wide) s += '<g transform="translate(985 505)"><ellipse cy="12" rx="128" ry="15" fill="#3E8FB0" opacity=".45"/>' + gi('<path d="M-6-14V-122M58-14v-84" fill="none" stroke-width="7"/><path d="M-6-122l30 8-30 9z" fill="#F0523D"/><path d="M-60-96q54 12 108 0 14 28 0 56-54 12-108 0 12-28 0-56z" fill="#FFF6D2"/><path d="M34-84q26 6 52 0 8 20 0 40-26 6-52 0" fill="#FDEAF3"/><path d="M-106-26h204l18-14q-4 48-36 54H-78q-26-8-28-40z" fill="#D98A5C"/><path d="M-100-8H104M-84 6H88" fill="none" stroke-width="2.6"/><circle cx="-54" cy="-9" r="7" fill="#FBE27D"/><circle cx="-14" cy="-9" r="7" fill="#FBE27D"/><circle cx="26" cy="-9" r="7" fill="#FBE27D"/><circle cx="66" cy="-9" r="7" fill="#FBE27D"/>', 4) + '<g transform="translate(-28 -90) scale(.42)">' + g.creature('sail', {tone: 'teal', body: 'box', top: 'horns', eyes: 1, mood: 'glad'}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g><path d="' + wave(-120, 24) + wave(40, 30) + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>';
  s += '<g transform="translate(' + cx + ' ' + cy + ') scale(' + k + ')">' + island() + '<g class="smoke" fill="#fff" stroke="' + INK + '" stroke-width="3"></g></g><g stroke="#fff" stroke-width="' + (wide ? 2.2 : 1.6) + '" opacity=".75">';
  for (i = -GX; i <= GX; i++) s += '<path d="M' + sx(i) + ' ' + sy(GY) + 'V' + sy(-GY) + '"/>'; for (i = -GY; i <= GY; i++) s += '<path d="M' + sx(-GX) + ' ' + sy(i) + 'H' + sx(GX) + '"/>';
  s += '</g><g stroke="' + INK + '" stroke-width="' + (wide ? 4 : 3) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M' + (sx(-GX) - 14) + ' ' + cy + 'H' + (sx(GX) + (wide ? 24 : 15)) + 'l-9-7m9 7l-9 7M' + cx + ' ' + (sy(-GY) + 14) + 'V' + (sy(GY) - (wide ? 20 : 15)) + 'l-7 9m7-9l7 9"/></g>';
  s += '<g font-size="' + (wide ? 19 : 15) + '" font-weight="700" fill="' + INK + '" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke" text-anchor="middle">';
  for (i = -GX; i <= GX; i++) if (i) s += '<text x="' + (sx(i) - (i < 0 ? 4 : 0)) + '" y="' + (cy + (wide ? 21 : 16)) + '">' + N(i) + '</text>'; for (i = -GY; i <= GY; i++) if (i) s += '<text x="' + (cx - (wide ? 8 : 6)) + '" y="' + (sy(i) + 6) + '" text-anchor="end">' + N(i) + '</text>';
  s += '<text x="' + (cx - 9) + '" y="' + (cy + (wide ? 21 : 16)) + '">0</text><g font-size="' + (wide ? 26 : 19) + '" font-style="italic" style="font-family:Fraunces,serif"><text x="' + (sx(GX) + (wide ? 22 : 9)) + '" y="' + (cy - 13) + '">x</text><text x="' + (cx + (wide ? 20 : 15)) + '" y="' + (sy(GY) - (wide ? 8 : 5)) + '">y</text></g></g>';
  var sv = g.svg(s + '<g class="art"></g><g class="marks"></g><g class="foot"></g><g class="holes"></g><g class="flag"></g>'), q = function (c) { return sv.querySelector('.' + c); }, La = q('art'), Lm = q('marks'), Lp = q('foot'), Lh = q('holes'), Lg = q('flag'), smoke = q('smoke');
  var man = g.div('td-man', '', 0, 0, wide ? 58 : 44), hit = g.svg('<rect x="' + (sx(-GX) - S * .7) + '" y="' + (sy(GY) - S * .7) + '" width="' + S * (2 * GX + 1.4) + '" height="' + S * (2 * GY + 1.4) + '" fill="transparent"/>');
  var pan = g.div('td-pan', '', wide ? 776 : 6, wide ? 18 : 358, wide ? 410 : 408), shelf = g.svg(), tag = g.div('td-tag', '', 0, 0); shelf.style.pointerEvents = 'none'; tag.hidden = true; hit.style.pointerEvents = 'none'; hit.firstChild.style.pointerEvents = 'auto';
  function face(mood) { man.innerHTML = g.creature('digger3', {tone: 'pink', body: 'bean', top: 'tuft', eyes: 2, mood: mood || 'happy'}); }
  function stand(p, hop) { var w = wide ? 58 : 44; man.style.transform = 'translate(' + (sx(p[0]) - w / 2) + 'px,' + (sy(p[1]) - w * .93 - (hop || 0)) + 'px)'; }

  function rest() { me = e.from.slice(); stand([me[0] + (me[0] < -5 ? 1.05 : -1.05), me[1]]); } // beside the start, so it hides nothing

  /* ── drawing the clues on the map ── */
  function arrow(a, b, c, lab) { var x1 = sx(a[0]), y1 = sy(a[1]), x2 = sx(b[0]), y2 = sy(b[1]), d = Math.hypot(x2 - x1, y2 - y1); if (!d) return ''; var ux = (x2 - x1) / d, uy = (y2 - y1) / d, h = wide ? 15 : 11, bx = x2 - ux * h, by = y2 - uy * h; return '<path d="M' + x1 + ' ' + y1 + 'L' + bx + ' ' + by + '" fill="none" stroke="' + c + '" stroke-width="' + (wide ? 7 : 5) + '" stroke-linecap="round"/><path d="M' + x2 + ' ' + y2 + 'L' + (bx - uy * h * .7) + ' ' + (by + ux * h * .7) + 'L' + (bx + uy * h * .7) + ' ' + (by - ux * h * .7) + 'z" fill="' + c + '" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>' + (lab == null ? '' : num((x1 + x2) / 2 + (Math.abs(uy) > .7 ? (wide ? 20 : 15) : 0), (y1 + y2) / 2 + (Math.abs(uy) > .7 ? 0 : -(wide ? 18 : 14)), lab, c)); }
  function num(x, y, t, c) { t = String(t); var w = t.length * (wide ? 11 : 8.5) + 14, h = wide ? 27 : 21; return '<rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="#fff" stroke="' + c + '" stroke-width="2.6"/><text x="' + x + '" y="' + (y + (wide ? 7 : 5.5)) + '" font-size="' + (wide ? 20 : 15) + '" font-weight="700" text-anchor="middle" fill="' + INK + '">' + t + '</text>'; }
  function seg(a, b, c, dash, w) { return '<path d="M' + sx(a[0]) + ' ' + sy(a[1]) + 'L' + sx(b[0]) + ' ' + sy(b[1]) + '" fill="none" stroke="#fff" stroke-width="' + ((w || 6) + 4) + '" stroke-linecap="round" opacity=".75"/><path d="M' + sx(a[0]) + ' ' + sy(a[1]) + 'L' + sx(b[0]) + ' ' + sy(b[1]) + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 6) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  /* the part of ax + by = c that is on the grid */
  function span(a, b, c) { var o = [], x, y, bx = GX + .3, by = GY + .3; [[-bx], [bx]].forEach(function (p) { if (b) { y = (c - a * p[0]) / b; if (Math.abs(y) <= by + 1e-9) o.push([p[0], y]); } }); [-by, by].forEach(function (y) { if (a) { x = (c - b * y) / a; if (Math.abs(x) <= bx + 1e-9) o.push([x, y]); } }); o.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }); return [o[0], o[o.length - 1]]; }
  function paint(a, c, full) {
    var o = '', d, T = e.T;
    if (a[0] === 'walk') return arrow(a[1], [a[2][0], a[1][1]], CC[0], Math.abs(a[2][0] - a[1][0])) + arrow([a[2][0], a[1][1]], a[2], CC[1], Math.abs(a[2][1] - a[1][1]));
    if (a[0] === 'two') return arrow(a[1], a[2], CC[0]) + arrow(a[2], a[3], CC[1]);
    if (a[0] === 'line') { d = span(a[1], a[2], a[3]); return seg(d[0], d[1], c); }
    if (a[0] === 'half') { var ax = a[1], K = a[3], x0 = -GX - .3, x1 = GX + .3, y0 = -GY - .3, y1 = GY + .3; if (ax) { if (a[2]) y0 = K; else y1 = K; } else if (a[2]) x0 = K; else x1 = K; return '<rect x="' + sx(x0) + '" y="' + sy(y1) + '" width="' + (x1 - x0) * S + '" height="' + (y1 - y0) * S + '" fill="' + c + '" opacity=".2"/>' + (ax ? seg([-GX - .3, K], [GX + .3, K], c, '4 13') : seg([K, -GY - .3], [K, GY + .3], c, '4 13')); }
    if (a[0] === 'mid') { o = seg(a[1], a[2], c); [[a[1], a[3]], [a[3], a[2]]].forEach(function (z) { var mx = (sx(z[0][0]) + sx(z[1][0])) / 2, my = (sy(z[0][1]) + sy(z[1][1])) / 2; o += '<g transform="translate(' + mx + ' ' + my + ') rotate(' + Math.atan2(sy(z[1][1]) - sy(z[0][1]), sx(z[1][0]) - sx(z[0][0])) * 180 / Math.PI + ')"><path d="M0-11V11" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></g>'; }); return o; }
    if (a[0] === 'para') return seg(a[1], a[2], c) + seg(a[2], a[3], c) + arrow(a[2], a[3], CC[1]) + arrow(a[1], a[4], CC[1]) + seg(a[4], a[3], c, '3 12');
    if (a[0] === 'flip') { d = a[3] === 2 ? span(-1, 1, 0) : a[3] ? span(0, 1, a[4]) : span(1, 0, a[4]); return seg(d[0], d[1], CC[1], '18 10') + (full ? seg(a[1], a[2], CC[0], '3 12', 5) : ''); }
    if (a[0] === 'ring') { d = a[1]; o = '<clipPath id="tdr"><rect x="' + sx(-GX - .4) + '" y="' + sy(GY + .4) + '" width="' + (2 * GX + .8) * S + '" height="' + (2 * GY + .8) * S + '"/></clipPath><g clip-path="url(#tdr)"><circle cx="' + sx(d[0]) + '" cy="' + sy(d[1]) + '" r="' + 5 * S + '" fill="' + c + '" fill-opacity=".12" stroke="' + c + '" stroke-width="5" stroke-dasharray="10 9"/></g>'; if (full) o += arrow(d, [T[0], d[1]], CC[0], Math.abs(T[0] - d[0])) + arrow([T[0], d[1]], T, CC[1], Math.abs(T[1] - d[1])) + seg(d, T, INK, 0, 4) + num((sx(d[0]) + sx(T[0])) / 2, (sy(d[1]) + sy(T[1])) / 2, 5, INK); return o; }
    return '';
  }
  function draw(full) {
    La.innerHTML = (e.sides && !full ? seg(e.marks[0].at, e.marks[1].at, INK, 0, 4) + seg(e.marks[1].at, e.marks[2].at, INK, 0, 4) : '') + e.clues.map(function (c, i) { return shown[i] || full ? paint(c.art, CC[i], full) : ''; }).join('') + (full && e.t === 'write' ? paint(['walk', e.from, e.T], CC[0]) : '');
    Lm.innerHTML = e.marks.map(function (o) { return '<g transform="translate(' + sx(o.at[0]) + ' ' + sy(o.at[1]) + ') scale(' + (wide ? 1 : .74) + ')">' + '<g stroke="#fff" stroke-width="9" stroke-linejoin="round" opacity=".85">' + ICON[o.i] + '</g>' + gi(ICON[o.i]) + (o.l ? '<text y="8" font-size="22" font-weight="700" text-anchor="middle" fill="' + INK + '">' + o.l + '</text>' : '<circle r="5" fill="#fff" stroke="' + INK + '" stroke-width="2.6"/>') + '</g>'; }).join('') + (e.t === 'write' && !up ? '<g transform="translate(' + sx(e.T[0]) + ' ' + sy(e.T[1]) + ') scale(' + (wide ? 1 : .75) + ')"><circle class="td-pulse" r="22" fill="#FBE27D" stroke="' + INK + '" stroke-width="3"/><path d="M-9-9L9 9M9-9L-9 9" stroke="#C81E1E" stroke-width="7" stroke-linecap="round"/></g>' : '');
    Lp.innerHTML = foot.map(function (f) { return '<ellipse cx="' + f[0] + '" cy="' + f[1] + '" rx="4.5" ry="3.4" fill="' + f[2] + '" stroke="#fff" stroke-width="1.6"/>'; }).join('');
    Lh.innerHTML = holes.map(function (o) { return '<g transform="translate(' + sx(o.at[0]) + ' ' + sy(o.at[1]) + ') scale(' + (wide ? 1 : .74) + ')">' + gi('<ellipse cy="2" rx="21" ry="11" fill="#7A4A17"/><path d="M-22 6q-8 10 4 10M22 6q9 9-4 11" fill="#D9A066"/>' + (o.junk || '')) + (o.lab ? num0(0, 31, pt(o.at)) : '') + '</g>'; }).join('') + (up ? '<g transform="translate(' + sx(e.T[0]) + ' ' + (sy(e.T[1]) - up.h * k) + ') scale(' + (wide ? 1.35 : 1) + ')">' + chest(METAL[up.c], up.h > 10) + '</g>' : '');
    flag();
  }
  function num0(x, y, t) { var w = t.length * 10 + 12; return '<rect x="' + (x - w / 2) + '" y="' + (y - 13) + '" width="' + w + '" height="26" rx="13" fill="#fff" stroke="' + INK + '" stroke-width="2"/><text x="' + x + '" y="' + (y + 7) + '" font-size="19" font-weight="700" text-anchor="middle" fill="' + INK + '">' + t + '</text>'; }
  function flag() {
    if (!m || e.t !== 'dig') { Lg.innerHTML = ''; tag.hidden = true; return; } var x = sx(m[0]), y = sy(m[1]);
    Lg.innerHTML = '<circle cx="' + x + '" cy="' + y + '" r="' + S * .42 + '" fill="#fff" fill-opacity=".55" stroke="' + INK + '" stroke-width="3.5"/><g transform="translate(' + x + ' ' + y + ') scale(' + (wide ? 1.05 : .85) + ')">' + gi('<path d="M0 0V-44" fill="none" stroke-width="4"/><path d="M1-44q14-7 28 0v20q-14-7-28 0z" fill="#F0523D"/><circle r="4" fill="' + INK + '"/>') + '</g>';
    tag.hidden = g.level === 'bronze'; tag.textContent = pt(m); tag.style.left = x + 'px'; tag.style.top = (y + S * .52) + 'px';
  }
  function shelfDraw() { shelf.innerHTML = Array.apply(0, Array(ROUNDS)).map(function (_, i) { var x = wide ? 800 + i * 51.5 : 30 + i * 51.5, y = wide ? 560 : 619; return '<ellipse cx="' + x + '" cy="' + (y + 12) + '" rx="20" ry="7" fill="#3E8FB0" opacity=".6"/><g transform="translate(' + x + ' ' + y + ') scale(' + (wide ? 1 : .82) + ')"' + (got[i] == null ? ' opacity=".35"' : '') + '>' + chest(got[i] == null ? '#DDE6EA' : METAL[got[i]]) + '</g>'; }).join(''); }

  /* ── the side panel ── */
  function panel() {
    var w = e.t === 'write', h = '<div class="td-clues">' + (w ? '<div class="td-c"><span>' + (e.vec ? 'Which vector takes the ' + e.marks[0].n + ' to the <b>X</b>?' : 'Where is the <b>X</b>? Write it as (' + X + ', ' + Y + ').') + '</span></div>' : e.clues.map(function (c, i) { return '<div class="td-c" style="--c:' + CC[i] + '"><i>' + (i + 1) + '</i><span>' + c.h + '</span><button type="button" class="llg-key" data-show="' + i + '"' + (shown[i] ? ' disabled' : '') + ' aria-label="Draw clue ' + (i + 1) + ' on the map">Draw</button></div>'; }).join('')) + '</div>';
    if (w) h += '<div class="td-in' + (e.vec ? ' vec' : '') + '">' + [0, 1].map(function (i) { return '<div class="td-st"><em>' + (e.vec ? (i ? 'up or down' : 'along') : i ? Y : X) + '</em><button type="button" class="llg-key" data-st="' + i + ',-1" aria-label="' + (i ? 'second' : 'first') + ' number, one less">' + M + '</button><b>' + N(val[i]) + '</b><button type="button" class="llg-key" data-st="' + i + ',1" aria-label="' + (i ? 'second' : 'first') + ' number, one more">+</button></div>'; }).join('') + '</div>';
    h += '<div class="td-go"><span class="td-sh" role="img" aria-label="' + (3 - miss) + ' digs left">' + [0, 1, 2].map(function (i) { return '<svg viewBox="-14 -30 28 60"' + (i < 3 - miss ? '' : ' style="opacity:.2"') + '>' + gi('<path d="M0-22V6" stroke-width="5"/><path d="M-7-24H7" stroke-width="5"/><path d="M-10 5h20v9q0 10-10 14-10-4-10-14z" fill="#C6D0D9"/>') + '</svg>'; }).join('') + '</span><button type="button" class="llg-key llg-key--main" data-dig' + (w || m ? '' : ' disabled') + '>' + (w ? 'Go and dig' : 'Dig here') + '</button></div>';
    pan.innerHTML = h;
  }
  function say0() { g.say(e.t === 'write' ? (e.vec ? 'Set the vector. Along first, then up or down.' : 'Set the two numbers. Then the digger walks there.') : e.guide ? 'Start at 0. Go along first, then up. Tap that point.' : e.clues.length > 1 ? 'One point fits every clue. Tap it, then dig.' : 'Find the point on the map. Tap it, then dig.'); }

  function next() {
    if (n >= ROUNDS) { var gold = got.filter(function (x) { return !x; }).length; return g.end({line: gold + ' of ' + ROUNDS + ' chests are gold: found with the first dig.', pic: '<svg viewBox="-34 -44 68 70">' + chest(METAL[gold > 5 ? 0 : 1], true) + '</svg>'}); }
    for (var i = 0; i < 30; i++) { e = make(g.rng, g.level, n); if (!seen[e.T]) break; } seen[e.T] = 1;
    m = null; miss = help = 0; shown = e.guide ? [1] : []; holes = []; foot = []; up = null; val = [0, 0]; face(); rest(); g.dots(n, ROUNDS, bad); draw(); panel(); shelfDraw(); say0(); busy = false;
  }
  function set(p) { if (busy || e.t !== 'dig') return; p = [Math.max(-GX, Math.min(GX, p[0])), Math.max(-GY, Math.min(GY, p[1]))]; if (m && m[0] === p[0] && m[1] === p[1]) return; var f = !m; m = p; g.sfx('tick'); flag(); if (f) panel(); }
  function step(i, d) { if (busy || e.t !== 'write') return; var lim = e.vec ? 12 : i ? GY : GX; val[i] = Math.max(-lim, Math.min(lim, val[i] + d)); g.sfx('tick'); pan.querySelectorAll('.td-st b')[i].textContent = N(val[i]); }

  /* walk along, then up or down, then dig */
  function walk(to) {
    var from = e.from.slice(), legs = [[from, [to[0], from[1]]], [[to[0], from[1]], to]], done; foot = [];
    if (g.still) { me = to; stand(me); return g.wait(200); }
    return new Promise(function (res) {
      var leg = 0, t = 0, stop = g.loop(function (dt) {
        if (done) return; var a = legs[leg][0], b = legs[leg][1], d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); t += dt * 6.5; var z = d ? Math.min(1, t / d) : 1;
        me = [a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z]; stand(me, Math.abs(Math.sin(t * 3.14)) * 7);
        var f = foot[foot.length - 1], fx = sx(me[0]), fy = sy(me[1]); if (!f || Math.hypot(f[0] - fx, f[1] - fy) > (wide ? 15 : 11)) { foot.push([fx, fy, CC[leg]]); draw(); }
        if (z === 1) { if (leg) { done = true; stop(); stand(to); res(); } else { leg = 1; t = 0; } }
      });
    });
  }
  var JUNK = ['<path d="M-14-20h12v14l12 5v9h-24z" fill="#8A5A2E"/>', '<path d="M-10-2L8-18" stroke-width="7"/><path d="M-10-2L8-18" stroke="#fff" stroke-width="3.6"/><circle cx="-12" cy="-3" r="4" fill="#fff"/><circle cx="10" cy="-19" r="4" fill="#fff"/>', '<path d="M-13-10q13-13 24 0l8-7v14l-8-7q-11 13-24 0z" fill="#C6D0D9"/><circle cx="-6" cy="-11" r="1.4"/>'];
  function dig() {
    if (busy || g.paused || e.t === 'dig' && !m) return; busy = true; var T = e.T, p = e.t === 'dig' ? m.slice() : e.vec ? [e.from[0] + val[0], e.from[1] + val[1]] : val.slice(), ok = p[0] === T[0] && p[1] === T[1], sea = !inside(p), go = [Math.max(-GX - 1, Math.min(GX + 1, p[0])), Math.max(-GY - .6, Math.min(GY + .6, p[1]))];
    pan.classList.add('off'); g.say(e.t === 'write' ? 'Along first…' : 'Digging…'); tag.hidden = true;
    walk(go).then(function () { Lg.innerHTML = ''; g.sfx('bump'); if (!g.still) g.burst(sx(go[0]), sy(go[1]) - 6, 9); return g.wait(420); }).then(function () {
      pan.classList.remove('off'); if (ok) return found(true);
      miss++; m = null; face('wow'); g.say('Look where the digger went.'); if (!sea) holes.push({at: p, lab: 1, junk: JUNK[(miss + n) % 3]}); g.no();
      var bi = e.clues.findIndex(function (c) { return !c.f(p[0], p[1]); }), c = e.clues[bi], why = c ? c.no(p[0], p[1]) : wrote(p); if (c && miss > 1) shown = e.clues.map(function () { return 1; }); else if (c) shown[bi] = 1;
      draw(); panel(); var d = [T[0] - p[0], T[1] - p[1]];
      return g.feedback({ok: false, title: sea ? 'Splash! That is off the map.' : e.clues.length > 1 ? 'Clue ' + (bi + 1) + ' does not fit here.' : 'Nothing here.', why: why, show: miss < 3 && (e.clues.length < 2 || miss > 1) ? 'From here the chest is <b>' + way(d[0], d[1]) + '</b>.' : '', next: miss < 3 ? 'Try again' : 'Show me'}).then(function () { if (miss > 2) return found(false); face(); rest(); foot = []; draw(); panel(); busy = false; g.say(e.t === 'write' ? 'Change the numbers and walk again.' : (3 - miss) + (miss < 2 ? ' digs' : ' dig') + ' left. Read the clue again.'); });
    });
  }
  function wrote(p) {
    var T = e.T, v = e.vec; if (v) { if (val[0] === v[1] && val[1] === v[0]) return 'You swapped them. The top number is along, the bottom number is up or down.'; if (val[0] === -v[0] && val[1] === -v[1]) return 'That goes the opposite way. Start at the ' + e.marks[0].n + ' and end at the X.'; return vec(val) + ' means ' + (way(val[0], val[1]) || 'no move') + '. Count from the ' + e.marks[0].n + ' to the X.'; }
    if (p[0] === T[1] && p[1] === T[0]) return pt(p) + ' means along to ' + N(p[0]) + ', then ' + Y + ' to ' + N(p[1]) + '. You swapped the two numbers: along comes first.';
    if (p[0] === -T[0] && p[0] || p[1] === -T[1] && p[1]) return 'Check the signs. Left of 0 is minus for ' + X + '. Below 0 is minus for ' + Y + '.';
    return 'The digger went to ' + pt(p) + '. From 0, count along to get under or over the X. Then count up or down.';
  }
  function found(ok) {
    var T = e.T, first = ok && !miss && !help; if (!first) bad.push(n); got[n] = ok ? Math.min(2, miss + (help ? 1 : 0)) : 3; up = {h: 0, c: got[n]}; holes.push({at: T}); m = null;
    var txt = e.t === 'write' ? (e.vec ? 'Which vector goes from ' + pt(e.from) + ' to ' + pt(T) + '?' : 'Write the point ' + (T[0] ? Math.abs(T[0]) + ' ' + (T[0] > 0 ? 'right' : 'left') : '0 along') + ' and ' + Math.abs(T[1]) + ' ' + (T[1] > 0 ? 'up' : 'down') + ' from 0.') : e.clues.map(function (c) { return c.h.replace(/the (palm tree|rock|boat|statue|tent|crab)/, function (z, w) { var o = e.marks.filter(function (k) { return k.n === w; })[0]; return z + (o ? ' ' + pt(o.at) : ''); }); }).map(function (h) { return e.clues.length > 1 ? h.replace(/\.$/, '').replace(/^It is/, 'it is') : h; }).join('; ').replace(/^it is/, 'It is') + (e.clues.length > 1 ? '. Where is it?' : '') + (e.sides ? ' A ' + pt(e.marks[0].at) + ', B ' + pt(e.marks[1].at) + ', C ' + pt(e.marks[2].at) + '.' : '');
    if (e.clues[0] && e.clues[0].art[0] === 'mid') { var o2 = e.marks[1]; txt = txt.replace('the ' + o2.n + '.', 'the ' + o2.n + ' ' + pt(o2.at) + '.').replace(/(The [a-z ]+?) is <b>halfway/, function (z, w) { return w + ' ' + pt(o2.at) + ' is <b>halfway'; }); }
    g.log({ok: first, q: txt, a: e.vec ? vec(e.vec) : pt(T), why: reason(), skill: e.skill});
    me = [T[0], T[1]]; stand([T[0] + (T[0] > 4 ? -1.15 : 1.15), T[1]]); face('glad'); g.say('See how the clue' + (e.clues.length > 1 ? 's lead' : ' leads') + ' to this point.'); if (ok) g.ok(sx(T[0]), sy(T[1]), pt(T)); shown = [1, 1, 1];
    return new Promise(function (res) { var t = 0, stop = g.loop(function (dt) { t += dt * 2.6; up.h = Math.min(1, t) * 26 + Math.sin(Math.min(1, t) * Math.PI) * 16; draw(true); if (t >= 1) { stop(); res(); } }); }).then(function () { panel(); return g.wait(250); }).then(function () {
      return g.feedback({ok: ok, title: ok ? (e.vec ? 'Found it!' : 'Found it at ' + pt(T) + '!') : 'It was at ' + pt(T) + '.', why: reason(), next: n === ROUNDS - 1 ? 'Finish' : 'Next chest'}); }).then(function () { n++; next(); });
  }
  function reason() {
    var T = e.T, F = e.from, c = e.clues, a = c[0] && c[0].art[0], k = e.marks;
    if (e.t === 'write') return e.vec ? 'From ' + pt(F) + ' to ' + pt(T) + ' is ' + way(e.vec[0], e.vec[1]) + '.' : 'Along to ' + N(T[0]) + ', then ' + (T[1] > 0 ? 'up' : 'down') + ' to ' + N(T[1]) + '.';
    if (a === 'walk' && !k.length) return !T[0] ? 'The first number is 0: do not go along. The point is on the ' + Y + '-axis.' : !T[1] ? 'The second number is 0: do not go up or down. The point is on the ' + X + '-axis.' : 'Along to ' + N(T[0]) + ', then ' + (T[1] > 0 ? 'up' : 'down') + ' to ' + N(T[1]) + '.';
    if (a === 'walk' && T[0] === F[0]) return X + ' stays ' + N(T[0]) + '. ' + Y + ' is ' + N(F[1]) + (T[1] < F[1] ? ' ' + M + ' ' : ' + ') + Math.abs(T[1] - F[1]) + ' = ' + N(T[1]) + '.';
    if (a === 'walk' && T[1] === F[1]) return Y + ' stays ' + N(T[1]) + '. ' + X + ' is ' + N(F[0]) + (T[0] < F[0] ? ' ' + M + ' ' : ' + ') + Math.abs(T[0] - F[0]) + ' = ' + N(T[0]) + '.';
    if (a === 'walk') return N(F[0]) + (T[0] < F[0] ? ' ' + M + ' ' : ' + ') + Math.abs(T[0] - F[0]) + ' = ' + N(T[0]) + ' and ' + N(F[1]) + (T[1] < F[1] ? ' ' + M + ' ' : ' + ') + Math.abs(T[1] - F[1]) + ' = ' + N(T[1]) + '.';
    if (a === 'two') return 'Both moves together: ' + way(T[0] - F[0], T[1] - F[1]) + ' from ' + pt(F) + '.';
    if (a === 'mid') return c[0].art[3] === k[1].at ? 'The same move twice: ' + way(k[1].at[0] - F[0], k[1].at[1] - F[1]) + ', then the same again.' : 'The middle of ' + N(k[0].at[0]) + ' and ' + N(k[1].at[0]) + ' is ' + N(T[0]) + '. The middle of ' + N(k[0].at[1]) + ' and ' + N(k[1].at[1]) + ' is ' + N(T[1]) + '.';
    if (a === 'para') return 'B to C is ' + way(k[2].at[0] - k[1].at[0], k[2].at[1] - k[1].at[1]) + '. A to D is the same move.';
    if (a === 'flip') return c[0].art[3] === 2 ? 'A mirror along ' + Y + ' = ' + X + ' swaps the numbers: ' + pt(F) + ' goes to ' + pt(T) + '.' : 'Both are ' + st(Math.abs(F[c[0].art[3]] - c[0].art[4])) + ' from the mirror line, on opposite sides.';
    if (a === 'ring') return Math.abs(T[0] - F[0]) + SQ + ' + ' + Math.abs(T[1] - F[1]) + SQ + ' = 25 = 5' + SQ + ', and ' + pt(T) + ' fits the other clues too.';
    return pt(T) + ' is the only point that fits ' + (c.length > 2 ? 'all three' : 'both') + ' clues.';
  }
  function show(i) { if (busy || shown[i]) return; shown[i] = 1; if (!e.guide && !miss) help = 1; g.sfx('whoosh'); draw(); panel(); g.say(e.clues[i].art[0] === 'half' ? 'It is somewhere in the coloured part.' : e.clues[i].art[0] === 'line' ? 'It is somewhere on this line.' : e.clues[i].art[0] === 'ring' ? 'Every point on this circle is 5 units away.' : 'Look at the drawing on the map.'); }

  g.drag(hit, {can: function () { return !busy && e.t === 'dig'; }, start: function (p) { set([Math.round((p.x - cx) / S), Math.round((cy - p.y) / S)]); }, move: function (p) { set([Math.round((p.x - cx) / S), Math.round((cy - p.y) / S)]); }}); hit.style.cursor = 'pointer';
  g.on(g.el, 'pointerdown', function (ev) { var b = ev.target.closest('[data-st]'); if (!b) return; var z = b.dataset.st.split(','); step(+z[0], +z[1]); hold = {i: +z[0], d: +z[1], t: -.4}; });
  ['pointerup', 'pointercancel'].forEach(function (z) { g.on(window, z, function () { hold = null; }); });
  g.on(g.el, 'click', function (ev) { var b = ev.target.closest('button'); if (!b || g.paused) return; var d = b.dataset; if (d.st) { if (!ev.detail) { var z = d.st.split(','); step(+z[0], +z[1]); } } else if (d.show) show(+d.show); else if ('dig' in d) dig(); });
  g.key = function (z, ev) { var d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[z]; if (d) { if (ev) ev.preventDefault(); if (e.t === 'dig') set(m ? [m[0] + d[0], m[1] + d[1]] : [0, 0]); else { if (d[0]) step(0, d[0]); if (d[1]) step(1, d[1]); } } else if (z === 'Enter' && (!ev || ev.target.tagName !== 'BUTTON')) dig(); };
  var birds = [0, 1].map(function (i) { return g.div('td-bird', '<svg viewBox="-24 -18 48 36">' + gi('<path class="w" d="M-2 0Q-14-18-22-8-14 2-2 4z" fill="' + ['#F0523D', '#4FA86A'][i] + '"/><path d="M-6 0q8-9 16-2l8 3-8 3q-6 7-16 2l-9 5 3-8z" fill="' + ['#F6AC80', '#ADDCB9'][i] + '"/><circle cx="8" cy="0" r="1.2"/>', 2.6) + '</svg>', 0, 0, wide ? 46 : 32); }), t = 0;
  g.loop(function (dt) {
    t += dt; if (hold) { hold.t += dt; if (hold.t > .11) { hold.t = 0; step(hold.i, hold.d); } } if (g.still) return;
    birds.forEach(function (b, i) { var a = t * (.13 + i * .05) + i * 3; b.style.transform = 'translate(' + (cx + (wide ? 370 : 190) * Math.cos(a) - 20) + 'px,' + (cy - 60 * k + 190 * k * Math.sin(a * 1.3)) + 'px) scaleX(' + (Math.sin(a) > 0 ? -1 : 1) + ')'; });
    smoke.innerHTML = [0, 1, 2].map(function (i) { var z = (t * .22 + i / 3) % 1; return '<circle cx="' + (162 + 30 * z + 8 * Math.sin(t + i * 2)).toFixed(1) + '" cy="' + (-196 - 62 * z).toFixed(1) + '" r="' + (8 + 15 * z).toFixed(1) + '" opacity="' + (.9 * (1 - z)).toFixed(2) + '"/>'; }).join('');
  });

  /* for the test robot */
  g.bot = function (wrong) {
    if (busy) return false; var T = e.T, z;
    if (e.t === 'dig') { z = wrong ? [T[1], T[0]] : T; if (wrong && (!inside(z) || z[0] === T[0])) z = [T[0] ? -T[0] : 2, T[1]]; set(z); dig(); return true; }
    z = e.vec || T; val = wrong ? [z[1], z[0]] : z.slice(); panel(); dig(); return true;
  };
  g._t = {get e() { return e; }, sx: sx, sy: sy, get m() { return m; }, get val() { return val; }, solve: solve, get busy() { return busy; }};
  next();
}
L.tdMake = make; L.tdSolve = solve;

document.head.appendChild(L.h('style', '', '.td-pan{display:grid;gap:14px}.td-pan.off{opacity:.55;pointer-events:none}.td-clues{display:grid;gap:4px;padding:10px 14px;border:3px solid #1F2A2E;border-radius:18px;background:#FFF4D6;box-shadow:0 6px 0 #1F2A2E}.td-c{display:flex;align-items:center;gap:12px;min-height:74px;padding:6px 0;font-size:23px;line-height:1.3}.td-c+.td-c{border-top:2.5px dashed #D9B992}.td-c>i{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;background:var(--c);color:#fff;font-style:normal;font-weight:700;font-size:20px}.td-c span{flex:1}.td-c .llg-key{min-height:46px;padding:5px 13px;font-size:19px!important}.td-c b{white-space:nowrap}.td-v{display:inline-grid!important;vertical-align:middle;flex:none!important;margin:0 3px;padding:1px 9px;border:2.5px solid currentColor;border-width:0 2.5px;border-radius:14px;font:700 .95em/1.12 Fraunces,serif;text-align:center}.td-v i{font-style:normal}.td-in{display:grid;gap:10px;padding:12px 16px;border:3px solid #1F2A2E;border-radius:18px;background:#fff;box-shadow:0 6px 0 #1F2A2E}.td-st{display:grid;grid-template-columns:112px 62px 1fr 62px;align-items:center;gap:8px}.td-st em{font:italic 700 30px/1 Fraunces,serif;text-align:center}.vec .td-st em{font:700 20px/1.1 "Atkinson Hyperlegible",sans-serif}.td-st b{font:700 42px/1 Fraunces,serif;text-align:center}.td-st:nth-child(1) em,.td-st:nth-child(1) b{color:#C81E6A}.td-st:nth-child(2) em,.td-st:nth-child(2) b{color:#14649E}.td-st .llg-key{padding:0;font-size:32px!important;touch-action:manipulation}.td-go{display:flex;align-items:center;justify-content:center;gap:18px}.llg .td-go .llg-key--main{color:#fff}.llg .td-go .llg-key:disabled{opacity:1;background:#F1E3BC;color:#4B4F5C;box-shadow:none}.td-go .llg-key{min-height:62px;min-width:200px;font-size:25px!important}.td-sh{display:flex;gap:2px;padding:5px 10px;border:3px solid #1F2A2E;border-radius:16px;background:#FFF4D6}.td-sh svg{width:26px;height:50px}.td-man{pointer-events:none;will-change:transform}.td-tag{position:absolute;transform:translateX(-50%);padding:1px 10px;border:2.5px solid #1F2A2E;border-radius:99px;background:#fff;font-weight:700;font-size:20px;white-space:nowrap;pointer-events:none}.td-bird{pointer-events:none}.td-bird .w{animation:tdW .3s ease-in-out infinite alternate}@keyframes tdW{to{transform:scaleY(-.5)}}.td-pulse{animation:tdP 1.1s ease-in-out infinite}@keyframes tdP{50%{transform:scale(1.18)}}@container (max-width:640px){.td-pan{gap:8px}.td-clues{gap:0;padding:4px 10px;border-width:2.5px;border-radius:14px;box-shadow:0 4px 0 #1F2A2E}.td-c{min-height:50px;gap:8px;padding:2px 0;font-size:17px;line-height:1.22}.td-c>i{width:26px;height:26px;font-size:16px}.td-c .llg-key{min-height:44px;padding:3px 10px;font-size:16px!important}.td-in{grid-template-columns:1fr 1fr;gap:8px;padding:7px 8px;border-width:2.5px;border-radius:14px;box-shadow:0 4px 0 #1F2A2E}.td-st{grid-template-columns:46px 1fr 46px;gap:4px}.td-st em,.vec .td-st em{grid-column:1/-1;font-size:18px}.td-st b{font-size:30px}.td-st .llg-key{min-height:46px;font-size:26px!important}.td-go .llg-key{min-height:48px;min-width:170px;font-size:20px!important}.td-sh{padding:2px 8px;border-width:2.5px}.td-sh svg{width:20px;height:38px}.td-tag{font-size:16px}}'));

L.game({
  id: 'treasure-dig', name: 'Treasure Dig', topic: 'Coordinates and vectors', grades: '6 to 8', time: '10 min', tone: 'yellow',
  goal: 'Eight chests are buried on the island. The clues are true. Work out the point, then dig.',
  how: ['Read the clue. Along first, then up or down.', 'Tap the point on the map and dig.', 'First dig? Gold. You have three digs for each chest.'],
  levels: {bronze: 'Read and write (' + X + ', ' + Y + ')', silver: 'Vectors, midpoints, lines', gold: 'Put clues together'}, keys: 'Arrows move the flag or change the numbers. Enter digs.',
  sky: '#6FBFDD', start: start, cover: function (L) {
    var s = '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#6FBFDD"/><path d="' + wave(20, 40) + wave(410, 440) + wave(24, 440) + wave(430, 30) + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g transform="translate(250 228) scale(.74 .8)">' + island() + '</g><g stroke="#fff" stroke-width="2.5" opacity=".8">', i;
    for (i = -4; i <= 4; i++) s += '<path d="M' + (250 + i * 44) + ' 52V404M74 ' + (228 + i * 44) + 'H426"/>';
    s += '</g><path d="M62 228H440l-10-8m10 8l-10 8M250 416V40l-8 10m8-10l8 10" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M250 228H382" stroke="#C81E6A" stroke-width="8" stroke-dasharray="2 15" stroke-linecap="round"/><path d="M382 228V140" stroke="#14649E" stroke-width="8" stroke-dasharray="2 15" stroke-linecap="round"/>';
    s += '<g transform="translate(162 316) scale(1.2)">' + gi(ICON.palm) + '</g><g transform="translate(118 140) scale(1.2)">' + gi(ICON.idol) + '</g><g transform="translate(338 360) scale(1.2)">' + gi(ICON.crab) + '</g>';
    return s + '<g transform="translate(382 128)"><ellipse cy="24" rx="50" ry="18" fill="#7A4A17" stroke="' + INK + '" stroke-width="4"/><g transform="scale(2)">' + chest('#F2C744', true) + '</g></g><g transform="translate(196 130) scale(.98)">' + L.creature('digger3', {tone: 'pink', mood: 'glad', body: 'bean', top: 'tuft', eyes: 2}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g></svg>';
  }
});
})();
