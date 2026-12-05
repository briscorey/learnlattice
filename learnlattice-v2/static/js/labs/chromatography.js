/* Lab: Paper chromatography of inks. Who wrote the mystery note?
 * Five spots on a 10 cm strip, start line 1.5 cm from the bottom, solvent front rising to about 8 cm:
 *   front(t) = 8 x (1 - exp(-t / tau)), tau = 90 s for water, 160 s for ethanol.
 * Each dye has its own Rf in each solvent (illustrative values): spot distance = Rf x front distance.
 * Permanent marker does not dissolve in water (Rf 0) but does in ethanol.
 * A start line drawn in ballpoint pen dissolves too and smears up the paper; pencil does not.
 */
(function (root) {
  'use strict';
  var DYES = {
    blue: { col: '#2f5fd0', rf: { water: 0.72, ethanol: 0.55 } },
    red: { col: '#d43a5a', rf: { water: 0.45, ethanol: 0.66 } },
    yellow: { col: '#e8c21c', rf: { water: 0.88, ethanol: 0.74 } },
    purple: { col: '#7a3fb0', rf: { water: 0.28, ethanol: 0.40 } },
    black: { col: '#2b2b2b', rf: { water: 0, ethanol: 0.62 } }
  };
  var LANES = [
    { id: 'A', name: 'Black pen A', dyes: ['blue', 'red', 'yellow'] },
    { id: 'B', name: 'Black pen B', dyes: ['purple', 'blue', 'yellow'] },
    { id: 'C', name: 'Green felt-tip', dyes: ['blue', 'yellow'] },
    { id: 'P', name: 'Permanent marker', dyes: ['black'] },
    { id: 'M', name: 'Mystery note', dyes: ['purple', 'blue', 'yellow'] }
  ];
  function front(t, solvent) { return 8 * (1 - Math.exp(-t / (solvent === 'water' ? 90 : 160))); }
  function spots(lane, solvent, f) {
    return LANES.filter(function (l) { return l.id === lane; })[0].dyes
      .map(function (d) { return { dye: d, rf: DYES[d].rf[solvent], dist: DYES[d].rf[solvent] * f }; })
      .sort(function (a, b) { return a.dist - b.dist; });
  }
  var MODEL = { DYES: DYES, LANES: LANES, front: front, spots: spots };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var r1 = function (v) { return Math.round(v * 10) / 10; };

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
  var LANE_INK = { A: '#1f2937', B: '#1f2937', C: '#2e9a52', P: '#111111', M: '#1f2937' };

  root.LLLab.register('chromatography', {
    title: 'Paper chromatography',
    mode: 'timed', maxTime: 600,
    controls: [
      { id: 'solvent', label: 'Solvent', type: 'select', value: 'water', options: [{ v: 'water', label: 'Water' }, { v: 'ethanol', label: 'Ethanol' }] },
      { id: 'line', label: 'Start line drawn in', type: 'select', value: 'pencil', options: [{ v: 'pencil', label: 'Pencil' }, { v: 'pen', label: 'Ballpoint pen' }] }
    ],
    actions: LANES.map(function (l) { return { id: 'm' + l.id, label: 'Measure ' + l.name, record: true }; }),
    init: function () { return { t: 0, lane: 'A' }; },
    step: function (s, dt) { return { t: s.t + dt, lane: s.lane }; },
    act: function (s, id) { return { t: s.t, lane: id.slice(1) }; },
    done: function (s, p) { return front(s.t, p.solvent) > 7.95; },
    readings: function (s, p) {
      var f = front(s.t, p.solvent), lane = LANES.filter(function (l) { return l.id === s.lane; })[0];
      var sp = spots(s.lane, p.solvent, f), moved = sp.filter(function (x) { return x.dist > 0.05; });
      var out = { lane: lane.name, front: r1(f), n: moved.length, colours: moved.map(function (x) { return x.dye; }).join(', ') || 'none moved' };
      [0, 1, 2].forEach(function (i) {
        var x = moved[i];
        out['d' + i] = x ? r1(x.dist) : null;
        out['rf' + i] = x && f > 0.2 ? Math.round(r1(x.dist) / r1(f) * 100) / 100 : null;
      });
      return out;
    },
    readoutText: function (r) { return 'Solvent front: ' + r.front.toFixed(1) + ' cm from the start line  ·  Selected: ' + r.lane; },
    columns: [{ key: 'lane', label: 'Ink' }, { key: 'front', label: 'Solvent front (cm)', dp: 1 }, { key: 'colours', label: 'Spots, lowest first' },
      { key: 'd0', label: 'Spot 1 (cm)', dp: 1 }, { key: 'rf0', label: 'Rf 1', dp: 2 }, { key: 'd1', label: 'Spot 2 (cm)', dp: 1 }, { key: 'rf1', label: 'Rf 2', dp: 2 }, { key: 'd2', label: 'Spot 3 (cm)', dp: 1 }, { key: 'rf2', label: 'Rf 3', dp: 2 }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Spots, lowest first', yLabel: 'Rf value', yMax: 1,
      bars: [{ key: 'rf0', label: 'Spot 1' }, { key: 'rf1', label: 'Spot 2' }, { key: 'rf2', label: 'Spot 3' }],
      series: function (p, r) { return r.lane + ' (' + p.solvent + ')'; } },
    notes: 'Rf = distance moved by the spot ÷ distance moved by the solvent, both from the start line. The Rf values here are illustrative, not measured for real brands. Wait for the solvent to rise most of the way, then use the Measure buttons: each one adds that ink\'s spots to the table.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = front(s.t, p.solvent), sc = 26, bottom = 330, start = bottom - 1.5 * sc, x0 = 120, lw = 60, pw = LANES.length * lw + 20, clk = (c && c.clock) || 0, i;
      var water = p.solvent === 'water', solCol = water ? '#7fb8e6' : '#8fd6a8', ptop = bottom - 10 * sc, fy = start - f * sc;
      var d = S('defs', null, g);
      grad(d, 'chrom-paper', [[0, '#fffef9'], [1, '#f3eedf']], { x2: 1, y2: 0 });
      grad(d, 'chrom-wet', [[0, solCol, 0.18], [0.85, solCol, 0.32], [1, solCol, 0.45]]);
      grad(d, 'chrom-rod', [[0, '#ffffff', 0.9], [0.5, '#cfe3f3', 0.6], [1, '#8fb8da', 0.9]]);
      Object.keys(DYES).forEach(function (k) {
        grad(d, 'chrom-' + k, [[0, DYES[k].col, 0.95], [0.6, DYES[k].col, 0.75], [1, DYES[k].col, 0]], { radial: true });
        grad(d, 'chrom-t' + k, [[0, DYES[k].col, 0.3], [1, DYES[k].col, 0.02]]);
      });
      deck(g);
      // formula card and pens on the bench
      S('rect', { x: 476, y: 22, width: 158, height: 70, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      txt(g, 555, 44, 'Rf =', { 'text-anchor': 'middle', class: 'value', style: 'font-size:14px' });
      txt(g, 555, 62, 'distance moved by spot', { 'text-anchor': 'middle', class: 'label', style: 'font-size:10.5px;font-weight:700' });
      S('line', { x1: 492, x2: 618, y1: 67, y2: 67, stroke: 'var(--lab-muted)', 'stroke-width': 1.2 }, g);
      txt(g, 555, 81, 'distance moved by solvent', { 'text-anchor': 'middle', class: 'label', style: 'font-size:10.5px;font-weight:700' });
      [['#1f2937', 0], ['#1f2937', 1], ['#2e9a52', 2], ['#111', 3]].forEach(function (pn) {
        var py = 318 + pn[1] * 9, px = 488;
        S('rect', { x: px, y: py, width: 110, height: 7, rx: 3.5, fill: pn[0], stroke: '#94a3b8', 'stroke-width': 0.6, transform: 'rotate(-4 ' + px + ' ' + py + ')' }, g);
        S('rect', { x: px + 82, y: py, width: 28, height: 7, rx: 3.5, fill: '#e2e8f0', 'fill-opacity': 0.5, transform: 'rotate(-4 ' + px + ' ' + py + ')' }, g);
      });
      S('path', { d: 'M486 356l118 -6l10 3l-10 3l-118 6z', fill: '#f2b705', stroke: '#a16207', 'stroke-width': 0.8 }, g);
      shadow(g, 270, 358, 190, 5);
      var lvl = 356 - 4 - (296 - 14) * 0.11;
      A.beaker(g, { x: 270, y: 356, w: 370, h: 296, level: 0.11, col: water ? '#9ec9ea' : '#bfe5cb', op: 0.6, marks: false, inside: function () {
        S('rect', { x: x0 - 20, y: ptop, width: pw, height: 10 * sc, fill: 'url(#chrom-paper)', stroke: '#e2dccb', filter: 'url(#ll-shadow)' }, g);
        var fr = LLLab.rng(9);
        for (i = 0; i < 16; i++) { var fx = x0 - 14 + fr() * (pw - 12); S('path', { d: 'M' + fx + ' ' + (ptop + 4) + 'q' + (fr() * 6 - 3) + ' ' + 130 + ' 0 ' + 254, fill: 'none', stroke: '#c9bf9f', 'stroke-opacity': 0.35, 'stroke-width': 0.7 }, g); }
        if (p.solvent && LANES) S('rect', { x: x0 + LANES.map(function (l) { return l.id; }).indexOf(s.lane) * lw - 4, y: ptop + 4, width: lw - 12, height: 10 * sc - 8, rx: 6, fill: '#7E22CE', 'fill-opacity': 0.06 }, g);
        if (s.t > 0) {
          var wd = 'M' + (x0 - 20) + ' ' + bottom;
          for (var wx = 0; wx <= pw; wx += 20) wd += 'L' + (x0 - 20 + wx) + ' ' + (fy + Math.sin(wx / 23 + clk * 1.5) * 1.6).toFixed(1);
          S('path', { d: wd + 'L' + (x0 - 20 + pw) + ' ' + bottom + 'z', fill: 'url(#chrom-wet)' }, g);
        }
        S('line', { x1: x0 - 20, x2: x0 - 20 + pw, y1: fy, y2: fy, stroke: '#1F6FB2', 'stroke-dasharray': '5 3', 'stroke-width': 1.5 }, g);
        if (p.line === 'pencil') S('line', { x1: x0 - 14, x2: x0 + LANES.length * lw - 6, y1: start, y2: start, stroke: '#888', 'stroke-width': 1.2 }, g);
        else {
          S('line', { x1: x0 - 14, x2: x0 + LANES.length * lw - 6, y1: start, y2: start, stroke: '#2f5fd0', 'stroke-width': 1.4, opacity: s.t > 0 ? 0.35 : 1 }, g);
          if (s.t > 0) S('rect', { x: x0 - 14, y: start - f * 0.7 * sc, width: LANES.length * lw + 8, height: f * 0.7 * sc, fill: '#2f5fd0', 'fill-opacity': 0.12 }, g);
        }
        LANES.forEach(function (l, k) {
          var cx = x0 + k * lw + lw / 2 - 10;
          if (s.t <= 0) { S('circle', { cx: cx, cy: start, r: 6, fill: LANE_INK[l.id], 'fill-opacity': 0.25 }, g); S('circle', { cx: cx, cy: start, r: 4.5, fill: LANE_INK[l.id] }, g); }
          spots(l.id, p.solvent, f).forEach(function (sp) {
            var y = start - sp.dist * sc, rx = 4 + sp.dist * 1.4, ry = 3 + sp.dist * 0.9;
            if (sp.dist > 0.05) S('path', { d: 'M' + (cx - rx * 0.7) + ' ' + y + 'L' + (cx - 2.5) + ' ' + start + 'h5L' + (cx + rx * 0.7) + ' ' + y + 'z', fill: 'url(#chrom-t' + sp.dye + ')' }, g);
            S('ellipse', { cx: cx, cy: y, rx: rx + 2.5, ry: ry + 2, fill: 'url(#chrom-' + sp.dye + ')' }, g);
            S('ellipse', { cx: cx, cy: y, rx: rx * 0.8, ry: ry * 0.75, fill: DYES[sp.dye].col, 'fill-opacity': sp.dist > 0.05 ? 0.75 : 0.9 }, g);
          });
          txt(g, cx, ptop + 18, l.id, { 'text-anchor': 'middle', style: 'font-size:13px;font-weight:800;fill:' + (l.id === s.lane ? '#7E22CE' : '#475569') });
        });
        // ruler beside the paper, 0 at the start line
        S('rect', { x: 424, y: start - 8.75 * sc, width: 22, height: 9.05 * sc, rx: 3, fill: '#fef9c3', 'fill-opacity': 0.92, stroke: '#ca8a04', 'stroke-width': 0.8 }, g);
        for (var mm = 0; mm <= 16; mm++) { var ty = start - mm * sc / 2; S('line', { x1: 424, x2: 424 + (mm % 2 ? 5 : 9), y1: ty, y2: ty, stroke: '#713f12', 'stroke-width': 1 }, g); if (!(mm % 2)) txt(g, 441, ty + 3, String(mm / 2), { 'text-anchor': 'middle', style: 'font-size:8.5px;font-weight:800;fill:#713f12' }); }
        txt(g, 435, start - 8.75 * sc + 9, 'cm', { 'text-anchor': 'middle', style: 'font-size:7.5px;font-weight:800;fill:#713f12' });
        for (i = 0; i < 3; i++) { var ph = (clk * 0.5 + i / 3) % 1; S('ellipse', { cx: 150 + i * 120, cy: lvl + 1, rx: 6 + ph * 34, ry: 1 + ph * 1.5, fill: 'none', stroke: '#fff', 'stroke-opacity': (0.6 * (1 - ph)).toFixed(2), 'stroke-width': 1.2 }, g); }
      } });
      // glass lid, rod and bulldog clips holding the paper
      S('rect', { x: 78, y: 50, width: 384, height: 6, rx: 3, fill: 'url(#ll-glass)', stroke: 'var(--lab-glass)', 'stroke-width': 1.2 }, g);
      S('rect', { x: 70, y: ptop - 12, width: 400, height: 8, rx: 4, fill: 'url(#chrom-rod)', stroke: '#9cbfdc' }, g);
      [x0 - 8, x0 + pw - 52].forEach(function (x) {
        S('rect', { x: x, y: ptop - 15, width: 22, height: 16, rx: 3, fill: '#C2410C' }, g);
        S('rect', { x: x + 2, y: ptop - 13, width: 18, height: 4, rx: 2, fill: '#fff', 'fill-opacity': 0.35 }, g);
        S('path', { d: 'M' + (x + 4) + ' ' + (ptop - 15) + 'q7 -10 14 0', fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.6 }, g);
      });
      A.pill(g, 270, 26, 'lid keeps the tank full of solvent vapour', '#0E7490');
      txt(g, x0 - 16, fy - 5, 'front', { style: 'fill:#1F6FB2;font-size:11px;font-weight:800' });
      txt(g, x0 - 16, start + 14, 'start', { style: 'fill:#475569;font-size:11px;font-weight:800' });
      // ink key
      S('rect', { x: 476, y: 108, width: 158, height: 30 + LANES.length * 22, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      txt(g, 490, 130, 'Inks', { class: 'value', style: 'font-size:14px' });
      LANES.forEach(function (l, k) {
        var sel = l.id === s.lane;
        if (sel) S('rect', { x: 482, y: 141 + k * 22, width: 146, height: 19, rx: 9.5, fill: '#7E22CE', 'fill-opacity': 0.14 }, g);
        S('circle', { cx: 494, cy: 150 + k * 22, r: 4, fill: LANE_INK[l.id] === '#111111' ? '#475569' : LANE_INK[l.id] === '#1f2937' ? '#64748b' : LANE_INK[l.id] }, g);
        txt(g, 503, 154 + k * 22, l.id + ': ' + l.name, { class: 'label', style: 'font-size:12px;font-weight:' + (sel ? 800 : 500) });
      });
    },

    particles: {
      focus: function (st, p) { return { x: 130, y: 291 - front(st.t, p.solvent) * 26 * 0.6, r: 22 }; },
      legend: [{ color: '#2f5fd0', label: 'Dye that sticks less to paper' }, { color: '#7a3fb0', label: 'Dye that sticks more' }, { color: '#9cc7e8', label: 'Solvent' }],
      init: function (p, w, h, r) {
        var ps = []; for (var i = 0; i < 40; i++) ps.push({ x: r() * w, y: h - r() * 60, k: 'sol' });
        for (i = 0; i < 10; i++) ps.push({ x: 60 + r() * 60, y: h - 70, k: i % 2 ? 'blue' : 'purple', stuck: 0 });
        return { ps: ps, r: r, clk: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var f = front(s.t, p.solvent) / 8, top = h - 20 - f * (h - 40), r = P.r, dark = wellDark(cs);
        P.clk += dt;
        // cellulose fibres of the paper
        var fr = LLLab.rng(4);
        for (var k = 0; k < 16; k++) {
          var x = fr() * w, x2 = x + (fr() - 0.5) * 80;
          g.strokeStyle = dark ? 'rgba(214,200,160,' + (0.14 + fr() * 0.12).toFixed(2) + ')' : 'rgba(176,150,100,' + (0.22 + fr() * 0.15).toFixed(2) + ')';
          g.lineWidth = 5 + fr() * 6; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, -10); g.bezierCurveTo(x + (fr() - 0.5) * 70, h * 0.35, x2 + (fr() - 0.5) * 70, h * 0.65, x2, h + 10); g.stroke();
        }
        g.lineCap = 'butt';
        label(g, 'paper fibres (cellulose)', 8, 16, dark);
        var wg = g.createLinearGradient(0, top, 0, h); wg.addColorStop(0, 'rgba(120,180,235,.32)'); wg.addColorStop(1, 'rgba(90,150,220,.16)');
        g.fillStyle = wg; g.beginPath(); g.moveTo(0, h);
        for (var wx = 0; wx <= w; wx += 10) g.lineTo(wx, top + Math.sin(wx / 25 + P.clk * 2) * 2.5);
        g.lineTo(w, h); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(31,111,178,.6)'; g.setLineDash([5, 3]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, top); g.lineTo(w, top); g.stroke(); g.setLineDash([]);
        if (top > 26) label(g, 'solvent front', w - 8, top - 6, dark, 'right');
        P.ps.forEach(function (o) {
          if (o.k === 'sol') { o.y -= (s.t > 0 && s.t < 600 ? 40 : 0) * dt; if (o.y < top) o.y = h - r() * 20; }
          else if (s.t > 0) {
            var grip = o.k === 'purple' ? 0.75 : 0.35; // fraction of time stuck to the paper
            if (o.stuck > 0) o.stuck -= dt; else if (r() < grip * dt * 6) o.stuck = 0.4; else o.y -= 30 * dt * f * 1.2;
            o.y = Math.max(top + 6, o.y); o.x += (r() - 0.5) * 2;
          }
          if (o.k === 'sol') {
            if (s.t > 0 && s.t < 600) { g.strokeStyle = 'rgba(156,199,232,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(o.x, o.y + 3); g.lineTo(o.x, o.y + 10); g.stroke(); }
            ball(g, o.x, o.y, 2.8, '#9cc7e8');
          } else {
            var col = o.k === 'blue' ? '#2f5fd0' : '#7a3fb0';
            if (o.stuck > 0) { g.strokeStyle = tint(col, 0.3, 0.7); g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, o.y, 9 + o.stuck * 6, 0, 6.283); g.stroke(); }
            var gl = g.createRadialGradient(o.x, o.y, 2, o.x, o.y, 13); gl.addColorStop(0, tint(col, 0.2, 0.45)); gl.addColorStop(1, tint(col, 0.2, 0));
            g.fillStyle = gl; g.beginPath(); g.arc(o.x, o.y, 13, 0, 6.283); g.fill();
            ball(g, o.x, o.y, 6, col);
          }
        });
        // arrow: the solvent moves up the paper
        g.strokeStyle = dark ? 'rgba(160,205,245,.8)' : 'rgba(31,111,178,.75)'; g.fillStyle = g.strokeStyle; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(w - 18, h - 12); g.lineTo(w - 18, Math.max(top + 24, h - 70)); g.stroke();
        g.beginPath(); g.moveTo(w - 24, Math.max(top + 24, h - 70) + 2); g.lineTo(w - 18, Math.max(top + 24, h - 70) - 8); g.lineTo(w - 12, Math.max(top + 24, h - 70) + 2); g.fill();
        return 'The solvent soaks up the paper and carries the dyes with it. A dye that dissolves well and sticks less to the paper travels further, so the dyes in one ink separate.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
