/* Lab: Separate a mixture of iron filings, sand and salt.
 * Starting mixture: 5.00 g iron, 10.00 g sand, 5.00 g salt. Salt is very soluble (about 36 g per 100 cm3 at 20 degC),
 * so 50 cm3 of water can dissolve all 5 g if it is stirred long enough.
 * Choices that change the results (all simplified):
 *   magnet before water: 4.95 g iron collected with 0.05 g sand clinging; after water: 4.50 g iron with 0.40 g sand
 *   stirring: 30 s dissolves 85% of the salt; 2 min dissolves all of it
 *   rinsing the sand: unrinsed, 8% of the dissolved salt stays in the wet sand; rinsed, 1%
 *   evaporating: boiling to dryness spits out 6% of the salt; heating until crystals form, then leaving it, loses 1%
 * The balance shows what is in each dish, impurities included, so a result above 100% means the sample is not pure.
 */
(function (root) {
  'use strict';
  var START = { iron: 5.00, sand: 10.00, salt: 5.00 };
  function compute(f, p) {
    // f: steps done {magnet, magnetWet, water, filtered, evaporated}
    var out = { iron: null, sand: null, salt: null };
    var ironTaken = 0, sandOnMagnet = 0;
    if (f.magnet) { ironTaken = f.magnetWet ? 4.50 : 4.95; sandOnMagnet = f.magnetWet ? 0.40 : 0.05; out.iron = ironTaken + sandOnMagnet; }
    if (f.filtered) {
      var dissolved = START.salt * (p.stir === 'long' ? 1 : 0.85);
      var retained = dissolved * (p.rinse === 'yes' ? 0.01 : 0.08);
      var undissolved = START.salt - dissolved;
      out.sand = (START.sand - sandOnMagnet) + (START.iron - ironTaken) + undissolved + retained;
      out.filtrateSalt = dissolved - retained;
      if (f.evaporated) out.salt = out.filtrateSalt * (p.evap === 'crystals' ? 0.99 : 0.94);
    }
    ['iron', 'sand', 'salt'].forEach(function (k) { if (out[k] != null) out[k] = Math.round(out[k] * 100) / 100; });
    return out;
  }
  var MODEL = { START: START, compute: compute };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var STEPS = ['Mixture ready', 'Iron removed', 'Water added and stirred', 'Filtered', 'Filtrate evaporated'];
  function stage(f) { return f.evaporated ? 4 : f.filtered ? 3 : f.water ? 2 : f.magnet ? 1 : 0; }
  function pct(v, k) { return v == null ? null : Math.round(v / START[k] * 1000) / 10; }

  root.LLLab.register('separating-mixtures', {
    title: 'Separating iron, sand and salt',
    mode: 'steps',
    controls: [
      { id: 'stir', label: 'Stirring time after adding water', type: 'select', value: 'short', options: [{ v: 'short', label: '30 seconds' }, { v: 'long', label: '2 minutes' }] },
      { id: 'rinse', label: 'Rinse the sand in the filter?', type: 'select', value: 'no', options: [{ v: 'no', label: 'No' }, { v: 'yes', label: 'Yes, with a little water' }] },
      { id: 'evap', label: 'How to evaporate', type: 'select', value: 'dry', options: [{ v: 'dry', label: 'Boil until completely dry' }, { v: 'crystals', label: 'Heat until crystals form, then leave' }] }
    ],
    actions: [{ id: 'magnet', label: 'Use a magnet' }, { id: 'water', label: 'Add water and stir' }, { id: 'filter', label: 'Filter' }, { id: 'evaporate', label: 'Evaporate the filtrate' }],
    canAct: function (s, id) {
      var f = s.f;
      if (id === 'magnet') return !f.magnet && !f.filtered;
      if (id === 'water') return !f.water;
      if (id === 'filter') return f.water && !f.filtered;
      return f.filtered && !f.evaporated;
    },
    init: function () { return { f: {} }; },
    act: function (s, id) {
      var f = Object.assign({}, s.f);
      if (id === 'magnet') { f.magnet = true; f.magnetWet = !!f.water; }
      if (id === 'water') f.water = true;
      if (id === 'filter') f.filtered = true;
      if (id === 'evaporate') f.evaporated = true;
      return { f: f, last: id };
    },
    readings: function (s, p) {
      var r = compute(s.f, p), tot = ['iron', 'sand', 'salt'].reduce(function (a, k) { return a + (r[k] || 0); }, 0);
      return { step: STEPS[stage(s.f)], iron: r.iron, sand: r.sand, salt: r.salt, total: Math.round(tot * 100) / 100,
        pIron: pct(r.iron, 'iron'), pSand: pct(r.sand, 'sand'), pSalt: pct(r.salt, 'salt') };
    },
    readoutText: function (r) {
      var show = function (v) { return v == null ? '–' : v.toFixed(2) + ' g'; };
      return 'Step: ' + r.step + '  ·  Iron: ' + show(r.iron) + '  ·  Sand: ' + show(r.sand) + '  ·  Salt: ' + show(r.salt);
    },
    columns: [{ key: 'step', label: 'Step reached' }, { key: 'iron', label: 'Iron (g)', dp: 2 }, { key: 'sand', label: 'Sand, dried (g)', dp: 2 }, { key: 'salt', label: 'Salt (g)', dp: 2 }, { key: 'total', label: 'Total (g)', dp: 2 }],
    graph: { type: 'bars', xLabel: 'Substance', yLabel: 'Mass recovered (% of starting mass)', yMax: 120, target: 100, targetLabel: '100% = all of it recovered',
      bars: [{ key: 'pIron', label: 'Iron' }, { key: 'pSand', label: 'Sand' }, { key: 'pSalt', label: 'Salt' }],
      series: function (p) { return (p.stir === 'long' ? '2 min stir' : '30 s stir') + ', ' + (p.rinse === 'yes' ? 'rinsed' : 'not rinsed') + ', ' + (p.evap === 'crystals' ? 'crystallised' : 'boiled dry'); } },
    notes: 'Simplified model. Starting mixture: 5.00 g iron, 10.00 g sand, 5.00 g salt. The balance weighs what is in each dish, so impurities count too: a result above 100% means something else is mixed in. Press Reset to start a new trial with different choices.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var f = s.f, st = stage(f), r = compute(f, p);
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      // main apparatus for the current step
      var cx = 170;
      if (st <= 2) {
        S('path', { d: 'M' + (cx - 60) + ' 170v150q0 12 12 12h96q12 0 12-12v-150', class: 'glass' }, g);
        if (f.water) S('rect', { x: cx - 58, y: 230, width: 116, height: 100, fill: '#9ec9ea', 'fill-opacity': 0.35 }, g);
        var rnd = LLLab.rng(11);
        for (var i = 0; i < 70; i++) S('circle', { cx: cx - 52 + rnd() * 104, cy: 326 - rnd() * 22, r: 3.2, fill: '#d8b26a' }, g);
        if (!f.magnet) for (i = 0; i < 40; i++) S('rect', { x: cx - 50 + rnd() * 100, y: 322 - rnd() * 20, width: 3, height: 2, fill: '#3c4148' }, g);
        if (!f.water || p.stir === 'short') for (i = 0; i < (f.water ? 6 : 30); i++) S('rect', { x: cx - 50 + rnd() * 100, y: 322 - rnd() * 18, width: 3.5, height: 3.5, fill: '#fff', stroke: '#bbb', 'stroke-width': 0.5 }, g);
        S('text', { x: cx, y: 160, class: 'label', 'text-anchor': 'middle' }, g).textContent = f.water ? 'mixture + water (salt dissolving)' : 'iron + sand + salt';
      } else {
        // filter funnel over a flask, or evaporating basin
        if (st === 3) {
          S('path', { d: 'M' + (cx - 60) + ' 150l60 70v40', class: 'glass' }, g); S('path', { d: 'M' + (cx + 60) + ' 150l-60 70', class: 'glass' }, g);
          S('path', { d: 'M' + (cx - 50) + ' 156l50 58l50-58z', fill: '#d8b26a', 'fill-opacity': 0.8 }, g);
          S('path', { d: 'M' + (cx - 16) + ' 262v20l-52 40q-6 12 8 12h120q14 0 8-12l-52-40v-20', class: 'glass' }, g);
          S('rect', { x: cx - 54, y: 310, width: 108, height: 22, fill: '#9ec9ea', 'fill-opacity': 0.4 }, g);
          S('text', { x: cx, y: 136, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'residue: sand    filtrate: salt solution';
        } else {
          S('path', { d: 'M' + (cx - 60) + ' 230q60 50 120 0', class: 'glass' }, g);
          S('path', { d: 'M' + (cx - 70) + ' 262h140M' + (cx - 60) + ' 262l-10 70M' + (cx + 60) + ' 262l10 70', stroke: 'var(--lab-muted)', 'stroke-width': 3 }, g);
          for (i = 0; i < 18; i++) S('rect', { x: cx - 40 + (i * 23 % 80), y: 238 + (i % 3) * 5, width: 4, height: 4, fill: '#fff', stroke: '#aaa', 'stroke-width': 0.6 }, g);
          S('text', { x: cx, y: 200, class: 'label', 'text-anchor': 'middle' }, g).textContent = p.evap === 'dry' ? 'boiled dry: some salt spat out' : 'crystals formed, left to dry';
        }
      }
      // results: three dishes on the right
      [['Iron', r.iron, '#3c4148'], ['Sand', r.sand, '#d8b26a'], ['Salt', r.salt, '#ffffff']].forEach(function (d, k) {
        var x = 360 + k * 92, y = 300;
        S('ellipse', { cx: x + 36, cy: y, rx: 38, ry: 9, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
        if (d[1] != null) S('ellipse', { cx: x + 36, cy: y - 3, rx: 22, ry: 5, fill: d[2], stroke: '#999', 'stroke-width': 0.5 }, g);
        S('text', { x: x + 36, y: y + 30, class: 'label', 'text-anchor': 'middle' }, g).textContent = d[0];
        S('text', { x: x + 36, y: y - 20, class: 'value', 'text-anchor': 'middle' }, g).textContent = d[1] == null ? '–' : d[1].toFixed(2) + ' g';
      });
      // procedure tracker
      STEPS.forEach(function (name, k) {
        var y = 60 + k * 30, done = k <= st;
        S('circle', { cx: 372, cy: y, r: 8, fill: done ? 'var(--lab-accent)' : 'none', stroke: 'var(--lab-accent)', 'stroke-width': 2 }, g);
        S('text', { x: 388, y: y + 5, class: done ? 'value' : 'label', style: 'font-size:13px' }, g).textContent = name;
      });
      if (f.magnetWet) S('text', { x: 320, y: 388, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'Magnet used after adding water: wet sand clung to the iron';
    },

    particles: {
      legend: [{ color: '#3c4148', label: 'Iron' }, { color: '#d8b26a', label: 'Sand' }, { color: '#a78bfa', label: 'Na⁺' }, { color: '#3aa35b', label: 'Cl⁻' }, { color: '#9cc7e8', label: 'Water' }],
      init: function (p, w, h, r) {
        var ps = [];
        for (var i = 0; i < 9; i++) ps.push({ t: 'sand', x: 30 + r() * (w - 60), y: h - 40 - r() * 60 });
        for (i = 0; i < 12; i++) ps.push({ t: 'iron', x: 30 + r() * (w - 60), y: h - 30 - r() * 70 });
        for (i = 0; i < 16; i++) ps.push({ t: i % 2 ? 'Cl' : 'Na', x: 0, y: 0, cl: Math.floor(i / 4) });
        for (i = 0; i < 26; i++) ps.push({ t: 'w', x: r() * w, y: 80 + r() * (h - 100) });
        return { ps: ps, r: r, cl: [[70, h - 50], [150, h - 70], [230, h - 45], [300, h - 65]] };
      },
      frame: function (P, s, p, dt, w, h, g) {
        var f = s.f, r = P.r, filterY = 150;
        var solvedShare = p.stir === 'long' ? 1 : 0.75;
        if (f.filtered) { g.strokeStyle = '#b8a98a'; g.lineWidth = 3; g.setLineDash([10, 4]); g.beginPath(); g.moveTo(0, filterY); g.lineTo(w, filterY); g.stroke(); g.setLineDash([]); g.fillStyle = '#8a7d63'; g.font = '12px sans-serif'; g.fillText('filter paper', 8, filterY - 6); }
        P.ps.forEach(function (o, i) {
          var tx = o.x, ty = o.y, jit = 0;
          if (o.t === 'iron') {
            if (f.magnet) { tx = 40 + (i % 12) * 24; ty = 22; } else jit = 0.3;
          } else if (o.t === 'sand') {
            ty = f.filtered ? filterY - 22 - (i % 3) * 18 : h - 40 - (i % 3) * 20; tx = 30 + (i * 37 % (w - 60)); jit = 0.2;
          } else if (o.t === 'Na' || o.t === 'Cl') {
            var dissolved = f.water && (o.cl / 4 < solvedShare);
            var c = P.cl[o.cl], k = i % 4;
            if (f.evaporated) { tx = 120 + (i % 8) * 16; ty = h - 30 - Math.floor((i % 16) / 8) * 16; }
            else if (!dissolved) { tx = (f.filtered ? 120 : c[0]) + (k % 2) * 14; ty = (f.filtered ? filterY - 40 : c[1]) + Math.floor(k / 2) * 14; }
            else { if (!o.free) { o.free = true; o.x = c[0]; o.y = c[1]; o.a = r() * 6.28; } jit = 1; if (f.filtered && o.y < filterY + 10) { o.y += 60 * dt; } }
          } else if (o.t === 'w') {
            if (!f.water || f.evaporated) { tx = o.x; ty = -20; } else { jit = 1; if (f.filtered && o.y < filterY + 10) o.y += 60 * dt; }
          }
          if (jit === 1) {
            o.a = (o.a || 0) + (r() - 0.5) * 0.8; o.x += Math.cos(o.a) * 40 * dt; o.y += Math.sin(o.a) * 40 * dt;
            var top = f.filtered ? filterY + 8 : 80;
            if (o.x < 8 || o.x > w - 8) o.a = Math.PI - o.a; if (o.y < top || o.y > h - 8) o.a = -o.a;
            o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(top, Math.min(h - 8, o.y));
          } else {
            o.x += (tx - o.x) * Math.min(1, dt * 3) + (r() - 0.5) * jit; o.y += (ty - o.y) * Math.min(1, dt * 3) + (r() - 0.5) * jit;
          }
          if (o.y < -10) return;
          g.beginPath();
          if (o.t === 'iron') { g.fillStyle = '#3c4148'; g.fillRect(o.x - 4, o.y - 3, 8, 6); return; }
          if (o.t === 'sand') { g.fillStyle = '#d8b26a'; g.arc(o.x, o.y, 11, 0, 6.283); g.fill(); return; }
          if (o.t === 'w') { g.fillStyle = '#9cc7e8'; g.arc(o.x, o.y, 3.5, 0, 6.283); g.fill(); return; }
          g.fillStyle = o.t === 'Na' ? '#a78bfa' : '#3aa35b'; g.arc(o.x, o.y, o.t === 'Na' ? 5 : 6.5, 0, 6.283); g.fill();
        });
        if (f.magnet) { g.fillStyle = '#c0392b'; g.fillRect(20, 4, w - 40, 8); }
        if (f.evaporated) return 'The water evaporated and the ions joined back into salt crystals. ' + (p.evap === 'dry' ? 'Boiling to dryness made some crystals spit out of the basin.' : 'Gentle heating kept the crystals in the basin.');
        if (f.filtered) return 'Sand grains are too big to pass through the filter paper. Dissolved salt is separate ions, small enough to pass through with the water.' + (p.stir === 'short' ? ' Some salt had not dissolved, so it stayed with the sand.' : '');
        if (f.water) return 'Water molecules pull the salt crystal apart into Na⁺ and Cl⁻ ions: the salt dissolves. Sand and iron do not dissolve.' + (p.stir === 'short' ? ' After only 30 s, some salt is still solid.' : '');
        if (f.magnet) return 'Iron is magnetic, so the magnet lifts it out. Sand and salt are not magnetic.';
        return 'Three solids mixed together. Each has a different property you can use: iron is magnetic, salt dissolves in water, sand does neither.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
