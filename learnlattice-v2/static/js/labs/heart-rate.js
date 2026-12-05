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

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, ex = s.t > 0 && s.t < EX, bpm = rate(p.act, p.fit, s.t), sp = { walk: 3, jog: 6, sprint: 10 }[p.act];
      A.bench(g);
      // running track
      S('rect', { x: 20, y: 300, width: 380, height: 50, rx: 25, fill: '#c2410c', 'fill-opacity': 0.85 }, g);
      S('line', { x1: 40, x2: 380, y1: 325, y2: 325, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '14 10' }, g);
      // stick figure
      var ph = ex ? s.t * sp : 0, bx = ex ? 60 + ((s.t * sp * 6) % 300) : 200, by = 296, leg = ex ? Math.sin(ph) * 16 : 0, arm = ex ? Math.cos(ph) * 14 : 0;
      var col = '#1F2A2E';
      S('circle', { cx: bx, cy: by - 92, r: 12, fill: '#f2c9a0', stroke: col, 'stroke-width': 2 }, g);
      S('line', { x1: bx, y1: by - 80, x2: bx, y2: by - 38, stroke: '#2563eb', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
      S('line', { x1: bx, y1: by - 70, x2: bx - 14 + arm, y2: by - 48, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      S('line', { x1: bx, y1: by - 70, x2: bx + 14 - arm, y2: by - 48, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      S('line', { x1: bx, y1: by - 38, x2: bx - 10 + leg, y2: by, stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      S('line', { x1: bx, y1: by - 38, x2: bx + 10 - leg, y2: by, stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      A.pill(g, 210, 120, s.t === 0 ? 'resting' : ex ? NAMES[p.act].toLowerCase() + '…' : 'recovering: sit down', ex ? '#C2410C' : '#15803D');
      // heart monitor
      var beat = (s.t * bpm / 60) % 1, pulse = 1 + 0.18 * Math.exp(-beat * 8);
      S('rect', { x: 430, y: 60, width: 190, height: 220, rx: 18, fill: '#111827', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M525 ' + (130 + 0) + 'c-14 -26 -52 -10 -36 18l36 34l36 -34c16 -28 -22 -44 -36 -18z', fill: '#ef4444', transform: 'translate(525 145) scale(' + pulse + ') translate(-525 -145)' }, g);
      var d = 'M445 230'; for (var x = 0; x < 160; x += 4) { var q = ((x / 160 * 3 + s.t * bpm / 60) % 1), y = q > 0.45 && q < 0.5 ? 200 : q > 0.5 && q < 0.55 ? 250 : 230; d += 'L' + (445 + x) + ' ' + y; }
      S('path', { d: d, stroke: '#4ade80', 'stroke-width': 2, fill: 'none' }, g);
      S('text', { x: 525, y: 268, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:20px' }, g).textContent = Math.round(bpm) + ' bpm';
      A.stopwatch(g, 525, 358, s.t);
    },

    particles: {
      title: 'Blood flow to the muscles',
      legend: [{ color: '#dc2626', label: 'Oxygen-rich blood' }, { color: '#2563eb', label: 'Blood returning to the heart' }],
      init: function () { return { t: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var bpm = rate(p.act, p.fit, s.t), speed = bpm / 60; P.t += dt * speed;
        var cx = w / 2, cy = h / 2;
        g.strokeStyle = '#cbd5e1'; g.lineWidth = 16; g.beginPath(); g.ellipse(cx, cy, w / 2 - 40, h / 2 - 40, 0, 0, 6.283); g.stroke();
        for (var i = 0; i < 24; i++) {
          var a = (i / 24 + P.t * 0.12) % 1 * 6.283, x = cx + Math.cos(a) * (w / 2 - 40), y = cy + Math.sin(a) * (h / 2 - 40);
          g.fillStyle = Math.sin(a) < 0 ? '#dc2626' : '#2563eb'; g.beginPath(); g.arc(x, y, 6, 0, 6.283); g.fill();
        }
        g.fillStyle = '#ef4444'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('HEART', cx - w / 2 + 40, cy + 4); g.fillText('MUSCLES', cx + w / 2 - 50, cy + 4); g.textAlign = 'left';
        return Math.round(bpm) + ' beats per minute. Muscles respiring faster need more oxygen and glucose, so blood circulates faster.';
      }
    }
  });
  function NAMES_SHORT(n) { return n.toLowerCase(); }
})(typeof window !== 'undefined' ? window : this);
