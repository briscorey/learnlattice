/* Lab: Displacement reactions and the reactivity series.
 * A spatula of metal powder is added to 0.5 mol/dm3 metal sulfate solution. A metal displaces a less reactive
 * metal from its salt. Order used: Mg > Zn > Fe > Cu. Temperature rise after 1 minute (illustrative):
 *   rise = 3.5 degC x (difference in standard electrode potential, V), e.g. Mg into CuSO4: 3.5 x 2.71 = 9.5 degC.
 * Thermometer reads to 0.5 degC. Room temperature 20 degC.
 */
(function (root) {
  'use strict';
  var METALS = { Mg: { name: 'Magnesium', E: -2.37, col: '#c9ccd1' }, Zn: { name: 'Zinc', E: -0.76, col: '#a7afb8' }, Fe: { name: 'Iron', E: -0.44, col: '#5a5e63' }, Cu: { name: 'Copper', E: 0.34, col: '#c87533' } };
  var SOLN = { Mg: { name: 'Magnesium sulfate', col: '#f4f7fb' }, Zn: { name: 'Zinc sulfate', col: '#f4f7fb' }, Fe: { name: 'Iron(II) sulfate', col: '#cfe8c8' }, Cu: { name: 'Copper(II) sulfate', col: '#4f9be0' } };
  function rise(metal, salt) { var d = METALS[salt].E - METALS[metal].E; return d > 0 && metal !== salt ? 3.5 * d : 0; }
  var MODEL = { METALS: METALS, rise: rise };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  var opts = function (o) { return Object.keys(o).map(function (k) { return { v: k, label: o[k].name }; }); };

  root.LLLab.register('reactivity', {
    title: 'Displacement reactions',
    mode: 'steps',
    controls: [
      { id: 'metal', label: 'Metal powder', type: 'select', value: 'Zn', options: opts(METALS) },
      { id: 'salt', label: 'Solution', type: 'select', value: 'Cu', options: opts(SOLN) }
    ],
    actions: [{ id: 'add', label: 'Add the metal and wait 1 minute', record: true }],
    canAct: function (s) { return !s.added; },
    init: function () { return { added: false }; },
    act: function () { return { added: true }; },
    readings: function (s, p) {
      var dT = s.added ? Math.round(rise(p.metal, p.salt) * 2) / 2 : 0, yes = s.added && dT > 0, same = p.metal === p.salt;
      var out = { metal: METALS[p.metal].name, salt: SOLN[p.salt].name, rise: dT };
      if (s.added) out['r' + p.salt] = dT;
      return Object.assign(out, { result: !s.added ? '' : same ? 'no change (same metal)' : yes ? 'displacement: ' + METALS[p.salt].name.toLowerCase() + ' forms' : 'no reaction' });
    },
    readoutText: function (r) { return r.result ? r.metal + ' + ' + r.salt.toLowerCase() + ': ' + r.result + ', temperature rise ' + r.rise.toFixed(1) + ' °C' : 'Choose a metal and a solution, then add the metal.'; },
    columns: [{ key: 'metal', label: 'Metal' }, { key: 'salt', label: 'Solution' }, { key: 'rise', label: 'Temperature rise (°C)', dp: 1 }, { key: 'result', label: 'Observation' }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Solution', yLabel: 'Temperature rise in 1 minute (°C)', yMax: 10,
      bars: [{ key: 'rMg', label: 'MgSO₄' }, { key: 'rZn', label: 'ZnSO₄' }, { key: 'rFe', label: 'FeSO₄' }, { key: 'rCu', label: 'CuSO₄' }],
      series: function (p) { return METALS[p.metal].name; } },
    notes: 'Illustrative temperature rises, scaled from how far apart the two metals are in the reactivity series. Change the metal or solution to start a fresh tube (Reset does the same). Each result is added to the table and to the chart under its solution.',

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, dT = s.added ? rise(p.metal, p.salt) : 0, react = dT > 0, cx = 200;
      A.bench(g);
      var col = react && p.salt === 'Cu' ? '#b9d6ee' : SOLN[p.salt].col;
      // polystyrene cup inside a beaker, for insulation
      A.beaker(g, { x: cx, y: 358, w: 150, h: 190, level: 0, marks: false, inside: function () {
        S('path', { d: 'M' + (cx - 58) + ' 196l10 156h96l10 -156z', fill: '#fbfbf8', stroke: '#d8d6cf', 'stroke-width': 1.5 }, g);
        A.liquid(g, 'M' + (cx - 52) + ' 236l7 110h90l7 -110z', col, 0.8, cx, 236, 50);
        if (s.added) for (var i = 0; i < 22; i++) S('circle', { cx: cx - 38 + (i * 17 % 76), cy: 340 - (i % 3) * 5, r: 3.6, fill: react ? METALS[p.salt].col : METALS[p.metal].col, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 0.6 }, g);
        if (react) A.bubbles(g, { x0: cx - 30, x1: cx + 30, y0: 334, y1: 244, n: 6, t: Date.now() / 1000, seed: 2, stroke: '#cbd5e1' });
      } });
      A.thermometer(g, cx + 30, 70, 330, 0.3 + dT / 40, (20 + Math.round(dT * 2) / 2).toFixed(1) + ' °C');
      A.tag(g, cx - 30, 260, 40, 160, SOLN[p.salt].name, '#1F6FB2');
      A.pill(g, 470, 120, !s.added ? 'Add the ' + METALS[p.metal].name.toLowerCase() : react ? 'It reacts! ' + METALS[p.salt].name + ' forms' : 'No reaction', !s.added ? '#475569' : react ? '#15803D' : '#B91C1C');
      if (react && p.salt === 'Cu') A.pill(g, 470, 150, 'the blue colour fades', '#1F6FB2');
      // reactivity series
      S('rect', { x: 370, y: 230, width: 200, height: 96, rx: 14, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      S('text', { x: 470, y: 252, 'text-anchor': 'middle', class: 'label', style: 'font-size:12px;font-weight:700' }, g).textContent = 'Reactivity series';
      ['Mg', 'Zn', 'Fe', 'Cu'].forEach(function (k, j) {
        var on = k === p.metal || k === p.salt;
        S('circle', { cx: 400 + j * 47, cy: 280, r: 17, fill: METALS[k].col, stroke: on ? '#7E22CE' : 'rgba(0,0,0,.15)', 'stroke-width': on ? 4 : 1 }, g);
        S('text', { x: 400 + j * 47, y: 285, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:800;fill:#fff;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2px' }, g).textContent = k;
      });
      S('text', { x: 470, y: 316, 'text-anchor': 'middle', class: 'label', style: 'font-size:11px' }, g).textContent = 'most reactive → least reactive';
    },

    particles: {
      focus: { x: 200, y: 336, r: 22 },
      legend: [{ color: '#a7afb8', label: 'Metal atom (powder)' }, { color: '#4f9be0', label: 'Metal ion in solution' }, { color: '#2f6fd6', label: 'Electrons' }],
      init: function (p, w, h, r) { var ions = []; for (var i = 0; i < 14; i++) ions.push({ x: r() * w, y: r() * (h - 100) }); return { ions: ions, r: r, done: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var react = s.added && rise(p.metal, p.salt) > 0, r = P.r;
        for (var x = 20; x < w; x += 26) for (var y = h - 60; y < h; y += 24) {
          var swapped = react && x < P.done * w;
          g.beginPath(); g.arc(x, y, 10, 0, 6.283); g.fillStyle = swapped ? METALS[p.salt].col : METALS[p.metal].col; g.fill();
        }
        if (react) P.done = Math.min(1, P.done + dt * 0.15);
        P.ions.forEach(function (o) {
          o.x += (r() - 0.5) * 6; o.y += (r() - 0.5) * 6; o.x = Math.max(6, Math.min(w - 6, o.x)); o.y = Math.max(6, Math.min(h - 80, o.y));
          g.beginPath(); g.arc(o.x, o.y, 7, 0, 6.283); g.fillStyle = react && r() < P.done ? METALS[p.metal].col : (p.salt === 'Cu' ? '#4f9be0' : '#9fb7c9'); g.fill();
        });
        if (!s.added) return 'Metal atoms in the powder, metal ions in the solution. Add the powder to see whether electrons move.';
        return react ? METALS[p.metal].name + ' is more reactive, so its atoms give electrons to the ' + METALS[p.salt].name.toLowerCase() + ' ions. ' + METALS[p.salt].name + ' metal forms and ' + METALS[p.metal].name.toLowerCase() + ' ions go into solution.'
          : METALS[p.metal].name + ' is not more reactive than ' + METALS[p.salt].name.toLowerCase() + ', so no electrons move and nothing happens.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
