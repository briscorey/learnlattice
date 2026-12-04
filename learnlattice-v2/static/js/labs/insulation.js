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
      var T = temp(p.mat, p.lid, s.t), M = MAT[p.mat];
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      if (M.col) { var wr = { x: 110, y: 160, width: 180, height: 202, rx: 14, fill: M.col, stroke: '#aaa' }; if (p.mat === 'bubble') wr['stroke-dasharray'] = '3 3'; S('rect', wr, g); }
      S('path', { d: 'M130 170v170q0 12 12 12h116q12 0 12-12v-170', class: 'glass' }, g);
      var hot = (T - 20) / 60;
      S('rect', { x: 132, y: 200, width: 136, height: 150, fill: 'rgb(' + Math.round(120 + 120 * hot) + ',' + Math.round(170 - 60 * hot) + ',' + Math.round(230 - 150 * hot) + ')', 'fill-opacity': 0.55 }, g);
      if (p.lid === 'yes') S('rect', { x: 120, y: 160, width: 160, height: 10, fill: '#b08f52' }, g);
      if (p.lid === 'no' && hot > 0.3) for (var i = 0; i < 4; i++) S('path', { d: 'M' + (160 + i * 25) + ' 190q-8 -15 0 -30t0 -30', fill: 'none', stroke: 'var(--lab-line)', 'stroke-width': 3, opacity: hot }, g);
      S('rect', { x: 236, y: 90, width: 7, height: 250, rx: 3.5, fill: 'none', stroke: 'var(--lab-glass)' }, g);
      var hh = (T - 10) * 3; S('rect', { x: 237.5, y: 338 - hh, width: 4, height: hh, fill: '#d33' }, g);
      S('text', { x: 470, y: 150, class: 'value', 'text-anchor': 'middle', style: 'font-size:36px' }, g).textContent = (Math.round(T * 2) / 2).toFixed(1) + ' °C';
      S('text', { x: 470, y: 176, class: 'label', 'text-anchor': 'middle' }, g).textContent = (s.t / 60).toFixed(1) + ' minutes';
      S('text', { x: 470, y: 220, class: 'value', 'text-anchor': 'middle' }, g).textContent = M.label + (p.lid === 'yes' ? ' + lid' : '');
    },

    particles: {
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
