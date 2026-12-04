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
      var x = q(p), a = accel(x.n, x.M, x.comp), pos = Math.min(1, 0.5 * a * s.t * s.t), L = 40, Rr = 520, sc = (Rr - 120 - L) / 1;
      var tilt = x.comp ? -2 : 0;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      if (tilt) S('text', { x: L, y: 272, class: 'label' }, g).textContent = 'runway tilted slightly to cancel friction';
      S('rect', { x: L, y: 240, width: Rr - L, height: 10, fill: '#b08f52' }, g);
      [X1, X2].forEach(function (xx, i) { var gx = L + 60 + xx * sc; S('path', { d: 'M' + (gx - 4) + ' 236V180H' + (gx + 4) + 'V236', fill: 'none', stroke: 'var(--lab-ink)', 'stroke-width': 3 }, g); S('text', { x: gx, y: 172, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'gate ' + (i + 1); });
      var tx = L + 60 + pos * sc;
      S('rect', { x: tx - 60, y: 206, width: 60 + x.M * 8, height: 30, rx: 4, fill: '#1F6FB2' }, g);
      S('rect', { x: tx - 30, y: 190, width: 4, height: 16, fill: 'var(--lab-ink)' }, g);
      S('circle', { cx: tx - 46, cy: 238, r: 6, fill: 'var(--lab-ink)' }, g); S('circle', { cx: tx - 8, cy: 238, r: 6, fill: 'var(--lab-ink)' }, g);
      S('circle', { cx: Rr + 6, cy: 236, r: 10, fill: 'none', stroke: 'var(--lab-muted)', 'stroke-width': 3 }, g);
      var hang = 260 + pos * sc * 0.25;
      S('path', { d: 'M' + tx + ' 221H' + (Rr + 6) + 'M' + (Rr + 16) + ' 236V' + hang, stroke: 'var(--lab-ink)', fill: 'none' }, g);
      for (var i = 0; i < x.n; i++) S('rect', { x: Rr + 6, y: hang + i * 7, width: 20, height: 6, rx: 1, fill: '#9aa3ad', stroke: '#6b7480' }, g);
      S('text', { x: 150, y: 110, class: 'value', 'text-anchor': 'middle', style: 'font-size:26px' }, g).textContent = (x.n * MS * G).toFixed(2) + ' N';
      S('text', { x: 150, y: 134, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'pulling force';
      var r = this.readings(s, p);
      S('text', { x: 400, y: 110, class: 'value', 'text-anchor': 'middle', style: 'font-size:26px' }, g).textContent = r.a == null ? '–' : r.a.toFixed(2) + ' m/s²';
      S('text', { x: 400, y: 134, class: 'label', 'text-anchor': 'middle' }, g).textContent = a <= 0 ? 'friction is too big: no movement' : 'acceleration from the gates';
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
