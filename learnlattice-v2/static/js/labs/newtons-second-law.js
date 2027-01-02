/* Lab: Force, mass and acceleration (Newton's second law).
 * A trolley on a runway is pulled by slotted masses (20 g each, 0.196 N, g = 9.8 N/kg) hanging over a pulley.
 * The hanging mass accelerates too: a = (n m g - friction) / (M + n m).
 * Friction 0.15 N unless the runway is tilted to compensate. Two light gates, 0.6 m apart, time a 10.0 cm card
 * to 0.001 s; a = (v2^2 - v1^2) / (2 x 0.60).
 */
(function (root) {
  'use strict';
  var G = 9.8, MS = 0.020, FR = 0.15, CARD = 0.10, X1 = 0.20, X2 = 0.80;
  function accel(n, M, comp) { var Fp = n * MS * G - (comp ? 0 : FR); return Math.max(0, Fp / (M + n * MS)); }
  function gates(a) {
    if (a <= 0) return null;
    var t = function (x) { return Math.sqrt(2 * x / a); };
    var d1 = t(X1 + CARD) - t(X1), d2 = t(X2 + CARD) - t(X2);
    var r3 = function (v) { return Math.round(v * 1000) / 1000; };
    d1 = r3(d1); d2 = r3(d2);
    var v1 = CARD / d1, v2 = CARD / d2;
    return { d1: d1, d2: d2, v1: v1, v2: v2, a: (v2 * v2 - v1 * v1) / (2 * (X2 - X1)) };
  }
  var MODEL = { accel: accel, gates: gates, MS: MS, G: G };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  function q(p) { return { n: +p.n, M: +p.M, comp: p.comp === 'yes' }; }

  var PX = 'n2l';
  /* ---------- visual helpers (local to this lab; drawing only) ---------- */
  var VCSS = '.$-k1{stop-color:#a9d8ff}.$-k2{stop-color:#fff1d6}.$-w1{stop-color:#dfc08f}.$-w2{stop-color:#b4885a}.$-w3{stop-color:#8a6238}.$-tl{stroke:#d6e2ef}.$-fr{fill:#f8fafc;stroke:#b6c4d3}.$-star{opacity:0}.$-sun{fill:#ffe39a}.$-hill{fill:#8cc58a}.$-cloud{fill:#fff;opacity:.9}.$-shaft{opacity:1}' +
    '.$-ink{fill:#1e293b}.$-mut{fill:#475569}.$-card{fill:#fff;stroke:#cbd5e1}.$-str{stroke:#334155}.$-prot{fill:#fff;fill-opacity:.35;stroke:#94a3b8}' +
    'html.dark .$-k1{stop-color:#07102b}html.dark .$-k2{stop-color:#26356a}html.dark .$-w1{stop-color:#7a5c3d}html.dark .$-w2{stop-color:#553e27}html.dark .$-w3{stop-color:#36271a}html.dark .$-tl{stroke:#18263f}' +
    'html.dark .$-fr{fill:#2a3852;stroke:#43546f}html.dark .$-star{opacity:1}html.dark .$-sun{fill:#eef2ff}html.dark .$-hill{fill:#1d3a2c}html.dark .$-cloud{opacity:.12}html.dark .$-shaft{opacity:.22}' +
    'html.dark .$-ink{fill:#e2e8f0}html.dark .$-mut{fill:#a9b8cc}html.dark .$-card{fill:#15223a;stroke:#344661}html.dark .$-str{stroke:#cbd5e1}html.dark .$-prot{fill:#8cbdeb;fill-opacity:.08;stroke:#5b7391}';
  function css(extra) {
    if (document.getElementById(PX + '-css')) return;
    var st = document.createElement('style'); st.id = PX + '-css';
    st.textContent = (VCSS + (extra || '')).replace(/\$/g, PX); document.head.appendChild(st);
  }
  function grad(d, id, stops, o) {
    o = o || {};
    var a = o.r ? { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r, fx: o.fx, fy: o.fy }
      : { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? (o.v ? 0 : 1) : o.x2, y2: o.y2 == null ? (o.v ? 1 : 0) : o.y2 };
    var gr = S(o.r ? 'radialGradient' : 'linearGradient', a, d);
    stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2], class: s[3] }, gr); });
    return 'url(#' + id + ')';
  }
  function tint(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)); });
    return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  function sphere(d, id, col) { return grad(d, id, [[0, '#ffffff', 0.95], [0.16, tint(col, 0.5)], [0.55, col], [1, tint(col, -0.5)]], { r: 0.7, cx: 0.38, cy: 0.34, fx: 0.32, fy: 0.27 }); }
  function shadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: 'url(#' + PX + '-shd)', opacity: op == null ? 1 : op }, g); }
  function txt(g, x, y, s, cls, st, anchor) { var t = S('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle', style: st || '' }, g); t.textContent = s; return t; }
  function arrow(g, x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), hw = (w || 5) * 1.6, hl = Math.min(L, (w || 5) * 2.6);
    var bx = x2 - Math.cos(a) * hl, by = y2 - Math.sin(a) * hl;
    S('line', { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, 'stroke-width': w || 5, 'stroke-linecap': 'round' }, g);
    S('path', { d: 'M' + x2 + ' ' + y2 + 'L' + (bx + Math.sin(a) * hw) + ' ' + (by - Math.cos(a) * hw) + 'L' + (bx - Math.sin(a) * hw) + ' ' + (by + Math.cos(a) * hw) + 'z', fill: col }, g);
  }
  /* wall tiles, optional window with sky and light shaft, wooden bench top; returns the <defs> */
  function room(g, o) {
    o = o || {}; css(o.css);
    var d = S('defs', null, g), i, clock = o.clock || 0;
    grad(d, PX + '-sky', [[0, '#a9d8ff', 1, PX + '-k1'], [1, '#fff1d6', 1, PX + '-k2']], { v: 1 });
    grad(d, PX + '-wood', [[0, '#dfc08f', 1, PX + '-w1'], [0.3, '#b4885a', 1, PX + '-w2'], [1, '#8a6238', 1, PX + '-w3']], { v: 1 });
    grad(d, PX + '-shd', [[0, '#0b1830', 0.34], [1, '#0b1830', 0]], { r: 0.5 });
    grad(d, PX + '-shaft', [[0, '#fff6d8', 0.5], [1, '#fff6d8', 0]], { v: 1 });
    grad(d, PX + '-back', [[0, '#0b1830', 0], [1, '#0b1830', 0.12]], { v: 1 });
    var pt = S('pattern', { id: PX + '-tile', width: 64, height: 40, patternUnits: 'userSpaceOnUse' }, d);
    S('path', { d: 'M0 .5H64M0 20.5H64M.5 0V20M32.5 20V40', class: PX + '-tl', fill: 'none', 'stroke-width': 1 }, pt);
    S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#' + PX + '-tile)', opacity: 0.8 }, g);
    if (o.win != null) {
      var wx = o.win, wy = o.wy || 24, ww = o.ww || 140, wh = o.wh || 100, cp = S('clipPath', { id: PX + '-wclip' }, d);
      S('rect', { x: wx, y: wy, width: ww, height: wh, rx: 3 }, cp);
      S('path', { d: 'M' + wx + ' ' + (wy + wh) + 'h' + ww + 'l' + (o.lean || -70) + ' ' + (360 - wy - wh) + 'h' + (-ww - 50) + 'z', fill: 'url(#' + PX + '-shaft)', class: PX + '-shaft' }, g);
      S('rect', { x: wx - 7, y: wy - 7, width: ww + 14, height: wh + 14, rx: 6, class: PX + '-fr', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      var wg = S('g', { 'clip-path': 'url(#' + PX + '-wclip)' }, g);
      S('rect', { x: wx, y: wy, width: ww, height: wh, fill: 'url(#' + PX + '-sky)' }, wg);
      S('circle', { cx: wx + ww * 0.74, cy: wy + wh * 0.3, r: 11, class: PX + '-sun' }, wg);
      var rs = LLLab.rng(5);
      for (i = 0; i < 7; i++) S('circle', { cx: wx + rs() * ww, cy: wy + rs() * wh * 0.6, r: 0.9 + 0.5 * Math.sin(clock * 2 + i * 1.7), fill: '#fff', class: PX + '-star' }, wg);
      for (i = 0; i < 2; i++) {
        var cx = wx - 30 + ((clock * (4 + i * 2) + i * 70) % (ww + 60)), cy = wy + 22 + i * 20;
        S('path', { d: 'M' + cx + ' ' + cy + 'a9 9 0 0 1 16 -6a12 12 0 0 1 22 4a7 7 0 0 1 2 14h-38a7 7 0 0 1 -2 -12z', class: PX + '-cloud' }, wg);
      }
      S('path', { d: 'M' + wx + ' ' + (wy + wh) + 'V' + (wy + wh * 0.78) + 'Q' + (wx + ww * 0.3) + ' ' + (wy + wh * 0.62) + ' ' + (wx + ww * 0.6) + ' ' + (wy + wh * 0.8) + 'T' + (wx + ww) + ' ' + (wy + wh * 0.74) + 'V' + (wy + wh) + 'z', class: PX + '-hill' }, wg);
      S('rect', { x: wx, y: wy, width: ww * 0.45, height: wh, fill: '#fff', 'fill-opacity': 0.12 }, wg);
      S('rect', { x: wx + ww / 2 - 2, y: wy, width: 4, height: wh, class: PX + '-fr', 'stroke-width': 0.5 }, g);
      S('rect', { x: wx, y: wy + wh / 2 - 2, width: ww, height: 4, class: PX + '-fr', 'stroke-width': 0.5 }, g);
      S('rect', { x: wx - 12, y: wy + wh + 6, width: ww + 24, height: 6, rx: 2, class: PX + '-fr', 'stroke-width': 1 }, g);
    }
    S('rect', { x: 0, y: 296, width: 640, height: 64, fill: 'url(#' + PX + '-back)' }, g);
    S('rect', { x: 0, y: 360, width: 640, height: 40, fill: 'url(#' + PX + '-wood)' }, g);
    var r = LLLab.rng(11);
    for (i = 0; i < 6; i++) {
      var y = 368 + i * 5 + r() * 3;
      S('path', { d: 'M0 ' + y + 'C160 ' + (y - 3 + r() * 6) + ' 320 ' + (y + 4) + ' 480 ' + (y - 2) + 'S600 ' + y + ' 640 ' + (y + 1), fill: 'none', stroke: '#3a2412', 'stroke-opacity': 0.13, 'stroke-width': 1.2 }, g);
    }
    S('rect', { x: 0, y: 360, width: 640, height: 3, fill: '#fff', 'fill-opacity': 0.4 }, g);
    S('rect', { x: 0, y: 396, width: 640, height: 4, fill: '#000', 'fill-opacity': 0.18 }, g);
    return d;
  }
  /* a chunky digital timer / meter with a glowing LCD */
  function lcdBox(g, d, x, y, w, h, text, label, o) {
    o = o || {};
    grad(d, PX + '-case' + (o.id || ''), [[0, o.col ? tint(o.col, 0.25) : '#334155'], [1, o.col ? tint(o.col, -0.35) : '#111827']], { v: 1 });
    if (o.button !== false) { S('rect', { x: x + w / 2 - 10, y: y - 9, width: 20, height: 12, rx: 3, fill: '#64748b' }, g); S('rect', { x: x + w - 34, y: y - 6, width: 14, height: 9, rx: 3, fill: '#94a3b8' }, g); }
    S('rect', { x: x, y: y, width: w, height: h, rx: 16, fill: 'url(#' + PX + '-case' + (o.id || '') + ')', filter: 'url(#ll-shadow)' }, g);
    S('rect', { x: x + 2, y: y + 2, width: w - 4, height: h / 2, rx: 14, fill: '#fff', 'fill-opacity': 0.07 }, g);
    S('rect', { x: x + 10, y: y + 10, width: w - 20, height: h - 38, rx: 9, fill: '#06140c', stroke: '#000', 'stroke-opacity': 0.4 }, g);
    S('rect', { x: x + 13, y: y + 13, width: w - 26, height: (h - 38) / 2 - 3, rx: 7, fill: '#9ff5c1', 'fill-opacity': 0.06 }, g);
    var t = S('text', { x: x + w / 2, y: y + 10 + (h - 38) / 2 + (o.size || 24) * 0.36, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:' + (o.size || 24) + 'px', filter: o.glow === false ? null : 'url(#ll-glow)' }, g);
    t.textContent = text;
    if (label) txt(g, x + w / 2, y + h - 10, label, null, 'fill:#cbd5e1;font-size:11.5px;font-weight:700');
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function carrow(g, x0, x1, y, col, label) {
    if (Math.abs(x1 - x0) < 1) return;
    var dir = x1 > x0 ? 1 : -1;
    g.save(); g.shadowColor = col; g.shadowBlur = 8; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 - dir * 12, y); g.stroke();
    g.beginPath(); g.moveTo(x1 + dir * 4, y); g.lineTo(x1 - dir * 12, y - 11); g.lineTo(x1 - dir * 12, y + 11); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y - 2); g.lineTo(x1 - dir * 14, y - 2); g.stroke();
    g.fillStyle = col; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(label, (x0 + x1) / 2, y - 14);
  }

  root.LLLab.register('newtons-second-law', {
    title: 'Force, mass and acceleration',
    mode: 'timed', maxTime: 12, recordOnDone: true,
    controls: [
      { id: 'n', label: 'Hanging masses (20 g each)', type: 'range', min: 1, max: 6, step: 1, value: 2, unit: '' },
      { id: 'M', label: 'Trolley mass', type: 'select', value: '0.5', options: [{ v: '0.5', label: '0.50 kg' }, { v: '1', label: '1.00 kg' }, { v: '1.5', label: '1.50 kg' }] },
      { id: 'comp', label: 'Runway tilted to cancel friction?', type: 'select', value: 'yes', options: [{ v: 'yes', label: 'Yes' }, { v: 'no', label: 'No (flat)' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    done: function (s, p) { var x = q(p), a = accel(x.n, x.M, x.comp); return a <= 0 ? s.t > 1 : 0.5 * a * s.t * s.t >= 1; },
    readings: function (s, p) {
      var x = q(p), a = accel(x.n, x.M, x.comp), pos = 0.5 * a * s.t * s.t, gt = gates(a), past = pos >= X2 + CARD;
      return { F: r2(x.n * MS * G), M: x.M, comp: x.comp ? 'yes' : 'no', d1: gt && pos >= X1 + CARD ? gt.d1 : null, d2: gt && past ? gt.d2 : null, a: gt && past ? r2(gt.a) : (a <= 0 && s.t > 1 ? 0 : null) };
    },
    readoutText: function (r) { return 'Pulling force: ' + r.F.toFixed(2) + ' N  ·  Gate 1: ' + (r.d1 == null ? '–' : r.d1.toFixed(3) + ' s') + '  ·  Gate 2: ' + (r.d2 == null ? '–' : r.d2.toFixed(3) + ' s') + (r.a != null ? '  ·  Acceleration: ' + r.a.toFixed(2) + ' m/s²' : ''); },
    columns: [{ key: 'F', label: 'Force (N)', dp: 2 }, { key: 'M', label: 'Trolley (kg)', dp: 2 }, { key: 'comp', label: 'Friction cancelled' }, { key: 'd1', label: 'Gate 1 (s)', dp: 3 }, { key: 'd2', label: 'Gate 2 (s)', dp: 3 }, { key: 'a', label: 'Acceleration (m/s²)', dp: 2 }],
    graph: { fit: 'line', x: 'F', y: 'a', xLabel: 'Pulling force (N)', yLabel: 'Acceleration (m/s²)', groupBySeries: true, xMax: function () { return 1.2; }, yMax: function () { return 2; },
      series: function (p) { return (+p.M).toFixed(2) + ' kg trolley' + (p.comp === 'yes' ? '' : ', flat runway'); } },
    notes: 'Model: the falling masses are part of what accelerates, so the line curves slightly as you add them; to keep the total mass the same, real experiments move masses from the trolley to the hanger. Light gates time a 10.0 cm card to 0.001 s, 0.60 m apart.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, x = q(p), a = accel(x.n, x.M, x.comp), pos = Math.min(1, 0.5 * a * s.t * s.t), L = 40, Rr = 520, sc = (Rr - 120 - L) / 1, i;
      var rd = this.readings(s, p), v = a * s.t, moving = s.t > 0 && pos < 1 && a > 0;
      var d = room(g, { clock: ctx.clock });
      grad(d, PX + '-trol', [[0, '#5aa2e0'], [0.45, '#1F6FB2'], [1, '#123f6b']], { v: 1 });
      grad(d, PX + '-alu', [[0, '#f1f5f9'], [0.5, '#cbd5e1'], [1, '#8a97a8']], { v: 1 });
      grad(d, PX + '-brass', [[0, '#fff2b0'], [0.3, '#f2cf5b'], [0.7, '#d4a017'], [1, '#7a5c08']], { v: 1 });
      // poster on the wall
      S('rect', { x: 548, y: 22, width: 76, height: 66, rx: 6, class: PX + '-card', filter: 'url(#ll-shadow)' }, g);
      txt(g, 586, 48, 'a = F ÷ m', PX + '-ink', 'font-size:13px;font-weight:800');
      txt(g, 586, 66, 'Newton’s', PX + '-mut', 'font-size:10px;font-weight:700'); txt(g, 586, 78, 'second law', PX + '-mut', 'font-size:10px;font-weight:700');
      // runway: aluminium track with a metre scale
      shadow(g, 280, 362, 250, 6);
      S('rect', { x: L, y: 252, width: 10, height: 108, fill: '#64748b' }, g); S('rect', { x: Rr - 14, y: 252, width: 10, height: 108, fill: '#64748b' }, g);
      S('rect', { x: L, y: 240, width: Rr - L, height: 12, rx: 3, fill: 'url(#' + PX + '-alu)', stroke: '#64748b', filter: 'url(#ll-shadow)' }, g);
      for (i = 0; i <= 10; i++) {
        var tx0 = L + 60 + i * sc / 10;
        S('line', { x1: tx0, x2: tx0, y1: 252, y2: i % 5 ? 257 : 261, stroke: '#334155', 'stroke-width': 1.2 }, g);
        if (i % 5 === 0) txt(g, tx0, 272, (i / 10).toFixed(1) + ' m', PX + '-mut', 'font-size:10px;font-weight:700');
      }
      if (x.comp) S('rect', { x: L - 4, y: 352, width: 20, height: 8, rx: 2, fill: '#475569' }, g);
      // light gates with their timer readouts
      [X1, X2].forEach(function (xx, k) {
        var gx = L + 60 + xx * sc, cardL = L + 60 + pos * sc - 36, hit = moving && gx > cardL && gx < cardL + 36, val = k ? rd.d2 : rd.d1;
        S('rect', { x: gx - 16, y: 172, width: 6, height: 68, rx: 2, fill: '#334155' }, g); S('rect', { x: gx + 10, y: 172, width: 6, height: 68, rx: 2, fill: '#334155' }, g);
        S('rect', { x: gx - 18, y: 164, width: 36, height: 10, rx: 4, fill: '#1e293b' }, g);
        S('circle', { cx: gx, cy: 169, r: 2.6, fill: hit ? '#22c55e' : '#ef4444', filter: 'url(#ll-glow)' }, g);
        S('line', { x1: gx - 10, x2: gx + 10, y1: 196, y2: 196, stroke: hit ? '#ffd166' : '#ef4444', 'stroke-width': hit ? 3.5 : 2, filter: 'url(#ll-glow)' }, g);
        A.pill(g, gx, 152, 'gate ' + (k + 1), '#334155');
        S('rect', { x: gx - 36, y: 106, width: 72, height: 30, rx: 7, fill: '#1d2735', filter: 'url(#ll-shadow)' }, g);
        S('rect', { x: gx - 31, y: 111, width: 62, height: 20, rx: 4, fill: '#06140c' }, g);
        txt(g, gx, 127, val == null ? '-.--- s' : val.toFixed(3) + ' s', 'lcd-text', 'font-size:13px');
      });
      // trolley with a 10 cm card on top
      var tx = L + 60 + pos * sc, tw = 60 + x.M * 8, front = tx - 60 + tw, rot = pos * sc / 7 * 180 / Math.PI;
      if (moving && v > 0.05) for (i = 0; i < 3; i++) S('line', { x1: tx - 66 - i * 4, x2: tx - 66 - i * 4 - 10 - v * 30, y1: 210 + i * 8, y2: 210 + i * 8, stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.8 }, g);
      S('rect', { x: tx - 36, y: 176, width: 36, height: 26, rx: 2, fill: '#111827' }, g);
      S('rect', { x: tx - 34, y: 178, width: 4, height: 22, fill: '#fff', 'fill-opacity': 0.2 }, g);
      txt(g, tx - 18, 192, '10 cm', null, 'font-size:7.5px;font-weight:800;fill:#e5e7eb');
      S('rect', { x: tx - 60, y: 204, width: tw, height: 30, rx: 7, fill: 'url(#' + PX + '-trol)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: tx - 54, y: 207, width: tw - 12, height: 4, rx: 2, fill: '#fff', 'fill-opacity': 0.45 }, g);
      S('rect', { x: tx - 60, y: 222, width: tw, height: 3, fill: '#fbbf24', 'fill-opacity': 0.9 }, g);
      for (i = 0; i < x.M; i++) S('rect', { x: tx - 56 + i * 10, y: 194, width: 8, height: 10, rx: 1.5, fill: 'url(#' + PX + '-brass)', stroke: '#7a5c08', 'stroke-width': 0.6 }, g);
      [tx - 46, tx - 8 + x.M * 8].forEach(function (wx) {
        S('circle', { cx: wx, cy: 236, r: 7, fill: '#1e293b' }, g);
        var wg = S('g', { transform: 'rotate(' + rot + ' ' + wx + ' 236)' }, g);
        S('path', { d: 'M' + (wx - 5) + ' 236h10M' + wx + ' 231v10', stroke: '#94a3b8', 'stroke-width': 1.6 }, wg);
        S('circle', { cx: wx, cy: 236, r: 2, fill: '#cbd5e1' }, g);
      });
      // pulling-force arrow (and friction, when not cancelled), sizes from the model
      var Fp = x.n * MS * G;
      arrow(g, front + 2, 186, front + 18 + Fp * 70, 186, '#C2410C', 4);
      txt(g, front + 14 + Fp * 35, 178, 'pull', null, 'font-size:10.5px;font-weight:800;fill:#C2410C');
      if (!x.comp) arrow(g, tx - 62, 230, tx - 70 - 0.15 * 70, 230, '#64748b', 3.5);
      // pulley and hanging masses
      S('rect', { x: Rr - 4, y: 226, width: 16, height: 14, fill: '#475569' }, g);
      S('circle', { cx: Rr + 10, cy: 236, r: 11, fill: 'url(#ll-metal)', stroke: '#475569', 'stroke-width': 2 }, g);
      var pg = S('g', { transform: 'rotate(' + (pos * sc / 11 * 180 / Math.PI) + ' ' + (Rr + 10) + ' 236)' }, g);
      for (i = 0; i < 3; i++) S('line', { x1: Rr + 10, y1: 236, x2: Rr + 10 + 8 * Math.cos(i * 2.094), y2: 236 + 8 * Math.sin(i * 2.094), stroke: '#475569', 'stroke-width': 2 }, pg);
      S('circle', { cx: Rr + 10, cy: 236, r: 2.5, fill: '#1e293b' }, g);
      var hang = 250 + pos * Math.max(20, 354 - x.n * 8 - 250);
      S('path', { d: 'M' + front + ' 225H' + (Rr + 10) + 'M' + (Rr + 21) + ' 236V' + hang, class: PX + '-str', 'stroke-width': 1.5, fill: 'none' }, g);
      S('rect', { x: Rr + 18, y: hang - 4, width: 6, height: 4, fill: '#475569' }, g);
      for (i = 0; i < x.n; i++) {
        S('rect', { x: Rr + 10, y: hang + i * 8, width: 22, height: 7, rx: 2, fill: 'url(#' + PX + '-brass)', stroke: '#7a5c08', 'stroke-width': 0.7 }, g);
      }
      if (moving) arrow(g, Rr + 40, hang + 4, Rr + 40, hang + 18 + v * 14, '#16a34a', 3);
      if (x.comp) A.pill(g, 200, 300, 'runway tilted slightly to cancel friction', '#475569');
      else A.pill(g, 200, 300, 'flat runway: friction 0.15 N acts backwards', '#64748b');
      A.pill(g, 150, 70, 'pulling force ' + (x.n * MS * G).toFixed(2) + ' N', '#C2410C');
      if (rd.a != null && a > 0) A.pill(g, 400, 70, 'acceleration ' + rd.a.toFixed(2) + ' m/s²', '#15803D');
      if (a <= 0) A.pill(g, 400, 70, 'friction is too big: no movement', '#B91C1C');
    },

    particles: {
      title: 'Force view',
      legend: [{ color: '#c0392b', label: 'Pull from the masses' }, { color: '#7a7a7a', label: 'Friction' }, { color: '#2e8b57', label: 'Resultant force' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var x = q(p), pull = x.n * MS * G, fr = x.comp ? 0 : Math.min(FR, pull), res = pull - fr, k = 180, cy = h / 2 - 10, ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223';
        var bw = 80 + x.M * 20, bx = w / 2 - bw / 2;
        // trolley body
        g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
        var gr = g.createLinearGradient(0, cy - 20, 0, cy + 20); gr.addColorStop(0, '#5aa2e0'); gr.addColorStop(0.5, '#1F6FB2'); gr.addColorStop(1, '#123f6b');
        g.fillStyle = gr; rr(g, bx, cy - 20, bw, 40, 8); g.fill(); g.restore();
        g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, bx + 6, cy - 17, bw - 12, 5, 2.5); g.fill();
        g.fillStyle = '#1e293b'; [bx + 16, bx + bw - 16].forEach(function (wx) { g.beginPath(); g.arc(wx, cy + 22, 8, 0, 6.283); g.fill(); });
        g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(x.M.toFixed(2) + ' kg', w / 2, cy + 5);
        var half = bw / 2 + 4;
        carrow(g, w / 2 + half, w / 2 + half + pull * k / 2, cy - 46, '#c0392b', pull.toFixed(2) + ' N');
        if (fr > 0) carrow(g, w / 2 - half, w / 2 - half - fr * k / 2, cy + 50, '#7a7a7a', fr.toFixed(2) + ' N');
        else { g.fillStyle = ink; g.font = '12px sans-serif'; g.fillText('friction cancelled by the tilt', w / 2, cy + 56); }
        carrow(g, w / 2 - res * k / 4, w / 2 + res * k / 4, cy + 100, '#2e8b57', 'resultant ' + res.toFixed(2) + ' N');
        g.textAlign = 'left';
        return 'Acceleration = resultant force ÷ total mass being accelerated. Double the force: double the acceleration. Double the mass: half the acceleration.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
