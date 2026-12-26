/* Line Launch: straight line graphs. The player's line IS the flight path: a comet flies along y = mx + c exactly as it was set,
   catches the stars that lie on it and misses the ones that do not. The launcher shows one step only (or nothing), so the
   player has to think where the line goes next. Every puzzle is built from a line first, so it can always be solved. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, INK = '#1F2A2E', K = ' stroke="#1F2A2E" stroke-width="', ROUNDS = 8, XM = 6, YM = 5;

/* ── the maths ── */
function same(p, q, r, s) { return p * s === r * q; }
function norm(p, q) { var d = L.gcd(p, q); if (q < 0) d = -d; return [p / d, q / d]; }
function lattice(p, q, c) { for (var o = [], x = -XM; x <= XM; x++) { var y = p * x / q + c; if (y % 1 === 0 && Math.abs(y) <= YM) o.push([x, y]); } return o; }
function onLine(l, s) { return Math.abs((s[0] - l.x) * l.dy - (s[1] - l.y) * l.dx) < 1e-9; }
function off(l, s) { return Math.abs((s[0] - l.x) * l.dy - (s[1] - l.y) * l.dx) / Math.hypot(l.dx, l.dy); }
function gap(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function slope(p, q, c) { return {x: 0, y: c, dx: q, dy: p}; }
function pt(s) { return '(' + L.num(s[0]) + ', ' + L.num(s[1]) + ')'; }
function coef(p, q) { var n = norm(p, q), a = Math.abs(n[0]); return (p < 0 ? M : '') + (n[1] === 1 ? (a === 1 ? '' : a) : L.frac(a, n[1])); }
function grad(p, q) { var n = norm(p, q); return n[1] === 1 ? L.num(n[0]) : (p < 0 ? M : '') + L.frac(Math.abs(n[0]), n[1]); }
function eq(p, q, c) { var y = '<span class="lnl-nw">' + L.v('y') + ' = ', k = coef(p, q); return y + (!p ? '<b class="lnl-c">' + L.num(c) + '</b>' : (k ? '<b class="lnl-m">' + k + '</b>' : '') + L.v('x') + (c ? (c < 0 ? ' ' + M + ' ' : ' + ') + '<b class="lnl-c">' + Math.abs(c) + '</b>' : '')) + '</span>'; }
function sumEq(k) { return L.v('x') + ' + ' + L.v('y') + ' = ' + L.num(k); }

/* ── the puzzles: a list of kinds for each level, then one maker for each kind ── */
var PLAN = {
  bronze: ['plot', 'beam', 'origin', 'line', 'plot', 'beam', 'line', 'field'],
  silver: ['line', 'fall', 'frac', 'read', 'two', 'read', 'fallfrac', 'field'],
  gold: ['blind', 'par', 'blind', 'meet', 'perp', 'turn', 'meet', 'field']
};
function storms(r, R, l) { // storms wait where the usual slips would fly
  var p = R.p, q = R.q, c = R.c, bad = [[c, 1, p / q], [p < 0 ? -q : q, Math.abs(p) || 1, c], [-p, q, c], [p, q, -c]], o = [];
  if (R.kind === 'perp' || R.kind === 'par') bad.unshift([R.tr.q * (R.kind === 'par' ? -1 : 1), Math.abs(R.tr.p), c]);
  bad.forEach(b => {
    if (o.length > 1 || b[2] % 1 || !b[0]) return;
    var f = r.shuffle(lattice(b[0], b[1], b[2])).filter(s => s[0] && off(l, s) > 1.05 && (!R.tr || off(slope(R.tr.p, R.tr.q, R.tr.c), s) > 1.05) && R.stars.every(z => gap(z, s) > 1.45) && o.every(z => gap(z, s) > 1.9))[0];
    if (f) o.push(f);
  });
  return o;
}
var FR = [[1, 2], [1, 3], [2, 3], [3, 2], [1, 2], [3, 4], [1, 4]];
function make(r, level, kind, n, old) {
  for (var t = 0; t < 900; t++) {
    var R = {kind: kind, view: level === 'gold' ? 'none' : 'step', p: 1, q: 1, c: 0, storms: [], stars: []}, f, ls, i;
    if (kind === 'plot') {
      f = r.pick(n ? [[1, 1], [2, 1], [-1, 1], [-2, 1], [1, 2]] : [[1, 1], [2, 1]]); R.p = f[0]; R.q = f[1]; R.c = r.int(n ? -3 : 0, 3); ls = lattice(R.p, R.q, R.c).filter(s => s[0] !== s[1] && s[0] && s[1] && (n || s[0] > 0 && s[1] > 0));
      if (ls.length < 2) continue; R.pts = r.sample(ls, 2); if (gap(R.pts[0], R.pts[1]) < 2.5 || n && !(R.pts[0][0] < 0 && R.pts[1][1] < 0 || R.pts[1][0] < 0 && R.pts[0][1] < 0)) continue;
      R.stars = lattice(R.p, R.q, R.c); R.hide = 1; R.l = slope(R.p, R.q, R.c);
    } else if (kind === 'beam') {
      R.ax = n < 3 ? 'y' : r.pick(['x', 'x', 'y']); R.k = r.int(1, 4) * (n > 2 || r.chance(.5) ? r.pick([-1, 1]) : 1); ls = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter(v => Math.abs(v - R.k) > 0), 3).sort((a, b) => a - b);
      if (ls[2] - ls[0] < 5) continue; var X = R.ax === 'x'; R.stars = ls.map(v => X ? [R.k, v] : [v, R.k]); R.l = X ? {x: R.k, y: 0, dx: 0, dy: 1} : {x: 0, y: R.k, dx: 1, dy: 0};
      R.storms = [X ? [-R.k, R.k] : [R.k, -R.k], X ? [-R.k, -R.k + (R.k > 0 ? -1 : 1)] : [-R.k + (R.k > 0 ? -1 : 1), -R.k]].slice(0, n > 2 ? 2 : 1).filter(s => R.stars.every(z => gap(z, s) > 1.3));
    } else if (kind === 'field') {
      var a = one(), b = one(); if (!a || !b || same(a.p, a.q, b.p, b.q) && level !== 'gold') continue; if (a.p === b.p && a.q === b.q && a.c === b.c) continue;
      var A = slope(a.p, a.q, a.c), B = slope(b.p, b.q, b.c); a.s = a.s.filter(s => !onLine(B, s)); b.s = b.s.filter(s => !onLine(A, s)); if (a.s.length < 3 || b.s.length < 3) continue;
      R.stars = r.sample(a.s, 3).concat(r.sample(b.s, 3)); R.two = [a, b]; R.p = a.p; R.q = a.q; R.c = a.c;
    } else if (kind === 'meet') {
      var m = [[1, 1], [2, 1], [-1, 1], [-2, 1], [3, 1], [1, 2]], u = r.pick(m), v = n > 4 ? [-1, 1] : r.pick(m); if (same(u[0], u[1], v[0], v[1])) continue; if (n > 4 && u[0] < 0) continue;
      R.at = [r.pick([-4, -3, -2, 1, 2, 3, 4]), r.int(-4, 4)]; if (R.at[0] === R.at[1] || !R.at[1]) continue; var c1 = R.at[1] - u[0] * R.at[0] / u[1], c2 = R.at[1] - v[0] * R.at[0] / v[1]; if (c1 % 1 || c2 % 1 || !c1 || !c2 || Math.abs(c1) > 9 || Math.abs(c2) > 9) continue;
      R.a = {p: u[0], q: u[1], c: c1}; R.b = {p: v[0], q: v[1], c: c2, sum: n > 4};
    } else if (kind === 'par' || kind === 'perp' || kind === 'turn') {
      if (kind === 'turn') { R.kind = r.pick(['par', 'perp']); R.sign = 1; }
      f = r.pick([[2, 1], [3, 1], [-2, 1], [1, 2], [-1, 2], [-3, 1], [1, 3], [2, 3], [-3, 2]]); if (old && old.tr && same(old.tr.p, old.tr.q, f[0], f[1])) continue; R.tr = {p: f[0], q: f[1], c: r.int(-3, 3)};
      if (R.kind === 'par') { R.p = f[0]; R.q = f[1]; } else { R.p = f[0] < 0 ? f[1] : -f[1]; R.q = Math.abs(f[0]); }
      R.c = r.int(-4, 4); if (R.kind === 'par' && Math.abs(R.c - R.tr.c) < 2) continue; if (!R.c) continue; var T = slope(R.tr.p, R.tr.q, R.tr.c); ls = lattice(R.p, R.q, R.c).filter(s => s[0] && off(T, s) > 1.2); if (!ls.length) continue;
      if (R.kind === 'perp') { var x0 = (R.tr.c - R.c) / (R.p / R.q - R.tr.p / R.tr.q); if (Math.abs(x0) > 5 || Math.abs(R.p / R.q * x0 + R.c) > 4.4) continue; R.cross = [x0, R.p / R.q * x0 + R.c]; }
      R.stars = [r.pick(ls)]; R.l = slope(R.p, R.q, R.c); R.storms = storms(r, R, R.l).slice(0, 1);
    } else {
      if (kind === 'origin') { f = [r.pick([2, 2, 3]), 1]; R.lock = 1; R.view = 'full'; }
      else if (level === 'bronze') { f = [r.int(1, 3), 1]; R.c = r.pick([-3, -2, -1, 1, 2, 3]); if (n === 3 && R.c < 0) continue; }
      else if (kind === 'line') { f = [r.int(2, 3), 1]; R.c = r.pick([-3, -2, -1, 1, 2, 3]); }
      else if (kind === 'fall') { f = [-r.int(1, 3), 1]; R.c = r.pick([-2, -1, 1, 2, 3, 4]); }
      else if (kind === 'frac') { f = r.pick(FR); R.c = r.pick([-3, -2, -1, 1, 2, 3]); }
      else if (kind === 'fallfrac') { f = r.pick(FR); f = [-f[0], f[1]]; R.c = r.pick([-2, -1, 1, 2, 3]); }
      else if (kind === 'read') { f = n < 4 ? [r.pick([-2, -1, 2, 3]), 1] : r.pick(FR); if (n > 4 && r.chance(.5)) f = [-f[0], f[1]]; R.c = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]); R.view = 'none'; R.hide = 1; }
      else if (kind === 'two') { f = r.pick([[2, 1], [-2, 1], [3, 1], [1, 2], [-3, 1], [-1, 2]]); R.c = r.pick([-4, -3, -2, 2, 3, 4]); R.tag = 1; }
      else { f = n ? r.pick(FR.concat([[-3, 1], [-2, 1]])) : r.pick([[2, 1], [3, 1], [-2, 1], [-1, 1]]); if (n && f[1] > 1 && r.chance(.6)) f = [-f[0], f[1]]; R.c = r.pick([-4, -3, -2, 2, 3, 4]); }
      R.p = f[0]; R.q = f[1]; if (old && old.p === R.p && old.q === R.q && old.c === R.c || R.p === R.c * R.q) continue; ls = lattice(R.p, R.q, R.c).filter(s => (level !== 'bronze' || n !== 3 || s[0] >= 0) && (s[0] || level === 'bronze' || R.kind === 'read')); i = kind === 'two' ? 2 : 3; if (ls.length < i) continue;
      R.stars = R.hide ? ls : r.sample(ls, i).sort((a, b) => a[0] - b[0]); if (kind === 'two' && R.stars[1][0] - R.stars[0][0] < 2) continue; R.l = slope(R.p, R.q, R.c); if (!R.hide && kind !== 'origin') R.storms = storms(r, R, R.l); if (!R.hide && kind !== 'two' && kind !== 'origin' && level !== 'bronze' && !R.storms.length) continue;
    }
    return R;
  }
  function one() { var f = level === 'bronze' ? [r.int(1, 3), 1] : r.pick([[-1, 1], [-2, 1], [2, 1], [1, 2], [-1, 2], [1, 3], [-1, 3]]), c = r.int(-3, 3), s = lattice(f[0], f[1], c).filter(z => z[0] || level === 'bronze'); return s.length < 3 ? null : {p: f[0], q: f[1], c: c, s: s}; }
}

