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

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, dT = s.added ? rise(p.metal, p.salt) : 0, react = dT > 0, cx = 200, i, dark = isDark(), clk = (c && c.clock) || 0;
      var dd = S('defs', null, g);
      grad(dd, 're-wall', [[0, dark ? '#1f2f4a' : '#ffffff', dark ? 0.5 : 0.75], [1, dark ? '#1f2f4a' : '#eaf1f7', 0.1]]);
      grad(dd, 're-cup', [[0, '#ebe8dc'], [0.3, '#ffffff'], [1, '#dcd8ca']], 1, 0);
      grad(dd, 're-heat', [[0, '#ff9a3d', 0.5], [1, '#ff9a3d', 0]], null, null, [0.5, 0.5, 0.5]);
      grad(dd, 're-series', [[0, '#ef4444'], [0.5, '#f59e0b'], [1, '#3b82f6']], 1, 0);
      // ---- backdrop: wall with a periodic table poster (the four metals highlighted)
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#re-wall)' }, g);
      for (var sy0 = 24; sy0 < 360; sy0 += 48) S('line', { x1: 0, x2: 640, y1: sy0, y2: sy0, stroke: dark ? '#8fb0dd' : '#a9c1da', 'stroke-opacity': 0.12 }, g);
      var px0 = 328, py0 = 14, cw = 15.5;
      S('rect', { x: px0 - 8, y: py0 - 6, width: 18 * cw + 16, height: 90, rx: 8, fill: dark ? '#0f172a' : '#ffffff', stroke: dark ? '#334155' : '#cbd5e1', filter: 'url(#ll-shadow)' }, g);
      var PT = [['H', 1, 1], ['He', 1, 18], ['Li', 2, 1], ['Be', 2, 2], ['B', 2, 13], ['C', 2, 14], ['N', 2, 15], ['O', 2, 16], ['F', 2, 17], ['Ne', 2, 18], ['Na', 3, 1], ['Mg', 3, 2], ['Al', 3, 13], ['Si', 3, 14], ['P', 3, 15], ['S', 3, 16], ['Cl', 3, 17], ['Ar', 3, 18]];
      ['K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'].forEach(function (e, k) { PT.push([e, 4, k + 1]); });
      PT.forEach(function (e) {
        var key = METALS[e[0]] ? e[0] : null, on = key && (key === p.metal || key === p.salt);
        var ex = px0 + (e[2] - 1) * cw, ey = py0 + (e[1] - 1) * 18;
        S('rect', { x: ex, y: ey, width: cw - 2, height: 16, rx: 2, fill: key ? METALS[key].col : (e[2] <= 2 ? '#fca5a5' : e[2] >= 13 ? '#93c5fd' : '#fcd34d'), 'fill-opacity': key ? 1 : 0.45, stroke: on ? '#7E22CE' : 'none', 'stroke-width': 2 }, g);
        txt(g, ex + (cw - 2) / 2, ey + 11, e[0], { 'text-anchor': 'middle', style: 'font-size:' + (key ? 8.5 : 7) + 'px;font-weight:' + (key ? 800 : 600) + ';fill:' + (key ? '#fff' : dark ? '#cbd5e1' : '#334155') + (key ? ';paint-order:stroke;stroke:rgba(0,0,0,.4);stroke-width:1.5px' : '') });
      });
      A.bench(g);
      [[cx, 84], [470, 100]].forEach(function (sh) { S('ellipse', { cx: sh[0], cy: 362, rx: sh[1], ry: 5, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.14 }, g); });
      if (react) S('ellipse', { cx: cx, cy: 270, rx: 90 + dT * 6, ry: 90 + dT * 4, fill: 'url(#re-heat)', opacity: Math.min(1, 0.3 + dT / 10) }, g);
      var col = react && p.salt === 'Cu' ? '#b9d6ee' : SOLN[p.salt].col;
      // ---- polystyrene cup inside a beaker, for insulation
      A.beaker(g, { x: cx, y: 358, w: 150, h: 190, level: 0, marks: false, inside: function () {
        S('path', { d: 'M' + (cx - 58) + ' 196l10 156h96l10 -156z', fill: 'url(#re-cup)', stroke: '#d8d6cf', 'stroke-width': 1.5 }, g);
        A.liquid(g, 'M' + (cx - 52) + ' 236l7 110h90l7 -110z', col, 0.85, cx, 236, 50);
        var sp = '';
        for (var k = 0; k <= 10; k++) { var x = cx - 51 + k * 10.2; sp += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (236 + Math.sin(x * 0.15 + clk * 2.6) * (clk ? 1 : 0.3)).toFixed(1); }
        S('path', { d: sp, fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-opacity': 0.75 }, g);
        if (s.added) {
          var rp = LLLab.rng(13);
          for (var j = 0; j < 26; j++) {
            var gx = cx - 40 + (j * 17 % 80) + rp() * 4, gy = 342 - (j % 3) * 4.5 - rp() * 2;
            S('circle', { cx: gx, cy: gy, r: 3.4 + rp() * 1.2, fill: METALS[p.metal].col, stroke: 'rgba(0,0,0,.28)', 'stroke-width': 0.6 }, g);
            if (react) S('circle', { cx: gx - 0.6, cy: gy - 0.8, r: 2.6 + rp(), fill: METALS[p.salt].col, 'fill-opacity': 0.9 }, g); // a coat of the displaced metal
            S('circle', { cx: gx - 1.2, cy: gy - 1.3, r: 0.9, fill: '#fff', 'fill-opacity': 0.7 }, g);
          }
          if (react) A.bubbles(g, { x0: cx - 30, x1: cx + 30, y0: 334, y1: 244, n: 6, t: clk, seed: 2, stroke: '#cbd5e1' });
        }
        S('path', { d: 'M' + (cx - 52) + ' 202l9 140', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      } });
      if (!s.added) { // a spatula of powder waiting above the cup
        var bob = Math.sin(clk * 1.6) * 2;
        S('path', { d: 'M' + (cx - 20) + ' ' + (150 + bob) + 'L' + (cx - 130) + ' ' + (118 + bob), stroke: '#94a3b8', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        S('path', { d: 'M' + (cx - 20) + ' ' + (150 + bob) + 'L' + (cx - 130) + ' ' + (118 + bob), stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
        S('ellipse', { cx: cx - 8, cy: 152 + bob, rx: 18, ry: 6, fill: 'url(#ll-metal)', stroke: '#64748b' }, g);
        var rs = LLLab.rng(17);
        for (i = 0; i < 12; i++) S('circle', { cx: cx - 20 + rs() * 24, cy: 148 + bob - rs() * 6, r: 2.6, fill: METALS[p.metal].col, stroke: 'rgba(0,0,0,.3)', 'stroke-width': 0.5 }, g);
      }
      if (react) for (i = 0; i < 3; i++) { var hx = cx - 30 + i * 30, hph = clk * 1.2 + i; S('path', { d: 'M' + hx + ' 166q' + (6 * Math.sin(hph)) + ' -12 0 -24t0 -24', fill: 'none', stroke: '#fb923c', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.25 + dT / 25 }, g); }
      A.thermometer(g, cx + 30, 70, 330, 0.3 + dT / 40, (20 + Math.round(dT * 2) / 2).toFixed(1) + ' °C');
      S('rect', { x: cx + 27, y: 76, width: 1.6, height: 240, fill: '#fff', 'fill-opacity': 0.8 }, g);
      A.tag(g, cx - 30, 260, 40, 160, SOLN[p.salt].name, '#1F6FB2');
      A.pill(g, 470, 120, !s.added ? 'Add the ' + METALS[p.metal].name.toLowerCase() : react ? 'It reacts! ' + METALS[p.salt].name + ' forms' : 'No reaction', !s.added ? '#475569' : react ? '#15803D' : '#B91C1C');
      if (react && p.salt === 'Cu') A.pill(g, 470, 150, 'the blue colour fades', '#1F6FB2');
      // ---- reactivity series
      S('rect', { x: 370, y: 226, width: 200, height: 104, rx: 14, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', filter: 'url(#ll-shadow)' }, g);
      txt(g, 470, 248, 'Reactivity series', { 'text-anchor': 'middle', class: 'label', style: 'font-size:12px;font-weight:700' });
      S('rect', { x: 386, y: 302, width: 168, height: 5, rx: 2.5, fill: 'url(#re-series)' }, g);
      ['Mg', 'Zn', 'Fe', 'Cu'].forEach(function (k, j) {
        var on = k === p.metal || k === p.salt, x = 400 + j * 47;
        if (on) S('circle', { cx: x, cy: 276, r: 22, fill: '#7E22CE', opacity: 0.15 + 0.1 * Math.sin(clk * 3) }, g);
        S('circle', { cx: x, cy: 276, r: 17, fill: METALS[k].col, stroke: on ? '#7E22CE' : 'rgba(0,0,0,.15)', 'stroke-width': on ? 4 : 1 }, g);
        S('ellipse', { cx: x - 5, cy: 269, rx: 6, ry: 4, fill: '#fff', 'fill-opacity': 0.45 }, g);
        txt(g, x, 281, k, { 'text-anchor': 'middle', style: 'font-size:13px;font-weight:800;fill:#fff;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2px' });
      });
      txt(g, 470, 322, 'most reactive → least reactive', { 'text-anchor': 'middle', class: 'label', style: 'font-size:11px' });
    },

    particles: {
      focus: { x: 200, y: 336, r: 22 },
      legend: [{ color: '#a7afb8', label: 'Metal atom (powder)' }, { color: '#4f9be0', label: 'Metal ion in solution' }, { color: '#2f6fd6', label: 'Electrons' }],
      init: function (p, w, h, r) { var ions = []; for (var i = 0; i < 14; i++) ions.push({ x: r() * w, y: r() * (h - 100), k: r(), ph: r() * 6.283 }); return { ions: ions, r: r, done: 0, el: [], tt: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var react = s.added && rise(p.metal, p.salt) > 0, r = P.r, dark = isDark();
        P.tt += dt;
        var sol = p.salt === 'Cu' ? (react ? 'rgba(79,155,224,' + (0.18 * (1 - P.done) + 0.04) + ')' : 'rgba(79,155,224,0.2)') : p.salt === 'Fe' ? 'rgba(150,200,140,0.16)' : 'rgba(160,190,220,0.10)';
        g.fillStyle = sol; g.fillRect(0, 0, w, h - 72);
        var mg = g.createLinearGradient(0, h - 72, 0, h); mg.addColorStop(0, dark ? '#2a323d' : '#dde3e9'); mg.addColorStop(1, dark ? '#161b22' : '#aab3bd');
        g.fillStyle = mg; g.fillRect(0, h - 72, w, 72);
        var surf = [];
        for (var x = 20; x < w; x += 26) for (var y = h - 60; y < h; y += 24) {
          var swapped = react && x < P.done * w;
          ball(g, x + Math.sin(P.tt * 9 + x + y) * 0.6, y, 10.5, swapped ? METALS[p.salt].col : METALS[p.metal].col);
          if (y === h - 60) surf.push(x);
        }
        if (react) P.done = Math.min(1, P.done + dt * 0.15);
        var ionCol = p.salt === 'Cu' ? '#4f9be0' : '#9fb7c9';
        P.ions.forEach(function (o) {
          o.x += (r() - 0.5) * 6; o.y += (r() - 0.5) * 6; o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(8, Math.min(h - 86, o.y));
          var conv = react && o.k < P.done, c = conv ? METALS[p.metal].col : ionCol;
          g.fillStyle = conv ? 'rgba(167,175,184,0.18)' : (p.salt === 'Cu' ? 'rgba(79,155,224,0.18)' : 'rgba(159,183,201,0.2)');
          g.beginPath(); g.arc(o.x, o.y, 12 + Math.sin(P.tt * 2 + o.ph) * 1.2, 0, 6.283); g.fill();
          ball(g, o.x, o.y, 7.5, c);
          g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillText('2+', o.x, o.y + 3);
        });
        // electrons hop from the more reactive metal's atoms to the ions while the reaction runs
        if (react && P.done < 1 && r() < dt * 6) {
          var tgt = P.ions[Math.floor(r() * P.ions.length)], sx = surf[Math.floor(r() * surf.length)];
          P.el.push({ x0: sx, y0: h - 70, t: tgt, u: 0 }, { x0: sx + 4, y0: h - 70, t: tgt, u: -0.12 });
        }
        P.el = P.el.filter(function (e) {
          e.u += dt * 1.4; if (e.u < 0) return true; if (e.u > 1) return false;
          var mx = (e.x0 + e.t.x) / 2, my = Math.min(e.y0, e.t.y) - 30, u = e.u, iu = 1 - u;
          var ex = iu * iu * e.x0 + 2 * iu * u * mx + u * u * e.t.x, ey = iu * iu * e.y0 + 2 * iu * u * my + u * u * e.t.y;
          g.shadowColor = '#60a5fa'; g.shadowBlur = 8; g.fillStyle = '#2f6fd6'; g.beginPath(); g.arc(ex, ey, 3.2, 0, 6.283); g.fill(); g.shadowBlur = 0;
          g.fillStyle = '#fff'; g.font = 'bold 7px sans-serif'; g.fillText('−', ex, ey + 2.5);
          return true;
        });
        g.textAlign = 'left';
        if (!s.added) return 'Metal atoms in the powder, metal ions in the solution. Add the powder to see whether electrons move.';
        return react ? METALS[p.metal].name + ' is more reactive, so its atoms give electrons to the ' + METALS[p.salt].name.toLowerCase() + ' ions. ' + METALS[p.salt].name + ' metal forms and ' + METALS[p.metal].name.toLowerCase() + ' ions go into solution.'
          : METALS[p.metal].name + ' is not more reactive than ' + METALS[p.salt].name.toLowerCase() + ', so no electrons move and nothing happens.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
