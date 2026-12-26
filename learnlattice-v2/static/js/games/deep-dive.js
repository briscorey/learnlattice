/* Deep Dive: negative numbers. The sub's place on the depth rope IS its cargo: air tanks (+1) minus weights (−1).
   A card moves real cargo in or out, one piece = one step, so "take away a negative" is seen to lift the sub.
   Rounds: A = say where one card will take it; B, C = choose 1 to 4 cards that stop at the treasure. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = L.INK, LO = -12, K = 'stroke="' + INK + '" stroke-width="', J = 'stroke-linejoin="round" stroke-linecap="round"';
var PLAN = {bronze: ['A', 'B', 'A', 'A', 'B', 2, 2, 2], silver: ['A', 'A', 'B', 'A', 'B', 2, 2, 2], gold: ['A', 'A', 'A', 'B', 2, 3, 3, 4]}, ROUNDS = 8;

/* ── the maths: a card is {op, n} ── */
function act(p, c) { return c.op === '+' ? p + c.n : c.op === '-' ? p - c.n : c.op === '*' ? p * c.n : p / c.n; }
function face(c) { return {'+': '+', '-': M, '*': '×', '/': '÷'}[c.op] + ' ' + (c.n < 0 ? '(' + M + -c.n + ')' : c.n); }
function eq(p, c, r) { return (p == null ? '?' : L.num(p)) + ' ' + face(c) + ' = <b>' + (r == null ? '?' : L.num(r)) + '</b>'; }
function C(op, n) { return {op: op, n: n}; }
function same(a, b) { return a.op === b.op && a.n === b.n; }
/* every way to use k cards of the hand: calls out(order, stops) */
function routes(s, hand, k, hi, haz, out) {
  (function go(p, used, stops) {
    if (used.length === k) { out(used, stops); return; }
    hand.forEach(function (c, i) {
      if (used.indexOf(i) >= 0) return; var x = /[*\/]/.test(c.op), r = act(p, c);
      if (x && !p || r % 1 || r < LO || r > hi || haz.indexOf(r) >= 0) return; go(r + 0, used.concat(i), stops.concat(r));
    });
  })(s, [], []);
}
function solve(e, hi) { var o = []; routes(e.s, e.hand, e.k, hi, e.haz, function (u, st) { if (st[st.length - 1] === e.t) o.push({u: u, st: st}); }); return o; }

function orderA(r, lv, n) { // one card, any start: {s, c}
  var p, c, a, m;
  if (lv === 'bronze') {
    if (n === 0) return {s: -r.int(2, 4), c: C('+', r.int(5, 7))};
    if (n === 2) { p = r.int(2, 6); return {s: p, c: C('-', p + r.int(2, 6))}; }
    p = -r.int(2, 5); return r.chance(.5) ? {s: p, c: C('-', r.int(3, 6))} : {s: p - 4, c: C('+', r.int(2, 5))};
  }
  if (lv === 'silver') {
    if (n === 0) { p = -r.int(2, 5); return {s: p, c: C('-', -(r.int(2, 4) - p))}; }
    if (n === 1) { p = r.int(1, 5); return {s: p, c: C('+', -(p + r.int(2, 6)))}; }
    return r.pick([{s: -r.int(2, 5), c: C('-', r.int(3, 6))}, {s: -r.int(2, 5), c: C('+', -r.int(3, 6))}, {s: r.int(1, 3), c: C('-', -r.int(2, 4))}, {s: -r.int(6, 9), c: C('-', -r.int(2, 5))}]);
  }
  m = r.int(2, 3); a = r.int(2, m === 3 ? 3 : 5);
  if (n === 0) return {s: -a, c: C('*', m)};
  if (n === 1) return {s: -a, c: C('*', -m)};
  return r.pick([{s: -a * m, c: C('/', m)}, {s: -a * m, c: C('/', -m)}, {s: a * m, c: C('/', -m)}, {s: a, c: C('*', -m)}]);
}
function uniq(cs) { return cs.filter(function (c, i) { return c.n && cs.findIndex(function (d) { return same(c, d); }) === i; }); }
function pickOne(r, lv) { // choose 1 card of 4; the others are the usual slips
  var s, t, d, m, good, bad;
  if (lv === 'gold') {
    m = r.int(2, 3); s = r.int(2, m === 3 ? 3 : 5) * r.pick([1, -1]); good = C('*', r.pick([m, -m, -m])); t = s * good.n;
    bad = [C('*', -good.n), C('+', good.n), C('-', t - s), C('/', good.n)];
  } else {
    do { s = r.int(-8, 5); t = r.int(-10, 6); d = t - s; } while (Math.abs(d) < 3 || Math.abs(d) > 10 || !s || !t || (s > 0) === (t > 0) && r.chance(.7) || Math.abs(s) === Math.abs(t));
    var x = Math.abs(Math.abs(t) - Math.abs(s)) * (d < 0 ? -1 : 1), y = Math.abs(d) + (r.chance(.5) ? 1 : -1);
    if (lv === 'bronze') { good = d > 0 ? C('+', d) : C('-', -d); bad = [d > 0 ? C('-', d) : C('+', -d), Math.abs(x) !== Math.abs(d) && (x > 0 ? C('+', x) : C('-', -x)), d > 0 ? C('+', y) : C('-', y), d > 0 ? C('-', y) : C('+', y)]; }
    else { good = d > 0 ? C('-', -d) : C('+', d); bad = [d > 0 ? C('+', -d) : C('-', d), d > 0 ? C('-', d) : C('+', -d), Math.abs(x) !== Math.abs(d) && (d > 0 ? C('-', -x) : C('+', x)), d > 0 ? C('-', y) : C('+', y)]; }
  }
  bad = uniq([good].concat(bad.filter(Boolean))).slice(1).filter(function (c) { return act(s, c) !== t; });
  return {s: s, t: t, k: 1, haz: [], hand: r.shuffle([good].concat(bad.slice(0, 3)))};
}
function plan(r, lv, k, hi, n) {
  for (var tries = 0; tries < 900; tries++) {
    var s = r.int(-8, 4), hand = [], size = k > 2 ? 5 : 4, i; if (!s) continue;
    if (lv === 'bronze') hand = [C('+', r.int(2, 9)), C('+', r.int(2, 9)), C('-', r.int(2, 9)), C('-', r.int(2, 9))];
    else if (lv === 'silver') hand = [C('-', -r.int(2, 8)), C('+', -r.int(2, 8)), C(r.pick(['+', '-']), r.int(2, 8)), C(r.pick(['+', '-']), -r.int(2, 8))];
    else { hand = [C('*', r.pick([-1, -2, -2, -3, 2, 3])), C(r.pick(['*', '/', '/']), r.pick([2, -2, 3])), C('-', -r.int(2, 7)), C(r.pick(['+', '-']), r.int(2, 7))]; if (size > 4) hand.push(C(r.pick(['+', '-']), r.pick([-1, 1]) * r.int(2, 6))); }
    if (uniq(hand).length < size) continue;
    var by = {}; routes(s, hand, k, hi, [], function (u, st) { var t = st[k - 1]; (by[t] = by[t] || []).push({u: u, st: st}); });
    var ok = Object.keys(by).map(Number).filter(function (t) {
      return Math.abs(t - s) > 1 && t > LO && t < hi - 1 && t && by[t].length <= (k > 2 ? 4 : 2) && by[t].every(function (w) { return w.st.slice(0, -1).indexOf(t) < 0 && (lv !== 'gold' || w.u.some(function (j) { return /[*\/]/.test(hand[j].op); })); });
    });
    if (!ok.length) continue;
    var e = {s: s, t: r.pick(ok), k: k, haz: [], hand: r.shuffle(hand)}, sols = solve(e, hi), mids = {};
    sols.forEach(function (w) { w.st.slice(0, -1).forEach(function (v) { mids[v] = 1; }); });
    /* a pufferfish at a stop that some routes use, so the order of the cards matters */
    var hz = r.shuffle(Object.keys(mids).map(Number)).filter(function (v) { if (v > -2 || Math.abs(v - e.t) < 3 || v === s) return false; e.haz = [v]; var c = solve(e, hi).length; e.haz = []; return c > 0 && c < sols.length; });
    if (n > 5 && !hz.length && tries < 600) continue;
    if (n > 4 && hz.length) e.haz = [hz[0]]; return e;
  }
  return pickOne(r, lv);
}

