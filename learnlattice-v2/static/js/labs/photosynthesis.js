/* Lab: How does light intensity affect the rate of photosynthesis in pondweed?
 * Count oxygen bubbles for 1 minute. Model (illustrative, for school use):
 *   relative light intensity I = (10 / d)^2   (inverse square law; I = 1 at 10 cm)
 *   light-limited rate = 60 x I / (I + 1) bubbles per minute
 *   rate = min(light-limited rate, carbon dioxide limit) x temperature factor
 *   carbon dioxide limit (sodium hydrogencarbonate added): none 8, a little 20, plenty 45 bubbles per minute
 *   temperature factor: 15 degC 0.6, 25 degC 1.0, 35 degC 1.2, 45 degC 0.3 (enzymes start to denature)
 * Bubbles are counted as a random (Poisson) process, so repeat counts differ.
 */
(function (root) {
  'use strict';
  var CO2 = { none: 8, low: 20, high: 45 }, TEMP = { 15: 0.6, 25: 1.0, 35: 1.2, 45: 0.3 };
  function intensity(d) { return (10 / d) * (10 / d); }
  function rate(p) {
    var I = intensity(+p.d), light = 60 * I / (I + 1);
    return Math.min(light, CO2[p.co2]) * TEMP[p.temp];
  }
  function limiting(p) {
    var I = intensity(+p.d), light = 60 * I / (I + 1);
    if (+p.temp === 45) return 'temperature (too hot)';
    return light < CO2[p.co2] ? 'light' : 'carbon dioxide';
  }
  var MODEL = { CO2: CO2, TEMP: TEMP, intensity: intensity, rate: rate, limiting: limiting };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('photosynthesis', {
    title: 'Photosynthesis in pondweed',
    mode: 'timed', maxTime: 60, recordOnDone: true,
    controls: [
      { id: 'd', label: 'Distance from lamp to pondweed', type: 'range', min: 5, max: 50, step: 5, value: 10, unit: 'cm' },
      { id: 'co2', label: 'Sodium hydrogencarbonate (carbon dioxide)', type: 'select', value: 'high', options: [{ v: 'none', label: 'None added' }, { v: 'low', label: 'A little' }, { v: 'high', label: 'Plenty' }] },
      { id: 'temp', label: 'Water temperature', type: 'select', value: '25', options: [{ v: '15', label: '15 °C' }, { v: '25', label: '25 °C' }, { v: '35', label: '35 °C' }, { v: '45', label: '45 °C' }] }
    ],
    init: function (p, r) { return { t: 0, n: 0, next: 0, r: r, bubbles: [] }; },
    step: function (s, dt, p) {
      var lam = rate(p) / 60, n = s.n, next = s.next, t = s.t + dt, bubbles = s.bubbles;
      if (!next) next = -Math.log(Math.max(1e-9, s.r())) / Math.max(lam, 1e-6);
      while (next <= t && lam > 0) { n += 1; bubbles = bubbles.concat([t]).slice(-12); next += -Math.log(Math.max(1e-9, s.r())) / lam; }
      return { t: t, n: n, next: next, r: s.r, bubbles: bubbles };
    },
    readings: function (s, p) { return { d: +p.d, I: Math.round(intensity(+p.d) * 100) / 100, co2: p.co2, temp: +p.temp, time: Math.round(s.t), count: s.n }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s of 60  ·  Bubbles counted: ' + r.count; },
    columns: [{ key: 'd', label: 'Distance (cm)', dp: 0 }, { key: 'I', label: 'Light intensity (relative)', dp: 2 }, { key: 'co2', label: 'NaHCO₃' }, { key: 'temp', label: 'Temp (°C)', dp: 0 }, { key: 'count', label: 'Bubbles per minute', dp: 0 }],
    graph: { x: 'd', y: 'count', xLabel: 'Distance from the lamp (cm)', yLabel: 'Bubbles per minute', groupBySeries: true, xMax: function () { return 50; }, yMax: function () { return 50; },
      series: function (p) { return { none: 'no NaHCO₃', low: 'a little NaHCO₃', high: 'plenty of NaHCO₃' }[p.co2] + ', ' + p.temp + ' °C'; } },
    notes: 'Illustrative model, not measured data. Light intensity falls with the square of the distance: twice as far means a quarter of the light. Bubbles come at random moments, so two counts at the same distance differ; repeat each distance and take a mean.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, d = +p.d, tubeX = 420, lampX = tubeX - 60 - d * 5.2, glow = Math.min(1, intensity(d) / 4);
      A.bench(g);
      // desk lamp
      S('rect', { x: lampX - 40, y: 350, width: 60, height: 10, rx: 4, fill: '#334155', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M' + (lampX - 12) + ' 352L' + (lampX - 30) + ' 250L' + (lampX - 8) + ' 196', fill: 'none', stroke: '#475569', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      S('path', { d: 'M' + (lampX - 28) + ' 170l38 -10l18 44l-38 10z', fill: '#C2410C' }, g);
      S('path', { d: 'M' + (lampX + 6) + ' 174L' + (tubeX - 50) + ' 120V345L' + (lampX + 12) + ' 210z', fill: '#ffe680', 'fill-opacity': 0.1 + glow * 0.35 }, g);
      S('circle', { cx: lampX + 8, cy: 192, r: 12, fill: '#fff6bf', filter: 'url(#ll-glow)' }, g);
      // distance on the bench
      S('line', { x1: lampX - 10, x2: tubeX - 60, y1: 376, y2: 376, stroke: '#1e293b', 'stroke-width': 2 }, g);
      S('path', { d: 'M' + (lampX - 10) + ' 370v12M' + (tubeX - 60) + ' 370v12', stroke: '#1e293b', 'stroke-width': 2 }, g);
      A.pill(g, (lampX + tubeX - 70) / 2, 388 - 26, d + ' cm', '#A16207');
      // beaker, inverted funnel, test tube, pondweed
      A.beaker(g, { x: tubeX + 20, y: 358, w: 150, h: 230, level: 0.9, col: p.temp === '45' ? '#f3c3a8' : '#bfe0f7', op: 0.6, marks: false, inside: function () {
        for (var i = 0; i < 6; i++) S('path', { d: 'M' + (tubeX + 10) + ' 340q' + (-16 + i * 7) + ' -30 ' + (-5 + i * 2) + ' -' + (44 + i * 6), fill: 'none', stroke: i % 2 ? '#2e8b57' : '#3fa46a', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        S('path', { d: 'M' + (tubeX - 34) + ' 346l44 -64l44 64', fill: 'url(#ll-glass)', stroke: '#7aa6c9', 'stroke-width': 2 }, g);
        S('path', { d: 'M' + (tubeX + 2) + ' 282v-150h16v150', fill: 'url(#ll-glass)', stroke: '#7aa6c9', 'stroke-width': 2 }, g);
        s.bubbles.forEach(function (bt) { var age = s.t - bt; if (age > 1.6) return; S('circle', { cx: tubeX + 10, cy: 285 - age * 80, r: 3.4, fill: 'url(#ll-bubble)', stroke: '#7fb6e0' }, g); });
        S('rect', { x: tubeX + 3, y: 133, width: 14, height: Math.min(40, s.n * 0.6), fill: '#fff', 'fill-opacity': 0.8 }, g);
      } });
      A.tag(g, tubeX - 10, 320, 600, 300, 'pondweed', '#15803D');
      A.tag(g, tubeX + 18, 150, 600, 100, 'oxygen collects', '#7E22CE');
      A.stopwatch(g, 572, 250, Math.min(60, s.t));
    },

    particles: {
      focus: { x: 420, y: 300, r: 22 },
      title: 'Inside a leaf cell',
      legend: [{ color: '#f2c230', label: 'Light' }, { color: '#555', label: 'CO₂' }, { color: '#3b82c4', label: 'H₂O' }, { color: '#e03a3a', label: 'O₂ (the bubbles)' }, { color: '#2e8b57', label: 'Chloroplast' }],
      init: function (p, w, h, r) { return { r: r, acc: 0, fx: [] }; },
      frame: function (P, s, p, dt, w, h, g) {
        var r = P.r, cx = w / 2, cy = h / 2 + 10, rt = rate(p), I = intensity(+p.d);
        g.fillStyle = 'rgba(46,139,87,.12)'; g.beginPath(); g.ellipse(cx, cy, 150, 100, 0, 0, 6.283); g.fill();
        g.fillStyle = '#2e8b57'; g.beginPath(); g.ellipse(cx, cy, 60, 32, 0, 0, 6.283); g.fill();
        g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText('chloroplast', cx, cy + 4);
        // light rays, more when brighter
        var rays = Math.min(12, Math.round(2 + I * 2.5));
        g.strokeStyle = '#f2c230'; g.lineWidth = 3;
        for (var i = 0; i < rays; i++) { var x = 30 + i * (w - 60) / rays, ph = (s.t * 2 + i * 0.3) % 1; g.beginPath(); g.moveTo(x, 6 + ph * 40); g.lineTo(x + 10, 26 + ph * 40); g.stroke(); }
        // reactions at the current rate
        P.acc += dt * rt / 6;
        while (P.acc > 1) { P.acc -= 1; P.fx.push({ life: 1.2, x: cx + (r() - 0.5) * 80, y: cy + (r() - 0.5) * 40 }); }
        P.fx = P.fx.filter(function (f) {
          f.life -= dt; var k = 1 - f.life / 1.2;
          g.fillStyle = '#555'; g.beginPath(); g.arc(f.x - 70 * (1 - k), f.y, 4, 0, 6.283); g.fill();
          g.fillStyle = '#3b82c4'; g.beginPath(); g.arc(f.x + 70 * (1 - k), f.y + 6, 4, 0, 6.283); g.fill();
          if (k > 0.5) { g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(f.x, f.y - 60 * (k - 0.5) * 2, 5, 0, 6.283); g.fill(); }
          return f.life > 0;
        });
        g.textAlign = 'left';
        return 'carbon dioxide + water → glucose + oxygen, using light energy. Right now the rate is limited by ' + limiting(p) + '.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
