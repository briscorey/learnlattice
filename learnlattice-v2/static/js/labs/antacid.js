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

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, ph = pH(p.rem, s.v), col = uiColour(ph), R = REM[p.rem], before = s.v < endpoint(p.rem);
      A.bench(g);
      A.stand(g, { x: 150, top: 40, arms: [{ y: 120, to: 250, jaw: true }] });
      // burette 0-50 cm3
      var bx = 250, top = 60, bot = 250, lvl = top + 8 + (bot - top - 8) * s.v / 50;
      A.liquid(g, 'M' + (bx - 7) + ' ' + lvl + 'h14V' + bot + 'h-14z', '#fbe9e7', 0.8, bx, lvl, 6);
      S('rect', { x: bx - 9, y: top, width: 18, height: bot - top, rx: 4, fill: 'url(#ll-glass)', class: 'glass' }, g);
      for (var m = 0; m <= 50; m += 5) { var my = top + 8 + (bot - top - 8) * m / 50; S('line', { x1: bx + 3, x2: bx + (m % 10 ? 7 : 9), y1: my, y2: my, stroke: '#2f3b4a', 'stroke-width': 1 }, g); }
      S('rect', { x: bx - 3, y: bot, width: 6, height: 26, fill: 'url(#ll-glass)', stroke: '#9cbfdc' }, g);
      S('rect', { x: bx - 12, y: bot + 6, width: 24, height: 6, rx: 3, fill: '#2f3b4a' }, g);
      A.pill(g, bx + 70, 90, '0.50 mol/dm³ HCl', '#B91C1C');
      A.flask(g, { x: bx, top: 272, bot: 358, w: 62, neck: 13, neckH: 28, level: 316, col: col, op: 0.85, inside: function () {
        if (R.fizz && before && s.v > 0) A.bubbles(g, { x0: bx - 40, x1: bx + 40, y0: 350, y1: 318, n: 10, t: s.v, seed: 7 });
        if (before) S('ellipse', { cx: bx, cy: 352, rx: 26 * (1 - s.v / endpoint(p.rem)) + 2, ry: 3, fill: '#fff', stroke: '#ddd' }, g);
      } });
      A.meter(g, { x: 440, y: 120, w: 160, text: 'pH ' + ph.toFixed(1), label: 'pH probe', col: '#1d2735' });
      S('rect', { x: 440, y: 222, width: 160, height: 18, rx: 9, fill: col, stroke: 'rgba(0,0,0,.2)' }, g);
      A.pill(g, 520, 262, 'indicator: ' + colourName(ph), '#475569');
      A.meter(g, { x: 440, y: 290, w: 160, h: 64, text: s.v.toFixed(1) + ' cm³', label: 'acid added', size: 18 });
      A.tag(g, bx - 30, 330, 140, 300, 'crushed tablet + water + indicator', '#7E22CE');
    },

    particles: {
      focus: { x: 250, y: 330, r: 22 },
      title: 'Neutralisation in the flask',
      legend: [{ color: '#d7263d', label: 'H⁺ from the acid' }, { color: '#1b98e0', label: 'Base from the tablet' }, { color: '#9bc53d', label: 'Water and salt made' }],
      init: function (p, w, h, r) { return { r: r, pts: [] }; },
      frame: function (P, s, p, dt, w, h, g) {
        var base = REM[p.rem].mol, acid = C * s.v / 1000, nB = Math.round(Math.max(0, 1 - acid / base) * 18), nH = Math.round(Math.max(0, acid - base) / base * 18), nW = Math.round(Math.min(acid, base) / base * 18);
        var r = window.LLLab.rng(7), t = performance.now() / 1000;
        function dots(n, col, rad) { for (var i = 0; i < n; i++) { var x = 30 + r() * (w - 60) + Math.sin(t + i) * 6, y = 30 + r() * (h - 60) + Math.cos(t * 1.3 + i) * 6; g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); } }
        dots(nW, '#9bc53d', 5); dots(nB, '#1b98e0', 8); dots(Math.min(nH, 30), '#d7263d', 6);
        return acid < base ? 'The tablet\'s base is still in excess: each H⁺ ion added reacts straight away, so the pH stays above 7.' : 'All the base has reacted. Extra H⁺ ions now build up, so the pH drops quickly.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
