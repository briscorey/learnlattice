/* Lab: How do temperature, concentration and surface area change the rate of reaction?
 * Magnesium + hydrochloric acid -> magnesium chloride + hydrogen. Gas collected in a 100 cm3 syringe.
 * Model (simplified, for school use):
 *   0.050 g Mg (0.00206 mol) with 25 cm3 HCl in excess -> 49 cm3 H2 at room conditions (24.0 dm3/mol).
 *   Extent follows first-order kinetics: x = 1 - exp(-k t)
 *   k = 0.020 s^-1 x (concentration / 1.0 mol/dm3) x (6 for powder) x 2^((T - 20) / 10)
 *   The 2^(dT/10) factor is the school rule of thumb that rate roughly doubles every 10 degC.
 */
(function (root) {
  'use strict';
  var MODEL = {
    MG_G: 0.050, MG_M: 24.31, VM: 24000, ACID_CM3: 25,
    vmax: function () { return MODEL.MG_G / MODEL.MG_M * MODEL.VM; },
    k: function (p) {
      return 0.020 * (p.conc / 1.0) * (p.form === 'powder' ? 6 : 1) * Math.pow(2, (p.temp - 20) / 10);
    },
    acidInExcess: function (p) { return p.conc * MODEL.ACID_CM3 / 1000 >= 2 * MODEL.MG_G / MODEL.MG_M; },
    advance: function (x, k, dt) { return 1 - (1 - x) * Math.exp(-k * dt); },
    reading: function (x) { return Math.round(x * MODEL.vmax()); } // gas syringe read to the nearest 1 cm3
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  function parse(p) { return { conc: +p.conc, temp: +p.temp, form: p.form }; }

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

  root.LLLab.register('reaction-rates', {
    title: 'Rate of reaction: magnesium and hydrochloric acid',
    mode: 'timed', maxTime: 600, autoRecordEvery: 10,
    controls: [
      { id: 'conc', label: 'Acid concentration', type: 'select', value: '1.0', options: [
        { v: '0.5', label: '0.5 mol/dm³' }, { v: '1.0', label: '1.0 mol/dm³' }, { v: '1.5', label: '1.5 mol/dm³' }, { v: '2.0', label: '2.0 mol/dm³' }] },
      { id: 'temp', label: 'Acid temperature', type: 'range', min: 15, max: 55, step: 5, value: 20, unit: '°C' },
      { id: 'form', label: 'Magnesium (0.050 g)', type: 'select', value: 'ribbon', options: [
        { v: 'ribbon', label: 'Ribbon (one piece)' }, { v: 'powder', label: 'Powder' }] }
    ],
    init: function () { return { t: 0, x: 0, rate: 0 }; },
    step: function (s, dt, p) {
      var q = parse(p), k = MODEL.k(q), x = MODEL.advance(s.x, k, dt);
      return { t: s.t + dt, x: x, rate: (x - s.x) * MODEL.vmax() / dt };
    },
    done: function (s) { return s.x > 0.9995; },
    readings: function (s, p) {
      var q = parse(p);
      return { time: Math.round(s.t), conc: q.conc, temp: q.temp, form: q.form, vol: MODEL.reading(s.x) };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Volume of hydrogen: ' + r.vol + ' cm³'; },
    columns: [
      { key: 'conc', label: 'Acid (mol/dm³)', dp: 1 }, { key: 'temp', label: 'Temperature (°C)', dp: 0 },
      { key: 'form', label: 'Magnesium' }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'vol', label: 'Volume of gas (cm³)', dp: 0 }],
    graph: { x: 'time', y: 'vol', xLabel: 'Time (s)', yLabel: 'Volume of gas (cm³)',
      yMax: function () { return 60; }, xMax: function () { return 60; },
      series: function (p) { return p.conc + ' mol/dm³, ' + p.temp + ' °C, ' + p.form; } },
    notes: 'Simplified model: 0.050 g of magnesium and 25 cm³ of acid (always in excess), so every trial ends at about 49 cm³ of hydrogen. The rate roughly doubles for every 10 °C rise. Use this to plan and practise; real results vary, so check them with a real experiment.',

    ambient: true,
    bench: function (g, s, p, c) {
      var q = parse(p), i, dark = isDark(), clk = c.clock || 0;
      var tb = c.running ? (clk || c.t) : c.t; // bubbles move while the reaction runs, freeze when paused
      while (g.firstChild) g.removeChild(g.firstChild);
      var d = S('defs', null, g);
      grad(d, 'rr-lamp', [[0, dark ? '#ffd98a' : '#ffffff', dark ? 0.16 : 0.9], [1, dark ? '#ffd98a' : '#ffffff', 0]], null, null, [0.5, 0.5, 0.5]);
      grad(d, 'rr-acid', [[0, '#d6ecfb', 0.8], [0.6, '#9fcdf0', 0.85], [1, '#6aa9de', 0.92]]);
      grad(d, 'rr-gl', [[0, '#ffffff', 0.5], [0.25, '#ffffff', 0.06], [0.7, '#cfe4f5', 0.12], [1, '#ffffff', 0.4]], 1, 0);
      grad(d, 'rr-mg', [[0, '#f8fafc'], [0.45, '#b8c2cc'], [1, '#76818d']]);
      grad(d, 'rr-gas', [[0, '#efe6ff', 0.85], [1, '#cfe4ff', 0.7]]);
      grad(d, 'rr-heat', [[0, '#ff8a3d', 0.55], [1, '#ff8a3d', 0]], null, null, [0.5, 0.5, 0.5]);
      grad(d, 'rr-watch', [[0, '#334155'], [1, '#111827']]);
      grad(d, 'rr-tile', [[0, dark ? '#1b2b47' : '#ffffff', dark ? 0.55 : 0.75], [1, dark ? '#1b2b47' : '#e3edf7', dark ? 0.2 : 0.5]]);
      function tag(x, y, tx, ty, text, col) { // leader-line label
        S('line', { x1: x, y1: y, x2: tx, y2: ty, stroke: col, 'stroke-width': 1.5 }, g);
        S('circle', { cx: x, cy: y, r: 3.5, fill: col, stroke: '#fff', 'stroke-width': 1.2 }, g);
        var w = text.length * 6.6 + 18, t = S('g', { filter: 'url(#ll-shadow)' }, g);
        S('rect', { x: tx - (tx < x ? w : 0), y: ty - 12, width: w, height: 24, rx: 12, fill: col }, t);
        txt(t, tx - (tx < x ? w : 0) + w / 2, ty + 4, text, { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11.5px;font-weight:700' });
      }
      // ---- backdrop: tiled wall, lamp light, shelf of reagent bottles
      for (var ty = 0; ty < 360; ty += 40) for (var tx = (ty / 40) % 2 ? -32 : 0; tx < 640; tx += 64)
        S('rect', { x: tx + 1.5, y: ty + 1.5, width: 61, height: 37, rx: 4, fill: 'url(#rr-tile)' }, g);
      S('ellipse', { cx: 150, cy: 130, rx: 260, ry: 210, fill: 'url(#rr-lamp)' }, g);
      if (q.temp > 20) S('ellipse', { cx: 170, cy: 300, rx: 120, ry: 90, fill: 'url(#rr-heat)', opacity: Math.min(1, (q.temp - 20) / 35) }, g);
      S('rect', { x: 326, y: 50, width: 210, height: 6, rx: 2, fill: dark ? '#5b4a36' : '#b08a5a' }, g);
      [[346, '#8a4b1c', 30], [372, '#dbeafe', 24], [398, '#15803d', 28], [430, '#a16207', 22], [456, '#e0f2fe', 30], [486, '#7e22ce', 26], [512, '#8a4b1c', 24]].forEach(function (b, k) {
        S('rect', { x: b[0] - 8, y: 50 - b[2], width: 16, height: b[2], rx: 4, fill: b[1], 'fill-opacity': 0.75 }, g);
        S('rect', { x: b[0] - 4, y: 44 - b[2], width: 8, height: 7, rx: 1.5, fill: dark ? '#94a3b8' : '#475569' }, g);
        S('rect', { x: b[0] - 6, y: 50 - b[2] * 0.6, width: 12, height: 7, fill: '#fff', 'fill-opacity': 0.8 }, g);
      });
      // ---- bench, mat, wash bottle, clamp stand (with soft shadows)
      S('rect', { x: 0, y: 360, width: 640, height: 40, class: 'bench-top' }, g);
      S('rect', { x: 0, y: 360, width: 640, height: 3, fill: '#fff', 'fill-opacity': 0.35 }, g);
      [[170, 96], [454, 66], [591, 40], [40, 26]].forEach(function (sh) { S('ellipse', { cx: sh[0], cy: 363, rx: sh[1], ry: 5, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.14 }, g); });
      S('rect', { x: 78, y: 352, width: 184, height: 10, rx: 3, fill: '#3b4a5c' }, g);
      S('rect', { x: 78, y: 352, width: 184, height: 2, rx: 1, fill: '#fff', 'fill-opacity': 0.25 }, g);
      S('path', { d: 'M24 360v-46q0-10 10-12h12q10 2 10 12v46z', fill: '#f1f5f9', 'fill-opacity': 0.85, stroke: '#94a3b8', 'stroke-width': 1.2 }, g);
      S('path', { d: 'M34 302v-10h12v10M40 292q0-14 18-18', fill: 'none', stroke: '#64748b', 'stroke-width': 2.5 }, g);
      S('rect', { x: 28, y: 322, width: 24, height: 14, rx: 2, fill: '#0E7490' }, g);
      txt(g, 40, 332, 'H₂O', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:8.5px;font-weight:800' });
      S('rect', { x: 556, y: 348, width: 70, height: 14, rx: 3, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: 586, y: 64, width: 8, height: 286, rx: 3, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: 520, y: 112, width: 74, height: 7, rx: 3, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: 580, y: 106, width: 20, height: 19, rx: 4, fill: '#4c5562' }, g);
      // ---- conical flask with acid
      var fx = 170, top = 172, bot = 350, lvl = 282;
      var flask = 'M' + (fx - 22) + ' ' + top + 'v56l-74 106q-7 14 9 14h174q16 0 9-14l-74-106v-56z';
      var wl = 22 + (lvl - (top + 56)) * (74 / 106), amp = Math.min(2.6, 0.7 + s.rate * 0.35), surf = '';
      for (i = 0; i <= 16; i++) { var sx0 = fx - wl + i * wl / 8; surf += (i ? 'L' : 'M') + sx0.toFixed(1) + ' ' + (lvl + Math.sin(sx0 * 0.13 + clk * 3.2) * amp * (clk ? 1 : 0.4)).toFixed(1); }
      S('path', { d: surf + 'L' + (fx + 90) + ' ' + (bot - 12) + 'q6 12 -9 12H' + (fx - 81) + 'q-15 0 -9 -12z', fill: 'url(#rr-acid)' }, g);
      S('path', { d: surf, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.8 }, g);
      // magnesium
      var left = 1 - s.x;
      if (q.form === 'ribbon') {
        var w = 80 * left;
        if (w > 0.5) {
          S('rect', { x: fx - w / 2, y: bot - 15, width: w, height: 7, rx: 2.5, fill: 'url(#rr-mg)', stroke: '#6b7684', 'stroke-width': 0.8 }, g);
          S('rect', { x: fx - w / 2 + 3, y: bot - 14, width: Math.max(0, w - 6), height: 1.6, fill: '#fff', 'fill-opacity': 0.9 }, g);
          for (i = 0; i < 3; i++) { // glints on the shiny metal
            var gp = (clk * 0.35 + i * 0.37) % 1, ga = Math.sin(gp * Math.PI);
            if (w > 10) S('path', { d: 'M' + (fx - w / 2 + 4 + gp * (w - 8)) + ' ' + (bot - 18) + 'l1.2 4.2 4.2 1.2 -4.2 1.2 -1.2 4.2 -1.2 -4.2 -4.2 -1.2 4.2 -1.2z', fill: '#fff', opacity: ga * 0.9 }, g);
          }
        }
      } else {
        var n = Math.round(46 * left), r = LLLab.rng(7);
        for (i = 0; i < n; i++) S('circle', { cx: fx - 70 + r() * 140, cy: bot - 6 - r() * 7, r: 2.2, fill: 'url(#rr-mg)', stroke: '#6b7684', 'stroke-width': 0.4 }, g);
      }
      // bubbles: how many tracks the rate; they wobble and grow as they rise, and pop at the surface
      var nb = Math.min(44, Math.round(s.rate * 4)), rb = LLLab.rng(3);
      for (i = 0; i < nb; i++) {
        var ph = (tb * (0.7 + rb()) + rb()) % 1, x0 = fx + (q.form === 'ribbon' ? -36 + rb() * 72 : -68 + rb() * 136);
        var by = bot - 14 - ph * (bot - 14 - lvl), rad = 1.8 + rb() * 2.6 + ph * 1.8;
        S('circle', { cx: x0 + Math.sin(ph * 12 + i) * 3, cy: by, r: rad, fill: 'url(#ll-bubble)', stroke: '#6fa8d8', 'stroke-width': 0.8 }, g);
        if (ph > 0.9) S('circle', { cx: x0 + Math.sin(12 + i) * 3, cy: lvl - 1, r: rad + (ph - 0.9) * 60, fill: 'none', stroke: '#fff', 'stroke-width': 1.2, 'stroke-opacity': (1 - ph) * 8 }, g);
      }
      if (s.rate > 1.5) for (i = 0; i < Math.min(14, s.rate * 2); i++) S('circle', { cx: fx - wl + 6 + (i * 37 % (2 * wl - 12)), cy: lvl - 2 - (i % 3) * 2 + Math.sin(clk * 6 + i) * 0.8, r: 2.4, fill: '#fff', 'fill-opacity': 0.85 }, g);
      S('path', { d: flask, fill: 'url(#rr-gl)', class: 'glass' }, g);
      S('path', { d: 'M' + (fx - 16) + ' ' + (top + 8) + 'v46l-60 88', fill: 'none', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.75 }, g);
      S('path', { d: 'M' + (fx + 70) + ' ' + (bot - 30) + 'l-30 -44', fill: 'none', stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.45 }, g);
      for (i = 1; i <= 3; i++) S('line', { x1: fx + 34 + i * 7, x2: fx + 46 + i * 7, y1: 345 - i * 20, y2: 345 - i * 20, stroke: '#7aa6c9', 'stroke-width': 1.2 }, g);
      // ---- bung, delivery tube with hydrogen flowing to the syringe, thermometer
      var tubeD = 'M' + (fx + 8) + ' ' + (top - 8) + 'V118H520';
      S('path', { d: tubeD, fill: 'none', stroke: '#8fb8da', 'stroke-width': 9, 'stroke-linejoin': 'round' }, g);
      S('path', { d: tubeD, fill: 'none', stroke: '#eef6fd', 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g);
      if (s.rate > 0.05 && c.running) {
        var L1 = top - 8 - 118, L = L1 + 520 - fx - 8, nf = Math.min(9, Math.ceil(s.rate * 3)), spd = 50 + s.rate * 30;
        for (i = 0; i < nf; i++) {
          var u = (tb * spd + i * L / nf) % L, gx = u < L1 ? fx + 8 : fx + 8 + (u - L1), gy = u < L1 ? top - 8 - u : 118;
          S('circle', { cx: gx, cy: gy, r: 2.2, fill: '#a78bfa', 'fill-opacity': 0.9 }, g);
        }
      }
      S('path', { d: 'M' + (fx - 27) + ' ' + (top - 14) + 'h54l-4 24h-46z', fill: 'url(#ll-cork)' }, g);
      S('path', { d: 'M' + (fx - 25) + ' ' + (top - 12) + 'h50', stroke: '#e3b27a', 'stroke-width': 2 }, g);
      S('rect', { x: fx - 17, y: top - 66, width: 9, height: 250, rx: 4.5, fill: '#ffffff', 'fill-opacity': 0.75, stroke: '#9cbfdc', 'stroke-width': 1.2 }, g);
      for (i = 0; i < 9; i++) S('line', { x1: fx - 17, x2: fx - 13, y1: top + 160 - i * 18, y2: top + 160 - i * 18, stroke: '#64748b', 'stroke-width': 0.8 }, g);
      var th = 22 + (q.temp - 10) * 3.6, hot = (q.temp - 15) / 40;
      var tcol = 'rgb(' + Math.round(37 + 183 * hot) + ',' + Math.round(99 - 61 * hot) + ',' + Math.round(235 - 197 * hot) + ')';
      S('circle', { cx: fx - 12.5, cy: top + 180, r: 7.5, fill: '#e23b3b' }, g);
      S('circle', { cx: fx - 14.5, cy: top + 178, r: 2.2, fill: '#fff', 'fill-opacity': 0.7 }, g);
      S('rect', { x: fx - 14.5, y: top + 178 - th, width: 4, height: th, rx: 2, fill: '#e23b3b' }, g);
      S('rect', { x: fx - 66, y: top - 94, width: 62, height: 28, rx: 14, fill: tcol, filter: 'url(#ll-shadow)' }, g);
      txt(g, fx - 35, top - 75, q.temp + ' °C', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:14px;font-weight:800' });
      // ---- gas syringe 0-100 cm3, clamped to the stand
      var sx = 312, sw = 250, sy = 100, vol = s.x * MODEL.vmax(), px = sx + 10 + vol / 100 * (sw - 20);
      S('rect', { x: sx + 10, y: sy + 5, width: Math.max(0, px - sx - 10), height: 26, fill: 'url(#rr-gas)' }, g);
      var nm = Math.min(12, Math.floor(vol / 4)), rm = LLLab.rng(11);
      for (i = 0; i < nm; i++) { // drifting hydrogen molecules in the barrel
        var mx = sx + 16 + ((rm() * 200 + clk * (6 + rm() * 8)) % Math.max(6, px - sx - 22)), my = sy + 11 + rm() * 14 + Math.sin(clk * 2 + i) * 2;
        S('circle', { cx: mx - 2.2, cy: my, r: 2.6, fill: '#fff', stroke: '#a78bfa', 'stroke-width': 0.7 }, g);
        S('circle', { cx: mx + 2.2, cy: my, r: 2.6, fill: '#fff', stroke: '#a78bfa', 'stroke-width': 0.7 }, g);
      }
      S('rect', { x: px, y: sy + 3, width: 8, height: 30, rx: 2, fill: '#2f3b4a' }, g);
      S('rect', { x: px + 1.5, y: sy + 5, width: 2, height: 26, fill: '#fff', 'fill-opacity': 0.3 }, g);
      S('rect', { x: px + 8, y: sy + 15, width: Math.max(0, 560 + 52 - px), height: 6, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: sx, y: sy, width: sw, height: 36, rx: 8, fill: 'url(#rr-gl)', class: 'glass' }, g);
      S('rect', { x: sx + 8, y: sy + 4, width: sw - 16, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.85 }, g);
      for (i = 0; i <= 100; i += 10) {
        var tx2 = sx + 10 + i / 100 * (sw - 20);
        S('line', { x1: tx2, x2: tx2, y1: sy + 36, y2: sy + 36 - (i % 50 ? 8 : 14), stroke: dark ? '#cbd5e1' : '#2f3b4a', 'stroke-width': 1.2 }, g);
        if (i % 20 === 0) txt(g, tx2, sy - 8, i, { class: 'label', 'text-anchor': 'middle', style: 'font-weight:700' });
      }
      S('rect', { x: 532, y: 94, width: 16, height: 48, rx: 4, fill: 'url(#ll-steel)' }, g);
      if (c.running && s.rate > 0.2) { // the plunger is pushed out: arrow length tracks the rate
        var al = Math.min(40, 10 + s.rate * 8);
        S('path', { d: 'M' + (px + 2) + ' ' + (sy + 50) + 'h' + al + 'm-6 -5l6 5l-6 5', fill: 'none', stroke: '#7E22CE', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      }
      // ---- stopwatch on the bench
      S('rect', { x: 446, y: 287, width: 16, height: 9, rx: 2, fill: '#475569' }, g);
      S('rect', { x: 412, y: 289, width: 12, height: 8, rx: 2, fill: c.running ? '#16a34a' : '#475569', transform: 'rotate(-20 418 293)' }, g);
      S('rect', { x: 392, y: 296, width: 124, height: 64, rx: 18, fill: 'url(#rr-watch)', stroke: '#64748b', 'stroke-width': 1.2 }, g);
      S('rect', { x: 402, y: 306, width: 104, height: 40, rx: 9, fill: '#0f1a12' }, g);
      S('rect', { x: 404, y: 308, width: 100, height: 10, rx: 5, fill: '#fff', 'fill-opacity': 0.06 }, g);
      var mm = Math.floor(s.t / 60), ss = Math.floor(s.t % 60);
      txt(g, 454, 334, mm + ':' + (ss < 10 ? '0' : '') + ss, { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:22px' });
      if (c.running) S('circle', { cx: 498, cy: 314, r: 2.5, fill: '#9ff5c1', opacity: 0.5 + 0.5 * Math.sin(clk * 6) }, g);
      // labels
      tag(fx + 44, 316, 262, 236, 'magnesium + ' + q.conc + ' mol/dm³ acid', '#0E7490');
      tag(sx + sw / 2, sy + 36, sx + sw / 2 + 20, 178, 'hydrogen gas: ' + MODEL.reading(s.x) + ' cm³', '#7E22CE');
    },

    particles: {
      title: 'the magnesium surface',
      focus: function (st, p) { return st.x > 0.999 ? null : { x: 170, y: 336, r: 26 }; },
      legend: [{ color: '#e03a3a', label: 'H⁺ (acid)' }, { color: '#3aa35b', label: 'Cl⁻' }, { color: '#9aa3ad', label: 'Mg atom' }, { color: '#cfd8e3', label: 'H₂ molecule' }],
      init: function (p, w, h, r) {
        var q = parse(p), n = Math.round(6 * q.conc) + 2, ps = [];
        for (var i = 0; i < n * 2; i++) ps.push({ x: r() * w, y: 20 + r() * (h - 110), a: r() * 6.283, ion: i % 2 ? 'Cl' : 'H' });
        return { ps: ps, h2: [], flashes: [], hits: 0, wins: 0, r: r, cols: 18, w: w, h: h, tt: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var q = parse(p), surf = h - 56, left = 1 - s.x, r = P.r, dark = isDark();
        var ink = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#5f8a82';
        var cols = Math.ceil(P.cols * left);
        var speed = 70 * Math.sqrt((q.temp + 273) / 293);
        var success = Math.min(0.85, 0.12 * Math.pow(2, (q.temp - 20) / 10));
        P.tt += dt;
        // acid solution backdrop, warmer when hotter
        var bg = g.createLinearGradient(0, 0, 0, surf);
        var warm = (q.temp - 15) / 40;
        bg.addColorStop(0, dark ? 'rgba(40,90,150,0.18)' : 'rgba(120,180,235,0.10)');
        bg.addColorStop(1, 'rgba(' + Math.round(90 + 150 * warm) + ',' + Math.round(160 - 40 * warm) + ',' + Math.round(230 - 150 * warm) + ',' + (dark ? 0.32 : 0.26) + ')');
        g.fillStyle = bg; g.fillRect(0, 0, w, surf);
        // metal slab
        var mg = g.createLinearGradient(0, surf, 0, h);
        mg.addColorStop(0, dark ? '#3c4654' : '#cfd6de'); mg.addColorStop(1, dark ? '#1f2630' : '#8d97a3');
        var edge = 18 + cols * 19 - 10;
        g.fillStyle = mg; if (cols > 0) g.fillRect(0, surf + 2, edge + 10, h - surf);
        // Mg lattice: powder shows extra exposed edges; atoms vibrate more when hotter
        var vib = 0.6 + warm * 1.6;
        for (var cx = 0; cx < cols; cx++) for (var ry = 0; ry < 3; ry++) {
          var gap = q.form === 'powder' && cx % 4 === 3;
          if (gap && ry < 2) continue;
          ball(g, 18 + cx * 19 + Math.sin(P.tt * 13 + cx * 2.1 + ry) * vib, surf + 12 + ry * 15 + Math.cos(P.tt * 11 + cx + ry * 1.7) * vib, 8.2, '#9aa3ad');
        }
        g.font = 'bold 11px sans-serif'; g.fillStyle = ink; g.textAlign = 'left';
        g.fillText('hydrochloric acid', 8, 16);
        if (cols > 0) { g.fillStyle = dark ? 'rgba(15,23,42,0.75)' : 'rgba(255,255,255,0.8)'; g.beginPath(); g.roundRect ? g.roundRect(4, h - 19, 72, 16, 8) : g.rect(4, h - 19, 72, 16); g.fill(); g.fillStyle = dark ? '#e2e8f0' : '#334155'; g.fillText('magnesium', 10, h - 7); }
        P.ps.forEach(function (o) {
          o.a += (r() - 0.5) * 0.6;
          o.x += Math.cos(o.a) * speed * dt; o.y += Math.sin(o.a) * speed * dt;
          if (o.x < 6 || o.x > w - 6) { o.a = Math.PI - o.a; o.x = Math.max(6, Math.min(w - 6, o.x)); }
          if (o.y < 6) { o.a = -o.a; o.y = 6; }
          if (o.y > surf - 4) {
            o.a = -o.a; o.y = surf - 4;
            if (o.ion === 'H' && o.x < edge && cols > 0) {
              P.hits++;
              if (r() < success * (q.form === 'powder' ? 1.6 : 1)) {
                P.wins++; P.flashes.push({ x: o.x, y: surf, life: 0.5 });
                if (P.wins % 2 === 0) P.h2.push({ x: o.x, y: surf - 10, ph: r() * 6 });
                o.y = 10; o.x = r() * w;
              }
            }
          }
          // motion trail: longer when hotter (faster)
          var tl = speed * 0.09, col = o.ion === 'H' ? '#e03a3a' : '#3aa35b';
          var tg = g.createLinearGradient(o.x, o.y, o.x - Math.cos(o.a) * tl, o.y - Math.sin(o.a) * tl);
          tg.addColorStop(0, o.ion === 'H' ? 'rgba(224,58,58,0.45)' : 'rgba(58,163,91,0.4)'); tg.addColorStop(1, 'rgba(0,0,0,0)');
          g.strokeStyle = tg; g.lineWidth = o.ion === 'H' ? 6 : 8; g.lineCap = 'round';
          g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - Math.cos(o.a) * tl, o.y - Math.sin(o.a) * tl); g.stroke();
          ball(g, o.x, o.y, o.ion === 'H' ? 5.5 : 7, col, o.ion === 'H' ? 6 : 0);
          g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center';
          g.fillText(o.ion === 'H' ? '+' : '−', o.x, o.y + 3);
        });
        P.flashes = P.flashes.filter(function (f) {
          f.life -= dt; var k = Math.max(0, f.life * 2), rr = 14 * (1 - f.life * 2) + 4;
          g.strokeStyle = 'rgba(250,190,40,' + k + ')'; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y, rr, 0, 6.283); g.stroke();
          g.lineWidth = 2; for (var j = 0; j < 6; j++) { var an = j * 1.047 + 0.3; g.beginPath(); g.moveTo(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr); g.lineTo(f.x + Math.cos(an) * (rr + 6), f.y + Math.sin(an) * (rr + 6)); g.stroke(); }
          return f.life > 0;
        });
        P.h2 = P.h2.filter(function (b) {
          b.y -= 50 * dt; var bx = b.x + Math.sin(P.tt * 4 + b.ph) * 4;
          g.strokeStyle = dark ? 'rgba(200,220,255,0.35)' : 'rgba(110,150,200,0.4)'; g.lineWidth = 1.2;
          g.beginPath(); g.arc(bx, b.y, 12, 0, 6.283); g.stroke();
          ball(g, bx - 3.6, b.y, 5, '#cfd8e3'); ball(g, bx + 3.6, b.y, 5, '#cfd8e3');
          return b.y > -14;
        });
        g.textAlign = 'left';
        var pct = P.hits ? Math.round(100 * P.wins / P.hits) : 0;
        return 'H⁺ hits on magnesium: ' + P.hits + ', with enough energy to react: ' + P.wins + ' (' + pct + '%). ' +
          (cols === 0 ? 'All the magnesium has reacted.' : 'Hotter acid moves faster, so more hits have enough energy. More concentrated acid means more hits each second.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
