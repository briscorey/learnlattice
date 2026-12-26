/* Lab: Reflection from a mirror, crinkled foil and white card, seen from above on a sheet of paper.
 * Law of reflection: angle of reflection = angle of incidence, both measured from the normal.
 * A rough surface is many tiny mirrors at different tilts: a facet tilted by t sends the ray out at i + 2t.
 * Protractor read to the nearest degree, with up to 1 degree of placing error.
 * Light sensor: percentage of the lamp's light that arrives along the reflected direction (typical classroom values).
 */
(function (root) {
  'use strict';
  var SURF = { 'Mirror': { beam: 90, tilt: 0 }, 'Crinkled foil': { beam: 38, tilt: 7 }, 'White card': { beam: 6, tilt: 32 } };
  function facet(i, t) { return i + 2 * t; }
  function reflected(i) { return facet(i, 0); }
  function sensor(surf) { return SURF[surf].beam; }
  // the tilts of the little facets that the ray meets, evenly spread either side of flat
  function tilts(surf, n) { var T = SURF[surf].tilt, o = [], k; if (!T) return [0]; for (k = 0; k < n; k++) o.push(-T + 2 * T * k / (n - 1)); return o; }
  var MODEL = { SURF: SURF, facet: facet, reflected: reflected, sensor: sensor, tilts: tilts };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg, D = Math.PI / 180;
  function grad(d, id, stops, vert) { var gr = S('linearGradient', { id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, d); stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, gr); }); }
  function txt(g, x, y, s, st) { var t = S('text', { x: x, y: y, style: 'font-size:12px;font-weight:700;fill:#64748b;' + (st || '') }, g); t.textContent = s; return t; }

  root.LLLab.register('reflection', {
    title: 'Reflection: mirrors and rough surfaces',
    mode: 'steps',
    controls: [
      { id: 'i', label: 'Angle of incidence', type: 'range', min: 0, max: 80, step: 10, value: 30, unit: '°' },
      { id: 'surf', label: 'Surface', type: 'select', value: 'Mirror', options: [{ v: 'Mirror', label: 'Mirror' }, { v: 'Crinkled foil', label: 'Crinkled foil' }, { v: 'White card', label: 'White card' }] }
    ],
    init: function (p, r) { return { err: Math.round(r() * 2 - 1), lux: Math.round(r() * 4 - 2) }; },
    act: function (s) { return s; },
    readings: function (s, p) {
      var i = +p.i, card = p.surf === 'White card';
      return { surf: p.surf, i: i, r: card ? 'no beam' : i === 0 ? 0 : Math.max(0, i + s.err), lux: sensor(p.surf) + s.lux };
    },
    readoutText: function (r) { return r.surf + '. Angle of incidence: ' + r.i + '°. ' + (typeof r.r === 'number' ? 'Angle of reflection: ' + r.r + '°.' : 'The light scatters in every direction, so there is no beam to measure.') + ' Light sensor: ' + r.lux + '%.'; },
    columns: [{ key: 'surf', label: 'Surface' }, { key: 'i', label: 'Incidence (°)', dp: 0 }, { key: 'r', label: 'Reflection (°)', dp: 0 }, { key: 'lux', label: 'Light sensor (%)', dp: 0 }],
    tiles: ['i', 'r', 'lux'],
    graph: { x: 'i', y: 'r', xLabel: 'Angle of incidence (°)', yLabel: 'Angle of reflection (°)', groupBySeries: true, xMax: function () { return 80; }, yMax: function () { return 80; },
      series: function (p) { return p.surf.toLowerCase(); } },
    notes: 'Model: every tiny part of a surface follows the law of reflection. A mirror is flat, so all the light leaves together. Foil and card are bumpy, so it spreads out. The protractor can be up to 1° out each time, and the sensor values are typical classroom values. Press Reset to set up the mirror again.',
    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, i = +p.i, cx = 300, cy = 320, L = 250, clock = (ctx && ctx.clock) || 0, k, a, big;
      var d = S('defs', null, g), read = this.readings(s, p);
      grad(d, 'rfl-wood', [[0, '#6b4423'], [0.5, '#7c5230'], [1, '#5a3819']], true);
      grad(d, 'rfl-glass', [[0, '#dff3fb'], [0.45, '#8fc3dd'], [1, '#4b7f9b']], true);
      grad(d, 'rfl-foil', [[0, '#f8fafc'], [0.5, '#b6c2cf'], [1, '#8391a1']], true);
      S('rect', { x: 0, y: 0, width: 640, height: 400, rx: 10, fill: 'url(#rfl-wood)' }, g);
      var rw = LLLab.rng(5);
      for (k = 0; k < 14; k++) { var wy = rw() * 400; S('path', { d: 'M0 ' + wy + 'C200 ' + (wy + rw() * 14 - 7) + ' 420 ' + (wy + rw() * 14 - 7) + ' 640 ' + wy, stroke: '#3b2412', 'stroke-opacity': 0.25, fill: 'none', 'stroke-width': 1 + rw() * 2 }, g); }
      S('rect', { x: 20, y: 12, width: 600, height: 376, rx: 6, fill: '#fffdf5', stroke: '#e7e0cc', filter: 'url(#ll-shadow)' }, g);
      // half protractor on the paper, zero at the normal
      S('path', { d: 'M' + (cx - 128) + ' ' + cy + 'A128 128 0 0 1 ' + (cx + 128) + ' ' + cy + 'z', fill: '#e0f2fe', 'fill-opacity': 0.55, stroke: '#7aa6c9' }, g);
      for (k = -9; k <= 9; k++) {
        a = k * 10 * D; big = k % 3 === 0;
        S('line', { x1: cx + Math.sin(a) * (big ? 112 : 118), y1: cy - Math.cos(a) * (big ? 112 : 118), x2: cx + Math.sin(a) * 128, y2: cy - Math.cos(a) * 128, stroke: '#3f7196', 'stroke-width': big ? 2 : 1.1 }, g);
        if (big && k && Math.abs(k) < 9) txt(g, cx + Math.sin(a) * 142, cy - Math.cos(a) * 142 + 4, Math.abs(k * 10) + '°', 'text-anchor:middle;fill:#3f7196');
      }
      S('line', { x1: cx, x2: cx, y1: cy, y2: 60, stroke: '#64748b', 'stroke-dasharray': '6 5', 'stroke-width': 1.4 }, g);
      txt(g, cx, 50, 'normal', 'text-anchor:middle');
      // the wedges for the two angles
      function wedge(ang, side, col) {
        if (!ang) return;
        var ex = cx + side * 74 * Math.sin(ang * D), ey = cy - 74 * Math.cos(ang * D);
        S('path', { d: 'M' + cx + ' ' + cy + 'V' + (cy - 74) + 'A74 74 0 0 ' + (side > 0 ? 1 : 0) + ' ' + ex + ' ' + ey + 'z', fill: col, 'fill-opacity': 0.18, stroke: col, 'stroke-width': 2 }, g);
      }
      wedge(i, -1, '#1F6FB2'); if (typeof read.r === 'number') wedge(i, 1, '#15803D');
      // reflected light: one bright ray, or a fan from the tilted facets
      function beam(x1, y1, x2, y2, op, w) {
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#ef4444', 'stroke-width': w * 3.4, 'stroke-opacity': 0.16 * op, 'stroke-linecap': 'round' }, g);
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#dc2626', 'stroke-width': w, 'stroke-opacity': op, 'stroke-linecap': 'round' }, g);
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#fff', 'stroke-width': w * 0.8, 'stroke-linecap': 'round', 'stroke-dasharray': '3 27', 'stroke-dashoffset': -clock * 70, 'stroke-opacity': 0.85 * op }, g);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
        S('path', { d: 'M' + (mx - ux * 8 - uy * 6) + ' ' + (my - uy * 8 + ux * 6) + 'L' + mx + ' ' + my + 'L' + (mx - ux * 8 + uy * 6) + ' ' + (my - uy * 8 - ux * 6), fill: 'none', stroke: '#b91c1c', 'stroke-width': 2, 'stroke-opacity': op, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      }
      var n = p.surf === 'Mirror' ? 1 : p.surf === 'White card' ? 11 : 7;
      tilts(p.surf, n).forEach(function (t) {
        var o = p.surf === 'White card' ? t * 2.6 : facet(i, t); // card: light leaves in every direction, whatever the angle in
        if (Math.abs(o) > 86) return;
        var len = n === 1 ? L : n === 7 ? 210 - Math.abs(t) * 8 : 120;
        beam(cx, cy, cx + len * Math.sin(o * D), cy - len * Math.cos(o * D), n === 1 ? 1 : n === 7 ? 0.75 - Math.abs(t) * 0.05 : 0.4, n === 1 ? 2.8 : 1.6);
      });
      var ix = cx - L * Math.sin(i * D), iy = cy - L * Math.cos(i * D);
      beam(ix, iy, cx, cy, 1, 2.8);
      // the surface itself, on edge
      if (p.surf === 'Mirror') {
        S('rect', { x: cx - 150, y: cy, width: 300, height: 9, fill: 'url(#rfl-glass)', stroke: '#2f5d77' }, g);
        S('rect', { x: cx - 150, y: cy + 9, width: 300, height: 9, rx: 2, fill: '#334155' }, g);
      } else if (p.surf === 'Crinkled foil') {
        var fr = LLLab.rng(9), fd = 'M' + (cx - 150) + ' ' + (cy + 2);
        for (k = 1; k <= 30; k++) fd += 'L' + (cx - 150 + k * 10) + ' ' + (cy + (k === 15 ? 0 : fr() * 6)).toFixed(1);
        S('path', { d: fd + 'V' + (cy + 18) + 'H' + (cx - 150) + 'z', fill: 'url(#rfl-foil)', stroke: '#64748b', 'stroke-linejoin': 'round' }, g);
      } else {
        S('rect', { x: cx - 150, y: cy, width: 300, height: 16, rx: 2, fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1.5 }, g);
      }
      S('circle', { cx: cx, cy: cy, r: 4 + Math.sin(clock * 4) * 0.8, fill: '#fff', stroke: '#ef4444', 'stroke-width': 1.5 }, g);
      A.pill(g, cx - 100, cy + 40, p.surf.toLowerCase(), '#0E7490');
      // ray box
      var bg = S('g', { transform: 'rotate(' + (90 - i) + ' ' + ix + ' ' + iy + ')' }, g);
      S('rect', { x: ix - 42, y: iy - 17, width: 52, height: 34, rx: 8, fill: '#1e293b', filter: 'url(#ll-shadow)' }, bg);
      S('rect', { x: ix - 36, y: iy - 11, width: 30, height: 5, rx: 2, fill: '#f59e0b' }, bg);
      for (k = 0; k < 3; k++) S('line', { x1: ix - 32 + k * 9, x2: ix - 32 + k * 9, y1: iy, y2: iy + 11, stroke: '#64748b', 'stroke-width': 2 }, bg);
      S('rect', { x: ix + 8, y: iy - 6, width: 5, height: 12, rx: 1, fill: '#fecaca' }, bg);
      // light sensor waiting in the direction the law of reflection gives
      var sx = cx + (L + 14) * Math.sin(i * D), sy = cy - (L + 14) * Math.cos(i * D), sg = S('g', { transform: 'rotate(' + i + ' ' + sx + ' ' + sy + ')' }, g);
      if (i > 0) {
        S('rect', { x: sx - 17, y: sy - 24, width: 34, height: 30, rx: 7, fill: '#7E22CE', filter: 'url(#ll-shadow)' }, sg);
        S('rect', { x: sx - 11, y: sy + 2, width: 22, height: 6, rx: 3, fill: '#fef08a' }, sg);
        A.pill(g, Math.min(560, sx + (i < 40 ? 62 : 0)), i < 40 ? sy : sy - 38, 'sensor ' + read.lux + '%', '#7E22CE');
      } else A.pill(g, cx + 128, 78, 'sensor ' + read.lux + '%', '#7E22CE');
      if (i > 0) A.pill(g, cx - 40 - i * 0.5, cy - 92 + i * 0.35, i + '° in', '#1F6FB2');
      if (i > 0 && typeof read.r === 'number') A.pill(g, cx + 44 + i * 0.5, cy - 92 + i * 0.35, read.r + '° out', '#15803D');
      if (typeof read.r !== 'number') A.pill(g, 512, cy + 40, 'light scatters: no beam', '#B45309');
    },
    particles: {
      focus: { x: 300, y: 320, r: 20 },
      title: 'the surface, magnified',
      legend: [{ color: '#dc2626', label: 'Rays of light' }, { color: '#64748b', label: 'Normal at each point' }],
      init: function () { return { u: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var i = +p.i * D, base = 220, amp = SURF[p.surf].tilt, xs = [70, 125, 180, 235, 290], k, rnd = LLLab.rng(4), tl = xs.map(function (x, q) { return amp ? Math.min((76 - +p.i) / 2, [-0.8, 0.55, -0.2, 0.95, -0.6][q] * amp) : 0; });
        P.u = (P.u + dt * 0.45) % 1;
        // the surface: flat for a mirror, a chain of tilted facets for foil and card
        g.beginPath(); g.moveTo(0, base);
        if (!amp) g.lineTo(w, base);
        else { g.lineTo(42, base); xs.forEach(function (x, q) { var t = Math.tan(tl[q] * D); g.lineTo(x - 20, base - 20 * t); g.lineTo(x + 20, base + 20 * t); }); g.lineTo(w - 42, base); g.lineTo(w, base); }
        g.lineTo(w, h); g.lineTo(0, h); g.closePath();
        g.fillStyle = p.surf === 'Mirror' ? '#8fc3dd' : p.surf === 'White card' ? '#f1ead8' : '#b6c2cf'; g.fill(); g.strokeStyle = '#475569'; g.lineWidth = 2.5; g.stroke();
        for (k = 0; k < 40; k++) { g.fillStyle = 'rgba(71,85,105,.18)'; g.fillRect(rnd() * w, base + 26 + rnd() * (h - base - 30), 7, 2); }
        function line(x1, y1, x2, y2, col, lw, dash) { g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); }
        xs.forEach(function (x, q) {
          var t = tl[q] * D, len = 170, ix = x - Math.sin(i) * len, iy = base - Math.cos(i) * len, o = i + 2 * t, ox = x + Math.sin(o) * 150, oy = base - Math.cos(o) * 150;
          line(x, base, x + Math.sin(t) * 46, base - Math.cos(t) * 46, '#64748b', 1.4, [4, 4]);
          line(ix, iy, x, base, '#dc2626', 2.4); line(x, base, ox, oy, 'rgba(220,38,38,.8)', 2.4);
          var u = (P.u + q * 0.03) % 1, a = u < 0.5 ? u * 2 : (u - 0.5) * 2, bx = u < 0.5 ? ix + (x - ix) * a : x + (ox - x) * a, by = u < 0.5 ? iy + (base - iy) * a : base + (oy - base) * a;
          g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(bx, by, 5, 0, 6.2832); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
        });
        return p.surf === 'Mirror' ? 'The mirror is flat, so every normal points the same way. The rays come in side by side and leave side by side.'
          : p.surf === 'Crinkled foil' ? 'The foil has small bumps. Each ray still follows the law of reflection, but the normals point in slightly different directions, so the beam spreads.'
          : 'Up close, card is very bumpy. Each ray still follows the law of reflection, but the normals point every way, so the light scatters. That is why you can see card from anywhere.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
