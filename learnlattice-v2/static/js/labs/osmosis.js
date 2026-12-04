/* Lab: Osmosis in potato cylinders.
 * A cylinder (about 2.4 to 2.7 g) is left in sucrose solution. Final change in mass (illustrative):
 *   full change = 25% x tanh(2.2 x (0.30 - C))   (no change at about 0.30 mol/dm3, the potato's own concentration)
 *   share reached after time t: 1 - e^(-t / 40 min)
 * Each cylinder differs a little (+/- up to 1.5 percentage points), so repeats differ. Balance reads to 0.01 g.
 */
(function (root) {
  'use strict';
  var TIMES = { 30: 30, 120: 120, 1440: 1440 };
  function fullChange(C) { return 25 * Math.tanh(2.2 * (0.30 - C)); }
  function change(C, min) { return fullChange(C) * (1 - Math.exp(-min / 40)); }
  var MODEL = { fullChange: fullChange, change: change };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };

  root.LLLab.register('osmosis', {
    title: 'Osmosis in potato',
    mode: 'steps',
    controls: [
      { id: 'C', label: 'Sucrose solution', type: 'select', value: '0.0', options: ['0.0', '0.2', '0.4', '0.6', '0.8', '1.0'].map(function (c) { return { v: c, label: c + ' mol/dm³' + (c === '0.0' ? ' (pure water)' : '') }; }) },
      { id: 'min', label: 'Time in the solution', type: 'select', value: '30', options: [{ v: '30', label: '30 minutes' }, { v: '120', label: '2 hours' }, { v: '1440', label: 'Overnight (24 h)' }] }
    ],
    actions: [{ id: 'cut', label: 'Cut and weigh a new cylinder' }, { id: 'soak', label: 'Soak, blot dry and reweigh' }],
    canAct: function (s, id) { return id === 'cut' ? true : s.m0 != null && s.m1 == null; },
    init: function (p, r) { return { r: r, m0: null, m1: null, noise: 0 }; },
    act: function (s, id, p) {
      if (id === 'cut') return { r: s.r, m0: r2(2.4 + s.r() * 0.3), m1: null, noise: (s.r() * 2 - 1) * 1.5 };
      var pc = change(+p.C, TIMES[p.min]) + s.noise * (1 - Math.exp(-TIMES[p.min] / 40));
      return { r: s.r, m0: s.m0, m1: r2(s.m0 * (1 + pc / 100)), noise: s.noise };
    },
    readings: function (s, p) {
      var d = s.m1 == null || s.m0 == null ? null : r2(s.m1 - s.m0);
      return { C: +p.C, min: +p.min, m0: s.m0, m1: s.m1, d: d, pc: d == null ? null : Math.round(d / s.m0 * 1000) / 10 };
    },
    readoutText: function (r) { return r.m0 == null ? 'Cut a cylinder and weigh it.' : 'Start: ' + r.m0.toFixed(2) + ' g' + (r.m1 != null ? '  ·  End: ' + r.m1.toFixed(2) + ' g  ·  Change: ' + (r.pc > 0 ? '+' : '') + r.pc.toFixed(1) + '%' : '  ·  now soak it'); },
    columns: [{ key: 'C', label: 'Sucrose (mol/dm³)', dp: 1 }, { key: 'min', label: 'Time (min)', dp: 0 }, { key: 'm0', label: 'Start mass (g)', dp: 2 }, { key: 'm1', label: 'End mass (g)', dp: 2 }, { key: 'd', label: 'Change (g)', dp: 2 }, { key: 'pc', label: 'Change (%)', dp: 1 }],
    graph: { x: 'C', y: 'pc', xLabel: 'Sucrose concentration (mol/dm³)', yLabel: 'Change in mass (%)', groupBySeries: true, join: false, yMin: -25, xMax: function () { return 1; }, yMax: function () { return 20; },
      series: function (p) { return { 30: '30 minutes', 120: '2 hours', 1440: 'overnight' }[p.min]; } },
    notes: 'Illustrative model. Use % change, not g, because the cylinders start at different masses. Where the line of best fit crosses 0% is the sucrose concentration that matches the inside of the potato cells (about 0.3 mol/dm³ here; real potatoes vary).',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var C = +p.C, soaked = s.m1 != null, pc = soaked ? (s.m1 - s.m0) / s.m0 : 0;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('path', { d: 'M90 140v200q0 12 12 12h156q12 0 12-12v-200', class: 'glass' }, g);
      S('rect', { x: 92, y: 190, width: 176, height: 160, fill: '#cfe3f5', 'fill-opacity': 0.35 + C * 0.3 }, g);
      S('text', { x: 180, y: 130, class: 'label', 'text-anchor': 'middle' }, g).textContent = C.toFixed(1) + ' mol/dm³ sucrose';
      if (s.m0 != null) {
        var len = 90 * (1 + pc), wid = 26 * (1 + pc / 2);
        S('rect', { x: 180 - len / 2, y: 300 - wid / 2, width: len, height: wid, rx: 8, fill: pc < -0.05 ? '#d9c79a' : '#efe2b5', stroke: '#b8a46a', 'stroke-width': 2 }, g);
      }
      S('rect', { x: 360, y: 300, width: 220, height: 50, rx: 8, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('rect', { x: 440, y: 312, width: 126, height: 28, rx: 4, class: 'lcd' }, g);
      S('text', { x: 560, y: 334, class: 'lcd-text', 'text-anchor': 'end', style: 'font-size:19px' }, g).textContent = s.m0 == null ? '0.00 g' : (soaked ? s.m1 : s.m0).toFixed(2) + ' g';
      S('text', { x: 372, y: 331, class: 'label' }, g).textContent = 'Balance';
      if (soaked) {
        S('text', { x: 470, y: 180, class: 'value', 'text-anchor': 'middle', style: 'font-size:34px' }, g).textContent = (pc > 0 ? '+' : '') + (pc * 100).toFixed(1) + '%';
        S('text', { x: 470, y: 206, class: 'label', 'text-anchor': 'middle' }, g).textContent = pc > 0.005 ? 'gained water: firm and longer' : pc < -0.005 ? 'lost water: soft and bendy' : 'about the same';
      }
    },

    particles: {
      title: 'Membrane view',
      legend: [{ color: '#3b82c4', label: 'Water' }, { color: '#e0803a', label: 'Sucrose (too big to cross)' }],
      init: function (p, w, h, r) {
        var ps = [], C = +p.C, inside = 0.30;
        for (var i = 0; i < 70; i++) ps.push({ k: 'w', x: r() * w, y: r() * h });
        for (i = 0; i < Math.round(C * 20); i++) ps.push({ k: 's', side: 0, x: r() * (w / 2 - 20), y: r() * h });
        for (i = 0; i < Math.round(inside * 20); i++) ps.push({ k: 's', side: 1, x: w / 2 + 20 + r() * (w / 2 - 30), y: r() * h });
        return { ps: ps, r: r };
      },
      frame: function (P, s, p, dt, w, h, g) {
        var r = P.r, mid = w / 2, bias = Math.tanh(2.2 * (0.30 - +p.C)) * 0.35;
        g.fillStyle = 'rgba(46,139,87,.08)'; g.fillRect(mid, 0, w - mid, h);
        g.strokeStyle = '#2e8b57'; g.lineWidth = 4; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(mid, 0); g.lineTo(mid, h); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#556'; g.font = '12px sans-serif'; g.fillText('solution', 8, 14); g.fillText('potato cell', mid + 8, 14);
        P.ps.forEach(function (o) {
          var a = r() * 6.283; o.x += Math.cos(a) * 60 * dt; o.y += Math.sin(a) * 60 * dt;
          if (o.k === 'w') o.x += bias * 40 * dt;
          if (o.k === 's') o.x = o.side ? Math.max(mid + 10, Math.min(w - 8, o.x)) : Math.max(8, Math.min(mid - 10, o.x));
          if (o.k === 'w') { if (o.x < 6) o.x = w - 6; if (o.x > w - 6) o.x = 6; }
          o.y = Math.max(6, Math.min(h - 6, o.y));
          g.beginPath(); g.arc(o.x, o.y, o.k === 's' ? 8 : 3.5, 0, 6.283); g.fillStyle = o.k === 's' ? '#e0803a' : '#3b82c4'; g.fill();
        });
        var C = +p.C;
        return C < 0.25 ? 'The cell is more concentrated, so more water moves into the potato than out: it gains mass.'
          : C > 0.35 ? 'The solution is more concentrated, so more water moves out of the potato than in: it loses mass.'
            : 'Almost the same concentration on both sides: water moves in and out equally.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
