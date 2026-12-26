/* Tile Garden: expanding and factorising with algebra tiles. Every tile sits at an exact place written as px + q, so a plot is
   only full when it is full for every length of x (after a round x changes length, and the rectangle still fits).
   Rounds: 'fill' lay tiles in a plot; 'order' say how many tiles a plot needs; 'build' make one rectangle; 'cut' x² − 9. */
(function () {
'use strict';
var L = window.LLG, M = L.MINUS, X = L.v('x'), SQ = '<sup>2</sup>', INK = '#1F2A2E', ROUNDS = 8, E = 1e-6;
var COL = {q: '#CDB6F1', s: '#8FD0A4', p: '#E3F2A6', u: '#FBE27D', n: '#F3A69C'};

/* ── algebra: a length is [p, q], meaning px + q ── */
function poly(a, b, c) { var o = ''; [[a, X + SQ], [b, X], [c, '']].forEach(function (t) { var k = t[0], n = Math.abs(k); if (!k) return; o += (o ? (k < 0 ? ' ' + M + ' ' : ' + ') : k < 0 ? M : '') + (n === 1 && t[1] ? '' : n) + t[1]; }); return o || '0'; }
function side(w) { return poly(0, w[0], w[1]); }
function mono(w) { return !w[0] || !w[1]; }
function mul(A, B) { return [A[0] * B[0], A[0] * B[1] + A[1] * B[0], A[1] * B[1]]; }
function fac(A, B) { var t; if (!mono(A) && (mono(B) || A[0] > B[0] || A[0] === B[0] && Math.abs(A[1]) > Math.abs(B[1]) || A[0] === B[0] && A[1] === -B[1] && A[1] < 0)) { t = A; A = B; B = t; } return mono(A) ? side(A) + '(' + side(B) + ')' : A[0] === B[0] && A[1] === B[1] ? '(' + side(A) + ')' + SQ : '(' + side(A) + ')(' + side(B) + ')'; }
function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
/* the tidy way to cover a plot A high and B wide. A minus length is cut off with red tiles that lie on top. */
function canon(A, B) {
  function cuts(s) { var o = [], i; for (i = 0; i < s[0]; i++) o.push({at: [i, 0], z: [1, 0]}); for (i = 0; i < Math.abs(s[1]); i++) o.push(s[1] > 0 ? {at: [s[0], i], z: [0, 1]} : {at: [s[0], -i - 1], z: [0, 1], neg: 1}); return o; }
  var out = []; cuts(A).forEach(function (r) { cuts(B).forEach(function (c) { out.push({k: r.z[0] && c.z[0] ? 'q' : r.z[0] || c.z[0] ? 's' : 'u', neg: c.neg || r.neg ? 1 : 0, x: c.at, y: r.at, w: c.z, h: r.z}); }); });
  return out.sort(function (a, b) { return a.neg - b.neg || 'qsu'.indexOf(a.k) - 'qsu'.indexOf(b.k); });
}

function make(r, lv, n) {
  function P(t, A, B, x) { return {t: t, A: A, B: B, x: x || r.pick([2.62, 3.41])}; }
  var b, p;
  if (lv === 'bronze') return [
    function () { return P('fill', [0, 2], [1, r.int(2, 3)], 3.41); }, function () { return P('build', [0, r.int(2, 3)], [1, r.int(1, 2)], 3.41); },
    function () { return P('order', [0, r.int(3, 4)], [1, r.int(2, 4)]); }, function () { p = r.pick([[2, 4], [3, 3], [5, 1], [3, 2], [2, 5]]); return P('build', [0, p[0]], [1, p[1]]); },
    function () { return P('order', [0, r.int(3, 5)], [1, r.int(1, 5)]); }, function () { p = r.pick([[2, 3], [2, 1], [3, 1], [2, 5]]); return P('build', [0, p[0]], [2, p[1]], 2.62); },
    function () { return P('order', [0, r.int(2, 4)], [2, r.pick([1, 3])], 2.62); }, function () { p = r.pick([[3, 1, 4], [3, 2, 3], [5, 1, 2], [2, 3, 2]]); return P('build', [0, p[0]], [p[1], p[2]], 2.62); }][n]();
  if (lv === 'silver') return [
    function () { return P('order', [1, 0], [1, r.int(2, 5)]); }, function () { return P('build', [1, 0], [1, r.int(3, 5)]); },
    function () { p = r.pick([[4, 1], [4, 2], [4, 3], [6, 1], [6, 2]]); return P('build', [0, p[0]], [1, p[1]], 2.62); }, function () { return P('order', [0, r.int(2, 4)], [1, -r.int(1, 3)], 4.38); },
    function () { return P('build', [0, r.int(2, 3)], [1, -r.int(2, 3)], 4.38); }, function () { return P('build', [2, 0], [1, r.int(1, 3)], 2.62); },
    function () { return r.chance(.5) ? P('order', [2, 0], [1, r.int(2, 4)], 2.62) : P('order', [1, 0], [1, -r.int(2, 3)], 4.38); }, function () { p = r.pick([[[1, 0], [1, -2]], [[1, 0], [1, -3]], [[0, 3], [2, -3]], [[0, 3], [2, -1]], [[0, 2], [2, -5]]]); return P('build', p[0], p[1], p[1][0] > 1 ? 3.41 : 4.38); }][n]();
  return [
    function () { p = r.pick([[1, 2], [1, 3], [2, 3]]); return P('order', [1, p[0]], [1, p[1]]); }, function () { p = r.pick([[1, 2], [1, 3], [2, 2]]); return P('build', [1, p[0]], [1, p[1]], 2.62); },
    function () { b = r.int(2, 4); return P('order', [1, b], [1, b]); }, function () { p = r.pick([[2, 3], [1, 4], [1, 5]]); return P('build', [1, p[0]], [1, p[1]], 2.62); },
    function () { b = r.int(2, 4); return P('cut', [1, -b], [1, b], b + 2.38); }, function () { p = r.pick([[2, 4], [3, 4], [2, 5]]); return P('order', [1, p[0]], [1, p[1]], 2.62); },
    function () { p = r.pick([[2, 4], [3, 3], [1, 6], [2, 5]]); return P('build', [1, p[0]], [1, p[1]], 2.62); }, function () { p = r.pick([[2, 1, 1], [2, 1, 2], [2, 1, 3], [3, 1, 1]]); return P('build', [1, p[2]], [p[0], p[1]], 2.62); }][n]();
}

/* ── drawing ── */
function sym(id, c, c2) { for (var i = 0, s = ''; i < 6; i++) { var a = i * Math.PI / 3; s += '<circle cx="' + (6.2 * Math.cos(a)).toFixed(1) + '" cy="' + (6.2 * Math.sin(a)).toFixed(1) + '" r="4.6"/>'; } return '<symbol id="' + id + '" viewBox="-14 -14 28 28"><path d="M-12-6Q-5-9 0 0Q-9 3-12-6zM12 7Q4 10 0 0Q9-3 12 7z" fill="#4FA86A" stroke="' + INK + '" stroke-width="1.4"/><g fill="' + c + '" stroke="' + INK + '" stroke-width="1.5">' + s + '</g><circle r="3.9" fill="' + c2 + '" stroke="' + INK + '" stroke-width="1.4"/></symbol>'; }
var DEFS = '<defs>' + sym('tgq', '#9C6FE0', '#FBE27D') + sym('tgs', '#F0719F', '#FFF6D2') + sym('tgu', '#FFFFFF', '#F2A93B') + '<pattern id="tgh" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h5v10H0z" fill="#E58478" opacity=".55"/></pattern><pattern id="tgf" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M0 11q10-5 20 0t20 0" fill="none" stroke="#A97645" stroke-width="2.4" opacity=".6"/><circle cx="9" cy="19" r="1.6" fill="#8A5A2E" opacity=".5"/><circle cx="31" cy="4" r="1.4" fill="#F0D3AC" opacity=".8"/></pattern></defs>';
function fl(k, x, y, d, s) { d *= s; return s > .02 ? '<use href="#tg' + k + '" x="' + (x - d / 2).toFixed(1) + '" y="' + (y - d / 2).toFixed(1) + '" width="' + d.toFixed(1) + '" height="' + d.toFixed(1) + '"/>' : ''; }
/* one tile, w by h pixels; gr = how far its flowers have grown (0 to 1) */
function tile(k, neg, w, h, gr) {
  gr = gr || 0; var m = Math.min(w, h), t = k === 'q' ? 'x²' : k === 's' ? 'x' : '1', f = k === 'p' ? 0 : Math.max(neg ? 11 : 13, Math.min(k === 'q' ? 44 : 27, m * (k === 'q' ? .36 : neg ? .5 : .62))), s = '', i, j, d;
  s += '<rect x="1.5" y="1.5" width="' + (w - 3).toFixed(1) + '" height="' + (h - 3).toFixed(1) + '" rx="' + Math.min(7, m * .16).toFixed(1) + '" fill="' + (neg ? COL.n : COL[k] || COL.q) + '" stroke="' + INK + '" stroke-width="2.6"/>';
  if (k === 'p' && !gr) for (i = 0; i < Math.floor(w / 34); i++) for (j = 0; j < Math.floor(h / 34); j++) s += '<path d="M' + (24 + i * 34 + (j % 2) * 9) + ' ' + (36 + j * 34) + 'l-4-8m4 8v-10m0 10l4-8" stroke="#22693C" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>';
  if (neg) s += '<rect x="3" y="3" width="' + (w - 6).toFixed(1) + '" height="' + (h - 6).toFixed(1) + '" rx="4" fill="url(#tgh)"/>';
  else if (k !== 'u' && k !== 'p') s += w >= h && k === 's' ? '<path d="M8 ' + h * .27 + 'h' + (w - 16) + '" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>' : '<path d="M' + (k === 'q' ? 9 : w * .27) + ' 9v' + (h - 18) + '" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>';
  if (f && !(k === 'u' && !neg && gr > .4)) s += '<text x="' + w / 2 + '" y="' + (h / 2 + f * .34) + '" font-size="' + f.toFixed(0) + '" font-weight="700" ' + (k === 'u' ? '' : 'font-style="italic" ') + 'text-anchor="middle" style="font-family:Fraunces,serif" fill="' + INK + '">' + (neg ? M : '') + t + '</text>';
  if (gr && !neg) {
    if (k === 'u') s += fl('u', w / 2, h / 2, m * .96, gr);
    if (k === 's') { d = Math.min(m * .95, Math.max(w, h) * .32); [.17, .83].forEach(function (z) { s += w > h ? fl('s', w * z, h / 2, d, gr) : fl('s', w / 2, h * z, d, gr); }); }
    if (k === 'q') { d = m * .29; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) if (i !== 1 || j !== 1) s += fl('q', w * (.17 + .33 * i), h * (.17 + .33 * j), d, gr); }
    if (k === 'p') { d = 34; var a = Math.max(1, Math.round(w / 46)), b = Math.max(1, Math.round(h / 46)); for (i = 0; i < a; i++) for (j = 0; j < b; j++) s += fl('qsu'[(i + j) % 3], w * (i + .5) / a, h * (j + .5) / b, d, gr); }
  }
  return s;
}
function tree(x, y, r, c) { for (var i = 0, s = '', q = ''; i < 9; i++) { var a = i * .698; s += '<circle cx="' + (x + r * .72 * Math.cos(a)).toFixed(0) + '" cy="' + (y + r * .72 * Math.sin(a)).toFixed(0) + '" r="' + (r * .36).toFixed(0) + '"/>'; if (i % 3 === 0) q += 'M' + (x + r * .4 * Math.cos(a)).toFixed(0) + ' ' + (y + r * .4 * Math.sin(a)).toFixed(0) + 'q8-10 18-3'; } return '<ellipse cx="' + (x + 8) + '" cy="' + (y + 12) + '" rx="' + r * 1.05 + '" ry="' + r + '" fill="#2E6B45" opacity=".28"/><g fill="' + c + '" stroke="' + INK + '" stroke-width="7">' + s + '</g><g fill="' + c + '">' + s + '<circle cx="' + x + '" cy="' + y + '" r="' + r * .8 + '"/></g><path d="' + q + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>'; }

function start(g) {
  var W = g.W, H = g.H, wide = g.wide, OX = wide ? 150 : 62, OY = wide ? 140 : 108, MW = wide ? 590 : 346, MH = wide ? 338 : 252,
    n = 0, bad = [], seen = {}, e, x = 3, u = 40, ox = OX, oy = OY, items = [], left = {}, piles = [], sel = -1, dr = null, busy = true, slips = 0, hints = 0, ghost = null, rc = null, gr = 0, grow = false, wob = 0, opts = null, ord = null, spill = null, cut = 0, claim = null, cur = -1, pulse = 0, hold = null, bn = 0;
  function v(a) { return a[0] * x + a[1]; }

  /* ── the garden ── */
  var s = '<rect x="-600" y="-600" width="2400" height="1900" fill="#A9D98C"/>', i, bx = [];
  for (i = -8; i < 24; i += 2) s += '<path d="M' + (i * 80 - 200) + ' -600h80l300 1900h-80z" fill="#9CD07F"/>';
  if (wide) {
    s += '<path d="M770-600h440v1900h-440z" fill="#EAD9B8"/><g fill="none" stroke="#CDB68B" stroke-width="3"><path d="M770 40h440M770 130h440M770 220h440M770 310h440M770 400h440M770 490h440M770 580h440M850-10v50M980-10v50M1120 -10v50M800 40v90M1190 40v90M800 220v90M1190 220v90M800 400v90M1190 400v90M860 490v90M1010 490v90M1130 490v90M800 580v90M940 580v90M1100 580v90"/></g><path d="M770-600v1900M1210-600v1900" stroke="' + INK + '" stroke-width="4"/>';
    s += tree(-60, 80, 92, '#63B377') + tree(-70, 330, 74, '#7CC48C') + tree(-40, 560, 96, '#63B377') + tree(1290, 120, 90, '#7CC48C') + tree(1300, 420, 104, '#63B377') + tree(20, 10, 46, '#8FD09B');
    s += '<g stroke="' + INK + '" stroke-width="3.5"><path d="M-380 180c60-60 200-30 190 60s-120 110-190 60-60-70 0-120z" fill="#8CCBE6"/></g>';
  } else s += '<path d="M-600 372h1700v900h-1700z" fill="#EAD9B8"/><path d="M-600 372h1700" stroke="' + INK + '" stroke-width="4"/>' + tree(-60, 80, 60, '#63B377') + tree(-70, 260, 50, '#7CC48C') + tree(480, 120, 60, '#63B377') + tree(490, 300, 50, '#7CC48C');
  for (i = 0; i < ROUNDS; i++) bx.push(wide ? [96 + i * 88, 560] : [32 + i * 51, 612]);
  bx.forEach(function (b) { s += '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="' + (wide ? 34 : 21) + '" ry="' + (wide ? 25 : 17) + '" fill="#C99B6A" stroke="' + INK + '" stroke-width="3"/><path d="M' + (b[0] - 14) + ' ' + (b[1] + 2) + 'q7-5 14 0t14 0" fill="none" stroke="#8A5A2E" stroke-width="2.5"/>'; });
  g.svg(DEFS + s);
  var beds = g.svg(), lay = g.svg('<g class="soil"></g><g class="tl"></g><g class="over"></g><g class="tray"></g><g class="rul"></g><g class="fly"></g><rect class="hit" x="-600" y="-600" width="2400" height="1900" fill="transparent"/>'), q = function (c) { return lay.querySelector('.' + c); }, Lsoil = q('soil'), Lt = q('tl'), Lo = q('over'), Ltr = q('tray'), Lr = q('rul'), Lf = q('fly');
  var sign = g.div('tg-sign', '', wide ? 110 : 8, wide ? 5 : 4, wide ? 640 : 404, wide ? 50 : 40), head = g.div('tg-head', '', wide ? 790 : 8, wide ? 52 : 376, wide ? 400 : 404), pan = g.div('tg-pan', '', wide ? 790 : 6, wide ? 98 : 380, wide ? 400 : 408, 0), ctl = g.div('tg-ctl', '', wide ? 790 : 6, wide ? 434 : 536, wide ? 400 : 408);
  var who = g.div('tg-who', g.creature('gardener7', {tone: 'orange', body: 'bean', top: 'leaf', eyes: 2, mood: 'happy'}), wide ? 1088 : 358, wide ? 492 : 318, wide ? 96 : 54);

  /* ── exact geometry ── */
  function R(i) { var l = v(i.x), t = v(i.y); return {l: l, t: t, r: l + v(i.w), b: t + v(i.h)}; }
  function cross(a, b) { return Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)); }
  function touch(a, b) { var h = Math.min(a.r, b.r) - Math.max(a.l, b.l), w = Math.min(a.b, b.b) - Math.max(a.t, b.t); return (Math.abs(a.r - b.l) < E || Math.abs(a.l - b.r) < E) && w > E ? w : (Math.abs(a.b - b.t) < E || Math.abs(a.t - b.b) < E) && h > E ? h : 0; }
  function room() { return e.t === 'fill' ? {l: 0, t: 0, r: v(e.B), b: v(e.A)} : {l: 0, t: 0, r: MW / u, b: MH / u}; }
  /* every place a tile may go: its edges must meet edges that are already there */
  function spots(o) {
    var pos = items.filter(function (i) { return !i.neg; }), red = items.filter(function (i) { return i.neg; }), box = room(), fr = e.t === 'fill', out = [];
    if (!o.neg && !pos.length && !fr) return [{x: [0, 0], y: [0, 0], c: 1}];
    function lines(a, z) { var m = {}; function put(p) { m[v(p).toFixed(4)] = p; } put([0, 0]); if (fr) put(sub(a === 'x' ? e.B : e.A, o[z])); pos.concat(o.neg ? red : []).forEach(function (i) { var hi = add(i[a], i[z]); [i[a], hi, sub(i[a], o[z]), sub(hi, o[z])].forEach(put); }); return Object.keys(m).map(function (k) { return m[k]; }).filter(function (p) { return v(p) > -E && v(p) + v(o[z]) < (a === 'x' ? box.r : box.b) + E; }); }
    var xs = lines('x', 'w'), ys = lines('y', 'h'), rp = pos.map(R), rr = red.map(R);
    xs.forEach(function (a) { ys.forEach(function (b) {
      var r = R({x: a, y: b, w: o.w, h: o.h}), c = 0, k, ar = (r.r - r.l) * (r.b - r.t), on = 0;
      if (o.neg) { for (k = 0; k < rr.length; k++) if (cross(r, rr[k]) > E) return; for (k = 0; k < rp.length; k++) on += cross(r, rp[k]); if (Math.abs(on - ar) > E) return; for (k = 0; k < rr.length; k++) c += touch(r, rr[k]); for (k = 0; k < rp.length; k++) if (Math.abs(r.r - rp[k].r) < E || Math.abs(r.b - rp[k].b) < E) c += .5; }
      else { for (k = 0; k < rp.length; k++) { if (cross(r, rp[k]) > E) return; c += touch(r, rp[k]); } if (fr) { if (r.l < E || r.r > box.r - E) c += r.b - r.t; if (r.t < E || r.b > box.b - E) c += r.r - r.l; } if (c < .1) return; if (r.l < E) c += .4; if (r.t < E) c += .4; }
      out.push({x: a, y: b, c: c});
    }); });
    return out;
  }
  /* what is left in the sun (tiles that no red tile covers): is it one full rectangle? */
  function sun() {
    function uniq(a, z) { var m = {}; items.forEach(function (i) { [i[a], add(i[a], i[z])].forEach(function (p) { m[v(p).toFixed(4)] = p; }); }); return Object.keys(m).sort(function (a, b) { return a - b; }).map(function (k) { return m[k]; }); }
    var xs = uniq('x', 'w'), ys = uniq('y', 'h'), rs = items.map(R), on = {}, a0 = 99, a1 = -1, b0 = 99, b1 = -1, i, j;
    for (i = 0; i < xs.length - 1; i++) for (j = 0; j < ys.length - 1; j++) { var mx = (v(xs[i]) + v(xs[i + 1])) / 2, my = (v(ys[j]) + v(ys[j + 1])) / 2, z = 0; rs.forEach(function (r, k) { if (mx > r.l && mx < r.r && my > r.t && my < r.b) z += items[k].neg ? -9 : 1; }); if (z > 0) { on[i + ',' + j] = 1; a0 = Math.min(a0, i); a1 = Math.max(a1, i); b0 = Math.min(b0, j); b1 = Math.max(b1, j); } }
    if (a1 < 0) return null; for (i = a0; i <= a1; i++) for (j = b0; j <= b1; j++) if (!on[i + ',' + j]) return null;
    return {x: xs[a0], y: ys[b0], w: sub(xs[a1 + 1], xs[a0]), h: sub(ys[b1 + 1], ys[b0])};
  }
  function total(list) { var t = {q: 0, s: 0, u: 0}; list.forEach(function (i) { t[i.k] += i.neg ? -1 : 1; }); return t; }

  /* ── pictures of the state ── */
  function px(p) { return ox + v(p) * u; } function py(p) { return oy + v(p) * u; }
  function put(i, extra) { return '<g transform="translate(' + px(i.x).toFixed(1) + ' ' + py(i.y).toFixed(1) + ')' + (i.z ? ' scale(' + i.z + ')' : '') + '"' + (extra || '') + '>' + tile(i.k, i.neg, v(i.w) * u, v(i.h) * u, i.neg ? 0 : gr) + (i.k === 'p' && !gr && cut ? sizes(i.w, i.h) : '') + '</g>'; }
  function sizes(w, h) { var W = v(w) * u, H = v(h) * u, F = wide ? 21 : 15; function t(x, y, z, r) { return '<text transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(-90)' : '') + '" font-size="' + F + '" font-weight="700" text-anchor="middle" stroke="#E3F2A6" stroke-width="7" stroke-linejoin="round" paint-order="stroke" fill="' + INK + '">' + L.text(side(z)) + '</text>'; } return t(W / 2, F + 2, w) + t(F + 2, H / 2 + 4, h, 1); }
  function rect(r, st) { return '<rect x="' + px(r.x) + '" y="' + py(r.y) + '" width="' + v(r.w) * u + '" height="' + v(r.h) * u + '" ' + st + '/>'; }
  function soil() {
    var f = e.t === 'fill' || e.t === 'order', w = f ? v(e.B) * u : MW, h = f ? v(e.A) * u : MH, a = f ? ox : OX, b = f ? oy : OY;
    if (e.t === 'cut') { Lsoil.innerHTML = '<g>' + rect({x: cut === 3 ? [1, -e.b] : [1, -e.b], y: [1, -e.b], w: [0, e.b], h: [0, e.b]}, 'rx="8" fill="#8CCBE6" stroke="' + INK + '" stroke-width="3.5"') + '<g transform="translate(' + (px([1, -e.b]) + e.b * u / 2) + ' ' + (py([1, -e.b]) + e.b * u / 2) + ')"><path d="M-34-22q8-7 16 0t16 0M4 26q8-7 16 0t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text y="10" font-size="' + (wide ? 27 : 20) + '" font-weight="700" text-anchor="middle" fill="' + INK + '">' + M + e.b * e.b + '</text></g></g>'; return; }
    Lsoil.innerHTML = '<rect x="' + (a - 9) + '" y="' + (b - 9) + '" width="' + (w + 18) + '" height="' + (h + 18) + '" rx="12" fill="#B9855A" stroke="' + INK + '" stroke-width="3.5"/><rect x="' + (a - 1) + '" y="' + (b - 1) + '" width="' + (w + 2) + '" height="' + (h + 2) + '" rx="4" fill="#CFA271" stroke="' + INK + '" stroke-width="2.5"/><rect x="' + a + '" y="' + b + '" width="' + w + '" height="' + h + '" fill="url(#tgf)"/>';
  }
  function draw() {
    Lt.innerHTML = items.filter(function (i) { return !(dr && dr.it === i); }).map(function (i) { return put(i, i.neg && gr ? ' opacity="' + (1 - .08 * gr) + '"' : ''); }).join('');
    var o = '';
    if (ghost) o += ghost.map(function (i) { return rect(i, 'fill="' + (i.neg ? '#E58478' : '#fff') + '" fill-opacity=".2" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"'); }).join('');
    if (e.t === 'order' && e.B[1] < 0) o += rect({x: [0, 0], y: [0, 0], w: e.B, h: e.A}, 'fill="none" stroke="' + INK + '" stroke-width="5" stroke-dasharray="2 0"');
    if (spill) { spill.bare.forEach(function (i) { o += rect(i, 'class="tg-bare" fill="#fff" fill-opacity=".35" stroke="#C2410C" stroke-width="4" stroke-dasharray="8 6"'); }); spill.more.forEach(function (i, k) { o += '<g transform="translate(' + (ox + Math.max(v(e.B), e.B[1] < 0 ? v([e.B[0], 0]) : 0) * u + 14 + (k % 5) * 9) + ' ' + (oy + 4 + k * 11) + ')">' + tile(i.k, i.neg, v(i.w) * u, v(i.h) * u, 0) + '</g>'; }); }
    if (rc && !gr) o += rect(rc, 'class="tg-glow" rx="6" fill="none" stroke="#fff" stroke-width="7"') + rect(rc, 'rx="6" fill="none" stroke="' + INK + '" stroke-width="4"');
    if (claim) o += rect({x: rc.x, y: rc.y, w: claim[1], h: claim[0]}, 'fill="#fff" fill-opacity=".25" stroke="#C2410C" stroke-width="5" stroke-dasharray="12 8"');
    if (e.t === 'cut' && !cut) { var a = px([1, -e.b]), b = py([1, -e.b]), m = px([1, 0]), z = py([1, 0]); o += '<g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M' + ox + ' ' + b + 'H' + a + 'M' + a + ' ' + oy + 'V' + b + '" stroke="' + INK + '" stroke-width="9" opacity=".25"/><path class="tg-glow" stroke-dasharray="12 11" d="M' + ox + ' ' + b + 'H' + a + 'M' + a + ' ' + oy + 'V' + b + '"/></g>'; }
    Lo.innerHTML = o; rulers(); signs(); tray();
  }
  /* rulers beside the plot. In a plot that is given, each x and each 1 is marked. */
  function rulers() {
    var r = e.t === 'fill' || e.t === 'order' ? {x: [0, 0], y: [0, 0], w: e.B, h: e.A} : rc && gr ? rc : e.live ? (items.length ? sun() : null) : e.t === 'cut' && !cut ? {x: [0, 0], y: [0, 0], w: [1, 0], h: [1, 0]} : null, T = wide ? 24 : 18, F = wide ? 19 : 15, s = '';
    if (!r) { Lr.innerHTML = ''; return; }
    function bar(a, z, top) {
      var o = '', at = top ? px(a) : py(a), segs = [], i, w = 0, U = u, neg = z[1] < 0;
      for (i = 0; i < z[0]; i++) segs.push([w, x, 's', 'x']), w += x; for (i = 0; i < z[1]; i++) segs.push([w, 1, 'u', '1']), w += 1;
      if (neg) for (i = 0; i < -z[1]; i++) segs.push([w - i - 1, 1, 'n', M + '1']);
      segs.forEach(function (g) { var a = at + g[0] * U, l = g[1] * U, off = (top ? py(r.y) : px(r.x)) - T - 5 - (e.t === 'build' || e.t === 'cut' ? 4 : 6); o += '<rect ' + (top ? 'x="' + a + '" y="' + off + '" width="' + l + '" height="' + T + '"' : 'y="' + a + '" x="' + off + '" height="' + l + '" width="' + T + '"') + ' rx="4" fill="' + COL[g[2]] + '" stroke="' + INK + '" stroke-width="2.4"/>' + (l > F * .9 ? '<text x="' + (top ? a + l / 2 : off + T / 2) + '" y="' + ((top ? off + T / 2 : a + l / 2) + F * .34) + '" font-size="' + (g[3].length > 1 ? F - 3 : F) + '" font-weight="700" text-anchor="middle" fill="' + INK + '">' + g[3] + '</text>' : ''); });
      return o;
    }
    s = bar(r.x, r.w, true) + bar(r.y, r.h, false);
    function tag(X, Y, z, rot) { var t = L.text(side(z)), w = t.length * (wide ? 13 : 9.5) + (wide ? 26 : 16), h = wide ? 36 : 25; return '<g transform="translate(' + X + ' ' + Y + ')' + (rot ? ' rotate(-90)' : '') + '"><rect x="' + -w / 2 + '" y="' + -h / 2 + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="#fff" stroke="' + INK + '" stroke-width="2.6"/><text y="' + (wide ? 9 : 6.5) + '" font-size="' + (wide ? 26 : 19) + '" font-weight="700" text-anchor="middle" style="font-family:Fraunces,serif" fill="' + INK + '">' + t.replace(/x/g, '<tspan font-style="italic">x</tspan>') + '</text></g>'; }
    s += tag(px(r.x) + v(r.w) * u / 2, py(r.y) - (wide ? 54 : 42), r.w) + tag(px(r.x) - (wide ? 76 : 42), py(r.y) + v(r.h) * u / 2, r.h, !wide);
    Lr.innerHTML = s;
  }
  function signs() {
    var t, br = fac(e.A, e.B), full = poly(e.a, e.m, e.c);
    if (e.t === 'fill') { var c = total(items); t = br + ' = ' + (items.length ? poly(c.q, c.s, c.u) : '<i class="tg-q">?</i>'); }
    else if (e.t === 'order') t = br + ' = ' + (gr ? full : ord.q || ord.s || ord.u ? '<span class="tg-try">' + poly(ord.q, ord.s, ord.u) + '</span>' : '<i class="tg-q">?</i>');
    else t = full + ' = ' + (gr ? br : e.t === 'build' && e.A[1] * e.A[0] === 0 ? '<i class="tg-q">?</i>(<i class="tg-q">?</i>)' : '(<i class="tg-q">?</i>)(<i class="tg-q">?</i>)');
    if (sign._t !== t) { sign._t = t; sign.innerHTML = '<span>' + t + '</span>'; }
  }
  function cell(i) { return wide ? {x: 796 + (i % 2) * 197, y: 98 + Math.floor(i / 2) * 163, w: 189, h: 154} : {x: 8 + i * 102, y: 404, w: 98, h: 122}; }
  function tray() {
    if (e.t !== 'fill' && e.t !== 'build' || opts || gr) { Ltr.innerHTML = ''; return; }
    var k = Math.min(u, (wide ? 30 : 17.5) * 3.8 / Math.max(3, x));
    Ltr.innerHTML = piles.map(function (p, i) {
      var c = cell(i), w = v(p.w) * k, h = v(p.h) * k, m = e.t === 'fill' ? 9 : left[p.k]; if (p.k === 'u') w = h = wide ? 44 : 34;
      return '<g opacity="' + (m ? 1 : .4) + '"><rect x="' + c.x + '" y="' + (c.y + 5) + '" width="' + c.w + '" height="' + c.h + '" rx="16" fill="' + INK + '"/><rect x="' + c.x + '" y="' + c.y + '" width="' + c.w + '" height="' + c.h + '" rx="16" fill="' + (sel === i ? '#FFF1B0' : '#FFF9EC') + '" stroke="' + INK + '" stroke-width="' + (sel === i ? 5 : 3) + '"/>' + [2, 1, 0].filter(function (z) { return z < m; }).map(function (z) { return '<g transform="translate(' + (c.x + c.w / 2 - w / 2 + z * 5 - 4) + ' ' + (c.y + (c.h - (e.t === 'fill' ? 0 : wide ? 22 : 24)) / 2 - h / 2 - z * 4 + 4) + ')">' + tile(p.k, p.neg, w, h, 0) + '</g>'; }).join('') + (e.t === 'fill' ? '' : '<text x="' + (c.x + c.w - 12) + '" y="' + (c.y + c.h - 9) + '" font-size="' + (wide ? 22 : 17) + '" font-weight="700" text-anchor="end" fill="' + INK + '">' + m + ' left</text>') + '</g>';
    }).join('');
  }
  function buttons() {
    head.innerHTML = gr ? 'In this garden' : opts ? 'Which one is this garden?' : e.t === 'build' ? '' : e.t === 'order' ? 'Tiles to order' : e.t === 'cut' ? 'One lawn, one pond' : '';
    head.style.display = head.innerHTML && wide ? '' : 'none';
    pan.innerHTML = gr ? '<div class="tg-sum">' + (e.t === 'cut' ? '<p><span>Lawn</span><b>' + X + SQ + '</b></p><p><span>Pond</span><b>' + M + e.b * e.b + '</b></p><p><span>Long side</span><b>' + side(e.B) + '</b></p><p><span>Short side</span><b>' + side(e.A) + '</b></p>' : [['q', e.a, 54, 54], ['s', e.m, 62, 24], ['u', e.c, 26, 26]].filter(function (k) { return k[1]; }).map(function (k) { return '<p><svg viewBox="-2 -2 66 58"><g transform="translate(' + (31 - k[2] / 2) + ' ' + (27 - k[3] / 2) + ')">' + tile(k[0], k[1] < 0, k[2], k[3], 0) + '</g></svg><span>× ' + Math.abs(k[1]) + '</span><b>' + poly(k[0] === 'q' ? k[1] : 0, k[0] === 's' ? k[1] : 0, k[0] === 'u' ? k[1] : 0) + '</b></p>'; }).join('')) + '</div>' : opts ? '<div class="tg-cards">' + (wide ? '' : '<b>Which one is this garden?</b>') + opts.map(function (o, i) { return '<button type="button" class="llg-key" data-o="' + i + '"><span>' + o.t + '</span></button>'; }).join('') + '</div>' :
      e.t === 'order' && !gr ? '<div class="tg-ord">' + ord.keys.map(function (k) { var w = k === 'q' ? 54 : k === 's' ? 62 : 26, h = k === 'q' ? 54 : 24; return '<div class="tg-row"><svg viewBox="-3 -3 68 60">' + '<g transform="translate(' + (31 - w / 2) + ' ' + (27 - h / 2) + ')">' + tile(k, ord[k] < 0, w, h, 0) + '</g></svg><button type="button" class="llg-key" data-st="' + k + ',-1" aria-label="One fewer ' + (k === 'q' ? 'x squared' : k === 's' ? 'x' : 'small square') + '">' + M + '</button><b>' + L.num(ord[k]) + '</b><button type="button" class="llg-key" data-st="' + k + ',1" aria-label="One more ' + (k === 'q' ? 'x squared' : k === 's' ? 'x' : 'small square') + '">+</button></div>'; }).join('') + '</div>' :
      e.t === 'cut' && !gr ? '<div class="tg-cut">' + (cut ? '<p>Drag the loose piece to a new place. Tap it to turn it.</p><button type="button" class="llg-key" data-c="turn">Turn the piece</button><button type="button" class="llg-key" data-c="right">Put it on the right</button><button type="button" class="llg-key" data-c="below">Put it below</button>' : '<p>The pond took ' + e.b + ' by ' + e.b + ' out of an ' + X + ' by ' + X + ' lawn.</p><button type="button" class="llg-key" data-c="across">Cut across</button><button type="button" class="llg-key" data-c="down">Cut down</button>') + '</div>' : '';
    ctl.innerHTML = gr || opts ? '' : (e.t === 'order' ? '<button type="button" class="llg-key llg-key--main" data-a="plant">Plant them</button>' : '') + '<button type="button" class="llg-key" data-a="hint">Hint</button>' + (e.t === 'build' ? '<button type="button" class="llg-key" data-a="clear">Clear the plot</button>' : e.t === 'cut' && cut ? '<button type="button" class="llg-key" data-a="uncut">Undo the cut</button>' : '');
  }
  function hint0() {
    g.say(e.t === 'fill' ? 'Fill the plot. Drag tiles onto the soil.' : e.t === 'order' ? 'How many tiles fill this plot? Set each number.' : e.t === 'cut' ? (cut ? 'Move the loose piece. Make one full rectangle.' : 'Cut the lawn along a dotted line.') : e.neg ? 'Red tiles cover. Leave one full rectangle in the sun.' : 'Use every tile. Make one full rectangle.');
  }

  /* ── a round ── */
  function next() {
    if (n >= ROUNDS) return g.end({line: ROUNDS - bad.length + ' of ' + ROUNDS + ' plots were right first time.'});
    for (var i = 0; i < 40; i++) { e = make(g.rng, g.level, n); var id = '' + mul(e.A, e.B); if (!seen[id]) break; } seen[id] = 1;
    var P = mul(e.A, e.B), z; e.a = P[0]; e.m = P[1]; e.c = P[2]; e.neg = e.B[1] < 0; e.live = e.t === 'build' && n === 1 && g.level === 'bronze'; e.b = Math.abs(e.B[1]);
    x = e.x0 = e.x; items = []; ghost = spill = rc = claim = opts = dr = null; gr = 0; grow = false; wob = 0; slips = hints = cut = 0; cur = -1; sel = -1; ox = OX; oy = OY;
    var w = e.neg ? v([e.B[0], 0]) : v(e.B), h = v(e.A);
    if (e.t === 'fill') u = Math.min(MW / w, MH / h, wide ? 92 : 50); else if (e.t === 'order') u = Math.min(MW / (w + 1.4), MH / h, wide ? 88 : 48);
    else if (e.t === 'cut') u = Math.min(MW / (x + e.b + .2), MH / (x + e.b + .2)); else { z = mono(e.A) && !e.A[0] && e.A[1] % 2 === 0 && e.A[1] > 2 ? (e.A[1] === 6 ? 3 : 2) : e.A[0] === 2 && !e.A[1] ? 2 : 1; u = Math.max(wide ? 33 : 24, Math.min(MW / (w * z + (z > 1 ? .1 : 1)), MH / Math.max(h, w), wide ? 62 : 42)); }
    if (e.t === 'fill' || e.t === 'order') { ox = OX + (MW - w * u - (e.t === 'order' ? 1.4 * u : 0)) / 2; oy = OY + (MH - h * u) / (wide ? 3 : 2); }
    left = {q: Math.abs(e.a), s: Math.abs(e.m), u: Math.abs(e.c)}; if (e.t === 'cut') { items = []; lawn(); }
    piles = []; if (e.t === 'fill' || e.t === 'build') { if (left.q) piles.push({k: 'q', neg: 0, w: [1, 0], h: [1, 0]}); if (left.s) { piles.push({k: 's', neg: e.m < 0 ? 1 : 0, w: [1, 0], h: [0, 1]}); piles.push({k: 's', neg: e.m < 0 ? 1 : 0, w: [0, 1], h: [1, 0]}); } if (left.u) piles.push({k: 'u', neg: e.c < 0 ? 1 : 0, w: [0, 1], h: [0, 1]}); }
    ord = e.t === 'order' ? {q: 0, s: 0, u: 0, keys: g.level === 'bronze' ? ['s', 'u'] : ['q', 's', 'u']} : null;
    who.hidden = !wide && e.t !== 'fill' && e.t !== 'order'; g.dots(n, ROUNDS, bad); flowers(); soil(); draw(); buttons(); hint0(); busy = false;
  }
  function flowers() { beds.innerHTML = bx.slice(0, n).map(function (b, i) { var d = wide ? 40 : 25; return fl('qsu'[i % 3], b[0] - d * .42, b[1] - 6, d, 1) + fl('suq'[i % 3], b[0] + d * .42, b[1] - 4, d, 1) + fl('uqs'[i % 3], b[0], b[1] + 6, d, 1); }).join(''); }
  function lawn() { items = [{k: 'p', x: [0, 0], y: [0, 0], w: [1, 0], h: [1, -e.b]}, {k: 'p', x: [0, 0], y: [1, -e.b], w: [1, -e.b], h: [0, e.b]}]; }

  function place(p, a, b) { // p a pile, at (a, b)
    if (busy || e.t === 'build' && !left[p.k]) return false; items.push({k: p.k, neg: p.neg, x: a, y: b, w: p.w, h: p.h, at: Date.now()}); if (e.t === 'build') left[p.k]--; g.sfx('pop'); cur = -1;
    if (e.t === 'build' && !left[p.k] && sel >= 0 && piles[sel].k === p.k) sel = -1; draw(); check(); return true;
  }
  function lift(i) { items.splice(items.indexOf(i), 1); if (e.t === 'build') left[i.k]++; if (!i.neg) items.slice().forEach(function (r) { if (!r.neg) return; var a = 0, z = R(r); items.forEach(function (o) { if (!o.neg) a += cross(z, R(o)); }); if (Math.abs(a - (z.r - z.l) * (z.b - z.t)) > E) { items.splice(items.indexOf(r), 1); left[r.k]++; } }); }
  function clear() { items.slice().forEach(function (i) { if (e.t === 'build') left[i.k]++; }); items = []; draw(); }

  function check() {
    var s = sun(), t = total(items);
    if (e.t === 'fill') { var ar = 0; items.forEach(function (i) { ar += v(i.w) * v(i.h); }); if (Math.abs(ar - v(e.A) * v(e.B)) < E) { rc = {x: [0, 0], y: [0, 0], w: e.B, h: e.A}; win(); } else g.say('Keep going until no soil shows.'); return; }
    if (left.q || left.s || left.u) { if (hints < 1) hint0(); return; }
    if (!s) { g.say(e.neg ? 'Not one rectangle yet. Move the red tiles together.' : 'All planted, but it is not a rectangle. Move some tiles.'); g.sfx('bump'); return; }
    var P = mul(s.w, s.h); if (P[0] !== e.a || P[1] !== e.m || P[2] !== e.c) return; // cannot happen while x is not a friendly number
    var out = mono(s.h) ? s.h : s.w, inn = out === s.h ? s.w : s.h, k = L.gcd(inn[0], inn[1]);
    if (mono(out) && k > 1) {
      slips++; busy = true; rc = s; draw(); g.sfx('bump'); var big = [out[0] * k, out[1] * k];
      g.feedback({ok: false, title: 'True! But can the outside be bigger?', why: '<b>' + fac(out, inn) + '</b> is equal to ' + poly(e.a, e.m, e.c) + '. But ' + Math.abs(inn[0]) + X + ' and ' + Math.abs(inn[1]) + ' still share ' + k + '. Make the side <b>' + side(out) + '</b> grow to <b>' + side(big) + '</b>.', next: 'Plant it again'}).then(function () { rc = null; busy = false; clear(); buttons(); hint0(); });
      return;
    }
    rc = s; g.sfx('coin'); if (e.live) return win(); read();
  }
  /* read the sides: four ways to write it, three of them real slips */
  function read() {
    var A = e.A, B = e.B, right = fac(A, B), w = [], b = B[1], a = A[1], out = side(A);
    if (e.t === 'cut') w = [['(' + X + ' ' + M + ' ' + b + ')' + SQ, 'That is a square, ' + X + ' ' + M + ' ' + b + ' on both sides. Your garden is longer on one side.', [[1, -b], [1, -b]]], ['(' + X + ' + ' + b * b + ')(' + X + ' ' + M + ' ' + b * b + ')', 'The sides change by ' + b + ', the side of the pond. ' + b * b + ' is the area of the pond.'], ['(' + X + ' + ' + b + ')' + SQ, 'That is ' + X + ' + ' + b + ' on both sides. One side got shorter by ' + b + '.', [[1, b], [1, b]]]];
    else if (mono(A)) {
      var all = A[0] ? A[0] * b : a * b;
      w = [[out + '(' + poly(0, B[0], all === b ? b + (b < 0 ? -1 : 1) : all) + ')', 'Look inside the brackets: that is one row only. One row has ' + Math.abs(b) + ', not ' + Math.abs(all === b ? b + (b < 0 ? -1 : 1) : all) + '.', [A, [B[0], all === b ? b + (b < 0 ? -1 : 1) : all]]],
        [out + '(' + side([B[0], -b]) + ')', b > 0 ? 'Minus means a part is covered. There are no red tiles here.' : 'The red tiles cover a part, so the side is shorter than ' + poly(0, B[0], 0) + '.', [A, [B[0], -b]]],
        A[0] ? [Math.abs(b) + '(' + poly(0, B[0], A[0]).replace(/$/, '') + ')', 'One side is ' + out + ' long. Look at the tiles along that edge.'] : [a + X + '(' + side(B) + ')', 'Look at the edge on the left or the top: it is ' + a + ' small steps, not ' + a + X + '.', [[a, 0], B]]];
      if (A[0]) w[2][0] = b > 0 ? side(A) + ' + ' + poly(0, B[0], b) : side(A) + ' ' + M + ' ' + poly(0, B[0], -b), w[2][1] = 'That adds the two sides. The area is one side <b>times</b> the other.';
    } else {
      w = [['(' + side([1, a * b]) + ')(' + side([B[0], a + b]) + ')', 'Those are the numbers in ' + poly(e.a, e.m, e.c) + '. The sides are shorter: count the strips on each edge.', [[1, a * b], [B[0], a + b]]],
        ['(' + side([1, -a]) + ')(' + side([B[0], -b]) + ')', 'Minus would need red tiles. This garden has none.'], ['(' + side([1, a + 1]) + ')(' + side([B[0], b + (a === b ? 1 : 0)]) + ')', 'Count the small steps on each edge again. This would be bigger than your garden.', [[1, a + 1], [B[0], b + (a === b ? 1 : 0)]]]];
      if (B[0] > 1) w[0] = ['(' + side(A) + ')(' + side([B[0], e.m]) + ')', e.m + ' is all the strips together. They lie on two sides of the garden: ' + a * B[0] + ' and ' + b + '.', [A, [B[0], e.m]]];
    }
    var list = [{t: right, ok: 1}], got = {}; got[L.text(right)] = 1; w.forEach(function (o) { var k = L.text(o[0]); if (!got[k]) { got[k] = 1; list.push({t: o[0], why: o[1], r: o[2]}); } });
    opts = g.rng.shuffle(list); g.say('One full rectangle! Read its two sides.'); draw(); buttons();
  }
  function choose(i) {
    var o = opts && opts[i]; if (!o || busy) return; if (o.ok) { opts = null; return win(); }
    slips++; busy = true; g.no(); if (o.r) { var tall = v(rc.h) > v(rc.w) + E, A = o.r[0], B = o.r[1]; claim = mono(e.A) ? (rc.h[0] === e.A[0] && rc.h[1] === e.A[1] ? [A, B] : [B, A]) : tall ? (v(A) > v(B) ? [A, B] : [B, A]) : (v(A) > v(B) ? [B, A] : [A, B]); } draw();
    g.feedback({ok: false, title: claim ? 'That garden would be this size.' : 'Not that one.', why: o.why, next: 'Look again'}).then(function () { busy = false; claim = null; o.gone = 1; draw(); var b = pan.querySelector('[data-o="' + i + '"]'); if (b) b.disabled = true; });
  }

  /* ── the order: tiles fly to their places; bare soil and spare tiles show what went wrong ── */
  function step(k, d) { if (busy || !ord) return; ord[k] = Math.max(-20, Math.min(30, ord[k] + d)); if (spill) { spill = null; items = []; } g.sfx('tick'); var r = pan.querySelector('[data-st="' + k + ',1"]').parentNode; r.querySelector('b').textContent = L.num(ord[k]); draw(); r.querySelector('svg g').innerHTML = tile(k, ord[k] < 0, k === 'q' ? 54 : k === 's' ? 62 : 26, k === 'q' ? 54 : 24, 0); }
  function plant() {
    if (busy) return; if (!ord.q && !ord.s && !ord.u) { g.say('Set the numbers first. Tap + to order tiles.'); return; }
    busy = true; spill = null; items = []; var C = canon(e.A, e.B), need = {q: e.a, s: e.m, u: e.c}, go = [], bare = [], more = [];
    ['q', 's', 'u'].forEach(function (k) {
      var sl = C.filter(function (t) { return t.k === k; }), pos = sl.filter(function (t) { return !t.neg; }), m = ord[k], ok = m * need[k] > 0, c = ok ? Math.min(Math.abs(m), sl.length) : 0;
      go = go.concat(sl.slice(0, c)); bare = bare.concat(sl.slice(c)); for (var i = c; i < Math.abs(m); i++) more.push({k: k, neg: m < 0 ? 1 : 0, w: k === 'u' ? [0, 1] : k === 's' ? [0, 1] : [1, 0], h: k === 'u' ? [0, 1] : [1, 0]});
    });
    var i = 0; g.say('Planting…');
    (function lay() { if (i < go.length) { items.push(go[i++]); draw(); g.sfx('tick'); g.wait(go.length > 9 ? 45 : 80).then(lay); return; }
      if (!bare.length && !more.length) { rc = {x: [0, 0], y: [0, 0], w: e.B, h: e.A}; busy = false; win(); return; }
      slips++; spill = {bare: bare, more: more.slice(0, 12)}; draw(); g.no(); g.wait(500).then(function () { return g.feedback(wrongOrder(need, bare, more)); }).then(function () { busy = false; g.say('Change the numbers and plant again.'); });
    })();
  }
  function nm(k, c) { return c + ' ' + (k === 'q' ? 'big square' : k === 's' ? '<i class="llg-v">x</i> strip' : 'small square') + (c === 1 ? '' : 's'); }
  function wrongOrder(need, bare, more) {
    var A = e.A, B = e.B, rows = A[0] ? 0 : A[1], b = B[1], why, t = bare.length ? (bare[0].neg ? 'Some of it still sticks out.' : 'Some soil is bare.') : 'Too many tiles.', all = Math.abs(rows * b), br = fac(A, B), cnt = {q: 0, s: 0, u: 0}, ex = {q: 0, s: 0, u: 0}; bare.forEach(function (i) { cnt[i.k]++; }); more.forEach(function (i) { ex[i.k]++; });
    if (!mono(A) && !ord.s && ord.u === e.c) why = '<b>' + poly(e.a, 0, e.c) + '</b> plants the big square and the corner. The ' + e.m + ' strips between them are missing' + (A[1] === B[1] ? ': ' + br + ' means (' + side(A) + ')(' + side(A) + ').' : '.');
    else if (!mono(A) && ord.u === A[1] + B[1] && ord.u !== e.c) why = 'The corner is ' + A[1] + ' rows of ' + B[1] + ', so it needs ' + A[1] + ' × ' + B[1] + ' = ' + e.c + ' small squares. Do not add them.';
    else if (rows && ord.u === b && rows > 1) why = b < 0 ? 'Only one row is cut. All ' + rows + ' rows lose ' + -b + ', so you need ' + rows + ' × ' + -b + ' = ' + all + ' red squares.' : 'Only one row has its small squares. There are ' + rows + ' rows of ' + b + ', so you need ' + all + '.';
    else if (b < 0 && (rows ? ord.u : ord.s) > 0) why = 'The side is ' + side(B) + ', shorter than ' + poly(0, B[0], 0) + '. Use red tiles: press ' + M + ' until the number is below 0.';
    else if (!rows && mono(A) && ord.u && !e.c) why = 'Small squares do not fill this space. It is ' + X + ' long, so ' + (b < 0 ? 'cover' : 'fill') + ' it with strips.';
    else if (!mono(A) && ex.u + cnt.u === 0 && ord.s) why = 'Count strips in two places: ' + nm('s', A[0] * B[1]) + ' beside the big square and ' + nm('s', A[1] * B[0]) + ' below it.';
    else why = ['q', 's', 'u'].filter(function (k) { return cnt[k] || ex[k]; }).map(function (k) { return cnt[k] ? nm(k, cnt[k]) + (cnt[k] === 1 ? ' is' : ' are') + ' missing' : nm(k, ex[k]) + ' too many'; }).join('. ') + '.' + (rows ? ' There are ' + rows + ' rows, all the same.' : '');
    return {ok: false, title: t, why: why, next: 'Change my order'};
  }

  /* ── the lawn with a pond ── */
  function doCut(way) { if (busy || cut) return; cut = way === 'across' ? 1 : 2; items = cut === 1 ? [{k: 'p', x: [0, 0], y: [0, 0], w: [1, 0], h: [1, -e.b]}, {k: 'p', x: [0, 0], y: [1, -e.b], w: [1, -e.b], h: [0, e.b]}] : [{k: 'p', x: [0, 0], y: [0, 0], w: [1, -e.b], h: [1, 0]}, {k: 'p', x: [1, -e.b], y: [0, 0], w: [0, e.b], h: [1, -e.b]}]; items[1].home = 1; g.sfx('whoosh'); draw(); buttons(); hint0(); }
  function turn() { if (busy || !cut) return; var i = items[1], t = i.w; i.w = i.h; i.h = t; g.sfx('up'); draw(); if (!i.home) joined(); }
  function join(where) { if (busy || !cut) return; var a = items[0], i = items[1]; i.home = 0; if (where === 'right') { i.x = [a.w[0], a.w[1]]; i.y = [0, 0]; } else { i.x = [0, 0]; i.y = [a.h[0], a.h[1]]; } g.sfx('pop'); draw(); joined(); }
  function joined() { var s = sun(); if (s) { rc = s; g.sfx('coin'); return read(); } g.say('The edges do not match. Turn the piece or move it.'); }

  /* ── it is right: flowers, and x changes length to show that it always fits ── */
  function win() {
    busy = true; claim = ghost = spill = null; grow = true; gr = .03; sel = -1; draw(); buttons(); var ok = !slips, br = fac(e.A, e.B), full = poly(e.a, e.m, e.c), ex = e.t === 'fill' || e.t === 'order'; if (!ok) bad.push(n);
    who.innerHTML = g.creature('gardener7', {tone: 'orange', body: 'bean', top: 'leaf', eyes: 2, mood: 'glad'});
    g.log({ok: ok, q: (ex ? 'Expand ' : 'Factorise ') + (ex ? br : full), a: ex ? full : br, why: e.t === 'cut' ? '+' + e.b + X + ' and ' + M + e.b + X + ' cancel, so only ' + X + SQ + ' and ' + M + e.b * e.b + ' are left.' : mono(e.A) ? (ex ? 'Multiply every part in the brackets by ' + side(e.A) + '.' : side(e.A) + ' goes into every part.') : e.A[1] + ' + ' + (e.B[0] > 1 ? e.B[0] + ' × ' + e.A[1] : e.B[1]) + ' strips, ' + e.A[1] + ' × ' + e.B[1] + ' small squares.', skill: ex ? 'expand' : 'factorise'});
    if (!mono(e.A) && e.t !== 'cut') g.log_[g.log_.length - 1].why = 'Strips: ' + e.A[0] * e.B[1] + ' + ' + e.A[1] * e.B[0] + ' = ' + e.m + '. Small squares: ' + e.A[1] + ' × ' + e.B[1] + ' = ' + e.c + '.';
    g.ok(px(rc.x) + v(rc.w) * u / 2, py(rc.y) + v(rc.h) * u / 2); g.say('It is full! Watch what happens when ' + X + ' changes.');
    g.wait(1500).then(function () { return g.feedback({ok: true, title: (ex ? br + ' = ' + full : full + ' = ' + br), why: (e.t === 'cut' ? 'The piece fits because both parts are ' + X + ' ' + M + ' ' + e.b + ' long. ' : '') + (g.still ? '' : X + ' changes length, and the rectangle is still full.'), next: n === ROUNDS - 1 ? 'Finish' : 'Next plot'}); }).then(function () { n++; who.innerHTML = g.creature('gardener7', {tone: 'orange', body: 'bean', top: 'leaf', eyes: 2, mood: 'happy'}); next(); });
  }

  function hint() {
    if (busy) return; hints++; var A = e.A, B = e.B;
    if (e.t === 'cut') { if (!cut) g.say('Both cuts work. Choose one dotted line.'); else { g.say('Turn the piece, then join the two equal edges.'); if (hints > 2) slips++; } return; }
    if (hints === 1) g.say(e.t === 'fill' ? 'Every row needs one strip and ' + B[1] + ' small squares.' : e.t === 'order' ? (mono(A) ? 'Think of one row first. How many rows are there?' : 'Big square, strips beside it, strips below it, then the corner.') : !mono(A) ? 'Put the big square in the corner. Share the strips: some beside it, some below.' : e.neg ? 'Lay the big tiles in equal rows. Then cover one end.' : A[0] ? 'Start with the big squares side by side.' : 'Make equal rows. How many rows can you make?');
    else { slips++; ghost = canon(A, B); if (e.t === 'build' && items.length && !sub2()) clear(); draw(); g.say('Follow the dotted lines.'); }
  }
  function sub2() { var C = canon(e.A, e.B); return items.every(function (i) { return C.some(function (c) { return same(c, i); }); }); }
  function same(a, b) { return a.k === b.k && ['x', 'y', 'w', 'h'].every(function (z) { return a[z][0] === b[z][0] && a[z][1] === b[z][1]; }); }

  /* ── hands: drag, tap then tap, hold and draw over the soil, or keys ── */
  function unit(p) { return {x: (p.x - ox) / u, y: (p.y - oy) / u}; }
  function hitTile(p) { var z = unit(p); for (var i = items.length - 1; i >= 0; i--) { var r = R(items[i]); if (z.x > r.l && z.x < r.r && z.y > r.t && z.y < r.b) return items[i]; } }
  function onSoil(p, m) { m = m || 0; return p.x > ox - m && p.y > oy - m && p.x < ox + room().r * u + m && p.y < oy + room().b * u + m; }
  function best(o, X_, Y_) { var b = null, d = 1e9; spots(o).forEach(function (s) { var z = Math.hypot(v(s.x) - X_, v(s.y) - Y_) - Math.min(.12, s.c * .01); if (z < d) { d = z; b = s; } }); return b; }
  function paint(p, tap) {
    var P = piles[sel]; if (!P || e.t === 'build' && !left[P.k]) return false; var z = unit(p), h = hitTile(p); if (h && (!P.neg || h.neg)) return false;
    var w = v(P.w), ht = v(P.h), b = null, d = 1e9; spots(P).forEach(function (s) { var l = v(s.x), t = v(s.y), inn = z.x >= l && z.x <= l + w && z.y >= t && z.y <= t + ht, q = Math.hypot(l + w / 2 - z.x, t + ht / 2 - z.y) - s.c * .35 + (inn ? 0 : tap ? 20 : 999); if (q < d) { d = q; b = s; } });
    if (b && d < 900) return place(P, b.x, b.y); return false;
  }
  function pileAt(p) { for (var i = 0; i < piles.length; i++) { var c = cell(i); if (p.x > c.x && p.x < c.x + c.w && p.y > c.y && p.y < c.y + c.h) return i; } return -1; }
  function fly(p) {
    if (!dr) { Lf.innerHTML = ''; return; } var o = dr.o, w = v(o.w) * u, h = v(o.h) * u, s = '', l = p.x - dr.fx * w, t = p.y - dr.fy * h - (dr.touch ? 34 : 0); dr.to = null;
    if (e.t === 'cut') { var a = items[0], A = {x: a.w, y: [0, 0]}, B = {x: [0, 0], y: a.h}; [A, B].forEach(function (c) { var d = Math.hypot(px(c.x) - l, py(c.y) - t); if (d < 110 && (!dr.to || d < dr.d)) { dr.to = c; dr.d = d; } }); }
    else if (onSoil({x: l + w / 2, y: t + h / 2}, 30) || onSoil(p, 10)) dr.to = best(o, (l - ox) / u, (t - oy) / u);
    if (dr.to) s += rect({x: dr.to.x, y: dr.to.y, w: o.w, h: o.h}, 'rx="6" fill="#fff" fill-opacity=".45" stroke="' + INK + '" stroke-width="3" stroke-dasharray="7 6"');
    s += '<g transform="translate(' + l + ' ' + t + ')"><rect x="7" y="10" width="' + (w - 3) + '" height="' + (h - 3) + '" rx="6" fill="' + INK + '" opacity=".25"/>' + tile(o.k, o.neg, w, h, 0) + (o.k === 'p' ? sizes(o.w, o.h) : '') + '</g>'; Lf.innerHTML = s;
  }
  g.drag(lay, {
    can: function () { return !busy && !opts && !gr; },
    start: function (p, ev) {
      dr = null; cur = -1; var i, r, z = unit(p), th = ev.pointerType === 'touch';
      if (e.t === 'cut') { if (cut) { i = hitTile(p); if (i === items[1]) { r = R(i); dr = {o: i, it: i, fx: (z.x - r.l) / (r.r - r.l), fy: (z.y - r.t) / (r.b - r.t), live: 0}; } } return; }
      if (e.t !== 'fill' && e.t !== 'build') return;
      i = pileAt(p); if (i >= 0) { if (e.t === 'build' && !left[piles[i].k]) return; dr = {o: piles[i], pile: i, was: sel === i, fx: .5, fy: .5, touch: th, live: 0}; sel = i; tray(); return; }
      i = hitTile(p); if (i && !(sel >= 0 && piles[sel].neg && !i.neg)) { r = R(i); dr = {o: i, it: i, fx: (z.x - r.l) / (r.r - r.l), fy: (z.y - r.t) / (r.b - r.t), touch: th, live: 0, young: Date.now() - (i.at || 0) < 400}; return; }
      if (onSoil(p, 6)) { if (sel < 0) { g.say('Choose a tile first, then tap the soil.'); return; } dr = {brush: 1}; paint(p, true); }
    },
    move: function (p, p0) {
      if (!dr || busy) return; if (dr.brush) { paint(p); return; } if (!dr.live && Math.hypot(p.x - p0.x, p.y - p0.y) < 7) return;
      if (!dr.live) { dr.live = 1; if (dr.it && e.t !== 'cut') { lift(dr.it); draw(); } else if (dr.it) draw(); } fly(p);
    },
    end: function (p) {
      var d = dr; if (!d) return; if (d.brush) { dr = null; return; }
      if (!d.live) { dr = null; if (e.t === 'cut') { turn(); return; } if (d.it) { if (!d.young) { lift(d.it); g.sfx('down'); draw(); hint0(); } } else { if (d.was) sel = -1; tray(); if (sel >= 0) g.say('Now tap the soil, or hold and draw.'); } return; }
      fly(p); dr = null; Lf.innerHTML = '';
      if (e.t === 'cut') { if (d.to) { join(v(d.to.x) > 0 ? 'right' : 'below'); } else draw(); return; }
      if (d.to) { place({k: d.o.k, neg: d.o.neg, w: d.o.w, h: d.o.h}, d.to.x, d.to.y); } else { g.sfx('down'); draw(); if (onSoil(p)) g.say(d.o.neg ? 'Red tiles go on top of planted tiles.' : 'It does not fit there.'); }
    }
  });
  g.on(g.el, 'pointerdown', function (ev) { var b = ev.target.closest('[data-st]'); if (!b) return; var k = b.dataset.st.split(','); step(k[0], +k[1]); hold = {k: k[0], d: +k[1], t: -.4}; });
  ['pointerup', 'pointercancel'].forEach(function (k) { g.on(window, k, function () { hold = null; }); });
  g.on(g.el, 'click', function (ev) {
    var b = ev.target.closest('button'); if (!b || g.paused) return; var d = b.dataset;
    if (d.st) { if (!ev.detail) { var k = d.st.split(','); step(k[0], +k[1]); } } else if (d.o) choose(+d.o); else if (busy) return;
    else if (d.a === 'plant') plant(); else if (d.a === 'hint') hint(); else if (d.a === 'clear') { clear(); g.sfx('down'); hint0(); } else if (d.a === 'uncut') { cut = 0; lawn(); draw(); buttons(); hint0(); }
    else if (d.c === 'across' || d.c === 'down') doCut(d.c); else if (d.c === 'turn') turn(); else if (d.c) join(d.c);
  });
  g.key = function (k, ev) {
    if (busy) return; if (opts) { if (/^[1-4]$/.test(k)) choose(+k - 1); return; } if (!piles.length) return;
    if (/^[1-4]$/.test(k) && piles[+k - 1] && (e.t === 'fill' || left[piles[+k - 1].k])) { sel = +k - 1; cur = 0; } else if (k === 'Backspace') { if (items.length) { lift(items[items.length - 1]); draw(); } return; } else if (sel < 0 || !/^Arrow|^Enter$/.test(k)) return;
    var P = piles[sel], S = spots(P).sort(function (a, b) { return b.c - a.c; }), c = S[Math.max(0, Math.min(cur, S.length - 1))]; if (!c) return; if (ev) ev.preventDefault();
    if (/^Arrow/.test(k)) { var D = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[k], bd = 1e9; S.forEach(function (s, i) { var a = v(s.x) - v(c.x), b = v(s.y) - v(c.y), al = a * D[0] + b * D[1], of = Math.abs(a * D[1]) + Math.abs(b * D[0]); if (al > E && al + of * 2 < bd) { bd = al + of * 2; cur = i; } }); c = S[cur]; }
    tray(); if (k === 'Enter') { Lf.innerHTML = ''; place(P, c.x, c.y); cur = 0; return; } Lf.innerHTML = '<g opacity=".8" transform="translate(' + px(c.x) + ' ' + py(c.y) + ')">' + tile(P.k, P.neg, v(P.w) * u, v(P.h) * u, 0) + '</g>' + rect({x: c.x, y: c.y, w: P.w, h: P.h}, 'rx="6" fill="none" stroke="#fff" stroke-width="5"');
  };
  var bugs = [0, 1, 2].map(function (i) { return g.div('tg-bug', '<svg viewBox="-20 -16 40 32"><g stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"><g class="w"><path d="M0 0C-6-16-20-14-17-4-20 8-8 12 0 2z" fill="' + ['#F5B8D3', '#A6CBEE', '#FFF6D2'][i] + '"/><path d="M0 0C6-16 20-14 17-4 20 8 8 12 0 2z" fill="' + ['#F5B8D3', '#A6CBEE', '#FFF6D2'][i] + '"/></g><path d="M0-7V9" stroke-width="4" stroke-linecap="round"/></g></svg>', 0, 0, wide ? 34 : 24); });
  var T = 0; g.loop(function (dt) {
    T += dt; if (hold) { hold.t += dt; if (hold.t > .11) { hold.t = 0; step(hold.k, hold.d); } }
    if (!g.still) bugs.forEach(function (b, i) { var a = T * (.22 + i * .06) + i * 2.3; b.style.transform = 'translate(' + (wide ? 390 + 380 * Math.sin(a) : 200 + 210 * Math.sin(a)) + 'px,' + ((wide ? 520 : 596) + (wide ? 34 : 18) * Math.sin(a * 1.7 + i)) + 'px) rotate(' + 30 * Math.sin(a * 3) + 'deg)'; });
    if (!grow) return; if (gr < 1) gr = Math.min(1, gr + dt * 1.6); else if (!g.still) { wob += dt; var lo = Math.max(e.neg || e.t === 'cut' ? e.b + 1.15 : 1.6, e.x0 * .66); x = e.x0 - (e.x0 - lo) * (1 - Math.cos(wob * 1.7)) / 2; } else return;
    if (++bn % 2 === 0 || gr < 1) { if (e.t !== 'build') soil(); Lt.innerHTML = items.map(function (i) { return put(i, i.neg ? ' opacity="' + (1 - .08 * gr) + '"' : ''); }).join(''); rulers(); if (e.B[1] < 0) Lo.innerHTML = rect(rc, 'rx="4" fill="none" stroke="' + INK + '" stroke-width="5"'); }
  });

  /* for the test robot */
  g.bot = function (wrong) {
    if (busy) return false; var i;
    if (opts) { i = opts.findIndex(function (o) { return !!o.ok === !wrong && !o.gone; }); choose(i < 0 ? opts.findIndex(function (o) { return o.ok; }) : i); return true; }
    if (e.t === 'order') { ord.q = wrong ? e.a : e.a; ord.s = wrong && !mono(e.A) ? 0 : e.m; ord.u = wrong && mono(e.A) && e.c ? e.B[1] : e.c; if (wrong && e.A[0] && mono(e.A)) { ord.s = 0; ord.u = e.B[1]; } buttons(); plant(); return true; }
    if (e.t === 'cut') { if (!cut) doCut(g.rng.chance(.5) ? 'across' : 'down'); else if (wrong) join('right'); else { var a = items[0], w = cut === 1 ? 'right' : 'below'; if (items[1].w[0] === (cut === 1 ? 1 : 0)) turn(); else join(w); } return true; }
    if (wrong && e.t === 'build' && !e.tried) { e.tried = 1; var out = e.A, k = out[0] > 1 ? out[0] : out[1] % 2 === 0 && out[1] > 2 ? 2 : out[1]; if (mono(out) && k > 1 && e.B[0] === 1 && out[1] !== 2) { clear(); var C = canon([out[0] / k, out[1] / k], [e.B[0] * k, e.B[1] * k]), fits = C.every(function (c) { return R(c).r <= room().r + E; }); if (fits) { C.forEach(function (c) { place(c, c.x, c.y); }); return true; } } }
    var C2 = canon(e.A, e.B); if (!sub2()) { clear(); return true; }
    for (i = 0; i < C2.length; i++) if (!items.some(function (t) { return same(t, C2[i]); })) { place(C2[i], C2[i].x, C2[i].y); return true; } return false;
  };
  g._t = {spots: spots, sun: sun, canon: canon, get e() { return e; }, get items() { return items; }, get piles() { return piles; }, get u() { return u; }, get o() { return [ox, oy]; }, get x() { return x; }, cell: cell, get opts() { return opts; }, get left() { return left; }};
  next();
}

