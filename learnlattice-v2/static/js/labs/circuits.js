/* Lab: Series and parallel circuits.
 * Cells: 1.5 V each with 0.5 ohm internal resistance. Bulbs: 6 ohm each (treated as fixed; real filaments
 * change resistance as they heat up). Ammeter reads to 0.01 A, voltmeter to 0.01 V.
 *   series:   I = E / (r + n R)          voltage across one bulb = I R
 *   parallel: I = E / (r + R / n)        voltage across each bulb = I R / n, current in each = V / R
 * Unscrewing one bulb breaks a series circuit; in parallel the other branches stay lit.
 */
(function (root) {
  'use strict';
  var V_CELL = 1.5, R_INT = 0.5, R_BULB = 6;
  function solve(cells, bulbs, mode, removed) {
    var E = cells * V_CELL, r = cells * R_INT, n = bulbs - (removed ? 1 : 0);
    if (mode === 'series') {
      if (removed) return { E: E, I: 0, Vb: 0, Ib: 0, P: 0, lit: 0 };
      var I = E / (r + bulbs * R_BULB); return { E: E, I: I, Vb: I * R_BULB, Ib: I, P: I * I * R_BULB, lit: bulbs };
    }
    if (n === 0) return { E: E, I: 0, Vb: 0, Ib: 0, P: 0, lit: 0 };
    var Ip = E / (r + R_BULB / n), Vb = Ip * R_BULB / n;
    return { E: E, I: Ip, Vb: Vb, Ib: Vb / R_BULB, P: Vb * Vb / R_BULB, lit: n };
  }
  var MODEL = { solve: solve, V_CELL: V_CELL, R_INT: R_INT, R_BULB: R_BULB };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  function brightness(P) { return P <= 0 ? 'off' : P < 0.15 ? 'very dim' : P < 0.4 ? 'dim' : P < 0.9 ? 'bright' : 'very bright'; }
  function sol(s, p) { return solve(+p.cells, +p.bulbs, p.mode, s.removed); }

  root.LLLab.register('circuits', {
    title: 'Series and parallel circuits',
    mode: 'steps',
    controls: [
      { id: 'mode', label: 'Bulbs connected in', type: 'select', value: 'series', options: [{ v: 'series', label: 'Series' }, { v: 'parallel', label: 'Parallel' }] },
      { id: 'bulbs', label: 'Number of bulbs', type: 'range', min: 1, max: 4, step: 1, value: 1, unit: '' },
      { id: 'cells', label: 'Number of 1.5 V cells', type: 'range', min: 1, max: 3, step: 1, value: 2, unit: '' }
    ],
    actions: [{ id: 'unscrew', label: 'Unscrew one bulb' }, { id: 'screw', label: 'Put it back' }],
    canAct: function (s, id) { return id === 'unscrew' ? !s.removed : s.removed; },
    init: function () { return { removed: false }; },
    act: function (s, id) { return { removed: id === 'unscrew' }; },
    readings: function (s, p) {
      var o = sol(s, p);
      return { mode: p.mode, bulbs: +p.bulbs, cells: +p.cells, E: r2(o.E), I: r2(o.I), Vb: r2(o.Vb), Ib: r2(o.Ib), lit: o.lit, look: brightness(o.P) + (s.removed ? ' (one unscrewed)' : '') };
    },
    readoutText: function (r) { return 'Ammeter: ' + r.I.toFixed(2) + ' A  ·  Voltmeter across one bulb: ' + r.Vb.toFixed(2) + ' V  ·  Bulbs: ' + r.look; },
    columns: [{ key: 'mode', label: 'Circuit' }, { key: 'cells', label: 'Cells', dp: 0 }, { key: 'bulbs', label: 'Bulbs', dp: 0 }, { key: 'I', label: 'Current from cells (A)', dp: 2 }, { key: 'Ib', label: 'Current in one bulb (A)', dp: 2 }, { key: 'Vb', label: 'Voltage across one bulb (V)', dp: 2 }, { key: 'look', label: 'Brightness' }],
    graph: { x: 'bulbs', y: 'I', xLabel: 'Number of bulbs', yLabel: 'Current from the cells (A)', groupBySeries: true, xMin: 0, xMax: function () { return 4; }, yMax: function () { return 1; },
      series: function (p, r) { return p.mode + ', ' + p.cells + ' cell' + (+p.cells > 1 ? 's' : '') + (r && /unscrewed/.test(r.look) ? ', one bulb unscrewed' : ''); } },
    notes: 'Model: 1.5 V cells with a small internal resistance (0.5 Ω each) and 6 Ω bulbs. Real bulbs change resistance as they heat up, so real readings will differ a little. Brightness depends on the power in each bulb.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, o = sol(s, p), n = +p.bulbs, cells = +p.cells, par = p.mode === 'parallel', i;
      var L = 70, R = 470, T = 70, B = 320, on = o.I > 0, wire = { stroke: on ? '#C2410C' : '#475569', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S('rect', { x: 20, y: 22, width: 500, height: 330, rx: 18, fill: '#eef6ff', stroke: '#cbd8e8', 'stroke-width': 2 }, g);
      function meter(x, y, letter, col, val) {
        S('circle', { cx: x, cy: y, r: 20, fill: col, filter: 'url(#ll-shadow)' }, g);
        S('text', { x: x, y: y + 6, 'text-anchor': 'middle', style: 'fill:#fff;font-size:17px;font-weight:800' }, g).textContent = letter;
        A.pill(g, x, y - 34, val, col);
      }
      var cy0 = (T + B) / 2 - cells * 16;
      S('path', Object.assign({ d: 'M' + L + ' ' + T + 'V' + cy0 }, wire), g);
      for (i = 0; i < cells; i++) {
        var y = cy0 + i * 32;
        S('rect', { x: L - 22, y: y + 2, width: 44, height: 22, rx: 6, fill: '#1e293b' }, g);
        S('rect', { x: L - 22, y: y + 2, width: 14, height: 22, rx: 4, fill: '#C2410C' }, g);
        S('text', { x: L + 6, y: y + 18, 'text-anchor': 'middle', style: 'fill:#fff;font-size:10px;font-weight:800' }, g).textContent = '1.5V';
        if (i < cells - 1) S('path', Object.assign({ d: 'M' + L + ' ' + (y + 24) + 'V' + (y + 34) }, wire), g);
      }
      S('path', Object.assign({ d: 'M' + L + ' ' + (cy0 + (cells - 1) * 32 + 24) + 'V' + B + 'H' + R }, wire), g);
      A.pill(g, L, B + 18, (cells * 1.5).toFixed(1) + ' V battery', '#1e293b');
      S('path', Object.assign({ d: 'M' + L + ' ' + T + 'H' + 148 }, wire), g);
      function bulb(x, y, k) {
        var out = s.removed && k === 0, lit = !out && o.P > 0, glow = Math.min(1, o.P / 1.2);
        if (lit) S('circle', { cx: x, cy: y, r: 18 + glow * 22, fill: '#ffd84d', 'fill-opacity': 0.2 + glow * 0.5, filter: 'url(#ll-glow)' }, g);
        S('rect', { x: x - 9, y: y + 10, width: 18, height: 12, rx: 3, fill: out ? '#cbd5e1' : '#94a3b8' }, g);
        var bb = { cx: x, cy: y, r: 15, fill: lit ? '#fff6c2' : 'url(#ll-glass)', stroke: out ? '#94a3b8' : '#64748b', 'stroke-width': 2 };
        if (out) { bb['stroke-dasharray'] = '4 4'; bb.cy = y - 26; }
        S('circle', bb, g);
        if (!out) S('path', { d: 'M' + (x - 5) + ' ' + (y + 8) + 'v-8q5 -8 10 0v8', fill: 'none', stroke: lit ? '#C2410C' : '#64748b', 'stroke-width': 1.8 }, g);
      }
      if (!par) {
        var span = (R - 186) / n;
        S('path', Object.assign({ d: 'M188 ' + T + 'H' + R + 'V' + B }, wire), g);
        for (i = 0; i < n; i++) bulb(186 + span * (i + 0.5), T, i);
        var vx = 186 + span * 0.5;
        S('path', { d: 'M' + (vx - 18) + ' ' + T + 'V' + (T + 70) + 'H' + (vx - 20) + 'M' + (vx + 18) + ' ' + T + 'V' + (T + 70) + 'H' + (vx + 20), stroke: '#7E22CE', 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '5 4' }, g);
        meter(vx, T + 104, 'V', '#7E22CE', r2(o.Vb).toFixed(2) + ' V');
      } else {
        var xs = 250, xe = R, gap = (B - T - 40) / n;
        S('path', Object.assign({ d: 'M188 ' + T + 'H' + xs }, wire), g);
        S('path', Object.assign({ d: 'M' + xs + ' ' + T + 'V' + (T + gap * (n - 1) + 20) + 'M' + xe + ' ' + T + 'V' + B }, wire), g);
        for (i = 0; i < n; i++) { var by = T + i * gap + (i ? 20 : 0); S('path', Object.assign({ d: 'M' + xs + ' ' + by + 'H' + xe }, wire), g); bulb((xs + xe) / 2, by, i); }
        A.pill(g, (xs + xe) / 2, B - 10, r2(o.Vb).toFixed(2) + ' V across each bulb', '#7E22CE');
      }
      meter(168, T, 'A', '#1F6FB2', r2(o.I).toFixed(2) + ' A');
      if (on) for (i = 0; i < 10; i++) { var t = ((Date.now() / 1000) * 0.4 + i / 10) % 1, P = t < 0.5 ? [L + (R - L) * t * 2, B] : [L, B - (B - T) * (t - 0.5) * 2]; S('circle', { cx: P[0], cy: P[1], r: 3, fill: '#fde047' }, g); }
      A.pill(g, 580, 130, o.lit + ' of ' + n + ' lit', o.lit ? '#A16207' : '#475569');
      A.pill(g, 580, 162, brightness(o.P), '#0E7490');
    },

    particles: {
      focus: { x: 70, y: 250, r: 22 },
      title: 'Charge flow view',
      legend: [{ color: '#2f6fd6', label: 'Electrons (charge carriers)' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 60; i++) ps.push({ u: i / 60, lane: i % 4 }); return { ps: ps }; },
      frame: function (P, s, p, dt, w, h, g) {
        var o = sol(s, p), n = +p.bulbs, par = p.mode === 'parallel', l = 40, rr = w - 40, t = 50, b = h - 50;
        g.strokeStyle = 'rgba(120,140,160,.5)'; g.lineWidth = 10; g.lineJoin = 'round';
        g.beginPath(); g.rect(l, t, rr - l, b - t); g.stroke();
        if (par) for (var k = 1; k < n; k++) { var yy = t + k * (b - t) / n; g.beginPath(); g.moveTo(l + 80, t); g.lineTo(l + 80, yy); g.lineTo(rr - 20, yy); g.lineTo(rr - 20, t); g.stroke(); }
        var speed = o.I * 0.35, per = (rr - l) * 2 + (b - t) * 2;
        P.ps.forEach(function (e) {
          e.u = (e.u + speed * dt * 60 / per * 6) % 1;
          var d = e.u * per, x, y;
          if (d < rr - l) { x = l + d; y = t; } else if (d < rr - l + b - t) { x = rr; y = t + d - (rr - l); } else if (d < 2 * (rr - l) + b - t) { x = rr - (d - (rr - l) - (b - t)); y = b; } else { x = l; y = b - (d - 2 * (rr - l) - (b - t)); }
          g.beginPath(); g.arc(x, y, 4, 0, 6.283); g.fillStyle = '#2f6fd6'; g.fill();
        });
        g.fillStyle = '#556'; g.font = '12px sans-serif'; g.fillText('current: ' + r2(o.I).toFixed(2) + ' A', l, t - 14);
        if (o.I === 0) return 'The circuit is broken, so no charge flows anywhere and nothing lights.';
        return par ? 'In parallel each bulb has its own branch: the current splits and joins again. Each bulb gets the full voltage, so they stay bright, and the cells supply more current.'
          : 'In series there is one path: the same current passes through every bulb. Adding bulbs adds resistance, so the current falls and the bulbs get dimmer.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
