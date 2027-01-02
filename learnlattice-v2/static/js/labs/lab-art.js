/* LearnLattice lab art kit: shared, polished apparatus for every bench.
 * Uses the gradients and filters the engine adds (url(#ll-glass), #ll-water, #ll-metal, #ll-steel, #ll-cork, #ll-bubble, #ll-shadow, #ll-sheen).
 * Every function draws into an SVG group g and returns nothing unless stated.
 */
(function () {
  'use strict';
  if (!window.LLLab) return;
  var S = window.LLLab.svg;
  function T2(g, x, y, text, attrs) { return T(g, x, y, text, attrs); }
  function T(g, x, y, text, attrs) { var t = S('text', Object.assign({ x: x, y: y }, attrs || {}), g); t.textContent = text; return t; }

  var A = {
    /* bench top with a lit front edge */
    bench: function (g, y) {
      y = y || 360;
      S('rect', { x: 0, y: y, width: 640, height: 400 - y, class: 'bench-top' }, g);
      S('rect', { x: 0, y: y, width: 640, height: 3, fill: '#fff', 'fill-opacity': 0.35 }, g);
    },
    /* rounded pill label with a leader line from (x, y) to (tx, ty) */
    tag: function (g, x, y, tx, ty, text, col) {
      col = col || '#0E7490';
      S('line', { x1: x, y1: y, x2: tx, y2: ty, stroke: col, 'stroke-width': 1.5 }, g);
      S('circle', { cx: x, cy: y, r: 3, fill: col }, g);
      var w = text.length * 6.5 + 18, left = tx < x ? tx - w : tx;
      left = Math.max(2, Math.min(638 - w, left));
      S('rect', { x: left, y: ty - 11, width: w, height: 22, rx: 11, fill: col }, g);
      T(g, left + w / 2, ty + 4, text, { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11.5px;font-weight:700' });
    },
    /* a plain caption pill with no leader line */
    pill: function (g, cx, cy, text, col) {
      var w = text.length * 6.5 + 18;
      S('rect', { x: cx - w / 2, y: cy - 11, width: w, height: 22, rx: 11, fill: col || '#334155' }, g);
      T(g, cx, cy + 4, text, { 'text-anchor': 'middle', style: 'fill:#fff;font-size:11.5px;font-weight:700' });
    },
    /* liquid fill with a soft top sheen and meniscus */
    liquid: function (g, d, col, op, menX, menY, menW) {
      S('path', { d: d, fill: col || 'url(#ll-water)', 'fill-opacity': op == null ? 0.85 : op }, g);
      S('path', { d: d, fill: 'url(#ll-sheen)' }, g);
      if (menW) S('ellipse', { cx: menX, cy: menY, rx: menW, ry: 2.6, fill: '#fff', 'fill-opacity': 0.55 }, g);
    },
    /* beaker: x = centre, y = bottom, w, h; level 0..1; col liquid colour */
    beaker: function (g, o) {
      var x = o.x, y = o.y, w = o.w || 120, h = o.h || 130, l = x - w / 2, r = x + w / 2, top = y - h;
      if (o.level > 0) {
        var ly = y - 4 - (h - 14) * Math.min(1, o.level);
        A.liquid(g, 'M' + (l + 2) + ' ' + ly + 'H' + (r - 2) + 'V' + (y - 8) + 'q0 6 -6 6H' + (l + 8) + 'q-6 0 -6 -6z', o.col, o.op, x, ly, w / 2 - 3);
      }
      if (o.inside) o.inside(g, { l: l, r: r, top: top, y: y });
      var body = 'M' + (l - 4) + ' ' + top + 'q4 0 4 4V' + (y - 10) + 'q0 10 10 10H' + (r - 10) + 'q10 0 10 -10V' + (top + 4) + 'q0 -4 4 -4';
      S('path', { d: body, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('path', { d: 'M' + (l + 7) + ' ' + (top + 12) + 'V' + (y - 16), stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      if (o.marks !== false) for (var i = 1; i <= 4; i++) {
        var my = y - 6 - i * (h - 20) / 5;
        S('line', { x1: r - 18, x2: r - (i % 2 ? 10 : 6), y1: my, y2: my, stroke: '#7aa6c9', 'stroke-width': 1.2 }, g);
      }
    },
    /* conical flask: x centre, top (neck top), bot; level y of liquid surface (or null) */
    flask: function (g, o) {
      var x = o.x, top = o.top, bot = o.bot, nw = o.neck || 20, neckH = o.neckH || 50, bw = o.w || 92, sh = bot - top - neckH;
      var slope = (bw - nw) / sh;
      if (o.level != null) {
        var ly = Math.max(o.level, top + neckH), wl = nw + (ly - top - neckH) * slope;
        A.liquid(g, 'M' + (x - wl) + ' ' + ly + 'L' + (x - bw + 4) + ' ' + (bot - 10) + 'q-4 8 6 8H' + (x + bw - 10) + 'q10 0 6 -8L' + (x + wl) + ' ' + ly + 'z', o.col, o.op, x, ly, wl - 2);
      }
      if (o.inside) o.inside(g);
      var d = 'M' + (x - nw) + ' ' + top + 'v' + neckH + 'L' + (x - bw) + ' ' + (bot - 12) + 'q-6 12 9 12H' + (x + bw - 9) + 'q15 0 9 -12L' + (x + nw) + ' ' + (top + neckH) + 'v-' + neckH;
      S('path', { d: d, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('path', { d: 'M' + (x - nw + 6) + ' ' + (top + 8) + 'v' + (neckH - 6) + 'l' + (-(bw - nw) * 0.75) + ' ' + sh * 0.75, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-opacity': 0.7 }, g);
      S('ellipse', { cx: x, cy: top, rx: nw + 2, ry: 3, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
    },
    /* test tube: x centre, top, bot (outside of the round end), w; level y */
    tube: function (g, o) {
      var x = o.x, top = o.top, bot = o.bot, w = o.w || 34, hw = w / 2;
      if (o.level != null) {
        var ly = o.level;
        A.liquid(g, 'M' + (x - hw + 2) + ' ' + ly + 'V' + (bot - hw) + 'a' + (hw - 2) + ' ' + (hw - 2) + ' 0 0 0 ' + (w - 4) + ' 0V' + ly + 'z', o.col, o.op, x, ly, hw - 3);
      }
      if (o.inside) o.inside(g);
      S('path', { d: 'M' + (x - hw) + ' ' + top + 'V' + (bot - hw) + 'a' + hw + ' ' + hw + ' 0 0 0 ' + w + ' 0V' + top, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('path', { d: 'M' + (x - hw + 5) + ' ' + (top + 8) + 'V' + (bot - hw - 4), stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.75 }, g);
      S('ellipse', { cx: x, cy: top, rx: hw + 2, ry: 3, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
      if (o.bung) S('path', { d: 'M' + (x - hw - 2) + ' ' + (top - 12) + 'h' + (w + 4) + 'l-3 16h' + (-w + 2) + 'z', fill: 'url(#ll-cork)' }, g);
    },
    /* rack for test tubes: from x0 to x1 at height y */
    rack: function (g, x0, x1, y) {
      S('rect', { x: x0, y: y, width: x1 - x0, height: 12, rx: 3, fill: 'url(#ll-cork)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: x0 + 6, y: y + 12, width: 10, height: 360 - y - 12, fill: '#8a5a2e' }, g);
      S('rect', { x: x1 - 16, y: y + 12, width: 10, height: 360 - y - 12, fill: '#8a5a2e' }, g);
    },
    /* clamp stand: x = rod, base y, rod top; arms: [{y, to}] */
    stand: function (g, o) {
      var x = o.x, y = o.y || 360, top = o.top || 40;
      S('rect', { x: x - 34, y: y - 12, width: 80, height: 12, rx: 3, fill: 'url(#ll-steel)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: x - 4, y: top, width: 8, height: y - 12 - top, rx: 3, fill: 'url(#ll-steel)' }, g);
      (o.arms || []).forEach(function (a) {
        var l = Math.min(x, a.to), w = Math.abs(a.to - x);
        S('rect', { x: l, y: a.y - 3, width: w, height: 7, rx: 3, fill: 'url(#ll-steel)' }, g);
        S('rect', { x: x - 7, y: a.y - 7, width: 14, height: 15, rx: 3, fill: '#4c5562' }, g);
        if (a.jaw) S('rect', { x: a.to - 9, y: a.y - 12, width: 18, height: 24, rx: 4, fill: '#4c5562' }, g);
      });
    },
    /* digital meter: x, y top-left, w, h; text on the LCD; label under it; col = casing */
    meter: function (g, o) {
      var w = o.w || 150, h = o.h || 86;
      S('rect', { x: o.x, y: o.y, width: w, height: h, rx: 14, fill: o.col || '#1d2735', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: o.x + 10, y: o.y + 10, width: w - 20, height: h - 38, rx: 8, fill: '#0f1a12' }, g);
      T(g, o.x + w / 2, o.y + 10 + (h - 38) / 2 + 8, o.text, { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:' + (o.size || 22) + 'px' });
      if (o.label) T(g, o.x + w / 2, o.y + h - 10, o.label, { 'text-anchor': 'middle', style: 'fill:#cbd5e1;font-size:11.5px;font-weight:700' });
    },
    /* stopwatch on the bench: cx, bottom y, seconds */
    stopwatch: function (g, cx, y, t) {
      var mm = Math.floor(t / 60), ss = Math.floor(t % 60);
      S('rect', { x: cx - 8, y: y - 72, width: 16, height: 9, rx: 2, fill: '#1d2735' }, g);
      S('rect', { x: cx - 60, y: y - 64, width: 120, height: 64, rx: 16, fill: '#1d2735', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: cx - 50, y: y - 54, width: 100, height: 40, rx: 8, fill: '#0f1a12' }, g);
      T(g, cx, y - 26, mm + ':' + (ss < 10 ? '0' : '') + ss, { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:22px' });
    },
    /* rising bubbles between x0 and x1 from y0 (bottom) to y1 (surface) */
    bubbles: function (g, o) {
      var r = window.LLLab.rng(o.seed || 3), n = Math.round(o.n || 0);
      for (var i = 0; i < n; i++) {
        var ph = ((o.t || 0) * (0.7 + r()) + r()) % 1, x = o.x0 + r() * (o.x1 - o.x0);
        S('circle', { cx: x + Math.sin(ph * 12 + i) * 2.5, cy: o.y0 - ph * (o.y0 - o.y1), r: (o.r || 2) + r() * 2 + ph * 1.2, fill: 'url(#ll-bubble)', stroke: o.stroke || '#7fb6e0', 'stroke-width': 0.8 }, g);
      }
    },
    /* Bunsen burner: cx, bottom y; flame 0 (off) .. 1 (roaring blue) */
    burner: function (g, cx, y, flame, t) {
      S('rect', { x: cx - 30, y: y - 10, width: 60, height: 10, rx: 3, fill: 'url(#ll-steel)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: cx - 8, y: y - 70, width: 16, height: 60, fill: 'url(#ll-metal)', stroke: '#6b7480', 'stroke-width': 0.8 }, g);
      S('rect', { x: cx - 11, y: y - 40, width: 22, height: 8, rx: 2, fill: '#4c5562' }, g);
      if (flame > 0) {
        var f = 26 + 30 * flame + Math.sin((t || 0) * 20) * 3;
        S('path', { d: 'M' + (cx - 9) + ' ' + (y - 70) + 'q-4 -' + f * 0.5 + ' 9 -' + f + 'q13 ' + f * 0.5 + ' 9 ' + f + 'z', fill: '#ffb340', 'fill-opacity': 0.55, filter: 'url(#ll-glow)' }, g);
        S('path', { d: 'M' + (cx - 5) + ' ' + (y - 70) + 'q-2 -' + f * 0.3 + ' 5 -' + f * 0.6 + 'q7 ' + f * 0.3 + ' 5 ' + f * 0.6 + 'z', fill: '#3b82f6', 'fill-opacity': 0.85 }, g);
      }
    },
    /* tripod and gauze over a burner: cx, top y of gauze */
    tripod: function (g, cx, y) {
      S('path', { d: 'M' + (cx - 46) + ' 360L' + (cx - 36) + ' ' + y + 'M' + (cx + 46) + ' 360L' + (cx + 36) + ' ' + y, stroke: '#4c5562', 'stroke-width': 4 }, g);
      S('rect', { x: cx - 52, y: y - 4, width: 104, height: 5, rx: 2, fill: '#8a939d' }, g);
    },
    /* thermometer: x, top, bottom (bulb centre), temperature 0..1 of the scale; optional label */
    thermometer: function (g, x, top, bot, frac, label) {
      S('rect', { x: x - 4.5, y: top, width: 9, height: bot - top, rx: 4.5, fill: '#fff', 'fill-opacity': 0.75, stroke: '#9cbfdc', 'stroke-width': 1.2 }, g);
      var h = Math.max(4, (bot - top - 10) * Math.max(0, Math.min(1, frac)));
      S('rect', { x: x - 2, y: bot - h, width: 4, height: h, rx: 2, fill: '#e23b3b' }, g);
      S('circle', { cx: x, cy: bot, r: 7, fill: '#e23b3b' }, g);
      if (label) { var w = label.length * 8 + 16; S('rect', { x: x - w / 2, y: top - 30, width: w, height: 24, rx: 12, fill: '#e23b3b' }, g); T(g, x, top - 13, label, { 'text-anchor': 'middle', style: 'fill:#fff;font-size:13px;font-weight:800' }); }
    },
    /* evaporating basin or petri dish: cx, y (rim), rx; fill colour of contents */
    dish: function (g, cx, y, rx, col, deep) {
      var d = deep || 18;
      if (col) S('ellipse', { cx: cx, cy: y + d * 0.45, rx: rx * 0.7, ry: d * 0.35, fill: col }, g);
      S('path', { d: 'M' + (cx - rx) + ' ' + y + 'q' + rx + ' ' + d * 2.2 + ' ' + 2 * rx + ' 0', fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('ellipse', { cx: cx, cy: y, rx: rx, ry: 5, fill: 'none', stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
    },
    /* electronic balance: cx, bottom y, reading text */
    balance: function (g, cx, y, text, w) {
      w = w || 220;
      S('rect', { x: cx - w / 2, y: y - 44, width: w, height: 44, rx: 10, fill: '#e9eef3', stroke: '#b8c4d0', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: cx - w / 2 + 20, y: y - 54, width: w - 40, height: 10, rx: 3, fill: 'url(#ll-metal)' }, g);
      S('rect', { x: cx + w / 2 - 128, y: y - 36, width: 112, height: 28, rx: 5, class: 'lcd' }, g);
      T(g, cx + w / 2 - 22, y - 15, text, { 'text-anchor': 'end', class: 'lcd-text', style: 'font-size:18px' });
      S('circle', { cx: cx - w / 2 + 24, cy: y - 22, r: 7, fill: '#15803D' }, g);
    },
    /* thermostatic water bath: cx, bottom y, w, h, temperature in degC; inside() draws what sits in it */
    waterBath: function (g, o) {
      var T = o.T, col = T >= 45 ? '#f6b89a' : T >= 30 ? '#f9d9b8' : T <= 10 ? '#b8dcf5' : '#cfe6f5', x = o.cx - o.w / 2, top = o.y - o.h;
      S('rect', { x: x, y: top, width: o.w, height: o.h, rx: 12, fill: '#e2e8f0', stroke: '#94a3b8', 'stroke-width': 2, filter: 'url(#ll-shadow)' }, g);
      A.liquid(g, 'M' + (x + 8) + ' ' + (top + 26) + 'h' + (o.w - 16) + 'v' + (o.h - 34) + 'h' + (-(o.w - 16)) + 'z', col, 0.85, o.cx, top + 26, o.w / 2 - 10);
      if (o.inside) o.inside(g);
      S('rect', { x: x + 8, y: top + 26, width: o.w - 16, height: o.h - 34, fill: 'url(#ll-glass)', 'fill-opacity': 0.4 }, g);
      S('rect', { x: x + o.w - 70, y: o.y - 22, width: 60, height: 18, rx: 4, fill: '#0f1a12' }, g);
      T2(g, x + o.w - 40, o.y - 8.5, T + ' °C', { 'text-anchor': 'middle', class: 'lcd-text', style: 'font-size:13px' });
    },
    /* horizontal gas syringe: x, y (top), w, volume, max volume */
    syringe: function (g, sx, sy, sw, vol, max) {
      var px = sx + 10 + Math.min(vol, max) / max * (sw - 20), i;
      S('rect', { x: sx + 10, y: sy + 5, width: Math.max(0, px - sx - 10), height: 26, fill: '#bfe3ff', 'fill-opacity': 0.75 }, g);
      S('rect', { x: px, y: sy + 3, width: 8, height: 30, rx: 2, fill: '#2f3b4a' }, g);
      S('rect', { x: px + 8, y: sy + 15, width: Math.max(0, sx + sw + 40 - px), height: 6, fill: 'url(#ll-steel)' }, g);
      S('rect', { x: sx + sw + 40, y: sy + 4, width: 6, height: 28, rx: 2, fill: '#2f3b4a' }, g);
      S('rect', { x: sx, y: sy, width: sw, height: 36, rx: 8, fill: 'url(#ll-glass)', class: 'glass' }, g);
      S('rect', { x: sx + 8, y: sy + 4, width: sw - 16, height: 3, rx: 1.5, fill: '#fff', 'fill-opacity': 0.8 }, g);
      var step = max <= 60 ? 10 : 20;
      for (i = 0; i <= max; i += step / 2) {
        var gx = sx + 10 + i / max * (sw - 20);
        S('line', { x1: gx, x2: gx, y1: sy + 36, y2: sy + 36 - (i % step ? 7 : 13), stroke: '#2f3b4a', 'stroke-width': 1.2 }, g);
        if (i % step === 0) T2(g, gx, sy - 8, String(i), { class: 'label', 'text-anchor': 'middle', style: 'font-weight:700' });
      }
    },
    /* glass delivery tube along a path */
    pipe: function (g, d) {
      S('path', { d: d, fill: 'none', stroke: '#8fb8da', 'stroke-width': 8, 'stroke-linejoin': 'round' }, g);
      S('path', { d: d, fill: 'none', stroke: '#eef6fd', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
    },
    /* wire between two points with a gentle sag */
    wire: function (g, x1, y1, x2, y2, col) {
      S('path', { d: 'M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + (y1 + 40) + ' ' + x2 + ' ' + (y2 + 40) + ' ' + x2 + ' ' + y2, fill: 'none', stroke: col || '#e23b3b', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    }
  };
  window.LLLab.art = A;

  /* ---------- the scene kit: one look for every room (January 2027, taken from the best of the first 48 labs) ----------
   * var K = LLLab.scene('mom');      // a short prefix that no other lab uses: it keeps ids and classes apart
   * K.css('.$-beam{fill:#c98}html.dark .$-beam{fill:#a76}')   // extra rules, $ = the prefix; call it once, outside bench()
   * var d = K.room(g, {clock: ctx.clock, win: 460, wy: 24, ww: 140, wh: 100});   // tiled wall, window with sky, wooden bench (top at y 360); returns <defs>
   * K.grad(d, id, [[offset, colour, opacity, class]], {v: 1} | {r, cx, cy, fx, fy})  -> 'url(#id)'   (ids: start them with the prefix)
   * K.sphere(d, id, colour) shiny ball fill · K.tint(hex, -1..1) · K.shadow(g, cx, cy, rx, ry, opacity) soft shadow under things
   * K.txt(g, x, y, text, class, style, anchor) · classes $-ink (strong text) $-mut (quiet text) $-card (paper label) $-str (strong line): right in light and dark
   * K.arrow(g, x1, y1, x2, y2, colour, width) force arrow · K.lcd(g, d, x, y, w, h, text, label, {size, col, button, glow, id}) glowing meter
   * K.rr(c, x, y, w, h, r) rounded box path for the canvas view */
  window.LLLab.scene = function (PX) {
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
        var rs = window.LLLab.rng(5);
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
      var r = window.LLLab.rng(11);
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
    function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    return { css: css, grad: grad, tint: tint, sphere: sphere, shadow: shadow, txt: txt, arrow: arrow, room: room, lcd: lcdBox, rr: rr };
  };
})();
