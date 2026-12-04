/* Lab: Electrolysis of copper(II) sulfate solution.
 * Mass of copper deposited on the cathode (Faraday): m = I t M / (2 F), M = 63.55 g/mol, F = 96485 C/mol.
 * Copper electrodes: the anode loses the same mass of copper that the cathode gains.
 * Graphite electrodes: the cathode still gains copper; the anode gives off oxygen and does not change mass.
 * Electrodes are washed, dried and weighed on a 0.01 g balance (+/- 0.01 g drying error).
 */
(function (root) {
  'use strict';
  var M = 63.55, F = 96485;
  function deposit(I, t) { return I * t * M / (2 * F); }
  var MODEL = { deposit: deposit };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };

  root.LLLab.register('electrolysis', {
    title: 'Electrolysis of copper sulfate',
    mode: 'timed', maxTime: 1200, recordOnDone: true,
    controls: [
      { id: 'I', label: 'Current', type: 'select', value: '0.4', options: [{ v: '0.2', label: '0.20 A' }, { v: '0.4', label: '0.40 A' }, { v: '0.6', label: '0.60 A' }] },
      { id: 'min', label: 'Time', type: 'select', value: '10', options: [{ v: '5', label: '5 minutes' }, { v: '10', label: '10 minutes' }, { v: '15', label: '15 minutes' }, { v: '20', label: '20 minutes' }] },
      { id: 'el', label: 'Electrodes', type: 'select', value: 'copper', options: [{ v: 'copper', label: 'Copper' }, { v: 'graphite', label: 'Graphite' }] }
    ],
    init: function (p, r) { return { t: 0, e1: Math.round(r() * 2 - 1) / 100, e2: Math.round(r() * 2 - 1) / 100 }; },
    step: function (s, dt) { return { t: s.t + dt, e1: s.e1, e2: s.e2 }; },
    done: function (s, p) { return s.t >= +p.min * 60; },
    readings: function (s, p) {
      var t = Math.min(s.t, +p.min * 60), m = deposit(+p.I, t), fin = s.t >= +p.min * 60;
      return { I: +p.I, min: +p.min, el: p.el, Q: Math.round(+p.I * t), cat: fin ? r2(m + s.e1) : null, an: fin ? (p.el === 'copper' ? r2(-m + s.e2) : r2(s.e2)) : null };
    },
    readoutText: function (r) { return 'Charge passed: ' + r.Q + ' C' + (r.cat != null ? '  ·  Cathode: +' + r.cat.toFixed(2) + ' g  ·  Anode: ' + (r.an > 0 ? '+' : '') + r.an.toFixed(2) + ' g' : '  ·  electrodes are weighed at the end'); },
    columns: [{ key: 'el', label: 'Electrodes' }, { key: 'I', label: 'Current (A)', dp: 2 }, { key: 'min', label: 'Time (min)', dp: 0 }, { key: 'Q', label: 'Charge (C)', dp: 0 }, { key: 'cat', label: 'Cathode change (g)', dp: 2 }, { key: 'an', label: 'Anode change (g)', dp: 2 }],
    graph: { x: 'Q', y: 'cat', xLabel: 'Charge passed (C)', yLabel: 'Mass gained by the cathode (g)', groupBySeries: true, join: false, xMax: function () { return 720; }, yMax: function () { return 0.25; },
      series: function (p) { return p.el + ' electrodes'; } },
    notes: 'Model uses Faraday\'s law: each copper ion needs 2 electrons, so 1 C deposits about 0.00033 g of copper. Electrodes are weighed after washing and drying, to 0.01 g. Charge = current × time in seconds.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, on = s.t > 0 && s.t < +p.min * 60, m = deposit(+p.I, Math.min(s.t, +p.min * 60)), i;
      A.bench(g);
      var blue = p.el === 'graphite' ? Math.max(0.15, 0.62 - m * 1.2) : 0.62, elc = p.el === 'copper' ? '#c87533' : '#3a3f46';
      var aw = p.el === 'copper' ? Math.max(8, 18 - m * 30) : 18;
      A.beaker(g, { x: 220, y: 358, w: 230, h: 200, level: 0.78, col: '#2f7fd6', op: blue, inside: function () {
        S('rect', { x: 150 - m * 20, y: 120, width: 18 + m * 40, height: 214, rx: 2, fill: elc }, g);
        S('rect', { x: 152 - m * 20, y: 124, width: 4, height: 206, fill: '#fff', 'fill-opacity': 0.25 }, g);
        if (m > 0.005) S('rect', { x: 150 - m * 20, y: 200, width: 18 + m * 40, height: 134, rx: 2, fill: '#d9825b', 'fill-opacity': 0.95 }, g);
        S('rect', { x: 280, y: 120, width: aw, height: 214, rx: 2, fill: elc }, g);
        if (on && p.el === 'graphite') A.bubbles(g, { x0: 278, x1: 304, y0: 330, y1: 210, n: 12, t: s.t / 2, seed: 4 });
      } });
      // power pack with ammeter
      S('rect', { x: 380, y: 60, width: 200, height: 120, rx: 16, fill: '#1F6FB2', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 396, y: 74, width: 168, height: 46, rx: 8, fill: '#0f1a12' }, g);
      S('text', { x: 480, y: 106, 'text-anchor': 'middle', class: 'lcd-text' }, g).textContent = (on ? (+p.I).toFixed(2) : '0.00') + ' A';
      S('circle', { cx: 420, cy: 150, r: 11, fill: '#111827' }, g); S('circle', { cx: 540, cy: 150, r: 11, fill: '#e23b3b' }, g);
      S('text', { x: 420, y: 155, 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:800' }, g).textContent = '−';
      S('text', { x: 540, y: 155, 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:800' }, g).textContent = '+';
      S('circle', { cx: 560, cy: 86, r: 5, fill: on ? '#4ade80' : '#374151', filter: on ? 'url(#ll-glow)' : null }, g);
      S('path', { d: 'M159 120C159 40 420 40 420 139', fill: 'none', stroke: '#94a3b8', 'stroke-width': 5.5 }, g);
      S('path', { d: 'M159 120C159 40 420 40 420 139', fill: 'none', stroke: '#1e293b', 'stroke-width': 3.5 }, g);
      S('path', { d: 'M289 120C289 20 540 10 540 139', fill: 'none', stroke: '#e23b3b', 'stroke-width': 3.5 }, g);
      S('rect', { x: 150, y: 112, width: 18, height: 10, rx: 3, fill: '#111827' }, g); S('rect', { x: 280, y: 112, width: 18, height: 10, rx: 3, fill: '#e23b3b' }, g);
      A.tag(g, 150 - m * 20, 250, 60, 170, 'cathode (−)', '#475569');
      A.tag(g, 298, 250, 380, 240, 'anode (+)', '#B91C1C');
      A.tag(g, 200, 330, 380, 300, 'CuSO₄ solution', '#1F6FB2');
      A.stopwatch(g, 566, 358, Math.min(s.t, +p.min * 60));
    },

    particles: {
      focus: { x: 162, y: 290, r: 24 },
      legend: [{ color: '#3b82c4', label: 'Cu²⁺ ion' }, { color: '#c87533', label: 'Copper atom' }, { color: '#e03a3a', label: 'Oxygen (graphite anode)' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 18; i++) ps.push({ x: 60 + r() * (w - 120), y: 20 + r() * (h - 40) }); return { ps: ps, dep: 0, r: r, o: [] }; },
      frame: function (P, s, p, dt, w, h, g) {
        var on = s.t > 0 && s.t < +p.min * 60, r = P.r, sp = 30 * +p.I / 0.4;
        g.fillStyle = '#c87533'; g.fillRect(0, 0, 26 + P.dep, h); g.fillStyle = p.el === 'copper' ? '#c87533' : '#444'; g.fillRect(w - 26, 0, 26, h);
        g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText('−', 9, 16); g.fillText('+', w - 17, 16);
        P.ps.forEach(function (o) {
          o.x += (on ? -sp : 0) * dt + (r() - 0.5) * 8; o.y += (r() - 0.5) * 8;
          o.y = Math.max(8, Math.min(h - 8, o.y));
          if (o.x < 34 + P.dep) { P.dep = Math.min(30, P.dep + 0.15); o.x = w - 40; if (p.el === 'graphite') P.o.push({ x: w - 34, y: o.y }); }
          g.beginPath(); g.arc(o.x, o.y, 6, 0, 6.283); g.fillStyle = '#3b82c4'; g.fill();
          g.fillStyle = '#fff'; g.font = '9px sans-serif'; g.fillText('2+', o.x - 5, o.y + 3);
        });
        P.o = P.o.filter(function (b) { b.y -= 50 * dt; g.beginPath(); g.arc(b.x, b.y, 4, 0, 6.283); g.fillStyle = '#e03a3a'; g.fill(); return b.y > 0; });
        return 'Cu²⁺ ions are attracted to the negative cathode. Each gains 2 electrons and becomes a copper atom, so the cathode gets heavier. ' +
          (p.el === 'copper' ? 'Copper atoms at the anode lose electrons and dissolve, so the solution stays blue.' : 'At a graphite anode, oxygen is given off and the blue colour slowly fades.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
