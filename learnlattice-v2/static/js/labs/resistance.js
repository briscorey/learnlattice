/* Lab: How does the length of a wire affect its resistance?
 * Wire clipped between crocodile clips at a chosen length, powered by a 1.5 V cell (0.5 ohm internal resistance)
 * with 0.1 ohm of leads and clips. R = rho L / A. Resistivity (ohm m): constantan 4.9e-7, nichrome 1.1e-6, copper 1.7e-8.
 * Ammeter and voltmeter read to 0.01; the ammeter goes off scale above 3.00 A.
 */
(function (root) {
  'use strict';
  var RHO = { constantan: 4.9e-7, nichrome: 1.1e-6, copper: 1.7e-8 }, E = 1.5, R_INT = 0.5, R_LEADS = 0.1;
  function wireR(mat, dmm, Lcm) { var A = Math.PI * Math.pow(dmm / 2000, 2); return RHO[mat] * (Lcm / 100) / A; }
  function circuit(mat, dmm, Lcm) { var R = wireR(mat, dmm, Lcm), I = E / (R_INT + R_LEADS + R); return { R: R, I: I, V: I * R }; }
  var MODEL = { RHO: RHO, wireR: wireR, circuit: circuit };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };

  root.LLLab.register('resistance', {
    title: 'Resistance of a wire',
    mode: 'steps',
    controls: [
      { id: 'L', label: 'Length of wire between the clips', type: 'range', min: 10, max: 100, step: 10, value: 50, unit: 'cm' },
      { id: 'mat', label: 'Wire', type: 'select', value: 'constantan', options: [{ v: 'constantan', label: 'Constantan' }, { v: 'nichrome', label: 'Nichrome' }, { v: 'copper', label: 'Copper' }] },
      { id: 'd', label: 'Thickness', type: 'select', value: '0.40', options: [{ v: '0.25', label: '0.25 mm (thin)' }, { v: '0.40', label: '0.40 mm (thick)' }] }
    ],
    init: function () { return {}; },
    act: function (s) { return s; },
    readings: function (s, p) {
      var c = circuit(p.mat, +p.d, +p.L), I = r2(c.I), V = r2(c.V), off = c.I > 3;
      return { mat: p.mat, d: +p.d, L: +p.L, V: V, I: off ? null : I, R: off || !I ? null : r2(V / I), note: off ? 'ammeter off scale' : V === 0 ? 'voltmeter reads 0.00' : '' };
    },
    readoutText: function (r) { return 'Voltmeter: ' + r.V.toFixed(2) + ' V  ·  Ammeter: ' + (r.I == null ? 'off scale' : r.I.toFixed(2) + ' A') + (r.R != null ? '  ·  R = V ÷ I = ' + r.R.toFixed(2) + ' Ω' : ''); },
    columns: [{ key: 'mat', label: 'Wire' }, { key: 'd', label: 'Thickness (mm)', dp: 2 }, { key: 'L', label: 'Length (cm)', dp: 0 }, { key: 'V', label: 'Voltage (V)', dp: 2 }, { key: 'I', label: 'Current (A)', dp: 2 }, { key: 'R', label: 'Resistance (Ω)', dp: 2 }],
    graph: { x: 'L', y: 'R', xLabel: 'Length of wire (cm)', yLabel: 'Resistance (Ω)', groupBySeries: true, xMax: function () { return 100; }, yMax: function () { return 10; },
      series: function (p) { return p.mat + ', ' + p.d + ' mm'; } },
    notes: 'Model: a 1.5 V cell, leads and clips of 0.1 Ω, meters reading to 0.01. Resistance is worked out as voltage ÷ current. Constantan is used in school because its resistance hardly changes as it warms; copper\'s resistance is too small for these meters to measure well.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var r = this.readings(s, p), L = +p.L, x0 = 80, x1 = 580, cx = x0 + (x1 - x0) * L / 100;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: x0 - 20, y: 250, width: x1 - x0 + 40, height: 26, fill: '#d9b77a', stroke: '#b08f52' }, g);
      for (var c = 0; c <= 100; c += 10) { var gx = x0 + (x1 - x0) * c / 100; S('line', { x1: gx, x2: gx, y1: 250, y2: 262, stroke: '#6b5a2e' }, g); S('text', { x: gx, y: 292, class: 'label', 'text-anchor': 'middle', style: 'font-size:11px' }, g).textContent = c; }
      S('line', { x1: x0, x2: x1, y1: 246, y2: 246, stroke: p.mat === 'copper' ? '#c87533' : '#9aa3ad', 'stroke-width': +p.d === 0.25 ? 2 : 3.5 }, g);
      [x0, cx].forEach(function (x) { S('path', { d: 'M' + (x - 8) + ' 232l8 14l8 -14z', fill: '#c0392b' }, g); });
      S('path', { d: 'M' + x0 + ' 232V170H220', fill: 'none', stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g);
      S('path', { d: 'M' + cx + ' 232V200H' + Math.max(cx, 420) + 'V170H380', fill: 'none', stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g);
      S('rect', { x: 220, y: 150, width: 160, height: 40, rx: 6, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('text', { x: 300, y: 176, class: 'value', 'text-anchor': 'middle' }, g).textContent = '1.5 V cell + ammeter';
      [[150, 'A', r.I == null ? 'OFF' : r.I.toFixed(2)], [450, 'V', r.V.toFixed(2)]].forEach(function (m) {
        S('rect', { x: m[0] - 50, y: 50, width: 100, height: 60, rx: 8, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
        S('rect', { x: m[0] - 40, y: 58, width: 80, height: 30, rx: 4, class: 'lcd' }, g);
        S('text', { x: m[0] + 34, y: 81, class: 'lcd-text', 'text-anchor': 'end', style: 'font-size:18px' }, g).textContent = m[2];
        S('text', { x: m[0], y: 104, class: 'label', 'text-anchor': 'middle' }, g).textContent = m[1] === 'A' ? 'Ammeter (A)' : 'Voltmeter (V)';
      });
      S('path', { d: 'M420 110V140M' + (x0 + 6) + ' 240C' + (x0 + 40) + ' 200 400 140 440 110M' + (cx - 6) + ' 240C' + (cx - 20) + ' 190 480 150 460 110', fill: 'none', stroke: 'var(--lab-muted)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g);
      S('text', { x: 330, y: 330, class: 'value', 'text-anchor': 'middle' }, g).textContent = r.R == null ? (r.note || '') : 'R = ' + r.R.toFixed(2) + ' Ω';
      S('text', { x: 330, y: 352, class: 'label', 'text-anchor': 'middle' }, g).textContent = L + ' cm of ' + p.mat + ', ' + p.d + ' mm';
    },

    particles: {
      title: 'Inside the wire',
      legend: [{ color: '#9aa3ad', label: 'Metal ions (fixed)' }, { color: '#2f6fd6', label: 'Electrons' }],
      init: function (p, w, h, r) { var es = []; for (var i = 0; i < 40; i++) es.push({ x: r() * w, y: 0, lane: r() }); return { es: es, r: r, hits: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var thick = +p.d === 0.40, top = thick ? 70 : 110, bot = thick ? h - 70 : h - 110, c = circuit(p.mat, +p.d, +p.L);
        var dense = p.mat === 'copper' ? 0.5 : p.mat === 'nichrome' ? 1.3 : 1, sp = Math.min(260, c.I * 60), r = P.r;
        g.fillStyle = 'rgba(154,163,173,.15)'; g.fillRect(0, top, w, bot - top);
        for (var x = 18; x < w; x += 34 / dense) for (var y = top + 16; y < bot; y += 30) { g.beginPath(); g.arc(x + ((y / 30) % 2) * 10, y, 7, 0, 6.283); g.fillStyle = '#9aa3ad'; g.fill(); }
        P.es.forEach(function (e) {
          e.x += sp * dt * (0.6 + r() * 0.8); if (e.x > w) e.x = 0;
          var y = top + 8 + e.lane * (bot - top - 16) + Math.sin(e.x / 9) * 4 * dense;
          g.beginPath(); g.arc(e.x, y, 4, 0, 6.283); g.fillStyle = '#2f6fd6'; g.fill();
        });
        g.fillStyle = '#556'; g.font = '12px sans-serif'; g.fillText((thick ? 'thick' : 'thin') + ' ' + p.mat + ' wire, current ' + r2(c.I).toFixed(2) + ' A', 8, top - 10);
        return 'Electrons bump into the metal ions as they move. A longer wire means more bumps, so more resistance. A thicker wire gives the electrons more room, so less resistance.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
