/* Lab: Is mass lost or gained in a reaction? Conservation of mass on a top-pan balance (0.01 g).
 * Reactions (amounts chosen so one reactant is clearly in excess):
 *  fizz:  NaHCO3 + CH3COOH -> CH3COONa + H2O + CO2. 2.00 g NaHCO3 (0.0238 mol) with 50 cm3 vinegar (5%, excess).
 *         CO2 = 0.0238 mol x 44.01 g/mol = 1.05 g. Open flask: the gas escapes. Sealed rigid bottle: it stays.
 *  precip: CuSO4(aq) + 2NaOH(aq) -> Cu(OH)2(s) + Na2SO4(aq). Nothing enters or leaves: mass constant.
 *  burn:  2Mg + O2 -> 2MgO in a crucible. 0.24 g Mg (0.00987 mol) -> 0.398 g MgO: +0.158 g of oxygen from the air.
 *         Lifting the lid wide lets some MgO smoke escape (modelled as 20% of the oxide formed).
 */
(function (root) {
  'use strict';
  var R = {
    fizz: { start: 164.40, k: 0.10, delta: { open: -1.048, sealed: 0 } },
    precip: { start: 131.62, k: 0.6, delta: { open: 0, sealed: 0 } },
    burn: { start: 32.74, k: 0.025, delta: { open: 0.158, sealed: 0.158 - 0.2 * 0.398 } }
  };
  var LABELS = {
    fizz: { name: 'Baking soda + vinegar', open: 'Open flask', sealed: 'Sealed bottle (cap on)' },
    precip: { name: 'Copper sulfate + sodium hydroxide', open: 'Open beakers', sealed: 'Sealed bottle (cap on)' },
    burn: { name: 'Burning magnesium in a crucible', open: 'Lid lifted a little (normal method)', sealed: 'Lid lifted wide (smoke escapes)' }
  };
  function mass(rx, box, x) { return R[rx].start + R[rx].delta[box] * x; }
  function reading(rx, box, x) { return Math.round(mass(rx, box, x) * 100) / 100; } // balance reads to 0.01 g
  var MODEL = { R: R, mass: mass, reading: reading };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('conservation-of-mass', {
    title: 'Conservation of mass',
    mode: 'timed', maxTime: 240, autoRecordEvery: 10,
    controls: [
      { id: 'rx', label: 'Reaction', type: 'select', value: 'fizz', options: [
        { v: 'fizz', label: LABELS.fizz.name }, { v: 'precip', label: LABELS.precip.name }, { v: 'burn', label: LABELS.burn.name }] },
      { id: 'box', label: 'Container', type: 'select', value: 'open', options: [{ v: 'open', label: 'Open' }, { v: 'sealed', label: 'Sealed' }] }
    ],
    onParams: function (p, inputs) {
      var opts = inputs.box.options;
      opts[0].textContent = LABELS[p.rx].open; opts[1].textContent = LABELS[p.rx].sealed;
    },
    init: function () { return { t: 0, x: 0 }; },
    step: function (s, dt, p) { var k = R[p.rx].k; return { t: s.t + dt, x: 1 - (1 - s.x) * Math.exp(-k * dt) }; },
    done: function (s) { return s.x > 0.9995 && s.t > 30; },
    readings: function (s, p) {
      var m = reading(p.rx, p.box, s.x);
      return { time: Math.round(s.t), rx: LABELS[p.rx].name, box: LABELS[p.rx][p.box], mass: m, change: Math.round((m - R[p.rx].start) * 100) / 100 };
    },
    readoutText: function (r) { return 'Balance: ' + r.mass.toFixed(2) + ' g  ·  Change since the start: ' + (r.change > 0 ? '+' : '') + r.change.toFixed(2) + ' g'; },
    columns: [{ key: 'rx', label: 'Reaction' }, { key: 'box', label: 'Container' }, { key: 'time', label: 'Time (s)', dp: 0 }, { key: 'mass', label: 'Mass (g)', dp: 2 }, { key: 'change', label: 'Change in mass (g)', dp: 2 }],
    graph: { x: 'time', y: 'change', xLabel: 'Time (s)', yLabel: 'Change in mass (g)', yMin: -0.2, yMax: function () { return 0.2; }, xMax: function () { return 60; },
      series: function (p) { return LABELS[p.rx].name.toLowerCase() + ', ' + LABELS[p.rx][p.box].toLowerCase(); } },
    notes: 'Model: a balance that reads to 0.01 g. Baking soda: 2.00 g with 50 cm³ of vinegar makes 1.05 g of carbon dioxide. Magnesium: 0.24 g gains 0.16 g of oxygen when it all burns. In a real crucible you weigh after cooling; here the balance shows the mass as the reaction goes.',

    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, cx = 300, pan = 306, run = s.t > 0, i;
      A.bench(g);
      A.balance(g, cx, 360, reading(p.rx, p.box, s.x).toFixed(2) + ' g', 300);
      function bottle(liquidCol, liqTop, inside) {
        var d = 'M' + (cx - 42) + ' ' + pan + 'V196q0-22 22-30v-24h40v24q22 8 22 30v' + (pan - 196) + 'z';
        A.liquid(g, 'M' + (cx - 40) + ' ' + liqTop + 'H' + (cx + 40) + 'V' + (pan - 2) + 'H' + (cx - 40) + 'z', liquidCol, 0.8, cx, liqTop, 38);
        if (inside) inside();
        S('path', { d: d, fill: 'url(#ll-glass)', class: 'glass' }, g);
        S('path', { d: 'M' + (cx - 32) + ' 200v96', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
        S('rect', { x: cx - 25, y: 128, width: 50, height: 16, rx: 4, fill: '#7E22CE' }, g);
      }
      if (p.rx === 'fizz') {
        var sealed = p.box === 'sealed', nb = run ? 32 * Math.exp(-R.fizz.k * s.t) : 0;
        var fizzIn = function () {
          for (i = 0; i < 10 * (1 - s.x); i++) S('rect', { x: cx - 22 + (i * 13 % 44), y: pan - 10 - (i % 2) * 5, width: 7, height: 5, rx: 1, fill: '#fafafa', stroke: '#bbb', 'stroke-width': 0.6 }, g);
          A.bubbles(g, { x0: cx - 34, x1: cx + 34, y0: pan - 10, y1: sealed ? 260 : 262, n: nb, t: c.t, seed: 5 });
        };
        if (sealed) bottle('#efe3bf', 258, fizzIn);
        else {
          A.flask(g, { x: cx, top: 150, bot: pan, neck: 16, neckH: 46, w: 70, level: 262, col: '#efe3bf', op: 0.8, inside: fizzIn });
          if (run && s.x < 0.98) { A.bubbles(g, { x0: cx - 10, x1: cx + 10, y0: 150, y1: 70, n: nb / 3, t: c.t, seed: 9, stroke: '#94a3b8' }); A.pill(g, cx, 52, 'carbon dioxide escapes', '#B91C1C'); }
        }
      } else if (p.rx === 'precip') {
        var blue = Math.min(1, s.x * 1.2), ppt = function (x0, w) { if (run) for (var j = 0; j < 30 * blue; j++) S('circle', { cx: x0 + (j * 37 % w), cy: pan - 6 - (j % 5) * 3, r: 2.6, fill: '#1d4f91' }, g); };
        if (p.box === 'sealed') bottle(run ? '#2f7fd6' : '#6fb6ee', 232, function () { ppt(cx - 32, 64); });
        else {
          A.beaker(g, { x: cx - 45, y: pan, w: 66, h: 90, level: run ? 0.8 : 0.5, col: run ? '#2f7fd6' : '#6fb6ee', op: 0.6, inside: function () { ppt(cx - 72, 52); } });
          A.beaker(g, { x: cx + 45, y: pan, w: 66, h: 90, level: run ? 0 : 0.5, col: '#e9eef3', op: 0.9 });
          A.pill(g, cx - 45, 196, 'copper sulfate', '#1F6FB2'); A.pill(g, cx + 45, 170, run ? 'empty' : 'sodium hydroxide', '#64748b');
        }
      } else {
        // crucible on a pipe-clay triangle; the balance shows the mass as it would be on cooling
        var lift = p.box === 'sealed' ? 34 : 10, mg = 1 - s.x;
        S('path', { d: 'M' + (cx - 42) + ' 250l12 54h60l12 -54z', fill: 'url(#ll-metal)', stroke: '#6b7480', 'stroke-width': 1.5 }, g);
        if (mg > 0.02) S('path', { d: 'M' + (cx - 22) + ' 294q10 -' + (14 * mg) + ' 22 0t22 0', fill: 'none', stroke: '#9aa3ad', 'stroke-width': 3 }, g);
        S('ellipse', { cx: cx, cy: 296, rx: 24 * s.x, ry: 4 * s.x, fill: '#f8f8f8', stroke: '#c9c9c9' }, g);
        S('path', { d: 'M' + (cx - 48) + ' ' + (246 - lift) + 'h96', stroke: '#4c5562', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        S('rect', { x: cx - 8, y: 236 - lift, width: 16, height: 8, rx: 3, fill: '#4c5562' }, g);
        if (run && s.x < 0.97) {
          S('circle', { cx: cx, cy: 284, r: 12 + 6 * Math.abs(Math.sin(c.t * 8)), fill: '#fffbe6', opacity: 0.95, filter: 'url(#ll-glow)' }, g);
          if (p.box === 'sealed') for (var q = 0; q < 6; q++) S('circle', { cx: cx - 20 + q * 8, cy: 200 - ((c.t * 30 + q * 17) % 60), r: 5, fill: '#ddd', opacity: 0.6 }, g);
          else for (q = 0; q < 6; q++) S('circle', { cx: cx - 20 + q * 8, cy: 230 - ((c.t * 40 + q * 23) % 140), r: 6, fill: '#f1f5f9', opacity: 0.8 }, g);
        }
        A.pill(g, cx, 110, run && s.x < 0.97 ? 'burning with a bright white flame' : (s.x > 0.97 ? 'white magnesium oxide' : 'magnesium ribbon'), run && s.x < 0.97 ? '#C2410C' : '#475569');
      }
      A.pill(g, 540, 120, LABELS[p.rx][p.box], p.box === 'sealed' ? '#7E22CE' : '#0E7490');
    },

    particles: {
      focus: { x: 300, y: 288, r: 24 },
      legend: [{ color: '#333a44', label: 'C' }, { color: '#e03a3a', label: 'O' }, { color: '#f4f4f4', label: 'H' }, { color: '#2f7fd6', label: 'Cu' }, { color: '#9aa3ad', label: 'Mg' }],
      init: function (p, w, h, r) {
        var P = { ms: [], r: r, w: w, h: h, out: 0, inAtoms: 0, rx: p.rx, box: p.box };
        var n = p.rx === 'burn' ? 12 : 10;
        for (var i = 0; i < n; i++) P.ms.push({ kind: 'react', x: 40 + r() * (w - 80), y: 120 + r() * (h - 160), a: r() * 6.283, done: false });
        if (p.rx === 'burn') for (i = 0; i < 6; i++) P.ms.push({ kind: 'O2', x: 20 + r() * (w - 40), y: 10 + r() * 40, a: r() * 6.283, outside: true });
        return P;
      },
      frame: function (P, s, p, dt, w, h, g) {
        var r = P.r, rim = 70, open = p.box === 'open', leaky = p.rx === 'burn' && p.box === 'sealed';
        // container outline: atoms inside the dashed box are what the balance weighs
        g.setLineDash([6, 5]); g.strokeStyle = '#8aa'; g.lineWidth = 2;
        g.beginPath();
        if (p.rx === 'burn' || open) { g.moveTo(14, rim); g.lineTo(14, h - 10); g.lineTo(w - 14, h - 10); g.lineTo(w - 14, rim); }
        else g.rect(14, rim, w - 28, h - rim - 10);
        g.stroke(); g.setLineDash([]);
        g.fillStyle = '#8aa'; g.font = '12px sans-serif'; g.fillText('on the balance', 20, rim + 16);
        var want = Math.round(s.x * P.ms.filter(function (m) { return m.kind !== 'O2'; }).length), made = P.ms.filter(function (m) { return m.done; }).length;
        P.ms.forEach(function (m) {
          if (m.kind === 'react' && !m.done && made < want) { m.done = true; made++; m.flash = 0.5; if (p.rx === 'fizz') { m.kind = 'CO2'; } else if (p.rx === 'precip') { m.kind = 'CuOH'; } else { m.kind = 'MgO'; } }
        });
        // oxygen from the air joins the magnesium as it burns
        if (p.rx === 'burn') {
          var o2 = P.ms.filter(function (m) { return m.kind === 'O2'; });
          if (o2.length < 6) P.ms.push({ kind: 'O2', x: 20 + r() * (w - 40), y: 10, a: 1.57, outside: true });
        }
        var sp = 40;
        P.ms.forEach(function (m) {
          m.a += (r() - 0.5) * 0.5;
          var vx = Math.cos(m.a) * sp, vy = Math.sin(m.a) * sp;
          if (m.kind === 'CO2' && open) vy -= 35; // gas rises out of an open flask
          if (m.kind === 'CuOH') { vy = 25; vx *= 0.2; }
          if (m.kind === 'MgO' && leaky && !(m.flash > 0) && r() < 0.004) m.smoke = true;
          if (m.smoke) vy -= 40;
          var solid = p.rx === 'burn' && (m.kind === 'react' || (m.kind === 'MgO' && !m.smoke));
          if (solid) { vx *= 0.15; vy = 30; } // magnesium and its oxide stay in the crucible
          m.x += vx * dt; m.y += vy * dt;
          if (m.x < 24 || m.x > w - 24) { m.a = Math.PI - m.a; m.x = Math.max(24, Math.min(w - 24, m.x)); }
          var floor = h - 18;
          if (m.y > floor) { m.y = floor; m.a = -Math.abs(m.a); }
          var free = (m.kind === 'CO2' && open) || m.smoke || m.kind === 'O2';
          if (!free && m.y < rim + 12) { m.y = rim + 12; m.a = Math.abs(m.a); }
          if (m.kind === 'O2' && m.y < 6) { m.y = 6; m.a = Math.abs(m.a); }
          if (m.y < -20) m.gone = true;
        });
        var lostNow = P.ms.filter(function (m) { return m.gone && !m.counted; });
        lostNow.forEach(function (m) { m.counted = true; P.out += m.kind === 'CO2' ? 3 : 2; });
        P.ms = P.ms.filter(function (m) { return !m.gone; });
        function atom(x, y, col, rad) { g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.stroke(); }
        P.ms.forEach(function (m) {
          var x = m.x, y = m.y;
          if (m.kind === 'react') {
            if (p.rx === 'fizz') { atom(x - 8, y, '#a78bfa', 6); atom(x + 4, y, '#333a44', 5); atom(x + 12, y - 6, '#e03a3a', 4.5); atom(x + 12, y + 6, '#e03a3a', 4.5); }
            else if (p.rx === 'precip') { atom(x, y, '#2f7fd6', 6.5); atom(x + 14, y, '#e03a3a', 4.5); atom(x + 19, y, '#f4f4f4', 3); }
            else atom(x, y, '#9aa3ad', 7);
          } else if (m.kind === 'CO2') { atom(x - 9, y, '#e03a3a', 5); atom(x, y, '#333a44', 5.5); atom(x + 9, y, '#e03a3a', 5); }
          else if (m.kind === 'CuOH') { atom(x, y, '#2f7fd6', 6.5); atom(x - 11, y - 6, '#e03a3a', 4.5); atom(x + 11, y - 6, '#e03a3a', 4.5); }
          else if (m.kind === 'MgO') { atom(x - 5, y, '#9aa3ad', 7); atom(x + 7, y, '#e03a3a', 5); }
          else if (m.kind === 'O2') { atom(x - 4, y, '#e03a3a', 5); atom(x + 4, y, '#e03a3a', 5); }
          if (m.flash > 0) { m.flash -= dt; g.beginPath(); g.arc(x, y, 16, 0, 6.283); g.strokeStyle = 'rgba(240,180,40,' + m.flash * 2 + ')'; g.lineWidth = 3; g.stroke(); }
        });
        if (p.rx === 'fizz') return open
          ? 'Atoms that have left the flask: ' + P.out + '. Carbon dioxide is a gas, so in an open flask it escapes and the balance reading falls. No atoms are destroyed; they are just no longer on the balance.'
          : 'The cap keeps every carbon dioxide molecule in the bottle, so the same atoms stay on the balance and the mass does not change.';
        if (p.rx === 'precip') return 'Copper ions and hydroxide ions join to make a solid (the blue precipitate). No gas forms and nothing enters or leaves, so the mass stays the same.';
        return open
          ? 'Oxygen atoms from the air join the magnesium, so the crucible gains mass. Atoms are not created: they came from the air above the crucible.'
          : 'Oxygen still joins the magnesium, but with the lid lifted wide some magnesium oxide escapes as white smoke, so the gain is smaller than it should be. Atoms lost as smoke: ' + P.out + '.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
