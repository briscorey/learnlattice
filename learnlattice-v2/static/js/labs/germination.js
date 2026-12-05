/* Lab: What do seeds need to germinate?
 * 20 cress seeds on cotton wool, checked once a day for 7 days. Model (illustrative):
 *   share that can germinate: moist 95%, flooded 20% (little oxygen), dry 0%
 *   each seed's germination time: 1.5 days / temperature factor + a random extra (exponential, mean 1 day / factor)
 *   temperature factor: 4 degC (fridge) 0.3, 20 degC 1.0, 30 degC 1.2. Light makes little difference to cress.
 */
(function (root) {
  'use strict';
  var WATER = { moist: 0.95, flooded: 0.20, dry: 0 }, TEMP = { 4: 0.3, 20: 1.0, 30: 1.2 }, N = 20;
  function seeds(p, r) {
    var f = TEMP[p.temp], out = [];
    for (var i = 0; i < N; i++) out.push(r() < WATER[p.water] ? 1.5 / f - Math.log(Math.max(1e-9, r())) / f : Infinity);
    return out;
  }
  function expected(p, day) { var f = TEMP[p.temp], lag = 1.5 / f; return day <= lag ? 0 : N * WATER[p.water] * (1 - Math.exp(-(day - lag) * f)); }
  var MODEL = { seeds: seeds, expected: expected, N: N };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function name(p) { return p.water + ', ' + p.temp + ' °C, ' + p.light; }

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
  root.LLLab.register('germination', {
    title: 'Seed germination',
    mode: 'timed', maxTime: 7, autoRecordEvery: 1,
    controls: [
      { id: 'water', label: 'Water', type: 'select', value: 'moist', options: [{ v: 'moist', label: 'Moist cotton wool' }, { v: 'flooded', label: 'Under water' }, { v: 'dry', label: 'Dry cotton wool' }] },
      { id: 'temp', label: 'Temperature', type: 'select', value: '20', options: [{ v: '4', label: '4 °C (fridge)' }, { v: '20', label: '20 °C (room)' }, { v: '30', label: '30 °C (warm)' }] },
      { id: 'light', label: 'Light', type: 'select', value: 'light', options: [{ v: 'light', label: 'Windowsill (light)' }, { v: 'dark', label: 'Cupboard (dark)' }] }
    ],
    init: function (p, r) { return { t: 0, s: seeds(p, r) }; },
    step: function (st, dt) { return { t: st.t + dt, s: st.s }; },
    readings: function (st, p) { var n = st.s.filter(function (x) { return x <= st.t; }).length; return { day: Math.round(st.t), cond: name(p), n: n, pc: Math.round(n / N * 100) }; },
    readoutText: function (r) { return 'Day ' + r.day + '  ·  Seeds germinated: ' + r.n + ' of 20 (' + r.pc + '%)'; },
    columns: [{ key: 'cond', label: 'Conditions' }, { key: 'day', label: 'Day', dp: 0 }, { key: 'n', label: 'Germinated (of 20)', dp: 0 }, { key: 'pc', label: 'Germinated (%)', dp: 0 }],
    graph: { x: 'day', y: 'pc', xLabel: 'Day', yLabel: 'Seeds germinated (%)', groupBySeries: true, xMax: function () { return 7; }, yMax: function () { return 100; },
      series: function (p) { return name(p); } },
    notes: 'Illustrative model for cress seeds. Count a seed as germinated once its root has broken through. Each dish is a fresh set of 20 seeds, so repeats of the same conditions differ a little. One second is one day at speed ×1.',

    ambient: true,
    bench: function (g, st, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, dark = p.light === 'dark', t = (ctx && ctx.clock) || 0, dk = isDark(), i;
      var d = E(g, 'defs', {});
      grad(d, 'grm-cup', [[0, '#2b2219'], [1, '#17120d']]);
      grad(d, 'grm-sun', [[0, '#fff7c2', 0.55], [1, '#fff7c2', 0]], { x1: 0, y1: 0, x2: -0.4, y2: 1 });
      grad(d, 'grm-wool', p.water === 'dry' ? [[0, '#fbf8ee'], [1, '#e9e2cc']] : [[0, '#f4f8fb'], [1, '#d6e6f3']], {});
      if (dark) {
        // inside a cupboard: wooden panels, a thin line of light at the door
        E(g, 'rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#grm-cup)' });
        for (i = 0; i < 8; i++) E(g, 'rect', { x: i * 80, y: 0, width: 80, height: 360, fill: 'none', stroke: '#000', 'stroke-opacity': 0.35, 'stroke-width': 2 });
        E(g, 'rect', { x: 624, y: 0, width: 4, height: 360, fill: '#fde68a', 'fill-opacity': 0.35 + 0.08 * Math.sin(t) });
        E(g, 'path', { d: 'M628 0L640 0L640 360L520 360z', fill: '#fde68a', 'fill-opacity': 0.05 });
        A.bench(g);
        E(g, 'rect', { x: 0, y: 360, width: 640, height: 40, fill: '#000', 'fill-opacity': 0.55 });
      } else {
        room(g, d, 'grm', { wx: 400, wy: 18, ww: 170, wh: 96, noBeam: true });
        E(g, 'path', { d: 'M406 114L564 114L470 330L80 330z', fill: 'url(#grm-sun)', 'fill-opacity': dk ? 0.3 : 1 });
      }
      // a calendar showing the day
      var day = Math.round(st.t);
      E(g, 'rect', { x: 34, y: 26, width: 64, height: 62, rx: 6, fill: dark ? '#3a3026' : '#fff', stroke: dark ? '#5a4a3a' : '#cbd5e1', filter: 'url(#ll-shadow)' });
      E(g, 'rect', { x: 34, y: 26, width: 64, height: 18, rx: 6, fill: '#B91C1C' });
      E(g, 'rect', { x: 34, y: 36, width: 64, height: 8, fill: '#B91C1C' });
      E(g, 'text', { x: 66, y: 39.5, 'text-anchor': 'middle', style: 'font-size:10px;font-weight:800;fill:#fff' }, 'DAY');
      E(g, 'text', { x: 66, y: 78, 'text-anchor': 'middle', style: 'font-size:28px;font-weight:800;fill:' + (dark ? '#f1e6d2' : '#1e293b') }, String(day));
      // petri dish with cotton wool
      shadow(g, 260, 336, 200, 14, 0.22);
      E(g, 'ellipse', { cx: 260, cy: 316, rx: 190, ry: 48, fill: 'url(#ll-glass)', stroke: '#9cbfdc', 'stroke-width': 3 });
      E(g, 'ellipse', { cx: 260, cy: 314, rx: 176, ry: 40, fill: 'url(#grm-wool)', stroke: '#e2e2da' });
      var rw = LLLab.rng(21);
      for (i = 0; i < 46; i++) { var a = rw() * 6.283, rr = Math.sqrt(rw()); E(g, 'circle', { cx: 260 + Math.cos(a) * rr * 160, cy: 314 + Math.sin(a) * rr * 33, r: 5 + rw() * 7, fill: '#fff', 'fill-opacity': p.water === 'dry' ? 0.55 : 0.45 }); }
      if (p.water === 'flooded') {
        E(g, 'ellipse', { cx: 260, cy: 311, rx: 174, ry: 38, fill: '#7fb8e6', 'fill-opacity': 0.55 });
        for (i = 0; i < 3; i++) { var ph = (t * 0.3 + i / 3) % 1; E(g, 'ellipse', { cx: 200 + i * 60, cy: 306 + i * 4, rx: 10 + ph * 50, ry: 2 + ph * 9, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.6 * (1 - ph), 'stroke-width': 1.5 }); }
      }
      if (p.water === 'moist') { E(g, 'ellipse', { cx: 260, cy: 314, rx: 174, ry: 38, fill: '#bcd9f2', 'fill-opacity': 0.45 }); for (i = 0; i < 8; i++) E(g, 'circle', { cx: 130 + i * 37, cy: 300 + (i * 13 % 26), r: 1.6, fill: '#fff', 'fill-opacity': 0.5 + 0.5 * Math.sin(t * 2 + i) }); }
      if (p.water === 'dry') for (i = 0; i < 10; i++) E(g, 'path', { d: 'M' + (110 + i * 30) + ' ' + (300 + (i * 17 % 28)) + 'q8 -4 16 1', stroke: '#d6cfb6', 'stroke-width': 1, fill: 'none' });
      var rnd = LLLab.rng(9), shoot = dark ? '#e8e2a0' : '#7cbf5a', leaf = dark ? '#efe7a6' : '#4c9a3a', leaf2 = dark ? '#d9cf86' : '#6cc04a';
      st.s.forEach(function (t0, i) {
        var row = Math.floor(i / 5), x = 120 + (i % 5) * 60 + (row % 2) * 30 + rnd() * 8, y = 294 + row * 12 + rnd() * 4, grown = Math.max(0, st.t - t0);
        if (grown > 0) {
          var len = Math.min(80, grown * 24), sw = Math.sin(t * 1.3 + i) * Math.min(4, len / 14), tx = x + sw, ty = y - len;
          // root and root hairs
          var rl = Math.min(18, 6 + grown * 6);
          E(g, 'path', { d: 'M' + x + ' ' + y + 'q-4 ' + rl * 0.5 + ' -1 ' + rl, fill: 'none', stroke: '#f5f0e1', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
          if (grown > 0.6) E(g, 'path', { d: 'M' + (x - 2) + ' ' + (y + rl * 0.45) + 'l-4 1M' + (x - 1.5) + ' ' + (y + rl * 0.7) + 'l4 1M' + (x - 2.5) + ' ' + (y + rl * 0.3) + 'l3 -1', stroke: '#fbf7ea', 'stroke-width': 0.8 });
          E(g, 'path', { d: 'M' + x + ' ' + y + 'q5 -' + len / 2 + ' ' + sw + ' -' + len, fill: 'none', stroke: shoot, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
          if (grown > 1.5) {
            E(g, 'path', { d: 'M' + tx + ' ' + ty + 'q-6 -8 -14 -3q6 7 14 3z', fill: leaf });
            E(g, 'path', { d: 'M' + tx + ' ' + ty + 'q6 -8 14 -3q-6 7 -14 3z', fill: leaf2 });
          } else E(g, 'path', { d: 'M' + tx + ' ' + ty + 'q-3 3 -5 1', stroke: shoot, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' });
        }
        E(g, 'ellipse', { cx: x, cy: y, rx: 5.5, ry: 3.8, fill: '#8b5a2b' });
        E(g, 'ellipse', { cx: x - 1.5, cy: y - 1.2, rx: 2, ry: 1, fill: '#d6a26a', 'fill-opacity': 0.8 });
      });
      E(g, 'path', { d: 'M100 300a170 38 0 0 1 120 -30', stroke: '#fff', 'stroke-width': 4, 'stroke-opacity': 0.6, fill: 'none', 'stroke-linecap': 'round' });
      shadow(g, 560, 361, 14, 3);
      A.thermometer(g, 560, 170, 330, (+p.temp + 5) / 45, p.temp + ' °C');
      if (+p.temp === 4 && !dark) E(g, 'text', { x: 560, y: 352, 'text-anchor': 'middle', class: 'label', style: 'font-size:11px;font-weight:700' }, 'fridge');
      A.pill(g, 260, 120, { moist: 'moist cotton wool', flooded: 'under water', dry: 'dry cotton wool' }[p.water] + (dark ? ' · in the dark' : ' · in the light'), dark ? '#475569' : '#15803D');
      if (dark) A.pill(g, 260, 90, 'shoots grow pale without light', '#A16207');
    },

    particles: {
      focus: { x: 240, y: 300, r: 24 },
      title: 'Inside a seed',
      legend: [{ color: '#3b82c4', label: 'Water' }, { color: '#e03a3a', label: 'Oxygen' }, { color: '#f2c230', label: 'Stored food (starch)' }, { color: '#7cbf5a', label: 'Embryo' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 30; i++) ps.push({ x: r() * w, y: r() * h, k: i % 2 ? 'w' : 'o' }); return { ps: ps, r: r, tt: 0 }; },
      frame: function (P, st, p, dt, w, h, g, cs) {
        var cx = w / 2, cy = h / 2, r = P.r, wet = p.water !== 'dry', ox = p.water === 'flooded' ? 0.15 : 1, f = TEMP[p.temp], dk = cDark(cs), i;
        P.tt += dt;
        var frac = st.s.filter(function (x) { return x <= st.t; }).length / N, used = Math.min(0.7, frac * 0.7);
        if (p.water === 'flooded') { g.fillStyle = rgba('#3b82c4', dk ? 0.16 : 0.12); g.fillRect(0, 0, w, h); }
        // seed coat and cotyledon
        g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
        var sc = g.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, 120); sc.addColorStop(0, '#c08a52'); sc.addColorStop(1, '#6e4520');
        g.fillStyle = sc; g.beginPath(); g.ellipse(cx, cy, 116, 76, 0, 0, 6.283); g.fill(); g.restore();
        var co = g.createRadialGradient(cx - 30, cy - 24, 8, cx, cy, 104); co.addColorStop(0, wet ? '#fbf1d4' : '#efe2bd'); co.addColorStop(1, wet ? '#e2c98d' : '#cdb27a');
        g.fillStyle = co; g.beginPath(); g.ellipse(cx, cy, 106, 66, 0, 0, 6.283); g.fill();
        // stored starch grains shrink as the growing seed uses them
        var rs = LLLab.rng(3);
        for (i = 0; i < 22; i++) { var gx = cx - 78 + (i % 8) * 20 + rs() * 6, gy = cy - 34 + Math.floor(i / 8) * 26 + rs() * 6, gr = 7 * (1 - used * (0.6 + rs() * 0.4)); if (gx > cx + 50) continue; ball(g, gx, gy, gr, '#f2c230'); }
        // embryo: root tip and shoot at the right-hand end, bigger as seeds germinate
        var eg = 1 + frac * 0.8, sway = Math.sin(P.tt * 1.5) * 2 * frac;
        g.fillStyle = '#9ad06f'; g.strokeStyle = '#4c8a3a'; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(cx + 72, cy + 6, 16 * eg, 22 * eg, -0.3, 0, 6.283); g.fill(); g.stroke();
        g.strokeStyle = '#f1ead2'; g.lineWidth = 5 * eg; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 76, cy + 22); g.quadraticCurveTo(cx + 84, cy + 40 + frac * 30, cx + 78 + sway, cy + 48 + frac * 60); g.stroke();
        g.strokeStyle = '#4c9a3a'; g.lineWidth = 4 * eg; g.beginPath(); g.moveTo(cx + 70, cy - 10); g.quadraticCurveTo(cx + 66, cy - 30 - frac * 20, cx + 74 + sway, cy - 36 - frac * 40); g.stroke();
        P.ps.forEach(function (o) {
          if (o.k === 'w' && !wet) return; if (o.k === 'o' && r() > ox) return;
          var dx = cx - o.x, dy = cy - o.y; o.x += dx * dt * 0.3 * f + (r() - 0.5) * 3; o.y += dy * dt * 0.3 * f + (r() - 0.5) * 3;
          if (Math.abs(dx) < 30 && Math.abs(dy) < 20) { o.x = r() < 0.5 ? 4 : w - 4; o.y = r() * h; }
          if (o.k === 'w') { ball(g, o.x, o.y, 4.2, '#3b82c4'); g.fillStyle = '#fff'; g.beginPath(); g.arc(o.x - 3.3, o.y - 2.6, 1.6, 0, 6.283); g.arc(o.x + 3.3, o.y - 2.6, 1.6, 0, 6.283); g.fill(); }
          else { ball(g, o.x - 3, o.y, 3.6, '#e03a3a'); ball(g, o.x + 3, o.y, 3.6, '#e03a3a'); }
        });
        cPill(g, 8, 14, wet ? (p.water === 'flooded' ? 'little oxygen' : 'water + oxygen in') : 'no water: dormant', wet ? (p.water === 'flooded' ? '#1F6FB2' : '#15803D') : '#A16207', '#fff', 'left');
        cPill(g, w - 8, 14, p.temp + ' °C', +p.temp === 4 ? '#0E7490' : +p.temp === 30 ? '#C2410C' : '#15803D', '#fff', 'right');
        cPill(g, cx - 30, cy + 54, 'stored starch', 'rgba(161,98,7,.85)');
        return !wet ? 'With no water the seed stays dormant: its enzymes cannot work.' : p.water === 'flooded' ? 'Under water there is little oxygen, so most seeds cannot respire and few germinate.'
          : 'Water switches on the enzymes, which break down stored starch. Oxygen lets the seed respire for energy, and warmth speeds the enzymes up.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
