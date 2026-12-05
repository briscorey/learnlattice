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

  /* ---- visual helpers (bench + zoom view only) ---- */
  function vLin(d, id, stops, vert, at) {
    var gr = S('linearGradient', Object.assign({ id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, at || {}), d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, gr); });
    return gr;
  }
  function vRad(d, id, stops, cx, cy, r) {
    var gr = S('radialGradient', { id: id, cx: cx == null ? 0.5 : cx, cy: cy == null ? 0.5 : cy, r: r == null ? 0.5 : r }, d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, gr); });
    return gr;
  }
  function vTxt(g, x, y, s, at) { var t = S('text', Object.assign({ x: x, y: y }, at || {}), g); t.textContent = s; return t; }
  /* soft room behind the bench: window light, wall shelf line, wood grain on the bench top */
  function vRoom(g, d, id, benchY) {
    benchY = benchY || 360;
    vRad(d, id + '-win', [[0, '#ffffff', 0.55], [0.6, '#ffffff', 0.12], [1, '#ffffff', 0]], 0.5, 0.5, 0.5);
    S('ellipse', { cx: 470, cy: 60, rx: 260, ry: 160, fill: 'url(#' + id + '-win)', opacity: 0.55 }, g);
    S('rect', { x: 0, y: benchY - 26, width: 640, height: 26, fill: '#7a8ca3', 'fill-opacity': 0.08 }, g);
    LLLab.art.bench(g, benchY);
    var r = LLLab.rng(11);
    for (var i = 0; i < 6; i++) { var y = benchY + 8 + i * 6 + r() * 3; S('path', { d: 'M0 ' + y + 'C160 ' + (y - 2) + ' 320 ' + (y + 3) + ' 640 ' + (y - 1), stroke: '#5b3a1a', 'stroke-opacity': 0.12, 'stroke-width': 1, fill: 'none' }, g); }
  }
  function vShadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || 6, fill: '#0b1a2e', 'fill-opacity': op == null ? 0.18 : op }, g); }
  /* canvas helpers */
  function cHex(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function cMix(h, k) { var c = cHex(h), t = k > 0 ? 255 : 0, a = Math.abs(k); return 'rgb(' + c.map(function (v) { return Math.round(v + (t - v) * a); }).join(',') + ')'; }
  function cBall(c, x, y, r, col, alpha) {
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, cMix(col, 0.65)); gr.addColorStop(0.45, col); gr.addColorStop(1, cMix(col, -0.45));
    c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.globalAlpha = 1;
  }
  function cInk(cs) { return (cs && cs.getPropertyValue('--lab-ink').trim()) || '#334155'; }
  function cDark(cs) { var w = (cs && cs.getPropertyValue('--lab-well').trim()) || '#f4f7fb'; try { var c = cHex(w); return c[0] + c[1] + c[2] < 300; } catch (e) { return false; } }
  function cLabel(c, x, y, s, col, bg) {
    c.font = '700 11px system-ui, sans-serif'; var w = c.measureText(s).width + 14;
    c.fillStyle = bg; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - 10, w, 20, 10); else c.rect(x - w / 2, y - 10, w, 20); c.fill();
    c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, x, y + 4); c.textAlign = 'left';
  }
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

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, o = sol(s, p), n = +p.bulbs, cells = +p.cells, par = p.mode === 'parallel', i;
      var clock = (ctx && ctx.clock) || 0, L = 80, R = 450, T = 84, B = 314, on = o.I > 0, glow = Math.min(1, o.P / 1.2);
      var d = S('defs', null, g);
      vLin(d, 'cir-board', [[0, '#f2f8ff'], [1, '#d6e6f5']], true);
      vLin(d, 'cir-cell', [[0, '#0f172a'], [0.35, '#475569'], [0.55, '#334155'], [1, '#0b1220']]);
      vLin(d, 'cir-cap', [[0, '#9a3412'], [0.4, '#fb923c'], [1, '#7c2d12']]);
      vLin(d, 'cir-brass', [[0, '#8a6a1c'], [0.45, '#f3d27a'], [1, '#7a5a12']]);
      vRad(d, 'cir-halo', [[0, '#fff7c2', 0.95], [0.35, '#ffd84d', 0.55], [1, '#ffb020', 0]]);
      vRad(d, 'cir-lit', [[0, '#ffffff'], [0.45, '#fff2a8'], [1, '#ffc93d']], 0.45, 0.4, 0.6);
      vRad(d, 'cir-e', [[0, '#dbeafe'], [0.5, '#3b82f6'], [1, '#1e3a8a']], 0.35, 0.35, 0.65);
      vRad(d, 'cir-face', [[0, '#ffffff'], [1, '#e2e8f0']], 0.4, 0.35, 0.7);
      var pat = S('pattern', { id: 'cir-grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, d);
      S('circle', { cx: 10, cy: 10, r: 1.3, fill: '#8fb3d6', 'fill-opacity': 0.55 }, pat);
      vRoom(g, d, 'cir');
      // the circuit board
      vShadow(g, 260, 356, 230, 7, 0.22);
      S('rect', { x: 24, y: 28, width: 472, height: 322, rx: 18, fill: 'url(#cir-board)', stroke: '#9fbfdc', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 24, y: 28, width: 472, height: 322, rx: 18, fill: 'url(#cir-grid)' }, g);
      [[40, 44], [480, 44], [40, 334], [480, 334]].forEach(function (c) { S('circle', { cx: c[0], cy: c[1], r: 5, fill: 'url(#ll-metal)', stroke: '#7b8794' }, g); S('path', { d: 'M' + (c[0] - 3) + ' ' + c[1] + 'h6', stroke: '#5b6673', 'stroke-width': 1.2 }, g); });

      // wires (orange when current flows, grey when the circuit is broken)
      var wcol = on ? '#C2410C' : '#475569';
      function wire(dd) {
        S('path', { d: dd, stroke: '#0b1a2e', 'stroke-opacity': 0.18, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(1.5 2.5)' }, g);
        S('path', { d: dd, stroke: wcol, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        S('path', { d: dd, stroke: '#fff', 'stroke-opacity': on ? 0.4 : 0.25, 'stroke-width': 1.4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(-0.8 -1)' }, g);
      }
      var cellH = 38, cy0 = (T + B) / 2 - cells * cellH / 2, cTop = cy0, cBot = cy0 + cells * cellH - 4;
      var segs = []; // electron streams: points in the direction electrons move, current in that part
      wire('M' + L + ' ' + T + 'V' + cTop);
      wire('M' + L + ' ' + cBot + 'V' + B + 'H' + R);
      wire('M' + L + ' ' + T + 'H' + 142);
      var bulbsAt = [];
      if (!par) {
        var span = (R - 226) / n;
        wire('M198 ' + T + 'H' + R + 'V' + B);
        for (i = 0; i < n; i++) bulbsAt.push([226 + span * (i + 0.5), T, i]);
        segs.push({ pts: [[L, cBot], [L, B], [R, B], [R, T], [L, T], [L, cTop]], I: o.I });
      } else {
        var xs = 250, xe = R, gap = (B - T - 40) / n, ys = [];
        wire('M198 ' + T + 'H' + xs);
        for (i = 0; i < n; i++) ys.push(T + i * gap + (i ? 20 : 0));
        wire('M' + xs + ' ' + T + 'V' + ys[n - 1] + 'M' + xe + ' ' + T + 'V' + B);
        for (i = 0; i < n; i++) { wire('M' + xs + ' ' + ys[i] + 'H' + xe); bulbsAt.push([(xs + xe) / 2, ys[i], i]); }
        var ib = ys.map(function (y, k) { return s.removed && k === 0 ? 0 : o.Ib; });
        var below = function (k) { var t = 0; for (var j = k; j < n; j++) t += ib[j]; return t; };
        var above = function (k) { var t = 0; for (var j = 0; j <= k; j++) t += ib[j]; return t; };
        segs.push({ pts: [[L, cBot], [L, B], [xe, B], [xe, ys[n - 1]]], I: o.I });
        for (i = n - 1; i > 0; i--) segs.push({ pts: [[xe, ys[i]], [xe, ys[i - 1]]], I: below(0) - below(i) });
        for (i = 0; i < n; i++) segs.push({ pts: [[xe, ys[i]], [xs, ys[i]]], I: ib[i] });
        for (i = n - 1; i > 0; i--) segs.push({ pts: [[xs, ys[i]], [xs, ys[i - 1]]], I: below(i) });
        segs.push({ pts: [[xs, T], [L, T], [L, cTop]], I: o.I });
        void above;
      }
      // electrons: speed follows the current in each part of the circuit
      function along(pts, dist) {
        for (var k = 0; k < pts.length - 1; k++) {
          var a = pts[k], b = pts[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (dist <= len) return [a[0] + (b[0] - a[0]) * dist / len, a[1] + (b[1] - a[1]) * dist / len];
          dist -= len;
        }
        return null;
      }
      segs.forEach(function (sg, k) {
        if (sg.I <= 1e-6) return;
        var tot = 0; for (var j = 0; j < sg.pts.length - 1; j++) tot += Math.hypot(sg.pts[j + 1][0] - sg.pts[j][0], sg.pts[j + 1][1] - sg.pts[j][1]);
        var gapE = 21, off = (clock * 70 * sg.I + k * 7) % gapE;
        for (var dd = off; dd < tot; dd += gapE) { var pt = along(sg.pts, dd); if (pt) S('circle', { cx: pt[0], cy: pt[1], r: 3.3, fill: 'url(#cir-e)', stroke: '#eff6ff', 'stroke-width': 0.6 }, g); }
      });

      // cells (positive terminal at the top)
      for (i = 0; i < cells; i++) {
        var y = cy0 + i * cellH;
        S('rect', { x: L - 5, y: y, width: 10, height: 5, rx: 2, fill: 'url(#cir-brass)' }, g);
        S('rect', { x: L - 15, y: y + 4, width: 30, height: 30, rx: 5, fill: 'url(#cir-cell)', filter: 'url(#ll-shadow)' }, g);
        S('rect', { x: L - 15, y: y + 4, width: 30, height: 9, rx: 4, fill: 'url(#cir-cap)' }, g);
        vTxt(g, L, y + 12, '+', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:10px;font-weight:900' });
        vTxt(g, L, y + 27, '1.5V', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:9px;font-weight:800' });
        S('rect', { x: L - 12, y: y + 14, width: 3, height: 18, rx: 1.5, fill: '#fff', 'fill-opacity': 0.25 }, g);
      }
      vTxt(g, L - 24, cTop + 10, '+', { 'text-anchor': 'middle', style: 'fill:#C2410C;font-size:16px;font-weight:900' });
      vTxt(g, L - 24, cBot - 2, '−', { 'text-anchor': 'middle', style: 'fill:#1e293b;font-size:18px;font-weight:900' });
      A.pill(g, L + 18, B + 20, (cells * 1.5).toFixed(1) + ' V battery', '#1e293b');

      // analogue meters with an exact value pill
      function meter(x, y, letter, col, val, frac) {
        vShadow(g, x + 2, y + 24, 20, 4, 0.2);
        S('circle', { cx: x, cy: y, r: 23, fill: col, filter: 'url(#ll-shadow)' }, g);
        S('circle', { cx: x, cy: y, r: 18, fill: 'url(#cir-face)' }, g);
        for (var k = 0; k <= 6; k++) { var a = (-150 + k * 20) * Math.PI / 180; S('line', { x1: x + Math.cos(a) * 14, y1: y + 3 + Math.sin(a) * 14, x2: x + Math.cos(a) * 17, y2: y + 3 + Math.sin(a) * 17, stroke: '#64748b', 'stroke-width': 1 }, g); }
        var an = (-150 + 120 * Math.max(0, Math.min(1, frac))) * Math.PI / 180;
        S('line', { x1: x, y1: y + 3, x2: x + Math.cos(an) * 15, y2: y + 3 + Math.sin(an) * 15, stroke: '#dc2626', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
        S('circle', { cx: x, cy: y + 3, r: 2, fill: '#1e293b' }, g);
        vTxt(g, x, y + 15, letter, { 'text-anchor': 'middle', style: 'fill:' + col + ';font-size:10px;font-weight:900' });
        A.pill(g, x, y - 36, val, col);
      }
      // lamps
      function bulb(x, y, k) {
        var out = s.removed && k === 0, lit = !out && o.P > 0, gy = y - 6;
        S('rect', { x: x - 15, y: y + 6, width: 30, height: 10, rx: 4, fill: '#334155' }, g);
        S('circle', { cx: x - 10, cy: y + 11, r: 2.4, fill: 'url(#cir-brass)' }, g); S('circle', { cx: x + 10, cy: y + 11, r: 2.4, fill: 'url(#cir-brass)' }, g);
        if (out) {
          S('circle', { cx: x, cy: gy - 30, r: 15, fill: 'url(#ll-glass)', stroke: '#94a3b8', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, g);
          S('rect', { x: x - 6, y: gy - 17, width: 12, height: 8, rx: 2, fill: 'url(#ll-metal)', opacity: 0.6 }, g);
          S('path', { d: 'M' + (x - 5) + ' ' + (y + 2) + 'l3 -5l3 5l3 -5', stroke: '#dc2626', 'stroke-width': 1.6, fill: 'none' }, g);
          return;
        }
        if (lit) {
          var hr = 22 + glow * 30 + Math.sin(clock * 2.3 + k) * 1.2;
          S('circle', { cx: x, cy: gy, r: hr, fill: 'url(#cir-halo)', opacity: 0.35 + glow * 0.65 }, g);
          if (glow > 0.45) for (var q = 0; q < 8; q++) { var a = q * Math.PI / 4 + 0.2; S('line', { x1: x + Math.cos(a) * 20, y1: gy + Math.sin(a) * 20, x2: x + Math.cos(a) * (24 + glow * 10), y2: gy + Math.sin(a) * (24 + glow * 10), stroke: '#f59e0b', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, g); }
        }
        S('rect', { x: x - 6, y: y + 1, width: 12, height: 7, rx: 1.5, fill: 'url(#ll-metal)' }, g);
        S('circle', { cx: x, cy: gy, r: 15, fill: 'url(#ll-glass)', stroke: '#64748b', 'stroke-width': 1.6 }, g);
        if (lit) S('circle', { cx: x, cy: gy, r: 14, fill: 'url(#cir-lit)', opacity: 0.25 + glow * 0.75 }, g);
        S('path', { d: 'M' + (x - 5) + ' ' + (y + 2) + 'V' + (gy + 1) + 'M' + (x + 5) + ' ' + (y + 2) + 'V' + (gy + 1), stroke: '#64748b', 'stroke-width': 1 }, g);
        S('path', { d: 'M' + (x - 5) + ' ' + (gy + 1) + 'l2 -5l2 5l2 -5l2 5l2 -5', fill: 'none', stroke: lit ? '#fff4c2' : '#64748b', 'stroke-width': lit ? 2.2 : 1.6, 'stroke-linejoin': 'round' }, g);
        if (lit) S('path', { d: 'M' + (x - 5) + ' ' + (gy + 1) + 'l2 -5l2 5l2 -5l2 5l2 -5', fill: 'none', stroke: '#C2410C', 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, g);
        S('path', { d: 'M' + (x - 9) + ' ' + (gy - 8) + 'q3 -5 8 -6', stroke: '#fff', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }, g);
      }
      bulbsAt.forEach(function (b) { bulb(b[0], b[1], b[2]); });
      if (!par) {
        var vx = bulbsAt[0][0];
        S('path', { d: 'M' + (vx - 18) + ' ' + T + 'V' + (T + 82) + 'H' + (vx - 23) + 'M' + (vx + 18) + ' ' + T + 'V' + (T + 82) + 'H' + (vx + 23), stroke: '#7E22CE', 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '5 4' }, g);
        S('circle', { cx: vx - 18, cy: T, r: 3, fill: '#7E22CE' }, g); S('circle', { cx: vx + 18, cy: T, r: 3, fill: '#7E22CE' }, g);
        meter(vx, T + 112, 'V', '#7E22CE', r2(o.Vb).toFixed(2) + ' V', o.Vb / 4.5);
      } else A.pill(g, (250 + R) / 2, B - 10, r2(o.Vb).toFixed(2) + ' V across each bulb', '#7E22CE');
      meter(170, T, 'A', '#1F6FB2', r2(o.I).toFixed(2) + ' A', o.I / 1.5);

      // side panel
      A.pill(g, 568, 110, o.lit + ' of ' + n + ' lit', o.lit ? '#A16207' : '#475569');
      A.pill(g, 568, 142, brightness(o.P), '#0E7490');
      S('circle', { cx: 518, cy: 196, r: 4, fill: 'url(#cir-e)' }, g);
      vTxt(g, 528, 200, 'electron', { class: 'label', style: 'font-size:11.5px;font-weight:700' });
      vTxt(g, 512, 216, 'flow: − to +', { class: 'label', style: 'font-size:11.5px' });
      vTxt(g, 512, 236, on ? 'faster = more current' : 'no flow: circuit broken', { class: 'label', style: 'font-size:10.5px' });
    },

    particles: {
      focus: { x: 80, y: 250, r: 22 },
      title: 'Charge flow view',
      legend: [{ color: '#2f6fd6', label: 'Electrons (charge carriers)' }, { color: '#f59e0b', label: 'Lamp (energy given out)' }],
      init: function (p, w, h, r) { return { acc: [] }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var o = sol(s, p), n = +p.bulbs, par = p.mode === 'parallel', l = 50, rr = w - 34, t = 54, b = h - 46, ink = cInk(cs), dark = cDark(cs), i;
        var bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, dark ? 'rgba(59,130,246,.10)' : 'rgba(191,219,254,.45)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        var segs = [], lamps = [], xs = l + 90;
        if (!par) {
          segs.push({ pts: [[l, b], [rr, b], [rr, t], [l, t]], I: o.I });
          for (i = 0; i < n; i++) lamps.push({ x: xs + (rr - xs) * (i + 0.5) / n, y: t, out: s.removed && i === 0 });
        } else {
          var ys = []; for (i = 0; i < n; i++) ys.push(t + i * (b - t - 36) / Math.max(1, n - 1 || 1) * (n > 1 ? 1 : 0));
          var ib = ys.map(function (y, k) { return s.removed && k === 0 ? 0 : o.Ib; });
          var sum = function (a, z) { var q = 0; for (var j = a; j <= z; j++) q += ib[j]; return q; };
          segs.push({ pts: [[l, b], [rr, b], [rr, ys[n - 1]]], I: o.I });
          for (i = n - 1; i > 0; i--) segs.push({ pts: [[rr, ys[i]], [rr, ys[i - 1]]], I: sum(0, i - 1) });
          for (i = 0; i < n; i++) { segs.push({ pts: [[rr, ys[i]], [xs, ys[i]]], I: ib[i] }); lamps.push({ x: (xs + rr) / 2, y: ys[i], out: s.removed && i === 0 }); }
          for (i = n - 1; i > 0; i--) segs.push({ pts: [[xs, ys[i]], [xs, ys[i - 1]]], I: sum(i, n - 1) });
          segs.push({ pts: [[xs, t], [l, t]], I: o.I });
        }
        // copper wires
        g.lineCap = 'round'; g.lineJoin = 'round';
        segs.forEach(function (sg) {
          g.beginPath(); sg.pts.forEach(function (q, k) { if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
          g.strokeStyle = dark ? '#7c4a1e' : '#c9834a'; g.lineWidth = 16; g.stroke();
          g.strokeStyle = dark ? '#a8652c' : '#e8a86e'; g.lineWidth = 9; g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke();
        });
        // battery on the left: + at the top
        var bgr = g.createLinearGradient(l - 13, 0, l + 13, 0); bgr.addColorStop(0, '#0f172a'); bgr.addColorStop(0.4, '#64748b'); bgr.addColorStop(1, '#0f172a');
        g.fillStyle = bgr; g.fillRect(l - 13, t + 14, 26, b - t - 28); g.strokeStyle = dark ? '#94a3b8' : '#334155'; g.lineWidth = 1.5; g.strokeRect(l - 13, t + 14, 26, b - t - 28);
        g.fillStyle = '#C2410C'; g.fillRect(l - 13, t + 14, 26, 20); g.fillStyle = '#e2b84a'; g.fillRect(l - 5, t + 9, 10, 5);
        g.fillStyle = '#fff'; g.font = '900 15px system-ui, sans-serif'; g.textAlign = 'center';
        g.fillText('+', l, t + 29); g.fillText('−', l, b - 20); g.textAlign = 'left';
        // lamps
        lamps.forEach(function (lp) {
          var on = !lp.out && o.P > 0, gl = Math.min(1, o.P / 1.2);
          if (on) { var hg = g.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, 18 + gl * 26); hg.addColorStop(0, 'rgba(255,240,170,.95)'); hg.addColorStop(1, 'rgba(255,190,40,0)'); g.fillStyle = hg; g.beginPath(); g.arc(lp.x, lp.y, 18 + gl * 26, 0, 6.2832); g.fill(); }
          g.beginPath(); g.arc(lp.x, lp.y, 12, 0, 6.2832); g.fillStyle = on ? '#fff3b0' : (dark ? '#1e293b' : '#f1f5f9'); g.fill();
          g.strokeStyle = lp.out ? '#94a3b8' : '#64748b'; g.lineWidth = 2; if (lp.out) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
          if (lp.out) { g.fillStyle = dark ? '#0b1424' : '#f4f7fb'; g.fillRect(lp.x - 14, lp.y - 9, 28, 18); g.fillStyle = '#dc2626'; g.font = '700 10px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('gap', lp.x, lp.y + 4); g.textAlign = 'left'; }
          else { g.strokeStyle = on ? '#C2410C' : '#64748b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(lp.x - 6, lp.y + 3); for (var z = 0; z < 6; z++) g.lineTo(lp.x - 6 + (z + 1) * 2, lp.y + (z % 2 ? 3 : -3)); g.stroke(); }
        });
        // electrons with short trails, speed set by the current in each part
        segs.forEach(function (sg, k) {
          if (sg.I <= 1e-6) return;
          P.acc[k] = ((P.acc[k] || 0) + dt * 60 * sg.I) % 18;
          var tot = 0, lens = []; for (var j = 0; j < sg.pts.length - 1; j++) { var ln = Math.hypot(sg.pts[j + 1][0] - sg.pts[j][0], sg.pts[j + 1][1] - sg.pts[j][1]); lens.push(ln); tot += ln; }
          for (var dd = P.acc[k] + (k * 5) % 18; dd < tot; dd += 18) {
            var rem = dd, q = 0; while (q < lens.length - 1 && rem > lens[q]) { rem -= lens[q]; q++; }
            var a = sg.pts[q], bb = sg.pts[q + 1], ux = (bb[0] - a[0]) / lens[q], uy = (bb[1] - a[1]) / lens[q], x = a[0] + ux * rem, y = a[1] + uy * rem;
            g.strokeStyle = 'rgba(96,165,250,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - ux * 9 * Math.min(1.5, sg.I * 2), y - uy * 9 * Math.min(1.5, sg.I * 2)); g.lineTo(x, y); g.stroke();
            cBall(g, x, y, 4.2, '#2f6fd6');
          }
        });
        cLabel(g, w / 2, 22, 'current from cells: ' + r2(o.I).toFixed(2) + ' A', '#fff', '#1F6FB2');
        g.fillStyle = ink; g.font = '600 11px system-ui, sans-serif'; g.fillText('electrons flow − → +', l - 14, h - 14);
        if (o.I === 0) return 'The circuit is broken, so no charge flows anywhere and nothing lights.';
        return par ? 'In parallel each bulb has its own branch: the current splits and joins again. Each bulb gets the full voltage, so they stay bright, and the cells supply more current.'
          : 'In series there is one path: the same current passes through every bulb. Adding bulbs adds resistance, so the current falls and the bulbs get dimmer.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
