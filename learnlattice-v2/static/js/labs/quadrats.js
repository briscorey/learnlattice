/* Lab: Estimating a population with quadrats.
 * A school field 30 m x 20 m (600 m2). Daisies per m2: sunny half (x < 15 m) 24, shady half 6,
 * trampled path along the bottom edge (y < 2 m) 2. True population = 15x18x24 + 15x18x6 + 30x2x2 = 8220.
 * A 0.5 m x 0.5 m quadrat (0.25 m2) is placed at random coordinates, or "by eye" (people tend to pick
 * the flowery sunny side: x < 15, y > 2). The count in a quadrat is Poisson with mean density x 0.25.
 * Estimate = mean count per quadrat / 0.25 x 600.
 */
(function (root) {
  'use strict';
  var W = 30, H = 20, A = 0.25, AREA = W * H, TRUE = 8220;
  function density(x, y) { return y < 2 ? 2 : x < 15 ? 24 : 6; }
  function poisson(mu, r) { var L = Math.exp(-mu), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
  function estimate(mean) { return mean / A * AREA; }
  var MODEL = { density: density, estimate: estimate, TRUE: TRUE, poisson: poisson, A: A, AREA: AREA };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; return; }
  if (!root.LLLab) return;
  var S = root.LLLab.svg;

  root.LLLab.register('quadrats', {
    title: 'Estimating a population with quadrats',
    mode: 'steps',
    controls: [{ id: 'how', label: 'Placing the quadrats', type: 'select', value: 'random', options: [{ v: 'random', label: 'Random coordinates (fair)' }, { v: 'eye', label: 'Chosen by eye (where it looks interesting)' }] }],
    actions: [{ id: 'one', label: 'Place 1 quadrat' }, { id: 'five', label: 'Place 5 quadrats' }],
    canAct: function (s) { return s.q.length < 60; },
    init: function (p, r) { return { q: [], r: r }; },
    act: function (s, id, p) {
      var q = s.q.slice(), n = id === 'five' ? 5 : 1;
      for (var i = 0; i < n; i++) {
        var x = p.how === 'eye' ? 1 + s.r() * 13 : s.r() * (W - 0.5), y = p.how === 'eye' ? 4 + s.r() * 15 : s.r() * (H - 0.5);
        q.push({ x: x, y: y, c: poisson(density(x, y) * A, s.r) });
      }
      return { q: q, r: s.r };
    },
    readings: function (s, p) {
      var n = s.q.length, tot = s.q.reduce(function (a, b) { return a + b.c; }, 0), mean = n ? tot / n : 0;
      return { how: p.how === 'eye' ? 'by eye' : 'random', n: n, last: n ? s.q[n - 1].c : 0, mean: Math.round(mean * 100) / 100, est: n ? Math.round(estimate(mean) / 10) * 10 : 0 };
    },
    readoutText: function (r) { return r.n ? r.n + ' quadrats  ·  last count ' + r.last + '  ·  mean ' + r.mean.toFixed(2) + ' per quadrat  ·  estimate ≈ ' + r.est + ' daisies' : 'Place quadrats and count the daisies inside each one.'; },
    columns: [{ key: 'how', label: 'Method' }, { key: 'n', label: 'Quadrats', dp: 0 }, { key: 'last', label: 'Daisies in last quadrat', dp: 0 }, { key: 'mean', label: 'Mean per quadrat', dp: 2 }, { key: 'est', label: 'Estimated population', dp: 0 }],
    tiles: ['n', 'mean', 'est'],
    graph: { x: 'n', y: 'est', xLabel: 'Number of quadrats', yLabel: 'Estimated number of daisies', groupBySeries: true, xMax: function () { return 60; }, yMax: function () { return 20000; },
      series: function (p) { return p.how === 'eye' ? 'chosen by eye' : 'random'; } },
    notes: 'Estimate = mean daisies per quadrat ÷ 0.25 m² × 600 m². With only a few quadrats the estimate jumps around; with more it settles. Random coordinates sample the sunny side, the shady side and the path fairly. Choosing by eye picks the flowery patches and overestimates the population.',

    ambient: true,

    bench: function (g, s, p, ctx) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var Ar = LLLab.art, fx = 30, fy = 40, sc = 15, clk = (ctx && ctx.clock) || 0, dark = document.documentElement.classList.contains('dark');
      var D = S('defs', null, g);
      function grad(type, id, stops, at) { var e = S(type, Object.assign({ id: id }, at || {}), D); stops.forEach(function (q) { S('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, e); }); return e; }
      function pat(id, wd, ht, n, seed, petal) {
        var pt = S('pattern', { id: id, width: wd, height: ht, patternUnits: 'userSpaceOnUse' }, D), rr = LLLab.rng(seed);
        for (var i = 0; i < n; i++) { var x = 3 + rr() * (wd - 6), y = 3 + rr() * (ht - 6); S('circle', { cx: x, cy: y, r: petal * 0.55, fill: '#facc15', stroke: '#fff', 'stroke-width': petal * 0.9 }, pt); }
        return pt;
      }
      grad('linearGradient', 'qd-grass', [[0, '#79c95f'], [1, '#5bb04a']], { x1: 0, y1: 0, x2: 1, y2: 1 });
      grad('linearGradient', 'qd-path', [[0, '#d8c08a'], [1, '#b99d62']], { x1: 0, y1: 0, x2: 0, y2: 1 });
      grad('radialGradient', 'qd-tree', [[0, '#5fae4f'], [0.7, '#2f6e2c'], [1, '#22521f']], { cx: 0.4, cy: 0.35, r: 0.7 });
      grad('radialGradient', 'qd-cloud', [[0, '#0b2a10', 0.22], [1, '#0b2a10', 0]]);
      var gt = S('pattern', { id: 'qd-blades', width: 14, height: 14, patternUnits: 'userSpaceOnUse' }, D);
      S('path', { d: 'M2 12l1 -5M7 13l-1 -6M11 9l1 -5M4 5l1 -4', stroke: '#3f8f3a', 'stroke-width': 1, 'stroke-opacity': 0.35 }, gt);
      S('path', { d: 'M9 13l1 -4M1 7l1 -3', stroke: '#b6f09a', 'stroke-width': 1, 'stroke-opacity': 0.35 }, gt);
      var pb = S('pattern', { id: 'qd-gravel', width: 18, height: 12, patternUnits: 'userSpaceOnUse' }, D);
      S('circle', { cx: 4, cy: 4, r: 1.3, fill: '#8f7748', 'fill-opacity': 0.6 }, pb); S('circle', { cx: 13, cy: 9, r: 1.6, fill: '#efe2bf', 'fill-opacity': 0.8 }, pb); S('circle', { cx: 10, cy: 2, r: 0.9, fill: '#8f7748', 'fill-opacity': 0.5 }, pb);
      // daisies: two overlapping tile sizes per zone, densities 24 : 6 : 2 per m²
      pat('qd-sun', 121, 109, 72, 3, 2.2);
      pat('qd-sh', 121, 109, 18, 7, 2.2);
      pat('qd-pathA', 61, 30, 1, 11, 2.2);

      // meadow around the field and a hedge
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: dark ? '#173120' : '#9ccf86' }, g);
      S('rect', { x: 0, y: 0, width: 640, height: 400, fill: 'url(#qd-blades)', 'fill-opacity': dark ? 0.35 : 1 }, g);
      var hr = LLLab.rng(4);
      for (var hx = 0; hx < 640; hx += 22) S('circle', { cx: hx, cy: 6 + hr() * 8, r: 16 + hr() * 6, fill: dark ? '#1f4a2a' : '#4f9a45' }, g);
      // the field itself
      var W2 = W * sc, H2 = H * sc;
      S('rect', { x: fx - 6, y: fy - 6, width: W2 + 12, height: H2 + 12, rx: 10, fill: '#000', 'fill-opacity': 0.18 }, g);
      S('rect', { x: fx, y: fy, width: W2, height: H2, rx: 8, fill: 'url(#qd-grass)' }, g);
      S('rect', { x: fx, y: fy, width: W2, height: H2, rx: 8, fill: 'url(#qd-blades)' }, g);
      S('rect', { x: fx, y: fy, width: 15 * sc, height: 18 * sc, fill: 'url(#qd-sun)' }, g);
      S('rect', { x: fx + 15 * sc, y: fy, width: 15 * sc, height: 18 * sc, fill: '#1f4d1c', 'fill-opacity': 0.42 }, g);
      S('rect', { x: fx + 15 * sc, y: fy, width: 15 * sc, height: 18 * sc, fill: 'url(#qd-sh)' }, g);
      S('rect', { x: fx, y: fy + 18 * sc, width: W2, height: 2 * sc, fill: 'url(#qd-path)' }, g);
      S('rect', { x: fx, y: fy + 18 * sc, width: W2, height: 2 * sc, fill: 'url(#qd-gravel)' }, g);
      S('rect', { x: fx, y: fy + 18 * sc, width: W2, height: 2 * sc, fill: 'url(#qd-pathA)' }, g);
      // trees shading the right half, seen from above
      [[300, 22, 36], [352, 12, 40], [410, 26, 34], [462, 14, 38], [478, 70, 28]].forEach(function (t, i) {
        var sw = Math.sin(clk * 0.9 + i * 1.7) * 1.6;
        S('circle', { cx: t[0] + 8, cy: t[1] + 10, r: t[2], fill: '#000', 'fill-opacity': 0.18 }, g);
        S('circle', { cx: t[0] + sw, cy: t[1], r: t[2], fill: 'url(#qd-tree)' }, g);
        S('circle', { cx: t[0] - t[2] * 0.3 + sw * 1.4, cy: t[1] - t[2] * 0.3, r: t[2] * 0.35, fill: '#7cc46a', 'fill-opacity': 0.5 }, g);
      });
      // a drifting cloud shadow
      if (clk) { var cxs = ((clk * 9) % 760) - 120; S('ellipse', { cx: cxs, cy: 210, rx: 110, ry: 60, fill: 'url(#qd-cloud)' }, g); }
      // sun badge
      S('circle', { cx: fx + 14, cy: fy + 12, r: 6, fill: '#fde047' }, g);
      for (var ra = 0; ra < 8; ra++) { var an = ra / 8 * 6.283 + clk * 0.5; S('line', { x1: fx + 14 + Math.cos(an) * 8, y1: fy + 12 + Math.sin(an) * 8, x2: fx + 14 + Math.cos(an) * 11, y2: fy + 12 + Math.sin(an) * 11, stroke: '#fde047', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); }
      // quadrats (last 15)
      s.q.slice(-15).forEach(function (q, k, arr) {
        var px = fx + q.x * sc, py = fy + (H - q.y - 0.5) * sc, last = k === arr.length - 1, sz = 0.5 * sc * 1.6;
        S('rect', { x: px + 1.5, y: py + 1.5, width: sz, height: sz, fill: 'none', stroke: '#000', 'stroke-opacity': 0.3, 'stroke-width': 2 }, g);
        S('rect', { x: px, y: py, width: sz, height: sz, fill: last ? 'rgba(250,204,21,.18)' : 'none', stroke: last ? '#facc15' : '#fff', 'stroke-width': last ? 2.6 : 1.6 }, g);
        if (last) {
          var pr = 1 + 0.5 * Math.abs(Math.sin(clk * 3));
          S('rect', { x: px - 3 * pr, y: py - 3 * pr, width: sz + 6 * pr, height: sz + 6 * pr, rx: 3, fill: 'none', stroke: '#facc15', 'stroke-opacity': 0.5, 'stroke-width': 1.2 }, g);
          Ar.pill(g, px + 10, py - 12, q.c + ' daisies', '#A16207');
        }
      });
      function lbl(x, y, t, fill) { S('text', { x: x, y: y, 'text-anchor': 'middle', style: 'fill:' + fill + ';font-size:11px;font-weight:800;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:2.5px' }, g).textContent = t; }
      lbl(fx + 7.5 * sc, fy + 16, 'SUNNY', '#fff');
      lbl(fx + 22.5 * sc, fy + 16 + 74, 'SHADED BY TREES', '#fff');
      S('text', { x: fx + 15 * sc, y: fy + 19.4 * sc, 'text-anchor': 'middle', style: 'fill:#5b4a24;font-size:10px;font-weight:800' }, g).textContent = 'FOOTPATH';
      // tape measures along two edges
      var ty = fy + H2 + 6;
      S('rect', { x: fx, y: ty, width: W2, height: 8, rx: 2, fill: '#facc15', stroke: '#a16207', 'stroke-width': 0.8 }, g);
      for (var m = 0; m <= 30; m += 5) S('line', { x1: fx + m * sc, x2: fx + m * sc, y1: ty, y2: ty + (m % 10 ? 4 : 8), stroke: '#713f12', 'stroke-width': 1.2 }, g);
      var tx = fx + W2 + 6;
      S('rect', { x: tx, y: fy, width: 8, height: H2, rx: 2, fill: '#facc15', stroke: '#a16207', 'stroke-width': 0.8 }, g);
      for (var m2 = 0; m2 <= 20; m2 += 5) S('line', { x1: tx, x2: tx + (m2 % 10 ? 4 : 8), y1: fy + m2 * sc, y2: fy + m2 * sc, stroke: '#713f12', 'stroke-width': 1.2 }, g);
      S('rect', { x: fx + W2 / 2 - 22, y: ty + 9, width: 44, height: 16, rx: 8, fill: dark ? '#0f1f14' : '#ffffff', 'fill-opacity': 0.85 }, g);
      S('text', { x: fx + W2 / 2, y: ty + 21, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:800;fill:' + (dark ? '#e2e8f0' : '#1f2937') }, g).textContent = '30 m';
      S('rect', { x: tx - 15, y: fy + H2 / 2 - 9, width: 38, height: 18, rx: 9, fill: dark ? '#0f1f14' : '#ffffff', 'fill-opacity': 0.85 }, g);
      S('text', { x: tx + 4, y: fy + H2 / 2 + 4, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:800;fill:' + (dark ? '#e2e8f0' : '#1f2937') }, g).textContent = '20 m';
      var n = s.q.length, mean = n ? s.q.reduce(function (a, b) { return a + b.c; }, 0) / n : 0;
      Ar.meter(g, { x: 520, y: 70, w: 110, h: 70, text: String(n), label: 'quadrats', size: 20 });
      Ar.meter(g, { x: 520, y: 150, w: 110, h: 70, text: mean.toFixed(1), label: 'mean count', size: 20 });
      Ar.meter(g, { x: 520, y: 230, w: 110, h: 70, text: n ? String(Math.round(estimate(mean) / 10) * 10) : '–', label: 'estimate', size: 17, col: '#14532d' });
    },

    particles: {
      title: 'Inside one quadrat (0.5 m × 0.5 m)',
      legend: [{ color: '#facc15', label: 'Daisy (count it if more than half is inside)' }],
      init: function () { return { n: -1, k: 0 }; },
      frame: function (P, s, p, dt, w, h, g) {
        var n = s.q.length, c = n ? s.q[n - 1].c : 0, r = window.LLLab.rng(100 + n), side = Math.min(w, h) - 60, x0 = (w - side) / 2, y0 = 30, TAU = 6.283;
        if (P.n !== n) { P.n = n; P.k = 0; }
        P.k += dt;
        // lawn with blades of grass
        var gg = g.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#7cc95f'); gg.addColorStop(1, '#4e9e40');
        g.fillStyle = gg; g.fillRect(0, 0, w, h);
        var br = LLLab.rng(77);
        g.lineCap = 'round';
        for (var b = 0; b < 170; b++) {
          var bx = br() * w, by = br() * h, ln = 5 + br() * 9, lean = (br() - 0.5) * 6;
          g.strokeStyle = br() < 0.5 ? 'rgba(40,110,40,.45)' : 'rgba(190,240,150,.45)'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + lean * 0.3, by - ln * 0.6, bx + lean, by - ln); g.stroke();
        }
        for (var cl = 0; cl < 5; cl++) {
          var cx2 = br() * w, cy2 = br() * h; g.fillStyle = 'rgba(46,125,50,.8)';
          for (var lf = 0; lf < 3; lf++) { var a = lf / 3 * TAU; g.beginPath(); g.arc(cx2 + Math.cos(a) * 4, cy2 + Math.sin(a) * 4, 4, 0, TAU); g.fill(); }
        }
        function daisy(x, y, rad, rot, alpha) {
          g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot);
          g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.arc(1.5, 2, rad + 1, 0, TAU); g.fill();
          g.fillStyle = '#ffffff';
          for (var k = 0; k < 12; k++) { g.save(); g.rotate(k / 12 * TAU); g.beginPath(); g.ellipse(rad * 0.55, 0, rad * 0.5, rad * 0.17, 0, 0, TAU); g.fill(); g.restore(); }
          var cg = g.createRadialGradient(-1, -1, 0.5, 0, 0, rad * 0.35); cg.addColorStop(0, '#fff3a0'); cg.addColorStop(1, '#eab308');
          g.fillStyle = cg; g.beginPath(); g.arc(0, 0, rad * 0.33, 0, TAU); g.fill();
          g.restore();
        }
        // a few daisies outside the frame (not counted)
        var orr = LLLab.rng(300 + n);
        for (var o = 0; o < 7; o++) { var ox = orr() * w, oy = orr() * h; if (ox > x0 - 10 && ox < x0 + side + 10 && oy > y0 - 10 && oy < y0 + side + 10) continue; daisy(ox, oy, 8, orr() * 6, 0.85); }
        // frame shadow and inside
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0 + 4, y0 + 6, side, side);
        // string grid
        g.strokeStyle = 'rgba(255,255,240,.85)'; g.lineWidth = 1.2;
        for (var i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x0 + side * i / 5, y0); g.lineTo(x0 + side * i / 5, y0 + side); g.moveTo(x0, y0 + side * i / 5); g.lineTo(x0 + side, y0 + side * i / 5); g.stroke(); }
        // daisies inside (same positions as before), counted one by one
        var pos = [];
        for (var k2 = 0; k2 < c; k2++) { var x = x0 + 8 + r() * (side - 16), y = y0 + 8 + r() * (side - 16); pos.push([x, y]); daisy(x, y, 9, k2 * 1.3, 1); }
        // PVC frame
        g.lineWidth = 9; g.strokeStyle = '#f8fafc'; g.strokeRect(x0, y0, side, side);
        g.lineWidth = 2; g.strokeStyle = 'rgba(100,116,139,.6)'; g.strokeRect(x0 + 4.5, y0 + 4.5, side - 9, side - 9);
        g.fillStyle = '#e2e8f0'; [[x0, y0], [x0 + side, y0], [x0, y0 + side], [x0 + side, y0 + side]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 7, 0, TAU); g.fill(); });
        var shown = Math.min(c, Math.floor(P.k / 0.22));
        g.font = '800 9.5px system-ui, sans-serif'; g.textAlign = 'center';
        for (var j = 0; j < shown; j++) {
          var bx2 = pos[j][0] + 8, by2 = pos[j][1] - 8;
          g.fillStyle = '#A16207'; g.beginPath(); g.arc(bx2, by2, 7, 0, TAU); g.fill();
          g.fillStyle = '#fff'; g.fillText(String(j + 1), bx2, by2 + 3.4);
        }
        if (n) {
          g.fillStyle = 'rgba(15,23,42,.72)'; g.beginPath(); g.arc(w - 30, 24, 18, 0, TAU); g.fill();
          g.fillStyle = '#facc15'; g.font = '800 15px system-ui, sans-serif'; g.fillText(String(shown), w - 30, 29);
        }
        g.textAlign = 'left';
        return n ? 'This quadrat has ' + c + ' daisies. Count each one once, using the grid to keep track.' : 'Place a quadrat to see inside it.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
