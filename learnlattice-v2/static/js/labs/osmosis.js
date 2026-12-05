/* Lab: Osmosis in potato cylinders.
 * A cylinder (about 2.4 to 2.7 g) is left in sucrose solution. Final change in mass (illustrative):
 *   full change = 25% x tanh(2.2 x (0.30 - C))   (no change at about 0.30 mol/dm3, the potato's own concentration)
 *   share reached after time t: 1 - e^(-t / 40 min)
 * Each cylinder differs a little (+/- up to 1.5 percentage points), so repeats differ. Balance reads to 0.01 g.
 */
(function (root) {
  'use strict';
  var TIMES = { 30: 30, 120: 120, 1440: 1440 };
  function fullChange(C) { return 25 * Math.tanh(2.2 * (0.30 - C)); }
  function change(C, min) { return fullChange(C) * (1 - Math.exp(-min / 40)); }
  var MODEL = { fullChange: fullChange, change: change };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };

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
  /* horizontal potato cylinder: centre x, y; length, width; bend = sag in px (soft cylinders droop) */
  function cylinder(g, x, y, len, wid, bend, fill, face) {
    var l = x - len / 2, r = x + len / 2, hw = wid / 2, ex = Math.max(3, wid * 0.24), top = y - hw, bot = y + hw;
    shadow(g, x, bot + 3 + bend, len / 2, 3, 0.16);
    E(g, 'path', { d: 'M' + r + ' ' + top + 'Q' + x + ' ' + (top + bend * 2) + ' ' + l + ' ' + top + 'A' + ex + ' ' + hw + ' 0 0 0 ' + l + ' ' + bot + 'Q' + x + ' ' + (bot + bend * 2) + ' ' + r + ' ' + bot + 'z', fill: fill, stroke: '#a88b4a', 'stroke-width': 1.4 });
    E(g, 'path', { d: 'M' + (r - 4) + ' ' + (top + wid * 0.22) + 'Q' + x + ' ' + (top + wid * 0.22 + bend * 2) + ' ' + (l + 4) + ' ' + (top + wid * 0.22), stroke: '#fff', 'stroke-opacity': 0.65, 'stroke-width': Math.max(1.5, wid * 0.12), 'stroke-linecap': 'round', fill: 'none' });
    E(g, 'ellipse', { cx: r, cy: y, rx: ex, ry: hw, fill: face, stroke: '#a88b4a', 'stroke-width': 1.4 });
    var rr = LLLab.rng(4); for (var i = 0; i < 6; i++) E(g, 'circle', { cx: r + (rr() - 0.5) * ex, cy: y + (rr() - 0.5) * wid * 0.7, r: 0.9, fill: '#c9a95a', 'fill-opacity': 0.7 });
  }
  /* ---- end v1 art helpers ---- */
  root.LLLab.register('osmosis', {
    title: 'Osmosis in potato',
    mode: 'steps',
    controls: [
      { id: 'C', label: 'Sucrose solution', type: 'select', value: '0.0', options: ['0.0', '0.2', '0.4', '0.6', '0.8', '1.0'].map(function (c) { return { v: c, label: c + ' mol/dm³' + (c === '0.0' ? ' (pure water)' : '') }; }) },
      { id: 'min', label: 'Time in the solution', type: 'select', value: '30', options: [{ v: '30', label: '30 minutes' }, { v: '120', label: '2 hours' }, { v: '1440', label: 'Overnight (24 h)' }] }
    ],
    actions: [{ id: 'cut', label: 'Cut and weigh a new cylinder' }, { id: 'soak', label: 'Soak, blot dry and reweigh' }],
    canAct: function (s, id) { return id === 'cut' ? true : s.m0 != null && s.m1 == null; },
    init: function (p, r) { return { r: r, m0: null, m1: null, noise: 0 }; },
    act: function (s, id, p) {
      if (id === 'cut') return { r: s.r, m0: r2(2.4 + s.r() * 0.3), m1: null, noise: (s.r() * 2 - 1) * 1.5 };
      var pc = change(+p.C, TIMES[p.min]) + s.noise * (1 - Math.exp(-TIMES[p.min] / 40));
      return { r: s.r, m0: s.m0, m1: r2(s.m0 * (1 + pc / 100)), noise: s.noise };
    },
    readings: function (s, p) {
      var d = s.m1 == null || s.m0 == null ? null : r2(s.m1 - s.m0);
      return { C: +p.C, min: +p.min, m0: s.m0, m1: s.m1, d: d, pc: d == null ? null : Math.round(d / s.m0 * 1000) / 10 };
    },
    readoutText: function (r) { return r.m0 == null ? 'Cut a cylinder and weigh it.' : 'Start: ' + r.m0.toFixed(2) + ' g' + (r.m1 != null ? '  ·  End: ' + r.m1.toFixed(2) + ' g  ·  Change: ' + (r.pc > 0 ? '+' : '') + r.pc.toFixed(1) + '%' : '  ·  now soak it'); },
    columns: [{ key: 'C', label: 'Sucrose (mol/dm³)', dp: 1 }, { key: 'min', label: 'Time (min)', dp: 0 }, { key: 'm0', label: 'Start mass (g)', dp: 2 }, { key: 'm1', label: 'End mass (g)', dp: 2 }, { key: 'd', label: 'Change (g)', dp: 2 }, { key: 'pc', label: 'Change (%)', dp: 1 }],
    graph: { x: 'C', y: 'pc', xLabel: 'Sucrose concentration (mol/dm³)', yLabel: 'Change in mass (%)', groupBySeries: true, join: false, yMin: -25, xMax: function () { return 1; }, yMax: function () { return 20; },
      series: function (p) { return { 30: '30 minutes', 120: '2 hours', 1440: 'overnight' }[p.min]; } },
    notes: 'Illustrative model. Use % change, not g, because the cylinders start at different masses. Where the line of best fit crosses 0% is the sucrose concentration that matches the inside of the potato cells (about 0.3 mol/dm³ here; real potatoes vary).',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, C = +p.C, soaked = s.m1 != null, pc = soaked ? (s.m1 - s.m0) / s.m0 : 0, cx = 190, t = (ctx && ctx.clock) || 0, dk = isDark(), i;
      var d = E(g, 'defs', {});
      var solA = mix('#d6ecfb', '#f6dfa2', C * 0.6), solB = mix('#8cc4ec', '#e2b45c', C * 0.6);
      grad(d, 'osm-sol', [[0, solA], [1, solB]]);
      var soft = pc < -0.05;
      grad(d, 'osm-pot', soft ? [[0, '#efe0a8'], [0.55, '#dcc380'], [1, '#b89a52']] : [[0, '#fff6d2'], [0.5, '#f3df98'], [1, '#d2b064']]);
      grad(d, 'osm-face', [[0, '#fffbe6'], [0.7, '#f5e3a4'], [1, '#e0c27a']], { radial: true });
      grad(d, 'osm-skin', [[0, '#d39a5a'], [1, '#8a5a2b']], { radial: true, cx: 0.4, cy: 0.35, r: 0.7 });
      room(g, d, 'osm', { wx: 438, wy: 22, ww: 150, wh: 100, shelf: [24, 96, 150] });
      // a white tile with half a potato and the cork borer
      shadow(g, 326, 362, 32, 4);
      E(g, 'rect', { x: 296, y: 350, width: 62, height: 10, rx: 2, fill: dk ? '#cbd5e1' : '#ffffff', stroke: '#b8c4d0' });
      E(g, 'path', { d: 'M300 350a20 17 0 0 1 40 0z', fill: 'url(#osm-skin)' });
      E(g, 'ellipse', { cx: 320, cy: 350, rx: 19, ry: 2.6, fill: '#f7e7b0' });
      E(g, 'ellipse', { cx: 314, cy: 350, rx: 3.5, ry: 1.4, fill: '#c9a95a' });
      E(g, 'path', { d: 'M344 347l14 -34', stroke: 'url(#ll-steel)', 'stroke-width': 5, 'stroke-linecap': 'round' });
      E(g, 'circle', { cx: 358, cy: 311, r: 5, fill: '#B91C1C' });
      // beaker of sucrose solution with a shimmering surface and dissolved sugar sparkles
      shadow(g, cx, 361, 104, 6);
      A.beaker(g, { x: cx, y: 358, w: 190, h: 200, level: 0.72, col: 'url(#osm-sol)', op: 0.5 + C * 0.4, inside: function () {
        var ly = 358 - 4 - 186 * 0.72, wv = '';
        for (var x = 0; x <= 182; x += 7) wv += (x ? 'L' : 'M') + (cx - 91 + x) + ' ' + (ly + Math.sin(x / 14 + t * 2.2) * 1.4);
        E(g, 'path', { d: wv, stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.75, fill: 'none' });
        var rs = LLLab.rng(11), n = Math.round(C * 26);
        for (var k = 0; k < n; k++) {
          var sx = cx - 84 + rs() * 168, sy = ly + 10 + ((rs() * 120 + t * (3 + rs() * 4)) % 118), tw = 0.5 + 0.5 * Math.sin(t * 3 + k);
          E(g, 'circle', { cx: sx, cy: sy, r: 1.3 + rs() * 1.2, fill: '#fff8e1', 'fill-opacity': 0.35 + tw * 0.5, stroke: '#d8a548', 'stroke-width': 0.6, 'stroke-opacity': 0.6 });
        }
        if (soaked) {
          var len = 100 * (1 + pc), wid = 28 * (1 + pc / 2), y = 312;
          E(g, 'rect', { x: cx - 50, y: y - 14, width: 100, height: 28, rx: 14, fill: 'none', stroke: dk ? '#e2e8f0' : '#334155', 'stroke-width': 1.3, 'stroke-dasharray': '4 3', 'stroke-opacity': 0.6 });
          cylinder(g, cx, y + (soft ? 2 : 0), len, wid, soft ? 3 + (-pc) * 14 : 0, 'url(#osm-pot)', 'url(#osm-face)');
          if (Math.abs(pc) > 0.005) {
            var into = pc > 0, ph = (t * 0.8) % 1;
            for (k = 0; k < 4; k++) {
              var ax = cx - 36 + k * 24, near = y - wid / 2 - 4, far = near - 30, off = ph * 6;
              var y1 = into ? far + off : near - off, y2 = into ? near - 2 + off * 0.3 : far - off;
              sArrow(g, ax, y1, ax, y2, '#1F6FB2', 2.4, 0.85);
            }
          }
        }
      } });
      A.pill(g, cx, 136, C.toFixed(1) + ' mol/dm³ sucrose solution', '#1F6FB2');
      // clock face showing the time in solution
      var mins = +p.min, ang = (mins >= 1440 ? 0 : mins / 60 * 30) * Math.PI / 180;
      E(g, 'circle', { cx: 316, cy: 186, r: 19, fill: dk ? '#1e293b' : '#fff', stroke: '#0E7490', 'stroke-width': 3, filter: 'url(#ll-shadow)' });
      for (i = 0; i < 12; i++) E(g, 'line', { x1: 316 + Math.sin(i * 0.5236) * 14, y1: 186 - Math.cos(i * 0.5236) * 14, x2: 316 + Math.sin(i * 0.5236) * 16, y2: 186 - Math.cos(i * 0.5236) * 16, stroke: dk ? '#cbd5e1' : '#334155', 'stroke-width': 1.2 });
      E(g, 'line', { x1: 316, y1: 186, x2: 316 + Math.sin(ang) * 9, y2: 186 - Math.cos(ang) * 9, stroke: dk ? '#f8fafc' : '#0f172a', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
      E(g, 'line', { x1: 316, y1: 186, x2: 316 + Math.sin(t * 1.2) * 13, y2: 186 - Math.cos(t * 1.2) * 13, stroke: '#0E7490', 'stroke-width': 1.6, 'stroke-linecap': 'round' });
      E(g, 'text', { x: 316, y: 222, 'text-anchor': 'middle', class: 'label', style: 'font-size:11.5px;font-weight:700' }, { 30: '30 min', 120: '2 hours', 1440: 'overnight' }[p.min]);
      // balance: the fresh cylinder sits on the pan until it is soaked
      shadow(g, 480, 362, 118, 5);
      A.balance(g, 480, 360, s.m0 == null ? '0.00 g' : (soaked ? s.m1 : s.m0).toFixed(2) + ' g', 230);
      if (s.m0 != null && !soaked) cylinder(g, 480, 297, 100, 16, 0, 'url(#osm-pot)', 'url(#osm-face)');
      if (soaked) {
        E(g, 'path', { d: 'M418 306l10 -8h60l-8 8z', fill: dk ? '#e2e8f0' : '#fff', stroke: '#cbd5e1' });
        for (i = 0; i < 4; i++) E(g, 'ellipse', { cx: 440 + i * 11, cy: 302, rx: 4, ry: 1.6, fill: '#93c5fd', 'fill-opacity': 0.8 });
        E(g, 'text', { x: 480, y: 286, 'text-anchor': 'middle', class: 'label', style: 'font-size:11.5px;font-weight:700' }, 'blotted dry and reweighed');
      }
      if (soaked) A.pill(g, 480, 180, pc > 0.005 ? 'gained water: firm and longer' : pc < -0.005 ? 'lost water: soft and bendy' : 'about the same', pc > 0.005 ? '#15803D' : pc < -0.005 ? '#B91C1C' : '#475569');
      if (s.m0 != null) A.tag(g, soaked ? cx + 40 : 450, soaked ? 312 : 297, soaked ? 330 : 400, 250, 'potato cylinder', '#A16207');
      else A.pill(g, cx, 250, 'cut a cylinder to begin', '#A16207');
    },

    particles: {
      focus: function (st) { return st.m0 == null ? null : st.m1 != null ? { x: 190, y: 312, r: 24 } : { x: 480, y: 297, r: 22 }; },
      title: 'Membrane view',
      legend: [{ color: '#3b82c4', label: 'Water' }, { color: '#e0803a', label: 'Sucrose (too big to cross)' }, { color: '#2e8b57', label: 'Cell membrane' }],
      init: function (p, w, h, r) {
        var ps = [], C = +p.C, inside = 0.30;
        for (var i = 0; i < 70; i++) ps.push({ k: 'w', x: r() * w, y: r() * h });
        for (i = 0; i < Math.round(C * 20); i++) ps.push({ k: 's', side: 0, x: r() * (w / 2 - 20), y: r() * h });
        for (i = 0; i < Math.round(inside * 20); i++) ps.push({ k: 's', side: 1, x: w / 2 + 20 + r() * (w / 2 - 30), y: r() * h });
        return { ps: ps, r: r, tt: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var r = P.r, mid = w / 2, bias = Math.tanh(2.2 * (0.30 - +p.C)) * 0.35, dk = cDark(cs), C = +p.C, i;
        P.tt += dt;
        // two compartments: the solution outside and the cytoplasm inside the cell
        var gl = g.createLinearGradient(0, 0, mid, 0);
        gl.addColorStop(0, rgba(C > 0 ? '#f0c060' : '#7cc0f0', dk ? 0.10 + C * 0.12 : 0.10 + C * 0.16)); gl.addColorStop(1, rgba('#7cc0f0', dk ? 0.06 : 0.08));
        g.fillStyle = gl; g.fillRect(0, 0, mid, h);
        var gr = g.createLinearGradient(mid, 0, w, 0);
        gr.addColorStop(0, rgba('#5cb87a', dk ? 0.16 : 0.18)); gr.addColorStop(1, rgba('#9bd47a', dk ? 0.08 : 0.10));
        g.fillStyle = gr; g.fillRect(mid, 0, w - mid, h);
        P.ps.forEach(function (o) {
          var a = r() * 6.283; o.x += Math.cos(a) * 60 * dt; o.y += Math.sin(a) * 60 * dt;
          if (o.k === 'w') o.x += bias * 40 * dt;
          if (o.k === 's') o.x = o.side ? Math.max(mid + 10, Math.min(w - 8, o.x)) : Math.max(8, Math.min(mid - 10, o.x));
          if (o.k === 'w') { if (o.x < 6) o.x = w - 6; if (o.x > w - 6) o.x = 6; }
          o.y = Math.max(6, Math.min(h - 6, o.y));
        });
        // sucrose behind the membrane layer, water on top
        P.ps.forEach(function (o) {
          if (o.k !== 's') return;
          ball(g, o.x, o.y, 8.5, '#e0803a');
          g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.beginPath();
          for (var k = 0; k < 6; k++) { var an = k * 1.047 + 0.3; g[k ? 'lineTo' : 'moveTo'](o.x + Math.cos(an) * 4.2, o.y + Math.sin(an) * 4.2); }
          g.closePath(); g.stroke();
        });
        // phospholipid bilayer with water channels
        var wob = Math.sin(P.tt * 2) * 0.8;
        for (var y = 4; y < h; y += 9) {
          var chan = (y % 72) > 52;
          if (chan) continue;
          var sw = Math.sin(y * 0.3 + P.tt * 3) * 0.8;
          g.strokeStyle = dk ? 'rgba(180,220,190,.55)' : 'rgba(46,110,70,.45)'; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(mid - 9 + sw, y); g.lineTo(mid - 1, y + wob); g.moveTo(mid + 9 + sw, y); g.lineTo(mid + 1, y + wob); g.stroke();
          ball(g, mid - 11 + sw, y, 4, '#2e8b57'); ball(g, mid + 11 + sw, y, 4, '#2e8b57');
        }
        for (y = 0; y < h; y += 72) { g.fillStyle = dk ? 'rgba(94,200,180,.30)' : 'rgba(14,116,144,.20)'; g.fillRect(mid - 12, y + 56, 24, 14); g.fillStyle = dk ? 'rgba(94,200,180,.8)' : 'rgba(14,116,144,.7)'; g.fillRect(mid - 14, y + 54, 5, 18); g.fillRect(mid + 9, y + 54, 5, 18); }
        P.ps.forEach(function (o) {
          if (o.k !== 'w') return;
          ball(g, o.x, o.y, 3.8, '#3b82c4');
          g.fillStyle = '#fff'; g.beginPath(); g.arc(o.x - 3, o.y - 2.4, 1.5, 0, 6.283); g.arc(o.x + 3, o.y - 2.4, 1.5, 0, 6.283); g.fill();
        });
        // labels and net flow arrow (its size follows the concentration difference)
        cPill(g, 8, 14, C > 0 ? 'sucrose solution ' + C.toFixed(1) : 'pure water', C > 0 ? '#b7791f' : '#1F6FB2', '#fff', 'left');
        cPill(g, w - 8, 14, 'inside the potato cell', '#2e8b57', '#fff', 'right');
        var L = Math.abs(bias) / 0.35 * 70, cy = h - 18, col = dk ? '#93c5fd' : '#1F6FB2';
        if (L > 6) { var dir = bias > 0 ? 1 : -1; cArrow(g, mid - dir * L / 2, cy, mid + dir * L / 2, cy, col, 4); cPill(g, mid, cy - 18, 'net water flow', col, dk ? '#0b1424' : '#fff'); }
        else { cArrow(g, mid - 4, cy, mid - 34, cy, col, 3); cArrow(g, mid + 4, cy, mid + 34, cy, col, 3); cPill(g, mid, cy - 18, 'no net flow', col, dk ? '#0b1424' : '#fff'); }
        return C < 0.25 ? 'The cell is more concentrated, so more water moves into the potato than out: it gains mass.'
          : C > 0.35 ? 'The solution is more concentrated, so more water moves out of the potato than in: it loses mass.'
            : 'Almost the same concentration on both sides: water moves in and out equally.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
