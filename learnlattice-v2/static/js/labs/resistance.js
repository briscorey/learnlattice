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
      var A = LLLab.art, r = this.readings(s, p), L = +p.L, x0 = 80, x1 = 580, cx = x0 + (x1 - x0) * L / 100;
      A.bench(g);
      // metre rule with the test wire
      S('rect', { x: x0 - 20, y: 250, width: x1 - x0 + 40, height: 30, rx: 4, fill: '#fde68a', stroke: '#ca8a04', filter: 'url(#ll-shadow)' }, g);
      for (var c = 0; c <= 100; c += 5) { var gx = x0 + (x1 - x0) * c / 100; S('line', { x1: gx, x2: gx, y1: 250, y2: 250 + (c % 10 ? 7 : 13), stroke: '#713f12' }, g); if (c % 10 === 0) S('text', { x: gx, y: 276, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:700;fill:#713f12' }, g).textContent = c; }
      var wc = p.mat === 'copper' ? '#c87533' : '#9aa3ad', ww = +p.d === 0.25 ? 2.2 : 4;
      S('line', { x1: x0, x2: x1, y1: 246, y2: 246, stroke: wc, 'stroke-width': ww + 1.5 }, g);
      S('line', { x1: x0, x2: x1, y1: 245, y2: 245, stroke: '#fff', 'stroke-width': 1, 'stroke-opacity': 0.5 }, g);
      // crocodile clips
      [[x0, '#111827'], [cx, '#e23b3b']].forEach(function (cl) { S('path', { d: 'M' + (cl[0] - 10) + ' 226l10 18l10 -18z', fill: cl[1] }, g); S('rect', { x: cl[0] - 7, y: 214, width: 14, height: 14, rx: 3, fill: cl[1] }, g); });
      // cell holder and meters
      S('rect', { x: 230, y: 150, width: 140, height: 40, rx: 10, fill: '#1e293b', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 240, y: 158, width: 90, height: 24, rx: 12, fill: '#C2410C' }, g);
      S('text', { x: 285, y: 175, 'text-anchor': 'middle', style: 'fill:#fff;font-size:12px;font-weight:800' }, g).textContent = '1.5 V cell';
      A.wire(g, x0, 214, 240, 190, '#111827'); A.wire(g, 360, 190, 150, 116, '#111827');
      A.wire(g, cx, 214, 470, 116, '#e23b3b'); A.wire(g, x0 + 20, 240, 430, 116, '#7E22CE');
      A.meter(g, { x: 80, y: 30, w: 140, h: 86, text: r.I == null ? 'OFF' : r.I.toFixed(2) + ' A', label: 'Ammeter', size: 22, col: '#1F6FB2' });
      A.meter(g, { x: 400, y: 30, w: 140, h: 86, text: r.V.toFixed(2) + ' V', label: 'Voltmeter', size: 22, col: '#7E22CE' });
      A.pill(g, 330, 320, L + ' cm of ' + p.mat + ' wire, ' + p.d + ' mm thick', '#A16207');
      if (r.R == null && r.note) A.pill(g, 330, 346, r.note, '#B91C1C');
    },

    particles: {
      focus: { x: 300, y: 246, r: 22 },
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
