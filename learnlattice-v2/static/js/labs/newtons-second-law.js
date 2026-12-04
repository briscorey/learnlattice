/* Lab: Force, mass and acceleration (Newton's second law).
 * A trolley on a runway is pulled by slotted masses (20 g each, 0.196 N, g = 9.8 N/kg) hanging over a pulley.
 * The hanging mass accelerates too: a = (n m g - friction) / (M + n m).
 * Friction 0.15 N unless the runway is tilted to compensate. Two light gates, 0.6 m apart, time a 10.0 cm card
 * to 0.001 s; a = (v2^2 - v1^2) / (2 x 0.60).
 */
(function (root) {
  'use strict';
  var G = 9.8, MS = 0.020, FR = 0.15, CARD = 0.10, X1 = 0.20, X2 = 0.80;
  function accel(n, M, comp) { var Fp = n * MS * G - (comp ? 0 : FR); return Math.max(0, Fp / (M + n * MS)); }
  function gates(a) {
    if (a <= 0) return null;
    var t = function (x) { return Math.sqrt(2 * x / a); };
    var d1 = t(X1 + CARD) - t(X1), d2 = t(X2 + CARD) - t(X2);
    var r3 = function (v) { return Math.round(v * 1000) / 1000; };
    d1 = r3(d1); d2 = r3(d2);
    var v1 = CARD / d1, v2 = CARD / d2;
    return { d1: d1, d2: d2, v1: v1, v2: v2, a: (v2 * v2 - v1 * v1) / (2 * (X2 - X1)) };
  }
  var MODEL = { accel: accel, gates: gates, MS: MS, G: G };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  function q(p) { return { n: +p.n, M: +p.M, comp: p.comp === 'yes' }; }

  root.LLLab.register('newtons-second-law', {
    title: 'Force, mass and acceleration',
    mode: 'timed', maxTime: 12, recordOnDone: true,
    controls: [
      { id: 'n', label: 'Hanging masses (20 g each)', type: 'range', min: 1, max: 6, step: 1, value: 2, unit: '' },
      { id: 'M', label: 'Trolley mass', type: 'select', value: '0.5', options: [{ v: '0.5', label: '0.50 kg' }, { v: '1', label: '1.00 kg' }, { v: '1.5', label: '1.50 kg' }] },
      { id: 'comp', label: 'Runway tilted to cancel friction?', type: 'select', value: 'yes', options: [{ v: 'yes', label: 'Yes' }, { v: 'no', label: 'No (flat)' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    done: function (s, p) { var x = q(p), a = accel(x.n, x.M, x.comp); return a <= 0 ? s.t > 1 : 0.5 * a * s.t * s.t >= 1; },
    readings: function (s, p) {
      var x = q(p), a = accel(x.n, x.M, x.comp), pos = 0.5 * a * s.t * s.t, gt = gates(a), past = pos >= X2 + CARD;
      return { F: r2(x.n * MS * G), M: x.M, comp: x.comp ? 'yes' : 'no', d1: gt && pos >= X1 + CARD ? gt.d1 : null, d2: gt && past ? gt.d2 : null, a: gt && past ? r2(gt.a) : (a <= 0 && s.t > 1 ? 0 : null) };
    },
    readoutText: function (r) { return 'Pulling force: ' + r.F.toFixed(2) + ' N  ·  Gate 1: ' + (r.d1 == null ? '–' : r.d1.toFixed(3) + ' s') + '  ·  Gate 2: ' + (r.d2 == null ? '–' : r.d2.toFixed(3) + ' s') + (r.a != null ? '  ·  Acceleration: ' + r.a.toFixed(2) + ' m/s²' : ''); },
    columns: [{ key: 'F', label: 'Force (N)', dp: 2 }, { key: 'M', label: 'Trolley (kg)', dp: 2 }, { key: 'comp', label: 'Friction cancelled' }, { key: 'd1', label: 'Gate 1 (s)', dp: 3 }, { key: 'd2', label: 'Gate 2 (s)', dp: 3 }, { key: 'a', label: 'Acceleration (m/s²)', dp: 2 }],
    graph: { x: 'F', y: 'a', xLabel: 'Pulling force (N)', yLabel: 'Acceleration (m/s²)', groupBySeries: true, xMax: function () { return 1.2; }, yMax: function () { return 2; },
      series: function (p) { return (+p.M).toFixed(2) + ' kg trolley' + (p.comp === 'yes' ? '' : ', flat runway'); } },
    notes: 'Model: the falling masses are part of what accelerates, so the line curves slightly as you add them; to keep the total mass the same, real experiments move masses from the trolley to the hanger. Light gates time a 10.0 cm card to 0.001 s, 0.60 m apart.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, x = q(p), a = accel(x.n, x.M, x.comp), pos = Math.min(1, 0.5 * a * s.t * s.t), L = 40, Rr = 520, sc = (Rr - 120 - L) / 1, i;
      A.bench(g);
      S('rect', { x: L, y: 240, width: Rr - L, height: 12, rx: 3, fill: '#c9a36a', stroke: '#8a6a3a', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: L, y: 252, width: 10, height: 108, fill: '#8a6a3a' }, g); S('rect', { x: Rr - 14, y: 252, width: 10, height: 108, fill: '#8a6a3a' }, g);
      if (x.comp) S('rect', { x: L - 4, y: 352, width: 20, height: 8, fill: '#475569' }, g);
      [X1, X2].forEach(function (xx, k) {
        var gx = L + 60 + xx * sc;
        S('rect', { x: gx - 16, y: 172, width: 6, height: 68, rx: 2, fill: '#334155' }, g); S('rect', { x: gx + 10, y: 172, width: 6, height: 68, rx: 2, fill: '#334155' }, g);
        S('rect', { x: gx - 16, y: 166, width: 32, height: 8, rx: 3, fill: '#334155' }, g);
        S('line', { x1: gx - 10, x2: gx + 10, y1: 196, y2: 196, stroke: '#ef4444', 'stroke-width': 2, filter: 'url(#ll-glow)' }, g);
        A.pill(g, gx, 152, 'gate ' + (k + 1), '#334155');
      });
      var tx = L + 60 + pos * sc, tw = 60 + x.M * 8;
      S('rect', { x: tx - 60, y: 204, width: tw, height: 30, rx: 6, fill: '#1F6FB2', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: tx - 54, y: 208, width: tw - 12, height: 4, rx: 2, fill: '#fff', 'fill-opacity': 0.4 }, g);
      for (i = 0; i < x.M; i++) S('rect', { x: tx - 54 + i * 10, y: 194, width: 8, height: 10, rx: 1, fill: '#d4a017' }, g);
      S('rect', { x: tx - 30, y: 186, width: 4, height: 18, fill: '#334155' }, g);
      [tx - 46, tx - 8 + x.M * 8].forEach(function (wx) { S('circle', { cx: wx, cy: 236, r: 7, fill: '#1e293b' }, g); S('circle', { cx: wx, cy: 236, r: 2.5, fill: '#94a3b8' }, g); });
      // pulley and hanging masses
      S('rect', { x: Rr - 4, y: 226, width: 16, height: 14, fill: '#475569' }, g);
      S('circle', { cx: Rr + 10, cy: 236, r: 11, fill: 'url(#ll-metal)', stroke: '#475569', 'stroke-width': 2 }, g);
      var hang = 262 + pos * sc * 0.25;
      S('path', { d: 'M' + (tx - 60 + tw) + ' 225H' + (Rr + 10) + 'M' + (Rr + 21) + ' 236V' + hang, stroke: '#334155', 'stroke-width': 1.5, fill: 'none' }, g);
      for (i = 0; i < x.n; i++) S('rect', { x: Rr + 10, y: hang + i * 8, width: 22, height: 7, rx: 1.5, fill: '#d4a017', stroke: '#8a6a0a' }, g);
      if (x.comp) A.pill(g, 200, 290, 'runway tilted slightly to cancel friction', '#475569');
      A.pill(g, 150, 90, 'pulling force ' + (x.n * MS * G).toFixed(2) + ' N', '#C2410C');
      if (a <= 0) A.pill(g, 400, 90, 'friction is too big: no movement', '#B91C1C');
    },

    particles: {
      title: 'Force view',
      legend: [{ color: '#c0392b', label: 'Pull from the masses' }, { color: '#7a7a7a', label: 'Friction' }, { color: '#2e8b57', label: 'Resultant force' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var x = q(p), pull = x.n * MS * G, fr = x.comp ? 0 : Math.min(FR, pull), res = pull - fr, k = 180, cy = h / 2;
        g.fillStyle = '#1F6FB2'; g.fillRect(w / 2 - 40 - x.M * 10, cy - 20, 80 + x.M * 20, 40);
        g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(x.M.toFixed(2) + ' kg', w / 2, cy + 5);
        function arrow(len, col, y, dir, label) {
          if (len < 1) return; var x0 = w / 2 + dir * (60 + x.M * 10), x1 = x0 + dir * len;
          g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
          g.beginPath(); g.moveTo(x1 + dir * 10, y); g.lineTo(x1, y - 8); g.lineTo(x1, y + 8); g.fill(); g.font = '12px sans-serif'; g.fillText(label, (x0 + x1) / 2, y - 12);
        }
        arrow(pull * k / 2, '#c0392b', cy - 50, 1, pull.toFixed(2) + ' N');
        arrow(fr * k / 2, '#7a7a7a', cy + 50, -1, fr.toFixed(2) + ' N');
        arrow(res * k / 2, '#2e8b57', cy + 100, 1, 'resultant ' + res.toFixed(2) + ' N');
        g.textAlign = 'left';
        return 'Acceleration = resultant force ÷ total mass being accelerated. Double the force: double the acceleration. Double the mass: half the acceleration.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
