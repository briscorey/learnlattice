/* Lab: What makes sugar dissolve faster?
 * 5 g of sugar in 100 cm3 of water. Time for the last crystal to disappear (illustrative):
 *   t = 60 s x form factor x stirring factor / e^(0.03 x (T - 20))
 *   form: sugar cube 6, granulated 1, icing sugar 0.3; not stirred x 4.
 * The student judges when the last crystal goes, so each timing is off by up to about 5%.
 */
(function (root) {
  'use strict';
  var FORM = { cube: { f: 6, label: 'Sugar cube' }, granulated: { f: 1, label: 'Granulated sugar' }, icing: { f: 0.3, label: 'Icing sugar' } };
  function tDissolve(T, form, stir) { return 60 * FORM[form].f * (stir === 'yes' ? 1 : 4) / Math.exp(0.03 * (T - 20)); }
  var MODEL = { FORM: FORM, tDissolve: tDissolve };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  /* ---------- local visual helpers (bench + zoom view) ---------- */
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function grad(d, id, stops, o) {
    o = o || {};
    var e = o.radial ? S('radialGradient', { id: id, cx: o.cx == null ? 0.5 : o.cx, cy: o.cy == null ? 0.5 : o.cy, r: o.r || 0.5, fx: o.fx, fy: o.fy }, d)
      : S('linearGradient', { id: id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 }, d);
    stops.forEach(function (s) { S('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, e); });
    return e;
  }
  function txt(g, x, y, s, attrs) { var t = S('text', Object.assign({ x: x, y: y }, attrs || {}), g); t.textContent = s; return t; }
  function shadow(g, cx, cy, rx, ry, op) { S('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry || 5, fill: '#06121f', 'fill-opacity': op == null ? 0.2 : op }, g); }
  /* bench top with wood grain, a lit lip and a darker front edge, plus faint backsplash tiles */
  function deck(g, tiles) {
    if (tiles !== false) {
      for (var ty = 280; ty < 360; ty += 26) S('line', { x1: 0, x2: 640, y1: ty, y2: ty, stroke: 'var(--lab-line)', 'stroke-opacity': 0.55 }, g);
      for (var r = 0; r < 3; r++) for (var tx = (r % 2) * 26; tx < 640; tx += 52) S('line', { x1: tx, x2: tx, y1: 280 + r * 26, y2: 306 + r * 26, stroke: 'var(--lab-line)', 'stroke-opacity': 0.4 }, g);
    }
    LLLab.art.bench(g);
    var w = LLLab.rng(77);
    for (var i = 0; i < 6; i++) { var y = 366 + i * 5 + w() * 2; S('path', { d: 'M0 ' + y + 'C160 ' + (y - 2 + w() * 4) + ' 420 ' + (y + 3 - w() * 4) + ' 640 ' + y, fill: 'none', stroke: '#3b2410', 'stroke-opacity': 0.07, 'stroke-width': 1.2 }, g); }
    S('rect', { x: 0, y: 388, width: 640, height: 12, fill: '#1a0f05', 'fill-opacity': 0.18 }, g);
  }
  /* canvas helpers */
  function rgbOf(h) {
    if (h[0] !== '#') { var m = h.match(/\d+(\.\d+)?/g); return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128]; }
    if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function tint(h, k, a) {
    var c = rgbOf(h).map(function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); });
    return a == null ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + a + ')';
  }
  /* a 3D-shaded sphere */
  function ball(c, x, y, r, col, a) {
    var gr = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
    gr.addColorStop(0, tint(col, 0.65)); gr.addColorStop(0.45, col); gr.addColorStop(1, tint(col, -0.45));
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.globalAlpha = 1;
  }
  function wellDark(cs) { var c = rgbOf((cs && cs.getPropertyValue('--lab-well').trim()) || '#f4f7fb'); return c[0] + c[1] + c[2] < 300; }
  function label(c, s, x, y, dark, align, size) {
    c.font = '700 ' + (size || 11) + 'px system-ui, sans-serif'; c.textAlign = align || 'left';
    c.fillStyle = dark ? 'rgba(226,236,248,.85)' : 'rgba(30,45,64,.8)'; c.fillText(s, x, y); c.textAlign = 'left';
  }
  function cube(g, x, y, sz, op) {
    var k = sz * 0.32;
    S('path', { d: 'M' + x + ' ' + y + 'l' + k + ' ' + (-k) + 'h' + sz + 'l' + (-k) + ' ' + k + 'z', fill: '#ffffff', 'fill-opacity': op, stroke: '#c9d2dc', 'stroke-width': 0.6 }, g);
    S('path', { d: 'M' + (x + sz) + ' ' + y + 'l' + k + ' ' + (-k) + 'v' + sz + 'l' + (-k) + ' ' + k + 'z', fill: '#d7e0ea', 'fill-opacity': op, stroke: '#c9d2dc', 'stroke-width': 0.6 }, g);
    S('rect', { x: x, y: y, width: sz, height: sz, fill: '#f4f7fa', 'fill-opacity': op, stroke: '#c9d2dc', 'stroke-width': 0.6 }, g);
  }
  function hexRing(c, x, y, r, col, rot) {
    var gr = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.1);
    gr.addColorStop(0, tint(col, 0.6)); gr.addColorStop(0.6, col); gr.addColorStop(1, tint(col, -0.35));
    c.fillStyle = gr; c.beginPath();
    for (var k = 0; k < 6; k++) { var a = rot + k * 1.0472; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.strokeStyle = tint(col, -0.4, 0.8); c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x, y, r * 0.32, 0, 6.283); c.fill();
  }

  root.LLLab.register('dissolving', {
    title: 'Dissolving sugar',
    mode: 'timed', maxTime: 3000, recordOnDone: true,
    controls: [
      { id: 'T', label: 'Water temperature', type: 'range', min: 10, max: 80, step: 10, value: 20, unit: '°C' },
      { id: 'form', label: 'Sugar (5 g)', type: 'select', value: 'granulated', options: Object.keys(FORM).map(function (k) { return { v: k, label: FORM[k].label }; }) },
      { id: 'stir', label: 'Stirring', type: 'select', value: 'yes', options: [{ v: 'yes', label: 'Stir all the time' }, { v: 'no', label: 'Do not stir' }] }
    ],
    init: function (p, r) { return { t: 0, judge: 1 + (r() * 2 - 1) * 0.05 }; },
    step: function (s, dt) { return { t: s.t + dt, judge: s.judge }; },
    done: function (s, p) { return s.t >= tDissolve(+p.T, p.form, p.stir) * s.judge; },
    readings: function (s, p) {
      var end = tDissolve(+p.T, p.form, p.stir) * s.judge, fin = s.t >= end;
      return { T: +p.T, form: FORM[p.form].label, stir: p.stir === 'yes' ? 'stirred' : 'not stirred', left: Math.max(0, Math.round(100 * (1 - s.t / end))), time: fin ? Math.round(end) : null };
    },
    readoutText: function (r) { return r.time != null ? 'All dissolved after ' + r.time + ' s' : 'Sugar still visible: about ' + r.left + '% left'; },
    columns: [{ key: 'form', label: 'Sugar' }, { key: 'stir', label: 'Stirring' }, { key: 'T', label: 'Temperature (°C)', dp: 0 }, { key: 'time', label: 'Time to dissolve (s)', dp: 0 }],
    graph: { x: 'T', y: 'time', xLabel: 'Water temperature (°C)', yLabel: 'Time to dissolve (s)', groupBySeries: true, xMin: 10, xMax: function () { return 80; }, yMax: function () { return 100; },
      series: function (p) { return FORM[p.form].label.toLowerCase() + ', ' + (p.stir === 'yes' ? 'stirred' : 'not stirred'); } },
    notes: 'Illustrative model of 5 g of sugar in 100 cm³ of water. Deciding when the last crystal has gone is a judgement, so your times vary by a few per cent: repeat and take a mean.',

    ambient: true,
    bench: function (g, s, p, c) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var A = LLLab.art, end = tDissolve(+p.T, p.form, p.stir) * s.judge, left = Math.max(0, 1 - s.t / end), T = +p.T, cx = 220, clk = (c && c.clock) || 0, i;
      var stirring = p.stir === 'yes' && s.t > 0 && left > 0, ly = 358 - 4 - 196 * 0.78;
      var df = S('defs', null, g);
      var warm = T >= 50 ? '#fb923c' : T <= 20 ? '#60a5fa' : '#fbbf24';
      grad(df, 'dis-aura', [[0, warm, 0.28], [1, warm, 0]], { radial: true });
      grad(df, 'dis-kettle', [[0, '#e2e8f0'], [0.4, '#ffffff'], [1, '#94a3b8']], { x2: 1, y2: 0 });
      grad(df, 'dis-ribbon', [[0, '#ffffff', 0], [0.5, '#ffffff', 0.55], [1, '#ffffff', 0]]);
      S('ellipse', { cx: cx, cy: 260, rx: 150, ry: 130, fill: 'url(#dis-aura)' }, g);
      deck(g);
      // sugar jar and kettle
      shadow(g, 52, 360, 34, 4);
      S('rect', { x: 22, y: 296, width: 60, height: 62, rx: 10, fill: 'url(#ll-glass)', stroke: 'var(--lab-glass)', 'stroke-width': 2 }, g);
      S('rect', { x: 25, y: 322, width: 54, height: 33, rx: 7, fill: '#ffffff', 'fill-opacity': 0.9 }, g);
      var jr = LLLab.rng(19); for (i = 0; i < 22; i++) S('rect', { x: 28 + jr() * 48, y: 324 + jr() * 28, width: 2.5, height: 2.5, fill: '#cbd5e1' }, g);
      S('rect', { x: 18, y: 288, width: 68, height: 10, rx: 4, fill: '#C2410C' }, g);
      S('rect', { x: 32, y: 306, width: 40, height: 13, rx: 3, fill: '#fffdf6', stroke: '#e2e8f0' }, g);
      txt(g, 52, 316, 'SUGAR', { 'text-anchor': 'middle', style: 'font-size:8.5px;font-weight:900;fill:#C2410C' });
      shadow(g, 602, 360, 36, 4);
      S('path', { d: 'M576 358v-58q0 -14 26 -14t26 14v58z', fill: 'url(#dis-kettle)', stroke: '#94a3b8' }, g);
      S('path', { d: 'M576 318l-20 -16v10l20 18z', fill: '#cbd5e1', stroke: '#94a3b8' }, g);
      S('path', { d: 'M628 300q10 4 6 34', fill: 'none', stroke: '#334155', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      S('rect', { x: 572, y: 350, width: 60, height: 9, rx: 3, fill: '#334155' }, g);
      S('circle', { cx: 614, cy: 340, r: 3, fill: T >= 50 ? '#ef4444' : '#475569', filter: T >= 50 ? 'url(#ll-glow)' : null }, g);
      shadow(g, cx, 360, 100, 5);
      A.beaker(g, { x: cx, y: 358, w: 180, h: 210, level: 0.78, col: T >= 60 ? '#f6dccb' : '#cfe3f5', op: 0.7, inside: function () {
        if (stirring) for (i = 0; i < 4; i++) { var sw = (clk * 0.9 + i / 4) % 1, ry = 6 + i * 2, yy = ly + 34 + i * 34; S('path', { d: 'M' + (cx - 70 + sw * 20) + ' ' + yy + 'a' + (70 - sw * 20) + ' ' + ry + ' 0 0 0 ' + (140 - sw * 40) + ' 0', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.45, 'stroke-width': 1.6, 'stroke-dasharray': '18 10', 'stroke-dashoffset': (-clk * 60).toFixed(1) }, g); }
        for (i = 0; i < 2; i++) { var rp = (clk * 0.5 + i / 2) % 1; S('ellipse', { cx: cx - 20, cy: ly + 1, rx: 8 + rp * 60, ry: 1 + rp * 2.5, fill: 'none', stroke: '#fff', 'stroke-opacity': (0.5 * (1 - rp)).toFixed(2) }, g); }
        if (left > 0) {
          var bx = cx, byTop = 300;
          if (p.form === 'cube') { var sz = 40 * Math.cbrt(left); cube(g, cx - sz / 2 - 6, 350 - sz, sz, 1); byTop = 350 - sz; }
          else {
            var n = Math.ceil((p.form === 'icing' ? 90 : 45) * left), rnd = LLLab.rng(3), gsz = p.form === 'icing' ? 2.2 : 4.2;
            for (i = 0; i < n; i++) {
              var gx = cx - 80 + rnd() * 160, gy = 346 - rnd() * (stirring ? 120 : 14);
              if (stirring) { var ph = clk * 1.8 + i; gx = cx + ((gx - cx) * Math.cos(ph * 0.4)); gy += Math.sin(ph) * 3; }
              if (p.form === 'icing') S('rect', { x: gx, y: gy, width: gsz, height: gsz, fill: '#fff', stroke: '#bbb', 'stroke-width': 0.4 }, g);
              else cube(g, gx, gy, 3.4, 1);
            }
          }
          if (s.t > 0) for (i = 0; i < 3; i++) {
            var rise = (clk * 0.35 + i / 3) % 1, rx = bx - 16 + i * 16, y1 = byTop - 4 - rise * 60, sway = Math.sin(clk * 2 + i * 2) * 8;
            S('path', { d: 'M' + rx + ' ' + (byTop - 2) + 'C' + (rx + sway) + ' ' + (byTop - 20) + ' ' + (rx - sway) + ' ' + (y1 + 10) + ' ' + (rx + sway * 0.6) + ' ' + y1, fill: 'none', stroke: '#ffffff', 'stroke-opacity': (0.5 * (1 - rise)).toFixed(2), 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
          }
        }
      } });
      if (stirring) {
        var a = clk * 6, x1 = cx + 40 * Math.cos(a), x2 = cx + 30 * Math.cos(a), front = Math.sin(a) > 0;
        S('line', { x1: x1, y1: 120, x2: x2, y2: 340, stroke: '#cfe0ee', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-opacity': front ? 1 : 0.55 }, g);
        S('line', { x1: x1 - 1.5, y1: 124, x2: x2 - 1.5, y2: 336, stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': 0.85 }, g);
        S('line', { x1: x1, y1: 120, x2: x2, y2: 340, stroke: '#9cbfdc', 'stroke-width': 1.2 }, g);
      }
      A.thermometer(g, cx + 66, 110, 340, (T - 10) / 80, T + ' °C');
      if (T >= 60) for (var k = 0; k < 4; k++) { var sp = (clk * 0.3 + k / 4) % 1, sx = cx - 50 + k * 30 + Math.sin(clk + k) * 5; S('path', { d: 'M' + sx + ' ' + (150 - sp * 50) + 'q-8 -12 0 -24t0 -24', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: (0.7 * Math.sin(sp * 3.14)).toFixed(2) }, g); }
      A.stopwatch(g, 480, 358, Math.min(s.t, end));
      if (s.t > 0 && left > 0) { var pr = 1 - left; S('circle', { cx: 370, cy: 312, r: 22, fill: 'var(--lab-card)', stroke: 'var(--lab-line)', 'stroke-width': 6 }, g); S('circle', { cx: 370, cy: 312, r: 22, fill: 'none', stroke: '#0E7490', 'stroke-width': 6, 'stroke-dasharray': (138.2 * pr).toFixed(1) + ' 200', transform: 'rotate(-90 370 312)', 'stroke-linecap': 'round' }, g); txt(g, 370, 316, Math.round(left * 100) + '%', { 'text-anchor': 'middle', class: 'value', style: 'font-size:11px' }); txt(g, 370, 280, 'sugar left', { 'text-anchor': 'middle', class: 'label', style: 'font-size:10.5px;font-weight:700' }); }
      A.pill(g, 480, 200, left > 0 ? (s.t > 0 ? 'dissolving…' : 'ready: press Start') : 'last crystal gone!', left > 0 ? '#0E7490' : '#15803D');
      A.tag(g, cx - 60, 330, 60, 120, { cube: 'sugar cube', granulated: 'granulated sugar', icing: 'icing sugar' }[p.form] || p.form, '#A16207');
    },

    particles: {
      focus: { x: 220, y: 330, r: 24 },
      legend: [{ color: '#f2c230', label: 'Sugar molecule' }, { color: '#9cc7e8', label: 'Water molecule' }],
      init: function (p, w, h, r) { var ps = []; for (var i = 0; i < 60; i++) ps.push({ x: r() * w, y: r() * h, a: r() * 6.28 }); var su = []; for (i = 0; i < 25; i++) su.push({ hx: w / 2 - 50 + (i % 5) * 20, hy: h - 110 + Math.floor(i / 5) * 20, x: 0, y: 0, free: false, a: r() * 6.28, rot: r() * 6 }); return { ps: ps, su: su, r: r, clk: 0 }; },
      frame: function (P, s, p, dt, w, h, g, cs) {
        var end = tDissolve(+p.T, p.form, p.stir) * s.judge, freed = Math.floor(25 * Math.min(1, s.t / end)), r = P.r, sp = 30 + (+p.T) * 1.2, swirl = p.stir === 'yes' && s.t > 0 ? 40 : 0, dark = wellDark(cs), T = +p.T;
        P.clk += dt;
        var tg = g.createLinearGradient(0, 0, 0, h), tc = T >= 50 ? '251,146,60' : T <= 20 ? '96,165,250' : '251,191,36';
        tg.addColorStop(0, 'rgba(' + tc + ',.04)'); tg.addColorStop(1, 'rgba(' + tc + ',' + (0.06 + T / 800).toFixed(3) + ')'); g.fillStyle = tg; g.fillRect(0, 0, w, h);
        if (swirl) { g.strokeStyle = dark ? 'rgba(160,200,240,.25)' : 'rgba(31,111,178,.18)'; g.lineWidth = 2; for (var k = 0; k < 3; k++) { var off = (P.clk * 60 + k * 120) % (w + 120) - 60; g.beginPath(); g.moveTo(off - 40, 40 + k * 70); g.quadraticCurveTo(off, 30 + k * 70, off + 40, 40 + k * 70); g.stroke(); g.beginPath(); g.moveTo(off + 40, 40 + k * 70); g.lineTo(off + 32, 34 + k * 70); g.moveTo(off + 40, 40 + k * 70); g.lineTo(off + 31, 44 + k * 70); g.stroke(); } }
        P.ps.forEach(function (o) {
          o.a += (r() - 0.5) * 0.7; o.x += (Math.cos(o.a) * sp + swirl) * dt; o.y += Math.sin(o.a) * sp * dt; if (o.x > w) o.x = 0; if (o.x < 0) o.x = w; o.y = Math.max(6, Math.min(h - 6, o.y));
          ball(g, o.x, o.y, 4, '#9cc7e8');
          ball(g, o.x + Math.cos(o.a) * 4.5, o.y + Math.sin(o.a) * 4.5, 2, '#f1f5f9'); ball(g, o.x + Math.cos(o.a + 1.85) * 4.5, o.y + Math.sin(o.a + 1.85) * 4.5, 2, '#f1f5f9');
        });
        var bound = P.su.filter(function (o, i) { return i >= freed; });
        if (bound.length) {
          var minx = Math.min.apply(null, bound.map(function (o) { return o.hx; })), maxx = Math.max.apply(null, bound.map(function (o) { return o.hx; })), miny = Math.min.apply(null, bound.map(function (o) { return o.hy; }));
          g.fillStyle = 'rgba(242,194,48,.12)'; g.strokeStyle = 'rgba(200,150,20,.5)'; g.lineWidth = 1.5; g.setLineDash([4, 3]);
          g.beginPath(); g.rect(minx - 13, miny - 13, maxx - minx + 26, h - 110 + 80 - miny + 26 - 0); g.fill(); g.stroke(); g.setLineDash([]);
          label(g, 'sugar crystal', minx - 12, miny - 18, dark);
        }
        P.su.forEach(function (o, i) {
          if (i < freed && !o.free) { o.free = true; o.x = o.hx; o.y = o.hy; }
          if (o.free) {
            var ox = o.x, oy = o.y;
            o.a += (r() - 0.5) * 0.7; o.x += (Math.cos(o.a) * sp * 0.6 + swirl) * dt; o.y += Math.sin(o.a) * sp * 0.6 * dt; if (o.x > w) o.x = 0; if (o.x < 0) o.x = w; o.y = Math.max(6, Math.min(h - 6, o.y));
            if (Math.abs(o.x - ox) < 20) { g.strokeStyle = 'rgba(242,194,48,.35)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x - (o.x - ox) * 5, o.y - (o.y - oy) * 5); g.lineTo(o.x, o.y); g.stroke(); g.lineCap = 'butt'; }
            o.rot += dt;
          }
          hexRing(g, o.free ? o.x : o.hx, o.free ? o.y : o.hy, 8.5, '#f2c230', o.free ? o.rot : 0);
        });
        return 'Water molecules knock sugar molecules off the crystal surface. Hotter water moves faster, stirring brings fresh water to the crystal, and smaller grains have more surface, so all three speed up dissolving.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
