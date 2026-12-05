/* Lab: Flame tests for metal ions.
 * A clean nichrome wire loop is dipped in a solid sample and held in a blue Bunsen flame.
 * Characteristic flame colours (main emission wavelengths, nm):
 *   lithium crimson (671) · sodium yellow-orange (589) · potassium lilac (766 and 404) · calcium orange-red (622)
 *   copper blue-green (515) · strontium red (650)
 * Unknown X is calcium chloride and unknown Y is copper(II) chloride. A dirty loop adds sodium contamination:
 * a strong yellow that hides weaker colours, which is why the loop is cleaned in acid first.
 */
(function (root) {
  'use strict';
  var SAMP = {
    li: { name: 'Lithium chloride', ion: 'Li⁺ (lithium)', col: '#dc143c', word: 'crimson red', wl: 671 },
    na: { name: 'Sodium chloride', ion: 'Na⁺ (sodium)', col: '#ffb300', word: 'yellow-orange', wl: 589 },
    k: { name: 'Potassium chloride', ion: 'K⁺ (potassium)', col: '#c084fc', word: 'lilac', wl: 766 },
    ca: { name: 'Calcium chloride', ion: 'Ca²⁺ (calcium)', col: '#ff5a1f', word: 'orange-red', wl: 622 },
    cu: { name: 'Copper(II) chloride', ion: 'Cu²⁺ (copper)', col: '#10b981', word: 'blue-green', wl: 515 },
    sr: { name: 'Strontium chloride', ion: 'Sr²⁺ (strontium)', col: '#ef1f3b', word: 'red', wl: 650 },
    x: { name: 'Unknown X', is: 'ca' },
    y: { name: 'Unknown Y', is: 'cu' }
  };
  function real(k) { return SAMP[k].is || k; }
  function colourOf(k, loop) { return loop === 'dirty' && real(k) !== 'na' ? 'yellow-orange (masked)' : SAMP[real(k)].word; }
  var MODEL = { SAMP: SAMP, real: real, colourOf: colourOf };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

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
  var SYM = { li: 'Li', na: 'Na', k: 'K', ca: 'Ca', cu: 'Cu', sr: 'Sr', x: 'X', y: 'Y' };
  function wlx(wl, x0, w) { return x0 + (wl - 380) / 400 * w; }

  root.LLLab.register('flame-tests', {
    title: 'Flame tests for metal ions',
    mode: 'steps',
    controls: [
      { id: 'k', label: 'Sample', type: 'select', value: 'li', options: Object.keys(SAMP).map(function (k) { return { v: k, label: SAMP[k].name }; }) },
      { id: 'loop', label: 'Wire loop', type: 'select', value: 'clean', options: [{ v: 'clean', label: 'Cleaned in acid' }, { v: 'dirty', label: 'Not cleaned (used before)' }] }
    ],
    actions: [{ id: 'test', label: 'Hold the loop in the flame', primary: true, record: true }],
    canAct: function (s) { return !s.on; },
    init: function () { return { on: false }; },
    act: function () { return { on: true }; },
    readings: function (s, p) {
      var R = SAMP[real(p.k)], unknown = !!SAMP[p.k].is, dirty = p.loop === 'dirty' && real(p.k) !== 'na';
      var out = { sample: SAMP[p.k].name, colour: s.on ? colourOf(p.k, p.loop) : '', ion: s.on ? (unknown ? '? (use the table)' : dirty ? '? (sodium contamination)' : R.ion) : '', wl: s.on ? (dirty ? 589 : R.wl) : 0 };
      return out;
    },
    readoutText: function (r) { return r.colour ? r.sample + ': flame is ' + r.colour : 'Choose a sample, then hold the loop in the flame.'; },
    columns: [{ key: 'sample', label: 'Sample' }, { key: 'colour', label: 'Flame colour' }, { key: 'ion', label: 'Metal ion' }, { key: 'wl', label: 'Main wavelength (nm)', dp: 0 }],
    tiles: ['colour', 'wl'],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Sample', yLabel: 'Main wavelength of the light (nm)', yMax: 800,
      bars: [{ key: 'wl', label: 'Main wavelength' }],
      series: function (p) { return SAMP[p.k].name + (p.loop === 'dirty' ? ' (dirty loop)' : ''); } },
    notes: 'Heating gives the metal ions\' electrons energy; as they fall back they give out light of particular colours, a fingerprint for each metal. Clean the loop in hydrochloric acid between samples: a trace of sodium gives a bright yellow that hides other colours. Match unknowns X and Y with your table.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, R = SAMP[real(p.k)], dirty = p.loop === 'dirty' && real(p.k) !== 'na', cx = 260, clk = (c && c.clock) || 0, i, k;
      var col = dirty ? '#ffb300' : R.col;
      var df = S('defs', null, g);
      grad(df, 'fl-panel', [[0, '#1e293b'], [1, '#0f172a']]);
      grad(df, 'fl-cast', [[0, col, 0.55], [0.5, col, 0.18], [1, col, 0]], { radial: true });
      grad(df, 'fl-blue', [[0, '#93c5fd', 0.15], [0.6, '#3b82f6', 0.5], [1, '#1d4ed8', 0.85]]);
      grad(df, 'fl-cone', [[0, '#e0f2fe'], [1, '#2563eb']]);
      grad(df, 'fl-col', [[0, tint(col, 0.6), 0.05], [0.4, col, 0.6], [1, tint(col, 0.3), 0.95]]);
      grad(df, 'fl-tube', [[0, '#6f7a86'], [0.35, '#eef2f6'], [1, '#6f7a86']], { x2: 1, y2: 0 });
      grad(df, 'fl-spec', [[0, '#7c3aed'], [0.175, '#2563eb'], [0.29, '#06b6d4'], [0.375, '#22c55e'], [0.5, '#facc15'], [0.6, '#f97316'], [0.8, '#dc2626'], [1, '#450a0a']], { x2: 1, y2: 0 });
      // fume cupboard back panel so the flame colours stand out
      S('rect', { x: 166, y: 30, width: 190, height: 330, rx: 14, fill: 'url(#fl-panel)' }, g);
      for (i = 0; i < 5; i++) S('line', { x1: 176, x2: 346, y1: 46 + i * 8, y2: 46 + i * 8, stroke: '#334155', 'stroke-width': 2 }, g);
      if (s.on) S('ellipse', { cx: cx, cy: 200, rx: 150, ry: 170, fill: 'url(#fl-cast)', 'fill-opacity': (0.8 + Math.sin(clk * 13) * 0.08).toFixed(2) }, g);
      deck(g);
      S('rect', { x: 196, y: 354, width: 128, height: 8, rx: 2, fill: '#475569' }, g);
      if (s.on) S('ellipse', { cx: cx, cy: 360, rx: 120, ry: 8, fill: col, 'fill-opacity': 0.22 }, g);
      // Bunsen burner with a roaring blue flame
      shadow(g, cx, 359, 40, 4);
      S('rect', { x: cx - 32, y: 348, width: 64, height: 10, rx: 4, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: cx - 8, y: 288, width: 16, height: 60, fill: 'url(#fl-tube)' }, g);
      S('rect', { x: cx - 11, y: 318, width: 22, height: 9, rx: 2, fill: '#4c5562' }, g);
      S('circle', { cx: cx, cy: 322.5, r: 2.6, fill: '#0f172a' }, g);
      S('path', { d: 'M' + (cx + 30) + ' 353h40', stroke: '#f97316', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      var fl = 1 + Math.sin(clk * 19) * 0.05 + Math.sin(clk * 31) * 0.03, sw = Math.sin(clk * 9) * 2, fh = 62 * fl;
      S('path', { d: 'M' + (cx - 9) + ' 288C' + (cx - 14) + ' ' + (288 - fh * 0.5) + ' ' + (cx + sw - 4) + ' ' + (288 - fh * 0.8) + ' ' + (cx + sw) + ' ' + (288 - fh) + 'C' + (cx + sw + 4) + ' ' + (288 - fh * 0.8) + ' ' + (cx + 14) + ' ' + (288 - fh * 0.5) + ' ' + (cx + 9) + ' 288z', fill: 'url(#fl-blue)' }, g);
      S('path', { d: 'M' + (cx - 6) + ' 288Q' + cx + ' ' + (288 - fh * 0.5) + ' ' + (cx + 6) + ' 288z', fill: 'url(#fl-cone)' }, g);
      if (s.on) {
        for (k = 0; k < 4; k++) {
          var hgt = 90 + k * 18 + Math.sin(clk * 9 + k) * 6 + Math.sin(clk * 23 + k * 2) * 3, wdt = 26 - k * 4, tw = Math.sin(clk * 7 + k) * (4 + k * 2);
          S('path', { d: 'M' + (cx - wdt) + ' 288C' + (cx - wdt * 1.2) + ' ' + (288 - hgt * 0.5) + ' ' + (cx + tw - 6) + ' ' + (288 - hgt * 0.9) + ' ' + (cx + tw) + ' ' + (288 - hgt * 1.25) + 'C' + (cx + tw + 6) + ' ' + (288 - hgt * 0.9) + ' ' + (cx + wdt * 1.2) + ' ' + (288 - hgt * 0.5) + ' ' + (cx + wdt) + ' 288z', fill: 'url(#fl-col)', 'fill-opacity': (0.35 + k * 0.15).toFixed(2), filter: k === 0 ? 'url(#ll-glow)' : null }, g);
        }
        for (k = 0; k < 10; k++) { var sp = (clk * (0.6 + (k % 3) * 0.2) + k / 10) % 1, sx = cx + Math.sin(k * 2.3 + clk * 2) * (8 + sp * 26); S('circle', { cx: sx, cy: 270 - sp * 150, r: 1.8 * (1 - sp) + 0.5, fill: tint(col, 0.5), 'fill-opacity': (1 - sp).toFixed(2) }, g); }
        if (dirty) A.pill(g, cx, 100, 'bright yellow: sodium!', '#B45309');
      }
      // wire loop on a handle; it glows when it is in the flame
      S('rect', { x: cx + 70, y: 224, width: 120, height: 12, rx: 6, fill: '#7c3aed' }, g);
      S('rect', { x: cx + 74, y: 226, width: 112, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.3 }, g);
      S('line', { x1: cx + 70, y1: 230, x2: cx + 6, y2: 250, stroke: '#9ca3af', 'stroke-width': 2 }, g);
      if (s.on) S('circle', { cx: cx, cy: 252, r: 9, fill: '#fff7d6', 'fill-opacity': 0.5, filter: 'url(#ll-glow)' }, g);
      S('circle', { cx: cx, cy: 252, r: 6, fill: 'none', stroke: s.on ? '#ffe9a8' : dirty ? '#a16207' : '#9ca3af', 'stroke-width': 2 }, g);
      // acid for cleaning the loop
      shadow(g, 396, 360, 30, 3);
      A.beaker(g, { x: 396, y: 358, w: 52, h: 60, level: 0.55, col: '#e0f2fe', op: 0.8, marks: false });
      S('rect', { x: 381, y: 318, width: 30, height: 14, rx: 3, fill: '#fffdf6', stroke: '#cbd5e1' }, g);
      txt(g, 396, 328.5, 'HCl', { 'text-anchor': 'middle', style: 'font-size:9.5px;font-weight:900;fill:#0E7490' });
      // sample dishes
      var keys = Object.keys(SAMP);
      keys.forEach(function (key, n) {
        var dx = 32 + (n % 4) * 36, dy = 302 + Math.floor(n / 4) * 32, sel = key === p.k;
        if (sel) S('ellipse', { cx: dx, cy: dy, rx: 19, ry: 9, fill: '#fde68a', 'fill-opacity': 0.5 + Math.sin(clk * 4) * 0.2 }, g);
        S('ellipse', { cx: dx, cy: dy, rx: 15, ry: 6, fill: 'url(#ll-glass)', stroke: sel ? '#d97706' : 'var(--lab-glass)', 'stroke-width': sel ? 2 : 1.2 }, g);
        S('ellipse', { cx: dx, cy: dy + 0.5, rx: 8, ry: 3, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 0.6 }, g);
        txt(g, dx, dy + 18, SYM[key], { 'text-anchor': 'middle', class: sel ? 'value' : 'label', style: 'font-size:10.5px;font-weight:800' });
      });
      // colour chart
      S('rect', { x: 440, y: 70, width: 180, height: 200, rx: 14, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      ['li', 'na', 'k', 'ca', 'cu', 'sr'].forEach(function (key, n) {
        var y = 84 + n * 30, on = s.on && !dirty && real(p.k) === key;
        if (on) S('rect', { x: 446, y: y - 4, width: 168, height: 28, rx: 8, fill: SAMP[key].col, 'fill-opacity': 0.18 }, g);
        S('path', { d: 'M466 ' + (y + 20) + 'c-10 0 -12 -8 -8 -13c2 -3 3 -6 2 -9c5 2 10 6 10 12c2 -2 3 -4 3 -6c3 4 4 16 -7 16z', fill: SAMP[key].col }, g);
        txt(g, 486, y + 14, SAMP[key].ion.split(' ')[0] + ' ' + SAMP[key].word, { class: 'label', style: 'font-size:11px;font-weight:700' });
      });
      A.pill(g, 530, 285, s.on ? 'flame: ' + colourOf(p.k, p.loop) : 'flame: blue (no sample)', s.on ? '#7E22CE' : '#1F6FB2');
      // spectroscope strip: the main emission line of the light
      var sx0 = 448, swd = 164;
      S('rect', { x: sx0 - 8, y: 300, width: swd + 16, height: 56, rx: 10, fill: '#0b1220', stroke: '#334155' }, g);
      S('rect', { x: sx0, y: 314, width: swd, height: 18, rx: 3, fill: 'url(#fl-spec)', 'fill-opacity': 0.28 }, g);
      if (s.on) {
        var lines = dirty ? [[589, 1], [R.wl, 0.3]] : [[R.wl, 1]];
        if (!dirty && real(p.k) === 'k') lines.push([404, 0.8]);
        lines.forEach(function (L) { var lx = wlx(L[0], sx0, swd); S('rect', { x: lx - 2.5, y: 312, width: 5, height: 22, fill: L[0] === 589 && dirty ? '#ffb300' : col, 'fill-opacity': L[1], filter: 'url(#ll-glow)' }, g); S('rect', { x: lx - 0.8, y: 314, width: 1.6, height: 18, fill: '#fff', 'fill-opacity': L[1] }, g); });
      }
      [400, 500, 600, 700].forEach(function (wl) { var lx = wlx(wl, sx0, swd); S('line', { x1: lx, x2: lx, y1: 333, y2: 337, stroke: '#94a3b8' }, g); txt(g, lx, 347, String(wl), { 'text-anchor': 'middle', style: 'font-size:8.5px;font-weight:700;fill:#cbd5e1' }); });
      txt(g, sx0 + swd, 347, 'nm', { 'text-anchor': 'end', style: 'font-size:8px;font-weight:700;fill:#94a3b8' });
      txt(g, sx0, 310, 'spectroscope', { style: 'font-size:8.5px;font-weight:800;fill:#cbd5e1' });
    },

    particles: {
      focus: { x: 260, y: 250, r: 24 },
      title: 'Inside a heated metal atom',
      legend: [{ color: '#f59e0b', label: 'Electron' }, { color: '#888', label: 'Energy levels' }],
      init: function () { return { t: 0, photons: [], trail: [] }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.t += dt; var cx = w / 2 - 60, cy = h / 2, R = SAMP[real(p.k)], col = p.loop === 'dirty' && real(p.k) !== 'na' ? '#ffb300' : R.col, dark = wellDark(cs);
        if (s.on) { var gl = g.createRadialGradient(cx, cy, 10, cx, cy, 200); gl.addColorStop(0, tint(col, 0, 0.22)); gl.addColorStop(1, tint(col, 0, 0)); g.fillStyle = gl; g.fillRect(0, 0, w, h); }
        g.strokeStyle = dark ? '#8b9bb0' : '#888'; g.lineWidth = 1.5; g.setLineDash([4, 4]);
        [45, 80].forEach(function (r) { g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.stroke(); }); g.setLineDash([]);
        label(g, 'low energy level', cx, cy - 49, dark, 'center', 10); label(g, 'high energy level', cx, cy - 84, dark, 'center', 10);
        var ng = g.createRadialGradient(cx, cy, 2, cx, cy, 26); ng.addColorStop(0, 'rgba(124,58,237,.35)'); ng.addColorStop(1, 'rgba(124,58,237,0)'); g.fillStyle = ng; g.beginPath(); g.arc(cx, cy, 26, 0, 6.283); g.fill();
        ball(g, cx, cy, 14, '#7c3aed');
        label(g, 'nucleus', cx, cy + 28, dark, 'center', 10);
        if (s.on) {
          var ph = (P.t * 0.8) % 1, r = ph < 0.5 ? 45 + ph * 70 : 80 - (ph - 0.5) * 70, a = P.t * 3, ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
          P.trail.push([ex, ey]); if (P.trail.length > 14) P.trail.shift();
          P.trail.forEach(function (q, i) { g.fillStyle = 'rgba(245,158,11,' + (i / 14 * 0.4).toFixed(2) + ')'; g.beginPath(); g.arc(q[0], q[1], 1 + i * 0.3, 0, 6.283); g.fill(); });
          ball(g, ex, ey, 6, '#f59e0b');
          label(g, ph < 0.5 ? 'heat lifts the electron ↑' : 'electron falls back ↓', 10, h - 12, dark);
          if (ph > 0.95 && (!P.photons.length || P.photons[P.photons.length - 1].x > cx + 100)) P.photons.push({ x: cx + 90 });
        } else P.trail = [];
        P.photons = P.photons.filter(function (q) {
          q.x += dt * 140;
          g.save(); g.shadowColor = col; g.shadowBlur = 10; g.strokeStyle = col; g.lineWidth = 3; g.beginPath();
          for (var i = 0; i < 30; i++) { var x = q.x + i; g[i ? 'lineTo' : 'moveTo'](x, cy + Math.sin(i / 3) * 8); }
          g.stroke(); g.restore();
          label(g, 'light', q.x + 15, cy - 14, dark, 'center', 10);
          return q.x < w;
        });
        return s.on ? 'Heat lifts an electron to a higher energy level. When it falls back it gives out light of one colour: ' + (p.loop === 'dirty' && real(p.k) !== 'na' ? 'here sodium\'s yellow swamps it.' : R.word + ' for ' + R.ion.split(' ')[1].replace(/[()]/g, '') + '.') : 'Put the loop in the flame to excite the electrons.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
