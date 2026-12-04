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
      var A = LLLab.art, cx = 220, cy = 172, R = 126, rr = radius(p.T, s.t) / EDGE * R, T = +p.T;
      A.bench(g);
      // petri dish of water, seen from above
      S('circle', { cx: cx, cy: cy + 6, r: R + 10, fill: '#0b2540', 'fill-opacity': 0.12 }, g);
      S('circle', { cx: cx, cy: cy, r: R + 8, fill: 'url(#ll-glass)', stroke: '#9cbfdc', 'stroke-width': 3 }, g);
      S('circle', { cx: cx, cy: cy, r: R, fill: T >= 40 ? '#fbe3d3' : T <= 5 ? '#dbeefb' : '#eaf4fb' }, g);
      var grad = 'rad' + Math.round(T);
      for (var k = 6; k >= 1; k--) S('circle', { cx: cx, cy: cy, r: Math.max(3, rr * k / 6), fill: '#4f46e5', 'fill-opacity': 0.08 + 0.12 * (6 - k) / 5 }, g);
      S('circle', { cx: cx, cy: cy, r: 5, fill: '#3730a3' }, g);
      S('path', { d: 'M' + (cx - R * 0.7) + ' ' + (cy - R * 0.55) + 'a' + R + ' ' + R + ' 0 0 1 ' + R * 0.9 + ' -' + R * 0.32, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      // ruler
      S('rect', { x: cx - 8, y: cy + R + 14, width: R + 22, height: 32, rx: 4, fill: '#fde68a', stroke: '#ca8a04', filter: 'url(#ll-shadow)' }, g);
      for (var c = 0; c <= 20; c++) { var x = cx + c / 20 * R; S('line', { x1: x, x2: x, y1: cy + R + 14, y2: cy + R + 14 + (c % 5 ? 7 : 13), stroke: '#713f12', 'stroke-width': 1 }, g); if (c % 5 === 0) S('text', { x: x, y: cy + R + 40, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:700;fill:#713f12' }, g).textContent = c / 5 + ''; }
      S('line', { x1: cx, x2: cx + rr, y1: cy, y2: cy, stroke: '#7E22CE', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }, g);
      A.thermometer(g, 480, 90, 300, (T + 5) / 60, T + ' °C water');
      A.stopwatch(g, 560, 358, s.t);
      A.tag(g, cx, cy, 40, 30, 'one drop of dye', '#4f46e5');
    },

    particles: {
      focus: { x: 240, y: 172, r: 26 },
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