/* ── pictures ── */
function G(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '">'; }
function inner(s) { return s.replace(/^<svg[^>]*>|<\/svg>$/g, ''); }
var TANK = '<path d="M-10-7q0-6 10-6T10-7V8q0 5-10 5T-10 8z" fill="#FFB469"/><path d="M-4-13v-4h8v4" fill="#fff"/><path d="M-5 1H5M0-4V6" stroke-width="3.4"/>', LOAD = '<path d="M-5-7a5 5 0 1 1 10 0" fill="none"/><path d="M-9-7H9l4 20h-26z" fill="#8FB9E3"/><path d="M-5 4H5" stroke-width="3.6"/>';
function piece(k, cls) { return '<g class="' + (cls || '') + '" ' + K + '2.6" ' + J + '>' + (k === 't' ? TANK : LOAD) + '</g>'; }
function pic(k) { return '<svg viewBox="-15 -19 30 35" class="dd-pc">' + piece(k) + '</svg>'; }
function sub(cap) {
  return '<g ' + K + '4" ' + J + '><g class="dd-rotor"><path d="M0-38v-62"/><ellipse class="dd-spin" cx="0" cy="-101" rx="66" ry="6" fill="#fff"/></g><g class="dd-prop"><ellipse cx="-125" cy="2" rx="6" ry="25" fill="#F5B8D3"/></g><path d="M-88-16l-32-22v80l32-22z" fill="#F0719F"/><path d="M88-24v-34q0-9 9-9h13" fill="none" stroke-width="11"/><path d="M88-24v-34q0-9 9-9h13" fill="none" stroke="#99D6D1" stroke-width="4"/>' +
    '<path d="M-106 3C-106-28-74-38-34-38H48C90-38 114-20 114 2S90 38 48 38H-40C-78 38-106 27-106 3z" fill="#FFD84F"/><path d="M-100 17C-92 32-68 38-40 38H48C84 38 107 28 113 10 90 22 40 20-10 20S-80 22-100 17z" fill="#F6904F" stroke-width="3"/><path d="M-76-24q18-7 46-7" stroke="#fff" fill="none" stroke-width="6"/>' +
    '<circle cx="-62" cy="-2" r="11" fill="#CDEFF6"/><circle cx="-24" cy="-2" r="11" fill="#CDEFF6"/><circle cx="45" cy="-3" r="28" fill="#CDEFF6"/></g><clipPath id="ddport"><circle cx="45" cy="-3" r="26"/></clipPath><g clip-path="url(#ddport)"><g transform="translate(14 -27) scale(.52)">' + inner(cap) + '</g></g><circle cx="45" cy="-3" r="28" fill="none" ' + K + '4"/>';
}
function puffer(awake) {
  var R = awake ? 34 : 19, s = '', i, q = function (a, r) { return (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); };
  for (i = 0; i < 6.2; i += Math.PI / 6) s += '<path d="M' + q(i - .2, R) + 'L' + q(i, R + (awake ? 16 : 7)) + 'L' + q(i + .2, R) + '"/>';
  return '<g ' + K + '3" ' + J + ' fill="#F3A69C">' + s + '<path d="M' + (R - 3) + ' 0l16-9v18z" fill="#F6904F"/><circle r="' + R + '"/>' + (awake ? '<circle cx="-14" cy="-6" r="8" fill="#fff"/><circle cx="8" cy="-6" r="8" fill="#fff"/><circle cx="-14" cy="-5" r="3" fill="' + INK + '"/><circle cx="8" cy="-5" r="3" fill="' + INK + '"/><ellipse cx="-3" cy="12" rx="6" ry="7" fill="#A92B1E"/>' : '<path d="M-12-2q4 4 8 0M2-2q4 4 8 0M-4 8h6" fill="none"/>') + '</g>' + (awake ? '' : '<text x="16" y="-22" font-size="19" font-weight="700" font-style="italic" fill="#fff">z z</text>');
}
function prize(n, t, still) {
  var ln = '<g ' + K + '3.5" ' + J + '>', cr = function (o) { return '<g transform="translate(-36 -44) scale(.6)">' + inner(L.creature('dive' + n + t, o)) + '</g>'; };
  if (t > 0) return ln + '<path d="M-46 38q-16-2-14-16 2-12 16-10 4-14 20-12 10-12 26-4 18-4 22 12 18 2 16 18-2 12-18 12z" fill="#fff"/></g>' + cr({tone: 'purple', mood: 'happy'});
  if (n % 3 === 0) return ln + '<path d="M-38-6q0-26 38-26T38-6z" fill="#D98A4B"/><path d="M-38-6h76v32h-76z" fill="#C9773A"/><path d="M-30-8q6-12 14-7 6-12 14-4 10-10 14 2 10-4 16 9z" fill="#FFD84F" stroke-width="2.6"/><path d="M-22 26V-4M22 26V-4" stroke="#FFD84F" stroke-width="6"/><circle cy="8" r="8" fill="#FFD84F"/></g>';
  if (n % 3 === 1) return ln + '<path d="M-40 4C-44-30-20-40 0-40S44-30 40 4z" fill="#F5B8D3"/><path d="M-20 0L-26-28M0 0v-38M20 0l6-28" fill="none" stroke-width="2.6"/><path d="M-42 4q42 14 84 0-4 24-42 24T-42 4z" fill="#F0A0C4"/><circle cy="-3" r="13" fill="#fff"/><path d="M-5-7q2-4 6-4" stroke="#A6CBEE"/></g>';
  return cr({mood: 'wow', tone: 'green'});
}