/* ── drawings ── */
var STAR = 'M0-17l5 11 12 1.4-9 8.2 2.5 12L0 9.8-10.5 15.6-8 3.6-17-4.6-5-6z';
function starArt(face) { return '<path d="' + STAR + '" fill="#FBD34D"' + K + '3" stroke-linejoin="round"/>' + (face === 0 ? '' : '<g fill="' + INK + '"><circle cx="-4.5" cy="-1" r="1.7"/><circle cx="4.5" cy="-1" r="1.7"/></g><path d="M-3 3.5q3 3 6 0" fill="none"' + K + '1.8" stroke-linecap="round"/>'); }
function stormArt() { return '<path class="lnl-bolt" d="M-3 8l-6 13h7l-3 12 13-17h-7l4-8z" fill="#FBD34D"' + K + '2.5" stroke-linejoin="round"/><path d="M-15 11c-9 0-12-13-2-15 0-13 20-16 24-5 11-3 17 9 10 16-2 3-5 4-9 4z" fill="#8C7BC9"' + K + '3" stroke-linejoin="round"/><path d="M-10-4l6 3M9-4L3-1"' + K + '2.5" stroke-linecap="round"/><g fill="' + INK + '"><circle cx="-5" cy="2" r="1.9"/><circle cx="4" cy="2" r="1.9"/></g>'; }
function cometArt(c) { c = c || ['#F5B8D3', '#FBE27D']; return '<g class="tail"><path d="M4-14Q-34-15-82-6-60-3-70 2-40 5-52 11-22 15 4 14z" fill="' + c[0] + '"' + K + '3" stroke-linejoin="round"/><path d="M2-7Q-22-7-46-1-22 7 2 7z" fill="#fff" opacity=".75"/></g><circle r="16" fill="' + c[1] + '"' + K + '3.2"/><g fill="' + INK + '"><circle cx="-4" cy="-3" r="2.3"/><circle cx="6" cy="-3" r="2.3"/></g><path d="M-3 3.5q4 5 8 0" fill="none"' + K + '2.4" stroke-linecap="round"/>'; }
function house(x, y, s, t, i) { var c = L.tones[t]; return '<g class="lnl-h" data-h="' + i + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + K + '3.2" stroke-linejoin="round"><path d="M16-58v-20h11v28" fill="#D9B992"/><path d="M-30 0v-42h60V0z" fill="' + c.soft + '"/><path d="M-38-40L0-74l38 34z" fill="' + c.wash + '"/><path d="M4 0v-24h15V0z" fill="' + c.ink + '"/><g class="w"><rect x="-22" y="-32" width="17" height="17" rx="2"/><path d="M-13.5-32v17M-22-23.5h17" stroke-width="2"/></g></g>'; }
function pines(a) { return a.map(p => '<path transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')" d="M-4 0v-10h-20l13-18h-8L-6-46h-5L0-68l11 22H6l13 18h-8l13 18H4V0z" fill="#3F9C86"' + K + '3" stroke-linejoin="round"/>').join(''); }
function planet(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') rotate(-14)"' + K + '4"><circle r="46" fill="#F6AC80"/><path d="M-43-16q42 15 86 0M-45 9q46 17 90-1" fill="none" stroke="#F9CDB0" stroke-width="9"/><circle r="46" fill="none"/><path d="M-44-9C-96 10-88 32-10 20S96-26 43-15" fill="none" stroke="#FBE27D" stroke-width="11"/><path d="M-44-15C-104 8-92 38-8 26S106-32 44-21M-43-4C-86 11-80 26-10 14S86-20 43-9" fill="none" stroke-width="3"/></g>'; }
function dust(r, W, H, n) { for (var s = '', i = 0; i < n; i++) s += '<circle class="lnl-tw" style="animation-delay:-' + (r() * 3).toFixed(1) + 's" cx="' + Math.round(r() * (W + 900) - 450) + '" cy="' + Math.round(r() * H) + '" r="' + (1.5 + r() * 2).toFixed(1) + '" fill="#fff"/>'; return s; }
function scene(W, H, wide) {
  var y = H, r = L.rng('sky'), a = '<g>' + dust(r, W, H - 130, 90) + '</g>' + (wide ? planet(1165, 60, .9) : '');
  if (wide) a += '<g' + K + '4" stroke-linejoin="round"><path d="M-600 520L-420 400-260 500-90 420 60 520 230 440 420 530 560 470 700 530 860 400 990 480 1110 390 1290 500 1460 410 1800 540V1300H-600z" fill="#A98BE0"/><path d="M826 426l34-26 36 23-18 12-15-9-16 14zM1078 412l32-22 38 23-22 13-14-10-14 12z" fill="#fff"/></g>' +
    '<path d="M-600 560Q-200 470 140 536T760 528T1280 516T1800 540V1300H-600z" fill="#7CC9B8"' + K + '4"/>' + pines([[-70, 540, 1], [96, 541, .8], [360, 552, .9], [655, 548, .85], [905, 532, 1], [1212, 528, 1.1], [-240, 530, 1.2], [1370, 530, 1]]) + '<path d="M-600 600Q0 540 500 580T1300 566T1800 580V1300H-600z" fill="#A9DDB4"' + K + '4"/>';
  else a += '<path d="M-600 610L-60 540 40 600 130 556 240 606 340 552 440 600 900 560V1300H-600z" fill="#A98BE0"' + K + '3"/><path d="M-600 640Q0 596 210 620T1000 610V1300H-600z" fill="#A9DDB4"' + K + '3"/>';
  var hs = ['pink', 'yellow', 'blue', 'orange', 'purple', 'red', 'teal', 'yellow'];
  for (var i = 0; i < 8; i++) a += wide ? house([66, 178, 300, 440, 560, 728, 846, 1004][i], [574, 578, 572, 580, 582, 578, 578, 574][i], [.86, .78, .9, .82, .9, .8, .9, .84][i], hs[i], i) : house(30 + i * 51, 628 + (i % 2) * 5, .5, hs[i], i);
  return a;
}

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, U = wide ? 46 : 32.4, BX = wide ? 8 : 6, ox = wide ? 400 : 210, oy = wide ? 254 : 177, n = 0, bad = [], R, st, busy = false, slips = 0, flights = 0, got = 0, left = [], ghosts = [], prev = null, cur = null, seen = {}, tags = [];
  function X(x) { return ox + x * U; } function Y(y) { return oy - y * U; }
  var fs = wide ? 19 : 15, B = wide ? 20 : 11, gr = '', i;
  for (i = -BX; i <= BX; i++) gr += '<path d="M' + X(i) + ' ' + Y(YM) + 'V' + Y(-YM) + '"/>'; for (i = -YM; i <= YM; i++) gr += '<path d="M' + X(-BX) + ' ' + Y(i) + 'H' + X(BX) + '"/>';
  var lab = ''; for (i = -BX; i <= BX; i++) if (i) lab += '<text x="' + X(i) + '" y="' + (Y(0) + fs + 1) + '" text-anchor="middle">' + L.num(i) + '</text>'; for (i = -YM; i <= YM; i++) if (i) lab += '<text x="' + (X(0) - 7) + '" y="' + (Y(i) + fs * .35) + '" text-anchor="end">' + L.num(i) + '</text>';
  var sv = g.svg('<defs><linearGradient id="lnlg" x2="0" y2="1"><stop stop-color="#25286E"/><stop offset="1" stop-color="#5A3A96"/></linearGradient><clipPath id="lnlclip"><rect x="' + X(-BX) + '" y="' + Y(YM) + '" width="' + 2 * BX * U + '" height="' + 2 * YM * U + '"/></clipPath></defs>' + scene(W, H, wide) +
    '<rect class="board" x="' + (X(-BX) - B) + '" y="' + (Y(YM) - B) + '" width="' + (2 * BX * U + 2 * B) + '" height="' + (2 * YM * U + 2 * B) + '" rx="20" fill="url(#lnlg)"' + K + '4"/><g stroke="#fff" stroke-opacity=".2" stroke-width="1.6">' + gr + '</g><g stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M' + X(-BX) + ' ' + Y(0) + 'H' + (X(BX) + 3) + 'm-9-7l9 7-9 7M' + X(0) + ' ' + Y(-YM) + 'V' + (Y(YM) - 3) + 'm-7 9l7-9 7 9"/></g>' +
    '<g class="lnl-n" fill="#fff" font-size="' + fs + '">' + lab + '<text x="' + (X(BX) - 6) + '" y="' + (Y(0) - 11) + '" class="ax" text-anchor="end">x</text><text x="' + (X(0) + 12) + '" y="' + (Y(YM) + 14) + '" class="ax">y</text></g>' +
    '<g clip-path="url(#lnlclip)"><g class="track"></g><g class="trail"></g><g class="see"></g></g><g class="hint"></g><g class="storms"></g><g class="stars"></g><g class="tri"></g><g class="marks"></g><g class="com" style="display:none"></g><g class="hands"></g><rect class="tap" x="' + (X(-BX) - B) + '" y="' + (Y(YM) - B) + '" width="' + (2 * BX * U + 2 * B) + '" height="' + (2 * YM * U + 2 * B) + '" fill="transparent" style="display:none;cursor:crosshair"/>');
  function q(s) { return sv.querySelector(s); }
  var card = g.div('lnl-card', '', wide ? 806 : 8, wide ? 22 : 356, wide ? 372 : 404, wide ? 118 : 64), dial = g.div('lnl-dials', '', wide ? 806 : 8, wide ? 156 : 424, wide ? 372 : 404), go = g.div('lnl-go', '<button type="button" class="llg-key llg-key--main" data-go>Launch</button>', wide ? 806 : 8, wide ? 398 : 540, wide ? 372 : 404), hc = '', hm = '';
  q('.hands').innerHTML = '<g class="hc"><circle r="26" fill="transparent"/><circle class="p" r="' + (wide ? 15 : 12) + '" fill="#A6CBEE"' + K + '3.5"/><path d="M-4-3l4-5 4 5M-4 3l4 5 4-5" fill="none"' + K + '2.5" stroke-linecap="round" stroke-linejoin="round"/></g><g class="hm"><circle r="26" fill="transparent"/><circle class="p" r="' + (wide ? 15 : 12) + '" fill="#F6AC80"' + K + '3.5"/><path d="M0-7V7M-7 0H7" fill="none"' + K + '2.5" stroke-linecap="round"/></g>';
  hc = q('.hc'); hm = q('.hm');
  if (wide) [[952, 548, 'pip', 'teal'], [1112, 556, 'gog', 'pink']].forEach((a, i) => { g.div('lnl-cr', g.creature(a[2], {tone: a[3], mood: i ? 'wow' : 'happy', body: i ? 'drop' : 'blob', top: i ? 'tuft' : 'antennae', eyes: i ? 2 : 1}), a[0] - 33, a[1] - 52, 66); });

  function tri(a, b, cls) { // the steps triangle from a to b: across first, then up
    var x = b[0] - a[0], y = b[1] - a[1], up = y > 0, s = '<path d="M' + X(a[0]) + ' ' + Y(a[1]) + 'H' + X(b[0]) + '" stroke="#FBE27D" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/><path d="M' + X(b[0]) + ' ' + Y(a[1]) + 'V' + Y(b[1]) + '" stroke="#F6AC80" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/>', ty = Y(a[1]) + (up ? fs + 5 : -9), right = X(b[0]) + (x > 0 ? 9 : -9);
    if (Y(a[1]) + fs + 5 > Y(-YM) && up) ty = Y(a[1]) - 9;
    return '<g class="lnl-n ' + (cls || '') + '" fill="#fff" font-size="' + fs + '">' + s + '<text x="' + (X(a[0]) + X(b[0])) / 2 + '" y="' + ty + '" text-anchor="middle" fill="#FBE27D">' + Math.abs(x) + (Math.abs(x) * U > 90 ? ' across' : '') + '</text><text x="' + right + '" y="' + ((Y(a[1]) + Y(b[1])) / 2 + 6) + '" text-anchor="' + (x > 0 ? 'start' : 'end') + '" fill="#FFC9A6">' + (y < 0 ? 'down ' : 'up ') + Math.abs(y) + '</text></g>';
  }
  function seg(l, a, b, col, w, dash) { return '<path d="M' + X(l.x + l.dx * a) + ' ' + Y(l.y + l.dy * a) + 'L' + X(l.x + l.dx * b) + ' ' + Y(l.y + l.dy * b) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function range(l, m) { // where the line enters and leaves the chart (m units past the edge)
    var a = -99, b = 99; [[l.x, l.dx, BX + m], [l.y, l.dy, YM + m]].forEach(z => { if (!z[1]) return; var u = (-z[2] - z[0]) / z[1], v = (z[2] - z[0]) / z[1]; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }); return [a, b];
  }
  function whole(l, col, w, dash) { var r = range(l, 1); return r[0] < r[1] ? seg(l, r[0], r[1], col, w, dash) : ''; }
  function tag(html, l, cls) { // the equation, beside its line near an edge of the chart, never on top of a star or a storm
    var r = range(l, -.9), w = wide ? 126 : 98, h = wide ? 46 : 36, best = null;
    [r[1], r[0], r[0] * .25 + r[1] * .75, r[0] * .75 + r[1] * .25].forEach(t => [-w - 14, 14].forEach(d => {
      var x = Math.min(X(BX) - w, Math.max(X(-BX), X(l.x + l.dx * t) + d)), y = Math.min(Y(-YM) - h, Math.max(Y(YM), Y(l.y + l.dy * t) - h / 2)), n = 0;
      R.stars.concat(R.storms).forEach(s => { if (X(s[0]) > x - 20 && X(s[0]) < x + w + 20 && Y(s[1]) > y - 20 && Y(s[1]) < y + h + 20) n += 9; });
      for (var k = 0; k <= 8; k++) if (l.dx && Math.abs(Y(l.y + l.dy * ((x + w * k / 8 - ox) / U - l.x) / l.dx) - y - h / 2) < h * .4) n++; if (x < X(0) + 8 && x + w > X(0) - 24) n += 2; if (wide && y + h > 476) n += 3; // the explanation panel lies there
      tags.forEach(z => { if (Math.abs(z.x - x) < w + 4 && Math.abs(z.y - y) < h + 4) n += 9; });
      if (!best || n < best.n) best = {n: n, x: x, y: y};
    })); tags.push(best);
    return '<foreignObject x="' + best.x + '" y="' + best.y + '" width="' + w + '" height="' + h + '"><div class="lnl-tag ' + (cls || '') + '"><span>' + html + '</span></div></foreignObject>';
  }
  function lineOf(s) { s = s || st; if (R.kind === 'beam') return s.ax === 'x' ? {x: s.k, y: 0, dx: 0, dy: 1} : {x: 0, y: s.k, dx: 1, dy: 0}; if (R.kind === 'plot') { var a = s.pts[0], b = s.pts[1], d = b[0] < a[0] || b[0] === a[0] && b[1] < a[1] ? -1 : 1; return {x: a[0], y: a[1], dx: (b[0] - a[0]) * d, dy: (b[1] - a[1]) * d}; } return slope(s.p, s.q, s.c); }
  function eqNow() { return R.kind === 'beam' ? (st.ax ? L.v(st.ax) : '<span class="lnl-q">?</span>') + ' = <b class="lnl-c">' + L.num(st.k) + '</b>' : eq(st.p, st.q, st.c); }

  /* ── what is on the screen ── */
  function drawStars() {
    var sc = wide ? 1 : .78; q('.storms').innerHTML = R.storms.map(s => '<g transform="translate(' + X(s[0]) + ' ' + Y(s[1]) + ') scale(' + sc + ')"><g class="lnl-float">' + stormArt() + '</g></g>').join('');
    q('.stars').innerHTML = R.stars.map((s, i) => '<g data-i="' + i + '" transform="translate(' + X(s[0]) + ' ' + Y(s[1]) + ') scale(' + sc + ')" style="' + (R.hide || left.indexOf(i) < 0 ? 'display:none' : '') + '"><circle r="25" fill="#FBE27D" opacity=".22"/><g class="lnl-tw2" style="animation-delay:-' + i * .5 + 's">' + starArt() + '</g>' + (R.tag ? '<text class="lnl-n2" x="' + (s[0] > 3 ? -24 : 24) + '" y="' + (s[1] > 3 ? 8 : -14) + '" text-anchor="' + (s[0] > 3 ? 'end' : 'start') + '" font-size="' + (wide ? 22 : 21) + '">' + pt(s) + '</text>' : '') + '</g>').join('');
  }
  function draw() {
    var live = R.view !== 'none' && 'p' in st && !busy, hv = hint(), l = 'p' in st && lineOf(), c = Y(st.c), a, side = st.sd;
    q('.see').innerHTML = q('.tri').innerHTML = ''; hc.style.display = live && !R.lock ? '' : 'none'; hm.style.display = 'none'; q('.tap').style.display = R.kind === 'plot' || R.kind === 'meet' ? '' : 'none';
    if (live) {
      if (Math.abs(st.c + side * st.p) > YM || st.q > BX) side = -side; a = [side * st.q, st.c + side * st.p]; var inn = Math.abs(a[1]) <= YM;
      q('.see').innerHTML = (R.view === 'full' ? whole(l, '#fff', 3, '2 11') : '') + seg(l, 0, side, INK, 11) + seg(l, 0, side, '#fff', 6); hc.setAttribute('transform', 'translate(' + X(0) + ' ' + c + ')');
      if (inn) { hm.style.display = ''; hm.setAttribute('transform', 'translate(' + X(a[0]) + ' ' + Y(a[1]) + ')'); if (st.p && !hv) q('.tri').innerHTML = tri(side > 0 ? [0, st.c] : a, side > 0 ? a : [0, st.c]); }
    }
    q('.trail').innerHTML = ghosts.map(z => whole(z.l, '#F5B8D3', 4, '3 10')).join('');
    q('.track').innerHTML = R.tr ? whole(slope(R.tr.p, R.tr.q, R.tr.c), INK, 13) + whole(slope(R.tr.p, R.tr.q, R.tr.c), '#F5B8D3', 7) : R.kind === 'read' ? whole(R.l, INK, 13) + whole(R.l, '#F5B8D3', 7) : '';
    tags = []; var mk = ghosts.map(z => tag(z.eq, z.l, 'old')).join('') + (R.tr ? tag(eq(R.tr.p, R.tr.q, R.tr.c), slope(R.tr.p, R.tr.q, R.tr.c), 'tr') : '');
    if (st.pts) mk += st.pts.map(s => beacon(s)).join(''); if (cur) mk += '<circle cx="' + X(cur[0]) + '" cy="' + Y(cur[1]) + '" r="' + U * .42 + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 6"/>';
    q('.marks').innerHTML = mk; q('.hint').innerHTML = hv;
    cardDraw(); go.firstChild.disabled = busy || !ready();
  }
  function beacon(s) { var k = wide ? 1 : .75; return '<g transform="translate(' + X(s[0]) + ' ' + Y(s[1]) + ') scale(' + k + ')"' + K + '3" stroke-linejoin="round"><circle r="20" fill="#99D6D1" opacity=".5" stroke="none"/><circle r="11" fill="#99D6D1"/><circle r="4" fill="#fff" stroke-width="2"/></g>'; }
  function ready() { return R.kind === 'plot' ? st.pts.length === 2 : R.kind === 'meet' ? st.pts.length === 1 : R.kind === 'beam' ? !!st.ax : true; }
  function hint() { // help grows after two misses, on the object itself
    if (slips < 2 || busy) return ''; var a, b;
    if (R.kind === 'plot') { a = R.pts.filter(z => !st.pts.some(s => gap(s, z) < .1))[0]; return a ? '<g class="lnl-n" fill="#fff" font-size="' + fs + '"><path d="M' + X(0) + ' ' + Y(0) + 'H' + X(a[0]) + 'V' + Y(a[1]) + '" fill="none" stroke="#FBE27D" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"/><text x="' + X(a[0] / 2) + '" y="' + (Y(0) - 9) + '" text-anchor="middle" fill="#FBE27D">' + (a[0] < 0 ? 'left ' : 'right ') + Math.abs(a[0]) + '</text></g>' : ''; }
    if (R.kind === 'meet') return whole(slope(R.a.p, R.a.q, R.a.c), '#F5B8D3', 4, '2 9').replace('/>', ' clip-path="url(#lnlclip)"/>') + (slips > 3 ? whole(slope(R.b.p, R.b.q, R.b.c), '#A6CBEE', 4, '2 9').replace('/>', ' clip-path="url(#lnlclip)"/>') : '');
    if (R.kind === 'beam') return ''; if (R.kind === 'read') { a = lattice(R.p, R.q, R.c); i = a.findIndex(s => !s[0]); return a[i + 1] ? tri(a[i], a[i + 1]) : tri(a[i - 1], a[i]); }
    if (R.tr) { a = lattice(R.tr.p, R.tr.q, R.tr.c); return a[1] ? tri(a[0], a[1]) : ''; }
    a = R.stars.filter((s, i) => left.indexOf(i) >= 0); if (R.kind === 'field') { var t = [R.two[0], R.two[1]].map(z => a.filter(s => onLine(slope(z.p, z.q, z.c), s))).sort((u, v) => v.length - u.length)[0]; a = t; }
    a.sort((u, v) => u[0] - v[0]); return a.length > 1 ? tri(a[0], a[1]) : '';
  }
  function cardDraw() {
    var k = R.kind, h;
    if (k === 'plot') h = '<small>Put a light on each point</small><div class="lnl-two">' + R.pts.map(p => '<span>' + pt(p) + '</span>').join('') + '</div>';
    else if (k === 'meet') h = '<small>Two comets fly on</small><div class="lnl-two eq"><span class="pk">' + eq(R.a.p, R.a.q, R.a.c) + '</span><span class="bl">' + (R.b.sum ? sumEq(R.b.c) : eq(R.b.p, R.b.q, R.b.c)) + '</span></div>';
    else h = '<small>' + (R.tr ? (R.kind === 'par' ? 'Parallel to the pink track' : 'At a right angle to the pink track') : k === 'field' ? 'Your line · flight ' + Math.min(3, flights + (busy ? 0 : 1)) + ' of 3' : R.view === 'none' ? 'Your line, hidden until launch' : 'Your line') + '</small><div class="lnl-eq"><span>' + eqNow() + '</span></div>';
    card.innerHTML = h;
  }
  function stepper(k, name, val, cls, sub) { return '<div class="lnl-d ' + cls + '"><span><b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><div><button type="button" class="llg-key" data-k="' + k + '" data-v="-1" aria-label="' + name + ' less">' + M + '</button><output>' + L.num(val) + '</output><button type="button" class="llg-key" data-k="' + k + '" data-v="1" aria-label="' + name + ' more">+</button></div></div>'; }
  function dials() {
    var h = '';
    if (R.kind === 'plot' || R.kind === 'meet') h = '<div class="lnl-note">' + (R.kind === 'plot' ? '<b>(across, up)</b><span>Tap the chart. Tap a light again to take it away.</span>' : '<b>Where are both true?</b><span>One pair (x, y) must fit both equations. Tap it on the chart.</span>') + '</div>';
    else if (R.kind === 'beam') h = '<div class="lnl-ax">' + ['x', 'y'].map(a => '<button type="button" class="llg-key" data-ax="' + a + '" aria-pressed="' + (st.ax === a) + '">' + L.v(a) + ' = </button>').join('') + '</div>' + stepper('k', 'Number', st.k, 'c');
    else h = stepper('p', wide ? 'Up or down' : 'Up/down', st.p, 'm', wide ? (g.level === 'bronze' ? 'for each 1 across' : 'gradient, top') : '') + (g.level === 'bronze' ? '' : stepper('q', 'Across', st.q, 'm', wide ? 'gradient, bottom' : '')) + (R.lock ? '' : stepper('c', 'Start', st.c, 'c', wide ? 'height on the y-axis' : ''));
    dial.innerHTML = h; dial.classList.toggle('n3', !wide && dial.children.length > 2); go.style.top = (dial.offsetTop + dial.offsetHeight + (wide ? 16 : 12)) + 'px';
  }

  /* ── one round ── */
  var SAY = {plot: 'Light the two points. Your comet flies through both.', beam: 'Choose x or y, then the number. Catch every star.', origin: 'For each 1 across, how many up? Set it, then launch.', line: 'You see one step only. Your comet carries on.', fall: 'These stars go down. What does the gradient need?', frac: 'Find steps that fit every star: up and across.', fallfrac: 'Down or up? How far across? Then launch.', read: 'Read the pink trail. Set the same line and follow it.', two: 'Two points, one line. Where does it cross the y-axis?', blind: 'No picture now. Work out the line, then launch.', par: 'Fly parallel to the pink track and catch the star.', perp: 'Cross the pink track at a right angle. Catch the star.', meet: 'The comets will meet. Tap the exact place.', field: 'Clear the sky: 6 stars, 3 flights at most.'};
  function next() {
    if (n >= ROUNDS) return g.end({line: 'You brought ' + got + ' stars home and lit every house in the valley.'});
    for (var t = 0; t < 60; t++) { R = make(g.rng, g.level, PLAN[g.level][n], n, prev); var key = R.kind === 'field' ? 'f' : R.at ? 'at' + R.at : R.ax ? R.ax + R.k : R.p / R.q + ',' + R.c; if (!seen[key]) break; } seen[key] = 1; prev = R; // no line twice in one game
    slips = 0; flights = 0; ghosts = []; cur = null; dial.classList.remove('off'); left = R.stars.map((_, i) => i); busy = false;
    st = R.kind === 'plot' || R.kind === 'meet' ? {pts: []} : R.kind === 'beam' ? {ax: null, k: 0} : {p: 1, q: 1, c: 0, sd: 1};
    dots(); g.say(SAY[R.kind]); dials(); drawStars(); draw();
  }
  function dots() { g.dots(n, ROUNDS, bad); var p = L.h('span', 'llg-pill lnl-pill', '<svg viewBox="-20 -20 40 40" width="1.25em" height="1.25em">' + starArt(0) + '</svg>' + got); var hud = g.box.querySelector('.llg-hud'); hud.insertBefore(p, hud.firstChild); }
  function set(k, v) { var lim = {p: [-9, 9], q: [1, 6], c: [-YM, YM], k: [-YM, YM]}[k]; v = Math.max(lim[0], Math.min(lim[1], v)); if (st[k] === v) return; st[k] = v; g.sfx('tick'); dials(); draw(); }
  function light(s) {
    if (busy || g.paused) return; s = [Math.max(-XM, Math.min(XM, s[0])), Math.max(-YM, Math.min(YM, s[1]))]; var i = st.pts.findIndex(z => gap(z, s) < .1);
    if (i >= 0) st.pts.splice(i, 1); else { if (R.kind === 'meet') st.pts = [s]; else { if (st.pts.length > 1) st.pts.shift(); st.pts.push(s); } g.float(X(s[0]), Y(s[1]) - 30, R.kind === 'meet' ? pt(s) : '', '#0B6B66'); } g.sfx('pop'); draw();
  }

  /* ── the flight ── */
  function anim(sec, fn) { return new Promise(res => { var t = 0, stop = g.loop(dt => { t += dt; var k = Math.min(1, t / sec); if (fn(k) === false || k === 1) { stop(); res(); } }); }); }
  function put(el, x, y, ang) { el.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + (wide ? 1 : .8) + ')'); el.querySelector('.tail').setAttribute('transform', 'rotate(' + ang + ')'); }
  function fly(l) { // resolves {caught: [star numbers], storm: true}
    var r = range(l, .8), len = Math.hypot(l.dx, l.dy), px = (r[1] - r[0]) * len * U, com = q('.com'), ang = -Math.atan2(l.dy, l.dx) * 180 / Math.PI, ev = [], out = {caught: []}, tr = q('.trail'), base = tr.innerHTML;
    left.forEach(i => { var s = R.stars[i]; if (onLine(l, s)) ev.push({t: ((s[0] - l.x) * l.dx + (s[1] - l.y) * l.dy) / (len * len), i: i}); });
    R.storms.forEach(s => { if (off(l, s) < .5) ev.push({t: ((s[0] - l.x) * l.dx + (s[1] - l.y) * l.dy) / (len * len), storm: s}); }); ev.sort((a, b) => a.t - b.t);
    com.innerHTML = cometArt(); com.style.display = ''; g.sfx('whoosh');
    return anim(px / (wide ? 430 : 270), k => {
      var t = r[0] + (r[1] - r[0]) * k, hit = false; while (ev.length && ev[0].t <= t) { var e = ev.shift(); if (e.storm) { t = e.t; hit = true; out.storm = e.storm; break; } take(e.i, out); }
      put(com, X(l.x + l.dx * t), Y(l.y + l.dy * t), ang); tr.innerHTML = base + seg(l, r[0], t, INK, 11) + seg(l, r[0], t, '#FBE27D', 6); return hit ? false : true;
    }).then(() => {
      if (!out.storm) { com.style.display = 'none'; return out; } g.sfx('bump'); var s = out.storm; g.burst(X(s[0]), Y(s[1]), 8);
      return anim(.6, k => { put(com, X(s[0]) - k * 30, Y(s[1]) + k * k * 120, ang + k * 300); com.style.opacity = 1 - k; }).then(() => { com.style.display = 'none'; com.style.opacity = 1; return out; });
    });
  }
  function take(i, out) { out.caught.push(i); var s = R.stars[i], e = q('.stars [data-i="' + i + '"]'); if (e) e.style.display = 'none'; g.sfx('coin'); g.burst(X(s[0]), Y(s[1]), 9); g.float(X(s[0]), Y(s[1]) - 26, String(out.caught.length), '#8A5A00'); }

  function launch() {
    if (busy || g.paused || !ready()) return; if (R.kind === 'plot' && gap(st.pts[0], st.pts[1]) < .1) return; busy = true; flights++; cur = null; g.say(R.kind === 'meet' ? 'Watch the two comets.' : 'Watch the flight.');
    if (R.kind === 'meet') { draw(); meet(); return; }
    var l = lineOf(), was = {l: l, eq: R.kind === 'plot' ? '' : eqNow()}; ghosts = R.kind === 'field' ? ghosts : []; draw(); dial.classList.add('off');
    fly(l).then(o => g.wait(250).then(() => o)).then(o => {
      dial.classList.remove('off'); if (R.kind === 'field') return field(o, was);
      var good = R.kind === 'plot' ? R.pts.every(p => st.pts.some(s => gap(s, p) < .1)) : !o.storm && o.caught.length === R.stars.length && (!R.tr || same(st.p, st.q, R.p, R.q));
      if (good) return won(l, o.caught.length); miss(o, was);
    });
  }
  function steps() { var a = R.stars.slice().sort((u, v) => u[0] - v[0]), i = R.hide ? a.findIndex(s => !s[0]) : 0; if (i < 0 || !a[i + 1]) i = Math.max(0, a.length - 2); return [a[i], a[i + 1]]; }
  function won(l, k) {
    got += k; var t, w, ttl, ask, ans, sk, s2 = R.stars.length > 1 && 'p' in st && steps();
    q('.see').innerHTML = whole(l, INK, 11) + whole(l, '#FBE27D', 6); q('.trail').innerHTML = '';
    if (s2) { var dx = s2[1][0] - s2[0][0], dy = s2[1][1] - s2[0][1]; q('.tri').innerHTML = tri(s2[0], s2[1]); w = dx + ' across, ' + Math.abs(dy) + (dy < 0 ? ' down' : ' up') + ': gradient ' + grad(dy, dx) + '. ' + (R.lock ? 'It starts at 0.' : 'It crosses the y-axis at ' + L.num(R.c) + '.'); }
    ttl = (k > 1 ? k + ' stars: ' : 'Caught: ') + eqNow2(); sk = R.kind;
    if (R.kind === 'plot') { ask = 'Plot ' + pt(R.pts[0]) + ' and ' + pt(R.pts[1]) + '. Which number tells you how far across?'; ans = 'The first number'; w = pt(R.pts[0]) + ' means ' + Math.abs(R.pts[0][0]) + (R.pts[0][0] < 0 ? ' left' : ' right') + ', then ' + Math.abs(R.pts[0][1]) + (R.pts[0][1] < 0 ? ' down.' : ' up.'); ttl = k + ' stars were hiding on your line!'; }
    else if (R.kind === 'beam') { ask = 'Stars at ' + list() + '. Which line goes through them all?'; ans = eqNow(); w = 'Every star has the same ' + L.v(R.ax) + ': ' + L.num(R.k) + '. So the line is ' + (R.ax === 'x' ? 'upright.' : 'flat.'); }
    else if (R.kind === 'par') { ask = 'Which line is parallel to ' + eq(R.tr.p, R.tr.q, R.tr.c) + ' and goes through ' + pt(R.stars[0]) + '?'; ans = eq(R.p, R.q, R.c); w = 'Parallel lines have the same gradient, ' + grad(R.p, R.q) + '. Only the start height changes.'; }
    else if (R.kind === 'perp') { ask = 'Which line crosses ' + eq(R.tr.p, R.tr.q, R.tr.c) + ' at a right angle and goes through ' + pt(R.stars[0]) + '?'; ans = eq(R.p, R.q, R.c); w = 'Turn ' + grad(R.tr.p, R.tr.q) + ' upside down and change its sign: ' + grad(R.p, R.q) + '. Multiply the two and you get ' + M + '1.'; q('.tri').innerHTML = right(R.cross, R.tr); }
    else { ask = R.kind === 'read' ? 'A line crosses the y-axis at ' + L.num(R.c) + '. It goes through ' + pt(steps().filter(s => s[0]).pop()) + '. What is its equation?' : 'Stars at ' + list() + '. Which line catches them all?'; ans = eq(R.p, R.q, R.c); }
    end(ask, ans, w, ttl, sk, R.stars.length > 2 ? 1 : 0);
  }
  function eqNow2() { return R.kind === 'plot' ? '' : eqNow(); }
  function list() { var a = R.stars.map(pt); return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function right(c, t) { var a = Math.atan2(t.p, t.q), k = .42, u = [Math.cos(a) * k, Math.sin(a) * k], v = [-u[1], u[0]]; return '<path d="M' + X(c[0] + u[0]) + ' ' + Y(c[1] + u[1]) + 'L' + X(c[0] + u[0] + v[0]) + ' ' + Y(c[1] + u[1] + v[1]) + 'L' + X(c[0] + v[0]) + ' ' + Y(c[1] + v[1]) + '" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'; }
  function end(ask, ans, w, ttl, sk) {
    var ok = slips === 0; if (!ok) bad.push(n); g.log({ok: ok, q: ask, a: ans, why: w, skill: sk}); var h = q('[data-h="' + n + '"]'), a = wide ? null : 1; h.classList.add('lit'); g.sfx('win');
    var b = h.getBoundingClientRect(), p = g.pt({clientX: b.left + b.width / 2, clientY: b.top + b.height / 2}); if (!a || 1) g.burst(p.x, p.y, 16); dots(); g.say('A house in the valley lights up.');
    g.wait(900).then(() => g.feedback({ok: true, title: ttl, why: w, next: n === ROUNDS - 1 ? 'Finish' : 'Next flight'})).then(() => { n++; next(); });
  }
  function miss(o, was) {
    slips++; g.no(); ghosts = was.eq || R.kind === 'plot' ? [was] : []; q('.trail').innerHTML = whole(was.l, '#F5B8D3', 4, '3 10'); if (was.eq) q('.marks').innerHTML += tag(was.eq, was.l, 'old'); var w = why(o), t = o.storm ? 'A storm caught it.' : o.caught.length ? (R.stars.length === 1 ? 'You have the star, but look at the track.' : R.hide ? 'It left the trail.' : 'Only ' + o.caught.length + ' of ' + R.stars.length + ' stars.') : R.kind === 'read' ? 'That is not the same trail.' : R.stars.length < 2 ? 'It missed the star.' : 'It flew past the stars.';
    if (R.kind === 'plot') { t = 'One light is in the wrong place.'; if (R.pts.every(p => !st.pts.some(s => gap(s, p) < .1))) t = 'Look at the lights again.'; }
    g.feedback({ok: false, title: t, why: w, next: 'Try again'}).then(() => { if (R.kind === 'plot') { st.pts = st.pts.filter(s => R.pts.some(p => gap(s, p) < .1)); ghosts = []; } busy = false; drawStars(); draw(); g.say(slips > 1 && R.kind !== 'beam' ? 'Look at the dotted steps. Then launch again.' : SAY[R.kind]); });
  }
  function why(o) {
    var p = st.p, k = st.q, c = st.c, a, b;
    if (R.kind === 'plot') {
      a = R.pts.filter(z => !st.pts.some(s => gap(s, z) < .1))[0]; b = st.pts.filter(z => !R.pts.some(s => gap(s, z) < .1));
      if (b.some(s => s[0] === a[1] && s[1] === a[0])) return 'You went to ' + pt([a[1], a[0]]) + '. In ' + pt(a) + ' the first number is <b>across</b>, the second is <b>up or down</b>.';
      if (b.some(s => Math.abs(s[0]) === Math.abs(a[0]) && Math.abs(s[1]) === Math.abs(a[1]))) return 'Check the minus signs in ' + pt(a) + '. A minus means left for ' + L.v('x') + ' and down for ' + L.v('y') + '.';
      return 'For ' + pt(a) + ' begin at 0. Go across to ' + L.num(a[0]) + ' first, then up or down to ' + L.num(a[1]) + '.';
    }
    if (R.kind === 'beam') {
      if (st.ax !== R.ax) return R.ax === 'y' ? L.v('x') + ' = ' + L.num(st.k) + ' is an <b>upright</b> line. These stars are side by side: they share the same ' + L.v('y') + '.' : L.v('y') + ' = ' + L.num(st.k) + ' is a <b>flat</b> line. These stars are above each other: they share the same ' + L.v('x') + '.';
      return st.k === -R.k ? 'Right kind of line, wrong side of 0. Check the minus sign.' : 'Right kind of line. Now read the number where the stars meet the ' + R.ax + '-axis.';
    }
    var sm = same(p, k, R.p, R.q);
    if (R.tr && !sm) {
      if (R.kind === 'par') return 'Parallel lines never meet, so they need the <b>same gradient</b>. Which number in the pink equation is the gradient?';
      if (same(p, k, R.tr.p, R.tr.q)) return 'That gradient is the same as the track, so you flew parallel. A right angle needs a different one.'; if (same(p, k, -R.tr.p, R.tr.q)) return 'You changed the sign. A right angle also needs the fraction turned upside down.'; if (same(p, k, -R.p, R.q)) return 'Upside down is right. Now the sign: if one line goes up, the other goes down.';
      return 'Take the gradient of the track. Turn it upside down, then change its sign.';
    }
    if (sm) return c === R.c ? 'Right line.' : c === -R.c && !R.tr ? 'The steepness is right. Is the start above or below 0? Check the sign.' : 'The steepness is right, but every point is ' + Math.abs(c - R.c) + ' too ' + (c > R.c ? 'high' : 'low') + '. Change the start height.';
    if (same(p, k, R.c, 1) && R.q === 1 && c === R.p) return 'You swapped them. The number with ' + L.v('x') + ' is the <b>gradient</b>. The number alone is the <b>start height</b>.';
    if (R.p && same(p, k, R.p < 0 ? -R.q : R.q, Math.abs(R.p))) return 'You used across ÷ up. Gradient is <b>up ÷ across</b>.';
    if (p * R.p < 0) return R.p < 0 ? 'Go from left to right: this line goes <b>down</b>, so its gradient is negative.' : 'Go from left to right: this line goes <b>up</b>, so its gradient is positive.';
    a = Math.abs(p / k) > Math.abs(R.p / R.q); if (c === R.c) return 'The start is right, but the line is ' + (a ? 'too steep' : 'not steep enough') + '. Count the steps from one point to the next.';
    return R.kind === 'read' ? 'First read where the trail crosses the y-axis. Then count across and up to the next clear point.' : 'Count across and up from one star to the next: that is the gradient. Then follow the steps back to the y-axis.';
  }
  function field(o, was) {
    left = left.filter(i => o.caught.indexOf(i) < 0); ghosts.push(was);
    if (!left.length) { got += R.stars.length; busy = true; draw(); q('.trail').innerHTML = ghosts.filter(z => R.stars.some(s => onLine(z.l, s))).map(z => whole(z.l, INK, 11) + whole(z.l, '#FBE27D', 6)).join(''); var e = R.two.map(z => eq(z.p, z.q, z.c)); var log = 'Six stars lie on two lines. One line catches ' + R.stars.slice(0, 3).map(pt).join(', ') + '. What is it?'; return end(log, e[0], 'The other three stars are on ' + e[1] + '.', 'The sky is clear in ' + flights + ' flights!', 'field'); }
    if (flights < 3) { busy = false; draw(); g.say(o.caught.length ? left.length + ' stars left. ' + (3 - flights) + (flights < 2 ? ' flights' : ' flight') + ' to go.' : 'No stars that time. ' + (3 - flights) + (flights < 2 ? ' flights' : ' flight') + ' to go.'); return; }
    slips += slips ? 1 : 2; g.no(); g.feedback({ok: false, title: left.length + (left.length > 1 ? ' stars are' : ' star is') + ' still out there.', why: 'Three stars share one line and three share another. Look for a run of equal steps.', next: 'Fly again'}).then(() => { flights = 0; ghosts = []; left = R.stars.map((_, i) => i); busy = false; drawStars(); draw(); g.say('The dotted steps join two stars on one line.'); });
  }
  function meet() {
    var A = slope(R.a.p, R.a.q, R.a.c), B = slope(R.b.p, R.b.q, R.b.c), s = st.pts[0], good = gap(s, R.at) < .1, com = q('.com'), tr = q('.trail'), en = Math.min(range(A, .6)[0] * A.dx, range(B, .6)[0] * B.dx); com.style.display = ''; g.sfx('whoosh');
    com.innerHTML = '<g class="a">' + cometArt(['#F5B8D3', '#FDEAF3']) + '</g><g class="b">' + cometArt(['#A6CBEE', '#E4F0FB']) + '</g>'; var ca = com.querySelector('.a'), cb = com.querySelector('.b');
    function place(e, l, x) { var y = l.y + l.dy * x / l.dx; e.style.display = Math.abs(y) > YM + .7 ? 'none' : ''; put(e, X(x), Y(y), -Math.atan2(l.dy, l.dx) * 180 / Math.PI); }
    anim(Math.max(1.3, (R.at[0] - en) * U / (wide ? 210 : 130)), k => { var x = en + (R.at[0] - en) * k; place(ca, A, x); place(cb, B, x); tr.innerHTML = seg(A, en / A.dx, x / A.dx, INK, 10) + seg(A, en / A.dx, x / A.dx, '#F5B8D3', 6) + seg(B, en / B.dx, x / B.dx, INK, 10) + seg(B, en / B.dx, x / B.dx, '#A6CBEE', 6); }).then(() => { g.burst(X(R.at[0]), Y(R.at[1]), 18); g.sfx(good ? 'coin' : 'bump'); return g.wait(500); }).then(() => {
      com.style.display = 'none'; var ea = eq(R.a.p, R.a.q, R.a.c), eb = R.b.sum ? sumEq(R.b.c) : eq(R.b.p, R.b.q, R.b.c);
      if (good) { got += 2; tr.innerHTML += whole(A, '#F5B8D3', 4) + whole(B, '#A6CBEE', 4); return end('Where do ' + ea + ' and ' + eb + ' meet?', pt(R.at), 'Put ' + L.v('x') + ' = ' + L.num(R.at[0]) + ' in both. Each gives ' + L.v('y') + ' = ' + L.num(R.at[1]) + '.', 'They meet at ' + pt(R.at) + '.', 'meet'); }
      slips++; g.no(); var ya = R.a.p * s[0] / R.a.q + R.a.c, yb = R.b.p * s[0] / R.b.q + R.b.c, f = v => L.num(Math.round(v * 100) / 100), wa = Math.abs(ya - s[1]) < 1e-9, wb = Math.abs(yb - s[1]) < 1e-9;
      g.feedback({ok: false, title: 'They met somewhere else.', why: s[0] === R.at[1] && s[1] === R.at[0] ? 'You have both numbers, in the wrong order. Across first, then up.' : wa || wb ? 'Your point is on the ' + (wa ? 'pink' : 'blue') + ' line only. It must fit <b>both</b> equations.' : ya === yb ? 'You have the right ' + L.v('x') + '. At ' + L.v('x') + ' = ' + L.num(s[0]) + ' both lines have ' + L.v('y') + ' = ' + f(ya) + ', not ' + L.num(s[1]) + '.' : 'Test your point: at ' + L.v('x') + ' = ' + L.num(s[0]) + ', pink has ' + L.v('y') + ' = ' + f(ya) + ' and blue has ' + L.v('y') + ' = ' + f(yb) + '.', next: 'Try again'}).then(() => { st.pts = []; busy = false; tr.innerHTML = ''; draw(); g.say(slips > 1 ? 'The pink line is dotted now. Where does blue cross it?' : SAY.meet); });
    });
  }

  /* ── hands ── */
  function can() { return !busy && !g.paused; }
  g.drag(hc, {can: can, move: p => { set('c', Math.round((oy - p.y) / U)); }});
  g.drag(hm, {can: can, move: p => {
    var x = Math.round((p.x - ox) / U), y = Math.max(-YM, Math.min(YM, Math.round((oy - p.y) / U))), s = x < 0 ? -1 : 1; if (!x) s = st.sd; x = Math.max(1, Math.min(6, Math.abs(x))); if (g.level === 'bronze') x = 1;
    var np = Math.max(-9, Math.min(9, (y - st.c) * s)); if (np === st.p && x === st.q && s === st.sd) return; st.p = np; st.q = x; st.sd = s; g.sfx('tick'); dials(); draw();
  }});
  g.on(q('.tap'), 'click', e => { var p = g.pt(e); cur = null; light([Math.round((p.x - ox) / U), Math.round((oy - p.y) / U)]); });
  g.on(g.el, 'click', e => { var b = e.target.closest('button'); if (!b || !can()) return; var d = b.dataset; if ('go' in d) launch(); else if (d.k) { set(d.k, st[d.k] + +d.v); var f = dial.querySelector('[data-k="' + d.k + '"][data-v="' + d.v + '"]'); if (f) f.focus({preventScroll: true}); } else if (d.ax) { st.ax = d.ax; g.sfx('pop'); dials(); draw(); } });
  g.key = (k, e) => {
    if (!can()) return; var a = {ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[k], onB = e && e.target && e.target.tagName === 'BUTTON'; if (a && e) e.preventDefault();
    if (st.pts) { if (a) { cur = cur || [0, 0]; cur = [Math.max(-XM, Math.min(XM, cur[0] + a[0])), Math.max(-YM, Math.min(YM, cur[1] + a[1]))]; draw(); } else if (k === ' ' && cur && !onB) { e.preventDefault(); light(cur); } }
    else if ('p' in st && a) { if (a[1]) set('p', st.p + a[1]); else if (g.level !== 'bronze') set('q', st.q + a[0]); } else if ('p' in st && !R.lock && (k === 'w' || k === 's')) set('c', st.c + (k === 'w' ? 1 : -1)); else if (R.kind === 'beam') { if (k === 'x' || k === 'y') { st.ax = k; dials(); draw(); } else if (a && a[1]) set('k', st.k + a[1]); }
    if (k === 'Enter' && !onB) launch();
  };
  g.bot = wrong => {
    if (busy) return false;
    if (R.kind === 'plot') { st.pts = wrong ? [[R.pts[0][1], R.pts[0][0]], R.pts[1]] : R.pts.slice(); } else if (R.kind === 'meet') st.pts = [wrong ? [R.at[1], R.at[0]] : R.at];
    else if (R.kind === 'beam') { st.ax = wrong ? (R.ax === 'x' ? 'y' : 'x') : R.ax; st.k = R.k; }
    else if (R.kind === 'field') { var z = R.two.filter(z => left.some(i => onLine(slope(z.p, z.q, z.c), R.stars[i])))[0]; st.p = wrong ? -z.p : z.p; st.q = z.q; st.c = z.c; }
    else { st.p = wrong ? R.p < 0 ? -R.q : R.q : R.p; st.q = wrong ? Math.abs(R.p) : R.q; st.c = wrong && same(st.p, st.q, R.p, R.q) ? -R.c : R.c; }
    dials(); draw(); launch(); return true;
  };
  g._ll = () => ({R: R, st: st, X: X, Y: Y, busy: busy, left: left}); // for tests
  next();
}

document.head.appendChild(L.h('style', '', '.lnl-nw{white-space:nowrap}.lnl-n2{fill:#fff}.lnl-n text,.lnl-n2{font-weight:700;stroke:#2C2F78;stroke-width:5px;paint-order:stroke;stroke-linejoin:round}.lnl-n text.ax{font:italic 700 24px Fraunces,serif}.lnl-n .ax{font-style:italic}.lnl-tw{animation:lnlTw 3s ease-in-out infinite}@keyframes lnlTw{50%{opacity:.25}}.lnl-tw2{animation:lnlTw2 2.4s ease-in-out infinite}@keyframes lnlTw2{50%{transform:scale(1.12) rotate(6deg)}}.lnl-float{animation:lnlFl 3s ease-in-out infinite}@keyframes lnlFl{50%{transform:translateY(-4px)}}.lnl-bolt{animation:lnlTw 1.7s steps(2) infinite}' +
  '.lnl-h .w{fill:#5E6190}.lnl-h.lit .w{fill:#FBD34D;filter:drop-shadow(0 0 7px #FBD34D)}.hc,.hm{outline:none}.hc .p,.hm .p{transition:r .12s}.hc:hover .p,.hm:hover .p{r:19px}' +
  '.lnl-card{display:grid;align-content:center;justify-items:center;border:3px solid #1F2A2E;border-radius:20px;background:#FFFBEF;box-shadow:6px 6px 0 #1F2A2E;text-align:center}.lnl-card small{font-size:19px;font-weight:700;color:#4B4F5C}.lnl-eq{display:grid;place-items:center;min-height:70px;font:700 42px/1 Fraunces,serif}.lnl-eq .llg-fr{font-size:.72em}.lnl-m{color:#A4460A}.lnl-c{color:#1A5E98}.lnl-q{display:inline-grid;place-items:center;width:1.1em;height:1.1em;border:3px dashed #1F2A2E;border-radius:10px;font-size:.8em}' +
  '.lnl-two{display:flex;justify-content:center;gap:12px;margin-top:6px;font:700 30px/1 Fraunces,serif}.lnl-two span{padding:9px 15px;border:2.5px solid #1F2A2E;border-radius:14px;background:#E1F5F3}.lnl-two.eq{gap:8px;font-size:24px}.lnl-two.eq>span{display:block;line-height:46px!important;min-height:56px;padding:2px 11px;white-space:nowrap}.lnl-two.eq span span{padding:0;border-width:0;border-radius:0;background:none}.lnl-two.eq .llg-fr>span:first-child{border-bottom:2px solid}.lnl-two .pk{background:#F5B8D3}.lnl-two .bl{background:#A6CBEE}' +
  '.lnl-dials{display:grid;gap:10px;transition:opacity .2s}.lnl-dials.off{opacity:.72;pointer-events:none}.lnl-d{display:flex;align-items:center;justify-content:space-between;padding:8px 10px 8px 16px;border:3px solid #1F2A2E;border-radius:18px}.lnl-d.m{background:#F9C7A8}.lnl-d.c{background:#BFD9F3}.lnl-d>span{display:grid;line-height:1.15}.lnl-d b{font-size:22px}.lnl-d small{font-size:16px}.lnl-d>div{display:flex;align-items:center;gap:8px}.lnl-d .llg-key{width:52px;min-height:48px;padding:0;font-size:28px!important}.lnl-d output{min-width:46px;font:700 32px/1 Fraunces,serif;text-align:center}' +
  '.lnl-ax{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lnl-ax .llg-key{min-height:76px;font-size:34px!important;background:#FFFBEF}.lnl-ax .llg-key[aria-pressed=true]{background:#FBE27D}.lnl-note{display:grid;gap:6px;padding:16px 20px;border:3px solid #1F2A2E;border-radius:18px;background:#E1F5F3;font-size:21px;line-height:1.35}.lnl-note b{font:700 25px/1.2 Fraunces,serif}.lnl-go .llg-key{width:100%;font-weight:700;min-height:66px;font-size:27px!important;background:#FBD34D;color:#1F2A2E;box-shadow:0 5px 0 #1F2A2E}.lnl-go .llg-key:hover{background:#FFE27A}.lnl-go .llg-key:disabled{opacity:1;background:#CFC7E6;color:#4B4F5C}' +
  '.lnl-tag{display:flex;align-items:center;justify-content:center;height:100%}.lnl-tag>span{display:inline-block;padding:2px 9px;border:2.5px solid #1F2A2E;border-radius:10px;background:#FFFBEF;font:700 19px/1.1 Fraunces,serif;white-space:nowrap}.lnl-tag.tr>span{background:#F5B8D3}.lnl-tag.old>span{background:#FDEAF3;opacity:.92}.lnl-tag .llg-fr{font-size:.8em}.lnl-tag>span:empty{display:none}' +
  '@container (max-width:640px){.lnl-card{border-radius:15px;box-shadow:3px 3px 0 #1F2A2E}.lnl-card{padding-top:3px}.lnl-card small{font-size:15px;line-height:1.1}.lnl-eq{min-height:36px;font-size:26px}.lnl-eq .llg-fr{font-size:.6em}.lnl-two{font-size:21px;margin-top:3px}.lnl-two span{padding:4px 12px}.lnl-two.eq{font-size:19px}.lnl-two.eq>span{min-height:36px;padding:0 9px;line-height:34px!important}.lnl-dials{gap:7px}.lnl-dials.n3{grid-template-columns:repeat(3,1fr)}.lnl-dials:not(.n3){grid-auto-flow:column;grid-auto-columns:1fr}.lnl-d{flex-direction:column;gap:5px;padding:6px 0 8px;border-radius:15px}.lnl-d b{font-size:18px}.lnl-d>div{gap:2px}.lnl-d .llg-key{width:44px;min-height:46px;border-radius:13px}.lnl-dials.n3{gap:5px}.lnl-d output{min-width:30px;font-size:24px}.lnl-ax{grid-template-columns:1fr 1fr}.lnl-ax .llg-key{min-height:84px;font-size:27px!important;padding:4px}.lnl-note{padding:10px 14px;font-size:18px}.lnl-note b{font-size:20px}.lnl-go .llg-key{min-height:52px;font-size:22px!important}.lnl-tag>span{font-size:15px;padding:1px 6px}.lnl-n text.ax{font-size:19px}}'));

L.game({
  id: 'line-launch', name: 'Line Launch', topic: 'Straight line graphs', grades: '7 to 10', time: '10 min', tone: 'indigo',
  goal: 'Stars have fallen out of the sky. Set a line, launch your comet along it, and bring the stars home to light the valley.',
  how: ['Set the start height and the steps: up and across.', 'Launch. Your comet flies on that exact line.', 'Missed? See where it went, then change the line.'],
  levels: {bronze: 'Points, flat and upright, ' + L.v('y') + ' = 2' + L.v('x') + ' + 1', silver: 'Falling lines, fractions, two points', gold: 'Equation first, parallel, meeting'},
  keys: 'Up and down change the steps. W and S move the start. On a chart, use the arrows and Space. Enter launches.',
  sky: 'linear-gradient(#4A4DAE,#8A6BD0 48%,#E79ACB 78%,#FBC9A4)', cover: L => {
    function st(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle r="25" fill="#FBE27D" opacity=".25"/>' + starArt() + '</g>'; }
    var gr = ''; for (var i = 0; i < 9; i++) gr += '<path d="M' + (30 + i * 55) + ' -20V480M-20 ' + (25 + i * 55) + 'H520"/>';
    return '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice"><rect width="500" height="460" fill="#4A4DAE"/><path d="M0 190q250-60 500 20v250H0z" fill="#7F66CC"/><path d="M0 290q250-60 500 10v170H0z" fill="#E79ACB"/><g stroke="#fff" stroke-opacity=".2" stroke-width="2">' + gr + '</g><g>' + dust(L.rng('cv'), 0, 260, 24).replace(/cx="(-?\d+)"/g, (_, a) => 'cx="' + (+a + 250) + '"') + '</g>' + planet(410, 330, .95) + '<path d="M-20 414L370 24" stroke="#1F2A2E" stroke-width="15" stroke-linecap="round"/><path d="M-20 414L370 24" stroke="#FBE27D" stroke-width="8" stroke-linecap="round"/>' + st(85, 309, 1.5) + st(195, 199, 1.6) + '<g transform="translate(346 48) scale(2)">' + cometArt().replace('class="tail"', 'transform="rotate(-45)"') + '</g>' +
      '<g transform="translate(300 210) scale(1.5)">' + stormArt() + '</g><g stroke="#1F2A2E" stroke-width="4" stroke-linejoin="round"><path d="M-10 410l90-60 80 50 80-44 90 58 90-50 110 60v60H-10z" fill="#A98BE0"/><path d="M-10 432q130-40 260-14t270-14v80H-10z" fill="#A9DDB4"/></g>' + house(76, 440, .95, 'pink', 'a').replace('lnl-h', 'lnl-h lit') + house(180, 440, .8, 'yellow', 'b').replace('lnl-h', 'lnl-h lit') + house(420, 440, .95, 'blue', 'c') + '</svg>';
  }, start: start
});
L._lineLaunch = {make: make, PLAN: PLAN};
})();
