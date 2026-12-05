/* Lab: Gas pressure and volume (Boyle's law).
 * A sealed syringe of air connected to a pressure gauge. Starting at 60 cm3 and 100 kPa at 20 degC, so
 *   p = 6000 x (T + 273) / 293 / V   (kPa, V in cm3; p x V is constant at constant temperature).
 * The plunger moves in 5 cm3 steps between 15 and 60 cm3. The gauge reads to the nearest 1 kPa, with a
 * reading error of up to +/-1 kPa. Temperature can be set to 20 or 60 degC (water bath round the syringe).
 */
(function (root) {
  'use strict';
  var K = 6000, VMAX = 60, VMIN = 15;
  function pressure(V, T) { return K * (T + 273) / 293 / V; }
  var MODEL = { pressure: pressure, K: K };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  var PX = 'gas';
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
  function tri(f) { f = f - Math.floor(f); return f < 0.5 ? f * 2 : 2 - f * 2; }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function arcPath(cx, cy, R, a0, a1) {
    var p0 = [cx + Math.cos(a0) * R, cy + Math.sin(a0) * R], p1 = [cx + Math.cos(a1) * R, cy + Math.sin(a1) * R];
    return 'M' + p0[0] + ' ' + p0[1] + 'A' + R + ' ' + R + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + p1[0] + ' ' + p1[1];
  }

  root.LLLab.register('gas-pressure', {
    title: 'Gas pressure and volume',
    mode: 'steps',
    controls: [
      { id: 'T', label: 'Temperature of the air', type: 'select', value: '20', options: [{ v: '20', label: '20 °C (room)' }, { v: '60', label: '60 °C (warm water bath)' }] }
    ],
    actions: [{ id: 'in', label: 'Push in 5 cm³' }, { id: 'out', label: 'Pull out 5 cm³' }],
    canAct: function (s, id) { return id === 'in' ? s.V > VMIN : s.V < VMAX; },
    init: function (p, r) { return { V: VMAX, r: r, err: 0 }; },
    act: function (s, id) { return { V: s.V + (id === 'in' ? -5 : 5), r: s.r, err: Math.round(s.r() * 2 - 1) }; },
    readings: function (s, p) {
      var P = Math.round(pressure(s.V, +p.T)) + s.err;
      return { T: +p.T, V: s.V, P: P, pv: Math.round(P * s.V), inv: Math.round(1000 / s.V) / 1000 };
    },
    readoutText: function (r) { return 'Volume: ' + r.V + ' cm³  ·  Pressure: ' + r.P + ' kPa  ·  p × V = ' + r.pv; },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'V', label: 'Volume (cm³)', dp: 0 }, { key: 'P', label: 'Pressure (kPa)', dp: 0 }, { key: 'pv', label: 'p × V (kPa cm³)', dp: 0 }, { key: 'inv', label: '1 / V (per cm³)', dp: 3 }],
    tiles: ['V', 'P', 'pv'],
    graph: { x: 'V', y: 'P', xLabel: 'Volume of air (cm³)', yLabel: 'Pressure (kPa)', groupBySeries: true, xMin: 0, xMax: function () { return 60; }, yMax: function () { return 500; },
      series: function (p) { return p.T + ' °C'; } },
    notes: 'Illustrative model of a fixed mass of air. Halve the volume and the pressure doubles, so p × V stays about the same (Boyle\'s law). Warmer air gives a higher pressure at every volume. Record a reading after every push, then try plotting pressure against 1/V.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, T = +p.T, P = pressure(s.V, T), clock = ctx.clock || 0, hot = T > 30, i;
      var d = room(g, { clock: clock });
      grad(d, PX + '-bath', [[0, '#ffd2b8', 0.75], [1, '#f39a74', 0.8]], { v: 1 });
      grad(d, PX + '-air', hot ? [[0, '#ffe1d1', 0.75], [1, '#ffb59a', 0.6]] : [[0, '#e3f2ff', 0.8], [1, '#a9d4f7', 0.65]], { v: 1 });
      grad(d, PX + '-face', [[0, '#ffffff'], [0.8, '#fbf6e9'], [1, '#e9dfc6']], { r: 0.6, cx: 0.45, cy: 0.4 });
      grad(d, PX + '-bezel', [[0, '#f8fafc'], [0.5, '#94a3b8'], [1, '#475569']], { x1: 0, y1: 0, x2: 1, y2: 1 });
      grad(d, PX + '-seal', [[0, '#4b5563'], [0.5, '#111827'], [1, '#374151']], { v: 1 });
      var molFill = sphere(d, PX + '-mol', '#3b82c4');
      // warm water bath with steam
      if (hot) {
        shadow(g, 205, 361, 175, 6);
        S('rect', { x: 40, y: 220, width: 330, height: 130, rx: 16, fill: 'url(#' + PX + '-bath)', stroke: '#e1866a', 'stroke-width': 1.5 }, g);
        var wv = 'M44 232';
        for (i = 0; i <= 16; i++) wv += 'L' + (44 + i * 322 / 16) + ' ' + (232 + Math.sin(clock * 2 + i * 0.8) * 1.5);
        S('path', { d: wv + 'V240H44z', fill: '#fff', 'fill-opacity': 0.4 }, g);
        for (i = 0; i < 5; i++) {
          var ph = (clock * 0.35 + i / 5) % 1, sx = 70 + i * 62 + Math.sin(clock + i) * 6, sy = 224 - ph * 70;
          S('path', { d: 'M' + sx + ' ' + sy + 'q-8 -10 0 -20t0 -20', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: (clock > 0 ? Math.sin(ph * Math.PI) : 0.5) * 0.4 }, g);
        }
        A.pill(g, 205, 238, 'water bath 60 °C', '#B91C1C');
      }
      S('rect', { x: 60, y: 342, width: 300, height: 16, rx: 4, fill: 'url(#ll-steel)' }, g);
      // syringe: same scale as before (60 cm³ across 240 px)
      var sx0 = 70, sy0 = 270, sw = 260, px = sx0 + 10 + Math.min(s.V, 60) / 60 * (sw - 20), airW = px - sx0 - 10;
      S('rect', { x: sx0 - 10, y: sy0 + 13, width: 12, height: 10, rx: 2, fill: '#cbd5e1', stroke: '#7aa6c9' }, g);
      S('rect', { x: sx0 + 10, y: sy0 + 5, width: Math.max(0, airW), height: 26, fill: 'url(#' + PX + '-air)' }, g);
      // air particles: the same number in any volume, faster when warmer
      var rn = LLLab.rng(17), spd = 38 * Math.sqrt((T + 273) / 293);
      for (i = 0; i < 26; i++) {
        var fx = rn(), fy = rn(), vx = (0.5 + rn()) * spd, vy = (0.5 + rn()) * spd * 0.6;
        var mx = sx0 + 13 + tri(fx + clock * vx / (2 * Math.max(10, airW - 6))) * Math.max(0, airW - 6), my = sy0 + 8 + tri(fy + clock * vy / 40) * 20;
        S('circle', { cx: mx, cy: my, r: 2.6, fill: molFill }, g);
      }
      S('rect', { x: px, y: sy0 + 3, width: 9, height: 30, rx: 2, fill: 'url(#' + PX + '-seal)' }, g);
      S('rect', { x: px + 2, y: sy0 + 3, width: 1.5, height: 30, fill: '#9ca3af', 'fill-opacity': 0.6 }, g); S('rect', { x: px + 5.5, y: sy0 + 3, width: 1.5, height: 30, fill: '#9ca3af', 'fill-opacity': 0.6 }, g);
      S('rect', { x: px + 9, y: sy0 + 15, width: Math.max(0, sx0 + sw + 40 - px - 9), height: 6, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: sx0 + sw + 40, y: sy0 - 2, width: 8, height: 40, rx: 3, fill: '#2f3b4a' }, g);
      S('rect', { x: sx0, y: sy0, width: sw, height: 36, rx: 8, fill: 'none', class: 'glass' }, g);
      S('rect', { x: sx0 + sw - 4, y: sy0 - 6, width: 8, height: 48, rx: 3, fill: '#94a3b8', stroke: '#64748b' }, g);
      S('rect', { x: sx0 + 8, y: sy0 + 4, width: sw - 16, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
      for (i = 0; i <= 60; i += 5) {
        var gx = sx0 + 10 + i / 60 * (sw - 20);
        S('line', { x1: gx, x2: gx, y1: sy0 + 36, y2: sy0 + 36 - (i % 10 ? 7 : 13), stroke: '#2f3b4a', 'stroke-width': 1.2 }, g);
        if (i % 10 === 0) txt(g, gx, sy0 - 8, String(i), PX + '-ink', 'font-size:12px;font-weight:800');
      }
      // tube to gauge
      A.pipe(g, 'M60 288H48V160H460V200');
      // dial gauge, readable in light and dark (its face is always light)
      var gx0 = 470, gy0 = 250, R = 62;
      S('rect', { x: gx0 - 8, y: 186, width: 16, height: 14, rx: 3, fill: '#94a3b8' }, g);
      S('circle', { cx: gx0, cy: gy0, r: R + 9, fill: 'url(#' + PX + '-bezel)', filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: gx0, cy: gy0, r: R, fill: 'url(#' + PX + '-face)', stroke: '#64748b', 'stroke-width': 1.5 }, g);
      function ang(k) { return (-225 + k / 500 * 270) * Math.PI / 180; }
      [[0, 200, '#22c55e'], [200, 350, '#f59e0b'], [350, 500, '#ef4444']].forEach(function (z) { S('path', { d: arcPath(gx0, gy0, R - 6, ang(z[0]), ang(z[1])), fill: 'none', stroke: z[2], 'stroke-width': 5, 'stroke-opacity': 0.75 }, g); });
      for (var k = 0; k <= 500; k += 25) {
        var a = ang(k), big = k % 100 === 0, mid = k % 50 === 0;
        S('line', { x1: gx0 + Math.cos(a) * (R - (big ? 16 : mid ? 12 : 9)), y1: gy0 + Math.sin(a) * (R - (big ? 16 : mid ? 12 : 9)), x2: gx0 + Math.cos(a) * (R - 3), y2: gy0 + Math.sin(a) * (R - 3), stroke: '#1e293b', 'stroke-width': big ? 2 : 1 }, g);
        if (big) txt(g, gx0 + Math.cos(a) * (R - 27), gy0 + Math.sin(a) * (R - 27) + 4, String(k), null, 'font-size:10.5px;font-weight:800;fill:#1e293b');
      }
      var na = ang(Math.min(P, 500));
      S('line', { x1: gx0 + 2, y1: gy0 + 3, x2: gx0 + 2 + Math.cos(na) * (R - 12), y2: gy0 + 3 + Math.sin(na) * (R - 12), stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      S('line', { x1: gx0 - Math.cos(na) * 12, y1: gy0 - Math.sin(na) * 12, x2: gx0 + Math.cos(na) * (R - 12), y2: gy0 + Math.sin(na) * (R - 12), stroke: '#C0186A', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: gx0, cy: gy0, r: 7, fill: 'url(#' + PX + '-bezel)', stroke: '#334155' }, g);
      txt(g, gx0, gy0 + 34, 'kPa', null, 'font-size:11px;font-weight:800;fill:#334155');
      S('path', { d: 'M' + (gx0 - R + 8) + ' ' + (gy0 - 10) + 'A' + (R - 8) + ' ' + (R - 8) + ' 0 0 1 ' + (gx0 + R - 8) + ' ' + (gy0 - 10) + 'Q' + gx0 + ' ' + (gy0 - 30) + ' ' + (gx0 - R + 8) + ' ' + (gy0 - 10) + 'z', fill: '#fff', 'fill-opacity': 0.28 }, g);
      lcdBox(g, d, 400, 330, 140, 62, s.V + ' cm³', 'volume', { size: 18, button: false, glow: false });
      A.tag(g, 150, 288, 200, 120, 'air trapped in the syringe', '#1F6FB2');
      A.pill(g, 470, 165, 'pressure gauge', '#C0186A');
    },

    particles: {
      focus: { x: 150, y: 288, r: 24 },
      title: 'Air particles in the syringe',
      legend: [{ color: '#3b82c4', label: 'Air particle' }, { color: '#C0186A', label: 'Collision with the wall' }],
      init: function (p, w, h, r) { var a = []; for (var i = 0; i < 40; i++) a.push({ x: r(), y: r(), a: r() * 6.283 }); return { a: a, hits: [], r: r }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var T = +p.T, sp = 0.35 * Math.sqrt((T + 273) / 293), bw = 40 + (w - 80) * s.V / 60, x0 = 20, y0 = 40, bh = h - 80, hot = T > 30;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', n0 = P.hits.length;
        // barrel interior
        var bg = g.createLinearGradient(0, y0, 0, y0 + bh);
        bg.addColorStop(0, hot ? 'rgba(255,170,140,.22)' : 'rgba(140,190,240,.20)'); bg.addColorStop(1, hot ? 'rgba(255,120,90,.10)' : 'rgba(80,140,210,.10)');
        g.fillStyle = bg; rr(g, x0, y0, bw, bh, 6); g.fill();
        g.strokeStyle = '#7aa6c9'; g.lineWidth = 3; rr(g, x0, y0, bw, bh, 6); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 8, y0 + 6); g.lineTo(x0 + bw - 8, y0 + 6); g.stroke();
        // piston: rubber seal and rod
        var sg = g.createLinearGradient(x0 + bw, 0, x0 + bw + 12, 0); sg.addColorStop(0, '#111827'); sg.addColorStop(0.5, '#4b5563'); sg.addColorStop(1, '#1f2937');
        g.fillStyle = sg; rr(g, x0 + bw, y0 - 6, 12, bh + 12, 3); g.fill();
        var rg = g.createLinearGradient(0, h / 2 - 6, 0, h / 2 + 6); rg.addColorStop(0, '#cbd5e1'); rg.addColorStop(0.5, '#94a3b8'); rg.addColorStop(1, '#64748b');
        g.fillStyle = rg; g.fillRect(x0 + bw + 12, h / 2 - 5, w - (x0 + bw + 12), 10);
        P.a.forEach(function (q) {
          q.x += Math.cos(q.a) * sp * dt * 300 / bw; q.y += Math.sin(q.a) * sp * dt * 300 / bh;
          if (q.x < 0 || q.x > 1) { q.a = Math.PI - q.a; q.x = Math.max(0, Math.min(1, q.x)); P.hits.push({ x: x0 + q.x * bw, y: y0 + q.y * bh, life: 0.25 }); }
          if (q.y < 0 || q.y > 1) { q.a = -q.a; q.y = Math.max(0, Math.min(1, q.y)); P.hits.push({ x: x0 + q.x * bw, y: y0 + q.y * bh, life: 0.25 }); }
          var cx = x0 + q.x * bw, cy = y0 + q.y * bh, tl = 14 * sp / 0.35;
          var tg = g.createLinearGradient(cx, cy, cx - Math.cos(q.a) * tl, cy - Math.sin(q.a) * tl); tg.addColorStop(0, 'rgba(59,130,196,.45)'); tg.addColorStop(1, 'rgba(59,130,196,0)');
          g.strokeStyle = tg; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - Math.cos(q.a) * tl, cy - Math.sin(q.a) * tl); g.stroke();
          var gr = g.createRadialGradient(cx - 1.8, cy - 2, 0.5, cx, cy, 5.5); gr.addColorStop(0, '#dbeafe'); gr.addColorStop(0.4, '#3b82c4'); gr.addColorStop(1, '#1e3a6b');
          g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 5.5, 0, 6.283); g.fill();
        });
        var newHits = P.hits.length - n0;
        P.hits = P.hits.filter(function (k) {
          k.life -= dt; var f = Math.max(0, k.life / 0.25);
          g.strokeStyle = 'rgba(192,24,106,' + f + ')'; g.lineWidth = 2.5; g.beginPath(); g.arc(k.x, k.y, 4 + (1 - f) * 10, 0, 6.283); g.stroke();
          g.fillStyle = 'rgba(192,24,106,' + f * 0.5 + ')'; g.beginPath(); g.arc(k.x, k.y, 4, 0, 6.283); g.fill();
          return k.life > 0;
        });
        // smoothed count of wall hits per second (illustrative)
        if (dt > 0) P.rate = (P.rate || 0) * Math.exp(-dt / 1.5) + newHits / 1.5;
        g.fillStyle = ink; g.font = 'bold 12px sans-serif'; g.textAlign = 'left';
        g.fillText(T + ' °C' + (hot ? ': particles move faster' : ''), x0, 26);
        g.textAlign = 'right'; g.fillText('wall hits: about ' + Math.round(P.rate || 0) + ' per second', w - 12, h - 16); g.textAlign = 'left';
        return 'Smaller volume: the same particles hit the walls more often, so the pressure is higher. Hotter air: the particles move faster and hit harder.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
