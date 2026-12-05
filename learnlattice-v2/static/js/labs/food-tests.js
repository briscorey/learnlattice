/* Lab: Food tests.
 * Iodine: starch turns orange-brown solution blue-black. Benedict's (heated): reducing sugar turns blue to
 * green, yellow, orange or brick red with more sugar. Biuret: protein turns blue to lilac/purple.
 * Ethanol emulsion: fat gives a cloudy white emulsion when the ethanol is poured into water.
 * Food contents scored 0 (none) to 3 (a lot), typical values: bread starch 3, sugar 1, protein 1;
 * apple sugar 3; egg white protein 3; milk sugar 2, protein 2, fat 2; cooking oil fat 3; glucose drink sugar 3; potato starch 3.
 */
(function (root) {
  'use strict';
  var FOOD = {
    bread: { label: 'Bread', starch: 3, sugar: 1, protein: 1, fat: 0 }, apple: { label: 'Apple', starch: 0, sugar: 3, protein: 0, fat: 0 },
    egg: { label: 'Egg white', starch: 0, sugar: 0, protein: 3, fat: 0 }, milk: { label: 'Milk', starch: 0, sugar: 2, protein: 2, fat: 2 },
    oil: { label: 'Cooking oil', starch: 0, sugar: 0, protein: 0, fat: 3 }, glucose: { label: 'Glucose drink', starch: 0, sugar: 3, protein: 0, fat: 0 },
    potato: { label: 'Potato', starch: 3, sugar: 0, protein: 0, fat: 0 }
  };
  var TEST = {
    iodine: { label: 'Iodine (starch)', nut: 'starch', cols: [['#c98a2a', 'orange-brown'], ['#6b4a3a', 'dark brown'], ['#3a2f55', 'blue-black'], ['#1e1a33', 'blue-black']] },
    benedict: { label: "Benedict's, heated (sugar)", nut: 'sugar', cols: [['#3d7fd6', 'blue'], ['#5aa05a', 'green'], ['#e0a52a', 'orange'], ['#b5401c', 'brick red']] },
    biuret: { label: 'Biuret (protein)', nut: 'protein', cols: [['#5b8fd6', 'blue'], ['#8a86d0', 'pale lilac'], ['#9a6fc8', 'lilac'], ['#7b3fb0', 'purple']] },
    emulsion: { label: 'Ethanol emulsion (fat)', nut: 'fat', cols: [['#bcdcf2', 'clear'], ['#d3e2ec', 'slightly cloudy'], ['#e9eef1', 'cloudy white'], ['#ffffff', 'milky white']] }
  };
  function result(food, test) { var lvl = FOOD[food][TEST[test].nut]; return { lvl: lvl, col: TEST[test].cols[lvl][0], word: TEST[test].cols[lvl][1], pos: lvl > 0 }; }
  var MODEL = { FOOD: FOOD, TEST: TEST, result: result };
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
  /* the food sample on a small white plate: x centre, y = plate rim */
  function foodIcon(g, k, x, y, dk) {
    shadow(g, x, y + 8, 46, 4);
    E(g, 'ellipse', { cx: x, cy: y + 2, rx: 46, ry: 9, fill: dk ? '#cbd5e1' : '#ffffff', stroke: '#b8c4d0' });
    E(g, 'ellipse', { cx: x, cy: y, rx: 34, ry: 5.5, fill: dk ? '#e2e8f0' : '#f1f5f9' });
    if (k === 'bread') { E(g, 'path', { d: 'M' + (x - 24) + ' ' + y + 'v-26q-8 -4 -4 -14q8 -10 28 -10q20 0 28 10q4 10 -4 14v26z', fill: '#c47a32' }); E(g, 'path', { d: 'M' + (x - 19) + ' ' + (y - 2) + 'v-26q-6 -3 -2 -10q6 -7 21 -7q15 0 21 7q4 7 -2 10v26z', fill: '#f6deae' }); for (var i = 0; i < 6; i++) E(g, 'circle', { cx: x - 12 + (i * 9 % 26), cy: y - 10 - (i * 7 % 22), r: 1.3, fill: '#d9b77a' }); }
    if (k === 'apple') { E(g, 'path', { d: 'M' + x + ' ' + (y - 34) + 'c-26 -12 -34 14 -24 26c6 8 16 10 24 6c8 4 18 2 24 -6c10 -12 2 -38 -24 -26z', fill: '#dc2626' }); E(g, 'path', { d: 'M' + (x - 14) + ' ' + (y - 26) + 'q-4 8 0 14', stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }); E(g, 'path', { d: 'M' + x + ' ' + (y - 33) + 'q2 -8 6 -10', stroke: '#713f12', 'stroke-width': 2.5, fill: 'none' }); E(g, 'path', { d: 'M' + (x + 3) + ' ' + (y - 40) + 'q10 -8 16 -2q-8 6 -16 2z', fill: '#16a34a' }); }
    if (k === 'egg') { E(g, 'path', { d: 'M' + (x - 30) + ' ' + (y - 4) + 'q4 -14 20 -12q10 -8 22 -2q14 0 12 12q-6 6 -28 6q-24 0 -26 -4z', fill: '#f4efc4', 'fill-opacity': 0.95, stroke: '#cfc183' }); E(g, 'ellipse', { cx: x - 8, cy: y - 10, rx: 9, ry: 3, fill: '#fff', 'fill-opacity': 0.7 }); E(g, 'path', { d: 'M' + (x + 12) + ' ' + (y - 8) + 'c0 -30 24 -30 24 0z', fill: '#f2e3c6', stroke: '#c8b48c' }); E(g, 'path', { d: 'M' + (x + 12) + ' ' + (y - 8) + 'l4 -5l4 4l4 -5l4 4l4 -4l4 6', fill: 'none', stroke: '#c8b48c' }); }
    if (k === 'milk' || k === 'glucose' || k === 'oil') {
      var c = { milk: '#ffffff', glucose: '#f97316', oil: '#facc15' }[k];
      if (k === 'milk') { E(g, 'path', { d: 'M' + (x - 14) + ' ' + (y - 44) + 'l3 42h22l3 -42z', fill: 'url(#ll-glass)', stroke: 'var(--lab-glass)', 'stroke-width': 2 }); E(g, 'path', { d: 'M' + (x - 12.5) + ' ' + (y - 34) + 'l2.2 31h20.6l2.2 -31z', fill: c, stroke: '#e2e8f0' }); }
      else { E(g, 'path', { d: 'M' + (x - 13) + ' ' + y + 'v-34q0 -8 8 -10v-8h10v8q8 2 8 10v34z', fill: c, 'fill-opacity': 0.85, stroke: '#475569', 'stroke-opacity': 0.4 }); E(g, 'rect', { x: x - 6, y: y - 54, width: 12, height: 6, rx: 1.5, fill: k === 'oil' ? '#15803D' : '#1F6FB2' }); E(g, 'rect', { x: x - 10, y: y - 28, width: 20, height: 13, rx: 2, fill: '#fff', 'fill-opacity': 0.9 }); E(g, 'text', { x: x, y: y - 18.5, 'text-anchor': 'middle', style: 'font-size:7.5px;font-weight:800;fill:#334155' }, k === 'oil' ? 'OIL' : 'GLUC'); }
    }
    if (k === 'potato') { E(g, 'ellipse', { cx: x - 4, cy: y - 14, rx: 28, ry: 17, fill: '#b7834a' }); E(g, 'ellipse', { cx: x + 14, cy: y - 10, rx: 14, ry: 11, fill: '#f7e7b0', stroke: '#c9a95a' }); [[-18, -20], [-6, -24], [-14, -8]].forEach(function (q) { E(g, 'circle', { cx: x + q[0], cy: y + q[1], r: 1.6, fill: '#7a4f26' }); }); }
  }
  function ring(g, x, y, r, col, al) {
    g.globalAlpha = al; g.beginPath(); for (var k = 0; k < 6; k++) { var a = k * 1.047 + 0.52; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath();
    var gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, mix(col, '#ffffff', 0.6)); gr.addColorStop(1, mix(col, '#000000', 0.2));
    g.fillStyle = gr; g.fill(); g.strokeStyle = mix(col, '#000000', 0.35); g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
  }
  /* ---- end v1 art helpers ---- */
  root.LLLab.register('food-tests', {
    title: 'Food tests',
    mode: 'steps',
    controls: [
      { id: 'food', label: 'Food sample', type: 'select', value: 'bread', options: Object.keys(FOOD).map(function (k) { return { v: k, label: FOOD[k].label }; }) },
      { id: 'test', label: 'Test', type: 'select', value: 'iodine', options: Object.keys(TEST).map(function (k) { return { v: k, label: TEST[k].label }; }) }
    ],
    actions: [{ id: 'do', label: 'Do the test', record: true }],
    canAct: function (s) { return !s.done; },
    init: function () { return { done: false }; },
    act: function () { return { done: true }; },
    readings: function (s, p) {
      var r = result(p.food, p.test), out = { food: FOOD[p.food].label, test: TEST[p.test].label, col: s.done ? r.word : null, present: s.done ? (r.pos ? 'yes' : 'no') : null };
      if (s.done) out['L' + p.test] = r.lvl;
      return out;
    },
    readoutText: function (r) { return r.col ? r.food + ', ' + r.test + ': turns ' + r.col + ', so ' + (r.present === 'yes' ? 'it is present' : 'none detected') : 'Choose a food and a test, then do the test.'; },
    columns: [{ key: 'food', label: 'Food' }, { key: 'test', label: 'Test' }, { key: 'col', label: 'Colour seen' }, { key: 'present', label: 'Present?' }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Nutrient tested', yLabel: 'Strength of result (0 = none, 3 = strong)', yMax: 3,
      bars: [{ key: 'Liodine', label: 'Starch' }, { key: 'Lbenedict', label: 'Sugar' }, { key: 'Lbiuret', label: 'Protein' }, { key: 'Lemulsion', label: 'Fat' }],
      series: function (p) { return FOOD[p.food].label; } },
    notes: 'Typical results for these foods. The chart scores each colour from 0 (no change) to 3 (strong result) so you can compare foods; in class you would record the colour. Change the food or test for a fresh tube.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = TEST[p.test], r = result(p.food, p.test), col = s.done ? r.col : T.cols[0][0], cx = 220, i, t = (ctx && ctx.clock) || 0, dk = isDark();
      var d = E(g, 'defs', {});
      room(g, d, 'fdt', { shelf: [20, 62, 140] });
      var swirl = function (top, bot, hw) { if (!s.done) return; for (var k = 0; k < 3; k++) { var yy = top + 14 + k * (bot - top - 30) / 3 + Math.sin(t * 1.5 + k) * 3; E(g, 'path', { d: 'M' + (cx - hw) + ' ' + yy + 'q' + hw / 2 + ' -6 ' + hw + ' 0t' + hw + ' 0', stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 2, fill: 'none' }); } };
      var tube = function () {
        A.tube(g, { x: cx, top: 110, bot: 330, w: 50, level: 200, col: col, op: 0.92, inside: function () {
          swirl(200, 320, 22);
          if (p.test === 'emulsion' && s.done && r.lvl) for (var b = 0; b < 8 * r.lvl; b++) E(g, 'circle', { cx: cx - 18 + (b * 37 % 36) + Math.sin(t + b) * 1.5, cy: 206 + ((b * 23 + t * 4) % 100), r: 2.6, fill: '#fff', stroke: '#c9d6df' });
          if (p.test === 'iodine' && !s.done) E(g, 'rect', { x: cx - 20, y: 296, width: 40, height: 10, rx: 3, fill: '#f3e5b6', 'fill-opacity': 0.7 });
        } });
      };
      if (p.test === 'benedict') {
        shadow(g, cx, 361, 60, 5);
        A.burner(g, cx, 360, 0.6, t);
        // flickering inner cone on top of the art-kit flame
        var f = 26 + 18 + Math.sin(t * 20) * 3;
        E(g, 'path', { d: 'M' + (cx - 3) + ' 290q-1 -' + f * 0.2 + ' 3 -' + f * 0.42 + 'q4 ' + f * 0.2 + ' 3 ' + f * 0.42 + 'z', fill: '#bfdbfe', 'fill-opacity': 0.9 });
        A.tripod(g, cx, 286);
        A.beaker(g, { x: cx, y: 282, w: 120, h: 120, level: 0.7, col: '#cfe6f5', op: 0.6, marks: false, inside: function () {
          A.tube(g, { x: cx, top: 120, bot: 270, w: 40, level: 190, col: col, op: 0.92 });
          A.bubbles(g, { x0: cx - 50, x1: cx + 50, y0: 274, y1: 200, n: 14, t: t, seed: 8, stroke: '#fff' });
        } });
        for (i = 0; i < 3; i++) { var ph = (t * 0.35 + i / 3) % 1; E(g, 'path', { d: 'M' + (cx - 40 + i * 40 + Math.sin(t + i) * 4) + ' ' + (160 - ph * 50) + 'c-8 -10 8 -16 0 -26', stroke: dk ? '#e2e8f0' : '#94a3b8', 'stroke-opacity': 0.5 * Math.sin(ph * Math.PI), 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }); }
        A.pill(g, cx, 96, 'hot water bath', '#C2410C');
      } else {
        shadow(g, cx, 361, 96, 5);
        A.rack(g, cx - 90, cx + 90, 290); tube();
        // pipette ready to add the reagent; a drop falls until the test is done
        if (!s.done) {
          E(g, 'path', { d: 'M' + (cx - 3) + ' 100l-2 -50h10l-2 50z', fill: 'url(#ll-glass)', stroke: 'var(--lab-glass)', 'stroke-width': 1.5 });
          E(g, 'path', { d: 'M' + (cx - 2) + ' 98l-1 -22h6l-1 22z', fill: T.cols[0][0] });
          E(g, 'rect', { x: cx - 8, y: 26, width: 16, height: 26, rx: 7, fill: '#334155' });
          var dp = (t * 0.8) % 1; E(g, 'path', { d: 'M' + cx + ' ' + (104 + dp * 90) + 'q-4 6 0 8q4 -2 0 -8z', fill: T.cols[0][0], 'fill-opacity': 1 - dp * 0.5 });
        }
      }
      if (p.test === 'benedict') A.pill(g, cx, 66, FOOD[p.food].label, '#A16207'); else A.tag(g, cx + 25, 150, cx + 60, 84, FOOD[p.food].label + ' sample', '#A16207');
      // the food sample and the reagent bottle
      foodIcon(g, p.food, 450, 350, dk);
      var bc = p.test === 'emulsion' ? '#e2e8f0' : T.cols[0][0];
      shadow(g, 560, 361, 22, 3);
      E(g, 'path', { d: 'M544 360v-46q0 -10 10 -12v-10h12v10q10 2 10 12v46z', fill: bc, 'fill-opacity': 0.88, stroke: '#334155', 'stroke-opacity': 0.4 });
      E(g, 'path', { d: 'M549 356v-40', stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 3, 'stroke-linecap': 'round' });
      E(g, 'rect', { x: 553, y: 282, width: 14, height: 10, rx: 2, fill: '#1e293b' });
      E(g, 'rect', { x: 548, y: 322, width: 24, height: 18, rx: 2, fill: '#fff', 'fill-opacity': 0.92 });
      E(g, 'text', { x: 560, y: 334.5, 'text-anchor': 'middle', style: 'font-size:6px;font-weight:800;fill:#334155' }, { iodine: 'IODINE', benedict: 'BENED.', biuret: 'BIURET', emulsion: 'ETHANOL' }[p.test]);
      // colour key card
      E(g, 'rect', { x: 384, y: 100, width: 196, height: 128, rx: 14, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' });
      E(g, 'text', { x: 482, y: 124, class: 'value', 'text-anchor': 'middle', style: 'font-size:14px' }, T.label);
      for (i = 0; i < 4; i++) {
        var on = s.done && r.lvl === i;
        if (on) E(g, 'rect', { x: 396 + i * 42, y: 138, width: 44, height: 44, rx: 11, fill: '#7E22CE', 'fill-opacity': 0.18 + 0.12 * Math.sin(t * 4) });
        E(g, 'rect', { x: 400 + i * 42, y: 142, width: 36, height: 36, rx: 8, fill: T.cols[i][0], stroke: on ? '#7E22CE' : 'rgba(0,0,0,.15)', 'stroke-width': on ? 4 : 1 });
        E(g, 'rect', { x: 404 + i * 42, y: 146, width: 28, height: 8, rx: 4, fill: '#fff', 'fill-opacity': 0.35 });
      }
      E(g, 'text', { x: 400, y: 200, class: 'label', style: 'font-size:11px' }, 'negative');
      E(g, 'text', { x: 564, y: 200, class: 'label', 'text-anchor': 'end', style: 'font-size:11px' }, 'strong');
      if (s.done) A.pill(g, 482, 262, r.pos ? T.nut + ' present ✓' : 'no ' + T.nut, r.pos ? '#15803D' : '#B91C1C');
    },

    particles: {
      title: 'What the test detects',
      legend: [{ color: '#f2c230', label: 'Glucose unit' }, { color: '#e0803a', label: 'Amino acid' }, { color: '#9cc7e8', label: 'Fat molecule' }],
      init: function () { return { tt: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var nut = TEST[p.test].nut, cy = h / 2 - 10, done = s.done, res = result(p.food, p.test), pos = res.pos, dk = cDark(cs), i, k;
        P.tt += dt; var tt = P.tt, al = done && !pos ? 0.3 : 1, ink = dk ? '#cbd5e1' : '#475569';
        var reag = TEST[p.test].cols[done ? res.lvl : 0][0];
        // reagent tint behind the molecule
        var bg = g.createRadialGradient(w / 2, cy, 20, w / 2, cy, 200); bg.addColorStop(0, rgba(p.test === 'emulsion' ? '#9cc7e8' : reag, dk ? 0.22 : 0.16)); bg.addColorStop(1, rgba(reag, 0));
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        g.font = '13px "Atkinson Hyperlegible", sans-serif'; g.textAlign = 'center'; g.fillStyle = ink;
        if (nut === 'starch') {
          for (i = 0; i < 14; i++) { var x = 34 + i * 22, y = cy + 16 * Math.sin(i / 1.6 + tt * 0.8); ring(g, x, y, 9, '#f2c230', al); }
          if (done && pos) for (i = 0; i < 10; i++) { var ix = 44 + i * 28; ball(g, ix, cy + 16 * Math.sin((ix - 34) / 22 / 1.6 + tt * 0.8), 3.4, '#2a2045'); }
          g.fillStyle = ink; g.fillText('starch: a long chain of glucose units', w / 2, cy + 64);
          if (done && pos) g.fillText('iodine fits inside the coil → blue-black', w / 2, cy + 84);
        }
        if (nut === 'sugar') {
          ring(g, w / 2 - 34, cy, 18, '#f2c230', al); ring(g, w / 2 + 34, cy, 18, '#f2c230', al);
          g.fillStyle = ink; g.fillText('glucose: one small sugar unit', w / 2, cy + 64);
          if (done && pos) { for (i = 0; i < 6 * res.lvl; i++) { var a = i * 1.1 + tt * 0.6, rr = 50 + (i * 13 % 30); ball(g, w / 2 + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr * 0.7, 4, '#c2410c'); } g.fillStyle = ink; g.fillText('sugar turns blue copper ions into a red-orange solid', w / 2, cy + 84); }
          else for (i = 0; i < 8; i++) { var a2 = i * 0.8 + tt * 0.6; ball(g, w / 2 + Math.cos(a2) * 120, cy + Math.sin(a2) * 50, 3.5, '#3d7fd6'); }
        }
        if (nut === 'protein') {
          var pts = []; for (i = 0; i < 12; i++) pts.push([36 + i * 26, cy + 18 * Math.sin(i + tt * 0.7)]);
          g.globalAlpha = al; g.strokeStyle = dk ? '#94a3b8' : '#64748b'; g.lineWidth = 3; g.beginPath(); pts.forEach(function (q, n) { g[n ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke(); g.globalAlpha = 1;
          pts.forEach(function (q, n) { ball(g, q[0], q[1], 9, ['#e0803a', '#c0392b', '#d35400', '#e67e22'][n % 4], al); });
          if (done && pos) for (i = 0; i < 11; i++) ball(g, (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2 - 12, 3.6, '#7b3fb0');
          g.fillStyle = ink; g.fillText('protein: a chain of amino acids', w / 2, cy + 64);
          if (done && pos) g.fillText('copper ions bond to the links → purple', w / 2, cy + 84);
        }
        if (nut === 'fat') {
          var fx = w / 2 - 70;
          g.globalAlpha = al; g.strokeStyle = '#7aa6c9'; g.lineWidth = 5; g.lineCap = 'round';
          for (i = 0; i < 3; i++) { g.beginPath(); for (k = 0; k <= 12; k++) g[k ? 'lineTo' : 'moveTo'](fx + 14 + k * 11, cy - 22 + i * 22 + (k % 2 ? -4 : 4) + Math.sin(tt + i) * (k / 12) * 3); g.stroke(); }
          g.globalAlpha = 1;
          ball(g, fx, cy - 22, 8, '#9cc7e8', al); ball(g, fx, cy, 8, '#9cc7e8', al); ball(g, fx, cy + 22, 8, '#9cc7e8', al);
          g.fillStyle = ink; g.fillText('fat: glycerol + three fatty acids', w / 2, cy + 64);
          if (done && pos) { for (i = 0; i < 5 * res.lvl; i++) { var ex = (i * 67 + tt * 8) % w, ey = 20 + (i * 41 % 50) + (i % 2 ? h - 90 : 0); ball(g, ex, ey, 5 + i % 3, '#f8fafc', 0.9); } g.fillStyle = ink; g.fillText('tiny fat droplets in water look cloudy white', w / 2, cy + 84); }
        }
        if (done && !pos) cPill(g, w / 2, 18, 'none in ' + FOOD[p.food].label.toLowerCase(), '#B91C1C');
        if (done && pos) cPill(g, w / 2, 18, FOOD[p.food].label + ' contains ' + nut, '#15803D');
        g.textAlign = 'left';
        return 'Each test reagent reacts with one kind of molecule. ' + (done ? (pos ? 'This food contains ' + nut + ', so the colour changed.' : 'No ' + nut + ' here, so the colour stays the same.') : 'Do the test to see the result.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
