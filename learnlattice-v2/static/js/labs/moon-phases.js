/* Lab: Phases of the Moon (model).
 * The Moon orbits Earth once every 29.5 days (synodic month). Sunlight comes from the left.
 * Phase angle a = 360 x day / 29.5 (0 at new moon). Fraction of the disc lit, seen from Earth = (1 - cos a) / 2.
 * Shapes are drawn as seen from the Northern Hemisphere (waxing Moon lit on the right).
 */
(function (root) {
  'use strict';
  var P = 29.5;
  function lit(day) { return (1 - Math.cos(2 * Math.PI * day / P)) / 2; }
  function phase(day) {
    // the four main phases last about a day either side; the rest are the in-between shapes
    var d = ((day % P) + P) % P, q = P / 4;
    if (d < 1 || d > P - 1) return 'New moon';
    if (Math.abs(d - q) < 1) return 'First quarter';
    if (Math.abs(d - 2 * q) < 1) return 'Full moon';
    if (Math.abs(d - 3 * q) < 1) return 'Third quarter';
    return d < q ? 'Waxing crescent' : d < 2 * q ? 'Waxing gibbous' : d < 3 * q ? 'Waning gibbous' : 'Waning crescent';
  }
  var MODEL = { lit: lit, phase: phase, P: P };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;
  function moonShape(g, cx, cy, R, day, dark, light) {
    var a = 2 * Math.PI * (day / P), f = Math.cos(a), waxing = Math.sin(a) >= 0;
    g.fillStyle = dark; g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.fill();
    g.fillStyle = light; g.beginPath();
    var s = waxing ? 1 : -1;
    g.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, s < 0);
    g.ellipse(cx, cy, Math.abs(f) * R, R, 0, Math.PI / 2, -Math.PI / 2, (f > 0) === (s > 0));
    g.fill();
  }

  root.LLLab.register('moon-phases', {
    title: 'Phases of the Moon',
    mode: 'timed', maxTime: 29.5, autoRecordEvery: 2,
    controls: [],
    init: function () { return { t: 0 }; },
    step: function (s, dt) { return { t: s.t + dt }; },
    readings: function (s) { return { day: Math.round(s.t * 2) / 2, phase: phase(s.t), lit: Math.round(lit(s.t) * 100) }; },
    readoutText: function (r) { return 'Day ' + r.day.toFixed(1) + '  ·  ' + r.phase + '  ·  ' + r.lit + '% of the disc lit'; },
    columns: [{ key: 'day', label: 'Day', dp: 1 }, { key: 'phase', label: 'Phase' }, { key: 'lit', label: 'Disc lit (%)', dp: 0 }],
    graph: { x: 'day', y: 'lit', xLabel: 'Day of the lunar cycle', yLabel: 'Disc lit, seen from Earth (%)', xMax: function () { return 30; }, yMax: function () { return 100; },
      series: function () { return 'Moon'; } },
    notes: 'Model: one lunar cycle takes 29.5 days; one second here is one day at speed ×1. The Moon is always half lit by the Sun; the phase is how much of that lit half faces Earth. Shapes are as seen from the Northern Hemisphere (south of the equator they appear flipped).',

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var cx = 330, cy = 200, R = 140, a = 2 * Math.PI * s.t / P, clk = (ctx && ctx.clock) || 0;
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); return e; }
      grad('radialGradient', 'mp-space', [[0, '#1b2a4d'], [0.6, '#0f1729'], [1, '#070b16']], { cx: 0.5, cy: 0.5, r: 0.75 });
      grad('radialGradient', 'mp-sunglow', [[0, '#fff6c8', 0.9], [0.35, '#ffd84d', 0.55], [1, '#ff9d2e', 0]]);
      grad('radialGradient', 'mp-sun', [[0, '#ffffff'], [0.5, '#fff3b0'], [1, '#ffcf3d']]);
      grad('radialGradient', 'mp-earth', [[0, '#7cc0ff'], [0.6, '#2f6fd6'], [1, '#173f8a']], { cx: 0.3, cy: 0.5, r: 0.8 });
      grad('radialGradient', 'mp-atmo', [[0.8, '#7cc0ff', 0], [0.92, '#7cc0ff', 0.55], [1, '#7cc0ff', 0]]);
      grad('radialGradient', 'mp-moon', [[0, '#f4f3ee'], [1, '#a9adb5']], { cx: 0.3, cy: 0.5, r: 0.8 });
      grad('linearGradient', 'mp-band', [[0, '#9fb4ff', 0], [0.5, '#9fb4ff', 0.08], [1, '#9fb4ff', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      var cp = S('clipPath', { id: 'mp-earthclip' }, D); S('circle', { cx: cx, cy: cy, r: 26 }, cp);

      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#mp-space)' }, g);
      S('path', { d: 'M0 330L640 40L640 120L0 400z', fill: 'url(#mp-band)' }, g);
      var st = LLLab.rng(21);
      for (var k = 0; k < 80; k++) {
        var sx = st() * 640, sy = st() * 380, sr = st() * 1.4 + 0.3, so = 0.3 + st() * 0.6, tw = st() * 6;
        S('circle', { cx: sx, cy: sy, r: sr, fill: k % 9 ? '#fff' : '#ffe2b0', 'fill-opacity': clk ? so * (0.6 + 0.4 * Math.sin(clk * 1.7 + tw)) : so }, g);
      }
      // the Sun, off to the left, with a gently pulsing corona
      var pul = 1 + 0.04 * Math.sin(clk * 1.3);
      S('circle', { cx: -40, cy: 200, r: 150 * pul, fill: 'url(#mp-sunglow)' }, g);
      S('circle', { cx: -40, cy: 200, r: 78, fill: 'url(#mp-sun)', filter: 'url(#ll-glow)' }, g);
      for (var i = 0; i < 6; i++) {
        var yy = 80 + i * 50, off = clk ? ((clk * 18 + i * 7) % 20) : 0;
        S('line', { x1: 6, x2: 150, y1: yy, y2: yy, stroke: '#ffd84d', 'stroke-width': 1, 'stroke-opacity': 0.18 }, g);
        S('line', { x1: 6, x2: 56, y1: yy, y2: yy, stroke: '#ffd84d', 'stroke-width': 2, 'stroke-dasharray': '12 8', 'stroke-dashoffset': -off }, g);
        S('path', { d: 'M54 ' + (yy - 5) + 'l10 5l-10 5z', fill: '#ffd84d' }, g);
      }
      S('text', { x: 10, y: 60, style: 'fill:#ffd84d;font-size:13px;font-weight:700' }, g).textContent = 'sunlight →';
      // orbit with direction arrows and the four main phases
      S('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: '#3c4d70', 'stroke-width': 1.5, 'stroke-dasharray': '4 6' }, g);
      [0.75, 1.75].forEach(function (q) {
        var aa = q * Math.PI / 2 + 0.25, ax = cx - R * Math.cos(aa), ay = cy + R * Math.sin(aa), tx = Math.sin(aa), ty = Math.cos(aa);
        S('path', { d: 'M' + (ax + tx * 8) + ' ' + (ay + ty * 8) + 'L' + (ax - ty * 5) + ' ' + (ay + tx * 5) + 'L' + (ax + ty * 5) + ' ' + (ay - tx * 5) + 'z', fill: '#6b82b3' }, g);
      });
      var lab = 'font-size:11px;font-weight:700;fill:#9fb0d0';
      S('text', { x: cx - R - 12, y: cy + 4, 'text-anchor': 'end', style: lab }, g).textContent = 'New';
      S('text', { x: cx, y: cy + R + 20, 'text-anchor': 'middle', style: lab }, g).textContent = 'First quarter';
      S('text', { x: cx + R + 12, y: cy + 4, style: lab }, g).textContent = 'Full';
      S('text', { x: cx, y: cy - R - 10, 'text-anchor': 'middle', style: lab }, g).textContent = 'Third quarter';
      // Earth: oceans and drifting continents, night side away from the Sun
      S('circle', { cx: cx, cy: cy, r: 34, fill: 'url(#mp-atmo)' }, g);
      S('circle', { cx: cx, cy: cy, r: 26, fill: 'url(#mp-earth)' }, g);
      // seen from above the North Pole, Earth spins anticlockwise
      var cg = S('g', { 'clip-path': 'url(#mp-earthclip)' }, g), rg = S('g', { transform: 'rotate(' + (-clk * 12) + ' ' + cx + ' ' + cy + ')' }, cg);
      var er = LLLab.rng(12);
      [[20, 16, 9], [110, 19, 6], [175, 13, 8], [250, 18, 7], [320, 20, 5]].forEach(function (c) {
        var ca = c[0] * Math.PI / 180, x = cx + Math.cos(ca) * c[1], y = cy + Math.sin(ca) * c[1], d = '';
        for (var v = 0; v < 8; v++) { var va = v / 8 * 6.283, vr = c[2] * (0.55 + er() * 0.6); d += (v ? 'L' : 'M') + (x + Math.cos(va) * vr * 1.2) + ' ' + (y + Math.sin(va) * vr * 0.8); }
        S('path', { d: d + 'z', fill: er() < 0.5 ? '#4caf50' : '#6fbf4e', 'stroke-linejoin': 'round', stroke: '#3f9a45', 'stroke-width': 1.5, transform: 'rotate(' + c[0] + ' ' + x + ' ' + y + ')' }, rg);
      });
      S('circle', { cx: cx, cy: cy, r: 5.5, fill: '#f1f5f9', 'fill-opacity': 0.95 }, rg);
      S('path', { d: 'M' + cx + ' ' + (cy - 26) + 'a26 26 0 0 1 0 52z', fill: '#081020', opacity: 0.6 }, g);
      // Moon goes anticlockwise; new moon between Earth and Sun (left)
      var mx = cx - R * Math.cos(a), my = cy + R * Math.sin(a);
      S('line', { x1: cx, y1: cy, x2: mx, y2: my, stroke: '#4b5a7a', 'stroke-dasharray': '3 4' }, g);
      S('circle', { cx: mx, cy: my, r: 22, fill: '#c9ccd1', 'fill-opacity': 0.12 }, g);
      S('circle', { cx: mx, cy: my, r: 16, fill: 'url(#mp-moon)' }, g);
      [[-7, -5, 3], [-2, 6, 2.4], [-9, 4, 1.6], [3, -8, 1.8]].forEach(function (c) { S('circle', { cx: mx + c[0], cy: my + c[1], r: c[2], fill: '#9298a3', 'fill-opacity': 0.6 }, g); });
      S('path', { d: 'M' + mx + ' ' + (my - 16) + 'a16 16 0 0 1 0 32z', fill: '#1e2433', 'fill-opacity': 0.92 }, g);
      var ph = phase(s.t), pw = ph.length * 7 + 26;
      S('rect', { x: 620 - pw, y: 14, width: pw, height: 24, rx: 12, fill: '#1e293b', stroke: '#475569' }, g);
      S('text', { x: 620 - pw / 2, y: 30, 'text-anchor': 'middle', style: 'fill:#e2e8f0;font-size:12px;font-weight:800' }, g).textContent = ph;
      S('text', { x: cx, y: 388, style: 'fill:#94a3b8;font-size:12px', 'text-anchor': 'middle' }, g).textContent = 'View from above the North Pole (not to scale)';
    },

    particles: {
      title: 'Seen from Earth',
      legend: [{ color: '#e8e6df', label: 'Lit part' }, { color: '#2a3142', label: 'Dark part' }],
      init: function () { return { t: 0 }; },
      frame: function (P2, s, p, dt, w, h, g) {
        var cx = w / 2, cy = h / 2 - 10, R = 100, day = s.t, TAU = 6.283;
        P2.t += dt;
        var bg = g.createRadialGradient(cx, cy, 20, cx, cy, 260); bg.addColorStop(0, '#16213b'); bg.addColorStop(1, '#070b16');
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        var st = LLLab.rng(5);
        for (var k = 0; k < 60; k++) { var x = st() * w, y = st() * h, o = 0.3 + 0.5 * st(), tw = st() * 6; g.fillStyle = 'rgba(255,255,255,' + (o * (0.65 + 0.35 * Math.sin(P2.t * 1.8 + tw))) + ')'; g.fillRect(x, y, 1.4, 1.4); }
        var L = lit(day);
        var gl = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.6); gl.addColorStop(0, 'rgba(232,230,223,' + (0.35 * L) + ')'); gl.addColorStop(1, 'rgba(232,230,223,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.6, 0, TAU); g.fill();
        var MARIA = [[-30, -30, 26, 18], [10, -40, 18, 12], [24, -6, 22, 16], [-14, 18, 16, 12], [-44, 10, 12, 18], [30, 34, 14, 10]];
        var CR = [[20, 60, 8], [-50, -50, 6], [56, -20, 5], [-20, 55, 4], [44, 50, 6], [-62, 30, 4]];
        // dark side with faint earthshine detail
        g.fillStyle = '#2a3142'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
        g.fillStyle = 'rgba(15,20,32,.45)'; MARIA.forEach(function (m) { g.beginPath(); g.ellipse(cx + m[0], cy + m[1], m[2], m[3], 0.3, 0, TAU); g.fill(); });
        // lit part (same shape as before), then surface detail clipped to it
        var a = 2 * Math.PI * (day / P), f = Math.cos(a), waxing = Math.sin(a) >= 0, sg = waxing ? 1 : -1;
        g.save(); g.beginPath();
        g.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, sg < 0);
        g.ellipse(cx, cy, Math.abs(f) * R, R, 0, Math.PI / 2, -Math.PI / 2, (f > 0) === (sg > 0));
        g.clip();
        var lg = g.createRadialGradient(cx - 25, cy - 25, 10, cx, cy, R); lg.addColorStop(0, '#f7f5ef'); lg.addColorStop(0.75, '#e8e6df'); lg.addColorStop(1, '#bdbab0');
        g.fillStyle = lg; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        g.fillStyle = 'rgba(150,148,140,.5)'; MARIA.forEach(function (m) { g.beginPath(); g.ellipse(cx + m[0], cy + m[1], m[2], m[3], 0.3, 0, TAU); g.fill(); });
        CR.forEach(function (c) { g.strokeStyle = 'rgba(120,118,110,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx + c[0], cy + c[1], c[2], 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(cx + c[0] - 1, cy + c[1] - 1, c[2] * 0.5, 0, TAU); g.fill(); });
        g.restore();
        g.strokeStyle = 'rgba(200,210,230,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
        g.fillStyle = '#e2e8f0'; g.font = '700 14px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(L * 100) + '% lit  ·  ' + phase(day), w / 2, h - 18); g.textAlign = 'left';
        return 'Half of the Moon is always lit by the Sun. As the Moon orbits, we see different amounts of the lit half: none at new moon, all of it at full moon.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
