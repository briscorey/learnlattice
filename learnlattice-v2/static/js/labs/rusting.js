/* Lab: What does iron need to rust?
 * Five tubes, one iron nail in each, checked once a day for a week. Share of the nail's surface rusted (illustrative):
 *   A air + tap water: 6% a day   B boiled water under oil (almost no air): 0.3% a day
 *   C dry air with calcium chloride (no water): 0%   D air + salt water: 13% a day
 *   E zinc-coated (galvanised) nail in air + water: 0% (the zinc corrodes instead)
 * Rust needs iron, oxygen and water; salt speeds it up. Readings rounded to the nearest 5%.
 */
(function (root) {
  'use strict';
  var TUBES = {
    A: { name: 'A: air + tap water', rate: 6, o2: 1, w: 1 }, B: { name: 'B: boiled water under oil', rate: 0.3, o2: 0.05, w: 1 },
    C: { name: 'C: dry air (drying agent)', rate: 0, o2: 1, w: 0 }, D: { name: 'D: air + salt water', rate: 13, o2: 1, w: 1, salt: 1 },
    E: { name: 'E: galvanised nail, air + water', rate: 0, o2: 1, w: 1, zinc: 1 }
  };
  function rusted(tube, days) { return Math.min(100, TUBES[tube].rate * days); }
  function rating(pc) { return pc < 1 ? 'no rust' : pc < 15 ? 'a little' : pc < 40 ? 'some' : pc < 70 ? 'a lot' : 'heavy'; }
  var MODEL = { TUBES: TUBES, rusted: rusted, rating: rating };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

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

  root.LLLab.register('rusting', {
    title: 'What makes iron rust?',
    mode: 'steps',
    controls: [],
    actions: [{ id: 'day', label: 'Leave all tubes for 1 day', record: true }],
    canAct: function (s) { return s.days < 7; },
    init: function () { return { days: 0 }; },
    act: function (s) { return { days: s.days + 1 }; },
    readings: function (s) {
      var out = { days: s.days };
      Object.keys(TUBES).forEach(function (k) { out['p' + k] = Math.round(rusted(k, s.days) / 5) * 5; });
      return out;
    },
    readoutText: function (r) { return 'Day ' + r.days + '  \u00b7  Surface rusted: ' + Object.keys(TUBES).map(function (k) { return k + ' ' + r['p' + k] + '%'; }).join(', '); },
    tiles: ['days', 'pA', 'pB', 'pC', 'pD', 'pE'],
    columns: [{ key: 'days', label: 'Day', dp: 0 }].concat(Object.keys(TUBES).map(function (k) { return { key: 'p' + k, label: 'Tube ' + k + ' (%)', dp: 0 }; })),
    graph: { type: 'bars', groupBySeries: true, xLabel: 'Tube', yLabel: 'Surface rusted (%)', yMax: 100,
      bars: Object.keys(TUBES).map(function (k) { return { key: 'p' + k, label: k }; }),
      series: function (p, r) { return 'Day ' + r.days; } },
    notes: 'Illustrative rates. Each day, estimate the % of each nail\'s surface that is rusted, by eye, as you would in class. Tubes: A air + tap water, B boiled water under oil, C dry air with a drying agent, D air + salt water, E galvanised (zinc-coated) nail in air + water.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, dark = isDark(), clk = (c && c.clock) || 0, i;
      var dd = S('defs', null, g);
      grad(dd, 'ru-wall', [[0, dark ? '#1f2f4a' : '#ffffff', dark ? 0.5 : 0.75], [1, dark ? '#1f2f4a' : '#eef2f6', 0.1]]);
      grad(dd, 'ru-iron', [[0, '#5f666f'], [0.35, '#b9c0c8'], [0.6, '#8b939c'], [1, '#4d545c']], 1, 0);
      grad(dd, 'ru-zinc', [[0, '#9aa5b1'], [0.35, '#f1f5f9'], [0.6, '#cfd8e1'], [1, '#8a96a3']], 1, 0);
      grad(dd, 'ru-oil', [[0, '#f9e08a'], [0.5, '#f3c95a'], [1, '#e9b949']]);
      grad(dd, 'ru-wood', [[0, '#c48a52'], [0.5, '#a86e3a'], [1, '#7c4e25']]);
      grad(dd, 'ru-salt', [[0, '#e3eef7', 0.85], [1, '#bcd3e6', 0.9]]);
      grad(dd, 'ru-tap', [[0, '#d2ebfb', 0.8], [1, '#8cc3ea', 0.9]]);
      // ---- backdrop: wall and a tear-off calendar showing the day
      S('rect', { x: 0, y: 0, width: 640, height: 360, fill: 'url(#ru-wall)' }, g);
      for (var gx0 = 0; gx0 < 640; gx0 += 40) S('line', { x1: gx0, x2: gx0, y1: 0, y2: 360, stroke: dark ? '#8fb0dd' : '#a9c1da', 'stroke-opacity': 0.1 }, g);
      S('rect', { x: 584, y: 8, width: 50, height: 54, rx: 6, fill: dark ? '#0f172a' : '#ffffff', stroke: dark ? '#334155' : '#cbd5e1', filter: 'url(#ll-shadow)' }, g);
      S('path', { d: 'M584 22v-8q0-6 6-6h38q6 0 6 6v8z', fill: '#B91C1C' }, g);
      txt(g, 609, 19, 'DAY', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:9px;font-weight:800;letter-spacing:1px' });
      txt(g, 609, 52, s.days, { 'text-anchor': 'middle', style: 'font-size:24px;font-weight:800;fill:' + (dark ? '#e2e8f0' : '#0f172a') });
      A.bench(g);
      S('ellipse', { cx: 320, cy: 363, rx: 300, ry: 6, fill: '#0b2540', 'fill-opacity': dark ? 0.4 : 0.14 }, g);
      // wooden rack with grain
      S('rect', { x: 30, y: 300, width: 580, height: 13, rx: 3, fill: 'url(#ru-wood)', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: 32, y: 301, width: 576, height: 2.5, rx: 1, fill: '#fff', 'fill-opacity': 0.25 }, g);
      for (i = 0; i < 6; i++) S('path', { d: 'M' + (40 + i * 97) + ' 307q20 -3 40 0t40 0', fill: 'none', stroke: '#6b3f1c', 'stroke-width': 0.8, 'stroke-opacity': 0.5 }, g);
      S('rect', { x: 36, y: 313, width: 10, height: 47, fill: '#8a5a2e' }, g);
      S('rect', { x: 594, y: 313, width: 10, height: 47, fill: '#8a5a2e' }, g);
      var COLS = ['#1F6FB2', '#C2410C', '#15803D', '#7E22CE', '#0E7490'];
      Object.keys(TUBES).forEach(function (k, idx) {
        var T2 = TUBES[k], x = 90 + idx * 115, pc = rusted(k, s.days), nTop = 150, nLen = k === 'C' ? 130 : 150;
        var water = T2.w ? (T2.salt ? 'url(#ru-salt)' : 'url(#ru-tap)') : null;
        A.tube(g, { x: x, top: 110, bot: 320, w: 42, level: T2.w ? 232 : null, col: water || '#bfe0f7', op: 1, bung: k === 'B' || k === 'C', inside: function () {
          if (T2.w) { // shimmering surface
            var sp = '';
            for (var q = 0; q <= 6; q++) { var xx = x - 18 + q * 6; sp += (q ? 'L' : 'M') + xx + ' ' + ((k === 'B' ? 233 : 232) + Math.sin(xx * 0.3 + clk * 2.5 + idx) * (clk ? 0.8 : 0.2)).toFixed(1); }
            S('path', { d: sp, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-opacity': 0.8 }, g);
          }
          if (k === 'B') { S('rect', { x: x - 19, y: 219, width: 38, height: 14, fill: 'url(#ru-oil)', 'fill-opacity': 0.92 }, g); S('rect', { x: x - 19, y: 219, width: 38, height: 2, fill: '#fff', 'fill-opacity': 0.6 }, g); S('path', { d: 'M' + (x - 14) + ' 226q7 -3 14 0t14 0', fill: 'none', stroke: '#c084fc', 'stroke-width': 1, opacity: 0.5 + 0.3 * Math.sin(clk * 2) }, g); }
          if (k === 'C') {
            var rc = LLLab.rng(31);
            for (var j = 0; j < 14; j++) S('circle', { cx: x - 15 + rc() * 30, cy: 310 - rc() * 14, r: 3.2 + rc() * 1.2, fill: '#fff', stroke: '#c7c7c7', 'stroke-width': 0.8 }, g);
            S('rect', { x: x - 19, y: 288, width: 38, height: 5, rx: 1, fill: '#d6d3cb' }, g);
            for (j = 0; j < 5; j++) S('line', { x1: x - 16 + j * 8, x2: x - 16 + j * 8, y1: 288, y2: 293, stroke: '#a8a29e', 'stroke-width': 0.8 }, g);
          }
          if (k === 'D') { var rd = LLLab.rng(41); for (var m = 0; m < 6; m++) S('rect', { x: x - 14 + rd() * 26, y: 308 - rd() * 4, width: 3.5, height: 3.5, fill: '#fff', stroke: '#cbd5e1', 'stroke-width': 0.5, transform: 'rotate(' + (rd() * 90) + ' ' + x + ' 308)' }, g); }
          // the nail: head, shaft and point
          S('path', { d: 'M' + (x - 3) + ' ' + nTop + 'V' + (nTop + nLen - 8) + 'L' + x + ' ' + (nTop + nLen) + 'L' + (x + 3) + ' ' + (nTop + nLen - 8) + 'V' + nTop + 'z', fill: k === 'E' ? 'url(#ru-zinc)' : 'url(#ru-iron)' }, g);
          S('rect', { x: x - 9, y: nTop - 5, width: 18, height: 6, rx: 2, fill: k === 'E' ? 'url(#ru-zinc)' : 'url(#ru-iron)' }, g);
          if (k === 'E') for (var z = 0; z < 6; z++) S('path', { d: 'M' + (x - 2) + ' ' + (nTop + 14 + z * 22) + 'l2 3 2 -3', fill: 'none', stroke: '#fff', 'stroke-width': 0.8, 'stroke-opacity': 0.7 }, g);
          // rust: patches spread up from the bottom of the nail as the % rusted grows
          if (pc > 0) {
            var rr = LLLab.rng(50 + idx), h = nLen * pc / 100, base = nTop + nLen - 4, n = Math.ceil(h / 4);
            for (var q2 = 0; q2 < n; q2++) {
              var yy = base - q2 * 4 - rr() * 3;
              S('ellipse', { cx: x + (rr() - 0.5) * 5, cy: yy, rx: 3 + rr() * 1.8, ry: 2.2 + rr() * 1.5, fill: rr() < 0.5 ? '#b5541c' : '#8f3f12', 'fill-opacity': 0.55 + pc / 220 }, g);
            }
            if (pc >= 40 && T2.w) { var rf = LLLab.rng(60 + idx); for (var f = 0; f < Math.round(pc / 12); f++) S('circle', { cx: x - 13 + rf() * 26, cy: 304 - rf() * 6, r: 1.3 + rf() * 1.4, fill: '#a0461a', 'fill-opacity': 0.8 }, g); }
          }
          S('rect', { x: x - 1.8, y: nTop + 4, width: 1.2, height: nLen - 18, fill: '#fff', 'fill-opacity': 0.5 }, g);
        } });
        S('circle', { cx: x, cy: 74, r: 16, fill: COLS[idx], filter: 'url(#ll-shadow)' }, g);
        S('ellipse', { cx: x - 4, cy: 68, rx: 7, ry: 4, fill: '#fff', 'fill-opacity': 0.3 }, g);
        txt(g, x, 79, k, { 'text-anchor': 'middle', style: 'fill:#fff;font-size:15px;font-weight:800' });
        A.pill(g, x, 344, rating(pc), pc < 1 ? '#15803D' : pc < 40 ? '#A16207' : '#B91C1C');
      });
    },

    particles: {
      focus: { x: 90, y: 250, r: 22 },
      title: 'What reaches the iron',
      legend: [{ color: '#8a8f96', label: 'Iron' }, { color: '#e03a3a', label: 'Oxygen' }, { color: '#3b82c4', label: 'Water' }, { color: '#b5541c', label: 'Rust (iron oxide)' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 40; i++) ps.push({ x: r() * w, y: 34 + r() * (h - 124), k: i % 2 ? 'o' : 'w', s: r(), a: r() * 6.283 }); return { ps: ps, r: r }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        P.tt = (P.tt || 0) + dt; var idx = Math.floor(P.tt / 4) % 5, key = Object.keys(TUBES)[idx], T = TUBES[key], r = P.r, pc = rusted(key, s.days), dark = isDark();
        var COLS = ['#1F6FB2', '#C2410C', '#15803D', '#7E22CE', '#0E7490'], surf = h - 52;
        // surroundings: water below a surface line (if there is water), air above
        if (T.w) { g.fillStyle = T.salt ? 'rgba(150,180,210,0.18)' : 'rgba(80,150,220,0.14)'; g.fillRect(0, 70, w, surf - 70); g.strokeStyle = 'rgba(80,150,220,0.45)'; g.lineWidth = 2; g.beginPath(); for (var sx = 0; sx <= w; sx += 10) g.lineTo(sx, 70 + Math.sin(sx * 0.05 + P.tt * 2) * 2); g.stroke(); }
        if (key === 'B') { g.fillStyle = 'rgba(240,200,80,0.55)'; g.fillRect(0, 56, w, 16); g.fillStyle = dark ? '#fde68a' : '#854d0e'; g.font = 'bold 10px sans-serif'; g.textAlign = 'right'; g.fillText('oil layer', w - 8, 68); }
        // tube name tag
        g.textAlign = 'left'; g.font = 'bold 12px sans-serif';
        var tw = g.measureText(T.name).width + 20; g.fillStyle = COLS[idx]; g.beginPath(); if (g.roundRect) g.roundRect(6, 6, tw, 22, 11); else g.rect(6, 6, tw, 22); g.fill();
        g.fillStyle = '#fff'; g.fillText(T.name, 16, 21);
        // iron surface (two rows), rusted part from the left, zinc coating on top for E
        for (var row = 0; row < 2; row++) for (var x = 10; x < w + 10; x += 22) {
          var rust = (x / w) < pc / 100;
          ball(g, x + row * 11, surf + 14 + row * 18, 10.5, rust ? '#b5541c' : '#8a8f96');
        }
        if (T.zinc) { for (x = 6; x < w; x += 14) ball(g, x, surf + 1, 6.5, '#c9d0d6'); g.fillStyle = dark ? '#e2e8f0' : '#334155'; g.font = 'bold 11px sans-serif'; g.fillText('zinc coating', 8, surf - 10); }
        P.ps.forEach(function (o) {
          var isO = o.k === 'o';
          if (isO && o.s > T.o2 + 0.02) return; // only as much oxygen as this tube has
          if (!isO && !T.w) return;
          o.a += (r() - 0.5) * 0.5; o.x += Math.cos(o.a) * 18 * dt; o.y += Math.sin(o.a) * 18 * dt;
          var top = T.w && (!isO || key === 'B') ? 82 : 36; // water (and, under oil, oxygen) stays below the surface
          o.x = Math.max(8, Math.min(w - 8, o.x)); o.y = Math.max(top, Math.min(surf - 12, o.y));
          if (o.x <= 8 || o.x >= w - 8) o.a = Math.PI - o.a; if (o.y <= top || o.y >= surf - 12) o.a = -o.a;
          if (isO) { ball(g, o.x - 3.6, o.y, 4.6, '#e03a3a'); ball(g, o.x + 3.6, o.y, 4.6, '#e03a3a'); }
          else { ball(g, o.x - 5, o.y + 4, 2.6, '#eef2f7'); ball(g, o.x + 5, o.y + 4, 2.6, '#eef2f7'); ball(g, o.x, o.y, 4.8, '#3b82c4'); }
        });
        var need = !T.w ? 'There is no water, so no rust forms.' : T.o2 < 0.1 ? 'Boiling removed most of the oxygen and the oil stops more dissolving, so almost no rust.' : T.zinc ? 'The zinc coating keeps oxygen and water off the iron, and the zinc reacts first.' : T.salt ? 'Iron, oxygen and water are all here, and salt speeds the reaction up.' : 'Iron, oxygen and water are all here, so the iron rusts.';
        return 'iron + oxygen + water → hydrated iron(III) oxide (rust). ' + need;
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