document.head.appendChild(L.h('style', '', '.tg-sign{display:grid;place-items:center;border:3px solid #1F2A2E;border-radius:12px;background:#E9C48F linear-gradient(transparent 48%,#DDB27A 48% 52%,transparent 52%);box-shadow:0 5px 0 #1F2A2E;font:700 33px/1 Fraunces,serif;white-space:nowrap;pointer-events:none}.tg-q{display:inline-grid;place-items:center;min-width:34px;height:36px;margin:0 3px;border:2.5px dashed #1F2A2E;border-radius:9px;background:#FFF9EC;font-style:normal;font-size:25px}.tg-try{padding:3px 12px;border-radius:10px;background:#FFF9EC}.tg-head{font:700 25px/1.2 Fraunces,serif;text-align:center;pointer-events:none}.tg-pan{pointer-events:none}.tg-pan>*{pointer-events:auto}.tg-cards{display:grid;gap:14px}.tg-cards .llg-key{min-height:70px;font:700 29px/1 Fraunces,serif!important}.tg-cards .llg-key:nth-child(4n+1){background:#FDEAF3}.tg-cards .llg-key:nth-child(4n+2){background:#E4F0FB}.tg-cards .llg-key:nth-child(4n+3){background:#FFF6D2}.tg-cards .llg-key:nth-child(4n){background:#F1E9FD}.tg-cards .llg-key:disabled{background:#eee;text-decoration:line-through}.tg-ord{display:grid;gap:12px}.tg-row{display:grid;grid-template-columns:96px 66px 1fr 66px;align-items:center;gap:10px;padding:10px 14px;border:3px solid #1F2A2E;border-radius:18px;background:#FFF9EC;box-shadow:0 5px 0 #1F2A2E}.tg-row svg{height:72px;width:92px}.tg-row b{font:700 38px/1 Fraunces,serif;text-align:center}.tg-row .llg-key{padding:0;font-size:34px!important;height:58px;touch-action:manipulation}.tg-ctl{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;pointer-events:none}.tg-ctl>*{pointer-events:auto}.llg .tg-ctl .llg-key--main{min-width:190px;color:#fff}.tg-sum{display:grid;gap:12px;padding:16px 20px;border:3px solid #1F2A2E;border-radius:18px;background:#FFF9EC;box-shadow:0 5px 0 #1F2A2E;font-size:25px}.tg-sum p{display:flex;align-items:center;gap:18px;min-height:62px}.tg-sum svg{width:74px;height:62px}.tg-sum span{flex:1}.tg-sum b{font:700 32px/1 Fraunces,serif}.tg-cut{display:grid;gap:12px;padding:16px 18px;border:3px solid #1F2A2E;border-radius:18px;background:#FFF9EC;box-shadow:0 5px 0 #1F2A2E;font-size:21px}.tg-bare,.tg-glow{animation:tgP 1s ease-in-out infinite}@keyframes tgP{50%{opacity:.35}}.tg-who{pointer-events:none;animation:llgBob 2.6s ease-in-out infinite}.tg-bug{pointer-events:none}.tg-bug .w{animation:tgW .32s ease-in-out infinite alternate}@keyframes tgW{to{transform:scaleX(.45)}}@container (max-width:640px){.tg-sum{gap:2px;padding:4px 14px;margin-top:4px;font-size:18px}.tg-sum p{min-height:36px}.tg-sum svg{width:44px;height:36px}.tg-sum b{font-size:22px}.tg-sign{font-size:23px;border-width:2.5px;box-shadow:0 3px 0 #1F2A2E}.tg-q{min-width:24px;height:27px;font-size:18px}.tg-try{padding:2px 8px}.tg-cards{grid-template-columns:1fr 1fr;gap:9px;padding-top:4px}.tg-cards>b{grid-column:1/-1;text-align:center;font-size:18px}.tg-cards .llg-key{min-height:62px;padding:6px;font-size:20px!important}.tg-ord{grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;padding-top:6px}.tg-row{grid-template-columns:1fr 1fr;gap:6px;padding:7px 8px;border-width:2.5px;border-radius:14px}.tg-row svg{grid-row:1;grid-column:1;width:100%;height:48px}.tg-row b{grid-row:1;grid-column:2;font-size:30px}.tg-row .llg-key{height:50px;min-height:50px;font-size:28px!important}.tg-ctl{gap:8px}.tg-ctl .llg-key{min-height:46px;padding:5px 14px;font-size:18px!important}.tg-cut{grid-template-columns:1fr 1fr;gap:8px;padding:9px 10px;margin-top:4px;font-size:16px}.tg-cut p{grid-column:1/-1}.tg-cut .llg-key{min-height:46px;padding:4px 6px;font-size:16.5px!important}}'));

