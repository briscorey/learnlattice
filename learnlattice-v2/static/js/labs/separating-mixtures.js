/* Lab: Separate a mixture of iron filings, sand and salt.
 * Starting mixture: 5.00 g iron, 10.00 g sand, 5.00 g salt. Salt is very soluble (about 36 g per 100 cm3 at 20 degC),
 * so 50 cm3 of water can dissolve all 5 g if it is stirred long enough.
 * Choices that change the results (all simplified):
 *   magnet before water: 4.95 g iron collected with 0.05 g sand clinging; after water: 4.50 g iron with 0.40 g sand
 *   stirring: 30 s dissolves 85% of the salt; 2 min dissolves all of it
 *   rinsing the sand: unrinsed, 8% of the dissolved salt stays in the wet sand; rinsed, 1%
 *   evaporating: boiling to dryness spits out 6% of the salt; heating until crystals form, then leaving it, loses 1%
 * The balance shows what is in each dish, impurities included, so a result above 100% means the sample is not pure.
 */
(function (root) {
  'use strict';
  var START = { iron: 5.00, sand: 10.00, salt: 5.00 };
  function compute(f, p) {
    // f: steps done {magnet, magnetWet, water, filtered, evaporated}
    var out = { iron: null, sand: null, salt: null };
    var ironTaken = 0, sandOnMagnet = 0;
    if (f.magnet) { ironTaken = f.magnetWet ? 4.50 : 4.95; sandOnMagnet = f.magnetWet ? 0.40 : 0.05; out.iron = ironTaken + sandOnMagnet; }
    if (f.filtered) {
      var dissolved = START.salt * (p.stir === 'long' ? 1 : 0.85);
      var retained = dissolved * (p.rinse === 'yes' ? 0.01 : 0.08);
      var undissolved = START.salt - dissolved;
      out.sand = (START.sand - sandOnMagnet) + (START.iron - ironTaken) + undissolved + retained;
      out.filtrateSalt = dissolved - retained;
      if (f.evaporated) out.salt = out.filtrateSalt * (p.evap === 'crystals' ? 0.99 : 0.94);
    }
    ['iron', 'sand', 'salt'].forEach(function (k) { if (out[k] != null) out[k] = Math.round(out[k] * 100) / 100; });
    return out;
  }
  var MODEL = { START: START, compute: compute };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var STEPS = ['Mixture ready', 'Iron removed', 'Water added and stirred', 'Filtered', 'Filtrate evaporated'];
  function stage(f) { return f.evaporated ? 4 : f.filtered ? 3 : f.water ? 2 : f.magnet ? 1 : 0; }
  function pct(v, k) { return v == null ? null : Math.round(v / START[k] * 1000) / 10; }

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
  function flame(g, cx, y, size, clk, id) {
    var fl = Math.sin(clk * 17) * 0.06 + Math.sin(clk * 29 + 1) * 0.04, h = size * (1 + fl), sw = Math.sin(clk * 11) * 2;
    S('ellipse', { cx: cx, cy: y - h * 0.45, rx: h * 0.42, ry: h * 0.62, fill: 'url(#' + id + '-glow)' }, g);
    S('path', { d: 'M' + (cx - 11) + ' ' + y + 'C' + (cx - 16) + ' ' + (y - h * 0.5) + ' ' + (cx + sw - 4) + ' ' + (y - h * 0.8) + ' ' + (cx + sw) + ' ' + (y - h) + 'C' + (cx + sw + 4) + ' ' + (y - h * 0.8) + ' ' + (cx + 16) + ' ' + (y - h * 0.5) + ' ' + (cx + 11) + ' ' + y + 'z', fill: 'url(#' + id + '-outer)' }, g);
    S('path', { d: 'M' + (cx - 6) + ' ' + y + 'Q' + cx + ' ' + (y - h * 0.95) + ' ' + (cx + 6) + ' ' + y + 'z', fill: 'url(#' + id + '-cone)' }, g);
  }
  function burnerBody(g, cx, y) {
    shadow(g, cx, y + 1, 40, 4);
    S('rect', { x: cx - 32, y: y - 10, width: 64, height: 10, rx: 4, fill: 'url(#ll-steel)' }, g);
    S('rect', { x: cx - 8, y: y - 70, width: 16, height: 60, fill: 'url(#sep-tube)' }, g);
    S('rect', { x: cx - 11, y: y - 40, width: 22, height: 9, rx: 2, fill: '#4c5562' }, g);
    S('circle', { cx: cx, cy: y - 35.5, r: 2.5, fill: '#1e293b' }, g);
    S('path', { d: 'M' + (cx + 30) + ' ' + (y - 5) + 'h30', stroke: '#f97316', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  }
  function grain(g, x, y, r, rnd, fill) {
    var d = '', n = 6;
    for (var k = 0; k < n; k++) { var a = k / n * 6.283 + rnd() * 0.5, rr = r * (0.75 + rnd() * 0.4); d += (k ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr * 0.8).toFixed(1); }
    S('path', { d: d + 'z', fill: fill }, g);
  }
  function saltCube(g, x, y, s, rot) {
    var t = 'rotate(' + rot + ' ' + x + ' ' + y + ')';
    S('rect', { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: 0.6, fill: '#ffffff', stroke: '#aab6c3', 'stroke-width': 0.6, transform: t }, g);
    S('rect', { x: x - s / 2, y: y - s / 2, width: s, height: s * 0.38, fill: '#dfe9f3', transform: t }, g);
  }

  root.LLLab.register('separating-mixtures', {
    title: 'Separating iron, sand and salt',
    mode: 'steps',
    controls: [
      { id: 'stir', label: 'Stirring time after adding water', type: 'select', value: 'short', options: [{ v: 'short', label: '30 seconds' }, { v: 'long', label: '2 minutes' }] },
      { id: 'rinse', label: 'Rinse the sand in the filter?', type: 'select', value: 'no', options: [{ v: 'no', label: 'No' }, { v: 'yes', label: 'Yes, with a little water' }] },
      { id: 'evap', label: 'How to evaporate', type: 'select', value: 'dry', options: [{ v: 'dry', label: 'Boil until completely dry' }, { v: 'crystals', label: 'Heat until crystals form, then leave' }] }
    ],
    actions: [{ id: 'magnet', label: 'Use a magnet' }, { id: 'water', label: 'Add water and stir' }, { id: 'filter', label: 'Filter' }, { id: 'evaporate', label: 'Evaporate the filtrate' }],
    canAct: function (s, id) {
      var f = s.f;
      if (id === 'magnet') return !f.magnet && !f.filtered;
      if (id === 'water') return !f.water;
      if (id === 'filter') return f.water && !f.filtered;
      return f.filtered && !f.evaporated;
    },
    init: function () { return { f: {} }; },
    act: function (s, id) {
      var f = Object.assign({}, s.f);
      if (id === 'magnet') { f.magnet = true; f.magnetWet = !!f.water; }
      if (id === 'water') f.water = true;
      if (id === 'filter') f.filtered = true;
      if (id === 'evaporate') f.evaporated = true;
      return { f: f, last: id };
    },
    readings: function (s, p) {
      var r = compute(s.f, p), tot = ['iron', 'sand', 'salt'].reduce(function (a, k) { return a + (r[k] || 0); }, 0);
      return { step: STEPS[stage(s.f)], iron: r.iron, sand: r.sand, salt: r.salt, total: Math.round(tot * 100) / 100,
        pIron: pct(r.iron, 'iron'), pSand: pct(r.sand, 'sand'), pSalt: pct(r.salt, 'salt') };
    },
    readoutText: function (r) {
      var show = function (v) { return v == null ? '–' : v.toFixed(2) + ' g'; };
      return 'Step: ' + r.step + '  ·  Iron: ' + show(r.iron) + '  ·  Sand: ' + show(r.sand) + '  ·  Salt: ' + show(r.salt);
    },
    columns: [{ key: 'step', label: 'Step reached' }, { key: 'iron', label: 'Iron (g)', dp: 2 }, { key: 'sand', label: 'Sand, dried (g)', dp: 2 }, { key: 'salt', label: 'Salt (g)', dp: 2 }, { key: 'total', label: 'Total (g)', dp: 2 }],
    graph: { type: 'bars', xLabel: 'Substance', yLabel: 'Mass recovered (% of starting mass)', yMax: 120, target: 100, targetLabel: '100% = all of it recovered',
      bars: [{ key: 'pIron', label: 'Iron' }, { key: 'pSand', label: 'Sand' }, { key: 'pSalt', label: 'Salt' }],
      series: function (p) { return (p.stir === 'long' ? '2 min stir' : '30 s stir') + ', ' + (p.rinse === 'yes' ? 'rinsed' : 'not rinsed') + ', ' + (p.evap === 'crystals' ? 'crystallised' : 'boiled dry'); } },
    notes: 'Simplified model. Starting mixture: 5.00 g iron, 10.00 g sand, 5.00 g salt. The balance weighs what is in each dish, so impurities count too: a result above 100% means something else is mixed in. Press Reset to start a new trial with different choices.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = s.f, st = stage(f), r = compute(f, p), cx = 170, i, clk = (c && c.clock) || 0;
      var d = S('defs', null, g);
      grad(d, 'sep-sand', [[0, '#f3d79b'], [0.6, '#d8b26a'], [1, '#a9813d']], { radial: true, cx: 0.35, cy: 0.3, r: 0.75 });
      grad(d, 'sep-iron', [[0, '#9aa3ad'], [0.5, '#4a5059'], [1, '#22262c']], { x2: 1, y2: 1 });
      grad(d, 'sep-tube', [[0, '#6f7a86'], [0.35, '#eef2f6'], [1, '#6f7a86']], { x2: 1, y2: 0 });
      grad(d, 'sep-mag', [[0, '#ff6b6b'], [0.5, '#d62828'], [1, '#8f1414']], { x2: 1, y2: 0 });
      grad(d, 'sep-paper', [[0, '#fffdf6'], [1, '#e9e2cf']], { x2: 1, y2: 1 });
      grad(d, 'sep-glow', [[0, '#ffb340', 0.55], [1, '#ff7a00', 0]], { radial: true });
      grad(d, 'sep-outer', [[0, '#7cc4ff', 0.2], [0.5, '#5b8cff', 0.55], [1, '#3b5bdb', 0.85]]);
      grad(d, 'sep-cone', [[0, '#e0f2ff'], [1, '#2563eb']]);
      grad(d, 'sep-steam', [[0, '#ffffff', 0], [0.5, '#e2e8f0', 0.55], [1, '#ffffff', 0]], { x2: 1, y2: 0 });
      // backdrop: a shelf of stock bottles
      S('rect', { x: 16, y: 66, width: 250, height: 7, rx: 2, fill: 'url(#ll-cork)' }, g);
      [['Fe', '#3c4148', '#7a4f26'], ['NaCl', '#f8fafc', '#0E7490'], ['sand', '#d8b26a', '#A16207'], ['H₂O', '#bfe0f7', '#1F6FB2']].forEach(function (b, k) {
        var bx = 40 + k * 60;
        S('rect', { x: bx - 15, y: 26, width: 30, height: 40, rx: 6, fill: k === 3 ? 'url(#ll-glass)' : '#7a4a1e', 'fill-opacity': k === 3 ? 1 : 0.85, stroke: 'var(--lab-glass)', 'stroke-width': 1.2 }, g);
        S('rect', { x: bx - 6, y: 18, width: 12, height: 9, rx: 2, fill: '#334155' }, g);
        S('rect', { x: bx - 12, y: 38, width: 24, height: 16, rx: 2, fill: '#fffdf6' }, g);
        S('circle', { cx: bx - 7, cy: 46, r: 3, fill: b[1], stroke: '#94a3b8', 'stroke-width': 0.5 }, g);
        txt(g, bx + 3, 49, b[0], { 'text-anchor': 'middle', style: 'font-size:7.5px;font-weight:800;fill:' + b[2] });
      });
      deck(g);
      if (st <= 2) {
        shadow(g, cx, 360, 72, 5);
        A.beaker(g, { x: cx, y: 358, w: 130, h: 170, level: f.water ? 0.62 : 0, col: '#bfe0f7', op: 0.7, inside: function () {
          var rnd = LLLab.rng(11);
          for (i = 0; i < 80; i++) { var gx = cx - 56 + rnd() * 112, gy = 350 - rnd() * 22; grain(g, gx, gy, 3.4, rnd, rnd() < 0.5 ? 'url(#sep-sand)' : '#c9a25a'); }
          if (!f.magnet) for (i = 0; i < 44; i++) { var ix = cx - 54 + rnd() * 108, iy = 346 - rnd() * 20; S('rect', { x: ix, y: iy, width: 4.5, height: 1.8, rx: 0.8, fill: 'url(#sep-iron)', transform: 'rotate(' + Math.round(rnd() * 180) + ' ' + ix + ' ' + iy + ')' }, g); }
          if (!f.water || p.stir === 'short') for (i = 0; i < (f.water ? 6 : 30); i++) saltCube(g, cx - 52 + rnd() * 104, 348 - rnd() * 18, 4.2, Math.round(rnd() * 40));
          if (f.water) {
            var ly = 358 - 4 - 156 * 0.62;
            for (i = 0; i < 3; i++) { var ph = (clk * 0.6 + i / 3) % 1; S('ellipse', { cx: cx + 12, cy: ly + 1, rx: 8 + ph * 40, ry: 1.2 + ph * 2, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.55 * (1 - ph), 'stroke-width': 1.2 }, g); }
            for (i = 0; i < 4; i++) { var sp = clk * 1.3 + i * 1.57; S('path', { d: 'M' + (cx - 40 + i * 22) + ' ' + (ly + 18 + i * 9) + 'q12 ' + (5 * Math.sin(sp)) + ' 24 0', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g); }
          }
        } });
        if (f.water) {
          var rot = 12 + Math.sin(clk * 2.2) * 6;
          S('rect', { x: cx + 18, y: 150, width: 7, height: 196, rx: 3.5, fill: 'url(#ll-glass)', stroke: '#9cbfdc', transform: 'rotate(' + rot.toFixed(1) + ' ' + (cx + 21) + ' 340)' }, g);
          S('rect', { x: cx + 19.5, y: 156, width: 2, height: 180, rx: 1, fill: '#fff', 'fill-opacity': 0.8, transform: 'rotate(' + rot.toFixed(1) + ' ' + (cx + 21) + ' 340)' }, g);
        }
        A.pill(g, cx, 164, f.water ? 'mixture + water: salt dissolves' : 'iron + sand + salt', '#0E7490');
        if (f.magnet && !f.water) {
          var mx = cx + 84, bob = Math.sin(clk * 1.6) * 3, my = 128 + bob;
          for (i = 1; i <= 3; i++) S('path', { d: 'M' + (mx - 16) + ' ' + (my + 46) + 'q16 ' + (10 + i * 9) + ' 32 0', fill: 'none', stroke: '#ef4444', 'stroke-opacity': 0.35 - i * 0.07, 'stroke-dasharray': '3 3' }, g);
          S('path', { d: 'M' + (mx - 16) + ' ' + (my + 44) + 'V' + (my + 4) + 'a16 16 0 0 1 32 0V' + (my + 44), fill: 'none', stroke: 'url(#sep-mag)', 'stroke-width': 13 }, g);
          S('rect', { x: mx - 22.5, y: my + 34, width: 13, height: 12, fill: 'url(#ll-metal)' }, g);
          S('rect', { x: mx + 9.5, y: my + 34, width: 13, height: 12, fill: 'url(#ll-metal)' }, g);
          txt(g, mx - 16, my + 25, 'N', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:9px;font-weight:900' });
          txt(g, mx + 16, my + 25, 'S', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:9px;font-weight:900' });
          var fr = LLLab.rng(5);
          [mx - 16, mx + 16].forEach(function (px) { for (var k = 0; k < 16; k++) { var fx = px - 7 + fr() * 14, fy = my + 47 + fr() * 9, sway = Math.sin(clk * 3 + k) * 0.8; S('line', { x1: fx, y1: fy, x2: fx + sway + (fr() - 0.5) * 3, y2: fy + 3 + fr() * 4, stroke: '#2b2f36', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g); } });
          A.pill(g, mx, 104 + bob, 'magnet', '#B91C1C');
        }
      } else if (st === 3) {
        shadow(g, cx, 360, 66, 5);
        A.stand(g, { x: 60, top: 100, arms: [{ y: 172, to: cx - 30 }] });
        A.flask(g, { x: cx, top: 250, bot: 358, neck: 14, neckH: 22, w: 62, level: 322, col: '#bfe0f7', op: 0.75 });
        for (i = 0; i < 2; i++) { var rp = (clk * 0.9 + i / 2) % 1; S('ellipse', { cx: cx, cy: 323, rx: 4 + rp * 30, ry: 1 + rp * 2, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.6 * (1 - rp) }, g); }
        S('path', { d: 'M' + (cx - 64) + ' 150h128l-58 62v50h-12v-50z', fill: 'url(#ll-glass)', class: 'glass' }, g);
        S('path', { d: 'M' + (cx - 52) + ' 156l52 54l52-54z', fill: 'url(#sep-paper)', stroke: '#d8d2c0' }, g);
        S('path', { d: 'M' + (cx - 30) + ' 156l30 54l30-54', fill: 'none', stroke: '#d8d2c0', 'stroke-width': 0.8 }, g);
        S('path', { d: 'M' + (cx - 36) + ' 168l36 36l36-36z', fill: 'url(#sep-sand)' }, g);
        var gr2 = LLLab.rng(21);
        for (i = 0; i < 26; i++) { var u = gr2(), v = gr2(), sx = cx - 34 + u * 68, sy = 170 + v * (32 - Math.abs(sx - cx) * 0.85); grain(g, sx, sy, 2.4, gr2, i % 3 ? '#b88d45' : '#f1d9a4'); }
        S('path', { d: 'M' + (cx - 50) + ' 168h100', stroke: '#bfe0f7', 'stroke-width': 3, 'stroke-opacity': 0.55 }, g);
        for (i = 0; i < 3; i++) { var dy = ((clk * 1.4 + i / 3) % 1) * 56; S('path', { d: 'M' + cx + ' ' + (262 + dy - 5) + 'q-3 5 0 7q3 -2 0 -7z', fill: '#7fb6e0', 'fill-opacity': dy > 50 ? 0.3 : 0.9 }, g); }
        A.tag(g, cx + 20, 176, 236, 120, 'residue: sand', '#A16207');
        A.tag(g, cx + 30, 334, 250, 266, 'filtrate: salt solution', '#1F6FB2');
      } else {
        var dry = p.evap === 'dry';
        burnerBody(g, cx, 360);
        flame(g, cx, 290, dry ? 60 : 38, clk, 'sep');
        A.tripod(g, cx, 252);
        A.dish(g, cx, 228, 62, '#f1f5f9', 22);
        for (i = 0; i < 18; i++) saltCube(g, cx - 34 + (i * 23 % 72), 234 + (i % 3) * 3, 5.5, i * 25);
        for (i = 0; i < 4; i++) { var sph = (clk * 0.35 + i / 4) % 1, sx2 = cx - 30 + i * 20 + Math.sin(clk + i) * 6; S('path', { d: 'M' + sx2 + ' ' + (222 - sph * 70) + 'q-7 -9 0 -18t0 -18', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-opacity': (0.55 * (1 - sph)).toFixed(2) }, g); }
        if (dry) for (i = 0; i < 6; i++) { var jp = (clk * 0.9 + i / 6) % 1, ang = -2.4 + i * 0.95 / 1.2, jx = cx + Math.cos(ang) * (20 + jp * 70), jy = 224 + Math.sin(ang) * jp * 60 + jp * jp * 60; saltCube(g, jx, jy, 3.5, i * 40 + clk * 200); }
        A.pill(g, cx, 186, dry ? 'boiled dry: some salt spat out' : 'crystals forming, left to dry', dry ? '#B91C1C' : '#15803D');
      }
      // products: three watch glasses with what was collected
      [['Iron', r.iron, '#3c4148'], ['Sand', r.sand, '#A16207'], ['Salt', r.salt, '#0E7490']].forEach(function (dd, k) {
        var x = 396 + k * 84, has = dd[1] != null, pr = LLLab.rng(31 + k);
        shadow(g, x, 330, 30, 3, 0.12);
        A.dish(g, x, 318, 34, null, 12);
        if (has) {
          if (k === 0) for (i = 0; i < 26; i++) { var ix2 = x - 16 + pr() * 32, iy2 = 323 - pr() * 6 + Math.abs(ix2 - x) * 0.12; S('rect', { x: ix2, y: iy2, width: 5, height: 1.8, fill: 'url(#sep-iron)', transform: 'rotate(' + Math.round(pr() * 180) + ' ' + ix2 + ' ' + iy2 + ')' }, g); }
          else if (k === 1) { S('ellipse', { cx: x, cy: 323, rx: 20, ry: 5, fill: 'url(#sep-sand)' }, g); for (i = 0; i < 14; i++) grain(g, x - 16 + pr() * 32, 321 + pr() * 4, 1.8, pr, '#b88d45'); }
          else for (i = 0; i < 12; i++) saltCube(g, x - 15 + pr() * 30, 323 - pr() * 4, 4, Math.round(pr() * 45));
          A.pill(g, x, 292, dd[1].toFixed(2) + ' g', dd[2]);
        }
        txt(g, x, 350, dd[0], { class: 'label', 'text-anchor': 'middle', style: 'font-weight:700' });
      });
      // procedure tracker
      STEPS.forEach(function (name, k) {
        var y = 52 + k * 34, done = k <= st, now = k === st;
        if (k) S('line', { x1: 372, x2: 372, y1: y - 26, y2: y - 9, stroke: k <= st ? '#15803D' : 'var(--lab-line)', 'stroke-width': 3 }, g);
        if (now) S('circle', { cx: 372, cy: y, r: 12 + Math.sin(clk * 3) * 1.5, fill: '#22c55e', 'fill-opacity': 0.25 }, g);
        S('circle', { cx: 372, cy: y, r: 9, fill: done ? '#15803D' : 'var(--lab-card)', stroke: done ? '#15803D' : 'var(--lab-line)', 'stroke-width': 2.5 }, g);
        if (done) S('path', { d: 'M367 ' + y + 'l3.5 3.5l6 -7', fill: 'none', stroke: '#fff', 'stroke-width': 2.2 }, g);
        txt(g, 390, y + 5, name, { class: now ? 'value' : 'label', style: 'font-size:13.5px' });
      });
      if (f.magnetWet) A.pill(g, 320, 384, 'Magnet used after adding water: wet sand clung to the iron', '#B91C1C');
    },

    particles: {
      focus: function (st) { return stage(st.f) <= 2 ? { x: 170, y: 336, r: 24 } : null; },
      legend: [{ color: '#3c4148', label: 'Iron' }, { color: '#d8b26a', label: 'Sand' }, { color: '#a78bfa', label: 'Na⁺' }, { color: '#3aa35b', label: 'Cl⁻' }, { color: '#9cc7e8', label: 'Water' }],
      init: function (p, w, h, r) {
        var ps = [];
        for (var i = 0; i < 9; i++) ps.push({ t: 'sand', x: 30 + r() * (w - 60), y: h - 40 - r() * 60 });
        for (i = 0; i < 12; i++) ps.push({ t: 'iron', x: 30 + r() * (w - 60), y: h - 30 - r() * 70 });
        for (i = 0; i < 16; i++) ps.push({ t: i % 2 ? 'Cl' : 'Na', x: 0, y: 0, cl: Math.floor(i / 4) });
        for (i = 0; i < 26; i++) ps.push({ t: 'w', x: r() * w, y: 80 + r() * (h - 100) });
        ps.forEach(function (o, k) { o.rot = r() * 6.283; o.seed = 100 + k; });
        return { ps: ps, r: r, cl: [[70, h - 50], [150, h - 70], [230, h - 45], [300, h - 65]], clk: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var f = s.f, r = P.r, filterY = 150, dark = wellDark(cs);
        var solvedShare = p.stir === 'long' ? 1 : 0.75;
        P.clk += dt;
        var wet = f.water && !f.evaporated, wtop = f.filtered ? filterY + 8 : 74;
        if (wet) {
          var wg = g.createLinearGradient(0, wtop, 0, h); wg.addColorStop(0, 'rgba(110,175,235,.16)'); wg.addColorStop(1, 'rgba(60,130,210,.28)');
          g.fillStyle = wg; g.fillRect(0, wtop, w, h - wtop);
          g.strokeStyle = 'rgba(140,195,240,.7)'; g.lineWidth = 2; g.beginPath();
          for (var x = 0; x <= w; x += 8) g[x ? 'lineTo' : 'moveTo'](x, wtop + Math.sin(x / 22 + P.clk * 2) * 2); g.stroke();
        }
        if (f.evaporated) { var hg = g.createLinearGradient(0, h - 80, 0, h); hg.addColorStop(0, 'rgba(255,140,40,0)'); hg.addColorStop(1, 'rgba(255,140,40,.22)'); g.fillStyle = hg; g.fillRect(0, h - 80, w, 80); }
        if (f.filtered) {
          g.fillStyle = dark ? '#5b5240' : '#e9dfc6'; g.fillRect(0, filterY - 4, w, 8);
          g.fillStyle = dark ? '#0b1424' : '#f4f7fb';
          for (var px = 6; px < w; px += 14) { g.beginPath(); g.arc(px, filterY, 1.6, 0, 6.283); g.fill(); }
          g.strokeStyle = dark ? 'rgba(220,200,160,.4)' : 'rgba(150,130,90,.45)'; g.lineWidth = 1;
          for (px = 0; px < w; px += 9) { g.beginPath(); g.moveTo(px, filterY - 4); g.quadraticCurveTo(px + 5, filterY, px + 2, filterY + 4); g.stroke(); }
          label(g, 'filter paper', 8, filterY - 9, dark);
        }
        P.ps.forEach(function (o, i) {
          var tx = o.x, ty = o.y, jit = 0;
          if (o.t === 'iron') {
            if (f.magnet) { tx = 40 + (i % 12) * 24; ty = 22; } else jit = 0.3;
          } else if (o.t === 'sand') {
            ty = f.filtered ? filterY - 22 - (i % 3) * 18 : h - 40 - (i % 3) * 20; tx = 30 + (i * 37 % (w - 60)); jit = 0.2;
          } else if (o.t === 'Na' || o.t === 'Cl') {
            var dissolved = f.water && (o.cl / 4 < solvedShare);
            var c = P.cl[o.cl], k = i % 4;
            if (f.evaporated) { tx = 120 + (i % 8) * 16; ty = h - 30 - Math.floor((i % 16) / 8) * 16; }
            else if (!dissolved) { tx = (f.filtered ? 120 : c[0]) + (k % 2) * 14; ty = (f.filtered ? filterY - 40 : c[1]) + Math.floor(k / 2) * 14; }
            else { if (!o.free) { o.free = true; o.x = c[0]; o.y = c[1]; o.a = r() * 6.28; } jit = 1; if (f.filtered && o.y < filterY + 10) { o.y += 60 * dt; } }
            o.solo = dissolved && !f.evaporated;
          } else if (o.t === 'w') {
            if (!f.water || f.evaporated) { tx = o.x; ty = -20; } else { jit = 1; if (f.filtered && o.y < filterY + 10) o.y += 60 * dt; }
          }
          if (jit === 1) {
            o.a = (o.a || 0) + (r() - 0.5) * 0.8; o.x += Math.cos(o.a) * 40 * dt; o.y += Math.sin(o.a) * 40 * dt;
            var top = f.filtered ? filterY + 8 : 80;
            if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < top || o.y > h - 8) o.a = -o.a;
            o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(top, Math.min(h - 8, o.y));
          } else {
            o.x += (tx - o.x) * Math.min(1, dt * 3) + (r() - 0.5) * jit; o.y += (ty - o.y) * Math.min(1, dt * 3) + (r() - 0.5) * jit;
          }
          if (o.y < -10) return;
          if (o.t === 'iron') {
            g.save(); g.translate(o.x, o.y); g.rotate(f.magnet ? 1.57 + Math.sin(P.clk * 3 + i) * 0.15 : o.rot);
            var ig = g.createLinearGradient(0, -3, 0, 3); ig.addColorStop(0, '#a3acb6'); ig.addColorStop(0.5, '#3c4148'); ig.addColorStop(1, '#1d2026');
            g.fillStyle = ig; g.beginPath(); g.moveTo(-6, -2); g.lineTo(5, -3); g.lineTo(6, 2); g.lineTo(-5, 3); g.closePath(); g.fill(); if (dark) { g.strokeStyle = 'rgba(205,215,230,.7)'; g.lineWidth = 0.8; g.stroke(); } g.restore(); return;
          }
          if (o.t === 'sand') {
            var rs = LLLab.rng(o.seed), sg = g.createRadialGradient(o.x - 4, o.y - 5, 1, o.x, o.y, 13);
            sg.addColorStop(0, '#f6e1b0'); sg.addColorStop(0.55, '#d8b26a'); sg.addColorStop(1, '#9c7533');
            g.fillStyle = sg; g.beginPath();
            for (var v = 0; v < 8; v++) { var an = v / 8 * 6.283, rr = 10 + rs() * 3; g[v ? 'lineTo' : 'moveTo'](o.x + Math.cos(an) * rr, o.y + Math.sin(an) * rr * 0.85); }
            g.closePath(); g.fill(); return;
          }
          if (o.t === 'w') {
            o.rot += dt * 2; ball(g, o.x, o.y, 3.6, '#9cc7e8');
            ball(g, o.x + Math.cos(o.rot) * 4, o.y + Math.sin(o.rot) * 4, 1.8, '#f1f5f9'); ball(g, o.x + Math.cos(o.rot + 1.8) * 4, o.y + Math.sin(o.rot + 1.8) * 4, 1.8, '#f1f5f9'); return;
          }
          var na = o.t === 'Na', rad = na ? 5 : 6.5;
          if (o.solo) { g.strokeStyle = 'rgba(156,199,232,.55)'; g.lineWidth = 1.5; g.setLineDash([2, 3]); g.beginPath(); g.arc(o.x, o.y, rad + 5, 0, 6.283); g.stroke(); g.setLineDash([]); }
          ball(g, o.x, o.y, rad, na ? '#a78bfa' : '#3aa35b');
          g.fillStyle = '#fff'; g.font = '800 8px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(na ? '+' : '−', o.x, o.y + 3); g.textAlign = 'left';
        });
        if (f.magnet) {
          var mg = g.createLinearGradient(0, 3, 0, 13); mg.addColorStop(0, '#ff6b6b'); mg.addColorStop(1, '#a61b1b');
          g.fillStyle = mg; g.fillRect(20, 3, w / 2 - 20, 10); g.fillStyle = '#3b6fd8'; g.fillRect(w / 2, 3, w / 2 - 20, 10);
          g.fillStyle = '#fff'; g.font = '800 9px system-ui, sans-serif'; g.fillText('N', 26, 11.5); g.fillText('S', w - 32, 11.5);
        }
        if (f.evaporated) return 'The water evaporated and the ions joined back into salt crystals. ' + (p.evap === 'dry' ? 'Boiling to dryness made some crystals spit out of the basin.' : 'Gentle heating kept the crystals in the basin.');
        if (f.filtered) return 'Sand grains are too big to pass through the filter paper. Dissolved salt is separate ions, small enough to pass through with the water.' + (p.stir === 'short' ? ' Some salt had not dissolved, so it stayed with the sand.' : '');
        if (f.water) return 'Water molecules pull the salt crystal apart into Na⁺ and Cl⁻ ions: the salt dissolves. Sand and iron do not dissolve.' + (p.stir === 'short' ? ' After only 30 s, some salt is still solid.' : '');
        if (f.magnet) return 'Iron is magnetic, so the magnet lifts it out. Sand and salt are not magnetic.';
        return 'Three solids mixed together. Each has a different property you can use: iron is magnetic, salt dissolves in water, sand does neither.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
