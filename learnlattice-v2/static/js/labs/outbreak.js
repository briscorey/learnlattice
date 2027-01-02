/* Lab: Stopping an outbreak (vaccination and herd protection).
 * 200 townspeople walk about a town green. One more person in town, the first case, has the invented, mild "hiccup bug".
 * The people on the bench ARE the model: nothing is worked out behind them.
 *   Walking: straight lines at 68 bench units a day, a new random direction at an edge or at the pond.
 *   Close meeting: an ill person and another person come within 12 units. In the usual town that is about 15 meetings in 5 days (3 a day).
 *   Passing it on: each close meeting passes the bug with chance p = 1/10 (low), 1/6 (medium) or 1/4 (high).
 *   Ill for 5 days, able to pass it on all that time; then well again, and protected. No deaths, no time between catching it and passing it on.
 *   A protected person never passes the bug on (some real vaccines stop illness better than passing it on).
 *   R0 = meetings in 5 days x p = 15p: 1.5 (low), 2.5 (medium), 3.75 (high).
 *   "Fewer meetings": every day each person stays at home with chance 3/10. Both people must be out, so meetings fall to about half (0.7 x 0.7 = 0.49).
 *   Vaccine: 9 in 10 vaccinated people are fully protected, 1 in 10 is not protected at all ("all or nothing", 90% effective).
 * Theory to compare with (SIR model; Kermack and McKendrick 1927, and any epidemiology textbook):
 *   share z of the unprotected people who catch it: z = 1 - exp(-Re z), Re = R0 x unprotected share
 *   an outbreak cannot grow when Re < 1: vaccinated share above (1 - 1/R0) / 0.9 = 37%, 67%, 81%.
 * Big outbreaks here end up to about 10% below the SIR value, because people meet those who are near them more than once.
 * Random numbers come from the engine's generator (a new seed for each page visit), in fixed ticks of 1/20 day, so the speed button does not change a run.
 */
