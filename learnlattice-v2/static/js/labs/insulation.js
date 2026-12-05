/* Lab: Which material is the best insulator?
 * 200 cm3 of water at 80 degC in a beaker, wrapped in one material, cooling in a 20 degC room for 20 minutes.
 * Newton's law of cooling: T = 20 + 60 e^(-k t). Uncovered, unwrapped k = 6.8e-4 per second (about 60 degC
 * after 10 minutes). Wrapping multiplies k (illustrative): newspaper 0.75, aluminium foil 0.85, bubble wrap 0.55,
 * cotton wool 0.45. A lid multiplies k by 0.75. Thermometer reads to 0.5 degC.
 */
(function (root) {
  'use strict';
  var K0 = 6.8e-4, MAT = { none: { f: 1, label: 'Nothing', col: null }, newspaper: { f: 0.75, label: 'Newspaper', col: '#d9d4c7' }, foil: { f: 0.85, label: 'Aluminium foil', col: '#cfd4d9' }, bubble: { f: 0.55, label: 'Bubble wrap', col: '#e3f0f7' }, cotton: { f: 0.45, label: 'Cotton wool', col: '#f6f6f2' } };
  function k(mat, lid) { return K0 * MAT[mat].f * (lid === 'yes' ? 0.75 : 1); }
  function temp(mat, lid, t) { return 20 + 60 * Math.exp(-k(mat, lid) * t); }
  var MODEL = { MAT: MAT, k: k, temp: temp };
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
  root.LLLab.register('insulation', {
    title: 'Insulation and cooling',
    mode: 'timed', maxTime: 1200, autoRecordEvery: 60,
    controls: [
      { id: 'mat', label: 'Wrapped in', type: 'select', value: 'none', options: Object.keys(MAT).map(function (m) { return { v: m, label: MAT[m].label }; }) },
      { id: 'lid', label: 'Lid', type: 'select', value: 'no', options: [{ v: 'no', label: 'No lid' }, { v: 'yes', label: 'Cardboard lid' }] }
    ],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s, p) { return { mat: MAT[p.mat].label, lid: p.lid, time: Math.round(s.t), min: Math.round(s.t / 6) / 10, T: Math.round(temp(p.mat, p.lid, s.t) * 2) / 2 }; },
    readoutText: function (r) { return 'Time: ' + r.min.toFixed(1) + ' min  ·  Temperature: ' + r.T.toFixed(1) + ' °C'; },
    columns: [{ key: 'mat', label: 'Material' }, { key: 'lid', label: 'Lid' }, { key: 'min', label: 'Time (min)', dp: 0 }, { key: 'T', label: 'Temperature (°C)', dp: 1 }],
    graph: { x: 'min', y: 'T', xLabel: 'Time (minutes)', yLabel: 'Temperature (°C)', groupBySeries: true, yMin: 20, xMax: function () { return 20; }, yMax: function () { return 80; },
      series: function (p) { return MAT[p.mat].label.toLowerCase() + (p.lid === 'yes' ? ' + lid' : ''); } },
    notes: 'Illustrative cooling rates using Newton\'s law of cooling. The water always starts at 80 °C in a 20 °C room. Compare the drop in temperature after 10 minutes, or the time to fall to 50 °C.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = temp(p.mat, p.lid, s.t), M = MAT[p.mat], hot = (T - 20) / 60, cx = 200, i, clock = (ctx && ctx.clock) || 0;
      var rate = Math.min(1, k(p.mat, p.lid) * (T - 20) / (K0 * 60)); // how fast heat is escaping now (1 = unwrapped at 80 °C)
      var d = S('defs', null, g);
      vRad(d, 'ins-bub', [[0, '#ffffff', 0.95], [0.6, '#e0f2fe', 0.5], [1, '#93c5fd', 0.55]], 0.35, 0.3, 0.7);
      vRad(d, 'ins-fluff', [[0, '#ffffff'], [0.7, '#f8fafc'], [1, '#e2e8f0', 0.6]], 0.4, 0.35, 0.65);
      vLin(d, 'ins-foilA', [[0, '#f8fafc'], [1, '#94a3b8']]);
      vLin(d, 'ins-foilB', [[0, '#cbd5e1'], [1, '#f1f5f9']], true);
      vLin(d, 'ins-card', [[0, '#d6a46a'], [1, '#a8743c']], true);
      vRad(d, 'ins-steam', [[0, '#ffffff', 0.7], [1, '#ffffff', 0]]);
      vRoom(g, d, 'ins');
      vShadow(g, cx, 360, 100, 6, 0.25);
      var liq = 'rgb(' + Math.round(120 + 120 * hot) + ',' + Math.round(170 - 60 * hot) + ',' + Math.round(230 - 150 * hot) + ')';
      A.beaker(g, { x: cx, y: 358, w: 150, h: 190, level: 0.75, col: liq, op: 0.65 });
      // heat escaping: arrows sized by the cooling rate the model gives right now
      function heatArrow(x, y, ang, len, op) {
        var ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, dd = 'M' + x + ' ' + y;
        for (var q = 1; q <= 8; q++) { var t = q / 8, wv = Math.sin(t * Math.PI * 2) * 3; dd += 'L' + (x + ux * len * t + px * wv).toFixed(1) + ' ' + (y + uy * len * t + py * wv).toFixed(1); }
        var hx = x + ux * len, hy = y + uy * len;
        S('path', { d: dd, fill: 'none', stroke: '#ea580c', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-opacity': op }, g);
        S('path', { d: 'M' + (hx + ux * 5) + ' ' + (hy + uy * 5) + 'L' + (hx - ux * 3 + px * 5) + ' ' + (hy - uy * 3 + py * 5) + 'L' + (hx - ux * 3 - px * 5) + ' ' + (hy - uy * 3 - py * 5) + 'z', fill: '#ea580c', 'fill-opacity': op }, g);
      }
      if (rate > 0.02) {
        var spots = [[cx - 96, 220, Math.PI], [cx - 96, 270, Math.PI], [cx - 96, 320, Math.PI], [cx + 96, 220, 0], [cx + 96, 320, 0]];
        if (p.lid === 'no') spots.push([cx - 30, 150, -Math.PI / 2], [cx + 20, 146, -Math.PI / 2]);
        spots.forEach(function (sp, q) {
          var u = (clock * 0.5 + q * 0.23) % 1, len = 14 + 30 * rate, ux = Math.cos(sp[2]), uy = Math.sin(sp[2]);
          heatArrow(sp[0] + ux * u * 14, sp[1] + uy * u * 14, sp[2], len, (0.25 + 0.75 * rate) * (1 - u * 0.6));
        });
      }
      if (M.col) {
        var wrap = S('g', { opacity: 0.93 }, g), rnd = LLLab.rng(6);
        S('rect', { x: cx - 88, y: 178, width: 176, height: 180, rx: 16, fill: M.col, stroke: 'rgba(0,0,0,.2)', filter: 'url(#ll-shadow)' }, wrap);
        if (p.mat === 'bubble') for (i = 0; i < 52; i++) { var bxp = cx - 76 + (i % 8) * 22 + (Math.floor(i / 8) % 2) * 11, byp = 192 + Math.floor(i / 8) * 26; if (bxp > cx + 80) continue; S('circle', { cx: bxp, cy: byp, r: 8.5, fill: 'url(#ins-bub)', stroke: '#93c5fd', 'stroke-width': 0.8 }, wrap); S('circle', { cx: bxp - 3, cy: byp - 3, r: 2, fill: '#fff' }, wrap); }
        if (p.mat === 'cotton') { for (i = 0; i < 46; i++) { var fx = cx - 80 + rnd() * 160, fy = 186 + rnd() * 150, fr = 9 + rnd() * 8; S('circle', { cx: fx + 2, cy: fy + 3, r: fr, fill: '#cbd5e1', 'fill-opacity': 0.35 }, wrap); S('circle', { cx: fx, cy: fy, r: fr, fill: 'url(#ins-fluff)' }, wrap); } }
        if (p.mat === 'newspaper') {
          S('rect', { x: cx - 76, y: 188, width: 152, height: 22, fill: '#3f3a30' }, wrap);
          vTxt(wrap, cx, 204, 'DAILY SCIENCE', { 'text-anchor': 'middle', style: 'fill:#f5f1e6;font-size:13px;font-weight:900;font-family:Georgia,serif;letter-spacing:1px' });
          S('rect', { x: cx - 74, y: 218, width: 58, height: 44, fill: '#b8b09c' }, wrap);
          S('path', { d: 'M' + (cx - 70) + ' 258l16 -20l12 12l8 -8l14 16z', fill: '#8f8774' }, wrap);
          for (i = 0; i < 18; i++) { var col = i < 5 ? 1 : i % 2, row = i < 5 ? i : 5 + Math.floor((i - 5) / 2); S('rect', { x: cx - 74 + col * 78, y: 220 + row * 10, width: col && i < 5 ? 72 : 70, height: 3.5, rx: 1.5, fill: '#9c9585' }, wrap); }
        }
        if (p.mat === 'foil') {
          for (var fy2 = 0; fy2 < 6; fy2++) for (var fx2 = 0; fx2 < 6; fx2++) {
            var x0 = cx - 88 + fx2 * 29.3, y0 = 178 + fy2 * 30, j1 = rnd() * 8 - 4, j2 = rnd() * 8 - 4;
            S('path', { d: 'M' + x0 + ' ' + y0 + 'l29.3 ' + j1 + 'l' + j2 + ' 30z', fill: (fx2 + fy2) % 2 ? 'url(#ins-foilA)' : 'url(#ins-foilB)', 'fill-opacity': 0.75 }, wrap);
          }
          S('path', { d: 'M' + (cx - 70) + ' 200l50 30l40 -12l40 30', stroke: '#fff', 'stroke-width': 3, fill: 'none', 'stroke-opacity': 0.8 }, wrap);
        }
        S('rect', { x: cx - 88, y: 178, width: 176, height: 180, rx: 16, fill: 'url(#ll-sheen)' }, wrap);
      }
      if (p.lid === 'yes') {
        S('rect', { x: cx - 92, y: 160, width: 184, height: 14, rx: 5, fill: 'url(#ins-card)', filter: 'url(#ll-shadow)' }, g);
        for (i = 0; i < 22; i++) S('line', { x1: cx - 86 + i * 8, x2: cx - 86 + i * 8, y1: 164, y2: 172, stroke: '#7a4f26', 'stroke-opacity': 0.35 }, g);
      }
      if (p.lid === 'no' && hot > 0.3) for (i = 0; i < 5; i++) {
        var u2 = (clock * 0.3 + i / 5) % 1, sx0 = cx - 44 + i * 22 + Math.sin(clock + i) * 4, sy0 = 150 - u2 * 70;
        S('path', { d: 'M' + sx0 + ' ' + (sy0 + 20) + 'q-9 -10 0 -20t0 -20', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 6 - u2 * 3, 'stroke-linecap': 'round', opacity: hot * Math.sin(u2 * Math.PI) }, g);
        S('circle', { cx: sx0 + 4, cy: sy0 - 6, r: 9 + u2 * 10, fill: 'url(#ins-steam)', opacity: hot * 0.6 * (1 - u2) }, g);
      }
      var tx = cx + 40, tTop = 90, tBot = 330, yT = function (Tc) { return tBot - (tBot - tTop - 10) * (Tc - 10) / 75; };
      A.thermometer(g, tx, tTop, tBot, (T - 10) / 75, (Math.round(T * 2) / 2).toFixed(1) + ' °C');
      for (var Tm = 20; Tm <= 80; Tm += 10) {
        var yy = yT(Tm); S('line', { x1: tx + 4.5, x2: tx + (Tm % 30 === 20 ? 11 : 8), y1: yy, y2: yy, stroke: '#1e293b', 'stroke-width': 1 }, g);
        if (Tm % 30 === 20) vTxt(g, tx + 13, yy + 3.5, Tm, { style: 'font-size:9.5px;font-weight:800;fill:#0f172a;stroke:#fff;stroke-width:3px;paint-order:stroke' });
      }
      S('rect', { x: tx - 3, y: tTop + 4, width: 1.5, height: tBot - tTop - 14, fill: '#fff', 'fill-opacity': 0.8 }, g);
      A.pill(g, 470, 110, M.label + (p.lid === 'yes' ? ' + lid' : ''), '#7E22CE');
      // heat-loss gauge
      vTxt(g, 470, 152, 'heat escaping now', { 'text-anchor': 'middle', class: 'label', style: 'font-size:11.5px;font-weight:700' });
      S('rect', { x: 410, y: 160, width: 120, height: 12, rx: 6, fill: '#94a3b8', 'fill-opacity': 0.3 }, g);
      S('rect', { x: 410, y: 160, width: Math.max(6, 120 * rate), height: 12, rx: 6, fill: '#ea580c' }, g);
      A.pill(g, 470, 198, 'room: 20 °C', '#64748b');
      A.stopwatch(g, 470, 300, s.t);
    },

    particles: {
      focus: { x: 200, y: 300, r: 22 },
      title: 'Heat transfer view',
      legend: [{ color: '#e0803a', label: 'Hot water particles' }, { color: '#9cc7e8', label: 'Air particles' }, { color: '#ea580c', label: 'Heat escaping' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 26; i++) ps.push({ x: 60 + r() * (w / 2 - 80), y: 60 + r() * (h - 120), a: r() * 6.28, hot: true }); for (i = 0; i < 26; i++) ps.push({ x: w / 2 + 40 + r() * (w / 2 - 60), y: 20 + r() * (h - 40), a: r() * 6.28 }); return { ps: ps, r: r, tm: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var T = temp(p.mat, p.lid, s.t), M = MAT[p.mat], r = P.r, sp = 20 + (T - 20) * 2, wall = w / 2, dark = cDark(cs), ink = cInk(cs), hot = (T - 20) / 60, i;
        var rate = Math.min(1, k(p.mat, p.lid) * (T - 20) / (K0 * 60));
        P.tm += dt;
        var wg = g.createLinearGradient(0, 0, wall, 0); wg.addColorStop(0, 'rgba(234,88,12,' + (0.05 + hot * 0.22) + ')'); wg.addColorStop(1, 'rgba(234,88,12,' + (0.02 + hot * 0.1) + ')');
        g.fillStyle = wg; g.fillRect(0, 0, wall - 8, h);
        if (M.col) {
          g.fillStyle = M.col; g.fillRect(wall - 4, 0, 36, h);
          if (p.mat === 'bubble') for (i = 0; i < 12; i++) cBall(g, wall + 14, 14 + i * 25, 9, '#e0f2fe', 0.9);
          if (p.mat === 'cotton') { var rr = LLLab.rng(3); for (i = 0; i < 26; i++) cBall(g, wall + 2 + rr() * 30, rr() * h, 6 + rr() * 5, '#ffffff', 0.9); }
          if (p.mat === 'newspaper') { g.fillStyle = '#9c9585'; for (i = 0; i < 30; i++) g.fillRect(wall + 2, 6 + i * 10, 26, 3); }
          if (p.mat === 'foil') { var fg = g.createLinearGradient(wall - 4, 0, wall + 32, 0); fg.addColorStop(0, '#94a3b8'); fg.addColorStop(0.5, '#f8fafc'); fg.addColorStop(1, '#94a3b8'); g.fillStyle = fg; g.fillRect(wall - 4, 0, 36, h); }
          g.save(); g.fillStyle = '#334155'; g.font = '700 11px system-ui, sans-serif'; g.translate(wall + 20, h - 10); g.rotate(-Math.PI / 2); g.fillText(M.label, 0, 0); g.restore();
        }
        var gl = g.createLinearGradient(wall - 8, 0, wall - 4, 0); gl.addColorStop(0, '#7aa6c9'); gl.addColorStop(1, '#dbeafe');
        g.fillStyle = gl; g.fillRect(wall - 8, 0, 4, h);
        // heat flowing out through the wall
        for (i = 0; i < 4; i++) {
          var u = (P.tm * 0.4 + i * 0.25) % 1, y = 40 + i * 70, x = wall - 50 + u * 110, op = rate * (1 - Math.abs(u - 0.5) * 1.4);
          if (op <= 0.02) continue;
          g.strokeStyle = 'rgba(234,88,12,' + op + ')'; g.fillStyle = g.strokeStyle; g.lineWidth = 2 + rate * 4; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x, y); g.stroke(); g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x - 2, y - 7); g.lineTo(x - 2, y + 7); g.fill();
        }
        P.ps.forEach(function (o) {
          var v = o.hot ? sp : 22 + (M.f * (T - 20) * 0.4);
          o.a += (r() - 0.5) * 0.7; o.x += Math.cos(o.a) * v * dt; o.y += Math.sin(o.a) * v * dt;
          var lo = o.hot ? 8 : wall + (M.col ? 36 : 4), hi = o.hot ? wall - 12 : w - 8;
          if (o.x < lo || o.x > hi) o.a = Math.PI - o.a; if (o.y < 8 || o.y > h - 8) o.a = -o.a;
          o.x = Math.max(lo, Math.min(hi, o.x)); o.y = Math.max(8, Math.min(h - 8, o.y));
          if (o.hot && v > 40) { var tl = Math.min(16, v * 0.1), tx0 = o.x - Math.cos(o.a) * tl, ty0 = o.y - Math.sin(o.a) * tl, tg = g.createLinearGradient(tx0, ty0, o.x, o.y); tg.addColorStop(0, 'rgba(224,128,58,0)'); tg.addColorStop(1, 'rgba(224,128,58,.4)'); g.strokeStyle = tg; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx0, ty0); g.lineTo(o.x, o.y); g.stroke(); }
          cBall(g, o.x, o.y, o.hot ? 5.5 : 5, o.hot ? '#e0803a' : '#9cc7e8');
        });
        g.fillStyle = ink; g.font = '600 11px system-ui, sans-serif'; g.fillText('hot water', 10, 16); g.fillText('room air', w - 60, 16);
        cLabel(g, wall / 2, h - 14, (Math.round(T * 2) / 2).toFixed(1) + ' °C', '#fff', '#e23b3b');
        void dark;
        return M.col ? M.label + ' traps air, which is a poor conductor, so heat passes out of the beaker more slowly.' : 'Nothing slows the heat down: it conducts through the glass and leaves by convection and evaporation from the surface.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
