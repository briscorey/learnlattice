/* Lab: Cooling rate and crystal size (modelling igneous rocks).
 * A few drops of melted salol (melting point 42 degC) are put on a microscope slide and crystallise as they cool.
 * Illustrative model, for a 10 mm x 6 mm field of view:
 *   slide temperature   crystals formed   time constant (s)   mean crystal length (mm)
 *   ice-cold 0 degC          60               15                   0.8
 *   room 20 degC             18               35                   1.4
 *   warm 38 degC              5               80                   2.7
 * Fraction crystallised f(t) = 1 - exp(-(t / tau)^2). Mean length = sqrt(60 / N) x 0.8 mm x sqrt(f).
 * Lengths are measured against an eyepiece scale to 0.1 mm, with a reading error of up to +/-0.1 mm.
 */
(function (root) {
  'use strict';
  var SLIDE = { '0': { name: 'Ice-cold slide (0 °C)', N: 60, tau: 15 }, '20': { name: 'Room-temperature slide (20 °C)', N: 18, tau: 35 }, '38': { name: 'Warm slide (38 °C)', N: 5, tau: 80 } };
  function frac(T, t) { return 1 - Math.exp(-Math.pow(t / SLIDE[T].tau, 2)); }
  function length(T, f) { return Math.sqrt(60 / SLIDE[T].N) * 0.8 * Math.sqrt(f); }
  var MODEL = { SLIDE: SLIDE, frac: frac, length: length };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('crystals', {
    title: 'Cooling rate and crystal size',
    mode: 'timed', maxTime: 240, recordOnDone: true,
    controls: [{ id: 'T', label: 'Microscope slide', type: 'select', value: '20', options: Object.keys(SLIDE).map(function (k) { return { v: k, label: SLIDE[k].name }; }) }],
    tiles: ['pc', 'n', 'L'],
    init: function (p, r) {
      var seeds = [];
      for (var i = 0; i < SLIDE[p.T].N; i++) seeds.push({ x: r(), y: r(), a: r() * Math.PI, d: r() * 0.4 });
      return { t: 0, seeds: seeds, err: Math.round(r() * 2 - 1) / 10 };
    },
    step: function (s, dt) { return { t: s.t + dt, seeds: s.seeds, err: s.err }; },
    readings: function (s, p) {
      var f = frac(p.T, s.t), n = s.seeds.filter(function (q) { return f > q.d * 0.5; }).length;
      var L = Math.max(0, Math.round((length(p.T, f) + (f > 0.05 ? s.err : 0)) * 10) / 10);
      return { slide: p.T + ' °C', T: +p.T, time: Math.round(s.t), pc: Math.round(f * 100), n: n, L: L, set: f > 0.98 ? 'solid' : 'still liquid' };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  ' + r.pc + '% crystallised  ·  ' + r.n + ' crystals, mean length ' + r.L.toFixed(1) + ' mm'; },
    columns: [{ key: 'slide', label: 'Slide temperature' }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'pc', label: 'Crystallised (%)', dp: 0 }, { key: 'n', label: 'Number of crystals', dp: 0 }, { key: 'L', label: 'Mean crystal length (mm)', dp: 1 }],
    graph: { x: 'T', y: 'L', xLabel: 'Temperature of the slide (°C)', yLabel: 'Mean crystal length (mm)', join: false, xMax: function () { return 40; }, yMax: function () { return 3.2; },
      series: function () { return 'crystal size'; } },
    notes: 'Illustrative model. When a melt cools quickly, many crystals start at once and there is no time for them to grow large. Cooling slowly gives fewer, bigger crystals. The same happens in rocks: basalt cools fast at the surface (tiny crystals), granite cools slowly deep underground (large crystals).',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = frac(p.T, s.t), T = +p.T;
      A.bench(g);
      // slide on a tile / ice / warm plate
      var base = T === 0 ? '#dbeafe' : T === 38 ? '#fecaca' : '#e5e7eb';
      S('rect', { x: 40, y: 318, width: 200, height: 32, rx: 6, fill: base, stroke: '#94a3b8' }, g);
      S('rect', { x: 60, y: 308, width: 160, height: 12, rx: 2, fill: 'url(#ll-glass)', stroke: '#9cbfdc' }, g);
      S('ellipse', { cx: 140, cy: 309, rx: 30, ry: 4, fill: f > 0.5 ? '#f5f0e1' : '#fdf6d8', stroke: '#d6c99a' }, g);
      A.tag(g, 150, 306, 140, 262, 'melted salol ' + (T === 0 ? 'on ice' : T === 38 ? 'on a warm plate' : 'on the bench'), T === 0 ? '#1F6FB2' : T === 38 ? '#B91C1C' : '#A16207');
      // magnified view
      var vx = 300, vy = 40, vw = 320, vh = 220;
      S('rect', { x: vx - 8, y: vy - 8, width: vw + 16, height: vh + 16, rx: 18, fill: '#1f2937', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: vx, y: vy, width: vw, height: vh, rx: 12, fill: '#fdf8e4' }, g);
      var Lmax = Math.sqrt(60 / SLIDE[p.T].N) * 0.8, pxPerMm = vw / 10;
      s.seeds.forEach(function (q, i) {
        var grow = Math.max(0, f - q.d * 0.5) / (1 - q.d * 0.5), len = Lmax * Math.sqrt(grow) * pxPerMm * 1.1;
        if (len < 1) return;
        var cx = vx + 8 + q.x * (vw - 16), cy = vy + 8 + q.y * (vh - 16), hue = 190 + (i * 37) % 120;
        for (var k = 0; k < 6; k++) {
          var a = q.a + k * Math.PI / 3, x2 = cx + Math.cos(a) * len / 2, y2 = cy + Math.sin(a) * len / 2;
          S('line', { x1: cx, y1: cy, x2: Math.max(vx, Math.min(vx + vw, x2)), y2: Math.max(vy, Math.min(vy + vh, y2)), stroke: 'hsl(' + hue + ',55%,55%)', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }, g);
        }
      });
      // eyepiece scale 0-10 mm
      S('line', { x1: vx + 10, x2: vx + vw - 10, y1: vy + vh - 14, y2: vy + vh - 14, stroke: '#111', 'stroke-width': 1.4 }, g);
      for (var m = 0; m <= 10; m++) { var mx = vx + 10 + m * (vw - 20) / 10; S('line', { x1: mx, x2: mx, y1: vy + vh - 14, y2: vy + vh - (m % 5 ? 20 : 24), stroke: '#111', 'stroke-width': 1 }, g); }
      S('text', { x: vx + vw - 12, y: vy + vh - 26, 'text-anchor': 'end', class: 'label', style: 'font-size:10px;font-weight:800' }, g).textContent = '10 mm';
      A.pill(g, vx + vw / 2, vy + vh + 26, 'through the microscope (×4)', '#15803D');
      A.stopwatch(g, 140, 200, Math.min(240, s.t));
    },

    particles: {
      focus: { x: 140, y: 309, r: 20 },
      title: 'Particles in the melt',
      legend: [{ color: '#d97706', label: 'Salol particle' }, { color: '#2563eb', label: 'Particle locked into a crystal' }],
      init: function (p, w, h, r) { var a = []; for (var i = 0; i < 90; i++) a.push({ x: r() * w, y: r() * h, vx: r() - 0.5, vy: r() - 0.5, lock: r() }); return { a: a }; },
      frame: function (P, s, p, dt, w, h, g) {
        var f = frac(p.T, s.t), T = +p.T, sp = (T + 30) / 60 * 60;
        P.a.forEach(function (q) {
          var locked = q.lock < f;
          if (!locked) { q.x += q.vx * sp * dt; q.y += q.vy * sp * dt; if (q.x < 0 || q.x > w) q.vx *= -1; if (q.y < 0 || q.y > h) q.vy *= -1; }
          else { q.x += (Math.round(q.x / 18) * 18 - q.x) * 0.2; q.y += (Math.round(q.y / 18) * 18 - q.y) * 0.2; }
          g.fillStyle = locked ? '#2563eb' : '#d97706'; g.beginPath(); g.arc(q.x, q.y, 5, 0, 6.283); g.fill();
        });
        return f < 0.98 ? 'As the melt cools, particles slow down and lock into a regular pattern: a crystal.' : 'Solid: every particle is fixed in a crystal lattice.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