function wave(y, a, x) { for (var p = 'M' + (x || -640) + ' ' + y, k = 0; k < 40; k++) p += 'q30 ' + (k % 2 ? a : -a) + ' 60 0'; return p; }
function backdrop(W, H, Y0, floor, wide, cx) {
  var s = '', i, o = K + '3.5" ' + J;
  s += '<defs><linearGradient id="ddsky" gradientUnits="userSpaceOnUse" x1="0" y1="-30" x2="0" y2="' + Y0 + '"><stop offset="0" stop-color="#7CCBF2"/><stop offset=".55" stop-color="#BDE7F8"/><stop offset="1" stop-color="#FFEFD0"/></linearGradient><linearGradient id="ddray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
  s += '<rect x="-640" y="-600" width="' + (W + 1280) + '" height="' + (600 + Y0) + '" fill="url(#ddsky)"/>';
  s += '<circle cx="' + (wide ? 790 : 372) + '" cy="' + (wide ? 74 : 50) + '" r="' + (wide ? 40 : 26) + '" fill="#FFD84F" ' + o + '/>';
  [[wide ? 230 : 130, wide ? 62 : 34, 1], [wide ? 500 : 250, wide ? 44 : 60, .8], [-160, 90, 1.1]].forEach(function (c, k) { s += G(c[0], c[1], c[2] * (wide ? 1 : .6)) + '<path class="dd-cloud" style="animation-delay:-' + k * 5 + 's" d="M-58 18q-16-2-14-15 2-11 16-9 4-16 22-14 12-14 30-4 18-4 24 12 20 0 18 16-2 14-20 14z" fill="#fff" opacity=".9"/></g>'; });
  /* island with a lighthouse, sitting on the waterline */
  s += '<g transform="translate(' + (wide ? 212 : 96) + ' ' + Y0 + ') scale(' + (wide ? 1 : .55) + ')" ' + o + '><path d="M-96 8q20-40 62-34 24-30 60-10 40-2 66 44z" fill="#9AD3A0"/><path d="M-6-34l6-74h26l6 74z" fill="#fff"/><path d="M-3-60h32l-2-20H-1z" fill="#F0719F"/><path d="M-5-108h36v-22H-5z" fill="#FFD84F"/><path d="M-9-130l22-16 22 16z" fill="#F0719F"/><path d="M-60-22v-26M-60-48q-16-10-22 2M-60-48q14-12 22 0M-60-48q-4-16-16-14" fill="none"/></g>';
  s += '<g fill="none" ' + o + '><path class="dd-gull" d="M' + (wide ? 420 : 210) + ' 96q9-12 18 0 9-12 18 0"/><path class="dd-gull" style="animation-delay:-2s" d="M' + (wide ? 660 : 290) + ' 120q7-10 14 0 7-10 14 0"/></g>';
  /* the sea in five layers */
  ['#6FD0DE', '#4DBAD6', '#3D9FCB', '#3683BA', '#3269A4'].forEach(function (c, k) { var y = Y0 + (floor - Y0) * [0, .2, .42, .64, .84][k]; s += '<path d="' + wave(y, k ? 16 : 9) + 'V' + (H + 700) + 'H-640z" fill="' + c + '"/>'; });
  for (i = 0; i < 4; i++) s += '<path d="M' + (W * (.1 + i * .2)) + ' ' + Y0 + 'h' + (wide ? 62 : 26) + 'l' + (wide ? -60 : -24) + ' ' + (floor - Y0) * .8 + 'h' + (wide ? -100 : -40) + 'z" fill="url(#ddray)"/>';
  /* reef wall on the right, sand, weed, coral */
  s += '<path d="M' + cx + ' ' + (floor + 90) + 'C' + (cx - 34) + ' ' + (floor - 60) + ' ' + (cx + 26) + ' ' + (floor - 120) + ' ' + (cx + 4) + ' ' + (Y0 + (floor - Y0) * .5) + 'S' + (cx + 30) + ' ' + (Y0 + 44) + ' ' + (cx + 90) + ' ' + (Y0 + 34) + 'H' + (W + 700) + 'V' + (H + 700) + 'H' + cx + 'z" fill="#7B73BE" ' + o + '/><path d="M' + (cx + 34) + ' ' + (floor + 60) + 'C' + (cx + 6) + ' ' + (floor - 60) + ' ' + (cx + 70) + ' ' + (floor - 130) + ' ' + (cx + 60) + ' ' + (Y0 + 90) + '" fill="none" stroke="#A79FE0" stroke-width="7" stroke-linecap="round"/>';
  s += '<path d="M-640 ' + (floor + 40) + 'Q' + W * .1 + ' ' + (floor - 6) + ' ' + W * .3 + ' ' + (floor + 22) + 'T' + W * .7 + ' ' + (floor + 14) + 'T' + (W + 700) + ' ' + (floor + 34) + 'V' + (H + 700) + 'H-640z" fill="#F7DFA2" ' + o + '/><path d="M-640 ' + (floor + 78) + 'Q' + W * .2 + ' ' + (floor + 40) + ' ' + W * .5 + ' ' + (floor + 66) + 'T' + (W + 700) + ' ' + (floor + 60) + '" fill="none" stroke="#E0B96B" stroke-width="5"/>';
  function weed(x, y, h, c, d) { return '<path class="dd-weed" style="animation-delay:-' + d + 's" d="M' + x + ' ' + y + 'q-14-' + h * .25 + ' 0-' + h * .5 + 't0-' + h * .5 + 'q16 ' + h * .3 + ' 8 ' + h * .55 + 't6 ' + h * .45 + 'z" fill="' + c + '" ' + o + '/>'; }
  function coral(x, y, k, c) { return G(x, y, k) + '<path d="M-8 4V-24q-20 0-20-22M-8-20V-60M-8-34q22-2 22-26M8 4" fill="none" ' + K + '19" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8 4V-24q-20 0-20-22M-8-20V-60M-8-34q22-2 22-26" fill="none" stroke="' + c + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>'; }
  var u = wide ? 1 : .6, f = floor + 26;
  s += weed(-40, f + 8, 90, '#5DBB7C', 0) + weed(150 * u + 40, f, 74 * u, '#5DBB7C', 1) + weed(176 * u + 40, f + 4, 104 * u, '#8FD08F', 2) + coral(250 * u + 40, f + 6, u, '#F0719F') + coral(wide ? 520 : 250, f, u * .9, '#F6904F') + weed(wide ? 560 : 282, f + 4, 80 * u, '#5DBB7C', 1.6) + coral(cx + (wide ? 48 : 22), Y0 + (wide ? 52 : 44), u * .7, '#F6904F') + (wide ? '<g transform="translate(405 ' + (f + 2) + ')" ' + o + '><path d="M-46 14l12-34h66l24 34z" fill="#C98B52"/><path d="M-10-20l8-54M-2-70q30 4 34 26l-36 4z" fill="#FFF6D2"/><circle cx="-10" cy="-2" r="5" fill="' + INK + '"/><circle cx="14" cy="-2" r="5" fill="' + INK + '"/></g>' : '');
  /* a few fish and bubbles */
  [[.18, .3, '#FFD84F', 1, 0], [.62, .24, '#F5B8D3', -1, 6], [.42, .7, '#F6904F', 1, 10], [.1, .8, '#ADDCB9', -1, 3], [.68, .58, '#CDB6F1', 1, 13]].forEach(function (a) { s += G((wide ? 850 : 400) * a[0], Y0 + (floor - Y0) * a[1]) + '<g class="dd-fish' + (a[3] < 0 ? ' back' : '') + '" style="animation-delay:-' + a[4] + 's"><path transform="scale(' + a[3] * u + ' ' + u + ')" d="M-10 0q14-15 32 0-18 15-32 0l-13-9v18z" fill="' + a[2] + '" ' + o + '/></g></g>'; });
  for (i = 0; i < 9; i++) s += '<circle class="dd-bub" style="animation-delay:-' + i * 1.3 + 's" cx="' + (wide ? 850 : 390) * ((i * .37 + .08) % 1) + '" cy="' + (floor + 10) + '" r="' + (3 + i % 3 * 2) + '" fill="#fff" opacity=".5"/>';
  return s + '<path d="' + wave(Y0, 9) + '" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
}

/* ── the game ── */
function start(g) {
  var W = g.W, H = g.H, wide = g.wide, lv = g.level, hi = lv === 'gold' ? 12 : 8, top = wide ? (lv === 'gold' ? 34 : 62) : 22, S = (wide ? 496 - top : 384) / (hi - LO), floor = top + (hi - LO) * S, Y = function (v) { return top + (hi - v) * S; },
    rw = wide ? 58 : 45, rx = wide ? 26 : 3, sx = wide ? 345 : 178, tx = wide ? 640 : 342, sc = (wide ? 1 : .6) * (lv === 'gold' ? .92 : 1), n = 0, bad = [], tries = 0, miss = 0, busy = true, e, pos = 0, rot = 0, bob = 0, cargo = {t: [], w: []}, order = [], known = {}, lines = [], flag = null, trail = [], cx = wide ? 712 : 392, friends = 0, seen = {};
  var bg = g.svg(backdrop(W, H, Y(0), floor, wide, cx) + '<g class="dd-raft"></g><g class="dd-lev"></g><g class="dd-prize"></g><g class="dd-haz"></g><g class="dd-trail"></g><g class="dd-sub">' + '<g class="dd-body"><g class="dd-cargo"></g>' + sub(g.creature('captain', {tone: 'teal', mood: 'happy', body: 'blob', top: 'tuft', eyes: 2})) + '</g></g><path class="dd-front" d="' + wave(Y(0) + 7, 8, rx + rw + 8) + '" fill="none" stroke="#fff" stroke-width="5" opacity=".75" stroke-linecap="round"/>' + ruler() + '<g class="dd-tag"></g><g class="dd-sum"></g>');
  function el(c) { return bg.querySelector('.dd-' + c); }
  var subG = el('sub'), body = el('body'), cg = el('cargo'), tag = el('tag'), lev = el('lev'), trailG = el('trail'), prizeG = el('prize'), rotor = el('rotor'), prop = el('prop'), sumG = el('sum'), sumWas = '';
  var pal = g.div('dd-pal', '', tx - 60, 0, 120, 100), panel = g.div('dd-panel', '', wide ? 868 : 6, wide ? 14 : floor + 14, wide ? 316 : 408, wide ? 570 : H - floor - 16);
  function ruler() {
    var s = '<g ' + K + '3.5"><rect x="' + rx + '" y="' + (top - 17) + '" width="' + rw + '" height="' + ((hi - LO) * S + 32) + '" rx="13" fill="#FFF9E9"/><path d="M' + (rx + 2) + ' ' + Y(0) + 'h' + (rw - 4) + '" stroke="#F0719F" stroke-width="' + (S - 1) + '"/></g>', every = S < 19 ? 2 : 1;
    for (var v = LO; v <= hi; v++) s += (v % every ? '' : '<text x="' + (rx + rw - 15) + '" y="' + (Y(v) + (wide ? 6.5 : 5.2)) + '" text-anchor="end" font-size="' + (wide ? 19 : 15) + '" font-weight="700" fill="' + (v < 0 ? '#1A5E98' : v ? '#A4460A' : INK) + '">' + L.num(v) + '</text>') + '<path d="M' + (rx + rw - (v % every ? 7 : 11)) + ' ' + Y(v) + 'h' + (v % every ? 6 : 10) + '" ' + K + '2.5"/>'; return s;
  }

  /* ── motion ── */
  function tween(ms, f) {
    if (g.still) { f(1); return g.wait(ms * .7); }
    return new Promise(function (res) { var t = 0, off = g.loop(function (dt) { t = Math.min(1, t + dt * 1000 / ms); f(t < .5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2); if (t >= 1) { off(); res(); } }); });
  }
  function place() {
    var y = Y(pos) + (g.still || busy ? 0 : Math.sin(bob * 1.7) * 2);
    subG.setAttribute('transform', 'translate(' + sx + ' ' + y + ') scale(' + sc + ')'); body.setAttribute('transform', 'rotate(' + rot + ')');
    var nice = L.num(Math.round(pos) + 0), w = wide ? 58 : 46, h = wide ? 38 : 28;
    tag.innerHTML = '<path d="M' + (rx + rw) + ' ' + Y(pos) + 'H' + (sx - 128 * sc) + '" ' + K + '3" stroke-dasharray="3 8" stroke-linecap="round"/>' + G(rx + rw / 2, Y(pos)) + '<rect x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '" rx="' + h / 2.4 + '" fill="#FFD84F" ' + K + '3.5"/><text y="' + (wide ? 9 : 7) + '" text-anchor="middle" font-size="' + (wide ? 26 : 20) + '" font-weight="700" fill="' + INK + '">' + nice + '</text></g>';
    rotor.style.opacity = pos > .3 && !rot ? 1 : 0; if (!wide) tag.firstChild.style.opacity = .5; tally();
  }
  function tally() { // the cargo counted on the sand: tanks take away weights is always the place of the sub
    var t = cargo.t.length, w = cargo.w.length, k = !wide || cg.style.opacity === '0' ? '' : t + ',' + w; if (k === sumWas) return; sumWas = k;
    sumG.innerHTML = k && G(420, 556) + '<rect x="-190" y="-26" width="380" height="52" rx="18" fill="#FFF9E9" ' + K + '3.5"/>' + G(-150, 1, .95) + piece('t') + '</g>' + G(-18, 1, .95) + piece('w') + '</g><g font-size="26" font-weight="700" fill="' + INK + '" text-anchor="middle"><text x="-108" y="9">' + t + '</text><text x="-62" y="9">' + M + '</text><text x="22" y="9">' + w + '</text><text x="70" y="9">=</text><text x="126" y="9">' + L.num(t - w) + '</text></g></g>';
  }
  g.loop(function (dt) { bob += dt; tally(); if (!busy) place(); if (!g.still) prop.setAttribute('transform', 'translate(0 2) scale(1 ' + Math.cos(bob * (busy ? 22 : 7)).toFixed(3) + ') translate(0 -2)'); });
  var COL = [3, 4, 2, 5, 1, 6, 0, 7];
  function spot(k, i) { var row = Math.floor(i / 8), c = COL[i % 8]; return {x: (c - 3.5) * 27, y: k === 't' ? -52 - row * 29 : 51 + row * 28}; }
  function make(k) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.innerHTML = piece(k); cg.appendChild(p); return p; }
  function put(p, a) { p.setAttribute('transform', 'translate(' + a.x + ' ' + a.y + ')'); }
  function addOne(k, ms) { var p = make(k), to = spot(k, cargo[k].length), fr = {x: to.x + (k === 't' ? 60 : -60), y: to.y + (k === 't' ? 190 : -190)}; cargo[k].push(p); put(p, g.still ? to : fr); if (!g.still) tween(ms, function (t) { put(p, {x: fr.x + (to.x - fr.x) * t, y: fr.y + (to.y - fr.y) * t}); }); }
  function outOne(k) { var i = cargo[k].length - 1, p = cargo[k].pop(), fr = spot(k, i), d = k === 't' ? -1 : 1; if (g.still) { p.remove(); return; } tween(800, function (t) { put(p, {x: fr.x + t * 60 * (i % 2 ? 1 : -1), y: fr.y + d * 230 * t}); p.style.opacity = 1 - t * t; }).then(function () { p.remove(); }); }
  function setCargo(t, w) { cargo = {t: [], w: []}; cg.innerHTML = ''; ['t', 'w'].forEach(function (k) { for (var i = 0; i < (k === 't' ? t : w); i++) { var p = make(k); put(p, spot(k, i)); cargo[k].push(p); } }); }
  function arrow(col, a, b) {
    if (Math.abs(a - b) < .15) return ''; var x = rx + rw + (wide ? 18 : 10) + col * (wide ? 19 : 11), y1 = Y(a), y2 = Y(b), d = y2 > y1 ? 1 : -1, q = wide ? 8 : 6, p = 'M' + x + ' ' + y1 + 'V' + (y2 - d * 3) + 'M' + (x - q) + ' ' + (y2 - d * q - d * 2) + 'L' + x + ' ' + (y2 - d * 1) + 'L' + (x + q) + ' ' + (y2 - d * q - d * 2);
    return '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '" stroke="#fff" stroke-width="' + (wide ? 11 : 8) + '"/><path d="' + p + '" stroke="' + (d < 0 ? '#E0671B' : '#174C82') + '" stroke-width="' + (wide ? 5 : 3.6) + '"/></g>';
  }
  function drawTrail(now) { trailG.innerHTML = trail.concat(now || []).map(function (a) { return arrow(a[0], a[1], a[2]); }).join(''); }
  function slide(a, b, ms, col) { return tween(ms, function (t) { var was = pos; pos = a + (b - a) * t; if ((was > 0) !== (pos > 0) && Math.abs(was - pos) < 3) g.sfx('whoosh'); if (col != null) drawTrail([[col, trail.from, pos]]); place(); }); }

  /* one card, shown as it really happens. Resolves '' or the name of the problem. */
  async function move(c, k) {
    var from = pos, r = act(pos, c), end = Math.max(LO, Math.min(hi, r)), i, ms; trail.from = from;
    if (c.op === '+' || c.op === '-') {
      var add = c.op === '+', it = c.n > 0 ? 't' : 'w', name = c.n > 0 ? 'air tank' : 'weight', q = Math.abs(c.n), d = r > from ? 1 : -1, few = q - cargo[it].length;
      if (!add && few > 0) {
        g.say('Not enough ' + name + 's. ' + few + (few > 1 ? ' pairs' : ' pair') + ' first: +1 and ' + M + '1 make 0.');
        for (i = 0; i < few; i++) { addOne('t', 300); addOne('w', 300); g.sfx('pop'); await g.wait(190); } await g.wait(650);
      }
      g.say(q + ' ' + name + (q > 1 ? 's ' : ' ') + (add ? (q > 1 ? 'come in' : 'comes in') : (q > 1 ? 'go out' : 'goes out')) + '. The sub ' + (d > 0 ? 'goes up.' : 'goes down.'));
      ms = Math.max(200, Math.min(430, 2400 / q)); await g.wait(260);
      for (i = 0; i < q; i++) { if (pos === end) break; if (add) addOne(it, ms * .8); else outOne(it); g.sfx('tick'); await slide(pos, pos + d, ms, k); pos = Math.round(pos); }
      if (r !== end) return end === LO ? 'sand' : 'sky';
      var both = Math.min(cargo.t.length, cargo.w.length);
      if (both > 3) { g.say('+1 and ' + M + '1 make 0, so pairs cancel.'); while (both-- > 2) { outOne('t'); outOne('w'); await g.wait(110); } await g.wait(350); }
    } else {
      var times = Math.abs(c.n), back = c.n < 0, dive = from < 0, step = c.op === '*' ? Math.abs(from) : Math.abs(from) / times, dir = (dive ? -1 : 1) * (back ? -1 : 1);
      if (!from) { g.say(c.op === '*' ? '0 has no trip to repeat. It stays at 0.' : '0 has no trip to share. It stays at 0.'); await g.wait(1100); return ''; }
      cg.style.opacity = 0; g.say(L.num(from) + ' is a trip ' + (dive ? 'down' : 'up') + '. Go to 0, nose ' + (dive ? 'down.' : 'up.'));
      await slide(from, 0, 600); await tween(350, function (t) { rot = (dive ? 90 : -90) * t; place(); }); drawTrail([[k, 0, from]]); await g.wait(500);
      if (c.op === '/') {
        if (r % 1) { g.say(Math.abs(from) + ' steps do not share into ' + times + ' equal parts.'); await g.wait(1500); rot = 0; cg.style.opacity = 1; pos = from; place(); return 'share'; }
        g.say('Share the trip into ' + times + '. Drive ' + (back ? 'BACKWARDS' : 'forwards') + ' for 1 part.'); trailG.innerHTML = Array.from({length: times}, function (_, j) { return arrow(k, (dive ? -1 : 1) * step * j, (dive ? -1 : 1) * step * (j + 1)); }).join(''); g.sfx('tick'); await g.wait(1300); trailG.innerHTML = '';
      } else { g.say('Drive ' + (back ? 'BACKWARDS' : 'forwards') + (times > 1 ? ' ' + times + ' times, ' : ' once, ') + step + (step > 1 ? ' steps' : ' step') + (times > 1 ? ' each time.' : '.')); await g.wait(700); }
      drawTrail(); var laps = c.op === '*' ? times : 1;
      for (i = 0; i < laps; i++) { var a = pos, b = a + dir * step, stop = Math.max(LO, Math.min(hi, b)); trail.from = a; g.sfx(dir > 0 ? 'up' : 'down'); await slide(a, stop, Math.max(420, step * 130), k); trail.push([k, a, stop]); pos = stop; if (stop !== b) { rot = 0; cg.style.opacity = 1; setCargo(Math.max(0, pos), Math.max(0, -pos)); place(); return stop === LO ? 'sand' : 'sky'; } await g.wait(180); }
      await tween(300, function (t) { rot = (dive ? 90 : -90) * (1 - t); place(); }); rot = 0; setCargo(Math.max(0, pos), Math.max(0, -pos)); cg.style.opacity = 1; place();
      g.say(Math.abs(pos) + (pos > 0 ? ' air tank' : ' weight') + (Math.abs(pos) > 1 ? 's hold' : ' holds') + ' the sub at ' + L.num(pos) + ' now.'); await g.wait(900); return '';
    }
    trail.push([k, from, pos]); drawTrail(); return '';
  }

  /* ── panel: log of calculations, cards, the Dive button ── */
  function cardHTML(c, attr, cls) {
    var aid = (lv === 'bronze' || lv === 'silver' && n < 5) && /[+-]/.test(c.op);
    return '<button type="button" class="dd-card ' + (cls || '') + '" ' + attr + ' style="--c:#' + {'+': 'FFE38A', '-': 'BFDDF7', '*': 'F8C3DB', '/': 'BDE6C7'}[c.op] + '"><b>' + face(c).replace(' ', '&#8201;') + '</b>' + (aid ? '<small>' + pic(c.n > 0 ? 't' : 'w') + (c.op === '+' ? 'in' : 'out') + '</small>' : '') + '</button>';
  }
  function draw() {
    var p = e.s, ls = [], i, c, r;
    if (e.a) ls = lines.length ? lines : [eq(e.s, e.c)];
    else for (i = 0; i < e.k; i++) { c = e.hand[order[i]]; if (!c) break; r = known[order.slice(0, i + 1).join()]; ls.push(eq(i && known[order.slice(0, i).join()] == null ? null : p, c, r)); p = r; }
    var h = '<div class="dd-log' + (ls.length > 2 ? ' many' : '') + (e.k > 3 ? ' four' : '') + '"><h3>Dive log</h3>' + (ls.length ? ls.map(function (x) { return '<p>' + x + '</p>'; }).join('') : '<p class="em">Start at ' + L.num(e.s) + '</p>') + '</div>';
    if (e.a) h += '<div class="dd-one"><span class="dd-chip">' + L.num(e.s) + '</span>' + cardHTML(e.c, 'tabindex="-1" disabled') + '</div><div class="dd-nudge"><button type="button" class="llg-key" data-n="1" aria-label="Move your friend up 1">▲ Up</button><button type="button" class="llg-key" data-n="-1" aria-label="Move your friend down 1">▼ Down</button></div>';
    else {
      h += '<div class="dd-plan' + (e.k > 3 ? ' four' : '') + '"><span class="dd-chip">' + L.num(e.s) + '</span>'; for (i = 0; i < e.k; i++) h += e.hand[order[i]] ? cardHTML(e.hand[order[i]], 'data-out="' + i + '" aria-label="Take back ' + L.text(face(e.hand[order[i]])) + '"', 'in') : '<span class="dd-slot">' + (i + 1) + '</span>';
      h += '</div><div class="dd-hand n' + e.hand.length + '">' + e.hand.map(function (c, i) { return cardHTML(c, 'data-h="' + i + '"' + (order.indexOf(i) >= 0 ? ' disabled' : ''), order.indexOf(i) >= 0 ? 'gone' : ''); }).join('') + '</div>';
    }
    panel.innerHTML = h + '<button type="button" class="llg-key llg-key--main dd-go" data-go' + (!busy && ready() ? '' : ' disabled') + '>Dive!</button>';
    panel.className = 'dd-panel' + (busy ? ' busy' : '') + (e.a ? ' a' : '');
  }
  function ready() { return e.a ? flag != null : order.filter(function (x) { return x != null; }).length === e.k; }
  function level(v) { lev.innerHTML = v == null ? '' : '<path d="M' + (rx + rw + 4) + ' ' + Y(v) + 'H' + (tx - (wide ? 52 : 34)) + '" stroke="#fff" stroke-width="' + (wide ? 4 : 3) + '" stroke-dasharray="12 9" stroke-linecap="round"/>'; }
  function mate(mood) {
    var v = flag == null ? 0 : flag; pal.innerHTML = '<div class="dd-mate' + (flag == null ? ' wait' : '') + '"><b>' + (flag == null ? '?' : L.num(flag)) + '</b>' + g.creature('mate' + n + tries, {tone: L.teamTones[(n + tries) % 6], mood: mood || (flag == null ? 'happy' : 'glad')}) + '<svg viewBox="0 0 100 34" class="dd-ring"><ellipse cx="50" cy="16" rx="45" ry="12" fill="#fff" ' + K + '5"/><path d="M14 10l14 4-6 9-14-4zM86 10l-14 4 6 9 14-4zM42 20h16v8H42z" fill="#F0719F"/></svg></div>'; pal.style.top = Y(v) - 50 + 'px'; level(flag); pal.style.display = '';
  }
  function setFlag(v) { v = Math.max(LO, Math.min(hi, v)); if (busy || !e.a || v === flag) return; var was = flag; flag = v; g.sfx('tick'); mate(); if (was == null) draw(); }

  /* ── rounds ── */
  function next(again) {
    if (n >= ROUNDS) return g.end({line: 'The sub is home, with ' + (ROUNDS - bad.length) + ' of ' + ROUNDS + ' dives right first time.', pic: '<svg viewBox="-140 -120 280 220">' + sub(g.creature('captain', {tone: 'teal', mood: 'glad', body: 'blob', top: 'tuft', eyes: 2})).replace('class="dd-rotor"', 'opacity="0"') + '</svg>'});
    var kind = PLAN[lv][n], r = g.rng; if (!again) { tries = 0; miss = 0; }
    if (kind === 'A') { do e = orderA(r, lv, n); while (act(e.s, e.c) < LO + 1 || act(e.s, e.c) > hi - 1 || e.s < LO + 1 || seen[eq(e.s, e.c)]); seen[eq(e.s, e.c)] = 1; e.a = true; e.t = act(e.s, e.c) + 0; } else e = kind === 'B' ? pickOne(r, lv) : plan(r, lv, kind, hi, n);
    if (!e.a) e.sol = solve(e, hi);
    flag = null; known = {}; order = []; g.dots(n, ROUNDS, bad); reset(); prizeG.innerHTML = ''; el('haz').innerHTML = '';
    if (e.a) mate(); else { pal.style.display = 'none'; showPrize(); }
    busy = false; draw(); tell();
  }
  function tell() { g.say(e.a && !n && !tries ? {bronze: 'Each tank lifts by 1.', silver: 'A weight pulls down by 1. Now weights go out.', gold: face(e.c) + ' makes the trip from 0 ' + (e.c.n === 2 ? 'two' : 'three') + ' times.'}[lv] + ' Drag your friend to the stop.' : e.a ? 'Where will the sub stop? Drag your friend there, then dive.' : e.haz.length ? 'Use ' + e.k + ' cards in order. Do not stop at the pufferfish.' : e.k === 1 ? 'Which card takes the sub to the treasure?' : miss ? 'Tap a card in your plan to take it back. Then change it.' : 'Use ' + e.k + ' cards to stop at the treasure.'); }
  function reset() { // back to the start, with a few spare pairs on board so there is something to take away
    pos = e.s; rot = 0; var x = e.a && /[+-]/.test(e.c.op) ? e.c.op === '-' ? Math.max(0, Math.min(3, e.c.n > 0 ? e.c.n - Math.max(0, e.s) : -e.c.n - Math.max(0, -e.s))) : 0 : 2;
    if (lv === 'gold') x = 0; setCargo(Math.max(0, e.s) + x, Math.max(0, -e.s) + x); trail = []; lines = []; drawTrail(); cg.style.opacity = 1; place();
  }
  function fish(v, up) { return G(sx + (wide ? 176 : 96), Y(v), wide ? 1 : .7) + puffer(up) + '</g>'; }
  function showPrize() {
    var t = e.t, k = wide ? 1 : .72, led = t < 0 ? '<path d="M' + (tx - 56 * k) + ' ' + (Y(t) + 26 * k) + 'q' + 60 * k + ' -8 ' + (cx + 40 - tx + 56 * k) + ' 0v' + 34 * k + 'q-50 2-70-8t-' + 60 * k + '-6q-18-4-18-20z" fill="#7B73BE" ' + K + '3.5" stroke-linejoin="round"/>' : '';
    prizeG.innerHTML = led + G(tx, Y(t), k) + prize(n, t) + '</g>' + G(tx + (wide ? 62 : 44), Y(t) - (wide ? 34 : 26)) + '<rect x="' + (wide ? -30 : -22) + '" y="-17" width="' + (wide ? 60 : 44) + '" height="34" rx="14" fill="#fff" ' + K + '3"/><text y="8" text-anchor="middle" font-size="' + (wide ? 25 : 20) + '" font-weight="700" fill="' + INK + '">' + L.num(t) + '</text></g>';
    el('haz').innerHTML = e.haz.map(function (v) { return fish(v); }).join(''); level(t);
  }
  function hopIn(from, node) { return tween(520, function (t) { var x = (sx + 45 * sc - tx) * t, y = -Math.sin(t * Math.PI) * 46, s = 1 - t * .75; if (node === pal) { pal.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; } else node.setAttribute('transform', 'translate(' + (tx + x) + ' ' + (Y(from) + y) + ') scale(' + s * (wide ? 1 : .72) + ')'); }); }
  function raft() { if (!wide) return; friends++; el('raft').innerHTML = G(790, Y(0) + 4) + '<g class="llg-bob">' + Array.from({length: friends}, function (_, i) { return G(-52 + i * 12.5, -34 - i % 2 * 7, .27) + inner(g.creature('crew' + i, {tone: L.teamTones[i % 6], mood: 'glad'})) + '</g>'; }).join('') + '<path d="M-66-6H66L50 18H-50z" fill="#F0719F" ' + K + '3.5" stroke-linejoin="round"/></g></g>'; }

  async function dive() {
    if (busy || g.paused || !ready()) return; busy = true; reset(); draw(); g.sfx('whoosh');
    if (e.a) {
      await move(e.c, 0); lines = [eq(e.s, e.c, e.t)]; draw(); await g.wait(250); var ok = flag === e.t; if (!tries) { g.log({ok: ok, q: L.num(e.s) + ' ' + face(e.c) + ' = ?', a: L.num(e.t), you: L.num(flag), why: L.text(reason(e.s, e.c, e.t)), skill: e.c.op + (e.c.n < 0 ? 'neg' : '')}); if (!ok) bad.push(n); }
      if (ok) { g.ok(tx, Y(flag), L.num(e.t)); await hopIn(flag, pal); pal.style.display = 'none'; pal.style.transform = ''; level(null); raft(); await g.feedback({ok: true, title: L.text(eq(e.s, e.c, e.t)), why: reason(e.s, e.c, e.t), next: n === ROUNDS - 1 ? 'Finish' : 'Next dive'}); n++; return next(); }
      g.no(); mate('sad'); tries++; await g.feedback({ok: false, title: 'It stopped at ' + L.num(e.t) + ', not ' + L.num(flag) + '.', why: slip(e.s, e.c, e.t, flag), next: tries < 2 ? 'Try one like it' : 'Next dive'});
      if (tries < 2) return next(true); n++; return next();
    }
    var trouble = '', i, from, c;
    for (i = 0; i < e.k; i++) {
      from = pos; c = e.hand[order[i]]; trouble = await move(c, i); if (trouble) break;
      known[order.slice(0, i + 1).join()] = pos; draw(); await g.wait(i < e.k - 1 ? 550 : 250);
      if (i < e.k - 1 && e.haz.indexOf(pos) >= 0) { trouble = 'puffer'; break; }
    }
    if (!trouble && e.haz.indexOf(pos) >= 0) trouble = 'puffer';
    var good = !trouble && pos === e.t;
    if (good || !miss) { if (!miss) { var w = e.sol[0]; g.log({ok: good, q: 'Start at ' + L.num(e.s) + '. Reach ' + L.num(e.t) + ' with ' + e.k + (e.k > 1 ? ' cards: ' : ' card: ') + e.hand.map(face).join(' , '), a: chain(w), why: e.haz.length ? 'It must not stop at ' + L.num(e.haz[0]) + '.' : ''}); if (!good) bad.push(n); } }
    if (good) {
      g.ok(tx, Y(e.t), 'Found it!'); await hopIn(e.t, prizeG.querySelectorAll('g')[0]); raft(); prizeG.innerHTML = ''; level(null);
      await g.feedback({ok: true, title: e.k > 1 ? 'You stopped at exactly ' + L.num(e.t) + '.' : L.text(eq(e.s, c, e.t)), why: e.k > 1 ? order.map(function (h, i) { return eq(i ? known[order.slice(0, i).join()] : e.s, e.hand[h], known[order.slice(0, i + 1).join()]); }).join(', then ') : reason(e.s, c, e.t), next: n === ROUNDS - 1 ? 'Finish' : 'Next dive'}); n++; return next();
    }
    miss++; g.no(); g.sfx('bump'); if (trouble === 'puffer') { el('haz').innerHTML = fish(pos, 1); }
    var far = act(from, c), gap = Math.abs(e.t - pos), up = e.t > pos, T = {
      sand: ['Bump! The sea is not that deep.', L.text(eq(from, c, far)) + ' is below the sand at ' + L.num(LO) + '.'], sky: ['Too high! That is above the clouds.', L.text(eq(from, c, far)) + '. The top is ' + hi + '.'],
      share: ['That does not share equally.', L.num(from) + ' ' + face(c) + ' is not a whole number. Use this card at another place in your plan.'], puffer: ['You woke the pufferfish at ' + L.num(pos) + '.', 'You can pass it, but not stop there. Change the order, or a card.']
    }[trouble] || ['You stopped at ' + L.num(pos) + '. The treasure is at ' + L.num(e.t) + '.', pos === -e.t ? 'Right distance, wrong side of 0. × or ÷ by a negative number moves you to the other side.' : e.k === 1 && act(e.s, c) - e.s === e.s - e.t ? reason(e.s, c, pos) + ' You need the opposite.' : 'You need ' + gap + ' more ' + (up ? 'up. Tanks in or weights out lift the sub.' : 'down. Weights in or tanks out sink the sub.')];
    var help = miss > 1 && e.k > 1 ? 'Hint: one good plan starts with <b>' + face(e.hand[e.sol[0].u[0]]) + '</b>.' : '';
    await g.feedback({ok: false, title: T[0], why: T[1], show: help, next: 'Try again'}); var keep = known; reset(); known = keep; order = e.k === 1 ? [] : order; showPrize(); busy = false; draw(); tell();
  }
  function chain(w) { return w.u.map(function (h, i) { return L.text(eq(i ? w.st[i - 1] : e.s, e.hand[h], w.st[i])); }).join(', then '); }
  function reason(p, c, r) {
    var q = Math.abs(c.n), pl = q > 1 ? 's' : '';
    if (c.op === '+') return c.n > 0 ? 'Adding ' + q + ' tank' + pl + ' lifts the sub ' + q + '.' : 'Adding ' + q + ' weight' + pl + ' makes it heavier, so it sinks ' + q + '. + (' + M + q + ') is the same as ' + M + ' ' + q + '.';
    if (c.op === '-') return c.n > 0 ? 'Taking away ' + q + ' tank' + pl + ' sinks the sub ' + q + '.' : 'Taking away ' + q + ' weight' + pl + ' makes it lighter, so it goes up ' + q + '. ' + M + ' (' + M + q + ') is the same as + ' + q + '.';
    var minus = (p < 0) + (c.n < 0), sg = minus === 1 ? 'One negative number: the answer is negative.' : minus ? 'Two negative numbers: the answer is positive.' : 'Both positive: the answer is positive.';
    return (p < 0 ? 'Nose down' : 'Nose up') + ', driving ' + (c.n < 0 ? 'backwards' : 'forwards') + ': it goes ' + (r > 0 ? 'up' : 'down') + ' from 0. ' + sg;
  }
  function slip(p, c, r, f) {
    var x = /[*\/]/.test(c.op), d = Math.abs(r - p), word = r > p ? 'up' : 'down';
    if (x) return f === -r ? 'Right distance from 0, wrong side. ' + reason(p, c, r) : c.op === '*' && f === p + c.n ? 'That is ' + L.num(p) + ' + ' + (c.n < 0 ? '(' + L.num(c.n) + ')' : c.n) + '. × ' + (c.n < 0 ? '(' + L.num(c.n) + ')' : c.n) + ' repeats the trip from 0. ' + reason(p, c, r) : reason(p, c, r) + ' ' + eq(p, c, r) + '.';
    if (f - p === p - r) return 'That is the other way. ' + (c.op === '-' && c.n > 0 && p < 0 ? 'Two minus signs make a plus only when they meet, as in ' + M + ' (' + M + c.n + '). Here ' + c.n + ' tanks leave, so it sinks.' : reason(p, c, r));
    if (Math.abs(f - r) === 1) return 'Very close. Count the moves, not the start: the first move from ' + L.num(p) + ' lands on ' + L.num(p + (r > p ? 1 : -1)) + '.';
    if (f === -r) return 'Right number, wrong side of 0. From ' + L.num(p) + ', go ' + d + ' ' + word + '.';
    return reason(p, c, r) + ' From ' + L.num(p) + ', go ' + d + ' ' + word + (p < 0 !== r < 0 && p && r ? ': ' + Math.abs(p) + ' to reach 0, then ' + Math.abs(r) + ' more.' : '.');
  }

  /* ── input ── */
  function add(i) { if (busy || g.paused || e.a || !e.hand[i] || order.indexOf(i) >= 0) return; if (e.k === 1) order = [i]; else { for (var j = 0; j < e.k && order[j] != null; j++); if (j === e.k) { g.no(); g.say('The plan is full. Tap a card in it to take it back.'); return; } order[j] = i; } g.sfx('pop'); draw(); }
  g.on(panel, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
    if ('go' in d) dive(); else if (d.h) add(+d.h); else if (d.out && !busy) { order.splice(+d.out, 1); g.sfx('pop'); draw(); } else if (d.n) setFlag((flag == null ? 0 : flag) + +d.n);
  });
  function at(p) { return Math.round(hi - (p.y - top) / S); }
  g.drag(pal, {can: function () { return !busy && e.a; }, move: function (p) { setFlag(at(p)); }, end: function (p, moved) { if (!moved && flag == null) setFlag(0); }});
  g.on(bg, 'click', function (ev) { var p = g.pt(ev); if (e.a && !busy && p.y < floor + 12 && p.x < cx + 60) setFlag(at(p)); });
  g.key = function (k) { if (e.a && k === 'ArrowUp') setFlag((flag || 0) + 1); else if (e.a && k === 'ArrowDown') setFlag((flag || 0) - 1); else if (/^[1-5]$/.test(k)) add(+k - 1); else if (k === 'Backspace' && !busy) { order.pop(); draw(); } else if (k === 'Enter' && document.activeElement.tagName !== 'BUTTON') dive(); };
  g.bot = function (wrong) {
    if (busy) return false;
    if (e.a) { setFlag(wrong ? Math.max(LO, Math.min(hi, 2 * e.s - e.t === e.t ? e.t + 1 : 2 * e.s - e.t)) : e.t); dive(); return true; }
    order = e.sol[0].u.slice(); if (wrong) { order = []; routes(e.s, e.hand, e.k, 99, [], function (u, st) { if (st[e.k - 1] !== e.t) order = u.slice(); }); if (!order.length) order = e.sol[0].u.slice(); } draw(); dive(); return true;
  };
  g._dd = function () { return e; };
  next();
}

