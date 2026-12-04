/* Lab: Heating curve of water, from ice at -20 degC to boiling.
 * 100 g of crushed ice heated by an electric heater; 60% of the heater's power goes into the beaker, and the
 * beaker loses heat to a 20 degC room at 0.4 W per degC of difference.
 *   specific heat: ice 2.1 J/g degC, water 4.18 J/g degC; latent heat: melting 334 J/g, boiling 2260 J/g.
 * Salt water (3.5%): melts at about -2 degC and boils at about 100.6 degC; other values kept the same for simplicity.
 * The thermometer reads to the nearest 0.5 degC.
 */
(function (root) {
  'use strict';
  var M = 100, C_ICE = 2.1, C_W = 4.18, LF = 334, LV = 2260, EFF = 0.6, LOSS = 0.4, ROOM = 20;
  var SUB = { pure: { mp: 0, bp: 100 }, salt: { mp: -2, bp: 100.6 } };
  // state: T (degC), melted (g), boiled (g)
  function step(s, dt, p) {
    var sub = SUB[p.sub], P = +p.power * EFF - LOSS * (s.T - ROOM), q = P * dt, T = s.T, melted = s.melted, boiled = s.boiled;
    var solid = M - melted;
    if (solid > 0 && T < sub.mp) {
      T += q / (M * C_ICE); if (T > sub.mp) { q = (T - sub.mp) * M * C_ICE; T = sub.mp; } else q = 0;
    }
    if (q > 0 && solid > 0) { var dm = Math.min(solid, q / LF); melted += dm; q -= dm * LF; }
    if (q > 0 && M - melted <= 1e-9) {
      var liquid = M - boiled;
      if (T < sub.bp) { T += q / (liquid * C_W); if (T > sub.bp) { q = (T - sub.bp) * liquid * C_W; T = sub.bp; } else q = 0; }
      if (q > 0) { boiled = Math.min(M, boiled + q / LV); }
    }
    if (q < 0) T += q / (M * (melted < M ? C_ICE : C_W)); // only if losses exceed heating
    return { t: s.t + dt, T: T, melted: melted, boiled: boiled };
  }
  function reading(T) { return Math.round(T * 2) / 2; }
  var MODEL = { step: step, reading: reading, SUB: SUB, M: M };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function phase(s) { return s.melted < 0.01 ? 'solid' : s.melted < M - 0.01 ? 'melting' : s.boiled > 0.01 ? 'boiling' : 'liquid'; }

  root.LLLab.register('heating-curve', {
    title: 'Heating curve of water',
    mode: 'timed', maxTime: 4000, autoRecordEvery: 30,
    controls: [
      { id: 'power', label: 'Heater power', type: 'select', value: '200', options: [{ v: '100', label: '100 W' }, { v: '200', label: '200 W' }, { v: '300', label: '300 W' }] },
      { id: 'sub', label: 'Substance (100 g)', type: 'select', value: 'pure', options: [{ v: 'pure', label: 'Pure water (ice)' }, { v: 'salt', label: 'Salt water (frozen)' }] }
    ],
    init: function () { return { t: 0, T: -20, melted: 0, boiled: 0 }; },
    step: step,
    done: function (s) { return s.boiled > 30; },
    readings: function (s) { return { time: Math.round(s.t), T: reading(s.T), state: phase(s), water: Math.round(M - s.boiled) }; },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Temperature: ' + r.T.toFixed(1) + ' °C  ·  ' + r.state; },
    columns: [{ key: 'time', label: 'Time (s)', dp: 0 }, { key: 'T', label: 'Temperature (°C)', dp: 1 }, { key: 'state', label: 'What you see' }, { key: 'water', label: 'Mass left (g)', dp: 0 }],
    graph: { x: 'time', y: 'T', xLabel: 'Time (s)', yLabel: 'Temperature (°C)', yMin: -20, yMax: function () { return 110; }, xMax: function () { return 600; },
      series: function (p) { return (p.sub === 'pure' ? 'pure water' : 'salt water') + ', ' + p.power + ' W'; } },
    notes: 'Model: 100 g starting as ice at −20 °C, with 60% of the heater\'s power reaching the beaker and some heat lost to a 20 °C room. Uses the real specific and latent heats of water. Salt water melts at about −2 °C and boils at about 100.6 °C. The run stops once 30 g has boiled away.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var ph = phase(s), on = s.t > 0, cx = 200, level = 300 - 90 * (1 - s.boiled / M);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('rect', { x: cx - 90, y: 330, width: 180, height: 32, rx: 6, fill: on ? '#c0392b' : 'var(--lab-muted)', 'fill-opacity': on ? 0.8 : 0.5 }, g);
      S('text', { x: cx, y: 352, 'text-anchor': 'middle', style: 'fill:#fff;font-size:13px;font-weight:700' }, g).textContent = p.power + ' W heater';
      S('path', { d: 'M' + (cx - 70) + ' 160v160q0 8 8 8h124q8 0 8-8v-160', class: 'glass' }, g);
      // contents
      S('rect', { x: cx - 68, y: level, width: 136, height: 326 - level, fill: '#9ec9ea', 'fill-opacity': ph === 'solid' ? 0.15 : 0.4 }, g);
      var ice = Math.round(26 * (1 - s.melted / M)), rnd = LLLab.rng(4);
      for (var i = 0; i < ice; i++) S('rect', { x: cx - 64 + rnd() * 118, y: 300 - rnd() * 80, width: 14, height: 12, rx: 3, fill: '#eaf6ff', stroke: '#9cc7e8' }, g);
      if (ph === 'boiling') for (i = 0; i < 16; i++) { var by = 320 - ((s.t * 40 + i * 37) % (320 - level)); S('circle', { cx: cx - 60 + (i * 29 % 120), cy: by, r: 3 + (i % 3), fill: 'none', stroke: '#fff', 'stroke-width': 1.5 }, g); }
      if (ph === 'boiling') for (i = 0; i < 5; i++) S('path', { d: 'M' + (cx - 40 + i * 20) + ' ' + (level - 10) + 'q-8 -15 0 -30t0 -30', fill: 'none', stroke: 'var(--lab-line)', 'stroke-width': 3, opacity: 0.7 }, g);
      // thermometer
      S('rect', { x: cx + 30, y: 120, width: 8, height: 200, rx: 4, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 1.5 }, g);
      var hh = (s.T + 25) * 1.45; S('rect', { x: cx + 31.5, y: 318 - hh, width: 5, height: hh, fill: '#d33' }, g);
      // big reading
      S('text', { x: 470, y: 160, class: 'value', 'text-anchor': 'middle', style: 'font-size:38px' }, g).textContent = reading(s.T).toFixed(1) + ' °C';
      S('text', { x: 470, y: 190, class: 'label', 'text-anchor': 'middle' }, g).textContent = { solid: 'all solid (ice)', melting: 'melting: ice and water', liquid: 'all liquid', boiling: 'boiling: bubbles of steam' }[ph];
      S('text', { x: 470, y: 230, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'Melted: ' + Math.round(s.melted) + ' g  ·  Boiled away: ' + Math.round(s.boiled) + ' g';
    },

    particles: {
      legend: [{ color: '#3b82c4', label: 'Water molecule' }],
      init: function (p, w, h, r) {
        var ps = [], cols = 8, rows = 6;
        for (var i = 0; i < cols * rows; i++) { var hx = 60 + (i % cols) * 32, hy = 110 + Math.floor(i / cols) * 30; ps.push({ hx: hx, hy: hy, x: hx, y: hy, a: r() * 6.28, gas: false }); }
        return { ps: ps, r: r };
      },
      frame: function (P, s, p, dt, w, h, g) {
        var r = P.r, n = P.ps.length, liquid = Math.round(n * s.melted / M), gas = Math.round(n * s.boiled / M);
        var speed = 20 + Math.max(0, s.T + 20) * 1.3;
        P.ps.forEach(function (o, i) {
          var state = i < gas ? 'gas' : i < liquid ? 'liquid' : 'solid';
          if (state === 'solid') {
            var amp = 1 + Math.max(0, s.T + 20) * 0.08;
            o.x = o.hx + (r() - 0.5) * amp; o.y = o.hy + (r() - 0.5) * amp;
          } else {
            o.a += (r() - 0.5) * 0.8; var sp = state === 'gas' ? speed * 3 : speed;
            o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
            var top = state === 'gas' ? 8 : 100;
            if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < top || o.y > h - 8) o.a = -o.a;
            o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(top, Math.min(h - 8, o.y));
            if (state === 'liquid' && o.y < 100) o.y = 100;
          }
          g.beginPath(); g.arc(o.x, o.y, 8, 0, 6.283); g.fillStyle = state === 'gas' ? 'rgba(59,130,196,.55)' : '#3b82c4'; g.fill();
        });
        g.strokeStyle = 'rgba(120,140,160,.4)'; g.beginPath(); g.moveTo(0, 96); g.lineTo(w, 96); g.stroke();
        var ph = phase(s);
        return ph === 'melting' || ph === 'boiling'
          ? 'The temperature stays the same: the energy is breaking the forces between molecules instead of making them move faster.'
          : ph === 'solid' ? 'In ice, molecules vibrate about fixed places. Heating makes them vibrate more, so the temperature rises.'
            : 'In liquid water, molecules slide past each other. Heating makes them move faster, so the temperature rises.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
