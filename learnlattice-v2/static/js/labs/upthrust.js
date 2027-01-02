/* Lab: Upthrust (Archimedes' principle).
 * An object hangs from a newton meter and goes down into a can that is full to its spout. What runs out falls into a beaker on a balance.
 *   upthrust (N) = density of the liquid (g/cm3) x volume under the liquid (cm3) x g / 1000        g = 9.8 N/kg
 *   newton meter = weight - upthrust, and never less than 0: an object that is less dense than the liquid floats and its thread goes loose
 * Liquids at about 20 degC (g/cm3): fresh water 1.00 (0.998), salt water 1.15 (20% salt by mass: 1.1478, CRC table), cooking oil 0.92 (sunflower 0.919).
 * Objects, typical densities (g/cm3): aluminium 2.70, air-dried oak 0.75, granite 2.70, brass 8.5 (the mystery crown).
 * Volume under the liquid at immersion i (cm), every object is 5 cm tall, u = i / 5:
 *   blocks 200 u · stone (an ellipsoid of 120 cm3) 120 (3u^2 - 2u^3) · crown (most of the metal is in the band) 60 (1 - (1 - u)^1.8)
 * The can is 130 cm2 across. If the object is lifted again, the level drops by (largest volume so far - volume now) / 130.
 * Instruments: newton meter to 0.05 N with up to 0.006 N of friction; volume to 5 cm3; balance to 1 g, and up to 0.8 g stays on the spout.
 */
