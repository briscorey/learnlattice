/* Lab: Find the Earthquake (P waves, S waves and the epicentre).
 * A flat map, 480 km by 184 km, of an invented coast with three seismic stations: Alder, Brook and Cove.
 *   P wave arrives at  tP = t0 + d / 6.0      S wave arrives at  tS = t0 + d / 3.5 + lag      (d in km, t in s)
 *   gap = tS - tP = d (1/3.5 - 1/6.0) = d x 0.119 s/km, so d = gap x 8.4 km
 * Speeds: typical textbook values for the Earth's crust, the same as in the Grade 7 crust pack on this site.
 * Simplified: the earthquake starts close to the surface and rays are straight, so d is the distance on the map. Real rock is not
 * the same everywhere: a fixed lag of up to 0.4 s for each path gives honest scatter. Markers move in steps of 0.5 s.
 */
(function (root) {
  'use strict';
  var VP = 6.0, VS = 3.5, STEP = 0.5, TMAX = 96, RMAX = 300, W = 480, H = 184;
  var ST = { a: { name: 'Alder', x: 238, y: 28 }, b: { name: 'Brook', x: 400, y: 60 }, c: { name: 'Cove', x: 215, y: 160 } }, IDS = ['a', 'b', 'c'];
  var EV = {   // place (km from the top left corner of the map), start time (s on the paper), lag of the S wave at Alder, Brook, Cove (s)
    '1': { x: 133, y: 52, t0: 3.2, lag: { a: 0.3, b: -0.4, c: -0.2 } },
    '2': { x: 265, y: 140, t0: 4.1, lag: { a: -0.3, b: 0.3, c: 0.2 } },
    '3': { x: 118, y: 150, t0: 2.6, lag: { a: 0.4, b: 0.2, c: -0.3 } },
    X: { x: 146, y: 25, t0: 3.7, lag: { a: 0.2, b: -0.3, c: 0.3 }, hidden: true },
    Y: { x: 126, y: 98, t0: 3.0, lag: { a: -0.2, b: 0.1, c: 0.3 }, hidden: true, off: 'b' }
  };
  function dist(ev, st) { return Math.hypot(EV[ev].x - ST[st].x, EV[ev].y - ST[st].y); }
  function arrive(ev, st) { var d = dist(ev, st), e = EV[ev]; return { p: e.t0 + d / VP, s: e.t0 + d / VS + e.lag[st] }; }
  function gapFor(d) { return d / VS - d / VP; }
  var KM_PER_S = 1 / (1 / VS - 1 / VP);   // 8.4
  function snap(v) { return Math.round(v / STEP) * STEP; }
  function best(ev, st) { var q = arrive(ev, st); return { p: snap(q.p), s: snap(q.s), gap: snap(q.s) - snap(q.p), d: Math.round(dist(ev, st)) }; }
  function isOff(ev, st) { return EV[ev].off === st; }
  function endTime(ev) { var m = 0; IDS.forEach(function (i) { if (!isOff(ev, i)) m = Math.max(m, arrive(ev, i).s); }); return Math.min(TMAX, m + 11); }
  /* ground movement without noise: S is about four times as large and slower */
  function shake(t, tp, ts) {
    var u = t - tp, v = t - ts, y = 0;
    if (u > 0) y += (1 - Math.exp(-u / 0.2)) * Math.exp(-u / 14) * (0.8 * Math.sin(6.98 * u) + 0.35 * Math.sin(11.9 * u + 0.4));
    if (v > 0) y += 4 * (1 - Math.exp(-v / 0.25)) * Math.exp(-v / 9) * (0.85 * Math.sin(3.7 * v) + 0.25 * Math.sin(6 * v + 0.5));
    return y;
  }
  /* the point closest to all the circles [{x, y, r}]: least squares from several starts; rms = miss (km) */
  function meet(cs) {
    var top = null;
    for (var k = 0; k < 12; k++) {
      var x = 40 + (k % 4) * 130, y = 20 + Math.floor(k / 4) * 70, i, e = 0;
      for (i = 0; i < 40; i++) {
        var A = 1e-6, B = 0, C = 1e-6, P = 0, Q = 0;
        cs.forEach(function (c) { var dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy) || 1e-6, f = r - c.r, a = dx / r, b = dy / r; A += a * a; B += a * b; C += b * b; P += a * f; Q += b * f; });
        var D = A * C - B * B; if (Math.abs(D) < 1e-9) break;
        x -= 0.7 * (C * P - B * Q) / D; y -= 0.7 * (A * Q - B * P) / D;
      }
      cs.forEach(function (c) { var f = Math.hypot(x - c.x, y - c.y) - c.r; e += f * f; });
      e = Math.sqrt(e / cs.length);
      if (isFinite(e) && x >= 0 && x <= W && y >= 0 && y <= H && (!top || e < top.rms - 1e-6)) top = { x: x, y: y, rms: e };
    }
    return top;
  }
  /* the last row of each station for one earthquake, if its gap was read to within tol seconds */
  function good(rows, ev, tol) {
    var o = {};
    rows.forEach(function (r) {
      var v = r.vals, st = IDS.filter(function (i) { return ST[i].name === v.st; })[0];
      if (v.ev === ev && st) { var q = arrive(ev, st); if (Math.abs(v.gap - (q.s - q.p)) <= tol && Math.abs(v.p - q.p) <= tol + 0.5) o[st] = v; else delete o[st]; }
    });
    return o;
  }
  function test1(rows) {
    return ['1', '2', '3'].some(function (ev) { var o = good(rows, ev, 1); return IDS.every(function (i) { return o[i] && Math.abs(o[i].d - dist(ev, i)) <= 8; }); });
  }
  function test2(rows) {
    var o = good(rows, 'X', 1.5); if (!IDS.every(function (i) { return o[i]; })) return false;
    var m = meet(IDS.map(function (i) { return { x: ST[i].x, y: ST[i].y, r: o[i].d }; }));
    return !!m && m.rms <= 12 && Math.hypot(m.x - EV.X.x, m.y - EV.X.y) <= 15;
  }
  /* where two circles cross, the western point first; null when they do not cross */
  function cross(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), k = (a.r * a.r - b.r * b.r + D * D) / (2 * D), q = a.r * a.r - k * k;
    if (q < 0) return null;
    q = Math.sqrt(q); var x = a.x + k * dx / D, y = a.y + k * dy / D, u = [{ x: x - q * dy / D, y: y + q * dx / D }, { x: x + q * dy / D, y: y - q * dx / D }];
    return u.sort(function (m, n) { return m.x - n.x; });
  }
  function test3(rows, s) {
    var o = good(rows, 'Y', 1.5), A = ST.a, C = ST.c, B = ST.b;
    if (!o.a || !o.c || s.ev !== 'Y' || s.r.b == null || Math.abs(o.a.d - dist('Y', 'a')) > 12 || Math.abs(o.c.d - dist('Y', 'c')) > 12) return false;
    var q = cross({ x: A.x, y: A.y, r: o.a.d }, { x: C.x, y: C.y, r: o.c.d });   // the western point of the student's own circles
    return !!q && Math.abs(s.r.b - Math.hypot(q[0].x - B.x, q[0].y - B.y)) <= 6;
  }
  var MODEL = { VP: VP, VS: VS, ST: ST, EV: EV, KM_PER_S: KM_PER_S, dist: dist, arrive: arrive, gapFor: gapFor, best: best, shake: shake, meet: meet, cross: cross, endTime: endTime, test1: test1, test2: test2, test3: test3, TMAX: TMAX, W: W, H: H, RMAX: RMAX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('eqk'), U = 1.25, MX = 20, MY = 32, PX0 = 96, PX1 = 628, PT = 274, PB = 395, MID = 327, CPS = (PX1 - PX0) / TMAX;
  var COL = { a: '#FFE066', b: '#8CF5A6', c: '#FF9BD6' }, DASH = { a: null, b: '11 5', c: '3 5' }, PC = '#1F6FB2', SC = '#C2410C', GC = '#C0186A';
  var view = { ang: {}, key: '', pts: null, last: 0, mk: '', meet: null, rows: [], node: null, mag: null, moved: 0 }, kept = {};
  K.css('.$-wa{stop-color:#dfe8f1}.$-wb{stop-color:#b9c8d8}html.dark .$-wa{stop-color:#16223a}html.dark .$-wb{stop-color:#0b1426}.$-da{stop-color:#3d4f66}.$-db{stop-color:#26344a}html.dark .$-da{stop-color:#24324a}html.dark .$-db{stop-color:#141f33}' +
    '.$-paper{fill:#fffdf3}html.dark .$-paper{fill:#ece5d2}.$-halo{paint-order:stroke;stroke:#06182c;stroke-width:4px;stroke-linejoin:round;stroke-opacity:.8}');
  function X(km) { return MX + km * U; }
  function Y(km) { return MY + km * U; }
  function TX(t) { return PX0 + t * CPS; }
  function pill(g, cx, cy, text, col, ink) {
    var w = text.length * 7.4 + 18; cx = Math.max(MX + w / 2 + 2, Math.min(MX + W * U - w / 2 - 2, cx));
    S('rect', { x: cx - w / 2, y: cy - 12, width: w, height: 24, rx: 12, fill: col, stroke: '#06182c', 'stroke-opacity': 0.35 }, g);
    K.txt(g, cx, cy + 5, text, null, 'font-size:14px;font-weight:800;fill:' + (ink || '#fff'));
  }
  function badge(g, x, y, r, letter, col, ink) {
    S('circle', { cx: x, cy: y, r: r, fill: col, stroke: '#06182c', 'stroke-width': 2 }, g);
    K.txt(g, x, y + r * 0.45, letter, null, 'font-size:' + Math.round(r * 1.3) + 'px;font-weight:800;fill:' + (ink || '#06182c'));
  }
  function star(g, x, y, r, attrs) {
    var d = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }
    S('path', Object.assign({ d: d + 'z', 'stroke-linejoin': 'round' }, attrs), g);
  }
  /* the handle of a circle stays on the map: turn it from the pulled direction until it fits */
  function handle(ev, st, r) {
    var a0 = view.ang[ev + st] == null ? { a: 2.2, b: Math.PI, c: -0.25 }[st] : view.ang[ev + st], cx = X(ST[st].x), cy = Y(ST[st].y), q = null;
    for (var k = 0; k <= 36; k++) for (var sg = 1; sg >= -1; sg -= 2) {
      var a = a0 + sg * k * Math.PI / 36; q = { x: cx + Math.cos(a) * r * U, y: cy + Math.sin(a) * r * U };
      if (q.x > MX + 14 && q.x < MX + W * U - 14 && q.y > MY + 14 && q.y < MY + H * U - 14) return q;
    }
    return { x: Math.max(MX + 14, Math.min(MX + W * U - 14, q.x)), y: Math.max(MY + 14, Math.min(MY + H * U - 14, q.y)) };
  }

  /* ---------- the things that never move: drawn once ---------- */
  var COAST = 'C208 14 222 30 214 46C204 60 192 62 197 78C203 92 214 98 207 116C200 130 186 132 184 148C182 162 190 172 178 184L172 200';
  var EDGE = [[152, 0], [146, 25], [134, 50], [126, 75], [126, 98], [125, 125], [117, 150], [104, 184]];
  function smooth(p) { var d = 'M' + p[0]; for (var i = 0; i < p.length - 1; i++) { var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(function (v) { return v.toFixed(1); }).join(' '); } return d; }
  function still(g) {
    var d = S('defs', null, g), i, r = root.LLLab.rng(23);
    K.grad(d, 'eqk-wall', [[0, '#dfe8f1', 1, 'eqk-wa'], [1, '#b9c8d8', 1, 'eqk-wb']], { v: 1 });
    K.grad(d, 'eqk-desk', [[0, '#3d4f66', 1, 'eqk-da'], [1, '#26344a', 1, 'eqk-db']], { v: 1 });
    K.grad(d, 'eqk-sea', [[0, '#07213f'], [0.27, '#0a3a63'], [0.45, '#17709a']]);
    K.grad(d, 'eqk-land', [[0, '#c9bd84'], [0.1, '#7fa968'], [0.22, '#6a8f5a'], [0.34, '#8d8462'], [0.5, '#6d9560'], [1, '#93ab6b']]);
    K.grad(d, 'eqk-lit', [[0, '#bfe6ff', 0.2], [0.55, '#bfe6ff', 0.03], [1, '#00101f', 0.34]], { r: 0.78, cy: 0.4 });
    K.grad(d, 'eqk-m1', [[0, '#f8fafc'], [0.32, '#cfc6b2'], [1, '#8b7c5f']], { v: 1 });
    K.grad(d, 'eqk-m2', [[0, '#b9c6d6'], [0.32, '#857a66'], [1, '#54503f']], { v: 1 });
    K.grad(d, 'eqk-box', [[0, '#55677f'], [1, '#1b2739']], { v: 1 });
    K.grad(d, 'eqk-curl', [[0, '#6b5a33', 0.34], [0.05, '#6b5a33', 0], [0.95, '#6b5a33', 0], [1, '#6b5a33', 0.3]]);
    S('rect', { x: MX, y: MY, width: W * U, height: H * U, rx: 8 }, S('clipPath', { id: 'eqk-map' }, d));
    S('rect', { x: PX0, y: PT, width: PX1 - PX0, height: PB - PT }, S('clipPath', { id: 'eqk-pap' }, d));
    var pt = S('pattern', { id: 'eqk-sq', x: PX0, y: MID, width: CPS * 2, height: 9, patternUnits: 'userSpaceOnUse' }, d);
    S('path', { d: 'M0 .5H' + CPS * 2 + 'M.4 0V9', fill: 'none', stroke: '#e2b8a4', 'stroke-opacity': 0.5, 'stroke-width': 0.7 }, pt);
    // wall, and the lit map in its frame
    S('rect', { x: 0, y: 0, width: 640, height: 274, fill: 'url(#eqk-wall)' }, g);
    for (i = 1; i < 4; i++) S('rect', { x: 10 - i * 2, y: 23 - i * 2, width: 620 + i * 4, height: 247 + i * 4, rx: 15 + i * 2, fill: '#4aa3d8', 'fill-opacity': 0.12 }, g);
    S('rect', { x: 10, y: 23, width: 620, height: 247, rx: 15, fill: '#111d30' }, g);
    S('rect', { x: 12, y: 25, width: 616, height: 243, rx: 13, fill: 'none', stroke: '#5f7795', 'stroke-width': 1.5 }, g);
    var o = S('g', { 'clip-path': 'url(#eqk-map)' }, g), m = S('g', { transform: 'translate(' + MX + ' ' + MY + ') scale(' + U + ')' }, o);
    S('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#eqk-sea)' }, m);
    for (i = 4; i > 0; i--) S('path', { d: 'M' + 206 + ' -4' + COAST, fill: 'none', stroke: '#7fd3ea', 'stroke-opacity': 0.1, 'stroke-width': i * 15 }, m);
    S('path', { d: 'M206 -4' + COAST + 'H484V-4z', fill: 'url(#eqk-land)' }, m);
    S('path', { d: 'M206 -4' + COAST, fill: 'none', stroke: '#fff3c9', 'stroke-width': 2 }, m);
    S('path', { d: 'M168 116q8 -7 14 0q4 7 -4 10q-11 2 -10 -10z', fill: '#a9b477', stroke: '#fff3c9', 'stroke-width': 1.2 }, m);
    // contour lines and rivers
    for (i = 0; i < 4; i++) S('path', { d: 'M' + (262 - i * 11) + ' -4C' + (276 - i * 11) + ' 40 ' + (250 - i * 11) + ' 80 ' + (262 - i * 13) + ' 118S' + (244 - i * 9) + ' 160 ' + (250 - i * 10) + ' 190M' + (338 + i * 15) + ' -4C' + (352 + i * 16) + ' 50 ' + (322 + i * 17) + ' 90 ' + (338 + i * 18) + ' 130S' + (322 + i * 16) + ' 170 ' + (326 + i * 16) + ' 190', fill: 'none', stroke: '#fffbe0', 'stroke-opacity': 0.17, 'stroke-width': 1 }, m);
    S('path', { d: 'M286 62C262 70 246 62 232 74S208 78 198 81M322 98C352 104 366 124 394 128S446 150 484 146', fill: 'none', stroke: '#8fdcf2', 'stroke-opacity': 0.85, 'stroke-width': 1.7, 'stroke-linecap': 'round' }, m);
    var peaks = []; for (i = 0; i < 17; i++) peaks.push([280 + Math.sin(i * 0.62) * 9 + (r() - 0.5) * 34, 16 + i * 10.4, 9 + r() * 7]);
    peaks.forEach(function (q) {
      var x = q[0], y = q[1], h = q[2], w = h * 0.95;
      S('path', { d: 'M' + (x - w) + ' ' + y + 'L' + x + ' ' + (y - h * 1.35) + 'L' + (x + w * 0.16) + ' ' + y + 'z', fill: 'url(#eqk-m1)' }, m);
      S('path', { d: 'M' + x + ' ' + (y - h * 1.35) + 'L' + (x + w) + ' ' + y + 'H' + (x + w * 0.16) + 'z', fill: 'url(#eqk-m2)' }, m);
    });
    // the plate boundary, with teeth on the plate that rides on top
    var e = smooth(EDGE);
    S('path', { d: e, fill: 'none', stroke: '#ff7a45', 'stroke-opacity': 0.3, 'stroke-width': 7 }, m);
    S('path', { d: e, fill: 'none', stroke: '#ffb08a', 'stroke-width': 2 }, m);
    for (i = 0; i < EDGE.length - 1; i++) [0.25, 0.75].forEach(function (f) {
      var a = EDGE[i], b = EDGE[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      S('path', { d: 'M' + (x - ux * 4) + ' ' + (y - uy * 4) + 'L' + (x + ux * 4) + ' ' + (y + uy * 4) + 'L' + (x + uy * 6) + ' ' + (y - ux * 6) + 'z', fill: '#ffb08a' }, m);
    });
    S('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#eqk-lit)' }, m);
    // the desk, the paper and its time scale
    S('rect', { x: 0, y: 271, width: 640, height: 129, fill: 'url(#eqk-desk)' }, g);
    S('rect', { x: 0, y: 0, width: 640, height: 21, fill: 'url(#eqk-desk)' }, g);
    S('rect', { x: PX0 - 2, y: PT + 2, width: PX1 - PX0 + 5, height: PB - PT + 2, rx: 3, fill: '#000', 'fill-opacity': 0.25 }, g);
    S('rect', { x: PX0, y: PT, width: PX1 - PX0, height: PB - PT, class: 'eqk-paper' }, g);
    S('rect', { x: PX0, y: PT + 4, width: PX1 - PX0, height: 96, fill: 'url(#eqk-sq)' }, g);
    for (i = 0; i <= 90; i += 5) {
      S('line', { x1: TX(i), x2: TX(i), y1: i % 10 ? 373 : 369, y2: 379, stroke: '#7a4a33', 'stroke-width': i % 10 ? 1 : 1.8 }, g);
      if (i % 10 === 0 && i) K.txt(g, TX(i), 392, String(i), null, 'font-size:14px;font-weight:700;fill:#5b3523');
    }
    S('path', { d: 'M' + PX0 + ' 379H' + PX1, stroke: '#7a4a33', 'stroke-width': 1.2 }, g);
    S('rect', { x: PX0, y: PT, width: PX1 - PX0, height: PB - PT, fill: 'url(#eqk-curl)' }, g);
    S('rect', { x: 10, y: 274, width: 80, height: 101, rx: 10, fill: 'url(#eqk-box)', stroke: '#0c1524' }, g);
    S('rect', { x: 84, y: 280, width: 12, height: 90, rx: 4, fill: 'url(#ll-steel)' }, g);
    K.txt(g, 50, 392, 'Time (s)', null, 'font-size:13px;font-weight:700;fill:#e6edf6');
  }
  function names(g) {
    K.txt(g, 32, 54, 'Plate boundary', 'eqk-halo', 'font-size:14px;font-weight:700;fill:#ffc2a3', 'start');
    S('path', { d: 'M144 50H202', stroke: '#ffc2a3', 'stroke-width': 1.5 }, g);
    K.txt(g, 62, 148, 'Sea', 'eqk-halo', 'font-size:14px;font-style:italic;font-weight:600;fill:#b9e3f5');
    K.txt(g, 470, 232, 'Land', 'eqk-halo', 'font-size:14px;font-style:italic;font-weight:600;fill:#f4f7df');
    S('path', { d: 'M36 244v7h125v-7M98.5 246v5', fill: 'none', stroke: '#fff', 'stroke-width': 2 }, g);
    K.txt(g, 98, 239, '100 km', 'eqk-halo', 'font-size:14px;font-weight:700;fill:#fff');
  }
  function trace(ev, st) {
    var q = arrive(ev, st), r = root.LLLab.rng(ev.charCodeAt(0) * 31 + st.charCodeAt(0) * 7), n = 0, out = [], size = 7.6 * Math.max(0.82, Math.min(1.12, Math.pow(130 / dist(ev, st), 0.3)));
    for (var t = 0; t <= TMAX; t += 0.1) { n = n * 0.67 + (r() - 0.5) * 1.7; out.push([t, isOff(ev, st) ? 0 : n + size * shake(t, q.p, q.s)]); }
    return out;
  }
  function hint(s, p) {
    var n = ST[p.st].name, e = EV[s.ev], off = isOff(s.ev, p.st), q = arrive(s.ev, p.st), v = p.st;
    if (!s.done) {
      if (!s.t) return e.hidden ? 'Press Start. Nobody knows yet where this earthquake began.' : 'Press Start. Watch the waves leave the star.';
      if (off) return n + ' has no power, so its pen draws nothing.';
      return s.t < q.p ? 'Waves are on the way to ' + n + '.' : s.t < q.s ? 'The P wave is at ' + n + ': a small shake.' : 'The S wave is at ' + n + ': a large shake.';
    }
    if (off) return s.r[v] != null ? 'Does this place fit both other circles? Is it a likely place for an earthquake?' : s.r.a != null && s.r.c != null ? 'The two circles cross twice. Pull this circle through the most likely point.' : n + ' has no power. Measure at Alder and Cove first.';
    var a = s.p[v], b = s.s[v], c = s.r[v];
    if (a == null) return 'Pull the P marker to the start of the small shake.';
    if (b == null) return 'Pull the S marker to the start of the large shake.';
    if (b <= a) return 'The S wave arrives after the P wave. Check your markers.';
    if (Math.abs(a - q.p) > 1.5) return 'Look at P again. Where does the line first start to shake?';
    if (Math.abs(b - q.s) > 1.5) return 'Look at S again. Where does the shaking suddenly get larger?';
    if (c == null) return e.hidden ? 'Use your rule: work out the distance from the gap. Pull the circle to it.' : 'Pull the edge of the circle to the star to measure the distance.';
    if (!e.hidden && Math.abs(c - dist(s.ev, v)) > 8) return 'The circle does not touch the star yet.';
    var left = IDS.filter(function (i) { return !isOff(s.ev, i) && !view.rows.some(function (o) { return o.vals.ev === s.ev && o.vals.st === ST[i].name; }); });
    if (!view.rows.some(function (o) { var w = o.vals; return w.ev === s.ev && w.st === n && w.p === a && w.s === b && w.d === c; })) return 'Press Record reading.';
    return left.length ? 'Recorded. Choose another station.' : s.ev === 'Y' ? 'Recorded. Now choose Brook.' : 'Recorded at all three stations. Choose another earthquake.';
  }
  /* after a reading or a pull, also when nothing redraws the bench (reduced motion) */
  function after(rows, s, p) {
    view.rows = rows; if (view.node) view.node.textContent = hint(s, p);
    if (view.mag && view.mag.parentNode && !(root.event && root.event.type === 'keydown')) view.mag.parentNode.removeChild(view.mag);
  }
  /* ten seconds of the trace, large, while a marker is held or moved with the keys */
  function magnify(f, s, v, id) {
    var w = 430, hh = 132, y0 = 124, k = w / 10, m = s[id][v] == null ? (id === 'p' ? 4 : 93) : s[id][v], t0 = Math.max(0, Math.min(TMAX - 10, m - 5)), col = id === 'p' ? PC : SC, mx = TX(m);
    var x0 = Math.max(8, Math.min(632 - w, mx - (m - t0) * k)), mid = y0 + 58, i, d = '', g = view.mag = S('g', null, f);
    function x(t) { return x0 + (t - t0) * k; }
    S('path', { d: 'M' + (mx - 13) + ' ' + (y0 + hh - 2) + 'h26l-13 15z', fill: col }, g);
    S('rect', { x: x0 - 3, y: y0 - 3, width: w + 6, height: hh + 6, rx: 11, fill: col }, g);
    S('rect', { x: x0, y: y0, width: w, height: hh, rx: 8, class: 'eqk-paper' }, g);
    for (i = Math.ceil(t0 * 2); i <= (t0 + 10) * 2; i++) {
      var X1 = x(i / 2), whole = i % 2 === 0;
      S('line', { x1: X1, x2: X1, y1: whole ? y0 + 4 : y0 + hh - 30, y2: y0 + hh - 22, stroke: whole ? '#d79c84' : '#7a4a33', 'stroke-width': 1, 'stroke-opacity': whole ? 0.6 : 0.8 }, g);
      if (whole && X1 > x0 + 10 && X1 < x0 + w - 10) K.txt(g, X1, y0 + hh - 6, String(i / 2), null, 'font-size:15px;font-weight:700;fill:#5b3523');
    }
    view.pts.forEach(function (o) { if (o[0] >= t0 && o[0] <= t0 + 10) d += (d ? 'L' : 'M') + x(o[0]).toFixed(1) + ' ' + (mid - o[1] * 1.35).toFixed(1); });
    S('path', { d: d, fill: 'none', stroke: '#1b2a4a', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, g);
    S('line', { x1: x(m), x2: x(m), y1: y0, y2: y0 + hh - 20, stroke: col, 'stroke-width': 3 }, g);
    pill(g, x(m) + (m - t0 > 6 ? -50 : 50), y0 + 17, id.toUpperCase() + ' ' + m.toFixed(1) + ' s', col);
  }

  root.LLLab.register('earthquake', {
    title: 'Find the earthquake',
    mode: 'timed', maxTime: 100, sound: true, ambient: true,
    controls: [
      { id: 'ev', label: 'Earthquake', type: 'select', value: '1', options: [{ v: '1', label: '1' }, { v: '2', label: '2' }, { v: '3', label: '3' }, { v: 'X', label: 'Mystery X' }, { v: 'Y', label: 'Mystery Y' }] },
      { id: 'st', label: 'Station', type: 'select', value: 'a', live: true, options: IDS.map(function (i) { return { v: i, label: ST[i].name }; }) }
    ],
    // markers, circles and the finished paper stay with each earthquake until the Reset button is pressed
    init: function (p) {
      var b = root.event && root.event.target && root.event.target.closest && root.event.target.closest('.lab-btn'), k = kept[p.ev];
      view.last = 0;
      if (!k || (b && /Reset/.test(b.textContent))) { IDS.forEach(function (i) { delete view.ang[p.ev + i]; }); k = kept[p.ev] = { done: false, p: {}, s: {}, r: {} }; }
      return { t: k.done ? endTime(p.ev) : 0, ev: p.ev, done: k.done, old: k.done, p: k.p, s: k.s, r: k.r };
    },
    step: function (s, dt) {
      if (s.old) { s.old = s.done = false; s.t = 0; }   // Start again: the same earthquake, from the beginning
      s.t += dt; if (s.t >= endTime(s.ev)) s.done = kept[s.ev].done = true; return s;
    },
    done: function (s) { return s.done; },
    drag: function (s, p) {
      var v = p.st, off = !s.done, no = off || isOff(s.ev, v), pv = s.p[v] == null ? 4 : s.p[v], sv = s.s[v] == null ? 93 : s.s[v], r = s.r[v] == null ? 30 : s.r[v], h = handle(s.ev, v, r), n = ST[v].name;
      function t(x) { return (x - PX0) / CPS; }
      return [
        { id: 'p', x: TX(pv), y: 296, label: 'P marker on the trace from ' + n, value: pv, min: 0, max: TMAX, step: STEP, text: pv + ' s', toValue: t, off: no },
        { id: 's', x: TX(sv), y: 367, label: 'S marker on the trace from ' + n, value: sv, min: 0, max: TMAX, step: STEP, text: sv + ' s', toValue: t, off: no },
        { id: 'r', x: h.x, y: h.y, label: 'Radius of the circle around ' + n, value: r, min: 10, max: RMAX, step: 1, text: r + ' km', off: off,
          toValue: function (x, y) { var dx = x - X(ST[v].x), dy = y - Y(ST[v].y); view.ang[s.ev + v] = Math.atan2(dy, dx); return Math.hypot(dx, dy) / U; } }
      ];
    },
    set: function (s, id, v, p) { var n = Object.assign({}, s), o = Object.assign({}, s[id]); o[p.st] = v; n[id] = kept[s.ev][id] = o; view.moved = Date.now(); return n; },
    readings: function (s, p) {
      var v = p.st, a = s.p[v], b = s.s[v], both = a != null && b != null && b > a;
      return { ev: s.ev, st: ST[v].name, p: a == null ? null : a, s: b == null ? null : b, gap: both ? b - a : null, d: s.r[v] == null ? null : s.r[v] };
    },
    recordHint: 'You need P, S and a circle to record. A station with no power cannot be recorded.',
    say: function (s, p, i) { view.rows = i.rows; var h = hint(s, p); if (view.node) view.node.textContent = h; return h; },
    readoutText: function (r) { return 'Earthquake ' + r.ev + ', station ' + r.st + '. ' + (r.gap == null ? 'The gap is not measured yet.' : 'Gap between P and S: ' + r.gap + ' seconds.') + (r.d == null ? '' : ' Circle: ' + r.d + ' km.'); },
    columns: [{ key: 'ev', label: 'Earthquake' }, { key: 'st', label: 'Station' }, { key: 'p', label: 'P arrives (s)', dp: 1, color: PC }, { key: 's', label: 'S arrives (s)', dp: 1, color: SC }, { key: 'd', label: 'Distance (km)', dp: 0, color: '#0E7490' }, { key: 'gap', label: 'Gap, S minus P (s)', dp: 1, color: GC }],
    tiles: ['p', 's', 'gap', 'd'],
    graph: { x: 'd', y: 'gap', xLabel: 'Distance from the earthquake (km)', yLabel: 'Gap between P and S (s)', groupBySeries: true, join: false, fit: 'origin', xMax: function () { return 300; }, yMax: function () { return 40; },
      series: function (p) { return EV[p.ev].hidden ? 'Mystery ' + p.ev : 'Known earthquakes'; } },
    challenges: [
      { text: 'Measure earthquake 1, 2 or 3 at all three stations. Read each gap to within 1 second.', hint: 'P: where the line first leaves the quiet part. S: where the shaking suddenly gets larger. The circle must touch the star.', test: test1,
        done: 'The farther the station, the longer the gap. P is faster, so it gets further and further ahead of S.' },
      { text: 'Mystery X has no star. Use your rule to draw three circles, record them, and find the epicentre to within 15 km.', hint: 'For your known earthquakes, divide each distance by its gap. What number do you get? Use it with the new gaps.', test: test2,
        done: 'Each circle shows every place at that distance. Only one point is on all three circles: the epicentre.' },
      { text: 'Mystery Y: Brook has no power. Record the other two stations, decide on the most likely place, and pull Brook\'s circle through it.', hint: 'Two circles cross at two points. Look at the map: where do most earthquakes happen?', test: function (rows, s, p) { after(rows, s, p); return test3(rows, s); },
        done: 'Both points fit the two gaps. One is on the plate boundary, where most earthquakes happen. A third station would make you sure.' }
    ],
    notes: 'Model: a flat map of an invented coast. P waves travel at 6.0 km/s and S waves at 3.5 km/s, typical speeds in the Earth\'s crust. The earthquake starts near the surface and the waves go in straight lines. Real rock changes from place to place, so each S wave arrives up to 0.4 s early or late. Real earthquakes can start deep down, and scientists use many stations. The height of the traces is not to scale.',

    bench: function (g, s, p, ctx) {
      ctx = ctx || {};
      if (!g.firstChild || g.firstChild.getAttribute('data-eqk') !== '1') { while (g.firstChild) g.removeChild(g.firstChild); still(S('g', { 'data-eqk': '1' }, g)); }
      while (g.childNodes.length > 1) g.removeChild(g.lastChild);
      var f = S('g', null, g), clock = ctx.clock || 0, e = EV[s.ev], v = p.st, t = s.t, i, ex = X(e.x), ey = Y(e.y), tau = t - e.t0;
      var c = S('g', { 'clip-path': 'url(#eqk-map)' }, f);
      for (i = 0; i < 2; i++) { var ax = 74 + (clock * 2.5 + i * 7) % 14; S('path', { d: 'M' + ax + ' ' + (92 + i * 86) + 'h30m-9 -7l9 7l-9 7', fill: 'none', stroke: '#ffc2a3', 'stroke-opacity': 0.6, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c); }
      for (i = 0; i < 9; i++) S('path', { d: 'M' + (34 + (i * 67) % 190) + ' ' + (68 + (i * 47) % 180) + 'q5 -4 10 0t10 0', fill: 'none', stroke: '#c9f0ff', 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-opacity': 0.16 + 0.14 * Math.sin(clock * 1.3 + i * 2) }, c);
      // circles drawn by the student
      var cs = [];
      IDS.forEach(function (k) {
        var r = s.r[k], on = k === v && s.done; if (r == null && !on) return;
        if (r != null) cs.push({ x: ST[k].x, y: ST[k].y, r: r });
        S('circle', { cx: X(ST[k].x), cy: Y(ST[k].y), r: (r || 30) * U, fill: COL[k], 'fill-opacity': on ? 0.07 : 0.03, stroke: '#06182c', 'stroke-opacity': 0.5, 'stroke-width': on ? 6 : 5 }, c);
        S('circle', { cx: X(ST[k].x), cy: Y(ST[k].y), r: (r || 30) * U, fill: 'none', stroke: COL[k], 'stroke-width': on ? 3.4 : 2.6, 'stroke-dasharray': DASH[k] }, c);
      });
      names(f);
      // the waves: P as bands that push and pull, S as a ring that wiggles
      if (!e.hidden && t && tau > 0 && !s.done) {
        var rp = tau * VP * U, rs = tau * VS * U, d = '';
        for (i = 0; i < 3; i++) if (rp > i * 6) S('circle', { cx: ex, cy: ey, r: rp - i * 6, fill: i ? 'none' : '#7cc8ff', 'fill-opacity': 0.07, stroke: '#8fd2ff', 'stroke-width': 3.4 - i, 'stroke-opacity': (0.95 - i * 0.28) }, c);
        var n = Math.max(12, Math.round(rs / 5));
        for (i = 0; i <= 160; i++) { var a = i / 160 * 6.28319, q = rs + Math.min(3.6, rs * 0.12) * Math.sin(a * n); d += (i ? 'L' : 'M') + (ex + Math.cos(a) * q).toFixed(1) + ' ' + (ey + Math.sin(a) * q).toFixed(1); }
        S('path', { d: d + 'z', fill: '#ff9d4d', 'fill-opacity': 0.08, stroke: '#ffa55c', 'stroke-width': 4, 'stroke-linejoin': 'round' }, c);
        var to = Math.atan2(Y(ST[v].y) - ey, X(ST[v].x) - ex) + 0.24;
        [[rp, 'P', '#bfe5ff'], [rs, 'S', '#ffc08a']].forEach(function (o) {
          var bx = ex + Math.cos(to) * o[0], by = ey + Math.sin(to) * o[0];
          if (o[0] > 14 && bx < MX + W * U - 12 && bx > MX + 12 && by > MY + 12 && by < MY + H * U - 12) badge(c, bx, by, 11, o[1], o[2]);
        });
      }
      // stations: each one shakes when a wave passes
      IDS.forEach(function (k) {
        var q = arrive(s.ev, k), no = isOff(s.ev, k), mv = !s.done && t ? shake(t, q.p, q.s) : 0, on = k === v, x = X(ST[k].x) + (ctx.reduced ? 0 : mv * 0.9), y = Y(ST[k].y);
        if (on) S('circle', { cx: x, cy: y, r: 17 + 1.5 * Math.sin(clock * 3), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.9 }, f);
        if (Math.abs(mv) > 0.15) S('circle', { cx: x, cy: y, r: 16 + Math.abs(mv) * 4, fill: 'none', stroke: t < q.s ? '#8fd2ff' : '#ffa55c', 'stroke-width': 2.5, 'stroke-opacity': 0.8 }, f);
        badge(f, x, y, 12, k.toUpperCase(), no ? '#94a3b8' : COL[k]);
        K.txt(f, X(ST[k].x) + 22, y + (k === 'a' ? -6 : 5), ST[k].name, 'eqk-halo', 'font-size:15px;font-weight:800;fill:#fff', 'start');
        if (no) K.txt(f, X(ST[k].x) + 22, y + 21, 'no power', 'eqk-halo', 'font-size:13px;font-weight:600;fill:#dbe5f0', 'start');
      });
      // the star marks a known epicentre
      if (!e.hidden) {
        var hit = s.r[v] != null && Math.abs(s.r[v] - dist(s.ev, v)) <= 3, big = 12 + (t && tau > 0 && !s.done ? 2 * Math.sin(clock * 6) : 0);
        if (hit && s.done) S('circle', { cx: ex, cy: ey, r: 18 + Math.sin(clock * 3), fill: '#fff', 'fill-opacity': 0.25, stroke: '#fff', 'stroke-width': 2.5 }, f);
        star(f, ex, ey, big, { fill: '#ffd23f', stroke: '#5a2c00', 'stroke-width': 2 });
        K.txt(f, ey > 200 ? ex + 21 : ex, ey + (ey > 200 ? 5 : 29), 'Epicentre', 'eqk-halo', 'font-size:14px;font-weight:800;fill:#ffe48a', ey > 200 ? 'start' : 'middle');
      }
      // where the three circles meet: worked out from the circles alone, right or wrong
      if (cs.length === 3 && e.hidden) {
        var mk = JSON.stringify(cs); if (mk !== view.mk) { view.mk = mk; view.meet = meet(cs); }
        if (view.meet && view.meet.rms <= 6) {
          var ux = X(view.meet.x), uy = Y(view.meet.y);
          S('circle', { cx: ux, cy: uy, r: 11 + Math.sin(clock * 3), fill: '#fff', 'fill-opacity': 0.25, stroke: '#fff', 'stroke-width': 3 }, f);
          S('path', { d: 'M' + (ux - 17) + ' ' + uy + 'h34M' + ux + ' ' + (uy - 17) + 'v34', stroke: '#fff', 'stroke-width': 2 }, f);
          pill(f, ux, uy + (uy > 210 ? -32 : 34), 'Your circles meet here', '#fff', '#0b2540');
        }
      }
      if (s.done) {
        var h = handle(s.ev, v, s.r[v] == null ? 30 : s.r[v]);
        S('line', { x1: X(ST[v].x), y1: Y(ST[v].y), x2: h.x, y2: h.y, stroke: COL[v], 'stroke-width': 1.6, 'stroke-dasharray': '5 5' }, c);
        S('circle', { cx: h.x, cy: h.y, r: 9, fill: '#fff', stroke: '#06182c', 'stroke-width': 2.5 }, f);
        S('path', { d: 'M' + (h.x - 4) + ' ' + h.y + 'h8M' + h.x + ' ' + (h.y - 4) + 'v8', stroke: '#06182c', 'stroke-width': 2 }, f);
        if (s.r[v] != null) pill(f, h.x, h.y + (h.y < 86 ? 38 : -38), s.r[v] + ' km', '#06182c', COL[v]);
      }

      // ---- the recorder ----
      var off = isOff(s.ev, v), key = s.ev + v, q0 = arrive(s.ev, v);
      if (view.key !== key) { view.key = key; view.pts = trace(s.ev, v); view.str = view.pts.map(function (o) { return TX(o[0]).toFixed(1) + ' ' + (MID - o[1]).toFixed(1); }); }
      badge(f, 50, 302, 15, v.toUpperCase(), off ? '#94a3b8' : COL[v]);
      K.txt(f, 50, 337, ST[v].name, null, 'font-size:15px;font-weight:800;fill:#fff');
      S('circle', { cx: 21, cy: 357, r: 4.5, fill: off ? '#64748b' : s.t && !s.done ? '#4ade80' : '#fbbf24', 'fill-opacity': ctx.running ? 0.65 + 0.35 * Math.sin(clock * 8) : 1 }, f);
      K.txt(f, 30, 361.5, off ? 'off' : !s.t ? 'ready' : s.done ? 'done' : 'drawing', null, 'font-size:13px;font-weight:600;fill:#dbe5f0', 'start');
      var count = Math.min(view.pts.length, Math.floor(t / 0.1 + 1e-6) + 1), py = view.pts[count - 1][1], px = TX(view.pts[count - 1][0]);
      if (t && !off) S('path', { d: 'M' + view.str.slice(0, count).join('L'), fill: 'none', stroke: '#1b2a4a', 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'clip-path': 'url(#eqk-pap)' }, f);
      if (off) K.txt(f, (PX0 + PX1) / 2, MID + 5, 'No trace: the station has no power', null, 'font-size:15px;font-weight:700;fill:#7a4a33');
      else if (!s.done) {
        S('path', { d: 'M' + (px + 30) + ' ' + (PT + 9) + 'L' + px + ' ' + (MID - py), stroke: '#334155', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, f);
        S('circle', { cx: px + 30, cy: PT + 9, r: 5, fill: '#94a3b8', stroke: '#1e293b', 'stroke-width': 1.5 }, f);
        S('circle', { cx: px, cy: MID - py, r: 3.2, fill: '#e11d48' }, f);
        if (ctx.running && view.last < q0.p && t >= q0.p) ctx.blip(520, 0.25, 0.06);
        if (ctx.running && view.last < q0.s && t >= q0.s) ctx.blip(170, 0.7, 0.14);
      }
      view.last = t;
      if (s.done && !off) {
        var a1 = s.p[v], b1 = s.s[v], xp = TX(a1 == null ? 4 : a1), xs = TX(b1 == null ? 93 : b1), both = a1 != null && b1 != null && b1 > a1;
        if (both) S('rect', { x: xp, y: PT + 4, width: xs - xp, height: 101, fill: '#C0186A', 'fill-opacity': 0.09 }, f);
        [[xp, 296, 'P', PC, a1 != null], [xs, 367, 'S', SC, b1 != null]].forEach(function (o) {
          S('line', { x1: o[0], x2: o[0], y1: PT + 2, y2: 379, stroke: o[3], 'stroke-width': 2.2, 'stroke-dasharray': o[4] ? null : '5 4' }, f);
          S('circle', { cx: o[0], cy: o[1], r: 11, fill: o[3], stroke: '#fff', 'stroke-width': 2 }, f);
          K.txt(f, o[0], o[1] + 5, o[2], null, 'font-size:14px;font-weight:800;fill:#fff');
        });
        if (both) {
          if (xs - xp > 26) K.arrow(f, xp + 13, 296, xs - 1, 296, '#C0186A', 2.4);
          pill(f, xs + 62 < PX1 ? xs + 54 : xp - 66, 287, (b1 - a1).toFixed(1) + ' s gap', '#C0186A');
        }
      }
      view.node = K.txt(f, 320, 16, hint(s, p), null, 'font-size:15px;font-weight:700;fill:#fff');
      var held = g.parentNode && g.parentNode.querySelector('.lab-grab.is-held'), act = document.activeElement, by = held || (act && act.getAttribute('data-grab') && Date.now() - view.moved < 3000 ? act : null), id = by && by.getAttribute('data-grab');
      if (s.done && !off && (id === 'p' || id === 's')) magnify(f, s, v, id);
    },

    particles: {
      title: 'the ground under the station',
      aria: 'A block of ground with a grid of rock pieces. In a P wave the pieces move forwards and backwards along the direction of travel. In an S wave they move up and down, across the direction of travel',
      legend: [{ color: '#DC2626', label: 'One piece of rock' }, { color: '#8a5a33', label: 'Squeezed rock' }, { color: '#e6c9a0', label: 'Stretched rock' }],
      init: function () { return { t: 0, p: 0, s: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.t += dt;
        var q = arrive(s.ev, p.st), ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#667';
        var mode = s.done ? (Math.floor(P.t / 5) % 2 ? 'S' : 'P') : s.t < q.p ? '' : s.t < q.s ? 'P' : 'S', k = dt ? Math.min(1, dt * 4) : 1;
        P.p += ((mode === 'P' ? 1 : 0) - P.p) * k; P.s += ((mode === 'S' ? 1 : 0) - P.s) * k;
        var NC = 17, NR = 7, x0 = 26, cw = 16.5, y0 = 108, ch = 18, dx = 26, dy = -28, i, j, kp = 0.052, ks = 0.045, wp = P.t * 6, ws = P.t * 3.5 * 0.9;
        function u(x) { return P.p * 8.5 * Math.sin(kp * x - wp); }
        function v(x) { return P.s * -12 * Math.sin(ks * x - ws); }
        function at(i, j) { var x = x0 + i * cw; return [x + u(x), y0 + j * ch + v(x)]; }
        function quad(a, b, c, d, col) { g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); g.stroke(); }
        function back(a) { return [a[0] + dx, a[1] + dy]; }
        g.lineWidth = 1; g.lineJoin = 'round';
        g.strokeStyle = 'rgba(20,60,30,.35)';
        for (i = 0; i < NC; i++) quad(at(i, 0), at(i + 1, 0), back(at(i + 1, 0)), back(at(i, 0)), i % 2 ? '#7fb069' : '#74a55f');
        g.strokeStyle = 'rgba(60,35,15,.4)';
        for (j = 0; j < NR; j++) quad(at(NC, j), back(at(NC, j)), back(at(NC, j + 1)), at(NC, j + 1), '#7d5a3a');
        for (i = 0; i < NC; i++) {
          var xm = x0 + (i + 0.5) * cw, sq = Math.max(-1, Math.min(1, -P.p * Math.cos(kp * xm - wp)));   // +1 squeezed, -1 stretched
          for (j = 0; j < NR; j++) {
            var b = (j % 3) * 5, m = function (lo, mid, hi) { return Math.round(sq > 0 ? mid + (lo - mid) * sq : mid + (hi - mid) * -sq) - b; };
            quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 'rgb(' + m(138, 196, 236) + ',' + m(90, 152, 208) + ',' + m(51, 104, 168) + ')');
          }
        }
        g.fillStyle = 'rgba(70,40,18,.8)';
        for (i = 0; i <= NC; i++) for (j = 0; j <= NR; j++) { var a = at(i, j); g.beginPath(); g.arc(a[0], a[1], 2, 0, 6.2832); g.fill(); }
        // one piece of rock, and the path that it moves along
        var R = at(8, 3), rx = x0 + 8 * cw, ry = y0 + 3 * ch;
        g.strokeStyle = '#DC2626'; g.fillStyle = '#DC2626'; g.lineWidth = 3;
        if (mode) { var pp = mode === 'P'; [-1, 1].forEach(function (sg) {
          var ex = rx + (pp ? sg * 30 : 0), ey = ry + (pp ? 0 : sg * 32), nx = pp ? sg : 0, ny = pp ? 0 : sg;
          g.beginPath(); g.moveTo(rx, ry); g.lineTo(ex - nx * 6, ey - ny * 6); g.stroke();
          g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - nx * 9 + ny * 6, ey - ny * 9 + nx * 6); g.lineTo(ex - nx * 9 - ny * 6, ey - ny * 9 - nx * 6); g.closePath(); g.fill();
        }); }
        g.beginPath(); g.arc(R[0], R[1], 7.5, 0, 6.2832); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
        // the sensor on the surface
        var T = at(11, 0), sx = T[0] + dx / 2, sy = T[1] + dy / 2;
        g.fillStyle = '#26344a'; K.rr(g, sx - 15, sy - 24, 30, 26, 5); g.fill(); g.fillStyle = isOff(s.ev, p.st) ? '#94a3b8' : COL[p.st]; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(p.st.toUpperCase(), sx, sy - 6);
        g.fillStyle = ink; g.font = 'bold 16px sans-serif'; g.textAlign = 'left';
        g.fillText(mode ? (s.done ? 'Replay: ' : '') + mode + ' wave passing' : 'The ground is still', 16, 30);
        g.fillStyle = mut; g.font = 'bold 13px sans-serif'; g.fillText('The wave travels this way', 16, h - 16);
        g.strokeStyle = mut; g.lineWidth = 3; g.beginPath(); g.moveTo(190, h - 20); g.lineTo(w - 30, h - 20); g.moveTo(w - 40, h - 28); g.lineTo(w - 30, h - 20); g.lineTo(w - 40, h - 12); g.stroke();
        return mode === 'P' ? 'P wave: the rock is pushed and pulled, forwards and backwards, along the way the wave travels.'
          : mode === 'S' ? 'S wave: the rock shakes up and down or from side to side, across the way the wave travels. It is slower, and the shaking is larger.'
            : s.t ? 'The first wave has not reached this station yet.' : 'The ground is quiet. Press Start to send the waves.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
