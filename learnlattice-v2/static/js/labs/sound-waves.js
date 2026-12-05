/* Lab: Sound waves on an oscilloscope.
 * A tuning fork is struck next to a microphone connected to an oscilloscope (timebase 1 ms per division,
 * 10 divisions across). Period T = 1000 / f ms. Students read how many divisions one wave takes, to the
 * nearest 0.1 division, with a reading error of up to +/-0.1 division, then calculate f = 1000 / T.
 * Amplitude: soft strike 1.5 divisions, hard strike 3 divisions (louder, same pitch). The trace decays slowly.
 */
(function (root) {
  'use strict';
  var FORKS = { '256': 256, '320': 320, '384': 384, '440': 440, '512': 512 };
  function period(f) { return 1000 / f; } // ms
  var MODEL = { period: period, FORKS: FORKS };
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
  root.LLLab.register('sound-waves', {
    title: 'Sound waves on an oscilloscope',
    mode: 'steps',
    controls: [
      { id: 'f', label: 'Tuning fork', type: 'select', value: '256', options: Object.keys(FORKS).map(function (k) { return { v: k, label: k + ' Hz' + (k === '256' ? ' (middle C)' : k === '440' ? ' (concert A)' : '') }; }) },
      { id: 'amp', label: 'Strike', type: 'select', value: 'soft', options: [{ v: 'soft', label: 'Soft (quiet)' }, { v: 'hard', label: 'Hard (loud)' }] }
    ],
    actions: [{ id: 'strike', label: 'Strike the fork', primary: true }],
    init: function (p, r) { return { on: false, r: r, err: 0 }; },
    act: function (s) { return { on: true, r: s.r, err: Math.round(s.r() * 2 - 1) / 10 }; },
    readings: function (s, p) {
      if (!s.on) return { f: +p.f, amp: p.amp, div: 0, T: 0, fc: 0, ad: 0 };
      var div = Math.round(period(+p.f) * 10) / 10 + s.err, T = div; // 1 ms per division
      return { f: +p.f, amp: p.amp, div: Math.round(div * 10) / 10, T: Math.round(T * 10) / 10, fc: Math.round(1000 / T), ad: p.amp === 'hard' ? 3 : 1.5 };
    },
    readoutText: function (r) { return r.div ? 'One wave = ' + r.div.toFixed(1) + ' divisions = ' + r.T.toFixed(1) + ' ms  ·  f = 1000 ÷ ' + r.T.toFixed(1) + ' ≈ ' + r.fc + ' Hz' : 'Strike the fork, then count the divisions for one complete wave.'; },
    columns: [{ key: 'f', label: 'Fork label (Hz)', dp: 0 }, { key: 'amp', label: 'Strike' }, { key: 'div', label: 'Divisions per wave', dp: 1 }, { key: 'T', label: 'Period (ms)', dp: 1 }, { key: 'fc', label: 'Calculated frequency (Hz)', dp: 0 }, { key: 'ad', label: 'Amplitude (div)', dp: 1 }],
    tiles: ['T', 'fc', 'ad'],
    graph: { x: 'f', y: 'T', xLabel: 'Frequency of the fork (Hz)', yLabel: 'Period of the wave (ms)', join: false, xMin: 200, xMax: function () { return 550; }, yMax: function () { return 5; },
      series: function (p) { return p.amp === 'hard' ? 'loud' : 'quiet'; } },
    notes: 'The oscilloscope is set to 1 ms per square. Count the squares for one complete wave (peak to peak) to get the period in ms, then frequency = 1000 ÷ period. A higher note squeezes more waves into the screen; a louder note makes taller waves but does not change the period.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = +p.f, amp = p.amp === 'hard' ? 3 : 1.5, clock = (ctx && ctx.clock) || 0, i, k;
      var d = S('defs', null, g);
      vLin(d, 'snd-wood', [[0, '#d39b5f'], [0.5, '#b07a44'], [1, '#7a4f26']], true);
      vLin(d, 'snd-case', [[0, '#374151'], [0.5, '#1f2937'], [1, '#111827']], true);
      vRad(d, 'snd-screen', [[0, '#0d4a2e'], [0.7, '#06281a'], [1, '#03140d']], 0.5, 0.5, 0.7);
      vLin(d, 'snd-prong', [[0, '#64748b'], [0.45, '#f1f5f9'], [1, '#475569']]);
      vRad(d, 'snd-dot', [[0, '#ffffff'], [0.4, '#bbf7d0', 0.9], [1, '#4ade80', 0]]);
      vRad(d, 'snd-mic', [[0, '#94a3b8'], [1, '#1e293b']], 0.35, 0.35, 0.7);
      vRoom(g, d, 'snd');
      // tuning fork on a wooden sound box
      var fx = 80, vis = f / 64, disp = s.on ? (p.amp === 'hard' ? 4.5 : 2.4) * Math.sin(clock * 2 * Math.PI * vis) : 0;
      vShadow(g, fx + 6, 360, 64, 5, 0.25);
      S('rect', { x: 22, y: 318, width: 124, height: 40, rx: 6, fill: 'url(#snd-wood)', filter: 'url(#ll-shadow)' }, g);
      S('ellipse', { cx: 84, cy: 340, rx: 18, ry: 8, fill: '#3b2412' }, g);
      S('rect', { x: 22, y: 318, width: 124, height: 5, rx: 2, fill: '#fff', 'fill-opacity': 0.25 }, g);
      S('rect', { x: fx - 4, y: 262, width: 8, height: 58, rx: 3, fill: 'url(#snd-prong)' }, g);
      function prongs(dx, op) {
        S('path', { d: 'M' + (fx - 4) + ' 272C' + (fx - 22 - dx) + ' 266 ' + (fx - 20 - dx) + ' 200 ' + (fx - 18 - dx) + ' 110M' + (fx + 4) + ' 272C' + (fx + 22 + dx) + ' 266 ' + (fx + 20 + dx) + ' 200 ' + (fx + 18 + dx) + ' 110', stroke: '#334155', 'stroke-width': 11.5, fill: 'none', 'stroke-linecap': 'round', opacity: op }, g);
        S('path', { d: 'M' + (fx - 4) + ' 272C' + (fx - 22 - dx) + ' 266 ' + (fx - 20 - dx) + ' 200 ' + (fx - 18 - dx) + ' 110M' + (fx + 4) + ' 272C' + (fx + 22 + dx) + ' 266 ' + (fx + 20 + dx) + ' 200 ' + (fx + 18 + dx) + ' 110', stroke: 'url(#snd-prong)', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', opacity: op }, g);
      }
      if (s.on) { var am = p.amp === 'hard' ? 4.5 : 2.4; prongs(am, 0.25); prongs(-am, 0.25); }
      prongs(disp, 1);
      S('path', { d: 'M' + (fx - 19 - disp) + ' 120V250M' + (fx + 17 + disp) + ' 120V250', stroke: '#fff', 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, g);
      A.pill(g, fx, 96, f + ' Hz', '#7E22CE');
      // rubber hammer resting on the bench
      S('rect', { x: 150, y: 350, width: 56, height: 5, rx: 2.5, fill: '#a16207', transform: 'rotate(-4 178 352)' }, g);
      S('rect', { x: 140, y: 343, width: 18, height: 15, rx: 6, fill: '#dc2626', transform: 'rotate(-4 178 352)' }, g);
      // sound wavefronts travel out at the same speed for every fork; a higher note packs them closer
      if (s.on) {
        var lam = 9000 / f, speed = 140, x0 = fx + 26, range = 150, op0 = p.amp === 'hard' ? 0.85 : 0.5;
        for (k = 0; k < Math.ceil(range / lam) + 1; k++) {
          var rad = ((clock * speed) % lam) + k * lam;
          if (rad > range) continue;
          var a1 = -0.6, a2 = 0.6, cy = 190, fade = op0 * (1 - rad / range);
          S('path', { d: 'M' + (x0 + rad * Math.cos(a1)) + ' ' + (cy + rad * Math.sin(a1)) + 'A' + rad + ' ' + rad + ' 0 0 1 ' + (x0 + rad * Math.cos(a2)) + ' ' + (cy + rad * Math.sin(a2)), stroke: '#a855f7', 'stroke-width': p.amp === 'hard' ? 3 : 2, fill: 'none', 'stroke-opacity': fade, 'stroke-linecap': 'round' }, g);
        }
      }
      // microphone on a little stand
      vShadow(g, 161, 360, 26, 4, 0.22);
      S('rect', { x: 140, y: 350, width: 42, height: 8, rx: 3, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: 158, y: 208, width: 6, height: 144, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: 150, y: 168, width: 22, height: 42, rx: 11, fill: 'url(#snd-mic)' }, g);
      for (i = 0; i < 5; i++) S('line', { x1: 152, x2: 170, y1: 174 + i * 5, y2: 174 + i * 5, stroke: '#cbd5e1', 'stroke-opacity': 0.45, 'stroke-width': 1 }, g);
      S('circle', { cx: 161, cy: 202, r: 2, fill: s.on ? '#22c55e' : '#475569' }, g);
      S('path', { d: 'M164 330C200 330 205 318 236 318', stroke: '#cbd5e1', 'stroke-opacity': 0.5, 'stroke-width': 6, fill: 'none' }, g);
      S('path', { d: 'M164 330C200 330 205 318 236 318', stroke: '#111827', 'stroke-width': 4, fill: 'none' }, g);
      // oscilloscope
      var ox = 230, oy = 70, ow = 380, oh = 270, sx = ox + 20, sy = oy + 20, sw = 280, sh = 200;
      vShadow(g, ox + ow / 2, 360, 180, 6, 0.25);
      S('rect', { x: ox, y: oy, width: ow, height: oh, rx: 18, fill: 'url(#snd-case)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: ox + 4, y: oy + 4, width: ow - 8, height: oh - 8, rx: 15, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.12, 'stroke-width': 2 }, g);
      S('rect', { x: sx - 6, y: sy - 6, width: sw + 12, height: sh + 12, rx: 11, fill: '#0b1220' }, g);
      S('rect', { x: sx, y: sy, width: sw, height: sh, rx: 8, fill: 'url(#snd-screen)' }, g);
      for (i = 1; i < 10; i++) S('line', { x1: sx + sw * i / 10, x2: sx + sw * i / 10, y1: sy, y2: sy + sh, stroke: '#1d5a3c', 'stroke-width': i === 5 ? 1.4 : 0.8 }, g);
      for (i = 1; i < 8; i++) S('line', { x1: sx, x2: sx + sw, y1: sy + sh * i / 8, y2: sy + sh * i / 8, stroke: '#1d5a3c', 'stroke-width': i === 4 ? 1.4 : 0.8 }, g);
      for (i = 1; i < 50; i++) if (i % 5) S('line', { x1: sx + sw * i / 50, x2: sx + sw * i / 50, y1: sy + sh / 2 - 3, y2: sy + sh / 2 + 3, stroke: '#1d5a3c', 'stroke-width': 0.8 }, g);
      if (s.on) {
        var dd = '', per = period(f), divH = sh / 8;
        for (var x = 0; x <= sw; x += 1) { var tms = x / sw * 10, y = sy + sh / 2 - amp * divH * Math.sin(2 * Math.PI * tms / per); dd += (x ? 'L' : 'M') + (sx + x) + ' ' + y.toFixed(1); }
        S('path', { d: dd, stroke: '#4ade80', 'stroke-width': 7, 'stroke-opacity': 0.18, fill: 'none', 'stroke-linejoin': 'round' }, g);
        S('path', { d: dd, stroke: '#4ade80', 'stroke-width': 2.4, fill: 'none', filter: 'url(#ll-glow)' }, g);
        S('path', { d: dd, stroke: '#dcfce7', 'stroke-width': 0.9, fill: 'none' }, g);
        // the sweeping spot that draws the trace
        var sxp = (clock * 0.9 % 1) * sw, syp = sy + sh / 2 - amp * divH * Math.sin(2 * Math.PI * (sxp / sw * 10) / per);
        S('circle', { cx: sx + sxp, cy: syp, r: 8, fill: 'url(#snd-dot)' }, g);
        // bracket showing one wave
        var w1 = sw * per / 10;
        S('path', { d: 'M' + sx + ' ' + (sy + sh - 14) + 'h' + w1 + 'M' + sx + ' ' + (sy + sh - 19) + 'v10M' + (sx + w1) + ' ' + (sy + sh - 19) + 'v10', stroke: '#facc15', 'stroke-width': 2 }, g);
        vTxt(g, sx + w1 / 2, sy + sh - 22, 'one wave', { 'text-anchor': 'middle', style: 'fill:#facc15;font-size:11px;font-weight:800' });
      } else {
        S('line', { x1: sx, x2: sx + sw, y1: sy + sh / 2, y2: sy + sh / 2, stroke: '#4ade80', 'stroke-width': 1.6, 'stroke-opacity': 0.6 }, g);
        vTxt(g, sx + sw / 2, sy + sh / 2 - 16, 'waiting for sound…', { 'text-anchor': 'middle', style: 'fill:#4ade80;font-size:14px;font-weight:700' });
      }
      S('rect', { x: sx, y: sy, width: sw, height: 40, rx: 8, fill: '#fff', 'fill-opacity': 0.04 }, g);
      [['TIME', '1 ms/div'], ['VOLTS', '1 div']].forEach(function (kn, j) {
        var kx = ox + ow - 34, ky = oy + 60 + j * 90;
        S('circle', { cx: kx, cy: ky, r: 20, fill: '#0b1220' }, g);
        S('circle', { cx: kx, cy: ky, r: 17, fill: 'url(#ll-metal)', stroke: '#111' }, g);
        S('line', { x1: kx, y1: ky, x2: kx + 11 * Math.cos(-1.2 + j), y2: ky + 11 * Math.sin(-1.2 + j), stroke: '#1e293b', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
        vTxt(g, kx, ky + 36, kn[0], { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:10px;font-weight:800' });
        vTxt(g, kx, ky + 48, kn[1], { 'text-anchor': 'middle', style: 'fill:#94a3b8;font-size:9px' });
      });
      S('circle', { cx: ox + ow - 34, cy: oy + oh - 52, r: 5, fill: '#22c55e' }, g);
      S('circle', { cx: ox + ow - 34, cy: oy + oh - 52, r: 9, fill: '#22c55e', 'fill-opacity': 0.25 }, g);
      S('circle', { cx: ox + 6, cy: oy + oh - 22, r: 7, fill: 'url(#ll-metal)', stroke: '#111' }, g);
      A.pill(g, sx + sw / 2, oy + oh - 18, 'oscilloscope: 1 square = 1 ms', '#15803D');
    },

    particles: {
      focus: { x: 125, y: 180, r: 26 },
      title: 'Air particles near the fork',
      legend: [{ color: '#3b82c4', label: 'Air particle' }, { color: '#7E22CE', label: 'Compression (particles close together)' }],
      init: function () { return { t: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.t += dt; var f = +p.f, amp = p.amp === 'hard' ? 9 : 4.5, lam = 20000 / f * 1.2, on = s.on, ink = cInk(cs), dark = cDark(cs);
        // density shading: purple where particles bunch up (displacement A sin(kx - wt) is compressed where cos < 0)
        if (on) for (var bx = 0; bx < w; bx += 4) {
          var c = Math.cos(2 * Math.PI * (bx / lam - P.t * 0.8));
          if (c < 0) { g.fillStyle = 'rgba(126,34,206,' + (c * c * (p.amp === 'hard' ? 0.22 : 0.14)) + ')'; g.fillRect(bx, 18, 4, h - 58); }
        }
        // vibrating prong at the left edge
        var pd = on ? Math.sin(P.t * 2 * Math.PI * 2) * amp * 0.5 : 0;
        var pg = g.createLinearGradient(0, 0, 14, 0); pg.addColorStop(0, '#64748b'); pg.addColorStop(0.5, '#f1f5f9'); pg.addColorStop(1, '#475569');
        g.fillStyle = pg; g.fillRect(-2 + pd, 14, 12, h - 56);
        for (var col = 0; col < 34; col++) for (var row = 0; row < 9; row++) {
          var x0 = 20 + col * ((w - 40) / 33), ph = 2 * Math.PI * (x0 / lam - P.t * 0.8), dx = on ? amp * Math.sin(ph) : 0;
          var comp = on && Math.cos(ph) < -0.6; // particles bunch up where the displacement falls fastest
          cBall(g, x0 + dx, 30 + row * ((h - 78) / 8), 3.6, comp ? '#7E22CE' : '#3b82c4');
        }
        if (on) {
          // label one compression, the next rarefaction and one wavelength
          var m = Math.ceil((40 / lam) - P.t * 0.8), xc = lam * (P.t * 0.8 + m + 0.5);
          if (xc + lam > w - 10) xc -= lam;
          if (xc > 20 && xc + lam < w) {
            g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 1.5;
            g.beginPath(); g.moveTo(xc, h - 18); g.lineTo(xc + lam, h - 18); g.moveTo(xc, h - 23); g.lineTo(xc, h - 13); g.moveTo(xc + lam, h - 23); g.lineTo(xc + lam, h - 13); g.stroke();
            g.font = '600 11px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('one wavelength', xc + lam / 2, h - 22);
            cLabel(g, xc, 12, 'C', '#fff', '#7E22CE'); cLabel(g, xc + lam / 2, 12, 'R', '#fff', dark ? '#334155' : '#64748b'); g.textAlign = 'left';
          }
        }
        return on ? 'The fork pushes and pulls the air, making compressions (C) and rarefactions (R). Higher frequency: compressions closer together. Louder: particles move further.' : 'Strike the fork to start a sound wave.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
