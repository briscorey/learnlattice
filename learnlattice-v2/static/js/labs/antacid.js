/* Lab: Which indigestion remedy neutralises the most acid?
 * One crushed tablet is stirred into 50 cm3 of water with universal indicator. 0.50 mol/dm3 hydrochloric acid
 * is added from a burette. Acid that one tablet can neutralise (mol H+):
 *   A: calcium carbonate 500 mg      -> 2 x 0.5/100.1           = 0.00999 mol -> 19.98 cm3
 *   B: magnesium hydroxide 300 mg    -> 2 x 0.3/58.32           = 0.01029 mol -> 20.58 cm3
 *   C: sodium hydrogencarbonate 600 mg -> 1 x 0.6/84.01         = 0.00714 mol -> 14.28 cm3
 *   D: aluminium + magnesium hydroxide 200 + 200 mg -> 3 x 0.2/78.0 + 2 x 0.2/58.32 = 0.01455 mol -> 29.10 cm3
 * pH (illustrative): before the end point the base is in excess, pH = 7.5 + 2 x sqrt(fraction of base left)
 * (carbonates fizz as carbon dioxide forms). After it, pH = -log10(excess H+ / total volume in dm3).
 */
(function (root) {
  'use strict';
  var C = 0.5, W = 50;
  var REM = {
    A: { name: 'Remedy A: calcium carbonate 500 mg', short: 'A (CaCO₃)', mol: 2 * 0.5 / 100.1, fizz: true, price: 0.08 },
    B: { name: 'Remedy B: magnesium hydroxide 300 mg', short: 'B (Mg(OH)₂)', mol: 2 * 0.3 / 58.32, fizz: false, price: 0.12 },
    C: { name: 'Remedy C: sodium hydrogencarbonate 600 mg', short: 'C (NaHCO₃)', mol: 0.6 / 84.01, fizz: true, price: 0.05 },
    D: { name: 'Remedy D: Al(OH)₃ + Mg(OH)₂, 200 mg each', short: 'D (Al + Mg)', mol: 3 * 0.2 / 78.0 + 2 * 0.2 / 58.32, fizz: false, price: 0.15 }
  };
  function endpoint(rem) { return REM[rem].mol / C * 1000; } // cm3 of acid
  function pH(rem, v) {
    var acid = C * v / 1000, base = REM[rem].mol;
    if (acid < base) return 7.5 + 2 * Math.sqrt(1 - acid / base);
    var ex = acid - base; if (ex < 1e-7) return 7;
    return Math.max(0.3, -Math.log10(ex / ((W + v) / 1000)));
  }
  var MODEL = { REM: REM, endpoint: endpoint, pH: pH };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function uiColour(ph) {
    var stops = [[1, '#d7263d'], [3, '#f46036'], [5, '#f9c80e'], [6.5, '#9bc53d'], [7.5, '#2e933c'], [9, '#1b98e0'], [11, '#5b2a86']];
    for (var i = 0; i < stops.length; i++) if (ph <= stops[i][0]) return stops[i][1];
    return '#5b2a86';
  }
  function colourName(ph) { return ph < 3 ? 'red' : ph < 5 ? 'orange' : ph < 6.3 ? 'yellow' : ph < 7.6 ? 'green' : ph < 9 ? 'blue' : 'purple'; }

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

  root.LLLab.register('antacid', {
    title: 'Comparing indigestion remedies',
    mode: 'steps',
    controls: [{ id: 'rem', label: 'Remedy (one tablet)', type: 'select', value: 'A', options: Object.keys(REM).map(function (k) { return { v: k, label: REM[k].name }; }) }],
    actions: [{ id: 'a5', label: 'Add 5 cm³ acid' }, { id: 'a1', label: 'Add 1 cm³' }, { id: 'a02', label: 'Add 0.2 cm³' }],
    canAct: function (s) { return s.v < 50; },
    init: function () { return { v: 0 }; },
    act: function (s, id) { var d = id === 'a5' ? 5 : id === 'a1' ? 1 : 0.2; return { v: Math.min(50, Math.round((s.v + d) * 10) / 10) }; },
    readings: function (s, p) {
      var ph = pH(p.rem, s.v);
      return { rem: REM[p.rem].short, v: s.v, pH: Math.round(ph * 10) / 10, colour: colourName(ph), cost: REM[p.rem].price };
    },
    readoutText: function (r) { return r.rem + '  ·  Acid added: ' + r.v.toFixed(1) + ' cm³  ·  pH ' + r.pH.toFixed(1) + ' (' + r.colour + ')'; },
    columns: [{ key: 'rem', label: 'Remedy' }, { key: 'v', label: 'Acid added (cm³)', dp: 1 }, { key: 'pH', label: 'pH', dp: 1 }, { key: 'colour', label: 'Indicator colour' }, { key: 'cost', label: 'Price per tablet ($)', dp: 2 }],
    tiles: ['v', 'pH', 'colour'],
    graph: { x: 'v', y: 'pH', xLabel: 'Volume of acid added (cm³)', yLabel: 'pH', groupBySeries: true, xMin: 0, xMax: function () { return 40; }, yMin: 0, yMax: function () { return 14; },
      series: function (p) { return REM[p.rem].short; } },
    notes: 'Illustrative model. The end point is where the indicator suddenly changes from blue-green to orange-red: that is how much acid one tablet can neutralise. Go quickly at first, then add 0.2 cm³ at a time near the colour change. Use the price to work out which remedy is best value per cm³ of acid.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, ph = pH(p.rem, s.v), col = uiColour(ph), R = REM[p.rem], before = s.v < endpoint(p.rem), i, dark = isDark(), clk = (c && c.clock) || 0;
      var d = S('defs', null, g);
      grad(d, 'an-wall', [[0, dark ? '#1d3350' : '#ffffff', dark ? 0.55 : 0.8], [1, dark ? '#1d3350' : '#e6f4ef', 0.1]]);
      grad(d, 'an-acid', [[0, '#fff1ef', 0.9], [1, '#fbd3cc', 0.9]], 1, 0);
      grad(d, 'an-case', [[0, '#3a4a60'], [1, '#141c28']]);
      grad(d, 'an-glow', [[0, col, 0.55], [1, col, 0]], null, null, [0.5, 0.5, 0.5]);
      grad(d, 'an-foil', [[0, '#f8fafc'], [0.5, '#cbd5e1'], [1, '#e2e8f0']], 1, 1);
      grad(d, 'an-mortar', [[0, '#ffffff'], [1, '#cbd5e1']]);
      grad(d, 'an-cross', [[0, '#4ade80'], [1, '#15803d']]);
      // ---- backdrop: pharmacy wall, glowing green cross, shelf of remedies
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#an-wall)' }, g);
      for (var sy0 = 0; sy0 < 360; sy0 += 30) S('line', { x1: 0, x2: 640, y1: sy0, y2: sy0, stroke: dark ? '#7f9cc4' : '#9ac7b6', 'stroke-opacity': 0.14 }, g);
      var pulse = 0.75 + 0.25 * Math.sin(clk * 2);
      S('rect', { x: 26, y: 24, width: 66, height: 66, rx: 12, fill: dark ? '#0f2b1c' : '#ecfdf3', stroke: '#16a34a', 'stroke-width': 2 }, g);
      S('path', { d: 'M50 34h18v16h16v18h-16v16h-18v-16h-16v-18h16z', fill: 'url(#an-cross)', opacity: pulse, filter: dark ? 'url(#ll-glow)' : null }, g);
      S('rect', { x: 398, y: 62, width: 232, height: 6, rx: 2, fill: dark ? '#5b4a36' : '#b08a5a' }, g);
      var boxes = [['#1F6FB2', 30, 'A'], ['#C2410C', 24, 'B'], ['#15803D', 34, 'C'], ['#7E22CE', 28, 'D'], ['#0E7490', 22, ''], ['#BE185D', 30, ''], ['#A16207', 26, '']];
      boxes.forEach(function (b, k) {
        var x = 406 + k * 31, on = b[2] === p.rem;
        S('rect', { x: x, y: 62 - b[1], width: 24, height: b[1], rx: 2, fill: b[0], 'fill-opacity': on ? 1 : 0.7, stroke: on ? '#facc15' : 'none', 'stroke-width': 2 }, g);
        S('rect', { x: x + 3, y: 62 - b[1] + 5, width: 18, height: 6, rx: 1, fill: '#fff', 'fill-opacity': 0.85 }, g);
        if (b[2]) txt(g, x + 12, 58, b[2], { 'text-anchor': 'middle', style: 'fill:#fff;font-size:10px;font-weight:800' });
      });
      A.bench(g);
      [[150, 44], [250, 70], [520, 90], [378, 56]].forEach(function (sh) { S('ellipse', { cx: sh[0], cy: 362, rx: sh[1], ry: 5, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.14 }, g); });
      A.stand(g, { x: 150, top: 40, arms: [{ y: 120, to: 250, jaw: true }] });
      // ---- burette 0-50 cm3 of acid
      var bx = 250, top = 60, bot = 250, lvl = top + 8 + (bot - top - 8) * s.v / 50;
      A.liquid(g, 'M' + (bx - 7) + ' ' + lvl + 'h14V' + bot + 'h-14z', 'url(#an-acid)', 1, bx, lvl, 6);
      S('path', { d: 'M' + (bx - 7) + ' ' + lvl + 'q7 5 14 0', fill: 'none', stroke: '#d9776a', 'stroke-width': 1.5 }, g);
      S('rect', { x: bx - 9, y: top, width: 18, height: bot - top, rx: 4, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: bx - 5, y: top + 6, width: 3, height: bot - top - 12, rx: 1.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
      for (var m = 0; m <= 50; m += 5) { var my = top + 8 + (bot - top - 8) * m / 50; S('line', { x1: bx + 3, x2: bx + (m % 10 ? 7 : 9), y1: my, y2: my, stroke: '#2f3b4a', 'stroke-width': 1 }, g); }
      S('rect', { x: bx - 3, y: bot, width: 6, height: 26, fill: 'url(#ll-glass)', stroke: '#9cbfdc' }, g);
      S('rect', { x: bx - 12, y: bot + 6, width: 24, height: 6, rx: 3, fill: '#B91C1C' }, g);
      S('circle', { cx: bx - 13, cy: bot + 9, r: 5, fill: '#B91C1C', stroke: '#7f1d1d' }, g);
      var dr = 2 + 0.5 * Math.sin(clk * 2.4);
      S('ellipse', { cx: bx, cy: bot + 27 + dr * 0.6, rx: dr, ry: dr * 1.25, fill: '#fde2dd', stroke: '#d9776a', 'stroke-width': 0.8 }, g);
      A.pill(g, bx + 70, 90, '0.50 mol/dm³ HCl', '#B91C1C');
      // ---- flask: indicator colour, fizzing carbonate, tablet powder settling at the bottom
      S('ellipse', { cx: bx, cy: 322, rx: 74, ry: 44, fill: 'url(#an-glow)', opacity: 0.6 }, g);
      var fizz = R.fizz && before && s.v > 0;
      A.flask(g, { x: bx, top: 272, bot: 358, w: 62, neck: 13, neckH: 28, level: 316, col: col, op: 0.85, inside: function () {
        S('path', { d: 'M' + (bx - 34) + ' 322q34 ' + (6 + 2 * Math.sin(clk * 2)) + ' 68 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.4, 'stroke-opacity': 0.5 }, g);
        if (fizz) A.bubbles(g, { x0: bx - 40, x1: bx + 40, y0: 350, y1: 318, n: 12, t: clk || s.v, seed: 7 });
        if (before) {
          var pw = 26 * (1 - s.v / endpoint(p.rem)) + 2, rp = LLLab.rng(5);
          S('ellipse', { cx: bx, cy: 351, rx: pw, ry: 3.4, fill: '#fff', stroke: '#d4d4d8' }, g);
          for (i = 0; i < Math.round(pw / 2); i++) S('circle', { cx: bx - pw + rp() * 2 * pw, cy: 346 - rp() * 6 + Math.sin(clk * 1.5 + i) * 1.2, r: 1 + rp(), fill: '#fff', 'fill-opacity': 0.85 }, g);
        }
      } });
      if (fizz) for (i = 0; i < 4; i++) { // carbon dioxide leaving the neck
        var u = (clk * 0.45 + i / 4) % 1;
        S('circle', { cx: bx + Math.sin(u * 7 + i) * 6, cy: 270 - u * 46, r: 3 + u * 5, fill: dark ? '#cbd5e1' : '#94a3b8', 'fill-opacity': 0.35 * (1 - u) }, g);
      }
      // ---- crushed tablet on the bench: mortar and blister pack with the price
      S('path', { d: 'M342 340q0 18 28 18q28 0 28 -18z', fill: 'url(#an-mortar)', stroke: '#94a3b8' }, g);
      S('ellipse', { cx: 370, cy: 340, rx: 28, ry: 5, fill: dark ? '#e2e8f0' : '#f8fafc', stroke: '#94a3b8' }, g);
      S('ellipse', { cx: 370, cy: 341, rx: 18, ry: 2.5, fill: '#e5e7eb' }, g);
      S('rect', { x: 330, y: 298, width: 78, height: 28, rx: 5, fill: 'url(#an-foil)', stroke: '#94a3b8', transform: 'rotate(-6 369 312)' }, g);
      for (i = 0; i < 4; i++) S('ellipse', { cx: 342 + i * 18, cy: 312 - (i - 1.5) * 1.9, rx: 6.5, ry: 6, fill: '#fff', stroke: '#cbd5e1', opacity: i === 0 ? 0.35 : 1 }, g);
      S('rect', { x: 316, y: 268, width: 104, height: 20, rx: 10, fill: '#A16207' }, g);
      txt(g, 368, 282, '$' + R.price.toFixed(2) + ' per tablet', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800' });
      // ---- instruments
      function meter(x, y, w, h, text, label, size) {
        S('rect', { x: x, y: y, width: w, height: h, rx: 14, fill: 'url(#an-case)', filter: 'url(#ll-shadow)' }, g);
        S('rect', { x: x + 4, y: y + 3, width: w - 8, height: 5, rx: 2.5, fill: '#fff', 'fill-opacity': 0.12 }, g);
        S('rect', { x: x + 10, y: y + 10, width: w - 20, height: h - 38, rx: 8, fill: '#0f1a12' }, g);
        S('rect', { x: x + 12, y: y + 12, width: w - 24, height: (h - 38) / 2.6, rx: 7, fill: '#fff', 'fill-opacity': 0.05 }, g);
        txt(g, x + w / 2, y + 10 + (h - 38) / 2 + 8, text, { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:' + size + 'px' });
        txt(g, x + w / 2, y + h - 10, label, { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:11.5px;font-weight:700' });
      }
      S('path', { d: 'M440 170C396 172 300 220 262 292', fill: 'none', stroke: '#2f3b4a', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      meter(440, 120, 160, 86, 'pH ' + ph.toFixed(1), 'pH probe', 22);
      S('rect', { x: 440, y: 222, width: 160, height: 18, rx: 9, fill: col, stroke: 'rgba(0,0,0,.2)' }, g);
      S('rect', { x: 446, y: 224, width: 148, height: 5, rx: 2.5, fill: '#fff', 'fill-opacity': 0.35 }, g);
      A.pill(g, 520, 262, 'indicator: ' + colourName(ph), '#475569');
      meter(440, 290, 160, 64, s.v.toFixed(1) + ' cm³', 'acid added', 18);
      A.tag(g, bx - 30, 330, 140, 300, 'crushed tablet + water + indicator', '#7E22CE');
    },

    particles: {
      focus: { x: 250, y: 330, r: 22 },
      title: 'Neutralisation in the flask',
      legend: [{ color: '#d7263d', label: 'H⁺ from the acid' }, { color: '#1b98e0', label: 'Base from the tablet' }, { color: '#9bc53d', label: 'Water and salt made' }],
      init: function (p, w, h, r) { return { r: r, pts: [], tt: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var base = REM[p.rem].mol, acid = C * s.v / 1000, nB = Math.round(Math.max(0, 1 - acid / base) * 18), nH = Math.round(Math.max(0, acid - base) / base * 18), nW = Math.round(Math.min(acid, base) / base * 18);
        var r = window.LLLab.rng(7), dark = isDark();
        P.tt += dt; var t = P.tt;
        var ph = pH(p.rem, s.v);
        g.save(); g.globalAlpha = dark ? 0.2 : 0.14; g.fillStyle = uiColour(ph); g.fillRect(0, 0, w, h); g.restore();
        // base particles sit low (from the crushed tablet); products drift in the middle; spare H+ spread everywhere
        function dots(n, col, rad, y0, y1, glow, sign) {
          for (var i = 0; i < n; i++) {
            var x = 26 + r() * (w - 52) + Math.sin(t * 0.9 + i * 1.7) * 7, y = y0 + r() * (y1 - y0) + Math.cos(t * 1.2 + i) * 6;
            ball(g, x, y, rad, col, glow);
            if (sign) { g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText(sign, x, y + 3); }
          }
        }
        dots(nW, '#9bc53d', 5.5, 30, h - 40, 0);
        dots(nB, '#1b98e0', 8.5, h * 0.45, h - 20, 0);
        dots(Math.min(nH, 30), '#d7263d', 6, 20, h - 20, 8, '+');
        if (REM[p.rem].fizz && acid < base && s.v > 0) for (var i = 0; i < 7; i++) { // carbonates fizz: CO2 bubbles rise
          var u = (t * 0.25 + i / 7) % 1, bx = 40 + i * 45 + Math.sin(t * 2 + i) * 5, by = h - 20 - u * (h - 30);
          g.strokeStyle = dark ? 'rgba(220,235,255,' + (0.7 * (1 - u)) + ')' : 'rgba(80,120,170,' + (0.6 * (1 - u)) + ')'; g.lineWidth = 1.5;
          g.beginPath(); g.arc(bx, by, 5 + u * 6, 0, 6.283); g.stroke();
        }
        g.textAlign = 'left';
        return acid < base ? 'The tablet\'s base is still in excess: each H⁺ ion added reacts straight away, so the pH stays above 7.' : 'All the base has reacted. Extra H⁺ ions now build up, so the pH drops quickly.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
