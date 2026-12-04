/* The number that won't end: the square on a unit diagonal has area 2; zoom in on root 2 digit by digit; try fractions; count the 2s. */
(function () {
  LL.mods.root2 = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), pIn = el.querySelector('[data-p]'), qIn = el.querySelector('[data-q]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var R2 = Math.SQRT2, st = { big: 0, lvl: 0, zt: 0, view: 'zoom', p: 7, q: 5 }, cancel = function () {};
    function fmt(x, d) { return x.toFixed(d); }
    function geom() {
      var s = 70, ox = 95, oy = 150; /* unit square corners */
      var A = [ox, oy], B = [ox + s, oy], Cc = [ox + s, oy + s], D = [ox, oy + s];
      if (st.big > 0) { var t = st.big; /* square on the diagonal A-C: corners A, C, and two outside */
        var pts = [[ox, oy], [ox + s, oy - s], [ox + 2 * s, oy], [ox + s, oy + s]];
        var cx = ox + s, cy = oy;
        LL.svg('polygon', { points: [[ox, oy], [ox + s, oy - s], [ox + 2 * s, oy], [ox + s, oy + s]].map(function (p) { return (cx + (p[0] - cx) * t) + ',' + (cy + (p[1] - cy) * t); }).join(' '), fill: Y, 'fill-opacity': .55, stroke: I, 'stroke-width': 2.4 }, svg);
        if (t > .95) { [[ox + s, oy, ox + s, oy - s], [ox + s, oy, ox + 2 * s, oy]].forEach(function (l) { LL.svg('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: I, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, svg); });
          LL.text(svg, ox + s, oy - s - 10, 'area 2: four half squares', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: I }); }
      }
      LL.svg('rect', { x: ox, y: oy, width: s, height: s, fill: C, 'fill-opacity': .3, stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
      LL.svg('line', { x1: ox, y1: oy, x2: ox + s, y2: oy + s, stroke: P, 'stroke-width': 3.5 }, svg);
      LL.text(svg, ox + s / 2, oy + s + 18, '1', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, ox - 12, oy + s / 2 + 5, '1', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, ox + s / 2 + 10, oy + s / 2 + 2, '√2', { 'font-size': 16, 'font-weight': 700, fill: P });
      LL.text(svg, 130, 286, '√2 = 1.41421356237…', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
    }
    function zoom() {
      var X0 = 300, X1 = 620, y = 80, lv = st.lvl, d = lv + 1, step = Math.pow(10, -d), lo = Math.floor(R2 * Math.pow(10, lv)) / Math.pow(10, lv), hi = lo + Math.pow(10, -lv);
      LL.text(svg, 460, 30, 'zoom level ' + (lv + 1) + ': between ' + fmt(lo, lv) + ' and ' + fmt(hi, lv), { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.svg('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: 'currentColor', 'stroke-width': 2.4 }, svg);
      for (var k = 0; k <= 10; k++) { var x = X0 + k * (X1 - X0) / 10; LL.svg('line', { x1: x, y1: y - (k % 5 ? 6 : 10), x2: x, y2: y + (k % 5 ? 6 : 10), stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
        if (k % 5 === 0 || lv < 1) LL.text(svg, x, y + 26, fmt(lo + k * step, d), { 'text-anchor': 'middle', 'font-size': lv > 1 ? 10 : 11, fill: 'currentColor' }); }
      var a = Math.floor(R2 * Math.pow(10, d)) / Math.pow(10, d), xa = X0 + (a - lo) / (hi - lo) * (X1 - X0), w = (X1 - X0) / 10;
      LL.svg('rect', { x: xa, y: y - 14, width: w, height: 28, fill: Y, 'fill-opacity': .6, stroke: P, 'stroke-width': 2 }, svg);
      var xr = X0 + (R2 - lo) / (hi - lo) * (X1 - X0); LL.svg('circle', { cx: xr, cy: y, r: 5, fill: P }, svg);
      [[a, G], [a + step, I]].forEach(function (v, j) { var sq = v[0] * v[0];
        LL.text(svg, 300, 150 + j * 30, fmt(v[0], d) + '² = ' + sq.toFixed(2 * d) + (sq < 2 ? '  too small' : '  too big'), { 'font-size': 15, 'font-weight': 700, fill: v[1] }); });
      LL.text(svg, 300, 230, 'so √2 starts ' + fmt(a, d) + '…  and the digits keep going', { 'font-size': 14, fill: 'currentColor' });
      LL.svg('path', { d: 'M' + xa + ' ' + (y + 14) + ' L' + X0 + ' ' + (y + 40) + ' M' + (xa + w) + ' ' + (y + 14) + ' L' + X1 + ' ' + (y + 40), stroke: P, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: .7 }, svg);
    }
    function frac() {
      var p = st.p, q = st.q, v = p / q, sq = v * v, err = sq - 2;
      LL.text(svg, 300, 40, 'try a fraction', { 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 300, 90, '(' + p + ' ÷ ' + q + ')² = ' + sq.toFixed(6), { 'font-size': 22, 'font-weight': 700, fill: Math.abs(err) < 1e-12 ? G : 'currentColor' });
      LL.text(svg, 300, 125, err > 0 ? 'too big by ' + err.toFixed(6) : 'too small by ' + (-err).toFixed(6), { 'font-size': 15, fill: err > 0 ? I : C, 'font-weight': 700 });
      var X0 = 300, X1 = 620, y = 190, lo = 1.9, hi = 2.1;
      LL.svg('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      [1.9, 2, 2.1].forEach(function (t) { var x = X0 + (t - lo) / (hi - lo) * (X1 - X0); LL.svg('line', { x1: x, y1: y - 8, x2: x, y2: y + 8, stroke: 'currentColor', 'stroke-width': 2 }, svg); LL.text(svg, x, y + 26, t.toFixed(1), { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' }); });
      var x2 = X0 + (2 - lo) / (hi - lo) * (X1 - X0); LL.svg('line', { x1: x2, y1: y - 30, x2: x2, y2: y + 8, stroke: G, 'stroke-width': 3 }, svg); LL.text(svg, x2, y - 36, 'target: 2', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: G });
      var xs = X0 + (Math.max(lo, Math.min(hi, sq)) - lo) / (hi - lo) * (X1 - X0); LL.svg('circle', { cx: xs, cy: y, r: 8, fill: P }, svg);
      LL.text(svg, 300, 260, 'close fractions: 7/5, 17/12, 41/29, 99/70, 239/169', { 'font-size': 13, fill: 'currentColor' });
    }
    function proof() {
      var lines = [['Suppose √2 = p ÷ q, so p² = 2 × q².', 'currentColor'], ['Count the factors of 2 in a square number:', 'currentColor'], ['6² = 36 = 2 × 2 × 3 × 3: two 2s.  12² = 144: four 2s.', C],
        ['Squaring doubles every count, so a square always has an EVEN number of 2s.', G], ['p² has an even number of 2s.', G], ['2 × q² has an even number plus one more: ODD.', P], ['Even can never equal odd, so no fraction works.', P]];
      lines.forEach(function (l, i) { LL.text(svg, 285, 40 + i * 34, l[0], { 'font-size': 14, 'font-weight': i > 2 ? 700 : 400, fill: l[1] }); });
    }
    function draw() { LL.clear(svg); geom(); if (st.view === 'zoom') zoom(); else if (st.view === 'frac') frac(); else if (st.view === 'proof') proof(); }
    function sync() { st.p = +pIn.value; st.q = +qIn.value; el.querySelector('[data-pv]').textContent = st.p; el.querySelector('[data-qv]').textContent = st.q; draw(); }
    pIn.addEventListener('input', sync); qIn.addEventListener('input', sync);
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['A square with sides of 1. How long is its diagonal? The square drawn on the diagonal is made of four half squares, so its area is 2. Its side is the number that squares to 2: √2.',
      'Predict: can √2 be written exactly as a fraction of two whole numbers?',
      'Zoom in: 1.4² = 1.96 is too small and 1.5² = 2.25 is too big, so √2 is between 1.4 and 1.5.',
      'Keep zooming. Each zoom traps one more digit: 1.41, 1.414, 1.4142… The digits never stop and never fall into a repeating pattern.',
      'Your turn: try to find a fraction that squares to exactly 2. Some get very close. None hit it.',
      'Why none ever will: count the 2s. This is the proof that broke the Pythagoreans\' belief that every number is a ratio of whole numbers.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); run.hidden = i !== 4;
        if (i === 5 && pred.choice && pred.choice !== 'skip') steps[5] = (pred.choice === 'no' ? 'You predicted it. ' : 'You predicted it could. ') + 'Here is why no fraction ever will: count the 2s. This is the proof that broke the Pythagoreans\' belief that every number is a ratio of whole numbers.';
        if (i === 0) { st.view = 'none'; st.big = 0; draw(); cancel = LL.tween(1600, function (t) { st.big = t; draw(); }); }
        if (i === 1) { st.view = 'none'; st.big = 1; draw(); }
        if (i === 2) { st.view = 'zoom'; st.big = 1; st.lvl = 0; draw(); }
        if (i === 3) { st.view = 'zoom'; var lv = 1; st.lvl = 1; draw(); var timer = setInterval(function () { if (player.i !== 3 || lv >= 3) return clearInterval(timer); lv++; st.lvl = lv; draw(); }, LL.reducedMotion ? 10 : 1500); cancel = function () { clearInterval(timer); }; }
        if (i === 4) { st.view = 'frac'; sync(); }
        if (i === 5) { st.view = 'proof'; draw(); }
      }
    });
  };
})();
