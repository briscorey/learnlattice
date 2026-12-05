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

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, f = +p.f, amp = p.amp === 'hard' ? 3 : 1.5;
      A.bench(g);
      // tuning fork
      var fx = 80, vib = s.on ? 2.5 : 0;
      S('rect', { x: fx - 4, y: 270, width: 8, height: 80, rx: 3, fill: 'url(#ll-steel)' }, g);
      S('path', { d: 'M' + (fx - 4) + ' 272C' + (fx - 22 - vib) + ' 266 ' + (fx - 20 - vib) + ' 200 ' + (fx - 18 - vib) + ' 110M' + (fx + 4) + ' 272C' + (fx + 22 + vib) + ' 266 ' + (fx + 20 + vib) + ' 200 ' + (fx + 18 + vib) + ' 110', stroke: 'url(#ll-steel)', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, g);
      A.pill(g, fx, 96, f + ' Hz', '#7E22CE');
      if (s.on) for (var k = 1; k <= 3; k++) S('path', { d: 'M' + (fx + 30 + k * 14) + ' 150q10 30 0 60', stroke: '#7E22CE', 'stroke-width': 2, fill: 'none', 'stroke-opacity': 1 - k * 0.25 }, g);
      // microphone + lead
      S('rect', { x: 150, y: 168, width: 22, height: 40, rx: 11, fill: '#334155' }, g);
      S('rect', { x: 158, y: 208, width: 6, height: 142, fill: '#475569' }, g);
      A.wire(g, 164, 330, 230, 330, '#111827');
      // oscilloscope
      var ox = 230, oy = 70, ow = 380, oh = 270, sx = ox + 20, sy = oy + 20, sw = 280, sh = 200;
      S('rect', { x: ox, y: oy, width: ow, height: oh, rx: 18, fill: '#1f2937', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: sx, y: sy, width: sw, height: sh, rx: 8, fill: '#06281a' }, g);
      for (var i = 1; i < 10; i++) S('line', { x1: sx + sw * i / 10, x2: sx + sw * i / 10, y1: sy, y2: sy + sh, stroke: '#1d5a3c', 'stroke-width': i === 5 ? 1.4 : 0.8 }, g);
      for (i = 1; i < 8; i++) S('line', { x1: sx, x2: sx + sw, y1: sy + sh * i / 8, y2: sy + sh * i / 8, stroke: '#1d5a3c', 'stroke-width': i === 4 ? 1.4 : 0.8 }, g);
      if (s.on) {
        var d = '', per = period(f), divH = sh / 8;
        for (var x = 0; x <= sw; x += 1) { var tms = x / sw * 10, y = sy + sh / 2 - amp * divH * Math.sin(2 * Math.PI * tms / per); d += (x ? 'L' : 'M') + (sx + x) + ' ' + y.toFixed(1); }
        S('path', { d: d, stroke: '#4ade80', 'stroke-width': 2.4, fill: 'none', filter: 'url(#ll-glow)' }, g);
        // bracket showing one wave
        var w1 = sw * per / 10;
        S('path', { d: 'M' + sx + ' ' + (sy + sh - 14) + 'h' + w1, stroke: '#facc15', 'stroke-width': 2 }, g);
        S('text', { x: sx + w1 / 2, y: sy + sh - 20, 'text-anchor': 'middle', style: 'fill:#facc15;font-size:11px;font-weight:800' }, g).textContent = 'one wave';
      } else S('text', { x: sx + sw / 2, y: sy + sh / 2, 'text-anchor': 'middle', style: 'fill:#4ade80;font-size:14px;font-weight:700' }, g).textContent = 'waiting for sound…';
      [['TIME', '1 ms/div'], ['VOLTS', '1 div']].forEach(function (k, j) {
        S('circle', { cx: ox + ow - 34, cy: oy + 60 + j * 90, r: 18, fill: 'url(#ll-metal)', stroke: '#111' }, g);
        S('text', { x: ox + ow - 34, y: oy + 96 + j * 90, 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:10px;font-weight:800' }, g).textContent = k[0];
        S('text', { x: ox + ow - 34, y: oy + 108 + j * 90, 'text-anchor': 'middle', style: 'fill:#94a3b8;font-size:9px' }, g).textContent = k[1];
      });
      A.pill(g, sx + sw / 2, oy + oh - 18, 'oscilloscope: 1 square = 1 ms', '#15803D');
    },

    particles: {
      focus: { x: 125, y: 180, r: 26 },
      title: 'Air particles near the fork',
      legend: [{ color: '#3b82c4', label: 'Air particle' }, { color: '#7E22CE', label: 'Compression (particles close together)' }],
      init: function () { return { t: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        P.t += dt; var f = +p.f, amp = p.amp === 'hard' ? 9 : 4.5, lam = 20000 / f * 1.2, on = s.on;
        for (var col = 0; col < 34; col++) for (var row = 0; row < 9; row++) {
          var x0 = 20 + col * ((w - 40) / 33), dx = on ? amp * Math.sin(2 * Math.PI * (x0 / lam - P.t * 0.8)) : 0;
          var comp = on && Math.cos(2 * Math.PI * (x0 / lam - P.t * 0.8)) > 0.6;
          g.fillStyle = comp ? '#7E22CE' : '#3b82c4'; g.beginPath(); g.arc(x0 + dx, 30 + row * ((h - 60) / 8), 3.2, 0, 6.283); g.fill();
        }
        return on ? 'The fork pushes and pulls the air, making compressions and rarefactions. Higher frequency: compressions closer together. Louder: particles move further.' : 'Strike the fork to start a sound wave.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
