/* Lab: Radioactive decay and half-life.
 * A Geiger-Müller (GM) tube counts the radiation from a short-lived source in intervals of 10 s.
 *   mean count rate (per s) = B + R(source, amount) x g(d) / g(5 cm) x 2^(-t / T)
 *   g(d) = (1 - d / sqrt(d^2 + a^2)) / 2   the share of the radiation from a small source that meets a round window of radius a = 1.0 cm
 *   at distance d (solid angle). Air takes out very little of these fast beta particles and gamma rays over 12 cm, so it is left out.
 * Decay is random. Each count comes from a Poisson process: the gaps between counts are random (exponential), so a count of N scatters by about √N.
 * Half-lives T: US National Nuclear Data Center, ENSDF files (the value is in the name of each data set, nndc.bnl.gov/ensnds):
 *   Pa-234m 1.159 min (234/U beta decay) = 69.54 s, beta, becomes U-234      Ba-137m 2.552 min (137/Ba IT decay) = 153.12 s, gamma, becomes stable Ba-137
 *   V-52 3.743 min (52/Cr beta decay) = 224.58 s, beta, becomes stable Cr-52 (the mystery sample)
 *   Other names on the list: Ag-110 24.56 s (110/Cd), Ag-108 2.382 min (108/Cd), I-128 24.99 min (128/Xe).
 * Chosen for this lab, not constants of nature: B = 0.40 counts per s (24 a minute, a usual size for a small tube) and the starting rates R.
 * Left out: the dead time of the tube (near 1 in 10 000 s, so under 2% at the highest rate here) and, for Ba-137m, the 1 decay in 10 that sends out an electron.
 */
