/* The linear vs exponential race: +10 a day against x2 a day, with a rescaling axis; then folding paper. */
(function () {
  function fmt(v) { return v >= 1e6 ? Math.round(v).toLocaleString('en') : (Math.round(v * 10) / 10).toLocaleString('en'); }
  LL.mods.growth = function (el) {
    var svg = el.querySelector('[data-svg]'), multRow = el.querySelector('[data-mult-row]'), mult = el.querySelector('[data-mult]');
    var A = LL.css(el, '--copper', '#1F6FB2'), Dc = LL.css(el, '--phenol', '#C0186A'), iod = LL.css(el, '--iodine', '#A0550C');
    var st = { view: 'race', day: 5, m: 2, span: 10 }, cancel = function () {};
    var add = function (n) { return 10 + 10 * n; }, dbl = function (n) { return Math.pow(st.m, n); };
    function crossDay() { for (var n = 0; n <= 200; n++) if (dbl(n) > add(n)) return n; return null; }
    function drawRace() {
      var L = 70, R = 620, T = 30, B = 250, d = st.day, span = Math.max(st.span, Math.ceil(d));
      var ymax = Math.max(add(d), dbl(d)) * 1.08;
      var X = function (n) { return L + n / span * (R - L); }, Y = function (v) { return B - v / ymax * (B - T); };
      LL.svg('line', { x1: L, y1: B, x2: R, y2: B, stroke: 'currentColor', 'stroke-width': 1.6 }, svg); LL.svg('line', { x1: L, y1: T, x2: L, y2: B, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      for (var n = 0; n <= span; n += Math.max(1, Math.round(span / 10))) LL.text(svg, X(n), B + 18, n, { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
      LL.text(svg, (L + R) / 2, B + 40, 'day', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, L + 8, T + 2, 'top of scale: ' + fmt(ymax / 1.08), { 'font-size': 11, fill: 'currentColor' });
      [[add, A, '+10 a day'], [dbl, Dc, '× ' + st.m + ' a day']].forEach(function (s) {
        var path = ''; for (var t = 0; t <= d + 1e-9; t += Math.min(0.1, d / 60 || 0.1)) path += (t ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(s[0](t)).toFixed(1);
        LL.svg('path', { d: path, fill: 'none', stroke: s[1], 'stroke-width': 3 }, svg);
        for (var k = 0; k <= Math.floor(d); k++) if (span <= 12) LL.svg('circle', { cx: X(k), cy: Y(s[0](k)), r: 3.5, fill: s[1] }, svg);
      });
      var c = crossDay();
      if (c != null && d >= c) { var cx = X(c - 0.5), cy = Y((add(c - 1) + add(c)) / 2); LL.svg('circle', { cx: cx, cy: cy, r: 12, fill: 'none', stroke: iod, 'stroke-width': 2.4 }, svg); LL.text(svg, cx + 14, cy - 10, 'overtakes on day ' + c, { 'font-size': 13, 'font-weight': 700, fill: iod }); }
      var dd = Math.floor(d);
      LL.text(svg, 620, 20, 'day ' + dd + ':  adder ' + fmt(add(dd)) + '   doubler ' + fmt(dbl(dd)), { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' });
      LL.text(svg, 90, 56, '+10 a day', { 'font-size': 13, 'font-weight': 700, fill: A }); LL.text(svg, 90, 74, '× ' + st.m + ' a day', { 'font-size': 13, 'font-weight': 700, fill: Dc });
    }
    function drawPaper() {
      var L = 170, R = 620, T = 30, B = 270, lo = -4, hi = 9; /* log10 metres */
      var Y = function (lg) { return B - (lg - lo) / (hi - lo) * (B - T); };
      LL.svg('line', { x1: L, y1: T, x2: L, y2: B, stroke: 'currentColor', 'stroke-width': 1.6 }, svg);
      [['0.1 mm: one sheet', -4], ['1 cm', -2], ['1 m', 0], ['Everest, 8.8 km', 3.94], ['the Moon, 384,400 km', 8.58]].forEach(function (m) { LL.svg('line', { x1: L - 6, y1: Y(m[1]), x2: R, y2: Y(m[1]), stroke: 'currentColor', 'stroke-opacity': .25, 'stroke-dasharray': '3 4' }, svg); LL.text(svg, L - 10, Y(m[1]) + 4, m[0], { 'text-anchor': 'end', 'font-size': 11, fill: 'currentColor' }); });
      for (var f = 0; f <= 42; f++) {
        var lg = -4 + f * Math.log10(2), x = L + 20 + f * ((R - L - 30) / 42);
        if (f <= st.day) LL.svg('circle', { cx: x, cy: Y(lg), r: f === 27 || f === 42 ? 6 : 3, fill: f === 42 ? Dc : f === 27 ? iod : A }, svg);
      }
      if (st.day >= 27) LL.text(svg, L + 20 + 27 * ((R - L - 30) / 42), Y(-4 + 27 * Math.log10(2)) - 12, '27 folds: past Everest', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: iod });
      if (st.day >= 42) LL.text(svg, R - 10, Y(-4 + 42 * Math.log10(2)) - 12, '42 folds: past the Moon', { 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: Dc });
      LL.text(svg, (L + R) / 2, 296, 'folds (each one doubles the thickness; the scale goes up × 10 each line)', { 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor' });
    }
    function draw() { LL.clear(svg); if (st.view === 'race') drawRace(); else drawPaper(); }
    function to(day, span, dur) { cancel(); var f = st.day, s0 = st.span; cancel = LL.tween(dur, function (t) { st.day = f + (day - f) * t; st.span = s0 + (span - s0) * t; draw(); }, function () { st.day = day; st.span = span; draw(); }); }
    mult.addEventListener('input', function () { st.m = +(+mult.value).toFixed(1); el.querySelector('[data-val]').textContent = st.m; var c = crossDay(); st.day = Math.min(100, Math.max(12, (c || 40) + 4)); st.span = st.day; draw(); el.querySelector('[data-caption]').textContent = c != null ? 'Multiplying by ' + st.m + ' a day overtakes adding 10 a day on day ' + c + '.' : 'At this rate it does not overtake within 200 days.'; });
    var pred = LL.predict(el, function () { if (player.i === 1) player.go(2); });
    var steps = [
      'Days 0 to 5: the adder (+10 a day, starting at 10) is ahead. On day 5 it has 60; the doubler has 32.',
      'Predict: who has more on day 10? And on day 30?',
      'The doubler overtakes on day 7 (128 against 80). By day 10 it has 1024; the adder has 110.',
      'Day 30: the doubler has more than a billion (1,073,741,824). The adder has 310: its line is flat against the axis.',
      'Fold a sheet of paper 0.1 mm thick: each fold doubles it. 27 folds would pass Everest; 42 would reach past the Moon.',
      'Your turn: change the daily multiplier. Even × 1.1 overtakes adding 10 a day in the end.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 1 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        cancel(); multRow.hidden = i !== 5; st.view = i === 4 ? 'paper' : 'race'; if (i !== 5) { st.m = 2; mult.value = 2; }
        if (i === 2 && pred.choice && pred.choice !== 'skip') steps[2] = (pred.choice === 'doubler' ? 'Right: ' : 'The doubler, on both days. ') + 'It overtakes on day 7 (128 against 80). By day 10 it has 1024; the adder has 110.';
        if (i <= 1) { st.day = 0; st.span = 10; to(5, 10, i === 0 ? 1500 : 0); }
        if (i === 2) { st.span = 10; to(10, 10, 1800); }
        if (i === 3) to(30, 30, 2600);
        if (i === 4) { st.day = 0; to(42, 0, 3200); }
        if (i === 5) { st.day = 30; st.span = 30; mult.dispatchEvent(new Event('input')); }
      }
    });
  };
})();
