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
      var h = +p.h, x0 = 80, x1 = 540, yb = 340, yt = yb - h * 5, T = time(h), f = Math.min(1, 0.5 * accel(h) * s.t * s.t / L);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('path', { d: 'M' + x0 + ' ' + yt + 'L' + x1 + ' ' + yb + 'L' + x0 + ' ' + yb + 'z', fill: '#d9b77a', stroke: '#b08f52' }, g);
      S('rect', { x: x0 - 20, y: yt, width: 20, height: yb - yt, fill: '#9aa3ad' }, g);
      var bx = x0 + f * (x1 - x0), by = yt + f * (yb - yt) - 12;
      S('circle', { cx: bx, cy: by, r: 12, fill: '#c0392b' }, g);
      if (p.timer === 'gates') [x0 + 20, x1 - 20].forEach(function (gx) { var gy = yt + (gx - x0) / (x1 - x0) * (yb - yt); S('path', { d: 'M' + (gx - 3) + ' ' + gy + 'v-50h6v50', fill: 'none', stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g); });
      S('text', { x: x0 - 30, y: (yt + yb) / 2, class: 'label', 'text-anchor': 'end' }, g).textContent = h + ' cm';
      var r = this.readings(s, p);
      S('text', { x: 520, y: 120, class: 'value', 'text-anchor': 'middle', style: 'font-size:32px' }, g).textContent = (r.t != null ? r.t : Math.min(s.t, T)).toFixed(2) + ' s';
      S('text', { x: 520, y: 146, class: 'label', 'text-anchor': 'middle' }, g).textContent = r.t == null ? 'rolling\u2026' : p.timer === 'hand' ? 'your stopwatch reading' : 'light gate reading';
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
