/* Lab: Exothermic and endothermic reactions.
 * 25 cm3 of liquid in a cup, room temperature 20 degC. A reactant is added at t = 0 and the temperature is read for 2 minutes.
 * Illustrative final temperature changes in an insulated cup with a lid (dT, degC):
 *   HCl + NaOH (1 mol/dm3 each) +6.5 · Mg ribbon + HCl +11 · Zn powder + CuSO4 +9
 *   citric acid + sodium hydrogencarbonate -5 · ammonium chloride dissolving -6 · ammonium nitrate dissolving -8
 * Temperature approaches the change exponentially (time constant 15 s). "Two spatulas" doubles dT for the solid reactions
 * (the liquid ones use a fixed 25 cm3). In a glass beaker 30% of the change is lost and the liquid drifts back towards
 * room temperature (cooling constant 0.004 per s). Thermometer reads to 0.5 degC.
 */
(function (root) {
  'use strict';
  var RX = {
    neut: { name: 'Hydrochloric acid + sodium hydroxide', short: 'HCl + NaOH', dT: 6.5, solid: false, gas: false, col: '#e8f1fb', eq: 'acid + alkali → salt + water' },
    mg: { name: 'Magnesium + hydrochloric acid', short: 'Mg + HCl', dT: 11, solid: true, gas: true, col: '#e8f1fb', eq: 'magnesium + hydrochloric acid → magnesium chloride + hydrogen' },
    zn: { name: 'Zinc powder + copper sulfate', short: 'Zn + CuSO₄', dT: 9, solid: true, gas: false, col: '#5aa3e6', eq: 'zinc + copper sulfate → zinc sulfate + copper' },
    citric: { name: 'Citric acid + sodium hydrogencarbonate', short: 'Citric + NaHCO₃', dT: -5, solid: true, gas: true, col: '#f3f7e8', eq: 'citric acid + sodium hydrogencarbonate → sodium citrate + water + carbon dioxide' },
    nh4cl: { name: 'Ammonium chloride dissolving', short: 'NH₄Cl in water', dT: -6, solid: true, gas: false, col: '#eef4fa', eq: 'ammonium chloride(s) → ammonium chloride(aq)' },
    nh4no3: { name: 'Ammonium nitrate dissolving', short: 'NH₄NO₃ in water', dT: -8, solid: true, gas: false, col: '#eef4fa', eq: 'ammonium nitrate(s) → ammonium nitrate(aq)' }
  };
  var ROOM = 20, TAU = 15, COOL = 0.004;
  function change(rx, amount, cup) {
    var R = RX[rx], d = R.dT * (R.solid && amount === '2' ? 2 : 1);
    return cup === 'glass' ? d * 0.7 : d;
  }
  // temperature at time t (s)
  function temp(rx, amount, cup, t) {
    var d = change(rx, amount, cup), rise = d * (1 - Math.exp(-t / TAU));
    if (cup === 'glass') rise *= Math.exp(-COOL * t);
    return ROOM + rise;
  }
  var MODEL = { RX: RX, change: change, temp: temp, ROOM: ROOM };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function half(v) { return Math.round(v * 2) / 2; }

  /* ---------- drawing helpers (visual only) ---------- */
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function grad(d, id, stops, x2, y2, radial) {
    var e = radial ? S('radialGradient', { id: id, cx: radial[0], cy: radial[1], r: radial[2] }, d)
      : S('linearGradient', { id: id, x1: 0, y1: 0, x2: x2 == null ? 0 : x2, y2: y2 == null ? 1 : y2 }, d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, e); });
  }
  function txt(g, x, y, t, attrs) { var e = S('text', Object.assign({ x: x, y: y }, attrs || {}), g); e.textContent = t; return e; }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255];
    return 'rgb(' + c.map(function (v) { return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); }).join(',') + ')';
  }
  function ball(g, x, y, r, col, glow) {
    var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
    gr.addColorStop(0, shade(col, 0.65)); gr.addColorStop(0.55, col); gr.addColorStop(1, shade(col, -0.4));
    if (glow) { g.shadowColor = col; g.shadowBlur = glow; }
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    if (glow) g.shadowBlur = 0;
  }

  root.LLLab.register('exo-endo', {
    title: 'Exothermic and endothermic reactions',
    mode: 'timed', maxTime: 120, recordOnDone: true,
    controls: [
      { id: 'rx', label: 'Reaction', type: 'select', value: 'neut', options: Object.keys(RX).map(function (k) { return { v: k, label: RX[k].name }; }) },
      { id: 'amount', label: 'Amount of solid', type: 'select', value: '1', options: [{ v: '1', label: 'One spatula' }, { v: '2', label: 'Two spatulas' }] },
      { id: 'cup', label: 'Container', type: 'select', value: 'poly', options: [{ v: 'poly', label: 'Polystyrene cup with lid' }, { v: 'glass', label: 'Glass beaker' }] }
    ],
    tiles: ['T0', 'T', 'dT'],
    init: function () { return { t: 0, lo: ROOM, hi: ROOM }; },
    step: function (s, dt, p) {
      var t = s.t + dt, T = temp(p.rx, p.amount, p.cup, t);
      return { t: t, lo: Math.min(s.lo, T), hi: Math.max(s.hi, T) };
    },
    readings: function (s, p) {
      var exo = RX[p.rx].dT > 0, ext = half(exo ? s.hi : s.lo), d = Math.round((ext - ROOM) * 10) / 10;
      return { rx: RX[p.rx].short, amount: RX[p.rx].solid ? p.amount : '–', cup: p.cup === 'poly' ? 'polystyrene' : 'glass', time: Math.round(s.t),
        T0: ROOM, T: half(temp(p.rx, p.amount, p.cup, s.t)), dT: d,
        type: s.t < 5 ? '' : d > 0 ? 'exothermic' : d < 0 ? 'endothermic' : 'no change',
        rise: d > 0 ? d : 0, fall: d < 0 ? -d : 0 };
    },
    readoutText: function (r) { return 'Time: ' + r.time + ' s  ·  Temperature: ' + r.T.toFixed(1) + ' °C' + (r.type ? '  ·  ' + r.type : ''); },
    columns: [{ key: 'rx', label: 'Reaction' }, { key: 'amount', label: 'Spatulas' }, { key: 'cup', label: 'Container' }, { key: 'T0', label: 'Start temp (°C)', dp: 1 }, { key: 'T', label: 'Final temp (°C)', dp: 1 }, { key: 'dT', label: 'Biggest change (°C)', dp: 1 }, { key: 'type', label: 'Exo or endo?' }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Temperature change', yLabel: 'Biggest change in temperature (°C)', yMax: 25,
      bars: [{ key: 'rise', label: 'Rise (exothermic)' }, { key: 'fall', label: 'Fall (endothermic)' }],
      series: function (p) { return RX[p.rx].short + (RX[p.rx].solid && p.amount === '2' ? ' ×2' : '') + (p.cup === 'glass' ? ' (glass)' : ''); } },
    notes: 'Illustrative temperature changes. Exothermic reactions transfer energy to the surroundings, so the thermometer rises; endothermic ones take energy in, so it falls. A polystyrene cup with a lid loses less energy than a glass beaker, so it gives a bigger, steadier reading.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, R = RX[p.rx], T = temp(p.rx, p.amount, p.cup, s.t), d = T - ROOM, cx = 250, on = s.t > 0, i, dark = isDark();
      var clk = c.clock || 0, tb = c.running ? (clk || s.t) : s.t, hot = d > 0.3, cold = d < -0.3, mag = Math.min(1, Math.abs(d) / 14);
      var active = on ? Math.exp(-s.t / 30) : 0;
      var dd = S('defs', null, g);
      grad(dd, 'ee-wall', [[0, dark ? '#1c2c47' : '#ffffff', dark ? 0.5 : 0.75], [1, dark ? '#1c2c47' : '#e9f0f8', 0.1]]);
      grad(dd, 'ee-aura', [[0, hot ? '#ff7a2f' : '#5cc8ff', 0.55], [0.6, hot ? '#ffb347' : '#a5e3ff', 0.18], [1, hot ? '#ffb347' : '#a5e3ff', 0]], null, null, [0.5, 0.5, 0.5]);
      grad(dd, 'ee-cup', [[0, '#e9e6da'], [0.25, '#ffffff'], [0.7, '#f6f4ec'], [1, '#d9d5c6']], 1, 0);
      grad(dd, 'ee-case', [[0, d > 0.3 ? '#9f2424' : d < -0.3 ? '#2546a3' : '#3a4a60'], [1, d > 0.3 ? '#5c1010' : d < -0.3 ? '#15275e' : '#141c28']]);
      grad(dd, 'ee-watch', [[0, '#334155'], [1, '#111827']]);
      // ---- backdrop: wall, room thermometer display
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#ee-wall)' }, g);
      for (var ty = 0; ty < 360; ty += 36) for (var tx = (ty / 36) % 2 ? -36 : 0; tx < 640; tx += 72) S('rect', { x: tx + 2, y: ty + 2, width: 68, height: 32, rx: 3, fill: 'none', stroke: dark ? '#8fb0dd' : '#a9c1da', 'stroke-opacity': 0.16 }, g);
      S('rect', { x: 22, y: 26, width: 96, height: 54, rx: 10, fill: dark ? '#0f172a' : '#ffffff', stroke: dark ? '#334155' : '#cbd5e1', filter: 'url(#ll-shadow)' }, g);
      txt(g, 70, 44, 'ROOM', { 'text-anchor': 'middle', style: 'font-size:10px;font-weight:800;letter-spacing:1px;fill:' + (dark ? '#94a3b8' : '#64748b') });
      txt(g, 70, 68, ROOM + ' °C', { 'text-anchor': 'middle', style: 'font-size:19px;font-weight:800;fill:' + (dark ? '#e2e8f0' : '#0f172a') });
      // heat (or cold) aura around the cup: size from the temperature change
      if (hot || cold) S('ellipse', { cx: cx, cy: 290, rx: 110 + 60 * mag, ry: 90 + 40 * mag, fill: 'url(#ee-aura)', opacity: 0.35 + 0.65 * mag }, g);
      A.bench(g);
      [[cx, 80], [525, 64]].forEach(function (sh) { S('ellipse', { cx: sh[0], cy: 362, rx: sh[1], ry: 5, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.14 }, g); });
      // energy arrows: out of the cup for exothermic, into it for endothermic; length from the change
      if (on && (hot || cold)) {
        var len = 12 + 26 * mag;
        for (i = 0; i < 8; i++) {
          var an = -Math.PI * (0.08 + i * 0.12), u = clk ? (tb * 0.6 + i * 0.13) % 1 : 0.5;
          var r0 = hot ? 96 + u * 30 : 150 - u * 30, x1 = cx + Math.cos(an) * r0 * 1.15, y1 = 300 + Math.sin(an) * r0 * 0.9;
          var dir = hot ? 1 : -1, x2 = x1 + Math.cos(an) * len * dir * 1.15, y2 = y1 + Math.sin(an) * len * dir * 0.9;
          var a2 = Math.atan2(y2 - y1, x2 - x1), colA = hot ? '#e8553d' : '#3b82c4', opA = (0.35 + 0.65 * Math.sin(u * Math.PI)) * (0.4 + 0.6 * Math.max(active, 0.25));
          S('path', { d: 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'M' + (x2 - 7 * Math.cos(a2 - 0.5)).toFixed(1) + ' ' + (y2 - 7 * Math.sin(a2 - 0.5)).toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'L' + (x2 - 7 * Math.cos(a2 + 0.5)).toFixed(1) + ' ' + (y2 - 7 * Math.sin(a2 + 0.5)).toFixed(1),
            fill: 'none', stroke: colA, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: opA }, g);
        }
      }
      // ---- the cup
      var surfY = p.cup === 'poly' ? 268 : 358 - 4 - 116 * 0.55;
      function surface(xl, xr, y) {
        var dPath = '';
        for (var k = 0; k <= 12; k++) { var x = xl + (xr - xl) * k / 12; dPath += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + Math.sin(x * 0.12 + clk * 3) * (clk ? 1.1 : 0.4) * (1 + (R.gas && on ? active * 2 : 0))).toFixed(1); }
        S('path', { d: dPath, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.75 }, g);
      }
      function contents() {
        if (on && R.gas) A.bubbles(g, { x0: cx - 45, x1: cx + 45, y0: 345, y1: surfY + 6, n: Math.round(4 + 14 * Math.exp(-s.t / 40)), t: tb, seed: 3 });
        if (on && p.rx === 'zn') S('ellipse', { cx: cx, cy: 346, rx: 40, ry: 5, fill: '#b5652d', 'fill-opacity': Math.min(0.9, s.t / 60) }, g);
        if (on && R.solid && p.rx !== 'mg') {
          var k = Math.exp(-s.t / 25), rp = LLLab.rng(4);
          S('ellipse', { cx: cx, cy: 347, rx: 34 * k, ry: 4 * k, fill: '#fff', stroke: '#ccc' }, g);
          for (var j = 0; j < Math.round(14 * k); j++) S('circle', { cx: cx - 30 * k + rp() * 60 * k, cy: 343 - rp() * 30 * (1 - k) - Math.abs(Math.sin(clk + j)) * 3, r: 1.2 + rp(), fill: '#fff', 'fill-opacity': 0.8 }, g);
        }
        if (on && p.rx === 'mg') { var w = 40 * Math.max(0, 1 - s.t / 90); if (w > 1) { S('rect', { x: cx - w / 2, y: 330, width: w, height: 4.5, rx: 2, fill: 'url(#ll-metal)', stroke: '#777', 'stroke-width': 0.8 }, g); } }
      }
      if (p.cup === 'poly') {
        S('path', { d: 'M' + (cx - 70) + ' 230L' + (cx - 54) + ' 358H' + (cx + 54) + 'L' + (cx + 70) + ' 230z', fill: 'url(#ee-cup)', stroke: '#d9d6c9', 'stroke-width': 2 }, g);
        A.liquid(g, 'M' + (cx - 62) + ' 268H' + (cx + 62) + 'L' + (cx + 54) + ' 350H' + (cx - 54) + 'z', R.col, 0.85, cx, 268, 60);
        surface(cx - 61, cx + 61, 268);
        contents();
        // foam beads texture on the cup wall (drawn over the bottom band so the cup looks solid)
        var rb = LLLab.rng(9);
        for (var k = 0; k < 30; k++) { var yy = 236 + rb() * 118, half2 = 70 - (yy - 230) * 16 / 128; S('circle', { cx: cx - half2 + 4 + rb() * 6, cy: yy, r: 1.6, fill: '#d6d2c2', 'fill-opacity': 0.6 }, g); S('circle', { cx: cx + half2 - 4 - rb() * 6, cy: yy, r: 1.6, fill: '#d6d2c2', 'fill-opacity': 0.6 }, g); }
        S('path', { d: 'M' + (cx - 60) + ' 240L' + (cx - 47) + ' 350', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-opacity': 0.8 }, g);
        S('rect', { x: cx - 78, y: 218, width: 156, height: 14, rx: 7, fill: '#f6f4ec', stroke: '#d9d6c9' }, g);
        S('rect', { x: cx - 74, y: 220, width: 148, height: 3, rx: 1.5, fill: '#fff' }, g);
        S('ellipse', { cx: cx + 30, cy: 225, rx: 8, ry: 4, fill: '#cfcabb' }, g);
      } else {
        A.beaker(g, { x: cx, y: 358, w: 130, h: 130, level: 0.55, col: R.col, op: 0.85, inside: function () { surface(cx - 61, cx + 61, surfY); contents(); } });
      }
      // condensation on a cold container, faint shimmer of hot air above a hot one
      if (cold && on) { var rc = LLLab.rng(21); for (i = 0; i < Math.round(24 * mag); i++) { var cy2 = 250 + rc() * 100, side = rc() < 0.5 ? -1 : 1; S('ellipse', { cx: cx + side * (60 - (cy2 - 240) * 0.1) + side * rc() * 4, cy: cy2 + (clk * (2 + rc() * 4)) % 8, rx: 1.6, ry: 2.2, fill: '#e0f2fe', stroke: '#7dd3fc', 'stroke-width': 0.6 }, g); } }
      if (hot && on) for (i = 0; i < 3; i++) { var hx = cx - 40 + i * 40, hph = clk * 1.2 + i; S('path', { d: 'M' + hx + ' 214q' + (6 * Math.sin(hph)) + ' -14 0 -28t0 -28', fill: 'none', stroke: '#fb923c', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0.35 * mag + 0.1 }, g); }
      A.thermometer(g, cx + 30, 110, 340, (T + 10) / 50, T.toFixed(1) + ' °C');
      S('rect', { x: cx + 27, y: 116, width: 1.6, height: 210, fill: '#fff', 'fill-opacity': 0.8 }, g);
      // ---- meter showing the change
      S('rect', { x: 440, y: 120, width: 170, height: 86, rx: 14, fill: 'url(#ee-case)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 444, y: 123, width: 162, height: 5, rx: 2.5, fill: '#fff', 'fill-opacity': 0.14 }, g);
      S('rect', { x: 450, y: 130, width: 150, height: 48, rx: 8, fill: '#0f1a12' }, g);
      S('rect', { x: 452, y: 132, width: 146, height: 16, rx: 7, fill: '#fff', 'fill-opacity': 0.05 }, g);
      txt(g, 525, 162, (d >= 0 ? '+' : '') + d.toFixed(1) + ' °C', { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:22px' });
      txt(g, 525, 196, 'change from 20 °C', { 'text-anchor': 'middle', style: 'fill:#e2e8f0;font-size:11.5px;font-weight:700' });
      A.tag(g, cx - 40, 300, 120, 200, R.short, '#7E22CE');
      if (!on) A.pill(g, 525, 250, 'Press Start to add the reactant', '#1F6FB2');
      else A.pill(g, 525, 250, hot ? '🔥 gives out heat: exothermic' : cold ? '❄️ takes in heat: endothermic' : 'watch the thermometer…', hot ? '#B91C1C' : cold ? '#1F6FB2' : '#475569');
      // ---- stopwatch
      var st = Math.min(120, s.t), mm = Math.floor(st / 60), ss = Math.floor(st % 60);
      S('rect', { x: 517, y: 286, width: 16, height: 9, rx: 2, fill: '#475569' }, g);
      S('rect', { x: 465, y: 294, width: 120, height: 64, rx: 18, fill: 'url(#ee-watch)', stroke: '#64748b', 'stroke-width': 1.2 }, g);
      S('rect', { x: 475, y: 304, width: 100, height: 40, rx: 9, fill: '#0f1a12' }, g);
      S('path', { d: 'M475 348h' + (100 * st / 120), stroke: '#9ff5c1', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.7 }, g);
      txt(g, 525, 332, mm + ':' + (ss < 10 ? '0' : '') + ss, { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:22px' });
    },

    particles: {
      focus: { x: 250, y: 300, r: 24 },
      title: 'Energy in and out',
      legend: [{ color: '#e8553d', label: 'Energy given out to the surroundings' }, { color: '#3b82c4', label: 'Energy taken in from the surroundings' }],
      init: function (p, w, h, r) {
        var water = [];
        for (var i = 0; i < 30; i++) { var a = r() * 6.283, d = 92 + r() * 80; water.push({ x: w / 2 + Math.cos(a) * d * 1.15, y: h / 2 + Math.sin(a) * d * 0.85, ph: r() * 6.283 }); }
        return { r: r, arrows: [], acc: 0, water: water, tt: 0 };
      },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var exo = RX[p.rx].dT > 0, active = s.t > 0 && s.t < 90, cx = w / 2, cy = h / 2, dark = isDark();
        var T = temp(p.rx, p.amount, p.cup, s.t), warm = Math.max(0, Math.min(1, (T - 8) / 26));
        P.tt += dt;
        // the surroundings (water) glow warmer or cooler with the temperature
        var bg = g.createRadialGradient(cx, cy, 60, cx, cy, 220);
        bg.addColorStop(0, 'rgba(0,0,0,0)');
        bg.addColorStop(1, 'rgba(' + Math.round(60 + 190 * warm) + ',' + Math.round(140 - 40 * warm) + ',' + Math.round(240 - 190 * warm) + ',' + (dark ? 0.32 : 0.22) + ')');
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        var amp = 0.8 + warm * 3.2, wc = 'rgb(' + Math.round(90 + 150 * warm) + ',' + Math.round(150 - 40 * warm) + ',' + Math.round(230 - 160 * warm) + ')';
        var wcHex = '#' + [90 + 150 * warm, 150 - 40 * warm, 230 - 160 * warm].map(function (v) { var hx = Math.round(v).toString(16); return hx.length < 2 ? '0' + hx : hx; }).join('');
        P.water.forEach(function (o, i) {
          var x = o.x + Math.sin(P.tt * (6 + warm * 10) + o.ph) * amp, y = o.y + Math.cos(P.tt * (7 + warm * 9) + o.ph * 1.3) * amp;
          ball(g, x - 4, y + 3, 2.6, '#e8eef5'); ball(g, x + 4, y + 3, 2.6, '#e8eef5'); ball(g, x, y, 5, wcHex);
        });
        // reacting particles in the middle
        g.fillStyle = dark ? 'rgba(167,139,250,0.14)' : 'rgba(126,34,206,0.08)'; g.beginPath(); g.arc(cx, cy, 70, 0, 6.283); g.fill();
        g.strokeStyle = dark ? 'rgba(196,181,253,0.5)' : 'rgba(126,34,206,0.35)'; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.beginPath(); g.arc(cx, cy, 70, 0, 6.283); g.stroke(); g.setLineDash([]);
        var shake = active ? 2.5 : 0.8;
        for (var k = 0; k < 7; k++) {
          var ak = k * 0.8976 + P.tt * 0.4, rk = k ? 30 : 0;
          ball(g, cx + Math.cos(ak) * rk + Math.sin(P.tt * 17 + k) * shake, cy - 6 + Math.sin(ak) * rk * 0.8 + Math.cos(P.tt * 15 + k) * shake, k % 2 ? 8 : 10, k % 2 ? '#a78bfa' : '#94a3b8');
        }
        g.fillStyle = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#334'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
        g.fillText('reacting particles', cx, cy + 52);
        if (active) { P.acc += dt * 6 * Math.exp(-s.t / 30); while (P.acc > 1) { P.acc -= 1; P.arrows.push({ a: P.r() * 6.283, d: 0 }); } }
        P.arrows = P.arrows.filter(function (a) {
          a.d += dt * 60; var r0 = exo ? 75 + a.d : 180 - a.d; if (r0 < 75 || r0 > 180) return false;
          var x = cx + Math.cos(a.a) * r0, y = cy + Math.sin(a.a) * r0, dir = exo ? 1 : -1, ex = x + Math.cos(a.a) * 16 * dir, ey = y + Math.sin(a.a) * 16 * dir;
          var col = exo ? '#e8553d' : '#3b82c4';
          g.shadowColor = col; g.shadowBlur = 8; g.strokeStyle = col; g.lineWidth = 3.5; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
          g.beginPath(); g.moveTo(ex - Math.cos(a.a - 0.5) * 7 * dir, ey - Math.sin(a.a - 0.5) * 7 * dir); g.lineTo(ex, ey); g.lineTo(ex - Math.cos(a.a + 0.5) * 7 * dir, ey - Math.sin(a.a + 0.5) * 7 * dir); g.stroke();
          g.shadowBlur = 0;
          return true;
        });
        g.textAlign = 'left';
        return RX[p.rx].eq + '. ' + (exo ? 'Exothermic: energy is transferred to the surroundings, so the temperature rises.' : 'Endothermic: energy is taken in from the surroundings, so the temperature falls.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
