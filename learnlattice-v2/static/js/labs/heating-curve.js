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

  /* ---- visual helpers (bench + zoom view only) ---- */
  function vLin(d, id, stops, vert, at) {
    var gr = S('linearGradient', Object.assign({ id: id, x1: 0, y1: 0, x2: vert ? 0 : 1, y2: vert ? 1 : 0 }, at || {}), d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, gr); });
    return gr;
  }
  function vRad(d, id, stops, cx, cy, r) {
    var gr = S('radialGradient', { id: id, cx: cx == null ? 0.5 : cx, cy: cy == null ? 0.5 : cy, r: r == null ? 0.5 : r }, d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, gr); });
    return gr;
  }
  function vTxt(g, x, y, s, at) { var t = S('text', Object.assign({ x: x, y: y }, at || {}), g); t.textContent = s; return t; }
  /* soft room behind the bench: window light, wall shelf line, wood grain on the bench top */
  function vRoom(g, d, id, benchY) {
    benchY = benchY || 360;
    vRad(d, id + '-win', [[0, '#ffffff', 0.55], [0.6, '#ffffff', 0.12], [1, '#ffffff', 0]], 0.5, 0.5, 0.5);
    S('ellipse', { cx: 470, cy: 60, rx: 260, ry: 160, fill: 'url(#' + id + '-win)', opacity: 0.55 }, g);
    S('rect', { x: 0, y: benchY - 26, width: 640, height: 26, fill: '#7a8ca3', 'fill-opacity': 0.08 }, g);
    LLLab.art.bench(g, benchY);
    var r = LLLab.rng(11);
    for (var i = 0; i < 6; i++) { var y = benchY + 8 + i * 6 + r() * 3; S('path', { d: 'M0 ' + y + 'C160 ' + (y - 2) + ' 320 ' + (y + 3) + ' 640 ' + (y - 1), stroke: '#5b3a1a', 'stroke-opacity': 0.12, 'stroke-width': 1, fill: 'none' }, g); }
  }
  function vShadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || 6, fill: '#0b1a2e', 'fill-opacity': op == null ? 0.18 : op }, g); }
  /* canvas helpers */
  function cHex(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function cMix(h, k) { var c = cHex(h), t = k > 0 ? 255 : 0, a = Math.abs(k); return 'rgb(' + c.map(function (v) { return Math.round(v + (t - v) * a); }).join(',') + ')'; }
  function cBall(c, x, y, r, col, alpha) {
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, cMix(col, 0.65)); gr.addColorStop(0.45, col); gr.addColorStop(1, cMix(col, -0.45));
    c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.globalAlpha = 1;
  }
  function cInk(cs) { return (cs && cs.getPropertyValue('--lab-ink').trim()) || '#334155'; }
  function cDark(cs) { var w = (cs && cs.getPropertyValue('--lab-well').trim()) || '#f4f7fb'; try { var c = cHex(w); return c[0] + c[1] + c[2] < 300; } catch (e) { return false; } }
  function cLabel(c, x, y, s, col, bg) {
    c.font = '700 11px system-ui, sans-serif'; var w = c.measureText(s).width + 14;
    c.fillStyle = bg; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - 10, w, 20, 10); else c.rect(x - w / 2, y - 10, w, 20); c.fill();
    c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, x, y + 4); c.textAlign = 'left';
  }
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

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, ph = phase(s), on = s.t > 0, cx = 220, liq = 1 - s.boiled / M, i, clock = (ctx && ctx.clock) || 0, pw = +p.power / 300;
      var d = S('defs', null, g);
      vLin(d, 'hc-plate', [[0, '#475569'], [0.5, '#1e293b'], [1, '#0f172a']], true);
      vLin(d, 'hc-hot', [[0, '#fde68a'], [0.4, '#f97316'], [1, '#b91c1c']], true);
      vRad(d, 'hc-glow', [[0, '#f97316', 0.55], [1, '#f97316', 0]]);
      vLin(d, 'hc-ice', [[0, '#ffffff', 0.95], [1, '#cfe8fb', 0.8]], true);
      vRad(d, 'hc-steam', [[0, '#ffffff', 0.7], [1, '#ffffff', 0]]);
      vRoom(g, d, 'hc');
      // hot plate
      vShadow(g, cx, 360, 110, 6, 0.25);
      if (on) S('ellipse', { cx: cx, cy: 310, rx: 120, ry: 26 + 10 * pw, fill: 'url(#hc-glow)', opacity: 0.5 + 0.5 * pw }, g);
      S('rect', { x: cx - 100, y: 316, width: 200, height: 44, rx: 10, fill: 'url(#hc-plate)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: cx - 96, y: 319, width: 192, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.15 }, g);
      S('rect', { x: cx - 90, y: 308, width: 180, height: 10, rx: 4, fill: on ? 'url(#hc-hot)' : '#64748b' }, g);
      if (on) for (i = 0; i < 6; i++) S('line', { x1: cx - 80 + i * 32, x2: cx - 64 + i * 32, y1: 313, y2: 313, stroke: '#fef08a', 'stroke-width': 1.5, 'stroke-opacity': 0.4 + 0.3 * Math.sin(clock * 5 + i) }, g);
      S('circle', { cx: cx + 70, cy: 340, r: 10, fill: 'url(#ll-metal)', stroke: '#0f172a' }, g);
      S('line', { x1: cx + 70, y1: 340, x2: cx + 70 + 7 * Math.cos(-2.6 + pw * 2.6), y2: 340 + 7 * Math.sin(-2.6 + pw * 2.6), stroke: '#0f172a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: cx + 44, cy: 340, r: 4, fill: on ? '#ef4444' : '#475569' }, g);
      vTxt(g, cx - 40, 344, p.power + ' W', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:13px;font-weight:700' });
      // heat haze rising beside the beaker while the heater is on
      if (on) for (i = 0; i < 2 + Math.round(pw * 2); i++) {
        var hx = i % 2 ? cx + 90 + i * 3 : cx - 90 - i * 3, u = (clock * 0.6 + i * 0.37) % 1;
        S('path', { d: 'M' + hx + ' ' + (304 - u * 50) + 'q-5 -8 0 -16t0 -16', fill: 'none', stroke: '#f97316', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': (1 - u) * 0.6 }, g);
      }
      var surf = 306 - 4 - (170 - 14) * 0.78 * liq;
      A.beaker(g, { x: cx, y: 306, w: 150, h: 170, level: 0.78 * liq, col: '#9ec9ea', op: ph === 'solid' ? 0.15 : 0.55, inside: function () {
        var ice = Math.round(26 * (1 - s.melted / M)), rnd = LLLab.rng(4);
        for (i = 0; i < ice; i++) {
          var ix = cx - 64 + rnd() * 116, iy = 290 - rnd() * 100, rot = rnd() * 40 - 20, bob = ph === 'melting' ? Math.sin(clock * 1.5 + i) * 1.2 : 0;
          var tr = 'rotate(' + rot + ' ' + cx + ' 250) translate(0 ' + bob.toFixed(2) + ')';
          S('rect', { x: ix, y: iy, width: 16, height: 14, rx: 4, fill: 'url(#hc-ice)', stroke: '#8fc0e6', 'stroke-width': 1.2, transform: tr }, g);
          S('path', { d: 'M' + (ix + 3) + ' ' + (iy + 4) + 'h7', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', transform: tr }, g);
        }
        if (ph !== 'solid') S('path', { d: 'M' + (cx - 66) + ' ' + surf + 'q16 ' + (Math.sin(clock * 3) * 1.5) + ' 33 0t33 0t33 0t33 0', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.7, 'stroke-width': 1.5 }, g);
        if (ph === 'boiling') A.bubbles(g, { x0: cx - 60, x1: cx + 60, y0: 300, y1: surf, n: 22, t: clock * 0.9, seed: 6, stroke: '#fff' });
      } });
      // steam wisps above the water while it boils
      if (ph === 'boiling') for (i = 0; i < 6; i++) {
        var u2 = (clock * 0.35 + i / 6) % 1, sx0 = cx - 50 + i * 20 + Math.sin(clock + i) * 4, sy0 = 132 - u2 * 70;
        S('path', { d: 'M' + sx0 + ' ' + (sy0 + 20) + 'q-9 -10 0 -20t0 -20', fill: 'none', stroke: '#e2e8f0', 'stroke-width': 7 - u2 * 3, 'stroke-linecap': 'round', opacity: 0.75 * Math.sin(u2 * Math.PI) }, g);
        S('circle', { cx: sx0 + 4, cy: sy0 - 6, r: 10 + u2 * 10, fill: 'url(#hc-steam)', opacity: 0.6 * (1 - u2) }, g);
      }
      // thermometer with a scale
      var tx = cx + 40, tTop = 90, tBot = 290, yT = function (T) { return tBot - (tBot - tTop - 10) * (T + 25) / 130; };
      A.thermometer(g, tx, tTop, tBot, (s.T + 25) / 130, reading(s.T).toFixed(1) + ' °C');
      for (var Tm = -20; Tm <= 100; Tm += 10) {
        var yy = yT(Tm); S('line', { x1: tx + 4.5, x2: tx + (Tm % 50 === 0 ? 11 : 8), y1: yy, y2: yy, stroke: '#1e293b', 'stroke-width': 1 }, g);
        if (Tm % 50 === 0) vTxt(g, tx + 13, yy + 3.5, Tm, { style: 'font-size:9.5px;font-weight:800;fill:#0f172a;stroke:#fff;stroke-width:3px;paint-order:stroke' });
      }
      S('rect', { x: tx - 3, y: tTop + 4, width: 1.5, height: tBot - tTop - 14, fill: '#fff', 'fill-opacity': 0.8 }, g);
      // state of matter strip
      A.pill(g, 470, 110, { solid: 'all solid (ice)', melting: 'melting: ice and water', liquid: 'all liquid', boiling: 'boiling: bubbles of steam' }[ph], { solid: '#1F6FB2', melting: '#0E7490', liquid: '#15803D', boiling: '#C2410C' }[ph]);
      var act = { solid: [1, 0, 0], melting: [1, 1, 0], liquid: [0, 1, 0], boiling: [0, 1, 1] }[ph];
      [['solid', '#1F6FB2'], ['liquid', '#0E7490'], ['gas', '#C2410C']].forEach(function (st, k) {
        var x = 410 + k * 60, y = 168, a = act[k];
        S('circle', { cx: x, cy: y, r: 22, fill: a ? st[1] : '#94a3b8', 'fill-opacity': a ? 1 : 0.25, stroke: a ? '#fff' : 'none', 'stroke-width': 2, filter: a ? 'url(#ll-shadow)' : null }, g);
        if (k === 0) S('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 4, fill: '#fff', 'fill-opacity': a ? 0.9 : 0.6, transform: 'rotate(12 ' + x + ' ' + y + ')' }, g);
        if (k === 1) S('path', { d: 'M' + x + ' ' + (y - 12) + 'q10 12 7 17a7 7 0 0 1 -14 0q-3 -5 7 -17z', fill: '#fff', 'fill-opacity': a ? 0.9 : 0.6 }, g);
        if (k === 2) { S('circle', { cx: x - 6, cy: y + 2, r: 6, fill: '#fff', 'fill-opacity': a ? 0.9 : 0.6 }, g); S('circle', { cx: x + 2, cy: y - 4, r: 7, fill: '#fff', 'fill-opacity': a ? 0.9 : 0.6 }, g); S('circle', { cx: x + 8, cy: y + 3, r: 5, fill: '#fff', 'fill-opacity': a ? 0.9 : 0.6 }, g); }
        vTxt(g, x, y + 38, st[0], { 'text-anchor': 'middle', class: 'label', style: 'font-size:11.5px;font-weight:' + (a ? 800 : 500) });
        if (k < 2) S('path', { d: 'M' + (x + 25) + ' ' + y + 'h9l-3 -3m3 3l-3 3', stroke: '#94a3b8', 'stroke-width': 1.5, fill: 'none' }, g);
      });
      A.stopwatch(g, 470, 300, s.t);
    },

    particles: {
      focus: { x: 200, y: 250, r: 24 },
      legend: [{ color: '#3b82c4', label: 'Water molecule (O blue, H white)' }, { color: '#94a3b8', label: 'Forces holding ice together' }],
      init: function (p, w, h, r) {
        var ps = [], cols = 8, rows = 6;
        for (var i = 0; i < cols * rows; i++) { var hx = 60 + (i % cols) * 32, hy = 110 + Math.floor(i / cols) * 30; ps.push({ hx: hx, hy: hy, x: hx, y: hy, a: r() * 6.28, gas: false, rot: (i % 2) * 3.14 + 1.57, ph: r() * 6.28 }); }
        return { ps: ps, r: r, tm: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var r = P.r, n = P.ps.length, liquid = Math.round(n * s.melted / M), gas = Math.round(n * s.boiled / M), dark = cDark(cs), ink = cInk(cs);
        var speed = 20 + Math.max(0, s.T + 20) * 1.3, ph = phase(s);
        P.tm += dt;
        // water / ice below the line, steam space above it
        var bg = g.createLinearGradient(0, 96, 0, h);
        bg.addColorStop(0, ph === 'solid' ? 'rgba(186,230,253,.35)' : 'rgba(96,165,250,.22)'); bg.addColorStop(1, ph === 'solid' ? 'rgba(186,230,253,.15)' : 'rgba(59,130,246,.12)');
        g.fillStyle = bg; g.fillRect(0, 96, w, h - 96);
        if (gas) { g.fillStyle = dark ? 'rgba(226,232,240,.05)' : 'rgba(226,232,240,.35)'; g.fillRect(0, 0, w, 96); }
        var states = P.ps.map(function (o, i) { return i < gas ? 'gas' : i < liquid ? 'liquid' : 'solid'; });
        // forces between neighbouring molecules in the ice lattice
        g.strokeStyle = dark ? 'rgba(148,163,184,.55)' : 'rgba(100,116,139,.55)'; g.lineWidth = 1.5; g.setLineDash([3, 3]);
        P.ps.forEach(function (o, i) {
          if (states[i] !== 'solid') return;
          [i + 1, i + 8].forEach(function (j) { if (j < n && states[j] === 'solid' && (j !== i + 1 || i % 8 !== 7)) { g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(P.ps[j].x, P.ps[j].y); g.stroke(); } });
        });
        g.setLineDash([]);
        P.ps.forEach(function (o, i) {
          var state = states[i];
          if (state === 'solid') {
            var amp = 1 + Math.max(0, s.T + 20) * 0.08;
            o.x = o.hx + Math.sin(P.tm * 23 + o.ph) * amp * 0.5; o.y = o.hy + Math.cos(P.tm * 19 + o.ph * 1.3) * amp * 0.5;
          } else {
            o.a += (r() - 0.5) * 0.8; var sp = state === 'gas' ? speed * 3 : speed;
            o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
            var top = state === 'gas' ? 8 : 100;
            if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < top || o.y > h - 8) o.a = -o.a;
            o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(top, Math.min(h - 8, o.y));
            if (state === 'liquid' && o.y < 100) o.y = 100;
            o.rot += dt * (state === 'gas' ? 6 : 2.5) * (i % 2 ? 1 : -1);
          }
          var al = state === 'gas' ? 0.75 : 1, ra = o.rot;
          [ra - 0.92, ra + 0.92].forEach(function (b) { cBall(g, o.x + Math.cos(b) * 7.5, o.y + Math.sin(b) * 7.5, 4, '#e2e8f0', al); });
          cBall(g, o.x, o.y, 7.5, '#3b82c4', al);
        });
        g.strokeStyle = dark ? 'rgba(148,163,184,.5)' : 'rgba(100,116,139,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 96); g.lineTo(w, 96); g.stroke();
        g.fillStyle = ink; g.font = '600 11px system-ui, sans-serif';
        if (gas) g.fillText('steam (gas)', 8, 18);
        g.fillText(ph === 'solid' ? 'ice (solid)' : ph === 'melting' ? 'ice + water' : 'water (liquid)', 8, h - 8);
        cLabel(g, w - 62, 18, reading(s.T).toFixed(1) + ' °C', '#fff', '#e23b3b');
        return ph === 'melting' || ph === 'boiling'
          ? 'The temperature stays the same: the energy is breaking the forces between molecules instead of making them move faster.'
          : ph === 'solid' ? 'In ice, molecules vibrate about fixed places. Heating makes them vibrate more, so the temperature rises.'
            : 'In liquid water, molecules slide past each other. Heating makes them move faster, so the temperature rises.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