document.head.appendChild(L.h('style', '', '.dd-cloud{animation:ddDrift 26s ease-in-out infinite alternate}@keyframes ddDrift{to{transform:translateX(46px)}}.dd-gull{animation:llgBob 3s ease-in-out infinite}.dd-weed{transform-box:fill-box;transform-origin:50% 100%;animation:ddSway 4.4s ease-in-out infinite alternate}@keyframes ddSway{from{rotate:-5deg}to{rotate:6deg}}.dd-fish{animation:ddSwim 19s ease-in-out infinite alternate}@keyframes ddSwim{from{transform:translateX(-40px)}to{transform:translateX(120px)}}.dd-fish.back{animation-direction:alternate-reverse}.dd-bub{animation:ddUp 9s linear infinite}@keyframes ddUp{to{transform:translateY(-250px);opacity:0}}.dd-spin{transform-box:fill-box;transform-origin:center;animation:ddSpin .22s linear infinite alternate}@keyframes ddSpin{from{transform:scaleX(.35)}}.dd-rotor{transition:opacity .25s}.dd-cargo{transition:opacity .25s}.dd-front{animation:ddWave 5s ease-in-out infinite alternate;pointer-events:none}@keyframes ddWave{to{transform:translateX(44px)}}' +
  '.dd-mate{position:relative;width:78px;margin:auto}.dd-mate .llg-creature{width:74px;margin:auto}.dd-mate b{position:absolute;z-index:2;right:-44px;top:14px;min-width:54px;padding:3px 9px;border:3px solid #1F2A2E;border-radius:15px;background:#FFD84F;font-size:27px;line-height:1.15;text-align:center}.dd-mate.wait{animation:llgBob 1.3s ease-in-out infinite}.dd-ring{position:absolute;left:-8px;bottom:2px;width:94px}' +
  '.dd-panel{display:flex;flex-direction:column;gap:14px;}.dd-log{min-height:150px;padding:10px 18px 12px;border:3px solid #1F2A2E;border-radius:18px;background:#fff repeating-linear-gradient(transparent 0 41px,#DCE9F5 41px 42.5px);box-shadow:6px 6px 0 #1F2A2E}.dd-log h3{font-size:21px!important}.dd-log p{font:600 30px/1.4 Fraunces,serif;white-space:nowrap}.dd-log p b{color:#0B6B66}.dd-log.many p{font-size:26px;line-height:1.33}.dd-log .em{font-size:23px;color:#4A5458}.dd-log{flex:none}.dd-log.many.four{padding-block:8px;height:150px}.dd-log.many.four h3{display:none}' +
  '.dd-chip{display:grid;place-items:center;min-width:60px;height:60px;padding:0 8px;border:3px solid #1F2A2E;border-radius:50%;background:#FFD84F;font-size:27px;font-weight:700;line-height:1}.dd-plan,.dd-one{display:flex;align-items:center;justify-content:center;gap:9px}.dd-plan{padding:10px;border:3px solid #1F2A2E;border-radius:20px;background:#CFF0F3}.dd-plan.four{gap:6px;padding:8px 5px}.dd-plan.four .dd-chip{min-width:46px;height:46px;padding:0 3px;font-size:21px}.dd-plan.four .dd-card.in{flex:1 1 auto;padding:3px 1px}.dd-plan.four .dd-card.in b{font-size:19px}.dd-slot{display:grid;place-items:center;flex:1;max-width:120px;height:62px;border:3px dashed #1F2A2E;border-radius:14px;background:rgba(255,255,255,.6);font:700 24px Fraunces,serif;color:#5C6366}' +
  '.dd-card{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:66px;padding:5px 8px;border:3px solid #1F2A2E;border-radius:14px;background:var(--c);box-shadow:0 5px 0 #1F2A2E;cursor:pointer;transition:transform .12s}.dd-card b{font:700 29px/1.1 Fraunces,serif;white-space:nowrap}.dd-card small{display:flex;align-items:center;gap:4px;font-size:18px;font-weight:700;line-height:1}.dd-card:not(:disabled):hover{transform:translateY(-4px)}.dd-card:disabled{cursor:default}.dd-card.gone{opacity:.28;box-shadow:none}.dd-card.in{flex:1;max-width:120px;min-height:62px;padding:3px 4px}.dd-card.in b{font-size:24px}.dd-card.in small{display:none}.dd-pc{width:20px;height:24px}.dd-one .dd-card{min-width:150px;min-height:92px}.dd-one .dd-card b{font-size:40px}.dd-hand{display:grid;grid-template-columns:1fr 1fr;gap:13px}.dd-hand.n5 .dd-card:last-child{grid-column:1/3}.dd-nudge{display:flex;gap:12px}.dd-nudge .llg-key{flex:1}.dd-go{font-size:26px!important;color:#fff!important}.dd-go:disabled{opacity:1;background:#E9E2D2;color:#4A5458!important;border-style:dashed}.dd-panel.busy .dd-hand,.dd-panel.busy .dd-nudge{opacity:.45}' +
  '@container (max-width:640px){.dd-log,.dd-plan,.dd-chip,.dd-slot,.dd-card{border-width:2.5px}.dd-panel{gap:7px}.dd-log{min-height:0;height:37px;display:flex;align-items:center;justify-content:center;gap:14px;padding:0 8px;border-radius:12px;box-shadow:none;background:#fff}.dd-log h3{display:none}.dd-log p,.dd-log .em{font-size:20px}.dd-log.many.four{height:50px;padding-block:0}.dd-log.many{height:50px;display:grid;grid-template-columns:auto auto;gap:0 16px}.dd-log.many p{font-size:17px;line-height:1.3}.dd-plan{padding:4px;gap:6px;border-radius:14px}.dd-chip{min-width:42px;height:42px;padding:0 4px;font-size:20px}.dd-slot{height:42px;font-size:18px}.dd-card{min-height:52px;padding:2px;box-shadow:0 3px 0 #1F2A2E}.dd-card b{font-size:21px}.dd-card small{font-size:15px}.dd-pc{width:14px;height:17px}.dd-card.in{min-height:42px}.dd-card.in b{font-size:19px}.dd-hand{grid-template-columns:repeat(4,1fr);gap:7px}.dd-hand.n5{grid-template-columns:repeat(5,1fr)}.dd-hand.n5 .dd-card:last-child{grid-column:auto}.dd-one .dd-card{flex-direction:row;gap:10px;min-width:150px;min-height:48px}.dd-one .dd-card b{font-size:27px}.dd-go{min-height:46px;font-size:21px!important}.dd-nudge .llg-key{min-height:46px;font-size:18px!important}.dd-mate{width:56px}.dd-mate .llg-creature{width:54px}.dd-mate b{right:-32px;top:6px;min-width:40px;padding:2px 5px;font-size:20px}.dd-ring{width:68px;left:-6px}}'));

