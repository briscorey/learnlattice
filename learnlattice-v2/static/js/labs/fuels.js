/* Lab: Which alcohol fuel releases the most energy per gram?
 * A spirit burner heats 100 cm3 (100 g) of water in a copper can until it is 20 degC warmer.
 * Energy of combustion (kJ/g, data book values): methanol 22.7, ethanol 29.7, propan-1-ol 33.6, butan-1-ol 36.1.
 * Only part of the energy reaches the water: 30% with no draught shield, 45% with one (illustrative).
 * Fuel burns at about 0.02 g/s. Balance reads to 0.01 g; thermometer to 0.5 degC.
 * Measured energy per gram = 100 g x 4.18 J/g degC x temperature rise / mass of fuel burned.
 */
(function (root) {
  'use strict';
  var FUEL = { methanol: { kj: 22.7, c: 1 }, ethanol: { kj: 29.7, c: 2 }, propanol: { kj: 33.6, c: 3 }, butanol: { kj: 36.1, c: 4 } };
  var EFF = { no: 0.30, yes: 0.45 }, RATE = 0.02, WATER = 100, C = 4.18, RISE = 20;
  function burned(fuel, shield) { return WATER * C * RISE / (FUEL[fuel].kj * 1000 * EFF[shield]); }
  var MODEL = { FUEL: FUEL, EFF: EFF, burned: burned };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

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
  var FORM = { methanol: 'CH₃OH', ethanol: 'C₂H₅OH', propanol: 'C₃H₇OH', butanol: 'C₄H₉OH' };
  var FNAME = { methanol: 'Methanol', ethanol: 'Ethanol', propanol: 'Propan-1-ol', butanol: 'Butan-1-ol' };
  function heatArrow(g, x, y, dx, len, clk, k, op) {
    var d = 'M' + x + ' ' + y, n = 4;
    for (var i = 1; i <= n; i++) d += 'q' + (dx * len / n / 2) + ' ' + ((i % 2 ? -1 : 1) * 5) + ' ' + (dx * len / n) + ' 0';
    var ex = x + dx * len;
    S('path', { d: d, fill: 'none', stroke: '#f97316', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-opacity': op, 'stroke-dasharray': '6 4', 'stroke-dashoffset': (-clk * 30 * dx).toFixed(1) }, g);
    S('path', { d: 'M' + ex + ' ' + y + 'l' + (-dx * 7) + ' -5v10z', fill: '#f97316', 'fill-opacity': op }, g);
  }

  root.LLLab.register('fuels', {
    title: 'Energy from fuels',
    mode: 'timed', maxTime: 200, recordOnDone: true,
    controls: [
      { id: 'fuel', label: 'Fuel in the spirit burner', type: 'select', value: 'ethanol', options: [{ v: 'methanol', label: 'Methanol' }, { v: 'ethanol', label: 'Ethanol' }, { v: 'propanol', label: 'Propan-1-ol' }, { v: 'butanol', label: 'Butan-1-ol' }] },
      { id: 'shield', label: 'Draught shield', type: 'select', value: 'no', options: [{ v: 'no', label: 'None' }, { v: 'yes', label: 'Yes, around the can' }] }
    ],
    init: function (p, r) { return { t: 0, start: Math.round((180 + r() * 15) * 100) / 100 }; },
    step: function (s, dt) { return { t: s.t + dt, start: s.start }; },
    done: function (s, p) { return s.t * RATE >= burned(p.fuel, p.shield); },
    readings: function (s, p) {
      var used = Math.min(s.t * RATE, burned(p.fuel, p.shield)), dT = used * FUEL[p.fuel].kj * 1000 * EFF[p.shield] / (WATER * C);
      var T = Math.round((20 + dT) * 2) / 2, fin = s.t * RATE >= burned(p.fuel, p.shield);
      var m1 = Math.round((s.start - used) * 100) / 100, dm = Math.round((s.start - m1) * 100) / 100;
      return { fuel: p.fuel, c: FUEL[p.fuel].c, shield: p.shield, rise: Math.round((T - 20) * 10) / 10, m0: s.start, m1: m1, dm: dm,
        e: fin && dm > 0 ? Math.round(WATER * C * (T - 20) / dm / 100) / 10 : null };
    },
    readoutText: function (r) { return 'Water: ' + (20 + r.rise).toFixed(1) + ' °C (rise ' + r.rise.toFixed(1) + ' °C)  ·  Burner: ' + r.m1.toFixed(2) + ' g' + (r.e != null ? '  ·  Energy: ' + r.e.toFixed(1) + ' kJ/g' : ''); },
    tiles: ['dm', 'rise', 'e'],
    columns: [{ key: 'fuel', label: 'Fuel' }, { key: 'shield', label: 'Shield' }, { key: 'm0', label: 'Burner before (g)', dp: 2 }, { key: 'm1', label: 'Burner after (g)', dp: 2 }, { key: 'dm', label: 'Fuel burned (g)', dp: 2 }, { key: 'rise', label: 'Temperature rise (°C)', dp: 1 }, { key: 'e', label: 'Energy (kJ/g)', dp: 1 }],
    graph: { x: 'c', y: 'e', xLabel: 'Carbon atoms in the fuel molecule', yLabel: 'Energy released (kJ/g)', groupBySeries: true, xMin: 0, xMax: function () { return 4; }, yMax: function () { return 20; },
      series: function (p) { return p.shield === 'yes' ? 'with draught shield' : 'no draught shield'; } },
    notes: 'Data book values (kJ/g): methanol 22.7, ethanol 29.7, propan-1-ol 33.6, butan-1-ol 36.1. Your measured values will be much lower, because most of the heat warms the air and the can instead of the water. Comparing with the data book is a good Criterion C evaluation point.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, r = this.readings(s, p), burning = s.t > 0 && r.e == null, cx = 220, clk = (c && c.clock) || 0, i;
      var df = S('defs', null, g);
      grad(df, 'fu-can', [[0, '#7a3f15'], [0.25, '#f2b27c'], [0.5, '#c87533'], [0.8, '#a35a24'], [1, '#6b3410']], { x2: 1, y2: 0 });
      grad(df, 'fu-out', [[0, '#fde047', 0.1], [0.45, '#fb923c', 0.75], [1, '#f97316', 0.9]]);
      grad(df, 'fu-mid', [[0, '#fffbeb', 0.4], [1, '#fde047']]);
      grad(df, 'fu-glow', [[0, '#ffb340', 0.5], [1, '#ff7a00', 0]], { radial: true });
      grad(df, 'fu-foil', [[0, '#cbd5e1'], [0.3, '#f8fafc'], [0.6, '#94a3b8'], [1, '#e2e8f0']], { x2: 1, y2: 0 });
      deck(g);
      // data book card
      S('rect', { x: 400, y: 268, width: 230, height: 88, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      txt(g, 412, 285, 'Data book energy (kJ/g)', { class: 'value', style: 'font-size:12px' });
      ['methanol', 'ethanol', 'propanol', 'butanol'].forEach(function (k, n) {
        var y = 292 + n * 15.5, sel = k === p.fuel, bw = FUEL[k].kj / 40 * 100;
        if (sel) S('rect', { x: 405, y: y - 1, width: 220, height: 15, rx: 5, fill: '#C2410C', 'fill-opacity': 0.14 }, g);
        txt(g, 412, y + 10.5, FNAME[k], { class: 'label', style: 'font-size:10.5px;font-weight:' + (sel ? 800 : 600) });
        S('rect', { x: 484, y: y + 2.5, width: bw, height: 9, rx: 3, fill: ['#fdba74', '#fb923c', '#f97316', '#ea580c'][n] }, g);
        txt(g, 484 + bw + 4, y + 10.5, FUEL[k].kj.toFixed(1), { class: 'label', style: 'font-size:9.5px;font-weight:700' });
      });
      A.balance(g, cx, 360, r.m1.toFixed(2) + ' g', 230);
      A.stand(g, { x: 80, top: 40, arms: [{ y: 110, to: cx - 50, jaw: true }] });
      // spirit burner
      var fuelTop = 286 + Math.min(10, r.dm * 6);
      shadow(g, cx, 306, 36, 3, 0.15);
      A.liquid(g, 'M' + (cx - 30) + ' ' + fuelTop + 'h60v' + (304 - fuelTop) + 'h-60z', '#f6e7b0', 0.85, cx, fuelTop, 28);
      S('path', { d: 'M' + (cx - 32) + ' 306v-28q0-12 12-12h40q12 0 12 12v28z', fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('path', { d: 'M' + (cx - 26) + ' 276v24', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      S('rect', { x: cx - 14, y: 284, width: 28, height: 12, rx: 2, fill: '#fffdf6', 'fill-opacity': 0.9 }, g);
      txt(g, cx, 293, FORM[p.fuel], { 'text-anchor': 'middle', style: 'font-size:7.5px;font-weight:900;fill:#A16207' });
      S('rect', { x: cx - 8, y: 252, width: 16, height: 14, rx: 2, fill: 'url(#ll-metal)' }, g);
      S('rect', { x: cx - 2, y: 240, width: 4, height: 12, fill: burning ? '#3f3f46' : '#fff3c4' }, g);
      if (burning) {
        var fl = 1 + Math.sin(clk * 14) * 0.08 + Math.sin(clk * 23) * 0.04, f = 46 * fl, sw = Math.sin(clk * 8) * 3;
        S('ellipse', { cx: cx, cy: 222, rx: 30, ry: 40, fill: 'url(#fu-glow)' }, g);
        S('path', { d: 'M' + (cx - 10) + ' 242C' + (cx - 14) + ' ' + (242 - f * 0.5) + ' ' + (cx + sw - 3) + ' ' + (242 - f * 0.8) + ' ' + (cx + sw) + ' ' + (242 - f) + 'C' + (cx + sw + 3) + ' ' + (242 - f * 0.8) + ' ' + (cx + 14) + ' ' + (242 - f * 0.5) + ' ' + (cx + 10) + ' 242z', fill: 'url(#fu-out)' }, g);
        S('path', { d: 'M' + (cx - 6) + ' 242C' + (cx - 8) + ' ' + (242 - f * 0.3) + ' ' + (cx + sw * 0.6) + ' ' + (242 - f * 0.5) + ' ' + (cx + sw * 0.6) + ' ' + (242 - f * 0.6) + 'C' + (cx + sw * 0.6) + ' ' + (242 - f * 0.5) + ' ' + (cx + 8) + ' ' + (242 - f * 0.3) + ' ' + (cx + 6) + ' 242z', fill: 'url(#fu-mid)' }, g);
        S('ellipse', { cx: cx, cy: 240, rx: 5, ry: 3, fill: '#60a5fa', 'fill-opacity': 0.8 }, g);
        for (i = 0; i < 3; i++) { var hp = (clk * 1.5 + i / 3) % 1; S('path', { d: 'M' + (cx - 12 + i * 12) + ' ' + (224 - hp * 4) + 'q-3 -2 0 -4t0 -4', fill: 'none', stroke: '#fdba74', 'stroke-opacity': (0.5 * (1 - hp)).toFixed(2), 'stroke-width': 1.5 }, g); }
        var sh = p.shield === 'yes';
        for (i = 0; i < 3; i++) { heatArrow(g, cx - 18, 212 + i * 18, -1, sh ? 54 : 84, clk, i, sh ? 0.45 : 0.85); heatArrow(g, cx + 18, 212 + i * 18, 1, sh ? 54 : 84, clk, i, sh ? 0.45 : 0.85); }
        A.pill(g, cx + 124, 196, sh ? 'shield keeps more heat in' : 'heat lost to the air', '#C2410C');
      }
      // copper calorimeter with water
      var can = 'M' + (cx - 50) + ' 110h100v96q0 12 -12 12h-76q-12 0 -12 -12z';
      shadow(g, cx, 222, 40, 3, 0.12);
      S('path', { d: can, fill: 'url(#fu-can)' }, g);
      for (i = 0; i < 4; i++) S('line', { x1: cx - 50, x2: cx + 50, y1: 130 + i * 22, y2: 130 + i * 22, stroke: '#7a3f15', 'stroke-opacity': 0.25 }, g);
      S('path', { d: 'M' + (cx - 44) + ' 116v86', stroke: '#ffd3ad', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, g);
      S('ellipse', { cx: cx, cy: 110, rx: 50, ry: 6, fill: '#9ec9ea', stroke: '#8a4f22', 'stroke-width': 2 }, g);
      S('ellipse', { cx: cx - 12, cy: 109, rx: 16 + Math.sin(clk * 2) * 3, ry: 1.5, fill: '#fff', 'fill-opacity': 0.6 }, g);
      if (r.rise > 6) for (i = 0; i < 3; i++) { var stp = (clk * 0.35 + i / 3) % 1; S('path', { d: 'M' + (cx - 30 + i * 22) + ' ' + (102 - stp * 40) + 'q-6 -8 0 -16t0 -16', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': (Math.min(1, (r.rise - 6) / 10) * 0.6 * Math.sin(stp * 3.14)).toFixed(2) }, g); }
      A.thermometer(g, cx + 24, 40, 196, 0.2 + r.rise / 40, '+' + r.rise.toFixed(1) + ' °C');
      if (p.shield === 'yes') [cx - 100, cx + 86].forEach(function (x) {
        S('rect', { x: x, y: 100, width: 14, height: 206, rx: 3, fill: 'url(#fu-foil)', stroke: '#64748b' }, g);
        for (var k = 0; k < 6; k++) S('path', { d: 'M' + x + ' ' + (120 + k * 32) + 'l7 6l7 -4', fill: 'none', stroke: '#64748b', 'stroke-opacity': 0.5 }, g);
      });
      A.tag(g, cx + 50, 160, 330, 120, '100 cm³ water in a copper can', '#C2410C');
      A.tag(g, cx + 30, 290, 330, 250, 'spirit burner: ' + p.fuel, '#A16207');
      if (p.shield === 'yes') A.pill(g, cx, 82, 'draught shield', '#7c5a1c');
    },

    particles: {
      focus: { x: 220, y: 214, r: 20 },
      title: 'Molecule view',
      legend: [{ color: '#333a44', label: 'Carbon' }, { color: '#f4f4f4', label: 'Hydrogen' }, { color: '#e03a3a', label: 'Oxygen' }],
      init: function (p, w, h, r) { var m = []; for (var i = 0; i < 7; i++) m.push({ k: i < 3 ? 'O2' : i < 5 ? 'CO2' : 'H2O', x: r() * w, ph: r(), a: r() * 6 }); return { clk: 0, m: m }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var n = FUEL[p.fuel].c, cy = h / 2 - 20, x0 = w / 2 - (n + 1) * 22, dark = wellDark(cs), t = (P.clk += dt);
        var burning = s.t > 0 && s.t * RATE < burned(p.fuel, p.shield);
        if (burning) { var hg = g.createLinearGradient(0, h, 0, h - 120); hg.addColorStop(0, 'rgba(249,115,22,.28)'); hg.addColorStop(1, 'rgba(249,115,22,0)'); g.fillStyle = hg; g.fillRect(0, h - 120, w, 120); }
        function at(x, y, c, rad) { ball(g, x, y, rad, c); if (dark && c === '#333a44') { g.strokeStyle = 'rgba(200,210,225,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.stroke(); } }
        function bond(x1, y1, x2, y2) { g.lineCap = 'round'; g.strokeStyle = dark ? '#7b8796' : '#8a8f98'; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x1, y1 - 1); g.lineTo(x2, y2 - 1); g.stroke(); g.lineCap = 'butt'; }
        // decorative O2 in, CO2 and H2O out while it burns
        if (burning) P.m.forEach(function (o) {
          var u = (t * 0.12 + o.ph) % 1, y = o.k === 'O2' ? 20 + u * 60 : h - 30 - u * (h - 40), x = o.x + Math.sin(t + o.a) * 10, al = Math.sin(u * 3.14) * 0.8;
          g.globalAlpha = al;
          if (o.k === 'O2') { ball(g, x - 4, y, 5, '#e03a3a'); ball(g, x + 4, y, 5, '#e03a3a'); }
          else if (o.k === 'CO2') { ball(g, x - 9, y, 5, '#e03a3a'); ball(g, x + 9, y, 5, '#e03a3a'); ball(g, x, y, 6, '#333a44'); }
          else { ball(g, x, y, 5.5, '#e03a3a'); ball(g, x - 6, y + 4, 3.5, '#f4f4f4'); ball(g, x + 6, y + 4, 3.5, '#f4f4f4'); }
          g.globalAlpha = 1;
        });
        var vib = function (i, k) { return Math.sin(t * 7 + i * 1.3 + k) * 1.4; };
        for (var i = 0; i < n; i++) {
          var x = x0 + i * 44, y = cy + vib(i, 0);
          [[0, -32], [0, 32]].forEach(function (d, k) { bond(x, y, x + d[0] + vib(i, k + 2), y + d[1]); });
          if (i === 0) bond(x, y, x - 32, y);
          if (i < n - 1) bond(x, y, x + 44, cy + vib(i + 1, 0));
        }
        var ox = x0 + n * 44; bond(ox - 44, cy + vib(n - 1, 0), ox, cy); bond(ox, cy, ox + 26, cy + 14);
        for (i = 0; i < n; i++) {
          x = x0 + i * 44; y = cy + vib(i, 0);
          [[0, -32], [0, 32]].forEach(function (d, k) { at(x + d[0] + vib(i, k + 2), y + d[1], '#f4f4f4', 8); });
          if (i === 0) at(x - 32, y, '#f4f4f4', 8);
          at(x, y, '#333a44', 13);
        }
        at(ox, cy, '#e03a3a', 12); at(ox + 26, cy + 14, '#f4f4f4', 8);
        g.fillStyle = dark ? '#cbd5e1' : '#556'; g.font = '13px sans-serif'; g.textAlign = 'center';
        g.fillText(p.fuel + ': ' + n + ' carbon atom' + (n > 1 ? 's' : ''), w / 2, cy + 80);
        g.fillText('burns to CO₂ + H₂O', w / 2, cy + 100); g.textAlign = 'left';
        return 'Each extra CH₂ group adds more bonds that are broken and remade as carbon dioxide and water, so longer alcohols release more energy per gram.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
