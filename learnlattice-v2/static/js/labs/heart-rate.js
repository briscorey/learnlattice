/* Lab: Exercise and heart rate.
 * A student rests, exercises for 3 minutes, then recovers for 5 minutes. Pulse is counted for 15 seconds and
 * multiplied by 4, so readings come in steps of 4 beats per minute.
 * Illustrative model: resting rate 72 bpm (average fitness) or 58 bpm (trained athlete).
 * Exercise raises the target by walking +30, jogging +65, sprinting +105 bpm (athlete: x 0.85).
 * During exercise the rate approaches the target with a time constant of 30 s; in recovery it returns
 * towards resting with a time constant of 60 s (athlete 35 s). A 15 s count can be off by one beat (+/-4 bpm).
 */
(function (root) {
  'use strict';
  var REST = { average: 72, athlete: 58 }, RISE = { walk: 30, jog: 65, sprint: 105 }, EX = 180;
  function rate(act, fit, t) {
    var r0 = REST[fit], top = r0 + RISE[act] * (fit === 'athlete' ? 0.85 : 1), tauR = fit === 'athlete' ? 35 : 60;
    if (t <= EX) return r0 + (top - r0) * (1 - Math.exp(-t / 30));
    var atEnd = r0 + (top - r0) * (1 - Math.exp(-EX / 30));
    return r0 + (atEnd - r0) * Math.exp(-(t - EX) / tauR);
  }
  var MODEL = { rate: rate, REST: REST, EX: EX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var NAMES = { walk: 'Walking', jog: 'Jogging', sprint: 'Sprinting' };

  root.LLLab.register('heart-rate', {
    title: 'Exercise and heart rate',
    mode: 'timed', maxTime: 480, autoRecordEvery: 30,
    controls: [
      { id: 'act', label: 'Exercise for 3 minutes', type: 'select', value: 'jog', options: [{ v: 'walk', label: 'Walking' }, { v: 'jog', label: 'Jogging' }, { v: 'sprint', label: 'Sprinting (shuttle runs)' }] },
      { id: 'fit', label: 'Student', type: 'select', value: 'average', options: [{ v: 'average', label: 'Average fitness' }, { v: 'athlete', label: 'Trained athlete' }] }
    ],
    init: function (p, r) { return { t: 0, r: r, errs: {} }; },
    step: function (s, dt) { return { t: s.t + dt, r: s.r, errs: s.errs }; },
    readings: function (s, p) {
      var slot = Math.round(s.t / 30), e = s.errs[slot];
      if (e == null) { e = Math.round(s.r() * 2 - 1); s.errs[slot] = e; }
      var beats = Math.round(rate(p.act, p.fit, s.t) / 4) + e;
      return { act: NAMES[p.act], fit: p.fit, time: Math.round(s.t), min: Math.round(s.t / 6) / 10, phase: s.t < EX ? 'exercise' : 'recovery', beats: beats, bpm: beats * 4 };
    },
    readoutText: function (r) { return r.min.toFixed(1) + ' min  ·  ' + (r.phase === 'exercise' ? NAMES_SHORT(r.act) : 'recovering') + '  ·  ' + r.beats + ' beats in 15 s = ' + r.bpm + ' bpm'; },
    columns: [{ key: 'act', label: 'Exercise' }, { key: 'min', label: 'Time (min)', dp: 1 }, { key: 'phase', label: 'Phase' }, { key: 'beats', label: 'Beats in 15 s', dp: 0 }, { key: 'bpm', label: 'Heart rate (bpm)', dp: 0 }],
    tiles: ['min', 'beats', 'bpm'],
    graph: { x: 'min', y: 'bpm', xLabel: 'Time (minutes)', yLabel: 'Heart rate (beats per minute)', groupBySeries: true, yMin: 40, xMax: function () { return 8; }, yMax: function () { return 200; },
      series: function (p) { return NAMES[p.act] + (p.fit === 'athlete' ? ' (athlete)' : ''); } },
    notes: 'Illustrative model. Exercising muscles need more oxygen and glucose for respiration, so the heart beats faster to deliver more blood. After exercise the rate falls back towards resting; fitter people have a lower resting rate and recover faster. The pulse is counted for 15 s and multiplied by 4. Do not do strenuous exercise if you are unwell.',

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, ex = s.t > 0 && s.t < EX, bpm = rate(p.act, p.fit, s.t), sp = { walk: 3, jog: 6, sprint: 10 }[p.act];
      var clk = (ctx && ctx.clock) || 0, dark = document.documentElement.classList.contains('dark'), anim = clk || s.t;
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); }
      grad('linearGradient', 'hr-sky', dark ? [[0, '#0d1834'], [1, '#3b3f6e']] : [[0, '#8ccdf7'], [1, '#e9f6ff']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'hr-grass', dark ? [[0, '#24502f'], [1, '#163520']] : [[0, '#7fcf6a'], [1, '#4fa548']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'hr-track', [[0, '#e0663a'], [1, '#b8431f']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('linearGradient', 'hr-screen', [[0, '#0b2a1d'], [1, '#04140d']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('radialGradient', 'hr-heart', [[0, '#ffb3b3'], [0.45, '#ef4444'], [1, '#991b1b']], { cx: 0.38, cy: 0.35, r: 0.75 });
      grad('radialGradient', 'hr-glow', [[0, '#ff4d4d', 0.55], [1, '#ff4d4d', 0]]);
      grad('linearGradient', 'hr-shirt', [[0, '#3b82f6'], [1, '#1d4ed8']], { x1: 0, y1: 0, x2: 1, y2: 1 });

      // sports field: sky, sun or moon, hills, trees, fence, grass and a running track
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#hr-sky)' }, g);
      if (dark) { var st = LLLab.rng(4); for (var k = 0; k < 26; k++) S('circle', { cx: st() * 420, cy: st() * 150, r: 0.6 + st(), fill: '#fff', 'fill-opacity': 0.4 + 0.4 * Math.sin(clk * 2 + k) * Math.sin(clk * 2 + k) }, g); S('circle', { cx: 360, cy: 52, r: 14, fill: '#f4f1d0' }, g); }
      else { S('circle', { cx: 360, cy: 52, r: 30, fill: '#fff3b0', 'fill-opacity': 0.5 }, g); S('circle', { cx: 360, cy: 52, r: 20, fill: '#ffd84d' }, g); }
      for (var c = 0; c < 2; c++) { var cxl = ((clk * (6 + c * 3) + c * 230) % 560) - 80, cyl = 40 + c * 34; S('path', { d: 'M' + cxl + ' ' + cyl + 'a12 12 0 0 1 22 -6a15 15 0 0 1 28 4a10 10 0 0 1 2 16h-48a9 9 0 0 1 -4 -14z', fill: '#fff', 'fill-opacity': dark ? 0.12 : 0.85 }, g); }
      S('path', { d: 'M0 230Q90 170 190 214T420 200T640 196V300H0z', fill: dark ? '#22324e' : '#a9d6a0' }, g);
      [[40, 212, 26], [86, 200, 32], [300, 206, 24], [340, 198, 30], [392, 210, 22], [626, 204, 28]].forEach(function (t, i) {
        var sw = Math.sin(clk * 1.2 + i) * 1.5;
        S('rect', { x: t[0] - 3, y: t[1], width: 6, height: 40, fill: dark ? '#3b2f25' : '#7a5230' }, g);
        S('circle', { cx: t[0] + sw, cy: t[1] - t[2] * 0.3, r: t[2] * 0.7, fill: dark ? '#1f4a33' : '#3f9a4a' }, g);
        S('circle', { cx: t[0] - t[2] * 0.25 + sw, cy: t[1] - t[2] * 0.5, r: t[2] * 0.4, fill: dark ? '#2b5e42' : '#5cbc5f' }, g);
      });
      S('rect', { x: 0, y: 252, width: 640, height: 148, fill: 'url(#hr-grass)' }, g);
      for (var f = 0; f < 640; f += 24) S('rect', { x: f, y: 236, width: 3, height: 20, fill: dark ? '#cbd5e1' : '#ffffff', 'fill-opacity': 0.6 }, g);
      S('path', { d: 'M0 242H640M0 250H640', stroke: dark ? '#cbd5e1' : '#ffffff', 'stroke-opacity': 0.6, 'stroke-width': 2 }, g);
      S('path', { d: 'M0 292H640V352H0z', fill: 'url(#hr-track)' }, g);
      for (var ln = 0; ln < 3; ln++) S('line', { x1: 0, x2: 640, y1: 292 + ln * 30, y2: 292 + ln * 30, stroke: '#fff', 'stroke-width': ln === 1 ? 1.5 : 2.5, 'stroke-opacity': 0.85 }, g);
      S('rect', { x: 0, y: 352, width: 640, height: 48, fill: 'url(#hr-grass)' }, g);

      // the student
      var col = '#1F2A2E', skin = '#f2c9a0', hair = '#3b2a1e';
      function limb(x1, y1, kx, ky, x2, y2, w, colr) { S('path', { d: 'M' + x1 + ' ' + y1 + 'L' + kx + ' ' + ky + 'L' + x2 + ' ' + y2, stroke: colr, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, g); }
      function person(bx, by, ph, run, lean, sweat) {
        var sL = Math.sin(ph), cL = Math.cos(ph), hip = by - 44, sh = by - 80 + Math.abs(sL) * (run ? -2 : 0), hx = bx + lean;
        S('ellipse', { cx: bx, cy: by + 2, rx: 20, ry: 4, fill: '#000', 'fill-opacity': 0.2 }, g);
        // far leg and arm (darker)
        limb(bx, hip, bx - sL * 12 * run + 3, hip + 22, bx - sL * 18 * run - (run ? 2 : 4), by - Math.max(0, -cL) * 8 * run, 7, '#1f2937');
        limb(hx, sh + 6, hx - cL * 12 * run - 2, sh + 22, hx - cL * 4 * run + 8 * run, sh + 32 - 8 * run, 5.5, '#d6a77c');
        S('path', { d: 'M' + (hx - 9) + ' ' + (sh - 2) + 'L' + (hx + 9) + ' ' + (sh - 2) + 'L' + (bx + 8) + ' ' + hip + 'L' + (bx - 8) + ' ' + hip + 'z', fill: 'url(#hr-shirt)', 'stroke-linejoin': 'round', stroke: '#1d4ed8', 'stroke-width': 4 }, g);
        S('text', { x: bx + lean / 2, y: sh + 22, 'text-anchor': 'middle', style: 'fill:#fff;font-size:9px;font-weight:800' }, g).textContent = '7';
        S('rect', { x: bx - 9, y: hip - 2, width: 18, height: 12, rx: 3, fill: '#111827' }, g);
        // near leg and arm
        limb(bx, hip + 4, bx + sL * 12 * run + 3, hip + 22, bx + sL * 18 * run + (run ? 2 : 4), by - Math.max(0, cL) * 8 * run, 7.5, skin);
        S('ellipse', { cx: bx + sL * 18 * run + (run ? 6 : 7), cy: by - Math.max(0, cL) * 8 * run, rx: 7, ry: 3.5, fill: '#ef4444' }, g);
        S('ellipse', { cx: bx - sL * 18 * run + (run ? 2 : -1), cy: by - Math.max(0, -cL) * 8 * run, rx: 7, ry: 3.5, fill: '#b91c1c' }, g);
        limb(hx, sh + 6, hx + cL * 12 * run + 2, sh + 22, hx + cL * 4 * run + 8 * run, sh + 32 - 8 * run, 6, skin);
        S('circle', { cx: hx + 2, cy: sh - 14, r: 11, fill: skin }, g);
        S('path', { d: 'M' + (hx - 10) + ' ' + (sh - 15) + 'a11 11 0 0 1 22 -2q-8 -4 -14 0z', fill: hair }, g);
        S('circle', { cx: hx + 7, cy: sh - 15, r: 1.4, fill: col }, g);
        if (sweat) for (var d = 0; d < 3; d++) { var dp = (anim * 1.6 + d / 3) % 1; S('path', { d: 'M' + (hx - 8 - d * 4 - dp * 6) + ' ' + (sh - 20 + dp * 18) + 'q-2 3 0 4q2 -1 0 -4z', fill: '#7cc4f2', 'fill-opacity': 1 - dp }, g); }
      }
      var rest = REST[p.fit], effort = Math.max(0, Math.min(1, (bpm - rest) / 100));
      if (ex) {
        var ph = anim * sp * 1.1, bx = 60 + ((anim * sp * 6) % 300), by = 316 + Math.abs(Math.sin(ph)) * -3;
        if (sp >= 6) for (var m = 0; m < 3; m++) S('line', { x1: bx - 30 - m * 6, x2: bx - 46 - m * 6 - sp, y1: 250 + m * 16, y2: 250 + m * 16, stroke: dark ? '#e2e8f0' : '#ffffff', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
        person(bx, by, ph, 1, sp / 2, bpm > 140);
      } else if (s.t === 0) {
        person(200, 316, 0, 0, Math.sin(clk * 1.4) * 0.6, false);
      } else {
        // recovering: sit on a bench, breathing hard at first
        S('rect', { x: 150, y: 278, width: 110, height: 8, rx: 3, fill: '#8a5a2e' }, g);
        S('rect', { x: 150, y: 256, width: 110, height: 7, rx: 3, fill: '#a0703f' }, g);
        S('path', { d: 'M160 286v28M250 286v28', stroke: '#4c5562', 'stroke-width': 5 }, g);
        var br = Math.sin(clk * (2 + effort * 6)) * (0.5 + effort * 3);
        S('ellipse', { cx: 205, cy: 318, rx: 34, ry: 4, fill: '#000', 'fill-opacity': 0.2 }, g);
        limb(200, 276, 222, 278, 224, 314, 7.5, skin); limb(206, 276, 230, 280, 232, 314, 7.5, '#e7b88f');
        S('ellipse', { cx: 228, cy: 314, rx: 7, ry: 3.5, fill: '#ef4444' }, g); S('ellipse', { cx: 236, cy: 314, rx: 7, ry: 3.5, fill: '#b91c1c' }, g);
        S('rect', { x: 192, y: 268, width: 24, height: 12, rx: 3, fill: '#111827' }, g);
        S('path', { d: 'M193 ' + (238 - br) + 'h20l3 32h-26z', fill: 'url(#hr-shirt)', stroke: '#1d4ed8', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
        limb(210, 242 - br, 222, 256, 226, 268, 6, skin);
        S('circle', { cx: 205, cy: 224 - br, r: 11, fill: skin }, g);
        S('path', { d: 'M194 ' + (223 - br) + 'a11 11 0 0 1 22 -2q-8 -4 -14 0z', fill: hair }, g);
        if (effort > 0.25) for (var bb = 0; bb < 2; bb++) { var q = (clk * 0.8 + bb / 2) % 1; S('circle', { cx: 222 + q * 18, cy: 226 - br - q * 8, r: 2 + q * 4, fill: '#fff', 'fill-opacity': 0.5 * (1 - q) }, g); }
      }
      A.pill(g, 210, 120, s.t === 0 ? 'resting' : ex ? NAMES[p.act].toLowerCase() + '…' : 'recovering: sit down', ex ? '#C2410C' : '#15803D');

      // heart-rate monitor: beating heart and a real-time ECG trace
      var beatT = clk ? clk : s.t, beat = (beatT * bpm / 60) % 1, pulse = 1 + 0.18 * Math.exp(-beat * 8);
      S('rect', { x: 430, y: 60, width: 190, height: 220, rx: 18, fill: '#111827', stroke: '#334155', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 440, y: 70, width: 170, height: 200, rx: 10, fill: 'url(#hr-screen)' }, g);
      for (var gx = 450; gx < 610; gx += 16) S('line', { x1: gx, x2: gx, y1: 72, y2: 268, stroke: '#22c55e', 'stroke-opacity': 0.09 }, g);
      for (var gy = 80; gy < 270; gy += 16) S('line', { x1: 442, x2: 608, y1: gy, y2: gy, stroke: '#22c55e', 'stroke-opacity': 0.09 }, g);
      S('circle', { cx: 525, cy: 140, r: 46 * pulse, fill: 'url(#hr-glow)' }, g);
      S('path', { d: 'M525 130c-14 -26 -52 -10 -36 18l36 34l36 -34c16 -28 -22 -44 -36 -18z', fill: 'url(#hr-heart)', transform: 'translate(525 145) scale(' + pulse + ') translate(-525 -145)' }, g);
      S('path', { d: 'M500 128q4 -10 14 -10', stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', transform: 'translate(525 145) scale(' + pulse + ') translate(-525 -145)' }, g);
      function ecg(q) {
        if (q < 0.08) return 0; if (q < 0.18) return -6 * Math.sin((q - 0.08) / 0.1 * Math.PI);
        if (q < 0.26) return 0; if (q < 0.29) return 5; if (q < 0.33) return -34; if (q < 0.37) return 10; if (q < 0.5) return 0;
        if (q < 0.68) return -9 * Math.sin((q - 0.5) / 0.18 * Math.PI); return 0;
      }
      var win = 3, d0 = 'M446 222', head = 0;
      for (var xx = 0; xx <= 158; xx += 2) { var tq = beatT - win + xx / 158 * win, q2 = ((tq * bpm / 60) % 1 + 1) % 1; head = 222 + ecg(q2); d0 += 'L' + (446 + xx) + ' ' + head; }
      S('path', { d: d0, stroke: '#4ade80', 'stroke-width': 2, fill: 'none', 'stroke-linejoin': 'round', filter: 'url(#ll-glow)' }, g);
      S('circle', { cx: 604, cy: head, r: 3, fill: '#bbf7d0' }, g);
      S('text', { x: 525, y: 262, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:20px' }, g).textContent = Math.round(bpm) + ' bpm';
      S('text', { x: 450, y: 86, style: 'fill:#4ade80;font-size:9px;font-weight:700;letter-spacing:1px' }, g).textContent = 'HEART RATE';
      A.stopwatch(g, 525, 358, s.t);
    },

    particles: {
      title: 'Blood flow to the muscles',
      legend: [{ color: '#dc2626', label: 'Oxygen-rich blood' }, { color: '#2563eb', label: 'Blood returning to the heart' }],
      init: function () { return { t: 0, beat: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var bpm = rate(p.act, p.fit, s.t), speed = bpm / 60; P.t += dt * speed; P.beat += dt * speed;
        var cx = w / 2, cy = h / 2, rx = w / 2 - 40, ry = h / 2 - 40, TAU = 6.283;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#134E4A';
        // vessel walls then blood: artery on top (oxygen-rich), vein below
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(244,170,170,.55)'; g.lineWidth = 30; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU); g.stroke();
        g.strokeStyle = 'rgba(160,180,240,.55)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.stroke();
        g.strokeStyle = 'rgba(255,225,225,.9)'; g.lineWidth = 20; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU); g.stroke();
        g.strokeStyle = 'rgba(220,230,255,.9)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.stroke();
        // flow arrows
        g.fillStyle = 'rgba(220,38,38,.6)'; g.beginPath(); g.moveTo(cx + 8, cy - ry - 5); g.lineTo(cx + 20, cy - ry); g.lineTo(cx + 8, cy - ry + 5); g.fill();
        g.fillStyle = 'rgba(37,99,235,.6)'; g.beginPath(); g.moveTo(cx - 8, cy + ry - 5); g.lineTo(cx - 20, cy + ry); g.lineTo(cx - 8, cy + ry + 5); g.fill();
        // muscle: striated fibres fed by capillaries
        var mx = cx + rx, my = cy;
        g.save(); g.translate(mx, my);
        var mg = g.createLinearGradient(0, -48, 0, 48); mg.addColorStop(0, '#d9605a'); mg.addColorStop(1, '#8f2a2a');
        g.fillStyle = mg; g.beginPath(); g.ellipse(0, 0, 30, 52, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,220,210,.45)'; g.lineWidth = 1;
        for (var i = -40; i <= 40; i += 6) { var hw = Math.sqrt(Math.max(0, 1 - i * i / 2704)) * 28; g.beginPath(); g.moveTo(-hw, i); g.lineTo(hw, i); g.stroke(); }
        for (var v = -2; v <= 2; v++) { g.strokeStyle = 'rgba(120,20,30,.45)'; g.beginPath(); g.moveTo(v * 9, -46 + Math.abs(v) * 4); g.lineTo(v * 9, 46 - Math.abs(v) * 4); g.stroke(); }
        g.restore();
        // oxygen and glucose diffusing into the muscle
        for (var o = 0; o < 8; o++) {
          var q = (P.t * 0.5 + o / 8) % 1, oy = my - 40 + o * 11, ox = mx - 26 + q * 20;
          g.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - q)) + ')'; g.beginPath(); g.arc(ox, oy, 2.2, 0, TAU); g.fill();
        }
        // heart: beats at the model's rate
        var bt = P.beat % 1, sc = 1 + 0.16 * Math.exp(-bt * 7), hx = cx - rx, hy = cy;
        g.save(); g.translate(hx, hy); g.scale(sc, sc);
        var hg = g.createRadialGradient(-8, -10, 2, 0, 0, 34); hg.addColorStop(0, '#ff9b9b'); hg.addColorStop(0.5, '#e11d48'); hg.addColorStop(1, '#7f1d1d');
        g.fillStyle = hg; g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(-8, -32, -40, -24, -32, 2); g.lineTo(0, 30); g.lineTo(32, 2); g.bezierCurveTo(40, -24, 8, -32, 0, -12); g.fill();
        g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-16, -12, 6, 3, -0.6, 0, TAU); g.fill();
        g.restore();
        // red blood cells: biconcave discs
        for (var k = 0; k < 26; k++) {
          var a = (k / 26 + P.t * 0.12) % 1 * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, oxy = Math.sin(a) < 0;
          var dx = x - hx, dy = y - hy; if (dx * dx + dy * dy < 900) continue;
          if (Math.abs(x - mx) < 26 && Math.abs(y - my) < 48) continue;
          var base = oxy ? '#dc2626' : '#2563eb', rim = oxy ? '#991b1b' : '#1e3a8a';
          var cg = g.createRadialGradient(x, y, 1, x, y, 7.5); cg.addColorStop(0, oxy ? '#f87171' : '#60a5fa'); cg.addColorStop(0.45, base); cg.addColorStop(0.85, base); cg.addColorStop(1, rim);
          g.fillStyle = cg; g.beginPath(); g.ellipse(x, y, 7.5, 6, a, 0, TAU); g.fill();
          g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y, 3, 2.4, a, 0, TAU); g.fill();
        }
        g.textAlign = 'center'; g.fillStyle = ink; g.font = '800 12px system-ui, sans-serif';
        g.fillText('HEART', hx + 58, hy + 4); g.fillText('MUSCLES', mx - 66, my + 4);
        g.font = '600 10.5px system-ui, sans-serif'; g.fillStyle = '#dc2626'; g.fillText('artery', cx, cy - ry - 18); g.fillStyle = '#3b82f6'; g.fillText('vein', cx, cy + ry + 26);
        g.fillStyle = ink; g.font = '800 15px system-ui, sans-serif'; g.fillText('♥ ' + Math.round(bpm) + ' bpm', cx, cy - 30);
        g.textAlign = 'left';
        return Math.round(bpm) + ' beats per minute. Muscles respiring faster need more oxygen and glucose, so blood circulates faster.';
      }
    }
  });
  function NAMES_SHORT(n) { return n.toLowerCase(); }
})(typeof window !== 'undefined' ? window : this);