(function (root) {
  'use strict';
  var BG = 0.4, EVERY = 10, A_WIN = 1.0, D0 = 5, DMIN = 3, DMAX = 12, SIZE = { small: 0.5, large: 1 };
  var ISO = {
    none: { short: 'None', T: null, R: 0, run: 120 },
    pa: { short: 'Pa‑234m', T: 1.159 * 60, R: 62, run: 360, kind: 'beta', name: 'protactinium-234m', to: 'uranium-234' },
    ba: { short: 'Ba‑137m', T: 2.552 * 60, R: 42, run: 600, kind: 'gamma', name: 'barium-137m', to: 'barium-137, which is stable' },
    x: { short: 'Mystery', T: 3.743 * 60, R: 46, run: 600, kind: 'beta', name: 'mystery' }
  };
  var LIST = { ag110: 24.56, ag108: 2.382 * 60, v52: 3.743 * 60, i128: 24.99 * 60 };   // s
  function geom(d) { return (1 - d / Math.sqrt(d * d + A_WIN * A_WIN)) / 2; }
  function rate0(src, size, d) { return ISO[src].R * SIZE[size] * geom(d) / geom(D0); }   // counts per s at t = 0, without background
  function left(src, t) { return ISO[src].T ? Math.pow(2, -t / ISO[src].T) : 0; }
  // mean number of counts between t1 and t2, background included
  function mean(src, size, d, t1, t2) {
    var T = ISO[src].T, m = BG * (t2 - t1);
    return T ? m + rate0(src, size, d) * T / Math.LN2 * (left(src, t1) - left(src, t2)) : m;
  }
  function gap(r) { return -Math.log(r() + 0.000005); }
  function make(r) { return { t: 0, r: r, need: gap(r), acc: 0, cur: 0, n: 0, total: 0, pts: [], a: null, b: null, saved: [] }; }
  // the same counts come out for any size of time step
  function advance(s, dt, src, size, d) {
    while (dt > 1e-12) {
      var end = (s.n + 1) * EVERY, h = Math.min(dt, end - s.t);
      if (h > 0) { s.acc += mean(src, size, d, s.t, s.t + h); s.t += h; dt -= h; } else dt = Math.max(0, dt - 1e-9);
      while (s.acc >= s.need) { s.acc -= s.need; s.cur++; s.total++; s.need = gap(s.r); }
      if (s.t >= end - 1e-6) { s.t = Math.max(s.t, end); s.n++; s.pts.push({ t: end, c: s.cur, d: d }); s.cur = 0; }
    }
    return s;
  }
  // the smooth curve: a straight line fitted to the points near x (weights fall to 0 at a distance w). It does not know any half-life.
  function smooth(pts, bg, x, w) {
    var a = 0, b = 0, c = 0, e = 0, f = 0;
    pts.forEach(function (p) { var u = (p.t - x) / w, k = 1 - u * u, y = p.c - bg; if (k <= 0) return; u = p.t - x; a += k; b += k * u; c += k * u * u; e += k * y; f += k * u * y; });
    var q = a * c - b * b; return q > 1e-9 ? (e * c - f * b) / q : a ? e / a : 0;
  }
  function width(src) { return ISO[src].run / 10; }
  // is marker B at half of marker A? (within 5 parts in 100 of A)
  function halved(m) { return m.v1 > 0 && Math.abs(m.v2 / m.v1 - 0.5) <= 0.05; }
  // a half-life: the curve fell to half, and the gap is within 25% of the true value (random counts bend the curve)
  function good(src, m) { return halved(m) && Math.abs((m.t2 - m.t1) / ISO[src].T - 1) <= 0.25; }
  function avg(c) { return c.reduce(function (x, y) { return x + y; }, 0) / c.length; }
  function atMean(c, bg) { return typeof bg === 'number' && c.length >= 12 && Math.abs(bg - avg(c)) <= 0.6; }
  function backgroundOK(rows, bg) {
    var last = null, c = [];
    rows.forEach(function (q) { if (q.vals.src === 'none' && typeof q.vals.c === 'number') { if (q.trial !== last) { last = q.trial; c = []; } c.push(q.vals.c); } });
    return atMean(c, bg);
  }
  function twoStarts(src, saved) { var g = saved.filter(function (m) { return good(src, m); }); return g.some(function (m) { return g.some(function (n) { return n.t1 - m.t1 >= 40; }); }); }
  // what a saved pair tells the student next
  function reply(src, saved, m) {
    if (!halved(m)) return 'Not saved: B is not at half of A yet. Pull B and try again';
    if (!good(src, m)) return 'Few counts make a rough curve. Move the tube closer, run again';
    if (src === 'x') return 'Saved. Compare it with the list, then choose the name below';
    return twoStarts(src, saved) ? 'Saved. Compare your half-lives. Then change one thing and run again' : saved.length > 1 ? 'Saved. Move A at least 40 s away from your first start' : 'Saved. Now move A at least 40 s later, and find half again';
  }
  var MODEL = { BG: BG, EVERY: EVERY, ISO: ISO, LIST: LIST, D0: D0, DMIN: DMIN, DMAX: DMAX, geom: geom, rate0: rate0, left: left, mean: mean, make: make, advance: advance, smooth: smooth, width: width, good: good, halved: halved, atMean: atMean, reply: reply, backgroundOK: backgroundOK, twoStarts: twoStarts };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('hlf');
  K.css('.$-tape{opacity:.95}html.dark .$-tape{opacity:.7}.$-rule{fill:#f4dca6}.$-rt{stroke:#4a2f14}.$-rn{fill:#4a2f14}html.dark .$-rule{fill:#a98a55}html.dark .$-rt{stroke:#1c1108}html.dark .$-rn{fill:#1c1108}.$-wire{stroke:#1f2937}html.dark .$-wire{stroke:#71829a}');
  var CA = '#FDBA74', CB = '#7DD3FC', ORANGE = '#C2410C', BLUE = '#1F6FB2';
  var SX = 196, AY = 262, CM = 17;                       // front of the source, axis of the tube, units per cm
  var L = 270, R = 608, T = 52, B = 146;                 // the plot on the screen
  var mem = { d: D0, bg: null, log: [] };                // the tube, the background line and the saved half-lives stay when a new run begins
  var view = { total: 0, click: -1, lamp: -9 };
  function wx(d) { return SX + d * CM; }
  function up(v) { var m = Math.pow(10, Math.floor(Math.log10(v))), n = v / m; return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].filter(function (k) { return n <= k + 1e-9; })[0] * m; }
  function ready(s, p) { return p.src !== 'none' && mem.bg != null && s.pts.length >= 6; }
  function over(s, p) { return s.t >= ISO[p.src].run - 1e-6; }
  function counts(s) { return s.pts.map(function (q) { return q.c; }); }
  // what to do now: the same words on the bench and, on a phone, under the picture
  function words(s, p, running) {
    var b = mem.bg, end = over(s, p), stop = 'Paused. Press Start to go on, or Reset to begin again';
    if (p.src === 'none') {
      if (b == null) return end ? '2. Pull the yellow line to the mean of the 12 bars' : running ? '1. Counting the background. Wait for 12 counts' : s.t ? stop : '1. Press Start and count with no source for 2 minutes';
      if (end && !atMean(counts(s), b)) return '2. Is the line at the mean? Add the 12 counts, divide by 12';
      return running ? 'Counting the background again' : s.t && !end ? stop : '3. Choose a source below, then press Start';
    }
    if (b == null) return s.t ? 'This run is not corrected. Choose No source and measure first' : 'Measure the background first: choose No source';
    if (!s.t) return '3. Pull the tube to a distance, then press Start';
    if (!end) return running ? 'Counting. Keep the tube still until the run ends' : stop;
    return s.msg || (s.b == null ? '4. Pull A to a count. Pull B to half of that count' : '4. Is B at half of A? Then press Save A to B');
  }
  function lastT(s) { return s.pts.length * EVERY; }
  function mark(s, p) {
    var a = s.a == null ? EVERY : s.a, b = s.b == null ? lastT(s) : s.b, w = width(p.src);
    return { a: a, b: b, va: smooth(s.pts, mem.bg, a, w), vb: smooth(s.pts, mem.bg, b, w) };
  }
  function scale(s, p) {
    var none = p.src === 'none', run = ISO[p.src].run, top = none ? 12 : mean(p.src, p.size, mem.d, 0, EVERY);
    s.pts.forEach(function (q) { top = Math.max(top, q.c); });
    top = none ? Math.max(12, top) : up(top * 1.04);
    return { top: top, X: function (t) { return L + t / run * (R - L); }, Y: function (v) { return B - Math.max(0, Math.min(1, v / top)) * (B - T); }, t: function (x) { return (x - L) / (R - L) * run; }, v: function (y) { return (B - y) / (B - T) * top; }, run: run };
  }

  function trefoil(g, x, y, r, tri) {
    if (tri) S('path', { d: 'M' + x + ' ' + (y - r * 2.5) + 'L' + (x + r * 2.3) + ' ' + (y + r * 1.45) + 'H' + (x - r * 2.3) + 'z', fill: '#FACC15', stroke: '#1c1917', 'stroke-width': r * 0.28, 'stroke-linejoin': 'round' }, g);
    for (var i = 0; i < 3; i++) {
      var a = (-150 + i * 120) * Math.PI / 180, a0 = a - Math.PI / 6, a1 = a + Math.PI / 6, q = r * 0.34;
      S('path', { d: 'M' + (x + q * Math.cos(a0)) + ' ' + (y + q * Math.sin(a0)) + 'L' + (x + r * Math.cos(a0)) + ' ' + (y + r * Math.sin(a0)) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r * Math.cos(a1)) + ' ' + (y + r * Math.sin(a1)) + 'L' + (x + q * Math.cos(a1)) + ' ' + (y + q * Math.sin(a1)) + 'A' + q + ' ' + q + ' 0 0 0 ' + (x + q * Math.cos(a0)) + ' ' + (y + q * Math.sin(a0)) + 'z', fill: '#1c1917' }, g);
    }
    S('circle', { cx: x, cy: y, r: r * 0.2, fill: '#1c1917' }, g);
  }

  function leadBox(g, d) {
    K.grad(d, 'hlf-oak', [[0, '#c48a52'], [1, '#8a5527']], { v: 1 });
    K.grad(d, 'hlf-lead', [[0, '#8b95a3'], [0.5, '#b9c1cb'], [1, '#5f6875']]);
    K.shadow(g, 72, 361, 72, 7);
    // tongs wait on the lid
    S('path', { d: 'M22 262L128 251M22 255L128 264', stroke: 'url(#ll-steel)', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    [[17, 264], [17, 253]].forEach(function (c) { S('circle', { cx: c[0], cy: c[1], r: 5.5, fill: 'none', stroke: '#5b6673', 'stroke-width': 3.5 }, g); });
    S('path', { d: 'M126 249l14 3M126 266l14 -3', stroke: '#C2410C', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    S('rect', { x: 12, y: 270, width: 120, height: 15, rx: 4, fill: 'url(#hlf-oak)', stroke: '#5f3a18', 'stroke-width': 1, filter: 'url(#ll-shadow)' }, g);
    S('rect', { x: 18, y: 285, width: 108, height: 6, fill: 'url(#hlf-lead)' }, g);
    S('rect', { x: 14, y: 291, width: 116, height: 69, rx: 3, fill: 'url(#hlf-oak)', stroke: '#5f3a18', 'stroke-width': 1 }, g);
    S('path', { d: 'M18 310h108M18 334h108', stroke: '#5f3a18', 'stroke-opacity': 0.28, 'stroke-width': 1.5 }, g);
    S('rect', { x: 64, y: 281, width: 16, height: 15, rx: 2, fill: 'url(#ll-metal)', stroke: '#475569', 'stroke-width': 0.8 }, g);
    trefoil(g, 72, 322, 10, true);
    K.txt(g, 72, 354, 'lead-lined box', null, 'font-size:13px;font-weight:800;fill:#fff');
  }

  function source(g, d, p) {
    var cx = 178;
    // the holder stands at 0 on the ruler
    S('path', { d: 'M' + (cx - 22) + ' 340l5 -18h34l5 18z', fill: 'url(#ll-steel)' }, g);
    S('rect', { x: cx - 4, y: 302, width: 8, height: 24, fill: 'url(#ll-steel)' }, g);
    S('rect', { x: cx - 22, y: 297, width: 44, height: 8, rx: 3, fill: 'url(#ll-metal)', stroke: '#64748b', 'stroke-width': 0.8 }, g);
    if (p.src === 'none') {
      S('rect', { x: cx - 18, y: 234, width: 36, height: 62, rx: 7, fill: 'none', class: 'hlf-str', 'stroke-width': 1.6, 'stroke-dasharray': '5 5', 'stroke-opacity': 0.6 }, g);
      return;
    }
    var big = p.size === 'large';
    if (p.src === 'x') {
      K.grad(d, 'hlf-foil', [[0, '#f1f5f9'], [0.35, '#94a3b8'], [0.6, '#dbe3ec'], [1, '#64748b']], { y2: 1 });
      S('rect', { x: cx - 3, y: 276, width: 20, height: 22, rx: 3, fill: '#334155' }, g);
      S('rect', { x: cx + 9, y: big ? 232 : 244, width: 9, height: big ? 60 : 36, rx: 2, fill: 'url(#hlf-foil)', stroke: '#475569', 'stroke-width': 1, filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: cx - 9, cy: 256, r: 13, fill: '#6B21A8' }, g); K.txt(g, cx - 9, 262, '?', null, 'font-size:18px;font-weight:800;fill:#fff');
      return;
    }
    var pa = p.src === 'pa', x0 = cx - 17, top = big ? 240 : 250;
    K.grad(d, 'hlf-l1', pa ? [[0, '#fcd34d'], [1, '#f59e0b']] : [[0, '#c7e9fb'], [1, '#7cc4ec']], { v: 1 });
    S('rect', { x: cx - 10, y: 224, width: 20, height: 9, rx: 3, fill: pa ? '#1e293b' : '#0E7490' }, g);
    S('rect', { x: x0 + 1.5, y: top, width: 31, height: 295 - top, rx: 4, fill: 'url(#hlf-l1)' }, g);
    if (pa) { S('rect', { x: x0 + 1.5, y: 274, width: 31, height: 21, rx: 4, fill: '#d9f0e4' }, g); S('path', { d: 'M' + (x0 + 2) + ' 274q15 4 30 0', fill: 'none', stroke: '#92400e', 'stroke-width': 1.4 }, g); }
    S('path', { d: 'M' + (cx - 8) + ' 232v3q-9 1 -9 9v47q0 6 6 6h22q6 0 6 -6v-47q0 -8 -9 -9v-3z', fill: 'url(#ll-glass)', class: 'glass' }, g);
    S('path', { d: 'M' + (x0 + 6) + ' 245v42', stroke: '#fff', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
  }

  function tube(g, d, x) {
    K.grad(d, 'hlf-tube', [[0, '#4b5563'], [0.28, '#e5eaf0'], [0.55, '#9aa6b2'], [1, '#374151']], { v: 1 });
    K.shadow(g, x + 46, 341, 46, 5, 0.8);
    S('path', { d: 'M' + (x + 20) + ' 340l6 -16h40l6 16z', fill: '#26323f' }, g);
    S('rect', { x: x + 41, y: 276, width: 10, height: 52, fill: 'url(#ll-steel)' }, g);
    S('circle', { cx: x + 46, cy: 318, r: 9, fill: ORANGE, stroke: '#7c2d12', 'stroke-width': 1.5 }, g);
    S('path', { d: 'M' + (x + 42) + ' 314v8M' + (x + 46) + ' 314v8M' + (x + 50) + ' 314v8', stroke: '#fff', 'stroke-opacity': 0.65, 'stroke-width': 1.5 }, g);
    S('path', { d: 'M' + (x + 84) + ' ' + AY + 'C' + (x + 118) + ' ' + AY + ' ' + (x + 104) + ' 226 ' + (x + 132) + ' 226S' + 545 + ' 216 548 256', fill: 'none', class: 'hlf-wire', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, g);
    S('rect', { x: x + 74, y: AY - 8, width: 14, height: 16, rx: 3, fill: '#1f2937' }, g);
    S('rect', { x: x, y: AY - 17, width: 76, height: 34, rx: 5, fill: 'url(#hlf-tube)', stroke: '#1f2937', 'stroke-width': 1, filter: 'url(#ll-shadow)' }, g);
    S('rect', { x: x - 2, y: AY - 19, width: 9, height: 38, rx: 3, fill: '#1f2937' }, g);
    S('rect', { x: x - 3.5, y: AY - 13, width: 3, height: 26, rx: 1.5, fill: '#fde68a', stroke: '#a16207', 'stroke-width': 0.6 }, g);   // thin window
    K.txt(g, x + 42, AY + 5, 'GM tube', null, 'font-size:13px;font-weight:800;fill:#0f172a');
  }

  function screen(g, d, s, p) {
    var q = scale(s, p), none = p.src === 'none', i, v, step = none ? 2 : q.top / 4, t0 = 'font-size:13px;font-weight:700;fill:#b6c6da', h = 'font-size:14px;font-weight:800;fill:#eef4fb';
    K.grad(d, 'hlf-case', [[0, '#3b4a5e'], [1, '#141d2b']], { v: 1 });
    K.grad(d, 'hlf-lcd', [[0, '#12263f'], [1, '#0a1728']], { v: 1 });
    S('path', { d: 'M392 0h14v14h-14zM440 0h14v14h-14z', fill: 'url(#ll-steel)' }, g);
    S('rect', { x: 216, y: 8, width: 416, height: 194, rx: 14, fill: 'url(#hlf-case)', filter: 'url(#ll-shadow)' }, g);
    S('rect', { x: 225, y: 17, width: 398, height: 176, rx: 7, fill: 'url(#hlf-lcd)', stroke: '#000', 'stroke-opacity': 0.5 }, g);
    for (v = 0; v <= q.top + 1e-6; v += step) {
      S('line', { x1: L, x2: R, y1: q.Y(v), y2: q.Y(v), stroke: '#9db7d6', 'stroke-opacity': v ? 0.18 : 0.75, 'stroke-width': 1 }, g);
      if (!none || v % 4 === 0) K.txt(g, L - 7, q.Y(v) + 4, String(+v.toFixed(1)), null, t0, 'end');
    }
    for (i = 0; i <= q.run; i += none ? 20 : 60) { S('line', { x1: q.X(i), x2: q.X(i), y1: B, y2: B + 4, stroke: '#9db7d6', 'stroke-width': 1 }, g); if (none || q.run < 400 || i % 120 === 0) K.txt(g, q.X(i), B + 16, i + (i >= q.run ? ' s' : ''), null, t0); }
    K.txt(g, 236, 36, none ? 'Background: counts in each 10 s' : mem.bg == null ? 'Counts in each 10 s, not corrected' : 'Corrected count in each 10 s', null, h, 'start');
    if (none) {
      s.pts.forEach(function (c) { S('rect', { x: q.X(c.t - EVERY) + 3, y: q.Y(c.c), width: (R - L) / 12 - 6, height: Math.max(1.5, B - q.Y(c.c)), rx: 2, fill: '#5eead4', 'fill-opacity': 0.85 }, g); });
      if (mem.bg != null || over(s, p)) {
        var y = q.Y(mem.bg || 0);
        S('line', { x1: L, x2: R + 2, y1: y, y2: y, stroke: '#FDE047', 'stroke-width': 2.5, 'stroke-dasharray': '8 4' }, g);
        S('path', { d: 'M' + (R - 4) + ' ' + y + 'l9 -9h10v18h-10z', fill: '#FDE047' }, g);
      }
      if (mem.bg != null) K.txt(g, 424, 184, 'Background line: ' + mem.bg.toFixed(1) + ' counts in 10 s', null, 'font-size:14px;font-weight:800;fill:#FDE047');
      return;
    }
    var bg = mem.bg || 0;
    s.pts.forEach(function (c) { S('circle', { cx: q.X(c.t), cy: q.Y(c.c - bg), r: 3, fill: '#5eead4', 'fill-opacity': 0.9 }, g); });
    if (!ready(s, p)) {
      K.txt(g, 424, 184, mem.bg == null ? 'No background yet' : s.n ? 'The smooth curve needs 6 counts' : 'Background: ' + mem.bg.toFixed(1) + ' counts in 10 s', null, 'font-size:14px;font-weight:800;fill:#FDE047');
      return;
    }
    var key = s.pts.length + '|' + bg + '|' + q.top;
    if (s.key !== key) { s.key = key; s.path = ''; for (i = EVERY; i <= lastT(s); i += 5) s.path += (s.path ? 'L' : 'M') + q.X(i).toFixed(1) + ' ' + q.Y(smooth(s.pts, bg, i, width(p.src))).toFixed(1); }
    S('path', { d: s.path, fill: 'none', stroke: '#F9A8D4', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
    var m = mark(s, p);
    [['A', m.a, m.va, CA, 1], ['B', m.b, m.vb, CB, 0]].forEach(function (o) {
      var x = q.X(o[1]), yy = q.Y(o[2]), fy = o[4] ? T - 2 : B - 8;
      S('path', { d: 'M' + L + ' ' + yy + 'H' + x, stroke: o[3], 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g);
      S('path', { d: 'M' + x + ' ' + (T - 6) + 'V' + B, stroke: o[3], 'stroke-width': 2 }, g);
      S('circle', { cx: x, cy: yy, r: 5, fill: '#0a1728', stroke: o[3], 'stroke-width': 2.5 }, g);
      S('rect', { x: x - 10, y: fy - 10, width: 20, height: 20, rx: 6, fill: o[3] }, g);
      K.txt(g, x, fy + 5, o[0], null, 'font-size:14px;font-weight:800;fill:#0f172a');
    });
    K.txt(g, 236, 184, 'A: ' + m.a + ' s, ' + Math.round(m.va), null, 'font-size:14px;font-weight:800;fill:' + CA, 'start');
    K.txt(g, 352, 184, 'B: ' + m.b + ' s, ' + Math.round(m.vb), null, 'font-size:14px;font-weight:800;fill:' + CB, 'start');
    K.txt(g, 612, 184, 'A to B: ' + Math.abs(m.b - m.a) + ' s', null, 'font-size:14px;font-weight:800;fill:#fff', 'end');
  }

  // the saved half-lives wait on the wall, so that runs can be compared
  function notes(g) {
    S('rect', { x: 16, y: 117, width: 188, height: 95, rx: 5, class: 'hlf-card', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
    S('circle', { cx: 110, cy: 119, r: 4.5, fill: ORANGE, stroke: '#7c2d12', 'stroke-width': 1 }, g);
    K.txt(g, 26, 136, 'Our half-lives', 'hlf-ink', 'font-size:14px;font-weight:800', 'start');
    var rows = mem.log.slice(-4);
    rows.forEach(function (o, i) {
      var y = 154 + i * 17;
      K.txt(g, 26, y, ISO[o.src].short + ', ' + o.size + ', ' + o.d + ' cm', 'hlf-mut', 'font-size:13px;font-weight:700', 'start');
      K.txt(g, 195, y, (o.t2 - o.t1) + ' s', 'hlf-ink', 'font-size:13px;font-weight:800', 'end');
    });
    for (var i = rows.length; i < 4; i++) S('path', { d: 'M26 ' + (156 + i * 17) + 'H195', class: 'hlf-str', 'stroke-opacity': 0.25, 'stroke-width': 1 }, g);
  }

  root.LLLab.register('half-life', {
    title: 'Radioactive decay and half-life',
    mode: 'timed', maxTime: 600, autoRecordEvery: EVERY, sound: true, ambient: true, vary: true,
    emptyText: 'Press Start to count the background. Each count appears here.',
    say: function (s, p, o) { return words(s, p, o.running); },
    controls: [
      { id: 'src', label: 'Source', type: 'select', value: 'none', options: [{ v: 'none', label: 'No source' }, { v: 'pa', label: 'Protactinium-234m' }, { v: 'ba', label: 'Barium-137m' }, { v: 'x', label: 'Mystery sample' }] },
      { id: 'size', label: 'Amount of source', type: 'select', value: 'large', options: [{ v: 'small', label: 'Small' }, { v: 'large', label: 'Large' }] },
      { id: 'guess', label: 'Challenge 3: the mystery sample is', type: 'select', value: 'no', live: true, options: [{ v: 'no', label: 'Not sure yet' }, { v: 'ag110', label: 'Silver-110' }, { v: 'ag108', label: 'Silver-108' }, { v: 'v52', label: 'Vanadium-52' }, { v: 'i128', label: 'Iodine-128' }] }
    ],
    actions: [{ id: 'save', label: 'Save A to B' }],
    canAct: function (s, id, p) { return ready(s, p) && mark(s, p).a !== mark(s, p).b; },
    act: function (s, id, p) {
      var m = mark(s, p), f = m.a < m.b;
      if (!ready(s, p) || m.a === m.b) return s;
      var o = { src: p.src, size: p.size, d: s.pts[0].d, t1: f ? m.a : m.b, v1: f ? m.va : m.vb, t2: f ? m.b : m.a, v2: f ? m.vb : m.va };
      if (halved(o)) { s.saved.push(o); mem.log.push(o); }
      s.msg = reply(p.src, s.saved, o);
      return s;
    },
    init: function (p, r) { view.total = 0; return make(r); },
    step: function (s, dt, p) { return advance(s, dt, p.src, p.size, mem.d); },
    done: function (s, p) { return s.t >= ISO[p.src].run - 1e-6; },
    drag: function (s, p) {
      var q = scale(s, p), on = ready(s, p), none = p.src === 'none', m = on ? mark(s, p) : { a: EVERY, b: EVERY, va: 0, vb: 0 }, end = Math.max(EVERY, lastT(s));
      function h(id, x, y, label, v, txt) { return { id: id, x: x, y: y, label: label, value: v, min: EVERY, max: end, step: 5, text: txt, off: !on, toValue: function (px) { return q.t(px); } }; }
      return [
        { id: 'd', x: wx(mem.d) + 46, y: 318, label: 'Distance from the source to the GM tube', value: mem.d, min: DMIN, max: DMAX, step: 0.5, text: mem.d.toFixed(1) + ' cm', rearm: true, off: s.t > 0 && (!over(s, p) || (none && mem.bg == null)), toValue: function (x) { return (x - 46 - SX) / CM; } },
        { id: 'bg', x: R + 8, y: q.Y(mem.bg || 0), label: 'Background line', value: mem.bg || 0, min: 0, max: 12, step: 0.5, text: (mem.bg || 0) + ' counts in 10 s', off: !none || (mem.bg == null && !over(s, p)), toValue: function (x, y) { return q.v(y); } },
        h('a', q.X(m.a), T - 2, 'Marker A on the time axis', m.a, m.a + ' s, curve at ' + Math.round(m.va)),
        h('b', q.X(m.b), B - 8, 'Marker B on the time axis', m.b, m.b + ' s, curve at ' + Math.round(m.vb))
      ];
    },
    set: function (s, id, v) { if (id === 'd' || id === 'bg') mem[id] = v; else { s[id] = v; s.msg = ''; } return s; },
    readings: function (s, p) {
      var l = s.pts[s.pts.length - 1], raw = p.src === 'none' || mem.bg == null, corr = !l ? '' : raw ? '–' : Math.round((l.c - mem.bg) * 10) / 10;
      // plot: the count on the large graph, corrected when the background is known, as on the bench
      return { src: p.src, name: ISO[p.src].short, d: l ? l.d : mem.d, t: lastT(s), c: l ? l.c : '–', bg: mem.bg == null ? '–' : mem.bg, corr: corr, plot: !l ? '' : raw ? l.c : corr };
    },
    recordHint: 'No count is ready yet. Press Start: each count takes 10 s.',
    readoutText: function (r) { return 'Time ' + r.t + ' s. Last count: ' + r.c + ' in 10 s. Background: ' + r.bg + '. Corrected count: ' + (r.corr === '' ? '–' : r.corr) + '. Tube at ' + r.d + ' cm.'; },
    columns: [{ key: 'name', label: 'Source' }, { key: 'd', label: 'Tube (cm)', dp: 1 }, { key: 't', label: 'Time (s)', dp: 0 }, { key: 'c', label: 'Counts in 10 s', dp: 0, color: '#0F766E' }, { key: 'bg', label: 'Background', dp: 1, color: '#A16207' }, { key: 'corr', label: 'Corrected count', dp: 1, color: '#BE185D' }],
    tiles: ['t', 'c', 'bg', 'corr'],
    graph: {
      x: 't', y: 'plot', xLabel: 'Time (s)', yLabel: 'Count in 10 s', join: false,
      // after a page refresh the table still knows the background that the student chose
      xMax: function (p, pts) { if (mem.bg == null) pts.forEach(function (q) { if (typeof q.vals.bg === 'number') mem.bg = q.vals.bg; }); return ISO[p.src].run; },
      yMax: function () { return 10; },
      series: function (p, r) { return p.src === 'none' ? 'No source' : r.name + ', ' + p.size + ', ' + r.d + ' cm' + (r.corr === '–' ? ', not corrected' : ', corrected'); }
    },
    challenges: [
      { text: 'Measure the background. Count for 2 minutes with no source, then pull the yellow line to the mean of your counts.', hint: 'Add the 12 counts and divide by 12. The line moves in steps of 0.5.', done: 'Radiation from rocks, the air, buildings and space is always there, so you subtract it from every count.',
        test: function (rows, s, p) { return backgroundOK(rows, mem.bg) || (p.src === 'none' && atMean(counts(s), mem.bg)); } },
      { text: 'Use one run. Find the half-life from two different starting points on the curve, and save both.', hint: 'Pull A to a count, and B to the place where the curve is at half of that count. Press Save A to B. Then start at least 40 s later. Decay is random, so the two times are close but not equal. A closer tube gives a smoother curve.', done: 'The time to fall by half is the same wherever you start. That time is the half-life.',
        test: function (rows, s, p) { return p.src !== 'none' && twoStarts(p.src, s.saved); } },
      { text: 'What is the mystery sample? Save its half-life, then choose its name.', hint: 'Half-lives: silver-110, 25 s. Silver-108, 2.4 minutes. Vanadium-52, 3.7 minutes. Iodine-128, 25 minutes.', done: 'It is vanadium-52. Its half-life is 225\u00a0s, or 3.7 minutes. No other source on the list matches your curve.',
        test: function (rows, s, p) { return p.guess === 'v52' && mem.log.some(function (m) { return m.src === 'x' && good('x', m); }); } }
    ],
    notes: 'Model: each nucleus has the same chance of decay in every second, so the mean count rate halves in each half-life, and each count is random (a Poisson count). Each time the page opens the luck is new, so two groups get different counts and slightly different half-lives. Late in a run a corrected count can be below 0, because both counts are random. The time in the table is the end of each 10 s count. Half-lives come from the US National Nuclear Data Center. The distance changes the count because a closer tube catches a larger share of the radiation. Left out: the short time after each count when a real tube cannot count (an effect under 2% here), and the little radiation that air absorbs.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      // the name that the student chooses is not a setting of the experiment, so it must not start a new trial
      if (Object.prototype.propertyIsEnumerable.call(p, 'guess')) Object.defineProperty(p, 'guess', { enumerable: false });
      ctx = ctx || {};
      var clock = ctx.clock || 0, i, x = wx(mem.d), A = root.LLLab.art, none = p.src === 'none';
      var now = clock || 1;
      if (s.total < view.total) view.total = s.total;
      if (s.total > view.total) {
        if (ctx.blip && now - view.click > 0.045) { view.click = now; ctx.blip(1900, 0.014, 0.07); }
        if (now - view.lamp > 0.4) view.lamp = now;     // at most 2 or 3 soft flashes a second
        view.total = s.total;
      }
      var lamp = clock ? Math.max(0, 1 - (clock - view.lamp) / 0.3) : 0;
      var d = K.room(g, { clock: clock, win: 34, wy: 20, ww: 148, wh: 70, lean: 40 });
      notes(g);
      screen(g, d, s, p);
      // yellow and black tape marks the part of the bench where the source stands
      var pt = S('pattern', { id: 'hlf-haz', width: 16, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'skewX(-35)' }, d);
      S('rect', { width: 16, height: 8, fill: '#FACC15' }, pt); S('rect', { width: 8, height: 8, fill: '#1c1917' }, pt);
      S('rect', { x: 0, y: 366, width: 640, height: 7, fill: 'url(#hlf-haz)', class: 'hlf-tape' }, g);
      leadBox(g, d);
      // ruler, 0 at the front of the source
      K.shadow(g, 316, 361, 172, 5);
      S('rect', { x: 152, y: 339, width: 338, height: 21, rx: 2, class: 'hlf-rule', stroke: '#8a6238', 'stroke-width': 1 }, g);
      for (i = 0; i <= 34; i++) { var tx = SX + i * CM / 2; if (tx < 486) S('line', { x1: tx, x2: tx, y1: 339, y2: i % 2 ? 343 : 346, class: 'hlf-rt', 'stroke-width': i % 2 ? 0.8 : 1.3 }, g); }
      for (i = 0; i <= 16; i += 2) K.txt(g, SX + i * CM, 357, String(i), 'hlf-rn', 'font-size:13px;font-weight:800');
      K.txt(g, 168, 355, 'cm', 'hlf-rn', 'font-size:13px;font-weight:800');
      source(g, d, p);
      tube(g, d, x);
      // distance from the source to the window
      S('path', { d: 'M' + SX + ' 236H' + (x - 3) + 'M' + SX + ' 230v12M' + (x - 3) + ' 230v12', fill: 'none', stroke: ORANGE, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      A.pill(g, (SX + x) / 2, 219, mem.d.toFixed(1) + ' cm', ORANGE);
      // the counter
      K.shadow(g, 570, 361, 66, 7);
      K.lcd(g, d, 508, 256, 122, 102, String(s.cur), ctx.running ? 'counting' : 'counter', { size: 32, button: false });
      S('circle', { cx: 614, cy: 348, r: 5, fill: lamp > 0 ? '#fb7185' : '#7f1d1d', 'fill-opacity': lamp > 0 ? 0.45 + 0.55 * lamp : 1, stroke: '#0f172a' }, g);
      S('rect', { x: 524, y: 322, width: 90, height: 4, rx: 2, fill: '#1f4a33' }, g);
      S('rect', { x: 524, y: 322, width: Math.max(0, 90 * (s.t - s.n * EVERY) / EVERY), height: 4, rx: 2, fill: '#86efac' }, g);
      K.txt(g, 320, 390, words(s, p, ctx.running), null, 'font-size:15px;font-weight:700;fill:#fff');
    },

    particles: {
      focus: function (s, p) { return p.src === 'none' ? null : { x: 178, y: AY, r: 30 }; },
      title: 'Nuclei and radiation',
      aria: 'A grid of 100 nuclei. Each one changes colour at a random moment when it decays, and a particle or a ray leaves it. With no source, radiation from the surroundings reaches the tube',
      legend: [{ color: '#E8590C', label: 'Nucleus, not decayed' }, { color: '#94a3b8', label: 'Decayed' }, { color: '#1F6FB2', label: 'Radiation that leaves' }],
      init: function (p, w, h, r) {
        var P = { t: 0, td: [], gone: [], fl: [], seen: 0, r: r || root.LLLab.rng(3), pick: 0 }, i, T0 = ISO[p.src].T;
        if (T0) for (i = 0; i < 100; i++) P.td.push(gap(P.r) * T0 / Math.LN2);
        P.pick = Math.floor(P.r() * 100);
        return P;
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.t += dt;
        function cv(n, f) { return (cs && cs.getPropertyValue(n).trim()) || f; }
        var ink = cv('--lab-ink', '#223'), mut = cv('--lab-muted', '#667'), I = ISO[p.src], i, a, k;
        g.textAlign = 'center';
        if (p.src === 'none') {
          var cx = w / 2, cy = h / 2;
          [['space', cx, 22], ['rocks and soil', cx, h - 12], ['gas in the air', 52, cy + 4], ['walls', w - 30, cy + 4]].forEach(function (o) { g.fillStyle = mut; g.font = 'bold 14px sans-serif'; g.fillText(o[0], o[1], o[2]); });
          g.fillStyle = '#64748b'; K.rr(g, cx - 52, cy - 24, 104, 48, 10); g.fill();
          g.fillStyle = 'rgba(255,255,255,.28)'; K.rr(g, cx - 46, cy - 18, 92, 10, 5); g.fill();
          g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.fillText('GM tube', cx, cy + 9);
          g.strokeStyle = '#1F6FB2'; g.globalAlpha = 0.45; g.lineWidth = 2; g.setLineDash([3, 8]); g.beginPath();
          [[cx, 32, cx, cy - 30], [cx, h - 32, cx, cy + 30], [104, cy, cx - 58, cy], [w - 56, cy, cx + 58, cy]].forEach(function (o) { g.moveTo(o[0], o[1]); g.lineTo(o[2], o[3]); });
          g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
          if (s.total < P.seen) P.seen = 0;
          if (dt && s.total > P.seen && P.fl.length < 6) { P.fl.push({ age: 0, side: Math.floor(P.r() * 4), j: P.r() - 0.5 }); }
          P.seen = s.total;
          P.fl = P.fl.filter(function (f) { f.age += dt / 2; return f.age < 0.9; });
          P.fl.forEach(function (f) {
            var v = [[0, -1], [0, 1], [-1, 0], [1, 0]][f.side], R0 = f.side < 2 ? cy - 30 : cx - (f.side === 2 ? 98 : 64), E = f.side < 2 ? 24 : 52, q = Math.min(1, f.age / 0.6), r1 = R0 - (R0 - E) * q, off = f.j * (f.side < 2 ? 76 : 28), r2 = Math.min(R0, r1 + 26);
            g.strokeStyle = '#1F6FB2'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath();
            g.moveTo(cx + v[0] * r2 + (v[0] ? 0 : off), cy + v[1] * r2 + (v[1] ? 0 : off)); g.lineTo(cx + v[0] * r1 + (v[0] ? 0 : off), cy + v[1] * r1 + (v[1] ? 0 : off)); g.stroke();
            if (q >= 1) { g.fillStyle = 'rgba(253,224,71,' + Math.max(0, 1 - (f.age - 0.6) / 0.3) + ')'; g.beginPath(); g.arc(cx + v[0] * E + (v[0] ? 0 : off), cy + v[1] * E + (v[1] ? 0 : off), 8, 0, 6.283); g.fill(); }
          });
          return 'There is no source, but the tube still counts. This background radiation comes from rocks, the air, buildings and space.';
        }
        function pos(n) { return { x: 24 + (n % 10) * 27, y: 24 + Math.floor(n / 10) * 28 }; }
        var n = 0;
        for (i = 0; i < 100; i++) {
          var q0 = pos(i), dead = P.td[i] <= s.t && s.t > 0;
          if (dead && !P.gone[i]) { P.gone[i] = 1; if (dt) P.fl.push({ i: i, age: 0, a: P.r() * 6.283 }); }
          if (!dead) {
            n++;
            g.fillStyle = '#E8590C'; g.beginPath(); g.arc(q0.x, q0.y, 9.5, 0, 6.283); g.fill();
            g.fillStyle = '#FFB27D'; for (k = 0; k < 3; k++) { a = i + k * 2.094; g.beginPath(); g.arc(q0.x + 4.3 * Math.cos(a), q0.y + 4.3 * Math.sin(a), 2.7, 0, 6.283); g.fill(); }
          } else {
            g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.beginPath(); g.arc(q0.x, q0.y, 7.5, 0, 6.283); g.stroke();
            g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(q0.x, q0.y, 2.5, 0, 6.283); g.fill();
          }
          if (i === P.pick) { g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.arc(q0.x, q0.y, 13, 0, 6.283); g.stroke(); }
        }
        P.fl = P.fl.filter(function (f) { f.age += dt; return f.age < 1.4; });
        P.fl.forEach(function (f) {
          var c = pos(f.i), r0 = 12 + f.age * 150, al = Math.max(0, 1 - f.age / 1.4), x = c.x + r0 * Math.cos(f.a), y = c.y + r0 * Math.sin(f.a), j, u, v;
          if (f.age < 0.35) { g.fillStyle = 'rgba(253,224,71,' + (0.75 * (1 - f.age / 0.35)) + ')'; g.beginPath(); g.arc(c.x, c.y, 10 + f.age * 26, 0, 6.283); g.fill(); }
          g.globalAlpha = al; g.strokeStyle = g.fillStyle = '#1F6FB2'; g.lineCap = 'round';
          if (I.kind === 'beta') { g.lineWidth = 2; g.beginPath(); g.moveTo(x - 14 * Math.cos(f.a), y - 14 * Math.sin(f.a)); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, 6.283); g.fill(); } else {
            g.lineWidth = 2.4; g.beginPath();
            for (j = 0; j <= 20; j++) { u = r0 - j * 1.5; v = 4 * Math.sin(j * 1.05); if (u < 8) break; g[j ? 'lineTo' : 'moveTo'](c.x + u * Math.cos(f.a) - v * Math.sin(f.a), c.y + u * Math.sin(f.a) + v * Math.cos(f.a)); }
            g.stroke();
          }
          g.globalAlpha = 1;
        });
        g.fillStyle = ink; g.font = 'bold 34px sans-serif'; g.fillText(String(n), 322, 120);
        g.font = 'bold 14px sans-serif'; g.fillStyle = mut; g.fillText('of 100', 322, 142); g.fillText('are left', 322, 160);
        var out = I.kind === 'gamma' ? 'a gamma ray' : 'a beta particle, which is a fast electron';
        if (!s.t) return 'These are 100 of the billions of nuclei in the source. One has a ring around it. Will it be one of the first to decay?';
        if (P.gone[P.pick]) return 'The nucleus with the ring decayed at ' + Math.ceil(P.td[P.pick]) + ' s. It sent out ' + out + (I.to ? ', and became ' + I.to : '') + '.';
        return 'Each decay sends out ' + out + '. Nobody can say which nucleus is next, and the one with the ring is still waiting.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
