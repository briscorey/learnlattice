/* Lab: Diffusion in hot and cold water.
 * A drop of food colouring placed in the centre of a still dish of water (radius 4 cm). The colour spreads as
 * r = sqrt(4 D t). D here is an effective spreading rate fitted to classroom observations (about 5 minutes to
 * reach the edge at 20 degC; slow currents in the water add to true diffusion). It scales with temperature as
 * D(T) = D20 x (T / 293 K) x (viscosity at 20 degC / viscosity at T), the Stokes-Einstein relation.
 * Water viscosity (mPa s): 5 degC 1.52, 20 degC 1.00, 40 degC 0.65, 60 degC 0.47.
 */
(function (root) {
  'use strict';
  var D20 = 4 * 4 / (4 * 300), VISC = { 5: 1.52, 20: 1.00, 40: 0.65, 60: 0.47 }, EDGE = 4;
  function D(T) { return D20 * ((+T + 273) / 293) * (1.00 / VISC[T]); }
  function radius(T, t) { return Math.min(EDGE, Math.sqrt(4 * D(T) * t)); }
  function timeToEdge(T) { return EDGE * EDGE / (4 * D(T)); }
  var MODEL = { D: D, radius: radius, timeToEdge: timeToEdge, VISC: VISC, EDGE: EDGE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('diffusion', {
    title: 'Diffusion in hot and cold water',
    mode: 'timed', maxTime: 900, autoRecordEvery: 20,
    controls: [{ id: 'T', label: 'Water temperature', type: 'select', value: '20', options: [{ v: '5', label: '5 °C (iced)' }, { v: '20', label: '20 °C (room)' }, { v: '40', label: '40 °C (warm)' }, { v: '60', label: '60 °C (hot)' }] }],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    done: function (s, p) { return radius(p.T, s.t) >= EDGE; },
    readings: function (s, p) { return { T: +p.T, time: Math.round(s.t), r: Math.round(radius(p.T, s.t) * 10) / 10 }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Colour has spread ' + r.r.toFixed(1) + ' cm from the drop' + (r.r >= EDGE ? ' (reached the edge)' : ''); },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'r', label: 'Distance spread (cm)', dp: 1 }],
    graph: { x: 'time', y: 'r', xLabel: 'Time (s)', yLabel: 'Distance spread (cm)', groupBySeries: true, xMax: function () { return 300; }, yMax: function () { return 4; },
      series: function (p) { return p.T + ' °C'; } },
    notes: 'Model: the spreading rate is fitted to what classes usually see (about 5 minutes to reach the 4 cm edge at room temperature) and grows with temperature as real diffusion does. Measure with a ruler under the dish; the edge of a colour is never sharp, so decide a rule for where it ends and use it every time.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var cx = 220, cy = 172, R = 126, rr = radius(p.T, s.t) / EDGE * R;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('circle', { cx: cx, cy: cy, r: R + 6, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 3 }, g);
      S('circle', { cx: cx, cy: cy, r: R, fill: +p.T >= 40 ? '#f3d9c9' : +p.T <= 5 ? '#d9ecf8' : '#e6f1f8', 'fill-opacity': 0.6 }, g);
      for (var k = 5; k >= 1; k--) S('circle', { cx: cx, cy: cy, r: Math.max(3, rr * k / 5), fill: '#2f6fd6', 'fill-opacity': 0.12 + 0.1 * (5 - k) / 4 }, g);
      for (var c = 1; c <= 4; c++) S('circle', { cx: cx, cy: cy, r: c / 4 * R, fill: 'none', stroke: 'var(--lab-muted)', 'stroke-dasharray': '3 5', 'stroke-width': 0.8 }, g);
      S('line', { x1: cx, x2: cx + R, y1: cy + R + 24, y2: cy + R + 24, stroke: 'var(--lab-ink)' }, g);
      for (c = 0; c <= 4; c++) { S('line', { x1: cx + c / 4 * R, x2: cx + c / 4 * R, y1: cy + R + 18, y2: cy + R + 30, stroke: 'var(--lab-ink)' }, g); S('text', { x: cx + c / 4 * R, y: cy + R + 46, class: 'label', 'text-anchor': 'middle' }, g).textContent = c + ' cm'; }
      S('text', { x: 520, y: 150, class: 'value', 'text-anchor': 'middle', style: 'font-size:34px' }, g).textContent = (Math.round(radius(p.T, s.t) * 10) / 10).toFixed(1) + ' cm';
      S('text', { x: 520, y: 176, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'spread from the drop';
      S('text', { x: 520, y: 220, class: 'value', 'text-anchor': 'middle' }, g).textContent = p.T + ' °C water';
    },

    particles: {
      legend: [{ color: '#2f6fd6', label: 'Dye particle' }, { color: '#cfe0ee', label: 'Water molecule' }],
      init: function (p, w, h, r) {
        var ps = []; for (var i = 0; i < 70; i++) ps.push({ x: r() * w, y: r() * h, dye: false });
        for (i = 0; i < 24; i++) ps.push({ x: w / 2 + (r() - 0.5) * 20, y: h / 2 + (r() - 0.5) * 20, dye: true });
        return { ps: ps, r: r };
      },
      frame: function (P, s, p, dt, w, h, g) {
        var step = 26 * Math.sqrt(D(p.T) / D(20)) * (s.t > 0 ? 1 : 0.15), r = P.r;
        P.ps.forEach(function (o) {
          var a = r() * 6.283; o.x += Math.cos(a) * step * dt * 3; o.y += Math.sin(a) * step * dt * 3;
          o.x = Math.max(6, Math.min(w - 6, o.x)); o.y = Math.max(6, Math.min(h - 6, o.y));
          g.beginPath(); g.arc(o.x, o.y, o.dye ? 5 : 4, 0, 6.283); g.fillStyle = o.dye ? '#2f6fd6' : '#cfe0ee'; g.fill();
        });
        return 'Every particle moves at random, bumping into others. Dye spreads from where there is a lot of it to where there is little. In hotter water the particles move faster, so it spreads sooner.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
