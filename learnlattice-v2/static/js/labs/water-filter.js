/* Lab: Design a filter to clean muddy water (Grade 7 Clean Water Challenge).
 * 200 cm3 of muddy water at about 400 NTU. Three kinds of dirt: coarse grit (40 NTU), silt (200 NTU), clay and colour (160 NTU).
 * Each layer removes a share of each kind that reaches it; fine layers clog if coarse grit reaches them.
 * Reference levels shown: about 4 to 5 NTU looks cloudy (WHO, 2017 turbidity brief); below 1 NTU is wanted before disinfection.
 * Filtered water can still carry microbes: this lab never calls water safe to drink.
 */
(function (root) {
  'use strict';
  var DIRT = { coarse: 40, silt: 200, clay: 160 };
  var MAT = {
    none: { label: 'Nothing', rem: [0, 0, 0], R: 0, fine: false, col: null },
    gravel: { label: 'Gravel', rem: [0.90, 0.10, 0.00], R: 0.2, fine: false, col: '#8d8a85' },
    coarse: { label: 'Coarse sand', rem: [0.98, 0.50, 0.05], R: 1.0, fine: false, col: '#d9b77a' },
    fine: { label: 'Fine sand', rem: [0.99, 0.85, 0.40], R: 3.0, fine: true, col: '#ead6a5' },
    charcoal: { label: 'Activated charcoal', rem: [0.95, 0.60, 0.75], R: 2.0, fine: true, col: '#3b3b3b' },
    cotton: { label: 'Cotton wool', rem: [0.90, 0.50, 0.15], R: 1.5, fine: true, col: '#f3f3f3' }
  };
  var PRE = { none: [0, 0, 0], settle: [0.90, 0.60, 0.10], alum: [0.95, 0.95, 0.90] };
  function design(p) {
    var layers = [p.l1, p.l2, p.l3].filter(function (m) { return m && m !== 'none'; });
    var left = PRE[p.pre].map(function (r) { return 1 - r; });
    var R = 0, clog = 0;
    layers.forEach(function (m) {
      var M = MAT[m];
      if (M.fine) clog += left[0] * M.rem[0] * 3;
      R += M.R;
      left = left.map(function (v, i) { return v * (1 - M.rem[i]); });
    });
    var ntu = DIRT.coarse * left[0] + DIRT.silt * left[1] + DIRT.clay * left[2];
    var time = layers.length ? 20 + 25 * R * (1 + clog) : 5;
    return { layers: layers, ntu: Math.round(ntu * 10) / 10, time: Math.round(time), left: left, clog: clog };
  }
  var MODEL = { DIRT: DIRT, MAT: MAT, PRE: PRE, design: design, COLLECT: 185 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var layerOpts = Object.keys(MAT).map(function (k) { return { v: k, label: MAT[k].label }; });
  function muddy(ntu) { var a = Math.min(0.9, 0.05 + Math.log10(1 + ntu) / 3.2); return 'rgba(140,100,55,' + a.toFixed(2) + ')'; }
  function name(p) { var d = design(p); return (d.layers.map(function (m) { return MAT[m].label.toLowerCase(); }).join(' / ') || 'no filter') + (p.pre === 'none' ? '' : p.pre === 'settle' ? ', settled first' : ', alum + settled'); }

  /* ---------- local visual helpers (bench + zoom view) ---------- */
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function grad(d, id, stops, o) {
    o = o || {};
    var e = o.radial ? S('radialGradient', { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r || 0.5, fx: o.fx, fy: o.fy }, d)
      : S('linearGradient', { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 }, d);
    stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, e); });
    return e;
  }
  function txt(g, x, y, s, attrs) { var t = S('text', Object.assign({ x: x, y: y }, attrs || {}), g); t.textContent = s; return t; }
  function shadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || 5, fill: '#06121f', 'fill-opacity': op == null ? 0.2 : op }, g); }
  /* bench top with wood grain, a lit lip and a darker front edge, plus faint backsplash tiles */
  function deck(g, tiles) {
    if (tiles !== false) {
      for (var ty = 280; ty < 360; ty += 26) S('line', { x1: 0, x2: 640, y1: ty, y2: ty, stroke: 'var(--lab-line)', 'stroke-opacity': 0.55 }, g);
      for (var r = 0; r < 3; r++) for (var tx = (r % 2) * 26; tx < 640; tx += 52) S('line', { x1: tx, x2: tx, y1: 280 + r * 26, y2: 306 + r * 26, stroke: 'var(--lab-line)', 'stroke-opacity': 0.4 }, g);
    }
    LLLab.art.bench(g);
    var w = LLLab.rng(77);
    for (var i = 0; i < 6; i++) { var y = 366 + i * 5 + w() * 2; S('path', { d: 'M0 ' + y + 'C160 ' + (y - 2 + w() * 4) + ' 420 ' + (y + 3 - w() * 4) + ' 640 ' + y, fill: 'none', stroke: '#3b2410', 'stroke-opacity': 0.07, 'stroke-width': 1.2 }, g); }
    S('rect', { x: 0, y: 388, width: 640, height: 12, fill: '#1a0f05', 'fill-opacity': 0.18 }, g);
  }
  /* canvas helpers */
  function rgbOf(h) {
    if (h[0] !== '#') { var m = h.match(/\d+(\.\d+)?/g); return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128]; }
    if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function tint(h, k, a) {
    var c = rgbOf(h).map(function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); });
    return a == null ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + a + ')';
  }
  /* a 3D-shaded sphere */
  function ball(c, x, y, r, col, a) {
    var gr = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
    gr.addColorStop(0, tint(col, 0.65)); gr.addColorStop(0.45, col); gr.addColorStop(1, tint(col, -0.45));
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.globalAlpha = 1;
  }
  function wellDark(cs) { var c = rgbOf((cs && cs.getPropertyValue('--lab-well').trim()) || '#f4f7fb'); return c[0] + c[1] + c[2] < 300; }
  function label(c, s, x, y, dark, align, size) {
    c.font = '700 ' + (size || 11) + 'px system-ui, sans-serif'; c.textAlign = align || 'left';
    c.fillStyle = dark ? 'rgba(226,236,248,.85)' : 'rgba(30,45,64,.8)'; c.fillText(s, x, y); c.textAlign = 'left';
  }
  var GRAIN = { gravel: ['#b9b4ab', '#8d8a85', '#5e5b56'], coarse: ['#f0d6a0', '#d9b77a', '#a8854a'], fine: ['#f8ecc8', '#ead6a5', '#c4ab72'], charcoal: ['#6b6b6b', '#2f2f2f', '#111'], cotton: ['#ffffff', '#f3f3f3', '#cfd4da'] };
  function stone(g, x, y, r, rnd, fill) {
    var d = '';
    for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283 + rnd() * 0.4, rr = r * (0.75 + rnd() * 0.35); d += (k ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr * 0.78).toFixed(1); }
    S('path', { d: d + 'z', fill: fill, 'stroke-linejoin': 'round' }, g);
  }
  function layerBg(P, d, w, h, top, lh, dark) {
    var key = d.layers.join(',') + dark;
    if (P.bgKey === key && P.bg) return P.bg;
    var cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
    var c = cv.getContext('2d'); c.scale(2, 2);
    d.layers.forEach(function (m, i) {
      var M = MAT[m], ly = top + i * lh, G = GRAIN[m], rnd = LLLab.rng(i + 9);
      var bg = c.createLinearGradient(0, ly, 0, ly + lh); bg.addColorStop(0, tint(G[1], 0, 0.35)); bg.addColorStop(1, tint(G[2], 0, 0.45));
      c.fillStyle = bg; c.fillRect(0, ly, w, lh);
      if (m === 'cotton') {
        c.lineCap = 'round';
        for (var k = 0; k < 46; k++) { c.strokeStyle = k % 3 ? 'rgba(255,255,255,.85)' : 'rgba(170,180,195,.7)'; c.lineWidth = 1.5 + rnd() * 1.5; var x = rnd() * w, y = ly + rnd() * lh; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + rnd() * 60 - 30, y + rnd() * 30 - 15, x + rnd() * 60 - 30, y + rnd() * 30 - 15, x + rnd() * 80 - 40, y + rnd() * 20 - 10); c.stroke(); }
        c.lineCap = 'butt';
      } else {
        var gs = m === 'gravel' ? 16 : m === 'coarse' ? 8 : m === 'charcoal' ? 10 : 5;
        c.save(); c.beginPath(); c.rect(0, ly, w, lh); c.clip();
        for (k = 0; k < (w * lh) / (gs * gs * 5); k++) {
          var gx = rnd() * w, gy = ly + rnd() * lh, rr = gs * (0.75 + rnd() * 0.4);
          var gr = c.createRadialGradient(gx - rr * 0.35, gy - rr * 0.4, rr * 0.1, gx, gy, rr); gr.addColorStop(0, G[0]); gr.addColorStop(0.55, G[1]); gr.addColorStop(1, G[2]);
          c.fillStyle = gr; c.beginPath();
          for (var v = 0; v < 7; v++) { var a = v / 7 * 6.283, q = rr * (0.8 + rnd() * 0.3); c[v ? 'lineTo' : 'moveTo'](gx + Math.cos(a) * q, gy + Math.sin(a) * q * 0.85); }
          c.closePath(); c.fill();
          if (m === 'charcoal') { c.fillStyle = 'rgba(0,0,0,.6)'; for (v = 0; v < 3; v++) { c.beginPath(); c.arc(gx + (rnd() - 0.5) * rr, gy + (rnd() - 0.5) * rr, 1.3, 0, 6.283); c.fill(); } }
        }
        c.restore();
      }
      c.font = '700 11px system-ui, sans-serif'; c.fillStyle = dark ? 'rgba(10,18,32,.7)' : 'rgba(255,255,255,.75)'; c.fillRect(4, ly + 3, c.measureText(M.label).width + 12, 16); c.fillStyle = dark ? '#e2e8f0' : '#334155'; c.fillText(M.label, 10, ly + 15);
    });
    P.bg = cv; P.bgKey = key; return cv;
  }

  root.LLLab.register('water-filter', {
    title: 'Design a water filter',
    mode: 'timed', maxTime: 900, recordOnDone: true,
    controls: [
      { id: 'pre', label: 'Before filtering', type: 'select', value: 'none', options: [{ v: 'none', label: 'Pour straight in' }, { v: 'settle', label: 'Let it settle for 10 min' }, { v: 'alum', label: 'Add alum, then settle' }] },
      { id: 'l1', label: 'Top layer', type: 'select', value: 'gravel', options: layerOpts },
      { id: 'l2', label: 'Middle layer', type: 'select', value: 'coarse', options: layerOpts },
      { id: 'l3', label: 'Bottom layer', type: 'select', value: 'fine', options: layerOpts }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    done: function (s, p) { return s.t >= design(p).time; },
    readings: function (s, p) {
      var d = design(p), v = Math.round(MODEL.COLLECT * Math.min(1, s.t / d.time));
      return { pre: p.pre === 'none' ? 'none' : p.pre === 'settle' ? 'settled' : 'alum + settled', layers: d.layers.map(function (m) { return MAT[m].label; }).join(', ') || 'none',
        time: Math.round(s.t), vol: v, ntu: v > 0 ? d.ntu : null, flow: s.t >= d.time ? d.time : null };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Filtered water: ' + r.vol + ' cm³' + (r.ntu != null ? '  ·  Turbidity: ' + r.ntu.toFixed(1) + ' NTU' : ''); },
    tiles: ['flow', 'vol', 'ntu'],
    columns: [{ key: 'pre', label: 'Before filtering' }, { key: 'layers', label: 'Layers, top to bottom' }, { key: 'flow', label: 'Time to filter (s)', dp: 0 }, { key: 'vol', label: 'Volume (cm³)', dp: 0 }, { key: 'ntu', label: 'Turbidity (NTU)', dp: 1 }],
    graph: { x: 'flow', y: 'ntu', xLabel: 'Time to filter 200 cm³ (s)', yLabel: 'Turbidity of filtered water (NTU)', join: false, xMax: function () { return 100; }, yMax: function () { return 50; },
      series: function (p) { return name(p); } },
    notes: 'Simplified model of 200 cm³ of muddy water at about 400 NTU. Water at about 4 to 5 NTU or more looks cloudy; water works aim for below 1 NTU before they disinfect. Clear is not the same as safe: filtering does not reliably remove bacteria and viruses, so never drink water you have filtered in class.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, d = design(p), prog = Math.min(1, s.t / d.time), running = s.t > 0 && prog < 1, clk = (c && c.clock) || 0, dark = isDark(), i, k;
      var df = S('defs', null, g);
      grad(df, 'wf-sky', dark ? [[0, '#0f1e3a'], [1, '#22406b']] : [[0, '#bfe3ff'], [1, '#eef7ff']]);
      grad(df, 'wf-bottle', [[0, '#d7ecfa', 0.5], [0.15, '#ffffff', 0.15], [0.8, '#bcd9ee', 0.1], [1, '#d7ecfa', 0.45]], { x2: 1, y2: 0 });
      grad(df, 'wf-beam', [[0, '#fff7c2', 0.9], [1, '#fff7c2', 0]], { x2: 1, y2: 0 });
      Object.keys(GRAIN).forEach(function (m) {
        grad(df, 'wf-l' + m, [[0, GRAIN[m][1]], [1, GRAIN[m][2]]]);
        grad(df, 'wf-g' + m, [[0, GRAIN[m][0]], [0.6, GRAIN[m][1]], [1, GRAIN[m][2]]], { radial: true, cx: 0.35, cy: 0.3, r: 0.75 });
      });
      // window onto a muddy river
      S('rect', { x: 470, y: 22, width: 150, height: 120, rx: 6, fill: 'url(#wf-sky)' }, g);
      S('path', { d: 'M470 104q40 -34 80 -12t70 -20v70h-150z', fill: dark ? '#1f3d2a' : '#7cc47f' }, g);
      S('path', { d: 'M470 124q50 -16 90 -8t60 -10v36h-150z', fill: '#9a7346' }, g);
      for (i = 0; i < 3; i++) S('path', { d: 'M' + (480 + i * 46 + (clk * 12 % 46)) + ' ' + (128 + i % 2 * 5) + 'h18', stroke: '#c9a77a', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
      if (dark) S('circle', { cx: 596, cy: 44, r: 9, fill: '#f8fafc', 'fill-opacity': 0.85 }, g); else S('circle', { cx: 596, cy: 44, r: 11, fill: '#fde047' }, g);
      S('rect', { x: 470, y: 22, width: 150, height: 120, rx: 6, fill: 'none', stroke: 'var(--lab-line)', 'stroke-width': 6 }, g);
      S('path', { d: 'M545 22v120M470 82h150', stroke: 'var(--lab-line)', 'stroke-width': 4 }, g);
      deck(g);
      A.stand(g, { x: 60, top: 40, arms: [{ y: 150, to: 120, jaw: true }] });
      var x = 120, w = 120, y0 = 70, h = 170, lh = d.layers.length ? (h - 50) / d.layers.length : 0, top = 1 - prog;
      var inNtu = p.pre === 'none' ? 400 : p.pre === 'settle' ? 120 : 15;
      if (top > 0.01) {
        var wy = y0 + 50 - 46 * top;
        A.liquid(g, 'M' + (x + 2) + ' ' + wy + 'h' + (w - 4) + 'v' + 46 * top + 'h' + (-(w - 4)) + 'z', muddy(inNtu), 1, x + w / 2, wy, w / 2 - 3);
        var mr = LLLab.rng(41), nm = Math.round(4 + Math.log10(1 + inNtu) * 5);
        for (i = 0; i < nm; i++) { var mx = x + 8 + ((mr() * (w - 16) + clk * (6 + mr() * 8)) % (w - 16)), my = wy + 4 + mr() * Math.max(2, 46 * top - 8) + Math.sin(clk * 2 + i) * 1.5; S('circle', { cx: mx, cy: my, r: 1 + mr() * 1.6, fill: '#6b4a26', 'fill-opacity': 0.55 }, g); }
      }
      d.layers.forEach(function (m, li) {
        var M = MAT[m], ly = y0 + 50 + li * lh, rnd = LLLab.rng(li + 3);
        S('rect', { x: x + 2, y: ly, width: w - 4, height: lh, fill: 'url(#wf-l' + m + ')' }, g);
        if (m === 'gravel') for (k = 0; k < 16; k++) stone(g, x + 8 + rnd() * (w - 16), ly + 5 + rnd() * (lh - 10), 6 + rnd() * 3, rnd, 'url(#wf-ggravel)');
        else if (m === 'coarse' || m === 'fine') for (k = 0; k < (m === 'coarse' ? 46 : 60); k++) S('circle', { cx: x + 5 + rnd() * (w - 10), cy: ly + 2 + rnd() * (lh - 4), r: (m === 'coarse' ? 2.4 : 1.3) * (0.7 + rnd() * 0.6), fill: 'url(#wf-g' + m + ')' }, g);
        else if (m === 'charcoal') for (k = 0; k < 18; k++) { stone(g, x + 8 + rnd() * (w - 16), ly + 4 + rnd() * (lh - 8), 4 + rnd() * 3, rnd, 'url(#wf-gcharcoal)'); }
        else for (k = 0; k < 16; k++) S('circle', { cx: x + 8 + rnd() * (w - 16), cy: ly + 4 + rnd() * (lh - 8), r: 5 + rnd() * 3, fill: '#fff', 'fill-opacity': 0.75 }, g);
        if (li === 0 && prog > 0) S('rect', { x: x + 2, y: ly, width: w - 4, height: Math.min(lh, 6 + 10 * prog), fill: '#6b4a26', 'fill-opacity': (0.15 + 0.35 * prog * Math.min(1, inNtu / 120)).toFixed(2) }, g);
        A.tag(g, x + 6, ly + lh / 2, 300, 80 + li * 36, M.label, ['#A16207', '#C2410C', '#0E7490'][li % 3]);
      });
      // the bottle (cut, upside down) with ridges and a cap at the spout
      S('path', { d: 'M' + x + ' ' + y0 + 'V' + (y0 + h) + 'l' + (w / 2 - 10) + ' 30h20l' + (w / 2 - 10) + ' -30V' + y0, fill: 'url(#wf-bottle)', class: 'glass' }, g);
      for (k = 1; k < 4; k++) S('path', { d: 'M' + (x + 1) + ' ' + (y0 + k * 40) + 'h' + (w - 2), stroke: 'var(--lab-glass)', 'stroke-opacity': 0.35, 'stroke-width': 1.2 }, g);
      S('rect', { x: x + w / 2 - 12, y: y0 + h + 28, width: 24, height: 8, rx: 2, fill: '#2563eb' }, g);
      S('path', { d: 'M' + (x + 7) + ' ' + (y0 + 8) + 'V' + (y0 + h - 8), stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, g);
      if (d.clog > 0.5) A.pill(g, x + w / 2, y0 - 16, 'clogging: grit is blocking a fine layer', '#B91C1C');
      if (running) for (i = 0; i < 3; i++) { var ph = (clk * 1.6 + i / 3) % 1; S('path', { d: 'M' + (x + w / 2) + ' ' + (y0 + h + 40 + ph * 36) + 'q-4 7 0 9q4 -2 0 -9z', fill: muddy(Math.max(d.ntu, 40)) }, g); }
      shadow(g, x + w / 2, 360, 60, 4);
      var lev = 0.85 * prog, lvy = 358 - 4 - 70 * lev;
      A.beaker(g, { x: x + w / 2, y: 358, w: 110, h: 84, level: lev, col: muddy(d.ntu), op: 1, inside: function () {
        if (prog > 0.05) {
          for (i = 0; i < 2; i++) { var rp = (clk * 0.8 + i / 2) % 1; S('ellipse', { cx: x + w / 2, cy: lvy + 1, rx: 4 + rp * 40, ry: 0.8 + rp * 1.6, fill: 'none', stroke: '#fff', 'stroke-opacity': (0.55 * (1 - rp)).toFixed(2) }, g); }
          if (lvy < 326) {
            var vis = Math.min(0.85, 0.08 + Math.log10(1 + d.ntu) / 2.2);
            S('rect', { x: x + w / 2 - 53, y: 327, width: 106, height: 8, fill: 'url(#wf-beam)', 'fill-opacity': vis.toFixed(2), transform: 'rotate(180 ' + (x + w / 2) + ' 331)' }, g);
          }
          var gr3 = LLLab.rng(8);
          for (i = 0; i < 3; i++) { var gx = x + w / 2 - 30 + gr3() * 60 + Math.sin(clk * 1.3 + i * 2) * 4, gy = Math.max(lvy + 8, 330 + gr3() * 18) + Math.cos(clk + i) * 2; S('ellipse', { cx: gx, cy: gy, rx: 3.2, ry: 2, fill: '#22c55e', 'fill-opacity': 0.6, transform: 'rotate(' + Math.round(Math.sin(clk * 2 + i) * 30) + ' ' + gx + ' ' + gy + ')' }, g); }
        }
      } });
      // torch shining through the collected water: the beam shows up more in cloudy water
      S('rect', { x: 246, y: 325, width: 40, height: 12, rx: 4, fill: '#334155' }, g);
      S('rect', { x: 240, y: 323, width: 8, height: 16, rx: 2, fill: '#64748b' }, g);
      S('circle', { cx: 241, cy: 331, r: 3, fill: '#fef08a', filter: prog > 0 ? 'url(#ll-glow)' : null }, g);
      // turbidity meter with a sample vial
      var tx = 410, ty = 206;
      S('rect', { x: tx, y: ty, width: 190, height: 108, rx: 16, fill: '#1d2735', stroke: '#475569', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: tx + 4, y: ty + 4, width: 182, height: 6, rx: 3, fill: '#fff', 'fill-opacity': 0.08 }, g);
      S('rect', { x: tx + 12, y: ty + 14, width: 122, height: 54, rx: 8, fill: '#0f1a12' }, g);
      txt(g, tx + 73, ty + 50, prog > 0 ? d.ntu.toFixed(1) + ' NTU' : '---', { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:' + (prog > 0 && d.ntu >= 100 ? 20 : 23) + 'px' });
      S('rect', { x: tx + 146, y: ty + 12, width: 32, height: 64, rx: 6, fill: '#0b1220' }, g);
      S('rect', { x: tx + 152, y: ty - 8, width: 20, height: 74, rx: 5, fill: 'url(#ll-glass)', stroke: 'var(--lab-glass)', 'stroke-width': 1.5 }, g);
      if (prog > 0) S('rect', { x: tx + 154, y: ty + 14, width: 16, height: 50, rx: 3, fill: muddy(d.ntu) }, g);
      S('rect', { x: tx + 150, y: ty - 14, width: 24, height: 8, rx: 2, fill: '#0E7490' }, g);
      txt(g, tx + 95, ty + 96, 'Turbidity meter', { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:11.5px;font-weight:700' });
      if (prog > 0) A.pill(g, 505, 336, d.ntu < 1 ? 'Below 1 NTU: ready to disinfect' : d.ntu < 5 ? 'Looks clear' : d.ntu < 25 ? 'Visibly cloudy' : 'Murky', d.ntu < 1 ? '#15803D' : d.ntu < 25 ? '#A16207' : '#7c4a1c');
      if (prog > 0) {
        A.pill(g, 505, 172, 'Not safe to drink yet: germs!', '#B91C1C');
        for (i = 0; i < 3; i++) { var bx = 420 + i * 85 + Math.sin(clk * 1.5 + i) * 3, by = 190 + Math.cos(clk * 2 + i) * 2; S('ellipse', { cx: bx, cy: by, rx: 6, ry: 3.6, fill: '#22c55e', stroke: '#15803D', transform: 'rotate(' + (i * 40 - 30) + ' ' + bx + ' ' + by + ')' }, g); S('path', { d: 'M' + (bx + 5) + ' ' + by + 'q4 ' + (2 * Math.sin(clk * 6 + i)) + ' 7 0', fill: 'none', stroke: '#15803D', 'stroke-width': 1.2 }, g); }
      }
    },

    particles: {
      focus: { x: 180, y: 170, r: 24 },
      title: 'Particle view: inside the filter',
      legend: [{ color: '#7a5230', label: 'Grit' }, { color: '#b08458', label: 'Silt' }, { color: '#c9a27a', label: 'Clay' }],
      init: function (p, w, h, r) { return { ps: [], r: r, acc: 0, trapped: [0, 0, 0], out: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var d = design(p), n = d.layers.length, top = 40, lh = n ? (h - top - 30) / n : 0, r = P.r, dark = wellDark(cs);
        var mg = g.createLinearGradient(0, 0, 0, top); mg.addColorStop(0, 'rgba(140,100,55,.12)'); mg.addColorStop(1, 'rgba(140,100,55,.28)'); g.fillStyle = mg; g.fillRect(0, 0, w, top);
        label(g, 'muddy water pours in', 8, 15, dark);
        if (n) g.drawImage(layerBg(P, d, w, h, top, lh, dark), 0, 0, w, h);
        // pre-treatment changes what arrives
        var arrive = PRE[p.pre].map(function (v) { return 1 - v; });
        var running = s.t > 0 && s.t < d.time;
        P.acc += running || !s.t ? dt * 7 : 0;
        while (P.acc > 1) {
          P.acc -= 1; var cls = r() < 0.2 ? 0 : r() < 0.55 ? 1 : 2;
          if (r() < arrive[cls]) P.ps.push({ c: cls, x: r() * w, y: 0, layer: -1, stop: null });
        }
        P.ps.forEach(function (o) {
          if (o.stop != null) return;
          o.y += (o.c === 0 ? 40 : 28) * dt; o.x += (r() - 0.5) * 2;
          var L = n ? Math.floor((o.y - top) / lh) : -1;
          if (L >= 0 && L < n && L !== o.layer) {
            o.layer = L;
            if (r() < MAT[d.layers[L]].rem[o.c]) { o.stop = top + L * lh + r() * lh; P.trapped[o.c]++; }
          }
          if (o.stop != null) o.y = o.stop;
          if (o.y > h) { o.gone = true; P.out++; }
        });
        P.ps = P.ps.filter(function (o) { return !o.gone; }).slice(-260);
        var cols = ['#7a5230', '#b08458', '#c9a27a'], rad = [5, 3.2, 1.8];
        P.ps.forEach(function (o) {
          if (o.stop == null && o.c === 0) { g.strokeStyle = 'rgba(122,82,48,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(o.x, o.y - 10); g.lineTo(o.x, o.y - 3); g.stroke(); }
          ball(g, o.x, o.y, rad[o.c] + (o.c === 2 ? 0.4 : 0), cols[o.c]);
          if (o.stop != null && o.c < 2) { g.strokeStyle = 'rgba(185,28,28,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(o.x, o.y, rad[o.c] + 2, 0, 6.283); g.stroke(); }
        });
        var bg2 = g.createLinearGradient(0, h - 26, 0, h); bg2.addColorStop(0, 'rgba(110,175,235,.18)'); bg2.addColorStop(1, 'rgba(110,175,235,.35)');
        g.fillStyle = bg2; g.fillRect(0, h - 26, w, 26);
        label(g, 'got through to the filtered water: ' + P.out, 6, h - 9, dark);
        return n ? 'Big grit is stopped by the first layers. Tiny clay particles slip between sand grains, so they need fine sand, charcoal or alum to catch them. Put coarse layers on top, or the grit clogs the fine ones.'
          : 'With no layers, every bit of dirt goes straight through.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
