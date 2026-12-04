/* Lab: Speed of a ball rolling down a ramp.
 * A solid ball rolls 1.00 m down a straight ramp. For a ball rolling without slipping, a = (5/7) g sin(theta),
 * g = 9.8 N/kg, sin(theta) = height / 1.00 m. Time t = sqrt(2 L / a); average speed = L / t.
 * Timing: hand stopwatch (random error, standard deviation 0.15 s) or light gates (to 0.01 s).
 */
(function (root) {
  'use strict';
  var L = 1.0, G = 9.8;
  function accel(hcm) { return 5 / 7 * G * (hcm / 100) / L; }
  function time(hcm) { return Math.sqrt(2 * L / accel(hcm)); }
  function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var MODEL = { accel: accel, time: time };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('ramp', {
    title: 'Speed down a ramp',
    mode: 'timed', maxTime: 10, recordOnDone: true,
    controls: [
      { id: 'h', label: 'Height of the top of the ramp', type: 'range', min: 5, max: 50, step: 5, value: 20, unit: 'cm' },
      { id: 'timer', label: 'Timing with', type: 'select', value: 'hand', options: [{ v: 'hand', label: 'Hand stopwatch' }, { v: 'gates', label: 'Light gates' }] }
    ],
    init: function (p, r) { return { t: 0, err: p.timer === 'hand' ? gauss(r) * 0.15 : 0 }; },
    step: function (s, dt) { return { t: s.t + dt, err: s.err }; },
    done: function (s, p) { return s.t >= time(+p.h); },
    readings: function (s, p) {
      var T = time(+p.h), fin = s.t >= T, meas = fin ? Math.round(Math.max(0.1, T + s.err) * 100) / 100 : null;
      return { h: +p.h, timer: p.timer === 'hand' ? 'stopwatch' : 'light gates', t: meas, v: meas ? Math.round(L / meas * 100) / 100 : null };
    },
    readoutText: function (r) { return r.t == null ? 'Ball rolling…' : 'Time for 1.00 m: ' + r.t.toFixed(2) + ' s  ·  Average speed: ' + r.v.toFixed(2) + ' m/s'; },
    columns: [{ key: 'h', label: 'Height (cm)', dp: 0 }, { key: 'timer', label: 'Timed with' }, { key: 't', label: 'Time for 1.00 m (s)', dp: 2 }, { key: 'v', label: 'Average speed (m/s)', dp: 2 }],
    graph: { x: 'h', y: 'v', xLabel: 'Height of ramp (cm)', yLabel: 'Average speed (m/s)', groupBySeries: true, xMax: function () { return 50; }, yMax: function () { return 1.5; },
      series: function (p) { return p.timer === 'hand' ? 'hand stopwatch' : 'light gates'; } },
    notes: 'Model: a solid ball rolling without slipping down a 1.00 m ramp (a = 5/7 g sin θ). A hand stopwatch adds a random error of about ±0.15 s each time; light gates read to 0.01 s. Compare how much the two methods scatter.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, h = +p.h, x0 = 80, x1 = 540, yb = 350, yt = yb - h * 5, T = time(h), f = Math.min(1, 0.5 * accel(h) * s.t * s.t / L), i;
      A.bench(g);
      for (i = 0; i < Math.ceil((yb - yt) / 20); i++) S('rect', { x: x0 - 34, y: yb - 20 * (i + 1), width: 34, height: 19, rx: 2, fill: ['#C2410C', '#1F6FB2', '#15803D', '#7E22CE'][i % 4], 'fill-opacity': 0.85 }, g);
      S('path', { d: 'M' + x0 + ' ' + yt + 'L' + x1 + ' ' + yb + 'L' + x0 + ' ' + yb + 'z', fill: '#e3c48c', stroke: '#b08f52', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M' + x0 + ' ' + yt + 'L' + x1 + ' ' + yb, stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.6 }, g);
      for (i = 1; i < 5; i++) S('line', { x1: x0 + i * 20, y1: yt + i * 20 * (yb - yt) / (x1 - x0) + 6, x2: x0 + i * 20 + 200, y2: yb - 6, stroke: '#c9a36a', 'stroke-width': 1, opacity: 0.6 }, g);
      var bx = x0 + f * (x1 - x0), by = yt + f * (yb - yt) - 12;
      S('circle', { cx: bx, cy: by, r: 12, fill: '#e23b3b', filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: bx - 4, cy: by - 4, r: 4, fill: '#fff', 'fill-opacity': 0.6 }, g);
      if (p.timer === 'gates') [x0 + 24, x1 - 24].forEach(function (gx) {
        var gy = yt + (gx - x0) / (x1 - x0) * (yb - yt);
        S('rect', { x: gx - 16, y: gy - 64, width: 6, height: 62, rx: 2, fill: '#334155' }, g); S('rect', { x: gx + 10, y: gy - 64, width: 6, height: 62, rx: 2, fill: '#334155' }, g);
        S('rect', { x: gx - 16, y: gy - 68, width: 32, height: 8, rx: 3, fill: '#334155' }, g);
        S('line', { x1: gx - 10, x2: gx + 10, y1: gy - 20, y2: gy - 20, stroke: '#ef4444', 'stroke-width': 2, filter: 'url(#ll-glow)' }, g);
      });
      A.pill(g, x0 - 17, yt - 20, h + ' cm', '#A16207');
      var r = this.readings(s, p), shown = (r.t != null ? r.t : Math.min(s.t, T)).toFixed(2) + ' s';
      A.meter(g, { x: 430, y: 60, w: 170, h: 96, text: shown, label: p.timer === 'hand' ? 'hand stopwatch' : 'light gate timer', size: 26, col: p.timer === 'hand' ? '#1d2735' : '#1F6FB2' });
      A.pill(g, 515, 180, r.t == null ? 'rolling…' : 'stopped at the bottom', r.t == null ? '#0E7490' : '#15803D');
    },

    particles: {
      title: 'Energy view',
      legend: [{ color: '#2f6fd6', label: 'Gravitational potential' }, { color: '#e0803a', label: 'Kinetic (movement)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var f = Math.min(1, 0.5 * accel(+p.h) * s.t * s.t / L), base = h - 50, H = (h - 110) * (+p.h / 50);
        [[1 - f, '#2f6fd6', 'GPE'], [f, '#e0803a', 'KE']].forEach(function (b, i) {
          var bx = 70 + i * 130; g.fillStyle = 'rgba(120,140,160,.15)'; g.fillRect(bx, base - (h - 110), 80, h - 110);
          g.fillStyle = b[1]; g.fillRect(bx, base - H * b[0], 80, H * b[0]); g.fillStyle = '#556'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(b[2], bx + 40, base + 20);
        });
        g.textAlign = 'left';
        return 'A higher ramp stores more gravitational potential energy at the top, so the ball has more kinetic energy, and more speed, at the bottom.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