L.game({
  id: 'tile-garden', name: 'Tile Garden', topic: 'Expanding and factorising', grades: '7 to 10', time: '10 min', tone: 'green',
  goal: 'Every plot is a rectangle of tiles. Its sides are the brackets. Its tiles are the answer. Fill it and it blooms.',
  how: ['Drag a tile to the soil. Or tap a tile, then draw over the soil.', 'Make one full rectangle: no gaps, no spare tiles.', 'Read the two sides. That is the answer with brackets.'],
  levels: {bronze: '3(' + X + ' + 2) = 3' + X + ' + 6', silver: 'Highest factor, minus', gold: '(' + X + ' + 2)(' + X + ' + 3)'}, keys: '1 to 4 choose a tile, arrows move it, Enter plants it, Backspace takes it back.',
  sky: '#A9D98C', start: start, cover: function (L) {
    var s = '<svg viewBox="0 0 500 460" preserveAspectRatio="xMidYMid slice">' + DEFS + '<rect width="500" height="460" fill="#A9D98C"/><path d="M40 0h70l80 460h-70zM200 0h70l80 460h-70zM360 0h70l80 460h-70z" fill="#9CD07F"/>' + tree(20, 40, 58, '#63B377') + tree(478, 60, 52, '#7CC48C') + tree(486, 420, 62, '#63B377') + '<rect x="78" y="82" width="334" height="290" rx="16" fill="#B9855A" stroke="' + INK + '" stroke-width="5"/>', u = 44, x = 3.3 * u;
    function at(a, b, t) { return '<g transform="translate(' + (94 + a) + ' ' + (98 + b) + ')">' + t + '</g>'; }
    s += at(0, 0, tile('q', 0, x, x, 1)); for (var i = 0; i < 3; i++) { s += at(x + i * u, 0, tile('s', 0, u, x, 1)); for (var j = 0; j < 2; j++) s += at(x + i * u, x + j * u, tile('u', 0, u, u, 1)); } s += at(0, x, tile('s', 0, x, u, 1)) + at(0, x + u, tile('s', 0, x, u, 1));
    return s + '<g transform="translate(26 318) scale(1.12)">' + L.creature('gardener7', {tone: 'orange', mood: 'glad', body: 'bean', top: 'leaf', eyes: 2}).replace(/<svg[^>]*>|<\/svg>/g, '') + '</g><g transform="translate(392 330)" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"><path d="M14 34L-18 6l-8 9 34 40" fill="#A6CBEE"/><path d="M10 22h62l-6 66H16z" fill="#A6CBEE"/><path d="M68 36q34 4 24 30-6 14-26 12" fill="none"/><ellipse cx="41" cy="22" rx="31" ry="9" fill="#E4F0FB"/></g></svg>';
  }
});
})();
