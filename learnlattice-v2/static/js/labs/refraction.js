/* Lab: Refraction of light through a rectangular block.
 * Snell's law: sin i = n sin r. Refractive index: glass 1.50, acrylic (Perspex) 1.49, water 1.33.
 * Angles read with a protractor to the nearest degree, with up to 1 degree of reading error.
 * The ray leaves the far side parallel to the incoming ray.
 */
(function (root) {
  'use strict';
  var N = { glass: 1.50, acrylic: 1.49, water: 1.33 };
  function refr(i, mat) { return Math.asin(Math.sin(i * Math.PI / 180) / N[mat]) * 180 / Math.PI; }
  var MODEL = { N: N, refr: refr };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var D = Math.PI / 180;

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
  root.LLLab.register('refraction', {
    title: 'Refraction through a block',
    mode: 'steps',
    controls: [
      { id: 'i', label: 'Angle of incidence', type: 'range', min: 0, max: 80, step: 10, value: 30, unit: '°' },
      { id: 'mat', label: 'Block', type: 'select', value: 'glass', options: [{ v: 'glass', label: 'Glass' }, { v: 'acrylic', label: 'Acrylic (Perspex)' }, { v: 'water', label: 'Water in a clear box' }] }
    ],
    init: function (p, r) { return { r: r, err: Math.round(r() * 2 - 1) }; },
    act: function (s) { return s; },
    readings: function (s, p) {
      var i = +p.i, rr = refr(i, p.mat), meas = i === 0 ? 0 : Math.max(0, Math.round(rr) + s.err);
      return { mat: p.mat, i: i, r: meas, e: i, sinr: Math.round(Math.sin(i * D) / N[p.mat] * 1000) / 1000 };
    },
    readoutText: function (r) { return 'Angle of incidence: ' + r.i + '°  ·  Angle of refraction (protractor): ' + r.r + '°  ·  Ray leaves at ' + r.e + '°'; },
    columns: [{ key: 'mat', label: 'Block' }, { key: 'i', label: 'Incidence (°)', dp: 0 }, { key: 'r', label: 'Refraction (°)', dp: 0 }, { key: 'e', label: 'Leaving (°)', dp: 0 }],
    graph: { x: 'i', y: 'r', xLabel: 'Angle of incidence (°)', yLabel: 'Angle of refraction (°)', groupBySeries: true, xMax: function () { return 80; }, yMax: function () { return 60; },
      series: function (p) { return { glass: 'glass', acrylic: 'acrylic', water: 'water' }[p.mat]; } },
    notes: 'Model: Snell\'s law with refractive indices glass 1.50, acrylic 1.49 and water 1.33. Each new block placement has its own small protractor error (up to 1°); press Reset to place it again. Extension: plot sin i against sin r; the gradient is the refractive index.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, i = +p.i, rr = refr(i, p.mat), bx = 160, by = 130, bw = 300, bh = 150, ex = bx + 110, L = 150, clock = (ctx && ctx.clock) || 0, k;
      var water = p.mat === 'water';
      var d = S('defs', null, g);
      vLin(d, 'ref-wood', [[0, '#6b4423'], [0.5, '#7c5230'], [1, '#5a3819']], true);
      vRad(d, 'ref-paper', [[0, '#fffef9'], [0.75, '#fbf7ea'], [1, '#efe7d2']], 0.5, 0.45, 0.75);
      vLin(d, 'ref-block', water ? [[0, '#cfe9fb', 0.9], [1, '#8cc5ee', 0.9]] : [[0, '#e6f7f7', 0.9], [0.5, '#c4e6ea', 0.85], [1, '#a9d6dd', 0.9]], true);
      vLin(d, 'ref-edge', [[0, '#ffffff', 0.9], [1, '#ffffff', 0]], true);
      vRad(d, 'ref-lamp', [[0, '#fff7ed'], [0.4, '#fca5a5', 0.9], [1, '#ef4444', 0]]);
      vLin(d, 'ref-box', [[0, '#475569'], [0.5, '#1e293b'], [1, '#0f172a']], true);
      // wooden table seen from above, and the sheet of paper
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#ref-wood)', rx: 10 }, g);
      var rw = LLLab.rng(5);
      for (k = 0; k < 14; k++) { var wy = rw() * 400; S('path', { d: 'M0 ' + wy + 'C200 ' + (wy + rw() * 14 - 7) + ' 420 ' + (wy + rw() * 14 - 7) + ' 640 ' + wy, stroke: '#3b2412', 'stroke-opacity': 0.25, fill: 'none', 'stroke-width': 1 + rw() * 2 }, g); }
      S('rect', { x: 40, y: 14, width: 560, height: 372, rx: 6, fill: 'url(#ref-paper)', stroke: '#e7e0cc', filter: 'url(#ll-shadow)' }, g);
      // protractor centred where the ray enters
      S('circle', { cx: ex, cy: by, r: 84, fill: '#e0f2fe', 'fill-opacity': 0.25, stroke: '#7aa6c9', 'stroke-opacity': 0.55 }, g);
      for (k = 0; k < 36; k++) { var a = k * 10 * D, big = k % 9 === 0; S('line', { x1: ex + Math.sin(a) * (big ? 70 : 76), y1: by - Math.cos(a) * (big ? 70 : 76), x2: ex + Math.sin(a) * 84, y2: by - Math.cos(a) * 84, stroke: '#5b8fb9', 'stroke-opacity': 0.6, 'stroke-width': big ? 1.6 : 1 }, g); }
      // the block, with a soft shadow and bevelled glass edges
      S('rect', { x: bx + 6, y: by + 8, width: bw, height: bh, rx: 8, fill: '#0b1a2e', 'fill-opacity': 0.12 }, g);
      S('rect', { x: bx, y: by, width: bw, height: bh, rx: 6, fill: 'url(#ref-block)' }, g);
      if (water) { var wv = ''; for (k = 0; k <= 30; k++) wv += (k ? 'L' : 'M') + (bx + 6 + k * (bw - 12) / 30) + ' ' + (by + 22 + Math.sin(k * 0.9 + clock * 2) * 1.6); S('path', { d: wv, stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-width': 1.5, fill: 'none' }, g); }
      S('rect', { x: bx, y: by, width: bw, height: bh, rx: 6, fill: 'url(#ll-glass)', stroke: water ? '#3b82c4' : '#5aa5b5', 'stroke-width': water ? 3.5 : 2.5 }, g);
      S('rect', { x: bx + 5, y: by + 5, width: bw - 10, height: bh - 10, rx: 4, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 1.2 }, g);
      S('rect', { x: bx + 8, y: by + 6, width: bw - 16, height: 6, rx: 3, fill: 'url(#ref-edge)' }, g);
      S('path', { d: 'M' + (bx + 14) + ' ' + (by + 20) + 'l26 ' + (bh - 40), stroke: '#fff', 'stroke-opacity': 0.45, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      // normals
      S('line', { x1: ex, x2: ex, y1: by - 110, y2: by + 60, stroke: '#64748b', 'stroke-dasharray': '6 5', 'stroke-width': 1.4 }, g);
      var ix = ex - L * Math.sin(i * D), iy = by - L * Math.cos(i * D), ox = ex + bh * Math.tan(rr * D), oy = by + bh;
      S('line', { x1: ox, x2: ox, y1: oy - 60, y2: oy + 80, stroke: '#64748b', 'stroke-dasharray': '6 5', 'stroke-width': 1.4 }, g);
      // angle wedges
      if (i > 0) {
        S('path', { d: 'M' + ex + ' ' + by + 'L' + ex + ' ' + (by - 50) + 'A50 50 0 0 0 ' + (ex - 50 * Math.sin(i * D)) + ' ' + (by - 50 * Math.cos(i * D)) + 'z', fill: '#1F6FB2', 'fill-opacity': 0.14 }, g);
        S('path', { d: 'M' + ex + ' ' + by + 'L' + ex + ' ' + (by + 50) + 'A50 50 0 0 0 ' + (ex + 50 * Math.sin(rr * D)) + ' ' + (by + 50 * Math.cos(rr * D)) + 'z', fill: '#15803D', 'fill-opacity': 0.16 }, g);
        S('path', { d: 'M' + ex + ' ' + (by - 50) + 'A50 50 0 0 0 ' + (ex - 50 * Math.sin(i * D)) + ' ' + (by - 50 * Math.cos(i * D)), fill: 'none', stroke: '#1F6FB2', 'stroke-width': 3 }, g);
        S('path', { d: 'M' + ex + ' ' + (by + 50) + 'A50 50 0 0 0 ' + (ex + 50 * Math.sin(rr * D)) + ' ' + (by + 50 * Math.cos(rr * D)), fill: 'none', stroke: '#15803D', 'stroke-width': 3 }, g);
      }
      // rays: glow, core, and moving pulses of light in the direction it travels
      function ray(x1, y1, x2, y2, faint) {
        var len = Math.hypot(x2 - x1, y2 - y1), op = faint ? 0.28 : 1;
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#f87171', 'stroke-width': 12, 'stroke-opacity': 0.12 * op, 'stroke-linecap': 'round' }, g);
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#ef4444', 'stroke-width': 5, 'stroke-opacity': 0.3 * op, 'stroke-linecap': 'round' }, g);
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#dc2626', 'stroke-width': faint ? 1.4 : 2.5, 'stroke-opacity': op }, g);
        if (faint) return;
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#fff1f2', 'stroke-width': 1, 'stroke-opacity': 0.9 }, g);
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '3 27', 'stroke-dashoffset': -clock * 70, 'stroke-opacity': 0.85 }, g);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        S('path', { d: 'M' + (mx - ux * 7 - uy * 5) + ' ' + (my - uy * 7 + ux * 5) + 'L' + mx + ' ' + my + 'L' + (mx - ux * 7 + uy * 5) + ' ' + (my - uy * 7 - ux * 5), fill: 'none', stroke: '#b91c1c', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      }
      ray(ex, by, ex + 90 * Math.sin(i * D), by - 90 * Math.cos(i * D), true); // weak reflection at the surface
      ray(ix, iy, ex, by); ray(ex, by, ox, oy); ray(ox, oy, ox + 100 * Math.sin(i * D), oy + 100 * Math.cos(i * D));
      S('line', { x1: ex, y1: by, x2: ex + 140 * Math.sin(i * D), y2: by + 140 * Math.cos(i * D), stroke: '#dc2626', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0.6 }, g);
      S('circle', { cx: ex, cy: by, r: 4 + Math.sin(clock * 4) * 0.8, fill: '#fff', stroke: '#ef4444', 'stroke-width': 1.5 }, g);
      // ray box with a glowing slit
      var rot = 'rotate(' + (90 - i) + ' ' + ix + ' ' + iy + ')';
      var bxg = S('g', { transform: rot }, g);
      S('rect', { x: ix - 30, y: iy - 15, width: 52, height: 30, rx: 7, fill: 'url(#ref-box)', filter: 'url(#ll-shadow)' }, bxg);
      S('rect', { x: ix - 24, y: iy - 11, width: 6, height: 22, rx: 2, fill: '#334155' }, bxg);
      for (k = 0; k < 3; k++) S('line', { x1: ix - 12 + k * 6, y1: iy - 10, x2: ix - 12 + k * 6, y2: iy + 10, stroke: '#64748b', 'stroke-width': 1.5 }, bxg);
      S('rect', { x: ix + 20, y: iy - 6, width: 4, height: 12, rx: 1, fill: '#fee2e2' }, bxg);
      S('circle', { cx: ix + 24, cy: iy, r: 14, fill: 'url(#ref-lamp)', opacity: 0.9 + Math.sin(clock * 9) * 0.05 }, bxg);
      A.pill(g, ex - 70, by - 60, 'i = ' + i + '°', '#1F6FB2');
      A.pill(g, ex + 60, by + 84, 'r = ' + this.readings(s, p).r + '°', '#15803D');
      A.pill(g, bx + bw - 50, by + 30, p.mat + ' block', '#0E7490');
      vTxt(g, ex + 6, by - 98, 'normal', { style: 'font-size:12px;font-weight:700;fill:#64748b' });
      vTxt(g, 54, 376, 'Faint dashed line: where the ray would go with no block', { style: 'font-size:12px;fill:#64748b' });
    },

    particles: {
      focus: { x: 270, y: 130, r: 22 },
      title: 'Wave view',
      legend: [{ color: '#d33', label: 'Wavefronts (crests) of light' }, { color: '#f59e0b', label: 'Direction of the ray' }],
      init: function () { return { ph: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var i = +p.i * D, rr = refr(+p.i, p.mat) * D, n = N[p.mat], top = h / 2, ox = w / 2, dark = cDark(cs), k;
        P.ph = (P.ph + dt * 40) % 30;
        // the block below the surface
        var bgr = g.createLinearGradient(0, top, 0, h);
        bgr.addColorStop(0, p.mat === 'water' ? 'rgba(125,190,240,.55)' : 'rgba(150,215,225,.55)'); bgr.addColorStop(1, p.mat === 'water' ? 'rgba(59,130,196,.35)' : 'rgba(90,165,181,.35)');
        g.fillStyle = bgr; g.fillRect(0, top, w, h - top);
        g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, top, w, 2);
        var ux = Math.sin(i), uy = Math.cos(i), vx = Math.sin(rr), vy = Math.cos(rr), half = 320;
        // the same crest meets the surface at the same place on both sides, so each wavefront bends there
        function crests(above) {
          g.save(); g.beginPath(); if (above) g.rect(0, 0, w, top); else g.rect(0, top, w, h - top); g.clip();
          for (k = -16; k <= 16; k++) {
            var phi = k * 30 + P.ph, dx = above ? ux : vx, dy = above ? uy : vy, dist = above ? phi : phi / n;
            var cx = ox + dx * dist, cy = top + dy * dist;
            g.strokeStyle = 'rgba(239,68,68,.22)'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - dy * half, cy + dx * half); g.lineTo(cx + dy * half, cy - dx * half); g.stroke();
            g.strokeStyle = dark ? '#f87171' : '#dc2626'; g.lineWidth = 2; g.stroke();
          }
          g.restore();
        }
        crests(true); crests(false);
        // normal and ray direction
        g.setLineDash([5, 5]); g.strokeStyle = dark ? 'rgba(203,213,225,.7)' : 'rgba(71,85,105,.7)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(ox, 6); g.lineTo(ox, h - 6); g.stroke(); g.setLineDash([]);
        function arrow(x1, y1, x2, y2) {
          g.strokeStyle = '#f59e0b'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
          var a = Math.atan2(y2 - y1, x2 - x1); g.fillStyle = '#f59e0b'; g.beginPath(); g.moveTo(x2 + Math.cos(a) * 6, y2 + Math.sin(a) * 6); g.lineTo(x2 - Math.cos(a - 0.5) * 10, y2 - Math.sin(a - 0.5) * 10); g.lineTo(x2 - Math.cos(a + 0.5) * 10, y2 - Math.sin(a + 0.5) * 10); g.fill();
        }
        arrow(ox - ux * 120, top - uy * 120, ox - ux * 20, top - uy * 20);
        arrow(ox, top, ox + vx * 110, top + vy * 110);
        cLabel(g, 26, 18, 'air', '#fff', '#64748b');
        cLabel(g, 40, top + 20, p.mat, '#fff', '#0E7490');
        return 'Light slows down in the ' + p.mat + ' (about ' + n.toFixed(2) + ' times slower than in air), so the wavefronts bunch up and the ray bends towards the normal.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
