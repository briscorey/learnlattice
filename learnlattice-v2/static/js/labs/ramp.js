/* Lab: Speed of a ball rolling down a ramp.
 * A solid ball rolls 1.00 m down a straight ramp. For a ball rolling without slipping, a = (5/7) g sin(theta),
 * g = 9.8 N/kg, sin(theta) = height / 1.00 m. Time t = sqrt(2 L / a); average speed = L / t.
 * Timing: hand stopwatch (random error, standard deviation 0.15 s) or light gates (to 0.01 s).
 */
(function (root) {
  'use strict';
  var L = 1.0, G = 9.8;
  function accel(hcm) { return 5 / 7 * G * (hcm / 100) / L; }
  function time(hcm) { return Math.sqrt(2 * L / accel(hcm)); }
  function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var MODEL = { accel: accel, time: time };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  var PX = 'rmp';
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
  function rbar(g, x, y, w, h, r) { r = Math.min(r, w / 2, Math.max(0, h) / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  root.LLLab.register('ramp', {
    title: 'Speed down a ramp',
    mode: 'timed', maxTime: 10, recordOnDone: true,
    controls: [
      { id: 'h', label: 'Height of the top of the ramp', type: 'range', min: 5, max: 50, step: 5, value: 20, unit: 'cm' },
      { id: 'timer', label: 'Timing with', type: 'select', value: 'hand', options: [{ v: 'hand', label: 'Hand stopwatch' }, { v: 'gates', label: 'Light gates' }] }
    ],
    init: function (p, r) { return { t: 0, err: p.timer === 'hand' ? gauss(r) * 0.15 : 0 }; },
    step: function (s, dt) { return { t: s.t + dt, err: s.err }; },
    done: function (s, p) { return s.t >= time(+p.h); },
    readings: function (s, p) {
      var T = time(+p.h), fin = s.t >= T, meas = fin ? Math.round(Math.max(0.1, T + s.err) * 100) / 100 : null;
      return { h: +p.h, timer: p.timer === 'hand' ? 'stopwatch' : 'light gates', t: meas, v: meas ? Math.round(L / meas * 100) / 100 : null };
    },
    readoutText: function (r) { return r.t == null ? 'Ball rolling…' : 'Time for 1.00 m: ' + r.t.toFixed(2) + ' s  ·  Average speed: ' + r.v.toFixed(2) + ' m/s'; },
    columns: [{ key: 'h', label: 'Height (cm)', dp: 0 }, { key: 'timer', label: 'Timed with' }, { key: 't', label: 'Time for 1.00 m (s)', dp: 2 }, { key: 'v', label: 'Average speed (m/s)', dp: 2 }],
    graph: { x: 'h', y: 'v', xLabel: 'Height of ramp (cm)', yLabel: 'Average speed (m/s)', groupBySeries: true, xMax: function () { return 50; }, yMax: function () { return 1.5; },
      series: function (p) { return p.timer === 'hand' ? 'hand stopwatch' : 'light gates'; } },
    notes: 'Model: a solid ball rolling without slipping down a 1.00 m ramp (a = 5/7 g sin θ). A hand stopwatch adds a random error of about ±0.15 s each time; light gates read to 0.01 s. Compare how much the two methods scatter.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, h = +p.h, x0 = 80, x1 = 540, yb = 350, yt = yb - h * 5, T = time(h), a = accel(h), i;
      function frac(t) { return t <= 0 ? 0 : Math.min(1, 0.5 * a * t * t / L); }
      var f = frac(s.t), slope = (yb - yt) / (x1 - x0), ang = Math.atan2(yb - yt, x1 - x0) * 180 / Math.PI;
      var d = room(g, { win: 262, wy: 22, ww: 124, wh: 78, clock: ctx.clock });
      grad(d, PX + '-plank', [[0, '#f3d9a4'], [0.4, '#dcb877'], [1, '#a77b42']], { v: 1 });
      var ballFill = sphere(d, PX + '-ball', '#e23b3b');
      // stack of books holding the top of the ramp
      var r = LLLab.rng(8), cols = ['#1F6FB2', '#C2410C', '#15803D', '#7E22CE', '#0E7490', '#A16207'], y = 360, k = 0;
      shadow(g, x0 - 8, 361, 46, 5);
      while (y > yt + 10 + 0.5 && k < 20) {
        var bh = Math.min(y - yt - 10, 14 + Math.round(r() * 8)), off = Math.round(r() * 8 - 4), bw = 62 + Math.round(r() * 8), col = cols[k % cols.length];
        S('rect', { x: x0 - 8 - bw / 2 + off, y: y - bh, width: bw, height: bh, rx: 2, fill: col }, g);
        S('rect', { x: x0 - 8 - bw / 2 + off, y: y - bh, width: bw, height: Math.min(3, bh / 3), rx: 1, fill: '#fff', 'fill-opacity': 0.3 }, g);
        if (bh > 9) S('rect', { x: x0 - 8 - bw / 2 + off + 8, y: y - bh / 2 - 1.5, width: bw * 0.35, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.55 }, g);
        S('rect', { x: x0 - 8 + bw / 2 + off - 5, y: y - bh, width: 5, height: bh, fill: '#fdf6e3', 'fill-opacity': 0.75 }, g);
        y -= bh; k++;
      }
      // height marker
      S('line', { x1: 24, x2: x0 - 44, y1: yt, y2: yt, stroke: '#A16207', 'stroke-dasharray': '3 3' }, g);
      S('line', { x1: 24, x2: x1, y1: yb, y2: yb, stroke: '#A16207', 'stroke-dasharray': '3 3', 'stroke-opacity': 0.5 }, g);
      if (yb - yt > 18) { arrow(g, 30, (yt + yb) / 2, 30, yt + 1, '#A16207', 2.2); arrow(g, 30, (yt + yb) / 2, 30, yb - 1, '#A16207', 2.2); }
      // the ramp: a thick plank with a groove
      shadow(g, x1 - 20, 362, 50, 4);
      S('path', { d: 'M' + x0 + ' ' + yt + 'L' + x1 + ' ' + yb + 'L' + x1 + ' ' + (yb + 10) + 'L' + x0 + ' ' + (yt + 10) + 'z', fill: 'url(#' + PX + '-plank)', stroke: '#8a6232', 'stroke-width': 1, filter: 'url(#ll-shadow)' }, g);
      for (i = 0; i < 3; i++) S('path', { d: 'M' + (x0 + 30 + i * 90) + ' ' + (yt + 4.5 + (30 + i * 90) * slope + i) + 'L' + (x0 + 160 + i * 120) + ' ' + (yt + 4 + (160 + i * 120) * slope + (i % 2)), stroke: '#8a6232', 'stroke-opacity': 0.35, 'stroke-width': 1 }, g);
      S('path', { d: 'M' + x0 + ' ' + yt + 'L' + x1 + ' ' + yb, stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.7 }, g);
      // distance marks along the ramp
      for (i = 0; i <= 4; i++) {
        var mx = x0 + i * (x1 - x0) / 4, my = yt + i * (yb - yt) / 4;
        S('line', { x1: mx, x2: mx, y1: my + 1, y2: my + 7, stroke: '#5b3d17', 'stroke-width': 1.4 }, g);
      }
      var tl = S('text', { x: 0, y: 0, transform: 'translate(' + ((x0 + x1) / 2 - Math.sin(ang * Math.PI / 180) * 26) + ' ' + ((yt + yb) / 2 + Math.cos(ang * Math.PI / 180) * 26) + ') rotate(' + ang + ')', 'text-anchor': 'middle', class: PX + '-mut', style: 'font-size:12px;font-weight:700' }, g);
      tl.textContent = '1.00 m of track';
      // finish flag
      S('line', { x1: x1 + 16, x2: x1 + 16, y1: 360, y2: 304, stroke: '#64748b', 'stroke-width': 2.5 }, g);
      S('rect', { x: x1 + 17, y: 304, width: 27, height: 18, fill: '#fff', stroke: '#334155', 'stroke-width': 1 }, g);
      for (i = 0; i < 6; i++) if ((i + Math.floor(i / 3)) % 2 === 0) S('rect', { x: x1 + 17 + (i % 3) * 9, y: 304 + Math.floor(i / 3) * 9, width: 9, height: 9, fill: '#111827' }, g);
      txt(g, x1 + 30, 298, 'finish', PX + '-mut', 'font-size:10.5px;font-weight:700');
      // light gates
      if (p.timer === 'gates') [x0 + 24, x1 - 24].forEach(function (gx, gi) {
        var gy = yt + (gx - x0) / (x1 - x0) * (yb - yt), bxNow = x0 + f * (x1 - x0), hit = s.t > 0 && Math.abs(bxNow - gx) < 13;
        S('rect', { x: gx - 16, y: gy - 64, width: 6, height: 62, rx: 2, fill: '#334155' }, g); S('rect', { x: gx + 10, y: gy - 64, width: 6, height: 62, rx: 2, fill: '#334155' }, g);
        S('rect', { x: gx - 18, y: gy - 70, width: 36, height: 10, rx: 4, fill: '#1e293b' }, g);
        S('circle', { cx: gx, cy: gy - 65, r: 2.6, fill: hit ? '#22c55e' : '#ef4444', filter: 'url(#ll-glow)' }, g);
        S('line', { x1: gx - 10, x2: gx + 10, y1: gy - 20, y2: gy - 20, stroke: hit ? '#ffd166' : '#ef4444', 'stroke-width': hit ? 3.5 : 2, filter: 'url(#ll-glow)', 'stroke-opacity': hit ? 1 : 0.8 }, g);
        txt(g, gx, gy - 76, 'gate ' + (gi + 1), PX + '-mut', 'font-size:10.5px;font-weight:700');
      });
      // the ball: trail, rolling stripe, speed arrow
      var rampLen = Math.hypot(x1 - x0, yb - yt);
      function pos(fr) { return [x0 + fr * (x1 - x0), yt + fr * (yb - yt) - 12]; }
      if (s.t > 0 && f < 1) for (i = 5; i >= 1; i--) { var tk = s.t - i * 0.045; if (tk > 0) { var gp = pos(frac(tk)); S('circle', { cx: gp[0], cy: gp[1], r: 12 - i * 0.6, fill: '#f87171', opacity: 0.28 * (1 - i / 6) }, g); } }
      var bp = pos(f), bx = bp[0], by = bp[1], rot = f * rampLen / 12 * 180 / Math.PI;
      S('ellipse', { cx: bx + 3, cy: by + 13, rx: 11, ry: 2.5, fill: '#000', 'fill-opacity': 0.18 }, g);
      S('circle', { cx: bx, cy: by, r: 12, fill: ballFill, filter: 'url(#ll-shadow)' }, g);
      var rg = S('g', { transform: 'rotate(' + rot + ' ' + bx + ' ' + by + ')' }, g);
      S('path', { d: 'M' + (bx - 11.5) + ' ' + (by - 3) + 'Q' + bx + ' ' + (by + 4) + ' ' + (bx + 11.5) + ' ' + (by - 3), fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-opacity': 0.85 }, rg);
      S('circle', { cx: bx, cy: by + 7, r: 1.8, fill: '#7f1d1d' }, rg);
      S('ellipse', { cx: bx - 4, cy: by - 5, rx: 3.5, ry: 2.4, fill: '#fff', 'fill-opacity': 0.75 }, g);
      if (s.t > 0 && f < 1) {
        var v = a * s.t, la = 12 + v * 26, ca = Math.cos(ang * Math.PI / 180), sa = Math.sin(ang * Math.PI / 180);
        arrow(g, bx + ca * 14, by + sa * 14 - 14, bx + ca * (14 + la), by + sa * (14 + la) - 14, '#16a34a', 3.5);
        txt(g, bx + ca * (20 + la) + 6, by + sa * (20 + la) - 20, 'speed', null, 'font-size:11px;font-weight:800;fill:#16a34a', 'start');
      }
      A.pill(g, x0 - 17, yt - 20, h + ' cm', '#A16207');
      var rd = this.readings(s, p), shown = (rd.t != null ? rd.t : Math.min(s.t, T)).toFixed(2) + ' s';
      lcdBox(g, d, 430, 60, 170, 96, shown, p.timer === 'hand' ? 'hand stopwatch' : 'light gate timer', { size: 28, col: p.timer === 'hand' ? null : '#1F6FB2' });
      A.pill(g, 515, 180, rd.t == null ? 'rolling…' : 'stopped at the bottom', rd.t == null ? '#0E7490' : '#15803D');
    },

    particles: {
      title: 'Energy view',
      legend: [{ color: '#2f6fd6', label: 'Gravitational potential' }, { color: '#e0803a', label: 'Kinetic (movement)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var f = Math.min(1, 0.5 * accel(+p.h) * s.t * s.t / L), base = h - 50, Hmax = h - 110, H = Hmax * (+p.h / 50);
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#667';
        // mini ramp with the ball's position
        var rx0 = 16, rx1 = 130, ryb = base, ryt = base - 20 - 120 * (+p.h / 50);
        g.fillStyle = 'rgba(214,180,120,.55)'; g.beginPath(); g.moveTo(rx0, ryt); g.lineTo(rx1, ryb); g.lineTo(rx0, ryb); g.closePath(); g.fill();
        g.strokeStyle = '#a77b42'; g.lineWidth = 2; g.beginPath(); g.moveTo(rx0, ryt); g.lineTo(rx1, ryb); g.stroke();
        var bx = rx0 + f * (rx1 - rx0), by = ryt + f * (ryb - ryt) - 7, gr = g.createRadialGradient(bx - 2, by - 3, 1, bx, by, 7);
        gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#e23b3b'); gr.addColorStop(1, '#7f1d1d'); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 7, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(47,111,214,.25)'; g.fillRect(rx1 + 4, by, 6, ryb - by);
        g.fillStyle = mut; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText('height left', 74, base + 20);
        [[1 - f, '#2f6fd6', '#8fb8ff', 'GPE'], [f, '#e0803a', '#ffc08a', 'KE']].forEach(function (b, i) {
          var bx2 = 170 + i * 96, bw = 66, fh = H * b[0];
          g.fillStyle = 'rgba(120,140,160,.16)'; rbar(g, bx2, base - Hmax, bw, Hmax, 10); g.fill();
          if (fh > 1) {
            var lg = g.createLinearGradient(bx2, 0, bx2 + bw, 0); lg.addColorStop(0, b[2]); lg.addColorStop(0.45, b[1]); lg.addColorStop(1, b[1]);
            g.fillStyle = lg; rbar(g, bx2, base - fh, bw, fh, 10); g.fill();
            g.fillStyle = 'rgba(255,255,255,.35)'; rbar(g, bx2 + 6, base - fh + 4, 8, Math.max(0, fh - 8), 4); g.fill();
          }
          g.fillStyle = ink; g.font = 'bold 13px sans-serif'; g.fillText(b[3], bx2 + bw / 2, base + 20);
        });
        g.strokeStyle = ink; g.globalAlpha = 0.6; g.setLineDash([6, 4]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(160, base - H); g.lineTo(w - 12, base - H); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        g.fillStyle = ink; g.font = '11.5px sans-serif'; g.fillText('energy stored at the top', 266, base - H - 8);
        g.textAlign = 'left';
        return 'A higher ramp stores more gravitational potential energy at the top, so the ball has more kinetic energy, and more speed, at the bottom.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
