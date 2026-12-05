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

    bench: function (g, s, p) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var Ar = LLLab.art, fx = 30, fy = 40, sc = 15, r = window.LLLab.rng(21);
      Ar.bench(g);
      // field: 30 m x 20 m at 15 px per m
      S('rect', { x: fx, y: fy, width: W * sc, height: H * sc, rx: 8, fill: '#6fbf5a', filter: 'url(#ll-shadow)' }, g);
      S('rect', { x: fx + 15 * sc, y: fy, width: 15 * sc, height: 18 * sc, fill: '#3f7d38', 'fill-opacity': 0.55 }, g);
      S('rect', { x: fx, y: fy + 18 * sc, width: W * sc, height: 2 * sc, fill: '#c7b07a' }, g);
      // daisies (drawn 1 per 4 m2 of real density, for speed)
      for (var i = 0; i < 520; i++) {
        var x = r() * W, y = r() * H; if (r() > density(x, H - y) / 24) continue;
        var px = fx + x * sc, py = fy + y * sc;
        S('circle', { cx: px, cy: py, r: 2.2, fill: '#fff' }, g); S('circle', { cx: px, cy: py, r: 0.9, fill: '#facc15' }, g);
      }
      // quadrats (last 15)
      s.q.slice(-15).forEach(function (q, k, arr) {
        var px = fx + q.x * sc, py = fy + (H - q.y - 0.5) * sc, last = k === arr.length - 1;
        S('rect', { x: px, y: py, width: 0.5 * sc * 1.6, height: 0.5 * sc * 1.6, fill: 'none', stroke: last ? '#facc15' : '#fff', 'stroke-width': last ? 2.6 : 1.4 }, g);
        if (last) Ar.pill(g, px + 10, py - 12, q.c + ' daisies', '#A16207');
      });
      S('text', { x: fx + 7.5 * sc, y: fy + 14, 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800' }, g).textContent = 'SUNNY';
      S('text', { x: fx + 22.5 * sc, y: fy + 14, 'text-anchor': 'middle', style: 'fill:#fff;font-size:11px;font-weight:800' }, g).textContent = 'SHADED BY TREES';
      S('text', { x: fx + 15 * sc, y: fy + 19.4 * sc, 'text-anchor': 'middle', style: 'fill:#5b4a24;font-size:10px;font-weight:800' }, g).textContent = 'FOOTPATH';
      S('text', { x: fx + W * sc / 2, y: fy + H * sc + 16, 'text-anchor': 'middle', class: 'label', style: 'font-size:11px;font-weight:700' }, g).textContent = '30 m';
      S('text', { x: fx + W * sc + 14, y: fy + H * sc / 2, class: 'label', style: 'font-size:11px;font-weight:700' }, g).textContent = '20 m';
      var n = s.q.length, mean = n ? s.q.reduce(function (a, b) { return a + b.c; }, 0) / n : 0;
      Ar.meter(g, { x: 520, y: 70, w: 110, h: 70, text: String(n), label: 'quadrats', size: 20 });
      Ar.meter(g, { x: 520, y: 150, w: 110, h: 70, text: mean.toFixed(1), label: 'mean count', size: 20 });
      Ar.meter(g, { x: 520, y: 230, w: 110, h: 70, text: n ? String(Math.round(estimate(mean) / 10) * 10) : '–', label: 'estimate', size: 17, col: '#14532d' });
    },

    particles: {
      title: 'Inside one quadrat (0.5 m × 0.5 m)',
      legend: [{ color: '#facc15', label: 'Daisy (count it if more than half is inside)' }],
      init: function () { return {}; },
      frame: function (P, s, p, dt, w, h, g) {
        var n = s.q.length, c = n ? s.q[n - 1].c : 0, r = window.LLLab.rng(100 + n), side = Math.min(w, h) - 60, x0 = (w - side) / 2, y0 = 30;
        g.fillStyle = '#6fbf5a'; g.fillRect(x0, y0, side, side);
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(x0, y0, side, side);
        g.lineWidth = 1; for (var i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x0 + side * i / 5, y0); g.lineTo(x0 + side * i / 5, y0 + side); g.moveTo(x0, y0 + side * i / 5); g.lineTo(x0 + side, y0 + side * i / 5); g.stroke(); }
        for (var k = 0; k < c; k++) { var x = x0 + 8 + r() * (side - 16), y = y0 + 8 + r() * (side - 16); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6, 0, 6.283); g.fill(); g.fillStyle = '#facc15'; g.beginPath(); g.arc(x, y, 2.5, 0, 6.283); g.fill(); }
        return n ? 'This quadrat has ' + c + ' daisies. Count each one once, using the grid to keep track.' : 'Place a quadrat to see inside it.';
      }
    }
  });
})(typeof window !== 'undefined' ? window : this);
