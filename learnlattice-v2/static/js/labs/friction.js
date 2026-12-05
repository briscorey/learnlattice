/* Lab: Friction on different surfaces.
 * A 200 g wooden block, with 0 to 3 extra 100 g masses, is pulled with a newtonmeter until it starts to move.
 * Force to start it moving = mu x weight (g = 9.8 N/kg). Typical starting-friction coefficients for wood on:
 *   glass 0.25, varnished wood 0.40, carpet 0.60, sandpaper 0.90, rubber mat 1.00.
 * Newtonmeter read to 0.1 N, and the peak is hard to catch: each pull reads up to 0.2 N either side.
 */
(function (root) {
  'use strict';
  var SURF = { glass: { mu: 0.25, label: 'Glass' }, wood: { mu: 0.40, label: 'Varnished wood' }, carpet: { mu: 0.60, label: 'Carpet' }, sand: { mu: 0.90, label: 'Sandpaper' }, rubber: { mu: 1.00, label: 'Rubber mat' } };
  function weight(extra) { return (0.2 + 0.1 * extra) * 9.8; }
  function friction(surf, extra) { return SURF[surf].mu * weight(extra); }
  var MODEL = { SURF: SURF, weight: weight, friction: friction };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  var PX = 'fric';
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
  function surfPattern(d, surf) {
    var id = PX + '-s-' + surf, pt = S('pattern', { id: id, width: surf === 'carpet' ? 8 : surf === 'rubber' ? 14 : surf === 'sand' ? 12 : 60, height: surf === 'wood' || surf === 'glass' ? 22 : surf === 'rubber' ? 11 : 8, patternUnits: 'userSpaceOnUse' }, d), i;
    if (surf === 'glass') {
      S('rect', { width: 60, height: 22, fill: '#cfeaf2' }, pt);
      S('path', { d: 'M8 22L22 0h6L14 22zM30 22L40 0h3L33 22z', fill: '#fff', 'fill-opacity': 0.6 }, pt);
    } else if (surf === 'wood') {
      S('rect', { width: 60, height: 22, fill: '#c9a36a' }, pt);
      S('path', { d: 'M0 5Q15 3 30 6T60 5M0 12Q20 15 40 11T60 12M0 18Q12 16 30 19T60 18', fill: 'none', stroke: '#9b7440', 'stroke-width': 1, 'stroke-opacity': 0.7 }, pt);
    } else if (surf === 'carpet') {
      S('rect', { width: 8, height: 8, fill: '#8a5fa3' }, pt);
      S('path', { d: 'M1 8V2M4 8V0M7 8V3', stroke: '#b48ccc', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, pt);
      S('path', { d: 'M2.5 8V4M5.5 8V1.5', stroke: '#6b4485', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, pt);
    } else if (surf === 'sand') {
      S('rect', { width: 12, height: 8, fill: '#d6c08a' }, pt);
      var rr = LLLab.rng(21), cs = ['#8a7448', '#f2e3b5', '#a8905c', '#6f5d38'];
      for (i = 0; i < 7; i++) S('circle', { cx: rr() * 12, cy: rr() * 8, r: 0.6 + rr() * 0.9, fill: cs[i % 4] }, pt);
    } else {
      S('rect', { width: 14, height: 11, fill: '#3b3f46' }, pt);
      S('circle', { cx: 3.5, cy: 3, r: 2, fill: '#22252a' }, pt); S('circle', { cx: 10.5, cy: 8.5, r: 2, fill: '#22252a' }, pt);
      S('circle', { cx: 3, cy: 2.5, r: 0.8, fill: '#6b7280' }, pt); S('circle', { cx: 10, cy: 8, r: 0.8, fill: '#6b7280' }, pt);
    }
    return 'url(#' + id + ')';
  }
  var FLOORCOL = { glass: '#9fc9d6', wood: '#b08852', carpet: '#8a5fa3', sand: '#c4ab70', rubber: '#4b5058' };

  root.LLLab.register('friction', {
    title: 'Friction on different surfaces',
    mode: 'steps',
    controls: [
      { id: 'surf', label: 'Surface', type: 'select', value: 'wood', options: Object.keys(SURF).map(function (k) { return { v: k, label: SURF[k].label }; }) },
      { id: 'extra', label: 'Extra 100 g masses on the block', type: 'range', min: 0, max: 3, step: 1, value: 0, unit: '' }
    ],
    actions: [{ id: 'pull', label: 'Pull until it starts to move', record: true }],
    init: function (p, r) { return { r: r, pulled: false, read: 0 }; },
    act: function (s, id, p) { var F = friction(p.surf, +p.extra) + (s.r() * 2 - 1) * 0.2; return { r: s.r, pulled: true, read: Math.max(0, Math.round(F * 10) / 10) }; },
    readings: function (s, p) { return { surf: SURF[p.surf].label, extra: +p.extra, W: Math.round(weight(+p.extra) * 100) / 100, F: s.pulled ? s.read : null }; },
    readoutText: function (r) { return 'Weight of block: ' + r.W.toFixed(2) + ' N  ·  ' + (r.F == null ? 'Pull to measure the friction' : 'Newtonmeter reading as it starts to move: ' + r.F.toFixed(1) + ' N'); },
    columns: [{ key: 'surf', label: 'Surface' }, { key: 'extra', label: 'Extra masses', dp: 0 }, { key: 'W', label: 'Weight (N)', dp: 2 }, { key: 'F', label: 'Force to start moving (N)', dp: 1 }],
    graph: { x: 'W', y: 'F', xLabel: 'Weight of block (N)', yLabel: 'Force to start moving (N)', groupBySeries: true, join: false, xMax: function () { return 5; }, yMax: function () { return 5; },
      series: function (p) { return SURF[p.surf].label.toLowerCase(); } },
    notes: 'Typical friction values for wood sliding on each surface. The newtonmeter peak is hard to catch, so each pull reads a little differently: pull three times and take the mean. Force to start moving ÷ weight is the same for one surface whatever the load.',

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, i, ex = +p.extra;
      var d = room(g, { win: 472, wy: 26, ww: 130, wh: 82, clock: ctx.clock });
      grad(d, PX + '-blk', [[0, '#e0aa6a'], [0.5, '#c98f4f'], [1, '#9c6a35']], { v: 1 });
      grad(d, PX + '-brass', [[0, '#fff2b0'], [0.3, '#f2cf5b'], [0.7, '#d4a017'], [1, '#7a5c08']], { v: 1 });
      grad(d, PX + '-nm', [[0, '#f8fafc'], [0.5, '#e2e8f0'], [1, '#94a3b8']], { v: 1 });
      grad(d, PX + '-edge', [[0, '#000', 0.05], [1, '#000', 0.3]], { v: 1 });
      // test surface on a board with two feet
      S('rect', { x: 70, y: 334, width: 26, height: 26, rx: 3, fill: '#475569' }, g); S('rect', { x: 544, y: 334, width: 26, height: 26, rx: 3, fill: '#475569' }, g);
      shadow(g, 320, 362, 290, 6);
      S('rect', { x: 40, y: 300, width: 560, height: 34, rx: 5, fill: FLOORCOL[p.surf], filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 40, y: 300, width: 560, height: 22, rx: 4, fill: surfPattern(d, p.surf) }, g);
      S('rect', { x: 40, y: 322, width: 560, height: 12, rx: 4, fill: 'url(#' + PX + '-edge)' }, g);
      S('rect', { x: 40, y: 300, width: 560, height: 2, fill: '#fff', 'fill-opacity': p.surf === 'glass' ? 0.9 : 0.35 }, g);
      var bx = s.pulled ? 220 : 180;
      // where it started, and motion streaks once it slides
      if (s.pulled) {
        S('rect', { x: 180, y: 250, width: 110, height: 50, rx: 4, fill: 'none', stroke: '#94a3b8', 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, g);
        for (i = 0; i < 3; i++) S('line', { x1: bx - 8 - i * 6, x2: bx - 34 - i * 10, y1: 262 + i * 13, y2: 262 + i * 13, stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      }
      // block with grain, glass reflection under it
      if (p.surf === 'glass') S('rect', { x: bx + 4, y: 302, width: 102, height: 14, rx: 2, fill: '#c98f4f', 'fill-opacity': 0.25 }, g);
      S('rect', { x: bx, y: 250, width: 110, height: 50, rx: 4, fill: 'url(#' + PX + '-blk)', stroke: '#8a5a2a', filter: 'url(#ll-shadow)' }, g);
      for (i = 0; i < 4; i++) S('path', { d: 'M' + (bx + 6) + ' ' + (258 + i * 11) + 'q30 ' + (i % 2 ? 5 : -5) + ' 55 0t43 0', fill: 'none', stroke: '#8a5a2a', 'stroke-width': 1.1, 'stroke-opacity': 0.55 }, g);
      S('ellipse', { cx: bx + 74, cy: 276, rx: 6, ry: 3.5, fill: 'none', stroke: '#8a5a2a', 'stroke-opacity': 0.6 }, g);
      S('rect', { x: bx + 3, y: 252, width: 104, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.35 }, g);
      for (i = 0; i < ex; i++) {
        S('rect', { x: bx + 20, y: 238 - i * 12, width: 70, height: 11, rx: 2.5, fill: 'url(#' + PX + '-brass)', stroke: '#7a5c08', 'stroke-width': 0.8 }, g);
        S('rect', { x: bx + 52, y: 238 - i * 12, width: 6, height: 6, fill: '#5b4406', 'fill-opacity': 0.5 }, g);
      }
      // newton meter (spring balance) with a hook on the block
      var F = s.pulled ? s.read : 0, mx = bx + 160;
      S('circle', { cx: bx + 114, cy: 275, r: 4, fill: 'none', stroke: '#475569', 'stroke-width': 2 }, g);
      S('line', { x1: bx + 118, x2: mx - 6, y1: 275, y2: 275, class: PX + '-str', 'stroke-width': 2 }, g);
      S('path', { d: 'M' + (mx - 6) + ' 275h-6a4 4 0 0 1 0 -8', fill: 'none', stroke: '#475569', 'stroke-width': 2 }, g);
      S('rect', { x: mx, y: 260, width: 160, height: 30, rx: 15, fill: 'url(#' + PX + '-nm)', stroke: '#475569', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: mx + 8, y: 274, width: 144, height: 12, rx: 6, fill: '#0f172a', 'fill-opacity': 0.12 }, g);
      // spring inside, stretched by the reading
      var sl = 18 + Math.min(132, F * 26), n = 10, pth = 'M' + (mx + 152) + ' 280';
      for (i = 1; i <= n; i++) pth += 'L' + (mx + 152 - sl * (i - 0.5) / n) + ' ' + (i % 2 ? 276 : 284);
      S('path', { d: pth + 'L' + (mx + 152 - sl) + ' 280', fill: 'none', stroke: '#64748b', 'stroke-width': 1.4 }, g);
      for (i = 0; i <= 5; i++) {
        S('line', { x1: mx + 12 + i * 26, x2: mx + 12 + i * 26, y1: 262, y2: 271, stroke: '#334155', 'stroke-width': 1.2 }, g);
        txt(g, mx + 12 + i * 26 + 5, 270, String(i), null, 'font-size:8.5px;font-weight:800;fill:#334155', 'start');
      }
      S('rect', { x: mx + 10, y: 278, width: Math.min(132, F * 26), height: 5, rx: 2.5, fill: '#e23b3b' }, g);
      S('path', { d: 'M' + (mx + 10 + Math.min(132, F * 26)) + ' 272l4 6h-8z', fill: '#e23b3b' }, g);
      S('rect', { x: mx + 160, y: 270, width: 26, height: 10, rx: 4, fill: '#475569' }, g);
      if (s.pulled) {
        var AL = 14 + F * 9;
        arrow(g, mx + 190, 275, mx + 190 + AL, 275, '#e23b3b', 6);
        txt(g, mx + 190 + AL / 2, 262, 'pull', null, 'font-size:11.5px;font-weight:800;fill:#e23b3b');
        // friction acts along the surface, opposite the pull, and is as big as the pull when it starts to move
        arrow(g, bx + 55, 306, bx + 55 - AL, 306, '#ea580c', 6);
        txt(g, bx + 55 - AL / 2, 326, 'friction', null, 'font-size:11.5px;font-weight:800;fill:#fff;paint-order:stroke;stroke:#9a3412;stroke-width:3px');
      }
      A.tag(g, mx + 80, 260, mx + 80, 212, 'newton meter: ' + (s.pulled ? s.read.toFixed(1) : '0.0') + ' N', '#B91C1C');
      A.pill(g, 320, 110, SURF[p.surf].label, '#7E22CE');
      A.pill(g, 320, 142, 'block + ' + p.extra + ' × 100 g = ' + (200 + 100 * ex) + ' g', '#A16207');
    },

    particles: {
      focus: { x: 250, y: 300, r: 22 },
      title: 'Close-up of the surfaces',
      legend: [{ color: '#c98f4f', label: 'Block surface' }, { color: '#888', label: 'Floor surface' }, { color: '#f59e0b', label: 'Contact points (bumps catch)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var rough = SURF[p.surf].mu, press = 6 + +p.extra * 4, mid = h / 2, ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223', x, i;
        var ra = LLLab.rng(3), rb = LLLab.rng(7), ya = [], yb = [], y0 = mid + 30 - press, y1 = mid + 48 - press;
        for (x = 0; x <= w; x += 12) { ya.push(y0 + ra() * rough * 22); yb.push(y1 - rb() * rough * 22); }
        // the tiny air gaps between the surfaces
        var gg = g.createLinearGradient(0, y0 - 10, 0, y1 + 10); gg.addColorStop(0, '#1e293b'); gg.addColorStop(1, '#0f172a'); g.fillStyle = gg; g.fillRect(0, y0 - 30, w, y1 - y0 + 60);
        // block (top) with a wood-grain gradient
        var gb = g.createLinearGradient(0, 30, 0, y0 + 20); gb.addColorStop(0, '#e6b679'); gb.addColorStop(0.7, '#c98f4f'); gb.addColorStop(1, '#9c6a35');
        g.beginPath(); g.moveTo(0, 30); for (i = 0; i < ya.length; i++) g.lineTo(i * 12, ya[i]); g.lineTo(w, 30); g.closePath(); g.fillStyle = gb; g.fill();
        g.strokeStyle = 'rgba(120,70,20,.35)'; g.lineWidth = 1; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 46 + i * 18); g.bezierCurveTo(w * 0.3, 40 + i * 18, w * 0.6, 54 + i * 18, w, 44 + i * 18); g.stroke(); }
        // floor (bottom) in grey
        var gf = g.createLinearGradient(0, y1 - 24, 0, h); gf.addColorStop(0, '#a3a7ad'); gf.addColorStop(0.4, '#888'); gf.addColorStop(1, '#5f6369');
        g.beginPath(); g.moveTo(0, h); for (i = 0; i < yb.length; i++) g.lineTo(i * 12, yb[i]); g.lineTo(w, h); g.closePath(); g.fillStyle = gf; g.fill();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); for (i = 0; i < yb.length; i++) g[i ? 'lineTo' : 'moveTo'](i * 12, yb[i] + 1.5); g.stroke();
        // contact points where the bumps meet and lock together
        var pulse = 0.6 + 0.4 * Math.sin((P.t = (P.t || 0) + dt) * 5), nC = 0;
        for (i = 0; i < ya.length; i++) if (yb[i] - ya[i] < 3) {
          nC++; var cg = g.createRadialGradient(i * 12, (ya[i] + yb[i]) / 2, 0, i * 12, (ya[i] + yb[i]) / 2, 9);
          cg.addColorStop(0, 'rgba(255,214,102,' + pulse + ')'); cg.addColorStop(1, 'rgba(245,158,11,0)'); g.fillStyle = cg; g.beginPath(); g.arc(i * 12, (ya[i] + yb[i]) / 2, 9, 0, 6.283); g.fill();
        }
        // weight presses down; arrow size from the extra masses
        g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 6;
        g.strokeStyle = '#15803D'; g.fillStyle = '#15803D'; g.lineWidth = 6; g.lineCap = 'round';
        var al = 18 + +p.extra * 10; g.beginPath(); g.moveTo(w - 40, 36); g.lineTo(w - 40, 36 + al); g.stroke();
        g.beginPath(); g.moveTo(w - 50, 34 + al); g.lineTo(w - 30, 34 + al); g.lineTo(w - 40, 48 + al); g.closePath(); g.fill(); g.restore();
        g.font = 'bold 11px sans-serif'; g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText('weight', w - 52, 50);
        g.fillStyle = 'rgba(0,0,0,.45)'; rr2(g, 6, 6, 128, 20, 10); g.fill();
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = 'bold 11px sans-serif'; g.fillText('magnified ×1000', 14, 20);
        g.fillStyle = 'rgba(0,0,0,.45)'; rr2(g, 6, h - 26, 150, 20, 10); g.fill();
        g.fillStyle = '#fff'; g.fillText(nC + (nC === 1 ? ' contact point' : ' contact points'), 14, h - 12);
        return 'Even smooth-looking surfaces have bumps. Rougher surfaces lock together more, and a heavier block presses the bumps together harder, so both need a bigger force to start sliding.';
        function rr2(c, x, y, ww, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); }
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
