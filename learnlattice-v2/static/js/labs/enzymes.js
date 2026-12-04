/* Lab: How does temperature affect the enzyme catalase?
 * Potato catalase breaks down hydrogen peroxide: 2H2O2 -> 2H2O + O2. 5 cm3 of 3% H2O2 (0.0044 mol) gives up to
 * 0.0022 mol O2, about 53 cm3 at room conditions. Oxygen is collected in a gas syringe for 60 s.
 * Activity (illustrative): 2^((T - 20) / 10) for faster collisions x 1 / (1 + e^((T - 50) / 3)) for the share of
 * enzyme not yet denatured, x a pH factor exp(-((pH - 7) / 1.5)^2 / 2). Volume = 53 x (1 - e^(-k t)), k = 0.004 x activity.
 */
(function (root) {
  'use strict';
  var VMAX = 0.0044 / 2 * 24000;
  function active(T) { return 1 / (1 + Math.exp((T - 50) / 3)); }
  function activity(T, pH) { return Math.pow(2, (T - 20) / 10) * active(T) * Math.exp(-Math.pow((pH - 7) / 1.5, 2) / 2); }
  function volume(T, pH, t) { return VMAX * (1 - Math.exp(-0.004 * activity(T, pH) * t)); }
  var MODEL = { VMAX: VMAX, active: active, activity: activity, volume: volume };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('enzymes', {
    title: 'Enzymes and temperature',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'T', label: 'Temperature of the water bath', type: 'range', min: 10, max: 70, step: 10, value: 30, unit: '°C' },
      { id: 'pH', label: 'pH of the buffer', type: 'select', value: '7', options: [{ v: '4', label: 'pH 4' }, { v: '7', label: 'pH 7' }, { v: '10', label: 'pH 10' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s, p) { return { T: +p.T, pH: +p.pH, time: Math.round(s.t), vol: Math.round(volume(+p.T, +p.pH, s.t)) }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s of 60  ·  Oxygen collected: ' + r.vol + ' cm³'; },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'pH', label: 'pH', dp: 0 }, { key: 'vol', label: 'Oxygen in 60 s (cm³)', dp: 0 }],
    graph: { x: 'T', y: 'vol', xLabel: 'Temperature (°C)', yLabel: 'Oxygen collected in 60 s (cm³)', groupBySeries: true, xMax: function () { return 70; }, yMax: function () { return 40; },
      series: function (p) { return 'pH ' + p.pH; } },
    notes: 'Illustrative model of potato catalase: activity rises with temperature until the enzyme starts to denature (about 45 °C here), then falls fast. Real optimum temperatures vary with the source of the enzyme. Leave the potato and peroxide in the water bath for 5 minutes before mixing so both are at the test temperature.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var T = +p.T, v = volume(T, +p.pH, s.t), act = activity(T, +p.pH) * (s.t > 0 && s.t < 60 ? 1 : 0);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: 60, y: 200, width: 220, height: 150, rx: 8, fill: T >= 50 ? '#f6c9b5' : T <= 20 ? '#d6e9f7' : '#e8eef2', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('text', { x: 170, y: 370 - 4, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'water bath ' + T + ' °C';
      S('path', { d: 'M140 160v170q0 12 12 12h36q12 0 12-12v-170', class: 'glass' }, g);
      S('rect', { x: 142, y: 270, width: 56, height: 70, fill: '#cfe3f5', 'fill-opacity': 0.7 }, g);
      for (var i = 0; i < 4; i++) S('rect', { x: 150 + i * 11, y: 318 - i * 4, width: 9, height: 9, rx: 2, fill: '#e9d9a8', stroke: '#b9a26a' }, g);
      var nb = Math.min(25, Math.round(act * 5)), rb = LLLab.rng(2);
      for (i = 0; i < nb; i++) { var ph = (s.t * (1 + rb()) + rb()) % 1; S('circle', { cx: 148 + rb() * 44, cy: 330 - ph * 60, r: 2.5, fill: 'none', stroke: '#fff', 'stroke-width': 1.3 }, g); }
      S('rect', { x: 150, y: 140, width: 40, height: 20, rx: 3, fill: '#8b5a2b' }, g);
      S('path', { d: 'M178 140V110H330', fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 5 }, g);
      var sx = 330, sw = 250; S('rect', { x: sx, y: 92, width: sw, height: 36, rx: 6, class: 'glass' }, g);
      for (i = 0; i <= 60; i += 10) { var gx = sx + 10 + i / 60 * (sw - 20); S('line', { x1: gx, x2: gx, y1: 92, y2: 104, stroke: 'var(--lab-muted)' }, g); S('text', { x: gx, y: 86, class: 'label', 'text-anchor': 'middle' }, g).textContent = i; }
      var px = sx + 10 + v / 60 * (sw - 20); S('rect', { x: px, y: 95, width: 6, height: 30, fill: 'var(--lab-muted)' }, g); S('rect', { x: px + 6, y: 107, width: sw + 10, height: 6, fill: 'var(--lab-muted)' }, g);
      S('text', { x: 455, y: 200, class: 'value', 'text-anchor': 'middle', style: 'font-size:34px' }, g).textContent = Math.round(v) + ' cm³';
      S('text', { x: 455, y: 226, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'oxygen collected';
      S('text', { x: 455, y: 270, class: 'value', 'text-anchor': 'middle' }, g).textContent = Math.max(0, 60 - Math.floor(s.t)) + ' s left';
    },

    particles: {
      title: 'Enzyme view',
      legend: [{ color: '#2e8b57', label: 'Catalase (enzyme)' }, { color: '#e0803a', label: 'Hydrogen peroxide' }, { color: '#e03a3a', label: 'Oxygen' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 14; i++) ps.push({ x: r() * w, y: r() * h, a: r() * 6.28 }); return { ps: ps, r: r, out: [] }; },
      frame: function (P, s, p, dt, w, h, g) {
        var T = +p.T, den = 1 - active(T), cx = w / 2, cy = h / 2, r = P.r, sp = 30 * Math.pow(2, (T - 20) / 20);
        g.fillStyle = '#2e8b57'; g.beginPath();
        var notch = 0.5 * (1 - den);
        for (var a = notch; a <= 6.283 - notch; a += 0.1) { var rad = 50 + den * 10 * Math.sin(a * 5 + s.t * 3); g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); }
        if (den < 0.5) g.lineTo(cx + 18, cy); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText(den > 0.5 ? 'denatured' : 'active site →', cx - 8, cy + 4);
        P.ps.forEach(function (o) {
          o.a += (r() - 0.5) * 0.6; o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
          if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < 8 || o.y > h - 8) o.a = -o.a;
          o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(8, Math.min(h - 8, o.y));
          var dx = o.x - (cx + 56), dy = o.y - cy;
          if (den < 0.5 && dx * dx + dy * dy < 400 && r() < 0.5 * Math.exp(-Math.pow((+p.pH - 7) / 1.5, 2) / 2)) { P.out.push({ x: o.x, y: o.y, life: 1 }); o.x = r() < 0.5 ? 8 : w - 8; o.y = r() * h; }
          g.beginPath(); g.arc(o.x, o.y, 6, 0, 6.283); g.fillStyle = '#e0803a'; g.fill();
        });
        P.out = P.out.filter(function (b) { b.life -= dt; b.y -= 40 * dt; g.beginPath(); g.arc(b.x, b.y, 5, 0, 6.283); g.fillStyle = '#e03a3a'; g.fill(); return b.life > 0; });
        g.textAlign = 'left';
        return den > 0.5 ? 'Too hot: the enzyme has changed shape (denatured), so the substrate no longer fits the active site.'
          : 'Substrate molecules that bump into the active site are broken down into water and oxygen. Warmer means more collisions each second.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
