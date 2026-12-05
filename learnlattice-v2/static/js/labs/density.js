/* Lab: Measuring density. Will it float?
 * Objects with typical densities (g/cm3): pine wood 0.50, candle wax 0.90, rubber stopper 1.15, PVC plastic 1.40,
 * granite pebble 2.70, aluminium 2.70, steel bolt 7.80. Liquids: water 1.00, salt water 1.20.
 * Mass on a balance to 0.1 g. Volume by displacement in a measuring cylinder read to 1 cm3.
 * An object floats if its density is less than the liquid's.
 */
(function (root) {
  'use strict';
  var OBJ = {
    wood: { label: 'Pine wood block', rho: 0.50, V: 48, col: '#d9b77a' }, wax: { label: 'Candle wax', rho: 0.90, V: 30, col: '#f3efe2' },
    rubber: { label: 'Rubber stopper', rho: 1.15, V: 18, col: '#8a3b3b' }, pvc: { label: 'PVC plastic cube', rho: 1.40, V: 27, col: '#7fb3d5' },
    rock: { label: 'Granite pebble', rho: 2.70, V: 14, col: '#9a948c' }, al: { label: 'Aluminium block', rho: 2.70, V: 20, col: '#c9ccd1' },
    steel: { label: 'Steel bolt', rho: 7.80, V: 6, col: '#6b7480' }
  };
  var LIQ = { water: { label: 'Water', rho: 1.00 }, salt: { label: 'Salt water', rho: 1.20 } };
  function mass(o) { return Math.round(OBJ[o].rho * OBJ[o].V * 10) / 10; }
  function floats(o, l) { return OBJ[o].rho < LIQ[l].rho; }
  var MODEL = { OBJ: OBJ, LIQ: LIQ, mass: mass, floats: floats };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  var PX = 'dens';
  /* ---------- visual helpers (local to this lab; drawing only) ---------- */
  var VCSS = '.$-k1{stop-color:#a9d8ff}.$-k2{stop-color:#fff1d6}.$-w1{stop-color:#dfc08f}.$-w2{stop-color:#b4885a}.$-w3{stop-color:#8a6238}.$-tl{stroke:#d6e2ef}.$-fr{fill:#f8fafc;stroke:#b6c4d3}.$-star{opacity:0}.$-sun{fill:#ffe39a}.$-hill{fill:#8cc58a}.$-cloud{fill:#fff;opacity:.9}.$-shaft{opacity:1}' +
    '.$-ink{fill:#1e293b}.$-mut{fill:#475569}.$-card{fill:#fff;stroke:#cbd5e1}.$-str{stroke:#334155}.$-prot{fill:#fff;fill-opacity:.35;stroke:#94a3b8}' +
    'html.dark .$-k1{stop-color:#07102b}html.dark .$-k2{stop-color:#26356a}html.dark .$-w1{stop-color:#7a5c3d}html.dark .$-w2{stop-color:#553e27}html.dark .$-w3{stop-color:#36271a}html.dark .$-tl{stroke:#18263f}' +
    'html.dark .$-fr{fill:#2a3852;stroke:#43546f}html.dark .$-star{opacity:1}html.dark .$-sun{fill:#eef2ff}html.dark .$-hill{fill:#1d3a2c}html.dark .$-cloud{opacity:.12}html.dark .$-shaft{opacity:.22}' +
    'html.dark .$-ink{fill:#e2e8f0}html.dark .$-mut{fill:#a9b8cc}html.dark .$-card{fill:#15223a;stroke:#344661}html.dark .$-str{stroke:#cbd5e1}html.dark .$-prot{fill:#8cbdeb;fill-opacity:.08;stroke:#5b7391}';
  function css(extra) {
    if (document.getElementById(PX + '-css')) return;
    var st = document.createElement('style'); st.id = PX + '-css';
    st.textContent = (VCSS + (extra || '')).replace(/\$/g, PX); document.head.appendChild(st);
  }
  function grad(d, id, stops, o) {
    o = o || {};
    var a = o.r ? { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r, fx: o.fx, fy: o.fy }
      : { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? (o.v ? 0 : 1) : o.x2, y2: o.y2 == null ? (o.v ? 1 : 0) : o.y2 };
    var gr = S(o.r ? 'radialGradient' : 'linearGradient', a, d);
    stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2], class: s[3] }, gr); });
    return 'url(#' + id + ')';
  }
  function tint(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)); });
    return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  function sphere(d, id, col) { return grad(d, id, [[0, '#ffffff', 0.95], [0.16, tint(col, 0.5)], [0.55, col], [1, tint(col, -0.5)]], { r: 0.7, cx: 0.38, cy: 0.34, fx: 0.32, fy: 0.27 }); }
  function shadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: 'url(#' + PX + '-shd)', opacity: op == null ? 1 : op }, g); }
  function txt(g, x, y, s, cls, st, anchor) { var t = S('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle', style: st || '' }, g); t.textContent = s; return t; }
  function arrow(g, x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), hw = (w || 5) * 1.6, hl = Math.min(L, (w || 5) * 2.6);
    var bx = x2 - Math.cos(a) * hl, by = y2 - Math.sin(a) * hl;
    S('line', { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, 'stroke-width': w || 5, 'stroke-linecap': 'round' }, g);
    S('path', { d: 'M' + x2 + ' ' + y2 + 'L' + (bx + Math.sin(a) * hw) + ' ' + (by - Math.cos(a) * hw) + 'L' + (bx - Math.sin(a) * hw) + ' ' + (by + Math.cos(a) * hw) + 'z', fill: col }, g);
  }
  /* wall tiles, optional window with sky and light shaft, wooden bench top; returns the <defs> */
  function room(g, o) {
    o = o || {}; css(o.css);
    var d = S('defs', null, g), i, clock = o.clock || 0;
    grad(d, PX + '-sky', [[0, '#a9d8ff', 1, PX + '-k1'], [1, '#fff1d6', 1, PX + '-k2']], { v: 1 });
    grad(d, PX + '-wood', [[0, '#dfc08f', 1, PX + '-w1'], [0.3, '#b4885a', 1, PX + '-w2'], [1, '#8a6238', 1, PX + '-w3']], { v: 1 });
    grad(d, PX + '-shd', [[0, '#0b1830', 0.34], [1, '#0b1830', 0]], { r: 0.5 });
    grad(d, PX + '-shaft', [[0, '#fff6d8', 0.5], [1, '#fff6d8', 0]], { v: 1 });
    grad(d, PX + '-back', [[0, '#0b1830', 0], [1, '#0b1830', 0.12]], { v: 1 });
    var pt = S('pattern', { id: PX + '-tile', width: 64, height: 40, patternUnits: 'userSpaceOnUse' }, d);
    S('path', { d: 'M0 .5H64M0 20.5H64M.5 0V20M32.5 20V40', class: PX + '-tl', fill: 'none', 'stroke-width': 1 }, pt);
    S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#' + PX + '-tile)', opacity: 0.8 }, g);
    if (o.win != null) {
      var wx = o.win, wy = o.wy || 24, ww = o.ww || 140, wh = o.wh || 100, cp = S('clipPath', { id: PX + '-wclip' }, d);
      S('rect', { x: wx, y: wy, width: ww, height: wh, rx: 3 }, cp);
      S('path', { d: 'M' + wx + ' ' + (wy + wh) + 'h' + ww + 'l' + (o.lean || -70) + ' ' + (360 - wy - wh) + 'h' + (-ww - 50) + 'z', fill: 'url(#' + PX + '-shaft)', class: PX + '-shaft' }, g);
      S('rect', { x: wx - 7, y: wy - 7, width: ww + 14, height: wh + 14, rx: 6, class: PX + '-fr', 'stroke-width': 1.5, filter: 'url(#ll-shadow)' }, g);
      var wg = S('g', { 'clip-path': 'url(#' + PX + '-wclip)' }, g);
      S('rect', { x: wx, y: wy, width: ww, height: wh, fill: 'url(#' + PX + '-sky)' }, wg);
      S('circle', { cx: wx + ww * 0.74, cy: wy + wh * 0.3, r: 11, class: PX + '-sun' }, wg);
      var rs = LLLab.rng(5);
      for (i = 0; i < 7; i++) S('circle', { cx: wx + rs() * ww, cy: wy + rs() * wh * 0.6, r: 0.9 + 0.5 * Math.sin(clock * 2 + i * 1.7), fill: '#fff', class: PX + '-star' }, wg);
      for (i = 0; i < 2; i++) {
        var cx = wx - 30 + ((clock * (4 + i * 2) + i * 70) % (ww + 60)), cy = wy + 22 + i * 20;
        S('path', { d: 'M' + cx + ' ' + cy + 'a9 9 0 0 1 16 -6a12 12 0 0 1 22 4a7 7 0 0 1 2 14h-38a7 7 0 0 1 -2 -12z', class: PX + '-cloud' }, wg);
      }
      S('path', { d: 'M' + wx + ' ' + (wy + wh) + 'V' + (wy + wh * 0.78) + 'Q' + (wx + ww * 0.3) + ' ' + (wy + wh * 0.62) + ' ' + (wx + ww * 0.6) + ' ' + (wy + wh * 0.8) + 'T' + (wx + ww) + ' ' + (wy + wh * 0.74) + 'V' + (wy + wh) + 'z', class: PX + '-hill' }, wg);
      S('rect', { x: wx, y: wy, width: ww * 0.45, height: wh, fill: '#fff', 'fill-opacity': 0.12 }, wg);
      S('rect', { x: wx + ww / 2 - 2, y: wy, width: 4, height: wh, class: PX + '-fr', 'stroke-width': 0.5 }, g);
      S('rect', { x: wx, y: wy + wh / 2 - 2, width: ww, height: 4, class: PX + '-fr', 'stroke-width': 0.5 }, g);
      S('rect', { x: wx - 12, y: wy + wh + 6, width: ww + 24, height: 6, rx: 2, class: PX + '-fr', 'stroke-width': 1 }, g);
    }
    S('rect', { x: 0, y: 296, width: 640, height: 64, fill: 'url(#' + PX + '-back)' }, g);
    S('rect', { x: 0, y: 360, width: 640, height: 40, fill: 'url(#' + PX + '-wood)' }, g);
    var r = LLLab.rng(11);
    for (i = 0; i < 6; i++) {
      var y = 368 + i * 5 + r() * 3;
      S('path', { d: 'M0 ' + y + 'C160 ' + (y - 3 + r() * 6) + ' 320 ' + (y + 4) + ' 480 ' + (y - 2) + 'S600 ' + y + ' 640 ' + (y + 1), fill: 'none', stroke: '#3a2412', 'stroke-opacity': 0.13, 'stroke-width': 1.2 }, g);
    }
    S('rect', { x: 0, y: 360, width: 640, height: 3, fill: '#fff', 'fill-opacity': 0.4 }, g);
    S('rect', { x: 0, y: 396, width: 640, height: 4, fill: '#000', 'fill-opacity': 0.18 }, g);
    return d;
  }
  /* a chunky digital timer / meter with a glowing LCD */
  function lcdBox(g, d, x, y, w, h, text, label, o) {
    o = o || {};
    grad(d, PX + '-case' + (o.id || ''), [[0, o.col ? tint(o.col, 0.25) : '#334155'], [1, o.col ? tint(o.col, -0.35) : '#111827']], { v: 1 });
    if (o.button !== false) { S('rect', { x: x + w / 2 - 10, y: y - 9, width: 20, height: 12, rx: 3, fill: '#64748b' }, g); S('rect', { x: x + w - 34, y: y - 6, width: 14, height: 9, rx: 3, fill: '#94a3b8' }, g); }
    S('rect', { x: x, y: y, width: w, height: h, rx: 16, fill: 'url(#' + PX + '-case' + (o.id || '') + ')', filter: 'url(#ll-shadow)' }, g);
    S('rect', { x: x + 2, y: y + 2, width: w - 4, height: h / 2, rx: 14, fill: '#fff', 'fill-opacity': 0.07 }, g);
    S('rect', { x: x + 10, y: y + 10, width: w - 20, height: h - 38, rx: 9, fill: '#06140c', stroke: '#000', 'stroke-opacity': 0.4 }, g);
    S('rect', { x: x + 13, y: y + 13, width: w - 26, height: (h - 38) / 2 - 3, rx: 7, fill: '#9ff5c1', 'fill-opacity': 0.06 }, g);
    var t = S('text', { x: x + w / 2, y: y + 10 + (h - 38) / 2 + (o.size || 24) * 0.36, 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:' + (o.size || 24) + 'px', filter: o.glow === false ? null : 'url(#ll-glow)' }, g);
    t.textContent = text;
    if (label) txt(g, x + w / 2, y + h - 10, label, null, 'fill:#cbd5e1;font-size:11.5px;font-weight:700');
  }
  var MAT = { wood: ['#ecd09a', '#d9b77a', '#a98445'], wax: ['#fffdf5', '#f3efe2', '#cfc6ab'], rubber: ['#b45a5a', '#8a3b3b', '#5a2222'], pvc: ['#b5d6ee', '#7fb3d5', '#4f86ab'], rock: ['#bdb7ae', '#9a948c', '#6c675f'], al: ['#f1f3f6', '#c9ccd1', '#8d939b'], steel: ['#9aa3ad', '#6b7480', '#3f4650'] };
  var since = { drop: null, key: '' };
  function sball(g, x, y, r, col) {
    var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, col); gr.addColorStop(1, 'rgba(0,0,0,.5)');
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = gr; g.fill();
  }

  root.LLLab.register('density', {
    title: 'Measuring density',
    mode: 'steps',
    controls: [
      { id: 'obj', label: 'Object', type: 'select', value: 'wood', options: Object.keys(OBJ).map(function (k) { return { v: k, label: OBJ[k].label }; }) },
      { id: 'liq', label: 'Liquid in the tank', type: 'select', value: 'water', options: Object.keys(LIQ).map(function (k) { return { v: k, label: LIQ[k].label }; }) }
    ],
    actions: [{ id: 'weigh', label: 'Weigh it' }, { id: 'vol', label: 'Measure volume by displacement' }, { id: 'drop', label: 'Put it in the tank' }],
    canAct: function (s, id) { return !s[id]; },
    init: function () { return {}; },
    act: function (s, id) { var o = Object.assign({}, s); o[id] = true; return o; },
    readings: function (s, p) {
      var m = s.weigh ? mass(p.obj) : null, V = s.vol ? OBJ[p.obj].V : null;
      return { obj: OBJ[p.obj].label, liq: LIQ[p.liq].label, m: m, V: V, rho: m != null && V ? Math.round(m / V * 100) / 100 : null, fate: s.drop ? (floats(p.obj, p.liq) ? 'floats' : 'sinks') : null };
    },
    readoutText: function (r) { return r.obj + ': mass ' + (r.m == null ? '?' : r.m.toFixed(1) + ' g') + '  ·  volume ' + (r.V == null ? '?' : r.V + ' cm³') + (r.rho != null ? '  ·  density ' + r.rho.toFixed(2) + ' g/cm³' : '') + (r.fate ? '  ·  it ' + r.fate + ' in ' + r.liq.toLowerCase() : ''); },
    columns: [{ key: 'obj', label: 'Object' }, { key: 'm', label: 'Mass (g)', dp: 1 }, { key: 'V', label: 'Volume (cm³)', dp: 0 }, { key: 'rho', label: 'Density (g/cm³)', dp: 2 }, { key: 'liq', label: 'Liquid' }, { key: 'fate', label: 'Floats or sinks' }],
    graph: { x: 'V', y: 'm', xLabel: 'Volume (cm³)', yLabel: 'Mass (g)', join: false, xMax: function () { return 50; }, yMax: function () { return 60; },
      series: function (p) { return OBJ[p.obj].label.toLowerCase(); } },
    notes: 'Typical densities for these materials. Density = mass ÷ volume. On the graph, steeper points are denser materials; any point above the line mass = volume is denser than water. Choose a new object to start again.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, O = OBJ[p.obj], sz = 14 + Math.cbrt(O.V) * 6, clock = ctx.clock || 0, i, m = MAT[p.obj];
      var d = room(g, { win: 30, wy: 26, ww: 124, wh: 80, lean: 40, clock: clock });
      grad(d, PX + '-mat', [[0, m[0]], [0.55, m[1]], [1, m[2]]], { x1: 0, y1: 0, x2: 1, y2: 1 });
      grad(d, PX + '-liq', [[0, p.liq === 'salt' ? '#dbeaf5' : '#bfe0f7', 0.8], [1, p.liq === 'salt' ? '#9fc2dc' : '#5ea7e0', 0.9]], { v: 1 });
      grad(d, PX + '-cyl', [[0, '#bfe0f7', 0.8], [1, '#6fb2e6', 0.9]], { v: 1 });
      var key = p.obj + p.liq;
      if (since.key !== key || !s.drop) { since.key = key; since.drop = s.drop ? clock : null; }
      else if (since.drop == null) since.drop = clock;
      function block(x, y, w) {
        S('rect', { x: x, y: y, width: w, height: w, rx: p.obj === 'rock' ? w * 0.3 : p.obj === 'rubber' ? 5 : 3, fill: 'url(#' + PX + '-mat)', stroke: 'rgba(0,0,0,.35)', filter: 'url(#ll-shadow)' }, g);
        var rr = LLLab.rng(4), j;
        if (p.obj === 'wood') for (j = 0; j < 3; j++) S('path', { d: 'M' + (x + 3) + ' ' + (y + w * (0.28 + j * 0.24)) + 'q' + w * 0.45 + ' ' + (j % 2 ? 3 : -3) + ' ' + (w - 6) + ' 0', fill: 'none', stroke: '#8a6232', 'stroke-opacity': 0.5 }, g);
        if (p.obj === 'rock') for (j = 0; j < 8; j++) S('circle', { cx: x + w * (0.2 + rr() * 0.6), cy: y + w * (0.2 + rr() * 0.6), r: 0.9 + rr(), fill: j % 2 ? '#4b4640' : '#e7e2da', 'fill-opacity': 0.8 }, g);
        if (p.obj === 'steel') for (j = 1; j < 5; j++) S('line', { x1: x + 2, x2: x + w - 2, y1: y + j * w / 5, y2: y + j * w / 5 - 2, stroke: '#2b3038', 'stroke-opacity': 0.5 }, g);
        if (p.obj === 'al') for (j = 1; j < 6; j++) S('line', { x1: x + 2, x2: x + w - 2, y1: y + j * w / 6, y2: y + j * w / 6, stroke: '#fff', 'stroke-opacity': 0.45, 'stroke-width': 0.8 }, g);
        if (p.obj === 'wax') S('line', { x1: x + w / 2, x2: x + w / 2, y1: y - 5, y2: y + 2, stroke: '#334155', 'stroke-width': 1.5 }, g);
        S('rect', { x: x + 3, y: y + 3, width: w - 6, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.55 }, g);
      }
      // balance
      shadow(g, 110, 362, 96, 6);
      A.balance(g, 110, 360, s.weigh ? mass(p.obj).toFixed(1) + ' g' : '0.0 g', 180);
      if (s.weigh && !s.vol) block(110 - sz / 2, 306 - sz, sz);
      // measuring cylinder 0-100 cm3
      var cx = 300, base = 346, scale = 2.2, w0 = 50 + (s.vol && !s.drop ? O.V : 0), ly = base - w0 * scale;
      shadow(g, cx, 361, 50, 5);
      S('path', { d: 'M' + (cx - 44) + ' 360l6 -12h76l6 12z', fill: '#cbd5e1', stroke: '#94a3b8' }, g);
      S('path', { d: 'M' + (cx - 23) + ' ' + ly + 'h46V' + base + 'h-46z', fill: 'url(#' + PX + '-cyl)' }, g);
      S('path', { d: 'M' + (cx - 23) + ' ' + ly + 'q23 7 46 0', fill: '#eaf6ff', 'fill-opacity': 0.8, stroke: '#4f8fc4', 'stroke-width': 1.2 }, g);
      S('rect', { x: cx - 18, y: ly + 6, width: 5, height: base - ly - 10, rx: 2.5, fill: '#fff', 'fill-opacity': 0.35 }, g);
      if (s.vol && !s.drop) block(cx - Math.min(20, sz / 2), base - Math.min(40, sz), Math.min(40, sz));
      S('path', { d: 'M' + (cx - 32) + ' 96q6 0 6 6V' + base + 'h52V102q0 -6 6 -6', fill: 'none', class: 'glass' }, g);
      S('path', { d: 'M' + (cx - 20) + ' 108V' + (base - 8), stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.6 }, g);
      for (var v = 0; v <= 100; v += 10) S('line', { x1: cx + 14, x2: cx + 26, y1: base - v * scale, y2: base - v * scale, stroke: '#2f3b4a', 'stroke-width': v % 50 ? 1 : 1.6 }, g);
      for (v = 0; v <= 100; v += 20) txt(g, cx + 32, base - v * scale + 4, String(v), PX + '-ink', 'font-size:11px;font-weight:800', 'start');
      A.pill(g, cx, 78, s.vol ? '50 → ' + (50 + O.V) + ' cm³' : '50 cm³ of water', '#1F6FB2');
      // tank of liquid, with a moving surface and light ripples
      var tx = 515, tb = 358, tl = tx - 90, tr = tx + 90, sy = tb - 4 - 156 * 0.82;
      shadow(g, tx, 362, 100, 6);
      S('path', { d: 'M' + (tl + 2) + ' ' + sy + 'H' + (tr - 2) + 'V' + (tb - 8) + 'q0 6 -6 6H' + (tl + 8) + 'q-6 0 -6 -6z', fill: 'url(#' + PX + '-liq)' }, g);
      var wave = 'M' + (tl + 2) + ' ' + sy;
      for (i = 0; i <= 12; i++) { var wx = tl + 2 + i * 176 / 12; wave += 'L' + wx + ' ' + (sy + Math.sin(clock * 2.2 + i * 0.9) * 1.6); }
      S('path', { d: wave + 'V' + (sy + 6) + 'H' + (tl + 2) + 'z', fill: '#fff', 'fill-opacity': 0.45 }, g);
      for (i = 0; i < 5; i++) {
        var cxr = tl + 20 + ((i * 37 + clock * (6 + i)) % 140), cyr = sy + 30 + (i * 23) % 90;
        S('path', { d: 'M' + cxr + ' ' + cyr + 'q8 -4 16 0t16 0', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35 + 0.2 * Math.sin(clock * 1.7 + i), 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
      }
      if (s.drop) {
        var fl = floats(p.obj, p.liq), sub = O.rho / LIQ[p.liq].rho, bob = fl ? Math.sin(clock * 1.6) * 1.2 : 0, oy = fl ? sy - sz + sz * sub + bob : 350 - sz;
        block(tx - sz / 2, oy, sz);
        S('rect', { x: tx - sz / 2 - 0.5, y: Math.max(oy, sy + 2), width: sz + 1, height: Math.max(0, oy + sz - Math.max(oy, sy + 2)), rx: 2, fill: 'url(#' + PX + '-liq)', 'fill-opacity': 0.5 }, g);
        if (fl) S('path', { d: 'M' + (tx - sz / 2 - 10) + ' ' + (sy + 1) + 'q5 -3 10 0M' + (tx + sz / 2) + ' ' + (sy + 1) + 'q5 -3 10 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-opacity': 0.7 }, g);
        // a few bubbles for the first seconds after it goes in
        var age = since.drop == null ? 99 : clock - since.drop;
        if (clock > 0 && age < 4) A.bubbles(g, { n: Math.round(8 * (1 - age / 4)), t: clock, x0: fl ? tx + sz / 2 + 3 : tx - sz / 2, x1: fl ? tx + sz / 2 + 16 : tx + sz / 2, y0: fl ? 340 : 350 - sz / 2, y1: sy + 2, seed: 6, r: 1.5 });
      }
      S('path', { d: 'M' + (tl - 4) + ' ' + (tb - 170) + 'q4 0 4 4V' + (tb - 10) + 'q0 10 10 10H' + (tr - 10) + 'q10 0 10 -10V' + (tb - 166) + 'q0 -4 4 -4', fill: 'none', class: 'glass' }, g);
      S('path', { d: 'M' + (tl + 7) + ' ' + (tb - 158) + 'V' + (tb - 16), stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      A.pill(g, 515, 170, LIQ[p.liq].label + ': ' + LIQ[p.liq].rho.toFixed(2) + ' g/cm³', '#0E7490');
      if (s.drop) A.pill(g, 515, 140, floats(p.obj, p.liq) ? 'it floats' : 'it sinks', floats(p.obj, p.liq) ? '#15803D' : '#B91C1C');
    },

    particles: {
      focus: function (st) { return st.drop ? { x: 515, y: 260, r: 26 } : null; },
      title: 'Particle packing',
      legend: [{ color: '#888', label: 'Particles in 1 cm³ (not to scale)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#556', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#8aa';
        P.t = (P.t || 0) + dt;
        function box(x, rho, label, col, liquid) {
          var bg = g.createLinearGradient(x, 60, x + 140, 200); bg.addColorStop(0, 'rgba(255,255,255,.10)'); bg.addColorStop(1, 'rgba(120,150,190,.12)');
          g.fillStyle = bg; g.fillRect(x, 60, 140, 140);
          g.strokeStyle = mut; g.lineWidth = 2; g.strokeRect(x, 60, 140, 140);
          var n = Math.round(Math.sqrt(rho) * 5), step = 140 / n, rr = Math.min(step / 2 - 1, 4 + rho * 1.2);
          for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
            var jx = liquid ? Math.sin(P.t * 2 + i * 1.3 + j * 2.1) * step * 0.12 : Math.sin(P.t * 9 + i + j * 1.7) * 0.6, jy = liquid ? Math.cos(P.t * 1.7 + i * 2.3 + j) * step * 0.12 : Math.cos(P.t * 8 + i * 1.3 + j) * 0.6;
            sball(g, x + step / 2 + i * step + jx, 60 + step / 2 + j * step + jy, rr, col);
          }
          g.fillStyle = ink; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(label, x + 70, 222);
          g.font = '12px sans-serif'; g.fillText(rho.toFixed(2) + ' g/cm³', x + 70, 240); g.textAlign = 'left';
        }
        var ro = OBJ[p.obj].rho, rl = LIQ[p.liq].rho;
        box(20, ro, OBJ[p.obj].label, OBJ[p.obj].col === '#f3efe2' ? '#c9b98a' : OBJ[p.obj].col, false);
        box(200, rl, LIQ[p.liq].label, '#3b82c4', true);
        g.fillStyle = ro < rl ? '#15803D' : '#B91C1C'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText(ro < rl ? '<' : ro > rl ? '>' : '=', 180, 140);
        g.font = 'bold 13px sans-serif'; g.fillStyle = s.drop ? g.fillStyle : ink; g.fillText(s.drop ? (ro < rl ? 'less dense than the liquid: it floats' : 'denser than the liquid: it sinks') : 'object vs liquid: which packs more mass?', w / 2, 34); g.textAlign = 'left';
        return 'Density is how much mass is packed into each cm³. If the object packs less mass per cm³ than the liquid, it floats.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
