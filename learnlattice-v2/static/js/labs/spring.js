/* Lab: Stretching a spring (Hooke's law).
 * Each slotted mass is 100 g, a weight of 0.98 N (g = 9.8 N/kg). Natural length 5.0 cm.
 *   Spring A (soft): k = 20 N/m, proportional up to 4.9 N, elastic limit 5.88 N.
 *   Spring B (stiff): k = 50 N/m, proportional up to 9.8 N, elastic limit 11.76 N.
 * Past the limit of proportionality the extension grows faster: extra = 0.012 m/N^2 x (F - F_p)^2 for A,
 * 0.004 m/N^2 for B. Past the elastic limit the spring is permanently stretched: when unloaded it keeps
 * 40% of the extra extension it had at its largest load.
 * Ruler readings are to the nearest 0.1 cm, with a parallax error of up to +/-0.1 cm.
 */
(function (root) {
  'use strict';
  var GF = 9.8, M = 0.1, L0 = 5.0;
  var SPR = { A: { k: 20, Fp: 4.9, Fe: 5.88, c: 0.012, max: 9 }, B: { k: 50, Fp: 9.8, Fe: 11.76, c: 0.004, max: 12 } };
  function extra(sp, F) { return F > sp.Fp ? sp.c * (F - sp.Fp) * (F - sp.Fp) : 0; }
  // extension in cm for force F, given the largest force the spring has carried so far
  function extension(type, F, Fmax) {
    var sp = SPR[type], x = F / sp.k + extra(sp, F);
    if (Fmax > sp.Fe) {
      var set = 0.4 * extra(sp, Fmax);
      x = Math.max(x, F / sp.k + set * (1 - F / Fmax) + extra(sp, F));
    }
    return x * 100;
  }
  var MODEL = { SPR: SPR, extension: extension, GF: GF, M: M, L0: L0 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function force(n) { return Math.round(n * M * GF * 100) / 100; }

  var PX = 'spr';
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
  var anim = { len: null, from: null, at: 0, type: null };
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function carrow(g, cx, y1, len, col, up, label, ink) {
    if (len < 1) return;
    var y2 = up ? y1 - len : y1 + len, hd = up ? 1 : -1;
    g.save(); g.shadowColor = col; g.shadowBlur = 10;
    var gr = g.createLinearGradient(cx - 8, 0, cx + 8, 0); gr.addColorStop(0, col); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, col);
    g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, y1); g.lineTo(cx, y2 + hd * 12); g.stroke();
    g.fillStyle = col; g.beginPath(); g.moveTo(cx - 13, y2 + hd * 16); g.lineTo(cx + 13, y2 + hd * 16); g.lineTo(cx, y2); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 2, y1); g.lineTo(cx - 2, y2 + hd * 14); g.stroke();
    g.fillStyle = col; g.font = 'bold 13px sans-serif'; g.textAlign = 'left'; g.fillText(label, cx + 22, (y1 + y2) / 2 + 4);
  }

  root.LLLab.register('spring', {
    title: 'Stretching a spring',
    mode: 'steps',
    controls: [{ id: 'type', label: 'Spring', type: 'select', value: 'A', options: [{ v: 'A', label: 'Spring A (soft)' }, { v: 'B', label: 'Spring B (stiff)' }] }],
    actions: [{ id: 'add', label: 'Add a 100 g mass' }, { id: 'remove', label: 'Remove a 100 g mass' }],
    canAct: function (s, id, p) { return id === 'add' ? s.n < SPR[p.type].max : s.n > 0; },
    init: function (p, r) { return { n: 0, Fmax: 0, r: r, errs: [] }; },
    act: function (s, id) {
      var n = s.n + (id === 'add' ? 1 : -1), errs = s.errs.slice();
      errs[n] = Math.round((s.r() * 2 - 1)) / 10; // -0.1, 0 or +0.1 cm parallax for this reading
      return { n: n, Fmax: Math.max(s.Fmax, force(n)), r: s.r, errs: errs };
    },
    readings: function (s, p) {
      var F = force(s.n), x = extension(p.type, F, s.Fmax);
      var len = Math.round((L0 + x + (s.errs[s.n] || 0)) * 10) / 10;
      return { mass: s.n * 100, F: F, len: len, ext: Math.round((len - L0) * 10) / 10 };
    },
    readoutText: function (r) { return 'Mass: ' + r.mass + ' g  ·  Force: ' + r.F.toFixed(2) + ' N  ·  Ruler: ' + r.len.toFixed(1) + ' cm  ·  Extension: ' + r.ext.toFixed(1) + ' cm'; },
    columns: [{ key: 'mass', label: 'Mass (g)', dp: 0 }, { key: 'F', label: 'Force (N)', dp: 2 }, { key: 'len', label: 'Length (cm)', dp: 1 }, { key: 'ext', label: 'Extension (cm)', dp: 1 }],
    graph: { x: 'F', y: 'ext', xLabel: 'Force (N)', yLabel: 'Extension (cm)', xMax: function () { return 6; }, yMax: function () { return 30; },
      series: function (p) { return p.type === 'A' ? 'Spring A (soft)' : 'Spring B (stiff)'; } },
    notes: 'Model: 100 g masses (0.98 N each, g = 9.8 N/kg) and a spring 5.0 cm long with no load. Ruler read to the nearest 0.1 cm, with up to 0.1 cm of parallax error. Each spring obeys Hooke\'s law up to its limit of proportionality; push it past its elastic limit and it stays stretched.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      ctx = ctx || {};
      var A = LLLab.art, r = this.readings(s, p), sc = 4.0, top = 40, x0 = 230, i, clock = ctx.clock || 0;
      // a gentle bounce that settles on the new reading after each change (drawing only)
      if (anim.len !== r.len || anim.type !== p.type) { anim.from = anim.len == null || anim.type !== p.type ? r.len : anim.len; anim.len = r.len; anim.type = p.type; anim.at = clock; }
      var age = clock - anim.at, shown = r.len;
      if (clock > 0 && anim.from !== r.len && age < 2.2) shown = r.len + (anim.from - r.len) * Math.exp(-2.6 * age) * Math.cos(9 * age);
      var bottom = top + shown * sc, rest = top + r.len * sc;
      var d = room(g, { win: 518, wy: 26, ww: 96, wh: 84, lean: -40, clock: clock });
      var metal = p.type === 'A' ? ['#9ec3e8', '#4f7aa6', '#1f3d5c'] : ['#d6d9de', '#7c828b', '#3a3f46'];
      grad(d, PX + '-coil', [[0, metal[2]], [0.35, metal[0]], [0.55, '#ffffff'], [0.75, metal[1]], [1, metal[2]]], { x1: 0, x2: 1 });
      grad(d, PX + '-coilb', [[0, metal[2]], [1, metal[1]]], { x1: 0, x2: 1 });
      grad(d, PX + '-ruler', [[0, '#fff3b8'], [0.5, '#fde68a'], [1, '#e9c55a']], { x1: 0, x2: 1 });
      grad(d, PX + '-brass', [[0, '#8a6a0a'], [0.2, '#f2cf5b'], [0.45, '#fff2b0'], [0.7, '#d4a017'], [1, '#7a5c08']], { x1: 0, x2: 1 });
      shadow(g, 122, 361, 56, 6);
      A.stand(g, { x: 118, top: 20, arms: [{ y: top - 5, to: 250 }] });
      S('rect', { x: x0 - 9, y: top - 12, width: 18, height: 14, rx: 3, fill: '#3f4956' }, g);
      // ruler 0-70 cm
      S('rect', { x: 280, y: top, width: 36, height: 70 * sc, rx: 3, fill: 'url(#' + PX + '-ruler)', stroke: '#ca8a04', filter: 'url(#ll-shadow)' }, g);
      for (var c = 0; c <= 70; c++) {
        var y = top + c * sc, big = c % 10 === 0, mid = c % 5 === 0;
        S('line', { x1: 280, x2: 280 + (big ? 16 : mid ? 11 : 6), y1: y, y2: y, stroke: '#713f12', 'stroke-width': big ? 1.4 : 0.8 }, g);
        if (big) S('text', { x: 300, y: y + 4, style: 'font-size:11px;font-weight:700;fill:#713f12' }, g).textContent = c;
      }
      S('rect', { x: 283, y: top + 2, width: 4, height: 70 * sc - 4, rx: 2, fill: '#fff', 'fill-opacity': 0.45 }, g);
      // natural length mark
      var nat = top + L0 * sc;
      S('line', { x1: x0 + 14, x2: 279, y1: nat, y2: nat, stroke: '#64748b', 'stroke-dasharray': '3 3', 'stroke-width': 1.2 }, g);
      // spring coils: back strands first, then shiny front strands
      var coils = 18, seg = (bottom - top - 8) / coils, w = p.type === 'A' ? 2.2 : 3.6, rx = 12;
      for (i = 0; i < coils; i++) {
        var y0 = top + 4 + seg * i;
        S('path', { d: 'M' + (x0 + rx) + ' ' + (y0 + seg * 0.5) + 'Q' + x0 + ' ' + (y0 + seg * 0.1) + ' ' + (x0 - rx) + ' ' + (y0 + seg), fill: 'none', stroke: 'url(#' + PX + '-coilb)', 'stroke-width': Math.min(w * 0.85, seg * 0.55), 'stroke-linecap': 'round', 'stroke-opacity': 0.8 }, g);
      }
      for (i = 0; i < coils; i++) {
        var y1 = top + 4 + seg * i;
        S('path', { d: 'M' + (x0 - rx) + ' ' + y1 + 'Q' + x0 + ' ' + (y1 + seg * 0.9) + ' ' + (x0 + rx) + ' ' + (y1 + seg * 0.5), fill: 'none', stroke: 'url(#' + PX + '-coil)', 'stroke-width': Math.min(w + 1.2, Math.max(1.4, seg * 0.7)), 'stroke-linecap': 'round' }, g);
      }
      S('line', { x1: x0, x2: x0, y1: top - 4, y2: top + 4, stroke: metal[1], 'stroke-width': w + 1 }, g);
      // pointer, hanger and slotted masses
      S('line', { x1: x0, x2: 282, y1: bottom, y2: bottom, stroke: '#e23b3b', 'stroke-width': 2.5 }, g);
      S('path', { d: 'M276 ' + (bottom - 5) + 'l7 5l-7 5z', fill: '#e23b3b' }, g);
      S('circle', { cx: 282, cy: bottom, r: 3, fill: '#e23b3b', filter: 'url(#ll-glow)' }, g);
      S('line', { x1: x0, x2: x0, y1: bottom, y2: bottom + 14 + s.n * 9, class: PX + '-str', 'stroke-width': 2.5 }, g);
      S('rect', { x: x0 - 16, y: bottom + 10, width: 32, height: 4, rx: 2, fill: '#475569' }, g);
      for (i = 0; i < s.n; i++) {
        var my = bottom + 14 + i * 9;
        S('rect', { x: x0 - 23, y: my, width: 46, height: 8, rx: 2.5, fill: 'url(#' + PX + '-brass)', stroke: '#7a5c08', 'stroke-width': 0.8 }, g);
        S('rect', { x: x0 - 2, y: my, width: 4, height: 5, fill: '#5b4406', 'fill-opacity': 0.6 }, g);
      }
      if (s.n) A.pill(g, x0 - 80, bottom + 18 + s.n * 4.5, s.n + ' × 100 g', '#A16207');
      // extension bracket from the natural length to the pointer (uses the recorded reading)
      if (r.ext > 0.25) {
        var bx = 334;
        S('line', { x1: 318, x2: bx + 6, y1: nat, y2: nat, stroke: '#0E7490', 'stroke-width': 1.2 }, g);
        S('line', { x1: 318, x2: bx + 6, y1: rest, y2: rest, stroke: '#0E7490', 'stroke-width': 1.2 }, g);
        if (rest - nat > 16) arrow(g, bx, (nat + rest) / 2, bx, nat + 1, '#0E7490', 2.4), arrow(g, bx, (nat + rest) / 2, bx, rest - 1, '#0E7490', 2.4);
        var lab = 'extension ' + r.ext.toFixed(1) + ' cm', lw = lab.length * 6.5 + 18;
        A.pill(g, bx + 10 + lw / 2, (nat + rest) / 2, lab, '#0E7490');
      }
      txt(g, x0 - 17, nat + 4, 'no load: 5.0 cm', PX + '-mut', 'font-size:10.5px;font-weight:700', 'end');
      var sp = SPR[p.type];
      A.pill(g, 566, 160, 'Spring ' + p.type + (p.type === 'A' ? ' (soft)' : ' (stiff)'), p.type === 'A' ? '#1F6FB2' : '#475569');
      if (s.Fmax > sp.Fe) A.pill(g, 470, 300, 'Past the elastic limit: permanently stretched', '#B91C1C');
      else if (r.F > sp.Fp) A.pill(g, 470, 300, 'Past the limit of proportionality', '#C2410C');
      // force readout card
      S('rect', { x: 514, y: 186, width: 108, height: 56, rx: 12, class: PX + '-card', filter: 'url(#ll-shadow)' }, g);
      txt(g, 568, 208, 'weight of masses', PX + '-mut', 'font-size:11px;font-weight:700');
      txt(g, 568, 232, r.F.toFixed(2) + ' N', null, 'font-size:20px;font-weight:800;fill:#c0392b');
    },

    particles: {
      focus: { x: 230, y: 100, r: 20 },
      title: 'Force view', aria: 'Forces on the hanging masses',
      legend: [{ color: '#c0392b', label: 'Weight (pull of gravity)' }, { color: '#2f6fd6', label: 'Spring force (pull up)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var F = force(s.n), sp = SPR[p.type], cx = w / 2, cy = h / 2, k = 14, ink = (cs && cs.getPropertyValue('--lab-ink').trim()) || '#223';
        // the mass stack, drawn as shiny brass
        var bh = 36, gr = g.createLinearGradient(cx - 36, 0, cx + 36, 0);
        gr.addColorStop(0, '#7a5c08'); gr.addColorStop(0.25, '#f2cf5b'); gr.addColorStop(0.45, '#fff2b0'); gr.addColorStop(0.7, '#d4a017'); gr.addColorStop(1, '#6b5006');
        g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = gr; rr(g, cx - 36, cy - bh / 2, 72, bh, 6); g.fill(); g.restore();
        for (var i = 1; i < Math.min(4, s.n); i++) { g.strokeStyle = 'rgba(90,60,0,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 36, cy - bh / 2 + i * bh / Math.min(4, s.n)); g.lineTo(cx + 36, cy - bh / 2 + i * bh / Math.min(4, s.n)); g.stroke(); }
        g.fillStyle = '#3b2a03'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(s.n * 100 + ' g', cx, cy + 5);
        carrow(g, cx, cy + 20, F * k, '#c0392b', false, F.toFixed(2) + ' N', ink);
        carrow(g, cx, cy - 20, F * k, '#2f6fd6', true, F.toFixed(2) + ' N', ink);
        if (s.n) { g.fillStyle = ink; g.font = '12px sans-serif'; g.textAlign = 'right'; g.fillText('spring pulls up', cx - 22, cy - 26 - F * k / 2); g.fillText('gravity pulls down', cx - 22, cy + 34 + F * k / 2); }
        g.textAlign = 'left';
        if (!s.n) return 'Add a mass. Its weight pulls down; the spring stretches until it pulls back up with the same force.';
        return 'Balanced: the spring pulls up as hard as gravity pulls down. ' + (F <= sp.Fp ? 'Up to the limit of proportionality, doubling the force doubles the extension.' : 'Beyond the limit of proportionality, each extra 100 g stretches it more than the last.');
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
