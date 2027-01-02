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

  /* ---------- local visual helpers (bench + zoom view) ---------- */
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function grad(d, id, stops, o) {
    o = o || {};
    var e = o.radial ? S('radialGradient', { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r || 0.5, fx: o.fx, fy: o.fy }, d)
      : S('linearGradient', { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 }, d);
    stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, e); });
    return e;
  }
  function txt(g, x, y, s, attrs) { var t = S('text', Object.assign({ x: x, y: y }, attrs || {}), g); t.textContent = s; return t; }
  function shadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || 5, fill: '#06121f', 'fill-opacity': op == null ? 0.2 : op }, g); }
  /* bench top with wood grain, a lit lip and a darker front edge, plus faint backsplash tiles */
  function deck(g, tiles) {
    if (tiles !== false) {
      for (var ty = 280; ty < 360; ty += 26) S('line', { x1: 0, x2: 640, y1: ty, y2: ty, stroke: 'var(--lab-line)', 'stroke-opacity': 0.55 }, g);
      for (var r = 0; r < 3; r++) for (var tx = (r % 2) * 26; tx < 640; tx += 52) S('line', { x1: tx, x2: tx, y1: 280 + r * 26, y2: 306 + r * 26, stroke: 'var(--lab-line)', 'stroke-opacity': 0.4 }, g);
    }
    LLLab.art.bench(g);
    var w = LLLab.rng(77);
    for (var i = 0; i < 6; i++) { var y = 366 + i * 5 + w() * 2; S('path', { d: 'M0 ' + y + 'C160 ' + (y - 2 + w() * 4) + ' 420 ' + (y + 3 - w() * 4) + ' 640 ' + y, fill: 'none', stroke: '#3b2410', 'stroke-opacity': 0.07, 'stroke-width': 1.2 }, g); }
    S('rect', { x: 0, y: 388, width: 640, height: 12, fill: '#1a0f05', 'fill-opacity': 0.18 }, g);
  }
  /* canvas helpers */
  function rgbOf(h) {
    if (h[0] !== '#') { var m = h.match(/\d+(\.\d+)?/g); return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128]; }
    if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function tint(h, k, a) {
    var c = rgbOf(h).map(function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); });
    return a == null ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + a + ')';
  }
  /* a 3D-shaded sphere */
  function ball(c, x, y, r, col, a) {
    var gr = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
    gr.addColorStop(0, tint(col, 0.65)); gr.addColorStop(0.45, col); gr.addColorStop(1, tint(col, -0.45));
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.globalAlpha = 1;
  }
  function wellDark(cs) { var c = rgbOf((cs && cs.getPropertyValue('--lab-well').trim()) || '#f4f7fb'); return c[0] + c[1] + c[2] < 300; }
  function label(c, s, x, y, dark, align, size) {
    c.font = '700 ' + (size || 11) + 'px system-ui, sans-serif'; c.textAlign = align || 'left';
    c.fillStyle = dark ? 'rgba(226,236,248,.85)' : 'rgba(30,45,64,.8)'; c.fillText(s, x, y); c.textAlign = 'left';
  }
  function bez(p0, p1, p2, p3, u) {
    var v = 1 - u;
    return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
  }
  var WIRE_C = [[159, 120], [159, 40], [420, 40], [420, 139]], WIRE_A = [[289, 120], [289, 20], [540, 10], [540, 139]];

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
    graph: { fit: 'line', x: 'Q', y: 'cat', xLabel: 'Charge passed (C)', yLabel: 'Mass gained by the cathode (g)', groupBySeries: true, join: false, xMax: function () { return 720; }, yMax: function () { return 0.25; },
      series: function (p) { return p.el + ' electrodes'; } },
    notes: 'Model uses Faraday\'s law: each copper ion needs 2 electrons, so 1 C deposits about 0.00033 g of copper. Electrodes are weighed after washing and drying, to 0.01 g. Charge = current × time in seconds.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, on = s.t > 0 && s.t < +p.min * 60, m = deposit(+p.I, Math.min(s.t, +p.min * 60)), i, clk = (c && c.clock) || 0;
      var df = S('defs', null, g);
      grad(df, 'el-cu', [[0, '#8a4a1c'], [0.3, '#e59a5c'], [0.55, '#c87533'], [1, '#7a3f15']], { x2: 1, y2: 0 });
      grad(df, 'el-gr', [[0, '#1f2328'], [0.35, '#5b636d'], [0.6, '#3a3f46'], [1, '#16191d']], { x2: 1, y2: 0 });
      grad(df, 'el-dep', [[0, '#f0a17c'], [0.5, '#d9825b'], [1, '#a6532f']], { x2: 1, y2: 0 });
      grad(df, 'el-pack', [[0, '#2b84d0'], [1, '#15528a']]);
      grad(df, 'el-knob', [[0, '#e2e8f0'], [1, '#475569']], { radial: true, cx: 0.35, cy: 0.3, r: 0.8 });
      // wall socket with the power pack plugged in
      S('rect', { x: 596, y: 196, width: 34, height: 44, rx: 6, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('rect', { x: 607, y: 208, width: 4, height: 9, fill: '#475569' }, g); S('rect', { x: 616, y: 208, width: 4, height: 9, fill: '#475569' }, g);
      S('path', { d: 'M580 140C600 150 612 180 613 214', fill: 'none', stroke: '#1e293b', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      deck(g);
      var blue = p.el === 'graphite' ? Math.max(0.15, 0.62 - m * 1.2) : 0.62, elc = p.el === 'copper' ? 'url(#el-cu)' : 'url(#el-gr)';
      var aw = p.el === 'copper' ? Math.max(8, 18 - m * 30) : 18, ly = 358 - 4 - 186 * 0.78;
      shadow(g, 220, 360, 124, 5);
      A.beaker(g, { x: 220, y: 358, w: 230, h: 200, level: 0.78, col: '#2f7fd6', op: blue, inside: function () {
        for (i = 0; i < 2; i++) { var rp = (clk * 0.4 + i / 2) % 1; S('ellipse', { cx: 220, cy: ly + 1, rx: 10 + rp * 60, ry: 1 + rp * 2, fill: 'none', stroke: '#fff', 'stroke-opacity': (0.5 * (1 - rp)).toFixed(2) }, g); }
        if (on) {
          var ir = LLLab.rng(5), spd = +p.I / 0.4;
          for (i = 0; i < 10; i++) { var bx = 172 + ((ir() * 104 - clk * 9 * spd) % 104 + 104) % 104, by = 222 + ir() * 104 + Math.sin(clk * 2 + i) * 2; S('circle', { cx: bx, cy: by, r: 3.2, fill: '#93c5fd', stroke: '#1e40af', 'stroke-width': 0.8 }, g); }
          for (i = 0; i < 6; i++) { var sx = 172 + ((ir() * 104 + clk * 6 * spd) % 104 + 104) % 104, sy = 222 + ir() * 104 + Math.cos(clk * 2 + i) * 2; S('circle', { cx: sx, cy: sy, r: 2.6, fill: '#f5f3ff', stroke: '#7e22ce', 'stroke-width': 0.7, 'fill-opacity': 0.9 }, g); }
        }
        var cw = 18 + m * 40, cxl = 150 - m * 20;
        S('rect', { x: cxl, y: 120, width: cw, height: 214, rx: 2, fill: elc }, g);
        S('rect', { x: cxl + 2, y: 124, width: 3, height: 206, fill: '#fff', 'fill-opacity': 0.3 }, g);
        if (m > 0.005) {
          S('rect', { x: cxl, y: 200, width: cw, height: 134, rx: 2, fill: 'url(#el-dep)', 'fill-opacity': 0.97 }, g);
          var nr = LLLab.rng(14), nn = Math.min(26, Math.round(6 + m * 120));
          for (i = 0; i < nn; i++) { var side = i % 2, nx = side ? cxl + cw : cxl, ny = 204 + nr() * 126; S('circle', { cx: nx, cy: ny, r: 1.4 + nr() * (1 + m * 8), fill: '#d9825b', stroke: '#a6532f', 'stroke-width': 0.5 }, g); }
        }
        S('rect', { x: 280, y: 120, width: aw, height: 214, rx: 2, fill: elc }, g);
        S('rect', { x: 282, y: 124, width: 3, height: 206, fill: '#fff', 'fill-opacity': p.el === 'copper' ? 0.3 : 0.15 }, g);
        if (p.el === 'copper' && m > 0.02) { var pr = LLLab.rng(22); for (i = 0; i < 10; i++) S('circle', { cx: 280 + pr() * aw, cy: 214 + pr() * 116, r: 0.8 + pr() * 1.4, fill: '#7a3f15', 'fill-opacity': 0.7 }, g); }
        if (on && p.el === 'graphite') A.bubbles(g, { x0: 278, x1: 304, y0: 330, y1: 210, n: 12, t: s.t / 2, seed: 4 });
      } });
      // power pack with ammeter
      S('rect', { x: 380, y: 60, width: 200, height: 120, rx: 16, fill: 'url(#el-pack)', stroke: '#0f3b66', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 386, y: 64, width: 188, height: 6, rx: 3, fill: '#fff', 'fill-opacity': 0.18 }, g);
      S('rect', { x: 396, y: 74, width: 140, height: 46, rx: 8, fill: '#0f1a12' }, g);
      txt(g, 466, 106, (on ? (+p.I).toFixed(2) : '0.00') + ' A', { 'text-anchor': 'middle', class: 'lcd-text' });
      S('circle', { cx: 480, cy: 150, r: 13, fill: 'url(#el-knob)', stroke: '#1e293b' }, g);
      S('line', { x1: 480, y1: 150, x2: 480 + 9 * Math.cos(-2.4 + +p.I * 3), y2: 150 + 9 * Math.sin(-2.4 + +p.I * 3), stroke: '#1e293b', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      txt(g, 480, 175, 'current', { 'text-anchor': 'middle', style: 'fill:#dbeafe;font-size:8.5px;font-weight:700' });
      S('circle', { cx: 420, cy: 150, r: 11, fill: '#111827', stroke: '#475569' }, g); S('circle', { cx: 540, cy: 150, r: 11, fill: '#e23b3b', stroke: '#7f1d1d' }, g);
      txt(g, 420, 155, '−', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:800' });
      txt(g, 540, 155, '+', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:800' });
      S('circle', { cx: 556, cy: 90, r: 6, fill: on ? '#4ade80' : '#374151', filter: on ? 'url(#ll-glow)' : null }, g);
      txt(g, 556, 110, on ? 'ON' : 'OFF', { 'text-anchor': 'middle', style: 'fill:#dbeafe;font-size:8.5px;font-weight:800' });
      // leads
      var dC = 'M159 120C159 40 420 40 420 139', dA = 'M289 120C289 20 540 10 540 139';
      S('path', { d: dC, fill: 'none', stroke: '#94a3b8', 'stroke-width': 6 }, g);
      S('path', { d: dC, fill: 'none', stroke: '#1e293b', 'stroke-width': 3.8 }, g);
      S('path', { d: dA, fill: 'none', stroke: '#fca5a5', 'stroke-width': 6, 'stroke-opacity': 0.6 }, g);
      S('path', { d: dA, fill: 'none', stroke: '#e23b3b', 'stroke-width': 3.8 }, g);
      // electrons flow from the anode round the circuit to the cathode; speed follows the current
      if (on) {
        var ph = clk * 0.12 * (+p.I / 0.4);
        for (i = 0; i < 9; i++) {
          var u = (ph + i / 9) % 1, pa = bez(WIRE_A[0], WIRE_A[1], WIRE_A[2], WIRE_A[3], u), pc = bez(WIRE_C[0], WIRE_C[1], WIRE_C[2], WIRE_C[3], 1 - u);
          S('circle', { cx: pa[0].toFixed(1), cy: pa[1].toFixed(1), r: 3, fill: '#fde047', stroke: '#a16207', 'stroke-width': 0.7 }, g);
          S('circle', { cx: pc[0].toFixed(1), cy: pc[1].toFixed(1), r: 3, fill: '#fde047', stroke: '#a16207', 'stroke-width': 0.7 }, g);
        }
        A.pill(g, 290, 30, 'e⁻ electrons flow: anode → power pack → cathode', '#A16207');
      }
      S('rect', { x: 150, y: 112, width: 18, height: 10, rx: 3, fill: '#111827' }, g); S('rect', { x: 280, y: 112, width: 18, height: 10, rx: 3, fill: '#e23b3b' }, g);
      A.tag(g, 150 - m * 20, 250, 60, 170, 'cathode (−)', '#475569');
      A.tag(g, 298, 250, 380, 240, 'anode (+)', '#B91C1C');
      A.tag(g, 200, 330, 380, 300, 'CuSO₄ solution', '#1F6FB2');
      A.stopwatch(g, 566, 358, Math.min(s.t, +p.min * 60));
    },

    particles: {
      focus: { x: 162, y: 290, r: 24 },
      legend: [{ color: '#3b82c4', label: 'Cu²⁺ ion' }, { color: '#c87533', label: 'Copper atom' }, { color: '#e03a3a', label: 'Oxygen (graphite anode)' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 18; i++) ps.push({ x: 60 + r() * (w - 120), y: 20 + r() * (h - 40) }); return { ps: ps, dep: 0, r: r, o: [], clk: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var on = s.t > 0 && s.t < +p.min * 60, r = P.r, sp = 30 * +p.I / 0.4, dark = wellDark(cs), x, y;
        P.clk += dt;
        var sol = g.createLinearGradient(0, 0, w, 0); sol.addColorStop(0, 'rgba(47,127,214,.22)'); sol.addColorStop(1, 'rgba(47,127,214,.12)'); g.fillStyle = sol; g.fillRect(0, 0, w, h);
        // cathode: copper atoms, plus the new layer that builds up
        for (y = 8; y < h; y += 13) for (x = 6; x <= 20; x += 13) ball(g, x + (Math.floor(y / 13) % 2) * 3, y, 6.2, '#c87533');
        var cols = Math.floor(P.dep / 6);
        for (var cc = 0; cc < cols; cc++) for (y = 8 + (cc % 2) * 6; y < h; y += 13) ball(g, 32 + cc * 6, y, 6, '#d9825b');
        if (on) for (var e = 0; e < 6; e++) { var ey = ((P.clk * 60 + e * h / 6) % h); ball(g, 14, ey, 2.6, '#fde047'); }
        // anode
        if (p.el === 'copper') { for (y = 8; y < h; y += 13) for (x = w - 20; x <= w - 6; x += 13) ball(g, x - (Math.floor(y / 13) % 2) * 3, y, 6.2, '#c87533'); }
        else { g.fillStyle = '#3a3f46'; g.fillRect(w - 26, 0, 26, h); g.strokeStyle = 'rgba(160,170,180,.35)'; g.lineWidth = 1; for (y = 0; y < h; y += 9) { g.beginPath(); g.moveTo(w - 26, y); g.lineTo(w, y + 4); g.stroke(); } }
        g.fillStyle = '#111827'; g.beginPath(); g.arc(14, 14, 9, 0, 6.283); g.fill(); g.fillStyle = '#e23b3b'; g.beginPath(); g.arc(w - 14, 14, 9, 0, 6.283); g.fill();
        g.fillStyle = '#fff'; g.font = '800 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('−', 14, 18.5); g.fillText('+', w - 14, 18.5); g.textAlign = 'left';
        if (on) { label(g, '← Cu²⁺ ions are pulled to the − electrode', w / 2, 16, dark, 'center', 10.5); }
        P.ps.forEach(function (o) {
          var ox = o.x;
          o.x += (on ? -sp : 0) * dt + (r() - 0.5) * 8; o.y += (r() - 0.5) * 8;
          o.y = Math.max(8, Math.min(h - 8, o.y));
          if (o.x < 34 + P.dep) { P.dep = Math.min(30, P.dep + 0.15); o.x = w - 40; if (p.el === 'graphite') P.o.push({ x: w - 34, y: o.y }); }
          if (on) { g.strokeStyle = 'rgba(59,130,196,.25)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x + 10, o.y); g.lineTo(o.x + 3, o.y); g.stroke(); g.lineCap = 'butt'; }
          ball(g, o.x, o.y, 6.5, '#3b82c4');
          g.fillStyle = '#fff'; g.font = '800 8px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('2+', o.x, o.y + 3); g.textAlign = 'left';
        });
        P.o = P.o.filter(function (b) { b.y -= 50 * dt; ball(g, b.x - 3, b.y, 3.6, '#e03a3a'); ball(g, b.x + 3, b.y, 3.6, '#e03a3a'); return b.y > 0; });
        return 'Cu²⁺ ions are attracted to the negative cathode. Each gains 2 electrons and becomes a copper atom, so the cathode gets heavier. ' +
          (p.el === 'copper' ? 'Copper atoms at the anode lose electrons and dissolve, so the solution stays blue.' : 'At a graphite anode, oxygen is given off and the blue colour slowly fades.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
