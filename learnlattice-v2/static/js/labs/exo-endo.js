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

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, R = RX[p.rx], T = temp(p.rx, p.amount, p.cup, s.t), d = T - ROOM, cx = 250, on = s.t > 0;
      A.bench(g);
      if (p.cup === 'poly') {
        S('path', { d: 'M' + (cx - 70) + ' 230L' + (cx - 54) + ' 358H' + (cx + 54) + 'L' + (cx + 70) + ' 230z', fill: '#fbfbf7', stroke: '#d9d6c9', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
        A.liquid(g, 'M' + (cx - 62) + ' 268H' + (cx + 62) + 'L' + (cx + 54) + ' 350H' + (cx - 54) + 'z', R.col, 0.85, cx, 268, 60);
        for (var k = 0; k < 6; k++) S('line', { x1: cx - 66 + k * 2.6, y1: 236 + k * 20, x2: cx + 66 - k * 2.6, y2: 236 + k * 20, stroke: '#ece8da', 'stroke-width': 1 }, g);
        S('rect', { x: cx - 78, y: 220, width: 156, height: 12, rx: 6, fill: '#f1efe6', stroke: '#d9d6c9' }, g);
      } else {
        A.beaker(g, { x: cx, y: 358, w: 130, h: 130, level: 0.55, col: R.col, op: 0.85 });
      }
      if (on && R.gas) A.bubbles(g, { x0: cx - 45, x1: cx + 45, y0: 345, y1: 275, n: Math.round(4 + 14 * Math.exp(-s.t / 40)), t: s.t, seed: 3 });
      if (on && p.rx === 'zn') S('ellipse', { cx: cx, cy: 346, rx: 40, ry: 5, fill: '#b5652d', 'fill-opacity': Math.min(0.9, s.t / 60) }, g);
      if (on && R.solid && p.rx !== 'mg') S('ellipse', { cx: cx, cy: 347, rx: 34 * Math.exp(-s.t / 25), ry: 4 * Math.exp(-s.t / 25), fill: '#fff', stroke: '#ccc' }, g);
      if (on && p.rx === 'mg') { var w = 40 * Math.max(0, 1 - s.t / 90); if (w > 1) S('rect', { x: cx - w / 2, y: 330, width: w, height: 4, rx: 2, fill: '#c9ccd1', stroke: '#888' }, g); }
      A.thermometer(g, cx + 30, 110, 340, (T + 10) / 50, T.toFixed(1) + ' °C');
      A.meter(g, { x: 440, y: 120, w: 170, text: (d >= 0 ? '+' : '') + d.toFixed(1) + ' °C', label: 'change from 20 °C', col: d > 0.3 ? '#7f1d1d' : d < -0.3 ? '#1e3a8a' : '#1d2735' });
      A.tag(g, cx - 40, 300, 120, 200, R.short, '#7E22CE');
      if (!on) A.pill(g, 525, 250, 'Press Start to add the reactant', '#1F6FB2');
      else A.pill(g, 525, 250, d > 0.3 ? '🔥 gives out heat: exothermic' : d < -0.3 ? '❄️ takes in heat: endothermic' : 'watch the thermometer…', d > 0.3 ? '#B91C1C' : d < -0.3 ? '#1F6FB2' : '#475569');
      A.stopwatch(g, 525, 358, Math.min(120, s.t));
    },

    particles: {
      focus: { x: 250, y: 300, r: 24 },
      title: 'Energy in and out',
      legend: [{ color: '#e8553d', label: 'Energy given out to the surroundings' }, { color: '#3b82c4', label: 'Energy taken in from the surroundings' }],
      init: function (p, w, h, r) { return { r: r, arrows: [], acc: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var exo = RX[p.rx].dT > 0, active = s.t > 0 && s.t < 90, cx = w / 2, cy = h / 2;
        g.fillStyle = 'rgba(140,170,200,.18)'; g.beginPath(); g.arc(cx, cy, 70, 0, 6.283); g.fill();
        g.fillStyle = '#334'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('reacting particles', cx, cy + 4);
        if (active) { P.acc += dt * 6 * Math.exp(-s.t / 30); while (P.acc > 1) { P.acc -= 1; P.arrows.push({ a: P.r() * 6.283, d: 0 }); } }
        P.arrows = P.arrows.filter(function (a) {
          a.d += dt * 60; var r0 = exo ? 75 + a.d : 180 - a.d; if (r0 < 75 || r0 > 180) return false;
          var x = cx + Math.cos(a.a) * r0, y = cy + Math.sin(a.a) * r0, dir = exo ? 1 : -1;
          g.strokeStyle = exo ? '#e8553d' : '#3b82c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a.a) * 14 * dir, y + Math.sin(a.a) * 14 * dir); g.stroke();
          return true;
        });
        g.textAlign = 'left';
        return RX[p.rx].eq + '. ' + (exo ? 'Exothermic: energy is transferred to the surroundings, so the temperature rises.' : 'Endothermic: energy is taken in from the surroundings, so the temperature falls.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
