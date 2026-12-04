/* Lab: Which material is the best insulator?
 * 200 cm3 of water at 80 degC in a beaker, wrapped in one material, cooling in a 20 degC room for 20 minutes.
 * Newton's law of cooling: T = 20 + 60 e^(-k t). Uncovered, unwrapped k = 6.8e-4 per second (about 60 degC
 * after 10 minutes). Wrapping multiplies k (illustrative): newspaper 0.75, aluminium foil 0.85, bubble wrap 0.55,
 * cotton wool 0.45. A lid multiplies k by 0.75. Thermometer reads to 0.5 degC.
 */
(function (root) {
  'use strict';
  var K0 = 6.8e-4, MAT = { none: { f: 1, label: 'Nothing', col: null }, newspaper: { f: 0.75, label: 'Newspaper', col: '#d9d4c7' }, foil: { f: 0.85, label: 'Aluminium foil', col: '#cfd4d9' }, bubble: { f: 0.55, label: 'Bubble wrap', col: '#e3f0f7' }, cotton: { f: 0.45, label: 'Cotton wool', col: '#f6f6f2' } };
  function k(mat, lid) { return K0 * MAT[mat].f * (lid === 'yes' ? 0.75 : 1); }
  function temp(mat, lid, t) { return 20 + 60 * Math.exp(-k(mat, lid) * t); }
  var MODEL = { MAT: MAT, k: k, temp: temp };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('insulation', {
    title: 'Insulation and cooling',
    mode: 'timed', maxTime: 1200, autoRecordEvery: 60,
    controls: [
      { id: 'mat', label: 'Wrapped in', type: 'select', value: 'none', options: Object.keys(MAT).map(function (m) { return { v: m, label: MAT[m].label }; }) },
      { id: 'lid', label: 'Lid', type: 'select', value: 'no', options: [{ v: 'no', label: 'No lid' }, { v: 'yes', label: 'Cardboard lid' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s, p) { return { mat: MAT[p.mat].label, lid: p.lid, time: Math.round(s.t), min: Math.round(s.t / 6) / 10, T: Math.round(temp(p.mat, p.lid, s.t) * 2) / 2 }; },
    readoutText: function (r) { return 'Time: ' + r.min.toFixed(1) + ' min  ·  Temperature: ' + r.T.toFixed(1) + ' °C'; },
    columns: [{ key: 'mat', label: 'Material' }, { key: 'lid', label: 'Lid' }, { key: 'min', label: 'Time (min)', dp: 0 }, { key: 'T', label: 'Temperature (°C)', dp: 1 }],
    graph: { x: 'min', y: 'T', xLabel: 'Time (minutes)', yLabel: 'Temperature (°C)', groupBySeries: true, yMin: 20, xMax: function () { return 20; }, yMax: function () { return 80; },
      series: function (p) { return MAT[p.mat].label.toLowerCase() + (p.lid === 'yes' ? ' + lid' : ''); } },
    notes: 'Illustrative cooling rates using Newton\'s law of cooling. The water always starts at 80 °C in a 20 °C room. Compare the drop in temperature after 10 minutes, or the time to fall to 50 °C.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = temp(p.mat, p.lid, s.t), M = MAT[p.mat], hot = (T - 20) / 60, cx = 200, i;
      A.bench(g);
      var liq = 'rgb(' + Math.round(120 + 120 * hot) + ',' + Math.round(170 - 60 * hot) + ',' + Math.round(230 - 150 * hot) + ')';
      A.beaker(g, { x: cx, y: 358, w: 150, h: 190, level: 0.75, col: liq, op: 0.65 });
      if (M.col) {
        var wrap = S('g', { opacity: 0.93 }, g);
        S('rect', { x: cx - 88, y: 178, width: 176, height: 180, rx: 16, fill: M.col, stroke: 'rgba(0,0,0,.2)', filter: 'url(#ll-shadow)' }, wrap);
        var rnd = LLLab.rng(6);
        if (p.mat === 'bubble') for (i = 0; i < 48; i++) S('circle', { cx: cx - 76 + (i % 8) * 22, cy: 192 + Math.floor(i / 8) * 28, r: 8, fill: '#fff', 'fill-opacity': 0.6, stroke: '#b9d6ea' }, wrap);
        if (p.mat === 'cotton') for (i = 0; i < 40; i++) S('circle', { cx: cx - 80 + rnd() * 160, cy: 184 + rnd() * 168, r: 9 + rnd() * 6, fill: '#fff', 'fill-opacity': 0.8 }, wrap);
        if (p.mat === 'newspaper') for (i = 0; i < 14; i++) S('rect', { x: cx - 74 + (i % 2) * 78, y: 192 + Math.floor(i / 2) * 22, width: 70, height: 4, rx: 2, fill: '#9c9585' }, wrap);
        if (p.mat === 'foil') for (i = 0; i < 6; i++) S('path', { d: 'M' + (cx - 86) + ' ' + (196 + i * 28) + 'l40 8l40 -10l40 9l50 -6', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-opacity': 0.8 }, wrap);
      }
      if (p.lid === 'yes') S('rect', { x: cx - 92, y: 160, width: 184, height: 14, rx: 5, fill: 'url(#ll-cork)', filter: 'url(#ll-shadow)' }, g);
      if (p.lid === 'no' && hot > 0.3) for (i = 0; i < 4; i++) S('path', { d: 'M' + (cx - 40 + i * 25) + ' 160q-10 -15 0 -30t0 -30', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: hot }, g);
      A.thermometer(g, cx + 40, 90, 330, (T - 10) / 75, (Math.round(T * 2) / 2).toFixed(1) + ' °C');
      A.pill(g, 470, 130, M.label + (p.lid === 'yes' ? ' + lid' : ''), '#7E22CE');
      A.stopwatch(g, 470, 300, s.t);
    },

    particles: {
      focus: { x: 200, y: 300, r: 22 },
      title: 'Heat transfer view',
      legend: [{ color: '#e0803a', label: 'Hot water particles' }, { color: '#9cc7e8', label: 'Air particles' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 26; i++) ps.push({ x: 60 + r() * (w / 2 - 80), y: 60 + r() * (h - 120), a: r() * 6.28, hot: true }); for (i = 0; i < 26; i++) ps.push({ x: w / 2 + 40 + r() * (w / 2 - 60), y: 20 + r() * (h - 40), a: r() * 6.28 }); return { ps: ps, r: r }; },
      frame: function (P, s, p, dt, w, h, g) {
        var T = temp(p.mat, p.lid, s.t), M = MAT[p.mat], r = P.r, sp = 20 + (T - 20) * 2, wall = w / 2;
        if (M.col) { g.fillStyle = M.col; g.fillRect(wall - 4, 0, 36, h); g.fillStyle = '#556'; g.font = '11px sans-serif'; g.save(); g.translate(wall + 20, h - 10); g.rotate(-Math.PI / 2); g.fillText(M.label, 0, 0); g.restore(); }
        g.fillStyle = '#8aa'; g.fillRect(wall - 8, 0, 4, h);
        P.ps.forEach(function (o) {
          var v = o.hot ? sp : 22 + (M.f * (T - 20) * 0.4);
          o.a += (r() - 0.5) * 0.7; o.x += Math.cos(o.a) * v * dt; o.y += Math.sin(o.a) * v * dt;
          var lo = o.hot ? 8 : wall + (M.col ? 36 : 4), hi = o.hot ? wall - 12 : w - 8;
          if (o.x < lo || o.x > hi) o.a = Math.PI - o.a; if (o.y < 8 || o.y > h - 8) o.a = -o.a;
          o.x = Math.max(lo, Math.min(hi, o.x)); o.y = Math.max(8, Math.min(h - 8, o.y));
          g.beginPath(); g.arc(o.x, o.y, 5, 0, 6.283); g.fillStyle = o.hot ? '#e0803a' : '#9cc7e8'; g.fill();
        });
        return M.col ? M.label + ' traps air, which is a poor conductor, so heat passes out of the beaker more slowly.' : 'Nothing slows the heat down: it conducts through the glass and leaves by convection and evaporation from the surface.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
