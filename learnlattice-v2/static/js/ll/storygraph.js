/* Story, table and graph: one scrubber drives the story, the table and the graph together. */
(function () {
  var SC = {
    taxi: { a: 3, m: 2, max: 10, ymax: 24, xl: 'Distance (km)', yl: 'Cost ($)', b: { a: 8, m: 1 }, unit: '$', xu: 'km',
      steps: ['At 0 km the meter already shows $3. That is the starting value, where the line meets the axis.',
              'Drive 1 km: the cost goes up by $2.',
              'Keep driving. Every km adds the same $2, so the points sit on a straight line.',
              'The steepness is the rate: $2 per km. Same step across, same step up.',
              'Plan B: $8 to start, then $1 per km. Which plan is cheaper?',
              'The lines cross at 5 km, where both cost $13. Shorter trips: plan A. Longer trips: plan B.'],
      xs: [0, 1, 6, 6, 6, 10] },
    tank: { a: 20, m: 15, max: 12, ymax: 220, xl: 'Time (minutes)', yl: 'Water (L)', cap: 200, unit: '', xu: 'min',
      steps: ['At the start the tank already holds 20 L. That is the starting value.',
              'After 1 minute: 15 L more, so 35 L.',
              'Every minute adds the same 15 L, so the points sit on a straight line.',
              'The steepness is the rate: 15 L per minute.',
              'The tank holds 200 L. When does the line reach it?',
              'Full at 12 minutes: (200 − 20) ÷ 15 = 12.'],
      xs: [0, 1, 6, 6, 12, 12] }
  };
  LL.mods.storygraph = function (el) {
    var s = SC[el.getAttribute('data-scenario')] || SC.taxi;
    var $ = function (q) { return el.querySelector(q); };
    var scene = $('[data-scene]'), graph = $('[data-graph]'), tbody = $('[data-table] tbody'), range = $('[data-x]'), xv = $('[data-xval]');
    var acc = LL.css(el, '--copper', '#1F6FB2'), accB = LL.css(el, '--iodine', '#A0550C'), hi = LL.css(el, '--phenol', '#C0186A'), grn = LL.css(el, '--chlorophyll', '#2E7A4C');
    var state = { x: 0, showB: false, showRate: false, cross: false };
    var f = function (x) { return s.a + s.m * x; }, fb = function (x) { return s.b.a + s.b.m * x; };
    var anim = null;

    function drawScene(x) {
      LL.clear(scene); var g = LL.svg('g', { fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, scene);
      if (s === SC.taxi) {
        LL.svg('line', { x1: 10, y1: 150, x2: 310, y2: 150 }, g);
        for (var k = 0; k <= s.max; k += 2) { var tx = 20 + k * 28; LL.svg('line', { x1: tx, y1: 146, x2: tx, y2: 156, 'stroke-width': 1.4 }, g); LL.text(scene, tx, 174, k, { 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' }); }
        var cx = 20 + x * 28;
        var car = LL.svg('g', { transform: 'translate(' + (cx - 26) + ' 0)' }, g);
        LL.svg('path', { d: 'M2 140 H50 V128 L42 118 H14 L8 128 H2 Z', fill: '#FFE45C' }, car);
        LL.svg('circle', { cx: 14, cy: 142, r: 6, fill: '#fff' }, car); LL.svg('circle', { cx: 40, cy: 142, r: 6, fill: '#fff' }, car);
        LL.svg('rect', { x: 196, y: 20, width: 110, height: 52, fill: '#fff' }, g);
        LL.text(scene, 251, 56, '$' + f(x).toFixed(2), { 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: acc, stroke: 'none' });
        LL.text(scene, 251, 90, x + ' km', { 'text-anchor': 'middle', 'font-size': 15, fill: 'currentColor', stroke: 'none' });
      } else {
        var lvl = Math.min(s.cap, f(x)), top = 30, bot = 180, h = (bot - top) * lvl / s.cap;
        LL.svg('rect', { x: 110, y: bot - h, width: 120, height: h, fill: acc, 'fill-opacity': .35, stroke: 'none' }, g);
        LL.svg('path', { d: 'M110 ' + top + ' V' + bot + ' H230 V' + top }, g);
        LL.svg('line', { x1: 104, y1: top, x2: 236, y2: top, stroke: hi, 'stroke-dasharray': '5 4', 'stroke-width': 1.6 }, g);
        LL.text(scene, 240, top + 4, '200 L', { 'font-size': 13, fill: hi, stroke: 'none' });
        LL.svg('path', { d: 'M60 20 H130 V34', 'stroke-width': 4 }, g);
        if (lvl < s.cap) LL.svg('line', { x1: 130, y1: 38, x2: 130, y2: bot - h, stroke: acc, 'stroke-width': 3, 'stroke-dasharray': '2 5' }, g);
        LL.text(scene, 60, 120, Math.round(lvl) + ' L', { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: acc, stroke: 'none' });
        LL.text(scene, 60, 146, x + ' min', { 'text-anchor': 'middle', 'font-size': 15, fill: 'currentColor', stroke: 'none' });
      }
    }
    function drawTable(x) {
      LL.clear(tbody);
      el.querySelectorAll('.lv-col-b').forEach(function (c) { c.hidden = !state.showB; });
      for (var k = 0; k <= x; k++) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + k + '</td><td>' + (s.cap ? Math.min(s.cap, f(k)) : f(k)) + '</td>' + (state.showB ? '<td>' + fb(k) + '</td>' : '');
        if (k === x) tr.className = 'is-now';
        tbody.appendChild(tr);
      }
    }
    function drawGraph(x) {
      LL.clear(graph);
      var W = 360, H = 260, L = 48, R = 12, T = 12, B = 40;
      var X = function (v) { return L + v / s.max * (W - L - R); }, Y = function (v) { return H - B - v / s.ymax * (H - T - B); };
      var g = LL.svg('g', { fill: 'currentColor', 'font-size': 12 }, graph);
      LL.svg('line', { x1: L, y1: H - B, x2: W - R, y2: H - B, stroke: 'currentColor', 'stroke-width': 1.6 }, g);
      LL.svg('line', { x1: L, y1: T, x2: L, y2: H - B, stroke: 'currentColor', 'stroke-width': 1.6 }, g);
      for (var k = 0; k <= s.max; k += 2) LL.text(g, X(k), H - B + 16, k, { 'text-anchor': 'middle' });
      var yt = s.ymax / 4; for (var v = 0; v <= s.ymax; v += yt) LL.text(g, L - 6, Y(v) + 4, Math.round(v), { 'text-anchor': 'end' });
      LL.text(g, (L + W - R) / 2, H - 6, s.xl, { 'text-anchor': 'middle', 'font-weight': 700 });
      LL.text(g, 12, (T + H - B) / 2, s.yl, { 'text-anchor': 'middle', 'font-weight': 700, transform: 'rotate(-90 12 ' + (T + H - B) / 2 + ')' });
      if (s.cap) LL.svg('line', { x1: L, y1: Y(s.cap), x2: W - R, y2: Y(s.cap), stroke: hi, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, graph);
      var xe = s.cap ? Math.min(x, (s.cap - s.a) / s.m) : x;
      if (x > 0) LL.svg('line', { x1: X(0), y1: Y(f(0)), x2: X(xe), y2: Y(f(xe)), stroke: acc, 'stroke-width': 2.5 }, graph);
      if (state.showB) LL.svg('line', { x1: X(0), y1: Y(fb(0)), x2: X(s.max), y2: Y(fb(s.max)), stroke: accB, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, graph);
      for (var k2 = 0; k2 <= x; k2++) {
        var yv = s.cap ? Math.min(s.cap, f(k2)) : f(k2);
        var c = LL.svg('circle', { cx: X(k2), cy: Y(yv), r: k2 === x ? 6 : 4.5, fill: acc }, graph);
        LL.svg('title', {}, c).textContent = k2 + ' ' + s.xu + ': ' + s.unit + yv;
      }
      if (x === 0 || state.showRate) LL.svg('circle', { cx: X(0), cy: Y(s.a), r: 11, fill: 'none', stroke: hi, 'stroke-width': 2 }, graph);
      if (state.showRate) for (var r = 0; r < Math.min(x, 6); r++) LL.svg('path', { d: 'M' + X(r) + ' ' + Y(f(r)) + ' H' + X(r + 1) + ' V' + Y(f(r + 1)), fill: 'none', stroke: grn, 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, graph);
      if (state.cross && s.b) { var cxk = (s.b.a - s.a) / (s.m - s.b.m); LL.svg('circle', { cx: X(cxk), cy: Y(f(cxk)), r: 12, fill: 'none', stroke: hi, 'stroke-width': 2.5 }, graph); LL.text(graph, X(cxk) + 14, Y(f(cxk)) + 22, 'same: $' + f(cxk), { fill: hi, 'font-weight': 700, 'font-size': 13 }); }
    }
    function render(x) { state.x = x; range.value = x; xv.textContent = x; drawScene(x); drawTable(x); drawGraph(x); }
    function animateTo(target) {
      cancelAnimationFrame(anim);
      if (LL.reducedMotion || target <= state.x) return render(target);
      var from = state.x, t0 = null, dur = 260 * (target - from);
      (function stepf(ts) { t0 = t0 || ts; var p = Math.min(1, (ts - t0) / dur), cur = Math.round(from + (target - from) * p); if (cur !== state.x) render(cur); if (p < 1) anim = requestAnimationFrame(stepf); })(performance.now());
    }
    range.addEventListener('input', function () { cancelAnimationFrame(anim); render(+range.value); });
    var pred = LL.predict(el, function () { player.go(1); });
    var player = LL.player(el, {
      steps: s.steps,
      gate: function (k) { return k > 0 && pred.choice === null ? 'Make your prediction first (or skip it).' : null; },
      show: function (i) {
        state.showRate = i === 3; state.showB = !!s.b && i >= 4; state.cross = !!s.b && i === 5;
        if (i === 5 && pred.choice && pred.choice !== 'skip') {
          var right = s === SC.taxi ? pred.choice === 'line' : pred.choice === '12';
          s.steps[5] = (right ? 'Your prediction was right. ' : 'Your prediction was ' + (s === SC.taxi ? (pred.choice === 'up' ? 'curving upwards' : 'curving downwards') : pred.choice + ' minutes') + '. ') + s.steps[5].replace(/^Your prediction[^.]*\. /, '');
        }
        animateTo(s.xs[i]); if (s.xs[i] === state.x) render(state.x);
      }
    });
  };
})();
