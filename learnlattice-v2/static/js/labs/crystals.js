/* Lab: Cooling rate and crystal size (modelling igneous rocks).
 * A few drops of melted salol (melting point 42 degC) are put on a microscope slide and crystallise as they cool.
 * Illustrative model, for a 10 mm x 6 mm field of view:
 *   slide temperature   crystals formed   time constant (s)   mean crystal length (mm)
 *   ice-cold 0 degC          60               15                   0.8
 *   room 20 degC             18               35                   1.4
 *   warm 38 degC              5               80                   2.7
 * Fraction crystallised f(t) = 1 - exp(-(t / tau)^2). Mean length = sqrt(60 / N) x 0.8 mm x sqrt(f).
 * Lengths are measured against an eyepiece scale to 0.1 mm, with a reading error of up to +/-0.1 mm.
 */
(function (root) {
  'use strict';
  var SLIDE = { '0': { name: 'Ice-cold slide (0 °C)', N: 60, tau: 15 }, '20': { name: 'Room-temperature slide (20 °C)', N: 18, tau: 35 }, '38': { name: 'Warm slide (38 °C)', N: 5, tau: 80 } };
  function frac(T, t) { return 1 - Math.exp(-Math.pow(t / SLIDE[T].tau, 2)); }
  function length(T, f) { return Math.sqrt(60 / SLIDE[T].N) * 0.8 * Math.sqrt(f); }
  var MODEL = { SLIDE: SLIDE, frac: frac, length: length };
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
  function rock(g, x, y, rx, ry, base, specks, n, size, seed) {
    var r = LLLab.rng(seed), d = '';
    for (var k = 0; k < 9; k++) { var a = k / 9 * 6.283, q = 0.82 + r() * 0.25; d += (k ? 'L' : 'M') + (x + Math.cos(a) * rx * q).toFixed(1) + ' ' + (y + Math.sin(a) * ry * q).toFixed(1); }
    S('path', { d: d + 'z', fill: base, stroke: '#64748b', 'stroke-width': 1.2 }, g);
    for (k = 0; k < n; k++) { var sx = x + (r() - 0.5) * rx * 1.4, sy = y + (r() - 0.5) * ry * 1.3; S('rect', { x: sx, y: sy, width: size * (0.6 + r()), height: size * (0.5 + r() * 0.8), fill: specks[k % specks.length], transform: 'rotate(' + Math.round(r() * 90) + ' ' + sx + ' ' + sy + ')' }, g); }
    S('path', { d: 'M' + (x - rx * 0.5) + ' ' + (y - ry * 0.55) + 'q' + rx * 0.4 + ' ' + (-ry * 0.3) + ' ' + rx * 0.8 + ' 0', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  }

  root.LLLab.register('crystals', {
    title: 'Cooling rate and crystal size',
    mode: 'timed', maxTime: 240, recordOnDone: true,
    controls: [{ id: 'T', label: 'Microscope slide', type: 'select', value: '20', options: Object.keys(SLIDE).map(function (k) { return { v: k, label: SLIDE[k].name }; }) }],
    tiles: ['pc', 'n', 'L'],
    init: function (p, r) {
      var seeds = [];
      for (var i = 0; i < SLIDE[p.T].N; i++) seeds.push({ x: r(), y: r(), a: r() * Math.PI, d: r() * 0.4 });
      return { t: 0, seeds: seeds, err: Math.round(r() * 2 - 1) / 10 };
    },
    step: function (s, dt) { return { t: s.t + dt, seeds: s.seeds, err: s.err }; },
    readings: function (s, p) {
      var f = frac(p.T, s.t), n = s.seeds.filter(function (q) { return f > q.d * 0.5; }).length;
      var L = Math.max(0, Math.round((length(p.T, f) + (f > 0.05 ? s.err : 0)) * 10) / 10);
      return { slide: p.T + ' °C', T: +p.T, time: Math.round(s.t), pc: Math.round(f * 100), n: n, L: L, set: f > 0.98 ? 'solid' : 'still liquid' };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  ' + r.pc + '% crystallised  ·  ' + r.n + ' crystals, mean length ' + r.L.toFixed(1) + ' mm'; },
    columns: [{ key: 'slide', label: 'Slide temperature' }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'pc', label: 'Crystallised (%)', dp: 0 }, { key: 'n', label: 'Number of crystals', dp: 0 }, { key: 'L', label: 'Mean crystal length (mm)', dp: 1 }],
    graph: { x: 'T', y: 'L', xLabel: 'Temperature of the slide (°C)', yLabel: 'Mean crystal length (mm)', join: false, xMax: function () { return 40; }, yMax: function () { return 3.2; },
      series: function () { return 'crystal size'; } },
    notes: 'Illustrative model. When a melt cools quickly, many crystals start at once and there is no time for them to grow large. Cooling slowly gives fewer, bigger crystals. The same happens in rocks: basalt cools fast at the surface (tiny crystals), granite cools slowly deep underground (large crystals).',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = frac(p.T, s.t), T = +p.T, clk = (c && c.clock) || 0, i;
      var df = S('defs', null, g);
      grad(df, 'cry-field', [[0, '#2a1f3d'], [0.75, '#120c1f'], [1, '#05030a']], { radial: true, r: 0.75 });
      grad(df, 'cry-melt', [[0, '#a0702a', 0.35], [1, '#a0702a', 0]], { radial: true });
      grad(df, 'cry-drop', [[0, '#fffbe6'], [0.6, '#fde68a'], [1, '#d6a93a']], { radial: true, cx: 0.4, cy: 0.3 });
      grad(df, 'cry-ice', [[0, '#ffffff', 0.95], [1, '#a5d8ff', 0.7]], { x2: 1, y2: 1 });
      grad(df, 'cry-coil', [[0, '#fff3c4'], [0.4, '#ff6b2c'], [1, '#b91c1c', 0]], { radial: true });
      var clip = S('clipPath', { id: 'cry-clip' }, df); S('rect', { x: 300, y: 40, width: 320, height: 220, rx: 12 }, clip);
      // rocks on a shelf: the same idea in nature
      S('rect', { x: 16, y: 92, width: 262, height: 7, rx: 2, fill: 'url(#ll-cork)' }, g);
      rock(g, 76, 74, 40, 18, '#3b3f46', ['#555b63', '#2a2d32'], 30, 1.4, 3);
      rock(g, 210, 72, 44, 20, '#e8ddd3', ['#1f2937', '#f9a8d4', '#9ca3af', '#fef3c7'], 36, 5, 8);
      txt(g, 76, 114, 'basalt: cooled fast', { 'text-anchor': 'middle', class: 'label', style: 'font-size:10.5px;font-weight:700' });
      txt(g, 210, 114, 'granite: cooled slowly', { 'text-anchor': 'middle', class: 'label', style: 'font-size:10.5px;font-weight:700' });
      deck(g);
      shadow(g, 140, 352, 108, 5);
      if (T === 0) {
        S('rect', { x: 40, y: 318, width: 200, height: 32, rx: 6, fill: '#3b82f6', 'fill-opacity': 0.8, stroke: '#1e40af' }, g);
        var ir = LLLab.rng(12);
        for (i = 0; i < 8; i++) { var ix = 48 + i * 23, iy = 322 + ir() * 6; S('rect', { x: ix, y: iy, width: 20, height: 18, rx: 4, fill: 'url(#cry-ice)', stroke: '#93c5fd', transform: 'rotate(' + Math.round(ir() * 16 - 8) + ' ' + (ix + 10) + ' ' + (iy + 9) + ')' }, g); }
        for (i = 0; i < 3; i++) { var mp = (clk * 0.25 + i / 3) % 1; S('path', { d: 'M' + (70 + i * 60) + ' ' + (316 - mp * 30) + 'q14 -6 28 0', fill: 'none', stroke: '#bfdbfe', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': (0.6 * Math.sin(mp * 3.14)).toFixed(2) }, g); }
      } else if (T === 38) {
        S('rect', { x: 40, y: 318, width: 200, height: 32, rx: 6, fill: '#334155', stroke: '#1e293b' }, g);
        S('ellipse', { cx: 140, cy: 322, rx: 80, ry: 6, fill: 'url(#cry-coil)', 'fill-opacity': (0.75 + Math.sin(clk * 2) * 0.15).toFixed(2) }, g);
        S('circle', { cx: 222, cy: 338, r: 4, fill: '#ef4444', filter: 'url(#ll-glow)' }, g);
        for (i = 0; i < 3; i++) { var hp = (clk * 0.5 + i / 3) % 1; S('path', { d: 'M' + (90 + i * 50) + ' ' + (304 - hp * 40) + 'q-5 -6 0 -12t0 -12', fill: 'none', stroke: '#fb923c', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': (0.6 * Math.sin(hp * 3.14)).toFixed(2) }, g); }
      } else {
        S('rect', { x: 40, y: 318, width: 200, height: 32, rx: 6, fill: '#e5e7eb', stroke: '#94a3b8' }, g);
        for (i = 1; i < 4; i++) S('line', { x1: 40 + i * 50, x2: 40 + i * 50, y1: 318, y2: 350, stroke: '#cbd5e1' }, g);
      }
      S('rect', { x: 60, y: 308, width: 160, height: 12, rx: 2, fill: 'url(#ll-glass)', stroke: '#9cbfdc' }, g);
      S('rect', { x: 64, y: 309.5, width: 152, height: 2, fill: '#fff', 'fill-opacity': 0.7 }, g);
      S('ellipse', { cx: 140, cy: 309, rx: 30, ry: 5, fill: 'url(#cry-drop)', 'fill-opacity': (1 - f * 0.6).toFixed(2), stroke: '#d6c99a' }, g);
      if (f > 0.05) { var cr = LLLab.rng(2); for (i = 0; i < Math.round(14 * f); i++) { var cx2 = 116 + cr() * 48, a2 = cr() * 3.14; S('line', { x1: cx2 - Math.cos(a2) * 5, y1: 309 - Math.sin(a2) * 2, x2: cx2 + Math.cos(a2) * 5, y2: 309 + Math.sin(a2) * 2, stroke: '#fff', 'stroke-width': 1.4, 'stroke-opacity': 0.9 }, g); } }
      S('ellipse', { cx: 132, cy: 306.5, rx: 8, ry: 1.5, fill: '#fff', 'fill-opacity': (0.8 * (1 - f)).toFixed(2) }, g);
      A.tag(g, 150, 306, 140, 262, 'melted salol ' + (T === 0 ? 'on ice' : T === 38 ? 'on a warm plate' : 'on the bench'), T === 0 ? '#1F6FB2' : T === 38 ? '#B91C1C' : '#A16207');
      // magnified view, as seen between crossed polarisers: crystals light up in colour, the liquid stays dark
      var vx = 300, vy = 40, vw = 320, vh = 220;
      S('rect', { x: vx - 8, y: vy - 8, width: vw + 16, height: vh + 16, rx: 18, fill: '#1f2937', stroke: '#475569', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: vx, y: vy, width: vw, height: vh, rx: 12, fill: 'url(#cry-field)' }, g);
      var view = S('g', { 'clip-path': 'url(#cry-clip)' }, g);
      if (f < 0.98) S('ellipse', { cx: vx + vw / 2 + Math.sin(clk * 0.5) * 20, cy: vy + vh / 2, rx: vw * 0.55, ry: vh * 0.6, fill: 'url(#cry-melt)', 'fill-opacity': (1 - f).toFixed(2) }, view);
      var Lmax = Math.sqrt(60 / SLIDE[p.T].N) * 0.8, pxPerMm = vw / 10;
      s.seeds.forEach(function (q, k) {
        var grow = Math.max(0, f - q.d * 0.5) / (1 - q.d * 0.5), len = Lmax * Math.sqrt(grow) * pxPerMm * 1.1;
        if (len < 1) return;
        var cx = vx + 8 + q.x * (vw - 16), cy = vy + 8 + q.y * (vh - 16), hue = (k * 47) % 360, wdt = Math.max(1.2, len * 0.07), dd = '';
        for (var j = 0; j < 3; j++) {
          var a = q.a + j * Math.PI / 3, ux = Math.cos(a), uy = Math.sin(a), hl = len / 2;
          dd += 'M' + (cx - ux * hl).toFixed(1) + ' ' + (cy - uy * hl).toFixed(1) + 'L' + (cx - uy * wdt).toFixed(1) + ' ' + (cy + ux * wdt).toFixed(1) + 'L' + (cx + ux * hl).toFixed(1) + ' ' + (cy + uy * hl).toFixed(1) + 'L' + (cx + uy * wdt).toFixed(1) + ' ' + (cy - ux * wdt).toFixed(1) + 'Z';
        }
        S('path', { d: dd, fill: 'hsl(' + hue + ',85%,62%)', 'fill-opacity': 0.9, stroke: 'hsl(' + hue + ',95%,82%)', 'stroke-width': 0.6 }, view);
      });
      // eyepiece scale 0-10 mm
      S('line', { x1: vx + 10, x2: vx + vw - 10, y1: vy + vh - 14, y2: vy + vh - 14, stroke: '#f8fafc', 'stroke-width': 1.4 }, g);
      for (var m = 0; m <= 10; m++) { var mx = vx + 10 + m * (vw - 20) / 10; S('line', { x1: mx, x2: mx, y1: vy + vh - 14, y2: vy + vh - (m % 5 ? 20 : 24), stroke: '#f8fafc', 'stroke-width': 1 }, g); }
      txt(g, vx + vw - 12, vy + vh - 26, '10 mm', { 'text-anchor': 'end', style: 'font-size:10px;font-weight:800;fill:#f8fafc' });
      txt(g, vx + 12, vy + 20, f < 0.02 ? 'liquid melt (dark)' : f < 0.98 ? 'crystals growing' : 'all solid', { style: 'font-size:11px;font-weight:800;fill:#e9d5ff' });
      A.pill(g, vx + vw / 2, vy + vh + 26, 'through the microscope (×4)', '#15803D');
      A.stopwatch(g, 140, 200, Math.min(240, s.t));
    },

    particles: {
      focus: { x: 140, y: 309, r: 20 },
      title: 'Particles in the melt',
      legend: [{ color: '#d97706', label: 'Salol particle' }, { color: '#2563eb', label: 'Particle locked into a crystal' }],
      init: function (p, w, h, r) { var a = []; for (var i = 0; i < 90; i++) a.push({ x: r() * w, y: r() * h, vx: r() - 0.5, vy: r() - 0.5, lock: r() }); return { a: a, clk: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var f = frac(p.T, s.t), T = +p.T, sp = (T + 30) / 60 * 60, dark = wellDark(cs);
        P.clk += dt;
        var tc = T === 0 ? '96,165,250' : T === 38 ? '251,113,60' : '250,204,21', bg = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7);
        bg.addColorStop(0, 'rgba(' + tc + ',.04)'); bg.addColorStop(1, 'rgba(' + tc + ',.16)'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
        var grid = {};
        P.a.forEach(function (q) {
          var locked = q.lock < f;
          if (!locked) { q.x += q.vx * sp * dt; q.y += q.vy * sp * dt; if (q.x < 0 || q.x > w) q.vx *= -1; if (q.y < 0 || q.y > h) q.vy *= -1; }
          else { q.x += (Math.round(q.x / 18) * 18 - q.x) * 0.2; q.y += (Math.round(q.y / 18) * 18 - q.y) * 0.2; grid[Math.round(q.x / 18) + ',' + Math.round(q.y / 18)] = q; }
          q.locked = locked;
        });
        g.strokeStyle = dark ? 'rgba(147,197,253,.45)' : 'rgba(37,99,235,.35)'; g.lineWidth = 2;
        Object.keys(grid).forEach(function (k) {
          var ij = k.split(',').map(Number), q = grid[k];
          [[1, 0], [0, 1]].forEach(function (d) { var n = grid[(ij[0] + d[0]) + ',' + (ij[1] + d[1])]; if (n) { g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(n.x, n.y); g.stroke(); } });
        });
        P.a.forEach(function (q, i) {
          if (!q.locked) {
            g.strokeStyle = 'rgba(217,119,6,.25)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x - q.vx * sp * 0.12, q.y - q.vy * sp * 0.12); g.lineTo(q.x, q.y); g.stroke(); g.lineCap = 'butt';
            ball(g, q.x, q.y, 5.5, '#d97706');
          } else {
            var jx = Math.sin(P.clk * 9 + i) * 0.8, jy = Math.cos(P.clk * 11 + i * 1.7) * 0.8;
            ball(g, q.x + jx, q.y + jy, 5.5, '#2563eb');
          }
        });
        g.fillStyle = dark ? 'rgba(11,20,36,.75)' : 'rgba(255,255,255,.8)'; g.fillRect(0, h - 22, w, 22);
        label(g, f < 0.98 ? 'free particles move; locked ones only vibrate' : 'lattice: particles vibrate in fixed places', 8, h - 8, dark);
        return f < 0.98 ? 'As the melt cools, particles slow down and lock into a regular pattern: a crystal.' : 'Solid: every particle is fixed in a crystal lattice.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
