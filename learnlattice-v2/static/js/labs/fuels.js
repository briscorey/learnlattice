/* Lab: Which alcohol fuel releases the most energy per gram?
 * A spirit burner heats 100 cm3 (100 g) of water in a copper can until it is 20 degC warmer.
 * Energy of combustion (kJ/g, data book values): methanol 22.7, ethanol 29.7, propan-1-ol 33.6, butan-1-ol 36.1.
 * Only part of the energy reaches the water: 30% with no draught shield, 45% with one (illustrative).
 * Fuel burns at about 0.02 g/s. Balance reads to 0.01 g; thermometer to 0.5 degC.
 * Measured energy per gram = 100 g x 4.18 J/g degC x temperature rise / mass of fuel burned.
 */
(function (root) {
  'use strict';
  var FUEL = { methanol: { kj: 22.7, c: 1 }, ethanol: { kj: 29.7, c: 2 }, propanol: { kj: 33.6, c: 3 }, butanol: { kj: 36.1, c: 4 } };
  var EFF = { no: 0.30, yes: 0.45 }, RATE = 0.02, WATER = 100, C = 4.18, RISE = 20;
  function burned(fuel, shield) { return WATER * C * RISE / (FUEL[fuel].kj * 1000 * EFF[shield]); }
  var MODEL = { FUEL: FUEL, EFF: EFF, burned: burned };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('fuels', {
    title: 'Energy from fuels',
    mode: 'timed', maxTime: 200, recordOnDone: true,
    controls: [
      { id: 'fuel', label: 'Fuel in the spirit burner', type: 'select', value: 'ethanol', options: [{ v: 'methanol', label: 'Methanol' }, { v: 'ethanol', label: 'Ethanol' }, { v: 'propanol', label: 'Propan-1-ol' }, { v: 'butanol', label: 'Butan-1-ol' }] },
      { id: 'shield', label: 'Draught shield', type: 'select', value: 'no', options: [{ v: 'no', label: 'None' }, { v: 'yes', label: 'Yes, around the can' }] }
    ],
    init: function (p, r) { return { t: 0, start: Math.round((180 + r() * 15) * 100) / 100 }; },
    step: function (s, dt) { return { t: s.t + dt, start: s.start }; },
    done: function (s, p) { return s.t * RATE >= burned(p.fuel, p.shield); },
    readings: function (s, p) {
      var used = Math.min(s.t * RATE, burned(p.fuel, p.shield)), dT = used * FUEL[p.fuel].kj * 1000 * EFF[p.shield] / (WATER * C);
      var T = Math.round((20 + dT) * 2) / 2, fin = s.t * RATE >= burned(p.fuel, p.shield);
      var m1 = Math.round((s.start - used) * 100) / 100, dm = Math.round((s.start - m1) * 100) / 100;
      return { fuel: p.fuel, c: FUEL[p.fuel].c, shield: p.shield, rise: Math.round((T - 20) * 10) / 10, m0: s.start, m1: m1, dm: dm,
        e: fin && dm > 0 ? Math.round(WATER * C * (T - 20) / dm / 100) / 10 : null };
    },
    readoutText: function (r) { return 'Water: ' + (20 + r.rise).toFixed(1) + ' °C (rise ' + r.rise.toFixed(1) + ' °C)  ·  Burner: ' + r.m1.toFixed(2) + ' g' + (r.e != null ? '  ·  Energy: ' + r.e.toFixed(1) + ' kJ/g' : ''); },
    columns: [{ key: 'fuel', label: 'Fuel' }, { key: 'shield', label: 'Shield' }, { key: 'm0', label: 'Burner before (g)', dp: 2 }, { key: 'm1', label: 'Burner after (g)', dp: 2 }, { key: 'dm', label: 'Fuel burned (g)', dp: 2 }, { key: 'rise', label: 'Temperature rise (°C)', dp: 1 }, { key: 'e', label: 'Energy (kJ/g)', dp: 1 }],
    graph: { x: 'c', y: 'e', xLabel: 'Carbon atoms in the fuel molecule', yLabel: 'Energy released (kJ/g)', groupBySeries: true, xMin: 0, xMax: function () { return 4; }, yMax: function () { return 20; },
      series: function (p) { return p.shield === 'yes' ? 'with draught shield' : 'no draught shield'; } },
    notes: 'Data book values (kJ/g): methanol 22.7, ethanol 29.7, propan-1-ol 33.6, butan-1-ol 36.1. Your measured values will be much lower, because most of the heat warms the air and the can instead of the water. Comparing with the data book is a good Criterion C evaluation point.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var r = this.readings(s, p), burning = s.t > 0 && r.e == null, cx = 220;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: cx - 80, y: 340, width: 160, height: 22, rx: 4, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('path', { d: 'M' + (cx - 30) + ' 340v-30q0-10 10-10h40q10 0 10 10v30z', fill: '#cfe3f5', stroke: '#7aa6c9', 'stroke-width': 2 }, g);
      S('rect', { x: cx - 3, y: 280, width: 6, height: 20, fill: '#aaa' }, g);
      if (burning) S('path', { d: 'M' + cx + ' 278q-14 -24 0 -56q14 32 0 56z', fill: '#f5a623', opacity: 0.9 }, g);
      S('path', { d: 'M' + (cx - 50) + ' 120h100v90q0 10 -10 10h-80q-10 0 -10 -10z', fill: '#c87533', stroke: '#8a4f22', 'stroke-width': 2 }, g);
      S('rect', { x: cx - 48, y: 150, width: 96, height: 58, fill: '#9ec9ea', 'fill-opacity': 0.5 }, g);
      S('path', { d: 'M' + (cx - 70) + ' 112h140M' + (cx - 60) + ' 112V60M' + (cx + 60) + ' 112V60', stroke: 'var(--lab-muted)', 'stroke-width': 3 }, g);
      if (p.shield === 'yes') S('path', { d: 'M' + (cx - 95) + ' 330V110M' + (cx + 95) + ' 330V110', stroke: '#b08f52', 'stroke-width': 6 }, g);
      S('rect', { x: cx + 20, y: 70, width: 7, height: 130, rx: 3, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 1.5 }, g);
      var th = 20 + r.rise * 3; S('rect', { x: cx + 21.5, y: 198 - th, width: 4, height: th, fill: '#d33' }, g);
      S('text', { x: cx, y: 355, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:13px;fill:var(--lab-ink)' }, g).textContent = r.m1.toFixed(2) + ' g';
      S('text', { x: 480, y: 140, class: 'value', 'text-anchor': 'middle', style: 'font-size:32px' }, g).textContent = '+' + r.rise.toFixed(1) + ' °C';
      S('text', { x: 480, y: 166, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'temperature rise (stop at +20)';
      S('text', { x: 480, y: 220, class: 'value', 'text-anchor': 'middle' }, g).textContent = r.dm.toFixed(2) + ' g burned';
      if (r.e != null) S('text', { x: 480, y: 262, class: 'value', 'text-anchor': 'middle' }, g).textContent = r.e.toFixed(1) + ' kJ/g measured';
    },

    particles: {
      title: 'Molecule view',
      legend: [{ color: '#333a44', label: 'Carbon' }, { color: '#f4f4f4', label: 'Hydrogen' }, { color: '#e03a3a', label: 'Oxygen' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var n = FUEL[p.fuel].c, cy = h / 2 - 20, x0 = w / 2 - (n + 1) * 22;
        function at(x, y, c, rad) { g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke(); }
        g.strokeStyle = '#888'; g.lineWidth = 3;
        for (var i = 0; i < n; i++) {
          var x = x0 + i * 44;
          [[0, -32], [0, 32]].forEach(function (d) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x + d[0], cy + d[1]); g.stroke(); at(x + d[0], cy + d[1], '#f4f4f4', 8); });
          if (i === 0) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x - 32, cy); g.stroke(); at(x - 32, cy, '#f4f4f4', 8); }
          if (i < n - 1) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x + 44, cy); g.stroke(); }
          at(x, cy, '#333a44', 13);
        }
        var ox = x0 + n * 44; g.beginPath(); g.moveTo(ox - 44, cy); g.lineTo(ox, cy); g.stroke(); at(ox, cy, '#e03a3a', 12); at(ox + 26, cy + 14, '#f4f4f4', 8);
        g.fillStyle = '#556'; g.font = '13px sans-serif'; g.textAlign = 'center';
        g.fillText(p.fuel + ': ' + n + ' carbon atom' + (n > 1 ? 's' : ''), w / 2, cy + 80);
        g.fillText('burns to CO₂ + H₂O', w / 2, cy + 100); g.textAlign = 'left';
        return 'Each extra CH₂ group adds more bonds that are broken and remade as carbon dioxide and water, so longer alcohols release more energy per gram.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
