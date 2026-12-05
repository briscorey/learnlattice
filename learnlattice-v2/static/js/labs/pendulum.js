/* Lab: What affects the period of a pendulum?
 * Period T = 2 pi sqrt(L / g) x (1 + theta0^2 / 16), g = 9.81 N/kg (theta0 in radians; the second factor is the
 * first correction for larger swings, about 0.8% at 20 degrees). Mass has no effect.
 * Timing: the stopwatch is started and stopped by hand, so each timing of 10 swings has a random error
 * (standard deviation 0.15 s), which is why we time 10 swings and repeat.
 */
(function (root) {
  'use strict';
  var G = 9.81;
  function period(Lcm, deg) { var th = deg * Math.PI / 180; return 2 * Math.PI * Math.sqrt(Lcm / 100 / G) * (1 + th * th / 16); }
  function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var MODEL = { G: G, period: period, SD: 0.15 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function q(p) { return { L: +p.L, m: +p.m, a: +p.a }; }

  var PX = 'pend';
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
  function bar(g, x, y, w, h, r) { r = Math.min(r, w / 2, Math.max(0, h) / 2); g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
  function ball(g, x, y, r, col, hi) {
    var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, hi || '#fff'); gr.addColorStop(0.35, col); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = gr; g.fill();
  }

  root.LLLab.register('pendulum', {
    title: 'Pendulum',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'L', label: 'Length of string', type: 'range', min: 10, max: 100, step: 10, value: 50, unit: 'cm' },
      { id: 'm', label: 'Mass of the bob', type: 'select', value: '50', options: [{ v: '20', label: '20 g' }, { v: '50', label: '50 g' }, { v: '100', label: '100 g' }] },
      { id: 'a', label: 'Release angle', type: 'select', value: '10', options: [{ v: '10', label: '10°' }, { v: '20', label: '20°' }, { v: '40', label: '40°' }] }
    ],
    init: function (p, r) { var x = q(p); return { t: 0, T: period(x.L, x.a), err: gauss(r) * MODEL.SD }; },
    step: function (s, dt) { return { t: s.t + dt, T: s.T, err: s.err }; },
    done: function (s) { return s.t >= 10 * s.T; },
    readings: function (s, p) {
      var x = q(p), fin = s.t >= 10 * s.T;
      var t10 = fin ? Math.round((10 * s.T + s.err) * 100) / 100 : null;
      return { L: x.L, m: x.m, a: x.a, swings: Math.min(10, Math.floor(s.t / s.T)), t10: t10, T: t10 == null ? null : Math.round(t10 * 10) / 100 };
    },
    readoutText: function (r) { return 'Swings counted: ' + r.swings + ' of 10' + (r.t10 != null ? '  ·  Time for 10 swings: ' + r.t10.toFixed(2) + ' s  ·  Period: ' + r.T.toFixed(2) + ' s' : ''); },
    columns: [{ key: 'L', label: 'Length (cm)', dp: 0 }, { key: 'm', label: 'Mass (g)', dp: 0 }, { key: 'a', label: 'Angle (°)', dp: 0 }, { key: 't10', label: 'Time for 10 swings (s)', dp: 2 }, { key: 'T', label: 'Period (s)', dp: 2 }],
    graph: { x: 'L', y: 'T', xLabel: 'Length of string (cm)', yLabel: 'Period (s)', groupBySeries: true, xMax: function () { return 100; }, yMax: function () { return 2.2; },
      series: function (p) { return p.m + ' g bob, ' + p.a + '°'; } },
    notes: 'Model: period = 2π√(L/g), with g = 9.81 N/kg and a small correction for wide swings. The stopwatch is started and stopped by hand, so each timing has a random error of about ±0.15 s. That is why you time 10 swings, and repeat each length.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, x = q(p), px = 300, py = 40, len = x.L * 2.7, th0 = x.a * Math.PI / 180, i;
      var moving = s.t > 0 && s.t < 10 * s.T;
      function ang(t) { return th0 * Math.cos(2 * Math.PI * t / s.T); }
      var th = moving ? ang(s.t) : th0;
      var d = room(g, { win: 470, wy: 24, ww: 132, wh: 82, clock: ctx.clock });
      var br = 6 + Math.cbrt(x.m) * 1.6, bobFill = sphere(d, PX + '-bob', '#c98a3a'), ghostFill = sphere(d, PX + '-gh', '#e0a860');
      grad(d, PX + '-strg', [[0, '#94a3b8'], [1, '#475569']], { v: 1 });
      // stand and clamp
      shadow(g, 142, 361, 56, 6);
      A.stand(g, { x: 138, top: 24, arms: [{ y: py, to: px + 14 }] });
      S('rect', { x: px - 11, y: py - 11, width: 22, height: 20, rx: 4, fill: '#3f4956' }, g);
      S('rect', { x: px - 9, y: py - 9, width: 18, height: 5, rx: 2, fill: '#fff', 'fill-opacity': 0.25 }, g);
      // protractor behind the pivot
      var R = 64;
      S('path', { d: 'M' + (px - R) + ' ' + py + 'A' + R + ' ' + R + ' 0 0 0 ' + (px + R) + ' ' + py + 'z', class: PX + '-prot', 'stroke-width': 1 }, g);
      for (i = -8; i <= 8; i++) {
        var ph = i * 10 * Math.PI / 180, r0 = i % 2 ? R - 6 : R - 11;
        S('line', { x1: px + r0 * Math.sin(ph), y1: py + r0 * Math.cos(ph), x2: px + R * Math.sin(ph), y2: py + R * Math.cos(ph), class: PX + '-str', 'stroke-width': i % 2 ? 0.8 : 1.3, 'stroke-opacity': 0.7 }, g);
      }
      // vertical reference, release angle
      S('line', { x1: px, x2: px, y1: py, y2: py + len + 34, stroke: '#7E22CE', 'stroke-dasharray': '5 5', 'stroke-width': 1.5 }, g);
      S('path', { d: 'M' + px + ' ' + (py + 56) + 'A56 56 0 0 0 ' + (px + 56 * Math.sin(th0)) + ' ' + (py + 56 * Math.cos(th0)), fill: 'none', stroke: '#C2410C', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      // swing path between the two turning points
      var ex = len * Math.sin(th0), ey = py + len * Math.cos(th0);
      S('path', { d: 'M' + (px - ex) + ' ' + ey + 'A' + len + ' ' + len + ' 0 0 0 ' + (px + ex) + ' ' + ey, fill: 'none', class: PX + '-str', 'stroke-width': 1.5, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round', 'stroke-opacity': 0.55 }, g);
      [-1, 1].forEach(function (k) { S('circle', { cx: px + k * ex, cy: ey, r: br, fill: 'none', stroke: '#c98a3a', 'stroke-opacity': moving ? 0.45 : 0.25, 'stroke-dasharray': '3 3' }, g); });
      var bx = px + len * Math.sin(th), by = py + len * Math.cos(th);
      // shadow of the bob on the bench (light from above)
      var lift = 360 - by;
      shadow(g, bx, 363, br * 1.6 + lift * 0.03, 4 + lift * 0.004, Math.max(0.25, 0.9 - lift / 420));
      // motion trail while swinging
      if (moving) {
        for (i = 6; i >= 1; i--) {
          var tg = ang(s.t - i * s.T * 0.018), gx = px + len * Math.sin(tg), gy = py + len * Math.cos(tg);
          S('circle', { cx: gx, cy: gy, r: br * (1 - i * 0.05), fill: ghostFill, opacity: 0.32 * (1 - i / 7) }, g);
        }
        var w = 2 * Math.PI / s.T, sp = Math.abs(Math.sin(w * s.t)), dir = -Math.sin(w * s.t) >= 0 ? 1 : -1;
        if (sp > 0.35) for (i = 0; i < 3; i++) {
          var ly = by - br * 0.6 + i * br * 0.6, lx = bx - dir * (br + 4);
          S('line', { x1: lx, x2: lx - dir * (8 + 18 * sp) * (1 - i * 0.2), y1: ly, y2: ly, stroke: '#e0803a', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 * sp }, g);
        }
      }
      S('line', { x1: px, y1: py, x2: bx, y2: by, class: PX + '-str', 'stroke-width': 1.8 }, g);
      S('circle', { cx: px, cy: py, r: 3.5, fill: '#e2e8f0', stroke: '#334155' }, g);
      S('circle', { cx: bx - (bx - px) / len * (br + 2), cy: by - (by - py) / len * (br + 2), r: 2.6, fill: 'none', stroke: '#8a5a2a', 'stroke-width': 1.6 }, g);
      S('circle', { cx: bx, cy: by, r: br, fill: bobFill, filter: 'url(#ll-shadow)' }, g);
      S('ellipse', { cx: bx - br * 0.32, cy: by - br * 0.4, rx: br * 0.28, ry: br * 0.18, fill: '#fff', 'fill-opacity': 0.75 }, g);
      A.pill(g, px + 62 * Math.sin(th0 / 2) + 30, py + 74, x.a + '°', '#C2410C');
      A.pill(g, 214, 342, x.L + ' cm string, ' + x.m + ' g bob', '#0E7490');
      // stopwatch and swing counter
      var r = this.readings(s, p);
      lcdBox(g, d, 448, 140, 176, 98, (r.t10 != null ? r.t10 : s.t).toFixed(2) + ' s', 'stopwatch', { size: 28 });
      for (i = 0; i < 10; i++) {
        var on = i < r.swings, cx = 459 + i * 17;
        S('circle', { cx: cx, cy: 264, r: 6.5, fill: on ? '#1F6FB2' : 'none', stroke: '#1F6FB2', 'stroke-width': 1.6, 'stroke-opacity': on ? 1 : 0.5 }, g);
        if (on) S('circle', { cx: cx - 2, cy: 262, r: 2, fill: '#fff', 'fill-opacity': 0.6 }, g);
      }
      A.pill(g, 536, 292, 'Swings: ' + r.swings + ' / 10', '#1F6FB2');
      txt(g, 536, 320, 'one swing = there and back', PX + '-mut', 'font-size:12px;font-weight:700');
    },

    particles: {
      title: 'Energy view', aria: 'Energy store bars for the pendulum',
      legend: [{ color: '#2f6fd6', label: 'Gravitational potential (height)' }, { color: '#e0803a', label: 'Kinetic (movement)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var x = q(p), th0 = x.a * Math.PI / 180, moving = s.t > 0 && s.t < 10 * s.T;
        var th = moving ? th0 * Math.cos(2 * Math.PI * s.t / s.T) : th0;
        var gp = (1 - Math.cos(th)) / (1 - Math.cos(th0)), ke = 1 - gp;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#134E4A', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#5f8a82';
        // mini pendulum: height above the lowest point drawn as a blue band
        var ox = 80, oy = 70, Ls = 120, amp = Math.max(th0, 0.6);
        var thv = th / th0 * amp, bx = ox + Ls * Math.sin(thv), by = oy + Ls * Math.cos(thv), low = oy + Ls;
        g.strokeStyle = mut; g.globalAlpha = 0.5; g.setLineDash([2, 5]); g.lineWidth = 1.5;
        g.beginPath(); g.arc(ox, oy, Ls, Math.PI / 2 - amp, Math.PI / 2 + amp); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        if (by < low - 1) { g.fillStyle = 'rgba(47,111,214,0.18)'; g.fillRect(14, by, 128, low - by); g.strokeStyle = '#2f6fd6'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 14, by); g.lineTo(bx + 14, low); g.stroke(); }
        g.strokeStyle = mut; g.lineWidth = 1; g.beginPath(); g.moveTo(14, low); g.lineTo(142, low); g.stroke();
        g.fillStyle = mut; g.fillRect(ox - 22, oy - 8, 44, 6);
        g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox, oy - 2); g.lineTo(bx, by); g.stroke();
        ball(g, bx, by, 10, gp > ke ? '#2f6fd6' : '#e0803a');
        g.font = '11px sans-serif'; g.fillStyle = mut; g.textAlign = 'center'; g.fillText('lowest point', 78, low + 16); g.fillText('(swing drawn larger)', 78, low + 30);
        // energy bars
        var base = h - 50, H = h - 112, top = base - H;
        [[gp, '#2f6fd6', '#7fb0ff', 'GPE'], [ke, '#e0803a', '#ffc08a', 'KE']].forEach(function (b, i) {
          var bx2 = 172 + i * 92, bw = 64, fh = H * Math.max(0, Math.min(1, b[0]));
          g.fillStyle = 'rgba(120,140,160,.16)'; bar(g, bx2, top, bw, H, 10); g.fill();
          if (fh > 1) {
            var gr = g.createLinearGradient(bx2, 0, bx2 + bw, 0); gr.addColorStop(0, b[2]); gr.addColorStop(0.45, b[1]); gr.addColorStop(1, b[1]);
            g.fillStyle = gr; bar(g, bx2, base - fh, bw, fh, 10); g.fill();
            g.fillStyle = 'rgba(255,255,255,.35)'; bar(g, bx2 + 6, base - fh + 4, 8, Math.max(0, fh - 8), 4); g.fill();
          }
          g.fillStyle = ink; g.font = 'bold 13px sans-serif'; g.fillText(b[3], bx2 + bw / 2, base + 20);
          g.font = 'bold 12px sans-serif'; if (fh > 28) { g.fillStyle = '#fff'; g.fillText(Math.round(b[0] * 100) + '%', bx2 + bw / 2 + 4, base - fh + 18); } else g.fillText(Math.round(b[0] * 100) + '%', bx2 + bw / 2, base - fh - 6);
        });
        g.strokeStyle = ink; g.globalAlpha = 0.7; g.setLineDash([6, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(160, top); g.lineTo(w - 14, top); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        g.fillStyle = ink; g.font = '11.5px sans-serif'; g.fillText('total energy (stays the same,', 264, top - 22); g.fillText('ignoring air resistance)', 264, top - 8);
        g.textAlign = 'left';
        return moving ? 'At the ends of the swing the bob stops for an instant: all its energy is stored by its height. At the bottom it moves fastest: the energy is kinetic.'
          : 'Press Start to release the bob. A heavier bob stores more energy, but it also needs more force to speed up, so the timing does not change.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
