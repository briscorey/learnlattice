/* Lab: Natural selection in peppered moths.
 * A population of 200 moths lives on tree bark. Each generation, birds eat moths they can see easily.
 * Chance of surviving to breed (illustrative):
 *   pale lichen-covered bark: pale moths 0.70, dark moths 0.40
 *   sooty bark (polluted):    pale moths 0.40, dark moths 0.70
 * Survivors breed; the fraction of dark offspring equals the fraction of dark survivors (dark is inherited).
 * The next generation of 200 is drawn at random from that fraction (binomial), so repeats differ slightly.
 * Time runs in generations (1 to 20).
 */
(function (root) {
  'use strict';
  var N = 200;
  var SURV = { lichen: { pale: 0.7, dark: 0.4 }, soot: { pale: 0.4, dark: 0.7 } };
  // expected fraction of dark moths after one generation of selection
  function nextDark(f, bark) { var s = SURV[bark], d = f * s.dark, l = (1 - f) * s.pale; return d + l > 0 ? d / (d + l) : f; }
  function sample(f, r) { var k = 0; for (var i = 0; i < N; i++) if (r() < f) k++; return k / N; }
  var MODEL = { nextDark: nextDark, SURV: SURV, N: N };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('natural-selection', {
    title: 'Natural selection in peppered moths',
    mode: 'timed', maxTime: 20, autoRecordEvery: 1,
    controls: [
      { id: 'bark', label: 'Tree bark', type: 'select', value: 'soot', options: [{ v: 'lichen', label: 'Pale, covered in lichen (clean air)' }, { v: 'soot', label: 'Dark, covered in soot (polluted air)' }] },
      { id: 'start', label: 'Dark moths at the start', type: 'select', value: '5', options: [{ v: '5', label: '5%' }, { v: '50', label: '50%' }, { v: '95', label: '95%' }] }
    ],
    init: function (p, r) { return { t: 0, gen: 0, f: +p.start / 100, r: r, hist: [] }; },
    step: function (s, dt, p) {
      var t = s.t + dt, gen = s.gen, f = s.f;
      while (gen < Math.floor(t + 1e-9) && gen < 20) { f = sample(nextDark(f, p.bark), s.r); gen++; }
      return { t: t, gen: gen, f: f, r: s.r };
    },
    readings: function (s, p) {
      var dark = Math.round(s.f * N);
      return { bark: p.bark === 'soot' ? 'sooty' : 'lichen', start: +p.start, gen: s.gen, dark: dark, pale: N - dark, pc: Math.round(s.f * 1000) / 10 };
    },
    readoutText: function (r) { return 'Generation ' + r.gen + '  ·  ' + r.dark + ' dark, ' + r.pale + ' pale  ·  ' + r.pc + '% dark'; },
    columns: [{ key: 'bark', label: 'Bark' }, { key: 'gen', label: 'Generation', dp: 0 }, { key: 'dark', label: 'Dark moths', dp: 0 }, { key: 'pale', label: 'Pale moths', dp: 0 }, { key: 'pc', label: 'Dark moths (%)', dp: 1 }],
    tiles: ['gen', 'dark', 'pale', 'pc'],
    graph: { x: 'gen', y: 'pc', xLabel: 'Generation', yLabel: 'Dark moths in the population (%)', groupBySeries: true, xMax: function () { return 20; }, yMax: function () { return 100; },
      series: function (p) { return (p.bark === 'soot' ? 'sooty bark' : 'lichen bark') + ', ' + p.start + '% start'; } },
    notes: 'Illustrative model of a real story: in industrial Britain, soot darkened tree bark and dark moths became common; after clean-air laws, pale moths returned. The moths do not change colour: birds eat more of the moths that stand out, so the better-camouflaged colour is passed on more often.',

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, soot = p.bark === 'soot', r = window.LLLab.rng(5 + s.gen), clk = (ctx && ctx.clock) || 0, dark = document.documentElement.classList.contains('dark');
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); }
      var sky = soot ? (dark ? [[0, '#1d1a1f'], [1, '#3d352f']] : [[0, '#b6aa98'], [1, '#e2d7c4']]) : (dark ? [[0, '#0e1b36'], [1, '#2a4a5e']] : [[0, '#9fd8f5'], [1, '#e8f7ee']]);
      grad('linearGradient', 'ns-sky', sky, { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'ns-bark', soot ? [[0, '#151312'], [0.3, '#3a3532'], [0.55, '#45403b'], [1, '#121110']] : [[0, '#8f8a78'], [0.3, '#d8d3c1'], [0.55, '#e4e0d0'], [1, '#8a8574']]);
      grad('linearGradient', 'ns-floor', soot ? [[0, '#3b352c'], [1, '#221e19']] : (dark ? [[0, '#2c4a2a'], [1, '#1b2f1a']] : [[0, '#7fb35a'], [1, '#56883c']]), { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('radialGradient', 'ns-smoke', [[0, '#3a3633', 0.75], [1, '#3a3633', 0]]);

      // woodland backdrop
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#ns-sky)' }, g);
      if (soot) {
        // factory chimneys and drifting smoke
        [[40, 120, 18], [92, 150, 14], [600, 110, 20]].forEach(function (c, i) {
          S('rect', { x: c[0] - c[2] / 2, y: c[1], width: c[2], height: 260 - c[1], fill: dark ? '#141214' : '#5b4f45' }, g);
          S('rect', { x: c[0] - c[2] / 2 - 2, y: c[1], width: c[2] + 4, height: 6, fill: dark ? '#262224' : '#463c34' }, g);
          for (var k = 0; k < 6; k++) { var q = (clk * 0.12 + k / 6 + i * 0.3) % 1; S('circle', { cx: c[0] + q * 60 + Math.sin(q * 6 + k) * 6, cy: c[1] - 6 - q * 110, r: 8 + q * 26, fill: 'url(#ns-smoke)', 'fill-opacity': 1 - q }, g); }
        });
        S('rect', { x: 0, y: 236, width: 150, height: 40, fill: dark ? '#1a1719' : '#6d6056' }, g);
      } else if (!dark) { S('circle', { cx: 580, cy: 46, r: 22, fill: '#ffe27a' }, g); S('circle', { cx: 580, cy: 46, r: 34, fill: '#ffe27a', 'fill-opacity': 0.3 }, g); }
      else { S('circle', { cx: 580, cy: 46, r: 14, fill: '#f4f1d0' }, g); }
      var far = soot ? (dark ? '#2a2522' : '#8c8173') : (dark ? '#1f3a3a' : '#a7cfa3');
      [[30, 250, 50], [110, 260, 40], [520, 255, 46], [600, 262, 38]].forEach(function (t) {
        S('rect', { x: t[0] - 5, y: t[1] - 10, width: 10, height: 90, fill: far }, g);
        S('ellipse', { cx: t[0], cy: t[1] - 40, rx: t[2] * 0.75, ry: t[2], fill: far, 'fill-opacity': 0.9 }, g);
      });
      S('rect', { x: 0, y: 330, width: 640, height: 70, fill: 'url(#ns-floor)' }, g);
      // tree trunk: rounded bark with fissures and lichen or soot
      S('path', { d: 'M150 352Q140 300 158 200Q166 80 150 0H490Q474 80 482 200Q500 300 490 352Q520 360 540 366H100Q120 360 150 352z', fill: 'url(#ns-bark)', filter: 'url(#ll-shadow)' }, g);
      for (var f = 0; f < 14; f++) {
        var fx = 172 + f * 22 + r() * 8, d = 'M' + fx + ' ' + (r() * 40), y = 0;
        while (y < 350) { y += 18 + r() * 20; d += 'L' + (fx + (r() - 0.5) * 8) + ' ' + Math.min(352, y); }
        S('path', { d: d, stroke: soot ? '#0b0a09' : '#8b8574', 'stroke-width': 1 + r() * 2.5, fill: 'none', 'stroke-opacity': soot ? 0.4 : 0.5, 'stroke-linejoin': 'round' }, g);
      }
      for (var k2 = 0; k2 < 40; k2++) {
        var x = 160 + r() * 320, yy = 30 + r() * 310, rx = 8 + r() * 22, ry = 3 + r() * 6, c2 = soot ? (r() < 0.5 ? '#1c1a19' : '#3b3735') : (r() < 0.5 ? '#b8c4a2' : '#e4e1d3');
        if (soot) S('ellipse', { cx: x, cy: yy, rx: rx, ry: ry, fill: c2, 'fill-opacity': 0.45 }, g);
        else S('path', { d: 'M' + (x - rx) + ' ' + yy + 'q' + rx * 0.3 + ' ' + (-ry * 1.6) + ' ' + rx * 0.7 + ' ' + (-ry * 0.6) + 'q' + rx * 0.4 + ' ' + (-ry * 1.4) + ' ' + rx * 0.8 + ' ' + (-ry * 0.2) + 'q' + rx * 0.6 + ' ' + (ry * 0.4) + ' ' + rx * 0.5 + ' ' + ry * 1.2 + 'q-' + rx + ' ' + ry * 1.2 + ' -' + rx * 2 + ' ' + (-ry * 0.4) + 'z', fill: c2, 'fill-opacity': 0.85 }, g);
      }
      // 30 moths shown, in proportion
      var nd = Math.round(s.f * 30);
      for (var i = 0; i < 30; i++) {
        var mx = 175 + r() * 290, my = 45 + r() * 280, dk = i < nd, c = dk ? '#262321' : '#e9e6dc', a = r() * 40 - 20;
        var gp = S('g', { transform: 'translate(' + mx + ' ' + my + ') rotate(' + a + ')' }, g);
        S('path', { d: 'M0 -2C-6 -10 -20 -10 -19 -2C-18 4 -8 6 0 3C8 6 18 4 19 -2C20 -10 6 -10 0 -2z', fill: c, stroke: dk ? '#0d0c0b' : '#9a968a', 'stroke-width': 0.8 }, gp);
        S('path', { d: 'M0 2C-4 4 -12 8 -10 12C-6 13 -2 9 0 5C2 9 6 13 10 12C12 8 4 4 0 2z', fill: dk ? '#1a1817' : '#d9d5c8', stroke: dk ? '#0d0c0b' : '#9a968a', 'stroke-width': 0.6 }, gp);
        if (!dk) for (var dd = 0; dd < 6; dd++) S('circle', { cx: (dd % 2 ? 1 : -1) * (5 + dd * 2), cy: -4 + (dd % 3) * 2.5, r: 0.9, fill: '#4a4740' }, gp);
        else S('path', { d: 'M-15 -5q6 -3 12 1M15 -5q-6 -3 -12 1', stroke: '#4a4542', 'stroke-width': 0.8, fill: 'none' }, gp);
        S('rect', { x: -1.3, y: -7, width: 2.6, height: 15, rx: 1.3, fill: dk ? '#0d0c0b' : '#7d7a70' }, gp);
        S('path', { d: 'M-0.5 -7q-3 -5 -6 -6M0.5 -7q3 -5 6 -6', stroke: dk ? '#0d0c0b' : '#7d7a70', 'stroke-width': 0.7, fill: 'none' }, gp);
      }
      // bird on the hunt (flaps its wings)
      var bx = 560 + Math.sin(clk * 0.7) * 30, by = 90 + Math.sin(s.t * 3 + clk * 1.3) * 10, fl = Math.sin(clk * 9) * 12;
      S('ellipse', { cx: bx, cy: by + 2, rx: 16, ry: 7, fill: '#475569' }, g);
      S('circle', { cx: bx + 14, cy: by - 2, r: 6, fill: '#475569' }, g);
      S('path', { d: 'M' + (bx + 19) + ' ' + (by - 3) + 'l7 2l-7 2z', fill: '#f59e0b' }, g);
      S('circle', { cx: bx + 16, cy: by - 3, r: 1.3, fill: '#fff' }, g);
      S('path', { d: 'M' + (bx - 14) + ' ' + (by + 2) + 'l-10 -4l2 8z', fill: '#334155' }, g);
      S('path', { d: 'M' + (bx - 6) + ' ' + by + 'q8 ' + (-14 - fl) + ' 22 ' + (-18 - fl) + 'q-6 14 -10 18z', fill: '#334155' }, g);
      A.pill(g, 560, 130, 'birds hunt by sight', '#475569');
      A.meter(g, { x: 510, y: 200, w: 120, h: 70, text: (Math.round(s.f * 1000) / 10) + '%', label: 'dark moths', size: 20 });
      A.meter(g, { x: 510, y: 284, w: 120, h: 70, text: 'Gen ' + s.gen, label: 'generation', size: 20, col: '#3b2f4a' });
      A.tag(g, 320, 340, 70, 380, soot ? 'sooty bark' : 'lichen-covered bark', soot ? '#334155' : '#15803D');
    },

    particles: {
      title: 'Who survives to breed?',
      legend: [{ color: '#262321', label: 'Dark moth' }, { color: '#cfcab8', label: 'Pale moth' }, { color: '#B91C1C', label: 'Eaten by a bird' }],
      init: function () { return { t: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var sv = SURV[p.bark], soot = p.bark === 'soot', rows = [['dark', '#262321'], ['pale', '#e9e6dc']], TAU = 6.283;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#134E4A';
        P.t += dt;
        function moth(x, y, dk, alpha) {
          g.save(); g.globalAlpha = alpha; g.translate(x, y);
          g.fillStyle = dk ? '#262321' : '#e9e6dc'; g.strokeStyle = dk ? '#000' : '#8a8578'; g.lineWidth = 0.8;
          g.beginPath(); g.moveTo(0, -2); g.bezierCurveTo(-6, -11, -21, -11, -20, -2); g.bezierCurveTo(-19, 5, -8, 6, 0, 3); g.bezierCurveTo(8, 6, 19, 5, 20, -2); g.bezierCurveTo(21, -11, 6, -11, 0, -2); g.fill(); g.stroke();
          g.fillStyle = dk ? '#1a1817' : '#d9d5c8'; g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-4, 4, -13, 9, -11, 13); g.bezierCurveTo(-6, 14, -2, 9, 0, 5); g.bezierCurveTo(2, 9, 6, 14, 11, 13); g.bezierCurveTo(13, 9, 4, 4, 0, 2); g.fill(); g.stroke();
          if (!dk) { g.fillStyle = '#4a4740'; for (var d = 0; d < 8; d++) { g.beginPath(); g.arc((d % 2 ? 1 : -1) * (4 + (d >> 1) * 3.5), -4 + (d % 3) * 2.5, 0.9, 0, TAU); g.fill(); } }
          g.fillStyle = dk ? '#000' : '#7d7a70'; g.fillRect(-1.3, -7, 2.6, 15);
          g.restore();
        }
        g.font = '700 12.5px system-ui, sans-serif';
        rows.forEach(function (row, j) {
          var y = 74 + j * 132, kept = Math.round(sv[row[0]] * 10), dk = row[0] === 'dark';
          // a strip of the current bark so you can see which moths are camouflaged
          var bg = g.createLinearGradient(0, y - 26, 0, y + 46);
          if (soot) { bg.addColorStop(0, '#3a3532'); bg.addColorStop(1, '#1c1a19'); } else { bg.addColorStop(0, '#e4e0d0'); bg.addColorStop(1, '#bdb8a5'); }
          g.fillStyle = bg; g.beginPath(); g.moveTo(16, y - 26); g.arcTo(w - 16, y - 26, w - 16, y + 46, 10); g.arcTo(w - 16, y + 46, 16, y + 46, 10); g.arcTo(16, y + 46, 16, y - 26, 10); g.arcTo(16, y - 26, w - 16, y - 26, 10); g.fill();
          var rr = LLLab.rng(3 + j);
          for (var k = 0; k < 10; k++) { g.fillStyle = soot ? 'rgba(0,0,0,.35)' : 'rgba(160,180,140,.5)'; g.beginPath(); g.ellipse(24 + rr() * (w - 48), y - 18 + rr() * 58, 8 + rr() * 14, 2 + rr() * 4, 0, 0, TAU); g.fill(); }
          g.fillStyle = ink; g.textAlign = 'left'; g.fillText(dk ? 'Dark moths' : 'Pale moths', 18, y - 34);
          g.textAlign = 'right'; g.fillText(kept + ' in 10 survive', w - 18, y - 34);
          for (var i = 0; i < 10; i++) {
            var x = 36 + i * ((w - 72) / 9), my = y + 10 + (i % 2 ? 8 : -6), eaten = i >= kept;
            moth(x, my, dk, eaten ? 0.35 : 1);
            if (eaten) {
              var pulse = 0.75 + 0.25 * Math.sin(P.t * 4 + i);
              g.strokeStyle = 'rgba(185,28,28,' + pulse + ')'; g.lineWidth = 3.2; g.lineCap = 'round';
              g.beginPath(); g.moveTo(x - 10, my - 10); g.lineTo(x + 10, my + 10); g.moveTo(x + 10, my - 10); g.lineTo(x - 10, my + 10); g.stroke();
            }
          }
        });
        // a bird sweeps along the bark
        var bxp = ((P.t * 60) % (w + 120)) - 60, byp = 138 + Math.sin(P.t * 2) * 5, fl = Math.sin(P.t * 12) * 7;
        g.fillStyle = '#475569'; g.beginPath(); g.ellipse(bxp, byp, 13, 5.5, 0, 0, TAU); g.fill();
        g.beginPath(); g.arc(bxp + 12, byp - 2, 5, 0, TAU); g.fill();
        g.fillStyle = '#f59e0b'; g.beginPath(); g.moveTo(bxp + 16, byp - 3); g.lineTo(bxp + 22, byp - 1); g.lineTo(bxp + 16, byp + 1); g.fill();
        g.fillStyle = '#334155'; g.beginPath(); g.moveTo(bxp - 4, byp); g.quadraticCurveTo(bxp + 4, byp - 12 - fl, bxp + 14, byp - 14 - fl); g.lineTo(bxp + 6, byp); g.fill();
        g.textAlign = 'left';
        return p.bark === 'soot' ? 'On sooty bark the pale moths stand out, so more of them are eaten. Dark moths survive to breed and pass on their colour.' : 'On pale lichen the dark moths stand out, so more of them are eaten. Pale moths survive to breed and pass on their colour.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