L.game({
  id: 'deep-dive', name: 'Deep Dive', topic: 'Negative numbers', grades: '6 to 8', time: '8 min', tone: 'blue',
  goal: 'Your submarine carries air tanks (+1) and weights (' + M + '1). Move them in or out to stop at the right depth.',
  how: ['0 is the top of the sea. Below it, numbers are negative.', 'Tanks lift the sub by 1. Weights pull it down by 1.', 'Say where it will stop, or choose the cards. Then dive!'],
  levels: {bronze: '+ and ' + M + ' across zero', silver: 'Negatives in and out', gold: '×, ÷ and long plans'}, keys: 'Up and down arrows move your friend. 1 to 5 choose a card. Backspace takes one back. Enter dives.',
  sky: 'linear-gradient(#8FD3F4,#3269A4)', cover: function (L) {
    var c = function (s, o) { return inner(L.creature(s, o)); };
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice">' + backdrop(500, 460, 130, 400, false, 470).replace('scale(0.55)', 'scale(.8)') + '<g stroke="' + INK + '" stroke-width="4"><rect x="26" y="26" width="50" height="372" rx="14" fill="#FFF9E9"/><path d="M28 130h46" stroke="#F0719F" stroke-width="16"/><path d="M65 50v340" stroke-width="18" stroke-dasharray="3.5 22.5"/></g><g transform="translate(262 258) scale(1.18)"><g transform="translate(0 0)">' + [-40, -13, 14].map(function (x) { return '<g transform="translate(' + x + ' -52)">' + piece('t') + '</g>'; }).join('') + [-54, -27, 0, 27, 54].map(function (x) { return '<g transform="translate(' + x + ' 51)">' + piece('w') + '</g>'; }).join('') + '</g>' + sub(L.creature('captain', {tone: 'teal', mood: 'glad', body: 'blob', top: 'tuft', eyes: 2})).replace('class="dd-rotor"', 'opacity="0"') + '</g><g transform="translate(385 60) scale(.62)">' + c('gullpal', {tone: 'pink', mood: 'glad', body: 'cloud', top: 'antennae', eyes: 2}) + '</g><g transform="translate(330 356)">' + prize(0, -5) + '</g></svg>';
  }, start: start, gen: {A: orderA, B: pickOne, plan: plan, solve: solve, act: act, PLAN: PLAN, face: face}
});
})();
