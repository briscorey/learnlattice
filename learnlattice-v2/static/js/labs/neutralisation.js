/* Lab: Neutralisation and indicators.
 * 25.0 cm3 hydrochloric acid in a conical flask; 0.10 mol/dm3 sodium hydroxide added from a burette.
 * pH from strong acid / strong base with water's self-ionisation (Kw = 1.0e-14 at 25 degC):
 *   d = (n(H+) - n(OH-)) / V_total ;  [H+] = (d + sqrt(d^2 + 4Kw)) / 2 ;  pH = -log10[H+]
 * Indicator colours are typical chart colours; real colours vary by brand and lighting.
 */
(function (root) {
  'use strict';
  var KW = 1e-14, VA = 25.0, CB = 0.10, BURETTE = 50;
  function pH(ca, vb) {
    var nH = ca * VA / 1000, nOH = CB * vb / 1000, V = (VA + vb) / 1000;
    var d = (nH - nOH) / V, h = (d + Math.sqrt(d * d + 4 * KW)) / 2;
    return -Math.log10(h);
  }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(stops, x) {
    if (x <= stops[0][0]) return stops[0].slice(1);
    for (var i = 1; i < stops.length; i++) if (x <= stops[i][0]) {
      var a = stops[i - 1], b = stops[i], f = (x - a[0]) / (b[0] - a[0]), ca = hex(a[1]), cb = hex(b[1]);
      return ['rgb(' + ca.map(function (v, j) { return Math.round(v + (cb[j] - v) * f); }).join(',') + ')', f < 0.5 ? a[2] : b[2]];
    }
    return stops[stops.length - 1].slice(1);
  }
  var INDICATORS = {
    universal: { label: 'Universal indicator', stops: [[0, '#b5162b', 'red'], [2, '#e23b2a', 'red'], [3, '#ef6a22', 'orange'], [4, '#f49a1e', 'orange'], [5, '#f6c61f', 'yellow'], [6, '#e9de2a', 'yellow'], [7, '#4caf3d', 'green'], [8, '#2a9d8f', 'blue-green'], [9, '#2b6cb0', 'blue'], [10, '#283f9a', 'dark blue'], [11, '#3b2a8c', 'indigo'], [12, '#5b2a8c', 'purple'], [14, '#6d2a86', 'purple']] },
    litmus: { label: 'Litmus', stops: [[0, '#d0363a', 'red'], [4.5, '#d0363a', 'red'], [6.4, '#7a4aa0', 'purple'], [8.3, '#3b5fb5', 'blue'], [14, '#3b5fb5', 'blue']] },
    phenolphthalein: { label: 'Phenolphthalein', stops: [[0, '#f4f7fb', 'colourless'], [8.2, '#f4f7fb', 'colourless'], [9, '#f2a6cf', 'pale pink'], [10, '#d6338a', 'pink'], [14, '#d6338a', 'pink']] },
    cabbage: { label: 'Red cabbage', stops: [[0, '#c21e4a', 'red'], [2, '#c21e4a', 'red'], [4, '#b4377f', 'pink'], [6, '#7b3f9e', 'purple'], [7, '#6a4ab0', 'violet'], [8, '#3f62b5', 'blue'], [9, '#2f7f9a', 'blue-green'], [10, '#3c9a4a', 'green'], [12, '#9bbf2a', 'yellow-green'], [13, '#d7c22a', 'yellow'], [14, '#d7c22a', 'yellow']] }
  };
  function colour(ind, ph) { return mix(INDICATORS[ind].stops, ph); }
  var MODEL = { pH: pH, colour: colour, INDICATORS: INDICATORS, VA: VA, CB: CB, BURETTE: BURETTE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var ADD = { add5: 5, add1: 1, addDrop: 0.05 };

  /* ---------- drawing helpers (visual only) ---------- */
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function grad(d, id, stops, x2, y2, radial) {
    var e = radial ? S('radialGradient', { id: id, cx: radial[0], cy: radial[1], r: radial[2] }, d)
      : S('linearGradient', { id: id, x1: 0, y1: 0, x2: x2 == null ? 0 : x2, y2: y2 == null ? 1 : y2 }, d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, e); });
  }
  function txt(g, x, y, t, attrs) { var e = S('text', Object.assign({ x: x, y: y }, attrs || {}), g); e.textContent = t; return e; }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255];
    return 'rgb(' + c.map(function (v) { return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); }).join(',') + ')';
  }
  function ball(g, x, y, r, col, glow) {
    var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
    gr.addColorStop(0, shade(col, 0.65)); gr.addColorStop(0.55, col); gr.addColorStop(1, shade(col, -0.4));
    if (glow) { g.shadowColor = col; g.shadowBlur = glow; }
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    if (glow) g.shadowBlur = 0;
  }

  root.LLLab.register('neutralisation', {
    title: 'Neutralisation: adding alkali to acid',
    mode: 'steps',
    controls: [
      { id: 'ind', label: 'Indicator in the flask', type: 'select', value: 'universal', options: [
        { v: 'universal', label: 'Universal indicator' }, { v: 'litmus', label: 'Litmus' }, { v: 'phenolphthalein', label: 'Phenolphthalein' }, { v: 'cabbage', label: 'Red cabbage extract' }] },
      { id: 'ca', label: 'Hydrochloric acid in the flask (25.0 cm³)', type: 'select', value: '0.10', options: [
        { v: '0.10', label: '0.10 mol/dm³' }, { v: '0.20', label: '0.20 mol/dm³' }] }
    ],
    actions: [{ id: 'add5', label: 'Add 5 cm³' }, { id: 'add1', label: 'Add 1 cm³' }, { id: 'addDrop', label: 'Add 1 drop' }],
    init: function () { return { vb: 0 }; },
    act: function (s, id) { return { vb: Math.min(BURETTE, Math.round((s.vb + ADD[id]) * 100) / 100) }; },
    readings: function (s, p) {
      var ph = pH(+p.ca, s.vb), c = colour(p.ind, ph);
      return { ind: INDICATORS[p.ind].label, vb: s.vb, ph: Math.round(ph * 100) / 100, col: c[1] };
    },
    readoutText: function (r) { return 'NaOH added: ' + r.vb.toFixed(2) + ' cm³  ·  pH meter: ' + r.ph.toFixed(2) + '  ·  Colour: ' + r.col; },
    columns: [{ key: 'ind', label: 'Indicator' }, { key: 'vb', label: 'NaOH added (cm³)', dp: 2 }, { key: 'ph', label: 'pH', dp: 2 }, { key: 'col', label: 'Colour' }],
    graph: { x: 'vb', y: 'ph', xLabel: 'Volume of sodium hydroxide added (cm³)', yLabel: 'pH', xMax: function () { return 50; }, yMax: function () { return 14; },
      series: function (p) { return p.ca + ' mol/dm³ HCl, ' + INDICATORS[p.ind].label.toLowerCase(); } },
    notes: 'Model: strong acid and strong alkali at 25 °C, pH meter read to 2 decimal places. Indicator colours follow typical charts; real colours vary with the brand, the amount of indicator and the light. Neutral (pH 7) is reached at 25.0 cm³ for 0.10 mol/dm³ acid and 50.0 cm³ for 0.20 mol/dm³.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, ph = pH(+p.ca, s.vb), col = colour(p.ind, ph)[0], v, i, dark = isDark(), clk = (c && c.clock) || 0;
      var d = S('defs', null, g);
      grad(d, 'ne-sky', dark ? [[0, '#0b1730'], [1, '#27406b']] : [[0, '#8fd0ff'], [1, '#e6f6ff']]);
      grad(d, 'ne-wall', [[0, dark ? '#20324f' : '#ffffff', dark ? 0.5 : 0.7], [1, dark ? '#20324f' : '#dfeaf6', 0]]);
      grad(d, 'ne-beam', [[0, dark ? '#c7d7ff' : '#fff7d6', dark ? 0.10 : 0.55], [1, '#fff7d6', 0]], 0.6, 1);
      grad(d, 'ne-case', [[0, '#3a4a60'], [1, '#141c28']]);
      grad(d, 'ne-plate', [[0, '#f1f5f9'], [1, '#94a3b8']]);
      grad(d, 'ne-naoh', [[0, '#eaf4ff', 0.85], [1, '#bcdcf7', 0.9]], 1, 0);
      grad(d, 'ne-glow', [[0, col, 0.5], [1, col, 0]], null, null, [0.5, 0.5, 0.5]);
      // ---- backdrop: wall panel, window with daylight (night sky in dark mode)
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#ne-wall)' }, g);
      for (var py = 18; py < 350; py += 22) for (var px = 14 + (py % 44 ? 11 : 0); px < 640; px += 22) S('circle', { cx: px, cy: py, r: 1.3, fill: dark ? '#9fb7d9' : '#8aa7c4', 'fill-opacity': 0.22 }, g);
      S('rect', { x: 522, y: 10, width: 104, height: 100, rx: 6, fill: dark ? '#4b5b74' : '#ffffff', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 528, y: 16, width: 92, height: 88, rx: 3, fill: 'url(#ne-sky)' }, g);
      if (dark) { S('circle', { cx: 598, cy: 34, r: 9, fill: '#f8f3d4' }, g); S('circle', { cx: 603, cy: 31, r: 8, fill: '#27406b', 'fill-opacity': 0.9 }, g); [[540, 30], [560, 52], [578, 24], [550, 76]].forEach(function (st, k) { S('circle', { cx: st[0], cy: st[1], r: 1.2, fill: '#fff', opacity: 0.5 + 0.5 * Math.sin(clk * 2 + k) }, g); }); }
      else { S('circle', { cx: 600, cy: 34, r: 10, fill: '#ffe07a' }, g); S('ellipse', { cx: 552 + Math.sin(clk * 0.2) * 6, cy: 62, rx: 18, ry: 6, fill: '#fff', 'fill-opacity': 0.9 }, g); S('ellipse', { cx: 562 + Math.sin(clk * 0.2) * 6, cy: 57, rx: 10, ry: 6, fill: '#fff', 'fill-opacity': 0.9 }, g); }
      S('path', { d: 'M574 16v88M528 60h92', stroke: dark ? '#4b5b74' : '#ffffff', 'stroke-width': 4 }, g);
      S('path', { d: 'M528 104L380 360H560L620 104z', fill: 'url(#ne-beam)' }, g);
      A.bench(g);
      [[120, 44], [206, 72], [505, 92], [505, 112]].slice(0, 3).forEach(function (sh) { S('ellipse', { cx: sh[0], cy: 362, rx: sh[1], ry: 5, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.14 }, g); });
      A.stand(g, { x: 120, top: 20, arms: [{ y: 96, to: 206, jaw: true }] });
      // ---- burette 0-50 cm3, read top to bottom
      var bx = 206, by = 26, bh = 190, lvl = by + 6 + s.vb / BURETTE * (bh - 12);
      S('rect', { x: bx - 7, y: lvl, width: 14, height: by + bh - lvl - 2, fill: 'url(#ne-naoh)' }, g);
      S('path', { d: 'M' + (bx - 7) + ' ' + lvl + 'q7 5 14 0', fill: 'none', stroke: '#4f86b8', 'stroke-width': 1.6 }, g);
      S('rect', { x: bx - 9, y: by, width: 18, height: bh, rx: 4, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: bx - 5, y: by + 6, width: 3, height: bh - 12, rx: 1.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
      for (v = 0; v <= 50; v += 1) {
        var y = by + 6 + v / BURETTE * (bh - 12), big = v % 5 === 0;
        if (!big && v % 1 === 0) { S('line', { x1: bx + 9, x2: bx + 12, y1: y, y2: y, stroke: dark ? '#cbd5e1' : '#2f3b4a', 'stroke-width': 0.6 }, g); continue; }
        S('line', { x1: bx + 9, x2: bx + (v % 10 ? 15 : 21), y1: y, y2: y, stroke: dark ? '#e2e8f0' : '#2f3b4a', 'stroke-width': 1.1 }, g);
        if (v % 10 === 0) txt(g, bx + 26, y + 4, v, { class: 'label', style: 'font-weight:700' });
      }
      S('path', { d: 'M' + (bx - 9) + ' ' + (by + bh) + 'l5 24h8l5 -24', fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: bx - 16, y: by + bh + 8, width: 32, height: 8, rx: 3, fill: '#1F6FB2' }, g);
      S('circle', { cx: bx - 18, cy: by + bh + 12, r: 6.5, fill: '#1F6FB2', stroke: '#0b3d6b', 'stroke-width': 1 }, g);
      S('rect', { x: bx - 21, y: by + bh + 11, width: 6, height: 2, fill: '#fff', 'fill-opacity': 0.8 }, g);
      S('line', { x1: bx, x2: bx, y1: by + bh + 24, y2: by + bh + 34, stroke: '#7aa6c9', 'stroke-width': 2.5 }, g);
      var dr = 2.2 + 0.5 * Math.sin(clk * 2.5); // drop hanging at the tip
      S('ellipse', { cx: bx, cy: by + bh + 35 + dr * 0.6, rx: dr, ry: dr * 1.25, fill: '#d6ebff', stroke: '#7aa6c9', 'stroke-width': 0.8 }, g);
      // ---- magnetic stirrer + flask with indicator colour, swirling
      var bot = 340, fill = 0.35 + s.vb / BURETTE * 0.25, lv = bot - 12 - fill * 58;
      S('rect', { x: bx - 78, y: 340, width: 156, height: 20, rx: 6, fill: 'url(#ne-plate)', stroke: '#94a3b8' }, g);
      S('rect', { x: bx - 66, y: 337, width: 132, height: 5, rx: 2.5, fill: '#cbd5e1' }, g);
      S('circle', { cx: bx + 60, cy: 350, r: 5, fill: '#334155' }, g);
      S('line', { x1: bx + 60, y1: 350, x2: bx + 60 + 4 * Math.cos(2.3), y2: 350 - 4 * Math.sin(2.3), stroke: '#fff', 'stroke-width': 1.5 }, g);
      S('circle', { cx: bx - 60, cy: 350, r: 3, fill: '#22c55e' }, g);
      S('ellipse', { cx: bx, cy: lv + 30, rx: 80, ry: 46, fill: 'url(#ne-glow)', opacity: p.ind === 'phenolphthalein' && ph < 8.2 ? 0 : 0.55 }, g);
      var op = p.ind === 'phenolphthalein' && ph < 8.2 ? 0.22 : 0.85;
      A.flask(g, { x: bx, top: 262, bot: bot, neck: 14, neckH: 22, w: 70, level: lv, col: col, op: op,
        inside: function (gg) {
          var sw2 = Math.sin(clk * 2.2) * 0.5; // a gentle vortex from the stirrer
          S('path', { d: 'M' + (bx - 40) + ' ' + (lv + 4) + 'q40 ' + (9 + sw2 * 3) + ' 80 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': 0.55 }, gg);
          S('path', { d: 'M' + (bx - 30) + ' ' + (lv + 16) + 'q30 ' + 6 + ' 60 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.2, 'stroke-opacity': 0.3 }, gg);
          var ang = clk * 9, sl = 14 * Math.abs(Math.cos(ang));
          S('rect', { x: bx - sl - 3, y: bot - 9, width: 2 * sl + 6, height: 5, rx: 2.5, fill: '#f8fafc', stroke: '#94a3b8', 'stroke-width': 0.8 }, gg);
          S('rect', { x: bx + 18, y: 268, width: 7, height: bot - 280, rx: 3.5, fill: '#2f3b4a' }, gg);
          S('rect', { x: bx + 19.5, y: 270, width: 1.6, height: bot - 286, fill: '#fff', 'fill-opacity': 0.3 }, gg);
          S('ellipse', { cx: bx + 21.5, cy: bot - 12, rx: 6, ry: 4, fill: '#9cc7e8', stroke: '#5e8fb8', 'stroke-width': 0.8 }, gg);
        } });
      // ---- pH meter with probe lead
      A.wire(g, 470, 230, bx + 21, 268, '#2f3b4a');
      S('rect', { x: 420, y: 130, width: 170, height: 100, rx: 16, fill: 'url(#ne-case)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 424, y: 133, width: 162, height: 6, rx: 3, fill: '#fff', 'fill-opacity': 0.12 }, g);
      S('rect', { x: 432, y: 142, width: 146, height: 58, rx: 9, fill: '#0f1a12' }, g);
      S('rect', { x: 434, y: 144, width: 142, height: 18, rx: 8, fill: '#fff', 'fill-opacity': 0.05 }, g);
      txt(g, 505, 182, ph.toFixed(2), { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:30px' });
      txt(g, 470, 220, 'pH meter', { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:11.5px;font-weight:700' });
      var zone = ph < 6.5 ? 0 : ph <= 7.5 ? 1 : 2;
      ['#ef4444', '#22c55e', '#3b82f6'].forEach(function (lc, k) {
        S('circle', { cx: 530 + k * 16, cy: 216, r: 5, fill: lc, opacity: zone === k ? 1 : 0.22 }, g);
        if (zone === k) S('circle', { cx: 530 + k * 16, cy: 216, r: 8, fill: lc, opacity: 0.25 + 0.15 * Math.sin(clk * 4) }, g);
      });
      // ---- indicator colour chart
      var sx = 410, sy = 290;
      S('rect', { x: sx - 10, y: sy - 26, width: 215, height: 72, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      txt(g, sx, sy - 12, INDICATORS[p.ind].label + ' colours', { class: 'label', style: 'font-size:12px;font-weight:700' });
      for (var k = 0; k <= 14; k++) S('rect', { x: sx + k * 13, y: sy, width: 13, height: 18, fill: colour(p.ind, k)[0] }, g);
      S('rect', { x: sx, y: sy, width: 195, height: 18, rx: 4, fill: 'none', stroke: 'rgba(0,0,0,.15)' }, g);
      S('rect', { x: sx + 1, y: sy + 1, width: 193, height: 5, rx: 2.5, fill: '#fff', 'fill-opacity': 0.3 }, g);
      for (k = 0; k <= 14; k += 2) txt(g, sx + k * 13 + 6.5, sy + 32, k, { class: 'label', 'text-anchor': 'middle', style: 'font-size:10px' });
      var mx = sx + Math.max(0, Math.min(14, ph)) * 13 + 6.5, bob = Math.sin(clk * 3) * 1.5;
      S('path', { d: 'M' + mx + ' ' + (sy - 1 + bob) + 'l-6 -8h12z', fill: 'var(--lab-ink)' }, g);
      S('rect', { x: mx - 1, y: sy, width: 2, height: 18, fill: 'var(--lab-ink)' }, g);
      A.tag(g, bx + 8, 30, 290, 52, 'sodium hydroxide, 0.10 mol/dm³', '#1F6FB2');
      A.tag(g, bx + 30, 318, 262, 252, p.ca + ' mol/dm³ HCl, 25.0 cm³', '#C2410C');
    },

    particles: {
      focus: { x: 206, y: 318, r: 22 },
      legend: [{ color: '#e03a3a', label: 'H⁺' }, { color: '#2f6fd6', label: 'OH⁻' }, { color: '#a78bfa', label: 'Na⁺' }, { color: '#3aa35b', label: 'Cl⁻' }, { color: '#9cc7e8', label: 'H₂O formed' }],
      init: function (p, w, h, r) { return { ps: [], pairs: [], r: r, w: w, h: h, tt: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var ca = +p.ca, n0 = ca * VA, nOH = CB * s.vb; // mmol
        var scale = 14 / (0.10 * VA); // 14 H+ at the start for 0.10 acid
        var target = {
          H: Math.round(Math.max(0, n0 - nOH) * scale), OH: Math.round(Math.max(0, nOH - n0) * scale),
          Na: Math.round(nOH * scale), Cl: Math.round(n0 * scale), W: Math.round(Math.min(n0, nOH) * scale)
        };
        var r = P.r, count = function (t) { return P.ps.filter(function (o) { return o.t === t && !o.dead; }).length; };
        function add(t, y) { P.ps.push({ t: t, x: 10 + r() * (w - 20), y: y == null ? 10 + r() * (h - 20) : y, a: r() * 6.283 }); }
        if (!P.started) { P.started = true; for (var i = 0; i < target.Cl; i++) add('Cl'); for (i = 0; i < target.H; i++) add('H'); for (i = 0; i < target.Na; i++) add('Na'); for (i = 0; i < target.W; i++) add('W'); for (i = 0; i < target.OH; i++) add('OH'); }
        // reconcile with the chemistry: new Na+ arrive, H+ meet OH- and become water
        while (count('Na') < target.Na) add('Na', 4);
        var formed = count('W') + P.pairs.length;
        while (formed < target.W) {
          var hs = P.ps.filter(function (o) { return o.t === 'H' && !o.dead && !o.busy; });
          if (!hs.length) break;
          var hp = hs[Math.floor(r() * hs.length)]; hp.busy = true;
          var oh = { t: 'OH', x: hp.x + (r() - 0.5) * 120, y: 4, a: 0, busy: true };
          P.ps.push(oh); P.pairs.push({ h: hp, oh: oh, life: 0.9 }); formed++;
        }
        while (count('OH') - P.pairs.length < target.OH) add('OH', 4);
        while (count('H') > target.H + P.pairs.length) { var e = P.ps.filter(function (o) { return o.t === 'H' && !o.busy; }).pop(); if (!e) break; e.dead = true; }
        while (count('W') > target.W) { var wv = P.ps.filter(function (o) { return o.t === 'W'; }).pop(); wv.dead = true; }
        while (count('Na') > target.Na) { var nv = P.ps.filter(function (o) { return o.t === 'Na'; }).pop(); nv.dead = true; }
        var sp = 45, dark = isDark();
        P.tt += dt;
        // the solution, tinted with the indicator colour it has now
        var ph = pH(ca, s.vb), sol = colour(p.ind, ph)[0];
        g.save(); g.globalAlpha = p.ind === 'phenolphthalein' && ph < 8.2 ? 0.05 : dark ? 0.22 : 0.16; g.fillStyle = sol; g.fillRect(0, 0, w, h); g.restore();
        var vg = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 230);
        vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,0,0.22)' : 'rgba(30,60,100,0.10)');
        g.fillStyle = vg; g.fillRect(0, 0, w, h);
        P.pairs = P.pairs.filter(function (pr) {
          pr.life -= dt;
          pr.oh.x += (pr.h.x - pr.oh.x) * Math.min(1, dt * 4); pr.oh.y += (pr.h.y - pr.oh.y) * Math.min(1, dt * 4);
          // attraction line between the meeting ions
          g.strokeStyle = 'rgba(250,190,40,' + (0.3 + 0.5 * (1 - pr.life)) + ')'; g.lineWidth = 2; g.setLineDash([3, 3]);
          g.beginPath(); g.moveTo(pr.h.x, pr.h.y); g.lineTo(pr.oh.x, pr.oh.y); g.stroke(); g.setLineDash([]);
          if (pr.life <= 0) { pr.h.dead = true; pr.oh.dead = true; P.ps.push({ t: 'W', x: pr.h.x, y: pr.h.y, a: r() * 6.283, flash: 0.5 }); return false; }
          return true;
        });
        P.ps = P.ps.filter(function (o) { return !o.dead; });
        var C = { H: '#e03a3a', OH: '#2f6fd6', Na: '#a78bfa', Cl: '#3aa35b', W: '#9cc7e8' };
        P.ps.forEach(function (o) {
          if (!o.busy) {
            o.a += (r() - 0.5) * 0.7; o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
            if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < 8 || o.y > h - 8) o.a = -o.a;
            o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(8, Math.min(h - 8, o.y));
          }
          if (o.t === 'W') {
            ball(g, o.x - 6.5, o.y + 5, 3.4, '#e8f1fa'); ball(g, o.x + 6.5, o.y + 5, 3.4, '#e8f1fa');
            ball(g, o.x, o.y, 6.2, C.W);
            if (o.flash > 0) { o.flash -= dt; g.strokeStyle = 'rgba(250,190,40,' + o.flash * 2 + ')'; g.lineWidth = 3; g.beginPath(); g.arc(o.x, o.y, 18 - o.flash * 12, 0, 6.283); g.stroke(); }
          } else {
            var rad = o.t === 'H' ? 5.5 : o.t === 'OH' ? 6.5 : 7;
            if (o.t === 'Na' || o.t === 'Cl') { g.fillStyle = o.t === 'Na' ? 'rgba(167,139,250,0.16)' : 'rgba(58,163,91,0.14)'; g.beginPath(); g.arc(o.x, o.y, rad + 5, 0, 6.283); g.fill(); }
            ball(g, o.x, o.y, rad, C[o.t], o.t === 'H' || o.t === 'OH' ? 7 : 0);
            g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center';
            g.fillText(o.t === 'H' || o.t === 'Na' ? '+' : '−', o.x, o.y + 3);
          }
        });
        g.textAlign = 'left';
        return 'H⁺ left: ' + target.H + '  ·  OH⁻ in excess: ' + target.OH + '  ·  water molecules formed: ' + target.W +
          '. H⁺ + OH⁻ → H₂O. Na⁺ and Cl⁻ stay dissolved: they are spectator ions.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
