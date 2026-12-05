/* Lab: How does light intensity affect the rate of photosynthesis in pondweed?
 * Count oxygen bubbles for 1 minute. Model (illustrative, for school use):
 *   relative light intensity I = (10 / d)^2   (inverse square law; I = 1 at 10 cm)
 *   light-limited rate = 60 x I / (I + 1) bubbles per minute
 *   rate = min(light-limited rate, carbon dioxide limit) x temperature factor
 *   carbon dioxide limit (sodium hydrogencarbonate added): none 8, a little 20, plenty 45 bubbles per minute
 *   temperature factor: 15 degC 0.6, 25 degC 1.0, 35 degC 1.2, 45 degC 0.3 (enzymes start to denature)
 * Bubbles are counted as a random (Poisson) process, so repeat counts differ.
 */
(function (root) {
  'use strict';
  var CO2 = { none: 8, low: 20, high: 45 }, TEMP = { 15: 0.6, 25: 1.0, 35: 1.2, 45: 0.3 };
  function intensity(d) { return (10 / d) * (10 / d); }
  function rate(p) {
    var I = intensity(+p.d), light = 60 * I / (I + 1);
    return Math.min(light, CO2[p.co2]) * TEMP[p.temp];
  }
  function limiting(p) {
    var I = intensity(+p.d), light = 60 * I / (I + 1);
    if (+p.temp === 45) return 'temperature (too hot)';
    return light < CO2[p.co2] ? 'light' : 'carbon dioxide';
  }
  var MODEL = { CO2: CO2, TEMP: TEMP, intensity: intensity, rate: rate, limiting: limiting };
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
  /* a strand of pondweed (Elodea): stem from (x, y) with whorls of small leaves, swaying by sw */
  function weed(g, x, y, len, lean, sw, col, leaf) {
    var tx = x + lean + sw, ty = y - len, mx = x + lean * 0.4 + sw * 0.5, my = y - len * 0.55;
    E(g, 'path', { d: 'M' + x + ' ' + y + 'Q' + mx + ' ' + my + ' ' + tx + ' ' + ty, stroke: col, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' });
    for (var i = 1; i <= 7; i++) {
      var u = i / 7.4, bx = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * tx, by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * ty, L = 13 - i * 0.9;
      E(g, 'path', { d: 'M' + bx + ' ' + by + 'q' + (-L * 0.6) + ' ' + (-L * 0.2) + ' ' + (-L) + ' ' + (-L * 0.75) + 'q' + (L * 0.6) + ' ' + (L * 0.1) + ' ' + L + ' ' + (L * 0.75) + 'zM' + bx + ' ' + by + 'q' + (L * 0.6) + ' ' + (-L * 0.2) + ' ' + L + ' ' + (-L * 0.75) + 'q' + (-L * 0.6) + ' ' + (L * 0.1) + ' ' + (-L) + ' ' + (L * 0.75) + 'z', fill: leaf });
    }
  }
  /* ---- end v1 art helpers ---- */
  root.LLLab.register('photosynthesis', {
    title: 'Photosynthesis in pondweed',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'd', label: 'Distance from lamp to pondweed', type: 'range', min: 5, max: 50, step: 5, value: 10, unit: 'cm' },
      { id: 'co2', label: 'Sodium hydrogencarbonate (carbon dioxide)', type: 'select', value: 'high', options: [{ v: 'none', label: 'None added' }, { v: 'low', label: 'A little' }, { v: 'high', label: 'Plenty' }] },
      { id: 'temp', label: 'Water temperature', type: 'select', value: '25', options: [{ v: '15', label: '15 °C' }, { v: '25', label: '25 °C' }, { v: '35', label: '35 °C' }, { v: '45', label: '45 °C' }] }
    ],
    init: function (p, r) { return { t: 0, n: 0, next: 0, r: r, bubbles: [] }; },
    step: function (s, dt, p) {
      var lam = rate(p) / 60, n = s.n, next = s.next, t = s.t + dt, bubbles = s.bubbles;
      if (!next) next = -Math.log(Math.max(1e-9, s.r())) / Math.max(lam, 1e-6);
      while (next <= t && lam > 0) { n += 1; bubbles = bubbles.concat([t]).slice(-12); next += -Math.log(Math.max(1e-9, s.r())) / lam; }
      return { t: t, n: n, next: next, r: s.r, bubbles: bubbles };
    },
    readings: function (s, p) { return { d: +p.d, I: Math.round(intensity(+p.d) * 100) / 100, co2: p.co2, temp: +p.temp, time: Math.round(s.t), count: s.n }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s of 60  ·  Bubbles counted: ' + r.count; },
    columns: [{ key: 'd', label: 'Distance (cm)', dp: 0 }, { key: 'I', label: 'Light intensity (relative)', dp: 2 }, { key: 'co2', label: 'NaHCO₃' }, { key: 'temp', label: 'Temp (°C)', dp: 0 }, { key: 'count', label: 'Bubbles per minute', dp: 0 }],
    graph: { x: 'd', y: 'count', xLabel: 'Distance from the lamp (cm)', yLabel: 'Bubbles per minute', groupBySeries: true, xMax: function () { return 50; }, yMax: function () { return 50; },
      series: function (p) { return { none: 'no NaHCO₃', low: 'a little NaHCO₃', high: 'plenty of NaHCO₃' }[p.co2] + ', ' + p.temp + ' °C'; } },
    notes: 'Illustrative model, not measured data. Light intensity falls with the square of the distance: twice as far means a quarter of the light. Bubbles come at random moments, so two counts at the same distance differ; repeat each distance and take a mean.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, d = +p.d, tubeX = 420, lampX = tubeX - 60 - d * 5.2, glow = Math.min(1, intensity(d) / 4), t = (ctx && ctx.clock) || 0, dk = isDark(), i;
      var df = E(g, 'defs', {});
      grad(df, 'pho-beam', [[0, '#fff3a0', 0.25 + glow * 0.55], [1, '#ffe680', 0.04 + glow * 0.12]], { x2: 1, y2: 0 });
      grad(df, 'pho-shade', [[0, '#f97316'], [1, '#9a3412']], { x2: 1, y2: 1 });
      grad(df, 'pho-bulb', [[0, '#ffffff'], [0.4, '#fff7c2'], [1, '#fde047', 0]], { radial: true });
      grad(df, 'pho-pool', [[0, '#fff3a0', 0.25 + glow * 0.45], [1, '#fff3a0', 0]], { radial: true });
      room(g, df, 'pho', { shelf: [20, 74, 120] });
      E(g, 'rect', { x: 0, y: 0, width: 640, height: 360, fill: '#0b1a2e', 'fill-opacity': dk ? 0.18 : 0.06 });
      // light beam from the lamp onto the pondweed
      E(g, 'path', { d: 'M' + (lampX + 8) + ' 172L' + (tubeX - 46) + ' 132V350L' + (lampX + 16) + ' 210z', fill: 'url(#pho-beam)' });
      for (i = 0; i < 4; i++) { var fl = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); E(g, 'line', { x1: lampX + 14, y1: 186 + i * 6, x2: tubeX - 50, y2: 160 + i * 52, stroke: '#fde047', 'stroke-opacity': (0.12 + glow * 0.3) * fl, 'stroke-width': 2 }); }
      E(g, 'ellipse', { cx: lampX + 40, cy: 362, rx: 70, ry: 7, fill: 'url(#pho-pool)' });
      // desk lamp with a jointed arm
      shadow(g, lampX - 10, 361, 36, 4);
      E(g, 'rect', { x: lampX - 40, y: 348, width: 60, height: 12, rx: 5, fill: '#334155' });
      E(g, 'rect', { x: lampX - 36, y: 349, width: 52, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.25 });
      E(g, 'path', { d: 'M' + (lampX - 12) + ' 350L' + (lampX - 30) + ' 250L' + (lampX - 8) + ' 196', fill: 'none', stroke: '#475569', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      E(g, 'path', { d: 'M' + (lampX - 12) + ' 350L' + (lampX - 30) + ' 250L' + (lampX - 8) + ' 196', fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': 0.7 });
      [[lampX - 30, 250], [lampX - 12, 350]].forEach(function (j) { E(g, 'circle', { cx: j[0], cy: j[1], r: 5, fill: '#1e293b', stroke: '#94a3b8', 'stroke-width': 1.5 }); });
      E(g, 'circle', { cx: lampX + 8, cy: 192, r: 26 + glow * 10 + Math.sin(t * 9) * 0.6, fill: 'url(#pho-bulb)' });
      E(g, 'path', { d: 'M' + (lampX - 28) + ' 170l38 -10l18 44l-38 10z', fill: 'url(#pho-shade)' });
      E(g, 'path', { d: 'M' + (lampX - 24) + ' 172l30 -8', stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 2, 'stroke-linecap': 'round' });
      E(g, 'circle', { cx: lampX + 8, cy: 192, r: 9, fill: '#fffbe0', filter: 'url(#ll-glow)' });
      // metre rule on the bench: 1 cm = 5.2 px from the pondweed
      var r0 = tubeX - 60;
      E(g, 'rect', { x: lampX - 14, y: 366, width: r0 - lampX + 18, height: 14, rx: 2, fill: '#fde68a', stroke: '#ca8a04' });
      for (var c = 0; c <= d; c++) { var rx = r0 - c * 5.2; E(g, 'line', { x1: rx, x2: rx, y1: 366, y2: 366 + (c % 5 ? 4 : 8), stroke: '#713f12', 'stroke-width': 1 }); }
      E(g, 'path', { d: 'M' + (lampX - 10) + ' 360v24M' + r0 + ' 360v24', stroke: dk ? '#e2e8f0' : '#1e293b', 'stroke-width': 2 });
      A.pill(g, (lampX + tubeX - 70) / 2, 388 - 26, d + ' cm', '#A16207');
      // beaker of water with swaying pondweed, funnel and collecting tube
      shadow(g, tubeX + 20, 361, 82, 6);
      A.beaker(g, { x: tubeX + 20, y: 358, w: 150, h: 230, level: 0.9, col: p.temp === '45' ? '#f3c3a8' : p.temp === '15' ? '#a9d4f3' : '#bfe0f7', op: 0.6, marks: false, inside: function () {
        E(g, 'ellipse', { cx: tubeX - 30, cy: 250, rx: 26, ry: 90, fill: '#fff6b0', 'fill-opacity': 0.08 + glow * 0.22 });
        var wv = ''; for (i = 0; i <= 18; i++) wv += (i ? 'L' : 'M') + (tubeX - 52 + i * 8) + ' ' + (153 + Math.sin(i * 0.8 + t * 2) * 1.2);
        E(g, 'path', { d: wv, stroke: '#fff', 'stroke-opacity': 0.8, 'stroke-width': 2, fill: 'none' });
        for (i = 0; i < 7; i++) weed(g, tubeX + 4 + i * 2, 344, 40 + (i * 13 % 22), -30 + i * 10, Math.sin(t * 0.9 + i) * 3, i % 2 ? '#1f7a45' : '#2e8b57', i % 2 ? '#3fa46a' : '#5cc27e');
        E(g, 'path', { d: 'M' + (tubeX - 34) + ' 346l44 -64l44 64', fill: 'url(#ll-glass)', stroke: '#7aa6c9', 'stroke-width': 2 });
        E(g, 'path', { d: 'M' + (tubeX + 2) + ' 282v-150h16v150', fill: 'url(#ll-glass)', stroke: '#7aa6c9', 'stroke-width': 2 });
        s.bubbles.forEach(function (bt) { var age = s.t - bt; if (age > 1.6) return; E(g, 'circle', { cx: tubeX + 10 + Math.sin(age * 9) * 1.5, cy: 285 - age * 80, r: 3.4 + age * 0.4, fill: 'url(#ll-bubble)', stroke: '#7fb6e0' }); });
        E(g, 'rect', { x: tubeX + 3, y: 133, width: 14, height: Math.min(40, s.n * 0.6), fill: '#fff', 'fill-opacity': 0.85 });
        A.thermometer(g, tubeX + 70, 170, 330, (+p.temp - 5) / 45);
      } });
      A.pill(g, tubeX + 70, 152, p.temp + ' °C', +p.temp >= 45 ? '#C2410C' : '#0E7490');
      A.tag(g, tubeX - 10, 320, 600, 300, 'pondweed', '#15803D');
      A.tag(g, tubeX + 18, 150, 600, 100, 'oxygen collects', '#7E22CE');
      shadow(g, 572, 252, 58, 5);
      A.stopwatch(g, 572, 250, Math.min(60, s.t));
    },

    particles: {
      focus: { x: 420, y: 300, r: 22 },
      title: 'Inside a leaf cell',
      legend: [{ color: '#f2c230', label: 'Light' }, { color: '#6b7280', label: 'CO₂' }, { color: '#3b82c4', label: 'H₂O' }, { color: '#e03a3a', label: 'O₂ (the bubbles)' }, { color: '#2e8b57', label: 'Chloroplast' }],
      init: function (p, w, h, r) { return { r: r, acc: 0, fx: [], ph: [] }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var r = P.r, cx = w / 2, cy = h / 2 + 10, rt = rate(p), I = intensity(+p.d), dk = cDark(cs), tt = s.t, i, k;
        // cell wall, cytoplasm, vacuole and small chloroplasts
        g.save();
        g.fillStyle = dk ? 'rgba(74,160,100,.22)' : 'rgba(120,190,120,.22)'; g.strokeStyle = dk ? '#6fbf7f' : '#4c8a3a'; g.lineWidth = 7;
        g.beginPath(); if (g.roundRect) g.roundRect(cx - 160, cy - 112, 320, 214, 38); else g.rect(cx - 160, cy - 112, 320, 214); g.fill(); g.stroke();
        g.strokeStyle = dk ? 'rgba(160,230,170,.5)' : 'rgba(46,139,87,.5)'; g.lineWidth = 1.5; g.beginPath(); if (g.roundRect) g.roundRect(cx - 152, cy - 104, 304, 198, 32); g.stroke();
        g.fillStyle = dk ? 'rgba(120,180,240,.10)' : 'rgba(150,200,240,.25)'; g.beginPath(); g.ellipse(cx + 70, cy + 40, 62, 40, 0.2, 0, 6.283); g.fill();
        g.fillStyle = dk ? 'rgba(180,140,220,.5)' : 'rgba(126,34,206,.25)'; g.beginPath(); g.arc(cx - 110, cy + 58, 18, 0, 6.283); g.fill();
        var spots = [[-120, -70], [-60, -84], [40, -86], [110, -70], [130, 10], [-130, 0], [10, 78], [-60, 76]];
        spots.forEach(function (q, j) { var gx = cx + q[0] + Math.sin(tt * 0.5 + j) * 2, gy = cy + q[1]; var gg = g.createRadialGradient(gx - 4, gy - 3, 2, gx, gy, 14); gg.addColorStop(0, '#7fd18f'); gg.addColorStop(1, '#1f7a45'); g.fillStyle = gg; g.beginPath(); g.ellipse(gx, gy, 14, 8, j, 0, 6.283); g.fill(); });
        // the main chloroplast with stacked grana
        var cg = g.createRadialGradient(cx - 18, cy - 12, 6, cx, cy, 66);
        cg.addColorStop(0, '#79cf8c'); cg.addColorStop(0.6, '#2e8b57'); cg.addColorStop(1, '#17603a');
        g.shadowColor = 'rgba(46,139,87,' + (0.3 + Math.min(0.6, I * 0.15)) + ')'; g.shadowBlur = 8 + Math.min(18, I * 4);
        g.fillStyle = cg; g.beginPath(); g.ellipse(cx, cy, 62, 34, 0, 0, 6.283); g.fill(); g.shadowBlur = 0;
        for (k = 0; k < 5; k++) for (i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#0f5132' : '#14683f'; g.fillRect(cx - 44 + k * 20, cy - 10 + i * 5, 12, 3.5); }
        g.restore();
        cPill(g, cx, cy + 46, 'chloroplast', 'rgba(21,128,61,.85)');
        // light: wavy photons, more when the lamp is closer
        var rays = Math.min(12, Math.round(2 + I * 2.5));
        g.strokeStyle = '#f2c230'; g.lineWidth = 2.5; g.lineCap = 'round';
        for (i = 0; i < rays; i++) {
          var x0 = 30 + i * (w - 60) / rays, ph = (tt * 2 + i * 0.3) % 1, y0 = 6 + ph * 50;
          g.globalAlpha = 1 - ph * 0.6; g.beginPath();
          for (k = 0; k <= 12; k++) { var u = k / 12; g[k ? 'lineTo' : 'moveTo'](x0 + u * 12 + Math.sin(u * 12) * 2.5, y0 + u * 22); }
          g.stroke(); ball(g, x0 + 12, y0 + 22, 2.5, '#f2c230');
        }
        g.globalAlpha = 1;
        // reactions at the current rate: CO2 and H2O in, O2 out
        P.acc += dt * rt / 6;
        while (P.acc > 1) { P.acc -= 1; P.fx.push({ life: 1.2, x: cx + (r() - 0.5) * 80, y: cy + (r() - 0.5) * 40 }); }
        P.fx = P.fx.filter(function (f) {
          f.life -= dt; var k2 = 1 - f.life / 1.2, ax = f.x - 70 * (1 - k2), bx = f.x + 70 * (1 - k2);
          if (k2 < 0.95) {
            ball(g, ax - 5, f.y, 3, '#9ca3af'); ball(g, ax + 5, f.y, 3, '#9ca3af'); ball(g, ax, f.y, 4, '#4b5563');
            ball(g, bx, f.y + 6, 4, '#3b82c4'); g.fillStyle = '#fff'; g.beginPath(); g.arc(bx - 3.5, f.y + 3, 1.5, 0, 6.283); g.arc(bx + 3.5, f.y + 3, 1.5, 0, 6.283); g.fill();
          }
          if (k2 > 0.5) { var oy = f.y - 60 * (k2 - 0.5) * 2; ball(g, f.x - 3.5, oy, 4, '#e03a3a'); ball(g, f.x + 3.5, oy, 4, '#e03a3a'); }
          return f.life > 0;
        });
        cPill(g, w - 8, h - 12, 'limited by ' + limiting(p), limiting(p) === 'light' ? '#A16207' : limiting(p) === 'carbon dioxide' ? '#475569' : '#B91C1C', '#fff', 'right');
        return 'carbon dioxide + water → glucose + oxygen, using light energy. Right now the rate is limited by ' + limiting(p) + '.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
