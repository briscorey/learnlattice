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
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      // balance
      S('rect', { x: 150, y: 318, width: 300, height: 44, rx: 8, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 2 }, g);
      S('rect', { x: 180, y: 306, width: 240, height: 12, rx: 3, class: 'metal' }, g);
      S('rect', { x: 320, y: 326, width: 118, height: 28, rx: 4, class: 'lcd' }, g);
      S('text', { x: 432, y: 348, class: 'lcd-text', 'text-anchor': 'end', style: 'font-size:19px' }, g).textContent = reading(p.rx, p.box, s.x).toFixed(2) + ' g';
      S('text', { x: 170, y: 345, class: 'label' }, g).textContent = 'Balance';
      var cx = 300, run = s.t > 0;
      if (p.rx === 'fizz') {
        var sealed = p.box === 'sealed';
        if (sealed) {
          S('path', { d: 'M' + (cx - 40) + ' 306V190q0-20 20-28v-22h40v22q20 8 20 28v116z', class: 'glass' }, g);
          S('rect', { x: cx - 24, y: 128, width: 48, height: 14, rx: 3, fill: 'var(--lab-accent)' }, g);
        } else {
          S('path', { d: 'M' + (cx - 16) + ' 140v50l-60 104q-5 12 8 12h136q13 0 8-12l-60-104v-50', class: 'glass' }, g);
        }
        S('path', { d: 'M' + (cx - 60) + ' 300h120v-30h-120z', fill: '#e8d9b0', 'fill-opacity': 0.5 }, g);
        var nb = run ? Math.round(30 * Math.exp(-R.fizz.k * s.t)) : 0, rb = LLLab.rng(5);
        for (var i = 0; i < nb; i++) {
          var ph = (c.t * (0.8 + rb()) + rb()) % 1;
          var y = 296 - ph * (sealed ? 120 : 200);
          S('circle', { cx: cx - 40 + rb() * 80, cy: y, r: 2 + rb() * 2, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 1.2, opacity: !sealed && y < 140 ? 0.4 : 1 }, g);
        }
        if (!sealed && run && s.x < 0.98) S('text', { x: cx, y: 110, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'carbon dioxide escapes ↑';
      } else if (p.rx === 'precip') {
        var blue = Math.min(1, s.x * 1.2);
        if (p.box === 'sealed') {
          S('path', { d: 'M' + (cx - 40) + ' 306V190q0-20 20-28v-22h40v22q20 8 20 28v116z', class: 'glass' }, g);
          S('rect', { x: cx - 24, y: 128, width: 48, height: 14, rx: 3, fill: 'var(--lab-accent)' }, g);
          S('rect', { x: cx - 37, y: 230, width: 74, height: 74, fill: run ? '#2f7fd6' : '#5aa7e8', 'fill-opacity': 0.55 }, g);
          if (run) for (var j = 0; j < 30 * blue; j++) S('circle', { cx: cx - 32 + (j * 37 % 64), cy: 300 - (j % 5) * 3, r: 2.6, fill: '#1d4f91' }, g);
        } else {
          S('path', { d: 'M' + (cx - 70) + ' 220v84h60v-84', class: 'glass' }, g);
          S('path', { d: 'M' + (cx + 10) + ' 220v84h60v-84', class: 'glass' }, g);
          S('rect', { x: cx - 68, y: run ? 238 : 262, width: 56, height: run ? 64 : 40, fill: run ? '#2f7fd6' : '#5aa7e8', 'fill-opacity': 0.55 }, g);
          if (!run) S('rect', { x: cx + 12, y: 262, width: 56, height: 40, fill: '#e9eef3', 'fill-opacity': 0.8 }, g);
          if (run) for (j = 0; j < 30 * blue; j++) S('circle', { cx: cx - 64 + (j * 37 % 50), cy: 298 - (j % 5) * 3, r: 2.6, fill: '#1d4f91' }, g);
          S('text', { x: cx + 40, y: 210, class: 'label', 'text-anchor': 'middle' }, g).textContent = run ? 'empty beaker' : 'NaOH';
          S('text', { x: cx - 40, y: 210, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'CuSO₄';
        }
      } else {
        // crucible on a pipe-clay triangle; the balance shows the mass as it would be on cooling
        S('path', { d: 'M' + (cx - 40) + ' 250l12 52h56l12 -52z', fill: 'none', stroke: 'var(--lab-muted)', 'stroke-width': 2.5 }, g);
        var lift = p.box === 'sealed' ? 34 : 10;
        S('path', { d: 'M' + (cx - 44) + ' ' + (246 - lift) + 'h88', stroke: 'var(--lab-muted)', 'stroke-width': 4 }, g);
        var mg = 1 - s.x;
        if (mg > 0.02) S('path', { d: 'M' + (cx - 22) + ' 296q10 -' + (14 * mg) + ' 22 0t22 0', fill: 'none', stroke: '#9aa3ad', 'stroke-width': 3 }, g);
        S('ellipse', { cx: cx, cy: 298, rx: 24 * s.x, ry: 4 * s.x, fill: '#f2f2f2', stroke: '#c9c9c9' }, g);
        if (run && s.x < 0.97) {
          S('circle', { cx: cx, cy: 286, r: 10 + 6 * Math.abs(Math.sin(c.t * 8)), fill: '#fffbe6', opacity: 0.9 }, g);
          if (p.box === 'sealed') for (var q = 0; q < 6; q++) S('circle', { cx: cx - 20 + q * 8, cy: 200 - ((c.t * 30 + q * 17) % 60), r: 5, fill: '#ddd', opacity: 0.6 }, g);
        }
        S('text', { x: cx, y: 120, class: 'label', 'text-anchor': 'middle' }, g).textContent = run && s.x < 0.97 ? 'burning with a bright white flame' : (s.x > 0.97 ? 'white magnesium oxide' : 'magnesium ribbon');
      }
      S('text', { x: 320, y: 388, class: 'label', 'text-anchor': 'middle' }, g).textContent = LABELS[p.rx].name + ' · ' + LABELS[p.rx][p.box].toLowerCase();
      S('text', { x: 560, y: 150, class: 'value', 'text-anchor': 'middle', style: 'font-size:30px' }, g).textContent = (reading(p.rx, p.box, s.x) - R[p.rx].start > 0.004 ? '+' : '') + (reading(p.rx, p.box, s.x) - R[p.rx].start).toFixed(2) + ' g';
      S('text', { x: 560, y: 176, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'change in mass';
    },

    particles: {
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
