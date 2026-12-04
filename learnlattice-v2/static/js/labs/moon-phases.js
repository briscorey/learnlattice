/* Lab: Phases of the Moon (model).
 * The Moon orbits Earth once every 29.5 days (synodic month). Sunlight comes from the left.
 * Phase angle a = 360 x day / 29.5 (0 at new moon). Fraction of the disc lit, seen from Earth = (1 - cos a) / 2.
 * Shapes are drawn as seen from the Northern Hemisphere (waxing Moon lit on the right).
 */
(function (root) {
  'use strict';
  var P = 29.5;
  function lit(day) { return (1 - Math.cos(2 * Math.PI * day / P)) / 2; }
  function phase(day) {
    // the four main phases last about a day either side; the rest are the in-between shapes
    var d = ((day % P) + P) % P, q = P / 4;
    if (d < 1 || d > P - 1) return 'New moon';
    if (Math.abs(d - q) < 1) return 'First quarter';
    if (Math.abs(d - 2 * q) < 1) return 'Full moon';
    if (Math.abs(d - 3 * q) < 1) return 'Third quarter';
    return d < q ? 'Waxing crescent' : d < 2 * q ? 'Waxing gibbous' : d < 3 * q ? 'Waning gibbous' : 'Waning crescent';
  }
  var MODEL = { lit: lit, phase: phase, P: P };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function moonShape(g, cx, cy, R, day, dark, light) {
    var a = 2 * Math.PI * (day / P), f = Math.cos(a), waxing = Math.sin(a) >= 0;
    g.fillStyle = dark; g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.fill();
    g.fillStyle = light; g.beginPath();
    var s = waxing ? 1 : -1;
    g.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, s < 0);
    g.ellipse(cx, cy, Math.abs(f) * R, R, 0, Math.PI / 2, -Math.PI / 2, (f > 0) === (s > 0));
    g.fill();
  }

  root.LLLab.register('moon-phases', {
    title: 'Phases of the Moon',
    mode: 'timed', maxTime: 29.5, autoRecordEvery: 2,
    controls: [],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s) { return { day: Math.round(s.t * 2) / 2, phase: phase(s.t), lit: Math.round(lit(s.t) * 100) }; },
    readoutText: function (r) { return 'Day ' + r.day.toFixed(1) + '  ·  ' + r.phase + '  ·  ' + r.lit + '% of the disc lit'; },
    columns: [{ key: 'day', label: 'Day', dp: 1 }, { key: 'phase', label: 'Phase' }, { key: 'lit', label: 'Disc lit (%)', dp: 0 }],
    graph: { x: 'day', y: 'lit', xLabel: 'Day of the lunar cycle', yLabel: 'Disc lit, seen from Earth (%)', xMax: function () { return 30; }, yMax: function () { return 100; },
      series: function () { return 'Moon'; } },
    notes: 'Model: one lunar cycle takes 29.5 days; one second here is one day at speed ×1. The Moon is always half lit by the Sun; the phase is how much of that lit half faces Earth. Shapes are as seen from the Northern Hemisphere (south of the equator they appear flipped).',

    bench: function (g, s) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var cx = 330, cy = 200, R = 140, a = 2 * Math.PI * s.t / P;
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: '#0f1729' }, g);
      var st = LLLab.rng(21);
      for (var k = 0; k < 70; k++) S('circle', { cx: st() * 640, cy: st() * 380, r: st() * 1.4 + 0.3, fill: '#fff', 'fill-opacity': 0.3 + st() * 0.6 }, g);
      S('circle', { cx: -40, cy: 200, r: 90, fill: '#ffd84d', filter: 'url(#ll-glow)' }, g);
      S('circle', { cx: -40, cy: 200, r: 70, fill: '#fff3b0' }, g);
      for (var i = 0; i < 6; i++) { var yy = 80 + i * 50; S('line', { x1: 6, x2: 56, y1: yy, y2: yy, stroke: '#ffd84d', 'stroke-width': 2 }, g); S('path', { d: 'M54 ' + (yy - 5) + 'l10 5l-10 5z', fill: '#ffd84d' }, g); }
      S('text', { x: 10, y: 60, style: 'fill:#ffd84d;font-size:13px' }, g).textContent = 'sunlight →';
      S('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: '#33415c', 'stroke-dasharray': '4 6' }, g);
      S('circle', { cx: cx, cy: cy, r: 26, fill: '#2f6fd6' }, g);
      S('path', { d: 'M' + cx + ' ' + (cy - 26) + 'a26 26 0 0 1 0 52z', fill: '#081020', opacity: 0.55 }, g);
      // Moon goes anticlockwise; new moon between Earth and Sun (left)
      var mx = cx - R * Math.cos(a), my = cy + R * Math.sin(a);
      S('circle', { cx: mx, cy: my, r: 16, fill: '#c9ccd1' }, g);
      S('path', { d: 'M' + mx + ' ' + (my - 16) + 'a16 16 0 0 1 0 32z', fill: '#2a3142' }, g);
      S('line', { x1: cx, y1: cy, x2: mx, y2: my, stroke: '#4b5a7a', 'stroke-dasharray': '3 4' }, g);
      S('text', { x: cx, y: 388, style: 'fill:#94a3b8;font-size:12px', 'text-anchor': 'middle' }, g).textContent = 'View from above the North Pole (not to scale)';
    },

    particles: {
      title: 'Seen from Earth',
      legend: [{ color: '#e8e6df', label: 'Lit part' }, { color: '#2a3142', label: 'Dark part' }],
      init: function () { return {}; },
      frame: function (P2, s, p, dt, w, h, g) {
        g.fillStyle = '#0f1729'; g.fillRect(0, 0, w, h);
        moonShape(g, w / 2, h / 2 - 10, 100, s.t, '#2a3142', '#e8e6df');
        g.fillStyle = '#cbd5e1'; g.font = '14px sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(lit(s.t) * 100) + '% lit', w / 2, h - 18); g.textAlign = 'left';
        return 'Half of the Moon is always lit by the Sun. As the Moon orbits, we see different amounts of the lit half: none at new moon, all of it at full moon.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
