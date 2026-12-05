/* Lab: Gas pressure and volume (Boyle's law).
 * A sealed syringe of air connected to a pressure gauge. Starting at 60 cm3 and 100 kPa at 20 degC, so
 *   p = 6000 x (T + 273) / 293 / V   (kPa, V in cm3; p x V is constant at constant temperature).
 * The plunger moves in 5 cm3 steps between 15 and 60 cm3. The gauge reads to the nearest 1 kPa, with a
 * reading error of up to +/-1 kPa. Temperature can be set to 20 or 60 degC (water bath round the syringe).
 */
(function (root) {
  'use strict';
  var K = 6000, VMAX = 60, VMIN = 15;
  function pressure(V, T) { return K * (T + 273) / 293 / V; }
  var MODEL = { pressure: pressure, K: K };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('gas-pressure', {
    title: 'Gas pressure and volume',
    mode: 'steps',
    controls: [
      { id: 'T', label: 'Temperature of the air', type: 'select', value: '20', options: [{ v: '20', label: '20 °C (room)' }, { v: '60', label: '60 °C (warm water bath)' }] }
    ],
    actions: [{ id: 'in', label: 'Push in 5 cm³' }, { id: 'out', label: 'Pull out 5 cm³' }],
    canAct: function (s, id) { return id === 'in' ? s.V > VMIN : s.V < VMAX; },
    init: function (p, r) { return { V: VMAX, r: r, err: 0 }; },
    act: function (s, id) { return { V: s.V + (id === 'in' ? -5 : 5), r: s.r, err: Math.round(s.r() * 2 - 1) }; },
    readings: function (s, p) {
      var P = Math.round(pressure(s.V, +p.T)) + s.err;
      return { T: +p.T, V: s.V, P: P, pv: Math.round(P * s.V), inv: Math.round(1000 / s.V) / 1000 };
    },
    readoutText: function (r) { return 'Volume: ' + r.V + ' cm³  ·  Pressure: ' + r.P + ' kPa  ·  p × V = ' + r.pv; },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'V', label: 'Volume (cm³)', dp: 0 }, { key: 'P', label: 'Pressure (kPa)', dp: 0 }, { key: 'pv', label: 'p × V (kPa cm³)', dp: 0 }, { key: 'inv', label: '1 / V (per cm³)', dp: 3 }],
    tiles: ['V', 'P', 'pv'],
    graph: { x: 'V', y: 'P', xLabel: 'Volume of air (cm³)', yLabel: 'Pressure (kPa)', groupBySeries: true, xMin: 0, xMax: function () { return 60; }, yMax: function () { return 500; },
      series: function (p) { return p.T + ' °C'; } },
    notes: 'Illustrative model of a fixed mass of air. Halve the volume and the pressure doubles, so p × V stays about the same (Boyle\'s law). Warmer air gives a higher pressure at every volume. Record a reading after every push, then try plotting pressure against 1/V.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = +p.T, P = pressure(s.V, T);
      A.bench(g);
      if (T > 30) { S('rect', { x: 40, y: 220, width: 330, height: 130, rx: 16, fill: 'url(#ll-water)', 'fill-opacity': 0.55, stroke: '#7aa6c9' }, g); A.pill(g, 205, 238, 'water bath 60 °C', '#B91C1C'); }
      S('rect', { x: 60, y: 342, width: 300, height: 16, rx: 4, fill: 'url(#ll-steel)' }, g);
      A.syringe(g, 70, 270, 260, s.V, 60);
      // tube to gauge
      A.pipe(g, 'M70 288H48V160H460V200');
      // dial gauge
      var gx = 470, gy = 250, R = 62;
      S('circle', { cx: gx, cy: gy, r: R + 8, fill: 'url(#ll-metal)', filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: gx, cy: gy, r: R, fill: '#fffdf6', stroke: '#9aa4b0', 'stroke-width': 2 }, g);
      for (var k = 0; k <= 500; k += 50) {
        var a = (-225 + k / 500 * 270) * Math.PI / 180, big = k % 100 === 0;
        S('line', { x1: gx + Math.cos(a) * (R - (big ? 14 : 8)), y1: gy + Math.sin(a) * (R - (big ? 14 : 8)), x2: gx + Math.cos(a) * (R - 3), y2: gy + Math.sin(a) * (R - 3), stroke: '#2f3b4a', 'stroke-width': big ? 2 : 1 }, g);
        if (big) S('text', { x: gx + Math.cos(a) * (R - 26), y: gy + Math.sin(a) * (R - 26) + 4, 'text-anchor': 'middle', class: 'label', style: 'font-size:10px;font-weight:700' }, g).textContent = k;
      }
      var na = (-225 + Math.min(P, 500) / 500 * 270) * Math.PI / 180;
      S('line', { x1: gx, y1: gy, x2: gx + Math.cos(na) * (R - 12), y2: gy + Math.sin(na) * (R - 12), stroke: '#C0186A', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: gx, cy: gy, r: 6, fill: '#2f3b4a' }, g);
      S('text', { x: gx, y: gy + 34, 'text-anchor': 'middle', class: 'label', style: 'font-size:11px;font-weight:800' }, g).textContent = 'kPa';
      A.meter(g, { x: 400, y: 330, w: 140, h: 62, text: s.V + ' cm³', label: 'volume', size: 18 });
      A.tag(g, 150, 288, 200, 120, 'air trapped in the syringe', '#1F6FB2');
      A.pill(g, 470, 165, 'pressure gauge', '#C0186A');
    },

    particles: {
      focus: { x: 150, y: 288, r: 24 },
      title: 'Air particles in the syringe',
      legend: [{ color: '#3b82c4', label: 'Air particle' }, { color: '#C0186A', label: 'Collision with the wall' }],
      init: function (p, w, h, r) { var a = []; for (var i = 0; i < 40; i++) a.push({ x: r(), y: r(), a: r() * 6.283 }); return { a: a, hits: [], r: r }; },
      frame: function (P, s, p, dt, w, h, g) {
        var T = +p.T, sp = 0.35 * Math.sqrt((T + 273) / 293), bw = 40 + (w - 80) * s.V / 60, x0 = 20, y0 = 40, bh = h - 80;
        g.strokeStyle = '#7aa6c9'; g.lineWidth = 3; g.strokeRect(x0, y0, bw, bh);
        g.fillStyle = '#2f3b4a'; g.fillRect(x0 + bw, y0 - 6, 8, bh + 12);
        P.a.forEach(function (q) {
          q.x += Math.cos(q.a) * sp * dt * 300 / bw; q.y += Math.sin(q.a) * sp * dt * 300 / bh;
          if (q.x < 0 || q.x > 1) { q.a = Math.PI - q.a; q.x = Math.max(0, Math.min(1, q.x)); P.hits.push({ x: x0 + q.x * bw, y: y0 + q.y * bh, life: 0.25 }); }
          if (q.y < 0 || q.y > 1) { q.a = -q.a; q.y = Math.max(0, Math.min(1, q.y)); P.hits.push({ x: x0 + q.x * bw, y: y0 + q.y * bh, life: 0.25 }); }
          g.fillStyle = '#3b82c4'; g.beginPath(); g.arc(x0 + q.x * bw, y0 + q.y * bh, 5, 0, 6.283); g.fill();
        });
        P.hits = P.hits.filter(function (k) { k.life -= dt; g.fillStyle = 'rgba(192,24,106,' + (k.life * 3) + ')'; g.beginPath(); g.arc(k.x, k.y, 8, 0, 6.283); g.fill(); return k.life > 0; });
        return 'Smaller volume: the same particles hit the walls more often, so the pressure is higher. Hotter air: the particles move faster and hit harder.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
