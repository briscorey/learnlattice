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
      var o = sol(s, p), n = +p.bulbs, cells = +p.cells, par = p.mode === 'parallel';
      var L = 70, R = 470, T = 70, B = 320, wire = { stroke: 'var(--lab-ink)', 'stroke-width': 2.5, fill: 'none' };
      // cells on the left side
      var cy0 = (T + B) / 2 - cells * 14;
      S('path', Object.assign({ d: 'M' + L + ' ' + T + 'V' + cy0 }, wire), g);
      for (var i = 0; i < cells; i++) {
        var y = cy0 + i * 28;
        S('line', { x1: L - 18, x2: L + 18, y1: y + 6, y2: y + 6, stroke: 'var(--lab-ink)', 'stroke-width': 2.5 }, g);
        S('line', { x1: L - 9, x2: L + 9, y1: y + 16, y2: y + 16, stroke: 'var(--lab-ink)', 'stroke-width': 5 }, g);
        if (i < cells - 1) S('path', Object.assign({ d: 'M' + L + ' ' + (y + 16) + 'V' + (y + 34) }, wire), g);
      }
      S('path', Object.assign({ d: 'M' + L + ' ' + (cy0 + (cells - 1) * 28 + 16) + 'V' + B + 'H' + R }, wire), g);
      S('text', { x: L - 26, y: (T + B) / 2 + 4, class: 'label', 'text-anchor': 'end' }, g).textContent = (cells * 1.5).toFixed(1) + ' V';
      // ammeter on top wire
      S('path', Object.assign({ d: 'M' + L + ' ' + T + 'H' + 150 }, wire), g);
      S('circle', { cx: 168, cy: T, r: 18, fill: 'var(--lab-card)', stroke: 'var(--lab-ink)', 'stroke-width': 2.5 }, g);
      S('text', { x: 168, y: T + 6, 'text-anchor': 'middle', class: 'value' }, g).textContent = 'A';
      S('text', { x: 168, y: T - 26, 'text-anchor': 'middle', class: 'value' }, g).textContent = r2(o.I).toFixed(2) + ' A';
      function bulb(x, y, k) {
        var out = s.removed && k === 0, on = !out && o.P > 0, glow = Math.min(1, o.P / 1.2);
        if (on) S('circle', { cx: x, cy: y, r: 16 + glow * 14, fill: '#ffd84d', 'fill-opacity': 0.15 + glow * 0.5 }, g);
        var ba = { cx: x, cy: y, r: 14, fill: on ? '#fff6c2' : 'var(--lab-card)', stroke: 'var(--lab-ink)', 'stroke-width': 2.5 }; if (out) ba['stroke-dasharray'] = '4 4'; S('circle', ba, g);
        if (!out) { S('line', { x1: x - 10, y1: y - 10, x2: x + 10, y2: y + 10, stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g); S('line', { x1: x - 10, y1: y + 10, x2: x + 10, y2: y - 10, stroke: 'var(--lab-ink)', 'stroke-width': 2 }, g); }
      }
      if (!par) {
        var span = (R - 186) / n;
        S('path', Object.assign({ d: 'M186 ' + T + 'H' + R + 'V' + B }, wire), g);
        for (i = 0; i < n; i++) bulb(186 + span * (i + 0.5), T, i);
        var vx = 186 + span * 0.5;
        S('path', { d: 'M' + (vx - 16) + ' ' + T + 'V' + (T + 60) + 'H' + (vx - 26) + 'M' + (vx + 16) + ' ' + T + 'V' + (T + 60) + 'H' + (vx + 26), stroke: 'var(--lab-muted)', 'stroke-width': 1.5, fill: 'none' }, g);
        S('circle', { cx: vx, cy: T + 60, r: 16, fill: 'var(--lab-card)', stroke: 'var(--lab-muted)', 'stroke-width': 2 }, g);
        S('text', { x: vx, y: T + 66, 'text-anchor': 'middle', class: 'value' }, g).textContent = 'V';
        S('text', { x: vx, y: T + 98, 'text-anchor': 'middle', class: 'value' }, g).textContent = r2(o.Vb).toFixed(2) + ' V';
      } else {
        var xs = 250, xe = R;
        S('path', Object.assign({ d: 'M186 ' + T + 'H' + xs }, wire), g);
        var gap = (B - T - 40) / n;
        S('path', Object.assign({ d: 'M' + xs + ' ' + T + 'V' + (T + gap * (n - 1) + 20) + 'M' + xe + ' ' + T + 'V' + B }, wire), g);
        for (i = 0; i < n; i++) {
          var by = T + i * gap + (i ? 20 : 0);
          S('path', Object.assign({ d: 'M' + xs + ' ' + by + 'H' + xe }, wire), g);
          bulb((xs + xe) / 2, by, i);
        }
        S('text', { x: (xs + xe) / 2 + 30, y: T - 20, class: 'value' }, g).textContent = r2(o.Vb).toFixed(2) + ' V across each bulb';
      }
      S('text', { x: 560, y: 140, class: 'value', 'text-anchor': 'middle' }, g).textContent = o.lit + ' of ' + n + ' lit';
      S('text', { x: 560, y: 166, class: 'label', 'text-anchor': 'middle' }, g).textContent = brightness(o.P);
    },

    particles: {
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
