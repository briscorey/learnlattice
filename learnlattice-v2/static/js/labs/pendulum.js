/* Lab: What affects the period of a pendulum?
 * Period T = 2 pi sqrt(L / g) x (1 + theta0^2 / 16), g = 9.81 N/kg (theta0 in radians; the second factor is the
 * first correction for larger swings, about 0.8% at 20 degrees). Mass has no effect.
 * Timing: the stopwatch is started and stopped by hand, so each timing of 10 swings has a random error
 * (standard deviation 0.15 s), which is why we time 10 swings and repeat.
 */
(function (root) {
  'use strict';
  var G = 9.81;
  function period(Lcm, deg) { var th = deg * Math.PI / 180; return 2 * Math.PI * Math.sqrt(Lcm / 100 / G) * (1 + th * th / 16); }
  function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var MODEL = { G: G, period: period, SD: 0.15 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function q(p) { return { L: +p.L, m: +p.m, a: +p.a }; }

  root.LLLab.register('pendulum', {
    title: 'Pendulum',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'L', label: 'Length of string', type: 'range', min: 10, max: 100, step: 10, value: 50, unit: 'cm' },
      { id: 'm', label: 'Mass of the bob', type: 'select', value: '50', options: [{ v: '20', label: '20 g' }, { v: '50', label: '50 g' }, { v: '100', label: '100 g' }] },
      { id: 'a', label: 'Release angle', type: 'select', value: '10', options: [{ v: '10', label: '10°' }, { v: '20', label: '20°' }, { v: '40', label: '40°' }] }
    ],
    init: function (p, r) { var x = q(p); return { t: 0, T: period(x.L, x.a), err: gauss(r) * MODEL.SD }; },
    step: function (s, dt) { return { t: s.t + dt, T: s.T, err: s.err }; },
    done: function (s) { return s.t >= 10 * s.T; },
    readings: function (s, p) {
      var x = q(p), fin = s.t >= 10 * s.T;
      var t10 = fin ? Math.round((10 * s.T + s.err) * 100) / 100 : null;
      return { L: x.L, m: x.m, a: x.a, swings: Math.min(10, Math.floor(s.t / s.T)), t10: t10, T: t10 == null ? null : Math.round(t10 * 10) / 100 };
    },
    readoutText: function (r) { return 'Swings counted: ' + r.swings + ' of 10' + (r.t10 != null ? '  ·  Time for 10 swings: ' + r.t10.toFixed(2) + ' s  ·  Period: ' + r.T.toFixed(2) + ' s' : ''); },
    columns: [{ key: 'L', label: 'Length (cm)', dp: 0 }, { key: 'm', label: 'Mass (g)', dp: 0 }, { key: 'a', label: 'Angle (°)', dp: 0 }, { key: 't10', label: 'Time for 10 swings (s)', dp: 2 }, { key: 'T', label: 'Period (s)', dp: 2 }],
    graph: { x: 'L', y: 'T', xLabel: 'Length of string (cm)', yLabel: 'Period (s)', groupBySeries: true, xMax: function () { return 100; }, yMax: function () { return 2.2; },
      series: function (p) { return p.m + ' g bob, ' + p.a + '°'; } },
    notes: 'Model: period = 2π√(L/g), with g = 9.81 N/kg and a small correction for wide swings. The stopwatch is started and stopped by hand, so each timing has a random error of about ±0.15 s. That is why you time 10 swings, and repeat each length.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, x = q(p), px = 300, py = 40, len = x.L * 2.7, th0 = x.a * Math.PI / 180;
      var th = s.t > 0 && s.t < 10 * s.T ? th0 * Math.cos(2 * Math.PI * s.t / s.T) : th0;
      A.bench(g);
      A.stand(g, { x: 138, top: 24, arms: [{ y: py, to: px + 14 }] });
      S('rect', { x: px - 10, y: py - 10, width: 20, height: 18, rx: 3, fill: '#4c5562' }, g);
      S('line', { x1: px, x2: px, y1: py, y2: py + len + 34, stroke: '#7E22CE', 'stroke-dasharray': '5 5', 'stroke-width': 1.5 }, g);
      S('path', { d: 'M' + px + ' ' + (py + 56) + 'A56 56 0 0 1 ' + (px + 56 * Math.sin(th0)) + ' ' + (py + 56 * Math.cos(th0)), fill: 'none', stroke: '#C2410C', 'stroke-width': 2.5 }, g);
      A.pill(g, px + 62 * Math.sin(th0 / 2) + 30, py + 72, x.a + '°', '#C2410C');
      var bx = px + len * Math.sin(th), by = py + len * Math.cos(th), br = 6 + Math.cbrt(x.m) * 1.6;
      if (s.t > 0 && s.t < 10 * s.T) [-1, 1].forEach(function (k) { S('circle', { cx: px + len * Math.sin(k * th0), cy: py + len * Math.cos(th0), r: br, fill: '#b87333', 'fill-opacity': 0.12 }, g); });
      S('line', { x1: px, y1: py, x2: bx, y2: by, stroke: '#334155', 'stroke-width': 1.6 }, g);
      S('circle', { cx: bx, cy: by, r: br, fill: '#b87333', filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: bx - br * 0.35, cy: by - br * 0.35, r: br * 0.35, fill: '#fff', 'fill-opacity': 0.45 }, g);
      A.pill(g, px, py + len + 52, x.L + ' cm string, ' + x.m + ' g bob', '#0E7490');
      var r = this.readings(s, p);
      A.meter(g, { x: 430, y: 100, w: 170, h: 96, text: (r.t10 != null ? r.t10 : s.t).toFixed(2) + ' s', label: 'stopwatch', size: 26 });
      A.pill(g, 515, 230, 'Swings: ' + r.swings + ' / 10', '#1F6FB2');
      S('text', { x: 515, y: 262, class: 'label', 'text-anchor': 'middle', style: 'font-size:12px' }, g).textContent = 'one swing = there and back';
    },

    particles: {
      title: 'Energy view', aria: 'Energy store bars for the pendulum',
      legend: [{ color: '#2f6fd6', label: 'Gravitational potential (height)' }, { color: '#e0803a', label: 'Kinetic (movement)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var x = q(p), th0 = x.a * Math.PI / 180, moving = s.t > 0 && s.t < 10 * s.T;
        var th = moving ? th0 * Math.cos(2 * Math.PI * s.t / s.T) : th0;
        var gp = (1 - Math.cos(th)) / (1 - Math.cos(th0)), ke = 1 - gp;
        var base = h - 50, H = h - 110;
        [[gp, '#2f6fd6', 'GPE'], [ke, '#e0803a', 'KE']].forEach(function (b, i) {
          var bx = 70 + i * 130;
          g.fillStyle = 'rgba(120,140,160,.15)'; g.fillRect(bx, base - H, 80, H);
          g.fillStyle = b[1]; g.fillRect(bx, base - H * b[0], 80, H * b[0]);
          g.fillStyle = '#556'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(b[2], bx + 40, base + 20);
        });
        g.strokeStyle = '#556'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(50, base - H); g.lineTo(w - 30, base - H); g.stroke(); g.setLineDash([]);
        g.textAlign = 'left'; g.fillText('total energy (stays the same, ignoring air resistance)', 40, base - H - 8);
        return moving ? 'At the ends of the swing the bob stops for an instant: all its energy is stored by its height. At the bottom it moves fastest: the energy is kinetic.'
          : 'Press Start to release the bob. A heavier bob stores more energy, but it also needs more force to speed up, so the timing does not change.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
