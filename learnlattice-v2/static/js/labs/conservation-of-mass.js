/* Lab: Is mass lost or gained in a reaction? Conservation of mass on a top-pan balance (0.01 g).
 * Reactions (amounts chosen so one reactant is clearly in excess):
 *  fizz:  NaHCO3 + CH3COOH -> CH3COONa + H2O + CO2. 2.00 g NaHCO3 (0.0238 mol) with 50 cm3 vinegar (5%, excess).
 *         CO2 = 0.0238 mol x 44.01 g/mol = 1.05 g. Open flask: the gas escapes. Sealed rigid bottle: it stays.
 *  precip: CuSO4(aq) + 2NaOH(aq) -> Cu(OH)2(s) + Na2SO4(aq). Nothing enters or leaves: mass constant.
 *  burn:  2Mg + O2 -> 2MgO in a crucible. 0.24 g Mg (0.00987 mol) -> 0.398 g MgO: +0.158 g of oxygen from the air.
 *         Lifting the lid wide lets some MgO smoke escape (modelled as 20% of the oxide formed).
 */
(function (root) {
  'use strict';
  var R = {
    fizz: { start: 164.40, k: 0.10, delta: { open: -1.048, sealed: 0 } },
    precip: { start: 131.62, k: 0.6, delta: { open: 0, sealed: 0 } },
    burn: { start: 32.74, k: 0.025, delta: { open: 0.158, sealed: 0.158 - 0.2 * 0.398 } }
  };
  var LABELS = {
    fizz: { name: 'Baking soda + vinegar', open: 'Open flask', sealed: 'Sealed bottle (cap on)' },
    precip: { name: 'Copper sulfate + sodium hydroxide', open: 'Open beakers', sealed: 'Sealed bottle (cap on)' },
    burn: { name: 'Burning magnesium in a crucible', open: 'Lid lifted a little (normal method)', sealed: 'Lid lifted wide (smoke escapes)' }
  };
  function mass(rx, box, x) { return R[rx].start + R[rx].delta[box] * x; }
  function reading(rx, box, x) { return Math.round(mass(rx, box, x) * 100) / 100; } // balance reads to 0.01 g
  var MODEL = { R: R, mass: mass, reading: reading };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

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

  root.LLLab.register('conservation-of-mass', {
    title: 'Conservation of mass',
    mode: 'timed', maxTime: 240, autoRecordEvery: 10,
    controls: [
      { id: 'rx', label: 'Reaction', type: 'select', value: 'fizz', options: [
        { v: 'fizz', label: LABELS.fizz.name }, { v: 'precip', label: LABELS.precip.name }, { v: 'burn', label: LABELS.burn.name }] },
      { id: 'box', label: 'Container', type: 'select', value: 'open', options: [{ v: 'open', label: 'Open' }, { v: 'sealed', label: 'Sealed' }] }
    ],
    onParams: function (p, inputs) {
      var opts = inputs.box.options;
      opts[0].textContent = LABELS[p.rx].open; opts[1].textContent = LABELS[p.rx].sealed;
    },
    init: function () { return { t: 0, x: 0 }; },
    step: function (s, dt, p) { var k = R[p.rx].k; return { t: s.t + dt, x: 1 - (1 - s.x) * Math.exp(-k * dt) }; },
    done: function (s) { return s.x > 0.9995 && s.t > 30; },
    readings: function (s, p) {
      var m = reading(p.rx, p.box, s.x);
      return { time: Math.round(s.t), rx: LABELS[p.rx].name, box: LABELS[p.rx][p.box], mass: m, change: Math.round((m - R[p.rx].start) * 100) / 100 };
    },
    readoutText: function (r) { return 'Balance: ' + r.mass.toFixed(2) + ' g  ·  Change since the start: ' + (r.change > 0 ? '+' : '') + r.change.toFixed(2) + ' g'; },
    columns: [{ key: 'rx', label: 'Reaction' }, { key: 'box', label: 'Container' }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'mass', label: 'Mass (g)', dp: 2 }, { key: 'change', label: 'Change in mass (g)', dp: 2 }],
    graph: { x: 'time', y: 'change', xLabel: 'Time (s)', yLabel: 'Change in mass (g)', yMin: -0.2, yMax: function () { return 0.2; }, xMax: function () { return 60; },
      series: function (p) { return LABELS[p.rx].name.toLowerCase() + ', ' + LABELS[p.rx][p.box].toLowerCase(); } },
    notes: 'Model: a balance that reads to 0.01 g. Baking soda: 2.00 g with 50 cm³ of vinegar makes 1.05 g of carbon dioxide. Magnesium: 0.24 g gains 0.16 g of oxygen when it all burns. In a real crucible you weigh after cooling; here the balance shows the mass as the reaction goes.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, cx = 300, pan = 306, run = s.t > 0, i, dark = isDark(), clk = c.clock || 0, tb = c.running ? (clk || c.t) : c.t;
      var m = reading(p.rx, p.box, s.x), dm = Math.round((m - R[p.rx].start) * 100) / 100;
      var dd = S('defs', null, g);
      grad(dd, 'cm-wall', [[0, dark ? '#1f2f4a' : '#ffffff', dark ? 0.5 : 0.75], [1, dark ? '#1f2f4a' : '#edf2f8', 0.1]]);
      grad(dd, 'cm-body', dark ? [[0, '#cbd5e1'], [1, '#64748b']] : [[0, '#f8fafc'], [1, '#b6c2cf']]);
      grad(dd, 'cm-pan', [[0, '#f1f5f9'], [0.5, '#94a3b8'], [1, '#e2e8f0']], 1, 0);
      grad(dd, 'cm-board', [[0, '#1f4d3a'], [1, '#163a2b']]);
      grad(dd, 'cm-flame', [[0, '#ffffff', 1], [0.35, '#fffbe6', 0.95], [0.7, '#fde68a', 0.5], [1, '#fde68a', 0]], null, null, [0.5, 0.5, 0.5]);
      grad(dd, 'cm-vin', [[0, '#f6ecc9', 0.85], [1, '#e6d39b', 0.9]]);
      // ---- backdrop: wall with a chalkboard stating the law
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#cm-wall)' }, g);
      for (var ty = 0; ty < 360; ty += 40) for (var tx = (ty / 40) % 2 ? -40 : 0; tx < 640; tx += 80) S('rect', { x: tx + 2, y: ty + 2, width: 76, height: 36, rx: 3, fill: 'none', stroke: dark ? '#8fb0dd' : '#a9c1da', 'stroke-opacity': 0.15 }, g);
      S('rect', { x: 16, y: 16, width: 176, height: 84, rx: 6, fill: '#8a5a2e', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 22, y: 22, width: 164, height: 72, rx: 3, fill: 'url(#cm-board)' }, g);
      txt(g, 104, 44, 'Total mass of', { 'text-anchor': 'middle', style: 'fill:#f1f5f9;font-size:12px;font-weight:700;opacity:.92' });
      txt(g, 104, 62, 'reactants = products', { 'text-anchor': 'middle', style: 'fill:#fef08a;font-size:13px;font-weight:800' });
      txt(g, 104, 82, '(if nothing gets in or out)', { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:10px;font-style:italic' });
      S('rect', { x: 150, y: 94, width: 22, height: 5, rx: 2, fill: '#f8fafc' }, g);
      A.bench(g);
      S('ellipse', { cx: cx, cy: 363, rx: 160, ry: 6, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.15 }, g);
      // ---- precision balance
      S('rect', { x: cx - 146, y: 354, width: 16, height: 6, rx: 2, fill: '#475569' }, g);
      S('rect', { x: cx + 130, y: 354, width: 16, height: 6, rx: 2, fill: '#475569' }, g);
      S('path', { d: 'M' + (cx - 150) + ' 356V322q0-10 10-12H' + (cx + 140) + 'q10 2 10 12v34z', fill: 'url(#cm-body)', stroke: '#94a3b8' }, g);
      S('rect', { x: cx - 146, y: 313, width: 292, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.6 }, g);
      S('rect', { x: cx - 120, y: pan, width: 240, height: 7, rx: 3, fill: 'url(#cm-pan)', stroke: '#7c8a99', 'stroke-width': 0.8 }, g);
      S('rect', { x: cx - 20, y: pan + 7, width: 40, height: 4, fill: '#64748b' }, g);
      S('rect', { x: cx + 14, y: 322, width: 124, height: 28, rx: 5, fill: '#1b2a22' }, g);
      S('rect', { x: cx + 16, y: 324, width: 120, height: 9, rx: 4, fill: '#fff', 'fill-opacity': 0.05 }, g);
      txt(g, cx + 128, 343, m.toFixed(2) + ' g', { 'text-anchor': 'end', class: 'lcd-text', style: 'font-size:18px' });
      S('circle', { cx: cx - 126, cy: 336, r: 7, fill: '#15803D' }, g);
      S('circle', { cx: cx - 128, cy: 334, r: 2, fill: '#fff', 'fill-opacity': 0.6 }, g);
      S('rect', { x: cx - 108, y: 329, width: 34, height: 14, rx: 7, fill: '#334155' }, g);
      txt(g, cx - 91, 339.5, 'TARE', { 'text-anchor': 'middle', style: 'fill:#e2e8f0;font-size:8px;font-weight:800' });
      var dcol = dm < 0 ? '#B91C1C' : dm > 0 ? '#15803D' : '#475569';
      S('rect', { x: cx - 64, y: 327, width: 72, height: 18, rx: 9, fill: dcol }, g);
      txt(g, cx - 28, 340, (dm > 0 ? '+' : dm < 0 ? '−' : '±') + Math.abs(dm).toFixed(2) + ' g', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800' });
      function bottle(liquidCol, liqTop, inside) {
        var d = 'M' + (cx - 42) + ' ' + pan + 'V196q0-22 22-30v-24h40v24q22 8 22 30v' + (pan - 196) + 'z';
        A.liquid(g, 'M' + (cx - 40) + ' ' + liqTop + 'H' + (cx + 40) + 'V' + (pan - 2) + 'H' + (cx - 40) + 'z', liquidCol, 0.8, cx, liqTop, 38);
        if (inside) inside();
        S('path', { d: d, fill: 'url(#ll-glass)', class: 'glass' }, g);
        S('path', { d: 'M' + (cx - 32) + ' 200v96', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
        S('path', { d: 'M' + (cx + 30) + ' 210v60', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': 0.4 }, g);
        S('rect', { x: cx - 25, y: 128, width: 50, height: 16, rx: 4, fill: '#7E22CE' }, g);
        for (var k = 0; k < 6; k++) S('line', { x1: cx - 20 + k * 8, x2: cx - 20 + k * 8, y1: 130, y2: 142, stroke: '#5b1a99', 'stroke-width': 1.5 }, g);
        S('rect', { x: cx - 23, y: 130, width: 46, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.3 }, g);
      }
      function wobble(y, x0, x1) { var dP = ''; for (var k = 0; k <= 10; k++) { var x = x0 + (x1 - x0) * k / 10; dP += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + Math.sin(x * 0.14 + clk * 3) * (clk ? 1 : 0.3)).toFixed(1); } S('path', { d: dP, fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-opacity': 0.75 }, g); }
      if (p.rx === 'fizz') {
        var sealed = p.box === 'sealed', nb = run ? 32 * Math.exp(-R.fizz.k * s.t) : 0;
        var fizzIn = function () {
          wobble(sealed ? 258 : 262, cx - 38, cx + 38);
          if (run && nb > 3) { var rf = LLLab.rng(8); for (i = 0; i < Math.min(18, nb); i++) S('circle', { cx: cx - 34 + rf() * 68, cy: (sealed ? 256 : 260) - rf() * 6, r: 2 + rf() * 2.5, fill: '#fff', 'fill-opacity': 0.85, stroke: '#e5d9b0', 'stroke-width': 0.5 }, g); } // foam
          for (i = 0; i < 10 * (1 - s.x); i++) S('rect', { x: cx - 22 + (i * 13 % 44), y: pan - 10 - (i % 2) * 5, width: 7, height: 5, rx: 1, fill: '#fafafa', stroke: '#bbb', 'stroke-width': 0.6 }, g);
          A.bubbles(g, { x0: cx - 34, x1: cx + 34, y0: pan - 10, y1: sealed ? 260 : 262, n: nb, t: tb, seed: 5 });
          if (sealed && run) { var rg = LLLab.rng(19); for (i = 0; i < Math.round(14 * s.x); i++) { var gx = cx - 30 + rg() * 60, gy = 160 + rg() * 90 + Math.sin(clk * 1.5 + i) * 3; S('circle', { cx: gx - 3, cy: gy, r: 2.4, fill: '#e03a3a', 'fill-opacity': 0.75 }, g); S('circle', { cx: gx, cy: gy, r: 2.6, fill: '#475569', 'fill-opacity': 0.8 }, g); S('circle', { cx: gx + 3, cy: gy, r: 2.4, fill: '#e03a3a', 'fill-opacity': 0.75 }, g); } }
        };
        if (sealed) bottle('url(#cm-vin)', 258, fizzIn);
        else {
          A.flask(g, { x: cx, top: 150, bot: pan, neck: 16, neckH: 46, w: 70, level: 262, col: 'url(#cm-vin)', op: 1, inside: fizzIn });
          if (run && s.x < 0.98) {
            for (i = 0; i < 7; i++) { var u = (tb * 0.5 + i / 7) % 1, wx = cx + Math.sin(u * 6 + i * 2) * (6 + u * 14); S('circle', { cx: wx, cy: 148 - u * 80, r: 4 + u * 8, fill: dark ? '#cbd5e1' : '#94a3b8', 'fill-opacity': 0.4 * (1 - u) * Math.min(1, nb / 8 + 0.2) }, g); }
            A.bubbles(g, { x0: cx - 10, x1: cx + 10, y0: 150, y1: 70, n: nb / 3, t: tb, seed: 9, stroke: '#94a3b8' });
            S('path', { d: 'M' + (cx + 34) + ' 120v-40m-6 8l6 -8l6 8', fill: 'none', stroke: '#B91C1C', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8 }, g);
            A.pill(g, cx, 52, 'carbon dioxide escapes', '#B91C1C');
          }
        }
      } else if (p.rx === 'precip') {
        var blue = Math.min(1, s.x * 1.2), ppt = function (x0, w, top) {
          if (!run) return; var rp = LLLab.rng(23);
          for (var j = 0; j < 34 * blue; j++) { // precipitate drifts down and settles
            var fall = Math.min(1, s.x * 1.5 + rp() * 0.3), yy = top + (pan - 8 - top) * fall - (j % 5) * 3 * fall;
            S('circle', { cx: x0 + (j * 37 % w) + Math.sin(clk + j) * (1 - fall) * 3, cy: yy, r: 2.2 + rp() * 1.4, fill: j % 3 ? '#1d4f91' : '#2563a8', 'fill-opacity': 0.9 }, g);
          }
        };
        if (p.box === 'sealed') bottle(run ? '#2f7fd6' : '#6fb6ee', 232, function () { wobble(232, cx - 38, cx + 38); ppt(cx - 32, 64, 240); });
        else {
          A.beaker(g, { x: cx - 45, y: pan, w: 66, h: 90, level: run ? 0.8 : 0.5, col: run ? '#2f7fd6' : '#6fb6ee', op: 0.65, inside: function () { ppt(cx - 72, 52, pan - 60); } });
          A.beaker(g, { x: cx + 45, y: pan, w: 66, h: 90, level: run ? 0 : 0.5, col: '#e9eef3', op: 0.9 });
          A.pill(g, cx - 45, 196, 'copper sulfate', '#1F6FB2'); A.pill(g, cx + 45, 170, run ? 'empty' : 'sodium hydroxide', '#64748b');
        }
      } else {
        // crucible on a pipe-clay triangle; the balance shows the mass as it would be on cooling
        var lift = p.box === 'sealed' ? 34 : 10, mg = 1 - s.x, burning = run && s.x < 0.97;
        S('path', { d: 'M' + (cx - 60) + ' 262l20 44M' + (cx + 60) + ' 262l-20 44', stroke: '#e7e5e4', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
        S('path', { d: 'M' + (cx - 66) + ' 262h132', stroke: '#d6d3d1', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        if (burning) S('ellipse', { cx: cx, cy: 278, rx: 70 + 8 * Math.sin(clk * 9), ry: 54 + 6 * Math.sin(clk * 7), fill: 'url(#cm-flame)', opacity: 0.85 }, g);
        S('path', { d: 'M' + (cx - 42) + ' 250l12 54h60l12 -54z', fill: 'url(#ll-metal)', stroke: '#6b7480', 'stroke-width': 1.5 }, g);
        S('path', { d: 'M' + (cx - 36) + ' 256l9 42', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, g);
        if (mg > 0.02) S('path', { d: 'M' + (cx - 22) + ' 294q10 -' + (14 * mg) + ' 22 0t22 0', fill: 'none', stroke: '#9aa3ad', 'stroke-width': 3 }, g);
        S('ellipse', { cx: cx, cy: 296, rx: 24 * s.x, ry: 4 * s.x, fill: '#f8f8f8', stroke: '#c9c9c9' }, g);
        S('path', { d: 'M' + (cx - 48) + ' ' + (246 - lift) + 'h96', stroke: '#4c5562', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        S('rect', { x: cx - 8, y: 236 - lift, width: 16, height: 8, rx: 3, fill: '#4c5562' }, g);
        if (burning) {
          S('circle', { cx: cx, cy: 284, r: 12 + 6 * Math.abs(Math.sin(c.t * 8)), fill: '#fffbe6', opacity: 0.95, filter: 'url(#ll-glow)' }, g);
          for (i = 0; i < 8; i++) { var an = i * 0.785 + clk * 0.8, rl = 22 + 8 * Math.sin(clk * 11 + i); S('line', { x1: cx + Math.cos(an) * 14, y1: 284 + Math.sin(an) * 10, x2: cx + Math.cos(an) * rl, y2: 284 + Math.sin(an) * rl * 0.7, stroke: '#fff7cc', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.8 }, g); }
          if (p.box === 'sealed') for (var q = 0; q < 6; q++) S('circle', { cx: cx - 20 + q * 8 + Math.sin(c.t + q) * 4, cy: 200 - ((c.t * 30 + q * 17) % 60), r: 5 + ((c.t * 30 + q * 17) % 60) / 12, fill: '#ddd', opacity: 0.6 }, g);
          else for (q = 0; q < 6; q++) S('circle', { cx: cx - 20 + q * 8, cy: 230 - ((c.t * 40 + q * 23) % 140), r: 6, fill: '#f1f5f9', opacity: 0.8 }, g);
        }
        A.pill(g, cx, 110, burning ? 'burning with a bright white flame' : (s.x > 0.97 ? 'white magnesium oxide' : 'magnesium ribbon'), burning ? '#C2410C' : '#475569');
      }
      var lb = LABELS[p.rx][p.box], lw = lb.length * 6.5 + 18;
      A.pill(g, Math.min(540, 632 - lw / 2), p.rx === 'burn' ? 190 : 120, lb, p.box === 'sealed' ? '#7E22CE' : '#0E7490');
    },

    particles: {
      focus: { x: 300, y: 288, r: 24 },
      legend: [{ color: '#333a44', label: 'C' }, { color: '#e03a3a', label: 'O' }, { color: '#f4f4f4', label: 'H' }, { color: '#2f7fd6', label: 'Cu' }, { color: '#9aa3ad', label: 'Mg' }],
      init: function (p, w, h, r) {
        var P = { ms: [], r: r, w: w, h: h, out: 0, inAtoms: 0, rx: p.rx, box: p.box };
        var n = p.rx === 'burn' ? 12 : 10;
        for (var i = 0; i < n; i++) P.ms.push({ kind: 'react', x: 40 + r() * (w - 80), y: 120 + r() * (h - 160), a: r() * 6.283, done: false });
        if (p.rx === 'burn') for (i = 0; i < 6; i++) P.ms.push({ kind: 'O2', x: 20 + r() * (w - 40), y: 10 + r() * 40, a: r() * 6.283, outside: true });
        return P;
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var r = P.r, rim = 70, open = p.box === 'open', leaky = p.rx === 'burn' && p.box === 'sealed', dark = isDark();
        // container: atoms inside the box are what the balance weighs
        var tint = p.rx === 'precip' ? 'rgba(47,127,214,0.12)' : p.rx === 'fizz' ? 'rgba(230,211,155,0.16)' : 'rgba(160,170,180,0.12)';
        g.fillStyle = tint; g.fillRect(14, rim, w - 28, h - rim - 10);
        g.strokeStyle = dark ? '#8cbdeb' : '#7aa6c9'; g.lineWidth = 3; g.lineJoin = 'round';
        g.beginPath();
        if (p.rx === 'burn' || open) { g.moveTo(14, rim); g.lineTo(14, h - 10); g.lineTo(w - 14, h - 10); g.lineTo(w - 14, rim); }
        else g.rect(14, rim, w - 28, h - rim - 10);
        g.stroke();
        if (!(p.rx === 'burn' || open)) { g.fillStyle = '#7E22CE'; g.fillRect(w / 2 - 40, rim - 6, 80, 8); }
        g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, rim + 10); g.lineTo(22, h - 30); g.stroke();
        g.fillStyle = dark ? '#a5c8e8' : '#4b7aa3'; g.font = 'bold 11px sans-serif'; g.textAlign = 'left'; g.fillText('on the balance', 28, rim + 16);
        // balance pan under the container
        g.fillStyle = dark ? '#64748b' : '#94a3b8'; g.fillRect(6, h - 8, w - 12, 5);
        var want = Math.round(s.x * P.ms.filter(function (m) { return m.kind !== 'O2'; }).length), made = P.ms.filter(function (m) { return m.done; }).length;
        P.ms.forEach(function (m) {
          if (m.kind === 'react' && !m.done && made < want) { m.done = true; made++; m.flash = 0.5; if (p.rx === 'fizz') { m.kind = 'CO2'; } else if (p.rx === 'precip') { m.kind = 'CuOH'; } else { m.kind = 'MgO'; } }
        });
        // oxygen from the air joins the magnesium as it burns
        if (p.rx === 'burn') {
          var o2 = P.ms.filter(function (m) { return m.kind === 'O2'; });
          if (o2.length < 6) P.ms.push({ kind: 'O2', x: 20 + r() * (w - 40), y: 10, a: 1.57, outside: true });
        }
        var sp = 40;
        P.ms.forEach(function (m) {
          m.a += (r() - 0.5) * 0.5;
          var vx = Math.cos(m.a) * sp, vy = Math.sin(m.a) * sp;
          if (m.kind === 'CO2' && open) vy -= 35; // gas rises out of an open flask
          if (m.kind === 'CuOH') { vy = 25; vx *= 0.2; }
          if (m.kind === 'MgO' && leaky && !(m.flash > 0) && r() < 0.004) m.smoke = true;
          if (m.smoke) vy -= 40;
          var solid = p.rx === 'burn' && (m.kind === 'react' || (m.kind === 'MgO' && !m.smoke));
          if (solid) { vx *= 0.15; vy = 30; } // magnesium and its oxide stay in the crucible
          m.x += vx * dt; m.y += vy * dt;
          if (m.x < 24 || m.x > w - 24) { m.a = Math.PI - m.a; m.x = Math.max(24, Math.min(w - 24, m.x)); }
          var floor = h - 18;
          if (m.y > floor) { m.y = floor; m.a = -Math.abs(m.a); }
          var free = (m.kind === 'CO2' && open) || m.smoke || m.kind === 'O2';
          if (!free && m.y < rim + 12) { m.y = rim + 12; m.a = Math.abs(m.a); }
          if (m.kind === 'O2' && m.y < 6) { m.y = 6; m.a = Math.abs(m.a); }
          if (m.y < -20) m.gone = true;
        });
        var lostNow = P.ms.filter(function (m) { return m.gone && !m.counted; });
        lostNow.forEach(function (m) { m.counted = true; P.out += m.kind === 'CO2' ? 3 : 2; });
        P.ms = P.ms.filter(function (m) { return !m.gone; });
        function atom(x, y, col, rad) { ball(g, x, y, rad, col); }
        P.ms.forEach(function (m) {
          var x = m.x, y = m.y;
          if ((m.kind === 'CO2' && open && y < rim) || m.smoke) { g.strokeStyle = 'rgba(185,28,28,0.6)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x, y + 12); g.moveTo(x - 4, y + 16); g.lineTo(x, y + 12); g.lineTo(x + 4, y + 16); g.stroke(); }
          if (m.kind === 'react') {
            if (p.rx === 'fizz') { atom(x - 8, y, '#a78bfa', 6); atom(x + 4, y, '#333a44', 5); atom(x + 12, y - 6, '#e03a3a', 4.5); atom(x + 12, y + 6, '#e03a3a', 4.5); }
            else if (p.rx === 'precip') { atom(x, y, '#2f7fd6', 6.5); atom(x + 14, y, '#e03a3a', 4.5); atom(x + 19, y, '#f4f4f4', 3); }
            else atom(x, y, '#9aa3ad', 7);
          } else if (m.kind === 'CO2') { atom(x - 9, y, '#e03a3a', 5); atom(x + 9, y, '#e03a3a', 5); atom(x, y, '#333a44', 5.5); }
          else if (m.kind === 'CuOH') { atom(x - 11, y - 6, '#e03a3a', 4.5); atom(x + 11, y - 6, '#e03a3a', 4.5); atom(x, y, '#2f7fd6', 6.5); }
          else if (m.kind === 'MgO') { atom(x - 5, y, '#9aa3ad', 7); atom(x + 7, y, '#e03a3a', 5); }
          else if (m.kind === 'O2') { atom(x - 4, y, '#e03a3a', 5); atom(x + 4, y, '#e03a3a', 5); }
          if (m.flash > 0) { m.flash -= dt; g.beginPath(); g.arc(x, y, 18 - m.flash * 8, 0, 6.283); g.strokeStyle = 'rgba(250,190,40,' + m.flash * 2 + ')'; g.lineWidth = 3; g.stroke(); }
        });
        if (P.out > 0) {
          g.font = 'bold 11px sans-serif'; var lab = 'atoms lost: ' + P.out, lw = g.measureText(lab).width + 16;
          g.fillStyle = '#B91C1C'; g.beginPath(); if (g.roundRect) g.roundRect(w - lw - 8, 8, lw, 20, 10); else g.rect(w - lw - 8, 8, lw, 20); g.fill();
          g.fillStyle = '#fff'; g.fillText(lab, w - lw, 22);
        }
        g.textAlign = 'left';
        if (p.rx === 'fizz') return open
          ? 'Atoms that have left the flask: ' + P.out + '. Carbon dioxide is a gas, so in an open flask it escapes and the balance reading falls. No atoms are destroyed; they are just no longer on the balance.'
          : 'The cap keeps every carbon dioxide molecule in the bottle, so the same atoms stay on the balance and the mass does not change.';
        if (p.rx === 'precip') return 'Copper ions and hydroxide ions join to make a solid (the blue precipitate). No gas forms and nothing enters or leaves, so the mass stays the same.';
        return open
          ? 'Oxygen atoms from the air join the magnesium, so the crucible gains mass. Atoms are not created: they came from the air above the crucible.'
          : 'Oxygen still joins the magnesium, but with the lid lifted wide some magnesium oxide escapes as white smoke, so the gain is smaller than it should be. Atoms lost as smoke: ' + P.out + '.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
