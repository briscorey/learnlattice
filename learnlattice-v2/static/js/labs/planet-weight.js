/* Lab: Mass and weight on different worlds.
 * 100 g slotted masses hang from a newtonmeter (0 to 30 N). Weight W = m x g.
 * Gravitational field strength g (N/kg): Moon 1.6, Mars 3.7, Earth 9.8, Jupiter 24.8.
 * The newtonmeter reads to the nearest 0.1 N, with a reading error of up to +/-0.1 N.
 */
(function (root) {
  'use strict';
  var WORLD = { moon: { name: 'The Moon', g: 1.6, sky: '#0b1020', ground: '#a3a3a3' }, mars: { name: 'Mars', g: 3.7, sky: '#f4c7a1', ground: '#b4532a' }, earth: { name: 'Earth', g: 9.8, sky: '#bfe3ff', ground: '#6aa84f' }, jupiter: { name: 'Jupiter (cloud tops)', g: 24.8, sky: '#e8c9a0', ground: '#b98b5e' } };
  function weight(m, w) { return m * WORLD[w].g; } // m in kg
  var MODEL = { weight: weight, WORLD: WORLD };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('planet-weight', {
    title: 'Mass and weight on different worlds',
    mode: 'steps',
    controls: [{ id: 'w', label: 'Where are you?', type: 'select', value: 'earth', options: Object.keys(WORLD).map(function (k) { return { v: k, label: WORLD[k].name }; }) }],
    actions: [{ id: 'add', label: 'Add a 100 g mass' }, { id: 'remove', label: 'Remove a 100 g mass' }],
    canAct: function (s, id, p) { return id === 'add' ? s.n < 10 && weight((s.n + 1) / 10, p.w) <= 30 : s.n > 0; },
    init: function (p, r) { return { n: 0, r: r, err: 0 }; },
    act: function (s, id) { return { n: s.n + (id === 'add' ? 1 : -1), r: s.r, err: Math.round(s.r() * 2 - 1) / 10 }; },
    readings: function (s, p) {
      var m = s.n / 10, W = s.n ? Math.max(0, Math.round((weight(m, p.w) + s.err) * 10) / 10) : 0;
      return { world: WORLD[p.w].name, m: s.n * 100, mkg: m, W: W, g: s.n ? Math.round(W / m * 10) / 10 : null };
    },
    readoutText: function (r) { return r.world + '  ·  mass ' + r.m + ' g  ·  weight ' + r.W.toFixed(1) + ' N' + (r.m ? '  ·  W ÷ m = ' + r.g.toFixed(1) + ' N/kg' : ''); },
    columns: [{ key: 'world', label: 'World' }, { key: 'mkg', label: 'Mass (kg)', dp: 1 }, { key: 'W', label: 'Weight (N)', dp: 1 }, { key: 'g', label: 'Weight ÷ mass (N/kg)', dp: 1 }],
    tiles: ['mkg', 'W', 'g'],
    recordHint: 'Hang a mass on the newtonmeter first: with no mass, weight ÷ mass has no value.',
    graph: { x: 'mkg', y: 'W', xLabel: 'Mass (kg)', yLabel: 'Weight (N)', groupBySeries: true, xMax: function () { return 1; }, yMax: function () { return 30; },
      series: function (p) { return WORLD[p.w].name; } },
    notes: 'Mass is the amount of matter and is the same everywhere. Weight is the force of gravity on that mass, so it depends on the gravitational field strength: W = m × g. The gradient of each line is g for that world.',

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, Wd = WORLD[p.w], m = s.n / 10, W = weight(m, p.w), clk = (ctx && ctx.clock) || 0, wk = p.w;
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); return e; }
      var SKY = { moon: [[0, '#02040c'], [1, '#141b30']], mars: [[0, '#d99a6c'], [0.7, '#f4c7a1'], [1, '#f8dcc0']], earth: [[0, '#5fb4f0'], [1, '#d6efff']], jupiter: [[0, '#c9a77e'], [1, '#f0dcc0']] };
      var GROUND = { moon: [[0, '#b5b5b5'], [1, '#6f6f6f']], mars: [[0, '#c4643a'], [1, '#7f3418']], earth: [[0, '#7cc45e'], [1, '#3f8a34']], jupiter: [[0, '#d9b387'], [1, '#a77a4e']] };
      grad('linearGradient', 'pw-sky', SKY[wk], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'pw-ground', GROUND[wk], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'pw-brass', [[0, '#fde68a'], [0.45, '#d4a017'], [1, '#8a6410']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'pw-body', [[0, '#e2e8f0'], [0.35, '#ffffff'], [1, '#cbd5e1']]);
      grad('radialGradient', 'pw-earth', [[0, '#9ad0ff'], [0.6, '#2f6fd6'], [1, '#173f8a']], { cx: 0.35, cy: 0.35, r: 0.75 });
      grad('radialGradient', 'pw-sun', [[0, '#ffffff'], [0.4, '#fff3b0', 0.9], [1, '#ffd84d', 0]]);

      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#pw-sky)' }, g);
      var st = LLLab.rng(3);
      if (wk === 'moon') {
        for (var k = 0; k < 60; k++) { var so = 0.4 + st() * 0.6, tw = st() * 6; S('circle', { cx: st() * 640, cy: st() * 300, r: st() * 1.3 + 0.4, fill: '#fff', 'fill-opacity': clk ? so * (0.6 + 0.4 * Math.sin(clk * 2 + tw)) : so }, g); }
        S('circle', { cx: 560, cy: 70, r: 34, fill: '#7cc0ff', 'fill-opacity': 0.18 }, g);
        S('circle', { cx: 560, cy: 70, r: 26, fill: 'url(#pw-earth)' }, g);
        S('path', { d: 'M544 60q8 -8 16 -2q2 8 -6 10q-8 2 -10 -8zM562 80q8 -2 12 4q-4 6 -10 4z', fill: '#4caf50' }, g);
        S('path', { d: 'M560 44a26 26 0 0 1 0 52a14 26 0 0 0 0 -52z', fill: '#02040c', 'fill-opacity': 0.55 }, g);
      } else if (wk === 'mars') {
        S('circle', { cx: 120, cy: 64, r: 30, fill: 'url(#pw-sun)' }, g);
        S('path', { d: 'M0 300Q120 250 260 286T520 270T640 280V360H0z', fill: '#d98a5f', 'fill-opacity': 0.6 }, g);
        for (var dd = 0; dd < 24; dd++) { var dx = ((st() * 640 + clk * (20 + st() * 30)) % 680) - 20, dy = 120 + st() * 200; S('circle', { cx: dx, cy: dy + Math.sin(clk + dd) * 4, r: 0.8 + st() * 1.4, fill: '#fff1e0', 'fill-opacity': 0.5 }, g); }
      } else if (wk === 'earth') {
        S('circle', { cx: 90, cy: 60, r: 46, fill: 'url(#pw-sun)' }, g); S('circle', { cx: 90, cy: 60, r: 18, fill: '#ffe066' }, g);
        for (var c = 0; c < 3; c++) { var cxl = ((clk * (8 + c * 4) + c * 240) % 760) - 120, cyl = 40 + c * 40; S('path', { d: 'M' + cxl + ' ' + cyl + 'a14 14 0 0 1 26 -8a18 18 0 0 1 34 6a12 12 0 0 1 2 18h-58a10 10 0 0 1 -4 -16z', fill: '#fff', 'fill-opacity': 0.9 }, g); }
        S('path', { d: 'M0 300Q140 240 300 290T640 270V360H0z', fill: '#8fd07a' }, g);
        [[40, 290], [600, 268], [560, 276]].forEach(function (t, i) { var sw = Math.sin(clk * 1.2 + i) * 1.5; S('rect', { x: t[0] - 3, y: t[1] - 10, width: 6, height: 26, fill: '#7a5230' }, g); S('circle', { cx: t[0] + sw, cy: t[1] - 20, r: 16, fill: '#3f9a4a' }, g); });
      } else {
        for (var b = 0; b < 7; b++) {
          var by = 10 + b * 46, ph = clk * (b % 2 ? 6 : -4), dB = 'M-40 ' + by;
          for (var x = -40; x <= 680; x += 40) dB += 'Q' + (x + 20) + ' ' + (by + Math.sin((x + ph) / 50 + b) * 6) + ' ' + (x + 40) + ' ' + by;
          S('path', { d: dB + 'V' + (by + 22) + 'H-40z', fill: b % 2 ? '#c98f5d' : '#f3e2c8', 'fill-opacity': 0.65 }, g);
        }
        S('ellipse', { cx: 560 + Math.sin(clk * 0.2) * 6, cy: 128, rx: 42, ry: 20, fill: '#c0583a', 'fill-opacity': 0.8 }, g);
        S('ellipse', { cx: 560 + Math.sin(clk * 0.2) * 6, cy: 128, rx: 26, ry: 11, fill: '#d97a55', 'fill-opacity': 0.8 }, g);
      }
      S('path', { d: 'M0 330Q160 310 320 326T640 322V400H0z', fill: 'url(#pw-ground)' }, g);
      if (wk === 'moon') [[60, 344, 18], [250, 352, 10], [590, 346, 22]].forEach(function (q) { S('ellipse', { cx: q[0], cy: q[1], rx: q[2], ry: q[2] * 0.3, fill: '#5a5a5a', 'fill-opacity': 0.5 }, g); S('path', { d: 'M' + (q[0] - q[2]) + ' ' + q[1] + 'a' + q[2] + ' ' + q[2] * 0.3 + ' 0 0 0 ' + 2 * q[2] + ' 0', stroke: '#d4d4d4', 'stroke-width': 1.5, fill: 'none' }, g); });
      if (wk === 'mars') [[70, 346], [600, 340], [260, 352]].forEach(function (q) { S('ellipse', { cx: q[0], cy: q[1], rx: 12, ry: 6, fill: '#6b2a12' }, g); });
      A.bench(g);
      A.stand(g, { x: 140, top: 30, arms: [{ y: 50, to: 300 }] });
      // newtonmeter 0-30 N with a visible spring
      var nx = 300, top = 58, len = 170, ext = Math.min(1, W / 30) * 140, py = top + 10 + ext;
      S('path', { d: 'M' + nx + ' 50v8', stroke: '#475569', 'stroke-width': 3 }, g);
      S('rect', { x: nx - 18, y: top, width: 36, height: len, rx: 9, fill: 'url(#pw-body)', stroke: '#64748b', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: nx - 9, y: top + 6, width: 18, height: len - 12, rx: 5, fill: '#dbeafe', 'fill-opacity': 0.5 }, g);
      var coils = 12, sd = 'M' + nx + ' ' + (top + 6);
      for (var i = 0; i < coils; i++) { var y0 = top + 8 + (py - top - 8) * i / coils, y1 = top + 8 + (py - top - 8) * (i + 0.5) / coils; sd += 'L' + (nx - 6) + ' ' + y0 + 'L' + (nx + 6) + ' ' + y1; }
      sd += 'L' + nx + ' ' + py;
      S('path', { d: sd, stroke: '#64748b', 'stroke-width': 2, fill: 'none', 'stroke-linejoin': 'round' }, g);
      for (var n = 0; n <= 30; n += 5) { var yt = top + 14 + n / 30 * 140; S('line', { x1: nx - 18, x2: nx - (n % 10 ? 8 : 4), y1: yt, y2: yt, stroke: '#334155' }, g); if (n % 10 === 0) S('text', { x: nx + 6, y: yt + 4, style: 'font-size:10px;font-weight:700;fill:#334155' }, g).textContent = n; }
      S('text', { x: nx, y: top + len - 6, 'text-anchor': 'middle', style: 'font-size:9px;font-weight:800;fill:#334155' }, g).textContent = 'N';
      S('rect', { x: nx - 12, y: py, width: 24, height: 6, rx: 2, fill: '#C0186A' }, g);
      S('line', { x1: nx, y1: top + 16 + ext, x2: nx, y2: top + len + 30 + ext * 0.3, stroke: '#475569', 'stroke-width': 2 }, g);
      // hook, hanger and slotted masses
      var hy = top + len + 30 + ext * 0.3;
      S('path', { d: 'M' + nx + ' ' + (hy - 8) + 'v4a4 4 0 1 1 -4 4', stroke: '#475569', 'stroke-width': 2, fill: 'none' }, g);
      for (var q = 0; q < s.n; q++) {
        var my = hy + q * 9;
        S('rect', { x: nx - 22, y: my, width: 44, height: 8, rx: 2, fill: 'url(#pw-brass)', stroke: '#7a5a10', 'stroke-width': 0.8 }, g);
        S('rect', { x: nx - 1.5, y: my, width: 10, height: 3, fill: '#5b420c', 'fill-opacity': 0.6 }, g);
        S('rect', { x: nx - 19, y: my + 1, width: 14, height: 1.6, rx: 0.8, fill: '#fff', 'fill-opacity': 0.55 }, g);
      }
      // weight arrow, length set by W = m x g
      if (s.n) {
        var ay = hy + s.n * 9 + 6, al = 12 + W / 30 * 110;
        S('line', { x1: nx, y1: ay, x2: nx, y2: ay + al - 10, stroke: '#C0186A', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        S('path', { d: 'M' + (nx - 9) + ' ' + (ay + al - 12) + 'h18l-9 14z', fill: '#C0186A' }, g);
        var wt = 'weight ' + (Math.round(W * 10) / 10).toFixed(1) + ' N', ww = wt.length * 6.4 + 16;
        S('rect', { x: nx + 14, y: ay + al / 2 - 10, width: ww, height: 20, rx: 10, fill: '#C0186A' }, g);
        S('text', { x: nx + 14 + ww / 2, y: ay + al / 2 + 4, 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800' }, g).textContent = wt;
      }
      A.meter(g, { x: 430, y: 150, w: 170, text: (s.n ? (Math.round(W * 10) / 10).toFixed(1) : '0.0') + ' N', label: 'weight', col: '#3b1d4a' });
      A.meter(g, { x: 430, y: 250, w: 170, h: 70, text: (s.n * 100) + ' g', label: 'mass (same everywhere)', size: 18 });
      A.pill(g, 515, 125, Wd.name + ': g = ' + Wd.g + ' N/kg', '#1F6FB2');
    },

    particles: {
      title: 'Same mass, different pull',
      legend: [{ color: '#C0186A', label: 'Weight (force of gravity)' }],
      init: function () { return { t: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var keys = Object.keys(WORLD), m = Math.max(0.1, s.n / 10), TAU = 6.283;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#134E4A';
        P.t += dt;
        var COL = { moon: ['#f1f1f1', '#9a9a9a', '#5c5c5c'], mars: ['#ffb38a', '#c4643a', '#6b2a12'], earth: ['#9ad0ff', '#2f6fd6', '#173f8a'], jupiter: ['#f6e3c6', '#d2a273', '#8a5a33'] };
        keys.forEach(function (k, i) {
          var x = 50 + i * ((w - 100) / 3), W = weight(m, k), len = W / 30 * (h - 110), sel = k === p.w, py = 42, R = 20;
          if (sel) {
            var gl = g.createRadialGradient(x, py, R, x, py, R + 16 + Math.sin(P.t * 3) * 3); gl.addColorStop(0, 'rgba(168,85,247,.55)'); gl.addColorStop(1, 'rgba(168,85,247,0)');
            g.fillStyle = gl; g.beginPath(); g.arc(x, py, R + 20, 0, TAU); g.fill();
          }
          var c = COL[k], pg = g.createRadialGradient(x - 7, py - 7, 2, x, py, R); pg.addColorStop(0, c[0]); pg.addColorStop(0.6, c[1]); pg.addColorStop(1, c[2]);
          g.fillStyle = pg; g.beginPath(); g.arc(x, py, R, 0, TAU); g.fill();
          g.save(); g.beginPath(); g.arc(x, py, R, 0, TAU); g.clip();
          if (k === 'jupiter') { for (var b = -3; b <= 3; b++) { g.fillStyle = b % 2 ? 'rgba(140,90,50,.45)' : 'rgba(255,240,220,.35)'; g.fillRect(x - R, py + b * 6 - 2, 2 * R, 4); } g.fillStyle = '#c0583a'; g.beginPath(); g.ellipse(x + 6, py + 7, 5, 3, 0, 0, TAU); g.fill(); }
          if (k === 'earth') { g.fillStyle = '#4caf50'; g.beginPath(); g.ellipse(x - 6, py - 4, 7, 5, 0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 8, py + 8, 5, 4, 0, 0, TAU); g.fill(); }
          if (k === 'moon') { g.fillStyle = 'rgba(90,90,90,.45)'; [[-6, -5, 4], [6, 4, 5], [-3, 9, 3]].forEach(function (q) { g.beginPath(); g.arc(x + q[0], py + q[1], q[2], 0, TAU); g.fill(); }); }
          if (k === 'mars') { g.fillStyle = 'rgba(107,42,18,.5)'; g.beginPath(); g.ellipse(x + 2, py + 3, 10, 4, 0.3, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, py - R + 2, 6, 2.5, 0, 0, TAU); g.fill(); }
          g.restore();
          // hanging mass and its weight arrow
          g.strokeStyle = 'rgba(148,163,184,.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, py + R); g.lineTo(x, py + R + 8); g.stroke();
          var mg = g.createLinearGradient(0, 70, 0, 84); mg.addColorStop(0, '#fde68a'); mg.addColorStop(1, '#8a6410');
          g.fillStyle = mg; g.fillRect(x - 13, 70, 26, 12);
          g.strokeStyle = '#C0186A'; g.fillStyle = '#C0186A'; g.lineWidth = 5; g.lineCap = 'round';
          if (len > 8) { g.beginPath(); g.moveTo(x, 86); g.lineTo(x, 84 + len - 4); g.stroke(); }
          g.beginPath(); g.moveTo(x - 8, 78 + len); g.lineTo(x + 8, 78 + len); g.lineTo(x, 92 + len); g.fill();
          g.fillStyle = ink; g.textAlign = 'center';
          g.font = (sel ? '800 ' : '600 ') + '12px system-ui, sans-serif';
          g.fillText(WORLD[k].name.split(' ')[0] === 'The' ? 'Moon' : WORLD[k].name.split(' ')[0], x, 14);
          g.font = '800 12.5px system-ui, sans-serif'; g.fillText(W.toFixed(1) + ' N', x, h - 20);
          g.font = '600 10px system-ui, sans-serif'; g.fillText('g = ' + WORLD[k].g, x, h - 6);
        });
        g.textAlign = 'left';
        return (m * 1000).toFixed(0) + ' g has the same mass everywhere, but gravity pulls it with a different force on each world.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
