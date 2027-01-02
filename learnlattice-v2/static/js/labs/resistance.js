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
    graph: { fit: 'line', x: 'L', y: 'R', xLabel: 'Length of wire (cm)', yLabel: 'Resistance (Ω)', groupBySeries: true, xMax: function () { return 100; }, yMax: function () { return 10; },
      series: function (p) { return p.mat + ', ' + p.d + ' mm'; } },
    notes: 'Model: a 1.5 V cell, leads and clips of 0.1 Ω, meters reading to 0.01. Resistance is worked out as voltage ÷ current. Constantan is used in school because its resistance hardly changes as it warms; copper\'s resistance is too small for these meters to measure well.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, r = this.readings(s, p), L = +p.L, x0 = 80, x1 = 580, cx = x0 + (x1 - x0) * L / 100, wy = 246;
      var clock = (ctx && ctx.clock) || 0, c = circuit(p.mat, +p.d, +p.L), i;
      var d = S('defs', null, g);
      vLin(d, 'res-rule', [[0, '#fef3c7'], [0.5, '#fde68a'], [1, '#e0b54a']], true);
      vLin(d, 'res-cell', [[0, '#64748b'], [0.3, '#1e293b'], [0.7, '#0f172a'], [1, '#334155']], true);
      vLin(d, 'res-band', [[0, '#fdba74'], [0.35, '#ea580c'], [1, '#7c2d12']], true);
      vLin(d, 'res-cu', [[0, '#f6c79b'], [0.5, '#c87533'], [1, '#7a3f12']], true);
      vLin(d, 'res-ni', [[0, '#f1f5f9'], [0.5, '#9aa3ad'], [1, '#4b5563']], true);
      vLin(d, 'res-clipR', [[0, '#fca5a5'], [0.5, '#dc2626'], [1, '#7f1d1d']]);
      vLin(d, 'res-clipK', [[0, '#64748b'], [0.5, '#1f2937'], [1, '#030712']]);
      vRad(d, 'res-e', [[0, '#dbeafe'], [0.5, '#3b82f6'], [1, '#1e3a8a']], 0.35, 0.35, 0.65);
      vLin(d, 'res-hot', [[0, '#fde047', 0], [0.5, '#fde047', 0.55], [1, '#fde047', 0]], true);
      vRoom(g, d, 'res');
      // leads (cubic curves) and a sampler so electrons can ride along them
      function lead(xa, ya, xb, yb, col, sag) {
        var c1 = [xa, ya + sag], c2 = [xb, yb + sag];
        var dd = 'M' + xa + ' ' + ya + 'C' + c1[0] + ' ' + c1[1] + ' ' + c2[0] + ' ' + c2[1] + ' ' + xb + ' ' + yb;
        S('path', { d: dd, fill: 'none', stroke: '#0b1a2e', 'stroke-opacity': 0.15, 'stroke-width': 6, transform: 'translate(2 3)' }, g);
        S('path', { d: dd, fill: 'none', stroke: '#cbd5e1', 'stroke-opacity': 0.55, 'stroke-width': 6.5, 'stroke-linecap': 'round' }, g);
        S('path', { d: dd, fill: 'none', stroke: col, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, g);
        S('path', { d: dd, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 1.2, transform: 'translate(-0.6 -1)' }, g);
        return function (t) { var u = 1 - t; return [u * u * u * xa + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * xb, u * u * u * ya + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * yb]; };
      }
      function stream(f, n, speed, seed) { var off = (clock * speed + seed) % 1; for (var k = 0; k < n; k++) { var q = f((k + off) / n); S('circle', { cx: q[0], cy: q[1], r: 2.8, fill: 'url(#res-e)', stroke: '#eff6ff', 'stroke-width': 0.5 }, g); } }
      // multimeter: x, y, value text, label, casing colour; returns jack positions
      function multimeter(x, y, text, label, col) {
        var w = 140, h = 108;
        vShadow(g, x + w / 2, y + h + 4, 60, 5, 0.15);
        S('rect', { x: x, y: y, width: w, height: h, rx: 16, fill: col, filter: 'url(#ll-shadow)' }, g);
        S('rect', { x: x + 4, y: y + 4, width: w - 8, height: h - 8, rx: 13, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 1.5 }, g);
        S('rect', { x: x + 12, y: y + 10, width: w - 24, height: 40, rx: 7, fill: '#0f1a12' }, g);
        S('rect', { x: x + 14, y: y + 12, width: w - 28, height: 8, rx: 4, fill: '#fff', 'fill-opacity': 0.06 }, g);
        vTxt(g, x + w / 2, y + 39, text, { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:22px' });
        vTxt(g, x + 44, y + 72, label, { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11.5px;font-weight:800' });
        S('circle', { cx: x + 108, cy: y + 72, r: 12, fill: 'url(#ll-metal)', stroke: '#1e293b' }, g);
        S('line', { x1: x + 108, y1: y + 72, x2: x + 108, y2: y + 62, stroke: '#1e293b', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
        var jk = [[x + 46, y + h - 14, '#111827'], [x + 94, y + h - 14, '#dc2626']];
        jk.forEach(function (j) { S('circle', { cx: j[0], cy: j[1], r: 6, fill: j[2], stroke: '#e2e8f0', 'stroke-width': 1.5 }, g); });
        return jk;
      }
      // metre rule
      vShadow(g, 330, 286, 270, 5, 0.2);
      S('rect', { x: x0 - 20, y: 250, width: x1 - x0 + 40, height: 30, rx: 4, fill: 'url(#res-rule)', stroke: '#ca8a04', filter: 'url(#ll-shadow)' }, g);
      for (var cm = 0; cm <= 100; cm += 2) { var gx = x0 + (x1 - x0) * cm / 100; S('line', { x1: gx, x2: gx, y1: 250, y2: 250 + (cm % 10 ? (cm % 5 ? 4 : 7) : 12), stroke: '#713f12', 'stroke-width': cm % 10 ? 0.8 : 1.2 }, g); if (cm % 10 === 0) vTxt(g, gx, 276, cm, { 'text-anchor': 'middle', style: 'font-size:11px;font-weight:700;fill:#713f12' }); }
      // test wire: the part between the clips carries the current
      var ww = +p.d === 0.25 ? 2.4 : 4.2, wfill = p.mat === 'copper' ? 'url(#res-cu)' : 'url(#res-ni)';
      S('rect', { x: x0, y: wy - 8, width: cx - x0, height: 16, fill: 'url(#res-hot)', opacity: Math.min(1, 0.25 + c.I / 3) }, g);
      S('rect', { x: x0, y: wy - ww / 2, width: x1 - x0, height: ww, rx: ww / 2, fill: wfill, stroke: p.mat === 'copper' ? '#7a3f12' : '#4b5563', 'stroke-width': 0.6 }, g);
      var se = (clock * 34 * c.I) % 16;
      for (var ex = x0 + 4 + se; ex < cx - 4; ex += 16) S('circle', { cx: ex, cy: wy, r: 2.6, fill: 'url(#res-e)', stroke: '#eff6ff', 'stroke-width': 0.5 }, g);
      // length marker
      S('path', { d: 'M' + x0 + ' 298H' + cx + 'M' + (x0 + 7) + ' 293l-7 5l7 5M' + (cx - 7) + ' 293l7 5l-7 5', stroke: '#A16207', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
      // cell in its holder (negative end on the left)
      vShadow(g, 320, 196, 80, 5, 0.2);
      S('rect', { x: 240, y: 178, width: 160, height: 14, rx: 4, fill: '#334155' }, g);
      S('rect', { x: 236, y: 152, width: 6, height: 34, rx: 2, fill: 'url(#ll-metal)' }, g); S('rect', { x: 398, y: 152, width: 6, height: 34, rx: 2, fill: 'url(#ll-metal)' }, g);
      S('rect', { x: 246, y: 150, width: 140, height: 36, rx: 8, fill: 'url(#res-cell)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 340, y: 150, width: 46, height: 36, rx: 8, fill: 'url(#res-band)' }, g);
      S('rect', { x: 386, y: 161, width: 9, height: 14, rx: 3, fill: 'url(#ll-metal)' }, g);
      vTxt(g, 302, 173, '1.5 V cell', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:12px;font-weight:800' });
      vTxt(g, 362, 174, '+', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:16px;font-weight:900' });
      vTxt(g, 256, 174, '−', { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:16px;font-weight:900' });
      // meters (voltmeter across the clips, ammeter in series)
      var vj = multimeter(70, 22, r.V.toFixed(2) + ' V', 'Voltmeter', '#7E22CE');
      var aj = multimeter(430, 22, r.I == null ? 'OFF' : r.I.toFixed(2) + ' A', 'Ammeter', '#1F6FB2');
      // circuit: cell − → black clip → wire → red clip → ammeter → cell +
      var l1 = lead(239, 170, x0, 214, '#27303f', 50);
      var l2 = lead(cx, 214, aj[1][0], aj[1][1], '#dc2626', 70);
      var l3 = lead(aj[0][0], aj[0][1], 401, 170, '#27303f', 40);
      lead(vj[0][0], vj[0][1], x0 + 16, wy - 2, '#334155', 40);
      lead(vj[1][0], vj[1][1], Math.max(x0 + 30, cx - 16), wy - 2, '#a855f7', 50);
      [x0 + 16, Math.max(x0 + 30, cx - 16)].forEach(function (px) { S('circle', { cx: px, cy: wy - 2, r: 3.5, fill: '#a855f7', stroke: '#fff', 'stroke-width': 1 }, g); });
      var sp = 0.05 + c.I * 0.18;
      stream(l1, 9, sp, 0.1); stream(l2, 11, sp, 0.4); stream(l3, 8, sp, 0.7);
      // crocodile clips
      [[x0, 'url(#res-clipK)'], [cx, 'url(#res-clipR)']].forEach(function (cl) {
        var x = cl[0];
        S('path', { d: 'M' + (x - 11) + ' 226L' + (x - 3) + ' ' + (wy + 3) + 'H' + (x + 3) + 'L' + (x + 11) + ' 226z', fill: 'url(#ll-steel)', stroke: '#334155', 'stroke-width': 0.8 }, g);
        S('path', { d: 'M' + (x - 6) + ' ' + (wy - 6) + 'l2 3l2 -3l2 3l2 -3l2 3', stroke: '#1e293b', 'stroke-width': 1, fill: 'none' }, g);
        S('rect', { x: x - 9, y: 208, width: 18, height: 22, rx: 5, fill: cl[1], filter: 'url(#ll-shadow)' }, g);
        S('rect', { x: x - 6, y: 211, width: 4, height: 15, rx: 2, fill: '#fff', 'fill-opacity': 0.35 }, g);
      });
      A.pill(g, 330, 322, L + ' cm of ' + p.mat + ' wire, ' + p.d + ' mm thick', '#A16207');
      if (r.R == null && r.note) A.pill(g, 330, 346, r.note, '#B91C1C');
    },

    particles: {
      focus: { x: 300, y: 246, r: 22 },
      title: 'Inside the wire',
      legend: [{ color: '#9aa3ad', label: 'Metal ions (fixed, vibrating)' }, { color: '#2f6fd6', label: 'Electrons' }],
      init: function (p, w, h, r) { var es = []; for (var i = 0; i < 40; i++) es.push({ x: r() * w, y: 0, lane: r() }); return { es: es, r: r, hits: 0, tm: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var thick = +p.d === 0.40, top = thick ? 70 : 110, bot = thick ? h - 70 : h - 110, c = circuit(p.mat, +p.d, +p.L), dark = cDark(cs);
        var dense = p.mat === 'copper' ? 0.5 : p.mat === 'nichrome' ? 1.3 : 1, sp = Math.min(260, c.I * 60), r = P.r;
        var ionCol = p.mat === 'copper' ? '#c87533' : p.mat === 'nichrome' ? '#8b95a1' : '#9aa3ad';
        P.tm += dt;
        // wire body: a metal cylinder seen from the side
        var bg = g.createLinearGradient(0, top, 0, bot);
        if (p.mat === 'copper') { bg.addColorStop(0, 'rgba(246,199,155,.55)'); bg.addColorStop(0.5, 'rgba(200,117,51,.22)'); bg.addColorStop(1, 'rgba(122,63,18,.55)'); }
        else { bg.addColorStop(0, 'rgba(241,245,249,.55)'); bg.addColorStop(0.5, 'rgba(154,163,173,.2)'); bg.addColorStop(1, 'rgba(75,85,99,.55)'); }
        g.fillStyle = bg; g.fillRect(0, top, w, bot - top);
        g.strokeStyle = dark ? 'rgba(203,213,225,.6)' : 'rgba(71,85,105,.6)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, top); g.lineTo(w, top); g.moveTo(0, bot); g.lineTo(w, bot); g.stroke();
        var k = 0;
        for (var x = 18; x < w; x += 34 / dense) for (var y = top + 16; y < bot; y += 30) {
          k++; var jx = Math.sin(P.tm * 13 + k * 1.7) * 1.3, jy = Math.cos(P.tm * 11 + k * 2.3) * 1.3;
          cBall(g, x + ((y / 30) % 2) * 10 + jx, y + jy, 7.5, ionCol);
          g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 8px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('+', x + ((y / 30) % 2) * 10 + jx, y + jy + 3); g.textAlign = 'left';
        }
        P.es.forEach(function (e) {
          var v = sp * (0.6 + r() * 0.8); e.x += v * dt; if (e.x > w) e.x = 0;
          var y = top + 8 + e.lane * (bot - top - 16) + Math.sin(e.x / 9) * 4 * dense;
          if (sp > 1) { var tl = Math.min(22, 4 + sp * 0.08); var tg = g.createLinearGradient(e.x - tl, 0, e.x, 0); tg.addColorStop(0, 'rgba(96,165,250,0)'); tg.addColorStop(1, 'rgba(96,165,250,.6)'); g.strokeStyle = tg; g.lineWidth = 4; g.beginPath(); g.moveTo(e.x - tl, y - Math.cos(e.x / 9) * 2); g.lineTo(e.x, y); g.stroke(); }
          cBall(g, e.x, y, 4.2, '#2f6fd6');
        });
        cLabel(g, w / 2, top - 22, (thick ? 'thick' : 'thin') + ' ' + p.mat + ' wire, current ' + r2(c.I).toFixed(2) + ' A', '#fff', '#A16207');
        g.fillStyle = cInk(cs); g.font = '600 11px system-ui, sans-serif'; g.fillText('electron flow →', w - 104, bot + 18);
        return 'Electrons bump into the metal ions as they move. A longer wire means more bumps, so more resistance. A thicker wire gives the electrons more room, so less resistance.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
