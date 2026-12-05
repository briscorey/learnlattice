/* Lab: How strong is an electromagnet?
 * Insulated wire is coiled round a nail and connected to a power supply. The magnet's strength is measured by
 * the number of paperclips it can lift in a chain.
 * Model (illustrative): clips = 0.12 x turns x current (A) with an iron core, 0.012 x turns x current with no
 * core (air). Each test varies by +/-1 clip (how the clips hang).
 */
(function (root) {
  'use strict';
  var CORE = { iron: 0.12, steel: 0.09, none: 0.012 };
  function clips(n, I, core) { return Math.min(30, CORE[core] * n * I); }
  var MODEL = { clips: clips, CORE: CORE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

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
  root.LLLab.register('electromagnet', {
    title: 'How strong is an electromagnet?',
    mode: 'steps',
    controls: [
      { id: 'n', label: 'Turns of wire', type: 'range', min: 10, max: 60, step: 10, value: 20, unit: 'turns' },
      { id: 'I', label: 'Current', type: 'range', min: 0.5, max: 2.5, step: 0.5, value: 1, unit: 'A' },
      { id: 'core', label: 'Core', type: 'select', value: 'iron', options: [{ v: 'iron', label: 'Iron nail' }, { v: 'steel', label: 'Steel bolt' }, { v: 'none', label: 'No core (air)' }] }
    ],
    actions: [{ id: 'test', label: 'Switch on and dip in paperclips', primary: true, record: true }],
    init: function (p, r) { return { on: false, r: r, k: 0 }; },
    act: function (s, id, p) { var c = Math.max(0, Math.round(clips(+p.n, +p.I, p.core) + Math.round(s.r() * 2 - 1))); return { on: true, r: s.r, k: c }; },
    readings: function (s, p) { return { n: +p.n, I: +p.I, core: p.core === 'none' ? 'none' : p.core, k: s.on ? s.k : 0 }; },
    readoutText: function (r) { return r.n + ' turns, ' + r.I.toFixed(1) + ' A, ' + (r.core === 'none' ? 'no core' : r.core + ' core') + '  ·  paperclips lifted: ' + r.k; },
    columns: [{ key: 'n', label: 'Turns', dp: 0 }, { key: 'I', label: 'Current (A)', dp: 1 }, { key: 'core', label: 'Core' }, { key: 'k', label: 'Paperclips lifted', dp: 0 }],
    tiles: ['n', 'I', 'k'],
    graph: { x: 'n', y: 'k', xLabel: 'Number of turns', yLabel: 'Paperclips lifted', groupBySeries: true, join: false, xMax: function () { return 60; }, yMax: function () { return 32; },
      series: function (p) { return p.I + ' A, ' + (p.core === 'none' ? 'no core' : p.core); } },
    notes: 'Illustrative model. More turns or more current makes a stronger magnetic field. An iron core concentrates the field, so it is much stronger than air. Switch off between tests: the coil gets warm.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, n = +p.n, I = +p.I, nx = 250, top = 100, bot = 250, clock = (ctx && ctx.clock) || 0, k, j;
      var strength = s.on ? Math.min(1, clips(n, I, p.core) / 30) : 0;
      var d = S('defs', null, g);
      vLin(d, 'em-cu', [[0, '#7c2d12'], [0.35, '#f59e5b'], [0.6, '#c2410c'], [1, '#7c2d12']], true);
      vLin(d, 'em-iron', [[0, '#4b5563'], [0.35, '#d1d5db'], [0.6, '#6b7280'], [1, '#374151']]);
      vLin(d, 'em-steel', [[0, '#64748b'], [0.35, '#f1f5f9'], [0.6, '#94a3b8'], [1, '#475569']]);
      vLin(d, 'em-psu', [[0, '#3b82f6'], [1, '#1d4ed8']], true);
      vRad(d, 'em-led', [[0, '#bbf7d0'], [0.5, '#22c55e'], [1, '#14532d']], 0.4, 0.4, 0.6);
      vRad(d, 'em-e', [[0, '#dbeafe'], [0.5, '#3b82f6'], [1, '#1e3a8a']], 0.35, 0.35, 0.65);
      vRad(d, 'em-fieldglow', [[0, '#60a5fa', 0.35], [1, '#60a5fa', 0]]);
      vRoom(g, d, 'em');
      // power supply with its ammeter
      vShadow(g, 518, 360, 95, 6, 0.22);
      S('rect', { x: 425, y: 226, width: 186, height: 132, rx: 14, fill: 'url(#em-psu)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 431, y: 232, width: 174, height: 120, rx: 10, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.25 }, g);
      A.meter(g, { x: 440, y: 240, w: 110, h: 66, text: (s.on ? I.toFixed(1) : '0.0') + ' A', label: 'ammeter', size: 20, col: '#1e3a8a' });
      S('circle', { cx: 582, cy: 262, r: 13, fill: 'url(#ll-metal)', stroke: '#1e293b' }, g);
      S('line', { x1: 582, y1: 262, x2: 582 + 9 * Math.cos(-2.4 + I / 2.5 * 3.2), y2: 262 + 9 * Math.sin(-2.4 + I / 2.5 * 3.2), stroke: '#1e293b', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: 582, cy: 292, r: 5, fill: s.on ? 'url(#em-led)' : '#334155', stroke: '#0f172a' }, g);
      if (s.on) S('circle', { cx: 582, cy: 292, r: 10, fill: '#22c55e', 'fill-opacity': 0.25 }, g);
      vTxt(g, 518, 326, 'POWER SUPPLY', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800;letter-spacing:1px' });
      S('circle', { cx: 462, cy: 340, r: 8, fill: '#ef4444', stroke: '#7f1d1d' }, g); S('circle', { cx: 574, cy: 340, r: 8, fill: '#111827', stroke: '#9ca3af' }, g);
      // clamp stand holding the electromagnet
      vShadow(g, 166, 360, 50, 5, 0.22);
      A.stand(g, { x: 160, top: 50, arms: [{ y: 90, to: nx, jaw: true }] });
      // magnetic field (only while current flows)
      if (strength > 0) {
        var pulse = 0.75 + 0.25 * Math.sin(clock * 2.2);
        S('ellipse', { cx: nx, cy: (top + bot) / 2 + 10, rx: 40 + strength * 50, ry: 100 + strength * 30, fill: 'url(#em-fieldglow)', opacity: strength * pulse }, g);
        var nl = 1 + Math.round(strength * 4);
        for (k = 1; k <= nl; k++) {
          var wdt = 26 + k * 17, op = (0.65 - k * 0.08) * pulse;
          [1, -1].forEach(function (sd) {
            S('path', { d: 'M' + nx + ' ' + (top - 4) + 'C' + (nx + sd * wdt * 1.6) + ' ' + (top - 40 - k * 8) + ' ' + (nx + sd * wdt * 1.6) + ' ' + (bot + 50 + k * 8) + ' ' + nx + ' ' + (bot + 18), fill: 'none', stroke: '#3b82f6', 'stroke-width': 1.8, 'stroke-opacity': op, 'stroke-dasharray': '7 5', 'stroke-dashoffset': -clock * 12 }, g);
          });
        }
      }
      // coil: back halves, core, front halves
      var turnsShown = Math.min(30, n / 2), dy = (bot - top - 10) / turnsShown;
      for (k = 0; k < turnsShown; k++) { var yb = top + 10 + k * dy; S('path', { d: 'M' + (nx - 16) + ' ' + yb + 'A16 4 0 0 1 ' + (nx + 16) + ' ' + yb, fill: 'none', stroke: '#7c2d12', 'stroke-width': 2.4 }, g); }
      if (p.core === 'iron') {
        S('rect', { x: nx - 6, y: top, width: 12, height: bot - top + 8, fill: 'url(#em-iron)' }, g);
        S('ellipse', { cx: nx, cy: top - 2, rx: 13, ry: 4, fill: 'url(#em-iron)', stroke: '#374151' }, g);
        S('path', { d: 'M' + (nx - 6) + ' ' + (bot + 8) + 'L' + nx + ' ' + (bot + 24) + 'L' + (nx + 6) + ' ' + (bot + 8) + 'z', fill: 'url(#em-iron)' }, g);
      } else if (p.core === 'steel') {
        S('rect', { x: nx - 7, y: top, width: 14, height: bot - top + 12, fill: 'url(#em-steel)' }, g);
        S('path', { d: 'M' + (nx - 14) + ' ' + (top - 8) + 'h28v10h-28z', fill: 'url(#em-steel)', stroke: '#475569' }, g);
        for (k = 0; k < 6; k++) S('line', { x1: nx - 7, x2: nx + 7, y1: bot - 2 + k * 2.4, y2: bot + k * 2.4, stroke: '#475569', 'stroke-width': 0.8 }, g);
      } else {
        S('rect', { x: nx - 8, y: top, width: 16, height: bot - top + 8, rx: 3, fill: '#e0f2fe', 'fill-opacity': 0.25, stroke: '#7dd3fc', 'stroke-dasharray': '3 3' }, g);
        vTxt(g, nx - 30, top + 6, 'air', { 'text-anchor': 'end', class: 'label', style: 'font-size:12px;font-weight:700' });
      }
      for (k = 0; k < turnsShown; k++) {
        var yf = top + 10 + k * dy;
        S('path', { d: 'M' + (nx - 16) + ' ' + yf + 'A16 4 0 0 0 ' + (nx + 16) + ' ' + yf, fill: 'none', stroke: 'url(#em-cu)', 'stroke-width': 3 }, g);
      }
      // leads to the power supply, with electrons moving while it is switched on
      function lead(xa, ya, xb, yb, col, sag) {
        var c1 = [xa + 40, ya + sag], c2 = [xb, yb + sag * 0.4];
        var dd = 'M' + xa + ' ' + ya + 'C' + c1[0] + ' ' + c1[1] + ' ' + c2[0] + ' ' + c2[1] + ' ' + xb + ' ' + yb;
        S('path', { d: dd, fill: 'none', stroke: '#cbd5e1', 'stroke-opacity': 0.5, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
        S('path', { d: dd, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
        return function (t) { var u = 1 - t; return [u * u * u * xa + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * xb, u * u * u * ya + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * yb]; };
      }
      var lr = lead(nx + 16, top + 10, 462, 340, '#ef4444', 60), lb = lead(574, 340, nx + 16, bot, '#27303f', 40);
      if (s.on) [lb, lr].forEach(function (f, q) {
        var off = (clock * 0.12 * I + q * 0.3) % 1;
        for (var e = 0; e < 10; e++) { var pt = f(((e + off) / 10) % 1); S('circle', { cx: pt[0], cy: pt[1], r: 2.6, fill: 'url(#em-e)' }, g); }
      });
      A.pill(g, nx + 84, top + 30, n + ' turns', '#C2410C');
      // paperclip chains (swing gently)
      var c = s.on ? s.k : 0, tipY = p.core === 'none' ? bot + 10 : bot + 22;
      for (var ch = 0; ch < 3; ch++) {
        var cnt = 0; for (j = ch; j < Math.min(c, 30); j += 3) cnt++;
        if (!cnt) continue;
        var ax = nx + (ch - 1) * 10, sw = Math.sin(clock * 1.6 + ch * 1.3) * 2.5 + (ch - 1) * 3;
        var grp = S('g', { transform: 'rotate(' + sw.toFixed(2) + ' ' + ax + ' ' + tipY + ')' }, g);
        for (var lk = 0; lk < cnt; lk++) {
          var cy = tipY + 6 + lk * 8.2, rot = lk % 2 ? 'rotate(12 ' + ax + ' ' + cy + ')' : 'rotate(-12 ' + ax + ' ' + cy + ')';
          S('path', { d: 'M' + (ax - 2) + ' ' + (cy + 3) + 'V' + (cy - 3) + 'a2 2 0 0 1 4 0V' + (cy + 4.5) + 'a3 3 0 0 1 -6 0V' + (cy - 5), fill: 'none', stroke: '#cbd5e1', 'stroke-width': 2.6, transform: rot }, grp);
          S('path', { d: 'M' + (ax - 2) + ' ' + (cy + 3) + 'V' + (cy - 3) + 'a2 2 0 0 1 4 0V' + (cy + 4.5) + 'a3 3 0 0 1 -6 0V' + (cy - 5), fill: 'none', stroke: '#64748b', 'stroke-width': 1.1, transform: rot }, grp);
        }
      }
      // dish of paperclips
      vShadow(g, nx, 358, 82, 5, 0.2);
      S('ellipse', { cx: nx, cy: 350, rx: 80, ry: 9, fill: '#dbeafe', 'fill-opacity': 0.55, stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
      var rr = LLLab.rng(9);
      for (var q = 0; q < 22; q++) { var px = nx - 66 + rr() * 132, py = 346 + rr() * 6, a = rr() * 180; S('path', { d: 'M' + (px - 6) + ' ' + (py - 1.5) + 'h10a1.5 1.5 0 0 1 0 3h-11a2 2 0 0 1 0 -4h9', fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.3, transform: 'rotate(' + (a * 0.15 - 12) + ' ' + px + ' ' + py + ')' }, g); }
      if (s.on) A.pill(g, nx + 100, 300, c + ' paperclips', '#15803D');
      else A.pill(g, nx + 100, 300, 'switch on to test', '#475569');
    },

    particles: {
      focus: { x: 250, y: 175, r: 26 },
      title: 'Magnetic field of the coil',
      legend: [{ color: '#2563eb', label: 'Magnetic field line' }, { color: '#c2410c', label: 'Coil carrying current' }, { color: '#facc15', label: 'Current direction (front of coil)' }, { color: '#9ca3af', label: 'Magnetic domains in the core' }],
      init: function (p, w, h, r) { var dm = []; for (var i = 0; i < 24; i++) dm.push({ a: r() * 6.283 }); return { tm: 0, dm: dm }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var cx = w / 2, cy = h / 2, strength = s.on ? Math.min(1, clips(+p.n, +p.I, p.core) / 30) : 0, lines = 1 + Math.round(strength * 6), dark = cDark(cs), k, i;
        P.tm += dt;
        var bgr = g.createRadialGradient(cx, cy, 10, cx, cy, 200); bgr.addColorStop(0, s.on ? 'rgba(96,165,250,' + (0.12 + strength * 0.2) + ')' : 'rgba(148,163,184,.08)'); bgr.addColorStop(1, 'rgba(96,165,250,0)');
        g.fillStyle = bgr; g.fillRect(0, 0, w, h);
        // field lines: outside run N → S, inside the core S → N
        if (s.on) {
          g.lineWidth = 1.8; g.setLineDash([8, 6]); g.lineDashOffset = -P.tm * 22;
          for (i = 1; i <= lines; i++) {
            var rx = 110 + i * 10, ry = 30 + i * 12, al = Math.max(0.35, 1 - i * 0.09);
            g.strokeStyle = 'rgba(37,99,235,' + al + ')';
            g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI, true); g.stroke(); // top: right to left
            g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI, false); g.stroke(); // bottom: right to left
            [[cx - 2, cy - ry], [cx - 2, cy + ry]].forEach(function (q) { g.save(); g.setLineDash([]); g.fillStyle = 'rgba(37,99,235,' + al + ')'; g.beginPath(); g.moveTo(q[0] - 7, q[1]); g.lineTo(q[0] + 3, q[1] - 5); g.lineTo(q[0] + 3, q[1] + 5); g.fill(); g.restore(); });
          }
          g.setLineDash([]);
        }
        // coil back halves
        for (k = 0; k < 9; k++) { g.strokeStyle = '#7c2d12'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx - 80 + k * 20, cy, 6, 26, 0, Math.PI / 2, Math.PI * 1.5); g.stroke(); }
        // core
        if (p.core === 'none') { g.fillStyle = dark ? 'rgba(125,211,252,.12)' : 'rgba(186,230,253,.45)'; g.fillRect(cx - 90, cy - 18, 180, 36); g.fillStyle = cInk(cs); g.font = '600 11px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('air', cx, cy + 4); g.textAlign = 'left'; }
        else {
          var cg = g.createLinearGradient(0, cy - 18, 0, cy + 18); cg.addColorStop(0, p.core === 'iron' ? '#d1d5db' : '#f1f5f9'); cg.addColorStop(0.5, p.core === 'iron' ? '#6b7280' : '#94a3b8'); cg.addColorStop(1, '#374151');
          g.fillStyle = cg; g.fillRect(cx - 90, cy - 18, 180, 36);
          // domains line up with the field when current flows
          var align = s.on ? Math.min(1, 0.25 + strength * 1.2) * (p.core === 'iron' ? 1 : 0.8) : 0;
          P.dm.forEach(function (o, q) {
            var x = cx - 82 + (q % 12) * 15, y = cy - 8 + Math.floor(q / 12) * 16, a = o.a * (1 - align) + Math.sin(P.tm * 3 + q) * 0.05;
            g.save(); g.translate(x + 6, y); g.rotate(a); g.strokeStyle = '#fef3c7'; g.fillStyle = '#fef3c7'; g.lineWidth = 1.6;
            g.beginPath(); g.moveTo(-5, 0); g.lineTo(3, 0); g.stroke(); g.beginPath(); g.moveTo(6, 0); g.lineTo(2, -3); g.lineTo(2, 3); g.fill(); g.restore();
          });
        }
        if (s.on) { g.strokeStyle = 'rgba(37,99,235,.9)'; g.lineWidth = 1.6; g.setLineDash([8, 6]); g.lineDashOffset = P.tm * 22; for (i = -1; i <= 1; i += 2) { g.beginPath(); g.moveTo(cx - 100, cy + i * 9); g.lineTo(cx + 100, cy + i * 9); g.stroke(); } g.setLineDash([]); }
        // coil front halves, with the current moving down the front of each turn
        for (k = 0; k < 9; k++) {
          var tx = cx - 80 + k * 20;
          g.strokeStyle = '#c2410c'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(tx, cy, 6, 26, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
          g.strokeStyle = 'rgba(255,220,180,.7)'; g.lineWidth = 1; g.beginPath(); g.ellipse(tx, cy, 6, 26, 0, -Math.PI / 2.4, Math.PI / 2.4); g.stroke();
          if (s.on) for (var e = 0; e < 2; e++) { var u = ((P.tm * 0.4 * +p.I + e / 2 + k * 0.13) % 1), an = -Math.PI / 2 + u * Math.PI; cBall(g, tx + 6 * Math.cos(an), cy + 26 * Math.sin(an), 2.6, '#facc15'); }
        }
        if (s.on) { cLabel(g, cx + 122, cy, 'N', '#fff', '#dc2626'); cLabel(g, cx - 122, cy, 'S', '#fff', '#2563eb'); }
        else { cLabel(g, cx + 122, cy, 'N', '#fff', 'rgba(148,163,184,.8)'); cLabel(g, cx - 122, cy, 'S', '#fff', 'rgba(148,163,184,.8)'); }
        cLabel(g, cx, 22, s.on ? (strength < 0.25 ? 'weak' : strength < 0.6 ? 'medium' : 'strong') + ' magnetic field' : 'switched off: no field', '#fff', s.on ? '#2563eb' : '#64748b');
        return s.on ? 'Current in the coil makes a magnetic field like a bar magnet. More turns, more current or an iron core packs in more field lines.' : 'No current, no magnetic field.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
