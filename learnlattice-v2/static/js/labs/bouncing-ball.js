/* Lab: Energy and the bouncing ball.
 * A ball is dropped from rest next to a metre ruler. Air resistance is ignored; at each bounce the ball keeps a
 * fraction k of its energy, so it rises to k x the height it fell from (k = e^2, e = coefficient of restitution).
 *   k on a hard floor: super ball 0.80, tennis ball 0.55, table-tennis ball 0.65, rubber ball 0.70, plasticine 0.02
 *   On carpet, k is multiplied by 0.75.
 * The first bounce height is read by eye against the ruler: nearest 1 cm, with a reading error of up to +/-2 cm.
 * Fall time t = sqrt(2h / g), g = 9.8 m/s2. The animation runs in real time.
 */
(function (root) {
  'use strict';
  var GR = 9.8;
  var BALL = { super: { name: 'Super ball', k: 0.8, col: '#C0186A', r: 9 }, tennis: { name: 'Tennis ball', k: 0.55, col: '#c6e03a', r: 13 }, tt: { name: 'Table-tennis ball', k: 0.65, col: '#f97316', r: 8 }, rubber: { name: 'Rubber ball', k: 0.7, col: '#1F6FB2', r: 11 }, clay: { name: 'Plasticine ball', k: 0.02, col: '#8b5cf6', r: 10 } };
  var FLOOR = { hard: 1, carpet: 0.75 };
  function kept(ball, floor) { return BALL[ball].k * FLOOR[floor]; }
  function bounce(h, ball, floor) { return h * kept(ball, floor); }
  // height (cm) at time t (s) after release from h0 cm
  function height(h0, k, t) {
    var h = h0 / 100, tt = t;
    var tf = Math.sqrt(2 * h / GR);
    if (tt < tf) return (h - 0.5 * GR * tt * tt) * 100;
    tt -= tf;
    for (var n = 0; n < 12; n++) {
      h *= k; if (h < 0.002) return 0;
      var up = Math.sqrt(2 * h / GR);
      if (tt < 2 * up) { var v = GR * up; return (v * tt - 0.5 * GR * tt * tt) * 100; }
      tt -= 2 * up;
    }
    return 0;
  }
  // number of bounces completed by time t
  function bounces(h0, k, t) {
    var h = h0 / 100, tt = t - Math.sqrt(2 * h / GR), n = 0;
    while (tt >= 0 && n < 12) { n++; h *= k; if (h < 0.002) return 12; tt -= 2 * Math.sqrt(2 * h / GR); }
    return n;
  }
  var MODEL = { BALL: BALL, kept: kept, bounce: bounce, height: height, bounces: bounces };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  var PX = 'bb';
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
  // times (s) of each impact with the floor, from the same motion as height() (drawing only)
  function impacts(h0, k, upto) {
    var h = h0 / 100, t = Math.sqrt(2 * h / GR), out = [];
    for (var n = 0; n < 12 && t <= upto; n++) { out.push({ t: t, lost: (1 - k) * Math.pow(k, n) }); h *= k; if (h < 0.002) break; t += 2 * Math.sqrt(2 * h / GR); }
    return out;
  }
  function ballArt(g, d, id, cx, cy, rx, ry, B) {
    var fill = sphere(d, PX + '-' + id, B.col);
    S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: fill, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 0.8 }, g);
    if (id === 'tennis') {
      S('path', { d: 'M' + (cx - rx * 0.95) + ' ' + (cy - ry * 0.3) + 'Q' + cx + ' ' + (cy + ry * 0.2) + ' ' + (cx - rx * 0.2) + ' ' + (cy + ry * 0.95), fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': 0.9 }, g);
      S('path', { d: 'M' + (cx + rx * 0.95) + ' ' + (cy + ry * 0.3) + 'Q' + cx + ' ' + (cy - ry * 0.2) + ' ' + (cx + rx * 0.2) + ' ' + (cy - ry * 0.95), fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-opacity': 0.9 }, g);
    } else if (id === 'super') {
      S('path', { d: 'M' + (cx - rx * 0.8) + ' ' + cy + 'Q' + cx + ' ' + (cy - ry * 0.9) + ' ' + (cx + rx * 0.8) + ' ' + cy, fill: 'none', stroke: '#fde047', 'stroke-width': 1.6, 'stroke-opacity': 0.85 }, g);
      S('path', { d: 'M' + (cx - rx * 0.6) + ' ' + (cy + ry * 0.45) + 'Q' + cx + ' ' + (cy - ry * 0.1) + ' ' + (cx + rx * 0.6) + ' ' + (cy + ry * 0.45), fill: 'none', stroke: '#38bdf8', 'stroke-width': 1.4, 'stroke-opacity': 0.85 }, g);
    } else if (id === 'rubber') {
      S('path', { d: 'M' + (cx - rx) + ' ' + cy + 'Q' + cx + ' ' + (cy + ry * 0.5) + ' ' + (cx + rx) + ' ' + cy, fill: 'none', stroke: '#fbbf24', 'stroke-width': 2.2 }, g);
    } else if (id === 'clay') {
      S('circle', { cx: cx + rx * 0.3, cy: cy + ry * 0.2, r: 1.6, fill: '#5b21b6', 'fill-opacity': 0.6 }, g); S('circle', { cx: cx - rx * 0.35, cy: cy + ry * 0.45, r: 1.2, fill: '#5b21b6', 'fill-opacity': 0.6 }, g);
    }
    S('ellipse', { cx: cx - rx * 0.35, cy: cy - ry * 0.42, rx: rx * 0.3, ry: ry * 0.18, fill: '#fff', 'fill-opacity': id === 'tt' ? 0.45 : 0.75 }, g);
  }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  root.LLLab.register('bouncing-ball', {
    title: 'Energy and the bouncing ball',
    mode: 'timed', maxTime: 4, recordOnDone: true,
    controls: [
      { id: 'h', label: 'Drop height', type: 'range', min: 20, max: 200, step: 20, value: 100, unit: 'cm' },
      { id: 'ball', label: 'Ball', type: 'select', value: 'tennis', options: Object.keys(BALL).map(function (k) { return { v: k, label: BALL[k].name }; }) },
      { id: 'floor', label: 'Floor', type: 'select', value: 'hard', options: [{ v: 'hard', label: 'Hard floor' }, { v: 'carpet', label: 'Carpet' }] }
    ],
    tiles: ['h', 'b', 'pc'],
    init: function (p, r) { return { t: 0, peak: 0, err: Math.round(r() * 4 - 2) }; },
    step: function (s, dt, p) {
      var t = s.t + dt, h0 = +p.h, tf = Math.sqrt(2 * h0 / 100 / GR), peak = s.peak;
      if (t > tf + 0.02) { var up = Math.sqrt(2 * bounce(h0, p.ball, p.floor) / 100 / GR); if (t >= tf + up) peak = bounce(h0, p.ball, p.floor); }
      return { t: t, peak: peak, err: s.err };
    },
    readings: function (s, p) {
      var b = s.peak > 0 ? Math.max(0, Math.round(s.peak) + s.err) : 0, h0 = +p.h;
      return { ball: BALL[p.ball].name, floor: p.floor, h: h0, b: b, pc: s.peak > 0 ? Math.round(b / h0 * 100) : 0, time: s.t };
    },
    readoutText: function (r) { return r.ball + ' dropped from ' + r.h + ' cm' + (r.b ? '  ·  first bounce: ' + r.b + ' cm (' + r.pc + '% of the drop)' : ''); },
    columns: [{ key: 'ball', label: 'Ball' }, { key: 'floor', label: 'Floor' }, { key: 'h', label: 'Drop height (cm)', dp: 0 }, { key: 'b', label: 'Bounce height (cm)', dp: 0 }, { key: 'pc', label: 'Energy kept (%)', dp: 0 }],
    graph: { x: 'h', y: 'b', xLabel: 'Drop height (cm)', yLabel: 'Height of first bounce (cm)', groupBySeries: true, join: false, xMax: function () { return 200; }, yMax: function () { return 180; },
      series: function (p) { return BALL[p.ball].name + (p.floor === 'carpet' ? ' (carpet)' : ''); } },
    notes: 'Illustrative model. As the ball falls, gravitational potential energy is transferred to kinetic energy. At each bounce some energy is transferred to the surroundings as heat and sound, so the ball never returns to its starting height. Bounce height ÷ drop height shows the fraction of energy kept. Reading by eye adds an error, so repeat each drop.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, B = BALL[p.ball], h0 = +p.h, floorY = 352, scale = 1.5, k = kept(p.ball, p.floor), i;
      var hNow = s.t > 0 ? Math.max(0, height(h0, k, s.t)) : h0;
      var d = room(g, { win: 482, wy: 24, ww: 128, wh: 80, clock: ctx.clock });
      grad(d, PX + '-ruler', [[0, '#fff3b8'], [0.5, '#f6d77a'], [1, '#e2b94a']], { x1: 0, x2: 1 });
      // floor mat for the drop
      S('rect', { x: 120, y: floorY - 2, width: 360, height: 10, rx: 3, fill: p.floor === 'carpet' ? '#9b3d3d' : '#94a3b8', 'fill-opacity': p.floor === 'carpet' ? 1 : 0.55 }, g);
      if (p.floor === 'carpet') { var cr = LLLab.rng(9); for (i = 0; i < 60; i++) { var fx = 124 + cr() * 352; S('line', { x1: fx, x2: fx + cr() * 2 - 1, y1: floorY + 6, y2: floorY - 4 - cr() * 2, stroke: i % 2 ? '#c25858' : '#6f2626', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g); } }
      else S('rect', { x: 122, y: floorY - 2, width: 356, height: 2, fill: '#fff', 'fill-opacity': 0.6 }, g);
      // metre ruler 0-200 cm
      S('rect', { x: 190, y: floorY - 200 * scale - 6, width: 30, height: 200 * scale + 6, rx: 2, fill: 'url(#' + PX + '-ruler)', stroke: '#b8962e', filter: 'url(#ll-shadow)' }, g);
      for (var c = 0; c <= 200; c += 10) {
        var y = floorY - c * scale;
        S('line', { x1: 190, x2: 190 + (c % 50 ? 9 : 16), y1: y, y2: y, stroke: '#3b2f10', 'stroke-width': c % 50 ? 1 : 1.6 }, g);
        if (c % 50 === 0) txt(g, 224, y + 4, String(c), PX + '-ink', 'font-size:11px;font-weight:800', 'start');
      }
      // release clamp
      shadow(g, 446, 361, 50, 5);
      A.stand(g, { x: 440, top: 20, arms: [{ y: floorY - h0 * scale - B.r - 6, to: 300 }] });
      S('line', { x1: 225, x2: 330, y1: floorY - h0 * scale, y2: floorY - h0 * scale, stroke: '#B91C1C', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g);
      if (s.peak > 0) S('line', { x1: 225, x2: 330, y1: floorY - s.peak * scale, y2: floorY - s.peak * scale, stroke: '#15803D', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g);
      // impact flash: sound rings and heating, strength from the energy lost at that bounce
      var hits = s.t > 0 ? impacts(h0, k, s.t) : [], last = hits[hits.length - 1];
      if (last && s.t - last.t < 0.45) {
        var age = s.t - last.t, e = Math.min(1, 0.35 + last.lost * 1.6), fade = 1 - age / 0.45;
        S('ellipse', { cx: 300, cy: floorY, rx: 10 + 26 * e, ry: 4 + 4 * e, fill: '#f97316', opacity: 0.55 * fade * e, filter: 'url(#ll-glow)' }, g);
        for (i = 0; i < 3; i++) {
          var rad = 14 + (age + i * 0.07) * 150;
          S('path', { d: 'M' + (300 - rad) + ' ' + floorY + 'A' + rad + ' ' + rad * 0.55 + ' 0 0 1 ' + (300 + rad) + ' ' + floorY, fill: 'none', stroke: '#C27A1E', 'stroke-width': 2, 'stroke-opacity': Math.max(0, 0.7 * fade * e - i * 0.15) }, g);
        }
      }
      // shadow under the ball
      var lift = hNow * scale;
      shadow(g, 300, floorY + 2, B.r * 1.2 + lift * 0.04, 3 + lift * 0.006, Math.max(0.2, 1 - lift / 320));
      // motion trail
      if (s.t > 0) for (i = 4; i >= 1; i--) {
        var ti = s.t - i * 0.03; if (ti <= 0) continue;
        var hi = Math.max(0, height(h0, k, ti)); if (Math.abs(hi - hNow) < 1.5) continue;
        S('circle', { cx: 300, cy: floorY - hi * scale - B.r, r: B.r * (1 - i * 0.06), fill: B.col, opacity: 0.22 * (1 - i / 5) }, g);
      }
      // ball, squashed when touching the floor
      var by = floorY - hNow * scale - B.r, touch = hNow < 0.6 && s.t > 0, sq = touch ? 0.7 : 1;
      ballArt(g, d, p.ball, 300, touch ? floorY - B.r * sq : by, B.r * (2 - sq), B.r * sq, B);
      A.pill(g, 360, floorY - h0 * scale - 12, 'drop ' + h0 + ' cm', '#B91C1C');
      if (s.peak > 0) A.pill(g, 372, floorY - s.peak * scale + 14, 'bounce ≈ ' + Math.round(s.peak) + ' cm', '#15803D');
      // energy bars
      var ep = hNow / h0, lost = s.t > 0 ? 1 - Math.pow(k, bounces(h0, k, s.t)) : 0;
      var bars = [['GPE', ep, '#1F6FB2', '#6aa8e8'], ['KE', Math.max(0, 1 - ep - lost), '#C0186A', '#f06aa8'], ['heat + sound', lost, '#C27A1E', '#f4b25e']];
      bars.forEach(function (b, bi) {
        var x = 500 + bi * 46, H = 136, hgt = H * Math.max(0, Math.min(1, b[1]));
        grad(d, PX + '-bar' + bi, [[0, b[3]], [0.5, b[2]], [1, b[2]]], { x1: 0, x2: 1 });
        S('rect', { x: x, y: 200, width: 30, height: H, rx: 8, class: PX + '-card', 'stroke-width': 1 }, g);
        if (hgt > 0.5) {
          S('rect', { x: x, y: 200 + H - hgt, width: 30, height: hgt, rx: Math.min(8, hgt / 2), fill: 'url(#' + PX + '-bar' + bi + ')' }, g);
          if (hgt > 10) S('rect', { x: x + 4, y: 203 + H - hgt, width: 5, height: hgt - 6, rx: 2.5, fill: '#fff', 'fill-opacity': 0.35 }, g);
        }
        txt(g, x + 15, 352, b[0], PX + '-ink', 'font-size:10px;font-weight:800');
      });
      A.pill(g, 569, 182, 'energy stores', '#475569');
    },

    particles: {
      focus: { x: 300, y: 340, r: 20 },
      title: 'Energy transfers in one bounce',
      legend: [{ color: '#1F6FB2', label: 'Gravitational potential energy' }, { color: '#C0186A', label: 'Kinetic energy' }, { color: '#C27A1E', label: 'Heat and sound to the surroundings' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var k = kept(p.ball, p.floor), cy = h / 2, steps = [['Top', '#1F6FB2', 1], ['Falling', '#C0186A', 1], ['Bounce', '#C27A1E', 1 - k], ['Back up', '#1F6FB2', k]];
        var ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', mut = (cs && cs.getPropertyValue('--lab-muted').trim()) || '#99a';
        // which stage is happening now on the bench
        var h0 = +p.h, hits = s.t > 0 ? impacts(h0, k, s.t) : [], cur = 0;
        if (s.t > 0) { var lastI = hits[hits.length - 1]; cur = !lastI ? 1 : s.t - lastI.t < 0.12 ? 2 : 3; }
        P.t = (P.t || 0) + dt;
        var step = (w - 100) / 3;
        g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
        steps.forEach(function (st, i) {
          var x = 50 + i * step, r0 = 14 + 26 * st[2];
          if (i === cur) { g.strokeStyle = st[1]; g.lineWidth = 3; g.globalAlpha = 0.5 + 0.3 * Math.sin(P.t * 6); g.beginPath(); g.arc(x, cy, r0 + 8, 0, 6.283); g.stroke(); g.globalAlpha = 1; }
          var gr = g.createRadialGradient(x - r0 * 0.35, cy - r0 * 0.4, r0 * 0.1, x, cy, r0);
          gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, st[1]); gr.addColorStop(1, 'rgba(0,0,0,.45)');
          g.fillStyle = st[1]; g.beginPath(); g.arc(x, cy, r0, 0, 6.283); g.fill(); g.fillStyle = gr; g.fill();
          g.fillStyle = i === cur ? st[1] : ink; g.fillText(st[0], x, cy + 58);
          if (i < 3) {
            g.strokeStyle = mut; g.fillStyle = mut; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 44, cy); g.lineTo(x + step - 50, cy); g.stroke();
            g.beginPath(); g.moveTo(x + step - 44, cy); g.lineTo(x + step - 52, cy - 5); g.lineTo(x + step - 52, cy + 5); g.closePath(); g.fill();
          }
        });
        // energy leaving at the bounce: sound arcs and heat wiggles
        var bx = 50 + 2 * step, ph = (P.t * 0.8) % 1;
        g.strokeStyle = '#C27A1E'; g.lineWidth = 2;
        var br0 = 14 + 26 * (1 - k);
        for (var j = 0; j < 3; j++) { var rr2 = br0 + 6 + ((ph + j / 3) % 1) * 28; g.globalAlpha = 1 - ((ph + j / 3) % 1); g.beginPath(); g.arc(bx, cy, rr2, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
        g.globalAlpha = 1;
        g.fillStyle = '#C27A1E'; g.font = 'bold 11px sans-serif'; g.fillText('heat + sound', bx, cy - br0 - 40);
        g.fillStyle = ink; g.font = 'bold 12px sans-serif'; g.fillText(Math.round(k * 100) + '% of the energy is kept after each bounce', w / 2, 34);
        g.textAlign = 'left';
        return 'Energy is never destroyed: at each bounce some is transferred to the surroundings by heating and sound, so each bounce is lower.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
