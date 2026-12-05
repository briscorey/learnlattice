/* Lab: Diffusion in hot and cold water.
 * A drop of food colouring placed in the centre of a still dish of water (radius 4 cm). The colour spreads as
 * r = sqrt(4 D t). D here is an effective spreading rate fitted to classroom observations (about 5 minutes to
 * reach the edge at 20 degC; slow currents in the water add to true diffusion). It scales with temperature as
 * D(T) = D20 x (T / 293 K) x (viscosity at 20 degC / viscosity at T), the Stokes-Einstein relation.
 * Water viscosity (mPa s): 5 degC 1.52, 20 degC 1.00, 40 degC 0.65, 60 degC 0.47.
 */
(function (root) {
  'use strict';
  var D20 = 4 * 4 / (4 * 300), VISC = { 5: 1.52, 20: 1.00, 40: 0.65, 60: 0.47 }, EDGE = 4;
  function D(T) { return D20 * ((+T + 273) / 293) * (1.00 / VISC[T]); }
  function radius(T, t) { return Math.min(EDGE, Math.sqrt(4 * D(T) * t)); }
  function timeToEdge(T) { return EDGE * EDGE / (4 * D(T)); }
  var MODEL = { D: D, radius: radius, timeToEdge: timeToEdge, VISC: VISC, EDGE: EDGE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  /* ---- v1 art helpers ---- */
  function E(g, tag, a, txt) { var e = S(tag, a, g); if (txt != null) e.textContent = txt; return e; }
  function grad(d, id, stops, o) {
    o = o || {};
    var a = o.radial ? { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r || 0.5, fx: o.fx, fy: o.fy }
      : { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 };
    if (o.user) a.gradientUnits = 'userSpaceOnUse';
    var gr = S(o.radial ? 'radialGradient' : 'linearGradient', a, d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, gr); });
  }
  function isDark() { return typeof document !== 'undefined' && document.documentElement.classList.contains('dark'); }
  function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { var x = hexRgb(a), y = hexRgb(b); t = Math.max(0, Math.min(1, t)); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
  function rgba(h, al) { var c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; }
  function shadow(g, cx, cy, rx, ry, op) { E(g, 'ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || rx * 0.12, fill: '#0b1a2e', 'fill-opacity': op == null ? 0.2 : op }); }
  /* lab room: tiled wall, optional window (o.wx) and shelf (o.shelf = [x, y, w]); then the bench with wood grain */
  function room(g, d, pf, o) {
    o = o || {}; var dk = isDark(), by = o.by || 360;
    var pt = S('pattern', { id: pf + '-tile', width: 48, height: 30, patternUnits: 'userSpaceOnUse' }, d);
    S('rect', { x: 0.5, y: 0.5, width: 47, height: 29, rx: 3, fill: 'none', stroke: dk ? '#8fb3dd' : '#7aa0c4', 'stroke-opacity': dk ? 0.07 : 0.14 }, pt);
    E(g, 'rect', { x: 0, y: 0, width: 640, height: by, fill: 'url(#' + pf + '-tile)' });
    E(g, 'rect', { x: 0, y: by - 46, width: 640, height: 46, fill: dk ? '#000' : '#5b7fa3', 'fill-opacity': dk ? 0.12 : 0.06 });
    if (o.wx != null) {
      var wx = o.wx, wy = o.wy || 24, ww = o.ww || 150, wh = o.wh || 112;
      grad(d, pf + '-sky', dk ? [[0, '#0a1630'], [1, '#1f3a68']] : [[0, '#8fcaf5'], [0.7, '#d4ecfb'], [1, '#f3fafe']]);
      if (!o.noBeam) E(g, 'path', { d: 'M' + (wx + 6) + ' ' + (wy + wh) + 'L' + (wx + ww - 6) + ' ' + (wy + wh) + 'L' + (wx + ww - 70) + ' ' + by + 'L' + (wx - 130) + ' ' + by + 'z', fill: dk ? '#9cc1ff' : '#fff7d6', 'fill-opacity': dk ? 0.04 : 0.35 });
      E(g, 'rect', { x: wx - 7, y: wy - 7, width: ww + 14, height: wh + 14, rx: 6, fill: dk ? '#2a3a55' : '#ffffff', stroke: dk ? '#3c5070' : '#c9d8e6', 'stroke-width': 1.5 });
      E(g, 'rect', { x: wx, y: wy, width: ww, height: wh, rx: 2, fill: 'url(#' + pf + '-sky)' });
      if (dk) {
        E(g, 'circle', { cx: wx + ww * 0.74, cy: wy + 30, r: 11, fill: '#f4f1d6' }); E(g, 'circle', { cx: wx + ww * 0.74 + 5, cy: wy + 27, r: 10, fill: '#163059' });
        var rs = LLLab.rng(77); for (var i = 0; i < 9; i++) E(g, 'circle', { cx: wx + 8 + rs() * (ww - 16), cy: wy + 6 + rs() * (wh - 40), r: 0.6 + rs() * 0.9, fill: '#fff', 'fill-opacity': 0.5 + rs() * 0.5 });
      } else {
        E(g, 'circle', { cx: wx + ww * 0.75, cy: wy + 28, r: 14, fill: '#fff3b0', filter: 'url(#ll-glow)' });
        E(g, 'path', { d: 'M' + (wx + 14) + ' ' + (wy + 46) + 'q10 -12 22 -4q8 -10 20 -2q12 0 12 10h-56z', fill: '#fff', 'fill-opacity': 0.9 });
      }
      E(g, 'path', { d: 'M' + wx + ' ' + (wy + wh - 22) + 'q' + ww * 0.25 + ' -18 ' + ww * 0.5 + ' -6t' + ww * 0.5 + ' -8V' + (wy + wh) + 'H' + wx + 'z', fill: dk ? '#14304a' : '#9fd39b', 'fill-opacity': 0.9 });
      E(g, 'path', { d: 'M' + (wx + ww / 2) + ' ' + wy + 'v' + wh + 'M' + wx + ' ' + (wy + wh / 2) + 'h' + ww, stroke: dk ? '#2a3a55' : '#ffffff', 'stroke-width': 5 });
      E(g, 'rect', { x: wx - 14, y: wy + wh + 6, width: ww + 28, height: 7, rx: 3, fill: dk ? '#33465f' : '#e9eef4', stroke: dk ? '#405673' : '#cdd9e5' });
    }
    if (o.shelf) {
      var sx = o.shelf[0], sy = o.shelf[1], sw = o.shelf[2], cols = ['#C2410C', '#1F6FB2', '#15803D', '#A16207', '#7E22CE'];
      for (var j = 0; j < Math.floor(sw / 34); j++) {
        var bx = sx + 10 + j * 34, bh = 26 + (j * 7 % 12), c = cols[j % cols.length];
        E(g, 'rect', { x: bx, y: sy - bh, width: 20, height: bh, rx: 4, fill: c, 'fill-opacity': dk ? 0.55 : 0.75 });
        E(g, 'rect', { x: bx + 5, y: sy - bh - 7, width: 10, height: 8, rx: 2, fill: dk ? '#5b6673' : '#4c5562' });
        E(g, 'rect', { x: bx + 3, y: sy - bh + 8, width: 14, height: 9, rx: 1.5, fill: '#fff', 'fill-opacity': 0.85 });
      }
      E(g, 'rect', { x: sx, y: sy, width: sw, height: 7, rx: 2, fill: dk ? '#4a3d2c' : '#c7a77a' });
      E(g, 'path', { d: 'M' + (sx + 14) + ' ' + (sy + 7) + 'l8 12M' + (sx + sw - 14) + ' ' + (sy + 7) + 'l-8 12', stroke: dk ? '#4a3d2c' : '#a88a60', 'stroke-width': 3 });
    }
    LLLab.art.bench(g, by);
    for (var k = 0; k < 5; k++) E(g, 'path', { d: 'M0 ' + (by + 8 + k * 7) + 'C160 ' + (by + 5 + k * 7 + (k % 2) * 4) + ' 320 ' + (by + 11 + k * 7) + ' 640 ' + (by + 7 + k * 7), stroke: dk ? '#000' : '#7a5a30', 'stroke-opacity': dk ? 0.18 : 0.1, 'stroke-width': 1.2, fill: 'none' });
    E(g, 'rect', { x: 0, y: 392, width: 640, height: 8, fill: '#000', 'fill-opacity': dk ? 0.25 : 0.1 });
  }
  /* canvas helpers */
  function cDark(cs) { var w = cs && cs.getPropertyValue('--lab-well').trim(); if (!w || w[0] !== '#') return isDark(); var c = hexRgb(w); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) < 100; }
  function ball(g, x, y, r, col, al) {
    var gr = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.12, x, y, r);
    gr.addColorStop(0, mix(col, '#ffffff', 0.75)); gr.addColorStop(0.45, col); gr.addColorStop(1, mix(col, '#000000', 0.35));
    g.globalAlpha = al == null ? 1 : al; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.globalAlpha = 1;
  }
  function cPill(g, x, y, text, bg, fg, align) {
    g.font = 'bold 11px "Atkinson Hyperlegible", sans-serif'; var w = g.measureText(text).width + 14, l = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.fillStyle = bg; g.beginPath(); if (g.roundRect) g.roundRect(l, y - 9, w, 18, 9); else g.rect(l, y - 9, w, 18); g.fill();
    g.fillStyle = fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, l + w / 2, y + 0.5); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  }
  function cArrow(g, x1, y1, x2, y2, col, wd) {
    var a = Math.atan2(y2 - y1, x2 - x1), hl = 6 + wd * 1.6;
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * hl * 0.6, y2 - Math.sin(a) * hl * 0.6); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.45) * hl, y2 - Math.sin(a - 0.45) * hl); g.lineTo(x2 - Math.cos(a + 0.45) * hl, y2 - Math.sin(a + 0.45) * hl); g.closePath(); g.fill();
  }
  function sArrow(g, x1, y1, x2, y2, col, wd, op) {
    var a = Math.atan2(y2 - y1, x2 - x1), hl = 5 + wd * 1.8, o = op == null ? 1 : op;
    E(g, 'path', { d: 'M' + x1 + ' ' + y1 + 'L' + (x2 - Math.cos(a) * hl * 0.6) + ' ' + (y2 - Math.sin(a) * hl * 0.6), stroke: col, 'stroke-width': wd, 'stroke-linecap': 'round', 'stroke-opacity': o, fill: 'none' });
    E(g, 'path', { d: 'M' + x2 + ' ' + y2 + 'L' + (x2 - Math.cos(a - 0.5) * hl) + ' ' + (y2 - Math.sin(a - 0.5) * hl) + 'L' + (x2 - Math.cos(a + 0.5) * hl) + ' ' + (y2 - Math.sin(a + 0.5) * hl) + 'z', fill: col, 'fill-opacity': o });
  }
  /* ---- end v1 art helpers ---- */
  root.LLLab.register('diffusion', {
    title: 'Diffusion in hot and cold water',
    mode: 'timed', maxTime: 900, autoRecordEvery: 20,
    controls: [{ id: 'T', label: 'Water temperature', type: 'select', value: '20', options: [{ v: '5', label: '5 °C (iced)' }, { v: '20', label: '20 °C (room)' }, { v: '40', label: '40 °C (warm)' }, { v: '60', label: '60 °C (hot)' }] }],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    done: function (s, p) { return radius(p.T, s.t) >= EDGE; },
    readings: function (s, p) { return { T: +p.T, time: Math.round(s.t), r: Math.round(radius(p.T, s.t) * 10) / 10 }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Colour has spread ' + r.r.toFixed(1) + ' cm from the drop' + (r.r >= EDGE ? ' (reached the edge)' : ''); },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'r', label: 'Distance spread (cm)', dp: 1 }],
    graph: { x: 'time', y: 'r', xLabel: 'Time (s)', yLabel: 'Distance spread (cm)', groupBySeries: true, xMax: function () { return 300; }, yMax: function () { return 4; },
      series: function (p) { return p.T + ' °C'; } },
    notes: 'Model: the spreading rate is fitted to what classes usually see (about 5 minutes to reach the 4 cm edge at room temperature) and grows with temperature as real diffusion does. Measure with a ruler under the dish; the edge of a colour is never sharp, so decide a rule for where it ends and use it every time.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, cx = 220, cy = 172, R = 126, rr = radius(p.T, s.t) / EDGE * R, T = +p.T, t = (ctx && ctx.clock) || 0, dk = isDark(), i, k;
      var d = E(g, 'defs', {});
      var wIn = T >= 60 ? '#feeadc' : T >= 40 ? '#fdf0e4' : T <= 5 ? '#d3ebfb' : '#e8f3fb', wOut = T >= 60 ? '#f5cdb0' : T >= 40 ? '#f3dcc6' : T <= 5 ? '#a9d4f3' : '#c7e1f3';
      grad(d, 'dif-water', [[0, wIn], [0.85, wOut], [1, mix(wOut, '#5d8fb8', 0.25)]], { radial: true });
      grad(d, 'dif-rim', [[0, '#ffffff', 0.0], [0.86, '#dbeafe', 0.25], [0.94, '#ffffff', 0.85], [1, '#8fb3d3', 0.6]], { radial: true });
      grad(d, 'dif-dye', [[0, '#2a1f8f', 0.96], [0.3, '#3f35c8', 0.82], [0.65, '#5b4ee5', 0.45], [0.88, '#7d72f0', 0.16], [1, '#8b7cf6', 0]], { radial: true });
      grad(d, 'dif-ice', [[0, '#ffffff', 0.95], [1, '#bfe3fb', 0.55]], { x2: 1, y2: 1 });
      room(g, d, 'dif', { shelf: [528, 132, 104] });
      // dish on a white tile, seen from above
      E(g, 'rect', { x: cx - R - 22, y: cy - R - 22, width: 2 * R + 44, height: 2 * R + 44, rx: 18, fill: dk ? '#1c2a40' : '#ffffff', stroke: dk ? '#2c3e5a' : '#d7e3ee', filter: 'url(#ll-shadow)' });
      E(g, 'circle', { cx: cx + 4, cy: cy + 7, r: R + 10, fill: '#0b1a2e', 'fill-opacity': 0.16 });
      E(g, 'circle', { cx: cx, cy: cy, r: R, fill: 'url(#dif-water)' });
      // caustic shimmer on the water
      for (i = 0; i < 5; i++) {
        var a0 = i * 1.3 + t * 0.15, rad = R * (0.35 + 0.12 * i);
        E(g, 'path', { d: 'M' + (cx + Math.cos(a0) * rad) + ' ' + (cy + Math.sin(a0) * rad) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (cx + Math.cos(a0 + 0.7) * rad) + ' ' + (cy + Math.sin(a0 + 0.7) * rad), stroke: '#fff', 'stroke-opacity': 0.25 + 0.15 * Math.sin(t * 1.5 + i), 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' });
      }
      // the dye cloud: its edge sits at the modelled radius
      if (rr > 1) {
        E(g, 'circle', { cx: cx, cy: cy, r: Math.max(6, rr * 1.12), fill: 'url(#dif-dye)' });
        for (k = 0; k < 7; k++) {
          var ba = k * 0.8976 + t * 0.06 * (k % 2 ? 1 : -1), L = Math.max(6, rr * (0.85 + 0.15 * Math.sin(k * 2.1 + t * 0.4)));
          var x1 = cx + Math.cos(ba) * L * 0.25, y1 = cy + Math.sin(ba) * L * 0.25, x2 = cx + Math.cos(ba + 0.5) * L, y2 = cy + Math.sin(ba + 0.5) * L;
          E(g, 'path', { d: 'M' + x1 + ' ' + y1 + 'Q' + (cx + Math.cos(ba + 0.15) * L * 0.75) + ' ' + (cy + Math.sin(ba + 0.15) * L * 0.75) + ' ' + x2 + ' ' + y2, stroke: '#3f35c8', 'stroke-opacity': 0.22, 'stroke-width': Math.max(2, rr * 0.09), 'stroke-linecap': 'round', fill: 'none' });
        }
      }
      E(g, 'circle', { cx: cx, cy: cy, r: 5, fill: '#2a1f8f' });
      // ice cubes in cold water, steam over warm water
      if (T <= 5) [[-88, -40, 0.3], [70, -76, -0.4], [60, 78, 0.8]].forEach(function (c, j) {
        var bx = cx + c[0] + Math.sin(t * 0.5 + j) * 2, by = cy + c[1] + Math.cos(t * 0.4 + j) * 2;
        E(g, 'rect', { x: bx - 13, y: by - 13, width: 26, height: 26, rx: 6, fill: 'url(#dif-ice)', stroke: '#9cc9ec', 'stroke-width': 1.5, transform: 'rotate(' + (c[2] * 57 + Math.sin(t * 0.3 + j) * 4) + ' ' + bx + ' ' + by + ')' });
        E(g, 'path', { d: 'M' + (bx - 7) + ' ' + (by - 6) + 'l8 -2', stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
      });
      if (T >= 40) for (k = 0; k < (T >= 60 ? 6 : 3); k++) {
        var ph = (t * 0.25 + k / (T >= 60 ? 6 : 3)) % 1, sx = cx - 90 + k * 36 + Math.sin(t + k) * 6, sy = cy + 60 - ph * 150;
        E(g, 'path', { d: 'M' + sx + ' ' + sy + 'c-10 -12 10 -20 0 -32c-10 -12 10 -20 0 -30', stroke: '#fff', 'stroke-opacity': 0.55 * Math.sin(ph * Math.PI), 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' });
      }
      E(g, 'circle', { cx: cx, cy: cy, r: R + 8, fill: 'url(#dif-rim)', stroke: '#9cbfdc', 'stroke-width': 3 });
      E(g, 'circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: '#9cbfdc', 'stroke-width': 1.2, 'stroke-opacity': 0.8 });
      E(g, 'path', { d: 'M' + (cx - R * 0.7) + ' ' + (cy - R * 0.55) + 'a' + R + ' ' + R + ' 0 0 1 ' + R * 0.9 + ' -' + R * 0.32, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.8 });
      // dropper: hovering with a drop before the start, lifted away afterwards
      var up = s.t > 0 ? Math.min(1, s.t / 3) : 0, dx0 = cx + 2 + up * 60, dy0 = cy - 30 - up * 70;
      E(g, 'path', { d: 'M' + (dx0 - 4) + ' ' + dy0 + 'l-2 -46h12l-2 46z', fill: 'url(#ll-glass)', stroke: 'var(--lab-glass)', 'stroke-width': 1.5 });
      E(g, 'path', { d: 'M' + (dx0 - 3) + ' ' + (dy0 - 2) + 'l-1 -18h8l-1 18z', fill: '#4f46e5', 'fill-opacity': 0.8 });
      E(g, 'rect', { x: dx0 - 9, y: dy0 - 72, width: 18, height: 26, rx: 8, fill: '#B91C1C' });
      if (s.t === 0) { var dp = (t * 0.7) % 1; E(g, 'path', { d: 'M' + (dx0 + 0) + ' ' + (dy0 + 2 + dp * 20) + 'q-4 6 0 8q4 -2 0 -8z', fill: '#4f46e5', 'fill-opacity': 1 - dp * 0.6 }); }
      // ruler under the dish and the measured spread
      E(g, 'rect', { x: cx - 8, y: cy + R + 14, width: R + 22, height: 32, rx: 4, fill: '#fde68a', stroke: '#ca8a04', filter: 'url(#ll-shadow)' });
      E(g, 'rect', { x: cx - 6, y: cy + R + 15, width: R + 18, height: 5, rx: 2, fill: '#fff', 'fill-opacity': 0.45 });
      for (var c = 0; c <= 20; c++) { var x = cx + c / 20 * R; E(g, 'line', { x1: x, x2: x, y1: cy + R + 14, y2: cy + R + 14 + (c % 5 ? 7 : 13), stroke: '#713f12', 'stroke-width': 1 }); if (c % 5 === 0) E(g, 'text', { x: x, y: cy + R + 40, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:700;fill:#713f12' }, c / 5 + ''); }
      E(g, 'line', { x1: cx, x2: cx + rr, y1: cy, y2: cy, stroke: '#fff', 'stroke-width': 5, 'stroke-opacity': 0.7 });
      E(g, 'line', { x1: cx, x2: cx + rr, y1: cy, y2: cy, stroke: '#7E22CE', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' });
      if (rr > 4) { E(g, 'line', { x1: cx + rr, x2: cx + rr, y1: cy - 8, y2: cy + 8, stroke: '#7E22CE', 'stroke-width': 2.5 }); E(g, 'line', { x1: cx + rr, x2: cx + rr, y1: cy + 9, y2: cy + R + 14, stroke: '#7E22CE', 'stroke-width': 1.2, 'stroke-dasharray': '2 3', 'stroke-opacity': 0.8 }); }
      A.thermometer(g, 480, 90, 300, (T + 5) / 60, T + ' °C water');
      shadow(g, 560, 360, 58, 5);
      A.stopwatch(g, 560, 358, s.t);
      A.tag(g, cx, cy, 40, 30, 'one drop of dye', '#4f46e5');
    },

    particles: {
      focus: { x: 240, y: 172, r: 26 },
      legend: [{ color: '#5b4ee5', label: 'Dye particle' }, { color: '#9cc3e4', label: 'Water molecule' }],
      init: function (p, w, h, r) {
        var ps = []; for (var i = 0; i < 70; i++) ps.push({ x: r() * w, y: r() * h, dye: false });
        for (i = 0; i < 24; i++) ps.push({ x: w / 2 + (r() - 0.5) * 20, y: h / 2 + (r() - 0.5) * 20, dye: true, tr: [] });
        return { ps: ps, r: r };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var step = 26 * Math.sqrt(D(p.T) / D(20)) * (s.t > 0 ? 1 : 0.15), r = P.r, dk = cDark(cs), T = +p.T, mx = 0, my = 0, nd = 0;
        // warm or cold tint of the water
        var bg = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 220);
        bg.addColorStop(0, rgba(T >= 40 ? '#fb923c' : T <= 5 ? '#38bdf8' : '#60a5fa', dk ? 0.10 : 0.10)); bg.addColorStop(1, rgba('#60a5fa', 0));
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        P.ps.forEach(function (o) {
          var a = r() * 6.283; o.x += Math.cos(a) * step * dt * 3; o.y += Math.sin(a) * step * dt * 3;
          o.x = Math.max(6, Math.min(w - 6, o.x)); o.y = Math.max(6, Math.min(h - 6, o.y));
          if (o.dye) { o.tr.push([o.x, o.y]); if (o.tr.length > 7) o.tr.shift(); mx += o.x; my += o.y; nd++; }
        });
        // a soft glow where the dye is most concentrated
        mx /= nd; my /= nd;
        var cg = g.createRadialGradient(mx, my, 4, mx, my, 120);
        cg.addColorStop(0, rgba('#5b4ee5', dk ? 0.28 : 0.18)); cg.addColorStop(1, rgba('#5b4ee5', 0));
        g.fillStyle = cg; g.fillRect(0, 0, w, h);
        P.ps.forEach(function (o) { if (!o.dye) ball(g, o.x, o.y, 4, dk ? '#8fb8de' : '#9cc3e4', dk ? 0.75 : 0.9); });
        P.ps.forEach(function (o) {
          if (!o.dye) return;
          for (var i = 1; i < o.tr.length; i++) { g.strokeStyle = rgba('#7d72f0', i / o.tr.length * 0.5); g.lineWidth = 1 + i * 0.4; g.beginPath(); g.moveTo(o.tr[i - 1][0], o.tr[i - 1][1]); g.lineTo(o.tr[i][0], o.tr[i][1]); g.stroke(); }
          ball(g, o.x, o.y, 5.5, '#5b4ee5');
        });
        cPill(g, 8, 14, T + ' °C water', T >= 40 ? '#C2410C' : T <= 5 ? '#0E7490' : '#1F6FB2', '#fff', 'left');
        var sp = Math.sqrt(D(p.T) / D(20)), bw = Math.round(30 * sp);
        cPill(g, w - 8, 14, 'particle speed', dk ? '#334155' : '#475569', '#fff', 'right');
        g.fillStyle = rgba(dk ? '#94a3b8' : '#64748b', 0.3); g.fillRect(w - 92, 28, 84, 6);
        g.fillStyle = T >= 40 ? '#f97316' : T <= 5 ? '#38bdf8' : '#60a5fa'; g.fillRect(w - 92, 28, Math.min(84, bw * 1.4), 6);
        return 'Every particle moves at random, bumping into others. Dye spreads from where there is a lot of it to where there is little. In hotter water the particles move faster, so it spreads sooner.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
