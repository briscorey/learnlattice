/* Lab: What do seeds need to germinate?
 * 20 cress seeds on cotton wool, checked once a day for 7 days. Model (illustrative):
 *   share that can germinate: moist 95%, flooded 20% (little oxygen), dry 0%
 *   each seed's germination time: 1.5 days / temperature factor + a random extra (exponential, mean 1 day / factor)
 *   temperature factor: 4 degC (fridge) 0.3, 20 degC 1.0, 30 degC 1.2. Light makes little difference to cress.
 */
(function (root) {
  'use strict';
  var WATER = { moist: 0.95, flooded: 0.20, dry: 0 }, TEMP = { 4: 0.3, 20: 1.0, 30: 1.2 }, N = 20;
  function seeds(p, r) {
    var f = TEMP[p.temp], out = [];
    for (var i = 0; i < N; i++) out.push(r() < WATER[p.water] ? 1.5 / f - Math.log(Math.max(1e-9, r())) / f : Infinity);
    return out;
  }
  function expected(p, day) { var f = TEMP[p.temp], lag = 1.5 / f; return day <= lag ? 0 : N * WATER[p.water] * (1 - Math.exp(-(day - lag) * f)); }
  var MODEL = { seeds: seeds, expected: expected, N: N };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function name(p) { return p.water + ', ' + p.temp + ' °C, ' + p.light; }

  root.LLLab.register('germination', {
    title: 'Seed germination',
    mode: 'timed', maxTime: 7, autoRecordEvery: 1,
    controls: [
      { id: 'water', label: 'Water', type: 'select', value: 'moist', options: [{ v: 'moist', label: 'Moist cotton wool' }, { v: 'flooded', label: 'Under water' }, { v: 'dry', label: 'Dry cotton wool' }] },
      { id: 'temp', label: 'Temperature', type: 'select', value: '20', options: [{ v: '4', label: '4 °C (fridge)' }, { v: '20', label: '20 °C (room)' }, { v: '30', label: '30 °C (warm)' }] },
      { id: 'light', label: 'Light', type: 'select', value: 'light', options: [{ v: 'light', label: 'Windowsill (light)' }, { v: 'dark', label: 'Cupboard (dark)' }] }
    ],
    init: function (p, r) { return { t: 0, s: seeds(p, r) }; },
    step: function (st, dt) { return { t: st.t + dt, s: st.s }; },
    readings: function (st, p) { var n = st.s.filter(function (x) { return x <= st.t; }).length; return { day: Math.round(st.t), cond: name(p), n: n, pc: Math.round(n / N * 100) }; },
    readoutText: function (r) { return 'Day ' + r.day + '  ·  Seeds germinated: ' + r.n + ' of 20 (' + r.pc + '%)'; },
    columns: [{ key: 'cond', label: 'Conditions' }, { key: 'day', label: 'Day', dp: 0 }, { key: 'n', label: 'Germinated (of 20)', dp: 0 }, { key: 'pc', label: 'Germinated (%)', dp: 0 }],
    graph: { x: 'day', y: 'pc', xLabel: 'Day', yLabel: 'Seeds germinated (%)', groupBySeries: true, xMax: function () { return 7; }, yMax: function () { return 100; },
      series: function (p) { return name(p); } },
    notes: 'Illustrative model for cress seeds. Count a seed as germinated once its root has broken through. Each dish is a fresh set of 20 seeds, so repeats of the same conditions differ a little. One second is one day at speed ×1.',

    bench: function (g, st, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      S('rect', { x: 0, y: 0, width: 640, height: 362, fill: p.light === 'dark' ? '#1d2433' : 'none' }, g);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('ellipse', { cx: 220, cy: 300, rx: 170, ry: 50, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 3 }, g);
      S('ellipse', { cx: 220, cy: 300, rx: 160, ry: 42, fill: '#f6f6f2', stroke: '#ddd' }, g);
      if (p.water === 'flooded') S('ellipse', { cx: 220, cy: 296, rx: 158, ry: 40, fill: '#9ec9ea', 'fill-opacity': 0.6 }, g);
      if (p.water === 'moist') S('ellipse', { cx: 220, cy: 300, rx: 158, ry: 40, fill: '#cfe3f5', 'fill-opacity': 0.5 }, g);
      var rnd = LLLab.rng(9);
      st.s.forEach(function (t0, i) {
        var row = Math.floor(i / 5), x = 92 + (i % 5) * 58 + (row % 2) * 29 + rnd() * 8, y = 276 + row * 13 + rnd() * 4, grown = Math.max(0, st.t - t0);
        S('ellipse', { cx: x, cy: y, rx: 5, ry: 3.5, fill: '#8b5a2b' }, g);
        if (grown > 0) {
          var len = Math.min(70, grown * 22);
          S('path', { d: 'M' + x + ' ' + y + 'q4 -' + len / 2 + ' 0 -' + len, fill: 'none', stroke: p.light === 'dark' ? '#e8e2a0' : '#7cbf5a', 'stroke-width': 2 }, g);
          if (grown > 1.5) { S('ellipse', { cx: x - 5, cy: y - len, rx: 6, ry: 3, fill: p.light === 'dark' ? '#e8e2a0' : '#4c9a3a' }, g); S('ellipse', { cx: x + 5, cy: y - len, rx: 6, ry: 3, fill: p.light === 'dark' ? '#e8e2a0' : '#4c9a3a' }, g); }
        }
      });
      var r = this.readings(st, p);
      S('text', { x: 510, y: 130, class: 'value', 'text-anchor': 'middle', style: 'font-size:36px' + (p.light === 'dark' ? ';fill:#e2e8f0' : '') }, g).textContent = r.n + ' / 20';
      S('text', { x: 510, y: 156, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'germinated by day ' + r.day;
      S('text', { x: 510, y: 200, class: 'label', 'text-anchor': 'middle' }, g).textContent = p.temp + ' °C, ' + (p.light === 'dark' ? 'in the dark' : 'in the light');
      if (p.light === 'dark') S('text', { x: 510, y: 222, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'shoots grow pale without light';
    },

    particles: {
      title: 'Inside a seed',
      legend: [{ color: '#3b82c4', label: 'Water' }, { color: '#e03a3a', label: 'Oxygen' }, { color: '#f2c230', label: 'Stored food (starch)' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 30; i++) ps.push({ x: r() * w, y: r() * h, k: i % 2 ? 'w' : 'o' }); return { ps: ps, r: r }; },
      frame: function (P, st, p, dt, w, h, g) {
        var cx = w / 2, cy = h / 2, r = P.r, wet = p.water !== 'dry', ox = p.water === 'flooded' ? 0.15 : 1, f = TEMP[p.temp];
        g.fillStyle = '#c9a36a'; g.beginPath(); g.ellipse(cx, cy, 110, 70, 0, 0, 6.283); g.fill();
        g.fillStyle = '#f2c230'; for (var i = 0; i < 14; i++) { g.beginPath(); g.arc(cx - 60 + (i % 7) * 20, cy - 10 + Math.floor(i / 7) * 22, 7, 0, 6.283); g.fill(); }
        P.ps.forEach(function (o) {
          if (o.k === 'w' && !wet) return; if (o.k === 'o' && r() > ox) return;
          var dx = cx - o.x, dy = cy - o.y; o.x += dx * dt * 0.3 * f + (r() - 0.5) * 3; o.y += dy * dt * 0.3 * f + (r() - 0.5) * 3;
          if (Math.abs(dx) < 30 && Math.abs(dy) < 20) { o.x = r() < 0.5 ? 4 : w - 4; o.y = r() * h; }
          g.beginPath(); g.arc(o.x, o.y, 4, 0, 6.283); g.fillStyle = o.k === 'w' ? '#3b82c4' : '#e03a3a'; g.fill();
        });
        return !wet ? 'With no water the seed stays dormant: its enzymes cannot work.' : p.water === 'flooded' ? 'Under water there is little oxygen, so most seeds cannot respire and few germinate.'
          : 'Water switches on the enzymes, which break down stored starch. Oxygen lets the seed respire for energy, and warmth speeds the enzymes up.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
