/* Lab: How does temperature affect respiration in yeast?
 * Yeast in sugar solution in a water bath; carbon dioxide bubbles counted for 1 minute through a delivery tube.
 * Rate (illustrative): 12 x 2^((T - 20) / 10) x 1 / (1 + e^((T - 45) / 3)) x sugar factor bubbles per minute.
 * Sugar factor: glucose 1.0, sucrose 0.9, no sugar 0.05. Bubbles arrive at random (Poisson), so repeats differ.
 */
(function (root) {
  'use strict';
  var SUGAR = { glucose: 1.0, sucrose: 0.9, none: 0.05 };
  function rate(T, sugar) { return 12 * Math.pow(2, (T - 20) / 10) / (1 + Math.exp((T - 45) / 3)) * SUGAR[sugar]; }
  var MODEL = { rate: rate, SUGAR: SUGAR };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('yeast', {
    title: 'Yeast respiration',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'T', label: 'Water bath temperature', type: 'range', min: 10, max: 60, step: 5, value: 30, unit: '°C' },
      { id: 'sugar', label: 'Food for the yeast', type: 'select', value: 'glucose', options: [{ v: 'glucose', label: 'Glucose' }, { v: 'sucrose', label: 'Sucrose (table sugar)' }, { v: 'none', label: 'No sugar' }] }
    ],
    init: function (p, r) { return { t: 0, n: 0, next: 0, r: r, bubbles: [] }; },
    step: function (s, dt, p) {
      var lam = rate(+p.T, p.sugar) / 60, n = s.n, next = s.next, t = s.t + dt, b = s.bubbles;
      if (!next) next = -Math.log(Math.max(1e-9, s.r())) / Math.max(lam, 1e-6);
      while (next <= t && lam > 0) { n += 1; b = b.concat([t]).slice(-12); next += -Math.log(Math.max(1e-9, s.r())) / lam; }
      return { t: t, n: n, next: next, r: s.r, bubbles: b };
    },
    readings: function (s, p) { return { T: +p.T, sugar: p.sugar, time: Math.round(s.t), count: s.n }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s of 60  ·  Bubbles counted: ' + r.count; },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'sugar', label: 'Sugar' }, { key: 'count', label: 'Bubbles per minute', dp: 0 }],
    graph: { x: 'T', y: 'count', xLabel: 'Temperature (°C)', yLabel: 'Bubbles of CO₂ per minute', groupBySeries: true, xMin: 10, xMax: function () { return 60; }, yMax: function () { return 60; },
      series: function (p) { return p.sugar === 'none' ? 'no sugar' : p.sugar; } },
    notes: 'Illustrative model. Yeast respires faster as it warms, until its enzymes denature (from about 45 °C here). Leave the yeast mixture in the water bath for 5 minutes before you start counting. Repeat each temperature: bubbles come at random moments.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var T = +p.T;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: 60, y: 190, width: 230, height: 160, rx: 8, fill: T >= 45 ? '#f6c9b5' : T <= 20 ? '#d6e9f7' : '#e8eef2', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('path', { d: 'M140 150v170q0 12 12 12h36q12 0 12-12v-170', class: 'glass' }, g);
      S('rect', { x: 142, y: 230, width: 56, height: 100, fill: '#efe4c4', 'fill-opacity': 0.9 }, g);
      S('rect', { x: 150, y: 140, width: 40, height: 18, rx: 3, fill: '#8b5a2b' }, g);
      S('path', { d: 'M178 140V110H400V250', fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 5 }, g);
      S('path', { d: 'M360 200v120q0 12 12 12h56q12 0 12-12v-120', class: 'glass' }, g);
      S('rect', { x: 362, y: 220, width: 76, height: 110, fill: '#cfe3f5', 'fill-opacity': 0.7 }, g);
      s.bubbles.forEach(function (bt) { var age = s.t - bt; if (age > 1.2) return; S('circle', { cx: 400, cy: 250 - age * 30, r: 4, fill: '#fff', stroke: 'var(--lab-glass)' }, g); });
      S('text', { x: 175, y: 370 - 4, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'water bath ' + T + ' °C';
      S('text', { x: 540, y: 150, class: 'value', 'text-anchor': 'middle', style: 'font-size:38px' }, g).textContent = s.n;
      S('text', { x: 540, y: 176, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'bubbles counted';
      S('text', { x: 540, y: 210, class: 'value', 'text-anchor': 'middle' }, g).textContent = Math.max(0, 60 - Math.floor(s.t)) + ' s left';
    },

    particles: {
      title: 'Inside the yeast cell',
      legend: [{ color: '#f2c230', label: 'Glucose' }, { color: '#555', label: 'Carbon dioxide' }, { color: '#9b59b6', label: 'Ethanol' }],
      init: function (p, w, h, r) { return { r: r, acc: 0, fx: [] }; },
      frame: function (P, s, p, dt, w, h, g) {
        var cx = w / 2, cy = h / 2, rt = rate(+p.T, p.sugar), r = P.r, hot = +p.T >= 50;
        g.fillStyle = hot ? 'rgba(200,120,90,.25)' : 'rgba(230,210,160,.5)'; g.beginPath(); g.ellipse(cx, cy, 130, 95, 0, 0, 6.283); g.fill();
        g.strokeStyle = '#b8a46a'; g.lineWidth = 3; g.stroke();
        P.acc += dt * rt / 4;
        while (P.acc > 1) { P.acc -= 1; P.fx.push({ x: cx + (r() - 0.5) * 120, y: cy + (r() - 0.5) * 80, life: 1.4 }); }
        P.fx = P.fx.filter(function (f) {
          f.life -= dt; var k = 1 - f.life / 1.4;
          if (k < 0.4) { g.fillStyle = '#f2c230'; g.beginPath(); g.arc(f.x, f.y, 7, 0, 6.283); g.fill(); }
          else { g.fillStyle = '#555'; g.beginPath(); g.arc(f.x - 30 * k, f.y - 70 * (k - 0.4), 5, 0, 6.283); g.fill(); g.fillStyle = '#9b59b6'; g.beginPath(); g.arc(f.x + 30 * k, f.y, 5, 0, 6.283); g.fill(); }
          return f.life > 0;
        });
        return hot ? 'Too hot: the yeast\'s enzymes have denatured, so respiration almost stops.' : 'glucose → ethanol + carbon dioxide (anaerobic respiration), releasing energy for the yeast. The CO₂ makes the bubbles.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
