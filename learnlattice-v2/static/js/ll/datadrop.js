/* Data that drops into place: dots fall onto a number line; the mean is a balance point, the median a flag. */
(function () {
  var BASE = [6.5, 7, 7, 7.5, 7.5, 8, 8, 8, 8, 8, 8.5, 8.5, 9, 9, 9.5], OUT = 14;
  LL.mods.datadrop = function (el) {
    var $ = function (q) { return el.querySelector(q); };
    var svg = $('[data-plot]'), stats = $('[data-stats]'), axisBox = $('[data-axis]'), bars = $('[data-bars]'), axIn = $('[data-axis-in]');
    var acc = LL.css(el, '--iodine', '#A0550C'), med = LL.css(el, '--chlorophyll', '#2E7A4C'), out = LL.css(el, '--phenol', '#C0186A'), blue = LL.css(el, '--copper', '#1F6FB2');
    var data = BASE.slice(), shown = 0, show = { mean: false, median: false, ghost: null }, timers = [];
    var lo = 5, hi = 15;
    function meanOf(a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }
    function medianOf(a) { var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
    function r1(v) { return Math.round(v * 10) / 10; }
    function draw() {
      LL.clear(svg);
      var W = 640, L = 30, R = 20, base = 200, X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - R); };
      var g = LL.svg('g', { fill: 'currentColor', 'font-size': 13 }, svg);
      LL.svg('line', { x1: L, y1: base, x2: W - R, y2: base, stroke: 'currentColor', 'stroke-width': 2 }, g);
      for (var t = lo; t <= hi; t++) { LL.svg('line', { x1: X(t), y1: base - 4, x2: X(t), y2: base + 4, stroke: 'currentColor', 'stroke-width': 1.4 }, g); LL.text(g, X(t), base + 20, t, { 'text-anchor': 'middle' }); }
      LL.text(g, (L + W - R) / 2, base + 42, 'Hours of sleep', { 'text-anchor': 'middle', 'font-weight': 700 });
      var counts = {};
      data.slice(0, shown).forEach(function (v, i) {
        var k = counts[v] = (counts[v] || 0) + 1, isOut = v >= 13;
        var c = LL.svg('circle', { cx: X(v), cy: base - 12 - (k - 1) * 20, r: 8.5, fill: isOut ? out : blue, 'fill-opacity': .85, stroke: 'currentColor', 'stroke-width': 1.2 }, svg);
        if (i === shown - 1 && !LL.reducedMotion) c.classList.add('lv-drop-in');
        LL.svg('title', {}, c).textContent = v + ' hours';
      });
      var seen = data.slice(0, shown); if (!seen.length) return;
      if (show.ghost != null) LL.svg('path', { d: 'M' + X(show.ghost) + ' ' + (base + 2) + ' l-11 18 h22 z', fill: 'none', stroke: acc, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }, svg);
      if (show.mean) {
        var m = meanOf(seen), tri = LL.svg('path', { d: 'M' + X(m) + ' ' + (base + 2) + ' l-11 18 h22 z', fill: acc, stroke: 'none' }, svg);
        tri.classList.add('lv-fulcrum');
        LL.text(svg, X(m), base + 60, 'mean ' + r1(m), { 'text-anchor': 'middle', fill: acc, 'font-weight': 700, 'font-size': 14 });
      }
      if (show.median) {
        var md = medianOf(seen);
        LL.svg('path', { d: 'M' + X(md) + ' ' + (base - 120) + ' V' + (base - 168) + ' l22 7 l-22 7', fill: 'none', stroke: med, 'stroke-width': 2.6 }, svg);
        LL.text(svg, X(md) + 4, base - 176, 'median ' + md, { fill: med, 'font-weight': 700, 'font-size': 14 });
      }
      stats.innerHTML = '<span>' + seen.length + ' students</span>' + (show.mean ? '<span>mean <b>' + r1(meanOf(seen)) + ' h</b></span>' : '') + (show.median ? '<span>median <b>' + medianOf(seen) + ' h</b></span>' : '');
    }
    function dropAll(to, animate) {
      timers.forEach(clearTimeout); timers = [];
      if (!animate || LL.reducedMotion) { shown = to; return draw(); }
      var from = Math.min(shown, to); shown = from; draw();
      for (var k = from + 1; k <= to; k++) (function (k) { timers.push(setTimeout(function () { shown = k; draw(); }, 140 * (k - from))); })(k);
    }
    function drawBars() {
      var start = +axIn.value; $('[data-axis-val]').textContent = start; LL.clear(bars);
      var L = 70, base = 200, top = 20, Y = function (v) { return base - (v - start) / (56 - start) * (base - top); };
      var g = LL.svg('g', { fill: 'currentColor', 'font-size': 13 }, bars);
      LL.svg('line', { x1: L, y1: top, x2: L, y2: base, stroke: 'currentColor', 'stroke-width': 1.6 }, g);
      LL.svg('line', { x1: L, y1: base, x2: 600, y2: base, stroke: 'currentColor', 'stroke-width': 1.6 }, g);
      [start, Math.round((start + 56) / 2), 56].forEach(function (v) { LL.text(g, L - 8, Y(v) + 4, v, { 'text-anchor': 'end' }); });
      [['Menu A', 48, blue], ['Menu B', 52, acc]].forEach(function (b, i) {
        var x = 150 + i * 220; LL.svg('rect', { x: x, y: Y(b[1]), width: 120, height: base - Y(b[1]), fill: b[2], 'fill-opacity': .8 }, bars);
        LL.text(bars, x + 60, base + 20, b[0] + ': ' + b[1], { 'text-anchor': 'middle', fill: 'currentColor', 'font-weight': 700 });
      });
      if (start > 0) LL.text(bars, 600, top + 6, 'axis starts at ' + start + '!', { 'text-anchor': 'end', fill: out, 'font-weight': 700 });
    }
    axIn.addEventListener('input', drawBars);
    $('[data-own-go]').addEventListener('click', function () {
      var vals = ($('[data-own]').value.match(/-?\d+(\.\d+)?/g) || []).map(Number).filter(function (v) { return isFinite(v); });
      if (!vals.length) return;
      data = vals.map(function (v) { return Math.round(v * 2) / 2; });
      lo = Math.floor(Math.min.apply(null, data)) - 1; hi = Math.ceil(Math.max.apply(null, data)) + 1;
      show = { mean: true, median: true, ghost: null }; axisBox.hidden = true; dropAll(data.length, true);
      $('[data-caption]').textContent = 'Your data: compare the mean and the median. Are they close, or is something pulling the mean away?';
    });
    var pred = LL.predict(el, function () { if (player.i === 3) player.go(4); });
    var steps = [
      'Each answer drops onto the number line as a dot. Students who sleep the same time stack up.',
      'The median is the middle value when the answers are in order: the flag.',
      'The mean is the balance point: if the line were a seesaw, it would balance on the triangle.',
      'Predict: one more student sleeps 14 hours. Which moves, the mean or the median?',
      'The mean slides towards the extreme value. The median hardly notices: it is still the middle value.',
      'Graphs can mislead too. Same votes, 48 and 52: drag the axis start and watch the gap grow.'
    ];
    var player = LL.player(el, {
      steps: steps,
      gate: function (k) { return k > 3 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        data = BASE.slice(); lo = 5; hi = 15; axisBox.hidden = i !== 5; svg.style.display = i === 5 ? 'none' : ''; stats.hidden = i === 5;
        show.median = i >= 1; show.mean = i >= 2; show.ghost = null;
        if (i >= 4) { data.push(OUT); show.ghost = meanOf(BASE); }
        if (i === 4 && pred.choice && pred.choice !== 'skip') steps[4] = (pred.choice === 'mean' ? 'Right: only the mean moves. ' : 'It is only the mean that moves (from 8.0 to 8.4 h). ') + 'The median is still 8 h: it is the middle value, so one extreme answer barely changes it.';
        if (i === 0) dropAll(BASE.length, true); else if (i === 4) dropAll(data.length, true); else { shown = data.length; draw(); }
        if (i === 5) drawBars();
      }
    });
  };
})();
