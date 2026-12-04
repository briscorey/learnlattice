/* Lab: Neutralisation and indicators.
 * 25.0 cm3 hydrochloric acid in a conical flask; 0.10 mol/dm3 sodium hydroxide added from a burette.
 * pH from strong acid / strong base with water's self-ionisation (Kw = 1.0e-14 at 25 degC):
 *   d = (n(H+) - n(OH-)) / V_total ;  [H+] = (d + sqrt(d^2 + 4Kw)) / 2 ;  pH = -log10[H+]
 * Indicator colours are typical chart colours; real colours vary by brand and lighting.
 */
(function (root) {
  'use strict';
  var KW = 1e-14, VA = 25.0, CB = 0.10, BURETTE = 50;
  function pH(ca, vb) {
    var nH = ca * VA / 1000, nOH = CB * vb / 1000, V = (VA + vb) / 1000;
    var d = (nH - nOH) / V, h = (d + Math.sqrt(d * d + 4 * KW)) / 2;
    return -Math.log10(h);
  }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(stops, x) {
    if (x <= stops[0][0]) return stops[0].slice(1);
    for (var i = 1; i < stops.length; i++) if (x <= stops[i][0]) {
      var a = stops[i - 1], b = stops[i], f = (x - a[0]) / (b[0] - a[0]), ca = hex(a[1]), cb = hex(b[1]);
      return ['rgb(' + ca.map(function (v, j) { return Math.round(v + (cb[j] - v) * f); }).join(',') + ')', f < 0.5 ? a[2] : b[2]];
    }
    return stops[stops.length - 1].slice(1);
  }
  var INDICATORS = {
    universal: { label: 'Universal indicator', stops: [[0, '#b5162b', 'red'], [2, '#e23b2a', 'red'], [3, '#ef6a22', 'orange'], [4, '#f49a1e', 'orange'], [5, '#f6c61f', 'yellow'], [6, '#e9de2a', 'yellow'], [7, '#4caf3d', 'green'], [8, '#2a9d8f', 'blue-green'], [9, '#2b6cb0', 'blue'], [10, '#283f9a', 'dark blue'], [11, '#3b2a8c', 'indigo'], [12, '#5b2a8c', 'purple'], [14, '#6d2a86', 'purple']] },
    litmus: { label: 'Litmus', stops: [[0, '#d0363a', 'red'], [4.5, '#d0363a', 'red'], [6.4, '#7a4aa0', 'purple'], [8.3, '#3b5fb5', 'blue'], [14, '#3b5fb5', 'blue']] },
    phenolphthalein: { label: 'Phenolphthalein', stops: [[0, '#f4f7fb', 'colourless'], [8.2, '#f4f7fb', 'colourless'], [9, '#f2a6cf', 'pale pink'], [10, '#d6338a', 'pink'], [14, '#d6338a', 'pink']] },
    cabbage: { label: 'Red cabbage', stops: [[0, '#c21e4a', 'red'], [2, '#c21e4a', 'red'], [4, '#b4377f', 'pink'], [6, '#7b3f9e', 'purple'], [7, '#6a4ab0', 'violet'], [8, '#3f62b5', 'blue'], [9, '#2f7f9a', 'blue-green'], [10, '#3c9a4a', 'green'], [12, '#9bbf2a', 'yellow-green'], [13, '#d7c22a', 'yellow'], [14, '#d7c22a', 'yellow']] }
  };
  function colour(ind, ph) { return mix(INDICATORS[ind].stops, ph); }
  var MODEL = { pH: pH, colour: colour, INDICATORS: INDICATORS, VA: VA, CB: CB, BURETTE: BURETTE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var ADD = { add5: 5, add1: 1, addDrop: 0.05 };

  root.LLLab.register('neutralisation', {
    title: 'Neutralisation: adding alkali to acid',
    mode: 'steps',
    controls: [
      { id: 'ind', label: 'Indicator in the flask', type: 'select', value: 'universal', options: [
        { v: 'universal', label: 'Universal indicator' }, { v: 'litmus', label: 'Litmus' }, { v: 'phenolphthalein', label: 'Phenolphthalein' }, { v: 'cabbage', label: 'Red cabbage extract' }] },
      { id: 'ca', label: 'Hydrochloric acid in the flask (25.0 cm³)', type: 'select', value: '0.10', options: [
        { v: '0.10', label: '0.10 mol/dm³' }, { v: '0.20', label: '0.20 mol/dm³' }] }
    ],
    actions: [{ id: 'add5', label: 'Add 5 cm³' }, { id: 'add1', label: 'Add 1 cm³' }, { id: 'addDrop', label: 'Add 1 drop' }],
    init: function () { return { vb: 0 }; },
    act: function (s, id) { return { vb: Math.min(BURETTE, Math.round((s.vb + ADD[id]) * 100) / 100) }; },
    readings: function (s, p) {
      var ph = pH(+p.ca, s.vb), c = colour(p.ind, ph);
      return { ind: INDICATORS[p.ind].label, vb: s.vb, ph: Math.round(ph * 100) / 100, col: c[1] };
    },
    readoutText: function (r) { return 'NaOH added: ' + r.vb.toFixed(2) + ' cm³  ·  pH meter: ' + r.ph.toFixed(2) + '  ·  Colour: ' + r.col; },
    columns: [{ key: 'ind', label: 'Indicator' }, { key: 'vb', label: 'NaOH added (cm³)', dp: 2 }, { key: 'ph', label: 'pH', dp: 2 }, { key: 'col', label: 'Colour' }],
    graph: { x: 'vb', y: 'ph', xLabel: 'Volume of sodium hydroxide added (cm³)', yLabel: 'pH', xMax: function () { return 50; }, yMax: function () { return 14; },
      series: function (p) { return p.ca + ' mol/dm³ HCl, ' + INDICATORS[p.ind].label.toLowerCase(); } },
    notes: 'Model: strong acid and strong alkali at 25 °C, pH meter read to 2 decimal places. Indicator colours follow typical charts; real colours vary with the brand, the amount of indicator and the light. Neutral (pH 7) is reached at 25.0 cm³ for 0.10 mol/dm³ acid and 50.0 cm³ for 0.20 mol/dm³.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var ph = pH(+p.ca, s.vb), col = colour(p.ind, ph)[0];
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      // stand
      S('rect', { x: 120, y: 350, width: 150, height: 12, rx: 2, class: 'metal' }, g);
      S('rect', { x: 128, y: 20, width: 7, height: 330, class: 'metal' }, g);
      S('rect', { x: 132, y: 92, width: 74, height: 6, class: 'metal' }, g);
      // burette 0-50 cm3, read top to bottom
      var bx = 206, by = 26, bh = 190;
      S('rect', { x: bx - 9, y: by, width: 18, height: bh, rx: 3, class: 'glass' }, g);
      var lvl = by + 6 + s.vb / BURETTE * (bh - 12);
      S('rect', { x: bx - 7, y: lvl, width: 14, height: by + bh - lvl - 2, fill: '#cfe3f5', 'fill-opacity': 0.8 }, g);
      for (var v = 0; v <= 50; v += 5) {
        var y = by + 6 + v / BURETTE * (bh - 12);
        S('line', { x1: bx + 9, x2: bx + (v % 10 ? 15 : 21), y1: y, y2: y, stroke: 'var(--lab-muted)' }, g);
        if (v % 10 === 0) S('text', { x: bx + 26, y: y + 4, class: 'label' }, g).textContent = v;
      }
      S('path', { d: 'M' + (bx - 9) + ' ' + (by + bh) + 'l5 22h8l5 -22', class: 'glass' }, g);
      S('rect', { x: bx - 14, y: by + bh + 8, width: 28, height: 6, rx: 2, class: 'metal' }, g);
      S('line', { x1: bx, x2: bx, y1: by + bh + 22, y2: by + bh + 34, stroke: 'var(--lab-glass)', 'stroke-width': 2.5 }, g);
      S('text', { x: 118, y: by + 150, class: 'label', 'text-anchor': 'end' }, g).textContent = 'Burette: NaOH';
      S('text', { x: 118, y: by + 166, class: 'label', 'text-anchor': 'end' }, g).textContent = '0.10 mol/dm³';
      // flask with coloured solution
      var fx = bx, top = 262, bot = 352;
      var fill = 0.35 + s.vb / BURETTE * 0.25, lv = bot - 8 - fill * 60, wl = 16 + Math.max(0, lv - (top + 12)) * (52 / 68) - 2;
      S('path', { d: 'M' + (fx - wl) + ' ' + lv + 'L' + (fx - 64) + ' ' + (bot - 4) + 'q-2 6 6 6h116q8 0 6-6L' + (fx + wl) + ' ' + lv + 'z', fill: col, 'fill-opacity': p.ind === 'phenolphthalein' && ph < 8.2 ? 0.25 : 0.85, stroke: 'none' }, g);
      S('path', { d: 'M' + (fx - 16) + ' ' + top + 'v12l-52 68q-6 12 8 12h120q14 0 8-12l-52-68v-12', class: 'glass' }, g);
      // pH meter
      S('rect', { x: 430, y: 140, width: 160, height: 110, rx: 12, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('rect', { x: 446, y: 160, width: 128, height: 52, rx: 6, class: 'lcd' }, g);
      S('text', { x: 510, y: 196, class: 'lcd-text', 'text-anchor': 'middle' }, g).textContent = ph.toFixed(2);
      S('text', { x: 510, y: 236, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'pH meter';
      S('path', { d: 'M440 250C380 300 300 230 ' + (fx + 30) + ' 300', fill: 'none', stroke: 'var(--lab-muted)', 'stroke-width': 2 }, g);
      S('rect', { x: fx + 26, y: 270, width: 6, height: 62, rx: 3, fill: 'var(--lab-muted)' }, g);
      // colour swatch + scale
      var sx = 420, sy = 300;
      S('text', { x: sx, y: sy - 8, class: 'label' }, g).textContent = INDICATORS[p.ind].label + ' colour chart';
      for (var k = 0; k <= 14; k++) {
        S('rect', { x: sx + k * 13, y: sy, width: 13, height: 18, fill: colour(p.ind, k)[0] }, g);
        if (k % 2 === 0) S('text', { x: sx + k * 13 + 6.5, y: sy + 32, class: 'label', 'text-anchor': 'middle', style: 'font-size:10px' }, g).textContent = k;
      }
      var mx = sx + Math.max(0, Math.min(14, ph)) * 13 + 6.5;
      S('path', { d: 'M' + mx + ' ' + (sy - 2) + 'l-6 -8h12z', fill: 'var(--lab-ink)' }, g);
      S('text', { x: fx, y: 388, class: 'label', 'text-anchor': 'middle' }, g).textContent = '25.0 cm³ of ' + p.ca + ' mol/dm³ hydrochloric acid + ' + INDICATORS[p.ind].label.toLowerCase();
    },

    particles: {
      legend: [{ color: '#e03a3a', label: 'H⁺' }, { color: '#2f6fd6', label: 'OH⁻' }, { color: '#a78bfa', label: 'Na⁺' }, { color: '#3aa35b', label: 'Cl⁻' }, { color: '#9cc7e8', label: 'H₂O formed' }],
      init: function (p, w, h, r) { return { ps: [], pairs: [], r: r, w: w, h: h }; },
      frame: function (P, s, p, dt, w, h, g) {
        var ca = +p.ca, n0 = ca * VA, nOH = CB * s.vb; // mmol
        var scale = 14 / (0.10 * VA); // 14 H+ at the start for 0.10 acid
        var target = {
          H: Math.round(Math.max(0, n0 - nOH) * scale), OH: Math.round(Math.max(0, nOH - n0) * scale),
          Na: Math.round(nOH * scale), Cl: Math.round(n0 * scale), W: Math.round(Math.min(n0, nOH) * scale)
        };
        var r = P.r, count = function (t) { return P.ps.filter(function (o) { return o.t === t && !o.dead; }).length; };
        function add(t, y) { P.ps.push({ t: t, x: 10 + r() * (w - 20), y: y == null ? 10 + r() * (h - 20) : y, a: r() * 6.283 }); }
        if (!P.started) { P.started = true; for (var i = 0; i < target.Cl; i++) add('Cl'); for (i = 0; i < target.H; i++) add('H'); for (i = 0; i < target.Na; i++) add('Na'); for (i = 0; i < target.W; i++) add('W'); for (i = 0; i < target.OH; i++) add('OH'); }
        // reconcile with the chemistry: new Na+ arrive, H+ meet OH- and become water
        while (count('Na') < target.Na) add('Na', 4);
        var formed = count('W') + P.pairs.length;
        while (formed < target.W) {
          var hs = P.ps.filter(function (o) { return o.t === 'H' && !o.dead && !o.busy; });
          if (!hs.length) break;
          var hp = hs[Math.floor(r() * hs.length)]; hp.busy = true;
          var oh = { t: 'OH', x: hp.x + (r() - 0.5) * 120, y: 4, a: 0, busy: true };
          P.ps.push(oh); P.pairs.push({ h: hp, oh: oh, life: 0.9 }); formed++;
        }
        while (count('OH') - P.pairs.length < target.OH) add('OH', 4);
        while (count('H') > target.H + P.pairs.length) { var e = P.ps.filter(function (o) { return o.t === 'H' && !o.busy; }).pop(); if (!e) break; e.dead = true; }
        while (count('W') > target.W) { var wv = P.ps.filter(function (o) { return o.t === 'W'; }).pop(); wv.dead = true; }
        while (count('Na') > target.Na) { var nv = P.ps.filter(function (o) { return o.t === 'Na'; }).pop(); nv.dead = true; }
        var sp = 45;
        P.pairs = P.pairs.filter(function (pr) {
          pr.life -= dt;
          pr.oh.x += (pr.h.x - pr.oh.x) * Math.min(1, dt * 4); pr.oh.y += (pr.h.y - pr.oh.y) * Math.min(1, dt * 4);
          if (pr.life <= 0) { pr.h.dead = true; pr.oh.dead = true; P.ps.push({ t: 'W', x: pr.h.x, y: pr.h.y, a: r() * 6.283, flash: 0.5 }); return false; }
          return true;
        });
        P.ps = P.ps.filter(function (o) { return !o.dead; });
        var C = { H: '#e03a3a', OH: '#2f6fd6', Na: '#a78bfa', Cl: '#3aa35b', W: '#9cc7e8' };
        P.ps.forEach(function (o) {
          if (!o.busy) {
            o.a += (r() - 0.5) * 0.7; o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
            if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < 8 || o.y > h - 8) o.a = -o.a;
            o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(8, Math.min(h - 8, o.y));
          }
          if (o.t === 'W') {
            g.fillStyle = C.W; g.beginPath(); g.arc(o.x, o.y, 6, 0, 6.283); g.fill();
            g.beginPath(); g.arc(o.x - 6, o.y + 5, 3.2, 0, 6.283); g.arc(o.x + 6, o.y + 5, 3.2, 0, 6.283); g.fill();
            if (o.flash > 0) { o.flash -= dt; g.strokeStyle = 'rgba(240,180,40,' + o.flash * 2 + ')'; g.lineWidth = 3; g.beginPath(); g.arc(o.x, o.y, 14, 0, 6.283); g.stroke(); }
          } else {
            g.fillStyle = C[o.t]; g.beginPath(); g.arc(o.x, o.y, o.t === 'H' ? 5 : o.t === 'OH' ? 6 : 6.5, 0, 6.283); g.fill();
          }
        });
        return 'H⁺ left: ' + target.H + '  ·  OH⁻ in excess: ' + target.OH + '  ·  water molecules formed: ' + target.W +
          '. H⁺ + OH⁻ → H₂O. Na⁺ and Cl⁻ stay dissolved: they are spectator ions.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
