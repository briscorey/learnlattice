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
      var dT = s.added ? rise(p.metal, p.salt) : 0, react = dT > 0;
      S('rect', { x: 0, y: 362, width: 640, height: 38, class: 'bench-top' }, g);
      S('path', { d: 'M150 120v200q0 20 20 20h60q20 0 20-20v-200', class: 'glass' }, g);
      var col = react && p.salt === 'Cu' ? '#a9cbea' : SOLN[p.salt].col;
      S('rect', { x: 152, y: 200, width: 96, height: 138, fill: col, 'fill-opacity': 0.75 }, g);
      if (s.added) for (var i = 0; i < 18; i++) S('circle', { cx: 160 + (i * 17 % 80), cy: 330 - (i % 3) * 5, r: 3.5, fill: react ? METALS[p.salt].col : METALS[p.metal].col }, g);
      S('rect', { x: 218, y: 80, width: 7, height: 250, rx: 3.5, fill: 'none', stroke: 'var(--lab-glass)' }, g);
      var hh = 60 + dT * 6; S('rect', { x: 219.5, y: 328 - hh, width: 4, height: hh, fill: '#d33' }, g);
      S('text', { x: 200, y: 110, class: 'label', 'text-anchor': 'middle' }, g).textContent = SOLN[p.salt].name;
      S('text', { x: 460, y: 140, class: 'value', 'text-anchor': 'middle', style: 'font-size:32px' }, g).textContent = (20 + Math.round(dT * 2) / 2).toFixed(1) + ' °C';
      S('text', { x: 460, y: 166, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'started at 20.0 °C';
      S('text', { x: 460, y: 220, class: 'value', 'text-anchor': 'middle' }, g).textContent = !s.added ? 'add the ' + METALS[p.metal].name.toLowerCase() : react ? 'It reacts!' : 'No reaction';
      if (react) S('text', { x: 460, y: 246, class: 'label', 'text-anchor': 'middle' }, g).textContent = METALS[p.salt].name.toLowerCase() + ' coats the powder' + (p.salt === 'Cu' ? '; the blue colour fades' : '');
      ['Mg', 'Zn', 'Fe', 'Cu'].forEach(function (k, j) { S('text', { x: 400 + j * 40, y: 310, class: k === p.metal || k === p.salt ? 'value' : 'label', 'text-anchor': 'middle' }, g).textContent = k; });
      S('text', { x: 460, y: 336, class: 'label', 'text-anchor': 'middle' }, g).textContent = 'most reactive → least reactive';
    },

    particles: {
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