(function (root) {
  'use strict';
  var N = 200, M = N + 1, DAYS = 5, VE = 0.9, H = 0.05, PER = 20, SPEED = 68, NEAR = 12, HOME = 0.3;
  var BOX = { x0: 18, x1: 622, y0: 120, y1: 326 }, POND = { x: 128, y: 222, r: 38 };
  var P = { low: 1 / 10, mid: 1 / 6, high: 1 / 4 }, R0 = { low: 1.5, mid: 2.5, high: 3.75 };
  var NAMES = { low: 'low', mid: 'medium', high: 'high' };

  function inPond(x, y) { var a = x - POND.x, b = y - POND.y; return a * a + b * b < POND.r * POND.r; }
  function town(share, r) {
    var i, j, t, n, q, x, y, best, s = { r: r, k: 0, acc: 0, x: new Float32Array(M), y: new Float32Array(M), px: new Float32Array(M), py: new Float32Array(M), a: new Float32Array(M),
      st: new Uint8Array(M), vac: new Uint8Array(M), prot: new Uint8Array(M), home: new Uint8Array(M), at: new Float32Array(M), by: new Int16Array(M), met: new Uint8Array(M * M), ord: [],
      ill: 0, active: 1, had: 0, total: 0, unvac: 0, peak: 0, meets: 0, first: 0, newest: N, hist: [0], hi: 0, ev: [] };
    for (i = 0; i < N; i++) s.ord.push(i);
    for (i = N - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = s.ord[i]; s.ord[i] = s.ord[j]; s.ord[j] = t; }
    for (i = 0; i < M; i++) {
      // the roomiest of 8 random places, so that nobody starts on top of somebody else; the first case starts in the middle
      for (best = -1, n = 0; n < 8; n++) {
        do { x = BOX.x0 + r() * (BOX.x1 - BOX.x0); y = BOX.y0 + r() * (BOX.y1 - BOX.y0); } while (inPond(x, y));
        for (q = (x - 320) * (x - 320) + (y - 222) * (y - 222), j = 0; j < i; j++) q = Math.min(q, (x - s.x[j]) * (x - s.x[j]) + (y - s.y[j]) * (y - s.y[j]));
        if (q > best) { best = q; s.x[i] = x; s.y[i] = y; }
      }
      s.a[i] = r() * 6.2832; s.by[i] = -1;
    }
    s.x[N] = 320; s.y[N] = 222; s.px.set(s.x); s.py.set(s.y); s.st[N] = 1;
    return vaccinate(s, share);
  }
  // people are vaccinated in a fixed random order; the vaccine does not work in every tenth one of them
  function vaccinate(s, share) {
    var n = Math.round(share / 100 * N);
    s.ord.forEach(function (who, k) { s.vac[who] = k < n ? 1 : 0; s.prot[who] = k < n && k % 10 !== 9 ? 1 : 0; });
    return s;
  }
  function tick(s, p, fewer, alone) {
    var r = s.r, i, j, k, x, y, dx, dy, close, q, now = ++s.k * H, rr = NEAR * NEAR, d = SPEED * H;
    if ((s.k - 1) % PER === 0) for (i = 0; i < M; i++) s.home[i] = fewer && r() < HOME ? 1 : 0;
    s.px.set(s.x); s.py.set(s.y);
    for (i = 0; i < M; i++) {
      if (s.home[i]) continue;
      x = s.x[i] + Math.cos(s.a[i]) * d; y = s.y[i] + Math.sin(s.a[i]) * d;
      if (x < BOX.x0 || x > BOX.x1 || y < BOX.y0 || y > BOX.y1 || inPond(x, y)) s.a[i] = r() * 6.2832; else { s.x[i] = x; s.y[i] = y; }
    }
    for (i = 0; i < M; i++) {
      if (s.st[i] !== 1) continue;
      if (now - s.at[i] >= DAYS - 1e-6) { s.st[i] = 2; s.active--; if (i < N) { s.ill--; s.had++; } continue; }
      for (j = 0; j < M; j++) {
        if (j === i) continue;
        dx = s.x[i] - s.x[j]; dy = s.y[i] - s.y[j]; close = dx * dx + dy * dy < rr && !s.home[i] && !s.home[j]; q = i * M + j;
        if (close && !s.met[q]) {
          s.meets++;
          if (r() < p && s.st[j] === 0) {
            if (s.prot[j]) s.ev.push({ k: s.k, j: j, i: -1 });
            else {
              s.st[j] = alone ? 3 : 1; s.at[j] = now; s.by[j] = i; s.total++; if (!s.vac[j]) s.unvac++; if (i === N) s.first++;
              if (!alone) { s.active++; s.ill++; s.newest = j; for (k = 0; k < M; k++) { dx = s.x[k] - s.x[j]; dy = s.y[k] - s.y[j]; s.met[j * M + k] = dx * dx + dy * dy < rr ? 1 : 0; } }
              s.ev.push({ k: s.k, j: j, i: i });
            }
          }
        }
        s.met[q] = close ? 1 : 0;
      }
    }
    if (s.ill > s.hi) s.hi = s.ill;
    if (s.ill > s.peak) s.peak = s.ill;
    if (s.k % 4 === 0) { s.hist.push(s.hi); s.hi = s.ill; }   // the curve: five points a day
    while (s.ev.length && s.k - s.ev[0].k > 12) s.ev.shift();
    return s;
  }
  // one whole run, for the tests: same steps as the bench
  function run(share, spread, fewer, r, alone) { var s = town(share, r); while (s.active && s.k * H < 95) tick(s, P[spread], fewer, alone); return s; }
  function unvacPc(s, share) { return Math.round(s.unvac / (N - Math.round(share / 100 * N)) * 100); }
  function finalShare(Re) { if (Re <= 1) return 0; for (var z = 1, i = 0; i < 2000; i++) z = 1 - Math.exp(-Re * z); return z; }
  function threshold(R) { return Math.max(0, 1 - 1 / R) / VE; }
  function chain(s) { var c = [], i = s.newest; while (i >= 0) { c.unshift(i); i = s.by[i]; } return c; }   // first case first
  // mean of a column over the runs with the same settings (null if fewer than n runs)
  function mean(rows, n, share, spread, mix, key) {
    var v = rows.map(function (q) { return q.vals; }).filter(function (q) { return q.share === share && q.spread === spread && q.mix === mix; });
    return v.length < n ? null : v.reduce(function (a, q) { return a + q[key]; }, 0) / v.length;
  }
  function totals(rows, share) { return rows.map(function (q) { return q.vals; }).filter(function (q) { return q.share === share && q.spread === 'medium' && q.mix === 'usual'; }).map(function (q) { return q.total; }); }
  var BIG = 20;   // a big outbreak: 20 or more people ill
  var TESTS = [
    function (rows) { function any(mix, big) { return rows.some(function (q) { var v = q.vals; return !v.share && v.spread === 'medium' && v.mix === mix && v.peak >= 40 === big; }); } return any('usual', true) && any('fewer', false); },
    function (rows) {
      for (var v = 10; v <= 90; v += 10) { var a = totals(rows, v); if (a.length > 4 && Math.max.apply(null, a) < BIG && totals(rows, v - 10).some(function (n) { return n >= BIG; })) return true; }
      return false;
    },
    function (rows) { var a = mean(rows, 3, 70, 'high', 'usual', 'un'), b = mean(rows, 3, 70, 'high', 'fewer', 'un'); return a !== null && b !== null && a >= 10 && b < 10; }
  ];
  var MODEL = { N: N, DAYS: DAYS, VE: VE, P: P, R0: R0, HOME: HOME, town: town, tick: tick, vaccinate: vaccinate, run: run, unvacPc: unvacPc, finalShare: finalShare, threshold: threshold, chain: chain, TESTS: TESTS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  /* ---------- drawing ---------- */
  var S = root.LLLab.svg, K = root.LLLab.scene('out');
  var COL = { well: '#1F6FB2', vac: '#0F766E', ill: '#D9480F', had: '#7E22CE' }, LABEL = { well: 'Not ill yet', vac: 'Vaccinated, well', ill: 'Ill', had: 'Well again' };
  var SKIN = ['#f6d3b3', '#dba779', '#a86f45', '#6f4526'], HAIR = ['#2b1d16', '#6b3f1d', '#d9a441', '#8b8f98'];
  var VAN0 = 62, VANW = 5.55, VANY = 358;   // the clinic van: x = VAN0 + share x VANW
  K.css('.$-s1{stop-color:#9fd6ff}.$-s2{stop-color:#fff0d2}.$-grass{fill:#cfe8b6}.$-gr2{fill:#bfdda2}.$-path{fill:#f4e8cf}.$-edge{stroke:#dcc9a3}.$-hl{fill:#a9cf95}.$-hl2{fill:#8fbf80}.$-road{fill:#59647a}.$-kerb{fill:#e8edf3}.$-win{fill:#eaf6ff}' +
    '.$-wtr{fill:#8ccdf0}.$-bank{fill:#e6d3a6}.$-tree{fill:#5da35a}.$-tre2{fill:#7dbd6f}.$-pers{stroke:#fff}.$-roof{fill:#fff;fill-opacity:.72;stroke:#64748b}.$-shade{opacity:.2}.$-sunn{fill:#ffdf80}.$-dusk{opacity:0}' +
    'html.dark .$-s1{stop-color:#0a1536}html.dark .$-s2{stop-color:#3a3f74}html.dark .$-grass{fill:#1d3a31}html.dark .$-gr2{fill:#234638}html.dark .$-path{fill:#33404f}html.dark .$-edge{stroke:#46566a}html.dark .$-hl{fill:#1c3a3a}html.dark .$-hl2{fill:#17302f}' +
    'html.dark .$-road{fill:#232c3c}html.dark .$-kerb{fill:#5b6a80}html.dark .$-win{fill:#ffd978}html.dark .$-wtr{fill:#1f5b86}html.dark .$-bank{fill:#4a4a3f}html.dark .$-tree{fill:#245038}html.dark .$-tre2{fill:#2f6246}' +
    'html.dark .$-pers{stroke:#f8fafc}html.dark .$-roof{fill:#0f1b30;fill-opacity:.7;stroke:#b6c4d8}html.dark .$-shade{opacity:.4}html.dark .$-sunn{fill:#eef2ff}html.dark .$-dusk{opacity:.5}');

  // body shapes: colour AND shape show the state; centre of the body at x, y
  var f1 = function (v) { return Math.round(v * 10) / 10; };
  var STAR = (function () { var d = '', px = 0, py = 0; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8 - Math.PI / 2, q = i % 2 ? 6.3 : 10, x = Math.cos(a) * q, y = Math.sin(a) * q; d += i ? 'l' + f1(x - px) + ' ' + f1(y - py) : ''; px = x; py = y; } return d + 'z'; })();
  var BODY = {
    well: function (x, y) { return 'M' + f1(x - 6.6) + ' ' + f1(y + 7.2) + 'v-6.6a6.6 6.6 0 0 1 13.2 0v6.6q0 1.4 -1.4 1.4h-10.4q-1.4 0 -1.4 -1.4z'; },
    vac: function (x, y) { return 'M' + f1(x) + ' ' + f1(y - 7.2) + 'l7.4 2.4v4.6q0 5.8 -7.4 9.2q-7.4 -3.4 -7.4 -9.2v-4.6z'; },
    ill: function (x, y) { return 'M' + f1(x) + ' ' + f1(y - 9) + STAR; },
    had: function (x, y) { return 'M' + f1(x) + ' ' + f1(y - 7.6) + 'l8.2 8.2l-8.2 8.2l-8.2 -8.2z'; }
  };
  var tickMark = function (x, y) { return 'M' + f1(x - 3.4) + ' ' + f1(y + 0.4) + 'l2.6 2.8l4.4 -5.6'; };
  var head = function (x, y) { return 'M' + f1(x - 4.7) + ' ' + f1(y - 10.5) + 'a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0 -9.4 0z'; };
  var hair = function (x, y, i) { return 'M' + f1(x - 4.9) + ' ' + f1(y - 10.2) + (i % 3 ? 'a4.9 4.9 0 0 1 9.8 0q-4.9 -3.4 -9.8 0z' : 'a4.9 4.9 0 0 1 9.8 0v4.4h-1.8v-4q-3.1 -2.4 -6.2 0v4h-1.8z'); };
  var scarf = function (x, y) { return 'M' + f1(x - 5.2) + ' ' + f1(y - 8) + 'q5.2 3 10.4 0v3q-5.2 3 -10.4 0zM' + f1(x + 1.6) + ' ' + f1(y - 4) + 'l.6 6h3.2l-.6 -6.6z'; };   // the first case wears a yellow scarf
  var ROWS = 10, KINDS = ['well', 'vac', 'had', 'ill'];
  function kind(s, i) { return s.st[i] === 1 ? 'ill' : s.st[i] === 2 ? 'had' : s.vac[i] ? 'vac' : 'well'; }

  function house(g, x, w, h, wall, roof, o) {
    var y = 76 - h, i, n = Math.max(1, Math.floor((w - 8) / 17)), gap = w / n, k = g;
    S('rect', { x: x, y: y, width: w, height: h, fill: wall }, k);
    S('path', { d: 'M' + (x - 4) + ' ' + (y + 1) + 'L' + (x + w / 2) + ' ' + (y - o) + 'L' + (x + w + 4) + ' ' + (y + 1) + 'z', fill: roof }, k);
    var d = ''; for (i = 0; i < n; i++) d += 'M' + f1(x + gap * (i + 0.5) - 4) + ' ' + (y + 8) + 'h8v9h-8z';
    return d;
  }
  function tree(g, x, y, r) {
    S('rect', { x: x - 2, y: y - 4, width: 4, height: 10, fill: '#8a5a33' }, g);
    S('circle', { cx: x, cy: y - r, r: r, class: 'out-tree' }, g); S('circle', { cx: x - r * 0.25, cy: y - r * 1.25, r: r * 0.6, class: 'out-tre2' }, g);
  }
  // what does not move is drawn once
  function build(g) {
    while (g.firstChild) g.removeChild(g.firstChild);
    var V = { g: g }, d = S('defs', null, g), i, x, win = '', rs = root.LLLab.rng(21), dd;
    K.grad(d, 'out-sky', [[0, '#9fd6ff', 1, 'out-s1'], [1, '#fff0d2', 1, 'out-s2']], { v: 1 });
    K.grad(d, 'out-vign', [[0, '#0b1830', 0.16], [0.1, '#0b1830', 0], [0.92, '#0b1830', 0], [1, '#0b1830', 0.14]], { v: 1 });
    S('rect', { x: 0, y: 0, width: 640, height: 90, fill: 'url(#out-sky)' }, g);
    S('circle', { cx: 486, cy: 20, r: 10, class: 'out-sunn' }, g);
    V.cloud = S('path', { fill: '#fff', 'fill-opacity': 0.6 }, g);
    S('path', { d: 'M0 62Q80 34 170 52T360 46T520 50T640 40V90H0z', class: 'out-hl2' }, g);
    [[6, 46, 30, '#f7c9a8', '#b4532f', 13], [60, 40, 36, '#bfe0ee', '#3c6e91', 14], [110, 52, 26, '#f6dd94', '#8a5a33', 12], [460, 44, 30, '#f3c3cf', '#8d3f5d', 13], [512, 54, 26, '#cfe6bd', '#4d7a4a', 12], [574, 42, 34, '#f9e3bd', '#b4532f', 14]].forEach(function (h) { win += house(g, h[0], h[1], h[2], h[3], h[4], h[5]); });
    // the school with its clock tower
    win += house(g, 248, 144, 28, '#f2d8b6', '#a5482f', 9);
    var sc = g;
    S('rect', { x: 306, y: 22, width: 28, height: 54, fill: '#f7e4c8' }, sc); S('path', { d: 'M302 23L320 5L338 23z', fill: '#8a3a25' }, sc);
    S('circle', { cx: 320, cy: 36, r: 8, fill: '#fff', stroke: '#8a3a25', 'stroke-width': 1.5 }, sc); S('path', { d: 'M314 76v-17a6 6 0 0 1 12 0v17z', fill: '#8a5a33' }, sc);
    V.hand = S('path', { stroke: '#1e293b', 'stroke-width': 1.6, 'stroke-linecap': 'round', fill: 'none' }, g);
    [[178, 76, 13], [206, 78, 10], [230, 76, 12], [412, 77, 13], [440, 78, 10]].forEach(function (t) { tree(g, t[0], t[1], t[2]); });
    S('rect', { x: 0, y: 0, width: 640, height: 77, fill: '#0a1434', class: 'out-dusk' }, g);
    S('path', { d: win, class: 'out-win', stroke: '#fff', 'stroke-width': 1.2 }, g);
    // the green: grass, paths, a round square, a pond
    S('rect', { x: 0, y: 76, width: 640, height: 264, class: 'out-grass' }, g);
    dd = ''; for (i = 0; i < 70; i++) dd += 'M' + f1(rs() * 636) + ' ' + f1(110 + rs() * 222) + 'l1.6 -5l1.6 5M0 0';
    S('path', { d: dd, class: 'out-tuft', fill: 'none', stroke: '#6fa35a', 'stroke-opacity': 0.35, 'stroke-width': 1.3 }, g);
    S('path', { d: 'M0 196C60 150 140 158 250 190L270 76H370L390 190C470 160 560 250 640 214V262C560 300 470 246 392 250L372 340H268L248 250C180 262 60 300 0 250z', class: 'out-path' }, g);
    S('circle', { cx: 320, cy: 218, r: 92, class: 'out-path' }, g);
    [84, 60, 36].forEach(function (r) { S('circle', { cx: 320, cy: 218, r: r, fill: 'none', class: 'out-edge', 'stroke-width': 1.6, 'stroke-dasharray': '9 5' }, g); });
    S('path', { d: 'M320 193l7 18h19l-15 12l6 18l-17 -11l-17 11l6 -18l-15 -12h19z', fill: 'none', class: 'out-edge', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
    [[486, 128, 46, 14], [560, 322, 40, 8], [60, 318, 44, 9], [200, 126, 30, 11]].forEach(function (b) { S('ellipse', { cx: b[0], cy: b[1], rx: b[2], ry: b[3], class: 'out-gr2' }, g); });
    ['#e2569a', '#f2b632', '#8b6fd6', '#ffffff'].forEach(function (c, q) {
      dd = ''; for (i = 0; i < 14; i++) { var b = [[486, 128, 40, 9], [560, 322, 34, 4], [60, 318, 38, 5], [200, 126, 25, 7]][i % 4], a = rs() * 6.28, m = Math.sqrt(rs()); x = b[0] + Math.cos(a) * b[2] * m; dd += 'M' + f1(x - 2) + ' ' + f1(b[1] + Math.sin(a) * b[3] * m) + 'a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z'; }
      S('path', { d: dd, fill: c, opacity: 0.85 }, g);
    });
    S('circle', { cx: POND.x, cy: POND.y, r: POND.r - 6, class: 'out-bank' }, g); S('circle', { cx: POND.x, cy: POND.y, r: POND.r - 11, class: 'out-wtr' }, g);
    V.ripple = S('path', { fill: 'none', stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-width': 1.3 }, g);
    V.duck = S('path', { fill: '#fff', stroke: '#64748b', 'stroke-width': 0.8 }, g); V.beak = S('path', { fill: '#f59e0b' }, g);
    // road with the scale for the van
    S('rect', { x: 0, y: 338, width: 640, height: 62, class: 'out-road' }, g); S('rect', { x: 0, y: 336, width: 640, height: 5, class: 'out-kerb' }, g);
    S('path', { d: 'M' + VAN0 + ' 377H' + (VAN0 + 90 * VANW), stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.85 }, g);
    for (i = 0; i <= 90; i += 10) { x = VAN0 + i * VANW; S('line', { x1: x, x2: x, y1: 372, y2: 382, stroke: '#fff', 'stroke-width': 2 }, g); K.txt(g, x, 396, i + '%', null, 'font-size:13px;font-weight:700;fill:#fff'); }
    V.fill = S('line', { x1: VAN0, y1: 377, y2: 377, stroke: '#5eead4', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    // people, in layers
    V.shade = S('path', { class: 'out-shade', fill: '#0b1830' }, g);
    V.roof = S('path', { class: 'out-roof', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
    V.link = S('path', { fill: 'none', stroke: COL.ill, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    // rows from back to front, so that near people stand in front of far people
    for (V.rows = [], i = 0; i < ROWS; i++) V.rows.push(KINDS.map(function (k) { return S('path', { fill: COL[k], class: 'out-pers', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g); })
      .concat(S('path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g),
        SKIN.map(function (c) { return S('path', { fill: c, stroke: '#3b2415', 'stroke-opacity': 0.35, 'stroke-width': 0.6 }, g); }), HAIR.map(function (c) { return S('path', { fill: c }, g); })));
    V.scarf = S('path', { fill: '#f2b632', stroke: '#8a5a12', 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, g);
    V.ring = S('path', { fill: 'none', stroke: COL.ill, 'stroke-width': 2 }, g);
    V.stop = S('path', { fill: 'none', stroke: COL.vac, 'stroke-width': 2.8 }, g);
    V.hic = [0, 1, 2, 3].map(function () { return K.txt(g, 20, 20, 'hic', 'out-ink', 'font-size:13px;font-weight:800;font-style:italic'); });
    V.vis = S('g', null, g); S('rect', { x: -33, y: -11, width: 66, height: 18, rx: 9, fill: '#7c4a03' }, V.vis); K.txt(V.vis, 0, 2.5, 'first case', null, 'font-size:13px;font-weight:700;fill:#fff');
    // the clinic van
    var v = V.van = S('g', null, g);
    S('ellipse', { cx: 0, cy: 15, rx: 42, ry: 4, fill: '#000', 'fill-opacity': 0.3 }, v);
    S('path', { d: 'M-38 12V-15q0 -6 6 -6H14q4 0 7 4l12 14q5 1 5 6v9z', fill: '#fff', stroke: '#0f766e', 'stroke-width': 2, 'stroke-linejoin': 'round' }, v);
    S('path', { d: 'M-37 3H37v5h-74z', fill: '#14b8a6' }, v); S('path', { d: 'M14 -16h2q2 0 4 3l8 10H14z', fill: '#a9dcf5', stroke: '#0f766e', 'stroke-width': 1 }, v);
    S('path', { d: BODY.vac(-13, -8), fill: COL.vac }, v); S('path', { d: tickMark(-13, -8), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, v);
    [-22, 22].forEach(function (wx) { S('circle', { cx: wx, cy: 12, r: 6.5, fill: '#1e293b' }, v); S('circle', { cx: wx, cy: 12, r: 2.6, fill: '#cbd5e1' }, v); });
    V.tip = K.txt(g, 0, 361, '', null, 'font-size:14px;font-weight:700;fill:#fff', 'start');
    S('rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#out-vign)' }, g);
    // key with live numbers: the same people, counted
    V.key = {}; ['well', 'vac', 'ill', 'had'].forEach(function (k, q) {
      var kx = [8, 158, 356, 454][q], kw = [146, 194, 94, 178][q];
      S('rect', { x: kx, y: 80, width: kw, height: 22, rx: 11, class: 'out-card', 'stroke-width': 1 }, g);
      S('path', { d: BODY[k](kx + 14, 90.5), fill: COL[k], class: 'out-pers', 'stroke-width': 1 }, g); if (k === 'vac') S('path', { d: tickMark(kx + 14, 90.5), fill: 'none', stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, g);
      K.txt(g, kx + 28, 95.5, LABEL[k], 'out-ink', 'font-size:13.5px;font-weight:700', 'start'); V.key[k] = K.txt(g, kx + kw - 10, 96, '', 'out-ink', 'font-size:15px;font-weight:800', 'end');
    });
    S('rect', { x: 548, y: 8, width: 84, height: 26, rx: 13, fill: '#1e293b', 'fill-opacity': 0.9, stroke: '#fff', 'stroke-opacity': 0.5 }, g); V.day = K.txt(g, 590, 26, '', null, 'font-size:16px;font-weight:800;fill:#fff');
    return V;
  }

  var view = null, seen = 0, last = null;   // last: the curve of the run before this one, for comparing
  function over(s) { return !s.active; }
  function people(n) { return n === 0 ? 'nobody' : n === 1 ? '1 person' : n + ' people'; }
  // how many others one ill person infects on average at the start
  function reach(p) { return R0[p.spread] * (1 - VE * (p.share || 0) / 100) * (p.mix === 'fewer' ? 0.5 : 1); }
  function message(s, p, rows) {
    if (!s.k) return 'Pull the clinic van or leave it, then press Start';
    if (!over(s)) return 'The van waits until the outbreak is over';
    var n = rows.filter(function (q) { return q.vals.share === (p.share || 0) && q.vals.spread === NAMES[p.spread] && q.vals.mix === p.mix; }).length;
    return n < 3 ? 'The outbreak is over. Press Reset and repeat it' : 'You have ' + n + ' runs here. Pull the van to go on';
  }

  // people, rings and the key
  function crowd(V, s, ctx, c, f) {
    var i, j, x, y, k, bob;
    var D = [], n = { well: 0, vac: 0, ill: 0, had: 0 }, w, xs = [], ys = [], shade = '', roof = '', hics = 0;
    for (i = 0; i < ROWS; i++) D.push(['', '', '', '', '', '', '', '', '', '', '', '', '']);   // 4 bodies, ticks, 4 skins, 4 hairs
    for (i = 0; i < M; i++) {
      x = s.px[i] + (s.x[i] - s.px[i]) * f; y = s.py[i] + (s.y[i] - s.py[i]) * f;
      xs[i] = x; ys[i] = y;
      bob = s.home[i] ? 0 : ctx.running ? Math.abs(Math.sin((s.k + f) * 0.5 + i)) * 2 : Math.sin(c * 2 + i * 1.7) * 0.5;
      k = kind(s, i); if (i < N) n[k]++;
      shade += 'M' + f1(x - 7) + ' ' + f1(y + 9) + 'a7 2.6 0 1 0 14 0a7 2.6 0 1 0 -14 0z';
      if (s.home[i]) roof += 'M' + f1(x - 11) + ' ' + f1(y + 11) + 'v-22h-3l14 -11l14 11h-3v22z';
      w = D[Math.max(0, Math.min(ROWS - 1, Math.floor((y - BOX.y0) / (BOX.y1 - BOX.y0) * ROWS)))];
      y -= bob; w[KINDS.indexOf(k)] += BODY[k](x, y); if (s.vac[i]) w[4] += tickMark(x, y + (k === 'vac' ? 0 : 0.8));
      w[5 + (i * 7) % 4] += head(x, y);
      w[9 + (i * 5 + (i >> 3)) % 4] += hair(x, y, i);
      if (i === N) {
        V.scarf.setAttribute('d', scarf(x, y));
        V.vis.setAttribute('transform', 'translate(' + f1(Math.max(36, Math.min(604, x))) + ' ' + f1(y > 150 ? y - 27 : y + 32) + ')'); V.vis.setAttribute('opacity', k === 'ill' ? 1 : 0);
      }
      if (k === 'ill' && i < N && hics < 4) { var ph = (c * 0.7 + i * 0.37) % 1, h = V.hic[hics++]; h.setAttribute('x', f1(Math.min(608, x + 14))); h.setAttribute('y', f1(y - 12 - ph * 10)); h.setAttribute('opacity', f1(c ? 1 - ph * ph : 1)); }
    }
    for (; hics < 4; hics++) V.hic[hics].setAttribute('opacity', 0);
    KINDS.forEach(function (q) { V.key[q].textContent = n[q]; });
    for (i = 0; i < ROWS; i++) for (j = 0; j < 13; j++) V.rows[i][j].setAttribute('d', D[i][j] || 'M0 0');
    V.shade.setAttribute('d', shade); V.roof.setAttribute('d', roof || 'M0 0');
    // the newest meetings: a line where the bug passed on, a green ring where a vaccinated person stopped it
    var link = '', burst = '', stop = '';
    s.ev.forEach(function (e) {
      var age = (s.k + f - e.k) / 12, q = 11 + age * 5, o = 'M' + f1(xs[e.j] - q) + ' ' + f1(ys[e.j] - 2) + 'a' + f1(q) + ' ' + f1(q) + ' 0 1 0 ' + f1(2 * q) + ' 0a' + f1(q) + ' ' + f1(q) + ' 0 1 0 ' + f1(-2 * q) + ' 0z';
      if (e.i < 0) stop += o; else { burst += o; link += 'M' + f1(xs[e.i]) + ' ' + f1(ys[e.i]) + 'L' + f1(xs[e.j]) + ' ' + f1(ys[e.j]); }
    });
    if (!s.active) link = burst = stop = '';
    V.link.setAttribute('d', link || 'M0 0'); V.ring.setAttribute('d', burst || 'M0 0'); V.stop.setAttribute('d', stop || 'M0 0');
  }

  root.LLLab.register('outbreak', {
    title: 'Stopping an outbreak',
    mode: 'timed', maxTime: 95, recordOnDone: true, sound: true, vary: true, timeUnit: 'Day', share: ['van'],
    emptyText: 'Press Start. The result appears here when the outbreak is over.',
    say: function (s, p, o) { var m = message(s, p, o.rows); if (view && view.tip.textContent !== m) view.tip.textContent = m; return m + '.'; },
    controls: [
      { id: 'spread', label: 'How contagious is the hiccup bug?', type: 'select', value: 'mid', options: [{ v: 'low', label: 'Low: 1 in 10 meetings' }, { v: 'mid', label: 'Medium: 1 in 6' }, { v: 'high', label: 'High: 1 in 4' }] },
      { id: 'mix', label: 'How much do people meet?', type: 'select', value: 'usual', options: [{ v: 'usual', label: 'As usual' }, { v: 'fewer', label: 'Fewer: 3 in 10 stay at home each day' }] }
    ],
    init: function (p, r) { seen = 0; for (var i = 0; i < 4; i++) r(); return town(p.share || 0, r); },
    step: function (s, dt, p) {
      s.acc += dt;
      while (s.acc >= H && s.active) { s.acc -= H; tick(s, P[p.spread], p.mix === 'fewer'); }
      if (!s.active) { s.acc = 0; s.px.set(s.x); s.py.set(s.y); if (!s.saved) { s.saved = 1; s.prev = last; last = { h: s.hist, peak: s.peak }; } }
      return s;
    },
    done: over,
    drag: function (s, p) {
      var v = p.share || 0;
      return [{ id: 'van', x: VAN0 + v * VANW, y: VANY - 2, size: 66, rearm: true, label: 'Clinic van: share of people vaccinated', value: v, min: 0, max: 90, step: 10, text: v + '% vaccinated', off: s.k > 0 && !over(s), toValue: function (x) { return (x - VAN0) / VANW; } }];
    },
    set: function (s, id, v, p) {
      p.share = v;
      return s.k ? s : vaccinate(s, v);   // after a run, the engine sets up a new town with the new share
    },
    readings: function (s, p) {
      var day = s.k * H, d5 = over(s) ? Math.floor(day + 1e-6) : Math.floor(day / 5) * 5;
      if (!over(s) && s.d5 !== d5) { s.d5 = d5; s.said = s.k ? 'Day ' + d5 + ': ' + s.ill + ' townspeople are ill, ' + s.total + ' have caught it so far.' : 'One person in town has the hiccup bug.'; }
      return { share: p.share || 0, spread: NAMES[p.spread], mix: p.mix, total: s.total, un: unvacPc(s, p.share || 0), peak: s.peak,
        sr: over(s) ? 'The outbreak ended on day ' + d5 + '. ' + s.total + ' of 200 townspeople fell ill. At most ' + s.peak + ' were ill on one day.' : s.said };
    },
    readoutText: function (r) { return (r.share) + '% of people are vaccinated. ' + r.sr; },
    columns: [{ key: 'share', label: 'Vaccinated (%)', dp: 0, color: '#0F766E' }, { key: 'spread', label: 'Bug' }, { key: 'mix', label: 'Meetings' }, { key: 'total', label: 'Fell ill, of 200', dp: 0, color: '#D9480F' }, { key: 'un', label: 'No vaccine: ill (%)', dp: 0, color: '#1F6FB2' }, { key: 'peak', label: 'Most ill on one day', dp: 0, color: '#B91C1C' }],
    tiles: ['share', 'total', 'un', 'peak'],
    graph: { x: 'share', y: 'total', xLabel: 'Vaccinated people (%)', yLabel: 'People who fell ill (of 200)', groupBySeries: true, join: false, live: false, xMax: function () { return 100; }, yMax: function () { return 200; },
      series: function (p) { return { low: 'Low', mid: 'Medium', high: 'High' }[p.spread] + (p.mix === 'fewer' ? ', fewer meetings' : ', usual meetings'); } },
    challenges: [
      { text: 'Medium bug, 0% vaccinated: first record a run with 40 or more ill on one day. Then bring that number below 40, still without vaccine.', hint: 'Which other control changes how often an ill person meets somebody?',
        done: 'Fewer meetings mean fewer chances to pass the bug on, so the curve is lower and flatter.', test: TESTS[0] },
      { text: 'Medium bug, usual meetings: find the smallest vaccinated share where five runs all stay below 20 people ill. Show that 10% less is not enough: one run there must reach 20 or more.', hint: 'Use Speed. One run of 20 or more rules a share out, so move the van up. If all five stay below 20, test 10% less.',
        done: 'Most chains broke before they could grow. This is herd protection, also called herd immunity. Other groups may be one step away: chance plays a part.', test: TESTS[1] },
      { text: 'High bug, and there is vaccine for 70% of the town. Show with the mean of three or more runs that 70% is not enough (10% or more). Then protect the others without more vaccine.', hint: 'If every run ends early by chance, do more runs. Then: what else makes a chain of illness shorter?',
        done: 'A more contagious bug needs more protection. Vaccination and fewer meetings multiply: each cuts what the other leaves.', test: TESTS[2] }
    ],
    notes: 'Model: the hiccup bug is invented, always mild, and everybody is well again after 5 days. An ill person has about 15 close meetings in those 5 days, so with no protection one person passes it to about 1.5 (low), 2.5 (medium) or 3.75 (high) others on average: this number is called R0. The vaccine protects 9 in 10 of the people who get it. In this lab, a protected person never passes the bug on, and everybody mixes. Some real vaccines stop illness better than they stop passing it on, and unprotected people often live near each other. Then the rule 1 − 1/R0 is only a guide. Real clinics also vaccinate during an outbreak: here the van waits, so that each run is a fair test. Left out: the time before a person becomes infectious, different ages, and protection that fades. Use this lab to learn how outbreaks work, not for health advice.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      ctx = ctx || {};
      if (!view || view.g !== g || !view.van.parentNode) view = build(g);
      var ring = g.lastChild; if (ring && /lab-lens/.test(ring.getAttribute('class') || '')) g.removeChild(ring);
      var V = view, c = ctx.clock || 0, share = p.share || 0, f = s.acc / H, x;
      if (!c || V.s !== s || V.sh !== share || V.act !== s.active || c - V.t > (ctx.running ? 0.028 : 0.12)) { V.s = s; V.sh = share; V.act = s.active; V.t = c; crowd(V, s, ctx, c, f); }
      if (s.total > seen) { if (ctx.blip) ctx.blip(520 + (s.total % 5) * 60, 0.07, 0.05); seen = s.total; }
      // van, scale, clock, sky and pond
      x = VAN0 + share * VANW; V.van.setAttribute('transform', 'translate(' + f1(x) + ' ' + (VANY - 4) + ')'); V.fill.setAttribute('x2', f1(x));
      V.tip.setAttribute('text-anchor', share > 45 ? 'end' : 'start'); V.tip.setAttribute('x', f1(x + (share > 45 ? -52 : 52)));
      V.day.textContent = 'Day ' + (Math.floor(s.k * H + 1e-6));
      var a = (s.k + f) * H * 6.2832; V.hand.setAttribute('d', 'M320 36L' + f1(320 + Math.sin(a) * 6) + ' ' + f1(36 - Math.cos(a) * 6) + 'M320 36L' + f1(320 + Math.sin(a / 12) * 4) + ' ' + f1(36 - Math.cos(a / 12) * 4));
      var cl = ''; [[150, 16, 5], [400, 24, 7]].forEach(function (q) { var cx = (q[0] + c * q[2]) % 720 - 50; cl += 'M' + f1(cx) + ' ' + q[1] + 'a8 8 0 0 1 14 -5a11 11 0 0 1 20 3a6.5 6.5 0 0 1 2 12h-34a6 6 0 0 1 -2 -10z'; }); V.cloud.setAttribute('d', cl);
      var rp = '', dk = '', bk = ''; [0, 1].forEach(function (q) {
        var u = c * 0.25 + q * 2.6, dx = POND.x + Math.cos(u) * 15, dy = POND.y + Math.sin(u) * 11, t = Math.sin(u) > 0 ? -1 : 1, w = 4 + (c * 0.6 + q * 0.5) % 1 * 11;
        rp += 'M' + f1(dx - w) + ' ' + f1(dy + 3) + 'a' + f1(w) + ' ' + f1(w * 0.4) + ' 0 1 0 ' + f1(2 * w) + ' 0a' + f1(w) + ' ' + f1(w * 0.4) + ' 0 1 0 ' + f1(-2 * w) + ' 0z';
        dk += 'M' + f1(dx - 7 * t) + ' ' + f1(dy - 2) + 'q' + 7 * t + ' 9 ' + 13 * t + ' 0l' + -2 * t + ' -2a3.4 3.4 0 1 0 ' + -5 * t + ' 0q' + -3 * t + ' 3 ' + -6 * t + ' 2z'; bk += 'M' + f1(dx + 7 * t) + ' ' + f1(dy - 7.4) + 'l' + 4.4 * t + ' 1.6l' + -4.4 * t + ' 1.4z';
      }); V.ripple.setAttribute('d', rp); V.duck.setAttribute('d', dk); V.beak.setAttribute('d', bk);
    },

    particles: {
      focus: function (s) { var i = s.newest, f = s.acc / H; return s.active ? { x: s.px[i] + (s.x[i] - s.px[i]) * f, y: s.py[i] + (s.y[i] - s.py[i]) * f - 3, r: 19 } : null; },
      title: 'Follow the bug',
      aria: 'Top: a curve of how many townspeople are ill on each day. Bottom: the chain of people that the bug travelled through to reach the newest case',
      legend: [{ color: COL.ill, label: 'Ill now' }, { color: COL.had, label: 'Well again' }, { color: '#94a3b8', label: 'The run before' }, { color: COL.vac, label: 'Green ring: the vaccine stopped the bug' }],
      init: function () { return { t: 0 }; },
      frame: function (Q, s, p, dt, w, h, g, cs) {
        Q.t += dt;
        var css = function (n, d) { return (cs && cs.getPropertyValue(n).trim()) || d; }, ink = css('--lab-ink', '#223'), mut = css('--lab-muted', '#667'), card = css('--lab-card', '#fff'), line = css('--lab-line', '#ccd');
        var hist = s.hist, prev = s.saved ? s.prev : last, day = s.k * H, L = 34, R = w - 14, T = 30, B = 154, i;
        var xm = Math.max(30, Math.ceil(Math.max(day, prev ? (prev.h.length - 1) / 5 : 0) / 10) * 10), ym = Math.max(40, Math.ceil(Math.max(s.peak, prev ? prev.peak : 0) * 1.08 / 20) * 20);
        var X = function (d) { return L + d / xm * (R - L); }, Y = function (v) { return B - v / ym * (B - T); };
        g.font = 'bold 13px sans-serif'; g.fillStyle = ink; g.textAlign = 'left'; g.fillText('Townspeople ill on each day', 12, 18);
        g.strokeStyle = line; g.lineWidth = 1; g.font = '12px sans-serif'; g.fillStyle = mut;
        for (i = 0; i <= 2; i++) { var v = ym / 2 * i; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(v, L - 5, Y(v) + 4); }
        g.textAlign = 'center'; for (i = 0; i <= xm; i += xm > 60 ? 20 : 10) g.fillText(i, X(i), B + 15);
        g.textAlign = 'right'; g.fillText('day', R, B - 5);
        function curve(a) { g.beginPath(); a.forEach(function (v, q) { var x = X(q / 5), y = Y(v); if (q) g.lineTo(x, y); else g.moveTo(x, y); }); }
        if (prev) { curve(prev.h); g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]); }
        if (hist.length > 1) {
          var ex = X((hist.length - 1) / 5), gr = g.createLinearGradient(0, T, 0, B); gr.addColorStop(0, 'rgba(217,72,15,.55)'); gr.addColorStop(1, 'rgba(217,72,15,.08)');
          curve(hist); g.lineTo(ex, B); g.lineTo(L, B); g.closePath(); g.fillStyle = gr; g.fill();
          curve(hist); g.strokeStyle = COL.ill; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
          var pk = hist.indexOf(s.peak);
          if (pk > 0 && s.peak > 2) {
            g.fillStyle = ink; g.font = 'bold 13px sans-serif'; var px = X(pk / 5); g.textAlign = px > w * 0.6 ? 'right' : 'left';
            g.fillText('most: ' + s.peak, px + (px > w * 0.6 ? -8 : 8), Math.max(T + 4, Y(s.peak) - 2)); g.beginPath(); g.arc(px, Y(s.peak), 3.5, 0, 6.3); g.fill();
          }
          if (s.active) { g.beginPath(); g.arc(ex, Y(hist[hist.length - 1]), 5 + Math.sin(Q.t * 5), 0, 6.3); g.fillStyle = COL.ill; g.fill(); g.strokeStyle = card; g.lineWidth = 2; g.stroke(); }
        }
        // the chain that reached the newest case
        var c = chain(s), cut = Math.max(0, c.length - 5), show = cut ? [c[0], null].concat(c.slice(-3)) : c, top = 186, cy = 246, step = show.length > 1 ? (w - 80) / (show.length - 1) : 0, x0 = show.length > 1 ? 40 : w / 2;
        if (show.length > 1 && show.length < 4) { step = 92; x0 = w / 2 - step * (show.length - 1) / 2; }
        g.fillStyle = card; g.strokeStyle = line; g.lineWidth = 1; K.rr(g, 8, top, w - 16, h - top - 8, 10); g.fill(); g.stroke();
        g.fillStyle = ink; g.font = 'bold 13px sans-serif'; g.textAlign = 'left'; g.fillText(c.length > 1 ? 'How the bug reached the newest case' : 'The first case', 18, top + 20);
        show.forEach(function (who, q) {
          var x = x0 + q * step;
          if (q) {
            var a = x - step + 17, b = x - 17, m = (Q.t * 0.8) % 1;
            g.strokeStyle = mut; g.lineWidth = 2; g.beginPath(); g.moveTo(a, cy); g.lineTo(b - 2, cy); g.stroke(); g.beginPath(); g.moveTo(b, cy); g.lineTo(b - 7, cy - 4.5); g.lineTo(b - 7, cy + 4.5); g.fillStyle = mut; g.fill();
            g.beginPath(); g.arc(a + (b - a - 7) * m, cy, 3.4, 0, 6.3); g.fillStyle = COL.ill; g.fill();
          }
          g.textAlign = 'center';
          if (who === null) { g.fillStyle = ink; g.font = 'bold 15px sans-serif'; g.fillText('+' + (c.length - 4), x, cy + 1); g.font = '12px sans-serif'; g.fillStyle = mut; g.fillText('more', x, cy + 14); return; }
          var kd = kind(s, who), big = who === s.newest && s.active ? 1.25 + 0.08 * Math.sin(Q.t * 4) : 1.25, pt = function (d, col, st) { var z = new Path2D(d); if (col) { g.fillStyle = col; g.fill(z); } if (st) { g.strokeStyle = st; g.lineWidth = 1.3; g.stroke(z); } };
          g.save(); g.translate(x, cy); g.scale(big, big); pt(BODY[kd](0, 0), COL[kd], '#fff'); pt(head(0, 0), SKIN[(who * 7) % 4], 'rgba(59,36,21,.5)');
          pt(hair(0, 0, who), HAIR[(who * 5 + (who >> 3)) % 4]); if (who === N) pt(scarf(0, 0), '#f2b632', '#8a5a12');
          g.restore();
          g.fillStyle = ink; g.font = '12px sans-serif'; g.fillText(who === N ? 'first case' : 'day ' + Math.floor(s.at[who]), x, cy + 30);
        });
        if (!s.k) return 'One person in town has the hiccup bug. Press Start and follow it from person to person.';
        var Re = reach(p);
        if (!s.active) return s.total >= 12 ? 'Nobody is ill now, so the outbreak is over. The chain shows how the bug reached the last person who caught it.'
          : Re > 1.5 ? 'The bug died out early, by chance. Repeat the run to see what usually happens.'
            : Re > 1 ? 'The bug died out early. With these settings that happens often, but not always, so repeat the run.'
              : 'Each ill person passed the bug to fewer than one other on average, so the outbreak could not last.';
        if (!s.total) return 'Only the first case is ill so far. Each close meeting is a chance for the bug to move on.';
        if (s.ill < 5) return 'Only a few people are ill. Chance decides if the chain goes on.';
        var ago = hist[Math.max(0, hist.length - 11)], nowI = hist[hist.length - 1];
        return (nowI > ago + 1 ? 'The curve climbs: each ill person passes the bug to more than one other on average.' : nowI < ago - 1 ? 'The curve falls: each ill person now passes the bug to fewer than one other on average, so chains stop.'
          : 'The number of ill people is steady for now: each one passes the bug to about one other.') + ' The first case passed it to ' + people(s.first) + '.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