(function (root) {
  'use strict';
  var GF = 9.8, H = 5, AREA = 130, DMIN = -1, DMAX = 8;
  var OBJ = {
    metal: { label: 'Aluminium block', short: 'Aluminium', name: 'the block', V: 200, rho: 2.70 }, wood: { label: 'Oak block', short: 'Oak', name: 'the oak block', V: 200, rho: 0.75 },
    stone: { label: 'Granite stone', short: 'Granite', name: 'the stone', V: 120, rho: 2.70 }, crown: { label: 'Mystery crown', short: 'Crown', name: 'the crown', V: 60, rho: 8.5 }
  };
  var LIQ = { water: { label: 'Fresh water', short: 'Fresh water', table: 'water', rho: 1.00 }, salt: { label: 'Salt water (20%)', short: 'Salt water', table: 'salt water', rho: 1.15 }, oil: { label: 'Cooking oil', short: 'Cooking oil', table: 'oil', rho: 0.92 } };
  function weight(o) { return OBJ[o].rho * OBJ[o].V * GF / 1000; }
  function under(o, i) {
    var u = Math.max(0, Math.min(1, i / H));
    return OBJ[o].V * (o === 'stone' ? u * u * (3 - 2 * u) : o === 'crown' ? 1 - Math.pow(1 - u, 1.8) : u);
  }
  function upthrust(V, l) { return LIQ[l].rho * V * GF / 1000; }
  // how deep the object sits when it floats (cm), or null when it sinks; only the block shape floats here
  function floatDepth(o, l) { return OBJ[o].rho < LIQ[l].rho ? H * OBJ[o].rho / LIQ[l].rho : null; }
  /* d: how far the clamp is lowered (cm; 0 = the base touches a full can). vmax: the most liquid pushed out so far (cm3).
     -> i: depth of the base under the surface, V: volume under, drop: how far the level is below the spout, floats */
  function solve(o, l, d, vmax) {
    var fd = floatDepth(o, l), hi = fd == null ? d : Math.min(d, fd), i = hi, k, mid, lo;
    vmax = Math.max(vmax || 0, under(o, hi));
    if (under(o, hi) < vmax - 1e-9 && hi + (vmax - under(o, hi)) / AREA > d) {
      for (lo = hi - 10, k = 0; k < 50; k++) { mid = (lo + hi) / 2; if (mid + (vmax - under(o, mid)) / AREA > d) hi = mid; else lo = mid; }
      i = lo;
    }
    return { i: i, V: under(o, i), vmax: vmax, drop: (vmax - under(o, i)) / AREA, floats: fd != null && i > fd - 1e-6 };
  }
  function both(o, l) { return OBJ[o].short + ', ' + LIQ[l].table; }   // the last column of the table, and the key of the graph
  function r05(v) { return +(Math.round(v * 20) / 20).toFixed(2); }
  /* what the instruments show; err: friction in the newton meter (N), drip: liquid that stays on the spout (g) */
  function read(o, l, d, vmax, err, drip) {
    var q = solve(o, l, d, vmax), W = r05(weight(o));
    var F = q.floats ? 0 : r05(Math.max(0, weight(o) - upthrust(q.V, l) + (q.V > 0 ? err || 0 : 0)));
    return { depth: Math.round(Math.max(0, q.i) * 10) / 10, V: Math.round(q.V / 5) * 5, W: W, F: F, U: +(W - F).toFixed(2), m: Math.max(0, Math.round(q.vmax * LIQ[l].rho - (drip || 0))), full: q.i >= H, floats: q.floats, notFull: q.vmax - q.V > 2.5 };
  }
  var MODEL = { GF: GF, H: H, AREA: AREA, OBJ: OBJ, LIQ: LIQ, weight: weight, under: under, upthrust: upthrust, floatDepth: floatDepth, solve: solve, read: read, both: both };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;

  var S = root.LLLab.svg, K = root.LLLab.scene('upt'), A = root.LLLab.art, CX = 214, YS = 256, CM = 10, TH = 52, KX = 62, R = 60;
  var LC = { water: ['#c9e6fa', '#5ea7e0', '#2f7fc0'], salt: ['#cdf0ea', '#4fb0a6', '#1f8378'], oil: ['#ffeeb0', '#e2ab35', '#b27a10'] };
  K.css('[data-lab=upthrust] .lab-table td{white-space:nowrap}[data-lab=upthrust] .lab-table :is(td,th){padding-left:3px;padding-right:5px}.$-sea1{stop-color:#7cc3e8}.$-sea2{stop-color:#2f7fb0}html.dark .$-sea1{stop-color:#23406e}html.dark .$-sea2{stop-color:#0d1d3c}.$-hull{fill:#b5432a}.$-sail{fill:#fffaf0}@media(max-width:600px){[data-lab=upthrust] .lab-tile{flex-basis:40%}}html.dark .$-hull{fill:#6d2b20}html.dark .$-sail{fill:#9fb0cc}.$-face1{stop-color:#fffdf4}.$-face2{stop-color:#efe3c4}html.dark .$-face1{stop-color:#f4ead0}html.dark .$-face2{stop-color:#d6c69c}');
  var view = { key: '', n: 0, v: 0, m: 0, t: 0 };   // needle and beaker follow the model with a little delay, as real ones do
  function now(s, p) { return read(p.obj, p.liq, s.d, s.vmax, s.err[Math.round((Math.min(s.d, H) - DMIN) * 4)], s.drip); }
  function dialY(d) { return YS + d * CM - 50 - TH - 12 - R; }
  /* what to do next: the words on the bench top, and the same words under the picture on a phone */
  function say(s, p) {
    var r = now(s, p), marks = p.obj === 'metal' || p.obj === 'wood';
    return r.notFull ? 'The level is low. Lift out and refill the can first.'
      : r.floats ? 'The thread is loose: it floats. How much is under?'
        : r.full ? (s.d < DMAX ? 'All of it is under. Go deeper: what changes?' : 'This is as deep as it goes. Did the upthrust change?')
          : r.V > 0 ? (marks ? 'Read the mark at the liquid line. Record, then go deeper.' : 'Record, then go deeper.') : 'Pull the red knob or the object down.';
  }
  function pill(g, t, col) { S('rect', { x: 281, y: 138, width: 190, height: 25, rx: 12.5, fill: col }, g); K.txt(g, 376, 155, t, null, 'fill:#fff;font-size:14px;font-weight:700'); }
  function P(g, d, a) { return S('path', Object.assign({ d: d, fill: 'none' }, a || {}), g); }

  /* ---------- the newton meter: a brass dial, 0 to 6 N, one small mark for each 0.1 N ---------- */
  function dial(g, x, y, n) {
    var i, a, c, s, minor = '', mid = '', major = '';
    S('circle', { cx: x, cy: y - R - 2, r: 6, fill: 'none', stroke: '#9a6a17', 'stroke-width': 4 }, g);
    S('circle', { cx: x, cy: y, r: R, fill: 'url(#upt-brass)', stroke: '#6f4a0c', 'stroke-width': 1.2, filter: 'url(#ll-shadow)' }, g);
    S('circle', { cx: x, cy: y, r: R - 4, fill: 'none', stroke: '#fff3c4', 'stroke-opacity': 0.75, 'stroke-width': 1.4 }, g);
    S('circle', { cx: x, cy: y, r: R - 8, fill: 'url(#upt-face)', stroke: '#7a5210', 'stroke-width': 1.6 }, g);
    for (i = 0; i <= 60; i++) {
      a = (-150 + i * 5) * Math.PI / 180; s = Math.sin(a); c = -Math.cos(a);
      var r1 = i % 10 === 0 ? 39 : i % 5 === 0 ? 42.5 : 45, t = 'M' + (x + s * 49.5).toFixed(1) + ' ' + (y + c * 49.5).toFixed(1) + 'L' + (x + s * r1).toFixed(1) + ' ' + (y + c * r1).toFixed(1);
      if (i % 10 === 0) { major += t; K.txt(g, x + s * 30.5, y + c * 30.5 + 4.6, String(i / 10), null, 'font-size:13.5px;font-weight:800;fill:#33240a'); } else if (i % 5 === 0) mid += t; else minor += t;
    }
    P(g, minor, { stroke: '#5a4520', 'stroke-width': 0.8 }); P(g, mid, { stroke: '#33240a', 'stroke-width': 1.2 }); P(g, major, { stroke: '#33240a', 'stroke-width': 2 });
    K.txt(g, x, y + 41, 'N', null, 'font-size:15px;font-weight:800;fill:#7a5210');
    var h = S('g', { transform: 'rotate(' + (-150 + n * 50).toFixed(2) + ' ' + x + ' ' + y + ')' }, g);
    P(h, 'M' + (x - 2.6) + ' ' + (y + 15) + 'L' + (x - 1.6) + ' ' + (y - 22) + 'L' + x + ' ' + (y - 47) + 'L' + (x + 1.6) + ' ' + (y - 22) + 'L' + (x + 2.6) + ' ' + (y + 15) + 'z', { fill: '#a3162b', stroke: '#5f0a17', 'stroke-width': 0.6 });
    S('circle', { cx: x, cy: y, r: 6.5, fill: 'url(#upt-brass)', stroke: '#6f4a0c' }, g); S('circle', { cx: x, cy: y, r: 1.8, fill: '#4a3208' }, g);
    P(g, 'M' + (x - 40) + ' ' + (y - 27) + 'A48 48 0 0 1 ' + (x - 6) + ' ' + (y - 47.5) + 'Q' + (x - 26) + ' ' + (y - 32) + ' ' + (x - 40) + ' ' + (y - 27) + 'z', { fill: '#fff', 'fill-opacity': 0.5 });
    S('rect', { x: x - 5, y: y + R - 2, width: 10, height: 6, rx: 1.5, fill: 'url(#upt-brass)', stroke: '#6f4a0c', 'stroke-width': 0.8 }, g);
    P(g, 'M' + x + ' ' + (y + R + 4) + 'v2a4 4 0 1 1 -4 4', { stroke: '#8a5f14', 'stroke-width': 2.6, 'stroke-linecap': 'round' });
  }

  /* ---------- the four objects: x centre, y base ---------- */
  function crownPath(x, y) { return 'M' + (x - 37) + ' ' + (y - 2) + 'Q' + x + ' ' + (y + 5) + ' ' + (x + 37) + ' ' + (y - 2) + 'L' + (x + 42) + ' ' + (y - 38) + 'L' + (x + 29) + ' ' + (y - 19) + 'L' + (x + 21) + ' ' + (y - 44) + 'L' + (x + 10) + ' ' + (y - 20) + 'L' + x + ' ' + (y - 47) + 'L' + (x - 10) + ' ' + (y - 20) + 'L' + (x - 21) + ' ' + (y - 44) + 'L' + (x - 29) + ' ' + (y - 19) + 'L' + (x - 42) + ' ' + (y - 38) + 'z'; }
  function thing(g, o, x, y, clock) {
    var i, t = '', r = root.LLLab.rng(9), a, q;
    if (o === 'metal' || o === 'wood') {
      var w = o === 'wood', ink = w ? '#3d2408' : '#1e293b';
      S('circle', { cx: x, cy: y - 52, r: 3.6, fill: 'none', stroke: '#64748b', 'stroke-width': 2 }, g);
      S('rect', { x: x - 40, y: y - 50, width: 80, height: 50, rx: w ? 2.5 : 3.5, fill: 'url(#upt-' + (w ? 'oak' : 'metal') + ')', stroke: w ? '#6b4319' : '#64707d', 'stroke-width': 1.2 }, g);
      if (w) P(g, 'M' + (x - 2) + ' ' + (y - 42) + 'q20 -5 41 0M' + (x - 2) + ' ' + (y - 31) + 'q24 7 41 1M' + (x + 6) + ' ' + (y - 24) + 'q14 -4 20 2t13 4M' + (x - 2) + ' ' + (y - 13) + 'q20 6 41 -2M' + (x - 2) + ' ' + (y - 5) + 'q22 -4 41 0', { stroke: '#7a4d1c', 'stroke-opacity': 0.55, 'stroke-width': 1.3 });
      else P(g, 'M' + (x + 4) + ' ' + (y - 8) + 'l30 -34M' + (x + 14) + ' ' + (y - 6) + 'l22 -25', { stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
      for (i = 1; i < 20; i++) t += 'M' + (x - 39) + ' ' + (y - i * 2.5) + 'h' + (i % 5 ? 5 : 11);
      P(g, t, { stroke: ink, 'stroke-width': 0.9 });
      for (i = 50; i < 200; i += 50) K.txt(g, x - 26, y - i / 4 + 4, String(i), null, 'font-size:11px;font-weight:800;fill:' + ink, 'start');
      S('rect', { x: x - 37, y: y - 48.5, width: 74, height: 2.4, rx: 1.2, fill: '#fff', 'fill-opacity': 0.55 }, g);
    } else if (o === 'stone') {
      P(g, 'M' + (x - 40) + ' ' + (y - 24) + 'C' + (x - 40) + ' ' + (y - 42) + ' ' + (x - 20) + ' ' + (y - 50) + ' ' + (x + 2) + ' ' + (y - 50) + 'S' + (x + 40) + ' ' + (y - 41) + ' ' + (x + 40) + ' ' + (y - 25) + 'S' + (x + 22) + ' ' + y + ' ' + (x - 1) + ' ' + y + 'S' + (x - 40) + ' ' + (y - 8) + ' ' + (x - 40) + ' ' + (y - 24) + 'z', { fill: 'url(#upt-stone)', stroke: '#57514a', 'stroke-width': 1.2 });
      for (i = 0; i < 26; i++) { a = r() * 6.28; q = Math.sqrt(r()) * 0.86; S('circle', { cx: x + Math.cos(a) * q * 38, cy: y - 25 + Math.sin(a) * q * 23, r: 0.8 + r() * 1.7, fill: ['#3f3a35', '#f3ece2', '#b98c7c'][i % 3], 'fill-opacity': 0.75 }, g); }
      P(g, 'M' + x + ' ' + (y - 50) + 'q-9 25 0 50', { stroke: '#f8f4ea', 'stroke-width': 1.6 });
    } else {
      P(g, crownPath(x, y), { fill: 'url(#upt-crown)', stroke: '#7a5210', 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
      P(g, 'M' + (x - 38) + ' ' + (y - 12) + 'Q' + x + ' ' + (y - 5) + ' ' + (x + 38) + ' ' + (y - 12), { stroke: '#8a5f14', 'stroke-width': 1.6 });
      P(g, 'M' + (x - 36) + ' ' + (y - 7) + 'Q' + x + ' ' + y + ' ' + (x + 36) + ' ' + (y - 7), { stroke: '#fff6cf', 'stroke-width': 3, 'stroke-dasharray': '0.1 7.4', 'stroke-linecap': 'round' });
      [[-42, -38], [-21, -45], [0, -48], [21, -45], [42, -38]].forEach(function (b) { S('circle', { cx: x + b[0], cy: y + b[1], r: 3, fill: '#ffe08a', stroke: '#7a5210', 'stroke-width': 1 }, g); });
      a = 0.5 + 0.5 * Math.sin(clock * 1.7); P(g, 'M' + (x + 17) + ' ' + (y - 34) + 'v12m-6 -6h12', { stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-opacity': 0.25 + 0.7 * a });
    }
  }
  function thread(g, o, x, y0, y1) {
    var D = y1 - y0, b = Math.sqrt(Math.max(0, TH * TH - D * D)) * 0.62, c = { stroke: '#b45309', 'stroke-width': 1.8, 'stroke-linecap': 'round' };
    if (o === 'crown') P(g, 'M' + x + ' ' + y0 + 'V' + (y1 - 26) + 'M' + (x - 42) + ' ' + (y1 + 10) + 'L' + x + ' ' + (y1 - 26) + 'L' + (x + 42) + ' ' + (y1 + 10), c);
    else P(g, 'M' + x + ' ' + y0 + (b > 3 ? 'C' + (x + b) + ' ' + (y0 + 4) + ' ' + (x + b) + ' ' + (y1 - 6) + ' ' + x + ' ' + (y1 - 2) : 'V' + (y1 - 2)), c);
  }

  root.LLLab.register('upthrust', {
    title: 'Upthrust: why things feel lighter in water',
    mode: 'steps',
    controls: [
      { id: 'obj', label: 'Object on the thread', type: 'select', value: 'metal', options: Object.keys(OBJ).map(function (k) { return { v: k, label: OBJ[k].label }; }) },
      { id: 'liq', label: 'Liquid in the can', type: 'select', value: 'water', options: Object.keys(LIQ).map(function (k) { return { v: k, label: LIQ[k].label }; }) }
    ],
    actions: [{ id: 'refill', label: 'Lift out and refill the can' }],
    canAct: function (s) { return s.vmax > 0 || s.d > DMIN; },
    init: function (p, r) { var e = []; for (var i = 0; i < 37; i++) e.push((r() * 2 - 1) * 0.006); return { d: DMIN, vmax: 0, err: e, drip: r() * 0.8 }; },
    act: function (s) { return Object.assign({}, s, { d: DMIN, vmax: 0 }); },
    say: say,
    drag: function (s, p) {
      // both handles move the same clamp; the value is the height of the base of the object above the spout, so "down" is down
      var q = solve(p.obj, p.liq, s.d, s.vmax), oy = YS + (q.drop + q.i) * CM - 25;
      function h(id, x, y, label, y0) { return { id: id, x: x, y: y, label: label, value: -s.d, min: -DMAX, max: -DMIN, step: 0.25, text: q.i > 0 ? 'base ' + q.i.toFixed(1) + ' cm under the surface' : 'above the liquid', toValue: function (px, py) { return (y0 - py) / CM; } }; }
      return [h('clamp', KX, dialY(s.d), 'Clamp: move the newton meter and the object up or down', dialY(0)), h('object', CX + 30, oy, 'Object: pull it down into the liquid', YS - 25)];
    },
    set: function (s, id, v, p) { return Object.assign({}, s, { d: -v, vmax: solve(p.obj, p.liq, -v, s.vmax).vmax }); },
    readings: function (s, p) {
      var r = now(s, p);
      return { obj: p.obj, liq: p.liq, what: both(p.obj, p.liq), depth: r.depth, V: p.obj === 'crown' && r.V ? '?' : r.V, F: r.F, U: r.U, m: r.notFull ? '–' : r.m, full: r.full, floats: r.floats };
    },
    readoutText: function (r) { return r.what + '. Volume under the liquid: ' + r.V + ' cm³. Newton meter: ' + r.F.toFixed(2) + ' N. Upthrust: ' + r.U.toFixed(2) + ' N. Liquid pushed out: ' + (r.m === '–' ? 'refill the can first' : r.m + ' g') + '.' + (r.floats ? ' The object floats and the thread is loose.' : ''); },
    columns: [{ key: 'V', label: 'Volume under (cm³)', dp: 0, color: '#1F6FB2' }, { key: 'F', label: 'Newton meter (N)', dp: 2, color: '#7E22CE' }, { key: 'U', label: 'Upthrust (N)', dp: 2, color: '#15803D' }, { key: 'm', label: 'Pushed out (g)', dp: 0, color: '#0E7490' }, { key: 'depth', label: 'Depth (cm)', dp: 1 }, { key: 'what', label: 'Object and liquid' }],
    tiles: ['V', 'F', 'U', 'm'],
    graph: { x: 'V', y: 'U', xLabel: 'Volume under the liquid (cm³)', yLabel: 'Upthrust (N)', groupBySeries: true, join: false, fit: 'origin', xMax: function () { return 200; }, yMax: function () { return 2.5; },
      series: function (p) { return both(p.obj, p.liq); } },
    challenges: [
      { text: 'Does going deeper make more upthrust? Use an object that sinks. Record it at two depths that prove your answer.', hint: 'The whole object must be under the liquid both times, so that only the depth changes. Keep the depths at least 2 cm apart.',
        done: 'Once all of it is under, the volume stays the same, so the upthrust stays the same at every depth.',
        test: function (rows) { return rows.some(function (a) { return a.vals.full && rows.some(function (b) { return b.vals.full && b.vals.obj === a.vals.obj && b.vals.liq === a.vals.liq && b.vals.depth - a.vals.depth >= 1.95; }); }); } },
      { text: 'Record the oak block when it floats with a loose thread. Then make it float higher, with at least 30 cm³ less wood under the liquid.', hint: 'Each cm³ of a dense liquid pushes harder than each cm³ of a light one. The label on the bottle shows the density.',
        done: 'In cooking oil about 165 cm³ is under, in salt water only 130 cm³. The upthrust is the same both times: it equals the weight of the block.',
        test: function (rows) { var v = rows.filter(function (r) { return r.vals.floats; }).map(function (r) { return r.vals.V; }); return v.length > 1 && Math.max.apply(0, v) - Math.min.apply(0, v) >= 30; } },
      { text: 'A trader says that the crown is solid gold. Find its volume: make part of the aluminium block feel the same upthrust. Then work out the density and name the metal. Densities in g/cm³: aluminium 2.7, brass 8.5, silver 10.5, lead 11.3, gold 19.3.',
        hint: 'Record the crown fully under, then the block in the same liquid. Mass in g = weight in N ÷ 9.8 × 1000. Density = mass ÷ volume.',
        done: 'Same liquid, same upthrust, so the same volume: 60 cm³. Now finish the job. Mass in g = weight in air ÷ 9.8 × 1000. Density = mass ÷ 60. Which metal in the list fits? Was the trader right?',
        test: function (rows) { return rows.some(function (c) { return c.vals.obj === 'crown' && c.vals.full && rows.some(function (b) { return b.vals.obj === 'metal' && b.vals.liq === c.vals.liq && b.vals.V === 60 && Math.abs(b.vals.U - c.vals.U) < 0.051; }); }); } }
    ],
    notes: 'Model: upthrust = weight of the liquid pushed out, with g = 9.8 N/kg and typical densities at 20 °C. The newton meter reads to 0.05 N and has a little friction. A drop of liquid can stay on the spout. The volume of the thread and the upthrust of the air are left out, because both are very small. Volumes are read from the marks on the blocks; the volume of the stone under the liquid is worked out from its shape.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var clock = ctx.clock || 0, r = now(s, p), q = solve(p.obj, p.liq, s.d, s.vmax), o = p.obj, C = LC[p.liq], i, x, t;
      var mt = s.vmax * LIQ[p.liq].rho - (s.vmax ? s.drip : 0), dt = Math.min(0.05, Math.max(0, clock - view.t)), key = o + p.liq;
      if (!clock || view.key !== key || s.vmax === 0) { view.key = key; view.m = mt; if (!clock || s.d === DMIN) { view.m = Math.max(0, mt); } if (!clock) { view.n = r.F; view.v = 0; } }
      if (clock) { for (i = 0; i < 4; i++) { view.v += ((r.F - view.n) * 140 - view.v * 15) * dt / 4; view.n += view.v * dt / 4; } }
      var gap = mt - view.m, flow = clock && gap > 0.6; view.m = gap > 0 ? Math.min(mt, view.m + (gap * 3 + 12) * dt) : mt; view.t = clock;
      var d = K.room(g, { clock: clock, win: 478, wy: 24, ww: 134, wh: 92, lean: -80 });
      K.grad(d, 'upt-brass', [[0, '#fff0b8'], [0.28, '#e9bd55'], [0.6, '#b9821f'], [0.8, '#f0cd74'], [1, '#8f5f12']], { x2: 1, y2: 1 });
      K.grad(d, 'upt-face', [[0, '#fffdf4', 1, 'upt-face1'], [1, '#efe3c4', 1, 'upt-face2']], { r: 0.6, cy: 0.4 });
      K.grad(d, 'upt-metal', [[0, '#e3e8ee'], [0.35, '#f8fafc'], [0.6, '#c3cbd4'], [1, '#98a3af']], { x2: 1, y2: 1 });
      K.grad(d, 'upt-oak', [[0, '#e6b878'], [0.5, '#cf9a55'], [1, '#a87232']], { v: 1 });
      K.grad(d, 'upt-stone', [[0, '#d9cfc4'], [0.55, '#a79d93'], [1, '#6f675f']], { r: 0.75, cx: 0.36, cy: 0.3 });
      K.grad(d, 'upt-crown', [[0, '#b9821f'], [0.25, '#ffe594'], [0.5, '#e2ac38'], [0.75, '#fff0b8'], [1, '#a06c15']]);
      K.grad(d, 'upt-liq', [[0, C[0], 0.72], [1, C[1], 0.9]], { v: 1 });
      K.grad(d, 'upt-front', [[0, C[1], 0.2], [1, C[1], 0.42]], { v: 1 });
      K.grad(d, 'upt-sea', [[0, '#7cc3e8', 1, 'upt-sea1'], [1, '#2f7fb0', 1, 'upt-sea2']], { v: 1 });
      harbour(g, clock);

      /* stand, clamp, newton meter */
      var dy = dialY(s.d), hook = dy + R + 12;
      K.shadow(g, KX + 8, 361, 62, 6);
      S('rect', { x: KX - 38, y: 347, width: 88, height: 13, rx: 4, fill: 'url(#ll-steel)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: KX - 4, y: 14, width: 8, height: 335, rx: 4, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: KX, y: dy - 4.5, width: CX - KX - R + 6, height: 9, rx: 4, fill: 'url(#ll-metal)', stroke: '#64707d', 'stroke-width': 0.8 }, g);
      S('circle', { cx: KX, cy: dy, r: 15, fill: '#8f1d2c', stroke: '#4d0c15', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      t = ''; for (i = 0; i < 12; i++) { x = i * Math.PI / 6; t += 'M' + (KX + Math.cos(x) * 11).toFixed(1) + ' ' + (dy + Math.sin(x) * 11).toFixed(1) + 'L' + (KX + Math.cos(x) * 14.4).toFixed(1) + ' ' + (dy + Math.sin(x) * 14.4).toFixed(1); }
      P(g, t, { stroke: '#f0a5ae', 'stroke-width': 1.6 }); P(g, 'M' + KX + ' ' + (dy - 7) + 'v14m-4 -10l4 -4l4 4m-8 6l4 4l4 -4', { stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

      /* the can: back, liquid, object, front */
      var ly = YS + q.drop * CM, L = CX - 65, Rt = CX + 65, bot = 346, bob = r.floats && clock ? Math.sin(clock * 1.9) * 0.9 : 0, base = ly + q.i * CM + bob, w = '';
      K.shadow(g, CX + 6, 361, 92, 7);
      P(g, 'M' + L + ' 236a65 7 0 0 1 130 0', { stroke: 'var(--lab-glass)', 'stroke-width': 2, 'stroke-opacity': 0.7 });
      P(g, 'M' + L + ' ' + ly + 'V' + (bot - 8) + 'q0 8 8 8h114q8 0 8 -8V' + ly + 'z', { fill: 'url(#upt-liq)' });
      S('ellipse', { cx: CX, cy: ly, rx: 65, ry: 6, fill: C[0], 'fill-opacity': 0.9, stroke: C[2], 'stroke-opacity': 0.5 }, g);
      // spout, with liquid in it while the can is full
      var tip = Rt + 42, full = q.drop < 0.12 || flow;
      if (full) P(g, 'M' + (Rt - 2) + ' ' + (YS - 1) + 'L' + tip + ' ' + (YS + 5) + 'v4L' + (Rt - 2) + ' ' + (YS + 7) + 'z', { fill: C[1], 'fill-opacity': 0.75 });
      P(g, 'M' + Rt + ' ' + (YS - 5) + 'L' + (tip + 1) + ' ' + (YS + 1) + 'M' + Rt + ' ' + (YS + 9) + 'L' + (tip - 3) + ' ' + (YS + 11), { class: 'glass' });
      thread(g, o, CX, hook, base - 50);
      thing(g, o, CX, base, clock);
      if (q.i > 0) {
        // flat across the object, so that the mark at the water line can be read
        P(g, 'M' + L + ' ' + ly + 'h130V' + (bot - 8) + 'q0 8 -8 8h-114q-8 0 -8 -8z', { fill: 'url(#upt-front)' });
        for (i = 0; i <= 10; i++) w += (i ? 'L' : 'M') + (L + i * 13) + ' ' + (ly + 6 * Math.sqrt(1 - Math.pow((i - 5) / 5, 2)) + Math.sin(clock * 2.3 + i) * 0.5).toFixed(1);
        P(g, w, { stroke: '#fff', 'stroke-width': 1.2, 'stroke-opacity': 0.5 });
        if (q.i < H) P(g, 'M' + (CX - 46) + ' ' + ly + 'h92', { stroke: '#fff', 'stroke-width': 3.2, 'stroke-opacity': 0.9, 'stroke-linecap': 'round' });
        if (q.i < H) P(g, 'M' + (CX - 46) + ' ' + ly + 'h92', { stroke: C[2], 'stroke-width': 1.4, 'stroke-linecap': 'round' });
      } else if (s.vmax > 0 && clock) { t = (clock * 1.3) % 1; if (YS + s.d * CM + t * 16 < ly) S('circle', { cx: CX + 6, cy: YS + s.d * CM + 2 + t * 12, r: 1.8, fill: C[1] }, g); }
      for (i = 0; i < 4; i++) { x = L + 14 + ((i * 41 + clock * (4 + i)) % 92); P(g, 'M' + x + ' ' + (ly + 22 + i * 19) + 'q6 -3 12 0t12 0', { stroke: '#fff', 'stroke-opacity': 0.22 + 0.14 * Math.sin(clock * 1.5 + i * 2), 'stroke-width': 1.4, 'stroke-linecap': 'round' }); }
      P(g, 'M' + (L - 3) + ' 234q3 1 3 5V' + (bot - 4) + 'q0 12 12 12h106q12 0 12 -12V239q0 -4 3 -5', { fill: 'url(#ll-glass)', class: 'glass' });
      P(g, 'M' + L + ' 236a65 7 0 0 0 130 0', { stroke: 'var(--lab-glass)', 'stroke-width': 2 });
      S('rect', { x: L + 6, y: 349, width: 118, height: 6, rx: 3, fill: '#fff', 'fill-opacity': 0.4 }, g);
      P(g, 'M' + (L + 8) + ' 250V334', { stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.65 }); P(g, 'M' + (Rt - 7) + ' 276V322', { stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': 0.5 });

      /* balance and beaker */
      var bx = 354, pan = 334, lev = view.m / LIQ[p.liq].rho / 200;
      K.shadow(g, 398, 361, 104, 6);
      P(g, 'M306 358v-14q0 -6 6 -6h86l12 -28q2 -5 8 -5h60q8 0 8 8v45q0 2 -3 2h-174q-3 0 -3 -2z', { fill: 'url(#ll-metal)', stroke: '#64707d', 'stroke-width': 1, filter: 'url(#ll-shadow)' });
      S('rect', { x: 308, y: pan, width: 92, height: 5, rx: 2.5, fill: '#dfe5eb', stroke: '#64707d', 'stroke-width': 0.8 }, g);
      S('rect', { x: 412, y: 315, width: 66, height: 28, rx: 5, fill: '#06140c' }, g);
      K.txt(g, 470, 335, Math.round(Math.max(0, view.m)) + ' g', 'lcd-text', 'font-size:18px', 'end');
      if (flow) P(g, 'M' + (tip - 1) + ' ' + (YS + 8) + 'q7 2 8 12V' + (pan - 6 - 50 * lev), { stroke: C[1], 'stroke-width': Math.min(6, 2.2 + gap * 0.12), 'stroke-linecap': 'round' });
      A.beaker(g, { x: bx, y: pan, w: 78, h: 64, level: view.m > 0.5 ? 0.03 + lev * 0.95 : 0, col: 'url(#upt-liq)', op: 1 });

      bottle(g, p.liq, C);
      /* how the upthrust is found: a card on the wall */
      S('rect', { x: 300, y: 28, width: 152, height: 92, rx: 8, class: 'upt-card', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      S('circle', { cx: 376, cy: 32, r: 4, fill: '#C0186A' }, g);
      [['in air', r.W.toFixed(2) + ' N'], ['in liquid', q.i > 0 ? '− ' + r.F.toFixed(2) + ' N' : '?'], ['upthrust', q.i > 0 ? r.U.toFixed(2) + ' N' : '?']].forEach(function (v, j) {
        var y = 56 + j * 22 + (j === 2 ? 5 : 0), st = 'font-size:14px;font-weight:' + (j === 2 ? 800 : 600);
        K.txt(g, 312, y, v[0], 'upt-ink', st, 'start'); K.txt(g, 440, y, v[1], 'upt-ink', st, 'end');
      });
      S('line', { x1: 312, x2: 440, y1: 86, y2: 86, class: 'upt-str', 'stroke-width': 1.5 }, g);
      dial(g, CX, dy, view.n);

      if (r.floats && s.d * CM > q.i * CM + q.drop * CM + 1) pill(g, 'loose thread: it floats', '#15803D');
      else if (r.notFull) pill(g, 'low level: refill the can', '#B91C1C');
      K.txt(g, 20, 386, say(s, p), null, 'font-size:14px;font-weight:700;fill:#fff', 'start');
    },

    particles: {
      title: 'the liquid pushes',
      aria: 'Cross-section of the object in the liquid. Arrows show the push of the liquid on each side, longer where it is deeper. Beside it, arrows compare weight, upthrust and the pull of the thread',
      legend: [{ color: '#1F6FB2', label: 'Push of the liquid (longer = stronger)' }, { color: '#15803D', label: 'Upthrust: the pushes added up' }, { color: '#C2410C', label: 'Weight' }, { color: '#7E22CE', label: 'Pull of the thread' }],
      init: function (p, w, h, r) {
        var a = [], i; for (i = 0; i < 150; i++) a.push({ x: 8 + r() * 240, y: 6 + r() * 250, a: r() * 6.28, k: r() < 0.14 });
        return { a: a, t: 0, hit: [], r: r };
      },
      frame: function (Z, s, p, dt, w, h, g, cs) {
        Z.t += dt;
        var q = solve(p.obj, p.liq, s.d, s.vmax), o = p.obj, C = LC[p.liq], rho = LIQ[p.liq].rho, PX = 17, X0 = 65, W = 128, B = 205, T = B - 5 * PX, sy = B - q.i * PX, WL = 258;
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', i, j, cx = X0 + W / 2, cy = (T + B) / 2, pr = p.liq === 'oil' ? 6 : 4.6;
        function oval(x, y, e) { var a = (x - cx) / (W / 2 + e), b = (y - cy) / (B - cy + e); return a * a + b * b; }
        g.save(); g.beginPath(); g.rect(0, 0, WL, h); g.clip();
        var lg = g.createLinearGradient(0, sy, 0, h); lg.addColorStop(0, C[0]); lg.addColorStop(1, C[1]); g.globalAlpha = document.documentElement.classList.contains('dark') ? 0.68 : 0.45; g.fillStyle = lg; g.fillRect(0, sy, WL, h); g.globalAlpha = 1;
        Z.a.forEach(function (m) {
          var sp = 46 * dt; m.a += (Z.r() - 0.5) * 3 * dt; m.x += Math.cos(m.a) * sp; m.y += Math.sin(m.a) * sp;
          if (m.x < 6 || m.x > WL - 6) { m.a = Math.PI - m.a; m.x = Math.max(6, Math.min(WL - 6, m.x)); }
          if (m.y < 7 || m.y > 290) { m.a = -m.a; m.y = Math.max(7, Math.min(290, m.y)); }
          var Y = sy + m.y, e = pr + 1, inn = o === 'stone' ? oval(m.x, Y, e) < 1 : m.x > X0 - e && m.x < X0 + W + e && Y > T - e && Y < B + e;
          if (inn) {
            var deep = o === 'stone' ? oval(m.x, Y, e) < 0.72 : Math.min(m.x - X0, X0 + W - m.x, B - Y, T > sy ? Y - T : 99) > 9;
            if (deep) { m.x = Z.r() < 0.5 ? 8 + Z.r() * 46 : 204 + Z.r() * 46; Y = sy + 8 + Z.r() * 200; }   // the object came down here: this particle moved aside
            else if (o === 'stone') { var f = 1 / Math.sqrt(Math.max(0.02, oval(m.x, Y, e))); m.x = cx + (m.x - cx) * f; Y = cy + (Y - cy) * f; m.a = Math.atan2(Y - cy, m.x - cx); }
            else {
              var l = m.x - X0 + e, rr = X0 + W + e - m.x, u = T - e > sy + 7 ? Y - T + e : 1e3, b = B + e - Y, k = Math.min(l, rr, u, b);
              if (k === b) { Y = B + e; m.a = Math.abs(Math.sin(m.a)) ? Math.abs(m.a % Math.PI) : 1.57; } else if (k === u) { Y = T - e; m.a = -Math.abs(m.a % Math.PI); } else { m.x += k === l ? -l : rr; m.a = k === l ? Math.PI + (Z.r() - 0.5) : (Z.r() - 0.5); }
            }
            if (Y < sy + 7) { m.x = m.x < cx ? 8 + Z.r() * 40 : WL - 8 - Z.r() * 40; Y = sy + 7; }
            m.y = Y - sy; if (dt && !deep) Z.hit.push({ x: m.x, y: Y, t: 0.25 });
          }
          if (Y > h + 8) return;
          g.fillStyle = m.k && p.liq === 'salt' ? '#f8fafc' : C[2]; g.globalAlpha = 0.6; g.beginPath(); g.arc(m.x, Y, m.k && p.liq === 'salt' ? 3.2 : pr, 0, 6.283); g.fill();
          g.globalAlpha = 0.55; g.fillStyle = '#fff'; g.beginPath(); g.arc(m.x - 1.4, Y - 1.5, 1.3, 0, 6.283); g.fill(); g.globalAlpha = 1;
        });
        Z.hit = Z.hit.filter(function (q0) { q0.t -= dt; if (q0.t <= 0) return false; g.strokeStyle = '#1F6FB2'; g.globalAlpha = q0.t * 2.4; g.lineWidth = 1.5; g.beginPath(); g.arc(q0.x, q0.y, 4 + (0.25 - q0.t) * 26, 0, 6.283); g.stroke(); g.globalAlpha = 1; return true; }).slice(-24);
        g.strokeStyle = C[2]; g.lineWidth = 2; g.beginPath(); for (i = 0; i <= WL; i += 6) g.lineTo(i, sy + Math.sin(i * 0.06 + Z.t * 2) * 1.3); g.stroke();
        // the object
        var fl = { metal: '#c3cbd4', wood: '#d6a25e', stone: '#a79d93', crown: '#e2ac38' }[o], st = { metal: '#64707d', wood: '#6b4319', stone: '#57514a', crown: '#7a5210' }[o];
        g.fillStyle = fl; g.strokeStyle = st; g.lineWidth = 2.5; g.beginPath();
        if (o === 'stone') g.ellipse(cx, cy, W / 2, B - cy, 0, 0, 6.283);
        else if (o === 'crown') { [[-60, 0], [60, 0], [64, -65], [46, -34], [33, -76], [16, -34], [0, -84], [-16, -34], [-33, -76], [-46, -34], [-64, -65]].forEach(function (v) { g.lineTo(cx + v[0], B + v[1]); }); g.closePath(); }
        else g.rect(X0, T, W, B - T);
        g.fill(); g.stroke();
        // pushes: at right angles to each face, longer with depth
        var pts = [];
        if (o === 'stone') for (i = 0; i < 16; i++) { var a = (i + 0.5) * Math.PI / 8, nx = Math.cos(a) / (W / 2), ny = Math.sin(a) / (B - cy), nl = Math.hypot(nx, ny); pts.push([cx + Math.cos(a) * W / 2, cy + Math.sin(a) * (B - cy), nx / nl, ny / nl]); }
        else {
          for (i = 0; i < 5; i++) { x(X0 + 14 + i * 25, B, 0, 1); if (o !== 'crown') x(X0 + 14 + i * 25, T, 0, -1); }
          for (j = 0; j < 4; j++) { var yy = B - 10 - j * (o === 'crown' ? 15 : 21.5); x(X0 + (o === 'crown' ? 2 : 0), yy, -1, 0); x(X0 + W - (o === 'crown' ? 2 : 0), yy, 1, 0); }
          if (o === 'crown') [[-16, -34], [16, -34], [-46, -34], [46, -34]].forEach(function (v) { x(cx + v[0], B + v[1], 0, -1); });
        }
        function x(a0, b0, c0, d0) { pts.push([a0, b0, c0, d0]); }
        pts.forEach(function (v) {
          var dep = (v[1] - sy) / PX; if (dep < 0.15) return;
          var len = 5 + dep * rho * 5.2 + Math.sin(Z.t * 5 + v[0]) * 0.8; tip(v[0] + v[2] * (len + 2), v[1] + v[3] * (len + 2), v[0] + v[2] * 2, v[1] + v[3] * 2, '#1F6FB2', 2.6, 1);
        });
        g.restore();
        function tip(x1, y1, x2, y2, col, lw, halo) {
          var an = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), hl = Math.min(L, lw * 2.8), bx = x2 - Math.cos(an) * hl, by = y2 - Math.sin(an) * hl, hw = lw * 1.7;
          for (var k = halo ? 0 : 1; k < 2; k++) {
            g.strokeStyle = g.fillStyle = k ? col : 'rgba(255,255,255,.9)'; g.lineWidth = k ? lw : lw + 2.5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(bx, by); g.stroke();
            g.beginPath(); g.moveTo(x2, y2); g.lineTo(bx + Math.sin(an) * hw, by - Math.cos(an) * hw); g.lineTo(bx - Math.sin(an) * hw, by + Math.cos(an) * hw); g.closePath(); if (!k) { g.lineWidth = 2.5; g.stroke(); } g.fill();
          }
        }
        // the three forces on the object, to one scale
        var We = weight(o), U = Math.min(We, upthrust(q.V, p.liq)), Th = We - U, k = 20, gx = 280, gy = 160;
        g.strokeStyle = 'rgba(120,140,165,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(WL + 0.5, 0); g.lineTo(WL + 0.5, h); g.stroke();
        tip(gx, gy + 5, gx, gy + 5 + We * k, '#C2410C', 7);
        if (U > 0.03) tip(gx, gy - 5, gx, gy - 5 - U * k, '#15803D', 7);
        if (!q.floats && Th > 0.03) tip(gx, gy - 5 - U * k, gx, gy - 5 - We * k, '#7E22CE', 7);
        g.fillStyle = ink; g.beginPath(); g.arc(gx, gy, 5, 0, 6.283); g.fill();
        g.font = 'bold 12.5px sans-serif'; g.textAlign = 'left'; g.fillText('weight', gx + 14, gy + 10 + We * k / 2);
        if (U > 0.3) g.fillText('upthrust', gx + 14, gy - 2 - U * k / 2);
        if (!q.floats) g.fillText('thread', gx + 14, gy - 2 - (U + We) * k / 2);
        var nm = OBJ[o].name, Nm = nm.charAt(0).toUpperCase() + nm.slice(1);
        return q.i <= 0 ? 'The liquid is not touching ' + nm + ' yet, so the thread holds all of the weight.'
          : q.floats ? 'The upthrust is now as large as the weight, so ' + nm + ' floats and the thread is loose.'
            : q.i < H ? 'The liquid pushes up on the base. The side pushes cancel out. Go deeper and watch the arrows.'
              : 'The base is deeper than the top, so the push up is stronger than the push down. The difference is the upthrust.' + (q.i > 6 ? ' ' + Nm + ' is deeper now: both pushes grew by the same amount.' : '');
      }
    }
  });

  /* the sea in the window: a small boat that floats, of course */
  function harbour(g, clock) {
    var w = S('g', { 'clip-path': 'url(#upt-wclip)' }, g), y = 84, b = Math.sin(clock * 1.1) * 1.6, x = 512, i, t = '';
    S('rect', { x: 478, y: y, width: 134, height: 34, fill: 'url(#upt-sea)' }, w);
    var bo = S('g', { transform: 'translate(0 ' + b.toFixed(2) + ') rotate(' + (Math.sin(clock * 0.9) * 2.2).toFixed(2) + ' ' + x + ' 90)' }, w);
    P(bo, 'M' + x + ' 88V50', { stroke: '#7a5630', 'stroke-width': 2 });
    P(bo, 'M' + (x + 3) + ' 52q20 14 17 31h-17z', { class: 'upt-sail' }); P(bo, 'M' + (x - 3) + ' 58q-13 12 -13 25h13z', { class: 'upt-sail' });
    P(bo, 'M' + (x - 22) + ' 87h46l-8 12h-30z', { class: 'upt-hull' });
    for (i = 0; i < 5; i++) { var wx = 474 + ((i * 53 + clock * 5) % 140); t += 'M' + wx.toFixed(1) + ' ' + (96 + i * 4.4) + 'q5 -3 10 0t10 0'; }
    P(w, t, { stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 1.3 });
    S('rect', { x: 543, y: 24, width: 4, height: 92, class: 'upt-fr', 'stroke-width': 0.5 }, g); S('rect', { x: 478, y: 68, width: 134, height: 4, class: 'upt-fr', 'stroke-width': 0.5 }, g);
  }
  function bottle(g, l, C) {
    var x = 562;
    K.shadow(g, x, 361, 62, 6);
    P(g, 'M' + (x - 46) + ' 276q0 -6 0 -6q2 -16 28 -24v-22h36v22q26 8 28 24v82q0 8 -8 8h-76q-8 0 -8 -8z', { fill: C[1], 'fill-opacity': 0.75, filter: 'url(#ll-shadow)' });
    P(g, 'M' + (x - 46) + ' 270q2 -16 28 -24v-24h36v24q26 8 28 24v82q0 8 -8 8h-76q-8 0 -8 -8z', { fill: 'url(#ll-glass)', class: 'glass' });
    S('rect', { x: x - 20, y: 206, width: 40, height: 18, rx: 3, fill: 'url(#ll-cork)' }, g);
    P(g, 'M' + (x - 38) + ' 274V346', { stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.55 });
    S('rect', { x: x - 46, y: 284, width: 92, height: 50, class: 'upt-card', 'stroke-width': 1 }, g);
    K.txt(g, x, 305, LIQ[l].short, 'upt-ink', 'font-size:14px;font-weight:800'); K.txt(g, x, 324, LIQ[l].rho.toFixed(2) + ' g/cm³', 'upt-ink', 'font-size:14px;font-weight:600');
  }
})(typeof window !== 'undefined' ? window : this);
