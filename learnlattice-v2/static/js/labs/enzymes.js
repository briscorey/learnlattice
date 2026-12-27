/* Lab: How does temperature affect the enzyme catalase?
 * Potato catalase breaks down hydrogen peroxide: 2H2O2 -> 2H2O + O2. 5 cm3 of 3% H2O2 (0.0044 mol) gives up to
 * 0.0022 mol O2, about 53 cm3 at room conditions. Oxygen is collected in a gas syringe for 60 s.
 * Activity (illustrative): 2^((T - 20) / 10) for faster collisions x 1 / (1 + e^((T - 50) / 3)) for the share of
 * enzyme not yet denatured, x a pH factor exp(-((pH - 7) / 1.5)^2 / 2). Volume = 53 x (1 - e^(-k t)), k = 0.004 x activity.
 */
(function (root) {
  'use strict';
  var VMAX = 0.0044 / 2 * 24000;
  function active(T) { return 1 / (1 + Math.exp((T - 50) / 3)); }
  function activity(T, pH) { return Math.pow(2, (T - 20) / 10) * active(T) * Math.exp(-Math.pow((pH - 7) / 1.5, 2) / 2); }
  function volume(T, pH, t) { return VMAX * (1 - Math.exp(-0.004 * activity(T, pH) * t)); }
  var MODEL = { VMAX: VMAX, active: active, activity: activity, volume: volume };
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
  function dumbbell(g, x, y, a, r, col, h) {
    var dx = Math.cos(a) * r * 0.75, dy = Math.sin(a) * r * 0.75;
    if (h) { g.fillStyle = '#f1f5f9'; g.beginPath(); g.arc(x - dx * 2.1 + dy * 0.8, y - dy * 2.1 - dx * 0.8, r * 0.45, 0, 6.283); g.arc(x + dx * 2.1 - dy * 0.8, y + dy * 2.1 + dx * 0.8, r * 0.45, 0, 6.283); g.fill(); }
    ball(g, x - dx, y - dy, r, col); ball(g, x + dx, y + dy, r, col);
  }
  /* ---- end v1 art helpers ---- */
  root.LLLab.register('enzymes', {
    title: 'Enzymes and temperature',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'T', label: 'Temperature of the water bath', type: 'range', min: 10, max: 70, step: 10, value: 30, unit: '°C' },
      { id: 'pH', label: 'pH of the buffer', type: 'select', value: '7', options: [{ v: '4', label: 'pH 4' }, { v: '7', label: 'pH 7' }, { v: '10', label: 'pH 10' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s, p) { return { T: +p.T, pH: +p.pH, time: Math.round(s.t), vol: Math.round(volume(+p.T, +p.pH, s.t)) }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s of 60  ·  Oxygen collected: ' + r.vol + ' cm³'; },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'pH', label: 'pH', dp: 0 }, { key: 'vol', label: 'Oxygen in 60 s (cm³)', dp: 0 }],
    graph: { x: 'T', y: 'vol', xLabel: 'Temperature (°C)', yLabel: 'Oxygen collected in 60 s (cm³)', groupBySeries: true, xMax: function () { return 70; }, yMax: function () { return 40; },
      series: function (p) { return 'pH ' + p.pH; } },
    notes: 'Illustrative model of potato catalase: activity rises with temperature until the enzyme starts to denature (about 45 °C here), then falls fast. Real optimum temperatures vary with the source of the enzyme. Leave the potato and peroxide in the water bath for 5 minutes before mixing so both are at the test temperature.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = +p.T, v = volume(T, +p.pH, s.t), act = activity(T, +p.pH) * (s.t > 0 && s.t < 60 ? 1 : 0), cx = 170, t = (ctx && ctx.clock) || 0, dk = isDark(), i;
      var d = E(g, 'defs', {});
      grad(d, 'enz-coil', [[0, '#fff3c4', 0.9], [0.4, '#fb923c', 0.7], [1, '#ef4444', 0]], { radial: true });
      grad(d, 'enz-cube', [[0, '#fff7d6'], [1, '#e2c27a']]);
      room(g, d, 'enz', { shelf: [16, 66, 140] });
      shadow(g, 600, 361, 44, 4);
      A.stand(g, { x: 600, top: 70, arms: [{ y: 110, to: 560 }] });
      shadow(g, cx, 362, 122, 6);
      A.waterBath(g, { cx: cx, y: 358, w: 230, h: 150, T: T, inside: function () {
        // heater element glows more the hotter the bath
        var heat = Math.max(0, (T - 20) / 50);
        if (heat > 0) E(g, 'ellipse', { cx: cx, cy: 340, rx: 100, ry: 16, fill: 'url(#enz-coil)', 'fill-opacity': 0.25 + heat * 0.6 + Math.sin(t * 3) * 0.05 });
        var coil = ''; for (i = 0; i <= 20; i++) coil += (i ? 'L' : 'M') + (cx - 96 + i * 9.6) + ' ' + (342 + (i % 2 ? -5 : 5));
        E(g, 'path', { d: coil, stroke: heat > 0 ? mix('#94a3b8', '#f97316', heat) : '#94a3b8', 'stroke-width': 3, fill: 'none', 'stroke-linejoin': 'round' });
        // surface shimmer
        var wv = ''; for (i = 0; i <= 26; i++) wv += (i ? 'L' : 'M') + (cx - 105 + i * 8.1) + ' ' + (235 + Math.sin(i * 0.7 + t * 2.4) * 1.3);
        E(g, 'path', { d: wv, stroke: '#fff', 'stroke-opacity': 0.8, 'stroke-width': 2, fill: 'none' });
        if (T >= 50) A.bubbles(g, { x0: cx - 100, x1: cx + 100, y0: 336, y1: 240, n: (T - 40) / 4, t: t, seed: 9, r: 1.2, stroke: '#fff' });
        if (T <= 10) [[-80, 0.2], [70, -0.3], [88, 0.5]].forEach(function (c, j) { var bx = cx + c[0], by = 238 + Math.sin(t + j) * 1.5; E(g, 'rect', { x: bx - 10, y: by - 7, width: 20, height: 16, rx: 4, fill: '#f0f9ff', 'fill-opacity': 0.85, stroke: '#9cc9ec', transform: 'rotate(' + c[1] * 40 + ' ' + bx + ' ' + by + ')' }); });
        A.tube(g, { x: cx, top: 152, bot: 340, w: 46, level: 262, col: '#e6f2fb', op: 0.9, bung: true, inside: function () {
          for (var i = 0; i < 4; i++) { var qx = cx - 18 + i * 9, qy = 318 - (i % 2) * 6; E(g, 'rect', { x: qx, y: qy, width: 9, height: 9, rx: 2, fill: 'url(#enz-cube)', stroke: '#b9a26a' }); E(g, 'rect', { x: qx + 1.5, y: qy + 1.5, width: 3, height: 2, fill: '#fff', 'fill-opacity': 0.8 }); }
          A.bubbles(g, { x0: cx - 16, x1: cx + 16, y0: 320, y1: 266, n: Math.min(26, act * 5), t: s.t, seed: 2, stroke: '#cbd5e1' });
          // froth on top: taller while the reaction is fast
          var foam = Math.min(1, act / 3) + Math.min(0.4, v / 60), rf = LLLab.rng(5);
          for (var k = 0; k < Math.round(foam * 22); k++) E(g, 'circle', { cx: cx - 18 + rf() * 36, cy: 262 - rf() * foam * 26 + Math.sin(t * 4 + k) * 0.6, r: 2 + rf() * 2.6, fill: '#fff', 'fill-opacity': 0.92, stroke: '#cbd5e1', 'stroke-width': 0.6 });
        } });
      } });
      if (T >= 50) for (i = 0; i < 4; i++) { var ph = (t * 0.3 + i / 4) % 1, sx = cx - 80 + i * 50 + Math.sin(t + i) * 5; E(g, 'path', { d: 'M' + sx + ' ' + (206 - ph * 60) + 'c-8 -10 8 -16 0 -26c-8 -10 8 -16 0 -24', stroke: dk ? '#e2e8f0' : '#94a3b8', 'stroke-opacity': 0.45 * Math.sin(ph * Math.PI), 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }); }
      // thermostat knob and heater light
      E(g, 'circle', { cx: cx - 88, cy: 345, r: 8, fill: 'url(#ll-metal)', stroke: '#64748b' });
      E(g, 'line', { x1: cx - 88, y1: 345, x2: cx - 88 + Math.cos(-2.4 + T / 70 * 4.8) * 6, y2: 345 + Math.sin(-2.4 + T / 70 * 4.8) * 6, stroke: '#1e293b', 'stroke-width': 2 });
      E(g, 'circle', { cx: cx - 68, cy: 345, r: 3.5, fill: T > 20 ? '#ef4444' : '#38bdf8', filter: 'url(#ll-glow)' });
      A.pipe(g, 'M' + (cx + 8) + ' 140V110H330');
      // oxygen moving along the delivery tube while the reaction runs
      if (act > 0.05) for (i = 0; i < Math.min(6, Math.ceil(act * 2)); i++) { var q = (s.t * 0.9 + i / Math.min(6, Math.ceil(act * 2))) % 1, L = 30 + 152, pos = q * L, px = pos < 30 ? cx + 8 : cx + 8 + (pos - 30), py = pos < 30 ? 140 - pos : 110; E(g, 'circle', { cx: px, cy: py, r: 1.8, fill: '#e03a3a', 'fill-opacity': 0.8 }); }
      A.syringe(g, 330, 92, 230, v, 60);
      if (v >= 6) E(g, 'text', { x: 340 + Math.min(v, 60) / 60 * 210 / 2, y: 115, 'text-anchor': 'middle', style: 'font-size:12px;font-weight:800;fill:#1F6FB2' }, 'O₂');
      A.tag(g, cx - 10, 300, 40, 120, 'potato + hydrogen peroxide, pH ' + p.pH, '#A16207');
      A.tag(g, 450, 128, 450, 176, 'oxygen: ' + Math.round(v) + ' cm³', '#7E22CE');
      shadow(g, 470, 360, 58, 5);
      A.stopwatch(g, 470, 358, Math.min(60, s.t));
    },

    particles: {
      focus: { x: 170, y: 318, r: 22 },
      title: 'Enzyme view',
      legend: [{ color: '#2e8b57', label: 'Catalase (enzyme)' }, { color: '#e0803a', label: 'Hydrogen peroxide' }, { color: '#e03a3a', label: 'Oxygen' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 14; i++) ps.push({ x: r() * w, y: r() * h, a: r() * 6.28 }); return { ps: ps, r: r, out: [] }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var T = +p.T, den = 1 - active(T), cx = w / 2, cy = h / 2, r = P.r, sp = 30 * Math.pow(2, (T - 20) / 20), dk = cDark(cs), ph = Math.exp(-Math.pow((+p.pH - 7) / 1.5, 2) / 2);
        var bg = g.createRadialGradient(cx, cy, 30, cx, cy, 220);
        bg.addColorStop(0, rgba(T >= 50 ? '#f97316' : '#34d399', dk ? 0.12 : 0.10)); bg.addColorStop(1, rgba('#34d399', 0));
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        // the enzyme: a folded protein with an active-site notch on its right
        var notch = 0.5 * (1 - den), pts = [];
        for (var a = notch; a <= 6.283 - notch; a += 0.08) { var rad = 50 + den * 10 * Math.sin(a * 5 + s.t * 3) + 2.2 * Math.sin(a * 9); pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
        var body = mix('#2e8b57', '#8a9a7a', den), eg = g.createRadialGradient(cx - 18, cy - 20, 6, cx, cy, 62);
        eg.addColorStop(0, mix(body, '#ffffff', 0.45)); eg.addColorStop(0.6, body); eg.addColorStop(1, mix(body, '#000000', 0.3));
        g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
        g.fillStyle = eg; g.beginPath(); pts.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); });
        if (den < 0.9) g.lineTo(cx + 18 + den * 14, cy); g.closePath(); g.fill(); g.restore();
        // folds of the protein chain
        g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.lineCap = 'round';
        for (var k = 0; k < 3; k++) { g.beginPath(); g.arc(cx - 10, cy + (k - 1) * 18, 22 + k * 4, 2.2 + den * Math.sin(s.t * 2 + k), 4.6 + den); g.stroke(); }
        if (den < 0.9) {
          g.strokeStyle = '#fde047'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.lineTo(cx + 18 + den * 14, cy); g.lineTo(pts[0][0], pts[0][1]); g.stroke();
          cPill(g, cx - 8, cy + 3, den > 0.1 ? 'losing its shape' : 'active site →', 'rgba(0,0,0,.35)');
        } else cPill(g, cx, cy + 3, 'denatured', 'rgba(0,0,0,.4)');
        P.ps.forEach(function (o) {
          o.a += (r() - 0.5) * 0.6; o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
          if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < 8 || o.y > h - 8) o.a = -o.a;
          o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(8, Math.min(h - 8, o.y));
          var dx = o.x - (cx + 56), dy = o.y - cy;
          if (den < 0.9 && dx * dx + dy * dy < 400 && r() < 0.5 * ph * (1 - den)) { P.out.push({ x: o.x, y: o.y, life: 1, a: o.a }); o.x = r() < 0.5 ? 8 : w - 8; o.y = r() * h; }
          dumbbell(g, o.x, o.y, o.a, 4.6, '#e0803a', true);
        });
        P.out = P.out.filter(function (b) {
          b.life -= dt; b.y -= 40 * dt; b.a += dt * 3;
          g.strokeStyle = rgba('#e03a3a', 0.35 * b.life); g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y + 16); g.stroke();
          g.globalAlpha = Math.max(0, Math.min(1, b.life * 1.5)); dumbbell(g, b.x, b.y, b.a, 4.2, '#e03a3a'); g.globalAlpha = 1;
          return b.life > 0;
        });
        cPill(g, 8, 14, T + ' °C', T >= 50 ? '#C2410C' : T <= 20 ? '#0E7490' : '#15803D', '#fff', 'left');
        cPill(g, w - 8, 14, 'pH ' + p.pH, +p.pH === 7 ? '#15803D' : '#A16207', '#fff', 'right');
        return den > 0.1 && den < 0.9 ? 'Getting too hot: some of the enzyme is changing shape (denaturing). The rest still works for now.'
          : den >= 0.9 ? 'Too hot: the enzyme has changed shape (denatured), so the substrate no longer fits the active site.'
          : 'Substrate molecules that bump into the active site are broken down into water and oxygen. Warmer means more collisions each second.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
