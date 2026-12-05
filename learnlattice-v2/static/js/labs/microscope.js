/* Lab: Plant and animal cells under the microscope.
 * Eyepiece x10. Objectives x4, x10, x40 give total magnification x40, x100, x400.
 * Field of view diameter: x40 4.5 mm, x100 1.8 mm, x400 0.45 mm.
 * Typical cell lengths: onion epidermis 250 micrometres, human cheek cell 60, pondweed (Elodea) leaf cell 100.
 * Students count how many cells fit across the field of view; cell size = field of view / count (counts rounded).
 * What can be seen depends on stain and magnification.
 */
(function (root) {
  'use strict';
  var FOV = { 40: 4.5, 100: 1.8, 400: 0.45 };
  var SAMPLE = { onion: { label: 'Onion skin', size: 250, plant: true, green: false }, cheek: { label: 'Cheek cells', size: 60, plant: false, green: false }, elodea: { label: 'Pondweed leaf', size: 100, plant: true, green: true } };
  function across(sample, mag) { return FOV[mag] * 1000 / SAMPLE[sample].size; }
  function estimate(sample, mag) { var n = Math.max(1, Math.round(across(sample, mag))); return Math.round(FOV[mag] * 1000 / n); }
  function seen(sample, mag, stain) {
    var S = SAMPLE[sample], out = [];
    if (S.plant) out.push('cell wall');
    if (mag >= 100 && (stain !== 'none' || S.green)) out.push('nucleus');
    if (S.green && mag >= 100) out.push('chloroplasts');
    if (mag >= 400 && stain !== 'none') out.push('cytoplasm');
    if (!S.plant) out.push(stain === 'none' ? 'faint outlines only' : 'cell membrane (outline)');
    return out;
  }
  var MODEL = { FOV: FOV, SAMPLE: SAMPLE, across: across, estimate: estimate, seen: seen };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  /* ---- v1 art helpers ---- */
  function E(g, tag, a, txt) { var e = S(tag, a, g); if (txt != null) e.textContent = txt; return e; }
  function grad(d, id, stops, o) {
    o = o || {};
    var a = o.radial ? { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r || 0.5, fx: o.fx, fy: o.fy }
      : { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 };
    if (o.user) a.gradientUnits = 'userSpaceOnUse';
    var gr = S(o.radial ? 'radialGradient' : 'linearGradient', a, d);
    stops.forEach(function (st) { S('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, gr); });
  }
  function isDark() { return typeof document !== 'undefined' && document.documentElement.classList.contains('dark'); }
  function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { var x = hexRgb(a), y = hexRgb(b); t = Math.max(0, Math.min(1, t)); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
  function rgba(h, al) { var c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; }
  function shadow(g, cx, cy, rx, ry, op) { E(g, 'ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || rx * 0.12, fill: '#0b1a2e', 'fill-opacity': op == null ? 0.2 : op }); }
  /* lab room: tiled wall, optional window (o.wx) and shelf (o.shelf = [x, y, w]); then the bench with wood grain */
  function room(g, d, pf, o) {
    o = o || {}; var dk = isDark(), by = o.by || 360;
    var pt = S('pattern', { id: pf + '-tile', width: 48, height: 30, patternUnits: 'userSpaceOnUse' }, d);
    S('rect', { x: 0.5, y: 0.5, width: 47, height: 29, rx: 3, fill: 'none', stroke: dk ? '#8fb3dd' : '#7aa0c4', 'stroke-opacity': dk ? 0.07 : 0.14 }, pt);
    E(g, 'rect', { x: 0, y: 0, width: 640, height: by, fill: 'url(#' + pf + '-tile)' });
    E(g, 'rect', { x: 0, y: by - 46, width: 640, height: 46, fill: dk ? '#000' : '#5b7fa3', 'fill-opacity': dk ? 0.12 : 0.06 });
    if (o.wx != null) {
      var wx = o.wx, wy = o.wy || 24, ww = o.ww || 150, wh = o.wh || 112;
      grad(d, pf + '-sky', dk ? [[0, '#0a1630'], [1, '#1f3a68']] : [[0, '#8fcaf5'], [0.7, '#d4ecfb'], [1, '#f3fafe']]);
      if (!o.noBeam) E(g, 'path', { d: 'M' + (wx + 6) + ' ' + (wy + wh) + 'L' + (wx + ww - 6) + ' ' + (wy + wh) + 'L' + (wx + ww - 70) + ' ' + by + 'L' + (wx - 130) + ' ' + by + 'z', fill: dk ? '#9cc1ff' : '#fff7d6', 'fill-opacity': dk ? 0.04 : 0.35 });
      E(g, 'rect', { x: wx - 7, y: wy - 7, width: ww + 14, height: wh + 14, rx: 6, fill: dk ? '#2a3a55' : '#ffffff', stroke: dk ? '#3c5070' : '#c9d8e6', 'stroke-width': 1.5 });
      E(g, 'rect', { x: wx, y: wy, width: ww, height: wh, rx: 2, fill: 'url(#' + pf + '-sky)' });
      if (dk) {
        E(g, 'circle', { cx: wx + ww * 0.74, cy: wy + 30, r: 11, fill: '#f4f1d6' }); E(g, 'circle', { cx: wx + ww * 0.74 + 5, cy: wy + 27, r: 10, fill: '#163059' });
        var rs = LLLab.rng(77); for (var i = 0; i < 9; i++) E(g, 'circle', { cx: wx + 8 + rs() * (ww - 16), cy: wy + 6 + rs() * (wh - 40), r: 0.6 + rs() * 0.9, fill: '#fff', 'fill-opacity': 0.5 + rs() * 0.5 });
      } else {
        E(g, 'circle', { cx: wx + ww * 0.75, cy: wy + 28, r: 14, fill: '#fff3b0', filter: 'url(#ll-glow)' });
        E(g, 'path', { d: 'M' + (wx + 14) + ' ' + (wy + 46) + 'q10 -12 22 -4q8 -10 20 -2q12 0 12 10h-56z', fill: '#fff', 'fill-opacity': 0.9 });
      }
      E(g, 'path', { d: 'M' + wx + ' ' + (wy + wh - 22) + 'q' + ww * 0.25 + ' -18 ' + ww * 0.5 + ' -6t' + ww * 0.5 + ' -8V' + (wy + wh) + 'H' + wx + 'z', fill: dk ? '#14304a' : '#9fd39b', 'fill-opacity': 0.9 });
      E(g, 'path', { d: 'M' + (wx + ww / 2) + ' ' + wy + 'v' + wh + 'M' + wx + ' ' + (wy + wh / 2) + 'h' + ww, stroke: dk ? '#2a3a55' : '#ffffff', 'stroke-width': 5 });
      E(g, 'rect', { x: wx - 14, y: wy + wh + 6, width: ww + 28, height: 7, rx: 3, fill: dk ? '#33465f' : '#e9eef4', stroke: dk ? '#405673' : '#cdd9e5' });
    }
    if (o.shelf) {
      var sx = o.shelf[0], sy = o.shelf[1], sw = o.shelf[2], cols = ['#C2410C', '#1F6FB2', '#15803D', '#A16207', '#7E22CE'];
      for (var j = 0; j < Math.floor(sw / 34); j++) {
        var bx = sx + 10 + j * 34, bh = 26 + (j * 7 % 12), c = cols[j % cols.length];
        E(g, 'rect', { x: bx, y: sy - bh, width: 20, height: bh, rx: 4, fill: c, 'fill-opacity': dk ? 0.55 : 0.75 });
        E(g, 'rect', { x: bx + 5, y: sy - bh - 7, width: 10, height: 8, rx: 2, fill: dk ? '#5b6673' : '#4c5562' });
        E(g, 'rect', { x: bx + 3, y: sy - bh + 8, width: 14, height: 9, rx: 1.5, fill: '#fff', 'fill-opacity': 0.85 });
      }
      E(g, 'rect', { x: sx, y: sy, width: sw, height: 7, rx: 2, fill: dk ? '#4a3d2c' : '#c7a77a' });
      E(g, 'path', { d: 'M' + (sx + 14) + ' ' + (sy + 7) + 'l8 12M' + (sx + sw - 14) + ' ' + (sy + 7) + 'l-8 12', stroke: dk ? '#4a3d2c' : '#a88a60', 'stroke-width': 3 });
    }
    LLLab.art.bench(g, by);
    for (var k = 0; k < 5; k++) E(g, 'path', { d: 'M0 ' + (by + 8 + k * 7) + 'C160 ' + (by + 5 + k * 7 + (k % 2) * 4) + ' 320 ' + (by + 11 + k * 7) + ' 640 ' + (by + 7 + k * 7), stroke: dk ? '#000' : '#7a5a30', 'stroke-opacity': dk ? 0.18 : 0.1, 'stroke-width': 1.2, fill: 'none' });
    E(g, 'rect', { x: 0, y: 392, width: 640, height: 8, fill: '#000', 'fill-opacity': dk ? 0.25 : 0.1 });
  }
  /* canvas helpers */
  function cDark(cs) { var w = cs && cs.getPropertyValue('--lab-well').trim(); if (!w || w[0] !== '#') return isDark(); var c = hexRgb(w); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) < 100; }
  function ball(g, x, y, r, col, al) {
    var gr = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.12, x, y, r);
    gr.addColorStop(0, mix(col, '#ffffff', 0.75)); gr.addColorStop(0.45, col); gr.addColorStop(1, mix(col, '#000000', 0.35));
    g.globalAlpha = al == null ? 1 : al; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.globalAlpha = 1;
  }
  function cPill(g, x, y, text, bg, fg, align) {
    g.font = 'bold 11px "Atkinson Hyperlegible", sans-serif'; var w = g.measureText(text).width + 14, l = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.fillStyle = bg; g.beginPath(); if (g.roundRect) g.roundRect(l, y - 9, w, 18, 9); else g.rect(l, y - 9, w, 18); g.fill();
    g.fillStyle = fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, l + w / 2, y + 0.5); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  }
  function cArrow(g, x1, y1, x2, y2, col, wd) {
    var a = Math.atan2(y2 - y1, x2 - x1), hl = 6 + wd * 1.6;
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * hl * 0.6, y2 - Math.sin(a) * hl * 0.6); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.45) * hl, y2 - Math.sin(a - 0.45) * hl); g.lineTo(x2 - Math.cos(a + 0.45) * hl, y2 - Math.sin(a + 0.45) * hl); g.closePath(); g.fill();
  }
  function sArrow(g, x1, y1, x2, y2, col, wd, op) {
    var a = Math.atan2(y2 - y1, x2 - x1), hl = 5 + wd * 1.8, o = op == null ? 1 : op;
    E(g, 'path', { d: 'M' + x1 + ' ' + y1 + 'L' + (x2 - Math.cos(a) * hl * 0.6) + ' ' + (y2 - Math.sin(a) * hl * 0.6), stroke: col, 'stroke-width': wd, 'stroke-linecap': 'round', 'stroke-opacity': o, fill: 'none' });
    E(g, 'path', { d: 'M' + x2 + ' ' + y2 + 'L' + (x2 - Math.cos(a - 0.5) * hl) + ' ' + (y2 - Math.sin(a - 0.5) * hl) + 'L' + (x2 - Math.cos(a + 0.5) * hl) + ' ' + (y2 - Math.sin(a + 0.5) * hl) + 'z', fill: col, 'fill-opacity': o });
  }
  /* draw the view down the eyepiece once per setting into an offscreen canvas */
  function drawView(c, w, h, smp, m, stain) {
    var R = Math.min(w, h) / 2 - 8, cx = w / 2, cy = h / 2, px = 2 * R / (FOV[m] * 1000) * smp.size, rr = LLLab.rng(5), i, k;
    var tint = stain === 'iodine' ? [200, 150, 60] : stain === 'blue' ? [70, 110, 200] : [150, 170, 150];
    var T = function (a) { return 'rgba(' + tint.join(',') + ',' + a + ')'; }, none = stain === 'none';
    c.fillStyle = '#07090d'; c.fillRect(0, 0, w, h);
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.clip();
    var bg = c.createRadialGradient(cx - 20, cy - 24, 10, cx, cy, R);
    bg.addColorStop(0, '#fffdf5'); bg.addColorStop(0.7, none ? '#f1efe6' : stain === 'iodine' ? '#f6ecd6' : '#e8eef8'); bg.addColorStop(1, '#d9d4c4');
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    if (smp.plant) {
      var cw = px, ch = px * 0.35, row = 0;
      for (var y = -ch; y < h + ch; y += ch, row++) for (var x = -cw + (row % 2) * cw / 2; x < w + cw; x += cw) {
        var j = Math.min(cw, ch) * 0.08, q = [[x + rr() * j, y + rr() * j], [x + cw + rr() * j, y + rr() * j], [x + cw + rr() * j, y + ch + rr() * j], [x + rr() * j, y + ch + rr() * j]];
        c.beginPath(); q.forEach(function (v, n) { c[n ? 'lineTo' : 'moveTo'](v[0], v[1]); }); c.closePath();
        var fg = c.createLinearGradient(x, y, x, y + ch);
        fg.addColorStop(0, T(none ? 0.03 : 0.10)); fg.addColorStop(1, T(none ? 0.08 : 0.24));
        c.fillStyle = smp.green ? (none ? 'rgba(170,215,160,.25)' : T(0.16)) : fg; c.fill();
        c.strokeStyle = T(0.9); c.lineWidth = Math.max(1, px / 60); c.stroke();
        if (px > 30) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(0.6, px / 120); c.beginPath(); c.moveTo(q[0][0] + 2, q[0][1] + 2); c.lineTo(q[1][0] - 2, q[1][1] + 2); c.stroke(); }
        if (m >= 400 && !none) for (k = 0; k < 10; k++) { c.fillStyle = T(0.35); c.beginPath(); c.arc(x + rr() * cw, y + rr() * ch, Math.max(0.6, px / 140), 0, 6.283); c.fill(); }
        if (smp.green && m >= 100) for (k = 0; k < 8; k++) {
          var gx = x + 0.06 * cw + rr() * cw * 0.88, gy = y + 0.12 * ch + rr() * ch * 0.76, gr = Math.max(1.2, px / 40);
          var cg = c.createRadialGradient(gx - gr * 0.3, gy - gr * 0.3, gr * 0.1, gx, gy, gr * 1.3);
          cg.addColorStop(0, '#9be08f'); cg.addColorStop(1, '#2d7a35'); c.fillStyle = cg; c.beginPath(); c.ellipse(gx, gy, gr * 1.3, gr, rr() * 3, 0, 6.283); c.fill();
        }
        if (m >= 100 && (!none || smp.green)) {
          var nx = x + cw * 0.3, ny = y + ch / 2, nr = Math.max(1.5, px / 18);
          var ng = c.createRadialGradient(nx - nr * 0.3, ny - nr * 0.3, nr * 0.1, nx, ny, nr);
          ng.addColorStop(0, T(0.6)); ng.addColorStop(1, T(1)); c.fillStyle = smp.green && none ? 'rgba(90,120,90,.7)' : ng;
          c.beginPath(); c.arc(nx, ny, nr, 0, 6.283); c.fill();
          if (nr > 4) { c.fillStyle = 'rgba(40,20,10,.55)'; c.beginPath(); c.arc(nx + nr * 0.2, ny - nr * 0.1, nr * 0.3, 0, 6.283); c.fill(); }
        }
      }
    } else {
      for (i = 0; i < 40; i++) {
        var x2 = rr() * w, y2 = rr() * h, r2 = px / 2, rot = rr() * 3, pts = [];
        for (k = 0; k < 9; k++) { var an = k / 9 * 6.283, rad = r2 * (0.8 + rr() * 0.3); pts.push([x2 + Math.cos(an + rot) * rad, y2 + Math.sin(an + rot) * rad * 0.8]); }
        c.beginPath(); pts.forEach(function (v, n) { var nx2 = pts[(n + 1) % pts.length]; if (!n) c.moveTo((v[0] + pts[8][0]) / 2, (v[1] + pts[8][1]) / 2); c.quadraticCurveTo(v[0], v[1], (v[0] + nx2[0]) / 2, (v[1] + nx2[1]) / 2); }); c.closePath();
        c.fillStyle = T(none ? 0.04 : 0.16); c.fill(); c.strokeStyle = T(none ? 0.25 : 0.8); c.lineWidth = 1.2; c.stroke();
        if (r2 > 10 && !none) { c.strokeStyle = T(0.25); c.beginPath(); c.moveTo(x2 - r2 * 0.5, y2 + r2 * 0.3); c.quadraticCurveTo(x2, y2 + r2 * 0.1, x2 + r2 * 0.4, y2 + r2 * 0.45); c.stroke(); }
        if (m >= 400 && !none) for (k = 0; k < 8; k++) { c.fillStyle = T(0.35); c.beginPath(); c.arc(x2 + (rr() - 0.5) * r2, y2 + (rr() - 0.5) * r2 * 0.8, Math.max(0.6, r2 / 30), 0, 6.283); c.fill(); }
        if (m >= 100 && !none) { var nr2 = Math.max(1.5, r2 / 4), ng2 = c.createRadialGradient(x2 - nr2 * 0.3, y2 - nr2 * 0.3, 0.5, x2, y2, nr2); ng2.addColorStop(0, T(0.55)); ng2.addColorStop(1, T(1)); c.fillStyle = ng2; c.beginPath(); c.arc(x2, y2, nr2, 0, 6.283); c.fill(); }
      }
    }
    var vg = c.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.85, 'rgba(0,0,0,.12)'); vg.addColorStop(1, 'rgba(0,0,0,.6)');
    c.fillStyle = vg; c.fillRect(0, 0, w, h);
    c.restore();
    c.strokeStyle = 'rgba(140,160,190,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R + 1.5, 0, 6.283); c.stroke();
  }
  /* ---- end v1 art helpers ---- */
  root.LLLab.register('microscope', {
    title: 'Cells under the microscope',
    mode: 'steps',
    controls: [
      { id: 'sample', label: 'Slide', type: 'select', value: 'onion', options: Object.keys(SAMPLE).map(function (k) { return { v: k, label: SAMPLE[k].label }; }) },
      { id: 'stain', label: 'Stain', type: 'select', value: 'iodine', options: [{ v: 'none', label: 'No stain' }, { v: 'iodine', label: 'Iodine' }, { v: 'blue', label: 'Methylene blue' }] },
      { id: 'mag', label: 'Objective lens (eyepiece ×10)', type: 'select', value: '100', options: [{ v: '40', label: '×4 (total ×40)' }, { v: '100', label: '×10 (total ×100)' }, { v: '400', label: '×40 (total ×400)' }] }
    ],
    actions: [{ id: 'count', label: 'Count cells across the view', record: true }],
    init: function () { return { counted: false }; },
    act: function () { return { counted: true }; },
    readings: function (s, p) {
      var m = +p.mag, n = Math.round(across(p.sample, m));
      var out = { sample: SAMPLE[p.sample].label, mag: m, fov: FOV[m], n: s.counted ? Math.max(1, n) : null, size: s.counted ? estimate(p.sample, m) : null, seen: seen(p.sample, m, p.stain).join(', ') };
      if (s.counted) out['s' + m] = out.size;
      return out;
    },
    readoutText: function (r) { return '×' + r.mag + '  ·  field of view ' + r.fov + ' mm  ·  You can see: ' + r.seen + (r.n ? '  ·  ' + r.n + ' cells across, so each is about ' + r.size + ' µm' : ''); },
    columns: [{ key: 'sample', label: 'Slide' }, { key: 'mag', label: 'Magnification', dp: 0 }, { key: 'fov', label: 'Field of view (mm)', dp: 2 }, { key: 'n', label: 'Cells across', dp: 0 }, { key: 'size', label: 'Cell size (µm)', dp: 0 }, { key: 'seen', label: 'Structures seen' }],
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Magnification', yLabel: 'Estimated cell size (µm)', yMax: 400,
      bars: [{ key: 's40', label: '×40' }, { key: 's100', label: '×100' }, { key: 's400', label: '×400' }],
      series: function (p) { return SAMPLE[p.sample].label; } },
    notes: 'Typical cell sizes and field-of-view diameters for a school microscope. 1 mm = 1000 µm. Counts across the view are rounded to whole cells, so the estimate is better at the magnification where several cells fit across. Iodine is best for plant cells, methylene blue for animal cells.',

    ambient: true,
    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, m = +p.mag, t = (ctx && ctx.clock) || 0, dk = isDark(), i;
      var d = E(g, 'defs', {});
      grad(d, 'mic-body', [[0, '#475569'], [0.45, '#1e293b'], [1, '#0f172a']], { x2: 1, y2: 0 });
      grad(d, 'mic-arm', [[0, '#64748b'], [0.5, '#334155'], [1, '#1e293b']], { x2: 1, y2: 0.4 });
      grad(d, 'mic-cream', [[0, '#f8fafc'], [1, '#cbd5e1']], { x2: 1, y2: 0 });
      grad(d, 'mic-beam', [[0, '#fef3c7', 0.0], [0.5, '#fef3c7', 0.55], [1, '#fff7d6', 0.0]], { x2: 1, y2: 0 });
      grad(d, 'mic-lamp', [[0, '#ffffff'], [0.45, '#fef3c7'], [1, '#fde047', 0]], { radial: true });
      room(g, d, 'mic', { wx: 452, wy: 28, ww: 140, wh: 96 });
      var sc = p.stain === 'iodine' ? '#c98a2a' : p.stain === 'blue' ? '#466ec8' : '#cbd5e1';
      // base, pillar and arm
      shadow(g, 200, 362, 112, 6);
      E(g, 'path', { d: 'M100 360h200l-10 -26h-180z', fill: 'url(#mic-body)' });
      E(g, 'path', { d: 'M112 338h176', stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 2 });
      E(g, 'path', { d: 'M250 334C300 300 300 150 240 100', fill: 'none', stroke: 'url(#mic-arm)', 'stroke-width': 34, 'stroke-linecap': 'round' });
      E(g, 'path', { d: 'M262 320C300 290 296 160 246 110', fill: 'none', stroke: '#94a3b8', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.5 });
      // coarse and fine focus knobs (coarse turns slowly as if focusing)
      E(g, 'circle', { cx: 286, cy: 230, r: 18, fill: 'url(#ll-steel)', stroke: '#1e293b', 'stroke-width': 2 });
      for (i = 0; i < 8; i++) { var ka = i * 0.785 + Math.sin(t * 0.6) * 0.4; E(g, 'line', { x1: 286 + Math.cos(ka) * 11, y1: 230 + Math.sin(ka) * 11, x2: 286 + Math.cos(ka) * 17, y2: 230 + Math.sin(ka) * 17, stroke: '#1e293b', 'stroke-width': 1.6 }); }
      E(g, 'circle', { cx: 286, cy: 230, r: 7, fill: '#94a3b8', stroke: '#334155' });
      E(g, 'circle', { cx: 284, cy: 268, r: 9, fill: 'url(#ll-steel)', stroke: '#1e293b', 'stroke-width': 1.5 });
      // lamp and light beam up through the slide
      E(g, 'rect', { x: 178, y: 304, width: 34, height: 16, rx: 4, fill: '#1e293b' });
      E(g, 'circle', { cx: 195, cy: 300, r: 22 + Math.sin(t * 2) * 1.5, fill: 'url(#mic-lamp)' });
      E(g, 'circle', { cx: 195, cy: 300, r: 9, fill: '#fef3c7', filter: 'url(#ll-glow)' });
      E(g, 'path', { d: 'M184 292L189 256H201L206 292z', fill: 'url(#mic-beam)', 'fill-opacity': 0.8 + Math.sin(t * 2) * 0.1 });
      E(g, 'path', { d: 'M188 238L190 216H200L202 238z', fill: 'url(#mic-beam)', 'fill-opacity': 0.7 });
      // stage, clips and slide
      E(g, 'rect', { x: 120, y: 246, width: 170, height: 12, rx: 3, fill: 'url(#mic-body)' });
      E(g, 'rect', { x: 122, y: 247, width: 166, height: 2.5, rx: 1, fill: '#fff', 'fill-opacity': 0.25 });
      E(g, 'rect', { x: 150, y: 238, width: 90, height: 8, rx: 1, fill: 'url(#ll-glass)', stroke: '#9cbfdc' });
      E(g, 'rect', { x: 180, y: 236, width: 30, height: 3, fill: '#e0f2fe', 'fill-opacity': 0.8, stroke: '#9cbfdc', 'stroke-width': 0.6 });
      E(g, 'ellipse', { cx: 195, cy: 242, rx: 16, ry: 3, fill: sc, 'fill-opacity': 0.8 });
      E(g, 'path', { d: 'M136 240h30M224 240h30', stroke: 'url(#ll-steel)', 'stroke-width': 4, 'stroke-linecap': 'round' });
      // body tube, eyepiece and revolving nosepiece with three objectives
      E(g, 'rect', { x: 176, y: 96, width: 40, height: 80, rx: 6, fill: 'url(#mic-body)', transform: 'rotate(-18 196 136)' });
      E(g, 'rect', { x: 196, y: 52, width: 26, height: 50, rx: 4, fill: 'url(#mic-arm)', transform: 'rotate(-18 209 77)' });
      E(g, 'rect', { x: 192, y: 46, width: 34, height: 9, rx: 3, fill: '#0f172a', transform: 'rotate(-18 209 50)' });
      E(g, 'path', { d: 'M168 176h56l-6 14h-44z', fill: 'url(#mic-arm)' });
      var objL = { 40: 16, 100: 26, 400: 40 }[m], band = { 40: '#e23b3b', 100: '#facc15', 400: '#2563eb' };
      [40, 100, 400].forEach(function (k) {
        if (k === m) return;
        var side = ([40, 100, 400].indexOf(k) - [40, 100, 400].indexOf(m)) > 0 ? 1 : -1, L = { 40: 16, 100: 26, 400: 40 }[k];
        E(g, 'g', {}).setAttribute('transform', 'rotate(' + side * 32 + ' 195 188)');
        var gg = g.lastChild;
        S('rect', { x: 188, y: 190, width: 14, height: L * 0.8, rx: 3, fill: 'url(#ll-metal)', stroke: '#6b7480', 'fill-opacity': 0.85 }, gg);
        S('rect', { x: 188, y: 190 + L * 0.8 - 4, width: 14, height: 3, fill: band[k] }, gg);
      });
      E(g, 'rect', { x: 186, y: 190, width: 18, height: objL, rx: 3, fill: 'url(#ll-metal)', stroke: '#6b7480' });
      E(g, 'rect', { x: 186, y: 190 + objL - 5, width: 18, height: 4, fill: band[m] });
      E(g, 'rect', { x: 189, y: 192, width: 3, height: objL - 8, rx: 1.5, fill: '#fff', 'fill-opacity': 0.6 });
      // slide box, stain bottle and coverslips on the bench
      shadow(g, 372, 362, 40, 4);
      E(g, 'rect', { x: 334, y: 334, width: 76, height: 26, rx: 4, fill: dk ? '#475569' : '#e2e8f0', stroke: '#94a3b8' });
      for (i = 0; i < 6; i++) E(g, 'rect', { x: 340 + i * 11, y: 324, width: 7, height: 14, rx: 1, fill: 'url(#ll-glass)', stroke: '#9cbfdc', 'stroke-width': 1 });
      shadow(g, 440, 362, 16, 3);
      E(g, 'rect', { x: 428, y: 318, width: 24, height: 42, rx: 6, fill: p.stain === 'none' ? '#e2e8f0' : sc, 'fill-opacity': 0.9, stroke: '#475569', 'stroke-opacity': 0.4 });
      E(g, 'rect', { x: 432, y: 330, width: 16, height: 14, rx: 2, fill: '#fff', 'fill-opacity': 0.85 });
      E(g, 'rect', { x: 433, y: 304, width: 14, height: 15, rx: 3, fill: '#1e293b' });
      E(g, 'path', { d: 'M440 304v-14', stroke: '#1e293b', 'stroke-width': 5, 'stroke-linecap': 'round' });
      E(g, 'text', { x: 440, y: 383, 'text-anchor': 'middle', class: 'label', style: 'font-size:11px;font-weight:700' }, p.stain === 'none' ? 'no stain' : p.stain === 'iodine' ? 'iodine' : 'methylene blue');
      A.tag(g, 196, 242, 40, 200, SAMPLE[p.sample].label + ', ' + (p.stain === 'none' ? 'no stain' : p.stain === 'iodine' ? 'iodine' : 'methylene blue'), '#A16207');
      A.tag(g, 204, 205, 360, 120, 'objective ×' + (m / 10), { 40: '#e23b3b', 100: '#A16207', 400: '#2563eb' }[m]);
      A.pill(g, 480, 220, 'total ×' + m + ' · field of view ' + FOV[m] + ' mm', '#0E7490');
      if (s.counted) A.pill(g, 480, 252, Math.max(1, Math.round(across(p.sample, m))) + ' cells across ≈ ' + estimate(p.sample, m) + ' µm each', '#7E22CE');
    },

    particles: {
      title: 'View down the eyepiece', aria: 'What you see through the microscope',
      legend: [],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var smp = SAMPLE[p.sample], m = +p.mag, R = Math.min(w, h) / 2 - 8, cx = w / 2, cy = h / 2, key = p.sample + p.stain + m;
        if (P.key !== key || !P.cv) {
          P.cv = P.cv || document.createElement('canvas'); P.cv.width = w * 2; P.cv.height = h * 2;
          var c = P.cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); drawView(c, w, h, smp, m, p.stain); P.key = key;
        }
        g.drawImage(P.cv, 0, 0, w, h);
        // the measuring line across the field of view
        g.strokeStyle = 'rgba(20,20,30,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.stroke();
        g.beginPath(); g.moveTo(cx - R + 6, cy - 7); g.lineTo(cx - R + 6, cy + 7); g.moveTo(cx + R - 6, cy - 7); g.lineTo(cx + R - 6, cy + 7); g.stroke();
        cPill(g, cx, cy + 16, FOV[m] + ' mm', 'rgba(15,23,42,.8)');
        cPill(g, 8, 14, '×' + m, { 40: '#e23b3b', 100: '#A16207', 400: '#2563eb' }[m], '#fff', 'left');
        return 'The line across the view is ' + FOV[m] + ' mm long. Count how many cells fit along it to estimate their size.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
