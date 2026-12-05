/* Lab: How does temperature affect respiration in yeast?
 * Yeast in sugar solution in a water bath; carbon dioxide bubbles counted for 1 minute through a delivery tube.
 * Rate (illustrative): 12 x 2^((T - 20) / 10) x 1 / (1 + e^((T - 45) / 3)) x sugar factor bubbles per minute.
 * Sugar factor: glucose 1.0, sucrose 0.9, no sugar 0.05. Bubbles arrive at random (Poisson), so repeats differ.
 */
(function (root) {
  'use strict';
  var SUGAR = { glucose: 1.0, sucrose: 0.9, none: 0.05 };
  function rate(T, sugar) { return 12 * Math.pow(2, (T - 20) / 10) / (1 + Math.exp((T - 45) / 3)) * SUGAR[sugar]; }
  var MODEL = { rate: rate, SUGAR: SUGAR };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('yeast', {
    title: 'Yeast respiration',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'T', label: 'Water bath temperature', type: 'range', min: 10, max: 60, step: 5, value: 30, unit: '°C' },
      { id: 'sugar', label: 'Food for the yeast', type: 'select', value: 'glucose', options: [{ v: 'glucose', label: 'Glucose' }, { v: 'sucrose', label: 'Sucrose (table sugar)' }, { v: 'none', label: 'No sugar' }] }
    ],
    init: function (p, r) { return { t: 0, n: 0, next: 0, r: r, bubbles: [] }; },
    step: function (s, dt, p) {
      var lam = rate(+p.T, p.sugar) / 60, n = s.n, next = s.next, t = s.t + dt, b = s.bubbles;
      if (!next) next = -Math.log(Math.max(1e-9, s.r())) / Math.max(lam, 1e-6);
      while (next <= t && lam > 0) { n += 1; b = b.concat([t]).slice(-12); next += -Math.log(Math.max(1e-9, s.r())) / lam; }
      return { t: t, n: n, next: next, r: s.r, bubbles: b };
    },
    readings: function (s, p) { return { T: +p.T, sugar: p.sugar, time: Math.round(s.t), count: s.n }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s of 60  ·  Bubbles counted: ' + r.count; },
    columns: [{ key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'sugar', label: 'Sugar' }, { key: 'count', label: 'Bubbles per minute', dp: 0 }],
    graph: { x: 'T', y: 'count', xLabel: 'Temperature (°C)', yLabel: 'Bubbles of CO₂ per minute', groupBySeries: true, xMin: 10, xMax: function () { return 60; }, yMax: function () { return 60; },
      series: function (p) { return p.sugar === 'none' ? 'no sugar' : p.sugar; } },
    notes: 'Illustrative model. Yeast respires faster as it warms, until its enzymes denature (from about 45 °C here). Leave the yeast mixture in the water bath for 5 minutes before you start counting. Repeat each temperature: bubbles come at random moments.',

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, T = +p.T, cx = 170, clk = (ctx && ctx.clock) || 0, dark = document.documentElement.classList.contains('dark');
      var rt = rate(T, p.sugar), warm = Math.max(0, Math.min(1, (T - 10) / 50));
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); }
            grad('linearGradient', 'yst-water', [[0, '#9ed4f6', 0.8], [1, '#3f8fd2', 0.9]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'yst-heat', [[0, '#ffb070', 0], [1, '#ff7a2f', 0.9]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'yst-tank', [[0, '#dfe6ee'], [0.5, '#f7f9fb'], [1, '#aeb9c5']]);
      grad('linearGradient', 'yst-sky', dark ? [[0, '#0b1733'], [1, '#27406b']] : [[0, '#8fd0ff'], [1, '#e3f4ff']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'yst-beam', [[0, '#fff6d8', dark ? 0.06 : 0.45], [1, '#fff6d8', 0]], { x1: 1, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'yst-mix', [[0, '#f6ecc9'], [1, '#d9c27e']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('radialGradient', 'yst-led', [[0, '#fff1c2'], [0.4, '#ff8a3d'], [1, '#ff5a1f', 0]]);

      // room: tiled wall, window with light, a shelf of reagent bottles
      for (var ty = 40; ty < 360; ty += 40) S('line', { x1: 0, x2: 640, y1: ty, y2: ty, stroke: dark ? '#ffffff' : '#7aa6c9', 'stroke-opacity': dark ? 0.04 : 0.12 }, g);
      S('path', { d: 'M470 24H606L470 360H120z', fill: 'url(#yst-beam)' }, g);
      S('rect', { x: 466, y: 20, width: 144, height: 104, rx: 6, fill: dark ? '#3a4458' : '#ffffff', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 474, y: 28, width: 128, height: 88, rx: 3, fill: 'url(#yst-sky)' }, g);
      if (dark) { S('circle', { cx: 580, cy: 50, r: 9, fill: '#f4f1d0' }, g); S('circle', { cx: 584, cy: 47, r: 8, fill: '#16264a' }, g); [[492, 44], [520, 70], [552, 38], [500, 96]].forEach(function (q) { S('circle', { cx: q[0], cy: q[1], r: 1.1, fill: '#fff' }, g); }); }
      else { var cl = (clk * 4) % 170; S('path', { d: 'M' + (440 + cl) + ' 60a10 10 0 0 1 18 -6a12 12 0 0 1 22 4a8 8 0 0 1 2 14h-38a8 8 0 0 1 -4 -12z', fill: '#fff', 'fill-opacity': 0.9 }, g); S('circle', { cx: 586, cy: 44, r: 10, fill: '#ffe27a' }, g); }
      S('rect', { x: 474, y: 28, width: 128, height: 88, fill: 'none', stroke: dark ? '#3a4458' : '#ffffff', 'stroke-width': 4 }, g);
      S('path', { d: 'M538 28V116M474 72H602', stroke: dark ? '#3a4458' : '#ffffff', 'stroke-width': 4 }, g);
      S('rect', { x: 460, y: 122, width: 156, height: 6, rx: 2, fill: dark ? '#4a556b' : '#e6edf4' }, g);
      S('rect', { x: 18, y: 64, width: 190, height: 7, rx: 2, fill: '#a87a4c' }, g);
      [[40, '#7c3a12', 'NaCl'], [78, '#1f6fb2', 'H₂O'], [116, '#15803d', 'I₂'], [150, '#a16207', 'C₆H₁₂O₆'], [190, '#7e22ce', 'EtOH']].forEach(function (b, i) {
        var bh = i % 2 ? 30 : 36;
        S('rect', { x: b[0] - 11, y: 64 - bh, width: 22, height: bh, rx: 5, fill: b[1], 'fill-opacity': 0.85 }, g);
        S('rect', { x: b[0] - 6, y: 58 - bh, width: 12, height: 8, rx: 2, fill: '#2b2f36' }, g);
        S('rect', { x: b[0] - 9, y: 64 - bh * 0.62, width: 18, height: 10, rx: 1.5, fill: '#fdfaf0' }, g);
        S('text', { x: b[0], y: 64 - bh * 0.62 + 7.5, 'text-anchor': 'middle', style: 'font-size:5.5px;font-weight:800;fill:#333' }, g).textContent = b[2];
        S('rect', { x: b[0] - 8, y: 66 - bh, width: 3, height: bh - 6, rx: 1.5, fill: '#fff', 'fill-opacity': 0.35 }, g);
      });
      A.bench(g);
      S('ellipse', { cx: cx, cy: 360, rx: 130, ry: 5, fill: '#000', 'fill-opacity': 0.12 }, g);
      S('ellipse', { cx: 420, cy: 360, rx: 34, ry: 4, fill: '#000', 'fill-opacity': 0.12 }, g);

      // thermostatic water bath (drawn here so the water shimmers and steams with temperature)
      var bx = cx - 115, btop = 198, wy = 226;
      S('rect', { x: bx, y: btop, width: 230, height: 160, rx: 12, fill: 'url(#yst-tank)', stroke: '#8796a8', 'stroke-width': 2 }, g);
      var wave = 'M' + (bx + 8) + ' ' + wy;
      for (var wx = 0; wx <= 214; wx += 12) wave += 'L' + (bx + 8 + wx) + ' ' + (wy + Math.sin(wx / 18 + clk * 2.2) * 1.6);
      S('path', { d: wave + 'V330H' + (bx + 8) + 'z', fill: 'url(#yst-water)' }, g);
      if (warm > 0.3) S('path', { d: wave + 'V330H' + (bx + 8) + 'z', fill: 'url(#yst-heat)', 'fill-opacity': (warm - 0.3) * 0.9 }, g);
      for (var c = 0; c < 4; c++) S('path', { d: 'M' + (bx + 20 + c * 52) + ' ' + (300 + (c % 2) * 14) + 'q12 -' + (3 + Math.sin(clk * 1.5 + c) * 2) + ' 24 0', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 1.5, fill: 'none' }, g);
      // heating element glows when warm
      S('path', { d: 'M' + (bx + 18) + ' 322h194', stroke: warm > 0.35 ? '#ff6a2a' : '#7b8794', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.4 + 0.6 * Math.max(0, warm - 0.3) }, g);
      // yeast tube in a clamp, with froth and fizz inside
      var foam = s.n > 0 ? Math.min(16, 4 + s.n * 0.35) : 0;
      A.tube(g, { x: cx, top: 150, bot: 340, w: 46, level: 232, col: 'url(#yst-mix)', op: 0.97, bung: true, inside: function () {
        var rr = LLLab.rng(9), nf = Math.round(Math.min(14, 2 + rt / 4));
        for (var k = 0; k < nf; k++) {
          var ph = (clk * (0.25 + rr() * 0.4) * (0.4 + rt / 40) + rr()) % 1, bxk = cx - 15 + rr() * 30;
          S('circle', { cx: bxk + Math.sin(ph * 9 + k) * 1.5, cy: 330 - ph * (330 - 236 - foam), r: 1.2 + rr() * 1.6, fill: '#fffdf2', 'fill-opacity': 0.8 }, g);
        }
        if (foam) for (var f = 0; f < 12; f++) S('circle', { cx: cx - 18 + (f % 6) * 7.2 + (f > 5 ? 3.5 : 0), cy: 232 - (f > 5 ? foam * 0.6 : foam * 0.15), r: 3.6 + (f % 3) * 0.6, fill: '#fff8e1', stroke: '#e5d6a8', 'stroke-width': 0.6 }, g);
      } });
      S('rect', { x: cx - 30, y: 176, width: 60, height: 10, rx: 3, fill: 'url(#ll-steel)' }, g);
      // front glass of the bath and a thermometer
      S('rect', { x: bx + 8, y: wy - 4, width: 214, height: 108, fill: 'url(#ll-glass)', 'fill-opacity': 0.35 }, g);
      A.thermometer(g, 262, 170, 312, (T - 0) / 70);
      // control panel
      S('rect', { x: bx, y: 334, width: 230, height: 24, rx: 0, fill: '#2b3442' }, g);
      S('rect', { x: bx + 150, y: 338, width: 64, height: 17, rx: 4, fill: '#0f1a12' }, g);
      S('text', { x: bx + 182, y: 351, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:13px' }, g).textContent = T + ' °C';
      S('circle', { cx: bx + 20, cy: 346, r: 7, fill: 'url(#ll-metal)', stroke: '#111' }, g);
      S('line', { x1: bx + 20, y1: 346, x2: bx + 20 + Math.cos(-2.4 + warm * 4.8) * 5, y2: 346 + Math.sin(-2.4 + warm * 4.8) * 5, stroke: '#111', 'stroke-width': 2 }, g);
      S('circle', { cx: bx + 40, cy: 346, r: 3.4, fill: warm > 0.35 ? '#ff7a2f' : '#3b4656' }, g);
      if (warm > 0.35) S('circle', { cx: bx + 40, cy: 346, r: 9 + Math.sin(clk * 4) * 1.5, fill: 'url(#yst-led)', 'fill-opacity': 0.8 }, g);
      S('text', { x: bx + 56, y: 350, style: 'fill:#cbd5e1;font-size:9px;font-weight:700' }, g).textContent = 'WATER BATH';
      // steam wisps when warm
      var nst = T >= 35 ? Math.round((T - 30) / 6) : 0;
      for (var w = 0; w < nst; w++) {
        var sp = (clk * 0.35 + w / nst) % 1, sx = bx + 30 + w * (170 / Math.max(1, nst)), sy = wy - 6 - sp * 60;
        S('path', { d: 'M' + sx + ' ' + sy + 'q-8 -10 0 -20q8 -10 0 -20', stroke: dark ? '#cbd5e1' : '#94a3b8', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', 'stroke-opacity': 0.45 * Math.sin(sp * Math.PI) }, g);
      }

      // delivery tube and counting tube; bubbles come from the model
      A.pipe(g, 'M' + (cx + 8) + ' 138V110H420V300');
      A.tube(g, { x: 420, top: 190, bot: 358, w: 50, level: 220, col: '#cfe6f5', op: 0.8, inside: function () {
        s.bubbles.forEach(function (bt) {
          var age = s.t - bt; if (age > 1.5) return;
          if (age <= 1.2) S('circle', { cx: 420 + Math.sin(age * 10) * 3, cy: 300 - age * 64, r: 4.2 + age * 0.8, fill: 'url(#ll-bubble)', stroke: '#7fb6e0' }, g);
          else { var k = (age - 1.2) / 0.3; S('ellipse', { cx: 420, cy: 221, rx: 5 + k * 14, ry: 1.5 + k * 2, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': 1 - k }, g); }
        });
      } });
      A.tag(g, cx - 12, 290, 40, 120, 'yeast + ' + (p.sugar === 'none' ? 'water' : p.sugar + ' solution'), '#A16207');
      A.tag(g, 440, 280, 500, 160, 'count the bubbles', '#1F6FB2');
      // hand tally counter shows the count so far
      S('rect', { x: 504, y: 204, width: 112, height: 58, rx: 14, fill: 'url(#ll-metal)', stroke: '#6f7a86', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 594, y: 196, width: 14, height: 10, rx: 3, fill: '#4c5562' }, g);
      S('rect', { x: 514, y: 213, width: 72, height: 26, rx: 5, fill: '#0f1a12' }, g);
      var cnt = String(s.n); while (cnt.length < 3) cnt = '0' + cnt;
      S('text', { x: 550, y: 233, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:19px;letter-spacing:2px' }, g).textContent = cnt;
      S('text', { x: 560, y: 254, 'text-anchor': 'middle', style: 'fill:#1f2937;font-size:9.5px;font-weight:800' }, g).textContent = 'BUBBLES';
      A.stopwatch(g, 560, 358, Math.min(60, s.t));
    },

    particles: {
      focus: { x: 170, y: 290, r: 22 },
      title: 'Inside the yeast cell',
      legend: [{ color: '#f2c230', label: 'Glucose' }, { color: '#555', label: 'Carbon dioxide' }, { color: '#9b59b6', label: 'Ethanol' }],
      init: function (p, w, h, r) {
        var out = [];
        for (var i = 0; i < 14; i++) out.push({ x: r() * w, y: r() * h, a: r() * 6.28, v: 4 + r() * 6 });
        return { r: r, acc: 0, fx: [], gas: [], out: out, clk: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var cx = 170, cy = 158, rt = rate(+p.T, p.sugar), r = P.r, hot = +p.T >= 50, TAU = 6.283;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#134E4A';
        P.clk += dt;
        function ball(x, y, rad, col, dk) {
          var gr = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad);
          gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, dk);
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
        }
        function hex(x, y, rad, rot, alpha) {
          g.save(); g.globalAlpha = alpha == null ? 1 : alpha; g.translate(x, y); g.rotate(rot);
          var gr = g.createRadialGradient(-rad * 0.3, -rad * 0.3, 1, 0, 0, rad * 1.1);
          gr.addColorStop(0, '#fff6c4'); gr.addColorStop(0.5, '#f2c230'); gr.addColorStop(1, '#b8860b');
          g.fillStyle = gr; g.strokeStyle = '#9a6f06'; g.lineWidth = 1.2; g.beginPath();
          for (var k = 0; k < 6; k++) { var a = k / 6 * TAU; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad); }
          g.closePath(); g.fill(); g.stroke(); g.restore();
        }
        function co2(x, y, rot, alpha) {
          g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot);
          g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(0, 0, 11.5, 5.6, 0, 0, TAU); g.fill();
          ball(-6, 0, 3.6, '#7a7a7a', '#2f2f2f'); ball(6, 0, 3.6, '#7a7a7a', '#2f2f2f'); ball(0, 0, 4.4, '#555555', '#1c1c1c');
          g.restore();
        }
        function eth(x, y, rot, alpha) {
          g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot);
          ball(-4, 0, 4.4, '#b57ad0', '#5e2b78'); ball(4, -1, 4.4, '#b57ad0', '#5e2b78'); ball(9, 3, 2.6, '#d9b8e8', '#7e4a99');
          g.restore();
        }
        // sugary solution around the cell, with glucose drifting in
        var bg = g.createRadialGradient(cx, cy, 40, cx, cy, 240);
        bg.addColorStop(0, 'rgba(255,214,120,.18)'); bg.addColorStop(1, 'rgba(255,214,120,0)');
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        var nOut = p.sugar === 'none' ? 1 : P.out.length;
        P.out.forEach(function (m, i) {
          if (i >= nOut) return;
          m.a += dt * 0.3; m.x += Math.cos(m.a) * m.v * dt; m.y += Math.sin(m.a * 0.7) * m.v * dt;
          if (m.x < -10) m.x = w + 10; if (m.x > w + 10) m.x = -10; if (m.y < -10) m.y = h + 10; if (m.y > h + 10) m.y = -10;
          var dx = (m.x - cx) / 132, dy = (m.y - cy) / 104; if (dx * dx + dy * dy < 1) return;
          hex(m.x, m.y, 5.5, m.a, 0.8);
        });
        // the bud
        function cellBody(x, y, rx, ry) {
          var cg = g.createRadialGradient(x - rx * 0.3, y - ry * 0.35, 10, x, y, Math.max(rx, ry));
          if (hot) { cg.addColorStop(0, '#f6e3dc'); cg.addColorStop(1, '#d9a596'); }
          else { cg.addColorStop(0, '#fff7dc'); cg.addColorStop(0.7, '#f3dd9c'); cg.addColorStop(1, '#ddb85e'); }
          g.fillStyle = cg; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
          g.strokeStyle = hot ? '#a86f5e' : '#9c7a2c'; g.lineWidth = 5; g.stroke();
          g.strokeStyle = hot ? 'rgba(255,255,255,.5)' : 'rgba(255,250,220,.9)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, rx - 5, ry - 5, 0, 0, TAU); g.stroke();
        }
        cellBody(cx + 108, cy - 86, 34, 30);
        cellBody(cx, cy, 128, 100);
        // organelles
        var ng = g.createRadialGradient(cx - 52, cy + 6, 4, cx - 45, cy + 14, 30);
        ng.addColorStop(0, '#d9c2f0'); ng.addColorStop(1, '#8e6bbf');
        g.fillStyle = ng; g.beginPath(); g.arc(cx - 45, cy + 14, 28, 0, TAU); g.fill();
        g.fillStyle = '#6b4a99'; g.beginPath(); g.arc(cx - 38, cy + 8, 8, 0, TAU); g.fill();
        var vg = g.createRadialGradient(cx + 44, cy - 34, 3, cx + 50, cy - 28, 30);
        vg.addColorStop(0, 'rgba(255,255,255,.95)'); vg.addColorStop(1, 'rgba(150,200,235,.75)');
        g.fillStyle = vg; g.beginPath(); g.ellipse(cx + 50, cy - 28, 30, 24, 0.3, 0, TAU); g.fill();
        // enzymes: folded blobs that work, or tangled strands when denatured
        for (var e = 0; e < 5; e++) {
          var ex = cx + [-80, 10, 70, -10, 60][e], ey = cy + [-40, 60, 40, -62, -70 + 100][e];
          if (hot) {
            g.strokeStyle = '#2f8f6f'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex - 10, ey);
            for (var q = 0; q < 6; q++) g.quadraticCurveTo(ex - 8 + q * 4, ey + (q % 2 ? 7 : -7), ex - 6 + q * 4, ey);
            g.stroke();
          } else {
            var wob = Math.sin(P.clk * 3 + e) * 0.15;
            g.fillStyle = '#34b38a'; g.beginPath(); g.arc(ex, ey, 8, 0.5 + wob, TAU - 0.5 - wob); g.lineTo(ex, ey); g.fill();
            g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(ex - 3, ey - 3, 2.4, 0, TAU); g.fill();
          }
        }
        // reactions: one glucose splits into 2 ethanol + 2 carbon dioxide
        P.acc += dt * rt / 7;
        while (P.acc > 1) { P.acc -= 1; P.fx.push({ x: cx + (r() - 0.5) * 120, y: cy + (r() - 0.5) * 80, life: 1.4, rot: r() * 6 }); }
        P.fx = P.fx.filter(function (f) {
          f.life -= dt; var k = 1 - f.life / 1.4;
          if (k < 0.4) hex(f.x, f.y, 8 + Math.sin(k * 40) * 0.6, f.rot + k * 2, Math.min(1, k * 6));
          else {
            var u = (k - 0.4) / 0.6;
            if (u < 0.25) { g.fillStyle = 'rgba(255,230,120,' + (0.7 * (1 - u * 4)) + ')'; g.beginPath(); g.arc(f.x, f.y, 6 + u * 60, 0, TAU); g.fill(); }
            eth(f.x + 34 * u, f.y + 10 * u, u * 3, 1); eth(f.x + 24 * u, f.y + 30 * u, -u * 2, 1);
            co2(f.x - 26 * u, f.y - 50 * u, u * 4, 1); co2(f.x - 44 * u, f.y - 28 * u, -u * 3, 1);
          }
          if (f.life <= 0) { P.gas.push({ x: f.x - 26, y: f.y - 50, life: 1.3 }); }
          return f.life > 0;
        });
        // carbon dioxide diffuses out of the cell and rises away
        P.gas = P.gas.filter(function (q) { q.life -= dt; q.y -= 60 * dt; q.x -= 14 * dt; co2(q.x, q.y, q.life * 2, Math.min(1, q.life)); return q.life > 0 && q.y > -10; });
        if (P.gas.length > 60) P.gas.splice(0, P.gas.length - 60);
        // labels
        g.font = '700 10.5px system-ui, sans-serif'; g.fillStyle = '#5b4a1e'; g.textAlign = 'center';
        g.fillText('nucleus', cx - 45, cy + 54); g.fillText('vacuole', cx + 50, cy + 8);
        g.fillText(hot ? 'denatured enzymes' : 'enzymes', cx + 10, cy + 82);
        g.fillStyle = ink; g.fillText('budding yeast cell', cx + 108, 32);
        g.textAlign = 'left';
        if (hot) { g.fillStyle = 'rgba(185,28,28,.9)'; g.font = '800 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('TOO HOT: ' + p.T + ' °C', cx, h - 10); g.textAlign = 'left'; }
        return hot ? 'Too hot: the yeast\'s enzymes have denatured, so respiration almost stops.' : 'glucose → ethanol + carbon dioxide (anaerobic respiration), releasing energy for the yeast. The CO₂ makes the bubbles.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
