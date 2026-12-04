/* Count a square, multiply: estimate a crowd from a grid; one square can mislead when the crowd is uneven; the mean of several samples is better. */
(function () {
  LL.mods.estimate = function (el) {
    var svg = el.querySelector('[data-svg]'), pad = el.querySelector('[data-pad]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D');
    var X0 = 20, Y0 = 46, CW = 50, CH = 46, COLS = 8, ROWS = 5, NCELL = COLS * ROWS;
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var dots = []; while (dots.length < 880) { var x = rnd(), y = rnd(), d = .12 + .88 * Math.exp(-Math.pow((x - .5) / .32, 2) - Math.pow(y / .42, 2)); if (rnd() < d) dots.push([X0 + x * COLS * CW, Y0 + y * ROWS * CH]); }
    var TRUE = dots.length, cellCount = []; for (var k = 0; k < NCELL; k++) cellCount.push(0);
    dots.forEach(function (p) { var c = Math.min(COLS - 1, Math.floor((p[0] - X0) / CW)), r = Math.min(ROWS - 1, Math.floor((p[1] - Y0) / CH)); p.push(r * COLS + c); cellCount[r * COLS + c]++; });
    var st = { grid: false, picks: [], counting: -1, upto: 0, truth: false }, cancel = function () {};
    function draw() {
      LL.clear(svg);
      LL.svg('rect', { x: X0 + 2.5 * CW, y: Y0 - 26, width: 3 * CW, height: 18, rx: 3, fill: I, 'fill-opacity': .7 }, svg); LL.text(svg, X0 + 4 * CW, Y0 - 12, 'stage', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff' });
      LL.svg('rect', { x: X0, y: Y0, width: COLS * CW, height: ROWS * CH, fill: G, 'fill-opacity': .12 }, svg);
      st.picks.forEach(function (c, j) { LL.svg('rect', { x: X0 + (c % COLS) * CW, y: Y0 + Math.floor(c / COLS) * CH, width: CW, height: CH, fill: Y, 'fill-opacity': j === st.picks.length - 1 ? .7 : .4 }, svg); });
      var lit = st.counting, n = 0;
      dots.forEach(function (p) { var inC = p[2] === lit; if (inC) n++; LL.svg('circle', { cx: p[0], cy: p[1], r: inC && n <= st.upto ? 3.2 : 2.1, fill: inC && n <= st.upto ? P : 'currentColor', opacity: inC && n <= st.upto ? 1 : .75 }, svg); });
      if (st.grid) { for (var c = 0; c <= COLS; c++) LL.svg('line', { x1: X0 + c * CW, y1: Y0, x2: X0 + c * CW, y2: Y0 + ROWS * CH, stroke: C, 'stroke-width': 1.4 }, svg); for (var r = 0; r <= ROWS; r++) LL.svg('line', { x1: X0, y1: Y0 + r * CH, x2: X0 + COLS * CW, y2: Y0 + r * CH, stroke: C, 'stroke-width': 1.4 }, svg); }
      st.picks.forEach(function (c) { LL.text(svg, X0 + (c % COLS) * CW + CW - 4, Y0 + Math.floor(c / COLS) * CH + 14, cellCount[c], { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: '#1F2A2E', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }); });
      /* side panel */
      var X = 440, y = 60;
      if (st.grid) LL.text(svg, X, y, COLS + ' × ' + ROWS + ' = ' + NCELL + ' squares', { 'font-size': 15, 'font-weight': 700, fill: C });
      if (st.picks.length) { var sum = st.picks.reduce(function (a, c) { return a + cellCount[c]; }, 0), mean = sum / st.picks.length;
        LL.text(svg, X, y + 34, st.picks.length === 1 ? 'one square: ' + sum : st.picks.length + ' squares, mean ' + mean.toFixed(1), { 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, X, y + 64, 'estimate: ' + mean.toFixed(1) + ' × ' + NCELL, { 'font-size': 15, fill: 'currentColor' });
        LL.text(svg, X, y + 92, '≈ ' + Math.round(mean * NCELL).toLocaleString('en-GB') + ' people', { 'font-size': 20, 'font-weight': 700, fill: P });
        var err = (mean * NCELL - TRUE) / TRUE; if (st.truth) LL.text(svg, X, y + 120, (err >= 0 ? '+' : '') + Math.round(err * 100) + '% from the true count', { 'font-size': 13, 'font-weight': 700, fill: Math.abs(err) < .15 ? G : I }); }
      if (st.truth) LL.text(svg, X, 270, 'true count: ' + TRUE.toLocaleString('en-GB'), { 'font-size': 15, 'font-weight': 700, fill: G });
    }
    function countCell(c, dur) { cancel(); st.counting = c; st.upto = 0; var n = cellCount[c]; cancel = LL.tween(dur, function (t) { st.upto = Math.round(t * n); draw(); }); }
    function best(order) { return cellCount.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return order * (b[0] - a[0]); }); }
    var spread = [1, 6, 13, 19, 26, 36]; /* one or two squares from every row, spread across the columns: estimate 900 against a true 880 */
    pad.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-clear')) { st.picks = []; st.counting = -1; draw(); return; }
      var left = []; for (var i = 0; i < NCELL; i++) if (st.picks.indexOf(i) < 0) left.push(i); if (!left.length) return;
      var c = left[Math.floor(Math.random() * left.length)]; st.picks.push(c); countCell(c, 500);
      var mean = st.picks.reduce(function (a, q) { return a + cellCount[q]; }, 0) / st.picks.length;
      el.querySelector('[data-caption]').innerHTML = st.picks.length + ' square' + (st.picks.length > 1 ? 's' : '') + ' sampled: estimate <b>' + Math.round(mean * NCELL).toLocaleString('en-GB') + '</b> (true count ' + TRUE.toLocaleString('en-GB') + ').';
    });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['An aerial photo of a crowd at a concert. Counting every single person would take ages. Is there a quicker way to get a good estimate?',
      'Predict: about how many people are in the crowd?',
      'Lay a grid over the photo: 8 × 5 = 40 squares. Count the people in one square, then multiply by 40.',
      'Contrasting case: the crowd is packed near the stage and thin at the back. A square from the back gives a much smaller estimate. One square can badly mislead.',
      'Better: count several squares spread across the whole crowd and use their mean. Estimate = mean × 40. Now it lands close to the true count.',
      'Your turn: sample random squares one at a time. How many do you need before the estimate settles?'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); pad.hidden = i !== 5; st.truth = i >= 3; st.counting = -1;
        if (i === 4 && pred.choice && pred.choice !== 'skip') steps[4] = 'You predicted about ' + (+pred.choice).toLocaleString('en-GB') + '. ' + 'Count several squares spread across the whole crowd and use their mean. Estimate = mean × 40. Now it lands close to the true count of ' + TRUE.toLocaleString('en-GB') + '.';
        if (i < 2) { st.grid = false; st.picks = []; draw(); }
        if (i === 2) { st.grid = true; st.picks = [best(1)[8][1]]; countCell(st.picks[0], 1400); }
        if (i === 3) { st.grid = true; var low = best(-1)[0][1]; st.picks = [low]; countCell(low, 600); }
        if (i === 4) { st.grid = true; st.picks = []; var j = 0; draw(); var tm = setInterval(function () { if (j >= spread.length) return clearInterval(tm); st.picks.push(spread[j++]); draw(); }, LL.reducedMotion ? 1 : 400); cancel = function () { clearInterval(tm); st.picks = spread.slice(); }; if (LL.reducedMotion) { st.picks = spread.slice(); draw(); } }
        if (i === 5) { st.grid = true; st.picks = []; draw(); }
      }
    });
  };
})();
