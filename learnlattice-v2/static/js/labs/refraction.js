/* Lab: Refraction of light through a rectangular block.
 * Snell's law: sin i = n sin r. Refractive index: glass 1.50, acrylic (Perspex) 1.49, water 1.33.
 * Angles read with a protractor to the nearest degree, with up to 1 degree of reading error.
 * The ray leaves the far side parallel to the incoming ray.
 */
(function (root) {
  'use strict';
  var N = { glass: 1.50, acrylic: 1.49, water: 1.33 };
  function refr(i, mat) { return Math.asin(Math.sin(i * Math.PI / 180) / N[mat]) * 180 / Math.PI; }
  var MODEL = { N: N, refr: refr };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var D = Math.PI / 180;

  root.LLLab.register('refraction', {
    title: 'Refraction through a block',
    mode: 'steps',
    controls: [
      { id: 'i', label: 'Angle of incidence', type: 'range', min: 0, max: 80, step: 10, value: 30, unit: '°' },
      { id: 'mat', label: 'Block', type: 'select', value: 'glass', options: [{ v: 'glass', label: 'Glass' }, { v: 'acrylic', label: 'Acrylic (Perspex)' }, { v: 'water', label: 'Water in a clear box' }] }
    ],
    init: function (p, r) { return { r: r, err: Math.round(r() * 2 - 1) }; },
    act: function (s) { return s; },
    readings: function (s, p) {
      var i = +p.i, rr = refr(i, p.mat), meas = i === 0 ? 0 : Math.max(0, Math.round(rr) + s.err);
      return { mat: p.mat, i: i, r: meas, e: i, sinr: Math.round(Math.sin(i * D) / N[p.mat] * 1000) / 1000 };
    },
    readoutText: function (r) { return 'Angle of incidence: ' + r.i + '°  ·  Angle of refraction (protractor): ' + r.r + '°  ·  Ray leaves at ' + r.e + '°'; },
    columns: [{ key: 'mat', label: 'Block' }, { key: 'i', label: 'Incidence (°)', dp: 0 }, { key: 'r', label: 'Refraction (°)', dp: 0 }, { key: 'e', label: 'Leaving (°)', dp: 0 }],
    graph: { x: 'i', y: 'r', xLabel: 'Angle of incidence (°)', yLabel: 'Angle of refraction (°)', groupBySeries: true, xMax: function () { return 80; }, yMax: function () { return 60; },
      series: function (p) { return { glass: 'glass', acrylic: 'acrylic', water: 'water' }[p.mat]; } },
    notes: 'Model: Snell\'s law with refractive indices glass 1.50, acrylic 1.49 and water 1.33. Each new block placement has its own small protractor error (up to 1°); press Reset to place it again. Extension: plot sin i against sin r; the gradient is the refractive index.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var i = +p.i, rr = refr(i, p.mat), bx = 160, by = 130, bw = 300, bh = 150, ex = bx + 110, L = 150;
      S('rect', { x: bx, y: by, width: bw, height: bh, fill: p.mat === 'water' ? '#cfe4f5' : '#dfeff2', 'fill-opacity': 0.8, stroke: '#7aa6c9', 'stroke-width': 2 }, g);
      S('line', { x1: ex, x2: ex, y1: by - 110, y2: by + 60, stroke: 'var(--lab-muted)', 'stroke-dasharray': '6 5' }, g);
      var ix = ex - L * Math.sin(i * D), iy = by - L * Math.cos(i * D);
      S('line', { x1: ix, y1: iy, x2: ex, y2: by, stroke: '#d33', 'stroke-width': 3 }, g);
      var ox = ex + bh * Math.tan(rr * D), oy = by + bh;
      S('line', { x1: ex, y1: by, x2: ox, y2: oy, stroke: '#d33', 'stroke-width': 3 }, g);
      S('line', { x1: ox, x2: ox, y1: oy - 60, y2: oy + 80, stroke: 'var(--lab-muted)', 'stroke-dasharray': '6 5' }, g);
      S('line', { x1: ox, y1: oy, x2: ox + 100 * Math.sin(i * D), y2: oy + 100 * Math.cos(i * D), stroke: '#d33', 'stroke-width': 3 }, g);
      S('line', { x1: ex, y1: by, x2: ex + 140 * Math.sin(i * D), y2: by + 140 * Math.cos(i * D), stroke: '#d33', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0.6 }, g);
      if (i > 0) {
        S('path', { d: 'M' + ex + ' ' + (by - 50) + 'A50 50 0 0 0 ' + (ex - 50 * Math.sin(i * D)) + ' ' + (by - 50 * Math.cos(i * D)), fill: 'none', stroke: '#1F6FB2', 'stroke-width': 2 }, g);
        S('path', { d: 'M' + ex + ' ' + (by + 50) + 'A50 50 0 0 0 ' + (ex + 50 * Math.sin(rr * D)) + ' ' + (by + 50 * Math.cos(rr * D)), fill: 'none', stroke: '#2e8b57', 'stroke-width': 2 }, g);
      }
      S('text', { x: ex - 30, y: by - 60, class: 'value', 'text-anchor': 'end', style: 'fill:#1F6FB2' }, g).textContent = 'i = ' + i + '°';
      S('text', { x: ex + 20, y: by + 80, class: 'value', style: 'fill:#2e8b57' }, g).textContent = 'r = ' + this.readings(s, p).r + '°';
      S('text', { x: bx + bw - 8, y: by + 20, class: 'label', 'text-anchor': 'end' }, g).textContent = p.mat + ' block';
      S('text', { x: ex + 4, y: by - 98, class: 'label' }, g).textContent = 'normal';
      S('text', { x: 40, y: 380, class: 'label' }, g).textContent = 'Faint dashed line: where the ray would go with no block';
    },

    particles: {
      title: 'Wave view',
      legend: [{ color: '#d33', label: 'Wavefronts of light' }],
      init: function () { return { ph: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var i = +p.i * D, rr = refr(+p.i, p.mat) * D, n = N[p.mat], top = h / 2;
        P.ph = (P.ph + dt * 40) % 30;
        g.fillStyle = 'rgba(207,228,245,.7)'; g.fillRect(0, top, w, h - top);
        g.strokeStyle = '#d33'; g.lineWidth = 2;
        for (var k = -12; k < 14; k++) {
          var d = k * 30 + P.ph;
          // wavefronts are perpendicular to the ray; in the block they are closer together (slower)
          var ux = Math.sin(i), uy = Math.cos(i), cx = w / 2 + ux * (d - 200), cy = top + uy * (d - 200);
          if (cy < top) { g.beginPath(); g.moveTo(cx - uy * 120, cy + ux * 120); g.lineTo(cx + uy * 120, cy - ux * 120); g.stroke(); }
          var d2 = (k * 30 + P.ph) / n, vx = Math.sin(rr), vy = Math.cos(rr), qx = w / 2 + vx * d2, qy = top + vy * d2;
          if (d2 > 0 && qy < h) { g.beginPath(); g.moveTo(qx - vy * 120, qy + vx * 120); g.lineTo(qx + vy * 120, qy - vx * 120); g.stroke(); }
        }
        g.fillStyle = '#556'; g.font = '12px sans-serif'; g.fillText('air', 8, 16); g.fillText(p.mat, 8, top + 16);
        return 'Light slows down in the ' + p.mat + ' (about ' + n.toFixed(2) + ' times slower than in air), so the wavefronts bunch up and the ray bends towards the normal.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
