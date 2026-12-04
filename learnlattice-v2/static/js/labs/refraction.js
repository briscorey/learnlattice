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
      var A = LLLab.art, i = +p.i, rr = refr(i, p.mat), bx = 160, by = 130, bw = 300, bh = 150, ex = bx + 110, L = 150;
      // white paper on the bench
      S('rect', { x: 40, y: 14, width: 560, height: 372, rx: 6, fill: '#fffdf7', stroke: '#e7e0cc', filter: 'url(#ll-shadow)' }, g);
      // glass or water block
      S('rect', { x: bx, y: by, width: bw, height: bh, rx: 6, fill: p.mat === 'water' ? '#bfe0f7' : '#d6eef2', 'fill-opacity': 0.85 }, g);
      S('rect', { x: bx, y: by, width: bw, height: bh, rx: 6, fill: 'url(#ll-glass)', stroke: '#7aa6c9', 'stroke-width': 2.5 }, g);
      S('rect', { x: bx + 8, y: by + 6, width: bw - 16, height: 5, rx: 2.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
      S('line', { x1: ex, x2: ex, y1: by - 110, y2: by + 60, stroke: '#64748b', 'stroke-dasharray': '6 5' }, g);
      var ix = ex - L * Math.sin(i * D), iy = by - L * Math.cos(i * D), ox = ex + bh * Math.tan(rr * D), oy = by + bh;
      // ray box
      S('rect', { x: ix - 22, y: iy - 14, width: 44, height: 28, rx: 6, fill: '#1e293b', transform: 'rotate(' + (90 - i) + ' ' + ix + ' ' + iy + ')' }, g);
      var ray = function (x1, y1, x2, y2) { S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#ef4444', 'stroke-width': 6, 'stroke-opacity': 0.35, filter: 'url(#ll-glow)' }, g); S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#dc2626', 'stroke-width': 2.5 }, g); };
      ray(ix, iy, ex, by); ray(ex, by, ox, oy); ray(ox, oy, ox + 100 * Math.sin(i * D), oy + 100 * Math.cos(i * D));
      S('line', { x1: ox, x2: ox, y1: oy - 60, y2: oy + 80, stroke: '#64748b', 'stroke-dasharray': '6 5' }, g);
      S('line', { x1: ex, y1: by, x2: ex + 140 * Math.sin(i * D), y2: by + 140 * Math.cos(i * D), stroke: '#dc2626', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0.6 }, g);
      if (i > 0) {
        S('path', { d: 'M' + ex + ' ' + (by - 50) + 'A50 50 0 0 0 ' + (ex - 50 * Math.sin(i * D)) + ' ' + (by - 50 * Math.cos(i * D)), fill: 'none', stroke: '#1F6FB2', 'stroke-width': 3 }, g);
        S('path', { d: 'M' + ex + ' ' + (by + 50) + 'A50 50 0 0 0 ' + (ex + 50 * Math.sin(rr * D)) + ' ' + (by + 50 * Math.cos(rr * D)), fill: 'none', stroke: '#15803D', 'stroke-width': 3 }, g);
      }
      A.pill(g, ex - 70, by - 60, 'i = ' + i + '°', '#1F6FB2');
      A.pill(g, ex + 60, by + 84, 'r = ' + this.readings(s, p).r + '°', '#15803D');
      A.pill(g, bx + bw - 50, by + 30, p.mat + ' block', '#0E7490');
      S('text', { x: ex + 6, y: by - 98, style: 'font-size:12px;font-weight:700;fill:#64748b' }, g).textContent = 'normal';
      S('text', { x: 54, y: 376, style: 'font-size:12px;fill:#64748b' }, g).textContent = 'Faint dashed line: where the ray would go with no block';
    },

    particles: {
      focus: { x: 270, y: 130, r: 22 },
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
