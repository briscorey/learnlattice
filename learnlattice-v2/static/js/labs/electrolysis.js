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
      var on = s.t > 0 && s.t < +p.min * 60, m = deposit(+p.I, Math.min(s.t, +p.min * 60));
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('path', { d: 'M110 160v180q0 12 12 12h196q12 0 12-12v-180', class: 'glass' }, g);
      var blue = p.el === 'graphite' ? Math.max(0.15, 0.6 - m * 1.2) : 0.6;
      S('rect', { x: 112, y: 190, width: 216, height: 160, fill: '#3b82c4', 'fill-opacity': blue }, g);
      var elc = p.el === 'copper' ? '#c87533' : '#444';
      S('rect', { x: 150 - m * 20, y: 120, width: 18 + m * 40, height: 200, fill: elc }, g);
      if (m > 0.005) S('rect', { x: 150 - m * 20, y: 190, width: 18 + m * 40, height: 130, fill: '#d9825b', 'fill-opacity': 0.9 }, g);
      var aw = p.el === 'copper' ? Math.max(8, 18 - m * 30) : 18;
      S('rect', { x: 280, y: 120, width: aw, height: 200, fill: elc }, g);
      if (on && p.el === 'graphite') for (var i = 0; i < 10; i++) S('circle', { cx: 278 + (i * 7 % 22), cy: 320 - ((s.t * 30 + i * 23) % 120), r: 2.5, fill: 'none', stroke: '#fff' }, g);
      S('text', { x: 159, y: 112, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'cathode (−)';
      S('text', { x: 289, y: 112, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'anode (+)';
      S('path', { d: 'M159 120V70H260M289 120V70H340', fill: 'none', stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g);
      S('rect', { x: 260, y: 50, width: 80, height: 40, rx: 6, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('text', { x: 300, y: 76, class: 'value', 'text-anchor': 'middle' }, g).textContent = (on ? p.I : '0.0') + ' A';
      var left = Math.max(0, +p.min * 60 - s.t);
      S('text', { x: 500, y: 150, class: 'value', 'text-anchor': 'middle', style: 'font-size:32px' }, g).textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
      S('text', { x: 500, y: 176, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'time left';
      S('text', { x: 500, y: 220, class: 'value', 'text-anchor': 'middle' }, g).textContent = Math.round(+p.I * Math.min(s.t, +p.min * 60)) + ' C';
      S('text', { x: 500, y: 244, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'charge passed';
    },

    particles: {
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
