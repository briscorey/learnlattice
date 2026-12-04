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
      var A = LLLab.art, dark = p.light === 'dark';
      if (dark) S('rect', { x: 0, y: 0, width: 640, height: 400, fill: '#1d2433', 'fill-opacity': 0.92 }, g);
      A.bench(g);
      if (!dark) S('circle', { cx: 560, cy: 70, r: 34, fill: '#fde047', filter: 'url(#ll-glow)' }, g);
      // petri dish on the bench
      S('ellipse', { cx: 260, cy: 330, rx: 196, ry: 44, fill: '#0b2540', 'fill-opacity': 0.12 }, g);
      S('ellipse', { cx: 260, cy: 316, rx: 190, ry: 48, fill: 'url(#ll-glass)', stroke: '#9cbfdc', 'stroke-width': 3 }, g);
      S('ellipse', { cx: 260, cy: 314, rx: 176, ry: 40, fill: '#f6f6f2', stroke: '#e2e2da' }, g);
      if (p.water === 'flooded') S('ellipse', { cx: 260, cy: 311, rx: 174, ry: 38, fill: '#9ec9ea', 'fill-opacity': 0.6 }, g);
      if (p.water === 'moist') S('ellipse', { cx: 260, cy: 314, rx: 174, ry: 38, fill: '#cfe3f5', 'fill-opacity': 0.5 }, g);
      var rnd = LLLab.rng(9), shoot = dark ? '#e8e2a0' : '#7cbf5a', leaf = dark ? '#e8e2a0' : '#4c9a3a';
      st.s.forEach(function (t0, i) {
        var row = Math.floor(i / 5), x = 120 + (i % 5) * 60 + (row % 2) * 30 + rnd() * 8, y = 294 + row * 12 + rnd() * 4, grown = Math.max(0, st.t - t0);
        S('ellipse', { cx: x, cy: y, rx: 5.5, ry: 3.8, fill: '#8b5a2b' }, g);
        if (grown > 0) {
          var len = Math.min(80, grown * 24);
          S('path', { d: 'M' + x + ' ' + y + 'q-3 6 -1 12', fill: 'none', stroke: '#f5f0e1', 'stroke-width': 1.6 }, g);
          S('path', { d: 'M' + x + ' ' + y + 'q5 -' + len / 2 + ' 0 -' + len, fill: 'none', stroke: shoot, 'stroke-width': 2.4 }, g);
          if (grown > 1.5) { S('ellipse', { cx: x - 6, cy: y - len, rx: 7, ry: 3.4, fill: leaf, transform: 'rotate(-20 ' + (x - 6) + ' ' + (y - len) + ')' }, g); S('ellipse', { cx: x + 6, cy: y - len, rx: 7, ry: 3.4, fill: leaf, transform: 'rotate(20 ' + (x + 6) + ' ' + (y - len) + ')' }, g); }
        }
      });
      A.thermometer(g, 520, 140, 330, (+p.temp + 5) / 45, p.temp + ' °C');
      A.pill(g, 260, 120, { moist: 'moist cotton wool', flooded: 'under water', dry: 'dry cotton wool' }[p.water] + (dark ? ' · in the dark' : ' · in the light'), dark ? '#475569' : '#15803D');
      if (dark) A.pill(g, 260, 90, 'shoots grow pale without light', '#A16207');
    },

    particles: {
      focus: { x: 240, y: 300, r: 24 },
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
