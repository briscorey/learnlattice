/* Lab: Mass and weight on different worlds.
 * 100 g slotted masses hang from a newtonmeter (0 to 30 N). Weight W = m x g.
 * Gravitational field strength g (N/kg): Moon 1.6, Mars 3.7, Earth 9.8, Jupiter 24.8.
 * The newtonmeter reads to the nearest 0.1 N, with a reading error of up to +/-0.1 N.
 */
(function (root) {
  'use strict';
  var WORLD = { moon: { name: 'The Moon', g: 1.6, sky: '#0b1020', ground: '#a3a3a3' }, mars: { name: 'Mars', g: 3.7, sky: '#f4c7a1', ground: '#b4532a' }, earth: { name: 'Earth', g: 9.8, sky: '#bfe3ff', ground: '#6aa84f' }, jupiter: { name: 'Jupiter (cloud tops)', g: 24.8, sky: '#e8c9a0', ground: '#b98b5e' } };
  function weight(m, w) { return m * WORLD[w].g; } // m in kg
  var MODEL = { weight: weight, WORLD: WORLD };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('planet-weight', {
    title: 'Mass and weight on different worlds',
    mode: 'steps',
    controls: [{ id: 'w', label: 'Where are you?', type: 'select', value: 'earth', options: Object.keys(WORLD).map(function (k) { return { v: k, label: WORLD[k].name }; }) }],
    actions: [{ id: 'add', label: 'Add a 100 g mass' }, { id: 'remove', label: 'Remove a 100 g mass' }],
    canAct: function (s, id, p) { return id === 'add' ? s.n < 10 && weight((s.n + 1) / 10, p.w) <= 30 : s.n > 0; },
    init: function (p, r) { return { n: 0, r: r, err: 0 }; },
    act: function (s, id) { return { n: s.n + (id === 'add' ? 1 : -1), r: s.r, err: Math.round(s.r() * 2 - 1) / 10 }; },
    readings: function (s, p) {
      var m = s.n / 10, W = s.n ? Math.max(0, Math.round((weight(m, p.w) + s.err) * 10) / 10) : 0;
      return { world: WORLD[p.w].name, m: s.n * 100, mkg: m, W: W, g: s.n ? Math.round(W / m * 10) / 10 : 0 };
    },
    readoutText: function (r) { return r.world + '  ·  mass ' + r.m + ' g  ·  weight ' + r.W.toFixed(1) + ' N' + (r.m ? '  ·  W ÷ m = ' + r.g.toFixed(1) + ' N/kg' : ''); },
    columns: [{ key: 'world', label: 'World' }, { key: 'mkg', label: 'Mass (kg)', dp: 1 }, { key: 'W', label: 'Weight (N)', dp: 1 }, { key: 'g', label: 'Weight ÷ mass (N/kg)', dp: 1 }],
    tiles: ['mkg', 'W', 'g'],
    graph: { x: 'mkg', y: 'W', xLabel: 'Mass (kg)', yLabel: 'Weight (N)', groupBySeries: true, xMax: function () { return 1; }, yMax: function () { return 30; },
      series: function (p) { return WORLD[p.w].name; } },
    notes: 'Mass is the amount of matter and is the same everywhere. Weight is the force of gravity on that mass, so it depends on the gravitational field strength: W = m × g. The gradient of each line is g for that world.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, Wd = WORLD[p.w], m = s.n / 10, W = weight(m, p.w);
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: Wd.sky }, g);
      if (p.w === 'moon') for (var k = 0; k < 40; k++) S('circle', { cx: (k * 97) % 640, cy: (k * 53) % 300, r: k % 5 ? 1 : 1.8, fill: '#fff' }, g);
      if (p.w === 'moon') S('circle', { cx: 560, cy: 70, r: 26, fill: '#3b82f6' }, g);
      if (p.w === 'jupiter') for (var b = 0; b < 6; b++) S('rect', { x: 0, y: 20 + b * 46, width: 640, height: 18, fill: b % 2 ? '#d9a877' : '#f1dcc0', 'fill-opacity': 0.6 }, g);
      S('path', { d: 'M0 330Q160 310 320 326T640 322V400H0z', fill: Wd.ground }, g);
      A.bench(g);
      A.stand(g, { x: 140, top: 30, arms: [{ y: 50, to: 300 }] });
      // newtonmeter 0-30 N
      var nx = 300, top = 58, len = 170, ext = Math.min(1, W / 30) * 140;
      S('rect', { x: nx - 18, y: top, width: 36, height: len, rx: 8, fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 2 }, g);
      for (var n = 0; n <= 30; n += 5) { var y = top + 14 + n / 30 * 140; S('line', { x1: nx - 18, x2: nx - (n % 10 ? 8 : 4), y1: y, y2: y, stroke: '#334155' }, g); if (n % 10 === 0) S('text', { x: nx + 6, y: y + 4, class: 'label', style: 'font-size:10px;font-weight:700' }, g).textContent = n; }
      S('rect', { x: nx - 12, y: top + 10 + ext, width: 24, height: 6, rx: 2, fill: '#C0186A' }, g);
      S('line', { x1: nx, y1: top + 16 + ext, x2: nx, y2: top + len + 30 + ext * 0.3, stroke: '#475569', 'stroke-width': 2 }, g);
      // hanger + masses
      var hy = top + len + 30 + ext * 0.3;
      for (var i = 0; i < s.n; i++) S('rect', { x: nx - 22, y: hy + i * 9, width: 44, height: 8, rx: 2, fill: 'url(#ll-metal)', stroke: '#6b7280' }, g);
      A.meter(g, { x: 430, y: 150, w: 170, text: (s.n ? (Math.round(W * 10) / 10).toFixed(1) : '0.0') + ' N', label: 'weight', col: '#3b1d4a' });
      A.meter(g, { x: 430, y: 250, w: 170, h: 70, text: (s.n * 100) + ' g', label: 'mass (same everywhere)', size: 18 });
      A.pill(g, 515, 125, Wd.name + ': g = ' + Wd.g + ' N/kg', '#1F6FB2');
    },

    particles: {
      title: 'Same mass, different pull',
      legend: [{ color: '#C0186A', label: 'Weight (force of gravity)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var keys = Object.keys(WORLD), m = Math.max(0.1, s.n / 10);
        g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
        keys.forEach(function (k, i) {
          var x = 50 + i * ((w - 100) / 3), W = weight(m, k), len = W / 30 * (h - 110);
          g.fillStyle = k === p.w ? '#7E22CE' : '#94a3b8'; g.fillRect(x - 18, 40, 36, 24);
          g.strokeStyle = '#C0186A'; g.fillStyle = '#C0186A'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 66); g.lineTo(x, 66 + len); g.stroke();
          g.beginPath(); g.moveTo(x - 8, 60 + len); g.lineTo(x + 8, 60 + len); g.lineTo(x, 74 + len); g.fill();
          g.fillStyle = '#223'; g.fillText(WORLD[k].name.split(' ')[0] === 'The' ? 'Moon' : WORLD[k].name.split(' ')[0], x, 30); g.fillText(W.toFixed(1) + ' N', x, h - 20);
        });
        g.textAlign = 'left';
        return (m * 1000).toFixed(0) + ' g has the same mass everywhere, but gravity pulls it with a different force on each world.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
