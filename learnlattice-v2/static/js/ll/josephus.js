/* Circle of survivors (the Josephus problem): every second person is out; record survivors for small circles; spot the powers of 2. */
(function () {
  LL.mods.josephus = function (el) {
    var svg = el.querySelector('[data-svg]'), run = el.querySelector('[data-run]'), nIn = el.querySelector('[data-n]');
    var C = LL.css(el, '--copper', '#1F6FB2'), G = LL.css(el, '--chlorophyll', '#2E7A4C'), I = LL.css(el, '--iodine', '#A0550C'), P = LL.css(el, '--phenol', '#C0186A'), Y = LL.css(el, '--highlighter', '#FFE14D'), CARD = LL.css(el, '--surface-card', '#fff');
    var st = { n: 6, out: [], k: 0, bars: 0, rule: false }, cancel = function () {};
    function order(n) { var l = [], o = [], i = 0; for (var j = 1; j <= n; j++) l.push(j); while (l.length > 1) { i = (i + 1) % l.length; o.push(l.splice(i, 1)[0]); } return { out: o, win: l[0] }; }
    function surv(n) { return order(n).win; }
    function draw() {
      LL.clear(svg);
      var n = st.n, cx = 150, cy = 150, R = n > 20 ? 118 : 105, gone = {}, r = n > 20 ? 7 : 13;
      st.out.slice(0, st.k).forEach(function (p) { gone[p] = 1; });
      var last = st.out[st.k - 1];
      for (var p = 1; p <= n; p++) {
        var a = -Math.PI / 2 + (p - 1) * 2 * Math.PI / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), alive = !gone[p], won = alive && st.k >= st.out.length && st.out.length;
        LL.svg('circle', { cx: x, cy: y, r: won ? r + 5 : r, fill: won ? Y : alive ? CARD : 'none', stroke: p === last ? P : 'currentColor', 'stroke-width': p === last ? 3 : 1.6, opacity: alive ? 1 : .35 }, svg);
        if (!alive) LL.svg('path', { d: 'M' + (x - r * .7) + ' ' + (y - r * .7) + ' L' + (x + r * .7) + ' ' + (y + r * .7) + ' M' + (x + r * .7) + ' ' + (y - r * .7) + ' L' + (x - r * .7) + ' ' + (y + r * .7), stroke: P, 'stroke-width': 2.4, opacity: .45 }, svg);
        if (n <= 20 || p % 5 === 0 || p === 1 || won) LL.text(svg, cx + (R + (n > 20 ? 18 : 0)) * Math.cos(a) * (n > 20 ? 1 : 1), cy + (R + (n > 20 ? 18 : 0)) * Math.sin(a) + 5, p, { 'text-anchor': 'middle', 'font-size': n > 20 ? 11 : 13, 'font-weight': 700, fill: 'currentColor' });
      }
      LL.text(svg, cx, cy - 4, n + ' prisoners', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, cx, cy + 18, st.k >= st.out.length && st.out.length ? 'survivor: ' + surv(n) : st.k ? st.k + ' out' : 'every 2nd is out', { 'text-anchor': 'middle', 'font-size': 14, fill: st.k >= st.out.length && st.out.length ? G : 'currentColor', 'font-weight': 700 });
      /* bar chart of survivors 1..16 */
      var L = 330, B = 250, w = 17;
      LL.svg('line', { x1: L - 4, y1: B, x2: L + 16 * w + 4, y2: B, stroke: 'currentColor', 'stroke-width': 2 }, svg);
      LL.text(svg, L + 8 * w, 30, 'survivor for 1 to 16 prisoners', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      for (var m = 1; m <= st.bars; m++) {
        var s = surv(m), h = s * 11, pow = (m & (m - 1)) === 0, x0 = L + (m - 1) * w;
        if (st.rule && pow) LL.svg('rect', { x: x0 - 1, y: 44, width: w, height: B - 44, fill: Y, 'fill-opacity': .4 }, svg);
        LL.svg('rect', { x: x0 + 2, y: B - h, width: w - 4, height: h, fill: pow && st.rule ? P : C, 'fill-opacity': .8 }, svg);
        LL.text(svg, x0 + w / 2, B - h - 5, s, { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'currentColor' });
        LL.text(svg, x0 + w / 2, B + 15, m, { 'text-anchor': 'middle', 'font-size': 10, fill: 'currentColor' });
      }
      LL.text(svg, L + 8 * w, B + 34, 'number of prisoners', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
      if (st.rule) LL.text(svg, L + 8 * w, 50, 'back to 1 at 1, 2, 4, 8, 16, then up by 2', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: P });
    }
    function circle(n, dur, done) { cancel(); st.n = n; var o = order(n); st.out = o.out; st.k = 0; draw();
      cancel = LL.tween(dur, function (t) { st.k = Math.round(t * st.out.length); draw(); }, done); }
    function bars(upto) { cancel(); var from = st.bars; cancel = LL.tween(1600, function (t) { st.bars = Math.round(from + t * (upto - from)); draw(); }); }
    nIn.addEventListener('input', function () { el.querySelector('[data-val]').textContent = nIn.value; });
    el.querySelector('[data-go]').addEventListener('click', function () { var n = +nIn.value; circle(n, Math.min(5000, n * 160)); var pw = 1; while (pw * 2 <= n) pw *= 2;
      el.querySelector('[data-caption]').innerHTML = 'The rule says: biggest power of 2 below ' + n + ' is ' + pw + ', so the survivor is 1 + 2 × ' + (n - pw) + ' = <b>' + (1 + 2 * (n - pw)) + '</b>. Watch the circle to check.'; });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = ['6 prisoners stand in a circle. Starting from 1, every second person is out: 2, 4, 6, then round again. Who is left?',
      'Predict: with 41 prisoners, where should you stand to be the survivor?',
      'Start small and record. Here are the survivors for 1 to 16 prisoners.',
      'Look at the jumps: the survivor goes back to 1 every time the number of prisoners is a power of 2 (1, 2, 4, 8, 16), then climbs by 2 each time.',
      'So for 41: the biggest power of 2 below 41 is 32. 41 is 9 more than 32, so the survivor is 1 + 2 × 9 = 19. Watch the circle prove it.',
      'Your turn: choose a number of prisoners. Use the rule first, then run the circle to check.'];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        run.hidden = i !== 5; cancel();
        if (i === 4 && pred.choice && pred.choice !== 'skip') steps[4] = (pred.choice === '19' ? 'You were right. ' : 'You predicted ' + pred.choice + '. ') + 'The biggest power of 2 below 41 is 32. 41 is 9 more, so the survivor is 1 + 2 × 9 = 19. Watch the circle prove it.';
        if (i === 0) { st.bars = 0; st.rule = false; circle(6, 2200); }
        if (i === 1) { st.rule = false; st.bars = 0; st.n = 41; st.out = []; st.k = 0; draw(); }
        if (i === 2) { st.rule = false; st.n = 8; st.out = order(8).out; st.k = st.out.length; bars(16); }
        if (i === 3) { st.rule = true; st.bars = 16; draw(); }
        if (i === 4) { st.rule = true; st.bars = 16; circle(41, 5200); }
        if (i === 5) { st.rule = true; st.bars = 16; draw(); }
      }
    });
  };
})();
